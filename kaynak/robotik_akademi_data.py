# -*- coding: utf-8 -*-
"""Yeni müfredat taslağı · Akademi çatısı ve 1. Seviye sarmal eki. YALNIZCA ÖĞRETMENLER.

- S1_EK (_EK): robotik_yeni_data.YENI_WEEKS haftalarına eklenen sarmal bağ, destek, zenginleştirme, kanıt alanları.
- SEVIYELER, SARMAL, MAARIF…: robotik-yeni.html (akademi ana sayfası) içeriği.
Resmî kodlar yalnız MEB programlarında görülen kodlardır; uydurma kod eklenmez."""

import robotik_yeni_data as _s1
import robotik_s2_data as _s2
import robotik_s3_data as _s3

# no: (kod, nereden geliyor, neye hazırlıyor, destek, zenginleştirme, kanıt, güvenlik, evde)
_EK = {
1: ("RK1.1.1 · RK1.1.2", "Algoritma ve İşlem atölyesi (varsa) ve günlük bilgisayar kullanımı", "2. Seviye 1. hafta: mBot2 parçalarını giriş–işlem–çıkış diye ayırma",
    "Resimli parça kartlarıyla eşleştirme.", "Tabletin ve akıllı saatin giriş–çıkışlarını bulur.", "10 parçayı giriş ya da çıkış diye doğru ayırır.", "Kablo ve priz öğretmene aittir; sıvı masaya konmaz.", "Evde bir aletin girişini ve çıkışını bul."),
2: ("RK1.1.2 · RK1.2.2", "1. hafta klasör açma", "2. Seviye 8. hafta: .ino dosyaları ve sürüm düzeni",
    "Kısayol kartı masada kalır.", "Dosyalarına tarih ve sürüm ekleyen bir düzen kurar.", "Üç dosyayı doğru klasöre taşır ve geri bulur.", "Parola kimseyle paylaşılmaz; indirilen dosya öğretmenin verdiği yerden alınır.", "Güçlü bir parola kuralını ailene anlat (parolanı söyleme)."),
3: ("RK1.1.3 · RK1.1.4", "Algoritma ve İşlem: ızgara, yön ve hata ayıklama oyunları", "2. Seviye 4. hafta akış şeması; 3. Seviye 9. hafta görev stratejisi",
    "4×4 ızgara ve ok kartlarıyla başlar.", "İki farklı en kısa yolu bulup karşılaştırır.", "Bir günlük işi en az bir kararla akış şemasına döker.", "Yer oyunlarında gözü kapalı öğrenciye eşlik edilir.", "Sabah hazırlığını akış şeması yap."),
4: ("RK1.2.1 · RK1.2.2", "3. hafta ızgarada yön bulma", "2. Seviye 3. hafta ölçülü hareket; 3. Seviye 11. hafta konum hesabı",
    "Koordinat kartıyla yalnız dört nokta.", "Kuklayı dört köşede sırayla gezdirir.", "Verilen iki koordinata kuklayı götürür.", "Çevrim içi hesapta gerçek soyadı kullanılmaz.", "Kareli kâğıtta bir hazine haritası çiz."),
5: ("RK1.2.2 · RK1.1.3", "4. hafta koordinat", "2. Seviye 13. hafta: aynı anda iki iş",
    "Tek katman ve tek ağaçla çalışır.", "Dördüncü derinlik katmanı ekler.", "Yakın nesne uzaktakinden hızlı akar ve nedenini söyler.", "Uzun ekran süresinde 20 dakikada bir uzağa bakılır.", "Yolculukta yakın ve uzak nesnelerin hızını gözle."),
6: ("RK1.1.3 · RK1.1.4", "3. hafta en kısa yol, 4. hafta koordinat", "2. Seviye 5. hafta zemin ve eşik; 23. hafta kumanda",
    "Tek seviye, geniş yollu labirent.", "Hareketli engel ekler.", "Kukla duvardan geçmez, hedefe ulaşınca seviye değişir.", "Oyunda şiddet içeren görsel kullanılmaz.", "Evinin planını labirent gibi çiz."),
7: ("RK1.1.3 · RK1.2.2", "6. hafta koşul", "2. Seviye 2. hafta mod, 17. hafta servo, 24. hafta durum makinesi",
    "Durum bayrağı hazır gelir, yalnız açı ayarlanır.", "İki atış modu ekler.", "Atış bitmeden ikinci atış başlamaz.", "Kulaklık sesi düşük tutulur.", "Işık anahtarı neden bir durum bayrağıdır, açıkla."),
8: ("RK1.1.3 · RK1.1.4", "7. hafta değişken", "2. Seviye 10. hafta fonksiyon; 6. hafta orantılı hız",
    "Üç özel bloktan biri hazır gelir.", "Zorluk artışını kendi formülüyle yapar.", "En az iki özel blok ve bunların görevini anlatma.", "Arkadaş projesi izinsiz kopyalanmaz, kaynak yazılır.", "Bir yemek tarifini alt görevlere böl."),
9: ("RK1.1.3 · RK1.1.4", "8. hafta özel blok", "2. Seviye 10 ve 14. haftalar: parametreli mesafe fonksiyonu",
    "Toz sayısı sabit başlar.", "Tozları birbirine değmeden yerleştirir.", "Aynı blok iki farklı sayıyla çalışır.", "Mola ve oturma düzeni hatırlatılır.", "Robot süpürge evi nasıl geziyor, tahmin et ve çiz."),
10: ("RK1.1.4", "9. hafta tek kişilik oyun", "3. Seviye 4. hafta sürüm düzeni",
    "Hazır ikinci oyuncu kuklası.", "Berabere kalma kuralı ekler.", "Eski özellikler bozulmadan ikinci oyuncu çalışır.", "Yarışta kazanan da kaybeden de tebrik edilir.", "Bir oyunun kuralını değiştirip yeni sürümünü yaz."),
11: ("RK1.1.3 · RK1.1.4", "5. hafta ikizler, 7. hafta açı", "2. Seviye 13. hafta; 3. Seviye 14. hafta davranış önceliği",
    "Düşman tek kenardan gelir.", "Zorluğu puana göre artırır.", "Mermi ve hedefler takılmadan çalışır, ikizler silinir.", "Tema korkutucu gelirse meyve ya da balon kullanılır.", "Aynı anda çalışan üç şeyi (trafik ışığı, araç…) yaz."),
12: ("RK1.1.4", "5–11. haftaların oyunları", "2. Seviye 9. hafta gerçek devre hataları; 3. Seviye 7. hafta kök neden",
    "Hata listesi ve ipucu verilir.", "Arkadaşı için bilerek üç hata gizler.", "Bir hatayı 'beklenen – olan – neden – çözüm' diye yazar.", "Geri bildirim projeye yapılır, kişiye değil.", "Evde çalışmayan bir şeyi üç adımda incele."),
13: ("RK1.1.3", "3. hafta akış şeması, 12. hafta geri bildirim", "2. Seviye 15. hafta proje sayfası; 3. Seviye mühendislik defteri",
    "Boşluklu defter sayfası.", "İki fikri puanlayıp seçer.", "Oyunun kuralı, değişkenleri ve bitişi yazılıdır.", "Başkasının karakteri kullanılıyorsa kaynağı yazılır.", "Fikrini bir büyüğüne anlat, sorduğu soruyu yaz."),
14: ("RK1.1.3 · RK1.1.4", "13. hafta tasarım belgesi", "2. Seviye 15. hafta en küçük çalışan sürüm",
    "Hareket iskeleti hazır gelir.", "İkinci bölüm tasarlar.", "Oyunun ana hareketi süs olmadan çalışır.", "Çalışma her 15 dakikada kaydedilir.", "Oyununu kâğıtta oynat."),
15: ("RK1.1.4", "14. hafta çekirdek oyun", "2. Seviye 16 ve 31. haftalar kullanıcı testi",
    "Üç maddelik test listesi.", "Oyununa erişilebilirlik ekler: büyük yazı, renk dışında işaret.", "Akran testinden en az bir düzeltme yapılmıştır.", "Eleştiri cümleleri nazik ve somut olur.", "Kardeşine ya da ailene oynat, yardım etmeden izle."),
16: ("RK1.1.4", "1. dönemin tümü", "2. Seviye 16. hafta sergi; 3. Seviye demo günleri",
    "Eşli ya da videolu sunum.", "Fuarın sunuculuğunu yapar.", "İki dakikada amaç, kural ve bir hatayı anlatır.", "Fotoğraf ve videoda izinsiz yüz paylaşılmaz.", "Tatilde bir oyuncağın içini hayal edip çiz."),
17: ("RK1.4.1", "4. hafta koordinat; matematikte uzunluk", "2. Seviye 17. hafta kumpas; 3. Seviye 5. hafta teknik resim",
    "Kareli kâğıtta tek görünüş.", "Üç görünüşten parçayı tahmin eder.", "Çizimdeki ölçü gerçek nesneyle en çok 2 mm farklıdır.", "Cetvel ve pergel ucuna dikkat edilir.", "Bir kibrit kutusunun üç görünüşünü çiz."),
18: ("RK1.4.1", "17. hafta görünüş ve ölçü", "2. Seviye 30. hafta kutu; 3. Seviye 5. hafta gövde",
    "Hazır parçaları ölçüye göre boyutlandırır.", "Ölçüsü verilen bir anahtarlık seti yapar.", "Verilen üç ölçüyü tam uygular.", "Tinkercad'e öğretmen sınıfıyla girilir.", "Evde küp, silindir ve koni bul."),
19: ("RK1.4.1", "18. hafta boyutlandırma", "2. Seviye 17. hafta servo deliği",
    "Tek delikli model.", "Simetrik bir teker tasarlar.", "Delik doğru yerde ve parça tek gövdedir.", "Uzun çalışmada ekran molası verilir.", "Evdeki delikli bir parçanın işini açıkla."),
20: ("RK1.4.1", "17–19. haftalar", "2. Seviye 14. hafta: bu parça gerçek sensöre takılır",
    "Delikleri hazır modele kendi ölçüsünü yazar.", "Kablo için kanal ve vida yeri ekler.", "Parçanın ölçüleri sensör ölçü kartıyla uyuşur.", "Sensör pinleri bükülmez.", "Bir telefon tutucunun eksiklerini çiz."),
21: ("RK1.4.1", "20. hafta sensör tutucu", "2. Seviye 30. hafta; 3. Seviye 5 ve 28. haftalar üretim",
    "Hazır dilimleme ayarını okur.", "Dolgu %10 ve %30 için süre ve malzemeyi karşılaştırır.", "Baskı yönünü ve destek gerekip gerekmediğini söyler.", "Sıcak uca ve tablaya dokunulmaz; yazıcıyı öğretmen çalıştırır, oda havalandırılır.", "Plastik israfını azaltacak bir öneri yaz."),
22: ("RK1.3.1 · RK1.1.2", "1. hafta giriş–çıkış", "2. Seviye 8. hafta gerçek breadboard",
    "Renkli breadboard yol haritası.", "Seri ve paralel iki LED'i karşılaştırır.", "Dirençli LED devresini yardımsız kurar.", "Pil ve LED dirençsiz bağlanmaz; prize hiçbir şey sokulmaz.", "El fenerinin devresini çiz."),
23: ("RK1.3.1 · RK1.3.3", "22. hafta devre; Scratch 'sürekli tekrarla'", "2. Seviye 8 ve 10. haftalar",
    "Blok görünümünde kalır, metni yalnız okur.", "Yaya düğmesinin yerini şemada planlar.", "Blok ile metin kodunda aynı işi yapan üç satırı eşleştirir.", "Gerçek devre gösterimini öğretmen yapar.", "Bir trafik ışığının sürelerini ölç."),
24: ("RK1.3.1 · RK1.3.3 · RK1.3.4", "6. hafta tuşla kontrol, 23. hafta çıkış", "2. Seviye 9. hafta buton titremesi",
    "Tek buton ve tek LED.", "İki butonla 've' koşulu kurar.", "Basılı ve basılı değil durumlarını doğru test eder.", "Buzzer sesi kısa tutulur.", "Kapı zilinin akış şemasını çiz."),
25: ("RK1.3.1 · RK1.3.3 · RK1.3.4", "9. hafta mesafe eşiği", "2. Seviye 5, 11 ve 12. haftalar",
    "Yalnız değer okur ve eşiği tahmin eder.", "İki eşikle üç parlaklık kademesi yapar.", "0–1023 değerini açıklar ve eşiğini ölçümle seçer.", "Devre değişirken simülasyon durdurulur (gerçekte USB çekilir).", "Evin en aydınlık ve en karanlık yerini sırala."),
26: ("RK1.3.1 · RK1.3.3", "24–25. haftalar giriş türleri", "2. Seviye 24. hafta dört durumlu alarm; 25. hafta yapay zekâ mı kural mı",
    "Buzzer olmadan yalnız LED.", "Yanlış alarmı azaltan bekleme ekler.", "Hareket yokken ve varken doğru davranır.", "Alarm kimseyi izlemek için kullanılmaz; mahremiyet konuşulur.", "Otomatik yanan bir lamba akıllı mı, yoksa kurallı mı? Düşün."),
27: ("RK1.3.1 · RK1.3.3 · RK1.3.4", "9. hafta mesafe, 20. hafta tutucu", "2. Seviye 4 ve 14. haftalar",
    "İki kademeli uyarı.", "Mesafeyi hesaplayan kısmı fonksiyon yapar.", "Beş mesafede beklenen ve ölçülen değer tablosu.", "Araç örneği yalnız modeldir.", "Yarasa ve yunus nasıl mesafe bulur, araştır."),
28: ("RK1.3.1 · RK1.3.3", "7. hafta açı tarama, 27. hafta mesafe", "2. Seviye 17 ve 18. haftalar; motorun neden sürücü istediği",
    "Yalnız servo ile çalışır.", "Bariyere geçiş ışığı ekler.", "Bariyer doğru açıda açılır, araç geçmeden kapanmaz.", "Simülasyonda bile motor doğrudan pine değil sürücü/transistör üzerinden bağlanır.", "Motorlu üç aleti dönüş türüne göre ayır."),
29: ("RK1.2.2 · RK1.3.2 · RK1.3.3", "23–25. haftalar; Scratch blokları", "2. Seviye 2. hafta CyberPi menüsü",
    "Yalnız ekran ve A düğmesi.", "İki kart arasında radyo mesajı gönderir.", "Düğmeyle çalışan küçük bir ürün yapar.", "Kart ve pil metal yüzeye konmaz.", "Bileğe takılacak bir micro:bit ürünü çiz."),
30: ("RK1.4.1 · RK1.1.3", "13. hafta defter, 20. hafta 3B, 22–28. haftalar devre", "2. Seviye 15 ve 29. haftalar",
    "Hazır problem kartı.", "Kullanıcıyla konuşup bir ihtiyacı ekler.", "Defterde problem, giriş–karar–çıkış ve ölçülü kutu çizimi vardır.", "Şemada besleme ve direnç denetlenir.", "Fikrini kullanacak kişiye göster."),
31: ("RK1.3.4 · RK1.4.1", "30. hafta plan", "2. Seviye 16. hafta test planı",
    "Üç satırlık test tablosu.", "Eşikleri iki ortamda ölçer.", "En az beş test sonucu ve bir düzeltme.", "Test sırasında tek kişi değişiklik yapar.", "Projenin bir eksiğini dürüstçe yaz."),
32: ("RK1.4.1", "Bütün yıl", "2. Seviye 1. hafta tanılama istasyonları",
    "Eşli sunum.", "Yeni gelen bir öğrenciye mini ders verir.", "Çıkış ölçütleri listesi ve tamamlanmış portfolyo.", "Sergide kablolar bantlanır.", "Yazın bir makineyi gözle, nasıl çalıştığını çiz."),
}
_ALAN = ("kod", "once", "sonra", "destek", "zengin", "kanit", "guvenlik", "odev")
S1_WEEKS = [dict(w, **dict(zip(_ALAN, _EK[w["no"]]))) for w in _s1.YENI_WEEKS]

S1_MODULES = [
    dict(ad="1. Dönem · Modül 1: Dijital Düzen ve Algoritma", hafta=[1, 2, 3, 4],
         fikir="Çocuk bilgisayarı güvenle kullanır, dosyasını bulur ve bir işi adımlara böler. Robotik bilgisayarla başlamaz; düzenli düşünmeyle başlar.",
         tani="Ok kartlarıyla robot arkadaşı yürütme; dosya açıp kaydetme gözlemi.", gorev="Bir günlük işin kararlı akış şeması.",
         beceri="BTYAB1.2 Bilişim Teknolojileriyle Çalışma · BTYAB2.1 Algoritmik Düşünme", egilim="E1.1 Merak · SDB1.2 Kendini Düzenleme · D16 Sorumluluk · OB2 Dijital Okuryazarlık"),
    dict(ad="1. Dönem · Modül 2: Scratch ile Oyun Yapımcılığı", hafta=[5, 6, 7, 8, 9, 10, 11, 12],
         fikir="Her oyun tek bir yeni fikir öğretir: katman, koşul, durum, özel blok, parametre, sürüm, çoklu ikiz, hata ayıklama. Bunların hepsi ileride robotta aynen kullanılır.",
         tani="Üç bloklu kısa bir kodu okuyup ne olacağını tahmin etme.", gorev="Bir oyunu özgün bir kuralla yeniden geliştirme.",
         beceri="BTYAB2.4 Test Etme-Hata Ayıklama · BTYAB3.3 Süreci Yönetme", egilim="E3.3 Yaratıcılık · E3.6 Analitiklik · D12 Sabır · SDB2.1 İletişim"),
    dict(ad="1. Dönem · Modül 3: Kendi Oyunum", hafta=[13, 14, 15, 16],
         fikir="Önce tasarım, sonra kod. Çocuk ilk mühendislik defterini açar ve başkasının ürününü denemesini izler.",
         tani="Sevdiği bir oyunun kuralını, amacını ve bitişini yazma.", gorev="Defteri dolu, test edilmiş özgün oyun ve fuar sunumu.",
         beceri="BTYAB3.3 Süreci Yönetme · BTYAB3.5 Test Etme-Hata Ayıklama", egilim="E3.3 Yaratıcılık · D3 Çalışkanlık · D10 Mütevazılık · SDB2.2 İş Birliği"),
    dict(ad="2. Dönem · Modül 4: 3B Tasarım ve Ölçü", hafta=[17, 18, 19, 20, 21],
         fikir="Süs eşyası değil, işe yarayan parça çizilir. Yıl sonunda çizilen sensör tutucu gelecek yıl gerçek sensöre takılır.",
         tani="Bir kutuyu cetvelle ölçüp üç görünüşünü çizme.", gorev="Ölçüleri gerçek parçaya uyan sensör tutucu.",
         beceri="BTYAB4 Dijital Ürün Geliştirme", egilim="E3.7 Sistematiklik · D7 Estetik · OB4 Görsel Okuryazarlık"),
    dict(ad="2. Dönem · Modül 5: Elektronik ve Arduino Simülasyonu", hafta=[22, 23, 24, 25, 26, 27, 28, 29],
         fikir="Hata yapmanın bedava olduğu yerde başlanır: simülasyonda. Blok ve metin yan yana görülür; çocuk önce okur, gelecek yıl yazar.",
         tani="Pil, lamba ve kabloyla devre tamamlama kartları.", gorev="Sensörle çalışan otomatik bariyer.",
         beceri="BTYAB4.4 Simülasyon/Model Geliştirme · BTYAB3.4 Robotik Ürün Ortaya Koyma", egilim="E3.8 Soru Sorma · E3.6 Analitiklik · D16 Sorumluluk · OB7 Veri Okuryazarlığı"),
    dict(ad="2. Dönem · Modül 6: İlk Ürünüm ve 2. Seviyeye Köprü", hafta=[30, 31, 32],
         fikir="Kod, devre ve 3B tasarım ilk kez tek fikirde birleşir. Ürün küçük, süreç tamdır.",
         tani="Üç kısa istasyon: kod okuma, devre okuma, ölçü okuma.", gorev="Defteri, simülasyonu ve kutu tasarımı olan mini ürün.",
         beceri="BTYAB3.4 Robotik Ürün Ortaya Koyma", egilim="E2.1 Empati · E3.3 Yaratıcılık · D20 Yardımseverlik · SDB2.2 İş Birliği"),
]

SEVIYELER = [
    dict(k=1, ek="", ad="1. Seviye: Robotik ve Kodlamaya Giriş", kisa="Keşfediyorum", yas="4.–5. sınıf", sure="32 hafta · 3 × 40 dk",
         ozet="Algoritma, Scratch oyunları, ölçülü 3B tasarım ve Arduino simülasyonu. Hata yapmanın güvenli olduğu ekran dünyasında düşünme alışkanlığı kurulur.",
         renk="#2563eb", acik="#dbeafe", weeks=S1_WEEKS, modules=S1_MODULES,
         giris=["Okuma yazma ve temel fare kullanımı", "Algoritma ve İşlem atölyesini almış olmak iyi olur, şart değildir"],
         cikis=["Bir işi en az bir kararla akış şemasına döker", "Değişken, koşul, döngü ve özel blok kullanan oyun yapar", "Ölçüsü verilen parçayı 3B çizer", "Simülasyonda sensör okuyup eşikle karar veren devre kurar", "Bir hatayı 'beklenen – olan – neden – çözüm' diye yazar"]),
    dict(k=2, ek="s2-", ad="2. Seviye: Robotik Kodlama", kisa="Yapıyorum", yas="5.–6. sınıf", sure="32 hafta · 3 × 40 dk",
         ozet="mBot2 ve gerçek Arduino. Ekrandaki fikirler masaya iner; bloktan C++'a geçilir; veri, motor, durum makinesi ve ilk yapay zekâ modeli gelir.",
         renk="#0f766e", acik="#ccfbf1", weeks=_s2.WEEKS, modules=_s2.MODULES,
         giris=["1. Seviye çıkış ölçütleri", "Dışarıdan gelen için 1. hafta tanılama istasyonları ve iki haftalık destek kartları"],
         cikis=["Gerçek breadboard devresini güvenle kurar", "Fonksiyon, dizi ve millis() kullanan kod yazar", "Eşiği ölçerek seçer ve verisini grafiğe döker", "Motoru sürücü ve ayrı beslemeyle çalıştırır", "Durum çizimini koda çevirir", "Küçük bir model eğitir, yanıldığı yeri söyler"]),
    dict(k=3, ek="s3-", ad="3. Seviye: Robotik Mühendisliği", kisa="Geliştiriyorum", yas="6.–7. sınıf", sure="32 hafta · 4 × 40 dk",
         ozet="Dört tam mühendislik döngüsü. Her döngüde teknik derinlik artar, öğretmen yardımı azalır: rehberli, yarı rehberli, az rehberli, bağımsız.",
         renk="#b45309", acik="#fef3c7", weeks=_s3.WEEKS, modules=_s3.MODULES,
         giris=["2. Seviye çıkış ölçütleri", "Bir bitirme projesi ve mühendislik defteri"],
         cikis=["Kullanıcı ihtiyacını ölçülebilir gereksinime çevirir", "Modüler, güvenli duran ve sürümlü kod yazar", "Test verisiyle karar verir ve kök neden bulur", "Maliyet, takvim ve risk planı yapar", "Yapay zekâ modelini sınırlarıyla birlikte sunar", "Alt seviyeden bir öğrenciye beceri öğretir"]),
]

# Sarmal harita: aynı fikir üç yılda nasıl derinleşiyor
SARMAL = [
    ("Algoritma ve kod", "Akış şeması, koşul, döngü, özel blok", "C++ fonksiyon, dizi, millis(), durum makinesi", "Modüler kod, davranış önceliği, Python, güvenli durum"),
    ("Elektronik", "Simülasyonda LED, buton, sensör", "Gerçek breadboard, sürücü, ayrı besleme", "Güç bütçesi, devre şeması, bağlı cihaz"),
    ("Robot hareketi", "Koordinat, açı, hız (Scratch)", "Encoder, engel, orantılı çizgi izleme", "Konum hesabı, PD kontrol, otonom görev"),
    ("3B tasarım ve mekanik", "Ölçü, delik, sensör tutucu", "Servo kolu, boşluk payı, proje kutusu", "Sökülür gövde, teknik resim, şasi"),
    ("Veri", "Sensör değerini okuma, eşik", "Ortalama, kalibrasyon, tablo ve grafik", "Filtre, temizleme, istatistikle karar"),
    ("Yapay zekâ", "Kural mı, akıllı mı sorusu", "Model eğitme, haksız veri, güven eşiği", "Sınıflandırıcı yazma, cihaza taşıma, model kartı"),
    ("Mühendislik süreci", "Bir sayfalık mini defter", "İki kısa proje, test tablosu", "Dört tam döngü, maliyet, risk, teknik dosya"),
    ("Etik ve güvenlik", "Parola, izin, güvenli devre", "Motor/pil güvenliği, yapay zekâ anlaşması", "Veri planı, tehdit tablosu, sorumlu bildirim"),
    ("Anlatma ve paylaşma", "2 dakikalık oyun fuarı", "Poster, kullanıcı gözlemi, sergi", "Rapor, jüri görüşmesi, alt sınıfa öğretme"),
]

# Bir fikrin üç yıllık yolculuğu (öğretmene somut örnek)
YOLCULUK = [
    ("Mesafe fikri", "Scratch'te 'uzaklık < 80 ise' (9. hafta), sonra park sensörü simülasyonu (27. hafta)", "Gerçek sensörle ortanca alan fonksiyon ve sesli yardımcı (14. hafta)", "Filtre gecikmesini ölçme (13. hafta) ve sensör bozulunca güvenli durma (30. hafta)"),
    ("Durum fikri", "atisYapiliyor = 0/1 bayrağı (7. hafta)", "Dört durumlu alarm (24. hafta)", "Ürün kodunun iskeleti ve davranış önceliği (4 ve 14. haftalar)"),
    ("Sensör tutucu", "Ölçülü 3B çizim (20. hafta)", "Gerçek sensöre takma ve düzeltme (14. hafta)", "Boşluk payı deneyi ve sökülür gövde (5. hafta)"),
]

ILKELER = [
    ("Önce problem, sonra parça", "Ders 'bugün PIR sensörü' diye değil, 'odaya kimse girmediğinde ışık neden yanıyor?' diye başlar."),
    ("Her hafta tek yeni fikir", "Bir derste ya kod ya devre ya da mekanik yenidir. Üçü birden yeni olursa çocuk nerede yanıldığını bulamaz."),
    ("Bilinen fikir, yeni derinlik", "Aynı fikir her yıl geri gelir ama aynı proje geri gelmez."),
    ("Ölçmeden 'çalışıyor' yok", "1. Seviyede üç, 2. Seviyede beş–on, 3. Seviyede on ve üzeri denemeyle kanıt toplanır."),
    ("Hata bir puandır", "Hata günlüğü ayrı değerlendirilir. İyi yazılmış bir hata, çalışan ama anlatılamayan üründen değerlidir."),
    ("Destek yavaşça çekilir", "Önce birlikte yaparız, sonra yanındayım, sonra sen yap ben sorayım."),
]

DERS_RITMI = [
    ("Isınma ve merak (10 dk)", "Bozuk örnek, kısa oyun ya da soru. Geçen haftadan iki hatırlama sorusu."),
    ("Tahmin et (5 dk)", "Kod çalışmadan önce ne olacağını deftere yaz."),
    ("Yap ve değiştir (60–65 dk)", "Çalışan küçük örneği çalıştır, incele, değiştir, sonra kendininkini yap. Eşler 15 dakikada bir yer değiştirir."),
    ("Dene ve kaydet (25 dk)", "Test tablosu, hata günlüğü, fotoğraf ya da video."),
    ("Anlat ve topla (15 dk)", "Bir dakikalık anlatım, çıkış sorusu, malzeme sayımı, portfolyo."),
]

RUBRIK = [
    ("Düşünme ve plan", "Adımları yardımla söyler", "Akış şeması çizer", "Şema ile ürünü birebir uyuşur", "Seçenekleri karşılaştırıp kararını savunur"),
    ("Ürün", "Bir parçası çalışır", "Temel işi yapar", "Farklı durumlarda da çalışır", "Hatalı durumda bile güvenli davranır"),
    ("Test ve hata bulma", "Hatayı fark eder", "Yardımla düzeltir", "Nedenini bulur ve yazar", "Kanıtla iyileştirme gösterir"),
    ("Takım ve anlatım", "Kendi işini yapar", "Yardımlaşır, ürününü tanıtır", "Kararları birlikte alır, soruları cevaplar", "Başkasına öğretir, sınırlarını açıkça söyler"),
]

MAARIF = [
    ("Robotik Kodlama Dersi, Düzey I (RK1)", "1. Seviye", "Algoritma, blok tabanlı ortam, simülasyon, donanımla devre ve temel ürün çıktılarının tümü haftalara dağıtıldı."),
    ("Robotik Kodlama Dersi, Düzey II (RK2)", "2. Seviye", "Çevrim dışı kodlama, ileri ürün ve yapay zekâ destekli robotik çıktıların tümü haftalara dağıtıldı."),
    ("Yapay Zekâ Uygulamaları Dersi (YZU1, YZU2)", "2. ve 3. Seviye", "2. Seviye 25–28. haftalar YZU1; 3. Seviye 17–21. haftalar YZU2'nin seçilmiş çıktılarıyla ilişkilidir. Bulanık mantık (YZU2.1.2) alınmadı."),
    ("3. Seviye", "Akademiye özgü", "Robotik Kodlama programında üçüncü düzey yok. Bu yıl RK2 çıktılarını proje döngüleriyle derinleştirir; kod yazılan haftalar bunun işaretidir."),
]
KAYNAKLAR = [
    ("MEB Ortaokul Robotik Kodlama Dersi Öğretim Programı", "https://mufredat.meb.gov.tr/Dosyalar/202681492620545-Robotik%20Kodlama%20D%C3%96P.pdf"),
    ("MEB Yapay Zekâ Uygulamaları Dersi Öğretim Programı", "https://mufredat.meb.gov.tr/Dosyalar/202681494042302-Yapay%20Zeka%20Uygulamalar%C4%B1%20D%C3%96P.pdf"),
    ("Türkiye Yüzyılı Maarif Modeli: kavramsal beceriler", "https://tymm.meb.gov.tr/beceriler/kavramsal-beceriler"),
]

ESKIYE_GORE = [
    ("Tekrar azaldı", "Trafik lambası, park sensörü, gece lambası gibi projeler iki seviyede aynı biçimde geçiyordu. Artık fikir geri gelir, proje büyür."),
    ("3. Seviyeye haftalık içerik geldi", "Aynı 8 başlık dört kez tekrar ediyordu. Şimdi her döngünün kendi teması ve teknik dersi var."),
    ("Güvenli motor kullanımı", "DC motor doğrudan karta bağlanmaz; sürücü, ayrı besleme ve ortak GND öğretilir. Lazer çıkarıldı."),
    ("Bloktan metne köprü", "1. Seviyede blok ve metin yan yana okunur, 2. Seviyede C++ yazılır, 3. Seviyede Python eklenir."),
    ("Yapay zekâ yapılarak öğrenilir", "Yalnız anlatım ve istem yazma değil; veri toplama, eğitme, ölçme, yanıldığını bulma ve sorumluluk."),
    ("Kodlar denendi", "Sayfalardaki Arduino kodları derleyiciden geçti, Python programları çalıştırıldı. Gerçek devrede deneme öğretmen provasında yapılmalıdır."),
]

MALZEME = [
    ("1. Seviye", "Bilgisayar, Scratch, Tinkercad; öğretmen gösterimi için 1 Arduino seti; 2–3 öğrenciye 1 micro:bit; sınıfta 1 3B yazıcı."),
    ("2. Seviye", "2 öğrenciye 1 mBot2; 2 öğrenciye 1 Arduino UNO seti (LED, direnç, buton, potansiyometre, LDR, HC-SR04, servo, DHT11, PIR, LCD, IR); 4 öğrenciye 1 motor sürücü, step motor, nem sensörü ve pompa."),
    ("3. Seviye", "Takım başına Arduino UNO, robot şasisi ya da mBot2, motor sürücü, yansıma sensörleri, ses sensörü; 1 ESP32 (yoksa CyberPi); sınıfta multimetre, kumpas, 3B yazıcı."),
]

ALTIN_KURALLAR = [
    "Devre kurulurken güç kapalıdır. Önce bağla, sonra denetlet, en son güç ver.",
    "Şebeke elektriği (220V) hiçbir projede kullanılmaz.",
    "Şarjlı lityum pili öğrenci bağlamaz ve şarj etmez.",
    "Isınma, koku ya da duman varsa dokunma, gücü kes, öğretmene seslen.",
    "Yüz, ses, ad ve okul bilgisi projeye ya da yapay zekâ aracına girmez.",
    "Yapay zekâ araçları öğretmen hesabıyla ve yaş koşuluna uygun kullanılır.",
]
