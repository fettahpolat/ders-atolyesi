// js/satranc-bulmaca-veri.js içindeki her bulmacayı sitenin kural motoruyla baştan denetler:  node kaynak/satranc/denetle.js
// Mat: her adımda tam olarak bir hamle zorunlu matı sağlıyor mu, bütün savunmalara karşı aranır. Taş kazanma: hamleler yasal mı, alınan taş geri alınabiliyor mu,
// çatal gerçekten iki değerli taşa mı saldırıyor. (Taş kazanmada ikinci bir iyi hamle olmadığını uret.cpp 7 yarım hamle derinlikte denetler.)
const fs = require('fs'), path = require('path'), { D, KOK, beyaz, hamleler, fenOku, matlar } = require('./ortak.js');
const w = {}; new Function('window', fs.readFileSync(path.join(KOK, 'js/satranc-bulmaca-veri.js'), 'utf8'))(w);
const V = w.DA_BULMACA, DEG = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, kusur = [], gorulen = new Set(); let n = 0;
const malz = (t, r) => [...t].reduce((a, c) => a + (c === '.' ? 0 : (beyaz(c) === (r === 'w') ? 1 : -1) * DEG[c.toUpperCase()]), 0);
for (const k in V) V[k].forEach((s, i) => {
  n++; const ad = k + '-' + (i + 1), [fen, m, tur] = s.split('|'), mv = m.split(' '), b = fenOku(fen), hata = x => kusur.push(ad + ': ' + x);
  if (gorulen.has(fen)) hata('aynı konum iki kez'); gorulen.add(fen);
  if ((b.t.match(/K/g) || []).length !== 1 || (b.t.match(/k/g) || []).length !== 1 || /[Pp]/.test(b.t.slice(0, 8) + b.t.slice(56))) hata('konum bozuk');
  if (D.sahta(b.t, b.s === 'w' ? 'b' : 'w')) hata('sırası olmayan şah altında');
  if (mv.length % 2 !== 1) hata('çözüm öğrencinin hamlesiyle bitmiyor');
  let d = b;
  for (let a = 0; a < mv.length; a++) {
    if (/^mat/.test(tur) && a % 2 === 0) {
      const kalan = (mv.length - a + 1) / 2, l = matlar(d, kalan);
      if (l.length !== 1 || l[0] !== mv[a]) hata((a / 2 + 1) + '. hamlede doğru cevap: ' + l.join(',') + ', yazılan ' + mv[a]);
      if (a === 0 && kalan > 1 && matlar(d, kalan - 1, 1).length) hata('daha kısa mat var');
    }
    const y = D.oyna(d, mv[a]); if (!y) return hata('yasak hamle ' + mv[a]);
    if (y.sonuc && a < mv.length - 1) return hata('oyun erken bitiyor'); d = y;
  }
  if (/^mat/.test(tur)) { if (d.sebep !== 'mat') hata('sonunda mat yok'); if (tur !== 'mat' + (mv.length + 1) / 2) hata('tür ile uzunluk tutmuyor'); return; }
  if (d.sonuc) hata('oyun ' + d.sebep + ' ile bitiyor');
  const son = D.kare(mv[mv.length - 1].slice(2)), kaz = malz(d.t, b.s) - malz(b.t, b.s);
  const enKotu = Math.min(kaz, ...hamleler(d).map(u => malz(D.oyna(d, u).t, b.s) - malz(b.t, b.s)));
  if (kaz < 2) hata('kazanç ' + kaz); if (matlar(b, 1, 1).length) hata('tek hamlede mat varken taş kazandırıyor');
  if (tur === 'al') { if (mv.length !== 1 || b.t[son] === '.') hata('taş almıyor'); if (hamleler(d).some(u => D.kare(u.slice(2)) === son)) hata('alınan taş korunuyor'); if (enKotu < 2) hata('rakip hemen karşılığını alıyor'); }
  if (tur === 'catal') { const y = D.oyna(b, mv[0]), l = D.gidis({ t: y.t, s: b.s, r: '', e: null }, D.kare(mv[0].slice(2))).filter(h => /[NBRQKnbrqk]/.test(y.t[h])); if (l.length < 2) hata('çatal ' + l.length + ' taşa saldırıyor'); }
});
kusur.forEach(x => console.log('KUSUR ' + x)); console.log(n + ' bulmaca, ' + kusur.length + ' kusur: ' + Object.keys(V).map(k => k + ' ' + V[k].length).join(', '));
process.exit(kusur.length ? 1 : 0);
