"""Klavye Kütüphanesi konu iskeleti (docs/MIMARI.md 6.28).

Dersler, konular ve hikâyeler bu site için özgün yazılmıştır; başka bir sitenin metni, adı ya da çizimi buraya konmaz.
Her satır bir yazma metninin ana fikridir. kaynak/klavye_uret.py bunları yerel Ollama'ya metne çevirtir,
sonuç okunup düzeltilerek kaynak/klavye_metin.json'a yazılır. Üniteler: (başlık, [5 ana fikir])."""

KONULAR = {
    "guvenli": [
        ("Güçlü şifre", ["Uzun şifre kısa şifreden daha zor tahmin edilir", "Birbiriyle ilgisiz üç dört kelimeyi yan yana koymak güçlü ve akılda kalan bir şifre yapar", "Ad, doğum günü ve okul adı şifrede kullanılmaz", "Her hesaba ayrı şifre konur, biri çalınırsa ötekiler korunur", "Şifre arkadaşa söylenmez, gerekirse yalnız anne baba bilir"]),
        ("Kişisel bilgilerim", ["Ad soyad, adres, telefon ve okul adı kişisel bilgidir", "Oyunda tanımadığın biri adresini sorarsa söylenmez", "Fotoğrafın arkasında görünen ev ya da okul tabelası da bilgi verir", "Takma ad kullanmak gerçek adını korur", "Emin olmadığın formu doldurmadan önce bir büyüğe sorulur"]),
        ("Doğru bilgiyi bulmak", ["Aramaya kısa ve belirli kelimeler yazmak daha iyi sonuç verir", "İlk çıkan sonuç her zaman en doğru sonuç değildir, bazıları reklamdır", "Bir bilgi en az iki ayrı kaynaktan kontrol edilir", "Yazının kim tarafından ve ne zaman yazıldığına bakılır", "Yapay zeka da yanlış cevap verebilir, cevabı kontrol edilir"]),
        ("Emeğe saygı", ["İnternetteki resmin de bir sahibi vardır", "Ödevde kullanılan kaynağın adı yazılır", "Başkasının yazısını kendi yazın gibi göstermek doğru değildir", "Okuduğunu kendi cümlelerinle anlatmak hem dürüst hem öğreticidir", "Arkadaşının çizimini paylaşmadan önce izin istenir"]),
        ("Nazik mesajlar", ["Ekranın öbür ucunda gerçek bir insan vardır", "Kızgınken mesaj hemen gönderilmez, biraz beklenir", "Kırıcı mesaja cevap verilmez, görüntüsü saklanır ve bir büyüğe gösterilir", "Bir arkadaş dışlanırsa ona destek olunur", "Paylaşılan şey silinse bile kopyası kalabilir"]),
    ],
    "duygu": [
        ("Duygularımı tanıyorum", ["Bütün duygular doğaldır, önemli olan onlarla ne yaptığımızdır", "Heyecanlanınca kalp hızlı atabilir", "Duyguya ad koymak onu anlamayı kolaylaştırır", "Aynı olay iki kişide farklı duygu uyandırabilir", "Üzgünken güvendiğin biriyle konuşmak iyi gelir"]),
        ("Sakinleşme yolları", ["Yavaş nefes alıp vermek bedeni sakinleştirir", "İçinden ona kadar saymak düşünmeye zaman verir", "Kısa bir yürüyüş gerginliği azaltır", "Resim yapmak duyguları anlatmanın bir yoludur", "Mola istemek zayıflık değildir"]),
        ("İyi arkadaşlık", ["İyi arkadaş dinlerken söz kesmez", "Sırayla konuşmak herkese yer açar", "Yeni gelen öğrenciyi oyuna çağırmak onu mutlu eder", "Özür dilerken ne yaptığını açıkça söylemek gerekir", "Arkadaşlar her konuda aynı düşünmek zorunda değildir"]),
        ("Hata yapmak ve denemek", ["Hata neyi yeniden çalışacağını gösterir", "Henüz yapamıyorum demek yapamam demekten farklıdır", "Zor iş küçük parçalara bölünürse kolaylaşır", "Yardım istemek öğrenmenin parçasıdır", "Dünkü kendinle yarışmak başkasıyla yarışmaktan iyidir"]),
    ],
    "harclik": [
        ("İhtiyaç ve istek", ["Yemek ve kalın mont ihtiyaçtır, yeni oyuncak istektir", "Önce ihtiyaçlar sonra istekler alınır", "Bir şeyi hemen almak yerine bir gün beklemek kararı kolaylaştırır", "Evdeki eşyayı onarmak yenisini almaktan ucuz olabilir", "Arkadaşında var diye almak iyi bir sebep değildir"]),
        ("Biriktirmek", ["Her hafta az az biriktirmek zamanla büyük para eder", "Hedefi yazıp kumbaranın üstüne yapıştırmak isteği artırır", "Haftada on lira ayıran çocuk on haftada yüz lira biriktirir", "Harcamaları deftere yazmak paranın nereye gittiğini gösterir", "Hedefe ulaşınca duyulan sevinç emeğin karşılığıdır"]),
        ("Akıllı alışveriş", ["Liste yapmak gereksiz almayı önler", "Aynı ürünün fiyatı iki yerde farklı olabilir", "Büyük paket her zaman daha ucuz değildir, birim fiyata bakılır", "Fiş saklanırsa bozuk ürün daha kolay değiştirilir", "Reklam ürünü sevdirmek için hazırlanır, eksiklerini söylemeyebilir"]),
        ("Paylaşmak ve üretmek", ["Kullanmadığın kitabı vermek onu yeniden okutur", "El emeği satarken malzeme parası hesaba katılır", "Kazanç satıştan gelen paradan giderler çıkınca kalandır", "Oyun içi satın almalar gerçek paradır, önce aileye sorulur", "Para dışında zaman ve emek de paylaşılır"]),
    ],
    "kelime": [
        ("Doğa kelimeleri", ["filiz: tohumdan çıkan ilk küçük sürgün", "kıyı: karayla suyun buluştuğu yer", "çiy: sabahları yapraklarda görülen küçük su damlaları", "vadi: iki dağ arasındaki uzun çukur alan", "ufuk: yerle göğün birleşir gibi göründüğü çizgi"]),
        ("Karakter kelimeleri", ["sabırlı: beklemeyi bilen", "cömert: elindekini paylaşan", "meraklı: öğrenmek isteyen", "alçakgönüllü: övünmeyen", "kararlı: vazgeçmeyen"]),
        ("Bilim kelimeleri", ["gözlem: dikkatle bakıp not almak", "deney: bir fikri sınamak için yapılan çalışma", "tahmin: sonucu önceden düşünmek", "kanıt: bir şeyin doğru olduğunu gösteren bilgi", "sonuç: çalışmanın sonunda ortaya çıkan bilgi"]),
        ("Deyimler", ["göz atmak: kısaca bakmak", "kulak vermek: dikkatle dinlemek", "etekleri zil çalmak: çok sevinmek", "can kulağıyla dinlemek: çok dikkatli dinlemek", "ipe un sermek: bahane bulup işi yapmamak"]),
    ],
    "robot": [
        ("Algoritma", ["Algoritma bir işi yapmak için sıralı adımlardır", "Adımların sırası değişirse sonuç da değişebilir", "Diş fırçalamak bile adımlara ayrılabilir", "Bilgisayar yazılanı yapar, ne demek istediğini tahmin etmez", "Hatayı bulup düzeltmeye hata ayıklama denir"]),
        ("Kod blokları", ["Olay bloğu programı başlatır, örneğin yeşil bayrağa tıklanınca", "Döngü aynı işi tekrar tekrar yazmaktan kurtarır", "Eğer bloğu bir koşula bakıp karar verir", "Değişken puan gibi değişen bilgiyi tutar", "Kısa kod okumayı ve düzeltmeyi kolaylaştırır"]),
        ("Robotun parçaları", ["Sensör ortamdan bilgi toplar", "Motor robotu hareket ettirir", "Kart robotun beyni gibidir, gelen bilgiyi işler", "Pil enerji verir, bağlarken artı ve eksi uçlara dikkat edilir", "Kablo bağlamadan önce enerji kesilir"]),
        ("Tasarım adımları", ["Tasarım bir sorunu anlamakla başlar", "Kullanacak kişiye soru sormak doğru çözüme götürür", "Önce kağıda çok sayıda fikir çizilir", "Prototip denemek için yapılan ilk örnektir", "Deneme sonucuna göre tasarım geliştirilir"]),
    ],
    "merak": [
        ("Gökyüzü", ["Güneş bir yıldızdır, bize en yakın yıldızdır", "Ay ışık üretmez, Güneş ışığını yansıtır", "Dünya kendi çevresinde yaklaşık yirmi dört saatte döner", "Gökkuşağı Güneş ışığı su damlalarında renklere ayrılınca görülür", "Şimşek önce görülür, gök gürültüsü sonra duyulur, çünkü ışık sesten hızlıdır"]),
        ("Hayvanlar", ["Ahtapotun üç kalbi vardır", "Yarasa karanlıkta sesin yankısıyla yolunu bulur", "Arılar çiçeğin yerini öteki arılara dans ederek anlatır", "Penguen uçamaz ama çok iyi yüzer", "Kirpi tehlikede top gibi yuvarlanır"]),
        ("Bedenimiz", ["Kalp kasılıp gevşeyerek kanı vücuda pompalar", "Kemikler bedeni ayakta tutar ve organları korur", "Uyku sırasında beyin öğrenilenleri düzenler", "Terlemek bedeni serinletir", "Uzun süre ekrana bakınca gözleri dinlendirmek gerekir"]),
        ("Deniz ve su", ["Su buharlaşır, bulut olur ve yağmurla geri döner", "Buz sudan hafiftir, bu yüzden yüzer", "Deniz suyu tuzludur, içilmez", "İstanbul Boğazı Karadeniz ile Marmara Denizini birleştirir", "Dişlerini fırçalarken musluğu kapatmak çok su kazandırır"]),
    ],
    "oyku-isik": [
        ("Tavan arası", ["Defne ile Kerem yağmurlu bir cumartesi okulun eski atölyesinde tavan arasını temizliyor", "Tozlu bir kutudan küçük bir lamba robot çıkıyor, adı etiketinde Pırıl yazıyor", "Pili takıyorlar ama ışığı yanmıyor", "Kutunun dibinde eksik parçaları gösteren bir çizim buluyorlar", "Üç parça eksik, ilk ipucu bahçedeki çınar ağacı"]),
        ("Çınarın altı", ["Bahçeye iniyorlar, yağmur dinmiş", "Kerem hemen kazmak istiyor, Defne önce çizime bakmayı öneriyor", "Çizimdeki ok ağacın kuzeyini gösteriyor, pusula kullanıyorlar", "Taşın altında kavanoz içinde bakır bir tel buluyorlar", "Kavanozdaki notta ikinci parçanın kitapların arasında olduğu yazıyor"]),
        ("Sessiz kitaplık", ["Kütüphanede yüzlerce kitap var, nereden başlayacaklarını bilmiyorlar", "Kütüphaneci Nermin Hanım kitapların konuya göre dizildiğini anlatıyor", "Işık konulu rafı buluyorlar", "Bir kitabın arasından ince bir cam mercek çıkıyor", "Kerem sabretmenin işe yaradığını kabul ediyor"]),
        ("Son parça", ["Son ipucunda sadece saat üç yazıyor", "Okulun duvar saatine bakıyorlar, saat hep üçte durmuş", "Saatin arkasında küçük bir düğme buluyorlar", "Düğmeyi takmadan önce saati de onarmaya karar veriyorlar", "Saat yeniden çalışınca koridorda tik tak sesi duyuluyor"]),
        ("Pırıl uyanıyor", ["Teli, merceği ve düğmeyi çizime göre takıyorlar", "İlk denemede ışık yanmıyor, telin ucu gevşek", "Teli sıkıyorlar ve Pırıl sarı bir ışıkla uyanıyor", "Pırıl duvara robotu yapan eski öğrencilerin fotoğrafını yansıtıyor", "Defne ile Kerem kutuya kendi notlarını koyup gelecekteki öğrencilere bırakıyor"]),
    ],
    "oyku-ruzgar": [
        ("Kayıp uçurtma", ["Mira deniz kıyısındaki kasabada kendi yaptığı turuncu uçurtmayı uçuruyor", "Birden rüzgar yön değiştiriyor ve ip kopuyor", "Uçurtma tepenin arkasında kayboluyor", "Dedesi rüzgarı tanıyan uçurtmayı bulur diyor", "Mira defterine rüzgarın yönünü çiziyor"]),
        ("Rüzgarın izleri", ["Mira arkadaşı Can ile bayrakların ne yöne dalgalandığına bakıyor", "Balıkçı sabah rüzgarın denizden estiğini söylüyor", "Çimenlerin eğildiği yönü haritaya ok olarak ekliyorlar", "Oklar eski değirmeni gösteriyor", "Yol uzun, yanlarına su ve elma alıyorlar"]),
        ("Eski değirmen", ["Değirmenin kanatları gıcırdayarak dönüyor", "Can yüksek yere tırmanmak istiyor, Mira güvenli olmadığını söylüyor", "Değirmenci Sevim Teyze onlara merdiveni gösteriyor", "Yukarıdan bakınca turuncu bir nokta görüyorlar", "Uçurtma bir ceviz ağacının dalında asılı"]),
        ("Rüzgar haritası", ["Uzun bir değnekle Sevim Teyze uçurtmayı dikkatle indiriyor", "Uçurtmanın bir çıtası kırılmış, birlikte onarıyorlar", "Mira haritayı kasaba meydanına asıyor", "Çocuklar her gün haritaya yeni bir ok ekliyor", "Pazar günü gökyüzü rengarenk uçurtmalarla doluyor"]),
    ],
    "ingilizce": [
        ("My day", ["I wake up at seven", "I eat breakfast with my family", "I walk to school with my friend", "I do my homework after school", "I read a book before bed"]),
        ("My computer", ["The keyboard has many keys", "I click with the mouse", "I save my work in a folder", "The screen is bright", "I take a short break and rest my eyes"]),
        ("Animals and nature", ["The cat sleeps in the sun", "A fish swims in the water", "Birds build nests in trees", "The fox runs very quickly", "Leaves fall in autumn"]),
        ("My friends", ["We play fair and take turns", "I share my snack", "We build a small robot", "I say sorry when I am wrong", "We help our new classmate"]),
    ],
}
