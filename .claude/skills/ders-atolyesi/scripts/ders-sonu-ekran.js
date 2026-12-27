// Ders bitince oturum kapanması gerçek tarayıcıda, gerçek saatle (6.70): ayar ekranı, uyarı, son dakika, "Ders bitti" perdesi, ikinci sekme,
// saati yanlış bilgisayar, başka öğretmenin öğrencisi, canlı derste olan öğrenci. Zil de açıktır: perde zili susturmamalı.
// Önce kur.sh. SES_IZNI=1 SURE=420000 node tarayici.js ders-sonu-ekran.js   (yaklaşık 4 dakika; ders saatleri dakikalık olduğundan beklenir)
// İstanbul'da gece 23.45-01.30 arası çalışmaz: dersler gece yarısını aşamaz.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, tas, foto, sql }) => {
  let n = 0; const kusur = [], bek = (ok, ad, ek) => { n++; if (!ok) kusur.push(ad); console.log((ok ? 'TAMAM ' : 'KALDI ') + ad + (ok || ek === undefined ? '' : ' ' + JSON.stringify(ek))); };
  const q = async s => { const [e, o] = await sql(s); if (e) { kusur.push('sql: ' + e); console.log('SQL', e); } return o; };
  const saatler = async () => (await q(`select to_char(now() at time zone 'Europe/Istanbul','HH24 MI SS')`)).split(' ').map(Number);
  const [hh, mm] = await saatler(), dk0 = hh * 60 + mm; if (dk0 < 90 || dk0 > 1425) { console.log('Gece yarısına yakın: ders sonu denemesi atlandı.'); return; }
  const sa = d => ('0' + Math.floor(d / 60)).slice(-2) + ':' + ('0' + d % 60).slice(-2);
  const yazi = (p, s) => p.$eval(s, e => e.innerText.replace(/\s+/g, ' ')).catch(() => ''), var_ = async (p, s) => !!(await p.locator(s).count());
  const izle = p => p.on('pageerror', e => kusur.push('sayfa hatası: ' + e.message));
  const jpg = (p, ad) => p.screenshot({ path: `/tmp/da-deneme/resim/${ad}.png` });

  // 03 öğretmen: a1 (jeton1, jeton2, jeton3) ve a2 (jeton8, canlı derste); 04 başka öğretmen: a9 (jeton9), aynı saatte biten ders, ayarı kapalı
  await q(`insert into auth.users(id,email,raw_user_meta_data) values('${K}04','k04@deneme','{"ad_soyad":"Uzak Öğretmen"}') on conflict do nothing`);
  await q(`set session_replication_role=replica; delete from takvim_olaylari where current_date between baslangic and bitis; delete from program_gunleri; delete from zil_ayar;
    update donemler set baslangic=least(baslangic,current_date-30), bitis=greatest(bitis,current_date+30) where id=program_donemi();
    insert into kurumlar(id,ad) values('${K}c2','Uzak Kurum');
    update profiller set durum='aktif',unvan='ogretmen',yetkiler=(select yetkiler from unvanlar where kod='ogretmen') where id='${K}04';
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a9',ders_id,'${K}04','Uzak şube','${K}c2','DENE09' from subeler where id='${K}a1';
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a2',ders_id,ogretmen_id,'Deneme 2',kurum_id,'DENE02' from subeler where id='${K}a1';
    insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}b9','${K}a9','Ö09','Uzak Öğrenci','1009'),('${K}b8','${K}a2','Ö08','İkinci Şube','1008');
    insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select i::uuid,o::uuid,program_donemi(),k,extract(isodow from now() at time zone 'Europe/Istanbul')
      from (values('${K}e0','${K}03',(select kurum_id from subeler where id='${K}a1')),('${K}e9','${K}04','${K}c2'::uuid)) x(i,o,k)`);

  // 1. Ayar ekranı
  await q(`set session_replication_role=replica; insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values('${K}f1','${K}e0','00:10','${sa(dk0 + 12)}','x','${K}a1')`);
  for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
    const o = await ac(0, K + '03', vp); izle(o); await git(o, 'program.html', 2500); await o.waitForSelector('#ders-sonu');
    if (ekran === 'masa') {
      bek(/açık kalıyor/.test(await yazi(o, '#ders-sonu')) && !/Bugün/.test(await yazi(o, '#ders-sonu')), 'başta kapalı', await yazi(o, '#ders-sonu'));
      await o.check('#ders-sonu input'); await o.waitForFunction(() => /Kaydedildi/.test(document.getElementById('ders-sonu').innerText));
      bek((await yazi(o, '#ders-sonu')).includes('Bugün: ' + sa(dk0 + 12).replace(':', '.') + ' Deneme 1'), 'açınca bugünün bitiş saati yazıyor', await yazi(o, '#ders-sonu'));
      bek((await q(`select string_agg(kisi_id::text||oturum_kapat||acik,',') from zil_ayar`)) === K + '03truefalse', 'yalnız bu öğretmende açıldı, zile dokunmadı');
    } else bek(/oturumlar kapanıyor/.test(await yazi(o, '#ders-sonu')), 'telefonda ayar açık görünüyor');
    bek(await tas(o) <= 1, 'ayar yana taşmıyor ' + ekran); await (await o.$('#ders-sonu')).screenshot({ path: `/tmp/da-deneme/resim/son-ayar-${ekran}.png` }); await o.context().close();
  }

  // 2. Dersler T'de bitiyor (2,5-3,5 dakika sonra)
  let [h, m, s] = await saatler(), T = h * 60 + m + (s > 30 ? 4 : 3); const TS = (T - h * 60 - m) * 60 - s;
  await q(`set session_replication_role=replica; delete from program_dersleri;
    insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values('${K}f1','${K}e0','${sa(T - 60)}','${sa(T)}','x','${K}a1'),('${K}f2','${K}e0','${sa(T - 60)}','${sa(T)}','x','${K}a2'),('${K}f9','${K}e9','${sa(T - 60)}','${sa(T)}','x','${K}a9');
    update zil_ayar set acik=true, cikis='elise', soyle=false`);
  await q(`delete from ogrenci_oturumlari; insert into ogrenci_oturumlari(anahtar,ogrenci_id) select 'jeton'||k,('${K}b'||k)::uuid from unnest(array[1,2,3,8,9]) k;
    insert into canli_dersler(sube_id,ogretmen_id,oturum_id,son) select '${K}a2','${K}03',o.id,now()+interval '20 minutes' from oturumlar o where o.kod='robotik-1'`);
  const T0 = Date.now() + TS * 1000, kala = async sn => { const b = T0 + sn * 1000 - Date.now(); if (b > 0) await new Promise(k => setTimeout(k, b)); };
  const [ogr, tel, bozuk, uzak, canli] = [await ac(1, null), await ac(2, null, TEL), await ac(3, null), await ac(9, null), await ac(8, null)], ogr2 = await ogr.context().newPage();
  // Saati 37 dakika ileri olan bilgisayar
  await bozuk.addInitScript(() => { const D0 = Date, simdi = D0.now.bind(D0), k = 37 * 60000; window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(simdi() + k); } static now() { return simdi() + k; } }; });
  for (const p of [ogr, ogr2, tel, bozuk, uzak, canli]) { izle(p); // düzenek jetonu her açılışta geri koyar; oturumu kapanan öğrencide koymasın
    await p.addInitScript(() => { if (origin !== 'null' && localStorage.getItem('da_ogr_ders_bitti')) localStorage.removeItem('da_ogr_token'); }); }
  await Promise.all([git(ogr2, 'oyunlar.html', 1500).then(() => git(ogr, 'index.html', 2000)), git(tel, 'portfolyo.html', 2500), git(bozuk, 'index.html', 2500), git(uzak, 'index.html', 2500), git(canli, 'index.html', 3000)]);
  const U = '#ogr-sure-uyari';
  for (const [ad, p] of [['masaüstü', ogr], ['ikinci sekme', ogr2], ['telefon', tel], ['saati yanlış', bozuk]]) {
    await p.waitForSelector(U, { timeout: 20000 }).catch(() => {}); const y = await yazi(p, U);
    bek(/^⏰ Ders bitiyor\. Oturumun [234] dakika sonra kapanacak\. Çalışmanı şimdi kaydet\. Tamam$/.test(y), ad + ': uyarı', y);
  }
  await jpg(ogr, 'son-uyari-masa'); await jpg(tel, 'son-uyari-tel'); bek(await tas(tel) <= 1, 'uyarı telefonda taşmıyor');
  bek(!(await var_(uzak, U)), 'başka öğretmenin öğrencisinde uyarı yok');
  await ogr.mouse.click(5, 5); await ogr.click(U + ' [data-kapat]'); await ogr.waitForTimeout(600);
  bek(!(await var_(ogr, U)) && !(await var_(ogr2, U)), 'Tamam uyarıyı iki sekmede de kapatıyor');
  await canli.click('[data-katil]'); await canli.waitForTimeout(1500); bek(await var_(canli, '#da-canli') && !(await var_(canli, U)), 'canlı derste uyarı ders ekranını bölmüyor');

  await kala(-75); bek(!(await var_(ogr, U)), 'kapatılan uyarı son dakikaya kadar geri gelmiyor');
  await kala(-38); bek(/Oturumun 1 dakika sonra kapanacak/.test(await yazi(ogr, U)), 'son dakikada bir kez daha çıkıyor', await yazi(ogr, U));
  await kala(-3); bek(!(await var_(ogr, '#da-ders-bitti')) && (await q(`select count(*) from ogrenci_oturumlari where anahtar in('jeton1','jeton2','jeton3') and bitis>now()`)) === '3', 'ders bitmeden kapanmıyor');
  await kala(1.5); bek((await q(`select ogr_token_bul('jeton1') is null and ogr_token_bul('jeton3') is null and ogr_token_bul('jeton9') is not null`)) === 't', 'veritabanında tam ders sonunda kapandı, başka öğretmeninki açık');
  let zil = [0, 0, false];
  for (const [ad, p] of [['masaüstü', ogr], ['ikinci sekme', ogr2], ['telefon', tel], ['saati yanlış', bozuk]]) {
    const ok = await p.waitForSelector('#da-ders-bitti', { timeout: Math.max(500, T0 + 12000 - Date.now()) }).then(() => true, () => false); bek(ok, ad + ': Ders bitti perdesi', Math.round((Date.now() - T0) / 100) / 10);
    if (p === ogr2) { const d = [await ogr.evaluate(() => daDersZili.durum()), await ogr2.evaluate(() => daDersZili.durum())]; zil = [d[0].say, d[1].say, d[0].calan || d[1].calan]; }
  }
  bek(zil[0] + zil[1] === 1, 'çıkış zili çaldı', zil); bek(zil[2], 'zil perdenin altında çalmayı sürdürüyor');
  console.log('perde açıldı, ders sonundan', Math.round((Date.now() - T0) / 100) / 10, 'sn sonra');
  await jpg(ogr, 'son-perde-masa'); await jpg(tel, 'son-perde-tel');
  bek(await ogr.evaluate(() => !localStorage.getItem('da_ogr_token')), 'anahtar bilgisayardan silindi');
  await tel.click('#da-ders-bitti button'); await tel.waitForURL(/portfolyo\.html\?bitti=1/, { timeout: 8000 }).catch(() => {}); await tel.waitForSelector('main'); await tel.waitForTimeout(2500);
  bek(/Ders bitti, oturumun kapandı/.test(await yazi(tel, 'main')), 'giriş sayfasında nedeni yazıyor', (await yazi(tel, 'main')).slice(0, 200)); await jpg(tel, 'son-giris-tel');
  bek(!(await var_(uzak, '#da-ders-bitti')) && await uzak.evaluate(() => !!localStorage.getItem('da_ogr_token')), 'başka öğretmenin öğrencisi oturumunda kaldı');
  await kala(15); bek(await var_(canli, '#da-canli') && !(await var_(canli, '#da-ders-bitti')), 'canlı ders sürerken öğrenci atılmadı');
  await kala(22); bek(/portfolyo\.html\?bitti=1/.test(ogr.url()) && /portfolyo\.html\?bitti=1/.test(ogr2.url()), 'dokunulmayan bilgisayar giriş sayfasına kendiliğinden geçti', [ogr.url(), ogr2.url()]);
  await q(`update canli_dersler set bitti=now() where sube_id='${K}a2'`); await canli.waitForSelector(U, { timeout: 45000 }).catch(() => {});
  bek(/^⏰ Ders bitti\. Oturumun [23] dakika sonra kapanacak/.test(await yazi(canli, U)), 'canlı ders bitince uyarı ve 3 dakika', await yazi(canli, U)); await jpg(canli, 'son-canli');

  // Dersten sonra yeniden giren öğrenci
  await q(`insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton7','${K}b1')`); const yeni = await ac(7, null); izle(yeni); await git(yeni, 'index.html', 3000);
  bek(!(await var_(yeni, U)) && (await q(`select round(extract(epoch from bitis-olusturma)/60) from ogrenci_oturumlari where anahtar='jeton7'`)) === '50', 'dersten sonra giren öğrencinin 50 dakikası var, uyarı yok');
  for (const p of [ogr, tel, bozuk, uzak, canli, yeni]) await p.context().close();
  console.log(`\n${n} denetim, ${kusur.length} kusur`); kusur.forEach(k => console.log('KALDI ' + k)); if (kusur.length) process.exitCode = 1;
};
