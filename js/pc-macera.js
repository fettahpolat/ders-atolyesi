/* Ders Atölyesi · PolatCraft özellikleri (docs/MIMARI.md 6.58.2, 6.58.4; SQL 69, 73)
   PCKural: sayfadan bağımsız kurallar (tarifler, kırma süresi, düşen eşya, düzenek hesabı, hava, köylü alışverişi). Node'da denenir: scripts/polatcraft-kural.js
   PCMacera(A): çanta ve eşya yapma, tarla, hayvan, taşıt, düzenek, balık, havai fişek, köylü, başarı. Can, yaratık, kırma ve toplama: js/pc-yasam.js.
   Bloklar varsayılan olarak sınırlıdır (X.acik): toplanır, yapılır, konunca eksilir. Görev sırasında ve "sınırsız" seçilince X.acik kapanır.
   Taşıt, evcil hayvan, vuruş ve yaratıklar yolun ilk örneğine eklenen sayılarla gider. Sınıfta çanta sunucuda da durur (SQL 74). */
var PCKural = (function () {
  'use strict';
  var D = typeof PC !== 'undefined' ? PC : require('./pc-dunya.js'), B = D.B, T = D.T, ES = D.ES;
  function es(b) { return T[b] === 11 ? B[b].es : ''; }
  function ekinMi(b) { return b >= 213 && b <= 221; }
  /* Bloğun çantadaki karşılığı: açık kapı → kapı, büyümüş ekin → tohum */
  function ana(b) { if (T[b] === 11) return B[b].ana; if (T[b] === 9 || T[b] === 10) return ES.kapi_t; if (ekinMi(b)) return 213 + Math.floor((b - 213) / 3) * 3; return { 233: 232, 235: 234, 236: 237 }[b] || b; }

  /* ---------- Kırma süresi (saniye) ve düşen eşya. Doğru alet: taşa kazma, ağaca balta, toprağa kürek */
  function sure(b, alet) {
    var k = B[b] ? B[b].kod : '', t = T[b]; if (t === 5 || t === 7 || !b) return 0; if (t === 2) return k === 'cam' ? 0.45 : 0.3;
    if (/^(toprak|cimen|karli|kum|kar|aytozu|bulut|cakil|tarla)$/.test(k)) return alet === 331 ? 0.2 : 0.75;
    if (t === 11 && !/basamak/.test(B[b].es)) return alet === 313 ? 0.45 : 0.9;
    if (/govde|palmiye|tahta|bas_t|kitaplik|kapi|is_masasi|fisek|saman/.test(k)) return alet === 313 ? 0.55 : 1.9; if (/^r_/.test(k)) return alet === 301 || alet === 332 ? 0.4 : 1.1;
    var n = /metal|lamba|ve_|degil|asansor/.test(k) ? 4 : 3; return alet === 332 ? n * 0.2 : alet === 301 ? n * 0.32 : n;
  }
  /* Aletin ömrü: kaç kullanımda eskir */
  var DAYAN = { 301: 120, 332: 320, 313: 120, 331: 120, 311: 60, 312: 90, 314: 40, 302: 80, 330: 60, 334: 90, 335: 60, 336: 80, 341: 120 };
  /* Vuruş gücü (yarım kalp): [yaratığa, itme]. Arkadaşa hep yarım kalptir */
  var VURUS = { 334: [7, 5], 313: [4, 4], 332: [4, 4], 301: [3, 4], 331: [3, 4], 330: [2, 10] };
  function dusen(b, r) { // r: 0-1 rastgele; dönen [[eşya, adet], …]
    if (!b || b === 255 || b === 1 || b === 41 || b === 10) return [];
    if (b === 215) return [[320, 2], [213, 1 + (r > 0.6 ? 1 : 0)]]; if (b === 218) return [[321, 2], [216, 1]]; if (b === 221) return [[322, 2], [219, 1]];
    if (b === 12 || b === 13 || b === 14) return r < 0.14 ? [[222, 1]] : r < 0.24 ? [[329, 1]] : r < 0.6 ? [[b, 1]] : [];
    if (b === 35) return r < 0.34 ? [[213, 1]] : r < 0.5 ? [[216, 1]] : r < 0.66 ? [[219, 1]] : [];
    if (b === 2 || b === 24) return r < 0.13 ? [[b, 1], [327, 1]] : r < 0.22 ? [[b, 1], [328, 1]] : [[b, 1]];
    if (b === 4 || b === 8 || b === 212) return [[3, 1]]; if (b === 11 && r < 0) return []; return [[ana(b), 1]];
  }
  function dusme(u, g) { return u * g > 3.4 ? Math.floor(u * g - 2.4) : 0; } // u blok yüksekten düşünce giden yarım kalp
  var DOYUR = { 200: 60, 201: 50, 202: 50, 203: 40, 204: 35, 321: 15, 322: 15, 324: 25, 326: 25, 329: 15 };

  /* ---------- Tarifler: [çıkan, adet, [[giren, adet], …], yer]; yer: '' elde, 'masa' çalışma masası, 'ocak' ocak ya da kamp ateşi yanında */
  var TARIF = [
    [16, 4, [[11, 1]], ''], [16, 4, [[15, 1]], ''], [249, 1, [[16, 4]], ''], [138, 4, [[16, 1], [327, 1]], ''], [315, 2, [[320, 1]], ''], [113, 4, [[16, 4]], ''], [6, 2, [[5, 4]], ''], [248, 1, [[11, 2], [327, 1]], ''], [63, 1, [[320, 4]], ''], [48, 4, [[3, 4], [36, 1]], ''], [50, 4, [[3, 4], [37, 1]], ''], [54, 4, [[3, 4], [38, 1]], ''], [58, 4, [[3, 4], [325, 1]], ''],
    [301, 1, [[16, 2], [2, 3]], 'masa'], [313, 1, [[16, 2], [2, 2]], 'masa'], [311, 1, [[16, 2], [2, 1]], 'masa'], [312, 1, [[328, 2]], 'masa'], [314, 1, [[16, 2], [325, 1]], 'masa'], [302, 1, [[16, 1], [325, 1]], 'masa'], [303, 1, [[328, 1], [19, 2]], 'masa'],
    [77, 1, [[16, 4]], 'masa'], [109, 1, [[16, 6]], 'masa'], [125, 4, [[16, 3]], 'masa'], [126, 1, [[16, 3]], 'masa'], [134, 4, [[16, 2]], 'masa'], [66, 4, [[16, 2]], 'masa'], [143, 1, [[16, 4]], 'masa'], [144, 1, [[16, 3]], 'masa'], [148, 1, [[16, 3], [325, 2]], 'masa'], [164, 1, [[16, 3], [325, 3]], 'masa'], [62, 1, [[16, 4], [320, 2]], 'masa'], [240, 1, [[16, 2], [325, 1]], 'masa'], [244, 1, [[16, 2], [36, 1]], 'masa'],
    [18, 4, [[2, 4]], 'masa'], [117, 4, [[18, 4]], 'masa'], [172, 1, [[2, 6], [328, 1]], 'masa'], [20, 1, [[138, 1], [328, 1]], 'masa'], [206, 1, [[138, 1], [325, 1]], 'masa'], [188, 1, [[328, 4]], 'masa'], [192, 1, [[328, 2], [19, 2]], 'masa'],
    [316, 1, [[16, 5]], 'masa'], [223, 8, [[328, 1], [16, 1]], 'masa'], [317, 1, [[328, 3]], 'masa'], [318, 1, [[16, 3], [325, 3]], 'masa'], [319, 4, [[327, 2], [21, 1]], 'masa'],
    [224, 8, [[328, 1], [21, 1]], 'masa'], [226, 1, [[16, 1], [2, 1]], 'masa'], [228, 1, [[2, 2]], 'masa'], [230, 1, [[2, 2], [328, 1]], 'masa'], [232, 1, [[19, 1], [138, 1]], 'masa'], [234, 1, [[2, 2], [224, 2]], 'masa'], [237, 1, [[2, 2], [224, 2]], 'masa'], [238, 1, [[16, 4], [319, 1]], 'masa'], [239, 1, [[328, 3], [23, 1]], 'masa'],
    [19, 2, [[5, 2]], 'ocak'], [17, 4, [[3, 4]], 'ocak'], [204, 1, [[320, 2]], 'ocak'], [202, 1, [[321, 1], [322, 1]], 'ocak'], [200, 1, [[320, 2], [322, 1], [324, 1]], 'ocak'], [201, 1, [[320, 2], [323, 1], [324, 1]], 'ocak'],
    [331, 1, [[16, 2], [2, 1]], 'masa'], [332, 1, [[16, 2], [328, 3]], 'masa'], [334, 1, [[16, 1], [21, 1]], 'masa'], [334, 1, [[16, 1], [22, 1]], 'masa'], [334, 1, [[16, 1], [23, 1]], 'masa'], [335, 1, [[328, 3]], 'masa'], [336, 1, [[328, 5]], 'masa'], [330, 1, [[325, 2]], ''], [333, 2, [[325, 1]], ''],
    [325, 1, [[338, 4]], ''], [31, 2, [[339, 3]], 'masa'], [340, 4, [[7, 1]], ''], [340, 4, [[8, 1]], ''], [29, 2, [[328, 1]], 'ocak'], [32, 4, [[328, 1], [20, 1]], 'masa'], [33, 2, [[16, 2], [328, 1]], 'masa'], [65, 1, [[21, 1], [22, 1], [23, 1]], 'masa'], [30, 4, [[2, 2], [17, 1]], 'masa'], [74, 4, [[17, 4]], 'ocak'], [75, 4, [[18, 4]], 'ocak'], [54, 4, [[3, 4], [21, 1]], ''], [57, 4, [[3, 4], [13, 1]], ''], [52, 4, [[3, 4], [12, 1]], ''],
    [67, 4, [[18, 2]], 'masa'], [68, 4, [[17, 2]], 'masa'], [69, 4, [[6, 2]], 'masa'], [76, 4, [[74, 2]], 'masa'], [121, 4, [[17, 4]], 'masa'], [93, 1, [[16, 4], [38, 1]], 'masa'], [156, 1, [[328, 2], [19, 1]], 'masa'], [160, 1, [[3, 2], [36, 1]], ''], [161, 2, [[325, 1], [36, 1]], ''], [162, 2, [[325, 1], [38, 1]], ''], [163, 2, [[325, 1], [35, 1]], ''], [168, 1, [[16, 3], [325, 2], [38, 1]], 'masa'],
    [180, 1, [[16, 3], [18, 1]], 'masa'], [184, 1, [[18, 2], [328, 1]], 'masa'], [207, 1, [[16, 4]], 'masa'], [205, 1, [[328, 2]], 'masa'], [211, 1, [[328, 2]], 'masa'], [203, 1, [[329, 3]], ''], [308, 1, [[16, 1], [320, 2]], 'masa'], [309, 1, [[325, 2], [320, 1]], 'masa'], [307, 1, [[328, 1]], 'masa'], [310, 1, [[328, 2], [305, 1]], 'masa']
  ];
  /* Macera yolu: sıradaki hedef. [elde edilmesi gereken eşyalardan biri, ne yapılacağı] */
  var HEDEF = [[[11, 15], 'Bir ağacın gövdesine basılı tut, gövde topla.'], [[16], 'Çantayı aç, Eşya yap bölümünde tahta yap.'], [[249], 'Tahtadan çalışma masası yap ve yere koy.'], [[2], 'Tepeyi kaz, taş topla.'], [[301], 'Çalışma masasının yanında kazma yap.'], [[327], 'Taş kırmaya devam et, kömür çıksın.'], [[138], 'Tahta ve kömürden meşale yap.'], [[328], 'Taş kır, demir bul.'], [[213, 216, 219], 'Uzun otları kır, tohum bul.'], [[311], 'Çapa yap. Toprağa sağ tıkla, tarla olsun.'],
    [[312], 'Demirden sulama kabı yap, tohumu ek ve sula.'], [[320, 321, 322], 'Büyüyen ekini topla.'], [[325], 'Bir koyuna sağ tıkla, yün al.'], [[314], 'Olta yap, suya sağ tıkla.'], [[326], 'Bir balık tut.'], [[172, 248], 'Ocak ya da kamp ateşi yap.'], [[200, 201, 202, 204], 'Ateşin yanında yemek pişir.'], [[223], 'Demir ve tahtadan ray yap, yere döşe.'], [[317], 'Vagon yap, raya sağ tıkla ve bin.'], [[224], 'Demir ve mavi kristalden kablo yap.'], [[334], 'Tahta ve kristalden ışık değneği yap; gece yaratıkları ondan kaçar.'], [[335, 336], 'Demirden kask ya da yelek yap ve giy.'], [[332], 'Demir kazma yap.']];

  /* ---------- Yay, güç masası ve iksirler (SQL 78). yer 'kazan': iksir kazanı yanında */
  TARIF.push([341, 1, [[16, 3], [338, 2]], 'masa'], [341, 1, [[16, 3], [325, 2]], 'masa'], [342, 6, [[16, 1], [2, 1]], ''], [343, 3, [[19, 2]], 'masa'], [251, 1, [[328, 4]], 'masa'], [250, 1, [[18, 4], [21, 1], [22, 1], [23, 1]], 'masa'],
    [345, 1, [[344, 1], [329, 1], [36, 1]], 'kazan'], [345, 1, [[344, 1], [322, 1], [36, 1]], 'kazan'], [346, 1, [[344, 1], [321, 1], [37, 1]], 'kazan'], [347, 1, [[344, 1], [339, 1], [23, 1]], 'kazan'], [348, 1, [[344, 1], [39, 1], [38, 1]], 'kazan'], [348, 1, [[344, 1], [327, 1], [21, 1]], 'kazan'],
    [349, 1, [[344, 1], [326, 1]], 'kazan'], [350, 1, [[344, 1], [328, 1], [320, 1]], 'kazan'], [351, 1, [[344, 1], [323, 1]], 'kazan'], [352, 1, [[344, 1], [338, 1], [22, 1]], 'kazan']);
  HEDEF.push([[341], 'Tahta ve ipten yay yap. İpi dev örümcek düşürür, yün de olur.'], [[342], 'Tahta ve taştan ok yap.'], [[250], 'Kesme taş ve üç renk kristalden güç masası yap.'], [[251], 'Demirden iksir kazanı yap.'], [[345, 346, 347, 348, 349, 350, 351, 352], 'Camdan şişe yap, suya daldır, kazanın yanında iksir yap.']);
  /* İksir: [etki, saniye, renk]. Şifa hemen iyileştirir */
  var IKSIR = { 345: ['sifa', 0, '#ef4f77'], 346: ['hiz', 60, '#34c3e8'], 347: ['zipla', 90, '#69c94c'], 348: ['gece', 180, '#3d4fb8'], 349: ['nefes', 120, '#1f8fb0'], 350: ['guc', 60, '#ee7d2c'], 351: ['tuy', 90, '#8a6cc0'], 352: ['gizli', 60, '#7f8a99'] };
  /* Seviye: deneyim yalnız artar. Her seviye bir güç puanı verir, puan güç masasında harcanır; seviye düşmez */
  function seviye(xp) { return Math.max(0, Math.floor(Math.sqrt(4 + Math.max(0, xp) / 2) - 2 + 1e-9)); }
  function xpGerek(n) { return 2 * n * (n + 4); } // n. seviye için toplam deneyim: 10, 24, 42, 64, 90, …
  var GUC = { hiz: ['Hızlı', 'Her derece işini daha çabuk yapar.', 21], bol: ['Bereketli', 'Bazen iki tane düşürür.', 23], sag: ['Sağlam', 'Daha geç eskir.', 22], kes: ['Keskin', 'Yaratığı daha çabuk kovar.', 21], kor: ['Koruyan', 'Canın daha az yanar.', 22], cek: ['Şanslı', 'Balık daha çabuk gelir.', 23] },
    GUCLU = { 301: ['hiz', 'bol', 'sag'], 332: ['hiz', 'bol', 'sag'], 313: ['hiz', 'kes', 'sag'], 331: ['hiz', 'sag'], 311: ['sag'], 312: ['sag'], 314: ['cek', 'sag'], 334: ['kes', 'sag'], 341: ['kes', 'hiz', 'sag'], 335: ['kor', 'sag'], 336: ['kor', 'sag'] };

  /* ---------- Köylüler: verdiği, istediği. Para 305 */
  var KOYLU = [
    { ad: 'Bahçıvan', gor: [2, 1, 7, 6], selam: 'Toprağı seven burada hoş karşılanır.', al: [[305, 1, 320, 4], [305, 1, 321, 5], [305, 1, 322, 5]], ver: [[312, 1, 305, 3], [222, 2, 305, 1], [213, 3, 305, 1]] },
    { ad: 'Balıkçı', gor: [6, 2, 3, 4], selam: 'Şamandıra batınca acele et, balık beklemez.', al: [[305, 1, 326, 2]], ver: [[314, 1, 305, 2], [316, 1, 305, 3], [10, 4, 305, 1]] },
    { ad: 'Marangoz', gor: [3, 0, 3, 3], selam: 'İyi bir ev kapısından belli olur.', al: [[305, 1, 11, 6], [305, 1, 15, 6]], ver: [[313, 1, 305, 2], [109, 1, 305, 2], [240, 1, 305, 2]] },
    { ad: 'Demirci', gor: [8, 3, 1, 0], selam: 'Taşın içinde demir saklanır, sabırla ara.', al: [[305, 2, 328, 2], [305, 1, 327, 4]], ver: [[301, 1, 305, 3], [317, 1, 305, 5], [223, 8, 305, 2]] },
    { ad: 'Aşçı', gor: [9, 1, 4, 7], selam: 'Ocağın başında herkese yer var.', al: [[305, 1, 323, 3], [305, 1, 324, 3]], ver: [[200, 1, 305, 2], [204, 2, 305, 1], [201, 1, 305, 3]] },
    { ad: 'Mucit', gor: [4, 4, 6, 1], selam: 'VE bloğu ancak bütün girişler açıksa çalışır.', al: [[305, 2, 21, 2], [305, 2, 22, 2], [305, 2, 23, 2]], ver: [[224, 8, 305, 2], [234, 1, 305, 2], [318, 1, 305, 5], [319, 3, 305, 2]] },
    // buradan sonrası yalnız Çarşı Kasabası'nda; köylerdeki köylüler ilk altıdan seçilir (KOY), sıra değişmez
    { ad: 'Boyacı', gor: [5, 3, 5, 5], selam: 'Rengi seç, evin güzelleşsin.', al: [[305, 1, 36, 4], [305, 1, 37, 4], [305, 1, 38, 4]], ver: [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61].map(function (b) { return [b, 8, 305, 1]; }).concat([[302, 1, 305, 2], [304, 1, 305, 3]]) },
    { ad: 'Şifacı', gor: [9, 0, 2, 6], selam: 'Yaran varsa otur, bir bandım hep vardır.', al: [[305, 1, 339, 2], [305, 1, 337, 3], [305, 1, 338, 3]], ver: [[333, 2, 305, 1], [202, 1, 305, 2], [203, 1, 305, 2], [330, 1, 305, 3], [343, 3, 305, 1], [345, 1, 305, 4]] }], KOY = 6;

  /* ---------- Başarılar. Yalnız kendin görürsün; sıralama yoktur */
  var BASARI = [['ilk', 'İlk adım', '10 blok koy.'], ['mimar', 'Mimar', '500 blok koy.'], ['ciftci', 'Çiftçi', 'Bir ekini büyütüp topla.'], ['orman', 'Ormancı', 'Fidanı sulayıp ağaç yap.'], ['dost', 'Yeni dost', 'Bir hayvana yem ver.'], ['binici', 'Binici', 'Ata bin.'], ['kaptan', 'Kaptan', 'Kayıkla 100 blok git.'], ['makinist', 'Makinist', 'Vagonla 100 blok git.'], ['pilot', 'Pilot', 'Planörle 100 blok süzül.'], ['balikci', 'Balıkçı', 'Bir balık tut.'], ['elektrik', 'Elektrikçi', 'Kabloyla bir lamba yak.'], ['mantik', 'Mantık ustası', 'VE ya da DEĞİL bloğunu çalıştır.'],
    ['senlik', 'Şenlik', 'Havai fişek at.'], ['asansor', 'Yukarı lütfen', 'Asansörle kat değiştir.'], ['komsu', 'İyi komşu', 'Bir köylüyle konuş.'], ['gezgin', 'Gezgin', 'Beş dünyaya da git.'], ['kasif', 'Kâşif', 'Meydandan 600 blok uzaklaş.'], ['dagci', 'Dağcı', 'Yüksekliği 75 olan bir yere çık.'], ['yildiz', 'Yıldız avcısı', 'Bir yıldız taşı bul.'], ['foto', 'Fotoğrafçı', 'Bir fotoğraf çek.'], ['usta', 'Usta', 'Macerada 15 kez eşya yap.'], ['maden', 'Madenci', 'Macerada demir bul.'], ['asci', 'Aşçı', 'Macerada pizza ya da pasta yap.'], ['tuccar', 'Tüccar', 'Bir köylüyle alışveriş yap.'], ['evsahibi', 'Ev sahibi', 'Çarşı Kasabası\'nda arsa al.'], ['gece', 'Gece bekçisi', 'Bir gece yaratığını kov.'], ['cesur', 'Cesur', '25 gece yaratığı kov.'], ['zirh', 'Hazırlıklı', 'Kask ya da yelek giy.'], ['yastik', 'Yastık savaşçısı', 'Bir arkadaşına yastıkla vur.'],
    ['okcu', 'Okçu', 'Bir yaratığı okla kov.'], ['iksirci', 'İksirci', 'Bir iksir iç.'], ['guclu', 'Güç ustası', 'Güç masasında bir eşyanı güçlendir.'], ['seviye', 'Onuncu basamak', '10. seviyeye ulaş.'], ['uyku', 'İyi uykular', 'Sınıfça uyuyup sabahı getir.']];

  /* ---------- Hava: saatten ve dünyadan çıkar, bütün sınıfta aynıdır. 7 dakikalık dilimler. tur 1 yağmur, 2 kar */
  function hava(d, sn) {
    var n = Math.floor(sn / 420), r = D.rnd(n % 100000, d * 31 + 7, 777), tur = d === 0 && r < 0.24 ? 1 : d === 2 && r < 0.42 ? 2 : d === 3 && r < 0.12 ? 1 : 0; if (!tur) return { tur: 0, guc: 0 };
    var u = sn - n * 420; return { tur: tur, guc: Math.max(0, Math.min(1, u / 25, (420 - u) / 25)) };
  }

  /* ---------- Fidandan ağaç: [x,y,z,b, …]; yalnız boş yere */
  function agac(x, y, z, r, blok) {
    var n = 4 + Math.floor(r * 3), l = [], m = y + n, yap = r > 0.75 ? 13 : 12, i, a, b, c; for (i = 0; i < n; i++) l.push(x, y + i, z, 11);
    for (b = -1; b <= 2; b++) for (a = -2; a <= 2; a++) for (c = -2; c <= 2; c++) { if (a * a + b * b * 1.5 + c * c > 5.6 || (!a && !c && b < 0)) continue; if (m + b < D.BOY - 1 && !blok(x + a, m + b, z + c)) l.push(x + a, m + b, z + c, yap); }
    return l;
  }

  /* ---------- Düzenek. Kol, düğme, levha kaynaktır; kablo taşır; VE ile DEĞİL girişi yandan alır, çıkışı üstten verir; lamba, kapı, çit kapısı, ocak, televizyon çalışır.
     blok(x,y,z) → no · yer: değişen hücreler [[x,y,z], …] · parca(x,y,z) → eşyanın bütün hücreleri [[x,y,z,b], …]. Dönen: değişecek bloklar [x,y,z,b, …] */
  var YON = [[1, 0], [-1, 0], [0, 1], [0, -1]], ALTI = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]], EN_COK = 700;
  function kablo(b) { return b === 224 || b === 225; } function kaynak(b) { return b >= 226 && b <= 231; } function kapiB(b) { return b >= 234 && b <= 237; }
  function cihaz(b) { var e = es(b); return b === 232 || b === 233 || e === 'kapi' || e === 'citkapi' || e === 'ocak' || e === 'tv'; }
  function acikMi(b) { return (b & 1) === 1; }
  function devre(blok, yer, parca) {
    var h = new Map(), kuy = [], cok = false;
    function an(x, y, z) { return x + ',' + y + ',' + z; }
    function ekle(x, y, z) { var k = an(x, y, z); if (h.has(k)) return; var b = blok(x, y, z); if (!(kablo(b) || kaynak(b) || kapiB(b) || cihaz(b))) return; if (h.size >= EN_COK) { cok = true; return; } var o = { x: x, y: y, z: z, b: b, k: k }; h.set(k, o); kuy.push(o); }
    function kom(o, f) { YON.forEach(function (d) { f(o.x + d[0], o.y, o.z + d[1]); if (kablo(o.b)) { if (kablo(blok(o.x + d[0], o.y + 1, o.z + d[1])) && T[blok(o.x, o.y + 1, o.z)] !== 1) f(o.x + d[0], o.y + 1, o.z + d[1], true); if (kablo(blok(o.x + d[0], o.y - 1, o.z + d[1])) && T[blok(o.x + d[0], o.y, o.z + d[1])] !== 1) f(o.x + d[0], o.y - 1, o.z + d[1], true); } }); }
    yer.forEach(function (p) { ekle(p[0], p[1], p[2]); ALTI.forEach(function (d) { ekle(p[0] + d[0], p[1] + d[1], p[2] + d[2]); }); YON.forEach(function (d) { ekle(p[0] + d[0], p[1] + 1, p[2] + d[1]); ekle(p[0] + d[0], p[1] - 1, p[2] + d[1]); }); });
    while (kuy.length) { var o = kuy.pop(); if (cihaz(o.b)) { parca(o.x, o.y, o.z).forEach(function (p) { ekle(p[0], p[1], p[2]); }); } kom(o, ekle); ekle(o.x, o.y + 1, o.z); ekle(o.x, o.y - 1, o.z); }
    if (cok) return null; // çok büyük düzenek: dokunma
    var ag = 0, uye = []; h.forEach(function (o) { // kablo ağları
      if (!kablo(o.b) || o.ag !== undefined) return; var y = [o], l = []; o.ag = ag; while (y.length) { var c = y.pop(); l.push(c); kom(c, function (x, yy, z) { var n = h.get(an(x, yy, z)); if (n && kablo(n.b) && n.ag === undefined) { n.ag = ag; y.push(n); } }); } uye.push(l); ag++;
    });
    var kapilar = []; h.forEach(function (o) { if (kapiB(o.b)) { o.ac = acikMi(o.b); kapilar.push(o); } }); var guc = [];
    function al(x, y, z) { return h.get(an(x, y, z)); }
    function gucler() { guc = uye.map(function (l) { return l.some(function (o) { var a = al(o.x, o.y - 1, o.z); if (a && kapiB(a.b) && a.ac) return true; return YON.some(function (d) { var n = al(o.x + d[0], o.y, o.z + d[1]); return n && kaynak(n.b) && acikMi(n.b); }); }); }); }
    for (var tur = 0; tur < 24; tur++) {
      gucler(); var deg = false; kapilar.forEach(function (o) { var g = [], v; YON.forEach(function (d) { var n = al(o.x + d[0], o.y, o.z + d[1]); if (!n) return; if (kablo(n.b)) g.push(guc[n.ag]); else if (kaynak(n.b)) g.push(acikMi(n.b)); }); v = o.b < 236 ? g.length > 0 && g.every(Boolean) : !g.some(Boolean); if (v !== o.ac) { o.yeni = v; deg = true; } else o.yeni = v; });
      kapilar.forEach(function (o) { o.ac = o.yeni; }); if (!deg) break;
    }
    gucler(); var l = [], bitti = {};
    h.forEach(function (o) {
      if (kablo(o.b)) { var b = guc[o.ag] ? 225 : 224; if (b !== o.b) l.push(o.x, o.y, o.z, b); return; }
      if (kapiB(o.b)) { b = (o.b & ~1) + (o.ac ? 1 : 0); if (b !== o.b) l.push(o.x, o.y, o.z, b); return; }
      if (!cihaz(o.b) || bitti[o.k]) return; var p = o.b === 232 || o.b === 233 ? [[o.x, o.y, o.z, o.b]] : parca(o.x, o.y, o.z), bagli = false, ac = false; p.forEach(function (q) { bitti[an(q[0], q[1], q[2])] = 1; });
      p.forEach(function (q) { ALTI.forEach(function (d) { var n = al(q[0] + d[0], q[1] + d[1], q[2] + d[2]); if (!n) return; if (kablo(n.b)) { bagli = true; ac = ac || guc[n.ag]; } else if (kaynak(n.b)) { bagli = true; ac = ac || acikMi(n.b); } else if (kapiB(n.b) && d[1] === -1) { bagli = true; ac = ac || n.ac; } }); });
      if (o.b === 232 || o.b === 233) { b = ac ? 233 : 232; if (b !== o.b) l.push(o.x, o.y, o.z, b); return; }
      if (!bagli) return; p.forEach(function (q) { var su = !!(B[q[3]].h & 4); if (su !== ac) l.push(q[0], q[1], q[2], D.cevir(q[3])); });
    });
    return l;
  }
  /* Elektrik gelince ses ya da ışık veren komşular: nota taşı, fişek kutusu */
  function tetik(blok, d) { var g = {}, l = []; for (var i = 0; i < d.length; i += 4) { var b = d[i + 3]; if (!(b >= 225 && b <= 237 && (b & 1) && b !== 233)) continue; ALTI.forEach(function (k) { if (b >= 235 && k[1] !== 1) return; var x = d[i] + k[0], y = d[i + 1] + k[1], z = d[i + 2] + k[2], n = blok(x, y, z), a = x + ',' + y + ',' + z; if ((n === 33 || n === 238) && !g[a]) { g[a] = 1; l.push([x, y, z, n]); } }); } return l; }

  /* ---------- Taşıt ve evcil hayvan durumu tek sayıda: yolun ilk örneğine eklenir */
  var ARAC = ['', 'kayik', 'vagon', 'at', 'planor'], EVCIL = ['kedi', 'kopek', 'tavuk', 'koyun', 'inek', 'zipir', 'pofu', 'paytak', 'kaplum', 'isil', 'kus'];
  function durumYaz(arac, ev, r, ek) { return 4000 * (ek || 0) + Math.max(0, ARAC.indexOf(arac || '')) + 5 * (ev ? (EVCIL.indexOf(ev.tur) + 1) * 12 + (ev.r % 12) : 0) + 1000 * ((r || 0) % 4); }
  function durumOku(n) { n = Math.max(0, Math.floor(+n || 0)); var a = n % 1000, e = Math.floor(a / 5), t = Math.floor(e / 12); return { arac: ARAC[a % 5], ev: t > 0 && EVCIL[t - 1] ? { tur: EVCIL[t - 1], r: e % 12 } : null, r: Math.floor(n / 1000) % 4, egil: !!(Math.floor(n / 4000) & 1), kask: !!(Math.floor(n / 4000) & 2), yelek: !!(Math.floor(n / 4000) & 4), uyku: !!(Math.floor(n / 4000) & 8) }; } // ek: 1 eğilmiş, 2 kask, 4 yelek, 8 uyuyor (sunucu da okur: pc_sabah)
  /* Vuruş tek sayıda: sıra, kime (oyuncu numarası), hangi yaratığına (0: kendisine), güç. Yaratık: tür, sıra, oyuncuya göre yer */
  function vurYaz(sira, no, m, guc) { return ((sira * 10000 + no) * 10 + m) * 100 + guc; }
  function vurOku(n) { n = Math.max(0, Math.floor(+n || 0)); return { sira: Math.floor(n / 1e7), no: Math.floor(n / 1000) % 10000, m: Math.floor(n / 100) % 10, guc: n % 100 }; }
  function yarYaz(tur, id, dx, dy, dz) { function k(v) { return Math.max(0, Math.min(255, Math.round(v * 4) + 128)); } return (((tur * 8 + id) * 256 + k(dx)) * 256 + k(dy)) * 256 + k(dz); }
  function yarOku(n) { n = Math.max(0, Math.floor(+n || 0)); var u = Math.floor(n / 16777216); return { tur: u >> 3, id: u & 7, dx: ((n >> 16 & 255) - 128) / 4, dy: ((n >> 8 & 255) - 128) / 4, dz: ((n & 255) - 128) / 4 }; }

  return { es: es, ana: ana, ekinMi: ekinMi, sure: sure, DAYAN: DAYAN, VURUS: VURUS, dusme: dusme, KOY: KOY, vurYaz: vurYaz, vurOku: vurOku, yarYaz: yarYaz, yarOku: yarOku, dusen: dusen, DOYUR: DOYUR, TARIF: TARIF, HEDEF: HEDEF, IKSIR: IKSIR, seviye: seviye, xpGerek: xpGerek, GUC: GUC, GUCLU: GUCLU, KOYLU: KOYLU, BASARI: BASARI, hava: hava, agac: agac, devre: devre, tetik: tetik, kaynak: kaynak, cihaz: cihaz, devreli: function (b) { return kablo(b) || kaynak(b) || kapiB(b) || cihaz(b); }, durumYaz: durumYaz, durumOku: durumOku, EVCIL: EVCIL };
})();
if (typeof module === 'object' && module.exports) module.exports = PCKural;

/* A: oyunun verdikleri (js/polatcraft.js Oyun içinde kurulur) */
function PCMacera(A) {
  'use strict';
  var K = PCKural, P = A.P, M = A.M, O = A.O, tus = A.tus, tz = A.tz, haber = A.haber, nota = A.nota, hisir = A.hisir, hx = A.hx, X = { acik: false }, MC = bosMC(), anahtar = '';
  function bosMC() { return { b: null, e: {}, en: 100, c: [0, 0, 0, 0, 0, 0, 0, 0, 0], bas: {}, say: {}, t: {}, ev: null, can: 20, d: {}, z: {}, sv: 0, kit: 0, xp: 0, hp: 0, g: {} }; } // b: kişinin seçimi (1 sınırlı, 0 sınırsız); e çanta, d aletin kalan ömrü, z giyilen, sv kayıt sırası, xp deneyim, hp harcanan güç puanı, g eşyanın güçleri {eşya: {güç: derece}}
  function kom(x, y, z) { return function (a, b, c) { return M.blok(x + a, y + b, z + c); }; }
  function el() { return A.cubuk()[A.sec()]; }
  function mesafe(a) { return Math.hypot(a.x - P.x, a.z - P.z); }

  /* ---------- saklama: tek başına 'y', sınıfta sunucunun verdiği kişiye özel anahtar */
  var ss = 0; function saklaHemen() { clearTimeout(ss); ss = 0; if (anahtar) A.sakla('da_pc_mac_' + anahtar, MC); } function sakla() { MC.sv++; if (!ss) ss = setTimeout(saklaHemen, 1200); }
  X.sakla = sakla; X.saklaHemen = saklaHemen;
  X.yukle = function (an, sunucu) { // sunucudaki çanta (başka bilgisayarda oynadıysa) daha yeniyse o alınır
    if (an === anahtar) return; if (anahtar) saklaHemen(); anahtar = an; var v = A.oku('da_pc_mac_' + an) || {}; if (sunucu && typeof sunucu === 'object' && (sunucu.sv || 0) > (v.sv || 0)) v = sunucu; MC = bosMC(); Object.keys(MC).forEach(function (k) { if (v[k] !== undefined && v[k] !== null && typeof v[k] === (k === 'b' ? 'number' : typeof MC[k])) MC[k] = v[k]; }); if (v.ev && K.EVCIL.indexOf(v.ev.tur) >= 0) MC.ev = v.ev;
    if (!Array.isArray(MC.c) || MC.c.length !== 9) MC.c = bosMC().c; sonSv = MC.sv; if (!MC.kit) { MC.kit = 1; [[204, 3], [138, 4], [16, 12], [305, 5], [313, 1]].forEach(function (k) { MC.e[k[0]] = (MC.e[k[0]] || 0) + k[1]; if (MC.c.indexOf(k[0]) < 0) { var i = MC.c.indexOf(0); if (i >= 0) MC.c[i] = k[0]; } }); } X.acik = null; X.guncelle(true); };
  var sonSv = 0; X.gidecek = function () { if (MC.sv === sonSv || !anahtar) return null; sonSv = MC.sv; return MC; }; X.gitmedi = function () { sonSv = -1; };
  /* Bloklar sınırlı mı: sınıfta öğretmenin kuralı, tek başına kişinin seçimi. Öğretmen sınıfta kendisi seçer, seçmezse sınırsızdır */
  X.sinirli = function () { return O.ag.tur === 'yerel' ? MC.b !== 0 : O.ag.tur === 'ogretmen' ? MC.b === 1 : !(O.kural & 1); };
  X.guncelle = function (sessiz) { var a = X.sinirli() && !A.gorevAcik(), ilk = X.acik === null; if (a === X.acik) return; if (!ilk) { inis(); olta = null; } X.acik = a; if (a) { P.uc = false; if (O.doldur) A.doldurDegis(false); } if (a || !A.gorevAcik()) A.cubukVer(a ? MC.c : null); enerjiCiz(); if (A.kipDegisti) A.kipDegisti(); if (!sessiz) haber(a ? 'Bloklar sınırlı: kendin toplayıp yapacaksın. ' + (hedef() || '') : A.gorevAcik() ? '' : 'Bütün bloklar elinin altında.', 5); };
  X.bicim = function (a) { MC.b = a ? 1 : 0; sakla(); X.guncelle(); saklaHemen(); };

  /* ---------- başarılar */
  function basari(k) { if (MC.bas[k]) return; MC.bas[k] = 1; sakla(); A.guc().xp(10); var b = K.BASARI.filter(function (x) { return x[0] === k; })[0]; [659, 784, 1047].forEach(function (f, i) { nota(f, i * 0.1, 0.35, 0.1); }); haber('Başarı: ' + b[1] + '. ' + b[2], 5); }
  function say(k, n, sinir, bas) { MC.say[k] = (MC.say[k] || 0) + n; if (MC.say[k] >= sinir) basari(bas); }
  X.basari = basari; X.sayac = say;

  /* ---------- çanta */
  X.adet = function (n) { return MC.e[n] || 0; };
  X.var_ = function (b, n) { return !X.acik || (MC.e[b] || 0) >= (n || 1); };
  X.harca = function (b, n) { if (!X.acik) return; MC.e[b] = (MC.e[b] || 0) - (n || 1); if (MC.e[b] <= 0) delete MC.e[b]; sakla(); A.cubukCiz(); };
  X.ver = function (b, n, sessiz) { if (!X.acik) return; MC.e[b] = Math.min(999, (MC.e[b] || 0) + n); MC.t[b] = 1; if (b === 328) basari('maden'); if (MC.c.indexOf(b) < 0) { var i = MC.c.findIndex(function (x) { return !x || !MC.e[x]; }); if (i >= 0) MC.c[i] = b; } sakla(); A.cubukCiz(); if (!sessiz) haber('+' + n + ' ' + PC.nes(b).ad, 1.4); };
  X.liste = function () { return Object.keys(MC.e).map(Number).filter(function (n) { return PC.nes(n); }); };
  function hedef() { for (var i = 0; i < K.HEDEF.length; i++) if (!K.HEDEF[i][0].some(function (n) { return MC.t[n]; })) return K.HEDEF[i][1]; return ''; }
  X.hedef = function () { var h = X.acik ? hedef() : ''; return /ağacın gövdesine/.test(h) && O.dunya === PC.KASABA && PC.arsaNo(Math.floor(P.x), Math.floor(P.z)) ? 'Yoldan kasabanın dışına çık, bir ağacın gövdesine basılı tut.' : h; };

  /* ---------- kırılan bloktan düşen eşya yere dökülür, yanına gidince çantaya girer (js/pc-yasam.js) */
  X.eskit = function (n, k) { // aletin ömrü azalır; bitince kırılır
    if (!X.acik || !K.DAYAN[n] || !MC.e[n] || Math.random() < 0.25 * A.guc().derece(n, 'sag')) return; var v = (MC.d[n] === undefined ? K.DAYAN[n] : MC.d[n]) - (k || 1); if (v > 0) { MC.d[n] = v; sakla(); if (v === 10) haber(PC.nes(n).ad + ' kırılmak üzere.', 2.5); A.cubukCiz(); return; }
    delete MC.d[n]; if ((MC.z[n] || 0) && MC.e[n] < 2) delete MC.z[n]; X.harca(n, 1); hisir(700, 0.2, 0.4); nota(180, 0, 0.2, 0.1, 'square'); haber(PC.nes(n).ad + ' eskidi ve kırıldı.' + (MC.g[n] ? ' Yenisi yine güçlü olur.' : ''), 3); enerjiCiz();
  };
  X.omur = function (n) { return X.acik && K.DAYAN[n] && MC.d[n] !== undefined ? MC.d[n] / K.DAYAN[n] : 1; };
  X.kirildi = function (l) { // [x,y,z,yeni, …], değişiklik uygulanmadan önce
    var kac = 0; for (var i = 0; i < l.length; i += 4) { if (l[i + 3]) continue; var b = M.blok(l[i], l[i + 1], l[i + 2]), e = K.es(b); if (((e === 'kapi' || e === 'buzdolabi') && PC.ustParca(b, kom(l[i], l[i + 1], l[i + 2]))) || (e === 'yatak' && PC.B[b].h > 3)) continue; if (PC.T[b] === 9 || PC.T[b] === 10) { if (PC.T[M.blok(l[i], l[i + 1] - 1, l[i + 2])] === PC.T[b]) continue; } if (b === 215 || b === 218 || b === 221) basari('ciftci'); if (X.acik) { kac++; A.guc().kazildi(b, K.dusen(b, Math.random())).forEach(function (d) { A.yasam().dok(d[0], d[1], l[i] + 0.5, l[i + 1] + 0.4, l[i + 2] + 0.5); }); } }
    if (kac) harcaEnerji(0.2);
  };
  X.dok = function (l) { // macerada kum ve çakıl düşer
    if (!X.acik) return; for (var i = 0, n = l.length; i < n; i += 4) { if (l[i + 3]) continue; var x = l[i], y = l[i + 1], z = l[i + 2], k = 0, b; while (k < 12 && ((b = M.blok(x, y + 1 + k, z)) === 5 || b === 64)) { l.push(x, y + k, z, b); k++; } if (k) l.push(x, y + k, z, 0); }
  };
  X.kondu = function (b, n) { X.harca(b, n); say('koy', n, 10, 'ilk'); if (MC.say.koy >= 500) basari('mimar'); sakla(); harcaEnerji(0.05 * n); };
  X.agacKes = function (h, l) { // balta: gövdenin üstü de gelir
    var g = h.b === 11 ? 11 : h.b === 15 ? 15 : 0; if (!g || el() !== 313) return; var y = h.y + 1, x = h.x, z = h.z, n = 0; while (n < 14) { if (M.blok(x, y, z) !== g) { var b = null; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!b && M.blok(x + d[0], y, z + d[1]) === g) b = d; }); if (!b || g === 11) break; x += b[0]; z += b[1]; } if (A.korunur(x, z)) break; l.push(x, y, z, 0); y++; n++; }
  };

  /* ---------- enerji (macera): koşunca azalır, yemekle dolar. Bitince yalnız yavaşlarsın */
  X.ciz = enerjiCiz; X.enerji = function (n) { harcaEnerji(n); };
  function enerjiCiz() { var Y = A.yasam(); if (Y) { Y.ciz(); Y.acCiz(); } if (A.guc()) A.guc().ciz(); }
  function harcaEnerji(n) { if (!X.acik) return; var o = MC.en; MC.en = Math.max(0, MC.en - n); if (o >= 20 && MC.en < 20) haber('Acıktın. Bir şeyler ye, yoksa yavaşlarsın.', 4); if (Math.floor(o) !== Math.floor(MC.en)) { enerjiCiz(); sakla(); } }
  X.hizK = function () { return X.acik && MC.en <= 0 ? 0.72 : 1; }; X.kosar = function () { return !X.acik || MC.en > 0; };
  X.yurudu = function (u, kos) { harcaEnerji(u * (kos ? 0.13 : 0.05)); };
  X.ye = function (n) { if (X.acik) A.yasam().iyiles(2); MC.en = Math.min(100, MC.en + (K.DOYUR[n] || 10)); O.guc = Date.now() + 20000; [0, 0.13, 0.26].forEach(function (t) { setTimeout(function () { hisir(900, 0.07, 0.25); }, t * 1000); }); nota(784, 0.42, 0.2, 0.08); enerjiCiz(); sakla(); haber('Afiyet olsun! 20 saniye daha hızlı koşar, daha yükseğe zıplarsın.', 3); };

  /* ---------- düzenek */
  X.devreTaze = function (l) { // değişen bloklardan sonra komşu düzeneği yeniden hesapla
    var yer = [], g = {}; for (var i = 0; i < l.length && yer.length < 40; i += 4) { var k = l[i] + ',' + l[i + 1] + ',' + l[i + 2]; if (g[k]) continue; g[k] = 1; var yakin = false; for (var a = -1; a < 2 && !yakin; a++) for (var b = -1; b < 2 && !yakin; b++) for (var c = -1; c < 2; c++) { var n = M.blok(l[i] + a, l[i + 1] + b, l[i + 2] + c); if (n >= 224 && n <= 237) { yakin = true; break; } } if (yakin) yer.push([l[i], l[i + 1], l[i + 2]]); }
    if (!yer.length) return; var d = K.devre(M.blok, yer, A.parcalar); if (d === null) return haber('Düzenek çok büyük, ikiye böl.', 3); if (!d.length) return;
    for (i = 0; i < d.length; i += 4) { if (d[i + 3] === 233) basari('elektrik'); if (d[i + 3] === 235 || d[i + 3] === 237) basari('mantik'); }
    A.degistir(d, true);
  };
  function cevirKaynak(x, y, z) { var b = M.blok(x, y, z); if (!K.kaynak(b)) return false; A.degistir([x, y, z, b ^ 1], true); return true; }
  X.degisti = function (l) { K.tetik(M.blok, l).forEach(function (t) { if (Math.hypot(t[0] - P.x, t[2] - P.z) > 60) return; if (t[3] === 33) A.notaCal(t[0], t[2]); else fisek(t[0] + 0.5, t[1] + 1.1, t[2] + 0.5, Math.abs(t[0] + t[2] + Math.floor(Date.now() / 1000)) % 6); }); }; // herkesin ekranında
  var plakam = null;
  function plaka() { var x = Math.floor(P.x), y = Math.floor(P.y + 0.05), z = Math.floor(P.z), b = P.yerde && !P.arac ? M.blok(x, y, z) : 0, k = b === 230 || b === 231 ? x + ',' + y + ',' + z : ''; if (plakam && plakam.k !== k) { var p = plakam; plakam = null; if (M.blok(p.x, p.y, p.z) === 231 && !Object.keys(O.kisiler).some(function (n) { var o = O.kisiler[n].sy; return o && Math.floor(o.x) === p.x && Math.floor(o.z) === p.z; })) cevirKaynak(p.x, p.y, p.z); } if (k && !plakam) { plakam = { k: k, x: x, y: y, z: z }; if (b === 230) { nota(520, 0, 0.06, 0.07, 'sine'); cevirKaynak(x, y, z); } } }

  /* ---------- havai fişek */
  var roketler = [], sonFisek = 0, olay = 0, olayAn = 0, olaySira = 0, fisekSay = 0; // olay: sıra*10 + renk; öbür ekran arada bir eş kaçırsa da görsün diye 2,6 saniye boyunca yinelenir, alan bir kez oynatır
  function fisek(x, y, z, r) { if (roketler.length > 24) return; fisekSay++; roketler.push({ x: x, y: y, z: z, r: r, t: 1.1 }); hisir(2600, 0.7, 0.08); }
  X.olayGeldi = function (p, n) { var o = p.o[p.o.length - 1], r = n % 10; if (n === p.sonOlay) return; p.sonOlay = n; if (r > 0 && r < 7 && o) fisek(o.x, o.y + 1.5, o.z, r - 1); if ((r === 7 || r === 8) && o) A.yasam().topGeldi(o, r === 8); };
  X.olayVer = function (r) { olaySira = olaySira % 9 + 1; olay = olaySira * 10 + r; olayAn = Date.now(); };
  X.yolEk = function () { var Y = A.yasam(), d = K.durumYaz(P.arac, MC.ev, atim ? atim.r : 0, (P.egil ? 1 : 0) + (X.acik && MC.z[335] ? 2 : 0) + (X.acik && MC.z[336] ? 4 : 0) + (O.uyku ? 8 : 0)), o = Date.now() - olayAn < 2600 ? olay : 0, v = Y.vurEk(), y = Y.yarEk(), l = [d, o, v].concat(y); while (l.length && !l[l.length - 1]) l.pop(); return l.length ? ',' + l.join(',') : ''; };

  /* ---------- sağ tık: etkileşimli bloklar ve eldeki alet. true dönerse iş bitti */
  function su(uzak) { var dx = -Math.sin(P.yon) * Math.cos(P.egim), dy = Math.sin(P.egim), dz = -Math.cos(P.yon) * Math.cos(P.egim); for (var u = 0.5; u < uzak; u += 0.1) { var x = P.x + dx * u, y = P.y + A.goz() + dy * u, z = P.z + dz * u, b = M.blok(Math.floor(x), Math.floor(y), Math.floor(z)); if (PC.T[b] === 3) { var Y = Math.floor(y); while (PC.T[M.blok(Math.floor(x), Y + 1, Math.floor(z))] === 3) Y++; return { x: x, y: Y, z: z }; } if (PC.dolu(b)) return null; } return null; }
  X.etkilesir = function (b) { return b === 226 || b === 227 || b === 228 || b === 229 || (b >= 249 && b <= 251) || b === 215 || b === 218 || b === 221; };
  X.aletMi = function (b) { return b > 255 && b !== 301 && b !== 313 && !!(PC.E[b].soz) && !(b >= 305 && b <= 310) && b !== 304; };
  X.kullan = function (h) {
    var b = h.b; if (b === 226 || b === 227) { nota(b === 226 ? 392 : 294, 0, 0.08, 0.1); hisir(700, 0.05, 0.2); cevirKaynak(h.x, h.y, h.z); return true; }
    if (b === 228) { nota(494, 0, 0.06, 0.1); cevirKaynak(h.x, h.y, h.z); setTimeout(function () { if (!A.bitti() && M.blok(h.x, h.y, h.z) === 229) cevirKaynak(h.x, h.y, h.z); }, 2500); return true; } if (b === 229) { cevirKaynak(h.x, h.y, h.z); return true; }
    if (b === 249 || b === 251) { X.sekme = 'yap'; A.panel('canta'); return true; } if (b === 250) { A.panel('guc'); return true; }
    if (b === 215 || b === 218 || b === 221) { if (!A.izin(h, h.x, h.z)) return true; var l = K.dusen(b, Math.random()); basari('ciftci'); M.kir(h.x, h.y, h.z, b); hisir(2000, 0.12, 0.2); if (X.acik) { l[1][1]--; if (!l[1][1]) l.pop(); l.forEach(function (d) { X.ver(d[0], d[1], true); }); X.enerji(0.2); } haber(X.acik ? '+' + l[0][1] + ' ' + PC.nes(l[0][0]).ad + '. Tarla yeniden sulanabilir.' : 'Topladın. Sulayınca yeniden büyür.', 2.5); A.degistir([h.x, h.y, h.z, b - 2], true); return true; }
    return false;
  };
  X.alet = function (b, h) { // eldeki eşya; true dönerse iş bitti
    if (b < 311) return false; if (X.acik && !X.var_(b)) { haber('Çantanda kalmadı.'); return true; } var e = PC.E[b], s, l;
    if (e.yenir) { X.ye(b); X.harca(b); return true; }
    if (b === 333) { if (!X.acik) haber('Yara bandı bloklar sınırlıyken işe yarar.', 2.5); else if (A.yasam().iyiles(6)) { X.harca(b); hisir(1500, 0.15, 0.2); nota(659, 0, 0.18, 0.08, 'sine'); nota(880, 0.1, 0.25, 0.08, 'sine'); haber('Yaranı sardın.', 2); } else haber('Canın zaten tam.', 2); return true; }
    if (b === 335 || b === 336) { if (!X.acik) haber('Bloklar sınırlıyken giyilir.', 2.5); else { if (MC.z[b]) delete MC.z[b]; else { MC.z[b] = 1; basari('zirh'); } sakla(); enerjiCiz(); hisir(900, 0.14, 0.25); haber(e.ad + (MC.z[b] ? ' giydin. Daha az canın yanar.' : ' çıkardın.'), 2.5); } return true; }
    if (b === 337) { if (h && h.b === 212) { var u1 = M.blok(h.x, h.y + 1, h.z); if (K.ekinMi(u1)) h = { x: h.x, y: h.y + 1, z: h.z, b: u1 }; } if (!h || !K.ekinMi(h.b) || (h.b - 213) % 3 === 2) { haber('Kemik tozu büyüyen ekine dökülür.', 2); return true; } if (!A.izin(h, h.x, h.z)) return true; M.serp(h.x, h.y + 0.4, h.z, [240, 240, 225], 18); nota(988, 0, 0.16, 0.07, 'sine'); A.degistir([h.x, h.y, h.z, 215 + Math.floor((h.b - 213) / 3) * 3], true); X.harca(b); return true; }
    if (b === 340) { if (A.yasam().topAt()) X.harca(b); return true; }
    if (b === 341) { A.yasam().yayBas(); return true; } if (b === 343) { s = su(6); if (!s) haber('Şişeyi suya daldır.', 2); else { X.harca(343); X.ver(344, 1); hisir(900, 0.25, 0.25); nota(620, 0.1, 0.1, 0.06, 'sine'); } return true; } if (K.IKSIR[b]) { A.guc().ic(b); return true; }
    if (b === 311) { if (!h || !(h.b === 3 || h.b === 4 || h.b === 8)) { haber('Çapa toprakta ve çimende işe yarar.', 2); return true; } if (!A.izin(h, h.x, h.z)) return true; if (PC.dolu(M.blok(h.x, h.y + 1, h.z))) return true; l = [h.x, h.y, h.z, 212]; if (PC.T[M.blok(h.x, h.y + 1, h.z)] === 5 && M.blok(h.x, h.y + 1, h.z) !== 41) l.push(h.x, h.y + 1, h.z, 0); hisir(500, 0.14, 0.3); A.degistir(l); X.eskit(b); return true; }
    if (b === 312) return sula(h), true;
    if (b === 314) { if (olta) { cek(); X.eskit(b); } else { s = su(9); if (!s) haber('Oltayı suya doğru at.', 2); else { olta = { x: s.x, y: s.y + 0.87, z: s.z, an: Date.now() + (2500 + Math.random() * 5000) * (1 - 0.25 * A.guc().derece(314, 'cek')), dunya: O.dunya }; hisir(1500, 0.2, 0.15); haber('Bekle, şamandıra batınca yeniden tıkla.', 3); } } return true; }
    if (b === 316) { s = su(7); if (!s) haber('Kayığı suya doğru bırak.', 2); else if (PC.dolu(M.blok(Math.floor(s.x), s.y + 1, Math.floor(s.z)))) haber('Burada yer yok.', 2); else { bin('kayik'); P.x = Math.floor(s.x) + 0.5; P.z = Math.floor(s.z) + 0.5; P.y = s.y + 0.87; hisir(700, 0.3, 0.2); haber('Kayıktasın. İnmek için Shift.', 3); } return true; }
    if (b === 317) { if (!h || h.b !== 223) haber('Vagonu raya koy.', 2); else vagonaBin(h); return true; }
    if (b === 318) { haber(P.arac === 'planor' ? 'Aşağı bakınca hızlanır, yukarı bakınca yükselirsin.' : 'Yüksek bir yerden atla, havadayken Boşluğa bas.', 3); return true; }
    if (b === 319) { if (Date.now() - sonFisek < 900) return true; sonFisek = Date.now(); var r = Math.floor(Math.random() * 6); X.olayVer(r + 1); fisek(P.x - Math.sin(P.yon), P.y + 1.5, P.z - Math.cos(P.yon), r); X.harca(b); basari('senlik'); return true; }
    if (b === 315) { haber('Yemi bir hayvana ver.', 2); return true; }
    haber(e.soz, 2); return true;
  };
  function sula(h) {
    if (!h) return; var b = h.b, l; if (h.b === 212) { var u = M.blok(h.x, h.y + 1, h.z); if (K.ekinMi(u) || u === 222) { h = { x: h.x, y: h.y + 1, z: h.z }; b = u; } } M.serp(h.x, h.y + 0.6, h.z, [110, 190, 240], 14); hisir(1900, 0.25, 0.12);
    if (!K.ekinMi(b) && b !== 222) return haber(b === 212 ? 'Önce tohum ek.' : 'Ekini ya da fidanı sula.', 2); if (!A.izin(h, h.x, h.z)) return;
    if (b === 222) { l = K.agac(h.x, h.y, h.z, Math.random(), M.blok); if (!A.cokHazir(l.length / 4)) return; for (var i = 0; i < l.length; i += 4) if (A.korunur(l[i], l[i + 2])) return haber('Meydana çok yakın, ağaç sığmıyor.', 2); if (Math.hypot(P.x - h.x - 0.5, P.z - h.z - 0.5) < 0.9) return haber('Biraz geri çekil, ağaç büyüyecek.', 2); A.degistir(l); basari('orman'); [392, 523, 659].forEach(function (f, k) { nota(f, k * 0.09, 0.3, 0.08, 'sine'); }); return; }
    if ((b - 213) % 3 === 2) return haber('Bu ekin olgun, toplayabilirsin.', 2); nota(700 + (b % 3) * 120, 0, 0.12, 0.06, 'sine'); X.eskit(312); A.degistir([h.x, h.y, h.z, b + 1], true);
  }

  /* ---------- hayvanlar: yemle arkadaş olur; at binilir; inek, koyun ve tavuk macerada ürün verir */
  var sagildi = {}, atim = null, URUN = { inek: 324, koyun: 325, tavuk: 323 };
  X.hayvan = function (a) { // true: iş bitti (sevmek dışında)
    if (el() === 315 && X.var_(315)) { if (a.tur === 'at') { haber('Ata bin: elini boşalt, sonra sağ tıkla.', 2.5); return true; } X.harca(315); MC.ev = { tur: a.tur, r: a.r % 12 }; pet = null; sakla(); A.sev(a); basari('dost'); haber('Artık arkadaşın! Peşinden gelir. Ayrılmak için Menü.', 4); return true; }
    if (a.tur === 'at') { bin('at'); atim = { no: a.no, r: a.r % 4 }; P.x = a.x; P.z = a.z; P.y = a.y + 0.05; O.sabit = true; basari('binici'); haber('Attasın. Boşluk zıplatır, Shift indirir.', 3); return true; }
    if (URUN[a.tur] && X.acik) { if (Date.now() - (sagildi[a.no] || 0) < 45000) return false; sagildi[a.no] = Date.now(); A.sev(a); X.ver(URUN[a.tur], a.tur === 'koyun' ? 2 : 1); return true; }
    return false;
  };
  X.gizli = function (a) { return P.arac === 'at' && atim && atim.no === a.no; };
  var pet = null;
  function zemin(x, y, z) { var X_ = Math.floor(x), Z = Math.floor(z), Y = Math.floor(y + 1.2); for (var n = 0; n < 9; n++, Y--) { var b = M.blok(X_, Y, Z); if (PC.dolu(b) || PC.T[b] === 3) return Y + (PC.T[b] === 8 ? 0.5 : PC.T[b] === 3 ? 0.7 : 1); } return y; }
  function yurut(e, x, y, z, dt) { // sahibinin arkasından gelir
    if (!e || Math.hypot(e.x - x, e.z - z) > 24 || Math.abs(e.y - y) > 12) e = { x: x + 1.4, y: y, z: z + 1.4, yon: 0, h: 0 }; var u = Math.hypot(x - e.x, z - e.z), hz = u > 2.1 ? Math.min(9, (u - 1.8) * 2.6) : 0; if (hz) { e.x += (x - e.x) / u * hz * dt; e.z += (z - e.z) / u * hz * dt; e.yon = Math.atan2(-(x - e.x), -(z - e.z)); } e.h += (Math.min(1, hz / 2) - e.h) * Math.min(1, dt * 6); e.y += (zemin(e.x, y, e.z) - e.y) * Math.min(1, dt * 9); return e;
  }
  function evcilKoy(v, ev, e, t) { var uc = ev.tur === 'kus' || ev.tur === 'isil'; v.push({ l: M.HAYVAN[ev.tur](t, ev.r, uc ? 1 : e.h), x: e.x, y: e.y + (uc ? 1.1 + Math.sin(t * 2) * 0.1 : 0), z: e.z, yon: e.yon, golge: uc ? undefined : e.y }); }

  /* ---------- köylüler */
  var kyl = [], secili = null;
  X.koyluSec = function (h) { var dx = -Math.sin(P.yon) * Math.cos(P.egim), dy = Math.sin(P.egim), dz = -Math.cos(P.yon) * Math.cos(P.egim), en = null; kyl.forEach(function (a) { var x = a.x - P.x, y = a.y + 0.8 - P.y - A.goz(), z = a.z - P.z, t = x * dx + y * dy + z * dz; if (t < 0 || t > 5 || (h && t > h.u + 0.5)) return; if (Math.hypot(x - dx * t, z - dz * t) < 0.6 && Math.abs(y - dy * t) < 1) en = a; }); return en; };
  X.koylu = function (a) { secili = a; basari('komsu'); [392, 494].forEach(function (f, i) { nota(f, i * 0.12, 0.16, 0.08); }); A.panel('koylu'); };
  function kimlik(a) { return K.KOYLU[a.k === undefined ? a.r % K.KOY : a.k]; }

  /* ---------- balık */
  var olta = null;
  function cek() {
    var o = olta; olta = null; if (!o) return; hisir(1200, 0.2, 0.2); if (!o.bat) return haber('Erken çektin. Şamandıra batınca tıkla.', 2.5);
    var r = Math.random(), n = r < 0.62 ? 326 : r < 0.74 ? 305 : r < 0.8 ? 306 : r < 0.86 ? 307 : r < 0.93 ? 328 : 34; A.guc().xp(3); if (n === 326) basari('balikci'); [523, 784].forEach(function (f, i) { nota(f, i * 0.1, 0.25, 0.1); }); M.serp(o.x - 0.5, o.y, o.z - 0.5, [120, 195, 240], 22);
    if (X.acik) X.ver(n, 1, true); haber(n === 326 ? 'Balık tuttun!' : 'Suyun dibinden çıkan: ' + PC.nes(n).ad + '.', 3);
  }

  /* ---------- taşıtlar */
  var vg = null, yolU = 0;
  function bin(a) { P.otur = null; P.uc = false; P.arac = a; P.vx = P.vy = P.vz = 0; yolU = 0; }
  function inis() { if (!P.arac) return; var a = P.arac; P.arac = null; vg = null; atim = null; if (a === 'kayik') { for (var r = 1; r < 4; r++) for (var i = 0; i < 12; i++) { var x = P.x + Math.cos(i * 0.5236) * r, z = P.z + Math.sin(i * 0.5236) * r, y = zemin(x, P.y + 0.6, z); if (PC.dolu(M.blok(Math.floor(x), Math.floor(y - 0.1), Math.floor(z))) && Math.abs(y - P.y) < 1.8 && !A.doluMu(x, y + 0.01, z)) { P.x = x; P.y = y + 0.01; P.z = z; return; } } } if (a === 'vagon') P.y += 0.3; }
  X.inis = inis;
  function mesafeSay(u, k, bas) { yolU += u; if (yolU > 5) { say(k, yolU, 100, bas); yolU = 0; } }
  function girdi() { return { x: (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0) + tz.x, y: (tus.ileri ? 1 : 0) - (tus.geri ? 1 : 0) - tz.y }; }
  function kayikAdim(dt) {
    var g = girdi(), hz = 8.5, f = g.y * hz, wy = Math.floor(P.y - 0.5), k = Math.min(1, dt * 1.8); P.vx += (-Math.sin(P.yon) * f + Math.cos(P.yon) * g.x * 3 - P.vx) * k; P.vz += (-Math.cos(P.yon) * f - Math.sin(P.yon) * g.x * 3 - P.vz) * k; P.vy = 0;
    function olur(x, z) { return [[0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45]].every(function (d) { var X_ = Math.floor(x + d[0]), Z = Math.floor(z + d[1]); return PC.T[M.blok(X_, wy, Z)] === 3 && !PC.dolu(M.blok(X_, wy + 1, Z)) && M.var_(X_, Z); }); }
    var nx = P.x + P.vx * dt, nz = P.z + P.vz * dt, sikis = !olur(P.x, P.z); if (PC.T[M.blok(Math.floor(P.x), wy, Math.floor(P.z))] !== 3) return inis(); if (sikis || olur(nx, P.z)) P.x = nx; else P.vx *= -0.2; if (sikis || olur(P.x, nz)) P.z = nz; else P.vz *= -0.2; if (PC.T[M.blok(Math.floor(P.x), wy, Math.floor(P.z))] !== 3) { P.x -= P.vx * dt; P.z -= P.vz * dt; P.vx = P.vz = 0; }
    P.y = wy + 0.87 + Math.sin(performance.now() / 700) * 0.03; P.yerde = true; O.hiz = 0; mesafeSay(Math.hypot(P.vx, P.vz) * dt, 'kayik', 'kaptan');
  }
  function rayUc(x, y, z) { return PC.rayYon(kom(x, y, z)); }
  function vagonaBin(h) { var u = rayUc(h.x, h.y, h.z), bx = -Math.sin(P.yon), bz = -Math.cos(P.yon), i = u[0][0] * bx + u[0][1] * bz > u[1][0] * bx + u[1][1] * bz ? 0 : 1; bin('vagon'); vg = { x: h.x, y: h.y, z: h.z, g: u[1 - i], c: u[i], u: 0.5, hiz: 3 }; vagonYer(); hisir(500, 0.2, 0.3); haber('Vagondasın. İleri hızlandırır, geri yavaşlatır, Shift indirir.', 4); }
  function vagonYer() { var v = vg, u = v.u, a = (1 - u) * (1 - u) * 0.5, b = u * u * 0.5, ya = v.g[2] > 0 ? 1 : 0, yb = v.c[2] > 0 ? 1 : 0; P.x = v.x + 0.5 + v.g[0] * a + v.c[0] * b; P.z = v.z + 0.5 + v.g[1] * a + v.c[1] * b; P.y = v.y + 0.06 + ya * (1 - u) + yb * u; return Math.atan2(-(v.c[0] * u - v.g[0] * (1 - u)), -(v.c[1] * u - v.g[1] * (1 - u))); }
  function vagonAdim(dt) {
    var v = vg; if (!v || M.blok(v.x, v.y, v.z) !== 223) return inis(); var g = girdi().y, ust = M.blok(v.x, v.y - 1, v.z) === 32 ? 17 : 9, egim_ = (v.c[2] > 0 ? 1 : 0) - (v.g[2] > 0 ? 1 : 0); v.hiz += (g > 0.1 ? 6 : g < -0.1 ? -9 : -0.25) * dt - egim_ * 4 * dt; if (ust > 9) v.hiz += 14 * dt; if (v.hiz > ust) v.hiz -= Math.min(v.hiz - ust, 9 * dt);
    if (v.hiz < 0) { if (g < -0.1 || egim_ > 0) { var t = v.g; v.g = v.c; v.c = t; v.u = 1 - v.u; v.hiz = 0.4; v.y0 = P.yon; } else v.hiz = 0; }
    var once = v.aci, kal = v.hiz * dt; mesafeSay(kal, 'vagon', 'makinist');
    for (var n = 0; n < 6 && kal > 0; n++) {
      var gid = Math.min(kal, 1 - v.u); v.u += gid; kal -= gid; if (v.u < 1 - 1e-6) break;
      var x = v.x + v.c[0], y = v.y + (v.c[2] > 0 ? 1 : v.c[2] < 0 ? -1 : 0), z = v.z + v.c[1]; if (M.blok(x, y, z) !== 223) { for (y = v.y + 1; y >= v.y - 1; y--) if (M.blok(x, y, z) === 223) break; } if (M.blok(x, y, z) !== 223) { v.u = 1; if (v.hiz > 1) hisir(300, 0.12, 0.3); v.hiz = 0; break; }
      var e = rayUc(x, y, z), gi = [-v.c[0], -v.c[1], 0], ci = null; [0, 1].forEach(function (i) { if (e[i][0] === gi[0] && e[i][1] === gi[1]) { gi = e[i]; ci = e[1 - i]; } }); if (!ci) ci = e[0]; v.x = x; v.y = y; v.z = z; v.g = gi; v.c = ci; v.u = 0;
    }
    v.aci = vagonYer(); if (once !== undefined && v.hiz > 0.2) { var da = v.aci - once; da -= Math.round(da / 6.2832) * 6.2832; if (Math.abs(da) < 1.6) P.yon += da; } P.vx = P.vy = P.vz = 0; P.yerde = true; O.hiz = 0; v.ses = (v.ses || 0) + v.hiz * dt; if (v.ses > 2.2) { v.ses = 0; hisir(420, 0.05, 0.07); }
  }
  X.ziplaBas = function () { // havadayken Boşluk: planör açılır
    if (P.arac === 'planor') { P.arac = null; return true; } if (P.arac || P.yerde || P.suda || P.uc || el() !== 318 || !X.var_(318) || P.vy > 3) return false; bin('planor'); planorHiz_ = 9; P.vy = -1; haber('Süzülüyorsun. Aşağı bak hızlan, yukarı bak yüksel.', 3); return true;
  };
  var planorHiz_ = 9;
  X.planor = function (dt) { planorHiz_ = Math.max(4, Math.min(24, planorHiz_ + (-Math.sin(P.egim) * 13 - 0.9 - planorHiz_ * 0.02) * dt)); var h = Math.cos(P.egim) * planorHiz_, dus = planorHiz_ < 6.5 ? (6.5 - planorHiz_) * 1.6 : 0, k = Math.min(1, dt * 4); P.vx += (-Math.sin(P.yon) * h - P.vx) * k; P.vz += (-Math.cos(P.yon) * h - P.vz) * k; P.vy += (Math.sin(P.egim) * planorHiz_ * 0.85 - 1.1 - dus - P.vy) * k; mesafeSay(Math.hypot(P.vx, P.vz) * dt, 'planor', 'pilot'); };
  X.adim = function (dt) { // true: hareketi taşıt yaptı
    if (P.arac && P.uc) inis(); if (P.arac && P.arac !== 'planor' && tus.in_) { tus.in_ = false; inis(); return false; }
    if (P.arac === 'kayik') { kayikAdim(dt); return true; } if (P.arac === 'vagon') { vagonAdim(dt); return true; }
    if (P.arac === 'planor' && (P.yerde || P.suda || el() !== 318)) P.arac = null; return false;
  };
  var sonAs = 0;
  X.asansor = function () { // üstündeyken Boşluk yukarı, Shift aşağı
    if (!P.yerde || P.arac || !(tus.zipla || tus.in_)) return false; var x = Math.floor(P.x), z = Math.floor(P.z), y = Math.floor(P.y - 0.1), d = tus.zipla ? 1 : -1; if (M.blok(x, y, z) !== 239) return false; if (Date.now() - sonAs < 450) return true;
    for (var k = 1; k < 40; k++) { var Y = y + k * d; if (Y < 1 || Y > 94) break; if (M.blok(x, Y, z) === 239 && !PC.dolu(M.blok(x, Y + 1, z)) && !PC.dolu(M.blok(x, Y + 2, z))) { sonAs = Date.now(); P.y = Y + 1.001; P.vy = 0; [0, 0.08].forEach(function (t, i) { nota(d > 0 ? 523 + i * 262 : 659 - i * 200, t, 0.18, 0.08, 'sine'); }); basari('asansor'); return true; } }
    sonAs = Date.now(); if (d < 0) { haber('Aşağıda başka asansör yok.', 1.5); return true; } return false;
  };

  /* ---------- her kare: v'ye çizilecekler eklenir */
  var sonBak = 0;
  X.kare = function (v, dt, t, sa) {
    plaka(); if (t - sonBak > 1) { sonBak = t; if (P.y > 75 && P.yerde) basari('dagci'); if (Math.hypot(P.x, P.z) > 600) basari('kasif'); MC.say.d = (MC.say.d || 0) | 1 << O.dunya; if ((MC.say.d & 31) === 31) basari('gezgin'); }
    kyl = M.koyluler(P.x, P.z, sa % 86400).concat(A.carsi().dukkancilar(sa % 86400)); kyl.forEach(function (k) { v.push({ l: M.insan(kimlik(k).gor, k.t * 0.6, k.h), x: k.x, y: k.y, z: k.z, yon: k.yon, golge: k.y }); });
    if (MC.ev) { pet = yurut(pet, P.x, P.y, P.z, dt); evcilKoy(v, MC.ev, pet, t); }
    if (P.arac) { var a = M.ARAC[P.arac], yon = P.arac === 'vagon' && vg ? vg.aci || 0 : P.yon; if (O.gor3 || P.arac !== 'planor') v.push({ l: a.l(t, Math.min(1, Math.hypot(P.vx, P.vz) / 4), atim ? atim.r : 0), x: P.x, y: P.y, z: P.z, yon: yon, golge: P.arac === 'at' ? P.y : undefined }); }
    if (olta) { var o = olta, n = Date.now(); if (o.dunya !== O.dunya || el() !== 314 || Math.hypot(o.x - P.x, o.z - P.z) > 14) olta = null; else { if (!o.bat && n > o.an) { o.bat = n; nota(330, 0, 0.12, 0.12); M.serp(o.x - 0.5, o.y - 0.2, o.z - 0.5, [150, 210, 245], 14); haber('Şimdi çek!', 1.8); } if (o.bat && n - o.bat > 2300) { o.bat = 0; o.an = n + 2500 + Math.random() * 5000; haber('Kaçtı. Bekle, yeniden gelir.', 2); } v.push({ l: M.samandira(t, !!o.bat), x: o.x, y: o.y, z: o.z, yon: 0 }); } }
    roketler = roketler.filter(function (r) { r.t -= dt; r.y += 15 * dt; if (r.t <= 0) { M.patlat(r.x, r.y, r.z, r.r); hisir(240, 0.5, Math.max(0.05, 0.4 - Math.hypot(r.x - P.x, r.z - P.z) / 90)); return false; } v.push({ l: M.roket(), x: r.x, y: r.y, z: r.z, yon: 0 }); return true; });
  };
  X.bin = function () { return P.arac ? M.ARAC[P.arac].bin : 0; };
  X.kisi = function (p, y, v, dt, t) { // başka oyuncunun taşıtı ve hayvanı; dönen: oyuncunun yükselme payı
    var d = K.durumOku(p.durum); if (d.ev) { p.pet = yurut(p.pet, y.x, y.y, y.z, dt); evcilKoy(v, d.ev, p.pet, t); } if (!d.arac) return 0; v.push({ l: M.ARAC[d.arac].l(t, p.hz || 0, d.r), x: y.x, y: y.y, z: y.z, yon: d.arac === 'vagon' && p.hzYon !== undefined ? p.hzYon : y.a }); return M.ARAC[d.arac].bin;
  };

  /* ---------- hava */
  var yag = null;
  X.hava = function (sa) { if (A.ayar.hava === 0) { yagSes(0); return null; } var h = O.havaSabit || K.hava(O.dunya, sa); yagSes(h.tur === 1 && !P.suda ? h.guc * (M.altindaMi(P.x, P.y + 1.6, P.z) ? 0.4 : 1) : 0); return h; };
  function yagSes(g) { var S = A.ses(); if (!g || !S) { if (yag) { try { yag.k.gain.value = 0; yag.b.stop(); } catch (e) {} yag = null; } return; } if (!yag) { try { var n = S.createBuffer(1, S.sampleRate * 2, S.sampleRate), d = n.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; var b = S.createBufferSource(), f = S.createBiquadFilter(), k = S.createGain(); b.buffer = n; b.loop = true; f.type = 'lowpass'; f.frequency.value = 1300; k.gain.value = 0; b.connect(f); f.connect(k); k.connect(S.destination); b.start(); yag = { b: b, k: k }; } catch (e) { return; } } yag.k.gain.value = g * 0.05; }
  X.kapat = function () { yagSes(0); saklaHemen(); anahtar = ''; };

  /* ---------- panolar */
  X.sekme = '';
  function yakin(f, r) { var x = Math.floor(P.x), y = Math.floor(P.y), z = Math.floor(P.z); for (var a = -r; a <= r; a++) for (var b = -2; b <= 3; b++) for (var c = -r; c <= r; c++) if (f(M.blok(x + a, y + b, z + c))) return true; return false; }
  X.resim = resim; function resim(n, ad, boy) { return '<span class="pc-tr"><img src="' + PCDoku.ikon(n, 48) + '" alt="' + hx(PC.nes(n).ad) + '" title="' + hx(PC.nes(n).ad) + '" width="' + (boy || 34) + '" height="' + (boy || 34) + '">' + (ad > 1 ? '<i>' + ad + '</i>' : '') + '</span>'; }
  function tarifler() {
    var masa = yakin(function (b) { return b === 249; }, 5) || A.carsi().ustaMi(), ocak = yakin(function (b) { return b === 248 || (b >= 172 && b <= 179); }, 5), kazan = yakin(function (b) { return b === 251; }, 5), h = { '': true, masa: masa, ocak: ocak, kazan: kazan };
    return K.TARIF.map(function (t, i) { var var_ = t[2].every(function (g) { return X.adet(g[0]) >= g[1]; }), bilir = t[2].some(function (g) { return MC.t[g[0]]; }); return { i: i, t: t, olur: var_ && h[t[3]], var_: var_, bilir: bilir, yer: h[t[3]] }; });
  }
  function yapHtml() {
    var l = tarifler().filter(function (x) { return x.bilir; }).sort(function (a, b) { return b.olur - a.olur || b.var_ - a.var_ || a.i - b.i; });
    return '<p class="pc-not">' + (hedef() ? '<b>Sıradaki hedef:</b> ' + hx(hedef()) : 'Bütün hedefleri bitirdin.') + '</p>' + (l.length ? '<ul class="pc-yap">' + l.map(function (x) { var t = x.t; return '<li' + (x.olur ? '' : ' class="yok"') + '>' + resim(t[0], t[1], 42) + '<span><b>' + hx(PC.nes(t[0]).ad) + (t[1] > 1 ? ' × ' + t[1] : '') + '</b><small>' + t[2].map(function (g) { return '<em' + (X.adet(g[0]) >= g[1] ? '' : ' class="az"') + '>' + g[1] + ' ' + hx(PC.nes(g[0]).ad) + '</em>'; }).join(' + ') + (x.yer ? '' : { masa: ' · çalışma masası yanında', ocak: ' · ocak ya da kamp ateşi yanında', kazan: ' · iksir kazanı yanında' }[t[3]]) + '</small></span><button type="button" data-is="m-yap" data-n="' + x.i + '"' + (x.olur ? '' : ' disabled') + '>Yap</button></li>'; }).join('') + '</ul>' : '<p>Malzeme topladıkça yapabileceklerin burada çıkar.</p>');
  }
  X.cantaHtml = function () { // macerada çanta: elindekiler ve eşya yapma
    var g = X.sekme === 'yap' ? 'yap' : 'var', c = A.cubuk(), s = A.sec(), l = X.liste(); return '<div class="pc-grp"><button type="button" data-is="m-sek" data-g="var"' + (g === 'var' ? ' class="on"' : '') + '>Çantam</button><button type="button" data-is="m-sek" data-g="yap"' + (g === 'yap' ? ' class="on"' : '') + '>Eşya yap</button></div>' +
      (g === 'yap' ? yapHtml() : l.length ? '<p class="pc-not">Seçtiğin ' + (s + 1) + '. göze gelir. <b class="pc-adi"></b></p><div class="pc-blk pc-ad">' + l.map(function (n) { return '<button type="button" data-b="' + n + '"' + (c[s] === n ? ' class="on"' : '') + '><img src="' + PCDoku.ikon(n, 48) + '" alt=""><small>' + hx(PC.nes(n).ad) + '</small><i>' + MC.e[n] + '</i></button>'; }).join('') + '</div>' : '<p>Çantan boş. ' + hx(hedef()) + '</p>');
  };
  function alis(a, i, al) { return '<li>' + resim(a[2], a[3]) + '<span class="pc-okk">→</span>' + resim(a[0], a[1]) + '<span><b>' + hx(PC.nes(a[0]).ad) + (a[1] > 1 ? ' × ' + a[1] : '') + '</b><small>' + a[3] + ' ' + hx(PC.nes(a[2]).ad) + ' karşılığında</small></span><button type="button" data-is="m-al" data-n="' + i + '" data-g="' + al + '"' + (X.adet(a[2]) >= a[3] ? '' : ' disabled') + '>' + (al === 'al' ? 'Sat' : 'Al') + '</button></li>'; }
  X.panelAdi = { koylu: function () { return secili ? kimlik(secili).ad : 'Köylü'; }, basari: function () { return 'Başarılar'; } };
  X.panelHtml = {
    koylu: function () { var k = kimlik(secili); return '<p class="pc-fikir"><b>' + hx(k.selam) + '</b></p>' + (X.acik ? '<h3>Senden alır</h3><ul class="pc-yap">' + k.al.map(function (a, i) { return alis(a, i, 'al'); }).join('') + '</ul><h3>Sana satar</h3><ul class="pc-yap">' + k.ver.map(function (a, i) { return alis(a, i, 'ver'); }).join('') + '</ul>' : '<p>Alışveriş, bloklar sınırlıyken yapılır.</p>'); },
    basari: function () { var n = K.BASARI.filter(function (b) { return MC.bas[b[0]]; }).length; return '<p class="pc-not">' + n + ' / ' + K.BASARI.length + ' tamam. Bunları yalnız sen görürsün.</p><ul class="pc-bas-l">' + K.BASARI.map(function (b) { return '<li' + (MC.bas[b[0]] ? ' class="ok"' : '') + '><i aria-hidden="true">' + (MC.bas[b[0]] ? '★' : '☆') + '</i><span><b>' + hx(b[1]) + '</b><small>' + hx(b[2]) + '</small></span></li>'; }).join('') + '</ul>'; }
  };
  X.menuHtml = function () { var s = X.sinirli(); return (O.ag.tur === 'ogrenci' ? '' : '<h3>Bloklar' + (O.ag.tur === 'ogretmen' ? ' (yalnız senin için)' : '') + '</h3><div class="pc-sekiz"><button type="button" data-is="m-bic" data-n="1" class="' + (s ? 'on' : '') + '">Sınırlı: topla, yap</button><button type="button" data-is="m-bic" data-n="0" class="' + (s ? '' : 'on') + '">Sınırsız</button></div>') + (O.ag.tur === 'yerel' ? '<h3>Gece yaratıkları</h3><div class="pc-sekiz"><button type="button" data-is="m-yar" data-n="1" class="' + (O.kural & 8 ? '' : 'on') + '">Var</button><button type="button" data-is="m-yar" data-n="0" class="' + (O.kural & 8 ? 'on' : '') + '">Yok</button></div>' : '') + '<h3>Hava</h3><div class="pc-sekiz"><button type="button" data-is="m-hava" data-n="1" class="' + (A.ayar.hava === 0 ? '' : 'on') + '">Yağmur ve kar yağsın</button><button type="button" data-is="m-hava" data-n="0" class="' + (A.ayar.hava === 0 ? 'on' : '') + '">Hep açık olsun</button></div>' + (MC.ev ? '<div class="pc-sekiz pc-ust8"><button type="button" data-is="m-birak">Hayvan arkadaşını serbest bırak</button></div>' : ''); };
  X.tikla = function (is, b) { // pano düğmeleri; true: benimdi
    var n = +b.dataset.n, t; if (is === 'm-sek') { X.sekme = b.dataset.g; A.panel('canta'); return true; } if (is === 'basari') { A.panel('basari'); return true; }
    if (is === 'm-bic') { A.panelKapat(); X.bicim(n === 1); return true; } if (is === 'm-yar') { A.ayar.yk = O.kural = n ? 0 : 8; A.ayarSakla(); A.panel('ayar'); return true; } if (is === 'm-hava') { A.ayar.hava = n; A.ayarSakla(); A.panel('ayar'); return true; } if (is === 'm-birak') { MC.ev = null; pet = null; sakla(); haber('Arkadaşın doğaya döndü.', 2); A.panel('ayar'); return true; }
    if (is === 'm-yap') { t = tarifler()[n]; if (!t || !t.olur) return true; t = t.t; t[2].forEach(function (g) { X.harca(g[0], g[1]); }); X.ver(t[0], t[1], true); [523, 659].forEach(function (f, i) { nota(f, i * 0.07, 0.14, 0.08); }); say('yap', 1, 15, 'usta'); A.guc().xp(t[3] === 'kazan' ? 4 : t[3] === 'ocak' ? 2 : 1); if (t[0] === 200 || t[0] === 201) basari('asci'); var ic = A.pan.querySelector('.pc-ic'), sc = ic.scrollTop; A.panel('canta'); A.pan.querySelector('.pc-ic').scrollTop = sc; haber(PC.nes(t[0]).ad + ' yaptın.', 1.6); return true; }
    if (is === 'm-al') { t = kimlik(secili)[b.dataset.g][n]; if (X.adet(t[2]) < t[3]) return true; X.harca(t[2], t[3]); X.ver(t[0], t[1], true); nota(1047, 0, 0.12, 0.08); A.guc().xp(1); basari('tuccar'); A.panel('koylu'); return true; }
    return false;
  };
  X.MC = function () { return MC; }; X.fisekler = function () { return fisekSay; }; X.olta = function () { return olta; }; X.vg = function () { return vg; }; X.pet = function () { return pet; }; X.koyluler = function () { return kyl; };
  return X;
}
