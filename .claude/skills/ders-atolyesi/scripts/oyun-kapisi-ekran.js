// Öğretmenin bütün oyunları açma kapama düğmeleri ve yedi oyun sayfasında öğrencinin gördüğü, iki ekran boyunda (106, MIMARI 6.58.9). Önce kur.sh. Kullanım: node tarayici.js oyun-kapisi-ekran.js
const K = '00000000-0000-4000-8000-0000000000', SAYFA = ['oyunlar', 'satranc', 'klavye', 'kod-tuvali', 'gorev-sahasi', 'yagmur-ormani', 'sifirdan-turnuvaya'];
module.exports = async ({ ac, git, foto, sql }) => {
  let n = 0; const kusur = [], ol = (ok, ad, ek) => { n++; if (!ok) kusur.push(ad + (ek ? ' | ' + ek : '')); };
  const [h] = await sql(`set session_replication_role=replica; insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select ('${K}'||i)::uuid,(select id from dersler where kod=d),'${K}03',a,kurum_id,'DENE'||k from subeler, (values('c1','tasarim','5D','51'),('c2','dijital','Perşembe Robotik Kodlama Birinci Grup','52')) x(i,d,a,k) where id='${K}a1'`); if (h) throw new Error(h);
  const bek = (p, f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t }).then(() => true, () => false);
  const tasan = p => p.evaluate(() => [...document.querySelectorAll('#oi *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className || e.tagName).slice(0, 4).join(', '));
  const kapali = () => { const k = document.querySelector('main > .oi-kapali'); return !!k && /Oyun şu an kapalı/.test(k.innerText) && [...k.parentNode.children].every(e => e === k || getComputedStyle(e).display === 'none'); };
  for (const [ek, vp] of [['masa', { width: 1280, height: 900 }], ['tel', { width: 390, height: 844 }]]) {
    const o = await ac(0, K + '03', vp), c = await ac(1, null, vp), z = await ac(0, null, vp);
    await git(z, 'satranc.html', 1500); ol(!await z.locator('.oi-kapali').count(), ek + ': girişsiz ziyaretçi oynayabilir');
    await git(o, 'oyunlar.html', 1500); ol(await bek(o, () => !document.querySelector('#oi').hidden), ek + ': öğretmende kutu var'); ol(await o.locator('#oi .oi-hep [aria-pressed=true]').innerText() === 'Açık', ek + ': başta hepsi açık');
    await git(c, 'satranc.html', 1500); ol(!await c.locator('.oi-kapali').count() && !await c.locator('#oi').count(), ek + ': açıkken öğrencide kart yok');
    await o.click('#oi .oi-hep [data-oi=kapali]'); ol(await bek(o, () => !!document.querySelector('#oi .oi-hep .on.kapali')), ek + ': hepsi birden kapandı');
    ol(await bek(c, kapali), ek + ': açık satranç sayfası kendiliğinden kapandı'); await foto(c, 'oyunkapi-ogrenci-' + ek);
    for (const s of SAYFA) { await git(c, s + '.html', 700); ol(await bek(c, kapali), ek + ': kapalı: ' + s, (await c.innerText('main')).slice(0, 80)); }
    await o.click('#oi > details > summary'); await o.click('#oi .oi-sube:has([data-s="' + K + 'a1"]) details > summary'); const kl = '#oi [data-s="' + K + 'a1"][data-o=klavye]';
    await o.click(kl + '[data-oi=acik]'); ol(await bek(o, k => document.querySelector(k + '[data-oi=acik]').classList.contains('on') && !document.querySelector('#oi .oi-hep .on'), kl), ek + ': tek oyun açıldı, bölüm açık kaldı'); ol(await o.locator(kl + '[data-oi=acik]').isVisible(), ek + ': düğme görünür kaldı');
    ol(!await tasan(o), ek + ': öğretmende taşma yok', await tasan(o)); ol(await o.evaluate(() => [...document.querySelectorAll('#oi button,#oi summary')].filter(b => b.offsetParent).every(b => b.getBoundingClientRect().height >= 44)), ek + ': düğmeler en az 44 piksel'); await foto(o, 'oyunkapi-ogretmen-' + ek);
    await git(c, 'klavye.html', 2500); ol(!await c.locator('.oi-kapali').count(), ek + ': öğretmenin açtığı klavye öğrencide açık');
    await git(c, 'satranc.html', 700); ol(await bek(c, kapali), ek + ': satranç hâlâ kapalı'); await o.click('#oi .oi-hep [data-oi=acik]'); ol(await bek(c, () => !document.querySelector('.oi-kapali') && !!document.querySelector('#st') && !document.querySelector('#st').hidden, null, 25000), ek + ': açınca oyun geri geldi');
    const iz = await c.evaluate(() => localStorage.getItem('da_ogr_cihaz')); ol(Date.now() - iz < 600000, ek + ': öğrencinin cihazı işaretlendi'); /* c'de giriş her sayfada yeniden yazılır; çıkış yapılmış cihaz z'de kurulur */ await z.evaluate(x => localStorage.setItem('da_ogr_cihaz', x), iz); await git(z, 'satranc.html', 700); ol(await bek(z, () => /Oynamak için giriş yap/.test((document.querySelector('.oi-kapali') || {}).innerText || '')), ek + ': öğrenci cihazında çıkış yapınca giriş ister');
    for (const p of [o, c, z]) await p.context().close();
  }
  await sql(`set session_replication_role=replica; delete from subeler where id in ('${K}c1','${K}c2'); delete from pc_izin where true; delete from oyun_izin where true`);
  console.log(`\nOyun kapısı: ${n} denetim yapıldı, ${kusur.length} kusur var.`); kusur.forEach(k => console.log('KALDI ' + k)); if (kusur.length || n < 44) process.exit(1);
};
