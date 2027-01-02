# -*- coding: utf-8 -*-
"""Bilgi Evleri Dersleri · 1. Seviye Robotik ve Kodlamaya Giriş (Aktif Resmî Müfredat · 32 Oturum).
Kaynak: 1.SEVİYE ROBOTİK KODLAMAYA GİRİŞ 2026-2027.docx.
Herkese / öğrencilere açık aktif müfredattır. Yeni geliştirme aşamasındaki
3 yıllık dikey uyumlu taslak müfredat ayrı olarak kaynak/robotik_yeni_data.py
dosyasındadır ve sitede yalnızca giriş yapmış öğretmenlere görünür.
"""
import html as _html
import textwrap
from robotik_varliklar import WEEK_ASSETS, WEEK_GUIDES
from robotik_ornekler_data import ORNEK_OTURUMLAR

MODULES = [
    ("1. Dönem · Temel Bilgisayar Okuryazarlığı ve Algoritma", [1, 2, 3, 4, 5]),
    ("1. Dönem · Scratch 3.0 ile Animasyon ve Oyun Geliştirme", [6, 7, 8, 9, 10, 11, 12, 13]),
    ("1. Dönem · Özgün Oyun Projesi ve Sunum", [14, 15, 16]),
    ("2. Dönem · 2D Çizim ve Tinkercad 3D Tasarım", [17, 18, 19, 20, 21, 22, 23, 24]),
    ("2. Dönem · Temel Elektronik, Arduino ve Micro:bit", [25, 26, 27, 28, 29, 30, 31, 32]),
]


def _satir(metin, en, x, y, boy, ek=""):
    """SVG yazısı kendiliğinden alt satıra inmez: en çok iki satıra böler, sığmayanın sonuna … koyar."""
    l = textwrap.wrap(metin.replace("\n", " "), en)
    if len(l) > 2:
        l = [l[0], textwrap.shorten(" ".join(l[1:]), en, placeholder="…")]
    return "".join(f'<text x="{x}" y="{y + i * (boy + 5)}" font-size="{boy}" fill="#413a32"{ek}>{_html.escape(s)}</text>'
                   for i, s in enumerate(l))


def _svg_card(badge, title, subtitle, accent="#2563eb", soft="#dbeafe", icon="🧩"):
    b = _html.escape(badge)
    t = _html.escape(title[:40])
    return (
        f'<svg viewBox="0 0 560 250" role="img" aria-label="{t}">'
        f'<rect x="18" y="16" width="524" height="218" rx="20" fill="#ffffff" stroke="{accent}" stroke-width="5"/>'
        f'<rect x="18" y="16" width="524" height="50" rx="20" fill="{soft}"/>'
        f'<rect x="18" y="46" width="524" height="20" fill="{soft}"/>'
        f'<text x="44" y="49" font-size="18" font-weight="700" fill="{accent}">{b}</text>'
        f'<text x="74" y="150" text-anchor="middle" font-size="52">{icon}</text>'
        f'<text x="132" y="122" font-size="24" font-weight="700" fill="#16130f">{t}</text>'
        f'{_satir(subtitle, 45, 132, 152, 16)}'
        f'<line x1="132" y1="186" x2="508" y2="186" stroke="#e4ded3" stroke-width="3"/>'
        f'<text x="132" y="212" font-size="14" font-weight="600" fill="{accent}">Bilgi Evleri · 1. Seviye Robotik ve Kodlamaya Giriş</text>'
        f'</svg>'
    )


def _svg_step(step_no, title, hint, term=1):
    accent = "#2563eb" if term == 1 else "#0f766e"
    soft = "#dbeafe" if term == 1 else "#ccfbf1"
    t = _html.escape(title[:40])
    h = _satir(hint, 56, 320, 232, 16, ' text-anchor="middle"')
    icon = "💻" if term == 1 else "⚡"
    return (
        f'<svg viewBox="0 0 640 300" role="img" aria-label="{t}">'
        f'<rect x="52" y="18" width="536" height="264" rx="18" fill="#ffffff" stroke="#16130f" stroke-width="5"/>'
        f'<rect x="52" y="18" width="536" height="54" rx="18" fill="{soft}"/>'
        f'<rect x="52" y="50" width="536" height="22" fill="{soft}"/>'
        f'<circle cx="86" cy="45" r="7" fill="{accent}"/>'
        f'<circle cx="108" cy="45" r="7" fill="{accent}" opacity=".55"/>'
        f'<circle cx="130" cy="45" r="7" fill="{accent}" opacity=".28"/>'
        f'<text x="156" y="52" font-size="18" font-weight="700" fill="{accent}">ADIM {step_no}</text>'
        f'<text x="320" y="142" text-anchor="middle" font-size="54">{icon}</text>'
        f'<text x="320" y="198" text-anchor="middle" font-size="24" font-weight="700" fill="#16130f">{t}</text>'
        f'{h}'
        f'</svg>'
    )


def _icon_for(no):
    if no <= 4: return "🖥️"
    if no == 5: return "🧭"
    if no <= 7: return "🐱"
    if no <= 13: return "🎮"
    if no <= 16: return "🏆"
    if no <= 24: return "🧊"
    if no <= 26: return "💡"
    if no <= 30: return "🚦"
    if no == 31: return "⚙️"
    return "📟"


# Resmi 1. Seviye (2026-2027) Arduino C++ kodlari
ARD_27 = """// Karaşimşek (Pin 3-6)
void setup() {
  pinMode(3, OUTPUT);
  pinMode(4, OUTPUT);
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
}
void loop() {
  for (int p = 3; p <= 6; p++) {
    digitalWrite(p, HIGH);
    delay(200);
    digitalWrite(p, LOW);
    delay(200);
  }
}

// Trafik Lambası (Kırmızı: 1, Sarı: 2, Yeşil: 3)
// void setup() { pinMode(1, OUTPUT); pinMode(2, OUTPUT); pinMode(3, OUTPUT); }
// void loop()  { digitalWrite(1,HIGH); delay(10000); ... }"""

ARD_28 = """// Buton ile LED Yakma (Buton: Pin 5, LED: Pin 3)
void setup() {
  pinMode(5, INPUT);
  pinMode(3, OUTPUT);
}

void loop() {
  if (digitalRead(5) == 1) {
    digitalWrite(3, HIGH);
  } else {
    digitalWrite(3, LOW);
  }
  delay(10);
}"""

ARD_29 = """// Hareket Sensörü (PIR: Pin 5, LED: Pin 3, Buzzer: Pin 4)
void setup() {
  pinMode(5, INPUT);
  pinMode(3, OUTPUT);
  pinMode(4, OUTPUT);
}

void loop() {
  if (digitalRead(5) == 1) {
    digitalWrite(3, HIGH);
    digitalWrite(4, HIGH);
    delay(200);
    digitalWrite(3, LOW);
    digitalWrite(4, LOW);
    delay(200);
  } else {
    digitalWrite(3, LOW);
    digitalWrite(4, LOW);
  }
}"""

ARD_30 = """// Ultrasonik Mesafe Sensörü ile Park Sensörü (Trig: 6, Echo: 7, LED/Buzzer: 8-12)
int trigPin = 6;
int echoPin = 7;
long sure;
long uzaklik;

void setup() {
  for (int p = 8; p <= 12; p++) pinMode(p, OUTPUT);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(5);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  sure = pulseIn(echoPin, HIGH);
  uzaklik = sure / 29.1 / 2;
  Serial.println(uzaklik);

  if (uzaklik < 10) {
    digitalWrite(8, 1); digitalWrite(9, 1); digitalWrite(10, 1); digitalWrite(11, 1); digitalWrite(12, 1);
  } else if (uzaklik < 20) {
    digitalWrite(8, 1); digitalWrite(9, 1); digitalWrite(10, 1); digitalWrite(11, 0); digitalWrite(12, 1);
    delay(100); digitalWrite(12, 0); delay(100);
  } else if (uzaklik < 30) {
    digitalWrite(8, 1); digitalWrite(9, 1); digitalWrite(10, 0); digitalWrite(11, 0); digitalWrite(12, 1);
    delay(300); digitalWrite(12, 0); delay(300);
  } else if (uzaklik < 40) {
    digitalWrite(8, 1); digitalWrite(9, 0); digitalWrite(10, 0); digitalWrite(11, 0); digitalWrite(12, 1);
    delay(600); digitalWrite(12, 0); delay(600);
  } else {
    for (int p = 8; p <= 12; p++) digitalWrite(p, 0);
  }
}"""

ARD_31 = """// DC Motor (Pin 5-6) ve Servo Motor (Pin 7) Kontrolü
#include <Servo.h>
Servo servo_7;

void setup() {
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
  servo_7.attach(7, 500, 2500);
}

void loop() {
  digitalWrite(5, HIGH); digitalWrite(6, LOW);  delay(3000);
  digitalWrite(5, LOW);  digitalWrite(6, HIGH); delay(3000);
  servo_7.write(0);   delay(2000);
  servo_7.write(90);  delay(2000);
  servo_7.write(180); delay(2000);
  analogWrite(5, 100); analogWrite(6, 0);   delay(3000);
  analogWrite(5, 0);   analogWrite(6, 200); delay(3000);
}"""


WEEKS = [
    {"no": 1, "term": 1, "tool": "Bilgisayar + LearningApps", "tool_url": "https://learningapps.org/watch?v=pqfkx04nt17",
     "title": "Bilgisayarı Tanıma",
     "aim": "Bilgisayarı etkili ve verimli şekilde kullanmak, doğru açma/kapama kurallarını bilmek, donanım ve yazılım kavramlarını ayırt etmek.",
     "extra_links": [
         ("Etkinlik 1 (LearningApps)", "https://learningapps.org/watch?v=pqfkx04nt17"),
         ("Etkinlik 2 (LearningApps)", "https://learningapps.org/watch?v=prnoeqokt17"),
         ("Etkinlik 3 (LearningApps)", "https://learningapps.org/watch?v=pj9wtx29n17"),
         ("Etkinlik 4 (LearningApps)", "https://learningapps.org/watch?v=p0zx9j16j18"),
     ],
     "concepts": [
         ("Donanım ve Yazılım", "Bilgisayarın elle tutabildiğimiz parçalarına donanım, içindeki programlara yazılım denir.",
          ["Donanım: Ekran, klavye, fare, kasa, hoparlör.", "Yazılım: Windows, Scratch, Paint, web tarayıcısı."],
          "Ekran donanım mıdır, yazılım mıdır?"),
         ("Sağlıklı ve Doğru Kullanım", "Bilgisayarı güç düğmesinden değil, Başlat > Kapat menüsünden güvenli şekilde kapatırız.",
          ["Doğru oturuş ve ekran mesafesi göz sağlığını korur.", "Günde ekran başında dengeli süre geçirmeliyiz."],
          "Bilgisayarı fişten çekerek kapatırsak ne olabilir?"),
     ],
     "steps": [
         ("Bilgisayarı doğru aç ve masaüstünü incele", "Simgeleri, görev çubuğunu ve Başlat menüsünü bul.", "Görev çubuğu ekranın en altındaki şerittir."),
         ("Donanım ve yazılım parçalarını eşleştir", "Öğrenci köşesindeki 4 LearningApps etkinliğini sırayla tamamla.", "İnternet yoksa masandaki parçaları parmağınla gösterip say."),
         ("Güvenli kapatma provası yap", "Ders sonunda Başlat > Güç > Kapat adımlarını kullan.", "Açık dosyaların varsa önce kaydetmeyi unutma."),
     ],
     "challenge": "Sınıftaki tüm donanım parçalarını say ve hangilerinin giriş, hangilerinin çıkış birimi olduğunu söyle!",
     "debug_tip": "Monitör açılmıyorsa önce ekranın kendi güç düğmesinin ışığına bak.",
     "discussion": ["Bilgisayarı hayatımızdan çıkardığımızda hangi sonuçlarla karşılaşırız?", "Donanım ve yazılım nedir?"],
     "notebook": {"kazanim": "Bilgisayarın temel donanım ve yazılım bileşenlerini ayırt eder, bilgisayarı güvenli şekilde açıp kapatır.",
                  "etkinlik": "Donanım-yazılım beyin fırtınası ve LearningApps etkileşimli eşleştirme etkinlikleri yapıldı."}},

    {"no": 2, "term": 1, "tool": "Bilgisayar + LearningApps", "tool_url": "https://learningapps.org/view4018555",
     "title": "Fare ve Klavye Kullanımı",
     "aim": "Fare sağ/sol tuş özelliklerini ve klavye tuşlarını doğru kullanmak; yeni klasör oluşturmak, klasörün adını ve simgesini değiştirmek.",
     "extra_links": [
         ("Etkinlik 1 (LearningApps)", "https://learningapps.org/view4018555"),
         ("Etkinlik 2 (LearningApps)", "https://learningapps.org/view4268411"),
         ("Etkinlik 3 (LearningApps)", "https://learningapps.org/watch?v=pm3vrsu9n17"),
         ("Etkinlik 4 (LearningApps)", "https://learningapps.org/watch?v=pw8g0eeck19"),
         ("Etkinlik 5 (LearningApps)", "https://learningapps.org/watch?v=pqz5yjfun19"),
     ],
     "concepts": [
         ("Farenin Sağ ve Sol Tuşu", "Sol tuş seçer ve açar (çift tık); sağ tuş ise seçenekler menüsünü açar.",
          ["Sol tek tık: Seç · Sol çift tık: Aç", "Sağ tık: Yeni klasör oluştur, yeniden adlandır, özellikler"],
          "Masaüstünde boş bir yere sağ tıkladığımızda hangi menü açılır?"),
         ("Klasör Yönetimi", "Çalışmalarımızı kaybetmemek için masaüstünde kendi adımızla klasör açarız.",
          ["Sağ Tık > Yeni > Klasör > Adını yaz > Enter", "Sağ Tık > Özellikler > Özelleştir > Simge Değiştir"],
          "Tüm dosyaları tek bir yerde karıştırmadan nasıl düzenli tutabiliriz?"),
     ],
     "steps": [
         ("Kendi çalışma klasörünü oluştur", "Masaüstünde boş yere sağ tıkla → Yeni → Klasör seç ve adını yaz.", "Adını değiştirmek için klasöre sağ tıklayıp 'Yeniden Adlandır' seç."),
         ("Klasörünün simgesini özelleştir", "Klasöre sağ tık → Özellikler → Özelleştir → Simge Değiştir adımlarını uygula.", "Beğendiğin bir simgeyi seçip Tamam ve Uygula'ya bas."),
         ("Klavye ve fare etkinliklerini çöz", "LearningApps üzerindeki fare-klavye alıştırmalarını tamamla.", "Büyük harf için Shift, yeni satır için Enter, silmek için Backspace kullan."),
     ],
     "challenge": "Klasörünün içine 'Scratch_Projelerim' ve 'Gorsellerim' adında 2 alt klasör daha oluştur!",
     "debug_tip": "Klasör adı yazarken yanlışlıkla dışarı tıkladıysan klasörü seçip F2 tuşuna basabilirsin.",
     "discussion": ["Fare ile yaptığımız işlemi klavye ile de yapabilir miyiz?", "Q klavye mi F klavye mi?"],
     "notebook": {"kazanim": "Fare sağ/sol tuş işlevlerini ve temel klavye tuşlarını kullanarak klasör oluşturur, yeniden adlandırır ve düzenler.",
                  "etkinlik": "Masaüstünde öğrenci çalışma klasörleri oluşturuldu, simgeleri değiştirildi ve LearningApps etkinlikleri yapıldı."}},

    {"no": 3, "term": 1, "tool": "Bilgisayar + LearningApps", "tool_url": "https://learningapps.org/watch?v=p4xaa608a16",
     "title": "Kısayol Tuşları",
     "aim": "Klavyedeki özel tuşları ve kısayol tuş kombinasyonlarını (Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+S, Alt+Tab) uygulamalı olarak öğrenmek.",
     "extra_links": [("Kısayol Etkinliği (LearningApps)", "https://learningapps.org/watch?v=p4xaa608a16")],
     "concepts": [
         ("Kısayol Tuşları Nedir?", "Birden fazla tuşa aynı anda basarak uzun işlemleri tek saniyede yapmamızı sağlar.",
          ["Ctrl + C: Kopyala · Ctrl + V: Yapıştır · Ctrl + X: Kes", "Ctrl + Z: Geri Al · Ctrl + S: Kaydet · Ctrl + A: Tümünü Seç"],
          "Yanlışlıkla bir yazıyı veya bloğu sildiğinde hangi kısayol seni kurtarır?"),
     ],
     "steps": [
         ("Klavye haritasını incele", "Ctrl, Shift, Alt, AltGr, Caps Lock, Enter ve Backspace tuşlarını klavyende bul.", "Ctrl ve Shift tuşlarından klavyenin hem sağında hem solunda birer tane vardır."),
         ("Kopyala-Yapıştır-Geri Al uygula", "Not Defteri'ni aç, adını yaz, Ctrl+A → Ctrl+C → Ctrl+V ile 5 kez çoğalt ve Ctrl+Z ile geri al.", "Önce Ctrl tuşuna basılı tut, sonra harf tuşuna bir kez dokun."),
         ("LearningApps kısayol testini tamamla", "Öğrenci köşesindeki kısayol eşleştirme oyununu bitir.", "Her kısayolu yüksek sesle tekrar et."),
     ],
     "challenge": "Fareye hiç dokunmadan Alt+Tab ile açık pencereler arasında geçiş yap!",
     "debug_tip": "@ işareti yapmak için AltGr + Q, büyük harf için Shift tuşunu kullan.",
     "discussion": ["Klavyede bazı tuşlardan neden iki tane vardır?", "Kısayol tuşlarını kullanmak bize ne gibi avantaj sağlar?"],
     "notebook": {"kazanim": "Temel klavye kısayol tuşlarını (kopyala, yapıştır, geri al, kaydet) doğru ve hızlı biçimde kullanır.",
                  "etkinlik": "Klavye tuş haritası incelendi, Not Defteri'nde kısayol uygulamaları ve LearningApps etkinliği yapıldı."}},

    {"no": 4, "term": 1, "tool": "Web Tarayıcı + Dosya Gezgini", "tool_url": "https://learningapps.org/watch?v=ptvvzsow517",
     "title": "Sanal Ortam – Arşivleme",
     "aim": "Web tarayıcılarını güvenli kullanmak, dosya uzantılarını (.jpg, .png, .pdf, .sb3) tanımak, görsel indirip klasörlere arşivlemek.",
     "extra_links": [
         ("Dosya Uzantıları 1 (LearningApps)", "https://learningapps.org/watch?v=ptvvzsow517"),
         ("Dosya Uzantıları 2 (LearningApps)", "https://learningapps.org/watch?v=pqz5yjfun19"),
     ],
     "concepts": [
         ("Dosya Uzantıları", "Dosya adının sonundaki nokta ve harfler dosyanın türünü söyler.",
          [".jpg / .png: Resim dosyaları (PNG şeffaf arka plan destekler!)", ".sb3: Scratch 3.0 proje dosyası · .pdf: Belge · .mp3: Ses"],
          "Scratch'te arka plansız kukla eklemek için JPG mi PNG mi daha kullanışlıdır?"),
         ("İndirme ve Arşivleme", "İndirilen dosyalar önce 'İndirilenler' klasörüne gider; oradan kendi klasörümüze taşırız.",
          ["Aynı klasörde birebir aynı isimde ve uzantıda iki dosya bulunamaz."],
          "İndirdiğin bir resmi kaybetmemek için nereye kaydetmelisin?"),
     ],
     "steps": [
         ("Arama motorundan güvenli görsel ara", "Tarayıcıda 'uzay roketi png' veya 'akvaryum arkaplan' araması yap.", "Sadece dersle ilgili güvenli görselleri seç."),
         ("Görseli bilgisayarına indir", "Beğendiğin görsele sağ tıkla → 'Resmi farklı kaydet' ile kendi klasörüne kaydet.", "Dosya adına anlaşılır bir isim ver (ör. roket.png)."),
         ("Uzantı etkinliklerini tamamla", "LearningApps dosya uzantıları etkinliklerini çöz.", "Resim, ses, video ve Scratch uzantılarını karşılaştır."),
     ],
     "challenge": "İndirdiğin 3 görseli 'Gorsellerim' klasörüne taşı ve uzantılarını kontrol et!",
     "debug_tip": "Resim .webp iniyorsa ekran görüntüsü yerine PNG bağlantılı bir görsel seç.",
     "discussion": ["JPG ve PNG arasındaki temel fark nedir?", "Aynı dosya aynı isimde aynı klasörde olabilir mi?"],
     "notebook": {"kazanim": "Web tarayıcılarından güvenli biçimde görsel arar, dosya uzantılarını ayırt eder ve klasörlere arşivler.",
                  "etkinlik": "Dosya uzantıları incelendi, internetten ders görselleri indirilerek öğrenci klasörlerine arşivlendi."}},

    {"no": 5, "term": 1, "tool": "Algoritma / Code.org", "tool_url": "https://studio.code.org/courses",
     "title": "Algoritma",
     "aim": "Bir problemi adım adım, açık ve sıralı komutlarla çözmeyi (algoritma kurmayı) ve aynı sonuca farklı çözüm yolları üretmeyi öğrenmek.",
     "concepts": [
         ("Algoritma Nedir?", "Bir problemi çözmek veya bir işi bitirmek için izlenen net, başı ve sonu belli adımlar dizisidir.",
          ["Günlük hayat: Diş fırçalama, okula gitme, yemek tarifi.", "Bilgisayarda her adım eksiksiz ve sırayla verilmelidir."],
          "Ayakkabı bağlamadan önce çorap giymeyi unutursak ne olur?"),
         ("Farklı Yollar ve En Kısa Yol", "Aynı hedefe birden fazla doğru algoritma ile ulaşılabilir; yazılımcılar en sade ve verimli yolu arar.",
          ["Az blokla aynı işi yapmak kodu hem hızlandırır hem okunaklı kılar."],
          "Evine giderken tek bir yolu mu kullanırsın?"),
     ],
     "steps": [
         ("Günlük hayat algoritması yaz", "Sabah okula hazırlanma veya robot arkadaşını kapıya götürme adımlarını sırayla yaz.", "1. Başla ... Son: Bitir kuralını unutma."),
         ("Çevrimiçi algoritma bulmacalarını çöz", "Code.org labirent bölümlerinde karakteri hedefe ulaştır.", "Her adımda 'İleri git, Sola dön, Sağa dön' bloklarını dene."),
         ("Daha kısa çözüm ara", "Çözdüğün bir bölümü daha az blokla (tekrar bloğuyla) yeniden çözmeyi dene.", "Aynı hareket 3–4 kez tekrar ediyorsa döngü kullan!"),
     ],
     "challenge": "Sıra arkadaşını bir 'robot' gibi düşün; ona sadece İleri, Sağa Dön, Sola Dön komutlarıyla tahtaya kadar yol tarif et!",
     "debug_tip": "Karakter yanlış yöne dönüyorsa ekranın değil, karakterin kendi sağına/soluna göre düşün!",
     "discussion": ["Evine giderken tek bir yolu mu kullanırsın?", "Farklı yollar denemenin faydası var mıdır?"],
     "notebook": {"kazanim": "Bir problemin çözümünü adım adım algoritmik sıraya koyar ve çevrimiçi blok bulmacalarında uygular.",
                  "etkinlik": "Günlük yaşam algoritmaları kuruldu ve çevrimiçi blok kodlama (Code.org) alıştırmaları çözüldü."}},

    {"no": 6, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Animasyona Giriş",
     "aim": "Blok tabanlı programlama aracı Scratch 3.0'ın arayüzünü (Sahne, Kukla, Dekor, Blok Kategorileri) tanımak ve ilk hareket/konuşma bloğunu çalıştırmak.",
     "sb3_file": "assets/robotik/hafta05_hazine_kasifi.sb3",
     "assets": WEEK_ASSETS[5],
     "sprite_guides": WEEK_GUIDES[5],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında", 0),
         ("motion", "x: (-180) y: (-120) konumuna git", 0),
         ("looks", "(Merhaba Scratch!) diye (2) saniye konuş", 0),
         ("motion", "(1.5) saniyede x: (0) y: (0) konumuna git", 0),
         ("sound", "(Pop) sesini başlat", 0),
     ],
     "code_note": "Scratch'te her rengin bir görevi var: Sarı Olaylar başlatır, Mavi Hareket taşır, Mor Görünüm konuşturur!",
     "concepts": [
         ("Scratch 3.0 Arayüzü", "Solda renkli blok kategorileri, ortada kod alanı, sağ üstte sahne ve sağ altta kukla/dekor panelleri vardır.",
          ["Kukla (Sprite): Kod verdiğimiz karakterler.", "Dekor (Backdrop): Sahnenin arka plan resmi."],
          "Scratch programını kullanarak neler yapabiliriz?"),
     ],
     "steps": [
         ("Scratch 3.0 arayüzünü keşfet", "Sitedeki 'Sitede Scratch 3.0 Aç' düğmesiyle (veya masaüstü Scratch) editörü aç.", "Dili Türkçe değilse üstteki dünya simgesinden 'Türkçe' seç."),
         ("Dekor ve kukla ekle", "Yukarıdaki Dekor ve Kukla paketini indirip sahneye yükle.", "Sağ alttaki 'Dekor Yükle' ve 'Kukla Yükle' düğmelerini kullan."),
         ("İlk hareket ve konuşma kodunu yaz", "Yeşil bayrak, konum, konuşma ve süzülme bloklarını birleştirip çalıştır.", "Yeşil bayrağa basıp sonucunu test et, sonra portfolyona kaydet!"),
     ],
     "challenge": "Kâşif robotun hazineye ulaştıktan sonra renk etkisini değiştirip dans etmesini sağla!",
     "debug_tip": "Kuklan hareket etmiyorsa en üste sarı 'yeşil bayrak tıklandığında' şapka bloğunu koymayı unutmuş olabilirsin.",
     "discussion": ["Scratch programını kullanarak neler yapabiliriz?"],
     "notebook": {"kazanim": "Scratch 3.0 arayüzünü, sahne, kukla, dekor ve temel kod blok kategorilerini tanıyarak ilk etkileşimli sahneyi oluşturur.",
                  "etkinlik": "Scratch 3.0 arayüzü tanıtıldı; dekor ve kukla yüklenerek ilk hareket ve konuşma animasyonu kodlandı."}},

    {"no": 7, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "İlk Animasyonum",
     "aim": "Scratch 3.0'da döngü blokları, kenardan sekme, dönüş stili ve çoklu kuklalarla 'Canlı Akvaryum' animasyonunu oluşturmak.",
     "sb3_file": "assets/robotik/hafta06_canli_akvaryum.sb3",
     "assets": WEEK_ASSETS[6],
     "sprite_guides": WEEK_GUIDES[6],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında", 0),
         ("motion", "x: (-150) y: (50) konumuna git", 0),
         ("motion", "dönüş stilini (sol-sağ) yap", 0),
         ("control", "sürekli tekrarla", 0),
         ("motion", "(5) adım git", 1),
         ("motion", "kenara geldiyse sektir", 1),
         ("end", "son", 0),
     ],
     "code_note": "Dönüş stilini 'sol-sağ' yapmazsan balık kenardan döndüğünde sırt üstü (ters) yüzer!",
     "concepts": [
         ("Sürekli Tekrarla Döngüsü", "İçine koyduğumuz hareket blokları kırmızı durdur düğmesine basana kadar aralıksız çalışır.",
          ["Başlangıç konumu döngünün ÜSTÜNE, adım ve kenardan sekme döngünün İÇİNE konur."],
          "Çizgi filmler nasıl yapılır?"),
     ],
     "steps": [
         ("Akvaryum dekorunu ve kuklaları yükle", "Canlı Akvaryum dekoru ile Turuncu Balık, Mavi Balık ve Yengeç kuklalarını ekle.", "Kedi kuklasını çöp kutusundan silebilirsin."),
         ("Her kuklaya ayrı hareket döngüsü yaz", "Balıkları farklı hız ve açılarla yüzdür, yengeci kum tabanında yürüt.", "Her kuklanın kendi kod alanı vardır; önce sağ alttan kuklayı seç!"),
         ("Animasyonu test et ve portfolyona kaydet", "Projeyi .sb3 olarak indirip Öğrenci Portfolyona yükle.", "Balıklardan biri ters dönüyorsa 'dönüş stilini sol-sağ yap' bloğunu ekle."),
     ],
     "challenge": "Akvaryuma yukarı doğru yavaşça yükselen bir baloncuk kuklası ve su altı sesi ekle!",
     "debug_tip": "Balık yerinde titriyorsa 'konumuna git' bloğunu yanlışlıkla 'sürekli tekrarla' içine koymuşsundur.",
     "discussion": ["Çizgi filmler nasıl yapılır?"],
     "notebook": {"kazanim": "Döngü, kenardan sekme ve dönüş stili bloklarını kullanarak çoklu kuklalı akvaryum animasyonu oluşturur.",
                  "etkinlik": "Akvaryum dekoru ve su altı kuklaları eklenerek sürekli döngülerle 'İlk Animasyonum' projesi kodlandı."}},

    {"no": 8, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "İlk Oyunumu Yapıyorum",
     "aim": "Klavyedeki ok tuşlarıyla yönetilen, duvar rengine çarpınca başa dönen ve hedefe ulaşınca kazanılan ilk Labirent oyununu programlamak.",
     "sb3_file": "assets/robotik/hafta08_ilk_labirent.sb3",
     "assets": WEEK_ASSETS[8],
     "sprite_guides": WEEK_GUIDES[8],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında", 0),
         ("motion", "x: (-190) y: (-130) konumuna git", 0),
         ("control", "sürekli tekrarla", 0),
         ("control", "eğer <(sağ ok) tuşuna basıldı mı?> ise", 1),
         ("motion", "x konumunu (4) değiştir", 2),
         ("end", "son", 1),
         ("control", "eğer <[Lacivert Duvar] rengine değiyor mu?> ise", 1),
         ("motion", "x: (-190) y: (-130) konumuna git", 2),
         ("end", "son", 1),
         ("control", "eğer <(Hedef Yıldız) değiyor mu?> ise", 1),
         ("looks", "(dekor_kazandin) dekoruna geç", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "code_note": "Renk algılama bloğunda renk kutusuna tıkla ve alttaki DAMLALIK ile sahnedeki duvar rengini birebir seç!",
     "concepts": [
         ("Koşul (Eğer ... ise) ve Algılama", "Oyunlarda karakter tuşa basılıp basılmadığını veya duvara değip değmediğini sürekli kontrol eder.",
          ["Sağ/Sol ok → X konumunu değiştir (+4 / -4)", "Yukarı/Aşağı ok → Y konumunu değiştir (+4 / -4)"],
          "Oyun oynamak mı yoksa oyun yapmak mı daha heyecanlı?"),
     ],
     "steps": [
         ("Labirent ve Kazandın dekorlarını yükle", "Yukarıdaki Labirent ve Kazandın dekorlarını ekle, Oyuncu ve Hedef Yıldız kuklalarını yükle.", "Oyuncu boyutunu 60 yap ki koridorlara sıkışmasın."),
         ("4 ok tuşu hareketini kodla", "Sürekli tekrarla içine 4 ayrı 'eğer tuşuna basıldı mı?' bloğu yerleştir.", "Aşağı ok için Y'yi eksi (-4), sol ok için X'i eksi (-4) değiştir."),
         ("Duvar çarpışması ve bitiş ekranını ekle", "Lacivert duvara değince başlangıca dön; Hedef Yıldız'a değince Kazandın dekoruna geç!", "Test edip portfolyona kaydet!"),
     ],
     "challenge": "Labirentin ortasına sürekli ileri-geri hareket eden bir engel kuklası ekle!",
     "debug_tip": "Duvarın içinden geçiyorsa damlalıkla duvar rengini yeniden seç.",
     "discussion": ["Oyun oynamak mı yoksa oyun yapmak mı?"],
     "notebook": {"kazanim": "Klavye algılama, koşul blokları ve renk çarpışma kontrolüyle ok tuşlarıyla oynanan labirent oyunu geliştirir.",
                  "etkinlik": "Labirent dekoru ve oyuncu/hedef kuklaları eklenerek ilk etkileşimli oyun kodlandı."}},

    {"no": 9, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Top Sektirme Oyunu",
     "aim": "Matematiksel ve rastgele sayı operatörlerini, açı kontrolünü ve fare koordinat takibini kullanarak Top Sektirme (Pong) oyununu kodlamak.",
     "sb3_file": "assets/robotik/hafta09_top_sektirme.sb3",
     "assets": WEEK_ASSETS[9],
     "sprite_guides": WEEK_GUIDES[9],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında  [Top]", 0),
         ("motion", "x: (0) y: (120) konumuna git", 0),
         ("motion", "(45) yönüne yönel", 0),
         ("control", "sürekli tekrarla", 0),
         ("motion", "(9) adım git", 1),
         ("motion", "kenara geldiyse sektir", 1),
         ("control", "eğer <(Neon Raket) değiyor mu?> ise", 1),
         ("motion", "↻ ((160) ile (200) arasında rastgele sayı seç) derece dön", 2),
         ("motion", "(15) adım git", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "code_note": "Bu dosyayı mutlaka kaydet! Gelecek hafta (Oturum 10) aynı oyunun üstüne Süre ve Puan ekleyeceğiz.",
     "concepts": [
         ("Operatörler ve Rastgele Açı", "Top rakete çarptığında hep aynı açıyla dönmemesi için yeşil 'rastgele sayı seç (160–200)' operatörünü kullanırız.",
          ["Raket: x konumunu (farenin x'i) yap.", "Alt kırmızı çizgiye değerse Oyun Bitti!"],
          "Oyun ile matematiğin nasıl bir ilişkisi vardır?"),
     ],
     "steps": [
         ("Neon Saha, Raket ve Topu yükle", "Yukarıdaki 3 varlığı indirip Scratch'e yükle.", "Raket y=-135 konumunda sabit durmalı."),
         ("Raketi fareye bağla", "Raket kuklasında sürekli olarak 'x konumunu farenin x'i yap' bloğunu çalıştır.", "Böylece raket sadece sağa-sola kayar."),
         ("Top sekme ve bitiş kodunu yaz", "Top rakete değince rastgele açıyla dönüp uzaklaşsın; kırmızı çizgiye değince dursun.", "Dosyayı kaydet ve portfolyona yükle!"),
     ],
     "challenge": "Top rakete her çarptığında renk değiştirsin ve güzel bir ses efekti çalsın!",
     "debug_tip": "Top raketin içinde takılıp titriyorsa döndükten hemen sonra '15 adım git' bloğunu ekle.",
     "discussion": ["Oynadığın oyunlarda neleri değiştirmek isterdin?", "Oyun ile matematiğin nasıl bir ilişkisi vardır?"],
     "notebook": {"kazanim": "Rastgele sayı operatörleri, yön açısı ve fare X takibi ile top sektirme (Pong) oyununu programlar.",
                  "etkinlik": "Neon saha dekoru, raket ve top kuklaları eklenerek açı ve çarpışma mekaniği kodlandı."}},

    {"no": 10, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Zamana Karşı Yarış",
     "aim": "Değişken kavramını (Süre, Puan, Hız) öğrenerek Top Sektirme oyununa 30 saniyelik geri sayım ve dinamik hız artışı eklemek.",
     "sb3_file": "assets/robotik/hafta10_zamana_karsi.sb3",
     "assets": WEEK_ASSETS[10],
     "sprite_guides": WEEK_GUIDES[10],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında  [Sahne]", 0),
         ("variables", "(Puan) değişkenini (0) yap", 0),
         ("variables", "(Süre) değişkenini (30) yap", 0),
         ("variables", "(Hız) değişkenini (8) yap", 0),
         ("control", "(30) defa tekrarla", 0),
         ("control", "(1) saniye bekle", 1),
         ("variables", "(Süre) değişkenini (-1) kadar değiştir", 1),
         ("end", "son", 0),
         ("looks", "(dekor_sure_bitti) dekoruna geç", 0),
         ("control", "durdur (tümü)", 0),
     ],
     "code_note": "Değişkenler bellekteki etiketli kutular gibidir: Oyun başlarken sıfırlamayı asla unutma!",
     "concepts": [
         ("Değişkenler ve Geri Sayım", "Puan, Süre ve Hız gibi oyun boyunca değişen sayıları turuncu Değişkenler kategorisinde tutarız.",
          ["30 defa tekrarla → 1 sn bekle → Süre'yi -1 değiştir = 30 saniyelik sayaç!"],
          "Oyunda zamanın önemi var mıdır?"),
     ],
     "steps": [
         ("9. haftadaki projeni aç ve 3 değişken oluştur", "Puan, Süre ve Hız değişkenlerini oluştur; Turbo Arena ve Süre Bitti dekorlarını ekle.", "Değişken kutularının tikini açık bırak ki ekranda görünsün."),
         ("Sahneye 30 saniyelik sayacı yaz", "Yeşil bayrakta değişkenleri başlat ve 30'dan 0'a geri say.", "Süre 0 olunca 'Süre Bitti' dekoruna geçip tümünü durdur."),
         ("Top hızını Hız değişkenine bağla", "Top rakete değdikçe Puan +1, Hız +0.5 artsın.", "Test et ve portfolyona kaydet!"),
     ],
     "challenge": "Son 5 saniye kaldığında her saniye uyarı bip sesi çalmasını sağla!",
     "debug_tip": "Süre eksiye (-1, -2) iniyorsa 'sürekli tekrarla' yerine '30 defa tekrarla' kullan.",
     "discussion": ["Oyun ile matematiğin nasıl bir ilişkisi vardır?", "Oyunda zamanın önemi var mıdır?"],
     "notebook": {"kazanim": "Değişken oluşturma, başlangıç değeri atama ve geri sayım sayacı ile zamana karşı oyun geliştirir.",
                  "etkinlik": "Top Sektirme oyununa Puan, Süre ve Hız değişkenleri eklenerek 'Zamana Karşı Yarış' kodlandı."}},

    {"no": 11, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Puanları Toplayalım",
     "aim": "Yukarıdan yerçekimi etkisiyle düşen elmaları sepet/kâse ile yakalayarak puan kazanma mekaniğini ve ikiz oluşturmayı kodlamak.",
     "sb3_file": "assets/robotik/hafta11_elma_toplama.sb3",
     "assets": WEEK_ASSETS[11],
     "sprite_guides": WEEK_GUIDES[11],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında  [Elma]", 0),
         ("looks", "gizle", 0),
         ("control", "sürekli tekrarla", 0),
         ("control", "(kendimin) ikizini yarat", 1),
         ("control", "(1.2) saniye bekle", 1),
         ("end", "son", 0),
         ("control", "ikiz olarak başladığımda", 0),
         ("looks", "göster", 0),
         ("motion", "x: ((-200) ile (200) arasında rastgele sayı seç) y: (170) konumuna git", 0),
         ("control", "<(y konumu) < (-165)> olana kadar tekrarla", 0),
         ("motion", "y konumunu (-6) değiştir", 1),
         ("control", "eğer <(Hasat Sepeti) değiyor mu?> ise", 1),
         ("variables", "(Puan) değişkenini (1) kadar değiştir", 2),
         ("control", "bu ikizi sil", 2),
         ("end", "son", 1),
         ("end", "son", 0),
         ("control", "bu ikizi sil", 0),
     ],
     "code_note": "İkiz (klon) kullanarak tek bir Elma kuklasından sahneye onlarca elma yağdırabiliriz — işimiz bitince 'bu ikizi sil' kullan!",
     "concepts": [
         ("Yerçekimi ve Rastgele Doğma", "Elmalar ekranın en üstünden (y: 170) rastgele bir X noktasından doğar ve y konumunu azaltarak aşağı düşer.",
          ["Sepet sağ/sol ok tuşlarıyla y: -135 çizgisinde kayar."],
          "Yerçekimi nedir?"),
     ],
     "steps": [
         ("Elma Bahçesi, Sepet ve Kırmızı Elmayı yükle", "Yukarıdaki dekor ve kuklaları indirip Scratch'e aktar.", "Puan değişkenini oluştur."),
         ("Sepet hareketini kodla", "Sağ/sol ok tuşlarıyla sepetin X konumunu +9 / -9 değiştir.", "Yeşil bayrakta Puan=0 yap."),
         ("Elma ikizlerini yağdır", "Ana elmayı gizle, ikizler yukarıdan düşüp sepete değince +1 Puan versin.", "Test et ve portfolyona kaydet!"),
     ],
     "challenge": "Nadir düşen ve +3 puan veren bir 'Altın Elma' kuklası ekle!",
     "debug_tip": "Elmalar alt kenarda birikiyorsa döngünün en sonuna 'bu ikizi sil' bloğunu koymayı unutmuşsundur.",
     "discussion": ["Yerçekimi nedir?"],
     "notebook": {"kazanim": "İkiz (klon) oluşturma, rastgele koordinat ve çarpışma kontrolüyle puan toplama oyunu kodlar.",
                  "etkinlik": "Elma Bahçesi dekoru, sepet ve elma kuklalarıyla 'Puanları Toplayalım' oyunu geliştirildi."}},

    {"no": 12, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Kaç Hakkım Kaldı?",
     "aim": "Elma toplama oyununa 'Kalan Can' değişkeni, zararlı nesne (Çürük Elma) ve Can=0 olduğunda oyunu bitirme kuralını eklemek.",
     "sb3_file": "assets/robotik/hafta11_elma_toplama.sb3",
     "assets": WEEK_ASSETS[11],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında  [Sepet]", 0),
         ("variables", "(Puan) değişkenini (0) yap", 0),
         ("variables", "(Can) değişkenini (3) yap", 0),
         ("control", "sürekli tekrarla", 0),
         ("control", "eğer <(Can) < (1)> ise", 1),
         ("looks", "(Canın Bitti! Oyun Sona Erdi.) diye (2) saniye konuş", 2),
         ("control", "durdur (tümü)", 2),
         ("end", "son", 1),
         ("end", "son", 0),
         ("control", "ikiz olarak başladığımda  [Çürük Elma]", 0),
         ("looks", "göster", 0),
         ("motion", "x: ((-200) ile (200) arasında rastgele sayı seç) y: (170) konumuna git", 0),
         ("control", "<(y konumu) < (-165)> olana kadar tekrarla", 0),
         ("motion", "y konumunu (-7) değiştir", 1),
         ("control", "eğer <(Hasat Sepeti) değiyor mu?> ise", 1),
         ("variables", "(Can) değişkenini (-1) kadar değiştir", 2),
         ("control", "bu ikizi sil", 2),
         ("end", "son", 1),
         ("end", "son", 0),
         ("control", "bu ikizi sil", 0),
     ],
     "code_note": "11. haftadaki elma oyununun devamı! Artık hem yere düşen kırmızı elma hem sepete giren çürük elma Can'ı 1 azaltıyor.",
     "concepts": [
         ("Can (Hak) Yönetimi", "Oyuncuya başta 3 hak (Can = 3) veririz; hatalarda Can 1 azalır ve Can < 1 olunca oyun biter.",
          ["Sadece 'Can = 0' yerine 'Can < 1' yazmak, aynı anda 2 darbe alınsa bile oyunun kesin bitmesini sağlar!"],
          "Evinizde kumbaranız var mı? Tasarruf etmenin faydaları nelerdir?"),
     ],
     "steps": [
         ("11. haftadaki oyununu aç ve Can değişkeni ekle", "Yeşil bayrakta Can değişkenini 3 yap.", "Can < 1 olunca oyunu durduran kontrolü ekle."),
         ("Yere düşen elmadan Can -1 düş", "Kırmızı elma yere (y < -165) ulaştığında silinmeden önce Can'ı -1 değiştir.", "Sepete değerse Puan +1, yere düşerse Can -1!"),
         ("Çürük Elma kuklasını ekle", "Çürük elma her 3 saniyede bir düşsün; sepete değerse Can -1 düşsün.", "Test edip portfolyona kaydet!"),
     ],
     "challenge": "Puan 10'un katlarına ulaştığında oyuncuya +1 ekstra Can hediye et!",
     "debug_tip": "Oyun açılır açılmaz bitiyorsa Can'ı 3 yapan bloğu 'sürekli tekrarla' döngüsünün üstüne koy.",
     "discussion": ["Evinizde kumbaranız var mı?", "Tasarruf etmenin faydaları nelerdir?"],
     "notebook": {"kazanim": "Kalan Can (hak) değişkeni, zararlı nesne çarpışması ve bitiş koşuluyla dengeli oyun mekaniği geliştirir.",
                  "etkinlik": "Elma toplama oyununa Kalan Can değişkeni ve Çürük Elma engeli eklenerek 'Kaç Hakkım Kaldı?' kodlandı."}},

    {"no": 13, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Multiplayer Oyun – İki Kişilik",
     "aim": "Aynı klavyede iki farklı kontrol şeması (W-A-S-D ve Ok Tuşları), iki puan değişkeni ve süreyle iki kişilik yarış oyunu yapmak.",
     "sb3_file": "assets/robotik/hafta13_cift_kisilik_yaris.sb3",
     "assets": WEEK_ASSETS[13],
     "sprite_guides": WEEK_GUIDES[13],
     "blocks": [
         ("events", "⚑ yeşil bayrak tıklandığında  [1. Oyuncu - WASD]", 0),
         ("motion", "x: (-160) y: (0) konumuna git", 0),
         ("control", "sürekli tekrarla", 0),
         ("control", "eğer <(w) tuşuna basıldı mı?> ise", 1),
         ("motion", "y konumunu (6) değiştir", 2),
         ("end", "son", 1),
         ("control", "eğer <(s) tuşuna basıldı mı?> ise", 1),
         ("motion", "y konumunu (-6) değiştir", 2),
         ("end", "son", 1),
         ("control", "eğer <(a) tuşuna basıldı mı?> ise", 1),
         ("motion", "x konumunu (-6) değiştir", 2),
         ("end", "son", 1),
         ("control", "eğer <(d) tuşuna basıldı mı?> ise", 1),
         ("motion", "x konumunu (6) değiştir", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "code_note": "1. Oyuncunun kodunu 2. Oyuncunun üstüne sürükleyip kopyala; sadece tuş adlarını Ok Tuşları ve başlangıç X'ini +160 yap!",
     "concepts": [
         ("Çift Kişilik Kontrol ve Kazanan Mantığı", "İki kukla paralel çalışır; süre bitince Puan1 > Puan2, Puan2 > Puan1 veya Berabere kontrolü yapılır.",
          ["1. Oyuncu: W-A-S-D · 2. Oyuncu: Ok Tuşları"],
          "Tek kişilik oyun mu yoksa çift kişilik oyun mu daha keyifli?"),
     ],
     "steps": [
         ("Yarış Arenası ve 3 kuklayı yükle", "Arena dekoru, 1. Oyuncu (Mavi), 2. Oyuncu (Turuncu) ve Altın Yıldız kuklalarını ekle.", "Puan1, Puan2 ve Süre değişkenlerini oluştur."),
         ("İki oyuncunun kontrollerini yaz", "1. Oyuncuya W-A-S-D, 2. Oyuncuya Ok Tuşları kodunu yaz.", "Hızları eşit (6) olsun ki oyun adil olsun."),
         ("Yıldız toplama ve kazanan hakemini ekle", "Yıldız kime değerse onun puanını +1 artırıp rastgele konuma ışınlansın.", "Arkadaşınla 1 el oynayıp portfolyona kaydet!"),
     ],
     "challenge": "Her 5 saniyede bir çıkıp +3 puan veren bir Süper Elmas ekle!",
     "debug_tip": "Yıldız tek değmede 5–6 puan veriyorsa puanı artırdıktan hemen sonra 'rastgele konuma git' bloğunu ekle.",
     "discussion": ["Tek kişilik oyun mu yoksa çift kişilik oyun mu?"],
     "notebook": {"kazanim": "İki bağımsız klavye kontrolü, iki puan değişkeni ve süreyle çift kişilik (multiplayer) Scratch oyunu kodlar.",
                  "etkinlik": "W-A-S-D ve Ok Tuşları ile oynanan iki kişilik yarış oyunu kodlanarak sınıf turnuvası yapıldı."}},

    {"no": 14, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Proje Çalışması I",
     "aim": "Dönem boyunca öğrenilen Scratch bloklarını kullanarak kendi özgün oyununun sahnesini, kuklalarını ve değişkenlerini tasarlamak.",
     "code_note": "İyi bir oyunda 5 temel parça bulunur: Başlangıç sıfırlama, Hareket, Puan/Can/Süre değişkenleri, Kazanma ve Kaybetme ekranları!",
     "concepts": [
         ("Özgün Oyun Planlama", "Kodlamaya başlamadan önce oyunun amacını, karakterlerini, kontrollerini ve kurallarını belirleriz.",
          ["En az 2 dekor, 2 kukla, Puan/Can/Süre değişkenleri, kazanma & kaybetme senaryosu."],
          "Nasıl bir oyun hayal ediyorsun? Eğitici bir oyun nasıl olmalıdır?"),
     ],
     "steps": [
         ("Oyun fikrini ve kurallarını belirle", "Oyunun adını, nasıl kazanılacağını ve nasıl kaybedileceğini defterine yaz.", "Matematik, uzay, geri dönüşüm veya trafik teması seçebilirsin."),
         ("Sahne ve kuklalarını oluştur", "Kendi dekorlarını ve kuklalarını çiz veya yükle; anlaşılır isimler ver.", "Kukla1 yerine 'Kahraman', 'Engel', 'Odul' adlarını kullan."),
         ("Değişkenlerini kur ve v1 kaydet", "Puan, Kalan Can ve Süre değişkenlerini oluşturup temel hareketi kodla ve portfolyona kaydet.", "Takıldığın yerde 6–13. hafta sayfalarına ve Blok Sözlüğü'ne bakabilirsin!"),
     ],
     "challenge": "Oyunun için 'Başla' düğmeli özel bir açılış ekranı tasarla!",
     "debug_tip": "Her 5 blok ekledikten sonra yeşil bayrağa basıp dene — hata çıkarsa bulmak çok kolay olur.",
     "discussion": ["Nasıl bir oyun hayal ediyorsun?", "Yaptığın oyunların beğenilmesi seni mutlu eder mi?", "Eğitici bir oyun nasıl olmalıdır?"],
     "notebook": {"kazanim": "Dönem boyunca edindiği Scratch becerileriyle özgün oyununun sahne, kukla ve değişken altyapısını oluşturur.",
                  "etkinlik": "1. dönem bitirme projesi için özgün sahneler, karakterler ve değişkenler Scratch 3.0'da hazırlandı."}},

    {"no": 15, "term": 1, "tool": "Scratch 3.0", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Proje Çalışması II",
     "aim": "Özgün oyunun kazanma/kaybetme senaryolarını, puan-can-süre hesaplamalarını ve ses/görsel efektlerini tamamlayıp hata ayıklamak.",
     "code_note": "Yeşil bayrağa art arda 2 kez bastığında oyun sorunsuz sıfırlanıyor mu? Bunu mutlaka test et!",
     "concepts": [
         ("Test ve Hata Ayıklama (Debug)", "Arkadaşının oyununu 2 dakika oynayarak gözden kaçan hataları birlikte yakalarız.",
          ["Kazanma çalışıyor mu? Kaybetme çalışıyor mu? Hiç takılan kukla var mı?"],
          "Bir oyunda hata bulduğumuzda onu nasıl düzeltiriz?"),
     ],
     "steps": [
         ("Kazanma ve kaybetme kodlarını bitir", "Hedef puana ulaşınca Kazandın, Can=0 veya Süre=0 olunca Kaybettin ekranına geç.", "Ses efektleri ekleyerek oyunu canlandır."),
         ("Akran testi yap", "Sıra arkadaşınla yer değiştirip birbirinizin oyununu oynayın ve 1 geliştirme önerisi verin.", "Başlangıç ekranına 'Ok tuşlarıyla oyna' gibi kısa yönerge yaz."),
         ("Final .sb3 dosyanı portfolyona kaydet", "Bitmiş oyununu portfolyona yükle; haftaya sunuma hazır olsun!", "Eski sürümü silmeden yeni sürümü kaydedebilirsin."),
     ],
     "challenge": "Oyuna 2. seviye veya hızlanan zorluk mekaniği ekle!",
     "debug_tip": "Kuklan oyun bittiğinde ekranda kalıyorsa bitiş haberinde 'gizle' bloğunu kullan.",
     "discussion": ["Nasıl bir oyun hayal ediyorsun?", "Eğitici bir oyun nasıl olmalıdır?"],
     "notebook": {"kazanim": "Özgün oyununun puan, can, süre, kazanma/kaybetme senaryolarını tamamlar ve akran testiyle hatalarını giderir.",
                  "etkinlik": "1. dönem Scratch oyun projelerinin kodlaması, testleri ve final kayıtları tamamlandı."}},

    {"no": 16, "term": 1, "tool": "Scratch 3.0 + Akıllı Tahta", "tool_url": "https://scratch.mit.edu/projects/editor/",
     "title": "Proje Sunumu",
     "aim": "Tasarlanan özgün Scratch oyunlarını sınıf arkadaşlarına sunarak kendini ifade etme ve özgüven becerilerini geliştirmek.",
     "concepts": [
         ("Oyun Sunumu (2 Dakika)", "Her öğrenci oyununu tahtada açar: 1) Oyunun amacı, 2) Kullandığı blok/değişkenler, 3) Canlı oynanış!",
          ["Arkadaşlarımızı dikkatle dinler, yapıcı beğenilerimizi paylaşırız."],
          "1. dönemde en çok hangi oyun veya blok seni heyecanlandırdı?"),
     ],
     "steps": [
         ("Portfolyondan oyununu aç", "Öğrenci profilinden final .sb3 dosyanı indirip tahtada tam ekran aç.", "Yeşil bayrağa basıp oyunun başlangıçta temiz açıldığını kontrol et."),
         ("Oyununu sınıfına sun", "Oyunun hikâyesini, kurallarını ve kodlarken en zorlandığın yeri anlat.", "1 arkadaşını tahtaya davet edip oyununu denettir!"),
         ("1. Dönem öz değerlendirmesi yap", "Portfolyondaki projelerine ve kazandığın rozetlere göz at.", "2. dönemde 3D tasarım ve Arduino dünyasına geçiyoruz!"),
     ],
     "challenge": "Sunumdan sonra arkadaşlarının beğendiği bir fikri oyununa ekleyerek v2 sürümünü portfolyona yükle!",
     "debug_tip": "Sunum sırasında ses çıkmıyorsa tahtanın ses seviyesini ve Scratch ses bloklarını kontrol et.",
     "discussion": ["Kendi yaptığın bir oyunu arkadaşlarının oynaması nasıl bir duygu?"],
     "notebook": {"kazanim": "Geliştirdiği özgün Scratch 3.0 oyun projesini akranlarına sunar ve yapıcı geri bildirim paylaşır.",
                  "etkinlik": "1. dönem Scratch bitirme oyunları sınıfça sunuldu ve portfolyo değerlendirmeleri yapıldı."}},

    {"no": 17, "term": 2, "tool": "Paint",
     "title": "Paint Programı Üzerinden Temel Çizim ve İki Boyutlu Tasarım",
     "aim": "Paint programındaki temel şekiller, dolgu ve çizim araçlarını kullanarak iki boyutlu (2D) geometrik tasarımlar oluşturmak.",
     "concepts": [
         ("2 Boyut (2D) ve 3 Boyut (3D) Farkı", "2D şekillerin yalnızca eni ve boyu vardır (kâğıttaki kare); 3D cisimlerin ayrıca yüksekliği/derinliği vardır (küp).",
          ["2D: Kare, daire, üçgen · 3D: Küp, silindir, koni, küre."],
          "Gördüğümüz ve dokunduğumuz her şey iki boyutlu mudur? İki boyutlu şekil üç boyutlu şekle nasıl dönüştürülür?"),
     ],
     "steps": [
         ("Paint araç çubuğunu tanı", "Kalem, fırça, boya kovası, çizgi ve hazır şekil araçlarını dene.", "Düzgün kare ve daire çizmek için çizerken Shift tuşuna basılı tut!"),
         ("Temel şekillerle 2D robot veya ev tasarla", "Dikdörtgen, daire ve üçgen kullanarak renkli bir 2D teknik çizim yap.", "Boya kovasıyla boyarken şeklin kenarlarında boşluk kalmamasına dikkat et."),
         ("Çizimini klasörüne kaydet", "Dosya > Farklı Kaydet > PNG adımlarıyla kendi klasörüne kaydet.", "Haftaya bu 2D fikirleri Tinkercad'de 3 boyutlu hale getireceğiz!"),
     ],
     "challenge": "Hayalindeki 3D anahtarlığın veya kalemliğin üstten görünüşünü Paint'te çiz!",
     "debug_tip": "Boya kovası tüm ekranı boyadıysa Ctrl+Z ile geri al ve şeklin açık kalan çizgisini kapat.",
     "discussion": ["Gördüğümüz ve dokunduğumuz her şey iki boyutlu mudur?", "İki boyutlu şekil üç boyutlu şekle nasıl dönüştürülür?"],
     "notebook": {"kazanim": "Paint programının temel şekil ve boyama araçlarıyla 2 boyutlu tasarımlar oluşturur ve 2D-3D farkını kavrar.",
                  "etkinlik": "Paint üzerinde temel geometrik şekillerle iki boyutlu tasarım uygulaması yapıldı."}},

    {"no": 18, "term": 2, "tool": "Tinkercad 3D", "tool_url": "https://www.tinkercad.com/",
     "title": "Tinkercad Üyelik ve 3D Giriş",
     "aim": "Tinkercad hesabıyla giriş yapmak; çalışma düzlemini (1 mm / 1 cm ızgara), ViewCube bakış küpünü ve temel 3D şekil yerleştirmeyi öğrenmek.",
     "concepts": [
         ("Çalışma Düzlemi ve ViewCube", "Tinkercad çalışma düzleminde her küçük kare 1 mm, her kalın büyük kare 1 cm genişliğindedir.",
          ["Sağ tık sürükle: Kamerayı döndür · Tekerlek: Yakınlaştır/Uzaklaştır · Sol üst ViewCube: Üst/Ön/Sağ görünüm."],
          "Bildiğiniz 3D tasarım programları nelerdir?"),
     ],
     "steps": [
         ("Tinkercad'e giriş yap ve yeni 3D tasarım aç", "tinkercad.com üzerinden sınıf kodunla veya hesabınla girip '+ Oluştur > 3B Tasarım' seç.", "Sağ üstten tasarımına anlamlı bir isim ver."),
         ("Temel 3D şekilleri yerleştir", "Sağ panelden Kutu, Silindir, Çatı ve Küre şekillerini çalışma düzlemine sürükle.", "Fare sağ tuşuyla basılı tutup etrafında dönerek 3 boyutlu incele."),
         ("Izgara ve ViewCube alıştırması yap", "Üstten, önden ve yandan bakarak şekillerin havada kalmadığını kontrol et.", "Çalışman otomatik kaydedilir!"),
     ],
     "challenge": "Temel şekilleri üst üste koyarak minik bir kale veya kardan adam oluştur!",
     "debug_tip": "Sahneyi kaybettiysen sol menüdeki 'Tümünü görünüme sığdır (F)' simgesine bas.",
     "discussion": ["Bildiğiniz 3D tasarım programları nelerdir?", "Ücretsiz olmasını istediğiniz 3D program hangisidir?"],
     "notebook": {"kazanim": "Tinkercad 3D arayüzünü, ViewCube bakış araçlarını ve mm/cm ızgarasını kullanarak çalışma düzlemine 3D şekiller yerleştirir.",
                  "etkinlik": "Tinkercad üyelik/giriş işlemleri tamamlandı ve temel 3D şekillerle ilk sahne oluşturuldu."}},

    {"no": 19, "term": 2, "tool": "Tinkercad 3D", "tool_url": "https://www.tinkercad.com/",
     "title": "3D Şekilleri Boyutlandırma, Ölçeklendirme ve Döndürme",
     "aim": "3D şekillerin en-boy-yükseklik değerlerini milimetre cinsinden girmek, 3 eksende döndürmek ve yerden yüksekliğini ayarlamak.",
     "concepts": [
         ("Boyutlandırma ve 3 Eksen Döndürme", "Köşe beyaz noktalar en/boyu, üst orta nokta yüksekliği, siyah koni ok ise yerden yüksekliği değiştirir.",
          ["Çift yönlü kavisli oklar şekli X, Y ve Z eksenlerinde döndürür.", "Açıyı klavyeden net yazmak (ör. 90°, 45°) çok daha hassastır!"],
          "Şekillerin boyutlarını değiştirmek için fareyi mi yoksa sayı yazmayı mı tercih edersiniz?"),
     ],
     "steps": [
         ("Ölçülü kutu ve silindir oluştur", "Bir kutunun enini 60 mm, boyunu 30 mm, yüksekliğini 10 mm olarak sayı yazarak ayarla.", "Beyaz tutamaca tıkla, çıkan sayı kutusuna direkt ölçüyü yaz."),
         ("3 eksende döndürme dene", "Kavisli döndürme oklarıyla bir çatıyı 90° döndür ve kutunun üstüne yerleştir.", "Döndürürken fareyi dairenin içinde tutarsan 22.5° adımlarla döner."),
         ("Yerden yükseklik ayarla", "Üstteki siyah koni tutamaçla şekli 10 mm yukarı kaldır ve 'D' tuşuyla düzleme geri indir.", "'D' kısayolu her şekli tam çalışma düzlemine oturtur!"),
     ],
     "challenge": "Tam ölçülü (40×40×40 mm gövdeli) minik bir 3D ev modeli tasarla!",
     "debug_tip": "Orantılı büyütmek için köşe tutamacı çekerken Shift tuşuna basılı tut.",
     "discussion": ["Şekillerin boyutlarını değiştirmek için hangi yöntemi tercih edersiniz?"],
     "notebook": {"kazanim": "3D nesnelerin en-boy-yükseklik ölçülerini mm cinsinden ayarlar, 3 eksende döndürür ve yerden yüksekliğini belirler.",
                  "etkinlik": "Tinkercad 3D'de ölçülü boyutlandırma, döndürme ve zemin oturtma (D tuşu) uygulamaları yapıldı."}},

    {"no": 20, "term": 2, "tool": "Tinkercad 3D", "tool_url": "https://www.tinkercad.com/",
     "title": "Tinkercad 3D Katı ve Delik Şekilleri Birleştirme",
     "aim": "Katı ve delik (boşluk) şekilleri birleştirerek oyuklu, pencereli ve delikli 3D modeller (kalemlik, anahtarlık, kupa) tasarlamak.",
     "concepts": [
         ("Katı + Delik = Çıkarma İşlemi", "Bir şekli 'Delik' (şeffaf çizgili) yapıp başka bir katı şekille grupladığımızda o bölge kesilip oyulur.",
          ["Örnek: Büyük silindir (Katı) + İçine küçük silindir (Delik) → Kalemlik veya kupa!"],
          "Şekli çizerek mi oluşturmak istersiniz yoksa katı ve deliği birleştirerek mi?"),
     ],
     "steps": [
         ("Gövdeyi oluştur", "60 mm çapında, 75 mm yüksekliğinde katı bir silindir yerleştir.", "Yanları pürüzsüz olsun diye 'Taraflar' ayarını 64 yapabilirsin."),
         ("İçini delik silindirle oy", "52 mm çapında bir delik silindiri yerden 5 mm yukarı kaldırıp tam ortaya koy.", "Tabanın delinmemesi için delik silindiri en az 4–5 mm yukarıda tut!"),
         ("İkisini seç ve Gruplandır (Ctrl+G)", "İki şekli birden seçip Gruplandır'a bas — kalemliğin içi oyuldu!", "Delik yanlış yerde kaldıysa Ctrl+Shift+G ile grubu çözüp düzelt."),
     ],
     "challenge": "Kalemliğinin yanına kendi baş harflerini kabartma veya oyma olarak ekle!",
     "debug_tip": "Delik görünmüyorsa iki şeklin ikisini de aynı anda seçip Ctrl+G yapıp yapmadığını kontrol et.",
     "discussion": ["Şekli çizerek mi oluşturmak istersiniz yoksa katı ve deliği birleştirerek mi?"],
     "notebook": {"kazanim": "Katı ve delik (boşluk) şekilleri gruplayarak oyuklu 3D fonksiyonel modeller (kalemlik/anahtarlık) tasarlar.",
                  "etkinlik": "Tinkercad'de katı-delik birleştirme yöntemiyle içi oyuk 3D kalemlik ve anahtarlık tasarlandı."}},

    {"no": 21, "term": 2, "tool": "Tinkercad 3D", "tool_url": "https://www.tinkercad.com/",
     "title": "Scribble, Ekstrüzyon Eskizi ve Eskizi Döndür Araçlarının Kullanımı",
     "aim": "Serbest el çizimi (Scribble), ekstrüzyon ve döndürme eskizi araçlarıyla kendi özgün organik 3D şekillerini üretmek.",
     "concepts": [
         ("Serbest Çizimden 3D'ye (Scribble)", "Scribble aracıyla 2D kâğıt gibi serbest çizim yaparız; Tinkercad bunu anında 3 boyutlu katı modele çevirir!",
          ["İmza, logo, yaprak, taç, maskot gibi şekiller kolayca üretilir."],
          "Tinkercad programında iki boyutlu resim üzerinden çizim yapılmasını ister miydiniz?"),
     ],
     "steps": [
         ("Scribble aracını aç", "Temel Şekiller listesinden 'Scribble' aracını çalışma düzlemine sürükle.", "Çizim penceresi açıldığında sağ üstte 3D canlı önizlemeyi görebilirsin."),
         ("Kendi rozet veya maskotunu çiz", "Kalemle kapalı bir şekil çiz, silgiyle düzelt ve 'Bitti' düğmesine bas.", "İstersen 'Şekil çiz' aracıyla düzgün kapalı alanlar oluştur."),
         ("Yüksekliğini ayarla ve anahtarlık halkası ekle", "Çizdiğin 3D şekli 4 mm kalınlığa getirip ucuna halka deliği ekle.", "Böylece 3D yazıcıda basılabilir özel rozetin hazır!"),
     ],
     "challenge": "Kendi adını veya takım amblemini Scribble ile çizip bir taban plakasının üstüne kabartma yap!",
     "debug_tip": "Çok ince çizgiler 3D yazıcıda kırılabilir; çizgilerini kalın ve birleşik çiz.",
     "discussion": ["Tinkercad programında iki boyutlu resim üzerinden çizim yapılmasını ister miydiniz?"],
     "notebook": {"kazanim": "Scribble, ekstrüzyon ve eskiz araçlarını kullanarak serbest çizimleri 3 boyutlu özgün modellere dönüştürür.",
                  "etkinlik": "Scribble aracıyla özel 3D rozet ve maskot tasarımları oluşturuldu."}},

    {"no": 22, "term": 2, "tool": "Tinkercad 3D", "tool_url": "https://www.tinkercad.com/",
     "title": "Tinkercad 3D Gruplandırma ve Grubu Çözme",
     "aim": "Birden fazla 3D şekli gruplayarak tek parça kompleks nesne (ör. sandalye/masa/robot) oluşturmak ve gerektiğinde grubu çözüp düzenlemek.",
     "concepts": [
         ("Gruplandır (Ctrl+G) ve Grubu Çöz (Ctrl+Shift+G)", "Çok parçalı tasarımları birleştirip tek blok halinde taşımamızı, renk korumak için 'Çok renkli' seçeneğini kullanmamızı sağlar.",
          ["Örnek: 4 ayak + oturak + sırtlık = 6 parçadan 1 sandalye!"],
          "Sandalye oluşturmak için kaç farklı katı şekil kullanılır?"),
     ],
     "steps": [
         ("Sandalye parçalarını hazırla", "4 eşit ayak (Ctrl+D ile çoğalt!), 1 oturak ve 1 sırtlık kutusu oluştur.", "Ctrl+D (Çoğalt) aynı ölçüde parçaları saniyede kopyalar."),
         ("Parçaları birleştir ve grupla", "Tüm parçaları seçip Ctrl+G ile tek parça yap; istersen 'Çok renkli' kutucuğunu aç.", "Artık sandalyeyi tek parça gibi taşıyıp küçültebilirsin!"),
         ("Grubu çözüp revize et", "Ctrl+Shift+G ile grubu çöz, sırtlığa delik desen ekle ve tekrar grupla.", "Mühendisler tasarımları sürekli geliştirir!"),
     ],
     "challenge": "Sandalyenin yanına uyumlu bir masa ve üstüne minik bir bilgisayar monitörü tasarla!",
     "debug_tip": "Gruplama sonrası tüm renkler tek renge döndüyse Katı renk panelinden 'Çok renkli'yi işaretle.",
     "discussion": ["Sandalye oluşturmak için kaç farklı katı şekil kullanılır?"],
     "notebook": {"kazanim": "Çok parçalı 3D tasarımları gruplandırır, grubu çözerek düzenler ve çoğaltma kısayollarını kullanır.",
                  "etkinlik": "Tinkercad 3D'de çoğaltma, gruplandırma ve grubu çözme araçlarıyla mobilya/sandalye modeli tasarlandı."}},

    {"no": 23, "term": 2, "tool": "Tinkercad 3D", "tool_url": "https://www.tinkercad.com/",
     "title": "Hizalama, Aynalama ve Seyir Araçlarının Kullanımı",
     "aim": "Hizalama (Align - L), Aynalama (Mirror - M) ve Çalışma Düzlemi (W) araçlarıyla simetrik ve hatasız 3D modeller üretmek.",
     "concepts": [
         ("Hizalama (L) ve Aynalama (M)", "Göz kararı yerleştirmek yerine Hizalama noktalarıyla parçaları tam milimetrik ortalarız; Aynalama ile simetrik sol/sağ kanat üretiriz.",
          ["W tuşu: Yeni bir yüzeyi geçici çalışma düzlemi yapar (ör. kutunun üstüne yazı koymak için)."],
          "Tinkercad programında işini kolaylaştıran başka hangi araç olmasını isterdin?"),
     ],
     "steps": [
         ("Hizalama (L) ile tam ortala", "Bir taban ve bir üst şekli seç, L tuşuna basıp orta siyah noktalara tıklayarak tam merkezle.", "Gri olan nokta zaten ortalanmış demektir."),
         ("Aynalama (M) ile simetrik parça yap", "Bir robot kolunu veya uçak kanadını Ctrl+D ile kopyala, M tuşuna basıp yatay eksende aynala.", "İki taraf birebir simetrik olur!"),
         ("Çalışma düzlemi (W) ile yüzeye şekil koy", "W tuşuna basıp bir kutunun üst yüzeyine tıkla ve doğrudan o yüzeye metin/şekil yerleştir.", "İşi bitince W ile boşluğa tıklayıp normal mavi düzleme dön."),
     ],
     "challenge": "Hizalama ve Aynalama kullanarak tam simetrik bir 3D uzay aracı veya roket tasarla!",
     "debug_tip": "Hizalama düğmesi pasifse en az 2 şekli birden seçtiğinden emin ol.",
     "discussion": ["Tinkercad programında seyir aracı gibi kolaylık sağlayan başka bir araç olmasını ister miydiniz?"],
     "notebook": {"kazanim": "Hizalama (L), Aynalama (M) ve Çalışma Düzlemi (W) araçlarıyla simetrik ve ölçülü 3D modeller oluşturur.",
                  "etkinlik": "Hizalama, aynalama ve çalışma düzlemi araçlarıyla simetrik 3D tasarım uygulaması yapıldı."}},

    {"no": 24, "term": 2, "tool": "Tinkercad 3D + Dilimleyici", "tool_url": "https://www.tinkercad.com/",
     "title": "3D İçe/Dışa Aktarma ve 3D Yazıcı Prototip Çıktısı",
     "aim": "Dışarıdan 3D model (.STL/.OBJ) içe aktarmak, kendi prototipini .STL olarak dışa aktarmak ve 3D yazıcı dilimleme (slicing) mantığını kavramak.",
     "concepts": [
         ("STL Dosyası ve Dilimleme (Slicing)", "3D yazıcı doğrudan Tinkercad dosyasını değil; .STL modelinin dilimleyici (Cura/PrusaSlicer) ile katmanlara bölünmüş .GCODE kodunu okur.",
          ["Destek (Support), dolgu oranı (%15–%20) ve tabana tam oturma 3D baskı başarısının anahtarıdır!"],
          "Tinkercad uygulamasına dilimleme eklentisi özelliğini ister miydiniz?"),
     ],
     "steps": [
         ("Prototipini son kez kontrol et", "Tüm parçaların gruplandığından, tabana tam oturduğundan (D tuşu) ve havada parça kalmadığından emin ol.", "Ölçülerin 3D yazıcı tablasına uygun (ör. 4–8 cm) olduğunu doğrula."),
         ("STL olarak dışa aktar", "Sağ üstten 'Dışa Aktar (Export)' → '.STL' seçeneğine basıp bilgisayarına indir.", "İndirdiğin .stl dosyasını Öğrenci Portfolyona da yükleyebilirsin!"),
         ("Dilimleme önizlemesini incele", "Öğretmen ekranında .STL dosyasının katman katman nasıl basılacağını ve baskı süresini gözlemle.", "Katman kaydırıcısıyla yazıcının hareket yolunu takip et."),
     ],
     "challenge": "Kendi tasarladığın 3D anahtarlığın .STL dosyasını portfolyona kaydet!",
     "debug_tip": "Modelin bir kısmı havada duruyorsa 3D yazıcı havaya plastik basamaz — mutlaka tabana değdir.",
     "discussion": ["Tinkercad uygulamasına dilimleme eklentisi özelliğini ister miydiniz?"],
     "notebook": {"kazanim": "3D tasarımları .STL formatında içe/dışa aktarır ve 3D yazıcı dilimleme (katman) sürecini açıklar.",
                  "etkinlik": "Öğrenci 3D prototipleri .STL olarak dışa aktarıldı, portfolyoya kaydedildi ve dilimleme önizlemesi incelendi."}},

    {"no": 25, "term": 2, "tool": "Tinkercad Circuits", "tool_url": "https://www.tinkercad.com/",
     "title": "Temel Elektroniğe Giriş ve Tinkercad ile Basit Elektrik Devreleri",
     "aim": "Temel devre elemanlarını (pil, direnç, LED, buton) tanımak ve Tinkercad Circuits üzerinde ilk kapalı elektrik devresini simüle etmek.",
     "concepts": [
         ("Kapalı Devre ve Direnç Koruması", "Elektrik akımı pilin artı (+) ucundan çıkıp devre elemanından geçerek eksi (-) ucuna döndüğünde LED yanar.",
          ["LED'in uzun bacağı Anot (+), kısa bacağı Katot (-).", "Direnç (220Ω–330Ω) fazla akımı sınırlar; dirençsiz LED yanıp patlar!"],
          "Günlük hayatta pili nerelerde kullanırız?"),
     ],
     "steps": [
         ("Tinkercad Circuits bölümünü aç", "Tinkercad'de '+ Oluştur > Devre (Circuits)' seçeneğine tıkla.", "Sağdaki bileşen listesinden 9V Pil, LED, 330Ω Direnç ve Buton ekle."),
         ("Devreyi kablolarla bağla", "Kırmızı kablo artı (+), siyah kablo eksi (-) olsun; direnci LED'in bacağına seri bağla.", "Kablo rengini sol üstteki renk kutusundan seçebilirsin."),
         ("Simülasyonu Başlat", "'Simülasyonu Başlat'a bas ve butona tıklayıp LED'in yanışını gözlemle.", "Direnci çıkarırsan simülasyonun verdiği uyarıyı gör!"),
     ],
     "challenge": "Aynı pile paralel bağlı 2 farklı renkte LED ekleyip ikisinin de aynı parlaklıkta yanmasını sağla!",
     "debug_tip": "LED yanmıyorsa artı (+) ve eksi (-) bacaklarını ters bağlamış olabilirsin.",
     "discussion": ["Günlük hayatta pili nerelerde kullanırız?"],
     "notebook": {"kazanim": "Pil, direnç, LED ve buton elemanlarının görevlerini açıklar; Tinkercad Circuits'te basit elektrik devresi kurar.",
                  "etkinlik": "Tinkercad Circuits ortamında pil, direnç, buton ve LED ile ilk elektrik devresi simüle edildi."}},

    {"no": 26, "term": 2, "tool": "Tinkercad Circuits", "tool_url": "https://www.tinkercad.com/",
     "title": "Breadboard Kullanımı – LED'ler ile Dijital Pano",
     "aim": "Breadboard (deney tahtası) iç bağlantı yollarını kavramak, lehim yapmadan çoklu LED devresi ve ışıklı dijital pano kurmak.",
     "concepts": [
         ("Breadboard İç Bağlantı Haritası", "Üst ve alt kırmızı(+)/mavi(-) güç hatları YATAY bağlıdır; ortadaki a-e ve f-j beşli delik grupları DİKEY bağlıdır.",
          ["Ortadaki boşluk (köprü) iki tarafı ayırır; kısa devre olmaması için LED'in iki bacağını aynı dikey sütuna TAKMAYIZ!"],
          "Lehim yapmadan devreleri neden breadboard üzerinde deneriz?"),
     ],
     "steps": [
         ("Breadboard güç hatlarını bağla", "Pil veya güç kaynağından breadboard'un (+) kırmızı ve (-) siyah raylarına kablo çek.", "Fareyi bir deliğin üstüne getirince yeşil yanan delikler birbirine bağlıdır!"),
         ("Çoklu LED'leri breadboard'a diz", "En az 4 LED'i ayrı sütunlara yerleştir, her birinin önüne 330Ω direnç bağla.", "Bütün LED'lerin kısa (-) bacaklarını siyah GND rayına bağla."),
         ("Işıklı Dijital Pano oluştur", "LED'leri adının baş harfini veya bir sembolü oluşturacak şekilde dizip simülasyonu başlat!", "Yanmayan LED varsa sütun hizasını kontrol et."),
     ],
     "challenge": "Panona bir sürgülü anahtar (slide switch) ekleyerek tabelayı açıp kapatılabilir yap!",
     "debug_tip": "LED'in iki bacağı aynı dikey 5'li sütundaysa kısa devre olur ve yanmaz — yan sütuna kaydır.",
     "discussion": ["Işıklı dijital panoları günlük hayatta nerelerde görürüz?"],
     "notebook": {"kazanim": "Breadboard yatay güç rayları ile dikey bağlantı sütunlarını doğru kullanarak çoklu LED dijital pano devresi kurar.",
                  "etkinlik": "Breadboard iç yapısı keşfedildi; çoklu LED ve dirençlerle ışıklı dijital pano simülasyonu yapıldı."}},

    {"no": 27, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "tool_url": "https://www.tinkercad.com/",
     "title": "Arduino ile Trafik Lambası ve Karaşimşek Uygulaması",
     "aim": "Arduino UNO dijital çıkış pinlerini (pinMode OUTPUT, digitalWrite, delay) kullanarak Trafik Lambası ve Karaşimşek (sıralı LED) projelerini kodlamak.",
     "blocks": [
         ("events", "void setup()  [Pin 3, 4, 5, 6 → OUTPUT]", 0),
         ("control", "void loop()  [sürekli tekrarla]", 0),
         ("looks", "(3) pinini YÜKSEK (HIGH) yap", 1),
         ("control", "(0.2) saniye bekle  [delay(200)]", 1),
         ("looks", "(3) pinini ALÇAK (LOW) yap", 1),
         ("looks", "(4) pinini YÜKSEK → bekle → ALÇAK yap", 1),
         ("looks", "(5) ve (6) pinleri sırayla yakıp söndür", 1),
         ("end", "son", 0),
     ],
     "arduino_code": ARD_27,
     "code_note": "Scratch'teki 'yeşil bayrak' = Arduino'da void setup(), 'sürekli tekrarla' = void loop(), '1 sn bekle' = delay(1000)!",
     "concepts": [
         ("Arduino UNO ve Dijital Çıkış (HIGH / LOW)", "Arduino, yazdığımız koda göre pinlere 5V (HIGH = Yak) veya 0V (LOW = Söndür) gönderen mini bir bilgisayardır.",
          ["Trafik Lambası: Kırmızı (10 sn) → Sarı (2 sn) → Yeşil (10 sn).", "Karaşimşek: 4 LED'in 200 ms arayla sırayla akması."],
          "LED'leri niçin pil ile değil de Arduino ile çalıştırıyoruz?"),
     ],
     "steps": [
         ("Arduino + Breadboard devresini kur", "4 LED ve 4 adet 330Ω direnci Arduino'nun 3, 4, 5, 6 numaralı pinlerine, eksi uçları GND'ye bağla.", "Pin 0 ve 1 haberleşme pinidir; mümkünse 2–13 arası pinleri tercih et."),
         ("Karaşimşek kodunu Bloklar + Metin ile yaz", "Kod penceresini açıp Bloklar + Metin görünümüne geç ve sıralı yakma kodunu diz.", "Simülasyonu Başlat'a basıp ışıkların akışını izle."),
         ("Trafik Lambası uyarlamasını yap", "Kırmızı, Sarı, Yeşil 3 LED ile gerçek trafik lambası sürelerini kodla.", "Devre linkini portfolyona kaydet!"),
     ],
     "challenge": "Karaşimşek ışıklarının soldan sağa gidip sonra sağdan sola geri dönmesini sağla!",
     "debug_tip": "LED'ler hiç yanmıyorsa Arduino GND pinini breadboard'un eksi (-) hattına bağlamayı unutmuş olabilirsin.",
     "discussion": ["LED'leri başka hangi alanlarda kullanıyoruz?", "LED'i niçin pil ile değil de Arduino ile çalıştırıyoruz?"],
     "notebook": {"kazanim": "Arduino UNO dijital çıkış pinlerini blok ve C++ metin koduyla programlayarak Karaşimşek ve Trafik Lambası uygular.",
                  "etkinlik": "Tinkercad Circuits üzerinde Arduino UNO ile Karaşimşek ve Trafik Lambası devreleri kurulup kodlandı."}},

    {"no": 28, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "tool_url": "https://www.tinkercad.com/",
     "title": "Buton ile LED Yakma",
     "aim": "Arduino giriş (INPUT) ve çıkış (OUTPUT) pinlerini birlikte kullanarak butona basıldığında LED yakan karar yapısını (`if / else`) kodlamak.",
     "blocks": [
         ("events", "void setup()  [Pin 5: INPUT, Pin 3: OUTPUT]", 0),
         ("control", "void loop()  [sürekli tekrarla]", 0),
         ("control", "eğer <(5) dijital pini oku = 1> ise", 1),
         ("looks", "(3) pinini YÜKSEK (HIGH) yap", 2),
         ("control", "değilse", 1),
         ("looks", "(3) pinini ALÇAK (LOW) yap", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "arduino_code": ARD_28,
     "code_note": "Scratch'teki 'eğer tuşuna basıldı mı? ise / değilse' bloğunun Arduino'daki birebir karşılığı: if (digitalRead(5) == 1) { ... } else { ... }!",
     "concepts": [
         ("Dijital Giriş (INPUT) ve Pull-Down Direnç", "Butona basıldığında pin 5V (1), bırakıldığında 10KΩ direnç üzerinden GND (0) okur.",
          ["INPUT: Dış dünyadan bilgi okur (Buton, Sensör).", "OUTPUT: Dış dünyaya tepki verir (LED, Buzzer, Motor)."],
          "Günlük hayatta butona basınca çalışan hangi akıllı cihazlar vardır?"),
     ],
     "steps": [
         ("Buton + 10KΩ direnç ve LED + 330Ω devresini kur", "Butonu Pin 5'e (10KΩ ile GND'ye, diğer ucu 5V'a), LED'i Pin 3'e bağla.", "5V ve GND hatlarını breadboard'a temiz çek."),
         ("if / else karar yapısını kodla", "Pin 5 == 1 ise Pin 3 HIGH, değilse Pin 3 LOW olacak şekilde blokları/kodu yaz.", "Bloklar + Metin görünümünden C++ karşılığını incele."),
         ("Simülasyonda butonu test et", "Butona basılı tuttuğunda LED yanmalı, bıraktığında hemen sönmelidir.", "Tinkercad bağlantını portfolyona kaydet!"),
     ],
     "challenge": "Devreye 2. bir buton ekleyip 1. buton yeşil LED'i, 2. buton kırmızı LED'i yakacak şekilde geliştir!",
     "debug_tip": "Butona basmadığın halde LED rastgele yanıp sönüyorsa 10KΩ pull-down direncini GND'ye bağladığından emin ol.",
     "discussion": ["Buton (giriş) ve LED (çıkış) arasındaki fark nedir?"],
     "notebook": {"kazanim": "Arduino dijital giriş (INPUT) ve çıkış (OUTPUT) pinlerini if/else karar yapısıyla kullanarak buton kontrollü LED devresi kurar.",
                  "etkinlik": "Breadboard üzerinde buton ve LED devresi kurulup digitalRead ve if/else ile simüle edildi."}},

    {"no": 29, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "tool_url": "https://www.tinkercad.com/",
     "title": "Hareket Sensörü Kullanımı",
     "aim": "PIR hareket sensörünün çalışma mantığını kavramak ve hareket algılandığında LED ile Buzzer'ı çalıştıran akıllı alarm devresi kurmak.",
     "blocks": [
         ("events", "void setup()  [PIR: 5 INPUT, LED: 3, Buzzer: 4 OUTPUT]", 0),
         ("control", "void loop()  [sürekli tekrarla]", 0),
         ("control", "eğer <(5) dijital pini oku = 1> ise", 1),
         ("looks", "(3) LED ve (4) Buzzer → HIGH (200 ms)", 2),
         ("looks", "(3) LED ve (4) Buzzer → LOW (200 ms)", 2),
         ("control", "değilse", 1),
         ("looks", "(4) Buzzer → LOW", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "arduino_code": ARD_29,
     "code_note": "PIR sensörü tıpkı buton gibi dijital 1 (hareket var) veya 0 (hareket yok) sinyali gönderir — aynı if/else kalıbı çalışır!",
     "concepts": [
         ("PIR (Pasif Kızılötesi) Hareket Sensörü", "Canlıların yaydığı ısı (kızılötesi) değişimini algılayarak sinyal pininden 1 (HIGH) üretir.",
          ["3 bacak: Güç (5V), Toprak (GND), Sinyal (Pin 5)."],
          "Hareket sensörü günlük hayatta nerelerde kullanılır?"),
     ],
     "steps": [
         ("PIR sensör, LED ve Buzzer devresini kur", "PIR Sinyal'i Pin 5'e, LED'i Pin 3'e, Buzzer'ı Pin 4'e bağla.", "PIR Güç (+) 5V'a, Toprak (-) GND'ye gitmeli."),
         ("Alarm kodunu yaz", "Hareket algılanınca LED ve Buzzer 200 ms arayla yanıp sönerek uyarı versin.", "Hareket yoksa alarm susmalı."),
         ("Simülasyonda hareket simüle et", "Simülasyon çalışırken PIR sensörüne tıkla ve çıkan yeşil noktayı hareket ettir!", "Alarm çalıyorsa projen tamam!"),
     ],
     "challenge": "Alarm çalarken kırmızı LED yansın, hareket yokken güvenli olduğunu gösteren yeşil LED yansın!",
     "debug_tip": "Buzzer hiç susmuyorsa 'else' bloğunun içinde hem LED'i hem Buzzer'ı LOW yaptığından emin ol.",
     "discussion": ["Hareket sensörü nerelerde kullanılır?"],
     "notebook": {"kazanim": "PIR hareket sensöründen gelen dijital veriyi okuyarak LED ve buzzer uyarılı akıllı güvenlik alarmı kodlar.",
                  "etkinlik": "Tinkercad Circuits üzerinde PIR sensör, LED ve buzzer ile hareket algılamalı alarm devresi kuruldu."}},

    {"no": 30, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "tool_url": "https://www.tinkercad.com/",
     "title": "Mesafe Sensörü Kullanımı",
     "aim": "Ultrasonik mesafe sensörünün (HC-SR04) ses dalgasıyla mesafe ölçme mantığını kavrayıp 5 LED + Buzzer'lı kademeli park sensörü yapmak.",
     "blocks": [
         ("events", "void setup()  [Trig: 6, Echo: 7, LED/Buzzer: 8–12]", 0),
         ("control", "void loop()  [sürekli tekrarla]", 0),
         ("variables", "(uzaklik) = HC-SR04 mesafe oku (cm)", 1),
         ("control", "eğer <(uzaklik) < (10)> ise → Tüm LED'ler + Sürekli Bip", 1),
         ("control", "değilse eğer <(uzaklik) < (20)> ise → 3 LED + Hızlı Bip", 1),
         ("control", "değilse eğer <(uzaklik) < (30)> ise → 2 LED + Orta Bip", 1),
         ("control", "değilse eğer <(uzaklik) < (40)> ise → 1 LED + Yavaş Bip", 1),
         ("end", "son", 0),
     ],
     "arduino_code": ARD_30,
     "code_note": "Ultrasonik sensör yarasalar gibi insan kulağının duymadığı ses dalgası yollar; geri dönüş süresini ölçüp santimetreye (cm) çevirir!",
     "concepts": [
         ("HC-SR04 Ultrasonik Sensör ve Kademeli Koşul", "Trig pini ses dalgası gönderir, Echo pini yankının dönüş süresini ölçer (`uzaklik = sure / 29.1 / 2`).",
          ["4 kademeli if / else if zinciri: <10 cm, <20 cm, <30 cm, <40 cm!"],
          "Park sensörü bize ne gibi avantaj sağlar?"),
     ],
     "steps": [
         ("HC-SR04 ve 5 çıkış elemanını bağla", "Trig→6, Echo→7, LED'ler→8-11, Buzzer→12 pinlerine bağla.", "VCC 5V'a, GND eksiye bağlanır."),
         ("Kademeli park sensörü kodunu yaz", "Mesafe azaldıkça daha fazla LED yansın ve Buzzer daha sık ötsün.", "Seri Monitörü açarak ölçülen cm değerini canlı izle!"),
         ("Engeli yaklaştırıp uzaklaştır", "Simülasyonda sensöre tıklayıp mavi engel noktasını 5 cm ile 60 cm arasında sürükle.", "Her mesafe bandında LED sayısının değiştiğini doğrula."),
     ],
     "challenge": "Mesafe 10 cm'den küçük olduğunda Seri Monitöre 'DİKKAT! DUR!' uyarısı yazdır!",
     "debug_tip": "Mesafe hep 0 görünüyorsa Trig ve Echo pin numaralarının kodla birebir eşleştiğini kontrol et.",
     "discussion": ["Park sensörü bize ne gibi avantaj sağlar?"],
     "notebook": {"kazanim": "Ultrasonik mesafe sensörüyle cm cinsinden mesafe ölçer ve çok kademeli if/else if yapısıyla park sensörü kodlar.",
                  "etkinlik": "HC-SR04 ultrasonik sensör, LED'ler ve buzzer kullanılarak kademeli park sensörü devresi simüle edildi."}},

    {"no": 31, "term": 2, "tool": "Tinkercad Circuits (Arduino)", "tool_url": "https://www.tinkercad.com/",
     "title": "DC Motor ve Servo Motor Kullanımı",
     "aim": "DC motorun dönüş yönü ve hızını (PWM `analogWrite`), Servo motorun ise 0°–180° açı konumunu Arduino ile programlamak.",
     "blocks": [
         ("events", "void setup()  [DC: Pin 5-6, Servo: Pin 7]", 0),
         ("control", "void loop()  [sürekli tekrarla]", 0),
         ("motion", "DC Motor ileri (5 HIGH, 6 LOW) → 3 sn", 1),
         ("motion", "DC Motor geri (5 LOW, 6 HIGH) → 3 sn", 1),
         ("motion", "Servo açısını (0°) → (90°) → (180°) yap", 1),
         ("motion", "PWM hız kontrolü: analogWrite(5, 100) / (6, 200)", 1),
         ("end", "son", 0),
     ],
     "arduino_code": ARD_31,
     "code_note": "DC motor sürekli döner (tekerlek/vantilatör), Servo motor tam istediğin açıya (0°–180°) gider (bariyer/robot kol)!",
     "concepts": [
         ("DC Motor vs Servo Motor", "DC motor hız ve yön (ileri/geri) kontrolü yapar; Servo motor hassas açı kontrolü yapar.",
          ["analogWrite(pin, 0..255) ile PWM hız ayarı yapılır (0 dur, 128 orta, 255 tam hız)."],
          "Otomatik otopark bariyerinde DC motor mu yoksa Servo motor mu kullanırsın?"),
     ],
     "steps": [
         ("DC Motor ve Servo Motoru bağla", "Servo sinyalini Pin 7'ye (+5V ve GND), DC motor kontrol hatlarını Pin 5 ve 6'ya bağla.", "Pin 5 ve 6 (~) PWM destekli pinlerdir!"),
         ("Yön, açı ve PWM hız kodunu yaz", "Servo.h kütüphanesiyle 0°, 90°, 180° açılarını ve DC motor yön/hız değişimini kodla.", "Simülasyonu Başlat ve motor hareketlerini gözlemle."),
         ("Kendi açını dene", "Servo açısını 45° ve 135° yaparak kolun durduğu açıyı izle.", "Tinkercad devreni portfolyona kaydet!"),
     ],
     "challenge": "28. haftadaki butonu ekleyip butona basınca Servo bariyer 90° açılsın, bırakınca 0° kapansın!",
     "debug_tip": "Servo hiç kıpırdamıyorsa güç (kırmızı) ve toprak (kahverengi/siyah) kablolarının 5V/GND bağlantısını kontrol et.",
     "discussion": ["DC motor ve Servo motor günlük hayatta hangi cihazlarda kullanılır?"],
     "notebook": {"kazanim": "DC motorun yön ve PWM hız kontrolünü, Servo motorun ise 0°–180° açı kontrolünü Arduino ile programlar.",
                  "etkinlik": "Tinkercad Circuits üzerinde DC motor ve mikro servo motor birlikte bağlanarak yön, hız ve açı kodları simüle edildi."}},

    {"no": 32, "term": 2, "tool": "Tinkercad / MakeCode Micro:bit", "tool_url": "https://makecode.microbit.org/",
     "title": "Micro:bit Kullanımı",
     "aim": "Farklı bir mikrodenetleyici kartı olan BBC Micro:bit'i tanımak; 5×5 LED matris ekranı ve A/B butonlarını blok kodlarla programlamak.",
     "blocks": [
         ("events", "başlangıçta (on start)", 0),
         ("looks", "simge göster [♥ Kalp]", 1),
         ("looks", "dize göster (MERHABA)", 1),
         ("events", "süresiz (forever)", 0),
         ("control", "eğer <A düğmesine basıldı mı?> ise", 1),
         ("looks", "simge göster [☺ Gülen Yüz]", 2),
         ("end", "son", 1),
         ("control", "eğer <B düğmesine basıldı mı?> ise", 1),
         ("looks", "simge göster [★ Yıldız]", 2),
         ("end", "son", 1),
         ("end", "son", 0),
     ],
     "code_note": "Micro:bit'in 'başlangıçta' bloğu = Arduino void setup(), 'süresiz' bloğu = void loop()! Bütün mikrodenetleyiciler aynı mantıkla çalışır.",
     "concepts": [
         ("BBC Micro:bit Kartı", "Üzerinde 25 adet LED'den oluşan 5×5 ekran, A ve B butonları, sıcaklık, pusula ve ivme sensörü bulunan cep bilgisayarıdır.",
          ["5×5 LED matrisi standart İngilizce ASCII karakter tablosunu kullandığı için Ü, İ, Ç, Ş, Ğ yerine U, I, C, S, G yazılır!"],
          "Başlangıçta ve süresiz blokları arasındaki fark nedir? Micro:bit neden 'Ü, İ, Ç' harflerini göstermedi?"),
     ],
     "steps": [
         ("Tinkercad Circuits veya MakeCode'da Micro:bit aç", "Bileşenlerden BBC Micro:bit'i sahneye ekle ve Kod penceresini aç.", "İstersen makecode.microbit.org üzerinden de simülatörü kullanabilirsin."),
         ("LED ekrana simge ve kayan yazı yazdır", "Başlangıçta kalp simgesi ve kendi adını (İngilizce karakterlerle) kaydır.", "Örneğin: 'GÜNAYDIN' yerine 'GUNAYDIN' yaz."),
         ("A ve B butonlarıyla etkileşim ekle", "A'ya basınca gülen yüz, B'ye basınca yıldız veya zar sayısı (1–6 rastgele) göster!", "1. Seviyeyi başarıyla tamamladın — 2. Seviye Robotik Kodlama'ya hazırsın!"),
     ],
     "challenge": "Micro:bit sallandığında (on shake) 1 ile 6 arasında rastgele sayı gösteren Dijital Zar yap!",
     "debug_tip": "Türkçe harfler ekranda boşluk çıkıyorsa Ü→U, İ→I, Ş→S, Ç→C, Ö→O, Ğ→G harflerini kullan.",
     "discussion": ["Başlangıçta ve süresiz blokları arasındaki fark nedir?", "Micro:bit neden 'Ü, İ, Ç' harflerini göstermedi?"],
     "notebook": {"kazanim": "BBC Micro:bit kartının 5×5 LED ekranını ve A/B butonlarını blok tabanlı ortamda programlar; farklı kartlar arasındaki ortak kodlama mantığını açıklar.",
                  "etkinlik": "Micro:bit simülatöründe başlangıçta/süresiz döngüleri, LED simgeler, kayan yazı ve buton uygulamaları yapıldı."}},
]


SPIRAL_MAP = {
    1:  {"prev": "İlk dersimiz! Bilgisayarla güvenli tanışma ve temel kurallar.",
         "new": "Donanım-yazılım ayrımı, güvenli açma-kapama ve doğru oturuş alışkanlığı.",
         "next": "Haftaya bu donanımlar içinden Fare ve Klavyeyi ustalıkla kullanıp kendi klasörümüzü açacağız."},
    2:  {"prev": "1. haftada tanıdığımız fare ve klavye giriş birimlerini pratiğe döküyoruz.",
         "new": "Sağ/sol tık, çift tık, yeni klasör oluşturma, yeniden adlandırma ve simge değiştirme.",
         "next": "Haftaya fareye gerek kalmadan tek saniyede işlem yapan Klavye Kısayollarını öğreneceğiz."},
    3:  {"prev": "2. haftadaki klavye ve klasör yönetimi becerisini hızlandırıyoruz.",
         "new": "Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+S, Alt+Tab kısayolları ve özel tuşlar.",
         "next": "Haftaya internetten güvenli görsel indirip bu kısayollarla kendi klasörümüze arşivleyeceğiz."},
    4:  {"prev": "2–3. haftadaki klasör düzeni ve kısayolları dosya yönetiminde kullanıyoruz.",
         "new": "Dosya uzantıları (.png, .jpg, .sb3, .pdf) ve görsel indirip arşivleme.",
         "next": "Haftaya bilgisayara adım adım komut verme mantığını (Algoritma) kuracağız."},
    5:  {"prev": "1–4. haftadaki temel bilgisayar hâkimiyeti üzerine düşünme becerisi ekliyoruz.",
         "new": "Algoritma kurma, sıralı adım dizisi, en kısa yol ve Code.org blok bulmacaları.",
         "next": "Haftaya bu algoritmik adımları gerçek programlama ortamı Scratch 3.0'a taşıyoruz!"},
    6:  {"prev": "5. haftada Code.org ile kurduğumuz sıralı blok ve döngü mantığını Scratch 3.0'a aktarıyoruz.",
         "new": "Scratch arayüzü, dekor ekleme, 3 kukla (Kedi, Ayı, Güvercin), sürekli tekrarla, kostüm değişimi ve paralel ses.",
         "next": "Haftaya bu döngü ve kostüm animasyonunun içine ilk karar yapımızı ('eğer ... değiyor mu?') ekleyeceğiz."},
    7:  {"prev": "6. haftanın sürekli döngü, kostüm değiştirme, kenardan sekme ve sol-sağ dönüş bloklarını kullanıyoruz.",
         "new": "İlk karar yapısı (eğer <Shark değiyor mu?> ise → gizle), yeşil bayrakta göster sıfırlaması, çapraz açı (104°/118°) ve kukla çoğaltma.",
         "next": "Haftaya 'eğer ... ise' karar yapısını klavye ok tuşları ve renk algılama ile birleştirip ilk oyunumuzu yapacağız!"},
    8:  {"prev": "7. haftanın 'eğer değiyor mu?' karar bloğunu ve çoklu kukla çoğaltmayı Labirent oyununa taşıyoruz.",
         "new": "4 ok tuşu kontrolü (x/y değiştir), damlalıkla renk algılama (Siyah duvar / Kırmızı çıkış), 3 dekor (oyun/kazanma/kaybetme) ve süzülen devriye şövalyeleri.",
         "next": "Haftaya bu ok tuşu, 3 dekor ve renk algılama iskeletinin üzerine ilk değişkenimizi ('puan') ekleyeceğiz!"},
    9:  {"prev": "8. haftadaki sağ/sol ok tuşu, 3 dekor (oyun/kazan/kaybet) ve zemin renk algılamasını yeniden kullanıyoruz.",
         "new": "İlk değişkenimiz ('puan' = 0 → +1 → 10'da kazan!) ve tavanda gizli gezen yön hedefi (Arrow1) ile rastgele sekme açısı.",
         "next": "Haftaya 8. haftanın Labirentine ve 9. haftanın değişken bilgisine 'Kalan Süre' geri sayım sayacı ve ilk Sahne kodumuzu ekleyeceğiz!"},
    10: {"prev": "8. haftadaki Labirent oyunumuzu (4 ok, duvar/çıkış, devriye) ve 9. haftadaki Değişken kavramını birleştiriyoruz.",
         "new": "İlk Sahne (Dekor) blok kodu (fon müziği), paralel 2. yeşil bayrakta 'Kalan Süre' geri sayımı (15 → 0) ve -1 azaltma.",
         "next": "Haftaya 9. haftanın PUAN'ı ile 10. haftanın SÜRE'sini tek oyunda birleştirip yerçekimiyle düşen elmaları toplayacağız!"},
    11: {"prev": "9. haftanın PUAN değişkenini, 10. haftanın Sahne SÜRE geri sayımını ve sağ/sol ok + zemin algılamayı birleştiriyoruz.",
         "new": "Yerçekimi simülasyonu (rastgele X, y: 180'den doğup y konumunu -5 / -3 değiştirme) ve farklı hızlarda düşen çoklu kuklalar.",
         "next": "Haftaya bu Elma Toplama oyununa tek hatada kaybetmek yerine 'Kalan Can = 3' hak sistemi ve ödül/tuzak kalpler ekleyeceğiz!"},
    12: {"prev": "11. haftadaki Elma Toplama oyununun birebir devamı: PUAN + SÜRE + rastgele düşen elmalar.",
         "new": "3. değişkenimiz 'Kalan Can = 3', '< 1' güvenlik kontrolü, 4 kademeli elma hızı ve ödül (+1 Can Kalp) / tuzak (-1 Can Mor Kalp).",
         "next": "Haftaya 8. haftanın Labirentini, 10. haftanın Süresini ve 11. haftanın Puanını İKİ KİŞİLİK (Multiplayer) yarışa dönüştüreceğiz!"},
    13: {"prev": "8. haftanın Labirenti + 10. haftanın Sahne Kalan Süresi & müziği + 11. haftanın Puan sayacı (artık Mavi ve Yeşil 2 takım!).",
         "new": "Aynı klavyede iki bağımsız oyuncu (W-A-S-D ve Ok Tuşları), hata yapınca rakibe puan yazma ve adil oyun dengesi.",
         "next": "Haftaya 6–13'te öğrendiğimiz tüm bloklarla hareketli/akan dekorlu kendi özgün oyun projemize başlayacağız!"},
    14: {"prev": "6–13. haftalardaki 4 ok kontrolü, Puan, Kalan Can, Sahne hakemi ve farklı hızda düşen kuklaları proje şablonunda birleştiriyoruz.",
         "new": "3 kareli akan asfalt yol dekor animasyonu (yol_çizgisi-1/2/3), koordinat sınırı (y < -175, x: -90..90) ve özgün oyun tasarımı.",
         "next": "Haftaya projemize kazanma/kaybetme ince ayarları, kırılabilir nesneler ('durdur bu diziyi') ve akran testi ekleyeceğiz."},
    15: {"prev": "9. haftanın Top Sektirmesi + 10. haftanın Kalan Süresi + 12. haftanın Kalan Canı + 14. haftadaki proje altyapısı.",
         "new": "18 kırılabilir tuğla dizilimi, 'durdur (bu diziyi)' ile tekil kukla kilitleme, akran hata ayıklama (debug) ve final kayıt.",
         "next": "Haftaya bitirdiğimiz özgün Scratch 3.0 oyunlarını akıllı tahtada sınıfımıza sunacağız!"},
    16: {"prev": "1–15. haftalarda portfolyomuzda biriken Scratch oyunlarımız ve 14–15. haftada bitirdiğimiz özgün proje.",
         "new": "2 dakikalık teknik oyun sunumu (amaç, değişkenler, canlı oynanış) ve yapıcı akran geri bildirimi.",
         "next": "2. Döneme geçiyoruz! Haftaya 3D tasarımın temeli olan 2 boyutlu (2D) geometrik çizimle başlayacağız."},
    17: {"prev": "1. dönemdeki fare hâkimiyeti (2. hafta) ve dosya kaydetme (4. hafta) becerilerini tasarım dünyasına taşıyoruz.",
         "new": "Paint ile 2D (en × boy) şekil çizimi, boya kovası ve 2D ↔ 3D (yükseklik/derinlik) farkı.",
         "next": "Haftaya 2D şekilleri gerçek 3 boyutlu nesnelere dönüştüreceğimiz Tinkercad 3D ortamına giriyoruz!"},
    18: {"prev": "17. haftada kavradığımız 2D-3D farkını Tinkercad çalışma düzleminde üç eksene taşıyoruz.",
         "new": "Tinkercad giriş, mm/cm ızgarası, ViewCube kamera açıları ve temel katı 3D şekiller (Kutu, Silindir, Çatı).",
         "next": "Haftaya yerleştirdiğimiz 3D şekilleri milimetre hassasiyetiyle boyutlandırıp 3 eksende döndüreceğiz."},
    19: {"prev": "18. haftada çalışma düzlemine koyduğumuz temel 3D şekilleri artık ölçülü mühendislik parçalarına çeviriyoruz.",
         "new": "Milimetre (mm) cinsinden en-boy-yükseklik girme, 3 eksende açısal döndürme ve 'D' tuşuyla zemine oturtma.",
         "next": "Haftaya bu ölçülü şekillerin içini 'Delik' araçlarıyla oyup fonksiyonel kalemlik/anahtarlık üreteceğiz!"},
    20: {"prev": "19. haftanın mm boyutlandırma ve yerden yükseklik ayarını (taban payı 5 mm) delik oyma işleminde kullanıyoruz.",
         "new": "Katı + Delik (Boolean çıkarma) ve Ctrl+G ile gruplandırarak içi oyuk 3D kalemlik/kupa tasarımı.",
         "next": "Haftaya hazır geometrik şekillerin ötesine geçip serbest el çizimini (Scribble) 3D modele dönüştüreceğiz."},
    21: {"prev": "17. haftadaki 2D çizim fikrini ve 20. haftadaki gruplama becerisini organik 3D eskizlerle birleştiriyoruz.",
         "new": "Scribble serbest çizim aracı, ekstrüzyon ve döndürme eskizi ile özgün rozet/maskot tasarımı.",
         "next": "Haftaya tüm 3D parçalarımızı profesyonel biçimde hizalayıp (L) aynalamayı (M) ve kopyalamayı (Ctrl+D) öğreneceğiz."},
    22: {"prev": "19–21. haftalarda ürettiğimiz parçaları göz kararı değil tam simetri ve hizalamayla birleştiriyoruz.",
         "new": "Hizala (L), Aynala/Çevir (M), akıllı çoğaltma (Ctrl+D) ve cetvel aracıyla simetrik 3D montaj.",
         "next": "Haftaya tüm Tinkercad 3D araçlarını bir araya getirip 3D yazıcıya hazır özgün final modelimizi tasarlayacağız!"},
    23: {"prev": "18–22. haftalardaki tüm 3D becerileri (ölçü, delik, Scribble, hizalama, aynalama) tek projede topluyoruz.",
         "new": "Üretilebilir özgün 3D tasarım, çıkıntı/destek kontrolü ve .STL dışa aktarma + portfolyo kaydı.",
         "next": "Haftaya 3D yazıcıların bu .STL dosyalarını nasıl katman katman gerçeğe dönüştürdüğünü inceleyeceğiz."},
    24: {"prev": "23. haftada ürettiğimiz .STL 3D model dosyasının baskı sürecini uçtan uca inceliyoruz.",
         "new": "3D yazıcı parçaları (nozul, tabla, filament PLA), dilimleme (slicing), katman yüksekliği ve dolgu oranı.",
         "next": "Haftaya fiziksel robotiğin kalbine geçiyoruz: Temel Elektronik ve Tinkercad Circuits simülasyonu!"},
    25: {"prev": "18. haftada açtığımız aynı Tinkercad hesabında bu kez '3B Tasarım' yerine 'Devreler (Circuits)' bölümüne geçiyoruz.",
         "new": "Elektrik akımı, açık/kapalı devre, LED anot (+)/katot (-), pil, direnç ve breadboard (devre tahtası) mantığı.",
         "next": "Haftaya elle açıp kapattığımız LED'leri programlanabilir beyin olan Arduino UNO'ya bağlayacağız!"},
    26: {"prev": "25. haftadaki LED + direnç + breadboard devremizi artık pil yerine Arduino UNO pinleriyle kontrol ediyoruz.",
         "new": "Arduino UNO kartı (dijital pinler, GND, 5V), ilk 'LED Yak-Söndür (Blink)' blok kodu ve metin karşılığı.",
         "next": "Haftaya tek LED yerine birden çok LED'i sırayla yakarak Karaşimşek ve Trafik Lambası yapacağız!"},
    27: {"prev": "26. haftadaki tek LED yak-söndür kodunu çoklu pin kontrolü ve zamanlamayla genişletiyoruz.",
         "new": "4 LED'li Karaşimşek ve 3 LED'li (Kırmızı-Sarı-Yeşil) Trafik Lambası devresi + Arduino for döngüsü.",
         "next": "Haftaya devrenin sadece çıktı vermesini değil, dışarıdan 'Buton' girdisi okumasını öğreneceğiz!"},
    28: {"prev": "1. dönemdeki 'eğer tuşuna basıldı mı?' (Scratch) koşulunu şimdi gerçek elektronik 'Buton' ile birleştiriyoruz!",
         "new": "Dijital giriş (INPUT / digitalRead), pull-down dirençli buton devresi ve 'eğer buton = 1 ise LED yak' koşulu.",
         "next": "Haftaya insan parmağıyla basılan buton yerine hareketi kendiliğinden algılayan PIR sensörüne geçeceğiz!"},
    29: {"prev": "28. haftadaki dijital giriş ('digitalRead == 1') kodunu birebir koruyup buton yerine akıllı sensör takıyoruz!",
         "new": "PIR Hareket Sensörü, Buzzer (sesli uyarı) ve otomatik akıllı alarm/koridor lambası sistemi.",
         "next": "Haftaya sadece var/yok (0-1) yerine santimetre cinsinden mesafe ölçen Ultrasonik Sensöre geçeceğiz!"},
    30: {"prev": "28–29. haftadaki sensör + LED/Buzzer alarm mantığını sayısal mesafe karşılaştırmasıyla birleştiriyoruz.",
         "new": "HC-SR04 Ultrasonik Mesafe Sensörü (Trig/Echo), Seri Monitör (Serial.println) ve kademeli araba park sensörü.",
         "next": "Haftaya ışık ve ses çıktılarının ötesine geçip mekanik hareket üreten DC ve Servo motorları kontrol edeceğiz!"},
    31: {"prev": "27–30. haftadaki pin çıkışı ve zamanlama kodlarını artık hareket eden robot aktüatörlerine bağlıyoruz.",
         "new": "DC Motor yön/hız kontrolü (analogWrite PWM) ve Servo Motor (0°–90°–180° açısal kontrol) — 2. Seviye robotlara doğrudan köprü!",
         "next": "Son haftamızda başka bir popüler mikrodenetleyici olan BBC Micro:bit ile çoklu platform deneyimi kazanacağız!"},
    32: {"prev": "1. dönemdeki blok kodlama ve 25–31. haftalardaki Arduino sensör/çıktı mantığını yeni bir karta uyarlıyoruz.",
         "new": "BBC Micro:bit (MakeCode): 5×5 LED matrisi, A/B butonları, dâhili sıcaklık/ivme sensörleri ve yıl sonu portfolyo değerlendirmesi.",
         "next": "Tebrikler! 2. Seviye Robotik Kodlama (gerçek mBot2 + fiziksel Arduino UNO) atölyesine hazırsın!"},
}


def register_robotik(COURSES, SESSIONS, STUDENT):
    by_no = {w["no"]: w for w in WEEKS}
    mods = []
    for mname, nos in MODULES:
        mods.append((mname, [(n, by_no[n]["title"], by_no[n]["tool"], "hazir") for n in nos]))

    COURSES["robotik"] = {
        "group": "Bilgi Evleri Dersleri",
        "title": "1. Seviye Robotik ve Kodlamaya Giriş",
        "grade": "4. ve 5. sınıf · Bilgi Evleri",
        "accent": "#2563eb",
        "accent_soft": "#dbeafe",
        "intro": "Bilgi Evleri 1. Seviye resmî 32 oturumluk atölye: 1. dönem temel bilgisayar, algoritma ve Scratch 3.0 oyunları; 2. dönem Paint, Tinkercad 3D tasarım, temel elektronik, Arduino ve Micro:bit.",
        "extra_links": [
            ("Öğrenci Girişi · Sitede Scratch 3.0 & Portfolyom", "portfolyo.html"),
            ("Blok Sözlüğü ve Scratch ↔ Arduino Köprüsü", "blok-sozlugu.html"),
        ],
        "modules": mods,
    }

    for w in WEEKS:
        no = w["no"]
        skey = f"robotik-{no}"
        term = w["term"]
        accent = "#2563eb" if term == 1 else "#0f766e"
        soft = "#dbeafe" if term == 1 else "#ccfbf1"
        icon = _icon_for(no)

        orn = ORNEK_OTURUMLAR.get(no)
        sb3_file = orn["sb3_file"] if orn else w.get("sb3_file")
        assets = orn["assets"] if orn else w.get("assets")
        sprite_guides = orn["guides"] if orn else w.get("sprite_guides")
        game_scenario = orn["scenario"] if orn else None

        # Tahta sunumu ve ozet kod blogu: gercek ornek varsa ilk kukla/sahne kodunu kullan
        blocks = w.get("blocks")
        if orn:
            first_blk = None
            for g in sprite_guides:
                if g.get("scripts"):
                    first_blk = g["scripts"][0][1]
                    if g.get("kind") == "kukla":
                        break
            if first_blk:
                # Aynı betik kart kart büyüyorsa (6.9.2) özet onun son hâlidir
                ad0 = next(t for g in sprite_guides for t, b in g.get("scripts") or [] if b is first_blk)
                first_blk = [b for g in sprite_guides for t, b in g.get("scripts") or [] if t == ad0][-1]
                blocks = [b[:3] for b in first_blk]

        slides = [{
            "kind": "acilis",
            "title": w["title"],
            "lead": game_scenario["hikaye"] if game_scenario else w["aim"],
            "question": w["discussion"][0] if w.get("discussion") else "Bugün ne üreteceğiz?",
            "svg": _svg_card(f"{term}. DÖNEM · OTURUM {no}", w["title"], w["aim"], accent, soft, icon),
        }]
        for ci, (cname, cdef, cex, cask) in enumerate(w["concepts"], 1):
            slides.append({
                "kind": "kavram",
                "no": ci,
                "name": cname,
                "definition": cdef,
                "examples": cex,
                "ask": cask,
                "svg": _svg_card(f"KAVRAM {ci}", cname, cdef, accent, soft, icon),
            })
        if blocks or w.get("arduino_code"):
            slides.append({
                "kind": "kod",
                "title": (f"Örnek Kod: {game_scenario['ad']}" if game_scenario else "Scratch 3.0 Kod Blokları") if term == 1 else "Bloklar ↔ Arduino / Micro:bit Kodu",
                "blocks": blocks,
                "arduino_code": w.get("arduino_code"),
                "note": w.get("code_note") or "",
            })
        gorev_adimlari = (
            [f"{g['adim']} ({g['hedef']})" for g in sprite_guides]
            if orn else [f"{t}: {d}" for t, d, _ in w["steps"]]
        )
        # Akışını kendi veren oturum (guide'larda "asama", MIMARI 6.9.2): tahtada kart adları değil adım adları yazar
        akis = [g["asama"]["baslik"] for g in sprite_guides or [] if orn and g.get("asama")]
        if akis:
            gorev_adimlari = akis
        slides.append({
            "kind": "gorev",
            "no": 1,
            "title": "Adım Adım Uygulama",
            "steps": gorev_adimlari,
            "svg": None,
            "note": w["debug_tip"],
        })
        slides.append({
            "kind": "kontrol",
            "items": ((akis[:6] or [g["adim"] for g in sprite_guides[:5]]) if orn else [t for t, _, _ in w["steps"]]) + ["Çalışmamı test edip portfolyoma kaydettim."],
            "extra": w["challenge"],
        })
        slides.append({
            "kind": "gunluk",
            "question": w["discussion"][-1] if w.get("discussion") else "Bugün en çok ne öğrendin?",
            "closing": "Çalışmanı portfolyona kaydetmeyi unutma!",
        })

        slinks = list(w.get("extra_links") or [])
        if "Scratch" in w["tool"]:
            slinks.insert(0, ("Sitede Scratch 3.0 Aç & Portfolyoma Kaydet", f"portfolyo.html?oturum={skey}&sekme=atolye"))
        elif "Tinkercad" in w["tool"] or "Micro:bit" in w["tool"]:
            slinks.insert(0, ("Projemi Portfolyoma Kaydet", f"portfolyo.html?oturum={skey}&sekme=atolye"))
        if sb3_file:
            sb_ext = ".sb2" if sb3_file.endswith(".sb2") else ".sb3"
            slinks.append((f"Hazır Örnek ({sb_ext}) İndir", sb3_file))
        slinks.append(("Blok Sözlüğü & Rehber", "blok-sozlugu.html"))

        backup_txt = (
            "İnternet yavaşlarsa masaüstündeki Scratch 3 Desktop veya Paint kullanılır; kod blokları bu sayfadan takip edilir."
            if term == 1 or no == 17 else
            "İnternet kesilirse öğretmen ekranından devre şeması, blok ve Arduino C++ kodları incelenir; bağlantılar deftere çizilir."
        )

        SESSIONS[skey] = {
            "course": "robotik",
            "no": no,
            "term": term,
            "title": w["title"],
            "aim": w["aim"],
            "tool": w["tool"],
            "tool_name": w["tool"],
            "tool_url": w.get("tool_url"),
            "tool_open": "Scratch 3.0'ı aç" if "Scratch" in w["tool"] else ("Tinkercad'i aç" if "Tinkercad" in w["tool"] else ("MakeCode'u aç" if "Micro:bit" in w["tool"] else f"{w['tool']} aç")),
            "backup": backup_txt,
            "student_links": slinks,
            "spiral": SPIRAL_MAP.get(no),
            "sb3_file": sb3_file,
            "assets": assets,
            **({"amac": orn["amac"], "assets_not": orn["assets_not"], "ornek_notu": orn["ornek_notu"]} if akis else {}),
            "game_scenario": game_scenario,
            "sprite_guides": sprite_guides,
            "blocks": blocks,
            "arduino_code": w.get("arduino_code"),
            "code_note": w.get("code_note"),
            "challenge": w["challenge"],
            "debug_tip": w["debug_tip"],
            "discussion": w["discussion"],
            "notebook": w["notebook"],
            "slides": slides,
            "kahoot": {"title": f"Oturum {no} - {w['title']}", "count": 10},
        }

        st_steps = []
        if akis:
            am, sc = orn["amac"], game_scenario
            st_steps += [
                {"t": "Bu projeyi neden yapıyoruz?", "d": am["neden"], "stuck": "", "svg": "",
                 "akis": {"yap": [f"{k}. {v}" for k, v in am["kazan"]], "nedenler": [("Bitince elinde ne olacak?", am["sonuc"])]}},
                {"t": "Oyunun kuralları", "d": sc["hikaye"], "stuck": "", "svg": "",
                 "akis": {"tablo": (["Kural", "Nasıl?"], [["Kontrol", sc["kontroller"]], ["Kazanma", sc["kazanma"]], ["Kaybetme", sc["kaybetme"]]]
                                    + [["Parçalar", " · ".join(am["parcalar"])]])}},
            ]
            ad = ""
            for g in sprite_guides:
                ad = g["asama"]["baslik"] if g.get("asama") else ad
                st_steps.append({"t": g["adim"], "d": g["aciklama"], "stuck": "", "svg": "", "asama": ad, "akis": g})
        elif orn:
            sc = game_scenario
            st_steps.append({
                "t": f"Oyunun Senaryosu: {sc['ad']}",
                "d": f"{sc['hikaye']} Kontroller: {sc['kontroller']} Kazanma: {sc['kazanma']} Kaybetme: {sc['kaybetme']}",
                "stuck": "Önce hikâyeyi ve kuralları anla; sonra sırayla Dekor → Sahne Kodu → Değişken → Kukla adımlarını uygula!",
                "svg": _svg_card("OYUN SENARYOSU", sc["ad"][:38], sc["kontroller"][:58], accent, soft, "🎮"),
            })
            for gidx, g in enumerate(sprite_guides, 1):
                if g.get("kind") == "dekor":
                    dk_ozet = " · ".join(f"Dekor '{dk['ad']}': {dk['yazi']}" for dk in g.get("dekorlar", []))
                    st_steps.append({
                        "t": g["adim"],
                        "d": f"{g.get('aciklama', '')} {dk_ozet}".strip(),
                        "stuck": "Dekor isimlerini harfi harfine doğru yaz (ör. oyun, kazan, kaybet) — kod blokları bu isimleri arayacak!",
                        "svg": _svg_step(gidx, g["adim"], g["hedef"], term),
                    })
                elif g.get("kind") == "degisken":
                    if g.get("degiskenler"):
                        vr_ozet = " · ".join(f"{v['ad']} (başlangıç: {v['baslangic']}): {v['gorev']}" for v in g["degiskenler"])
                        st_steps.append({
                            "t": g["adim"],
                            "d": f"{g.get('aciklama', '')} {vr_ozet}".strip(),
                            "stuck": "Turuncu Değişkenler kategorisinden 'Bir Değişken Oluştur → Tüm kuklalar için' seç!",
                            "svg": _svg_step(gidx, g["adim"], g["hedef"], term),
                        })
                    else:
                        st_steps.append({
                            "t": g["adim"],
                            "d": g.get("yok_mesaji", "Bu oyunda değişken yok."),
                            "stuck": "Değişken oluşturmadan doğrudan sonraki adıma geçebilirsin.",
                            "svg": _svg_step(gidx, g["adim"], "Değişken Yok", term),
                        })
                elif g.get("scripts"):
                    why_txt = " | ".join(f"{k}: {v}" for k, v in (g.get("nedenler") or [])[:3])
                    for stitle, sblocks in g["scripts"]:
                        st_steps.append({
                            "t": f"{g['adim']} — {stitle}",
                            "d": g.get("aciklama") or f"{g['hedef']} için aşağıdaki blokları sırayla birleştir.",
                            "stuck": f"Neden? {why_txt}" if why_txt else w["debug_tip"],
                            "blocks": sblocks,
                            "svg": "",
                        })
                else:
                    st_steps.append({
                        "t": g["adim"],
                        "d": g.get("yok_mesaji") or g.get("aciklama") or "",
                        "stuck": w["debug_tip"],
                        "svg": _svg_step(gidx, g["adim"], g["hedef"], term),
                    })
        else:
            for idx, (st_t, st_d, st_stuck) in enumerate(w["steps"], 1):
                st_steps.append({"t": st_t, "d": st_d, "stuck": st_stuck, "svg": _svg_step(idx, st_t, st_d, term)})
            if blocks or w.get("arduino_code"):
                st_steps.append({
                    "t": "Kodları İncele ve Karşılaştır",
                    "d": w.get("code_note") or "Renkli kod bloklarını kendi ekranındaki bloklarla satır satır karşılaştır.",
                    "stuck": w["debug_tip"],
                    "blocks": blocks,
                    "arduino_code": w.get("arduino_code"),
                    "svg": "",
                })
        st_steps.append({
            "t": "Yıldızlı Meydan Okuma",
            "d": w["challenge"],
            "stuck": "Önce ana görevi hatasız bitir, sonra bu yıldızlı görevi dene!",
            "svg": _svg_card("★ MEYDAN OKUMA", "Erken Bitirene Görev", w["challenge"], "#b45309", "#fef3c7", "⭐"),
        })
        STUDENT[skey] = {"title": f"Oturum {no} · {w['title']}", "intro": game_scenario["hikaye"] if game_scenario else w["aim"], "steps": st_steps}
