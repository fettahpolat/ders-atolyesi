/* Ders Atölyesi · Çalışma kâğıdının çizimi: kâğıt ekranı (js/etkinlik.js, MIMARI 6.39) ve portfolyodaki küçük resim (js/ogrenci.js, 6.88) aynı çizgiyi ve kartı bununla çizer.
   V kâğıt tanımı (js/etkinlik/algoritma.json), S öğrencinin çalışması. */
var DA_KAGIT = (function () {
  function yer(V, x, y, w, h) { return 'left:' + x / V.w * 100 + '%;top:' + y / V.h * 100 + '%;width:' + w / V.w * 100 + '%;height:' + h / V.h * 100 + '%;'; }
  function yol(c) {
    if (c.n.length === 2) return '<circle cx="' + +c.n[0] + '" cy="' + +c.n[1] + '" r="' + (+c.k || 2) / 2 + '" fill="' + daHx(c.r) + '"/>';
    var d = 'M' + +c.n[0] + ' ' + +c.n[1], i; for (i = 2; i < c.n.length; i += 2) d += 'L' + +c.n[i] + ' ' + +c.n[i + 1];
    return '<path d="' + d + '" fill="none" stroke="' + daHx(c.r) + '" stroke-width="' + (+c.k || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (c.k > 8 ? ' opacity=".55"' : '') + '/>';
  }
  /* Kesilen kartın kâğıt resminden alınan parçası */
  function parca(V, k, resim) { return '<span style="background-image:url(' + resim + ');background-size:' + V.w / k[2] * 100 + '% ' + V.h / k[3] * 100 + '%;background-position:' + k[0] / (V.w - k[2]) * 100 + '% ' + k[1] / (V.h - k[3]) * 100 + '%;' + (k[6] ? 'clip-path:polygon(' + k[6] + ')' : '') + '"></span>'; }
  function kartIc(V, S, i) { var k = V.K[i], c = S.c.filter(function (x) { return x.b === i; }).map(yol).join(''); return c ? '<svg viewBox="0 0 ' + k[2] + ' ' + k[3] + '">' + c + '</svg>' : ''; }
  function delik(V, i) { var k = V.K[i]; return '<div class="et-delik' + (k[5] === 'd' ? ' yuvarlak' : '') + '" style="' + yer(V, k[0], k[1], k[2], k[3]) + (k[6] ? 'clip-path:polygon(' + k[6] + ')' : '') + '"></div>'; }

  /* Dokunulmayan küçük resim: kâğıt, kesilen kartlar, yazı, işaret, boya ve çizimler. Kap ölçüsüne göre büyür (cqw). */
  function kucuk(V, S0, resim) {
    var S = { k: [], m: [], c: [], t: {}, p: {} }, h = ''; Object.keys(S).forEach(function (q) { var v = S0 && S0[q]; if (v && typeof v === 'object' && Array.isArray(v) === Array.isArray(S[q])) S[q] = v; });
    var kart = S.k.filter(function (c) { return V.K[c.i]; });
    V.P.forEach(function (p, i) { if (/^#[0-9a-f]{6}$/.test(S.p[i] || '')) h += '<div style="' + yer(V, p[0], p[1], p[2], p[3]) + 'background:' + S.p[i] + ';opacity:.9"></div>'; });
    V.T.forEach(function (t, i) { var v = String(S.t[i] == null ? '' : S.t[i]); if (!v.trim()) return; var b = Math.min(11, t[3] * .78); if (t[3] < 21) b = Math.max(4.2, Math.min(b, t[2] / (v.length * .56))); h += '<div class="etk-yazi" style="' + yer(V, t[0], t[1], t[2], t[3]) + 'font-size:' + (b / V.w * 100).toFixed(3) + 'cqw">' + daHx(v) + '</div>'; });
    V.M.forEach(function (m, i) { if (S.m.indexOf(i) >= 0) h += '<div class="etk-imi" style="' + yer(V, m[0], m[1], m[2], m[3]) + '"></div>'; });
    if (!V.cok) kart.forEach(function (c) { h += delik(V, c.i); });
    V.K.forEach(function (k, i) { if (!kart.some(function (c) { return c.i === i; })) { var ic = kartIc(V, S, i); if (ic) h += '<div class="et-k" style="' + yer(V, k[0], k[1], k[2], k[3]) + '">' + ic + '</div>'; } });
    kart.forEach(function (c) { var k = V.K[c.i], s = +c.s || 1; h += '<div class="et-k" style="' + yer(V, +c.x || 0, +c.y || 0, k[2] * s, k[3] * s) + (c.a ? 'transform:rotate(' + (+c.a || 0) + 'deg);' : '') + '">' + parca(V, k, resim) + kartIc(V, S, c.i) + '</div>'; });
    return '<div class="etk-kucuk" style="aspect-ratio:' + V.w + '/' + V.h + '"><img src="' + resim + '" alt="" loading="lazy">' + h + '<svg class="et-svg" viewBox="0 0 ' + V.w + ' ' + V.h + '">' + S.c.filter(function (x) { return !(x.b >= 0); }).map(yol).join('') + '</svg></div>';
  }
  return { yer: yer, yol: yol, parca: parca, kartIc: kartIc, delik: delik, kucuk: kucuk };
})();
