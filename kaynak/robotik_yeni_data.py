# -*- coding: utf-8 -*-
"""Bilgi Evleri · 1. Seviye YENİ TASLAK MÜFREDAT (V2 · 3 Yıllık Dikey Uyumlu · YALNIZCA ÖĞRETMENLER).

Bu dosya yalnızca giriş yapmış öğretmenlerin görebileceği taslak geliştirme
alanını (`robotik-yeni.html` ve `robotik-yeni-1..32.html`) besler.
Öğrencilere açık katalog (`katalog.json` / `02_katalog.sql`) içinde yer almaz.

Tasarım Dayanakları:
  1. 3 Yıllık Dikey Yol Haritası:
       - Yıl 1 (4.–5. Sınıf): 1. Seviye Robotik ve Kodlamaya Giriş (Simülasyon + Yazılım Mühendisliği Temeli)
       - Yıl 2: 2. Seviye Robotik Kodlama (Fiziksel mBot2 + Gerçek Arduino UNO + Seri Port + Sensörler + YZ Prompt)
       - Yıl 3: 3. Seviye Robotik Mühendisliği (4×8 Hafta Ar-Ge, Takım, Maliyet/Fizibilite, Mühendislik Defteri, Yarışmalar)
  2. Referans Öğretmen Arşivi (`microbir-thunkable-scract final öğretmen döküman`):
       - Bebras (Yılanlar ve Merdivenler · En Kısa Yol / BFS)
       - Scratch 3.0 Referans Oyunları: Tren Yolculuğu, Enstrüman Topu, Aman Yumurtalar Kırılmasın!,
         Toz Avcıları (Bölüm 1: Tek Oyunculu), Toz Avcıları (Bölüm 2: Çok Oyunculu), Vampirsavar
       - Micro:bit Referansları: LedKontrolu, SicaklikUyariSistemi, ArabaIleSlalom
"""

ROADMAP_3Y = [
    ("Yıl 1 · 1. Seviye (Bu Taslak)", "4.–5. Sınıf · 32 Hafta (3×40 dk)",
     "Dijital disiplin + Bebras algoritmik düşünme + Fonksiyon/İkiz/Durum bayraklı Scratch 3.0 oyun mühendisliği + Robotik parça odaklı Tinkercad 3D + Tinkercad Circuits Arduino (Seri Port & Analog Giriş dahil!) + Micro:bit + Mini Mühendislik Defteri."),
    ("Yıl 2 · 2. Seviye Robotik Kodlama", "5.–6. Sınıf · 32 Hafta (3×40 dk)",
     "Fiziksel mBot2 (Encoder motor, Quad RGB çizgi izleyen, Bluetooth, Engelden kaçan) + Gerçek Arduino UNO devresi (Seri Port, Potansiyometre, LDR, PIR, HC-SR04, LCD, DHT11, Step, Servo, IR) + Yapay Zekâ Prompt + 3D+Arduino fiziksel proje."),
    ("Yıl 3 · Robotik Mühendisliği", "6.–7. Sınıf · 32 Hafta (4 saat/hf)",
     "4 × 8 haftalık tam Ar-Ge döngüsü: Takım oluşturma, araştırma, maliyet analizi, fizibilite, Ek-1 Mühendislik Defteri, STEM/Maker özgün ürün geliştirme ve ulusal/uluslararası yarışmalar (TEKNOFEST vb.)."),
]

CRITICAL_GAPS_FIXED = [
    ("Özel Bloklar (Fonksiyonlar) ve Kod Parçalama",
     "Eski müfredatta Scratch kodları tek uzun blok yığınıydı; yeni taslakta 8. haftadan itibaren her oyun (Aman Yumurtalar, Toz Avcıları, Vampirsavar) parametreli/parametresiz Özel Bloklar (Bloklarım) ile yazılır — 2. yıl Arduino fonksiyonlarına doğrudan zemin!"),
    ("Seri Monitör ve Analog Giriş (0–1023) Köprüsü",
     "2. Seviye Oturum 4, 6, 7 ve 8'de birden Seri Port, Potansiyometre ve Işık Sensörü (0–1023 ölçekleme) geliyor. Yeni taslağın 25. haftasına 'Seri Monitör & Analog Giriş (Potansiyometre + LDR)' dersi eklendi!"),
    ("Robotik Mekanik 3D Parça Tasarımı",
     "Sadece anahtarlık/sandalye çizmek yerine 20. haftada milimetrik ölçülü 'HC-SR04 Sensör Tutucu / Robot Şasi Aparatı' tasarlanır — 2. ve 3. yıldaki gerçek robot kasalarına hazırlık!"),
    ("Bebras (Bilge Kunduz) & Mini Mühendislik Defteri",
     "3. haftada Bebras 'Yılanlar ve Merdivenler' (en kısa yol / graf düşüncesi) ve 13./30. haftalarda 1 sayfalık 'Mini Mühendislik Defteri' (Problem, Malzeme, Şema, Kod, Test) ile 3. yıl Ek-1 Mühendislik Defteri kültürü 1. yılda başlatılır!"),
]

YENI_MODULES = [
    ("1. Dönem · Modül 1: Dijital Disiplin, Dosya Yönetimi ve Bebras Algoritmik Düşünme", [1, 2, 3, 4]),
    ("1. Dönem · Modül 2: Referans Oyunlarla Scratch 3.0 Yazılım Mühendisliği", [5, 6, 7, 8, 9, 10, 11, 12]),
    ("1. Dönem · Modül 3: Mini Mühendislik Defteri, Bitirme Oyunu ve Fuar", [13, 14, 15, 16]),
    ("2. Dönem · Modül 4: Tinkercad 3D ve Robotik Mekanik Parça Tasarımı", [17, 18, 19, 20, 21]),
    ("2. Dönem · Modül 5: 2. Yıla Köprü Elektronik, Arduino (Analog/Seri Port) ve Micro:bit", [22, 23, 24, 25, 26, 27, 28, 29]),
    ("2. Dönem · Modül 6: Bütünleşik Mini Mühendislik Projesi ve 2. Seviyeye Geçiş", [30, 31, 32]),
]

ARD_SERIAL_ANALOG = """// Hafta 25 (2. Yıla Kritik Köprü): Seri Monitör + Potansiyometre / LDR (Analog 0-1023)
int sensorPin = A0;
int ledPin = 9; // PWM (~) pini

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int okunan = analogRead(sensorPin);      // 0 ile 1023 arası değer
  int parlaklik = map(okunan, 0, 1023, 0, 255); // PWM aralığına ölçekle
  analogWrite(ledPin, parlaklik);

  Serial.print("Okunan: ");
  Serial.print(okunan);
  Serial.print("  |  LED PWM: ");
  Serial.println(parlaklik);
  delay(100);
}"""

ARD_BARIYER = """// Hafta 28: Mesafe + Servo Otomatik Bariyer (2. Yıl Oturum 10'a Köprü)
#include <Servo.h>
Servo bariyer;

void setup() {
  bariyer.attach(7);
  pinMode(5, INPUT); // Buton veya Sensör
  bariyer.write(0);  // Kapalı
}

void loop() {
  if (digitalRead(5) == HIGH) {
    bariyer.write(90); // Açık
    delay(2000);
  } else {
    bariyer.write(0);  // Kapalı
  }
}"""

YENI_WEEKS = [
    {"no": 1, "term": 1, "tool": "Bilgisayar + Atölye", "ref": "MEB TYMM · Temel Donanım/Yazılım",
     "title": "Bilgisayarı Tanıma, Donanım–Yazılım ve Atölye Disiplini",
     "aim": "Bilgisayar donanım-yazılım ayrımını kavramak, güvenli açma/kapama, giriş-çıkış birimleri (sensör = giriş, ekran/motor = çıkış temeli!) ve kendi çalışma klasörünü oluşturmak.",
     "y2_y3": "2. Yıldaki mBot2/Arduino sensör (INPUT) ve motor/LED (OUTPUT) kavramının ilk tohumu burada 'Giriş–İşlem–Çıkış' modeliyle atılır.",
     "flow_120": [
         ("1. Ders (40 dk)", "Tanışma, 3 yıllık robotik yolculuğu haritası (1. Seviye → 2. Seviye Robotlar → 3. Seviye Mühendislik), giriş-işlem-çıkış oyunu."),
         ("2. Ders (40 dk)", "Donanım-yazılım eşleştirme, masaüstünde kendi çalışma klasörü ve 'Scratch / 3D / Devre' alt klasörlerini kurma."),
         ("3. Ders (40 dk)", "Güvenli açma-kapama, tarayıcıda Ders Atölyesi Öğrenci Portfolyosuna ilk giriş (Sınıf Kodu + PIN)."),
     ],
     "notebook": {"kazanim": "Bilgisayarı Giriş-İşlem-Çıkış modeliyle açıklar, donanım-yazılım ayrımını yapar ve çalışma klasörü düzeni kurar.",
                  "etkinlik": "Giriş-işlem-çıkış sınıflandırması, çalışma klasörü hiyerarşisi ve öğrenci portfolyo girişi yapıldı."}},

    {"no": 2, "term": 1, "tool": "Klavye, Fare + Dosya Yönetimi", "ref": "MEB Temel Bilişim",
     "title": "Klavye Kısayolları, Dosya Uzantıları ve Görsel Arşivleme",
     "aim": "Ctrl+C/V/Z/S/D kısayollarını hızla kullanmak; .png (şeffaf kukla), .svg, .sb3 ve .stl uzantılarını tanıyıp indirilen varlıkları arşivlemek.",
     "y2_y3": "Referans oyunlardaki PNG kukla/dekor indirme ve 2. yıldaki .mblock / .ino / .stl dosya yönetimi alışkanlığı burada oturur.",
     "flow_120": [
         ("1. Ders (40 dk)", "Fare sağ/sol tık ve klavye özel tuşları (Shift, AltGr, Ctrl, Enter, Backspace)."),
         ("2. Ders (40 dk)", "Kısayol yarışı (Ctrl+C, V, Z, S, A) ve JPG vs şeffaf PNG farkı."),
         ("3. Ders (40 dk)", "Siteden örnek bir dekor ve kukla indirip 'İndirilenler'den kendi klasörüne taşıma provası."),
     ],
     "notebook": {"kazanim": "Temel klavye kısayollarını kullanır; .png, .svg, .sb3 ve .stl dosya uzantılarını ayırt ederek klasörlere arşivler.",
                  "etkinlik": "Kısayol pratiği ve şeffaf PNG görsel indirme/arşivleme uygulaması yapıldı."}},

    {"no": 3, "term": 1, "tool": "Kağıt-Kalem + Bebras Kartı", "ref": "Referans PDF: YilanlarVeMerdivenler.pdf (Bebras)",
     "title": "Bilgisayarla Düşünme: Algoritma ve En Kısa Yol (Bebras)",
     "aim": "Bilgisayarsız (unplugged) algoritmik düşünme, problem parçalama ve Bebras 'Yılanlar ve Merdivenler' göreviyle en kısa yol / akış şeması mantığını kavramak.",
     "y2_y3": "3. Yıl Robotik Mühendisliği'nde strateji ve rota optimizasyonu; 2. yılda çizgi/engel karar akış şeması çizme becerisi.",
     "flow_120": [
         ("1. Ders (40 dk)", "Algoritma nedir? Robot Öğretmen oyunu + adım adım sıralama ve hata ayıklama."),
         ("2. Ders (40 dk)", "Bebras 'Yılanlar ve Merdivenler' (19. hücreden 49'a en az kaç zarla gidilir? Geriye gidip 10→44 merdivenini yakalama şaşırtmacası!)."),
         ("3. Ders (40 dk)", "Başla → İşlem → Karar (Eğer/Değilse) → Bitir akış şeması çizimi."),
     ],
     "code_note": "Bebras Yılanlar ve Merdivenler dersi çocuklara 'ilk akla gelen yol (4 zar) her zaman en iyi algoritma değildir; tüm ihtimalleri sistemli taramak (BFS) 3 zarlık çözümü buldurur!' fikrini oyunla öğretir.",
     "notebook": {"kazanim": "Algoritma, akış şeması ve en kısa yol stratejisini bilgisayarsız Bebras probleminde uygular.",
                  "etkinlik": "Bebras 'Yılanlar ve Merdivenler' en kısa yol problemi çözüldü ve karar akış şemaları çizildi."}},

    {"no": 4, "term": 1, "tool": "Scratch 3.0", "ref": "Scratch 3.0 Koordinat & Varlık Standardı",
     "title": "Scratch 3.0 Arayüzü, X–Y Koordinat Sahnesi ve Kukla/Dekor Yükleme",
     "aim": "Scratch 3.0 arayüzünü, (-240..+240, -180..+180) koordinat düzlemini, 'Kedi kuklasını sil → Dekor/Kukla Yükle → Başlangıç sıfırlama' standardını öğrenmek.",
     "y2_y3": "Tüm 1. dönem referans oyunları 'yeşil bayrakta başlangıç konumu/boyutu/dekoru sıfırla' mühendislik disipliniyle başlar.",
     "flow_120": [
         ("1. Ders (40 dk)", "Scratch 3.0 panelleri, blok renk kodları, X-Y sahne koordinat oyunu."),
         ("2. Ders (40 dk)", "Dışarıdan dekor ve kukla yükleme, boyut/ad düzenleme ve ilk koordinat yolculuğu."),
         ("3. Ders (40 dk)", ".sb3 olarak bilgisayara kaydetme ve Öğrenci Portfolyosuna ilk yükleme provası."),
     ],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında", 0),
         ("motion", "x: (-180) y: (-120) konumuna git", 0),
         ("looks", "(Koordinat yolculuğu başlıyor!) diye (2) saniye konuş", 0),
         ("motion", "(1.5) saniyede x: (0) y: (0) konumuna git", 0),
         ("motion", "(1.5) saniyede x: (160) y: (120) konumuna git", 0),
     ],
     "notebook": {"kazanim": "Scratch 3.0 arayüzünü ve X-Y koordinat sistemini kullanarak harici dekor/kukla yükler ve başlangıç sıfırlaması yapar.",
                  "etkinlik": "Scratch 3.0 X-Y sahnesinde koordinat gezisi kodlandı ve portfolyoya kaydedildi."}},

    {"no": 5, "term": 1, "tool": "Scratch 3.0", "ref": "Referans PDF: TrenYolculugu.pdf (3 Uzaklık Bölgesi · Paralaks)",
     "title": "Katmanlar, Çoklu Kostüm ve İkizlerle Animasyon: Tren Yolculuğu",
     "aim": "Ön/arka katman yönetimi, haber salma ('nesneOlustur'), boş kostüm korumalı ikiz üretimi ve 3 farklı derinlik/hız bölgesiyle paralaks tren manzarası oluşturmak.",
     "y2_y3": "Hız–mesafe orantısı (uzaktaki yavaş `-1.5`, orta `-3`, yakındaki hızlı `-6`) ve kukla kopyalayıp parametre uyarlama alışkanlığı.",
     "sb3_file": "assets/robotik-yeni/h05_tren_yolculugu/trenyolculugu.sb3",
     "assets": [
         {"tur": "Dekor", "ad": "Çöl Manzarası", "dosya": "assets/robotik-yeni/h05_tren_yolculugu/manzara.png", "ipucu": "Dekor Yükle ile sahne arka planına ekle."},
         {"tur": "Kukla", "ad": "Tren Penceresi (Ön Katman)", "dosya": "assets/robotik-yeni/h05_tren_yolculugu/tren.png", "ipucu": "Kukla Yükle ile ekle; 'ön katmanına git' bloğuyla hep en önde durur!"},
         {"tur": "Kukla", "ad": "Kaktüs 1 (Kostüm)", "dosya": "assets/robotik-yeni/h05_tren_yolculugu/kaktus_1.png", "ipucu": "Boş 'Karakter 1' kuklasının Kostümler sekmesine 'Kostüm Yükle' ile ekle."},
         {"tur": "Kukla", "ad": "Kaktüs 2 (Kostüm)", "dosya": "assets/robotik-yeni/h05_tren_yolculugu/kaktus_2.png", "ipucu": "Karakter 1 kostümü olarak ekle."},
         {"tur": "Kukla", "ad": "Kaya 1 (Kostüm)", "dosya": "assets/robotik-yeni/h05_tren_yolculugu/kaya_1.png", "ipucu": "Karakter 1 kostümü olarak ekle."},
         {"tur": "Kukla", "ad": "Çalı 1 (Kostüm)", "dosya": "assets/robotik-yeni/h05_tren_yolculugu/cali_1.png", "ipucu": "Karakter 1 kostümü olarak ekle (diğer 2-3 varyantları da .sb3 içinde hazır)."},
     ],
     "sprite_guides": [
         {"adim": "1. Adım · Sahneyi, Treni ve Çok Kostümlü 'Karakter 1'i Kur", "hedef": "Sahne + Tren + Karakter 1",
          "aciklama": "Kedi kuklasını sil. 'Manzara.png' dekorunu ve 'Tren.png' kuklasını yükle. 'Çizim' ile boş kostümlü 'Karakter 1' oluşturup içine Kaktüs/Kaya/Çalı kostümlerini ekle (kostüm 1 boş kalır!).",
          "blocks": None},
         {"adim": "2. Adım · Tren Kuklası (Ön Katman + Bölge Seçici Haber Salıcı)", "hedef": "Kukla: Tren",
          "aciklama": "Tren hep ön katmanda durur; 0.5–1.3 sn arayla 1–3 arası rastgele 'karakterAlan' seçip 'nesneOlustur' haberini salar:",
          "blocks": [
              ("events", "⚑ yeşil bayrak tıklandığında", 0),
              ("looks", "(ön) katmanına git", 0),
              ("control", "sürekli tekrarla", 0),
              ("control", "((0.5) ile (1.3) arasında rastgele sayı seç) saniye bekle", 1),
              ("variables", "(karakterAlan) değişkenini ((1) ile (3) arasında rastgele sayı seç) yap", 1),
              ("events", "(nesneOlustur) haberini sal", 1),
              ("end", "son", 0),
          ]},
         {"adim": "3. Adım · Karakter 1 (Yakın Bölge: Hız -6) ve Kopyaları (Orta -3, Uzak -1.5)", "hedef": "Kukla: Karakter 1 → Kopyala: Karakter 2 & 3",
          "aciklama": "Yalnızca boş 'kostüm 1' ikiz üretir! Karakter 1 bitince sağ tıkla 2 kopya al: Karakter 2 (alan=2, boyut 40–60, y -50..-12, hız -3) ve Karakter 3 (alan=3, boyut 30–50, y 6..56, hız -1.5):",
          "blocks": [
              ("events", "⚑ yeşil bayrak tıklandığında", 0),
              ("motion", "x konumunu (240) yap", 0),
              ("looks", "(kostüm 1) kılığına geç", 0),
              ("events", "(nesneOlustur) haberi gelince", 0),
              ("control", "eğer <<(kılık [sayı]) = (1)> ve <(karakterAlan) = (1)>> ise", 0),
              ("control", "(kendimin) ikizini yarat", 1),
              ("end", "son", 0),
              ("control", "ikiz olarak başladığımda", 0),
              ("looks", "((2) ile (10) arasında rastgele sayı seç) kılığına geç", 0),
              ("looks", "boyutu ((70) ile (100) arasında rastgele sayı seç) yap", 0),
              ("motion", "y konumunu ((-130) ile (-80) arasında rastgele sayı seç) yap", 0),
              ("looks", "göster", 0),
              ("control", "<(x konumu) < (-238)> olana kadar tekrarla", 0),
              ("motion", "x konumunu (-6) değiştir", 1),
              ("end", "son", 0),
              ("control", "bu ikizi sil", 0),
          ]},
     ],
     "code_note": "Referans TrenYolculugu.pdf tekniği: Boş 'kostüm 1' kontrolü, ikizlerin kendi içinde çoğalıp ekranı dondurmasını önleyen harika bir yazılım mühendisliği desenidir!",
     "flow_120": [
         ("1. Ders (40 dk)", "Paralaks (derinlik) gözlemi: Araba/tren camından yakın ağaçlar hızlı, uzak dağlar neden yavaş geçer? Varlıkları yükleme."),
         ("2. Ders (40 dk)", "Tren haber salıcısı + Karakter 1 ikiz akışını kodlama ve test etme."),
         ("3. Ders (40 dk)", "Karakter 1'i kopyalayıp Karakter 2 ve 3'ün boyut/Y/hız parametrelerini uyarlama."),
     ],
     "notebook": {"kazanim": "Katman sırası, haber salma, çoklu kostüm ve boş-kostüm korumalı ikizlerle 3 derinlikli paralaks animasyonu kodlar.",
                  "etkinlik": "Referans 'Tren Yolculuğu' projesiyle 3 uzaklık bölgeli paralaks çöl animasyonu geliştirildi."}},

    {"no": 6, "term": 1, "tool": "Scratch 3.0", "ref": "Klavye Kontrolü & Renk Çarpışması",
     "title": "Klavye Kontrolü, Koşullar ve Renk Algılama: Akıllı Labirent",
     "aim": "4 yönlü klavye kontrolü, duvar rengi çarpışma algılama ve seviye geçişiyle ilk oyuncu kontrollü oyunu geliştirmek.",
     "y2_y3": "2. Yıldaki mBot2 Bluetooth Joystick (4 yön kontrolü) ve Çizgi İzleyen (renk algılama) mantığına doğrudan hazırlık!",
     "sb3_file": "assets/robotik/hafta08_ilk_labirent.sb3",
     "flow_120": [
         ("1. Ders (40 dk)", "Sensör-karar ilişkisi: Robot çizgiyi, oyun karakteri duvar rengini nasıl anlar?"),
         ("2. Ders (40 dk)", "4 ok tuşu hareketi + damlalık ile duvar rengi çarpışma ve başa dönüş kodu."),
         ("3. Ders (40 dk)", "Hedef yıldız, 2. dekor geçişi ve hareketli engel meydan okuması."),
     ],
     "notebook": {"kazanim": "Klavye algılama, eğer/ise koşulları ve renk çarpışmasıyla seviye geçişli labirent oyunu programlar.",
                  "etkinlik": "4 yön kontrollü ve renk algılamalı Akıllı Labirent oyunu kodlandı."}},

    {"no": 7, "term": 1, "tool": "Scratch 3.0", "ref": "Referans PDF: EnstrumanTopu.pdf (Açı Tarama · Durum Bayrağı 0/1)",
     "title": "Açı Tarama, Kostüm Merkezi ve Durum Bayrağı: Enstrüman Topu",
     "aim": "Kostüm dönme merkezini ayarlamak, `-40°..+40°` açı tarama döngüsü kurmak, `atisYapiliyor` (0/1) durum bayrağı ve ses kütüphanesiyle isabet oyunu kodlamak.",
     "y2_y3": "2. Yıl Servo motor açı tarama (`0°..180°`) ve durum bayrağı (state flag) mantığının birebir aynısı!",
     "sb3_file": "assets/robotik-yeni/h07_enstruman_topu/enstrumantopu.sb3",
     "sprite_guides": [
         {"adim": "1. Adım · Top Kuklasının Dönüş Merkezini (Pivot) Ayarla", "hedef": "Kostümler: Top",
          "aciklama": "EnstrumanTopu.sb3 şablonunu aç veya kuklaları yükle. Top kuklasında Kostümler'e gir, tüm topu seç ve merkez (+) noktasını topun arka ucuna taşı ki namlu sabit eksende dönsün!",
          "blocks": None},
         {"adim": "2. Adım · Top Kuklası (-40° ↔ +40° Tarama + Durum Bayrağı)", "hedef": "Kukla: Top",
          "aciklama": "`atisAcisi` ve `atisYapiliyor` (0: dönüyor, 1: ateş ediyor) değişkenlerini oluştur. Boşluk tuşu `gonder` haberini salar ve topu 0.5 sn sabit tutar:",
          "blocks": [
              ("events", "⚑ yeşil bayrak tıklandığında", 0),
              ("motion", "x: (0) y: (-175) konumuna git", 0),
              ("variables", "(atisYapiliyor) değişkenini (0) yap", 0),
              ("control", "sürekli tekrarla", 0),
              ("control", "<(yön) > (40)> olana kadar tekrarla", 1),
              ("control", "eğer <(atisYapiliyor) = (0)> ise → ↻ (1)° dön · (atisAcisi) = (yön)", 2),
              ("end", "son", 1),
              ("control", "<(yön) < (-40)> olana kadar tekrarla", 1),
              ("control", "eğer <(atisYapiliyor) = (0)> ise → ↺ (1)° dön · (atisAcisi) = (yön)", 2),
              ("end", "son", 1),
              ("end", "son", 0),
              ("events", "(boşluk) tuşuna basılınca → (gonder) haberini sal", 0),
              ("events", "(gonder) haberi gelince", 0),
              ("variables", "(atisYapiliyor) değişkenini (1) yap", 0),
              ("control", "(0.5) saniye bekle", 0),
              ("variables", "(atisYapiliyor) değişkenini (0) yap", 0),
          ]},
         {"adim": "3. Adım · Gülle ve Enstrümanlar (Zil, Gitar, Saksafon, Sürpriz)", "hedef": "Kukla: Gülle + 4 Enstrüman",
          "aciklama": "Gülle `gonder` haberiyle `atisAcisi` yönünde duvar rengine değene kadar 5 adım gider, çarpınca `carptin` haberiyle Top'a dönüp gizlenir. Sürpriz kuklası 1–3 arası rastgele enstrüman sesi çalar!",
          "blocks": [
              ("events", "(gonder) haberi gelince  [Gülle]", 0),
              ("looks", "göster", 0),
              ("motion", "(atisAcisi) yönüne yönel", 0),
              ("control", "<[Duvar Rengi] rengine değiyor mu?> olana kadar tekrarla", 0),
              ("motion", "(5) adım git", 1),
              ("end", "son", 0),
              ("events", "(carptin) haberini sal", 0),
              ("events", "(carptin) haberi gelince → (Top) konumuna git · gizle", 0),
              ("events", "⚑ yeşil bayrak  [Sürpriz Enstrüman]", 0),
              ("control", "sürekli tekrarla", 0),
              ("control", "eğer <(Gülle) değiyor mu?> ise", 1),
              ("sound", "((1) ile (3) arasında rastgele sayı seç) sesini bitene kadar çal", 2),
              ("end", "son", 1),
              ("end", "son", 0),
          ]},
     ],
     "code_note": "Referans EnstrumanTopu.pdf: 'atisYapiliyor = 0 / 1' bayrağı (boolean state), 2. yıl Arduino ve 3. yıl robotik yazılımlarının en temel kontrol tekniğidir!",
     "flow_120": [
         ("1. Ders (40 dk)", "Açı kavramı (-40°..+40°), kostüm dönme merkezi (pivot) ayarı ve durum bayrağı (0/1)."),
         ("2. Ders (40 dk)", "Top ve Gülle kuklalarının senkronize haber salma ('gonder', 'carptin') kodlaması."),
         ("3. Ders (40 dk)", "Zil, Gitar, Saksafon (Ctrl+C/V kod kopyalama!) ve rastgele sesli Sürpriz enstrüman."),
     ],
     "notebook": {"kazanim": "Kostüm dönme merkezini ayarlar, açı tarama döngüsü ve durum bayrağı (0/1) ile sesli hedef vurma oyunu kodlar.",
                  "etkinlik": "Referans 'Enstrüman Topu' oyunu açı tarama, durum değişkeni ve rastgele ses bloğuyla geliştirildi."}},

    {"no": 8, "term": 1, "tool": "Scratch 3.0", "ref": "Referans PDF: AmanYumurtalarKirilmasin.pdf (Özel Bloklar & Matematiksel Hızlanma)",
     "title": "Özel Bloklar (Fonksiyonlar) ve Hızlanan Zorluk: Aman Yumurtalar Kırılmasın!",
     "aim": "Kodu okunabilir alt görevlere (`yumurtaKonumAyarla`, `yumurtaMindereDegdiMi`, `yumurtaYereDegdiMi`) bölerek fare kontrollü ve her 3 puanda hızlanan yakalama oyunu kodlamak.",
     "y2_y3": "Yazılım mühendisliğinde fonksiyonlara ayırma (decomposition) ve `hız = -30 - (puan / 3)` matematiksel ölçekleme (2. Yıl sensör ölçekleme köprüsü!).",
     "sb3_file": "assets/robotik-yeni/h08_aman_yumurtalar/amanyumurtalarkirilmasin.sb3",
     "assets": [
         {"tur": "Dekor", "ad": "Oyun Sonu Dekoru", "dosya": "assets/robotik-yeni/h08_aman_yumurtalar/oyunsonu.png", "ipucu": "Dekor Yükle ile ekle ve adını 'oyun sonu' yap; boş ilk dekorun adını 'oyun ekrani' yap."},
         {"tur": "Kukla", "ad": "Yumurta", "dosya": "assets/robotik-yeni/h08_aman_yumurtalar/yumurta.png", "ipucu": "Kukla Yükle ile ekle. 3 özel bloğu bu kuklaya yazacağız!"},
         {"tur": "Kukla", "ad": "Minder", "dosya": "assets/robotik-yeni/h08_aman_yumurtalar/minder.png", "ipucu": "y = -150 konumunda fare X'ini takip eder."},
     ],
     "sprite_guides": [
         {"adim": "1. Adım · 3 Özel Bloğu (Bloklarım) Yumurta Kuklasında Tanımla", "hedef": "Kukla: Yumurta (Bloklarım)",
          "aciklama": "Kodu spagetti yapmadan 3 temiz fonksiyona böl: `yumurtaKonumAyarla`, `yumurtaMindereDegdiMi`, `yumurtaYereDegdiMi`:",
          "blocks": [
              ("myblocks", "tanımla [yumurtaKonumAyarla]", 0),
              ("motion", "x: ((-200) ile (200) arasında rastgele sayı seç) y: (150) konumuna git", 0),
              ("myblocks", "tanımla [yumurtaMindereDegdiMi]", 0),
              ("control", "eğer <(Minder) değiyor mu?> ise", 0),
              ("variables", "(puan) değişkenini (1) kadar değiştir", 1),
              ("myblocks", "yumurtaKonumAyarla", 1),
              ("end", "son", 0),
              ("myblocks", "tanımla [yumurtaYereDegdiMi]", 0),
              ("control", "eğer <(kenar) değiyor mu?> ise", 0),
              ("looks", "(oyun sonu) dekoruna geç · gizle", 1),
              ("control", "durdur (tümü)", 1),
              ("end", "son", 0),
          ]},
         {"adim": "2. Adım · Yumurta Ana Döngüsü (Her 3 Puanda Hızlanma Formülü!)", "hedef": "Kukla: Yumurta + Minder",
          "aciklama": "Ana döngü özel bloklar sayesinde tertemizdir! Düşme hızı `(-30) - ((puan) / (3))` formülüyle puan arttıkça hızlanır:",
          "blocks": [
              ("events", "⚑ yeşil bayrak tıklandığında  [Yumurta]", 0),
              ("looks", "göster · (oyun ekrani) dekoruna geç", 0),
              ("variables", "(puan) değişkenini (0) yap", 0),
              ("myblocks", "yumurtaKonumAyarla", 0),
              ("control", "sürekli tekrarla", 0),
              ("control", "(0.5) saniye bekle", 1),
              ("motion", "y konumunu ((-30) - ((puan) / (3))) değiştir", 1),
              ("myblocks", "yumurtaMindereDegdiMi", 1),
              ("myblocks", "yumurtaYereDegdiMi", 1),
              ("end", "son", 0),
              ("events", "⚑ yeşil bayrak tıklandığında  [Minder]", 0),
              ("motion", "y konumunu (-150) yap", 0),
              ("control", "sürekli tekrarla → x konumunu (farenin x'i) yap", 0),
          ]},
     ],
     "code_note": "Referans AmanYumurtalarKirilmasin.pdf: Öğrenciler ilk kez bir oyunun tüm mantığını 3 adet anlamlı fonksiyon adına bölerek temiz kod yazma alışkanlığı kazanır!",
     "flow_120": [
         ("1. Ders (40 dk)", "Fonksiyon (Özel Blok) neden gerekir? Bir görevi 3 küçük parçaya bölme ve varlıkları yükleme."),
         ("2. Ders (40 dk)", "3 özel bloğu tanımlama, ana döngüyü ve `-30 - puan/3` hızlanma formülünü yazma."),
         ("3. Ders (40 dk)", "Minder kuklasını bağlama, oyun dengesini test etme ve portfolyoya kaydetme."),
     ],
     "notebook": {"kazanim": "Özel bloklar (fonksiyonlar) ve matematiksel hızlanma formülüyle fare kontrollü yakalama oyunu geliştirir.",
                  "etkinlik": "Referans 'Aman Yumurtalar Kırılmasın!' oyunu 3 özel blok ile modüler biçimde kodlandı."}},

    {"no": 9, "term": 1, "tool": "Scratch 3.0", "ref": "Referans PDF: TozAvcilari.pdf (Parametreli Özel Blok · Mesafe < 80 · Süre)",
     "title": "Parametreli Özel Blok ve Mesafe Algılama: Toz Avcıları (Bölüm 1)",
     "aim": "`tozYerlestir(tozAdedi)` parametreli özel bloğu, üst üste binmeden rastgele yerleşim, mesafe sensörü (`< 80` emiş çekimi) ve 10 saniyelik süreyle Robot Süpürge oyunu yapmak.",
     "y2_y3": "Gerçek otonom robot süpürge algoritması + mesafe eşiği (`< 80`) → 2. Yıl Ultrasonik mesafe sensörü ve parametreli fonksiyonlara birebir temel!",
     "sb3_file": "assets/robotik-yeni/h09_toz_avcilari/tozavcilari.sb3",
     "assets": [
         {"tur": "Dekor", "ad": "Oyun Arka Planı", "dosya": "assets/robotik-yeni/h09_toz_avcilari/arkaplan.png", "ipucu": "Dekor Yükle ile ekle."},
         {"tur": "Kukla", "ad": "Robot Süpürge", "dosya": "assets/robotik-yeni/h09_toz_avcilari/supurge.png", "ipucu": "Yukarı ok basılıysa ileri gider, basılı değilse kendi etrafında 8° döner!"},
         {"tur": "Kukla", "ad": "Toz Taneciği", "dosya": "assets/robotik-yeni/h09_toz_avcilari/toz.png", "ipucu": "tozYerlestir(10) özel bloğuyla üst üste binmeden 10 ikiz üretir."},
     ],
     "sprite_guides": [
         {"adim": "1. Adım · Sahne (10 Saniye Geri Sayım)", "hedef": "Sahne",
          "aciklama": "`kalanSure` değişkenini 10 yap ve 1'den büyük olduğu sürece 1 saniyede bir 1 azalt:",
          "blocks": [
              ("events", "⚑ yeşil bayrak tıklandığında", 0),
              ("variables", "(kalanSure) değişkenini (10) yap", 0),
              ("control", "<(kalanSure) < (1)> olana kadar tekrarla", 0),
              ("control", "(1) saniye bekle", 1),
              ("variables", "(kalanSure) değişkenini (-1) kadar değiştir", 1),
              ("end", "son", 0),
          ]},
         {"adim": "2. Adım · Toz Kuklası (Parametreli `tozYerlestir` + Emiş Çekimi `< 80`)", "hedef": "Kukla: Toz",
          "aciklama": "Tozlar süpürgeye 100 birimden uzak ve birbirine değmeyecek yerlerde doğar; süpürge 80 birimden fazla yaklaşınca ona yönelip çekilir!",
          "blocks": [
              ("myblocks", "tanımla [tozYerlestir (tozAdedi)]", 0),
              ("control", "(tozAdedi) defa tekrarla", 0),
              ("looks", "göster", 1),
              ("control", "<<(Supurge) mesafesi > (100)> ve <değil <(Toz) değiyor mu?>>> olana kadar tekrarla → rastgele konuma git", 1),
              ("control", "(kendimin) ikizini yarat", 1),
              ("end", "son", 0),
              ("looks", "gizle", 0),
              ("events", "⚑ yeşil bayrak → (toplananTozSayisi) = 0 · tozYerlestir(10) · (tozlarYerlestirildi) haberini sal", 0),
              ("control", "ikiz olarak başladığımda", 0),
              ("control", "<(Supurge) değiyor mu?> olana kadar tekrarla", 0),
              ("control", "eğer <(Supurge) mesafesi < (80)> ise → (Supurge) yönel · (1) adım git", 1),
              ("end", "son", 0),
              ("variables", "(toplananTozSayisi) değişkenini (1) kadar değiştir", 0),
              ("control", "bu ikizi sil", 0),
              ("events", "(oyunBitti) haberi gelince → bu ikizi sil", 0),
          ]},
         {"adim": "3. Adım · Robot Süpürge (Dön-İlerle Tek Tuş Kontrolü)", "hedef": "Kukla: Süpürge",
          "aciklama": "Yukarı ok basılıysa 5 adım ilerler, bırakılınca 8° dönerek nişan alır! 10 toz toplanınca veya süre bitince `oyunBitti` haberini salar:",
          "blocks": [
              ("events", "⚑ yeşil bayrak → x: (0) y: (-140) konumuna git", 0),
              ("events", "(tozlarYerlestirildi) haberi gelince", 0),
              ("control", "<<(toplananTozSayisi) = (10)> veya <(kalanSure) < (1)>> olana kadar tekrarla", 0),
              ("control", "eğer <(yukarı ok) tuşuna basıldı mı?> ise → (5) adım git · değilse → ↻ (8) derece dön", 1),
              ("end", "son", 0),
              ("events", "(oyunBitti) haberini sal", 0),
          ]},
     ],
     "code_note": "Önemli: Haftaya (Oturum 10) sıfırdan başlamayacağız — bu projeyi açıp 2. oyuncuyu ekleyerek Çok Oyunculu Toz Avcıları'na dönüştüreceğiz!",
     "flow_120": [
         ("1. Ders (40 dk)", "Parametreli fonksiyon nedir? `tozYerlestir(10)` yerine `tozYerlestir(21)` çağırabilmenin gücü!"),
         ("2. Ders (40 dk)", "Toz yerleşimi + 80 birim emiş alanı + 10 sn geri sayım kodlaması."),
         ("3. Ders (40 dk)", "Süpürge tek-tuş dön-ilerle mekaniği ve `oyunBitti` ikiz temizliği."),
     ],
     "notebook": {"kazanim": "Parametreli özel blok, mesafe algılama eşiği ve olay haberleşmesiyle robot süpürge oyunu geliştirir.",
                  "etkinlik": "Referans 'Toz Avcıları (Bölüm 1)' oyunu parametreli özel blok ve ikiz emiş mekaniğiyle kodlandı."}},

    {"no": 10, "term": 1, "tool": "Scratch 3.0", "ref": "Referans PDF: TozAvcilariCokOyunculu.pdf (Sarmal Geliştirme · 1P → 2P)",
     "title": "Kod Yeniden Kullanımı ve Çift Kişilik Yarış: Toz Avcıları (Bölüm 2)",
     "aim": "9. haftadaki tek kişilik 'Toz Avcıları' projesini kopyalama ve güncelleme (refactoring) yoluyla 21 toz / ilk 11 toplayan kazanır kuralına sahip 2 kişilik oyuna yükseltmek.",
     "y2_y3": "Mevcut çalışan bir yazılımı bozmadan v2'ye yükseltme (iterative engineering) — 3. Yıl Ar-Ge geliştirme döngüsünün özü!",
     "sb3_file": "assets/robotik-yeni/h10_toz_avcilari_2p/toz_avcilari_cok_oyunculu.sb3",
     "assets": [
         {"tur": "Kukla", "ad": "2. Oyuncu Süpürgesi (W Tuşu)", "dosya": "assets/robotik-yeni/h10_toz_avcilari_2p/supurge2.png", "ipucu": "Supurge kuklasını sağ tıkla kopyala (Supurge2), eski kostümü silip bunu yükle!"},
         {"tur": "Dekor", "ad": "1. Oyuncu Kazandı Dekoru", "dosya": "assets/robotik-yeni/h10_toz_avcilari_2p/oyuncu1kazandi.png", "ipucu": "Dekor Yükle ile ekle (Oyuncu1Kazandi)."},
         {"tur": "Dekor", "ad": "2. Oyuncu Kazandı Dekoru", "dosya": "assets/robotik-yeni/h10_toz_avcilari_2p/oyuncu2kazandi.png", "ipucu": "Dekor Yükle ile ekle (Oyuncu2Kazandi)."},
     ],
     "sprite_guides": [
         {"adim": "1. Adım · Supurge'yi Kopyala → Supurge2 (W Tuşu · Saat Yönü Tersi)", "hedef": "Kukla: Supurge & Supurge2",
          "aciklama": "Supurge (-200, -140, yön 45°), Supurge2 (+200, -140, yön -45°). İkisi de 11 toza ulaşana kadar yarışır; süre kısıtlaması kaldırılır!",
          "blocks": [
              ("events", "⚑ yeşil bayrak  [Supurge2]", 0),
              ("motion", "x: (200) y: (-140) konumuna git · (-45) yönüne yönel · göster", 0),
              ("events", "(tozlarYerlestirildi) haberi gelince", 0),
              ("control", "<(toplananTozSayisi2) = (11)> olana kadar tekrarla", 0),
              ("control", "eğer <(w) tuşuna basıldı mı?> ise → (5) adım git · değilse → ↺ (8) derece dön", 1),
              ("end", "son", 0),
              ("events", "(oyunBitti) haberini sal", 0),
              ("events", "(oyunBitti) haberi gelince → gizle", 0),
          ]},
         {"adim": "2. Adım · Toz (21 Adet) ve Sahne Kazanan Kontrolü", "hedef": "Kukla: Toz + Sahne",
          "aciklama": "`tozYerlestir(21)` çağır (tek rakam olduğu için beraberlik olmaz!). Sahne `oyunBitti` haberinde hangi puan 11 ise o dekoru açar:",
          "blocks": [
              ("events", "⚑ yeşil bayrak  [Toz]", 0),
              ("variables", "(toplananTozSayisi) = 0 · (toplananTozSayisi2) = 0", 0),
              ("myblocks", "tozYerlestir (21)", 0),
              ("events", "(tozlarYerlestirildi) haberini sal", 0),
              ("events", "(oyunBitti) haberi gelince  [Sahne]", 0),
              ("control", "eğer <(toplananTozSayisi) = (11)> ise", 0),
              ("looks", "(Oyuncu1Kazandi) dekoruna geç", 1),
              ("control", "değilse", 0),
              ("looks", "(Oyuncu2Kazandi) dekoruna geç", 1),
              ("end", "son", 0),
          ]},
     ],
     "code_note": "Matematiksel oyun tasarımı incisi: Toplam toz sayısının çift (20) yerine tek (21) seçilmesi, ilk 11'e ulaşanın kesin galip olmasını garantiler!",
     "flow_120": [
         ("1. Ders (40 dk)", "Bölüm 1 projesini açma, kukla kopyalama ve Supurge2 (W tuşu) uyarlaması."),
         ("2. Ders (40 dk)", "Toz kuklasında `tozYerlestir(21)` + adil paralel ikiz bloğu kopyalama."),
         ("3. Ders (40 dk)", "Sahne kazanan dekorları ve eşli 2 kişilik sınıf turnuvası!"),
     ],
     "notebook": {"kazanim": "Mevcut tek oyunculu projeyi kod yeniden kullanımı ve paralel kontrolle çok oyunculu sürüme yükseltir.",
                  "etkinlik": "Toz Avcıları (Bölüm 1) projesi 21 tozlu, W / Yukarı Ok kontrollü 2 kişilik oyuna dönüştürüldü."}},

    {"no": 11, "term": 1, "tool": "Scratch 3.0", "ref": "Referans PDF: Vampirsavar.pdf (Çift İkiz · Fareye Yönelme · 4 Kenar Doğma)",
     "title": "Fareye Yönelme ve Çift İkiz Sistemi: Vampirsavar",
     "aim": "Fareye gitme ile fareye yönelme farkını kavramak; merkezden ateşlenen mermi ikizleri, 4 kenardan (`BolgeSecimi`) doğup kanat çırpan (`KanatCirp`) düşman ikizleriyle aksiyon oyunu kodlamak.",
     "y2_y3": "Çoklu eşzamanlı aktör yönetimi, 4 bölgeli koordinat haritalama ve yönelim (orientation) fiziği — 3. Yıl otonom robot takibine temel!",
     "sb3_file": "assets/robotik-yeni/h11_vampirsavar/vampirsavar.sb3",
     "assets": [
         {"tur": "Dekor", "ad": "Şato Arka Planı", "dosya": "assets/robotik-yeni/h11_vampirsavar/arkaplan.png", "ipucu": "Dekor Yükle ile ekle."},
         {"tur": "Kukla", "ad": "Tabak (Nişancı)", "dosya": "assets/robotik-yeni/h11_vampirsavar/tabak.png", "ipucu": "Merkezde (0,0) sabit durur, fareye yönelir ve tıklayınca Sarımsak ikizi üretir!"},
         {"tur": "Kukla", "ad": "Sarımsak (Mermi)", "dosya": "assets/robotik-yeni/h11_vampirsavar/sarimsak.png", "ipucu": "İkiz olarak Tabak'tan doğup fare yönünde uçar, kenarda silinir."},
         {"tur": "Kukla", "ad": "Vampir (Kostüm 1)", "dosya": "assets/robotik-yeni/h11_vampirsavar/vampir.png", "ipucu": "Kukla olarak ekle."},
         {"tur": "Kukla", "ad": "Vampir (Kostüm 2 - Kanat)", "dosya": "assets/robotik-yeni/h11_vampirsavar/vampir2.png", "ipucu": "DİKKAT: Yeni kukla değil, Vampir kuklasına 'Kostüm Yükle' ile 2. kostüm olarak ekle!"},
     ],
     "sprite_guides": [
         {"adim": "1. Adım · Tabak (Fareye Yönel) ve Sarımsak (Mermi İkizi)", "hedef": "Kukla: Tabak & Sarımsak",
          "aciklama": "Tabak merkeze yerleşir, fareye DÖNER (gitmez!) ve fare tuşuna basınca 0.2 sn arayla Sarımsak ikizi ateşler:",
          "blocks": [
              ("events", "⚑ yeşil bayrak  [Tabak]", 0),
              ("looks", "boyutu (50) % yap · x: (0) y: (0) konumuna git", 0),
              ("control", "sürekli tekrarla", 0),
              ("motion", "(fare imleci) doğru yönel", 1),
              ("control", "eğer <fareye basıldı mı?> ise → (Sarımsak) ikizini yarat · (0.2) sn bekle", 1),
              ("end", "son", 0),
              ("control", "ikiz olarak başladığımda  [Sarımsak]", 0),
              ("motion", "(Tabak) konumuna git · göster · (fare imleci) doğru yönel", 0),
              ("control", "<(kenar) değiyor mu?> olana kadar tekrarla → (10) adım git", 0),
              ("control", "bu ikizi sil", 0),
          ]},
         {"adim": "2. Adım · Vampir (`KanatCirp` ve `BolgeSecimi` 1..4 Özel Blokları)", "hedef": "Kukla: Vampir",
          "aciklama": "`BolgeSecimi` 1–4 arası rastgele kenar seçer (1: üst, 2: sol, 3: alt, 4: sağ). Her ikiz Tabak'a yönelir, `KanatCirp` ile uçar; Sarımsak değerse +1 puan & silinir, Tabak'a değerse oyun biter:",
          "blocks": [
              ("myblocks", "tanımla [KanatCirp]", 0),
              ("control", "(0.05) saniye bekle", 0),
              ("motion", "(3) adım git", 0),
              ("looks", "sonraki kostüm", 0),
              ("myblocks", "tanımla [BolgeSecimi]", 0),
              ("variables", "(bolgeNo) = ((1) ile (4) arasında rastgele sayı seç)", 0),
              ("control", "eğer bolgeNo=1 → y:177 · bolgeNo=2 → x:-240 · bolgeNo=3 → y:-177 · bolgeNo=4 → x:240", 0),
              ("control", "ikiz olarak başladığımda  [Vampir]", 0),
              ("myblocks", "BolgeSecimi", 0),
              ("looks", "göster · (Tabak) doğru yönel", 0),
              ("control", "<(Tabak) değiyor mu?> olana kadar tekrarla", 0),
              ("myblocks", "KanatCirp", 1),
              ("control", "eğer <(Sarımsak) değiyor mu?> ise → (puan) +1 · bu ikizi sil", 1),
              ("end", "son", 0),
              ("looks", "gizle · durdur (tümü)", 0),
          ]},
     ],
     "code_note": "Referans Vampirsavar.pdf: 'fare imlecine git' yerine 'fare imlecine doğru yönel' ayrımı ve iki kuklanın birbirinin ikizini yaratması üst düzey Scratch ustalığıdır!",
     "flow_120": [
         ("1. Ders (40 dk)", "Varlık yükleme (Vampir2'yi kostüm olarak ekleme!) + Tabak & Sarımsak ateşleme mekaniği."),
         ("2. Ders (40 dk)", "KanatCirp ve 4 kenarlı BolgeSecimi özel bloklarını tanımlama."),
         ("3. Ders (40 dk)", "Vampir ikiz döngüsü, puan/bitiş kontrolü ve zorluk dengeleme."),
     ],
     "notebook": {"kazanim": "Fare yönelimi, çift ikiz (mermi + düşman) ve 4 bölgeli kenar doğma fonksiyonlarıyla aksiyon oyunu kodlar.",
                  "etkinlik": "Referans 'Vampirsavar' oyunu KanatCirp ve BolgeSecimi özel bloklarıyla geliştirildi."}},

    {"no": 12, "term": 1, "tool": "Scratch 3.0", "ref": "Remix & Hata Ayıklama (Debug Dedektifi)",
     "title": "Oyun Dengesi, Can Sistemi ve Remix / Debug Atölyesi",
     "aim": "5–11. haftalarda yapılan referans oyunlardan birini seçerek Can sistemi, seviye geçişi veya ses efektleriyle özgünleştirme (Remix) ve sistematik hata ayıklama (Debug) pratiği.",
     "y2_y3": "Mevcut projeyi analiz edip geliştirme ve hata ayıklama disiplini — 2. ve 3. yılda gerçek donanım debug refleksi.",
     "flow_120": [
         ("1. Ders (40 dk)", "Hata Avı: Kasıtlı hatalı 3 Scratch kodunu (sıfırlama eksik, ikiz silinmemiş, yön ters) sınıfça bulup düzeltme."),
         ("2. Ders (40 dk)", "Seçtiği referans oyuna yeni özellik (Can=3, Seviye 2, Bonus nesne) ekleme."),
         ("3. Ders (40 dk)", "Akran testi: 2 Yıldız + 1 Dilek geri bildirimi."),
     ],
     "notebook": {"kazanim": "Mevcut bir Scratch projesindeki mantık hatalarını ayıklar ve yeni oyun mekanikleri ekleyerek geliştirir.",
                  "etkinlik": "Debug Dedektifi hata avı ve referans oyunlardan biri üzerinde Remix geliştirme çalışması yapıldı."}},

    {"no": 13, "term": 1, "tool": "Mini Mühendislik Defteri + Scratch 3.0", "ref": "3. Yıl Ek-1 Mühendislik Defteri (Basitleştirilmiş)",
     "title": "Mini Mühendislik Defteri: 1. Dönem Özgün Oyun Tasarımı",
     "aim": "Kodlamadan önce 1 sayfalık Mini Mühendislik Defteri (Amaç, Kuklalar, Özel Bloklar, Değişkenler, Kazanma/Kaybetme Kuralı) doldurup sahne ve kuklaları hazırlamak.",
     "y2_y3": "3. Yıl Robotik Mühendisliği'nin zorunlu 'Ek-1 Mühendislik Defteri' kültürünün 4.–5. sınıf seviyesindeki ilk adımı!",
     "flow_120": [
         ("1. Ders (40 dk)", "Mini Mühendislik Defteri şablonunu doldurma + başarı kriterleri (En az 1 Özel Blok, 2 Değişken, 1 Haber Salma)."),
         ("2. Ders (40 dk)", "Dekor ve kukla çizimi/yüklenmesi, anlaşılır isimlendirme."),
         ("3. Ders (40 dk)", "30 saniyelik fikir sunumu ve taslak v1'in portfolyoya kaydı."),
     ],
     "notebook": {"kazanim": "Özgün Scratch projesi için tasarım belgesi (Mini Mühendislik Defteri) hazırlar, sahne ve kuklaları planlar.",
                  "etkinlik": "1. dönem bitirme oyunu tasarım kâğıdı dolduruldu ve v1 sahne taslağı oluşturuldu."}},

    {"no": 14, "term": 1, "tool": "Scratch 3.0", "ref": "Özgün Yazılım Geliştirme I",
     "title": "1. Dönem Bitirme Projesi Kodlama I (Çekirdek Mekanik & Özel Bloklar)",
     "aim": "Tasarım belgesine göre oyunun ana hareketini, başlangıç sıfırlamasını, özel bloklarını ve değişkenlerini bağımsız olarak kodlamak.",
     "y2_y3": "Bağımsız algoritma kurma ve aşamalı test (MVP) alışkanlığı.",
     "flow_120": [
         ("1. Ders (40 dk)", "Başlangıç sıfırlama ve ana karakter kontrolünü kodlama."),
         ("2. Ders (40 dk)", "Özel bloklar, ikiz/çarpışma kuralları ve puan/can/süre değişkenleri."),
         ("3. Ders (40 dk)", "Aşamalı test ve v2 sürümünü portfolyoya yükleme."),
     ],
     "notebook": {"kazanim": "Planladığı bitirme projesinin çekirdek hareket, özel blok ve değişken mekaniklerini bağımsız olarak kodlar.",
                  "etkinlik": "1. dönem özgün oyun projesinin ana kodlama aşaması tamamlandı."}},

    {"no": 15, "term": 1, "tool": "Scratch 3.0", "ref": "Özgün Yazılım Geliştirme II & Akran Testi",
     "title": "1. Dönem Bitirme Projesi Kodlama II (Cila, Ses ve Akran Testi)",
     "aim": "Oyuna ses efektleri, talimat ekranı ve kazanma/kaybetme akışını eklemek; akran testiyle hataları temizleyip final sürümünü oluşturmak.",
     "y2_y3": "Kullanıcı testi ve sürüm geliştirme (v1 → v2 → FINAL).",
     "flow_120": [
         ("1. Ders (40 dk)", "Başlangıç yönergesi, sesler ve bitiş dekorları ekleme."),
         ("2. Ders (40 dk)", "Sıra değiştirerek akran testi (Yeşil bayrak 2 kez test, kazanma/kaybetme testi)."),
         ("3. Ders (40 dk)", "Son düzeltmeler ve FINAL .sb3 dosyasının portfolyoya yüklenmesi."),
     ],
     "notebook": {"kazanim": "Akran testi geri bildirimleriyle oyun hatalarını giderir ve sunuma hazır final sürümünü üretir.",
                  "etkinlik": "1. dönem bitirme projelerinde akran testi, hata ayıklama ve final kayıtları tamamlandı."}},

    {"no": 16, "term": 1, "tool": "Scratch 3.0 + Akıllı Tahta", "ref": "1. Dönem Oyun Fuarı",
     "title": "1. Dönem Oyun Fuarı, Sunum ve Portfolyo Değerlendirmesi",
     "aim": "Özgün oyunlarını ve Mini Mühendislik Defterini sınıfına sunmak; 1. dönem yazılım portfolyosunu tamamlamak.",
     "y2_y3": "3. Yıl yarışma/jüri sunumu özgüveninin ilk provası!",
     "flow_120": [
         ("1. Ders (40 dk)", "İlk grup sunumları (2 dk sunum + 1 dk canlı oynanış)."),
         ("2. Ders (40 dk)", "İkinci grup sunumları ve akran rozet oylaması."),
         ("3. Ders (40 dk)", "1. dönem karne/portfolyo değerlendirmesi ve 2. dönem 3D+Robotik tanıtımı."),
     ],
     "notebook": {"kazanim": "Geliştirdiği özgün yazılım projesini teknik kavramlarla akranlarına sunar ve portfolyosunu değerlendirir.",
                  "etkinlik": "1. dönem Oyun Fuarı düzenlenerek tüm öğrenci oyunları sunuldu."}},

    {"no": 17, "term": 2, "tool": "Paint + Kâğıt Eskiz", "ref": "2D Teknik Eskiz & Ölçü Birimleri",
     "title": "2D'den 3D'ye Geçiş: Teknik Eskiz ve Ölçü Birimleri (mm–cm)",
     "aim": "İki boyutlu teknik çizimi (üstten/önden görünüş) Paint ve kâğıt üzerinde yapmak; 1 cm = 10 mm dönüşümünü 3D tasarıma hazırlık olarak kavramak.",
     "y2_y3": "Gerçek sensör (HC-SR04 = 45×20 mm) ve robot parçalarını ölçerek kasa çizme bilinci!",
     "flow_120": [
         ("1. Ders (40 dk)", "2D vs 3D farkı, cetvelle gerçek objeleri mm/cm ölçme etkinliği."),
         ("2. Ders (40 dk)", "Paint ile temel şekiller kullanarak üstten/önden 2D tasarım çizimi."),
         ("3. Ders (40 dk)", "Haftaya 3D basılacak ilk ürünün ölçülü eskizini çıkarma."),
     ],
     "notebook": {"kazanim": "2D ve 3D farkını açıklar, mm-cm dönüşümünü kullanarak temel 2D teknik eskiz oluşturur.",
                  "etkinlik": "Cetvel ölçümü ve Paint üzerinde 2D teknik çizim uygulaması yapıldı."}},

    {"no": 18, "term": 2, "tool": "Tinkercad 3D", "ref": "Tinkercad 3D Arayüz & Eksenler",
     "title": "Tinkercad 3D Temelleri: Izgara, Boyutlandırma ve 3 Eksen Döndürme",
     "aim": "Tinkercad çalışma düzlemi, ViewCube, milimetrik boyutlandırma, X-Y-Z ekseninde döndürme ve 'D' ile zemine oturtmayı kavramak.",
     "y2_y3": "2. Yıl ve 3. Yıl mekanik parça modelleme hızı.",
     "flow_120": [
         ("1. Ders (40 dk)", "Tinkercad giriş, ViewCube ve kamera kontrolleri."),
         ("2. Ders (40 dk)", "Sayısal mm girerek boyutlandırma, 3 eksende döndürme, 'D' tuşu."),
         ("3. Ders (40 dk)", "Ölçülü 3D mini ev/kule uygulaması."),
     ],
     "notebook": {"kazanim": "Tinkercad 3D ortamında nesneleri milimetrik ölçülendirir, 3 eksende döndürür ve çalışma düzlemine hizalar.",
                  "etkinlik": "Tinkercad 3D temel şekiller, sayısal ölçülendirme ve döndürme alıştırmaları yapıldı."}},

    {"no": 19, "term": 2, "tool": "Tinkercad 3D", "ref": "Katı-Delik · Gruplama · Hizalama · Aynalama",
     "title": "Katı–Delik Birleştirme, Gruplandırma, Hizalama (L) ve Aynalama (M)",
     "aim": "Katı ve delik şekillerle oyma/kesme yapmak; Ctrl+G, Ctrl+D, Hizalama (L), Aynalama (M) ve Scribble ile temiz, simetrik 3D modeller üretmek.",
     "y2_y3": "Sensör delikleri ve simetrik tekerlek/kol yuvaları açmanın temel tekniği!",
     "flow_120": [
         ("1. Ders (40 dk)", "Katı + Delik mantığı ile içi oyuk kalemlik/anahtarlık."),
         ("2. Ders (40 dk)", "Hizalama (L) ve Aynalama (M) ile tam simetrik parça üretimi."),
         ("3. Ders (40 dk)", "Scribble ile kişisel amblem ekleme ve Ctrl+G / Ctrl+Shift+G revizyonu."),
     ],
     "notebook": {"kazanim": "Katı-delik, gruplandırma, hizalama ve aynalama araçlarıyla simetrik ve oyuklu 3D modeller oluşturur.",
                  "etkinlik": "Tinkercad 3D'de Hizalama, Aynalama ve Katı-Delik ile simetrik fonksiyonel tasarım yapıldı."}},

    {"no": 20, "term": 2, "tool": "Tinkercad 3D", "ref": "YENİ KÖPRÜ · Robotik Mekanik Parça Tasarımı",
     "title": "Robotik Mekanik Tasarım: Ultrasonik Sensör Tutucu / Robot Aparatı",
     "aim": "Gerçek milimetrik ölçülere (ör. HC-SR04 iki göz çapı 16 mm, merkez arası 26 mm) sadık kalarak robotik sensör tutucu veya kablo düzenleyici aparat tasarlamak.",
     "y2_y3": "DOĞRUDAN 2. ve 3. YIL KÖPRÜSÜ: Öğrenci artık süs eşyası değil, gerçek sensörün içine oturacağı toleranslı mühendislik parçası çizer!",
     "flow_120": [
         ("1. Ders (40 dk)", "Gerçek ultrasonik sensör ve servo boyutlarını inceleme, 'tolerans (+0.5 mm pay)' kavramı!"),
         ("2. Ders (40 dk)", "Tinkercad'de delik silindirler + Hizalama (L) ile HC-SR04 sensör braketi çizimi."),
         ("3. Ders (40 dk)", "Vida/montaj deliği ekleme ve ölçü doğrulama."),
     ],
     "code_note": "Mühendislik kuralı: 16 mm çaplı bir sensör gözünün plastik yuvaya sıkışmadan geçmesi için deliği 16.6 mm (tolerans payı!) açarız.",
     "notebook": {"kazanim": "Gerçek elektronik bileşen ölçülerine ve montaj toleransına uygun 3D robotik mekanik parça tasarlar.",
                  "etkinlik": "HC-SR04 ultrasonik sensör ölçülerine uygun 3D sensör tutucu aparatı Tinkercad'de modellendi."}},

    {"no": 21, "term": 2, "tool": "Tinkercad 3D + Dilimleyici", "ref": "STL · Dilimleme · 3D Yazıcı Güvenliği",
     "title": "3D Dosya Aktarımı (.STL), Dilimleme (Slicing) ve 3D Yazıcı Baskısı",
     "aim": "Modeli baskıya uygunluk açısından kontrol etmek, .STL dışa aktarmak, dilimleyici ayarlarını (katman kalınlığı, dolgu %, destek) ve 3D yazıcı güvenliğini öğrenmek.",
     "y2_y3": "2. Yıl proje haftalarında (Oturum 30–32) ve 3. Yıl prototiplemede kendi parçasını baskıya hazırlama becerisi.",
     "flow_120": [
         ("1. Ders (40 dk)", "Baskı öncesi 3 kontrol: Tabana oturma, çıkıntı açısı, et kalınlığı."),
         ("2. Ders (40 dk)", ".STL dışa aktarma, portfolyoya yükleme ve dilimleyicide katman önizlemesi."),
         ("3. Ders (40 dk)", "3D yazıcı güvenlik kuralları (sıcak nozul/tabla) ve örnek baskı gözlemi."),
     ],
     "notebook": {"kazanim": "3D tasarımları .STL formatında dışa aktarır, dilimleme parametrelerini ve 3D yazıcı güvenlik kurallarını açıklar.",
                  "etkinlik": "Sensör tutucu prototipleri .STL olarak dışa aktarılıp portfolyoya kaydedildi ve dilimleme önizlemesi yapıldı."}},

    {"no": 22, "term": 2, "tool": "Tinkercad Circuits", "ref": "Elektronik Güvenliği & Breadboard",
     "title": "Temel Elektrik, Direnç Güvenliği ve Breadboard İç Bağlantı Mantığı",
     "aim": "Kapalı devre, kutup (+/-), direnç koruma mantığı ve Breadboard yatay/dikey iç bağlantı yollarını kavrayıp çoklu LED devresi kurmak.",
     "y2_y3": "2. Yıl gerçek breadboard üzerinde LED/kart yakmadan güvenli devre kurmanın olmazsa olmaz temeli!",
     "flow_120": [
         ("1. Ders (40 dk)", "Pil, LED (+ uzun / - kısa bacak), 330Ω direnç olmadan ne olur deneyi (Tinkercad'de güvenli patlama simülasyonu!)."),
         ("2. Ders (40 dk)", "Breadboard iç metal yolları (yatay güç rayı vs dikey 5'li sütunlar) ve kısa devre tuzağı."),
         ("3. Ders (40 dk)", "Breadboard üzerinde 4 LED'li ışıklı pano simülasyonu."),
     ],
     "notebook": {"kazanim": "Kapalı devre, direnç koruması ve breadboard iç bağlantı yollarını doğru kullanarak çoklu LED devresi simüle eder.",
                  "etkinlik": "Tinkercad Circuits'te direnç koruması ve breadboard üzerinde çoklu LED dijital pano kuruldu."}},

    {"no": 23, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "Scratch ↔ Arduino Köprüsü · Dijital Çıkış",
     "title": "Arduino UNO Tanıma ve Dijital Çıkış: Trafik Lambası & Karaşimşek",
     "aim": "Arduino UNO pin haritasını (Dijital 0–13, Analog A0–A5, 5V, GND) tanımak; `setup/loop`, `pinMode OUTPUT`, `digitalWrite`, `delay` ile Trafik Lambası ve Karaşimşek yapmak.",
     "y2_y3": "1. Dönem Scratch blokları ↔ 2. Dönem Arduino C++ birebir eşleştirmesi (Blok Sözlüğü köprü tablosu).",
     "flow_120": [
         ("1. Ders (40 dk)", "Arduino UNO pin tanıtımı + Scratch 'yeşil bayrak / sürekli' ↔ Arduino 'setup / loop' köprüsü."),
         ("2. Ders (40 dk)", "Karaşimşek (Pin 3–6) blok + metin kodlaması."),
         ("3. Ders (40 dk)", "3 renkli Trafik Lambası zamanlama uygulaması."),
     ],
     "notebook": {"kazanim": "Arduino UNO pin yapısını tanır; dijital çıkış komutlarıyla Karaşimşek ve Trafik Lambası devrelerini kodlar.",
                  "etkinlik": "Tinkercad Circuits üzerinde Arduino UNO ile Karaşimşek ve Trafik Lambası blok+C++ olarak kodlandı."}},

    {"no": 24, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "Dijital Giriş (INPUT) & if/else",
     "title": "Dijital Giriş ve Karar Yapıları: Buton ile LED & Akıllı Kapı Zili",
     "aim": "`pinMode INPUT`, pull-down direnç (10KΩ), `digitalRead` ve `if / else` yapısıyla buton kontrollü LED ve Buzzer kapı zili yapmak.",
     "y2_y3": "2. Yıl Oturum 5 (Gerçek Arduino Butonla LED) dersinin simülasyon provası!",
     "flow_120": [
         ("1. Ders (40 dk)", "Giriş (INPUT) vs Çıkış (OUTPUT) ve 10KΩ pull-down direncinin parazit önleme görevi."),
         ("2. Ders (40 dk)", "Buton ile LED yakma (Bloklar + C++ `if (digitalRead(5)==1)`)."),
         ("3. Ders (40 dk)", "Buzzer ekleyip melodi çalan Akıllı Kapı Zili geliştirme."),
     ],
     "notebook": {"kazanim": "Arduino dijital giriş pininden buton verisi okur ve if/else karar yapısıyla LED/buzzer çıkışını kontrol eder.",
                  "etkinlik": "Pull-down dirençli buton, LED ve buzzer ile Akıllı Kapı Zili devresi simüle edildi."}},

    {"no": 25, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "YENİ KRİTİK KÖPRÜ · 2. Yıl Oturum 4, 6, 7, 8 Hazırlığı!",
     "title": "Seri Monitör (Serial Port) ve Analog Giriş: Potansiyometre & Işık Sensörü (LDR)",
     "aim": "Dijital (0/1) ile Analog (0–1023) sinyal farkını kavramak; Seri Monitörden sensör değeri okuyup `map()` ile LED parlaklığı ve Akıllı Gece Lambası yapmak.",
     "y2_y3": "KRİTİK 2. YIL KÖPRÜSÜ: 2. Seviye Oturum 4 (mBot Işık Sensörü 0–1023), Oturum 6 (Seri Port & Değişkenler), Oturum 7 (Potansiyometre) ve Oturum 8 (Akıllı Gece Lambası) için eksiksiz temel!",
     "blocks": [
         ("events", "void setup()  [Serial.begin(9600), Pin 9: OUTPUT]", 0),
         ("control", "void loop()  [sürekli tekrarla]", 0),
         ("variables", "(okunan) = analogRead(A0)  [0..1023]", 1),
         ("looks", "Seri Monitöre yazdır (okunan)", 1),
         ("variables", "(parlaklik) = map(okunan, 0, 1023, 0, 255)", 1),
         ("motion", "analogWrite(9, parlaklik)  [PWM Dimmer]", 1),
         ("end", "son", 0),
     ],
     "arduino_code": ARD_SERIAL_ANALOG,
     "code_note": "Eski 1. seviye müfredatta hiç olmayan bu hafta, öğrencinin 2. yılda Seri Port ve Analog 0–1023 kavramlarında zorlanmasını tamamen ortadan kaldırır!",
     "flow_120": [
         ("1. Ders (40 dk)", "Dijital (açık/kapalı anahtar) vs Analog (ses kısma düğmesi / gün ışığı 0–1023) farkı."),
         ("2. Ders (40 dk)", "Potansiyometre + Seri Monitör: Düğmeyi çevirdikçe 0–1023 sayılarının akışını ve PWM LED parlaklığını izleme."),
         ("3. Ders (40 dk)", "LDR (Işık Sensörü) ile karanlıkta otomatik yanan Akıllı Gece Lambası eşik değeri (`< 400`)."),
     ],
     "notebook": {"kazanim": "Dijital ve analog sinyal farkını açıklar; Seri Monitör ile 0-1023 sensör verisi okuyarak PWM LED ve gece lambası kodlar.",
                  "etkinlik": "Potansiyometre ve LDR ışık sensörüyle Seri Monitör ve PWM parlaklık kontrolü simüle edildi."}},

    {"no": 26, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "2. Yıl Oturum 9 (Hırsız Alarmı) Köprüsü",
     "title": "PIR Hareket Sensörü ve Buzzer ile Akıllı Hırsız Alarmı",
     "aim": "PIR kızılötesi hareket sensöründen veri okuyarak hareket algılandığında görsel/işitsel uyarı veren akıllı güvenlik sistemi kurmak.",
     "y2_y3": "2. Yıl Oturum 9 fiziksel Hırsız Alarmı projesine doğrudan hazırlık.",
     "flow_120": [
         ("1. Ders (40 dk)", "PIR sensörü nasıl çalışır? Isı değişimi ve görüş açısı."),
         ("2. Ders (40 dk)", "PIR + Kırmızı/Yeşil LED + Buzzer devresi ve alarm kodu."),
         ("3. Ders (40 dk)", "Seri Monitöre 'HAREKET ALGILANDI!' kaydı düşme ve test."),
     ],
     "notebook": {"kazanim": "PIR hareket sensörü, LED ve buzzer bileşenlerini Arduino ile birleştirerek akıllı güvenlik alarmı kodlar.",
                  "etkinlik": "Tinkercad Circuits üzerinde PIR sensörlü ve Seri Monitör kayıtlı hırsız alarmı simüle edildi."}},

    {"no": 27, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "2. Yıl mBot2 Engelden Kaçan & Park Sensörü Köprüsü",
     "title": "Ultrasonik Mesafe Sensörü (HC-SR04) ve Kademeli Park Sensörü",
     "aim": "Ses dalgasının gidiş-dönüş süresiyle cm cinsinden mesafe ölçmek (`sure / 29.1 / 2`) ve 4 kademeli `if / else if` yapısıyla park sensörü kodlamak.",
     "y2_y3": "2. Yıl Oturum 11 (Park Sensörü) ve Oturum 18 (mBot2 Engelden Kaçan Robot) derslerinin doğrudan algoritmik temeli!",
     "flow_120": [
         ("1. Ders (40 dk)", "Yarasa ekolokasyonu ve HC-SR04 Trig/Echo çalışma prensibi."),
         ("2. Ders (40 dk)", "5 LED + Buzzer devresi ve Seri Monitörde canlı cm ölçümü."),
         ("3. Ders (40 dk)", "4 kademeli if/else if park sensörü testi (<10, <20, <30, <40 cm)."),
     ],
     "notebook": {"kazanim": "HC-SR04 ultrasonik sensör ile santimetre cinsinden mesafe ölçer ve çok kademeli if/else if ile park sensörü kodlar.",
                  "etkinlik": "Ultrasonik mesafe sensörü, 5 LED ve buzzer ile kademeli park sensörü simüle edildi."}},

    {"no": 28, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "2. Yıl Oturum 10 (Otomatik Kapı) & Oturum 24 Köprüsü",
     "title": "DC Motor (PWM Hız) ve Servo Motor (Açı): Otomatik Bariyer Sistemi",
     "aim": "DC motorun yön ve PWM hız kontrolü ile Servo motorun 0°–180° açı kontrolünü kavramak; sensör/buton tetikli Otomatik Otopark Bariyeri kurmak.",
     "y2_y3": "2. Yıl Oturum 10 (Otomatik Kapı), Oturum 24 (Kademeli Vantilatör) ve Oturum 26 (Akıllı Beşik) projelerine tam hazırlık!",
     "arduino_code": ARD_BARIYER,
     "flow_120": [
         ("1. Ders (40 dk)", "DC motor (sürekli dönüş/hız) vs Servo motor (0°–180° hassas açı) farkı."),
         ("2. Ders (40 dk)", "Servo.h kütüphanesiyle Otomatik Bariyer (buton/sensör → 90° aç, 2 sn bekle, 0° kapat)."),
         ("3. Ders (40 dk)", "DC motor `analogWrite` PWM kademeli hız denemesi."),
     ],
     "notebook": {"kazanim": "DC motor hız/yön kontrolü ile Servo motor açı kontrolünü kullanarak otomatik bariyer devresi programlar.",
                  "etkinlik": "Arduino UNO, Servo motor ve sensör/buton ile Otomatik Otopark Bariyeri simüle edildi."}},

    {"no": 29, "term": 2, "tool": "MakeCode / Tinkercad Micro:bit", "ref": "Referans PDF'ler: LedKontrolu.pdf · SicaklikUyariSistemi.pdf · ArabaIleSlalom.pdf",
     "title": "Micro:bit Atölyesi: LED Ekran, Sıcaklık Uyarısı ve Mini Oyun Mantığı",
     "aim": "BBC Micro:bit kartının yerleşik 5×5 LED matrisini, A/B butonlarını, dâhili sıcaklık sensörünü ve GPIO pinlerini MakeCode bloklarıyla programlamak.",
     "y2_y3": "Farklı donanım platformlarına (Scratch → Arduino → Micro:bit → 2. Yıl mBot2!) hızla uyum sağlama esnekliği!",
     "blocks": [
         ("events", "süresiz (forever)  [Sıcaklık Uyarı Sistemi]", 0),
         ("control", "eğer <(sıcaklık °C) > (28)> ise", 1),
         ("looks", "dize göster (SICAK!)", 2),
         ("control", "değilse", 1),
         ("looks", "simge göster [☺ Normal]", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "code_note": "Referans SicaklikUyariSistemi.pdf ve ArabaIleSlalom.pdf'ten uyarlandı: A/B butonlarıyla karakter (sprite) kontrolü 1. dönem Scratch mantığını 5×5 donanım ekranına taşır!",
     "flow_120": [
         ("1. Ders (40 dk)", "Micro:bit tanıtımı, başlangıçta/süresiz farkı ve Türkçe karakter (ASCII) gözlemi."),
         ("2. Ders (40 dk)", "Referans 'Sıcaklık Uyarı Sistemi': Yerleşik sıcaklık sensörü > 28°C uyarısı."),
         ("3. Ders (40 dk)", "Referans 'Araba ile Slalom' / 'Dijital Zar': A-B butonlu mini donanım oyunu."),
     ],
     "notebook": {"kazanim": "BBC Micro:bit'in LED matrisini, butonlarını ve dâhili sıcaklık sensörünü blok tabanlı ortamda programlar.",
                  "etkinlik": "Micro:bit üzerinde Sıcaklık Uyarı Sistemi ve A/B butonlu mini etkileşim uygulaması yapıldı."}},

    {"no": 30, "term": 2, "tool": "Tinkercad 3D + Circuits + Defter", "ref": "3. Yıl Mühendislik Defteri Ön Hazırlık",
     "title": "Bütünleşik Mini Mühendislik Projesi I: Problem, 3D Kasa ve Devre Planı",
     "aim": "Gerçek hayattan bir problem seçmek (Akıllı Otopark, Deprem/Hareket Uyarıcısı, Gece Lambası vb.); Mini Mühendislik Defterini doldurup 3D kasası ile devre şemasını tasarlamak.",
     "y2_y3": "2. Yıl 3D+Arduino entegre projelerinin ve 3. Yıl 4 modüllü Ar-Ge projelerinin tam ölçekli küçük provası!",
     "flow_120": [
         ("1. Ders (40 dk)", "Takım (2 kişi) oluşturma ve Mini Mühendislik Defteri (Problem, Hedef, Malzeme Listesi)."),
         ("2. Ders (40 dk)", "Tinkercad 3D'de ürünün koruyucu dış kasasını ölçülü tasarlama."),
         ("3. Ders (40 dk)", "Tinkercad Circuits'te sensör ve çıkış elemanlarını breadboard'a yerleştirme."),
     ],
     "notebook": {"kazanim": "Günlük yaşam problemine yönelik 3D mekanik kasa ve elektronik devre planını Mühendislik Defterine işler.",
                  "etkinlik": "2. dönem bütünleşik mini mühendislik projesi için takım planı, 3D kasa ve devre şeması hazırlandı."}},

    {"no": 31, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "ref": "Bütünleşik Sistem Kodlama & Test",
     "title": "Bütünleşik Mini Mühendislik Projesi II: Kodlama, Seri Monitör Testi ve Revizyon",
     "aim": "Tasarlanan akıllı devrenin Arduino kodunu yazmak, Seri Monitör ile sensör eşiklerini kalibre etmek ve test sonuçlarını Mini Mühendislik Defterine kaydetmek.",
     "y2_y3": "Deneysel kalibrasyon ve veri okuma disiplini.",
     "flow_120": [
         ("1. Ders (40 dk)", "Arduino blok + C++ kodlaması ve sensör eşik ayarları."),
         ("2. Ders (40 dk)", "Seri Monitörde canlı test, hata ayıklama ve akran kontrolü."),
         ("3. Ders (40 dk)", "3D STL + Tinkercad devre bağlantısını Öğrenci Portfolyosuna kaydetme."),
     ],
     "notebook": {"kazanim": "Tasarladığı akıllı sistemin Arduino yazılımını geliştirir, Seri Monitör ile kalibre eder ve portfolyosuna kaydeder.",
                  "etkinlik": "Bütünleşik projelerin Arduino kodları tamamlandı, test edilerek portfolyoya yüklendi."}},

    {"no": 32, "term": 2, "tool": "Sergi + Portfolyo + 2. Seviye Tanıtımı", "ref": "1. Seviye Mezuniyet → 2. Seviye mBot2 Geçiş",
     "title": "1. Seviye Mezuniyet Sergisi ve 2. Seviye (mBot2 & Gerçek Donanım) Köprüsü",
     "aim": "Yıl boyu üretilen Scratch oyunları, 3D modeller ve Arduino devrelerini sergilemek; 2. Seviye fiziksel mBot2 & Arduino UNO dünyasına hazır olduğunu görmek.",
     "y2_y3": "Öğrencinin 1. Seviye dijital portfolyosu 2. Seviye öğretmenine devredilir — kesintisiz 3 yıllık öğrenme yolculuğu!",
     "flow_120": [
         ("1. Ders (40 dk)", "Mini Mühendislik Projelerinin sunumu ve sergi turu."),
         ("2. Ders (40 dk)", "1. Seviye Portfolyo Karnesi (Katılım %, Konu Hakimiyeti %, Projeler) ve rozet töreni."),
         ("3. Ders (40 dk)", "Gelecek yıl ne yapacağız? Fiziksel mBot2 ve gerçek Arduino UNO canlı demosu!"),
     ],
     "notebook": {"kazanim": "Yıl boyunca ürettiği yazılım, 3D ve elektronik ürünlerini sunar; 2. Seviye fiziksel robotik sürecine geçiş değerlendirmesi yapar.",
                  "etkinlik": "1. Seviye Mezuniyet Sergisi yapıldı, yıllık portfolyolar incelendi ve 2. Seviye mBot2 tanıtımı gerçekleştirildi."}},
]
