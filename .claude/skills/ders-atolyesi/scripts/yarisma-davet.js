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

  await ogt.click('[data-a=davet]'); await ogt.waitForURL(/takimlar\.html\?y=.*&t=davet/); await gordu(ogt, /Hangi takıma/, 'takvimden davet ekranı açılıyor');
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
  await git(ogt, 'yarismalar.html'); await gordu(ogt, /Davetine yanıt geldi[^]*2 takım · 2 öğrenci/, 'yanıt ve öğrenci sayısı yarışma listesinde'); await iki(ogt, 'liste');
  await ogt.click('.yr-kart'); await gordu(ogt, /Takımlar[^]*Robo Yıldızlar[^]*Mavi Şimşek/, 'yarışma sayfasında takımların özeti var'); await iki(ogt, 'yarisma'); const yid = new URL(ogt.url()).searchParams.get('y');
  await git(ogt, 'takimlar.html'); await gordu(ogt, new RegExp('Davetine yanıt geldi[^]*Robo Yıldızlar[^]*' + ad + '[^]*Mavi Şimşek[^]*Henüz öğrenci yok[^]*Dışarıdan eklenen öğrenciler'), 'Takımlar sayfası takımları ve öğrencilerini gösteriyor'); await iki(ogt, 'takimlar');

  // Takımın içinden yazılan öğrenci ikinci bir düğme beklemeden takıma girer, sayfa yenilenince de durur (Fettah, 2026-12-27: "öğrenci ekledim olmadı")
  const KONUK = 'Konuk Deneme', uye = n => ogt.locator('.yr-takim .yr-uyeler li:has-text("' + n + '")').count(), konukYaz = async () => { await ogt.click('[data-dis-ac=yeni]'); await ogt.fill('.yr-dis [name=ad]', KONUK); await ogt.selectOption('.yr-dis [name=sinif]', '6'); };
  await ogt.click('a.yr-kart:has-text("Mavi Şimşek")'); await gordu(ogt, /Eklemek istediğin öğrenciyi işaretle/, 'boş takım açılınca öğrenci seçme bölümü hazır'); await konukYaz(); await iki(ogt, 'dis-takima');
  olmali(/“Mavi Şimşek” takımına ekle/.test(await ogt.innerText('.yr-dis h3')), 'yarışma daveti: form öğrencinin hangi takıma gireceğini yazıyor');
  await ogt.click('.yr-dis .btn.primary'); await gordu(ogt, /Konuk Deneme “Mavi Şimşek” takımına eklendi/, 'dışarıdan öğrenci tek adımda takıma girdi'); await iki(ogt, 'takim');
  await konukYaz(); await ogt.click('.yr-dis .btn.primary'); await gordu(ogt, /zaten bu takımda/, 'aynı öğrenci ikinci kez eklenmiyor');
  await ogt.reload(); await gordu(ogt, /Takımdaki öğrenciler/, 'takım yeniden açıldı'); olmali(await uye(KONUK) === 1, 'yarışma daveti: sayfa yenilenince öğrenci takımda duruyor');
  const tid = new URL(ogt.url()).searchParams.get('t'); await git(ogt, `yarismalar.html?y=${yid}&t=${tid}`); await gordu(ogt, /Takımdaki öğrenciler[^]*Konuk Deneme/, 'eski takım adresi yeni sayfada açılıyor'); olmali(/takimlar\.html/.test(ogt.url()), 'yarışma daveti: eski adres Takımlar sayfasına gidiyor');
  // Şubedeki öğrenci: işaretlenir, ekranın altındaki çubuk ne kaldığını söyler, düğmeyle takıma girer
  await ogt.click('[data-dis-cikar]'); await gordu(ogt, /takımdan çıkarıldı/, 'öğrenci takımdan çıkarıldı'); const ilk = ogt.locator('.yr-aday input:not([disabled])').first(), secAd = await ogt.locator('.yr-aday label:not(.dolu) b').first().innerText(); await ilk.check();
  olmali(/1 öğrenci işaretli, henüz takımda değil/.test(await ogt.innerText('.yr-alt')), 'yarışma daveti: çubuk öğrencinin henüz eklenmediğini söylüyor');
  for (const [e, v] of [['masa', MASA], ['tel', TEL]]) {
    await ogt.setViewportSize(v); await ogt.evaluate(() => scrollTo(0, document.querySelector('#ekle').offsetTop)); await ogt.waitForTimeout(500);
    const g = await ogt.evaluate(() => { const b = document.querySelector('.yr-alt').getBoundingClientRect(), d = document.querySelector('.dok'), dt = d && getComputedStyle(d).display !== 'none' ? d.getBoundingClientRect().top : innerHeight; return b.top >= 0 && b.bottom <= dt + 1; });
    olmali(g, 'yarışma daveti: ekleme düğmesi kaydırmadan görünüyor, ' + e); await ogt.screenshot({ path: require('path').join(process.env.CIKTI || '/tmp/da-deneme/resim', 'giris-davet-cubuk-' + e + '.png') }).catch(() => {});
  }
  await ogt.setViewportSize(MASA); await ogt.click('[data-a=ekle]'); await gordu(ogt, /1 öğrenci “Mavi Şimşek” takımına eklendi/, 'işaretlenen öğrenci takıma girdi'); olmali(await uye(secAd) === 1, 'yarışma daveti: eklenen öğrenci takım listesinde');
  // Yalnız kaydedilmiş, takımsız kalmış öğrenci listeden takım seçilerek eklenir
  await ogt.click('[data-a=geri]'); await gordu(ogt, /1 öğrenci takımda değil/, 'takımsız kalan öğrenci uyarıyla görünüyor'); await iki(ogt, 'takimsiz');
  for (const v of [MASA, TEL]) { await ogt.setViewportSize(v); await ogt.waitForTimeout(300); olmali(await ogt.evaluate(() => [...document.querySelectorAll('#dis li')].every(l => [...l.querySelectorAll('button,select')].every(b => b.getBoundingClientRect().right <= l.getBoundingClientRect().right))), 'yarışma daveti: takımsız öğrencinin düğmeleri kutusunda, ' + v.width); } await ogt.setViewportSize(MASA);
  await ogt.selectOption(`#dis li:has-text("${KONUK}") [data-dis-takima]`, tid); await gordu(ogt, /Konuk Deneme “Mavi Şimşek” takımına eklendi/, 'takımsız öğrenci listeden takıma eklendi');
  await ogt.goBack(); await gordu(ogt, /Takımdaki öğrenciler/, 'tarayıcının Geri düğmesi takıma dönüyor');
  // Takımlar sayfasından takım kurma
  await git(ogt, 'takimlar.html'); await ogt.click('[data-a=kur]'); await ogt.selectOption('[data-kury]', yid); await ogt.fill('#kur [name=takim]', 'Geçici Takım'); await iki(ogt, 'kur');
  await ogt.click('#kur [data-kur] .btn.primary'); await gordu(ogt, /1 takım kuruldu[^]*Geçici Takım/, 'Takımlar sayfasından takım kuruldu ve açıldı');
  await ogt.click('[data-takim-sil]'); await gordu(ogt, /Takım silindi/, 'takım silinince listeye dönüyor');

  await git(ogt, 'yarisma-takvimi.html?k=' + k2); await ogt.check('[data-kur] label:has-text("Robo Yıldızlar") input'); await iki(ogt, 'takvim-getir');
  await ogt.click('[data-kur] .btn.primary'); await gordu(ogt, /1 takım kuruldu\. 2 öğrenci geldi/, 'takım başka yarışmaya öğrencileriyle geldi');
  await git(ogt, 'takimlar.html'); await ogt.click(`#dis li:has-text("${KONUK}") [data-dis-sil]`); await gordu(ogt, /kaydı silindi/, 'konuk öğrencinin kaydı silindi'); await git(ogt, 'takimlar.html');
  await ogt.click(`#dis li:has-text("${DIS}") [data-dis-sil]`); await gordu(ogt, /kaydı silindi/, 'dışarıdaki öğrencinin kaydı silindi'); olmali(!(await yazi(ogt)).includes(DIS), 'yarışma daveti: silinen öğrenci hiçbir yerde yok');
};
