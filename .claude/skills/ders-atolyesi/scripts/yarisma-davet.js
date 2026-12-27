// Takvimden iki takım kurma, dışarıdan öğrenci, davet ve öğrencinin yanıtı (MIMARI 6.66). gercek.js (gerçek giriş) kullanır; tabloya doğrudan yazdığı için tarayici.js ile çalışmaz.
// ogt, ogr: girişli sayfalar · ad: öğrencinin adı · git(p, adres) · olmali(kosul, ad) · foto(p, ad) · tas(p)
const MASA = { width: 1280, height: 900 }, TEL = { width: 390, height: 844 };
module.exports = async ({ ogt, ogr, ad, git, olmali, foto, tas }) => {
  const yazi = p => p.evaluate(() => (document.querySelector('main') || document.body).innerText);
  const gordu = async (p, re, n) => {
    let ok = false; for (const son = Date.now() + 15000; !ok && Date.now() < son; await p.waitForTimeout(150)) ok = re.test(await yazi(p).catch(() => ''));
    olmali(ok, 'yarışma daveti: ' + n);
    if (!ok) { console.log('  ekranda: ' + (await yazi(p)).replace(/\s+/g, ' ').slice(0, 900)); await foto(p, 'davet-kaldi'); throw new Error(n); }
  };
  // Aynı ekrana bir de telefonda bakılır
  const iki = async (p, n) => { for (const [e, v] of [['masa', MASA], ['tel', TEL]]) { await p.setViewportSize(v); await p.waitForTimeout(300); await foto(p, 'davet-' + n + '-' + e); olmali(await tas(p) <= 1, `yarışma daveti: ${n} ${e} yana taşmıyor`); } await p.setViewportSize(MASA); };
  const DIS = 'Misafir Örnek';

  await git(ogt, 'yarisma-takvimi.html');
  const [k1, k2] = await ogt.evaluate(() => YR_KATALOG.filter(y => y.uygun === 'evet' && y._d.k === 'acik' && y.boy && y.boy[1] >= 3 && y.kur).slice(0, 2).map(y => y.kod));
  await git(ogt, 'yarisma-takvimi.html?k=' + k1); await gordu(ogt, /Takımlarımız[^]*henüz takım yok/, 'takvimde takım bölümü var');
  await ogt.click('[data-kur] .btn.primary'); await gordu(ogt, /Takımın adını yaz/, 'adsız takım kurulmuyor');
  await ogt.fill('[data-kur] [name=takim]', 'Robo Yıldızlar'); await ogt.click('[data-kur-ek]'); await ogt.fill('.yr-adlar label:nth-child(2) input', 'Mavi Şimşek'); await iki(ogt, 'takvim-kur');
  await ogt.click('[data-kur] .btn.primary'); await gordu(ogt, /2 takım kuruldu[^]*Robo Yıldızlar[^]*Mavi Şimşek/, 'takvimden tek seferde iki takım kuruldu'); await iki(ogt, 'takvim-kuruldu');

  await ogt.click('[data-a=davet]'); await ogt.waitForURL(/yarismalar\.html/); await gordu(ogt, /Hangi takıma/, 'takvimden davet ekranı açılıyor');
  await ogt.click('[data-dis-ac=yeni]'); await ogt.fill('.yr-dis [name=ad]', DIS); await ogt.selectOption('.yr-dis [name=sinif]', '6'); await ogt.fill('.yr-dis [name=okul]', 'Deneme Ortaokulu'); await iki(ogt, 'dis-form');
  await ogt.click('.yr-dis .btn.primary'); await gordu(ogt, /Öğrenci kaydedildi ve işaretlendi/, 'dışarıdan öğrenci kaydedildi');
  await ogt.check(`.yr-aday label:has-text("${ad}") input`); await ogt.selectOption('[data-dt]', { label: 'Robo Yıldızlar' }); await ogt.fill('[data-not]', 'Hazırlık cumartesi 14.00’te');
  olmali((await ogt.innerText('[data-a=davet]')) === '2 öğrenciyi davet et', 'yarışma daveti: düğmede seçilen sayısı yazıyor'); await iki(ogt, 'sec');
  await ogt.click('[data-a=davet]'); await gordu(ogt, /2 öğrenci davet edildi[^]*2 bekliyor/, 'iki öğrenci davet edildi');
  const mektup = await ogt.inputValue('.yr-yazi textarea'); olmali(mektup.includes(DIS) && mektup.includes('Robo Yıldızlar') && mektup.includes('cumartesi'), 'yarışma daveti: dışarıdaki öğrencinin davet yazısı hazır'); await iki(ogt, 'davetler');
  await ogt.click(`.yr-davet li:has-text("${DIS}") [data-dv=kabul]`); await gordu(ogt, /takıma eklendi/, 'dışarıdaki öğrencinin yanıtı işaretlendi, takıma girdi');

  await git(ogr, 'portfolyo.html'); await gordu(ogr, /Yarışma davetin var/, 'öğrenci davetini portfolyosunda görüyor');
  await git(ogr, 'yarismalarim.html'); await gordu(ogr, /Öğretmenin seni davet etti[^]*Robo Yıldızlar[^]*cumartesi/, 'öğrenci daveti, takımı ve notu görüyor'); olmali(!(await yazi(ogr)).includes(DIS), 'yarışma daveti: öğrenci dışarıdaki öğrencinin adını görmüyor'); await iki(ogr, 'ogrenci');
  await ogr.click('.yc-davet [data-git]'); await gordu(ogr, /Davetini gör[^]*Davetin/, 'öğrenci davetli olduğu yarışmayı inceleyebiliyor');
  await git(ogr, 'yarismalarim.html'); await ogr.check('[data-daile]'); await ogr.click('[data-dyanit="1"]'); await gordu(ogr, /Harika[^]*Takımdasın/, 'öğrenci kabul edince takıma girdi'); await iki(ogr, 'ogrenci-kabul');

  await git(ogt, 'index.html');
  await ogt.waitForFunction(() => DA_ZIL_ISTEK.find(x => x.kod === 'yardavet').n === 1, null, { timeout: 15000 }).then(() => olmali(true, 'yarışma daveti: yanıt öğretmenin zilinde'), () => olmali(false, 'yarışma daveti: yanıt öğretmenin zilinde'));
  await git(ogt, 'yarismalar.html'); await gordu(ogt, /Davetine yanıt geldi[^]*2 takım · 2 öğrenci[^]*Dışarıdan eklenen öğrenciler/, 'yanıt ve öğrenci sayısı listede'); await iki(ogt, 'liste');
  await ogt.click('.yr-kart'); await gordu(ogt, new RegExp('Yeni yanıt[^]*Robo Yıldızlar[^]*' + ad), 'takımda iki öğrenci var'); await iki(ogt, 'takimlar');

  // Takımın içinden yazılan öğrenci ikinci bir düğme beklemeden takıma girer, sayfa yenilenince de durur (Fettah, 2026-12-27: "öğrenci ekledim olmadı")
  const KONUK = 'Konuk Deneme', MAVI = '.yr-takim:has-text("Mavi Şimşek")', konukYaz = async () => { await ogt.click('[data-dis-ac=yeni]'); await ogt.fill('.yr-dis [name=ad]', KONUK); await ogt.selectOption('.yr-dis [name=sinif]', '6'); };
  await ogt.click(MAVI + ' [data-sec-ac]'); await konukYaz(); await iki(ogt, 'dis-takima');
  olmali(/“Mavi Şimşek” takımına ekle/.test(await ogt.innerText('.yr-dis h3')), 'yarışma daveti: form öğrencinin hangi takıma gireceğini yazıyor');
  await ogt.click('.yr-dis .btn.primary'); await gordu(ogt, /Konuk Deneme “Mavi Şimşek” takımına eklendi/, 'dışarıdan öğrenci tek adımda takıma girdi');
  await konukYaz(); await ogt.click('.yr-dis .btn.primary'); await gordu(ogt, /zaten bu takımda/, 'aynı öğrenci ikinci kez eklenmiyor');
  await ogt.reload(); await gordu(ogt, /Mavi Şimşek/, 'yarışma yeniden açıldı'); olmali(await ogt.locator(MAVI + ' .yr-uyeler li:has-text("' + KONUK + '")').count() === 1, 'yarışma daveti: sayfa yenilenince öğrenci takımda duruyor');

  await git(ogt, 'yarisma-takvimi.html?k=' + k2); await ogt.check('[data-kur] label:has-text("Robo Yıldızlar") input'); await iki(ogt, 'takvim-getir');
  await ogt.click('[data-kur] .btn.primary'); await gordu(ogt, /1 takım kuruldu\. 2 öğrenci geldi/, 'takım başka yarışmaya öğrencileriyle geldi');
  await git(ogt, 'yarismalar.html'); await ogt.click(`#dis li:has-text("${KONUK}") [data-dis-sil]`); await gordu(ogt, /kaydı silindi/, 'konuk öğrencinin kaydı silindi'); await git(ogt, 'yarismalar.html');
  await ogt.click(`#dis li:has-text("${DIS}") [data-dis-sil]`); await gordu(ogt, /kaydı silindi/, 'dışarıdaki öğrencinin kaydı silindi'); olmali(!(await yazi(ogt)).includes(DIS), 'yarışma daveti: silinen öğrenci hiçbir yerde yok');
};
