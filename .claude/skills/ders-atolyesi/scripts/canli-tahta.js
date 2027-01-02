// Canlı derste tahtadaki kalem ve kura öğrencinin ekranında (77, MIMARI 6.47). canli-ders.js (yerel sınıf programı, dört ekran boyu)
// ve gercek.js (gerçek giriş, isimli kura) çağırır. ogt: öğretmen sayfası · ogrler: [{ p, ad, git }] · isimli: kura adla mı çekilir
const KOD = 'dijital-1', KARE = 6; // videonun olduğu sayfa
module.exports = async ({ ogt, ogrler, git, olmali, foto, isimli }) => {
  const hepsi = is => Promise.all(ogrler.map(is)), SN = 15000;
  // Ölçü çerçevenin kendi pikselidir; öğretmendekiyle aynı sayı çıkarsa çizim slaytın aynı yerindedir
  const olc = () => {
    const kat = document.getElementById('da-canli'), b = kat ? kat.querySelector('iframe').contentDocument : document; if (!b) return null;
    const st = b.querySelector('.stage'), cv = kat ? b.getElementById('cnl-ciz') : b.querySelector('.kt-alt'), s = st && st.getBoundingClientRect(), bas = b.querySelector('.slide.on h2'), h = bas && bas.getBoundingClientRect();
    const yer = r => r && [r.left - s.left, r.top - s.top, r.width, r.height].map(Math.round), v = b.querySelector('.slide.on video');
    let iz = null, renk = 0;
    if (cv && !cv.hidden && cv.width) {
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, o = cv.width / s.width * (kat ? 1 : 1); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 90) { renk++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (renk) iz = [x0 / o, y0 / o, (x1 - x0) / o, (y1 - y0) / o].map(Math.round); renk = Math.round(renk / o / o);
    }
    const kr = kat ? kat.querySelector('.cnl-kura') : document.querySelector('.kpanel'), kn = kr.querySelector('.knum'), kb = kr.querySelector('.kbox').getBoundingClientRect();
    return { sayfa: +b.location.hash.slice(1), bas: yer(h), iz, renk, ayna: kat ? !!kat.querySelector('iframe').style.width : false, kapladi: kat ? kat.classList.contains('video') : false, oynuyor: !!v && !v.paused,
      kura: kr.hidden ? null : { ad: kn.textContent, doner: kn.classList.contains('spin'), liste: [...kr.querySelectorAll('.kliste li')].map(x => x.textContent), sigdi: kb.top >= 0 && kb.bottom <= innerHeight + 1, dugme: kr.querySelectorAll('button').length } };
  };
  const bekle = async (kosul, ad, ms = SN) => hepsi(async o => {
    let h, t; const bas = Date.now(); for (; Date.now() < bas + ms; await o.p.waitForTimeout(120)) { t = await ogt.evaluate(olc); h = await o.p.evaluate(olc).catch(() => null); if (h && kosul(h, t)) break; }
    const ok = !!h && !!kosul(h, t); olmali(ok, `canlı tahta: ${o.ad}: ${ad}`); if (!ok) { console.log('  öğrenci ' + JSON.stringify(h) + '\n  tahta   ' + JSON.stringify(t)); await foto(o.p, 'tahta-kaldi-' + o.ad); } return Date.now() - bas;
  });
  const yakin = (a, b, p) => !!a && !!b && a.every((x, i) => Math.abs(x - b[i]) <= p), ayni = (h, t) => yakin(h.iz, t.iz, 4) && yakin(h.bas, t.bas, 2) && Math.abs(h.renk - t.renk) < t.renk * 0.25 + 40;
  const arac = ad => ogt.click(`.pentools.kt [data-kt="${ad}"]`), kalem = () => ogt.click('.bnav button.tool:has-text("Kalem")'), kura = () => ogt.click('.bnav button.tool:has-text("Kura")');
  const ciz = async (noktalar, birak = true) => { // stage'e göre 0-1 arası
    const r = await ogt.evaluate(() => { const s = document.querySelector('.stage').getBoundingClientRect(); return [s.left, s.top, s.width, s.height]; }), n = noktalar.map(p => [r[0] + p[0] * r[2], r[1] + p[1] * r[3]]);
    await ogt.mouse.move(...n[0]); await ogt.mouse.down(); for (const p of n.slice(1)) await ogt.mouse.move(p[0], p[1], { steps: 6 }); if (birak) await ogt.mouse.up();
  };
  const daire = (x, y, a, b) => Array.from({ length: 25 }, (_, i) => [x + a * Math.cos(i / 4), y + b * Math.sin(i / 4)]);
  const sayfaAc = async n => { await ogt.evaluate(() => document.activeElement && document.activeElement.blur()); for (let i = 0; i < 20 && (await ogt.evaluate(() => +location.hash.slice(1))) !== n; i++) await ogt.keyboard.press((await ogt.evaluate(() => +location.hash.slice(1))) < n ? 'ArrowRight' : 'ArrowLeft'); };
  const katil = () => hepsi(async o => { await o.p.waitForSelector('#da-canli [data-katil]', { timeout: 25000 }); await o.p.click('#da-canli [data-katil]'); });

  const istek = { n: 0, bayt: 0, ogt: 0 }; ogrler[0].p.on('response', async r => { if (/ogr_canli_tahta/.test(r.url())) { istek.n++; istek.bayt += (await r.body().catch(() => '')).length; } });
  ogt.on('request', r => { if (/ogt_canli_cizim/.test(r.url())) istek.ogt++; });
  await git(ogt, `tahta-${KOD}.html`); await ogt.waitForSelector('#cnl-dug', { timeout: SN }); await ogt.click('#cnl-dug');
  if (await ogt.locator('#cnl-pan [name=cnl-s]').count()) await ogt.check('#cnl-pan [name=cnl-s] >> nth=0');
  await ogt.click('#cnl-pan [data-cn=baslat]'); await katil(); await ogt.click('#cnl-pan [data-cn=kapat]'); await sayfaAc(2);
  await bekle(h => h.sayfa === 2 && !h.iz && !h.ayna && !h.kura, 'ders başladı, çizim ve kura yok');

  // --- kalem
  await kalem(); await ogt.waitForSelector('.pentools.kt'); await ogt.click('[data-kt="renk"]'); await ogt.click('[data-renk="#dc2626"]');
  await ciz(daire(0.3, 0.45, 0.16, 0.12), false); await bekle(h => h.renk > 200, 'çizgi daha bitmeden görünmeye başladı'); await ogt.mouse.up();
  const sure = await bekle((h, t) => ayni(h, t), 'çizgi slaytın aynı yerinde'); console.log('  çizgi bitince öğrencide görünme (ms): ' + sure.join(', '));
  await arac('sekil'); await ogt.click('[data-sekil="ok"]'); await ciz([[0.75, 0.8], [0.55, 0.55]]);
  await arac('yazi'); const r = await ogt.locator('.stage').boundingBox(); await ogt.mouse.click(r.x + r.width * 0.55, r.y + r.height * 0.86); await ogt.keyboard.type('Dikkat!');
  await bekle((h, t) => h.renk > t.renk + 100, 'yazı yazılırken görünüyor'); await ogt.keyboard.press('Escape'); await bekle(ayni, 'ok ve yazı da aynı yerde');
  await foto(ogt, 'tahta-1-ogretmen'); await hepsi(o => foto(o.p, 'tahta-1-' + o.ad));
  const once = (await ogt.evaluate(olc)).renk; await arac('geri'); await bekle((h, t) => ayni(h, t) && h.renk < once, '"Geri al" öğrencide de geri aldı'); await arac('ileri'); await bekle((h, t) => ayni(h, t) && t.renk === once, '"Yinele" öğrencide de geldi');
  await arac('silgi'); await ciz([[0.44, 0.35], [0.47, 0.55]]); await bekle((h, t) => ayni(h, t) && t.renk < once, 'silgi öğrencide de sildi');
  await hepsi(async o => git(o.p, o.git || 'index.html')); await katil(); await bekle(ayni, 'sayfayı yenileyen öğrenci çizimi görüyor');
  const boy = ogt.viewportSize(); await ogt.setViewportSize({ width: 1280, height: 760 }); await bekle(ayni, 'tahtanın ekranı küçülünce çizim yerinde kaldı'); await ogt.setViewportSize(boy); await bekle(ayni, 'eski boya dönünce de yerinde');
  await kalem(); await bekle(h => !h.iz && !h.ayna, 'öğretmen kalemi kapatınca çizim kalktı, slayt öğrencinin ekranına döndü'); await kalem(); await bekle(ayni, 'yeniden açınca çizim geri geldi');
  await arac('temiz'); await bekle(h => !h.iz && !h.ayna, '"Temizle" öğrencide de temizledi');
  await arac('kalem'); await ciz(daire(0.5, 0.5, 0.2, 0.2)); await bekle(ayni, 'yeni çizgi geldi'); await sayfaAc(3); await bekle(h => h.sayfa === 3 && !h.iz && !h.ayna, 'sayfa değişince çizim kalktı');
  await sayfaAc(2); await bekle(h => h.sayfa === 2 && !h.iz, 'geri dönünce eski çizim gelmedi');

  // --- video üstüne çizim
  await kalem(); await sayfaAc(KARE); await ogt.evaluate(() => { const v = document.querySelector('.slide.on video'); v.muted = true; return v.play(); }); await bekle(h => h.kapladi && h.oynuyor, 'video ekranı kapladı');
  await ogt.evaluate(() => document.querySelector('.slide.on video').pause()); await kalem(); await ciz(daire(0.5, 0.5, 0.1, 0.1)); await bekle((h, t) => !h.kapladi && ayni(h, t), 'duran videonun üstüne çizilen, slaytın aynı yerinde'); await foto(ogt, 'tahta-2-video-ogretmen'); await hepsi(o => foto(o.p, 'tahta-2-video-' + o.ad));
  await kalem(); await bekle(h => h.kapladi && !h.iz, 'kalem kapanınca video yine büyüdü');

  // --- kura
  await sayfaAc(2); await kura(); if (isimli) await ogt.waitForSelector('.kbox.isimli', { timeout: SN });
  await bekle((h, t) => h.kura && !h.kura.dugme && h.kura.ad === '?' && !t.kura.doner, 'öğretmen kurayı açınca öğrencide de açıldı, düğmesi yok');
  await ogt.click('.kdraw'); const donme = await hepsi(async o => { for (let i = 0; i < 25; i++) { const h = await o.p.evaluate(olc); if (h.kura && h.kura.doner) return true; await o.p.waitForTimeout(60); } return false; }); olmali(donme.every(Boolean), 'canlı tahta: çekiliş öğrencide de dönüyor');
  const kuraAyni = (h, t) => h.kura && t.kura && !h.kura.doner && !t.kura.doner && h.kura.ad === t.kura.ad && h.kura.ad !== '?' && h.kura.liste.join('|') === t.kura.liste.join('|') && h.kura.sigdi;
  await bekle(kuraAyni, 'çıkan tahtadakiyle aynı'); await ogt.waitForTimeout(700); await foto(ogt, 'tahta-3-kura-ogretmen'); await hepsi(o => foto(o.p, 'tahta-3-kura-' + o.ad));
  await ogt.click('.kdraw'); await bekle((h, t) => kuraAyni(h, t) && h.kura.liste.length === 2, 'ikinci çekiliş de aynı, çekilenler listesi aynı');
  await hepsi(async o => git(o.p, o.git || 'index.html')); await katil(); await bekle(kuraAyni, 'sayfayı yenileyen öğrenci çıkanı görüyor');
  await hepsi(o => o.p.evaluate(() => document.exitFullscreen())); const ust = await hepsi(async o => { await o.p.waitForTimeout(900); return o.p.evaluate(() => { const b = document.querySelector('#da-canli [data-katil]'), r = b && b.getBoundingClientRect(); return !!r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b; }); }); olmali(ust.every(Boolean), 'canlı tahta: "Derse geri dön" kuranın üstünde, basılabiliyor'); await katil();
  await ogt.click('.kpanel .tx'); await bekle(h => !h.kura, 'öğretmen kapatınca öğrencide de kapandı');
  await kura(); await bekle(kuraAyni, 'yeniden açınca aynı ad duruyor'); await ogt.click('.kreset'); await bekle(h => h.kura && h.kura.ad === '?' && !h.kura.liste.length, '"Baştan başla" öğrencide de sıfırladı');
  await ogt.click('.kdraw'); await ogt.waitForTimeout(400); await ogt.keyboard.press('Escape'); await bekle(h => !h.kura, 'dönerken Esc ile kapatınca öğrencide de kapandı'); await ogt.waitForTimeout(2300);

  // --- sorunun sonundaki düğme (6.4.3): tek basış, öğrencide de döner; öğrencide düğme görünmez, slayt aynı yerde durur
  await ogt.click('.slide.on .ksor'); await bekle((h, t) => kuraAyni(h, t) && h.kura.liste.length > 0, 'sorunun sonundaki düğme tek basışla çekti, öğrencide de aynı ad');
  const gorunen = await hepsi(o => o.p.evaluate(() => { const l = [...document.querySelector('#da-canli iframe').contentDocument.querySelectorAll('.slide.on .ksor')]; return l.length + ' ' + l.filter(b => getComputedStyle(b).visibility !== 'hidden').length; })); olmali(gorunen.every(x => x === '1 0'), 'canlı tahta: öğrencide sorunun düğmesi görünmüyor, yeri duruyor');
  await ogt.click('.kpanel .tx'); await bekle(h => !h.kura, 'kapatınca yine kapandı');

  // --- trafik: 10 saniye aralıksız çizim
  await kalem(); await arac('kalem'); const b0 = { ...istek }, t0 = Date.now(); while (Date.now() - t0 < 10000) await ciz(daire(0.3 + Math.random() * 0.4, 0.3 + Math.random() * 0.4, 0.05, 0.05)); await bekle(ayni, 'aralıksız çizimden sonra iki ekran aynı');
  console.log(`  10 sn aralıksız çizim: öğretmenden ${istek.ogt - b0.ogt} istek, bir öğrenciye ${istek.n - b0.n} istek, ${Math.round((istek.bayt - b0.bayt) / 1024)} KB`); olmali(istek.ogt - b0.ogt <= 28 && istek.n - b0.n <= 34, 'canlı tahta: saniyede en çok iki üç istek');
  if (await ogt.evaluate(() => document.querySelector('.stage').getBoundingClientRect().width > 0)) await foto(ogrler[0].p, 'tahta-4-cok-cizgi');

  await ogt.click('#cnl-dug'); await ogt.click('#cnl-pan [data-cn=bitir]'); await hepsi(async o => { await o.p.waitForFunction(() => !document.getElementById('da-canli'), null, { timeout: SN }).then(() => olmali(true, `canlı tahta: ${o.ad}: ders bitince ekran serbest`), () => olmali(false, `canlı tahta: ${o.ad}: ders bitince ekran serbest`)); });
};
