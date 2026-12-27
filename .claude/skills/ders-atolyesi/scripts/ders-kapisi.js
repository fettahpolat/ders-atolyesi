// Ders sayfalarının kapısı (6.69): bütün ders sayfaları girişsiz kapalı, herkese açık sayfalar açık; giriş yapanda içerik aynen görünür.
// PR'da ayrı işte çalışır. Elle: SURE=240000 node tarayici.js ders-kapisi.js
const fs = require('fs'), path = require('path'), KOK = path.resolve(__dirname, '../../../..');
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, ADRES = 'http://localhost:' + (process.env.PORT || 8175) + '/';
const ARAC = ['hikaye-makinesi', 'dogru-mu', 'cizimi-tahmin', 'yz-avi', 'komut-ustasi', 'makineye-ogret', 'oneri-makinesi', 'resim-makinesi', 'mbot-rehber'].map(x => x + '.html');
const ACIK = ['index', 'giris', 'portfolyo', 'oyunlar', 'satranc', 'polatcraft', 'gorev-sahasi', 'yagmur-ormani', 'sifirdan-turnuvaya', 'kod-tuvali', 'klavye', 'kitap', 'oku', 'blok', 'blok-sozlugu', 'mblock', 'lisanslar'].map(x => x + '.html');
module.exports = async ({ ac, git, tas, foto, sql }) => {
  const kusur = []; let n = 0; const bek = (ok, ad) => { n++; if (!ok) kusur.push(ad); };
  const hepsi = fs.readdirSync(KOK).filter(f => f.endsWith('.html')).sort(), isaretli = f => fs.readFileSync(path.join(KOK, f), 'utf8').includes('data-giris="1"');
  const ders = hepsi.filter(f => /^(ogrenci-|tahta-|atolye-|ek-)?(dijital|robotik|tasarim|mbot|ozel[a-z]*)-\d+\.html$/.test(f) || ARAC.includes(f));
  bek(ders.length > 400, 'ders sayfası sayısı az: ' + ders.length);
  hepsi.forEach(f => bek(isaretli(f) === ders.includes(f), f + ': sayfa başındaki işaret yanlış'));
  const hal = p => p.evaluate(() => { const k = document.getElementById('ders-kilit'), i = document.querySelector('main, .board, body > div');
    return { neden: k ? k.dataset.neden || 'baska' : '', gizli: !!i && getComputedStyle(i).visibility === 'hidden', yazi: document.body.innerText.length, bag: k ? [...k.querySelectorAll('a')].map(a => a.getAttribute('href').split('/').pop()) : [] }; });
  // 1. Girişsiz: ders sayfalarının hepsi, sekiz pencerede
  const kuyruk = ders.slice();
  await Promise.all(Array.from({ length: 8 }, async (_, i) => {
    const p = await ac(0, null, i % 2 ? TEL : undefined); let f; p.on('pageerror', e => kusur.push(f + ' | sayfa hatası: ' + e.message.split('\n')[0]));
    while ((f = kuyruk.shift())) try {
      await p.goto(ADRES + f, { waitUntil: 'domcontentloaded' }); const h = await hal(p);
      bek(h.neden === 'giris' && h.gizli && h.yazi < 400, f + ': girişsiz görünüyor ' + JSON.stringify(h));
      bek(h.bag[0] === 'portfolyo.html?geri=' + f && h.bag[1] === 'giris.html?geri=' + f, f + ': giriş düğmeleri geri dönmüyor ' + h.bag);
    } catch (e) { kusur.push(f + ' | açılmadı: ' + e.message.split('\n')[0]); }
    await p.context().close();
  }));
  // 2. Herkese açık sayfalar kapanmadı; sunucudan yanıt gelince de kapı yerinde durur; adres ekleri
  for (const [ad, vp] of [['masa'], ['tel', TEL]]) {
    const p = await ac(0, null, vp);
    if (!vp) for (const f of ACIK) { await git(p, f, 700); const h = await hal(p); bek(!h.neden && !h.gizli, f + ': herkese açık sayfa kapandı'); }
    for (const f of ['robotik-10.html', 'tahta-dijital-1.html', 'ogrenci-tasarim-5.html']) {
      await git(p, f, 2500); const h = await hal(p); bek(h.neden === 'giris' && h.gizli, f + ': kapı sonradan kalktı'); bek(await tas(p) <= 1, f + ': kapı yana taşıyor'); await foto(p, `kapi-${ad}-${f.replace('.html', '')}`);
      bek(await p.$$eval('#ders-kilit .btn', l => l.every(b => b.getBoundingClientRect().height >= 44)), f + ': düğme küçük');
    }
    await git(p, 'tahta-robotik-3.html?sube=a1#4', 500); let h = await hal(p); bek(decodeURIComponent(h.bag[1] || '') === 'giris.html?geri=tahta-robotik-3.html?sube=a1#4', 'tahtanın sayfası korunmuyor ' + h.bag);
    await git(p, 'robotik-3.html?fbclid=A_b.c', 500); h = await hal(p); bek(h.bag[1] === 'giris.html?geri=robotik-3.html', 'yabancı ek atılmıyor ' + h.bag);
    bek(await p.evaluate(() => ['https://kotu.example/a.html', '//kotu.example', 'javascript:alert(1)', '../a.html', 'a.html?x=<b>'].every(x => !daGeriTemiz(x)) && !!daGeriTemiz('ders.html?k=robotik-1')), 'dönüş adresi başka siteye gidebiliyor');
    await p.context().close();
  }
  // 3. Giriş yapanda ders açık: öğrenci kendi dersini, öğretmen kendi kurumunun dersini, zümre başkanı hepsini
  const orn = on => ders.filter(f => on.test(f) && /-(1|17|30)\.html$/.test(f));
  const gez = async (p, ad, l, bekle) => { p.on('pageerror', e => kusur.push(ad + ' | sayfa hatası: ' + e.message.split('\n')[0]));
    for (const f of l) { await git(p, f, 1800); const h = await hal(p); bek(h.neden === bekle && h.gizli === (bekle === 'onay'), `${ad} ${f}: ${JSON.stringify(h)}`); } };
  const [o, t, b] = [await ac(1), await ac(0, K + '03'), await ac(0, K + '08')];
  await b.addInitScript(() => { if (origin === 'null') return; const r = JSON.parse(localStorage.getItem('da_rol')); localStorage.setItem('da_rol', JSON.stringify(Object.assign(r, { kod: 'zumre', ad: 'Zümre başkanı' }))); });
  await git(o, 'portfolyo.html', 2500);
  await Promise.all([
    gez(o, 'öğrenci', orn(/^(ogrenci-|tahta-|ek-)?(robotik|mbot)-/), '').then(() => gez(o, 'öğrenci başka ders', ['tasarim-1.html', 'yz-avi.html'], 'baska')),
    gez(t, 'öğretmen', orn(/^(ogrenci-|tahta-|ek-)?(robotik|mbot)-/).concat('mbot-rehber.html'), ''),
    gez(b, 'zümre başkanı', orn(/^(ogrenci-|tahta-|atolye-|ek-)?(dijital|tasarim|robotik)-/).concat(ARAC), '')]);
  await git(t, 'tahta-robotik-1.html', 2000); await foto(t, 'kapi-ogretmen-tahta'); await git(o, 'ogrenci-robotik-1.html', 2000); await foto(o, 'kapi-ogrenci-adim');
  // 4. İnternet kesik: girişli öğretmenin dersi kapanmaz. Süresi bitmiş giriş sunucuda reddedilince kapanır.
  await t.route(/supabase\.co/, r => r.abort()); await gez(t, 'internetsiz öğretmen', ['tahta-robotik-2.html'], '');
  const kayit = await t.evaluate(() => { const k = Object.keys(localStorage).find(x => /^sb-.*-auth-token$/.test(x)); return [k, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(k)), { expires_at: 1000 }))]; });
  const s = await ac(0); await s.addInitScript(([k, v]) => { if (origin === 'null' || sessionStorage.getItem('kapi_deneme')) return; sessionStorage.setItem('kapi_deneme', '1'); localStorage.setItem(k, v); }, kayit); // giriş bir kez konur, site silerse geri gelmez
  await s.route(/supabase\.co/, r => r.abort()); await gez(s, 'internetsiz, süresi bitmiş öğretmen', ['tahta-robotik-2.html'], '');
  await s.unroute(/supabase\.co/); await s.route(/auth\/v1\/token/, r => r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill({ status: 400, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{"error":"invalid_grant","error_description":"Invalid Refresh Token"}' }));
  await git(s, 'tahta-robotik-2.html', 4000); bek((await hal(s)).neden === 'giris', 'girişi geçersiz olan öğretmene ders açık kaldı');
  // 5. Yerel sınıf programı (6.51): hesap yok, dersler açık
  const y = await ac(0); await y.addInitScript(() => { window.DA_YEREL = { rol: 'ogretmen', ad: '' }; }); await git(y, 'tahta-robotik-1.html', 1500); const yh = await hal(y); bek(!yh.neden && !yh.gizli, 'yerel sınıfta ders kapandı');
  // 6. Onay bekleyen hesap (en sonda: ortak veriyi değiştirir)
  await sql(`set session_replication_role=replica; update profiller set durum='beklemede' where id='${K}03'`);
  const w = await ac(0, K + '03'); await gez(w, 'onaysız öğretmen', ['robotik-1.html', 'mbot-1.html'], 'onay'); await foto(w, 'kapi-onaysiz');
  await sql(`set session_replication_role=replica; update profiller set durum='aktif' where id='${K}03'`);
  console.log(kusur.join('\n')); console.log(`\n${ders.length} ders sayfası, ${n} denetim, ${kusur.length} kusur.`);
  if (kusur.length) process.exit(1);
};
