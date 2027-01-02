// PolatCraft'ta öğretmen ile öğrenci aynı sınıf dünyasında (MIMARI 6.58). duman.js (yerel veritabanı) ve gercek.js (gerçek giriş) kullanır.
// ogt, ogr: girişli iki sayfa · ad: öğrencinin adı · git(p, adres) · olmali(kosul, ad) · foto(p, ad) · kop(açık mı): verilirse öğrencinin interneti kesilir
const { gir0 } = require('./polatcraft-ortak.js');
module.exports = async ({ ogt, ogr, ad, git, olmali, foto, kop }) => {
  for (const p of [ogt, ogr]) { p.setDefaultTimeout(20000); await p.addInitScript(() => { window.DA_DENE = 1; if (origin !== 'null') localStorage.setItem('da_pc_ayar', JSON.stringify({ kalite: 0, gordu: 1, gor: [2, 1, 4, 0] })); }); }
  const bekle = async (p, f, a, ms = 25000) => { for (const son = Date.now() + ms; Date.now() < son; await p.waitForTimeout(200)) if (await p.evaluate(f, a).catch(() => false)) return true; return false; };
  const gordu = async (p, f, a, ne, ms) => { const ok = await bekle(p, f, a, ms); olmali(ok, 'polatcraft: ' + ne); if (!ok) { await foto(p, 'polatcraft-kaldi'); throw new Error('polatcraft durdu: ' + ne); } };
  const yazi = re => [s => new RegExp(s).test(document.querySelector('.pc-oyun') ? document.querySelector('.pc-oyun').innerText : document.querySelector('#pc').innerText), re];
  const hazir = () => window.DA_PC && DA_PC.hazir && DA_PC.M.eksik === 0, blok = ([x, y, z, b]) => DA_PC.M.blok(x, y, z) === b;

  await git(ogr, 'polatcraft.html');
  await gordu(ogr, ...yazi('Şu an kapalı'), 'öğrenci dünyanın kapalı olduğunu görüyor');
  await git(ogt, 'polatcraft.html');
  await ogt.click('[data-is=ac][data-dk="20"]');
  await gordu(ogt, ...yazi('Açık, 20 dakika kaldı'), 'öğretmen dünyayı açtı'); await foto(ogt, 'polatcraft-ogretmen-acik');
  await gordu(ogr, ...yazi('Sınıfının dünyası açık'), 'öğrencide giriş kendiliğinden çıktı'); await foto(ogr, 'polatcraft-ogrenci-acik');
  await ogt.click('[data-is=ogt-gir]'); await gir0(ogr, 'sinif');
  await gordu(ogt, () => window.DA_PC && DA_PC.hazir && DA_PC.dunya === PC.KASABA, null, 'öğretmen kasabaya giriyor', 60000); await ogt.evaluate(() => DA_PC.dunyaAc(0)); await gordu(ogt, hazir, null, 'öğretmenin dünyası yüklendi', 60000); await gordu(ogr, hazir, null, 'öğrencinin dünyası yüklendi', 60000);
  olmali(await ogr.evaluate(() => DA_PC.X.acik) && !await ogt.evaluate(() => DA_PC.X.acik), 'polatcraft: bloklar öğrencide sınırlı, öğretmende sınırsız başlıyor');
  await ogt.click('.pc-dgm [data-p=kisi]'); await ogt.click('[data-is=kural][data-n="1"]'); await gordu(ogr, () => DA_PC.kural === 1 && !DA_PC.X.acik, null, 'öğretmen blokları sınırsız yapınca öğrencide de açılıyor'); await foto(ogt, 'polatcraft-kural'); await ogt.click('.pc-pan', { position: { x: 4, y: 4 } });
  await gordu(ogt, ad => Object.values(DA_PC.kisiler).some(k => k.ad === ad), ad, 'öğretmen öğrenciyi adıyla dünyada görüyor');
  await gordu(ogt, () => /2 kişi/.test(document.querySelector('.pc-bilgi').innerText), null, 'içerideki sayı doğru');
  // öğrenci yapar, öğretmen görür; öğretmen kırar, öğrenci görür
  const y = await ogr.evaluate(() => { DA_PC.saatSabit = 300; const y = DA_PC.M.ur.yuzey(24, 24) + 1; DA_PC.git({ x: 21, y: y + 2, z: 27, yon: -0.7 }); return y; });
  await ogr.waitForTimeout(1500);
  await ogr.evaluate(y => DA_PC.koy([24, y, 24, 48, 24, y + 1, 24, 50, 25, y, 24, 54]), y);
  await gordu(ogt, blok, [24, y + 1, 24, 50], 'öğrencinin bloğu öğretmende');
  await ogt.evaluate(y => { DA_PC.saatSabit = 300; DA_PC.git({ x: 27.5, y: y + 2, z: 30, yon: 0.4 }); }, y); await ogt.waitForTimeout(1500);
  await ogt.evaluate(y => DA_PC.koy([25, y, 24, 0, 26, y + 2, 24, 20]), y);
  await gordu(ogr, blok, [26, y + 2, 24, 20], 'öğretmenin bloğu öğrencide'); olmali(await ogr.evaluate(blok, [25, y, 24, 0]), 'polatcraft: öğretmenin kırdığı öğrencide de kırıldı');
  await gordu(ogr, () => Object.values(DA_PC.kisiler).some(k => k.ogretmen && k.o.length && Math.abs(k.o[k.o.length - 1].x - 27.5) < 1.5), null, 'öğrenci öğretmeni yeni yerinde görüyor');
  await ogt.waitForTimeout(3500); await foto(ogt, 'polatcraft-birlikte-ogretmen'); await foto(ogr, 'polatcraft-birlikte-ogrenci');
  await ogr.evaluate(y => DA_PC.koy([23, y, 26, 70, 23, y + 1, 26, 70, 22, y, 26, 66]), y); await gordu(ogt, ([y]) => DA_PC.M.blok(23, y + 1, 26) === 70 && DA_PC.M.blok(22, y, 26) === 66, [y], 'öğrencinin kapısı ve basamağı öğretmende');
  await ogt.evaluate(y => DA_PC.koyB({ x: 23, y: y, z: 26, n: [0, 0, 1], b: 70 }), y); await gordu(ogr, blok, [23, y + 1, 26, 71], 'öğretmenin açtığı kapı öğrencide de açıldı');
  // kapı ve sandık (SQL 67): biri açar ya da koyar, öbürü aynısını görür
  await ogr.evaluate(y => DA_PC.koy([28, y, 26, 77, 28, y + 1, 26, 77, 30, y, 26, 109]), y); await gordu(ogt, blok, [28, y + 1, 26, 77], 'öğrencinin kapısı öğretmende'); await gordu(ogt, blok, [30, y, 26, 109], 'öğrencinin sandığı öğretmende');
  await ogt.evaluate(y => DA_PC.kullan({ x: 28, y: y, z: 26, b: DA_PC.M.blok(28, y, 26) }), y); await gordu(ogr, blok, [28, y + 1, 26, 81], 'öğretmenin açtığı kapı öğrencide de açık');
  await ogr.evaluate(y => { DA_PC.elde(200); DA_PC.kullan({ x: 30, y: y, z: 26, b: 109 }); }, y); await ogr.click('[data-is=s-adet][data-n="10"]'); await ogr.click('[data-is=s-koy][data-n="0"]'); await gordu(ogr, () => /10/.test((document.querySelector('[data-is=s-al]') || {}).innerText), null, 'öğrenci sandığa eşya koydu');
  await ogt.evaluate(y => DA_PC.kullan({ x: 30, y: y, z: 26, b: 109 }), y); await gordu(ogt, () => /10/.test((document.querySelector('[data-is=s-al]') || {}).innerText), null, 'öğretmen sandıkta aynı eşyayı görüyor'); await foto(ogt, 'polatcraft-sandik-ogretmen');
  await ogt.click('[data-is=s-al]'); await gordu(ogr, () => /9/.test((document.querySelector('[data-is=s-al]') || {}).innerText), null, 'öğretmenin aldığı, açık duran öğrenci ekranında azalıyor'); await foto(ogr, 'polatcraft-sandik-ogrenci');
  for (const p of [ogr, ogt]) await p.click('.pc-pan', { position: { x: 4, y: 4 } }); // Kapat düğmesi fareyi kilitler, sonra düğmelere tıklanamaz; boşluğa basılır
  await ogt.evaluate(y => DA_PC.kir({ x: 30, y: y, z: 26, n: [0, 0, 1], b: 109, u: 3 }), y); await ogt.waitForTimeout(1500); olmali(await ogt.evaluate(blok, [30, y, 26, 109]) && await ogr.evaluate(blok, [30, y, 26, 109]), 'polatcraft: dolu sandık sınıfta kırılmıyor');
  // düzenek, taşıt, evcil hayvan, havai fişek (SQL 69): biri yapar, öbürünün ekranında da olur
  await ogr.evaluate(y => DA_PC.koy([32, y, 26, 226, 33, y, 26, 224, 34, y, 26, 232]), y); await gordu(ogt, blok, [34, y, 26, 232], 'öğrencinin düzeneği öğretmende');
  await ogt.evaluate(y => DA_PC.kullan({ x: 32, y: y, z: 26, b: 226 }), y); await gordu(ogr, blok, [34, y, 26, 233], 'öğretmenin açtığı kol öğrencide lambayı yaktı');
  await ogr.evaluate(() => { const O = DA_PC; O.elde(315); O.X.hayvan({ no: 'd1', tur: 'kedi', r: 1, x: O.P.x, y: O.P.y, z: O.P.z }); O.elde(54); O.X.hayvan({ no: 'd2', tur: 'at', r: 2, x: O.P.x, y: O.P.y, z: O.P.z }); });
  await gordu(ogt, () => Object.values(DA_PC.kisiler).some(k => { const d = PCKural.durumOku(k.durum); return d.arac === 'at' && d.ev && d.ev.tur === 'kedi'; }), null, 'öğretmen öğrenciyi at üstünde, kedisiyle görüyor'); await ogt.waitForTimeout(2500); await foto(ogt, 'polatcraft-at-ogretmen');
  await ogr.evaluate(() => { DA_PC.X.inis(); DA_PC.elde(319); DA_PC.koyB(null); }); await gordu(ogt, () => DA_PC.X.fisekler() > 0, null, 'öğrencinin havai fişeği öğretmende de görünüyor'); await ogr.evaluate(() => DA_PC.elde(54));
  await ogr.evaluate(() => { DA_PC.X.bicim(true); DA_PC.X.ver(305, 7); }); const an = p => p.evaluate(() => { DA_PC.X.saklaHemen(); return Object.keys(localStorage).filter(k => /^da_pc_mac_/.test(k)); }); const a1 = await an(ogr), a2 = await an(ogt); olmali(a1.length === 1 && a2.length === 1 && a1[0] !== a2[0] && !/_x/.test(a1[0]), 'polatcraft: macera çantası kişiye özel'); await ogr.evaluate(() => DA_PC.X.bicim(false));
  if (kop) {
    await kop(true); await gordu(ogr, () => /Bağlantı koptu/.test(document.querySelector('.pc-bilgi').innerText), null, 'öğrenci bağlantının koptuğunu görüyor');
    await ogr.evaluate(y => DA_PC.koy([22, y + 3, 24, 53]), y); await kop(false); await gordu(ogt, blok, [22, y + 3, 24, 53], 'koparken yapılan, bağlantı gelince öğretmende');
  }
  // meydan korunur: sunucu geri çevirir, sayfa eski haline döner
  await ogr.evaluate(() => { DA_PC.git({ x: 0, y: 40, z: 6 }); }); await ogr.waitForTimeout(1300);
  const m = await ogr.evaluate(() => { const b = DA_PC.M.blok(2, 38, 2); DA_PC.koy([2, 38, 2, 0]); return b; });
  await gordu(ogr, blok, [2, 38, 2, m], 'başlangıç meydanı korunuyor'); olmali(await ogt.evaluate(blok, [2, 38, 2, m]), 'polatcraft: meydan öğretmende değişmedi');
  // öğretmen yapımı durdurur, öğrenciyi yanına çağırır, yaptığını geri alır
  await ogt.click('.pc-dgm [data-p=kisi]'); await ogt.waitForSelector('[data-is=yapim]'); await ogt.waitForTimeout(800); await foto(ogt, 'polatcraft-sinif-yonet');
  await ogt.click('[data-is=yapim]'); await gordu(ogr, () => DA_PC.yapim === false, null, 'yapım durunca öğrenci bloklara dokunamıyor');
  await ogr.evaluate(y => DA_PC.kullan({ x: 28, y: y, z: 26, b: DA_PC.M.blok(28, y, 26) }), y); await gordu(ogt, blok, [28, y, 26, 77], 'yapım kapalıyken de kapı açılıp kapanıyor');
  await ogr.evaluate(y => DA_PC.kullan({ x: 32, y: y, z: 26, b: DA_PC.M.blok(32, y, 26) }), y); await gordu(ogt, blok, [34, y, 26, 232], 'yapım kapalıyken de kol lambayı söndürüyor');
  await ogr.evaluate(y => DA_PC.koy([24, y, 26, 48]), y); await ogr.waitForTimeout(2500); olmali(!(await ogt.evaluate(blok, [24, y, 26, 48])), 'polatcraft: yapım kapalıyken sunucu da kabul etmiyor');
  await ogt.click('[data-is=cagir]'); await gordu(ogr, ([x, z]) => Math.hypot(DA_PC.P.x - x, DA_PC.P.z - z) < 6, [27.5, 30], 'çağrılan öğrenci öğretmenin yanına geldi');
  await ogt.click(`.pc-kisiler li:has-text("${ad}") [data-is=geri]`); await ogt.click(`.pc-kisiler li:has-text("${ad}") [data-is=geri]`);
  await gordu(ogt, ([x, y, z]) => DA_PC.M.blok(x, y, z) !== 48, [24, y, 24], 'öğrencinin yaptığı geri alındı'); await gordu(ogr, ([x, y, z]) => DA_PC.M.blok(x, y, z) !== 48, [24, y, 24], 'geri alma öğrencide de görünüyor');
  olmali(await ogt.evaluate(blok, [26, y + 2, 24, 20]), 'polatcraft: geri alma öğretmenin bloğuna dokunmadı');
  // çıkıp yeniden girince dünya duruyor
  await ogr.evaluate(() => DA_PC.cik()); await gir0(ogr, 'sinif'); await gordu(ogr, hazir, null, 'öğrenci yeniden girdi', 60000);
  await gordu(ogr, blok, [26, y + 2, 24, 20], 'yeniden girince yapılanlar duruyor');
  // Çarşı Kasabası (6.58.4): arsa sahibinindir, çağrı başka dünyadan görünür, zırh ve eğilme öbür ekranda da görünür
  await ogt.click('[data-is=yapim]'); await gordu(ogr, () => DA_PC.yapim !== false, null, 'yapım yeniden açılıyor'); await ogt.click('[data-is=kural][data-n="0"]'); await gordu(ogr, () => DA_PC.kural === 0 && DA_PC.X.acik, null, 'öğretmen blokları yeniden sınırlı yapıyor');
  await ogr.evaluate(() => { DA_PC.dunyaAc(PC.KASABA); }); await gordu(ogr, hazir, null, 'öğrenci kasabada', 60000); await ogr.evaluate(() => { DA_PC.saatSabit = 300; DA_PC.panel('bulus'); }); await ogr.click('[data-is=c-al]'); await gordu(ogr, () => DA_PC.CR.benimki() > 0, null, 'öğrenci arsa alıyor'); const ars = await ogr.evaluate(() => PC.arsa(DA_PC.CR.benimki())); await foto(ogr, 'carsi-bulus');
  await ogr.click('[data-is=isaret][data-n="7"]'); await gordu(ogt, () => !document.querySelector('.pc-cagri').hidden && /meydanda buluşalım/.test(document.querySelector('.pc-cagri').innerText), null, 'çağrı öbür dünyadaki öğretmene ulaşıyor'); for (const p of [ogr, ogt]) await p.click('.pc-pan', { position: { x: 4, y: 4 } }).catch(() => {}); await ogt.waitForTimeout(300); await foto(ogt, 'carsi-cagri'); await ogt.click('.pc-cagri [data-cg=git]'); await gordu(ogt, () => DA_PC.dunya === PC.KASABA && DA_PC.hazir && DA_PC.M.eksik === 0 && Math.hypot(DA_PC.P.x, DA_PC.P.z) < 14, null, 'Git düğmesi meydana götürüyor', 60000);
  await ogr.evaluate(a => { DA_PC.git({ x: a.x + 7.5, y: 39.1, z: a.z + 9.5, yon: 0 }); }, ars); await ogr.waitForTimeout(1300); await ogr.evaluate(a => { DA_PC.koy([a.x + 5, 39, a.z + 5, 16, a.x + 6, 39, a.z + 5, 16]); }, ars); await ogt.evaluate(a => { DA_PC.saatSabit = 300; DA_PC.git({ x: a.x + 10.5, y: 39.1, z: a.z + 12.5, yon: 0.3 }); }, ars); await gordu(ogt, blok, [ars.x + 5, 39, ars.z + 5, 16], 'arsaya yapılan öğretmende');
  await ogr.evaluate(() => { const O = DA_PC; O.X.ver(335, 1); O.X.ver(336, 1); O.X.MC().z = { 335: 1, 336: 1 }; O.P.yon = Math.PI; O.tusVer('in_', true); }); await gordu(ogt, () => Object.values(DA_PC.kisiler).some(k => { const v = PCKural.durumOku(k.durum); return v.egil && v.kask && v.yelek; }), null, 'eğilen, kasklı öğrenci öğretmende öyle görünüyor'); await ogt.evaluate(() => { const k = Object.values(DA_PC.kisiler).find(k => k.sy), P = DA_PC.P; P.x = k.sy.x + 1.2; P.z = k.sy.z + 3; P.yon = Math.atan2(P.x - k.sy.x, P.z - k.sy.z); P.egim = -0.2; }); await ogt.waitForTimeout(700); await foto(ogt, 'carsi-kask'); await ogr.evaluate(() => DA_PC.tusVer('in_', false));
  await ogr.evaluate(() => { DA_PC.git({ x: 0, y: 39.1, z: 9 }); }); await ogr.waitForTimeout(1300); await ogr.evaluate(() => DA_PC.koy([-36, 38, 0, 0])); await ogr.waitForTimeout(2500); olmali(await ogt.evaluate(() => DA_PC.M.blok(-36, 38, 0) !== 0), 'polatcraft: çarşının yolunu öğrenci bozamıyor');
  await ogt.click('.pc-dgm [data-p=kisi]');
  // kapatınca öğrenci dışarı alınır
  await ogt.click('[data-is=kapa]'); await ogt.click('[data-is=kapa]');
  await gordu(ogr, () => !document.querySelector('.pc-oyun') && /kapattı/.test(document.querySelector('#pc').innerText), null, 'öğretmen kapatınca öğrenci çıktı');
  // oyunu açma kapama (103, 6.58.6): öğretmen kapatınca tek başına oynayanın oyunu da kapanır
  await ogr.waitForSelector('.pc-oyna[data-is=yerel]'); await ogr.click('.pc-oyna[data-is=yerel]'); await gordu(ogr, () => window.DA_PC && DA_PC.hazir, null, 'öğrenci tek başına oynuyor', 60000);
  await ogt.waitForSelector('.pc-sube [data-is=izin]'); await ogt.click('.pc-sube [data-is=izin][data-v=kapali]'); await gordu(ogt, () => document.querySelector('.pc-sube [data-v=kapali]').getAttribute('aria-pressed') === 'true', null, 'öğretmen oyunu kapattı');
  await gordu(ogr, () => !document.querySelector('.pc-oyun') && /Oyun şu an kapalı/.test(document.querySelector('#pc').innerText) && !document.querySelector('[data-is=yerel]'), null, 'tek başına oyun da kapandı, düğmesi kalktı', 40000);
  await ogt.click('.pc-sube [data-is=izin][data-v=acik]'); await gordu(ogr, () => !!document.querySelector('.pc-oyna[data-is=yerel]'), null, 'öğretmen açınca düğme geri geldi');
};
