"""Konu kontrolü içeriği (SQL 25, js/anlama.js).

Her oturum için öğrencinin anlaması gereken 3 alt konu. Öğrenci konu sonunda her alt konu için
"Anladım / Anlamadım" der; anlamadıysa bu dosyadaki ayrıntılı açıklama, örnek ve kontrol sorusu açılır,
yine öğrenemezse daha basit anlatım (k) gelir.

Alanlar:
  b    : alt konu başlığı
  s    : öğrenciye soru ("... anladın mı?")
  a    : ayrıntılı açıklama (çocuk diliyle)
  o    : somut örnek
  k    : daha basit anlatım (benzetme), ikinci turda gösterilir
  d    : kontrol sorusu {q: soru, c: [3 şık], r: doğru şıkkın sırası (0-2), n: neden doğru}
  adim : öğrenci adım adım sayfasında bu konunun geçtiği adım numaraları (yoksa [])

Sıra önemlidir: veritabanı alt konuyu sırasıyla (parca 0, 1, 2) tutar. Bir alt konunun anlamını
değiştirirsen yeni alt konu sona eklenmeli; eskisini yerinde düzeltmek yeterli.
"""

ANLAMA = {
 "robotik-1": [
  {
   "b": "Donanım ve yazılım",
   "s": "Donanım ile yazılımın farkını anladın mı?",
   "a": "Bilgisayar iki ana parçadan oluşur. Elinle dokunabildiğin parçalara donanım denir: ekran, klavye, fare, kasa ve hoparlör gibi. Bilgisayarın içinde çalışan ama elle tutamadığın programlara ise yazılım denir: Windows, Scratch, Paint ve web tarayıcısı gibi. Donanım tek başına bir işe yaramaz, ona ne yapacağını yazılım söyler. Yazılım da çalışmak için donanıma ihtiyaç duyar. Bu derste LearningApps etkinliklerinde parçaları donanım ve yazılım diye eşleştirerek bu farkı pekiştirdin.",
   "o": "Klavyeye dokunabilirsin, o bir donanımdır. Klavyeyle yazı yazdığın Not Defteri ise dokunamadığın bir programdır, yani yazılımdır.",
   "k": "Bilgisayarı bir insan gibi düşün. Donanım vücudu, yazılım ise düşünceleridir. Vücut olmadan düşünce bir iş yapamaz, düşünce olmadan da vücut ne yapacağını bilemez.",
   "d": {
    "q": "Aşağıdakilerden hangisi bir yazılımdır?",
    "c": [
     "Fare",
     "Scratch",
     "Hoparlör"
    ],
    "r": 1,
    "n": "Scratch elle tutulamayan bir programdır, fare ve hoparlör ise dokunabildiğimiz donanımlardır."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "Güvenli açma ve kapatma",
   "s": "Bilgisayarı neden menüden kapattığımızı anladın mı?",
   "a": "Bilgisayarı açarken kasanın güç düğmesine bir kez basarız ve masaüstünün gelmesini sabırla bekleriz. Kapatırken ise güç düğmesine basmayız ya da fişi çekmeyiz. Doğru yol Başlat, sonra Güç, sonra Kapat adımlarını izlemektir. Böylece bilgisayar açık programları düzgünce kapatır ve dosyaları korur. Fişten çekersen kaydetmediğin çalışmalar kaybolabilir, hatta bilgisayar zarar görebilir. Kapatmadan önce açık dosyaların varsa onları kaydetmeyi de unutma. Ekran kapandıktan sonra kasanın ışığının sönmesini beklersin.",
   "o": "Ders sonunda Not Defteri'nde yazın açık kaldıysa önce kaydedersin, sonra Başlat, Güç, Kapat yolunu izleyerek bilgisayarı kapatırsın.",
   "k": "Bir odadan çıkarken ışıkları tek tek kapatıp kapıyı kilitlemek gibidir. Fişi çekmek ise ışıkları açık bırakıp kapıyı çarpıp kaçmaya benzer, içeride bir şeyler kırılabilir.",
   "d": {
    "q": "Bilgisayarı kapatmanın doğru yolu hangisidir?",
    "c": [
     "Fişi prizden çekmek",
     "Güç düğmesine uzun basmak",
     "Başlat, Güç, Kapat adımlarını izlemek"
    ],
    "r": 2,
    "n": "Başlat menüsünden kapatınca bilgisayar programları düzgünce kapatır ve dosyalar zarar görmez."
   },
   "adim": [
    1,
    3
   ]
  },
  {
   "b": "Sağlıklı kullanım",
   "s": "Bilgisayarı sağlıklı kullanmanın yollarını anladın mı?",
   "a": "Bilgisayarı doğru kullanmak sadece tuşlara basmak değildir, kendi sağlığını korumak da bunun bir parçasıdır. Sandalyede sırtın dik, ayakların yere basacak şekilde oturmalısın. Ekrana çok yaklaşmamalı, gözlerinle ekran arasında bir kol boyu kadar mesafe bırakmalısın. Ekran başında çok uzun süre kalmamak da önemlidir, arada gözlerini dinlendirip başka işler yapmalısın. Bu alışkanlıklar göz sağlığını ve vücudunu korur, bilgisayarla geçen zamanı da keyifli yapar.",
   "o": "Derste ekrana eğilmiş oturduğunu fark edersen sırtını sandalyeye yaslar, ekranla arana bir kol boyu mesafe koyarsın.",
   "k": "Bisiklete binerken kask takmak gibidir. Bisiklet sürmek eğlencelidir ama kendini korursan uzun süre eğlenmeye devam edebilirsin.",
   "d": {
    "q": "Ekranla gözlerin arasında ne kadar mesafe olmalıdır?",
    "c": [
     "Yaklaşık bir kol boyu",
     "Burnun ekrana değecek kadar",
     "Hiç fark etmez"
    ],
    "r": 0,
    "n": "Bir kol boyu mesafe gözlerinin yorulmasını önler ve göz sağlığını korur."
   },
   "adim": []
  }
 ],
 "robotik-2": [
  {
   "b": "Farenin sol ve sağ tuşu",
   "s": "Farenin sol ve sağ tuşunun görevini anladın mı?",
   "a": "Farenin iki ana tuşu vardır ve her birinin farklı bir görevi vardır. Sol tuşa bir kez tıklarsan bir şeyi seçersin. Sol tuşa hızlıca iki kez tıklarsan, yani çift tıklarsan, onu açarsın. Sağ tuş ise bir seçenekler menüsü açar. Bu menüden yeni klasör oluşturabilir, bir şeyin adını değiştirebilir ya da özelliklerine bakabilirsin. Masaüstünde boş bir yere sağ tıkladığında Yeni seçeneği içeren menü açılır.",
   "o": "Masaüstündeki klasörüne sol tuşla bir kez tıklarsan seçilir, çift tıklarsan içi açılır, sağ tıklarsan Yeniden Adlandır gibi seçenekler çıkar.",
   "k": "Sol tuş parmağınla bir şeyi göstermek gibidir, çift tık ise o kutunun kapağını açmaktır. Sağ tuş ise birine 'bununla neler yapabilirim?' diye sormaya benzer.",
   "d": {
    "q": "Bir klasörün içini açmak için ne yaparsın?",
    "c": [
     "Sağ tuşa bir kez basarım",
     "Sol tuşa çift tıklarım",
     "Fareyi sallarım"
    ],
    "r": 1,
    "n": "Sol tuşa çift tıklamak bir klasörü ya da programı açar."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "Klasör açma ve düzenleme",
   "s": "Klasör oluşturup adını değiştirmeyi anladın mı?",
   "a": "Klasör, dosyalarını içine koyduğun dijital bir dosya kutusudur. Çalışmalarını kaybetmemek için masaüstünde kendi adınla bir klasör açarsın. Bunun için boş bir yere sağ tıklar, Yeni ve sonra Klasör seçer, adını yazıp Enter'a basarsın. Adını sonradan değiştirmek istersen klasöre sağ tıklayıp Yeniden Adlandır seçebilir ya da klasörü seçip F2 tuşuna basabilirsin. Sağ tık, Özellikler, Özelleştir, Simge Değiştir yoluyla klasörüne farklı bir simge de verebilirsin.",
   "o": "Masaüstünde 'Ali_Calismalar' adında bir klasör açıp içine 'Scratch_Projelerim' ve 'Gorsellerim' adında iki alt klasör oluşturabilirsin.",
   "k": "Klasörler okul çantandaki bölmeler gibidir. Kitapları bir bölmeye, kalemleri başka bir bölmeye koyarsan aradığını hemen bulursun.",
   "d": {
    "q": "Seçili bir klasörün adını değiştirmek için hangi tuşa basabilirsin?",
    "c": [
     "Enter",
     "Shift",
     "F2"
    ],
    "r": 2,
    "n": "F2 tuşu seçili klasörün adını yeniden yazmamızı sağlar."
   },
   "adim": [
    1,
    2,
    4
   ]
  },
  {
   "b": "Temel klavye tuşları",
   "s": "Shift, Enter ve Backspace tuşlarının işini anladın mı?",
   "a": "Klavye bilgisayara harf, sayı ve komut göndermeni sağlayan bir giriş birimidir. Bazı tuşların özel görevleri vardır. Shift tuşuna basılı tutup bir harfe basarsan büyük harf yazarsın. Enter tuşu yeni bir satıra geçer ya da yazdığın şeyi onaylar, örneğin klasör adını yazdıktan sonra Enter'a basarsın. Backspace tuşu ise imlecin solundaki harfi siler. Bu tuşları bilirsen fareye daha az ihtiyaç duyar, daha hızlı çalışırsın.",
   "o": "Klasör adını 'ali' yazdın ama 'Ali' olmasını istiyorsun. Backspace ile siler, Shift'e basılı tutarak A yazar ve Enter ile onaylarsın.",
   "k": "Shift tuşu harfleri büyüten bir sihirli değnek gibidir. Backspace silgi, Enter ise 'tamam, bitti' diyen bir onay düğmesidir.",
   "d": {
    "q": "Büyük harf yazmak için hangi tuşa basılı tutarsın?",
    "c": [
     "Shift",
     "Backspace",
     "Enter"
    ],
    "r": 0,
    "n": "Shift tuşuna basılı tutarken bir harfe basınca o harf büyük yazılır."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-3": [
  {
   "b": "Kısayol tuşu nedir?",
   "s": "Kısayol tuşlarının ne işe yaradığını anladın mı?",
   "a": "Kısayol tuşu, birden fazla tuşa birlikte basarak uzun bir işi bir saniyede yapmanı sağlar. Normalde fareyle menüleri açıp tıklayarak yapacağın işi klavyeden çok daha hızlı yaparsın. Kısayolu kullanırken önce Ctrl gibi bir tuşa basılı tutarsın, sonra harf tuşuna bir kez dokunursun. İki tuşa aynı anda vurmaya çalışmana gerek yoktur. Bu derste Not Defteri'nde ve LearningApps eşleştirme oyununda kısayolları denedin. Kısayolları kullandıkça parmakların onları ezberler ve çok hızlanırsın.",
   "o": "Fareyle sağ tıklayıp Kopyala demek yerine Ctrl'ye basılı tutup C'ye dokunursan aynı işi bir saniyede yapmış olursun.",
   "k": "Kısayol tuşu, okula giderken uzun yol yerine kestirme yoldan gitmek gibidir. Aynı yere varırsın ama çok daha çabuk.",
   "d": {
    "q": "Bir kısayolu doğru kullanmanın yolu hangisidir?",
    "c": [
     "Önce harfe, sonra Ctrl'ye basmak",
     "Ctrl'ye basılı tutup harfe bir kez dokunmak",
     "Tuşlara sırayla hızlıca vurmak"
    ],
    "r": 1,
    "n": "Kısayolda önce Ctrl basılı tutulur, sonra harf tuşuna dokunulur."
   },
   "adim": [
    2,
    3
   ]
  },
  {
   "b": "Kopyala, yapıştır, geri al",
   "s": "Ctrl+C, Ctrl+V ve Ctrl+Z'nin ne yaptığını anladın mı?",
   "a": "En çok kullanacağın kısayollar şunlardır. Ctrl+A her şeyi seçer. Ctrl+C seçtiğin şeyi kopyalar, yani bilgisayarın hafızasına bir kopyasını alır. Ctrl+V bu kopyayı istediğin yere yapıştırır. Ctrl+X ise keser, yani yerinden alıp taşımaya hazırlar. Ctrl+Z en son yaptığın işi geri alır. Yanlışlıkla bir yazıyı ya da bloğu silersen Ctrl+Z seni kurtarır. Not Defteri'nde adını Ctrl+A, Ctrl+C, Ctrl+V ile çoğaltıp Ctrl+Z ile geri alarak bunları denedin.",
   "o": "Not Defteri'ne adını yazıp Ctrl+A ve Ctrl+C yaptın. Sonra Ctrl+V'ye beş kez basınca adın beş kez yazıldı, Ctrl+Z ile de son yapıştırmayı geri aldın.",
   "k": "Ctrl+C bir resmin fotokopisini çekmek gibidir, Ctrl+V o fotokopiyi panoya asmaktır. Ctrl+Z ise zamanı bir adım geri saran sihirli bir düğmedir.",
   "d": {
    "q": "Yanlışlıkla bir yazıyı sildin. Hangi kısayol onu geri getirir?",
    "c": [
     "Ctrl+V",
     "Ctrl+A",
     "Ctrl+Z"
    ],
    "r": 2,
    "n": "Ctrl+Z en son yapılan işi geri alır, böylece silinen yazı geri gelir."
   },
   "adim": [
    2
   ]
  },
  {
   "b": "Kaydetme ve pencere geçişi",
   "s": "Ctrl+S ve Alt+Tab kısayollarını anladın mı?",
   "a": "Çalışırken iki kısayol daha işini çok kolaylaştırır. Ctrl+S yaptığın çalışmayı kaydeder. Elektrik kesilirse ya da program kapanırsa kaydettiğin çalışma kaybolmaz. Bu yüzden ara ara Ctrl+S'ye basmak iyi bir alışkanlıktır. Alt+Tab ise açık pencereler arasında geçiş yapmanı sağlar. Alt tuşuna basılı tutup Tab'a her dokunduğunda bir sonraki pencere seçilir, Alt'ı bırakınca o pencere açılır. Böylece fareye hiç dokunmadan programlar arasında gezinebilirsin.",
   "o": "Hem Not Defteri hem tarayıcı açıkken Alt'a basılı tutup Tab'a dokunarak tarayıcıya geçer, sonra Not Defteri'ne dönüp Ctrl+S ile yazını kaydedersin.",
   "k": "Ctrl+S, oyunda bir bölümü bitirince kayıt noktası almak gibidir. Alt+Tab ise televizyonda kumandayla kanal değiştirmeye benzer.",
   "d": {
    "q": "Açık pencereler arasında geçiş yapmak için hangi kısayolu kullanırsın?",
    "c": [
     "Alt+Tab",
     "Ctrl+S",
     "Ctrl+C"
    ],
    "r": 0,
    "n": "Alt+Tab açık pencereler arasında fare kullanmadan geçiş yapmamızı sağlar."
   },
   "adim": [
    4
   ]
  }
 ],
 "robotik-4": [
  {
   "b": "Dosya uzantıları",
   "s": "Dosya uzantısının ne olduğunu anladın mı?",
   "a": "Her dosyanın adının sonunda bir nokta ve birkaç harf bulunur. Buna dosya uzantısı denir ve dosyanın türünü söyler. Örneğin .jpg ve .png resim dosyasıdır. .sb3 bir Scratch 3.0 proje dosyasıdır. .pdf bir belge, .mp3 ise bir ses dosyasıdır. Bilgisayar uzantıya bakarak dosyayı hangi programla açacağını bilir. Sen de uzantıya bakarak bir dosyanın resim mi, ses mi, proje mi olduğunu hemen anlayabilirsin.",
   "o": "Klasöründe 'roket.png' ve 'oyunum.sb3' adında iki dosya varsa, ilkinin resim, ikincisinin Scratch projesi olduğunu uzantılarından anlarsın.",
   "k": "Dosya uzantısı kavanozun üstündeki etiket gibidir. Etikette 'reçel' yazıyorsa içini açmadan ne olduğunu bilirsin.",
   "d": {
    "q": "'oyunum.sb3' adlı dosya nedir?",
    "c": [
     "Bir ses dosyası",
     "Bir resim dosyası",
     "Bir Scratch projesi"
    ],
    "r": 2,
    "n": ".sb3 uzantısı Scratch 3.0 proje dosyalarına aittir."
   },
   "adim": [
    3,
    4
   ]
  },
  {
   "b": "JPG ve PNG farkı",
   "s": "JPG ile PNG arasındaki farkı anladın mı?",
   "a": "JPG ve PNG ikisi de resim dosyasıdır, ama önemli bir farkları vardır. PNG şeffaf arka planı destekler. Yani resmin sadece karakter kısmı görünür, etrafında beyaz bir kutu olmaz. JPG ise arka planı her zaman doldurur. Scratch'e arka plansız bir kukla eklemek istiyorsan PNG daha kullanışlıdır. Bu yüzden internette görsel ararken aramanın sonuna 'png' yazmak işine yarar. Resim .webp olarak iniyorsa başka, PNG bağlantılı bir görsel seçmelisin.",
   "o": "Tarayıcıda 'uzay roketi png' diye aratıp indirdiğin roketi Scratch'e eklersen, roketin etrafında beyaz kutu olmadan uzay dekorunun üstünde durur.",
   "k": "PNG, cama yapıştırılmış bir çıkartma gibidir, arkasındaki manzara görünür. JPG ise beyaz bir kâğıda basılmış fotoğraf gibidir, arkasını kapatır.",
   "d": {
    "q": "Scratch'e arka plansız bir kukla eklemek için hangi tür daha uygundur?",
    "c": [
     "PNG",
     "JPG",
     "PDF"
    ],
    "r": 0,
    "n": "PNG şeffaf arka planı desteklediği için kuklanın etrafında kutu oluşmaz."
   },
   "adim": [
    1,
    3
   ]
  },
  {
   "b": "İndirme ve arşivleme",
   "s": "İndirdiğin dosyayı nasıl arşivleyeceğini anladın mı?",
   "a": "İnternetten indirdiğin dosyalar önce 'İndirilenler' klasörüne gider. Orada karışık kalırsa sonra bulmak zorlaşır. Bu yüzden onları kendi klasörüne taşıyarak arşivlersin. Arşivlemek, dosyaları düzenli ve bulunabilir şekilde saklamak demektir. Görseli indirirken üzerine sağ tıklayıp 'Resmi farklı kaydet' seçebilir ve doğrudan kendi klasörünü gösterebilirsin. Dosyaya roket.png gibi anlaşılır bir ad ver. Unutma, aynı klasörde birebir aynı isim ve uzantıda iki dosya bulunamaz. Sadece dersle ilgili güvenli görselleri seç.",
   "o": "İndirdiğin üç görseli 'Gorsellerim' klasörüne taşıyıp adlarını roket.png, balik.png ve akvaryum.jpg yaparsan hepsini kolayca bulursun.",
   "k": "Arşivlemek, yeni aldığın oyuncakları yere atmak yerine oyuncak kutusuna yerleştirmek gibidir. Hem odan düzenli olur hem de aradığını hemen bulursun.",
   "d": {
    "q": "Aynı klasöre aynı isim ve uzantıyla ikinci bir dosya kaydedebilir misin?",
    "c": [
     "Evet, istediğim kadar",
     "Hayır, aynı klasörde aynı isim olamaz",
     "Sadece resimlerde olur"
    ],
    "r": 1,
    "n": "Bir klasörde birebir aynı isim ve uzantıda iki dosya bulunamaz, birinin adını değiştirmen gerekir."
   },
   "adim": [
    2,
    4
   ]
  }
 ],
 "robotik-5": [
  {
   "b": "Algoritma nedir?",
   "s": "Algoritmanın ne olduğunu anladın mı?",
   "a": "Algoritma, bir problemi çözmek ya da bir işi bitirmek için izlenen, başı ve sonu belli adımlar dizisidir. Her gün farkında olmadan algoritma kullanırsın: diş fırçalarken, okula giderken ya da yemek tarifi uygularken. Bir algoritmada adımlar açık ve doğru sırada olmalıdır. Bilgisayar tahmin yapamaz, bu yüzden ona her adımı eksiksiz ve sırayla vermelisin. Bir algoritma yazarken '1. Başla' ile başlar, adımları sıralar ve 'Son: Bitir' ile bitirirsin.",
   "o": "Okula hazırlanma algoritması: 1. Başla, 2. Uyan, 3. Yüzünü yıka, 4. Giyin, 5. Kahvaltı yap, 6. Çantanı al, 7. Bitir.",
   "k": "Algoritma bir yemek tarifine benzer. Tarifteki adımları atlarsan ya da karıştırırsan kek kabarmaz, ama sırayla yaparsan lezzetli bir kek çıkar.",
   "d": {
    "q": "Algoritma için hangisi doğrudur?",
    "c": [
     "Adımların sırası önemli değildir",
     "Başı ve sonu belli, sıralı adımlardır",
     "Sadece bilgisayarlarda bulunur"
    ],
    "r": 1,
    "n": "Algoritma başı ve sonu belli, doğru sırada dizilmiş adımlardan oluşur."
   },
   "adim": [
    1
   ]
  },
  {
   "b": "Sıra ve yön",
   "s": "Komutların sırasının ve yönünün neden önemli olduğunu anladın mı?",
   "a": "Bir algoritmada komutların sırası değişirse sonuç da değişir. Ayakkabını giymeden önce çorabını giymezsen ayakkabı ayağını acıtır. Code.org labirentlerinde de karakteri hedefe ulaştırmak için 'İleri git', 'Sola dön' ve 'Sağa dön' bloklarını doğru sırayla dizersin. Dönüş yaparken ekranın değil, karakterin kendi sağına ve soluna göre düşünmelisin. Karakter aşağı bakıyorsa onun sağı senin solun olabilir. Hata yaparsan programı çalıştırıp hangi adımda yanlış gittiğini bulursun.",
   "o": "Karakter sağa bakıyor ve hedef yukarıda. 'Sola dön' dersen karakter yukarı bakar, sonra 'İleri git' ile hedefe ulaşır.",
   "k": "Bir arkadaşına gözleri kapalıyken yol tarif ettiğini düşün. Ona 'sağa dön' derken onun sağını düşünmelisin, kendi sağını değil.",
   "d": {
    "q": "Karakter yanlış yöne dönüyorsa neye göre düşünmelisin?",
    "c": [
     "Ekranın sağına ve soluna göre",
     "Kendi sağıma ve soluma göre",
     "Karakterin kendi sağına ve soluna göre"
    ],
    "r": 2,
    "n": "Dönüş komutları karakterin baktığı yöne göre çalışır, bu yüzden onun sağına ve soluna göre düşünmeliyiz."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "Farklı yollar, en kısa yol",
   "s": "Aynı işin farklı ve daha kısa yolla yapılabileceğini anladın mı?",
   "a": "Bir hedefe ulaşmak için birden fazla doğru algoritma olabilir. Evine giderken farklı sokaklardan geçebildiğin gibi, labirentte de karakteri hedefe farklı yollardan götürebilirsin. Yazılımcılar bu yollar arasından en sade ve kısa olanı arar. Az blokla aynı işi yapmak kodu hem hızlandırır hem de okunmasını kolaylaştırır. Aynı hareket üç dört kez arka arkaya tekrarlanıyorsa onu tekrar bloğunun içine koyarak tek seferde yazabilirsin. Buna döngü denir.",
   "o": "Dört kez 'İleri git' bloğu yazmak yerine '4 kez tekrarla' bloğunun içine tek bir 'İleri git' koyarsan karakter aynı yolu daha az blokla gider.",
   "k": "Merdiveni tek tek basamak sayarak anlatmak yerine 'on basamak çık' demek gibidir. Söylediğin şey kısalır ama sonuç aynı kalır.",
   "d": {
    "q": "Aynı hareket arka arkaya dört kez tekrarlanıyorsa ne yapmak daha iyidir?",
    "c": [
     "Tekrar bloğu kullanmak",
     "Dört blok daha eklemek",
     "Hareketi silmek"
    ],
    "r": 0,
    "n": "Tekrar bloğu aynı işi daha az blokla yapar ve kodu kısaltır."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-6": [
  {
   "b": "Scratch arayüzü",
   "s": "Scratch ekranındaki bölümleri anladın mı?",
   "a": "Scratch 3.0 ekranı birkaç bölümden oluşur. Solda renkli blok kategorileri vardır, her rengin bir görevi vardır. Ortada blokları sürükleyip birleştirdiğin kod alanı bulunur. Sağ üstte projenin oynadığı sahne vardır. Sağ altta ise kukla ve dekor panelleri yer alır. Kukla, kod verdiğin karakterdir, örneğin Kedi, Ayı ya da Güvercin. Dekor ise sahnenin arka plan resmidir, bu derste 'bedroom2' yatak odası dekorunu kullandın.",
   "o": "Sağ alttaki dekor panelinden 'bedroom2' dekorunu seçtin, kukla panelinden de Bear ve Dove kuklalarını ekledin. Sonra kodlarını ortadaki kod alanına yazdın.",
   "k": "Scratch bir kukla tiyatrosu gibidir. Sahne tiyatronun sahnesi, dekor arkadaki perde, kuklalar oyuncular, bloklar ise oyunculara verilen talimatlardır.",
   "d": {
    "q": "Scratch'te kod verdiğimiz karakterlere ne denir?",
    "c": [
     "Dekor",
     "Kukla",
     "Sahne"
    ],
    "r": 1,
    "n": "Kukla, Scratch'te kod yazıp hareket ettirdiğimiz karakterdir."
   },
   "adim": [
    2,
    5
   ]
  },
  {
   "b": "Yeşil bayrak ve döngü",
   "s": "Yeşil bayrak ve sürekli tekrarla bloğunun görevini anladın mı?",
   "a": "Scratch'te bir kodun çalışması için onu başlatan bir olay gerekir. Sarı Olaylar kategorisindeki 'yeşil bayrak tıklandığında' bloğu bu işi yapar. Bu şapka bloğunu en üste koyarsın, yeşil bayrağa basınca altındaki bloklar çalışır. Bu bloğu unutursan kuklan hiç hareket etmez. 'Sürekli tekrarla' bloğu ise içine koyduğun blokları kırmızı durdur düğmesine basana kadar tekrar tekrar çalıştırır. Kedinin durmadan yürümesi bu döngü sayesindedir.",
   "o": "Kedinin kodunda 'yeşil bayrak tıklandığında' en üstte, altında 'sürekli tekrarla' ve onun içinde '10 adım git' var. Bayrağa basınca kedi durmadan yürür.",
   "k": "Yeşil bayrak bir yarışta başlama düdüğü gibidir, düdük çalmadan kimse koşmaz. Sürekli tekrarla ise koşucuya 'ben dur diyene kadar koş' demektir.",
   "d": {
    "q": "Kuklan hiç hareket etmiyorsa neyi unutmuş olabilirsin?",
    "c": [
     "Dekor eklemeyi",
     "Kuklanın adını değiştirmeyi",
     "'Yeşil bayrak tıklandığında' bloğunu"
    ],
    "r": 2,
    "n": "Bu şapka bloğu olmadan altındaki kodları başlatan bir olay olmaz."
   },
   "adim": [
    3,
    5
   ]
  },
  {
   "b": "Kostümle canlandırma",
   "s": "Kostüm değiştirerek kuklayı nasıl canlandırdığımızı anladın mı?",
   "a": "Bir kuklanın birden fazla kostümü, yani farklı duruş resimleri olabilir. Mor Görünüm kategorisindeki 'sonraki kostüm' bloğu kuklanın bir sonraki resmine geçer. Bu bloğu 'bekle' bloğuyla birlikte döngüye koyarsan resimler hızla değişir ve kukla canlıymış gibi görünür. Kedi yürürken bacakları, güvercin uçarken kanatları böyle hareket eder. Ayının bekleme süresi 1 saniye olduğu için daha ağır hareket eder. Ayrıca bir kuklaya iki ayrı betik yazarsan ikisi aynı anda çalışır, kedi hem yürür hem miyavlar.",
   "o": "Güvercinin kodunda 'sonraki kostüm' ve '10 adım git' birlikte döngüde. Kanat yukarı ve kanat aşağı kostümleri değiştikçe güvercin kanat çırparak uçuyormuş gibi görünür.",
   "k": "Bir defterin köşesine her sayfada biraz farklı bir çöp adam çizip sayfaları hızlıca çevirdiğini düşün. Çöp adam yürüyormuş gibi görünür, kostüm değiştirmek de tam olarak budur.",
   "d": {
    "q": "Kuklanın yürüyormuş gibi görünmesini hangi blok sağlar?",
    "c": [
     "Sonraki kostüm",
     "Kenara geldiyse sektir",
     "Dönüş stilini sol-sağ yap"
    ],
    "r": 0,
    "n": "'Sonraki kostüm' kuklanın resimlerini sırayla değiştirerek hareket görüntüsü oluşturur."
   },
   "adim": [
    5,
    7,
    9
   ]
  }
 ],
 "robotik-7": [
  {
   "b": "Döngünün içi ve dışı",
   "s": "Hangi bloğun döngünün içine, hangisinin üstüne konduğunu anladın mı?",
   "a": "'Sürekli tekrarla' döngüsüne koyduğun bloklar durdur düğmesine basana kadar aralıksız çalışır. Bu yüzden blokların yerini doğru seçmelisin. Sadece bir kez yapılacak işler döngünün üstüne konur: göster, boyutu yüzde 50 yap, dönüş stilini ayarla ve yönüne yönel gibi. Sürekli yapılacak işler döngünün içine konur: 10 adım git, sonraki kostüm, bekle ve kenara geldiyse sektir gibi. Başlangıç konumunu döngünün içine koyarsan kukla sürekli aynı yere döner ve yerinde titrer.",
   "o": "Balığın kodunda 'göster' ve '104 yönüne yönel' döngünün üstünde, '10 adım git' ve 'kenara geldiyse sektir' ise döngünün içinde. Böylece balık bir kez hazırlanır, sonra durmadan yüzer.",
   "k": "Okula gitmeden önce çantanı bir kez hazırlarsın, bu döngünün üstüdür. Yolda ise adım atmayı sürekli tekrarlarsın, bu da döngünün içidir.",
   "d": {
    "q": "Balık yerinde titriyorsa ne yanlış olabilir?",
    "c": [
     "Dekor seçilmemiştir",
     "'Konumuna git' bloğu döngünün içine konmuştur",
     "Balığın kostümü yoktur"
    ],
    "r": 1,
    "n": "'Konumuna git' döngünün içinde olursa balık her seferinde başa döner ve yerinde titrer."
   },
   "adim": [
    5
   ]
  },
  {
   "b": "Sekme, yön ve dönüş stili",
   "s": "Kenardan sekme, yön ve dönüş stilini anladın mı?",
   "a": "'Kenara geldiyse sektir' bloğu kukla sahnenin kenarına değince onu geri döndürür, böylece kukla sahneden çıkıp kaybolmaz. Kukla dönünce baş aşağı olmasın diye 'dönüş stilini sol-sağ yap' bloğunu kullanırsın. Böylece kukla sadece sola ve sağa döner. Yön de çok önemlidir. 90 derece tam sağa bakmaktır, balığa 104 derece verince hafif çapraz gider ve tüm akvaryumu gezer. Köpekbalığına 118 derece verince farklı bir rotadan yüzer ve balıklarla karşılaşır.",
   "o": "Kurbağaya tam 90 derece verdin ve y değerini -143 yaptın. Böylece kurbağa yüzmeden, sadece kum zeminde sağa sola zıplar.",
   "k": "Kenardan sekmek, bilardo topunun masanın kenarına çarpıp geri gelmesine benzer. Dönüş stili ise topu değil yüzü olan bir balığı düşünmektir, balık geri dönerken takla atmamalıdır.",
   "d": {
    "q": "Kukla kenardan dönünce baş aşağı olmasın diye hangi bloğu kullanırız?",
    "c": [
     "Sonraki kostüm",
     "Gizle",
     "Dönüş stilini sol-sağ yap"
    ],
    "r": 2,
    "n": "Bu blok kuklanın sadece sola ve sağa dönmesini sağlar, ters dönmesini engeller."
   },
   "adim": [
    5,
    6,
    7
   ]
  },
  {
   "b": "İlk karar: eğer ise",
   "s": "'Eğer ... ise' bloğuyla kuklanın nasıl karar verdiğini anladın mı?",
   "a": "Bu derste ilk kez bir karar yapısı kullandın. 'Eğer ... ise' bloğu bir koşulu kontrol eder. Koşul doğruysa içindeki bloklar çalışır, yanlışsa hiçbir şey olmaz. Balığın kodunda 'eğer Shark değiyor mu ise gizle' yazdın. Balık köpekbalığına değerse gizlenir, değmezse yüzmeye devam eder. Bu kontrol döngünün içinde olduğu için sürekli yapılır. Yeşil bayrağa tekrar basınca gizlenen balıkların geri gelmesi için en üste 'göster' bloğunu koydun. Köpekbalığının adı da blokta yazan 'Shark' ile aynı olmalıdır.",
   "o": "Bir balık köpekbalığına değdi ve kayboldu. Yeşil bayrağa yeniden basınca en üstteki 'göster' bloğu çalıştı ve balık akvaryuma geri döndü.",
   "k": "'Eğer ise' bir kapı görevlisi gibidir. 'Yağmur yağıyorsa şemsiye aç' der, yağmur yoksa şemsiye kapalı kalır.",
   "d": {
    "q": "Balığın kodunda 'göster' bloğu neden en üstte durur?",
    "c": [
     "Gizlenen balıklar yeniden başlatınca geri gelsin diye",
     "Balık daha hızlı yüzsün diye",
     "Köpekbalığı görünmez olsun diye"
    ],
    "r": 0,
    "n": "Yeşil bayrağa basınca önce 'göster' çalışır, böylece önceki oyunda gizlenen balıklar geri gelir."
   },
   "adim": [
    5,
    6
   ]
  }
 ],
 "robotik-8": [
  {
   "b": "X ve Y ile hareket",
   "s": "Ok tuşlarıyla x ve y'nin nasıl değiştiğini anladın mı?",
   "a": "Scratch sahnesinde her noktanın bir adresi vardır. Yatay konuma x, dikey konuma y denir. Sağa gidince x büyür, sola gidince küçülür. Yukarı gidince y büyür, aşağı gidince küçülür. Labirent oyununda sağ ok tuşu 'x konumunu 5 değiştir', sol ok tuşu 'x konumunu -5 değiştir' bloğunu çalıştırır. Yukarı ok y'yi 5 artırır, aşağı ok 5 azaltır. Futbol topu başlangıçta x: 201, y: -152 noktasındaki kapıdan yola çıkar.",
   "o": "Top x: 201, y: -152 noktasında. Yukarı oka bir kez basınca y 5 artar ve top y: -147 noktasına çıkar.",
   "k": "X ve y, sinema salonundaki koltuk numaraları gibidir. X hangi sütunda, y hangi sırada oturduğunu söyler. İkisini bilirsen yerini hemen bulursun.",
   "d": {
    "q": "Topu sola götürmek için hangi değişiklik yapılır?",
    "c": [
     "y konumunu 5 değiştir",
     "x konumunu -5 değiştir",
     "x konumunu 5 değiştir"
    ],
    "r": 1,
    "n": "Sola gitmek yatay konumu küçültür, bu yüzden x'e -5 eklenir."
   },
   "adim": [
    5
   ]
  },
  {
   "b": "Koşul ve algılama",
   "s": "Oyunun tuşları ve duvarı nasıl algıladığını anladın mı?",
   "a": "Oyunlarda karakter sürekli bazı soruları kontrol eder: 'Yukarı ok tuşuna basıldı mı?', 'Siyah renge değiyor mu?' gibi. Bu sorular mavi Algılama bloklarıdır ve 'eğer ... ise' bloğunun içine konur. Cevap evetse içindeki komut çalışır. Bu kontroller 'sürekli tekrarla' içinde olduğu için oyun boyunca hiç durmaz. Renk algılarken renk kutusuna tıklayıp damlalık simgesiyle sahnedeki siyah duvarı ve kırmızı çıkış çizgisini birebir seçersin. Top duvarın içinden geçiyorsa rengi damlalıkla yeniden seçmelisin.",
   "o": "Top siyah duvara değdi. 'Eğer siyah renge değiyor mu ise' koşulu evet oldu, oyun kaybetme dekoruna geçti ve her şey durdu.",
   "k": "Algılama blokları oyunun gözleri ve kulakları gibidir. 'Eğer ise' ise gördüğüne göre karar veren beyindir.",
   "d": {
    "q": "Top duvarın içinden geçiyorsa ne yapmalısın?",
    "c": [
     "Topun boyutunu büyütmek",
     "Dekoru silmek",
     "Duvar rengini damlalıkla yeniden seçmek"
    ],
    "r": 2,
    "n": "Renk birebir seçilmezse algılama çalışmaz, damlalıkla doğru rengi seçince top duvara değdiğini anlar."
   },
   "adim": [
    5
   ]
  },
  {
   "b": "Kazanma, kaybetme, yeniden başlama",
   "s": "Oyunun nasıl bittiğini ve baştan başladığını anladın mı?",
   "a": "Bu oyunda üç dekor var: 'oyun', 'kazanma' ve 'kaybetme'. Top kırmızı çıkış çizgisine değerse 'kazanma' dekoruna, siyah duvara ya da bir şövalyeye değerse 'kaybetme' dekoruna geçilir. Ardından 'durdur tümü' bloğu bütün kodları durdurur. Yeşil bayrağa tekrar basınca oyun bitiş ekranında takılı kalmasın diye en üste '(oyun) dekoruna geç' ve 'x: 201 y: -152 konumuna git' bloklarını koyarsın. Dekor adlarını harfi harfine aynı yazmalısın, çünkü bloklar bu isimleri arar.",
   "o": "Bir şövalyeye çarptın ve 'GAME OVER' ekranı geldi. Yeşil bayrağa basınca 'oyun' dekoru geri geldi ve top başlangıç kapısına döndü.",
   "k": "Bu, masa oyununda biri kazanınca oyunu bitirip piyonları yeniden başlangıç karesine dizmek gibidir. Böylece yeni oyun temiz bir şekilde başlar.",
   "d": {
    "q": "Yeşil bayrağa tekrar basınca top neden başlangıç kapısına döner?",
    "c": [
     "En üstte 'konumuna git' bloğu olduğu için",
     "Şövalyeler topu ittiği için",
     "Dekor adı yanlış yazıldığı için"
    ],
    "r": 0,
    "n": "Kodun başındaki 'x: 201 y: -152 konumuna git' bloğu topu her oyunda başlangıç noktasına koyar."
   },
   "adim": [
    2,
    5
   ]
  }
 ],
 "robotik-9": [
  {
   "b": "Değişken nedir?",
   "s": "Değişkenin ne olduğunu ve puanı nasıl tuttuğunu anladın mı?",
   "a": "Değişken, bilgisayarın hafızasında üzerinde etiket olan bir sayı kutusudur. Oyun boyunca değişen bir sayıyı, örneğin puanı, bu kutuda saklarsın. Turuncu Değişkenler kategorisinden 'Bir Değişken Oluştur' seçip 'Tüm kuklalar için' diyerek 'puan' değişkenini açtın. Oyun başlarken '(puan) değişkenini 0 yap' bloğuyla kutuyu sıfırlarsın, yoksa eski oyunun puanı kalır. Top rakete her değdiğinde puanı 1 artırırsın. Puan 10 olunca oyunu kazanırsın. Değişkenin değerini sahnenin köşesinde canlı olarak da görebilirsin.",
   "o": "Oyun başladı, puan 0. Top rakete üç kez değdi ve kutudaki sayı 0, 1, 2, 3 diye arttı.",
   "k": "Değişken, maçta skor tabelası gibidir. Tabelanın adı 'puan'dır, her gol atıldığında üstündeki sayı bir artar, yeni maçta ise sıfırlanır.",
   "d": {
    "q": "Oyun başlarken puanı neden 0 yaparız?",
    "c": [
     "Top daha hızlı gitsin diye",
     "Eski oyunun puanı kalmasın diye",
     "Raket görünmez olsun diye"
    ],
    "r": 1,
    "n": "Puanı sıfırlamazsak yeni oyun önceki oyunun puanıyla başlar."
   },
   "adim": [
    4,
    7
   ]
  },
  {
   "b": "Sürpriz sekme açısı",
   "s": "Topun neden her seferinde farklı açıyla sektiğini anladın mı?",
   "a": "Top rakete çarptığında hep aynı açıyla dönerse oyun kolay ve sıkıcı olur. Bunu önlemek için sürpriz bir açı gerekir. Slaytta yeşil Operatörler kategorisindeki 'rastgele sayı seç (160 ile 200)' bloğunu gördün, bu blok her seferinde farklı bir sayı verir. Bu projede ise tavanda gizlice sağa sola gezen Arrow1 kuklasını kullandın. 'Gizle' bloğu sayesinde oyuncu oku görmez. Top rakete değince '(Arrow1) yönüne yönel' bloğuyla oka doğru döner. Ok sürekli yer değiştirdiği için top her seferinde başka bir açıyla yukarı fırlar.",
   "o": "Birinci vuruşta Arrow1 sol taraftaydı ve top sola doğru fırladı. İkinci vuruşta ok sağa kaymıştı, bu sefer top sağa doğru gitti.",
   "k": "Gözleri kapalı bir arkadaşının odada dolaşan bir zil sesine doğru top attığını düşün. Zil her seferinde başka yerde olduğu için top da her seferinde başka yöne gider.",
   "d": {
    "q": "Arrow1 kuklası neden gizlenir?",
    "c": [
     "Oyuncu görmesin ama Scratch konumunu takip etsin diye",
     "Puan artmasın diye",
     "Top duvardan geçsin diye"
    ],
    "r": 0,
    "n": "Gizli kukla ekranda görünmez ama yeri değişmeye devam eder, top da ona doğru yönelir."
   },
   "adim": [
    5,
    7
   ]
  },
  {
   "b": "Raket ve oyunun sonu",
   "s": "Raketin hareketini ve oyunun nasıl bittiğini anladın mı?",
   "a": "Raket sadece sağa ve sola kaymalıdır, bu yüzden yalnızca x konumunu değiştirirsin. Sağ ok tuşu x'i 10 artırır, sol ok tuşu 10 azaltır. Oyun başlarken raket 'x: 0 y: -152 konumuna git' bloğuyla ortaya ve toprağın hemen üstüne yerleşir. Top alttaki kahverengi toprağa değerse 'kaybet' dekoruna geçilir ve oyun durur. Bu rengi damlalıkla zeminden seçersin. Puan 10 olursa 'kazan' dekoruna geçersin. Puan artınca 0.1 saniye beklemek, tek sekmede birden fazla puan yazılmasını önler.",
   "o": "Topu kaçırdın ve kahverengi toprağa değdi. Oyun 'KAYBETTİN!' yazan 'kaybet' dekoruna geçti ve durdu.",
   "k": "Raket, kalecinin sadece kale çizgisi boyunca sağa sola koşması gibidir. Top yere düşerse gol olur ve oyunu kaybedersin.",
   "d": {
    "q": "Raket neden sadece x konumunu değiştirir?",
    "c": [
     "Raket yukarı zıplasın diye",
     "Puan hızlı artsın diye",
     "Raket yalnızca sağa ve sola kaysın diye"
    ],
    "r": 2,
    "n": "X yatay konumdur, sadece x'i değiştirince raket yukarı aşağı oynamadan yatay kayar."
   },
   "adim": [
    6,
    7
   ]
  }
 ],
 "robotik-10": [
  {
   "b": "Geri sayım sayacı",
   "s": "Kalan Süre değişkeninin nasıl geriye saydığını anladın mı?",
   "a": "Geçen hafta puanı 1 artırmayı öğrendin, bu hafta bir değişkeni geriye saymayı öğrendin. 'Kalan Süre' adında bir değişken açıp başlangıç değerini 15 yaptın. Sonra '1 saniye bekle' ve '(Kalan Süre) değişkenini -1 kadar değiştir' bloklarını tekrar ettirdin. Eksi bir eklemek sayıyı 1 azaltır: 15, 14, 13 diye sıfıra iner. 'Eğer Kalan Süre = 0 ise' koşulu süre bitince 'kaybet' dekoruna geçip her şeyi durdurur. Süre eksiye iniyorsa sayacın durduğu yeri kontrol etmelisin.",
   "o": "Oyun başladı, Kalan Süre 15. Beş saniye sonra ekranda 10 yazıyor. Sıfıra inince 'SÜRE BİTTİ' ekranı geliyor.",
   "k": "Bu sayaç bir mum gibidir. Her saniye biraz erir ve kısalır, tamamen bitince oyun da biter.",
   "d": {
    "q": "Kalan Süre değişkenini her saniye 1 azaltmak için ne eklenir?",
    "c": [
     "-1",
     "+1",
     "0"
    ],
    "r": 0,
    "n": "Değişkene -1 eklemek onu her seferinde 1 küçültür, böylece geriye sayar."
   },
   "adim": [
    4,
    6
   ]
  },
  {
   "b": "İki görev aynı anda",
   "s": "Sayacın neden ayrı bir yeşil bayrak altında olduğunu anladın mı?",
   "a": "Topun hareket kodu ile süre sayacı iki ayrı yeşil bayrak bloğunun altına yazılır. Yeşil bayrağa basınca ikisi aynı anda, yani paralel çalışır. Neden ayrı yazarız? Sayaçta '1 saniye bekle' bloğu var. Bu bloğu hareket döngüsünün içine koysaydın top her saniye donup kalırdı, ok tuşlarına basınca da 1 saniye geç tepki verirdi. İki ayrı betik olunca top rahatça hareket eder, sayaç da kendi işini arka planda yapar.",
   "o": "Ok tuşlarıyla topu labirentte rahatça gezdiriyorsun, bu sırada ekrandaki Kalan Süre de hiç takılmadan 15'ten geriye sayıyor.",
   "k": "Bir lokantada aşçı yemek pişirirken garson masalara servis yapar. İkisi aynı anda çalışır, aşçı servis için ocağı bırakmak zorunda kalmaz.",
   "d": {
    "q": "Sayacı hareket döngüsünün içine koysaydık ne olurdu?",
    "c": [
     "Süre daha hızlı biterdi",
     "Top her saniye donup geç tepki verirdi",
     "Müzik çalmazdı"
    ],
    "r": 1,
    "n": "'1 saniye bekle' hareket döngüsünü de bekletir, bu yüzden top her saniye durur."
   },
   "adim": [
    5,
    6
   ]
  },
  {
   "b": "Sahne kodu ve fon müziği",
   "s": "Müziği neden Sahne'ye yazdığımızı anladın mı?",
   "a": "Bu derste ilk kez Sahne'ye, yani dekora kod yazdın. Arka plan müziği tek bir kuklaya değil bütün oyuna aittir. Bu yüzden müziği Sahne'ye koyarsın, kuklalardan birini silsen bile müzik çalmaya devam eder. Sahne'ye tıklayıp Sesler sekmesinden 'Dance Magic' gibi bir müzik eklersin. Döngünün içinde 'sesini bitene kadar çal' bloğunu kullanırsın. 'Sesini başlat' kullanırsan şarkı sürekli baştan başlar ve cızırdar, 'bitene kadar çal' ise şarkı bitince yeniden başlatır.",
   "o": "Sahne'ye 'yeşil bayrak tıklandığında', 'sürekli tekrarla' ve içine 'Dance Magic sesini bitene kadar çal' yazdın. Oyun boyunca müzik düzgünce çalıyor.",
   "k": "Fon müziği bir düğün salonundaki müzik gibidir. Müzik tek bir misafire değil bütün salona aittir, bir misafir çıksa bile çalmaya devam eder.",
   "d": {
    "q": "Fon müziği döngüde cızırdamasın diye hangi blok kullanılır?",
    "c": [
     "Sesini başlat",
     "Tüm sesleri durdur",
     "Sesini bitene kadar çal"
    ],
    "r": 2,
    "n": "'Bitene kadar çal' şarkının sonuna kadar bekler, sonra yeniden başlatır, böylece cızırtı olmaz."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-11": [
  {
   "b": "Yerçekimi etkisi",
   "s": "Elmanın nasıl aşağı düştüğünü anladın mı?",
   "a": "Scratch'te gerçek bir yerçekimi yoktur, onu kodla taklit ederiz. Y değeri dikey konumdur, y küçüldükçe kukla aşağı iner. Elmanın kodunda döngünün içine 'y konumunu -5 değiştir' koyarsın. Böylece elma her seferinde biraz daha aşağı iner ve düşüyormuş gibi görünür. Apple elması -5 ile hızlı düşer. Apple2'yi kopyasını çıkart ile oluşturup -3 yaptın, o daha yavaş düşer. Sayı ne kadar büyük eksi olursa elma o kadar hızlı düşer.",
   "o": "Apple her adımda 5 birim, Apple2 ise 3 birim aşağı iniyor. Bu yüzden Apple kâseye Apple2'den önce ulaşıyor.",
   "k": "Bir merdivenden her seferinde bir basamak inmek gibidir. Bir seferde iki basamak inersen yere daha çabuk varırsın, -5 de -3'ten daha büyük adımdır.",
   "d": {
    "q": "Elmayı daha hızlı düşürmek için hangisini seçersin?",
    "c": [
     "y konumunu -3 değiştir",
     "y konumunu -5 değiştir",
     "y konumunu 5 değiştir"
    ],
    "r": 1,
    "n": "-5, -3'ten daha büyük bir iniş adımıdır, bu yüzden elma daha hızlı düşer."
   },
   "adim": [
    7
   ]
  },
  {
   "b": "Rastgele doğma",
   "s": "Elmanın her seferinde farklı yerden doğduğunu anladın mı?",
   "a": "Elmalar hep aynı yerden düşseydi oyun çok kolay olurdu. Bu yüzden elma her seferinde ekranın en tepesinden, y: 180'den, ama farklı bir yatay noktadan doğar. Bunun için x değerine '-200 ile 200 arası rastgele sayı' verirsin. Elma kâseye değince hemen tekrar y: 180'e ve yeni bir rastgele x noktasına ışınlanır. Böylece yeni bir elma gibi yeniden düşer. Elma kâsede beklerse tek elmadan çok sayıda puan sayılır, ışınlama bunu da önler.",
   "o": "Elma önce x: -120 noktasından düştü, kâseye girdi ve hemen tepeye ışınlandı. Bu sefer x: 85 noktasından düşmeye başladı.",
   "k": "Gözlerin kapalıyken bir torbadan rastgele bilye çekmek gibidir. Hangi bilyenin geleceğini bilemezsin, elmanın nereden düşeceğini de oyuncu bilemez.",
   "d": {
    "q": "Elma kâseye değince neden hemen y: 180'e ışınlanır?",
    "c": [
     "Kâse büyüsün diye",
     "Süre dursun diye",
     "Yeni elma gibi tekrar düşsün ve fazla puan saymasın diye"
    ],
    "r": 2,
    "n": "Işınlanan elma yeniden düşer ve kâsede bekleyip aynı elmadan çok puan yazmaz."
   },
   "adim": [
    7
   ]
  },
  {
   "b": "Puan ve süre Sahne'de",
   "s": "PUAN ve SÜRE değişkenlerinin oyunu nasıl yönettiğini anladın mı?",
   "a": "Bu oyunda iki değişken var: PUAN ve SÜRE. İkisini de 'Tüm kuklalar için' oluşturursun. Başlangıç ve sayaç kodlarını bu sefer Sahne'ye yazarsın, çünkü bu kurallar bütün oyuna aittir. Yeşil bayrağa basınca PUAN 0, SÜRE 30 yapılır. Ayrı bir betikte her 1 saniyede SÜRE 1 azalır. Kâseye giren her elma PUAN'ı 1 artırır. PUAN 20 olunca 'kazan' dekoruna geçersin. SÜRE 0'a inince 'kaybet' dekoruna geçilir ve tüm kuklalar durur.",
   "o": "25 saniye kala PUAN 12. Hızlı davranıp süre bitmeden 20 elma toplarsan 'KAZANDINIZ' ekranı gelir.",
   "k": "Sahne, bir maçın hakemi gibidir. Skoru ve süreyi o tutar, süre bitince düdüğü çalar. Oyuncular, yani kuklalar, sadece oynar.",
   "d": {
    "q": "Bu oyunda kazanmak için PUAN kaç olmalıdır?",
    "c": [
     "20",
     "10",
     "30"
    ],
    "r": 0,
    "n": "Oyunun kuralına göre süre bitmeden PUAN 20'ye ulaşınca 'kazan' dekoruna geçilir."
   },
   "adim": [
    3,
    4,
    5
   ]
  }
 ],
 "robotik-12": [
  {
   "b": "Kalan Can değişkeni",
   "s": "Kalan Can değişkeninin ne işe yaradığını anladın mı?",
   "a": "Değişken, içinde bir sayı saklayan küçük bir kutudur. Bu oyunda 'Kalan Can' adında bir kutu açtık ve oyun başlarken içine 3 koyduk. Yere düşen her elma ve yakalanan Tuzak Kalp bu sayıyı 1 azaltır. Kırmızı Kalp yakalanınca ise 1 artar. Böylece oyuncu ilk hatada kaybetmez, 3 hakkı olur. Başlangıç değerini, yani Can'ı 3 yapan bloğu, Sahne'de 'sürekli tekrarla' döngüsünün üstüne koyarız. Döngünün içine koyarsan Can her an yeniden 3 olur ve oyun bozulur.",
   "o": "Oyun başladı, Kalan Can 3. Bir elma yere düştü, Can 2 oldu. Sonra Kırmızı Kalbi yakaladın, Can yeniden 3 oldu.",
   "k": "Kalan Can, cebindeki 3 bilye gibidir. Her hatada bir bilye verirsin, ödül alınca bir bilye kazanırsın. Bilyen kalmayınca oyun biter.",
   "d": {
    "q": "Bir elma kâseye girmeden yere düşerse Kalan Can ne olur?",
    "c": [
     "1 artar",
     "1 azalır",
     "Hiç değişmez"
    ],
    "r": 1,
    "n": "Yere düşen her elma ceza sayılır ve Kalan Can'ı 1 azaltır."
   },
   "adim": [
    3,
    5,
    7
   ]
  },
  {
   "b": "Can < 1 bitiş kuralı",
   "s": "Oyunun ne zaman ve neden bittiğini anladın mı?",
   "a": "Her oyunun bir bitiş kuralı olmalıdır. Bu oyunda Kalan Can 1'den küçük olunca 'kaybet' dekoruna geçeriz. Neden 'Can = 0' değil de 'Can < 1' yazdık? Çünkü bazen aynı anda iki elma yere düşer ve Can 1'den bir anda eksi 1'e iner. O zaman Can hiç 0 olmaz ve 'Can = 0' kontrolü oyunu bitiremez. 'Can < 1' ise 0'ı da eksi sayıları da yakalar. Ayrıca Kalan Süre 0 olunca da oyun biter, Puan 50 olunca kazanırsın.",
   "o": "Can 1 iken iki elma aynı anda düştü ve Can eksi 1 oldu. 'Can < 1' kontrolü bunu yakaladı ve 'kaybet' ekranı açıldı.",
   "k": "Bir kapı düşün: 'Sadece 0 numaralı kişi geçemez' dersen eksi 1 numaralı kişi kaçar. 'Bir sayıdan küçük olan herkes dursun' dersen kimse kaçamaz.",
   "d": {
    "q": "Hangi kontrol, Can birden eksi 1 olsa bile oyunu kesin bitirir?",
    "c": [
     "Kalan Can = 0",
     "Kalan Can > 3",
     "Kalan Can < 1"
    ],
    "r": 2,
    "n": "Eksi 1 de 0 da 1'den küçüktür, bu yüzden 'Kalan Can < 1' ikisini de yakalar."
   },
   "adim": [
    7
   ]
  },
  {
   "b": "Ödül ve tuzak nesneler",
   "s": "Kırmızı Kalp ile Tuzak Kalbin farkını anladın mı?",
   "a": "Oyunu heyecanlı yapmak için iki özel nesne ekledik. Kırmızı Kalp (Heart) bir ödüldür, kâseyle yakalarsan Kalan Can 1 artar. Mor Tuzak Kalp (Heart2) bir tuzaktır, kâseyle yakalarsan Kalan Can 1 azalır. Bu yüzden Tuzak Kalbi yakalamamalı, yere düşmesine izin vermelisin. Kalpler yere değince Can değişmez, çünkü ceza sadece elmaları kaçırınca gelir. 'gizle' ve 'bekle' blokları sayesinde kalpler arada bir çıkar ve sürpriz yapar.",
   "o": "Mor kalp düşerken kâseyi kenara çektin ve kalp yere düştü. Canın azalmadı, çünkü tuzaktan kaçtın.",
   "k": "Kırmızı Kalp, yolda bulduğun bir hediye paketi gibidir, alırsan kazanırsın. Mor Kalp ise içinden su fışkıran şaka kutusudur, uzak durmak en iyisidir.",
   "d": {
    "q": "Mor Tuzak Kalp (Heart2) kâseye girerse ne olur?",
    "c": [
     "Kalan Can 1 azalır",
     "Kalan Can 1 artar",
     "Puan 1 artar"
    ],
    "r": 0,
    "n": "Tuzak Kalp yakalanınca oyuncuya ceza verir ve Kalan Can 1 azalır."
   },
   "adim": [
    8,
    9
   ]
  }
 ],
 "robotik-13": [
  {
   "b": "İki ayrı kontrol tuşu",
   "s": "İki oyuncunun aynı klavyede nasıl oynadığını anladın mı?",
   "a": "Bu oyunda iki arkadaş aynı klavyeyi kullanır. Bunun için her oyuncuya farklı tuşlar veririz. 1. oyuncu Mavi Top (Ball-Soccer) W, A, S ve D tuşlarıyla, 2. oyuncu Yeşil Top (Ball-Soccer2) ok tuşlarıyla hareket eder. Her topun kendi kodu vardır ve bu kodlar aynı anda, yan yana çalışır. Kodun içinde 'eğer w tuşuna basıldı mı? ise y konumunu 3 değiştir' gibi bloklar bulunur. Tuşlar farklı olduğu için iki oyuncu birbirini hiç karıştırmaz.",
   "o": "Ayşe W tuşuna basınca Mavi Top yukarı çıkar. Aynı anda Ali sağ ok tuşuna basınca Yeşil Top sağa gider.",
   "k": "Bir arabanın iki direksiyonu olduğunu düşün. Biri sol taraftaki çocukta, biri sağ taraftakinde. Herkes sadece kendi direksiyonunu çevirir, kimse ötekinin arabasını sürmez.",
   "d": {
    "q": "Yeşil Topu (2. oyuncu) hangi tuşlar hareket ettirir?",
    "c": [
     "W, A, S, D tuşları",
     "Ok tuşları",
     "Boşluk tuşu"
    ],
    "r": 1,
    "n": "Mavi Top W-A-S-D ile, Yeşil Top ise ok tuşlarıyla hareket eder."
   },
   "adim": [
    6,
    7
   ]
  },
  {
   "b": "Rakibe puan yazma",
   "s": "Duvara çarpınca neden rakibin puanının arttığını anladın mı?",
   "a": "Bu oyunda iki ayrı puan değişkeni var: Mavi ve Yeşil. Bir oyuncu siyah duvara çarparsa başlangıç noktasına geri döner ve rakibinin puanı 1 artar. Yani hata yapmak rakibine avantaj sağlar. Puanı 3 olan takım kazanır ve kendi zafer dekoru açılır. Ayrıca kırmızı çıkış kapısına ilk değen takım da hemen kazanır. 30 saniye dolar da kimse kazanamazsa oyun berabere biter. Bu kurallar Mavi Topun kodunda 'Yeşil değişkenini 1 kadar değiştir' bloğuyla yazılır.",
   "o": "Mavi Top üç kez duvara çarptı. Her çarpmada Yeşil'in puanı arttı ve 3 olunca 'YEŞİL TAKIM KAZANDI!' dekoru açıldı.",
   "k": "Futboldaki kendi kalene gol atmak gibi düşün. Topu kendi kalene sokarsan gol rakip takımın hanesine yazılır.",
   "d": {
    "q": "Mavi Top siyah duvara çarparsa hangi puan 1 artar?",
    "c": [
     "Mavi puanı",
     "Kalan Süre",
     "Yeşil puanı"
    ],
    "r": 2,
    "n": "Duvara çarpmak bir hatadır ve puan rakibe, yani Yeşil'e yazılır."
   },
   "adim": [
    5,
    6
   ]
  },
  {
   "b": "Adil oyun ve kod kopyalama",
   "s": "Oyunu iki oyuncu için nasıl adil yaptığımızı anladın mı?",
   "a": "Adil oyun, iki oyuncunun da eşit şansla başlaması demektir. Bu yüzden iki topun hızı da tam 3'tür ve ikisi de kırmızı kapıya eşit uzaklıktan başlar. Kodu iki kez baştan yazmayız. Mavi Topun kodunu Yeşil Topun üstüne sürükleyip kopyalarız. Sonra sadece 3 şeyi değiştiririz: tuşları ok tuşları yaparız, başlangıç x değerini sağ tarafa alırız ve takım adlarını yer değiştiririz. Böylece hem zaman kazanırız hem de iki oyuncu birebir aynı kurallarla oynar.",
   "o": "Mavi Topun kodunu kopyaladın. 'w' yerine 'yukarı ok' seçtin, 'Yeşil' yazan yerlere 'Mavi' yazdın ve başlangıç x'ini sağa aldın.",
   "k": "Koşu yarışında herkes aynı çizgiden başlar ve aynı ayakkabıyı giyer. Biri öne başlasaydı yarış haksız olurdu.",
   "d": {
    "q": "Yeşil Topun kodunu yazmanın en kolay ve doğru yolu hangisi?",
    "c": [
     "Mavi Topun kodunu kopyalayıp tuşları ve adları değiştirmek",
     "Yeşil Topa daha yüksek hız vermek",
     "Yeşil Topa hiç kod yazmamak"
    ],
    "r": 0,
    "n": "Kodu kopyalayıp sadece farklı olan yerleri değiştirmek hem hızlıdır hem de oyunu adil tutar."
   },
   "adim": [
    7
   ]
  }
 ],
 "robotik-14": [
  {
   "b": "Oyunu önce planlamak",
   "s": "Kodlamadan önce oyunu planlamanın önemini anladın mı?",
   "a": "İyi bir oyun, kod yazmadan önce kâğıt üstünde başlar. Önce oyunun amacını belirlersin, sonra karakterleri, hangi tuşlarla oynanacağını ve kuralları yazarsın. İyi bir oyunda 5 temel parça bulunur: başlangıçta sıfırlama, hareket, Puan, Can veya Süre değişkenleri, kazanma ekranı ve kaybetme ekranı. Projende en az 2 dekor ve 2 kukla olmalı. Plan yaparsan ne yapacağını bilirsin ve kod yazarken kaybolmazsın. Planı küçük bir kâğıda maddeler halinde yazman yeterli.",
   "o": "Araba yarışı şablonunda plan şöyle: amaç 100 puan toplamak, karakter araba ve muzlar, kontrol 4 ok tuşu, kaçan muz 1 can götürür.",
   "k": "Oyun planı, ev yapmadan önce çizilen kroki gibidir. Krokisiz ev yaparsan kapıyı unutabilirsin.",
   "d": {
    "q": "Aşağıdakilerden hangisi iyi bir oyunun 5 temel parçasından biridir?",
    "c": [
     "Arka plan müziğinin adı",
     "Kazanma ve kaybetme ekranları",
     "Kuklanın rengi"
    ],
    "r": 1,
    "n": "Kazanma ve kaybetme ekranları oyunun nasıl bittiğini gösterir, bu yüzden temel parçadır."
   },
   "adim": [
    17
   ]
  },
  {
   "b": "Akan yol animasyonu",
   "s": "Yolun nasıl akıyormuş gibi göründüğünü anladın mı?",
   "a": "Bu oyunda araba aslında yerinde durur, hareket eden yol çizgileridir. Bunun için 3 yol dekoru kullandık: yol_çizgisi-1, yol_çizgisi-2 ve yol_çizgisi-3. Sahne kodu bu dekorları 0.01 saniye arayla peş peşe gösterir. Gözümüz bunu kayan bir yol gibi görür, buna illüzyon denir. Sıra çok önemlidir: 3, 2, 1 sırasıyla gösterirsek araba ileri gidiyor gibi olur. 1, 2, 3 yaparsak araba geri geri gidiyormuş gibi görünür.",
   "o": "Sahnede 'yol_çizgisi-3 dekoruna geç, 0.01 saniye bekle' bloklarını 3, 2, 1 sırasıyla tekrarlattın ve yol akmaya başladı.",
   "k": "Defterin köşesine her sayfada biraz farklı bir resim çizip sayfaları hızlıca çevirdiğini düşün. Resimler hareket ediyormuş gibi görünür. Akan yol da aynen böyle çalışır.",
   "d": {
    "q": "Yolun ileri doğru akması için dekorlar hangi sırayla gösterilmeli?",
    "c": [
     "1, 2, 3",
     "Sadece 1",
     "3, 2, 1"
    ],
    "r": 2,
    "n": "Çizgiler yukarıdan aşağı kaydığı için 3, 2, 1 sırası arabayı ileri gidiyor gibi gösterir."
   },
   "adim": [
    4,
    5
   ]
  },
  {
   "b": "Koordinatla sınır koymak",
   "s": "Muzları koordinatla nasıl sınırladığımızı anladın mı?",
   "a": "Sahnede her noktanın bir adresi vardır: x sağa sola, y yukarı aşağı konumu gösterir. Asfalt yol ekranın ortasında, x değeri -90 ile 90 arasındadır. Muzların sadece yolun üstünde doğması için 'x konumunu -90 ile 90 arasında rastgele sayı' yaparız. Muzun yolun altına kaçıp kaçmadığını anlamak için de renge değil 'y konumu < -175' kontrolüne bakarız. Dekor sürekli değiştiği için renk kontrolü şaşırabilir, koordinat kontrolü ise her zaman doğru çalışır.",
   "o": "Bir muzun y konumu -180 oldu. '-180 < -175' doğru olduğu için Kalan Can 1 azaldı ve muz yeniden yukarı ışınlandı.",
   "k": "Koordinat, sinemadaki koltuk numarası gibidir. 'Sadece 5 ile 10 numaralı koltuklara otur' dersen kimse koridora oturmaz.",
   "d": {
    "q": "Muzlar neden x değeri -90 ile 90 arasında doğuyor?",
    "c": [
     "Sadece asfalt yolun üstünde çıksınlar diye",
     "Daha hızlı düşsünler diye",
     "Ayıya çarpsınlar diye"
    ],
    "r": 0,
    "n": "Asfalt yol x -90 ile 90 arasındadır, bu sınır muzların çimenlere düşmesini engeller."
   },
   "adim": [
    12,
    13
   ]
  }
 ],
 "robotik-15": [
  {
   "b": "Kazanma ve kaybetme koşulları",
   "s": "Tuğla kırma oyununda ne zaman kazandığını anladın mı?",
   "a": "Her oyunun net kuralları olmalıdır. Bu oyunda ekranın üstünde 3 sıra halinde 18 tuğla var. Kırılan her tuğla Puan'ı 1 artırır, 18 tuğlanın hepsi kırılınca Puan tam 18 olur ve 'kazan' dekoru açılır. Top kahverengi zemine her düştüğünde Kalan Can 1 azalır. Kalan Can 0 olursa ya da 30 saniyelik Kalan Süre biterse 'kaybet' ekranı gelir. Kazanma kontrolü topun kodundaki 'Puan = 18' sorusuyla yapılır.",
   "o": "17 tuğla kırdın, Puan 17. Son tuğlayı da kırınca Puan 18 oldu ve KAZANDINIZ yazısı çıktı.",
   "k": "Bu oyun bir kavanozdaki 18 şekeri bitirmeye benzer. Hepsini bitirince ödül alırsın, ama zaman dolarsa ya da 3 kez kavanozu düşürürsen oyun biter.",
   "d": {
    "q": "Bu oyunda kazanmak için Puan kaç olmalı?",
    "c": [
     "3",
     "18",
     "30"
    ],
    "r": 1,
    "n": "Sahnede tam 18 tuğla var ve her tuğla 1 puan verir, hepsi kırılınca Puan 18 olur."
   },
   "adim": [
    1,
    5,
    8
   ]
  },
  {
   "b": "Tuğlayı kırmak: gizle ve durdur",
   "s": "Tuğlanın nasıl kırılıp kaybolduğunu anladın mı?",
   "a": "Tuğla aslında kırılmaz, gizlenir. Top tuğlaya değince tuğla 'gizle' bloğuyla ekrandan kaybolur ve Puan 1 artar. Sonra 'durdur (bu diziyi)' bloğu sadece o tuğlanın kodunu durdurur. Bunu yapmazsak gizli tuğla hayalet gibi topa tekrar değip fazladan puan verebilir. Yeşil bayrağa basınca 'göster' bloğu çalışır ve bütün tuğlalar yeni oyunda geri gelir. Bu kodu bir tuğlaya yazıp 'kopyasını çıkart' ile 18 tane yaparız.",
   "o": "Top bir tuğlaya çarptı: tuğla gizlendi, Puan 5'ten 6'ya çıktı ve o tuğlanın kodu durdu. Yeni oyunda tuğla yine göründü.",
   "k": "Tuğla, sınıfta yoklamada 'buradayım' deyip sırasına oturan öğrenci gibidir. Bir kez sayıldıktan sonra tekrar sayılmaz.",
   "d": {
    "q": "'durdur (bu diziyi)' bloğu neden tuğlanın koduna eklenir?",
    "c": [
     "Bütün oyunu bitirmek için",
     "Topu hızlandırmak için",
     "Gizlenen tuğla tekrar puan vermesin diye"
    ],
    "r": 2,
    "n": "Bu blok sadece o tuğlanın kodunu durdurur, böylece gizli tuğla fazladan puan veremez."
   },
   "adim": [
    9
   ]
  },
  {
   "b": "Test ve hata ayıklama",
   "s": "Oyunu test edip hatalarını bulmayı anladın mı?",
   "a": "Hata ayıklama, İngilizcede debug, oyundaki hataları bulup düzeltmek demektir. Oyun bitince bir arkadaşın 2 dakika oynar ve sen onu izlersin. Üç soru sorarsın: Kazanma çalışıyor mu? Kaybetme çalışıyor mu? Takılan kukla var mı? Ayrıca yeşil bayrağa art arda 2 kez basıp oyunun sorunsuz sıfırlandığını kontrol edersin. Bu yüzden değişkenleri Sahne'de tek bir yerde sıfırlarız. Oyun bittiğinde ekranda kalan kukla varsa 'gizle' bloğunu kullanırız.",
   "o": "Arkadaşın oynarken top bir tuğlaya değdi ama tuğla kaybolmadı. Kodu açtın, 'gizle' bloğunun eksik olduğunu gördün ve ekledin.",
   "k": "Test etmek, yemek yapan aşçının yemeği tatması gibidir. Tadına bakmadan sofraya koyarsan tuz eksik çıkabilir.",
   "d": {
    "q": "Oyunun doğru sıfırlandığını anlamak için ne yaparsın?",
    "c": [
     "Yeşil bayrağa art arda 2 kez basıp denerim",
     "Bütün kodları silerim",
     "Oyunu hiç açmam"
    ],
    "r": 0,
    "n": "Yeşil bayrağa iki kez basınca oyun temiz başlıyorsa sıfırlama doğru çalışıyordur."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-16": [
  {
   "b": "Sunumun üç parçası",
   "s": "Oyununu sunarken neleri anlatacağını anladın mı?",
   "a": "Sunum, yaptığın işi başkalarına anlatmaktır. Her öğrencinin 2 dakikası var, bu yüzden sunumun düzenli olmalı. Önce oyununu tahtada tam ekran açarsın. Sunum 3 parçadan oluşur: 1) Oyunun amacı ve hikâyesi, 2) Kullandığın bloklar ve değişkenler, 3) Canlı oynanış. Kodlarken en çok zorlandığın yeri de anlatabilirsin. Başlamadan önce yeşil bayrağa basıp oyunun temiz açıldığını kontrol et. Sakin ve yüksek sesle konuşursan herkes seni rahatça anlar, heyecanlanman da çok normaldir.",
   "o": "'Oyunumun amacı 100 muz toplamak. Puan ve Kalan Can değişkenlerini kullandım. En zor kısım akan yoldu. Şimdi oynayarak göstereyim.'",
   "k": "Sunum, bir arkadaşına yeni oyuncağını tanıtmak gibidir. Önce ne olduğunu söylersin, sonra nasıl çalıştığını anlatırsın, en son da oynayarak gösterirsin.",
   "d": {
    "q": "Sunumun üç parçasından biri hangisidir?",
    "c": [
     "Arkadaşlarının oyununu eleştirmek",
     "Kodu baştan yazmak",
     "Oyunun canlı oynanışını göstermek"
    ],
    "r": 2,
    "n": "Sunum amaç, kullanılan bloklar ve canlı oynanıştan oluşur."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "Yapıcı geri bildirim",
   "s": "Arkadaşına yapıcı geri bildirim vermeyi anladın mı?",
   "a": "Geri bildirim, bir işi gördükten sonra düşündüklerini söylemektir. Yapıcı geri bildirim ise kırmadan, işi daha iyi yapmaya yardım eden sözlerdir. Önce arkadaşını dikkatle dinlersin. Sonra beğendiğin bir şeyi söylersin, ardından nazik bir öneri verirsin. 'Bu oyun kötü' demek yapıcı değildir. 'Akan yol çok güzel olmuş, belki muzlar biraz yavaşlasa daha kolay olur' demek yapıcıdır. Sen de sunum yaparken bir arkadaşını tahtaya davet edip oyununu denettirebilirsin.",
   "o": "Elif'in oyununu izledin ve 'Kalp ödülü çok eğlenceli, bitiş ekranına bir ses eklersen daha da güzel olur' dedin.",
   "k": "Yapıcı geri bildirim, bir bitkiye su vermek gibidir. Sert söz bitkiyi ezer, nazik öneri onun büyümesine yardım eder.",
   "d": {
    "q": "Hangisi yapıcı bir geri bildirimdir?",
    "c": [
     "Renkler çok güzel, zıplama sesi eklersen daha eğlenceli olur",
     "Bu oyun hiç güzel değil",
     "Ben daha iyisini yaparım"
    ],
    "r": 0,
    "n": "Önce beğenilen yönü söyleyip sonra nazik bir öneri vermek yapıcı geri bildirimdir."
   },
   "adim": [
    2
   ]
  },
  {
   "b": "Öz değerlendirme ve v2",
   "s": "Kendi çalışmanı değerlendirip geliştirmeyi anladın mı?",
   "a": "Öz değerlendirme, kendi çalışmana dönüp bakmak ve neler öğrendiğini düşünmektir. Portfolyondaki projelerine ve kazandığın rozetlere göz atarsın. Hangi konuda iyisin, hangisinde daha çok çalışmalısın, bunu fark edersin. Sonra arkadaşlarının sunumda beğendiği ya da önerdiği bir fikri oyununa eklersin. Böylece oyununun 2. sürümü, yani v2'si ortaya çıkar. Yazılımcılar da oyunlarını böyle sürüm sürüm geliştirir. Yani bir oyun hiçbir zaman tam bitmez, hep daha iyi hale getirilebilir.",
   "o": "Arkadaşların oyununa ses eklemeni önerdi. Sesi ekledin ve dosyanı 'v2' adıyla portfolyona yükledin.",
   "k": "Öz değerlendirme aynaya bakmaya benzer. Saçın dağılmışsa aynada görür ve düzeltirsin, oyununu da böyle güzelleştirirsin.",
   "d": {
    "q": "Oyununun 'v2' sürümü ne demektir?",
    "c": [
     "Oyunun silinmiş hali",
     "Yeni fikirlerle geliştirilmiş ikinci sürümü",
     "İki kişilik hali"
    ],
    "r": 1,
    "n": "v2, oyunun geri bildirimlerle geliştirilmiş ikinci sürümü demektir."
   },
   "adim": [
    3,
    4
   ]
  }
 ],
 "robotik-17": [
  {
   "b": "2D ve 3D farkı",
   "s": "İki boyut ile üç boyut arasındaki farkı anladın mı?",
   "a": "Boyut, bir şeyin ne yönlerde uzandığını anlatır. 2D yani iki boyutlu şekillerin sadece eni ve boyu vardır. Kâğıda çizdiğin kare, daire ve üçgen 2D'dir, onları elinle tutamazsın. 3D yani üç boyutlu cisimlerin eni ve boyunun yanında bir de yüksekliği ya da derinliği vardır. Küp, silindir, koni ve küre 3D'dir. Paint'te çizdiklerimiz 2D'dir. Haftaya bu 2D fikirleri Tinkercad'de 3D hale getireceğiz.",
   "o": "Kâğıda çizdiğin kare 2D'dir. Elindeki zar ise bir küptür, eni, boyu ve yüksekliği olduğu için 3D'dir.",
   "k": "2D, yere düşen gölgen gibidir, dümdüzdür. 3D ise senin kendindir, etrafında dolaşıp her yandan bakabilirsin.",
   "d": {
    "q": "Aşağıdakilerden hangisi 3D bir cisimdir?",
    "c": [
     "Kâğıttaki üçgen",
     "Defterdeki daire",
     "Küp şeklindeki zar"
    ],
    "r": 2,
    "n": "Zarın eni ve boyunun yanında yüksekliği de vardır, bu yüzden 3D'dir."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "Temel şekil araçları",
   "s": "Paint'te temel şekillerle çizim yapmayı anladın mı?",
   "a": "Paint, bilgisayarda resim çizmeye yarayan bir programdır. Üstteki araç çubuğunda kalem, fırça, boya kovası, çizgi ve hazır şekiller bulunur. Hazır şekillerden dikdörtgen, daire ve üçgeni seçip fareyle sürükleyerek çizersin. Bu şekilleri yan yana koyarak bir robot ya da ev tasarlayabilirsin. Düzgün bir kare veya tam yuvarlak bir daire çizmek için çizerken Shift tuşuna basılı tutarsın. İşin bitince çizimini Dosya, Farklı Kaydet, PNG adımlarıyla klasörüne kaydedersin.",
   "o": "Bir dikdörtgenle evin duvarını, üstüne bir üçgenle çatısını, küçük karelerle pencerelerini çizdin.",
   "k": "Hazır şekiller, mutfaktaki kurabiye kalıpları gibidir. Hamuru elle şekillendirmek yerine kalıbı basarsın ve düzgün bir şekil çıkar.",
   "d": {
    "q": "Paint'te tam yuvarlak bir daire çizmek için hangi tuşa basılı tutarsın?",
    "c": [
     "Shift",
     "Ctrl",
     "Boşluk"
    ],
    "r": 0,
    "n": "Çizerken Shift tuşuna basılı tutmak kareyi ve daireyi düzgün yapar."
   },
   "adim": [
    1,
    2,
    3
   ]
  },
  {
   "b": "Boya kovası ve kapalı şekil",
   "s": "Boya kovasının nasıl çalıştığını anladın mı?",
   "a": "Boya kovası, tıkladığın kapalı alanın içini seçtiğin renkle doldurur. Ama şeklin çizgilerinde küçük bir boşluk varsa boya o boşluktan dışarı taşar ve bütün ekranı boyar. Bu yüzden şekillerin kenarlarını tam kapalı çizmelisin. Yanlışlıkla her yer boyandıysa Ctrl+Z tuşlarıyla geri alırsın. Sonra açık kalan çizgiyi kapatıp yeniden boyarsın. Kapalı bir şekil, etrafı tamamen çevrili bir bahçe gibidir. Böylece renkli ve temiz bir 2D çizim yaparsın.",
   "o": "Dairenin çizgisinde küçük bir boşluk kalmıştı, kova bütün ekranı kırmızı yaptı. Ctrl+Z ile geri aldın, boşluğu kapattın ve sadece daire boyandı.",
   "k": "Boya kovası, bir havuza su doldurmak gibidir. Havuzun duvarında delik varsa su dışarı akar ve her yeri ıslatır.",
   "d": {
    "q": "Boya kovası bütün ekranı boyadıysa sebebi büyük ihtimalle nedir?",
    "c": [
     "Renk çok açık seçilmiştir",
     "Şeklin çizgisinde açık kalan bir yer vardır",
     "Fare bozulmuştur"
    ],
    "r": 1,
    "n": "Şeklin çizgisi tam kapalı değilse boya o boşluktan taşar."
   },
   "adim": [
    2
   ]
  }
 ],
 "robotik-18": [
  {
   "b": "Çalışma düzlemi ve ızgara",
   "s": "Tinkercad çalışma düzlemindeki ızgarayı anladın mı?",
   "a": "Tinkercad, internetten kullandığımız ücretsiz bir 3D tasarım programıdır. Tasarımlarımızı yaptığımız mavi zemine çalışma düzlemi denir. Bu zeminde bir ızgara, yani kareli bir ağ vardır. Her küçük kare 1 mm, her kalın büyük kare 1 cm genişliğindedir. Bu kareler sayesinde şekillerin ne kadar büyük olduğunu tahmin edebilirsin. Şekillerimizi bu düzlemin üstüne koyarız ki havada kalmasınlar. Derse başlarken sınıf kodunla ya da hesabınla girip '+ Oluştur, 3B Tasarım' seçeneğiyle yeni bir tasarım açarsın.",
   "o": "Bir kutu yerleştirdin ve kutu 2 kalın kare uzunluğunda. Demek ki kutu yaklaşık 2 cm uzunluğunda.",
   "k": "Çalışma düzlemi, matematik defterinin kareli sayfası gibidir. Kareleri sayarak çizdiğin şeyin ne kadar uzun olduğunu bulursun.",
   "d": {
    "q": "Çalışma düzlemindeki her kalın büyük kare ne kadardır?",
    "c": [
     "1 mm",
     "1 m",
     "1 cm"
    ],
    "r": 2,
    "n": "Küçük kareler 1 mm, kalın büyük kareler ise 1 cm genişliğindedir."
   },
   "adim": [
    2,
    3
   ]
  },
  {
   "b": "ViewCube ile bakış açıları",
   "s": "Şekillere farklı açılardan bakmayı anladın mı?",
   "a": "3D bir şekli anlamak için ona farklı yönlerden bakmalısın. Farenin sağ tuşuna basılı tutup sürüklersen kamera şeklin etrafında döner. Fare tekerleğiyle yakınlaşır ya da uzaklaşırsın. Sol üstteki ViewCube, yani bakış küpü, üstüne tıkladığın yüze göre üstten, önden ya da sağdan bakmanı sağlar. Böylece bir şeklin havada kalıp kalmadığını kontrol edersin. Sahneyi kaybedersen 'Tümünü görünüme sığdır' simgesine ya da F tuşuna basarsın.",
   "o": "Önden bakınca küre kutunun üstünde duruyor gibiydi. ViewCube'da yandan bakınca kürenin havada kaldığını fark ettin.",
   "k": "ViewCube, bir heykelin etrafında yürümek gibidir. Sadece önden bakarsan arkasını göremezsin, etrafında dolaşınca her yanını görürsün.",
   "d": {
    "q": "Tinkercad'de kamerayı şeklin etrafında döndürmek için ne yaparsın?",
    "c": [
     "Farenin sağ tuşuna basılı tutup sürüklerim",
     "Delete tuşuna basarım",
     "Şekli silerim"
    ],
    "r": 0,
    "n": "Sağ tuşla sürüklemek kamerayı döndürür ve şekli her yönden görmeni sağlar."
   },
   "adim": [
    3
   ]
  },
  {
   "b": "Temel 3D şekiller",
   "s": "Temel 3D şekilleri yerleştirmeyi anladın mı?",
   "a": "Tinkercad'de sağ panelde hazır 3D şekiller vardır: Kutu, Silindir, Çatı ve Küre gibi. Bir şekli fareyle tutup çalışma düzlemine sürüklersin. Bu şekillerin eni, boyu ve yüksekliği vardır, yani hepsi 3 boyutludur. Büyük tasarımlar aslında bu küçük şekillerin birleşmesiyle yapılır. Temel şekilleri üst üste koyarak bir kale ya da kardan adam yapabilirsin. Çalışman otomatik kaydedilir, yine de tasarımına anlamlı bir isim vermeyi unutma.",
   "o": "İki küreyi üst üste koydun, en üste küçük bir silindir şapka ekledin ve kardan adamın hazır oldu.",
   "k": "Temel şekiller, LEGO parçaları gibidir. Tek başına basit görünürler ama birleşince ev, araba, kale olurlar.",
   "d": {
    "q": "Temel 3D şekiller Tinkercad'de nereden alınır?",
    "c": [
     "Dosya menüsünden",
     "Sağ paneldeki şekiller listesinden",
     "ViewCube'dan"
    ],
    "r": 1,
    "n": "Kutu, Silindir, Çatı ve Küre sağ panelden çalışma düzlemine sürüklenir."
   },
   "adim": [
    2,
    4
   ]
  }
 ],
 "robotik-19": [
  {
   "b": "Ölçüyü mm ile yazmak",
   "s": "Bir şeklin ölçüsünü milimetre ile ayarlamayı anladın mı?",
   "a": "Mühendisler parçaları göz kararı değil, tam ölçüyle yapar. Tinkercad'de bir şekle tıklayınca köşelerinde beyaz noktalar, yani tutamaçlar çıkar. Köşedeki beyaz noktalar enini ve boyunu, üst ortadaki nokta ise yüksekliğini değiştirir. Bir tutamaca tıklayınca sayı kutusu açılır ve ölçüyü milimetre olarak direkt yazarsın. Örneğin bir kutuyu en 60 mm, boy 30 mm, yükseklik 10 mm yapabilirsin. Orantılı büyütmek istersen köşeyi çekerken Shift tuşuna basılı tutarsın.",
   "o": "Kutunun beyaz köşe noktasına tıkladın, en kutusuna 60, boy kutusuna 30 yazdın. Üst noktaya tıklayıp yüksekliğe 10 yazdın.",
   "k": "Bu, terzinin kumaşı mezurayla ölçüp kesmesine benzer. Göz kararı kesse elbise olmaz, ölçüyle kesince tam olur.",
   "d": {
    "q": "Bir şeklin yüksekliğini hangi tutamaç değiştirir?",
    "c": [
     "Köşedeki beyaz noktalar",
     "Siyah koni ok",
     "Üst ortadaki beyaz nokta"
    ],
    "r": 2,
    "n": "Köşe noktaları en ve boyu, üst ortadaki nokta ise yüksekliği değiştirir."
   },
   "adim": [
    1
   ]
  },
  {
   "b": "3 eksende döndürme",
   "s": "Bir şekli üç eksende döndürmeyi anladın mı?",
   "a": "Eksen, bir şeklin etrafında döndüğü hayali çizgidir. 3D dünyada 3 eksen vardır: X, Y ve Z. Şekle tıklayınca çift yönlü kavisli oklar çıkar. Her ok şekli bir eksende döndürür. Oku fareyle çevirebilirsin, ama açıyı klavyeden yazmak, örneğin 90 ya da 45 derece, çok daha hassastır. Döndürürken fareyi dairenin içinde tutarsan şekil 22.5 derecelik adımlarla döner. Bu derste bir çatıyı 90 derece döndürüp kutunun üstüne yerleştiriyoruz.",
   "o": "Çatının kavisli okuna tıkladın, açı kutusuna 90 yazdın. Çatı yan döndü ve kutunun üstüne oturttun.",
   "k": "Döndürmek, elindeki bir kitabı çevirmek gibidir. Kitabı sağa yatırabilir, ters çevirebilir ya da kendi etrafında döndürebilirsin, bunlar üç farklı yöndür.",
   "d": {
    "q": "Bir şekli tam 90 derece döndürmenin en hassas yolu hangisi?",
    "c": [
     "Açıyı klavyeden 90 olarak yazmak",
     "Göz kararı çevirmek",
     "Şekli silip yeniden koymak"
    ],
    "r": 0,
    "n": "Açıyı sayıyla yazmak şeklin tam olarak 90 derece dönmesini sağlar."
   },
   "adim": [
    2
   ]
  },
  {
   "b": "Yerden yükseklik ve D tuşu",
   "s": "Şekli havaya kaldırıp yere indirmeyi anladın mı?",
   "a": "Bazen bir şeklin zeminden biraz yukarıda durmasını isteriz. Şeklin üstündeki siyah koni ok, şekli yerden yukarı kaldırır ya da aşağı indirir. Örneğin bir şekli 10 mm yukarı kaldırabilirsin. Ama şekiller yanlışlıkla havada kalabilir ya da zeminin içine gömülebilir. Bu durumda şekli seçip klavyeden D tuşuna basarsın. D kısayolu şekli tam çalışma düzlemine oturtur. Bu ayar, haftaya delik açarken taban bırakmak için de çok işimize yarayacak.",
   "o": "Bir silindiri siyah koniyle 10 mm yukarı kaldırdın. Sonra D tuşuna bastın ve silindir tam zemine indi.",
   "k": "Siyah koni, asansörün düğmesi gibidir, şekli yukarı çıkarır. D tuşu ise 'zemin kata in' düğmesidir.",
   "d": {
    "q": "Havada kalan bir şekli tam çalışma düzlemine oturtmak için hangi tuşa basarsın?",
    "c": [
     "F",
     "D",
     "G"
    ],
    "r": 1,
    "n": "D kısayolu seçili şekli tam çalışma düzleminin üstüne indirir."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-20": [
  {
   "b": "Katı ve delik şekil",
   "s": "Katı şekil ile delik şekil arasındaki farkı anladın mı?",
   "a": "Tinkercad'de her şekil ya katı ya da deliktir. Katı şekil, dolu bir parçadır, elinle tutabileceğin bir cisim gibi. Delik şekil ise şeffaf, çizgili görünür ve aslında bir boşluktur. Bir şekli seçip 'Delik' yaparsan o şekil artık bir oyuk olur. Delik şekli katı şeklin içine koyup ikisini birleştirince, delik olan bölge katıdan kesilip çıkarılır. Buna çıkarma işlemi denir. Kalemlik, kupa ve anahtarlık deliği bu yolla yapılır.",
   "o": "Büyük bir katı silindir koydun. İçine daha küçük bir silindir koyup onu 'Delik' yaptın. Birleştirince ortası oyuk bir kalemlik oldu.",
   "k": "Katı şekil bir kalıp kek, delik şekil ise kekin ortasını oyan kaşık gibidir. Kaşığın girdiği yer boşalır.",
   "d": {
    "q": "Delik şekil, katı bir şekille gruplanınca ne olur?",
    "c": [
     "Katı şekil büyür",
     "İki şekil yan yana durur",
     "Deliğin olduğu bölge oyulur"
    ],
    "r": 2,
    "n": "Gruplanınca delik şeklin kapladığı yer katı şekilden çıkarılır ve oyuk oluşur."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "Gruplandırarak oymak",
   "s": "Oymanın neden gruplandırma ile olduğunu anladın mı?",
   "a": "Delik şekli katının içine koymak tek başına yetmez, oyuk ancak gruplandırınca oluşur. Bunun için iki şekli birden seçersin. Fareyle ikisinin etrafına bir kutu çizebilir ya da Shift tuşuna basılı tutup tek tek tıklayabilirsin. Sonra Gruplandır düğmesine ya da Ctrl+G tuşlarına basarsın. Delik görünmüyorsa iki şekli de seçip seçmediğini kontrol et. Delik yanlış yerde kaldıysa Ctrl+Shift+G ile grubu çözer, deliği düzeltip yeniden gruplarsın.",
   "o": "Gövde silindirini ve delik silindiri birlikte seçtin, Ctrl+G'ye bastın. Kalemliğin içi anında oyuldu.",
   "k": "Gruplandırmak, iki kâğıdı zımbalamak gibidir. Zımbalamadan önce kâğıtlar ayrı durur, zımbayla tek parça olurlar.",
   "d": {
    "q": "Katı silindirin içini delik silindirle oymak için son adım nedir?",
    "c": [
     "İkisini birlikte seçip Ctrl+G'ye basmak",
     "Delik silindiri silmek",
     "Sadece katı silindiri seçmek"
    ],
    "r": 0,
    "n": "Oyuk, iki şekil birlikte seçilip gruplandırıldığında oluşur."
   },
   "adim": [
    3
   ]
  },
  {
   "b": "Taban payı bırakmak",
   "s": "Delik şekli neden yukarı kaldırdığımızı anladın mı?",
   "a": "Kalemliğin altı delinirse kalemler düşer. Bu yüzden delik silindiri yerden en az 4 ya da 5 mm yukarı kaldırırız. Delik zemine kadar inmediği için altta 5 mm kalınlığında sağlam bir taban kalır. Bu derste gövde 60 mm çapında ve 75 mm yüksekliğinde bir katı silindir. Delik ise 52 mm çapında, yani gövdeden biraz küçük. Böylece kalemliğin yan duvarları da kalır. Deliği tam ortaya koymak duvarların her yerde eşit kalınlıkta olmasını sağlar.",
   "o": "Delik silindiri siyah koniyle 5 mm yukarı kaldırdın ve ortaya koydun. Grupladıktan sonra altta sağlam bir taban kaldı.",
   "k": "Bu, bardak yapmaya benzer. Bardağın dibini de oyarsan boru olur ve su akar, dibini bırakırsan bardak olur.",
   "d": {
    "q": "Delik silindir neden yerden 5 mm yukarı kaldırılır?",
    "c": [
     "Daha güzel görünsün diye",
     "Kalemliğin tabanı delinmesin diye",
     "Delik büyüsün diye"
    ],
    "r": 1,
    "n": "Delik yukarıda kalınca altta sağlam bir taban kalır ve kalemliğin dibi delinmez."
   },
   "adim": [
    2
   ]
  }
 ],
 "robotik-21": [
  {
   "b": "Scribble ile serbest çizim",
   "s": "Scribble aracıyla serbest çizim yapmayı anladın mı?",
   "a": "Hazır şekiller her şeyi yapamaz, bir yaprak, taç ya da maskot için serbest çizim gerekir. Scribble, Tinkercad'in serbest çizim aracıdır. Temel Şekiller listesinden Scribble'ı çalışma düzlemine sürüklersin ve bir çizim penceresi açılır. Burada kâğıda çizer gibi kalemle çizersin, hatayı silgiyle düzeltirsin. Sağ üstte çiziminin 3D halini canlı olarak görürsün. 'Bitti' düğmesine basınca Tinkercad çizimini 3 boyutlu katı bir modele çevirir.",
   "o": "Scribble penceresinde kalemle bir yıldız çizdin. 'Bitti'ye basınca yıldız çalışma düzleminde 3D bir parça oldu.",
   "k": "Scribble, sihirli bir kalem gibidir. Kâğıda çizdiğin resim kâğıttan kalkıp elinde tutabileceğin bir oyuncağa dönüşür.",
   "d": {
    "q": "Scribble aracı ne işe yarar?",
    "c": [
     "Şekilleri siler",
     "Serbest çizimi 3D modele çevirir",
     "Şekilleri döndürür"
    ],
    "r": 1,
    "n": "Scribble ile yaptığın 2D serbest çizim, 3 boyutlu katı bir modele dönüşür."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "Kapalı ve kalın çizgiler",
   "s": "Çizimin neden kapalı ve kalın olması gerektiğini anladın mı?",
   "a": "Scribble ile çizerken iki kurala dikkat etmelisin. Birincisi, şeklin kapalı olmalı, yani çizginin başı ile sonu birleşmeli. Kapalı alanlar dolu bir parça olur. İstersen 'Şekil çiz' aracıyla düzgün kapalı alanlar da oluşturabilirsin. İkincisi, çizgilerin kalın ve birbirine bağlı olmalı. Çok ince çizgiler 3D yazıcıda basılırken kırılabilir. Kalın ve birleşik çizgiler ise sağlam bir rozet ya da maskot verir. Sağ üstteki 3D önizlemeye bakarak çiziminin doğru olup olmadığını kontrol edebilirsin.",
   "o": "İnce bir kalemle saç teli gibi çizgiler çizdin, önizlemede kopuk göründü. Daha kalın ve birleşik çizince sağlam bir rozet oldu.",
   "k": "İnce çizgi, kuru bir spagetti gibidir, hemen kırılır. Kalın çizgi ise bir havuç gibidir, kolay kolay kırılmaz.",
   "d": {
    "q": "3D yazıcıda sağlam basılacak bir çizim için çizgiler nasıl olmalı?",
    "c": [
     "Çok ince ve kopuk",
     "Sadece noktalardan oluşan",
     "Kalın ve birbirine bağlı"
    ],
    "r": 2,
    "n": "Kalın ve birleşik çizgiler 3D yazıcıda kırılmadan sağlam basılır."
   },
   "adim": [
    2
   ]
  },
  {
   "b": "Çizime kalınlık vermek",
   "s": "Çizimine kalınlık verip anahtarlık yapmayı anladın mı?",
   "a": "Ekstrüzyon, düz bir çizimi yukarı doğru uzatıp ona kalınlık vermek demektir. Scribble ile çizdiğin şekil de böyle 3D olur. Sonra yüksekliğini ayarlarsın: bu derste rozetini 4 mm kalınlığa getiriyoruz. Anahtarlık yapmak için ucuna küçük bir halka deliği eklersin. Bunun için geçen hafta öğrendiğin gibi bir delik silindir koyup rozetle gruplarsın. Böylece 3D yazıcıda basılabilir, sana özel bir anahtarlık hazır olur.",
   "o": "Maskotunun yüksekliğini 4 mm yaptın, kulağına küçük bir delik silindir koyup Ctrl+G ile grupladın. Anahtarlık halkası için delik açıldı.",
   "k": "Ekstrüzyon, kurabiye kalıbına hamur basmak gibidir. Kalıbın şekli aynı kalır ama hamur ona kalınlık kazandırır.",
   "d": {
    "q": "Ekstrüzyon ne demektir?",
    "c": [
     "Düz bir çizime yukarı doğru kalınlık vermek",
     "Şekli ikiye bölmek",
     "Şeklin rengini değiştirmek"
    ],
    "r": 0,
    "n": "Ekstrüzyon, 2D bir çizimi yukarı uzatıp 3D kalınlık kazandırmaktır."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-22": [
  {
   "b": "Gruplandırma (Ctrl+G)",
   "s": "Parçaları gruplandırmanın ne işe yaradığını anladın mı?",
   "a": "Bir sandalye tek parça değildir: 4 ayak, 1 oturak ve 1 sırtlık, yani 6 parçadan oluşur. Bu parçaları tek tek taşımak zordur ve kolayca kayarlar. Gruplandırma, birçok parçayı tek bir parça gibi birleştirmektir. Tüm parçaları seçip Ctrl+G tuşlarına basarsın. Artık sandalyeyi tek parça gibi taşıyabilir, büyütebilir ya da küçültebilirsin. Gruplayınca bütün renkler tek renge dönerse 'Çok renkli' seçeneğini işaretlersin. Böylece her parça kendi rengini korur.",
   "o": "Altı parçayı seçip Ctrl+G'ye bastın. Sandalyeyi sürükleyince bütün parçaları birlikte hareket etti.",
   "k": "Gruplandırmak, kalemleri bir lastikle bağlamak gibidir. Lastikle bağlayınca hepsini tek seferde taşırsın, hiçbiri düşmez.",
   "d": {
    "q": "Gruplama sonrası bütün parçalar tek renk olduysa ne yaparsın?",
    "c": [
     "Parçaları silerim",
     "'Çok renkli' seçeneğini işaretlerim",
     "Ctrl+D'ye basarım"
    ],
    "r": 1,
    "n": "'Çok renkli' seçeneği gruplanan parçaların kendi renklerini korur."
   },
   "adim": [
    2
   ]
  },
  {
   "b": "Grubu çözüp düzenlemek",
   "s": "Grubu çözüp tasarımını değiştirmeyi anladın mı?",
   "a": "Bir tasarımı grupladıktan sonra bir parçasını değiştirmek isteyebilirsin. Bunun için grubu çözmen gerekir. Grubu seçip Ctrl+Shift+G tuşlarına basarsın ve parçalar yeniden ayrı ayrı olur. Örneğin sırtlığa delik bir desen ekleyebilirsin. Değişikliği yaptıktan sonra parçaları tekrar seçip Ctrl+G ile yeniden gruplarsın. Mühendisler de tasarımlarını böyle sürekli geliştirir, buna revize etmek denir. Grubu çözmek tasarımını bozmaz, sadece parçaları yeniden düzenlenebilir hale getirir. Bu yüzden hata yapmaktan korkmadan deneyebilirsin.",
   "o": "Sandalyeyi Ctrl+Shift+G ile çözdün, sırtlığa iki delik kalp ekledin ve hepsini yeniden Ctrl+G ile grupladın.",
   "k": "Grubu çözmek, bir LEGO kuleyi söküp ortadaki bir parçayı değiştirmek gibidir. Değiştirdikten sonra kuleyi yeniden birleştirirsin.",
   "d": {
    "q": "Bir grubu çözmek için hangi kısayolu kullanırsın?",
    "c": [
     "Ctrl+G",
     "Ctrl+D",
     "Ctrl+Shift+G"
    ],
    "r": 2,
    "n": "Ctrl+G gruplar, Ctrl+Shift+G ise grubu çözer."
   },
   "adim": [
    3
   ]
  },
  {
   "b": "Çoğaltma ve hizalama",
   "s": "Parçaları çoğaltıp düzgün hizalamayı anladın mı?",
   "a": "Sandalyenin 4 ayağı birebir aynı olmalı. Her ayağı tek tek çizmek yerine bir ayak yapıp Ctrl+D ile çoğaltırsın. Ctrl+D, aynı ölçüde bir kopya oluşturur. Parçaları göz kararı değil düzgün yerleştirmek için Hizala aracını, yani L tuşunu kullanırsın. L tuşu seçili parçaları kenarlarından ya da ortalarından aynı çizgiye getirir. M tuşu ise bir parçayı aynada görür gibi ters çevirir. Böylece simetrik, yani iki yanı aynı bir tasarım yaparsın.",
   "o": "Bir ayak kutusu yapıp 3 kez Ctrl+D'ye bastın ve 4 eşit ayak oldu. Sonra oturakla birlikte seçip L ile hizaladın.",
   "k": "Ctrl+D, fotokopi makinesi gibidir, aynısından bir tane daha çıkarır. Hizalama ise sınıfta sıraları cetvelle aynı çizgiye dizmek gibidir.",
   "d": {
    "q": "Aynı ölçüde 4 sandalye ayağı yapmanın en kolay yolu hangisi?",
    "c": [
     "Bir ayak yapıp Ctrl+D ile çoğaltmak",
     "Her ayağı göz kararı ayrı çizmek",
     "Ayakları gruplamadan bırakmak"
    ],
    "r": 0,
    "n": "Ctrl+D aynı ölçüde kopya yaptığı için 4 ayak birebir eşit olur."
   },
   "adim": [
    1
   ]
  }
 ],
 "robotik-23": [
  {
   "b": "Hizalama (L) aracı",
   "s": "Hizalama aracının ne işe yaradığını anladın mı?",
   "a": "Hizalama, parçaları göz kararı değil tam ölçüyle yan yana ya da üst üste ortalamak demektir. Tinkercad'de önce en az iki şekli birlikte seçersin, sonra L tuşuna basarsın. Şekillerin çevresinde küçük siyah noktalar çıkar. Ortadaki noktaya tıklarsan şekiller tam merkezden hizalanır. Gri görünen nokta, o yönde zaten hizalı olduklarını gösterir. Bu araç sayesinde robotun gövdesi ve başı kaymadan, milimetrik olarak tam ortada durur.",
   "o": "Bir taban şeklinin üstüne küçük bir koni koymak istiyorsun. İkisini birlikte seçip L tuşuna basarsın, orta noktalara tıklarsın ve koni tabanın tam ortasına oturur.",
   "k": "Hizalama, öğretmenin sıradaki öğrencileri düz bir çizgiye dizmesine benzer. Sen gözle uğraşmazsın, Tinkercad senin yerine şekilleri aynı hizaya getirir.",
   "d": {
    "q": "Hizalama düğmesi pasif, yani basılmıyor. Ne yapmalısın?",
    "c": [
     "Programı kapatıp açmalıyım",
     "En az iki şekli birlikte seçmeliyim",
     "Şekli büyütmeliyim"
    ],
    "r": 1,
    "n": "Hizalama şekilleri birbirine göre ayarlar, bu yüzden en az iki şekil seçili olmalıdır."
   },
   "adim": [
    1
   ]
  },
  {
   "b": "Aynalama (M) ve simetri",
   "s": "Aynalama ile simetrik parça yapmayı anladın mı?",
   "a": "Aynalama, bir şeklin aynadaki görüntüsünü oluşturmak demektir. Sol kanadı yaptıysan sağ kanadı baştan çizmen gerekmez. Önce parçayı Ctrl+D ile kopyalarsın. Sonra kopya seçiliyken M tuşuna basarsın ve çıkan oklardan istediğin eksene tıklarsın. Parça ters döner ve iki taraf birebir simetrik olur. Simetri, bir nesneyi ortadan ikiye böldüğünde iki yarının aynı görünmesidir. Simetrik uçak, roket ve robotlar hem güzel görünür hem de dengeli olur.",
   "o": "Robotuna sol kol tasarladın. Kolu Ctrl+D ile kopyalar, M tuşuna basar ve yatay eksendeki oka tıklarsın. Kopyayı gövdenin öbür yanına taşıdığında iki kol tıpatıp aynı olur.",
   "k": "Aynalama, bir kâğıdı ikiye katlayıp içine boya koyarak kelebek yapmaya benzer. Kâğıdı açtığında bir kanadın aynısı öbür tarafta da çıkar.",
   "d": {
    "q": "Uçağının sol kanadını bitirdin. Sağ kanadı en kolay nasıl yaparsın?",
    "c": [
     "Kanadı kopyalayıp M ile aynalarım",
     "Yeni bir kanadı gözle çizerim",
     "Sol kanadı silerim"
    ],
    "r": 0,
    "n": "Kopyalayıp aynalamak, iki kanadın birebir simetrik olmasını sağlar."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "Çalışma düzlemi (W)",
   "s": "Çalışma düzleminin ne olduğunu anladın mı?",
   "a": "Çalışma düzlemi, şekilleri üzerine koyduğun zemin demektir. Normalde bu zemin mavi ızgaralı tabandır. W tuşuna basıp bir kutunun üst ya da yan yüzeyine tıklarsan, o yüzey geçici olarak yeni zemin olur. Artık eklediğin metin ya da şekil doğrudan o yüzeyin üstüne oturur, havada kalmaz. İşin bitince W tuşuna basıp boş bir alana tıklarsın ve normal mavi zemine dönersin. Böylece yüksek yüzeylere bile kolayca parça yerleştirirsin.",
   "o": "Bir kutunun üstüne adını yazmak istiyorsun. W tuşuna basıp kutunun üst yüzeyine tıklarsın, sonra metin şeklini eklersin. Yazı tam kutunun üstüne yapışır.",
   "k": "Çalışma düzlemi, masanın üstüne bir tepsi koyup oyuncaklarını o tepsiye dizmek gibidir. Tepsi neredeyse oyuncaklar oraya konur. İşin bitince tepsiyi kaldırır, yine masaya dönersin.",
   "d": {
    "q": "W tuşuna basıp bir kutunun üst yüzeyine tıkladın. Şimdi ne olur?",
    "c": [
     "Kutu silinir",
     "Kutu iki katına çıkar",
     "O yüzey yeni çalışma zemini olur"
    ],
    "r": 2,
    "n": "W tuşu tıkladığın yüzeyi geçici çalışma düzlemi yapar, yeni şekiller oraya yerleşir."
   },
   "adim": [
    3
   ]
  }
 ],
 "robotik-24": [
  {
   "b": "STL dosyası ve dışa aktarma",
   "s": "STL dosyasının ne olduğunu anladın mı?",
   "a": "Tinkercad'de yaptığın model önce sadece ekranda yaşar. Onu 3D yazıcıya ya da başka bir programa göndermek için ortak bir dosya türüne çevirmen gerekir. Bu dosya türünün adı .STL'dir. Dışa aktarmak, modelini bu dosyaya çevirip bilgisayarına indirmek demektir. Sağ üstteki Dışa Aktar (Export) düğmesine basıp .STL seçeneğini seçersin. İçe aktarmak bunun tersidir: başkasının yaptığı .STL ya da .OBJ modelini Tinkercad'e getirirsin. İndirdiğin dosyayı portfolyona da yükleyebilirsin.",
   "o": "3D anahtarlığını bitirdin. Dışa Aktar düğmesine basıp .STL seçersin ve dosya bilgisayarına iner. Bu dosya artık 3D yazıcıya gitmeye hazırdır.",
   "k": "STL dosyası, mektubunu postaya verirken koyduğun zarf gibidir. Zarf olmadan mektup yola çıkamaz, STL olmadan da modelin yazıcıya ulaşamaz.",
   "d": {
    "q": "Modelini 3D yazıcıya göndermek için hangi dosya türüne dışa aktarırsın?",
    "c": [
     ".MP3",
     ".STL",
     ".JPG"
    ],
    "r": 1,
    "n": ".STL, 3D modelleri yazıcılara ve diğer programlara taşıyan dosya türüdür."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "Dilimleme ve katmanlar",
   "s": "Dilimlemenin ne demek olduğunu anladın mı?",
   "a": "3D yazıcı, Tinkercad dosyasını doğrudan okuyamaz. Önce .STL dosyası Cura ya da PrusaSlicer gibi bir dilimleyici programda açılır. Dilimleyici, modeli ince ince yatay katmanlara böler. Buna dilimleme (slicing) denir. Sonra yazıcının anlayacağı .GCODE kodunu hazırlar. Yazıcının ucu olan nozul, eriyen plastik ipi (filament, PLA) tablaya kat kat sererek modeli aşağıdan yukarıya doğru yapar. Dilimleyicide dolgu oranını da seçersin. Yüzde 15 ile 20 arası dolgu, içi tamamen dolu olmadan sağlam bir parça verir.",
   "o": "Öğretmen ekranında katman kaydırıcısını aşağıdan yukarıya çektiğinde anahtarlığın önce tabanının, sonra üst kısımlarının basıldığını görürsün. Dilimleyici sana baskı süresini de söyler.",
   "k": "Dilimleme, bir ekmeği ince ince dilimlemeye benzer. Yazıcı bu dilimleri tek tek üst üste koyarak ekmeği yeniden kurar gibi modeli oluşturur.",
   "d": {
    "q": "Dilimleyici program modele ne yapar?",
    "c": [
     "İnce katmanlara böler",
     "Rengini değiştirir",
     "Modeli internete yükler"
    ],
    "r": 0,
    "n": "Dilimleyici modeli katmanlara böler ve yazıcının okuyacağı .GCODE kodunu hazırlar."
   },
   "adim": [
    3
   ]
  },
  {
   "b": "Tabana oturma ve destek",
   "s": "Modelin neden tabana değmesi gerektiğini anladın mı?",
   "a": "3D yazıcı plastiği alttan başlayarak kat kat üst üste koyar. Her yeni katman, altındaki katmanın üstüne oturur. Bu yüzden modelinin bir parçası havada duruyorsa yazıcı havaya plastik basamaz ve o parça bozuk çıkar. Dışa aktarmadan önce tüm parçaların gruplandığını ve D tuşuyla tabana indirildiğini kontrol edersin. Çok dışarı taşan çıkıntılar için dilimleyici destek (support) denen geçici ayaklar ekleyebilir. Modelin tablaya sığması için ölçülerini de 4 ile 8 cm civarında tutarsın.",
   "o": "Anahtarlığının üstündeki yıldız tabandan biraz yukarıda kalmış. Yıldızı seçip D tuşuna basarsın, yıldız tabana iner ve baskı sorunsuz olur.",
   "k": "Bu, lego kulesi yapmaya benzer. Bir parçayı alttaki parçalara dayamadan havaya koyamazsın, yere düşer. Yazıcıda da her katmanın altında bir dayanak olmalıdır.",
   "d": {
    "q": "Modelin bir parçası havada kalırsa ne olur?",
    "c": [
     "Yazıcı onu daha hızlı basar",
     "Parça renkli çıkar",
     "Yazıcı havaya plastik basamaz, parça bozulur"
    ],
    "r": 2,
    "n": "Yazıcı her katmanı alttakinin üstüne koyar, altı boş olan parçayı basamaz."
   },
   "adim": [
    1
   ]
  }
 ],
 "robotik-25": [
  {
   "b": "Kapalı devre nedir?",
   "s": "Kapalı devrenin ne olduğunu anladın mı?",
   "a": "Elektrik akımı, kabloların içinde akan görünmez bir enerji akışıdır. LED'in yanması için akım pilin artı (+) ucundan çıkmalı, kablolardan ve devre elemanlarından geçmeli, sonra pilin eksi (-) ucuna geri dönmelidir. Bu kesintisiz yola kapalı devre denir. Yolun bir yerinde kopukluk varsa buna açık devre denir ve LED yanmaz. Buton da tam bunu yapar: basınca yolu birleştirir, bırakınca yolu açar. Tinkercad Circuits'te kırmızı kabloyu artıya, siyah kabloyu eksiye bağlarsın.",
   "o": "Devreni kurup Simülasyonu Başlat'a bastın. Butona tıkladığında yol tamamlanır ve LED yanar. Butonu bıraktığında yol açılır ve LED söner.",
   "k": "Kapalı devre, oyuncak tren rayı gibidir. Ray tam bir halka olursa tren dönüp başladığı yere gelir. Rayın bir parçası eksikse tren yolda kalır.",
   "d": {
    "q": "LED'in yanması için devre nasıl olmalı?",
    "c": [
     "Açık devre olmalı",
     "Kapalı devre olmalı",
     "Pilsiz olmalı"
    ],
    "r": 1,
    "n": "Akım artı uçtan çıkıp eksi uca kesintisiz dönebildiğinde, yani devre kapalıyken LED yanar."
   },
   "adim": [
    2,
    3
   ]
  },
  {
   "b": "LED'in artı ve eksi bacağı",
   "s": "LED'in hangi bacağının nereye bağlandığını anladın mı?",
   "a": "LED, elektrik geçince ışık veren küçük bir lambadır. Ama LED'in bir yönü vardır, akımı sadece tek yönde geçirir. Uzun bacağına anot denir ve artı (+) tarafa bağlanır. Kısa bacağına katot denir ve eksi (-) tarafa bağlanır. Bacakları ters bağlarsan akım geçemez ve LED yanmaz. Bu yüzden devre kurarken önce hangi bacağın uzun olduğuna bakarsın. Tinkercad'de fareyi LED'in bacağının üstüne getirdiğinde bacağın adı da görünür.",
   "o": "Devrende LED yanmadı. LED'i ters çevirip uzun bacağı artı tarafa getirdiğinde LED yanmaya başlar.",
   "k": "LED tek yönlü bir turnike gibidir. Metroda turnikeden sadece bir yönden geçebilirsin. Akım da LED'den sadece uzun bacaktan kısa bacağa doğru geçer.",
   "d": {
    "q": "LED'in uzun bacağı hangi uca bağlanır?",
    "c": [
     "Eksi (-) uca",
     "Hiçbir yere",
     "Artı (+) uca"
    ],
    "r": 2,
    "n": "Uzun bacak anottur ve artı (+) tarafa bağlanır, kısa bacak eksiye gider."
   },
   "adim": [
    2
   ]
  },
  {
   "b": "Direnç neden gerekli?",
   "s": "Direncin LED'i nasıl koruduğunu anladın mı?",
   "a": "Direnç, kablodan geçen akımı azaltan küçük bir parçadır. Pilden gelen akım LED için fazla güçlüdür. Direnç olmazsa LED çok fazla akım alır, önce parlak yanar, sonra bozulup patlayabilir. Bu derste 330Ω (ohm) direnç kullanırsın. 220Ω ile 330Ω arası LED için uygundur. Direnci LED'in bir bacağıyla aynı yola, yani seri bağlarsın. Böylece akım önce dirençten geçip azalır, sonra LED'e ulaşır. Tinkercad'de direnci çıkarırsan simülasyon sana uyarı verir.",
   "o": "9V pil, 330Ω direnç ve LED'i sırayla bağladın, LED güvenle yanıyor. Direnci silip simülasyonu başlattığında Tinkercad bir uyarı gösterir.",
   "k": "Direnç, bahçe hortumunu biraz sıkmaya benzer. Su yine akar ama daha az akar. Böylece küçük bir saksıyı suda boğmazsın.",
   "d": {
    "q": "LED'in önüne direnç koymamızın sebebi nedir?",
    "c": [
     "Fazla akımı sınırlayıp LED'i korumak",
     "LED'i daha çok ısıtmak",
     "Devreyi açık devre yapmak"
    ],
    "r": 0,
    "n": "Direnç akımı azaltır, böylece LED fazla akımla bozulmaz."
   },
   "adim": [
    1,
    3
   ]
  }
 ],
 "robotik-26": [
  {
   "b": "Güç rayları yatay bağlı",
   "s": "Güç raylarının nasıl bağlı olduğunu anladın mı?",
   "a": "Breadboard, lehim yapmadan parçaları takıp çıkarabildiğin delikli bir deney tahtasıdır. İçinde delikleri birbirine bağlayan gizli metal şeritler vardır. Tahtanın üst ve alt kenarında kırmızı (+) ve mavi (-) çizgili uzun sıralar bulunur. Bunlara güç rayı denir. Bir güç rayındaki delikler soldan sağa, yani yatay olarak birbirine bağlıdır. Pilin artı kablosunu kırmızı raya, eksi kablosunu eksi raya takarsın. Böylece o raydaki her delik artı ya da eksi olur.",
   "o": "Pilin artısını kırmızı rayın en soldaki deliğine taktın. Artık o raydaki en sağdaki delik de artıdır. Bu yüzden her LED'e ayrı ayrı pilden kablo çekmen gerekmez.",
   "k": "Güç rayı, apartmanın her katından geçen su borusu gibidir. Boruya bir kez su verirsin, sonra hangi musluğu açarsan aç su gelir.",
   "d": {
    "q": "Breadboard'un kırmızı (+) güç rayındaki delikler nasıl bağlıdır?",
    "c": [
     "Dikey olarak",
     "Yatay olarak",
     "Hiç bağlı değildir"
    ],
    "r": 1,
    "n": "Güç raylarındaki delikler soldan sağa, yani yatay olarak birbirine bağlıdır."
   },
   "adim": [
    1
   ]
  },
  {
   "b": "Ortadaki sütunlar dikey bağlı",
   "s": "Ortadaki deliklerin nasıl bağlı olduğunu anladın mı?",
   "a": "Breadboard'un ortasında harflerle ve sayılarla işaretli delikler vardır. Burada a, b, c, d ve e harfli beş delik aynı sütunda yukarıdan aşağıya, yani dikey olarak birbirine bağlıdır. f'den j'ye kadar olan beşli grup da öyledir. Tahtanın ortasındaki boşluk bu iki tarafı ayırır, yani üstteki beşli grup alttakine bağlı değildir. Aynı beşli sütuna taktığın iki parça birbirine bağlanmış olur. Tinkercad'de fareyi bir deliğin üstüne getirince yeşil yanan delikler birbirine bağlı olanlardır.",
   "o": "LED'in bacağını 10. sütunun a deliğine, direncin ucunu aynı sütunun c deliğine taktın. İkisi aynı beşli gruptadır, bu yüzden kablo olmadan birbirine bağlanırlar.",
   "k": "Ortadaki sütunlar, aynı sıradaki beş arkadaşın el ele tutuşmasına benzer. Sıradaki herkes birbirine bağlıdır, ama koridorun karşısındaki sırayla el ele değildir.",
   "d": {
    "q": "Ortadaki a, b, c, d, e harfli beş delik nasıl bağlıdır?",
    "c": [
     "Aynı sütunda dikey olarak birbirine bağlıdır",
     "Hiçbiri bağlı değildir",
     "Bütün tahtaya bağlıdır"
    ],
    "r": 0,
    "n": "Ortadaki beşli gruplar aynı sütunda dikey bağlıdır, ortadaki boşluk iki tarafı ayırır."
   },
   "adim": [
    2,
    3
   ]
  },
  {
   "b": "LED'i doğru yerleştirmek",
   "s": "LED'i breadboard'a nasıl takman gerektiğini anladın mı?",
   "a": "LED'in iki bacağı farklı yerlere gitmelidir: biri artıya, biri eksiye. İki bacağı aynı dikey beşli sütuna takarsan bacaklar birbirine bağlanır ve akım LED'in içinden geçmez. Buna kısa devre denir, LED yanmaz. Bu yüzden her LED'in bacaklarını yan yana iki farklı sütuna takarsın. Her LED'in önüne kendi 330Ω direncini bağlarsın. Bütün LED'lerin kısa (-) bacaklarını da eksi (GND) rayına götürürsün. Böylece en az 4 LED ile adının baş harfini yapan bir pano kurabilirsin.",
   "o": "Panonda bir LED yanmıyor. Baktığında iki bacağının da 15. sütunda olduğunu görüyorsun. Bir bacağı 16. sütuna kaydırınca LED yanar.",
   "k": "İki bacağı aynı sütuna takmak, bir odanın giriş ve çıkış kapısını aynı yere koymaya benzer. Akım odaya girmeden kısa yoldan çıkar, LED'in içinden hiç geçmez.",
   "d": {
    "q": "LED'in iki bacağı aynı dikey sütuna takılırsa ne olur?",
    "c": [
     "LED daha parlak yanar",
     "LED yanıp söner",
     "Kısa devre olur ve LED yanmaz"
    ],
    "r": 2,
    "n": "Aynı sütundaki iki bacak birbirine bağlanır, akım LED'den geçmez ve LED yanmaz."
   },
   "adim": [
    2,
    3
   ]
  }
 ],
 "robotik-27": [
  {
   "b": "Arduino ve HIGH / LOW",
   "s": "Arduino'nun LED'i nasıl yakıp söndürdüğünü anladın mı?",
   "a": "Arduino UNO, yazdığın koda göre çalışan mini bir bilgisayardır. Kenarında numaralı dijital pinler vardır. Bir pine LED bağlarsın ve önce kodda pinMode ile o pini OUTPUT, yani çıkış yaparsın. Sonra digitalWrite ile pine HIGH dersen 5V gönderir ve LED yanar. LOW dersen 0V gönderir ve LED söner. Pil LED'i sadece sürekli yakar, Arduino ise ne zaman yanıp söneceğine senin kodunla karar verir. LED'lerin eksi uçlarını Arduino'nun GND pinine bağlamayı unutmazsın.",
   "o": "LED'i 3 numaralı pine bağladın. digitalWrite(3, HIGH) yazınca LED yanar, digitalWrite(3, LOW) yazınca LED söner.",
   "k": "Arduino, odanın ışık düğmesine basan bir yardımcı gibidir. Sen kâğıda ne zaman açıp kapatacağını yazarsın, o da tam söylediğin anda basar. HIGH açmak, LOW kapatmaktır.",
   "d": {
    "q": "digitalWrite(3, HIGH) komutu ne yapar?",
    "c": [
     "3. pindeki LED'i söndürür",
     "3. pine 5V gönderip LED'i yakar",
     "Arduino'yu kapatır"
    ],
    "r": 1,
    "n": "HIGH pine 5V gönderir, bu yüzden o pine bağlı LED yanar."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "delay ile bekleme",
   "s": "delay komutunun ne işe yaradığını anladın mı?",
   "a": "Arduino komutları göz açıp kapayıncaya kadar hızlı çalıştırır. Hiç beklemeden yakıp söndürürsen ışığı göremezsin. Bu yüzden delay komutunu kullanırsın. delay, Arduino'ya bir süre bekle demektir. Süre milisaniye cinsinden yazılır ve 1000 milisaniye 1 saniyeye eşittir. Yani delay(1000) bir saniye, delay(200) saniyenin beşte biri kadar bekler. Karaşimşekte LED'ler 200 milisaniye arayla akar. Trafik lambasında kırmızı 10 saniye, sarı 2 saniye, yeşil 10 saniye yanar.",
   "o": "Trafik lambası kodunda kırmızı LED'i yaktıktan sonra delay(10000) yazarsın. Kırmızı ışık 10 saniye yanık kalır, sonra sıra sarıya geçer.",
   "k": "delay, saklambaçta gözünü kapatıp saymak gibidir. Sayma bitene kadar hiçbir şey yapmazsın, sayı bitince oyuna devam edersin.",
   "d": {
    "q": "delay(2000) Arduino'yu ne kadar bekletir?",
    "c": [
     "2 saniye",
     "20 saniye",
     "2 milisaniye"
    ],
    "r": 0,
    "n": "1000 milisaniye 1 saniye olduğu için 2000 milisaniye 2 saniyedir."
   },
   "adim": [
    2,
    3,
    4
   ]
  },
  {
   "b": "setup, loop ve sıralı yakma",
   "s": "setup ve loop bölümlerinin farkını anladın mı?",
   "a": "Arduino kodunun iki ana bölümü vardır. void setup() bölümü program başlarken sadece bir kez çalışır. Pinleri OUTPUT yapma işini burada yaparsın. void loop() bölümü ise sonsuza kadar tekrar tekrar çalışır. Scratch'teki yeşil bayrak setup'a, sürekli tekrarla bloğu loop'a benzer. Karaşimşekte loop içinde 3, 4, 5 ve 6 numaralı pinleri sırayla yakıp söndürürsün. Kodu kısaltmak için for döngüsü kullanılır. Bu döngü pin numarasını 3'ten 6'ya kadar birer birer artırır.",
   "o": "Karaşimşek kodunda loop önce 3. pini yakıp söndürür, sonra 4'ü, 5'i ve 6'yı. 6 bitince loop başa döner ve ışık yeniden baştan akmaya başlar.",
   "k": "setup, sabah okula gitmeden önce çantanı bir kez hazırlamaya benzer. loop ise her ders biter bitmez yeniden çalan zil gibidir, hiç durmaz.",
   "d": {
    "q": "Arduino'da sürekli tekrar eden bölüm hangisidir?",
    "c": [
     "void setup()",
     "pinMode",
     "void loop()"
    ],
    "r": 2,
    "n": "void loop() bölümü program çalıştığı sürece tekrar tekrar çalışır, setup ise bir kez çalışır."
   },
   "adim": [
    2,
    4,
    5
   ]
  }
 ],
 "robotik-28": [
  {
   "b": "Giriş (INPUT) ve çıkış (OUTPUT)",
   "s": "Giriş ve çıkış pinlerinin farkını anladın mı?",
   "a": "Arduino'nun pinleri iki farklı iş yapabilir. Çıkış (OUTPUT) pini dış dünyaya bir şey yaptırır: LED yakar, buzzer öttürür, motor döndürür. Giriş (INPUT) pini ise dış dünyadan bilgi okur: butona basıldı mı, sensör bir şey algıladı mı? Bu derste buton Pin 5'e bağlıdır ve pinMode(5, INPUT) ile giriş yapılır. LED Pin 3'e bağlıdır ve pinMode(3, OUTPUT) ile çıkış yapılır. digitalRead(5) komutu butonu okur, basılıysa 1, değilse 0 verir.",
   "o": "Kapı zili buna güzel bir örnektir. Düğme giriştir, zil sesi çıkıştır. Sen düğmeye basınca bilgi içeri girer, zil de ses çıkarır.",
   "k": "Giriş kulak, çıkış ağız gibidir. Kulağın dışarıdan bir ses duyar, ağzın da buna cevap verir. Arduino da butonu dinler, LED ile cevap verir.",
   "d": {
    "q": "Aşağıdakilerden hangisi bir giriş (INPUT) elemanıdır?",
    "c": [
     "LED",
     "Buton",
     "Buzzer"
    ],
    "r": 1,
    "n": "Buton dış dünyadan bilgi verir, LED ve buzzer ise çıkış elemanıdır."
   },
   "adim": [
    1
   ]
  },
  {
   "b": "if / else karar yapısı",
   "s": "if / else ile nasıl karar verildiğini anladın mı?",
   "a": "if / else, Arduino'nun karar vermesini sağlayan bir yapıdır. if eğer, else değilse demektir. Kodda şöyle düşünürsün: eğer Pin 5 okunduğunda 1 ise, yani butona basılmışsa, Pin 3'ü HIGH yap ve LED'i yak. Değilse Pin 3'ü LOW yap ve LED'i söndür. Arduino bu soruyu loop içinde çok sık sorar. Bu yüzden butona bastığın anda LED yanar, bıraktığın anda söner. Bu, Scratch'teki eğer ise, değilse bloğunun aynısıdır.",
   "o": "Kod if (digitalRead(5) == 1) diye başlar. Butona basılı tuttuğunda koşul doğru olur ve LED yanar. Bıraktığında else bölümü çalışır ve LED söner.",
   "k": "if / else, kapıdaki görevli gibidir. Görevli bileti var mı diye sorar. Varsa içeri alır, yoksa almaz. Arduino da butona basıldı mı diye sorar ve cevaba göre LED'i yakar ya da söndürür.",
   "d": {
    "q": "Butona basılmadığında hangi bölüm çalışır?",
    "c": [
     "else (değilse) bölümü",
     "if (eğer) bölümü",
     "Hiçbir bölüm çalışmaz"
    ],
    "r": 0,
    "n": "Butona basılmayınca koşul yanlış olur ve else bölümü çalışarak LED'i söndürür."
   },
   "adim": [
    2,
    3,
    4
   ]
  },
  {
   "b": "Pull-down direnç",
   "s": "Pull-down direncin neden gerektiğini anladın mı?",
   "a": "Butona basılmadığında pin hiçbir yere bağlı değilse Arduino kararsız kalır. Bazen 1, bazen 0 okur ve LED kendi kendine yanıp söner. Bunu önlemek için pull-down direnç kullanırsın. Bu derste 10KΩ direnç, buton pinini GND'ye bağlar. Butona basılmadığında pin bu direnç üzerinden GND'ye gider ve kesin olarak 0 okur. Butona basınca 5V gelir ve pin 1 okur. Böylece Arduino her zaman net bir cevap alır. LED için ise ayrıca 330Ω direnç kullanırsın.",
   "o": "Devrende butona dokunmadan LED rastgele yanıp sönüyor. 10KΩ direncin GND'ye bağlı olmadığını fark edip bağladığında LED sadece butona basınca yanar.",
   "k": "Pull-down direnç, kapıyı kapalı tutan bir yay gibidir. Kimse itmediğinde yay kapıyı hep kapalı tutar, yani 0. Sen itince kapı açılır, yani 1. Yay olmasa kapı rüzgârda gelişigüzel sallanırdı.",
   "d": {
    "q": "Butona basmadığın halde LED rastgele yanıp sönüyorsa neyi kontrol etmelisin?",
    "c": [
     "LED'in rengini",
     "Simülasyon hızını",
     "10KΩ direncin GND'ye bağlı olup olmadığını"
    ],
    "r": 2,
    "n": "Pull-down direnç pini GND'ye bağlar, bağlı değilse pin kararsız kalır ve LED rastgele yanar."
   },
   "adim": [
    1,
    4
   ]
  }
 ],
 "robotik-29": [
  {
   "b": "PIR sensör nasıl çalışır?",
   "s": "PIR sensörünün hareketi nasıl algıladığını anladın mı?",
   "a": "PIR, pasif kızılötesi hareket sensörü demektir. İnsanlar ve hayvanlar vücutlarından gözle göremediğimiz bir ısı yayar. Buna kızılötesi ışık denir. PIR sensörü bu ısıdaki değişimi algılar. Önünden biri geçince sinyal pininden 1 (HIGH) gönderir, hareket yoksa 0 gönderir. Sensörün 3 bacağı vardır: Güç 5V'a, Toprak GND'ye, Sinyal ise Pin 5'e bağlanır. Simülasyonda sensöre tıklayıp çıkan yeşil noktayı hareket ettirerek birinin geçtiğini taklit edersin.",
   "o": "Apartman koridorlarındaki otomatik lambalar hareket sensörü kullanır. Yaklaştığında lamba yanar, kimse yokken söner.",
   "k": "PIR sensörü, karanlıkta sıcaklığı hisseden bir yılan gibidir. Göremese bile yanından sıcak bir canlı geçtiğinde bunu fark eder.",
   "d": {
    "q": "PIR sensörü neyi algılar?",
    "c": [
     "Canlıların yaydığı ısı değişimini",
     "Sesin yüksekliğini",
     "Odanın rengini"
    ],
    "r": 0,
    "n": "PIR sensörü canlıların yaydığı kızılötesi ısıdaki değişimi algılar."
   },
   "adim": [
    1,
    3
   ]
  },
  {
   "b": "Sensör de buton gibi 1 ve 0",
   "s": "Sensörün de buton gibi 1 ve 0 gönderdiğini anladın mı?",
   "a": "Geçen hafta butonu digitalRead ile okumuştun. PIR sensörü de tıpkı buton gibi çalışır: hareket varsa 1, yoksa 0 gönderir. Tek fark, butona senin basman, sensörün ise kendiliğinden algılamasıdır. Bu yüzden aynı kalıbı kullanırsın. pinMode(5, INPUT) ile sensör pinini giriş yaparsın. Kodda eğer digitalRead(5) == 1 ise diye sorarsın. Cevap evetse LED (Pin 3) ve Buzzer (Pin 4) HIGH olur. Buzzer, elektrik gelince bip sesi çıkaran küçük bir parçadır.",
   "o": "Alarm kodunda hareket algılanınca LED ve Buzzer HIGH olur, 200 ms bekler, sonra LOW olur ve yine 200 ms bekler. Bu tekrarlanınca ışık yanıp söner ve bip bip sesi gelir.",
   "k": "Buton, kapıyı sen çalınca öten zil gibidir. PIR sensörü ise kapıya biri yaklaşınca kendi kendine öten zil gibidir. İkisi de Arduino'ya aynı haberi verir: 1 ya da 0.",
   "d": {
    "q": "PIR sensörü hareket algıladığında Arduino'ya ne gönderir?",
    "c": [
     "0",
     "1 (HIGH)",
     "100"
    ],
    "r": 1,
    "n": "Hareket varken sensör tıpkı basılı buton gibi 1 (HIGH) sinyali gönderir."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "else ile alarmı susturmak",
   "s": "Alarmın nasıl sustuğunu anladın mı?",
   "a": "Bir alarm sadece çalmayı değil, susmayı da bilmelidir. Bunun için if / else yapısının else (değilse) bölümünü kullanırsın. Hareket yoksa else bölümü çalışır. Burada hem LED'i hem Buzzer'ı LOW yapman gerekir. Sadece LED'i kapatıp Buzzer'ı unutursan, hareket bitse bile buzzer ötmeye devam eder. Kodu yazınca simülasyonda hareketi durdurup alarmın sustuğunu mutlaka test edersin. Hareket varken çalan, yokken susan alarm doğru çalışıyor demektir.",
   "o": "Buzzer hiç susmuyor. else bölümüne baktığında sadece digitalWrite(3, LOW) olduğunu görüyorsun. Altına digitalWrite(4, LOW) eklersin ve alarm hareket bitince susar.",
   "k": "else bölümü, oyun bitince ışığı ve müziği kapatan görevli gibidir. Görevli sadece ışığı kapatıp müziği unutursa, salon boş olsa bile müzik çalmaya devam eder.",
   "d": {
    "q": "Hareket bittiği halde buzzer susmuyorsa sorun büyük ihtimalle nerededir?",
    "c": [
     "Buzzer'ın rengi yanlıştır",
     "PIR sensörü çok büyüktür",
     "else bölümünde Buzzer LOW yapılmamıştır"
    ],
    "r": 2,
    "n": "Hareket yokken else bölümü çalışır, Buzzer orada LOW yapılmazsa ötmeye devam eder."
   },
   "adim": [
    2,
    4,
    5
   ]
  }
 ],
 "robotik-30": [
  {
   "b": "Ultrasonik sensör ve yankı",
   "s": "Ultrasonik sensörün mesafeyi nasıl ölçtüğünü anladın mı?",
   "a": "HC-SR04 ultrasonik sensörü, iki göze benzeyen parçasıyla mesafe ölçer. Trig pini insan kulağının duyamayacağı bir ses dalgası gönderir. Ses bir engele çarpar ve yankı olarak geri döner. Echo pini bu yankının ne kadar sürede döndüğünü ölçer. Engel yakınsa yankı çabuk, uzaksa geç gelir. Kod bu süreyi santimetreye çevirir: uzaklik = sure / 29.1 / 2. Sonda ikiye bölünür, çünkü ses engele gidip geri döner, yani yolu iki kez yapar.",
   "o": "Simülasyonda sensöre tıklayıp mavi engel noktasını 5 cm'den 60 cm'ye sürüklersin. Engel uzaklaştıkça yankı daha geç döner ve ölçülen cm değeri büyür.",
   "k": "Bu, bir mağarada seslenip yankıyı beklemeye benzer. Duvar yakınsa sesin hemen geri gelir, uzaksa biraz bekledikten sonra gelir. Yarasalar da yollarını böyle bulur.",
   "d": {
    "q": "Ultrasonik sensörde ses dalgasını gönderen pin hangisidir?",
    "c": [
     "Echo",
     "GND",
     "Trig"
    ],
    "r": 2,
    "n": "Trig ses dalgasını gönderir, Echo ise yankının dönüş süresini ölçer."
   },
   "adim": [
    1,
    3,
    4
   ]
  },
  {
   "b": "Kademeli if / else if",
   "s": "Kademeli koşulların nasıl çalıştığını anladın mı?",
   "a": "Park sensöründe sadece iki durum yoktur, mesafeye göre birçok durum vardır. Bunun için if / else if zinciri kullanırsın. else if, değilse eğer demektir. Arduino koşulları yukarıdan aşağıya sırayla sorar ve ilk doğru olanı çalıştırır. Uzaklık 10 cm'den küçükse tüm LED'ler yanar ve buzzer sürekli öter. Değilse ve 20 cm'den küçükse 3 LED yanar, hızlı bip gelir. 30 cm'den küçükse 2 LED, 40 cm'den küçükse 1 LED yanar ve bip yavaşlar.",
   "o": "Engel 25 cm uzakta. Arduino önce 10'dan küçük mü diye sorar, hayır. 20'den küçük mü, hayır. 30'dan küçük mü, evet. Böylece 2 LED yanar ve orta hızda bip gelir.",
   "k": "Kademeli koşul, merdivenden aşağı inmeye benzer. Engel yaklaştıkça bir alt basamağa inersin ve her basamakta biraz daha fazla ışık yanar, ses biraz daha hızlanır.",
   "d": {
    "q": "Engel 15 cm uzaktaysa park sensörü ne yapar?",
    "c": [
     "3 LED yakar ve hızlı bip sesi verir",
     "Hiçbir LED yakmaz",
     "Tüm LED'leri yakar ve sürekli öter"
    ],
    "r": 0,
    "n": "15, 10'dan küçük değildir ama 20'den küçüktür, bu yüzden ikinci koşul çalışır."
   },
   "adim": [
    2,
    3
   ]
  },
  {
   "b": "Seri Monitör ile değeri görmek",
   "s": "Seri Monitörün ne işe yaradığını anladın mı?",
   "a": "Sensörün ölçtüğü sayıyı gözünle görmek istersin. Bunun için Seri Monitör kullanırsın. Seri Monitör, Arduino'nun sana yazı ve sayı gönderdiği küçük bir mesaj penceresidir. Kodda setup içinde Serial.begin(9600) ile bu bağlantıyı başlatırsın. loop içinde Serial.println(uzaklik) yazınca ölçülen cm değeri her seferinde yeni bir satırda görünür. Böylece kodun doğru çalışıp çalışmadığını kontrol edersin. Mesafe hep 0 görünüyorsa Trig ve Echo pin numaralarının kodla aynı olup olmadığına bakarsın.",
   "o": "Seri Monitörü açıp engeli yaklaştırdığında sayıların 45, 30, 18, 8 diye küçüldüğünü görürsün. Böylece sensörün gerçekten ölçtüğünden emin olursun.",
   "k": "Seri Monitör, Arduino'nun sana not yazdığı bir defter gibidir. Arduino ne ölçtüyse deftere yazar, sen de okuyup neler olduğunu anlarsın.",
   "d": {
    "q": "Ölçülen mesafeyi Seri Monitöre yazdıran komut hangisidir?",
    "c": [
     "delay(uzaklik)",
     "Serial.println(uzaklik)",
     "pinMode(uzaklik)"
    ],
    "r": 1,
    "n": "Serial.println, içine yazdığın değeri Seri Monitörde yeni bir satıra yazar."
   },
   "adim": [
    2,
    4,
    5
   ]
  }
 ],
 "robotik-31": [
  {
   "b": "DC motor ve dönüş yönü",
   "s": "DC motorun yönünü nasıl değiştirdiğini anladın mı?",
   "a": "DC motor, elektrik verdiğin sürece durmadan dönen bir motordur. Tekerlekler ve vantilatörler DC motor kullanır. Bu derste motorun iki kontrol hattı Pin 5 ve Pin 6'ya bağlıdır. Pin 5'i HIGH, Pin 6'yı LOW yaparsan motor bir yöne, yani ileri döner. Tersini yaparsan, yani Pin 5 LOW ve Pin 6 HIGH olursa motor geri döner. Elektriğin geliş yönünü değiştirerek dönüş yönünü değiştirmiş olursun. Kodda her yönü delay(3000) ile 3 saniye çalıştırırsın.",
   "o": "Kodda önce digitalWrite(5, HIGH) ve digitalWrite(6, LOW) yazarsın, motor 3 saniye ileri döner. Sonra değerleri ters çevirirsin, motor 3 saniye geri döner.",
   "k": "DC motor bir fırıldak gibidir. Bir taraftan üflersen bir yöne, öbür taraftan üflersen ters yöne döner. Arduino da elektriği hangi taraftan vereceğine karar verir.",
   "d": {
    "q": "Pin 5 LOW ve Pin 6 HIGH yapılırsa DC motor ne yapar?",
    "c": [
     "Durur ve bir daha çalışmaz",
     "Ters yöne, yani geri döner",
     "Servo gibi 90 dereceye gider"
    ],
    "r": 1,
    "n": "Pinlerin değerini ters çevirmek, motorun dönüş yönünü de ters çevirir."
   },
   "adim": [
    1,
    2,
    4
   ]
  },
  {
   "b": "PWM ile hız ayarı",
   "s": "Motorun hızını nasıl ayarladığını anladın mı?",
   "a": "Motorun sadece yönünü değil, hızını da ayarlayabilirsin. Bunun için analogWrite komutunu kullanırsın. analogWrite(pin, değer) yazarken değere 0 ile 255 arasında bir sayı verirsin. 0 motoru durdurur, 128 orta hızda, 255 tam hızda döndürür. Buna PWM denir. Arduino elektriği çok hızlı açıp kapatarak motora daha az ya da daha çok güç verir. Bu iş için yanında dalga (~) işareti olan PWM destekli pinler gerekir, Pin 5 ve 6 bunlardandır.",
   "o": "Kodda analogWrite(5, 100) motoru yavaş döndürür. analogWrite(6, 200) ise motoru ters yönde daha hızlı döndürür.",
   "k": "PWM, bisiklet pedalına ne kadar güçlü bastığına benzer. Hafif basarsan yavaş gidersin, tüm gücünle basarsan hızlanırsın. 0 hiç basmamak, 255 tüm gücünle basmaktır.",
   "d": {
    "q": "analogWrite ile DC motoru tam hızda döndürmek için hangi değeri yazarsın?",
    "c": [
     "0",
     "128",
     "255"
    ],
    "r": 2,
    "n": "255 en yüksek değerdir ve motoru tam hızda döndürür, 0 ise durdurur."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "Servo motor ve açı",
   "s": "Servo motorun açıyla nasıl çalıştığını anladın mı?",
   "a": "Servo motor sürekli dönmez, söylediğin açıya gidip orada durur. 0° ile 180° arasında istediğin konuma gelebilir. Otopark bariyeri ve robot kolu gibi tam bir konumda durması gereken işlerde servo kullanılır. Kodda önce Servo.h kütüphanesini eklersin. Kütüphane, hazır komutlar içeren yardımcı bir dosyadır. Servoyu Pin 7'ye bağlarsın ve servo_7.write(90) gibi bir komutla açıyı söylersin. Servonun kırmızı kablosu 5V'a, kahverengi ya da siyah kablosu GND'ye bağlanmalıdır.",
   "o": "Kodda servo_7.write(0) bariyeri kapalı tutar, servo_7.write(90) bariyeri dik açar. 45° ya da 135° yazarak kolun arada durduğunu da görebilirsin.",
   "k": "Servo motor, saatin akrebi gibidir. Ona üçü göster dersen tam üçe gelir ve orada bekler. DC motor ise durmadan dönen bir dönme dolap gibidir.",
   "d": {
    "q": "Otopark bariyerini tam 90 derece açmak için hangi motor uygundur?",
    "c": [
     "Servo motor",
     "DC motor",
     "Buzzer"
    ],
    "r": 0,
    "n": "Servo motor istenen açıya gidip durur, DC motor ise sürekli döner."
   },
   "adim": [
    2,
    3,
    4,
    5
   ]
  }
 ],
 "robotik-32": [
  {
   "b": "Micro:bit kartını tanımak",
   "s": "Micro:bit kartının nelerden oluştuğunu anladın mı?",
   "a": "BBC Micro:bit, Arduino gibi kod yazarak çalıştırdığın küçük bir cep bilgisayarıdır. Üzerinde 25 LED'den oluşan 5×5 bir ekran vardır. Bu ekranda simge ve kayan yazı gösterebilirsin. Ayrıca A ve B adında iki buton ile sıcaklık, pusula ve ivme sensörleri bulunur. İvme sensörü kartın sallandığını anlar. Ekran sadece İngilizce harfleri gösterir. Bu yüzden Ü, İ, Ş, Ç, Ö, Ğ yerine U, I, S, C, O, G yazarsın, yoksa o harfler boşluk olarak çıkar.",
   "o": "Ekrana GÜNAYDIN yazdırmak istiyorsun ama Ü harfi boş çıkıyor. Bunun yerine GUNAYDIN yazınca kelime ekranda eksiksiz kayar.",
   "k": "Micro:bit, içinde küçük bir ışık panosu, iki düğmesi ve hisleri olan cep boyutunda bir robot beyni gibidir. Arduino'nun kuzenidir, benzer işleri farklı bir kartla yapar.",
   "d": {
    "q": "Micro:bit'in ekranında kaç tane LED vardır?",
    "c": [
     "10",
     "25",
     "100"
    ],
    "r": 1,
    "n": "Ekran 5 satır ve 5 sütundan oluşur, 5 kere 5 de 25 eder."
   },
   "adim": [
    1,
    2
   ]
  },
  {
   "b": "Başlangıçta ve süresiz",
   "s": "Başlangıçta ve süresiz blokları arasındaki farkı anladın mı?",
   "a": "Micro:bit'te kodun iki ana bloğu vardır. Başlangıçta (on start) bloğu, kart açıldığında sadece bir kez çalışır. Kalp simgesini ve MERHABA yazısını buraya koyarsın. Süresiz (forever) bloğu ise durmadan tekrar tekrar çalışır. Butonları kontrol etmek gibi sürekli yapılması gereken işleri buraya koyarsın. Bu bloklar Arduino'daki void setup() ve void loop() ile aynı görevi yapar. Yani kart değişse de kodlama mantığı aynı kalır.",
   "o": "Başlangıçta bloğuna kalp simgesi koydun. Kart açılınca kalp bir kez görünür. Süresiz bloğuna koyduğun buton kontrolü ise kart açık kaldığı sürece çalışmaya devam eder.",
   "k": "Başlangıçta bloğu, sınıfa girince öğretmene bir kez günaydın demek gibidir. Süresiz bloğu ise ders boyunca tahtayı izlemek gibidir, hiç durmaz.",
   "d": {
    "q": "Micro:bit'teki süresiz bloğu Arduino'da hangisine benzer?",
    "c": [
     "void setup()",
     "delay()",
     "void loop()"
    ],
    "r": 2,
    "n": "Süresiz bloğu da void loop() gibi durmadan tekrar tekrar çalışır."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "A ve B butonlarıyla etkileşim",
   "s": "A ve B butonlarıyla kartı nasıl yönettiğini anladın mı?",
   "a": "Etkileşim, kartın senin yaptığın bir şeye cevap vermesidir. Micro:bit'te bunun için A ve B butonlarını kullanırsın. Süresiz bloğunun içine eğer A düğmesine basıldı mı ise bloğunu koyarsın. Cevap evetse ekranda gülen yüz simgesi gösterirsin. B için de aynı bloğu kurar, yıldız simgesi gösterirsin. Bu, Arduino'da butonu if ile kontrol etmenin aynısıdır. İstersen B'ye basınca 1 ile 6 arasında rastgele bir sayı göstererek zar da yapabilirsin.",
   "o": "Simülatörde A'ya tıkladığında ekranda gülen yüz, B'ye tıkladığında yıldız belirir. Böylece kart hangi butona bastığını anlar ve ona göre cevap verir.",
   "k": "A ve B butonları, oyun kumandasının tuşları gibidir. Hangi tuşa basarsan oyundaki karakter ona göre hareket eder. Micro:bit de bastığın tuşa göre farklı bir resim gösterir.",
   "d": {
    "q": "A'ya basınca gülen yüz göstermek için eğer A düğmesine basıldı mı bloğunu nereye koyarsın?",
    "c": [
     "Süresiz bloğunun içine",
     "Hiçbir bloğun içine koymam",
     "Sadece başlangıçta bloğuna"
    ],
    "r": 0,
    "n": "Butona her an basılabileceği için kart bunu süresiz bloğunda sürekli kontrol etmelidir."
   },
   "adim": [
    3,
    5
   ]
  }
 ],
 "dijital-10": [
  {
   "b": "Tuzak pencere nedir?",
   "s": "Tuzak pencereyi nasıl tanıyacağını anladın mı?",
   "a": "Tuzak pencere, seni kandırıp bir yere tıklatmak isteyen sahte bir kutudur. Onu üç ipucundan tanırsın: seni acele ettirir, bedava bir şey vaat eder ya da adın, adresin gibi bilgini ister. Böyle bir pencere görünce içindeki hiçbir düğmeye basmazsın, “Kapat” yazsa bile. Sekmeyi Ctrl + W ile kapatırsın ve hemen bir büyüğüne söylersin. Bu önemli, çünkü tek bir tıklama bilgisayarına zarar verebilir ya da bilgini yabancılara verebilir.",
   "o": "Oyun oynarken “Telefon kazandın! Adresini yaz.” diye bir kutu açıldı. Hiç çekilişe katılmadın, üstelik bilgini istiyor. Bu bir tuzak, sekmeyi kapatıp öğretmenine söylersin.",
   "k": "Tuzak pencere, sokakta “Gel, bedava telefon!” diyen bir yabancı gibidir. Ona gitmezsin, uzaklaşır ve büyüğüne haber verirsin. Ekranda da aynısını yaparsın.",
   "d": {
    "q": "Ekranda “Bilgisayarında 99 virüs var! HEMEN TIKLA” yazıyor. Ne yaparsın?",
    "c": [
     "Hemen tıklarım",
     "Sekmeyi kapatıp büyüğüme söylerim",
     "Adımı yazıp yardım isterim"
    ],
    "r": 1,
    "n": "Acele ettiren pencere tuzaktır; düğmesine basmadan sekmeyi kapatmak ve büyüğe söylemek en güvenli yoldur."
   },
   "adim": []
  },
  {
   "b": "Açık ifadeyle arama",
   "s": "Arama kutusuna nasıl açık yazılacağını anladın mı?",
   "a": "Arama yaparken ne istediğini ne kadar açık yazarsan o kadar doğru sonuç gelir. Sadece “oyun” yazarsan binlerce farklı şey çıkar ve kafan karışır. “4. sınıf matematik oyunu” yazarsan aradığına hızlıca ulaşırsın. Sonuçlar gelince hemen tıklamazsın, önce adresi okursun. Üstünde “Sponsorlu” yazan sonuçlar reklamdır, onları geçersin. Bu derste “TÜBİTAK gezegenler” yazıp adresinde tubitak.gov.tr olan sayfayı seçtin. Adresi okumak, doğru ve güvenilir sayfaya girmeni sağlar.",
   "o": "Gezegen ödevi için sadece “gezegen” yerine “TÜBİTAK gezegenler” yazarsın. Sonra “Sponsorlu” olanları geçip adresinde tubitak.gov.tr olan sayfayı açarsın.",
   "k": "Arama motoru, markette sana yardım eden bir görevli gibidir. “Bir şey istiyorum” dersen ne getireceğini bilemez. “Çikolatalı süt” dersen seni doğru rafa götürür.",
   "d": {
    "q": "Hangisi daha açık bir arama ifadesidir?",
    "c": [
     "oyun",
     "ödev",
     "4. sınıf matematik oyunu"
    ],
    "r": 2,
    "n": "Kimin için ve ne istediğini söylediği için “4. sınıf matematik oyunu” en doğru sonucu getirir."
   },
   "adim": []
  },
  {
   "b": "Güvenli indirme",
   "s": "Bir dosyayı nereden indirmen gerektiğini anladın mı?",
   "a": "Bir programı ya da dosyayı her yerden indirmeyiz, sadece kendi resmi sitesinden alırız. İndirmeden önce mutlaka bir büyüğe sorarız. Bazı sayfalarda kocaman, yanıp sönen “İNDİR” düğmeleri olur; bunlar çoğu zaman reklamdır ve zararlı program getirebilir. Virüs koruma programı bilgisayarı korumaya çalışan bir bekçidir ama her tehlikeyi durduramaz, o yüzden biz de dikkatli oluruz. Bu derste güvenli indirmeyi öğretmenin ekranında izledin, kendi bilgisayarına bir şey indirmedin.",
   "o": "Scratch'i indirmek gerekirse scratch.mit.edu adresindeki indirme sayfası kullanılır. Başka bir sitede gördüğün yanıp sönen dev düğmeye basmazsın.",
   "k": "Ekmeği fırından alırız, yolda bulduğumuz ekmeği yemeyiz. Program da öyledir: onu yapanın kendi sitesinden, büyüğüne sorarak alırsın.",
   "d": {
    "q": "Bir sayfada iki İNDİR düğmesi var, biri kocaman ve yanıp sönüyor. Ne yaparsın?",
    "c": [
     "Büyüğüme sorar, resmi siteden indiririm",
     "Kocaman olana basarım",
     "İkisine de basarım"
    ],
    "r": 0,
    "n": "Yanıp sönen dev düğme reklam olabilir; doğru yol büyüğe sorup programı resmi sitesinden almaktır."
   },
   "adim": []
  }
 ],
 "dijital-11": [
  {
   "b": "Yapay zekâ nedir?",
   "s": "Yapay zekânın sihir değil, tahmin olduğunu anladın mı?",
   "a": "Yapay zekâ, bilgisayarın örneklere bakarak tahmin yapmasıdır. İçinde sihir yoktur, bilgisayar aslında gerçekten “bilmez”. Çok sayıda örnek görür ve yeni bir şey gelince onun en çok neye benzediğini tahmin eder. Telefonun yüzünü tanıması, fotoğraftaki kediyi bulması ya da söylediğin şarkıyı tanıması böyle çalışır. Bu derste AI for Oceans'ta makine, gösterdiğin resimlere bakıp “Balık” ya da “Balık değil” diye tahmin yaptı.",
   "o": "Telefonun kilidi yüzünle açılıyor. Telefon seni aslında tanımıyor; daha önce gördüğü yüz örneklerine bakıp bu yüzün sana ait olduğunu tahmin ediyor.",
   "k": "Yapay zekâ, çok resim görmüş bir tahmin ustası gibidir. Bir şeye bakar ve “Bu, gördüklerimden en çok kediye benziyor” der. Bilmez, benzetir.",
   "d": {
    "q": "Yapay zekâ bir fotoğraftaki kediyi nasıl bulur?",
    "c": [
     "Sihirle bulur",
     "Gördüğü örneklere benzeterek tahmin eder",
     "Kediyi gerçekten tanıyıp sever"
    ],
    "r": 1,
    "n": "Yapay zekâ sihir yapmaz; daha önce gördüğü örneklere bakarak tahmin eder."
   },
   "adim": []
  },
  {
   "b": "Veri ve öğrenme",
   "s": "Makinenin örneklerden nasıl öğrendiğini anladın mı?",
   "a": "Makineye gösterdiğimiz örneklere veri denir. Binlerce kedi fotoğrafı ya da binlerce el yazısı rakam birer veridir. Makine çok örnek görünce bu örneklerdeki ortak şeyi yakalar; buna öğrenme diyoruz. Örnekler ne kadar çok ve doğruysa makine o kadar iyi öğrenir. Bu derste sen de makineye en az 20 resim gösterip her birine “Balık” ya da “Balık değil” dedin. Senin verdiğin cevaplar makinenin verisi oldu.",
   "o": "Bebek önce her hayvana “kedi” der. Çok kedi ve köpek gördükçe ikisini ayırmayı öğrenir. Makine de AI for Oceans'ta senin örneklerinden balığı ayırmayı öğrendi.",
   "k": "Veri, makinenin ders kitabı gibidir. Kitapta ne kadar çok ve doğru örnek varsa öğrenci o kadar iyi öğrenir. Makine de gördüğü örneklerle öğrenir.",
   "d": {
    "q": "AI for Oceans'ta makineye daha iyi öğretmek için ne yaparsın?",
    "c": [
     "Hiç örnek göstermem",
     "Sadece iki örnek gösteririm",
     "Çok sayıda doğru örnek gösteririm"
    ],
    "r": 2,
    "n": "Makine çok sayıda doğru örnekten ortak şeyi yakalayarak daha iyi öğrenir."
   },
   "adim": []
  },
  {
   "b": "Tahmin ve hata",
   "s": "Yapay zekânın neden yanılabildiğini anladın mı?",
   "a": "Yapay zekâ sadece gördüğü örnekleri bilir. Hiç görmediği bir şeyle karşılaşınca yine de bir tahmin yapar ve bu tahmin yanlış olabilir. Az örnekle öğrendiyse ya da örneklerde hata varsa daha sık yanılır. Bu yüzden makinenin söylediğini her zaman doğru kabul etmeyiz, sonucuna dikkatle bakarız. Bu derste makinenin denizi temizlerken bazı tahminlerde doğru, bazılarında yanlış olduğunu gördün ve birer tanesini kâğıdına yazdın.",
   "o": "Makineye hiç denizanası göstermedin. Denizanası görünce onu çöp sanıp yanlış tahmin edebilir, çünkü öyle bir şeyi hiç görmedi.",
   "k": "Hayatında hiç zürafa görmemiş biri, ilk kez zürafa görünce “Uzun boyunlu bir at” diyebilir. Makine de görmediği şeyi bildiği bir şeye benzetir ve yanılır.",
   "d": {
    "q": "Makine hiç görmediği bir hayvanı neden yanlış adlandırabilir?",
    "c": [
     "Çünkü sadece gördüğü örnekleri bilir",
     "Çünkü bilerek yalan söyler",
     "Çünkü bilgisayar bozuktur"
    ],
    "r": 0,
    "n": "Makine yalnızca gördüğü örneklerden öğrenir, hiç görmediği şeyde tahmini yanlış olabilir."
   },
   "adim": []
  }
 ],
 "dijital-12": [
  {
   "b": "Görünmez asistan nedir?",
   "s": "Görünmez asistanın ne olduğunu anladın mı?",
   "a": "Görünmez asistan, arka planda sessizce çalışan ve çoğu zaman fark etmediğimiz yapay zekâdır. Robot gibi bir şekli yoktur, telefonun, televizyonun ya da haritanın içinde çalışır. Onu fark etmek için kendine şunu sorarsın: Bu şey benden öğreniyor ve tahmin ediyor mu? Cevap evetse içinde yapay zekâ vardır. Yazarken sıradaki kelimeyi öneren klavye ya da fotoğrafları yüzlere göre ayıran galeri buna örnektir. Bu derste Yapay Zekâ Avı'nda kartları bu soruyla ayırdın.",
   "o": "Telefonda “Yarın okula” yazınca klavye “gidiyorum” kelimesini öneriyor. Bu, senin yazdıklarından öğrenen görünmez bir asistandır.",
   "k": "Görünmez asistan, perdenin arkasında çalışan sessiz bir yardımcı gibidir. Onu görmezsin ama yaptığı işi görürsün. İşi görünce “Burada bir yardımcı var” dersin.",
   "d": {
    "q": "Bir şeyin içinde yapay zekâ olup olmadığını nasıl anlarsın?",
    "c": [
     "Robot şeklinde mi diye bakarım",
     "Benden öğrenip tahmin ediyor mu diye bakarım",
     "Pahalı mı diye bakarım"
    ],
    "r": 1,
    "n": "Öğreniyor ve tahmin ediyorsa içinde yapay zekâ vardır; şekli ya da fiyatı bunu göstermez."
   },
   "adim": [
    8,
    9
   ]
  },
  {
   "b": "Öneri sistemi nasıl çalışır?",
   "s": "Öneri sisteminin sana nasıl video seçtiğini anladın mı?",
   "a": "Öneri sistemi, izlediklerine bakıp beğeneceğin şeyi tahmin eden yapay zekâdır. Seni gerçekten tanımaz, sadece neye tıkladığını sayar. Hangi türden çok izlediysen ona benzer şeyler önerir. Öneri Makinesi'nde 5 video seçince makine türleri saydı ve en uzun çubuktaki türden öneriler getirdi. Önerilere tıkladıkça hep aynı türü göstermeye devam etti. Bu yüzden önerilere körü körüne uymayız: yapay zekâ önerir, kararı biz veririz.",
   "o": "Üç kedi videosu izledin. Dördüncü öneri büyük ihtimalle yine bir kedi videosu olur, çünkü makine senin kedi sevdiğini tahmin eder.",
   "k": "Öneri sistemi, en son ne yediğini hatırlayan bir garson gibidir. Hep makarna yediysen yine makarna getirir. Ama başka bir şey istersen söylemek senin elinde.",
   "d": {
    "q": "Öneri Makinesi sana neye bakarak video önerdi?",
    "c": [
     "Adına ve yaşına",
     "Rastgele seçti",
     "Tıkladığın videoların türüne"
    ],
    "r": 2,
    "n": "Makine seni sadece tıkladıklarından tanır, en çok seçtiğin türe benzer videolar önerir."
   },
   "adim": [
    2,
    3,
    4,
    5,
    6,
    7
   ]
  },
  {
   "b": "Yüz tanıma ve sesli asistan",
   "s": "Yüz tanıma ve sesli asistanın ne yaptığını anladın mı?",
   "a": "Yüz tanıma, yüzündeki noktaları ölçüp seni başkalarından ayıran yapay zekâdır. Gözlerinin arası, burnunun ve ağzının yeri gibi ölçülere bakar. Telefonun kilidini yüzünle açması buna örnektir. Sesli asistan ise söylediğini anlayıp cevap veren yapay zekâdır; “Yarın hava nasıl?” diye sorduğunda cevap verir. İkisi de örneklerden öğrenmiştir ve tahmin yapar. Bu yüzden bazen yanılırlar: gözlükle seni tanımayabilir ya da sözünü yanlış anlayabilir.",
   "o": "Arabada “Eve yol tarifi” dersin, sesli asistan sözünü anlayıp haritayı açar. Ortam gürültülüyse yanlış anlayıp başka bir yer açabilir.",
   "k": "Yüz tanıma, seni yüzündeki özelliklerden tanıyan bir arkadaş gibidir. Sesli asistan da sözünü dinleyip iş yapan bir yardımcıdır. İkisi de bazen karıştırabilir.",
   "d": {
    "q": "Telefon yüz tanıma ile seni nasıl ayırt eder?",
    "c": [
     "Yüzündeki noktaları ölçerek",
     "Sesini dinleyerek",
     "Adını okuyarak"
    ],
    "r": 0,
    "n": "Yüz tanıma, yüzündeki noktaların yerini ve arasını ölçerek seni başkalarından ayırır."
   },
   "adim": [
    8,
    9
   ]
  }
 ],
 "dijital-13": [
  {
   "b": "Resim üreten yapay zekâ",
   "s": "Resim üreten yapay zekânın nasıl çalıştığını anladın mı?",
   "a": "Resim üreten yapay zekâ, yazdığın tarife bakıp yeni bir resim yapar. Daha önce milyonlarca resim görmüş ve kedinin, denizin, gecenin neye benzediğini öğrenmiştir. Resmi bir yerden kopyalamaz; öğrendiklerini karıştırarak yeni bir resim oluşturur. Ama bazen hata yapar: elde altı parmak, karışık rakamlar ya da okunmayan yazılar çıkabilir. Bu yüzden üretilen resme dikkatli bakarız ve onu gerçek fotoğraf diye paylaşmayız. Resim Makinesi'nde “Dikkatli bak” düğmesiyle böyle bir hata aradın.",
   "o": "Hiç ejderha görmedin ama kanatlı, pullu, ateş püskürten bir hayvan çizebilirsin. Makine de gördüğü parçaları birleştirip yeni bir resim yapar.",
   "k": "Makine, çok resim görmüş bir ressam gibidir. Senin sözüne göre bildiği parçaları birleştirip yeni bir tablo yapar. Ama acele eden bir ressam gibi bazen küçük hatalar yapar.",
   "d": {
    "q": "Resim üreten yapay zekâ resmi nasıl yapar?",
    "c": [
     "İnternetten hazır resmi kopyalar",
     "Öğrendiklerini karıştırıp yeni resim yapar",
     "Bir ressama çizdirir"
    ],
    "r": 1,
    "n": "Makine kopyalamaz; milyonlarca resimden öğrendiklerini birleştirerek yeni bir resim oluşturur."
   },
   "adim": [
    1,
    7
   ]
  },
  {
   "b": "Tarif ne kadar açık?",
   "s": "Tarifin neden açık olması gerektiğini anladın mı?",
   "a": "Tarif, makineye ne istediğini anlatan cümledir. Tarif ne kadar açıksa çıkan resim de aklındakine o kadar yakın olur. Resim Makinesi'nde dört sıra vardı: ne, nerede, ne zaman ve nasıl. Sadece “kedi” seçtiğinde ne çıkacağı belli değildi. Dört sıranın hepsinden seçince resim istediğine çok yaklaştı. Tarif Oyunu'nda da arkadaşın tek kelime söyleyince çizim aklındakine benzemedi, ayrıntı verince benzemeye başladı. Yani iyi resim, iyi tariften çıkar.",
   "o": "“kedi” yerine “gece, çatıda oturan turuncu bir kedi, çizgi film gibi” yazarsın. Böylece ne, nerede, ne zaman ve nasıl sorularının hepsine cevap vermiş olursun.",
   "k": "Pastacıya sadece “pasta” dersen hangi pastayı yapacağı belli olmaz. “Çikolatalı, iki katlı, üstünde çilek olan” dersen istediğin pastayı alırsın.",
   "d": {
    "q": "Hangi tarif istediğin resme daha yakın bir sonuç verir?",
    "c": [
     "kedi",
     "hayvan",
     "gece, çatıda oturan turuncu bir kedi"
    ],
    "r": 2,
    "n": "Ne, nerede, ne zaman ve nasıl bilgisi veren ayrıntılı tarif, makinenin tahmin edeceği yeri azaltır."
   },
   "adim": [
    5,
    6,
    8
   ]
  },
  {
   "b": "Söylemediğini makine seçer",
   "s": "Eksik bıraktığın yerleri makinenin seçtiğini anladın mı?",
   "a": "Tarifte bir şeyi söylemezsen makine o boşluğu kendi tahminiyle doldurur. Kedinin rengini söylemezsen rengi makine seçer, yeri söylemezsen yeri o seçer. Resim Makinesi'nde tarif kutusunda turuncu yazan kısımlar makinenin kendi seçimleriydi. Bu yüzden aynı kısa tarifle “Yeniden yap”a bastığında resim her seferinde değişti. Dört sıranın hepsini sen seçince makineye seçecek yer kalmadı ve resim neredeyse aynı çıktı. İstediğin resmi almak için boşluk bırakmadan tarif verirsin.",
   "o": "Sadece “kedi” seçip “Yeniden yap”a iki kez bastın. Kedi bir resimde bir yerde, öbüründe başka bir yerdeydi, çünkü yeri sen söylemedin, makine seçti.",
   "k": "Arkadaşına “Bana bir dondurma al” dersen tadını o seçer. Bir gün çilekli, bir gün limonlu getirir. Tadını sen söylersen hep istediğin gelir.",
   "d": {
    "q": "Aynı kısa tarifle resim neden her seferinde değişir?",
    "c": [
     "Söylemediğin yerleri makine her seferinde yeniden seçer",
     "Makine bozulmuştur",
     "Resim hep aynı çıkar, değişmez"
    ],
    "r": 0,
    "n": "Eksik bıraktığın kısımları makine tahminle doldurur ve her denemede farklı seçebilir."
   },
   "adim": [
    2,
    3,
    4,
    6
   ]
  }
 ],
 "dijital-14": [
  {
   "b": "Sıradaki kelimeyi tahmin",
   "s": "Makinenin sıradaki kelimeyi tahmin ederek yazdığını anladın mı?",
   "a": "Metin üreten yapay zekâ, sıradaki kelimeyi tahmin ede ede cümle ve paragraf yazar. Milyonlarca kitap ve yazıdan hangi kelimenin hangisinden sonra geldiğini öğrenmiştir. Bir kelime yazar, sonra ardından en çok gelebilecek kelimeyi seçer ve böyle devam eder. Bu, telefon klavyesinin kelime önermesinin çok büyüğü gibidir. Hikâye Makinesi'nde kelimelerin ekrana tek tek gelmesi bu yüzdendi. Makine anlamını düşünmez, tahmin eder; bu yüzden hata yapabilir.",
   "o": "“Bir varmış” yazınca klavye hemen “bir yokmuş” önerir, çünkü bu iki söz çok sık birlikte geçer. Makine de hikâyeyi böyle kelime kelime kurar.",
   "k": "Bir şarkıyı çok dinlediysen ilk kelimeyi duyunca devamını tahmin edersin. Makine de çok okuduğu için sıradaki kelimeyi tahmin eder.",
   "d": {
    "q": "“Bugün hava çok …” cümlesini makine nasıl tamamlar?",
    "c": [
     "Dışarı çıkıp havaya bakar",
     "En sık gelen kelimeyi tahmin eder",
     "Rastgele bir harf yazar"
    ],
    "r": 1,
    "n": "Metin üreten yapay zekâ, öğrendiği yazılara bakarak en olası sıradaki kelimeyi tahmin eder."
   },
   "adim": [
    3
   ]
  },
  {
   "b": "Taslak ve hatayı düzeltme",
   "s": "Makinenin yazdığının bir taslak olduğunu anladın mı?",
   "a": "Taslak, bir yazının ilk hâlidir ve okunup düzeltilmeden kullanılmaz. Makinenin yazdığı hikâye de bir taslaktır. Makine bazen şaşırır: kahramanın adını yarıda değiştirir, gece geçen hikâyede “güneş parlıyordu” der ya da aynı cümleyi iki kez yazar. Bu yüzden hikâyeyi dikkatle, sesli okursun. Hikâye Makinesi'nde hatalı cümleyi bulup üstüne tıkladın ve doğrusunu kendi kelimelerinle yazdın. Bulamazsan “İpucu” düğmesi hangi tür hata olduğunu söylüyordu.",
   "o": "Hikâyede robot Bip uzay istasyonunda gece dolaşıyor, sonra bir cümlede “güneş parlıyordu” yazıyor. Bu bir zaman hatasıdır, “yıldızlar parlıyordu” diye düzeltirsin.",
   "k": "Taslak, tadına bakılmamış bir yemek gibidir. Aşçı önce tadına bakar, tuzu eksikse ekler. Sen de hikâyeyi okursun, hatayı düzeltirsin.",
   "d": {
    "q": "Makinenin yazdığı hikâyeyle ilk ne yapmalısın?",
    "c": [
     "Okuyup hataları düzeltirim",
     "Hiç okumadan teslim ederim",
     "Silip atarım"
    ],
    "r": 0,
    "n": "Makinenin yazdığı bir taslaktır; okuyup hatalarını düzeltmeden kullanılmaz."
   },
   "adim": [
    4,
    5
   ]
  },
  {
   "b": "Yazar sensin",
   "s": "Hikâyenin asıl yazarının sen olduğunu anladın mı?",
   "a": "Makine sana yardım eder ama hikâyenin yazarı sensin. Kahramanı, yeri, sorunu ve sonu sen seçtin; hatayı sen bulup düzelttin. Hikâyeye makinenin hiç düşünmediği kendi cümleni ve başlığını da sen ekledin. Makinenin yazdığını kendin yazmış gibi göstermezsin, dürüst olur ve “Makineden yardım aldım” dersin. Bu derste bitmiş hikâyenin altına “Makineden yardım aldım, düzelten ve tamamlayan benim.” yazdın. Ödevi tamamen makine yazsa sen hiçbir şey öğrenmiş olmazsın.",
   "o": "Hikâyenin sonuna “Bip o gün, yardım istemenin de cesaret olduğunu öğrendi.” diye kendi cümleni ekledin ve hikâyene kısa bir başlık koydun.",
   "k": "Makine, sana tuğla getiren bir yardımcı gibidir. Evi nasıl kuracağına, hangi tuğlanın nereye gideceğine sen karar verirsin. Ev senin evindir.",
   "d": {
    "q": "Makineden yardım alarak yazdığın hikâyede ne yapmalısın?",
    "c": [
     "Hepsini ben yazdım derim",
     "Makinenin adını kahraman yaparım",
     "Makineden yardım aldığımı söylerim"
    ],
    "r": 2,
    "n": "Dürüst olmak için makineden yardım aldığını söylersin; düzelten ve tamamlayan sen olursun."
   },
   "adim": [
    2,
    6,
    7,
    8
   ]
  }
 ],
 "dijital-15": [
  {
   "b": "Komut nedir?",
   "s": "Komutun ne olduğunu ve neden açık olması gerektiğini anladın mı?",
   "a": "Komut, yapay zekâya ne istediğimizi söyleyen cümledir; İngilizcesi “prompt” olarak geçer. Makine aklını okuyamaz, sadece yazdığına bakar. “Bana yardım et” bir komuttur ama çok belirsizdir, makine ne yapacağını tahmin etmek zorunda kalır. Komut açık olursa cevap da işine yarar. Cevap beğendiğin gibi gelmezse komutu geliştirip yeniden sorarsın. Komut Ustası'nda her turda üç komut gördün, isteği en iyi anlatanı seçtin ve belirsiz komuta gelen cevabın neden işe yaramadığını karşılaştırdın.",
   "o": "Robot aşçıya sadece “Yemek yap” dersen çorba mı makarna mı yapacağını bilemez. “İki kişilik, acısız domates çorbası yap” dersen istediğin gelir.",
   "k": "Annene sadece “Bir şey al” dersen ne alacağını bilemez. “Bir paket süt al” dersen tam istediğini getirir. Makineye de böyle net söylersin.",
   "d": {
    "q": "Hangisi daha açık bir komuttur?",
    "c": [
     "Bana yardım et",
     "4. sınıf için kesirleri pizza örneğiyle anlat",
     "Bir şey yaz"
    ],
    "r": 1,
    "n": "Ne istediğini, konusunu, kimin için olduğunu ve nasıl olacağını söylediği için en açık komut odur."
   },
   "adim": [
    1,
    2,
    3,
    4,
    6
   ]
  },
  {
   "b": "Açık komutun dört parçası",
   "s": "Açık komutun dört parçasını anladın mı?",
   "a": "Açık bir komutta dört parça olur. Birincisi “Ne istiyorum?”, örneğin masal yaz. İkincisi “Konu ne?”, örneğin korkak bir tavşan. Üçüncüsü “Kimin için?”, örneğin 5 yaşındaki kardeşim. Dördüncüsü “Nasıl olsun?”, örneğin 3 cümle ve mutlu sonlu. Komut Ustası'nda doğru komutun altında NE, KONU, KİMİN İÇİN, NASIL etiketleri vardı. Komut Kurucu'da her parça bir yıldız yaktı; bir parçayı boş bırakınca o kısmı makine kendisi seçti.",
   "o": "“Şiir yaz” komutunu dört parçalı yaparsın: “Kış konulu, sınıf arkadaşlarım için, dört satırlık ve komik bir şiir yaz.”",
   "k": "Komutu bir sandviç gibi düşün: ekmek, peynir, domates ve marul. Biri eksik olursa sandviç tam olmaz. Dört parça da yerindeyse komutun hazırdır.",
   "d": {
    "q": "“Masal yaz, korkak bir tavşan hakkında, 3 cümle olsun.” komutunda hangi parça eksik?",
    "c": [
     "Kimin için",
     "Ne",
     "Konu"
    ],
    "r": 0,
    "n": "Ne (masal), konu (tavşan) ve nasıl (3 cümle) var, ama kimin için olduğu yazmıyor."
   },
   "adim": [
    5,
    7,
    8
   ]
  },
  {
   "b": "Komuta kişisel bilgi yazılmaz",
   "s": "Komuta neden kişisel bilgi yazmadığını anladın mı?",
   "a": "Yapay zekâya komut yazarken kişisel bilgilerini yazmazsın. Kişisel bilgi; adın, adresin, okulun, şifren ve fotoğrafın gibi seni tanıtan bilgilerdir. Komuta yazdığın her şey bir yerde saklanabilir ve başkalarının eline geçebilir. İyi bir komut için bu bilgilere hiç gerek yoktur. Hikâyede bir kahraman gerekiyorsa kendi adın yerine uydurma bir ad kullanırsın. Komut Ustası'nda da hiçbir yere ad, adres ya da okul adı yazmadın.",
   "o": "“Benim adım Ali, Halkalı'da oturuyorum, bana hikâye yaz” yerine “Meraklı bir çocuk olan Can hakkında kısa bir hikâye yaz” yazarsın.",
   "k": "Komut kutusu, kalabalık bir meydana asılan bir kâğıt gibidir. Oraya adresini ya da şifreni yazmazsın, çünkü herkes okuyabilir. Bilgin sende kalır.",
   "d": {
    "q": "Hangisini komuta yazabilirsin?",
    "c": [
     "Evinin adresini",
     "Uydurma bir kahraman adını",
     "Şifreni"
    ],
    "r": 1,
    "n": "Uydurma bir ad seni tanıtmaz; adres ve şifre ise kişisel bilgidir ve yazılmaz."
   },
   "adim": [
    7,
    8
   ]
  }
 ],
 "dijital-16": [
  {
   "b": "Uydurma bilgi nedir?",
   "s": "Yapay zekânın emin görünüp yanılabildiğini anladın mı?",
   "a": "Uydurma bilgi, yapay zekânın çok emin konuşup yanlış ya da hiç olmayan bir şey söylemesidir. Cevap güzel bir cümleyle ve hızla gelir, bu yüzden doğru gibi görünür. Ama güzel kurulmuş bir cümle doğru olduğu anlamına gelmez. Yapay zekâ hiç yazılmamış bir kitabı bile kaynak diye gösterebilir. “Doğru mu, Uydurma mı?” oyununda her kartta asistanın cevabını okudun ve emin görünmesine kanmadan karar verdin.",
   "o": "Asistana “Penguenler nerede yaşar?” diye sordun, çok emin bir şekilde “Kuzey Kutbu” dedi. Oysa penguenler Dünya'nın güney yarısında yaşar, bu uydurma bilgidir.",
   "k": "Bazı insanlar bilmedikleri bir yolu sorduğunda bile “Kesin şuradan!” der ve seni yanlış yere gönderir. Yapay zekâ da bazen böyle emin konuşur ama yanılır.",
   "d": {
    "q": "Asistan cevabı çok emin ve güzel bir cümleyle verdi. Bu ne demektir?",
    "c": [
     "Kesinlikle doğrudur",
     "Kontrol etmeden ödevime yazarım",
     "Yine de yanlış olabilir"
    ],
    "r": 2,
    "n": "Emin ve güzel konuşmak doğruluğun kanıtı değildir; yapay zekâ emin görünüp yanılabilir."
   },
   "adim": [
    2,
    3,
    5
   ]
  },
  {
   "b": "Yapay zekâ neden yanılır?",
   "s": "Yapay zekânın neden yanlış bilgi verebildiğini anladın mı?",
   "a": "Yapay zekâ bilgiyi gerçekten bilmez, tahmin eder. Hikâye dersinde gördüğün gibi sıradaki kelimeyi tahmin ederek cümle kurar ve bu cümlenin doğru olup olmadığını kontrol etmez. Bilmediği bir şey sorulduğunda da susmak yerine güzel bir cümle kurar. Ayrıca öğrendiği bilgiler eski ya da yanlış olabilir. Oturum 11'de makinenin hiç görmediği hayvanı yanlış bilmesi de bu yüzdendi: makine sadece gördüğünü bilir. Bu yüzden onun cevabını her zaman kontrol ederiz.",
   "o": "Makine “penguen” ile “kutup” kelimelerini sık birlikte görmüştür ve cevabı “Kuzey Kutbu” diye tamamlar. Doğru mu diye bakmadığı için yanılır.",
   "k": "Yapay zekâ, sınavda cevabı bilmeyip boş bırakmamak için tahminle bir şey yazan öğrenci gibidir. Yazdığı güzel görünür ama yanlış olabilir.",
   "d": {
    "q": "Yapay zekâ neden yanlış bilgi verebilir?",
    "c": [
     "Çünkü tahmin eder ve doğruluğu kontrol etmez",
     "Çünkü seni kızdırmak ister",
     "Çünkü hiç yanılmaz"
    ],
    "r": 0,
    "n": "Yapay zekâ sıradaki kelimeyi tahmin eder, söylediğinin doğruluğunu kontrol etmez."
   },
   "adim": [
    2,
    4
   ]
  },
  {
   "b": "İki kaynaktan kontrol et",
   "s": "Bir bilgiyi iki güvenilir kaynaktan kontrol etmeyi anladın mı?",
   "a": "Önemli bir bilgiyi ödevine yazmadan önce en az iki güvenilir kaynaktan kontrol edersin. Güvenilir kaynaklar ders kitabı, ansiklopedi, atlas, öğretmenin ve resmi kurumların siteleridir. Sonu .gov.tr ya da .edu.tr olan siteler devlete ve üniversitelere aittir. Adını hiç duymadığın bir kaynağa hemen inanmazsın, gerçekten var mı diye bakarsın. Kontrol Avı'nda bir bilgiyi ders kitabında ya da atlasta, öbürünü öğretmeninle sonu .gov.tr olan bir sitede aradın. İki kaynak aynı şeyi söylüyorsa tik koydun.",
   "o": "Penguen bilgisini önce Fen Bilimleri ders kitabında, sonra tubitak.gov.tr sitesinde aradın. İkisi de aynı şeyi söylüyorsa yanına tik koyarsın.",
   "k": "Bir haber duyunca hemen inanmazsın, güvendiğin başka birine de sorarsın. İki güvendiğin kişi aynı şeyi söylüyorsa doğru olma ihtimali artar. Bilgi de böyle kontrol edilir.",
   "d": {
    "q": "Asistan “Kaynak: Uzay Kedileri, 2019” diye bir kaynak gösterdi. Ne yaparsın?",
    "c": [
     "Hemen ödevime yazarım",
     "Bilgiyi iki güvenilir kaynaktan kontrol ederim",
     "Kaynağa hiç bakmam"
    ],
    "r": 1,
    "n": "Adını duymadığın kaynak uydurma olabilir; bilgiyi ders kitabı ya da .gov.tr gibi güvenilir yerlerden kontrol edersin."
   },
   "adim": [
    4,
    5,
    7,
    8
   ]
  }
 ],
 "tasarim-10": [
  {
   "b": "Problem cümlesi",
   "s": "Problem cümlesinin nasıl yazıldığını anladın mı?",
   "a": "Problem cümlesi, sorunu kim yaşıyor, ne oluyor ve neden oluyor diye üç bilgiyi tek cümlede söylemektir. Tasarıma başlamadan önce sorunu iyi anlamak gerekir. Buna empati de denir: sorunu yaşayan kişinin yerine kendini koyarsın. Sorunu açıkça yazınca neyi çözeceğini bilirsin ve yanlış şeyle uğraşmazsın. Bu derste sınıftaki kırık sıra kancası için problem cümlesi yazdın. Fikir dosyanın ilk bölümüne bu cümleyi koydun.",
   "o": "“Öğrencinin çantası yere düşüp eziliyor, çünkü sıranın kancası kırık.” Burada kim: öğrenci, ne oluyor: çanta düşüyor, neden: kanca kırık.",
   "k": "Problem cümlesi, doktora gidince söylediğin cümle gibidir: “Karnım ağrıyor, çünkü çok dondurma yedim.” Doktor sorunu iyi bilirse doğru ilacı verir.",
   "d": {
    "q": "Hangisi tam bir problem cümlesidir?",
    "c": [
     "Kanca kötü.",
     "Çantalar.",
     "Öğrencinin çantası düşüyor, çünkü kanca kırık."
    ],
    "r": 2,
    "n": "Bu cümle kim, ne oluyor ve neden sorularının üçüne de cevap veriyor."
   },
   "adim": [1]
  },
  {
   "b": "Fikir üretme ve eskiz",
   "s": "Çok fikir bulup birini seçmeyi ve çizmeyi anladın mı?",
   "a": "İyi bir çözüm bulmak için tek fikirle yetinmez, önce birkaç fikir üretirsin. Sonra içlerinden gerçekten yapılabilecek, sağlam ve çok pahalı olmayan fikri seçersin. Seçtiğin fikri eskizle anlatırsın; eskiz fikrini gösteren çizimdir. Eskizde parçaların adını yazar, oklarla gösterir, önemli yeri büyük çizersin. Bu derste fikir dosyana üç küçük kanca fikri çizdin, birini daire içine aldın ve parçalarını adlandırarak büyük çizdin. Sonra Tinkercad'de kutulardan J kancanı kurup “Group” ile birleştirdin.",
   "o": "Üç kanca çizdin: düz kanca, ucu kıvrık kanca, kapaklı kanca. Kapaklıyı seçtin, büyük çizip kapağını okla gösterdin ve yanına “kapak” yazdın.",
   "k": "Dondurmacıda önce birkaç tadı denersin, sonra en sevdiğini seçersin. Tasarımda da önce çok fikir bulursun, sonra en iyisini seçip çizersin.",
   "d": {
    "q": "Eskizde bir parçanın ne olduğunu nasıl belli edersin?",
    "c": [
     "Okla gösterip adını yazarım",
     "Hiç yazı yazmam",
     "Silip yeniden başlarım"
    ],
    "r": 0,
    "n": "Eskiz tasarım dilidir; parçayı okla gösterip adını yazınca bakan herkes anlar."
   },
   "adim": [4, 5, 6, 7, 8, 10, 12]
  },
  {
   "b": "Asansör konuşması",
   "s": "Fikrini kısaca nasıl tanıtacağını anladın mı?",
   "a": "Asansör konuşması, fikrini çok kısa ve net anlatan küçük bir konuşmadır. Adını, bir asansör yolculuğu kadar kısa sürmesinden alır. Üç parçası vardır: sorun ne, çözümün ne ve neden işe yarıyor. İstersen dinleyenin ilgisini çekmek için bir soruyla başlarsın. Uzun ve karışık anlatırsan dinleyen kaybolur, kısa ve net anlatırsan fikrini hemen anlar. Bu derste kancanı sıra arkadaşına ve sınıfa böyle tanıttın.",
   "o": "“Hiç çantan yerde ezildi mi? Çantalarımız yere düşüp kirleniyor. Ucu yukarı kıvrık, kapaklı bir kanca tasarladım. Kapak kapanınca çanta kayıp çıkamıyor.”",
   "k": "Asansör konuşması, bir filmin kısa fragmanı gibidir. Birkaç saniyede en önemli şeyi gösterir ve herkes merak eder. Sen de fikrinin en önemli kısmını kısaca söylersin.",
   "d": {
    "q": "Asansör konuşmasının üç parçası nedir?",
    "c": [
     "Adım, yaşım, okulum",
     "Sorun, çözüm, neden işe yarar",
     "Renk, şekil, fiyat"
    ],
    "r": 1,
    "n": "Asansör konuşması sorunu, çözümü ve çözümün neden işe yaradığını kısaca anlatır."
   },
   "adim": [13]
  }
 ],
 "tasarim-11": [
  {
   "b": "Maket ve prototip farkı",
   "s": "Maket ile prototip arasındaki farkı anladın mı?",
   "a": "Maket, bir şeyin küçültülmüş örneğidir. Mimarın masasındaki bina maketi ya da oyuncak araba buna örnektir; nasıl görüneceğini gösterir ama gerçek işi görmez. Prototip ise denemek için yapılan ilk örnektir, satılmak için yapılmaz. Prototipi yapar, kullanır ve çalışıp çalışmadığına bakarsın. İlk deneme olduğu için güzel olmak zorunda değildir. Bu derste A4 kâğıttan yaptığın kitap standı bir prototipti, çünkü üstüne gerçek kitabını yaslayıp denedin.",
   "o": "Oyuncak araba bir makettir, içine binip okula gidemezsin. Kâğıt kitap standın ise bir prototiptir, çünkü kitabı gerçekten tutup tutmadığını denedin.",
   "k": "Maket, vitrindeki pastanın plastik örneği gibidir; bakarsın ama yiyemezsin. Prototip ise aşçının tadına bakmak için yaptığı ilk küçük pastadır.",
   "d": {
    "q": "Kâğıttan yapıp üstüne gerçek kitap yasladığın stand nedir?",
    "c": [
     "Prototip",
     "Maket",
     "Fabrika ürünü"
    ],
    "r": 0,
    "n": "Denemek için yapılan ilk örnek prototiptir; sen de standı kitapla deneyerek kullandın."
   },
   "adim": [
    11
   ]
  },
  {
   "b": "Düşük sadakatli model",
   "s": "Kaba ve hızlı modelin neden yeterli olduğunu anladın mı?",
   "a": "Düşük sadakatli model, kabaca ve hızlıca yapılan modeldir. İçinde süs ve ayrıntı yoktur, sadece fikir vardır. Amaç güzel görünmek değil, fikrin işe yarayıp yaramadığını görmektir. Bu yüzden makas ve yapıştırıcı olmadan, sadece katlayarak kâğıttan stand yaptın. Tinkercad'de de üç kutuyla taban, arkalık ve ön dudak kurdun, hiç süslemeden Group ile birleştirdin. Her fikre iki dakika ayırmak, tek güzel model yerine birkaç seçeneği denemeni sağlar.",
   "o": "Tinkercad'de Box şeklinden bir taban, bir arkalık ve alçak bir ön dudak koydun. Süs eklemedin, sadece kitabın duracağı boşluk var mı ona baktın.",
   "k": "Düşük sadakatli model, resim yapmadan önce kurşun kalemle çizilen kaba bir taslak gibidir. Önce şekil doğru mu diye bakarsın, boyamayı sonra yaparsın.",
   "d": {
    "q": "Düşük sadakatli modelde en önemli şey nedir?",
    "c": [
     "Çok güzel süslenmesi",
     "Fikrin hızlıca denenebilmesi",
     "Pahalı malzemeden yapılması"
    ],
    "r": 1,
    "n": "Düşük sadakatli model kabadır; amacı fikri hızlı ve ucuz şekilde denemektir."
   },
   "adim": [
    3,
    6,
    9,
    12,
    13
   ]
  },
  {
   "b": "Hızlı yanıl, ucuz yanıl",
   "s": "Hatayı erken bulmanın neden iyi olduğunu anladın mı?",
   "a": "Tasarımda hata yapmak normaldir, önemli olan hatayı erken bulmaktır. Hatayı kâğıtta bulmak neredeyse bedavadır, çünkü yeni bir kâğıt katlarsın. Ama bin tane ürün fabrikada üretildikten sonra hata bulunursa hepsi çöpe gider ve çok pahalıya mal olur. Bu yüzden önce kaba bir model yapıp denersin. Bu derste kâğıt standın devrilince açıyı değiştirip tekrar denedin. Tinkercad'de de kitabın sığıp sığmadığını kontrol edip gerekirse ön dudağı ya da tabanı değiştirdin.",
   "o": "Kâğıt standın kitabı koyunca devrildi. Üzülmedin, açısını biraz değiştirdin ve ikinci denemede durdu. Bu hata sana sadece bir kâğıda mal oldu.",
   "k": "Bisiklet sürmeyi önce yavaşça bahçede denersin, orada düşmek az acıtır. Hemen hızlıca yokuştan inseydin düşmek çok daha kötü olurdu.",
   "d": {
    "q": "Bir tasarımdaki hatayı ne zaman bulmak daha iyidir?",
    "c": [
     "Bin tane üretildikten sonra",
     "Hiç bulmamak daha iyidir",
     "Kâğıt modeli denerken"
    ],
    "r": 2,
    "n": "Kâğıt modelde hata bulmak ucuz ve kolaydır; fabrikada bulmak ise çok pahalıdır."
   },
   "adim": [
    8,
    10,
    11,
    14
   ]
  }
 ],
 "tasarim-12": [
  {
   "b": "Karton ve mukavva",
   "s": "Karton ile mukavvanın farkını anladın mı?",
   "a": "Karton ve mukavva ikisi de kâğıttan yapılır ama farklıdır. Karton ince ve kolay katlanır; mısır gevreği kutusu kartondur. Mukavva ise kalın ve serttir, yük taşır; taşınma kolisi oluklu mukavvadır. Ne yapacağına göre malzeme seçersin: ağır bir şey taşıyacaksan mukavva, hafif ve kolay katlanan bir kutu için karton. Mukavva kalın olduğu için tasarımda kalınlığını da hesaba katarsın. Bu derste Tinkercad'de yüksekliği 3 yaparak levhayı 3 mm mukavva gibi düşündün.",
   "o": "Ağır kitaplarını taşımak için mısır gevreği kutusu yerine taşınma kolisini seçersin, çünkü oluklu mukavva yükü kaldırır.",
   "k": "Karton, ince bir defter kapağı gibidir; kolay bükülür. Mukavva ise kalın bir tahta gibidir; zor bükülür ama sağlamdır.",
   "d": {
    "q": "Ağır kitapları taşımak için hangisi daha uygundur?",
    "c": [
     "Mukavva",
     "İnce karton",
     "Peçete"
    ],
    "r": 0,
    "n": "Mukavva kalın ve serttir, bu yüzden yük taşımaya uygundur."
   },
   "adim": [
    4
   ]
  },
  {
   "b": "Açınım ve kulakçık",
   "s": "Açınımın ne olduğunu ve nasıl katlandığını anladın mı?",
   "a": "Açınım, bir kutunun açılıp düz hâle getirilmiş planıdır. Boş bir süt kutusunu dikkatlice açarsan çıkan düz şekil onun açınımıdır. Açınımda katlama çizgileri vardır; bunlar kartonun büküleceği yerlerdir. Kulakçık ise duvarları birbirine yapıştırmak için bırakılan küçük kanattır. Bu derste Tinkercad'de 60 × 60 tabanın dört kenarına dört duvar levhası değdirip artı biçiminde bir açınım dizdin. Bu şekli kartondan kesip tabanın kenarlarından katlarsan kalemlik çıkar.",
   "o": "Tabanın dört yanına dört duvar koydun ve artı işaretine benzeyen bir şekil oldu. Duvarları tabanın kenarından yukarı katlarsan üstü açık bir kutu olur.",
   "k": "Açınım, bir hediyeyi sarmadan önce masaya serilmiş paket kâğıdı gibidir. Kâğıdı katlayıp kenarlarını yapıştırınca kutu şekli ortaya çıkar.",
   "d": {
    "q": "Kulakçık ne işe yarar?",
    "c": [
     "Kutuyu süslemeye",
     "Duvarları birbirine yapıştırmaya",
     "Kutuyu ağırlaştırmaya"
    ],
    "r": 1,
    "n": "Kulakçık, duvarların birbirine tutunması için bırakılan küçük yapıştırma kanadıdır."
   },
   "adim": [
    2,
    3,
    5,
    6,
    7,
    8
   ]
  },
  {
   "b": "Ölçü ve malzeme kalınlığı",
   "s": "Ölçerken malzeme kalınlığını neden hesaba kattığını anladın mı?",
   "a": "Karton işinde sıra önemlidir: önce ölçersin, sonra çizersin, en son keser ve katlarsın. Ölçmeden kesersen duvarlar birbirini tutmaz. Mukavvanın bir kalınlığı vardır ve bu kalınlık da yer kaplar. Kalemliği kurarken ön ve arka duvar 3'er birim kalınlıktaydı. Yan duvarlar bu iki duvarın arasına girdiği için uzunlukları 60 − 3 − 3 = 54 oldu. 60 yazsaydın duvarlar üst üste binerdi. Bu yüzden hesabı önce kâğıda yazıp sonra Tinkercad'e girdin.",
   "o": "Tabanın genişliği 60. Ön ve arka duvar 3'er yer kaplıyor. Aradaki boşluk 54 kaldığı için yan duvarı 54 uzunluğunda yaptın.",
   "k": "Bir rafa kitap dizerken iki yandaki tahtaların kalınlığı da yer kaplar. Rafın içi, dış ölçüsünden biraz daha dardır. Kutuda da duvar kalınlığı yer kaplar.",
   "d": {
    "q": "Taban 60, ön ve arka duvar 3'er kalınlıkta. Yan duvar kaç olmalı?",
    "c": [
     "60",
     "57",
     "54"
    ],
    "r": 2,
    "n": "Ön ve arka duvar 3 + 3 = 6 yer kaplar, 60 − 6 = 54 kalır."
   },
   "adim": [
    10,
    11,
    12
   ]
  }
 ]
}

# ---------------------------------------------------------------- TASARIM 13+
ANLAMA["tasarim-13"] = [
 {"b": "Modül ve standart ölçü",
  "s": "Modülün ne olduğunu ve neden hepsinin aynı ölçüde olması gerektiğini anladın mı?",
  "a": "Modül, tek başına bir parça olan ama başka parçalarla birleşip büyük bir bütünü oluşturan, tekrar eden birimdir. Duvardaki her tuğla bir modüldür; yüzlercesi birleşince duvar olur. Modüllerin birbirine uyması için hepsi aynı ölçüde yapılır; buna standart ölçü denir. Bu derste bütün bloklarını 30 × 15, yükseklik 10 yaptın. Ölçüsü farklı bir blok ötekilerin üstüne tam oturmazdı.",
  "o": "AA pil, AA yuvası olan her oyuncağa girer. Çünkü bütün AA pillerin ölçüsü aynıdır. Senin bloklarının da hepsi aynı ölçüde olduğu için her biri her birinin üstüne oturur.",
  "k": "Bir sınıftaki sıraları düşün. Hepsi aynı boyda olduğu için yan yana dizince düz bir sıra olur. Biri çok büyük olsaydı sıra bozulurdu.",
  "d": {"q": "Modüllerin birbirine uyması için ne gerekir?", "c": ["Hepsinin farklı renk olması", "Hepsinin aynı ölçüde olması", "Hepsinin çok büyük olması"], "r": 1,
        "n": "Aynı ölçüde yapılan parçalar birbirine tam uyar; buna standart ölçü denir."},
  "adim": [3, 8, 9]},
 {"b": "Bağlantı: çıkıntı ve yuva",
  "s": "Modüllerin birbirine nasıl tutunduğunu anladın mı?",
  "a": "Modüllerin birbirine tutunduğu yere bağlantı denir. Yapı bloklarında üstte çıkıntılar, altta yuvalar vardır. Alttaki bloğun çıkıntısı üstteki bloğun yuvasına girer, bloklar birbirini tutar. Bu derste bloğunun üstüne 8 × 8, yükseklik 4 olan iki silindir çıkıntı koydun. Silindiri siyah koniyle 10 yukarı kaldırdın, çünkü gövde 10 yüksekliğindeydi ve çıkıntı tam onun üstünden başlamalıydı.",
  "o": "Yapboz parçalarını düşün: bir parçanın çıkıntısı ötekinin girintisine girer ve ikisi birbirine kilitlenir.",
  "k": "Çıkıntı bir anahtar, yuva da kilit gibidir. Anahtar kilide girince kapı tutar; çıkıntı yuvaya girince bloklar tutar.",
  "d": {"q": "Gövdesi 10 yüksek olan bloğun çıkıntısını kaç yukarı kaldırırız?", "c": ["4", "10", "30"], "r": 1,
        "n": "Çıkıntı gövdenin üst yüzünden başlamalı; gövde 10 yüksek olduğu için 10 yukarı kaldırırız."},
  "adim": [4, 5, 6, 7, 10]},
 {"b": "Modülerin gücü",
  "s": "Modüler bir yapının neden işe yaradığını anladın mı?",
  "a": "Modüler bir ürünün üç gücü vardır. Bozulan parçayı tek başına değiştirirsin, bütün ürünü atmazsın. Parça ekleyerek ürünü büyütürsün. Aynı parçalarla bambaşka bir şey kurarsın. Bu derste altı blokla merdiven kurdun; sonra bir bloğu silip yerine başka renkte yenisini koydun ve merdiven bozulmadı. Büyük projelerde de işi parçalara bölüp her parçayı ayrı yapmak bu yüzden işe yarar.",
  "o": "Oyuncak tren rayında parça ekledikçe yol uzar. Bir ray kırılırsa yalnızca onu değiştirirsin. Aynı raylarla daireyi sekize de çevirebilirsin.",
  "k": "Bir kolyedeki boncuklardan biri kırılırsa sadece o boncuğu değiştirirsin. Boncuk ekleyerek kolyeyi uzatırsın.",
  "d": {"q": "Modüler bir oyuncağın bir parçası kırılınca ne yaparız?", "c": ["Bütün oyuncağı atarız", "Sadece o parçayı değiştiririz", "Oyuncağı boyarız"], "r": 1,
        "n": "Modüler üründe kırılan parça tek başına değiştirilir, gerisi yerinde kalır."},
  "adim": [11, 12]},
]

ANLAMA["tasarim-14"] = [
 {"b": "Geri dönüşüm ve yeniden kullanım",
  "s": "Geri dönüşüm ile yeniden kullanımın farkını anladın mı?",
  "a": "Atık, kullanılıp atılan şeydir. Geri dönüşümde atık fabrikaya gider, işlenir ve yeni bir malzemeye çevrilir; kırık cam şişeler eritilip yeniden cam şişe yapılır. Yeniden kullanımda ise eşyayı fabrikaya göndermezsin. Onu atmadan, olduğu gibi ya da küçük bir değişiklikle başka bir işte kullanırsın. Bu derste pet şişeyi kesip saksıya çevirdin; bu bir yeniden kullanımdır.",
  "o": "Boş reçel kavanozuna kalemlerini koyarsan kavanoz kalemlik olur: yeniden kullanım. Kavanozu cam kutusuna atarsan fabrikada eritilip yeni kavanoz olur: geri dönüşüm.",
  "k": "Yeniden kullanım, küçülen montunu kardeşine vermek gibidir; mont aynı mont kalır. Geri dönüşüm ise montu söküp ipliğinden yeni bir kazak örmek gibidir.",
  "d": {"q": "Pet şişeyi kesip saksı yapmak hangisidir?", "c": ["Geri dönüşüm", "Yeniden kullanım", "Atık"], "r": 1,
        "n": "Şişe fabrikaya gitmedi; atılmadan yeni bir işe yaradı. Bu yeniden kullanımdır."},
  "adim": [3, 7, 9]},
 {"b": "Azalt, yeniden kullan, geri dönüştür",
  "s": "Bu üçünün sırasını ve neden bu sırada olduğunu anladın mı?",
  "a": "Atıkla ilgili üç yolun bir sırası vardır. En iyisi atığı hiç çıkarmamaktır: önce azalt. Atık çıktıysa onu yeniden kullan. Bunlar olmuyorsa en son geri dönüştür. Geri dönüşüm iyidir ama fabrikada işlemek de enerji harcar. Hiç şişe almamak, şişeyi geri dönüştürmekten daha iyidir.",
  "o": "Okula matarayla su götürürsen her gün yeni şişe almazsın: atığı azaltırsın. Kâğıdın iki yüzünü de kullanmak da azaltmadır.",
  "k": "Odanı toplamayı düşün. En kolayı hiç dağıtmamaktır. Dağıttıysan eşyayı yerine koyarsın. Geri dönüşüm, kırılan oyuncağı tamire göndermek gibidir; olur ama en zahmetlisidir.",
  "d": {"q": "Hangisi en önce gelir?", "c": ["Geri dönüştür", "Yeniden kullan", "Azalt"], "r": 2,
        "n": "En iyisi atığı hiç çıkarmamaktır; bu yüzden azaltmak en önce gelir."},
  "adim": [8, 10]},
 {"b": "Hole ile kesmek ve oymak",
  "s": "Tinkercad'de Hole ve Align ile şişeyi nasıl saksıya çevirdiğini anladın mı?",
  "a": "Hole, saydam ve çizgili görünen bir şekildir. Tek başına bir şey yapmaz; başka bir şekille Group yapınca dokunduğu yeri oyar. Şişenin üstünü kesmek için 80'lik bir Hole kutuyu 70 yukarı kaldırıp şişeyle grupladın. İçini oymak için 54'lük Hole silindiri 3 yukarı kaldırdın; böylece taban kapalı kaldı. Align ise seçtiğin şekilleri birbirine göre ortalar; ortalamazsan duvar bir yanda ince, bir yanda kalın olur.",
  "o": "60 genişliğindeki saksının içini 54'lük Hole ile oydun. 60 − 54 = 6 kaldı; iki yana bölününce her duvar 3 oldu.",
  "k": "Hole, kurabiye kalıbı gibidir. Kalıbı hamura bastırınca kalıbın şekli hamurdan çıkar. Hole da gruplandığı şeklin içinden kendi şeklini çıkarır.",
  "d": {"q": "İç oyma silindiri 3 yerine 0'da kalırsa ne olur?", "c": ["Saksının tabanı da oyulur", "Saksı büyür", "Hiçbir şey olmaz"], "r": 0,
        "n": "Hole yerden başlarsa tabanı da keser; su tutmayan, dibi açık bir boru olur."},
  "adim": [6, 8, 9, 10, 11, 12]},
]

ANLAMA["tasarim-15"] = [
 {"b": "Asansör konuşması",
  "s": "Asansör konuşmasının ne olduğunu ve neden kısa olması gerektiğini anladın mı?",
  "a": "Asansör konuşması, fikrini bir asansör yolculuğu kadar kısa sürede, yarım dakika kadar, anlatmaktır. Asansörde karşılaştığın birine fikrini kapı açılmadan anlatman gerektiğini düşün. Kısa konuşmak zordur, çünkü neyin önemli olduğuna karar vermen gerekir. Ama kısa anlatılan fikir daha kolay anlaşılır ve akılda kalır. Bu derste prototipini sıra arkadaşına yarım dakikada anlattın; o da süre tuttu.",
  "o": "Can kalemliğini üç dakika anlattığında arkadaşları sıkıldı ve bir şey anlamadı. Yarım dakikada anlattığında ise herkes anladı ve soru sordu.",
  "k": "Bir filmi arkadaşına anlatırken baştan sona her sahneyi söylemezsin. “Bir çocuk kaybolan köpeğini arıyor ve sonunda buluyor” dersin. Asansör konuşması da böyle kısa bir özettir.",
  "d": {"q": "Asansör konuşması ne kadar sürer?", "c": ["Yarım dakika kadar", "On dakika", "Bir saat"], "r": 0,
        "n": "Asansör yolculuğu kadar kısa, yani yarım dakika kadar sürer."},
  "adim": [11, 12]},
 {"b": "Üç parça: sorun, çözüm, neden iyi",
  "s": "Konuşmanın üç parçasını ve sırasını anladın mı?",
  "a": "Asansör konuşması üç parçadır. Önce sorunu söylersin: neyi çözmeye çalışıyorsun? Sonra çözümü söylersin: ne yaptın? En son çözümün neden iyi olduğunu söylersin: kime, nasıl yardım ediyor? Her parçaya bir cümle yeter. Sorunu söylemeden çözümle başlarsan dinleyen ürünün ne işe yaradığını anlamaz. Bu derste A4'ü üçe bölüp her bölmeye bir cümle yazdın.",
  "o": "Sorun: kalemler masada dağılıyor. Çözüm: bölmeli bir kalemlik. Neden iyi: her şey yerinde, aradığını hemen bulursun.",
  "k": "Doktora gidince önce “başım ağrıyor” dersin; bu sorun. Doktor ilaç verir; bu çözüm. “Bu ilaç ağrını geçirir” der; bu da neden iyi olduğu.",
  "d": {"q": "Asansör konuşması hangi parçayla başlar?", "c": ["Çözüm", "Sorun", "Neden iyi"], "r": 1,
        "n": "Dinleyen önce sorunu bilmeli; böylece çözümün neden gerektiğini anlar."},
  "adim": [10, 11]},
 {"b": "Göster ve anlat",
  "s": "Sunum yaparken nasıl davranman gerektiğini ve kaideyi neden yaptığını anladın mı?",
  "a": "Sunumda ne söylediğin kadar nasıl söylediğin de önemlidir. Dinleyenlerin gözüne bakarsın, yüksek ve yavaş konuşursun, prototipini onlara dönük tutarsın ve hangi parçasından söz ediyorsan onu gösterirsin. Bu derste Tinkercad'de prototipini 100 × 70 × 10'luk bir kaidenin üstüne koydun, önüne Text şekliyle adını yazdın. Böylece dinleyen ürünün ne olduğunu ilk bakışta görür. Kartı kelimesi kelimesine okumazsın; ona bakıp kendi sözlerinle anlatırsın.",
  "o": "Müzedeki bir eserin önünde küçük bir kaide ve adının yazdığı bir etiket olur. Senin prototipin de kaidesi ve adıyla sunuma hazır.",
  "k": "Bir arkadaşına yeni oyuncağını gösterirken onu cebinde saklamazsın; eline alıp ona doğru tutarsın ve gözüne bakarak anlatırsın.",
  "d": {"q": "Sunumda prototipi nasıl tutarız?", "c": ["Dinleyenlere dönük", "Arkamızda", "Masanın altında"], "r": 0,
        "n": "Dinleyenler gördükleri şeyi daha kolay anlar."},
  "adim": [3, 4, 5, 6, 7, 8, 9, 13]},
]

ANLAMA["tasarim-16"] = [
 {"b": "Test ve kullanıcı",
  "s": "Test etmenin ve kullanıcının ne olduğunu anladın mı?",
  "a": "Test etmek, ürünün gerçekten işe yarayıp yaramadığını kullanarak denemektir. Kullanıcı ise ürünü kullanacak kişidir. Bir ürünün iyi olup olmadığına tasarımcı değil, kullanıcı karar verir. Sen kalemliğini çok beğenebilirsin, ama onu kullanan kişi zorlanıyorsa ürünün geliştirilmesi gerekir. Bu derste kalemliğini önce gerçek ölçülerdeki kalem, silgi ve cetvel modelleriyle denedin, sonra arkadaşına kullandırdın.",
  "o": "Aşçı yemeği sofraya koymadan tadına bakar. Çocuk sandalyesini bir yetişkin tasarlar ama kullanıcısı çocuktur; sandalye çocuğa uymuyorsa iyi bir tasarım değildir.",
  "k": "Yeni bir ayakkabıyı almadan önce giyip birkaç adım yürürsün. Ayakkabı ne kadar güzel olursa olsun, ayağını sıkıyorsa onu almazsın. Test de bunun gibidir.",
  "d": {"q": "Ürünün iyi olup olmadığına kim karar verir?", "c": ["Kullanıcı", "Yalnızca tasarımcı", "Satıcı"], "r": 0,
        "n": "Ürün kullanıcının işine yaramak için yapılır; kararı kullanıcı verir."},
  "adim": [2, 3, 4, 5]},
 {"b": "Gözlem: yaptığına bak",
  "s": "Gözlem yaparken neden kullanıcının ne yaptığına baktığını anladın mı?",
  "a": "Gözlem, kullanıcının ne söylediğinden çok ne yaptığına sessizce bakmaktır. İnsanlar kibar olmak için “çok güzel” der ama aynı anda zorlanabilir. Bu yüzden kulağımızla değil gözümüzle test ederiz. Kullanıcı takılınca hemen yardım etmeyiz, ipucu vermeyiz; çünkü ürünün tam olarak nerede zor olduğunu görmek isteriz. Bu derste arkadaşın senin bilgisayarında görevi yaparken sen sadece izledin.",
  "o": "Videoda Ali “Çok güzel!” dedi ama cetvel devrildi ve silgiyi dipten zor çıkardı. Zeynep onun sözüne değil yaptığına baktığı için sorunu gördü.",
  "k": "Bir oyunun kurallarını anlatıp arkadaşının oynamasını izlediğini düşün. Hep aynı yerde takılıyorsa sorun oradadır, arkadaşın “kolaymış” dese bile.",
  "d": {"q": "Arkadaşın “Kolay!” dedi ama üç kez denedi. Notuna ne yazarsın?", "c": ["Çok kolay buldu", "Üç kez denedi, zorlandı", "Hiç denemedi"], "r": 1,
        "n": "Gözlem notuna duyduğunu değil gördüğünü yazarız."},
  "adim": [9, 10]},
 {"b": "Görev ver, not al",
  "s": "Kullanıcı testini hangi sırayla yaptığını anladın mı?",
  "a": "Kullanıcı testinin bir düzeni vardır. Önce kullanıcıya tek ve açık bir görev verirsin: “Kalemliğe kırmızı kalemi ve silgiyi koy.” Sonra karışmazsın. Gördüğünü üç başlıkla not alırsın: Ne yaptı? Nerede zorlandı? Ne dedi? Tahmin değil, gördüğünü yazarsın. Not almazsan önemli şeyleri unutursun. En son notlarına bakıp ürünün için bir geliştirme fikri bulursun.",
  "o": "Zeynep'in notunda “cetvel devrildi, silgi dipte kaldı” yazıyordu. Bu notlara bakarak kalemliğe silgi gözü ve cetvel yeri ekledi.",
  "k": "Bir doktor hastasını muayene ederken gördüklerini dosyaya yazar. Sonra o yazılara bakıp ne yapacağına karar verir. Gözlem notu da tasarımcının dosyasıdır.",
  "d": {"q": "Kullanıcı testinde ilk ne yaparız?", "c": ["Not alırız", "Görev veririz", "Ürünü değiştiririz"], "r": 1,
        "n": "Önce kullanıcıya ne yapacağını söyleriz, sonra izleyip not alırız."},
  "adim": [6, 7, 8, 11, 12]},
]

ANLAMA["tasarim-17"] = [
 {"b": "Geri bildirim matrisi",
  "s": "Geri bildirim matrisinin dört bölümünü anladın mı?",
  "a": "Geri bildirim, başkasının ürünün hakkında söylediği görüştür; ürünü geliştirmek için verilen bir hediye gibidir. Geri bildirimi düzenli vermek için dört kutulu bir matris kullanırız: Beğendim (+), Değiştirilmeli (Δ), Sorular (?) ve Fikirler (!). Önce beğendiğimizi yazarız, çünkü tasarımcı neyin iyi olduğunu da bilmeli. Sonra değişmesi gerekeni, merak ettiğimizi ve önerimizi yazarız. Bu derste arkadaşının tasarımı için A4'ü dörde bölüp her kutuya bir not yazdın.",
  "o": "Beğendim: renkleri güzel. Değiştirilmeli: delikler kenarda. Soru: su nereye akacak? Fikir: altına bir tabak koy.",
  "k": "Matris, dört gözlü bir kalem kutusu gibidir. Her not kendi gözüne gider; böylece hepsi karışmaz, okuyan kişi ne istediğini hemen bulur.",
  "d": {"q": "“Altına bir tabak koy” hangi kutuya yazılır?", "c": ["Beğendim", "Sorular", "Fikirler"], "r": 2,
        "n": "Bu bir öneri olduğu için Fikirler kutusuna yazılır."},
  "adim": [3, 5, 6]},
 {"b": "Nazik ve somut geri bildirim",
  "s": "Geri bildirimi nazik ve somut vermenin ne demek olduğunu anladın mı?",
  "a": "Geri bildirim verirken ürünü değerlendiririz, kişiyi değil. “Sen beceremedin” demeyiz; “bu parça kısa kalmış” deriz. Somut olmak, neyin, nerede ve neden değişmesi gerektiğini söylemektir. “Kötü olmuş” sözü tasarımcıya bir şey öğretmez; “yazı küçük, arkadan okunmuyor” sözü ise ne yapacağını gösterir. Bir öneri de eklersen geri bildirimin daha da işe yarar.",
  "o": "Mert önce “Güzel değil.” dedi ve Elif ne yapacağını bilemedi. Sonra “Delikler kenarda, su nereye akacak? Altına tabak koy.” diye yazınca Elif ne değiştireceğini anladı.",
  "k": "Bir arkadaşına yol tarif ederken “orası işte” demezsin; “okulun önünden sağa dön, ikinci bina” dersin. Somut geri bildirim de böyle tarif gibidir.",
  "d": {"q": "Hangisi somut bir geri bildirimdir?", "c": ["Kötü olmuş", "Yazı küçük, arkadan okunmuyor", "Beğenmedim"], "r": 1,
        "n": "Neyin, nerede ve neden değişmesi gerektiğini söylüyor."},
  "adim": [4, 5, 6]},
 {"b": "Dinlemek ve ürüne çevirmek",
  "s": "Geri bildirim alınca ne yapman gerektiğini anladın mı?",
  "a": "Geri bildirim alırken sözü kesmezsin ve hemen “ama ben” diye savunma yapmazsın. Teşekkür eder, not alırsın. Bütün notları uygulamak zorunda değilsin; ürününü en çok geliştirecek olanı sen seçersin. Bu derste matrisinden bir not seçip Tinkercad'de uyguladın; örneğin yana üç kutudan bir kulp ekledin. Sonra matrisin altına ne değiştirdiğini ve nedenini yazdın.",
  "o": "Elif arkadaşının bütün notlarını dinledi, teşekkür etti ve en işe yarayan fikri seçti: saksının altına bir tabak ekledi.",
  "k": "Bir antrenör sana “topa daha alttan vur” dediğinde onunla tartışmazsın; dener, işe yararsa öyle oynarsın. Geri bildirimi de önce dinler, sonra denersin.",
  "d": {"q": "Geri bildirim alırken ilk ne yaparız?", "c": ["Hemen kendimizi savunuruz", "Dinler, teşekkür ederiz", "Bütün notları sileriz"], "r": 1,
        "n": "Önce dinler ve teşekkür ederiz; hangisini kullanacağımıza sonra karar veririz."},
  "adim": [7, 8, 9, 10, 11, 12]},
]

ANLAMA["tasarim-18"] = [
 {"b": "Hata bir bilgidir",
  "s": "Hatanın neden bir bilgi olduğunu ve erken bulmanın neden önemli olduğunu anladın mı?",
  "a": "Hata, neyin işe yaramadığını gösteren bir bilgidir. Tasarımcı hatasını saklamaz, ondan öğrenir. Hatayı ne kadar erken bulursan düzeltmek o kadar kolay olur: kâğıttaki çizimi silgiyle silersin ama kesilmiş bir tahtayı eski hâline getiremezsin. Tinkercad'de bir hatayı Ctrl + Z ile bir saniyede geri alabilirsin. Bu derste tarife uyarak bilerek hatalı bir tabure kurdun.",
  "o": "Kulesi yıkılan bir çocuk bir dahaki sefere tabanı geniş yapar. Yıkılan kule ona tabanın dar olduğunu söylemiştir.",
  "k": "Hata, arabadaki uyarı ışığı gibidir. Işık yanınca kızmayız; neyin bozulduğunu gösterir. Erken bakarsak küçük bir onarımla kurtuluruz.",
  "d": {"q": "Hatayı ne zaman bulmak daha kolaydır?", "c": ["Ürün bitip satılınca", "Ne kadar erken o kadar kolay", "Hiçbir zaman"], "r": 1,
        "n": "Erken bulunan hata kolay ve ucuz düzeltilir."},
  "adim": [3, 4, 5, 6]},
 {"b": "Ne, nerede, neden?",
  "s": "Bir hatayı üç soruyla adlandırmayı anladın mı?",
  "a": "Bir hatayı düzeltmeden önce adlandırırız. Üç soru sorarız: Ne yanlış? Nerede? Neden sorun çıkarıyor? “Bir şey yanlış” demek yol göstermez. “Bacak kısa, sağ önde, tabure sallanır” dediğimizde neyi düzelteceğimiz bellidir. Bu derste taburene önden ve yandan bakıp üç hatayı buldun ve A4'teki tabloya yazdın.",
  "o": "Ne: bacak kısa. Nerede: sağ ön. Neden: tabure sallanır. Ne: bacak havada. Nerede: sol arka. Neden: yere basmaz.",
  "k": "Doktora gidince “bir yerim ağrıyor” demek yetmez. “Dizim ağrıyor, koşunca artıyor” dersen doktor ne yapacağını bilir.",
  "d": {"q": "“Tabure sallanır” hangi sorunun cevabıdır?", "c": ["Ne?", "Nerede?", "Neden?"], "r": 2,
        "n": "Hatanın çıkardığı sorun, neden sorusunun cevabıdır."},
  "adim": [7, 8]},
 {"b": "Düzelt ve yeniden dene",
  "s": "Hatayı düzeltip yeniden denemeyi anladın mı?",
  "a": "Hatayı bulup adlandırdıktan sonra düzeltiriz. Bu derste kısa bacağın yüksekliğini 40 yaptın, havadaki bacağı D tuşuyla zemine indirdin, dışarıdaki bacağı Align ile köşeye hizaladın. Sonra Group yapıp taburene yeniden baktın. Düzeltme işe yaradı mı, yeni bir sorun çıktı mı diye bakmak da işin parçasıdır: bul, düzelt, dene; gerekirse yine bul.",
  "o": "Can kısa bacağı uzattı, sonra tabureye yeniden oturdu. Tabure sallanmayınca düzeltmenin işe yaradığını anladı.",
  "k": "Bir yazım hatasını düzeltince cümleyi baştan okursun. Belki başka bir harf de kaymıştır; okumadan bilemezsin.",
  "d": {"q": "Havada duran bacağı zemine indiren tuş hangisi?", "c": ["D", "L", "G"], "r": 0,
        "n": "D tuşu seçili şekli çalışma düzlemine indirir."},
  "adim": [9, 10, 11, 12, 13]},
]

ANLAMA["tasarim-19"] = [
 {"b": "İterasyon",
  "s": "İterasyonun ne demek olduğunu anladın mı?",
  "a": "İterasyon, bir tasarımı yapıp deneyerek ve her seferinde biraz geliştirerek tekrar tekrar yenilemektir: yap, dene, geliştir, yine dene. Tasarımlar tek seferde bitmez; her deneme bize neyi geliştireceğimizi gösterir. Bu derste kapı tabelanın ilk hâlini yaptın, üstten bakıp uzaklaşarak denedin ve yazının okunup okunmadığına baktın.",
  "o": "Deniz ilk tabelasını yaptı, kardeşi uzaktan okuyamadı. Deniz bunu görünce tabelayı geliştirdi; bu bir iterasyondur.",
  "k": "Kâğıt uçak katlarsın, uçurursun, hemen düşer. Kanadını biraz değiştirip yine uçurursun. Her uçuş sana bir şey öğretir.",
  "d": {"q": "İterasyon döngüsünün doğru sırası hangisi?", "c": ["Yap, dene, geliştir", "Dene, sil, bırak", "Geliştir, sat, unut"], "r": 0,
        "n": "Yaparız, deneriz, geliştiririz ve yine deneriz."},
  "adim": [3, 4, 5]},
 {"b": "Sürümleri saklamak",
  "s": "Sürümleri neden sakladığımızı anladın mı?",
  "a": "Her deneme bir sürümdür: v1, v2, v3. Yeni sürüm yaparken eskisini silmeyiz. Yan yana koyup karşılaştırırız; yeni sürüm kötü çıkarsa eskisine geri döneriz. Bu derste Ctrl + A ile tabelanı seçtin, Ctrl + D ile kopyaladın ve Shift + sağ ok ile 100 sağa taşıdın. Böylece v1 olduğu gibi kaldı, değişikliği kopyada yaptın.",
  "o": "Ekranında üç tabela yan yana duruyor: v1 küçük yazılı, v2 büyük yazılı, v3 asma delikli. Hangisinin ne kadar geliştiğini bir bakışta görüyorsun.",
  "k": "Boy ölçtüğün kapı çerçevesindeki çizgiler gibi: eski çizgileri silmezsin, böylece ne kadar uzadığını görürsün.",
  "d": {"q": "Yeni sürüm yapınca eski sürümle ne yaparız?", "c": ["Sileriz", "Saklarız", "Üstüne yazarız"], "r": 1,
        "n": "Karşılaştırmak ve gerekirse geri dönmek için saklarız."},
  "adim": [7, 10, 12]},
 {"b": "Tek değişiklik ve sürüm notu",
  "s": "Her sürümde tek değişiklik yapıp not yazmayı anladın mı?",
  "a": "Her sürümde yalnız bir şeyi değiştiririz. Aynı anda çok şeyi değiştirirsek hangisinin işe yaradığını bilemeyiz. Bu derste v2'de yalnız yazıyı 64 × 16 yaptın, v3'te yalnız asma deliği ekledin. Her sürümün ardından tabloya ne değiştiğini, neden değiştiğini ve sonucunu yazdın. Bu not, bir hafta sonra bile neden bu kararı verdiğini hatırlatır.",
  "o": "v2: yazı büyüdü, çünkü uzaktan okunmuyordu; sonuç: okunuyor. v3: delik eklendi, çünkü asılamıyordu; sonuç: asılabilir.",
  "k": "Kek yaparken yalnız şekeri artırırsan tadın neden değiştiğini bilirsin. Şekeri, unu ve fırını aynı anda değiştirirsen bilemezsin.",
  "d": {"q": "Bir sürümde kaç şey değiştirmeliyiz?", "c": ["Hepsini", "Bir", "Hiçbirini"], "r": 1,
        "n": "Tek değişiklik, neyin işe yaradığını gösterir."},
  "adim": [6, 8, 9, 11, 13]},
]

ANLAMA["tasarim-20"] = [
 {"b": "İkinci nesil",
  "s": "İkinci neslin ne demek olduğunu anladın mı?",
  "a": "İkinci nesil (v2.0), ilk sürümden öğrendiklerimizle yaptığımız yeni ve gelişmiş üründür. Geçen haftalardaki denemeler, testler ve geri bildirimler burada bir araya gelir. Bu derste önce anahtarlığın v1'ini kurdun: dik bir duvar ve üç kanca. Sonra onu kopyalayıp v2.0'ı yaptın; v1 karşılaştırmak için yerinde kaldı.",
  "o": "Ece'nin anahtarlığının ilk hâlinde anahtarlar kayıp düşüyordu. İkinci neslinde kancaların ucuna tırnak koydu ve anahtarlar artık düşmüyor.",
  "k": "Bir telefonun yeni modeli gibi: şirket eski modelde insanların şikâyet ettiği şeyleri düzeltir, yeni modeli öyle çıkarır.",
  "d": {"q": "İkinci nesil (v2.0) ne demektir?", "c": ["Öğrendiklerimizle yapılan gelişmiş sürüm", "Ürünün aynısı", "Ürünün yalnız rengi"], "r": 0,
        "n": "İlk sürümden öğrendiklerimizle yeni sürüm yaparız."},
  "adim": [3, 4, 5, 7]},
 {"b": "Her değişiklik bir sorunu çözer",
  "s": "Değişiklikleri kullanıcı notlarına göre yapmayı anladın mı?",
  "a": "İkinci nesli yaparken kullanıcıların notlarına döneriz. Her değişiklik bir sorunu çözmeli; sorunu olmayan yeri boşuna değiştirmeyiz. Bu derste üç not vardı: “Anahtarım kayıp düştü.” notuna kancaların ucuna tırnak koydun. “Duvara nasıl asacağım?” notuna Box Hole ile askı yuvası açtın. “Hangisi kimin, karıştı.” notuna kancaları farklı renklere boyadın.",
  "o": "Sorun: anahtar kayıyor, çözüm: tırnak. Sorun: asılamıyor, çözüm: askı yuvası. Sorun: anahtarlar karışıyor, çözüm: renkli kancalar.",
  "k": "Doktor her ilacı rastgele vermez; hangi ağrın varsa ona göre ilaç verir. Tasarımcı da her değişikliği bir soruna göre yapar.",
  "d": {"q": "“Duvara nasıl asacağım?” notunun çözümü hangisi?", "c": ["Renkli kancalar", "Askı yuvası", "Tırnak"], "r": 1,
        "n": "Askı yuvasına duvardaki çivi girer."},
  "adim": [6, 8, 9, 10]},
 {"b": "Nihai inceleme ve önce-sonra",
  "s": "Ürünü bitirmeden önce nasıl inceleyeceğini ve önce-sonrayı nasıl göstereceğini anladın mı?",
  "a": "Ürünü bitirmeden önce bir kontrol listesiyle son kez inceleriz: sorunları çözüyor mu, havada parça var mı, parçalar birbirine değiyor mu, sağlam ve güvenli mi, Group yapıldı mı? Bu derste FRONT ve RIGHT görünümlerinden bakarak listeni tek tek işaretledin. Sonra A4'e önce-sonra kartı hazırladın: solda v1, sağda v2.0 ve altında her değişikliğin hangi notu çözdüğü.",
  "o": "Ece kontrol listesine bakınca bir tırnağın havada kaldığını gördü ve düzeltti. Sonra kartına v1'i ve v2.0'ı yan yana çizdi.",
  "k": "Pilot uçmadan önce bir listeyle uçağı kontrol eder. Uçak hazır görünse bile listeye bakmadan havalanmaz.",
  "d": {"q": "Nihai incelemede hangisini sorarız?", "c": ["Havada parça var mı?", "Arkadaşım kaç yaşında?", "Saat kaç?"], "r": 0,
        "n": "Kontrol listesi ürünün işe yarayıp yaramadığını sorar."},
  "adim": [11, 12, 13]},
]

ANLAMA["tasarim-21"] = [
 {"b": "Engel çevrededir",
  "s": "Engelin kişide değil çevrede olduğunu anladın mı?",
  "a": "Bir kişi bir yere giremiyorsa çoğu zaman sorun o kişide değil, çevrededir. Basamaklı bir giriş, tekerlekli sandalye kullanan biri için bir engeldir; rampa bu engeli kaldırır. Bu derste önce basamaklı bir giriş kurdun ve dört kullanıcıyı düşünerek kimlerin giremeyeceğini tabloya yazdın.",
  "o": "Ali tekerlekli sandalye kullanıyor ve okulun girişinde iki basamak var. Sınıf, engelin Ali'de değil basamakta olduğunu fark etti ve rampa tasarladı.",
  "k": "Bir kapının anahtarı yoksa içeri giremezsin; sorun sende değil, kilittedir. Basamak da tekerlekli sandalye için anahtarı olmayan bir kilit gibidir.",
  "d": {"q": "Basamaklı girişte tekerlekli sandalye kullanan biri giremiyorsa engel nerededir?", "c": ["Kişide", "Basamakta", "Sandalyede"], "r": 1,
        "n": "Engel çevrededir; çözüm de çevrede aranır."},
  "adim": [3, 4, 5, 6]},
 {"b": "Evrensel tasarım",
  "s": "Evrensel tasarımın ne olduğunu ve neden herkese yaradığını anladın mı?",
  "a": "Evrensel tasarım, bir yeri ya da ürünü en baştan herkesin kullanabileceği şekilde tasarlamaktır. Böyle bir tasarım çoğu zaman herkesin işini kolaylaştırır. Bu derste girişine Wedge şekliyle bir rampa ekledin ve rampanın üst ucunun sahanlıkla aynı hizada olmasına dikkat ettin; arada kalan küçük bir basamak bile engel olurdu.",
  "o": "Okulun rampasını Ali kullandı, ama bebek arabalı bir anne ve bavullu bir öğretmen de kullandı.",
  "k": "Kaldırımın alçaltılmış kenarı gibi: tekerlekli sandalye için yapılır ama bisikletli, bavullu, bebek arabalı herkes oradan geçer.",
  "d": {"q": "Rampayı kimler kullanabilir?", "c": ["Yalnız tekerlekli sandalye kullananlar", "Herkes", "Hiç kimse"], "r": 1,
        "n": "Evrensel tasarım herkesin işine yarar."},
  "adim": [7, 8, 9]},
 {"b": "Farklı kullanıcılar",
  "s": "Farklı kullanıcıların ihtiyaçlarını düşünmeyi anladın mı?",
  "a": "Tasarlarken farklı ihtiyaçları düşünürüz: görme, işitme, hareket ve geçici durumlar. Görme engelli biri yolu kabartmalı sarı şeritlerle bulur ve zıt renkleri daha kolay fark eder. Bu derste kapıya giden sarı bir yön şeridi koydun, kapıyı genişletip zıt bir renk verdin. Sonra tabloya dönüp her kullanıcının yeni girişi kullanabildiğini işaretledin.",
  "o": "Yön şeridi görme engelli Murat'ın, geniş kapı bebek arabalı Zehra'nın, rampa tekerlekli sandalye kullanan Ayşe'nin işine yaradı.",
  "k": "Bir doğum günü sofrası hazırlarken herkesin yiyebileceği şeyleri düşünürsün: alerjisi olan arkadaşını da. Tasarımda da herkesin ihtiyacını düşünürüz.",
  "d": {"q": "Görme engelli biri yolu nasıl bulabilir?", "c": ["Küçük yazılarla", "Kabartmalı sarı şeritle", "Koyu renkli zeminle"], "r": 1,
        "n": "Kabartmalı şerit ayakla ve bastonla hissedilir."},
  "adim": [10, 11, 12, 13]},
]

ANLAMA["tasarim-22"] = [
 {"b": "Yaşam döngüsü ve az malzeme",
  "s": "Ürünün yaşam döngüsünü ve az malzemeyle tasarlamayı anladın mı?",
  "a": "Her ürün bir yolculuk yapar: malzemesi doğadan gelir, üretilir, kullanılır, sonra çöpe gider ya da yeniden malzeme olur. Tasarımcı bu yolculuğun hepsini düşünür. Doğayı korumanın bir yolu, aynı işi daha az malzemeyle yapmaktır. Bu derste kitap desteğinin duvarına Box Hole ile üç pencere açtın; kitaplar yine duruyor ama daha az malzeme harcanıyor.",
  "o": "Meyve kasalarının yanları deliklidir. Kasa yine meyveleri taşır ama hem hafiftir hem de daha az malzemeyle yapılır.",
  "k": "Bir kalemin yolculuğunu düşün: ağaçtan ve madenden gelir, fabrikada yapılır, sen kullanırsın, bitince çöpe gider. Tasarımcı yolculuğun sonunu da düşünür.",
  "d": {"q": "“Az malzeme” ne demektir?", "c": ["Ürünü işe yaramaz yapmak", "Aynı işi daha az malzemeyle yapmak", "Pahalı malzeme kullanmak"], "r": 1,
        "n": "Ürün sağlam ve işe yarar kalır, ama daha az malzeme harcanır."},
  "adim": [3, 4, 5, 7]},
 {"b": "Sök, tamir et, değiştir",
  "s": "Sökülebilir ve tamir edilebilir tasarımı anladın mı?",
  "a": "Parçaları yapıştırmak yerine geçmeli yaparsak ürün sökülebilir. Bir parça kırılınca yalnız o parça değiştirilir; bütün ürün çöpe gitmez. Bu derste v1'i Group ile tek parça yapmıştın, bu yapıştırmak gibiydi. v2'de tabana iki delik, duvarın altına iki pim yaptın. Duvarı D tuşuyla indirince pimler deliklere girdi; duvarı istediğin zaman kaldırıp yenisini takabilirsin.",
  "o": "Defne'nin ilk kitap desteğinin duvarı çatlayınca hepsi çöpe gitti. İkincisinde duvar pimlerle takılı; kırılırsa yalnız duvar yenilenir.",
  "k": "Kumandanın pil kapağı kırılınca bütün kumandayı atmazsın, yalnız kapağı değiştirirsin. Sökülebilir tasarım böyledir.",
  "d": {"q": "Geçmeli tasarımın yararı nedir?", "c": ["Kırılan parça tek başına değişir", "Ürün daha ağır olur", "Daha çok çöp çıkar"], "r": 0,
        "n": "Bütün ürün çöpe gitmez, yalnız kırılan parça değişir."},
  "adim": [6, 8, 9, 10, 12]},
 {"b": "Uzun ömür",
  "s": "Uzun ömürlü ve birden çok işe yarayan tasarımı anladın mı?",
  "a": "Uzun süre kullanılan ürün daha az atık demektir. Dayanıklı ve birden çok işe yarayan ürünler daha geç çöpe gider. Bu derste kitap desteğinin tabanına bir kalem oluğu açtın; taban artık kalemleri de tutuyor. Sonra çevre tablonda v2 için üç soruya da ✓ koydun: az malzeme, sökülebilir, çok iş görür.",
  "o": "Tek kullanımlık bir şişe bir kez kullanılıp atılır; bir matara yıllarca kullanılır.",
  "k": "Hem yazan hem silen bir kalem gibi: iki işi birden gördüğü için ikinci bir eşya almana gerek kalmaz.",
  "d": {"q": "Hangisi uzun ömürlü bir üründür?", "c": ["Tek kullanımlık şişe", "Kâğıt bardak", "Yıllarca kullanılan matara"], "r": 2,
        "n": "Uzun kullanılan ürün daha az atık demektir."},
  "adim": [11, 13]},
]

ANLAMA["tasarim-23"] = [
 {"b": "Çocuk gözüyle bakmak",
  "s": "Bir sokağa çocuk gözüyle bakmayı anladın mı?",
  "a": "Çocuk dostu şehir, çocukların güvenle yürüyebildiği, oynayabildiği ve fikirlerinin sorulduğu şehirdir. Çocuklar için güvenli bir sokak herkes için güvenlidir. Bu derste önce bugünkü gibi bir sokak kurdun: yol, kaldırımlar, evler, otopark ve kaldırıma park etmiş arabalar. Sonra dört soruyla çocuk gözüyle baktın: karşıya güvenle geçebilir miyim, kaldırımda yürüyebilir miyim, arabalar yavaş mı, oynayacak yer var mı?",
  "o": "Efe ve arkadaşları kendi sokaklarını incelediler; arabaların hızlı gittiğini ve kaldırımların araba dolu olduğunu fark ettiler.",
  "k": "Kendini 10 yaşında, okula tek başına yürüyen biri gibi düşün. Nerede durursun, nerede korkarsın? İşte çocuk gözüyle bakmak budur.",
  "d": {"q": "Çocuklar için güvenli bir sokak kimler için de güvenlidir?", "c": ["Kimse için", "Herkes için", "Yalnız arabalar için"], "r": 1,
        "n": "Yaşlılar, bebek arabalılar, tekerlekli sandalye kullananlar için de güvenlidir."},
  "adim": [3, 4, 5, 6]},
 {"b": "Güvenli yol",
  "s": "Yaya geçidi, kasis ve boş kaldırımın neden önemli olduğunu anladın mı?",
  "a": "Güvenli yol, yayaların güvenle yürüyüp karşıya geçebildiği yoldur. Bu derste kopyadaki arabaları silip kaldırımı yayalara bıraktın. Beyaz bir çizgiyi Ctrl + D ile kopyalayıp 8 kaydırdın, sonra Ctrl + D'ye tekrar basarak eşit aralıklı bir yaya geçidi yaptın. Geçidin iki yanına arabaları yavaşlatan sarı kasisler koydun.",
  "o": "Okul önlerinde hem yaya geçidi hem kasis olur; geçit yeri gösterir, kasis arabaları yavaşlatır.",
  "k": "Yaya geçidi, sınıfta söz almak için parmak kaldırmak gibidir: herkes sıranın kimde olduğunu bilir. Kasis de koşan birine “yavaş ol” diyen öğretmen gibidir.",
  "d": {"q": "Kasis ne işe yarar?", "c": ["Arabaları yavaşlatır", "Yolu süsler", "Su biriktirir"], "r": 0,
        "n": "Arabalar kasise yaklaşınca yavaşlar."},
  "adim": [7, 8, 9, 10]},
 {"b": "Oyun ve yeşil alan",
  "s": "Sokağa oyun ve yeşil alan eklemenin önemini anladın mı?",
  "a": "Çocuklar oynamak, koşmak ve dinlenmek için yere ihtiyaç duyar. Ağaçlar gölge yapar ve havayı temizler. Bu derste Cylinder gövde ve Sphere tepeyle bir ağaç yapıp grupladın, kaldırımın üstüne kaldırıp Ctrl + D ile çoğalttın. Otoparkı yeşile boyayıp bank, kum havuzu ve ağaçla küçük bir parka çevirdin. Sonra tablona dönüp dört soruya yeniden baktın.",
  "o": "Efe'nin sokağında otopark küçük bir parka dönüştü; çocuklar orada oynuyor, büyükler bankta oturuyor.",
  "k": "Bir ağaç, sıcak bir günde sokağın şemsiyesi gibidir; park da mahallenin oturma odası gibidir.",
  "d": {"q": "Ağacı hangi iki Tinkercad şekliyle yaptık?", "c": ["Box ve Wedge", "Cylinder ve Sphere", "Cone ve Text"], "r": 1,
        "n": "Gövde silindir, tepe küre."},
  "adim": [11, 12, 13]},
]

ANLAMA["tasarim-24"] = [
 {"b": "Hayal ve ihtiyaç",
  "s": "Bir hayalin arkasındaki ihtiyacı bulmayı anladın mı?",
  "a": "Geleceği tasarlarken önce hayal ederiz, sonra “neden?” diye sorup hayalin arkasındaki ihtiyacı buluruz. İhtiyacı bulunca onu bugün de karşılayabiliriz. Bu derste önce bugünkü gibi bir sınıf planı kurdun. Sonra ihtiyaç tablosuna dört soru yazdın ve her ✗ için bir hayal ve onun nedenini yazdın.",
  "o": "“Uçan sıra” hayalinin arkasında “sınıfta daha çok yer olsun” ihtiyacı vardı. “Orman sınıf” hayalinin arkasında “doğayı görmek” ihtiyacı vardı.",
  "k": "Bir arkadaşın “uçmak istiyorum” dese, belki asıl istediği yükseklerden manzarayı görmektir. O zaman onu bir tepeye götürebilirsin. Hayalin arkasındaki ihtiyacı bulunca çözüm bulunur.",
  "d": {"q": "Hayalden sonra hangi soruyu sorarız?", "c": ["Kaç para?", "Neden?", "Kim yaptı?"], "r": 1,
        "n": "“Neden?” sorusu bizi ihtiyaca götürür."},
  "adim": [3, 4, 5, 6]},
 {"b": "Esnek sınıf",
  "s": "Esnek sınıfın ne olduğunu anladın mı?",
  "a": "Esnek sınıf, farklı işler için şekil değiştirebilen sınıftır. Masalar ders ya da sınav için sıra sıra, grup çalışması için ada ada dizilebilir. Bu derste v1'i kopyaladın ve kopyadaki altı sırayı taşıyıp bir dörtlü, bir ikili grup masası yaptın. Böylece sınıfta grupla çalışmak mümkün oldu.",
  "o": "Tekerlekli masaları olan bir sınıf, birkaç saniyede sınav düzeninden grup düzenine geçebilir.",
  "k": "Oyun hamuru gibi bir sınıf düşün: her ders ihtiyaca göre yeni bir şekil alabilir.",
  "d": {"q": "Grup çalışması için masalar nasıl dizilir?", "c": ["Hep tek sıra", "Ada ada, karşılıklı", "Duvara dönük"], "r": 1,
        "n": "Karşılıklı oturan grup birlikte çalışır."},
  "adim": [7, 8]},
 {"b": "Köşeler, doğa ve ışık",
  "s": "Öğrenme köşelerinin ve doğanın sınıfa katkısını anladın mı?",
  "a": "Herkes aynı şekilde öğrenmez; okuma köşesi, proje masası, sessiz köşe gibi alanlar farklı işlere yer açar. Aydınlık ve içinde doğadan bir parça olan sınıf daha rahattır. Bu derste halı, minder ve kitaplıkla bir okuma köşesi kurdun, pencere tarafına saksılı bitkiler koydun, ortaya bir proje masası ekledin. Sonra ihtiyaç tablona dönüp her ✓'yi hangi köşenin sağladığını yazdın.",
  "o": "Zeynep'in sınıfı “dev kitaplık” hayalini rahat bir okuma köşesine, “orman sınıf” hayalini pencere kenarındaki bitkilere dönüştürdü.",
  "k": "Bir evde mutfak, salon ve yatak odası farklı işler içindir. Sınıftaki köşeler de böyledir: her biri başka bir işe yarar.",
  "d": {"q": "Neden öğrenme köşeleri kurarız?", "c": ["Herkes farklı şekilde öğrendiği için", "Sınıf dolsun diye", "Süs olsun diye"], "r": 0,
        "n": "Köşeler farklı işlere ve farklı öğrencilere yer açar."},
  "adim": [9, 10, 11, 12, 13]},
]

ANLAMA["tasarim-25"] = [
 {"b": "Yerel tasarım ve sorun avı",
  "s": "Kendi çevrende sorun bulmayı anladın mı?",
  "a": "Yerel tasarım, insanın kendi yaşadığı yer için tasarım yapmasıdır; bir yerin sorunlarını en iyi orada yaşayanlar bilir. Sorun avında çevremize dikkatle bakar ve dört soru sorarız: Ne? Nerede? Kimi etkiliyor? Ne zaman? Bu derste mahallendeki bir durağı düşünüp fikir kartının sorun, kullanıcı ve yer satırlarını doldurdun. Sonra Tinkercad'de bugünkü gibi yalnız direk ve tabeladan oluşan bir durak yaptın.",
  "o": "Ali her sabah durakta Ayşe Nine'nin yağmurda ayakta beklediğini fark etti ve notunu aldı: oturacak yer yok, okulun önündeki durak, yaşlılar ve çocuklar, her sabah.",
  "k": "Bir dedektif gibi düşün: dedektif ipuçlarını not alır, “ne oldu, nerede, kime, ne zaman” diye sorar. Sorun avcısı da mahallesinde böyle dolaşır.",
  "d": {"q": "“Yaşlılar ve çocuklar” hangi sorunun cevabıdır?", "c": ["Ne zaman?", "Kimi etkiliyor?", "Nerede?"], "r": 1,
        "n": "Sorundan kimin etkilendiğini söyler."},
  "adim": [3, 4]},
 {"b": "İhtiyaca göre tasarım",
  "s": "Durağın her parçasını bir ihtiyaca göre tasarlamayı anladın mı?",
  "a": "İyi bir tasarımda her parça bir kullanıcının ihtiyacını karşılar. Bu derste yeni durağa zemin ve iki direkle bir çatı koydun: yağmurda ıslanılmasın. Bank ekledin: bekleyenler otursun. Arka panel ve bilgi panosu ekledin: otobüs saatleri öğrenilsin. Wedge ile rampa yaptın: tekerlekli sandalye ve bebek arabası rahat çıksın. Bir de çöp kutusu koyup hepsini grupladın.",
  "o": "Ayşe Nine artık çatının altında, yağmurdan korunarak bekliyor; tekerlekli sandalyeli bir komşu da rampadan rahatça çıkıyor.",
  "k": "Okul çantanın her gözü bir işe yarar: biri kalemler için, biri defterler için, biri su şişesi için. Durağın parçaları da öyle; her biri bir iş görür.",
  "d": {"q": "Durağa çatı eklemek hangi ihtiyacı karşılar?", "c": ["Yağmurda ıslanmamak", "Saati öğrenmek", "Çöpü atmak"], "r": 0,
        "n": "Çatı bekleyenleri yağmurdan korur."},
  "adim": [5, 6, 7, 8, 9, 10, 11]},
 {"b": "Fikir kartı ve öncelik",
  "s": "Fikrini kartla anlatmayı ve fikirleri sıralamayı anladın mı?",
  "a": "Fikir kartı bir fikri kısa ve anlaşılır anlatır: sorun, kullanıcı, fikir ve küçük bir çizim. Çok fikir olunca iki soruyla sıralarız: çok kişiye yarar mı, kolay yapılır mı? Çok kişiye yarayan ve kolay olan önce yapılır. Bu derste kartının altına ihtiyaç ve parça eşlemesini yazdın, “Fikrim” satırını doldurdun ve yeni durağını çizdin.",
  "o": "Durağa bank koymak çok kişiye yarar ve kolaydır: önce bu yapılır. Yeni bir metro hattı çok kişiye yarar ama zordur: planlanır.",
  "k": "Odanı toplarken önce yerdeki büyük ve kolay toplanan şeyleri kaldırırsın; oda bir anda düzelir. Zor işleri sonra planlarsın.",
  "d": {"q": "Önce hangi fikri yaparız?", "c": ["Az kişiye yarayan ve zor olanı", "Çok kişiye yarayan ve kolay olanı", "En pahalı olanı"], "r": 1,
        "n": "Çok kişiye yarayan ve kolay olan fikir önce gelir."},
  "adim": [3, 12, 13]},
]

ANLAMA["tasarim-26"] = [
 {"b": "Proje alanı ve sorun avı",
  "s": "Büyük proje için bir alan seçip sorunu not almayı anladın mı?",
  "a": "Büyük proje, bir sorunu dokuz hafta boyunca baştan sona kendimiz çözdüğümüz çalışmadır. Önce proje alanını seçeriz: sınıfımız, evimiz ya da bahçemiz ve mahallemiz. İyi bir proje gerçek bir kullanıcının gerçek sorunudur ve dokuz haftada çözülebilecek büyüklüktedir. Bu derste A4'e üç alanı yazıp birini seçtin, sonra sorun avı notunu aldın: ne, nerede, kim, ne zaman.",
  "o": "Mert bilgisayar sınıfında şişesinin devrildiğini fark etti. Notu şöyleydi: şişe devrilebiliyor, bilgisayar sınıfında sıranın üstünde, sınıf arkadaşlarım, her bilgisayar dersinde.",
  "k": "Bir yolculuğa çıkmadan önce nereye gideceğini seçersin. Proje alanı da yolculuğun nereden başlayacağını söyler.",
  "d": {"q": "Hangisi dokuz haftalık bir proje için daha uygun?", "c": ["Bütün şehri değiştirmek", "Bilgisayar sınıfındaki şişe sorununu çözmek", "Dünyadaki bütün sorunları çözmek"], "r": 1,
        "n": "Gerçek bir kullanıcının, dokuz haftada çözülebilecek bir sorunu."},
  "adim": [3, 4]},
 {"b": "Sorun sahnesi",
  "s": "Sorunun yaşandığı yeri Tinkercad'de kurmayı anladın mı?",
  "a": "Sorunu daha iyi görmek için yaşandığı yeri basit şekillerle kurarız. Bu derste tasarımının adını “Buyuk Proje - Sorun” yaptın. Box ile sıranın tablasını ve dört ayağını kurdun, üstüne monitör, klavye ve fare koydun. Cylinder ile iki şişe ekledin: biri klavyenin yanında, biri kenarda. Sorunun olduğu yere turuncu bir uyarı konisi koyup hepsini grupladın.",
  "o": "Sahneye üstten bakınca şişelerin klavyeye ne kadar yakın olduğu ve kenardaki şişenin ne kadar kolay düşebileceği hemen görülüyor.",
  "k": "Futbol antrenörü taktik anlatırken sahayı tahtaya çizer ve oyuncuları yerleştirir. Sorun sahnesi de sorunu herkesin görebileceği bir yere koyar.",
  "d": {"q": "Sahnede uyarı konisi ne işe yarar?", "c": ["Sahneyi süsler", "Sorunun olduğu yeri gösterir", "Masayı yükseltir"], "r": 1,
        "n": "Koni, sorunun yaşandığı yeri işaretler."},
  "adim": [2, 5, 6, 7, 8, 9, 10, 11]},
 {"b": "Problem tanımı ve “Nasıl yapabiliriz?”",
  "s": "Sorunu tek cümlede tanımlayıp soruya çevirmeyi anladın mı?",
  "a": "Problem tanımı sorunu tek cümlede anlatır: kim, nerede, ne sorunu yaşıyor ve neden? Sonra bunu “… için nasıl bir şey tasarlayabiliriz?” sorusuna çeviririz. Bu soru çözümü baştan söylemez, birçok fikre kapı açar. Bu derste proje kartına problem tanımını ve sorunu yazıp sıra arkadaşına okudun.",
  "o": "Mert'in problemi: Bilgisayar sınıfındaki öğrenciler sıranın üstünde şişelerini güvenle koyamıyor, çünkü sıra klavye ve fareyle dolu. Sorusu: Şişeleri klavyeden uzakta ve devrilmeden tutmak için nasıl bir şey tasarlayabiliriz?",
  "k": "Doktora gittiğinde “bir yerim ağrıyor” dersen doktor zorlanır. “Dün akşamdan beri sağ kulağım ağrıyor” dersen hemen anlar. Sorunu net söylemek çözümü hızlandırır.",
  "d": {"q": "Hangisi iyi bir “Nasıl yapabiliriz?” sorusudur?", "c": ["Şişe rafı nasıl yaparız?", "Sınıf neden kötü?", "Şişeleri klavyeden uzakta tutmak için nasıl bir şey tasarlayabiliriz?"], "r": 2,
        "n": "Çözümü baştan söylemiyor, ne istediğimizi söylüyor."},
  "adim": [12, 13]},
]

ANLAMA["tasarim-27"] = [
 {"b": "Görüşme ve iyi soru",
  "s": "Kullanıcıya açık uçlu soru sormayı anladın mı?",
  "a": "Kullanıcı araştırması, tasarımı kullanacak kişileri tanımaktır: gözlemle ne yaptıklarına bakar, görüşmeyle ne düşündüklerini sorarız. İyi soru açık uçludur; cevabı “evet” ya da “hayır” değildir, kullanıcıyı konuşturur. Bu derste A4'e dört açık uçlu soru yazdın ve sıra arkadaşınla görüşüp cevapları not aldın.",
  "o": "Mert önce “Şişe yuvası ister misin?” diye sordu, “Evet.” cevabından hiçbir şey öğrenemedi. Sonra “Şişeni derste nereye koyuyorsun?” diye sordu ve Elif ayağının şişeye çarptığını anlattı.",
  "k": "Bir arkadaşına “Tatilin güzel geçti mi?” dersen “evet” der. “Tatilde en çok ne yaptın?” dersen anlatmaya başlar.",
  "d": {"q": "Hangisi açık uçlu bir sorudur?", "c": ["Şişen mavi mi?", "Şişeni derste nereye koyuyorsun?", "Şişe yuvası ister misin?"], "r": 1,
        "n": "Cevabı evet ya da hayır değil, kullanıcı anlatır."},
  "adim": [3, 4]},
 {"b": "Empati haritası",
  "s": "Görüşme notlarını empati haritasına yerleştirmeyi anladın mı?",
  "a": "Empati haritası kullanıcıdan öğrendiklerimizi dört kutuya yerleştirir: ne söylüyor, ne düşünüyor, ne yapıyor, ne hissediyor. Böylece kullanıcıyı yalnız sözleriyle değil, davranışlarıyla ve duygularıyla da görürüz. Bu derste A4'ü dört kutuya bölüp ortaya kullanıcını çizdin ve görüşme notlarını doğru kutulara yazdın. Sonra bunlardan tasarımının yapması gerekenleri listeledin.",
  "o": "Söylüyor: “Şişem hep devriliyor.” Düşünüyor: “Bilgisayar bozulursa?” Yapıyor: şişeyi yere koyuyor. Hissediyor: korkuyor, sıkılıyor.",
  "k": "Bir arkadaşın üzgünse yalnız ne dediğine bakmazsın; yüzüne, ne yaptığına da bakarsın. Empati haritası da kullanıcıya böyle bütün olarak bakar.",
  "d": {"q": "“Şişeyi yere koyuyor” empati haritasında hangi kutuya yazılır?", "c": ["Söylüyor", "Hissediyor", "Yapıyor"], "r": 2,
        "n": "Kullanıcının davranışıdır."},
  "adim": [12, 13]},
 {"b": "Kullanıcı ölçüleri",
  "s": "Kullanıcıların eşyalarını ölçüp gerçek ölçüyle modellemeyi anladın mı?",
  "a": "Tasarımın kullanıcıya uyması için onun eşyalarını ölçeriz. Eşyalar farklı büyüklükte olabilir; tasarım en büyüğüne de uymalıdır. Bu derste şişelerin genişliğini ve boyunu cetvelle ya da A4'ün 21 cm'lik kenarıyla ölçtün. Tinkercad'de 1 birim 1 milimetredir: şişeleri Cylinder ile 65 × 200, 75 × 250 ve 85 × 260 olarak yaptın, sıra kenarını Box 200 × 100 × 25 ile kurdun ve Ruler ile ölçüleri kontrol ettin.",
  "o": "Zeynep'in termosu 85 mm ile en kalın şişeydi. Yuva yalnız pet şişeye göre yapılsaydı termos sığmayacaktı.",
  "k": "Ayakkabı alırken ayağını ölçersin. Ailenin bütün ayakkabılarını koyacak bir dolap yaparken de en büyük ayakkabıya göre ölçü alırsın.",
  "d": {"q": "Şişe yuvası hangi şişeye göre tasarlanmalı?", "c": ["En küçük şişeye", "Yalnız kendi şişeme", "En büyük şişeye de uyacak şekilde"], "r": 2,
        "n": "Bütün kullanıcıların şişeleri sığmalı."},
  "adim": [5, 6, 7, 8, 9, 10, 11]},
]

ANLAMA["tasarim-28"] = [
 {"b": "Çok fikir ve eskiz",
  "s": "Farklı fikirler üretip eskizle anlatmayı anladın mı?",
  "a": "İyi bir fikre ulaşmanın yolu çok fikir üretmektir: önce eleştirmeden yazarız, sonra seçeriz. Fikirler birbirinden gerçekten farklı olmalı; yalnız rengi değişen iki fikir aynı fikirdir. Eskiz bir fikri hızlıca çizip göstermektir; güzel olmak zorunda değil, anlaşılır olmalı. Bu derste ihtiyaç listene bakıp üç fikir yazdın, A4'ü üçe bölüp her birinin eskizini oklar ve etiketlerle çizdin.",
  "o": "Mert ilk fikirde durmadı: sıranın kenarına asılan halka, ağır tabanlı stand ve monitörün arkasına cep. Halkanın eskizine “şişe girer”, plakaya “sıraya takılır” yazdı.",
  "k": "Dondurmacıda tek çeşit tadıp karar vermezsin; birkaç çeşit tadarsın, sonra en sevdiğini seçersin.",
  "d": {"q": "Hangisi birbirinden farklı iki fikirdir?", "c": ["Mavi halka ve kırmızı halka", "Kenar askısı ve ağır tabanlı stand", "Büyük halka ve küçük halka"], "r": 1,
        "n": "Biri sıraya asılır, diğeri masada durur; çalışma biçimleri farklı."},
  "adim": [3, 4]},
 {"b": "3B taslak",
  "s": "Fikirleri Tinkercad'de hızlı taslaklarla karşılaştırmayı anladın mı?",
  "a": "3B taslak, fikri Tinkercad'de birkaç basit şekille hızlıca kurmaktır; ayrıntı yoktur, yalnız büyüklüğü ve yeri görürüz. Bu derste “Buyuk Proje - Fikirler” tasarımında kenar askısını (Cylinder ve plaka), ağır tabanlı standı (taban ve silindir) ve monitör cebini (Box) gerçek ölçüyle kurdun. Text ile harflerini yazdın, termosu Kullanici tasarımından Ctrl + C ve Ctrl + V ile getirip yanlarına koydun, önden ve üstten baktın.",
  "o": "Termos yanına konunca 40 mm derinliğindeki cebin 85 mm'lik termosa dar geldiği, üstten bakınca da standın sırada yer kapladığı hemen görüldü.",
  "k": "Mobilya almadan önce odaya kâğıttan kesip yerleştirirsen sığıp sığmadığını görürsün. 3B taslak da fikri gerçek ölçüde denemektir.",
  "d": {"q": "Termosu taslakların yanına neden koyduk?", "c": ["Renkli görünsün diye", "Taslaklara sığıp sığmadığını görmek için", "Tasarımı büyütmek için"], "r": 1,
        "n": "Gerçek ölçüyle karşılaştırmak için."},
  "adim": [5, 6, 7, 8, 9, 10]},
 {"b": "Puanla seçmek",
  "s": "Fikirleri ihtiyaçlara göre puanlayıp seçmeyi anladın mı?",
  "a": "Fikirleri ihtiyaç listemize göre puanlarız: karşılamıyorsa 0, biraz karşılıyorsa 1, tam karşılıyorsa 2. Toplamı en yüksek ve yapabileceğimiz fikri seçeriz. Böylece seçimi “beğendim” diye değil, kullanıcının ihtiyaçlarına göre yaparız. Bu derste A4'te puan tablosunu doldurdun, seçtiğin taslağı yeşile boyadın ve nedenini iki cümleyle arkadaşına anlattın.",
  "o": "Mert'in tablosunda kenar askısı 7, ağır stand 6, monitör cebi 4 puan aldı. Cep termosu almadığı için “termos sığar” satırında 0 aldı.",
  "k": "Okul gezisi için yer seçerken sınıf oylaması yaparsın: ucuz mu, yakın mı, eğlenceli mi? En çok puanı alan yere gidilir.",
  "d": {"q": "Puanlar eşit çıkarsa neye bakarız?", "c": ["Hangisini yapabileceğimize", "Hangisinin rengi güzelse ona", "Hangisi ilk aklımıza geldiyse ona"], "r": 0,
        "n": "Yapılabilir olan fikir öne çıkar."},
  "adim": [11, 12, 13]},
]

ANLAMA["tasarim-29"] = [
 {"b": "Prototip ve ölçülü plan",
  "s": "Prototipe ölçülü bir planla başlamayı anladın mı?",
  "a": "Prototip, fikrin denenebilir ilk modelidir; taslaktan farkı gerçek ölçülü olması ve işe yarayıp yaramadığını görebilmemizdir. İşe ölçülü bir planla başlarız: prototipi önden ve yandan çizip bütün ölçüleri yazarız. Bu derste A4'e bardağın (100 genişlik, 70 yükseklik) ve arka plakanın (40 × 6 × 110) planını çizdin, iç boşluğu kesik çizgiyle gösterdin ve sonunda planını Tinkercad'deki ölçülerle karşılaştırdın.",
  "o": "Mert planında bardağın 100, iç boşluğun 90 mm olduğunu yazdı. Tinkercad'de kurduktan sonra her satırın yanına ✓ koydu.",
  "k": "Bir evin ustası duvarı örmeden önce mimarın ölçülü çizimine bakar. Ölçülü plan, prototipin çizimidir.",
  "d": {"q": "Taslak ile prototip arasındaki fark nedir?", "c": ["Prototip daha renklidir", "Prototip gerçek ölçülüdür ve denenebilir", "Taslak daha büyüktür"], "r": 1,
        "n": "Prototip fikrin işe yarayıp yaramadığını gösterir."},
  "adim": [2, 3, 12, 13]},
 {"b": "İçi boş gövde",
  "s": "Hole ile içi boş bir gövde yapmayı anladın mı?",
  "a": "Bir şeklin içini boşaltmak için içine daha küçük bir şekil koyar, onu Hole yapar ve ikisini gruplarız. Hole'u biraz yukarı kaldırırsak altta taban kalır. Bu derste Cylinder 100 × 70 ile bardağı, Cylinder 90'ı Hole yapıp 4 yukarı kaldırarak iç boşluğu kurdun. İkisini Align ile ortalayıp grupladın: tabanı 4 mm, duvarı 5 mm olan bir kap oldu.",
  "o": "Duvar kalınlığı şöyle bulunur: (100 − 90) ÷ 2 = 5 mm. Hole yukarı kaldırılmasaydı bardağın altı da delik olurdu.",
  "k": "Kurabiye kalıbını hamura basınca ortası boşalır. Hole da şeklin içinden kalıp gibi bir parça çıkarır.",
  "d": {"q": "Hole'u 4 yukarı kaldırmamızın nedeni nedir?", "c": ["Altta taban kalsın diye", "Bardak büyüsün diye", "Renk değişsin diye"], "r": 0,
        "n": "Altta 4 mm'lik taban kalır."},
  "adim": [4, 5, 6, 7]},
 {"b": "İskelet ve pay",
  "s": "Taşıyıcı parçayı eklemeyi ve pay bırakmayı anladın mı?",
  "a": "Önce tasarımı taşıyan ana parçaları kurarız; ayrıntılar sonra gelir. Bu derste bardağı sıraya bağlayacak arka plakayı (Box 40 × 6 × 110) yandan bakarak bardağın arkasına koydun ve Align ile ortaladın. Sonra termosu yapıştırıp bardağa koydun: delik 90, termos 85 mm olduğu için her yanda 2,5 mm pay kaldı ve rahat girdi. Bir şeyin rahat girmesi için bırakılan bu boşluğa pay denir.",
  "o": "Delik tam 85 mm olsaydı termos sıkışırdı. Mert 5 mm pay bıraktı.",
  "k": "Ayakkabın ayağından biraz büyüktür ki rahat girsin. Çok sıkı olursa giyemezsin.",
  "d": {"q": "Termos 85 mm ise delik kaç olmalı?", "c": ["85 mm, tam ölçü", "80 mm", "90 mm, biraz pay bırakarak"], "r": 2,
        "n": "Pay bırakılınca rahat girer."},
  "adim": [8, 9, 10, 11]},
]

ANLAMA["tasarim-30"] = [
 {"b": "Her parçanın bir işi",
  "s": "Prototipe eklediğin her parçanın bir işi olması gerektiğini anladın mı?",
  "a": "İşlev, bir parçanın yaptığı iştir. Tasarıma bir parça eklerken “Bu ne işe yarıyor?” diye sorarız; bir işe yaramayan parça gereksizdir. Bu derste A4'e parça-işlev tablosu çizdin: kelepçe sıraya takılır, süzgeç deliği dökülen suyu akıtır, sıra numarası kimin olduğunu gösterir, yuvarlak köşe ele batmaz. Ders sonunda her satıra bakıp parçalar işini yapıyorsa ✓ koydun.",
  "o": "Mert süs olsun diye bir yıldız eklemek istedi ama tabloya işini yazamadı. Yıldızı eklemedi.",
  "k": "Bisikletin zili, freni, ışığı vardır; her birinin bir işi vardır. İşe yaramayan bir parça bisikleti yalnız ağırlaştırır.",
  "d": {"q": "İşini söyleyemediğimiz bir parçayla ne yaparız?", "c": ["Mutlaka ekleriz", "Eklemeyiz ya da çıkarırız", "Rengini değiştiririz"], "r": 1,
        "n": "Her parçanın bir işi olmalı."},
  "adim": [3, 13]},
 {"b": "Kelepçe ve ölçü",
  "s": "Kelepçenin kolları arasını ölçüye göre ayarlamayı anladın mı?",
  "a": "Kelepçe, bir parçayı bir yere sabitler. İki kolu arasında, tutunacağı şeyin kalınlığı kadar boşluk bırakırız; bu yüzden önce ölçü alırız. Bu derste sıra kenarını (Box 200 × 100 × 25) 79 yukarı koydun. Alt kolu (Box 40 × 40 × 6) 73 yukarıya, Ctrl + D ile kopyaladığın üst kolu 104 yukarıya yerleştirdin. Alt kolun üstü 79'da, üst kolun altı 104'te olduğu için aralarında tam 25 mm kaldı ve sıra kolların arasına oturdu.",
  "o": "104 − 79 = 25. Aralık 20 olsaydı kelepçe sıraya girmezdi; 35 olsaydı sallanırdı.",
  "k": "Kalemi tutan mandal, kalem kadar açılır. Çok darsa kalem girmez, çok genişse kalem düşer.",
  "d": {"q": "Sıra 30 mm kalın olsaydı kelepçenin kolları arası kaç olmalıydı?", "c": ["25 mm", "30 mm", "60 mm"], "r": 1,
        "n": "Kollar arası, sıranın kalınlığı kadar olur."},
  "adim": [4, 5, 6, 7]},
 {"b": "Ayrıntılar ve güvenli kullanım",
  "s": "Küçük ayrıntıları doğru yere koymayı ve kullanımı güvenli yapmayı anladın mı?",
  "a": "Küçük ayrıntılar büyük farklar yaratır; onları doğru yere ve doğru ölçüde koyarız. Bu derste Cylinder 8 × 8 × 10'u Hole yapıp tabanın ortasına süzgeç deliği açtın. Text ile sıra numaranı yazıp 3 yüksekliğinde, üst kolun üstüne koydun; böylece üstten okunuyor. Kullanıcı tasarımı her gün elleyeceği için plaka ve kolların köşelerini Radius 2 ile yuvarlattın. Sonra sıra ve termos dışındaki her şeyi gruplayıp prototipin takılı hâline yandan baktın.",
  "o": "Sıra numarası plakanın arkasına konsaydı kimse göremezdi. Mert onu üst kolun üstüne, gözün baktığı yere koydu.",
  "k": "Mobilya köşelerine yuvarlak koruyucu takılır ki çocuklar çarpınca canları yanmasın.",
  "d": {"q": "Plaka ve kolların köşelerini neden Radius 2 ile yuvarlattık?", "c": ["Ele batmasın diye", "Daha ağır olsun diye", "Rengi değişsin diye"], "r": 0,
        "n": "Kullanıcı her gün elleyecek."},
  "adim": [8, 9, 10, 11, 12]},
]

ANLAMA["tasarim-31"] = [
 {"b": "Test planı ve ölçüt",
  "s": "Bir test planı yazmayı ve her teste ölçüt koymayı anladın mı?",
  "a": "Test planı, prototipte neyi deneyeceğimizi önceden yazdığımız listedir. Her satırda bir soru ve bir geçme ölçütü olur; ölçüt, sonucun ✓ mi ✗ mi olduğuna karar vermemizi sağlar. Bu derste A4'e üç test yazdın: termos sığıyor mu (bardağa değmeden girer), uzun şişe devrilir mi (bardak, şişe boyunun en az üçte biri kadar derin), kolay çıkarılıyor mu (parmaklar şişeyi kavrar). Sonra üstten bakıp ilk testin sonucunu yazdın: üç şişe de sığdı.",
  "o": "Ölçüt olmasaydı biri “bence sallanmıyor”, biri “bence sallanıyor” derdi. Ölçüt sayesinde herkes aynı kararı verir.",
  "k": "Koşu yarışında bitiş çizgisi vardır. Çizgi olmasa kimin kazandığına karar veremezdik. Ölçüt, testin bitiş çizgisidir.",
  "d": {"q": "Geçme ölçütü ne işe yarar?", "c": ["Sonucun ✓ mi ✗ mi olduğuna karar verdirir", "Prototipin rengini seçer", "Testi uzatır"], "r": 0,
        "n": "Ölçüt açık olmalı."},
  "adim": [2, 7]},
 {"b": "Sayıyla ve en zor durumla test",
  "s": "Sonuçları ölçerek ve en zor durumla kontrol etmeyi anladın mı?",
  "a": "Bazı sonuçları gözle değil sayıyla kontrol ederiz; tasarımı da yalnız kolay durumda değil, en zor durumda deneriz. Bu derste prototipi çoğaltıp üç şişeyi de bardaklara koydun. Ruler ile şişe boylarını ölçüp 3'e böldün: 200 → 67 (✓), 250 → 83 (✗), 260 → 87 (✗); bardak 70 mm olduğu için uzun şişeler sallanır. Üstten bakınca termos ile bardak arasında her yanda yalnız 2,5 mm boşluk kaldığını, yaklaşık 15 mm'lik parmağın sığmadığını gördün.",
  "o": "Pet şişeyle test etseydik her şey iyi görünürdü. En uzun ve en kalın şişe olan termos, sorunları ortaya çıkardı.",
  "k": "Bir köprüyü denerken üstünden bisiklet değil, en ağır kamyon geçirilir. Köprü en zor yükü taşıyorsa ötekileri de taşır.",
  "d": {"q": "Şişe 240 mm ise bardak en az kaç mm derin olmalı?", "c": ["60", "80", "120"], "r": 1,
        "n": "240 ÷ 3 = 80."},
  "adim": [3, 4, 5, 6, 8, 9]},
 {"b": "Bulgudan karara",
  "s": "Test sonuçlarından bir değişiklik listesi çıkarmayı anladın mı?",
  "a": "Test sonuçlarını bir tabloya yazarız: ne oldu, ne yapacağım. ✗ alan her satır gelecek sürüm için bir iş olur; ✓ alan parçayı boşuna değiştirmeyiz. Bu derste geçen prototipi yeşile, kalanları kırmızıya boyadın ve test tablosunu doldurdun. Sıra arkadaşın prototipini inceleyip geri bildirim matrisine yazdı. Sonunda prototip günlüğüne v2 için değişiklik listeni çıkardın: bardağı 100 mm derin yap, önüne parmak oyuğu aç, plakayı 140 mm'ye uzat.",
  "o": "Kelepçe testte sorun çıkarmadı; Mert onu listeye yazmadı, aynı bıraktı.",
  "k": "Doktor tahlil sonucuna bakar; normal çıkan değerlere dokunmaz, yalnız sorunlu olanı tedavi eder.",
  "d": {"q": "Testte ✓ alan bir parçayla ne yaparız?", "c": ["Mutlaka değiştiririz", "Aynı bırakırız", "Sileriz"], "r": 1,
        "n": "Yalnız ✗ alanlar değişir."},
  "adim": [10, 11, 12, 13]},
]

ANLAMA["tasarim-32"] = [
 {"b": "Değişiklik zinciri",
  "s": "Bir değişikliğin başka parçaları da etkilediğini anladın mı?",
  "a": "Bir parçayı değiştirince ona bağlı parçalar da değişebilir; bu yüzden değiştirmeden önce “Bu değişiklik başka neyi etkiler?” diye sorarız. Bu derste A4'e değişiklik zinciri tablosu çizdin. v1'i kopyalayıp Ungroup yaptın, bardağı ve iç Hole'u 70'ten 100'e, plakayı 110'dan 140'a uzattın. Bardak 30 uzayınca kolların ve sıra numarasının da 30 yukarı çıkması gerekti: alt kol 73'ten 103'e, üst kol 104'ten 134'e. Kolların arası yine 25 kaldı.",
  "o": "Mert yalnız bardağı uzatsaydı kelepçe bardağın hizasında kalırdı ve sıraya takılamazdı.",
  "k": "Bir duvara kapı açınca yalnız duvar değişmez; kapı kasası, kilit ve eşik de gerekir. Bir değişiklik bir zincir başlatır.",
  "d": {"q": "Bardağı 20 mm uzatsaydık kollar kaç mm yukarı çıkmalıydı?", "c": ["10", "20", "40"], "r": 1,
        "n": "Bardak ne kadar uzarsa kollar da o kadar çıkar."},
  "adim": [2, 3, 4, 5, 6, 7]},
 {"b": "Oyuk açmak",
  "s": "Hole kutuyla bir parçaya oyuk açmayı anladın mı?",
  "a": "Bir parçanın kenarından küçük bir parça çıkarmaya oyuk açmak denir; Tinkercad'de oyuk, Hole yapılmış bir kutuyla açılır. Bu derste Box 30 × 10 × 40'ı Hole yaptın, 60 yukarı kaldırıp bardağın ön duvarına, tam ortaya koydun. Bütün parçaları gruplayınca bardağın önünde 30 mm genişliğinde, 40 mm derinliğinde bir parmak oyuğu açıldı.",
  "o": "Oyuk bardağın üst kenarından 40 mm aşağı iniyor. Termosu tutmak için parmaklar buradan girer, şişe yine yerinde kalır.",
  "k": "Kurabiye kutusunun kapağındaki tutma çentiği gibi: küçük bir boşluk, kapağı açmayı kolaylaştırır.",
  "d": {"q": "Oyuk kutusunu gruba katmayı unutursak ne olur?", "c": ["Oyuk açılmaz", "Bardak büyür", "Renk değişir"], "r": 0,
        "n": "Hole ancak Group ile keser."},
  "adim": [8, 9]},
 {"b": "Yeniden test ve durmak",
  "s": "Değişiklikten sonra yeniden test etmeyi ve ne zaman duracağını anladın mı?",
  "a": "Değişiklikten sonra testleri yeniden yaparız; önceki testte ✓ alanları da, çünkü bir düzeltme başka bir şeyi bozmuş olabilir. Bu derste üç şişeyi v2'ye koyup bütün testleri tekrarladın: hepsi sığdı, 67, 83 ve 87 artık 100'den küçük, parmak oyuktan giriyor, kelepçe kollarının arası hâlâ 25. A4'te v1 ve v2'yi yan yana yazdın, sürüm notunu tamamladın. Bütün ölçütler ✓ olduğunda sürüm hazırdır; yeni değişiklik ancak yeni bir ihtiyaç çıkarsa yapılır.",
  "o": "v2 bütün testleri geçti. Mert süs eklemek yerine sunuma hazırlanmaya karar verdi.",
  "k": "Bisikletin frenini tamir eden usta, işi bitince freni de zili de lastikleri de bir kez daha dener.",
  "d": {"q": "Geçen hafta ✓ alan testi neden yeniden yaparız?", "c": ["Değişiklik onu bozmuş olabilir", "Süre geçsin diye", "Gerek yoktur"], "r": 0,
        "n": "Kollar taşındığı için kelepçe testi yeniden yapılır."},
  "adim": [10, 11, 12, 13]},
]

ANLAMA["tasarim-33"] = [
 {"b": "Sunumun hikâyesi",
  "s": "Projeni beş adımlık bir hikâye gibi anlatmayı anladın mı?",
  "a": "İyi bir sunum projenin yolculuğunu sırayla anlatır: sorun, kullanıcı, çözüm, test, sonuç. Dinleyen kişi her adımda bir sonrakinin nedenini anlar. Bu derste A4'e beş kutu çizip her kutuya projenden kısa bir not yazdın. Sonra her kutudan bir cümle çıkararak bir dakikalık konuşma metnini hazırladın: şişeler klavyeye dökülüyordu, Can, Elif ve Zeynep'i dinledim, sıraya takılan bir yuva yaptım, test edip v2'de bardağı derinleştirdim, şimdi bütün şişeler güvende.",
  "o": "15. haftadaki asansör konuşmasında üç parça vardı: sorun, çözüm, neden iyi. Bu sunumda kullanıcıyı ve testi de anlatıyoruz, çünkü dinleyen kişi çözüme nasıl ulaştığımızı merak eder.",
  "k": "Bir masal “Bir varmış bir yokmuş” diye başlar, sonra sorun çıkar, kahraman çözer, sonunda herkes mutlu olur. Sırası karışan masal anlaşılmaz.",
  "d": {"q": "Sunumun beş adımında “test”ten hemen sonra ne gelir?", "c": ["Sonuç", "Sorun", "Kullanıcı"], "r": 0,
        "n": "Sorun, kullanıcı, çözüm, test, sonuç."},
  "adim": [2, 11]},
 {"b": "Görsel kanıt",
  "s": "Doğru açıdan ekran görüntüsü alıp söylediğini resimle göstermeyi anladın mı?",
  "a": "Doğru açıdan alınmış bir resim, uzun bir anlatımdan daha iyi kanıttır. Bu derste “Buyuk Proje - Sunum” adlı yeni bir tasarım açıp v1'i, v2'yi ve termosu yapıştırdın. v2'yi sıra kenarına taktın, termosu içine koydun ve Text ile “v1”, “v2” etiketlerini yazdın. Sağ tıkla sürükleyerek kelepçenin, termosun ve oyuğun birlikte göründüğü açıyı seçtin. Win + Shift + S ile üç ekran görüntüsü aldın: yandan, önden (parmak oyuğu) ve üstten (numara ve kelepçe).",
  "o": "v1 ile v2'yi yan yana koymak, neyin değiştiğini tek bakışta gösterir. Dinleyen kişi “bardak derinleşmiş” diye kendisi görür.",
  "k": "Kayıp bir eşyayı tarif ederken “mavi, küçük, fermuarlı” demek yerine fotoğrafını göstermek çok daha hızlıdır.",
  "d": {"q": "Parmak oyuğunu göstermek için hangi açıdan görüntü alırız?", "c": ["Önden", "Alttan", "Hiçbiri, gerek yok"], "r": 0,
        "n": "Oyuk bardağın ön duvarında."},
  "adim": [3, 4, 5, 6, 7, 8]},
 {"b": "Poster ve prova",
  "s": "Uzaktan okunan bir poster hazırlamayı ve konuşmanı prova etmeyi anladın mı?",
  "a": "Poster uzaktan bakılınca anlaşılmalıdır: büyük başlık, büyük resim, az yazı. Göz posteri yukarıdan aşağıya okur. Bu derste A4'ü dik tutup düzeni kurşun kalemle çizdin: üstte başlık, ortada v2'nin çizimi, altta test tablosu ve bir sonuç cümlesi. Sonra konuşmanı posteri göstererek sıra arkadaşına anlattın; o süre tuttu ve bir dakikayı geçen yerleri kısalttın. Arkadaşının sorduğu iki soruyu ve cevaplarını not aldın.",
  "o": "Mert'in ilk provası iki dakika sürdü. Uzun cümleleri kısaltınca bir dakikaya indi.",
  "k": "Yol tabelalarında uzun cümle yazmaz; büyük harf ve bir ok vardır, çünkü sürücü onu uzaktan ve hızlıca okur.",
  "d": {"q": "Posterde en büyük yazılması gereken nedir?", "c": ["Başlık", "Test tablosunun satırları", "Tarih"], "r": 0,
        "n": "Başlık üç metreden okunmalı."},
  "adim": [9, 10, 12, 13]},
]

ANLAMA["tasarim-34"] = [
 {"b": "Patlatılmış görünüm",
  "s": "Bir ürünün parçalarını patlatılmış görünümle göstermeyi anladın mı?",
  "a": "Patlatılmış görünüm, bir ürünün parçalarını birbirinden biraz ayırıp aynı sırayla göstermektir. Ürünün hangi parçalardan oluştuğunu ve nasıl birleştiğini tek resimde anlatır. Bu derste “Buyuk Proje - Parcalar” adlı yeni tasarıma v2'yi yapıştırıp Ungroup yaptın. Bardak silindirini, iç Hole'u, süzgeç deliğini ve oyuk kutusunu yeniden grupladın; böylece bardak tek parça kaldı. Sonra plakayı yaklaşık 40, kolları ve numarayı yaklaşık 80 mm arkaya taşıdın, numarayı 30 yukarı kaldırdın. Text ile 1, 2, 3, 4 yazıp görüntüsünü aldın.",
  "o": "Bardağı gruplamasaydık Hole'lar bardaktan ayrılır, oyuk ve delik kaybolurdu. Patlatılmış görünümde her parça kendi şekliyle görünmeli.",
  "k": "Mobilya kutusundan çıkan kurulum kâğıdında vidalar, raflar ve yan duvarlar ayrık çizilir. Kâğıda bakan kişi neyin nereye takılacağını anlar.",
  "d": {"q": "Patlatılmış görünümde parçaları nasıl taşırız?", "c": ["Aynı sırayla, aralarında boşluk bırakarak", "Rastgele dağıtarak", "Üst üste koyarak"], "r": 0,
        "n": "Sıra korunur ki nasıl birleştiği anlaşılsın."},
  "adim": [2, 3, 4, 5]},
 {"b": "Portfolyo",
  "s": "Projenin yolculuğunu bir portfolyoda toplamayı anladın mı?",
  "a": "Portfolyo, bir tasarımcının işlerini ve sürecini gösteren dosyadır. Yalnız son ürünü değil, oraya nasıl ulaştığını da gösterir. Bu derste bir A4'ü ikiye katlayıp dört sayfalık bir kitapçık yaptın: kapakta proje adı ve çizim, ikinci sayfada sorun, kullanıcı ve fikir, üçüncü sayfada v1 ile v2 ve test sonuçları, dördüncü sayfada öğrendiğin üç şey. Her sayfada bir resim ve birkaç kısa satır var.",
  "o": "Ziyaretçi yalnız v2'yi görse, termosun neden sallandığını ve bardağın neden 100 mm olduğunu bilemezdi. Üçüncü sayfadaki test sonuçları bunu anlatıyor.",
  "k": "Bir aşçının yemek defterinde yalnız tabağın fotoğrafı değil, malzemeler ve yapılış sırası da yazar. Böylece okuyan kişi yemeğin nasıl yapıldığını öğrenir.",
  "d": {"q": "Portfolyo neyi gösterir?", "c": ["Yalnız son ürünü", "Ürünü ve oraya giden yolculuğu", "Yalnız ürünün rengini"], "r": 1,
        "n": "Sorun, kullanıcı, fikir, prototip, test."},
  "adim": [6, 7, 8, 9, 10]},
 {"b": "Fuar, geri bildirim ve yansıtma",
  "s": "Projeni fuarda sunup ziyaretçi notlarından bir sonraki adımı çıkarmayı anladın mı?",
  "a": "Tasarım fuarında her tasarımcı standında posterini, modelini ve portfolyosunu gösterir; ziyaretçiler dinler ve not bırakır. Bu derste masana standını kurdun ve bir A4'ü dört bölmeli ziyaretçi kartına çevirdin: beğendim, değiştirilmeli, sorular, fikirler. Önce bir grup sundu, öbürü gezdi; sonra yer değiştirdiniz. Sonunda kartındaki notları okuyup bir fikri portfolyondaki “v3 fikri” kutusuna yazdın ve tasarım günlüğüne bu projede öğrendiklerini yazdın.",
  "o": "Mert'in kartında “kalem yuvası” fikri vardı. Bu fikir v3'ün başlangıcı olabilir: tasarım bir sunumla bitmez, geliştirilmeye devam eder.",
  "k": "Bir kitap yazarı okurların yorumlarını okur ve bir sonraki kitabını daha iyi yazar.",
  "d": {"q": "Ziyaretçi kartındaki bir fikri nereye yazdık?", "c": ["Posterin başlığına", "Portfolyodaki “v3 fikri” kutusuna", "Hiçbir yere"], "r": 1,
        "n": "Tasarım geliştirilmeye devam eder."},
  "adim": [11, 12, 13]},
]

ANLAMA["tasarim-1"] = [
 {"b": "Tasarım nedir?",
  "s": "Tasarımın bir sorunu çözmek için yapılan plan olduğunu anladın mı?",
  "a": "Tasarım, bir sorunu çözmek ya da bir işi kolaylaştırmak için düşünülerek yapılan plandır; sonunda bir eşya, bir yer ya da bir hizmet çıkar. Bu derste açılmayan şişe ve ucu kırılan kalem örnekleriyle başladık. Tırtıklı kapak elin kaymasını önlüyor, altıgen kalem masadan yuvarlanmıyor. Sonra yerinden kalkmadan sınıfa bakıp beş eşya seçtin ve her birinin hangi sorunu çözdüğünü tahtadaki tabloya yazdık.",
  "o": "Sandalyenin sırt dayanağı da bir tasarımdır: biri sırtı ağrımasın diye onu düşünmüş.",
  "k": "Bir aşçı yemeği rastgele yapmaz, tarife göre yapar. Tasarım da bir eşyanın tarifi gibidir: önce düşünülür, sonra yapılır.",
  "d": {"q": "Aşağıdakilerden hangisi tasarlanmıştır?", "c": ["Yaprak", "Şemsiye", "Taş"], "r": 1,
        "n": "Şemsiyeyi insanlar bir amaçla yapmıştır."},
  "adim": [1]},
 {"b": "Tasarım izi",
  "s": "Bir eşyadaki tasarım izini bulmayı anladın mı?",
  "a": "Tasarım izi, tasarımcının bir eşyada verdiği kararın görünen yüzüdür: tutma yeri, şekil, renk, malzeme ya da küçük bir çıkıntı. Tasarımcı gibi bakan kişi “Bu neden böyle yapılmış?” diye sorar. Bu derste makasın parmak deliklerini, klavyedeki F ve J tuşlarının çıkıntısını konuştuk. Kendi seçtiğin eşyada da bir tasarım izi bulup sıra arkadaşına anlattın.",
  "o": "F ve J'deki çıkıntı sayesinde klavyeye bakmadan parmaklarını doğru yere koyabilirsin.",
  "k": "Kapı kolunun eğri olması da bir izdir: elin kolayca kavrasın diye öyle yapılmıştır.",
  "d": {"q": "Klavyede F ve J tuşlarındaki çıkıntı ne işe yarar?", "c": ["Süs olsun diye", "Bakmadan parmağını yerleştirmek için", "Tuş daha sağlam olsun diye"], "r": 1,
        "n": "Parmak çıkıntıyı hissedip doğru yeri bulur."},
  "adim": [1, 10]},
 {"b": "Paint ile göstermek",
  "s": "Paint'te bir eşyayı çizip tasarım izini göstermeyi anladın mı?",
  "a": "Bir fikri anlatmanın en kolay yollarından biri onu çizmektir. Bu derste Başlat'a “paint” yazıp Paint'i açtın. Kalem ve Şekiller araçlarını denedin; seçtiğin eşyayı dikdörtgen, daire ve üçgen gibi basit şekillerle çizdin. Kırmızı bir okla tasarım izini gösterdin, Metin aracıyla ne işe yaradığını yazdın, sayfaya başlık koydun ve resmi PNG olarak kaydettin.",
  "o": "Çizimin güzel olması gerekmez; okun ve yazının neyi gösterdiği anlaşılsın yeter.",
  "k": "Haritadaki ok “buradasın” der. Senin okun da “tasarım izi burada” der.",
  "d": {"q": "Paint'te yanlış bir çizgiyi geri almak için ne yaparız?", "c": ["Ctrl + Z", "Ctrl + S", "Enter"], "r": 0,
        "n": "Ctrl + Z son yapılanı geri alır."},
  "adim": [2, 3, 4, 5, 6, 7, 8, 9]},
]

ANLAMA["tasarim-2"] = [
 {"b": "Kullanılabilirlik ve ergonomi",
  "s": "Bir ürünün kolay kullanılması ve vücuda uygun olmasının ne demek olduğunu anladın mı?",
  "a": "Kullanılabilirlik, bir ürünün kolay anlaşılması ve kolay kullanılmasıdır; iyi bir ürün nasıl kullanılacağını kendisi gösterir. Ergonomi ise ürünün insan vücuduna uygun olmasıdır: ele oturur, yormaz. Bu derste “İTİNİZ” yazan ama çekmek için kolu olan kapıyı konuştuk: herkes önce çekiyor, çünkü kol “çek” diyor. Köşeli bir fare ile elin kavisine göre yapılmış fareyi karşılaştırdık.",
  "o": "Kapıyı yanlış açan kişi suçlu değildir; sorun tasarımdadır. İyi tasarım yazıya gerek bırakmaz.",
  "k": "Makasın parmak delikleri ele göre yapılmıştır; ters tutsan bile hemen fark edersin.",
  "d": {"q": "Kapıda düz bir plaka varsa ne yaparız?", "c": ["İteriz", "Çekeriz", "Kilitleriz"], "r": 0,
        "n": "Plaka itmeyi, kol çekmeyi anlatır."},
  "adim": [1]},
 {"b": "Estetik ve tasarım çeşitleri",
  "s": "Güzel görünmenin tek başına yetmediğini ve tasarımın çeşitlerini anladın mı?",
  "a": "Estetik, bir ürünün renk ve şekliyle göze hoş gelmesidir. İnsan güzel bir eşyayı kullanmak ister, ama yalnız güzel olmak yetmez: kulpsuz, şık bir fincan sıcak çayda eli yakar. Bu derste iyi tasarımın üç soruyla değerlendirildiğini gördük: Kullanması kolay mı? Vücuda uygun mu? Göze hoş mu? Tasarımın çeşitlerini de tanıdık: ürün, grafik, mimari, dijital ve moda.",
  "o": "Ürün Dedektifleri etkinliğinde kulpsuz fincan yalnız “göze hoş mu?” sorusundan ✓ aldı.",
  "k": "Çok güzel ama ayağını sıkan bir ayakkabı giymek istemezsin; iyi ayakkabı hem güzel hem rahattır.",
  "d": {"q": "Okul binası hangi tasarım çeşidine girer?", "c": ["Mimari", "Moda", "Grafik"], "r": 0,
        "n": "Binaları mimarlar tasarlar."},
  "adim": [1, 10]},
 {"b": "Paint'te önce ve sonra",
  "s": "Paint'te bir kötü tasarımı çizip düzeltmeyi anladın mı?",
  "a": "Bir tasarımı düzeltirken önceki ve sonraki hâli yan yana koymak farkı kolay gösterir. Bu derste Paint'te Şekiller'den yamukla kulpsuz bir fincan çizdin ve Renk ile doldur aracıyla boyadın. Seç aracıyla fincanı çerçeveleyip Ctrl + C ve Ctrl + V ile kopyaladın, kopyaya kulp ekledin. Altlarına “önce ✗” ve “sonra ✓” yazıp resmi PNG olarak kaydettin.",
  "o": "Boya bütün sayfaya yayıldıysa çizgide küçük bir boşluk vardır; çizgiyi kapatınca yalnız fincan boyanır.",
  "k": "Bir odanın eski ve yeni fotoğrafını yan yana koyunca neyin değiştiğini herkes hemen görür.",
  "d": {"q": "Paint'te bir şekli kopyalamak için önce hangi aracı kullanırız?", "c": ["Seç", "Kalem", "Metin"], "r": 0,
        "n": "Seçtikten sonra Ctrl + C ve Ctrl + V."},
  "adim": [2, 3, 4, 5, 6, 7, 8, 9]},
]

ANLAMA["tasarim-3"] = [
 {"b": "Beş adım ve problem",
  "s": "Tasarım odaklı düşünmenin beş adımını ve problemin ne olduğunu anladın mı?",
  "a": "Tasarımcılar bir sorunu çözerken beş adım izler: empati (kullanıcıyı anla), tanımla (sorunu netleştir), fikir (çok çözüm düşün), prototip (basit bir model yap) ve test (kullanıcıyla dene). Her şey bir problemle başlar. Problem, birini zorlayan ya da olması gerektiği gibi olmayan durumdur. Bu derste sallanan sıra, yuvarlanan kalem ve tahtanın arkadan görünmeyen alt satırı gibi örnekler konuştuk.",
  "o": "Her gün yaşadığımız için bazı problemlere alışırız ve onları fark etmeyiz. Tasarımcı alıştığı şeylere yeniden bakar.",
  "k": "Doktor tedaviye başlamadan önce hastayı dinler ve sorunun ne olduğunu bulur. Tasarım da sorunu bulmakla başlar.",
  "d": {"q": "Tasarım odaklı düşünmenin ilk adımı hangisidir?", "c": ["Test", "Empati", "Prototip"], "r": 1,
        "n": "Önce kullanıcıyı anlarız."},
  "adim": [1, 2]},
 {"b": "Gözlem ve dört soru",
  "s": "Gözlem yapmayı ve problemi dört soruyla anlatmayı anladın mı?",
  "a": "Gözlem bakmak değil, dikkatle izlemektir. Bu derste yerinden kalkmadan iki dakika sessizce sınıfı izledin; kimin nerede zorlandığını fark ettin ve problemleri sırayla söyleyip tahtaya yazdık. Günlük hayattan da problemler ekledik. Bir problemi anlatırken dört soru sorarız: Kim zorlanıyor? Nerede? Ne zaman? Neden?",
  "o": "Problemi söylerken birini suçlamayız. “Biri dağıtıyor” değil, “Çöp kutusu çok uzakta” deriz; böylece çözüm düşünmek kolaylaşır.",
  "k": "Bir dedektif olayı çözerken kim, nerede, ne zaman, neden diye sorar. Problem avcısı da aynı soruları sorar.",
  "d": {"q": "“Öndeki arkadaşın başı kapatıyor” cümlesi hangi sorunun cevabıdır?", "c": ["Kim?", "Ne zaman?", "Neden?"], "r": 2,
        "n": "Neden sorusu problemin sebebini söyler."},
  "adim": [1, 2, 10]},
 {"b": "Paint'te problemi göstermek",
  "s": "Bir problemi Paint'te çizip dört soruyla göstermeyi anladın mı?",
  "a": "Bir problemi çizmek, onu başkasına anlatmanın kolay yoludur. Bu derste listeden bir problem seçip olduğu yeri Paint'te basit şekillerle çizdin. Kırmızı rengi ve kalın çizgiyi seçip ovalle problemi çevreledin. Metin aracıyla yanına kim, nerede, ne zaman ve neden sorularının cevaplarını yazdın, kırmızı bir başlık ekledin ve resmi PNG olarak kaydettin.",
  "o": "Bugün çözüm çizmedik; yalnız problemi gösterdik. Çözümü bulmadan önce problemi iyi anlamak gerekir.",
  "k": "Haritada “buradasın” diye işaretlenen kırmızı nokta gibi, kırmızı daire de “problem burada” der.",
  "d": {"q": "Paint'te çizgiyi kalınlaştırmak için ne kullanırız?", "c": ["Boyut", "Seç", "Kova"], "r": 0,
        "n": "Boyut düğmesi çizgi kalınlığını seçer."},
  "adim": [3, 4, 5, 6, 7, 8, 9]},
]

ANLAMA["tasarim-4"] = [
 {"b": "Empati ve kullanıcı",
  "s": "Empatinin ne olduğunu ve tasarımcının kullanıcı için tasarladığını anladın mı?",
  "a": "Empati, kendini başkasının yerine koyup onun ne hissettiğini ve neden zorlandığını anlamaya çalışmaktır. Kullanıcı ise bir ürünü kullanacak kişidir; tasarımcı kendisi için değil, kullanıcı için tasarlar. Bu derste “Bir Gün Onun Yerinde Olsaydım” canlandırmasında kolu alçıda olan bir arkadaşın, gözlüğünü unutan birinin ya da okula yeni gelen bir öğrencinin gününü düşündük.",
  "o": "Bize kolay gelen bir şey başkasına zor gelebilir: iki elimizle fermuarı düşünmeden açarız, tek elle açılmaz.",
  "k": "Yaşlı bir dedenin telefonunun tuşları büyük olmalıdır; tasarımcı dedenin gözüyle bakmazsa bunu fark etmez.",
  "d": {"q": "Tasarımcı kimin için tasarlar?", "c": ["Kendisi için", "Kullanıcı için", "Hiç kimse için"], "r": 1,
        "n": "Ürünü kullanacak kişiyi düşünür."},
  "adim": [1, 3, 4]},
 {"b": "Empati haritası",
  "s": "Empati haritasının dört bölmesini anladın mı?",
  "a": "Empati haritası kullanıcıyı dört soruyla anlamamızı sağlar: Ne söylüyor? Ne düşünüyor? Ne yapıyor? Ne hissediyor? Ortada kullanıcı vardır. Bu derste haritayı önce tahtada birlikte doldurduk. Sonra Paint'te Shift ile iki düz çizgi çizip sayfayı dört bölmeye ayırdın, başlıkları yazdın, Söylüyor bölmesine konuşma balonu ekledin ve diğer bölmeleri doldurup resmi kaydettin.",
  "o": "Söylenen ile düşünülen farklı olabilir: “Çantamı açar mısın?” diyen kişi içinden “Herkese yük oluyorum” diye düşünebilir.",
  "k": "Bir arkadaşın “İyiyim” derken yüzü üzgünse, söylediği ile hissettiği farklıdır. İyi bir dinleyici bunu fark eder.",
  "d": {"q": "“Yorgun, biraz üzgün” hangi bölmeye yazılır?", "c": ["Hissediyor", "Söylüyor", "Yapıyor"], "r": 0,
        "n": "Duygular Hissediyor bölmesine yazılır."},
  "adim": [2, 5, 6, 7, 8, 9]},
 {"b": "Açık uçlu soru",
  "s": "Kullanıcıya açık uçlu soru sormayı anladın mı?",
  "a": "Kullanıcıyı anlamak için sorular sorar ve sözünü kesmeden dinleriz. “Evet” ya da “hayır” ile cevaplanmayan açık uçlu sorular bize daha çok şey öğretir. Bu derste “Zor mu?” yerine “En çok neyi yaparken zorlanıyorsun?” diye sormayı öğrendik ve haritasını yaptığın kişiye soracağın bir soruyu arkadaşına söyledin.",
  "o": "Videoda Elif “Zor mu?” diye sorsaydı Mert yalnız “Evet” derdi. Açık uçlu soru sayesinde Mert'in yazı yazarken kâğıdının kaydığını öğrendi.",
  "k": "Doktor “Ağrın var mı?” diye değil, “Nerede, ne zaman ağrıyor?” diye sorar; böylece sorunu daha iyi anlar.",
  "d": {"q": "Hangisi açık uçlu bir sorudur?", "c": ["Zor mu?", "Sever misin?", "Bunu kullanırken neler oluyor?"], "r": 2,
        "n": "Evet ya da hayır ile cevaplanamaz."},
  "adim": [4, 10]},
]

ANLAMA["tasarim-5"] = [
 {"b": "Beyin fırtınası ve çok fikir",
  "s": "Beyin fırtınasının ne olduğunu ve neden çok fikir ürettiğimizi anladın mı?",
  "a": "Beyin fırtınası, bir problem için kısa sürede, birbirimizi yargılamadan olabildiğince çok fikir üretmektir. Fikirlerin sayısı önemlidir: ne kadar çok fikir üretirsek içinden iyi bir fikir çıkma ihtimali o kadar artar. Seçmeyi sonraya bırakırız. Bu derste “okula geç kalmayı engelleyen çılgın alarm” için beş dakikada tahtaya fikirler yazdık.",
  "o": "İlk aklımıza gelen fikir çoğu zaman en iyisi değildir; iyi fikir genellikle listenin ortasında ya da sonunda çıkar.",
  "k": "Balıkçı tek oltayla değil, geniş bir ağla daha çok balık yakalar. Çok fikir de geniş bir ağ gibidir.",
  "d": {"q": "Beyin fırtınasında ilk amaç nedir?", "c": ["En iyi fikri hemen bulmak", "Çok sayıda fikir üretmek", "Fikirleri eleştirmek"], "r": 1,
        "n": "Seçmek sonraya kalır."},
  "adim": [2, 3]},
 {"b": "Dört altın kural",
  "s": "Beyin fırtınasının dört altın kuralını anladın mı?",
  "a": "1. Eleştirmek yasak. 2. Çılgın fikirler serbest. 3. Ne kadar çok fikir, o kadar iyi. 4. Fikirleri birleştir. Birinin fikrine “olmaz” demek yerine “Evet, ve...” diye ekleriz. Derse “Uçan Ayakkabı” ısınmasıyla başladık; “olmaz” kelimesi yasaktı. Sonra iki fikri birleştirip yeni bir fikir bulduk.",
  "o": "Bir fikre “saçma” denince o kişi bir daha fikir söylemek istemez; böylece belki en iyi fikri hiç duyamayız.",
  "k": "“Odada kaçan alarm” ile “kalkınca susan halı” birleşince yeni fikir çıkar: alarm kaçar, ancak halıya basınca susar.",
  "d": {"q": "Arkadaşının fikrine ne demeliyiz?", "c": ["Olmaz", "Evet, ve...", "Bu saçma"], "r": 1,
        "n": "Fikrin üzerine ekleriz."},
  "adim": [1, 9]},
 {"b": "Fikirleri gruplamak ve dijital notlar",
  "s": "Fikirleri gruplamayı ve Paint'te yapışkan not hazırlamayı anladın mı?",
  "a": "Fikirler çoğalınca benzer olanları bir araya koyarız: bu derste Mekanik, Dijital ve Eğlenceli diye üç grup yaptık. Paint'te Shift ile kare çizip kova ile boyadın, Metin aracıyla içine bir fikir yazdın. Notu Seç, Ctrl+C ve Ctrl+V ile çoğaltıp sürükledin, notları renklerine göre gruplayıp resmi kaydettin.",
  "o": "Gruplayınca hangi tür fikrimizin az olduğunu görürüz; örneğin hiç eğlenceli fikir yoksa o konuda da düşünebiliriz.",
  "k": "Mekanik: yatağı sallayan alarm. Dijital: matematik sorusu soran alarm. Eğlenceli: dans edince susan alarm.",
  "d": {"q": "“Matematik sorusu soran alarm” hangi gruba girer?", "c": ["Mekanik", "Dijital", "Eğlenceli"], "r": 1,
        "n": "Ekran ve program kullanır."},
  "adim": [4, 5, 6, 7, 8, 10]},
]

ANLAMA["tasarim-6"] = [
 {"b": "SCAMPER nedir?",
  "s": "SCAMPER'ın ne işe yaradığını anladın mı?",
  "a": "SCAMPER, var olan bir nesneden yeni fikir çıkarmak için sorduğumuz soruların listesidir. Her harf bir sorudur. Bu derste ilk üç harfi öğrendik: S Yer değiştir, C Birleştir, A Uyarla. Bir ürünü bu sorularla değiştirince ortaya yeni bir ürün çıkar.",
  "o": "Yeni bir şey bulmak için her zaman sıfırdan başlamak gerekmez; var olan bir nesneye soru sorarak da yeni fikir bulunur.",
  "k": "Bir bisiklete “Neyle birleştirebilirim?” diye sorunca sepetli bisiklet, “Ne çıkarabilirim?” diye sorunca pedalsız denge bisikleti çıkar.",
  "d": {"q": "SCAMPER ne için kullanılır?", "c": ["Var olan bir nesneden yeni fikir çıkarmak için", "Resim boyamak için", "Hesap yapmak için"], "r": 0,
        "n": "Her harf bir sorudur."},
  "adim": [1]},
 {"b": "S, C ve A harfleri",
  "s": "Yer değiştir, Birleştir ve Uyarla sorularını anladın mı?",
  "a": "S Yer değiştir: bir parçanın ya da malzemenin yerine başka bir şey koyarız; şemsiyenin kumaşı yerine şeffaf plastik gibi. C Birleştir: iki nesneyi bir araya getiririz; kalem ve silgiden silgili kalem gibi. A Uyarla: başka yerde işe yarayan bir fikri kullanırız; tüye yapışan dikenli tohumdan cırt cırt bant gibi.",
  "o": "Bir ürün aynı anda birkaç harfle geliştirilebilir: Fenerli Şemsiye önce C ile doğdu, sonra S ile şeffaf oldu.",
  "k": "Kedilerin gözü karanlıkta ışığı yansıtır; bu fikirden yol kenarındaki kedi gözü reflektörler yapıldı. Bu A'dır.",
  "d": {"q": "Kalem ile silgiyi bir araya getirmek hangi harftir?", "c": ["S", "C", "A"], "r": 1,
        "n": "C: Birleştir."},
  "adim": [1, 9]},
 {"b": "Nesne hibritleri ve Paint",
  "s": "İki nesneyi birleştirip Paint'te çizmeyi anladın mı?",
  "a": "Nesne Hibritleri etkinliğinde kurayla iki nesne seçtik, birleştirip yeni ürüne ad verdik ve ne işe yaradığını söyledik. Paint'te iki nesneyi şekillerle ayrı ayrı çizdin, Seç aracıyla birini taşıyıp diğerine ekledin, gerekirse Döndür ile çevirdin. Sonra ad ve oklar ekleyip resmi kaydettin.",
  "o": "Garip görünen eşleşmeler bazen en ilginç ürünleri çıkarır; önemli olan yeni ürünün bir işe yaramasıdır.",
  "k": "Şemsiye ve el feneri birleşince Fenerli Şemsiye çıktı: karanlıkta yolu aydınlatır, arabalar seni uzaktan görür.",
  "d": {"q": "Paint'te bir parçayı taşımak için hangi aracı kullanırız?", "c": ["Kova", "Seç", "Silgi"], "r": 1,
        "n": "Seç, sonra sürükle."},
  "adim": [2, 3, 4, 5, 6, 7, 8, 10]},
]

ANLAMA["tasarim-7"] = [
 {"b": "Tek problem, çok çözüm",
  "s": "Bir problemin birden fazla çözümü olabileceğini anladın mı?",
  "a": "Bir problemin genellikle birden fazla çözümü vardır. Aklımıza gelen ilk çözümde durmaz, “Başka nasıl?” diye sormaya devam ederiz. Bu derste yağmurda ıslanmamak için şemsiye, yağmurluk ve saçak altında beklemek gibi farklı yollar konuştuk; sonra “anahtar kayboluyor” problemine üç çözüm bulduk.",
  "o": "İlk çözüm her zaman en iyisi olmaz; Emre önce sadece yeni anahtar yaptırmayı düşündü, oysa anahtar yine kaybolabilirdi.",
  "k": "Okula geç kalmamak için erken yatabilir, iki alarm kurabilir ya da çantanı akşamdan hazırlayabilirsin.",
  "d": {"q": "Bir probleme ilk çözümü bulunca ne yaparız?", "c": ["Hemen dururuz", "“Başka nasıl?” diye sormaya devam ederiz", "Problemi unuturuz"], "r": 1,
        "n": "İlk çözüm, son çözüm değildir."},
  "adim": [1, 2]},
 {"b": "Farklı yönlerden bakmak",
  "s": "Probleme nesne, yer ve alışkanlık yönünden bakmayı anladın mı?",
  "a": "Çözümler farklı yönlerden gelebilir: nesneyi değiştirmek, yeri düzenlemek ya da yeni bir alışkanlık edinmek. Anahtar problemi için nesne çözümü zilli anahtarlık, yer çözümü kapı yanına askı, alışkanlık çözümü anahtarı çantaya bağlamaktır. Her yönden bir çözüm aramak fikirlerimizi çeşitlendirir.",
  "o": "Hep aynı yönden bakarsak birbirine benzeyen çözümler buluruz; farklı yönler farklı fikirler getirir.",
  "k": "Su şişesini unutmamak için: şişeye askı takmak nesne, kapının yanına koymak yer, sabah ilk iş çantaya koymak alışkanlıktır.",
  "d": {"q": "“Kapının yanına askı koymak” hangi yönden bir çözümdür?", "c": ["Nesne", "Yer", "Alışkanlık"], "r": 1,
        "n": "Yeri düzenledik."},
  "adim": [2, 9]},
 {"b": "Çözüm matrisi, artı ve eksi",
  "s": "Üç çözümlü matris yapmayı ve artı, eksi yazmayı anladın mı?",
  "a": "Çözüm matrisi, çözümleri yan yana yazdığımız bir tablodur. Paint'te Shift ile iki dikey çizgi çizip sayfayı üçe böldün, her sütuna bir çözümün adını yazıp çizdin. Altına yeşille artısını, kırmızıyla eksisini yazdın ve kaydettin. Hangi çözümü seçeceğimize gelecek derste karar vereceğiz.",
  "o": "Her çözümün bir eksisi vardır; eksisiz çözüm bulmaya değil, eksileri görüp karşılaştırmaya çalışırız.",
  "k": "Şemsiye: artısı taşınır, eksisi rüzgârda ters döner. Yağmurluk: artısı eller serbest, eksisi çantada yer kaplar.",
  "d": {"q": "Matriste kırmızıyla ne yazdık?", "c": ["Artıları", "Eksileri", "Başlıkları"], "r": 1,
        "n": "Zayıf yanlar kırmızı."},
  "adim": [3, 4, 5, 6, 7, 8, 10]},
]

ANLAMA["tasarim-8"] = [
 {"b": "Fikir seçmek ve ölçüt",
  "s": "Fikir seçerken neden ölçüte baktığımızı anladın mı?",
  "a": "Çok fikir ürettikten sonra aralarından en uygun olanı seçeriz. Seçerken “en çok hangisini beğendim” diye değil, belirlediğimiz ölçütlere göre karar veririz. Ölçüt, bir fikri değerlendirmek için sorduğumuz sorudur. Bu derste üç ölçüt kullandık: İşe yarar mı? Yapılabilir mi? Ucuz mu?",
  "o": "Beğendiğimiz fikir her zaman en uygun fikir olmaz; videoda Emre zilli anahtarlığı beğenmişti ama ölçütlere bakınca en düşük puanı o aldı.",
  "k": "Okul gezisi için yer seçerken öğretmenler en eğlenceli yere değil; mesafeye, fiyata ve güvenliğe bakar.",
  "d": {"q": "Hangisi bir ölçüttür?", "c": ["Yapılabilir mi?", "Rengi ne?", "Adı ne?"], "r": 0,
        "n": "Fikri değerlendiren bir soru."},
  "adim": [1, 2]},
 {"b": "Karar matrisi",
  "s": "Karar matrisinde puan verip toplamayı anladın mı?",
  "a": "Karar matrisi, çözümleri satırlara, ölçütleri sütunlara yazdığımız bir tablodur. Her çözüme her ölçüt için 1 (az), 2 (orta) ya da 3 (çok) puan verir, puanları toplarız. En yüksek toplam en uygun çözümü gösterir. Anahtar problemi için çantaya bağlı ip 8, kapı yanına askı 7, zilli anahtarlık 5 puan aldı.",
  "o": "Puan verirken nedenini de söyleriz: “İşe yarar 3, çünkü anahtar hiç düşmez.” Nedeni olmayan puan, beğeniden farksızdır.",
  "k": "Bir bisiklet seçerken: hafif mi, sağlam mı, ucuz mu diye puan verip toplarsın; en yüksek toplamı alan bisikleti seçersin.",
  "d": {"q": "3 + 2 + 3 kaç puan eder?", "c": ["7", "8", "9"], "r": 1,
        "n": "Çantaya bağlı ipin toplamı."},
  "adim": [3, 4, 5, 6, 7, 8]},
 {"b": "Nokta oylaması",
  "s": "Nokta oylamasını ve matrisle karşılaştırmayı anladın mı?",
  "a": "Nokta oylamasında herkes en uygun bulduğu fikre bir nokta verir; en çok nokta alan fikir görünür olur. Bu derste herkes bir kez parmak kaldırdı, tahtaya nokta konuldu. Sonra sınıfın oylamasını kendi karar matrisinle karşılaştırdın ve resmini kaydettin.",
  "o": "Oylama ile matris aynı sonucu verirse kararımıza daha çok güveniriz; farklıysa nedenini konuşuruz.",
  "k": "Sınıf başkanı seçiminde de oy sayılır; ama iyi bir seçim için önce adayların ne yapacağına bakılır, yani ölçütlere.",
  "d": {"q": "Nokta oylamasında her öğrenci kaç nokta verir?", "c": ["Bir", "Üç", "İstediği kadar"], "r": 0,
        "n": "Herkes bir kez parmak kaldırır."},
  "adim": [9, 10]},
]

ANLAMA["tasarim-9"] = [
 {"b": "Eskiz nedir?",
  "s": "Eskizin ne olduğunu ve neden çizildiğini anladın mı?",
  "a": "Eskiz, bir fikri hızlıca gösteren basit bir çizimdir. Güzel olması değil, anlaşılır olması önemlidir. Tasarımcılar bir şeyi yapmadan önce mutlaka eskizini çizer; böylece fikirlerini başkalarına kolayca anlatırlar. Bu derste geçen hafta seçtiğimiz çantaya bağlı uzayan anahtarlığın eskizini çizdik.",
  "o": "Bir fikri sözle anlatmak uzun sürer ve karışabilir; videoda Arda, Defne'nin anlattığını ancak eskizi görünce anladı.",
  "k": "Mimarlar bir binayı yapmadan önce birkaç çizgiyle eskizini çizer; usta o çizime bakarak ne yapılacağını anlar.",
  "d": {"q": "Bir eskizde en önemli şey nedir?", "c": ["Çok güzel olması", "Anlaşılır olması", "Renkli olması"], "r": 1,
        "n": "Güzel değil, anlaşılır."},
  "adim": [1, 2]},
 {"b": "Kılavuz ve ana çizgiler",
  "s": "Çizime kılavuz çizgileriyle başlamayı anladın mı?",
  "a": "Kılavuz çizgileri, çizime başlarken kullandığımız silik ve ince çizgilerdir. Önce nesnenin ana şeklini ve yerini bu çizgilerle belirler, sonra üzerinden koyu çizgilerle çizeriz. Paint'te kılavuz için açık gri renk, ana çizgiler için siyah ve kalın çizgi kullandın; sonra uzayan ipi ve anahtarı ekledin.",
  "o": "Hemen koyu çizgiyle başlarsak yanlış yere çizdiğimizde düzeltmek zorlaşır; kılavuz çizgileri bize yol gösterir.",
  "k": "Bir yazıyı önce kurşun kalemle hafifçe çizgilere yazıp sonra kalemle üzerinden geçmek gibidir.",
  "d": {"q": "Çizime nasıl başlarız?", "c": ["Silik, ince kılavuz çizgileriyle", "Hemen koyu çizgilerle", "Boyayarak"], "r": 0,
        "n": "Önce silik, sonra koyu."},
  "adim": [3, 4, 5, 6]},
 {"b": "Etiket, ok ve yakın plan",
  "s": "Eskize etiket, ok ve yakın plan eklemeyi anladın mı?",
  "a": "Eskizde parçaların adlarını kısa etiketlerle yazar, oklarla hangi parçayı gösterdiğimizi belirtiriz. Küçük ama önemli bir parçayı yanına büyük bir daire içinde ayrıca çizeriz; buna yakın plan denir. Sen de oklarla çanta, uzayan ip ve anahtarı gösterdin, klipsin yakın planını çizip eskizini kaydettin.",
  "o": "Etiket olmazsa eskizi gören kişi ipi bir yılan ya da tel sanabilir; kısa bir ad karışıklığı önler.",
  "k": "Bir harita da etiketlerle okunur: nehir, köprü, okul. Etiket olmasa çizgilerin ne olduğunu bilemeyiz.",
  "d": {"q": "Küçük bir parçayı büyüterek ayrıca çizmeye ne denir?", "c": ["Kılavuz", "Yakın plan", "Etiket"], "r": 1,
        "n": "Detay da denir."},
  "adim": [7, 8, 9, 10]},
]

from dd_kur import anlama_ekle  # Dijital Dünya 1-9 ve 17-34 (dijital_*_data.py, "anlama")
anlama_ekle(ANLAMA)

from mbot_sayfa import anlama_mbot  # mBot ve mBot2 (mbot_kontrol.py)
anlama_mbot(ANLAMA)
