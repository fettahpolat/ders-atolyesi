# -*- coding: utf-8 -*-
"""Yeni müfredat taslağı · 2. Seviye Robotik Kodlama (32 hafta, 3 x 40 dk). YALNIZCA ÖĞRETMENLER.

Sayfalar: robotik-yeni-s2.html ve robotik-yeni-s2-1..32.html (build.py · yeni_*).
`kod` alanında yalnız MEB'in yayımladığı öğrenme çıktısı kodları yazılır; uydurma kod eklenmez.
Arduino kodları derlenerek denetlenir (docs/MIMARI.md 6.43)."""

def H(no, title, tool, aim, kod, once, sonra, akis, destek, zengin, kanit, guvenlik, odev, defter, malzeme, **ek):
    d = dict(no=no, term=1 if no <= 16 else 2, title=title, tool=tool, aim=aim, kod=kod, once=once, sonra=sonra,
             flow_120=[[f"{i}. Ders (40 dk)", t] for i, t in enumerate(akis, 1)],
             destek=destek, zengin=zengin, kanit=kanit, guvenlik=guvenlik, odev=odev,
             notebook={"kazanim": aim, "etkinlik": defter}, malzeme=malzeme)
    d.update(ek)
    return d

MODULES = [
    dict(ad="1. Dönem · Modül 1: Programlanabilir Robot (mBot2)", hafta=[1, 2, 3, 4, 5, 6, 7],
         fikir="1. Seviyede ekranda gezen kukla artık masada geziyor. Çocuk aynı mantığı gerçek dünyada kurar ve ilk büyük farkı görür: gerçek dünya her seferinde biraz farklı davranır, bu yüzden ölçmek gerekir.",
         tani="Dört istasyon: bir Scratch projesinde hata bulma, 3B parça ölçme, simülasyonda LED yakma, akış şeması okuma. Sonuca göre esnek gruplar kurulur.",
         gorev="Depo Robotu: robot çizgiyi izler, engelde durur, paketi doğru rafa bırakır.",
         beceri="BTYAB2 Bilgi İşlemsel Düşünme · BTYAB3 Yazılım Geliştirme", egilim="E1.1 Merak · E3.7 Sistematiklik · SDB2.2 İş Birliği · D12 Sabır · OB7 Veri Okuryazarlığı"),
    dict(ad="1. Dönem · Modül 2: Bloktan Metne, Gerçek Arduino", hafta=[8, 9, 10, 11, 12, 13, 14],
         fikir="Simülasyonda yakılan LED şimdi gerçek breadboard'da yanar. Kodda üç yeni güç gelir: fonksiyon, dizi ve millis(). Bunlar 3. Seviyedeki mühendislik kodunun temelidir.",
         tani="Yarım bırakılmış bir LED devresini tamamlama ve 6 satırlık bir kodu kendi cümlesiyle anlatma.",
         gorev="Sesli Mesafe Yardımcısı: önündeki engeli bipleyerek haber veren alet.",
         beceri="BTYAB3.1 Yazılım Geliştirme Ortamını Hazırlama · BTYAB3.3 Süreci Yönetme · BTYAB3.5 Test Etme-Hata Ayıklama", egilim="E3.6 Analitiklik · E3.8 Soru Sorma · SDB1.2 Kendini Düzenleme · D16 Sorumluluk · OB1 Bilgi Okuryazarlığı"),
    dict(ad="1. Dönem · Modül 3: Dönem Projesi", hafta=[15, 16],
         fikir="Parçalar ilk kez tek üründe birleşir. Ölçü şudur: ürün bir işe yarıyor mu ve çocuk nasıl çalıştığını anlatabiliyor mu?",
         tani="Proje fikrini tek cümlede söyleme: Kim için, hangi sorun, hangi çözüm?",
         gorev="Bir giriş, bir karar ve bir çıkış içeren özgün ürün.",
         beceri="BTYAB3.4 Robotik Ürün Ortaya Koyma", egilim="E3.3 Yaratıcılık · E2.1 Empati · SDB2.1 İletişim · D20 Yardımseverlik"),
    dict(ad="2. Dönem · Modül 4: Hareket, Mekanik ve Veri", hafta=[17, 18, 19, 20, 21, 22, 23, 24],
         fikir="Motorlar güç ister, sensörler veri verir. Çocuk motoru doğru sürmeyi, veriyi kaydedip grafiğe dökmeyi ve sistemi durumlara ayırmayı öğrenir.",
         tani="Üç motor (servo, DC, step) masaya konur: hangisi kapı, hangisi vantilatör, hangisi yazıcı için uygun? Gerekçesini söyler.",
         gorev="Dört durumlu akıllı alarm: kapalı, kuruluyor, nöbette, çalıyor.",
         beceri="BTYAB3.4 Robotik Ürün Ortaya Koyma · BTYAB4.4 Simülasyon/Model Geliştirme", egilim="E3.6 Analitiklik · E3.7 Sistematiklik · SDB3.3 Sorumlu Karar Verme · D5 Duyarlılık (su ve enerji kullanımı)"),
    dict(ad="2. Dönem · Modül 5: Yapay Zekâ ile Çalışan Robot", hafta=[25, 26, 27, 28],
         fikir="Şimdiye kadar kuralı çocuk yazdı. Bu modülde kuralı veriden makine çıkarır. Çocuk modelin nasıl öğrendiğini, nerede yanıldığını ve kararın sorumluluğunun insanda kaldığını görür.",
         tani="Kartları ayırma: Hangisi yapay zekâ, hangisi sıradan otomasyon? (otomatik kapı, yüz tanıma, termostat, film önerisi…)",
         gorev="Kendi eğittiği modelle komut alan robot ve modelin zayıf yönlerini anlatan model kartı.",
         beceri="BTYAB1.1 Sınıflandırma · BTYAB6.1 Dijital Güvenlik Önlemleri Alma", egilim="E3.10 Eleştirel Bakma · E3.5 Açık Fikirlilik · SDB3.3 Sorumlu Karar Verme · D1 Adalet · D8 Mahremiyet · OB7 Veri Okuryazarlığı"),
    dict(ad="2. Dönem · Modül 6: Bitirme Projesi ve 3. Seviyeye Köprü", hafta=[29, 30, 31, 32],
         fikir="3. Seviyedeki 8 haftalık mühendislik döngüsünün 4 haftalık küçük provası. Aynı defter, aynı roller, aynı test tablosu kullanılır.",
         tani="Yıl boyunca biriken portfolyodan en güçlü ve en zayıf iki çalışmayı seçip nedenini yazma.",
         gorev="3B parça, elektronik ve kodu birleştiren, gerçek bir kullanıcıya denetilmiş ürün.",
         beceri="BTYAB3.4 Robotik Ürün Ortaya Koyma · BTYAB3.5 Test Etme-Hata Ayıklama", egilim="E3.3 Yaratıcılık · E2.1 Empati · SDB2.2 İş Birliği · D3 Çalışkanlık · D10 Mütevazılık"),
]

WEEKS = []
A = WEEKS.append

A(H(1, "Atölyeye Dönüş: Neyi Biliyorum, Robotum Kim?", "mBot2 + Mühendislik Defteri",
 "1. Seviye bilgilerini istasyonlarda gösterir; mBot2'nin giriş, işlem ve çıkış birimlerini sınıflandırır; atölye güvenlik kurallarını uygular.",
 "RK1.1.1 · RK1.1.2 (tekrar)", "1. Seviye 1. hafta (giriş–işlem–çıkış) ve 32. hafta sergisi",
 "Tüm yıl kullanılacak defter ve rol düzeni; 3. Seviye 1. hafta takım sözleşmesi",
 ["Dört tanılama istasyonu: Scratch hata avı, 3B ölçü, LED simülasyonu, akış şeması. Not verilmez; herkes kendi durumunu üç renkle işaretler.",
  "Robotu parça parça incele: Hangi parça giriş, hangisi işlem, hangisi çıkış? Bağlantı kurulur, ilk canlı komut verilir (LED renk değiştirir).",
  "Defter açılır: isim, robotun etiketli çizimi ve bu yıl yapmak istediğim bir şey. Roller tanıtılır: kodcu, montajcı, testçi, kayıtçı. Her hafta değişir."],
 "Parça adları yazılı eşleştirme kartı; bağlantı için resimli 5 adım.", "CyberPi içindeki sensörlerin hepsini canlı değer ekranında bulup tabloya yazar.",
 "En az 8 parçayı giriş–işlem–çıkış olarak doğru ayırır.", "Robot masada değil yerde çalıştırılır; pil şarjı yalnız öğretmen gözetiminde yapılır.",
 "Evde bir alet seç; girişini, işlemini ve çıkışını yaz.", "Tanılama istasyonları yapıldı. mBot2 parçaları incelendi, ilk bağlantı kuruldu, mühendislik defteri açıldı.",
 "mBot2, bilgisayar, defter, etiket"))

A(H(2, "Konuşan Robot: Ekran, Işık, Düğme ve Menü", "mBlock · CyberPi",
 "Değişken ve koşul kullanarak düğmelerle gezilen, ekran ve ışıkla geri bildirim veren bir menü hazırlar.",
 "RK2.1.4", "1. Seviye 6. hafta (tuşla kontrol), 7. hafta (durum bayrağı)",
 "24. hafta durum makinesi; 3. Seviye 4. hafta modüler kod",
 ["Robot bize durumunu nasıl anlatır? Yazı, renk ve ses denenir. İyi geri bildirim: kısa, anlaşılır, zamanında.",
  "'mod' değişkeni kurulur: A düğmesi modu artırır, her modun ekranı ve rengi vardır.",
  "Her takım robotuna üç modlu bir kişilik yazar (selam, nöbet, uyku). Takımlar birbirinin menüsünü açıklama yapmadan kullanmayı dener."],
 "İki modlu hazır iskelet; öğrenci yalnız ekran ve renkleri ekler.", "B düğmesiyle geri gitme ve menünün başa dönmesi (mod 3'ü geçince 0).",
 "Üç mod da karışmadan çalışır; bir arkadaşı açıklama almadan kullanır.", "Buzzer sesi düşük tutulur; sese duyarlı öğrenci varsa ışıkla çalışılır.",
 "Evdeki bir cihazın (mikrodalga, kumanda) menüsünü çiz.", "Değişkenle çalışan üç modlu robot menüsü yapıldı ve akran denemesi uygulandı.",
 "mBot2, bilgisayar",
 blocks=[["events", "⚑ A düğmesine basılınca", 0], ["variables", "mod, (1) değiştir", 0], ["control", "eğer <(mod) > (2)> ise", 0], ["variables", "mod, (0) yap", 1], ["myblocks", "ekraniGuncelle", 0]]))

A(H(3, "Tam Yerine Git: Encoder ile Ölçülü Hareket", "mBlock · mBot2",
 "Encoder motorla istenen mesafeyi ve açıyı verir; ölçtüğü hatayı tabloya yazıp düzeltir.",
 "RK2.1.3 hazırlığı · RK1.1.4 (tekrar)", "1. Seviye 4. hafta (koordinat), 17. hafta (mm–cm)",
 "3. Seviye 11. hafta (konum hesabı) ve 12. hafta (geri beslemeli kontrol)",
 ["Tahmin et: '50 cm git' dersem robot tam 50 cm gider mi? Beş ölçüm yapılır, ortalama ve en büyük sapma bulunur.",
  "Hata nereden geliyor? (kayma, zemin, hız) Hız düşürülür, düzeltme katsayısı bulunur, yeniden ölçülür.",
  "Görev: Kare çiz ve başladığın noktaya dön. Bitiş noktası ile başlangıç arası cetvelle ölçülür; en küçük hata kazanır."],
 "Hazır ölçüm tablosu; ortalama almayı 3 değerle yapma.", "Aynı görevi halı ve masada yapıp iki katsayıyı karşılaştırır.",
 "Beş ölçümlü tablo ve düzeltmeden sonra küçülen hata.", "Robotun önüne el konmaz; parkur bantla sınırlanır.",
 "Adımınla odanı ölç, sonra metreyle ölç; farkı yaz.", "Encoder motorla mesafe ve açı denemeleri yapıldı, ölçüm tablosuyla hata azaltıldı.",
 "mBot2, metre, bant, açıölçer"))

A(H(4, "Engel Var! Kendi Yolunu Bulan Robot", "mBlock · mBot2 ultrasonik",
 "Uzaklık verisine göre karar veren ve engelden kaçan robotu özel bloklarla programlar.",
 "RK2.1.3 hazırlığı · RK2.1.4", "1. Seviye 9. hafta (mesafe eşiği) ve 27. hafta (HC-SR04 simülasyonu)",
 "14. hafta kendi mesafe fonksiyonu; 3. Seviye 14. hafta davranış önceliği",
 ["Sensörün sınırı bulunur: Yumuşak, eğik ve ince engeller ölçülür. Hangisini göremiyor?",
  "Akış şeması çizilir: ilerle, ölç, yakınsa dur, sağa ve sola bak, boş tarafa dön. Her iş ayrı özel blok olur.",
  "Üç farklı parkurda ikişer dakika test. Her çarpma 'neden?' sütunuyla kaydedilir ve tek değişiklik yapılıp yeniden denenir."],
 "Yalnız 'yakınsa sağa dön' kuralıyla başlar.", "İki tarafı ölçüp açık olanı seçer; köşeye sıkışınca geri çıkar.",
 "Aynı parkurda üç denemenin en az ikisini çarpmadan bitirir.", "Parkurda ayakta dolaşılmaz; robot merdivenden uzak tutulur.",
 "Park sensörü olan bir araçta sesin nasıl değiştiğini gözle, yaz.", "Ultrasonik sensörün sınırları ölçüldü, engelden kaçan robot özel bloklarla kodlandı ve test edildi.",
 "mBot2, kutular, sünger, bant",
 blocks=[["events", "⚑ düğmeye basılınca", 0], ["control", "sürekli tekrarla", 0], ["control", "eğer <(uzaklık) < (15)> ise", 1], ["myblocks", "dur", 2], ["myblocks", "bosTarafaDon", 2], ["control", "değilse", 1], ["myblocks", "ilerle (30)", 2]]))

A(H(5, "Robot Zemini Nasıl Görür? Eşik ve Kenar Güvenliği", "mBlock · Quad RGB sensör",
 "Yansıyan ışık değerlerini ölçüp eşik belirler ve robotun sınır dışına çıkmasını önler.",
 "RK2.1.4 · RK2.3.2 hazırlığı", "1. Seviye 6. hafta (renk algılama), 25. hafta (0–1023 değerleri)",
 "6. hafta çizgi izleme; 12. hafta iki eşikli lamba",
 ["Beyaz, siyah, gri ve parlak zeminde değerler okunur, tabloya yazılır. Eşik iki grubun ortasından seçilir.",
  "Robot bant çizgisini görünce durur, geri gelir ve döner. Kırmızı 'sınır' masanın kenarından 15 cm içeridedir.",
  "Işık değişince ne olur? Perde açık ve kapalı denenir; eşik yeniden ölçülür. Kural: Ölçmeden eşik yazma."],
 "Siyah ve beyaz için hazır iki sütunlu tablo.", "Açılışta kendi eşiğini otomatik ölçen 'kalibre et' bloğu yazar.",
 "Eşiğini nasıl seçtiğini ölçümleriyle açıklar; robot 10 denemede sınırı geçmez.", "Deneme yerde, bantla çizilmiş alanda yapılır; robot masa kenarında denenmez.",
 "Otomatik kapı ya da asansörde hangi sınır güvenlik için var, araştır.", "Zemin değerleri ölçüldü, eşik seçildi, sınırda duran robot yapıldı.",
 "mBot2, siyah ve renkli bant, fon kartonu"))

A(H(6, "Çizgi İzleyen Robot: Zikzaktan Yumuşak Sürüşe", "mBlock · Quad RGB",
 "Çizgiden sapma miktarını kullanarak motor hızını orantılı düzelten çizgi izleme algoritması geliştirir.",
 "RK2.1.3 hazırlığı · RK2.1.4", "5. hafta eşik; 1. Seviye 8. hafta (matematikle hız ölçekleme)",
 "3. Seviye 12. hafta PD kontrol",
 ["Oyun: Gözü kapalı arkadaşını 'biraz sağ, çok sağ' diyerek çizgide tut. Neden 'biraz' ve 'çok' işe yarıyor?",
  "Önce iki kurallı (sağ/sol) sürüş, sonra düzeltme = sapma × katsayı. İkisi yan yana denenir.",
  "Katsayı deneyi: 3 farklı değer, tur süresi ve çizgiden çıkma sayısı tabloya yazılır. En hızlı değil en dengeli olan seçilir."],
 "İki kurallı sürüşle parkuru bitirir.", "Düz yolda hızlanıp virajda yavaşlayan sürüş yazar.",
 "Katsayı tablosu ve seçiminin gerekçesi.", "Yarışta yalnız bir kişi robota dokunur.",
 "Fabrikalarda çizgi izleyen taşıma araçlarını araştır, bir örnek yaz.", "İki kurallı ve orantılı çizgi izleme karşılaştırıldı, katsayı deneyle seçildi.",
 "mBot2, siyah bantla parkur, kronometre",
 blocks=[["events", "⚑ düğmeye basılınca", 0], ["control", "sürekli tekrarla", 0], ["variables", "duzeltme, ((sapma) * (katsayi)) yap", 1], ["myblocks", "motorlar ((hiz) + (duzeltme)) ((hiz) - (duzeltme))", 1]]))

A(H(7, "Büyük Görev: Depo Robotu", "mBot2 + 3B parça",
 "Hareket, çizgi izleme ve engel algılamayı tek görevde birleştirir; takımla planlar ve test eder.",
 "RK1.4.1 (derinleştirme) · RK2.1.4", "2–6. haftaların tümü; 1. Seviye 20. hafta (sensör tutucu)",
 "3. Seviye 2. modül otonom robot görevleri",
 ["Görev kartı okunur: Çizgiyi izle, engelde dur, paketi doğru rafa bırak. Görev küçük parçalara bölünür.",
  "Takım parçaları ayrı ayrı test eder, sonra birleştirir. Paket için basit itici ya da kepçe takılır (karton veya hazır 3B parça).",
  "Üç resmî deneme yapılır. Puan: görev 60, tekrarlanabilirlik 20, anlatım 20. Kapanışta 'bir dahaki sefere' notu yazılır."],
 "Yalnız çizgi ve durma görevi; kepçe hazır verilir.", "İki paketi renklerine göre iki ayrı rafa götürür.",
 "Birleşik kod, deneme tablosu ve bir dakikalık anlatım.", "Hareketli parçaya parmak sokulmaz; maket bıçağını öğretmen kullanır.",
 "Depoda çalışan bir robotun insana nasıl yardım ettiğini üç cümleyle yaz.", "Depo Robotu görevi takım halinde planlandı, test edildi ve sunuldu.",
 "mBot2, bant, küçük kutular, karton"))

A(H(8, "Simülasyondan Masaya: Arduino IDE ve İlk Gerçek Devre", "Arduino UNO + Arduino IDE",
 "Çevrim dışı kodlama ortamını hazırlar; blok ile metin kodu eşleştirir; gerçek devrede LED'i dirençle güvenle yakar.",
 "RK2.2.1 · RK2.2.2", "1. Seviye 22–23. haftalar (breadboard ve trafik lambası simülasyonu)",
 "Yılın tüm Arduino dersleri; 3. Seviyede bağımsız devre kurma",
 ["Tinkercad'de blok ve metin yan yana açılır; öğrenci hangi satırın hangi blok olduğunu renkle işaretler.",
  "Arduino IDE açılır, kart ve port seçilir, ilk kod yüklenir. Hata mesajı okuma alıştırması: noktalı virgülü sil, mesajı oku, düzelt.",
  "Gerçek devre: önce kablolar, en son USB. LED dirençsiz bağlanmaz. SOS ışığı yapılır."],
 "Renkli kablo haritası ve satır satır açıklamalı kod.", "Kodu değiştirmeden direnç değerini değiştirip (220 Ω, 1 kΩ) parlaklık farkını açıklar.",
 "Kendi kurduğu devreyi çalıştırır; setup ve loop farkını söyler.", "Devre kurulurken USB takılı olmaz. 5V ile GND asla doğrudan birleştirilmez. Isınan parça görülürse önce USB çekilir.",
 "Kısa bir mesajı Mors koduyla yaz.", "Arduino IDE kuruldu, blok ve metin kod eşleştirildi, gerçek breadboard'da LED devresi yapıldı.",
 "Arduino UNO, breadboard, LED, 220 Ω direnç, kablo",
 arduino_code="""// Hafta 8: SOS ışığı. LED + 220 ohm direnç: 8. pin -> direnç -> LED -> GND
const int LED = 8;

void isikVer(int sure) {      // bir kez yanıp söner
  digitalWrite(LED, HIGH);
  delay(sure);
  digitalWrite(LED, LOW);
  delay(200);
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  isikVer(200); isikVer(200); isikVer(200);   // S: üç kısa
  isikVer(600); isikVer(600); isikVer(600);   // O: üç uzun
  isikVer(200); isikVer(200); isikVer(200);   // S: üç kısa
  delay(1500);
}"""))

A(H(9, "Bir Kere Bastım, Üç Kere Saydı! Buton Titremesi", "Arduino IDE",
 "Butonu dahili dirençle bağlar; basılma anını yakalar; titreme sorununu gözlemleyip çözer.",
 "RK2.3.1 · RK2.3.2", "1. Seviye 24. hafta (buton ve if/else)",
 "13. hafta millis(); 24. hafta alarm düğmesi",
 ["Problem: Sayaç kodu yüklenir ama bir basışta 2–3 sayar. Sınıf nedenini tahmin eder.",
  "Metal uçların zıpladığı anlatılır (masaya bırakılan top gibi). Kısa bekleme ve 'önceki durum' eklenir.",
  "Uygulama: Kapı ziyaretçi sayacı. Her 5 kişide LED yanıp söner. 20 basışlık testte doğruluk ölçülür."],
 "Hazır devre fotoğrafı; yalnız sayaç kısmı yazılır.", "İkinci butonla sayacı azaltır, sıfırın altına inmesini engeller.",
 "20 basışta en az 19 doğru sayım.", "Devre değişirken USB çekilir.",
 "Evde bir düğme bul: basınca mı, bırakınca mı çalışıyor?", "Buton titremesi gözlendi, basılma anı yakalanarak ziyaretçi sayacı yapıldı.",
 "Arduino UNO, buton, LED, direnç, kablo",
 arduino_code="""// Hafta 9: Ziyaretçi sayacı. Buton: 2. pin ile GND arasına
const int BUTON = 2;
const int LED = 8;
int sayac = 0;
int onceki = HIGH;            // INPUT_PULLUP: basılı değilken HIGH okunur

void setup() {
  pinMode(BUTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int simdi = digitalRead(BUTON);
  if (onceki == HIGH && simdi == LOW) {   // tam basılma anı
    sayac = sayac + 1;
    Serial.print("Ziyaretci: ");
    Serial.println(sayac);
    digitalWrite(LED, sayac % 5 == 0 ? HIGH : LOW);
  }
  onceki = simdi;
  delay(20);                              // titremeyi atlar
}"""))

A(H(10, "Kısa Kod, Çok İş: Dizi, Döngü ve Fonksiyon", "Arduino IDE",
 "Altı LED'i dizi ve for döngüsüyle yönetir; tekrar eden işi parametreli fonksiyona çevirir.",
 "RK2.2.2 · RK2.3.1", "1. Seviye 8–9. haftalar (özel ve parametreli blok), 23. hafta (Karaşimşek)",
 "18. hafta motor fonksiyonu; 3. Seviye 4. hafta struct ile modüler kod",
 ["36 satırlık uzun kod gösterilir. Soru: Hızı değiştirmek için kaç yeri düzeltmen gerekir?",
  "Pinler diziye konur (numaralı dolap benzetmesi, ilk dolap 0). for döngüsüyle sıra ile yakılır.",
  "sirayla(bekleme) fonksiyonu yazılır. Her takım iki yeni ışık gösterisi fonksiyonu ekler ve sınıfta gösterir."],
 "Üç LED ile başlar; dizi kutuları kâğıtta doldurulur.", "Rastgele desen ya da ortadan dışa açılan desen fonksiyonu.",
 "En az iki parametreli fonksiyon; kod ilk hâlinden kısadır.", "Her LED'in kendi direnci olur.",
 "Tekrar ettiğin bir günlük işi fonksiyon gibi yaz: adı, girdisi, adımları.", "Dizi, for döngüsü ve parametreli fonksiyonla ışık gösterisi yapıldı.",
 "Arduino UNO, 6 LED, 6 direnç",
 arduino_code="""// Hafta 10: Dizi + for + fonksiyon
const int LEDLER[] = {3, 4, 5, 6, 7, 8};
const int ADET = 6;

void hepsi(int durum) {
  for (int i = 0; i < ADET; i++) digitalWrite(LEDLER[i], durum);
}

void sirayla(int bekleme) {
  for (int i = 0; i < ADET; i++) {
    digitalWrite(LEDLER[i], HIGH);
    delay(bekleme);
    digitalWrite(LEDLER[i], LOW);
  }
}

void setup() {
  for (int i = 0; i < ADET; i++) pinMode(LEDLER[i], OUTPUT);
}

void loop() {
  sirayla(120);
  sirayla(60);
  hepsi(HIGH); delay(300);
  hepsi(LOW);  delay(300);
}"""))

A(H(11, "Sayılarla Konuş: Analog Okuma ve Işık Göstergesi", "Arduino IDE · Seri Monitör",
 "Potansiyometre değerini ortalama alarak okur, ölçekler ve LED göstergesine çevirir; ölçümünü tabloya yazar.",
 "RK2.2.2 · RK2.3.1", "1. Seviye 25. hafta (seri monitör, 0–1023, map)",
 "12. hafta kalibrasyon; 22. hafta veri günlüğü",
 ["Seri çizicide potansiyometre çevrilir. Değer hiç oynatmadan neden titriyor? Gürültü kavramı.",
  "10 okumanın ortalaması fonksiyona konur; titreme öncesi ve sonrası karşılaştırılır.",
  "Değer 0–6 arası LED sayısına çevrilir. En uçta tüm LED'lerin yandığı sınanır."],
 "map satırı hazır verilir, sayılar kâğıtta denenir.", "map kullanmadan aynı ölçeklemeyi bölme işlemiyle yapar.",
 "Ham ve ortalama değer tablosu; uç değerlerde doğru çalışan gösterge.", "Potansiyometrenin orta bacağı A0'a gider; yan bacaklar kısa devre edilmez.",
 "Evde değeri kademeli değişen üç şey yaz (ses, ışık…).", "Analog değer ortalama alınarak okundu, LED göstergesi yapıldı.",
 "Arduino UNO, potansiyometre, 6 LED, 6 direnç",
 arduino_code="""// Hafta 11: Potansiyometre (A0) ile LED göstergesi
const int LEDLER[] = {3, 4, 5, 6, 7, 8};
const int ADET = 6;

int ortalamaOku(int pin) {
  long toplam = 0;
  for (int i = 0; i < 10; i++) {
    toplam += analogRead(pin);
    delay(2);
  }
  return toplam / 10;
}

void setup() {
  for (int i = 0; i < ADET; i++) pinMode(LEDLER[i], OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int deger = ortalamaOku(A0);
  int yanan = map(deger, 0, 1000, 0, ADET);
  yanan = constrain(yanan, 0, ADET);
  for (int i = 0; i < ADET; i++) digitalWrite(LEDLER[i], i < yanan ? HIGH : LOW);
  Serial.println(deger);
}"""))

A(H(12, "Kararsız Lamba: Kalibrasyon ve İki Eşik", "Arduino IDE · LDR",
 "Ortam ışığını ölçerek eşik belirler; iki eşik kullanarak lambanın titremesini önler.",
 "RK2.3.1 · RK2.3.2", "1. Seviye 25. hafta (gece lambası), bu yıl 5. hafta (eşik)",
 "21. hafta sulama; 3. Seviye 13. hafta sensör filtreleme",
 ["Tek eşikli lamba alacakaranlıkta titrer. Sınıf video gibi yavaş yavaş ışığı kısar ve anı yakalar.",
  "İki eşik fikri: Kaloriferi kapatma ve açma sıcaklığı neden farklı? Değerler ölçülür, iki sınır seçilir.",
  "Lamba için 3B ya da karton gölgelik yapılır. LDR'nin kendi lambasını görmemesi sağlanır."],
 "Eşikler birlikte ölçülür, kodda yalnız iki sayı değiştirilir.", "İlk 5 saniyede ortamı ölçüp eşiği kendi hesaplayan sürüm.",
 "Alacakaranlıkta titremeyen lamba ve eşik ölçüm tablosu.", "LDR ile 10 kΩ direnç birlikte kullanılır; şebeke elektriğine (220V) hiçbir projede bağlanılmaz.",
 "Sokak lambaları ne zaman yanıyor? İki akşam saat ve hava durumunu yaz.", "Işık ölçüldü, iki eşikle titremeyen gece lambası yapıldı.",
 "Arduino UNO, LDR, 10 kΩ, LED, 220 Ω, karton",
 arduino_code="""// Hafta 12: Titremeyen gece lambası
// 5V -> LDR -> A0 -> 10k direnç -> GND  (ışık artınca değer artar)
const int LED = 9;
const int KARANLIK = 300;     // kendi ölçümünle değiştir
const int AYDINLIK = 450;     // KARANLIK değerinden büyük olmalı
bool yanik = false;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int isik = analogRead(A0);
  if (!yanik && isik < KARANLIK) yanik = true;
  if (yanik && isik > AYDINLIK)  yanik = false;
  digitalWrite(LED, yanik ? HIGH : LOW);
  Serial.println(isik);
  delay(100);
}"""))

A(H(13, "Aynı Anda İki İş: delay() Yerine millis()", "Arduino IDE",
 "Bekletmeden zaman tutar; iki LED'i farklı hızda yakarken butonu da okuyan kod yazar.",
 "RK2.3.1 · RK2.3.2", "1. Seviye 9. hafta (süre), 11. hafta (aynı anda çok ikiz)",
 "14, 17, 20 ve 24. haftalar; 3. Seviyenin bütün kodları",
 ["Oyun: Bir öğrenci 'delay' olur, gözünü kapatıp 10 sayar; o sırada sorulan soruyu duymaz. Diğeri duvar saatine bakarak iş yapar.",
  "millis() saattir: 'Son yaptığımdan beri kaç ms geçti?' kalıbı iki LED'e uygulanır.",
  "Butonun hiç kaçırılmadığı test edilir. Aynı iş delay ile yapılıp fark gösterilir."],
 "Kalıp kartı: şimdi – önceki ≥ aralık.", "Tepki süresi oyunu: rastgele anda LED yanar, basma süresi ölçülür.",
 "İki LED ve buton birbirini beklemeden çalışır; kalıbı kendi sözüyle açıklar.", "Yanıp sönen ışığa duyarlı öğrenci varsa saniyede 3'ten hızlı yanıp sönme kullanılmaz.",
 "Yemek yaparken aynı anda yürüyen işleri sırala.", "millis() ile iki LED farklı hızda çalıştırıldı, buton kaçırılmadan okundu.",
 "Arduino UNO, 2 LED, buton, direnç",
 arduino_code="""// Hafta 13: İki LED + buton, hiç delay yok
const int LED_A = 8, LED_B = 9, LED_C = 10, BUTON = 2;
unsigned long oncekiA = 0, oncekiB = 0;
const unsigned long ARALIK_A = 500, ARALIK_B = 1300;
bool durumA = false, durumB = false;

void setup() {
  pinMode(LED_A, OUTPUT);
  pinMode(LED_B, OUTPUT);
  pinMode(LED_C, OUTPUT);
  pinMode(BUTON, INPUT_PULLUP);
}

void loop() {
  unsigned long simdi = millis();
  if (simdi - oncekiA >= ARALIK_A) {
    oncekiA = simdi;
    durumA = !durumA;
    digitalWrite(LED_A, durumA);
  }
  if (simdi - oncekiB >= ARALIK_B) {
    oncekiB = simdi;
    durumB = !durumB;
    digitalWrite(LED_B, durumB);
  }
  digitalWrite(LED_C, digitalRead(BUTON) == LOW ? HIGH : LOW);   // hemen tepki
}"""))

A(H(14, "Sesli Mesafe Yardımcısı", "Arduino IDE · HC-SR04",
 "Mesafe ölçümünü güvenilir bir fonksiyona dönüştürür; yaklaştıkça sıklaşan sesle yardımcı alet yapar.",
 "RK2.3.1 · RK2.3.2 · RK2.4.1", "1. Seviye 27. hafta (park sensörü), 20. hafta (sensör tutucu), bu yıl 13. hafta",
 "3. Seviye 1. modül erişilebilirlik projeleri",
 ["Görme engelli birinin yürürken neye ihtiyacı var? Varsayım değil soru listesi hazırlanır. Alet eğitim modelidir, gerçek baston yerine geçmez.",
  "mesafeOku() fonksiyonu: üç ölçüm, ortadaki değer, cevap yoksa –1. Yanlış ölçüm bilerek oluşturulup izlenir.",
  "Bip aralığı mesafeye bağlanır. 1. Seviyede çizilen sensör tutucu gerçek sensöre takılır; uymuyorsa ölçüsü düzeltilir."],
 "Tek ölçümlü fonksiyonla başlar, üç kademeli ses kullanır.", "Buzzer yerine titreşim motorunu sürücüyle kullanma tasarımı çizer.",
 "Ölçülen ve gerçek mesafe tablosu (en az 5 satır), hata payı.", "Deneme sınıf içinde, gözü bağlı öğrenci yanında bir arkadaşıyla yapılır.",
 "Yaşadığın sokakta yürümeyi zorlaştıran iki engel bul.", "HC-SR04 için güvenilir ölçüm fonksiyonu yazıldı, sesli mesafe yardımcısı yapıldı.",
 "Arduino UNO, HC-SR04, pasif buzzer, 3B tutucu",
 arduino_code="""// Hafta 14: Yaklaştıkça sık bipleyen yardımcı
const int TRIG = 9, ECHO = 10, BUZZER = 6;
unsigned long oncekiBip = 0;

int tekOlcum() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long sure = pulseIn(ECHO, HIGH, 25000);   // 25 ms içinde yankı yoksa 0
  if (sure == 0) return -1;
  return sure / 58;                          // santimetre
}

int mesafeOku() {                            // üç ölçümün ortancası
  int a = tekOlcum(); delay(10);
  int b = tekOlcum(); delay(10);
  int c = tekOlcum();
  return max(min(a, b), min(max(a, b), c));
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int cm = mesafeOku();
  Serial.println(cm);
  if (cm < 0 || cm > 100) return;            // uzak ya da ölçüm yok: sessiz
  unsigned long aralik = map(cm, 2, 100, 80, 900);
  if (millis() - oncekiBip >= aralik) {
    oncekiBip = millis();
    tone(BUZZER, 1000, 40);
  }
}"""))

A(H(15, "Dönem Projesi 1: Fikirden Çalışan İlk Sürüme", "Defter + Arduino/mBot2",
 "Bir kullanıcı problemi seçer; blok şema, akış şeması ve malzeme listesi hazırlayıp çalışan en küçük sürümü yapar.",
 "RK2.4.1 · RK2.3.1", "1. Seviye 13–14. haftalar (mini defter, çekirdek mekanik)",
 "29–32. haftalar; 3. Seviye proje döngüsü",
 ["Problem cümlesi: '… için … zor, çünkü …'. Her takım üç fikir üretir, birini basit puan tablosuyla seçer.",
  "Defter: kullanıcı, giriş–karar–çıkış şeması, malzeme, risk. Öğretmen onayı olmadan malzeme alınmaz.",
  "En küçük çalışan sürüm: Tek sensör, tek karar, tek çıkış. Süsleme yok. İlk çalıştığı an videoya alınır (yüz görünmeden)."],
 "Beş hazır problem kartından seçim ve doldurulacak şema.", "İkinci sensörle yanlış alarmı azaltır.",
 "Dolu proje sayfası ve çalışan en küçük sürüm.", "Güç kaynağı ve kablo planı öğretmen tarafından denetlenir; 220V yasaktır.",
 "Evden bir kişiye fikrini anlat, sorduğu soruyu yaz.", "Dönem projesi için problem seçildi, şemalar çizildi, ilk çalışan sürüm yapıldı.",
 "Atölye malzemeleri, defter"))

A(H(16, "Dönem Projesi 2: Test, Düzeltme ve Sınıf Sergisi", "Defter + Sunum",
 "Ürününü test planıyla dener, bir önemli hatayı düzeltir ve iki dakikada anlatır.",
 "RK2.3.2 · RK2.4.1", "1. Seviye 15–16. haftalar (akran testi, oyun fuarı)",
 "3. Seviye 7–8. haftalar (doğrulama ve demo günü)",
 ["Test planı: 5 durum, beklenen sonuç, gerçek sonuç. Testi başka takım yapar.",
  "En önemli hata seçilir ve düzeltilir; düzeltme öncesi ve sonrası yazılır.",
  "Sergi: Problem, çözüm, bir hata ve öğrendiğim. Ziyaretçiler '2 yıldız, 1 soru' bırakır. Portfolyoya yüklenir."],
 "Hazır test tablosu ve sunum cümle başları.", "Teknik soru cevaplayan 'uzman masası' yönetir.",
 "Test tablosu, düzeltme kaydı ve rubrikle değerlendirme.", "Sergi masasında kablolar bantlanır; çocuk yüzü içeren görüntü izinsiz paylaşılmaz.",
 "Tatilde bir ustayı ya da teknisyeni izle, kullandığı bir testi yaz.", "Projeler başka takımlarca test edildi, düzeltildi ve sınıf sergisinde sunuldu.",
 "Projeler, sergi kartları"))

A(H(17, "Servo ve 3B Kol: Dokunmadan Açılan Kapak", "Arduino IDE + Tinkercad 3D",
 "Servo açısını yumuşak hareketle kontrol eder; servo koluna uyan 3B parçayı ölçerek tasarlar.",
 "RK2.4.1 · RK2.3.1", "1. Seviye 28. hafta (servo bariyer), 19–21. haftalar (delik, tolerans, baskı)",
 "30. hafta bütünleşik montaj; 3. Seviye 5. hafta mekanik tasarım",
 ["Servo 0°, 90°, 180° konumlarında gözlenir. Aniden dönünce ve yavaş dönünce ne değişiyor?",
  "Yumuşak hareket: her 15 ms'de 1 derece. HC-SR04 ile el yaklaşınca kapak açılır, 3 saniye sonra kapanır.",
  "Kumpasla servo başlığı ölçülür, kol Tinkercad'de çizilir. Delik için boşluk payı denenir (0,2 – 0,4 mm)."],
 "Kol modeli hazır gelir, yalnız uzunluk ve delik ayarlanır.", "Kapağın ağırlığına göre kol boyunu değiştirip zorlanmayı gözler.",
 "Yumuşak çalışan kapak ve ölçülü kol çizimi.", "Servo zorlanıp vızıldıyorsa hemen durdurulur; birden çok servo Arduino 5V'undan beslenmez.",
 "Evdeki menteşeli bir kapağın dönme noktasını çiz.", "Servo yumuşak hareketle kontrol edildi, 3B kol ölçülüp tasarlandı, otomatik kapak yapıldı.",
 "Arduino UNO, servo, HC-SR04, kumpas, karton kutu",
 arduino_code="""// Hafta 17: Elin yaklaşınca yumuşakça açılan kapak
#include <Servo.h>
const int TRIG = 7, ECHO = 8, SERVO = 9;
Servo kapak;
int aci = 0, hedef = 0;
unsigned long sonAdim = 0, sonGorulen = 0, sonOlcum = 0;

int mesafeOku() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long sure = pulseIn(ECHO, HIGH, 6000);    // yaklaşık 1 metreye kadar bekler
  return sure == 0 ? -1 : sure / 58;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  kapak.attach(SERVO);
  kapak.write(0);
}

void loop() {
  unsigned long simdi = millis();
  if (simdi - sonOlcum >= 80) {              // saniyede yaklaşık 12 ölçüm
    sonOlcum = simdi;
    int cm = mesafeOku();
    if (cm > 0 && cm < 15) { hedef = 90; sonGorulen = simdi; }
  }
  if (hedef == 90 && simdi - sonGorulen > 3000) hedef = 0;
  if (simdi - sonAdim >= 15 && aci != hedef) {   // 15 ms'de bir derece
    sonAdim = simdi;
    aci += (hedef > aci) ? 1 : -1;
    kapak.write(aci);
  }
}"""))

A(H(18, "Motor Neden Arduino'ya Doğrudan Bağlanmaz? Sürücü ve PWM", "Arduino IDE · motor sürücü",
 "DC motoru sürücü kartı ve ayrı besleme ile güvenli çalıştırır; hız ve yönü fonksiyonla ayarlar.",
 "RK2.2.2 · RK2.3.1", "1. Seviye 28. hafta (DC motor ve PWM simülasyonu)",
 "21. hafta pompa; 3. Seviye 10. hafta kendi robot şasisi",
 ["Bir pin yaklaşık 20 mA içindir, motor çok daha fazlasını ister. Musluk ve vana benzetmesi: Arduino vanayı çevirir, suyu pil verir.",
  "Sürücü bağlanır: motor pili ayrı, GND'ler ortak. motorSur(hiz) fonksiyonu –255 ile 255 arası çalışır.",
  "Potansiyometreyle hız deneyi: Motor hangi PWM değerinde dönmeye başlıyor? Üç kademeli vantilatör yapılır."],
 "Hazır bağlantı şeması; yalnız hız sayıları değiştirilir.", "Yumuşak kalkış ekler (hız yavaş yavaş artar).",
 "Çalışan üç kademe; ortak GND'nin nedenini açıklar.", "Motor asla doğrudan pine bağlanmaz. Pervane yumuşak malzemeden olur, uzun saç toplanır. Pil kısa devre edilmez.",
 "Evde motorlu beş alet bul; hangisinde hız ayarı var?", "DC motor sürücü ve ayrı güçle çalıştırıldı, PWM ile üç kademeli vantilatör yapıldı.",
 "Arduino UNO, L298N/L9110 sürücü, DC motor, pil yatağı, potansiyometre",
 arduino_code="""// Hafta 18: Sürücü ile yön ve hız kontrolü (motor pili ayrı, GND ortak)
const int HIZ_PIN = 5;        // ENA (PWM)
const int YON1 = 7, YON2 = 8; // IN1, IN2

void motorSur(int hiz) {      // -255 (geri) ... 0 (dur) ... 255 (ileri)
  hiz = constrain(hiz, -255, 255);
  digitalWrite(YON1, hiz > 0 ? HIGH : LOW);
  digitalWrite(YON2, hiz < 0 ? HIGH : LOW);
  analogWrite(HIZ_PIN, abs(hiz));
}

void setup() {
  pinMode(HIZ_PIN, OUTPUT);
  pinMode(YON1, OUTPUT);
  pinMode(YON2, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int pot = analogRead(A0);
  int kademe = constrain(map(pot, 0, 1000, 0, 4), 0, 3);
  const int hizlar[] = {0, 120, 180, 255};
  motorSur(hizlar[kademe]);
  Serial.println(kademe);
  delay(50);
}"""))

A(H(19, "Adım Adım Kesinlik: Step Motorlu Döner Tepsi", "Arduino IDE · 28BYJ-48 + ULN2003",
 "Step motorun adım sayısını açıya çevirir; konumu değişkende tutup istenen bölmeye gider.",
 "RK2.2.2 · RK2.3.1", "3. hafta encoder; 1. Seviye 7. hafta (açı)",
 "3. Seviye 11. hafta konum hesabı",
 ["Üç motor karşılaştırma tablosu doldurulur: servo, DC, step. Hangisi konumunu bilir, hangisi güçlü, hangisi sürekli döner?",
  "Bir tur 2048 adım: 90 derece kaç adımdır? Oran hesabı yapılır ve cetvelle doğrulanır.",
  "Dört bölmeli ilaç/boncuk tepsisi modeli: '3. bölmeye git' komutu en kısa yönden döner."],
 "Açı–adım tablosu hazır, eksikler doldurulur.", "Sekiz bölme ve geri dönüşte hata birikimini ölçer.",
 "Dört bölmenin her birine en çok 5 derece hatayla gider.", "Tepsi yalnız modeldir, gerçek ilaç konmaz. Step motor uzun beklerse ısınır; işi bitince akımı kesilir.",
 "3B yazıcı ya da tarayıcıda neden step motor var, araştır.", "Step motorla adım–açı hesabı yapıldı, döner tepsi modeli kodlandı.",
 "Arduino UNO, 28BYJ-48, ULN2003, karton tepsi, açıölçer",
 arduino_code="""// Hafta 19: Dört bölmeli döner tepsi. Seri Monitöre 1-4 yaz.
#include <Stepper.h>
const int TUR = 2048;                 // 28BYJ-48 için bir tur
Stepper motor(TUR, 8, 10, 9, 11);     // ULN2003: IN1, IN3, IN2, IN4 sırası
int bolme = 0;                        // 0..3, açılışta 1. bölmede kabul edilir

void akimiKes() {                     // beklerken ısınmasın
  for (int p = 8; p <= 11; p++) digitalWrite(p, LOW);
}

void bolmeyeGit(int hedef) {
  int fark = hedef - bolme;
  if (fark > 2) fark -= 4;            // en kısa yönü seç
  if (fark < -2) fark += 4;
  motor.step(fark * (TUR / 4));
  bolme = hedef;
  akimiKes();
}

void setup() {
  motor.setSpeed(10);                 // dakikada 10 tur
  Serial.begin(9600);
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c >= '1' && c <= '4') {
      bolmeyeGit(c - '1');
      Serial.print("Bolme: ");
      Serial.println(c);
    }
  }
}"""))

A(H(20, "Sınıfın Hava İstasyonu: DHT11 ve LCD Ekran", "Arduino IDE · DHT11 + 16×2 LCD",
 "Kütüphane kullanarak sıcaklık ve nemi okur, LCD'de gösterir; hatalı okumayı fark edip bildirir.",
 "RK2.2.2 · RK2.3.1", "2. hafta ekranla bilgi verme; 13. hafta millis()",
 "22. hafta veri günlüğü; 3. Seviye 18. hafta bağlı cihazlar",
 ["Kütüphane nedir? Başkasının yazdığı ve açıkladığı fonksiyonlar. DHT kütüphanesi eklenir, değer seri monitörde okunur.",
  "LCD bağlanır (6 veri kablosu, kontrast potansiyometresi). Önce 'Merhaba', sonra ölçüm yazılır.",
  "Sensör kablosu çekilir: Ekran yalan mı söylüyor? 'Sensör yok' uyarısı eklenir. Oda üç noktada ölçülür."],
 "LCD hazır bağlı verilir.", "Rahat, sıcak ve nemli için ekranda kendi simgesini oluşturur.",
 "Doğru ölçüm, hata mesajı ve üç noktalı ölçüm tablosu.", "LCD kabloları çoktur; öğretmen kontrolünden önce güç verilmez.",
 "Üç gün evin sıcaklığını tahmin et, sonra ölç.", "DHT11 değerleri LCD'de gösterildi, sensör hatası uyarısı eklendi.",
 "Arduino UNO, DHT11, 16×2 LCD, potansiyometre, breadboard",
 arduino_code="""// Hafta 20: Sınıf hava istasyonu (Adafruit "DHT sensor library")
#include <LiquidCrystal.h>
#include <DHT.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);   // RS, E, D4, D5, D6, D7
DHT dht(7, DHT11);
unsigned long onceki = 0;

void setup() {
  lcd.begin(16, 2);
  dht.begin();
  lcd.print("Hava istasyonu");
}

void loop() {
  if (millis() - onceki < 2000) return;  // DHT11 yavaştır, 2 sn'de bir oku
  onceki = millis();
  float sicaklik = dht.readTemperature();
  float nem = dht.readHumidity();
  lcd.clear();
  if (isnan(sicaklik) || isnan(nem)) {
    lcd.print("Sensor yok!");
    return;
  }
  lcd.print("Sicaklik ");
  lcd.print(sicaklik, 1);
  lcd.print(" C");
  lcd.setCursor(0, 1);
  lcd.print("Nem      %");
  lcd.print(nem, 0);
}"""))

A(H(21, "Suyu Boşa Harcamayan Saksı", "Arduino IDE · nem sensörü + pompa",
 "Toprak nemini kalibre eder; pompayı süre sınırıyla çalıştırarak su israfını ve taşmayı önler.",
 "RK2.4.1 · RK2.3.2", "12. hafta iki eşik; 18. hafta motor sürücü",
 "24. hafta durum makinesi; 3. Seviye 30. hafta güvenli durma",
 ["Kuru, nemli ve ıslak toprakta ölçüm yapılır. Hangi sayı kuru demek? Her sensör için ayrı kalibrasyon yazılır.",
  "Tehlikeli soru: Sensör toprağın dışına çıkarsa ne olur? Pompa hiç durmaz! 3 saniye sınırı ve suyun emilmesi için bekleme eklenir.",
  "Sistem bardakla ölçülür: Elle sulama ve otomatik sulama kaç ml kullanıyor?"],
 "Pompa yerine LED ile aynı mantığı kurar.", "Günde en çok 3 sulama sınırı ve boş depo uyarısı ekler.",
 "Kalibrasyon tablosu; sensör çıkarılınca pompanın durduğunu gösterir.", "Su elektronikten uzak ve alçakta durur; taşma tepsisi kullanılır; dökülmede önce güç kesilir.",
 "Evde bir gün boyunca boşa akan suyu gözle, bir öneri yaz.", "Toprak nemi kalibre edildi, süre sınırlı otomatik sulama yapıldı.",
 "Arduino UNO, nem sensörü, sürücü/MOSFET modülü, mini pompa, pil, saksı",
 arduino_code="""// Hafta 21: Süre sınırlı sulama. Bu sensörde KURU toprak BÜYÜK sayı verir;
// kendi sensöründe önce ölç, gerekirse işareti çevir.
const int NEM = A0;
const int POMPA = 5;                          // sürücü ya da MOSFET modülü girişi
const int KURU = 700;                         // kendi kalibrasyonun
const unsigned long SULAMA = 3000;            // en çok 3 sn su
const unsigned long EMILME = 60000;           // sonra 60 sn bekle
unsigned long baslangic = 0;
bool suluyor = false, bekliyor = false;

void setup() {
  pinMode(POMPA, OUTPUT);
  digitalWrite(POMPA, LOW);
  Serial.begin(9600);
}

void loop() {
  unsigned long simdi = millis();
  int nem = analogRead(NEM);
  if (suluyor && simdi - baslangic >= SULAMA) {     // süre doldu: her durumda dur
    digitalWrite(POMPA, LOW);
    suluyor = false;
    bekliyor = true;
    baslangic = simdi;
  } else if (bekliyor && simdi - baslangic >= EMILME) {
    bekliyor = false;
  } else if (!suluyor && !bekliyor && nem > KURU) {
    digitalWrite(POMPA, HIGH);
    suluyor = true;
    baslangic = simdi;
  }
}"""))

A(H(22, "Veri Dedektifi: Ölç, Kaydet, Grafiğe Dök", "Arduino + hesap tablosu",
 "Sensör verisini düzenli kaydeder, tabloya aktarır, grafik çizer ve veriden bir sonuç çıkarır.",
 "RK2.3.1 · YZU1.3.1", "11. hafta ortalama; 20. hafta ölçüm",
 "25–26. haftalar (veriyle öğrenen makine); 3. Seviye 19. hafta veri analizi",
 ["Araştırma sorusu yazılır: 'Perde kapanınca sıcaklık ne kadar değişir?' Tahmin deftere geçer.",
  "Kod virgüllü satır yazar (süre, ışık, sıcaklık). 10 dakikalık kayıt alınır, tabloya yapıştırılır.",
  "Çizgi grafik çizilir. Eksen adı ve birimi yazılır. Sonuç cümlesi: 'Verime göre …'. Bozuk veri silinmez, işaretlenir."],
 "Hazır veri dosyasıyla grafik çizer.", "İki değişkeni aynı grafikte gösterip birlikte değişip değişmediklerini tartışır.",
 "Etiketli grafik ve veriye dayanan bir cümle.", "Kişilerle ilgili veri (kimin ne zaman geldiği gibi) toplanmaz.",
 "Haberde gördüğün bir grafiğin eksenlerini oku.", "Sensör verisi kaydedildi, grafiğe döküldü ve sonuç yazıldı.",
 "Arduino UNO, LDR, DHT11, bilgisayar",
 arduino_code="""// Hafta 22: Veri günlüğü. Çıktıyı kopyala, hesap tablosuna yapıştır.
#include <DHT.h>
DHT dht(7, DHT11);
unsigned long onceki = 0;
const unsigned long ARALIK = 5000;     // 5 saniyede bir satır

void setup() {
  Serial.begin(9600);
  dht.begin();
  Serial.println("saniye,isik,sicaklik");
}

void loop() {
  if (millis() - onceki < ARALIK) return;
  onceki = millis();
  float t = dht.readTemperature();
  Serial.print(millis() / 1000);
  Serial.print(",");
  Serial.print(analogRead(A0));
  Serial.print(",");
  if (isnan(t)) Serial.println("hata");
  else Serial.println(t, 1);
}"""))

A(H(23, "Görünmez Işıkla Konuşmak: Kızılötesi Kumanda", "Arduino IDE · IR alıcı",
 "Kumanda kodlarını okur, anlamlı isimlerle eşler ve RGB lambayı uzaktan kontrol eder.",
 "RK2.2.2 · RK2.3.1", "2. hafta menü; 1. Seviye 6. hafta (tuş ve hareket)",
 "3. Seviye 18. hafta kablosuz iletişim ve güvenlik",
 ["Şifre oyunu: El feneriyle kısa/uzun sinyal gönder, karşı takım çözsün. Protokol nedir?",
  "Her tuşun kodu seri monitörden okunup tabloya yazılır. Kendi kumandanın kodları koda işlenir.",
  "RGB lamba üç tuşla renk, iki tuşla parlaklık değiştirir. Soru: Komşu takımın kumandası bizim lambayı da açıyor. Neden?"],
 "Yalnız iki tuş ve iki renk.", "Doğru tuş sırası girilince açılan kilit yapar.",
 "Tuş–kod tablosu ve en az üç çalışan komut.", "IR kumanda göze yakından tutulmaz; lazer modülü kullanılmaz.",
 "Evde kablosuz çalışan beş alet bul; ışık mı, radyo dalgası mı kullanıyor?", "IR kumanda kodları okundu, RGB lamba uzaktan kontrol edildi.",
 "Arduino UNO, IR alıcı, kumanda, RGB LED, 3 direnç",
 arduino_code="""// Hafta 23: IR kumanda ile RGB (IRremote 4.x). Ortak katotlu RGB LED.
#include <IRremote.hpp>
const int ALICI = 2, R = 5, G = 6, B = 9;

// Kendi kumandanın kodlarını Seri Monitörden okuyup buraya yaz:
const int TUS_KIRMIZI = 0x45, TUS_YESIL = 0x46, TUS_KAPAT = 0x47;

void renk(int r, int g, int b) {
  analogWrite(R, r); analogWrite(G, g); analogWrite(B, b);
}

void setup() {
  Serial.begin(9600);
  pinMode(R, OUTPUT); pinMode(G, OUTPUT); pinMode(B, OUTPUT);
  IrReceiver.begin(ALICI, DISABLE_LED_FEEDBACK);
}

void loop() {
  if (!IrReceiver.decode()) return;
  int kod = IrReceiver.decodedIRData.command;
  Serial.println(kod, HEX);
  if (kod == TUS_KIRMIZI) renk(255, 0, 0);
  else if (kod == TUS_YESIL) renk(0, 255, 0);
  else if (kod == TUS_KAPAT) renk(0, 0, 0);
  IrReceiver.resume();
}"""))

A(H(24, "Modül Görevi: Dört Durumlu Akıllı Alarm", "Arduino IDE · durum makinesi",
 "Bir sistemi durumlara ayırır, geçişleri çizer ve enum ile switch kullanarak kodlar.",
 "RK2.4.1 · RK2.3.1 · RK2.3.2", "1. Seviye 7. hafta (durum bayrağı), 26. hafta (PIR alarmı), bu yıl 2 ve 13. haftalar",
 "3. Seviye 4. haftadan itibaren tüm ürün kodları",
 ["Turnike ve trafik lambası çizilir: Kaç durumu var, hangi olayla değişiyor? Durum–geçiş çizimi yapılır.",
  "Alarm: kapalı → kuruluyor (10 sn çıkış süresi) → nöbette → çalıyor. Her durum tek iş yapar.",
  "Test: Her ok en az bir kez denenir. Takımlar birbirinin alarmını kandırmaya çalışır, açık bulan yazar."],
 "Üç durumla başlar; çizimde oklar hazırdır.", "Alarm 30 saniye sonra kendiliğinden nöbete döner ya da şifreyle susar.",
 "Durum çizimi ile kod birebir uyuşur; bütün geçişler test edilmiştir.", "Buzzer süresi sınırlıdır; PIR sensörü 1 dakika ısınma süresi ister.",
 "Asansörün durumlarını ve geçişlerini çiz.", "Durum makinesi çizildi, dört durumlu akıllı alarm kodlandı ve test edildi.",
 "Arduino UNO, PIR, buzzer, buton, 2 LED",
 arduino_code="""// Hafta 24: Durum makinesi ile alarm
enum Durum { KAPALI, KURULUYOR, NOBETTE, CALIYOR };
Durum durum = KAPALI;
const int BUTON = 2, PIR = 3, YESIL = 8, KIRMIZI = 9, BUZZER = 6;
unsigned long girisZamani = 0;
int oncekiButon = HIGH;

void gec(Durum yeni) {
  durum = yeni;
  girisZamani = millis();
  noTone(BUZZER);
  digitalWrite(YESIL, yeni == KAPALI);
  digitalWrite(KIRMIZI, yeni == NOBETTE || yeni == CALIYOR);
}

bool butonaBasildi() {
  int simdi = digitalRead(BUTON);
  bool basildi = (oncekiButon == HIGH && simdi == LOW);
  oncekiButon = simdi;
  delay(10);                       // buton titremesini atla
  return basildi;
}

void setup() {
  pinMode(BUTON, INPUT_PULLUP);
  pinMode(PIR, INPUT);
  pinMode(YESIL, OUTPUT);
  pinMode(KIRMIZI, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  gec(KAPALI);
}

void loop() {
  bool basildi = butonaBasildi();
  switch (durum) {
    case KAPALI:
      if (basildi) gec(KURULUYOR);
      break;
    case KURULUYOR:                // odadan çıkmak için 10 saniye
      if (basildi) gec(KAPALI);
      else if (millis() - girisZamani >= 10000) gec(NOBETTE);
      break;
    case NOBETTE:
      if (basildi) gec(KAPALI);
      else if (digitalRead(PIR) == HIGH) gec(CALIYOR);
      break;
    case CALIYOR:
      tone(BUZZER, (millis() / 300) % 2 ? 900 : 1300);
      if (basildi) gec(KAPALI);
      break;
  }
}"""))

A(H(25, "Kural mı, Örnek mi? Makine Nasıl Öğrenir?", "Bilgisayarsız + Makineye Öğret",
 "Kurala dayalı program ile veriden öğrenen modeli ayırt eder; robotik sistemlerde yapay zekâ kullanımını sınıflandırır.",
 "RK2.1.1 · YZU1.1.1 · YZU1.1.2", "22. hafta veri; 1. Seviyedeki tüm 'eğer' kuralları",
 "26. hafta model eğitme; 3. Seviye 20. hafta makine öğrenmesi",
 ["Yarışma: 'Kedi mi köpek mi?' için kural yaz. Kurallar hep açık verir. Sonra örnek kartlardan ayırmayı dene.",
  "İnsan yapay sinir: Üç öğrenci oy verir, dördüncü toplar. Yanlış çıkınca oyların ağırlığı değiştirilir.",
  "Kart ayırma: otomatik kapı, robot süpürge, plaka tanıma, sohbet robotu, termostat. Hangisi kural, hangisi öğrenen sistem, hangisi ikisi birden?"],
 "Altı kart ve ipucu soruları.", "Bir robot süpürgenin hangi işinin kuralla, hangisinin öğrenmeyle yapılabileceğini çizer.",
 "Kartları doğru ayırır ve iki örneğin gerekçesini söyler.", "Çocukların kendi yüz ve ses kayıtları bu derste kullanılmaz.",
 "Bir uygulamanın sana neyi önerdiğini gözle; hangi veriye bakıyor olabilir?", "Kurala dayalı ve öğrenen sistemler karşılaştırıldı, robotikteki örnekler sınıflandırıldı.",
 "Resim kartları, bilgisayar"))

A(H(26, "Kendi Modelini Eğit: Veri, Test ve Haksız Model", "Makine öğrenmesi aracı",
 "Dengeli veri toplar, modeli eğitir, ayrılmış test örnekleriyle ölçer ve yanlılığı fark eder.",
 "YZU1.3.1 · YZU1.3.2 · RK2.1.2", "25. hafta; 5. hafta (ölçmeden eşik yazma)",
 "27. hafta; 3. Seviye 20–21. haftalar",
 ["Nesne sınıfları seçilir (kalem, silgi, boş masa). Her sınıftan 30 örnek, 10'u test için ayrılır ve eğitime katılmaz.",
  "Model eğitilir, test tablosu doldurulur: kaç doğru, hangisini karıştırıyor?",
  "Bilerek haksız model: Yalnız mavi kalemle eğit, kırmızı kalem göster. Neden yanıldı? Veri çeşitlendirilip yeniden ölçülür."],
 "İki sınıfla ve hazır görsellerle çalışır.", "Örnek sayısı 5, 15, 30 iken doğruluğu grafiğe döker.",
 "Test tablosu ve 'modelim şurada yanılıyor' cümlesi.", "Yalnız nesne görüntüsü kullanılır; yüz ve isim kullanılmaz. Çalışma öğretmen hesabında, görüntüyü buluta yüklemeyen modda yapılır.",
 "Senin sınıfını tanıyacak bir model için hangi örnekler eksik kalırdı?", "Nesne tanıma modeli eğitildi, test edildi ve veri yanlılığı incelendi.",
 "Bilgisayar, kamera, çeşitli nesneler"))

A(H(27, "Model Söyler, Robot Karar Verir", "mBlock + mBot2 + model",
 "Model sonucunu güven eşiğiyle kullanarak robotu yönlendirir; model emin değilken güvenli davranış seçer.",
 "RK2.1.3 · RK2.4.2 · YZU1.2.3", "26. hafta model; 4. hafta karar; 24. hafta durumlar",
 "3. Seviye 21. hafta modeli cihaza taşıma",
 ["Kart göster, robot yönelsin: Önce model yalnız ekrana yazar. Yanlış ve kararsız anlar gözlenir.",
  "Kural: Güven %80'in altındaysa dur ve sor. Üst üste üç aynı sonuç gelmeden hareket etme.",
  "Geri dönüşüm görevi: Robot nesneye göre plastik ya da kâğıt bölgesine gider. 20 denemelik sonuç tablosu tutulur."],
 "Tek komutlu (dur/ilerle) model.", "Güven eşiğini %60, %80, %95 yapıp yanlış ve 'emin değilim' sayılarını karşılaştırır.",
 "20 denemelik tablo ve eşik seçiminin gerekçesi.", "Durdurma düğmesi modelden bağımsız çalışır; robot alçak hızda denenir.",
 "Yapay zekânın yanılmasının tehlikeli olacağı bir iş yaz; kim denetlemeli?", "Model sonucu güven eşiğiyle robota bağlandı, geri dönüşüm görevi test edildi.",
 "mBot2, bilgisayar, kamera, nesneler",
 blocks=[["control", "sürekli tekrarla", 0], ["control", "eğer <(güven) < (80)> ise", 1], ["myblocks", "dur", 2], ["looks", "(Emin değilim) göster", 2], ["control", "değilse", 1], ["myblocks", "hedefeGit (sonuc)", 2]]))

A(H(28, "Yapay Zekâya Doğru Soru Sormak ve Cevabı Sınamak", "Öğretmen yönetiminde sohbet aracı",
 "Açık ve bağlamlı istem yazar; alınan kodu ve bilgiyi test ederek doğrular; gizlilik ve dürüstlük kurallarına uyar.",
 "RK2.1.2 · YZU1.1.3 · YZU1.2.1", "26–27. haftalar; 9. hafta hata ayıklama",
 "3. Seviyede araştırma ve kod desteğinin kayıtlı kullanımı",
 ["Aynı iş için üç istem karşılaştırılır. İyi istem: amaç, bağlam (kart, pinler), sınır, istenen biçim.",
  "Araç akıllı tahtada öğretmen hesabıyla kullanılır. Üretilen kod satır satır okunur; içindeki hata bulunmadan yüklenmez.",
  "Sınıf anlaşması yazılır: Kişisel bilgi yazma, test et, anlamadığını kullanma, yardım aldığını defterinde belirt."],
 "Boşluklu istem kalıbı.", "Aynı soruda iki cevabı karşılaştırıp hangisinin doğru olduğunu deneyle gösterir.",
 "İyileştirilmiş istem ve bulduğu en az bir hata ya da eksik.", "Öğrenci kendi hesabını açmaz; ad, okul, fotoğraf ve sağlık bilgisi yazılmaz. Araçların yaş koşuluna uyulur.",
 "Büyüklerinden birine 'cevabı doğrulama' kuralını anlat.", "İstem yazma ve cevabı doğrulama çalışıldı, sınıfın yapay zekâ kullanım anlaşması hazırlandı.",
 "Akıllı tahta, Arduino seti"))

A(H(29, "Bitirme Projesi 1: Gerçek Kullanıcı, Gerçek Sorun", "Mühendislik Defteri",
 "Bir kullanıcıyla konuşur, ölçülebilir üç hedef yazar ve çözüm fikrini seçer.",
 "RK2.4.1 · RK2.4.2", "15. hafta problem cümlesi",
 "3. Seviye 1–3. haftalar (gereksinim ve karar matrisi)",
 ["Görüşme provası: 'Bunu ister misin?' yerine 'En son ne zaman zorlandın?' sorulur. Okuldan ya da evden bir kişiyle görüşülür.",
  "Üç ölçülebilir hedef yazılır: '2 saniye içinde uyarır', '10 denemede 9 doğru', 'tek elle açılır'.",
  "Fikirler çizilir, karar tablosuyla (yarar, yapılabilirlik, malzeme, güvenlik) biri seçilir. Görev dağılımı yapılır."],
 "Hazır görüşme soruları ve hedef örnekleri.", "Benzer iki ürünü inceleyip kendi farkını yazar.",
 "Görüşme notu, üç hedef ve karar tablosu.", "Görüşülen kişinin adı izinsiz yazılmaz.",
 "Fikrini kullanıcıya bir çizimle göster, bir düzeltme al.", "Bitirme projesi için kullanıcı görüşmesi yapıldı, hedefler ve fikir belirlendi.",
 "Defter, kart, kalem"))

A(H(30, "Bitirme Projesi 2: Kutu, Devre ve Kod Bir Arada", "Tinkercad 3D + Arduino/mBot2",
 "3B parça, devre ve kodu ayrı ayrı deneyip tek üründe birleştirir.",
 "RK2.4.1 · RK2.3.1", "17. hafta 3B kol; 24. hafta durum makinesi",
 "3. Seviye 5–6. haftalar (mekanik ve montaj)",
 ["İş bölümü: kutu, devre, kod. Birleştirmeden önce her parça kendi testini geçer.",
  "Kutu ölçülür: kablo çıkışı, USB girişi, havalandırma, vida yeri. Baskı uzun sürecekse karton prototiple ilerlenir.",
  "Birleştirme: Kablolar etiketlenir, fotoğrafı çekilir. İlk tam deneme yapılır ve açık işler listelenir."],
 "Hazır kutu modelini kendi ölçüsüne uyarlar.", "Kodunu ikinci bir takım arkadaşının anlayacağı yorumlarla düzenler.",
 "Çalışan bütünleşik sürüm ve etiketli bağlantı çizimi.", "Lehim ve 3B yazıcı yalnız öğretmen tarafından ya da yanında kullanılır; iyi havalandırılır.",
 "Bağlantı çizimini temize çek.", "3B parça, devre ve kod birleştirildi, ilk tam deneme yapıldı.",
 "Proje malzemeleri, 3B yazıcı/karton"))

A(H(31, "Bitirme Projesi 3: Kullanıcı Denesin, Ben Susayım", "Test tablosu",
 "Ürünü hedeflerine göre ölçer, kullanıcı gözlemi yapar ve kanıta dayalı bir düzeltme uygular.",
 "RK2.3.2 · RK2.4.2", "16. hafta test planı",
 "3. Seviye 29. hafta kullanıcı testi",
 ["Üç hedef 10'ar denemeyle ölçülür ve tabloya yazılır.",
  "Kullanıcı testi: Takım yardım etmeden izler, nerede durakladığını not eder. 'Ben anlatayım' demek yasak.",
  "En çok işe yarayacak tek düzeltme yapılır, aynı test tekrarlanır. Poster taslağı hazırlanır."],
 "5 deneme ve hazır gözlem formu.", "Önce/sonra sonucunu grafikle gösterir.",
 "Hedef tablosu ve önce/sonra karşılaştırması.", "Ürün denenirken öğretmen kabloları ve gücü denetler.",
 "Sunum konuşmanı iki dakikada bitecek şekilde prova et.", "Ürün hedeflerine göre test edildi, kullanıcı gözlemiyle düzeltildi.",
 "Projeler, kronometre, gözlem formu"))

A(H(32, "Mezuniyet Sergisi ve 3. Seviye Kapısı", "Sergi + Portfolyo",
 "Ürününü kanıtlarıyla sunar, gelişimini değerlendirir ve 3. Seviye için bir araştırma sorusu seçer.",
 "RK2.4.1 · RK2.4.2", "1. Seviye 32. hafta; bu yılın portfolyosu",
 "3. Seviye 1. hafta problem avı",
 ["Sergi kurulumu: ürün, poster, test tablosu, defter. 1. Seviye öğrencileri ziyaretçi ve soru soran olur.",
  "Sunumlar ve sorular. Jüri rubrikle bakar; en iyi hata çözümü de ödüllendirilir.",
  "Portfolyo kapanışı: yılın başındaki üç renkli tablo yeniden işaretlenir. 3. Seviyede çalışmak istediğim sorun yazılır."],
 "Sunumu eşiyle ya da kayıtla yapabilir.", "Küçük gruba 10 dakikalık mini atölye verir.",
 "Rubrik, portfolyo ve çıkış ölçütleri listesi.", "Sergi alanında kablo ve pil denetimi yapılır.",
 "Yazın bir problem günlüğü tut: haftada bir satır.", "Bitirme projeleri sergilendi, portfolyolar tamamlandı, 3. Seviye hazırlığı yapıldı.",
 "Projeler, poster, portfolyo"))
