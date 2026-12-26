// PolatCraft'ın bütün tarayıcı denemeleri (MIMARI 6.58): çizimi ağırdır, bu yüzden otomatik denemede ayrı işte çalışır.
// Önce kur.sh. Kullanım: SURE=700000 node tarayici.js polatcraft-tarayici.js
const K = '00000000-0000-4000-8000-0000000000';
module.exports = async ({ ac, git }) => {
  const kusur = []; let n = 0;
  // PolatCraft tek başına (6.58): çıkınca kapalı kalır; kapı, basamak, geri al, doldur, fotoğraf.
  {
    const o = await ac(0, null, { width: 900, height: 600 }); o.on('pageerror', e => kusur.push('polatcraft tek | sayfa hatası: ' + e.message));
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
    const t = await ac(0, null, { width: 800, height: 560 }); t.on('pageerror', e => kusur.push('polatcraft eşya | sayfa hatası: ' + e.message)); // tek başına: kapı, sandık, ev eşyası
    try { await require('./polatcraft-esya.js')({ p: t, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft eşya yarım kaldı: ' + e.message.split('\n')[0]); }
    await t.context().close();
    const m = await ac(0, null, { width: 900, height: 600 }); m.on('pageerror', e => kusur.push('polatcraft macera | sayfa hatası: ' + e.message)); // tek başına: tarla, düzenek, taşıt, hayvan, macera biçimi
    try { await require('./polatcraft-macera.js')({ p: m, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft macera yarım kaldı: ' + e.message.split('\n')[0]); }
    await m.context().close();
    const g = await ac(0, null, { width: 1000, height: 640 }); g.on('pageerror', e => kusur.push('polatcraft görev | sayfa hatası: ' + e.message)); // haftanın görevi
    try { await require('./polatcraft-gorev-ekran.js')({ p: g, git: (q, y) => git(q, y, 1500), olmali: bek, foto: (q, ad) => q.screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/' + ad + '.png' }) }); }
    catch (e) { kusur.push('polatcraft görev yarım kaldı: ' + e.message.split('\n')[0]); }
    await g.context().close();
  }
  console.log(`\nPolatCraft: ${n} denetim yapıldı, ${kusur.length} kusur var.`);
  kusur.forEach(k => console.log('KALDI ' + k));
  if (kusur.length || n < 60) process.exit(1);
};
