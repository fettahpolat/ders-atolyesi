// Duman denemesi: her rolün sık açtığı sayfalar masaüstünde ve telefonda açılır; bozuk olan varsa çıkış kodu 1 olur.
// PR'da kendiliğinden çalışır (.github/workflows/deneme.yml). Elle: SURE=600000 node tarayici.js duman.js
// Bakılanlar: sayfa hatası, yana taşma, boş sayfa, ekrana sızan "undefined / NaN / [object Object]". Doğruluğa değil açılışa bakar.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
const ROLLER = {
  ziyaretci: [0, null, ['index', 'giris', 'dijital', 'robotik', 'tasarim', 'dijital-1', 'robotik-6', 'tahta-dijital-1', 'klavye', 'oyunlar', 'gorev-sahasi', 'sifirdan-turnuvaya', 'kod-tuvali', 'yagmur-ormani', 'polatcraft', 'lisanslar', 'yarisma-tanitim', 'mbot', 'mbot-rehber', 'mblock', 'mbot-1', 'mbot-17', 'mbot-20']],
  ogrenci: [1, null, ['index', 'portfolyo', 'yarismalarim', 'oyunlar', 'mesajlar', 'satranc', 'gorev-sahasi', 'sifirdan-turnuvaya', 'kod-tuvali', 'yagmur-ormani', 'polatcraft', 'ogrenci-robotik-1', 'mbot', 'mbot-3']],
  ogretmen: [0, K + '03', ['index', 'panel', 'sinif', 'sinif.html?sube=' + K + 'a1&sekme=kart', 'sinif.html?sube=' + K + 'a1&sekme=sert', 'mufredat', 'mesajlar', 'talepler', 'isler', 'takimlar', 'uygunluk', 'takip', 'odevler', 'program', 'egitimler', 'oyunlar', 'satranc', 'gorev-sahasi', 'sifirdan-turnuvaya', 'kod-tuvali', 'yagmur-ormani', 'polatcraft', 'scratch']],
  baskan: [0, K + '08', ['index', 'panel', 'subeler', 'ogretmenler', 'ogrenciler', 'rapor', 'yarismalar', 'takimlar', 'yarisma-takvimi', 'toplanti', 'zumre-takibi', 'isler', 'mufredat']],
};
// Masaüstü teması (6.50): simgeler menüyle aynı bağlantılar, telefonda alt çubuk hiçbir düğmenin üstünü kalıcı kapatmaz.
const tema = ([ekran, rol, y]) => {
  const h = [], d = document.querySelector('.dok'), acik = !!d && getComputedStyle(d).display !== 'none';
  const olur = ekran === 'tel' && rol !== 'ziyaretci' && !!document.querySelector('header.top') && !document.body.classList.contains('boardpage');
  if (acik !== olur) h.push('alt çubuk ' + (acik ? 'olmaması gereken yerde var' : 'yok'));
  if (y === 'index' && rol !== 'ziyaretci') {
    const m = [...document.querySelectorAll('.masa-i a')].map(a => a.href), eksik = [...document.querySelectorAll('.yan-nav a.yan-oge')].filter(a => !/index\.html$/.test(a.href) && !m.includes(a.href));
    if (!m.length || eksik.length) h.push('ana sayfada simgesi olmayan menü: ' + eksik.map(a => a.textContent).join(', '));
  }
  // Bilgisayarda logo en solda, menü düğmesi sol kenarda çıkıntı; telefonda düğme üst çubuğun başında (6.10).
  const ac = document.querySelector('.yan-ac'), logo = document.querySelector('header.top .brand');
  if (ac) {
    const a = ac.getBoundingClientRect(), l = logo.getBoundingClientRect();
    if (ekran === 'masa' ? ac.closest('header') || !l.width || l.left > 30 || a.left !== 0 || a.width > 32 || a.top < 80 : !ac.closest('header.top') || ac.previousElementSibling || a.left > 16) h.push('logo ile menü düğmesinin yeri yanlış');
  }
  if (acik) {
    scrollTo(0, document.documentElement.scrollHeight);
    const son = [...document.querySelectorAll('footer a')].pop(), b = son && son.getBoundingClientRect();
    if (b && b.height && b.bottom > d.getBoundingClientRect().top + 1) h.push('sayfa sonu alt çubuğun altında kalıyor');
  }
  return h;
};
module.exports = async ({ ac, git, tas, foto, sql }) => {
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
        hata.push(...await p.evaluate(tema, [ekran, rol, y]));
      } catch (e) { hata.push('açılmadı: ' + e.message.split('\n')[0]); }
      if (hata.length) kusur.push(ad + ' | ' + [...new Set(hata)].join(' | '));
    }
    await p.context().close();
  };
  // Yalnız okuyan denemeler: sekiz oturum (4 rol, 2 ekran) aynı anda gezer.
  await Promise.all([['masa'], ['tel', TEL]].flatMap(([e, vp]) => Object.entries(ROLLER).map(([rol, r]) => gez(e, vp, rol, r))));
  // mBot dersi (6.49): robot seçimi, kod sekmesi; tahta ve öğrenci sayfalarında hiçbir sayfa ekrandan taşmaz.
  const robot = async (vp, nolar) => {
    const p = await ac(1, null, vp); // ders sayfası girişle açılır (6.69)
    for (const no of nolar) for (const tur of ['tahta', 'ogrenci']) {
      const ad = `${tur}-mbot-${no}` + (vp ? '-tel' : ''); n++;
      try {
        await git(p, `${tur}-mbot-${no}.html`, 900);
        const bulgu = await p.evaluate(async () => {
          const bekle = ms => new Promise(k => setTimeout(k, ms)), h = [], sayfa = document.querySelectorAll('.slide, .sstep');
          for (let i = 0; i < sayfa.length; i++) {
            const e = document.querySelector('.slide.on .sl') || document.querySelector('.sstep.on');
            await bekle(30); daSigdir();
            if (!e.classList.contains('anl-kart') && innerWidth > 900) {
              if (e.scrollHeight > e.clientHeight + 3) h.push(`${i + 1}. sayfa aşağı taşıyor ${e.scrollHeight - e.clientHeight}`);
              if (e.scrollWidth > e.clientWidth + 3) h.push(`${i + 1}. sayfa yana taşıyor`);
              if (+getComputedStyle(e).getPropertyValue('--olcek') < 0.6) h.push(`${i + 1}. sayfada yazı çok küçüldü`);
            }
            const rk = e.querySelector('.rk');
            if (rk) for (const r of ['mbot', 'mbot2']) {
              e.querySelector(`button[data-rb="${r}"]`).click(); await bekle(10);
              const acik = [...rk.querySelectorAll('pre, .rk-resim')].filter(x => x.offsetParent);
              await Promise.all(acik.map(x => { const g = x.querySelector('img'); if (g) { g.loading = 'eager'; return g.decode().catch(() => h.push(`${i + 1}. sayfada ${r} blok görüntüsü açılmıyor`)); } }));
              if (!acik.length || acik.some(x => !x.closest('.rb-' + r))) h.push(`${i + 1}. sayfada ${r} kodu görünmüyor`);
            }
            document.getElementById('enext').click();
          }
          return h;
        });
        if (bulgu.length) kusur.push(ad + ' | ' + bulgu.join(' | '));
      } catch (e) { kusur.push(ad + ' | açılmadı: ' + e.message.split('\n')[0]); }
    }
    if (!vp) for (const [y, no] of [['mbot-13', 0], ['tahta-mbot-13', 5], ['ogrenci-mbot-9', 6], ['tahta-mbot-10', 4]]) { await git(p, `${y}.html${no ? '#' + no : ''}`, 900); await foto(p, 'robot-' + y); }
    await p.context().close();
  };
  await Promise.all([...[1, 2, 3, 4].map(k => robot(null, Array.from({ length: 6 }, (_, i) => i * 4 + k))), robot(TEL, [9, 17])]);
  // Ortak ders (6.49): başka derse kayıtlı öğrenci mBot dersini görür, öbür dersler kapalı kalır. mBlock atölyesi (6.53): proje dosyası iner.
  {
    const p = await ac(1, null); n += 4;
    const dene = async (ad, f) => { try { if (!await f()) kusur.push(ad); } catch (e) { kusur.push(ad + ' | ' + e.message.split('\n')[0]); } };
    await git(p, 'portfolyo.html', 2500); // öğrencinin dersi girişte saklanır
    await git(p, 'index.html', 2500);
    await foto(p, 'ortak-ders');
    await dene('öğrenci ana sayfada mBot dersini görmüyor', () => p.locator('.ccard[data-ders="mbot"]').isVisible());
    await git(p, 'ogrenci-mbot-3.html', 1500);
    await dene('öğrenciye mBot oturumu kapalı', async () => !await p.locator('#ders-kilit').count());
    await git(p, 'tahta-tasarim-1.html', 1500);
    await dene('öğrenciye başka ders açık kaldı', () => p.locator('#ders-kilit').count());
    await git(p, 'mblock.html?p=mbot2-15', 800);
    await dene('mBlock projesi inmiyor', () => p.evaluate(async () => { const a = document.getElementById('mb-indir'); return /mbot2-15\.mblock$/.test(a.href) && (await fetch(a.href)).ok; }));
    await p.context().close();
    // Öğretmen herkese açık dersi menüde, panelde ve Derslerim'de bulur; şubesi ve onayı olmasa da.
    const o = await ac(0, K + '03');
    for (const y of ['panel.html#ogretmen', 'dersplan.html']) {
      n++; await git(o, y, 1500); await o.waitForSelector('#ortak-dersler', { state: 'attached', timeout: 15000 }).catch(() => {});
      await dene('öğretmende herkese açık ders yok: ' + y, () => o.evaluate(() => !!document.querySelector('#ortak-dersler a[href="mbot.html"]') && !!document.querySelector('.yan-nav a[href$="mbot.html"]') && (!document.querySelector('.ad-duzen a[href="sinif.html"]') || !!document.querySelector('a[data-ortak]'))));
      await foto(o, 'ortak-' + y.replace(/\W+/g, '-'));
    }
    await o.context().close();
  }
  // Yarışma takvimi (6.37, 6.52): Root aranınca bulunur, Lise süzgeci liste getirir; öğrencide kalan yarışmalar düğmeyle açılır.
  for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
    const o = await ac(0, K + '08', vp), c = await ac(1, null, vp), bek = (ad, ok) => { n++; if (!ok) kusur.push(`yarışma-${ekran} | ${ad}`); };
    for (const x of [o, c]) x.on('pageerror', e => kusur.push(`yarışma-${ekran} | sayfa hatası: ${e.message}`));
    try {
      await git(o, 'yarisma-takvimi.html', 2000); const sonra = o.locator('#da-kurum-sor .btn[data-ks-kapat]'); if (await sonra.count()) await sonra.click(); // kurumu olmayana ilk girişte sorulan soru düğmeleri örter
      await o.click('[data-kip="hepsi"]'); await o.fill('[data-s="q"]', 'root'); await o.waitForTimeout(500);
      /* Bilişim, ücret ve kurum süzgeci (6.37): ilk açılışta yalnız bilişim; okullara özel olanlar gizli; ücretli düğmesi yalnız ücretlileri getirir */
      const kod = () => o.locator('.yr-kart').evaluateAll(l => l.map(a => YR_KATALOG.find(y => a.href.endsWith('k=' + y.kod)))), dg = (k, v) => o.click(`[data-cip="${k}"][data-v="${v}"]`), say = async (k, v) => +(await o.locator(`[data-cip="${k}"][data-v="${v}"] span`).innerText());
      bek('Root bulunmuyor', await o.locator('.yr-kart[href$="k=root"]').count()); console.log(`yarışma-${ekran} | root araması: ${await o.locator('#yt-govde').innerText()}`.replace(/\s+/g, ' ').slice(0, 300)); await foto(o, 'yarisma-root-' + ekran);
      await o.fill('[data-s="q"]', ''); await o.waitForTimeout(300);
      let y = await kod(); bek('ilk açılışta bilişim dışı yarışma var', y.length > 20 && y.every(x => x.bil)); bek('okullara özel yarışma gizlenmemiş', y.every(x => x.kk !== 'okul')); await foto(o, 'yarisma-bilisim-' + ekran); bek('süzgeç yana taşıyor', await tas(o) <= 1);
      const uc = await say('uc', 'ucretli'); await dg('uc', 'ucretli'); y = await kod(); bek('ücretli düğmesi yanlış', y.length === uc && uc > 5 && y.every(x => x.ucretli && !x.bedava)); await foto(o, 'yarisma-ucretli-' + ekran);
      await o.reload(); await o.waitForTimeout(1500); bek('ücretli süzgeci adreste kalmıyor', (await kod()).length === uc);
      await dg('uc', ''); await o.click('[data-a="okullar"]'); y = await kod(); bek('okullara özel liste yanlış', y.length > 3 && y.every(x => x.kk === 'okul')); await o.selectOption('[data-s="kurum"]', 'gizle');
      const alanN = await say('bil', ''); await dg('bil', ''); y = await kod(); bek('bütün alanlar açılmıyor', y.length === alanN && y.some(x => !x.bil)); await dg('bil', '1');
      await o.selectOption('[data-s="kademe"]', 'l'); await o.waitForTimeout(500);
      bek('Lise süzgeci boş', await o.locator('.yr-kart').count() > 20); await foto(o, 'yarisma-lise-' + ekran); console.log(`yarışma-${ekran} | lise: ${await o.locator('#yt-govde .note').first().innerText()}, sayfa boyu ${await o.evaluate(() => document.documentElement.scrollHeight)}`); bek('takvim yana taşıyor', await tas(o) <= 1);
      await o.click('[data-kip="ay"]'); await o.waitForTimeout(500); await foto(o, 'yarisma-ay-' + ekran); bek('ay görünümü yana taşıyor', await tas(o) <= 1);
      await git(o, 'yarisma-takvimi.html?k=root', 1500); await foto(o, 'yarisma-root-sayfa-' + ekran); bek('Root sayfası yana taşıyor', await tas(o) <= 1);
      await git(c, 'yarismalarim.html', 2500);
      if (await c.locator('#yc-sinif').count()) { await c.selectOption('#yc-sinif', '6'); await c.waitForTimeout(500); } // deneme öğrencisinin sınıfı yazılı değil
      await foto(c, 'yarisma-ogrenci-' + ekran);
      const kart = c.locator('.yc-b + .yc-kartlar .yc-kart'), once = await kart.count(), yakin = await c.locator('.yc-yakin summary').innerText();
      await c.click('[data-a="hepsi"]'); await c.waitForTimeout(500);
      const hepsi = await kart.count(); console.log(`yarışma-${ekran} | 6. sınıf öğrencisi: önce ${once}, düğmeden sonra ${hepsi}; ${yakin}`);
      bek('daha göster açmıyor', once === 12 && hepsi > once); bek('öğrenci sayfası yana taşıyor', await tas(c) <= 1);
    } catch (e) { bek('yarım kaldı: ' + e.message.replace(/\s+/g, ' ').slice(0, 900), false); }
    for (const x of [o, c]) await x.context().close();
  }
  // Öğretmen öğrencisiyle satranç oynar (6.44): biri masaüstünde, biri telefonda; üçüncü kişi yalnız "Oyunda" yazdığını görür.
  {
    const o = await ac(0, K + '03'), c = await ac(1, null, TEL), u = await ac(2, null), bek = (ok, ad) => { n++; if (!ok) kusur.push(ad); };
    for (const x of [o, c]) x.on('pageerror', e => kusur.push('satranç | sayfa hatası: ' + e.message));
    try {
      await git(u, 'satranc.html', 1500);
      const ucuncu = async (q, ad) => { await foto(q, ad); if (ad !== 'satranc-ogrenci-oyun') return;
        await u.waitForTimeout(3500); await foto(u, 'satranc-ucuncu'); bek(await tas(q) <= 1, 'satranç telefonda yana taşıyor');
        bek(await u.evaluate(() => { const l = [...document.querySelectorAll('.st-ark li')].find(x => /Çınar/.test(x.innerText)); return !!l && /Oyunda/.test(l.innerText) && !l.querySelector('button'); }), 'oyundaki öğrenci arkadaşına çağrılabilir görünüyor'); };
      await require('./satranc.js')({ ogt: o, ogr: c, ad: 'Çınar Deneme', git: (q, y) => git(q, y, 1800), olmali: bek, foto: ucuncu });
    } catch (e) { kusur.push('satranç yarım kaldı: ' + e.message.split('\n')[0]); }
    for (const x of [o, c, u]) await x.context().close();
  }
  // Sohbet grubu (6.55): kuran masaüstünde, davetli telefonda; üçüncü öğrenci grubu hiç görmez. Zümre başkanı denetim ekranından okur.
  {
    const bek = (ok, ad) => { n++; if (!ok) kusur.push(ad); }, [ku, da, di, o, z] = [await ac(1, null), await ac(2, null, TEL), await ac(3, null), await ac(0, K + '03'), await ac(0, K + '08')];
    await z.addInitScript(() => { if (origin === 'null') return; const r = JSON.parse(localStorage.getItem('da_rol')); localStorage.setItem('da_rol', JSON.stringify(Object.assign(r, { kod: 'zumre', ad: 'Zümre başkanı' }))); });
    for (const x of [ku, da, di, o, z]) x.on('pageerror', e => kusur.push('sohbet grubu | sayfa hatası: ' + e.message));
    try { await require('./sohbet-grup.js')({ kuran: ku, davetli: da, disarida: di, ogt: o, baskan: z, ad: 'İpek Örnek', git: (q, y) => git(q, y, 1800), olmali: bek, foto, tas }); }
    catch (e) { kusur.push('sohbet grubu yarım kaldı: ' + e.message.split('\n')[0]); }
    for (const x of [ku, da, di, o, z]) await x.context().close();
  }
  // Şube isteği (6.63): öğretmen masaüstünde, sonra telefonda; zümre başkanı yanıtlar, silinen şube arşivden döner.
  for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
    const bek = (ok, ad) => { n++; if (!ok) kusur.push(ad + ' (' + ekran + ')'); }, [o, z, c] = [await ac(0, K + '03', vp), await ac(0, K + '08', vp), await ac(1, null)];
    await z.addInitScript(() => { if (origin === 'null') return; const r = JSON.parse(localStorage.getItem('da_rol')); localStorage.setItem('da_rol', JSON.stringify(Object.assign(r, { kod: 'zumre', ad: 'Zümre başkanı' }))); });
    for (const x of [o, z, c]) x.on('pageerror', e => kusur.push('şube isteği | sayfa hatası: ' + e.message));
    try { await require('./sube-istek.js')({ ogt: o, baskan: z, ogr: c, baskanAd: 'Deneme Başkan', git: (q, y) => git(q, y, 2500), olmali: bek, foto, tas, ek: '-' + ekran }); }
    catch (e) { kusur.push('şube isteği yarım kaldı: ' + e.message.split('\n')[0]); }
    for (const x of [o, z, c]) await x.context().close();
    const [e] = await sql(`delete from sube_arsivi; delete from sube_istekleri; delete from subeler where ad in ('Deneme 3','Deneme 4'); update subeler set ogretmen_id='${K}03' where id='${K}a1'`); if (e) kusur.push('şube isteği temizlenemedi: ' + e);
  }
  // Öğrenci talepleri (6.54): kendi sayfasında; yalnız seçili kurumun öğrencileri, menüdeki sayı da öyle. Öğretmene ikinci kurum eklenir, en sonda çalışır.
  {
    const [e] = await sql(`set session_replication_role=replica;
      insert into kurumlar(ad) values('Deneme İkinci Kurum');
      insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}03',id,'ogretmen' from kurumlar where ad='Deneme İkinci Kurum';
      insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a2',(select id from dersler where kod='robotik'),'${K}03','Deneme 2',(select id from kurumlar where ad='Deneme İkinci Kurum'),'DENE02';
      insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}c1','${K}a2','Ö01','Öteki Kurumlu','2001');
      insert into ornek_izinleri(ogrenci_id,oturum_id) select x::uuid,(select id from oturumlar where kod='robotik-6') from unnest(array['${K}b3','${K}c1']) x;
      insert into ogrenci_projeleri(id,ogrenci_id,sube_id,baslik,tur) values('${K}d1','${K}b1','${K}a1','Uzay oyunu','sb3');
      insert into proje_ortaklari(proje_id,ogrenci_id,sube_id) values('${K}d1','${K}b2','${K}a1')`);
    if (e) kusur.push('talep verisi kurulamadı: ' + e);
    const ids = JSON.parse((await sql(`select json_object_agg(sinif_kodu,kurum_id) from subeler where ogretmen_id='${K}03'`))[1]);
    for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
      const p = await ac(0, K + '03', vp), bek = (ad, ok) => { n++; if (!ok) kusur.push(`talepler-${ekran} | ${ad}`); };
      p.on('pageerror', x => kusur.push('talepler-' + ekran + ' | sayfa hatası: ' + x.message));
      const say = id => p.evaluate(i => { const e = document.querySelector('#' + i + ' .yan-say'); return !e ? 'yok' : e.hidden ? '' : e.textContent; }, id);
      const sec = async (id, y) => { await git(p, y, 1500); await p.evaluate(i => daKurumYaz(DA.profil.id, i), id); await git(p, y, 2500); return p.evaluate(() => document.querySelector('main').innerText); };
      const son = ekran === 'tel' ? 0 : 1; // masaüstünde onaylanan proje telefonda bekleyenlerden düşer
      let y = await sec(ids.DENE02, 'talepler.html');
      bek('ikinci kurumda yalnız kendi öğrencisi', /Öteki Kurumlu/.test(y) && !/Çınar|Işık/.test(y) && await say('yan-talep') === '1');
      y = await sec('', 'talepler.html');
      bek('kurum seçilmeyince hepsi', /Öteki Kurumlu/.test(y) && /Işık/.test(y) && await say('yan-talep') === String(2 + son));
      y = await sec(ids.DENE01, 'talepler.html');
      bek('birinci kurumda yalnız kendi öğrencileri', /Işık/.test(y) && !/Öteki/.test(y) && await say('yan-talep') === String(1 + son));
      bek('talep, mesaj sayısına karışmıyor', await say('yan-msj') === '');
      if (son) await p.click('.yan-ac');
      await p.waitForTimeout(400); await foto(p, 'talepler-' + ekran);
      bek('yana taşma', await tas(p) <= 1);
      if (son) {
        await p.click('#ortak-istek [data-izin="1"]'); await p.waitForTimeout(1500);
        bek('onaylanınca sayı düşüyor', await say('yan-talep') === '1' && (await sql(`select durum from proje_ortaklari where proje_id='${K}d1'`))[1] === 'onayli');
      }
      await git(p, 'index.html', 2500); await foto(p, 'talepler-ana-' + ekran);
      bek('ana sayfadaki simgede sayı', await p.evaluate(() => document.querySelector('[data-yan-say="yan-talep"]').textContent) === '1');
      await git(p, 'mesajlar.html', 2500);
      bek('mesajlarda talep kutusu kalmadı', !/indirme istekleri|Arkadaşla yapılan projeler/.test(await p.evaluate(() => document.querySelector('main').innerText)));
      await foto(p, 'talepler-mesajlar-' + ekran);
      await p.context().close();
    }
  }
  // Dikkat edilecekler (6.1): öğretmende yalnız seçili kurumun şubeleri, zümre başkanında hepsi. Yukarıdaki iki kurumlu öğretmenle; üçüncü kurumun şubesi yoktur.
  {
    const eskit = `insert into sistem(anahtar,deger) values('katalog_surumu','eski') on conflict (anahtar) do update set deger='eski'`;
    const [e] = await sql(`set session_replication_role=replica;
      insert into kurumlar(ad) values('Deneme Boş Kurum');
      insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}03',id,'ogretmen' from kurumlar where ad='Deneme Boş Kurum';
      insert into yoklamalar(sube_id,tarih) select s::uuid,current_date-g from unnest(array['${K}a1','${K}a2']) s, unnest(array[2,9]) g;
      insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select id,(case when sube_id='${K}a1' then '${K}b2' else '${K}c1' end)::uuid,'yok' from yoklamalar where sube_id in ('${K}a1','${K}a2')`);
    if (e) kusur.push('uyarı verisi kurulamadı: ' + e);
    const ids = JSON.parse((await sql(`select json_object_agg(ad,id) from kurumlar`))[1]);
    const oku = p => p.evaluate(() => { const u = document.getElementById('uyarilar'); return { y: u ? u.textContent : '', n: u ? +u.dataset.n : 0, ust: document.querySelector('.pbas').innerText }; });
    for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
      const p = await ac(0, K + '03', vp), bek = (ad, ok, u) => { n++; if (!ok) kusur.push(`uyarılar-${ekran} | ${ad} | ${JSON.stringify(u)}`); };
      p.on('pageerror', x => kusur.push('uyarılar-' + ekran + ' | sayfa hatası: ' + x.message));
      await git(p, 'panel.html', 2500);
      // Gerçek seçiciyle: öğretmenin sol menüde kurum değiştirmesi
      const sec = async id => {
        await Promise.all([p.waitForNavigation(), p.evaluate(i => { const s = document.getElementById('yan-kurum'); s.value = i; s.dispatchEvent(new Event('change', { bubbles: true })); }, id)]);
        await p.waitForSelector('.pbas', { timeout: 15000 }); await p.waitForTimeout(800);
        return oku(p);
      };
      const bir = await sec(ids['Deneme Bilgi Evi']);
      bek('birinci kurumda yalnız kendi şubesi', /Deneme 1/.test(bir.y) && !/Deneme 2/.test(bir.y), bir); await foto(p, 'uyari-birinci-' + ekran);
      const iki = await sec(ids['Deneme İkinci Kurum']);
      bek('ikinci kurumda yalnız kendi şubesi', /Deneme 2/.test(iki.y) && !/Deneme 1/.test(iki.y), iki); await foto(p, 'uyari-ikinci-' + ekran);
      const bos = await sec(ids['Deneme Boş Kurum']);
      bek('şubesiz kurumda uyarı yok', !bos.n && /Bu kurumda uyarı yok/.test(bos.ust), bos); await foto(p, 'uyari-bos-' + ekran);
      const hepsi = await sec('');
      bek('tüm kurumlarda hepsi', /Deneme 1/.test(hepsi.y) && /Deneme 2/.test(hepsi.y) && hepsi.n === bir.n + iki.n, hepsi); await foto(p, 'uyari-hepsi-' + ekran);
      bek('yana taşma', await tas(p) <= 1);
      await p.context().close();
    }
    // Birden çok rolü olan kişi: site geneli uyarı öğretmen rolünde çıkmaz, yönetim rolünde çıkar; yönetim rolünde kurum süzmesi yoktur.
    for (const rol of ['ogretmen', 'zumre']) {
      await sql(eskit); n++;
      const p = await ac(0, K + '08');
      await p.addInitScript(([k, r]) => { if (origin === 'null') return; localStorage.setItem('da_rol', JSON.stringify({ kisi: k, kod: r, ad: r })); }, [K + '08', rol]);
      await git(p, 'panel.html', 2500); await p.waitForSelector('.pbas', { timeout: 20000 });
      const u = await oku(p), site = /Ders kataloğu/.test(u.y), iki = /Deneme 1/.test(u.y) && /Deneme 2/.test(u.y);
      if (rol === 'zumre' ? !(site && iki) : site) kusur.push(`uyarılar-başkan-${rol} | ${JSON.stringify(u)}`);
      await p.context().close();
    }
  }
  // Görev Sahası (6.56): motor, bloktan programa çeviri, örnekler, 10 deneme, maç, yavaş bilgisayar
  try { require('child_process').execFileSync('node', [require('path').join(__dirname, 'saha.js')], { stdio: 'pipe' }); n++; } catch (e) { kusur.push('saha motoru | ' + String(e.stdout || e.message).slice(0, 600)); }
  for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
    const p = await ac(0, null, vp), bek = (ad, ok, ek) => { n++; if (!ok) kusur.push(`saha-${ekran} | ${ad}` + (ek === undefined ? '' : ' ' + JSON.stringify(ek))); };
    p.on('pageerror', x => kusur.push('saha-' + ekran + ' | sayfa hatası: ' + x.message));
    const D = () => p.evaluate(() => daSahaDurum()), bitsin = () => p.waitForFunction(() => !daSahaDurum().calisiyor, null, { timeout: 60000 });
    try {
      await git(p, 'gorev-sahasi.html', 1500); await foto(p, 'saha-bas-' + ekran);
      await p.selectOption('[data-a="hiz"]', '4'); await p.click('[data-is="calistir"]'); await p.waitForTimeout(500); await foto(p, 'saha-giderken-' + ekran); await bitsin();
      bek('ilk program kökü uzatır', (await D()).puan.gorev.kok.p === 20, (await D()).puan.gorev.kok);
      for (const [kod, en] of [['karinca', 40], ['tohum', 40]]) {
        await p.click(`[data-grv="${kod}"]`); await p.click(`[data-orn="${kod}"]`); await p.click('[data-is="calistir"]'); await p.waitForTimeout(200); await bitsin();
        bek(kod + ' örneği tam puan', (await D()).puan.gorev[kod].p === en, (await D()).puan.gorev[kod]);
      }
      bek('üç görev bir arada', (await D()).puan.gorevTop === 120, (await D()).puan.gorevTop); await foto(p, 'saha-uc-' + ekran);
      await p.click('[data-is="onkez"]'); await p.waitForTimeout(500); bek('10 deneme tablosu', /10 deneme/.test(await p.innerText('.sa-sonuc')) && /10 \/ 10/.test(await p.innerText('.sa-sonuc')), await p.innerText('.sa-sonuc').catch(() => 'yok'));
      const c = await p.evaluate(() => { // her blok programa çevriliyor mu
        const s = v => ({ shadow: { type: 'sh_sayi', fields: { S: v } } }), b = (type, inputs, fields) => ({ block: { type, inputs, fields } }), k = { G: b('sh_birak') };
        const l = [['sh_ileri', { CM: s(5) }, { Y: '-1' }], ['sh_don', { D: s(90) }], ['sh_yonel', { D: s(0) }], ['sh_hiz', { V: b('sh_islem', { A: s(2), B: s(9) }, { O: '*' }) }], ['sh_kol', {}, { Y: 'yukari' }], ['sh_birak'], ['sh_cizgiye'], ['sh_izle', { CM: s(4) }], ['sh_mesafeye', { CM: s(9) }], ['sh_bekle', { S: s(1) }],
          ['sh_tekrar', { N: s(2), ...k }], ['sh_eger', { K: b('sh_siyah'), ...k }], ['sh_egerd', { K: b('sh_kars', { A: b('sh_mesafe'), B: b('sh_isik') }, { O: '>' }), ...k, D: b('sh_dur') }], ['sh_surece', { K: b('sh_ikisi', { A: b('sh_yuklu'), B: b('sh_degil', { A: b('sh_siyah') }) }, { O: 'veya' }), ...k }], ['sh_ileri', { CM: b('sh_yon') }]];
        let son; for (const [type, inputs, fields] of l.reverse()) son = { type, inputs, fields, next: son && { block: son } };
        Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'sh_basla', next: { block: son } }] } }, Blockly.getMainWorkspace());
        return JSON.stringify(daSahaDurum().program, (a, v) => a === 'id' ? undefined : v);
      });
      bek('blokların çevirisi', c === '[{"t":"ileri","cm":{"o":"*","a":-1,"b":5}},{"t":"don","d":{"o":"*","a":1,"b":90}},{"t":"yonel","d":0},{"t":"hiz","v":{"o":"*","a":2,"b":9}},{"t":"kol","y":"yukari"},{"t":"birak"},{"t":"cizgiye"},{"t":"izle","cm":4},{"t":"mesafeye","cm":9},{"t":"bekle","sn":1},{"t":"tekrar","n":2,"g":[{"t":"birak"}]},{"t":"eger","k":{"o":"siyah"},"g":[{"t":"birak"}],"d":[]},{"t":"eger","k":{"o":">","a":{"o":"mesafe"},"b":{"o":"isik"}},"g":[{"t":"birak"}],"d":[{"t":"dur"}]},{"t":"surece","k":{"o":"veya","a":{"o":"yuklu"},"b":{"o":"degil","a":{"o":"siyah"}}},"g":[{"t":"birak"}]},{"t":"ileri","cm":{"o":"*","a":1,"b":{"o":"yon"}}}]', c);
      await p.click('[data-mod="mac"]'); await p.click('[data-prog="0"]'); await p.click('[data-is="macbasla"]'); await p.click('[data-is="calistir"]');
      const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
      const h = await p.evaluate(() => new Promise(k => { const t0 = performance.now(), s0 = daSahaDurum().t; let f = 0; const g = () => { f++; const t = performance.now() - t0; if (t < 2500) requestAnimationFrame(g); else k({ kare: Math.round(f / t * 1000), oran: +((daSahaDurum().t - s0) / t * 1000).toFixed(2) }); }; g(); }));
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); console.log(`Görev Sahası ${ekran}, 6 kat yavaş işlemci:`, JSON.stringify(h));
      bek('yavaş bilgisayarda akıcı', h.kare >= 10 && h.oran > 0.85, h);
      await bitsin(); await foto(p, 'saha-mac-' + ekran); await p.click('[data-is="macbitir"]'); await p.waitForTimeout(300);
      bek('maç sonucu ve kaydı', /Maç sonucu: 110 puan/.test(await p.innerText('#sa-alt')) && await p.locator('.sa-gecmis tbody tr').count() === 1, await p.innerText('#sa-alt').then(t => t.slice(0, 200)));
      await foto(p, 'saha-macsonu-' + ekran);
      await p.goto('about:blank'); await git(p, 'gorev-sahasi.html#duzen=kok_60_50_0~tas_80_22_-90', 1200); await p.click('[data-mod="duzen"]');
      bek('paylaşılan düzen açılıyor', await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('da_saha')); return d.duzen.kok.x === 60 && d.duzen.kok.yon === 0 && d.mac.length === 1; })); await foto(p, 'saha-duzen-' + ekran);
      bek('yana taşma', await tas(p) <= 1);
    } catch (e) { kusur.push('saha-' + ekran + ' | ' + e.message.split('\n')[0]); }
    await p.context().close();
  }
  // Yağmur Ormanı (6.59): motor ve dil, bütün blokların Python'a çevrilip geri okunması, dersler, yapay zekâ, maç, rehber; iki ekran aynı anda
  try { require('child_process').execFileSync('node', [require('path').join(__dirname, 'orman.js')], { stdio: 'pipe' }); n++; } catch (e) { kusur.push('orman motoru | ' + String(e.stdout || e.message).slice(0, 600)); }
  await Promise.all([['masa'], ['tel', TEL]].map(async ([ekran, vp]) => {
    const p = await ac(0, null, vp), bek = (ad, ok, ek) => { n++; if (!ok) kusur.push(`orman-${ekran} | ${ad}` + (ek === undefined ? '' : ' ' + JSON.stringify(ek))); };
    p.on('pageerror', x => kusur.push('orman-' + ekran + ' | sayfa hatası: ' + x.message));
    const D = () => p.evaluate(() => daOrmanDurum()), tamam = k => p.waitForFunction(k => daOrmanDurum().ok.includes(k), k, { timeout: 45000 }).then(() => true, () => false);
    const ders = async k => { await p.click('[data-is="durdur"]', { timeout: 300 }).catch(() => {}); if (!await p.locator(`[data-ornek="${k}"]`).count()) await p.click(`[data-ders="${k}"]`); await p.click(`[data-ornek="${k}"]`); await p.click('[data-is="calistir"]'); };
    try {
      await git(p, 'yagmur-ormani.html', 1500); await foto(p, 'orman-bas-' + ekran);
      await p.click('[data-is="calistir"]'); bek('ders: sıra', await tamam('sira'), await D());
      for (const k of ['dongu', 'kosul']) { await ders(k); bek('ders: ' + k, await tamam(k), await p.innerText('#or-haber')); }
      await ders('degisken'); await p.waitForFunction(() => /kapısı sana bakıyor/.test(document.getElementById('or-opnot').textContent), null, { timeout: 15000 });
      // Atıştan sonra saat değil oyunun kendi süresi beklenir: yavaş makinede oyun geride kalınca atış "fırlatıcı kuruluyor" diye boşa gidiyordu. Üç kaynak tepeye çıkana kadar, en çok 8 atış
      const tepe = () => p.evaluate(() => +(/tepede (\d+)/.exec(JSON.stringify(daOrmanDurum().puan)) || [0, 0])[1]);
      for (let i = 0; i < 8 && await tepe() < 3; i++) { const t = (await D()).t; await p.click('[data-is="firlat"]'); await p.waitForFunction(t => daOrmanDurum().t > t + 1.5, t, { timeout: 15000 }).catch(() => {}); }
      bek('ders: değişken (elle atış, programla asansör)', await tamam('degisken'), await D()); await foto(p, 'orman-agac-' + ekran);
      await p.click('[data-is="durdur"]'); await p.click('[data-sek="zeka"]'); await p.click('[data-is="zkart"]');
      for (let i = 0; i < 24; i++) await p.click(`[data-et="${i}:${await p.evaluate(i => { const c = document.querySelectorAll('.or-c svg')[i]; return c.querySelectorAll('circle[r="2"]').length >= 5 ? 'ist' : 'yer'; }, i)}"]`);
      await p.click('[data-is="zegit"]'); const y = +(await p.innerText('.or-buyuk')).match(/\d+/)[0]; bek('eğitilen model renkten iyi', y >= 80, y); bek('yapay zekâ yana taşma', await tas(p) <= 1); await foto(p, 'orman-zeka-' + ekran);
      await p.click('[data-is="zgorev"]'); await ders('ai'); bek('ders: yapay zekâ', await tamam('ai'), await p.innerText('#or-haber')); await p.click('[data-is="durdur"]');
      const c = await p.evaluate(() => { // her blok Python'a dönüyor, dil onu geri okuyor mu
        const s = v => ({ shadow: { type: 'om_sayi', fields: { S: v } } }), b = (type, inputs, fields) => ({ block: { type, inputs, fields } }), G = b('om_bip'), K = b('om_rk', {}, { R: 'GREEN' });
        const l = [['om_git', { N: s(2), V: s(50) }], ['om_gitsn', { N: s(1), V: s(50) }, { Y: '-1' }], ['om_don', { N: s(90), V: s(40) }], ['om_tank', { L: s(50), N: s(-50) }], ['om_tdur'], ['om_kol', { N: s(90), V: s(50) }], ['om_kolk', { N: s(-90), V: s(50) }], ['om_asn', { N: b('om_var', {}, { A: 'hiz' }), V: s(60) }], ['om_kapi', { N: s(90), V: s(50) }], ['om_isik', {}, { R: 'RED' }], ['om_bip'], ['om_bekle', { N: s(0.5) }],
          ['om_bkadar', { K }], ['om_tekrar', { N: s(2), G: b('om_tekrar', { N: s(3), G }) }], ['om_hep', { G: b('om_kir') }], ['om_surece', { K: b('om_degil', { A: b('om_ai', {}, { S: 'bos' }) }), G }], ['om_eger', { K, G }], ['om_egerd', { K: b('om_ikisi', { A: K, B: b('om_kars', { A: s(1), B: b('om_islem', { A: s(4), B: s(2) }, { O: '/' }) }, { O: '<' }) }, { O: 'or' }), G, D: G }], ['om_ata', { N: s(3) }, { A: 'puan' }], ['om_art', { N: s(1) }, { A: 'puan' }], ['om_yaz', { N: b('om_metin', {}, { S: 'tırnak " ve \\' }) }]];
        const tur = Object.keys(Blockly.Blocks).filter(t => /^om_/.test(t)), gor = JSON.stringify(l) + 'om_basla om_sayi'; let son; for (const [type, inputs, fields] of l.reverse()) son = { type, inputs, fields, next: son && { block: son } };
        Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'om_basla', next: { block: son } }] } }, Blockly.getMainWorkspace());
        const kod = daOrmanDurum().kod; try { return { eksik: tur.filter(t => !gor.includes(t)), satir: kod.split('\n').length, ayni: daOrmanDil.yaz(daOrmanDil.coz(kod)) === kod, kod }; } catch (e) { return { hata: e.message, satir: e.satir, kod }; }
      });
      bek('blokların Python karşılığı', c.ayni && !c.eksik.length && c.satir > 30, c);
      for (const g of ['simge', 'metin', 'kelime']) { await p.click(`[data-gor="${g}"]`); await p.waitForTimeout(150); bek(g + ' görünümü taşmıyor', await tas(p) <= 1); }
      await p.click('[data-is="yenimetin"]'); await p.fill('#or-metin', 'taban.uc(5)'); await p.click('[data-is="calistir"]'); bek('metinde hata satırı', /1\. satır/.test(await p.innerText('#or-hata')), await p.innerText('#or-hata'));
      await p.click('[data-sek="mac"]'); bek('kartsız maç başlamaz', await p.isDisabled('[data-is="macbasla"]')); await p.click('[data-is="kartoto"]'); await foto(p, 'orman-hazirlik-' + ekran); await p.click('[data-rol="surucu"]'); await p.click('[data-is="macbasla"]');
      await p.waitForFunction(() => daOrmanDurum().mac === 'on'); const x0 = (await D()).robot; await p.keyboard.down('s'); await p.keyboard.down('ArrowDown'); await p.waitForTimeout(700); await p.keyboard.up('s'); await p.keyboard.up('ArrowDown'); const x1 = (await D()).robot; bek('klavyeyle sürüş', Math.hypot(x1.x - x0.x, x1.y - x0.y) > 1, [x0, x1]);
      const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
      const olc = () => p.evaluate(() => new Promise(k => { const t0 = performance.now(), s0 = daOrmanDurum().t; let f = 0; const g = () => { f++; const t = performance.now() - t0; if (t < 2500) requestAnimationFrame(g); else k({ kare: Math.round(f / t * 1000), oran: +((daOrmanDurum().t - s0) / t * 1000).toFixed(2) }); }; g(); }));
      let h = await olc(); if (h.oran <= 0.85) { await p.waitForTimeout(1500); const h2 = await olc(); if (h2.oran > h.oran) h = h2; } // iki ekran aynı makinede ölçülür; anlık yük bir ölçümü bozabilir, ikisi de yavaşsa gerçekten yavaştır
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); console.log(`Yağmur Ormanı ${ekran}, 6 kat yavaş işlemci:`, JSON.stringify(h)); bek('yavaş bilgisayarda süre doğru akıyor', h.oran > 0.85, h);
      await p.waitForTimeout(6000); await foto(p, 'orman-mac-' + ekran); await p.click('[data-is="macbitir"]'); bek('maç kaydı', /Maç bitti: \d+ puan/.test(await p.innerText('#or-alt')) && await p.evaluate(() => JSON.parse(localStorage.getItem('da_orman')).mac.length === 1)); await foto(p, 'orman-macsonu-' + ekran);
      await p.click('[data-sek="rehber"]'); for (const r of await p.$$eval('[data-r]', l => l.map(x => x.dataset.r))) { await p.click(`[data-r="${r}"]`); bek('rehber ' + r, await tas(p) <= 1 && !/undefined|NaN/.test(await p.innerText('#or-rehber'))); }
      await p.click('[data-r="juri"]'); await p.click('[data-j="basla"]'); await p.waitForTimeout(1300); bek('jüri sayacı', /^1:5\d$/.test(await p.innerText('#orj-s')), await p.innerText('#orj-s'));
    } catch (e) { kusur.push('orman-' + ekran + ' | ' + e.message.split('\n')[0]); }
    await p.context().close();
  }));
  // Kod Tuvali (6.62): motor Node'da, 12 proje ve bütün bloklar ekranda
  try { require('child_process').execFileSync('node', [require('path').join(__dirname, 'tuval.js')], { stdio: 'pipe' }); n++; } catch (e) { kusur.push('tuval motoru | ' + String(e.stdout || e.message).slice(0, 600)); }
  for (const x of await Promise.all([['masa'], ['tel', TEL]].map(([e, vp]) => require('./tuval-ekran.js')({ ac, git, tas, foto }, e, vp, kusur)))) n += x;
  // Sıfırdan Turnuvaya (6.60): 17 adım, sorular, araçlar; sanal sahada 14 dersin hepsi çözümle biter
  await Promise.all([['masa'], ['tel', TEL]].map(async ([ekran, vp]) => {
    const p = await ac(0, null, vp), bek = (ad, ok, ek) => { n++; if (!ok) kusur.push(`turnuva-${ekran} | ${ad}` + (ek === undefined ? '' : ' ' + JSON.stringify(ek))); };
    p.on('pageerror', x => kusur.push('turnuva-' + ekran + ' | sayfa hatası: ' + x.message));
    try {
      await git(p, 'gorev-sahasi.html?ders=1', 1200); await foto(p, 'ders-bas-' + ekran);
      const dersler = await p.evaluate(() => daSahaDers.DERS.map(d => d.kod));
      for (let i = 0; i < dersler.length; i++) {
        await p.click(`.sa-dno [data-ders="${i}"]`); await p.selectOption('[data-a="hiz"]', '4');
        if (i === 1) { await p.click('[data-is="calistir"]'); await p.waitForFunction(() => daSahaDurum().ders.sonuc, null, { timeout: 40000 }); bek('eksik program dersi bitirmez', !(await p.evaluate(() => daSahaDurum().ders.sonuc.tamam))); await foto(p, 'ders-olmadi-' + ekran); }
        for (let j = 0; j < 4 && await p.locator('[data-is="dipucu"]').count(); j++) await p.click('[data-is="dipucu"]');
        if (await p.locator('[data-is="dcoz"]').count()) await p.click('[data-is="dcoz"]');
        await p.click('[data-is="calistir"]'); await p.waitForFunction(() => daSahaDurum().ders.sonuc, null, { timeout: 60000 });
        let r = await p.evaluate(() => daSahaDurum().ders); if (!r.sonuc.tamam) { await p.click('[data-is="calistir"]'); await p.waitForTimeout(400); await p.waitForFunction(() => daSahaDurum().ders.sonuc, null, { timeout: 60000 }); r = await p.evaluate(() => daSahaDurum().ders); } /* sapma rastgeledir: iki dersin çözümü yüzde 97 ile 99 tutar (400 denemede ölçüldü), olmazsa bir kez daha denenir */ bek('ders ' + dersler[i], r.no === i + 1 && r.sonuc.tamam, r);
        if (i === 6 || i === 12) await foto(p, 'ders-' + (i + 1) + '-' + ekran); bek('ders ' + dersler[i] + ' yana taşma', await tas(p) <= 1);
      }
      await p.click('[data-mod="calisma"]'); bek('derslerden çalışmaya dönüş', await p.evaluate(() => daSahaDurum().mod === 'calisma' && daSahaDurum().program.length > 0 && !document.querySelector('.sa-dk')) && await p.isVisible('#sa-cikis'));
      await git(p, 'sifirdan-turnuvaya.html', 900); await foto(p, 'turnuva-' + ekran); bek('17 adım', await p.locator('.ty-kart').count() === 17);
      const adimlar = await p.evaluate(() => TY_ADIM.map(a => [a.kod, a.ad, a.soru.map(q => q[2])]));
      for (const [kod, ad, dogru] of adimlar) {
        await p.evaluate(k => { location.hash = 'adim=' + k; }, kod); await p.waitForTimeout(120); bek(kod + ' başlığı', await p.innerText('.ty-metin h1') === ad);
        if (kod === 'nedir') { await p.click(`[data-soru="0"][data-c="${(dogru[0] + 1) % 3}"]`); bek('yanlış cevap bitirmez', /Olmadı/.test(await p.innerText('.ty-sorular'))); }
        for (let i = 0; i < dogru.length; i++) await p.click(`[data-soru="${i}"][data-c="${dogru[i]}"]`);
        bek(kod + ' biter', /Bu adım bitti/.test(await p.innerText('#ty-durum')), await p.innerText('#ty-durum'));
        if (kod === 'strateji') { await p.check('[data-pk="5_1"]'); await p.selectOption('[data-pk="6_0"]', '4'); await p.selectOption('[data-ck="6"]', '2'); bek('puan hesabı', /Görev 60 \+ jeton 50 \+ denetim 20 = 130 puan/.test(await p.innerText('.ty-ozet')) && /2\. çıkış/.test(await p.innerText('.ty-ozet')), await p.innerText('.ty-ozet')); }
        if (kod === 'juri') { await p.click('[data-j="basla"]'); await p.waitForTimeout(1300); bek('jüri sayacı', /1:5[89]/.test(await p.innerText('.ty-saat')), await p.innerText('.ty-saat')); await p.click('[data-kart]'); }
        if (kod === 'proje') { await p.fill('[data-d="sorun"]', 'Deneme <b>sorunu</b>'); await p.evaluate(() => { window.print = () => {}; }); await p.click('[data-yaz]'); await p.emulateMedia({ media: 'print' });
          bek('defterin baskısı', await p.isVisible('#ty-kagit') && !await p.isVisible('#ty') && /Deneme <b>sorunu/.test(await p.innerText('#ty-kagit'))); await p.emulateMedia({ media: 'screen' }); await p.evaluate(() => dispatchEvent(new Event('afterprint'))); bek('baskıdan sonra sayfa', await p.isVisible('#ty') && !await p.isVisible('#ty-kagit')); }
        await foto(p, 'turnuva-' + kod + '-' + ekran); bek(kod + ' yana taşma', await tas(p) <= 1, await tas(p));
      }
      for (const y of ['plan', 'sozluk', 'kaynak']) { await p.evaluate(k => { location.hash = k; }, y); await p.waitForTimeout(150); await foto(p, 'turnuva-' + y + '-' + ekran); bek(y + ' yana taşma', await tas(p) <= 1); }
      await p.reload(); await p.evaluate(() => { location.hash = 'adimlar'; }); await p.waitForTimeout(300); bek('bütün yol bitti', /17 \/ 17/.test(await p.innerText('.ty-ilerle')), await p.innerText('.ty-ilerle'));
      bek('defter saklandı', await p.evaluate(() => daTurnuvaDurum().S.defter.sorun === 'Deneme <b>sorunu</b>'));
    } catch (e) { kusur.push('turnuva-' + ekran + ' | ' + e.message.split('\n')[0]); }
    await p.context().close();
  }));
  console.log(`\n${n} ekran açıldı, ${kusur.length} tanesinde kusur var.`);
  kusur.forEach(k => console.log('KALDI ' + k));
  if (kusur.length) process.exitCode = 1;
};
