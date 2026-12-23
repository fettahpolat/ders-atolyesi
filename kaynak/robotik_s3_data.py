# -*- coding: utf-8 -*-
"""Yeni müfredat taslağı · 3. Seviye Robotik Mühendisliği (32 hafta, 4 x 40 dk). YALNIZCA ÖĞRETMENLER.

Dört modül, her biri 8 haftalık tam bir mühendislik döngüsüdür. Her turda öğretmen desteği azalır,
teknik derinlik artar. Kodlar denetlenir (docs/MIMARI.md 6.43)."""
from robotik_s2_data import H


MODULES = [
    dict(ad="1. Dönem · Modül 1: Erişilebilir Yaşam (Rehberli Döngü)", hafta=[1, 2, 3, 4, 5, 6, 7, 8],
         fikir="Mühendislik döngüsü ilk kez baştan sona yaşanır. Tema ortaktır: okulu ya da mahalleyi herkes için kolaylaştırmak. Yol haritasını öğretmen verir, çözümü takım bulur.",
         tani="Bozuk bir akıllı alarm: 30 dakikada hatayı bul, düzelt, durum çizimini yap.",
         gorev="Bir kullanıcının gerçek ihtiyacına cevap veren, ölçülmüş prototip.",
         beceri="KB3 karar verme ve problem çözme · BTYAB3.4 Robotik Ürün Ortaya Koyma", egilim="E2.1 Empati · E3.7 Sistematiklik · SDB2.2 İş Birliği · D20 Yardımseverlik · OB1 Bilgi Okuryazarlığı"),
    dict(ad="1. Dönem · Modül 2: Otonom Robot (Yarı Rehberli Döngü)", hafta=[9, 10, 11, 12, 13, 14, 15, 16],
         fikir="Robotun her seferinde aynı işi doğru yapması istenir. Çocuk ölçer, grafiğe bakar, ayar yapar. Sınıf ligi bu döngünün sınavıdır.",
         tani="2. Seviyedeki çizgi izleyeni çalıştır, üç tur süresini ölç, ne kadar değiştiğini açıkla.",
         gorev="Sınıf ligi: üç denemenin ortalaması ve tutarlılığıyla puanlanan otonom görev.",
         beceri="BTYAB2.1 Algoritmik Düşünme · BTYAB3.5 Test Etme-Hata Ayıklama", egilim="E3.6 Analitiklik · D12 Sabır · D3 Çalışkanlık · SDB3.1 Uyum · OB7 Veri Okuryazarlığı"),
    dict(ad="2. Dönem · Modül 3: Bağlı ve Akıllı Ürün (Az Rehberli Döngü)", hafta=[17, 18, 19, 20, 21, 22, 23, 24],
         fikir="Ürün veri toplar, yerel ağda gösterir ve veriden öğrenir. Metin tabanlı Python ve yapay zekâ modeli bu döngüde girer. Her takım 'Bu veriyi toplamaya hakkım var mı?' sorusunu da cevaplar.",
         tani="Bir sensör tablosunu yorumlama: ortalama, uç değer, eksik veri ve grafikten çıkan sonuç.",
         gorev="Sınıf ortamını izleyen, uyarı veren ve model kartı olan bağlı ürün.",
         beceri="BTYAB3.3 Süreci Yönetme · BTYAB6.1 Dijital Güvenlik Önlemleri Alma", egilim="E3.10 Eleştirel Bakma · D8 Mahremiyet · D1 Adalet · SDB3.3 Sorumlu Karar Verme · OB2 Dijital Okuryazarlık · OB7 Veri Okuryazarlığı"),
    dict(ad="2. Dönem · Modül 4: Kendi Ürünüm (Bağımsız Döngü)", hafta=[25, 26, 27, 28, 29, 30, 31, 32],
         fikir="Problemi, planı ve yöntemi takım seçer; öğretmen danışman mühendis gibi çalışır. Çıkan ürün yarışma başvurusu, sergi ya da okulda kullanım için hazır hâle gelir.",
         tani="Üç eski projenin defterinden en çok zaman kaybettiren hatayı bulup bu kez nasıl önleyeceğini yazma.",
         gorev="Test kanıtı, teknik dosyası ve tanıtımı olan özgün ürün.",
         beceri="KB3 eleştirel düşünme · BTYAB3.4 Robotik Ürün Ortaya Koyma", egilim="E3.3 Yaratıcılık · E3.5 Açık Fikirlilik · SDB2.1 İletişim · D16 Sorumluluk · D6 Dürüstlük · D19 Vatanseverlik · OB3 Finansal Okuryazarlık"),
]

WEEKS = []
A = WEEKS.append

A(H(1, "Takım Kuruluyor: Roller, Sözleşme ve Problem Avı", "Defter + saha gözlemi",
 "Takım rollerini ve çalışma kurallarını belirler; çevresinde gözlemle en az beş gerçek problem bulur.",
 "RK2.4.1 (hazırlık)", "2. Seviye 32. hafta araştırma sorusu ve yaz günlüğü", "2. hafta görüşme; 25. hafta bağımsız takım",
 ["Tanılama: Bozuk alarm devresi 30 dakikada onarılır. Kim neyi iyi yapıyor, birlikte konuşulur.",
  "Takım sözleşmesi: Dört rol (proje yöneticisi, elektronik, yazılım, mekanik) ve anlaşmazlık olunca ne yapılacağı. Roller her modülde değişir.",
  "Problem avı: Okul içinde öğretmenle tur. Merdiven, kapı, pano, bahçe… Görüleni yaz, çözümü yazma.",
  "Problemler duvarda gruplanır, takım üçünü seçer. Defterin ilk sayfası tarihli ve imzalı açılır."],
 "Gözlem kartında hazır sorular: Kim zorlanıyor, nerede, ne sıklıkta?", "Aynı problemi yaşayan kişi sayısını küçük bir sayımla tahmin eder.",
 "İmzalı sözleşme ve en az beş gözlem.", "Okul turunda öğretmen eşlik eder; insanlar izinsiz fotoğraflanmaz.",
 "Seçtiğin problemi yaşayan biriyle konuş, bir cümlesini yaz.", "Takımlar kuruldu, sözleşme yazıldı, okulda problem gözlemi yapıldı.", "Defter, onarım seti"))

A(H(2, "Kullanıcıyı Dinle, Hedefi Sayıya Çevir", "Görüşme + kaynak tarama",
 "Kullanıcı görüşmesi yapar, güvenilir kaynak tarar ve ölçülebilir gereksinim listesi yazar.",
 "RK2.4.1 (hazırlık)", "2. Seviye 29. hafta görüşme ve üç hedef", "7. hafta doğrulama testi; 26. hafta fizibilite",
 ["Görüşme provası ve gerçek görüşme (5 soru). Yönlendiren soru ayıklanır.",
  "Kaynak tarama: Benzer ürünler, ders kitabı, resmî siteler, açık patent arama sayfası. Her kaynağa kim, ne zaman, neden güvenilir yazılır.",
  "Gereksinim yazma: 'Hızlı olmalı' yerine '2 saniye içinde'. Zorunlu, iyi olur ve bu kez yok olarak ayrılır.",
  "Takımlar birbirinin gereksinimini sınar: Bunu nasıl ölçersin? Ölçülemeyen yeniden yazılır."],
 "Beş örnek cümleyi ölçülebilir hâle çevirme.", "Bir gereksinimin diğerini nasıl zorlaştırdığını gösterir (hafif ve dayanıklı gibi).",
 "En az beş ölçülebilir gereksinim ve üç kaynak.", "Görüşme gönüllüdür; ad ve özel bilgi yazılmaz.",
 "Bir benzer ürünün iyi ve zayıf yanını yaz.", "Kullanıcı görüşmesi ve kaynak taraması yapıldı, ölçülebilir gereksinimler yazıldı.", "Defter, bilgisayar"))

A(H(3, "Çok Fikir, Tek Karar: Karar Matrisi ve Blok Şema", "Eskiz + blok şema",
 "En az altı fikir üretir, ağırlıklı karar matrisiyle birini seçer ve sistemin blok şemasını çizer.",
 "RK2.1.3 · RK2.4.1", "2. Seviye 15 ve 29. haftalar (karar tablosu)", "4–6. haftalar yapım; 27. hafta tasarım dosyası",
 ["Sessiz fikir: 6 dakikada 6 çizim. Eleştiri yok.",
  "Matris: Ölçütlere ağırlık verilir (yarar 3, güvenlik 3, yapılabilirlik 2, malzeme 1). Puan toplanır, sonuç sezgiyle karşılaştırılır.",
  "Blok şema: giriş, işlem, çıkış, güç. Her okun üstüne ne taşındığı yazılır (sinyal, güç, veri).",
  "Tasarım gözden geçirme: Başka takım üç risk bulur. Takım birini hemen azaltacak değişikliği yapar."],
 "Üç fikir ve hazır matris.", "Ağırlık değişince kazanan değişiyor mu diye dener.",
 "Dolu matris, blok şema ve risk notu.", "Şemada güç kaynağı ve kapatma anahtarı zorunludur.",
 "Şemanı mühendislik bilmeyen birine anlat, takıldığı yeri düzelt.", "Fikirler üretildi, karar matrisiyle seçim yapıldı, blok şema çizildi.", "Kâğıt, renkli kalem"))

A(H(4, "Teknik Atölye: Herkesin Okuyabildiği Kod", "Arduino IDE",
 "struct ve fonksiyonla modüler kod yazar; durum makinesini zamanlayıcıyla birleştirir; kodu sürümler.",
 "RK2.3.1 · RK2.3.2", "2. Seviye 10. hafta (fonksiyon), 13. hafta (millis), 24. hafta (enum)", "Yılın tüm ürün kodları",
 ["İki kod yan yana: Aynı işi yapıyorlar, hangisini altı ay sonra anlarsın? İyi ad, kısa fonksiyon, sabitler üstte.",
  "struct tanıtılır: Öğrenci kartı benzetmesi (ad, numara, sınıf bir arada). Zamanlayici yapısı yazılır.",
  "Çağrı düğmesi örneği: Bekleme, çağrı ve onay durumları. Her takım kendi ürününün iskelet kodunu çıkarır.",
  "Sürüm düzeni: v01, v02 ve bir satır değişiklik notu. Akran kod okuması: Bir övgü, bir öneri."],
 "Hazır Zamanlayici yapısını yalnız kullanır.", "Buton için de struct yazar ve iki butonu aynı kodla yönetir.",
 "delay kullanmayan iskelet kod ve üç satırlık sürüm notu.", "Yeni kod önce motor bağlı değilken denenir.",
 "Eski bir projendeki üç değişkene daha iyi ad ver.", "struct, zamanlayıcı ve durum makinesiyle modüler kod yazıldı, akran kod okuması yapıldı.", "Arduino UNO, buton, LED, buzzer",
 arduino_code="""// Hafta 4: Modüler çağrı düğmesi (yardım iste -> onayla)
struct Zamanlayici {
  unsigned long aralik;
  unsigned long onceki;
  bool vakti() {                       // süre dolduysa true döner ve yeniden kurar
    if (millis() - onceki < aralik) return false;
    onceki = millis();
    return true;
  }
};

enum Durum { BEKLE, CAGRI, ONAY };
const int CAGRI_BTN = 2, ONAY_BTN = 3, LED = 8, BUZZER = 6;
Durum durum = BEKLE;
unsigned long onayZamani = 0;
Zamanlayici yanSon = {250, 0};
bool ledAcik = false;

void ledYaz(bool acik) {
  ledAcik = acik;
  digitalWrite(LED, acik ? HIGH : LOW);
}

void setup() {
  pinMode(CAGRI_BTN, INPUT_PULLUP);
  pinMode(ONAY_BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  switch (durum) {
    case BEKLE:
      if (digitalRead(CAGRI_BTN) == LOW) durum = CAGRI;
      break;
    case CAGRI:
      if (yanSon.vakti()) {
        ledYaz(!ledAcik);
        if (ledAcik) tone(BUZZER, 880, 100);
      }
      if (digitalRead(ONAY_BTN) == LOW) {
        ledYaz(true);
        onayZamani = millis();
        durum = ONAY;
      }
      break;
    case ONAY:                         // 3 sn sabit ışık: yardım geliyor
      if (millis() - onayZamani >= 3000) { ledYaz(false); durum = BEKLE; }
      break;
  }
}"""))

A(H(5, "Teknik Atölye: Birbirine Geçen Parçalar", "Tinkercad 3D (isteyen parametrik CAD)",
 "Kumpasla ölçer, boşluk payı deneyi yapar ve sökülüp takılabilen iki parçalı bir gövde tasarlar.",
 "RK2.4.1", "1. Seviye 19–21. haftalar; 2. Seviye 17. hafta (servo kolu)", "10. hafta şasi; 27. hafta üretim çizimi",
 ["Ölçme yarışı: Aynı sensörü beş kişi ölçer. Neden farklı? Ortalama ve ölçüm hatası.",
  "Boşluk deneyi: 0,1 – 0,2 – 0,3 – 0,4 mm paylı deney parçası. Hangisi oturuyor, hangisi kayıyor?",
  "Gövde: kapak, vida yuvası, kablo çıkışı, sensör penceresi. Yazdırma yönü ve destek düşünülür.",
  "Teknik resim: üç görünüş, ölçüler ve malzeme. Başka takım yalnız çizime bakarak parçayı tarif eder."],
 "Hazır kutuya pencere ve delik açar.", "Ölçü değişince kendini güncelleyen parametrik model yapar.",
 "Boşluk deneyi tablosu ve ölçülü teknik resim.", "Kumpas ucu ve maket bıçağı kurallarına uyulur; yazıcının sıcak ucuna dokunulmaz.",
 "Evdeki geçmeli bir kapağı incele, nasıl tutunduğunu çiz.", "Ölçme ve boşluk payı deneyi yapıldı, iki parçalı gövde tasarlandı.", "Kumpas, 3B yazıcı, vida"))

A(H(6, "İlk Prototip ve Güç Bütçesi", "Arduino + montaj",
 "Sistemin akım ihtiyacını hesaplar, uygun güç kaynağı seçer ve ilk çalışan prototipi kurar.",
 "RK2.4.1 · RK2.3.1", "2. Seviye 18. hafta (motor sürücü ve ayrı besleme)", "10. hafta robot; 26. hafta fizibilite",
 ["Güç tablosu: Her parçanın akımı veri sayfasından bulunur. Toplam ve %30 pay hesaplanır.",
  "Pil ne kadar gider? Kapasite ÷ akım yaklaşık süreyi verir. Hesap ve gerçek süre sonra karşılaştırılacak.",
  "Montaj: Önce masada serili, sonra gövdede. Kablo renk düzeni: kırmızı artı, siyah eksi.",
  "İlk açılış kontrol listesi: gözle bak, ölçü aletiyle kısa devre ara, akım sınırlı kaynakla aç, 1 dakika ısı kontrolü."],
 "Tabloda üç parça hazır doludur.", "Beklemede harcanan akımı azaltacak bir öneri yazar.",
 "Güç bütçesi tablosu ve temel işi yapan prototip.", "Şarjlı lityum pil öğrenci tarafından bağlanmaz ve şarj edilmez; korumalı paket ya da AA pil kullanılır.",
 "Bir el fenerinin pil süresini hesapla.", "Güç bütçesi çıkarıldı, ilk prototip güvenli açılış listesiyle çalıştırıldı.", "Multimetre, pil yatağı, montaj seti"))

A(H(7, "Ölçmeden 'Çalışıyor' Deme: Doğrulama Testi", "Test tablosu",
 "Her gereksinim için test yazar, sonuçları kaydeder ve kök nedeni bularak düzeltir.",
 "RK2.3.2 · RK2.1.4", "2. Seviye 16 ve 31. haftalar (test planı)", "13. hafta gürültü; 30. hafta güvenilirlik",
 ["Her gereksinime bir test: yöntem, deneme sayısı, geçme sınırı. En az 10 deneme.",
  "Testi başka takım uygular. Başarısız sonuç da aynen yazılır; dürüst veri en değerli veridir.",
  "Beş kez 'Neden?' sorusu: Kapak açılmadı → servo zorlandı → kol uzun → … Asıl neden bulunur.",
  "Tek değişiklik yapılır, aynı test yinelenir. Hata günlüğü: beklenen, olan, neden, çözüm."],
 "Üç gereksinim için hazır test satırı.", "Düzeltmenin yeni bir hata getirip getirmediğini eski testlerle denetler.",
 "Test tablosu ve en az bir kök neden kaydı.", "Test sırasında tek kişi gücü kapatmakla görevlidir.",
 "Evde bozulan bir şey için beş kez neden sor.", "Gereksinim testleri yapıldı, kök neden bulundu ve düzeltme doğrulandı.", "Prototip, kronometre"))

A(H(8, "Demo Günü 1: Göster, Dinle, Öğren", "Sunum + geriye bakış",
 "Ürününü kanıtlarıyla sunar, soruları cevaplar ve takım çalışmasını değerlendirir.",
 "RK2.4.1", "2. Seviye 32. hafta sergisi", "16, 24 ve 32. haftalar",
 ["Beş dakikalık anlatım: problem, kullanıcı, çözüm, kanıt, sınır. 'Şunu yapamıyor' demek puan kazandırır.",
  "Canlı gösteri ve soru–cevap. Bozulursa yedek video hazır olur.",
  "Rubrik: öz, akran ve öğretmen değerlendirmesi yan yana konur, fark konuşulur.",
  "Geriye bakış: Neyi sürdürelim, neyi bırakalım, neyi deneyelim? Yeni takımlar ve roller belirlenir."],
 "Sunum iskeleti ve prova eşi.", "Teknik poster hazırlar.",
 "Rubrik ve geriye bakış notundan bir somut karar.", "Kullanıcıdan alınan görüntü ve sözler izinle kullanılır.",
 "Bir robot yarışması videosu izle, robotun ilk işini yaz.", "Birinci döngü ürünleri sunuldu, değerlendirildi, takım geriye bakışı yapıldı.", "Projeler, rubrik"))

A(H(9, "Görevi Parçala: Yarışma Kuralını Okumak", "Görev kartı + strateji",
 "Görev kurallarını çözümler, puan–risk hesabı yapar ve takım stratejisi kurar.",
 "RK2.1.3", "2. Seviye 7. hafta Depo Robotu; 1. Seviye 3. hafta en kısa yol", "15. hafta prova; 25. hafta yarışma seçimi",
 ["Tanılama: 2. Seviye çizgi izleyeni üç kez koştur, süre farkını ölç.",
  "Kural metni okunur: çizgi, kavşak, engel, bırakma alanı. Belirsiz yerler soru olarak yazılır, hakem (öğretmen) cevaplar.",
  "Her alt görev için puan × başarı ihtimali hesaplanır. Önce garanti puan mı, büyük risk mi?",
  "Takım planı: Haftalara bölünmüş hedefler ve en küçük başarılı koşu tanımı."],
 "Üç alt görevli sade parkur.", "Aynı parkur için iki stratejiyi hesapla karşılaştırır.",
 "Strateji tablosu ve haftalık plan.", "Parkurda deneme sırası uygulanır.",
 "Bir spor dalında puan–risk kararına örnek yaz.", "Otonom görev kuralları çözümlendi, puan–risk hesabıyla strateji kuruldu.", "Parkur, görev kartı"))

A(H(10, "Kendi Şasin: Ağırlık, Teker ve Denge", "CAD + mBot2 ya da motorlu şasi",
 "Ağırlık merkezi, teker yerleşimi ve sensör konumunun sürüşe etkisini deneyle bulur ve şasiyi iyileştirir.",
 "RK2.4.1", "2. Seviye 18. hafta; bu yıl 5–6. haftalar", "11–12. haftalar kontrol; 27. hafta tasarım",
 ["Ağırlık deneyi: Aynı robota ön, orta, arka ağırlık konur; dönüş ve kayma gözlenir.",
  "Sensör deneyi: Çizgi sensörü tekerlere yakınken ve uzakken virajda ne değişiyor?",
  "Şasi eki tasarlanır: sensör kolu, ağırlık yuvası, itici. Hazır robot üzerine takılır, ana gövde delinmez.",
  "Montaj, vida kontrolü ve düz gitme testi. İki motorun hız farkı ölçülür."],
 "Hazır bağlantı parçasıyla sensör konumunu değiştirir.", "Teker çapının hız ve kuvvete etkisini hesaplar.",
 "Deney tablosu ve gerekçeli tasarım kararı.", "Dönen teker ve dişliden parmak ve saç uzak tutulur.",
 "Bir iş makinesinin ağırlığı neden altta, açıkla.", "Ağırlık ve sensör konumu deneyleri yapıldı, şasi iyileştirildi.", "mBot2/şasi, ağırlık, 3B parça"))

A(H(11, "Neredeyim? Tekerden Konum Hesabı", "mBlock Python / defter",
 "Teker dönüşünden aldığı yolu ve yönü hesaplar; hatanın nasıl biriktiğini gösterir.",
 "RK2.1.3 · RK2.3.1", "2. Seviye 3. hafta encoder, 19. hafta step motor; 1. Seviye 4. hafta koordinat", "14. hafta davranış; yarışma rotaları",
 ["Teker çevresi ölçülür: Bir dönüş kaç cm? Hesap ile cetvel karşılaştırılır.",
  "Kareli kâğıtta robotun yolu çizilir: ileri ve dön komutlarından x–y konumu bulunur. Küçük Python programı aynı hesabı yapar.",
  "Robot bir kare çizer; her turda bitiş hatası ölçülür. Hata neden büyüyor?",
  "Çözüm: Bilinen bir çizgiye gelince konumu sıfırla. Hatanın azaldığı ölçülür."],
 "Yalnız 90 derecelik dönüşlerle kareli kâğıtta çalışır.", "45 derecelik dönüşleri de hesaplayan programı dener.",
 "Hesaplanan ve ölçülen konum tablosu.", "Robot yerde, sınırlı alanda çalışır.",
 "Gözün kapalı 10 adım at, dön, geri gel; ne kadar şaştın?", "Teker dönüşünden konum hesaplandı, hata birikimi ölçüldü.", "mBot2, metre, kareli kâğıt",
 python_code='''# Hafta 11: Komutlardan konum hesabı (standart Python, ek kütüphane yok)
import math

x, y, yon = 0.0, 0.0, 0.0          # yon: derece, 0 = sağa bakıyor

def ileri(cm):
    global x, y
    x += cm * math.cos(math.radians(yon))
    y += cm * math.sin(math.radians(yon))

def sola(derece):
    global yon
    yon = (yon + derece) % 360

# Robot her dönüşte 90 yerine 88 derece dönerse ne olur?
for donus in (90, 88):
    x, y, yon = 0.0, 0.0, 0.0
    for _ in range(4):
        ileri(50)
        sola(donus)
    hata = math.hypot(x, y)
    print(f"{donus} derece: x={x:.1f} y={y:.1f}  başlangıca uzaklık={hata:.1f} cm")
'''))

A(H(12, "Titremeden Hızlan: PD Kontrol", "Arduino IDE ya da mBlock",
 "Hatayı ve hatanın değişimini kullanan kontrol yazar; katsayıları deney ve grafikle ayarlar.",
 "RK2.3.1 · RK2.3.2", "2. Seviye 6. hafta orantılı çizgi izleme", "15–16. haftalar lig; ileride tam PID",
 ["Duş benzetmesi: Su soğuksa musluğu çevirirsin (P). Hızla ısındığını hissedince erken durursun (D).",
  "Yalnız P ile sürüş: Katsayı büyüdükçe hızlanır ama sallanır. Seri çizicide hata izlenir.",
  "D eklenir. Ayar yöntemi: Önce Kp'yi sallanana kadar artır, biraz azalt, sonra Kd'yi artır.",
  "Her takım en az altı deneme yapar ve tablosundan seçer: ortalama süre ve çıkma sayısı."],
 "Yalnız P ile üç katsayı dener. mBot2 kullananlar aynı mantığı Quad RGB sapma değeriyle kurar.", "Virajda hızı hatanın büyüklüğüne göre düşürür.",
 "Altı satırlık ayar tablosu ve hata grafiği.", "Robot koşarken önüne geçilmez; durdurma düğmesi hazır olur.",
 "Bisiklette dengeyi nasıl düzelttiğini P ve D ile anlat.", "PD kontrol yazıldı, katsayılar deneyle ayarlandı.", "Robot, parkur, 3 yansıma sensörü",
 arduino_code="""// Hafta 12: Üç analog yansıma sensörü ile PD çizgi izleme
// Siyahta değer büyür kabul edildi. SOL ve SAG önce kalibre edilmelidir.
const int S_SOL = A0, S_ORTA = A1, S_SAG = A2;
const int SOL_HIZ = 5, SOL_1 = 7, SOL_2 = 8;
const int SAG_HIZ = 6, SAG_1 = 9, SAG_2 = 10;
float Kp = 0.15, Kd = 0.60;
const int TABAN = 130;
float oncekiHata = 0;

void motor(int hizPin, int p1, int p2, int hiz) {
  hiz = constrain(hiz, -255, 255);
  digitalWrite(p1, hiz > 0 ? HIGH : LOW);
  digitalWrite(p2, hiz < 0 ? HIGH : LOW);
  analogWrite(hizPin, abs(hiz));
}

void setup() {
  const int cikislar[] = {SOL_HIZ, SOL_1, SOL_2, SAG_HIZ, SAG_1, SAG_2};
  for (int i = 0; i < 6; i++) pinMode(cikislar[i], OUTPUT);
  Serial.begin(115200);
}

void loop() {
  float sol = analogRead(S_SOL), orta = analogRead(S_ORTA), sag = analogRead(S_SAG);
  bool cizgiYok = sol < 200 && orta < 200 && sag < 200;
  // çizgi kaybolduysa son bilinen yöne doğru ara
  float hata = cizgiYok ? (oncekiHata >= 0 ? 800 : -800) : sag - sol;
  float duzeltme = Kp * hata + Kd * (hata - oncekiHata);
  oncekiHata = hata;
  motor(SOL_HIZ, SOL_1, SOL_2, TABAN + duzeltme);   // çizgi sağdaysa sağa dön
  motor(SAG_HIZ, SAG_1, SAG_2, TABAN - duzeltme);
  Serial.println(hata);                             // Seri Çizici ile izle
  delay(10);                                        // sabit döngü süresi
}"""))

A(H(13, "Sensör Yalan Söyler mi? Gürültü ve Filtre", "Arduino IDE + grafik",
 "Gürültülü veriyi hareketli ortalama ve ortanca ile temizler; gecikme bedelini ölçer.",
 "RK2.3.1 · RK2.3.2", "2. Seviye 11. hafta ortalama, 14. hafta ortanca, 22. hafta grafik", "19. hafta veri temizleme; 20. hafta model verisi",
 ["Robot dururken 100 ölçüm alınır. En küçük, en büyük ve ortalama yazılır.",
  "Hareketli ortalama: Son 8 değerin ortalaması. Halka dizi, 8 kişilik sırada en eskinin çıkması gibi canlandırılır.",
  "Ani uç değer eklenir: Ortalama kayar, ortanca dayanır. İki filtre aynı grafikte gösterilir.",
  "Bedeli: Filtre büyüdükçe tepki gecikir. Robot kaç cm geç duruyor, ölçülür ve uygun boy seçilir."],
 "4 değerlik ortalama ile çalışır.", "Filtre boyu ile durma mesafesi grafiğini çizer.",
 "Ham ve süzülmüş veri grafiği; seçimin gerekçesi.", "Durma testleri yumuşak engelle yapılır.",
 "Kilonu ya da boyunu üç kez ölç, sonuçlar aynı mı?", "Sensör gürültüsü ölçüldü, filtreler karşılaştırıldı.", "Arduino UNO, sensör, robot",
 arduino_code="""// Hafta 13: Hareketli ortalama. Seri Çizicide iki çizgi görünür.
const int BOY = 8;
int pencere[BOY];
int sira = 0;
long toplam = 0;

int suz(int yeni) {
  toplam -= pencere[sira];       // en eski değer çıkar
  pencere[sira] = yeni;          // yenisi girer
  toplam += yeni;
  sira = (sira + 1) % BOY;       // halkanın başına dön
  return toplam / BOY;
}

void setup() {
  Serial.begin(9600);
  int ilk = analogRead(A0);
  for (int i = 0; i < BOY; i++) { pencere[i] = ilk; toplam += ilk; }
}

void loop() {
  int ham = analogRead(A0);
  Serial.print("ham:");
  Serial.print(ham);
  Serial.print(",suzulmus:");
  Serial.println(suz(ham));
  delay(30);
}"""))

A(H(14, "Önce Güvenlik, Sonra Görev: Davranış Önceliği", "Arduino IDE ya da mBlock",
 "Robotun davranışlarını öncelik sırasına koyar ve çakışan kararları tek yerden yönetir.",
 "RK2.1.3 · RK2.3.1", "2. Seviye 24. hafta durum makinesi, 4. hafta engelden kaçma", "21. hafta emin değilim; 30. hafta güvenli durma",
 ["Canlandırma: Üç öğrenci robota aynı anda farklı emir verir. Kim dinlenecek?",
  "Öncelik merdiveni: 1 acil dur, 2 engel, 3 çizgi izle, 4 ara. Akış şeması tek kararla biter.",
  "Kod: Tek bir davranisSec() fonksiyonu. Seçilen davranış ekranda ya da ışıkta gösterilir.",
  "Çakışma testleri: Çizgi üstünde engel, engelde acil dur… Her birleşim tabloya yazılır."],
 "Üç davranışla ve hazır karar tablosuyla çalışır.", "Engelin çevresinden dolaşıp çizgiyi yeniden bulur.",
 "Davranış tablosunda bütün birleşimler denenmiştir.", "Acil durdurma her zaman en üst önceliktir ve koşudan önce sınanır.",
 "Trafikte kuralların öncelik sırasını yaz.", "Davranış önceliği tasarlandı, tek karar fonksiyonuyla kodlandı.", "Robot, engel, parkur",
 arduino_code="""// Hafta 14: Davranış seçici. Önce motor bağlamadan Seri Monitörde dene.
enum Davranis { DUR, KAC, IZLE, ARA };
const int ACIL = 2, TRIG = 11, ECHO = 12;

int mesafeOku() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long sure = pulseIn(ECHO, HIGH, 12000);
  return sure == 0 ? 999 : sure / 58;
}

bool cizgiVar() { return analogRead(A1) > 500; }   // kendi eşiğini yaz

Davranis davranisSec() {                 // yukarıdaki satır her zaman kazanır
  if (digitalRead(ACIL) == LOW) return DUR;
  if (mesafeOku() < 15)         return KAC;
  if (cizgiVar())               return IZLE;
  return ARA;
}

void setup() {
  pinMode(ACIL, INPUT_PULLUP);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  switch (davranisSec()) {
    case DUR:  Serial.println("DUR");  break;
    case KAC:  Serial.println("KAC");  break;
    case IZLE: Serial.println("IZLE"); break;
    case ARA:  Serial.println("ARA");  break;
  }
  delay(100);
}"""))

A(H(15, "Prova: On Koşu, Bir Karar", "Parkur + istatistik",
 "Tekrarlı koşularla ortalama ve yayılımı hesaplar; hız ile güvenilirlik arasında kanıta dayalı seçim yapar.",
 "RK2.3.2", "7. hafta doğrulama testi; 12. hafta ayar tablosu", "16. hafta lig; 30. hafta güvenilirlik",
 ["On koşu yapılır, süre ve tamamlama yazılır. Ortalama ve en büyük–en küçük farkı bulunur.",
  "Hızlı ama değişken ayar mı, yavaş ama tutarlı ayar mı? Beklenen puan hesaplanır.",
  "En sık başarısız olan nokta bulunur, yalnız o düzeltilir. Yedek plan ve malzeme çantası hazırlanır.",
  "Teknik kontrol: Boyut, güvenlik, kod sürümü kilitlenir. Defterin mühendislik sayfası tamamlanır."],
 "Beş koşu ve hazır hesap tablosu.", "Pil doluluğunun süreye etkisini ölçer.",
 "On koşuluk tablo ve kararın gerekçesi.", "Pil sıcaklığı koşular arasında öğretmenle denetlenir.",
 "Beş kez kâğıt topu sepete at, tutarlılığını hesapla.", "On koşuluk prova yapıldı, ortalama ve tutarlılıkla ayar seçildi.", "Robot, kronometre, tablo"))

A(H(16, "Sınıf Ligi ve Dönem Sonu", "Lig + sunum",
 "Robotunu yarıştırır, teknik kararlarını savunur ve rakiplerinden öğrendiğini kaydeder.",
 "RK2.4.1 · RK2.3.2", "9–15. haftalar", "25. hafta yarışma/sergi hedefi",
 ["Hakemler, kayıtçı ve sunucu görev alır. İlk tur koşuları.",
  "Takımlar 10 dakikalık bakım arasında tek değişiklik yapabilir. İkinci tur koşulur.",
  "Teknik görüşme: Jüri deftere bakar. Puan: görev %50, tutarlılık %20, defter %20, iyi takım davranışı %10.",
  "Geriye bakış ve açık kaynak saati: Her takım bir çözümünü diğerleriyle paylaşır."],
 "Sade parkurda yarışma hakkı.", "Hakemlik kurallarını yazar ve itirazı yönetir.",
 "Lig tablosu, defter ve teknik görüşme rubriği.", "Yarış alanı bantla ayrılır, bir anda tek robot koşar.",
 "Tatilde evin bir ortamını (ışık, ısı) üç gün gözle.", "Sınıf ligi yapıldı, teknik görüşme ve dönem değerlendirmesi tamamlandı.", "Parkur, robotlar, rubrik"))

A(H(17, "Hangi Veri, Kimin İçin? Bağlı Ürün Problemi", "Defter + veri planı",
 "Veriyle çözülebilecek bir problem seçer; ne ölçeceğini, neden ölçeceğini ve neyi asla toplamayacağını yazar.",
 "RK2.1.2 · YZU1.1.3 · YZU2.3.1", "2. Seviye 22. hafta veri günlüğü; 1–3. haftalar döngüsü", "19–20. haftalar",
 ["Tema: Sağlıklı sınıf. Işık, sıcaklık, nem, gürültü düzeyi. Hangi rahatsızlığı ölçümle görebiliriz?",
  "Kullanıcı görüşmesi: öğretmen, hizmetli, öğrenci. Kararı kim verecek, veriyi nasıl görmek ister?",
  "Veri planı: soru, sensör, birim, sıklık, kaç gün, kim silecek. Kural: İhtiyacın kadar topla.",
  "Kırmızı çizgiler: Kamera, ses kaydı ve kişi takibi yok. Gürültü yalnız düzey olarak ölçülür. Karar matrisiyle ürün seçilir."],
 "Hazır veri planı formu.", "Aynı soruyu daha az veriyle cevaplama yolu önerir.",
 "Tam veri planı ve toplanmayacaklar listesi.", "Kişisel veri toplanmaz; sensörün ne ölçtüğü kapıya yazılır.",
 "Bir uygulamanın istediği izinlerden gereksiz olanı bul.", "Bağlı ürün için problem seçildi, veri planı ve gizlilik sınırları yazıldı.", "Defter"))

A(H(18, "Kablosuz Pano: Kendi Yerel Ağın", "ESP32 (yoksa CyberPi yerel ağ)",
 "Kartı yerel ağ yayını yapacak şekilde programlar ve sensör değerini tarayıcıda gösterir.",
 "RK2.2.1 · RK2.2.2 · RK2.3.1", "2. Seviye 23. hafta protokol, 20. hafta ekran", "22. hafta güvenlik; 23. hafta birleştirme",
 ["Sınıf canlandırması: istemci sorar, sunucu cevap verir. Adres, istek ve cevap kartları.",
  "Kart kendi ağını açar (internet yok). Tablet bağlanır, sayfada ışık değeri görülür.",
  "Sayfa düzenlenir: büyük sayı, birim, renkli durum. Uzaktan okunuyor mu, sınanır.",
  "Kapsama deneyi: Duvar ve mesafe arttıkça ne oluyor? Bağlantı kopunca sayfa ne söylemeli?"],
 "Hazır koddan yalnız metin ve renk değişir. ESP32 yoksa iki CyberPi ile yerel ağ mesajı gönderilir.", "İki sensörü ayrı kutularda gösterir.",
 "Tarayıcıda çalışan pano ve kapsama tablosu.", "Ağ parolası en az 8 karakter olur ve kodla birlikte paylaşılmaz. Belediye/okul ağına izinsiz cihaz bağlanmaz. ESP32 pinleri 3,3V'tur, 5V sensör çıkışı doğrudan bağlanmaz.",
 "Evdeki bağlı cihazları say, hangisine internet şart?", "Yerel ağda çalışan sensör panosu yapıldı, kapsama ölçüldü.", "ESP32, LDR, 10 kΩ, tablet",
 arduino_code="""// Hafta 18 (ESP32): İnternetsiz yerel pano. Tarayıcıda http://192.168.4.1
#include <WiFi.h>
#include <WebServer.h>
const char* AG = "SinifPanosu";
const char* PAROLA = "degistir-beni";   // en az 8 karakter; sınıfta değiştir
const int ISIK = 34;                     // yalnız 3.3V'a kadar analog giriş
WebServer sunucu(80);

void sayfa() {
  int isik = analogRead(ISIK);           // 0 - 4095
  String durum = isik < 1200 ? "Karanlik" : "Yeterli";
  String h = "<!doctype html><meta charset='utf-8'><meta http-equiv='refresh' content='3'>";
  h += "<body style='font-family:sans-serif;text-align:center'><h1>Sinif Panosu</h1>";
  h += "<p style='font-size:72px'>" + String(isik) + "</p><p>" + durum + "</p></body>";
  sunucu.send(200, "text/html", h);
}

void setup() {
  Serial.begin(115200);
  WiFi.softAP(AG, PAROLA);
  Serial.println(WiFi.softAPIP());
  sunucu.on("/", sayfa);
  sunucu.begin();
}

void loop() {
  sunucu.handleClient();
}""", kart="esp32"))

A(H(19, "Python ile Veriyi Temizle ve Anla", "Python (Thonny)",
 "Sensör dosyasını Python ile okur, bozuk satırları ayırır ve özet istatistik çıkarır.",
 "YZU2.2.1 · YZU2.2.2 · YZU2.3.1", "2. Seviye 22. hafta; 11. hafta küçük Python programı; 13. hafta filtre", "20. hafta model eğitme",
 ["Blok–C++–Python karşılaştırması: Aynı 'eğer' üç dilde. Python ortamı hazırlanır.",
  "Dosya okunur: satır, virgül, sütun. Bozuk satır neden var? Silmeden önce say ve yaz.",
  "Ortalama, en az, en çok ve karanlık süre hesaplanır. Sonuç hesap tablosuyla doğrulanır.",
  "Grafik ve yorum: 'Verim bunu gösteriyor, ama şunu göstermiyor.' Farklı günler karşılaştırılır."],
 "Program hazır verilir, yalnız eşik ve başlık değişir.", "Saatlik ortalama hesaplayan fonksiyon yazar.",
 "Çalışan program, bozuk satır sayısı ve iki yorum cümlesi.", "Ortak bilgisayardaki veri dosyaları takım klasöründe tutulur, iş bitince silinir.",
 "Üç günlük bir gözlemini tabloya yaz.", "Python ile sensör dosyası okundu, temizlendi ve özetlendi.", "Bilgisayar, veri dosyası",
 python_code='''# Hafta 19: Sensör dosyasını temizle ve özetle (yalnız standart kütüphane)
import csv, io, statistics

ORNEK = """saniye,isik,sicaklik
0,612,23.5
5,608,23.6
10,,23.6
15,190,hata
20,185,23.4
25,179,23.3
"""

def oku(dosya):
    iyi, bozuk = [], 0
    for satir in csv.DictReader(dosya):
        try:
            iyi.append((int(satir["saniye"]), int(satir["isik"]), float(satir["sicaklik"])))
        except (ValueError, TypeError):
            bozuk += 1            # sessizce silme: kaç tane olduğunu söyle
    return iyi, bozuk

# Kendi dosyan için: with open("sinif.csv", encoding="utf-8") as f: veri, bozuk = oku(f)
veri, bozuk = oku(io.StringIO(ORNEK))
isik = [v[1] for v in veri]
print("Sağlam satır:", len(veri), " Bozuk satır:", bozuk)
print("Ortalama ışık:", round(statistics.mean(isik), 1), " En az:", min(isik), " En çok:", max(isik))
print("Karanlık ölçüm oranı: %", round(100 * sum(i < 300 for i in isik) / len(isik)))
'''))

A(H(20, "Makine Öğrenmesinin İçini Aç: En Yakın Komşu", "Python",
 "Özellik ve etiket kavramlarıyla küçük bir sınıflandırıcı yazar; eğitim ve test verisini ayırarak ölçer.",
 "YZU2.1.1 · YZU2.1.3 · YZU2.3.2", "2. Seviye 25–26. haftalar (örnekten öğrenme, test ayırma)", "21. hafta modeli cihaza taşıma",
 ["Yerde grafik: Öğrenciler ışık ve gürültü değerlerine göre durur. Yeni gelen, en yakın üç arkadaşına bakıp grubunu bulur.",
  "Aynı fikir Python'da: uzaklık, sıralama, oylama. Kod 20 satırdır ve hiçbir satırı sihir değildir.",
  "Sayıların ölçeği farklıysa ne olur? Işık 0–1000, gürültü 0–100 ise ışık baskın çıkar. Ölçekleme eklenir.",
  "Eğitim ve test ayrılır, doğruluk ve karışıklık tablosu doldurulur. Komşu sayısı 1, 3, 5 denenir."],
 "Kâğıt üzerinde üç yeni nokta sınıflandırır.", "Bilerek yanlış etiketli iki veri ekleyip etkisini ölçer.",
 "Karışıklık tablosu ve komşu sayısı seçiminin gerekçesi.", "Etiketler kişilere değil ortam durumuna verilir (ders, teneffüs, boş).",
 "Arkadaşlarını tanımadan iki özellikle gruplamak neden haksız olabilir, yaz.", "En yakın komşu sınıflandırıcı yazıldı, ayrılmış test verisiyle ölçüldü.", "Bilgisayar, bant",
 python_code='''# Hafta 20: En yakın komşu sınıflandırıcı (standart Python)
import math
from collections import Counter

# (ışık 0-1000, gürültü 0-100) -> durum
egitim = [((720, 35), "ders"), ((690, 42), "ders"), ((750, 30), "ders"), ((700, 38), "ders"),
          ((710, 80), "teneffus"), ((680, 88), "teneffus"), ((740, 76), "teneffus"), ((650, 84), "teneffus"),
          ((90, 12), "bos"), ((130, 9), "bos"), ((60, 15), "bos"), ((110, 18), "bos")]
test = [((705, 40), "ders"), ((735, 82), "teneffus"), ((100, 10), "bos"), ((660, 60), "ders")]

EN_BUYUK = (1000, 100)                       # iki özelliği aynı ölçeğe getir

def uzaklik(a, b):
    return math.dist([p / m for p, m in zip(a, EN_BUYUK)], [p / m for p, m in zip(b, EN_BUYUK)])

def tahmin(yeni, k=3):
    yakin = sorted(egitim, key=lambda e: uzaklik(e[0], yeni))[:k]
    etiket, oy = Counter(e[1] for e in yakin).most_common(1)[0]
    return etiket, oy / k                    # sonuç ve güven

dogru = 0
for ozellik, gercek in test:
    sonuc, guven = tahmin(ozellik)
    dogru += sonuc == gercek
    print(ozellik, "gerçek:", gercek, "tahmin:", sonuc, f"güven: %{guven * 100:.0f}")
print(f"Doğruluk: {dogru}/{len(test)}")
'''))

A(H(21, "Modeli Cihaza Taşı: Küçük Karar Ağacı", "Python → Arduino",
 "Veriden çıkardığı karar ağacını karta aktarır; emin olmadığında güvenli davranan ürün yapar.",
 "RK2.1.3 · RK2.4.2 · YZU2.3.2", "20. hafta; 2. Seviye 27. hafta güven eşiği; 14. hafta öncelik", "23. hafta birleştirme",
 ["Küçük kartta 1000 örnek saklanmaz. Örneklerden iki üç soruluk karar ağacı çıkarılır (20 soru oyunu gibi).",
  "Eşikler veriden bulunur, sınıra yakın bölge 'emin değilim' sayılır.",
  "Kod karta yüklenir. Ekranda sonuç ve neden birlikte görünür: 'Boş: ışık düşük'.",
  "Kartın sonucu gerçek durumla 20 kez karşılaştırılır. Model hangi saatte yanılıyor?"],
 "İki sınıf ve tek eşikle çalışır.", "Üst üste üç aynı sonuç kuralı ekleyip kararlılığı ölçer.",
 "20 satırlık saha tablosu; 'emin değilim' davranışı çalışır.", "Model hiçbir zaman güvenlik için tek başına karar vermez.",
 "Bir doktorun 'emin değilim' demesi neden iyidir, yaz.", "Karar ağacı veriden çıkarıldı, karta aktarıldı ve sahada ölçüldü.", "Arduino UNO, LDR, ses düzeyi sensörü",
 arduino_code="""// Hafta 21: Veriden çıkan küçük karar ağacı. Eşikler sınıfın kendi verisinden gelir.
enum Sonuc { BOS, DERS, TENEFFUS, EMIN_DEGIL };
const int ISIK_ESIK = 400, SES_ESIK = 600;
const int PAY = 40;                    // eşiğe bu kadar yakınsa emin değiliz

int tepeSes() {                        // 50 ms içindeki en büyük ve en küçük farkı
  unsigned long bas = millis();
  int enAz = 1023, enCok = 0;
  while (millis() - bas < 50) {
    int s = analogRead(A1);
    enAz = min(enAz, s);
    enCok = max(enCok, s);
  }
  return enCok - enAz;
}

Sonuc siniflandir(int isik, int ses) {
  if (abs(isik - ISIK_ESIK) < PAY) return EMIN_DEGIL;
  if (isik < ISIK_ESIK) return BOS;
  if (abs(ses - SES_ESIK) < PAY) return EMIN_DEGIL;
  return ses > SES_ESIK ? TENEFFUS : DERS;
}

void setup() { Serial.begin(9600); }

void loop() {
  int isik = analogRead(A0);
  int ses = tepeSes();
  switch (siniflandir(isik, ses)) {
    case BOS:        Serial.print("Bos (isik dusuk) ");         break;
    case DERS:       Serial.print("Ders (isik var, sakin) ");   break;
    case TENEFFUS:   Serial.print("Teneffus (ses yuksek) ");    break;
    case EMIN_DEGIL: Serial.print("Emin degilim ");             break;
  }
  Serial.print(isik);
  Serial.print(" / ");
  Serial.println(ses);
  delay(1000);
}"""))

A(H(22, "Güvenli Tasarım: Kendi Ürününe Saldırgan Gözüyle Bak", "Tehdit tablosu",
 "Ürünün gizlilik ve güvenlik risklerini sıralar, en önemlilerine önlem ekler.",
 "RK2.1.2 · YZU1.1.3", "2. Seviye 23. hafta (komşunun kumandası), 28. hafta kullanım anlaşması", "24. hafta model kartı; 30. hafta teknik dosya",
 ["'Ya şöyle olursa?' oyunu: Parola bilinirse, sensör sökülürse, yanlış veri gelirse, pil biterse.",
  "Risk tablosu: olasılık × etki. En yüksek üç risk seçilir.",
  "Önlem uygulanır: güçlü parola, veri süresi sınırı, bağlantı kopunca güvenli durum, fiziksel kapatma düğmesi.",
  "Takımlar yalnız birbirinin sınıf ürününü, izinle ve kurala uygun sınar. Bulgu önce sahibine söylenir."],
 "Hazır altı riskten puanlama.", "Bulguyu sorumlu bildirme mektubu olarak yazar.",
 "Risk tablosu ve uygulanmış en az iki önlem.", "Yalnız sınıfın kendi cihazları denenir; başka ağ ya da cihaza asla deneme yapılmaz.",
 "Evdeki bir hesabın parola gücünü (parolayı yazmadan) değerlendir.", "Ürün için risk tablosu yapıldı, güvenlik ve gizlilik önlemleri eklendi.", "Defter, ürün"))

A(H(23, "Birleştir ve Sahaya Çık", "Tam sistem",
 "Sensör, kod, pano ve gövdeyi birleştirir; gerçek ortamda kesintisiz çalıştırıp kayıt tutar.",
 "RK2.4.2 · RK2.3.2", "6–7. haftalar montaj ve test", "28–30. haftalar",
 ["Birleştirme sırası: her adımda bir parça ekle, eski testleri yinele.",
  "Yerleştirme: Sensör nereye konmalı? Pencere, kalorifer ve tahta etkisi ölçülür.",
  "Bir ders boyunca kesintisiz çalışma. Kopma, donma ve yanlış uyarı sayılır.",
  "En önemli iki sorun giderilir, sürüm kilitlenir. Kullanıcıdan kısa görüş alınır."],
 "Pano yerine LCD ile tamamlar.", "Cihaz kendini yeniden başlattığında bunu kaydeder.",
 "Kesintisiz çalışma kaydı ve iki düzeltme.", "Cihaz çıkış yolunu kapatmaz, kablosu bantlanır, gözetimsiz bırakılmaz.",
 "Evde bir cihazın yanlış uyarı verdiği anı yaz.", "Sistem birleştirildi, gerçek ortamda çalıştırıldı ve düzeltildi.", "Tüm ürün parçaları"))

A(H(24, "Demo Günü 3: Model Kartı ve Dürüst Sunum", "Sunum + model kartı",
 "Ürününü ve modelinin sınırlarını açıkça anlatır; etik soruları kanıtla cevaplar.",
 "RK2.4.2 · RK2.1.2", "8 ve 16. haftalar", "32. hafta final",
 ["Model kartı: ne işe yarar, hangi veriyle eğitildi, doğruluğu, nerede yanılır, kim için uygun değil.",
  "Sunum ve canlı gösteri. Jüri 'Bu veriyi kim görebilir?' sorusunu herkese sorar.",
  "Münazara: Sınıfta ses düzeyi ölçümü sürekli olmalı mı? Taraflar yer değiştirerek savunur.",
  "Geriye bakış, veri silme töreni: Toplanan veriler plana uygun silinir ve kaydedilir."],
 "Yarım doldurulmuş model kartı.", "İki takımın modelini aynı test verisiyle karşılaştırır.",
 "Model kartı, sunum rubriği ve veri silme kaydı.", "Sunumda kişi verisi ve ağ parolası görünmez.",
 "Son projen için üç aday problem yaz.", "Bağlı ürünler ve model kartları sunuldu, etik tartışma yapıldı.", "Projeler, model kartı"))

A(H(25, "Benim Problemim: Proje Seçimi ve Hedef", "Portfolyo + defter",
 "Geçmiş çalışmalarını değerlendirerek özgün bir problem seçer ve başarı ölçütlerini kendisi belirler.",
 "RK2.4.1 · RK2.4.2", "Üç mühendislik döngüsü; yaz günlüğü", "26–32. haftalar",
 ["Portfolyo okuma: En çok zaman kaybettiren hata neydi? Bu kez nasıl önlenecek?",
  "Aday problemler sunulur. Takım ilgi ve becerisine göre kurulur; tek çalışmak isteyen de çalışabilir.",
  "Hedef seçilir: okulda kullanım, sergi ya da yarışma. Yarışma seçilirse güncel şartname resmî sitesinden okunur.",
  "Başarı ölçütleri ve 8 haftalık plan. Öğretmenle danışman görüşmesi yapılır."],
 "Eski bir projesini belirgin biçimde geliştirebilir.", "Okul dışından bir uzmana soru listesi hazırlar.",
 "Problem cümlesi, ölçütler ve plan.", "Yarışma başvurusu ve uzman görüşmesi veli ve kurum izniyle, öğretmen üzerinden yapılır.",
 "Bir kullanıcıyla görüş.", "Bağımsız proje için problem, hedef ve plan belirlendi.", "Portfolyo, defter"))

A(H(26, "Yapabilir miyiz? Maliyet, Zaman ve Risk", "Hesap tablosu",
 "Malzeme maliyeti, iş takvimi ve risk tablosuyla projenin yapılabilir olduğunu gösterir.",
 "RK2.4.1", "3. hafta matris; 6. hafta güç bütçesi", "27–31. haftalar",
 ["Malzeme listesi: adet, birim fiyat, elde var mı? Formülle toplam. Üç kaynaktan fiyat karşılaştırılır.",
  "Bir tane ile yüz tane üretmenin birim maliyeti neden farklı? Emek ve hata payı da eklenir.",
  "Takvim: İşler sıralanır, birbirini bekleyenler işaretlenir. En az bir hafta pay bırakılır.",
  "Yapılabilirlik kurulu: Takım planını savunur. Sonuç: başla, küçült ya da değiştir."],
 "Formüllü hazır tablo.", "Daha ucuz iki parçanın kaliteye etkisini test eder.",
 "Maliyet tablosu, takvim ve kurul kararı.", "Alışverişi öğrenci yapmaz; liste kuruma verilir.",
 "Evde bir ürünün fiyatını oluşturan parçaları düşün.", "Maliyet, takvim ve risk tablosu hazırlandı, yapılabilirlik kurulu yapıldı.", "Bilgisayar, fiyat listeleri"))

A(H(27, "Tasarım Dosyası: Çizmeden Kesme", "CAD + devre şeması",
 "Mekanik çizim, devre şeması ve yazılım planından oluşan tasarım dosyasını hazırlar ve gözden geçirmeden geçirir.",
 "RK2.4.1 · RK2.1.3", "3 ve 5. haftalar", "28. hafta üretim",
 ["Mekanik: parça listesi, üç görünüş, birleşme biçimi.",
  "Elektronik: devre şeması, pin tablosu, güç bütçesi.",
  "Yazılım: durum çizimi, fonksiyon listesi, test listesi.",
  "Gözden geçirme: Başka takım yalnız dosyaya bakarak kurabilir mi? Eksikler giderilir, dosya sürümlenir."],
 "Her bölüm için örnek dosya.", "Tamir kolaylığı için sökülebilir tasarım yapar.",
 "Üç bölümü tam, sürüm numaralı dosya.", "Kapatma anahtarı, sigorta/koruma ve keskin kenar denetimi yapılır.",
 "Bir oyuncağın kurulum kılavuzundaki en iyi çizimi bul.", "Tasarım dosyası hazırlandı ve akran gözden geçirmesinden geçti.", "CAD, defter"))

A(H(28, "Üretim Haftası 1: En Riskli Parça Önce", "Atölye",
 "Belirsizliği en yüksek parçayı önce yapıp dener; günlük kısa toplantıyla işi yönetir.",
 "RK2.4.1 · RK2.3.1", "6. hafta prototip; 26. hafta risk tablosu", "29. hafta kullanıcı testi",
 ["Ayakta toplantı (5 dk): Ne yaptım, ne yapacağım, neye takıldım?",
  "En riskli parça tek başına yapılır ve ölçülür. Olmuyorsa plan şimdi değişir.",
  "Üretim ve kodlama. Her çalışan sürüm saklanır, fotoğraf ve not eklenir.",
  "Pano güncellenir: yapılacak, yapılıyor, bitti. Geciken iş küçültülür."],
 "Günlük iş kartları öğretmenle yazılır.", "Başka takıma yarım saat danışmanlık yapar.",
 "Riskli parçanın test sonucu ve güncel iş panosu.", "Aletler eğitim almış öğrenci tarafından, gözlükle ve gözetimde kullanılır.",
 "Yarının ilk işini tek cümleyle yaz.", "En riskli parça üretildi ve denendi, iş panosu güncellendi.", "Atölye malzemeleri"))

A(H(29, "Üretim Haftası 2: Kullanıcıya Götür", "Atölye + kullanıcı testi",
 "Çalışan sürümü en az üç kullanıcıya denetir, bulguları önem sırasına koyar ve iyileştirir.",
 "RK2.4.2 · RK2.3.2", "2. Seviye 31. hafta; 7. hafta test", "30. hafta güvenilirlik",
 ["Birleşik sürüm tamamlanır, eski testler yinelenir.",
  "Üç kullanıcı testi: görev ver, sus, izle. Süre ve takılma noktası yazılır.",
  "Bulgular önem sırasına konur: kullanımı engelleyen, zorlaştıran, güzelleştiren.",
  "En üstteki iki sorun çözülür ve aynı görevle yeniden denenir."],
 "Tek kullanıcı ve hazır gözlem formu.", "Farklı yaş ya da engel durumundan bir kullanıcıyla da dener.",
 "Üç gözlem formu ve önce/sonra sonucu.", "Kullanıcı istediği an bırakır; ürün insana takılıyorsa öğretmen önce kendisi dener.",
 "Bir uygulamada seni yoran bir adımı çiz ve düzelt.", "Ürün üç kullanıcıyla denendi, önemli sorunlar giderildi.", "Ürün, gözlem formu"))

A(H(30, "Sağlam, Güvenli, Tamir Edilebilir", "Dayanıklılık testi + teknik dosya",
 "Uzun süreli ve hatalı durum testleri yapar; arızada güvenli duran kod ve kullanım kılavuzu hazırlar.",
 "RK2.3.2 · RK2.4.2", "2. Seviye 21. hafta süre sınırı; 14. hafta öncelik; 22. hafta riskler", "31–32. haftalar",
 ["Arıza listesi: sensör koptu, değer saçma, motor sıkıştı, pil düşük. Ürün her birinde ne yapıyor?",
  "Güvenli durum kodu: Geçersiz veri art arda gelirse çıkışı kapat ve haber ver.",
  "Bir saat kesintisiz çalışma, 50 aç–kapa ve hafif sarsıntı testi.",
  "Kılavuz: kurulum, kullanım, bakım. Lisans seçimi: Hangi açık kaynak parçayı kullandık, kime teşekkür ediyoruz?"],
 "Üç arıza durumunu sınar.", "Kendi hatasını ekranda koduyla bildiren sistem yazar.",
 "Arıza tablosu, dayanıklılık kaydı ve iki sayfalık kılavuz.", "Dayanıklılık testi gözetimde yapılır; ısınan parça görülürse test durur.",
 "Evdeki bir kılavuzun en anlaşılmaz cümlesini düzelt.", "Arıza ve dayanıklılık testleri yapıldı, güvenli durum eklendi, kılavuz yazıldı.", "Ürün, multimetre",
 arduino_code="""// Hafta 30: Sensör bozulursa güvenli dur
const int TRIG = 9, ECHO = 10, CIKIS = 5, UYARI = 13;
const int HATA_SINIRI = 5;
int hataSayisi = 0;

int mesafeOku() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long sure = pulseIn(ECHO, HIGH, 25000);
  return sure == 0 ? -1 : sure / 58;
}

bool gecerli(int cm) { return cm >= 2 && cm <= 400; }

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(CIKIS, OUTPUT);
  pinMode(UYARI, OUTPUT);
  digitalWrite(CIKIS, LOW);              // açılışta her zaman kapalı
}

void loop() {
  int cm = mesafeOku();
  if (gecerli(cm)) hataSayisi = 0;
  else if (hataSayisi < HATA_SINIRI) hataSayisi++;

  if (hataSayisi >= HATA_SINIRI) {       // güvenli durum
    digitalWrite(CIKIS, LOW);
    digitalWrite(UYARI, (millis() / 200) % 2);
  } else {
    digitalWrite(UYARI, LOW);
    if (gecerli(cm)) digitalWrite(CIKIS, cm < 20 ? HIGH : LOW);
  }
  delay(60);
}"""))

A(H(31, "Anlat ki Anlasınlar: Dosya, Tanıtım ve Jüri Provası", "Sunum + video + rapor",
 "Teknik raporunu, posterini ve kısa tanıtımını hazırlar; jüri sorularını kanıtla cevaplar.",
 "RK2.4.1", "8, 16 ve 24. haftalar sunumları", "32. hafta final",
 ["Rapor: özet, problem, yöntem, bulgu, sınır, kaynak. Yardım alınan her araç ve kişi yazılır.",
  "Üç dakikalık anlatım: ilk 20 saniyede problem, sonra çözüm ve kanıt.",
  "Jüri provası: Bilmediğine 'Bunu ölçmedik, şöyle ölçerdik' deme alıştırması.",
  "Son düzeltme, yedek video, taşıma ve masa planı. Yarışmaya gidecek takım şartname kontrol listesini tamamlar."],
 "Eşli sunum ya da kayıtlı anlatım.", "Aynı sunumu bir çocuğa ve bir uzmana göre iki biçimde hazırlar.",
 "Rapor, poster ve prova rubriği.", "Yayımlanacak görüntüde yüz ve ad için yazılı izin aranır.",
 "Sunumu ailene yap, anlaşılmayan yeri not et.", "Teknik rapor ve tanıtım hazırlandı, jüri provası yapıldı.", "Bilgisayar, poster"))

A(H(32, "Büyük Final: Fuar, Mezuniyet ve Usta–Çırak Günü", "Fuar + portfolyo",
 "Ürününü halka sunar, üç yıllık gelişimini anlatır ve alt seviyelere bir beceri öğretir.",
 "RK2.4.1 · RK2.4.2", "1. ve 2. Seviye mezuniyet sergileri", "Lise, yarışma takımı ve gönüllü asistanlık",
 ["Fuar açılışı ve ziyaretçi anlatımları.",
  "Jüri görüşmeleri. Değerlendirme: süreç, kanıt, ürün, anlatım ve takım.",
  "Usta–çırak: Her mezun, 1. ve 2. Seviyeden bir öğrenciye 15 dakikada bir şey öğretir.",
  "Üç yıllık portfolyo: ilk Scratch oyunu ile son ürün yan yana. Gelecek sınıfa mektup ve belge töreni."],
 "Anlatımda takım arkadaşıyla görev paylaşır.", "Projesini açık kaynak paket hâline getirir.",
 "Final rubriği, üç yıllık portfolyo ve öğretme gözlemi.", "Kalabalık planı, kablo ve pil denetimi önceden yapılır.",
 "Gelecek yıl başlayacak bir öğrenciye üç öğüt yaz.", "Final fuarı, mezuniyet ve usta–çırak etkinliği yapıldı.", "Projeler, poster, belge"))
