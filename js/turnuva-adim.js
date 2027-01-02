/* Ders Atölyesi · Sıfırdan Turnuvaya: adımların içeriği (sifirdan-turnuvaya.html, js/turnuva-yolu.js, docs/MIMARI.md 6.60)
   Bilgiler 26.12.2026'da resmî belgelerden okundu (TY_KAYNAK). Yeni sezonda önce TY_BAKIS, TY_TURNUVA, TY_GOREV ve "katil" adımı düzeltilir.
   Kitaptan cümle, resmî çizim ya da logo alınmaz; anlatım ve çizimler bizimdir. Herkese açıktır: kişi ya da kurum adı yazılmaz.
   Adım: kod, grup, ad, dk, ozet, h (gövde), koc (yalnız koça), soru: [soru, şıklar, doğru sıra, neden], liste, ders (js/saha-ders.js kodları), arac. */
var TY_BAKIS = '26.12.2026';
var TY_KAYNAK = {
  sart: ['Türkiye katılım şartnamesi 2026-27', 'https://www.bilimkahramanlaribulusuyor.org/sezond/2026/BKB_Katilim_Sartnamesi_2026_2027.pdf', 'Türkçe'],
  takvim: ['Türkiye turnuva takvimi 2026-27', 'https://www.bilimkahramanlaribulusuyor.org/sezond/2026/Turnuva_Takvimi_2026-2027.pdf', 'Türkçe'],
  kayit: ['Kayıt sayfası (koç açar)', 'https://kayit.bilimkahramanlari.org/', 'Türkçe'],
  kural: ['Robot oyunu kural kitabı', 'https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rgr.pdf', 'İngilizce'],
  gunc: ['Kural güncellemeleri', 'https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-updates.pdf', 'İngilizce'],
  olcut: ['Jürinin değerlendirme formları', 'https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rubrics-color.pdf', 'İngilizce'],
  akis: ['Jüri görüşmesinin akışı', 'https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-judging-session-flowchart.pdf', 'İngilizce'],
  defter: ['Mühendislik defteri', 'https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-en.pdf', 'İngilizce'],
  koc: ['Takım buluşma kılavuzu (koç için)', 'https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-tmg.pdf', 'İngilizce'],
  sezon: ['Bütün sezon belgeleri', 'https://www.firstinspires.org/resources/library/fll/season-materials', 'İngilizce'],
  prime: ['Sezonun hazırlık görevi dersi (SPIKE Prime)', 'https://education.lego.com/tr-tr/lessons/prime-competition-ready/spike-prime-guided-mission-2627/', 'Türkçe'],
  spike: ['SPIKE setlerinin satış ve destek tarihleri', 'https://education.lego.com/en-us/spike-update-2026/', 'İngilizce']
};
/* [ad, ilk gün] */
var TY_TURNUVA = [['Ordu', '2027-02-06'], ['İstanbul 1. ortaokul', '2027-02-06'], ['İstanbul lise', '2027-02-07'], ['İzmir (şubat)', '2027-02-13'], ['Mersin', '2027-02-13'], ['Ankara', '2027-02-20'], ['İstanbul 2. ortaokul', '2027-02-20'], ['İstanbul 3. ortaokul', '2027-02-21'], ['Antalya', '2027-02-27'], ['İzmir (mart)', '2027-03-20'], ['Eskişehir', '2027-03-20'], ['Ulusal turnuva, İzmir', '2027-03-27']];
/* Puan hesaplayıcı. s: seçenekler [ad, puan, en çok kaç kez]; ek: ilk koşul olmadan sayılmaz; tek: yalnız biri sayılır */
var TY_GOREV = [
  [1, 'Dronla tarama', [['Dron mattan ayrıldı', 20], ['Harita çevrildi, işaretçi alanda', 10, 1, 'ek']]],
  [2, 'Tohumları saç', [['Saptan ayrılan tohum', 10, 3]]],
  [3, 'Taşı oynat, yerine koy', [['Bayrak indi', 20], ['Taş ilk yerine döndü', 10, 1, 'ek']]],
  [4, 'Şanslı yapraklar', [['Bir yaprak yuvadan çıktı', 10], ['İkincisi de çıktı, çekirge yerinde', 20, 1, 'ek']]],
  [5, 'Kökü uzat', [['Yarıya kadar', 10, 1, 'tek'], ['Sonuna kadar', 20, 1, 'tek']]],
  [6, 'Karıncayı yuvaya götür', [['Yuvadaki yaprak parçası', 10, 4]]],
  [7, 'Mantar ağını çek', [['Ağ sonuna kadar açıldı', 20], ['Rakibin köküyle buluştu', 10, 2, 'ek']]],
  [8, 'Dolaşan sarmaşık', [['Sarmaşık mata değiyor', 30]]],
  [9, 'Araştırma platformu', [['Platform kalktı', 10], ['Fotokapan kuruldu', 10], ['Tohum ağaçtan ayrıldı', 10]]],
  [10, 'Küçük yuvalara dokunma', [['Örümceğin evi yerinde', 10], ['Salyangozun evi yerinde', 10]]],
  [11, 'Kök kapağını indir', [['Kapak mata değiyor', 20]]],
  [12, 'Yaşlı ağaca destek ol', [['Baston kalktı, ağaca değiyor', 20], ['Destek bağı direkte', 10]]],
  [13, 'Kilit tür', [['Kilit tür platformda, fidanlar kalktı', 30]]],
  [14, 'Tohumları istasyona bırak', [['İstasyondaki tohum', 5, 4], ['Mata da değen tohum', 5, 4, 'ek']]],
  [15, 'Doğayla uyumlu yapı', [['Yuvalık kalktı', 10], ['Bahçe penceresi içeride', 10], ['Kompost kapağı mata değiyor', 10], ['Rıhtımın en çok ihtiyacı yapıldı', 10]]]
];
var TY_GRUP = [['tani', 'Tanı', 'Yarışma ne, takım nasıl kurulur?'], ['robot', 'Robotu kur', 'Set, parçalar, gövde ve aparat'], ['kod', 'Kodla', 'Sanal sahada 14 küçük ders'], ['mac', 'Maça hazırlan', 'Kurallar, puan ve plan'], ['proje', 'Projeni yap', 'Araştırma, çözüm ve robotu anlatma'], ['gun', 'Turnuvaya çık', 'Jüri, turnuva günü ve sonrası']];

var TY_ADIM = (function () {
  'use strict';
  function k(ad, metin) { var a = TY_KAYNAK[ad]; return '<a href="' + a[1] + '" target="_blank" rel="noopener">' + (metin || a[0]) + '</a>'; }
  function tablo(bas, l) { return '<div class="ty-kay"><table class="ptab ty-tab"><thead><tr>' + bas.map(function (b) { return '<th scope="col">' + b + '</th>'; }).join('') + '</tr></thead><tbody>' + l.map(function (s) { return '<tr>' + s.map(function (h, i) { return i ? '<td>' + h + '</td>' : '<th scope="row">' + h + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function ul(l) { return '<ul>' + l.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>'; }
  function ol(l) { return '<ol>' + l.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ol>'; }
  function ornek(t) { return '<p class="ty-orn"><b>Örnek:</b> ' + t + '</p>'; }
  /* Kendi çizimlerimiz */
  var APARAT = {
    it: '<path d="M10 74h150" stroke="#94a3b8" stroke-width="3"/><rect x="24" y="34" width="46" height="30" rx="5" fill="#dbe8fb" stroke="#2f6fdf" stroke-width="2.500"/><circle cx="36" cy="66" r="8" fill="#16181d"/><circle cx="60" cy="66" r="8" fill="#16181d"/><rect x="70" y="40" width="8" height="28" fill="#e08a2e" stroke="#7c3a05" stroke-width="1.500"/><rect x="82" y="44" width="24" height="28" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><path d="M116 56h30m-9-8 9 8-9 8" fill="none" stroke="#15803d" stroke-width="4"/>',
    kanca: '<path d="M10 74h150" stroke="#94a3b8" stroke-width="3"/><rect x="18" y="34" width="46" height="30" rx="5" fill="#dbe8fb" stroke="#2f6fdf" stroke-width="2.500"/><circle cx="30" cy="66" r="8" fill="#16181d"/><circle cx="54" cy="66" r="8" fill="#16181d"/><path d="M64 44h44v18" fill="none" stroke="#b45309" stroke-width="6"/><circle cx="116" cy="60" r="8" fill="none" stroke="#475569" stroke-width="4"/><rect x="124" y="50" width="24" height="22" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><path d="M106 22H76m9-8-9 8 9 8" fill="none" stroke="#15803d" stroke-width="4"/>',
    kol: '<path d="M10 74h150" stroke="#94a3b8" stroke-width="3"/><rect x="18" y="34" width="46" height="30" rx="5" fill="#dbe8fb" stroke="#2f6fdf" stroke-width="2.500"/><circle cx="30" cy="66" r="8" fill="#16181d"/><circle cx="54" cy="66" r="8" fill="#16181d"/><path d="M60 40 108 62" stroke="#b45309" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="40" r="5" fill="#7c3a05"/><path d="M104 60h30" stroke="#475569" stroke-width="5" stroke-linecap="round"/><path d="M124 46V18m-8 9 8-9 8 9" fill="none" stroke="#15803d" stroke-width="4"/>',
    kasa: '<path d="M10 74h150" stroke="#94a3b8" stroke-width="3"/><rect x="18" y="34" width="46" height="30" rx="5" fill="#dbe8fb" stroke="#2f6fdf" stroke-width="2.500"/><circle cx="30" cy="66" r="8" fill="#16181d"/><circle cx="54" cy="66" r="8" fill="#16181d"/><path d="M64 60h50V40" fill="none" stroke="#b45309" stroke-width="5"/><path d="M68 40v18" stroke="#b45309" stroke-width="5"/><circle cx="80" cy="52" r="5" fill="#7c3f12"/><circle cx="92" cy="52" r="5" fill="#7c3f12"/><circle cx="104" cy="52" r="5" fill="#7c3f12"/><path d="M128 30v32m-8-9 8 9 8-9" fill="none" stroke="#15803d" stroke-width="4"/>'
  };
  function aparat(kod, ad, ne) { return '<figure class="ty-ap"><svg viewBox="0 0 170 82" role="img" aria-label="' + ad + ' çizimi">' + APARAT[kod] + '</svg><figcaption><b>' + ad + '</b> ' + ne + '</figcaption></figure>'; }

  return [
    { kod: 'nedir', grup: 'tani', ad: 'FLL nedir?', dk: 10, ozet: 'Dört bölümlü bir takım yarışması: robot maçı, robot tasarımı, proje ve öz değerler.',
      h: '<p>FLL, <b>FIRST LEGO League</b> yarışmasının kısaltmasıdır. Öğrenciler takım kurar, bir sezon boyunca hazırlanır ve turnuvaya çıkar. Yalnız robot yarışı değildir. Dört bölüm vardır ve dördü de eşit önemlidir.</p>' +
        '<div class="ty-dort"><div><b>Robot maçı</b><p>2,5 dakikada robotunla görev yaparsın. Üç maçın en iyisi sayılır.</p></div><div><b>Robot tasarımı</b><p>Robotu neden böyle yaptığını jüriye anlatırsın.</p></div><div><b>Yenilikçi proje</b><p>Gerçek bir soruna çözüm bulur, sunarsın.</p></div><div><b>Öz değerler</b><p>Takım olarak nasıl çalıştığına bakılır.</p></div></div>' +
        '<h3>Her sezonun bir konusu olur</h3><p>2026-27 sezonunun adı <b>BIOGLOW</b>, konusu canlı çeşitliliği: ormanlar, böcekler, tohumlar, birbirine bağlı yaşam. Hem sahadaki görevler hem proje bu konudandır.</p>' + ornek('Aynı takım sahada robotla "tohum taşıma" görevini yapar, projede ise mahalledeki arıların neden azaldığını araştırır.') +
        '<h3>Bu sezon iki ayrı sürüm var</h3>' + tablo(['', 'Challenge', 'Future Edition'], [['Robot', 'Kendi kendine giden tek robot', 'Kumandalı araçlar ve kod birlikte'], ['Set', 'SPIKE Prime, EV3 gibi setler', 'Yeni Bilgisayar Bilimi ve Yapay Zekâ seti'], ['Sahada', '2 ile 4 teknisyen', 'Dört rol: sürücü, operatör, teknisyen, uzman']]) +
        '<p>Bu yol <b>Challenge</b> içindir. <span data-orman></span></p>',
      koc: '<p>Çocuklara önce dört bölümü eşit anlatın. Yeni takımların en sık hatası sezonun tamamını robota harcayıp projeyi son haftaya bırakmaktır; oysa her bölüm yüzde 25’tir.</p>',
      soru: [['Yarışmada kaç bölüm var?', ['Yalnız robot maçı', 'Robot maçı ve proje', 'Dört bölüm, hepsi eşit ağırlıkta'], 2, 'Robot maçı, robot tasarımı, proje ve öz değerlerin her biri yüzde 25.'], ['Üç maçta 120, 210 ve 180 puan aldınız. Hangisi sayılır?', ['210', 'Ortalaması olan 170', 'Toplamı olan 510'], 0, 'Challenge’da en iyi maç sayılır. Eşitlik olursa ikinci en iyiye bakılır.']] },

    { kod: 'katil', grup: 'tani', ad: 'Kim katılır, ne zaman, kaç para?', dk: 10, ozet: 'Yaş, takım büyüklüğü, kayıt, tarihler ve masraf.',
      h: tablo(['Konu', '2026-27 sezonu, Türkiye'], [['Yaş', '1 Ocak 2011 ile 31 Aralık 2017 arasında doğanlar'], ['Okul', 'Ortaokul ya da lise öğrencisi. İlkokula giden, yaşı tutsa da katılamaz.'], ['Takım', '4 ile 10 öğrenci'], ['Koç', '18 yaşından büyük bir yetişkin. En çok iki danışman (17+) eklenebilir.'], ['Kategori', 'Takımda bir lise öğrencisi varsa takım lise takımı sayılır.'], ['Kurum', 'Takım bir kurum adına kaydolur. Kurum başına her yaş grubunda bir takım.'], ['Kayıt ücreti', 'Yok'], ['Tema seti', '35.000 TL + KDV, yani 42.000 TL. Mat ve görev modelleri içindedir.']]) +
        '<h3>Kayıt nasıl yapılır?</h3>' + ol(['Koç, ' + k('kayit', 'kayıt sayfasında') + ' hesap açar.', 'Kurumunu ve takımını girer. Kurum bilgisi ilk 24 saatte düzeltilebilir.', 'Asıl listeye girince tema seti alınır.', 'Üyeler sisteme yazılır, velilerden imzalı onay formları alınır.', 'Formlar turnuvadan en geç bir ay önce gönderilir.']) +
        '<p class="sa-ip"><b>Bu sezona geç mi kaldık?</b> Kayıt eylül sonunda açıldı ve 460 takımla sınırlıydı. Yer kalıp kalmadığı sayfada yazmıyor. Kayıtlı değilsen derneğe sor: <a href="mailto:bkb@bilimkahramanlari.org">bkb@bilimkahramanlari.org</a>. Yer yoksa bu yolu yine bitir, turnuvaya izleyici git; gelecek sezona hazır başlarsın.</p>' +
        '<h3>2027 turnuvaları</h3>' + tablo(['Tarih', 'Yer'], [['6 Şubat', 'İstanbul 1. ortaokul, Ordu'], ['7 Şubat', 'İstanbul lise'], ['13-14 Şubat', 'İzmir, Mersin'], ['20-21 Şubat', 'İstanbul 2. ve 3. ortaokul, Ankara'], ['27-28 Şubat', 'Antalya'], ['20-21 Mart', 'Eskişehir, İzmir'], ['27-28 Mart', '<b>Ulusal turnuva, İzmir</b>']]) +
        '<p class="note">Kaynak: ' + k('sart') + ' ve ' + k('takvim') + '. Tarihler değişebilir, gitmeden önce belgeye bak.</p>',
      koc: '<p>Tema seti dışında robot seti, bilgisayar, tur masası, yol ve yemek için de bütçe ayırın. Onay formlarını son haftaya bırakmayın; imzasız form yüzünden bir öğrenci alana giremeyebilir.</p><p>Başvuruyu, onayı ve ödemeyi yalnız siz yapabilirsiniz.</p>',
      soru: [['Takımda en çok kaç öğrenci olabilir?', ['4', '10', '15'], 1, 'En az 4, en çok 10.'], ['5. sınıfa giden 6 kişilik takıma bir lise öğrencisi katılırsa ne olur?', ['Bir şey değişmez', 'Takım yarışamaz', 'Takım lise kategorisine geçer'], 2, 'Bir lise öğrencisi bütün takımı lise kategorisine taşır.']] },

    { kod: 'takim', grup: 'tani', ad: 'Takımı kur, işi paylaş', dk: 15, ozet: 'Roller, takım sözleşmesi ve buluşma düzeni.',
      h: '<p>İyi takım, herkesin aynı işi yaptığı takım değildir. Herkesin bir sorumluluğu olur, ama <b>herkes her işi en az bir kez dener</b>. Çünkü jüri herhangi birine soru sorabilir.</p>' +
        tablo(['Rol', 'Ne yapar?', 'Kime uyar?'], [['Yapımcı', 'Gövdeyi ve aparatları kurar', 'Parçayla uğraşmayı seven'], ['Kodlayıcı', 'Programları yazar, adlandırır, yedekler', 'Sabırla deneyen'], ['Stratejist', 'Hangi görev, hangi sırayla?', 'Hesap yapmayı seven'], ['Araştırmacı', 'Kaynak bulur, uzmana soru sorar', 'Merak eden'], ['Sunucu', 'Projeyi ve robotu anlatır', 'Konuşmayı seven'], ['Kaptan', 'Zamanı ve listeyi tutar, sözü dağıtır', 'Dinlemeyi bilen']]) +
        '<h3>İlk buluşmada takım sözleşmesi yazın</h3>' + ul(['Takımın adı ne?', 'Anlaşamazsak nasıl karar veririz? (Örneğin: iki fikri de on dakika dener, sayıya bakarız.)', 'Biri gelemezse işini kim yapar?', 'Robota aynı anda kaç kişi dokunur?']) +
        ornek('İki kişi iki ayrı kanca önerdi. Tartışmak yerine ikisini de 10 kez denediler: biri 9, öteki 5 kez tuttu. Karar kendiliğinden çıktı. Bunu deftere yazdılar, jüride anlattılar.') +
        '<p>Haftada iki buluşma, buluşma başına iki saat iyi bir düzendir. <button type="button" class="btn" data-git="plan">12 buluşmalık planı aç</button></p>',
      koc: '<p>Yetişkin robotu yapamaz, kod yazamaz, araştırmayı üstlenemez. Sizin işiniz soru sormaktır: "Neden oldu sence? Neyi değiştirirsen anlarız?" Şartnameye göre yetişkin müdahalesi ödül kaybına ve elenmeye götürebilir.</p>',
      soru: [['Jüri kime soru sorar?', ['Yalnız kaptana', 'Koça', 'Takımdan herhangi birine'], 2, 'Bu yüzden herkes robotu da projeyi de anlatabilmeli.'], ['İki arkadaş farklı tekerlek istiyor. En iyi yol hangisi?', ['İkisini de aynı koşulda deneyip sayıları karşılaştırmak', 'Koçun seçmesi', 'Sesi çok çıkanın dediğini yapmak'], 0, 'Deneme ve sayı, tartışmayı bitirir; jürinin görmek istediği de budur.']] },

    { kod: 'deger', grup: 'tani', ad: 'Öz değerler', dk: 10, ozet: 'Altı değer ve neden puanın dörtte biri olduğu.',
      h: '<p>Öz değerler duvara asılan sözler değildir. Jüri bunları anlattığın olaylarda, hakem ise maçtaki davranışında görür.</p>' +
        tablo(['Değer', 'Bizde nasıl görünür?'], [['Keşif', 'Bilmediğimiz bir şeyi öğrendik.'], ['Yenilik', 'Soruna kendi fikrimizle çözüm denedik.'], ['Etki', 'Öğrendiğimizi birinin işine yarattık.'], ['Kapsayıcılık', 'Herkesin sözü ve işi var, kimse kenarda kalmıyor.'], ['Takım çalışması', 'Tek başımıza yapamayacağımızı birlikte yaptık.'], ['Eğlence', 'Zorlandık ama keyif aldık.']]) +
        '<h3>Duyarlı profesyonellik</h3><p>Çok çalış, kazanmak iste, ama rakibine de saygı duy. Hakem her maçta buna 2, 3 ya da 4 puan verir. Olağan iyi davranış 3 puandır. Bu puan öz değerlere eklenir.</p>' +
        ornek('Rakip takımın kablosu yok. Yedek kablonu verirsen maçı kaybedebilirsin, ama bu yarışmada anlatılan hikâyeler tam olarak bunlardır.') +
        '<h3>Şimdi sen yaz</h3><p>Her değer için takımından bir olay not edin. Jüride "takım çalışmamız iyidir" demek yerine o olayı anlatın.</p>',
      koc: '<p>Her buluşmanın son beş dakikasında "bugün hangi değeri gördük?" diye sorun ve bir cümle yazdırın. Sezon sonunda elinizde hazır örnekler olur.</p>',
      soru: [['Jüriye en güçlü cevap hangisi?', ['Biz çok iyi bir takımız.', 'Yeni gelen arkadaşımız çekiniyordu; ona sensörü öğrettik, şimdi o anlatıyor.', 'Hepimiz çok çalıştık.'], 1, 'Gerçek bir olay, genel bir övgüden güçlüdür.'], ['Duyarlı profesyonellik puanını kim verir?', ['Maçtaki hakem', 'Seyirciler', 'Koç'], 0, 'Her maçta hakem 2, 3 ya da 4 verir.']] },

    { kod: 'malzeme', grup: 'robot', ad: 'Malzeme ve masa', dk: 10, ozet: 'Ne lazım, ne yasak, neyi sonra alırsın?',
      h: tablo(['Malzeme', 'Ne için?', 'Not'], [['Robot seti', 'Denetleyici, motor, algılayıcı ve parça', 'SPIKE Prime, SPIKE Essential, EV3, Robot Inventor, NXT ve benzeri kabul ediliyor.'], ['Tema seti', 'Mat ve görev modelleri', 'Her sezon değişir, kayıttan sonra alınır.'], ['Masa', 'Mat üstüne serilir', 'İç ölçüsü yaklaşık 236 x 114 cm, çevresi alçak duvarlı. Kendiniz yapabilirsiniz.'], ['Bilgisayar ya da tablet', 'Program yazmak', 'Bir tane yeter.'], ['Kutular ve etiket', 'Parçalar kaybolmasın', 'Turnuvada da işinize yarar.']]) +
        '<h3>Robotta sınır</h3>' + ul(['En çok <b>1</b> denetleyici ve <b>4</b> motor.', 'Algılayıcı: dokunma, renk, uzaklık ve yön (jiroskop). Sayısı serbest.', 'Yalnız LEGO parçası. Yapıştırıcı, bant, vida yok.', 'Uzaktan kumanda yok. Robot evden çıkınca kendi kendine gider.', 'Fazladan görev modeli getirilmez.']) +
        '<p class="sa-ip"><b>Set almadan önce:</b> SPIKE setlerinin satışı 30 Haziran 2026’da bitti, uygulamasının desteği 30 Haziran 2031’e kadar sürüyor. Üretici, bu setlerin yarışmada 2027-28 sezonunun sonuna kadar kullanılabileceğini yazıyor (' + k('spike', 'duyuru') + '). Elinizde set varsa kullanın; yeni set almadan önce gelecek sezonu derneğe sorun.</p>' +
        '<h3>Görev modellerini kurarken</h3><p>Modelleri iki kişi kursun: biri yapar, öteki resme bakıp denetler. Ters takılmış tek parça, haftalarca yanlış modelle çalışmak demektir.</p>',
      koc: '<p>Hiç setiniz yoksa sanal sahayla başlayın; kodlama adımlarının hepsi set olmadan yapılır. Eski EV3 seti de iş görür, yeni set şart değildir.</p>',
      liste: ['Robot setinin parçaları sayıldı, kutulara ayrıldı', 'Denetleyici şarj oldu, yazılımı güncellendi', 'Görev modelleri kuruldu, ikinci kişi denetledi', 'Masa düz ve sallanmıyor, mat kaymıyor'],
      soru: [['Robotta en çok kaç motor olabilir?', ['2', '4', '6'], 1, 'Dört motor: çoğu takım ikisini tekerlek, ikisini aparat için kullanır.'], ['Aparat düşmesin diye bantlamak serbest mi?', ['Evet', 'Yalnız turnuvada', 'Hayır, yalnız LEGO parçası'], 2, 'Bant, yapıştırıcı ve vida kullanılamaz. Sağlam bağlantıyı parçayla kurmalısın.']] },

    { kod: 'robot', grup: 'robot', ad: 'Robotun parçaları', dk: 15, ozet: 'Beyin, kas, duyu. Bir de teker hesabı.', arac: 'parca',
      h: '<p>Robotu bir canlı gibi düşün: <b>denetleyici</b> beyin, <b>motor</b> kas, <b>algılayıcı</b> duyu organıdır. Program ise beynin izlediği talimattır. Çizimde bir parçaya dokun.</p><div data-arac="parca"></div>' +
        '<h3>Teker bir turda ne kadar gider?</h3><p>Teker bir tam tur dönünce kendi çevresi kadar yol alır. Çevre = 3,14 x teker çapı. Çapı 5,6 cm olan teker bir turda yaklaşık 17,6 cm gider.</p><div data-arac="teker"></div>' +
        '<h3>İyi bir gövde</h3>' + ul(['<b>Alçak:</b> ağırlık yere yakınsa dönüşte sallanmaz.', '<b>Sağlam:</b> elinde salladığında hiçbir yeri oynamaz.', '<b>Dar:</b> görevlerin arasından geçer, eve kolay sığar.', '<b>Kolay takılır:</b> aparat 5 saniyede çıkar, yenisi takılır.', '<b>Düz arka:</b> evden çıkarken duvara dayarsın, hep aynı yönden başlarsın.']),
      koc: '<p>İlk gövdeyi hazır bir tarifle kurdurun, sonra "neyi değiştirirdiniz?" diye sorun. Sıfırdan tasarım ilk haftada takımı yorar. Setin kendi eğitim derslerindeki sürüş tabanı iyi bir başlangıçtır: ' + k('prime') + '.</p>',
      soru: [['Teker çapı büyürse robot bir turda ne yapar?', ['Daha çok yol alır', 'Daha az yol alır', 'Aynı yolu alır'], 0, 'Çevre çapla büyür. Büyük teker hızlıdır, küçük teker daha hassastır.'], ['Robotun beyni hangisi?', ['Motor', 'Denetleyici', 'Renk algılayıcı'], 1, 'Program denetleyicide çalışır, motorlara ve algılayıcılara o bağlanır.']] },

    { kod: 'aparat', grup: 'robot', ad: 'Aparat yap', dk: 15, ozet: 'Dört temel hareket çoğu görevi çözer.',
      h: '<p>Aparat, robotun önüne ya da üstüne takılan araçtır. Görev modeline bakınca önce şunu sor: <b>Bu parça hangi yöne hareket etmeli?</b> Cevap aşağıdaki dört hareketten biridir.</p><div class="ty-aplar">' +
        aparat('it', 'İtici', 'Düz bir yüzey. Motor istemez, en güvenilir olandır.') + aparat('kanca', 'Kanca', 'Halkaya girer, robot geri gidince çeker.') + aparat('kol', 'Kaldıraç', 'Motorla döner. Kaldırır ya da bastırır.') + aparat('kasa', 'Kasa', 'Yük taşır. Bırakmak için açılır ya da eğilir.') + '</div>' +
        '<h3>Tasarım döngüsü</h3>' + ol(['<b>Bak:</b> Görev modelini elinle yap. Ne kadar kuvvet, hangi yön?', '<b>Çiz:</b> İki ayrı fikir çiz.', '<b>Yap:</b> En basitini beş dakikada kur.', '<b>Dene:</b> Aynı yerden 10 kez çalıştır, tutanı say.', '<b>Değiştir:</b> Yalnız <b>bir</b> şeyi değiştir ve yeniden say.']) +
        ornek('Kanca 10 denemede 4 kez taktı. Ucu 1 cm genişletildi: 7. Kanca biraz eğildi: 9. Üç satırlık bu tablo, jüriye gösterilecek en iyi kanıttır.') +
        '<p>Motorsuz aparat bozulmaz ve motor harcamaz. Önce motorsuz çözümü ara. Tek aparatla iki görev yapabiliyorsan evde değiştirme süresinden kazanırsın.</p>',
      koc: '<p>Takım tek fikre takılırsa "bunu motorsuz yapabilir misiniz?" ya da "robot geri giderken ne olur?" diye sorun. Çözümü söylemeyin, denetin.</p>',
      liste: ['Bir görev için iki ayrı fikir çizdik', 'Birini kurup 10 kez denedik, sayıyı yazdık', 'Tek şeyi değiştirip yeniden 10 kez denedik'],
      soru: [['Halkası olan bir parçayı kendine çekeceksin. İlk ne denersin?', ['İtici', 'Kanca', 'Kasa'], 1, 'Halka varsa kanca girer, robot geri gidince çeker.'], ['Denemeden sonra aynı anda üç şeyi değiştirdin ve düzeldi. Sorun ne?', ['Sorun yok', 'Çok az değiştirdin', 'Hangisinin işe yaradığını bilemezsin'], 2, 'Her denemede tek şey değişir; yoksa neden düzeldiğini anlatamazsın.']] },

    { kod: 'kod1', grup: 'kod', ad: 'Hareket et', dk: 40, ozet: 'Git, dön, geri gel ve ilk görevini yap.', ders: ['ileri', 'donus', 'gitgel', 'gorev'],
      h: '<p>Program, sırayla yapılan işler listesidir. Robot listeyi yukarıdan aşağıya okur. Bir satırı bitirmeden ötekine geçmez.</p>' + ornek('Eve giden yolu tarif et: "20 adım düz, sağa dön, 10 adım düz." İşte bu bir programdır. "Şu tarafa doğru git" ise program değildir, çünkü ölçüsü yok.') +
        '<h3>Üç bilgi yeter</h3>' + ul(['<b>Mesafe:</b> kaç santimetre?', '<b>Yön:</b> kaç derece? Dik dönüş 90.', '<b>Sıra:</b> önce hangisi?']) + '<p>Şimdi sanal sahada dört ders yap. Robot seti gerekmez. Bitirdiğin dersler burada kendiliğinden işaretlenir.</p>',
      koc: '<p>Önce ekransız oynatın: bir öğrenci robot olsun, öteki komut versin. "Dön" deyince ne kadar döneceğini sorması, derecenin neden gerektiğini öğretir.</p>',
      soru: [['Robot sağa bakıyor. "Sola dön 90" derse nereye bakar?', ['Yukarıya', 'Aşağıya', 'Yine sağa'], 0, 'Haritada sağa bakan robotun solu yukarıdır.'], ['Robot görevi yaptı, 45 cm ötede duruyor. Neden eve dönmeli?', ['Süre dursun diye', 'Elle alırsan jeton kaybedersin', 'Dönmesi gerekmez'], 1, 'Evin dışında elle almak bir jeton götürür.']] },

    { kod: 'kod2', grup: 'kod', ad: 'Hisset ve tekrar et', dk: 40, ozet: 'Hız, döngü, renk algılayıcı ve çizgi izleme.', ders: ['hiz', 'tekrar', 'cizgi', 'izle'],
      h: '<p>Gözün kapalı 10 adım yürürsen her seferinde biraz başka yere varırsın. Yerde bir ip olsa ve ayağınla hissetsen hep aynı yerde durursun. <b>Algılayıcı</b>, robotun o ipi hissetmesidir.</p>' +
        tablo(['Kavram', 'Mantığı', 'Ne zaman?'], [['Hız', 'Boş yolda hızlı, görevin yanında yavaş', 'Düşecek ya da kayacak bir şey varsa'], ['Döngü', 'Aynı işi bir kez yaz, "4 kez" de', 'Aynı bloklar üst üste geldiyse'], ['Renk algılayıcı', 'Siyah az, beyaz çok ışık yansıtır', 'Çizgide durmak için'], ['Çizgi izleme', 'Azsa bir yana, çoksa öteki yana kır', 'Uzun ve düzgün gidiş için']]) +
        ornek('Robotun rengi okuduğu sayı siyahta 10, beyazda 90 çıktı. Ortası 50. "50’den küçükse siyahtayım" kuralı böyle bulunur.'),
      koc: '<p>Gerçek sette ışık değerleri odaya göre değişir. Turnuva salonunda masaya gelince siyah ve beyaz yeniden ölçülmelidir; bunu kontrol listesine yazdırın.</p>',
      soru: [['Siyah 20, beyaz 80 okunuyor. Sınır değeri kaç olmalı?', ['20', '80', '50'], 2, 'İkisinin ortası: (20 + 80) / 2 = 50.'], ['Aynı üç blok beş kez alt alta. Ne kullanırsın?', ['Döngü', 'Daha yüksek hız', 'Bekleme'], 0, 'Döngü içine bir kez yazarsın, düzeltmesi de kolay olur.']] },

    { kod: 'kod3', grup: 'kod', ad: 'Güvenilir program yaz', dk: 60, ozet: 'Kol, kanca, yük, karar verme ve 10 denemede 8.', ders: ['kol', 'kanca', 'yuk', 'karar', 'saglam', 'ikigorev'],
      h: '<p>Bir kez çalışan program şanslı olabilir. <b>On kez deneyip kaçında tuttuğunu saymadan</b> o programa güvenme.</p>' + tablo(['10 denemede', 'Ne yaparsın?'], [['9 ya da 10', 'Maça koy.'], ['7 ya da 8', 'Çizgi, duvar ya da yön düzeltmesi ekle.'], ['6 ve altı', 'Yolu ya da aparatı değiştir.']]) +
        '<h3>Robot neden her seferinde farklı gider?</h3>' + ul(['Çıkışta 1 derece eğik koyarsan 1 metre sonra yaklaşık 2 cm kayar.', 'Pil azaldıkça hareket değişir.', 'Toz ve mat, tekeri kaydırır.', 'Hızlı kalkış ve duruş kaydırır.']) +
        '<h3>Hatayı sıfırlayan üç numara</h3>' + ol(['<b>Duvara yaslan:</b> düz arkanı duvara dayayınca yönün düzelir.', '<b>Çizgide dur:</b> çizgi hep aynı yerdedir.', '<b>Yön algılayıcısı kullan:</b> "90 derece dön" yerine "başlangıca göre 90 dereceye gel" de. Hatalar üst üste binmez.']),
      koc: '<p>Programlara düzgün ad verdirin: "deneme5 son yeni" değil, "2 karınca ve kapak". Her buluşma sonunda bir yedek alın. Turnuva sabahı kaybolan program en sık yaşanan üzüntüdür.</p>',
      soru: [['Program 10 denemede 6 kez tuttu. Doğru adım hangisi?', ['Maça koymak, belki tutar', 'Hızı en yükseğe çıkarmak', 'Çizgi ya da duvarla yeri düzeltip yeniden saymak'], 2, 'Önce sağlamlık. Altı kez tutan program üç maçın birinde seni bırakır.'], ['"Başlangıç yönüne göre dön" neden daha iyidir?', ['Daha hızlıdır', 'Küçük dönüş hataları birikmez', 'Daha az pil harcar'], 1, 'Her dönüşte aynı başlangıca göre ölçtüğü için eski hata eklenmez.']] },

    { kod: 'kural', grup: 'mac', ad: 'Maçın kuralları', dk: 15, ozet: 'Ev, çıkış, jeton ve hakem.', arac: 'maccizim',
      h: '<p>Maç <b>2 dakika 30 saniye</b> sürer ve süre hiç durmaz. Yan yana iki masada iki takım aynı anda oynar.</p><div data-arac="maccizim"></div>' +
        ol(['<b>Maçtan önce:</b> Hakem malzemeye bakar. Robot ve bütün aparatlar tek çıkış alanına sığar ve 30,5 cm’den alçaksa <b>20 puan</b> alırsın.', '<b>Çıkış:</b> Robot ve taşıyacağı her şey çıkış alanının tamamen içinde durur. Başlat, elini çek.', '<b>Yol:</b> Robot evin dışındayken kimse dokunmaz.', '<b>Dönüş:</b> Robot tamamen eve girince serbestçe alır, aparatı değiştirir, yeniden yollarsın.', '<b>Bitiş:</b> Süre bitince robotu durdur, başka hiçbir şeye dokunma. Puan, sahanın o anki hâline göre verilir.']) +
        '<h3>Jeton: altı hakkın var</h3><p>Robotu evin dışında elle alırsan bir jeton gider. Kalan jeton puan getirir:</p>' + tablo(['Kalan jeton', '6', '5', '4', '3', '2', '1', '0'], [['Puan', '50', '50', '35', '25', '15', '10', '0']]) +
        ornek('Robot takıldı, 40 saniye var. Alırsan 6’dan 5’e düşersin ve puanın değişmez. İlk jeton bedavadır, bekleme, al.') +
        '<h3>Unutulan küçük kurallar</h3>' + ul(['Ev iki parçadır, sol ve sağ. Her tarafta en çok iki teknisyen durur, taraf değiştirilmez.', 'Bir evdeki malzeme öteki eve elle verilmez.', 'Görev modelini sökmek ya da kırmak puan getirmez.', 'Rakibin sahasına ve robotuna dokunulmaz.', 'Hakem emin olamazsa karar takımın lehinedir.']) +
        '<p class="note">Kaynak: ' + k('kural') + ' ve ' + k('gunc') + '. Turnuvadan önceki hafta güncellemelere yeniden bak.</p>',
      koc: '<p>Çocukların bir hakem gibi okumasını sağlayın: her görev için "puan alınır mı, alınmaz mı?" fotoğrafları çekip birbirlerine sorsunlar. İtirazı maç sonunda, puan kâğıdı kapanmadan ve nazikçe öğrenci yapar, koç yapmaz.</p>',
      soru: [['Robot evin dışında takıldı ve elle aldın. İlk kez oluyor. Kaç puan kaybettin?', ['0', '10', '50'], 0, '6 jeton da 5 jeton da 50 puan eder.'], ['Süre bittiğinde robot görevin üstünde. Ne yaparsın?', ['Hemen eve çekerim', 'Yalnız durdururum, başka bir şeye dokunmam', 'Görevi elimle tamamlarım'], 1, 'Puan o anki duruma göre verilir. Dokunursan puanı bozabilirsin.'], ['Robot çıkışta alanın 1 cm dışına taşıyor. Olur mu?', ['Olur', 'Yalnız tekeri içerideyse olur', 'Olmaz, tamamen içeride olmalı'], 2, 'Robot ve taşıyacağı her şey alanın içinde başlar.']] },

    { kod: 'strateji', grup: 'mac', ad: 'Puan hesabı ve maç planı', dk: 30, ozet: '15 görevin puanı ve kendi maç planın.', arac: 'puan',
      h: '<p>Bütün görevleri yapmaya çalışan yeni takım çoğu zaman hiçbirini sağlam yapamaz. <b>Dört beş görevi her seferinde yap</b>, sonra ekle.</p><h3>Görev seçerken üç soru</h3>' + ol(['Kaç puan?', 'Eve ne kadar yakın?', 'Yanında birlikte yapılacak başka görev var mı?']) +
        ornek('Yalnız kök (20), karınca (40), tohum (40) ve küçük yuvalara çarpmamak (20) yapan takım 120 görev puanı alır. 50 jeton ve 20 denetimle toplam 190 eder. Hepsi eve yakındır.') +
        '<h3>Hesaplayıcı</h3><p>Yapabildiklerini işaretle, hangi çıkışta yapacağını seç. Plan altta oluşur ve kendiliğinden saklanır.</p><div data-arac="puan"></div>' +
        '<h3>Süre payı bırak</h3><p>150 saniyenin tamamını planlama. Her çıkış arasında aparat değiştirmek 8 ile 15 saniye sürer. Dört çıkış yapacaksan robota kabaca 100 saniye kalır.</p><p><a class="btn primary" href="gorev-sahasi.html">Sanal sahada maç yap</a></p>',
      koc: '<p>Stratejiyi tahtaya tablo olarak yazdırın: görev, puan, mesafe, 10 denemede kaç. Sayılar gelince sıralama kendiliğinden değişir. Bu tablo robot tasarımı jürisinde "görev seçimi" sorusunun cevabıdır.</p>',
      soru: [['Yeni takım için en iyi plan?', ['15 görevin hepsini denemek', 'En zor görevle başlamak', 'Az sayıda görevi her seferinde yapmak'], 2, 'Sağlam 150 puan, bazen gelen 250 puandan iyidir.'], ['İki görev yan yana, ikisi de 20 puan. Öteki tek başına, uzakta ve 30 puan. Hangisi önce?', ['Yan yana duran ikili', 'Uzaktaki', 'Fark etmez'], 0, 'Tek çıkışta 40 puan, tek çıkışta 30 puandan iyidir.']] },

    { kod: 'proje', grup: 'proje', ad: 'Yenilikçi proje', dk: 60, ozet: 'Sorunu bul, araştır, çözümü dene, anlat.', arac: 'defter',
      h: '<p>Bu sezonun sorusu: <b>Canlı çeşitliliğini tehdit eden bir sorun seç ve yenilikçi bir çözüm tasarla.</b> Çözümün bir uygulama, bir araç, bir yöntem ya da var olan bir şeyin daha iyisi olabilir.</p>' +
        '<h3>Beş adım</h3>' + ol(['<b>Bul:</b> Sorunu tek cümleyle yaz. "Doğa kirleniyor" çok geniştir. "Okulumuzun bahçesinde bahar aylarında arı görünmüyor" araştırılabilir.', '<b>Tasarla:</b> En az üç kaynak oku, konuyu bilen biriyle konuş. Kimler çözmeye çalışmış? Üç fikir çıkar, neden birini seçtiğini yaz.', '<b>Yap:</b> Çizim, maket ya da deneme sürümü hazırla. Kusursuz olması gerekmez, gösterilebilir olması gerekir.', '<b>Geliştir:</b> En az iki kişiye ya da gruba göster. Ne dediler, neyi değiştirdiniz?', '<b>Anlat:</b> 5 dakikalık sunum. Herkes konuşur.']) +
        '<h3>Fikir kapıları</h3>' + ul(['Ağaç tepelerini rahatsız etmeden gözleyen araçlar', 'Doğada basit ölçüm yapmayı kolaylaştıran aletler', 'Ormanın yıldan yıla nasıl değiştiğini gösteren haritalar', 'Bozulan toprağı yeniden canlandırma', 'Hayvanları ürkütmeden izleyen fotokapanlar']) +
        ornek('Takım, balkonlarda arılar için su kabı fikrini buldu. Bir arıcıya sordular: "Arı derin kapta boğulur." Kaba taş eklediler. Bu tek cümle hem araştırma hem geliştirme kanıtıdır.') +
        '<h3>Proje defterin</h3><p>Yazdıkların kendiliğinden saklanır. Bitince yazdır ya da PDF olarak kaydet.</p><div data-arac="defter"></div>',
      koc: '<p>Uzman için uzağa bakmayın: belediyenin park birimi, bir üniversite, bir veteriner, bir arıcı. İletişimi siz kurun, soruları çocuklar sorsun. Öğrencilerin kişisel bilgisini paylaşmayın.</p>',
      soru: [['Hangisi iyi bir sorun cümlesi?', ['Dünya kirleniyor.', 'Mahallemizdeki gölette son iki yılda kurbağa sesi azaldı.', 'Hayvanları seviyoruz.'], 1, 'Yeri, zamanı ve ölçülecek bir şeyi var.'], ['Çözümü gösterdiniz, biri kusur buldu. Ne yaparsınız?', ['Gizleriz', 'Projeyi bırakırız', 'Yazar, düzeltir ve jüriye anlatırız'], 2, 'Geri bildirimle değişen çözüm, jürinin aradığı şeydir.']] },

    { kod: 'tasarim', grup: 'proje', ad: 'Robotunu anlat', dk: 20, ozet: 'Beş dakikada robotun hikâyesi.',
      h: '<p>Robot jürisi robotun güzel olmasına değil, <b>neden böyle olduğuna</b> bakar. Beş dakikalık anlatım, beş soruya cevap verir.</p>' +
        tablo(['Soru', 'Zayıf cevap', 'Güçlü cevap'], [['Görevleri nasıl seçtiniz?', 'Kolay olanları yaptık.', 'Puanı ve eve uzaklığı tabloya yazdık, yan yana olanları birleştirdik.'], ['Kim ne yaptı?', 'Ali yaptı.', 'Herkes bir aparat kurdu. Ben kancayı ve ikinci programı anlatacağım.'], ['Bu aparat nasıl çalışıyor?', 'Kaldırıyor.', 'Motor 90 derece dönüyor, uzun kol az kuvvetle kaldırıyor.'], ['Neyi değiştirdiniz?', 'Hiç, ilk seferde oldu.', 'İlk kanca 10’da 4 tuttu. Ucunu genişlettik, 9 oldu.'], ['Ne öğrendiniz?', 'Çok şey.', 'Mesafeye değil çizgiye güvenmeyi. Yön hatası böyle bitti.']]) +
        '<h3>Beş dakikayı böl</h3>' + ol(['30 saniye: robotun adı ve en önemli özelliği', '1 dakika: görev planı, tablonuzu gösterin', '1,5 dakika: iki aparat, çalıştırarak', '1 dakika: bir program, algılayıcı kısmını okuyarak', '1 dakika: en çok değişen şey, önce ve sonra sayısıyla']) +
        '<p>Yanınızda <b>eski parçaları</b> da getirin. İşe yaramayan ilk kanca, düzgün çalışan son kancadan daha çok şey anlatır.</p>',
      koc: '<p>Programın ekran görüntüsünü bir sayfaya bastırıp üstüne kendi el yazılarıyla açıklama yazdırın. Kodu yazan çocuk konuşamıyorsa önce size değil, takım arkadaşına anlatsın.</p>',
      liste: ['Görev tablosu hazır', 'Her aparat için önce ve sonra sayısı var', 'Bir programın çıktısı, üstünde açıklamalarla', 'Herkes en az bir parçayı anlatabiliyor'],
      soru: [['Jüri "bu ilk tasarımınız mı?" dedi. En iyi cevap?', ['Evet, hiç değiştirmedik.', 'Hayır, ilki devriliyordu; tekerleri açtık, işte ilk hâlinin fotoğrafı.', 'Hatırlamıyoruz.'], 1, 'Deneyip geliştirdiğini kanıtla gösterdin.']] },

    { kod: 'juri', grup: 'gun', ad: 'Jüri provası', dk: 40, ozet: '30 dakikalık görüşme, sayaç, sorular ve kendini puanlama.', arac: 'juri',
      h: '<p>Jüri görüşmesi 30 dakikadır, tek odada ve bir kez yapılır. Cevapları yalnız öğrenciler verir, koç karışmaz. Provayı gerçek süreyle yapın.</p><h3>Sayaç</h3><div data-arac="juri"></div><h3>Soru çek</h3><p>Biri jüri olsun. Soruyu çeksin, cevabı <b>herhangi birinden</b> istesin.</p><div data-arac="kart"></div>' +
        '<h3>Kendinizi puanlayın</h3><p>Jüri her satıra 1 ile 4 arası verir: 1 başlangıç, 2 gelişiyor, 3 başardı, 4 aştı. Dürüst olun; en düşük satır sonraki buluşmanın işidir.</p><div data-arac="oz"></div><p class="note">Satırlar sadeleştirildi. Aslı: ' + k('olcut') + ', ' + k('akis') + '.</p>',
      koc: '<p>İlk provada düzeltmeyin, yalnız süre tutun. İkincide takıma "hangi soruda durakladınız?" diye sorun. Sunumu ezberletmeyin; ezber bozulunca susarlar.</p>',
      soru: [['Bir soruya cevabı bilmiyorsun. Ne dersin?', ['Uydururum', '"Bunu denemedik, ama şöyle öğrenebiliriz" derim', 'Koça bakarım'], 1, 'Dürüst cevap ve nasıl öğreneceğini söylemek iyi puan getirir.'], ['Görüşmede en çok kim konuşmalı?', ['Herkes, sırayla', 'En iyi konuşan', 'Koç'], 0, 'Bütün üyelerin katkısı görünmeli.']] },

    { kod: 'gun', grup: 'gun', ad: 'Turnuva günü', dk: 15, ozet: 'Saat saat gün, çanta listesi, ödüller.',
      h: tablo(['Saat', 'Ne var?', 'Siz ne yaparsınız?'], [['08.00-09.00', 'Kayıt', 'Evrak teslimi, masanıza yerleşme, şarj'], ['09.30-14.30', 'Jüri görüşmeleri', 'Saatinizden 10 dakika önce kapıda olun'], ['09.30-15.30', 'Robot maçları', 'Üç maç. Aralarda deneme masası sırası'], ['16.30-18.00', 'Ödül töreni', 'Rakipleri alkışlayın']]) +
        '<p class="note">Bu saatler yerel turnuvanın genel düzenidir. Sizin saatiniz turnuvadan önce gelen programda yazar.</p><h3>Çanta</h3><div data-liste></div>' +
        '<h3>İki maç arasında</h3>' + ol(['Aynı hatayı iki kez yaptıysa düzelt, bir kez olduysa dokunma.', 'Bir seferde tek şeyi değiştir.', 'Değiştirmeden önce eski programı yedekle.', 'Su iç, otur, başka bir takımın masasını gez.']) +
        '<h3>Ödüller</h3><p>Şampiyonluk, robot performansı, robot tasarımı, yenilikçi proje ve öz değerler ödülleri vardır. Yerel turnuvada her öğrenci madalya alır. Şampiyonluk dört bölümdeki sıralamanın toplamıyla bulunur; yalnız maçı kazanmak yetmez. Başarılı takımlar ulusal turnuvaya, oradan uluslararası turnuvalara gider.</p>',
      koc: '<p>Bir gün önce bütün günü masada prova edin: çanta, maç, jüri, yemek. Alana kimlerin girebileceğini turnuvadan önce gelen belgeden okuyun. O gün sizin işiniz robot değil, saat ve morali takip etmektir.</p>',
      liste: ['Robot, bütün aparatlar ve yedek parça kutusu', 'Şarj aleti, yedek kablo, dolu pil', 'Bilgisayar, programların yedeği (ikinci bir yerde de)', 'Proje modeli, afiş ya da sunum', 'Mühendislik defteri, görev tablosu, eski aparatlar', 'İmzalı formların kopyası', 'Takım tişörtü, su, atıştırmalık', 'Görev sırası yazılı bir küçük kâğıt', 'Işık değerlerini ölçme işi birine verildi'],
      soru: [['Birinci maç kötü geçti. Ne yaparsın?', ['Bütün robotu değiştiririm', 'Ne olduğunu yazar, tek şeyi düzeltirim', 'Kalan maçları bırakırım'], 1, 'Üç maçın en iyisi sayılır, daha iki şansın var.'], ['Şampiyonluk nasıl belirlenir?', ['En yüksek maç puanıyla', 'Seyirci oyuyla', 'Dört bölümdeki sıralamayla'], 2, 'Dört bölümün sırası toplanır, en düşük toplam kazanır.']] },

    { kod: 'sonra', grup: 'gun', ad: 'Turnuvadan sonra', dk: 10, ozet: 'Ne öğrendik, seneye ne yapacağız?',
      h: '<p>Sezon kupayla değil, konuşmayla biter. Turnuvadan sonraki ilk buluşmada üç liste yapın.</p>' + ul(['<b>Sürsün:</b> İyi gidenler', '<b>Değişsin:</b> Bizi yoranlar', '<b>Deneyelim:</b> Başka takımlardan gördüklerimiz']) +
        '<h3>Projenizi yaşatın</h3><p>Çözümünüzü okulda, mahallede ya da bir sergide gösterin. Bu yarışmanın asıl amacı budur, jüri de gelecek yıl bunu sorar.</p>' +
        '<h3>Gelecek sezon</h3>' + ul(['Challenge bu hâliyle 2027-28 sezonunda son kez yapılacak.', 'LEGO’nun yeni yarışma programı Ağustos 2027’de başlıyor. Türkiye’de hangisinin nasıl yürüyeceği henüz açıklanmadı, derneğin duyurusunu izle.', 'Kod, algılayıcı, sunum ve takım çalışması hangi düzen gelirse gelsin işinize yarar.']) +
        '<p>Bu yolu bitirdiysen bir sonraki takıma sen anlatabilirsin. En iyi öğrenme yolu öğretmektir.</p>',
      koc: '<p>Programları, fotoğrafları ve tabloları tek klasörde toplayın. Yeni gelen öğrencileri eski öğrencilere eşleştirin; ikinci yıl çok daha hızlı başlar.</p>',
      soru: [['Turnuva bitti. İlk buluşmada ne yaparsınız?', ['Neyin iyi, neyin zor gittiğini konuşuruz', 'Robotu hemen söküp kaldırırız', 'Hiçbir şey'], 0, 'Yazılan dersler gelecek sezonun ilk adımıdır.']] }
  ];
})();

/* 12 buluşma: [ad, robot, proje, bağlı adımlar] */
var TY_PLAN = [
  ['Tanışma', 'Görev modellerini kurmaya başla', 'Konuyu konuş, takım sözleşmesi yaz', ['nedir', 'takim']],
  ['Sürüş', 'Gövdeyi kur, ilk hareket', 'Merak ettiğiniz 10 soruyu yazın', ['robot', 'kod1']],
  ['Aparat', 'Bir görevi elle, sonra aparatla yap', 'Sorunu tek cümleyle yaz', ['aparat', 'kod1']],
  ['Çizgi', 'Renk algılayıcı ve çizgi izleme', 'Üç kaynak oku, not al', ['kod2', 'proje']],
  ['Görev seçimi', 'Puan tablosu, ilk iki çıkış', 'Uzmana sorular, üç çözüm fikri', ['strateji', 'proje']],
  ['Plan', 'Programı önce kâğıtta yaz', 'Bir fikri seç, çiz', ['kural', 'kod3']],
  ['İlk örnek', 'Üçüncü çıkış, aparat değiştirme', 'Maketi yap', ['aparat', 'proje']],
  ['Güvenilirlik', 'Her programı 10 kez dene', 'Maketi birine göster, görüş al', ['kod3', 'proje']],
  ['Düzelt', 'En zayıf programı düzelt', 'Çözümü değiştir', ['kod3', 'deger']],
  ['Anlatım', 'Robot anlatımını yaz', 'Sunumu hazırla', ['tasarim', 'juri']],
  ['Prova', 'Süreyle üç maç', 'Jüri provası, kendini puanla', ['juri', 'strateji']],
  ['Genel prova', 'Turnuva gününü baştan sona oyna', 'Çantayı hazırla', ['gun']]
];
var TY_SOZLUK = [['Aparat', 'Robota takılıp çıkarılan araç: kanca, kol, itici.'], ['Algılayıcı', 'Robotun çevresini ölçen parça. Sensör de denir.'], ['Çıkış', 'Robotun evden bir kez yola çıkması.'], ['Çıkış alanı', 'Evin, robotun başlamak için tamamen içinde durması gereken bölümü.'], ['Danışman', 'Koça yardım eden kişi. En çok iki tane olur.'], ['Denetleyici', 'Robotun beyni olan kutu. Hub da denir.'], ['Döngü', 'Aynı komutları istenen sayıda tekrarlama.'], ['Duyarlı profesyonellik', 'Çok çalışırken rakibine de saygı duymak. Hakem 2 ile 4 arası puanlar.'], ['Ekipman denetimi', 'Maçtan önce robotun ve aparatların alana sığdığına bakılması. 20 puan.'], ['Ev', 'Teknisyenlerin robota dokunabildiği köşe. Solda ve sağda birer tane.'], ['Jeton', 'Robotu evin dışında elle alınca kaybedilen hak. Altı tane var.'], ['Jiroskop', 'Robotun kaç derece döndüğünü ölçen algılayıcı.'], ['Kalibrasyon', 'Algılayıcıya siyahın ve beyazın kaç olduğunu yeniden göstermek.'], ['Koşul', 'Robotun "eğer böyleyse" diye karar vermesi.'], ['Mat', 'Masaya serilen, çizgili ve resimli örtü.'], ['Rubrik', 'Jürinin 1 ile 4 arası puanladığı değerlendirme formu.'], ['Sapma', 'Robotun her denemede biraz farklı gitmesi.'], ['Teknisyen', 'Maçta masanın başında duran takım üyesi.'], ['Tema seti', 'O sezonun matı ve görev modelleri.'], ['Yineleme', 'Dene, ölç, düzelt, yeniden dene.']];
var TY_JURI = [['Hoş geldin, yerleşme', 2], ['Proje sunumu', 5], ['Projeye sorular', 5], ['Robotu anlatma', 5], ['Robota sorular', 5], ['Son paylaşım ve geri bildirim', 8]];
var TY_KART = ['Bu sorunu neden seçtiniz?', 'Hangi fikirden vazgeçtiniz, neden?', 'Kimden görüş aldınız ve ne değişti?', 'Çözümünüz kimin işine yarar?', 'Çözümünüz ne kadara mal olur?', 'Aynı sorunu başka kim çözmeye çalışmış?', 'Bu aparat nasıl çalışıyor, gösterir misin?', 'Robotta en çok neyi değiştirdiniz?', 'Programın bu bölümü ne yapıyor?', 'Hangi algılayıcıyı neden kullandınız?', 'Görevleri neye göre seçtiniz?', 'Robotunuz 10 denemede kaç kez başarıyor?', 'Anlaşamadığınız bir günü anlatın.', 'Yeni gelen birini takıma nasıl kattınız?', 'Bu sezon seni en çok ne şaşırttı?', 'Başka bir takıma nasıl yardım ettiniz?', 'Bir haftanız daha olsa neyi düzeltirdiniz?', 'Takımda herkes ne yaptı?'];
var TY_OZ = [['Proje', ['Sorunumuz açık ve araştırılmış', 'Planımız var, herkes katkı verdi', 'Çözümümüz yenilikçi, modelini gösterebiliyoruz', 'Başkalarına gösterdik, görüşle geliştirdik', 'Kime ne yararı olduğunu anlatabiliyoruz']], ['Robot tasarımı', ['Görev seçimimizin nedeni var', 'Herkes yapımda ya da kodda katkı verdi', 'Aparatları ve kodu açıklayabiliyoruz', 'Denedik, saydık, geliştirdik', 'Ne öğrendiğimizi anlatabiliyoruz']]];
var TY_DEFTER = [['takim', 'Takımın adı', 1], ['sorun', 'Sorunumuz (tek cümle)', 2], ['neden', 'Neden önemli, kimi etkiliyor?', 3], ['kaynak', 'Okuduklarımız ve konuştuklarımız (en az üç)', 4], ['fikir', 'Üç fikrimiz, seçtiğimiz ve nedeni', 4], ['cozum', 'Çözümümüz nasıl çalışıyor?', 4], ['gorus', 'Kime gösterdik, ne dediler?', 3], ['degis', 'Görüşten sonra neyi değiştirdik?', 3], ['etki', 'Kime, ne yararı olacak?', 3]];
if (typeof module !== 'undefined' && module.exports) module.exports = { ADIM: TY_ADIM, GRUP: TY_GRUP, GOREV: TY_GOREV, PLAN: TY_PLAN, TURNUVA: TY_TURNUVA, JURI: TY_JURI, KAYNAK: TY_KAYNAK };
