// Sol menünün kenarındaki çıkıntı, başlıkları, Sınıflarım'ın ve Şube ayarları'nın simgeleri (MIMARI 6.71, 6.72). EKRAN=masa|tel node tarayici.js subelerim.js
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
    const IS = ['ayar', 'takvim', 'yeni', 'al', 'devir', 'sil'], SA = '.yan-nav a[href$="sinif.html?sekme=ayar"]';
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

    // Başlıklar işe göre; şubeler menüde sıralanmaz, Sınıflarım başlığa gömülmez (6.72)
    const BAS = ['Öğrenci takibi', 'Ders ve müfredat', 'Kodlama ve robotik', 'Oyunlar', 'Yarışmalar', 'İletişim'];
    let g = await p.$$eval('.yan-bas span', l => l.map(e => e.textContent)); ol(g.join() === BAS.join(), ek + ' başlıklar ve sırası', g);
    g = await p.$$eval('.yan-nav > .yan-grup:not(.yan-ak):not(.yan-roller) a span', l => l.map(e => e.firstChild.textContent)); ol(g.join() === 'Ana sayfa,Panel,Sınıflarım,Şube ayarları,İş takibi', ek + ' başlıksız bağlantılar', g);
    g = await p.$$eval('.yan-nav a', l => l.map(a => a.getAttribute('href'))); ol(new Set(g).size === g.length && !g.some(x => /[?&]sube=/.test(x)), ek + ' hiçbir bağlantı iki kez yok, şube listesi yok', g);
    for (const b of BAS) { await baslik(b); ol(await p.locator('.yan-ak.acik').count() === 1 && await tas(p) <= 1, ek + ' tek başlık açık: ' + b); }
    await baslik('Ders ve müfredat'); await ekran('menu');
    const masa = await p.$$eval('.masa-g', l => l.map(e => e.innerText.replace(/\s+/g, ' '))); ol(masa.length === BAS.length + 1 && /^Başlangıç .*Sınıflarım Şube ayarları/.test(masa[0]) && !masa.some(x => /Akşam şubesi/.test(x)), ek + ' ana sayfa simgeleri', masa); await foto(p, 'subelerim-ana-' + ek);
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

    // Şube sayfada seçilir; menüden şube işi açılınca sayfa yeniden açılmaz, seçili şube korunur
    await p.evaluate(() => { window.__ayni = 1; });
    await p.selectOption('#sube-sec', K + 'e2'); await bek(1200); await menu(); ol(/Sınıflarım/.test(await y('.yan-oge.on')), ek + ' menüde Sınıflarım seçili');
    await p.click(SA); await bek(1200); let t = await y('#sn-bolum');
    ol(await p.evaluate(() => window.__ayni === 1) && /^Genel ayarlar/.test(t) && /Akşam şubesi/.test(t) && /AKSAM1/.test(t), ek + ' şube ayarları aynı şubeyle açıldı', t); await menu(); await ekran('ayar');
    ol(/Şube ayarları/.test(await y('.yan-oge.on')) && await p.locator('.yan-oge.on').count() === 1, ek + ' menüde yalnız Şube ayarları seçili', await y('.yan-oge.on'));
    if (tel) { await p.mouse.click(380, 400); await bek(300); }

    // Şubenin altı işi aynı sayfada; şube seçilince o iş açık kalır
    s = await simge(); ol(s.join() === IS.join() && /^Şube ayarları/.test(await y('.sb-bar')), ek + ' Şube ayarları simgeleri', s);
    for (const [x, re] of [['takvim', /^Takvim planı/], ['yeni', /^Yeni şube aç .*Şube adı/], ['al', /^Şube al ya da bırak .*Kendine şube al .*Bir şubeyi bırak/], ['devir', /^Şube devret .*Hangi şubeler/], ['sil', /^Şube sil .*arşive kalkar/], ['ayar', /^Genel ayarlar .*Şu anki konu/]]) {
      await p.click(`.sb-masa [data-s="${x}"]`); await bek(1500); t = await y('#sn-bolum');
      ol(re.test(t) && await p.$eval('.sb-masa .on', e => e.dataset.s) === x && await tas(p) <= 1, ek + ' Şube ayarları bölümü: ' + x, [t, await tas(p)]); await ekran('ayar-' + x); if (x === 'al' || x === 'devir') await foto(p, `subelerim-tam-${x}-${ek}`);
      ol(/Şube ayarları/.test(await y('.yan-oge.on')), ek + ' menüde seçili kalıyor: ' + x);
    }
    await p.click('.sb-masa [data-s="sil"]'); await bek(1200); ol(await p.$eval('#sil-sube', e => e.value) === K + 'e2', ek + ' silinecek şube olarak seçili şube gelir');
    await p.selectOption('#sube-sec', K + 'a1'); await bek(1200); ol(/^Şube sil/.test(await y('#sn-bolum')) && await p.$eval('#sil-sube', e => e.value) === K + 'a1', ek + ' şube değişince aynı iş açık kalır', await y('#sn-bolum'));
    await p.selectOption('#sube-sec', K + 'e2'); await bek(1200);
    await menu(); await p.click('.yan-nav a[href$="sinif.html"]'); await bek(1200); ol(await p.evaluate(() => window.__ayni === 1 && document.getElementById('sube-sec').value) === K + 'e2' && (await simge()).includes('yok'), ek + ' Sınıflarım bağlantısı şubeyi korur');

    // Eski adresler (menüdeki eski bağlantılar) yeni yerine gider
    for (const [kt, re] of [['yeni', /^Yeni şube aç/], ['al', /^Şube al ya da bırak/], ['devir', /^Şube devret/], ['sil', /^Şube sil/]]) { await git(p, 'index.html', 600); await git(p, 'dersplan.html#dp-' + kt, 4000); ol(re.test(await y('#sn-bolum')) && /sekme=/.test(p.url()), ek + ' eski adres: ' + kt, p.url()); }
    // Derslerim'de şube işi kalmadı, yolu var
    await git(p, 'dersplan.html', 3000); ol(!await p.$('[data-dp]') && await p.$('#dp a[href="sinif.html?sekme=ayar"]') && await p.locator('.dp-sk', { hasText: 'Akşam şubesi' }).count() === 1, ek + ' Derslerim sade', await y('#dp')); await ekran('derslerim');

    // Kurum seçili değilken form kurumu sorar; seçili şubenin kurumuyla başlar
    await sec('', 'sinif.html?sekme=yeni', 4000); ol(await p.$$eval('#is-kurum option', l => l.length) === 2, ek + ' kurum seçilebiliyor');
    await p.selectOption('#is-kurum', { label: B }); await bek(300); await p.click('.sb-masa [data-s="devir"]'); await bek(800); t = await y('#dp-devir'); ol(/Öteki şube/.test(t) && !/Akşam şubesi/.test(t) && await tas(p) <= 1, ek + ' seçilen kurumun şubeleri', t); await ekran('kurum');
    await p.context().close();
  }
  // Şubesi olmayan öğretmen: Sınıflarım yol gösterir, Şube ayarları yalnız açma ve almayı verir
  { await sql(`set session_replication_role=replica; update subeler set ogretmen_id='${K}08' where id in ('${K}a1','${K}e1','${K}e2')`); const p = await ac(0, K + '03'); p.on('pageerror', e => ol(false, 'şubesiz sayfa hatası', e.message)); const y = s => p.$eval(s, e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
    await git(p, 'sinif.html', 3000); let t = await y('#sn'); ol(/^Sınıflarım/.test(t) && /Yeni şube aç/.test(t) && !await p.$('.sb-masa'), 'şubesiz Sınıflarım', t); await foto(p, 'subelerim-subesiz');
    await git(p, 'sinif.html?sekme=ayar', 3500); const s = await p.$$eval('.sb-masa button', l => l.map(b => b.dataset.s).join()); ol(s === 'yeni,al' && /Kendine şube al/.test(await y('#sn-bolum')), 'şubesiz Şube ayarları', [s, await y('#sn-bolum')]); await foto(p, 'subelerim-subesiz-ayar');
    await p.context().close(); await sql(`set session_replication_role=replica; update subeler set ogretmen_id='${K}03' where id in ('${K}a1','${K}e1','${K}e2')`); }
  // Yönetim rolünde ve öğrencide Şube ayarları yoktur
  const z = await ac(0, K + '08'); await z.addInitScript(u => { if (origin !== 'null') localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: 'zumre', ad: 'Zümre başkanı' })); }, K + '08'); await git(z, 'panel.html', 3000);
  const zg = await z.$$eval('.yan-bas span', l => l.map(e => e.textContent)); ol(zg.includes('Kurum ve kadro') && zg.includes('Kodlama ve robotik') && !await z.$('.yan-nav a[href*="sekme=ayar"]'), 'başkanda Şube ayarları yok', zg); await z.context().close();
  const o = await ac(1, null); await git(o, 'index.html', 2500); const og = await o.$$eval('.yan-bas span', l => l.map(e => e.textContent)); ol(og.join() === 'Derslerim,Çalışmalarım,Kodlama ve robotik,Oyunlar,İletişim' && !await o.$('.yan-nav a[href*="sekme=ayar"]'), 'öğrencide Şube ayarları yok', og); await foto(o, 'subelerim-ogrenci'); await o.context().close();
  const [x] = await sql(SIL); ol(!x, 'veri silindi', x);
  console.log(`Menü ve Sınıflarım: ${n} denetim, ${kusur} kusur`); if (kusur) process.exit(1);
};
