/* Ders Atölyesi · Yağmur Ormanı motoru (yagmur-ormani.html, js/orman.js, js/orman-dil.js, docs/MIMARI.md 6.59)
   Saf hesap: ekran, Blockly ve ağ yoktur, Node'da da çalışır (scripts/orman.js bunu dener).
   - Ölçü santimetre, açı derece (0 sağ, 90 aşağı), adım 1/60 saniye. Saha 236 x 114; iki yarı saha birbirinin 180 derece dönmüşüdür.
   - Yer hesapları takımın kendi yarısına göredir (yerel); alan() ve yerel() çevirir. Takım 0 biziz, takım 1 ortak takım.
   - Yerleşim, model ve adlar BİZİMDİR. Resmî sahanın yerleşimi, çizimi ya da kitap cümlesi buraya konmaz (6.56 hak sınırı). */
var daOrman = (function () {
  'use strict';
  var EN = 236, BOY = 114, YARI = 118, SURE = 150, DT = 1 / 60, RR = 8, JR = 1.7, TUR_CM = 17.6, RAD = Math.PI / 180;
  var ROL = [
    { kod: 'surucu', ad: 'Sürücü', arac: 'Kumanda ve sürüş tabanı', ne: 'Tabanı kumandayla ya da programla sürer; jetonları tepsiyle toplayıp götürür.', kural: 'Tabana elle dokunamaz. Sıkışırsa hakeme haber verir.' },
    { kod: 'operator', ad: 'Operatör', arac: 'Motorsuz fırlatıcı', ne: 'Kendi alanındaki jetonları Ulu Ağaç’a ve ortak barınağa atar.', kural: 'Aracında motor ve sensör olmaz, alanından dışarı taşmaz.' },
    { kod: 'teknisyen', ad: 'Teknisyen', arac: 'Tek motor ve renk sensörlü kol', ne: 'Koluyla türleri Fidanlık’a, istilacıları karantinaya ayırır. Taban alanına gelince ona yalnız o dokunabilir.', kural: 'Jeton alandan elle çıkmaz; kol ya da taban çıkarır.' },
    { kod: 'uzman', ad: 'Uzman', arac: 'Ulu Ağaç’ın çift motoru ve bilgisayar', ne: 'Ağacın kapısını çevirir, kaynakları tepeye çıkarır. Bilgisayardaki programlarla öteki araçları da çalıştırabilir.', kural: 'Alanına düşen jetonu yalnız geri yolluğa koyar.' }
  ];
  var RENK = { tur: 'GREEN', kaynak: 'ORANGE', ist: 'PURPLE', kra: 'MAGENTA' };
  /* Yerel yerler */
  var Y = {
    tek: { x: 28, y: 0, w: 34, h: 34 }, op: { x: 0, y: 86, w: 30, h: 28 }, uz: { x: 96, y: 94, w: 22, h: 20 }, topla: { x: 0, y: 77, w: 43, h: 37 },
    fidan: { x: 66, y: 2, w: 26, h: 26 }, karantina: { x: 2, y: 2, w: 24, h: 26 }, selale: { x: 97, y: 0, w: 18, h: 12 }, kovukOnu: { x: 14, y: 47, w: 19, h: 22 },
    agac: { x: 58, y: 62, r: 8 }, dip: 19, kovuk: { x: 7, y: 58, r: 7 }, yuva: { x: 58, y: 108, r: 6 }, kovan: { x: 86, y: 108, r: 6 },
    kol: { x: 45, y: 14, b: 10 }, at: { x: 22, y: 92 }, bas: { x: 40, y: 26 }
  };
  var BARINAK = { x: YARI, y: BOY / 2, r: 15 };
  var KATI = ['agac', 'kovuk', 'yuva', 'kovan'];
  var ILK_TUR = [[38, 42], [78, 38], [88, 62], [72, 88], [100, 84]], ILK_KAYNAK = [[38, 76], [50, 90], [92, 76], [80, 50], [104, 32]], ILK_IST = [[34, 72], [76, 76], [66, 38]];

  function norm(a) { a = (a + 180) % 360; if (a < 0) a += 360; return a - 180; }
  function kis(v, a, z) { return v < a ? a : v > z ? z : v; }
  function uz(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function icinde(p, k, pay) { pay = pay || 0; return p.x >= k.x - pay && p.x <= k.x + k.w + pay && p.y >= k.y - pay && p.y <= k.y + k.h + pay; }
  function cev(i, p) { return i ? { x: EN - p.x, y: BOY - p.y } : { x: p.x, y: p.y }; }        // alan <-> yerel (aynı işlem)
  function cevA(i, a) { return i ? norm(a + 180) : a; }

  /* Canlının ölçülen özellikleri: 0-1 arası. Yerlide anten kısa, benek az; istilacıda tersi. Renk ayırt etmez, bilerek karışıktır. */
  function canli(r, ist, renk) { function g(o, y) { return kis(o + (r() + r() - 1) * y, 0, 1); }
    return { ist: !!ist, renk: renk === undefined ? r() : renk, anten: g(ist ? 0.72 : 0.3, 0.3), benek: g(ist ? 0.7 : 0.28, 0.32), boy: g(0.5, 0.45) }; }
  /* En yakın 3 örneğin çoğunluğu. ornek: [{renk, anten, benek, boy, ist}] */
  function tahmin(ornek, c) { if (!ornek || !ornek.length) return '';
    var l = ornek.map(function (o) { return [Math.pow((o.renk - c.renk), 2) + Math.pow(o.anten - c.anten, 2) + Math.pow(o.benek - c.benek, 2) + Math.pow(o.boy - c.boy, 2), o.ist]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3);
    return l.filter(function (x) { return x[1]; }).length * 2 > l.length ? 'istilaci' : 'yerli'; }

  function dunya(o) { o = o || {};
    var s = (o.tohum || Math.floor(Math.random() * 1e9) + 1) >>> 0;
    var W = { t: 0, mac: !!o.mac, sapma: o.sapma === undefined ? 1 : o.sapma, kilik: o.kilik === 'hep' ? 'hep' : !!o.kilik, bitti: false, jet: [], tak: [], olay: [], no: 0, model: o.model || null,
      r: function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } };
    for (var i = 0; i < 2; i++) { var b = cev(i, Y.bas);
      W.tak.push({ i: i, robot: { x: b.x, y: b.y, a: cevA(i, 90), l: 0, r: 0, hl: 0, hr: 0, sol: 0, sag: 0, yaw: 0, k: null, sap: 1 },
        kol: { aci: 0, v: 0, k: null, jet: null }, agac: { aci: -90, kok: 0, tepe: 0, al: 0, l: null, r: null, vl: 0, vr: 0 },
        op: [], tek: [], yuva: false, kovuk: false, selale: 0, selT: -9, kra: false, ceza: 0, cezaT: -9, ekli: 0, atT: -9, isik: '', oto: {}, kum: { l: 0, r: 0 } });
      kur(W, i, kis((i ? o.ortakIst === undefined ? 2 : o.ortakIst : o.ist) | 0, 0, 5)); }
    return W; }
  function jeton(W, i, tur, p, yer) { var q = p ? cev(i, p) : { x: 0, y: 0 }, kl = tur === 'ist' && W.kilik && (W.kilik === 'hep' || W.r() < 0.5);
    var j = { id: ++W.no, tur: tur, x: q.x, y: q.y, vx: 0, vy: 0, yer: yer || '', kilik: kl, c: tur === 'kaynak' || tur === 'kra' ? null : canli(W.r, tur === 'ist', tur === 'tur' || kl ? 0.25 + W.r() * 0.2 : 0.75 + W.r() * 0.2), u: null }; W.jet.push(j); return j; }
  function kur(W, i, ist) { var T = W.tak[i], k; T.ekli = ist;
    ILK_TUR.forEach(function (p) { jeton(W, i, 'tur', { x: p[0], y: p[1] }); }); ILK_KAYNAK.forEach(function (p) { jeton(W, i, 'kaynak', { x: p[0], y: p[1] }); });
    for (k = 0; k < 6; k++) T.op.push(jeton(W, i, 'kaynak', null, 'op')); for (k = 0; k < 2; k++) T.op.push(jeton(W, i, 'tur', null, 'op'));
    for (k = 0; k < 5; k++) T.tek.push(jeton(W, i, 'tur', null, 'tek'));
    for (k = 0; k < ist; k++) { if (k % 2) { var p = ILK_IST[(k - 1) / 2]; jeton(W, i, 'ist', { x: p[0], y: p[1] }); } else T.tek.splice(Math.floor(W.r() * (T.tek.length + 1)), 0, jeton(W, i, 'ist', null, 'tek')); } }
  function haber(W, T, m, tip) { W.olay.push({ t: W.t, i: T.i, m: m, tip: tip || '' }); if (W.olay.length > 60) W.olay.shift(); }

  /* ---------- Komutlar (kumanda, düğme ve program hep buradan geçer) ---------- */
  function sayi(v, a, z, o) { v = +v; return isFinite(v) ? kis(v, a, z) : o; }
  function taban(W, T, k) { var R = T.robot; R.sap = 1 + (W.r() - 0.5) * 0.02 * W.sapma; R.k = k; if (k && k.m === 'don') { k.b = R.yaw; k.h = Math.max(0, k.h + (W.r() - 0.5) * 2.4 * W.sapma); } if (!k) { R.hl = R.hr = 0; } return k; }
  function kumanda(T, l, r) { T.kum.l = sayi(l, -100, 100, 0); T.kum.r = sayi(r, -100, 100, 0); }
  function kolSur(T, k) { T.kol.k = k; return k; }
  function agacSur(T, yan, k) { T.agac[yan] = k; return k; }
  function firlat(W, T, aci, guc, tur) { if (W.bitti || W.t - T.atT < 0.9) return false; var n = -1; T.op.forEach(function (j, i) { if (n < 0 && (!tur || j.tur === tur)) n = i; }); if (n < 0) return false;
    var j = T.op.splice(n, 1)[0], m = 15 + sayi(guc, 0, 100, 50) * 1.15, s = function () { return (W.r() + W.r() + W.r() - 1.5) * 1.5 * W.sapma; }, a = (sayi(aci, -180, 180, 0) + s() * 0.7) * RAD; m += s() * (1 + m / 90);
    var b = cev(T.i, Y.at), h = cev(T.i, { x: kis(Y.at.x + Math.cos(a) * m, 2, EN - 2), y: kis(Y.at.y + Math.sin(a) * m, 2, BOY - 2) });
    j.yer = 'hava'; j.x = b.x; j.y = b.y; j.u = { x0: b.x, y0: b.y, x1: h.x, y1: h.y, t: 0, T: 0.35 + m / 200, i: T.i }; T.atT = W.t; return true; }
  function opTopla(W, T) { var n = 0; W.jet.forEach(function (j) { if (j.yer || j.vx || j.vy || j.tur === 'ist' || j.tur === 'kra') return; if (icinde(cev(T.i, j), Y.topla)) { j.yer = 'op'; T.op.push(j); n++; } }); return n; }
  function tekTopla(W, T) { var n = 0; W.jet.forEach(function (j) { if (j.yer || j.vx || j.vy || j.tur === 'kra') return; if (icinde(cev(T.i, j), Y.tek, -1)) { j.yer = 'tek'; T.tek.push(j); n++; } }); return n; }
  function koy(W, T) { var K = T.kol; if (W.bitti || K.jet || Math.abs(K.aci) > 15 || !T.tek.length) return false; K.jet = T.tek.shift(); K.jet.yer = 'kol'; return true; }
  function geriYolla(W, T) { var n = 0; W.jet.forEach(function (j) { if (j.yer || j.tur === 'ist' || j.tur === 'kra') return; if (icinde(cev(T.i, j), Y.uz)) { var p = cev(T.i, { x: 100 + W.r() * 10, y: 82 + W.r() * 5 }); j.x = p.x; j.y = p.y; j.vx = j.vy = 0; n++; } }); return n; }
  /* Hakeme haber: taban Teknisyen alanına döner, tepsideki jetonlar oyundan çıkar */
  function hakem(W, T) { if (W.bitti) return; var n = 0; tepside(W, T).forEach(function (j) { j.yer = 'dis'; n++; }); var b = cev(T.i, Y.bas), R = T.robot; R.x = b.x; R.y = b.y; R.a = cevA(T.i, 90); R.l = R.r = R.hl = R.hr = 0; R.k = null;
    haber(W, T, 'Taban Teknisyen alanına döndü' + (n ? ', tepsideki ' + n + ' jeton oyundan çıktı' : '') + '.', 'uyari'); }
  function tepsiMi(R, j) { var c = Math.cos(R.a * RAD), s = Math.sin(R.a * RAD), dx = j.x - R.x, dy = j.y - R.y, x = dx * c + dy * s, y = -dx * s + dy * c; return x > 5 && x < 17 && Math.abs(y) < 8.5 ? { x: x, y: y } : null; }
  function tepside(W, T) { return W.jet.filter(function (j) { return !j.yer && !j.u && tepsiMi(T.robot, j); }); }
  function gorulen(T) { return T.kol.jet && Math.abs(T.kol.aci) < 30 ? T.kol.jet : null; }
  function renk(T) { var j = gorulen(T); return !j ? 'NOCOLOR' : j.kilik ? 'GREEN' : RENK[j.tur]; }
  function kamera(W, T) { var j = gorulen(T); if (!j) return 'bos'; if (!j.c) return 'kaynak'; if (T.i) return j.tur === 'ist' ? 'istilaci' : 'yerli'; return tahmin(W.model, j.c) || 'bilmiyor'; }

  /* ---------- Bir adım ---------- */
  function motor(k, dt) { // komut ilerler; yüzde hız döner, bitince k.bitti
    if (!k || k.bitti) return 0; if (k.m === 'sur') return k.v; if (k.m === 'sure') { k.kal -= dt; if (k.kal <= 0) { k.bitti = true; return 0; } return k.v; } return k.v; }
  function robotAdim(W, T) { var R = T.robot, k = R.k, hl = 0, hr = 0;
    if (T.kum.l || T.kum.r) { if (k) { k.bitti = true; R.k = k = null; } hl = T.kum.l; hr = T.kum.r; }
    else if (k) { if (k.m === 'tank') { hl = k.l; hr = k.r; } else if (k.m === 'sure') { k.kal -= DT; hl = k.l; hr = k.r; if (k.kal <= 0) k.bitti = true; }
      else if (k.m === 'derece') { var fr = k.kal / 360 * TUR_CM; hl = k.l; hr = k.r; var mx = Math.max(Math.abs(hl), Math.abs(hr), 1), sn = Math.min(1, Math.max(14, fr * 9) / mx); hl *= sn; hr *= sn; if (k.kal <= 0) k.bitti = true; }
      else if (k.m === 'don') { var kalan = k.h - Math.abs(R.yaw - k.b), v = Math.min(k.v, Math.max(7, kalan * 1.1)); hl = k.y * v; hr = -k.y * v; if (kalan <= 0.4) k.bitti = true; }
      if (k.bitti) { hl = hr = 0; R.k = null; } }
    var iv = 420 * DT; R.l += kis(hl - R.l, -iv, iv); R.r += kis(hr - R.r, -iv, iv); if (k && k.m === 'don' && k.bitti) R.l = R.r = 0;
    var vl = R.l * 0.4 * R.sap, vr = R.r * 0.4, v = (vl + vr) / 2, w = (vl - vr) / 22 / RAD, x0 = R.x, y0 = R.y, a0 = R.a;
    var tas = v > -1 && (Math.abs(v) > 0.2 || Math.abs(w) > 1) ? tepside(W, T).map(function (j) { return { j: j, p: tepsiMi(R, j) }; }) : [];
    R.a = norm(R.a + w * DT); R.yaw += w * DT; R.x += Math.cos(R.a * RAD) * v * DT; R.y += Math.sin(R.a * RAD) * v * DT; R.v = v; R.sol += R.l / 100 * 818 * DT; R.sag += R.r / 100 * 818 * DT;
    if (k && k.m === 'derece') k.kal -= Math.max(Math.abs(R.l), Math.abs(R.r)) / 100 * 818 * DT;
    /* Katılar: modeller, oyuncu alanlarının önü, duvar */
    for (var i = 0; i < 2; i++) { KATI.forEach(function (ad) { var K = cev(i, Y[ad]), d = uz(R, K), en = Y[ad].r + RR; if (d < en) { if (i === T.i && v > 8) carp(W, T, ad); var u = d || 1; R.x = K.x + (R.x - K.x) / u * en; R.y = K.y + (R.y - K.y) / u * en; } });
      ['op', 'uz', 'tek'].forEach(function (ad) { if (ad === 'tek' && i === T.i) return; var q = Y[ad], p = cev(i, R), nx = kis(p.x, q.x, q.x + q.w), ny = kis(p.y, q.y, q.y + q.h), d = Math.hypot(p.x - nx, p.y - ny); if (d < RR) { if (!d) { p.y = ad === 'tek' ? q.y + q.h + RR : q.y - RR; } else { p.x = nx + (p.x - nx) / d * RR; p.y = ny + (p.y - ny) / d * RR; } p = cev(i, p); R.x = p.x; R.y = p.y; } }); }
    R.x = kis(R.x, RR, EN - RR); R.y = kis(R.y, RR, BOY - RR);
    /* Tepsi: ileri giderken ve dönerken taşır, geri çekilince bırakır */
    tas.forEach(function (o) { var c = Math.cos(R.a * RAD), s = Math.sin(R.a * RAD), x = Math.max(o.p.x, 9.6), y = kis(o.p.y, -6.4, 6.4); o.j.x = R.x + x * c - y * s; o.j.y = R.y + x * s + y * c; o.j.vx = o.j.vy = 0; });
    R.yol = Math.hypot(R.x - x0, R.y - y0) + Math.abs(norm(R.a - a0)) * 0.05; }
  function carp(W, T, ad) { var n, j, p;
    if (ad === 'kovuk' && !T.kovuk) { T.kovuk = true; for (n = 0; n < 5; n++) { j = jeton(W, T.i, 'kaynak', { x: 17 + W.r() * 4, y: 50 + n * 4 }); p = cevA(T.i, -40 + n * 20) * RAD; j.vx = Math.cos(p) * (30 + W.r() * 20); j.vy = Math.sin(p) * (30 + W.r() * 20); } haber(W, T, 'Kovuk Ağaç açıldı, 5 kaynak çıktı.', 'iyi'); }
    if (ad === 'yuva' && !T.yuva) { T.yuva = true; for (n = 0; n < 4; n++) { j = jeton(W, T.i, 'tur', { x: 52 + n * 4, y: 98 }); p = cevA(T.i, -140 + n * 33) * RAD; j.vx = Math.cos(p) * (30 + W.r() * 20); j.vy = Math.sin(p) * (30 + W.r() * 20); } haber(W, T, 'Yuva açıldı, 4 tür çıktı.', 'iyi'); } }
  function kraliceDus(W, T) { if (T.kra) return; T.kra = true; var j = jeton(W, T.i, 'kra', { x: 86, y: 98 }), p = cevA(T.i, -100) * RAD; j.vx = Math.cos(p) * 30; j.vy = Math.sin(p) * 30; haber(W, W.tak[1 - T.i], 'Dördüncü tür Fidanlık’ta: karşı kovandaki istilacı kraliçe devrildi.', 'iyi'); }
  function agacaGir(W, T, j, a) { if (j.tur !== 'kaynak' || Math.abs(norm(a - T.agac.aci)) > 48) return false; j.yer = 'agac'; j.vx = j.vy = 0; T.agac.kok++; return true; }
  function aracAdim(W, T) { var K = T.kol, A = T.agac, k = K.k, v = motor(k, DT), once = K.aci;
    if (k && !k.bitti) { if (k.m === 'konum') { v = Math.sign(k.h - K.aci) * Math.abs(k.v); } var d = v * 4 * DT;
      if (k.m === 'konum' && Math.abs(k.h - K.aci) <= Math.abs(d)) { d = k.h - K.aci; k.bitti = true; } if (k.m === 'derece') { if (k.kal <= Math.abs(d)) { d = Math.sign(d) * k.kal; k.bitti = true; } k.kal -= Math.abs(d); }
      K.aci = kis(K.aci + d, -130, 130); if (K.aci === once && Math.abs(K.aci) === 130) k.bitti = true; }
    K.v = (K.aci - once) / DT / 4; if (k && k.bitti) K.k = null;
    if (K.jet && Math.abs(K.aci) >= 70 && K.v * K.aci > 0) { var y = Math.sign(K.aci), j = K.jet, p = cev(T.i, { x: Y.kol.x + y * 12, y: Y.kol.y }), s = 13 + Math.min(100, Math.abs(K.v)) * 0.18 + (W.r() - 0.5) * 3 * W.sapma, h = Math.sqrt(2 * 60 * s), a = cevA(T.i, (y > 0 ? 0 : 180) + (W.r() - 0.5) * 16 * W.sapma) * RAD; K.jet = null; j.yer = ''; j.x = p.x; j.y = p.y; j.vx = Math.cos(a) * h; j.vy = Math.sin(a) * h; }
    ['l', 'r'].forEach(function (yan) { var k = A[yan], v = motor(k, DT), oran = yan === 'l' ? 3.6 : 1.8, d = v * oran * DT;
      if (k && k.m === 'derece' && !k.bitti) { if (k.kal <= Math.abs(d)) { d = Math.sign(d) * k.kal; k.bitti = true; } k.kal -= Math.abs(d); }
      A['v' + yan] = v; if (yan === 'r') A.aci = norm(A.aci + d); else if (d > 0 && A.kok && A.tepe < 15) { A.al += d; if (A.al >= 360) { A.al -= 360; A.kok--; A.tepe++; } } if (k && k.bitti) A[yan] = null; }); }
  function jetonAdim(W) { var J = W.jet, i, j, k, d;
    for (i = 0; i < J.length; i++) { j = J[i];
      if (j.u) { var u = j.u; u.t += DT; var f = Math.min(1, u.t / u.T); j.x = u.x0 + (u.x1 - u.x0) * f; j.y = u.y0 + (u.y1 - u.y0) * f; if (f === 1) { var a = Math.atan2(u.y1 - u.y0, u.x1 - u.x0); j.yer = ''; j.u = null; j.vx = Math.cos(a) * 12; j.vy = Math.sin(a) * 12; inis(W, j, u.i); } continue; }
      if (j.yer) continue;
      d = Math.hypot(j.vx, j.vy); if (d) { var y = Math.max(0, d - 60 * DT); j.vx *= y / d; j.vy *= y / d; j.x += j.vx * DT; j.y += j.vy * DT; } }
    var S = J.filter(function (j) { return !j.yer && !j.u; });
    for (i = 0; i < S.length; i++) { j = S[i];
      for (k = i + 1; k < S.length; k++) { var o = S[k], dx = o.x - j.x, dy = o.y - j.y; if (dx > 3.4 || dx < -3.4 || dy > 3.4 || dy < -3.4) continue; d = Math.hypot(dx, dy); if (d < 2 * JR) { if (!d) { dx = 0.01; d = 0.01; } var it = (2 * JR - d) / 2 / d; j.x -= dx * it; j.y -= dy * it; o.x += dx * it; o.y += dy * it; } }
      for (k = 0; k < 2; k++) { var T = W.tak[k], R = T.robot; d = uz(j, R); if (d < RR + JR) { d = d || 0.01; j.x = R.x + (j.x - R.x) / d * (RR + JR); j.y = R.y + (j.y - R.y) / d * (RR + JR); }
        for (var m = 0; m < KATI.length; m++) { var K = cev(k, Y[KATI[m]]), en = Y[KATI[m]].r + JR; d = uz(j, K); if (KATI[m] === 'agac' && d < en + 1.6 && agacaGir(W, T, j, cevA(k, Math.atan2(j.y - K.y, j.x - K.x) / RAD))) break; if (d < en) { d = d || 0.01; j.x = K.x + (j.x - K.x) / d * en; j.y = K.y + (j.y - K.y) / d * en; } }
        if (j.yer) break;
        if (j.tur === 'tur' && icinde(cev(k, j), Y.selale) && W.t - T.selT > 0.35 && T.selale < 50) { T.selT = W.t; T.selale++; var c = cev(k, { x: 80 + W.r() * 12, y: 41 + W.r() * 6 }); j.x = c.x; j.y = c.y; j.vx = j.vy = 0; } }
      j.x = kis(j.x, JR, EN - JR); j.y = kis(j.y, JR, BOY - JR); } }
  function inis(W, j, i) { for (var k = 0; k < 2; k++) for (var m = 0; m < KATI.length; m++) { var K = cev(k, Y[KATI[m]]), d = uz(j, K), T = W.tak[k]; if (d > Y[KATI[m]].r + 3.5) continue; var a = Math.atan2(cev(i, Y.at).y - K.y, cev(i, Y.at).x - K.x);
      if (KATI[m] === 'agac' && agacaGir(W, T, j, cevA(k, a / RAD))) return; if (k === i) carp(W, T, KATI[m]); a += (W.r() - 0.5) * 1.6; j.x = K.x + Math.cos(a) * (Y[KATI[m]].r + 3); j.y = K.y + Math.sin(a) * (Y[KATI[m]].r + 3); j.vx = Math.cos(a) * 28; j.vy = Math.sin(a) * 28; return; } }
  function tabanlar(W) { var A = W.tak[0].robot, B = W.tak[1].robot, d = uz(A, B); if (d >= 2 * RR) return; d = d || 0.01; var nx = (B.x - A.x) / d, ny = (B.y - A.y) / d, it = (2 * RR - d) / 2; A.x -= nx * it; A.y -= ny * it; B.x += nx * it; B.y += ny * it;
    var yak = function (R, x, y) { return (Math.cos(R.a * RAD) * x + Math.sin(R.a * RAD) * y) * (R.v || 0); }, a = yak(A, nx, ny), b = yak(B, -nx, -ny), T = W.tak[0];
    if (a > 10 && a > b * 1.5 && W.t - T.cezaT > 5 && W.mac && !(T.oto.rol && T.oto.rol.surucu)) { T.cezaT = W.t; T.ceza++; haber(W, T, T.ceza > 2 ? 'Üçüncü engelleme: maç puanı sıfır.' : 'Ortak takımın tabanını ittin: ' + (T.ceza === 1 ? '10' : '20') + ' puan ceza.', 'kotu'); } }

  function adim(W) { if (W.bitti) return;
    W.t += DT; W.tak.forEach(function (T) { if (T.oto && T.oto.rol) oto(W, T); });
    W.tak.forEach(function (T) { robotAdim(W, T); aracAdim(W, T); }); tabanlar(W); jetonAdim(W);
    W.tak.forEach(function (T) { if (!W.tak[1 - T.i].kra && say(W, T, 'fidan') >= 4) kraliceDus(W, W.tak[1 - T.i]); });
    if (W.mac && W.t >= SURE - 1e-6) { W.t = SURE; W.bitti = true; W.tak.forEach(function (T) { T.robot.k = null; T.robot.l = T.robot.r = 0; }); } }

  /* ---------- Puan ---------- */
  function yerde(W, T, ad) { return W.jet.filter(function (j) { if (j.yer || j.u) return false; var p = cev(T.i, j); if (ad === 'dip') return uz(p, Y.agac) <= Y.dip; return icinde(p, Y[ad]); }); }
  function say(W, T, ad) { return yerde(W, T, ad).filter(function (j) { return j.tur === 'tur'; }).length; }
  function barinak(W) { return W.jet.filter(function (j) { return !j.yer && !j.u && (j.tur === 'tur' || j.tur === 'kaynak') && uz(j, BARINAK) <= BARINAK.r - JR; }).length; }
  function puan(W, i) { var T = W.tak[i || 0], F = say(W, T, 'fidan'), D = say(W, T, 'dip'), K = say(W, T, 'kovukOnu'), uc = function (n) { return Math.min(3, n); }, kar = yerde(W, T, 'karantina').filter(function (j) { return j.tur === 'ist' || j.tur === 'kra'; }).length, b = barinak(W), bonus = F >= 3 && W.tak[1 - T.i].kra;
    var s = [
      { kod: 'yasam', ad: 'Yaşam alanları', p: 20 * (uc(F) + uc(D) + uc(K)) + (bonus ? 40 : 0), not: 'Fidanlık ' + uc(F) + ', ağaç dibi ' + uc(D) + ', kovuk önü ' + uc(K) + ' (her biri en çok 3)' + (bonus ? ', kraliçe devrildi +40' : '') },
      { kod: 'agac', ad: 'Ulu Ağaç', p: 5 * T.agac.kok + 10 * T.agac.tepe, not: 'Kökte ' + T.agac.kok + ', tepede ' + T.agac.tepe + ' (en çok 15)' },
      { kod: 'selale', ad: 'Şelale', p: 5 * T.selale, not: T.selale + ' geçiş (en çok 50)' },
      { kod: 'uyanis', ad: 'Orman uyanıyor', p: (T.yuva ? 30 : 0) + (T.kovuk ? 20 : 0), not: 'Yuva ' + (T.yuva ? 'açıldı' : 'kapalı') + ', Kovuk Ağaç ' + (T.kovuk ? 'açıldı' : 'kapalı') },
      { kod: 'barinak', ad: 'Ortak barınak', p: 5 * b, not: b + ' jeton; iki takıma da yazılır' },
      { kod: 'istilaci', ad: 'İstilacı sınavı', p: 20 * T.ekli + 10 * kar, not: T.ekli + ' eklendi, ' + kar + ' karantinada' }];
    var ara = s.reduce(function (t, x) { return t + x.p; }, 0), ceza = T.ceza > 2 ? ara : T.ceza === 2 ? 30 : T.ceza ? 10 : 0;
    return { sat: s, ceza: ceza, cezaN: T.ceza, toplam: T.ceza > 2 ? 0 : ara - ceza }; }

  /* ---------- Sanal takım arkadaşları ---------- */
  function git(W, T, h, dur, kacma) { var R = T.robot, p = cev(T.i, R), a = cevA(T.i, R.a), hx = h.x, hy = h.y, dx = hx - p.x, dy = hy - p.y, m = Math.hypot(dx, dy); if (m <= dur) return true;
    KATI.forEach(function (ad) { if (ad === kacma) return; var K = Y[ad], kx = K.x - p.x, ky = K.y - p.y, il = (kx * dx + ky * dy) / m, yan = (kx * dy - ky * dx) / m, en = K.r + RR + 2; if (il > 0 && il < m && Math.abs(yan) < en) { var ex = dx / m * il - kx, ey = dy / m * il - ky, e = Math.hypot(ex, ey); if (e < 0.3) { ex = -dy / m; ey = dx / m; e = 1; } hx = K.x + ex / e * (en + 5); hy = K.y + ey / e * (en + 5); } });
    var hata = norm(Math.atan2(hy - p.y, hx - p.x) / RAD - a), v = 62 * Math.max(0, Math.cos(hata * RAD)), d = kis(hata * 0.75, -42, 42); if (Math.abs(hata) > 55) v = 0; if (Math.abs(d) < 9 && v === 0) d = Math.sign(d) * 9; T.kum.l = v + d; T.kum.r = v - d; return false; }
  function otoSurucu(W, T) { var o = T.oto, R = T.robot, p = cev(T.i, R), kal = W.mac ? SURE - W.t : 99; T.kum.l = T.kum.r = 0;
    if (o.geri > 0) { o.geri -= DT; T.kum.l = T.kum.r = -45; if (o.geri <= 0) o.is = null; return; }
    o.dur = o.is && (R.yol || 0) < 0.04 ? (o.dur || 0) + DT : 0; if (o.dur > 1.2) { o.dur = 0; if (o.is && o.is.j) { o.kac = o.kac || {}; o.kac[o.is.j.id] = W.t; } o.geri = 0.7 + W.r() * 0.5; return; }
    if (o.is && W.t - o.is.t > 14) { if (o.is.j) { o.kac = o.kac || {}; o.kac[o.is.j.id] = W.t; } o.is = null; }
    if (!o.is) { if (!T.yuva && kal > 25) o.is = { ad: 'yuva', a: 0 }; else if (!T.kovuk && kal > 20) o.is = { ad: 'kovuk', a: 0 };
      else { var en = 1e9, sec = null, dip = say(W, T, 'dip'), onu = say(W, T, 'kovukOnu'); W.jet.forEach(function (j) { if (j.yer || j.u || j.vx || j.vy) return; var q = cev(T.i, j); if (q.x > 128 || q.x < 11 || q.y < 11 || q.y > 103 || (o.kac && W.t - (o.kac[j.id] || -99) < 25)) return; if (uz(q, BARINAK) < 17 || icinde(q, Y.fidan, 1) || icinde(q, Y.karantina, 1) || icinde(q, Y.tek, 3) || icinde(q, Y.topla, 3) || icinde(q, Y.uz, 5)) return;
          if (j.tur === 'tur' && kal > 25 && ((uz(q, Y.agac) <= Y.dip && dip <= 3) || (icinde(q, Y.kovukOnu) && onu <= 3))) return; if (j.tur !== 'tur' && uz(q, Y.agac) < 15) return; var d = uz(q, p) + (j.tur === 'kra' ? 60 : 0); if (d < en) { en = d; sec = j; } }); if (!sec) { git(W, T, { x: 84, y: 34 }, 8); return; } o.is = { ad: 'jeton', j: sec, a: 0 }; } o.is.t = W.t; }
    var is = o.is;
    if (is.ad === 'yuva') { if (T.yuva) { o.geri = 0.6; return; } if (!is.a) { if (git(W, T, { x: 58, y: 88 }, 4)) is.a = 1; } else git(W, T, Y.yuva, 1, 'yuva'); return; }
    if (is.ad === 'kovuk') { if (T.kovuk) { o.geri = 0.6; return; } if (!is.a) { if (git(W, T, { x: 34, y: 58 }, 4)) is.a = 1; } else git(W, T, Y.kovuk, 1, 'kovuk'); return; }
    var j = is.j; if (j.yer) { o.is = null; return; }
    if (!is.a) { if (tepsiMi(R, j)) { is.a = 1; var tr = j.tur;
        is.h = kal < 22 ? 'barinak' : tr === 'tur' ? (say(W, T, 'dip') < 3 ? 'dip' : say(W, T, 'kovukOnu') < 3 ? 'kovukOnu' : kal > 30 ? 'selale' : 'barinak') : tr === 'kaynak' ? 'barinak' : 'karantina'; } else { git(W, T, cev(T.i, j), 3); return; } }
    if (!tepsiMi(R, j)) { is.a = 0; return; }
    if (is.h === 'selale' && !is.b) { if (git(W, T, { x: 106, y: 34 }, 5)) is.b = 1; return; } if (is.h === 'karantina' && !is.b) { if (git(W, T, { x: 16, y: 40 }, 5)) is.b = 1; return; }
    var var_ = is.h === 'dip' ? git(W, T, Y.agac, 24, 'agac') : is.h === 'kovukOnu' ? git(W, T, { x: 23, y: 58 }, 11, 'kovuk') : is.h === 'selale' ? git(W, T, { x: 106, y: 8 }, 11) : is.h === 'karantina' ? git(W, T, { x: 14, y: 14 }, 12) : git(W, T, BARINAK, 11);
    if (var_) { T.kum.l = T.kum.r = 0; o.geri = 0.8; } }
  function otoTeknisyen(W, T) { var o = T.oto, K = T.kol; if (K.k || W.t < (o.tk || 0)) return;
    if (Math.abs(K.aci) > 2) { kolSur(T, { m: 'konum', h: 0, v: 60 }); return; }
    if (!K.jet) { if (!T.tek.length) tekTopla(W, T); if (T.tek.length && (say(W, T, 'fidan') < 4 || T.tek.some(function (j) { return j.tur === 'ist'; })) && koy(W, T)) o.tk = W.t + 1.6; else o.tk = W.t + 1; return; }
    kolSur(T, { m: 'konum', h: K.jet.tur === 'ist' ? -90 : 90, v: 50 }); o.tk = W.t + 0.6; }
  function otoUzman(W, T) { var o = T.oto, A = T.agac; if (Math.floor(W.t) !== o.gy) { o.gy = Math.floor(W.t); geriYolla(W, T); }
    var fark = norm(140 - A.aci); if (Math.abs(fark) > 12 && !A.r) agacSur(T, 'r', { m: 'derece', v: 50 * Math.sign(fark), kal: Math.abs(fark) }); if (A.kok && A.tepe < 15 && !A.l) agacSur(T, 'l', { m: 'derece', v: 60, kal: 360 }); }
  function otoOperator(W, T) { var o = T.oto; if (W.t < (o.op || 2)) return; o.op = W.t + 2.6; opTopla(W, T);
    var var_ = T.op.some(function (j) { return j.tur === 'kaynak'; }), A = T.agac;
    if (var_ && Math.abs(norm(140 - A.aci)) < 35 && A.kok + A.tepe < 15) firlat(W, T, -39.8, 27.7, 'kaynak'); else if (T.op.length && (!var_ || A.kok + A.tepe >= 15 || (W.mac && SURE - W.t < 25))) firlat(W, T, -20, 75.7); }
  var OTO = { surucu: otoSurucu, operator: otoOperator, teknisyen: otoTeknisyen, uzman: otoUzman };
  function oto(W, T) { for (var k in T.oto.rol) if (T.oto.rol[k]) OTO[k](W, T); }
  function otoAc(T, roller) { T.oto = { rol: {} }; roller.forEach(function (k) { if (OTO[k]) T.oto.rol[k] = true; }); T.kum.l = T.kum.r = 0; }

  var A = { EN: EN, BOY: BOY, YARI: YARI, SURE: SURE, DT: DT, RR: RR, JR: JR, TUR_CM: TUR_CM, ROL: ROL, YER: Y, BARINAK: BARINAK, RENK: RENK, norm: norm, kis: kis, cev: cev, cevA: cevA, dunya: dunya, adim: adim, puan: puan, say: say, barinak: barinak, taban: taban, kumanda: kumanda, kolSur: kolSur, agacSur: agacSur, firlat: firlat, opTopla: opTopla, tekTopla: tekTopla, koy: koy, geriYolla: geriYolla, hakem: hakem, tepside: tepside, renk: renk, kamera: kamera, otoAc: otoAc, canli: canli, tahmin: tahmin, jeton: jeton };
  if (typeof module !== 'undefined') module.exports = A;
  return A;
})();
