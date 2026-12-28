// Satranç bulmacaları gerçek tarayıcıda (MIMARI 6.44.1): bütün bulmacalar öğrenci gibi tıklanarak çözülür; yanlış hamle, ipucu, kayıt, çağrı, öğretmen listesi.
// node tarayici.js satranc-bulmaca-ekran.js   (kur.sh'ten sonra; SURE=400000 yeter)
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
const kare = a => (8 - +a[1]) * 8 + a.charCodeAt(0) - 97;
module.exports = async ({ ac, git, tas, foto, sql }) => {
  let n = 0, kusur = 0; const ol = (k, ad, ne) => { n++; if (!k) { kusur++; console.log('KALDI ' + ad + (ne ? '\n  ' + String(ne).replace(/\s+/g, ' ').slice(0, 400) : '')); } };
  const yazi = p => p.evaluate(() => (document.querySelector('#st') || document.body).innerText);
  const bekle = async (p, re, ms = 6000) => { for (const son = Date.now() + ms; Date.now() < son; await p.waitForTimeout(80)) if (re.test(await yazi(p).catch(() => ''))) return true; return false; };
  const veri = p => p.evaluate(() => DA_BULMACA);
  const dar = p => p.$$eval('#st *', a => a.filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.sbm-tablo')).length);
  const oyna = async (p, u) => { await p.click(`[data-k="${kare(u)}"]`); await p.click(`[data-k="${kare(u.slice(2))}"]`); if (u[4]) await p.click(`[data-terfi="${u[4]}"]`); };
  const ziy = async (ek, vp) => {
    const p = await ac(0, null, vp); p.on('pageerror', e => ol(false, ek + ' sayfa hatası', e.message));
    await git(p, 'satranc.html', 2500); const V = await veri(p), top = Object.values(V).reduce((a, l) => a + l.length, 0);
    ol((await yazi(p)).includes(top + ' bulmaca'), ek + ' satranç sayfasında bulmaca kutusu', await yazi(p)); await foto(p, 'bulmaca-salon-' + ek);
    await p.click('[data-sb="liste"]'); ol(await p.locator('.sbm-liste li').count() === Object.keys(V).length, ek + ' basamak sayısı'); ol(await tas(p) <= 1 && !(await dar(p)), ek + ' liste taşıyor'); await foto(p, 'bulmaca-liste-' + ek);
    await p.click('.sbm-liste [data-b="0"]'); const coz = (k, i) => V[k][i].split('|')[1].split(' ');
    let m = coz('al', 0); ol(/Korunmayan taşı bul/.test(await yazi(p)), ek + ' görev yazıyor'); await foto(p, 'bulmaca-basla-' + ek);
    // yanlış hamle: çözüm olmayan ilk yasal hamle; taş geri gelir, bulmaca sürer
    const konum = () => p.$$eval('.st-tahta [data-k]', a => a.map(e => e.getAttribute('aria-label')).join()), once = await konum();
    const yan = await p.evaluate(m => { const s = DA_BULMACA.al[0].split('|')[0].split(' '), t = s[0].replace(/\//g, '').replace(/\d/g, n => '.'.repeat(+n)), d = { t, s: s[1], r: '', e: null, h: [], g: [], y: 0 }; for (let f = 0; f < 64; f++) if (t[f] !== '.' && t[f].toUpperCase() !== 'P') for (const h of daSatranc.gidis(d, f)) { const u = daSatranc.ad(f) + daSatranc.ad(h); if (u !== m) return u; } }, m[0]);
    await oyna(p, yan); ol(await bekle(p, /Bu hamle değil/), ek + ' yanlış hamle söyleniyor', await yazi(p)); await foto(p, 'bulmaca-yanlis-' + ek); await p.waitForTimeout(1700); ol(await konum() === once, ek + ' yanlış hamle geri alınıyor');
    await p.click('[data-sb="ipucu"]'); ol(await p.locator(`.st-k.sec[data-k="${kare(m[0])}"]`).count() === 1, ek + ' ilk ipucu taşı gösteriyor'); await p.click('[data-sb="ipucu"]'); ol(await p.locator(`.st-k.ipucu[data-k="${kare(m[0].slice(2))}"]`).count() === 1, ek + ' ikinci ipucu kareyi gösteriyor'); await foto(p, 'bulmaca-ipucu-' + ek);
    await p.click(`[data-k="${kare(m[0].slice(2))}"]`); ol(await bekle(p, /Doğru!/), ek + ' doğru hamle', await yazi(p)); ol(await p.locator('.sbm-izgara .coz').count() === 1 && !(await p.locator('.sbm-izgara .temiz').count()), ek + ' yardımla çözülen ayrı renkte'); await foto(p, 'bulmaca-dogru-' + ek); ol(await tas(p) <= 1 && !(await dar(p)), ek + ' bulmaca taşıyor');
    if (ek === 'tel') ol(await p.evaluate(() => { const b = document.querySelector('.st-dug .btn.primary').getBoundingClientRect(); return b.bottom <= innerHeight; }), 'tel: Sonraki bulmaca kaydırmadan görünüyor');
    await p.click('text=Sonraki bulmaca'); m = coz('al', 1); await oyna(p, m[0]); ol(await bekle(p, /Doğru!/) && await p.locator('.sbm-izgara .temiz').count() === 1, ek + ' ilk denemede çözülen yeşil');
    // çok hamleli: rakip kendiliğinden oynar; çözüm gösterme çözülmüş saymaz
    const i = V.mat2.findIndex(x => x.split(' ')[1] === 'b'); await git(p, 'satranc.html#bulmaca=mat2-' + (i + 1), 300); await p.reload(); await p.waitForTimeout(2000);
    m = coz('mat2', i); ol(/2 hamlede mat et/.test(await yazi(p)) && await p.$eval('.st-tahta [data-k]', e => e.dataset.k) === '63', ek + ' adresten açılıyor, siyah kendi tarafından bakıyor', await yazi(p)); await foto(p, 'bulmaca-siyah-' + ek);
    await p.click('[data-sb="goster"]'); ol(await bekle(p, /Çözüm buydu/, 9000), ek + ' çözüm oynatılıyor'); ol(!(await p.locator('.sbm-izgara .temiz,.sbm-izgara .coz').count()), ek + ' çözüme bakmak çözülmüş saymıyor');
    await p.click('[data-sb="bastan"]'); await oyna(p, m[0]); await p.waitForSelector('.st-tahta:not(.acik)'); await p.waitForSelector('.st-tahta.acik'); await oyna(p, m[2]); ol(await bekle(p, /Şah mat!/) && await p.locator('.sbm-izgara .coz').count() === 1, ek + ' iki hamlede mat', await yazi(p)); await foto(p, 'bulmaca-mat2-' + ek);
    await p.click('[data-is="gor"]', { timeout: 30000 }); await p.waitForTimeout(3000); ol(await p.locator('.st-uc canvas').count() === 1 || /3 boyutlu tahtayı açamadı|düz tahtaya geçildi/.test(await yazi(p)), ek + ' 3 boyutlu tahta'); await foto(p, 'bulmaca-3b-' + ek);
    await p.reload(); await p.waitForTimeout(2000); ol(await p.locator('.sbm-izgara .coz').count() === 1, ek + ' yenileyince tarayıcıdaki kayıt duruyor');
    // eski özellik aynen: aynı ekranda iki kişi
    await p.evaluate(() => localStorage.setItem('da_satranc_gor', '2b')); await git(p, 'oyunlar.html', 300); await git(p, 'satranc.html', 1800); await p.click('[data-is="yerel-yeni"]'); await oyna(p, 'e2e4'); ol(await bekle(p, /Sıra: Siyah/) && /e2-e4/.test(await yazi(p)), ek + ' aynı ekranda iki kişi çalışıyor', await yazi(p));
    await p.context().close();
  };
  await Promise.all([ziy('masa', null), ziy('tel', TEL)]);

  /* öğrenci 1: bütün bulmacalar, kayıt sunucuda */
  const c = await ac(1, null), hepsi = []; c.on('pageerror', e => ol(false, 'öğrenci sayfa hatası', e.message));
  await git(c, 'index.html', 500); await c.evaluate(() => localStorage.setItem('da_satranc_gor', '2b')); await git(c, 'satranc.html#bulmaca=al-1', 2500); const V = await veri(c), top = Object.values(V).reduce((a, l) => a + l.length, 0);
  for (const k of Object.keys(V)) {
    const r = await c.evaluate(async ([k, l, b]) => {
      const kare = a => (8 - +a[1]) * 8 + a.charCodeAt(0) - 97, q = s => document.querySelector(s), bek = ms => new Promise(r => setTimeout(r, ms)), kal = [], met = new Set();
      const olsun = async f => { for (let i = 0; i < 120; i++) { if (f()) return true; await bek(30); } return false; };
      q('[data-sb="liste"]').click(); q(`.sbm-liste [data-b="${b}"]`).click();
      for (let i = 0; i < l.length; i++) {
        q(`.sbm-izgara [data-i="${i}"]`).click(); const m = l[i].split('|')[1].split(' ');
        for (let a = 0; a < m.length; a += 2) { const u = m[a]; if (!await olsun(() => q('.st-tahta.acik'))) { kal.push(k + '-' + (i + 1) + ' açılmadı'); break; } q(`[data-k="${kare(u)}"]`).click(); q(`[data-k="${kare(u.slice(2))}"]`).click(); if (u[4]) q(`[data-terfi="${u[4]}"]`).click(); }
        if (!await olsun(() => /Doğru!/.test(q('.sbm-durum').innerText))) kal.push(k + '-' + (i + 1) + ': ' + q('.sbm-durum').innerText); else if (/undefined|null|NaN/.test(q('.sbm-durum').innerText)) kal.push(k + '-' + (i + 1) + ' metin: ' + q('.sbm-durum').innerText);
        met.add(q('.sbm-durum small').innerText);
      }
      return [kal, [...met]];
    }, [k, V[k], Object.keys(V).indexOf(k)]);
    ol(!r[0].length, k + ' basamağı baştan sona çözülüyor', r[0].join(' | ')); console.log('açıklama ' + k + ': ' + r[1].join(' | ')); hepsi.push(k);
  }
  await c.waitForTimeout(1500); const say = async () => (await sql(`select count(*)||' '||count(*) filter (where yardimsiz) from satranc_bulmacalari where ogrenci_id='${K}b1'`))[1];
  ol(await say() === top + ' ' + top, 'hepsi sunucuya yazıldı', await say()); console.log('öğrenci ' + top + ' bulmacayı çözdü: ' + hepsi.join(', '));
  await c.context().close();
  const c2 = await ac(1, null, TEL); await git(c2, 'satranc.html', 2800); ol((await yazi(c2)).includes(top + ' tanesini çözdün'), 'başka bilgisayarda da görünüyor', await yazi(c2)); await c2.context().close();

  /* öğrenci 2: kayıt yokken bekler, gelince gider; bulmaca çözerken çağrı düşer */
  await sql('alter function ogr_satranc_bulmaca(text, jsonb) rename to ogr_satranc_bulmaca_yok');
  const i2 = await ac(2, null), a3 = await ac(3, null, TEL); for (const x of [i2, a3]) { await git(x, 'index.html', 500); await x.evaluate(() => localStorage.setItem('da_satranc_gor', '2b')); } await git(i2, 'satranc.html#bulmaca=al-1', 2500); await oyna(i2, V.al[0].split('|')[1]);
  ol(await bekle(i2, /Doğru!/) && await bekle(i2, /Şu an kaydedilemiyor/), 'sunucuda kayıt yokken bulmaca çözülüyor', await yazi(i2)); await sql('alter function ogr_satranc_bulmaca_yok(text, jsonb) rename to ogr_satranc_bulmaca');
  await i2.reload(); await i2.waitForTimeout(2500); ol((await sql(`select kod||yardimsiz from satranc_bulmacalari where ogrenci_id='${K}b2'`))[1] === 'al-1true', 'bekleyen kayıt sonradan gitti');
  await git(a3, 'satranc.html', 2500); await a3.click('.st-ark li:has-text("İpek") [data-cagir]'); ol(await bekle(i2, /seni satranca çağırıyor/, 12000), 'bulmaca çözerken arkadaşın çağrısı görünüyor', await yazi(i2)); await foto(i2, 'bulmaca-cagri');
  await i2.click('.st-cagri [data-kabul]'); ol(await bekle(i2, /Sıra (sende|arkadaşında)/, 8000) && await bekle(a3, /Sıra (sende|arkadaşında)/, 8000), 'çağrıyı kabul edince oyun açılıyor'); await i2.context().close(); await a3.context().close(); await sql('delete from satranc_oyunlari where id is not null');

  /* öğretmen */
  for (const [ek, vp] of [['masa', null], ['tel', TEL]]) {
    const o = await ac(0, K + '03', vp); o.on('pageerror', e => ol(false, 'öğretmen sayfa hatası', e.message)); await git(o, 'satranc.html', 3000); await o.click('[data-sb="sinif"]'); await o.waitForTimeout(900); const y = await yazi(o);
    ol(/Çınar Deneme/.test(y) && y.includes(top + ' / ' + top) && /1 öğrenci henüz bulmaca çözmedi/.test(y), ek + ' öğretmen sınıfını görüyor', y); ol(await tas(o) <= 1 && !(await dar(o)), ek + ' öğretmen listesi taşıyor'); await foto(o, 'bulmaca-ogretmen-' + ek);
    await o.click('[data-is="salon"]'); ol(await bekle(o, /Öğrencinle oyna/), ek + ' öğretmen satranç sayfasına dönüyor'); await foto(o, 'bulmaca-ogretmen-salon-' + ek); await o.context().close();
  }
  console.log(n + ' denetim, ' + kusur + ' kusur'); if (kusur) process.exit(1);
};
