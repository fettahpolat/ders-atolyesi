/* Ders Atölyesi · PolatCraft dünya üretimi ve örgü (polatcraft.html, docs/MIMARI.md 6.58)
   Bu dosya iki yerde çalışır: sayfada (blok listesi, çarpışma) ve Web Worker'da (üretim, ışık, örgü). Çizim js/pc-motor.js'te,
   oyun ve sunucu js/polatcraft.js'te.
   Dünya tohumdan üretilir; sunucuda yalnız değişen bloklar durur. Bu yüzden üretim kuralı değişirse eski dünyalar bozulur:
   var olan dünyanın üretimini değiştirme, yeni dünya ekle. Üretimde Math.sin/pow kullanma (tarayıcıdan tarayıcıya değişebilir). */
var PC = (function () {
  'use strict';
  var EN = 16, BOY = 96, KAT = 256, DENIZ = 32, YARI = 1024, KORU = 14, ORTA = 38, YILDIZ = 20;

  /* ---------- Bloklar. tur: k dolu · c delikli dolu (yaprak, cam) · s su · b buz · x bitki · g geçit · m sarmaşık
     y yarım blok · d kapalı kapı · a açık kapı · e eşya (kutulardan örülür)
     [no, ad, tür, üst doku, yan doku, alt doku, ışık (0-15), grup]; grup boşsa çantada çıkmaz */
  var B = [], AD = {};
  function blok(no, kod, ad, tur, ust, yan, alt, isik, grup) {
    B[no] = { no: no, kod: kod, ad: ad, tur: tur, d: [ust, yan || ust, alt || ust], isik: isik || 0, grup: grup || '' }; AD[kod] = no;
  }
  blok(1, 'oz', 'Öz taş', 'k', 'oz');
  blok(2, 'tas', 'Taş', 'k', 'tas', 0, 0, 0, 'doga');
  blok(3, 'toprak', 'Toprak', 'k', 'toprak', 0, 0, 0, 'doga');
  blok(4, 'cimen', 'Çimen', 'k', 'cimen', 'cimen_yan', 'toprak', 0, 'doga');
  blok(5, 'kum', 'Kum', 'k', 'kum', 0, 0, 0, 'doga');
  blok(6, 'kumtasi', 'Kum taşı', 'k', 'kumtasi', 0, 0, 0, 'yapi');
  blok(7, 'kar', 'Kar', 'k', 'kar', 0, 0, 0, 'doga');
  blok(8, 'karli', 'Karlı toprak', 'k', 'kar', 'kar_yan', 'toprak', 0, 'doga');
  blok(9, 'buz', 'Buz', 'b', 'buz', 0, 0, 0, 'doga');
  blok(10, 'su', 'Su', 's', 'su', 0, 0, 0, 'doga');
  blok(11, 'govde', 'Ağaç gövdesi', 'k', 'govde_ust', 'govde', 'govde_ust', 0, 'doga');
  blok(12, 'yaprak', 'Yaprak', 'c', 'yaprak', 0, 0, 0, 'doga');
  blok(13, 'pembe', 'Çiçekli yaprak', 'c', 'pembe', 0, 0, 0, 'doga');
  blok(14, 'cam_yaprak', 'Çam yaprağı', 'c', 'cam_yaprak', 0, 0, 0, 'doga');
  blok(15, 'palmiye', 'Palmiye gövdesi', 'k', 'palmiye_ust', 'palmiye', 'palmiye_ust', 0, 'doga');
  blok(16, 'tahta', 'Tahta', 'k', 'tahta', 0, 0, 0, 'yapi');
  blok(17, 'tugla', 'Tuğla', 'k', 'tugla', 0, 0, 0, 'yapi');
  blok(18, 'kesme', 'Kesme taş', 'k', 'kesme', 0, 0, 0, 'yapi');
  blok(19, 'cam', 'Cam', 'c', 'cam', 0, 0, 0, 'yapi');
  blok(20, 'fener', 'Fener', 'k', 'fener_ust', 'fener', 'fener_ust', 15, 'isik');
  blok(21, 'k_mavi', 'Mavi kristal', 'k', 'k_mavi', 0, 0, 11, 'isik');
  blok(22, 'k_mor', 'Mor kristal', 'k', 'k_mor', 0, 0, 11, 'isik');
  blok(23, 'k_yesil', 'Yeşil kristal', 'k', 'k_yesil', 0, 0, 11, 'isik');
  blok(24, 'aytasi', 'Ay taşı', 'k', 'aytasi', 0, 0, 0, 'doga');
  blok(25, 'aytozu', 'Ay tozu', 'k', 'aytozu', 0, 0, 0, 'doga');
  blok(26, 'bulut', 'Bulut', 'k', 'bulut', 0, 0, 0, 'doga');
  blok(27, 'kizil', 'Kızıl taş', 'k', 'kizil', 0, 0, 0, 'doga');
  blok(28, 'turuncu', 'Turuncu taş', 'k', 'turuncu', 0, 0, 0, 'doga');
  blok(29, 'metal', 'Metal levha', 'k', 'metal', 0, 0, 0, 'yapi');
  blok(30, 'karo', 'Karo', 'k', 'karo', 0, 0, 0, 'yapi');
  blok(31, 'zipzip', 'Zıplatan blok', 'k', 'zipzip', 'zipzip_yan', 'zipzip_yan', 0, 'ozel');
  blok(32, 'hiz', 'Hız yolu', 'k', 'hiz', 'hiz_yan', 'hiz_yan', 0, 'ozel');
  blok(33, 'nota', 'Nota taşı', 'k', 'nota', 0, 0, 0, 'ozel');
  blok(34, 'sarmasik', 'Sarmaşık (tırmanılır)', 'm', 'sarmasik', 0, 0, 0, 'ozel');
  blok(35, 'ot', 'Uzun ot', 'x', 'ot', 0, 0, 0, 'doga');
  blok(36, 'c_kirmizi', 'Kırmızı çiçek', 'x', 'c_kirmizi', 0, 0, 0, 'doga');
  blok(37, 'c_sari', 'Sarı çiçek', 'x', 'c_sari', 0, 0, 0, 'doga');
  blok(38, 'c_mavi', 'Mavi çiçek', 'x', 'c_mavi', 0, 0, 0, 'doga');
  blok(39, 'mantar', 'Işıklı mantar', 'x', 'mantar', 0, 0, 8, 'isik');
  blok(40, 'diken', 'Dikenli bitki', 'x', 'diken', 0, 0, 0, 'doga');
  blok(41, 'yildiz', 'Yıldız taşı', 'x', 'yildiz', 0, 0, 14);
  blok(42, 'gecit0', 'Geçit', 'g', 'gecit0', 0, 0, 12);
  blok(43, 'gecit1', 'Geçit', 'g', 'gecit1', 0, 0, 12);
  blok(44, 'gecit2', 'Geçit', 'g', 'gecit2', 0, 0, 12);
  blok(45, 'gecit3', 'Geçit', 'g', 'gecit3', 0, 0, 12);
  blok(46, 'gecit4', 'Geçit', 'g', 'gecit4', 0, 0, 12);
  [['r_kirmizi', 'Kırmızı'], ['r_turuncu', 'Turuncu'], ['r_sari', 'Sarı'], ['r_fistik', 'Fıstık yeşili'], ['r_yesil', 'Yeşil'], ['r_turkuaz', 'Turkuaz'], ['r_mavi', 'Mavi'],
    ['r_lacivert', 'Lacivert'], ['r_mor', 'Mor'], ['r_pembe', 'Pembe'], ['r_beyaz', 'Beyaz'], ['r_siyah', 'Siyah'], ['r_kahve', 'Kahverengi'], ['r_gri', 'Gri']]
    .forEach(function (r, i) { blok(48 + i, r[0], r[1] + ' blok', 'k', r[0], 0, 0, 0, 'renk'); });
  blok(62, 'kitaplik', 'Kitaplık', 'k', 'tahta', 'kitaplik', 'tahta', 0, 'yapi');
  blok(63, 'saman', 'Saman', 'k', 'saman', 0, 0, 0, 'yapi');
  blok(64, 'cakil', 'Çakıl', 'k', 'cakil', 0, 0, 0, 'yapi');
  blok(65, 'disko', 'Renkli ışık', 'k', 'disko', 0, 0, 14, 'isik');
  // 66 ve sonrası SQL 66 ister (pc_blok_olur). Kapı numaraları: çift = kapalı, bir fazlası = açık; 70 x boyunca, 72 z boyunca durur
  blok(66, 'y_tahta', 'Tahta basamak', 'y', 'tahta', 0, 0, 0, 'yapi');
  blok(67, 'y_kesme', 'Taş basamak', 'y', 'kesme', 0, 0, 0, 'yapi');
  blok(68, 'y_tugla', 'Tuğla basamak', 'y', 'tugla', 0, 0, 0, 'yapi');
  blok(69, 'y_kumtasi', 'Kum taşı basamak', 'y', 'kumtasi', 0, 0, 0, 'yapi');
  blok(70, 'kapi', 'Kapı', 'd', 'kapi_ust', 'kapi_alt'); // 77'deki dört yönlü kapı geldi; çantada görünmez, konmuş olanlar çalışır
  blok(71, 'kapi_xa', 'Kapı', 'a', 'kapi_ust', 'kapi_alt');
  blok(72, 'kapi_z', 'Kapı', 'd', 'kapi_ust', 'kapi_alt');
  blok(73, 'kapi_za', 'Kapı', 'a', 'kapi_ust', 'kapi_alt');
  blok(74, 'kiremit', 'Kiremit', 'k', 'kiremit', 0, 0, 0, 'yapi');
  blok(75, 'mermer', 'Mermer', 'k', 'mermer', 0, 0, 0, 'yapi');
  blok(76, 'y_kiremit', 'Kiremit basamak', 'y', 'kiremit', 0, 0, 0, 'yapi');
  /* ---------- Ev eşyası: 77-211. Numara = ilk numara + yön (0-3) + durum. Yön 0'da ön yüz +z'ye bakar; koyan kişi -z'ye bakıyordur.
     Numaralar kayıtlı dünyalarda durur: değiştirme, sona ekle. Sunucudaki pc_blok_olur, pc_cevrilir, pc_kap_mi (SQL 67) ile aynı olmalı. */
  var ES = {}; // tür → {ilk, son}
  function esya(ilk, n, kod, ad, tur, doku, grup, isik) {
    for (var i = 0; i < n; i++) { blok(ilk + i, i ? kod + i : kod, ad, 'e', doku, 0, 0, typeof isik === 'function' ? isik(i) : isik, i ? '' : grup); B[ilk + i].ana = ilk; B[ilk + i].es = tur; B[ilk + i].h = i; }
    ES[kod] = ilk;
  }
  function yanik(i) { return i > 3 ? 10 : 0; }
  esya(77, 16, 'kapi_t', 'Kapı', 'kapi', 'tahta', 'yapi'); esya(93, 16, 'kapi_m', 'Mavi kapı', 'kapi', 'r_mavi', 'yapi');
  esya(109, 4, 'sandik', 'Sandık', 'sandik', 'sandik', 'ev');
  esya(113, 4, 'bas_t', 'Tahta merdiven', 'basamak', 'tahta', 'yapi'); esya(117, 4, 'bas_k', 'Taş merdiven', 'basamak', 'kesme', 'yapi'); esya(121, 4, 'bas_u', 'Tuğla merdiven', 'basamak', 'tugla', 'yapi');
  esya(125, 1, 'cit', 'Çit', 'cit', 'tahta', 'yapi'); esya(126, 8, 'cit_kapi', 'Çit kapısı', 'citkapi', 'tahta', 'yapi');
  esya(134, 4, 'el_mer', 'El merdiveni', 'merdiven', 'el_merdiveni', 'yapi');
  esya(138, 5, 'mesale', 'Meşale', 'mesale', 'alev', 'isik', 13);
  esya(143, 1, 'masa', 'Masa', 'masa', 'tahta', 'ev'); esya(144, 4, 'sandalye', 'Sandalye', 'sandalye', 'tahta', 'ev');
  esya(148, 8, 'yatak', 'Yatak', 'yatak', 'kumas_m', 'ev'); esya(156, 4, 'bilgisayar', 'Bilgisayar', 'bilgisayar', 'pc_ekran', 'ev', 5); esya(160, 1, 'saksi', 'Saksı', 'saksi', 'kizil', 'ev');
  esya(161, 1, 'hali_k', 'Kırmızı halı', 'hali', 'hali_k', 'ev'); esya(162, 1, 'hali_m', 'Mavi halı', 'hali', 'hali_m', 'ev'); esya(163, 1, 'hali_y', 'Yeşil halı', 'hali', 'hali_y', 'ev');
  esya(164, 4, 'koltuk_k', 'Kırmızı koltuk', 'koltuk', 'kumas_k', 'ev'); esya(168, 4, 'koltuk_m', 'Mavi koltuk', 'koltuk', 'kumas_m', 'ev');
  esya(172, 8, 'ocak', 'Ocak', 'ocak', 'metal', 'mutfak', yanik); esya(180, 4, 'tezgah', 'Tezgâh', 'tezgah', 'tezgah_ust', 'mutfak'); esya(184, 4, 'lavabo', 'Lavabo', 'lavabo', 'tezgah_ust', 'mutfak');
  esya(188, 4, 'buzdolabi', 'Buzdolabı', 'buzdolabi', 'dolap_b', 'mutfak'); esya(192, 8, 'tv', 'Televizyon', 'tv', 'r_siyah', 'ev', yanik);
  esya(200, 1, 'pizza', 'Pizza', 'yemek', 'pizza', 'mutfak'); esya(201, 1, 'pasta', 'Pasta', 'yemek', 'pasta_ust', 'mutfak'); esya(202, 1, 'corba', 'Çorba', 'yemek', 'corba', 'mutfak'); esya(203, 1, 'meyve', 'Meyve tabağı', 'yemek', 'r_kirmizi', 'mutfak'); esya(204, 1, 'ekmek', 'Ekmek', 'yemek', 'ekmek', 'mutfak');
  esya(205, 1, 'caydanlik', 'Çaydanlık', 'caydanlik', 'metal', 'mutfak'); esya(206, 1, 'lamba', 'Ayaklı lamba', 'lamba', 'abajur', 'ev', 14); esya(207, 4, 'ust_dolap', 'Üst dolap', 'ustdolap', 'dolap_b', 'mutfak'); esya(211, 1, 'tencere', 'Tencere', 'tencere', 'r_kirmizi', 'mutfak');
  /* ---------- Bahçe, ray, düzenek: 212-249 (SQL 69). Ekin üç boydur; düzenekte çift numara kapalı, bir fazlası açıktır. 255 doğal hal demektir. */
  blok(212, 'tarla', 'Tarla', 'k', 'tarla', 'toprak', 'toprak', 0, 'bahce');
  [['bugday', 'Buğday'], ['havuc', 'Havuç'], ['domates', 'Domates']].forEach(function (e, i) { for (var k = 0; k < 3; k++) blok(213 + i * 3 + k, 'ekin_' + e[0] + (k + 1), k ? e[1] : e[1] + ' tohumu', 'x', 'ekin_' + e[0] + (k + 1), 0, 0, 0, k ? '' : 'bahce'); });
  blok(222, 'fidan', 'Fidan', 'x', 'fidan', 0, 0, 0, 'bahce');
  esya(223, 1, 'ray', 'Ray', 'ray', 'metal', 'duzenek');
  function acik(n) { return function (i) { return i ? n : 0; }; }
  esya(224, 2, 'kablo', 'Kablo', 'kablo', 'kablo', 'duzenek', acik(4)); esya(226, 2, 'kol', 'Kol', 'kol', 'r_gri', 'duzenek'); esya(228, 2, 'dugme', 'Düğme', 'dugme', 'r_kirmizi', 'duzenek'); esya(230, 2, 'plaka', 'Basma levhası', 'plaka', 'r_turkuaz', 'duzenek');
  blok(232, 'lamba_k', 'Düzenek lambası', 'k', 'lamba_k', 0, 0, 0, 'duzenek'); blok(233, 'lamba_a', 'Düzenek lambası', 'k', 'lamba_a', 0, 0, 15);
  blok(234, 've_k', 'VE bloğu', 'k', 'kapi_cikis', 've_k', 'metal', 0, 'duzenek'); blok(235, 've_a', 'VE bloğu', 'k', 'kapi_cikis_y', 've_a', 'metal', 7);
  blok(236, 'degil_k', 'DEĞİL bloğu', 'k', 'kapi_cikis', 'degil_k', 'metal'); blok(237, 'degil_a', 'DEĞİL bloğu', 'k', 'kapi_cikis_y', 'degil_a', 'metal', 7, 'duzenek');
  blok(238, 'fisek_kutu', 'Fişek kutusu', 'k', 'fisek_ust', 'fisek_yan', 'r_kirmizi', 0, 'duzenek'); blok(239, 'asansor', 'Asansör', 'k', 'asansor', 'metal', 'metal', 5, 'ozel');
  esya(240, 4, 'tablo_a', 'Manzara tablosu', 'tablo', 'tablo_a', 'ev'); esya(244, 4, 'tablo_b', 'Çiçek tablosu', 'tablo', 'tablo_b', 'ev');
  esya(248, 1, 'kamp', 'Kamp ateşi', 'kamp', 'alev', 'isik', 14); blok(249, 'is_masasi', 'Çalışma masası', 'k', 'is_masasi', 'is_masasi_yan', 'tahta', 0, 'ev');
  /* 250-251: güç masası ve iksir kazanı (SQL 77). 252-254 boş. */
  blok(250, 'guc_masasi', 'Güç masası', 'k', 'guc_ust', 'guc_yan', 'kesme', 6, 'ev'); esya(251, 1, 'kazan', 'İksir kazanı', 'kazan', 'kazan', 'mutfak', 4);
  var SONB = 251;
  /* Elde tutulan eşya: dünyaya konmaz, sandıkta durur (SQL 67). */
  var E = {};
  [['kazma', 'Kazma', 'Taşı ve kayayı çabuk kırar.'], ['firca', 'Boya fırçası', 'Sağ tıkla: bloğun rengini değiştirir.'], ['durbun', 'Dürbün', 'Sağ tıkla: uzağı yakın gösterir.'], ['balon', 'Balon', 'Elindeyken yavaş düşersin.'], ['para', 'Altın para', ''], ['mucevher', 'Mücevher', ''], ['anahtar', 'Anahtar', ''], ['kitap', 'Kitap', ''], ['ayi', 'Oyuncak ayı', ''], ['kupa', 'Kupa', ''],
    ['capa', 'Çapa', 'Sağ tıkla: toprağı tarla yapar.'], ['sulama', 'Sulama kabı', 'Sağ tıkla: ekini ve fidanı büyütür.'], ['balta', 'Balta', 'Ağacın gövdesini tepeye kadar keser.'], ['olta', 'Olta', 'Suya sağ tıkla. Şamandıra batınca yeniden tıkla.'], ['yem', 'Yem', 'Hayvana sağ tıkla: arkadaşın olur, peşinden gelir.'],
    ['kayik', 'Kayık', 'Suya sağ tıkla ve bin. Shift indirir.'], ['vagon', 'Vagon', 'Raya sağ tıkla ve bin. Shift indirir.'], ['planor', 'Planör', 'Yüksekten atla, havadayken Boşluğa bas.'], ['fisek', 'Havai fişek', 'Sağ tıkla: gökyüzüne çıkar.'],
    ['bugday', 'Buğday', 'Ekmek, yem ve saman olur.'], ['havuc', 'Havuç', 'yemek'], ['domates', 'Domates', 'yemek'], ['yumurta', 'Yumurta', 'Pasta yapmaya yarar.'], ['sut', 'Süt', 'yemek'], ['yun', 'Yün', 'Yatak, koltuk ve olta yapmaya yarar.'], ['balik', 'Balık', 'yemek'], ['komur', 'Kömür', 'Meşale ve kamp ateşi yapmaya yarar.'], ['demir', 'Demir', 'Ray, kablo ve alet yapmaya yarar.'], ['elma', 'Elma', 'yemek'],
    ['yastik', 'Yastık', 'Yastık savaşı için. Vurduğunu geri iter.'], ['kurek', 'Kürek', 'Toprak, kum ve karı çabuk kazar.'], ['dkazma', 'Demir kazma', 'Taşı çok çabuk kırar, 3×3 blok birden açar.'], ['yara', 'Yara bandı', 'Sağ tıkla: üç kalp iyileştirir.'], ['degnek', 'Işık değneği', 'Gece yaratıklarına karşı en iyisi.'], ['kask', 'Kask', 'Sağ tıkla: giyer ya da çıkarırsın.'], ['yelek', 'Koruyucu yelek', 'Sağ tıkla: giyer ya da çıkarırsın.'],
    ['kemik', 'Kemik tozu', 'Ekine sağ tıkla: hemen olgunlaşır.'], ['ip', 'İp', 'Dört ip bir yün eder.'], ['jole', 'Jöle', 'Zıplatan blok yapmaya yarar.'], ['kartopu', 'Kartopu', 'Sağ tıkla: atarsın.'],
    ['yay', 'Yay', 'Sağ tık basılı tut, bırakınca ok atar.'], ['ok', 'Ok', 'Yayla atılır.'], ['sise', 'Boş şişe', 'Suya sağ tıkla: dolar.'], ['su_sise', 'Su dolu şişe', 'İksir kazanının yanında iksire dönüşür.'],
    ['ik_sifa', 'Şifa iksiri', 'Sağ tıkla: beş kalp iyileştirir.'], ['ik_hiz', 'Hız iksiri', 'Sağ tıkla: çok hızlı koşarsın.'], ['ik_zipla', 'Zıplama iksiri', 'Sağ tıkla: iki blok yükseğe zıplarsın.'], ['ik_gece', 'Gece görüşü iksiri', 'Sağ tıkla: karanlıkta görürsün.'],
    ['ik_nefes', 'Su altı iksiri', 'Sağ tıkla: su altında nefesin bitmez.'], ['ik_guc', 'Kuvvet iksiri', 'Sağ tıkla: güçlü vurur, çabuk kırarsın.'], ['ik_tuy', 'Tüy iksiri', 'Sağ tıkla: tüy gibi yavaş düşersin.'], ['ik_gizli', 'Gizlenme iksiri', 'Sağ tıkla: gece yaratıkları seni görmez.']]
    .forEach(function (e, i) { E[301 + i] = { no: 301 + i, kod: e[0], ad: e[1], soz: e[2] === 'yemek' ? 'Sağ tıkla: yersin.' : e[2], yenir: e[2] === 'yemek', d: ['e_' + e[0]], grup: 'esya' }; });
  function nes(b) { return B[b] || E[b]; }

  /* ---------- Eşyanın kutuları (16'da bir blok): [x0,y0,z0,x1,y1,z1, doku, {yüz: tam doku}, yalnız bu yüzler]
     Yüz: 0 +x, 1 -x, 2 üst, 3 alt, 4 +z (ön), 5 -z. kom(dx,dy,dz) yön 0'a göre komşu blok. Dönen kutular da yön 0'a göredir; dondur() çevirir. */
  function ayniTur(b, tur) { return b && B[b] && B[b].es === tur; }
  function ustParca(b, kom) { var n = 0; while (n < 12 && ayniTur(kom(0, -1 - n, 0), B[b].es) && B[kom(0, -1 - n, 0)].ana === B[b].ana) n++; return n % 2 === 1; } // iki blok boyundaki eşyanın üstü mü
  var MODEL = {
    kapi: function (b, kom) { var h = B[b].h, ad = (B[b].ana === ES.kapi_m ? 'kapim_' : 'kapit_') + (ustParca(b, kom) ? 'ust' : 'alt'), t = B[b].d[0]; return h & 4 ? (h & 8 ? [[13, 0, 0, 16, 16, 16, t, { 0: ad, 1: ad }]] : [[0, 0, 0, 3, 16, 16, t, { 0: ad, 1: ad }]]) : [[0, 0, 13, 16, 16, 16, t, { 4: ad, 5: ad }]]; },
    sandik: function () { return [[1, 0, 1, 15, 8, 15, 'sandik'], [1, 10, 1, 15, 14, 15, 'sandik', { 2: 'sandik_ust' }], [0, 8, 0, 16, 10, 15, 'r_kahve'], [6, 6, 15, 10, 12, 16, 'r_sari']]; },
    basamak: function (b) { var t = B[b].d[0]; return [[0, 0, 0, 16, 8, 16, t], [0, 8, 0, 16, 16, 8, t]]; },
    cit: function (b, kom) { var l = [[6, 0, 6, 10, 16, 10, 'govde']]; [[1, 0, [10, 16]], [-1, 0, [0, 6]], [0, 1, [10, 16]], [0, -1, [0, 6]]].forEach(function (k) { var n = kom(k[0], 0, k[1]); if (!(T[n] === 1 || ayniTur(n, 'cit') || ayniTur(n, 'citkapi'))) return; [[5, 8], [11, 14]].forEach(function (y) { l.push(k[0] ? [k[2][0], y[0], 7, k[2][1], y[1], 9, 'tahta'] : [7, y[0], k[2][0], 9, y[1], k[2][1], 'tahta']); }); }); return l; },
    citkapi: function (b) { var l = [[0, 2, 6, 2, 16, 10, 'govde'], [14, 2, 6, 16, 16, 10, 'govde']]; if (B[b].h & 4) [0, 14].forEach(function (x) { l.push([x, 5, 0, x + 2, 8, 6, 'tahta'], [x, 11, 0, x + 2, 14, 6, 'tahta'], [x, 8, 0, x + 2, 11, 2, 'tahta']); }); else l.push([2, 5, 7, 14, 8, 9, 'tahta'], [2, 11, 7, 14, 14, 9, 'tahta'], [6, 8, 7, 10, 11, 9, 'tahta']); return l; },
    merdiven: function () { return [[0, 0, 0, 16, 16, 1, 'el_merdiveni', { 4: 'el_merdiveni', 5: 'el_merdiveni' }, [4, 5]]]; },
    mesale: function (b) { return B[b].h ? [[7, 3, 1, 9, 11, 3, 'govde'], [6, 11, 0, 10, 15, 4, 'alev']] : [[7, 0, 7, 9, 9, 9, 'govde'], [6, 9, 6, 10, 13, 10, 'alev']]; },
    masa: function (b, kom) { var l = [[0, 13, 0, 16, 16, 16, 'tahta']]; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (k) { if (ayniTur(kom(k[0], 0, 0), 'masa') || ayniTur(kom(0, 0, k[1]), 'masa')) return; var x = k[0] < 0 ? 1 : 12, z = k[1] < 0 ? 1 : 12; l.push([x, 0, z, x + 3, 13, z + 3, 'govde']); }); return l; },
    sandalye: function () { return [[3, 7, 3, 13, 9, 13, 'tahta'], [3, 0, 3, 5, 7, 5, 'govde'], [11, 0, 3, 13, 7, 5, 'govde'], [3, 0, 11, 5, 7, 13, 'govde'], [11, 0, 11, 13, 7, 13, 'govde'], [3, 9, 3, 5, 18, 5, 'govde'], [11, 9, 3, 13, 18, 5, 'govde'], [5, 12, 3, 11, 17, 4, 'tahta']]; },
    yatak: function (b) { return B[b].h > 3 ? [[0, 3, 0, 16, 5, 16, 'tahta'], [1, 5, 2, 15, 9, 16, 'r_beyaz'], [2, 9, 3, 14, 11, 9, 'r_beyaz'], [0, 0, 0, 16, 15, 2, 'tahta']] : [[0, 3, 0, 16, 5, 16, 'tahta'], [0, 5, 0, 16, 10, 15, 'kumas_m'], [0, 0, 14, 16, 8, 16, 'tahta']]; },
    bilgisayar: function () { return [[5, 0, 4, 11, 1, 9, 'r_siyah'], [7, 1, 5, 9, 4, 7, 'r_siyah'], [1, 4, 5, 15, 14, 7, 'r_siyah', { 4: 'pc_ekran' }], [2, 0, 10, 12, 1, 14, 'r_gri', { 2: 'klavye' }], [13, 0, 11, 15, 1, 14, 'r_beyaz']]; },
    saksi: function () { return [[5, 0, 5, 11, 6, 11, 'kizil'], [4, 5, 4, 12, 7, 12, 'kizil', { 2: 'toprak' }], [7, 7, 7, 9, 10, 9, 'r_yesil'], [3, 9, 3, 13, 16, 13, 'yaprak']]; },
    hali: function (b) { return [[0, 0, 0, 16, 1, 16, B[b].d[0], { 2: B[b].d[0] }]]; },
    koltuk: function (b, kom) { var t = B[b].d[0], l = [[0, 2, 1, 16, 8, 15, t], [0, 8, 1, 16, 16, 5, t], [1, 8, 5, 15, 9, 14, 'r_beyaz'], [1, 0, 2, 3, 2, 4, 'govde'], [13, 0, 2, 15, 2, 4, 'govde'], [1, 0, 12, 3, 2, 14, 'govde'], [13, 0, 12, 15, 2, 14, 'govde']]; if (!ayniTur(kom(-1, 0, 0), 'koltuk')) l.push([0, 8, 5, 3, 12, 15, t]); if (!ayniTur(kom(1, 0, 0), 'koltuk')) l.push([13, 8, 5, 16, 12, 15, t]); return l; },
    ocak: function (b) { var y = B[b].h & 4 ? '_y' : ''; return [[0, 0, 0, 16, 15, 16, 'r_beyaz', { 4: 'ocak_on' + y }], [0, 15, 0, 16, 16, 16, 'r_siyah', { 2: 'ocak_ust' + y }]]; },
    tezgah: function () { return [[0, 0, 0, 16, 14, 15, 'dolap_b', { 4: 'dolap_on' }], [0, 14, 0, 16, 16, 16, 'tezgah_ust']]; },
    lavabo: function () { return [[0, 0, 0, 16, 11, 15, 'dolap_b', { 4: 'dolap_on' }], [0, 11, 0, 16, 16, 3, 'tezgah_ust'], [0, 11, 13, 16, 16, 16, 'tezgah_ust'], [0, 11, 3, 3, 16, 13, 'tezgah_ust'], [13, 11, 3, 16, 16, 13, 'tezgah_ust'], [3, 11, 3, 13, 14, 13, 'su_durgun'], [7, 16, 1, 9, 21, 3, 'metal'], [7, 20, 3, 9, 21, 7, 'metal']]; },
    buzdolabi: function (b, kom) { var u = ustParca(b, kom); return [[1, 0, 1, 15, u ? 15 : 16, 14, 'dolap_b', { 4: u ? 'buzd_ust' : 'buzd_alt' }], [12, u ? 2 : 5, 14, 13, u ? 11 : 14, 15, 'metal']]; },
    tv: function (b) { return [[4, 0, 5, 12, 1, 11, 'r_siyah'], [7, 1, 7, 9, 3, 9, 'r_siyah'], [0, 3, 7, 16, 14, 9, 'r_siyah', { 4: B[b].h & 4 ? 'tv_y' : 'tv' }]]; },
    yemek: function (b) {
      var T_ = [3, 0, 3, 13, 1, 13, 'r_beyaz'];
      if (b === ES.pizza) return [[1, 0, 1, 15, 1, 15, 'tahta'], [1, 1, 1, 15, 2, 15, 'pizza', { 2: 'pizza' }, [2]]];
      if (b === ES.pasta) return [[2, 0, 2, 14, 1, 14, 'r_beyaz'], [3, 1, 3, 13, 8, 13, 'pasta_yan', { 0: 'pasta_yan', 1: 'pasta_yan', 2: 'pasta_ust', 4: 'pasta_yan', 5: 'pasta_yan' }], [7, 8, 7, 9, 12, 9, 'r_beyaz'], [7, 12, 7, 9, 14, 9, 'alev']];
      if (b === ES.corba) return [T_, [4, 1, 4, 12, 5, 12, 'r_turkuaz', { 2: 'corba' }], [11, 4, 7, 15, 5, 8, 'metal']];
      if (b === ES.meyve) return [[2, 0, 2, 14, 1, 14, 'r_beyaz'], [3, 1, 4, 7, 5, 8, 'r_kirmizi'], [8, 1, 3, 12, 5, 7, 'r_fistik'], [4, 1, 9, 8, 5, 13, 'r_turuncu'], [9, 1, 8, 13, 4, 12, 'r_mor'], [6, 5, 6, 10, 8, 10, 'r_sari'], [5, 5, 5, 6, 6, 6, 'govde']];
      return [[2, 0, 3, 14, 1, 13, 'tahta'], [3, 1, 5, 13, 6, 11, 'ekmek']];
    },
    caydanlik: function () { return [[4, 0, 4, 12, 5, 12, 'metal'], [5, 5, 5, 11, 9, 11, 'metal'], [7, 9, 7, 9, 10, 9, 'r_siyah'], [12, 3, 7, 14, 5, 9, 'metal'], [13, 5, 7, 14, 6, 9, 'metal'], [2, 1, 7, 4, 4, 9, 'r_siyah'], [3, 6, 7, 5, 8, 9, 'r_siyah']]; },
    tencere: function () { return [[4, 0, 4, 12, 6, 12, 'r_kirmizi'], [3, 6, 3, 13, 7, 13, 'metal'], [7, 7, 7, 9, 9, 9, 'r_siyah'], [2, 4, 6, 4, 5, 10, 'r_siyah'], [12, 4, 6, 14, 5, 10, 'r_siyah']]; },
    lamba: function () { return [[4, 0, 4, 12, 1, 12, 'metal'], [7, 1, 7, 9, 9, 9, 'metal'], [3, 8, 3, 13, 16, 13, 'abajur']]; },
    ustdolap: function () { return [[0, 2, 0, 16, 16, 8, 'dolap_b', { 4: 'dolap_on' }]]; },
    ray: function (b, kom) {
      var y = rayYon(kom), l = [], i; function r(k) { return Math.round(k); }
      if (y[0][0] === -y[1][0] && y[0][1] === -y[1][1]) { // düz ya da yokuş; önce +z'ye doğru kurulur, sonra döndürülür
        var ust = y[0][2] > 0 ? y[0] : y[1][2] > 0 ? y[1] : null, d = ust || y[0], n = d[1] > 0 ? 0 : d[0] > 0 ? 1 : d[1] < 0 ? 2 : 3;
        for (i = 0; i < 4; i++) { var h = ust ? i * 4 : 0; if (!ust && i) continue; var s = ust ? i * 4 : 0, e = ust ? s + 4 : 16; l.push([3, h + 1, s, 5, h + 3, e, 'metal'], [11, h + 1, s, 13, h + 3, e, 'metal']); }
        [1, 6, 11].forEach(function (k) { var h = ust ? k & ~3 : 0; l.push([1, h, k, 15, h + 1, k + 3, 'govde']); }); return dondur(l, n);
      }
      var kx = y[0][0] || y[1][0], kz = y[0][1] || y[1][1], X = kx > 0 ? 16 : 0, Z = kz > 0 ? 16 : 0; // viraj: köşe çevresinde çeyrek daire
      [4, 12].forEach(function (R) { for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 1.5708, x = X - kx * R * Math.cos(a), z = Z - kz * R * Math.sin(a), g = R > 5 ? 2 : 1.3; l.push([Math.max(0, r(x - g)), 1, Math.max(0, r(z - g)), Math.min(16, r(x + g)), 3, Math.min(16, r(z + g)), 'metal']); } });
      [0.35, 0.8, 1.25].forEach(function (a) { var x = X - kx * 8 * Math.cos(a), z = Z - kz * 8 * Math.sin(a); l.push([Math.max(0, r(x - 4)), 0, Math.max(0, r(z - 4)), Math.min(16, r(x + 4)), 1, Math.min(16, r(z + 4)), 'govde']); }); return l;
    },
    kablo: function (b, kom) {
      var t = B[b].h ? 'kablo_y' : 'kablo', l = [[6, 0, 6, 10, 2, 10, t]];
      [[1, 0, 10, 0, 7, 16, 9], [-1, 0, 0, 0, 7, 6, 9], [0, 1, 7, 0, 10, 9, 16], [0, -1, 7, 0, 0, 9, 6]].forEach(function (k) {
        var n = kom(k[0], 0, k[1]), yuk = ayniTur(kom(k[0], 1, k[1]), 'kablo') && T[kom(0, 1, 0)] !== 1; if (!(devreMi(n) || yuk || (T[n] !== 1 && ayniTur(kom(k[0], -1, k[1]), 'kablo')))) return; l.push([k[2], 0, k[4], k[5], 1, k[6], t]);
        if (yuk) l.push(k[0] ? [k[0] > 0 ? 15 : 0, 0, 7, k[0] > 0 ? 16 : 1, 16, 9, t] : [7, 0, k[1] > 0 ? 15 : 0, 9, 16, k[1] > 0 ? 16 : 1, t]);
      }); return l;
    },
    kol: function (b) { var a = B[b].h, l = [[5, 0, 4, 11, 3, 12, 'kesme']]; [[7, 3, 7, 9, 6, 9], [7, 6, 5, 9, 9, 7], [7, 9, 3, 9, 11, 5], [6, 11, 1, 10, 14, 4]].forEach(function (k, i) { if (a) k = [k[0], k[1], 16 - k[5], k[3], k[4], 16 - k[2]]; l.push(k.concat(i > 2 ? (a ? 'r_yesil' : 'r_kirmizi') : 'govde')); }); return l; },
    dugme: function (b) { return [[3, 0, 3, 13, 2, 13, 'kesme'], [5, 2, 5, 11, B[b].h ? 3 : 5, 11, B[b].h ? 'r_yesil' : 'r_kirmizi']]; },
    plaka: function (b) { return [[1, 0, 1, 15, B[b].h ? 1 : 2, 15, B[b].h ? 'r_yesil' : 'r_turkuaz']]; },
    tablo: function (b) { return [[1, 2, 0, 15, 14, 1, 'govde', { 4: B[b].d[0] }]]; },
    kamp: function () { return [[1, 0, 3, 15, 3, 6, 'govde'], [1, 0, 10, 15, 3, 13, 'govde'], [3, 2, 1, 6, 5, 15, 'govde'], [10, 2, 1, 13, 5, 15, 'govde'], [5, 4, 5, 11, 10, 11, 'alev'], [6, 10, 6, 10, 14, 10, 'alev']]; },
    kazan: function () { return [[3, 0, 3, 5, 3, 5, 'r_siyah'], [11, 0, 3, 13, 3, 5, 'r_siyah'], [3, 0, 11, 5, 3, 13, 'r_siyah'], [11, 0, 11, 13, 3, 13, 'r_siyah'], [2, 3, 2, 14, 10, 14, 'kazan'], [1, 10, 1, 15, 12, 15, 'metal', { 2: 'kazan_ust' }], [0, 7, 6, 2, 9, 10, 'r_sari'], [14, 7, 6, 16, 9, 10, 'r_sari']]; }
  };
  /* Rayın iki ucu: [dx, dz, dy]. Karşılıklı iki komşu varsa düz geçer, yoksa ilk iki komşuya döner; tek komşu varsa onunla düz durur. */
  var YON4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  function rayYon(kom) {
    var v = YON4.map(function (d) { for (var i = 0; i < 3; i++) { var y = [0, 1, -1][i]; if (ayniTur(kom(d[0], y, d[1]), 'ray')) return [d[0], d[1], y]; } return null; }), l = v.filter(Boolean);
    if (v[0] && v[2]) return [v[0], v[2]]; if (v[1] && v[3]) return [v[1], v[3]]; if (l.length > 1) return [l[0], l[1]]; if (l.length) return [l[0], [-l[0][0], -l[0][1], 0]]; return [[0, 1, 0], [0, -1, 0]];
  }
  /* Düzenek: kablonun bağlandığı bloklar */
  var DEVRE = { kablo: 1, kol: 1, dugme: 1, plaka: 1, kapi: 1, citkapi: 1, ocak: 1, tv: 1 };
  function devreMi(b) { return b >= 232 && b <= 238 || b === AD.nota || (T[b] === 11 && !!DEVRE[B[b].es]); }
  var YONSUZ = { kazan: 1, ray: 1, kablo: 1, kol: 1, dugme: 1, plaka: 1, kamp: 1 }, INCE = { mesale: 1, merdiven: 1, hali: 1, ray: 1, kablo: 1, kol: 1, dugme: 1, plaka: 1, tablo: 1, kamp: 1 };
  function yonu(b) { var e = B[b]; return YONSUZ[e.es] ? 0 : e.es === 'mesale' ? Math.max(0, e.h - 1) : e.h & 3; }
  function donV(x, z, d) { for (d &= 3; d > 0; d--) { var t = x; x = z; z = -t; } return [x, z]; }
  var YZD = [5, 4, 2, 3, 0, 1]; // bir çeyrek dönüşte: +x→-z, -x→+z, +z→+x, -z→-x
  function dondur(l, d) { // kutuları d çeyrek çevirir: (x, z) → (z, 16 - x)
    for (d &= 3; d > 0; d--) l = l.map(function (k) { var y = {}, e = k[7]; for (var f in e) y[YZD[f]] = e[f]; return [k[2], k[1], 16 - k[3], k[5], k[4], 16 - k[0], k[6], y, k[8] && k[8].map(function (f) { return YZD[f]; })]; });
    return l;
  }
  function hava() { return 0; }
  function model(b, kom) { var d = yonu(b), l = MODEL[B[b].es](b, kom === hava ? hava : function (x, y, z) { var v = donV(x, z, d); return kom(v[0], y, v[1]); }); return dondur(l, d); }
  /* Çarpışma kutuları: null ise içinden geçilir */
  function carpisma(b, kom) {
    var e = B[b], h = e.h, l;
    if (e.es === 'kapi' || e.es === 'basamak') return model(b, kom); if (INCE[e.es] || (e.es === 'citkapi' && h & 4)) return null;
    if (e.es === 'cit') return model(b, kom).map(function (k) { return [k[0], 0, k[2], k[3], 24, k[5]]; });
    l = { citkapi: [0, 0, 6, 16, 24, 10], sandik: [1, 0, 1, 15, 14, 15], sandalye: [3, 0, 3, 13, 9, 13], yatak: [0, 0, 0, 16, 9, 16], bilgisayar: [1, 0, 4, 15, 14, 9], saksi: [4, 0, 4, 12, 16, 12], koltuk: [0, 0, 1, 16, 9, 15], buzdolabi: [1, 0, 1, 15, 16, 15], tv: [0, 0, 6, 16, 14, 10], yemek: [2, 0, 2, 14, 5, 14], caydanlik: [4, 0, 4, 12, 9, 12], tencere: [3, 0, 3, 13, 7, 13], kazan: [1, 0, 1, 15, 12, 15], lamba: [4, 0, 4, 12, 16, 12], ustdolap: [0, 2, 0, 16, 16, 8] }[e.es] || [0, 0, 0, 16, 16, 16];
    return dondur([l], yonu(b));
  }
  /* Çantadaki resim ve eldeki görünüş: iki blokluk eşya bir arada. Kutular 0-16 dışına taşabilir. */
  function sergi(b) {
    if (B[b].es === 'kablo') return model(b, function (x, y, z) { return !y && (x || z) ? b : 0; }); var e = B[b], l = model(b, hava); function kay(k, y, z) { k = k.slice(); k[1] += y; k[4] += y; k[2] += z; k[5] += z; return k; }
    if (e.es === 'kapi' || e.es === 'buzdolabi') { l = l.concat(dondur(MODEL[e.es](b, function (x, y) { return y === -1 ? b : 0; }), yonu(b)).map(function (k) { return kay(k, 16, 0); })); } else if (e.es === 'yatak') l = l.map(function (k) { return kay(k, 0, 16); }).concat(model(b + 4, hava)); return l;
  }
  var CEVIR = { kapi: 1, citkapi: 1, ocak: 1, tv: 1 }; // sağ tıkla durumu değişenler
  function cevir(b) { return B[b].ana + (B[b].h ^ 4); }
  function kapMi(b) { var e = B[b]; return !!e && (e.es === 'sandik' || e.es === 'buzdolabi' || e.es === 'ustdolap'); } // içine eşya konur

  var DOKU = [], DNO = {};
  function dokuEkle(d) { if (!(d in DNO)) { DNO[d] = DOKU.length; DOKU.push(d); } }
  B.forEach(function (b) { if (b) b.d.forEach(dokuEkle); }); for (var e_ in E) dokuEkle(E[e_].d[0]);

  /* Hızlı tablolar: T tür (0 hava, 1 dolu, 2 delikli, 3 su, 4 buz, 5 bitki, 6 geçit, 7 sarmaşık, 8 yarım, 9 kapalı kapı, 10 açık kapı, 11 eşya), KAPAR ışığı keser */
  var T = new Uint8Array(256), KAPAR = new Uint8Array(256), ISIK = new Uint8Array(256), D3 = new Uint8Array(256 * 3), TNO = { k: 1, c: 2, s: 3, b: 4, x: 5, g: 6, m: 7, y: 8, d: 9, a: 10, e: 11 };
  B.forEach(function (b) { if (!b) return; T[b.no] = TNO[b.tur]; KAPAR[b.no] = b.tur === 'k' ? 1 : 0; ISIK[b.no] = b.isik; for (var i = 0; i < 3; i++) D3[b.no * 3 + i] = DNO[b.d[i]]; });
  B.forEach(function (b) { if (b && b.es) [hava, function (x, y) { return y === -1 ? b.no : 0; }].forEach(function (k) { MODEL[b.es](b.no, k).forEach(function (q) { dokuEkle(q[6]); for (var f in q[7]) dokuEkle(q[7][f]); }); }); });
  function dolu(b) { var t = T[b]; return t === 1 || t === 2 || t === 4 || t === 8 || t === 9; }
  function tam(b) { var t = T[b]; return t === 1 || t === 2 || t === 4; } // bütün hücreyi dolduran: üstüne konur, duvarına asılır
  /* Çarpışma kutusu: blok içinde [x0, y0, z0, x1, y1, z1] */
  var KTAM = [0, 0, 0, 1, 1, 1], KYARIM = [0, 0, 0, 1, 0.5, 1], KX = [0, 0, 0.4, 1, 1, 0.6], KZ = [0.4, 0, 0, 0.6, 1, 1];
  function kutu(b) { var t = T[b]; return t === 8 ? KYARIM : t === 9 ? (b === 70 ? KX : KZ) : dolu(b) ? KTAM : null; }
  /* Öğrencinin koyabildiği bloklar; sunucudaki pc_blok_olur ile aynı */
  function koyulur(b) { return b === 0 || (b >= 2 && b <= SONB && !(b >= 41 && b <= 47)); }

  /* ---------- Gürültü (yalnız + - * ile; her bilgisayarda aynı sonuç) */
  function kar3(x, z, s) { var h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(s, 2147483647 - 61) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return (h ^ (h >>> 16)) >>> 0; }
  function rnd(x, z, s) { return kar3(x, z, s) / 4294967296; }
  function yum(t) { return t * t * (3 - 2 * t); }
  function vn(x, z, s) {
    var x0 = Math.floor(x), z0 = Math.floor(z), u = yum(x - x0), v = yum(z - z0);
    var a = rnd(x0, z0, s), b = rnd(x0 + 1, z0, s), c = rnd(x0, z0 + 1, s), d = rnd(x0 + 1, z0 + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, z, s, n) { var t = 0, g = 0.5, m = 0; for (var i = 0; i < n; i++) { t += vn(x, z, s + i * 101) * g; m += g; g *= 0.5; x = x * 2 + 17.3; z = z * 2 - 9.7; } return t / m; }
  function ara(a, b, x) { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : yum(x); }
  function kv3(x, y, z, s) { return rnd(Math.imul(x, 73) + Math.imul(y, 7919) | 0, Math.imul(z, 179) - Math.imul(y, 104729) | 0, s); }
  function vn3(x, y, z, s) {
    var x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), u = yum(x - x0), v = yum(y - y0), w = yum(z - z0);
    function k(a, b, c) { return kv3(x0 + a, y0 + b, z0 + c, s); }
    var a = k(0, 0, 0) * (1 - u) + k(1, 0, 0) * u, b = k(0, 1, 0) * (1 - u) + k(1, 1, 0) * u, c = k(0, 0, 1) * (1 - u) + k(1, 0, 1) * u, d = k(0, 1, 1) * (1 - u) + k(1, 1, 1) * u;
    return (a * (1 - v) + b * v) * (1 - w) + (c * (1 - v) + d * v) * w;
  }

  /* ---------- Dünyalar. gok: [üst, ufuk] gündüz renkleri */
  var DUNYA = [
    { ad: 'Yeşil Vadi', kisa: 'Vadi', renk: '#4aa564', soz: 'Tepeler, göller, çiçekli ormanlar', yer: 1, gok: ['#5aa9e6', '#d3ecf8'] },
    { ad: 'Altın Çöl', kisa: 'Çöl', renk: '#d9962b', soz: 'Kumullar, renkli kayalar, piramitler', yer: 1, gok: ['#6cb2dd', '#f6e2b8'] },
    { ad: 'Buz Ülkesi', kisa: 'Buz', renk: '#5ab3d6', soz: 'Donmuş göller, çamlar, buz kuleleri', yer: 1, gok: ['#7db6df', '#e8f2f8'] },
    { ad: 'Bulut Adaları', kisa: 'Bulut', renk: '#b06fd0', soz: 'Havada duran adalar, gökkuşakları', yer: 0.75, gok: ['#7a8ff0', '#fbd9ec'] },
    { ad: 'Ay Üssü', kisa: 'Ay', renk: '#7c86a5', soz: 'Az yer çekimi, kraterler, roketler', yer: 0.3, gok: ['#05070f', '#141a2e'], gece: true },
    { ad: 'Çarşı Kasabası', kisa: 'Çarşı', renk: '#c2543d', soz: 'Dükkânlar, buluşma meydanı, ev arsaları', yer: 1, gok: ['#5aa9e6', '#d3ecf8'], kasaba: true }
  ];

  /* ---------- Çarşı Kasabası (dünya 5; 6.58.4). Ortada çarşı, çevresinde 48 ev arsası; dışı yaban. Yerler sunucudaki pc_arsa_no ile aynıdır, değiştirilmez.
     18'lik kareler: 4 blok yol, 14 blok arsa. Ortadaki 4x4 kare çarşıdır. */
  var KASABA = 5, KB = -74;
  function arsaNo(x, z) { // 0 kasabanın dışı, -1 herkesin yeri (yol, çarşı), 1-64 arsa
    var a = x - KB, b = z - KB, c = Math.floor(a / 18), r = Math.floor(b / 18); if (a < 0 || b < 0 || a > 147 || b > 147) return 0;
    if (c > 7 || r > 7 || a - c * 18 < 4 || b - r * 18 < 4 || (c > 1 && c < 6 && r > 1 && r < 6)) return -1; return r * 8 + c + 1;
  }
  function arsa(no) { var c = (no - 1) % 8, r = Math.floor((no - 1) / 8); return { no: no, ad: 'ABCDEFGH'[c] + (r + 1), x: KB + c * 18 + 4, z: KB + r * 18 + 4, en: 14 }; }
  var ARSALAR = []; for (var an_ = 1; an_ < 65; an_++) { var a_ = arsa(an_); if (arsaNo(a_.x, a_.z) === an_) ARSALAR.push(an_); }
  function oyunAlani(d, x, z) { return d === KASABA && x >= 18 && x <= 33 && z >= -8 && z <= 9; } // çitle çevrili alan: yastık savaşı burada
  /* Dükkânlar: [x, z, önü (1: +z, -1: -z), meslek (pc-macera.js KOYLU), tente rengi, raftakiler] */
  var DUKKAN = [[-24, -27, 1, 6, 'r_pembe', ['r_kirmizi', 'r_sari', 'r_yesil', 'r_mavi', 'r_mor']], [-8, -27, 1, 2, 'r_turuncu', ['tahta', 'kitaplik', 'govde', 'kitaplik', 'tahta']], [8, -27, 1, 7, 'r_turkuaz', ['r_beyaz', 'cam', 'r_kirmizi', 'cam', 'r_beyaz']], [24, -27, 1, 3, 'r_gri', ['tas', 'metal', 'kesme', 'metal', 'tas']],
    [-24, 27, -1, 0, 'r_yesil', ['saman', 'yaprak', 'pembe', 'yaprak', 'saman']], [-8, 27, -1, 4, 'r_kirmizi', ['tugla', 'r_beyaz', 'tugla', 'r_beyaz', 'tugla']], [8, 27, -1, 1, 'r_mavi', ['buz', 'r_lacivert', 'buz', 'r_lacivert', 'buz']], [24, 27, -1, 5, 'r_mor', ['k_mavi', 'metal', 'k_mor', 'metal', 'k_yesil']]];

  function Uretici(no, tohum) {
    var s = (tohum | 0) + no * 7717, onb = {}, tp = no === KASABA ? 0 : no, sulu = no < 3 || no === KASABA; // tp: arazi türü
    /* Yüzeyin yüksekliği (en üst dolu blok) ve bitki örtüsü bilgisi */
    function ham(x, z) {
      var h, t = fbm(x / 74, z / 74, s, 4);
      if (tp === 0) {
        var k = fbm(x / 380, z / 380, s + 11, 3), r = 1 - Math.abs(2 * vn(x / 118, z / 118, s + 23) - 1), m = ara(0.52, 0.72, k);
        h = 37 + (t - 0.5) * 50 - ara(0.52, 0.34, k) * 8 + 1.5 + m * (r * r * 42 + (vn(x / 19, z / 19, s + 29) - 0.5) * 7);
      } else if (no === 1) {
        var d = 1 - Math.abs(2 * vn(x / 58 + z / 160, z / 90, s + 5) - 1), ms = ara(0.6, 0.64, fbm(x / 130, z / 130, s + 31, 3)), ms2 = ara(0.68, 0.71, fbm(x / 130, z / 130, s + 31, 3));
        h = 35 + (t - 0.5) * 34 + d * d * 8; if (ms > 0) h += ms * 15 + ms2 * 14;
      } else if (no === 2) {
        var kb = ara(0.55, 0.78, fbm(x / 300, z / 300, s + 13, 3));
        h = 35 + (t - 0.5) * 46 + kb * (14 + 26 * vn(x / 66, z / 66, s + 3));
      } else if (no === 4) {
        h = 40 + (t - 0.5) * 26;
        var gx = Math.floor(x / 72), gz = Math.floor(z / 72);
        for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) {
          var qx = gx + a, qz = gz + b, R = 8 + rnd(qx, qz, s + 41) * 26; if (rnd(qx, qz, s + 42) < 0.25) continue;
          var ox = (qx + 0.2 + 0.6 * rnd(qx, qz, s + 43)) * 72 - x, oz = (qz + 0.2 + 0.6 * rnd(qx, qz, s + 44)) * 72 - z, u = Math.sqrt(ox * ox + oz * oz) / R;
          if (u < 1) h += (u * u - 0.86) * R * 0.42; else if (u < 1.35) h += (1.35 - u) * R * 0.17;
        }
      }
      return h;
    }
    function uzak(x, z) { return Math.sqrt(x * x + z * z); }
    function kasabaIci(x, z, u) { return no === KASABA && Math.max(Math.abs(x), Math.abs(z)) < u; }
    function yuzey(x, z) {
      if (no === 3) return ada(x, z)[0];
      var u = uzak(x, z), h = ham(x, z);
      if (no === KASABA) h = ORTA + 0.5 + (h - ORTA - 0.5) * ara(84, 156, Math.max(Math.abs(x + 0.5), Math.abs(z + 0.5))); else if (u < 64) h = ORTA + (h - ORTA) * ara(17, 64, u);
      return Math.max(4, Math.min(BOY - 8, Math.floor(h)));
    }
    /* Bulut Adaları: [üst, alt] ya da ada yoksa [-1, 0] */
    function ada(x, z) {
      var u = uzak(x, z), i = fbm(x / 62, z / 62, s + 7, 3);
      if (u < 40) i = Math.max(i, 0.86 - u * 0.009);
      var g = i - 0.55; if (g <= 0) return [-1, 0];
      var y = 34 + vn(x / 230, z / 230, s + 9) * 26; if (u < 90) y = ORTA + (y - ORTA) * ara(24, 90, u);
      var ust = Math.floor(y + Math.min(1, g * 6) * (vn(x / 27, z / 27, s + 15) * 9) * (u < 40 ? ara(17, 40, u) : 1));
      return [Math.min(BOY - 14, ust), Math.max(3, Math.floor(ust - 2 - g * 95 * (0.6 + 0.8 * vn(x / 9, z / 9, s + 19))))];
    }
    function sicak(x, z) { return fbm(x / 210, z / 210, s + 51, 2); }

    /* Ağaç ve yapılar: parça sınırını aşabildikleri için komşu hücreler de denenir */
    function agaclar(cx, cz, koy) {
      var G = 6, x0 = Math.floor((cx * 16 - 5) / G), x1 = Math.floor((cx * 16 + 21) / G), z0 = Math.floor((cz * 16 - 5) / G), z1 = Math.floor((cz * 16 + 21) / G);
      for (var gx = x0; gx <= x1; gx++) for (var gz = z0; gz <= z1; gz++) {
        var p = rnd(gx, gz, s + 61), x = gx * G + (kar3(gx, gz, s + 62) % G), z = gz * G + (kar3(gx, gz, s + 63) % G), u = uzak(x, z);
        if (u < 22 || kasabaIci(x, z, 82) || Math.abs(x) > YARI - 8 || Math.abs(z) > YARI - 8) continue;
        var or = fbm(x / 95, z / 95, s + 71, 2), h, r = rnd(gx, gz, s + 64);
        if (tp === 0) {
          if (p > (or > 0.52 ? 0.62 : or > 0.42 ? 0.16 : 0.03)) continue; h = yuzey(x, z); if (h <= DENIZ + 1 || h > 62) continue;
          var sc = sicak(x, z); if (h > 54) camAgaci(koy, x, h, z, r); else yuvarlak(koy, x, h, z, r, sc > 0.6 ? AD.pembe : AD.yaprak);
        } else if (no === 1) {
          if (p > 0.05 && !(p < 0.5 && or > 0.45)) continue; h = yuzey(x, z); if (h <= DENIZ || h > DENIZ + 4) continue; palmiyeAgaci(koy, x, h, z, r);
        } else if (no === 2) {
          if (p > (or > 0.5 ? 0.5 : 0.07)) continue; h = yuzey(x, z); if (h <= DENIZ + 1 || h > 58) continue; camAgaci(koy, x, h, z, r);
        } else if (no === 3) {
          if (p > (or > 0.5 ? 0.4 : 0.1)) continue; h = yuzey(x, z); if (h < 0) continue; yuvarlak(koy, x, h, z, r, r > 0.45 ? AD.pembe : AD.yaprak);
        } else if (p < 0.035) { // Ay: kristal öbeği
          h = yuzey(x, z); var k = AD.k_mavi + (kar3(gx, gz, s + 65) % 3), n = 2 + Math.floor(r * 5);
          for (var y = 1; y <= n; y++) koy(x, h + y, z, k); if (n > 3) { koy(x + 1, h + 1, z, k); koy(x, h + 1, z + 1, k); koy(x + 1, h + 2, z, k); }
        }
      }
    }
    function yuvarlak(koy, x, h, z, r, yap) { // yumuşak, yuvarlak taçlı ağaç
      var n = 4 + Math.floor(r * 4), R = 2 + (r > 0.55 ? 1 : 0), m = h + n + 1;
      for (var y = 1; y <= n; y++) koy(x, h + y, z, AD.govde);
      for (var a = -R; a <= R; a++) for (var b = -R; b <= R; b++) for (var c = -R; c <= R; c++) if (a * a + b * b * 1.35 + c * c <= R * R + 0.9) koy(x + a, m + b, z + c, yap, true);
    }
    function camAgaci(koy, x, h, z, r) {
      var n = 6 + Math.floor(r * 5);
      for (var y = 1; y < n; y++) koy(x, h + y, z, AD.govde);
      for (y = 3; y <= n + 1; y++) { var R = Math.min(3, ((n + 1 - y) >> 1) + ((n - y) % 2 === 0 ? 1 : 0)); for (var a = -R; a <= R; a++) for (var b = -R; b <= R; b++) if (Math.abs(a) + Math.abs(b) <= R + (R > 1 ? 1 : 0)) koy(x + a, h + y, z + b, AD.cam_yaprak, true); }
    }
    function palmiyeAgaci(koy, x, h, z, r) {
      var n = 5 + Math.floor(r * 4), dx = r < 0.5 ? 1 : 0;
      for (var y = 1; y <= n; y++) koy(x + (y > n / 2 ? dx : 0), h + y, z, AD.palmiye);
      var X = x + dx, Y = h + n + 1; koy(X, Y, z, AD.yaprak, true);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { for (var i = 1; i < 4; i++) koy(X + d[0] * i, Y - (i === 3 ? 1 : 0), z + d[1] * i, AD.yaprak, true); });
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (d) { koy(X + d[0], Y, z + d[1], AD.yaprak, true); koy(X + 2 * d[0], Y - 1, z + 2 * d[1], AD.yaprak, true); });
    }
    function yapiYeri(gx, gz) { // [x, yüzey, z, 0-1 tür] ya da null; köylüler de buradan bulunur
      var G = 112, p = rnd(gx, gz, s + 81); if (p > 0.72) return null;
      var x = gx * G + 14 + (kar3(gx, gz, s + 82) % (G - 28)), z = gz * G + 14 + (kar3(gx, gz, s + 83) % (G - 28)), h = yuzey(x, z);
      if (uzak(x, z) < 34 || kasabaIci(x, z, 112) || Math.abs(x) > YARI - 20 || Math.abs(z) > YARI - 20 || (no === 3 ? h < 0 : no !== 4 && h <= DENIZ)) return null; return [x, h, z, p / 0.72];
    }
    /* Yapılar: 112 karede bir, en çok 9 blok yarıçap */
    function yapilar(cx, cz, koy) {
      var G = 112, gx0 = Math.floor((cx * 16 - 10) / G), gx1 = Math.floor((cx * 16 + 26) / G), gz0 = Math.floor((cz * 16 - 10) / G), gz1 = Math.floor((cz * 16 + 26) / G);
      for (var gx = gx0; gx <= gx1; gx++) for (var gz = gz0; gz <= gz1; gz++) {
        var q = yapiYeri(gx, gz); if (!q) continue;
        var x = q[0], h = q[1], z = q[2], ic = q[3]; ({ 0: ic < 0.5 ? kule : ev, 1: ic < 0.6 ? piramit : kule, 2: ic < 0.5 ? iglo : buzKule, 3: ic < 0.55 ? gokkusagi : ev, 4: ic < 0.5 ? roket : kubbe })[tp](koy, x, h, z, rnd(gx, gz, s + 84));
      }
    }
    function kutu(koy, x0, y0, z0, x1, y1, z1, b) { for (var y = y0; y <= y1; y++) for (var z = z0; z <= z1; z++) for (var x = x0; x <= x1; x++) koy(x, y, z, b); }
    function kule(koy, x, h, z, r) {
      var R = 4, n = 9 + Math.floor(r * 8), tas = no === 1 ? AD.kumtasi : AD.kesme;
      for (var y = -3; y <= n; y++) for (var a = -R; a <= R; a++) for (var b = -R; b <= R; b++) {
        var u = a * a + b * b; if (u > 18) continue;
        if (u >= 10) { if (y > n - 5 && rnd(x + a, z + b, s + y) < (y - n + 5) * 0.17) continue; if (a === 0 && b === R && (y === 1 || y === 2)) koy(x + a, h + y, z + b, 0); else koy(x + a, h + y, z + b, y === 5 && (a === 0 || b === 0) ? AD.cam : tas); }
        else koy(x + a, h + y, z + b, y <= 0 ? tas : 0);
      }
      for (y = 1; y < n - 3; y++) koy(x - 3, h + y, z, AD.sarmasik);
      koy(x, h + 1, z, AD.fener);
    }
    function ev(koy, x, h, z, r) {
      kutu(koy, x - 4, h - 3, z - 3, x + 4, h, z + 3, AD.kesme); kutu(koy, x - 4, h + 1, z - 3, x + 4, h + 4, z + 3, r < 0.5 ? AD.tahta : AD.r_beyaz); kutu(koy, x - 3, h + 1, z - 2, x + 3, h + 4, z + 2, 0);
      [[-4, -3], [4, -3], [-4, 3], [4, 3]].forEach(function (k) { kutu(koy, x + k[0], h + 1, z + k[1], x + k[0], h + 4, z + k[1], AD.govde); });
      kutu(koy, x, h + 1, z + 3, x, h + 2, z + 3, 0); [-2, 2].forEach(function (a) { koy(x + a, h + 2, z + 3, AD.cam); koy(x + a, h + 2, z - 3, AD.cam); });
      for (var k = 0; k < 4; k++) kutu(koy, x - 5, h + 5 + k, z - 4 + k, x + 5, h + 5 + k, z + 4 - k, r < 0.35 ? AD.r_kirmizi : r < 0.7 ? AD.tugla : AD.r_mor);
      koy(x - 3, h + 1, z - 2, AD.fener); koy(x + 3, h + 1, z - 2, AD.kitaplik); koy(x + 3, h + 2, z - 2, AD.kitaplik);
    }
    function piramit(koy, x, h, z) {
      for (var k = -3; k < 9; k++) { var R = 8 - Math.max(0, k); kutu(koy, x - R, h + k, z - R, x + R, h + k, z + R, k === 8 ? AD.k_mavi : k % 3 === 2 ? AD.turuncu : AD.kumtasi); }
      kutu(koy, x - 2, h + 1, z - 2, x + 2, h + 3, z + 2, 0); kutu(koy, x, h + 1, z + 2, x, h + 2, z + 8, 0); koy(x - 2, h + 1, z - 2, AD.fener); koy(x + 2, h + 1, z - 2, AD.k_mor);
    }
    function iglo(koy, x, h, z) {
      for (var y = -2; y <= 4; y++) for (var a = -4; a <= 4; a++) for (var b = -4; b <= 4; b++) { var u = a * a + y * y * (y > 0 ? 1.1 : 0) + b * b; if (u <= 18) koy(x + a, h + y, z + b, y < 1 || u > 9.5 ? AD.kar : 0); }
      kutu(koy, x, h + 1, z + 3, x, h + 2, z + 5, 0); kutu(koy, x - 1, h + 1, z + 5, x - 1, h + 2, z + 5, AD.kar); kutu(koy, x + 1, h + 1, z + 5, x + 1, h + 2, z + 5, AD.kar); koy(x - 2, h + 1, z - 1, AD.fener);
    }
    function buzKule(koy, x, h, z, r) {
      var n = 12 + Math.floor(r * 14);
      for (var y = -2; y <= n; y++) { var R = 3.4 * (1 - y / n) + 0.4; for (var a = -3; a <= 3; a++) for (var b = -3; b <= 3; b++) if (a * a + b * b <= R * R) koy(x + a, h + y, z + b, a === 0 && b === 0 && y % 4 === 0 ? AD.k_mavi : AD.buz); }
    }
    function gokkusagi(koy, x, h, z) {
      var renk = [AD.r_kirmizi, AD.r_turuncu, AD.r_sari, AD.r_yesil, AD.r_mavi, AD.r_mor];
      for (var a = -9; a <= 9; a++) for (var y = 0; y <= 9; y++) { var u = Math.sqrt(a * a + y * y), i = Math.floor(9.4 - u); if (i >= 0 && i < 6) koy(x + a, h + y, z, renk[i]); }
    }
    function roket(koy, x, h, z, r) {
      var g = r < 0.5 ? AD.r_kirmizi : AD.r_mavi; kutu(koy, x - 4, h - 1, z - 4, x + 4, h, z + 4, AD.metal);
      for (var y = 3; y <= 15; y++) for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) { var u = a * a + b * b, R = y > 12 ? (16 - y) * (16 - y) * 0.55 : 5; if (u <= R) koy(x + a, h + y, z + b, y > 11 ? g : u >= 4 ? AD.r_beyaz : 0); }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { kutu(koy, x + Math.min(3 * d[0], 3 * d[0]), h + 1, z + 3 * d[1], x + 3 * d[0], h + 5, z + 3 * d[1], g); koy(x + 2 * d[0], h + 9, z + 2 * d[1], AD.cam); });
      kutu(koy, x, h + 4, z + 2, x, h + 5, z + 2, 0); kutu(koy, x, h + 1, z + 3, x, h + 3, z + 3, AD.sarmasik); kutu(koy, x, h + 4, z + 3, x, h + 5, z + 3, 0); koy(x, h + 3, z, AD.fener);
    }
    function kubbe(koy, x, h, z) {
      for (var y = -2; y <= 6; y++) for (var a = -6; a <= 6; a++) for (var b = -6; b <= 6; b++) { var u = a * a + b * b + (y > 0 ? y * y : 0); if (u <= 40) koy(x + a, h + y, z + b, y < 1 ? AD.karo : u > 28 ? AD.cam : 0); }
      kutu(koy, x, h + 1, z + 5, x, h + 2, z + 6, 0); koy(x - 3, h + 1, z - 2, AD.disko); koy(x + 3, h + 1, z - 2, AD.fener); koy(x, h + 1, z - 3, AD.nota); koy(x + 1, h + 1, z - 3, AD.nota);
    }
    /* Başlangıç meydanı: her dünyada aynı, beş dünyanın geçitleri. Korunur (KORU), sunucu da değiştirtmez. */
    function meydan(cx, cz, koy) {
      if (cx < -1 || cx > 0 || cz < -1 || cz > 0) return;
      var h = ORTA, z2 = [AD.kesme, AD.kumtasi, AD.kesme, AD.r_beyaz, AD.metal, AD.kesme][no], z3 = [AD.cakil, AD.turuncu, AD.buz, AD.bulut, AD.karo, AD.mermer][no];
      for (var x = -13; x <= 13; x++) for (var z = -13; z <= 13; z++) {
        var u = x * x + z * z; if (u > 172) continue;
        for (var y = 1; y < 12; y++) koy(x, h + y, z, 0);
        koy(x, h, z, u > 150 ? z2 : (x === 0 || z === 0 || u < 8) ? z2 : z3); for (y = 1; y < 5; y++) koy(x, h - y, z, z2);
      }
      [[-9, -4], [-5, -9], [0, -11], [5, -9], [9, -4]].forEach(function (p, i) { gecit(koy, p[0], h, p[1], i); });
      [[-8, 6], [8, 6], [-4, 10], [4, 10]].forEach(function (p) { kutu(koy, p[0], h + 1, p[1], p[0], h + 2, p[1], z2); koy(p[0], h + 3, p[1], AD.fener); });
    }
    function gecit(koy, x, h, z, i) {
      var c = [AD.r_yesil, AD.r_turuncu, AD.r_turkuaz, AD.r_pembe, AD.r_lacivert][i];
      kutu(koy, x - 2, h + 1, z, x - 2, h + 4, z, c); kutu(koy, x + 2, h + 1, z, x + 2, h + 4, z, c); kutu(koy, x - 1, h + 5, z, x + 1, h + 5, z, c); koy(x - 2, h + 5, z, AD.fener); koy(x + 2, h + 5, z, AD.fener);
      kutu(koy, x - 1, h + 1, z, x + 1, h + 4, z, i === no ? AD.cam : AD.gecit0 + i);
    }
    /* Kasaba: yollar, sokak lambaları, çarşı, park ve oyun alanı. Zemin ORTA'dadır; arsalar boş çimendir. */
    function kasaba(cx, cz, koy) {
      if (no !== KASABA || cx < -5 || cx > 4 || cz < -5 || cz > 4) return; var h = ORTA, x, z, X0 = cx * 16, Z0 = cz * 16;
      for (z = Z0; z < Z0 + 16; z++) for (x = X0; x < X0 + 16; x++) {
        if (arsaNo(x, z) !== -1) continue; var a = (x - KB) % 18, b = (z - KB) % 18, ic = x >= -34 && x <= 33 && z >= -34 && z <= 33, y = 0;
        if (!ic) { y = (a === 0 || a === 3) && b > 3 || (b === 0 || b === 3) && a > 3 ? AD.kesme : AD.cakil; if ((a === 0 || a === 3) && (b === 0 || b === 3)) { koy(x, h + 1, z, AD.cit); koy(x, h + 2, z, AD.cit); koy(x, h + 3, z, AD.fener); y = AD.kesme; } }
        else if (Math.abs(x) < 3 || Math.abs(z) < 2 && x > -20 && x < 19 || Math.abs(z) > 21 && Math.abs(z) < 24) y = AD.kesme; else if (Math.abs(x) === 3 && Math.abs(z) > 12) y = AD.cakil;
        if (y) koy(x, h, z, y);
      }
      DUKKAN.forEach(function (d) { dukkan(koy, d, h); });
      // park: gölet, ağaçlar, oturma yerleri
      for (x = -30; x <= -20; x++) for (z = -5; z <= 5; z++) { var u = (x + 25) * (x + 25) + z * z * 1.3; if (u <= 21) { koy(x, h, z, AD.su); koy(x, h - 1, z, u < 12 ? AD.su : AD.kum); koy(x, h - 2, z, AD.kum); } else if (u <= 31) koy(x, h, z, AD.cakil); }
      [[-31, -13], [-19, -13], [-31, 13], [-19, 13]].forEach(function (p, i) { yuvarlak(koy, p[0], h, p[1], 0.3, i % 2 ? AD.pembe : AD.yaprak); });
      [[-27, -8, 0], [-23, -8, 0], [-27, 8, 2], [-23, 8, 2]].forEach(function (p) { koy(p[0], h + 1, p[1], ES.koltuk_k + p[2]); }); [[-25, -8], [-25, 8]].forEach(function (p) { koy(p[0], h + 1, p[1], AD.cit); koy(p[0], h + 2, p[1], AD.fener); });
      // oyun alanı: çitli kumluk
      for (x = 18; x <= 33; x++) for (z = -8; z <= 9; z++) { var k = x === 18 || x === 33 || z === -8 || z === 9; koy(x, h, z, k ? AD.kesme : (x + z & 1) ? AD.kum : AD.kumtasi); if (k && !(x === 18 && z > -2 && z < 3)) koy(x, h + 1, z, AD.cit); if ((x === 18 || x === 33) && (z === -8 || z === 9)) { koy(x, h + 2, z, AD.cit); koy(x, h + 3, z, AD.fener); } }
      [[22, -4], [29, -4], [22, 5], [29, 5]].forEach(function (p, i) { kutu(koy, p[0], h + 1, p[1], p[0] + 1, h + 1 + (i % 2), p[1], AD.saman); });
    }
    function dukkan(koy, d, h) { // önü açık, tenteli küçük dükkân: 9 x 7
      var X = d[0], Z = d[1], f = d[2]; function k(x, y, z, b) { koy(X + x, h + y, Z + z * f, b); } var x, y, z;
      for (x = -4; x <= 4; x++) for (z = -3; z <= 3; z++) { k(x, 0, z, AD.tahta); for (y = 1; y < 4; y++) k(x, y, z, z === -3 || (Math.abs(x) === 4 && z < 3) ? (y === 2 && Math.abs(x) === 4 && z === 0 ? AD.cam : AD.r_beyaz) : 0); }
      [-4, 4].forEach(function (a) { for (y = 1; y < 4; y++) k(a, y, 3, AD.govde); });
      for (x = -5; x <= 5; x++) for (z = -4; z <= 4; z++) k(x, 4, z, (x === 2 || x === -2) && z === 0 ? AD.fener : x & 1 ? AD.r_beyaz : AD[d[4]]);
      d[5].forEach(function (b, i) { k(i - 2, 1, -2, AD.kitaplik); k(i - 2, 2, -2, AD[b]); }); [-3, -2, 2, 3].forEach(function (a) { k(a, 1, 2, ES.masa); });
    }
    /* Yıldız taşları: sınıfın birlikte topladığı 20 taş; yerleri tohumdan */
    var yil = null;
    function yildizlar() {
      if (yil) return yil; yil = [];
      for (var i = 0; i < YILDIZ; i++) for (var d = 0; d < 60; d++) {
        var R = (no === KASABA ? 175 : 90) + i * 42, x = Math.floor((rnd(i, d, s + 91) * 2 - 1) * R), z = Math.floor((rnd(i, d, s + 92) * 2 - 1) * R), u = uzak(x, z);
        if (u < R * 0.55 || u < 60 || kasabaIci(x, z, 112)) continue; var h = yuzey(x, z); if (h < 0) continue;
        yil.push([x, (sulu && h < DENIZ ? DENIZ : h) + 2, z]); break;
      }
      return yil;
    }

    function parca(cx, cz) {
      var v = new Uint8Array(KAT * BOY), X0 = cx * 16, Z0 = cz * 16, x, z, y, i, h;
      if (X0 < -YARI || X0 >= YARI || Z0 < -YARI || Z0 >= YARI) return v;
      function koy(X, Y, Z, b, yumusak) { X -= X0; Z -= Z0; if (X < 0 || X > 15 || Z < 0 || Z > 15 || Y < 1 || Y >= BOY) return; var q = Y * KAT + Z * 16 + X; if (yumusak && v[q] !== 0) return; v[q] = b; }
      for (z = 0; z < 16; z++) for (x = 0; x < 16; x++) {
        var X = X0 + x, Z = Z0 + z, q = z * 16 + x, r = rnd(X, Z, s + 33), a = null, alt = 0;
        if (no === 3) { a = ada(X, Z); h = a[0]; alt = a[1]; } else { h = yuzey(X, Z); v[q] = AD.oz; alt = 1; }
        var sc = tp === 0 ? sicak(X, Z) : 0, ust, ic, tb = AD.tas;
        if (tp === 0) { ust = h <= DENIZ ? AD.kum : h > 66 + (r * 4 | 0) ? AD.kar : h > 58 + (r * 4 | 0) ? AD.tas : AD.cimen; ic = h <= DENIZ ? AD.kum : ust === AD.kar || ust === AD.tas ? AD.tas : AD.toprak; }
        else if (no === 1) { ust = h > 47 ? AD.turuncu : AD.kum; ic = AD.kum; }
        else if (no === 2) { ust = h < DENIZ ? AD.cakil : h > 62 ? AD.kar : AD.karli; ic = h < DENIZ ? AD.cakil : AD.toprak; }
        else if (no === 3) { ust = AD.cimen; ic = AD.toprak; }
        else { ust = AD.aytozu; ic = AD.aytozu; tb = AD.aytasi; }
        for (y = alt; y <= h; y++) {
          var b = y === h ? ust : y > h - 4 ? ic : tb;
          if (no === 1 && y > 41) b = [AD.kizil, AD.kizil, AD.turuncu, AD.kumtasi, AD.kizil, AD.turuncu, AD.kumtasi][(y + (vn(X / 40, Z / 40, s + 8) * 3 | 0)) % 7];
          else if (no === 1 && y < h - 3 && y > 24) b = AD.kumtasi;
          v[y * KAT + q] = b;
        }
        if (sulu && h < DENIZ) { for (y = h + 1; y <= DENIZ; y++) v[y * KAT + q] = AD.su; if (no === 2) v[DENIZ * KAT + q] = AD.buz; }
        if (no === 3 && h < 0) { var bl = fbm(X / 34, Z / 34, s + 77, 3); if (bl > 0.6) { v[26 * KAT + q] = AD.bulut; if (bl > 0.66) v[27 * KAT + q] = AD.bulut; } }
        // bitkiler
        if (h > 0 && h < BOY - 12 && r < 0.2 && uzak(X, Z) > 15 && !(no === KASABA && arsaNo(X, Z))) {
          var c = 0; r *= 5;
          if (tp === 0 && ust === AD.cimen) c = sc > 0.56 && r < 0.45 ? (r < 0.15 ? AD.c_kirmizi : r < 0.3 ? AD.c_sari : AD.c_mavi) : r < 0.05 ? AD.c_sari : r < 0.08 ? AD.c_kirmizi : r < 0.6 ? AD.ot : r > 0.99 ? AD.mantar : 0;
          else if (no === 1 && ust === AD.kum && h > DENIZ) c = r < 0.05 ? AD.diken : 0;
          else if (no === 3) c = r < 0.12 ? AD.c_mavi : r < 0.2 ? AD.c_sari : r < 0.5 ? AD.ot : r > 0.97 ? AD.mantar : 0;
          if (c) v[(h + 1) * KAT + q] = c;
        }
      }
      magara(v, X0, Z0);
      agaclar(cx, cz, koy); yapilar(cx, cz, koy); kasaba(cx, cz, koy); meydan(cx, cz, koy);
      yildizlar().forEach(function (p) { koy(p[0], p[1] - 1, p[2], AD.kesme); koy(p[0], p[1], p[2], AD.yildiz); koy(p[0], p[1] + 1, p[2], 0); });
      return v;
    }
    /* Mağaralar ve yer altı kristalleri: 4 blokta bir örneklenir, arası doğrusal */
    function magara(v, X0, Z0) {
      if (no === 3 || kasabaIci(X0 + 8, Z0 + 8, 104)) return;
      var ny = 17, g = new Float32Array(5 * 5 * ny), i = 0, x, y, z;
      for (y = 0; y < ny; y++) for (z = 0; z < 5; z++) for (x = 0; x < 5; x++) { // iki gürültü yüzeyinin kesişimi: uzun tüneller
        var a = vn3((X0 + x * 4) / 26, y * 4 / 17, (Z0 + z * 4) / 26, s + 201) - 0.5, b = vn3((X0 + x * 4) / 26, y * 4 / 17, (Z0 + z * 4) / 26, s + 202) - 0.5; g[i++] = a * a + b * b;
      }
      for (y = 4; y < 62; y++) for (z = 0; z < 16; z++) for (x = 0; x < 16; x++) {
        var q = y * KAT + z * 16 + x, bl = v[q]; if (T[bl] !== 1 || bl === AD.oz) continue;
        var xi = x >> 2, yi = y >> 2, zi = z >> 2, u = (x & 3) / 4, w = (y & 3) / 4, t = (z & 3) / 4, o = yi * 25 + zi * 5 + xi;
        var n = (g[o] * (1 - u) + g[o + 1] * u) * (1 - t) + (g[o + 5] * (1 - u) + g[o + 6] * u) * t, m = (g[o + 25] * (1 - u) + g[o + 26] * u) * (1 - t) + (g[o + 30] * (1 - u) + g[o + 31] * u) * t;
        n = n * (1 - w) + m * w;
        if (n < 0.0052) { var us = v[q + KAT], u2 = v[q + 2 * KAT]; if (T[us] !== 3 && T[u2] !== 3 && !(us === AD.kum && y < DENIZ + 3)) v[q] = 0; }
        else if (n < 0.012 && y < 40 && kv3(X0 + x, y, Z0 + z, s + 203) < 0.018) v[q] = AD.k_mavi + (kar3(X0 >> 5, Z0 >> 5, s + 204) % 3);
      }
      for (z = 0; z < 16; z++) for (x = 0; x < 16; x++) for (y = 4; y < 60; y++) { q = y * KAT + z * 16 + x; if (T[v[q]] === 5 && v[q - KAT] === 0) v[q] = 0; } // havada kalan çiçek
    }
    /* Haritanın küçük resmi: adim blokta bir nokta */
    function harita(n) {
      var ad = YARI * 2 / n, r = new Uint8Array(n * n * 3), i = 0;
      for (var b = 0; b < n; b++) for (var a = 0; a < n; a++) {
        var x = Math.floor(-YARI + (a + 0.5) * ad), z = Math.floor(-YARI + (b + 0.5) * ad), h = yuzey(x, z), c;
        var an = no === KASABA ? arsaNo(x, z) : 0;
        if (an) c = an > 0 ? [126, 196, 110] : Math.max(Math.abs(x), Math.abs(z)) < 34 ? (Math.abs(z) > 22 ? [206, 98, 74] : [222, 214, 196]) : [176, 170, 160];
        else if (tp === 0) c = h < DENIZ ? [66, 135, 200] : h === DENIZ ? [226, 210, 150] : h > 66 ? [244, 248, 252] : h > 58 ? [140, 146, 155] : sicak(x, z) > 0.6 ? [150, 190, 110] : fbm(x / 95, z / 95, s + 71, 2) > 0.52 ? [58, 130, 72] : [98, 172, 92];
        else if (no === 1) c = h < DENIZ ? [66, 150, 190] : h > 41 ? [196, 112, 66] : [232, 200, 130];
        else if (no === 2) c = h < DENIZ ? [170, 214, 236] : h > 58 ? [255, 255, 255] : [222, 234, 242];
        else if (no === 3) c = h < 0 ? [150, 170, 240] : [120, 190, 120];
        else c = [118, 122, 138];
        var g = an || h < 0 ? 1 : sulu && h < DENIZ ? 0.75 + h / DENIZ * 0.25 : 0.72 + (h - 20) / 90;
        for (var k = 0; k < 3; k++) r[i++] = Math.max(0, Math.min(255, c[k] * g));
      }
      return r;
    }
    return { parca: parca, yuzey: yuzey, yapiYeri: yapiYeri, yildizlar: yildizlar, harita: harita };
  }

  /* ---------- Örgü: 3x3 parçadan ışık ve yüzler. Köşe 8 bayt: x, y, z, köşe|yüz<<2|bayrak<<5 · doku, gök, lamba, gölge */
  var P = 32, PK = 1024, TOP = PK * BOY, vol = new Uint8Array(TOP + 2 * PK), gok = new Uint8Array(TOP + 2 * PK), lam = new Uint8Array(TOP + 2 * PK), kuy = new Int32Array(TOP * 2);
  var YUZ = [ // köşeler (sol alt, sağ alt, sağ üst, sol üst), normal, düzlemdeki iki yön
    { n: [1, 0, 0], k: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] }, { n: [-1, 0, 0], k: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { n: [0, 1, 0], k: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] }, { n: [0, -1, 0], k: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 0, 1], k: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] }, { n: [0, 0, -1], k: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }];
  YUZ.forEach(function (y) {
    var e = [0, 1, 2].filter(function (i) { return !y.n[i]; }), ad = [1, PK, P]; y.d = y.n[0] + y.n[1] * PK + y.n[2] * P;
    y.kom = y.k.map(function (k) { var a = (k[e[0]] ? 1 : -1) * ad[e[0]], b = (k[e[1]] ? 1 : -1) * ad[e[1]]; return [a, b, a + b]; });
  });
  function Tampon() { this.v = new Uint8Array(1 << 16); this.n = 0; }
  Tampon.prototype.yer = function () { if (this.n + 64 > this.v.length) { var y = new Uint8Array(this.v.length * 2); y.set(this.v); this.v = y; } };
  var tO = new Tampon(), tK = new Tampon(), tS = new Tampon(), tM = new Tampon();

  function isikYay(a, bas, son, tavan, su) { // genişlik öncelikli yayılma
    while (bas < son) {
      var q = kuy[bas++], d = a[q] - 2; if (d <= 0) continue; var x = q & 31, z = (q >> 5) & 31, y = q >> 10;
      for (var i = 0; i < 6; i++) {
        var n; if (i === 0) { if (x === 31) continue; n = q + 1; } else if (i === 1) { if (x === 0) continue; n = q - 1; } else if (i === 2) { if (z === 31) continue; n = q + P; } else if (i === 3) { if (z === 0) continue; n = q - P; } else if (i === 4) { if (y >= tavan) continue; n = q + PK; } else { if (y === 0) continue; n = q - PK; }
        if (KAPAR[vol[n]]) continue; var g = su && T[vol[n]] ? d - 1 : d; if (g > a[n]) { a[n] = g; if (son < kuy.length) kuy[son++] = n; }
      }
    }
  }
  /* al(cx,cz) komşu parçanın bloklarını verir */
  function orgu(cx, cz, al) {
    var x, y, z, i, a, b, tavan = 0, q;
    for (a = -1; a < 2; a++) for (b = -1; b < 2; b++) {
      var c = al(cx + a, cz + b), sx = a < 0 ? 8 : 0, ex = a > 0 ? 8 : 16, sz = b < 0 ? 8 : 0, ez = b > 0 ? 8 : 16, tx = 8 + a * 16 + sx;
      for (y = 0; y < BOY; y++) for (z = sz; z < ez; z++) { var o = y * KAT + z * 16, w = y * PK + (8 + b * 16 + z) * P + tx; for (x = sx; x < ex; x++) { var bl = c[o + x]; vol[w++] = bl; if (bl && y > tavan) tavan = y; } }
    }
    tavan = Math.min(BOY - 1, tavan + 1); var N = (tavan + 1) * PK;
    gok.fill(0, 0, N); lam.fill(0, 0, N); gok.fill(15, N, N + PK); vol.fill(0, TOP, TOP + PK);
    // gök ışığı: yukarıdan aşağı, sonra yanlara
    for (z = 0; z < P; z++) for (x = 0; x < P; x++) { var g = 15; for (y = tavan, q = y * PK + z * P + x; y >= 0 && g > 0; y--, q -= PK) { bl = vol[q]; if (bl) { if (KAPAR[bl]) break; var t = T[bl]; if (t === 2) g -= bl === 19 ? 0 : 1; else if (t === 3 || t === 4) g -= 1; if (g < 0) g = 0; } gok[q] = g; } }
    var son = 0;
    for (y = 0; y <= tavan; y++) for (z = 1; z < P - 1; z++) for (x = 1, q = y * PK + z * P + 1; x < P - 1; x++, q++) { g = gok[q] - 2; if (g > 0 && ((gok[q + 1] < g && !KAPAR[vol[q + 1]]) || (gok[q - 1] < g && !KAPAR[vol[q - 1]]) || (gok[q + P] < g && !KAPAR[vol[q + P]]) || (gok[q - P] < g && !KAPAR[vol[q - P]]))) kuy[son++] = q; }
    isikYay(gok, 0, son, tavan, true);
    son = 0; for (q = 0; q < N; q++) if (ISIK[vol[q]]) { lam[q] = ISIK[vol[q]]; kuy[son++] = q; } if (son) isikYay(lam, 0, son, tavan, false);

    tO.n = tK.n = tS.n = tM.n = 0;
    for (y = 0; y <= tavan; y++) for (z = 0; z < 16; z++) for (x = 0, q = y * PK + (z + 8) * P + 8; x < 16; x++, q++) {
      bl = vol[q]; if (!bl) continue; t = T[bl];
      if (t === 5) { bitki(x, y, z, bl, q); continue; }
      if (t === 11) { mq = q; kutular(tM, x, y, z, model(bl, volKom), gok[q] * 17, lam[q] * 17, volDolu); continue; }
      if (t > 8) { kapi(x, y, z, bl, q); continue; }
      var hd = t === 1 ? tO : t === 3 || t === 4 || t === 6 ? tS : tK;
      for (var f = 0; f < 6; f++) {
        if (f === 3 && y === 0) continue;
        var Y = YUZ[f], n = q + Y.d, kb = f === 2 && y === BOY - 1 ? 0 : vol[n], kt = T[kb];
        if (t === 8 && f === 2) { yuz(hd, x, y, z, f, Y, q, D3[bl * 3], 5); continue; } // yarım bloğun üstü hep görünür
        if (kt === 1) continue; if (t !== 1 && kb === bl) continue; if (t === 3 && kt === 4) continue;
        var alc = t === 8 ? (f === 3 ? 0 : 5) : t === 3 && f === 2 ? 1 : 0; // su yüzeyi biraz alçaktır
        yuz(hd, x, y, z, f, Y, n, D3[bl * 3 + (f === 2 ? 0 : f === 3 ? 2 : 1)], alc || (t === 3 && T[y < BOY - 1 ? vol[q + PK] : 0] !== 3 ? 2 : t === 2 && bl !== 19 ? 3 : 0));
      }
    }
    return { o: tO.v.slice(0, tO.n), k: tK.v.slice(0, tK.n), s: tS.v.slice(0, tS.n), m: tM.v.slice(0, tM.n), ust: tavan };
  }
  var aoD = [0, 0, 0, 0], gD = [0, 0, 0, 0], lD = [0, 0, 0, 0];
  function yuz(hd, x, y, z, f, Y, n, doku, bay) {
    var i, i0; hd.yer(); var v = hd.v, w = hd.n;
    for (i = 0; i < 4; i++) {
      var k = Y.kom[i], a = n + k[0], b = n + k[1], c = n + k[2]; if (a < 0 || b < 0 || c < 0) { a = b = c = n; }
      var ka = KAPAR[vol[a]], kb = KAPAR[vol[b]], kc = ka && kb ? 1 : KAPAR[vol[c]];
      aoD[i] = ka && kb ? 0 : 3 - ka - kb - kc;
      var g = gok[n], l = lam[n], m = 1; if (!ka) { g += gok[a]; l += lam[a]; m++; } if (!kb) { g += gok[b]; l += lam[b]; m++; } if (!kc) { g += gok[c]; l += lam[c]; m++; }
      gD[i] = g * 17 / m; lD[i] = l * 17 / m;
    }
    i0 = aoD[0] + aoD[2] < aoD[1] + aoD[3] ? 1 : 0; // köşegen, gölge düzgün dursun diye döner
    for (var j = 0; j < 4; j++) {
      i = (j + i0) & 3; var p = Y.k[i];
      v[w++] = x + p[0]; v[w++] = y + p[1]; v[w++] = z + p[2]; v[w++] = i | f << 2 | bay << 5; v[w++] = doku; v[w++] = gD[i]; v[w++] = lD[i]; v[w++] = aoD[i];
    }
    hd.n = w;
  }
  /* Eşya köşesi 12 bayt: blok yeri + köşe|yüz<<2 · doku, gök, lamba, 3 · blok içindeki yer (16'da bir), 1 = doku yüze tam oturur */
  var mq = 0; function volKom(x, y, z) { var n = mq + x + z * P + y * PK; return n < 0 ? 0 : vol[n]; } function volDolu(x, y, z) { return T[volKom(x, y, z)] === 1; }
  function kutular(hd, x, y, z, l, g, i_, kapali) {
    l.forEach(function (k) {
      for (var f = 0; f < 6; f++) {
        if (k[8] && k[8].indexOf(f) < 0) continue; var Y = YUZ[f], n = Y.n;
        if (kapali && ((f === 0 && k[3] === 16) || (f === 1 && k[0] === 0) || (f === 2 && k[4] === 16) || (f === 3 && k[1] === 0) || (f === 4 && k[5] === 16) || (f === 5 && k[2] === 0)) && kapali(n[0], n[1], n[2])) continue;
        var tam = k[7] && k[7][f]; hd.yer(); var v = hd.v, w = hd.n;
        for (var j = 0; j < 4; j++) { var p = Y.k[j]; v[w++] = x; v[w++] = y; v[w++] = z; v[w++] = j | f << 2; v[w++] = DNO[tam || k[6]]; v[w++] = g; v[w++] = i_; v[w++] = 3; v[w++] = k[p[0] ? 3 : 0]; v[w++] = k[p[1] ? 4 : 1]; v[w++] = k[p[2] ? 5 : 2]; v[w++] = tam ? 1 : 0; }
        hd.n = w;
      }
    });
  }
  function kutuOrgu(l) { var h = new Tampon(); kutular(h, 0, 0, 0, l, 255, 0); return h.v.slice(0, h.n); }
  var CAPRAZ = [[[0, 0], [1, 1]], [[1, 1], [0, 0]], [[1, 0], [0, 1]], [[0, 1], [1, 0]]];
  function bitki(x, y, z, bl, q) {
    var g = gok[q] * 17, l = Math.max(lam[q], ISIK[bl]) * 17, d = D3[bl * 3];
    for (var i = 0; i < 4; i++) {
      tK.yer(); var v = tK.v, w = tK.n, a = CAPRAZ[i][0], b = CAPRAZ[i][1];
      for (var k = 0; k < 4; k++) { var p = k === 0 || k === 3 ? a : b; v[w++] = x + p[0]; v[w++] = y + (k > 1 ? 1 : 0); v[w++] = z + p[1]; v[w++] = k | 6 << 2 | (bl === 41 ? 0 : 4 << 5); v[w++] = d; v[w++] = g; v[w++] = l; v[w++] = 3; }
      tK.n = w;
    }
  }

  /* Kapı: iki yüzlü ince kanat. Kapalıyken bloğun ortasında (bayrak 6 z'yi, 7 x'i yarım kaydırır), açıkken kenarda durur */
  function kapi(x, y, z, bl, q) {
    var bx = bl === 70 || bl === 73, g = gok[q] * 17, l = lam[q] * 17, d = D3[bl * 3 + (y > 0 && T[vol[q - PK]] === 9 || T[vol[q - PK]] === 10 ? 0 : 1)], bay = bl === 70 ? 6 : bl === 72 ? 7 : 0;
    for (var i = 0; i < 2; i++) {
      tK.yer(); var v = tK.v, w = tK.n;
      for (var k = 0; k < 4; k++) { var u = (k === 0 || k === 3) === (i === 0) ? 0 : 1; v[w++] = x + (bx ? u : 0); v[w++] = y + (k > 1 ? 1 : 0); v[w++] = z + (bx ? 0 : u); v[w++] = k | 6 << 2 | bay << 5; v[w++] = d; v[w++] = g; v[w++] = l; v[w++] = 3; }
      tK.n = w;
    }
  }

  /* ---------- Dünya deposu: üretilmiş parçalar + farklar. İşçide de sayfada da aynı kod çalışır. gonder(mesaj, aktarılacaklar) */
  function Isci(gonder) {
    var ur = null, par = new Map(), fark = new Map(), ver = new Map(), kir = new Set(), kuyruk = [], saat = 0, sonNo = 0, nesil = 0;
    function an(cx, cz) { return (cx + 4096) * 8192 + cz + 4096; }
    function al(cx, cz) {
      var k = an(cx, cz), p = par.get(k); if (p) return p;
      p = ur.parca(cx, cz); var f = fark.get(k); if (f) f.forEach(function (b, i) { p[i] = b; });
      par.set(k, p); return p;
    }
    function yaz(x, y, z, b) { // b 255: doğal haline döner
      var cx = x >> 4, cz = z >> 4, k = an(cx, cz), i = y * KAT + (z & 15) * 16 + (x & 15), f = fark.get(k), p = par.get(k);
      if (b === 255) { if (f) f.delete(i); if (p) { var d = ur.parca(cx, cz)[i]; if (p[i] === d) return; p[i] = d; } }
      else { if (!f) fark.set(k, f = new Map()); f.set(i, b); if (p) { if (p[i] === b) return; p[i] = b; } }
      var lx = x & 15, lz = z & 15; // ışık 8 blok yayılır: yakın komşular da yenilenir
      for (var a = lx < 8 ? -1 : 0; a <= (lx > 7 ? 1 : 0); a++) for (var c = lz < 8 ? -1 : 0; c <= (lz > 7 ? 1 : 0); c++) { var n = an(cx + a, cz + c); if (ver.has(n)) { if (a === 0 && c === 0) { kir.delete(n); kir = new Set([n].concat(Array.from(kir))); } else kir.add(n); } }
    }
    function cizVer(k, tam) {
      var p = ver.get(k); if (!p) return; var o = orgu(p[0], p[1], al), m = { is: 'orgu', cx: p[0], cz: p[1], nesil: nesil, no: sonNo, o: o.o, k: o.k, s: o.s, m: o.m, ust: o.ust }, ak = [o.o.buffer, o.k.buffer, o.s.buffer, o.m.buffer];
      if (tam || p[2]) { p[2] = false; m.blok = al(p[0], p[1]).slice(); ak.push(m.blok.buffer); } gonder(m, ak);
    }
    function calis() {
      saat = 0; var t = Date.now();
      while (Date.now() - t < 12) {
        if (kir.size) { var k = kir.values().next().value; kir.delete(k); cizVer(k); }
        else if (kuyruk.length) { var p = kuyruk.shift(), q = an(p[0], p[1]); if (!ver.has(q)) { ver.set(q, [p[0], p[1], true]); kir.delete(q); cizVer(q, true); } }
        else return;
      }
      kur();
    }
    function kur() { if (!saat && (kir.size || kuyruk.length)) saat = setTimeout(calis, 0); }
    return function (m) {
      if (m.is === 'dunya') { ur = Uretici(m.dunya, m.tohum); nesil = m.nesil; par.clear(); fark.clear(); ver.clear(); kir.clear(); kuyruk = []; gonder({ is: 'hazir', nesil: nesil, yildiz: ur.yildizlar() }); }
      else if (!ur || m.nesil !== nesil) return;
      else if (m.is === 'iste') m.l.forEach(function (p) { kuyruk.push(p); });
      else if (m.is === 'blok') { sonNo = m.no; for (var i = 0; i < m.d.length; i += 4) yaz(m.d[i], m.d[i + 1], m.d[i + 2], m.d[i + 3]); if (m.tam) kir.forEach(function (k) { var p = ver.get(k); if (p) p[2] = true; }); }
      else if (m.is === 'birak') m.l.forEach(function (p) { var k = an(p[0], p[1]); ver.delete(k); kir.delete(k); });
      if (m.is === 'birak') par.forEach(function (p, k) { var cx = Math.floor(k / 8192) - 4096, cz = k % 8192 - 4096; if (Math.max(Math.abs(cx - m.mer[0]), Math.abs(cz - m.mer[1])) > m.mer[2]) par.delete(k); });
      else if (m.is === 'harita') { var h = ur.harita(m.n); gonder({ is: 'harita', nesil: nesil, n: m.n, r: h }, [h.buffer]); }
      kur();
    };
  }

  return { EN: EN, BOY: BOY, KAT: KAT, DENIZ: DENIZ, YARI: YARI, KORU: KORU, ORTA: ORTA, B: B, AD: AD, T: T, DOKU: DOKU, DNO: DNO, ISIK: ISIK, DUNYA: DUNYA, dolu: dolu, tam: tam, kutu: kutu, koyulur: koyulur, E: E, nes: nes, ES: ES, model: model, carpisma: carpisma, sergi: sergi, donV: donV, yonu: yonu, ustParca: ustParca, CEVIR: CEVIR, cevir: cevir, kapMi: kapMi, rayYon: rayYon, devreMi: devreMi, YONSUZ: YONSUZ, INCE: INCE, kutuOrgu: kutuOrgu, rnd: rnd, KASABA: KASABA, arsaNo: arsaNo, arsa: arsa, ARSALAR: ARSALAR, DUKKAN: DUKKAN, oyunAlani: oyunAlani, Uretici: Uretici, orgu: orgu, Isci: Isci };
})();
if (typeof document === 'undefined' && typeof postMessage === 'function' && typeof self !== 'undefined') {
  var pcIs = PC.Isci(function (m, a) { postMessage(m, a); }); self.onmessage = function (e) { pcIs(e.data); };
}
if (typeof module === 'object' && module.exports) module.exports = PC;
