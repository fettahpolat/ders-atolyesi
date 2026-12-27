// Sol menünün kenarındaki çıkıntı, "Şubelerim" başlığı ve Sınıflarım'ın simgeleri (MIMARI 6.71). EKRAN=masa|tel node tarayici.js subelerim.js
// İki kurumlu öğretmen: A (Deneme 1, Akşam şubesi), B (Öteki şube). Verisini sonunda siler.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, A = 'Deneme Bilgi Evi', B = 'Şubelerim Deneme Kurumu', path = require('path');
const kur = a => `(select id from kurumlar where ad='${a}')`, rob = `(select id from dersler where kod='robotik')`;
const SIL = `set session_replication_role=replica; delete from subeler where id in ('${K}e1','${K}e2'); delete from kurum_uyeleri where kurum_id in (select id from kurumlar where ad='${B}'); delete from kurumlar where ad='${B}'`;
const VERI = `${SIL}; insert into kurumlar(ad) values('${B}'); insert into kurum_uyeleri(kisi_id,kurum_id,gorev) values('${K}03',${kur(B)},'ogretmen');
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,ders_gunu,sinif_kodu) values('${K}e1',${rob},'${K}03','Öteki şube',${kur(B)},2,'OTEKI1'),('${K}e2',${rob},'${K}03','Akşam şubesi',${kur(A)},4,'AKSAM1')`;
module.exports = async ({ ac, git, tas, foto, sql }) => {
  let n = 0, kusur = 0; const ol = (k, ad, ne) => { n++; if (!k) { kusur++; console.log('KALDI ' + ad + (ne === undefined ? '' : '\n  ' + JSON.stringify(ne).slice(0, 700))); } };
  const [h] = await sql(VERI); ol(!h, 'uydurma veri', h);
  const id = JSON.parse((await sql('select json_object_agg(ad,id) from kurumlar'))[1]);
  for (const [ek, vp] of [['masa', null], ['tel', TEL]].filter(x => !process.env.EKRAN || x[0] === process.env.EKRAN)) {
    const tel = ek === 'tel', p = await ac(0, K + '03', vp); p.on('pageerror', e => ol(false, ek + ' sayfa hatası', e.message));
    const y = s => p.$eval(s, e => e.innerText.replace(/\s+/g, ' ')).catch(() => ''), bek = ms => p.waitForTimeout(ms);
    const ekran = ad => p.screenshot({ path: path.join(process.env.CIKTI || '/tmp/da-deneme/resim', `subelerim-${ad}-${ek}.png`) });
    const kutu = s => p.$eval(s, e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), g: Math.round(r.width), b: Math.round(r.height), son: Math.round(r.right) }; });
    const acik = () => p.evaluate(() => matchMedia('(max-width:900px)').matches ? document.body.classList.contains('yan-acik') : !document.body.classList.contains('yan-kapali'));
    const menu = async () => { if (!await acik()) { await p.click('.yan-ac'); await bek(400); } };
    const baslik = async ad => { await menu(); const b = p.locator('.yan-bas', { hasText: ad }); if (await b.getAttribute('aria-expanded') !== 'true') { await b.click(); await bek(200); } };
    const grup = ad => p.evaluate(a => [...document.querySelectorAll('.yan-ak')].filter(g => g.querySelector('.yan-bas span').textContent === a).flatMap(g => [...g.querySelectorAll('.yan-ic a')].map(x => x.querySelector('span').firstChild.textContent)), ad);
    const sec = async (ad, s, ms) => { await p.evaluate(([u, i]) => localStorage.setItem('da_kurum_ogt', JSON.stringify({ kisi: u, id: i, gun: daKurumGun() })), [K + '03', ad ? id[ad] : '']); await git(p, s, ms || 2600); };
    const IS = ['Şube ayarları', 'Takvim planı', 'Yeni şube aç', 'Şube al ya da bırak', 'Şube sil'];
    await git(p, 'talepler.html', 1500);

    // Çıkıntı: bilgisayarda sol kenarda, telefonda üst çubuğun başında
    await sec(A, 'index.html'); let k = await kutu('.yan-ac');
    if (tel) ol(k.x < 16 && k.y < 20 && k.g >= 44 && k.b >= 44 && await p.$('header.top > .yan-ac'), 'telefonda menü düğmesi üst çubukta', k);
    else {
      ol(k.x === 0 && k.g <= 32 && k.y > 300 && k.b >= 100 && !await p.$('header.top .yan-ac') && /Menü/.test(await y('.yan-ac')), 'çıkıntı sol kenarda, üst çubukta düğme yok', k);
      const w = await kutu('.wrap'), ic = await p.$eval('.wrap', e => parseFloat(getComputedStyle(e).paddingLeft)); ol(w.x + ic >= k.son, 'çıkıntı içeriğin üstünü örtmüyor', [w, ic, k]);
      await ekran('kapali');
    }
    await p.click('.yan-ac'); await bek(500); const k2 = await kutu('.yan-ac');
    ol(await acik() && (tel || k2.x === 248), ek + ' menü açıldı, çıkıntı menünün kenarında', k2); ol(await p.getAttribute('.yan-ac', 'aria-expanded') === 'true', ek + ' düğme açık diyor');

    // Şubelerim başlığı: seçili kurumun şubeleri ve şube işleri
    let g = await grup('Şubelerim'); ol(g.join() === ['Akşam şubesi', 'Deneme 1'].concat(IS).join() || g.join() === ['Deneme 1', 'Akşam şubesi'].concat(IS).join(), ek + ' Şubelerim: A kurumu', g);
    await baslik('Şubelerim'); await ekran('menu'); ol(await p.locator('.yan-ak.acik').count() === 1, ek + ' tek başlık açık');
    const masa = await p.$$eval('.masa-g', l => l.map(e => e.innerText.replace(/\s+/g, ' '))); ol(masa.some(x => /^Şubelerim .*Akşam şubesi.*Şube sil/.test(x)), ek + ' ana sayfada Şubelerim simgeleri', masa); await foto(p, 'subelerim-ana-' + ek);
    if (tel) { await p.mouse.click(380, 400); await bek(300); } else { await p.click('.yan-ac'); await bek(400); } ol(!await acik(), ek + ' menü kapandı');

    // Sınıflarım: simgeler; şube işleri burada yok
    await git(p, 'sinif.html', 3000);
    const simge = () => p.$$eval('.sb-masa button', l => l.map(b => b.dataset.s)); let s = await simge();
    ol(['bitti', 'yok', 'kaz', 'defter', 'ogr', 'kart', 'portfolyo'].every(x => s.includes(x)) && !['ayar', 'takvim', 'yeni'].some(x => s.includes(x)), ek + ' Sınıflarım simgeleri', s);
    ol(!/Tüm işlemler/.test(await y('main')) && await p.$$eval('.sb-masa button', l => l.every(b => b.querySelector('i svg path') && b.getBoundingClientRect().height >= 44)), ek + ' eski düğme yok, her işin simgesi var');
    ol(await tas(p) <= 1, ek + ' yana taşma: Sınıflarım', await tas(p)); await ekran('sinif'); await foto(p, 'subelerim-sinif-tam-' + ek);
    for (const x of s.filter(x => x !== 'mesaj')) {
      await p.click(`.sb-masa [data-s="${x}"]`); await bek(900);
      const d = await p.evaluate(() => ({ on: [...document.querySelectorAll('.sb-masa .on')].map(b => b.dataset.s).join(), ust: document.getElementById('sn-bolum').getBoundingClientRect().top, boy: innerHeight, son: document.documentElement.scrollHeight - innerHeight - scrollY < 5, yazi: document.getElementById('sn-bolum').innerText.length }));
      ol(d.on === x && d.yazi > 20 && (d.ust < d.boy * .62 || d.son) && d.ust > 40, ek + ' simge bölümünü açıyor: ' + x, d); ol(await tas(p) <= 1, ek + ' yana taşma: ' + x, await tas(p));
      if (x === 'kart' || x === 'yok') await ekran('bolum-' + x);
    }

    // Menüden şube ve şube işi: sayfa yeniden açılmaz, şube korunur
    await p.evaluate(() => { window.__ayni = 1; });
    await baslik('Şubelerim'); await p.locator('.yan-ic a', { hasText: 'Akşam şubesi' }).click(); await bek(1200);
    ol(await p.evaluate(() => window.__ayni === 1 && document.getElementById('sube-sec').value) === K + 'e2', ek + ' menüden şube değişti');
    await baslik('Şubelerim'); ol(/Akşam şubesi/.test(await y('.yan-oge.sec')), ek + ' açık şube menüde işaretli', await y('.yan-oge.sec'));
    await p.locator('.yan-ic a', { hasText: 'Şube ayarları' }).click(); await bek(1200); let t = await y('#sn-bolum');
    ol(await p.evaluate(() => window.__ayni === 1) && /Şube ayarları/.test(t) && /Akşam şubesi/.test(t) && /AKSAM1/.test(t), ek + ' şube ayarları aynı şubeyle açıldı', t); await menu(); await ekran('ayar');
    ol(/Şube ayarları/.test(await y('.yan-oge.on')) && !await p.$('.sb-masa .on'), ek + ' menüde Şube ayarları seçili', await y('.yan-oge.on'));
    // Başka sayfadan: doğrudan ilgili bölüm
    await git(p, 'panel.html', 2500); await baslik('Şubelerim'); await p.locator('.yan-ic a', { hasText: 'Takvim planı' }).click(); await bek(3500); t = await y('#sn-bolum'); ol(/^Takvim planı/.test(t), ek + ' başka sayfadan takvim planı', t || p.url());

    // Derslerim'deki kutular
    for (const [ad, kt, bas] of [['Yeni şube aç', 'dp-yeni', 'Yeni şube aç'], ['Şube sil', 'dp-sil', 'Şube sil'], ['Şube al ya da bırak', 'dp-al', 'Kendine şube al']]) {
      await baslik('Şubelerim'); await p.locator('.yan-ic a', { hasText: ad }).click(); await bek(3000);
      const d = await p.evaluate(i => { const e = document.getElementById(i); return e && { y: e.getBoundingClientRect().top, h: e.classList.contains('dp-hedef'), t: e.innerText.slice(0, 40), son: document.documentElement.scrollHeight - innerHeight - scrollY }; }, kt);
      ol(d && d.h && d.t.startsWith(bas) && d.y > 40 && (d.y < 160 || d.son < 5), ek + ' ' + ad + ' kutusuna gitti', d || p.url()); await ekran(kt);
    }

    // Kurum değişince liste de değişir; tüm kurumlarda kurum adı yazar
    await sec(B, 'panel.html'); g = await grup('Şubelerim'); ol(g.join() === ['Öteki şube'].concat(IS).join(), ek + ' Şubelerim: B kurumu', g);
    await sec('', 'panel.html'); g = await grup('Şubelerim'); await baslik('Şubelerim'); t = await y('.yan-ak.acik'); ol(g.length === 3 + IS.length && /Şubelerim Deneme Kurumu/.test(t), ek + ' Şubelerim: hepsi, kurum adıyla', t);
    // Önce kurum sorulan ekranda istenen kutu unutulmaz
    await p.locator('.yan-ic a', { hasText: 'Yeni şube aç' }).click(); await bek(3000); await p.locator('.dp-sk', { hasText: A }).click(); await bek(3000); ol(await p.$('#dp-yeni.dp-hedef'), ek + ' kurum seçilince kutuya gitti', p.url());
    await p.context().close();
  }
  // Yönetim rolünde ve öğrencide Şubelerim yoktur
  const z = await ac(0, K + '08'); await z.addInitScript(u => { if (origin !== 'null') localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: 'zumre', ad: 'Zümre başkanı' })); }, K + '08'); await git(z, 'panel.html', 3000);
  const zg = await z.$$eval('.yan-bas span', l => l.map(e => e.textContent)); ol(zg.includes('Kurum ve kadro') && !zg.includes('Şubelerim'), 'başkanda Şubelerim yok', zg); await z.context().close();
  const o = await ac(1, null); await git(o, 'index.html', 2500); const og = await o.$$eval('.yan-bas span', l => l.map(e => e.textContent)); ol(og.length && !og.includes('Şubelerim'), 'öğrencide Şubelerim yok', og); await foto(o, 'subelerim-ogrenci'); await o.context().close();
  const [x] = await sql(SIL); ol(!x, 'veri silindi', x);
  console.log(`Şubelerim: ${n} denetim, ${kusur} kusur`); if (kusur) process.exit(1);
};
