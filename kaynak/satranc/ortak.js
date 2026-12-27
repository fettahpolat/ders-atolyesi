// Sitenin kendi kural motorunu (js/satranc.js daSatranc) Node'da yükler; bulmaca araçları ortak kullanır.
const fs = require('fs'), path = require('path'), vm = require('vm'), KOK = path.join(__dirname, '..', '..');
const kod = fs.readFileSync(path.join(KOK, 'js/satranc.js'), 'utf8');
const D = vm.runInNewContext(kod.slice(kod.indexOf('var daSatranc = '), kod.indexOf('/* ---------- Taşlar')) + ';daSatranc');
const beyaz = c => c !== '.' && c === c.toUpperCase();
const hal = (t, s, r, e) => ({ t, s, r, e, y: 0, h: [], g: [], sonuc: null, sebep: null });
function hamleler(d) { // bütün yasal hamleler, terfiler ayrı ayrı
  const l = [];
  for (let f = 0; f < 64; f++) if (d.t[f] !== '.') for (const h of D.gidis(d, f)) {
    const u = D.ad(f) + D.ad(h), s = h >> 3;
    if (d.t[f].toUpperCase() === 'P' && (s === 0 || s === 7)) 'qrbn'.split('').forEach(p => l.push(u + p)); else l.push(u);
  }
  return l;
}
function fenYaz(d) {
  let o = ''; for (let i = 0; i < 64; i++) { if (i && i % 8 === 0) o += '/'; o += d.t[i]; }
  return o.replace(/\.+/g, m => m.length) + ' ' + d.s + ' ' + (d.r || '-') + ' ' + (d.e == null ? '-' : D.ad(d.e));
}
function fenOku(f) { const p = f.split(' '); return hal(p[0].replace(/\//g, '').replace(/\d/g, n => '.'.repeat(+n)), p[1], p[2] === '-' ? '' : p[2], p[3] === '-' ? null : D.kare(p[3])); }
/* n hamlede zorunlu mat yapan ilk hamleler (daha kısası da sayılır). enCok: bu kadar bulunca dur */
function matlar(d, n, enCok = 99) {
  const l = [], sirali = hamleler(d).map(u => { const y = D.oyna(d, u); return [D.sahta(y.t, y.s) ? 0 : 1, u, y]; }).sort((a, b) => a[0] - b[0]);
  for (const [sah, u, y] of sirali) {
    let ok = y.sebep === 'mat';
    if (!ok && !y.sonuc && n > 1) ok = hamleler(y).every(v => { const z = D.oyna(y, v); if (z.sonuc) return false; for (let k = 1; k < n; k++) if (matlar(z, k, 1).length) return true; return false; });
    if (!ok && n === 1 && sah) break;
    if (ok && l.push(u) >= enCok) break;
  }
  return l;
}
module.exports = { D, KOK, beyaz, hal, hamleler, fenYaz, fenOku, matlar };
