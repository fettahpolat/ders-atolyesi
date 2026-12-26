/* Ders Atölyesi · PolatCraft çizim motoru (docs/MIMARI.md 6.58)
   PCMotor(tuval, {kalite, hata}) → dünya parçalarını işçiden ister, WebGL 1 ile çizer. Kütüphane kullanmaz; eski ekran kartları için
   köşe 8 bayttır, parçalar sis ötesinde çizilmez, yavaş kalınca çözünürlük ve görüş kendiliğinden düşer.
   Dokular, karakterler ve hayvanlar burada kodla çizilir; dışarıdan resim ya da model gelmez. */
var PCDoku = (function () {
  'use strict';
  var N = 48, HUC = 64, KEN = 1024, tuvaller = {};
  function rs(t) { var s = t * 7919 + 13; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function ton(hex, k) { var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); }); return 'rgb(' + c + ')'; }
  function zemin(g, renk, guc) { g.fillStyle = renk; g.fillRect(0, 0, N, N); var k = guc === undefined ? 1 : guc, d = g.createLinearGradient(0, 0, N, N); d.addColorStop(0, 'rgba(255,255,255,' + 0.10 * k + ')'); d.addColorStop(1, 'rgba(0,0,0,' + 0.09 * k + ')'); g.fillStyle = d; g.fillRect(0, 0, N, N); }
  function kenar(g, a) { a = a || 0.13; g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(0, 0, N, 1.6); g.fillRect(0, 0, 1.6, N); g.fillStyle = 'rgba(0,0,0,' + a + ')'; g.fillRect(0, N - 1.6, N, 1.6); g.fillRect(N - 1.6, 0, 1.6, N); }
  function benek(g, r, renk, n, en, boy) { // yumuşak benekler; kenardan taşan öbür kenarda sürer
    for (var i = 0; i < n; i++) { var x = r() * N, y = r() * N, a = en * (0.6 + r() * 0.8), b = (boy || en) * (0.6 + r() * 0.8), d = r() * 3; g.fillStyle = renk; for (var u = -1; u < 2; u++) for (var v = -1; v < 2; v++) { g.beginPath(); g.ellipse(x + u * N, y + v * N, a, b, d, 0, 7); g.fill(); } }
  }
  function yuv(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function duz(renk, koyu, acik, n, en) { return function (g, r) { zemin(g, renk); benek(g, r, koyu, n || 9, en || 4); benek(g, r, acik, n || 9, (en || 4) * 0.8); kenar(g, 0.07); }; }
  function yan(ust, uk) { return function (g) { // fistolu kenar: krema gibi yuvarlak sarkan üst örtü
    C.toprak(g, rs(3)); g.fillStyle = 'rgba(60,34,16,.25)'; for (var i = 0; i < 4; i++) { g.beginPath(); g.arc(6 + i * 12, 14.5, 6.4, 0, 7); g.fill(); } g.fillStyle = ust; g.fillRect(0, 0, N, 11); for (i = 0; i < 4; i++) { g.beginPath(); g.arc(6 + i * 12, 11, 6, 0, 7); g.fill(); }
    g.strokeStyle = uk; g.lineWidth = 1.6; for (i = 0; i < 4; i++) { g.beginPath(); g.arc(6 + i * 12, 11, 5.4, 0.25, 2.9); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.4)'; for (i = 0; i < 4; i++) { g.beginPath(); g.arc(4 + i * 12, 7, 1.5, 0, 7); g.fill(); } }; }
  function yaprak(a, b, c, cicek) { return function (g, r) { g.clearRect(0, 0, N, N); for (var i = 0; i < 74; i++) { g.fillStyle = [a, b, c][i < 26 ? 0 : i < 54 ? 1 : 2]; var x = r() * N, y = r() * N, d = r() * 6.3; for (var u = -1; u < 2; u++) for (var v = -1; v < 2; v++) { g.beginPath(); g.ellipse(x + u * N, y + v * N, 6, 3.6, d, 0, 7); g.fill(); } } if (cicek) for (i = 0; i < 8; i++) { x = 5 + r() * 38; y = 5 + r() * 38; g.fillStyle = cicek; for (var k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 2.4, y + Math.sin(k * 1.257) * 2.4, 1.9, 0, 7); g.fill(); } g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); } }; }
  function kristal(a, b, c) { return function (g) { zemin(g, a); [[0, 0, 24, 0, 10, 22], [24, 0, 48, 0, 34, 26], [0, 0, 10, 22, 0, 48], [48, 0, 34, 26, 48, 48], [10, 22, 34, 26, 22, 48], [0, 48, 10, 22, 22, 48], [48, 48, 34, 26, 22, 48], [24, 0, 34, 26, 10, 22]].forEach(function (p, i) { g.fillStyle = [b, a, c, b, c, a, b, 'rgba(255,255,255,.55)'][i]; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.fill(); }); g.globalAlpha = 1; kenar(g, 0.2); }; }
  function cicek(renk, orta, n) { return function (g) { g.clearRect(0, 0, N, N); g.strokeStyle = '#3f8f4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 48); g.quadraticCurveTo(21, 34, 24, 22); g.stroke(); g.fillStyle = '#58ab56'; g.beginPath(); g.ellipse(17, 38, 7, 3, 0.6, 0, 7); g.ellipse(31, 36, 7, 3, -0.6, 0, 7); g.fill(); for (var i = 0; i < n; i++) { var a = i * 6.283 / n; g.fillStyle = renk; g.beginPath(); g.ellipse(24 + Math.cos(a) * 7, 17 + Math.sin(a) * 7, 6, 4, a, 0, 7); g.fill(); } g.fillStyle = orta; g.beginPath(); g.arc(24, 17, 4.4, 0, 7); g.fill(); }; }
  function gecit(a, b) { return function (g, r) { g.clearRect(0, 0, N, N); g.globalAlpha = 0.74; g.fillStyle = a; g.fillRect(0, 0, N, N); g.strokeStyle = b; g.lineCap = 'round'; [[7, 7], [19, 5], [31, 7], [43, 5]].forEach(function (q, i) { g.globalAlpha = 0.5; g.lineWidth = q[1]; g.beginPath(); g.moveTo(q[0], 0); g.bezierCurveTo(q[0] + (i % 2 ? 9 : -9), 16, q[0] + (i % 2 ? -9 : 9), 32, q[0], 48); g.stroke(); }); g.globalAlpha = 0.95; g.fillStyle = '#fff'; for (var i = 0; i < 6; i++) { var x = 4 + r() * 40, y = 4 + r() * 40, k = 1.4 + r() * 2; g.beginPath(); g.moveTo(x, y - k * 2); g.lineTo(x + k * 0.6, y); g.lineTo(x, y + k * 2); g.lineTo(x - k * 0.6, y); g.fill(); } g.globalAlpha = 1; }; }
  function boya(renk) { return function (g, r) { zemin(g, renk, 1.2); benek(g, r, 'rgba(255,255,255,.07)', 5, 7); g.fillStyle = 'rgba(255,255,255,.16)'; yuv(g, 5, 5, 38, 38, 8); g.fill(); g.fillStyle = renk; yuv(g, 7, 7, 36, 36, 7); g.fill(); kenar(g, 0.12); }; }
  function kerpic(renk, derz, sat) { return function (g, r) { g.fillStyle = derz; g.fillRect(0, 0, N, N); var h = N / sat; for (var s = 0; s < sat; s++) for (var k = -1; k < 2; k++) { var x = k * 24 + (s % 2 ? 12 : 0); g.fillStyle = ton(renk, (r() - 0.5) * 0.24); yuv(g, x + 1.2, s * h + 1.2, 21.6, h - 2.4, 2.6); g.fill(); if (x < 0) { yuv(g, x + 48 + 1.2, s * h + 1.2, 21.6, h - 2.4, 2.6); g.fill(); } } }; }
  function govde(renk, koyu) { return function (g, r) { zemin(g, renk); g.strokeStyle = koyu; for (var i = 0; i < 9; i++) { g.lineWidth = 1 + r() * 2.4; g.globalAlpha = 0.5; var x = 3 + i * 5.2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, 16, x + r() * 6 - 3, 32, x, 48); g.stroke(); } g.globalAlpha = 1; }; }
  function kesit(ic, dis, koyu) { return function (g) { g.fillStyle = dis; g.fillRect(0, 0, N, N); g.fillStyle = ic; yuv(g, 4, 4, 40, 40, 12); g.fill(); g.strokeStyle = koyu; g.lineWidth = 1.5; for (var i = 0; i < 4; i++) { g.beginPath(); g.ellipse(24, 24, 4 + i * 4.6, 3.6 + i * 4.6, 0.3, 0, 7); g.stroke(); } }; }
  var C = {
    oz: function (g, r) { zemin(g, '#34303f'); benek(g, r, 'rgba(120,100,170,.4)', 8, 5); benek(g, r, 'rgba(0,0,0,.35)', 8, 5); kenar(g, 0.2); },
    tas: function (g, r) { zemin(g, '#99a1ac'); benek(g, r, 'rgba(96,106,122,.35)', 7, 7, 4); benek(g, r, 'rgba(255,255,255,.2)', 6, 6, 3); kenar(g, 0.09); },
    toprak: function (g, r) { // katmanlı toprak, aralarda çakıl
      zemin(g, '#b98563', 0.8); [['#a8734f', 13], ['#c9966f', 27], ['#a8734f', 40]].forEach(function (k) { g.fillStyle = k[0]; g.beginPath(); g.moveTo(0, k[1]); g.bezierCurveTo(12, k[1] - 5, 30, k[1] + 6, 48, k[1]); g.lineTo(48, k[1] + 6); g.bezierCurveTo(30, k[1] + 11, 12, k[1] + 1, 0, k[1] + 6); g.fill(); }); benek(g, r, 'rgba(238,214,186,.75)', 5, 2, 1.5); benek(g, r, 'rgba(110,72,46,.5)', 5, 2, 1.5); },
    cimen: function (g, r) { zemin(g, '#6fc265', 0.6); benek(g, r, 'rgba(66,150,74,.32)', 9, 6); g.strokeStyle = 'rgba(196,238,150,.6)'; g.lineWidth = 1.6; for (var i = 0; i < 13; i++) { var x = 3 + r() * 42, y = 6 + r() * 39; g.beginPath(); g.moveTo(x - 2, y - 4); g.lineTo(x, y); g.lineTo(x + 2.4, y - 4); g.stroke(); } },
    cimen_yan: yan('#6fc265', 'rgba(52,130,64,.55)'), kar_yan: yan('#f6fafd', 'rgba(150,180,205,.7)'),
    kum: duz('#efd9a3', 'rgba(204,170,104,.35)', 'rgba(255,248,220,.6)', 12, 2.6),
    kumtasi: function (g, r) { zemin(g, '#dcbd82'); [10, 23, 37].forEach(function (y) { g.strokeStyle = 'rgba(168,128,70,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(14, y + 3, 32, y - 3, 48, y); g.stroke(); }); benek(g, r, 'rgba(255,240,200,.4)', 6, 4, 2); kenar(g); },
    kar: function (g, r) { zemin(g, '#f6fafd', 0.5); benek(g, r, 'rgba(172,202,226,.3)', 7, 7, 4); },
    buz: function (g) { g.fillStyle = 'rgba(168,220,244,.86)'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; [[4, 30, 18, 16, 26, 20], [26, 20, 40, 8, 48, 12], [18, 16, 14, 4, 20, 0], [30, 46, 36, 34, 48, 32]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); }); },
    su: function (g) { g.fillStyle = 'rgba(58,140,212,.74)'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(210,240,255,.34)'; g.lineWidth = 2; [8, 24, 40].forEach(function (y, i) { g.beginPath(); g.moveTo(0, y); for (var x = 0; x < 48; x += 12) g.quadraticCurveTo(x + 6, y + (i % 2 ? 5 : -5), x + 12, y); g.stroke(); }); },
    govde: govde('#8f6a48', '#5c3f28'), govde_ust: kesit('#d8b384', '#7a583a', 'rgba(140,98,58,.7)'),
    palmiye: function (g, r) { zemin(g, '#b99160'); g.strokeStyle = '#80603a'; g.lineWidth = 3; for (var y = 4; y < 48; y += 11) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(24, y + 9, 48, y); g.stroke(); } }, palmiye_ust: kesit('#ecd3a0', '#99754a', 'rgba(150,112,66,.6)'),
    yaprak: yaprak('#2f7d45', '#46a058', '#68c06a'), pembe: yaprak('#d9739f', '#f09abf', '#ffc6dc', '#fff3f8'), cam_yaprak: yaprak('#1f5c4c', '#2f7a64', '#46977a'),
    tahta: function (g, r) { for (var i = 0; i < 4; i++) { g.fillStyle = ton('#d0a269', (r() - 0.5) * 0.2); g.fillRect(0, i * 12, 48, 12); g.fillStyle = 'rgba(96,62,28,.6)'; g.fillRect(0, i * 12 + 10.6, 48, 1.4); g.fillRect((i * 19 + 7) % 48, i * 12, 1.4, 11); g.strokeStyle = 'rgba(140,96,50,.35)'; g.beginPath(); g.moveTo(0, i * 12 + 5); g.quadraticCurveTo(24, i * 12 + 2 + r() * 6, 48, i * 12 + 5); g.stroke(); } },
    tugla: kerpic('#c96a52', '#e9d8c6', 4), kesme: kerpic('#b3bac5', '#838b98', 3),
    cam: function (g) { g.clearRect(0, 0, N, N); g.strokeStyle = '#d6eef6'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, 43, 43); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(11, 22); g.lineTo(22, 11); g.moveTo(12, 31); g.lineTo(18, 25); g.stroke(); },
    fener: function (g) { zemin(g, '#6b5138'); var d = g.createRadialGradient(24, 24, 3, 24, 24, 22); d.addColorStop(0, '#fffbe0'); d.addColorStop(1, '#ffc24a'); g.fillStyle = d; yuv(g, 7, 7, 34, 34, 9); g.fill(); g.fillStyle = '#6b5138'; g.fillRect(22.4, 6, 3.2, 36); g.fillRect(6, 22.4, 36, 3.2); }, fener_ust: function (g) { zemin(g, '#6b5138'); g.fillStyle = '#ffcf63'; g.beginPath(); g.arc(24, 24, 9, 0, 7); g.fill(); kenar(g); },
    k_mavi: kristal('#46aef2', '#8bd2ff', '#2c86d4'), k_mor: kristal('#a467ea', '#d0a6ff', '#7c42c6'), k_yesil: kristal('#4fd394', '#a4f3c8', '#2aa56e'),
    aytasi: duz('#858a9a', 'rgba(70,74,92,.4)', 'rgba(210,214,226,.3)', 7, 6),
    aytozu: function (g, r) { zemin(g, '#aeb1be', 0.6); for (var i = 0; i < 4; i++) { var x = 6 + r() * 34, y = 6 + r() * 34, R = 2.5 + r() * 4; g.fillStyle = 'rgba(92,96,114,.38)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = 'rgba(236,238,246,.35)'; g.beginPath(); g.arc(x + 1, y + 1.4, R * 0.8, 0, 7); g.fill(); } },
    bulut: function (g, r) { zemin(g, '#ffffff', 0.35); benek(g, r, 'rgba(190,206,240,.35)', 6, 9, 6); },
    kizil: duz('#c65f41', 'rgba(140,54,34,.35)', 'rgba(240,150,112,.35)', 8, 5), turuncu: duz('#e39a58', 'rgba(184,104,44,.35)', 'rgba(255,214,160,.4)', 8, 5),
    metal: function (g) { zemin(g, '#c3ced9'); g.strokeStyle = 'rgba(90,108,130,.6)'; g.lineWidth = 1.6; g.strokeRect(4, 4, 40, 40); g.fillStyle = '#8595a8'; [[9, 9], [39, 9], [9, 39], [39, 39]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 2.3, 0, 7); g.fill(); }); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(12, 14, 24, 3); kenar(g); },
    karo: function (g) { g.fillStyle = '#f2f4f7'; g.fillRect(0, 0, N, N); g.fillStyle = '#5d7aa6'; g.fillRect(0, 0, 24, 24); g.fillRect(24, 24, 24, 24); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(3, 3, 9, 3); g.fillRect(27, 27, 9, 3); kenar(g, 0.09); },
    zipzip: function (g) { zemin(g, '#ff6fa5'); for (var i = 0; i < 3; i++) { g.strokeStyle = ['#ffe1ec', '#ff9cc2', '#ffe1ec'][i]; g.lineWidth = 4; g.beginPath(); g.arc(24, 24, 19 - i * 7, 0, 7); g.stroke(); } kenar(g); }, zipzip_yan: function (g) { zemin(g, '#c9447a'); g.strokeStyle = '#ffd3e3'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 12); [0, 1, 2, 3].forEach(function (i) { g.lineTo(6 + i * 12, 34); g.lineTo(12 + i * 12, 12); }); g.stroke(); kenar(g); },
    hiz: function (g) { zemin(g, '#22b8b0'); g.strokeStyle = '#d8fff9'; g.lineWidth = 5; g.lineJoin = 'round'; [14, 28, 42].forEach(function (y) { g.beginPath(); g.moveTo(10, y); g.lineTo(24, y - 11); g.lineTo(38, y); g.stroke(); }); kenar(g); }, hiz_yan: function (g) { zemin(g, '#158a86'); g.fillStyle = '#8af0e6'; g.fillRect(0, 20, 48, 6); kenar(g); },
    nota: function (g) { zemin(g, '#5a4a9c'); g.fillStyle = '#ffe28a'; g.beginPath(); g.ellipse(17, 34, 6, 4.6, -0.4, 0, 7); g.ellipse(33, 31, 6, 4.6, -0.4, 0, 7); g.fill(); g.fillRect(20.6, 12, 2.8, 22); g.fillRect(36.4, 9, 2.8, 22); g.beginPath(); g.moveTo(20.6, 12); g.lineTo(39.2, 8); g.lineTo(39.2, 14); g.lineTo(20.6, 18); g.fill(); kenar(g, 0.18); },
    sarmasik: function (g, r) { g.clearRect(0, 0, N, N); g.strokeStyle = '#7a5a38'; g.lineWidth = 3; [10, 24, 38].forEach(function (x, i) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 14, x - 6, 32, x, 48); g.stroke(); }); for (var i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#4aa65a' : '#2f8447'; g.beginPath(); g.ellipse(5 + r() * 38, r() * 48, 5, 3, r() * 6, 0, 7); g.fill(); } },
    ot: function (g, r) { g.clearRect(0, 0, N, N); for (var i = 0; i < 11; i++) { g.strokeStyle = ['#4fa553', '#6fc265', '#93d97c'][i % 3]; g.lineWidth = 3.4; g.lineCap = 'round'; var x = 6 + i * 3.6; g.beginPath(); g.moveTo(x, 48); g.quadraticCurveTo(x + (r() - 0.5) * 8, 34, x + (r() - 0.5) * 18, 16 + r() * 16); g.stroke(); } },
    c_kirmizi: cicek('#e94f52', '#40303a', 5), c_sari: cicek('#ffd23e', '#e88b2a', 8), c_mavi: cicek('#6d8df5', '#fff0a8', 6),
    mantar: function (g) { g.clearRect(0, 0, N, N); g.fillStyle = '#f6efe2'; yuv(g, 20, 26, 8, 22, 4); g.fill(); g.fillStyle = '#b06cf0'; g.beginPath(); g.moveTo(6, 29); g.quadraticCurveTo(24, -3, 42, 29); g.quadraticCurveTo(24, 35, 6, 29); g.fill(); g.fillStyle = '#f4dcff'; [[18, 19, 3], [28, 15, 2.6], [32, 24, 3], [15, 27, 2]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); }); },
    diken: function (g) { g.clearRect(0, 0, N, N); g.fillStyle = '#58a868'; yuv(g, 17, 10, 14, 38, 7); g.fill(); yuv(g, 5, 22, 9, 16, 4.5); g.fill(); yuv(g, 34, 17, 9, 17, 4.5); g.fill(); g.fillRect(9, 32, 12, 6); g.fillRect(28, 28, 11, 6); g.fillStyle = '#dff5d0'; for (var i = 0; i < 9; i++) g.fillRect(20 + (i % 3) * 4, 15 + Math.floor(i / 3) * 10, 1.6, 4); g.fillStyle = '#ff7fb0'; g.beginPath(); g.arc(24, 10, 4.5, 0, 7); g.fill(); },
    yildiz: function (g) { g.clearRect(0, 0, N, N); g.beginPath(); for (var i = 0; i < 10; i++) { var a = -1.571 + i * 0.6283, R = i % 2 ? 9.5 : 22; g.lineTo(24 + Math.cos(a) * R, 25 + Math.sin(a) * R); } g.closePath(); g.lineJoin = 'round'; g.fillStyle = '#ffd83a'; g.strokeStyle = '#f0a020'; g.lineWidth = 3; g.fill(); g.stroke(); g.fillStyle = '#fff6c4'; g.beginPath(); g.arc(20, 20, 4, 0, 7); g.fill(); },
    gecit0: gecit('rgba(60,170,90,.85)', '#a4f0b0'), gecit1: gecit('rgba(224,140,40,.85)', '#ffdf9a'), gecit2: gecit('rgba(60,160,214,.85)', '#b8ecff'), gecit3: gecit('rgba(214,100,190,.85)', '#ffd0f0'), gecit4: gecit('rgba(70,80,160,.85)', '#c0c8ff'),
    kitaplik: function (g, r) { zemin(g, '#a97c4c'); [3, 26].forEach(function (y) { g.fillStyle = '#5d3f22'; g.fillRect(3, y, 42, 19); var x = 4; while (x < 41) { var w = 4 + r() * 4, h = 12 + r() * 6; g.fillStyle = ['#d8413a', '#3a84dc', '#f5cf3a', '#3b9a4d', '#8a4bc4', '#f4f5f7'][Math.floor(r() * 6)]; g.fillRect(x, y + 19 - h, Math.min(w, 44 - x), h); x += w + 0.7; } }); },
    saman: function (g, r) { zemin(g, '#e3c158'); g.lineWidth = 1.5; for (var i = 0; i < 34; i++) { g.strokeStyle = i % 2 ? 'rgba(176,132,34,.6)' : 'rgba(255,240,170,.7)'; var x = r() * 48, y = r() * 48; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 10 - 5, y + 9); g.stroke(); } g.fillStyle = '#b5583a'; g.fillRect(0, 13, 48, 3); g.fillRect(0, 33, 48, 3); },
    cakil: function (g, r) { g.fillStyle = '#7e848e'; g.fillRect(0, 0, N, N); for (var i = 0; i < 30; i++) { g.fillStyle = ton(['#a9afb9', '#c1bcb2', '#8f98a6'][i % 3], (r() - 0.5) * 0.2); var x = r() * N, y = r() * N, a = 3 + r() * 3.4; for (var u = -1; u < 2; u++) for (var v = -1; v < 2; v++) { g.beginPath(); g.ellipse(x + u * N, y + v * N, a, a * 0.76, i, 0, 7); g.fill(); } } },
    disko: function (g) { ['#ff5a6e', '#ffd03e', '#46d17c', '#3fb0ff', '#b46cff', '#ff8a3c', '#4fe0d8', '#ff7fc4', '#fff27a'].forEach(function (c, i) { g.fillStyle = c; g.fillRect((i % 3) * 16, Math.floor(i / 3) * 16, 16, 16); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc((i % 3) * 16 + 6, Math.floor(i / 3) * 16 + 6, 3, 0, 7); g.fill(); }); }
    , kapi_alt: function (g) { kapiCiz(g, 0); }, kapi_ust: function (g) { kapiCiz(g, 1); },
    kiremit: function (g, r) { g.fillStyle = '#8f3a28'; g.fillRect(0, 0, N, N); for (var s = 0; s < 4; s++) for (var k = -1; k < 4; k++) { g.fillStyle = ton('#c9573c', (r() - 0.5) * 0.24); yuv(g, k * 16 + (s % 2 ? 8 : 0) + 0.8, s * 12 - 4, 14.4, 15, 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(k * 16 + (s % 2 ? 8 : 0), s * 12 + 11, 16, 1.6); } },
    mermer: function (g, r) { zemin(g, '#eef0f3', 0.5); g.strokeStyle = 'rgba(130,142,160,.3)'; for (var i = 0; i < 4; i++) { g.lineWidth = 0.6 + r() * 0.8; var y = r() * 48; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(14, y + r() * 22 - 11, 32, y + r() * 22 - 11, 48, y); g.stroke(); } kenar(g, 0.1); }
  };
  /* ---------- Ev eşyası dokuları (48x48, çoğu bir yüze tam oturur) */
  function kapi(ana, koyu, acik, ust) { return function (g) {
    g.fillStyle = ana; g.fillRect(0, 0, N, N); g.fillStyle = koyu; g.fillRect(0, 0, 3, N); g.fillRect(45, 0, 3, N); g.fillRect(0, ust ? 0 : 45, N, 3);
    if (ust) { g.fillStyle = '#cfeaf6'; yuv(g, 9, 9, 30, 26, 6); g.fill(); g.strokeStyle = koyu; g.lineWidth = 3; g.stroke(); g.fillStyle = koyu; g.fillRect(22.5, 9, 3, 26); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(13, 21); g.lineTo(19, 14); g.stroke(); g.fillStyle = '#ffd03e'; g.beginPath(); g.arc(40, 44, 3.4, 0, 7); g.fill(); }
    else { [[9, 5, 30, 15], [9, 25, 30, 16]].forEach(function (k) { g.fillStyle = koyu; yuv(g, k[0], k[1], k[2], k[3], 4); g.fill(); g.fillStyle = acik; yuv(g, k[0] + 2.5, k[1] + 2.5, k[2] - 5, k[3] - 5, 3); g.fill(); }); }
  }; }
  function kumas(ana, koyu) { return function (g) { zemin(g, ana, 0.5); g.strokeStyle = koyu; g.lineWidth = 1.4; for (var i = -48; i < 96; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 48, 48); g.moveTo(i + 48, 0); g.lineTo(i, 48); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.45)'; for (var x = 0; x <= 48; x += 16) for (var y = 0; y <= 48; y += 16) { g.beginPath(); g.arc(x + 8, y + 8, 1.5, 0, 7); g.fill(); } }; }
  function hali(ana, ikinci, uc) { return function (g) { g.fillStyle = ana; g.fillRect(0, 0, N, N); g.strokeStyle = uc; g.lineWidth = 3; g.strokeRect(4, 4, 40, 40); g.strokeStyle = ikinci; g.lineWidth = 2; g.strokeRect(9, 9, 30, 30); [[24, 24, 11], [24, 24, 6]].forEach(function (k, i) { g.fillStyle = i ? uc : ikinci; g.beginPath(); g.moveTo(k[0], k[1] - k[2]); g.lineTo(k[0] + k[2], k[1]); g.lineTo(k[0], k[1] + k[2]); g.lineTo(k[0] - k[2], k[1]); g.fill(); }); }; }
  function ekran(ic) { return function (g) { g.fillStyle = '#23262e'; g.fillRect(0, 0, N, N); g.save(); yuv(g, 3, 3, 42, 40, 4); g.clip(); ic(g); g.restore(); }; }
  function ocakUst(y) { return function (g) { g.fillStyle = '#3a3f49'; g.fillRect(0, 0, N, N); g.strokeStyle = '#5c6471'; g.lineWidth = 2; g.strokeRect(1.5, 1.5, 45, 45); [[14, 14], [34, 14], [14, 34], [34, 34]].forEach(function (k, i) { g.fillStyle = '#22252c'; g.beginPath(); g.arc(k[0], k[1], 7.6, 0, 7); g.fill(); g.lineWidth = 2.2; g.strokeStyle = y ? (i % 3 ? '#ff7a2e' : '#59b7ff') : '#79818e'; [5.6, 2.6].forEach(function (r) { g.beginPath(); g.arc(k[0], k[1], r, 0, 7); g.stroke(); }); }); }; }
  function ocakOn(y) { return function (g) { g.fillStyle = '#f2f4f7'; g.fillRect(0, 0, N, N); g.fillStyle = '#d5dbe3'; g.fillRect(0, 0, N, 11); [8, 18.6, 29.3, 40].forEach(function (x, i) { g.fillStyle = y && i < 3 ? '#e8542f' : '#3a3f49'; g.beginPath(); g.arc(x, 5.6, 2.9, 0, 7); g.fill(); }); g.fillStyle = '#9aa4b2'; yuv(g, 7, 14, 34, 3, 1.5); g.fill(); g.fillStyle = y ? '#ff9a3c' : '#4a505c'; yuv(g, 6, 20, 36, 22, 4); g.fill(); if (y) { g.fillStyle = '#ffd98a'; g.beginPath(); g.ellipse(24, 37, 13, 4, 0, 0, 7); g.fill(); } else { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(10, 23, 10, 3); } }; }
  Object.assign(C, {
    kapit_alt: kapi('#b9814a', '#7d5129', '#cc985f'), kapit_ust: kapi('#b9814a', '#7d5129', '#cc985f', 1), kapim_alt: kapi('#3f8ae2', '#255a9c', '#6ba8f0'), kapim_ust: kapi('#3f8ae2', '#255a9c', '#6ba8f0', 1),
    sandik: function (g) { for (var i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#c98d4b' : '#bb8042'; g.fillRect(0, i * 12, 48, 12); g.fillStyle = 'rgba(84,50,20,.55)'; g.fillRect(0, i * 12 + 10.8, 48, 1.2); } g.fillStyle = '#7b5230'; g.fillRect(0, 0, 5, 48); g.fillRect(43, 0, 5, 48); g.fillStyle = '#ffd97a'; [[2.5, 6], [2.5, 42], [45.5, 6], [45.5, 42]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], 1.4, 0, 7); g.fill(); }); },
    sandik_ust: function (g) { C.sandik(g); g.fillStyle = '#ffd03e'; g.beginPath(); for (var i = 0; i < 10; i++) { var a = -1.571 + i * 0.6283, R = i % 2 ? 4.4 : 10; g.lineTo(24 + Math.cos(a) * R, 24 + Math.sin(a) * R); } g.fill(); },
    el_merdiveni: function (g) { g.clearRect(0, 0, N, N); g.fillStyle = '#a9743f'; g.fillRect(6, 0, 6, 48); g.fillRect(36, 0, 6, 48); [4, 16, 28, 40].forEach(function (y) { g.fillStyle = '#c98f55'; g.fillRect(4, y, 40, 5); g.fillStyle = 'rgba(70,40,16,.45)'; g.fillRect(4, y + 4, 40, 1.4); }); },
    alev: function (g) { zemin(g, '#ffb02e', 0.4); g.fillStyle = '#ffe37a'; g.beginPath(); g.ellipse(24, 28, 15, 17, 0, 0, 7); g.fill(); g.fillStyle = '#fffbe6'; g.beginPath(); g.ellipse(24, 32, 8, 10, 0, 0, 7); g.fill(); },
    kumas_k: kumas('#d95348', 'rgba(130,24,20,.4)'), kumas_m: kumas('#4a86d8', 'rgba(20,56,120,.4)'), hali_k: hali('#c8413a', '#ffe0a8', '#f0a83c'), hali_m: hali('#3a6fc4', '#dcecff', '#8fd0f5'), hali_y: hali('#3f9a58', '#e6f7d0', '#ffd65a'),
    tezgah_ust: function (g, r) { zemin(g, '#e9ecf0', 0.5); g.strokeStyle = 'rgba(130,142,160,.4)'; g.lineWidth = 1.4; for (var i = 0; i < 4; i++) { var y = 6 + i * 12; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(14, y + r() * 12 - 6, 32, y + r() * 12 - 6, 48, y); g.stroke(); } },
    dolap_b: function (g) { zemin(g, '#f4f6f8', 0.5); }, dolap_on: function (g) { g.fillStyle = '#e4eaf0'; g.fillRect(0, 0, N, N); [[2, 21], [25, 21]].forEach(function (k, i) { g.fillStyle = '#b4c0cd'; yuv(g, k[0], 3, k[1], 42, 3); g.fill(); g.fillStyle = '#f8fafc'; yuv(g, k[0] + 1.6, 4.6, k[1] - 3.2, 38.8, 2.4); g.fill(); g.fillStyle = '#7d8b9c'; yuv(g, i ? 28 : 17.5, 17, 2.6, 12, 1.3); g.fill(); }); },
    buzd_alt: function (g) { g.fillStyle = '#dfe8f0'; g.fillRect(0, 0, N, N); g.strokeStyle = '#a9b8c7'; g.lineWidth = 2; g.strokeRect(1, -4, 46, 51); }, buzd_ust: function (g) { g.fillStyle = '#dfe8f0'; g.fillRect(0, 0, N, N); g.strokeStyle = '#a9b8c7'; g.lineWidth = 2; g.strokeRect(1, 1, 46, 43); g.fillStyle = '#ffd65a'; g.fillRect(8, 9, 11, 10); g.fillStyle = '#ff8fa8'; g.beginPath(); g.arc(27, 13, 4, 0, 7); g.fill(); g.fillStyle = '#58ab56'; g.fillRect(9, 24, 9, 9); },
    su_durgun: function (g) { zemin(g, '#6fc3ec', 0.6); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; [12, 26, 39].forEach(function (y) { g.beginPath(); g.moveTo(6, y); g.quadraticCurveTo(15, y - 5, 24, y); g.quadraticCurveTo(33, y + 5, 42, y); g.stroke(); }); },
    ocak_ust: ocakUst(0), ocak_ust_y: ocakUst(1), ocak_on: ocakOn(0), ocak_on_y: ocakOn(1),
    tv: ekran(function (g) { g.fillStyle = '#39404d'; g.fillRect(0, 0, N, N); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(4, 30); g.lineTo(24, 3); g.lineTo(34, 3); g.lineTo(6, 43); g.fill(); }),
    tv_y: ekran(function (g) { g.fillStyle = '#8fd3ff'; g.fillRect(0, 0, N, N); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(36, 13, 5, 0, 7); g.fill(); g.fillStyle = '#5fbf62'; g.beginPath(); g.ellipse(14, 44, 22, 16, 0, 0, 7); g.ellipse(38, 46, 18, 13, 0, 0, 7); g.fill(); g.fillStyle = '#f7b2d0'; g.beginPath(); g.arc(20, 26, 6, 0, 7); g.fill(); g.fillStyle = '#2b2f3a'; g.beginPath(); g.arc(18, 25, 1.1, 0, 7); g.arc(22, 25, 1.1, 0, 7); g.fill(); }),
    pc_ekran: ekran(function (g) { g.fillStyle = '#20476e'; g.fillRect(0, 0, N, N); [['#ffb03a', 7, 9, 13], ['#46d17c', 11, 16, 19], ['#6fc3ff', 11, 23, 12], ['#ff7fc4', 7, 30, 22]].forEach(function (k) { g.fillStyle = k[0]; yuv(g, k[1], k[2], k[3], 4.6, 2); g.fill(); }); }),
    klavye: function (g) { g.fillStyle = '#5a6170'; g.fillRect(0, 0, N, N); g.fillStyle = '#e8edf3'; for (var y = 0; y < 3; y++) for (var x = 0; x < 9; x++) g.fillRect(3 + x * 4.8, 5 + y * 10, 3.6, 7.6); g.fillRect(12, 36, 24, 7); },
    pizza: function (g) { g.clearRect(0, 0, N, N); function da(R, c) { g.fillStyle = c; g.beginPath(); g.arc(24, 24, R, 0, 7); g.fill(); } da(23, '#d99a4c'); da(20, '#d8452f'); da(18.4, '#ffd46a'); [[17, 15], [31, 14], [35, 27], [23, 25], [13, 28], [25, 36]].forEach(function (k) { g.fillStyle = '#c93a2c'; g.beginPath(); g.arc(k[0], k[1], 4, 0, 7); g.fill(); }); g.fillStyle = '#4f9d49'; [[24, 16], [30, 21], [17, 22], [31, 34], [18, 34]].forEach(function (k) { g.beginPath(); g.ellipse(k[0], k[1], 2.6, 1.4, k[0], 0, 7); g.fill(); }); g.strokeStyle = 'rgba(150,80,30,.5)'; g.lineWidth = 1; for (var i = 0; i < 4; i++) { var a = i * 0.785; g.beginPath(); g.moveTo(24 - Math.cos(a) * 20, 24 - Math.sin(a) * 20); g.lineTo(24 + Math.cos(a) * 20, 24 + Math.sin(a) * 20); g.stroke(); } },
    pasta_ust: function (g) { g.fillStyle = '#fff4f8'; g.fillRect(0, 0, N, N); g.fillStyle = '#ff9cc2'; for (var i = 0; i < 8; i++) { var a = i * 0.785; g.beginPath(); g.arc(24 + Math.cos(a) * 17, 24 + Math.sin(a) * 17, 4.4, 0, 7); g.fill(); } g.fillStyle = '#d8343f'; [[14, 24], [34, 24], [24, 13], [24, 35]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], 3, 0, 7); g.fill(); }); },
    pasta_yan: function (g) { g.fillStyle = '#e3b375'; g.fillRect(0, 0, N, N); g.fillStyle = '#fff'; g.fillRect(0, 27, 48, 6); g.fillStyle = '#ff9cc2'; g.fillRect(0, 0, 48, 12); for (var i = 0; i < 4; i++) { g.beginPath(); g.arc(6 + i * 12, 12, 6, 0, 7); g.fill(); } },
    corba: function (g) { g.fillStyle = '#33bab4'; g.fillRect(0, 0, N, N); g.fillStyle = '#f08a3a'; yuv(g, 5, 5, 38, 38, 12); g.fill(); g.fillStyle = '#ffd49a'; [[16, 17], [30, 15], [33, 30], [18, 32]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], 3.4, 0, 7); g.fill(); }); g.fillStyle = '#4f9d49'; [[24, 23], [26, 35], [13, 25]].forEach(function (k) { g.fillRect(k[0], k[1], 5, 2.4); }); },
    ekmek: function (g) { zemin(g, '#d8954a', 1); g.strokeStyle = '#f3cf92'; g.lineWidth = 4; g.lineCap = 'round'; [10, 24, 38].forEach(function (x) { g.beginPath(); g.moveTo(x - 4, 36); g.lineTo(x + 4, 12); g.stroke(); }); },
    abajur: function (g) { var d = g.createLinearGradient(0, 0, 0, 48); d.addColorStop(0, '#ffe9b0'); d.addColorStop(1, '#fff9e2'); g.fillStyle = d; g.fillRect(0, 0, N, N); g.fillStyle = '#f0b84a'; g.fillRect(0, 0, 48, 4); g.fillRect(0, 44, 48, 4); g.strokeStyle = 'rgba(224,170,80,.5)'; g.lineWidth = 2; [12, 24, 36].forEach(function (x) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 44); g.stroke(); }); },
    e_kazma: function (g) { g.lineCap = 'round'; g.strokeStyle = '#8a5a30'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, 42); g.lineTo(33, 15); g.stroke(); g.strokeStyle = '#6f7d90'; g.lineWidth = 8; g.beginPath(); g.moveTo(15, 9); g.quadraticCurveTo(37, 8, 41, 32); g.stroke(); g.strokeStyle = '#b9c6d6'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 8); g.quadraticCurveTo(36, 8, 40, 28); g.stroke(); },
    e_firca: function (g) { g.lineCap = 'round'; g.strokeStyle = '#e8a23a'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 8); g.lineTo(23, 27); g.stroke(); g.strokeStyle = '#aab6c4'; g.lineWidth = 9; g.beginPath(); g.moveTo(24, 26); g.lineTo(20, 30); g.stroke(); [['#dc463e', 0], ['#3f8ae2', 5], ['#46d17c', 10]].forEach(function (k) { g.fillStyle = k[0]; g.beginPath(); g.ellipse(9 + k[1], 33 + k[1] * 0.75, 5, 9, 0.8, 0, 7); g.fill(); }); },
    e_durbun: function (g) { g.fillStyle = '#7b5230'; g.save(); g.translate(24, 24); g.rotate(-0.7); yuv(g, -20, -6, 17, 12, 3); g.fill(); g.fillStyle = '#c98d4b'; yuv(g, -5, -8, 14, 16, 3); g.fill(); g.fillStyle = '#ffd03e'; yuv(g, 8, -10, 13, 20, 3); g.fill(); g.fillStyle = '#9fdcff'; g.fillRect(18, -8, 4, 16); g.restore(); },
    e_balon: function (g) { g.strokeStyle = '#8d99a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 33); g.quadraticCurveTo(19, 40, 25, 47); g.stroke(); g.fillStyle = '#e8453c'; g.beginPath(); g.ellipse(24, 17, 14, 16, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(20, 36); g.lineTo(28, 36); g.lineTo(24, 31); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(19, 11, 3, 5, 0.5, 0, 7); g.fill(); },
    e_para: function (g) { g.fillStyle = '#d9962b'; g.beginPath(); g.arc(24, 25, 19, 0, 7); g.fill(); g.fillStyle = '#ffd03e'; g.beginPath(); g.arc(24, 23, 18, 0, 7); g.fill(); g.strokeStyle = '#e8a920'; g.lineWidth = 3; g.beginPath(); g.arc(24, 23, 13, 0, 7); g.stroke(); g.fillStyle = '#e8a920'; g.font = 'bold 19px sans-serif'; g.textAlign = 'center'; g.fillText('P', 24, 30); },
    e_mucevher: function (g) { [['#8df0e6', [10, 14, 38, 14, 24, 20]], ['#33bab4', [4, 20, 10, 14, 16, 20]], ['#7fe9df', [10, 14, 16, 20, 24, 14]], ['#7fe9df', [38, 14, 32, 20, 24, 14]], ['#33bab4', [44, 20, 38, 14, 32, 20]], ['#c9fbf5', [16, 20, 32, 20, 24, 14]], ['#22958f', [4, 20, 16, 20, 24, 44]], ['#4fd3ca', [16, 20, 32, 20, 24, 44]], ['#1d7f7a', [44, 20, 32, 20, 24, 44]]].forEach(function (k) { var p = k[1]; g.fillStyle = k[0]; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.fill(); }); },
    e_anahtar: function (g) { g.strokeStyle = '#f0b428'; g.lineWidth = 6; g.beginPath(); g.arc(15, 16, 8.5, 0, 7); g.stroke(); g.lineCap = 'round'; g.beginPath(); g.moveTo(21, 22); g.lineTo(41, 42); g.moveTo(35, 36); g.lineTo(41, 30); g.moveTo(29, 30); g.lineTo(34, 25); g.stroke(); },
    e_kitap: function (g) { g.fillStyle = '#7a3bb0'; yuv(g, 7, 5, 34, 39, 4); g.fill(); g.fillStyle = '#fff8e8'; g.fillRect(12, 37, 29, 5); g.fillStyle = '#9b5bd0'; yuv(g, 11, 5, 30, 32, 3); g.fill(); g.fillStyle = '#ffd97a'; g.fillRect(17, 12, 18, 4); g.fillRect(17, 20, 12, 3); },
    e_ayi: function (g) { g.fillStyle = '#b57a45'; [[13, 11, 6], [35, 11, 6], [24, 18, 13], [24, 35, 12], [11, 33, 5], [37, 33, 5], [16, 44, 5], [32, 44, 5]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], k[2], 0, 7); g.fill(); }); g.fillStyle = '#e9c394'; [[24, 22, 6], [24, 36, 7]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], k[2], 0, 7); g.fill(); }); g.fillStyle = '#2b2f3a'; [[19, 15, 1.9], [29, 15, 1.9], [24, 20, 2.2]].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], k[2], 0, 7); g.fill(); }); },
    e_kupa: function (g) { g.strokeStyle = '#e8a920'; g.lineWidth = 4; g.beginPath(); g.arc(12, 15, 7, 0, 7); g.arc(36, 15, 7, 0, 7); g.stroke(); g.fillStyle = '#ffd03e'; g.beginPath(); g.moveTo(11, 5); g.lineTo(37, 5); g.quadraticCurveTo(36, 28, 24, 30); g.quadraticCurveTo(12, 28, 11, 5); g.fill(); g.fillRect(21, 29, 6, 9); yuv(g, 13, 37, 22, 7, 2); g.fill(); g.fillStyle = '#fff3b8'; g.fillRect(16, 8, 4, 12); }
  });
  function kapiCiz(g, ust) { // tahta kapı kanadı; üst yarıda cam, alt yarıda kol
    g.fillStyle = '#9a6533'; g.fillRect(0, 0, N, N); g.fillStyle = '#7a4c22'; g.fillRect(0, 0, 3, N); g.fillRect(N - 3, 0, 3, N); g.fillRect(0, ust ? 0 : N - 3, N, 3);
    if (ust) { g.fillStyle = '#7a4c22'; g.fillRect(8, 8, 32, 28); g.fillStyle = '#bfe6f5'; g.fillRect(11, 11, 12, 22); g.fillRect(25, 11, 12, 22); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(13, 13, 3, 9); g.fillRect(27, 13, 3, 9); }
    else { g.fillStyle = '#855528'; yuv(g, 9, 12, 30, 27, 3); g.fill(); g.fillStyle = '#b47c42'; yuv(g, 12, 15, 24, 21, 3); g.fill(); g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(41, 6, 3, 0, 7); g.fill(); }
  }
  var RENK = { r_kirmizi: '#dc463e', r_turuncu: '#f08f30', r_sari: '#f7d343', r_fistik: '#a6d850', r_yesil: '#3f9f52', r_turkuaz: '#33bab4', r_mavi: '#3f8ae2', r_lacivert: '#2f4796', r_mor: '#8f50c9', r_pembe: '#f392c0', r_beyaz: '#f5f6f8', r_siyah: '#30333b', r_kahve: '#80563a', r_gri: '#939aa4' };
  Object.keys(RENK).forEach(function (k) { C[k] = boya(RENK[k]); });

  function doku(ad) { // 48x48 tek doku
    if (tuvaller[ad]) return tuvaller[ad]; var c = document.createElement('canvas'); c.width = c.height = N; var t = 0; for (var i = 0; i < ad.length; i++) t = t * 31 + ad.charCodeAt(i) | 0;
    (C[ad] || boya('#ff00ff'))(c.getContext('2d'), rs(Math.abs(t) % 9999)); return tuvaller[ad] = c;
  }
  function atlas() { // her doku 8 piksel kendi devamıyla çevrilir; uzakta renkler karışmaz
    var c = document.createElement('canvas'); c.width = c.height = KEN; var g = c.getContext('2d');
    PC.DOKU.forEach(function (ad, i) { var d = doku(ad), X = (i % 16) * HUC, Y = Math.floor(i / 16) * HUC; g.save(); g.beginPath(); g.rect(X, Y, HUC, HUC); g.clip(); for (var u = -1; u < 2; u++) for (var v = -1; v < 2; v++) g.drawImage(d, X + 8 + u * N, Y + 8 + v * N); g.restore(); });
    return c;
  }
  function esyaResim(g, l, boy) { // kutuları çantadaki küple aynı açıdan çizer, resme sığdırır
    function X(p) { return 0.433 * (p[0] - p[2]) / 16; } function Y(p) { return (0.25 * (p[0] + p[2]) - 0.5 * p[1]) / 16; } var e = [9, 9, -9, -9];
    l.forEach(function (k) { [[k[0], k[1], k[5]], [k[3], k[1], k[5]], [k[3], k[1], k[2]], [k[0], k[4], k[2]], [k[3], k[4], k[2]], [k[0], k[4], k[5]]].forEach(function (p) { e = [Math.min(e[0], X(p)), Math.min(e[1], Y(p)), Math.max(e[2], X(p)), Math.max(e[3], Y(p))]; }); });
    var o = Math.min(1.12, 0.96 / Math.max(e[2] - e[0], e[3] - e[1])) * boy, ox = boy / 2 - (e[0] + e[2]) / 2 * o, oy = boy / 2 - (e[1] + e[3]) / 2 * o;
    l.slice().sort(function (a, b) { return a[0] + a[3] + a[2] + a[5] + a[1] + a[4] - b[0] - b[3] - b[2] - b[5] - b[1] - b[4]; }).forEach(function (k) {
      [[2, [k[0], k[4], k[2]], [k[3], k[4], k[2]], [k[0], k[4], k[5]], 0], [4, [k[0], k[4], k[5]], [k[3], k[4], k[5]], [k[0], k[1], k[5]], 0.13], [0, [k[3], k[4], k[5]], [k[3], k[4], k[2]], [k[3], k[1], k[5]], 0.28]].forEach(function (f) {
        if (k[8] && k[8].indexOf(f[0]) < 0) return; var tam = k[7] && k[7][f[0]], en = Math.abs(f[2][0] - f[1][0]) + Math.abs(f[2][2] - f[1][2]), by = Math.abs(f[3][1] - f[1][1]) + Math.abs(f[3][2] - f[1][2]), w = tam ? N : Math.min(N, en * 3), h = tam ? N : Math.min(N, by * 3);
        g.setTransform((X(f[2]) - X(f[1])) * o / w, (Y(f[2]) - Y(f[1])) * o / w, (X(f[3]) - X(f[1])) * o / h, (Y(f[3]) - Y(f[1])) * o / h, ox + X(f[1]) * o, oy + Y(f[1]) * o); g.drawImage(doku(tam || k[6]), 0, 0, w, h, 0, 0, w, h);
        if (f[4]) { var dl = !tam || !/merdiveni/.test(tam); if (dl && !/yaprak/.test(k[6])) { g.fillStyle = 'rgba(0,0,20,' + f[4] + ')'; g.fillRect(0, 0, w, h); } }
      });
    }); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  var ikonlar = {};
  function ikon(no, boy) { // çantadaki küçük küp resmi
    var an = no + ':' + boy; if (ikonlar[an]) return ikonlar[an]; var b = PC.nes(no), c = document.createElement('canvas'); c.width = c.height = boy; var g = c.getContext('2d'), s = boy / N, yr = b.tur === 'y' ? 24 : 0;
    if (b.tur === 'x' || !b.tur) g.drawImage(doku(b.d[0]), 0, 0, boy, boy); else if (b.tur === 'e') esyaResim(g, PC.sergi(no), boy);
    else if (b.tur === 'd') { g.drawImage(doku(b.d[0]), boy * 0.25, 0, boy * 0.5, boy * 0.5); g.drawImage(doku(b.d[1]), boy * 0.25, boy * 0.5, boy * 0.5, boy * 0.5); }
    else [[b.d[0], 0.866, 0.5, -0.866, 0.5, 0.5, yr ? 0.27 : 0.02, 0], [b.d[1], 0.866, 0.5, 0, 1, 0.067, 0.27, 0.13], [b.d[1], 0.866, -0.5, 0, 1, 0.5, 0.52, 0.28]].forEach(function (q) { var k = s * 0.5; g.setTransform(q[1] * k, q[2] * k, q[3] * k, q[4] * k, q[5] * boy, q[6] * boy); if (q[7]) g.drawImage(doku(q[0]), 0, yr, N, N - yr, 0, yr, N, N - yr); else g.drawImage(doku(q[0]), 0, 0); if (q[7]) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,20,' + q[7] + ')'; g.fillRect(0, yr, N, N - yr); g.globalCompositeOperation = 'source-over'; } });
    return ikonlar[an] = c.toDataURL();
  }
  return { doku: doku, atlas: atlas, ikon: ikon, RENK: RENK };
})();

function PCMotor(tuval, ayar) {
  'use strict';
  var gl = tuval.getContext('webgl', { antialias: ayar.kalite > 0, alpha: false, powerPreference: 'high-performance' }) || tuval.getContext('experimental-webgl');
  if (!gl) throw new Error('webgl');
  var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT), HP = hp && hp.precision > 0 ? 'precision highp float;' : 'precision mediump float;';
  function prog(v, f, tanim, vt) {
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, 'precision highp float;' + (vt || '') + v], [gl.FRAGMENT_SHADER, HP + (tanim || '') + f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    ['a0', 'a1', 'a2'].forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader: ' + gl.getProgramInfoLog(p));
    var u = { p: p }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); u[a] = gl.getUniformLocation(p, a); } return u;
  }
  var BLOK_V = 'attribute vec4 a0,a1;\n#ifdef ESYA\nattribute vec4 a2;\n#endif\nuniform mat4 vp;uniform vec3 o,gun;uniform vec2 sis;uniform float t;varying vec2 u;varying vec3 l;varying float s;' +
    'void main(){float w=a0.w,b=floor(w/32.);w-=b*32.;float f=floor(w/4.),k=w-f*4.;vec3 p=a0.xyz;' +
    '\n#ifdef ESYA\np+=a2.xyz/16.;\n#endif\nvec2 c=k<.5?vec2(0.,1.):k<1.5?vec2(1.,1.):k<2.5?vec2(1.,0.):vec2(0.,0.);vec3 q=p+o;' +
    '\n#ifdef ESYA\nvec3 r=a2.xyz/16.;if(a2.w<.5)c=fract((f<.5?vec2(1.-r.z,1.-r.y):f<1.5?vec2(r.z,1.-r.y):f<3.5?vec2(r.x,r.z):f<4.5?vec2(r.x,1.-r.y):vec2(1.-r.x,1.-r.y))*.998+.001);\n#endif\n' +
    'if(b>.5&&b<2.5){if(b<1.5||k>1.5)p.y-=.13+.05*sin(t*1.7+p.x*1.57+p.z*.785);}else if(b>2.5&&b<3.5){p.x+=.03*sin(t*1.3+p.y*2.+p.z);p.z+=.03*cos(t*1.1+p.y*2.+p.x);}else if(b>3.5&&b<4.5&&k>1.5){p.x+=.09*sin(t*1.6+p.z*1.3+p.x);}else if(b>4.5&&b<5.5){if(f>1.5&&f<2.5)p.y-=.5;else if(k>1.5){p.y-=.5;c.y=.5;}}else if(b>5.5&&b<6.5)p.z+=.5;else if(b>6.5)p.x+=.5;' +
    'q=p+o;float g=a1.y/255.,m=a1.z/255.;float y=f<1.5?.80:f<2.5?1.:f<3.5?.52:f<5.5?.68:.94;y*=.52+.16*a1.w;' +
    'vec3 G=gun*(g*(.4+.6*g)),L=vec3(1.,.88,.68)*(m*(1.95-.85*m));l=(G+L*(1.-.55*dot(G,vec3(.33)))+vec3(.1,.105,.13))*y;' + // lamba eğrisi: evin içi loş kalmasın
    'u=(vec2(mod(a1.x,16.),floor(a1.x/16.))*64.+8.+c*48.)/1024.;s=clamp((length(q.xz)-sis.x)/(sis.y-sis.x),0.,1.);gl_Position=vp*vec4(q,1.);}';
  var BLOK_F = 'uniform sampler2D d;uniform vec3 ufuk;uniform float alfa;varying vec2 u;varying vec3 l;varying float s;void main(){vec4 c=texture2D(d,u);\n#ifdef KES\nif(c.a<.5)discard;c.a=1.;\n#endif\n#ifdef SAY\nc.a=max(c.a,s);\n#endif\ngl_FragColor=vec4(mix(c.rgb*l,ufuk,s*s),c.a*alfa);}';
  var pO = prog(BLOK_V, BLOK_F), pK = prog(BLOK_V, BLOK_F, '\n#define KES\n'), pS = prog(BLOK_V, BLOK_F, '\n#define SAY\n'), pM = prog(BLOK_V, BLOK_F, '\n#define KES\n', '\n#define ESYA\n');
  var pG = prog('attribute vec2 a0;varying vec2 v;void main(){v=a0;gl_Position=vec4(a0,.9999,1.);}',
    'uniform mat3 r;uniform vec2 a;uniform vec3 ust,ufuk,gunes;uniform float t,yildiz,bulut,ay;varying vec2 v;' +
    'float h(vec2 p){p=fract(p*vec2(.1031,.1173));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){vec3 d=normalize(r*vec3(v*a,-1.));float y=d.y;vec3 c=mix(ufuk,ust,smoothstep(0.,.55,y));' +
    'if(yildiz>.01&&y>.02){vec2 p=d.xz/(1.+y)*62.,i=floor(p);float q=h(i+7.);vec2 f=fract(p)-.5-(vec2(h(i+3.),h(i+9.))-.5)*.6;if(q>.86)c+=yildiz*smoothstep(.13,.02,length(f))*(.45+.55*sin(t*1.5+q*90.))*smoothstep(.02,.25,y);}' +
    'float s=dot(d,gunes);c+=(1.-ay)*(vec3(1.,.9,.65)*smoothstep(.9975,.9985,s)+vec3(.35,.24,.1)*pow(max(s,0.),60.));' +
    'if(ay>.5){vec3 z=normalize(vec3(.45,.5,-.74));float e=dot(d,z);if(e>.985){vec2 q=d.xy*30.;vec3 w=mix(vec3(.16,.42,.86),vec3(.3,.66,.36),smoothstep(.5,.62,n(q*.7)));w=mix(w,vec3(1.),smoothstep(.55,.8,n(q+4.)));c=mix(c,w*smoothstep(.980,.997,e+.004),smoothstep(.985,.9865,e));}}' +
    'if(bulut>.01&&y>.03){vec2 p=d.xz/(y+.06)*1.25+t*.012;float b=n(p)*.55+n(p*2.3+5.)*.3+n(p*5.1)*.15;c=mix(c,vec3(1.)*(.35+.65*dot(ust,vec3(.4))+.3*bulut),smoothstep(.55,.78,b)*.75*smoothstep(.03,.22,y)*bulut);}gl_FragColor=vec4(c,1.);}');
  var pC = prog('attribute vec3 a0,a1;uniform mat4 vp,m;uniform vec3 o;uniform vec2 sis;varying vec3 n;varying float s;void main(){vec4 q=m*vec4(a0,1.);q.xyz+=o;n=mat3(m)*a1;s=clamp((length(q.xz)-sis.x)/(sis.y-sis.x),0.,1.);gl_Position=vp*q;}'.replace('mat3(m)*a1', '(m*vec4(a1,0.)).xyz'),
    'uniform vec3 renk,ufuk,isik;uniform float alfa;varying vec3 n;varying float s;void main(){vec3 k=normalize(n);float g=.62+.3*k.y+.14*k.x;gl_FragColor=vec4(mix(renk*isik*g*1.12,ufuk,s*s),alfa);}');
  var pN = prog('attribute vec3 a0;attribute vec4 a1;uniform mat4 vp;uniform vec3 o;uniform float b;varying vec4 c;void main(){gl_Position=vp*vec4(a0+o,1.);gl_PointSize=a1.w*255.*b/gl_Position.w;c=vec4(a1.rgb,1.);}', 'varying vec4 c;void main(){gl_FragColor=c;}');

  function buf(tip, v, k) { var b = gl.createBuffer(); gl.bindBuffer(tip, b); gl.bufferData(tip, v, k || gl.STATIC_DRAW); return b; }
  var KQ = 16383, ix = new Uint16Array(KQ * 6); for (var i = 0, w = 0; i < KQ; i++) { var q = i * 4; ix[w++] = q; ix[w++] = q + 1; ix[w++] = q + 2; ix[w++] = q; ix[w++] = q + 2; ix[w++] = q + 3; }
  var IB = buf(gl.ELEMENT_ARRAY_BUFFER, ix), GB = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3])), NB = gl.createBuffer(), LB = gl.createBuffer(), HB = gl.createBuffer(), elde = -1, eldeN = 0, eldeK = null;
  var DOK = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, DOK); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, PCDoku.atlas());
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && ayar.kalite > 0) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, ayar.kalite > 1 ? 4 : 2);

  /* ---------- geometri: küre, yuvarlak kutu, silindir, koni, daire */
  var GEO = {};
  function geo(ad, nu, nv, f) { var v = [], id = []; for (var a = 0; a <= nv; a++) for (var b = 0; b <= nu; b++) { var p = f(b / nu * 6.28318, a / nv); v.push(p[0], p[1], p[2], p[3], p[4], p[5]); if (a < nv && b < nu) { var k = a * (nu + 1) + b; id.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } GEO[ad] = { v: buf(gl.ARRAY_BUFFER, new Float32Array(v)), i: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id)), n: id.length }; }
  function us(x, e) { return (x < 0 ? -1 : 1) * Math.pow(Math.abs(x), e); }
  function super_(e) { return function (u, v) { var f = v * Math.PI, sy = Math.cos(f), r = Math.sin(f), cx = Math.cos(u), cz = Math.sin(u), R = us(r, e), n = [us(r, 2 - e) * us(cx, 2 - e), us(sy, 2 - e), us(r, 2 - e) * us(cz, 2 - e)], L = Math.hypot(n[0], n[1], n[2]) || 1; return [R * us(cx, e), us(sy, e), R * us(cz, e), n[0] / L, n[1] / L, n[2] / L]; }; }
  geo('kure', 14, 9, super_(1)); geo('kutu', 20, 12, super_(0.45)); geo('koni', 12, 1, function (u, v) { return [Math.cos(u) * v, 1 - v, Math.sin(u) * v, Math.cos(u) * 0.7, 0.7, Math.sin(u) * 0.7]; });
  geo('silindir', 12, 3, function (u, v) { var y = v < 0.34 ? 1 : v > 0.6 ? 0 : v < 0.5 ? 1 : 0, r = v === 0 ? 0 : v === 1 ? 0 : 1; y = v < 0.5 ? 1 : 0; return [Math.cos(u) * r, y, Math.sin(u) * r, Math.cos(u), 0, Math.sin(u)]; });
  geo('daire', 14, 1, function (u, v) { return [Math.cos(u) * v, 0, Math.sin(u) * v, 0, 1, 0]; });

  /* ---------- matris (sütun sıralı) */
  function carp(a, b) { var r = new Float32Array(16); for (var c = 0; c < 4; c++) for (var s = 0; s < 4; s++) r[c * 4 + s] = a[s] * b[c * 4] + a[4 + s] * b[c * 4 + 1] + a[8 + s] * b[c * 4 + 2] + a[12 + s] * b[c * 4 + 3]; return r; }
  function yer(x, y, z, ry, rx, sx, sy, sz, rz) { // taşı · y döndür · x döndür · z döndür · ölçekle
    var a = Math.cos(ry || 0), b = Math.sin(ry || 0), c = Math.cos(rx || 0), d = Math.sin(rx || 0), m = new Float32Array([a, 0, -b, 0, b * d, c, a * d, 0, b * c, -d, a * c, 0, x, y, z, 1]);
    if (rz) { var e = Math.cos(rz), f = Math.sin(rz), t = m.slice(0, 8); for (var i = 0; i < 3; i++) { m[i] = t[i] * e + t[4 + i] * f; m[4 + i] = -t[i] * f + t[4 + i] * e; } }
    sy = sy === undefined ? sx : sy; sz = sz === undefined ? sx : sz; for (i = 0; i < 3; i++) { m[i] *= sx; m[4 + i] *= sy; m[8 + i] *= sz; } return m;
  }

  /* ---------- parçalar ve işçi */
  var M = { gl: gl, R: [4, 6, 9][ayar.kalite], RMAX: [4, 7, 10][ayar.kalite], olcek: [0.75, 1, Math.min(window.devicePixelRatio || 1, 1.5)][ayar.kalite], hazir: 0, istenen: 0, dunya: -1, yildiz: [], kare: 0 };
  var parca = new Map(), iste = new Set(), bek = [], no = 0, nesil = 0, isci = null, gonder;
  function ank(cx, cz) { return (cx + 4096) * 8192 + cz + 4096; }
  function iscidenGel(m) {
    if (m.nesil !== nesil) return;
    if (m.is === 'hazir') { M.yildiz = m.yildiz; if (ayar.hazir) ayar.hazir(m.yildiz); return; }
    if (m.is === 'harita') { if (M.haritaGel) M.haritaGel(m); return; }
    var k = ank(m.cx, m.cz), p = parca.get(k); iste.delete(k);
    if (!p) { if (!m.blok) return; p = { cx: m.cx, cz: m.cz, b: {}, n: { o: 0, k: 0, s: 0, m: 0 }, dogum: performance.now() }; parca.set(k, p); M.hazir++; }
    while (bek.length && bek[0][0] <= m.no) bek.shift();
    if (m.blok) { p.blok = m.blok; bek.forEach(function (e) { if (e[1] >> 4 === m.cx && e[3] >> 4 === m.cz && e[4] !== 255) p.blok[e[2] * 256 + (e[3] & 15) * 16 + (e[1] & 15)] = e[4]; }); }
    ['o', 'k', 's', 'm'].forEach(function (t) { var v = m[t]; p.n[t] = v.length / (t === 'm' ? 48 : 32); if (v.length) { if (!p.b[t]) p.b[t] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, p.b[t]); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); } else if (p.b[t]) { gl.deleteBuffer(p.b[t]); p.b[t] = null; } });
    p.ust = m.ust;
  }
  (function () {
    var sc = document.querySelector('script[src*="js/pc-dunya.js"]');
    try { if (ayar.iscisiz) throw 0; isci = new Worker(sc.src); isci.onmessage = function (e) { iscidenGel(e.data); }; isci.onerror = function () { if (!M.hazir) { isci.terminate(); isci = null; yedek(); if (sonDunya) M.dunyaAc(sonDunya[0], sonDunya[1]); } }; gonder = function (m) { isci.postMessage(m); }; }
    catch (e) { yedek(); }
    function yedek() { var f = PC.Isci(function (m) { setTimeout(function () { iscidenGel(m); }, 0); }); gonder = f; } // işçi açılamayan yerde aynı kod sayfada çalışır
  })();
  var sonDunya = null;
  function parcaSil(p) { ['o', 'k', 's', 'm'].forEach(function (t) { if (p.b[t]) gl.deleteBuffer(p.b[t]); }); }
  M.dunyaAc = function (d, tohum) { sonDunya = [d, tohum]; parca.forEach(parcaSil); parca.clear(); iste.clear(); bek = []; nesil++; M.dunya = d; M.hazir = 0; M.ur = PC.Uretici(d, tohum); tanecik = []; gonder({ is: 'dunya', dunya: d, tohum: tohum, nesil: nesil }); };
  M.var_ = function (x, z) { return parca.has(ank(x >> 4, z >> 4)); };
  M.blok = function (x, y, z) { if (y < 0) return M.dunya === 3 ? 0 : 1; if (y >= PC.BOY) return 0; var p = parca.get(ank(x >> 4, z >> 4)); return p ? p.blok[y * 256 + (z & 15) * 16 + (x & 15)] : 0; };
  M.koy = function (l, tam) { // [x,y,z,b, ...]; b 255 doğal hali. tam: toplu değişiklik (sunucudan gelen bölge)
    if (!l.length) return; no++; for (var i = 0; i < l.length; i += 4) { var x = l[i], y = l[i + 1], z = l[i + 2], b = l[i + 3], p = parca.get(ank(x >> 4, z >> 4)); if (b === 255) tam = true; else if (p) p.blok[y * 256 + (z & 15) * 16 + (x & 15)] = b; bek.push([no, x, y, z, b]); }
    gonder({ is: 'blok', no: no, d: l, tam: !!tam, nesil: nesil });
  };
  M.harita = function (n, gel) { M.haritaGel = gel; gonder({ is: 'harita', n: n, nesil: nesil }); };
  var sonIste = 0;
  function istekle(kx, kz) {
    var t = performance.now(); if (t - sonIste < 120) return; sonIste = t; var cx = Math.floor(kx) >> 4, cz = Math.floor(kz) >> 4, R = M.R, l = [], sil = [];
    parca.forEach(function (p, k) { if (Math.max(Math.abs(p.cx - cx), Math.abs(p.cz - cz)) > R + 2) { parcaSil(p); parca.delete(k); sil.push([p.cx, p.cz]); } });
    if (sil.length) gonder({ is: 'birak', l: sil, mer: [cx, cz, R + 5], nesil: nesil });
    var yer_ = 14 - iste.size; if (yer_ <= 0) return;
    for (var a = -R; a <= R; a++) for (var b = -R; b <= R; b++) { var u = a * a + b * b; if (u > R * R + R) continue; var k = ank(cx + a, cz + b); if (!parca.has(k) && !iste.has(k)) l.push([u, cx + a, cz + b, k]); }
    M.eksik = l.length + iste.size; if (!l.length) return; l.sort(function (x, y) { return x[0] - y[0]; }); l = l.slice(0, yer_); l.forEach(function (x) { iste.add(x[3]); }); gonder({ is: 'iste', l: l.map(function (x) { return [x[1], x[2]]; }), nesil: nesil });
  }

  /* ---------- tanecikler (kırılan blok, konfeti) */
  var tanecik = [];
  function ortRenk(no) { var d = PCDoku.doku(PC.B[no].d[1]), c = document.createElement('canvas'); c.width = c.height = 4; var g = c.getContext('2d'); g.drawImage(d, 0, 0, 4, 4); return g.getImageData(0, 0, 4, 4).data; }
  var renkOn = {};
  M.kir = function (x, y, z, no) { if (!PC.B[no]) return; var c = renkOn[no] = renkOn[no] || ortRenk(no); for (var i = 0; i < 16; i++) { var k = (i % 16) * 4; if (c[k + 3] < 90) continue; tanecik.push([x + Math.random(), y + Math.random(), z + Math.random(), (Math.random() - 0.5) * 3, 1 + Math.random() * 3, (Math.random() - 0.5) * 3, c[k], c[k + 1], c[k + 2], 0.7 + Math.random() * 0.4, 0.13]); } };
  M.kutla = function (x, y, z) { for (var i = 0; i < 90; i++) { var a = Math.random() * 6.28, h = 2 + Math.random() * 4, r = [[255, 90, 110], [255, 208, 62], [70, 209, 124], [63, 176, 255], [180, 108, 255]][i % 5]; tanecik.push([x, y, z, Math.cos(a) * h, 4 + Math.random() * 5, Math.sin(a) * h, r[0], r[1], r[2], 1.4 + Math.random(), 0.16]); } };

  /* ---------- karakter ve hayvanlar: parça listesi [şekil, dönüşüm, renk] */
  var hexR = {}; function rk(h) { if (hexR[h]) return hexR[h]; var n = parseInt(h.slice(1), 16); return hexR[h] = [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  M.GIYSI = ['#3f8ae2', '#dc463e', '#3f9f52', '#f08f30', '#8f50c9', '#f392c0', '#33bab4', '#f7d343', '#30333b', '#f5f6f8'];
  M.YUZ = ['#f6cfa8', '#e3ab7c', '#b9794c', '#80512f', '#8fc7f5', '#a5e08c', '#cfa6f2'];
  M.SAC = ['Yok', 'Kısa saç', 'Uzun saç', 'Kep', 'Taç', 'Kedi kulağı', 'Anten', 'Bere'];
  M.SACRENK = ['#33241c', '#7a4a26', '#e8b64a', '#c8452e', '#3a6fd8', '#e05a9c', '#4bab62', '#f5f6f8'];
  function insan(g, t, hiz, bak, ogretmen) { // g: [giysi, yüz, saç, saç rengi]
    var G = rk(M.GIYSI[g[0]] || M.GIYSI[0]), Y = rk(M.YUZ[g[1]] || M.YUZ[0]), S = rk(M.SACRENK[g[3]] || M.SACRENK[0]), K = rk('#2b2f3a'), a = Math.sin(t * 9) * Math.min(1, hiz), z = Math.abs(Math.cos(t * 9)) * 0.05 * Math.min(1, hiz) + Math.sin(t * 2) * 0.008, l = [], b = 1.1 + z;
    l.push(['kutu', yer(-0.12, 0.09 + Math.max(0, a) * 0.12, -a * 0.2, 0, 0, 0.1, 0.09, 0.15), K], ['kutu', yer(0.12, 0.09 + Math.max(0, -a) * 0.12, a * 0.2, 0, 0, 0.1, 0.09, 0.15), K]);
    l.push(['kutu', yer(0, 0.47 + z, 0, 0, 0, 0.24, 0.31, 0.17), G], ['kutu', yer(0, 0.3 + z, 0, 0, 0, 0.245, 0.05, 0.175), K], ['kure', yer(0, 0.56 + z, -0.165, 0, 0, 0.055, 0.055, 0.02), rk('#ffe28a')]);
    l.push(['kure', yer(-0.33, 0.45 + z, a * 0.22, 0, 0, 0.085), Y], ['kure', yer(0.33, 0.45 + z, -a * 0.22, 0, 0, 0.085), Y]);
    var bm = yer(0, b, 0, 0, bak || 0, 1), kf = []; // başa bağlı parçalar
    kf.push(['kutu', yer(0, 0, 0, 0, 0, 0.29, 0.26, 0.26), Y], ['kure', yer(-0.11, 0.02, -0.252, 0, 0, 0.035, 0.055, 0.02), K], ['kure', yer(0.11, 0.02, -0.252, 0, 0, 0.035, 0.055, 0.02), K], ['kure', yer(-0.1, 0.045, -0.268, 0, 0, 0.012), rk('#ffffff')], ['kure', yer(0.12, 0.045, -0.268, 0, 0, 0.012), rk('#ffffff')],
      ['kure', yer(0, -0.1, -0.25, 0, 0, 0.06, 0.018, 0.02), rk('#9c3b3b')], ['kure', yer(-0.18, -0.07, -0.235, 0, 0, 0.04, 0.025, 0.02), rk('#ff9f9f')], ['kure', yer(0.18, -0.07, -0.235, 0, 0, 0.04, 0.025, 0.02), rk('#ff9f9f')]);
    var s = g[2];
    if (s === 1 || s === 2) kf.push(['kutu', yer(0, 0.17, 0.03, 0, 0, 0.31, 0.15, 0.28), S], ['kutu', yer(0, 0.04, 0.17, 0, 0, 0.31, s === 2 ? 0.34 : 0.2, 0.12), S]); if (s === 2) kf.push(['kutu', yer(-0.27, -0.08, 0.08, 0, 0, 0.06, 0.27, 0.13), S], ['kutu', yer(0.27, -0.08, 0.08, 0, 0, 0.06, 0.27, 0.13), S]);
    if (s === 3) kf.push(['kutu', yer(0, 0.2, 0.01, 0, 0, 0.31, 0.13, 0.28), S], ['kutu', yer(0, 0.14, -0.33, 0, 0, 0.22, 0.03, 0.14), S]);
    if (s === 4) for (var i = 0; i < 7; i++) { var u = i * 0.8976; kf.push(['koni', yer(Math.sin(u) * 0.21, 0.24, Math.cos(u) * 0.19, 0, 0, 0.07, 0.17, 0.07), rk('#ffd03e')]); }
    if (s === 5) kf.push(['kutu', yer(0, 0.19, 0.03, 0, 0, 0.3, 0.12, 0.27), S], ['koni', yer(-0.18, 0.24, 0, 0, 0, 0.09, 0.2, 0.07), S], ['koni', yer(0.18, 0.24, 0, 0, 0, 0.09, 0.2, 0.07), S]);
    if (s === 6) kf.push(['silindir', yer(-0.1, 0.22, 0, 0, 0, 0.015, 0.24, 0.015), K], ['silindir', yer(0.1, 0.22, 0, 0, 0, 0.015, 0.24, 0.015), K], ['kure', yer(-0.1, 0.48, 0, 0, 0, 0.055), S], ['kure', yer(0.1, 0.48, 0, 0, 0, 0.055), S]);
    if (s === 7) kf.push(['kure', yer(0, 0.13, 0, 0, 0, 0.315, 0.26, 0.29), S], ['kutu', yer(0, 0.12, 0, 0, 0, 0.32, 0.05, 0.295), rk('#ffffff')], ['kure', yer(0, 0.41, 0, 0, 0, 0.08), rk('#ffffff')]);
    if (ogretmen) kf.push(['kure', yer(0, 0.62 + Math.sin(t * 2) * 0.03, 0, 0, 0, 0.09), rk('#ffd03e')], ['koni', yer(0, 0.66 + Math.sin(t * 2) * 0.03, 0, 0, 0, 0.05, 0.13, 0.05), rk('#ffd03e')]);
    kf.forEach(function (p) { l.push([p[0], carp(bm, p[1]), p[2]]); });
    return l;
  }
  M.insan = insan;
  var SEKER = ['#f7b2d0', '#b9e3ff', '#ffe08a', '#c9f0b8', '#e3c8ff'];
  var HAYVAN = {
    pofu: function (t, r, h) { var S = rk(SEKER[r % 5]), z = Math.abs(Math.sin(t * 5)) * 0.07 * h, K = rk('#2b2f3a'); return [['kure', yer(0, 0.42 + z, 0, 0, 0, 0.42, 0.36, 0.42), S], ['kure', yer(0, 0.66 + z, 0.05, 0, 0, 0.24, 0.16, 0.24), rk('#ffffff')], ['kure', yer(-0.14, 0.46 + z, -0.37, 0, 0, 0.05, 0.07, 0.04), K], ['kure', yer(0.14, 0.46 + z, -0.37, 0, 0, 0.05, 0.07, 0.04), K], ['kure', yer(0, 0.36 + z, -0.41, 0, 0, 0.05, 0.035, 0.04), rk('#ff8f9f')], ['kure', yer(-0.18, 0.07, -0.05, 0, 0, 0.1, 0.07, 0.14), K], ['kure', yer(0.18, 0.07, -0.05, 0, 0, 0.1, 0.07, 0.14), K]]; },
    zipir: function (t, r, h) { var z = Math.abs(Math.sin(t * 6)) * 0.45 * h, S = rk(['#c8a27a', '#f3ead9', '#9aa4b4'][r % 3]), K = rk('#2b2f3a'); return [['kure', yer(0, 0.24 + z, 0.05, 0, 0, 0.2, 0.2, 0.27), S], ['kure', yer(0, 0.45 + z, -0.15, 0, 0, 0.16), S], ['kure', yer(-0.07, 0.7 + z, -0.1, 0, -0.2, 0.045, 0.19, 0.035), S], ['kure', yer(0.07, 0.7 + z, -0.1, 0, -0.2, 0.045, 0.19, 0.035), S], ['kure', yer(0, 0.27 + z, 0.33, 0, 0, 0.09), rk('#ffffff')], ['kure', yer(-0.08, 0.49 + z, -0.28, 0, 0, 0.025), K], ['kure', yer(0.08, 0.49 + z, -0.28, 0, 0, 0.025), K], ['kure', yer(0, 0.44 + z, -0.31, 0, 0, 0.025), rk('#ff8f9f')]]; },
    kus: function (t, r) { var S = rk(['#ff7a59', '#4fa8f0', '#ffd03e'][r % 3]), k = Math.sin(t * 11) * 0.7; return [['kure', yer(0, 0, 0, 0, 0, 0.12, 0.11, 0.2), S], ['kure', yer(0, 0.09, -0.17, 0, 0, 0.1), S], ['koni', yer(0, 0.08, -0.25, 0, -1.57, 0.035, 0.1, 0.035), rk('#f0a020')], ['kure', yer(-0.2, 0.05 + k * 0.08, 0, 0, 0, 0.17, 0.02, 0.1, -k), S], ['kure', yer(0.2, 0.05 + k * 0.08, 0, 0, 0, 0.17, 0.02, 0.1, k), S], ['kure', yer(0, 0.02, 0.22, 0, 0, 0.05, 0.015, 0.12), S]]; },
    paytak: function (t, r, h) { var s = Math.sin(t * 7) * 0.14 * h, K = rk('#2e3a52'), T = rk('#f0a020'); return [['kure', yer(0, 0.4, 0, 0, 0, 0.24, 0.36, 0.22, s), K], ['kure', yer(0, 0.36, -0.07, 0, 0, 0.18, 0.28, 0.17, s), rk('#ffffff')], ['kure', yer(-s * 0.7, 0.78, 0, 0, 0, 0.18), K], ['koni', yer(-s * 0.7, 0.76, -0.16, 0, -1.57, 0.05, 0.14, 0.04), T], ['kure', yer(-0.07 - s * 0.7, 0.83, -0.15, 0, 0, 0.032), rk('#ffffff')], ['kure', yer(0.07 - s * 0.7, 0.83, -0.15, 0, 0, 0.032), rk('#ffffff')], ['kure', yer(-0.1, 0.04, -0.06, 0, 0, 0.09, 0.04, 0.13), T], ['kure', yer(0.1, 0.04, -0.06, 0, 0, 0.09, 0.04, 0.13), T], ['kure', yer(-0.25, 0.42, 0, 0, 0, 0.04, 0.2, 0.09, -0.35), K], ['kure', yer(0.25, 0.42, 0, 0, 0, 0.04, 0.2, 0.09, 0.35), K]]; },
    kaplum: function (t, r, h) { var a = Math.sin(t * 4) * 0.06 * h, S = rk('#a7c96a'), K = rk(['#b0703c', '#5f8f56'][r % 2]); return [['kure', yer(0, 0.24, 0, 0, 0, 0.32, 0.25, 0.36), K], ['kure', yer(0, 0.17, 0, 0, 0, 0.35, 0.08, 0.39), rk('#e3cf94')], ['kure', yer(0, 0.27, -0.44, 0, 0, 0.11), S], ['kure', yer(-0.05, 0.32, -0.52, 0, 0, 0.022), rk('#2b2f3a')], ['kure', yer(0.05, 0.32, -0.52, 0, 0, 0.022), rk('#2b2f3a')], ['kure', yer(-0.25, 0.07, -0.2 + a, 0, 0, 0.09, 0.07, 0.11), S], ['kure', yer(0.25, 0.07, -0.2 - a, 0, 0, 0.09, 0.07, 0.11), S], ['kure', yer(-0.25, 0.07, 0.22 - a, 0, 0, 0.09, 0.07, 0.11), S], ['kure', yer(0.25, 0.07, 0.22 + a, 0, 0, 0.09, 0.07, 0.11), S]]; },
    isil: function (t, r) { var S = rk(['#7fe3ff', '#ff9fe0', '#b8ff9f'][r % 3]), n = 1 + Math.sin(t * 3) * 0.08, l = [['kure', yer(0, 0.3, 0, 0, 0, 0.26 * n, 0.2 / n, 0.26 * n), S], ['kure', yer(-0.08, 0.28, -0.22, 0, 0, 0.03, 0.045, 0.02), rk('#2b2f3a')], ['kure', yer(0.08, 0.28, -0.22, 0, 0, 0.03, 0.045, 0.02), rk('#2b2f3a')]]; for (var i = 0; i < 5; i++) { var a = i * 1.257; l.push(['kure', yer(Math.cos(a) * 0.14 + Math.sin(t * 2 + i) * 0.03, 0.02, Math.sin(a) * 0.14, 0, 0, 0.03, 0.18, 0.03), S]); } l.parlak = true; return l; }
  };
  /* Hayvanlar tohumdan ve saatten hesaplanır: herkes aynı hayvanı aynı yerde görür, sunucuya gitmez */
  var DUNYAHAYVAN = [['pofu', 'zipir', 'kus', 'kus'], ['kaplum', 'kus', 'kaplum'], ['paytak', 'paytak', 'zipir'], ['pofu', 'kus', 'isil', 'isil'], ['isil', 'pofu']];
  M.hayvanlar = function (kx, kz, saat) {
    var G = 34, l = [], D = DUNYAHAYVAN[M.dunya], gx = Math.floor(kx / G), gz = Math.floor(kz / G), u = Math.min(3, Math.ceil(M.R * 16 / G)), s = M.dunya * 977 + 5;
    for (var a = -u; a <= u; a++) for (var b = -u; b <= u; b++) {
      var X = gx + a, Z = gz + b; if (PC.rnd(X, Z, s) > 0.6) continue; var r = Math.floor(PC.rnd(X, Z, s + 1) * 1e6), tur = D[r % D.length], f = PC.rnd(X, Z, s + 2) * 50, A = 5 + PC.rnd(X, Z, s + 3) * 7, w = 0.05 + PC.rnd(X, Z, s + 4) * 0.05, uc = tur === 'kus' || tur === 'isil'; if (uc) w *= tur === 'kus' ? 5 : 1.6;
      var T = saat + f * 10, dur = uc ? 1 : ((T * 0.11 + f) % 1) < 0.62 ? 1 : 0, fz = uc ? T * w : (Math.floor(T * 0.11 + f) * 0.62 + Math.min(0.62, (T * 0.11 + f) % 1)) / 0.11 * w * 1.6;
      var ox = (X + 0.5) * G + Math.sin(fz) * A, oz = (Z + 0.5) * G + Math.sin(fz * 1.7 + f) * A, dx = Math.cos(fz) * A, dz = Math.cos(fz * 1.7 + f) * 1.7 * A;
      var ix_ = Math.floor(ox), iz_ = Math.floor(oz); if (Math.max(Math.abs(ox), Math.abs(oz)) < 0 || !M.var_(ix_, iz_)) continue;
      var y = M.ur.yuzey(ix_, iz_); if (y < 0 && !uc) continue; if (y < 0) y = 42; if (M.dunya < 3 && y < PC.DENIZ) { if (!uc) { if (M.dunya !== 2) continue; } y = PC.DENIZ; }
      if (uc) y += tur === 'kus' ? 9 + Math.sin(T) : 2.6 + Math.sin(T * 0.9); else { for (var n = 0; n < 6 && PC.dolu(M.blok(ix_, y + 1, iz_)); n++) y++; for (n = 0; n < 8 && y > 1 && !PC.dolu(M.blok(ix_, y, iz_)); n++) y--; y += 1; }
      l.push({ tur: tur, r: r, x: ox, y: y, z: oz, yon: Math.atan2(-dx, -dz), t: T, h: dur, no: X + ':' + Z });
    }
    return l;
  };

  /* ---------- çizim */
  var Kam = null, VP = null, pay = [1, 1], son = { w: 0, h: 0 };
  M.boyut = function () { var w = Math.max(1, Math.round(tuval.clientWidth * M.olcek)), h = Math.max(1, Math.round(tuval.clientHeight * M.olcek)); if (w !== son.w || h !== son.h) { tuval.width = son.w = w; tuval.height = son.h = h; } };
  function karis(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function blokCiz(p, tur, kam, sis) {
    gl.useProgram(p.p); gl.uniformMatrix4fv(p.vp, false, VP); gl.uniform3fv(p.gun, O.gun); gl.uniform2fv(p.sis, sis); gl.uniform1f(p.t, O.t); gl.uniform1i(p.d, 0); gl.uniform3fv(p.ufuk, O.ufuk); if (p.alfa) gl.uniform1f(p.alfa, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    var L = tur === 's' ? gor.slice().reverse() : gor, B = tur === 'm' ? 12 : 8; if (B === 12) gl.enableVertexAttribArray(2);
    for (var i = 0; i < L.length; i++) { var c = L[i], n = c.n[tur]; if (!n) continue; gl.uniform3f(p.o, c.cx * 16 - kam.x, -kam.y, c.cz * 16 - kam.z); gl.bindBuffer(gl.ARRAY_BUFFER, c.b[tur]); for (var q = 0; q < n; q += KQ) { gl.vertexAttribPointer(0, 4, gl.UNSIGNED_BYTE, false, B, q * B * 4); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, B, q * B * 4 + 4); if (B === 12) gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, false, 12, q * 48 + 8); gl.drawElements(gl.TRIANGLES, Math.min(KQ, n - q) * 6, gl.UNSIGNED_SHORT, 0); } }
    if (B === 12) gl.disableVertexAttribArray(2);
  }
  var gor = [], O = {};
  /* s: {kam:{x,y,z,yon,egim}, aci, saat (sn), t, varliklar:[{l,m,isik}], hedef:[x,y,z]|null, el: blok no, elt} */
  M.ciz = function (s, dt) {
    if (M.dunya < 0) return;
    var kam = s.kam, W = son.w, H = son.h; M.boyut(); istekle(kam.x, kam.z); M.kare++;
    var D = PC.DUNYA[M.dunya], gun = Math.max(0, Math.min(1, (Math.sin(s.saat / 1200 * 6.2832) + 0.93) * 3.2)); if (D.gece) gun = 0;
    O.t = s.t % 3600; O.ust = karis([0.03, 0.05, 0.13], rk(D.gok[0]), gun); O.ufuk = karis([0.09, 0.12, 0.23], rk(D.gok[1]), gun); O.gun = D.gece ? [0.86, 0.9, 1] : karis([0.2, 0.25, 0.42], [1, 0.985, 0.95], gun);
    if (D.gece) { O.ust = rk(D.gok[0]); O.ufuk = rk(D.gok[1]); }
    if (s.suda) { O.ust = O.ufuk = [0.1, 0.36, 0.6]; }
    var R = Math.min(M.R * 16 - 8, M.eksik > 30 ? 48 : 999), sis = s.suda ? [2, 26] : [R * 0.55, R], a = 1 / Math.tan(s.aci * Math.PI / 360), en = W / H, uz = R + 60, yk = 0.08;
    var pr = new Float32Array([a / en, 0, 0, 0, 0, a, 0, 0, 0, 0, (uz + yk) / (yk - uz), -1, 0, 0, 2 * uz * yk / (yk - uz), 0]);
    var c = Math.cos(kam.yon), d = Math.sin(kam.yon), e = Math.cos(kam.egim), f = Math.sin(kam.egim); // yön 0: -z'ye bakar
    var sag = [c, 0, -d], ust = [d * f, e, c * f], geri = [d * e, -f, c * e];
    var gorM = new Float32Array([sag[0], ust[0], geri[0], 0, sag[1], ust[1], geri[1], 0, sag[2], ust[2], geri[2], 0, 0, 0, 0, 1]); VP = carp(pr, gorM); Kam = kam; pay = [en / a, 1 / a]; O.pr = pr;
    // görünen parçalar, yakından uzağa
    gor = []; parca.forEach(function (p) {
      var x = p.cx * 16 + 8 - kam.x, z = p.cz * 16 + 8 - kam.z, u = Math.hypot(x, z); if (u > R + 12) return; p.u = u;
      if (u > 26) { var h = PC.BOY / 2 - kam.y, on = -(x * geri[0] + h * geri[1] + z * geri[2]), yn = Math.abs(x * sag[0] + z * sag[2]); if (on < -52 || yn > on * pay[0] + 15 * Math.hypot(1, pay[0]) + 48 * Math.abs(f) * (1 + pay[0])) return; }
      gor.push(p);
    }); gor.sort(function (a, b) { return a.u - b.u; }); M.gorunen = gor.length;

    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, DOK);
    blokCiz(pO, 'o', kam, sis); blokCiz(pK, 'k', kam, sis); if (gor.some(function (p) { return p.n.m; })) blokCiz(pM, 'm', kam, sis);
    varlikCiz(s, kam, sis);
    // gökyüzü en sonda: kapalı kalan yerler boşuna boyanmaz
    gl.disable(gl.CULL_FACE); gl.useProgram(pG.p); gl.disableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, GB); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix3fv(pG.r, false, [sag[0], sag[1], sag[2], ust[0], ust[1], ust[2], geri[0], geri[1], geri[2]]); gl.uniform2fv(pG.a, pay); gl.uniform3fv(pG.ust, O.ust); gl.uniform3fv(pG.ufuk, O.ufuk);
    var ga = s.saat / 1200 * 6.2832; gl.uniform3f(pG.gunes, Math.cos(ga) * 0.9, Math.max(-0.3, Math.sin(ga) * 0.6 + 0.35), -0.36); gl.uniform1f(pG.t, O.t); gl.uniform1f(pG.yildiz, s.suda ? 0 : D.gece ? 1 : 1 - gun); gl.uniform1f(pG.bulut, D.gece || s.suda || !ayar.kalite ? 0 : 0.25 + 0.75 * gun); gl.uniform1f(pG.ay, D.gece ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); blokCiz(pS, 's', kam, sis); gl.depthMask(true);
    if (s.hedef) cerceve(s.hedef, kam); if (s.kutu) cerceve(s.kutu, kam);
    tanecikCiz(kam, dt);
    if (s.el > 0) elCiz(s);
  };
  function cizParca(l, m, ox, oy, oz, isik) {
    gl.uniform3f(pC.o, ox, oy, oz); gl.uniform3fv(pC.isik, isik);
    for (var i = 0; i < l.length; i++) { var g = GEO[l[i][0]]; gl.bindBuffer(gl.ARRAY_BUFFER, g.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); gl.uniformMatrix4fv(pC.m, false, m ? carp(m, l[i][1]) : l[i][1]); gl.uniform3fv(pC.renk, l[i][2]); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }
  }
  M.aydinlik = function (x, y, z) { var g = 1; for (var i = 1; i < 30; i++) if (PC.T[M.blok(Math.floor(x), Math.floor(y) + i, Math.floor(z))] === 1) { g = 0.6; break; } return [Math.max(0.3, O.gun[0] * g), Math.max(0.3, O.gun[1] * g), Math.max(0.34, O.gun[2] * g)]; };
  function varlikCiz(s, kam, sis) {
    gl.useProgram(pC.p); gl.uniformMatrix4fv(pC.vp, false, VP); gl.uniform2fv(pC.sis, sis); gl.uniform3fv(pC.ufuk, O.ufuk); gl.uniform1f(pC.alfa, 1); gl.disable(gl.CULL_FACE);
    s.varliklar.forEach(function (v) {
      var x = v.x - kam.x, y = v.y - kam.y, z = v.z - kam.z, u = Math.hypot(x, z); if (u > sis[1] + 2) return; if (u > 6 && VP[3] * x + VP[7] * y + VP[11] * z < 0) return;
      cizParca(v.l, yer(0, 0, 0, v.yon, 0, v.boy || 1), x, y, z, v.l.parlak ? [1.25, 1.25, 1.25] : M.aydinlik(v.x, v.y + 0.5, v.z));
    });
    // yumuşak gölge dairesi
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(pC.alfa, 0.24);
    s.varliklar.forEach(function (v) { var x = v.x - kam.x, z = v.z - kam.z; if (Math.hypot(x, z) > 40 || v.golge === undefined) return; cizParca([['daire', yer(0, 0, 0, 0, 0, 0.36), [0, 0, 0]]], null, x, v.golge + 0.03 - kam.y, z, [0, 0, 0]); });
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  var CV = new Float32Array(72); (function () { var k = 0; [[0, 0, 0, 1, 0, 0], [1, 0, 0, 1, 0, 1], [1, 0, 1, 0, 0, 1], [0, 0, 1, 0, 0, 0], [0, 1, 0, 1, 1, 0], [1, 1, 0, 1, 1, 1], [1, 1, 1, 0, 1, 1], [0, 1, 1, 0, 1, 0], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [1, 0, 1, 1, 1, 1], [0, 0, 1, 0, 1, 1]].forEach(function (e) { e.forEach(function (v) { CV[k++] = v * 1.006 - 0.003; }); }); })();
  gl.bindBuffer(gl.ARRAY_BUFFER, LB); gl.bufferData(gl.ARRAY_BUFFER, CV, gl.STATIC_DRAW);
  function cerceve(h, kam) { // h: [x, y, z] ya da [x, y, z, en, boy, derinlik]
    gl.useProgram(pC.p); gl.uniformMatrix4fv(pC.vp, false, VP); gl.uniformMatrix4fv(pC.m, false, yer(0, 0, 0, 0, 0, h[3] || 1, h[4] || 1, h[5] || 1)); gl.uniform3f(pC.o, h[0] - kam.x, h[1] - kam.y, h[2] - kam.z); gl.uniform2f(pC.sis, 900, 999); gl.uniform1f(pC.alfa, 0.75); gl.uniform3f(pC.renk, 0.05, 0.08, 0.15); gl.uniform3f(pC.isik, 1, 1, 1); gl.bindBuffer(gl.ARRAY_BUFFER, LB); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(1); gl.vertexAttrib3f(1, 0, 1, 0); gl.drawArrays(gl.LINES, 0, 24); }
  var TV = new Float32Array(400 * 4), TC = new Uint8Array(TV.buffer);
  function tanecikCiz(kam, dt) {
    if (!tanecik.length) return; if (tanecik.length > 400) tanecik.splice(0, tanecik.length - 400); var n = 0;
    tanecik = tanecik.filter(function (p) { p[9] -= dt; if (p[9] <= 0) return false; p[4] -= 12 * dt * PC.DUNYA[M.dunya].yer; p[0] += p[3] * dt; p[1] += p[4] * dt; p[2] += p[5] * dt; if (PC.dolu(M.blok(Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])))) { p[4] = Math.abs(p[4]) * 0.3; p[3] *= 0.5; p[5] *= 0.5; p[1] += 0.04; } TV[n * 4] = p[0] - kam.x; TV[n * 4 + 1] = p[1] - kam.y; TV[n * 4 + 2] = p[2] - kam.z; TC[n * 16 + 12] = p[6]; TC[n * 16 + 13] = p[7]; TC[n * 16 + 14] = p[8]; TC[n * 16 + 15] = p[10] * 255; n++; return true; });
    gl.useProgram(pN.p); gl.uniformMatrix4fv(pN.vp, false, VP); gl.uniform3f(pN.o, 0, 0, 0); gl.uniform1f(pN.b, son.h / pay[1] / 2 / 255); gl.bindBuffer(gl.ARRAY_BUFFER, NB); gl.bufferData(gl.ARRAY_BUFFER, TV.subarray(0, n * 4), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 16, 12); gl.drawArrays(gl.POINTS, 0, n);
  }
  /* Elde tutulan blok: aynı örgü biçimiyle tek küp */
  function elCiz(s) {
    var E_ = PC.nes(s.el), es = !E_.tur || E_.tur === 'e';
    if (elde !== s.el && es) { // eşya: kutularını ortala, 0-16 dışına taşanı kaydır
      elde = s.el; var l = E_.tur ? PC.sergi(s.el) : [[0, 0, 7, 16, 16, 9, E_.d[0], { 4: E_.d[0], 5: E_.d[0] }, [4, 5]]], a = [99, 99, 99, -99, -99, -99]; l.forEach(function (k) { for (var i = 0; i < 6; i++) a[i] = i < 3 ? Math.min(a[i], k[i]) : Math.max(a[i], k[i]); });
      var kv = PC.kutuOrgu(l.map(function (k) { k = k.slice(); for (var i = 0; i < 6; i++) k[i] -= a[i % 3]; return k; })); eldeK = [(a[3] - a[0]) / 32, (a[4] - a[1]) / 32, (a[5] - a[2]) / 32, Math.max(a[3] - a[0], a[4] - a[1], a[5] - a[2]) / 16]; eldeN = kv.length / 48; gl.bindBuffer(gl.ARRAY_BUFFER, HB); gl.bufferData(gl.ARRAY_BUFFER, kv, gl.STATIC_DRAW);
    }
    if (elde !== s.el) { elde = s.el; var bos = new Uint8Array(256 * PC.BOY), dol = bos.slice(); dol[4 * 256 + 8 * 16 + 8] = s.el; var o = PC.orgu(0, 0, function (a, b) { return a || b ? bos : dol; }), v = [o.o, o.k, o.s].filter(function (x) { return x.length; })[0]; eldeN = v ? v.length / 32 : 0; if (v) { gl.bindBuffer(gl.ARRAY_BUFFER, HB); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); } }
    if (!eldeN) return; gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); var sl = Math.sin(s.t * 9) * 0.02 * Math.min(1, s.hiz || 0), v_ = Math.sin(Math.min(1, s.elt || 0) * Math.PI);
    var p = es ? pM : pK, by = es ? 0.36 / Math.max(0.9, eldeK[3]) : 0.19, B = es ? 12 : 8;
    gl.useProgram(p.p); gl.uniformMatrix4fv(p.vp, false, carp(O.pr, carp(yer(Math.min(0.62, pay[0] * 0.7) - v_ * 0.2, -0.46 + Math.abs(sl) + v_ * 0.12 + (es ? 0.05 : 0), -1 - v_ * 0.12, E_.tur ? (es ? 0.5 : 0.7) : -0.35, 0.12 - v_ * 0.5, by), es ? yer(-eldeK[0], -eldeK[1], -eldeK[2], 0, 0, 1) : yer(-8.5, -4.5, -8.5, 0, 0, 1)))); gl.uniform3f(p.o, 0, 0, 0); gl.uniform3fv(p.gun, s.elIsik || O.gun); gl.uniform2f(p.sis, 900, 999); gl.uniform1f(p.t, 0); gl.uniform1i(p.d, 0); gl.uniform3fv(p.ufuk, O.ufuk); gl.uniform1f(p.alfa, 1);
    gl.enableVertexAttribArray(1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); gl.bindBuffer(gl.ARRAY_BUFFER, HB); gl.vertexAttribPointer(0, 4, gl.UNSIGNED_BYTE, false, B, 0); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, B, 4); if (es) { gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, false, 12, 8); } gl.drawElements(gl.TRIANGLES, eldeN * 6, gl.UNSIGNED_SHORT, 0); if (es) gl.disableVertexAttribArray(2);
  }
  /* dünya noktası → ekran yüzdesi; arkadaysa null */
  M.ekran = function (x, y, z) { if (!VP) return null; x -= Kam.x; y -= Kam.y; z -= Kam.z; var w = VP[3] * x + VP[7] * y + VP[11] * z; if (w < 0.3) return null; return [(VP[0] * x + VP[4] * y + VP[8] * z) / w * 50 + 50, 50 - (VP[1] * x + VP[5] * y + VP[9] * z) / w * 50, w]; };
  M.HAYVAN = HAYVAN;
  /* Kare süresine göre kendini ayarlar: önce çözünürlük, sonra görüş uzaklığı */
  var olc = [], EK = M.olcek;
  M.olcum = function (ms) {
    olc.push(ms); if (olc.length < 70) return; olc.sort(function (a, b) { return a - b; }); var o = olc[35]; olc = []; M.ms = o; if (M.eksik) return;
    if (o > 30) { if (M.olcek > EK * 0.55) M.olcek *= 0.84; else if (M.R > 3) M.R--; } else if (o < 17.5) { if (M.olcek < EK) M.olcek = Math.min(EK, M.olcek * 1.12); else if (M.R < M.RMAX) M.R++; }
  };
  var kapandi = false; // loseContext da 'webglcontextlost' yollar: kendi kapattığımızı ekran kartı durdu sanma (oyun kendiliğinden yeniden açılıyordu)
  M.yok = function () { kapandi = true; if (isci) isci.terminate(); parca.forEach(parcaSil); parca.clear(); gonder = function () {}; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
  tuval.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!kapandi && ayar.koptu) ayar.koptu(); });
  return M;
}
