// Öğretmen ile öğrencinin iki ayrı oturumda karşılıklı satrancı (MIMARI 6.44). duman.js (yerel veritabanı) ve gercek.js (gerçek giriş) kullanır.
// ogt, ogr: girişli iki sayfa · ad: öğrencinin adı · git(p, adres) · olmali(kosul, ad) · foto(p, ad)
// girisYenile: verilirse öğrenci oyunun ortasında bir kez çevrim dışı kalır, bir kez de oturumu bitip yeniden girer (yalnız gerçek girişte).
const kare = a => (8 - +a[1]) * 8 + a.charCodeAt(0) - 97, HAMLE = ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7'];
module.exports = async ({ ogt, ogr, ad, git, olmali, foto, girisYenile }) => {
  const yazi = p => p.evaluate(() => (document.querySelector('#st') || document.body).innerText);
  const bekle = async (p, re, ms = 15000) => { for (const son = Date.now() + ms; Date.now() < son; await p.waitForTimeout(150)) if (re.test(await yazi(p).catch(() => ''))) return true; return false; };
  const gordu = async (p, re, ad) => { const ok = await bekle(p, re); olmali(ok, 'satranç: ' + ad); if (!ok) { console.log('  ekranda: ' + (await yazi(p)).replace(/\s+/g, ' ').slice(0, 260)); await foto(p, 'satranc-kaldi'); throw new Error('satranç durdu: ' + ad); } };
  const oyna = async (p, u) => { await p.click(`[data-k="${kare(u)}"]`); await p.click(`[data-k="${kare(u.slice(2))}"]`); };

  await git(ogr, 'index.html');
  for (const p of [ogt, ogr]) await p.evaluate(() => localStorage.setItem('da_satranc_gor', '2b')); // düz tahta: kareler düğmedir
  await git(ogt, 'satranc.html');
  await gordu(ogt, new RegExp(ad + '[^]*Sitede'), 'öğretmen sitedeki öğrencisini görüyor');
  await ogt.click(`.st-ark li:has-text("${ad}") [data-cagir]`);
  await gordu(ogt, /Cevap bekleniyor/, 'öğretmen çağırdı'); await foto(ogt, 'satranc-ogretmen-cagri');
  await git(ogr, 'index.html');
  await ogr.waitForSelector('#da-stcagri', { timeout: 15000 }).catch(() => {});
  olmali(/^Öğretmenin .+ seni satranca çağırıyor/.test(await ogr.evaluate(() => (document.querySelector('#da-stcagri') || {}).innerText || '')), 'satranç: çağrı öğrenciye başka sayfada da çıkıyor');
  await foto(ogr, 'satranc-ogrenci-haber');
  await git(ogr, 'satranc.html');
  await gordu(ogr, /Öğretmenin .+ seni satranca çağırıyor/, 'öğrenci çağrıyı satranç sayfasında görüyor'); await foto(ogr, 'satranc-ogrenci-cagri');
  await ogr.click('.st-cagri [data-kabul]');
  await gordu(ogr, /Sıra (sende|öğretmeninde)/, 'öğrenci oyuna girdi');
  await gordu(ogt, /Sıra (sende|öğrencinde)/, 'öğretmenin tahtası kendiliğinden açıldı');
  const beyaz = /Sıra sende/.test(await yazi(ogt)) ? ogt : ogr, siyah = beyaz === ogt ? ogr : ogt;
  const sirasiz = await siyah.$$eval('.st-tahta.acik', l => l.length); olmali(!sirasiz, 'satranç: sırası olmayan oynayamıyor');
  let kopus = !girisYenile, bitis = !girisYenile, cikis = false;
  for (let i = 0; i < HAMLE.length; i++) {
    const p = i % 2 ? siyah : beyaz, o = p === ogt ? ogr : ogt;
    const kes = !kopus && i > 1 && p === ogt;
    if (kes) { kopus = true; await ogr.context().setOffline(true); await gordu(ogr, /Bağlantı koptu/, 'öğrenci bağlantının koptuğunu görüyor'); }
    await oyna(p, HAMLE[i]);
    if (kes) { await gordu(ogt, /Sıra öğrencinde/, 'öğrenci koptuğunda öğretmen oynadı'); await ogr.context().setOffline(false); }
    if (i === HAMLE.length - 1) break;
    await gordu(o, /Sıra sende/, `${i + 1}. hamle karşı ekranda${kes ? ' (bağlantı geri gelince)' : ''}`);
    if (i === 3) { await foto(ogt, 'satranc-ogretmen-oyun'); await foto(ogr, 'satranc-ogrenci-oyun'); }
    if (!bitis && i > 2 && o === ogr) { bitis = true; await girisYenile(); await git(ogr, 'satranc.html'); await gordu(ogr, /Sıra sende/, 'oturumu biten öğrenci yeniden girince oyununa dönüyor'); }
    if (!cikis && i > 1) {
      cikis = true; await ogt.click('[data-is=salon]'); await gordu(ogt, new RegExp(ad + ' ile oyunun sürüyor'), 'öğretmen oyun sürerken izleme listesine dönebiliyor');
      await foto(ogt, 'satranc-ogretmen-ara'); await ogt.click('[data-is=oyuna-don]'); await gordu(ogt, /Sıra (sende|öğrencinde)/, 'öğretmen oyununa döndü');
    }
  }
  await gordu(beyaz, /Kazandın!\s+Şah mat/, 'mat eden kazandı');
  await gordu(siyah, siyah === ogt ? /Bu oyunu öğrencin kazandı/ : /Bu oyunu öğretmenin kazandı/, 'karşı taraf sonucu görüyor');
  await foto(ogt, 'satranc-ogretmen-son'); await foto(ogr, 'satranc-ogrenci-son');
};
