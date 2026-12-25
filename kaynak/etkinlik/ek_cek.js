// ek_kagitlar.html içindeki kâğıtların resmini ve öge yerlerini çıkarır: node ek_cek.js <çıktı klasörü>
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), D = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 900 }, deviceScaleFactor: 2.5 });
  p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto('file://' + path.resolve(__dirname, 'ek_kagitlar.html')); await p.evaluate(() => document.fonts.ready);
  const V = [];
  for (const el of await p.$$('.s')) {
    const v = await el.evaluate(s => { const r0 = s.getBoundingClientRect(), r = e => { const q = e.getBoundingClientRect(); return [q.left - r0.left, q.top - r0.top, q.width, q.height].map(x => Math.round(x * 10) / 10); };
      const K = [...s.querySelectorAll('[data-k]')], ks = K.map(e => e.dataset.k);
      const o = { k: s.dataset.kod, o: +s.dataset.o, ad: s.dataset.ad, ip: s.dataset.ipucu, w: r0.width, h: Math.round(r0.height * 10) / 10,
        K: K.map(e => [...r(e), e.dataset.ad, e.dataset.tip || '', '']), Y: [...s.querySelectorAll('[data-y]')].map(e => [...r(e), e.dataset.y ? e.dataset.y.split(' ').map(x => ks.indexOf(x)) : 0, '', '']),
        T: [...s.querySelectorAll('[data-t]')].map(e => [...r(e), e.dataset.t ? [e.dataset.t] : 0, e.dataset.tur || '']), M: [...s.querySelectorAll('[data-m]')].map(e => { const m = e.dataset.m.split(':'); return [...r(e), +m[0], m[1] === '+' ? 1 : -1]; }), P: [], L: [], R: [] };
      if (s.id === 'e30-1') { const d = r(s.querySelector('#dis')), i = r(s.querySelector('#ic')); o.K.push([i[0] + 1, i[1] + 1, i[2] - 2, i[3] - 2, 'İç çark', 'd', '']); o.Y.push([d[0] + 43, d[1] + 43, 204, 204, [0], 'd', '']); }
      return o; });
    V.push(v); await el.screenshot({ path: path.join(D, v.k + '.png') });
  }
  fs.writeFileSync(path.join(D, 'ek.json'), JSON.stringify(V)); console.log(V.map(v => v.k + ' ' + v.h).join(', ')); await b.close(); })();
