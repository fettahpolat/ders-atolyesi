// PolatCraft haftanın görevi (MIMARI 6.58.3), sayfasız deneme: her görev baştan sona çözülür, hiçbir adım çözülmeden bitmiş sayılmaz.
// node .claude/skills/ders-atolyesi/scripts/polatcraft-gorev.js
const path = require('path'), KOK = path.resolve(__dirname, '../../../..'), D = require(KOK + '/js/pc-dunya.js'), M = require(KOK + '/js/pc-macera.js'), G = require(KOK + '/js/pc-gorev.js');
let n = 0, kusur = 0; const ol = (k, ad) => { n++; if (!k) { kusur++; console.log('KALDI ' + ad); } };
const X0 = 100, Y0 = 41, Z0 = 100; // zemin 40'ta çimen, altında toprak, 36'dan aşağısı taş

function dunya() {
  const w = {}, s = { k: [], n: {}, a: {}, o: {}, s: {} }, P = { x: 0, y: 200, z: 0 }, an = (...p) => p.join();
  const blok = (x, y, z) => { const v = w[an(x, y, z)]; return v !== undefined ? v : y > 40 ? 0 : y === 40 ? 4 : y > 36 ? 3 : 2; };
  const parca = (x, y, z) => { const b = blok(x, y, z), e = M.es(b), l = [[x, y, z, b]]; if (e === 'kapi') [-1, 1].forEach(i => { if (M.es(blok(x, y + i, z)) === 'kapi') l.push([x, y + i, z, blok(x, y + i, z)]); }); return l; };
  function yaz(l, elle) {
    const o = G.olaylar(l, blok); Object.keys(o).forEach(a => { s.n[a] = (s.n[a] || 0) + o[a]; });
    const yer = []; for (let i = 0; i < l.length; i += 4) { const a = an(l[i], l[i + 1], l[i + 2]); if (elle && l[i + 3] && !s.k.some(p => an(...p) === a)) s.k.push([l[i], l[i + 1], l[i + 2]]); w[a] = l[i + 3]; yer.push([l[i], l[i + 1], l[i + 2]]); }
    s.k = s.k.filter(p => blok(...p)); if (elle !== 'dur') { const d = M.devre(blok, yer, parca); if (d && d.length) yaz(d, false); }
  }
  // q: göreve göre yer: sağ, yukarı, ileri
  const W = {
    s, P, blok, koy: l => l.forEach(q => yaz([X0 + q[0], Y0 + q[1], Z0 + q[2], q[3]], true)), kir: (a, b, c) => yaz([X0 + a, Y0 + b, Z0 + c, 0], true),
    cevir: (a, b, c) => { const x = X0 + a, y = Y0 + b, z = Z0 + c; yaz([x, y, z, blok(x, y, z) ^ 1], false); }, olay: (ad, k) => { s.n[ad] = (s.n[ad] || 0) + (k || 1); }, ham: (l, elle) => yaz(l, elle),
    git: (a, b, c) => { P.x = X0 + a + 0.5; P.y = Y0 + b; P.z = Z0 + c + 0.5; bak(); }, sandik: (a, ic) => { s.s[an(X0 + a[0], Y0 + a[1], Z0 + a[2])] = ic; },
    c: () => ({ b: blok, K: s.k, n: s.n, P, a: s.a, o: s.o, s: s.s })
  };
  let f = null; const bak = () => { if (f) { const r = f(W.c()); W.son = r; if (r[0] >= r[1]) W.oldu = true; } }; W.bak = bak; W.adim = g => { f = g; s.n = {}; s.a = {}; W.oldu = false; };
  return W;
}
const sat = (b, l) => l.map(p => [p[0], p[1], p[2], b]), hat = (b, m, k = 0, z = 0) => Array.from({ length: m }, (_, i) => [k + i, 0, z, b]), kutu = (w, h, d, b, x0 = 0, z0 = 0) => { const l = []; for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) l.push([x0 + x, y, z0 + z, b]); return l; };
const tarla = w => { w.koy([[0, -1, 0, 212]]); }, buyut = (w, x) => { w.ham([X0 + x, Y0, Z0, 214], false); w.ham([X0 + x, Y0, Z0, 215], false); }, topla = (w, x) => w.ham([X0 + x, Y0, Z0, 213], true);
const yuru = (w, l) => l.forEach(p => w.git(...p)), agac = (w, x) => { w.ham([X0 + x, Y0, Z0, 11, X0 + x, Y0 + 1, Z0, 11], false); };
const kare = kapi => { const l = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (!i || !j || i === 4 || j === 4) l.push([i, 0, j, kapi && i === 2 && !j ? 126 : 125]); return l; };
const kule = (x, h) => Array.from({ length: h }, (_, y) => [x, y, 0, 54]);
const devreVe = w => w.koy([[1, 0, 0, 234], [0, 0, 0, 226], [2, 0, 0, 226]]);
const COZ = {
  sira: [tarla, w => w.koy([[0, 0, 0, 213]]), w => buyut(w, 0), w => topla(w, 0), 0, w => { for (let i = 0; i < 3; i++) { buyut(w, 0); topla(w, 0); } }],
  komut: [w => w.koy([[0, 0, 0, 48]]), w => w.koy([[5, 0, 0, 54]]), w => w.koy([[5, 1, -3, 50]]), 0, w => yuru(w, [[5, 2, -3], [0, 1, 0], [5, 2, -3]])],
  yol: [w => w.koy([[0, 0, 0, 48]]), w => w.koy(hat(58, 3, 1)), w => w.koy([[3, 0, 1, 58], [3, 0, 2, 58]]), w => w.koy([[4, 0, 2, 58], [5, 0, 2, 52]]), 0, w => yuru(w, [[0, 1, 0], [5, 1, 2]])],
  kisa: [w => w.koy([[0, 0, 0, 48], [4, 0, 3, 52]]), w => w.koy([[0, 0, 1, 58], [0, 0, 2, 58], [0, 0, 3, 58], [0, 0, 4, 58], [1, 0, 4, 58], [2, 0, 4, 58], [3, 0, 4, 58], [4, 0, 4, 58]]), w => { [[0, 0, 4], [1, 0, 4], [2, 0, 4], [3, 0, 4], [4, 0, 4]].forEach(p => w.kir(...p)); w.koy([[1, 0, 3, 58], [2, 0, 3, 58], [3, 0, 3, 58]]); }, 0],
  hata: [w => w.koy([[0, 0, 0, 226], [1, 0, 0, 224], [2, 0, 0, 224], [4, 0, 0, 232]]), w => w.cevir(0, 0, 0), 0, w => w.koy([[3, 0, 0, 224]]), w => { w.cevir(0, 0, 0); w.cevir(0, 0, 0); }],
  piksel: [w => w.koy(sat(50, kutu(5, 5, 1, 0))), w => [[1, 3], [3, 3]].forEach(p => { w.kir(p[0], p[1], 0); w.koy([[p[0], p[1], 0, 59]]); }), w => [1, 2, 3].forEach(x => { w.kir(x, 1, 0); w.koy([[x, 1, 0, 59]]); }), 0, w => w.koy(kutu(4, 5, 1, 48, 10))],
  desen: [w => w.koy([0, 1, 2, 3].map(i => [i, 0, 0, i % 2 ? 54 : 50])), w => w.koy([4, 5, 6, 7].map(i => [i, 0, 0, i % 2 ? 54 : 50])), w => w.koy(Array.from({ length: 9 }, (_, i) => [i, 0, 5, i % 3 === 2 ? 58 : 48])), 0],
  icice: [w => w.koy(hat(50, 4)), w => w.koy(kutu(4, 1, 2, 50, 0, 1)), 0, w => w.koy(kutu(4, 2, 3, 50))],
  kare: [w => w.koy(hat(125, 5)), w => w.koy(kare()), 0, w => { w.kir(2, 0, 0); w.koy([[2, 0, 0, 126]]); }],
  muzik: [w => w.koy(hat(33, 4)), w => w.olay('nota', 4), w => { w.koy([[4, 0, 0, 228]]); w.cevir(4, 0, 0); }, w => w.olay('nota', 12), 0],
  kadar: [w => { for (let y = -1; y > -5; y--) w.kir(0, y, 0); w.kir(0, -5, 0); }, 0, w => w.koy(kule(3, 6)), 0],
  eger: [w => w.koy([[0, 0, 0, 226], [1, 0, 0, 232]]), w => w.cevir(0, 0, 0), w => w.koy([[-1, 0, 0, 237], [-1, 1, 0, 232]]), w => { w.cevir(0, 0, 0); w.cevir(0, 0, 0); }, 0],
  ve: [devreVe, w => w.koy([[1, 1, 0, 232]]), w => w.cevir(0, 0, 0), 0, w => w.cevir(2, 0, 0)],
  kilit: [devreVe, w => w.koy([[1, 1, 0, 232]]), w => w.cevir(0, 0, 0), 0, w => w.cevir(2, 0, 0), 0],
  alarm: [w => w.koy([[0, 0, 0, 230], [1, 0, 0, 224], [2, 0, 0, 224], [3, 0, 0, 232]]), w => w.cevir(0, 0, 0), w => { w.koy([[1, 0, 1, 33]]); w.olay('nota'); }, 0, w => w.koy([[6, 0, 0, 77], [6, 1, 0, 77]])],
  sirala: [w => w.koy([...kule(0, 1), ...kule(1, 2), ...kule(2, 3)]), w => w.koy([...kule(3, 4), ...kule(4, 5)]), 0],
  degisken: [w => w.koy([[0, 0, 0, 109]]), w => w.sandik([0, 0, 0], [305, 5]), w => w.sandik([0, 0, 0], [305, 8]), w => w.sandik([0, 0, 0], [305, 6]), 0],
  takas: [w => w.koy([[0, 0, 0, 109], [2, 0, 0, 109], [4, 0, 0, 109]]), w => { w.sandik([0, 0, 0], [329, 1]); w.sandik([2, 0, 0], [321, 1]); }, w => { w.sandik([0, 0, 0], []); w.sandik([4, 0, 0], [329, 1]); }, w => { w.sandik([0, 0, 0], [321, 1]); w.sandik([2, 0, 0], [329, 1]); w.sandik([4, 0, 0], []); }, 0],
  fonk: [w => w.koy([[0, 0, 0, 125], [0, 1, 0, 125], [0, 2, 0, 20]]), w => [3, 6, 9].forEach(x => w.koy([[x, 0, 0, 125], [x, 1, 0, 125], [x, 2, 0, 20]])), 0, w => w.koy(hat(18, 6, 0, 2))],
  trafik: [w => w.koy([[0, 0, 0, 226], [0, 0, 1, 232], [0, 0, 2, 48]]), w => w.koy([[2, 0, 0, 226], [2, 0, 1, 232], [2, 0, 2, 50], [4, 0, 0, 226], [4, 0, 1, 232], [4, 0, 2, 52]]), w => { w.cevir(0, 0, 0); w.cevir(0, 0, 0); w.cevir(2, 0, 0); w.cevir(2, 0, 0); w.cevir(4, 0, 0); }, 0],
  devre: [w => w.koy([[0, 0, 0, 226], [1, 0, 0, 224], [2, 0, 0, 224], [3, 0, 0, 224], [4, 0, 0, 232]]), w => w.cevir(0, 0, 0), w => w.koy([[2, 0, 1, 232]]), 0, w => { w.kir(2, 0, 0); w.koy([[2, 0, 0, 224]]); }],
  kopru: [w => w.koy(hat(16, 8)), w => yuru(w, [[0, 1, 0], [7, 1, 0]]), 0, w => w.koy(hat(125, 10, 0, 1)), w => w.koy([[0, 0, 3, 20], [5, 0, 3, 138]])],
  rampa: [w => w.koy(kutu(3, 1, 2, 18)), w => w.koy([[0, 0, -1, 67], [1, 0, -1, 67]]), w => w.koy([[1, 1, 1, 77], [1, 2, 1, 77]]), 0, w => yuru(w, [[0, 0.5, -1], [0, 1, 0]])],
  yesil: [w => w.koy([[0, 0, 0, 222], [6, 0, 0, 222], [12, 0, 0, 222]]), w => [0, 6, 12].forEach(x => agac(w, x)), w => w.koy(hat(36, 6, 0, 3)), 0, w => w.koy([[0, 0, 5, 144], [2, 0, 5, 145]])],
  park: [w => w.koy([...hat(125, 12), [12, 0, 0, 126]]), w => w.koy([[0, 0, 3, 144], [1, 0, 3, 164], [2, 0, 3, 168]]), w => w.koy(hat(20, 3, 0, 5)), w => { w.koy([[20, 0, 0, 222], [26, 0, 0, 222]]); agac(w, 20); agac(w, 26); }, w => w.koy(hat(31, 2, 0, 7)), 0],
  sinif: [w => w.koy([...hat(143, 4), ...hat(146, 4, 0, 1)]), w => w.koy([[0, 1, 0, 156], [1, 1, 0, 157]]), w => w.koy([...hat(62, 3, 0, 4), [0, 0, 6, 162]]), w => w.koy([[5, 0, 0, 160], [6, 0, 0, 160], [7, 0, 0, 206]]), 0],
  kup: [w => w.koy(kutu(2, 2, 2, 54)), w => w.koy(kutu(3, 3, 3, 54, 6)), 0, w => [0, 1, 2].forEach(z => w.kir(7, 1, z))],
  ayna: [w => w.koy(hat(58, 5)), w => w.koy([1, 2, 3].map(z => [0, 0, z, 54])), w => w.koy([1, 2, 3].map(z => [0, 0, -z, 54])), 0],
  klasor: [w => w.koy([[0, 0, 0, 109], [2, 0, 0, 109], [4, 0, 0, 109]]), w => w.sandik([0, 0, 0], [329, 1, 321, 1, 322, 2]), w => w.sandik([2, 0, 0], [301, 1, 313, 1, 311, 1]), w => w.sandik([4, 0, 0], [309, 1, 304, 1]), 0],
  ag: [w => w.koy([[0, 0, 0, 226], ...hat(224, 6, 1)]), w => w.koy([[1, 0, 1, 232], [4, 0, 1, 232], [6, 0, 1, 232]]), w => w.cevir(0, 0, 0), w => w.kir(3, 0, 0), 0, w => w.koy([[3, 0, 0, 224]])],
  kurye: [w => w.koy([...hat(223, 8), ...[1, 2, 3, 4].map(z => [7, 0, z, 223])]), w => w.koy([[0, 0, 1, 109], [8, 0, 4, 110]]), w => w.olay('vagon', 20.5), 0],
  uzak: [w => w.koy([[0, 0, 0, 226], ...hat(224, 8, 1), [9, 0, 0, 232]]), w => w.cevir(0, 0, 0), w => { for (let i = 0; i < 6; i++) w.cevir(0, 0, 0); }, 0],
  motor: [w => w.koy([[0, 0, 0, 239]]), w => w.koy([[0, 6, 0, 239]]), w => w.olay('asansor', 2), 0],
  far: [w => w.koy([[0, 0, 0, 237], [0, 1, 0, 232]]), w => w.koy([[1, 0, 0, 226]]), w => w.cevir(1, 0, 0), w => w.cevir(1, 0, 0), 0],
  ikis: [w => w.koy([[0, 0, 0, 226], ...hat(224, 3, 1), [4, 0, 0, 232]]), w => w.koy([[2, 1, 1, 77], [2, 0, 1, 77]]), w => w.cevir(0, 0, 0), 0],
  ikili: [w => w.koy([0, 1, 2, 3].flatMap(i => [[-i * 2, 0, 0, 232], [-i * 2, 0, 1, 226]])), w => { w.cevir(-4, 0, 1); w.cevir(0, 0, 1); }, w => { [0, 2, 4, 6].forEach(x => w.cevir(-x, 0, 1)); }, 0],
  karsi: [w => w.koy(hat(16, 6)), w => w.olay('kayik', 10), w => w.olay('planor', 11), 0],
  parkur: [w => w.koy([[0, 0, 0, 52], [12, 0, 0, 48]]), w => w.koy(hat(66, 8, 2)), w => w.koy([[10, 0, 1, 31]]), w => yuru(w, [[12, 1, 0], [0, 1, 0], [6, 1, 0], [12, 1, 0]]), 0]
};
const kimlik = {}; let adim = 0;
for (const g of G.G) {
  ol(!kimlik[g.id] && /^[a-z]+$/.test(g.id), g.id + ': kimlik tek'); kimlik[g.id] = 1; const c = COZ[g.id], w = dunya(); ol(c && c.length === g.adim.length, g.id + ': çözüm sayısı'); if (!c) continue;
  ol(g.cubuk.length === 9 && g.cubuk.every(b => D.nes(b) && (b > 255 || (D.B[b].grup && M.ana(b) === b))), g.id + ': çubuktaki eşyalar var ' + g.cubuk); ol(g.adim.length >= 3 && g.adim.length <= 7, g.id + ': adım sayısı');
  g.adim.forEach((a, i) => {
    adim++; const ad = g.id + ' adım ' + (i + 1);
    if (a.soru) { ol(a.c.length >= 2 && a.d >= 0 && a.d < a.c.length && a.n && new Set(a.c).size === a.c.length && !c[i], ad + ': soru'); return; } if (a.tamam) { ol(a.s && !c[i], ad); return; }
    ol(a.s.length <= 130 && (!a.ip || a.ip.length <= 150), ad + ': yazı kısa ' + a.s.length); w.adim(a.f); const once = a.f(w.c()); w.adim(a.f); ol(once[0] < once[1], ad + ': yapılmadan bitmiş görünüyor ' + once);
    c[i](w); w.bak(); ol(w.oldu, ad + ': çözüm kabul edilmedi ' + w.son);
  });
}
// ayrıntılar: arkadaşın bloğu sayılmaz, yanlış şekil geçmez, ters yön ikili sayı geçmez
{ const f = G.gorev('desen').adim[0].f, w = dunya(); w.ham([0, 1, 2, 3].flatMap(i => [X0 + i, Y0, Z0, i % 2 ? 54 : 50]), false); ol(f(w.c())[0] === 0, 'başkasının koyduğu sayılmaz'); w.koy([[0, 0, 5, 50], [1, 0, 5, 50], [2, 0, 5, 54], [3, 0, 5, 50]]); ol(f(w.c())[0] < 4, 'yanlış desen geçmez'); }
{ const g = G.gorev('ikili'), w = dunya(); COZ.ikili[0](w); w.cevir(-6, 0, 1); w.cevir(-2, 0, 1); ol(!g.adim[1].f(w.c())[0], '1010, 5 sayılmaz'); ol(g.adim[2].f(w.c())[0] === 1, '1010, 10 sayılır'); }
{ const g = G.gorev('parkur'), w = dunya(); w.koy([[0, 0, 0, 52], [12, 0, 0, 48]]); w.adim(g.adim[3].f); w.git(12, 1, 0); w.git(5, 0, 0); ol(!w.oldu, 'yalnız bitişe basmak yetmez'); }
{ const g = G.gorev('kisa'), w = dunya(); COZ.kisa[0](w); COZ.kisa[1](w); ol(!g.adim[2].f(w.c())[0], 'uzun yol en kısa sayılmaz'); }
// konu bağları: var olan ders ve oturum
const SINIR = { ozelislemvealgoritmaatol: 32, ozelislemvealgoritma: 32, robotik: 32, tasarim: 34, dijital: 34, mbot: 24 };
G.G.forEach(g => g.konu.forEach(k => { ol(SINIR[k[0]] && k.slice(1).every(x => x >= 1 && x <= SINIR[k[0]]) && k.length > 1, g.id + ': konu ' + k); k.slice(1).forEach(x => ol(G.konudan(k[0], x).includes(g), g.id + ' bulunuyor')); }));
ol(G.konudan('dijital', 8).length === 0 && G.konudan('yok', 1).length === 0, 'uymayan haftada görev yok');
// hız: 600 bloklu görevde denetim
{ const w = dunya(); w.koy(kutu(10, 6, 10, 54)); const t = Date.now(); G.gorev('kup').adim[1].f(w.c()); G.gorev('piksel').adim[0].f(w.c()); G.gorev('kopru').adim[0].f(w.c()); ol(Date.now() - t < 400, 'denetim hızlı: ' + (Date.now() - t) + ' ms'); }
console.log(`${G.G.length} görev, ${adim} adım, ${n} denetim, ${kusur} kusur`); process.exit(kusur ? 1 : 0);
