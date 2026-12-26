// Ekran etkinlikleri (js/etkinlik/atolye.json, MIMARI 6.61): her görev çözülebiliyor mu, doğru cevap kabul, yanlış cevap ret ediliyor mu. Tarayıcı istemez.
// node .claude/skills/ders-atolyesi/scripts/ekran.js   ·   COZUM(g) bir görevin doğru cevabını verir; tarayıcı denemesi de bunu kullanır.
const M = require('../../../../js/ekran-motor.js'), V = require(process.env.VERI || '../../../../js/etkinlik/atolye.json');
let kusur = 0, n = 0;
const olmali = (ad, k, ek) => { n++; if (!k) { kusur++; console.log('KUSUR ' + ad + (ek === undefined ? '' : ' | ' + JSON.stringify(ek))); } };
// En az kartla çözüm: haritaların ortak durumu üstünde genişlik öncelikli arama
function programAra(G, enc) {
  const no = Array.isArray(G.m[0]) ? G.m.length : 1; let q = [[]]; const g = new Set();
  for (let d = 0; d < enc && q.length; d++) {
    const y = [];
    for (const p of q) for (const k of G.p) {
      const a = [...p, k]; let iz = '', ok = true;
      for (let i = 0; i < no && ok; i++) { const r = M.yurut(G, a, i), s = r.iz[r.iz.length - 1]; ok = !r.hata; iz += [s.r, s.c, s.y, [...new Set(r.boya)].sort()] + ';'; }
      if (!ok || g.has(iz)) continue; g.add(iz);
      if (M.denet({ ...G, iyi: 0 }, { p: a }).ok) return a; y.push(a);
    }
    q = y;
  }
  return null;
}
function haritaKur(G) { // geçerli bir öğrenci haritası: başlangıç sol üst, hedef sağ alt, engeller yolu kapatmaz
  const h = { '0,0': 'S', [(G.boy - 1) + ',' + (G.en - 1)]: 'G' }, e = Object.keys(G.du), o = Object.keys(G.od || {}); let k = 0, t = 0;
  for (let r = 0; r < G.boy; r++) for (let c = 0; c < G.en; c++) {
    const a = r + ',' + c; if (h[a]) continue;
    if (k < G.enaz[0]) { h[a] = e[k % e.length]; if (M.enKisa({ m: M.haritaSatir(G, { h }), du: G.du }) === null) delete h[a]; else k++; } else if (t < G.enaz[1]) h[a] = o[t++ % o.length];
  }
  return { h };
}
function COZUM(g, E) {
  const G = g.kay != null && E ? { ...g, m: M.haritaSatir(E.g[g.kay], haritaKur(E.g[g.kay])), du: E.g[g.kay].du, iyi: 0 } : g;
  if (g.t === 'izgara') {
    if (!g.kilit) return { p: programAra(G, g.enc || 20) };
    const p = g.hz.slice(); const ara = (b, k) => { if (M.denet(G, { p }).ok) return true; if (!k) return false; for (let i = b; i < p.length; i++) { const e = p[i]; for (const x of g.p) if (x !== e) { p[i] = x; if (ara(i + 1, k - 1)) return true; } p[i] = e; } return false; };
    for (let k = 1; k <= 2; k++) if (ara(0, k)) return { p, degisen: k }; return { p: null };
  }
  if (g.t === 'yer') { const y = {}, kul = {}; g.r.forEach((s, r) => s.h.forEach((h, c) => { if (typeof h === 'string') return; const k = Object.keys(g.k); y[r + ',' + c] = h.c ? h.c.find(x => !g.tepsi || (kul[x] || 0) < g.tepsi.filter(q => q === x).length) || h.c[0] : s.per ? k[c % s.per] : k[c % k.length]; kul[y[r + ',' + c]] = (kul[y[r + ',' + c]] || 0) + 1; })); return { y }; }
  if (g.t === 'esle') return { e: Object.fromEntries(g.a.map((_, i) => [i, i])) };
  if (g.t === 'piksel') return { p: g.serbest ? 'S'.repeat(12).padEnd(g.en * g.boy, 'B') : g.kod.map(M.pikselAc).join('') };
  if (g.t === 'sayi') return { v: M.sayiGoz(g) };
  if (g.t === 'sec') return { c: g.q.map(q => [q.d, 1]) };
  if (g.t === 'izle') return { n: g.yol.length };
  if (g.t === 'agac') return { i: g.k.length };
  if (g.t === 'sirala') { const s = M.siralaBas(g); let k = 0; while (!s.b && k++ < 99) M.siralaAdim(g, s, g.l[s.s[s.j]].d > g.l[s.s[s.j + 1]].d); return s; }
  if (g.t === 'zar') return { z: g.tur.map(() => [1, 0]) };
  if (g.t === 'harita') return haritaKur(g);
  if (g.t === 'ciz') return { c: [['#111', 4, 100, 100, 500, 300]] };
  if (g.t === 'form') return { f: Object.fromEntries(g.l.map((a, i) => [i, a.o ? 0 : 'Deneme'])) };
  if (g.t === 'tahta') return { t: Object.fromEntries(Array.from({ length: g.enaz }, (_, i) => [i * 3 + 2, Object.keys(g.oz)[i % 5]])) };
  if (g.t === 'oyna') return { bitti: 1 };
  return {};
}
module.exports = { COZUM, V, M };
if (require.main !== module) return;
const kodlar = new Set();
for (const E of V.etkinlik) {
  olmali(E.k + ' kodu bir kez', !kodlar.has(E.k)); kodlar.add(E.k); olmali(E.k + ' en az 2 görev', E.g.length >= 2, E.g.length);
  E.g.forEach((g, i) => {
    const ad = `${E.k} görev ${i + 1} (${g.t})`, c = COZUM(g, E), G = g.kay != null ? { ...g, m: M.haritaSatir(E.g[g.kay], haritaKur(E.g[g.kay])), du: E.g[g.kay].du } : g;
    olmali(ad + ' yönerge kısa', g.y && g.y.length <= 110, g.y.length);
    if (g.t === 'izgara') {
      olmali(ad + ' çözülüyor', !!c.p, c); if (!c.p) return;
      if (g.iyi) olmali(ad + ' en az kart sayısı doğru', c.p.length === g.iyi, [c.p.join(' '), g.iyi]);
      if (g.enc) olmali(ad + ' kart yeri yetiyor', c.p.length <= g.enc, c.p);
      if (g.hz) olmali(ad + ' verilen kod gerçekten hatalı ya da uzun', !M.denet(G, { p: g.hz }).ok);
      if (g.kilit) { const m = g.y.match(/(\d) (hata|ok) /); olmali(ad + ' hata sayısı yönergedeki gibi', !m || +m[1] === c.degisen, [g.y, c]); }
      (g.m && Array.isArray(g.m[0]) ? g.m : [G.m]).forEach(m => olmali(ad + ' satırlar eşit', m.every(s => s.length === m[0].length), m));
    }
    if (g.t === 'izle') {
      const h = M.harita(g); olmali(ad + ' satırlar eşit', g.m.every(s => s.length === g.m[0].length), g.m); let k = h.bas;
      g.yol.forEach((q, j) => { olmali(ad + ' yol boş kareden', !h.engel(q[0], q[1]), q); if (!g.kod || g.kod.length === g.yol.length && g.kod.every(x => /^[rlud]$/.test(x))) { olmali(ad + ' yol bitişik', Math.abs(q[0] - k[0]) + Math.abs(q[1] - k[1]) === 1, [k, q]); if (g.kod) olmali(ad + ' kod yolla aynı', M.yurut(g, g.kod.slice(0, j + 1)).iz.slice(-1)[0].r === q[0] && M.yurut(g, g.kod.slice(0, j + 1)).iz.slice(-1)[0].c === q[1], [g.kod[j], q]); } k = q; });
      olmali(ad + ' hedefte biter', String(k) === String(h.son), k);
      if (g.kural) { let p = h.bas, asagi = /EĞER aşağıda/.test(g.kural); for (const q of g.yol) { const e = asagi ? [1, 0] : [0, 1], x = asagi ? [0, 1] : [1, 0], y = h.engel(p[0] + e[0], p[1] + e[1]) ? x : e; olmali(ad + ' kurala uyuyor', p[0] + y[0] === q[0] && p[1] + y[1] === q[1], [p, q]); p = q; } }
    }
    if (g.t === 'yer') { g.r.forEach(s => s.h.forEach(h => (typeof h === 'string' ? [h] : h.c || []).forEach(x => olmali(ad + ' kart var: ' + x, !!g.k[x])))); if (g.tepsi) { const ist = {}; Object.values(c.y).forEach(x => ist[x] = (ist[x] || 0) + 1); for (const x in ist) olmali(ad + ' tepside yeter: ' + x, g.tepsi.filter(q => q === x).length >= ist[x]); } }
    if (g.t === 'esle') olmali(ad + ' sağ taraf tekrarsız', new Set(g.b).size === g.b.length && new Set(g.a).size === g.a.length);
    if (g.t === 'piksel' && !g.serbest) g.kod.forEach((k, j) => olmali(ad + ' satır ' + (j + 1) + ' boyu', M.pikselAc(k).length === g.en, k));
    if (g.t === 'agac') g.k.forEach(k => olmali(ad + ' yaprak: ' + k.a, typeof M.agacDal(g.a, k.y) === 'string'));
    if (g.t === 'sirala') olmali(ad + ' başta karışık, sonda sıralı', g.l.some((x, j) => j && x.d < g.l[j - 1].d) && c.s.every((x, j) => !j || g.l[x].d > g.l[c.s[j - 1]].d));
    if (g.t === 'zar') g.tur.forEach(t => olmali(ad + ' zarın altı yüzü', t.o.flatMap(o => o.n).sort().join('') === '123456', t.ad));
    if (['oyna', 'sertifika', 'zar'].includes(g.t)) return;
    olmali(ad + ' doğru cevap kabul', M.denet(G, c).ok, [M.denet(G, c), c]); olmali(ad + ' boş cevap ret', !M.denet(G, {}).ok);
  });
}
// Yönergedeki kart sayısı ("Tek kart", "2 kartla") gerçek hedefle aynı
for (const E of V.etkinlik) E.g.forEach((g, i) => { const m = g.t === 'izgara' && g.y.match(/(Tek|yalnız \d+|\d+)(?: döngü)? kart/i); if (m && g.iyi) olmali(E.k + '/' + (i + 1) + ' yönergedeki kart sayısı', (parseInt(m[1].replace(/\D/g, ''), 10) || 1) === g.iyi, g.y); });
// Masa oyunu her zaman biter ve sayılar sınırda kalır
let r = 7; const rz = () => (r = (r * 48271) % 2147483647) % 6 + 1, ETK = Object.keys(M.ETKI);
for (let i = 0; i < 300; i++) { const T = {}, K = {}; ['c', 'y', 'i', 'z', 'b'].forEach(x => K[x] = ETK[(rz() * 7 + rz()) % ETK.length]); for (let j = 1; j < 24; j++) if (rz() < 3) T[j] = 'cyizb'[rz() % 5]; const m = M.masaBas(); let k = 0; while (m.son === null && k++ < 3000) M.masaAt(m, T, K, rz()); olmali('masa oyunu biter ' + i, m.son !== null && m.o.every(o => o.k >= 0 && o.k <= 24 && o.y >= 0), [T, K]); }
console.log(kusur ? kusur + ' kusur, ' + n + ' deneme' : 'Ekran etkinlikleri: ' + V.etkinlik.length + ' etkinlik, ' + V.etkinlik.reduce((t, e) => t + e.g.length, 0) + ' görev, ' + n + ' denemenin hepsi geçti.'); if (kusur) process.exit(1);
