/* Ders Atölyesi · Tamamlama belgeleri (6.89): 4 oturumluk, konu ve ders belgesinin çizimi, kimin alacağı, yazdırma.
   Ekranı js/sinif.js çizer (Sınıflarım › Belgeler). Belge tek SVG'dir: ekrandaki önizleme ile kâğıda basılan aynıdır.
   Belgede ve ekranda "sertifika" sözü ve Ders Atölyesi logosu geçmez (Fettah'ın isteği); addaki sert/sertifika yalnız kodun içindedir.
   Hak saklanmaz; yoklamadan her seferinde yeniden hesaplanır. */
var daSertifika = (function () {
  var EN = 1123, BOY = 794; // A4 yatay, 96 nokta; A5 yatayın oranı da aynıdır (sayfada iki belge)
  var DUZ = 'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, Helvetica Neue, Arial, sans-serif', TIRNAKLI = 'Cambria, Georgia, Caladea, Times New Roman, serif';
  var LACI = '#0f2a47', MAVI = '#0b4f8c', GOK = '#00aeef', KIR = '#ef4849', SARI = '#f2a541', ACIK = '#e6eff8', BEYAZ = '#ffffff';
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

  /* b.konular: 4 oturumluk belgenin konuları; b.konu: konu belgesi; ikisi de boşsa ders belgesi */
  function turAdi(b) { return b.konular ? '4 oturumluk tamamlama belgesi' : b.konu ? 'Konu tamamlama belgesi' : 'Ders tamamlama belgesi'; }
  function cumle(b) {
    return (b.konular ? 'Bu dersin 4 oturumunu' : b.konu ? '“' + b.konu + '” konusunu' : 'Bu dersi') + ' tamamladığı için bu belgeyi almıştır.';
  }
  /* Kurum adı: Çocuk Üniversitesi derslerinde hep aynı yazılır; "BilgiEvi" gibi bitişik kayıt düzgün çıkar */
  function kurumYaz(ad, cu) { return cu ? 'Çocuk Üniversitesi' : String(ad || '').trim().replace(/b[iİ]lg[iİ]\s*ev[iİ]/i, 'Bilgi Evi'); }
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
  /* Listede adlar çoğunlukla BÜYÜK harfle kayıtlı: belgede "DEFNE ÖRNEK" yerine "Defne Örnek" yazar. Kayıt değişmez; karışık yazılmış ada dokunulmaz */
  function adYaz(ad) {
    ad = String(ad || '').trim().replace(/\s+/g, ' ');
    if (ad !== ad.toLocaleUpperCase('tr') && ad !== ad.toLocaleLowerCase('tr')) return ad;
    return ad.toLocaleLowerCase('tr').replace(/(^|[\s'’-])(\S)/g, function (_, o, h) { return o + h.toLocaleUpperCase('tr'); });
  }
  var CU_LOGO = 'assets/cocuk-universitesi.png'; // 208x240

  /* ---- Çizim parçaları */
  function baykus(x, y, w) { return '<image href="' + CU_LOGO + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.round(w * 240 / 208) + '"/>'; }
  /* Kurumun logosu ve adı yan yana; orta: x ortası, değilse sol kenar. Bilgi Evi'nde yalnız ad */
  function marka(b, x, y, w, boy, renk, orta) {
    var g = en(b.kurum || '', boy, true), lw = b.cu ? w + boy * 0.5 : 0, h = Math.round(w * 240 / 208);
    var sol = orta ? x - (lw + g) / 2 : x;
    return (b.cu ? baykus(+sol.toFixed(1), y, w) : '') + (b.kurum ? yazi((sol + lw).toFixed(1), Math.round(y + h / 2 + boy * 0.35), boy, b.kurum, ' font-weight="700" fill="' + renk + '"') : '');
  }
  function yildiz(x, y, o, renk) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + o + ')" d="M0-50L14.700-20.200L47.600-15.500L23.800 7.700L29.400 40.500L0 25L-29.400 40.500L-23.800 7.700L-47.600-15.500L-14.700-20.200Z" fill="' + renk + '"/>'; }
  /* 4 oturumluk belgede işlenen konular: cümlenin altında, küçük; en çok iki satıra sığar */
  function konuListe(b, x, y, sinir, ek) {
    if (!b.konular) return { h: '', n: 0 };
    var k = b.konular.slice(), t = 'İşlenen konular: ' + (k.length > 1 ? k.slice(0, -1).join(', ') + ' ve ' + k[k.length - 1] : k[0] || ''), boy = 20, l = satirlar(t, boy, sinir);
    while (l.length > 2 && boy > 15) l = satirlar(t, --boy, sinir);
    for (var dar = sinir - 30, d; ek && dar > sinir * 0.5 && (d = satirlar(t, boy, dar)).length === l.length; dar -= 30) l = d; // ortalı yazıda satırlar birbirine yakın uzunlukta
    return { h: blok(l, x, y, boy + 7, boy, (ek || '') + ' fill="#475569"'), n: l.length * (boy + 7) };
  }
  /* Ders adı sola dayalı başlıkta: tek satıra iri sığmıyorsa iki satır */
  function dersBaslik(ad, maks, sinir) {
    var boy = sigdir(ad, maks, 20, sinir); if (boy >= maks * 0.72) return { l: [ad], boy: boy };
    for (boy = Math.round(maks * 0.72); boy > 30; boy -= 2) { var l = [], t = ''; ad.split(' ').forEach(function (k) { if (t && en(t + ' ' + k, boy, true) > sinir) { l.push(t); t = k; } else t = t ? t + ' ' + k : k; }); l.push(t); if (l.length < 3) break; }
    return { l: l, boy: boy };
  }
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
    var t = dersBaslik(b.ders, 76, 745), ty = t.l.length > 1 ? 204 : 232, tb = ty + (t.l.length - 1) * (t.boy + 6), ab = Math.min(sigdir(b.ad, 58, 28, 740), t.boy), ay = Math.max(tb + 126, 374);
    var l = satirlar(cumle(b), 24, 700), k = konuListe(b, 72, ay + 62 + l.length * 34, 740), sy = ay + 62 + (l.length - 1) * 34 + (k.n ? k.n + 54 : 54);
    return serit + (b.cu ? baykus(X + S + 20, Y + 8, 126) : yildiz(X + 2 * S, Y + S, 1.3, SARI)) +
      marka(b, 70, 62, 62, 30, LACI) +
      blok(t.l, 68, ty, t.boy + 6, t.boy, ' font-weight="800" letter-spacing="-1.5" fill="' + LACI + '"') +
      yazi(72, tb + 44, 26, turAdi(b), ' font-weight="600" fill="#475569"') +
      yazi(70, ay, ab, b.ad, ' font-weight="700" fill="' + MAVI + '"') + blok(l, 72, ay + 62, 34, 24) + k.h +
      blok(satirlar(b.soz, 24, 690).slice(0, 2), 72, sy, 32, 24, ' font-weight="600" fill="#c2332f"') + imza(b, [[72, 292], [432, 732]], 690);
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
    h += '<path d="M321 296H541M581 296H801" stroke="' + SARI + '" stroke-width="2"/><path d="M561 288l8 8l-8 8l-8-8Z" fill="' + SARI + '"/>';
    for (var i = 0; i < 4; i++) h += '<path d="' + halka(561, 642, 48, 14, i * Math.PI / 2) + '" fill="none" stroke="' + (i % 2 ? SARI : MAVI) + '" stroke-width="1.2"/>';
    return h + '<circle cx="561" cy="642" r="35" fill="' + LACI + '"/>' + yildiz(561, 643, 0.46, SARI);
  }
  function klasik(b) {
    cerceve = cerceve || klasikCerceve();
    var O = ' text-anchor="middle"', db = sigdir(b.ders, 62, 30, 860), l = satirlar(cumle(b), 24, 830), k = konuListe(b, 561, 420 + l.length * 34, 800, O), sy = 420 + (l.length - 1) * 34 + (k.n ? k.n + 56 : 52);
    return cerceve + marka(b, 561, 102, 64, 30, LACI, true) +
      yazi(561, 226, db, b.ders, O + ' font-weight="700" fill="' + LACI + '"') + yazi(561, 268, 26, turAdi(b), O + ' font-style="italic" fill="#475569"') +
      yazi(561, 362, Math.min(sigdir(b.ad, 58, 32, 860), db), b.ad, O + ' font-style="italic" font-weight="700" fill="' + MAVI + '"') + blok(l, 561, 420, 34, 24, O) + k.h +
      blok(satirlar(b.soz, 23, 860).slice(0, 2), 561, sy, 30, 23, O + ' font-style="italic" fill="' + MAVI + '"') + imza(b, [[150, 400], [722, 972]], 640, true);
  }

  /* 3. Lacivert: üstte lacivert kemer, ortasında logo */
  function lacivert(b) {
    var O = ' text-anchor="middle"', db = sigdir(b.ders, 64, 32, 960), l = satirlar(cumle(b), 24, 840), k = konuListe(b, 561, 494 + l.length * 34, 820, O), sy = 494 + (l.length - 1) * 34 + (k.n ? k.n + 56 : 54), c = '';
    for (var i = 0; i < 9; i++) c += 'M28 ' + (60 + i * 22) + 'Q561 ' + (180 + i * 22) + ' 1095 ' + (60 + i * 22);
    return '<path d="M28 28H1095V236Q561 356 28 236Z" fill="' + LACI + '"/><path d="M28 236Q561 356 1095 236V252Q561 372 28 252Z" fill="' + SARI + '"/><path d="' + c + '" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>' +
      '<path d="M28 236V766H1095V236" fill="none" stroke="' + LACI + '" stroke-width="2"/>' +       yazi(561, 78, 28, b.kurum || '', O + ' font-weight="600" fill="#fff"') + yazi(561, 148, db, b.ders, O + ' font-weight="800" letter-spacing="-1" fill="#fff"') +
      yazi(561, 190, 26, turAdi(b), O + ' font-weight="600" fill="#ffd9a0"') +
      '<circle cx="561" cy="300" r="74" fill="#fff" stroke="' + SARI + '" stroke-width="5"/>' + (b.cu ? baykus(512, 243, 98) : yildiz(561, 303, 0.95, SARI)) +
      yazi(561, 436, Math.min(sigdir(b.ad, 54, 30, 930), db), b.ad, O + ' font-weight="700" fill="' + MAVI + '"') + blok(l, 561, 494, 34, 24, O) + k.h +
      blok(satirlar(b.soz, 23, 880).slice(0, 2), 561, sy, 30, 23, O + ' font-weight="600" fill="#c2332f"') + imza(b, [[98, 348], [775, 1025]], 686);
  }

  /* ---- Ortalı temalar: aynı yazı düzeni, çevresi değişir. Köşeler ve alt orta süse ayrılmıştır; yazı 130-993 arasında kalır.
     o: {y: aşağı kayma, imza: alt çizginin yeri, baslik, ad, soz: renkler} */
  function ortali(b, o) {
    var O = ' text-anchor="middle"', y = o.y || 0, db = sigdir(b.ders, 64, 30, o.en || 850), l = satirlar(cumle(b), 24, 780), k = konuListe(b, 561, 394 + y + l.length * 34, 790, O), sy = 394 + y + (l.length - 1) * 34 + (k.n ? k.n + 58 : 54);
    return marka(b, 561, 62 + y, 60, 29, o.baslik || LACI, true) +
      yazi(561, 200 + y, db, b.ders, O + ' font-weight="800" letter-spacing="-1" fill="' + (o.baslik || LACI) + '"') +
      yazi(561, 241 + y, 25, turAdi(b), O + ' font-weight="600" fill="#475569"') +
      yazi(561, 332 + y, Math.min(sigdir(b.ad, 56, 30, 800), db), b.ad, O + ' font-weight="700" fill="' + (o.ad || MAVI) + '"') + blok(l, 561, 394 + y, 34, 24, O) + k.h +
      blok(satirlar(b.soz, 23, 820).slice(0, 2), 561, sy, 30, 23, O + ' font-weight="600" fill="' + (o.soz || '#c2332f') + '"') + imza(b, o.cizgi || [[170, 410], [712, 952]], o.imza || 646, true);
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
      return '<path d="M28 28H1095V766H28Z" fill="#fff"/>' + isin + '<path d="M975 28A120 120 0 0 0 1095 148V28Z" fill="#ffb92e"/>' + bulut(64, 84, 1.15) + bulut(286, 66, 0.6) + bulut(972, 262, 0.6) +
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
        var sol = i % 2, y = 104 + r() * 460, g = y < 170 ? 210 : 62, x = sol ? 60 + r() * g : 1063 - r() * g, c = R[i % 5], a = (r() * 180).toFixed(0), t = i % 3;
        return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') rotate(' + a + ')">' + (t === 0 ? '<circle r="5" fill="' + c + '"/>' : t === 1 ? '<rect x="-8" y="-3.5" width="16" height="7" rx="1.5" fill="' + c + '"/>' : '<path d="M-9 0Q-4.500 -8 0 0T9 0" fill="none" stroke="' + c + '" stroke-width="3.500" stroke-linecap="round"/>') + '</g>';
      });
      var d = ''; for (i = 0; i < 40; i++) { var q = i % 2 ? 42 : 50, w = i * Math.PI / 20; d += (i ? 'L' : 'M') + (561 + q * Math.cos(w)).toFixed(1) + ' ' + (640 + q * Math.sin(w)).toFixed(1); }
      return h + '<path d="M536 672L520 738L542 726L556 744L566 684ZM586 672L602 738L580 726L566 744L556 684Z" fill="' + KIR + '"/><path d="' + d + 'Z" fill="' + SARI + '"/><circle cx="561" cy="640" r="34" fill="#fff"/><path d="M561 616l7.300 15.600 17 2-12.600 11.700 3.300 16.900-15-8.400-15 8.400 3.300-16.900-12.600-11.700 17-2Z" fill="' + SARI + '"/>';
    }) + ortali(b, { y: 36, baslik: LACI, ad: '#7a3fc4' });
  }

  /* 8. Sade: az mürekkep */
  function sade(b) {
    return '<rect x="37" y="37" width="1049" height="720" fill="none" stroke="' + MAVI + '" stroke-width="3"/><rect x="47" y="47" width="1029" height="700" fill="none" stroke="' + SARI + '" stroke-width="1.500"/>' +
      '<rect x="525" y="' + 284 + '" width="72" height="5" fill="' + SARI + '"/>' + ortali(b, { y: 22, soz: MAVI });
  }

  var TASARIM = { renkli: ['Renkli', renkli, DUZ], kutlama: ['Kutlama', kutlama, DUZ], uzay: ['Uzay', uzay, DUZ], doga: ['Doğa', doga, DUZ], robot: ['Robot', robot, DUZ],
    klasik: ['Klasik', klasik, TIRNAKLI], lacivert: ['Lacivert', lacivert, DUZ], sade: ['Sade', sade, DUZ] };
  /* b: {ad, ders, kurum, konular: [4 konu] ya da konu (ikisi de boşsa ders belgesi), tarih: 'gg.aa.yyyy', ogretmen, soz, cu: Çocuk Üniversitesi dersi mi, tasarim: TASARIM anahtarı} */
  function svg(b) {
    var t = TASARIM[b.tasarim] || TASARIM.renkli;
    aile = t[2];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + EN + ' ' + BOY + '" role="img" aria-label="' + hx(b.ad + ', ' + b.ders + ': ' + cumle(b)) + '" font-family="' + aile + '" fill="#0f1b2d">' +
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

  /* Yoklaması alınmış konular ilk işlendiği güne göre dörder dörder: [{ids: [oturum_id x4], tarih: dördüncünün günü}], son grup eksik olabilir.
     nolar: dersin oturumları {oturum_id: no}. Aynı kural veritabanında da var (102, sertifikalar) */
  function dortlu(yoklamalar, nolar) {
    var ilk = {}, l = [], g = [];
    yoklamalar.forEach(function (y) { var o = y.oturum_id; if (!o || nolar[o] === undefined) return; if (!ilk[o]) { ilk[o] = y.tarih; l.push(o); } else if (y.tarih < ilk[o]) ilk[o] = y.tarih; });
    l.sort(function (a, b) { return ilk[a] < ilk[b] ? -1 : ilk[a] > ilk[b] ? 1 : nolar[a] - nolar[b]; });
    for (var i = 0; i < l.length; i += 4) { var d = l.slice(i, i + 4); g.push({ ids: d, tarih: ilk[d[d.length - 1]] }); }
    return g;
  }
  /* Dört oturumun kaçına geldi: {ogrenci_id: kaç konu}. Konu iki kez işlendiyse birine gelmek yeter */
  function dortHak(ids, yoklamalar, kayitlar, ogrIds) {
    var y = {}, r = {}, g = {}; yoklamalar.forEach(function (x) { if (ids.indexOf(x.oturum_id) >= 0) y[x.id] = x.oturum_id; });
    ogrIds.forEach(function (id) { r[id] = 0; });
    kayitlar.forEach(function (k) { var o = y[k.yoklama_id], a = k.ogrenci_id + o; if (o && r[k.ogrenci_id] !== undefined && !g[a] && (k.durum === 'var' || k.durum === 'gec')) { g[a] = 1; r[k.ogrenci_id]++; } });
    return r;
  }
  /* Yalnız belgeler basılır: gövdenin sonuna konur, sayfanın kalanı baskıda gizlenir (.sert-bas, css/site.css).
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
  return { TASARIM: TASARIM, soz: soz, SOZLER: SOZLER, adYaz: adYaz, svg: svg, hak: hak, dortlu: dortlu, dortHak: dortHak, kurumYaz: kurumYaz, turAdi: turAdi, kagit: kagit, yazdir: yazdir, cumle: cumle };
})();
