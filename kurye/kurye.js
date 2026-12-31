/* Ders Atölyesi · Dosya kuryesi (Cloudflare Worker, docs/MIMARI.md 6.73)
   Panelden yüklenen dosya (PDF, video, resim, Word, zip…) Google Drive'da durur; site Drive'a hiç bağlanmaz, kuryeye bağlanır.
   Kurye izin kararı vermez: her istekte veritabanına sorar (supabase/79_dosya_kuryesi.sql), isteği yapanın kendi oturumuyla.
   Supabase'in gizli anahtarı burada yoktur. Drive izni "drive.file": yalnız kendi oluşturduğu dosyaları görür, Drive'daki öbür dosyalara erişemez.

   Bilet: şifreli ve süreli küçük metin. Drive'daki yeri taşır, içi okunamaz, değiştirilemez.
   İmza: veritabanındaki kaydın kuryeden geldiğini gösterir; elle yazılmış kayıt açılmaz.

   Yollar:
     POST   /yukle              {kova, yol, ad, tur, boyut}      → {bilet, parca}
     PUT    /yukle?b=BİLET&bas=N&n=BOY  gövde: parça              → {sonraki} ya da {bitti: true}
     GET    /yukle?b=BİLET                                       → {sonraki}   (yarıda kalan yükleme)
     POST   /ac                 {kova, yol} | {kaynak, token|ogrenci} → {adres, tur, ad, boyut}
     GET    /d/BİLET                                             → dosya (Range desteklenir)
     GET    /a/KOVA/YOL                                          → herkese açık dosya (tanitim, altbilgi)
     POST   /sil                {kova, yol}
     GET    /durum                                               → Drive'daki yer (yalnız geliştirici)
     POST   /gizli              {is, p}                          → öğrenci dosyası, şifresi çözülmüş (base64 metin; 80)
     POST   /tasi               {acik}                           → öğrenci dosyalarını taşımayı aç/kapat (yalnız geliştirici)
     GET|PUT /ilerleme?oyun=AD[&surum=N]                         → oyun ilerlemesi, kişinin kendi kaydı (83)
     GET|POST /kurulum, GET /kurulum/donus                       → Google hesabını bağlama; yedek anahtar
   Zamanlı iş (wrangler.jsonc "crons"): öğrenci dosyalarını şifreleyip taşır, silinenleri Drive'dan siler (supabase/80). */

const PARCA = 8 * 1024 * 1024;              // Drive 256 KB'nin katını ister; Cloudflare tek istekte 100 MB'a izin verir
const ACMA_SURE = 6 * 3600, YUKLEME_SURE = 24 * 3600, KURULUM_SURE = 600;
const ILERLEME_SINIR = 4e6; // bayt
const KLASOR = 'Ders Atölyesi Dosyaları';
const ALT = { sunumlar: 'Sunumlar', mufredat: 'Konu kaynakları', tanitim: 'Tanıtım sayfası', altbilgi: 'Logo', gizli: 'Öğrenci dosyaları (kilitli, silme)' };
const ACIK_KOVA = /^(tanitim|altbilgi)$/;
/* Tarayıcıda açılabilen türler; kalanı hep indirilir (HTML ve SVG burada bilerek yok) */
const ICERDE = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm)|audio\/(mpeg|mp4|webm|ogg|wav)|application\/pdf)$/;
const DRIVE = 'https://www.googleapis.com/drive/v3/', YUKLE = 'https://www.googleapis.com/upload/drive/v3/files';

class Hata extends Error { constructor(kod, m) { super(m); this.kod = kod; } }

/* ------------------------------------------------------------------ şifre, bilet, imza */
const yaz = new TextEncoder(), oku = new TextDecoder();
function b64(u) { let s = ''; for (const x of new Uint8Array(u)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64Coz(s) { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); }

/* Aynı makinede tekrar tekrar sorulmasın: anahtarlar, Google izni ve klasörler kısa süre bellekte durur */
const B = { anahtar: null, izin: null, izinSon: 0, klasor: {} };
async function anahtarlar(env) {
  if (B.anahtar) return B.anahtar;
  const g = await env.DEPO.get('gizli');
  if (!g) throw new Hata(503, 'Dosya deposu henüz bağlanmadı.');
  const ozet = await crypto.subtle.digest('SHA-256', yaz.encode('bilet|' + g));
  return B.anahtar = {
    bilet: await crypto.subtle.importKey('raw', ozet, 'AES-GCM', false, ['encrypt', 'decrypt']),
    imza: await crypto.subtle.importKey('raw', yaz.encode('imza|' + g), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']),
    dosya: await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', yaz.encode('dosya|' + g)), 'AES-GCM', false, ['encrypt', 'decrypt']),
    db: b64(await crypto.subtle.digest('SHA-256', yaz.encode('db|' + g))) // veritabanı kuryeyi bununla tanır
  };
}
async function biletYap(env, tur, veri, sure) {
  const k = await anahtarlar(env), iv = crypto.getRandomValues(new Uint8Array(12));
  const s = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: yaz.encode(tur) }, k.bilet,
    yaz.encode(JSON.stringify({ ...veri, son: Math.floor(Date.now() / 1000) + sure })));
  const t = new Uint8Array(12 + s.byteLength); t.set(iv); t.set(new Uint8Array(s), 12);
  return b64(t);
}
async function biletCoz(env, tur, metin) {
  const k = await anahtarlar(env);
  let v;
  try {
    const t = b64Coz(metin || '');
    v = JSON.parse(oku.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.slice(0, 12), additionalData: yaz.encode(tur) }, k.bilet, t.slice(12))));
  } catch (e) { throw new Hata(403, 'Bağlantı geçersiz.'); }
  if (v.son < Date.now() / 1000) throw new Hata(410, 'Bağlantının süresi doldu. Sayfayı yenile.');
  return v;
}
const imzaMetni = d => yaz.encode([d.id, d.drive_id].join('|'));
async function imzala(env, d) { return b64(await crypto.subtle.sign('HMAC', (await anahtarlar(env)).imza, imzaMetni(d))); }
async function imzaTamam(env, d) {
  try { return await crypto.subtle.verify('HMAC', (await anahtarlar(env)).imza, b64Coz(d.imza || ''), imzaMetni(d)); } catch (e) { return false; }
}

/* ------------------------------------------------------------------ veritabanı (isteği yapanın oturumuyla) */
async function rpc(env, istek, ad, p, ham) {
  const yetki = istek && istek.headers.get('authorization');
  const r = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/' + ad, {
    method: 'POST', body: JSON.stringify(p),
    headers: { apikey: env.SUPABASE_ANAHTAR, 'content-type': 'application/json', ...(yetki ? { authorization: yetki } : {}) }
  });
  if (r.ok && ham) return r.arrayBuffer();
  const d = await r.json().catch(() => null);
  if (r.ok) return d;
  if (r.status >= 500) throw new Hata(502, 'Veritabanına ulaşılamadı. Biraz sonra yeniden dene.');
  throw new Hata(r.status === 401 ? 401 : 403, (d && d.message) || 'Bu dosya için yetkin yok.');
}

/* ------------------------------------------------------------------ Google Drive */
async function izin(env) {
  if (B.izin && Date.now() < B.izinSon) return B.izin;
  const y = await env.DEPO.get('yenileme');
  if (!y) throw new Hata(503, 'Dosya deposu henüz bağlanmadı.');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id: env.GOOGLE_KIMLIK, client_secret: env.GOOGLE_GIZLI, refresh_token: y, grant_type: 'refresh_token' })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('Google izni yenilenemedi', r.status, d.error);
    throw new Hata(503, d.error === 'invalid_grant' ? 'Google Drive bağlantısı kopmuş. Yöneticinin yeniden bağlaması gerekiyor.' : 'Google Drive şu an yanıt vermiyor.');
  }
  B.izin = d.access_token; B.izinSon = Date.now() + ((d.expires_in || 3600) - 120) * 1000;
  return B.izin;
}
async function drive(env, adres, o = {}) {
  let r;
  for (let i = 0; i < 2; i++) {
    r = await fetch(/^https:/.test(adres) ? adres : DRIVE + adres, { ...o, headers: { ...(o.headers || {}), authorization: 'Bearer ' + await izin(env) } });
    if (r.status !== 401) break;
    B.izin = null; // izin erken bitmiş: bir kez yenile
  }
  return r;
}
async function driveJson(env, adres, o) {
  const r = await drive(env, adres, o), d = await r.json().catch(() => ({}));
  if (r.ok) return d;
  const neden = (((d.error || {}).errors || [])[0] || {}).reason || '';
  console.error('Drive', r.status, neden);
  if (neden === 'storageQuotaExceeded') throw new Hata(507, 'Google Drive dolu. Yer açılmadan yeni dosya yüklenemez.');
  throw new Hata(502, 'Google Drive işlemi tamamlanamadı.');
}
/* Klasörü bulur, yoksa açar. Adına değil gizli işaretine bakar: Drive'da adı değiştirilse ya da taşınsa da bulunur. */
async function klasor(env, isaret, ad, ust) {
  if (B.klasor[isaret]) return B.klasor[isaret];
  const q = `appProperties has { key='da' and value='${isaret}' } and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const l = await driveJson(env, 'files?' + new URLSearchParams({ q, orderBy: 'createdTime', fields: 'files(id)', pageSize: '1' }));
  const id = l.files && l.files[0] ? l.files[0].id : (await driveJson(env, 'files?fields=id', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: ad, mimeType: 'application/vnd.google-apps.folder', appProperties: { da: isaret }, ...(ust ? { parents: [ust] } : {}) })
  })).id;
  return B.klasor[isaret] = id;
}

/* ------------------------------------------------------------------ yükleme */
async function yuklemeBasla(env, istek) {
  const g = await istek.json().catch(() => ({}));
  const kova = String(g.kova || ''), yol = String(g.yol || ''), boyut = Number(g.boyut), tur = String(g.tur || 'application/octet-stream').toLowerCase().slice(0, 120);
  const ad = String(g.ad || yol.split('/').pop()).replace(/[\u0000-\u001f\\/]+/g, ' ').trim().slice(0, 200) || 'dosya';
  if (!Number.isSafeInteger(boyut) || boyut < 1) throw new Hata(400, 'Dosya boş görünüyor.');
  if (!/^[\w.+-]+\/[\w.+-]+$/.test(tur)) throw new Hata(400, 'Dosya türü okunamadı.');
  await rpc(env, istek, 'dosya_yukle_izni', { p_kova: kova, p_yol: yol, p_boyut: boyut, p_tur: tur });
  const ust = await klasor(env, kova, ALT[kova] || kova, await klasor(env, 'kok', KLASOR));
  const r = await drive(env, YUKLE + '?uploadType=resumable&fields=id,size', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': tur, 'x-upload-content-length': String(boyut) },
    body: JSON.stringify({ name: ad, mimeType: tur, parents: [ust], appProperties: { kova, yol: yol.slice(0, 100) } })
  });
  const oturum = r.headers.get('location');
  if (!r.ok || !oturum) {
    B.klasor = {}; // klasör elle silinmiş olabilir: sonraki denemede yeniden bulunur
    const d = await r.text().catch(() => '');
    console.error('Yükleme başlamadı', r.status);
    throw /storageQuotaExceeded/.test(d) ? new Hata(507, 'Google Drive dolu. Yer açılmadan yeni dosya yüklenemez.') : new Hata(502, 'Yükleme başlatılamadı. Yeniden dene.');
  }
  return { bilet: await biletYap(env, 'yukle', { oturum, kova, yol, ad, tur, boyut }, YUKLEME_SURE), parca: PARCA };
}
async function driveYaniti(env, istek, v, r) {
  if (r.status === 308) { const m = /bytes=0-(\d+)/.exec(r.headers.get('range') || ''); return { sonraki: m ? +m[1] + 1 : 0 }; }
  if (r.status !== 200 && r.status !== 201) {
    console.error('Parça alınmadı', r.status);
    throw new Hata(r.status >= 500 || r.status === 429 ? 502 : 409, r.status >= 500 || r.status === 429 ? 'Google Drive yanıt vermedi.' : 'Yükleme yarıda kaldı. Baştan dene.');
  }
  const d = await r.json(), k = { id: crypto.randomUUID(), drive_id: d.id };
  try {
    if (d.size != null && Number(d.size) !== v.boyut) throw new Hata(409, 'Dosya eksik ulaştı. Baştan dene.');
    await rpc(env, istek, 'dosya_kaydet', { p_id: k.id, p_kova: v.kova, p_yol: v.yol, p_drive_id: k.drive_id, p_imza: await imzala(env, k), p_ad: v.ad, p_tur: v.tur, p_boyut: v.boyut });
  } catch (e) {
    /* Aynı parçanın yanıtı yolda kaybolup yeniden sorulduysa kayıt zaten vardır; o zaman dosya silinmez */
    const eski = await rpc(env, istek, 'dosya_bul', { p_kova: v.kova, p_yol: v.yol, p_is: 'sil' }).catch(() => undefined);
    if (eski && eski.drive_id === d.id) return { bitti: true };
    if (eski !== undefined || e.kod === 409) await drive(env, 'files/' + d.id, { method: 'DELETE' }).catch(() => {});
    throw e;
  }
  return { bitti: true };
}
async function parcaKoy(env, istek, u) {
  const v = await biletCoz(env, 'yukle', u.searchParams.get('b')), bas = Number(u.searchParams.get('bas')), n = Number(u.searchParams.get('n')); // boyu sabit akış n bayttan azını da çoğunu da kabul etmez
  if (!istek.body || !Number.isSafeInteger(bas) || bas < 0 || !(n > 0) || n > PARCA || bas + n > v.boyut || (n % 262144 && bas + n !== v.boyut)) throw new Hata(400, 'Parça geçersiz.');
  const sabit = new FixedLengthStream(n), akis = istek.body.pipeTo(sabit.writable);
  akis.catch(() => {});
  let r;
  try { r = await fetch(v.oturum, { method: 'PUT', headers: { 'content-range': `bytes ${bas}-${bas + n - 1}/${v.boyut}` }, body: sabit.readable }); }
  catch (e) { throw new Hata(502, 'Parça yarıda kaldı.'); } // sayfa nerede kaldığını sorup sürdürür
  return driveYaniti(env, istek, v, r);
}
async function nerede(env, istek, u) {
  const v = await biletCoz(env, 'yukle', u.searchParams.get('b'));
  return driveYaniti(env, istek, v, await fetch(v.oturum, { method: 'PUT', headers: { 'content-range': 'bytes */' + v.boyut, 'content-length': '0' } }));
}

/* ------------------------------------------------------------------ açma, silme */
async function kayitDenetle(env, d) {
  if (!d) throw new Hata(404, 'Dosya bulunamadı.');
  if (!await imzaTamam(env, d)) { console.error('İmza uymuyor', d.id); throw new Hata(404, 'Dosya bulunamadı.'); }
  return d;
}
async function ac(env, istek, u) {
  const g = await istek.json().catch(() => ({}));
  const d = await kayitDenetle(env, g.kaynak
    ? await rpc(env, istek, 'dosya_kaynak_bul', { p_kaynak: g.kaynak, p_token: g.token || null, p_ogrenci: g.ogrenci || null })
    : await rpc(env, istek, 'dosya_bul', { p_kova: String(g.kova || ''), p_yol: String(g.yol || ''), p_is: 'oku' }));
  return { adres: u.origin + '/d/' + await biletYap(env, 'ac', { d: d.drive_id, t: d.tur, a: d.ad, n: d.boyut }, ACMA_SURE), tur: d.tur, ad: d.ad, boyut: d.boyut };
}
async function dosyaVer(env, istek, d, onbellek) {
  const aralik = istek.headers.get('range'), b = new Headers();
  const r = await drive(env, 'files/' + encodeURIComponent(d.d) + '?alt=media', { headers: aralik ? { range: aralik } : {} });
  if (r.status === 416) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + d.n } });
  if (r.status !== 200 && r.status !== 206) {
    if (r.body) await r.body.cancel();
    console.error('Dosya alınamadı', r.status);
    throw r.status === 404 ? new Hata(404, 'Dosya Drive\'da yok; silinmiş olabilir.') : new Hata(502, 'Dosya şu an açılamıyor. Biraz sonra yeniden dene.');
  }
  for (const k of ['content-length', 'content-range']) if (r.headers.get(k)) b.set(k, r.headers.get(k));
  const icerde = ICERDE.test(d.t);
  b.set('content-type', icerde ? d.t : 'application/octet-stream');
  b.set('content-disposition', (icerde ? 'inline' : 'attachment') + "; filename*=UTF-8''" + encodeURIComponent(d.a).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16)));
  b.set('accept-ranges', 'bytes');
  b.set('cache-control', onbellek);
  if (!icerde) b.set('content-security-policy', "default-src 'none'; sandbox");
  return new Response(r.body, { status: r.status, headers: b });
}
async function acikVer(env, istek, u, ctx) {
  const [, , kova, ...k] = u.pathname.split('/'), yol = decodeURIComponent(k.join('/'));
  if (!ACIK_KOVA.test(kova)) throw new Hata(404, 'Dosya bulunamadı.');
  const anahtar = new Request(u.origin + u.pathname), aralik = istek.headers.get('range');
  const hazir = !aralik && await caches.default.match(anahtar);
  if (hazir) return new Response(hazir.body, hazir);
  const d = await rpc(env, null, 'dosya_bul', { p_kova: kova, p_yol: yol, p_is: 'oku' });
  /* Kurye kurulmadan önce yüklenmiş dosya Supabase deposundadır */
  if (!d) return Response.redirect(env.SUPABASE_URL + '/storage/v1/object/public/' + kova + '/' + encodeURIComponent(yol), 302);
  await kayitDenetle(env, d);
  /* Dosya adı rastgele ve değişmez olduğu için uzun süre saklanabilir */
  const r = await dosyaVer(env, istek, { d: d.drive_id, t: d.tur, a: d.ad, n: d.boyut }, 'public, max-age=2592000, immutable');
  if (r.status === 200 && istek.method === 'GET' && /^image\//.test(d.tur) && d.boyut < 10485760) ctx.waitUntil(caches.default.put(anahtar, r.clone()));
  return r;
}
/* Drive'da çöp kutusuna gider; Google 30 gün sonra kendisi siler. Yanlış silinen dosya o sürede Drive'dan kurtarılabilir. */
async function sil(env, istek, u, ctx) {
  const g = await istek.json().catch(() => ({})), kova = String(g.kova || ''), yol = String(g.yol || '');
  const d = await rpc(env, istek, 'dosya_bul', { p_kova: kova, p_yol: yol, p_is: 'sil' });
  if (!d) return { yok: true };
  if (await imzaTamam(env, d)) {
    const r = await drive(env, 'files/' + encodeURIComponent(d.drive_id) + '?fields=id', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: '{"trashed":true}' });
    if (!r.ok && r.status !== 404) { console.error('Silinemedi', r.status); throw new Hata(502, 'Dosya silinemedi. Biraz sonra yeniden dene.'); }
  }
  await rpc(env, istek, 'dosya_kaldir', { p_kova: kova, p_yol: yol });
  if (ACIK_KOVA.test(kova)) ctx.waitUntil(caches.default.delete(new Request(u.origin + '/a/' + kova + '/' + encodeURIComponent(yol))));
  return { ok: true };
}
async function durum(env, istek) {
  const o = await rpc(env, istek, 'dosya_ozet', {});
  try {
    const q = (await driveJson(env, 'about?fields=storageQuota')).storageQuota || {};
    return { ...o, bagli: true, dolu: Number(q.usage || 0), sinir: q.limit ? Number(q.limit) : null };
  } catch (e) { return { ...o, bagli: false, neden: e.message }; }
}

/* ------------------------------------------------------------------ öğrenci dosyaları (80): Drive'da şifreli durur
   Dosya: 1 bayt sürüm + 12 bayt iv + AES-GCM. İçerik veritabanındaki base64 metnidir; çevrilmez, işlemci süresi harcanmasın. */
const GIZLI_IS = /^(ogr_proje_indir|ogr_mesaj_dosya|ogr_arkadas_ses|ogt_ogrenci_proje_indir|ogt_proje_dosya|ogt_mesaj_dosya|ogt_arkadas_ses|ogt_veli_kanit)$/;
const onalti = u => [...new Uint8Array(u)].map(x => x.toString(16).padStart(2, '0')).join('');
async function kilitle(env, id, veri) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: yaz.encode(id) }, (await anahtarlar(env)).dosya, veri));
  const t = new Uint8Array(13 + s.length); t[0] = 1; t.set(iv, 1); t.set(s, 13);
  return t;
}
async function driveKoy(env, ad, kilitli) {
  const ust = await klasor(env, 'gizli', ALT.gizli, await klasor(env, 'kok', KLASOR)), sinir = 'da' + crypto.randomUUID();
  const bas = yaz.encode('--' + sinir + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: ad, mimeType: 'application/octet-stream', parents: [ust] }) +
    '\r\n--' + sinir + '\r\ncontent-type: application/octet-stream\r\n\r\n'), son = yaz.encode('\r\n--' + sinir + '--');
  const govde = new Uint8Array(bas.length + kilitli.length + son.length); govde.set(bas); govde.set(kilitli, bas.length); govde.set(son, bas.length + kilitli.length);
  return driveJson(env, YUKLE + '?uploadType=multipart&fields=id,md5Checksum', { method: 'POST', headers: { 'content-type': 'multipart/related; boundary=' + sinir }, body: govde });
}
/* Kim görebilir kararı yine veritabanında: aynı işlev, isteği yapanın oturumuyla sorulur */
async function gizliVer(env, istek) {
  const g = await istek.json().catch(() => ({}));
  if (!GIZLI_IS.test(g.is || '')) throw new Hata(404, 'Böyle bir adres yok.');
  const d = await rpc(env, istek, g.is, g.p || {}) || {}, basla = { 'content-type': 'text/plain', 'cache-control': 'no-store' };
  if (d.icerik_b64 || d.b64) return new Response(d.icerik_b64 || d.b64, { headers: basla });
  const k = await kayitDenetle(env, d.kurye), r = await drive(env, 'files/' + encodeURIComponent(k.drive_id) + '?alt=media');
  if (!r.ok) { if (r.body) await r.body.cancel(); console.error('Öğrenci dosyası alınamadı', r.status); throw r.status === 404 ? new Hata(404, 'Dosya Drive\'da yok; silinmiş olabilir.') : new Hata(502, 'Dosya şu an açılamıyor. Biraz sonra yeniden dene.'); }
  const t = new Uint8Array(await r.arrayBuffer());
  try { return new Response(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.subarray(1, 13), additionalData: yaz.encode(k.id) }, (await anahtarlar(env)).dosya, t.subarray(13)), { headers: basla }); }
  catch (e) { console.error('Şifre çözülemedi', k.id); throw new Hata(500, 'Dosya bozulmuş görünüyor. Öğretmenine haber ver.'); }
}
async function tasiAyarla(env, istek) {
  const g = await istek.json().catch(() => ({}));
  const ozet = onalti(await crypto.subtle.digest('SHA-256', yaz.encode((await anahtarlar(env)).db)));
  return { acik: await rpc(env, istek, 'kurye_tasi_ayarla', { p_ozet: ozet, p_acik: !!g.acik }) };
}
/* Velisi artık izin vermeyen dosya veritabanına döner (81); Drive'daki kopya sonraki turda silinir */
async function geriGetir(env, x) {
  const p_anahtar = (await anahtarlar(env)).db, k = await kayitDenetle(env, x), r = await drive(env, 'files/' + encodeURIComponent(k.drive_id) + '?alt=media');
  if (!r.ok) { if (r.body) await r.body.cancel(); throw new Error('Drive ' + r.status); }
  const t = new Uint8Array(await r.arrayBuffer());
  const veri = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.subarray(1, 13), additionalData: yaz.encode(k.id) }, (await anahtarlar(env)).dosya, t.subarray(13));
  await rpc(env, null, 'kurye_geri', { p_anahtar, p_id: k.id, p_icerik: oku.decode(veri) });
}
async function birTasi(env, x) {
  const p_anahtar = (await anahtarlar(env)).db, id = crypto.randomUUID();
  const ham = new Uint8Array(await rpc(env, null, 'kurye_icerik', { p_anahtar, p_tur: x.tur, p_kayit: x.kayit }, true));
  if (ham.length < 3 || ham[0] !== 34 || ham[ham.length - 1] !== 34 || ham.includes(92)) throw new Error('içerik beklenen biçimde değil'); // "…" ve kaçışsız
  const veri = ham.subarray(1, -1), kilitli = await kilitle(env, id, veri);
  const d = await driveKoy(env, x.tur + '-' + id.slice(0, 8) + '.kilitli', kilitli);
  const at = () => drive(env, 'files/' + d.id, { method: 'DELETE' }).then(r => r.body && r.body.cancel()).catch(() => {});
  /* Veritabanındaki asıl silineceği için Drive'a eksiksiz ulaştığına bakılır */
  if (d.md5Checksum !== onalti(await crypto.subtle.digest('MD5', kilitli))) { await at(); throw new Error('Drive\'daki kopya aynı değil'); }
  /* Yanıt yolda kaybolursa Drive'daki silinmez: kayıt yapılmış olabilir */
  const tamam = await rpc(env, null, 'kurye_tasindi', { p_anahtar, p_tur: x.tur, p_kayit: x.kayit, p_ozet: onalti(await crypto.subtle.digest('MD5', veri)), p_id: id, p_drive_id: d.id, p_imza: await imzala(env, { id, drive_id: d.id }), p_boyut: kilitli.length });
  if (tamam === false) await at();
}
/* Veli onayının kanıtı (95): ad, IP, tarayıcı, cevaplar ve zaman şifreli Drive'a; veritabanında yalnız yeri kalır.
   Dosyada kanıtın base64'ü durur (öbür gizli dosyalar gibi), veritabanı aynı metnin özetiyle karşılaştırır. */
async function kanitTasi(env, x) {
  const p_anahtar = (await anahtarlar(env)).db, id = crypto.randomUUID(), ham = yaz.encode(x.v);
  let b = ''; for (let i = 0; i < ham.length; i += 0x8000) b += String.fromCharCode.apply(null, ham.subarray(i, i + 0x8000));
  const kilitli = await kilitle(env, id, yaz.encode(btoa(b))), d = await driveKoy(env, 'onay-' + id.slice(0, 8) + '.kilitli', kilitli);
  const at = () => drive(env, 'files/' + d.id, { method: 'DELETE' }).then(r => r.body && r.body.cancel()).catch(() => {});
  if (d.md5Checksum !== onalti(await crypto.subtle.digest('MD5', kilitli))) { await at(); throw new Error('Drive\'daki kopya aynı değil'); }
  const tamam = await rpc(env, null, 'kurye_kanit_tasindi', { p_anahtar, p_izin: x.id, p_ozet: onalti(await crypto.subtle.digest('MD5', ham)), p_id: id, p_drive_id: d.id, p_imza: await imzala(env, { id, drive_id: d.id }) });
  if (tamam === false) await at();
}
async function zamanli(env) {
  if (!await env.DEPO.get('yenileme')) return;
  const p_anahtar = (await anahtarlar(env)).db;
  let is;
  try { is = await rpc(env, null, 'kurye_isler', { p_anahtar }); } catch (e) { if (e.kod === 403) return; throw e; } // taşıma hiç açılmamış
  const silindi = [];
  for (const id of is.sil) {
    const r = await drive(env, 'files/' + encodeURIComponent(id), { method: 'DELETE' });
    if (r.ok || r.status === 404) silindi.push(id); else console.error('Drive\'dan silinemedi', r.status);
    if (r.body) await r.body.cancel();
  }
  if (silindi.length) await rpc(env, null, 'kurye_silindi', { p_anahtar, p_idler: silindi });
  let top = 0;
  for (const x of is.geri || []) {
    if (top && top + x.boyut > 2e6) continue;
    top += x.boyut;
    try { await geriGetir(env, x); } catch (e) { console.error('Geri getirilemedi', e.message); }
  }
  for (const x of is.tasi) {
    if (top && top + x.boyut > 2e6) continue; // bir turda az iş: ücretsiz planın işlemci süresi kısa
    top += x.boyut;
    try { await birTasi(env, x); } catch (e) { console.error('Taşınamadı', x.tur, e.message); }
  }
  for (const x of is.kanit || []) { // küçük metinler, dosyalardan sonra
    try { await kanitTasi(env, x); } catch (e) { console.error('Onay kanıtı taşınamadı', e.message); }
  }
}

/* ------------------------------------------------------------------ oyun ilerlemesi (83): kişi başına, oyun başına bir şifreli dosya
   Her kayıt yeni dosyadır, eskisi sonra silinir: yarıda kalan yazma eldeki kaydı bozmaz. Öğrenci "authorization: Ogrenci JETON" ile gelir.
   94: velisi Drive iznini vermemiş öğrencinin kaydı Drive'a değil veritabanına yazılır (ilerleme_yer → drive: false). */
async function ilerleme(env, istek, u, ctx) {
  const oyun = u.searchParams.get('oyun') || '', ogr = /^Ogrenci (.{1,200})$/.exec(istek.headers.get('authorization') || ''), p_token = ogr ? ogr[1] : null, kim = ogr ? null : istek;
  let y;
  try { y = await rpc(env, kim, 'ilerleme_yer', { p_token, p_oyun: oyun }); }
  catch (e) { throw /^Could not find/.test(e.message) ? new Hata(404, 'İlerleme deposu henüz açılmadı.') : e; }
  if (istek.method === 'GET') {
    const h = { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-surum': String(y.surum), 'x-kisi': y.kisi };
    if (!y.surum) return new Response('', { headers: h });
    if (y.icerik) return new Response(Uint8Array.from(atob(y.icerik), c => c.charCodeAt(0)), { headers: h }); // 94: izinsiz öğrencinin kaydı veritabanında
    const k = await kayitDenetle(env, y), r = await drive(env, 'files/' + encodeURIComponent(k.drive_id) + '?alt=media');
    if (!r.ok) {
      if (r.body) await r.body.cancel();
      if (r.status === 404) return new Response('', { headers: { ...h, 'x-kayip': '1' } }); // Drive'dan elle silinmiş: baştan başlanabilsin
      console.error('İlerleme alınamadı', r.status); throw new Hata(502, 'Kayıtlı çalışma şu an açılamıyor.');
    }
    const t = new Uint8Array(await r.arrayBuffer());
    try { return new Response(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.subarray(1, 13), additionalData: yaz.encode(k.id) }, (await anahtarlar(env)).dosya, t.subarray(13)), { headers: h }); }
    catch (e) { console.error('Şifre çözülemedi', k.id); throw new Hata(500, 'Kayıtlı çalışma bozulmuş görünüyor.'); }
  }
  const surum = Number(u.searchParams.get('surum'));
  if (surum !== y.surum) throw new Hata(409, 'Çalışman başka bir yerde değişmiş.');
  if (Number(istek.headers.get('content-length') || 0) > ILERLEME_SINIR) throw new Hata(413, 'Çalışma hesaba sığmayacak kadar büyük.');
  const veri = new Uint8Array(await istek.arrayBuffer());
  if (!veri.length) throw new Hata(400, 'Boş kayıt.');
  if (veri.length > ILERLEME_SINIR) throw new Hata(413, 'Çalışma hesaba sığmayacak kadar büyük.');
  if (y.drive === false) { // 94: velisi Drive'a izin vermemiş öğrenci; Drive'daki eski sürümü veritabanı çöpe yazar
    let b = ''; for (let i = 0; i < veri.length; i += 0x8000) b += String.fromCharCode.apply(null, veri.subarray(i, i + 0x8000));
    const yeni = await rpc(env, kim, 'ilerleme_db_yaz', { p_anahtar: (await anahtarlar(env)).db, p_token, p_oyun: oyun, p_surum: surum, p_icerik: btoa(b) });
    if (!yeni) throw new Hata(409, 'Çalışman başka bir yerde değişmiş.');
    return { surum: yeni };
  }
  const id = y.id || crypto.randomUUID(), kilitli = await kilitle(env, id, veri), d = await driveKoy(env, 'ilerleme-' + id.slice(0, 8) + '.kilitli', kilitli);
  const at = () => drive(env, 'files/' + d.id, { method: 'DELETE' }).then(r => r.body && r.body.cancel()).catch(() => {});
  if (d.md5Checksum !== onalti(await crypto.subtle.digest('MD5', kilitli))) { await at(); throw new Hata(502, 'Kayıt tamamlanamadı.'); }
  let yeni;
  try { yeni = await rpc(env, kim, 'ilerleme_yazildi', { p_anahtar: (await anahtarlar(env)).db, p_token, p_oyun: oyun, p_surum: surum, p_id: id, p_drive_id: d.id, p_imza: await imzala(env, { id, drive_id: d.id }), p_boyut: kilitli.length }); }
  catch (e) { if (e.kod !== 502) await at(); throw e; } // 502: kayıt yapılmış olabilir, dosya silinmez
  if (!yeni) { await at(); throw new Hata(409, 'Çalışman başka bir yerde değişmiş.'); }
  /* Eski dosya hemen silinir; olmazsa çöp listesinde kalır, zamanlı iş siler */
  if (y.drive_id) ctx.waitUntil(drive(env, 'files/' + encodeURIComponent(y.drive_id), { method: 'DELETE' }).then(async r => {
    if (r.body) await r.body.cancel();
    if (r.ok || r.status === 404) await rpc(env, null, 'kurye_silindi', { p_anahtar: (await anahtarlar(env)).db, p_idler: [y.drive_id] });
  }).catch(e => console.error('Eski ilerleme silinemedi', e.message)));
  return { surum: yeni };
}

/* ------------------------------------------------------------------ Google hesabını bağlama (yalnız kurulum şifresini bilen) */
const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function sayfa(ic, kod = 200, ek = {}) {
  return new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Dosya deposu</title>' +
    '<style>body{font:17px/1.6 system-ui,sans-serif;max-width:34rem;margin:8vh auto;padding:0 1.2rem;color:#1d2733}h1{font-size:1.5rem}code{overflow-wrap:anywhere;font-size:1.1rem}input,button{font:inherit;padding:.7rem 1rem;border-radius:.6rem;border:1px solid #9aa7b5;width:100%;box-sizing:border-box;margin:.4rem 0}button{background:#1f5fbf;color:#fff;border:0;cursor:pointer}</style>' + ic + '</html>',
    { status: kod, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'", 'referrer-policy': 'same-origin', 'x-content-type-options': 'nosniff', ...ek } });
}
async function ayni(a, b) {
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', yaz.encode(s))));
  const p = new Uint8Array(x), q = new Uint8Array(y); let f = 0;
  for (let i = 0; i < p.length; i++) f |= p[i] ^ q[i];
  return f === 0;
}
async function kurulum(env, istek, u) {
  const eksik = ['GOOGLE_KIMLIK', 'GOOGLE_GIZLI', 'KURULUM_SIFRESI'].filter(k => !env[k]);
  if (eksik.length) return sayfa('<h1>Bir ayar eksik</h1><p>Cloudflare\'de şu ayarlar girilmemiş: <b>' + eksik.join(', ') + '</b></p>', 503);
  if (env.KURULUM_SIFRESI.length < 12) return sayfa('<h1>Kurulum şifresi kısa</h1><p>KURULUM_SIFRESI en az 12 karakter olmalı.</p>', 503);
  const donus = u.origin + '/kurulum/donus';
  if (u.pathname === '/kurulum/donus') {
    const cerez = (/(?:^|;\s*)__Host-kurulum=([\w-]+)/.exec(istek.headers.get('cookie') || '') || [])[1] || '';
    const s = await biletCoz(env, 'kurulum', u.searchParams.get('state'));
    if (!cerez || !await ayni(cerez, s.c)) throw new Hata(403, 'Bağlantı başka bir tarayıcıda başlatılmış. Kurulumu baştan aç.');
    if (!u.searchParams.get('code')) return sayfa('<h1>İzin verilmedi</h1><p><a href="/kurulum">Yeniden dene</a></p>', 400);
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code: u.searchParams.get('code'), client_id: env.GOOGLE_KIMLIK, client_secret: env.GOOGLE_GIZLI, redirect_uri: donus, grant_type: 'authorization_code' }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.refresh_token) { console.error('Kurulum', r.status, d.error); return sayfa('<h1>Google bağlanamadı</h1><p>Neden: ' + h(d.error || 'kalıcı izin gelmedi') + '</p><p><a href="/kurulum">Yeniden dene</a></p>', 502); }
    if (!String(d.scope || '').split(' ').includes('https://www.googleapis.com/auth/drive.file')) return sayfa('<h1>Drive izni işaretlenmemiş</h1><p>Google\'ın izin ekranında Drive kutusunu işaretlemen gerekiyor.</p><p><a href="/kurulum">Yeniden dene</a></p>', 400);
    /* Başka Google hesabı bağlanırsa eski dosyalar açılmaz: önce kimin bağlandığına bakılır */
    const kim = await (await fetch(DRIVE + 'about?fields=user(permissionId,emailAddress)', { headers: { authorization: 'Bearer ' + d.access_token } })).json().catch(() => ({}));
    const kisi = (kim.user || {}).permissionId || '', eski = await env.DEPO.get('hesap');
    if (!kisi) return sayfa('<h1>Drive\'a ulaşılamadı</h1><p>Google Cloud\'da "Google Drive API" açık mı, bak.</p><p><a href="/kurulum">Yeniden dene</a></p>', 502);
    if (eski && eski !== kisi) return sayfa('<h1>Bu başka bir Google hesabı</h1><p>Yüklü dosyalar ilk bağlanan hesapta duruyor. Aynı hesapla yeniden dene.</p><p><a href="/kurulum">Yeniden dene</a></p>', 409);
    await env.DEPO.put('hesap', kisi); await env.DEPO.put('yenileme', d.refresh_token);
    B.izin = null; B.klasor = {};
    return sayfa('<h1>Drive bağlandı ✓</h1><p>Hesap: <b>' + h((kim.user || {}).emailAddress || '') + '</b></p><p>Dosyalar Drive\'da "' + KLASOR + '" klasöründe duracak. Bu sayfayı kapatabilirsin.</p>', 200, { 'set-cookie': '__Host-kurulum=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax' });
  }
  if (istek.method === 'POST') {
    if (istek.headers.get('origin') !== u.origin) throw new Hata(403, 'İstek bu sayfadan gelmedi.');
    const f = await istek.formData();
    if (!await ayni(String(f.get('sifre') || ''), env.KURULUM_SIFRESI)) { await new Promise(k => setTimeout(k, 1500)); return sayfa('<h1>Şifre yanlış</h1><p><a href="/kurulum">Yeniden dene</a></p>', 403); }
    const yedek = String(f.get('yedek') || '').trim(), var_ = await env.DEPO.get('gizli');
    if (f.get('is') === 'yedek') return var_ ? sayfa('<h1>Yedek anahtar</h1><p><code>' + h(var_) + '</code></p><p>Bunu şifrelerini sakladığın yere kaydet; fotoğrafını çekme, kimseye gönderme. Kuryenin deposu bir gün silinirse Drive\'daki öğrenci dosyaları yalnız bununla açılır.</p><p><a href="/kurulum">Geri dön</a></p>')
      : sayfa('<h1>Henüz anahtar yok</h1><p>Önce Google\'ı bağla.</p><p><a href="/kurulum">Geri dön</a></p>', 409);
    if (!var_) {
      if (yedek && !/^[\w-]{43}$/.test(yedek)) return sayfa('<h1>Yedek anahtar hatalı</h1><p>43 karakter olmalı.</p><p><a href="/kurulum">Yeniden dene</a></p>', 400);
      await env.DEPO.put('gizli', yedek || b64(crypto.getRandomValues(new Uint8Array(32)))); B.anahtar = null;
    }
    const c = b64(crypto.getRandomValues(new Uint8Array(24)));
    return new Response(null, { status: 303, headers: {
      location: 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: env.GOOGLE_KIMLIK, redirect_uri: donus, response_type: 'code', scope: 'https://www.googleapis.com/auth/drive.file', access_type: 'offline', prompt: 'consent', state: await biletYap(env, 'kurulum', { c }, KURULUM_SURE) }),
      'set-cookie': `__Host-kurulum=${c}; Path=/; Max-Age=${KURULUM_SURE}; Secure; HttpOnly; SameSite=Lax`, 'cache-control': 'no-store' } });
  }
  return sayfa('<h1>Google Drive\'ı bağla</h1><p>' + (await env.DEPO.get('yenileme') ? 'Drive şu an bağlı. Bağlantı koptuysa aynı hesapla yeniden bağla.' : 'Kurulum şifreni yaz, sonra Google\'da izin ver.') +
    '</p><form method="post"><input type="password" name="sifre" required autocomplete="off" aria-label="Kurulum şifresi" placeholder="Kurulum şifresi">' +
    (await env.DEPO.get('gizli') ? '' : '<input name="yedek" autocomplete="off" aria-label="Yedek anahtar" placeholder="Yedek anahtar (ilk kurulumda boş bırak)">') +
    '<button>Google ile bağla</button><button name="is" value="yedek">Yedek anahtarı göster</button></form><p>Kurye yalnız kendi yüklediği dosyaları görür, Drive\'daki öbür dosyalarına erişemez.</p>');
}

/* ------------------------------------------------------------------ giriş */
function koken(env, istek) { const k = istek.headers.get('origin'); return k && (env.SITELER || '').split(' ').includes(k) ? k : ''; }
export default {
  async scheduled(olay, env, ctx) { ctx.waitUntil(zamanli(env).catch(e => console.error('Zamanlı iş', e.message))); },
  async fetch(istek, env, ctx) {
    const u = new URL(istek.url), y = istek.method + ' ' + u.pathname, k = koken(env, istek);
    let r;
    try {
      if (istek.method === 'OPTIONS') r = new Response(null, { status: 204, headers: { 'access-control-allow-methods': 'GET, HEAD, PUT, POST', 'access-control-allow-headers': 'authorization, content-type, range', 'access-control-max-age': '86400' } });
      else if (/^(GET|POST) \/kurulum$/.test(y) || y === 'GET /kurulum/donus') return await kurulum(env, istek, u);
      else if (/^(GET|HEAD) \/d\//.test(y)) r = await dosyaVer(env, istek, await biletCoz(env, 'ac', u.pathname.slice(3)), 'private, max-age=3600');
      else if (/^(GET|HEAD) \/a\//.test(y)) r = await acikVer(env, istek, u, ctx);
      else {
        const is = { 'POST /yukle': yuklemeBasla, 'PUT /yukle': parcaKoy, 'GET /yukle': nerede, 'POST /ac': ac, 'POST /sil': sil, 'GET /durum': durum, 'POST /gizli': gizliVer, 'POST /tasi': tasiAyarla, 'GET /ilerleme': ilerleme, 'PUT /ilerleme': ilerleme }[y];
        if (!is) throw new Hata(404, 'Böyle bir adres yok.');
        r = await is(env, istek, u, ctx);
        if (!(r instanceof Response)) r = Response.json(r, { headers: { 'cache-control': 'no-store' } });
      }
    } catch (e) {
      if (!(e instanceof Hata)) console.error(e && e.stack || e);
      const m = e instanceof Hata ? e.message : 'Beklenmeyen bir sorun oldu.';
      if (u.pathname.startsWith('/kurulum')) return sayfa('<h1>Olmadı</h1><p>' + h(m) + '</p><p><a href="/kurulum">Başa dön</a></p>', e.kod || 500);
      r = Response.json({ hata: m }, { status: e.kod || 500, headers: { 'cache-control': 'no-store' } });
    }
    if (istek.method === 'HEAD' && r.body) { await r.body.cancel(); r = new Response(null, r); }
    r = new Response(r.body, r);
    r.headers.set('x-content-type-options', 'nosniff'); r.headers.set('referrer-policy', 'no-referrer');
    r.headers.append('vary', 'Origin');
    if (k) { r.headers.set('access-control-allow-origin', k); r.headers.set('access-control-expose-headers', 'content-length, content-range, x-surum, x-kisi, x-kayip'); }
    return r;
  }
};
