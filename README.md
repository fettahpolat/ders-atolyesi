# Ders Atölyesi

> Sistemin mimarisi, yetkiler, veritabanı ve yayın adımları: **[docs/MIMARI.md](docs/MIMARI.md)**

Küçükçekmece Belediyesi Çocuk Üniversitesi ve Bilgi Evleri ders materyalleri.

### Çocuk Üniversitesi Dersleri
- **Tasarım Odaklı Düşünme** (5. sınıf) — 34 oturum
- **Dijital Dünya 101** (4. sınıf) — 34 oturum

### Bilgi Evleri Dersleri
- **1. Seviye Robotik ve Kodlamaya Giriş** (4. ve 5. sınıf) — 34 oturum (1. dönem Scratch 3.0, 2. dönem Tinkercad 3D & Arduino, haftada 3×40 dk)

Her oturumda tahta sunumu, sınıf defteri metinleri, bilgisayar görevi, görsel kod blokları / Arduino C++ kodları ve
öğretmen notu bulunur. Site statiktir, sunucu gerektirmez.

## Yapı

```
index.html              ana sayfa (Çocuk Üniversitesi & Bilgi Evleri grupları)
tasarim.html            Tasarım Odaklı Düşünme müfredatı
dijital.html            Dijital Dünya 101 müfredatı
robotik.html            1. Seviye Robotik ve Kodlamaya Giriş müfredatı (34 hafta)
portfolyo.html          öğrenci profili, gömülü Scratch 3.0 atölyesi ve portfolyo (KVKK: Sınıf Kodu + PIN)
blok-sozlugu.html       Scratch 3.0 & Arduino Blok Sözlüğü (etkileşimli filtreli)
<ders>-<no>.html        oturum sayfası (dekor/kukla paketi, adım adım kod rehberi, Arduino kod, 3×40 dk plan)
tahta-<ders>-<no>.html  tahta sunumu (akıllı tahta, tam ekran)
ogrenci-<ders>-<no>.html öğrenci adım adım sayfası
ogretmen.html           öğretmen notları (girişli öğretmenler)
defter.html             tüm oturumların sınıf defteri metinleri
makineye-ogret.html     Dijital Dünya 11 için yedek sınıf oyunu
cizimi-tahmin.html      Dijital Dünya 11 çizim tahmin oyunu (internet gerekmez)
assets/robotik/         örnek Scratch 3.0 (.sb3) projeleri ve varliklar/hafta05..13 indirilebilir dekor/kukla paketleri
assets/                 logo, videolar, sesler
css/ js/                stil ve betikler
```

## Yeni oturum eklemek

Kaynak dosyalar `kaynak/` klasöründedir. `kaynak/data.py` içine oturumu
ekleyip `python3 kaynak/build.py` çalıştırmak yeterlidir; HTML dosyaları
yeniden üretilir.
