// Öğretmenin şube açma ve silme isteği (MIMARI 6.63): gönderir, zümre başkanı yanıtlar, silinen şube arşivden geri alınır.
// duman.js (yerel veritabanı) ve gercek.js (gerçek giriş) kullanır. Öğretmenin tek kurumu ve "Deneme 1" şubesi vardır; sonunda "Deneme 1" yine onundur.
// ogt, baskan, ogr: girişli sayfalar (baskan zümre rolünde) · baskanAd: öğretmenin ekranında görünmemesi gereken ad · git(p, adres) · olmali(kosul, ad) · foto(p, ad) · tas(p)
module.exports = async ({ ogt, baskan, ogr, baskanAd, git, olmali, foto, tas, ek = '' }) => {
  const yazi = p => p.evaluate(() => (document.querySelector('main') || document.body).innerText);
  const gordu = async (p, re, n) => {
    let ok = false; for (const son = Date.now() + 15000; !ok && Date.now() < son; await p.waitForTimeout(150)) ok = re.test(await yazi(p).catch(() => ''));
    olmali(ok, 'şube isteği: ' + n);
    if (!ok) { console.log('  ekranda: ' + (await yazi(p)).replace(/\s+/g, ' ').slice(0, 900)); await foto(p, 'sube-kaldi'); throw new Error(n); }
  };
  const yok = async (p, re, n) => olmali(!re.test(await yazi(p)), 'şube isteği: ' + n);
  // Sorulara cevap: onay kutusunun yazısı saklanır, red nedeni yazılır
  const cevapla = (p, neden) => p.evaluate(n => { window._soru = ''; window.confirm = t => { window._soru = t; return true; }; window.prompt = t => { window._soru = t; return n; }; }, neden || '');
  const DP = 'dersplan.html', AYAR = 'sinif.html?sekme=yeni', ONAY = 'panel.html?bolum=onaylar.sube-istekleri#zumre';
  const iste = async (ad, gun) => { await ogt.fill('#yeni-ad', ad); await ogt.selectOption('#yeni-gun', gun); await ogt.fill('#yeni-not', '12 öğrencilik yeni grup'); await ogt.click('[data-dp=yeni]'); await gordu(ogt, /İsteğin zümre başkanına gitti/, ad + ' isteği gönderildi'); };
  const karar = async (ad, d) => { await cevapla(baskan, 'O gün salon dolu'); await baskan.click(`tr:has-text("${ad}") [data-a="sube-karar"][data-onay="${d}"]`); };

  const subeler = () => ogt.$$eval('#sube-sec option', l => l.map(x => x.textContent).join('|'));
  await git(ogt, AYAR); await gordu(ogt, /Şube ayarları[^]*Yeni şube aç[^]*Şube sil[^]*Şube adı/, 'öğretmen bölümleri görüyor');
  await cevapla(ogt); await ogt.click('[data-dp=yeni]'); await gordu(ogt, /Önce şubenin adını yaz/, 'adsız istek gönderilmiyor');
  await iste('Deneme 3', '3'); await iste('Deneme 4', '5');
  olmali(!(await subeler()).includes('Deneme 3'), 'şube isteği: onaydan önce şube listede yok');
  await ogt.click('.sb-masa [data-s=sil]');
  await ogt.selectOption('#sil-sube', { index: 0 }); await ogt.fill('#sil-not', 'Grup birleşti'); await ogt.click('[data-dp=sil]');
  await gordu(ogt, /Silme isteğin zümre başkanına gitti[^]*Şube silme: [^]*Onay bekliyor/, 'silme isteği gönderildi'); olmali((await subeler()).includes('Deneme 1'), 'şube isteği: onaya kadar şube yerinde');
  olmali(/Şubede [1-9]\d* öğrenci/.test(await ogt.evaluate(() => window._soru)), 'şube isteği: öğretmen göndermeden önce öğrenci sayısını görüyor');
  await foto(ogt, 'sube-ogretmen-bekliyor' + ek); olmali(await tas(ogt) <= 1, 'şube isteği: öğretmen ekranı yana taşmıyor');
  await git(ogt, DP); await gordu(ogt, /Silme onayı bekliyor/, 'Derslerim kartında onay bekliyor yazıyor');
  if (ogr) { await git(ogr, 'portfolyo.html'); await gordu(ogr, /Çınar/, 'onaydan önce öğrenci giriyor'); }

  await git(baskan, ONAY); await gordu(baskan, /Şube istekleri[^]*Deneme 3[^]*Deneme 4[^]*Şube silme[^]*Şubede [1-9]\d* öğrenci/, 'zümre başkanı üç isteği ve öğrenci sayısını görüyor');
  await baskan.waitForFunction(() => DA_ZIL_ISTEK.find(x => x.kod === 'sube').n === 3, null, { timeout: 10000 }).then(() => olmali(true, 'şube isteği: zilde 3 istek'), () => olmali(false, 'şube isteği: zilde 3 istek'));
  await foto(baskan, 'sube-baskan-onay' + ek); olmali(await tas(baskan) <= 1, 'şube isteği: onay ekranı yana taşmıyor');
  await karar('Deneme 4', 0); await gordu(baskan, /^(?![^]*Deneme 4)[^]*Deneme 3/, 'reddedilen istek listeden çıktı');
  await karar('Deneme 3', 1); await gordu(baskan, /^(?![^]*Yeni şube Deneme 3)[^]*Şube silme/, 'yeni şube onaylandı');
  await karar('Deneme 1', 1); await gordu(baskan, /Bekleyen şube isteği yok/, 'silme onaylandı');

  await git(ogt, DP); await gordu(ogt, /Deneme 3 · Çarşamba/, 'onaylanan şube öğretmende');
  olmali(!(await ogt.$$eval('.dp-sk', l => l.map(x => x.innerText).join('|'))).includes('Deneme 1'), 'şube isteği: silinen şube kartlardan çıktı'); await git(ogt, AYAR);
  await gordu(ogt, /Neden: O gün salon dolu/, 'öğretmen red nedenini görüyor'); olmali(!(await ogt.textContent('#dp-istek')).includes(baskanAd), 'şube isteği: kararı verenin adı öğretmene görünmüyor');
  await foto(ogt, 'sube-ogretmen-sonuc' + ek);
  if (ogr) { // düzenek jetonu her açılışta geri koyduğu için sayfa giriş ekranına dönüp durur; adı hiç görünmemeli
    let ad = false; await git(ogr, 'portfolyo.html').catch(() => {});
    for (let i = 0; i < 10; i++) { ad = ad || /Çınar/.test(await yazi(ogr).catch(() => '')); await ogr.waitForTimeout(250); }
    olmali(!ad, 'şube isteği: arşivdeki şubenin öğrencisi giremiyor'); await ogr.goto('about:blank').catch(() => {});
  }

  await git(baskan, 'subeler.html'); await gordu(baskan, /Kurum/, 'şubeler sayfası açıldı');
  if (await baskan.locator('#kurum-sec').count()) await baskan.selectOption('#kurum-sec', { label: 'Deneme Bilgi Evi' });
  await gordu(baskan, /Arşivdeki şubeler[^]*Deneme 1/, 'arşivde duruyor'); await foto(baskan, 'sube-arsiv' + ek);
  await cevapla(baskan); await baskan.click('#sb-arsiv [data-a=arsiv-geri]'); await gordu(baskan, /^(?![^]*Arşivdeki şubeler)[^]*Deneme 1/, 'geri alındı');
  await git(ogt, DP); olmali((await ogt.$$eval('.dp-sk', l => l.map(x => x.innerText).join('|'))).includes('Deneme 1'), 'şube isteği: geri alınan şube öğretmenine döndü');
};
