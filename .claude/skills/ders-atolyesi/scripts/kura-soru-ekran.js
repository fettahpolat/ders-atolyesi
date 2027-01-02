// Sorunun sonundaki "Kura çek" düğmesi (6.4.3): hangi sayfada çıkar, tek basışla çeker mi, slayt yine sığar mı, kim görmez.
//   SURE=300000 node tarayici.js kura-soru-ekran.js
const K = '00000000-0000-4000-8000-0000000000', TAH = { width: 1366, height: 768 }, BUY = { width: 1920, height: 1080 }, TEL = { width: 390, height: 844 }, path = require('path'), R = process.env.CIKTI || '/tmp/da-deneme/resim';
module.exports = async ({ ac, git, t, m, tas }) => {
  let kusur = 0; const T = (ad, ok, ek) => { if (!ok) kusur++; console.log(ok ? '  geçti' : '  KUSUR', ad, ok ? '' : '→ ' + String(ek === undefined ? '' : ek).slice(0, 400)); };
  const gor = (p, ad) => p.screenshot({ path: path.join(R, 'kura-soru-' + ad + '.png') }), dug = '.slide.on .ksor:visible';
  const sayfa = async (p, n) => { await p.evaluate(x => { location.hash = '#' + x; }, n); await t(p, 380); };
  // Her slayt: düğme yeri, boyu, slayt sığıyor mu
  const tara = async (p, ad) => {
    const n = await p.locator('.slide').count(), kotu = []; let soru = 0, kucuk = 0;
    for (let i = 1; i <= n; i++) {
      await sayfa(p, i);
      const o = await p.evaluate(() => {
        const s = document.querySelector('.slide.on .sl'), g = e => e && e.offsetWidth > 0, b = [...s.querySelectorAll('.ksor')].filter(g), q = s.querySelector('.hand') || [...s.querySelectorAll('.qbig')].find(e => /\?\s*(Kura çek)?$/.test(e.textContent.trim())), r = b[0] && b[0].getBoundingClientRect(), a = s.getBoundingClientRect();
        return { soru: !!q, dug: b.length, son: !b[0] || !b[0].nextSibling, boy: r ? r.height : 44, ic: !r || (r.left >= a.left - 1 && r.right <= a.right + 1 && r.bottom <= a.bottom + 1), tasma: [s.scrollHeight - s.clientHeight, s.scrollWidth - s.clientWidth], olcek: +getComputedStyle(s).getPropertyValue('--olcek') || 1, tur: s.className };
      });
      if (o.soru) soru++; if (o.olcek < 0.7) kucuk++;
      const tel = p.viewportSize().width < 640;
      if ((o.soru && o.dug !== 1) || (!o.soru && o.dug && !/gorev|sl-soru|sl-tartis/.test(o.tur)) || !o.son || o.boy < 43.5 || o.tasma[1] > 2 || (!tel && (o.tasma[0] > 2 || !o.ic))) kotu.push([i, JSON.stringify(o)]);
    }
    T(`${ad}: ${soru} soruda düğme var, slaytlar sığıyor`, soru > 0 && !kotu.length, kotu.join(' | ')); if (kucuk) console.log('   çok küçülen sayfa', kucuk);
  };

  // Öğrenci bugün giriş yapar: kurada adı çıkabilsin
  const og = await ac(1, null, TAH); await git(og, 'portfolyo.html', 2500);

  const g = await ac(0, K + '03', TAH); await git(g, 'tahta-robotik-3.html?sube=' + K + 'a1', 2500);
  T('“Parmak kaldır” sorusu kalmadı', !/Parmak kaldır:/.test(await g.evaluate(() => document.querySelector('.stage').textContent)));
  await sayfa(g, 2); T('soru “Kura sorusu” diye başlıyor', /^Kura sorusu:/.test(await m(g, '.slide.on .hand')), await m(g, '.slide.on .hand')); await gor(g, '1-tahta');
  await g.click(dug); T('kutu açıldı, sayfa çevrilmedi', await g.locator('.kpanel').isVisible() && /^2 \//.test(await m(g, '#cnt')), await m(g, '#cnt'));
  const cikan = async n => { await g.waitForFunction(x => document.querySelectorAll('.kpanel .kliste li').length === x && !document.querySelector('.knum.spin'), n, { timeout: 15000 }).catch(() => {}); return m(g, '.kpanel .knum'); };
  const ad = await cikan(1); T('tek basışla çekildi, öğrencinin adı çıktı', /Deneme|Örnek|Uzunsoyadlı/.test(ad), ad); await t(g, 900); await gor(g, '2-cekildi');
  await g.keyboard.press('Escape'); T('Esc kapattı', !await g.locator('.kpanel').isVisible());
  await g.keyboard.press(' '); await t(g, 400); T('boşluk tuşu sayfayı çeviriyor, kura açmıyor', /^3 \//.test(await m(g, '#cnt')) && !await g.locator('.kpanel').isVisible(), await m(g, '#cnt'));
  await sayfa(g, 2); await g.evaluate(() => { const b = document.querySelector('.slide.on .ksor'); b.click(); b.click(); }); await cikan(1); await t(g, 2600); T('çift basış iki ad çekmedi', await g.locator('.kpanel .kliste li').count() <= 2 && !await g.locator('.knum.spin').count(), await m(g, '.kpanel .kdone')); await g.click('.kpanel .tx');
  await g.emulateMedia({ media: 'print' }); T('baskıda düğme yok', await g.locator('.ksor:visible').count() === 0); await g.emulateMedia({ media: 'screen' });

  // Öbür dersler, akıllı tahta boyları ve telefon: zümre başkanı hepsini açar
  const gez = async (boy, ad, l) => { const p = await ac(0, K + '08', boy); for (const y of l) { await git(p, y + '.html', 1800); await tara(p, ad + ' ' + y); if (boy === TEL) T('telefonda sayfa yana taşmaz ' + y, await tas(p) <= 0, await tas(p)); } await p.context().close(); };
  await Promise.all([gez(TAH, '1366', ['tahta-robotik-1', 'tahta-robotik-16', 'tahta-dijital-4', 'tahta-dijital-8', 'tahta-tasarim-13', 'tahta-tasarim-28', 'tahta-mbot-1']), gez(BUY, '1920', ['tahta-robotik-3', 'tahta-dijital-8', 'tahta-tasarim-13', 'tahta-mbot-7']), gez(TEL, 'telefon', ['tahta-dijital-8', 'tahta-robotik-3'])]);
  const v = await ac(0, K + '08', TAH); await git(v, 'tahta-dijital-8.html', 1800); await sayfa(v, 1); await gor(v, '3-acilis'); await sayfa(v, 6); await gor(v, '4-video'); await sayfa(v, 3); await gor(v, '5-kavram');
  const tl = await ac(0, K + '08', TEL); await git(tl, 'tahta-dijital-8.html', 1800); await sayfa(tl, 2); await gor(tl, '6-telefon');

  // Öğrencide düğme yok, soru duruyor
  await git(og, 'tahta-robotik-3.html', 2500); await sayfa(og, 2); T('öğrencide düğme yok', await og.locator('.ksor:visible').count() === 0); T('öğrencide soru duruyor', /Kura sorusu:/.test(await og.evaluate(() => document.querySelector('.slide.on').textContent)));
  console.log(kusur ? `SONUÇ: ${kusur} KUSUR` : 'SONUÇ: HEPSİ GEÇTİ'); if (kusur) process.exit(1);
};
