# -*- coding: utf-8 -*-
"""Ek etkinlikler · Tasarım, Robotik, İşlem ve Algoritma. Biçim ve lisans: okuldan_data.py (CC BY-NC-SA 4.0)."""
from dd_cizim import Z, K, P

T = {}   # Tasarım Odaklı Düşünme
R = {}   # 1. Seviye Robotik ve Kodlama
A = {}   # İşlem ve Algoritma

# ------------------------------------------------------------------ TASARIM
T[3] = dict(ad="Duyu dedektifi", kaynak=[("cevremiz", 1)], sure=20, mlz="Gözlem kâğıdı, kalem; bahçe ya da pencere önü",
    amac="Problem bulmanın ilk adımı iyi gözlemdir. Ekran kullanmadan, yalnız duyularımızla bakarız.",
    adim=["Kâğıdı dörde böl: Gördüm, Duydum, Kokladım, Dokundum.",
          "10 dakika sessizce aynı yerde dur. Her kutuya en az iki şey yaz. “Güzel” gibi yorum değil, gördüğünü yaz.",
          "Arkadaşınla kâğıtları karşılaştır. Aynı yerde o neyi fark etmiş, sen neyi kaçırmışsın?",
          "Birini zorlayan bir şey gördüysen altını çiz: İşte bir tasarım problemi!"],
    soru=["Gözünü kapatınca ilk neyi fark ettin?", "“Bahçe kötü” ile “Kapının önünde su birikiyor” arasında ne fark var?"],
    ipucu="Bahçeye çıkılamıyorsa koridor da olur. Tadına bakma duyusunu kullandırmayın.",
    r=K("Dört duyu", "goz:gördüm", "zil:duydum", "agac:kokladım", "parmak:dokundum"),
    oyun=[dict(t="sinifla", b="Gözlem mi, yorum mu?", soru="Bu cümle gördüğünü mü söylüyor, düşündüğünü mü?", sepet=["Gözlem", "Yorum"], kart=[
        ["Kapının önünde üç su birikintisi var.", 0, "Sayılabilir, başkası da görür."], ["Bahçe çok sıkıcı.", 1, "Bu senin düşüncen; başkası sevebilir."],
        ["Teneffüste 12 kişi çeşme sırası bekledi.", 0, "Sayılmış, kontrol edilebilir."], ["Çocuklar çeşmeyi sevmiyor.", 1, "Belki sıra uzundur. Sormadan bilemeyiz."],
        ["Bankın bir ayağı kırık.", 0, "Bakan herkes görür."], ["Bu bank çok çirkin.", 1, "Beğeni kişiden kişiye değişir."]])])

T[4] = dict(ad="Karşıdan bak", kaynak=[("nasil-ogrenir", 2)], sure=10, mlz="Büyük kâğıt, kalın kalem",
    amac="Aynı şey, durduğun yere göre başka görünür. Empati, karşıdakinin yerinden bakmaktır.",
    adim=["Kâğıda kocaman bir 6 yaz, yere koy. Yarınız bir yanda, yarınız tam karşı yanda dursun.",
          "Herkes gördüğünü söylesin. Bir taraf 6, karşı taraf 9 görür!",
          "Yer değiştirin. Karşıdaki yalan mı söylemiş?",
          "Kendi problemine dön: Bu problemi annen, küçük kardeşin, tekerlekli sandalye kullanan biri nasıl görürdü?"],
    soru=["İki kişi farklı şey söylüyorsa mutlaka biri mi yanılıyor?", "Karşı tarafı anlamak için oraya gitmek dışında ne yapabiliriz?"],
    ipucu="6’nın altına çizgi çekmeyin, yoksa oyun bozulur. Kalabalık sınıfta kâğıdı ters çevirip göstermek de olur.",
    r=K("Aynı kâğıt", "kisi:buradan 6", "kagit:aynı kâğıt", "kisi:karşıdan 9"),
    oyun=[dict(t="sec", b="Kimin gözünden?", soru="Aynı nesne, farklı göz. Bu kişi için sorun ne?", kart=[
        ["Yüksekteki asansör düğmesi. Bakan: 5 yaşında bir çocuk", ["Rengi solmuş", "Düğmeye yetişemiyor", "Işığı fazla"], 1, "Boyu yetmez. Sana kolay gelen ona zor."],
        ["Küçük yazılı ilaç kutusu. Bakan: dede", ["Yazıyı okuyamıyor", "Kutu çok hafif", "Kutu yuvarlak değil"], 0, "Yaşlanınca yakındaki küçük yazıyı görmek zorlaşır."],
        ["Üç basamaklı kapı. Bakan: bebek arabalı baba", ["Kapı çok açık", "Basamak rengi yanlış", "Arabayı çıkaramıyor"], 2, "Rampa olsa sorun kalmaz."],
        ["Gürültülü yemekhane. Bakan: sese duyarlı bir arkadaş", ["Yemek yiyemeyecek kadar rahatsız oluyor", "Tabak küçük", "Masalar yeşil"], 0, "Sana normal gelen ses ona acı verebilir."]])])

T[5] = dict(ad="Elden ele fikir kartı", kaynak=[("ecobits", 3)], sure=15, mlz="4 kart: Su, Sıcak hava, Afetler, İnsan ve çevre",
    amac="Kart elden ele dolaşır, her elde bir fikir büyür. Beyin fırtınasının sessiz ve hızlı yolu.",
    adim=["Dört kartı dört gruba ver. Her kartın üstünde bir konu yazsın.",
          "60 saniyede karta bir fikir yaz. Süre bitince kartı sağdaki gruba ver.",
          "Gelen karttaki fikre “Evet, ve…” diye ekle. Eleştirmek yok.",
          "Kart sana dönünce oku. Herkes en sevdiği iki fikre nokta koysun."],
    soru=["Kendi fikrin başkalarının elinde neye dönüştü?", "En çok noktayı alan fikir en çılgını mıydı?"],
    ipucu="Afet kartında korkutucu ayrıntı istemeyin; “Hazırlıklı olmak için ne tasarlarız?” diye sorun.",
    r=Z("Kart dolaşıyor", "yazi:yaz", "parmak:ver", "ampul:ekle", "yildiz:oyla"),
    oyun=[dict(t="sinifla", b="Büyütür mü, durdurur mu?", soru="Arkadaşının fikrine verilen bu cevap fikri büyütür mü?", sepet=["Büyütür", "Durdurur"], kart=[
        ["“Evet, ve üstüne bir de güneş paneli koyarız.”", 0, "Fikri alıp büyüttü."], ["“Olmaz öyle şey.”", 1, "Fırtına durdu. Eleştiri sonraya."],
        ["“Bunu yağmur suyuyla da yapabilir miyiz?”", 0, "Yeni bir yol açtı."], ["“Çok saçma.”", 1, "Arkadaşın bir daha fikir söylemez."],
        ["“Senin şemsiyenle benim kovamı birleştirelim.”", 0, "İki fikirden yeni bir fikir çıktı."], ["“Bu pahalı, geç.”", 1, "Fiyatı seçerken konuşuruz, üretirken değil."]])])

T[7] = dict(ad="Önce sen çöz, sonra bak", kaynak=[("cevre-etkisi", 1)], sure=20, mlz="Problem kartları, kâğıt",
    amac="Gerçek bir probleme önce kendi çözümlerimizi buluruz, sonra dünyada bulunmuş çözümle karşılaştırırız.",
    adim=["Problemi oku: “Yapay zekâyı çalıştıran büyük bilgisayarlar çok ısınıyor, soğutmak için çok elektrik harcanıyor.”",
          "Grupça üç farklı çözüm çizin: biri yerle, biri malzemeyle, biri alışkanlıkla ilgili olsun.",
          "Ekrandan gerçek çözümlere bakın.",
          "Sizinki hangisine benziyor? Sizde olup orada olmayan var mı?"],
    soru=["Önce cevaba baksaydın kendi fikrin çıkar mıydı?", "Aynı problemin tek “doğru” çözümü var mı?"],
    ipucu="Ekranı gruplar çizimini bitirmeden açtırmayın; dersin asıl kısmı o beş dakikadır.",
    r=Z("Sıra önemli", "unlem:problem", "ampul:üç çözümün", "buyutec:gerçek çözüm", "terazi:karşılaştır"),
    oyun=[dict(t="sec", b="Gerçek çözümler", soru="Bu probleme dünyada hangi çözüm uygulanıyor?", kart=[
        ["Bilgisayarlar çok ısınıyor.", ["Soğuk ülkelere kurup dışarının havasıyla soğutmak", "Bilgisayarları buzdolabına koymak", "Pencereleri boyamak"], 0, "Soğuk iklimde soğutma için daha az elektrik gerekir."],
        ["Harcanan elektrik kirli kaynaktan geliyor.", ["Işıkları kapatmak yeter", "Güneş ve rüzgâr enerjisi kullanmak", "Kabloyu uzatmak"], 1, "Aynı iş daha temiz yapılır."],
        ["Bilgisayarların ısısı boşa gidiyor.", ["Isıyı evleri ısıtmakta kullanmak", "Isıyı kutuya koymak", "Isıyı boyamak"], 0, "Bazı kentlerde bu ısı evlere veriliyor. Atık, kaynağa dönüşüyor."],
        ["Kimse ne kadar enerji harcandığını bilmiyor.", ["Şirketlerin harcadığını açıkça yazması", "Konuşmamak", "Bilgisayarları saklamak"], 0, "Ölçülmeyen şey azaltılamaz."]])])

T[8] = dict(ad="Okul nereye yapılsın?", kaynak=[("insan-haklari", 2)], sure=25, mlz="Tahtadaki tablo, kâğıt",
    amac="Karar matrisinde ölçüt değişince kazanan da değişir. Ölçütü kimin seçtiği bu yüzden önemlidir.",
    tablo=[["Mahalle", "Çocuk sayısı", "En yakın okul", "Otobüs"], ["Çınar", "900", "1 km", "Var"], ["Tepe", "600", "4 km", "Yok"], ["Liman", "500", "2 km", "Var"], ["Dere", "300", "6 km", "Yok"], ["Bağlar", "200", "3 km", "Var"]],
    adim=["Şehirde bir okul daha yapılacak. Tabloyu inceleyin; mahalleler uydurmadır.",
          "Her gruba bir amaç ver: “En çok çocuk”, “Okula en uzak olan”, “Hem kalabalık hem uzak”.",
          "Her grup amacına göre mahallesini seçip tahtaya yazsın.",
          "Sonuçlar neden farklı çıktı? Dışarıda kalan mahalle ne hissetti, o rolle söyleyin."],
    soru=["Bir bilgisayar programı seçse kim ona amacı söylerdi?", "Tabloda olmayan hangi bilgi kararı değiştirirdi?"],
    ipucu="Tek doğru mahalle yok. “Dere’deki çocuk altı kilometre yürüyor” cümlesi, sayıların arkasındaki insanı gösterir.",
    r=K("Üç farklı amaç", "ekip:en kalabalık", "ayak:en uzak", "terazi:ikisi birden"),
    oyun=[dict(t="sec", b="Amaca göre seç", soru="Yukarıdaki tabloya bak. Bu amaç için hangi mahalle?", kart=[
        ["Amaç: En çok çocuğun olduğu yer", ["Çınar", "Dere", "Bağlar"], 0, "Çınar’da 900 çocuk var."],
        ["Amaç: Okula en uzak çocuklar", ["Liman", "Dere", "Çınar"], 1, "Dere’den en yakın okul 6 km."],
        ["Amaç: En az 400 çocuk olsun ve okul 3 km’den uzak olsun", ["Çınar", "Tepe", "Liman"], 1, "Tepe: 600 çocuk ve 4 km. Çınar ile Liman’ın okulu yakın."],
        ["Amaç: Otobüsü olmayan yerlerin en kalabalığı", ["Dere", "Tepe", "Bağlar"], 1, "Otobüs Tepe ve Dere’de yok. Tepe daha kalabalık."]],
        son="Aynı tablo, farklı amaç, farklı kazanan. Önce “Neye göre?” diye sor.")])

T[9] = dict(ad="Üç kutuda eskiz", kaynak=[("nasil-uretir", 2)], sure=15, mlz="Kâğıt, kalem, saat",
    amac="İlk çizim bitmiş iş değildir. Üç kısa turda her seferinde tek bir öneriyle ilerleriz.",
    adim=["Kâğıda yan yana üç kutu çiz.",
          "1. kutu: Fikrini 10 saniyede çiz. Süre bitince kalemi bırak.",
          "Arkadaşın tek bir somut öneri söylesin: “Kulpu göster.” 2. kutuya 30 saniyede yeniden çiz.",
          "Bir öneri daha al, 3. kutuya 60 saniyede çiz. Üç kutuyu yan yana göster."],
    soru=["En büyük değişim hangi iki kutu arasında oldu?", "Hangi öneri işine yaradı, hangisi yaramadı?"],
    ipucu="Silgi yasak. Eski kutular ilerlemenin kanıtıdır.",
    r=Z("Üç tur", "kalem:10 saniye", "balon:bir öneri", "kalem:30 saniye", "balon:bir öneri", "yildiz:60 saniye"),
    oyun=[dict(t="sinifla", b="Hangi öneri çizdirir?", soru="Bu öneriyi duyan ne çizeceğini bilir mi?", sepet=["Bilir", "Bilmez"], kart=[
        ["“Kapağın nereden açıldığını okla göster.”", 0, "Ne ekleneceği belli."], ["“Daha güzel olsun.”", 1, "Güzel nasıl çizilir?"], ["“Yanına bir el çiz, boyu anlaşılsın.”", 0, "Somut ve yararlı."],
        ["“Bir şey eksik.”", 1, "Ne eksik? Söylemedi."], ["“Tekerlekleri iki kat büyüt.”", 0, "Ne, ne kadar: belli."]])])

T[14] = dict(ad="Eski cihaz nereye gider?", kaynak=[("cevre-etkisi", 2)], sure=15, mlz="Kâğıt",
    amac="Telefon, tablet, kulaklık da bir üründür. Ömrü bitince ne olacağını tasarımcı baştan düşünür.",
    adim=["Üç cihaz seçin: kulaklık, telefon, oyuncak robot.",
          "Her biri için üç soruyu cevaplayın: Kaç yıl kullanılır? Bozulunca tamir edilir mi? Eskisi nerede duruyor?",
          "Bir cihazı “uzun yaşayan” hâle getirin: Neresi sökülür, hangi parçası değişir?",
          "Fikrinizi tek çizimle gösterin."],
    soru=["Pili değişmeyen bir oyuncak neden çabuk çöp olur?", "Bozuk pil neden normal çöpe atılmaz?"],
    ipucu="Evdeki cihaz sayısını sordurmayın. Örnekleri sınıftan seçin.",
    r=Z("Önce hangisi?", "takvim:uzun kullan", "robot:tamir et", "hediye:başkasına ver", "kutu:toplama kutusu"),
    oyun=[dict(t="sirala", b="Çevre için sıra", soru="Kulaklığın bir tarafı ses vermiyor. Hangi sırayla denersin?", adim=["Kablosuna ve ayarına bak, belki bozuk değildir", "Tamir ettirmeyi dene", "Parçalarını başka işte kullan", "Elektronik atık kutusuna bırak"], son="Çöpe atmak sırada hiç yok!")])

T[15] = dict(ad="60 saniyelik eylem sunumu", kaynak=[("insan-haklari", 5)], sure=20, mlz="Saat, sunum kartı",
    amac="Konuşmanın sonuna iki şey ekleriz: bu hafta ne yapacağız ve başardığımızı nasıl anlayacağız.",
    adim=["Kartı doldur: Sorun, çözüm, bu hafta yapacağım tek iş, başarı ölçüm.",
          "Arkadaşına 60 saniyede anlat, o süreyi tutsun.",
          "Dinleyen tek cümleyle geri söylesin: “Sen … için … yapacaksın.”",
          "Yanlış anladıysa o cümleyi değiştir, yeniden anlat."],
    soru=["Dinleyen aklında neyi tuttu?", "Ölçün sayı mı, yoksa “iyi olacak” mı?"],
    ipucu="Süreyi aşan öğrenciyi kesmeyin; bir cümle çıkartıp ikinci tur verin.",
    r=Z("Dört cümle", "unlem:sorun", "ampul:çözüm", "takvim:bu hafta", "liste:ölçü"),
    oyun=[dict(t="kur", b="Sunum kartı", soru="Dört cümleni hazırla.", cikti="60 saniyelik sunumum", alan=[
        dict(ad="KİMİN SORUNU", yaz="ör. 1. sınıflar"), dict(ad="SORUN", yaz="ne yaşıyorlar?"), dict(ad="ÇÖZÜMÜM", yaz="ürünün adı ve işi"), dict(ad="BU HAFTA", yaz="yapacağın tek iş"), dict(ad="ÖLÇÜM", yaz="ör. 5 kişi denedi, 4’ü açabildi")],
        kalip=[["Sorun", "{0} şunu yaşıyor: {1}."], ["Çözüm", "Ben şunu tasarladım: {2}."], ["Bu hafta", "{3}."], ["Başarı", "Şöyle anlayacağım: {4}."]])])

T[17] = dict(ad="Beğendim, keşke, acaba", kaynak=[("cevremiz", 2)], sure=15, mlz="Yapışkan not",
    amac="Geri bildirimi üç kelimeyle başlatırız. Kimse kırılmaz, herkes işe yarar bir öneri alır.",
    adim=["Tahtaya üç başlık yaz: “Beğendim…”, “Keşke…”, “Acaba…”.",
          "Arkadaşının modeline bir dakika sessizce bak.",
          "Üç cümleyi sırayla söyle. Örnek: “Kapağını beğendim. Keşke elle tutacak yeri olsa. Acaba kaymasın diye altına lastik koysan nasıl olur?”",
          "Dinleyen yalnız teşekkür etsin ve birini seçip uygulasın."],
    soru=["Üç cümleden hangisini söylemek zor geldi?", "“Keşke” yerine “Kötü olmuş” desen ne değişirdi?"],
    ipucu="Dört bölmeli matrisle birlikte kullanılabilir. Çekingen öğrenci yazarak versin.",
    r=K("Üç cümle", "kalp:beğendim", "ampul:keşke", "soru:acaba"),
    oyun=[dict(t="sinifla", b="Hangi başlık?", soru="Bu cümle hangi başlığa girer?", sepet=["Beğendim", "Keşke", "Acaba"], kart=[
        ["Kapının geniş olması tekerlekli sandalye için çok iyi.", 0, "İyi olan yeri nedeniyle söyledi."], ["Yazılar biraz daha büyük olsaydı.", 1, "Eksik gördüğü şeyi nazikçe söyledi."],
        ["Işıklı yapsan gece de bulunur mu?", 2, "Yeni bir olasılık sordu."], ["Rengi uzaktan görünüyor, hemen buldum.", 0, "Neyin işe yaradığı belli."],
        ["Kutunun altı daha sağlam olsaydı.", 1, "Geliştirilecek yer."], ["İki tanesini birleştirsek ne olur?", 2, "Birlikte düşünmeye çağırıyor."]])])

T[18] = dict(ad="Deneyerek öğrenmek nerede olur?", kaynak=[("kodlama-ile", 3)], sure=15, mlz="Duvara iki kâğıt: EVET, HAYIR",
    amac="Hata dostumuzdur ama her yerde değil. Bazı işlerde önce güvenli yerde deneriz.",
    adim=["Sınıfın bir ucu “Burada deneyerek öğrenilir”, öbür ucu “Burada hata yapılmaz”.",
          "Durumu oku: oyun tasarlamak, araba kullanmak, bitki yetiştirmek, ilaç vermek.",
          "Herkes yerini alsın, uçlardakiler nedenini söylesin.",
          "“Hata yapılmaz” dediğiniz iş için güvenli bir deneme yolu bulun: maket, benzetim, küçük parça."],
    soru=["Pilotlar hatayı nerede yapıp öğreniyor?", "Senin maketin hangi hatayı ucuza gösterdi?"],
    ipucu="Pilotların benzetim cihazı, arabaların boş pist denemesi güzel iki örnektir.",
    r=Z("Hatayı güvenli yerde yap", "kutu:maket", "carpi:hata", "ampul:öğren", "yildiz:gerçeği"),
    oyun=[dict(t="sinifla", b="Nerede deneriz?", soru="Bunu doğrudan gerçeğinde deneyerek öğrenebilir miyiz?", sepet=["Evet, dene", "Önce güvenli bir modelde"], kart=[
        ["Bilgisayar oyununda yeni bir bölüm", 0, "Yanlış olursa siler, yeniden yaparsın."], ["Sürücüsüz arabaya yol öğretmek", 1, "Önce benzetimde ve boş pistte denenir; yolda insan var."],
        ["Kartondan kalemlik yapmak", 0, "Yırtılırsa bir karton gider."], ["Hastaya yeni bir ilaç vermek", 1, "Uzun ve güvenli denemelerden geçmeden verilmez."],
        ["Tinkercad’de köprü çizmek", 0, "Zaten model. İstediğin kadar yık."], ["İnsanların geçeceği köprü", 1, "Önce maketi ve hesabı yapılır."]])])

T[19] = dict(ad="Artı eksi defteri", kaynak=[("kodlama-ile", 2)], sure=15, mlz="Kâğıt, buruşturulmuş kâğıt top, kutu",
    amac="Öğrenen makine her denemeyi deftere yazar: işe yarayana artı, yaramayana eksi. Biz de öyle geliştiririz.",
    adim=["Kutuyu üç adım öteye koy. Üç atış biçimi belirle: alttan, üstten, sektirerek.",
          "Her biçimi üç kez dene. Girdiyse deftere +1, girmediyse −1 yaz.",
          "Puanları topla. Son beş atışta en yüksek puanlı biçimi kullan.",
          "Ürününe uygula: Her sürümde tek bir şeyi değiştir, sonucu artı ya da eksi diye yaz."],
    soru=["İlk atışta şans eseri giren biçimi hemen seçsen ne olurdu?", "Aynı anda iki şey değiştirsen hangisinin işe yaradığını bilir miydin?"],
    ipucu="Sonuç kötü çıksa da defter doludur. “Eksi de bilgidir” deyin.",
    r=Z("Dene, yaz, seç", "hedef:dene", "yazi:+ ya da −", "liste:topla", "yildiz:en iyisi"),
    oyun=[dict(t="sec", b="Defteri oku", soru="Deftere bak, sıradaki kararı ver.", kart=[
        ["Alttan: + + −   Üstten: − − +   Sektirerek: − − −", ["Alttan atmaya devam et", "Üstten at", "Sektirerek at"], 0, "Toplam: alttan +1, üstten −1, sektirerek −3."],
        ["Yalnız bir kez denedin: Üstten +", ["Kesin en iyisi üstten", "Birkaç kez daha ve ötekileri de dene", "Oyunu bırak"], 1, "Bir deneme şans olabilir."],
        ["2. sürümde hem kulpu hem kapağı değiştirdin, sonuç iyileşti.", ["Kulp işe yaradı", "Kapak işe yaradı", "Hangisi olduğunu bilemem"], 2, "Tek tek değiştirseydin bilirdin."]])])

T[21] = dict(ad="Kimi unuttuk?", kaynak=[("insan-haklari", 1), ("insan-haklari", 2)], sure=15, mlz="Kendi tasarımın",
    amac="Bir ürünü kullanabilmek bir ayrıcalık değil, herkesin hakkı olmalı. Tasarımımıza “Kim dışarıda kaldı?” diye bakarız.",
    adim=["Tasarımını masaya koy.",
          "Sırayla sor: Görmeyen biri? Duymayan biri? Tek elini kullanan biri? Türkçe bilmeyen biri? Çok küçük biri?",
          "“Kullanamaz” dediğin ilk kişide dur. Onun için tek bir değişiklik yap.",
          "Bu değişiklik başka kimin işine yaradı? Yaz."],
    soru=["Rampa yalnız tekerlekli sandalye için mi yararlı?", "Bir sesli asistan bazı insanların konuşmasını anlamıyorsa kim düzeltmeli?"],
    ipucu="Sınıfta engeli olan öğrenci varsa onu örnek göstermeyin; konuşmak isterse zaten söyler.",
    r=K("Herkes kullanabilsin", "goz:görmeyen", "zil:duymayan", "parmak:tek elli", "kisi:küçük"),
    oyun=[dict(t="sec", b="Küçük değişiklik", soru="Dışarıda kalan kişi için hangi değişiklik iyi olur?", kart=[
        ["Uyarı yalnız sesle veriliyor. Duymayan biri var.", ["Sesi yükselt", "Yanına ışık ve yazı ekle", "Uyarıyı kaldır"], 1, "Işık, kulaklık takan herkesin de işine yarar."],
        ["Düğmeler yalnız renkle ayrılmış. Renk körü biri var.", ["Üstlerine şekil koy", "Renkleri parlat", "Düğmeleri küçült"], 0, "Şekil karanlıkta da işe yarar."],
        ["Yüz tanıyan kapı bazı öğrencileri tanımıyor.", ["O öğrenciler beklesin", "Kartla giriş ekle ve programı daha çok yüzle düzelt", "Kapıyı kapat"], 1, "Kimse girişte kalmamalı. Sorun kişide değil, programda."],
        ["Yönerge uzun bir yazı. Okumayı yeni öğrenen var.", ["Yazıyı uzat", "Resimli adım ekle", "Yazıyı küçült"], 1, "Resimler herkes için hızlıdır."]])])

T[22] = dict(ad="Yük mü, yardım mı? Veriye bakalım", kaynak=[("cevremiz", 6), ("ecobits", 6), ("cevre-etkisi", 1)], sure=20, mlz="Kâğıda iki sütunlu tablo",
    amac="Hava ile iklim aynı şey değildir. İklimi anlamak için uzun süre veri toplanır; yapay zekâ bu işte yardım da eder, elektrik de harcar.",
    adim=["Ayırın: “Bugün hava soğuk” bir günü anlatır. “Yazlar 30 yıldır daha sıcak” iklimi anlatır.",
          "Üç soru sorun: Bu grafik neyi ölçüyor? Ne sıklıkla ölçülmüş? Ne görüyorum?",
          "Kâğıda T çiz: solda “Yapay zekâ çevreye nasıl yardım eder?”, sağda “Nasıl yük olur?”",
          "Okulda bir ay boyunca her gün ölçebileceğiniz bir şey seçin: sıcaklık, su, çöp."],
    soru=["Bir soğuk gün “Dünya ısınmıyor” demek için yeter mi?", "Kendi ürünün için neyi ölçüp azaltabilirsin?"],
    ipucu="Gerçek grafik göstermek isterseniz kaynağının tarihini ve ölçüsünü birlikte okuyun.",
    r=K("Hava ve iklim", "takvim:hava: bugün", "kitap:iklim: uzun yıllar"),
    oyun=[dict(t="sinifla", b="Hava mı, iklim mi?", soru="Bu cümle havayı mı, iklimi mi anlatıyor?", sepet=["Hava", "İklim"], kart=[
        ["Yarın öğleden sonra yağmur var.", 0, "Bir günü anlatıyor."], ["Karadeniz kıyıları her mevsim yağış alır.", 1, "Yıllar boyunca böyle olduğunu anlatıyor."],
        ["Dün kar yağdı, okul tatil oldu.", 0, "Tek bir gün."], ["Dünyanın ortalama sıcaklığı uzun yıllardır artıyor.", 1, "Uzun süreli ve bütün dünyayı kapsıyor."],
        ["Bu sabah rüzgâr şapkamı uçurdu.", 0, "Bir an."], ["Çölde yıl boyunca çok az yağmur yağar.", 1, "Yerin genel özelliği."]])])

T[23] = dict(ad="Şehrin duyuları", kaynak=[("ecobits", 2), ("ecobits", 3)], sure=20, mlz="Okul ya da mahalle krokisi, yapışkan not",
    amac="Sensör, şehrin duyusudur: ışığı, sesi, hareketi algılar. Çocuk dostu bir şehirde nereye ne koyardık?",
    adim=["Sabahtan akşama gününü çizgiye dök: kalk, asansör, yol, okul, park, ev. Sensörle karşılaştığın yerlere nokta koy.",
          "Mahalle krokisini aç. Çocukları zorlayan üç yer bul.",
          "Her yere bir sensör öner: Neyi algılar? Algılayınca ne olur?",
          "Kontrol et: Bu sensör kimseyi izliyor mu? İzliyorsa daha masum bir yol bul."],
    soru=["Sokak lambası gece olduğunu nereden anlar?", "Kamera yerine hareket sensörü kullanmak neden daha iyi olabilir?"],
    ipucu="Krokide öğrencinin ev adresi işaretlenmesin.",
    r=Z("Sensörlü sokak", "goz:algıla", "robot:karar ver", "isik:bir şey yap"),
    oyun=[dict(t="sec", b="Hangi sensör?", soru="Bu iş için şehre hangi duyu lazım?", kart=[
        ["Lamba yalnız hava kararınca yansın.", ["Işık", "Ses", "Ağırlık"], 0, "Işık azalınca yanar."], ["Park çiçekleri susayınca sulansın.", ["Ses", "Toprak nemi", "Hareket"], 1, "Toprak kuruyunca su açılır."],
        ["Yaya geçidinde bekleyen olduğunda uyarı ışığı yansın.", ["Hareket", "Nem", "Sıcaklık"], 0, "Biri yaklaşınca algılar, kim olduğunu bilmesi gerekmez."], ["Çöp kutusu dolunca haber versin.", ["Doluluk (mesafe)", "Renk", "Rüzgâr"], 0, "Kapaktaki mesafe sensörü çöpün yüksekliğini ölçer."]])])

T[24] = dict(ad="Geleceğin okulunda kim ne yapar?", kaynak=[("calisma-hayati", 2)], sure=20, mlz="Rol kartları, kâğıt",
    amac="Yeni bir teknoloji herkesi başka etkiler. Hayalindeki okulu üç kişinin gözünden denersin.",
    adim=["Geleceğin okuluna bir yeni meslek uydur: “sınıf bahçesi teknisyeni”, “robot bakıcısı”…",
          "Mesleği anlat: Ne yapar? Hangi aleti kullanır? Yalnız insanın yapabileceği işi hangisi?",
          "Üç rol seçin: öğrenci, öğretmen, temizlik görevlisi. Her rol okula bir soru sorsun.",
          "Sorulardan birine göre okulunu değiştir."],
    soru=["Robotlar çoğalırsa hangi beceri daha değerli olur?", "Okulunda kimin işi zorlaştı?"],
    ipucu="Empati, hayal gücü, doğru karar verme ve zor problemi çözme: “eskimeyen beceriler” diye tahtaya yazın.",
    r=K("Üç göz", "kisi:öğrenci", "okul:öğretmen", "damla:görevli"),
    oyun=[dict(t="kur", b="Meslek kartı", soru="2050 okulunun yeni mesleğini tasarla.", cikti="Yeni meslek", alan=[
        dict(ad="MESLEĞİN ADI", yaz="uydur"), dict(ad="NE YAPAR", yaz="bir cümle"), dict(ad="ALETİ", yaz="ör. konuşan sulama kutusu"), dict(ad="YALNIZ İNSANIN YAPACAĞI İŞ", sec=["üzüleni dinlemek", "adil karar vermek", "yeni fikir bulmak", "tartışanları barıştırmak"])],
        kalip=[["Meslek", "{0}"], ["Görevi", "{1}"], ["Aleti", "{2}"], ["Robota bırakmadığı iş", "{3}"]])])

T[25] = dict(ad="Mahalleden veri, veriden fikir", kaynak=[("cevremiz", 3), ("cevremiz", 4), ("cevremiz", 5), ("ecobits", 4)], sure=30, mlz="Sayım kâğıdı, kareli kâğıt",
    amac="“Bence” yerine sayıyla konuşuruz: sayar, grafiğe döker, sonra dikkatle yorumlarız.",
    adim=["Grupça tek bir şey seçin: boş bank, geçen bisiklet, dolu çöp kutusu. Herkes 10 dakika aynı biçimde çetele tutsun.",
          "Sayıları tabloya yazın. Uygun grafiği seçin: karşılaştırma için sütun, zaman için çizgi.",
          "Grafiğe bakıp tek cümle yazın: “En çok …, en az …”",
          "Dikkat sorusu: Bunun nedenini biliyor muyuz, yoksa yalnız birlikte mi arttılar?"],
    soru=["Dondurma satışı artınca orman yangını da artıyor. Dondurma yangın çıkarır mı?", "Yağmurlu günde saysaydınız sonuç değişir miydi?"],
    ipucu="Dondurma ile yangının ortak nedeni sıcak havadır. Dışarıda sayım, öğretmenle ve kaldırımdan yapılsın.",
    r=Z("Veriden fikre", "goz:say", "liste:tablo", "grafik:grafik", "ampul:fikir"),
    oyun=[dict(t="sinifla", b="Hangi grafik?", soru="Bu bilgi en iyi hangi grafikle görünür?", sepet=["Sütun: karşılaştır", "Çizgi: zamanla değişim"], kart=[
        ["Beş parktaki salıncak sayısı", 0, "Parkları yan yana karşılaştırırsın."], ["Bir gün boyunca saat saat sıcaklık", 1, "Zaman ilerliyor."],
        ["Sınıfta en sevilen dört spor", 0, "Dört grubu karşılaştırırsın."], ["Fidanın her haftaki boyu", 1, "Zamanla nasıl değiştiğini görürsün."], ["Üç sokaktaki çöp kutusu sayısı", 0, "Sokakları karşılaştırırsın."]]),
          dict(t="sec", b="Nedeni o mu?", soru="İki şey birlikte artmış. Biri ötekinin nedeni mi?", kart=[
            ["Dondurma satışı ve orman yangını yazın artıyor.", ["Dondurma yangın çıkarır", "Sıcak hava ikisini de artırır", "Yangın dondurma sattırır"], 1, "Ortak bir neden var."],
            ["Ayakkabı numarası büyük olan çocuklar daha iyi okuyor.", ["Büyük ayakkabı okumayı öğretir", "Okumak ayağı büyütür", "Yaşı büyük olanın hem ayağı büyük hem okuması iyi"], 2, "Ortak neden yaş."],
            ["Şemsiye satışı artınca sokaklar ıslanıyor.", ["İkisinin nedeni yağmur", "Şemsiye ıslatır", "Islak yol şemsiye satar"], 0, "Önce “Üçüncü bir şey var mı?” diye sor."]])])

T[26] = dict(ad="İyi soru yarışması", kaynak=[("ecobits", 2), ("ecobits", 3)], sure=15, mlz="Kâğıt, nokta etiketi",
    amac="İyi proje iyi soruyla başlar. Sorumuzu ölçülebilir hâle getirip oylarız.",
    adim=["Proje alanın için üç soru yaz.",
          "Süzgeçten geçir: Cevabını gözlemle ya da ölçerek bulabilir miyim? Bir ayda biter mi? Birinin işine yarar mı?",
          "Üçünden de geçen soruyu duvara as.",
          "Herkes en merak ettiği iki soruya nokta koysun; kendi sorusuna koyamaz."],
    soru=["“Çevre nasıl kurtulur?” sorusunu nasıl küçültürsün?", "Çok oy alan soru yapılabilir mi?"],
    ipucu="Grupları arkadaşlığa göre değil, aynı soruyu merak edene göre kurun.",
    r=Z("Soru süzgeci", "soru:sor", "buyutec:ölçülür mü?", "takvim:biter mi?", "kalp:işe yarar mı?"),
    oyun=[dict(t="sinifla", b="Süzgeçten geçer mi?", soru="Bu soruyla bir ayda proje yapılır mı?", sepet=["Geçer", "Küçültmek gerek"], kart=[
        ["Kantin sırası hangi teneffüste en uzun?", 0, "Sayarsın, bir haftada bulursun."], ["Dünyadaki bütün çöpler nasıl biter?", 1, "Çok büyük. “Bizim sınıfın kâğıt çöpü” diye küçült."],
        ["1. sınıflar su şişesini neden açamıyor?", 0, "Gözlersin, sorarsın, denersin."], ["Mutluluk nedir?", 1, "Güzel soru ama ölçmesi zor."], ["Sınıfın en karanlık köşesi neresi?", 0, "Işığı ölçer, haritasını çizersin."]])])

T[27] = dict(ad="Aynı biçimde yazalım", kaynak=[("cevremiz", 2), ("cevremiz", 3)], sure=15, mlz="Gözlem formu taslağı",
    amac="Araştırmada herkes başka türlü yazarsa sonuçlar toplanamaz. Baştan ortak bir form hazırlarız.",
    adim=["Grupça üç şeye karar verin: Neyi yazacağız? Hangi birimle? Kim, nerede, ne zaman?",
          "Kısa bir form çizin: Saat, Kişi (adı değil: “anne”, “1. sınıf”), Ne yaptı?, Ne zorladı?",
          "Beş dakika deneyin: Aynı kişiyi iki kişi ayrı ayrı yazsın.",
          "İki form aynı mı? Farklıysa kuralı netleştirin."],
    soru=["Biri “uzun bekledi”, öbürü “4 dakika” yazdıysa ne yaparsın?", "Formda neden isim yazmıyoruz?"],
    ipucu="Ad, telefon, adres sütunu açtırmayın. Gözlem yapılan kişiden izin istenir.",
    r=P("Saat: 10.40", "Kişi: 1. sınıf öğrencisi", "Ne yaptı: şişeyi açamadı", "Süre: 2 dakika"),
    oyun=[dict(t="sinifla", b="Forma uyar mı?", soru="Bu not toplanıp sayılabilir mi?", sepet=["Uyar", "Düzeltmek gerek"], kart=[
        ["Bekleme süresi: 3 dakika", 0, "Sayı ve birim var."], ["Biraz bekledi", 1, "Biraz ne kadar?"], ["Saat 10.40, 1. sınıf, kapağı iki eliyle açtı", 0, "Kim, ne zaman, ne: tamam."],
        ["Çok sinirliydi galiba", 1, "“Galiba” tahmin. Ne gördün: kaşını mı çattı?"], ["5 kişiden 4’ü sol taraftan geldi", 0, "Sayılmış, karşılaştırılabilir."]])])

T[31] = dict(ad="Dört kez ölç", kaynak=[("spor", 4)], sure=15, mlz="30 cm cetvel, kâğıt",
    amac="Bir ölçüm şans olabilir. Tepki süremizi cetvelle dört kez ölçer, prototip testinde de aynısını yaparız.",
    adim=["Arkadaşın cetveli ucundan tutsun. Sen parmaklarını 0 çizgisinde, değmeden beklet.",
          "Haber vermeden bıraksın. Yakaladığın yerdeki sayıyı yaz. Küçük sayı, hızlı tepki demektir.",
          "Dört kez tekrarla. En büyük ve en küçük sayıya bak: Ne kadar fark var?",
          "Prototipini de dört kez aynı koşulda dene, sonuçları yaz."],
    soru=["İlk ölçümün neden ötekilerden farklı olabilir?", "Yalnız bir kez deneseydin kararın ne olurdu?"],
    ipucu="Çocukları birbirleriyle yarıştırmayın, herkes kendi ilk sonucunu geçmeye çalışsın.",
    r=Z("Dört deneme", "saat:1", "saat:2", "saat:3", "saat:4", "terazi:karşılaştır"),
    oyun=[dict(t="sec", b="Sonucu oku", soru="Test sonucuna bak, en doğru cümleyi seç.", kart=[
        ["Tepki: 24, 15, 14, 14 cm", ["İlk denemede alışmamış, sonra hızlanmış", "Her seferinde yavaşlamış", "Cetvel bozuk"], 0, "Sayı küçüldükçe daha erken yakalamış."],
        ["Kapak testi: açıldı, açıldı, açılmadı, açıldı", ["Kapak kusursuz", "Dörtte bir takılıyor, bakmak gerek", "Kapak hiç açılmıyor"], 1, "Tek denemede bırakılsaydı sorun görünmezdi."],
        ["Bir kez denendi: Köprü 5 kitap taşıdı.", ["Her zaman taşır", "Yeniden denemeden bilemem", "Taşımaz"], 1, "Aynı koşulda birkaç kez denenir."],
        ["A modelini Ela, B modelini babası denedi. B daha hızlı açıldı.", ["B daha iyi", "Karşılaştırma adil değil", "A daha iyi"], 1, "Deneyen kişi aynı olmalı. Belki baba daha güçlüdür."]])])

T[34] = dict(ad="Fuar panosu kontrolü", kaynak=[("ecobits", 5)], sure=15, mlz="Hazırladığın pano ya da slayt",
    amac="Fuarda insanlar panona üç saniye bakar. Uzaktan okunuyor mu, kanıtın görünüyor mu, bakarız.",
    adim=["Panonu duvara koy, dört büyük adım geri çekil. Başlığı okuyabiliyor musun?",
          "Bölümleri kontrol et: sorun, kim için, nasıl denedim, sonuç (sayı ya da grafik), bundan sonra.",
          "Grafiğin başlığı ve birimi var mı? Yazı ile arka plan renkleri birbirinden ayrılıyor mu?",
          "Arkadaşın üç dakika soru sorsun. Cevaplayamadığın soruyu not et."],
    soru=["Ziyaretçi yalnız bir şey hatırlasa ne olsun?", "Başarısız olan denemeni de gösterdin mi?"],
    ipucu="“Bundan sonra ne yapardım?” bölümü çoğu panoda unutulur; onu özellikle sorun.",
    r=Z("Pano sırası", "unlem:sorun", "kutu:deneme", "grafik:sonuç", "ampul:sonra"),
    oyun=[dict(t="liste", b="Pano kontrolü", soru="Hepsine tik koyana kadar panon hazır değil.", madde=["Başlık dört adımdan okunuyor.", "Sorunun kimi zorladığı yazıyor.", "Nasıl denediğim yazıyor.", "En az bir sayı ya da grafik var.", "Grafiğin başlığı ve birimi var.", "Yazı rengi arka plandan ayrılıyor.", "Çözemediğim bir şeyi de yazdım.", "“Bundan sonra” bölümü var."], son="Panon fuara hazır!")])

# ------------------------------------------------------------------ ROBOTİK
R[5] = dict(ad="Bardak robotu", kaynak=[("yz-nedir", 3)], sure=25, mlz="Her gruba 6 kâğıt ya da plastik bardak, kâğıt",
    amac="Arkadaşın robot olur, sen programcı. Yalnız dört komutla bardakları istediğin gibi dizdirirsin.",
    adim=["Komutları tahtaya yaz: ↑ bardağı al, ↓ bardağı bırak, → yarım bardak ileri, ← yarım bardak geri.",
          "Üç bardaklık bir piramit çiz: altta iki, üstte bir. Robotu dışarı gönder.",
          "Programını yalnız oklarla yaz. Robot gelince konuşmadan okları uygulasın.",
          "Yanlış yere koyarsa dur, hatalı oku bul, düzelt, baştan çalıştır. Sonra programını başka gruba ver."],
    soru=["Robot yanlış koyduysa hata robotta mı, programda mı?", "Aynı piramidi daha az okla yapabilir misin?"],
    ipucu="Üç bardaklı piramit örneği: ↑ → → ↓ ← ← | ↑ → → → → ↓ ← ← ← ← | ↑ → → → ↓. Yığın solda durur.",
    r=K("Dört komut", "okyukari:bardağı al", "okasagi:bırak", "oksag:ileri", "oksol:geri"),
    oyun=[dict(t="sec", b="Hata ayıkla", soru="↑ al, ↓ bırak, → yarım bardak ileri, ← yarım bardak geri. Doğrusunu seç.", kart=[
        ["Bardağı alıp bir tam bardak boyu ileriye bırakmak istiyorum.", ["↑ → ↓", "↑ → → ↓", "→ → ↑ ↓"], 1, "Bir ok yarım bardaktır, bir tam bardak için iki ok gerekir."],
        ["Program: → → ↑ ↓. Robot yığının başında ama eli boş gitti.", ["↑ en başta olmalıydı", "↓ en başta olmalıydı", "Bir → eksik"], 0, "Önce al, sonra git."],
        ["Robot 4 kez → gidip bardağı bıraktı. Yığına nasıl döner?", ["← ←", "← ← ← ←", "↑ ↑"], 1, "Kaç ileri gittiyse o kadar geri."],
        ["Alttaki bardaklar 2. ve 4. adımda. Üstteki bardak ikisinin ortasına gelecek. Kaç → gerekir?", ["2", "3", "4"], 1, "2 ile 4’ün ortası 3."]])])

R[9] = dict(ad="Dengeli rakip", kaynak=[("kodlama-ile", 1)], sure=30, mlz="Top Sektirme projen",
    amac="Oyuna bilgisayarın yönettiği bir rakip ekleriz. Bu rakip öğrenmez, yazdığımız kurala uyar.",
    adim=["Projendeki raketi kopyala, ekranın üstüne koy, adını “Rakip” yap.",
          "Kuralı yaz: Sürekli tekrarla → eğer topun x konumu benim x konumumdan büyükse x’i 4 değiştir, değilse x’i −4 değiştir.",
          "4 yerine 2 ve 10 yaz, ikişer dakika oyna. Hangisi yenilmez, hangisi çok kolay?",
          "Arkadaşının bazen kazandığı, bazen kaybettiği hızı bul."],
    soru=["Hep kazanan bir rakiple oynamak eğlenceli mi?", "Rakibin bir şey öğrendi mi, yoksa hep aynısını mı yapıyor?"],
    ipucu="Rakibin x’ini doğrudan topun x’ine eşitleyen kod yenilmez olur; bunu yapan öğrenciye “Oyun nasıl keyifli olur?” diye sorun.",
    r=K("Rakibin hızı", "uyku:2: çok kolay:-", "yildiz:4: çekişmeli:+", "uzgun:10: yenilmez:-"),
    oyun=[dict(t="sec", b="Kurala göre ne yapar?", soru="Kural: Top sağımdaysa x’i 4 değiştir, değilse x’i −4 değiştir.", kart=[
        ["Rakip x = 0, top x = 50", ["Sağa 4 gider", "Sola 4 gider", "Durur"], 0, "50, 0’dan büyük: top sağda."], ["Rakip x = 20, top x = −30", ["Sağa 4 gider", "Sola 4 gider", "50 adım zıplar"], 1, "Top solda kaldı."],
        ["Rakip x = 10, top x = 10", ["Durur", "Sola 4 gider", "Sağa 4 gider"], 1, "10, 10’dan büyük değildir. “Değilse” çalışır ve rakip titrer. Araya “eğer eşitse dur” eklenebilir."],
        ["Oyuncu rakibi on kez aynı köşeden yendi. Rakip 11. topta ne yapar?", ["Köşeyi öğrenmiştir", "Yine aynı kurala uyar", "Oyunu bırakır"], 1, "Kural tabanlıdır, geçmişi hatırlamaz."]])])

R[13] = dict(ad="Öğrenen rakip: puan defteri", kaynak=[("kodlama-ile", 2)], sure=20, mlz="Kâğıt, zar ya da üç kart",
    amac="Bazı rakipler deneyerek öğrenir. Her hamlenin sonucunu deftere yazar, zamanla iyi hamleyi seçer.",
    adim=["Defteri çiz: Satırlar “Top solda”, “Top sağda”. Sütunlar “Sola git”, “Sağa git”. Hepsine 0 yaz.",
          "Biriniz topu söylesin, öğrenen rakip rastgele bir hamle seçsin.",
          "Topu yakaladıysa o kutuya +1, kaçırdıysa −1 yaz. 10 tur oynayın.",
          "Sonraki 5 turda rakip hep en yüksek kutuyu seçsin. Daha mı iyi oynadı?"],
    soru=["İlk turlarda neden hep yanıldı?", "Defteri silersek ne olur?"],
    ipucu="Bu deftere bilgisayarcılar Q-tablosu der. Adını öğretmek şart değil, fikri yeter.",
    tablo=[["", "Sola git", "Sağa git"], ["Top solda", "+4", "−3"], ["Top sağda", "−2", "+5"]],
    r=Z("Deneyerek öğrenme", "oyun:hamle yap", "yildiz:puan al", "yazi:deftere yaz", "ampul:iyisini seç"),
    oyun=[dict(t="sec", b="Defteri oku", soru="Yukarıdaki deftere bak. Öğrenmiş rakip ne yapar?", kart=[
        ["Top solda.", ["Sola gider", "Sağa gider", "Bekler"], 0, "+4, −3’ten büyük."], ["Top sağda.", ["Sola gider", "Sağa gider", "Bekler"], 1, "+5, −2’den büyük."],
        ["Oyunun başında defter bomboş.", ["En iyi hamleyi bilir", "Rastgele dener", "Oynayamaz"], 1, "Bilgi yok, önce dener."],
        ["Defterinde +1 ve 0 var. Tek denemeyle karar verdi.", ["Artık hiç denemesin", "Ötekini de denemeli", "Defteri silmeli"], 1, "Belki öteki hamle daha iyidir. Keşfetmek gerekir."]])])

R[16] = dict(ad="Oyun salonu", kaynak=[("kodlama-ile", 3)], sure=30, mlz="Her bilgisayarda açık bir oyun, oy kâğıdı",
    amac="Sınıf bir oyun salonuna döner. Oynar, not alır, farklı dallarda oy veririz.",
    adim=["Oyununu aç, yanına kısa bir kart koy: adı, amacı, tuşları.",
          "Sessizce dolaşın. Her oyunda üç dakika kalın, bir not yazın: “En çok … hoşuma gitti.”",
          "Oy verin: en eğlenceli, en zorlu ama adil, en yaratıcı fikir. Kendi oyununa oy yok.",
          "Sonuçtan sonra herkes aldığı notlardan birine göre oyununda tek bir şeyi değiştirsin."],
    soru=["Zor ile haksız arasında ne fark var?", "Hangi oyunun rakibi kurala uyuyor, hangisi rastgele davranıyordu?"],
    ipucu="Dal sayısını artırın ki her çocuk bir yerde görünsün; toplam puan listesi asmayın.",
    r=Z("Salon turu", "oyun:oyna", "yazi:not al", "yildiz:oy ver", "kaydir:geliştir"),
    oyun=[dict(t="kur", b="Oyun kartım", soru="Bilgisayarının yanına koyacağın kartı hazırla.", cikti="Oyun salonu kartı", alan=[
        dict(ad="OYUNUN ADI", yaz="ör. Uzay Balığı"), dict(ad="AMAÇ", yaz="oyuncu ne yapmalı?"), dict(ad="TUŞLAR", yaz="ör. sağ ve sol ok"), dict(ad="ZORLUK", sec=["kolay", "orta", "zor ama adil"]), dict(ad="EN GURUR DUYDUĞUM BLOK", yaz="ör. süre sayacı")],
        kalip=[["Oyun", "{0}"], ["Amaç", "{1}"], ["Tuşlar", "{2}"], ["Zorluk", "{3}"], ["Özel yanı", "{4}"]])])

R[28] = dict(ad="Kural ne?", kaynak=[("kodlama-ile", 2)], sure=10, mlz="Tahta",
    amac="Eğer / değilse kuralını tersinden buluruz: sonuçlara bakıp gizli koşulu tahmin ederiz.",
    adim=["Öğretmen aklından bir kural tutar. Örnek: “yuvarlak şeyler”.",
          "Sırayla nesne söyleyin. Öğretmen tahtada “Evet” ya da “Hayır” sütununa yazar.",
          "Kuralı bilen “Eğer … ise evet, değilse hayır” diye söyler.",
          "Sonra bir öğrenci kural tutar."],
    soru=["En çok hangi cevap işine yaradı, evet mi hayır mı?", "Buton devrende “Evet” sütunu hangi durum?"],
    ipucu="“Hayır” sütununun da bilgi taşıdığını fark ettirin.",
    r=K("Gizli kural", "tik:evet: top, elma", "carpi:hayır: kitap, defter"),
    oyun=[dict(t="sec", b="Gizli kuralı bul", soru="Evet ve hayırlara bak. Kural hangisi?", kart=[
        ["Evet: top, tekerlek, tabak   Hayır: kitap, kutu", ["Yuvarlaksa", "Kırmızıysa", "Oyuncaksa"], 0, "Yuvarlak olanlar evet."],
        ["Evet: 4, 10, 26   Hayır: 3, 7, 15", ["10’dan büyükse", "Çiftse", "Küçükse"], 1, "4 evet, 15 hayır olduğuna göre büyüklük değil."],
        ["Evet: kuş, uçak, arı   Hayır: kedi, araba", ["Canlıysa", "Uçuyorsa", "Küçükse"], 1, "Uçak canlı değil ama evet. Demek ki kural uçmak."],
        ["Buton basılı: LED yanıyor. Buton bırakıldı: LED sönük.", ["Eğer buton basılıysa LED’i yak, değilse söndür", "LED hep yansın", "Eğer buton basılıysa LED’i söndür"], 0, "Bugünkü devrenin kuralı bu."]])])

R[29] = dict(ad="Sensör zeki mi?", kaynak=[("yz-nedir", 1)], sure=10, mlz="Kurduğun PIR alarmı",
    amac="PIR yalnız “hareket var, yok” der. Kimin geçtiğini bilmez. Eşik ile yorumlamanın farkını görürüz.",
    adim=["Alarmını çalıştır. Önünden sen geç, sonra arkadaşın geçsin, sonra bir öğretmen.",
          "Sor: Alarm üçümüzü ayırt etti mi?",
          "Seni tanıması için ne gerekirdi? (Kamera, çok sayıda örnek, öğrenen bir program.)",
          "Tahtada iki sütun yap: “Eşiğe bakar”, “Örnekten öğrenir”."],
    soru=["Evdeki alarm için seni tanıması mı, yalnız hareketi görmesi mi daha iyi?", "Kişiyi tanıyan alarm hangi bilgini saklar?"],
    ipucu="PIR, sıcak bir cismin hareketini algılar; sıcak hava akımında yanlış alarm verebilir.",
    r=K("İki tür alet", "zil:eşik: “hareket var”", "robot:yorum: “bu Ela”"),
    oyun=[dict(t="sinifla", b="Eşik mi, öğrenme mi?", soru="Bu alet tek bir sınıra mı bakıyor, örneklerden mi öğrenmiş?", sepet=["Eşiğe bakar", "Örnekten öğrenir"], kart=[
        ["Hareket olunca öten alarm", 0, "Hareket var mı, yok mu?"], ["20 santimden yakınsa öten park sensörü", 0, "Sınır: 20 cm."], ["Plakayı fotoğraftan okuyan otopark", 1, "Harfleri çok sayıda örnekten öğrenmiş."],
        ["Oda 21 derecenin altına inince çalışan ısıtıcı", 0, "Sınır: 21 derece."], ["Sesinden kim olduğunu anlayan asistan", 1, "Sesleri örneklerden öğrenmiş."]])])

R[30] = dict(ad="Çizgi hakemi", kaynak=[("spor", 1)], sure=20, mlz="Yere bant, yumuşak top, cetvel; istersen mesafe sensörün",
    amac="Top çizgiyi geçti mi? Hakem robotun kuralını ölçüyle yazarız ve emin olmadığı durumu insana bırakırız.",
    adim=["Yere bant yapıştır. Topu yavaşça yuvarla, durduğu yeri iki kişi ayrı ayrı söylesin. Aynı mı?",
          "Kural yaz: “Top çizgiye değiyorsa içeride. Çizgiden 0 santimden fazla uzaktaysa dışarıda.”",
          "Beş atış ölç. Çok yakın olanlarda iki ölçüm farklı çıktı mı?",
          "Üçüncü kuralı ekle: “İki ölçüm anlaşmazsa hakeme sor.”"],
    soru=["Robot hakem yanılırsa kim itiraz edebilmeli?", "Bir santimin önemi olduğu başka spor var mı?"],
    ipucu="HC-SR04 birkaç milimetre oynar; “emin değil” bölgesi bu yüzden gerekir.",
    r=Z("Hakem robot", "goz:ölç", "terazi:karşılaştır", "soru:emin misin?", "kisi:hakeme sor"),
    oyun=[dict(t="sec", b="Kararı ver", soru="Kural: Çizgiye değen top içeridedir. İki sensör farklı söylüyorsa hakeme sorulur.", kart=[
        ["Topun kenarı çizgiye değiyor.", ["İçeride", "Dışarıda", "Hakeme sor"], 0, "Değmesi yeter."], ["İki sensör de “çizgiden 6 cm uzakta” diyor.", ["İçeride", "Dışarıda", "Hakeme sor"], 1, "İkisi aynı fikirde, top dışarıda."],
        ["Bir sensör “değiyor”, öteki “1 cm uzakta” diyor.", ["İçeride", "Dışarıda", "Hakeme sor"], 2, "Anlaşamadılar. Son sözü insan söyler."], ["Top tam çizginin üstünde.", ["İçeride", "Dışarıda", "Yeniden at"], 0, "Üstünde olmak değmektir."]])])

R[32] = dict(ad="Sensörü tahmin et", kaynak=[("ecobits", 1)], sure=20, mlz="3 bardak su (soğuk, oda sıcaklığı, ılık), micro:bit",
    amac="Önce kendi elimizi sensör yaparız, sonra micro:bit’in neyi ölçtüğünü dokunarak tahmin ederiz.",
    adim=["Üç bardağa soğuk, oda sıcaklığında ve ılık su koyun. Gözü kapalı bir gönüllü eliyle sıralasın.",
          "Sor: Kaç derece olduğunu söyleyebildi mi? Sensörün farkı ne?",
          "Öğretmen micro:bit’te bir sensörü ekrana yazdırsın ama hangisi olduğunu söylemesin.",
          "Kapat, salla, elinle ısıt. Sayı ne zaman değişti? Hangi sensör?"],
    soru=["Elin soğuktan gelince ılık su neden sıcak gelir? Sensörde de olur mu?", "Bitkin için hangi sensörü kullanırdın?"],
    ipucu="Su ılık olsun, sıcak olmasın; bardaklar bilgisayarlardan uzak masada dursun. Işık değeri 0 ile 255 arasında gelir.",
    r=K("Üç deneme", "parmak:kapat", "kaydir:salla", "kalp:avucunda tut"),
    oyun=[dict(t="sec", b="Hangi sensör?", soru="micro:bit ekranındaki sayıya ne oldu? Sensörü bul.", kart=[
        ["Üstünü elimle kapattım, 180’den 5’e düştü.", ["Işık", "İvme", "Sıcaklık"], 0, "Karanlıkta ışık değeri düşer."], ["Masada dururken sabitti, sallayınca çılgına döndü.", ["Sıcaklık", "İvme", "Işık"], 1, "İvmeölçer hareketi ölçer."],
        ["Avucumda tuttum, yavaş yavaş 22’den 26’ya çıktı.", ["Sıcaklık", "Işık", "İvme"], 0, "Isınma yavaş olur."], ["Odanın ışığını söndürdük, sayı hemen değişti.", ["İvme", "Sıcaklık", "Işık"], 2, "Hemen değişmesi ışığı gösterir."]])])

# ------------------------------------------------------------------ İŞLEM VE ALGORİTMA
A[1] = dict(ad="Girdi, işlem, çıktı", kaynak=[("yz-nedir", 3)], sure=15, mlz="Kâğıt",
    amac="Her algoritma üç parçadır: ne giriyor, ne yapılıyor, ne çıkıyor. Bunu bir tarifle görürüz.",
    adim=["Sevdiğin basit bir yiyecek seç: tost, meyve salatası.",
          "Kâğıdı üçe böl. Girdi: malzemeler. İşlem: adımlar. Çıktı: bitmiş yemek.",
          "Malzemelerden birini sil. Çıktı değişti mi?",
          "Adımlardan ikisinin yerini değiştir. Hâlâ yenir mi?"],
    soru=["Aynı girdiyle farklı çıktı alabilir miyiz?", "Makarna algoritmasında “işlem” hangisi?"],
    ipucu="Tarifi yaptırmanız gerekmez, kâğıtta yeter. Yiyecek alerjisi olanı unutmayın.",
    r=Z("Üç parça", "kutu:girdi", "robot:işlem", "hediye:çıktı"),
    oyun=[dict(t="sinifla", b="Hangi parça?", soru="Meyve salatası algoritmasında bu hangisi?", sepet=["Girdi", "İşlem", "Çıktı"], kart=[
        ["Elma, muz, portakal", 0, "Başta elimizde olanlar."], ["Meyveleri yıka", 1, "Yapılan bir iş."], ["Bir kâse meyve salatası", 2, "Sonunda ortaya çıkan."], ["Küçük küçük doğra", 1, "Bir adım."], ["Kaç kişi yiyecek?", 0, "Bu bilgi de girdidir: miktarı belirler."], ["Karıştır", 1, "Bir adım."]])])

A[3] = dict(ad="Bardak kulesinde hata avı", kaynak=[("yz-nedir", 3)], sure=20, mlz="6 bardak",
    amac="Programı okuyup çalıştırmadan önce hatayı buluruz, sonra bardaklarla deneriz.",
    adim=["Komutlar: ↑ al, ↓ bırak, → yarım bardak ileri, ← yarım bardak geri.",
          "Tahtadaki programı oku: ↑ → → ↓ ← ↑ → → → → ↓. Robot ikinci bardağı nereden almaya çalıştı?",
          "Elini gezdirerek adım adım kontrol et. Hatayı bulduğun oku daire içine al.",
          "Düzelt ve bardaklarla çalıştır."],
    soru=["Tek yanlış ok sonraki bütün adımları neden bozdu?", "Hatayı çalıştırmadan bulmak ne kazandırır?"],
    ipucu="Hata: Robot iki ileri gitti ama bir geri döndü. Doğrusu ↑ → → ↓ ← ← ↑ → → → → ↓.",
    r=Z("Hata ayıklama", "buyutec:oku", "carpi:hatayı bul", "kalem:düzelt", "tik:yeniden dene"),
    oyun=[dict(t="sec", b="Hatalı oku bul", soru="↑ al, ↓ bırak, → yarım bardak ileri, ← yarım bardak geri. Hata nerede?", kart=[
        ["↑ → → ↓ ← ↑  (Yığından ikinci bardağı almak istiyor.)", ["Bir ← eksik", "Bir → fazla", "↓ fazla"], 0, "İki ileri gitti, iki geri dönmeli."],
        ["↑ → → → ← ← ←  (Bardağı ileriye koymak istiyor.)", ["↑ fazla", "Dönmeden önce ↓ yok", "Bir → eksik"], 1, "Bardağı hiç bırakmadan geri döndü."],
        ["↓ → → ↑  (Bardağı alıp ileriye koymak istiyor.)", ["↑ ile ↓ yer değiştirmiş", "→ fazla", "← eksik"], 0, "Önce ↑ al, sonra ↓ bırak."],
        ["↑ → → ↓ ← ←  (Bir bardağı koyup yığına dönmek istiyor.)", ["← fazla", "Hata yok", "→ eksik"], 1, "İki ileri, iki geri: doğru. Her programda hata olmaz!"]])])

A[8] = dict(ad="En iyi ne demek?", kaynak=[("yz-nedir", 3)], sure=15, mlz="Kâğıt",
    amac="En kısa yol her zaman en iyi yol değildir. “En iyi” neye baktığımıza göre değişir.",
    tablo=[["Yol", "Süre", "Trafik ışığı", "Yol kenarı"], ["Ana cadde", "8 dakika", "4", "Gürültülü"], ["Park yolu", "12 dakika", "0", "Ağaçlı"], ["Arka sokak", "6 dakika", "1", "Kaldırım yok"]],
    adim=["Tabloya bakın: okula giden üç uydurma yol var.",
          "Her gruba bir ölçü ver: en hızlı, en güvenli, en keyifli.",
          "Her grup kendi ölçüsüne göre yolunu seçsin.",
          "Konuşun: Navigasyon programı hangi ölçüyü seçiyor? Sana sordu mu?"],
    soru=["Küçük kardeşinle yürürken ölçün değişir mi?", "“En iyi sandviç” yarışmasında ölçüyü kim koymalı?"],
    ipucu="Ölçüyü yazmadan “En iyisi hangisi?” diye tartıştırın; tıkandıklarında ölçüyü verin.",
    r=K("Hangi en iyi?", "saat:en hızlı", "kalkan:en güvenli", "agac:en keyifli"),
    oyun=[dict(t="sec", b="Ölçüye göre seç", soru="Yukarıdaki tabloya bak. Bu ölçüye göre hangi yol?", kart=[
        ["Ölçü: En kısa süre", ["Ana cadde", "Park yolu", "Arka sokak"], 2, "6 dakika, en kısası."], ["Ölçü: Hiç trafik ışığında beklememek", ["Ana cadde", "Park yolu", "Arka sokak"], 1, "Park yolunda ışık yok."],
        ["Ölçü: Kaldırımı olanların en hızlısı", ["Ana cadde", "Park yolu", "Arka sokak"], 0, "Arka sokakta kaldırım yok. Kalanlardan 8 dakika, 12’den kısa."], ["Ölçü: Sessiz ve ağaçlı", ["Ana cadde", "Park yolu", "Arka sokak"], 1, "Uzun ama keyifli."]])])

A[9] = dict(ad="Gizli koşul", kaynak=[("kodlama-ile", 2)], sure=15, mlz="Tahta",
    amac="EĞER’in yanındaki koşulu biz buluruz: evet ve hayırlara bakıp gizli kuralı çıkarırız.",
    adim=["Tahtaya iki sütun: EVET ve HAYIR. Öğretmen gizli bir kural tutar.",
          "Sırayla bir sayı ya da nesne söyleyin, doğru sütuna yazılsın.",
          "Kuralı bulan şu kalıpla söylesin: “EĞER … ise EVET, DEĞİLSE HAYIR.”",
          "Kontrol: Tahtadaki bütün örnekler bu kurala uyuyor mu? Bir tane bile uymuyorsa kural yanlış."],
    soru=["Yalnız EVET’leri görsen kuralı bulabilir miydin?", "Aynı örneklere uyan iki farklı kural olabilir mi?"],
    ipucu="Kuralı bulduğunu sanan öğrenciye önce HAYIR çıkacak bir örnek söyletin.",
    r=Z("Kuralı bul", "liste:örnek topla", "soru:tahmin et", "buyutec:hepsiyle dene", "tik:kural"),
    oyun=[dict(t="sec", b="EĞER’i tamamla", soru="Örneklere uyan koşul hangisi?", kart=[
        ["EVET: 5, 10, 35   HAYIR: 7, 12, 21", ["Sayı 5’in katıysa", "Sayı tekse", "Sayı 10’dan küçükse"], 0, "7 ve 21 tek ama hayır. 35 büyük ama evet."],
        ["EVET: balık, gemi, ördek   HAYIR: tren, kedi", ["Canlıysa", "Suda gidiyorsa", "Tekerliyse"], 1, "Gemi canlı değil ama evet."],
        ["EVET: Ali, Ela, Ömer   HAYIR: Can, Bora", ["Üç harfliyse", "Sesli harfle başlıyorsa", "Kız adıysa"], 1, "Can üç harfli ama hayır. Ömer dört harfli ama evet."],
        ["EVET: 11, 15, 40   HAYIR: 3, 9, 10", ["Çiftse", "10’dan büyükse", "10 ya da daha büyükse"], 1, "10 hayır sütununda. Demek ki 10’un kendisi sayılmıyor."]])])

A[11] = dict(ad="Dinlensin mi, oynasın mı?", kaynak=[("spor", 2)], sure=15, mlz="Tahtadaki tablo",
    amac="Akıllı bileklik antrenörü uyarır. Uyarı kuralını VE ile, sonra VEYA ile yazıp farkı görürüz.",
    tablo=[["Uydurma oyuncu", "Uyku", "Yorgunluk"], ["Bulut", "8 saat", "Düşük"], ["Şimşek", "5 saat", "Yüksek"], ["Pıtır", "5 saat", "Düşük"], ["Fıstık", "9 saat", "Yüksek"]],
    adim=["1. kural: “EĞER uyku 6 saatten az VE yorgunluk yüksek ise uyar.” Kimler uyarı alır?",
          "2. kural: VE yerine VEYA yaz. Şimdi kimler alır?",
          "Hangisi çocukları daha iyi korur? Hangisi gereksiz uyarı verir?",
          "Karar kimde kalmalı: bileklikte mi, antrenörde mi, oyuncunun kendisinde mi?"],
    soru=["Oyuncu “İyiyim” diyorsa ama bileklik uyarıyorsa ne yaparsın?", "Sağlık bilgisini kimler görmeli?"],
    ipucu="Öğrencilerin kendi uyku ve sağlık bilgisi sorulmaz; tablo uydurmadır.",
    r=Z("Uyarı nasıl çıkar?", "saat:bileklik ölçer", "soru:kurala bakar", "zil:uyarır", "kisi:insan karar verir"),
    oyun=[dict(t="sec", b="Uyarı alır mı?", soru="Yukarıdaki tabloya bak ve kurala göre karar ver.", kart=[
        ["Uyku 6’dan az VE yorgunluk yüksek. Şimşek?", ["Uyarı alır", "Uyarı almaz"], 0, "5 saat ve yüksek: iki şart da tamam."], ["Uyku 6’dan az VE yorgunluk yüksek. Pıtır?", ["Uyarı alır", "Uyarı almaz"], 1, "Uyku az ama yorgunluk düşük. VE ikisini de ister."],
        ["Uyku 6’dan az VEYA yorgunluk yüksek. Fıstık?", ["Uyarı alır", "Uyarı almaz"], 0, "Yorgunluğu yüksek. VEYA için biri yeter."], ["Uyku 6’dan az VEYA yorgunluk yüksek. Bulut?", ["Uyarı alır", "Uyarı almaz"], 1, "İki şart da yok."]])])

A[12] = dict(ad="Hakem robotun şeması", kaynak=[("spor", 1)], sure=20, mlz="Yere bant, yumuşak top, kâğıt",
    amac="“Top içeride mi?” kararını akış şemasına dökeriz. Emin olunmayan durum için de bir yol çizeriz.",
    adim=["Yere bant çek, topu beş kez yuvarla. Her atışta karar verin: içeride mi, dışarıda mı?",
          "Zorlandığınız atışı konuşun. Hangi soruyu sorunca karar kolaylaştı?",
          "Şemayı çizin: Başla → Ölç → Karar: “Çizgiye değiyor mu?” → Evet: içeride, Hayır: dışarıda → Bitir.",
          "Bir karar daha ekleyin: “Kameralar aynı fikirde mi?” Hayır ise hakeme git."],
    soru=["Karar kutusundan neden iki yol çıkar?", "Şemada insanın yeri neresi?"],
    ipucu="Karar baklava dilimi, işlem dikdörtgen, başla ve bitir oval çizilir.",
    r=Z("Hakem şeması", "goz:ölç", "soru:değiyor mu?", "tik:içeride", "carpi:dışarıda"),
    oyun=[dict(t="sirala", b="Şemayı kur", soru="Hakem robot hangi sırayla çalışır?", adim=["Başla", "Topun yerini iki kamerayla ölç", "Sor: Kameralar aynı fikirde mi? (Hayırsa hakeme git)", "Sor: Top çizgiye değiyor mu?", "“İçeride” ya da “dışarıda” de", "Bitir"], son="Önce ölçüm güvenilir mi diye bakılır, sonra karar verilir."),
          dict(t="sinifla", b="Hangi şekil?", soru="Akış şemasında bu hangi şekille çizilir?", sepet=["Oval", "Dikdörtgen", "Baklava"], kart=[
            ["Başla", 0, "Başla ve bitir ovaldir."], ["Topun yerini ölç", 1, "Bir iş yapılıyor: işlem."], ["Çizgiye değiyor mu?", 2, "Soru soruluyor: karar."], ["Ekrana “İçeride” yaz", 1, "Bir iş yapılıyor."], ["Kameralar aynı fikirde mi?", 2, "Evet ya da hayır yolu çıkar."], ["Bitir", 0, "Oval."]])])

A[18] = dict(ad="Öğrenen oyuncu", kaynak=[("kodlama-ile", 2)], sure=20, mlz="3 bardak, 1 düğme ya da silgi, kâğıt",
    amac="Skoru tutmak yalnız kazananı görmek için değildir. Makine skordan öğrenir.",
    adim=["Üç bardağı yan yana koy, altlarına 1, 2, 3 yaz. Saklayan kişi düğmeyi çoğunlukla aynı bardağa koysun ama hangisi olduğunu söylemesin.",
          "Defter tut: Her bardak bir değişken, hepsi 0’dan başlar. Bulursan +1, bulamazsan −1.",
          "12 tur oyna. İlk 6 turda bardakları sırayla dene.",
          "Son 6 turda skoru en yüksek bardağı seç. Kaç kez buldun?"],
    soru=["Üç değişkenin son değeri sana ne söylüyor?", "Saklayan kişi yer değiştirirse defterin ne zaman fark eder?"],
    ipucu="Saklayan on kereden yedisinde aynı bardağı seçsin; hep aynı olursa oyun çabuk biter.",
    r=Z("Skordan öğrenme", "kutu:seç", "yildiz:+1 ya da −1", "liste:skoru güncelle", "ampul:en yükseği seç"),
    oyun=[dict(t="sec", b="Skoru güncelle", soru="Bulursa +1, bulamazsa −1. Yeni değer kaç?", kart=[
        ["bardak1 = 2. Seçti ve buldu.", ["1", "2", "3"], 2, "2 + 1 = 3"], ["bardak2 = 0. Seçti, boş çıktı.", ["−1", "0", "1"], 0, "0 − 1 = −1"],
        ["bardak3 = 1. Üst üste iki kez boş çıktı.", ["−1", "0", "1"], 0, "1 − 1 = 0, 0 − 1 = −1"], ["bardak1 = 3, bardak2 = −1, bardak3 = 1. Hangisini seçer?", ["bardak1", "bardak2", "bardak3"], 0, "En yüksek değer 3."]])])

A[21] = dict(ad="Kalıptan tahmin", kaynak=[("bot", 1), ("yz-nedir", 2)], sure=15, mlz="Kâğıt",
    amac="Sohbet botu da kalıp arar: Bu kelimeden sonra en çok hangisi geldi? Sayarak tahmin ederiz.",
    adim=["Tahtaya beş kısa cümle yaz: “Kedi süt içti. Kedi süt sevdi. Kedi uyudu. Kedi süt içti. Köpek su içti.”",
          "Say: “Kedi” kelimesinden sonra en çok ne geliyor?",
          "Yalnız bu sayımla tahmin et: “Kedi …”, sonra “süt …”.",
          "Yeni bir cümle ekle: “Kedi kaçtı.” Tahmin değişti mi? Kaç cümle eklersen değişir?"],
    soru=["Hiç görmediği bir kelime gelse program ne yapar?", "Çok geçen kelime, doğru kelime midir?"],
    ipucu="Sayım: “Kedi”den sonra süt 3, uyudu 1. “Süt”ten sonra içti 2, sevdi 1.",
    r=Z("Say ve tahmin et", "kitap:metin", "liste:say", "soru:en çok hangisi?", "yazi:yaz"),
    oyun=[dict(t="sec", b="Sayarak tahmin et", soru="Metin: “Kedi süt içti. Kedi süt sevdi. Kedi uyudu. Kedi süt içti. Köpek su içti.”", kart=[
        ["“Kedi” kelimesinden sonra en çok ne gelmiş?", ["süt", "uyudu", "su"], 0, "Süt 3 kez, uyudu 1 kez."], ["“süt” kelimesinden sonra en çok ne gelmiş?", ["sevdi", "içti", "uyudu"], 1, "İçti 2 kez, sevdi 1 kez."],
        ["Program “Köpek” ile başlarsa ne yazar?", ["Köpek su içti", "Köpek süt içti", "Köpek uyudu"], 0, "“Köpek”ten sonra yalnız “su” görmüş."], ["Program “Kuş” ile başlarsa?", ["Kuş uçtu", "Bu metinden tahmin edemez", "Kuş süt içti"], 1, "“Kuş” hiç geçmemiş. Veri yoksa kalıp da yok."]])])

A[28] = dict(ad="Antrenör sensin", kaynak=[("spor", 3)], sure=20, mlz="5 kâğıt kart",
    amac="Takım seçerken seçmeli sıralama kullanırız: en iyiyi bul, başa al, kalanlarla sürdür. Sonra sayının anlatmadığını konuşuruz.",
    tablo=[["Uydurma oyuncu", "Koşu süresi (saniye)", "Not"], ["Bulut", "12", "Hep pas verir"], ["Şimşek", "9", "Pas vermeyi unutur"], ["Duvar", "14", "Çok iyi kaleci"], ["Pıtır", "10", "Yeni başladı"], ["Fıstık", "11", "Takımı güldürür"]],
    adim=["Süreleri kartlara yaz, sıraya diz: 12, 9, 14, 10, 11.",
          "En küçük süreyi bul, baştaki kartla yer değiştir.",
          "Kalan kartlarla aynı işi yap, sıra bitene kadar.",
          "En hızlı üçü takıma alırsan kaleci dışarıda kalıyor! Notları okuyup takımını yeniden kur."],
    soru=["Program yalnız süreye bakarsa neyi kaçırır?", "Takıma giremeyen oyuncuya nedenini nasıl anlatırsın?"],
    ipucu="Gerçek öğrencilerin sürelerini sıralamayın; kart kullanın. Adımlar: 9 12 14 10 11 → 9 10 14 12 11 → 9 10 11 12 14.",
    r=Z("Seç, başa al", "buyutec:en küçüğü bul", "kaydir:başa al", "liste:kalanla sürdür", "ekip:takım"),
    oyun=[dict(t="sec", b="Sıradaki adım", soru="Seçmeli sıralama: En küçüğü bul, sıradaki yere al.", kart=[
        ["12, 9, 14, 10, 11. İlk turdan sonra dizi nasıl olur?", ["9, 12, 14, 10, 11", "9, 14, 12, 10, 11", "12, 9, 10, 14, 11"], 0, "En küçük 9, baştaki 12 ile yer değiştirdi."],
        ["9, 12, 14, 10, 11. İkinci turdan sonra?", ["9, 10, 14, 12, 11", "9, 10, 12, 14, 11", "10, 9, 14, 12, 11"], 0, "Kalanların en küçüğü 10, 12 ile yer değiştirdi."],
        ["9, 10, 14, 12, 11. Üçüncü turdan sonra?", ["9, 10, 12, 14, 11", "9, 10, 11, 12, 14", "9, 10, 11, 14, 12"], 1, "11 ile 14 yer değiştirdi. Dizi sıralandı!"],
        ["En hızlı üç oyuncu kim?", ["Şimşek, Pıtır, Fıstık", "Bulut, Şimşek, Duvar", "Pıtır, Fıstık, Bulut"], 0, "9, 10 ve 11 saniye. Ama Duvar çok iyi kaleci; karar yalnız sayıyla verilmez."]])])
