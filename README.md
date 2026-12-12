# Ders Atölyesi

> Sistemin mimarisi, yetkiler, veritabanı ve yayın adımları: **[docs/MIMARI.md](docs/MIMARI.md)**

Küçükçekmece Belediyesi Çocuk Üniversitesi ders materyalleri.

- **Tasarım Odaklı Düşünme** (5. sınıf) — 34 oturum
- **Dijital Dünya 101** (4. sınıf) — 34 oturum

Her oturumda tahta sunumu, sınıf defteri metinleri, bilgisayar görevi ve
öğretmen notu bulunur. Site statiktir, sunucu gerektirmez.

## Yapı

```
index.html              ana sayfa
tasarim.html            Tasarım Odaklı Düşünme müfredatı
dijital.html            Dijital Dünya 101 müfredatı
<ders>-<no>.html        oturum sayfası
tahta-<ders>-<no>.html  tahta sunumu (akıllı tahta, tam ekran)
ogrenci-<ders>-<no>.html öğrenci adım adım sayfası
ogretmen.html           öğretmen notları (girişli öğretmenler)
defter.html             tüm oturumların sınıf defteri metinleri
makineye-ogret.html     Dijital Dünya 11 için yedek sınıf oyunu
cizimi-tahmin.html      Dijital Dünya 11 çizim tahmin oyunu (internet gerekmez)
assets/                 logo, videolar, sesler
css/ js/                stil ve betikler
```

## Yeni oturum eklemek

Kaynak dosyalar `kaynak/` klasöründedir. `kaynak/data.py` içine oturumu
ekleyip `python3 kaynak/build.py` çalıştırmak yeterlidir; HTML dosyaları
yeniden üretilir.
