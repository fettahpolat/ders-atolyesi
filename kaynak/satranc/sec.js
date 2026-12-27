// Üretecin adaylarından basamakları seçer ve js/satranc-bulmaca-veri.js yazar:  node sec.js aday1.txt aday2.txt …  (bkz. README.md)
// Var olan bulmacanın sırası öğrencinin kaydında durur (catal-7): canlıya çıktıktan sonra dosya baştan yazılmaz, yeni bulmaca basamağın sonuna eklenir.
const fs = require('fs'), path = require('path'), { D, KOK, beyaz, hal, hamleler, fenYaz, matlar } = require('./ortak.js');
const KAC = +process.env.KAC || 24;
let A = []; for (const f of process.argv.slice(2)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
  const a = l.trim().split('|'); if (a.length !== 10 || a[1].length !== 64) continue;
  A.push({ tur: a[0], d: hal(a[1], a[2], a[3], a[4] === '-1' ? null : +a[4]), m: a[5].split(' '), kaz: +a[6], parca: +a[7], sah: +a[8] });
}
const gor = new Set(); A = A.filter(x => { const k = x.d.t; if (gor.has(k)) return false; gor.add(k); return true; });
const kare = u => [D.kare(u), D.kare(u.slice(2))], T = c => c.toUpperCase();
function aynala(x) { // renkleri değiştirip tahtayı ters çevirir: siyahın bulmacası beyazın olur
  const s = i => (7 - (i >> 3)) * 8 + i % 8, u = m => D.ad(s(kare(m)[0])) + D.ad(s(kare(m)[1])) + (m[4] || '');
  let t = ''; for (let i = 0; i < 64; i++) { const c = x.d.t[s(i)]; t += beyaz(c) ? c.toLowerCase() : c.toUpperCase(); }
  const r = [...x.d.r].map(c => beyaz(c) ? c.toLowerCase() : c.toUpperCase()).join('');
  return { ...x, d: hal(t, x.d.s === 'w' ? 'b' : 'w', [...'KQkq'].filter(c => r.includes(c)).join(''), x.d.e == null ? null : s(x.d.e)), m: x.m.map(u) };
}
for (const x of A) {
  const son = x.m.length - 1; let d = x.d; x.hal = [d]; for (const u of x.m) { d = D.oyna(d, u); if (!d) break; x.hal.push(d); } if (!d) { x.at = 1; continue; }
  const [f, h] = kare(x.m[0]), [sf, sh] = kare(x.m[son]), tas = T(x.d.t[f]), R = x.d.s, y = x.hal[1];
  if (/^m\d/.test(x.tur)) {
    x.ad = 'mat' + x.tur[1]; if (d.sebep !== 'mat') { x.at = 1; continue; }
    const kr = d.t.indexOf(d.s === 'w' ? 'K' : 'k');
    x.iz = T(x.hal[son].t[sf]) + (Math.abs((kr >> 3) - (sh >> 3)) <= 1 && Math.abs(kr % 8 - sh % 8) <= 1 ? 'yakin' : 'uzak') + (x.d.s === 'w' ? kr : (7 - (kr >> 3)) * 8 + kr % 8);
    x.zor = x.parca + 3 * x.sah + (son ? (D.sahta(y.t, y.s) ? 0 : 12) : 0) + (x.d.t[sh] !== '.' && !son ? -3 : 0);
  } else if (x.tur === 'bedava') {
    x.ad = 'al'; x.iz = tas + T(x.d.t[h]); const l = hamleler(x.d), al = l.filter(u => x.d.t[kare(u)[1]] !== '.').length - 1; x.zor = x.parca + 3 * al + (tas === 'N' ? 2 : 0); if (!al) x.zor -= 4;
    const deg = c => ({ P: 1, N: 3, B: 3, R: 5, Q: 9 })[T(c)] || 0; // rakip hemen ardından başka bir taş alıp karşılığını bulamamalı
    if (hamleler(d).some(u => kare(u)[1] === h || deg(x.d.t[h]) - deg(d.t[kare(u)[1]]) < 2) || d.sonuc) x.at = 1;
  } else {
    const l = D.gidis({ t: y.t, s: R, r: '', e: null }, h).filter(i => /[NBRQK]/i.test(y.t[i]));
    if (d.sonuc) { x.at = 1; continue; }
    if (/catal/.test(x.tur)) { x.ad = 'catal'; if (l.length < 2) x.at = 1; x.iz = tas + l.map(i => T(y.t[i])).sort().join(''); }
    else {
      x.ad = x.tur.slice(2).split('+')[0]; x.iz = x.ad + tas + l.map(i => T(y.t[i])).sort().join('');
      if (x.ad === 'sis') { // öndeki taş kaçmış, arkadaki alınmış olmalı
        const on = kare(x.m[1])[0]; if (!l.includes(on) || sf !== h || sh === kare(x.m[1])[1]) x.at = 1;
      }
    }
    x.zor = x.parca + 2 * x.sah + (D.sahta(y.t, y.s) ? 0 : 6);
  }
}
A = A.filter(x => !x.at);
const kull = new Set();
function sec(sart, n, cap, beyazla) {
  const say = {}, l = A.filter(x => !kull.has(x) && sart(x)).sort((a, b) => a.zor - b.zor), al = [];
  for (let c = cap; al.length < n && c < cap + 40; c++) { // zorluk boyunca yayılsın: önce eşit aralıklı, sonra boş kalanı doldur
    const uy = l.filter(x => !al.includes(x)); if (!uy.length) break;
    for (let i = 0; i < uy.length && al.length < n; i++) { const x = uy[Math.floor((i * 0.6180339887 % 1) * uy.length)]; if (al.includes(x) || (say[x.iz] || 0) >= c) continue; say[x.iz] = (say[x.iz] || 0) + 1; al.push(x); }
  }
  al.forEach(x => kull.add(x)); al.sort((a, b) => a.zor - b.zor);
  return al.map(x => beyazla && x.d.s === 'b' ? { ...x, ...aynala(x) } : x);
}
const S = {};
S.mat3 = sec(x => x.ad === 'mat3', KAC, 2);
S.sis = sec(x => x.ad === 'sis', 10, 2).concat(sec(x => x.ad === 'acmaz', KAC - 10, 2)).sort((a, b) => a.zor - b.zor);
S.catal = sec(x => x.ad === 'catal' && x.parca <= 26, KAC, 2);
S.al = sec(x => x.ad === 'al' && x.parca <= 18, KAC, 3, true);
S.mat1 = sec(x => x.ad === 'mat1' && x.parca <= 13, KAC, 1, true);
S.mat1z = sec(x => x.ad === 'mat1' && x.parca >= 16 && x.sah >= 3, KAC, 1);
S.mat2 = sec(x => x.ad === 'mat2' && x.parca <= 22, KAC, 1);
const kr = [['al', 5], ['mat1', 5], ['acarak', 4], ['catal', 3], ['acmaz', 3], ['mat2', 4]].map(([a, n]) => sec(x => x.ad === a && x.parca >= 14, n, 1));
S.karma = []; for (let i = 0; S.karma.length < KAC && i < 9; i++) kr.forEach(l => { if (l[i] && S.karma.length < KAC) S.karma.push(l[i]); });
const sira = ['al', 'mat1', 'catal', 'mat1z', 'sis', 'mat2', 'karma', 'mat3'];
fs.writeFileSync(process.env.CIKTI || path.join(KOK, 'js/satranc-bulmaca-veri.js'), '/* Satranç bulmacaları (MIMARI 6.44.1). kaynak/satranc/ üretir, denetle.js denetler; elle değiştirme.\n   Bir satır: konum (FEN) | hamleler: öğrenci, rakip, öğrenci… | tür. Yeni bulmaca basamağın sonuna eklenir: sıra numarası öğrencinin kaydında durur. */\nvar DA_BULMACA = window.DA_BULMACA = {\n' +
  sira.map(k => '  ' + k + ': [\n' + S[k].map(x => '    ' + JSON.stringify(fenYaz(x.d) + '|' + x.m.join(' ') + '|' + x.ad)).join(',\n') + '\n  ]').join(',\n') + '\n};\n');
console.log(sira.map(k => k + ' ' + S[k].length + ' (parça ' + Math.min(...S[k].map(x => x.parca)) + '-' + Math.max(...S[k].map(x => x.parca)) + ')').join('\n'));
