/* Ders Atölyesi · Sertifikalar (6.89): konu ve ders sertifikasının çizimi, kimin alacağı, yazdırma.
   Ekranı js/sinif.js çizer (Sınıflarım › Sertifikalar). Sertifika tek SVG'dir: ekrandaki önizleme ile kâğıda basılan aynıdır.
   Hiçbir kayıt tutulmaz; hak, yoklamadan her seferinde yeniden hesaplanır. */
var daSertifika = (function () {
  var EN = 1123, BOY = 794; // A4 yatay, 96 nokta; A5 yatayın oranı da aynıdır (sayfada iki sertifika)
  var DUZ = 'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, Helvetica Neue, Arial, sans-serif', TIRNAKLI = 'Cambria, Georgia, Caladea, Times New Roman, serif';
  var LACI = '#0f2a47', MAVI = '#0b4f8c', GOK = '#00aeef', KIR = '#ef4849', SARI = '#f2a541', ACIK = '#e6eff8', BEYAZ = '#ffffff';
  var LOGO = [['#0b4f8c', 'M6 5H32A27 27 0 0 1 46.65 54.68L34 14H26L12 59H6Z'],
    ['#f2a541', 'M30 27.5L39.8 59H20.2Z'],
    ['#0f2a47', 'M85.81 45.5C94.3 45.5 99.47 40.17 99.47 31.66C99.47 23.17 94.25 17.86 85.94 17.86L76.06 17.86L76.06 45.5ZM81.78 40.69L81.78 22.66L85.58 22.66C91.08 22.66 93.72 25.84 93.72 31.66C93.72 37.48 91.11 40.69 85.52 40.69ZM111.52 45.95C116.27 45.95 120.05 43.23 120.77 39.34L115.79 39.34C115.29 40.86 113.82 41.84 111.69 41.84C108.82 41.84 107.14 39.97 107.05 37.08L120.99 37.08L120.99 35.61C120.99 29.64 117.1 25.45 111.33 25.45C105.71 25.45 101.72 29.75 101.72 35.72C101.72 41.67 105.58 45.95 111.52 45.95ZM107.08 33.59C107.38 31.14 108.99 29.61 111.44 29.61C113.91 29.61 115.55 31.14 115.82 33.59ZM123.92 45.5L129.39 45.5L129.39 34.89C129.39 31.94 131.05 30.38 133.28 30.38C134.22 30.38 135.23 30.45 135.64 30.47L135.64 25.81C135.2 25.8 134.66 25.78 134.03 25.78C131.45 25.78 129.97 26.89 129.23 29.25L129.19 29.25L129.19 25.91L123.92 25.91ZM146.23 45.98C151.36 45.98 154.92 43.42 154.92 39.5C154.92 36.62 153.09 34.92 149.14 34.14L145.44 33.42C143.94 33.11 143.06 32.45 143.06 31.45C143.06 30.28 144.19 29.38 146.06 29.38C148 29.38 149.33 30.55 149.38 32.12L154.44 32.12C154.33 28.05 150.98 25.5 145.92 25.5C140.81 25.5 137.61 27.95 137.61 31.66C137.61 34.7 139.62 36.62 143.44 37.38L146.86 38.05C148.45 38.36 149.41 38.97 149.41 40C149.41 41.22 148.16 42.06 146.14 42.06C144 42.06 142.75 41.05 142.55 39.34L137.16 39.34C137.5 43.55 141.14 45.98 146.23 45.98ZM164.23 45.5L170.39 45.5L172.39 39.47L182.73 39.47L184.66 45.5L190.98 45.5L181.28 17.86L173.94 17.86ZM173.94 34.91L174.88 32.05C175.77 29.23 176.62 26.41 177.62 22.97C178.61 26.41 179.47 29.23 180.31 32.05L181.25 34.91ZM204.36 25.91L200.36 25.91L200.36 20.56L194.89 20.56L194.89 25.91L191.5 25.91L191.5 30.19L194.89 30.19L194.89 40.3C194.89 43.86 196.88 45.5 201.17 45.5L204.36 45.5L204.36 41.22L202.27 41.22C200.78 41.22 200.36 40.78 200.36 39.45L200.36 30.19L204.36 30.19ZM216.2 45.95C222.16 45.95 226.16 41.86 226.16 35.72C226.16 29.58 222.16 25.45 216.2 25.45C210.26 25.45 206.26 29.58 206.26 35.72C206.26 41.86 210.26 45.95 216.2 45.95ZM216.2 41.52C213.55 41.52 211.77 39.36 211.77 35.72C211.77 32.06 213.57 29.89 216.2 29.89C218.85 29.89 220.65 32.06 220.65 35.72C220.65 39.36 218.87 41.52 216.2 41.52ZM212.07 23.38C213.8 23.38 215.09 22.16 215.09 20.5C215.09 18.84 213.8 17.61 212.07 17.61C210.35 17.61 209.07 18.84 209.07 20.5C209.07 22.16 210.35 23.38 212.07 23.38ZM220.34 23.38C222.07 23.38 223.35 22.16 223.35 20.5C223.35 18.84 222.07 17.61 220.34 17.61C218.62 17.61 217.34 18.84 217.34 20.5C217.34 22.16 218.62 23.38 220.34 23.38ZM234.65 17.86L229.18 17.86L229.18 45.5L234.65 45.5ZM238.98 53.25L242.61 53.25C245.66 53.25 247.55 51.8 248.78 48.53L257.42 25.91L251.73 25.91L248.44 35.59C247.97 36.98 247.55 38.41 247.12 39.83C246.7 38.41 246.27 37 245.81 35.59L242.53 25.91L236.8 25.91L244.33 45.42L243.8 46.86C243.28 48.36 242.78 48.94 241.48 48.94L238.98 48.94ZM268.49 45.95C273.24 45.95 277.02 43.23 277.74 39.34L272.76 39.34C272.26 40.86 270.79 41.84 268.66 41.84C265.79 41.84 264.12 39.97 264.02 37.08L277.96 37.08L277.96 35.61C277.96 29.64 274.07 25.45 268.3 25.45C262.68 25.45 258.7 29.75 258.7 35.72C258.7 41.67 262.55 45.95 268.49 45.95ZM264.05 33.59C264.35 31.14 265.96 29.61 268.41 29.61C270.88 29.61 272.52 31.14 272.79 33.59ZM289.03 45.98C294.16 45.98 297.72 43.42 297.72 39.5C297.72 36.62 295.89 34.92 291.94 34.14L288.23 33.42C286.73 33.11 285.86 32.45 285.86 31.45C285.86 30.28 286.98 29.38 288.86 29.38C290.8 29.38 292.12 30.55 292.17 32.12L297.23 32.12C297.12 28.05 293.78 25.5 288.72 25.5C283.61 25.5 280.41 27.95 280.41 31.66C280.41 34.7 282.42 36.62 286.23 37.38L289.66 38.05C291.25 38.36 292.2 38.97 292.2 40C292.2 41.22 290.95 42.06 288.94 42.06C286.8 42.06 285.55 41.05 285.34 39.34L279.95 39.34C280.3 43.55 283.94 45.98 289.03 45.98ZM300.65 45.5L306.12 45.5L306.12 25.91L300.65 25.91ZM303.37 23.44C305.17 23.44 306.5 22.19 306.5 20.53C306.5 18.86 305.17 17.61 303.37 17.61C301.57 17.61 300.26 18.86 300.26 20.53C300.26 22.19 301.57 23.44 303.37 23.44ZM308.05 45.5 ']];

  var tuval, aile = DUZ; // aile: o an çizilen tasarımın yazı tipi
  function en(metin, boy, kalin) { // yazının genişliği; tuval yoksa (Node denemesi) yaklaşık
    try {
      tuval = tuval || document.createElement('canvas').getContext('2d');
      tuval.font = (kalin ? '700 ' : '400 ') + boy + 'px ' + aile.replace(/(Segoe UI|Helvetica Neue|Times New Roman)/g, '"$1"');
      return tuval.measureText(metin).width;
    } catch (e) { return String(metin).length * boy * (kalin ? 0.58 : 0.5); }
  }
  function satirlar(metin, boy, sinir) {
    var l = [], s = '';
    String(metin || '').split(/\s+/).forEach(function (k) {
      if (s && en(s + ' ' + k, boy) > sinir) { l.push(s); s = k; } else s = s ? s + ' ' + k : k;
    });
    if (s) l.push(s);
    return l.length > 1 && s.length < 14 && sinir > 500 ? satirlar(metin, boy, sinir - 60) : l; // son satırda tek kelime kalmasın
  }
  function sigdir(metin, boy, enAz, sinir) { while (boy > enAz && en(metin, boy, true) > sinir) boy -= 2; return boy; }
  function yazi(x, y, boy, metin, ek) { return '<text x="' + x + '" y="' + y + '" font-size="' + boy + '"' + (ek || '') + '>' + hx(metin) + '</text>'; }

  function cumle(b) {
    return b.konu ? b.ders + ' dersinin “' + b.konu + '” konusunu tamamladığı için bu sertifikayı almıştır.'
      : b.ders + ' dersini tamamladığı için bu sertifikayı almıştır.';
  }
  /* Öğrenciye güzel söz: hazır gelir, her öğrenciye sırayla başkası düşer; öğretmen birini seçebilir ya da kendisi yazar */
  var SOZLER = [
    'Merakın hiç bitmesin; her soru yeni bir kapı açar.',
    'Denemekten vazgeçme; her deneme seni bir adım ileri taşır.',
    'Emeğinle gurur duyuyoruz, öğrenmeye hep devam et.',
    'Küçük adımlar büyük işlerin başlangıcıdır. Yolun açık olsun.',
    'Bugün öğrendiğin, yarın yapacaklarının ilk parçası.',
    'Aklındaki fikirlere güven, onları gerçeğe dönüştürebilirsin.',
    'Soru sormaktan çekinme; iyi fikirler iyi sorularla başlar.',
    'Hayal ettiğini yapmaya bugün bir adım daha yaklaştın.'
  ];
  /* secim: 'sira' (her öğrenciye sırayla başkası), 'yok', 'kendim' (metin) ya da SOZLER'deki yeri */
  function soz(secim, metin, sira) {
    return secim === 'yok' ? '' : secim === 'kendim' ? String(metin || '').trim() : SOZLER[secim === 'sira' ? (sira || 0) % SOZLER.length : +secim] || '';
  }
  /* Listede adlar çoğunlukla BÜYÜK harfle kayıtlı: sertifikada "DEFNE ÖRNEK" yerine "Defne Örnek" yazar. Kayıt değişmez; karışık yazılmış ada dokunulmaz */
  function adYaz(ad) {
    ad = String(ad || '').trim().replace(/\s+/g, ' ');
    if (ad !== ad.toLocaleUpperCase('tr') && ad !== ad.toLocaleLowerCase('tr')) return ad;
    return ad.toLocaleLowerCase('tr').replace(/(^|[\s'’-])(\S)/g, function (_, o, h) { return o + h.toLocaleUpperCase('tr'); });
  }
  var CU_LOGO = 'assets/cocuk-universitesi.png'; // 208x240

  /* ---- Çizim parçaları */
  function logo(x, y, o, renk) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + o + ')">' + LOGO.map(function (p, i) { return '<path fill="' + (renk ? renk[i] : p[0]) + '" d="' + p[1] + '"/>'; }).join('') + '</g>'; }
  function simge(x, y, o, govde) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + o + ')"><path fill="' + govde + '" d="' + LOGO[0][1] + '"/><path fill="' + SARI + '" d="' + LOGO[1][1] + '"/></g>'; }
  function baykus(x, y, w) { return '<image href="' + CU_LOGO + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.round(w * 240 / 208) + '"/>'; }
  function blok(l, x, y, ara, boy, ek) { return l.map(function (t, i) { return yazi(x, y + i * ara, boy, t, ek); }).join(''); }
  /* Alttaki tarih ve öğretmen; x: çizgilerin yeri, orta: yazı çizginin ortasında mı */
  function imza(b, x, y, orta) {
    var a = function (i) { return (orta ? (x[i][0] + x[i][1]) / 2 : x[i][0]); }, o = orta ? ' text-anchor="middle"' : '', gen = x[1][1] - x[1][0];
    return '<path d="M' + x[0][0] + ' ' + y + 'H' + x[0][1] + 'M' + x[1][0] + ' ' + y + 'H' + x[1][1] + '" stroke="' + LACI + '" stroke-width="1.4"/>' +
      yazi(a(0), y + 29, 21, b.tarih, o + ' font-weight="600"') + yazi(a(0), y + 54, 16, 'Tarih', o + ' fill="#475569"') +
      yazi(a(1), y + 29, sigdir(b.ogretmen || '', 21, 14, gen), b.ogretmen || '', o + ' font-weight="600"') + yazi(a(1), y + 54, 16, 'Ders öğretmeni', o + ' fill="#475569"');
  }

  /* 1. Renkli: sağda logodaki D ve A biçimlerinden kurulan karo şeridi. [şekil, zemin, renk, dönüş]; boş = logonun yeri */
  var KARO = [
    ['c', ACIK, MAVI, 180], 0, 0, ['a', MAVI, SARI, 0], 0, 0,
    ['h', BEYAZ, GOK, 270], ['d', LACI, BEYAZ, 0], ['c', SARI, KIR, 90], ['o', KIR, BEYAZ, 0], ['k', ACIK, MAVI, 0], ['n', BEYAZ, LACI, 0],
    ['c', LACI, GOK, 0], ['a', SARI, BEYAZ, 0], ['h', MAVI, BEYAZ, 180], ['n', ACIK, MAVI, 0], ['c', KIR, LACI, 270], ['d', GOK, BEYAZ, 180],
    ['d', SARI, MAVI, 90], ['h', BEYAZ, KIR, 0], ['o', LACI, SARI, 0], ['a', BEYAZ, LACI, 0], ['y', GOK, BEYAZ, 180], ['c', ACIK, SARI, 180],
    ['c', MAVI, BEYAZ, 90], ['k', SARI, LACI, 270], ['a', KIR, BEYAZ, 0]
  ], serit = '';
  function karo(x, y, s, t) {
    var z = t[1], f = t[2], y2 = s / 2, ic = '';
    if (t[0] === 'c') ic = '<path d="M0 0H' + s + 'A' + s + ' ' + s + ' 0 0 1 0 ' + s + 'Z" fill="' + f + '"/>';
    else if (t[0] === 'd') ic = '<path d="M0 0H' + y2 + 'A' + y2 + ' ' + y2 + ' 0 0 1 ' + y2 + ' ' + s + 'H0Z" fill="' + f + '"/>';
    else if (t[0] === 'a') ic = '<path d="M0 ' + s + 'L' + y2 + ' 0L' + s + ' ' + s + 'Z" fill="' + f + '"/>';
    else if (t[0] === 'o') ic = '<circle cx="' + y2 + '" cy="' + y2 + '" r="' + s * 0.3 + '" fill="' + f + '"/>';
    else if (t[0] === 'y') ic = '<path d="M0 ' + y2 + 'A' + y2 + ' ' + y2 + ' 0 0 1 ' + s + ' ' + y2 + 'Z" fill="' + f + '"/>';
    else if (t[0] === 'k') ic = '<path d="M0 0L' + s + ' ' + s + 'H0Z" fill="' + f + '"/>';
    else if (t[0] === 'h') [1, 0.72, 0.44].forEach(function (q, i) { var r = +(s * q).toFixed(1); ic += '<path d="M0 0H' + r + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'Z" fill="' + (i % 2 ? z : f) + '"/>'; });
    else for (var i = 0; i < 9; i++) ic += '<circle cx="' + (s * (0.2 + 0.3 * (i % 3))).toFixed(1) + '" cy="' + (s * (0.2 + 0.3 * Math.floor(i / 3))).toFixed(1) + '" r="5.3" fill="' + f + '"/>';
    return '<g transform="translate(' + x + ' ' + y + ')' + (t[3] ? ' rotate(' + t[3] + ' ' + y2 + ' ' + y2 + ')' : '') + '"><rect width="' + (s + 0.4) + '" height="' + (s + 0.4) + '" fill="' + z + '"/>' + ic + '</g>';
  }
  function renkli(b) {
    var S = 82, X = 849, Y = 28;
    serit = serit || KARO.map(function (t, i) { return t ? karo(X + (i % 3) * S, Y + Math.floor(i / 3) * S, S, t) : ''; }).join('');
    var ab = sigdir(b.ad, 60, 28, 740), l = satirlar(cumle(b), 24, 700), sy = 436 + (l.length - 1) * 36 + 58;
    return serit + (b.cu ? baykus(X + S + 20, Y + 8, 126) : simge(X + S + 4, Y + 6, 2.44, MAVI)) + logo(67, 62, 0.92) +
      yazi(66, 250, 92, 'Sertifika', ' font-weight="800" letter-spacing="-2.5" fill="' + LACI + '"') + yazi(70, 362, ab, b.ad, ' font-weight="700" fill="' + MAVI + '"') +
      blok(l, 72, 436, 36, 24) + blok(satirlar(b.soz, 25, 690).slice(0, 2), 72, sy, 34, 25, ' font-weight="600" fill="#c2332f"') + imza(b, [[72, 292], [432, 732]], 690);
  }

  /* 2. Klasik: dalgalı güvenlik çizgisiyle çerçeve, altta mühür, tırnaklı yazı */
  var cerceve = '';
  function dalga(x, y, n, p, a, dik) { return dik ? 'M' + x + ' ' + y + 'q' + a + ' ' + p / 4 + ' 0 ' + p / 2 + new Array(n * 2).join('t0 ' + p / 2) : 'M' + x + ' ' + y + 'q' + p / 4 + ' ' + a + ' ' + p / 2 + ' 0' + new Array(n * 2).join('t' + p / 2 + ' 0'); }
  function halka(cx, cy, r, n, faz) {
    var d = '';
    for (var i = 0; i < 180; i++) { var t = i / 90 * Math.PI, q = r * (1 + 0.13 * Math.sin(n * t + faz)); d += (i ? 'L' : 'M') + (cx + q * Math.cos(t)).toFixed(1) + ' ' + (cy + q * Math.sin(t)).toFixed(1); }
    return d + 'Z';
  }
  function klasikCerceve() {
    var h = '';
    [[28, MAVI], [-28, MAVI], [16, SARI], [-16, SARI]].forEach(function (d) {
      h += '<path d="' + dalga(62, 62, 45, 22.2, d[0]) + dalga(62, 732, 45, 22.2, d[0]) + dalga(62, 62, 30, 22.4, d[0], true) + dalga(1061, 62, 30, 22.4, d[0], true) + '" fill="none" stroke="' + d[1] + '" stroke-width="1.3"/>';
    });
    h += '<rect x="42" y="42" width="1039" height="710" fill="none" stroke="' + LACI + '" stroke-width="3"/><rect x="82" y="82" width="959" height="630" fill="#fff" stroke="' + LACI + '" stroke-width="1.5"/>';
    [[42, 42], [1041, 42], [42, 712], [1041, 712]].forEach(function (k) {
      h += '<rect x="' + k[0] + '" y="' + k[1] + '" width="40" height="40" fill="' + LACI + '"/><path d="M' + (k[0] + 20) + ' ' + (k[1] + 8) + 'l12 12l-12 12l-12-12Z" fill="' + SARI + '"/>';
    });
    h += '<path d="M321 382H541M581 382H801" stroke="' + SARI + '" stroke-width="2"/><path d="M561 374l8 8l-8 8l-8-8Z" fill="' + SARI + '"/>';
    for (var i = 0; i < 4; i++) h += '<path d="' + halka(561, 642, 48, 14, i * Math.PI / 2) + '" fill="none" stroke="' + (i % 2 ? SARI : MAVI) + '" stroke-width="1.2"/>';
    return h + '<circle cx="561" cy="642" r="35" fill="' + LACI + '"/>' + simge(538.8, 617.5, 0.72, BEYAZ);
  }
  function klasik(b) {
    cerceve = cerceve || klasikCerceve();
    var O = ' text-anchor="middle"', l = satirlar(cumle(b), 24, 830), sy = 430 + (l.length - 1) * 34 + 46;
    return cerceve + (b.cu ? logo(118, 114, 0.8) + baykus(908, 106, 92) : logo(437, 106, 0.8)) +
      yazi(561, 238, 72, 'Sertifika', O + ' font-weight="700" fill="' + LACI + '"') + yazi(561, 352, sigdir(b.ad, 64, 32, 860), b.ad, O + ' font-style="italic" font-weight="700" fill="' + MAVI + '"') +
      blok(l, 561, 430, 34, 24, O) + blok(satirlar(b.soz, 24, 860).slice(0, 2), 561, sy, 31, 24, O + ' font-style="italic" fill="' + MAVI + '"') + imza(b, [[150, 400], [722, 972]], 640, true);
  }

  /* 3. Lacivert: üstte lacivert kemer, ortasında logo */
  function lacivert(b) {
    var O = ' text-anchor="middle"', l = satirlar(cumle(b), 24, 840), sy = 496 + (l.length - 1) * 35 + 50, c = '';
    for (var i = 0; i < 9; i++) c += 'M28 ' + (60 + i * 22) + 'Q561 ' + (180 + i * 22) + ' 1095 ' + (60 + i * 22);
    return '<path d="M28 28H1095V236Q561 356 28 236Z" fill="' + LACI + '"/><path d="M28 236Q561 356 1095 236V252Q561 372 28 252Z" fill="' + SARI + '"/><path d="' + c + '" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>' +
      '<path d="M28 236V766H1095V236" fill="none" stroke="' + LACI + '" stroke-width="2"/>' + logo(64, 54, 0.8, [BEYAZ, SARI, BEYAZ]) +
      yazi(561, 178, 86, 'Sertifika', O + ' font-weight="800" letter-spacing="-2" fill="#fff"') + '<circle cx="561" cy="300" r="74" fill="#fff" stroke="' + SARI + '" stroke-width="5"/>' +
      (b.cu ? baykus(512, 243, 98) : simge(506, 246, 1.68, MAVI)) + yazi(561, 446, sigdir(b.ad, 56, 30, 930), b.ad, O + ' font-weight="700" fill="' + MAVI + '"') +
      blok(l, 561, 496, 35, 24, O) + blok(satirlar(b.soz, 24, 880).slice(0, 2), 561, sy, 32, 24, O + ' font-weight="600" fill="#c2332f"') + imza(b, [[98, 348], [775, 1025]], 686);
  }

  /* ---- Ortalı temalar: aynı yazı düzeni, çevresi değişir. Köşeler ve alt orta süse ayrılmıştır; yazı 130-993 arasında kalır.
     o: {y: aşağı kayma, imza: alt çizginin yeri, baslik, ad, soz: renkler} */
  function ortali(b, o) {
    var O = ' text-anchor="middle"', y = o.y || 0, l = satirlar(cumle(b), 24, 780), sy = 412 + y + (l.length - 1) * 34 + 46;
    return (b.cu ? logo(400, 74 + y, 0.74) + baykus(656, 60 + y, 66) : logo(446, 74 + y, 0.74)) +
      yazi(561, 226 + y, 74, 'Sertifika', O + ' font-weight="800" letter-spacing="-1.5" fill="' + (o.baslik || LACI) + '"') +
      yazi(561, 334 + y, sigdir(b.ad, 58, 30, 800), b.ad, O + ' font-weight="700" fill="' + (o.ad || MAVI) + '"') +
      blok(l, 561, 412 + y, 34, 24, O) + blok(satirlar(b.soz, 24, 820).slice(0, 2), 561, sy, 31, 24, O + ' font-weight="600" fill="' + (o.soz || '#c2332f') + '"') +
      imza(b, o.cizgi || [[170, 410], [712, 952]], o.imza || 646, true);
  }
  function sac(n, tohum, f) { // her çizimde aynı kalan dağınık süs
    var s = tohum, h = '', r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (var i = 0; i < n; i++) h += f(r, i);
    return h;
  }
  var SUS = {};
  function sus(ad, ciz) { return SUS[ad] = SUS[ad] || ciz(); }

  /* 4. Uzay */
  function uzay(b) {
    return sus('uzay', function () {
      var g = function (x, y, r, c, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>' + (k || ''); };
      return '<rect x="28" y="28" width="1067" height="738" rx="30" fill="#131a4a"/>' +
        sac(110, 71, function (r) { var k = r(), u = r(), x = k < 0.5 ? 40 + u * 1043 : (k < 0.75 ? 36 + r() * 40 : 1047 + r() * 40), y = k < 0.25 ? 36 + r() * 36 : k < 0.5 ? 722 + r() * 36 : 40 + u * 714; return g(x.toFixed(0), y.toFixed(0), (1 + r() * 2.2).toFixed(1), r() < 0.25 ? '#ffd166' : '#fff'); }) +
        '<rect x="80" y="80" width="963" height="634" rx="22" fill="#fff"/>' +
        g(98, 694, 62, '#ff7a59', '<path d="M42 668Q98 700 158 680M37 700Q98 732 156 714" fill="none" stroke="#e35a3b" stroke-width="9"/>') +
        '<g transform="translate(1022 110) rotate(-20)"><circle r="46" fill="#ffd166"/><path d="M-43 14Q0 34 43 14" fill="none" stroke="#f2a541" stroke-width="10"/><path d="M-45 -8C-104 6 -88 30 0 20C88 10 104 -26 45 -18" fill="none" stroke="#8f7bff" stroke-width="9" stroke-linecap="round"/></g>' +
        g(92, 104, 30, '#d7dcf5', g(82, 96, 7, '#b4bce4') + g(102, 112, 5, '#b4bce4')) + g(1040, 700, 40, '#2ec4b6', '<path d="M1003 688Q1040 708 1077 686M1006 714Q1040 728 1072 712" fill="none" stroke="#1d9c90" stroke-width="7"/>') +
        '<g transform="translate(561 652) scale(1.02)"><path d="M-15 44Q0 78 15 44Z" fill="#ff7a59"/><path d="M-8 44Q0 62 8 44Z" fill="#ffd166"/><path d="M-22 18L-40 46L-20 42ZM22 18L40 46L20 42Z" fill="#ef4849"/><path d="M0 -58C26 -34 28 8 18 44H-18C-28 8 -26 -34 0 -58Z" fill="#e6eff8" stroke="#131a4a" stroke-width="3"/><path d="M0 -58C12 -47 19 -33 22 -18H-22C-19 -33 -12 -47 0 -58Z" fill="#ef4849"/><circle cy="4" r="11" fill="#00aeef" stroke="#131a4a" stroke-width="3"/></g>';
    }) + ortali(b, { y: 34, baslik: '#131a4a', ad: '#5a3fd6', soz: '#d1492b' });
  }

  /* 5. Doğa */
  function doga(b) {
    return sus('doga', function () {
      var agac = function (x, y, o, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + o + ')"><rect x="-5" y="-6" width="10" height="34" fill="#8a5a3b"/><path d="M0 -92L30 -44H16L38 -6H-38L-16 -44H-30Z" fill="' + c + '"/></g>'; },
        yuvar = function (x, y, o, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + o + ')"><rect x="-5" y="-10" width="10" height="40" fill="#8a5a3b"/><circle cy="-36" r="32" fill="' + c + '"/><circle cx="-10" cy="-44" r="9" fill="#fff" opacity=".18"/></g>'; };
      var isin = ''; for (var i = 0; i < 7; i++) isin += '<path d="M1095 28L' + (1095 - 185 * Math.cos((i + 0.5) * 0.224)).toFixed(0) + ' ' + (28 + 185 * Math.sin((i + 0.5) * 0.224)).toFixed(0) + '" stroke="#ffc94d" stroke-width="7" stroke-linecap="round"/>';
      var bulut = function (x, y, o) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + o + ')" d="M0 40H120A22 22 0 0 0 116 -4A34 34 0 0 0 54 -18A27 27 0 0 0 12 0A20 20 0 0 0 0 40Z" fill="#dff0fb"/>'; };
      return '<path d="M28 28H1095V766H28Z" fill="#fff"/>' + isin + '<path d="M975 28A120 120 0 0 0 1095 148V28Z" fill="#ffb92e"/>' + bulut(64, 84, 1.15) + bulut(196, 170, 0.6) + bulut(880, 214, 0.7) +
        '<path d="M28 676Q220 610 470 700T1095 640V766H28Z" fill="#a8d672"/>' + agac(88, 648, 1.15, '#2f8f5b') + agac(152, 646, 0.8, '#3fa86d') + yuvar(1036, 630, 1.15, '#4caf62') + agac(974, 650, 0.85, '#2f8f5b') +
        '<path d="M28 720Q330 660 620 726T1095 700V766H28Z" fill="#6bb84a"/><path d="M28 750Q400 706 700 750T1095 742V766H28Z" fill="#3f9142"/>' +
        sac(16, 23, function (r, i) { var x = 60 + i * 66 + r() * 24, y = 742 + r() * 14, c = ['#ef4849', '#ffd166', '#fff', '#ff8fb1'][i % 4]; return '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="5" fill="' + c + '"/><circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="1.8" fill="#f2a541"/>'; });
    }) + ortali(b, { y: 0, imza: 592, cizgi: [[236, 456], [666, 886]], baslik: '#1f5f3b', ad: '#2f7d32', soz: '#b4530f' });
  }

  /* 6. Robot: devre yolları ve robot */
  function robot(b) {
    return sus('robot', function () {
      var c = '#0b8a8f', yol = '', uc = '';
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (k) { // dört köşede aynalı
        var X = function (v) { return k[0] > 0 ? 28 + v : 1095 - v; }, Y = function (v) { return k[1] > 0 ? 28 + v : 766 - v; };
        [[[0, 150], [40, 150], [64, 126], [64, 64], [126, 64], [150, 40], [270, 40]], [[0, 200], [30, 200], [50, 220], [50, 268]], [[190, 0], [190, 18], [212, 40]], [[0, 100], [28, 100], [40, 88], [40, 40], [96, 40], [110, 26], [110, 0]], [[330, 0], [330, 14], [350, 34], [392, 34]], [[0, 300], [26, 326], [26, 350]]].forEach(function (p, i) {
          yol += 'M' + p.map(function (q) { return X(q[0]) + ' ' + Y(q[1]); }).join('L');
          if (i !== 2 && i !== 3) uc += '<circle cx="' + X(p[p.length - 1][0]) + '" cy="' + Y(p[p.length - 1][1]) + '" r="7" fill="#fff" stroke="' + (i % 2 ? SARI : c) + '" stroke-width="4"/>';
        });
      });
      return '<path d="' + yol + '" fill="none" stroke="' + c + '" stroke-width="4" stroke-linejoin="round"/>' + uc + '<rect x="28" y="28" width="1067" height="738" fill="none" stroke="' + c + '" stroke-width="5"/>' +
        '<g transform="translate(561 648)"><path d="M0 -58V-42" stroke="' + LACI + '" stroke-width="5"/><circle cy="-64" r="8" fill="' + KIR + '"/><rect x="-62" y="-20" width="14" height="30" rx="6" fill="' + SARI + '"/><rect x="48" y="-20" width="14" height="30" rx="6" fill="' + SARI + '"/><rect x="-50" y="-44" width="100" height="76" rx="18" fill="' + c + '"/><rect x="-38" y="-32" width="76" height="44" rx="12" fill="' + LACI + '"/><circle cx="-17" cy="-11" r="9" fill="#7ff0e6"/><circle cx="17" cy="-11" r="9" fill="#7ff0e6"/><path d="M-14 21H14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-30 74V56Q-30 40 -14 40H14Q30 40 30 56V74Z" fill="' + SARI + '"/><circle cy="58" r="7" fill="#fff"/></g>';
    }) + ortali(b, { y: 22, baslik: LACI, ad: '#0b7a7f' });
  }

  /* 7. Kutlama: flamalar, konfeti, madalya */
  function kutlama(b) {
    return sus('kutlama', function () {
      var R = [KIR, SARI, GOK, '#3fa86d', '#8f5bd6'], h = '<rect x="40" y="40" width="1043" height="714" rx="26" fill="none" stroke="#ffd98f" stroke-width="6"/>', i, x, y;
      var ip = function (x0, x1, sark, n) {
        var s = '<path d="M' + x0 + ' 28Q' + (x0 + x1) / 2 + ' ' + (28 + sark * 2) + ' ' + x1 + ' 28" fill="none" stroke="' + LACI + '" stroke-width="3"/>';
        for (i = 0; i < n; i++) { var t = (i + 0.5) / n; x = x0 + (x1 - x0) * t; y = 28 + 4 * sark * t * (1 - t); var e = (0.5 - t) * sark * 8 / (x1 - x0) * 57 / 2; s = '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') rotate(' + e.toFixed(0) + ')"><path d="M-20 0H20L0 46Z" fill="' + R[(i + (x0 > 300 ? 2 : 0)) % 5] + '"/></g>' + s; }
        return s;
      };
      h += '<rect x="28" y="20" width="1067" height="32" fill="#fff"/>' + ip(28, 390, 52, 7) + ip(733, 1095, 52, 7) + ip(390, 733, 16, 7);
      h += sac(84, 9, function (r, i) {
        var sol = i % 2, y = 130 + r() * 440, g = y > 290 && y < 400 ? 60 : 78 + (y < 290 ? 110 : 0), x = sol ? 60 + r() * g : 1063 - r() * g, c = R[i % 5], a = (r() * 180).toFixed(0), t = i % 3;
        return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') rotate(' + a + ')">' + (t === 0 ? '<circle r="5" fill="' + c + '"/>' : t === 1 ? '<rect x="-8" y="-3.5" width="16" height="7" rx="1.5" fill="' + c + '"/>' : '<path d="M-9 0Q-4.500 -8 0 0T9 0" fill="none" stroke="' + c + '" stroke-width="3.500" stroke-linecap="round"/>') + '</g>';
      });
      var d = ''; for (i = 0; i < 40; i++) { var q = i % 2 ? 42 : 50, w = i * Math.PI / 20; d += (i ? 'L' : 'M') + (561 + q * Math.cos(w)).toFixed(1) + ' ' + (640 + q * Math.sin(w)).toFixed(1); }
      return h + '<path d="M536 672L520 738L542 726L556 744L566 684ZM586 672L602 738L580 726L566 744L556 684Z" fill="' + KIR + '"/><path d="' + d + 'Z" fill="' + SARI + '"/><circle cx="561" cy="640" r="34" fill="#fff"/><path d="M561 616l7.300 15.600 17 2-12.600 11.700 3.300 16.900-15-8.400-15 8.400 3.300-16.900-12.600-11.700 17-2Z" fill="' + SARI + '"/>';
    }) + ortali(b, { y: 36, baslik: LACI, ad: '#7a3fc4' });
  }

  /* 8. Sade: az mürekkep */
  function sade(b) {
    return '<rect x="37" y="37" width="1049" height="720" fill="none" stroke="' + MAVI + '" stroke-width="3"/><rect x="47" y="47" width="1029" height="700" fill="none" stroke="' + SARI + '" stroke-width="1.500"/>' +
      '<rect x="525" y="' + 382 + '" width="72" height="5" fill="' + SARI + '"/>' + ortali(b, { y: 22, soz: MAVI });
  }

  var TASARIM = { renkli: ['Renkli', renkli, DUZ], kutlama: ['Kutlama', kutlama, DUZ], uzay: ['Uzay', uzay, DUZ], doga: ['Doğa', doga, DUZ], robot: ['Robot', robot, DUZ],
    klasik: ['Klasik', klasik, TIRNAKLI], lacivert: ['Lacivert', lacivert, DUZ], sade: ['Sade', sade, DUZ] };
  /* b: {ad, ders, konu (boşsa ders sertifikası), tarih: 'gg.aa.yyyy', ogretmen, soz, cu: Çocuk Üniversitesi dersi mi, tasarim: TASARIM anahtarı} */
  function svg(b) {
    var t = TASARIM[b.tasarim] || TASARIM.renkli;
    aile = t[2];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + EN + ' ' + BOY + '" role="img" aria-label="' + hx(b.ad + ': ' + cumle(b)) + '" font-family="' + aile + '" fill="#0f1b2d">' +
      '<rect width="' + EN + '" height="' + BOY + '" fill="#fff"/>' + t[1](b) + '</svg>';
  }

  /* Yoklamadan hak: yoklamalar [{id, tarih, oturum_id}], kayitlar [{yoklama_id, ogrenci_id, durum}].
     Dönen: {ogrenci_id: {geldi, ders, oran, son}}; oturum verilirse yalnız o konunun dersleri sayılır.
     "Geldi" = var ya da geç. Aynı konu iki kez işlendiyse birine gelmek yeter; son = geldiği son dersin tarihi. */
  function hak(yoklamalar, kayitlar, ogrIds, oturum) {
    var y = {}, n = 0, r = {};
    yoklamalar.forEach(function (x) { if (!oturum || x.oturum_id === oturum) { y[x.id] = x; n++; } });
    ogrIds.forEach(function (id) { r[id] = { geldi: 0, ders: n, oran: 0, son: '' }; });
    kayitlar.forEach(function (k) {
      var x = y[k.yoklama_id], o = r[k.ogrenci_id];
      if (!x || !o || (k.durum !== 'var' && k.durum !== 'gec')) return;
      o.geldi++; if (x.tarih > o.son) o.son = x.tarih;
    });
    ogrIds.forEach(function (id) { r[id].oran = n ? Math.round(100 * r[id].geldi / n) : 0; });
    return r;
  }

  /* Yalnız sertifikalar basılır: gövdenin sonuna konur, sayfanın kalanı baskıda gizlenir (.sert-bas, css/site.css).
     adet 1: A4 yatay, her sayfada bir; 2: A4 dikey, alt alta iki (ortadan kesilir) */
  function kagit(liste, adet) {
    var c = liste.map(svg), h = '';
    for (var i = 0; i < c.length; i += adet) h += '<div class="sert-sayfa">' + c.slice(i, i + adet).join('') + '</div>';
    return h;
  }
  function yazdir(liste, adet) {
    var eski = document.getElementById('sert-baski'); if (eski) eski.parentNode.removeChild(eski);
    var e = document.createElement('div'); e.id = 'sert-baski'; e.className = adet === 2 ? 'sert-iki' : 'sert-tek';
    e.innerHTML = kagit(liste, adet === 2 ? 2 : 1);
    document.body.appendChild(e); document.body.classList.add('sert-bas');
    window.addEventListener('afterprint', function bitti() {
      window.removeEventListener('afterprint', bitti); document.body.classList.remove('sert-bas'); if (e.parentNode) e.parentNode.removeChild(e);
    });
    var bas = function () { if (bas) { bas = null; window.print(); } }; // bir kez
    if (!liste.some(function (b) { return b.cu; })) { bas(); return; }
    var im = new Image(); // Çocuk Üniversitesi logosu inmeden basılmasın; inmezse 4 saniye sonra yine de basar
    im.onload = im.onerror = function () { setTimeout(function () { if (bas) bas(); }, 80); };
    setTimeout(function () { if (bas) bas(); }, 4000); im.src = CU_LOGO;
  }
  return { TASARIM: TASARIM, soz: soz, SOZLER: SOZLER, adYaz: adYaz, svg: svg, hak: hak, kagit: kagit, yazdir: yazdir, cumle: cumle };
})();
