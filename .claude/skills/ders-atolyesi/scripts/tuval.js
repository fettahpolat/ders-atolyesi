/* Kod Tuvali (docs/MIMARI.md 6.62): motor, çeviri ve 12 projenin çözümü. Çalıştırma: node .claude/skills/ders-atolyesi/scripts/tuval.js */
const yol = require('path').join(__dirname, '..', '..', '..', '..', 'js') + '/';
const M = require(yol + 'tuval-motor.js'), P = require(yol + 'tuval-proje.js'), D = require(yol + 'orman-dil.js');
let n = 0, kotu = 0; const ok = (a, b) => { n++; if (!b) { kotu++; console.log('  HATA', a); } };
const B = P.B, kos = (yig, par, yer, sn, dene, sur) => { const j = P.kayit(yig), W = M.dunya(par, yer), c = [], K = M.kosucu(W, P.oku(j), x => c.push(x)); let l = (dene || []).slice();
  while (W.t < sn && !K.bitti) { while (l.length && l[0][0] <= W.t) { const d = l.shift(); if (d[1] === 'dugme') W.dugme.push(d[2]); if (d[1] === 'kol') { W.kum.l = d[2]; W.kum.r = d[3]; } if (d[1] === 'kart') { const k = W.kart[d[2]], g = M.goz(W); if (d[3] === undefined) { W.kart.forEach((x, i) => { if (i !== d[2] && Math.hypot(x.x - g.x, x.y - g.y) < 16) x.x = 8, x.y = 92; }); k.x = g.x; k.y = g.y; } else { k.x = d[3]; k.y = d[4]; } } } if (sur) sur(W); K.adim(); }
  return { W, K, c, j }; };
/* kumandayla karta sürer: önce karta döner, sonra gider, yaklaşınca bırakır */
const kartaSur = W => { const k = W.kart[0], A = W.araba, u = Math.hypot(k.x - A.x, k.y - A.y), f = M.norm(Math.atan2(k.y - A.y, k.x - A.x) * 180 / Math.PI - A.a), d = M.kis(f, -25, 25); if (u < 6) { W.kum.l = W.kum.r = 0; return; } const h = Math.abs(f) > 15 ? 0 : 50; W.kum.l = h + d; W.kum.r = h - d; };
P.PROJE.forEach(p => { const r = kos(p.b(), p.par, p.yer, 25, p.dene, p.kod === 'kumanda' ? kartaSur : null); ok(p.kod + ' kazanım sayısı', p.adim.length >= 2 && p.degis.length === 2);
  p.adim.forEach(a => ok(p.kod + ': ' + a[0], a[1](r.W, p, r.j)));
  const b = kos([[B('basla')]], p.par, p.yer, 1), z = p.adim.filter(a => a[1](b.W, p, b.j)); ok(p.kod + ' boş programla hiçbir adım tamam olmasın: ' + z.map(a => a[0]), !z.length);
  ok(p.kod + ' parçaları yeter', P.parcalar(P.oku(r.j)).every(c => p.par.includes(c))); const py = P.python(P.oku(r.j), D.yaz); ok(p.kod + ' Python metni', py.length > 20 && !/undefined|\[object|NaN/.test(py)); });
let r = kos([[B('basla'), B('git', null, { N: 2, V: 50 }), B('don', { Y: '-1' }, { N: 90, V: 40 })]], ['araba'], { araba: { x: 30, y: 50, a: 0 } }, 20); ok('2 tur 35 cm', Math.abs(r.W.araba.x - 65.2) < 2); ok('sola 90', Math.abs(r.W.araba.yaw + 90) < 1.5); ok('program bitti', r.K.bitti);
r = kos([[B('basla'), B('git', null, { N: 20, V: 90 })]], ['araba'], null, 30); ok('masadan düşmez', r.W.araba.x <= M.EN - 9 && r.W.olay.some(o => o.tip === 'kenar'));
r = kos([[B('basla'), B('msur', null, { V: 50 })]], ['motor'], null, 3); ok('sürekli dönen motor programı açık tutar', !r.K.bitti && r.W.motor.ileri > 800); r.K.dur(); ok('dur motoru durdurur', !r.W.motor.k);
r = kos([[B('basla'), B('mac', null, { N: 90, V: 50 }), B('mac', null, { N: -30, V: 50 })]], ['motor'], null, 9); ok('açıya kısa yoldan', Math.abs(r.W.motor.aci + 30) < 1);
r = kos([[B('basla'), B('haber', { H: 'mavi' }), B('msn', null, { N: 1, V: 50 })], [B('ohaber', { H: 'mavi' }), B('git', null, { N: 1, V: 50 })]], ['motor', 'araba'], null, 1); ok('haberle aynı anda iki iş', r.W.motor.ileri > 100 && r.W.araba.yol > 5);
r = kos([[B('basla'), B('tekrar', null, { N: 5 }, { G: [B('art', { A: 'puan' }, { N: 2 }), B('eger', null, { K: B('kars', { O: '==' }, { A: B('var', { A: 'puan' }), B: 6 }) }, { G: [B('kir')] })] }), B('yaz', null, { N: B('var', { A: 'puan' }) })]], [], null, 5); ok('döngüden çık', r.c[0] === '6');
r = kos([[B('basla'), B('hep', null, null, { G: [] })]], [], null, 2); ok('boş sonsuz döngü kilitlemez', r.W.t >= 2);
r = kos([[B('basla'), B('hep', null, null, { G: [B('son')] }), B('yaz', null, { N: 1 })]], [], null, 2); ok('programı durdur', r.K.bitti && !r.c.length);
let h = null; try { kos([[B('basla'), B('yaz', null, { N: B('islem', { O: '/' }, { A: 1, B: 0 }) })]], [], null, 2); } catch (e) { h = e; } ok('sıfıra bölme anlatılır', h instanceof M.Hata && /Sıfır/.test(h.message));
h = null; try { kos([[B('basla'), B('git', null, { N: 1, V: 0 })]], ['araba'], null, 2); } catch (e) { h = e; } ok('hız 0 anlatılır', h instanceof M.Hata);
r = kos([[B('okol', { K: 'r', Y: 'birak' }), B('yaz', null, { N: 1 })]], ['kumanda'], null, 2, [[1, 'kol', 0, 50], [1.5, 'kol', 0, 0]]); ok('bırakılınca yalnız bir kez', r.c.length === 1);
const y = M.yerDuzelt({ kart: [{ r: 'RED', x: 1e9, y: 'a' }, { r: 'KOTU' }, null], araba: { x: 'x' }, uc: '<b>' }); ok('bozuk masa kaydı düzelir', y.kart.length === 1 && y.kart[0].x === 160 && y.uc === 'pervane' && y.araba.x === 26);
const t = P.oku(P.kayit([[B('basla'), B('git', null, { N: 2, V: 50 }), B('mderece', null, { N: B('rast', null, { A: 1, B: 9 }), V: 50 })]])); ok('tek program taşınır', P.tasinir(t)); const m = M.tasi(P.python(t, D.yaz)); ok('taşıma başlığı', /araba = le\.DoubleMotor/.test(m) && /motor = le\.SingleMotor/.test(m) && /import random/.test(m) && !/ColorSensor/.test(m));
ok('olaylı program taşınmaz', !P.tasinir(P.oku(P.kayit([[B('odugme', { C: 'motor' })]]))));
if (process.argv[2] === 'py') { P.PROJE.forEach(p => console.log('## ' + p.kod + '\n' + P.python(P.oku(P.kayit(p.b())), D.yaz))); require('fs').writeFileSync('/tmp/t.py', m); }
console.log(kotu ? kotu + ' HATA / ' + n : n + ' deneme geçti'); process.exit(kotu ? 1 : 0);
