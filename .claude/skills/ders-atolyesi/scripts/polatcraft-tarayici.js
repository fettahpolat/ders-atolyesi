// PolatCraft'ın bütün tarayıcı denemeleri (MIMARI 6.58): çizimi ağırdır, bu yüzden otomatik denemede ayrı işte çalışır.
// Önce kur.sh. Kullanım: SURE=700000 node tarayici.js polatcraft-tarayici.js
const K = '00000000-0000-4000-8000-0000000000';
module.exports = async ({ ac, git }) => {
  const kusur = []; let n = 0;
  // PolatCraft tek başına (6.58; girişsiz oynanmaz, 6.58.6; öğretmen hesabıyla): çıkınca kapalı kalır; kapı, basamak, geri al, doldur, fotoğraf.
  {
    const o = await ac(0, K + '03', { width: 900, height: 600 }); o.on('pageerror', e => kusur.push('polatcraft tek | sayfa hatası: ' + e.message));
    try { await require('./polatcraft-tek.js')({ p: o, git: (q, y) => git(q, y, 1200), olmali: (ok, ad) => { n++; if (!ok) kusur.push(ad); }, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft tek yarım kaldı: ' + e.message.split('\n')[0]); }
    await o.context().close();
  }
  // PolatCraft (6.58): öğretmen dünyayı açar, öğrencisiyle aynı haritada kurar; yapım durur, geri alınır, kapanır.
  {
    const o = await ac(0, K + '03', { width: 900, height: 600 }), c = await ac(1, null, { width: 700, height: 500 }), bek = (ok, ad) => { n++; if (!ok) kusur.push(ad); };
    for (const x of [o, c]) x.on('pageerror', e => kusur.push('polatcraft | sayfa hatası: ' + e.message));
    try { await require('./polatcraft.js')({ ogt: o, ogr: c, ad: 'Çınar Deneme', git: (q, y) => git(q, y, 1800), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft yarım kaldı: ' + e.message.split('\n')[0]); }
    for (const x of [o, c]) await x.context().close();
    const t = await ac(0, K + '03', { width: 800, height: 560 }); t.on('pageerror', e => kusur.push('polatcraft eşya | sayfa hatası: ' + e.message)); // tek başına: kapı, sandık, ev eşyası
    try { await require('./polatcraft-esya.js')({ p: t, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft eşya yarım kaldı: ' + e.message.split('\n')[0]); }
    await t.context().close();
    const m = await ac(0, K + '03', { width: 900, height: 600 }); m.on('pageerror', e => kusur.push('polatcraft macera | sayfa hatası: ' + e.message)); // tek başına: tarla, düzenek, taşıt, hayvan, macera biçimi
    try { await require('./polatcraft-macera.js')({ p: m, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft macera yarım kaldı: ' + e.message.split('\n')[0]); }
    await m.context().close();
    const g = await ac(0, K + '03', { width: 1000, height: 640 }); g.on('pageerror', e => kusur.push('polatcraft görev | sayfa hatası: ' + e.message)); // haftanın görevi
    try { await require('./polatcraft-gorev-ekran.js')({ p: g, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft görev yarım kaldı: ' + e.message.split('\n')[0]); }
    await g.context().close();
    const k = await ac(0, K + '03', { width: 1000, height: 640 }); k.on('pageerror', e => kusur.push('polatcraft çarşı | sayfa hatası: ' + e.message)); // can, çarşı, tuşlar, gece yaratıkları
    try { await require('./polatcraft-carsi-ekran.js')({ p: k, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft çarşı yarım kaldı: ' + e.message.split('\n')[0]); }
    await k.context().close();
    const u = await ac(0, K + '03', { width: 1000, height: 640 }); u.on('pageerror', e => kusur.push('polatcraft güç | sayfa hatası: ' + e.message)); // yay, seviye, güç masası, iksir, uyuma
    try { await require('./polatcraft-guc-ekran.js')({ p: u, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft güç yarım kaldı: ' + e.message.split('\n')[0]); }
    await u.context().close();
    // girişli öğrenci: haftanın konusu kendiliğinden gelir, sayfada yazar, dünyaya girince görev en üstte açılır (6.58.3)
    const h = await ac(1, null, { width: 1000, height: 640 }); h.on('pageerror', e => kusur.push('polatcraft hafta | sayfa hatası: ' + e.message));
    try {
      await h.addInitScript(() => { window.DA_DENE = 1; if (origin === 'null') return; localStorage.setItem('da_pc_ayar', JSON.stringify({ kalite: 0, gordu: 1 })); localStorage.setItem('da_ogr_ozet', JSON.stringify({ ders: 'robotik', dersAd: 'Robotik', hafta: { hafta: '', simdi: { no: 28, kod: 'robotik-28', baslik: 'Buton ile LED Yakma' }, konular: [] } })); });
      await git(h, 'polatcraft.html', 2500); await h.evaluate(() => { const o = JSON.parse(localStorage.getItem('da_ogr_ozet')); o.hafta.hafta = daHaftaAralik()[0]; localStorage.setItem('da_ogr_ozet', JSON.stringify(o)); });
      bek(/görevi: Eğer, değilse/.test(await h.innerText('#pc')), 'polatcraft hafta: giriş sayfasında haftanın görevi yazıyor'); await require('./polatcraft-ortak.js').gir0(h);
      await h.waitForSelector('.pc-grv li.ust', { timeout: 60000 }); const y = await h.innerText('.pc-kutu'); bek(/Bu haftanın görevi/.test(y) && /Buton ile LED/.test(y) && /Serbest oyna/.test(y) && !await h.locator('.pc-hsec').count(), 'polatcraft hafta: girince görev en üstte, serbest oyun yanında');
      await h.click('.pc-grv li.ust [data-is=g-basla]'); bek(/Adım 1/.test(await h.innerText('.pc-gorev')), 'polatcraft hafta: öğrenci göreve başlıyor'); await h.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/gorev-ogrenci.png' });
    } catch (e) { kusur.push('polatcraft hafta yarım kaldı: ' + e.message.split('\n')[0]); }
    await h.context().close();
  }
  console.log(`\nPolatCraft: ${n} denetim yapıldı, ${kusur.length} kusur var.`);
  kusur.forEach(k => console.log('KALDI ' + k));
  if (kusur.length || n < 85) process.exit(1);
};
