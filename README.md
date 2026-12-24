# Ders Atölyesi

> Sistemin mimarisi, yetkiler, veritabanı ve yayın adımları: **[docs/MIMARI.md](docs/MIMARI.md)**

Çocuk Üniversitesi ve Bilgi Evleri ders materyalleri.

### Çocuk Üniversitesi Dersleri
- **Tasarım Odaklı Düşünme** (5. sınıf) — 34 oturum
- **Dijital Dünya 101** (4. sınıf) — 34 oturum

### Bilgi Evleri Dersleri
- **1. Seviye Robotik ve Kodlamaya Giriş** (4. ve 5. sınıf) — 32 oturum (Aktif resmî müfredat: 1. dönem Bilgisayar/Algoritma/Scratch 3.0, 2. dönem Paint/Tinkercad 3D/Arduino/Micro:bit)
- **Taslak Yeni Müfredat V2 (Sadece Öğretmenler)** — `robotik-yeni.html` (3 yıllık dikey uyumlu geliştirme alanı)

Her oturumda tahta sunumu, sınıf defteri metinleri, bilgisayar görevi, görsel kod blokları / Arduino C++ kodları ve
öğretmen notu bulunur. Site statiktir, sunucu gerektirmez.

## Yapı

```
index.html              ana sayfa (Çocuk Üniversitesi & Bilgi Evleri grupları)
tasarim.html            Tasarım Odaklı Düşünme müfredatı
dijital.html            Dijital Dünya 101 müfredatı
robotik.html            1. Seviye Robotik ve Kodlamaya Giriş (aktif resmî 32 oturum)
robotik-yeni.html       yeni 3 yıllık uyumlu taslak müfredat (yalnızca girişli öğretmenler)
portfolyo.html          öğrenci profili, gömülü Scratch 3.0 atölyesi ve portfolyo (KVKK: Sınıf Kodu + PIN)
blok-sozlugu.html       Scratch 3.0 & Arduino Blok Sözlüğü (etkileşimli filtreli)
<ders>-<no>.html        oturum sayfası (dekor/kukla paketi, adım adım kod rehberi, Arduino kod, 3×40 dk plan)
tahta-<ders>-<no>.html  tahta sunumu (akıllı tahta, tam ekran)
ogrenci-<ders>-<no>.html öğrenci adım adım sayfası
kitap.html              “Sıfırdan Zirveye” kitabı (bilgisayar, algoritma, Scratch)
ogretmen.html           öğretmen notları (girişli öğretmenler)
defter.html             tüm oturumların sınıf defteri metinleri
atolye-dijital-<no>.html Dijital Dünya atölye sayfaları (1-9 ve 17-34; hesap ve internet servisi gerekmez)
makineye-ogret.html     Dijital Dünya 11 için yedek sınıf oyunu
cizimi-tahmin.html      Dijital Dünya 11 çizim tahmin oyunu (internet gerekmez)
assets/robotik/         aktif müfredat varlıkları (örnek .sb2/.sb3 dosyaları veritabanında, MIMARI 6.25); varliklar/hafta05..13 SVG dekor/kukla paketleri
assets/robotik-yeni/    yeni taslak referans öğretmen PDF oyunlarının PNG varlıkları
assets/                 logo, videolar, sesler
css/ js/                stil ve betikler
```

## Yeni oturum eklemek

Kaynak dosyalar `kaynak/` klasöründedir. `kaynak/data.py` içine oturumu
ekleyip `python3 kaynak/build.py` çalıştırmak yeterlidir; HTML dosyaları
yeniden üretilir.

## Lisans

© 2026 Ders Atölyesi. Tüm hakları saklıdır ([LICENSE](LICENSE)). `scratch3/` klasörü GNU AGPL-3.0'dır
([scratch3/LICENSE](scratch3/LICENSE)); diğer hazır parçalar kendi lisanslarıyla kullanılır, liste `lisanslar.html` sayfasında.
