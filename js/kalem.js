/* Ders Atölyesi · Tahta kalemi (docs/MIMARI.md 6.4.2)
   Yalnız personelde: js/site.js initTools yükler (daTahtaAracGorur). Öğrencinin canlı ders ekranında yalnız `ciz`
   kullanılır (js/canli.js, 6.47): araç çubuğu orada kurulmaz.
   Her çizgi, şekil ve yazı ayrı bir nesnedir; bu yüzden geri al, silgi ve taşıma hepsinde çalışır.
   Nesneler değiştirilmez, yenisi yapılır: geçmiş, nesne listelerinin sırasıdır.
   Sayfa değişince ya da Temizle'ye basınca silinir. Canlı ders sürerken öğrencilere gider, ders bitince oradan da silinir. */
(function () {
  'use strict';

  var PALET = [
    ['#16130f', 'Siyah'], ['#64748b', 'Gri'], ['#ffffff', 'Beyaz'], ['#7c4a21', 'Kahverengi'],
    ['#991b1b', 'Bordo'], ['#dc2626', 'Kırmızı'], ['#f97316', 'Turuncu'], ['#facc15', 'Sarı'],
    ['#84cc16', 'Açık yeşil'], ['#16a34a', 'Yeşil'], ['#0d9488', 'Turkuaz'], ['#38bdf8', 'Açık mavi'],
    ['#2563eb', 'Mavi'], ['#1e3a8a', 'Lacivert'], ['#7c3aed', 'Mor'], ['#ec4899', 'Pembe']];
  var KALIN = [2, 5, 8, 12, 18, 26, 38];
  var BOY = [20, 28, 36, 48, 64, 88, 120];
  /* Windows'ta hazır bulunan yazı tipleri; yoksa benzeri seçilir (dışarıdan yazı tipi yüklenmez). */
  var FONT = [
    ['Düz', '"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif'],
    ['Kitap', 'Georgia,"Times New Roman",serif'],
    ['El yazısı', '"Segoe Print","Comic Sans MS","Comic Neue",cursive'],
    ['Daktilo', 'Consolas,"Courier New",monospace'],
    ['Afiş', 'Impact,"Arial Black",sans-serif']];
  var SEKIL = [
    ['cizgi', 'Çizgi'], ['ok', 'Ok'], ['cift', 'Çift yönlü ok'], ['dik', 'Dikdörtgen'], ['kare', 'Kare'],
    ['daire', 'Daire'], ['elips', 'Elips'], ['ucgen', 'Üçgen'], ['dikucgen', 'Dik üçgen'], ['eskenar', 'Eşkenar dörtgen'],
    ['besgen', 'Beşgen'], ['altigen', 'Altıgen'], ['yildiz', 'Yıldız'], ['balon', 'Konuşma balonu']];
  var SATIR = 1.25;

  /* ================= geometri ================= */
  function uz(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function parcaUzak(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], u = dx * dx + dy * dy;
    var t = u ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / u)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }
  function hatUzak(p, n, kapali) {
    var m = n.length === 1 ? uz(p, n[0]) : Infinity;
    for (var i = 1; i < n.length; i++) m = Math.min(m, parcaUzak(p, n[i - 1], n[i]));
    if (kapali && n.length > 2) m = Math.min(m, parcaUzak(p, n[n.length - 1], n[0]));
    return m;
  }
  function icinde(p, n) {
    var ic = false;
    for (var i = 0, j = n.length - 1; i < n.length; j = i++) {
      if ((n[i][1] > p[1]) !== (n[j][1] > p[1]) &&
        p[0] < (n[j][0] - n[i][0]) * (p[1] - n[i][1]) / (n[j][1] - n[i][1]) + n[i][0]) ic = !ic;
    }
    return ic;
  }
  function kutu(n) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    n.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    return { x: x0, y: y0, g: x1 - x0, h: y1 - y0 };
  }
  function boyu(n) { var L = 0; for (var i = 1; i < n.length; i++) L += uz(n[i - 1], n[i]); return L; }
  /* Çizgiyi eşit aralıklı N noktaya böler (parmağın hızı sonucu etkilemesin). */
  function esit(n, N) {
    var L = boyu(n), adim = L / (N - 1), o = [n[0]], bir = 0, a = n[0], i = 1;
    if (!L) return n.slice(0, 1);
    while (i < n.length) {
      var d = uz(a, n[i]);
      if (bir + d >= adim && d > 0) {
        var t = (adim - bir) / d, q = [a[0] + t * (n[i][0] - a[0]), a[1] + t * (n[i][1] - a[1])];
        o.push(q); a = q; bir = 0;
      } else { bir += d; a = n[i]; i++; }
    }
    while (o.length < N) o.push(n[n.length - 1]);
    return o.slice(0, N);
  }
  /* Ramer-Douglas-Peucker: köşe olabilecek noktaların sıra numaraları */
  function sade(n, a, b, e, o) {
    var m = 0, k = -1;
    for (var i = a + 1; i < b; i++) { var d = parcaUzak(n[i], n[a], n[b]); if (d > m) { m = d; k = i; } }
    if (m > e) { sade(n, a, k, e, o); o.push(k); sade(n, k, b, e, o); }
  }
  function aciFark(a, b) { var d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
  function yon(a, b) { return Math.atan2(b[1] - a[1], b[0] - a[0]); }

  /* İki nokta arası çizgiyi yataya, dikeye ya da 45 dereceye yakınsa oraya oturtur. */
  function duzCizgi(p, q, tol) {
    var a = yon(p, q), L = uz(p, q), kat = Math.round(a / (Math.PI / 4)), h = kat * Math.PI / 4;
    var sinir = (kat % 2 ? 0.6 : 1) * (tol || 7) * Math.PI / 180;
    if (Math.abs(a - h) > sinir) return [p, q];
    return [p, [p[0] + L * Math.cos(h), p[1] + L * Math.sin(h)]];
  }
  /* Çokgenin yataya/dikeye yakın kenarlarını tam yatay/dikey yapar. */
  function kenarOturt(n, kapali) {
    n = n.map(function (p) { return p.slice(); });
    var son = kapali ? n.length : n.length - 1, tol = 10 * Math.PI / 180;
    for (var i = 0; i < son; i++) {
      var a = n[i], b = n[(i + 1) % n.length], y = Math.abs(yon(a, b));
      if (Math.min(y, Math.PI - y) < tol) { a[1] = b[1] = (a[1] + b[1]) / 2; }
      else if (Math.abs(y - Math.PI / 2) < tol) { a[0] = b[0] = (a[0] + b[0]) / 2; }
    }
    return n;
  }
  function duzgunCokgen(cx, cy, r, k, faz) {
    var o = [];
    for (var i = 0; i < k; i++) o.push([cx + r * Math.cos(faz + i * 2 * Math.PI / k), cy + r * Math.sin(faz + i * 2 * Math.PI / k)]);
    return o;
  }

  /* ---- Şekil tanıma: elle çizilen çizgiyi düzgün şekle çevirir ----
     Döner: {t:'cok', n, kapali} | {t:'elips', x, y, a, b, aci} | null (benzemiyorsa dokunulmaz). */
  function tani(ham) {
    if (ham.length < 2 || boyu(ham) < 24) return null;
    var n = esit(ham, 96), L = boyu(n), K = kutu(n), D = Math.hypot(K.g, K.h), ara = uz(n[0], n[95]);
    var i, j;
    /* düz çizgi */
    if (ara > 0.78 * L) {
      var sap = 0;
      for (i = 0; i < 96; i++) sap = Math.max(sap, parcaUzak(n[i], n[0], n[95]));
      if (sap < 0.09 * ara) return { t: 'cok', n: duzCizgi(n[0], n[95], 9), kapali: false };
    }
    /* kapalı mı: baş ile son birbirine yakın mı (taşan uçlar kesilir) */
    if (L > 1.7 * D) {
      var en = Infinity, bi = 0, bj = 95;
      for (i = 0; i < 16; i++) for (j = 80; j < 96; j++) {
        var c = uz(n[i], n[j]) + (i + 95 - j) * 0.002 * D;
        if (c < en) { en = c; bi = i; bj = j; }
      }
      if (uz(n[bi], n[bj]) < 0.2 * D) return kapaliTani(n.slice(bi, bj + 1));
    }
    /* açık kırık çizgi: L, V, Z gibi */
    var ks = [0]; sade(n, 0, 95, 0.06 * D, ks); ks.push(95);
    for (i = ks.length - 2; i > 0; i--) if (ks.length > 3 && aciFark(yon(n[ks[i - 1]], n[ks[i]]), yon(n[ks[i]], n[ks[i + 1]])) < 0.45) ks.splice(i, 1);
    if (ks.length > 2 && ks.length <= 8 && keskinMi(n, ks, false)) {
      return { t: 'cok', n: kenarOturt(ks.map(function (x) { return n[x]; }), false), kapali: false };
    }
    return null;
  }
  /* Köşeler gerçekten keskin mi (yay değil mi): dönüşün çoğu köşenin yakınında olmalı. */
  function keskinMi(n, ks, kapali) {
    var N = n.length, w = kapali ? Math.max(3, Math.round(N * 0.055)) : 4, sinir = kapali ? 0.55 : ks.length === 3 ? 0.5 : 0.72, iyi = 0, say = 0;
    for (var i = kapali ? 0 : 1; i < ks.length - (kapali ? 0 : 1); i++) {
      var k = ks[i], o = ks[(i - 1 + ks.length) % ks.length], s = ks[(i + 1) % ks.length];
      function al(x) { return kapali ? n[(x + N) % N] : n[Math.max(0, Math.min(N - 1, x))]; }
      var don = aciFark(yon(n[o], n[k]), yon(n[k], n[s]));
      var yer = aciFark(yon(al(k - w), n[k]), yon(n[k], al(k + w)));
      if (don < 0.35) return false;
      say++; if (yer > sinir * don) iyi++;
    }
    return iyi >= say - (say > 4 ? 1 : 0);
  }
  function kapaliTani(n) {
    n = esit(n.concat([n[0]]), 97).slice(0, 96);
    var N = n.length, K = kutu(n), D = Math.hypot(K.g, K.h), i;
    /* elips uydur: hem kutudan hem ana eksenden dene */
    function elipsHata(x, y, a, b, t) {
      var h = 0, c = Math.cos(t), s = Math.sin(t);
      n.forEach(function (p) { var u = (p[0] - x) * c + (p[1] - y) * s, v = -(p[0] - x) * s + (p[1] - y) * c; h += Math.abs(Math.hypot(u / a, v / b) - 1); });
      return h / N;
    }
    var E = { x: K.x + K.g / 2, y: K.y + K.h / 2, a: Math.max(1, K.g / 2), b: Math.max(1, K.h / 2), aci: 0 };
    E.h = elipsHata(E.x, E.y, E.a, E.b, 0);
    var mx = 0, my = 0, xx = 0, yy = 0, xy = 0;
    n.forEach(function (p) { mx += p[0] / N; my += p[1] / N; });
    n.forEach(function (p) { var u = p[0] - mx, v = p[1] - my; xx += u * u; yy += v * v; xy += u * v; });
    var t = Math.atan2(2 * xy, xx - yy) / 2, c = Math.cos(t), s = Math.sin(t), un = Infinity, ux = -Infinity, vn = Infinity, vx = -Infinity;
    n.forEach(function (p) { var u = (p[0] - mx) * c + (p[1] - my) * s, v = -(p[0] - mx) * s + (p[1] - my) * c; un = Math.min(un, u); ux = Math.max(ux, u); vn = Math.min(vn, v); vx = Math.max(vx, v); });
    var um = (un + ux) / 2, vm = (vn + vx) / 2, a2 = Math.max(1, (ux - un) / 2), b2 = Math.max(1, (vx - vn) / 2);
    var ex = mx + um * c - vm * s, ey = my + um * s + vm * c, h2 = elipsHata(ex, ey, a2, b2, t);
    if (h2 < 0.8 * E.h) E = { x: ex, y: ey, a: a2, b: b2, aci: t, h: h2 };

    /* köşeler: merkeze en uzak noktadan başla, karşısından böl */
    var bas = 0, uzk = 0;
    n.forEach(function (p, k) { var d = uz(p, [mx, my]); if (d > uzk) { uzk = d; bas = k; } });
    var m = n.slice(bas).concat(n.slice(0, bas)), kars = 0; uzk = 0;
    m.forEach(function (p, k) { var d = uz(p, m[0]); if (d > uzk) { uzk = d; kars = k; } });
    var ks = [0]; sade(m, 0, kars, 0.055 * D, ks); ks.push(kars);
    var m2 = m.concat([m[0]]), ek = []; sade(m2, kars, N, 0.055 * D, ek); ks = ks.concat(ek);
    /* birbirine çok yakın ya da neredeyse düz köşeleri at */
    for (var tur = 0; tur < 4; tur++) {
      var kal = ks.filter(function (k, q) {
        if (ks.length <= 3) return true;
        var o = m[ks[(q - 1 + ks.length) % ks.length]], p = m[k], r = m[ks[(q + 1) % ks.length]];
        return !(uz(p, r) < 0.14 * D && q % 2 === tur % 2) && aciFark(yon(o, p), yon(p, r)) > 0.6;
      });
      if (kal.length === ks.length || kal.length < 3) break;
      ks = kal;
    }
    var kose = ks.map(function (k) { return m[k]; });
    var cokgen = ks.length >= 3 && ks.length <= 12 && keskinMi(m, ks, true);
    if (cokgen) {
      var ph = 0; m.forEach(function (p) { ph += hatUzak(p, kose, true); }); ph /= N * D;
      if (ph > 0.035) cokgen = false;
    }
    if (!cokgen || (E.h < 0.045 && ks.length > 4)) {
      if (E.h > 0.14) return null;
      if (Math.min(E.a, E.b) / Math.max(E.a, E.b) > 0.82) { E.a = E.b = (E.a + E.b) / 2; E.aci = 0; }
      else {
        var ce = Math.round(E.aci / (Math.PI / 2)) * Math.PI / 2;
        if (Math.abs(E.aci - ce) < 0.2) E.aci = ce;
      }
      return { t: 'elips', x: E.x, y: E.y, a: E.a, b: E.b, aci: E.aci };
    }
    return { t: 'cok', n: cokgenDuzelt(kose), kapali: true };
  }
  function cokgenDuzelt(k) {
    var N = k.length, i, ic = [], ke = [];
    for (i = 0; i < N; i++) {
      var o = k[(i - 1 + N) % N], p = k[i], s = k[(i + 1) % N];
      ic.push(Math.PI - aciFark(yon(o, p), yon(p, s))); ke.push(uz(p, s));
    }
    var mx = 0, my = 0; k.forEach(function (p) { mx += p[0] / N; my += p[1] / N; });
    if (N === 4 && ic.every(function (a) { return Math.abs(a - Math.PI / 2) < 0.42; })) {
      /* dikdörtgen ya da kare: kenar yönlerinin ortalaması (90 derecede bir) */
      var sx = 0, sy = 0;
      for (i = 0; i < 4; i++) { var y = yon(k[i], k[(i + 1) % 4]) * 4; sx += ke[i] * Math.cos(y); sy += ke[i] * Math.sin(y); }
      var t = Math.atan2(sy, sx) / 4; if (Math.abs(t) < 0.2) t = 0; else if (Math.PI / 4 - Math.abs(t) < 0.14) t = Math.PI / 4;
      var g = (ke[0] + ke[2]) / 2, h = (ke[1] + ke[3]) / 2, ilk = Math.abs(Math.cos(yon(k[0], k[1]) - t)) > 0.7;
      if (!ilk) { var q = g; g = h; h = q; }
      if (Math.abs(g - h) / Math.max(g, h) < 0.14) g = h = (g + h) / 2;
      var c = Math.cos(t), s2 = Math.sin(t);
      return [[-g, -h], [g, -h], [g, h], [-g, h]].map(function (p) { return [mx + (p[0] * c - p[1] * s2) / 2, my + (p[0] * s2 + p[1] * c) / 2]; });
    }
    if (N >= 5 && N <= 8) {
      var r = k.map(function (p) { return uz(p, [mx, my]); }), rm = r.reduce(topla) / N, km = ke.reduce(topla) / N;
      if (r.every(function (x) { return Math.abs(x - rm) < 0.2 * rm; }) && ke.every(function (x) { return Math.abs(x - km) < 0.32 * km; })) {
        /* neredeyse düzgün çokgen: alt kenarı yatay, tam düzgün */
        var f0 = Math.PI / 2 - Math.PI / N, ad = 2 * Math.PI / N, fk = yon([mx, my], k[0]) - f0;
        fk -= Math.round(fk / ad) * ad;
        return duzgunCokgen(mx, my, rm, N, f0 + (Math.abs(fk) < 0.3 ? 0 : fk));
      }
    }
    k = kenarOturt(k, true);
    if (N === 3) {
      /* tabanı yatay üçgende tepe ortaya yakınsa ortala (ikizkenar) */
      for (i = 0; i < 3; i++) {
        var a = k[i], b = k[(i + 1) % 3], u = k[(i + 2) % 3];
        if (a[1] === b[1] && Math.abs(u[0] - (a[0] + b[0]) / 2) < 0.1 * Math.abs(a[0] - b[0])) u[0] = (a[0] + b[0]) / 2;
      }
    }
    return k;
  }
  function topla(a, b) { return a + b; }
  /* Şekle benzemeyen eğriyi yumuşatır (titreme gider, biçim kalır). */
  function yumusat(n) {
    if (n.length < 5) return n;
    var N = Math.max(12, Math.min(160, Math.round(boyu(n) / 6))), o = esit(n, N);
    for (var t = 0; t < 3; t++) o = o.map(function (p, i) {
      return i && i < N - 1 ? [(o[i - 1][0] + 2 * p[0] + o[i + 1][0]) / 4, (o[i - 1][1] + 2 * p[1] + o[i + 1][1]) / 4] : p;
    });
    return o;
  }

  /* ---- hazır şekiller: p'den q'ya sürükleyince çıkan nesne ---- */
  function sekilYap(ad, p, q) {
    if (ad === 'cizgi') return { t: 'cok', n: duzCizgi(p, q), kapali: false };
    if (ad === 'ok' || ad === 'cift') return { t: 'ok', n: duzCizgi(p, q), cift: ad === 'cift' };
    var esitle = /^(kare|daire|besgen|altigen|yildiz)$/.test(ad);
    var g = q[0] - p[0], h = q[1] - p[1];
    if (esitle) { var b = Math.max(Math.abs(g), Math.abs(h)); g = g < 0 ? -b : b; h = h < 0 ? -b : b; }
    var x = Math.min(p[0], p[0] + g), y = Math.min(p[1], p[1] + h); g = Math.abs(g); h = Math.abs(h);
    var cx = x + g / 2, cy = y + h / 2;
    if (ad === 'daire' || ad === 'elips') return { t: 'elips', x: cx, y: cy, a: Math.max(1, g / 2), b: Math.max(1, h / 2), aci: 0 };
    var n;
    if (ad === 'ucgen') n = [[cx, y], [x + g, y + h], [x, y + h]];
    else if (ad === 'dikucgen') n = [[x, y], [x + g, y + h], [x, y + h]];
    else if (ad === 'eskenar') n = [[cx, y], [x + g, cy], [cx, y + h], [x, cy]];
    else if (ad === 'besgen') n = duzgunCokgen(cx, cy, g / 2, 5, -Math.PI / 2);
    else if (ad === 'altigen') n = duzgunCokgen(cx, cy, g / 2, 6, 0);
    else if (ad === 'yildiz') {
      var d = duzgunCokgen(cx, cy, g / 2, 5, -Math.PI / 2), ic = duzgunCokgen(cx, cy, g / 2 * 0.4, 5, -Math.PI / 2 + Math.PI / 5); n = [];
      for (var i = 0; i < 5; i++) n.push(d[i], ic[i]);
    } else if (ad === 'balon') {
      var a = y + h * 0.76; n = [[x, y], [x + g, y], [x + g, a], [x + g * 0.42, a], [x + g * 0.2, y + h], [x + g * 0.22, a], [x, a]];
    } else n = [[x, y], [x + g, y], [x + g, y + h], [x, y + h]];
    return { t: 'cok', n: n, kapali: true };
  }

  /* ================= nesneler: çiz, dokunuldu mu, taşı ================= */
  var olcer = null;
  function fontu(o) { return (o.kal ? '700 ' : '400 ') + o.b + 'px ' + FONT[o.f][1]; }
  /* Yazıyı satırlara böler: Enter'lar ve kutunun sağ sınırı (o.g) */
  function satirlar(o) {
    if (!olcer) olcer = document.createElement('canvas').getContext('2d');
    olcer.font = fontu(o);
    var s = [], en = 0;
    String(o.m).split('\n').forEach(function (par) {
      var bu = '';
      par.split(/( +)/).forEach(function (k) {
        while (olcer.measureText(bu + k).width > o.g) {
          if (bu.trim()) { s.push(bu.replace(/ +$/, '')); bu = ''; k = k.replace(/^ +/, ''); if (!k) break; continue; }
          var i = k.length; while (i > 1 && olcer.measureText(k.slice(0, i)).width > o.g) i--;
          if (i >= k.length) break;
          s.push(k.slice(0, i)); k = k.slice(i);
        }
        bu += k;
      });
      s.push(bu);
    });
    s.forEach(function (x) { en = Math.max(en, olcer.measureText(x).width); });
    return { s: s, g: en, h: s.length * o.b * SATIR };
  }
  function elipsNokta(o) {
    var n = [], c = Math.cos(o.aci), s = Math.sin(o.aci);
    for (var i = 0; i < 48; i++) { var u = o.a * Math.cos(i * Math.PI / 24), v = o.b * Math.sin(i * Math.PI / 24); n.push([o.x + u * c - v * s, o.y + u * s + v * c]); }
    return n;
  }
  function yaziKose(o) { var s = satirlar(o); return [[o.x, o.y], [o.x + s.g, o.y], [o.x + s.g, o.y + s.h], [o.x, o.y + s.h]]; }
  function hat(o) { return o.t === 'elips' ? elipsNokta(o) : o.t === 'yazi' ? yaziKose(o) : o.n; }
  function okBasi(p, q, k) {
    var a = yon(p, q), b = Math.min(Math.max(16, k * 3.4), Math.max(10, uz(p, q) * 0.45));
    return [[q[0] - b * Math.cos(a - 0.5), q[1] - b * Math.sin(a - 0.5)], q, [q[0] - b * Math.cos(a + 0.5), q[1] - b * Math.sin(a + 0.5)]];
  }
  function yolCiz(c, n, kapali) {
    c.beginPath(); c.moveTo(n[0][0], n[0][1]);
    for (var i = 1; i < n.length; i++) c.lineTo(n[i][0], n[i][1]);
    if (kapali) c.closePath();
  }
  function ciz(c, o) {
    c.strokeStyle = c.fillStyle = o.r; c.lineWidth = o.k; c.lineCap = c.lineJoin = 'round';
    if (o.t === 'yazi') {
      var s = satirlar(o); c.font = fontu(o); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      var m = c.measureText('Ağ'), u = m.fontBoundingBoxAscent || o.b * 0.92, a = m.fontBoundingBoxDescent || o.b * 0.24;
      s.s.forEach(function (x, i) { c.fillText(x, o.x, o.y + i * o.b * SATIR + (o.b * SATIR - u - a) / 2 + u); });
      return;
    }
    if (o.t === 'ciz') {
      var n = o.n;
      if (n.length < 3) {
        if (n.length < 2 || uz(n[0], n[1]) < 1) { c.beginPath(); c.arc(n[0][0], n[0][1], Math.max(1.5, o.k / 2), 0, 7); c.fill(); return; }
        yolCiz(c, n); c.stroke(); return;
      }
      c.beginPath(); c.moveTo(n[0][0], n[0][1]);
      for (var i = 1; i < n.length - 1; i++) c.quadraticCurveTo(n[i][0], n[i][1], (n[i][0] + n[i + 1][0]) / 2, (n[i][1] + n[i + 1][1]) / 2);
      c.lineTo(n[n.length - 1][0], n[n.length - 1][1]); c.stroke(); return;
    }
    if (o.t === 'ok') {
      yolCiz(c, o.n); c.stroke(); yolCiz(c, okBasi(o.n[0], o.n[1], o.k)); c.stroke();
      if (o.cift) { yolCiz(c, okBasi(o.n[1], o.n[0], o.k)); c.stroke(); }
      return;
    }
    if (o.t === 'elips') { c.beginPath(); c.ellipse(o.x, o.y, o.a, o.b, o.aci, 0, 2 * Math.PI); }
    else yolCiz(c, o.n, o.kapali);
    if (o.d && (o.t === 'elips' || o.kapali)) { c.globalAlpha = 0.3; c.fill(); c.globalAlpha = 1; }
    c.stroke();
  }
  function kapaliMi(o) { return o.t === 'elips' || o.t === 'yazi' || !!o.kapali; }
  /* ic: şeklin boş içi de sayılsın mı (taşırken evet, silerken yalnız boyalıysa) */
  function degdi(o, p, tol, ic) {
    var n = hat(o);
    if (hatUzak(p, n, kapaliMi(o)) <= tol + (o.t === 'yazi' ? 0 : o.k / 2)) return true;
    return kapaliMi(o) && (ic || o.d || o.t === 'yazi') && icinde(p, n);
  }
  function kopya(o, ek) { var y = {}, k; for (k in o) y[k] = o[k]; for (k in ek) y[k] = ek[k]; return y; }
  function donustur(o, f, olcek) {
    if (o.n) return kopya(o, { n: o.n.map(f) });
    var p = f([o.x, o.y]);
    if (o.t === 'yazi') return kopya(o, { x: p[0], y: p[1], b: Math.max(12, Math.round(o.b * olcek)), g: o.g * olcek });
    return kopya(o, { x: p[0], y: p[1], a: o.a * olcek, b: o.b * olcek });
  }
  function tasi(o, dx, dy) { return donustur(o, function (p) { return [p[0] + dx, p[1] + dy]; }, 1); }
  function olcekle(o, s) {
    var K = kutu(hat(o)), cx = K.x + K.g / 2, cy = K.y + K.h / 2;
    return donustur(o, function (p) { return [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s]; }, s);
  }
  /* Silgi: elle çizilen çizginin yalnız dokunulan yeri silinir; şekil ve yazı bütün olarak gider. */
  function sil(nes, p, r) {
    var degisti = false, o = [];
    nes.forEach(function (x) {
      if (!degdi(x, p, r, false)) { o.push(x); return; }
      degisti = true;
      if (x.t !== 'ciz' || x.n.length < 2) return;
      var n = esit(x.n, Math.max(2, Math.ceil(boyu(x.n) / 4))), par = [];
      n.concat([null]).forEach(function (q) {
        if (q && uz(q, p) > r + x.k / 2) { par.push(q); return; }
        if (par.length > 1) o.push(kopya(x, { n: par }));
        par = [];
      });
    });
    return degisti ? o : nes;
  }

  /* ================= simgeler ================= */
  function svg(ic, ek) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (ek || '') + '>' + ic + '</svg>'; }
  var IK = {
    kalem: svg('<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.5 6.5l4 4"/>'),
    duz: svg('<path d="M3 17c3-9 5 2 8-6" stroke-dasharray="2 2.6"/><rect x="12" y="9" width="9" height="9"/><path d="M14 4l2 2 4-4"/>'),
    sekil: svg('<rect x="3" y="11" width="10" height="10"/><circle cx="16" cy="8" r="5"/>'),
    yazi: svg('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),
    tasi: svg('<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>'),
    silgi: svg('<path d="M8 20h12M4.5 14.5l9-9a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3L11 20H8l-3.5-3a1.8 1.8 0 0 1 0-2.5z"/><path d="M9 10l6 6"/>'),
    geri: svg('<path d="M8 5L4 9l4 4"/><path d="M4 9h10a5.5 5.5 0 0 1 0 11H9"/>'),
    ileri: svg('<path d="M16 5l4 4-4 4"/><path d="M20 9H10a5.5 5.5 0 0 0 0 11h5"/>'),
    temiz: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
    yer: svg('<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>'),
    kapat: svg('<path d="M5 5l14 14M19 5L5 19"/>')
  };
  function sekilSimge(ad) {
    var o = sekilYap(ad, ad === 'cizgi' || /ok|cift/.test(ad) ? [4, 20] : /^(dik|elips|balon)$/.test(ad) ? [2, 5] : [3, 3], ad === 'cizgi' || /ok|cift/.test(ad) ? [20, 4] : /^(dik|elips|balon)$/.test(ad) ? [22, 19] : [21, 21]);
    function d(n, k) { return 'M' + n.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + (k ? 'z' : ''); }
    if (o.t === 'elips') return svg('<ellipse cx="' + o.x + '" cy="' + o.y + '" rx="' + o.a + '" ry="' + o.b + '"/>');
    if (o.t === 'ok') {
      var bas = function (p, q) { var a = yon(p, q); return [[q[0] - 7 * Math.cos(a - 0.5), q[1] - 7 * Math.sin(a - 0.5)], q, [q[0] - 7 * Math.cos(a + 0.5), q[1] - 7 * Math.sin(a + 0.5)]]; };
      return svg('<path d="' + d(o.n) + d(bas(o.n[0], o.n[1])) + (o.cift ? d(bas(o.n[1], o.n[0])) : '') + '"/>');
    }
    return svg('<path d="' + d(o.n, o.kapali) + '"/>');
  }

  /* ================= tahta ================= */
  function kur(ayar) {
    var stage = ayar.stage;
    var S = { ac: false, arac: 'kalem', sekil: 'dik', r: PALET[0][0], k: 5, b: 48, f: 0, kal: false, d: false, nes: [], gecmis: [], ileri: [], sec: -1, panel: '' };
    try {
      var kay = JSON.parse(localStorage.getItem('da_kalem') || '{}');
      if (/^#[0-9a-f]{6}$/i.test(kay.r)) S.r = kay.r;
      if (KALIN.indexOf(kay.k) >= 0) S.k = kay.k;
      if (BOY.indexOf(kay.b) >= 0) S.b = kay.b;
      if (FONT[kay.f]) S.f = kay.f;
      S.kal = !!kay.kal;
    } catch (e) {}
    function hatirla() { try { localStorage.setItem('da_kalem', JSON.stringify({ r: S.r, k: S.k, b: S.b, f: S.f, kal: S.kal })); } catch (e) {} }

    function el(tag, cls) { var e = document.createElement(tag); e.className = cls; e.hidden = true; stage.appendChild(e); return e; }
    /* alt: biten nesneler, üst: o an çizilen, seçim çerçevesi, silgi halkası (dokunmayı da bu alır) */
    var alt = el('canvas', 'pencv kt-alt'), ust = el('canvas', 'pencv kt-ust'), ca = alt.getContext('2d'), cu = ust.getContext('2d');
    var cub = el('div', 'pentools kt');

    /* --- görünüm: ekran değişince (tam ekran) çizim slaytla birlikte ortadan ölçeklenir --- */
    var V = { k: 1, x: 0, y: 0, g0: 0, h0: 0 };
    function sigdir() {
      var g = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!g || !h) return;
      if (!V.g0 || (!S.nes.length && !S.gecmis.length && !S.ileri.length && !yz)) { V.g0 = g; V.h0 = h; }
      V.k = Math.min(g / V.g0, h / V.h0); V.x = g / 2 - V.g0 / 2 * V.k; V.y = h / 2 - V.h0 / 2 * V.k;
      [[alt, ca], [ust, cu]].forEach(function (z) {
        z[0].width = Math.round(g * dpr); z[0].height = Math.round(h * dpr);
        z[0].style.width = g + 'px'; z[0].style.height = h + 'px';
        z[1].setTransform(dpr * V.k, 0, 0, dpr * V.k, dpr * V.x, dpr * V.y);
      });
      cizAlt(); cizUst(); yaziYer();
    }
    function sifirla(c, cv) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore(); }
    function haber() { if (ayar.degisti) ayar.degisti(); }
    function cizAlt() { haber(); sifirla(ca, alt); S.nes.forEach(function (o, i) { if (!(yz && yz.i === i)) ciz(ca, o); }); }
    var canli = null, halka = null, sira = 0;
    function cizUst() {
      sira = 0; sifirla(cu, ust);
      if (canli) { ciz(cu, canli); haber(); }
      if (S.arac === 'tasi' && S.nes[S.sec]) {
        var o = S.nes[S.sec], K = kutu(hat(o)), b = 8 + (o.t === 'yazi' ? 0 : o.k / 2);
        cu.save(); cu.strokeStyle = '#2563eb'; cu.lineWidth = 2; cu.setLineDash([8, 6]); cu.strokeRect(K.x - b, K.y - b, K.g + 2 * b, K.h + 2 * b); cu.restore();
      }
      if (halka) { cu.beginPath(); cu.arc(halka[0], halka[1], silgiR(), 0, 7); cu.fillStyle = 'rgba(148,163,184,.35)'; cu.fill(); cu.strokeStyle = '#475569'; cu.lineWidth = 2; cu.stroke(); }
    }
    function ustSonra() { if (!sira) sira = requestAnimationFrame(cizUst); }
    function silgiR() { return Math.max(16, S.k); }

    /* --- geçmiş --- */
    function koy(yeni, onceki) {
      S.gecmis.push(onceki || S.nes); if (S.gecmis.length > 150) S.gecmis.shift();
      S.ileri = []; S.nes = yeni; cizAlt(); boya();
    }
    function geri() { yaziBitir(); if (!S.gecmis.length) return; S.ileri.push(S.nes); S.nes = S.gecmis.pop(); S.sec = -1; cizAlt(); cizUst(); boya(); }
    function ileri() { yaziBitir(); if (!S.ileri.length) return; S.gecmis.push(S.nes); S.nes = S.ileri.pop(); S.sec = -1; cizAlt(); cizUst(); boya(); }
    function temizle() { yaziBitir(); S.sec = -1; if (S.nes.length) koy([]); cizUst(); boya(); }
    /* Sayfa değişince her şey (geçmiş de) silinir. */
    function bosalt() { yaziAt(); birak(); S.nes = []; S.gecmis = []; S.ileri = []; S.sec = -1; haber(); if (S.ac) { sigdir(); boya(); } }

    /* --- yazı kutusu --- */
    var yz = null; /* {el, i: düzenlenen nesne ya da -1, o: nesne} */
    function yaziAc(p, i) {
      var o;
      if (i >= 0) { o = S.nes[i]; S.r = o.r; S.b = o.b; S.f = o.f; S.kal = o.kal; }
      else {
        var sag = (stage.clientWidth - V.x) / V.k - 16, en = Math.max(8, Math.min(p[0], sag - 260));
        o = { t: 'yazi', x: en, y: p[1] - S.b * SATIR / 2, m: '', r: S.r, b: S.b, f: S.f, kal: S.kal, g: sag - en };
      }
      var t = document.createElement('textarea');
      t.className = 'kt-yazi'; t.setAttribute('aria-label', 'Tahtaya yazı yaz'); t.placeholder = 'Yaz…'; t.spellcheck = false;
      t.value = o.m; stage.appendChild(t);
      yz = { el: t, i: i, o: o };
      t.addEventListener('input', yaziYer);
      t.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); yaziBitir(); } });
      ['pointerdown', 'mousedown', 'click'].forEach(function (x) { t.addEventListener(x, function (e) { e.stopPropagation(); }); });
      cizAlt(); yaziYer(); boya(); t.focus();
    }
    function yaziYer() {
      if (!yz) return;
      var t = yz.el, o = yz.o = kopya(yz.o, { m: t.value, r: S.r, b: S.b, f: S.f, kal: S.kal }), s = satirlar(o), st = t.style;
      st.left = (V.x + o.x * V.k) + 'px'; st.top = (V.y + o.y * V.k) + 'px';
      st.font = (o.kal ? '700 ' : '400 ') + (o.b * V.k) + 'px/' + SATIR + ' ' + FONT[o.f][1];
      st.color = o.r; st.width = Math.min(o.g + 4, Math.max(s.g + o.b * 0.8, o.b * 3)) * V.k + 'px'; st.height = s.h * V.k + 'px';
      t.classList.toggle('koyu', o.r === '#ffffff'); haber();
    }
    function yaziAt() { if (!yz) return; var e = yz.el; yz = null; if (e.parentNode) e.parentNode.removeChild(e); }
    function yaziBitir() {
      if (!yz) return;
      yaziYer();
      var o = yz.o, i = yz.i; yaziAt();
      o = kopya(o, { m: o.m.replace(/\s+$/, '') });
      var yeni = S.nes.slice();
      if (i >= 0) {
        if (o.m) yeni[i] = o; else yeni.splice(i, 1);
        if (JSON.stringify(S.nes[i]) === JSON.stringify(o)) { cizAlt(); boya(); return; }
      } else if (o.m) yeni.push(o); else { cizAlt(); boya(); return; }
      koy(yeni);
    }

    /* --- dokunma: tek parmak ya da kalem çizer, ikinci dokunuş (avuç) yok sayılır --- */
    var P = null; /* {id, tip, arac, n, onceki, son} */
    function yer(e) { var r = ust.getBoundingClientRect(); return [(e.clientX - r.left - V.x) / V.k, (e.clientY - r.top - V.y) / V.k]; }
    function birak() { P = null; canli = halka = null; }
    function bulUst(p, yalnizYazi) {
      for (var i = S.nes.length - 1; i >= 0; i--) if ((!yalnizYazi || S.nes[i].t === 'yazi') && degdi(S.nes[i], p, 14, true)) return i;
      return -1;
    }
    function silgiSur(a, b) {
      var L = uz(a, b), adim = Math.max(1, Math.ceil(L / 8)), nes = S.nes;
      for (var i = 0; i <= adim; i++) nes = sil(nes, [a[0] + (b[0] - a[0]) * i / adim, a[1] + (b[1] - a[1]) * i / adim], silgiR());
      if (nes !== S.nes) { S.nes = nes; cizAlt(); }
    }
    ust.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      if (P) { if (e.pointerType === 'pen' && P.tip === 'touch') { if (P.onceki) { S.nes = P.onceki; cizAlt(); } birak(); } else return; }
      if (e.button > 0 && e.button !== 5) return;
      if (S.panel && S.panel !== 'yazi') panelAc('');
      var arac = e.button === 5 || (e.buttons & 32) ? 'silgi' : S.arac;
      if (arac === 'yazi') return; /* click'te */
      e.preventDefault();
      try { ust.setPointerCapture(e.pointerId); } catch (er) {}
      var p = yer(e);
      P = { id: e.pointerId, tip: e.pointerType, arac: arac, n: [p], onceki: S.nes, son: p };
      if (arac === 'silgi') { halka = p; silgiSur(p, p); }
      else if (arac === 'tasi') { S.sec = bulUst(p); boya(); }
      else if (arac !== 'sekil') canli = { t: 'ciz', n: P.n, r: S.r, k: S.k };
      ustSonra();
    });
    ust.addEventListener('pointermove', function (e) {
      if (!P || e.pointerId !== P.id) return;
      var olay = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!olay || !olay.length) olay = [e];
      olay.forEach(function (x) { var q = yer(x); if (uz(q, P.n[P.n.length - 1]) > 1.2 / V.k) P.n.push(q); });
      var p = P.n[P.n.length - 1];
      if (P.arac === 'silgi') { halka = p; silgiSur(P.son, p); }
      else if (P.arac === 'tasi') {
        if (S.sec >= 0 && (P.tasindi || uz(P.n[0], p) > 4)) {
          P.tasindi = true; var y = P.onceki.slice(); y[S.sec] = tasi(P.onceki[S.sec], p[0] - P.n[0][0], p[1] - P.n[0][1]); S.nes = y; cizAlt();
        }
      } else if (P.arac === 'sekil') canli = uz(P.n[0], p) > 6 ? stil(sekilYap(S.sekil, P.n[0], p)) : null;
      P.son = p; ustSonra();
    });
    function stil(o) { return kopya(o, { r: S.r, k: S.k, d: S.d }); }
    function bitti(e, iptal) {
      if (!P || e.pointerId !== P.id) return;
      var q = P, c = canli; birak();
      if (iptal) { S.nes = q.onceki; cizAlt(); cizUst(); return; }
      if (q.arac === 'silgi' || q.arac === 'tasi') { if (S.nes !== q.onceki) { var yeni = S.nes; S.nes = q.onceki; koy(yeni, q.onceki); } }
      else if (q.arac === 'sekil') {
        var p = q.n[0];
        if (!c) c = stil(S.sekil === 'cizgi' || /ok|cift/.test(S.sekil) ? sekilYap(S.sekil, [p[0] - 90, p[1]], [p[0] + 90, p[1]])
          : sekilYap(S.sekil, [p[0] - 80, p[1] - (/^(dik|elips|balon)$/.test(S.sekil) ? 55 : 80)], [p[0] + 80, p[1] + (/^(dik|elips|balon)$/.test(S.sekil) ? 55 : 80)]));
        koy(S.nes.concat([c]));
      } else {
        var ham = { t: 'ciz', n: q.n, r: S.r, k: S.k }, eski = S.nes;
        koy(eski.concat([ham]));
        if (q.arac === 'duz') {
          /* Düzeltme ayrı adımdır: Geri'ye bir kez basınca elle çizilen hâli gelir. */
          var d = tani(q.n);
          if (d) koy(eski.concat([stil(d)]));
          else if (q.n.length > 5) koy(eski.concat([kopya(ham, { n: yumusat(q.n) })]));
        }
      }
      cizUst();
    }
    ust.addEventListener('pointerup', function (e) { bitti(e); });
    ust.addEventListener('pointercancel', function (e) { bitti(e, true); });
    ust.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    ust.addEventListener('click', function (e) {
      e.stopPropagation();
      if (S.arac !== 'yazi') return;
      if (yz) { yaziBitir(); return; }
      var p = yer(e); yaziAc(p, bulUst(p, true));
    });

    /* --- araç çubuğu --- */
    function dug(ad, ik, yazi, ek) { return '<button type="button" class="kt-b' + (ek || '') + '" data-kt="' + ad + '" title="' + yazi + '" aria-label="' + yazi + '">' + ik + '<i>' + yazi + '</i></button>'; }
    cub.innerHTML = '<div class="kt-sira">' +
      dug('kalem', IK.kalem, 'Kalem') + dug('duz', IK.duz, 'Düzgün çiz') + dug('sekil', IK.sekil, 'Şekil') + dug('yazi', IK.yazi, 'Yazı') +
      dug('tasi', IK.tasi, 'Taşı') + dug('silgi', IK.silgi, 'Silgi') + '<span class="kt-ayir"></span>' +
      dug('renk', '<span class="kt-nokta"></span>', 'Renk') + dug('kalin', '<span class="kt-cizgi"><b></b></span>', 'Kalınlık') + '<span class="kt-ayir"></span>' +
      dug('geri', IK.geri, 'Geri al') + dug('ileri', IK.ileri, 'Yinele') + dug('temiz', IK.temiz, 'Temizle') + '<span class="kt-ayir"></span>' +
      dug('yer', IK.yer, 'Yer') + dug('kapat', IK.kapat, 'Kapat') + '</div>' +
      '<div class="kt-panel" data-panel="renk"><div class="kt-palet">' + PALET.map(function (p) {
        return '<button type="button" data-renk="' + p[0] + '" title="' + p[1] + '" aria-label="' + p[1] + '" style="background:' + p[0] + '"></button>';
      }).join('') + '</div><label class="kt-ozel">Başka renk <input type="color" aria-label="Başka renk seç"></label></div>' +
      '<div class="kt-panel" data-panel="kalin">' + KALIN.map(function (k) {
        return '<button type="button" class="kt-s" data-kalin="' + k + '" title="Kalınlık ' + k + '" aria-label="Kalınlık ' + k + '"><b style="width:' + k + 'px;height:' + k + 'px"></b></button>';
      }).join('') + '</div>' +
      '<div class="kt-panel" data-panel="sekil"><div class="kt-sekiller">' + SEKIL.map(function (s) {
        return '<button type="button" class="kt-s" data-sekil="' + s[0] + '" title="' + s[1] + '" aria-label="' + s[1] + '">' + sekilSimge(s[0]) + '</button>';
      }).join('') + '</div><button type="button" class="kt-m" data-dolu="1">İçini boya</button></div>' +
      '<div class="kt-panel" data-panel="yazi"><span class="kt-grup">' + FONT.map(function (f, i) {
        return '<button type="button" class="kt-m" data-font="' + i + '" style=\'font-family:' + f[1].replace(/'/g, '') + '\'>' + f[0] + '</button>';
      }).join('') + '</span><span class="kt-grup"><button type="button" class="kt-m kt-az" data-boy="-1" title="Yazıyı küçült" aria-label="Yazıyı küçült">A−</button><output class="kt-boy"></output>' +
      '<button type="button" class="kt-m kt-cok" data-boy="1" title="Yazıyı büyüt" aria-label="Yazıyı büyüt">A+</button><button type="button" class="kt-m" data-kal="1"><b>Kalın</b></button></span></div>' +
      '<div class="kt-panel" data-panel="secim"><button type="button" class="kt-m" data-olcek="0.85">Küçült</button><button type="button" class="kt-m" data-olcek="1.18">Büyüt</button><button type="button" class="kt-m kt-sil" data-secsil="1">Sil</button></div>';

    function bul(s) { return cub.querySelector(s); }
    function hepsi(s, f) { Array.prototype.forEach.call(cub.querySelectorAll(s), f); }
    function secili() { return S.arac === 'tasi' ? S.nes[S.sec] : null; }
    function panelAc(p) { S.panel = p; boya(); }
    function boya() {
      var o = secili(), pn = S.panel || (S.arac === 'yazi' || (o && o.t === 'yazi') ? 'yazi' : '');
      var r = o ? o.r : S.r, k = o && o.k ? o.k : S.k, m = o && o.t === 'yazi' ? o : S;
      hepsi('[data-panel]', function (x) { x.hidden = !(x.dataset.panel === pn || (x.dataset.panel === 'secim' && o && !S.panel)); });
      hepsi('[data-kt]', function (x) {
        var a = x.dataset.kt; x.classList.toggle('on', a === S.arac); x.classList.toggle('acik', a === S.panel);
      });
      bul('[data-kt="geri"]').disabled = !S.gecmis.length; bul('[data-kt="ileri"]').disabled = !S.ileri.length; bul('[data-kt="temiz"]').disabled = !S.nes.length;
      bul('.kt-nokta').style.background = r;
      bul('.kt-cizgi b').style.height = Math.min(22, k) + 'px'; bul('.kt-cizgi b').style.background = r;
      hepsi('[data-renk]', function (x) { x.classList.toggle('on', x.dataset.renk === r); });
      hepsi('[data-kalin]', function (x) { x.classList.toggle('on', +x.dataset.kalin === k); });
      hepsi('[data-sekil]', function (x) { x.classList.toggle('on', x.dataset.sekil === S.sekil); });
      hepsi('[data-font]', function (x) { x.classList.toggle('on', +x.dataset.font === m.f); });
      bul('[data-dolu]').classList.toggle('on', S.d); bul('[data-kal]').classList.toggle('on', !!m.kal);
      bul('.kt-boy').textContent = m.b;
      ust.style.cursor = S.arac === 'yazi' ? 'text' : S.arac === 'tasi' ? 'move' : 'crosshair';
    }
    /* Renk, kalınlık, yazı ayarı: seçili nesne varsa ona, yoksa bundan sonraki çizime */
    function uygula(ek) {
      var o = secili();
      if (o) {
        var e = {}, a; for (a in ek) if (a === 'r' || (o.t === 'yazi' ? /^(b|f|kal)$/ : /^(k|d)$/).test(a)) e[a] = ek[a];
        var y = S.nes.slice(); y[S.sec] = kopya(o, e); koy(y); cizUst(); return;
      }
      for (var k in ek) S[k] = ek[k];
      hatirla(); yaziYer(); boya();
    }
    function aracSec(a) { yaziBitir(); S.arac = a; S.sec = -1; S.panel = ''; cizUst(); boya(); }
    cub.addEventListener('mousedown', function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); }); /* yazı kutusu odağını kaybetmesin */
    ['pointerdown', 'pointerup'].forEach(function (x) { cub.addEventListener(x, function (e) { e.stopPropagation(); }); });
    cub.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });
    cub.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var d = b.dataset, o = secili();
      if (d.renk) { uygula({ r: d.renk }); panelAc(''); }
      else if (d.kalin) { uygula({ k: +d.kalin }); panelAc(''); }
      else if (d.sekil) { S.sekil = d.sekil; panelAc(''); }
      else if (d.dolu) { S.d = !S.d; boya(); }
      else if (d.font) uygula({ f: +d.font });
      else if (d.kal) uygula({ kal: !(o && o.t === 'yazi' ? o : S).kal });
      else if (d.boy) {
        var su = (o && o.t === 'yazi' ? o : S).b, uygun = BOY.filter(function (x) { return d.boy > 0 ? x > su : x < su; });
        if (uygun.length) uygula({ b: d.boy > 0 ? uygun[0] : uygun[uygun.length - 1] });
      }
      else if (d.olcek && o) { var y = S.nes.slice(); y[S.sec] = olcekle(o, +d.olcek); koy(y); cizUst(); }
      else if (d.secsil && o) secSil();
      else if (d.kt === 'renk' || d.kt === 'kalin') panelAc(S.panel === d.kt ? '' : d.kt);
      else if (d.kt === 'sekil') { var ac = S.panel === 'sekil'; aracSec('sekil'); panelAc(ac ? '' : 'sekil'); }
      else if (d.kt === 'geri') geri();
      else if (d.kt === 'ileri') ileri();
      else if (d.kt === 'temiz') temizle();
      else if (d.kt === 'yer') cub.classList.toggle('altta');
      else if (d.kt === 'kapat') kapat();
      else if (d.kt) aracSec(d.kt);
      if (yz) yz.el.focus();
    });
    bul('input[type=color]').addEventListener('change', function (e) { uygula({ r: e.target.value }); panelAc(''); if (yz) yz.el.focus(); });
    function secSil() { var y = S.nes.slice(); y.splice(S.sec, 1); S.sec = -1; koy(y); cizUst(); }

    /* --- aç, kapat, klavye --- */
    function ac() { S.ac = true; alt.hidden = ust.hidden = cub.hidden = false; document.body.classList.add('drawing'); sigdir(); boya(); if (ayar.durum) ayar.durum(true); }
    /* Tahtada o an görünen: nes biten nesneler, suren çizilmekte olan çizgi ya da yazılmakta olan yazı; g0, h0 çizimin ölçüsü */
    function anlik() {
      if (!S.ac) return { nes: [], suren: null, g0: V.g0, h0: V.h0 };
      return { nes: yz && yz.i >= 0 ? S.nes.filter(function (o, i) { return i !== yz.i; }) : S.nes, suren: yz ? (yz.o.m.trim() ? yz.o : null) : canli, g0: V.g0, h0: V.h0 };
    }
    function kapat() {
      if (!S.ac) return;
      yaziBitir(); birak(); S.ac = false; S.panel = ''; S.sec = -1;
      alt.hidden = ust.hidden = cub.hidden = true; document.body.classList.remove('drawing'); haber();
      if (ayar.durum) ayar.durum(false);
    }
    document.addEventListener('keydown', function (e) {
      if (!S.ac || yz) return;
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? ileri() : geri(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); ileri(); }
      else if ((k === 'delete' || k === 'backspace') && secili()) { e.preventDefault(); secSil(); }
    });
    var sayfa = null;
    document.addEventListener('slide', function (e) { if (sayfa !== null && sayfa === e.detail) return; sayfa = e.detail; bosalt(); });
    window.addEventListener('resize', function () { if (S.ac) sigdir(); });
    if (window.ResizeObserver) new ResizeObserver(function () { if (S.ac) sigdir(); }).observe(stage);

    return {
      ac: ac, kapat: kapat, acik: function () { return S.ac; }, bosalt: bosalt, anlik: anlik,
      /* Esc: önce açık yazı ya da panel, sonra kalem kapanır */
      esc: function () { if (yz) yaziBitir(); else if (S.panel) panelAc(''); else kapat(); }
    };
  }

  window.daKalemKur = kur;
  window.daKalemIc = { tani: tani, sil: sil, sekilYap: sekilYap, ciz: ciz, yumusat: yumusat, olcekle: olcekle, tasi: tasi, degdi: degdi, satirlar: satirlar, SEKIL: SEKIL }; /* deneme için */
})();
