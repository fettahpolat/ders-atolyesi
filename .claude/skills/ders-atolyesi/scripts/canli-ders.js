// Canlı derste video (MIMARI 6.47): öğretmenin tahtası ile öğrencilerin ekranı birlikte. gercek.js gerçek girişle kullanır;
// tek başına çalışınca internetsiz sınıf programını (yerel/, 6.51) açar, dört öğrenci farklı ekran boyunda katılır:
//   NODE_PATH=… node canli-ders.js        Gerekenler: go, Google Chrome (site videoları H.264; Playwright'ın Chromium'u oynatamaz)
// ogt: tahtayı açabilen öğretmen sayfası · ogrler: [{ p, ad, git }] girişli öğrenci sayfaları
const KOD = 'dijital-1', KARE = 6; // videonun olduğu sayfa
module.exports = async ({ ogt, ogrler, git, olmali, foto }) => {
  const hepsi = is => Promise.all(ogrler.map(is));
  const hal = p => p.evaluate(() => {
    const k = document.getElementById('da-canli'), c = k && k.querySelector('iframe'), b = c && c.contentDocument, v = b && b.querySelector('.slide.on video'), r = v && v.getBoundingClientRect(), pil = k && k.querySelector('.cnl-pil').getBoundingClientRect(), sl = b && b.querySelector('.slide.on .sl');
    return { ders: !!k, sayfa: b ? +b.location.hash.slice(1) : 0, tamekran: !!k && document.fullscreenElement === k, kart: !!k && !k.querySelector('.cnl-ort').hidden, pil: pil ? [pil.top, pil.bottom, innerHeight].map(Math.round) : null, pilYazi: k ? k.querySelector('.cnl-pil').innerText : '',
      video: v ? { kapladi: r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight && b.elementFromPoint(innerWidth / 2, innerHeight / 2) === v, dugme: v.controls, oynuyor: !v.paused, sessiz: v.muted, sn: v.currentTime, en: Math.round(r.width) } : null,
      sigdi: !!sl && sl.scrollHeight <= sl.clientHeight + 2 && sl.scrollWidth <= sl.clientWidth + 2 };
  });
  // Hal koşula uyana kadar bekler; uymazsa son hali yazar
  const gordu = (kosul, ad, ms = 15000) => hepsi(async o => {
    let h; for (const son = Date.now() + ms; Date.now() < son; await o.p.waitForTimeout(150)) { h = await hal(o.p).catch(() => null); if (h && kosul(h)) break; }
    const ok = !!h && !!kosul(h); olmali(ok, `canlı ders: ${o.ad}: ${ad}`); if (!ok) { console.log('  ' + JSON.stringify(h)); await foto(o.p, 'canli-kaldi-' + o.ad); }
  });
  const vid = (is, a) => ogt.evaluate(([is, a]) => { const v = document.querySelector('.slide.on video'); return is === 'oyna' ? v.play() : is === 'dur' ? v.pause() : is === 'sar' ? void (v.currentTime = a < 0 ? v.duration + a : a) : v.currentTime; }, [is, a]);
  const liste = (re, ad) => ogt.waitForFunction(([s, n]) => { const l = [...document.querySelectorAll('#cnl-pan li span')].filter(x => new RegExp(s).test(x.textContent)); return l.length >= n; }, [re, ogrler.length], { timeout: 15000 }).then(() => olmali(true, 'canlı ders: ' + ad), () => olmali(false, 'canlı ders: ' + ad));
  const katil = () => hepsi(async o => { await o.p.waitForSelector('#da-canli [data-katil]', { timeout: 25000 }); await o.p.click('#da-canli [data-katil]'); });
  const buyuk = h => h.video && h.video.kapladi && !h.video.dugme && h.tamekran && !h.kart, slayt = h => h.video && !h.video.kapladi && h.video.dugme && h.sayfa === KARE && h.sigdi;

  await git(ogt, `tahta-${KOD}.html`); await ogt.waitForSelector('#cnl-dug', { timeout: 15000 }); await ogt.click('#cnl-dug');
  if (await ogt.locator('#cnl-pan [name=cnl-s]').count()) await ogt.check('#cnl-pan [name=cnl-s] >> nth=0');
  await ogt.click('#cnl-pan [data-cn=baslat]'); await katil();
  await gordu(h => h.tamekran && !h.kart && h.sayfa === 1, 'derse katıldı');
  for (let i = 1; i < KARE; i++) await ogt.keyboard.press('ArrowRight');
  await gordu(slayt, 'video sayfası geldi, video henüz slaytta'); await hepsi(o => foto(o.p, `canli-1-slayt-${o.ad}`));

  await vid('oyna'); await gordu(h => buyuk(h) && h.video.oynuyor && h.video.sessiz && h.video.sn > 0.5, 'öğretmen oynatınca video ekranı kapladı, sessiz oynuyor');
  await gordu(h => h.pil[0] >= 0 && h.pil[1] < h.pil[2] / 3 && /Canlı ders/.test(h.pilYazi), '"Canlı ders" yazısı üstte, alt yazıyı kapatmıyor');
  await liste('^Derste$', 'video sürerken öğretmen herkesi derste görüyor');
  await vid('sar', 12); await gordu(h => buyuk(h) && h.video.sn > 11.5, 'öğretmen ileri sarınca öğrencide de sardı');
  await ogt.waitForTimeout(900); await hepsi(o => foto(o.p, `canli-2-video-${o.ad}`)); await foto(ogt, 'canli-2-ogretmen');
  await vid('dur'); await gordu(h => buyuk(h) && !h.video.oynuyor, 'öğretmen durdurunca kare büyük kaldı');
  const fark = await Promise.all(ogrler.map(async o => Math.abs((await hal(o.p)).video.sn - await vid('sn')))); olmali(Math.max(...fark) < 1.5, 'canlı ders: duran kare öğretmendekiyle aynı yerde (' + Math.max(...fark).toFixed(1) + ' sn)');

  await hepsi(o => o.p.evaluate(() => document.exitFullscreen())); await gordu(h => !h.tamekran && h.kart, 'video açıkken tam ekrandan çıkana "Derse geri dön" çıktı');
  await liste('Tam ekrandan çıktı', 'öğretmen tam ekrandan çıkanı görüyor'); await katil(); await gordu(buyuk, 'geri dönünce video yine büyük');

  await vid('oyna'); await vid('sar', -2.5); await gordu(h => slayt(h) && !h.video.oynuyor, 'video bitince slayt geri geldi, sayfaya sığıyor');
  await gordu(h => h.pil[0] > h.pil[2] / 2, 'yazı eski yerine indi'); await hepsi(o => foto(o.p, `canli-3-bitti-${o.ad}`));
  await ogt.waitForTimeout(3500); await gordu(slayt, 'biten video kendiliğinden baştan başlamadı');

  await vid('sar', 0); await vid('oyna'); await gordu(h => buyuk(h) && h.video.oynuyor && h.video.sn < 20, 'yeniden oynatınca yine büyüdü');
  await hepsi(async o => { await git(o.p, o.git || 'index.html'); }); await katil(); await gordu(h => buyuk(h) && h.video.oynuyor && h.video.sn > 2, 'sayfayı yenileyen öğrenci videoya kaldığı yerden girdi');
  await ogt.evaluate(() => document.activeElement && document.activeElement.blur()); await ogt.keyboard.press('ArrowRight');
  await gordu(h => h.sayfa === KARE + 1 && !h.video && h.sigdi && h.pil[0] > h.pil[2] / 2, 'video sürerken sayfa değişince yeni slayt geldi');
  await ogt.keyboard.press('ArrowLeft'); await gordu(h => slayt(h) && !h.video.oynuyor, 'videolu sayfaya dönünce video kendiliğinden açılmadı');

  if (!(await ogt.isVisible('#cnl-pan [data-cn=bitir]'))) await ogt.click('#cnl-dug');
  await ogt.click('#cnl-pan [data-cn=bitir]'); await gordu(h => !h.ders && !h.tamekran, 'ders bitince ekran serbest');
};

if (require.main === module) (async () => {
  const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync, spawn } = require('child_process');
  const KOK = path.resolve(__dirname, '../../../..'), D = '/tmp/da-yerel', CIKTI = process.env.CIKTI || '/tmp/da-deneme/resim', PORT = +process.env.PORT || 8190;
  setTimeout(() => { console.log('SÜRE DOLDU'); process.exit(1); }, 420000).unref();
  fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); fs.mkdirSync(CIKTI, { recursive: true });
  execFileSync('go', ['build', '-o', D + '/program', '.'], { cwd: KOK + '/yerel', stdio: 'inherit', env: { ...process.env, CGO_ENABLED: '0' } });
  fs.symlinkSync(KOK, D + '/site'); fs.writeFileSync(D + '/site.json', JSON.stringify({ surum: 'deneme' })); // site inmiş sayılsın, internete çıkılmasın
  const prg = spawn(D + '/program', ['-klasor', D, '-kapi', PORT, '-sessiz', '-guncelleme=false'], { stdio: 'inherit' }); process.on('exit', () => prg.kill());
  const kusur = []; let n = 0; const olmali = (ok, ad) => { n++; if (!ok) kusur.push(ad); console.log((ok ? 'TAMAM ' : 'KALDI ') + ad); };
  const b = await chromium.launch({ channel: 'chrome' });
  const ac = async (kim, kok, viewport) => { const p = await (await b.newContext({ viewport, baseURL: kok })).newPage(); p.setDefaultTimeout(12000); p.on('dialog', d => d.accept().catch(() => {})); p.on('pageerror', e => olmali(false, kim + ' sayfa hatası: ' + e.message.split('\n')[0])); return p; };
  const ogt = await ac('öğretmen', `http://localhost:${PORT}/`, { width: 1920, height: 950 }), ogrler = [];
  for (const [ad, width, height] of [['masa-1920', 1920, 1080], ['masa-1366', 1366, 768], ['eski-1024', 1024, 768], ['kucuk-1024', 1024, 600]]) {
    const p = await ac(ad, `http://127.0.0.2:${PORT}/`, { width, height }); // localhost olmayan adres öğrenci sayılır
    await p.request.post('yerel/gir', { data: { ad: 'Deneme ' + ad.replace(/\W/g, ' ') } }); await p.goto('index.html'); ogrler.push({ p, ad });
  }
  const ortak = { ogt, ogrler, olmali, git: async (p, y) => { await p.goto(y); await p.waitForTimeout(800); }, foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, 'yerel-' + ad + '.png') }) };
  if (process.env.YALNIZ !== 'tahta') await module.exports(ortak); // YALNIZ=tahta: videoyu atla, yalnız kalem ve kura
  await require('./canli-tahta.js')(ortak);
  await b.close(); console.log(`\n${n} denetim, ${kusur.length} kusur.`); process.exit(kusur.length ? 1 : 0);
})().catch(e => { console.log('KOPTU', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
