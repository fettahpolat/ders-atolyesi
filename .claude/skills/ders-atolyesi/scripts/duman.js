// Duman denemesi: her rolün sık açtığı sayfalar masaüstünde ve telefonda açılır; bozuk olan varsa çıkış kodu 1 olur.
// PR'da kendiliğinden çalışır (.github/workflows/deneme.yml). Elle: SURE=600000 node tarayici.js duman.js
// Bakılanlar: sayfa hatası, yana taşma, boş sayfa, ekrana sızan "undefined / NaN / [object Object]". Doğruluğa değil açılışa bakar.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
const ROLLER = {
  ziyaretci: [0, null, ['index', 'giris', 'dijital', 'robotik', 'tasarim', 'dijital-1', 'robotik-6', 'tahta-dijital-1', 'klavye', 'oyunlar', 'lisanslar']],
  ogrenci: [1, null, ['index', 'portfolyo', 'oyunlar', 'mesajlar', 'satranc', 'ogrenci-robotik-1']],
  ogretmen: [0, K + '03', ['index', 'panel', 'sinif', 'sinif.html?sube=' + K + 'a1&sekme=kart', 'mufredat', 'mesajlar', 'takip', 'odevler', 'program', 'egitimler', 'oyunlar', 'scratch']],
  baskan: [0, K + '08', ['index', 'panel', 'subeler', 'ogretmenler', 'ogrenciler', 'rapor', 'yarismalar', 'yarisma-takvimi', 'toplanti', 'mufredat']],
};
module.exports = async ({ ac, git, tas, foto }) => {
  const kusur = [];
  let n = 0;
  const gez = async (ekran, vp, rol, [no, uid, sayfalar]) => {
    const p = await ac(no, uid, vp);
    let hata = [];
    p.on('pageerror', e => hata.push('sayfa hatası: ' + e.message.split('\n')[0]));
    for (const y of sayfalar) {
      const ad = `${rol}-${ekran}-${y.replace(/\.html.*sekme=/, '-').replace(/\W+/g, '-')}`;
      hata = []; n++;
      try {
        await git(p, y.includes('.html') ? y : y + '.html', 2500);
        const yazi = await p.evaluate(() => document.body.innerText);
        const tasma = await tas(p);
        if (tasma > 1) hata.push('yana taşma ' + tasma + ' piksel');
        if (yazi.trim().length < 40) hata.push('sayfa boş');
        const sizan = yazi.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object Object\]).{0,30}/);
        if (sizan) hata.push('ekranda ' + JSON.stringify(sizan[0]));
        await foto(p, ad);
      } catch (e) { hata.push('açılmadı: ' + e.message.split('\n')[0]); }
      if (hata.length) kusur.push(ad + ' | ' + [...new Set(hata)].join(' | '));
    }
    await p.context().close();
  };
  // Yalnız okuyan denemeler: sekiz oturum (4 rol, 2 ekran) aynı anda gezer.
  await Promise.all([['masa'], ['tel', TEL]].flatMap(([e, vp]) => Object.entries(ROLLER).map(([rol, r]) => gez(e, vp, rol, r))));
  console.log(`\n${n} ekran açıldı, ${kusur.length} tanesinde kusur var.`);
  kusur.forEach(k => console.log('KALDI ' + k));
  if (kusur.length) process.exitCode = 1;
};
