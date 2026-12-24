"""Oyun atölyesinin hazır oyunları (docs/MIMARI.md 6.27). build.py -> oyunlar.json.

Herkese açık depodadır: konu sınavı (Kahoot) sorusu ya da öğretmen notundan alınmış soru buraya yazılmaz.
Her paket: kod, başlık, dersler (ders kodları; "genel" her derste görünür), ilgili oturumlar, tür ve içerik.
Biçim js/oyun-motor.js ve SQL 38 oyun_icerik ile aynıdır; denetle() derlemede aynı kuralları uygular."""
import dd_kur


def cift(*l):
    return "cift", {"maddeler": [{"a": a, "b": b} for a, b in l]}


def soru(*l):
    """(soru, doğru, yanlış, …); doğru şıkkın yeri derlemede sabit kalır, oyunda karışır."""
    return "soru", {"maddeler": [{"s": s, "c": list(c), "d": 0} for s, *c in l]}


def grup(**g):
    adlar = [k.replace("_", " ") for k in g]
    en = max(len(v) for v in g.values())
    m = [{"m": v[n], "g": i} for n in range(en) for i, v in enumerate(g.values()) if n < len(v)]
    return "grup", {"gruplar": adlar, "maddeler": m}


def sira(*l):
    return "sira", {"maddeler": [{"m": x} for x in l]}


PAKETLER = [
    # ---------------------------------------------------------------- bilgisayar
    ("bilgisayar-parcalari", "Bilgisayarın parçaları", ["robotik", "dijital"], ["robotik-1", "dijital-1", "dijital-2"], cift(
        ("Klavye", "Harf ve sayı yazmamızı sağlar"),
        ("Fare", "Ekrandaki oku hareket ettirir"),
        ("Ekran", "Yazı ve resimleri bize gösterir"),
        ("Kasa", "İşlemci, bellek ve disk bunun içindedir"),
        ("Hoparlör", "Bilgisayardaki sesi duymamızı sağlar"),
        ("Mikrofon", "Sesimizi bilgisayara aktarır"),
        ("Yazıcı", "Ekrandaki sayfayı kâğıda basar"),
        ("Kamera", "Görüntümüzü bilgisayara aktarır"),
        ("Kulaklık", "Sesi yalnız bizim duymamızı sağlar"),
        ("USB bellek", "Dosyaları cebimizde taşımamızı sağlar"),
    )),
    ("donanim-yazilim", "Donanım mı, yazılım mı?", ["robotik", "dijital"], ["robotik-1", "dijital-2"], grup(
        Donanım=["Klavye", "Fare", "Ekran", "Yazıcı", "Hoparlör", "Kasa"],
        Yazılım=["Paint", "Scratch", "Windows", "Tarayıcı programı", "Hesap makinesi uygulaması", "Bilgisayar oyunu"],
    )),
    ("giris-cikis", "Giriş birimi mi, çıkış birimi mi?", ["robotik", "dijital"], ["robotik-1", "robotik-2"], grup(
        Giriş_birimi=["Klavye", "Fare", "Mikrofon", "Kamera", "Tarayıcı (kâğıt tarayan cihaz)"],
        Çıkış_birimi=["Ekran", "Hoparlör", "Yazıcı", "Kulaklık", "Projeksiyon"],
    )),
    ("bilgisayari-kapat", "Bilgisayarı doğru kapatma", ["robotik", "dijital"], ["robotik-1"], sira(
        "Çalışmanı kaydet", "Açık programları kapat", "Başlat menüsünü aç", "Güç simgesine tıkla", "Kapat seçeneğine tıkla", "Ekran kararana kadar bekle",
    )),
    ("yeni-klasor", "Masaüstünde yeni klasör açma", ["robotik", "dijital"], ["robotik-2", "dijital-3"], sira(
        "Masaüstünde boş bir yere sağ tıkla", "Açılan menüde Yeni seçeneğinin üstüne gel", "Klasör seçeneğine tıkla", "Klasörün adını yaz", "Enter tuşuna bas",
    )),
    ("kisayol-tuslari", "Kısayol tuşları", ["robotik", "dijital"], ["robotik-3"], cift(
        ("Ctrl + C", "Kopyalar"),
        ("Ctrl + V", "Yapıştırır"),
        ("Ctrl + X", "Keser"),
        ("Ctrl + Z", "Son yaptığını geri alır"),
        ("Ctrl + S", "Kaydeder"),
        ("Ctrl + A", "Hepsini seçer"),
        ("Ctrl + P", "Yazdırma penceresini açar"),
        ("Alt + Tab", "Açık pencereler arasında geçiş yapar"),
    )),
    # ---------------------------------------------------------------- Scratch
    ("scratch-sozlugu", "Scratch sözlüğü", ["robotik"], ["robotik-6", "robotik-7"], cift(
        ("Kukla", "Sahnede hareket ettirdiğimiz karakter"),
        ("Dekor", "Sahnenin arka plan resmi"),
        ("Sahne", "Oyunun oynandığı alan"),
        ("Kılık", "Kuklanın farklı görünüşlerinden her biri"),
        ("Blok", "Kod yazmak için üst üste taktığımız parça"),
        ("Değişken", "Puan ve can gibi değişen bilgiyi saklar"),
        ("Döngü", "Aynı blokları tekrar tekrar çalıştırır"),
        ("Koşul", "Bir şey doğruysa içindeki blokları çalıştırır"),
        ("İkiz", "Kuklanın oyun sırasında çıkan kopyası"),
        ("Yeşil bayrak", "Projeyi başlatan düğme"),
    )),
    ("scratch-bloklari", "Bu blok hangi bölümde?", ["robotik"], ["robotik-6", "robotik-7", "robotik-8"], grup(
        Hareket=["10 adım git", "kenara geldiyse sektir", "x: 0 y: 0 konumuna git"],
        Görünüm=["Merhaba! diye 2 saniye konuş", "sonraki kılık", "gizle"],
        Olaylar=["yeşil bayrak tıklandığında", "bu kukla tıklandığında", "haberini sal"],
        Kontrol=["sürekli tekrarla", "1 saniye bekle", "eğer … ise"],
    )),
    # ---------------------------------------------------------------- Tinkercad ve elektronik
    ("tinkercad-araclari", "Tinkercad araçları", ["robotik", "tasarim"], ["robotik-19", "robotik-20", "robotik-22", "robotik-23"], cift(
        ("Katı", "Şekli dolu bir parça yapar"),
        ("Delik", "Başka bir şeklin içini oymaya yarar"),
        ("Gruplandır", "Seçili şekilleri tek parça yapar"),
        ("Grubu çöz", "Tek parçayı yeniden ayırır"),
        ("Hizala", "Şekilleri aynı çizgiye ya da ortaya getirir"),
        ("Aynala", "Şekli ayna görüntüsü gibi ters çevirir"),
        ("Çalışma düzlemi", "Şekilleri üstüne koyduğumuz mavi alan"),
        ("Çoğalt", "Seçili şeklin kopyasını yapar"),
    )),
    ("elektronik-parcalar", "Elektronik parçaları tanıyalım", ["robotik"], ["robotik-25", "robotik-26", "robotik-28", "robotik-29", "robotik-30", "robotik-31"], cift(
        ("LED", "Akım geçince ışık verir"),
        ("Direnç", "Akımı azaltır, parçaları korur"),
        ("Pil", "Devreye elektrik verir"),
        ("Breadboard", "Lehim yapmadan devre kurduğumuz delikli tahta"),
        ("Buton", "Basınca devreye haber verir"),
        ("Buzzer", "Bip diye ses çıkarır"),
        ("Hareket sensörü", "Önünden biri geçince fark eder"),
        ("Mesafe sensörü", "Bir cismin ne kadar uzakta olduğunu ölçer"),
        ("Servo motor", "İstediğimiz açıya kadar döner"),
        ("Arduino", "Yazdığımız kodu çalıştıran küçük kart"),
    )),
    # ---------------------------------------------------------------- Dijital Dünya
    ("internet-sozlugu", "İnternet ve dosya sözlüğü", ["dijital", "robotik"], ["dijital-3", "dijital-4", "robotik-4"], cift(
        ("Tarayıcı", "İnternet sitelerini açan program"),
        ("Arama motoru", "Yazdığımız kelimeyle ilgili siteleri bulur"),
        ("Bağlantı", "Tıklayınca başka bir sayfa açar"),
        ("İndirme", "İnternetteki dosyayı bilgisayara alma"),
        ("Yükleme", "Bilgisayardaki dosyayı internete gönderme"),
        ("Klasör", "Dosyaları düzenli saklamaya yarar"),
        ("Dosya", "Yazı, resim ya da ses gibi kaydettiğimiz çalışma"),
        ("Şifre", "Hesabımızı koruyan gizli anahtar"),
        ("Modem", "Evimizi internete bağlayan cihaz"),
    )),
    ("guvenli-internet", "Güvenli mi, riskli mi?", ["dijital", "robotik"], ["dijital-6", "dijital-10", "robotik-4"], grup(
        Güvenli=["Şifreni yalnız ailenle paylaşmak", "Tuhaf bir mesajı büyüğüne göstermek", "Dosyayı bildiğin siteden indirmek", "Kendi adın yerine takma ad kullanmak", "İşin bitince hesaptan çıkmak"],
        Riskli=["Şifreni arkadaşına söylemek", "\"Ödül kazandın\" yazısına tıklamak", "Ev adresini oyunda yazmak", "Tanımadığın biriyle buluşmak", "Tanımadığın kişiden gelen dosyayı açmak"],
    )),
    ("guclu-sifre", "Güçlü şifre", ["dijital"], ["dijital-5"], soru(
        ("Hangisi en güçlü şifredir?", "Mavi7!Bulut_Kedi", "123456", "sifre", "ayse2016"),
        ("Şifremizi kimlerle paylaşabiliriz?", "Yalnız ailemizle", "En yakın arkadaşımızla", "Oyundaki takım arkadaşımızla", "İsteyen herkesle"),
        ("Güçlü bir şifrede neler bir arada olur?", "Harf, sayı ve işaret", "Yalnız sayılar", "Yalnız adımız", "Yalnız doğum yılımız"),
        ("Her hesapta aynı şifreyi kullanmak neden doğru değildir?", "Biri öğrenirse bütün hesaplara girebilir", "Klavye yorulur", "İnternet yavaşlar", "Ekran küçülür"),
        ("Okul bilgisayarında işin bitince ne yaparsın?", "Hesabımdan çıkış yaparım", "Sayfayı açık bırakırım", "Şifremi kâğıda yazıp bırakırım", "Yalnız ekranı kapatırım"),
        ("Şifreni başkası öğrendiyse ilk iş ne yaparsın?", "Büyüğüme söyler, şifreyi değiştiririm", "Hiçbir şey yapmam", "Bilgisayarı kapatırım", "Yeni bir oyun açarım"),
    )),
    ("yapay-zeka-sozlugu", "Yapay zekâ sözlüğü", ["dijital"], ["dijital-11", "dijital-15", "dijital-16"], cift(
        ("Yapay zekâ", "Örneklerden öğrenip tahmin yapan bilgisayar programı"),
        ("Veri", "Makinenin öğrenmek için baktığı örnekler"),
        ("Tahmin", "Makinenin öğrendiklerine göre verdiği cevap"),
        ("Hata", "Makinenin yanılıp yanlış cevap vermesi"),
        ("Komut", "Yapay zekâya ne istediğimizi anlattığımız yazı"),
        ("Kaynak", "Bilginin doğru olup olmadığına baktığımız yer"),
        ("Öneri", "İzlediklerimize göre bize sunulan yeni video ya da şarkı"),
    )),
    # ---------------------------------------------------------------- Tasarım
    ("tasarim-adimlari", "Tasarımcının adımları", ["tasarim"], ["tasarim-4", "tasarim-5", "tasarim-11", "tasarim-16", "tasarim-19"], sira(
        "Empati kur: Kullanıcıyı dinle", "Problemi tek cümleyle yaz", "Problem için çok sayıda fikir üret", "En iyi fikri seç", "Seçtiğin fikrin prototipini yap", "Prototipi kullanıcıya denet", "Aldığın geri bildirimle geliştir",
    )),
    ("tasarim-sozlugu", "Tasarım sözlüğü", ["tasarim"], ["tasarim-1", "tasarim-4", "tasarim-5", "tasarim-9", "tasarim-11", "tasarim-17", "tasarim-19"], cift(
        ("Empati", "Kendini başkasının yerine koymak"),
        ("Kullanıcı", "Tasarladığımız şeyi kullanacak kişi"),
        ("Beyin fırtınası", "Eleştirmeden çok sayıda fikir söylemek"),
        ("Eskiz", "Fikri hızlıca anlatan basit çizim"),
        ("Prototip", "Denemek için yapılan ilk örnek"),
        ("Test", "Ürünü kullanıcıya denetip izlemek"),
        ("Geri bildirim", "Deneyen kişinin bize söylediği düşünceler"),
        ("İterasyon", "Deneyip düzelterek yeniden yapmak"),
    )),
    ("iyi-tasarim", "Kullanışlılık, ergonomi, estetik", ["tasarim"], ["tasarim-2"], grup(
        Kolay_kullanım=["Bakınca nasıl açılacağı belli olan kutu", "Simgeleri kolay anlaşılan kumanda", "Tek düğmeyle çalışan lamba"],
        Vücuda_uygunluk=["Avuca oturan makas sapı", "Omzu acıtmayan geniş çanta askısı", "Boya göre ayarlanan sandalye"],
        Göze_hoş_gelme=["Renkleri uyumlu defter kapağı", "Desenli, şık bir vazo", "Zarif biçimli masa lambası"],
    )),
    ("sikayet-problem", "Şikâyet mi, problem tanımı mı?", ["tasarim"], ["tasarim-3", "tasarim-26"], grup(
        Şikâyet=["Bu sıra çok kötü!", "Koridor berbat!", "Çantamdan bıktım!", "Kantini hiç sevmiyorum!"],
        Problem_tanımı=["Küçük sınıflar yüksek askıya uzanamıyor, montları yere düşüyor", "Sıra gözü dar olduğu için resim defterleri buruşuyor", "Kantinde tek sıra olduğu için teneffüs bitmeden sıra gelmiyor", "Koridorda ışık az olduğu için panodaki yazılar okunmuyor"],
    )),
    ("scamper-uc-harf", "SCAMPER: S mi, C mi, A mı?", ["tasarim"], ["tasarim-6"], grup(
        Yer_değiştir=["Plastik pipet yerine kâğıt pipet", "Tahta cetvel yerine bükülen silikon cetvel", "Metal kaşık yerine bambu kaşık"],
        Birleştir=["Çanta ile tekerlek: çekçekli çanta", "Saat ile telefon: akıllı saat", "Koltuk ile yatak: çekyat"],
        Uyarla=["Kuş kanadına bakıp uçak kanadı yapmak", "Ördeğin ayağına bakıp yüzme paleti yapmak", "Balığın biçimine bakıp hızlı tekne yapmak"],
    )),
    ("cozum-yonleri", "Çözüm hangi yönden geliyor?", ["tasarim"], ["tasarim-7"], grup(
        Nesneyi_değiştir=["Silgiye ip bağlamak", "Suluğa damlatmayan kapak takmak", "Kalemi köşeli yapmak"],
        Yeri_düzenle=["Ayakkabılar için kapıya raf koymak", "Çöp kutusunu sıraların yanına taşımak", "Kitapları boylarına göre dizmek"],
        Alışkanlık_edin=["Çantayı akşamdan hazırlamak", "Ders bitince sırayı toplamak", "Suluğun kapağını her içişten sonra kapatmak"],
    )),
    ("karar-matrisi", "Karar matrisi nasıl yapılır?", ["tasarim"], ["tasarim-8", "tasarim-28"], sira(
        "Seçilecek fikirleri alt alta yaz", "Ölçütleri tablonun üstüne yaz", "Her fikre her ölçüt için puan ver", "Her satırın puanlarını topla", "En yüksek toplamı bul", "Seçtiğin fikri ve nedenini arkadaşlarına anlat",
    )),
    ("super-kanca", "Süper Kanca'yı kur", ["tasarim"], ["tasarim-10"], sira(
        "Sorunu tek cümleyle yaz", "Üç kanca fikri çiz", "En uygun fikri daire içine al", "Tinkercad'de kolu, altı ve ucu getir", "Üç parçayı birbirine değdir", "Hepsini seçip Group'a bas", "Kendi iyileştirmeni ekle", "Kancanı arkadaşına anlat",
    )),
    ("karton-sozlugu", "Karton işinin sözlüğü", ["tasarim"], ["tasarim-12"], cift(
        ("Karton", "İnce ve kolay katlanan levha"),
        ("Mukavva", "Kalın, sert ve yük taşıyan levha"),
        ("Açınım", "Kutunun açılıp yere serilmiş düz planı"),
        ("Katlama çizgisi", "Levhanın nereden büküleceğini gösterir"),
        ("Kulakçık", "Yapıştırmak için bırakılan küçük kanat"),
        ("Bölme", "Kutunun içini ayrı gözlere ayırır"),
        ("Taban", "Kutunun yere oturan alt yüzü"),
    )),
    ("moduler-mi", "Modüler mi, tek parça mı?", ["tasarim"], ["tasarim-13"], grup(
        Modüler=["Parça eklenen oyuncak tren yolu", "Göz eklenen kitaplık", "Yapboz", "Yan yana dizilen yer karoları", "Köşe parçası eklenen koltuk takımı"],
        Tek_parça=["Cam bardak", "Porselen tabak", "Plastik top", "Seramik vazo", "Demir kaşık"],
    )),
    ("azalt-kullan-donustur", "Azalt, yeniden kullan, geri dönüştür", ["tasarim"], ["tasarim-14", "tasarim-22"], grup(
        Azalt=["Alışverişe bez çanta götürmek", "Yalnız gereken sayfayı yazdırmak", "Pipetsiz içmek"],
        Yeniden_kullan=["Kavanozu düğme kutusu yapmak", "Eski tişörtten toz bezi yapmak", "Küçülen montu kardeşine vermek"],
        Geri_dönüştür=["Gazeteyi mavi kâğıt kutusuna atmak", "Cam şişeyi cam kumbarasına atmak", "Boş teneke kutuyu metal kutusuna atmak"],
    )),
    ("uc-cumlede-anlat", "Sorun mu, çözüm mü, neden iyi mi?", ["tasarim"], ["tasarim-15", "tasarim-33"], grup(
        Sorun=["Kulaklık kabloları çantada dolaşıyor", "Kitaplar rafta devriliyor", "Suluk sıranın üstünde yer kaplıyor"],
        Çözüm=["Kabloyu saran küçük bir makara", "Pencereli bir kitap desteği", "Sıranın yanına takılan bir yuva"],
        Neden_iyi=["Kablo bir saniyede açılır, düğüm olmaz", "Kitaplar dik durur ve az malzeme harcanır", "Sıranın üstü boşalır, su klavyeden uzak kalır"],
    )),
    ("hata-doktoru", "Hata doktoru", ["tasarim"], ["tasarim-18"], cift(
        ("Parça havada duruyor", "Zemine ya da altındaki parçaya indir"),
        ("İki parça arasında boşluk var", "Birbirine değene kadar yaklaştır"),
        ("Bir bacak kısa, model sallanıyor", "Bacakları aynı boya getir"),
        ("Hareket ettirince parçalar dağılıyor", "Hepsini seçip Group yap"),
        ("Delik yanlış yere açılmış", "Grubu çöz, deliği doğru yere taşı"),
        ("Kule hemen devriliyor", "Tabanı genişlet"),
        ("Yanlış şekli sildin", "Ctrl + Z ile geri al"),
    )),
    ("ikinci-nesil", "v1'den v2'ye", ["tasarim"], ["tasarim-20", "tasarim-32"], sira(
        "İlk sürümü kullanıcıya denet", "Kullanıcının notlarını topla", "Önce çözülecek sorunu seç", "İlk sürümün kopyasını yap", "Kopyada o sorunu çözen değişikliği yap", "Yeni sürümü baştan test et", "Önceki ve sonraki hâlini yan yana göster",
    )),
    ("engeli-kaldir", "Engeli kaldıran çözüm", ["tasarim"], ["tasarim-21"], cift(
        ("Girişte basamaklar var", "Yanına az eğimli bir rampa yapmak"),
        ("Asansör düğmelerini göremeyen var", "Düğmelere kabartma yazı ve sesli bildirim eklemek"),
        ("Videonun sesini duyamayan var", "Altyazı koymak"),
        ("Musluk çok yüksekte", "Alçak bir musluk daha takmak"),
        ("Kapı ağır, eli dolu olan açamıyor", "Kendiliğinden açılan kapı koymak"),
        ("Tabela yazısı çok küçük", "Yazıyı büyütüp zeminle zıt renk yapmak"),
        ("Tekerlekli sandalye masanın altına girmiyor", "Masanın altını boş ve yeterince yüksek yapmak"),
    )),
    ("cocuk-dostu-sokak", "Çocuk dostu mu?", ["tasarim"], ["tasarim-23"], grup(
        Çocuk_dostu=["Okulun önünde yavaşlayan arabalar", "Geniş ve boş kaldırım", "Evlere yakın oyun alanı", "Gölge veren ağaçlar", "Çocuklara fikrini soran belediye"],
        Değiştirilmeli=["Kaldırıma park etmiş araba", "Işıksız ve karanlık yol", "Yaya geçidi olmayan geniş cadde", "Kırık salıncaklı park", "Çöp dolu oyun alanı"],
    )),
    ("hayal-ihtiyac", "Hayalin arkasındaki ihtiyaç", ["tasarim"], ["tasarim-24"], cift(
        ("Tavanı gökyüzü olan sınıf", "Daha çok gün ışığı"),
        ("Kendi kendine yürüyen masalar", "Grup çalışmasına hızlı geçmek"),
        ("Sihirli sessizlik balonu", "Rahatça odaklanacak sessiz bir yer"),
        ("Bulut gibi yumuşak köşe", "Rahatça kitap okuyacak yer"),
        ("İçinde orman olan okul", "Doğaya yakın olmak"),
        ("Çanta taşıyan robot", "Sırtımızdaki yükü azaltmak"),
        ("Her şeyi icat eden oda", "Birlikte üretecek bir proje masası"),
    )),
    ("mahallem-icin-fikir", "Mahallem için fikir", ["tasarim"], ["tasarim-25"], cift(
        ("Göl kıyısında yerde çöp var", "Kıyıya kapaklı ve görünür çöp kutuları"),
        ("Durakta bekleyen ıslanıyor", "Çatılı ve banklı durak"),
        ("Sokak kedileri susuz kalıyor", "Kolay temizlenen su kabı"),
        ("Parkta akşam karanlık oluyor", "Güneş enerjili lamba"),
        ("Bisikleti bağlayacak yer yok", "Okul kapısına bisiklet demiri"),
        ("Yeni gelen yolunu bulamıyor", "Büyük yazılı yön tabelası"),
        ("Parkta oturacak gölge yok", "Ağaç altına bank"),
    )),
    ("buyuk-proje-yolu", "Büyük projenin yolu", ["tasarim"], ["tasarim-26", "tasarim-29", "tasarim-34"], sira(
        "Sorunu seç ve tanımla", "Kullanıcıyla görüş, ölçü al", "Fikirleri çiz ve birini seç", "Gövdeyi ve iskeleti kur", "Ayrıntıları ekle", "Prototipi test et", "Test sonucuna göre ikinci sürümü yap", "Poster ve konuşma hazırla", "Tasarım fuarında sun",
    )),
    ("iyi-soru", "Açık uçlu mu, evet-hayır mı?", ["tasarim"], ["tasarim-27"], grup(
        Açık_uçlu=["Okula gelirken en çok nerede zorlanıyorsun?", "Çantanı nasıl yerleştiriyorsun?", "Teneffüste en çok ne yapıyorsun, neden?", "Kalemin kaybolunca ne yapıyorsun?", "Sıranda çalışırken ne seni rahatsız ediyor?"],
        Evet_hayır=["Çantan ağır mı?", "Mavi rengi sever misin?", "Yeni bir kalemlik ister misin?", "Sıran rahat mı?", "Bu fikri beğendin mi?"],
    )),
    ("prototip-sozlugu", "Prototip yapımı sözlüğü", ["tasarim"], ["tasarim-28", "tasarim-29", "tasarim-30"], cift(
        ("3B taslak", "Yalnız büyüklüğü ve yeri gösteren kaba model"),
        ("Gövde", "Ürünün ana parçası"),
        ("İskelet", "Parçaları bir arada tutan taşıyıcı kısım"),
        ("Pay", "Eşya rahat girsin diye bırakılan boşluk"),
        ("Hole", "Tinkercad'de içini oymak için kullanılan şekil"),
        ("Kelepçe", "Ürünü bir kenara sıkıca tutturan parça"),
        ("İşlev", "Bir parçanın yaptığı iş"),
        ("Radius", "Kutunun köşelerini yuvarlatan ayar"),
    )),
    ("test-plani", "Test planı", ["tasarim"], ["tasarim-16", "tasarim-31"], sira(
        "Neyi deneyeceğini yaz", "Geçti demek için ölçütü belirle", "Kullanıcıya bir görev ver", "Karışmadan izle ve not al", "Sonucu tabloya işle", "Kalan her madde için ne yapacağına karar ver",
    )),
    ("fuara-hazirlik", "Fuara hazırlık sözlüğü", ["tasarim"], ["tasarim-33", "tasarim-34"], cift(
        ("Poster", "Uzaktan okunan büyük başlıklı tanıtım sayfası"),
        ("Prova", "Sunumdan önce yüksek sesle yapılan deneme"),
        ("Görsel kanıt", "Söylediğimizi gösteren doğru açıdan resim"),
        ("Stant", "Ziyaretçilere ürünümüzü tanıttığımız masa"),
        ("Patlatılmış görünüm", "Parçaları ayrık ama sırasıyla gösteren resim"),
        ("Portfolyo", "İlk fikirden son ürüne bütün yolculuğun dosyası"),
        ("Yansıtma", "Ne öğrendiğini düşünüp yazmak"),
    )),
    # ---------------------------------------------------------------- Algoritma (bütün dersler)
    ("sandvic-algoritmasi", "Sandviç algoritması", ["genel"], ["robotik-5"], sira(
        "Ellerini yıka", "Bir dilim ekmeği tabağa koy", "Ekmeğin üstüne peynir koy", "Peynirin üstüne domates koy", "Domatesin üstünü ikinci ekmekle kapat", "Hazır sandviçi ye",
    )),
    ("tohumdan-fidana", "Tohumdan fidana", ["genel"], ["robotik-5"], sira(
        "Boş saksıya toprak doldur", "Toprakta küçük bir çukur aç", "Tohumu çukura bırak", "Çukuru toprakla kapat", "Tohumu ektiğin toprağı sula", "İlk filizin çıkmasını bekle", "Büyüyen fidanı bahçeye dik",
    )),
    ("algoritma-bilgisi", "Algoritmayı ne kadar biliyorsun?", ["genel"], ["robotik-5"], soru(
        ("Algoritma nedir?", "Bir işi adım adım anlatan yol", "Bir bilgisayar markası", "Bir klavye tuşu", "Bir oyun karakteri"),
        ("Adımların yeri değişirse ne olabilir?", "Sonuç yanlış çıkabilir", "Bilgisayar hızlanır", "Hiçbir zaman bir şey değişmez", "Adımlar kendiliğinden düzelir"),
        ("Hangisi bir algoritmaya örnektir?", "Yemek tarifi", "Mavi renk", "Bir bardak su", "Kedinin adı"),
        ("Diş fırçalarken macunu ne zaman süreriz?", "Fırçalamaya başlamadan önce", "Ağzımızı duruladıktan sonra", "Fırçayı yerine koyunca", "Fırçalama bitince"),
        ("Aynı adımı birçok kez yapmaya ne denir?", "Tekrar (döngü)", "Silme", "Kopya", "Yazdırma"),
        ("\"Yağmur yağıyorsa şemsiye al\" cümlesi neyi gösterir?", "Koşulu", "Tekrarı", "Sesi", "Rengi"),
    )),
    # ---------------------------------------------------------------- Dijital Dünya 12-14 (diğerleri dd_kur.oyun_paketleri)
    ("yz-ile-uretmek", "Yapay zekâ ile resim ve hikâye", ["dijital"], ["dijital-12", "dijital-13", "dijital-14"], cift(
        ("Öneri sistemi", "Beğendiklerine bakıp sana yeni video önerir"),
        ("Komut", "Yapay zekâya ne istediğini anlatan yazı"),
        ("Ayrıntı", "Resmin aklındakine benzemesini sağlar"),
        ("Taslak", "Üzerinde değişiklik yapacağın ilk hâl"),
        ("Yazar", "Hikâyeye son kararı veren kişi"),
        ("Etiket", "Resmin neyle yapıldığını dürüstçe söyler"),
    )),
]
PAKETLER += dd_kur.oyun_paketleri()


def denetle():
    kodlar = set()
    for kod, baslik, dersler, oturumlar, (tur, ic) in PAKETLER:
        def ol(b, m):
            assert b, f"oyun_data {kod}: {m}"
        ol(kod not in kodlar, "kod iki kez"); kodlar.add(kod)
        m = ic["maddeler"]
        ol(2 <= len(baslik) <= 80 and 3 <= len(m) <= 40, "başlık ya da madde sayısı")
        if tur == "cift":
            ol(len({x["a"] for x in m}) == len({x["b"] for x in m}) == len(m), "tekrar eden madde")
            ol(all(len(x["a"]) <= 80 and len(x["b"]) <= 160 for x in m), "uzun metin")
        elif tur == "soru":
            ol(all(2 <= len(x["c"]) <= 4 and len(set(x["c"])) == len(x["c"]) and len(x["s"]) <= 200 and max(map(len, x["c"])) <= 100 for x in m), "şıklar")
        elif tur == "grup":
            ol(2 <= len(ic["gruplar"]) <= 5 and len({x["m"] for x in m}) == len(m) and all(len(x["m"]) <= 80 for x in m), "gruplar")
        else:
            ol(len({x["m"] for x in m}) == len(m) and all(len(x["m"]) <= 120 for x in m), "adımlar")


def oyunlar():
    denetle()
    return [{"kod": k, "baslik": b, "dersler": d, "oturumlar": o, "tur": t, "icerik": ic} for k, b, d, o, (t, ic) in PAKETLER]
