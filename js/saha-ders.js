/* Ders Atölyesi · Görev Sahası dersleri (gorev-sahasi.html?ders=1, js/saha.js; sifirdan-turnuvaya.html de okur; docs/MIMARI.md 6.60)
   Yalnız veri ve denetim: ekrana dokunmaz, Node'da da çalışır (scripts/saha.js her dersin çözümünü dener, boş hâlinin geçmediğine bakar).
   - c: çıkış, b: öğrenciye açılan program, coz: bir çözüm (js/saha-motor.js düğümleri). duzen: derse özel yerleşim (taşınan parçalar).
   - olcut: [ad, denetim(W, l, D)]; hepsi doğruysa ders biter. onkez varsa program 10 ayrı sapmayla denenir, en az o kadarı tutmalıdır.
   - Bitenler tarayıcıda durur: localStorage.da_saha_ders = {bitti: {kod: zaman}, b: {kod: Blockly kaydı}}. */
var daSahaDers = (function (M) {
  'use strict';
  function I(cm) { return { t: 'ileri', cm: cm }; } function D(d) { return { t: 'don', d: d }; } function H(v) { return { t: 'hiz', v: v }; } function K(y) { return { t: 'kol', y: y }; }
  function Y(d) { return { t: 'yonel', d: d }; } function T(n, g) { return { t: 'tekrar', n: n, g: g }; }
  var CIZGI = { t: 'cizgiye' }, BIRAK = { t: 'birak' };
  function sol(x, y, yon, yuk) { return { ev: 'sol', x: x, y: y, yon: yon, yuk: yuk || '' }; } function sag(x, y, yon, yuk) { return { ev: 'sag', x: x, y: y, yon: yon, yuk: yuk || '' }; }
  /* Programda bu tür blok var mı (iç içe olanlar dahil) */
  function var_(l, t) { return Array.isArray(l) && l.some(function (n) { return n.t === t || var_(n.g, t) || var_(n.d, t); }); }
  function uzak(W, n) { return W.robot ? Math.hypot(W.robot.x - n.x, W.robot.y - n.y) : 999; }
  function gecti(W, n) { return uzak(W, n) <= n.r || W.iz.some(function (a) { return Math.hypot(a.x - n.x, a.y - n.y) <= n.r; }); }
  function yol(W) { var t = 0, i; for (i = 1; i < W.iz.length; i++) t += Math.hypot(W.iz[i].x - W.iz[i - 1].x, W.iz[i].y - W.iz[i - 1].y); return t; }
  function tam(kod) { return function (W) { return M.puan(W).gorev[kod].p === M.enCok(M.GOREV.filter(function (g) { return g.kod === kod; })[0]); }; }
  function hedefte(W, l, d) { return uzak(W, d.hedef) <= d.hedef.r; } function hedefGecti(W, l, d) { return gecti(W, d.hedef); } function evde(W) { return !!M.evde(W); }
  function kullan(t) { return function (W, l) { return var_(l, t); }; }
  var UZAKTA = { karinca: { x: 150, y: 70, yon: 0 } };

  var DERS = [
    { kod: 'ileri', ad: 'İlk hareket', kavram: 'Düz git', c: sol(30, 98, -90), hedef: { x: 30, y: 68, r: 3 },
      ne: ['Robot kendiliğinden bir şey bilmez. Yukarıdan aşağıya okuduğu komutları sırayla yapar.', 'Komutta mesafe santimetreyle yazılır. Robotun başladığı yerden yeşil daireye kadar olan yolu tahmin et, sonra sahada parmağınla ya da fareyle çizerek ölç.'],
      gorev: 'Robotu yeşil dairenin içinde durdur.', b: [I(10)], coz: [I(30)], olcut: [['Robot dairenin içinde durdu', hedefte]],
      ipucu: ['Şimdi 10 cm gidiyor. Sayıya tıkla, değiştir, yeniden çalıştır.', 'Robotun ortasından dairenin ortasına 30 cm var.'],
      neden: 'Gerçek robotta da ilk iş budur: cetvelle ölç, yaz, dene, düzelt.' },
    { kod: 'donus', ad: 'Köşeyi dön', kavram: 'Dönüş ve açı', c: sol(30, 86, 0), hedef: { x: 56, y: 60, r: 3.5 },
      ne: ['Dik dönüş 90 derecedir. Tam tur 360, yarım tur 180 derecedir.', 'Sağ ve sol, robotun baktığı yöne göredir. Robotun arkasında durduğunu düşün: onun sağı senin sağındır.'],
      gorev: 'İleri git, sola dön, yine ileri git ve yeşil dairede dur.', b: [I(26)], coz: [I(26), D(-90), I(26)], olcut: [['Dönüş bloğu kullanıldı', kullan('don')], ['Robot dairenin içinde durdu', hedefte]],
      ipucu: ['Hareket bölümünden "sola dön 90 derece" bloğunu ilk bloğun altına ekle.', 'Sonra 26 cm daha ileri git.'],
      neden: 'Sahadaki her yol düz gidiş ve dönüşlerden oluşur. Az dönüş, az hata demektir.' },
    { kod: 'gitgel', ad: 'Git ve eve dön', kavram: 'Geri gitme', c: sol(30, 86, 0), hedef: { x: 75, y: 86, r: 4 }, duzen: UZAKTA,
      ne: ['Robot evin dışındayken elle alırsan jeton kaybedersin. Bu yüzden iyi program robotu eve de getirir.', 'Geri gitmek için dönmeye gerek yok: "geri git" yeter.'],
      gorev: 'Yeşil daireye uğra, sonra bütün robot evin içine dönsün.', b: [I(45)], coz: [I(45), I(-45)], olcut: [['Robot daireye uğradı', hedefGecti], ['Robot tamamen evde', evde]],
      ipucu: ['Alta "geri git" bloğu ekle.', 'Ne kadar ileri gittiysen o kadar geri gel.'],
      neden: 'Maçta robotun eve dönmesi, bir sonraki programı ceza almadan başlatmak demektir.' },
    { kod: 'gorev', ad: 'İlk görev: kökü uzat', kavram: 'İtme', c: sol(24, 97, -90),
      ne: ['Şimdi yolun ucunda bir iş var: kökü duvara doğru iteceksin.', 'Kök en sona dayanınca durur. Bu yüzden birkaç santim fazla ilerlemek işini sağlama alır.'],
      gorev: 'Kökü sonuna kadar uzat ve robotu eve getir.', b: [H(60), I(35)], coz: [H(60), I(56), I(-46)], olcut: [['Kök sonuna kadar uzadı', tam('kok')], ['Robot tamamen evde', evde]],
      ipucu: ['35 cm yetmiyor, robot köke az dokunuyor. Artırıp dene.', '55 cm civarı yeter. Eve dönmek için 45 cm kadar geri gel.'],
      neden: 'Yapılacak iş bir duvara ya da dayanağa bitiyorsa biraz fazla git. Robot kendini orada düzeltir.' },
    { kod: 'hiz', ad: 'Yavaş git, düşürme', kavram: 'Hız', c: sol(30, 96, 0),
      ne: ['Karıncanın sırtında dört yaprak var. Hızlı itersen yapraklar düşer.', 'Hız bloğu, kendinden sonraki bütün hareketleri değiştirir. İstersen programın ortasında yeniden değiştirirsin.'],
      gorev: 'Karıncayı dört yaprağıyla yuvaya götür.', b: [H(80), I(75)], coz: [H(30), I(75), H(60), I(-75)], olcut: [['Dört yaprak da yuvada', tam('karinca')]],
      ipucu: ['Hızı yüzde 30 yap.', 'Mesafe doğru, yalnız hız fazla.'],
      neden: 'Boş yolda hızlı, görevin yanında yavaş: maçta hem süre kazanırsın hem hata azalır.' },
    { kod: 'tekrar', ad: 'Kare çiz', kavram: 'Döngü', c: sol(28, 98, -90), duzen: { karinca: { x: 150, y: 70, yon: 0 } },
      ne: ['Kare için "ileri git, sağa dön" işini dört kez yapman gerekir. Aynı blokları dört kez dizmek yerine "tekrarla" bloğunun içine bir kez yaz.', 'Bir işi iki kereden çok yazıyorsan döngü düşün.'],
      gorev: 'Tekrarla bloğuyla kenarı en az 20 cm olan bir kare çiz, başladığın yere dön.', b: [], coz: [T(4, [I(22), D(90)])],
      olcut: [['Tekrarla bloğu kullanıldı', kullan('tekrar')], ['En az 75 cm yol gidildi', function (W) { return yol(W) >= 75; }], ['Robot başladığı yere döndü', function (W, l, d) { return uzak(W, d.c) <= 4; }]],
      ipucu: ['Kontrol bölümünden "4 kez tekrarla" bloğunu al.', 'İçine önce "ileri git 22 cm", sonra "sağa dön 90 derece" koy.'],
      neden: 'Döngü programı kısaltır. Bir sayıyı düzeltmek için tek yere dokunursun.' },
    { kod: 'cizgi', ad: 'Siyah çizgide dur', kavram: 'Renk algılayıcı', sapma: 2, c: sol(30, 84, 0), hedef: { x: 60, y: 47, r: 3 }, duzen: UZAKTA,
      ne: ['Robotun altındaki algılayıcı ışığın ne kadar yansıdığına bakar: siyah az, beyaz çok yansıtır.', 'Mesafeyle durmak her denemede biraz kayar. Çizgi ise hep aynı yerdedir. Bu derste sapma "çok" ayarında, farkı görürsün.'],
      gorev: 'Mesafeyi sen yazma, çizgiyi görünce dur.', b: [I(30), D(-90), I(30)], coz: [I(30), D(-90), CIZGI], olcut: [['Çizgiye kadar ilerle bloğu kullanıldı', kullan('cizgiye')], ['Robot çizgide durdu', hedefte]],
      ipucu: ['Son "ileri git" bloğunu sil.', 'Algılayıcı bölümünden "siyah çizgiye kadar ilerle" bloğunu onun yerine koy.'],
      neden: 'Gerçek matın üstünde de çizgiler vardır. İyi takımlar yolda bir kez çizgiye bakıp yerini tazeler.' },
    { kod: 'izle', ad: 'Çizgiyi izle', kavram: 'Sürekli düzeltme', sapma: 1, c: sol(30, 96, 0), hedef: { x: 96, y: 96, r: 5 }, duzen: UZAKTA,
      ne: ['Çizgi izleyen robot dümdüz gitmez. Algılayıcı siyahı az görünce bir yana, çok görünce öteki yana kırar.', 'Bu, bisiklette dengeyi küçük küçük düzeltmeye benzer.'],
      gorev: 'Çizgiyi bul, izle ve yeşil dairede dur.', b: [CIZGI], coz: [CIZGI, { t: 'izle', cm: 57 }], olcut: [['Çizgiyi izle bloğu kullanıldı', kullan('izle')], ['Robot dairenin içinde durdu', hedefte]],
      ipucu: ['"Çizgiyi izle" bloğunu ekle ve mesafeyi yaz.', 'Çizgiyi bulduktan sonra 55 ile 60 cm arası yeter.'],
      neden: 'Uzun yolda en güvenli yöntemlerden biridir. Yavaş gidersen daha düzgün izler.' },
    { kod: 'kol', ad: 'Kolla bastır', kavram: 'Aparat motoru', sapma: 0, c: sag(210, 96, -90),
      ne: ['Robotun önünde bir kol var. Ayrı bir motorla iner, kalkar. İnince ucu 8 cm öne uzanır.', 'Kolu yolda yukarıda tut. Yalnız işin başında indir.'],
      gorev: 'Kapağın üstüne kolla bas, kapak mata değsin.', b: [H(50), I(44), D(-90), I(44), Y(0), H(30), CIZGI, I(14)], coz: [H(50), I(44), D(-90), I(44), Y(0), H(30), CIZGI, I(14), K('asagi')], olcut: [['Kapak mata değdi', tam('kapak')]],
      ipucu: ['Yol hazır, robot kapağın önünde duruyor. Eksik olan son hareket.', 'Kol ve yük bölümünden "kolu indir" bloğunu en alta ekle.'],
      neden: 'Sürüş ve aparat ayrı düşünülür: önce doğru yere var, sonra işi yap.' },
    { kod: 'kanca', ad: 'Kancayla çek', kavram: 'Çekme', sapma: 0, c: sol(30, 86, 0),
      ne: ['Her iş itmeyle olmaz. Kolun ucu halkaya girince robot geri giderken parçayı da çeker.', 'İş bitince kolu kaldır. Kaldırmazsan robot parçaya takılı kalır.'],
      gorev: 'Mantar ağını sonuna kadar çek, sonra kancayı kurtar.', b: [H(50), I(16), D(-90), I(46), D(90), I(72), Y(-90), I(2.5), K('asagi')], coz: [H(50), I(16), D(-90), I(46), D(90), I(72), Y(-90), I(2.5), K('asagi'), H(30), I(-14), K('yukari')],
      olcut: [['Ağ sonuna kadar açıldı', tam('mantar')], ['Kanca kurtuldu', function (W) { return W.kanca === null && W.kol === 'yukari'; }]],
      ipucu: ['Kol indi ve halkaya takıldı. Şimdi yavaşça geri git.', '14 cm geri git, sonra kolu kaldır.'],
      neden: 'Gerçek robotta bir motor ve bir kancayla pek çok görev yapılır.' },
    { kod: 'yuk', ad: 'Yük taşı ve bırak', kavram: 'Taşıma', sapma: 1, c: sag(214, 96, 180, 'tohum'),
      ne: ['Yükü evde robota sen koyarsın. Robot onu götürüp bırakır.', 'Yük robotun ortasına değil, 5 cm önüne düşer. Yolu ona göre hesapla.'],
      gorev: 'Dört tohumu istasyona bırak ve eve dön.', b: [H(50), I(20), BIRAK], coz: [H(50), I(38), BIRAK, I(-38)], olcut: [['Dört tohum da istasyonda', tam('tohum')], ['Robot tamamen evde', evde]],
      ipucu: ['20 cm kısa kalıyor, tohumlar istasyonun dışına düşüyor.', '38 cm gidip bırak, 38 cm geri gel.'],
      neden: 'Bir çıkışta hem yük bırakıp hem yakındaki başka bir görevi yapmak süre kazandırır.' },
    { kod: 'karar', ad: 'Robot karar versin', kavram: 'Koşul ve uzaklık algılayıcı', sapma: 1, c: sol(30, 86, 0), duzen: UZAKTA, degisken: true,
      ne: ['Bu derste karşıdaki engelin yeri her çalıştırmada değişir. Mesafeyi önceden bilemezsin.', '"Olduğu sürece" bloğu, koşul doğru kaldıkça içini yapmayı sürdürür. Örneğin: engel 20 cm’den uzaksa 2 cm daha git.'],
      gorev: 'Engele 12 ile 24 cm kala dur, engele değme.', b: [I(60)], coz: [{ t: 'surece', k: { o: '>', a: { o: 'mesafe' }, b: 20 }, g: [I(2)] }],
      olcut: [['Uzaklık algılayıcısı kullanıldı', function (W, l) { return var_(l, 'surece') || var_(l, 'mesafeye') || var_(l, 'eger'); }], ['Engele 12 ile 24 cm kala durdu', function (W) { var m = W.robot ? M.mesafe(W) : 0; return m >= 12 && m <= 24; }]], onkez: 8,
      ipucu: ['Kontrol bölümünden "olduğu sürece" bloğunu, İşlem bölümünden karşılaştırmayı al.', 'Koşul: öndeki engelin uzaklığı > 20. İçine: ileri git 2 cm.', 'Kısa yolu da var: "önünde 20 cm kalana kadar ilerle".'],
      neden: 'Algılayıcı kullanan program, saha biraz değişse de çalışır.' },
    { kod: 'saglam', ad: 'On denemede sekiz', kavram: 'Güvenilirlik', sapma: 2, c: sag(210, 96, -90),
      ne: ['Bir kez olması yetmez. Turnuvada üç maçın var, program her seferinde çalışmalı.', 'Bu program yalnız mesafeye güveniyor. Sapma "çok" ayarında bazen tutuyor, bazen kaçırıyor.'],
      gorev: 'Programı düzelt: 10 denemenin en az 8’inde kapak insin.', b: [H(50), I(44), D(-90), I(44), D(90), H(30), I(17), K('asagi')], coz: [H(40), I(44), Y(-90), I(44), Y(0), H(30), CIZGI, I(14), K('asagi')], olcut: [['Kapak mata değdi', tam('kapak')]], onkez: 8,
      ipucu: ['Dönüş bloklarının yerine "başlangıç yönüne göre dön" kullan: ilki -90, ikincisi 0.', 'Son yaklaşmadan önce "siyah çizgiye kadar ilerle", sonra 14 cm git.'],
      neden: 'Mühendislik budur: dene, say, tek şeyi değiştir, yeniden say. Jüriye bu sayıları anlatırsın.' },
    { kod: 'ikigorev', ad: 'Tek çıkışta iki görev', kavram: 'Yol planlama', sapma: 1, c: sag(204, 96, -90),
      ne: ['Her çıkışta robotu hazırlamak süre yer. Birbirine yakın görevleri aynı çıkışa koymak akıllıcadır.', 'Bastonu kaldırdıktan sonra robot kapağa çok yakındır. İkisini birleştir.'],
      gorev: 'Bastonu kaldır, ardından kök kapağını indir. Robotu eve almadan.', b: [H(50), I(40), K('asagi'), H(30), I(20), K('yukari')], coz: [H(50), I(40), K('asagi'), H(30), I(20), K('yukari'), H(50), I(-12), Y(-90), I(38), Y(0), H(30), CIZGI, I(14), K('asagi')],
      olcut: [['Baston kalktı', function (W) { return W.baston; }], ['Kapak mata değdi', tam('kapak')]],
      ipucu: ['Bastondan sonra geri çekil, sola dön ve kapağın hizasına git.', 'Kapak bastonun 38 cm solunda. Dönüşlerde "başlangıç yönüne göre dön" kullan, sonra çizgiyi ara.'],
      neden: 'Maç stratejisi budur: az çıkış, çok görev, sağlam program.' }
  ];
  DERS.forEach(function (d, i) { d.no = i + 1; d.sapma = d.sapma === undefined ? 0 : d.sapma; });

  function dunya(d, tohum) {
    var z = d.duzen ? JSON.parse(JSON.stringify(d.duzen)) : undefined;
    if (d.degisken) { var r = tohum === undefined ? Math.random() : ((tohum * 7919) % 101) / 100; z.karinca = { x: Math.round(105 + r * 45), y: 86, yon: 0 }; }
    return M.dunya({ sapma: d.sapma, tohum: tohum, duzen: z });
  }
  /* Bitmiş bir çalıştırmanın denetimi: [{ad, ok}] */
  function denetle(d, W, l) { return d.olcut.map(function (o) { var k = false; try { k = !!o[1](W, l, d); } catch (e) {} return { ad: o[0], ok: k }; }); }
  function onKez(d, l) { var t = 0; for (var i = 0; i < 10; i++) { var W = dunya(d, 500 + i * 37); if (!M.calistir(W, d.c, l) && denetle(d, W, l).every(function (a) { return a.ok; })) t++; } return t; }
  return { DERS: DERS, dunya: dunya, denetle: denetle, onKez: onKez };
})(typeof daSaha !== 'undefined' ? daSaha : require('./saha-motor.js'));
if (typeof module !== 'undefined' && module.exports) module.exports = daSahaDers;
