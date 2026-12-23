"""Oyun atölyesinin hazır oyunları (docs/MIMARI.md 6.27). build.py -> oyunlar.json.

Herkese açık depodadır: konu sınavı (Kahoot) sorusu ya da öğretmen notundan alınmış soru buraya yazılmaz.
Her paket: kod, başlık, dersler (ders kodları; "genel" her derste görünür), ilgili oturumlar, tür ve içerik.
Biçim js/oyun-motor.js ve SQL 38 oyun_icerik ile aynıdır; denetle() derlemede aynı kuralları uygular."""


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
]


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
