// Öğretmenin oyunu açma kapama düğmeleri ve öğrencinin gördüğü, iki ekran boyunda (103, MIMARI 6.58.6). Önce kur.sh. Kullanım: node tarayici.js oyun-izni-ekran.js
const K = '00000000-0000-4000-8000-0000000000';
module.exports = async ({ ac, git, foto, sql }) => {
  let n = 0; const kusur = [], ol = (ok, ad, ek) => { n++; if (!ok) kusur.push(ad + (ek ? ' | ' + ek : '')); };
  const [h] = await sql(`set session_replication_role=replica; insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select ('${K}'||i)::uuid,(select id from dersler where kod=d),'${K}03',a,kurum_id,'DENE'||k from subeler, (values('c1','tasarim','5D','51'),('c2','dijital','Perşembe Robotik Kodlama Birinci Grup','52')) x(i,d,a,k) where id='${K}a1'`); if (h) throw new Error(h);
  const metin = p => p.innerText('#pc'), bek = async (p, f, a) => p.waitForFunction(f, a, { timeout: 15000 }).then(() => true, () => false);
  const tasan = p => p.evaluate(() => [...document.querySelectorAll('#pc *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'absolute').map(e => e.className || e.tagName).slice(0, 4).join(', '));
  for (const [ek, vp] of [['masa', { width: 1280, height: 900 }], ['tel', { width: 390, height: 844 }]]) {
    const o = await ac(0, K + '03', vp), c = await ac(1, null, vp), z = await ac(0, null, vp);
    await git(z, 'polatcraft.html', 1500); ol(/Oynamak için giriş yap/.test(await metin(z)) && !await z.locator('[data-is=yerel]').count(), ek + ': girişsiz kişi giriş kartı görür, oynayamaz'); await foto(z, 'izin-girissiz-' + ek);
    await git(o, 'polatcraft.html', 1800); ol(await o.locator('.pc-sube .pc-izin').count() === 3 && await o.locator('.pc-hps .pc-izin').count() === 1, ek + ': üç şubede ve hepsi için düğme');
    await o.click('.pc-hps [data-v=kapali]'); ol(await bek(o, () => document.querySelectorAll('.pc-sube .on.kapali').length === 3), ek + ': hepsi birden kapandı');
    await o.click('.pc-sube li:first-child [data-v=ders]'); ol(await bek(o, () => document.querySelectorAll('.pc-sube .on.ders').length === 1 && !document.querySelector('.pc-hps .on')), ek + ': biri derste kapalı, hepsinde düğmesi boş');
    await foto(o, 'izin-ogretmen-' + ek); ol(!await tasan(o), ek + ': öğretmende taşma yok', await tasan(o));
    ol(await o.evaluate(() => [...document.querySelectorAll('.pc-izin button')].every(b => b.getBoundingClientRect().height >= 44)), ek + ': düğmeler en az 44 piksel');
    await git(c, 'polatcraft.html', 1800); ol(/Oyun şu an kapalı/.test(await metin(c)) && !await c.locator('[data-is=yerel]').count(), ek + ': öğrencide kapalı', (await metin(c)).slice(0, 120)); await foto(c, 'izin-ogrenci-kapali-' + ek); ol(!await tasan(c), ek + ': öğrencide taşma yok');
    await o.click('.pc-hps [data-v=acik]'); ol(await bek(c, () => !!document.querySelector('.pc-oyna[data-is=yerel]')), ek + ': açınca öğrencide Oyna geldi');
    for (const p of [o, c, z]) await p.context().close();
  }
  await sql(`set session_replication_role=replica; delete from subeler where id in ('${K}c1','${K}c2'); delete from pc_izin where true`);
  console.log(`\nOyun izni: ${n} denetim yapıldı, ${kusur.length} kusur var.`); kusur.forEach(k => console.log('KALDI ' + k)); if (kusur.length || n < 18) process.exit(1);
};
