// kitap.html -> PDF, kontrol görüntüleri ve sunum görselleri. Kullanım: node bas.js [cikti klasoru]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const cik = process.argv[2] || path.join(__dirname, 'gecici'); fs.mkdirSync(cik + '/img', { recursive: true });
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
  s.on('pageerror', e => console.log('HATA', e.message));
  await s.goto('file://' + __dirname + '/kitap.html'); await s.waitForSelector('body[data-hazir]');
  // Taşma ve tanınmayan blok denetimi
  console.log(JSON.stringify(await s.evaluate(() => { const h = [];
    document.querySelectorAll('.s').forEach((e, i) => { const c = e.querySelector('.ic'), d = c.scrollHeight - c.clientHeight, son = c.lastElementChild.getBoundingClientRect().bottom, bos = Math.round(c.getBoundingClientRect().bottom - son);
      const kul = [...c.children].reduce((a, k) => a + k.getBoundingClientRect().height, 0) / c.getBoundingClientRect().height; h.push(`s${i + 1} z=${e.dataset.z} dolu=${kul.toFixed(2)}` + (d > 1 ? ` TASMA ${d}px` : ''));
      e.querySelectorAll('.iki>div,.k,.mini,.kod,td').forEach(k => { if (k.scrollWidth > k.clientWidth + 2) h.push(`s${i + 1} EN ${k.className} ${k.scrollWidth - k.clientWidth}`) }) });
    document.querySelectorAll('.sbs').forEach(x => { if (x.querySelector('.sb3-obsolete')) h.push('BLOK? ' + x.dataset.kod);
      if (x.clientWidth < x.getAttribute('width') * .97) h.push('KUCULDU ' + Math.round(x.getAttribute('width') - x.clientWidth) + ' ' + x.dataset.kod.slice(0, 50)) });
    return h }), null, 0));
  await s.pdf({ path: cik + '/kitap.pdf', preferCSSPageSize: true, printBackground: true });
  if (process.argv[3]) { // sunum için saydam görseller
    const r = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
    await r.goto('file://' + __dirname + '/kitap.html'); await r.waitForSelector('body[data-hazir]');
    const l = await r.evaluate(() => { const l = {}; document.querySelectorAll('svg[data-img]').forEach(e => l[e.dataset.img] = 1);
      window.depo = {}; document.querySelectorAll('svg[data-img]').forEach(e => { if (!depo[e.dataset.img]) depo[e.dataset.img] = e.cloneNode(true) });
      document.querySelectorAll('.s').forEach(e => e.remove()); document.body.style.background = 'transparent';
      document.body.insertAdjacentHTML('beforeend', '<div id="t" style="display:inline-block"></div>'); return Object.keys(l) });
    for (const a of l) { await r.evaluate(a => { const e = depo[a], v = e.classList.contains('sbs'); t.replaceChildren(e); e.style.cssText = 'position:static;display:block;max-width:none;max-height:none;height:auto;width:' + (v ? e.getAttribute('width') * 2 + 'px' : a.startsWith('ikon') ? '420px' : '1000px') }, a);
      await (await r.$('#t')).screenshot({ path: `${cik}/img/${a}.png`, omitBackground: true, timeout: 5000 }) }
    console.log(l.length, 'gorsel');
  }
  await b.close();
})();
