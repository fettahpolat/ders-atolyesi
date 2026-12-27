/* Ders Atölyesi · PolatCraft haftanın görevi (docs/MIMARI.md 6.58.3)
   PCGorevK: görevler ve denetimleri; sayfadan bağımsız, Node'da denenir (scripts/polatcraft-gorev.js).
   PCGorev(A): oyundaki görev kutusu, görev listesi ve küçük sorular.
   - Serbest oyun değişmez: görev istenince başlar, istenince bırakılır. Not, süre ve sıralama yoktur; ilerleme yalnız bu tarayıcıda durur.
   - Yalnız oyuncunun görev sırasında kendi koyduğu bloklara bakılır; arkadaşının yaptığı sayılmaz.
   - Konusu oyuna uymayan haftaya görev yazılmaz (G listesinde yer almaz), o hafta yalnız serbest oyun vardır. */
var PCGorevK = (function () {
  'use strict';
  var D = typeof PC !== 'undefined' ? PC : require('./pc-dunya.js'), K = typeof PCKural !== 'undefined' ? PCKural : require('./pc-macera.js'), T = D.T;
  function ana(b) { return b ? K.ana(b) : 0; }
  function an(x, y, z) { return x + ',' + y + ',' + z; }

  /* ---------- denetim araçları. c: { b(x,y,z) blok, K [[x,y,z],…] kendi koyduklarım, n {olay: sayı}, P oyuncu, a {} adıma ait notlar, s {yer: içerik} sandıklar } */
  function benim(c) { if (!c._b) { c._b = {}; c.K.forEach(function (p) { c._b[an(p[0], p[1], p[2])] = 1; }); } return c._b; }
  function uyar(c, x, y, z, k) { // k: küme (dizi), 0 boş, null benim koyduğum herhangi bir blok, işlev: ham blok üzerinde
    var b = c.b(x, y, z); if (k === 0) return !b || T[b] === 5; if (!benim(c)[an(x, y, z)]) return false; if (k === null) return b > 0; if (typeof k === 'function') return k(b); return k.indexOf(ana(b)) >= 0;
  }
  function bul(c, k) { return c.K.filter(function (p) { return uyar(c, p[0], p[1], p[2], k); }); }
  function kac(c, k) { return bul(c, k).length; }
  var YON = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // ileri yönü [x, z]
  /* Şekil: hücre [sağ, yukarı, ileri, küme]. Dört yöne ve aynasına bakar, en iyi eşleşmeyi döndürür. esnek: her hücre 2 blok yukarıda ya da aşağıda olabilir (engebeli yer) */
  function kalip(c, h, esnek, hepsi) {
    var en = 0, yer = null, say = {}, oy = esnek ? [0, 1, -1, 2, -2] : [0];
    bul(c, h[0][3]).forEach(function (p) {
      for (var d = 0; d < 4; d++) for (var m = 1; m > -2; m -= 2) {
        var f = YON[d], n = 0, l = []; for (var i = 0; i < h.length; i++) { var s = h[i][0] * m - h[0][0] * m, u = h[i][1] - h[0][1], g = h[i][2] - h[0][2], x = p[0] + f[0] * g - f[1] * s, z = p[2] + f[1] * g + f[0] * s, ok = false; for (var q = 0; q < oy.length && !ok; q++) if (uyar(c, x, p[1] + u + oy[q], z, h[i][3])) { ok = true; l.push([x, p[1] + u + oy[q], z]); } if (ok) n++; }
        if (n === h.length) say[an(p[0], p[1], p[2])] = 1; if (n > en) { en = n; yer = l; }
      }
    });
    if (hepsi) return Object.keys(say).length; c.yer = yer; return en;
  }
  function sek(h, esnek) { return function (c) { return [kalip(c, h, esnek), h.length]; }; }
  /* Sıra: desen (küme listesi) n blok boyunca tekrar eder; dik: yukarı doğru */
  function dizi(c, desen, n, dik) {
    var en = 0; bul(c, desen[0]).forEach(function (p) { (dik ? [[0, 1, 0]] : YON.map(function (f) { return [f[0], 0, f[1]]; })).forEach(function (f) { var y = p[1], l = [p], i = 1; for (; i < n; i++) { var x = p[0] + f[0] * i, z = p[2] + f[2] * i, k = desen[i % desen.length], ok = false; (dik ? [i] : [0, 1, -1]).some(function (o) { var Y = (dik ? p[1] : y) + o; if (uyar(c, x, Y, z, k)) { ok = true; if (!dik) y = Y; l.push([x, Y, z]); return true; } }); if (!ok) break; } if (i > en) { en = i; c.yer = l; } }); });
    return en;
  }
  function sira(desen, n, dik) { return function (c) { return [dizi(c, desen, n, dik), n]; }; }
  function yan(c, a, k, dort) { // a'nın yanında (altı üstü de) k var mı; dönen: en çok komşu sayısı
    var en = 0; bul(c, a).forEach(function (p) { var n = 0; YON.concat(dort ? [] : [null, undefined]).forEach(function (f) { var y = f ? 0 : f === null ? 1 : -1; if (uyar(c, p[0] + (f ? f[0] : 0), p[1] + y, p[2] + (f ? f[1] : 0), k)) n++; }); en = Math.max(en, n); }); return en;
  }
  function olay(ad, n) { return function (c) { return [c.n[ad] || 0, n || 1]; }; }
  function tane(k, n) { return function (c) { return [kac(c, k), n]; }; }
  function ve() { var l = [].slice.call(arguments); return function (c) { var a = 0, b = 0; l.forEach(function (f) { var r = f(c); a += Math.min(r[0], r[1]); b += r[1]; }); return [a, b]; }; }
  function ustunde(c, p) { return Math.abs(c.P.x - p[0] - 0.5) < 0.9 && Math.abs(c.P.z - p[2] - 0.5) < 0.9 && Math.abs(c.P.y - p[1] - 1) < 1.3; }
  function gec(a, b) { return function (c) { var o = c.a; if (bul(c, a).some(function (p) { return ustunde(c, p); })) o.g = 1; if (o.g && bul(c, b).some(function (p) { return ustunde(c, p); })) o.h = 1; return [(o.g || 0) + (o.h || 0), 2]; }; } // önce a'ya, sonra b'ye bas
  function bagli(c, a, b, yol, enCok) { // a'dan b'ye yol bloklarıyla kesintisiz gidiliyor mu
    var B = benim(c), en = 0; bul(c, a).forEach(function (p) { var g = {}, l = [[p, 0]]; g[an(p[0], p[1], p[2])] = 1; while (l.length) { var o = l.shift(), q = o[0]; YON.forEach(function (f) { [0, 1, -1].forEach(function (u) { var x = q[0] + f[0], y = q[1] + u, z = q[2] + f[1], k = an(x, y, z); if (g[k] || !B[k]) return; g[k] = 1; var t = ana(c.b(x, y, z)); if (b.indexOf(t) >= 0) { if (o[1] && (!en || o[1] < en)) en = o[1]; return; } if (yol.indexOf(t) >= 0) l.push([[x, y, z], o[1] + 1]); }); }); } });
    return en;
  }
  function kapsa(c, f) { return Object.keys(c.s).filter(function (k) { var p = k.split(',').map(Number); return ana(c.b(p[0], p[1], p[2])) === 109 && f(c.s[k]); }).length; }
  function para(n) { return function (c) { var en = 0; kapsa(c, function (l) { for (var i = 0; i < l.length; i += 2) if (l[i] === 305) en = Math.abs(l[i + 1] - n) < Math.abs(en - n) ? l[i + 1] : en; return false; }); return [en === n ? n : Math.min(en, n - 1), n]; }; }
  function yalniz(kume, n) { return function (l) { var ok = l.length >= n * 2; for (var i = 0; i < l.length; i += 2) if (kume.indexOf(l[i]) < 0) ok = false; return ok; }; }
  function dolgu(w, h, d, k, oyuk) { var l = []; for (var y = 0; y < h; y++) for (var z = 0; z < d; z++) for (var x = 0; x < w; x++) l.push([x, y, z, oyuk && oyuk(x, y, z) ? 0 : k]); return l; }
  function resim(r, h) { var l = []; r.forEach(function (s, i) { s.split('').forEach(function (k, x) { l.push([x, r.length - 1 - i, 0, h[k]]); }); }); return l; }
  function yanik(b) { return b === 233; } function sonuk(b) { return b === 232; }
  function ikili(s) { return s.split('').map(function (k, i) { return [i * 2, 0, 0, k === '1' ? yanik : sonuk]; }); }
  function katla(l, n, ad) { var h = []; for (var i = 0; i < n; i++) l.forEach(function (c) { h.push([c[0] + ad * i, c[1], c[2], c[3]]); }); return h; }

  /* Renk ve blok kısaltmaları */
  var KIR = [48], SAR = [50], YES = [52], MAV = [54], BEY = [58], SIY = [59], RENK = [], CIT = [125], KOL = [226], KAB = [224], LAM = [232], CICEK = [36, 37, 38], OTUR = [144, 164, 168], ISIK = [20, 65, 138, 206, 232], YEMEK = [320, 321, 322, 323, 326, 329, 203, 204], ALET = [301, 302, 311, 312, 313, 314];
  for (var r_ = 48; r_ <= 61; r_++) RENK.push(r_);
  function trafik(n) { var l = [], R = [KIR, SAR, YES]; for (var i = 0; i < n; i++) l.push([i * 2, 0, 0, KOL], [i * 2, 0, 1, LAM], [i * 2, 0, 2, R[i]]); return l; }
  function merdiven(n) { var l = []; for (var i = 0; i < n; i++) { for (var y = 0; y <= i; y++) l.push([i, y, 0, null]); l.push([i, i + 1, 0, 0]); } return l; }
  var CERCEVE = (function () { var l = []; for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) if (!i || !j || i === 4 || j === 4) l.push([i, 0, j, [125, 126]]); return l; })();
  var YUZ = { s: SAR.concat(SIY), y: SAR, k: SIY }, YUZ1 = ['sssss', 'sssss', 'sssss', 'sssss', 'sssss'], YUZ2 = ['sssss', 'ykyky', 'sssss', 'sssss', 'sssss'], YUZ3 = ['yyyyy', 'ykyky', 'yyyyy', 'ykkky', 'yyyyy'];
  var DIREK = [[0, 0, 0, CIT], [0, 1, 0, CIT], [0, 2, 0, [20]]];

  /* ---------- Görevler. konu: [[ders kodu, oturum no, …], …] · cubuk: başlayınca çubuğa gelenler
     adım: { s söz, ip ipucu, f denetim } ya da { soru, c şıklar, d doğru, n açıklama } ya da { s, tamam düğme yazısı } */
  var AT = 'ozelislemvealgoritmaatol', A4 = 'ozelislemvealgoritma';
  var G = [
    { id: 'sira', ad: 'Sırayla çiftçi', ne: 'Algoritma, bir işi bitiren sıralı adımlardır.', konu: [[AT, 1, 8], [A4, 1], ['robotik', 5]], cubuk: [311, 213, 312, 216, 219, 125, 20, 16, 52], adim: [
      { s: 'Çapayı seç, toprağa ya da çimene sağ tıkla. Tarla açılsın.', ip: 'Çapa çubukta 1. gözde. Çimenin üstünde ot varsa da olur.', f: olay('tarla') },
      { s: 'Buğday tohumunu tarlaya ek.', ip: 'Tohum 2. gözde. Tarlanın üstüne sağ tıkla.', f: olay('ek') },
      { s: 'Sulama kabıyla ekini iki kez sula.', ip: 'Sulama kabı 3. gözde. Her sulamada ekin biraz büyür.', f: olay('sula', 2) },
      { s: 'Sararan buğdaya sağ tıkla, topla.', f: olay('hasat') },
      { soru: 'Tohumu ekmeden sulasaydın ne olurdu?', c: ['Buğday yine çıkardı', 'Sulanacak ekin olmazdı', 'Tarla ağaca dönerdi'], d: 1, n: 'Aynı adımlar yanlış sırada işe yaramaz. Algoritmada sıra önemlidir.' },
      { s: 'Aynı algoritmayı üç yeni ekinde uygula: kaz, ek, sula, topla.', ip: 'Havuç ve domates tohumu da çubukta. Toplanan yerde yeni ekin kendiliğinden başlar, onu da sulayabilirsin.', f: olay('hasat', 3) }] },
    { id: 'komut', ad: 'Net komut ver', ne: 'Robot yalnız söyleneni yapar. Komutun yönü ve sayısı belli olmalı.', konu: [[AT, 2], [A4, 2], ['mbot', 3]], cubuk: [48, 54, 50, 58, 16, 18, 20, 125, 52], adim: [
      { s: 'Düz bir yer bul. Başlangıç için yere kırmızı blok koy.', f: tane(KIR, 1) },
      { s: 'Komut: "Kırmızıdan 5 adım ileri git." 5. adıma mavi blok koy.', ip: 'Kırmızının yanındaki kare 1. adım. Kırmızı ile mavinin arasında 4 boş kare kalır.', f: sek([[0, 0, 0, KIR], [0, 0, 5, MAV]], true) },
      { s: 'Komut: "Dön, 3 adım git." Maviden yana 3. adıma sarı blok koy.', ip: 'Mavinin sağına ya da soluna say. Arada 2 boş kare kalır.', f: sek([[0, 0, 0, KIR], [0, 0, 5, MAV], [3, 0, 5, SAR]], true) },
      { soru: 'Hangisi net bir komuttur?', c: ['Biraz git', 'Şuraya doğru yürü', '5 adım ileri git'], d: 2, n: 'Yönü de sayısı da belli. Robot bunu her seferinde aynı yapar.' },
      { s: 'Yolu kendin dene: önce kırmızıya, sonra sarıya bas.', f: gec(KIR, SAR) }] },
    { id: 'yol', ad: 'Oklarla yol döşe', ne: 'Ok dizisi, adımların kısa yazılışıdır.', konu: [[AT, 3, 4], [A4, 5]], cubuk: [48, 58, 52, 54, 16, 18, 20, 125, 50], adim: [
      { s: 'Düz bir yere kırmızı blok koy. Burası başlangıç.', f: tane(KIR, 1) },
      { s: 'Oklar: ↑ ↑ ↑   Kırmızıdan ileri doğru 3 beyaz blok döşe.', f: sek([[0, 0, 0, KIR], [0, 0, 1, BEY], [0, 0, 2, BEY], [0, 0, 3, BEY]], true) },
      { s: 'Oklar: → →   Son beyazdan yana dön, 2 beyaz daha döşe.', ip: 'Sağa ya da sola olabilir, ikisi de kabul.', f: sek([[0, 0, 0, KIR], [0, 0, 1, BEY], [0, 0, 2, BEY], [0, 0, 3, BEY], [1, 0, 3, BEY], [2, 0, 3, BEY]], true) },
      { s: 'Oklar: ↑ ↑   Yine ileri: önce beyaz, sonra bitiş için yeşil koy.', ip: 'İlk baştaki yöne dön. Bir beyaz, ucuna bir yeşil.', f: sek([[0, 0, 0, KIR], [0, 0, 1, BEY], [0, 0, 2, BEY], [0, 0, 3, BEY], [1, 0, 3, BEY], [2, 0, 3, BEY], [2, 0, 4, BEY], [2, 0, 5, YES]], true) },
      { soru: 'Bu yolu oklarla nasıl yazarsın?', c: ['↑ ↑ ↑ → → ↑ ↑', '→ → ↑ ↑', '↑ → ↑ → ↑ →'], d: 0, n: 'Yedi ok, yedi adım. Bu ok dizisi yolun programıdır.' },
      { s: 'Programı çalıştır: kırmızıdan yeşile kadar yürü.', f: gec(KIR, YES) }] },
    { id: 'kisa', ad: 'En kısa yol', ne: 'Hedefe birçok yol gider. En az adımlı olan en verimlisidir.', konu: [[AT, 5], [A4, 6, 8]], cubuk: [48, 52, 58, 18, 16, 125, 20, 54, 50], adim: [
      { s: 'Kırmızı blok koy. 4 adım ileri, 3 adım yana sayıp yeşil blok koy.', ip: 'Önce ileri 4 kare say, sonra yana 3 kare. Tam oraya yeşili koy.', f: sek([[0, 0, 0, KIR], [3, 0, 4, YES]], true) },
      { s: 'Kırmızıyı yeşile beyaz bloklarla bağla.', ip: 'Bloklar yan yana değmeli, çapraz olmaz.', f: function (c) { var n = bagli(c, KIR, YES, BEY); return [n ? 1 : 0, 1]; } },
      { s: 'En kısa yolu bul: arada en çok 6 beyaz kalsın.', ip: 'Hiç geri dönmeden, yalnız yeşile yaklaşan adımlar at. Fazla blokları kır.', f: function (c) { var n = bagli(c, KIR, YES, BEY); return [n && n <= 6 && kac(c, BEY) <= 6 ? 1 : 0, 1]; } },
      { soru: '6 beyazla başka bir yol daha döşenebilir mi?', c: ['Evet, uzunluğu aynı başka yollar da var', 'Hayır, yalnız bir yol var'], d: 0, n: 'Önce ileri ya da önce yana gidebilirsin. İkisi de 7 adımdır, ikisi de en kısadır.' }] },
    { id: 'hata', ad: 'Bozuk devreyi onar', ne: 'Hata ayıklama: dene, nerede bozulduğunu bul, düzelt, yeniden dene.', konu: [[AT, 6, 13, 23], [A4, 3], ['mbot', 23], ['tasarim', 18]], cubuk: [226, 224, 232, 18, 16, 54, 20, 52, 48], adim: [
      { s: 'Bilerek hatalı bir devre kur. Bir sırada: kol, 2 kablo, 1 boşluk, lamba.', ip: 'Düz yerde diz. Kablodan sonra bir kare boş bırak, sonra düzenek lambasını koy.', f: sek([[0, 0, 0, KOL], [0, 0, 1, KAB], [0, 0, 2, KAB], [0, 0, 4, LAM], [0, 0, 3, 0]], true) },
      { s: 'Dene: kola sağ tıkla. Lamba yanıyor mu?', f: olay('kol_ac') },
      { soru: 'Lamba yanmadı. Sebebi ne?', c: ['Kol bozuk', 'Kablo bir yerde kopuk', 'Lamba çok uzakta kaldığı için'], d: 1, n: 'Elektrik boşluğu geçemez. Hatanın yerini buldun.' },
      { s: 'Düzelt: boşluğa kablo koy, lamba yansın.', ip: 'Kol kapalıysa yeniden aç.', f: olay('lamba_yan') },
      { s: 'Yeniden dene: kolu bir kapat, bir aç.', f: ve(olay('kol_kap'), olay('kol_ac')) }] },
    { id: 'piksel', ad: 'Piksel gülen yüz', ne: 'Ekrandaki her resim küçük renkli karelerden oluşur. Her kare bir pikseldir.', konu: [[AT, 7], [A4, 22], ['robotik', 17]], cubuk: [50, 59, 58, 48, 54, 52, 57, 49, 56], adim: [
      { s: 'Sarı bloklarla 5 geniş, 5 yüksek bir duvar yap.', ip: 'Hızlı yolu: Doldur düğmesi. Bir köşeye, sonra karşı köşeye koy.', f: sek(resim(YUZ1, YUZ)) },
      { s: 'Gözler: üstten 2. sırada, soldan 2. ve 4. sarıyı kır, yerine siyah koy.', f: sek(resim(YUZ2, YUZ)) },
      { s: 'Ağız: alttan 2. sırada ortadaki 3 kareyi siyah yap.', f: sek(resim(YUZ3, YUZ)) },
      { soru: 'Bu resimde kaç piksel var?', c: ['5', '10', '25'], d: 2, n: '5 sıra, her sırada 5 kare: 25 piksel.' },
      { s: 'Şimdi kendi resmini yap: en az 20 yeni blok ve 3 ayrı renk.', ip: 'Kalp, çiçek, adının ilk harfi… Uzaklaşınca daha iyi görünür.', f: function (c) { var l = bul(c, RENK), g = {}; l.forEach(function (p) { g[c.b(p[0], p[1], p[2])] = 1; }); return [Math.min(20, Math.max(0, l.length - 25)) + Math.min(3, Object.keys(g).length), 23]; } }] },
    { id: 'desen', ad: 'Desen ve döngü', ne: 'Tekrar eden bölümü bulursan uzun işi kısa anlatırsın: "Şunu 4 kez tekrarla."', konu: [[AT, 9, 10, 16], [A4, 13, 21]], cubuk: [50, 54, 48, 58, 52, 57, 20, 125, 16], adim: [
      { s: 'Yan yana diz: sarı, mavi, sarı, mavi.', f: sira([SAR, MAV], 4) },
      { s: '"Sarı, mavi" bölümünü 4 kez tekrarla: toplam 8 blok.', ip: 'Aynı sırayı uzat.', f: sira([SAR, MAV], 8) },
      { s: 'Yeni desen: kırmızı, kırmızı, beyaz. Bunu 3 kez tekrarla.', ip: 'Başka bir yerde başla. Toplam 9 blok.', f: sira([KIR, KIR, BEY], 9) },
      { soru: 'Son desende tekrar eden bölüm kaç blok?', c: ['2', '3', '9'], d: 1, n: 'Üç bloğu 3 kez tekrarladın: 3 × 3 = 9. Programda buna döngü denir.' }] },
    { id: 'icice', ad: 'Döngü içinde döngü', ne: 'Bir sıra bir döngüdür. Sıraları tekrarlamak onun dışındaki ikinci döngüdür.', konu: [[A4, 15]], cubuk: [50, 54, 58, 48, 52, 125, 20, 16, 18], adim: [
      { s: 'İçteki döngü: yan yana 4 sarı blok koy.', f: sira([SAR], 4) },
      { s: 'Dıştaki döngü: aynı sırayı 3 kez yap. 3 sıra, her sırada 4 sarı.', ip: 'Sıralar birbirine değsin, düz bir halı gibi olsun.', f: sek(dolgu(4, 1, 3, SAR)) },
      { soru: 'Toplam kaç blok koydun?', c: ['7', '12', '34'], d: 1, n: 'Dıştaki 3 kez, içteki 4 kez: 3 × 4 = 12.' },
      { s: 'Bir döngü daha ekle: aynı halının üstüne 2. katı koy.', ip: 'Toplam 24 sarı blok olacak.', f: sek(dolgu(4, 2, 3, SAR)) }] },
    { id: 'kare', ad: 'Tekrarla, kare çiz', ne: 'Kenar yap, dön. Bunu 4 kez tekrarlayınca kare çıkar.', konu: [[AT, 12], ['mbot', 4]], cubuk: [125, 126, 20, 36, 37, 222, 312, 16, 54], adim: [
      { s: 'İlk kenar: yan yana 5 çit koy.', f: sira([[125, 126]], 5) },
      { s: 'Dön ve tekrarla: 4 kenarlı bir çit kare yap. Her kenar 5 çit.', ip: 'Köşedeki çit iki kenarda ortaktır. Toplam 16 çit eder.', f: sek(CERCEVE) },
      { soru: '"Kenar yap, dön" komutunu kaç kez tekrarladın?', c: ['2', '4', '16'], d: 1, n: 'Kare 4 kenarlıdır. Robot da kareyi böyle çizer: 4 kez "ileri git, dön".' },
      { s: 'İçeri girebilmek için bir çiti kır, yerine çit kapısı koy.', f: ve(tane([126], 1), sek(CERCEVE)) }] },
    { id: 'muzik', ad: 'Ritmi kodla', ne: 'Şarkıların nakaratı da bir döngüdür: aynı notalar yeniden çalar.', konu: [[AT, 11, 15], [A4, 14], ['mbot', 6]], cubuk: [33, 228, 226, 224, 232, 48, 54, 50, 20], adim: [
      { s: 'Yan yana 4 nota taşı koy.', f: sira([[33]], 4) },
      { s: 'Her taşa sağ tıkla, sesini dinle.', ip: 'Yan yana taşların sesi farklıdır.', f: olay('nota', 4) },
      { s: 'Bir taşın yanına düğme koy ve düğmeye bas.', f: function (c) { return [(yan(c, [228], [33]) ? 1 : 0) + Math.min(1, c.n.dugme || 0), 2]; } },
      { s: 'Dört taşı sırayla çal ve bunu 3 kez tekrarla.', ip: 'Taşların üstünde yürürsen de çalar.', f: olay('nota', 12) },
      { soru: 'Aynı ezgiyi 3 kez çalmak için en kısa komut hangisi?', c: ['Ezgiyi üç kez alt alta yazmak', '"3 kez tekrarla: ezgi"', 'Çok hızlı çalmak'], d: 1, n: 'Döngü, uzun programı kısaltır.' }] },
    { id: 'kadar', ad: 'Taşa kadar kaz', ne: '"… olana kadar tekrarla": kaç kez olacağını baştan bilmezsin, şart olunca durursun.', konu: [[AT, 14]], cubuk: [18, 54, 134, 20, 16, 48, 50, 52, 125], adim: [
      { s: 'Çimenli bir yerde aşağı doğru kaz. Taş çıkana kadar tekrarla.', ip: 'Tam altını değil önünü kazarsan çukura düşmezsin. Gri blok taştır, onu da kır.', f: olay('tas') },
      { soru: 'Kazmayı ne zaman bıraktın?', c: ['10 kez kazınca', 'Taş çıkınca', 'Yorulunca'], d: 1, n: 'Şart "taş çıktı" idi. Şart gerçekleşince döngü biter.' },
      { s: 'Yeni şart: üst üste 6 blok olana kadar kule dik.', f: sira([null], 6, true) },
      { soru: '"6 blok olana kadar" ile "6 kez tekrarla" burada aynı sonucu verir mi?', c: ['Evet, ikisi de 6 blok eder', 'Hayır, biri hiç durmaz'], d: 0, n: 'Kulede verir. Ama taşa kaç blok kaldığını bilmiyordun; orada yalnız "olana kadar" işe yarardı.' }] },
    { id: 'eger', ad: 'Eğer, değilse', ne: 'Eğer kol açıksa bir lamba, değilse öbür lamba yanar.', konu: [[AT, 17, 18, 19, 24], [A4, 9, 10], ['robotik', 28]], cubuk: [226, 232, 237, 224, 228, 18, 54, 48, 20], adim: [
      { s: 'EĞER: kolu yere koy, hemen yanına düzenek lambası koy.', f: function (c) { return [yan(c, KOL, LAM, true) ? 1 : 0, 1]; } },
      { s: 'Kolu aç. Kol açıksa lamba yanar.', f: olay('lamba_yan') },
      { s: 'DEĞİLSE: kolun öbür yanına DEĞİL bloğu, onun üstüne bir lamba koy.', ip: 'DEĞİL bloğu çıkışını üstünden verir. Kola yandan değmeli.', f: function (c) { return [(yan(c, [237], KOL, true) ? 1 : 0) + (kalip(c, [[0, 0, 0, [237]], [0, 1, 0, LAM]]) === 2 ? 1 : 0), 2]; } },
      { s: 'Kolu birkaç kez aç, kapat. Hangi lamba ne zaman yanıyor?', f: ve(olay('kol_ac'), olay('kol_kap')) },
      { soru: 'Kol açık DEĞİLSE hangi lamba yanar?', c: ['DEĞİL bloğunun üstündeki', 'Kolun yanındaki', 'İkisi birden'], d: 0, n: 'Aynı anda yalnız biri yanar. EĞER ile DEĞİLSE böyle çalışır.' }] },
    { id: 've', ad: 'VE kapısı', ne: 'VE: bütün şartlar birden doğruysa sonuç doğrudur.', konu: [[AT, 20], [A4, 11]], cubuk: [234, 226, 232, 224, 237, 18, 54, 48, 20], adim: [
      { s: 'VE bloğunu koy. İki yanına birer kol koy.', ip: 'Kollar bloğa yandan değmeli.', f: function (c) { return [kac(c, [234]) ? 1 + Math.min(2, yan(c, [234], KOL, true)) : 0, 3]; } },
      { s: 'VE bloğunun üstüne düzenek lambası koy.', f: sek([[0, 0, 0, [234]], [0, 1, 0, LAM]]) },
      { s: 'Yalnız bir kolu aç. Lambaya bak.', f: olay('kol_ac') },
      { soru: 'Bir kol açık, öbürü kapalı. Lamba neden yanmıyor?', c: ['İki şart da doğru olmalı', 'Kol yanlış renkte', 'Lamba bozuk'], d: 0, n: 'VE, bütün girişler açıkken çalışır.' },
      { s: 'Şimdi iki kolu da aç, lamba yansın.', f: olay('lamba_yan') }] },
    { id: 'kilit', ad: 'İki anahtarlı kilit', ne: 'Güçlü şifrenin yanına ikinci bir onay eklenirse hesap daha güvenli olur.', konu: [['dijital', 5], [A4, 30]], cubuk: [234, 226, 232, 48, 54, 224, 18, 20, 52], adim: [
      { s: 'Kilidi kur: VE bloğunu koy, iki yanına birer kol koy.', ip: 'Bir kol şifren, öbürü telefonuna gelen onay olsun.', f: function (c) { return [kac(c, [234]) ? 1 + Math.min(2, yan(c, [234], KOL, true)) : 0, 3]; } },
      { s: 'VE bloğunun üstüne lamba koy. Lamba yanarsa kilit açılmış demektir.', f: sek([[0, 0, 0, [234]], [0, 1, 0, LAM]]) },
      { s: 'Biri şifreni öğrendi: yalnız bir kolu aç.', f: olay('kol_ac') },
      { soru: 'Kilit açıldı mı?', c: ['Hayır, ikinci onay eksik', 'Evet, şifre yeter'], d: 0, n: 'İkinci onay sende olduğu için hesabın korunur. Yine de şifreni kimseye söyleme.' },
      { s: 'Sen gel: iki kolu da aç, kilit açılsın.', f: olay('lamba_yan') },
      { soru: 'Hangi şifre daha güçlü?', c: ['123456', 'Adın ve doğum yılın', 'Uzun; harf, rakam ve işaret karışık'], d: 2, n: 'Uzun ve tahmin edilmesi zor olan güçlüdür.' }] },
    { id: 'alarm', ad: 'Sensörlü alarm', ne: 'Sensör bir şeyi fark eder, devre buna göre çalışır.', konu: [['robotik', 29, 30], ['mbot', 9, 21]], cubuk: [230, 224, 232, 33, 18, 77, 226, 20, 54], adim: [
      { s: 'Basma levhasını koy, yanından 2 kablo ve bir lamba uzat.', f: sek([[0, 0, 0, [230]], [0, 0, 1, KAB], [0, 0, 2, KAB], [0, 0, 3, LAM]], true) },
      { s: 'Levhanın üstüne çık, lamba yansın.', ip: 'Uçuyorsan önce yere in.', f: olay('lamba_yan') },
      { s: 'Ses ekle: kablonun ya da levhanın yanına nota taşı koy, yeniden bas.', f: function (c) { return [(Math.max(yan(c, [33], KAB), yan(c, [33], [230])) ? 1 : 0) + Math.min(1, c.n.nota || 0), 2]; } },
      { soru: 'Levha bu devrede hangi parçanın işini yapıyor?', c: ['Sensör', 'Motor', 'Pil'], d: 0, n: 'Üstüne basıldığını fark edip haber veriyor. Mesafe ve hareket sensörü de böyle haber verir.' },
      { s: 'Alarmı bir evin girişine kur: yanına kapı koy.', f: tane([77, 93], 1) }] },
    { id: 'sirala', ad: 'Kuleleri sırala', ne: 'Sıralama: sayıları küçükten büyüğe dizmek.', konu: [[AT, 21], [A4, 27, 28]], cubuk: [54, 50, 48, 58, 52, 18, 16, 20, 125], adim: [
      { s: 'Düz bir yerde yan yana 3 kule yap: boyları 1, 2 ve 3 blok.', ip: 'Merdiven gibi görünür.', f: sek(merdiven(3)) },
      { s: 'Sırayı uzat: 1, 2, 3, 4, 5.', f: sek(merdiven(5)) },
      { soru: 'Yan yana iki kuleden soldaki daha uzunsa küçükten büyüğe dizmek için ne yaparsın?', c: ['Yerlerini değiştiririm', 'İkisini de yıkarım', 'Hiçbir şey yapmam'], d: 0, n: 'Yan yana olanları karşılaştırıp gerekirse yer değiştirmek, bilgisayarın da kullandığı bir sıralama yoludur.' }] },
    { id: 'degisken', ad: 'Sandık bir değişken', ne: 'Değişken, içindeki sayı değişebilen adlı bir kutudur.', konu: [[AT, 25, 26], [A4, 17, 18], ['robotik', 11, 12]], cubuk: [109, 305, 306, 54, 48, 16, 18, 20, 310], adim: [
      { s: 'Bir sandık koy. Adı "puan" olsun.', f: tane([109], 1) },
      { s: 'Sandığı aç, içine 5 altın para koy. puan = 5', ip: 'Sandığa sağ tıkla, alttaki paraya 5 kez dokun.', f: para(5) },
      { s: 'Yıldız topladın! Puanı 3 artır: puan = 8', f: para(8) },
      { s: 'Engele çarptın. Puanı 2 azalt: puan = 6', ip: 'Sandığın içindeki paraya dokununca bir tane alırsın.', f: para(6) },
      { soru: 'puan 6 iken "puanı 4 artır" dersen puan kaç olur?', c: ['4', '10', '64'], d: 1, n: 'Kutunun adı aynı kaldı, içindeki sayı değişti: 6 + 4 = 10.' }] },
    { id: 'takas', ad: 'Üçüncü kutuyla takas', ne: 'İki değişkenin içini değiştirmek için boş bir üçüncü kutu gerekir.', konu: [[A4, 20]], cubuk: [109, 329, 321, 48, 54, 58, 16, 20, 18], adim: [
      { s: 'Üç sandık koy: A, B ve boş C.', ip: 'Yanlarına kırmızı, mavi, beyaz blok koyarsan karışmaz.', f: tane([109], 3) },
      { s: 'A sandığına bir elma, B sandığına bir havuç koy.', f: function (c) { var a = kapsa(c, yalniz([329], 1)), b = kapsa(c, yalniz([321], 1)); if (a && b) { c.o.ilk = {}; Object.keys(c.s).forEach(function (k) { if (yalniz([329], 1)(c.s[k])) c.o.ilk.e = k; if (yalniz([321], 1)(c.s[k])) c.o.ilk.h = k; }); } return [(a ? 1 : 0) + (b ? 1 : 0), 2]; } },
      { s: 'Elmayı C sandığına taşı. A boş kalsın.', ip: 'Elmayı al, C sandığını aç ve koy. A\'da başka elma kalmasın.', f: function (c) { var i = c.o.ilk || {}, d = Object.keys(c.s).some(function (k) { return k !== i.e && k !== i.h && yalniz([329], 1)(c.s[k]); }); return [(d ? 1 : 0) + (!(c.s[i.e] || []).length ? 1 : 0), 2]; } },
      { s: 'Havucu A\'ya, C\'deki elmayı B\'ye koy. Takas tamam.', f: function (c) { var i = c.o.ilk || {}; return [(yalniz([321], 1)(c.s[i.e] || []) ? 1 : 0) + (yalniz([329], 1)(c.s[i.h] || []) ? 1 : 0), 2]; } },
      { soru: 'C sandığı neden gerekliydi?', c: ['Süs için', 'Elmayı bir süre saklamak için', 'Havuç sığmadığı için'], d: 1, n: 'Programcılar buna geçici değişken der.' }] },
    { id: 'fonk', ad: 'Sokak lambası fonksiyonu', ne: 'Fonksiyon, bir kez tarif edip adıyla çağırdığın iştir.', konu: [[AT, 27, 28], ['tasarim', 13]], cubuk: [125, 20, 54, 58, 16, 18, 36, 37, 144], adim: [
      { s: 'lamba() tarifini yap: üst üste 2 çit, en üste fener.', f: sek(DIREK) },
      { s: 'lamba() işini 3 kez daha çağır: toplam 4 sokak lambası.', ip: 'Hepsi aynı tarifle: 2 çit, 1 fener.', f: function (c) { return [kalip(c, DIREK, false, true), 4]; } },
      { soru: 'Fonksiyon ne işe yarar?', c: ['Aynı tarifi baştan yazmadan yeniden kullanmaya', 'Bilgisayarı kapatmaya', 'Lambayı daha parlak yapmaya'], d: 0, n: 'Tarif bir tane, çağırmak kolay.' },
      { s: 'Lambaların arasına yol döşe: en az 6 kesme taş.', f: tane([18], 6) }] },
    { id: 'trafik', ad: 'Trafik lambası', ne: 'Işıklar belli bir sırayla yanar, sıra hiç bozulmaz.', konu: [['robotik', 27], ['mbot', 5]], cubuk: [226, 232, 48, 50, 52, 18, 224, 20, 59], adim: [
      { s: 'Bir sırada: kol, lamba, kırmızı blok. Bu kırmızı ışık.', ip: 'Önde kol, ortada lamba, arkada renk.', f: sek(trafik(1), true) },
      { s: 'Birer kare boşluk bırakıp yanına sarıyı ve yeşili de kur.', ip: 'Aradaki boşluk önemli: kollar birbirine değmesin.', f: sek(trafik(3), true) },
      { s: 'Sırayla yak: kırmızıyı aç, kapat. Sarıyı aç, kapat. Yeşili aç.', f: ve(olay('lamba_yan', 3), olay('lamba_son', 2)) },
      { soru: 'Araçlar hangi ışıkta geçer?', c: ['Kırmızı', 'Yeşil', 'Sarı'], d: 1, n: 'Gerçek trafik lambasında kolların işini bir program yapar.' }] },
    { id: 'devre', ad: 'İlk elektrik devren', ne: 'Devrede bir kaynak, bir yol ve çalışan bir parça olur.', konu: [['robotik', 25, 26]], cubuk: [226, 224, 232, 18, 54, 20, 228, 16, 48], adim: [
      { s: 'Bir sırada: kol, 3 kablo, lamba.', f: sek([[0, 0, 0, KOL], [0, 0, 1, KAB], [0, 0, 2, KAB], [0, 0, 3, KAB], [0, 0, 4, LAM]], true) },
      { s: 'Kolu aç, lamba yansın.', f: olay('lamba_yan') },
      { s: 'Aynı kabloya ikinci bir lamba bağla.', ip: 'Yeni lamba kablolardan birine yandan değsin.', f: function (c) { return [Math.min(2, bul(c, LAM).filter(function (p) { return YON.some(function (f) { return uyar(c, p[0] + f[0], p[1], p[2] + f[1], KAB); }); }).length), 2]; } },
      { soru: 'Aradan bir kablo çıkarırsan ne olur?', c: ['Lambalar daha parlak yanar', 'Yol kesilir, arkasındaki lamba söner', 'Hiçbir şey olmaz'], d: 1, n: 'Elektrik kesintisiz yol ister.' },
      { s: 'Dene: bir kabloyu kır, sonra yerine koy.', f: ve(olay('lamba_son'), olay('lamba_yan')) }] },
    { id: 'kopru', ad: 'Köprü: yap, dene, geliştir', ne: 'İlk deneme (prototip) kusursuz olmaz. Denersin, eksiğini görür, geliştirirsin.', konu: [['tasarim', 11, 12, 16, 19, 20, 29, 31, 32]], cubuk: [16, 125, 66, 18, 20, 113, 54, 48, 50], adim: [
      { s: 'Prototip: çukurun ya da suyun üstüne 8 tahta uzunluğunda köprü yap.', ip: 'Bir tahta koy, ucuna yenisini ekle. Eğilerek (Shift) kenardan düşmezsin.', f: sira([[16]], 8) },
      { s: 'Dene: köprünün bir ucundan öbür ucuna yürü.', f: function (c) { var n = dizi(c, [[16]], 8), y = c.yer || [], a = c.a; if (n < 8) return [0, 2]; if (ustunde(c, y[0])) a.g = 1; if (ustunde(c, y[7])) a.h = 1; return [(a.g || 0) + (a.h || 0), 2]; } },
      { soru: 'Yürürken hangi eksiği gördün?', c: ['Kenarı yok, düşebilirim', 'Eksiği yok, bitti', 'Tahta çok pahalı'], d: 0, n: 'Kullanan kişinin yaşadığı zorluğu görmek, geliştirmenin ilk adımıdır.' },
      { s: 'Geliştir: köprünün yanlarına en az 10 çit koy.', ip: 'Çiti tahtanın üstüne koymak için köprüyü önce genişletebilirsin.', f: tane(CIT, 10) },
      { s: 'Bir geliştirme daha senden: ışık ekle.', f: tane(ISIK, 2) }] },
    { id: 'rampa', ad: 'Engelsiz giriş', ne: 'Evrensel tasarım: herkes aynı kapıdan rahatça girebilsin.', konu: [['tasarim', 21]], cubuk: [18, 67, 77, 58, 19, 20, 125, 36, 144], adim: [
      { s: 'Yerden 1 blok yüksek bir giriş yap: en az 6 kesme taş, 3 geniş 2 derin.', f: sek(dolgu(3, 1, 2, [18])) },
      { s: 'Rampa: girişin önüne yan yana 2 taş basamak koy.', ip: 'Taş basamak yarım blok yüksektir, tekerlek takılmadan çıkar.', f: function (c) { var n = 0; bul(c, [67]).forEach(function (p) { if (YON.some(function (f) { return uyar(c, p[0] + f[0], p[1], p[2] + f[1], [18]); })) n++; }); return [Math.min(2, n), 2]; } },
      { s: 'Girişin üstüne bir kapı koy.', f: tane([77, 93], 1) },
      { soru: 'Rampa kimlerin işini kolaylaştırır?', c: ['Yalnız tekerlekli sandalye kullananların', 'Tekerlekli sandalye, bebek arabası ve bavulu olan herkesin', 'Kimsenin'], d: 1, n: 'Bir kişi için yapılan iyi tasarım çoğu zaman herkese yarar.' },
      { s: 'Rampadan girişe kadar zıplamadan yürü.', f: gec([67], [18]) }] },
    { id: 'yesil', ad: 'Yeşil bahçe', ne: 'Çevre dostu tasarım doğaya yer açar.', konu: [['tasarim', 14, 22]], cubuk: [222, 312, 36, 37, 38, 144, 63, 125, 20], adim: [
      { s: 'Aralıklı 3 fidan dik.', ip: 'Ağaçlar büyüyecek, aralarında 5-6 kare bırak.', f: olay('fidan', 3) },
      { s: 'Fidanları sula, 3 ağaç olsun.', ip: 'Sularken biraz geride dur.', f: olay('agac', 3) },
      { s: 'Ağaçların arasına 6 çiçek dik.', f: tane(CICEK, 6) },
      { soru: 'Bahçeye bank yapacaksın. Hangisi doğaya en az zarar verir?', c: ['Yeni plastik almak', 'Eski tahtaları yeniden kullanmak', 'Her yıl atıp yenisini almak'], d: 1, n: 'Yeniden kullanmak, yenisini üretmekten daha az kaynak harcar.' },
      { s: 'Bahçeye 2 oturma yeri koy.', f: tane(OTUR, 2) }] },
    { id: 'park', ad: 'Çocuk dostu park', ne: 'Şehri kullananların ihtiyacını düşünerek tasarla.', konu: [['tasarim', 23, 25]], cubuk: [125, 126, 144, 20, 222, 312, 31, 36, 67], adim: [
      { s: 'Güvenlik: park için en az 12 çit ve bir çit kapısı koy.', f: ve(tane(CIT, 12), tane([126], 1)) },
      { s: 'Dinlenme: 3 oturma yeri koy.', f: tane(OTUR, 3) },
      { s: 'Işık: akşam için 3 ışık koy.', f: tane(ISIK, 3) },
      { s: 'Gölge: 2 fidan dik, sula, ağaç olsun.', f: olay('agac', 2) },
      { s: 'Oyun: 2 zıplatan blok koy ve dene.', f: tane([31], 2) },
      { soru: 'Parkı en iyi kim değerlendirir?', c: ['Orada oynayacak çocuklar', 'Yalnız parkı yapan', 'Kimse'], d: 0, n: 'Tasarımı kullanacak kişiye sormak gerekir.' }] },
    { id: 'sinif', ad: 'Geleceğin sınıfı', ne: 'Öğrenmesi keyifli bir sınıf nasıl olurdu?', konu: [['tasarim', 24]], cubuk: [143, 144, 156, 240, 206, 160, 62, 162, 77], adim: [
      { s: '4 masa ve 4 sandalye koy.', f: ve(tane([143], 4), tane([144], 4)) },
      { s: 'Masaların üstüne 2 bilgisayar koy.', f: tane([156], 2) },
      { s: 'Okuma köşesi: 3 kitaplık ve 1 halı.', f: ve(tane([62], 3), tane([161, 162, 163], 1)) },
      { s: 'Rahatlık: 2 saksı ve 1 ayaklı lamba.', f: ve(tane([160], 2), tane([206], 1)) },
      { s: 'Kendi fikrini ekle, sonra arkadaşına anlat: "Bu sınıfta … var, çünkü …"', tamam: 'Anlattım' }] },
    { id: 'kup', ad: 'Küp ve delik', ne: 'Üç boyutlu tasarımda katı şekilden delik şekli çıkarılır.', konu: [['robotik', 18, 19, 20, 22]], cubuk: [54, 48, 58, 50, 19, 20, 18, 16, 52], adim: [
      { s: '2 × 2 × 2 bir küp yap: 8 mavi blok.', f: sek(dolgu(2, 2, 2, MAV)) },
      { s: 'Büyüt: 3 × 3 × 3 bir mavi küp yap.', ip: 'Doldur düğmesiyle iki karşı köşeyi seçmen yeter.', f: sek(dolgu(3, 3, 3, MAV)) },
      { soru: '3 × 3 × 3 küpte kaç blok var?', c: ['9', '18', '27'], d: 2, n: 'Bir kat 9 blok, 3 kat: 27.' },
      { s: 'Delik aç: küpün tam ortasından karşıya geçen bir tünel kaz.', ip: 'Ön yüzün ortasından başla, 3 bloğu arka arkaya kır.', f: sek(dolgu(3, 3, 3, MAV, function (x, y) { return x === 1 && y === 1; })) }] },
    { id: 'ayna', ad: 'Aynadaki şekil', ne: 'Aynalama: şeklin öbür yarısı ters yönde aynı uzaklıkta durur.', konu: [['robotik', 23]], cubuk: [58, 54, 48, 50, 52, 57, 16, 18, 20], adim: [
      { s: 'Ayna çizgisi: düz yere yan yana 5 beyaz blok koy.', f: sira([BEY], 5) },
      { s: 'Çizginin bir yanına, ilk beyaza değecek biçimde 3 mavi diz.', ip: 'Çizgiye dik uzasın, T harfi gibi değil L harfi gibi olsun.', f: sek([[0, 0, 0, BEY], [0, 0, 1, BEY], [0, 0, 2, BEY], [0, 0, 3, BEY], [0, 0, 4, BEY], [1, 0, 0, MAV], [2, 0, 0, MAV], [3, 0, 0, MAV]], true) },
      { s: 'Aynası: çizginin öbür yanına aynı 3 maviyi diz.', f: sek([[0, 0, 0, BEY], [0, 0, 1, BEY], [0, 0, 2, BEY], [0, 0, 3, BEY], [0, 0, 4, BEY], [1, 0, 0, MAV], [2, 0, 0, MAV], [3, 0, 0, MAV], [-1, 0, 0, MAV], [-2, 0, 0, MAV], [-3, 0, 0, MAV]], true) },
      { soru: 'Çizginin sağına 2 blok uzağa kırmızı koyarsan aynası nerede olur?', c: ['Solda, 2 blok uzakta', 'Sağda, 4 blok uzakta', 'Çizginin üstünde'], d: 0, n: 'Uzaklık aynı kalır, yön ters döner.' }] },
    { id: 'klasor', ad: 'Sandıkla klasör düzeni', ne: 'Klasör, birbirine benzeyen dosyaları bir arada tutan kutudur.', konu: [['dijital', 3], ['robotik', 4]], cubuk: [109, 329, 321, 322, 301, 313, 311, 309, 304], adim: [
      { s: 'Üç sandık koy. Her biri bir klasör.', ip: 'Aralarına bir kare boşluk bırak.', f: tane([109], 3) },
      { s: '"Yiyecek" klasörü: bir sandığa yalnız elma, havuç ve domates koy.', f: function (c) { return [kapsa(c, yalniz(YEMEK, 3)) ? 1 : 0, 1]; } },
      { s: '"Alet" klasörü: başka bir sandığa kazma, balta ve çapa koy.', f: function (c) { return [kapsa(c, yalniz(ALET, 3)) ? 1 : 0, 1]; } },
      { s: '"Oyuncak" klasörü: son sandığa oyuncak ayı ve balon koy.', f: function (c) { return [kapsa(c, yalniz([309, 304], 2)) ? 1 : 0, 1]; } },
      { soru: 'Çapayı aradığında kaç sandık açman gerekir?', c: ['Üçünü de', 'Yalnız "Alet" sandığını'], d: 1, n: 'Düzenli klasör aradığını çabuk buldurur.' }] },
    { id: 'ag', ad: 'Köyün internet ağı', ne: 'Bilgi, evlere kablolarla ve dalgalarla taşınır.', konu: [['dijital', 4], [A4, 29]], cubuk: [226, 224, 232, 77, 16, 18, 20, 54, 19], adim: [
      { s: 'Merkez: bir kol koy. Ondan en az 6 kablo uzat.', f: ve(tane(KOL, 1), tane(KAB, 6)) },
      { s: 'Kablonun yanına 3 lamba koy. Her lamba bir ev.', ip: 'Lambalar kabloya yandan değsin.', f: function (c) { return [Math.min(3, bul(c, LAM).filter(function (p) { return YON.some(function (f) { return uyar(c, p[0] + f[0], p[1], p[2] + f[1], KAB); }); }).length), 3]; } },
      { s: 'Merkezi aç, mesaj üç eve de gitsin.', f: olay('lamba_yan', 3) },
      { s: 'Kablo koptu! Ortadan bir kablo kır, hangi evler karanlıkta kaldı bak.', f: olay('lamba_son') },
      { soru: 'Kablosu kopan evlere ne oldu?', c: ['Mesaj ulaşmadı', 'Daha hızlı mesaj aldı'], d: 0, n: 'Bu yüzden gerçek ağlarda yedek yollar olur.' },
      { s: 'Onar: evleri yeniden bağla.', f: olay('lamba_yan') }] },
    { id: 'kurye', ad: 'Kurye treni', ne: 'Çizgi izleyen robot gibi vagon da rayı izler.', konu: [['mbot', 12, 13, 15]], cubuk: [223, 317, 109, 32, 16, 18, 48, 52, 20], adim: [
      { s: 'En az 12 ray döşe. Bir köşesi olsun.', ip: 'Raylar yan yana gelince köşe kendiliğinden döner.', f: tane([223], 12) },
      { s: 'Yolun başına ve sonuna birer sandık koy: depo ve ev.', f: tane([109], 2) },
      { s: 'Vagonu raya koy, 20 blok yol git.', ip: 'Vagon elindeyken raya sağ tıkla. İleri tuşu hızlandırır.', f: olay('vagon', 20) },
      { soru: 'Robot yerdeki çizgiyi hangi parçasıyla görür?', c: ['Hoparlörü', 'Çizgi sensörü', 'Tekerleği'], d: 1, n: 'Sensör çizgiden çıktığını fark eder, program tekerlekleri düzeltir.' }] },
    { id: 'uzak', ad: 'Uzaktan kumanda', ne: 'Uzaktaki alete bir işaret gönderirsin, o da ne yapacağını bilir.', konu: [['mbot', 16, 17]], cubuk: [226, 224, 232, 228, 33, 18, 54, 20, 48], adim: [
      { s: 'Kumanda: bir kol koy, 8 kabloluk hat çek, ucuna lamba koy.', f: ve(tane(KOL, 1), tane(KAB, 8), tane(LAM, 1)) },
      { s: 'Kumandadan lambayı yak.', f: olay('lamba_yan') },
      { s: 'İşaret dili: 3 kez yak söndür. Anlamı "selam" olsun.', f: ve(olay('lamba_yan', 3), olay('lamba_son', 3)) },
      { soru: 'İki robot konuşurken neden aynı işaret dilini bilmeli?', c: ['Yoksa mesajın anlamını çözemezler', 'Yoksa pilleri biter'], d: 0, n: '3 yanıp sönme, anlamını ikisi de bilirse mesajdır.' }] },
    { id: 'motor', ad: 'Motorlu asansör', ne: 'Motor elektriği harekete çevirir.', konu: [['robotik', 31]], cubuk: [239, 18, 19, 16, 20, 125, 77, 54, 134], adim: [
      { s: 'Yere bir asansör bloğu koy.', f: tane([239], 1) },
      { s: 'Tam üstüne, en az 5 blok yukarıya ikinci asansörü koy.', ip: 'Yanında kule yapıp tepesinden uzat. Asansörün üstünde 2 kare boş kalmalı.', f: function (c) { var l = bul(c, [239]), ok = l.some(function (p) { return l.some(function (q) { return p[0] === q[0] && p[2] === q[2] && q[1] - p[1] >= 5; }); }); return [ok ? 2 : Math.min(1, l.length), 2]; } },
      { s: 'Üstüne çık: Boşluk yukarı, Shift aşağı. Bir çık, bir in.', f: olay('asansor', 2) },
      { soru: 'Kapıyı tam 90 derece açıp durdurmak için hangi motor daha uygun?', c: ['Servo motor', 'DC motor'], d: 0, n: 'Servo motor istenen açıda durur. DC motor sürekli döner; tekerlek ve pervanede kullanılır.' }] },
    { id: 'far', ad: 'Karanlıkta yanan far', ne: 'Işık yoksa yan, varsa sön: bu bir DEĞİL işlemidir.', konu: [['mbot', 7]], cubuk: [237, 232, 226, 224, 18, 48, 54, 20, 59], adim: [
      { s: 'DEĞİL bloğunu koy, üstüne düzenek lambası koy. Kendiliğinden yansın.', f: ve(sek([[0, 0, 0, [237]], [0, 1, 0, LAM]]), olay('lamba_yan')) },
      { s: 'Işık sensörü: DEĞİL bloğunun yanına bir kol koy. Kol açıkken "gündüz" demek.', f: function (c) { return [yan(c, [237], KOL, true) ? 1 : 0, 1]; } },
      { s: 'Gündüz oldu: kolu aç. Far sönsün.', f: olay('lamba_son') },
      { s: 'Gece oldu: kolu kapat. Far yansın.', f: olay('lamba_yan') },
      { soru: 'Robotun farı ne zaman yanmalı?', c: ['Işık az olunca', 'Işık çok olunca', 'Her zaman'], d: 0, n: 'EĞER ışık azsa yak, DEĞİLSE söndür. Pil de boşa gitmez.' }] },
    { id: 'ikis', ad: 'Aynı anda iki iş', ne: 'Tek komut iki işi birlikte başlatabilir.', konu: [['mbot', 19]], cubuk: [226, 224, 232, 77, 33, 18, 16, 20, 54], adim: [
      { s: 'Bir kol, 3 kablo ve bir düzenek lambası koy.', f: ve(tane(KOL, 1), tane(KAB, 3), tane(LAM, 1)) },
      { s: 'Aynı kabloya değecek biçimde bir kapı koy.', f: function (c) { return [yan(c, [77, 93], KAB, true) ? 1 : 0, 1]; } },
      { s: 'Kolu aç: lamba yansın ve kapı açılsın.', f: ve(olay('lamba_yan'), olay('kapi_ac')) },
      { soru: 'Robot hem yürüyüp hem ışık yakacaksa program nasıl olmalı?', c: ['Önce yürüsün, bitince yaksın', 'İki iş aynı anda çalışsın'], d: 1, n: 'Buna eş zamanlı çalışma denir.' }] },
    { id: 'ikili', ad: 'Lambalarla ikili sayı', ne: 'Bilgisayar sayıları yalnız 0 ve 1 ile yazar. Sönük lamba 0, yanan lamba 1.', konu: [[A4, 23, 24]], cubuk: [232, 226, 58, 54, 18, 224, 48, 20, 16], adim: [
      { s: 'Birer kare boşlukla 4 lamba diz. Her lambanın önüne bir kol koy.', ip: 'Kollar lambaların aynı tarafında olsun, birbirine değmesin.', f: sek(katla([[0, 0, 0, LAM], [0, 0, 1, KOL]], 4, 2)) },
      { s: 'Lambaların değeri kollar sana bakarken soldan sağa 8, 4, 2, 1. 5 sayısını yaz: 0101', ip: '4 ile 1 yanacak: 4 + 1 = 5. Soldan 2. ve 4. lamba.', f: function (c) { return [ikiliMi(c, 5) ? 1 : 0, 1]; } },
      { s: 'Şimdi 10 sayısını yaz: 1010', ip: '8 + 2 = 10.', f: function (c) { return [ikiliMi(c, 10) ? 1 : 0, 1]; } },
      { soru: '4 lambayla yazılan en büyük sayı kaçtır?', c: ['4', '15', '1111'], d: 1, n: 'Hepsi yanınca 8 + 4 + 2 + 1 = 15.' }] },
    { id: 'karsi', ad: 'Karşıya üç ayrı yol', ne: 'İyi tasarımcı ilk fikirde durmaz, başka çözümler de dener.', konu: [['tasarim', 7]], cubuk: [16, 316, 318, 66, 125, 18, 20, 134, 54], adim: [
      { s: '1. çözüm: suyun ya da çukurun üstüne en az 6 tahtalık köprü yap.', f: sira([[16]], 6) },
      { s: '2. çözüm: kayıkla 10 blok git.', ip: 'Kayık elindeyken suya sağ tıkla. Su yoksa haritadan göl bul.', f: olay('kayik', 10) },
      { s: '3. çözüm: yüksek bir yerden planörle 10 blok süzül.', ip: 'Planör elindeyken atla, havada Boşluğa bas.', f: olay('planor', 10) },
      { soru: 'Yanında ağır bir yük varsa hangi çözüm daha uygun?', c: ['Köprü', 'Planör'], d: 0, n: 'En iyi çözüm ihtiyaca göre değişir.' }] },
    { id: 'parkur', ad: 'Kendi parkurunu tasarla', ne: 'Oyunun bir başlangıcı, kuralları ve bitişi olur.', konu: [[AT, 29, 30, 31, 32], [A4, 31, 32], ['robotik', 8, 14, 15], ['mbot', 22]], cubuk: [52, 48, 66, 125, 31, 134, 50, 20, 16], adim: [
      { s: 'Başlangıç için yeşil, bitiş için kırmızı blok koy. Arası uzak olsun.', ip: 'En az 10 adım uzakta.', f: function (c) { var a = bul(c, YES), b = bul(c, KIR), ok = a.some(function (p) { return b.some(function (q) { return Math.abs(p[0] - q[0]) + Math.abs(p[2] - q[2]) >= 10; }); }); return [ok ? 3 : (a.length ? 1 : 0) + (b.length ? 1 : 0), 3]; } },
      { s: 'Araya en az 8 engel koy: basamak, çit, tahta…', f: tane([66, 125, 134, 16, 67, 113], 8) },
      { s: 'Bir de sürpriz: zıplatan blok koy.', f: tane([31], 1) },
      { s: 'Parkuru dene: yeşilden başla, kırmızıya ulaş.', f: gec(YES, KIR) },
      { s: 'Üç kural yaz ya da arkadaşına söyle. Sonra o oynasın.', tamam: 'Kuralları anlattım' }] }
  ];
  /* Kollar sana bakarken soldan sağa 8-4-2-1: lamba sırasının yönü kolların durduğu yana göre belirlenir */
  function ikiliMi(c, sayi) {
    var B = benim(c); return bul(c, LAM).some(function (p) { return YON.some(function (f) { // f: lambadan kola
      var s = [-f[1], f[0]], v = 0; for (var i = 0; i < 4; i++) { var x = p[0] - s[0] * 2 * i, z = p[2] - s[1] * 2 * i, b = B[an(x, p[1], z)] ? c.b(x, p[1], z) : 0; if (!(b === 232 || b === 233) || !uyar(c, x + f[0], p[1], z + f[1], KOL)) return false; v = v * 2 + (b === 233 ? 1 : 0); } return v === sayi; }); });
  }

  /* ---------- olaylar: kendi değişikliğimden ne olduğu çıkar. l: [x,y,z,yeni, …], M.koy'dan önce */
  function olaylar(l, blok) {
    var n = {}, gor = {}; function ek(a) { n[a] = (n[a] || 0) + 1; }
    for (var i = 0; i < l.length; i += 4) {
      var x = l[i], y = l[i + 1], z = l[i + 2], e = blok(x, y, z), b = l[i + 3], k = an(x, y, z); if (gor[k] || e === b) continue; gor[k] = 1;
      if (b === 212) ek('tarla'); if (b === 222) ek('fidan'); if (e === 222 && b === 11) ek('agac');
      if (K.ekinMi(b)) { if (!K.ekinMi(e)) ek('ek'); else if (b === e + 1) ek('sula'); else if ((e - 213) % 3 === 2) ek('hasat'); } else if (K.ekinMi(e) && (e - 213) % 3 === 2 && !b) ek('hasat');
      if (e === 226 && b === 227) ek('kol_ac'); if (e === 227 && b === 226) ek('kol_kap'); if (e === 228 && b === 229) ek('dugme'); if (e === 232 && b === 233) ek('lamba_yan'); if (e === 233 && b !== 233) ek('lamba_son');
      if (K.es(e) === 'kapi' && K.es(b) === 'kapi' && !(D.B[e].h & 4) && (D.B[b].h & 4)) ek('kapi_ac'); if (!b && e === 2) ek('tas');
    }
    return n;
  }
  function konudan(ders, no) { return G.filter(function (g) { return g.konu.some(function (k) { return k[0] === ders && k.indexOf(+no, 1) > 0; }); }); }
  function gorev(id) { return G.filter(function (g) { return g.id === id; })[0] || null; }
  return { G: G, gorev: gorev, konudan: konudan, olaylar: olaylar, kalip: kalip, dizi: dizi, ana: ana, an: an };
})();
if (typeof module === 'object' && module.exports) module.exports = PCGorevK;

/* A: { O, M, P, X, kap, hx, haber, nota, oku, sakla, panel, panelAdi, panelKapat, cubukVer, bitti, hafta } · hafta: { ders, no, baslik } ya da null */
function PCGorev(A) {
  'use strict';
  var K = PCGorevK, O = A.O, M = A.M, P = A.P, hx = A.hx, Z = {}, V = bosV(), anahtar = '', kutu = A.kap.querySelector('.pc-gorev'), taze = true, son = '', ss = 0, ipucu = false, yanlis = -1, dogru = false;
  function bosV() { return { g: {}, ac: '', haf: null }; }
  function saklaHemen() { clearTimeout(ss); ss = 0; if (anahtar) A.sakla('da_pc_grv_' + anahtar, V); } function sakla() { if (!ss) ss = setTimeout(saklaHemen, 1000); }
  function sim() { return V.ac ? V.g[V.ac] : null; }
  function tanim() { return V.ac ? K.gorev(V.ac) : null; }
  function adim() { var g = tanim(), s = sim(); return g && s ? g.adim[s.i] : null; }
  Z.yukle = function (k) { if (k === anahtar) return; saklaHemen(); anahtar = k; var v = A.oku('da_pc_grv_' + k); V = bosV(); if (v && v.g) { V.haf = v.haf || null; if (A.secmeli) A.hafta = secili(V.haf); V.g = v.g; V.ac = v.ac && K.gorev(v.ac) && v.g[v.ac] ? v.ac : ''; } taze = true; if (V.ac) { A.X.guncelle(true); A.cubukVer(tanim().cubuk.slice()); } ciz(); };
  Z.kapat = function () { saklaHemen(); anahtar = ''; };
  function ders(k) { return (typeof DA_HAFTA === 'undefined' ? [] : DA_HAFTA).filter(function (d) { return d.kod === k; })[0]; }
  function secili(h) { var d = h && ders(h.d); return d && d.h[h.no - 1] ? { ders: h.d, no: +h.no, baslik: d.h[h.no - 1] } : null; }
  function baslik() { return A.secmeli ? 'Haftanın görevi' : A.hafta && (A.hafta.tatil || A.hafta.eski) ? 'Son konunun görevi' : 'Bu haftanın görevi'; }
  Z.acik = function () { return V.ac; }; Z.cubuk = function () { return tanim() ? tanim().cubuk.slice() : []; };
  Z.V = function () { return V; };

  function basla(id, bastan) {
    var g = K.gorev(id); if (!g) return; var s = V.g[id]; if (!s || bastan || s.i >= g.adim.length) V.g[id] = s = { i: 0, k: [], n: {}, a: {}, o: {}, s: {}, d: O.dunya, b: s && s.b ? 1 : 0 };
    V.ac = id; A.X.guncelle(true); A.cubukVer(g.cubuk.slice()); ipucu = false; yanlis = -1; dogru = false; taze = true; sakla(); A.panelKapat(); ciz(); A.haber('Görev: ' + g.ad + '. Gerekenler çubuğunda.', 3.5);
  }
  function birak() { if (!V.ac) return; V.ac = ''; sakla(); serbestBirak(); ciz(); A.haber('Görev bekliyor. İstediğin zaman kaldığın yerden sürer.', 3); }
  function serbestBirak() { A.cubukVer(null); A.X.guncelle(true); } // görev bitince ya da bırakılınca kişinin kendi çantasına döner
  Z.basla = basla; Z.birak = birak;

  /* kendi değişikliğim: M.koy'dan önce çağrılır. elle: oyuncunun koyduğu (kendiliğinden yanan lamba, büyüyen ağaç değil) */
  Z.degis = function (l, elle) {
    var s = sim(); if (!s) return; if (s.d !== O.dunya) { s.d = O.dunya; s.k = []; s.s = {}; }
    var n = K.olaylar(l, M.blok); Object.keys(n).forEach(function (a) { s.n[a] = (s.n[a] || 0) + n[a]; });
    if (elle) { var g = {}; s.k.forEach(function (p, i) { g[K.an(p[0], p[1], p[2])] = i; }); for (var i = 0; i < l.length; i += 4) { var a = K.an(l[i], l[i + 1], l[i + 2]); if (l[i + 3] && g[a] === undefined) { g[a] = s.k.length; s.k.push([l[i], l[i + 1], l[i + 2]]); } } if (s.k.length > 600) s.k = s.k.slice(-600); }
    taze = true; sakla();
  };
  Z.olay = function (ad, n) { var s = sim(); if (!s) return; s.n[ad] = Math.round(((s.n[ad] || 0) + (n || 1)) * 100) / 100; taze = true; };
  Z.sandik = function (p, ic) { var s = sim(); if (!s) return; s.s[K.an(p[0], p[1], p[2])] = ic.slice(); taze = true; sakla(); };

  function ilerle(soz) {
    var g = tanim(), s = sim(); s.i++; s.n = {}; s.a = {}; ipucu = false; yanlis = -1; dogru = false; taze = true; [660, 880].forEach(function (f, i) { A.nota(f, i * 0.09, 0.22, 0.09); });
    if (s.i >= g.adim.length) { s.b = 1; s.k = []; V.ac = ''; serbestBirak(); saklaHemen(); M.kutla(P.x - Math.sin(P.yon) * 2, P.y + 1.4, P.z - Math.cos(P.yon) * 2); [523, 659, 784, 1047].forEach(function (f, i) { A.nota(f, 0.2 + i * 0.1, 0.35, 0.1); }); O.gorevBitti = g.id; ciz(); A.panel('gorevbitti'); return; }
    if (soz) A.haber(soz, 2.2); sakla(); ciz();
  }
  /* her kare: yarım saniyede bir denetle */
  var once = 0, sonuc = null, konum = '';
  Z.adim = function (t) {
    if (t - once < 0.4) return; once = t;
    var a = adim(), s = sim(); if (!a || !O.hazir) { if (son) ciz(); return; }
    if (a.f) { var y = Math.floor(P.x) + ',' + Math.floor(P.y) + ',' + Math.floor(P.z); if (y !== konum) { konum = y; taze = true; } if (taze) { taze = false; s.k = s.k.filter(function (p) { return !M.var_(p[0], p[2]) || M.blok(p[0], p[1], p[2]) > 0; }); sonuc = a.f({ b: M.blok, K: s.k, n: s.n, P: P, a: s.a, o: s.o, s: s.s }); if (sonuc[0] >= sonuc[1]) return ilerle('Adım tamam!'); } }
    ciz();
  };
  function ciz() {
    var g = tanim(), s = sim(), a = adim(), h = '';
    if (g && a) {
      var n = a.f && sonuc && !taze && sonuc[1] > 1 ? Math.min(sonuc[0], sonuc[1]) : -1;
      h = '<b>' + hx(g.ad) + '</b><i>Adım ' + (s.i + 1) + ' / ' + g.adim.length + '</i><span>' + hx(a.soru ? 'Kısa bir soru var.' : a.s) + '</span>' + (n >= 0 ? '<u><em style="width:' + Math.round(n / sonuc[1] * 100) + '%"></em></u>' : '') +
        (ipucu && a.ip ? '<small>' + hx(a.ip) + '</small>' : '') + '<div><button type="button" data-g="ac">' + (a.soru ? 'Soruyu aç' : a.tamam ? hx(a.tamam) : 'Görevler') + ' <kbd>G</kbd></button>' + (a.ip && !ipucu ? '<button type="button" data-g="ip">İpucu <kbd>H</kbd></button>' : '') + '</div>';
    } else if (A.hafta && haftalik().length && !O.gorevGor) h = '<b>' + baslik() + '</b><span>' + hx(haftalik()[0].ad) + '</span><div><button type="button" data-g="ac">Göreve bak <kbd>G</kbd></button></div>';
    if (h === son) return; son = h; kutu.hidden = !h; kutu.innerHTML = h;
  }
  kutu.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; if (b.dataset.g === 'ip') Z.ipucu(); else Z.ac(); });
  Z.ipucu = function () { var a = adim(); if (!a || !a.ip) return; ipucu = true; ciz(); };
  Z.ac = function () { O.gorevGor = true; var a = adim(); if (a && a.tamam) return ilerle(); A.panel(a && a.soru ? 'gorevsoru' : 'gorev'); };

  function haftalik() { return A.hafta ? K.konudan(A.hafta.ders, A.hafta.no) : []; }
  Z.haftalik = haftalik;
  function kart(g, ust) {
    var s = V.g[g.id], acik = V.ac === g.id, yarim = s && s.i > 0 && s.i < g.adim.length; return '<li class="' + (ust ? 'ust' : '') + (s && s.b ? ' ok' : '') + '"><div><b>' + hx(g.ad) + (s && s.b ? ' <i>Bitti</i>' : '') + '</b><small>' + hx(g.ne) + '</small>' + (yarim ? '<small>' + s.i + ' / ' + g.adim.length + ' adım yapıldı</small>' : '') + '</div>' +
      (acik ? '<button type="button" data-is="g-birak">Bırak</button>' : '<button type="button" class="' + (ust ? 'ana' : '') + '" data-is="g-basla" data-n="' + g.id + '">' + (yarim ? 'Sürdür' : s && s.b ? 'Yeniden yap' : 'Başla') + '</button>') + '</li>';
  }
  function secHtml() { // öğretmen ve girişsiz kişi: ders ve hafta seçer
    if (!A.secmeli || typeof DA_HAFTA === 'undefined') return ''; var d = ders(V.haf && V.haf.d); return '<div class="pc-hsec"><label>Ders<select data-hs="d"><option value="">Seç</option>' + DA_HAFTA.map(function (x) { return '<option value="' + hx(x.kod) + '"' + (x === d ? ' selected' : '') + '>' + hx(x.ad) + '</option>'; }).join('') + '</select></label>' +
      (d ? '<label>Haftanın konusu<select data-hs="n"><option value="">Seç</option>' + d.h.map(function (b, i) { return '<option value="' + (i + 1) + '"' + (V.haf.no === i + 1 ? ' selected' : '') + '>' + (i + 1) + '. ' + hx(b) + (K.konudan(d.kod, i + 1).length ? '' : ' (serbest)') + '</option>'; }).join('') + '</select></label>' : '') + '</div>';
  }
  Z.sec = function (s) { var n = s.dataset.hs; if (!n) return false; if (n === 'd') V.haf = s.value ? { d: s.value, no: 0 } : null; else V.haf.no = +s.value; A.hafta = secili(V.haf); sakla(); ciz(); A.panel('gorev'); return true; };
  Z.panelAdi = { gorev: function () { return 'Görevler'; }, gorevsoru: function () { return tanim() ? tanim().ad : 'Soru'; }, gorevbitti: function () { return 'Görev bitti'; } };
  Z.panelHtml = {
    gorev: function () {
      var h = haftalik(), o = K.G.filter(function (g) { return h.indexOf(g) < 0; }), a = tanim();
      return (a ? '<p class="pc-not">Şu an: <b>' + hx(a.ad) + '</b>, adım ' + (sim().i + 1) + ' / ' + a.adim.length + '. ' + hx(adim().s || '') + '</p>' : '') +
        secHtml() + (A.hafta ? '<h3>' + baslik() + '</h3>' + (A.hafta.baslik ? '<p class="pc-not">Konu: ' + hx(A.hafta.baslik) + '</p>' : '') + (h.length ? '<ul class="pc-grv">' + h.map(function (g) { return kart(g, true); }).join('') + '</ul>' : '<p class="pc-not">Bu haftanın konusuna uygun görev yok. Serbest oyna ya da aşağıdan bir görev seç.</p>') : '') +
        '<div class="pc-sekiz"><button type="button" data-is="kapat">' + (a ? 'Göreve dön' : 'Serbest oyna') + '</button></div><h3>' + (A.hafta ? 'Öbür görevler' : 'Bütün görevler') + '</h3><p class="pc-not">Görevler not değildir. İstediğini seç, istediğin zaman bırak.</p><ul class="pc-grv">' + o.map(function (g) { return kart(g); }).join('') + '</ul>';
    },
    gorevsoru: function () {
      var a = adim(); if (!a || !a.soru) return ''; return '<p class="pc-fikir"><b>' + hx(a.soru) + '</b></p><div class="pc-sik">' + a.c.map(function (c, i) { return '<button type="button" data-is="g-sik" data-n="' + i + '"' + (dogru ? ' disabled' : '') + ' class="' + (dogru && i === a.d ? 'on' : i === yanlis ? 'yan' : '') + '">' + hx(c) + '</button>'; }).join('') + '</div><p class="pc-cvp" role="status">' +
        (dogru ? '<b>Doğru.</b> ' + hx(a.n) : yanlis >= 0 ? 'Bu değil. Yaptığını düşün, yeniden seç.' : '') + '</p>' + (dogru ? '<div class="pc-sekiz"><button type="button" class="ana" data-is="g-ileri">Devam et</button></div>' : '');
    },
    gorevbitti: function () {
      var g = K.gorev(O.gorevBitti) || K.G[0], h = haftalik().filter(function (x) { return !(V.g[x.id] && V.g[x.id].b); })[0]; return '<p class="pc-fikir"><b>' + hx(g.ad) + ' tamam!</b>' + hx(g.ne) + '</p><div class="pc-sekiz"><button type="button" class="ana" data-is="kapat">Serbest oyna</button>' + (h ? '<button type="button" data-is="g-basla" data-n="' + h.id + '">Bu haftanın öbür görevi</button>' : '') + '<button type="button" data-is="g-liste">Görevler</button></div>';
    }
  };
  Z.tikla = function (is, b) {
    if (is === 'g-basla') { basla(b.dataset.n); return true; } if (is === 'g-birak') { birak(); A.panel('gorev'); return true; } if (is === 'g-liste') { A.panel('gorev'); return true; }
    if (is === 'g-sik') { var a = adim(); if (!a || dogru) return true; if (+b.dataset.n === a.d) { dogru = true; yanlis = -1; A.nota(880, 0, 0.2, 0.09); } else { yanlis = +b.dataset.n; A.nota(220, 0, 0.12, 0.06); } A.panel('gorevsoru'); return true; }
    if (is === 'g-ileri') { A.panelKapat(); ilerle(); return true; } return false;
  };
  /* dünyaya ilk girişte: bu haftanın bitmemiş görevi varsa liste açılır */
  Z.karsila = function () { if (A.secmeli || O.gorevGor || V.ac || !haftalik().some(function (g) { return !(V.g[g.id] && V.g[g.id].b); })) return false; O.gorevGor = true; return true; };
  Z.haftaVer = function (h) { A.secmeli = !h; A.hafta = h; ciz(); };
  return Z;
}
