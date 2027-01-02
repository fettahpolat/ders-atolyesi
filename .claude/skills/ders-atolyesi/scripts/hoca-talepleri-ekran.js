// Tahta sunumunun içindeki araçlar, sondaki "Sıra sende", ✕, öğretmende kalkan Öğrenci köşesi, ana sayfa düğmesi ve arama (MIMARI 6.94).
//   SURE=240000 node tarayici.js hoca-talepleri-ekran.js
const K = '00000000-0000-4000-8000-0000000000', TAH = { width: 1366, height: 768 }, BUY = { width: 1920, height: 1080 }, TEL = { width: 390, height: 844 }, path = require('path'), R = process.env.CIKTI || '/tmp/da-deneme/resim';
module.exports = async ({ ac, git, t, m, tas, sql }) => {
  let kusur = 0; const T = (ad, ok, ek) => { if (!ok) kusur++; console.log(ok ? '  geçti' : '  KUSUR', ad, ok ? '' : '→ ' + String(typeof ek === 'object' ? JSON.stringify(ek) : ek === undefined ? '' : ek).slice(0, 500)); };
  const gor = (p, ad) => p.screenshot({ path: path.join(R, 'hoca-' + ad + '.png') }), sayfa = async (p, n) => { await p.evaluate(x => { location.hash = '#' + x; }, n); await t(p, 400); };
  const son = async p => { const n = await p.locator('.slide').count(); await sayfa(p, n); return n; }, adr = p => p.url().split('/').pop();
  /* Başkan her dersi açan kurumda, 09 yalnız Çocuk Üniversitesi'nde: üye olmadığı kurumun dersi kilitlidir (6.38) */
  const uye = await sql(`insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}08'::uuid,id,'ogretmen' from kurumlar where ad='Deneme Bilgi Evi' union all select '${K}09'::uuid,id,'ogretmen' from kurumlar where tur='cocuk_universitesi' on conflict do nothing`); if (uye[0]) T('kurum üyeliği', false, uye[0]);
  const bolum = (ad, is) => is().catch(e => T(ad + ' yarıda kaldı', false, e.message));
  await Promise.all([bolum('sunum', async () => { const p = await ac(0, K + '08', TAH); p.on('pageerror', e => T('sayfa hatası', false, e.message));

  // Oturum sayfası: köşe öğretmende yok; robotikte dosya indirmeleri için durur
  await git(p, 'dijital-14.html', 2500); T('öğretmende Öğrenci köşesi yok', !await p.isVisible('.spanel')); T('ana sayfa düğmesi var', await p.isVisible('.pnc-ev')); await gor(p, '1-oturum');
  await git(p, 'robotik-14.html', 2000); T('robotikte köşe duruyor', await p.isVisible('.spanel'));

  // Tahta: araç penceresi, kapatıp açınca kaldığı yerden
  await git(p, 'dijital-14.html', 1500); await p.click('.shead a.primary'); await p.waitForURL(/tahta-dijital-14/); await t(p, 2000); await sayfa(p, 7); await gor(p, '2-gorev');
  T('görevde araç düğmesi', /Hikâye Makinesi/.test(await m(p, '.slide.on .pendug')), await m(p, '.slide.on')); await p.click('.slide.on .pendug');
  const pen = () => p.frameLocator('.tpen:not([hidden]) iframe'); await pen().locator('main').waitFor({ timeout: 15000 }); await t(p, 1500); await gor(p, '3-makine');
  T('pencere menüsüz açıldı, sayfa çevrilmedi', !await pen().locator('header.top').isVisible() && /^7 \//.test(await m(p, '#cnt')), await m(p, '#cnt'));
  await pen().locator('body').evaluate(() => { window.__iz = 'durdu'; }); await p.keyboard.press('ArrowRight'); await p.click('.tpen:not([hidden]) .tpen-x'); T('✕ kapattı', !await p.locator('.tpen:visible').count() && /^7 \//.test(await m(p, '#cnt')));
  await sayfa(p, 8); await p.click('.slide.on .pendug'); await t(p, 500); T('yeniden açınca kaldığı yerden', await pen().locator('body').evaluate(() => window.__iz) === 'durdu');
  await p.keyboard.press('Escape'); await t(p, 300); T('Esc kapattı', !await p.locator('.tpen:visible').count());

  // Tartışma, ek etkinlik
  const yer = await p.evaluate(() => [...document.querySelectorAll('.slide .sl')].map(e => e.className.replace('sl sl-', ''))); T('sıra: tartışma, ek etkinlik, günlük, son', yer.slice(-4).join() === 'tartis,ek,gunluk,son', yer);
  const tn = yer.indexOf('tartis') + 1; await sayfa(p, tn); T('tartışma soruları ve kura', /üzülür mü/.test(await m(p, '.slide.on')) && await p.isVisible('.slide.on .ksor'), await m(p, '.slide.on')); await gor(p, '4-tartisma');
  await sayfa(p, tn + 1); await p.click('.slide.on .pendug'); await pen().locator('h1').waitFor({ timeout: 15000 }); await t(p, 800); await gor(p, '5-ek-etkinlik'); await p.click('.tpen:not([hidden]) .tpen-x');

  // Son sayfa
  await son(p); await t(p, 500); await gor(p, '6-son'); T('üç kart', await p.locator('.slide.on .penk:visible').count() === 3, await m(p, '.slide.on'));
  T('Kahoot yeni sekmede', /^https:\/\/create\.kahoot\.it\//.test(await p.getAttribute('.slide.on [data-kahoot]', 'href')) && await p.getAttribute('.slide.on [data-kahoot]', 'target') === '_blank');
  await p.click('.slide.on .penk >> nth=0'); await pen().locator('.sstep.on').waitFor({ timeout: 15000 }); await t(p, 1000); await gor(p, '7-adim'); await p.click('.tpen:not([hidden]) .tpen-x');
  await p.click('.slide.on .penk >> nth=1'); await pen().locator('.anl-parca').first().waitFor({ timeout: 15000 }); await t(p, 1000); T('konu kontrolü açık', /Konuyu anladın mı/.test(await pen().locator('.sstep.on').innerText())); await gor(p, '8-anladin-mi'); await p.click('.tpen:not([hidden]) .tpen-x');
  T('son sayfada ok ✕ oldu', await p.getAttribute('#enext', 'aria-label') === 'Sunumu kapat'); await p.keyboard.press('ArrowRight'); await t(p, 300); T('ok tuşu kapatmıyor', /tahta-/.test(p.url()));
  await p.click('#eprev'); T('geri gidince yine ok', await p.getAttribute('#enext', 'aria-label') === 'Sonraki sayfa'); await p.click('#enext'); await p.click('#enext'); await t(p, 300); T('hızlı ikinci basış kapatmıyor', /tahta-/.test(p.url()), p.url());
  await t(p, 900); await p.click('#enext'); await p.waitForURL(/\/dijital-14\.html/, { timeout: 10000 }).catch(() => {}); T('✕ geldiği sayfaya döndü', /^dijital-14\.html/.test(adr(p)), p.url());

  }), bolum('sığma', async () => {
  // Her dersin yeni sayfaları sığıyor
  const sig = async (boy, ad, l) => { const q = await ac(0, K + '08', boy), kotu = []; for (const y of l) { await git(q, 'tahta-' + y + '.html', 1700); const n = await q.locator('.slide').count();
    for (let i = 1; i <= n; i++) { if (!await q.evaluate(x => !!document.querySelectorAll('.slide')[x].querySelector('.pendug,.penk,.sl-tartis'), i - 1)) continue; await sayfa(q, i);
      const o = await q.evaluate(() => { const s = document.querySelector('.slide.on .sl'), a = s.getBoundingClientRect(); return { tasma: [s.scrollHeight - s.clientHeight, s.scrollWidth - s.clientWidth], disari: [...s.querySelectorAll('a')].filter(e => e.offsetWidth && (e.getBoundingClientRect().bottom > a.bottom + 1 || e.getBoundingClientRect().right > a.right + 1)).length, olcek: +getComputedStyle(s).getPropertyValue('--olcek') }; });
      if (o.tasma[1] > 2 || (boy !== TEL && (o.tasma[0] > 2 || o.disari))) kotu.push(y + '#' + i + JSON.stringify(o)); else if (o.olcek < .7) console.log('   küçüldü', ad, y, i, o.olcek); }
    if (boy === TEL) { await son(q); await gor(q, '9-tel-' + y); if (await tas(q) > 0) kotu.push(y + ' yana taştı'); } }
    T(ad + ': düğmeli sayfalar sığıyor', !kotu.length, kotu.join(' | ')); await q.context().close(); };
  await Promise.all([sig(TAH, '1366', ['dijital-1', 'dijital-8', 'dijital-11', 'dijital-32', 'dijital-10']), sig(TAH, '1366', ['tasarim-14', 'tasarim-3', 'tasarim-20', 'robotik-3', 'mbot-1']), sig(BUY, '1920', ['dijital-20', 'tasarim-28']), sig(TEL, 'telefon', ['dijital-14', 'tasarim-14'])]);
  }), bolum('adımsız konu', async () => { const p = await ac(0, K + '08', TAH), pen = () => p.frameLocator('.tpen:not([hidden]) iframe');
  await git(p, 'tahta-dijital-11.html', 1800); await son(p); await p.click('.slide.on .penk >> nth=0'); await pen().locator('.anl-parca').first().waitFor({ timeout: 15000 }); await gor(p, '10-adimsiz-konu');
  T('adım sayfası olmayan konuda yalnız konu kontrolü görünür', !await pen().locator('.shead').isVisible());

  }), bolum('arama', async () => { const p = await ac(0, K + '08', TAH);
  // Ana sayfa: arama
  await git(p, 'index.html', 3000); await p.fill('#ana-ara', 'hikaye'); await p.locator('.ara-s a').first().waitFor({ timeout: 10000 }); await t(p, 700); await gor(p, '11-arama');
  T('harf farkı gözetmeden konu buldu', /Hikâye Oluşturma/.test(await m(p, '.ara-s')), await m(p, '.ara-s')); await p.fill('#ana-ara', 'takvim'); await t(p, 500); T('menüdeki sayfayı buldu', /Sayfalar/.test(await m(p, '.ara-s')), await m(p, '.ara-s'));
  await p.evaluate(() => daYanCiz()); T('menü yenilenince yazılan durdu', await p.inputValue('#ana-ara') === 'takvim'); await p.fill('#ana-ara', 'qwxz'); await t(p, 500); T('sonuç yoksa söyler', /bulunamadı/.test(await m(p, '.ara-s')));
  await p.fill('#ana-ara', 'saksı'); await t(p, 500); await p.keyboard.press('Enter'); await p.waitForURL(/tasarim-14/, { timeout: 8000 }).catch(() => {}); T('Enter ilk sonucu açtı', /^tasarim-14/.test(adr(p)), p.url());
  await p.click('.pnc-ev'); await p.waitForURL(/index\.html/, { timeout: 8000 }).catch(() => {}); T('ana sayfa düğmesi çalıştı', /index\.html/.test(p.url()), p.url());
  const r = await ac(0, K + '09', TAH); await git(r, 'index.html', 3000); await r.fill('#ana-ara', 'tinkercad'); await r.locator('.ara-s a').first().waitFor({ timeout: 10000 }); await t(r, 1200);
  const hr = await r.$$eval('.ara-s a', l => l.map(a => a.getAttribute('href'))); T('öğretmene başka kurumun dersi çıkmıyor', hr.some(x => /\/tasarim-/.test(x)) && !hr.some(x => /\/robotik-/.test(x)), hr);
  const tl = await ac(0, K + '08', TEL); await git(tl, 'index.html', 2500); await tl.fill('#ana-ara', 'yapay'); await t(tl, 1200); await gor(tl, '12-arama-tel'); T('telefonda taşma yok', await tas(tl) <= 0, await tas(tl));

  }), bolum('öğrenci', async () => {
  // Öğrenci: köşesi durur, Kahoot ve arama yok
  const o = await ac(1, null, TAH); await git(o, 'robotik-3.html', 2500); T('öğrencide köşe duruyor', await o.isVisible('.spanel')); await git(o, 'index.html', 2500); T('öğrencide arama yok', !await o.locator('#ana-ara').count() || !await o.isVisible('#ana-ara'));
  await git(o, 'tahta-robotik-3.html', 2500); await son(o); await t(o, 500); T('öğrencide son sayfa açılıyor, Kahoot yok', await o.isVisible('.slide.on .penk') && !await o.locator('.slide.on [data-kahoot]:visible').count()); await o.click('.slide.on .penk >> nth=0'); const of = o.frameLocator('.tpen iframe'); await of.locator('.sstep.on').waitFor({ timeout: 15000 }); await gor(o, '13-ogrenci-adim'); T('öğrencide pencere içinde adım sayfası', true);
  })]);
  console.log(kusur ? `SONUÇ: ${kusur} KUSUR` : 'SONUÇ: HEPSİ GEÇTİ'); if (kusur) process.exit(1);
};
