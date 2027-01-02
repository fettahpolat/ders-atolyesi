# Ders Atölyesi · Mimari belgesi

Bu belge sistemin tek doğru kaynağıdır. İşe başlamadan önce okunur; her
değişiklik **aynı commit içinde** burada güncellenir (özellikle "Değişiklik
günlüğü" ve "Açık işler"). Sohbet geçmişine ya da tek tek notlara gerek
kalmamalıdır.

Gizli bilgi yazılmaz: veritabanı şifresi, gizli (service_role) anahtar,
öğretmen notlarının içeriği, öğrenci bilgisi bu depoya girmez.

---

## 1. Genel yapı

```
Tarayıcı (statik site, GitHub Pages)
   │  herkese açık ders sayfaları: HTML + css/ + js/
   │  giriş gerektiren sayfalar: giris, panel, sinif, rapor, ogretmen
   ▼
Supabase (proje "ders-atolyesi", Frankfurt, ücretsiz plan)
   ├─ Auth: e-posta + şifre (e-posta onayı kapalı; onayı panelden yetkili verir)
   ├─ Postgres: tablolar + satır kuralları (RLS) + RPC fonksiyonları
   ├─ Storage: gizli "sunumlar" kovası (öğretmen PDF'leri; toplam 1 GB, dosya 50 MB)
   └─ Sitede yalnızca URL ve herkese açık (publishable) anahtar bulunur
```

- **Ders içeriği** (oturumlar, tahta sunumları, defter, oyunlar) statiktir ve
  `kaynak/data.py` dosyasından üretilir.
- **Kim neyi görür ve değiştirir** kararını veritabanı verir (RLS). JavaScript
  yalnızca ekrandır; düğmeyi gizlemek güvenlik değildir, her izin
  veritabanında da vardır.
- **Öğretmen notları** herkese açık depoda yoktur; `kaynak/ogretmen_verisi.py`
  (gitignore) ile üretilip veritabanındaki `ogretmen_notlari` tablosuna
  yüklenir, sitede yalnızca o dersi onaylı veren öğretmen okur.

## 2. Depo ve dosya haritası

| Yol | Ne |
|---|---|
| `.claude/skills/ders-atolyesi/` | Çalışma kılavuzu (kurallar, canlıya alma sırası, öğrenilenler) ve yerel deneme düzeneği (`scripts/kur.sh`, `tarayici.js`). Her işte öğrenilenle güncellenir |
| `kaynak/data.py` | Site ayarları, dersler, oturum içerikleri |
| `kaynak/robotik_data.py`, `kaynak/robotik_ornekler_data.py` | Bilgi Evleri 1. Seviye aktif 32 oturum ve `SCRATCH ÖRNEKLERİ HAFTA` arşivinden adım adım senaryolu + gerekçeli Scratch rehberleri (`assets/robotik/ornekler/`) |
| `kaynak/mbot_data.py`, `mbot_kontrol.py`, `mbot_cizim.py`, `mbot_sayfa.py` | mBot ve mBot2 dersi (6.49): 24 oturumun metni ve blokları, konu kontrolü, proje çizimleri, kayıt ve ekran parçaları |
| `kaynak/robot/mbot/*.ino`, `kaynak/robot/mbot2/*.py` | Aynı dersin metin kodları; sayfaya buradan gelir |
| `kaynak/robot/deneme/` | O kodların sanal robotta denemesi (`deneme.py`, `BLOK=1` ile bloklar; `belge_denetim.py`). Derlemenin parçası değildir |
| `js/robot.js`, `css/robot.css` | Robot seçici, kod sekmeleri, dosya indirme (6.49) |
| `kaynak/dijital_yz_data.py` | Dijital Dünya 13-16. oturumlar (yapay zekâ ile resim, hikâye, doğru soru, doğru bilgi): sunum, öğrenci sayfası, defter metni; `data.py` sonunda `register_dijital_yz` ile eklenir |
| `kaynak/dijital_temel_data.py`, `dijital_uretim_data.py`, `dijital_vatandas_data.py` | Dijital Dünya 1-9, 17-25 ve 26-34. oturumların bütün içeriği tek yerde: sunum, iki görev, video sahneleri, öğrenci adımları, konu kontrolü, defter metni, atölye oyunları |
| `kaynak/dijital_tartisma_data.py` | Dijital Dünya 1-34 tartışma soruları (müfredattan) |
| `kaynak/dd_kur.py` | Yukarıdaki tarifleri oturum, öğrenci sayfası ve konu kontrolü verisine çevirir (`register_dijital`, `anlama_ekle`); 60 dakikalık dört aşamalı plan (`plan60`: Gündem 10, Atölye 15, Laboratuvar 30, Günlük 5) burada. Oturum durumlarına dokunmaz |
| `kaynak/dd_cizim.py` | Dijital Dünya çizim kitaplığı: simgeler ve `Z` (zincir), `K` (karşılaştırma), `E` (öğrenci ekranı), `P` (kâğıt) |
| `kaynak/dd_video.py` | Dijital Dünya 1-9 ve 17-34 videoları (`python3 dd_video.py 5`); sahneler veri dosyalarının `video` alanındadır. Derlemenin parçası değildir |
| `kaynak/tasarim_data.py` | Tasarım Odaklı Düşünme 13. oturum ve sonrası: tahta akışı, öğrenci Tinkercad adım sayfası, defter metni, 4 yıllık yol, `uyarlama` (fiziksel malzeme yerine ne yapıldığı); `data.py` sonunda `register_tasarim` ile eklenir |
| `kaynak/tasarim_video.py`, `kaynak/video_uret.py` | Tasarım 13+ videolarını üretir (`python3 tasarim_video.py 13`): her sahne SVG çizim + altyazı, cairosvg ile PNG, ffmpeg ile mp4. Gerekenler: `pip install cairosvg`, ffmpeg. Derlemenin (build.py) parçası değildir; video bir kez üretilip `assets/`e konur |
| `kaynak/anlama_data.py` | Konu kontrolü içeriği (6.17): her oturum için 3 alt konu; soru, ayrıntılı açıklama, örnek, daha basit anlatım, kontrol sorusu, ilgili adımlar. Sıra veritabanındaki `parca` numarasıdır |
| `kaynak/sinav_sql.py` | Konu sınavı soru bankasını veritabanına yükleyen SQL'i üretir (6.20): `python3 sinav_sql.py <gizli klasör> <çıktı.sql>`. Yalnız biçimi bilir; sorular ve cevap anahtarı gizli klasörden okunur (öğretmen notlarındaki Kahoot soruları + `sinav_ek/<kod>.json`), çıktı gizli kalır, depoya girmez |
| `kaynak/robotik_akademi_data.py` | Yeni robotik müfredat taslağının çatısı: seviyeler, sarmal harita, değerlendirme, Maarif bağı ve 1. Seviye haftalarının sarmal eki (6.43) |
| `kaynak/robotik_yeni_data.py`, `kaynak/robotik_s2_data.py`, `kaynak/robotik_s3_data.py` | Taslağın 1., 2. ve 3. Seviye hafta içerikleri (32'şer hafta) |
| `kaynak/build.py` | HTML üreticisi; sayfa iskeletleri ve panel CSS'i burada |
| `kaynak/ogretmen_verisi.py` | Öğretmen notları (depoda **yok**, gitignore) |
| `*.html` (kök) | `build.py` çıktısı; elle düzenlenmez |
| `css/site.css` | Genel stil (elle) |
| `kaynak/koyu.py`, `kaynak/koyu_ek.css` | Karanlık mod (6.81): aydınlık css'lerden `css/koyu.css` ve `css/koyu-hesap.css` üretir; elle düzeltme `koyu_ek.css`'e yazılır |
| `js/ayarlar.js` | Supabase URL ve herkese açık anahtar (build üretir) |
| `js/site.js` | Ortak: Supabase bağlantısı, oturum, yetki yardımcıları, "Bu haftam" |
| `js/hesap.js` | Giriş/kayıt ekranı ve panel (sekmeler, onaylar, yetki atama) |
| `js/sertifika.js` | 4 oturumluk, konu ve ders belgesinin çizimi, yoklamadan hak, yazdırma; ekranı `js/sinif.js` çizer (6.89) |
| `js/yakin-tatil.js` | Panelde kaçıncı hafta ve yaklaşan tatillerin hesabı; ekranı `js/hesap.js` çizer (6.67) |
| `js/mesaj.js` | Öğrenci mesajları sayfası (`mesajlar.html`): şube → öğrenci → sohbet (6.7); "Şubeye toplu mesaj" (6.14) |
| `js/istek.js` | İstek ve öneri sayfası (`istek.html`): personel ve öğrenci gönderir, oneri_yonet yanıtlar (6.14) |
| `js/ekip.js` | Ekip mesajları (`ekip.html`): personel ↔ personel yazışma ve toplu mesaj (6.14) |
| `js/odev.js` | Ödev ve sınav (`odevler.html`): öğretmen ödev verir, teslimleri değerlendirir (6.14); Sınavlar sekmesinde (`?sekme=sinav`) sınav açar, puan girer (6.15) |
| `js/denetim.js` | Öğretmenler (`ogretmenler.html`): zümre/yönetici salt okunur denetimi, kurum → öğretmen → şube → öğrenci (6.14) |
| `js/ara.js` | Ana sayfadaki arama (6.94): menüdeki sayfalar ve konu içerikleri (`arama.json`); `bul`, `kisalt` Node'da da çalışır |
| `js/anlama.js` | Konu kontrolü (6.17): öğrencinin "Anladım / Anlamadım" bileşeni (`daAnlamaKur`), öğretmen/yönetici şube raporu (`daAnlamaRapor`), portfolyo kartı (`daAnlamaOgrenciKart`), içerik okuyucu (`daAnlamaIcerik`, `anlama.json`) |
| `js/sinav.js` | Konu sınavı (6.20): `sinav.html` Kahoot gibi sınav ekranı (`daSinavSayfa`; öğrenci jetonla, girişli öğretmen önizleme/tahtada oynatma), şube raporu (`daSinavRapor`), portfolyo kartı (`daSinavOgrenciKart`) |
| `js/mufredat.js` | Müfredat modülü (`mufredat.html`): kurum seç → ders → kurumun haftalık müfredatı; oluştur, hafta ekle/düzenle/sil, sırala, aç/kapat, not, değişiklik geçmişi (6.18) |
| `js/ders.js` | Panelden eklenen dersin sayfası (`ders.html?k=`): ders, konu ve tahta sunumu veritabanından çizilir (6.18.2) |
| `js/takip.js` | Ders takibi (`takip.html`): koordinatör, kurum yöneticisi, zümre başkanı için kurumun şubeleri tek tabloda; şube ayrıntısında konular/kazanım/devamsızlık, öğrenciler, ödevler, sınavlar, yedek liste; kontenjan ve yedek yazma (6.15) |
| `js/klavye.js` | Klavye Kütüphanesi (`klavye.html`): kurslar, dersler, Balon patlat, Hız yarışı (6.28) |
| `js/subeler.js` | Şubeler sayfası (`subeler.html`): kurum seç; şube aç, adını/gününü değiştir, sil; öğrenci ekle (tek tek, liste, Excel, toplu kod), düzenle (kod, PIN, doğum, veli tel, notlar), çıkar/geri al, Excel'e indir, giriş kartları, sınıf kodu. Ders/öğretmen atamaz (4.5) |
| `js/sinif.js` | Sınıflarım (şube, tam öğrenci kartı, Excel aktarım, yoklama, kazanım, portfolyo inceleme, sunumlar) ve Raporlar |
| `js/excel.js` | Çevrimdışı `.xlsx` / `.csv` Excel şablon üretici, okuyucu ve akıllı Türkçe öğrenci sütun eşleştirici (CDN gerektirmez) |
| `js/ogrenci.js` | Öğrenci portfolyosu (`portfolyo.html`), gömülü Scratch atölyesi (`blok.html`) ile portfolyo kaydı ve Devam et, `.sb3` inceleme |
| `scratch3/` | Gerçek Scratch düzenleyicisi (öğrenci ve öğretmen atölyesi), Scratch Vakfı'nın derlenmiş düzenleyicisi + bizim kabuğumuz (6.6.0) |
| `js/sc-degerlendir.js` | Scratch proje değerlendirici: project.json'dan tür/senaryo tahmini, kodlama boyutları (0-3), 100 üzerinden puan, öneri ve not taslağı (6.6.2) |
| `js/sc-oynat.js` | Öğretmen için oynat ve değerlendir penceresi (Sınıf → Portfolyolar, 6.6.2) |
| `blok.html` | `build.py` çıktısı: kendi blok kodlama uygulamamız (Scratch benzeri). 2026-12-22'den beri düzenleyici olarak kullanılmıyor, yalnız eski `.blok` projeleri oynatmak/devam ettirmek için duruyor (6.6.0, 6.6.1) |
| `js/blok.js` | Blok Atölyesi: blok tanımları, araç kutusu, derleyici, çalıştırıcı (30 adım/sn), sahne çizimi, kukla/kılık/dekor arayüzü, kayıt (elle) |
| `js/blok-varlik.js` | Blok Atölyesi'nin kendi çizdiğimiz kukla ve dekor kütüphanesi (SVG veri adresleri; Scratch'in görsellerinden alınmadı) |
| `js/blockly/` | Blockly 12.5.1 (Apache-2.0, `LICENSE`, `KAYNAK.txt`); blok düzenleyici. Sitenin içinde, dış servise bağlı değil |
| `css/blok.css` | Blok Atölyesi stili (elle) |
| `js/sube-is.js` | Şubenin açılması, alınması, bırakılması, devri ve silinmesi: Şube ayarları sayfasının bölümleri (6.71); Derslerim kartları da aynı veriyi buradan okur |
| `js/plan.js` | Ders planı sayfası (`dersplan.html`): sol menüdeki "Derslerim"den açılır; akademik takvime göre önceki, bu ve gelecek haftanın konusu ve şubenin dönem takvimi; öğretmen burada kurumunu, dersini ve boş şubeyi seçip kendine alır (6.11, 4.5) |
| `js/tanitim.js` | Tanıtım anasayfası: girişsiz ziyaretçiye `index.html`de açık bölümleri çizer (`daTanitimAnasayfa`); zümre panelinde "Tanıtım sayfası" yönetimi (`daTanitimYonet`) (6.12) |
| `js/idari.js` | Zümre panelinde "İdari işler": kayıt ve sınav sayıları, gruplar, kitapçık, toplantı saatleri, PDF ve Excel raporu (6.30) |
| `js/altbilgi.js` | Altbilgi (footer) ve logo ayarı: Yazılım geliştirici paneli › Altbilgi ve logo (`daAltbilgiYonet`); gösterim `js/site.js` `daAltbilgi` (6.23) |
| `js/profil.js` | Profilim sayfası (`profil.html`): ad, telefon, fotoğraf kırpma (256 px JPEG, profilde saklanır), şifre değiştirme |
| `js/kalem.js`, `css/kalem.css` | Tahta kalemi (6.4.2): çizim, otomatik düzeltme, şekil, yazı; yalnız personele `js/site.js` yükler (elle) |
| `js/dosya.js` | Dosya yükleme, açma, silme: bütün paneller buradan geçer; kurye açıksa Drive, kapalıysa Supabase deposu (6.73). `daDosya()` ile yüklenir |
| `js/veli.js` | Veli sayfası `veli.html`: mektuptaki kodla giriş, bilgilendirme, ayrı ayrı izinler; `?taslak=1` geliştiriciye önizleme ve yayınlama (6.74) |
| `kurye/` | Dosya kuryesi: Cloudflare Worker (`kurye.js`), ayarı (`wrangler.jsonc`), kurulum adımları (`OKU.md`) (6.73). **Yayında (2026-12-28, `dosya.fettahpolat.dev`); Google hesabı bağlı** |
| `js/sunum.js` | PDF sunum yükleme/silme ve `sunum.html` tahta görünümü |
| `js/pdfjs/` | pdf.js 3.11.174 legacy (Mozilla, Apache-2.0); sitenin içinde, CDN'e bağlı değil. Okul ağı dış CDN'i engellese de çalışır |
| `LICENSE`, `lisanslar.html` | Hak notu (tüm hakları saklı) ve hazır parçaların lisans listesi; sayfayı `build.py` `build_lisanslar` üretir (6.34) |
| `js/supabase.js` | Supabase istemci kütüphanesi (dış kaynak, küçültülmüş) |
| `js/avi.js, cizim.js, makine.js, oneri.js` | Sınıf oyunları |
| `js/resim.js, hikaye.js, komut.js, dogru.js` | Dijital Dünya 13-16 sitede çalışan oyunlar: `resim-makinesi.html`, `hikaye-makinesi.html`, `komut-ustasi.html`, `dogru-mu.html` (dış servis yok, hiçbir şey kaydedilmez) |
| `js/dd-atolye.js` | Dijital Dünya 1-9 ve 17-34 atölye sayfaları (`atolye-dijital-<no>.html`): her sayfada 3-4 bölüm. Türler: sinifla, sec, sirala, kur, liste, labirent, harf, sifre, ekran, terazi, tasarim, kitap, kurgu, ses. Hesap yok, dış servis yok, hiçbir şey kaydedilmez; ses kaydı yalnız o bilgisayarda kalır |
| `assets/dijital-13..16-video.mp4` | Oturum 13-16 sessiz, altyazılı kısa videolar (~45 sn) |
| `assets/dijital-1..9-video.mp4`, `assets/dijital-17..34-video.mp4` | Sessiz, altyazılı kısa hikâyeler (~45 sn), `kaynak/dd_video.py` üretir |
| `supabase/01_sema.sql` | Temel şema: zümre, profil, katalog, öğretmen-ders, işlem kaydı |
| `supabase/02_katalog.sql` | Ders/modül/oturum kataloğu verisi |
| `supabase/04_ogrenci_yoklama.sql` | Şube, öğrenci, yoklama, kazanım, öneri tabloları |
| `supabase/05_yetkiler.sql` | Yetki sistemi; 01 ve 04'teki kuralların yerini alır |
| `supabase/06_otomasyon.sql` | `yoklamalar.islendi`, `sistem` tablosu, `ders_bitti` ve `katalog_esitle` RPC'leri |
| `supabase/07_kurumlar.sql` | Kurumlar, kurum üyeleri, `subeler.kurum_id`, kurum yöneticisi kapsamı |
| `supabase/08_sunumlar.sql` | `sunumlar` tablosu, "sunumlar" Storage kovası ve dosya kuralları |
| `supabase/09_ogrenci_portfolyo.sql` | Öğrenci Sınıf Kodu + PIN portfolyo tabloları ve `SECURITY DEFINER` RPC'leri |
| `supabase/10_ogrenci_bilgi.sql` | Veli KVKK onaylı tam öğrenci kartı alanları (`ad_soyad`, `dogum_tarihi`, `veli_telefon`, `onceki_bilgiler`, `yarismalar`) |
| `supabase/11_sube_ve_excel.sql` | Çoklu şube açma düzeltmesi (`sinif_kodu_uret()` execute izni + kurum bazlı benzersiz şube indeksi) |
| `supabase/12_yonetim_ve_hesap_kasasi.sql` | Kurum silme, öğretmen ekle/çıkar, müfredat arşivi, öğrenci Scratch/Tinkercad hesap kasası |
| `supabase/13_takvim_ve_paneller.sql` | Kurum türü, şube ders günü ve `sube_yonet`; akademik takvim (`takvim_olaylari`, `takvim_durumu`); paneller, modüller, yetki tanımlama ve `yetki_dagit`; Şef unvanı |
| `supabase/14_mesajlasma_ve_kurum_kilidi.sql` | Canlıda (2026-12-17, Fettah'ın onayıyla). Öğrenci girişinde kurum kilidi (`ogr_giris` kurumu da denetler); öğrenci–öğretmen mesajlaşması (`mesajlar`, `mesaj_dosya`, `mesaj` modülü) ve RPC'leri |
| `supabase/15_profil.sql` | Canlıda (2026-12-18, Fettah'ın onayıyla). `profiller.telefon` ve `profiller.foto` (kırpılmış JPEG/PNG/WEBP veri adresi, en çok 200 KB); kişi profilinde yalnız `ad_soyad`, `telefon`, `foto` sütunlarını güncelleyebilir (sütun izni) |
| `supabase/16_tanitim.sql` | Canlıda (2026-12-18, Fettah'ın onayıyla). `tanitim_yonet` yetkisi; `tanitim_bolumleri` (6 sabit bölüm, açık/kapalı, sıra, başlık, metin, ayar) ve `tanitim_ogeleri` (görsel, başarı, duyuru); herkese açık `tanitim` dosya kovası (görsel/video, dosya başı 50 MB). Okuma herkese (yalnız açıklar), yazma `tanitim_yoneticisi()` |
| `supabase/17_kurum_subeleri.sql` | Canlıda (2026-12-18, Fettah'ın onayıyla). Kurum şubeleri: `subeler.ogretmen_id` ve `ders_id` boş olabilir (atanmamış şube); `sube_kur` yetkisi; `kurumda_sube_kurar_mi`, `subeyi_kurar_mi`; RPC `kurum_sube_verisi`, `kurum_sube_kaydet`, `sube_ata`, `kurum_sube_sil`; kurum yetkilisine şube ve öğrenci okuma/yazma kuralları. Veri taşımaz, mevcut şubeler aynen kalır |
| `supabase/19_ogretmen_sube_al.sql` | Canlıda (2026-12-18, Fettah'ın onayıyla). Öğretmen kendine şube alır: `ogretmen_sube_secenekleri()` (öğretmen üyesi olduğu kurumlar ve boş şubeleri), `ogretmen_sube_al(p_sube, p_ders)` (boş şube + onaylı ders; yoklaması başka derse ait şubede reddeder), `ogretmen_sube_birak(p_sube)` (yalnız yoklamasız kendi şubesi); `sube_sinif_kodu_guncelle` kurum yetkilisine de açılır. Tablo ya da veri değişmez (4.5) |
| `supabase/20_takvim_yonetimi.sql` | Canlıda (2026-12-18, Fettah'ın onayıyla). Koordinatörün takvimi tamamen özelleştirmesi: eğitim yılı ekle/değiştir/sil, etkin yıl (`takvim_donem_kaydet`, `takvim_donem_sil`); düzenlenebilir olay türleri `takvim_turleri` (ad, renk, varsayılan ders yok; `takvim_tur_kaydet`, `takvim_tur_sil`); telafi günü (`takvim_olaylari.ders_var`, `yerine_gun`); olayın yılı tetikleyiciyle dolar; `takvim_durumu` şubenin yılını `sube_donem_id` ile bulur, yılın başlangıcını ve bitişini uygular, telafi gününü plana ek ders olarak koyar. Veri silmez; mevcut planlar aynen çıkar (5.5) |
| `supabase/21_odev_mesaj_istek_denetim.sql` | Canlıda (2026-12-19, Fettah'ın el yazısı talimatlarıyla ve onayıyla). Yeni tablolar (yalnız RPC ile): `odevler`, `odev_teslim`, `klavye_sonuc`, `personel_mesajlar`; `geri_bildirim`'e `tur` (istek/oneri/sorun) ve `ogrenci_id` (öğrenci de gönderir); `ogrenciyi_gorur_mu`; 18'deki öğrenci görünümü şubeyi gören yöneticiye salt okunur açılır, öğrenci–öğretmen mesajları yine yalnız şubenin öğretmenine (`gizli`); `yon_*` denetim RPC'leri; `ogt_toplu_mesaj`; `pm_*`; MEB takviminden 3 eksik işaret. Hiçbir satır silinmez (6.14) |
| `supabase/22_takvim_duzeltme.sql` | Canlıda (2026-12-19, Fettah'ın onayıyla). `takvim_donem_kaydet` içindeki etkin yıl satırına WHERE eklenir: Supabase API bağlantısı (safeupdate) WHERE'siz UPDATE/DELETE'i reddettiği için eğitim yılı kaydedilmiyordu. Yalnız fonksiyon yenilenir |
| `supabase/23_yonetici_takip.sql` | Canlıda (2026-12-19, Fettah'ın onayıyla). Yönetici ders takibi: `subeler.kontenjan`, `subeler.ders_saati` (boş başlar); yeni tablolar (yalnız RPC ile) `yedek_ogrenciler`, `sinavlar`, `sinav_puanlari`; `sinav` modülü; RPC `takip_ozet`, `takip_sube`, `takip_sube_ayar`, `takip_yedek_kaydet`, `takip_yedek_durum`, `takip_yedek_al`, `ogt_sinav_kaydet`, `ogt_sinav_kaldir`, `ogt_sinavlar`, `ogt_sinav_puanlar`, `ogt_sinav_puan_kaydet`. Hiçbir satır silinmez, mevcut veri değişmez (6.15) |
| `supabase/24_yoklama_konu_arkadas_mesaj.sql` | Canlıda (2026-12-19, Fettah'ın onayıyla; eski yoklamalara da işlendi). Derse gelmeyen öğrenciye o oturumda otomatik "henüz değil" (`kazanimlar.otomatik`, tetikleyiciler `yoklama_kayit_kazanim`, `yoklama_oturum_kazanim`, `kazanimlar_oto_bayrak`, iç işlev `yoklama_kazanim_esitle`); yoklama tekilliği şube + tarih + oturum (`yoklamalar_sube_tarih_oturum_key`, NULLS NOT DISTINCT; eski `yoklamalar_sube_id_tarih_key` kalkar) ve `ders_bitti` buna göre; öğrencinin konu geçmişi `ogr_konularim`, `ogt_ogrenci_konularim` (iç `konu_gecmisi`); öğrenciler arası mesaj: tablo `arkadas_mesajlar` (yalnız RPC), modül `arkadas_mesaj`, `ogr_arkadaslar`, `ogr_arkadas_okunmamis`, `ogr_arkadas_mesajlar`, `ogr_arkadas_mesaj_gonder`, `ogt_arkadas_mesajlar`, `ogt_arkadas_mesaj_kaldir`. Hiçbir satır silinmez ya da değişmez; eski yoklamalara otomatik işaret konmaz (6.3, 6.7.1, 6.16) |
| `supabase/26_mufredat.sql` | Canlıda (2026-12-20, Fettah'ın onayıyla). Müfredat modülü: tablolar `mufredatlar` (kurum × ders) ve `mufredat_haftalari` (sıra, isteğe bağlı oturum, başlık, açıklama, kazanım, araç, aktif; yalnız RPC); yetkiler `mufredat_duzenle` (öğretmen) ve `mufredat_yonet` (zümre başkanı); modül `mufredat`; RPC `mufredat_kapsam`, `mufredat_getir`, `mufredat_olustur`, `mufredat_aciklama`, `mufredat_hafta_kaydet`, `mufredat_hafta_aktif`, `mufredat_hafta_sil`, `mufredat_sirala`, `mufredat_sil`; `takvim_durumu` ve `ders_bitti` kurum müfredatına göre (yoksa birebir eski çıktı). Mevcut satır silinmez (6.18) |
| `supabase/27_ogrenci_oturum_50dk.sql` | Canlıda (2026-12-20, Fettah'ın onayıyla). Öğrenci oturum anahtarı en çok 50 dakika: `ogrenci_oturumlari.bitis` varsayılanı `now() + 50 dakika` (eskisi 14 gün); açık oturumların bitişi girişten 50 dakika sonrasına çekilir. Fonksiyon ya da başka satır değişmez (6.19) |
| `supabase/35_ogrenci_sure_uzat.sql` | **Canlıda** (2026-12-23, Fettah'ın onayıyla). Öğrenci oturumunu uyarıdan uzatır: `ogr_sure_ayar` (seçenekler 10/20/40, üst sınır 120 dk), `ogr_sure_durum`, `ogr_sure_uzat`. Tablo ve kayıt değişmez (6.19) |
| `supabase/28_konu_sinavi.sql` | Canlıda (2026-12-21, Fettah'ın onayıyla). Konu sınavı: tablolar `sinav_sorulari` (soru bankası, cevap anahtarı yalnız burada), `konu_sinav_deneme`, `konu_sinav_cevap` (yalnız RPC); modül `konu_sinavi`; öğrenci `ogr_sinav_durum`, `ogr_sinav_basla`, `ogr_sinav_soru`, `ogr_sinav_cevap`, `ogr_sinavlarim`; personel `ogt_sinav_sube`, `ogt_ogrenci_sinav`, `ogt_sinav_onizle`, `ogt_sinav_var`; iç `sinav_bitmis`, `sinav_acik_mi`, `sinav_kapat`, `sinav_ozetleri`, `sinav_deneme_al`. Mevcut hiçbir satır değişmez (6.20). Sorular ayrı, gizli SQL ile yüklenir |
| `supabase/18_ogrenci_gorunumu.sql` | Canlıda (2026-12-18, Fettah'ın onayıyla). Öğretmenin öğrenci görünümü için salt okunur RPC'ler: `ogt_ogrenci_profil`, `ogt_ogrenci_mesajlar`, `ogt_ogrenci_proje_indir` (yalnız şubenin kendi öğretmeni; yoklama yazmaz, mesajı okundu yapmaz; her açılış işlem kaydına düşer) (6.13) |
| `supabase/25_konu_anlama.sql` | Canlıda (2026-12-19, Fettah'ın onayıyla). Konu kontrolü: tablo `konu_anlama` (öğrenci × oturum × alt konu son durumu; yalnız RPC), modül `konu_anlama`; öğrenci `ogr_anlama`, `ogr_anlama_kaydet`, `ogr_anlamalarim`; personel `ogt_anlama_sube`, `ogt_ogrenci_anlama`; iç `anlama_kayitlari`. `kazanimlar`'a dokunmaz, hiçbir satır silinmez ya da değişmez (6.17) |
| `arama.json` | `build.py` çıktısı: her konunun kodu, başlığı ve aranan herkese açık metni (6.94) |
| `anlama.json` | `build.py` çıktısı: konu kontrolü içeriği ve her konunun kontrol adresi (öğretmen raporu ve portfolyo okur) |
| `sinav.html` | `build.py` çıktısı: konu sınavı sayfası (`?k=<oturum kodu>`), içinde soru yok; sorular sınav sırasında RPC ile birer birer gelir |
| `supabase/32_altbilgi.sql` | **Canlıda** (2026-12-23, Fettah'ın onayıyla). Altbilgi: tek satırlık `altbilgi` tablosu, herkese açık `altbilgi` logo kovası (1 MB, png/jpg/webp), `altbilgi_yoneticisi()` (yalnız `gelistirici` yetkisi), RPC `altbilgi_kaydet`, `altbilgi_sifirla`; tanıtım karşılama yazısından belediye adını çıkarır (yalnız başlangıç metni duruyorsa) (6.23). 31 başka işe ayrıldı |
| `supabase/33_ogrenci_konu_kaynaklari.sql` | **Canlıda** (2026-12-22, Fettah'ın onayıyla). Öğretmenin konu kaynakları öğrencinin konu sayfasında: `ogr_konu_kaynaklari` (öğrenci jetonu), `ogt_ogrenci_konu_kaynaklari` (öğrenci görünümü), sunucu işlevi için `ogr_kaynak_dosya` / `ogt_kaynak_dosya`; iç `kaynak_ogrenciye_acik`, `konu_kaynaklari_ogrenci`. Tablo değişmez, yalnız işlev eklenir (6.18.1) |
| `supabase/functions/mufredat-dosya/index.ts` | **Yayında** (2026-12-22, 33 ile birlikte, `verify_jwt` kapalı). Sunucu işlevi (Deno, `verify_jwt` kapalı): yüklenen resim/videoya 1 saatlik imzalı bağlantı; kuralı 33'teki RPC'ler denetler (6.18.1) |
| `supabase/36_ornek_dosya_izni.sql` | **Canlıda** (2026-12-23, Fettah'ın onayıyla). Örnek Scratch dosyası öğretmen izniyle iner: tablolar `ornek_dosyalar` (dosyanın kendisi), `ornek_konu` (hangi konunun dosyası), `ornek_izinleri` (öğrenci × konu), hepsi yalnız RPC; öğrenci `ogr_ornek_durum`, `ogr_ornek_iste`, `ogr_ornek_indir`; personel `ogt_ornek_sayi`, `ogt_ornek_istekler`, `ogt_ornek_yanitla`, `ogt_ornek_indir`; iç `ornek_oturum`. Dosyaları yükleyen SQL gizli klasörde (6.25) |
| `js/ornek.js` | Örnek Scratch dosyası izni (6.25): konu sayfasındaki düğmeler (`daOrnek`), öğretmenin istek kutusu (`daIstekKutusu`, 37 de kullanır), `talepler.html`deki örnek istekleri (`daOrnekIstekler`) |
| `supabase/37_proje_ortagi.sql` | **Canlıda** (2026-12-23, Fettah'ın onayıyla). Arkadaşla yapılan proje: `proje_ortaklari` tablosu ve RPC'leri; `ogr_proje_indir`, `ogt_ogrenci_proje_indir`, `ogretmen_proje_degerlendir`, `yon_ogretmen_detay`, `yon_ogrenci_detay` onaylı ortağı da kapsar (6.26) |
| `supabase/44_ortak_proje_hemen.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). Ortak proje onay beklerken de arkadaşın portfolyosunda görünür: `proje_ortagi_mi`, `ortak_bilgisi` (6.26) |
| `supabase/45_ortak_duzenle_sil.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). Ortak projeyi iki öğrenci de düzenler; silmek öğretmen izniyle: `proje_silme_istekleri` tablosu ve RPC'leri, `ogrenci_projeleri.surum` ve `duzenleyen` (6.26). 09, 37 ya da 44 yeniden çalışırsa ardından bu da çalışmalı |
| `supabase/47_sohbet_ses_oturum.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). Açık oturumu kapatma, sesli mesaj ve arama, küfür filtresi, sohbet yasağı (6.33). 14, 24 ya da 29 yeniden çalışırsa ardından 47 de çalışmalı |
| `supabase/48_yeni_ders.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). Panelden yeni ders ve sıfırdan müfredat (6.18.2). `kaynak_ogrenciye_acik` (33) genişler; 33 yeniden çalışırsa ardından 48 de çalışmalı |
| `supabase/49_satranc.sql` | Canlıda (2026-12-24, iki parça: `49_satranc_1`, `49_satranc_2`). Satranç (6.44): `satranc_oyunlari`, `satranc_salon`, kural motoru, RPC'ler; `ogr_nabiz` (29) yanıtına `satranc` eklenir. 29 yeniden çalışırsa ardından 49 da çalışmalı |
| `supabase/50_ogretmen_kurum.sql` | Canlıda (2026-12-24, migration `50_ogretmen_kurum`). Öğretmen kurumunu kendi seçer, zümre başkanı onaylar (6.35): `kurum_istekleri`, `kurumlarim`, `kurumlarimi_sec`, `kurum_istekleri_bekleyen`, `kurum_istek_sayi`, `kurum_istek_karar`; üyelik eklenince isteği kapatan tetikleyici. Var olan üyeliklere dokunmaz. |
| `supabase/51_sinif_ve_yarisma.sql` | **Canlıda (2026-12-24).** `ogrenciler.okul_sinifi` sütunu; tablolar `yarismalar`, `yarisma_takimlari`, `yarisma_uyeleri`; işlevler `yarisma_acar_mi`, `yarisma_ogrencim_mi`, `takimi_yonetir_mi`, `takimda_ogrencim_var_mi`. Mevcut satır ve kural değişmez (6.36) |
| `js/yarisma.js` | Öğrenci listesi (`ogrenciler.html`), Yarışmalar (`yarismalar.html`) ve Takımlar (`takimlar.html`) (6.36, 6.66) |
| `supabase/52_yarisma_takvimi.sql` | **Canlıda (2026-12-24).** Tablo `yarisma_takip` (kişinin takip ettiği ya da gizlediği yarışma), sütun `yarismalar.katalog_kod`. Mevcut satır ve kural değişmez (6.37) |
| `supabase/53_ders_kurum_turu.sql` | **Canlıda (2026-12-25).** `dersler.kurum_turu`; işlevler `ders_turu_uyar`, `ders_bana_acik`, `ders_turu_ayarla`; `ders_oku`, `oturum_oku`, `modul_oku`, `secim_ekle` kuralları ve `mufredat_kapsam`, `dersi_veriyor_mu` daralır; şube ve kurum müfredatında ders/kurum türü denetimi. Kayıt silmez (6.38) |
| `supabase/54_etkinlik_kagitlari.sql` | **Canlıda (2026-12-25).** `etkinlik_kagitlari` tablosu; `ogr_etkinlik_liste/al/kaydet`, `ogt_etkinlik_sube/al/not`; `etkinlik` modülü. Boş "İşlem ve algoritma" dersine 2 bölüm, 32 konu ve öğretmen notu ekler, türünü Bilgi Evi yapar. Ders dosyada taslak kalır; 2026-12-25'te Fettah'ın onayıyla yayına açıldı. Kayıt silmez (6.39) |
| `supabase/55_sube_yil_basi.sql` | **Canlıda (2026-12-25).** `subeler` tetikleyicileri `sube_yil_basi_once/sonra`, `egitim_yili_basi`; `ogretmen_sube_al` başlangıca artık bugünü yazmaz. Kayıt silmez, açık şubelere dokunmaz (6.40) |
| `supabase/56_ders_programi.sql` | **Canlıda (2026-12-25).** `program_gunleri`, `program_dersleri` (yalnız RPC); `programim`, `program_gun_kaydet/sil`, `program_ders_kaydet/sil`, `program_ekip`; `kurumlarim` günlerine programdaki günler eklenir; `subeler_program_ayril` tetikleyicisi. Kayıt silmez (6.41) |
| `supabase/57_ucretsiz_egitimler.sql` | **Canlıda (2026-12-25).** `egitimler` tablosu (yalnız RPC); `egitim_listesi`, `egitim_kaydet`, `egitim_sil`; boş tabloya 12 başlangıç eğitimi (6.42) |
| `supabase/58_toplanti_akisi.sql` | **Canlıda (2026-12-25).** `toplantilar`, `toplanti_kararlari` (yalnız RPC); `toplanti_listesi`, `toplanti_veri`, `toplanti_kaydet/sil`, `toplanti_karar_kaydet/sil`. Mevcut kayıtlara dokunmaz (6.45) |
| `supabase/59_egitim_kurumlari.sql` | **Canlıda (2026-12-25).** `egitimler.belge` için `ucretli`; 7 kurumdan 29 eğitim (6.42). 57'den sonra |
| `supabase/60_canli_ders.sql` | **Canlıda (2026-12-25).** Canlı ders (6.47): `canli_dersler`, `canli_katilim`, `ogt_canli_*`, `ogr_canli`, modül `canli_ders`. 49'dan sonra; sıra bağımlılığı yok |
| `supabase/61_yarisma_istekleri.sql` | **Canlıda (2026-12-26).** Öğrencinin yarışmaları ve katılma isteği (6.52): `yarisma_istekleri`, `ogr_yarismalarim/iste/vazgec`, `ogt_yarisma_istekleri/istek_sayi/istek_yanit`, `ogt_ogrenci_yarismalar`, modül `yarisma_istek`. 51 ve 52'den sonra |
| `supabase/62_satranc_ogretmen.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** Öğretmen kendi öğrencisiyle satranç oynar (6.44): `satranc_oyunlari.ogretmen_id`, `satranc_ogretmen_salon`, `ogt_satranc_salon/davet/vazgec/hamle/islem`; 49'un `ogr_satranc_*`, `ogt_satranc*`, `ogr_nabiz` işlevlerini yeniler. 49 yeniden çalışırsa ardından 62 de çalışmalı |
| `supabase/63_sohbet_gruplari.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** Öğrencinin kendi sohbet grubu (6.55): `sohbet_gruplari`, `sohbet_grup_uyeleri`, `grup_mesajlari`, `ogr_grup*`, `ogt_sohbet_gruplar`, `ogt_grup_*`; `ogr_arkadas_okunmamis`, `zb_arkadas_subeler`, `zb_mesaj_engelleri` genişler. 24, 29 ya da 47 yeniden çalışırsa ardından bu da çalışmalı |
| `supabase/65_polatcraft.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** PolatCraft (6.58): `pc_oyun`, `pc_dunya`, `pc_parca`, `pc_gunluk`, `pc_kisi`, `pc_kullanim`, `ogr_pc_*`, `ogt_pc_*`, `polatcraft` modülü. Var olan tablo ve işlevlere dokunmaz. Bağımlılık: 13, 35. 64 başka işe ayrıldı. 65 yeniden çalışırsa ardından 66 ve 67 de çalışmalı |
| `supabase/66_polatcraft_bloklar.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** PolatCraft'ın yeni blokları (6.58): yalnız `pc_blok_olur` aralığı genişler (76'ya kadar). 65'ten sonra; 65 yeniden çalışırsa ardından bu da çalışmalı |
| `supabase/67_polatcraft_esya.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** PolatCraft'a kapı, sandık ve ev eşyası (6.58.1): `pc_sandik`, `ogr_pc_sandik`, `ogt_pc_sandik`, `pc_sandik_is`, `pc_esya_olur`, `pc_kap_mi`, `pc_cevrilir`, `pc_oku`, `pc_hepsi_cevrilir`; 65'in `pc_blok_olur`, `pc_yaz`, `pc_es` işlevlerini aynı imzayla yeniler. 66'dan sonra. Canlıya alırken önce SQL, sonra site |
| `supabase/68_islem_algoritma_atolyesi.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** Panelden açılan boş `ozelislemvealgoritmaatol` dersine 2 bölüm, 32 konu, öğretmen notları (6.61). Tablo ve işlev eklemez; derste konu varsa dokunmaz; ders taslak kalır |
| `supabase/69_polatcraft_ozellik.sql` | **Canlıda (2026-12-26, Fettah'ın onayıyla).** PolatCraft'a tarla, düzenek, ray, asansör, tablo ve macera eşyası (6.58.2): 65 ve 67'nin `pc_blok_olur`, `pc_esya_olur`, `pc_cevrilir`, `pc_hepsi_cevrilir`, `pc_gir` işlevlerini aynı imzayla yeniler. Yeni tablo yok. 67'den sonra. Canlıya alırken önce SQL, sonra site |
| `supabase/70_sube_istekleri.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** Öğretmenin şube açma ve silme isteği, zümre başkanının kararı, şube arşivi (6.63): `sube_istekleri`, `sube_arsivi`, 16 yeni işlev, 7 işlevde arşiv koşulu; `subeler`'e doğrudan ekleme ve silme izni kalktı. Canlı kontrol: 23 işlevin gövdesi yereldekiyle aynı (md5); 13 şube, 180 öğrenci, 15 yoklama ve şubelerin özeti aynen; geri alınan denemede istek, karar, arşiv ve geri alma çalıştı |
| `supabase/71_ders_zili.sql` | **Canlıda (2026-12-27).** Ders ve teneffüs zili (6.65): `zil_ayar`, `zil_ders` (yalnız RPC); `ders_zilim`, `ders_zili_kaydet`, `ders_zili_ders` (öğretmen), `ogr_zil` (öğrenci jetonuyla). 56 ve 20'den sonra çalışır |
| `supabase/72_yarisma_davet.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** Yarışmada birden çok takım, dışarıdan öğrenci, davet (6.66): `yarisma_dis_ogrenciler`, `yarisma_dis_uyeleri`, `yarisma_davetleri` (yalnız RPC), 10 yeni RPC; 61'in `yarisma_ogrenci_bilgisi`'ne `davetler` eklenir. 51, 52, 61'den sonra; 61 yeniden çalışırsa ardından bu da |
| `supabase/73_sinif_dersleri.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** Bir sınıf birden çok derse girer (6.68): sınıf = aynı kurumda aynı adlı, arşivde olmayan şubeler. Tetikleyiciler: aynı sınıfa aynı ders iki kez verilmez (`subeler_sinif_ders_tekrar`), yeni ders şubesine liste kopyalanır (`subeler_sinif_listesi`), öğrenci eklemek ve bilgisini değiştirmek kardeş şubelere yayılır (`ogrenciler_sinif_yay`). RPC `sinif_dersleri`. Tabloya ve var olan veriye dokunmaz. 70'ten sonra |
| `supabase/74_polatcraft_carsi.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** PolatCraft'a Çarşı Kasabası, arsa, sınıf kuralı, sunucuda çanta, buluşma çağrısı (6.58.4): `pc_arsa`, `pc_canta`, `pc_oyun.kural`, `pc_arsa_no`, `ogr_pc_arsa`, `ogt_pc_arsa`, `ogr_pc_canta`, `ogt_pc_canta`, `ogt_pc_kural`; `pc_yaz`, `pc_es`, `pc_sandik_is`, `pc_gir`, `ogt_pc_cagir`, `ogt_pc_ac` yenilenir. Önce 65, 66, 67, 69 |
| `supabase/75_satranc_bulmaca.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** Öğrencinin çözdüğü satranç bulmacaları (6.44.1): `satranc_bulmacalari` (yalnız RPC), `ogr_satranc_bulmaca`, `ogt_satranc_bulmaca`. Var olan tablo ve işlevlere dokunmaz. 49 ve 70'ten sonra |
| `supabase/76_ders_sonu_oturum.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** Ders bitince o şubenin açık öğrenci oturumları kapanır (6.70): `zil_ayar.oturum_kapat`, `ogrenci_oturumlari.ders_sonu` ve tetikleyicisi; `ders_sonu_ayarim`, `ders_sonu_kaydet` (öğretmen); `ogr_nabiz` (62'deki gövde) ve `ogr_sure_durum` (35'teki gövde) kalan süreyi ve ders sonunu da verir. 35, 60, 62, 71'den sonra; bunlardan biri yeniden çalışırsa ardından bu da |
| `supabase/77_canli_kalem_kura.sql` | **Canlıda (2026-12-27, Fettah'ın onayıyla).** Canlı derste tahtadaki kalem ve kura öğrencide (6.47): `canli_tahta`, `canli_cizim` (yalnız RPC), `ogt_canli_cizim`, `ogt_canli_kura`, `ogr_canli_tahta`; `canli_json`'a `tahta` eklendi. 60'tan sonra |
| `supabase/78_polatcraft_guc.sql` | **Canlıda (2026-12-28, Fettah'ın onayıyla).** PolatCraft'a yay, güç masası, iksir ve sınıfça uyuma (6.58.5): `pc_dunya.kayma`, `pc_sabah`, `ogr_pc_sabah`, `ogt_pc_sabah`; `pc_blok_olur`, `pc_esya_olur`, `pc_es`, `pc_gir` yenilenir (imzaları aynı, eski sayfa da çalışır). Önce 65, 66, 67, 69, 74; 74 yeniden çalışırsa ardından bu da |
| `supabase/79_dosya_kuryesi.sql` | **Canlıda (2026-12-28, Fettah'ın onayıyla).** Dosya kuryesi (6.73): `dosyalar`, `dosya_yukle_izni`, `dosya_kaydet`, `dosya_bul`, `dosya_kaynak_bul`, `dosya_kaldir`, `dosya_ozet`; konu kaynağında `dosya` türü ve büyüyen boyut sınırları |
| `supabase/80_ogrenci_dosyalari_sifreli.sql` | **Canlıda (2026-12-28, Fettah'ın onayıyla).** Öğrenci dosyaları Drive'da şifreli (6.73.1): `gizli_dosyalar`, `dosya_cop`, `dosya_ayar`; kuryenin çağırdığı `kurye_isler`, `kurye_icerik`, `kurye_tasindi`, `kurye_silindi`; panelden `kurye_tasi_ayarla`; öğretmene `ogt_proje_dosya`; içerik sütunları boş olabilir |
| `supabase/81_veli_izinleri.sql` | **Canlıda (2026-12-30, Fettah'ın onayıyla).** Veli kodu, girişi ve izinleri (6.74); `kurye_isler` yalnız velisi izin verenin dosyasını taşır, izin geri alınınca `kurye_geri` ile döndürür |
| `supabase/82_is_takibi.sql` | **Canlıda (2026-12-28).** `isler`, `is_hareketleri` (yalnız RPC); `is_kisiler`, `is_listesi`, `is_kaydet`, `is_durum`, `is_not_ekle`, `is_goruldu`, `is_sil`, `is_yeni_sayi`, `is_gunu_sayi` (6.75) |
| `supabase/83_oyun_ilerlemesi.sql` | **Canlıda (2026-12-28).** `ilerlemeler` (yer ve sürüm; içerik Drive'da şifreli); `ilerleme_yer`, `ilerleme_yazildi`, `ilerleme_kim` (6.77) |
| `supabase/84_polatcraft_ilerleme.sql` | **Canlıda (2026-12-28).** `ilerlemeler.oyun` kuralına PolatCraft'ın tek başına kayıtları eklenir; siteden önce çalıştırılır (6.77) |
| `supabase/85_polatcraft_sinif_gorevi.sql` | **Canlıda (2026-12-28).** Aynı kurala sınıf dünyasının görevi (`pc_grv_x`) eklenir; siteden önce çalıştırılır (6.77) |
| `supabase/87_karar_is.sql` | **Canlıda (2026-12-28).** Toplantı kararı iş takibine bağlanır: `isler.karar_id`, `is_karar_ekle`, `is_kararlari`, iki yönlü durum tetikleri; 58 ve 82'den sonra (6.79) |
| `supabase/88_sube_devri.sql` | **Canlıda (2026-12-28).** Şube devri isteği: `sube_istekleri` `devir` türü, `sube_devir_iste`, `sube_devret`; 70'in dört işlevini yeniler, 87'den bağımsız (6.80) |
| `supabase/89_veli_davet.sql` | **Canlıda (2026-12-30, Fettah'ın onayıyla).** Yarışma davetini veliye gönderme (6.82): `ogrenciler.veli_eposta`, yarışmanın tanıtım alanları ve kodu, `davet_gonderimleri`, veli onayının IP ve tarayıcı kanıtı, 81'in taslak metninde veri sorumlusu ve "Yarışma davetleri" izni; 73'ün iki tetikleyicisini yeniler. 72 ve 81'den sonra |
| `supabase/90_takip_dosyalari.sql` | **Canlıda (2026-12-30, Fettah'ın onayıyla).** Kurumların ders takip Excel'inin Drive bağlantısı (6.83): tablo `zumre_takip_dosyalari` (doğrudan erişim yok), `takip_dosyasi_listesi`, `takip_dosyasi_kaydet` (zümre başkanı), `sube_takip_dosyasi` (şubenin öğretmeni). Var olan tabloya ve satıra dokunmaz |
| `supabase/91_is_rehberi.sql` | **Canlıda (2026-12-30, Fettah'ın onayıyla).** İş takibinde kişi rehberi (6.84): `is_rehber` (yalnız RPC, yalnız sahibi görür); `is_rehber_listesi`, `is_rehber_kaydet`, `is_rehber_sil`; 82'den sonra |
| `supabase/92_konu_proje_siniri.sql` | **Canlıda (2026-12-30, Fettah'ın onayıyla).** Konu başına en çok 5 Scratch projesi, konudan bağımsızda sınırsız (6.85.1): `ogr_proje_kaydet` (45'tekinin yerine), iç `konu_proje_dolu`. 09 ya da 45 yeniden çalışırsa ardından bu da çalışmalı |
| `supabase/93_ogrenci_tanima.sql` | **Canlıda** (2026-12-31, Fettah'ın onayıyla; modül **kapalı**). Girişte bilişim soruları (6.86): `ogrenci_tanima` tablosu (yalnız RPC), `ogrenci_tanima` modülü (**kapalı gelir**); `ogr_tanima`, `ogr_tanima_kaydet`, `ogt_ogrenci_tanima`, `ogt_tanima_listesi`; yayınlanmamış veli metnine iki cümle. 73 ve 89'dan sonra |
| `supabase/94_ilerleme_veli_izni.sql` | **Canlıda (2026-12-31, Fettah'ın onayıyla).** Oyun ilerlemesi de velinin Drive iznine bağlı (6.77): `ilerlemeler.icerik_b64`, `ilerleme_drive_izinli`, `ilerleme_db_yaz`; `ilerleme_yer` ve `ilerleme_yazildi` yenilenir. Drive'daki eski kayıtlara dokunmaz. Kurye ile birlikte çıkar |
| `supabase/95_veli_izin_kaniti.sql` | **Canlıda (2026-12-31, Fettah'ın onayıyla).** Veli onayının kanıtı şifreli Drive'da (6.74): `veli_izinleri.kanit_*`, `kurye_isler` kanıtları da verir, `kurye_kanit_tasindi` adı, IP'yi ve tarayıcıyı siler; `ogt_veli_gecmis` yenilenir, `ogt_veli_kanit` (kuryeden açılır). Evet/hayır cevapları veritabanında kalır |
| `supabase/96_saklama_suresi.sql` | **Canlıda (2026-12-31, Fettah'ın onayıyla).** Saklama süresi (6.87): `ogrenciler.ayrilma` (pasife alınınca tetikleyici yazar), `veli_izin_arsivi` (yalnız RPC), `saklama_listesi`, `saklama_sil` (geliştirici, modül `saklama_silme` açıkken). Modül kapalı gelir, zamanlanmış iş yok |
| `supabase/97_kagit_portfolyo.sql` | **Canlıda (2026-12-31, Fettah'ın onayıyla).** Çalışma kâğıtları portfolyoda (6.88): `ogr_etkinlik_portfolyo(token)` (anon ve oturum açan), `ogt_ogrenci_etkinlik_portfolyo(ogrenci)` (`ogrenciyi_gorur_mu`), iç işlev `etkinlik_portfolyo` (kapalı). Yalnız okur; tablo, yetki kuralı ve kayıt değişmez |
| `supabase/98_kura_havuzu.sql` | **Canlıda (2027-01-02, Fettah'ın onayıyla).** Tahta kurasında kimler çıkar (6.4.1): `kura_havuzu(şube)`, `kura_dersim()` (oturum açan personel), iç işlev `sube_dersleri_gun` (kapalı). Yalnız okur; tablo, kural ve kayıt değişmez |
| `supabase/99_hafta_sonu_tatil.sql` | **Canlıda (2027-01-02, Fettah'ın onayıyla).** Ara tatiller ve yarıyıl cuma yerine pazar biter (22 Kasım, 7 Şubat, 14 Mart); cumartesi ve pazar şubelerinde o hafta tatil görünür, konular kayar (5.5). Yalnız 13 ile gelen üç genel olayın `bitis` değeri değişir |
| `supabase/100_islenen_konular.sql` | **Canlıda (2027-01-02, Fettah'ın onayıyla).** `islenen_konular` (şube, tarih, oturum): yoklaması alınmamış derste işlenen konular, örneğin bir haftada iki konu (6.11). Şubeyi gören okur, siteden yazılmaz; yoklama, devam ve öğrenci sayfası bakmaz |
| `supabase/101_sertifika.sql` | **Canlıda (2027-01-02, Fettah'ın onayıyla).** Sertifika teması ve öğrencinin sertifikaları (6.89): `sube_sertifika` (yalnız RPC); `sertifika_ayar`, `sertifika_ayar_kaydet`, `ogr_sertifikalarim` (anon, oturum anahtarıyla), `ogt_ogrenci_sertifikalar`. |
| `supabase/102_tamamlama_belgesi.sql` | **Canlıda (2027-01-02, Fettah'ın onayıyla).** 4 oturumluk tamamlama belgesi (6.89): `sube_sertifika.dort`, `dort_en_az`; 9 değerli `sertifika_ayar_kaydet` (7 değerli eskisi önbellekteki sayfa için durur), `sertifikalar` artık `dortler` ve `kurum` da döner. |
| `supabase/107_hizli_islevler.sql` | **Canlıda** (2027-01-02). Sık çağrılan 56 küçük işlev `sql` yerine `plpgsql` (sorgu planı saklanır), `ogt_mesaj_ozet` ve `ogr_arkadaslar` tek okumayla (6.91). Sonuç, izin ve tablo değişmez. 103-106 açık oyun dallarındadır |
| `supabase/108_toplu_istek.sql` | **Canlıda** (2027-01-02). `ogr_toplu(p_token, p_adlar)` ve `ogt_toplu(p_adlar)`: sayfanın küçük okumaları tek istekte. Yetki taşımaz (invoker), yalnız adı yazılı işlevleri çağırır; tablo ve veri değişmez (6.92) |
| `supabase/109_arama_haberi.sql` | **Canlıda** (2027-01-02). `ogr_canli` cevabına `arama` (çalan arama var mı) eklendi; okunmamış mesaj sayısı için iki küçük dizin (6.93). Tablo, veri ve izin değişmez |
| `js/tanima.js`, `js/uygunluk.js` | Girişte sorulan sorular, penceresi ve Profilim'deki kart; “Kim hangi yarışmaya uygun” sayfası (`uygunluk.html`) (6.86) |
| `js/ilerleme.js` | Oyun ilerlemesi: beş oyunun kaydını `daKayit` üzerinden hesaba (kurye) ya da girişsizde bu bilgisayara yazar (6.77) |
| `js/yarisma-katalog.js` | Yarışma bilgisi (elle güncellenir) ve durum/uyarı hesabı (6.37) |
| `js/yarismalarim.js`, `js/yarisma-cocuk.js` | Öğrencinin yarışmaları (`yarismalarim.html`) ve yarışmaların çocuk diliyle anlatımı (6.52) |
| `js/yarisma-takvim.js` | Yarışma takvimi (`yarisma-takvimi.html`) (6.37) |
| `js/program.js` | Ders programı (`program.html`): gün, kurum, saat, şube; yönetimde ekibin programı (6.41) |
| `js/egitim.js` | Ücretsiz eğitimler (`egitimler.html`): öğretmenlerin ortak bağlantı listesi (6.42) |
| `js/toplanti.js` | Toplantı akışı (`toplanti.html`): şef, koordinatör, eğitim danışmanı gündemi, sunum, PDF, karar takibi (6.45) |
| `js/isler.js` | İş takibi (`isler.html`): kendi listem, bana gelenler, taleplerim, verdiğim işler (6.75) |
| `js/zumre-takibi.js` | Zümre takibi (`zumre-takibi.html`): bilgi evleri, haftalık dağılım, malzeme, yıl sonu etkinliği, ilkeler (6.78) |
| `js/konu-is.js` | Bu konunun işleri (6.83): ders planının ve konu sayfasının altındaki Excel, yoklama, değerlendirme ve işlendi düğmeleri; sayfa içi pencere `daIsPencere` |
| `js/ses.js` | Ses kaydı penceresi, kayıt oynatma, sesli arama (WebRTC) (6.33) |
| `js/grup.js` | Öğrencinin sohbet grupları: kurma, davet, yazışma, ayrılma (Sınıf Arkadaşlarım sekmesinde, 6.55) |
| `supabase/46_ogrenci_profilim.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). Öğrencinin Profilim sekmesi: `ogrenci_foto` tablosu, PIN ve fotoğraf RPC'leri (6.32) |
| `js/kirp.js` | Fotoğraf kırpma penceresi (`daFotoKirp`); `js/profil.js` ve `js/ogrenci.js` ortak kullanır |
| `js/ortak.js` | Arkadaşla yapılan proje (6.26): ortaklık kutusu, arkadaş seçimi, ortak projeleri listeye katma, `talepler.html`deki onay kutusu (`daOrtakIstekler`) |
| `js/talep.js` | Öğrenci talepleri sayfası (`talepler.html`): ortak proje, silme ve örnek dosya istekleri, yalnız seçili kurumdan (6.54) |
| `supabase/38_oyun_atolyesi.sql` | **Canlıda** (2026-12-23, Fettah'ın onayıyla). Oyun atölyesi: tablolar `oyun_setleri`, `oyun_atamalari`, `oyun_sonuclari` (hepsi yalnız RPC), modül `oyun`; öğrenci `ogr_oyunlarim`, `ogr_oyun_ac`, `ogr_oyun_bitti`; öğretmen `ogt_oyunlar`, `ogt_oyun_getir`, `ogt_oyun_kaydet`, `ogt_oyun_sil`, `ogt_oyun_ver`, `ogt_oyun_geri_al`, `ogt_oyun_sonuc`, `ogt_ogrenci_oyunlar`. Mevcut tablo, satır ve işlev değişmez (6.27) |
| `supabase/39_idari_isler.sql` | **Canlıda** (2026-12-23, Fettah'ın onayıyla). İdari işler: tablolar `idari_sayilar`, `idari_gruplar`, `idari_musait`, işlev `idari_yetkim`. Mevcut tablo, satır ve işlev değişmez (6.30) |
| `supabase/40_idari_ayar.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). `idari_ayar` (zümre başına ayar JSON'u); 39'daki sabit program/alan listesi biçim denetimine döner. Satır değişmez (6.30) |
| `supabase/41_ogretmen_yonetimi.sql` | **Canlıda** (2026-12-24, Fettah'ın onayıyla). Öğretmen ekle/düzenle/sil: `ogretmen_guncelle`, `ogretmen_sil`, tablo `idari_ogretmenler`, `idari_ogretmen_adi`, `idari_ogretmen_sil`; `ogretmen_kurum_ve_ders_ata` ve `sube_yonet`teki `on conflict` hatası düzelir. Satır değişmez (6.31) |
| `supabase/42_tek_ogretmen_listesi.sql` | Canlıda (2026-12-24). Tek öğretmen listesi: `ad_duz`, iç işlev `idari_ad_tasi`, tetikleyici `profil_ad_idari` (hesap adı değişince idari kayıtlar da değişir). Satır değişmez (6.31) |
| `supabase/43_calisma_sekli.sql` | Canlıda (2026-12-24). `idari_ogretmenler.calisma` (`tam`/`part`, boş = seçilmedi); `idari_ad_tasi` ad değişince ve birleşince korur (6.31) |
| `js/oyun-motor.js` | Oyun motoru (6.27): aynı içeriği 8 oyunla oynatır (`daOyunOyna`), içeriğe uyan oyunlar (`daOyunUygun`) |
| `js/oyun.js`, `css/oyun.css` | Oyun atölyesi sayfası (`oyunlar.html`): hazır oyunlar, öğretmenin hazırlama, sınıfa verme ve sonuç ekranları, öğrencinin oyun listesi (6.27) |
| `js/satranc.js`, `css/satranc.css` | Satranç sayfası (`satranc.html`): kural motoru `daSatranc`, iki ekranda canlı oyun, aynı ekranda iki kişi, öğretmenin izlemesi (6.44) |
| `js/canli.js`, `css/canli.css` | Canlı ders: öğrencinin ekranını kaplayan ders ve öğretmenin tahta sayfasındaki paneli; `site.js` gerekince yükler (6.47) |
| `js/ders-zili.js`, `css/ders-zili.css` | Ders ve teneffüs zili: sesler, geri sayım kartı, tahta düğmesi, `program.html`'deki ayar bölümü; `site.js` gerekene yükler (6.65) |
| `yerel/` | Yerel sınıf programı (Go): siteyi öğretmenin bilgisayarından internetsiz dağıtır, GitHub'dan günceller (6.51). Siteye girmez |
| `js/saha-motor.js`, `js/saha.js`, `css/saha.css` | Görev Sahası (`gorev-sahasi.html`): robot, saha ve puan motoru `daSaha` (ekransız, Node'da da çalışır); ekran, bloklar, maç, düzen (6.56) |
| `js/orman-motor.js`, `js/orman-dil.js`, `js/orman.js`, `js/orman-rehber.js`, `css/orman.css` | Yağmur Ormanı (`yagmur-ormani.html`): dört rollü saha motoru `daOrman`, Python benzeri dil `daOrmanDil` (ikisi de Node'da çalışır); ekran ve bloklar; başvuru ve hazırlık rehberi (6.59) |
| `js/tuval-motor.js`, `js/tuval-proje.js`, `js/tuval.js`, `css/tuval.css` | Kod Tuvali (`kod-tuvali.html`): sanal parçalar ve aynı anda çalışan programlar `daTuval`, blok kaydından ağaca çeviri ve 12 proje `daTuvalProje` (ikisi de Node'da çalışır); ekran ve bloklar (6.62) |
| `kaynak/etkinlik/algoritma_tahta.py`, `js/etkinlik/algoritma-tahta.json`, `js/sunum-ders.js`, `css/sunum-ders.css` | Panelden eklenen derslerde zengin tahta sunumu (6.88): sayfaların içeriği, derlemenin çıktısı, ders sayfasında açılışı ve döngü denemesi (`daDonguYol`, `daDonguEn` Node'da da çalışır) |
| `js/etkinlik-ciz.js`, `js/kagit-portfolyo.js`, `css/kagit-portfolyo.css` | Kâğıdın üstündeki işin çizimi `DA_KAGIT` (kâğıt sayfası ve küçük resim aynı kodu kullanır); portfolyodaki “Çalışma kâğıtlarım” bölümü (6.88) |
| `js/hafta-konu.js`, `js/hafta-dizin.js`, `js/tuval-hafta.js` | Haftanın görevi (6.64): öğrencinin bu haftaki konusu `daHaftaKonum()` (oyunların ortak parçası), derslerin haftalık başlıkları `DA_HAFTA` (`kaynak/hafta_dizin.py` üretir), Kod Tuvali görevleri ve hafta tablosu `daTuvalHafta` |
| `js/ekran-motor.js`, `js/ekran.js`, `css/ekran.css` | Bilgisayarda yapılan etkinlikler (`ekran.html`, 6.61): 16 görev türünün denetimi `EkranMotor` (ekransız, Node'da da çalışır); çizim, dokunma, sürükleme, kayıt |
| `kaynak/etkinlik/atolye.py`, `atolye_mufredat.py`, `atolye_uret.py`, `atolye_sablon.sql`, `dizin.py` | İşlem ve Algoritma Atölyesi'nin etkinlikleri, 32 oturumun metni ve üretici: `js/etkinlik/atolye.json`, `js/etkinlik-dizin.js`, `assets/etkinlik/simge.webp`, `supabase/68_…sql` |
| `js/satranc-bulmaca.js`, `js/satranc-bulmaca-veri.js` | Satranç bulmacaları: ekran ve kayıt; bulmacalar (`kaynak/satranc/` üretir) (6.44.1) |
| `js/satranc3b.js`, `js/three/` | 3 boyutlu satranç tahtası (taşlar ve ağaç dokusu kodla üretilir) ve küçültülmüş three.js 0.188.0 (MIT; `paket.js` nasıl üretildiğini yazar) (6.44) |
| `js/polatcraft.js`, `css/polatcraft.css` | PolatCraft sayfası (`polatcraft.html`): giriş ekranı, oyun, ağ, çanta, harita, öğretmenin yönetimi (6.58) |
| `js/pc-dunya.js` | PolatCraft'ın blok tablosu, altı dünyanın üreticisi ve örgüsü; tarayıcıda Web Worker'da çalışır (6.58) |
| `js/pc-motor.js` | PolatCraft'ın WebGL çizimi, dokuları (kodla çizilir), karakterleri ve hayvanları (6.58) |
| `js/pc-macera.js` | PolatCraft'ın tarla, düzenek, taşıt, hayvan, hava ve macera işleri; kurallar `PCKural` (6.58.2) |
| `js/pc-gorev.js` | PolatCraft'ta haftanın görevi: 38 görev ve denetimleri `PCGorevK`, oyundaki kutu ve liste `PCGorev` (6.58.3) |
| `js/pc-yasam.js` | PolatCraft'ta can, yere düşen eşya, gece yaratıkları ve vuruş (6.58.4) |
| `js/pc-carsi.js` | PolatCraft'ta dükkâncılar, arsa, Buluş panosu ve çağrı (6.58.4) |
| `js/pc-tus.js` | PolatCraft'ta tuş seçme (6.58.4) |
| `js/pc-guc.js` | PolatCraft'ta seviye, güç masası, iksir ve sınıfça uyuma (6.58.5) |
| `kaynak/oyun_data.py` | Hazır oyunların içeriği (19 paket). Herkese açıktır; konu sınavı sorusu buraya yazılmaz |
| `oyunlar.json` | `build.py` çıktısı: hazır oyunlar |
| `katalog.json` | `build.py` çıktısı: ders/modül/oturum kataloğu + sürüm özeti (panel veritabanına yazar) |
| `kaynak/baglanti_bekcisi.py` | Derslerdeki dış bağlantıları dener, `durum/baglantilar.json` yazar |
| `durum/baglantilar.json` | Bağlantı bekçisinin son sonucu (GitHub Actions yazar; elle düzenlenmez) |
| `.github/workflows/yayin.yml` | Otomatik yayın ve haftalık bağlantı denetimi |
| `.github/workflows/deneme.yml` | Her PR'da otomatik deneme (3.3) |
| `CLAUDE.md` | Her oturumun ilk okuduğu kısa not: skill'e ve bu belgeye yönlendirir |
| `assets/logo/` | Ders Atölyesi'nin kendi logosu (2026-12-23, 6.24): `-simge.svg` (açık zemin), `-simge-acik.svg` (koyu zemin), `-karo.svg` (sekme simgesi), `-yatay.svg` / `-yatay-acik.svg` (simge + yazı), `-32.png`, `-180.png` |
| `assets/cocuk-universitesi.png`, `-mark.png` | Çocuk Üniversitesi logosu. İlki o kurumun derslerinin tamamlama belgesinde kullanılır (6.89); `-mark` 2026-12-23'ten beri hiçbir sayfada kullanılmaz (6.24) |
| `assets/tasarim-12-video.mp4`, `assets/tasarim-12-tinkercad.mp4` | Tasarım Oturum 12 videoları (45 sn, 1280×720, sessiz, altyazılı; Türkçe seslendirme sunucusuna buradan erişilemediği için ses yok, altyazı öğretmen ya da öğrenci tarafından okunur) |
| `assets/tasarim-NN-video.mp4`, `assets/tasarim-NN-tinkercad.mp4` (13+) | Tasarım 13 ve sonrası: hikâye videosu (tahtada) ve Tinkercad videosu (öğrenci sayfasında); 45 sn, 1280×720, sessiz, altyazılı |
| `docs/MIMARI.md` | Bu belge |

## 3. Derleme ve yayın

```bash
cd kaynak && python3 build.py && cp -r out/* ..
```

- `build.py`, `css/` ve `js/` dosyalarının adresine içerik özetinden
  `?v=` eki koyar (önbellek). Yeni bir js dosyası eklenirse `varliklar`
  listesine de eklenmeli.
- Her sayfa sırasıyla `js/ayarlar.js`, `js/site.js` yükler ve
  `initTeacherBar()` çalıştırır. `panel.html` ayrıca `hesap.js`;
  `sinif.html` ve `rapor.html` ayrıca `hesap.js` + `sinif.js` yükler.
- **Her değişiklik iki yere gider:** GitHub `fettahpolat/ders-atolyesi`
  (main, Pages açık) ve Claude artifact'i (aynı dosyalar). Kaynak dosyalar
  da GitHub'a gider.
- Yayından sonra Pages'teki dosyaların özeti yereldekiyle karşılaştırılır.

### 3.1 Otomatik yayın (GitHub Actions, `.github/workflows/yayin.yml`)

- **Ne zaman:** `kaynak/`, `css/`, `js/` ya da `assets/` değişip main'e
  gönderilince; her pazartesi 03.00 UTC (06.00 TR); elle "Run workflow".
- **Ne yapar:** `build.py`'yi çalıştırır (öğretmen notları olmadan; notlar
  zaten HTML'e girmez, çıktı aynıdır), çıkan `*.html`, `js/ayarlar.js`,
  `supabase/02_katalog.sql`, `katalog.json`, `anlama.json`, `arama.json`, `oyunlar.json` değiştiyse depoya yazar ve
  Pages yayınını tetikler. Zamanlı ve elle çalıştırmada bağlantı bekçisini
  de çalıştırıp `durum/baglantilar.json` yazar.
- **Anahtar:** yalnızca GitHub'ın kendi geçici `GITHUB_TOKEN`'ı; depoya
  gizli anahtar (secret) eklenmez, ücretli servis yoktur.
- **Sonuç:** GitHub'dan `data.py` düzenlense bile site kendiliğinden
  derlenir. Workflow depoya commit attığı için yerelde çalışmaya başlamadan
  önce `git pull --rebase` yapılır.
- **Katalog veritabanına:** `katalog.json` içindeki `surum`, `sistem`
  tablosundaki `katalog_surumu` ile farklıysa, `katalog_duzenle` yetkili
  biri paneli açtığında panel `katalog_esitle` RPC'sini çağırır (ekler ve
  günceller, hiçbir şey silmez). Böylece `02_katalog.sql`'yi elle
  çalıştırmaya gerek kalmaz. Sonuç panelin uyarı kutusunda ve Sistem
  bölümünde görünür.
- **Artifact:** Claude artifact'i bu akışa bağlı değildir; her değişiklikte
  elle yayınlanır.

### 3.2 Bağlantı bekçisi (`kaynak/baglanti_bekcisi.py`)

- `data.py`'deki bütün `http(s)` adreslerini toplar (hangi oturumda
  geçtiğiyle), her birini 20 sn zaman aşımıyla dener.
- Sonuç: `ok` (<400) · `engelli` (401/403/405/429: site otomatik denemeyi
  reddetti, elle bakılmalı) · `acilmiyor` (diğer hatalar).
- `durum/baglantilar.json`: `{zaman, toplam, sorunlu, hepsi:[{url,
  oturumlar, durum, kod, hata, son_basarili}]}`.
- Panel bu dosyayı göreli yoldan okur; `gelistirici` ve
  `katalog_duzenle` yetkililerine uyarı olarak gösterir.
- Deneme internetten yapılır; **belediye/okul ağındaki engelleri
  bilemez.** Bu ortamın (Claude) ağı dış sitelere kapalı olduğu için ilk
  gerçek rapor GitHub Actions'ın ilk çalışmasıyla oluşur.

### 3.3 Otomatik deneme (GitHub Actions, `.github/workflows/deneme.yml`)

- **Ne zaman:** main'e açılan her PR'da ve her yeni gönderimde; elle "Run workflow".
- **Ne dener:** site derleniyor mu ve derlenmiş hâli depodakiyle aynı mı; bütün SQL'ler boş veritabanına
  kuruluyor mu; PR'daki SQL ikinci kez de çalışıyor mu; giriş yapmadan ulaşılan yeni bir işlev ya da tablo
  açılmış mı (`scripts/kapi.txt` ile karşılaştırır); ziyaretçi, öğrenci, öğretmen ve zümre başkanı ekranları
  masaüstünde ve telefonda hatasız, taşmadan açılıyor mu (`scripts/duman.js`). İşlem ve Algoritma Atölyesi'nin
  208 görevi ve Kod Tuvali'nin 50 haftalık görevi, satranç bulmacalarının hepsi aynı anda çalışan ayrı `atolye` işinde çözülür (6.61, 6.64, 6.44.1), PolatCraft da çizimi ağır olduğu için ayrı
  `polatcraft` işinde denenir (6.58, `scripts/polatcraft-tarayici.js`); paneldeki hafta ve tatiller `deneme` işinin sonunda (6.67); uzun yeni denemeyi `duman.js`'e değil böyle ayrı işe koy. Canlı derste video, kalem ve kura `canli` işinde (6.47, `scripts/canli-ders.js`, `canli-tahta.js`; izinler `canli-tahta.sql`): yerel sınıf programıyla bir öğretmen ve dört ekran boyunda öğrenci; aynı betik `girisli` işinde gerçek girişle koşar.
- **Neye dokunmaz:** canlı siteye ve canlı veritabanına bağlanmaz, uydurma kişi kullanır. Yalnız depoyu okur,
  gizli anahtar kullanmaz. Ekran görüntüleri 7 gün PR'ın "ekranlar" ekinde durur.
- **Gerçek giriş** (`girisli` işi, `scripts/gercek.sh`, `gercek.sql`, `gercek.js`): GitHub makinesinde sitenin tek
  kullanımlık Supabase kopyası kurulur (giriş, veritabanı, depolama, sunucu işlevi). Her unvandan bir geçici
  personel hesabı, sınıfı olmayan ikinci bir öğretmen ve 2 uydurma öğrenci açılır. Robot giriş ekranını kendi
  doldurur, her rolün sol menüsündeki bütün sayfaları gezer, sunucudan dönen her hatayı kusur sayar. Yanlış şifre ve
  PIN, onaysız hesap, başka öğretmenin öğrencisi, öğrenciden öğretmene mesaj ve çıkış da denetlenir.
- **Geçici hesapların ömrü:** şifreler her seferinde rastgele üretilir, günlüğe yazılmaz; hesaplar iş bitince kopyayla
  birlikte silinir. Canlı projede hesap açılmaz. Durdurmak için: GitHub > Actions > Otomatik deneme > Disable workflow.
- **Neden ayrı canlı proje değil:** ücretsiz planda en çok 2 etkin proje olur ve ikisi de dolu; canlıda deneme hesabı
  ise gerçek öğrenci listesini görürdü.
- **Bakmadığı:** dosya yükleme, ses, belediye ağı, canlı projenin kendi giriş ayarları.

## 4. Kullanıcılar: durum, unvan, yetki

Rol sistemi yoktur; her kişinin profilinde üç alan vardır:

- **durum**: `beklemede` (yeni kayıt) · `aktif` · `pasif`
  Aktif olmayan hiçbir yetkiyi kullanamaz.
- **unvan**: görünen ad ve hazır yetki seti (şablon). Kişinin unvanı
  değişince yetkileri kendiliğinden değişmez; yetkiyi atayan kişi şablonu
  doldurup isterse tek tek değiştirir.
- **yetkiler**: kişinin gerçekten sahip olduğu yetki kodları. Panel ve
  veritabanı yalnızca buna bakar.

### 4.1 Yetki kataloğu (`yetkiler` tablosu)

| Kod | Panel sekmesi | Ne sağlar |
|---|---|---|
| `ders_sec` | Öğretmen | Zümresindeki dersleri seçmek |
| `sinif_yonet` | Öğretmen | Şube açmak, öğrenci listesi, haftasını ayarlamak |
| `yoklama_al` | Öğretmen | Kendi şubelerinde yoklama |
| `kazanim_gir` | Öğretmen | Kendi şubelerinde konu kazanımı |
| `rapor_kendi` | Öğretmen | Kendi şubelerinin raporu |
| `oneri_gonder` | Öğretmen | Öneri/istek göndermek |
| `mufredat_duzenle` | Öğretmen | Verdiği dersin, çalıştığı kurumdaki haftalık müfredatını düzenlemek (26, 6.18) |
| `uye_onayla` | Yönetim | Bekleyen hesapları onaylamak, öğretmeni pasif/aktif yapmak |
| `ders_onayla` | Yönetim | Ders seçimlerini onaylamak |
| `katalog_duzenle` | Yönetim | Ders, modül, oturum, öğretmen notu düzenlemek |
| `mufredat_yonet` | Zümre başkanı | Kurum seçip zümresindeki bütün derslerin o kurumdaki müfredatını düzenlemek (26, 6.18) |
| `zumre_gor` | Yönetim | Zümresindeki öğretmenleri ve şubelerini görmek; 29 ile zümresindeki öğrencilerin birbirine yazdığı mesajları denetlemek, zümresinin çevrimiçi öğrencilerini görmek ve akademik takvimde tam yetki (`takvim_yoneticisi`) |
| `kurum_gor` | Yönetim | Yöneticisi olduğu kurum(lar)ın şubelerini, öğretmen adlarını, raporlarını görmek (salt okunur) |
| `tum_gor` | Yönetim | Bütün zümreleri, şubeleri, raporları görmek (salt okunur) |
| `kayit_gor` | Yönetim | İşlem kaydını görmek |
| `yetki_yonet` | Yönetim | **Tam yetki**: kişilere unvan/yetki vermek, unvan şablonları, tüm zümreler |
| `kurum_yonet` | Yönetim | Kurum açmak/yeniden adlandırmak/kapatmak; kişileri kuruma öğretmen ya da yönetici olarak eklemek |
| `oneri_yonet` | Yazılım geliştirici | Gelen önerileri görmek ve yanıtlamak |
| `gelistirici` | Yazılım geliştirici | Önizleme ve sistem bilgisi |
| `ozet_gor` | Şef | Bütün kurumların tek tablo özeti (13) |
| `yetki_dagit` | Zümre başkanı | Kendi zümresindeki kişilere **kendi sahip olduğu** yetkileri verip almak (13) |
| `sube_yonet` | Zümre başkanı | Zümresindeki şubelerin kurumunu, öğretmenini, ders gününü, başlangıcını değiştirmek (13) |
| `sube_kur` | Zümre başkanı, Kurum yöneticisi | Yönetici üyesi olduğu kurumda şube açmak, öğrenci listesi eklemek, şubeye ders ve öğretmen atamak (17). sube_yonet, kurum_yonet ve tam yetkili her kurumda yapar |
| `takvim_yonet` | Koordinatör, Zümre başkanı | Akademik takvimi yönetmek: genel ya da kurum olayı; 20 ile eğitim yılı (başlangıç, bitiş, etkin yıl, yeni yıl, silme) ve olay türleri (13, 20) |
| `tanitim_yonet` | Zümre başkanı | Girişsiz ziyaretçinin gördüğü tanıtım anasayfasını yönetmek: bölüm aç/kapa, sıra, video, görsel, başarı, duyuru (16) |
| `modul_yonet` | Yazılım geliştirici | Modül açıp kapamak, panel ve yeni yetki tanımlamak (13) |

13'ten sonra panelden yeni yetki tanımlanabilir (`yetkiler.yerlesik = false`);
yerleşik yetkiler silinemez.

### 4.2 Hazır unvanlar (`unvanlar` tablosu, panelden değiştirilebilir)

| Unvan | Yetkiler |
|---|---|
| Öğretmen | 6 öğretmen yetkisi |
| Zümre başkanı | Öğretmen + uye_onayla, ders_onayla, katalog_duzenle, zumre_gor, kayit_gor |
| Koordinatör | tum_gor, kayit_gor, oneri_gonder |
| Yazılım geliştirici | oneri_yonet, gelistirici |
| Kurum yöneticisi | kurum_gor |
| Şef (13) | tum_gor, ozet_gor, kayit_gor |

13 ile Zümre başkanı şablonuna sube_yonet, takvim_yonet, yetki_dagit,
kurum_yonet, modul_yonet; Koordinatör'e takvim_yonet, ozet_gor; Yazılım
geliştirici'ye modul_yonet, yetki_dagit eklendi. yetki_yonet sahiplerine
5 yeni yetkinin hepsi verildi.

26 ile (canlıya alınınca) Öğretmen ve Zümre başkanı şablonlarına mufredat_duzenle, Zümre başkanı şablonuna
mufredat_yonet eklenir; sinif_yonet sahiplerine mufredat_duzenle, katalog_duzenle ve yetki_yonet sahiplerine
mufredat_yonet verilir; zümre paneli mufredat_yonet ile de açılır.

Tam yetkili kişi (yetki_yonet) panelden yeni unvan ekleyebilir.
Fettah: unvan Zümre başkanı, durum aktif, 17 yetkinin hepsi (07 ile
kurum_gor ve kurum_yonet eklendi).

### 4.4 Kurumlar (07)

- **Kurum**: dersin verildiği yer (okul, merkez). Bir öğretmen birden çok
  kurumda ders verebilir (`kurum_uyeleri`, görev `ogretmen`). Her şube tek
  kuruma bağlıdır (`subeler.kurum_id`, zorunlu).
- **Kurum yöneticisi** = `kurum_gor` yetkisi + o kurumda `yonetici` üyeliği.
  İkisi birlikte gerekir: yetki "ne yapabilir", üyelik "hangi kurumda"
  sorusunun cevabıdır. Yalnızca o kurumun şubelerini, öğrencilerini
  (kod), yoklama/kazanımını ve öğretmen **adlarını** görür; hiçbir şeyi
  değiştiremez. Profilleri okuyamaz (unvan ve yetkiler gizli kalır); adlar
  `kisi_adlari` RPC'siyle gelir.
- Şube açarken öğretmen üye olduğu kurumlardan birini seçer; tek kurumu
  varsa kendiliğinden o seçilir (tetikleyici `sube_kurum_doldur`).
  Hiçbir kuruma eklenmemiş öğretmen şube açamaz.
- Kuruma ekleme: `kurum_yonet` herkesi ve her görevi; `uye_onayla` hesap
  onaylarken ya da kendi zümresindeki öğretmeni yalnızca `ogretmen`
  görevine ekler.
- İlk çalıştırmada "Çocuk Üniversitesi" kurumu açılır; mevcut şubeler ve
  öğretmenler ona bağlanır. Adı panelden değiştirilebilir.
- **Kurum türü** (13): `kurumlar.tur` = `bilgi_evi` · `cocuk_universitesi` ·
  `okul` · `diger`; panelde Kurumlar bölümünden `kurum_tur_ayarla` ile.
  İlk çalıştırmada ada göre doldurulur.
- **Şube atama** (13): `sube_yonet(p_sube, p_kurum, p_ogretmen, p_ad,
  p_ders_gunu, p_baslangic)`. Tam yetkili ve kurum_yonet her şubeyi,
  sube_yonet yalnızca kendi zümresinin derslerindeki şubeleri değiştirir.
  Yeni öğretmen aktif olmalı; o kurumun öğretmen üyesi ve dersin onaylı
  öğretmeni değilse kendiliğinden eklenir.
- **Kurum şubeleri** (17, ayrıntı 4.5): şube kuruma aittir; yetkili açar,
  öğrencisini ekler, sonra ders ve öğretmen atar.
- Öğretmen paneli **Kurumlarım ve şubelerim**: çalıştığı her kurum ve o
  kurumdaki kendi şubeleri (gün, oturum, takvim durumu).

### 4.5 Kurum şubeleri ve atama (17, 19, `subeler.html`, `dersplan.html`)

- **Kurum yetkilisi** (Sol menü › Kurum › **Şubeler**): kurum seç → **+ Şube
  aç** (ad, isteğe bağlı ders günü), adını/gününü değiştir, boşsa sil →
  şubeyi aç → öğrenci işleri: tek tek ekleme (ad soyad, doğum, veli tel,
  daha önce öğrendikleri, yarışmalar), liste/Excel'den yapıştırma veya
  `.xlsx/.csv` (önizlemeden seçerek), toplu öğrenci kodu, düzenleme (kod,
  PIN, ad, doğum, tel, notlar), çıkar/geri al, listeyi Excel'e indirme,
  PIN giriş kartları, sınıf kodunu değiştirme. Bu sayfa ders ve öğretmen
  **atamaz**; tabloda "Ders ve öğretmen" yalnız gösterilir. Scratch/Tinkercad
  hesap bilgileri bu sayfada yoktur (yalnız şubenin öğretmeni, Sınıflarım).
- **Öğretmen** (Sol menü › **Şube ayarları** › Şube al ya da bırak, `sinif.html?sekme=al`, 6.71):
  "Kendine şube al" bölümünde onaylı dersini ve kurumun **boş** şubesini
  seçer → `ogretmen_sube_al` (19). Koşullar: aktif + sinif_yonet, kurumun
  öğretmen üyesi, ders onaylı ve arşivde değil, şubede öğretmen yok, şubede
  başka derse ait yoklama yok. Şube öğretmene geçer, ders ve güncel oturum
  (ilk oturum) yazılır, başlangıç boşsa bugün olur. "Bir şubeyi bırak":
  yalnız yoklaması olmayan kendi şubesi boşa düşer. 19 canlı değilse bu
  bölüm görünmez, sayfa eskisi gibi çalışır.
- **Model**: bir şube = bir kurumun bir sınıfı + bir ders + bir öğretmen.
  Öğretmen alana kadar şube "atanmamış"tır (`ogretmen_id`, `ders_id` boş):
  öğretmen sayfalarında, raporda ve uyarılarda görünmez, öğrenci girişi
  yoktur (`ogr_sube_dogrula` derse bağlı). Aynı sınıfa ikinci bir
  ders/öğretmen gerekirse aynı adla ikinci bir şube açılır; 73 ile aynı adlı
  şubeler bir **sınıf** sayılır, öğrenci listesi ortaktır (6.68).
- **Kim** (Şubeler): `kurumda_sube_kurar_mi(k)` = tam yetkili, kurum_yonet,
  sube_yonet ya da (sube_kur + o kurumun yönetici üyesi).
- **Kurallar**: şube yalnız öğrencisi ve ders kaydı yoksa silinir; öğrenci
  "Çıkar": ders kaydı yoksa silinir, varsa pasife alınır (geçmiş kaybolmaz).
  17'deki `sube_ata` RPC'si duruyor ama sayfalar artık kullanmıyor.
- 70 ile öğretmen Şube ayarları'ndan şube açma ve silme
  **isteği** gönderir, zümre başkanı onaylar (6.63); onaysız açamaz, silemez.

### 4.3 Kurallar

- Kimse kendine yetki veremez; profil tablosunda kişi yalnızca kendi
  `ad_soyad`, `telefon` ve `foto` alanlarını değiştirebilir (15: sütun
  bazlı `grant update`, satır kuralı `profil_kendi_adi`). Diğer her şey RPC fonksiyonlarıyla olur.
- `yetki_ver` yalnızca tam yetkilidir; kendi `yetki_yonet` yetkisini
  kaldıramaz, kendini pasif yapamaz.
- `hesap_durumu` (uye_onayla): tam yetkili olmayan kişi yalnızca kendi
  zümresinde ya da bekleyen hesaplarda işlem yapar, yalnızca "Öğretmen"
  unvanı verebilir, öğretmen grubu dışında yetkisi olan birine dokunamaz.
- Öğretmenler başkalarının unvanını göremez (Fettah'ın zümre başkanı olduğu
  öğretmenlere görünmez): profil okuma yalnızca kendin, zumre_gor/uye_onayla,
  tum_gor ya da tam yetki ile.
- Her yetki işlemi `islem_kaydi` tablosuna yazılır (eklenen ve çıkan
  yetkiler dahil).

## 5. Veritabanı şeması (özet)

| Tablo | Amaç |
|---|---|
| `zumreler` | Bilişim vb. |
| `profiller` | auth.users ile 1-1; ad_soyad, eposta, durum, unvan, yetkiler, zumre_id, telefon, foto (15) |
| `yetkiler`, `unvanlar` | Yetki kataloğu ve unvan şablonları |
| `donemler`, `dersler`, `moduller`, `oturumlar` | Ders kataloğu (`dersler.arsiv`, `arsiv_tarihi`, `arsiv_notu` ile arşive alma — 12) |
| `ogretmen_notlari` | Oturum başına öğretmen notu (yalnızca dersi verenler okur) |
| `ogretmen_ders` | Öğretmenin ders seçimi; durum beklemede/onaylandi/reddedildi |
| `subeler` | Öğretmenin şubesi; `guncel_oturum_id` ve `baslangic` ile kendi haftası; `kurum_id` (07); `sinif_kodu` (09); çoklu şube benzersizliği `(ogretmen_id, ders_id, kurum_id, ad)` (11); `tinkercad_sinif_kodu` (12); `kontenjan`, `ders_saati` (23, boş = girilmedi) |
| `kurumlar` | Bilgi evi / kurum: `ad` (benzersiz), `aktif`; şubesiz ise `kurum_sil` ile kalıcı silinebilir (12) |
| `kurum_uyeleri` | kurum × kişi × görev (`ogretmen` / `yonetici`) |
| `kurum_istekleri` | öğretmenin seçtiği, onay bekleyen ya da reddedilen kurumlar (50) |
| `yarisma_dis_ogrenciler`, `yarisma_dis_uyeleri` | Sitede hesabı olmayan yarışma öğrencisi (72): ad soyad, okul sınıfı, isteğe bağlı doğum tarihi ve okul, ekleyen; ve takımı. Telefon, adres, kimlik sütunu yoktur. Yalnız RPC |
| `yarisma_davetleri` | Yarışma daveti (72): yarışma, takım (boş olabilir), öğrenci ya da dış öğrenci, durum bekliyor/kabul/red/geri, not, davet eden. Yalnız RPC |
| `zumre_takip_dosyalari` | Kurumun ders takip Excel'inin Drive bağlantısı (90, 6.83): zümre × kurum tekil, `url` (yalnız docs/drive.google.com), yazan, zaman. Yalnız RPC |
| `davet_gonderimleri` | Davetin veliye gönderimi (89): davet, yol (eposta/whatsapp/paylas/kopya), durum, hata, gönderen, zaman. Yalnız RPC ve `davet-eposta` işlevi |
| `satranc_bulmacalari` | Öğrencinin çözdüğü satranç bulmacası (75): kod (`catal-7`), yardımsız mı, zaman. Not değildir. Yalnız RPC |
| `canli_tahta`, `canli_cizim` | Süren dersin tahtasındaki çizim ve kura (77). Ders bitince ya da konu değişince silinir; kurada ad değil öğrenci kimliği durur. Yalnız RPC |
| `sube_istekleri` | Öğretmenin şube açma (`ekle`) ve silme (`sil`) isteği (70): kurum, ders, şube, ad, gün, not, durum bekliyor/onaylandi/reddedildi/vazgecildi, red nedeni, karar veren (öğretmene dönmez). Yalnız RPC |
| `sube_arsivi` | Arşivdeki şubeler (70): şube (tekil), eski öğretmeni, programdaki dersleri, zaman, kim. Satırı olan şube hiçbir listede görünmez, değiştirilemez, silinemez. Yalnız RPC |
| `sunumlar` | Öğretmen PDF'i: ders, (isteğe bağlı) oturum, başlık, `yol` = `<öğretmen>/<id>.pdf`, boyut, sayfa, `paylas` |
| `ogrenciler` | Veli KVKK onaylı öğrenci kaydı: kısa kod (`etiket`: Ö01), `ad_soyad`, `gorunen_ad`, `dogum_tarihi`, `veli_telefon`, `veli_eposta` (89), `onceki_bilgiler`, `yarismalar` ve 4 haneli `pin` (09–10; `anon` erişemez) |
| `ogrenci_hesaplari` | Öğrencinin kayıtlı Scratch (kullanıcı adı, şifre) ve Tinkercad (sınıf kodu, takma ad, e-posta, şifre) bilgileri; `anon` doğrudan okuyamaz, yalnızca öğrenci token RPC'leri (`ogr_profil`, `ogr_hesap_kaydet`) ve şube öğretmeni erişir (12) |
| `ogrenci_oturumlari` | Öğrenci giriş token'ları (14 gün geçerli, yalnızca SECURITY DEFINER RPC'lerle erişilir) (09) |
| `ogrenci_giris_yoklama` | Öğrenci profilini açtığında otomatik oluşan günlük giriş kaydı; öğretmen `sinif.html`'de onaylar (09) |
| `ogrenci_projeleri`, `ogrenci_proje_dosya` | Öğrencinin yüklediği `.sb3` / `.stl` / Tinkercad portfolyo projeleri (≤4 MB), otomatik `.sb3` özeti, öğretmen puanı/notu/rozeti (09) |
| `sube_sertifika` | Şubenin belge ayarı (101, 102): tema, söz, öğrencide görünme, ders belgesinin günü, katılım sınırı, 4 oturumluk belgede en az kaç oturum. Belgenin kendisi saklanmaz. Yalnız RPC |
| `yoklamalar`, `yoklama_kayit` | Ders kaydı ve katılım (1-3); `islendi`: o gün oturum işlendi. 24 ile tekillik şube + tarih + oturum: aynı gün ya da hafta iki oturum ayrı kayıt olur (öncesinde şube + tarih) |
| `kazanimlar` | Öğrenci × oturum seviyesi (1-3); 24 ile `otomatik`: derse gelmediği için kendiliğinden konan "henüz değil" (öğretmenin her yazımı false yapar) |
| `konu_anlama` | Konu kontrolü (25): öğrenci × oturum × `parca` (0-9) için son durum `anladi` / `anlamadi` / `ogrendi` / `ogrenemedi`, `baslik` (alt konu adı, en çok 80), `tur` (kaç kez anlamadım/öğrenemedim), `yanlis` (kontrol sorusunda yanlış sayısı), `ilk`, `son`. Öğretmenin `kazanimlar` değerlendirmesinden ayrıdır. Doğrudan erişim yok, yalnız RPC |
| `arkadas_mesajlar` | Öğrenciler arası mesaj (24): şube, gönderen, alıcı (aynı şubenin aktif öğrencileri), metin (1–1000, dosya yok), okundu, `kaldirildi`/`kaldiran` (öğretmen gizlediyse). Doğrudan erişim yok, yalnız RPC |
| `geri_bildirim` | Öneri/istek; durum yeni/inceleniyor/yapildi; yanıt |
| `islem_kaydi` | Yönetim işlemleri günlüğü |
| `sistem` | Anahtar/değer (ör. `katalog_surumu`); herkes okur, yalnız RPC yazar |
| `takvim_olaylari` | Akademik takvim olayı (13): tarih aralığı (20 ile en çok 370 gün), tür (20 ile `takvim_turleri.kod`, yabancı anahtar), `ders_yok`, 20 ile `ders_var` (telafi: o gün ek ders, tek gün, ders_yok ile birlikte olmaz) ve `yerine_gun` (telafi yalnız o ders günündeki şubelere; boşsa kapsamdaki bütün şubeler), `donem_id` (20 ile tetikleyici başlangıcı kapsayan yıla bağlar), kapsam: genel (kurum ve şube boş), `kurum_id` ya da `sube_id` |
| `takvim_turleri` | Olay türleri (20): `kod`, `ad`, `renk` (#rrggbb), `ders_yok` (yeni olayda hazır seçim), `sira`, `yerlesik` (8 yerleşik tür silinmez: resmi_tatil, ara_tatil, yariyil, hava, zorunlu, etkinlik, telafi, diger). Giriş yapan herkes okur, yazma yalnız RPC |
| `mufredatlar`, `mufredat_haftalari` | Kurum müfredatı (26): kurum × ders tekil; haftalar `sira` (1..200, tekil, ertelenmiş denetim), `oturum_id` (boşsa ek hafta), `baslik` (1–160), `aciklama`, `kazanim`, `arac`, `aktif`. 30 ile `mufredatlar.ogretmen_id` (boş = kurum müfredatı, kurum × ders tekil; dolu = öğretmenin kendi müfredatı, kurum × ders × öğretmen tekil; iki kısmi tekil dizin) ve `mufredat_haftalari.kopya_kaynagi` (kopyalanan ek haftanın ilk haftası; hafta anahtarı). Doğrudan erişim yok, yalnız RPC |
| `gizli_dosyalar`, `dosya_cop`, `dosya_ayar` | Şifrelenip Drive'a taşınan öğrenci dosyalarının yeri (80): `tur` (proje, mesaj, ses) × `kayit` tekil, `drive_id`, `imza`; kaydı silinmiş ya da yenilenmiş dosyaların Drive'dan silinme sırası; kuryenin parola özeti ve taşıma anahtarı (`acik`). Yalnız RPC |
| `veli_metinleri`, `veli_kodlari`, `veli_oturumlari`, `veli_izinleri` | Veli formu (81): sürümlü metin (yayınlanan değişmez), kodun ve oturumun yalnız özeti, her kayıt yeni satır olan izinler (metin sürümü, ad, yakınlık, zaman). Dördü de tarayıcıya kapalı, yalnız işlevlerle |
| `dosyalar` | Kuryeyle yüklenen dosyanın Drive'daki yeri (79): `kova`, `yol` (öbür tablolardaki yolla aynı), `drive_id`, `imza` (kuryenin), `ad`, `tur`, `boyut`, `yukleyen`. Yalnız RPC |
| `mufredat_kaynaklari` | Konu kaynağı (30): ders, konu (`oturum_id` ya da ek hafta için `hafta_anahtar`, ikisinden biri), `ekleyen`, `herkes`, `tur` (video/resim/site/uygulama/youtube), `baslik`, `url` (http/https) ya da `dosya_yolu` (`mufredat` kovasında `<ekleyen>/<uuid>.<uzantı>`), `dosya_tur`, `boyut`. Yalnız RPC |
| `konu_islendi` | İşledim tiki (30): şube × konu (`oturum_id` ya da `hafta_anahtar`), `isaretleyen`, `zaman`; yoklama ve kazanımdan ayrı. Yalnız RPC |
| `ornek_dosyalar`, `ornek_konu`, `ornek_izinleri` | Örnek Scratch dosyaları ve indirme izinleri (36): dosya adı + içerik + sha256; konu kodu × dosya; öğrenci × oturum tekil, durum bekliyor/izinli/reddedildi, istek ve yanıt zamanı, `yanitlayan`, `indirme` sayısı. Doğrudan erişim yok, yalnız RPC |
| `proje_silme_istekleri` | Ortak projeyi silme izni (45): proje (tekil), isteyen öğrenci, durum bekliyor/onayli/reddedildi. Yalnız RPC'lerle okunur ve yazılır; ortaklık biterse satır silinir |
| `sohbet_ayar`, `sohbet_yasaklari` | Şubenin arkadaş sohbeti izinleri; öğrencinin sohbet yasağı (47). Yalnız RPC'lerle |
| `sohbet_gruplari`, `sohbet_grup_uyeleri`, `grup_mesajlari` | Öğrencinin kurduğu sohbet grubu, üyelik ve davet durumu, grup mesajları (63). Yalnız RPC'lerle |
| `arkadas_ses`, `sesli_aramalar` | Arkadaşa giden ses kaydı (30 gün); arama kaydı (ses tutulmaz) (47). Yalnız RPC'lerle |
| `ogrenci_foto` | Öğrencinin profil fotoğrafı (46): 256x256 data URL, en çok 200 KB. Yalnız RPC'lerle; öğrencinin kendisi ve şubenin öğretmeni görür |
| `proje_ortaklari` | Arkadaşla yapılan proje (37): proje (tekil) × seçilen arkadaş, `sube_id`, durum bekliyor/onayli/reddedildi, istek ve yanıt zamanı, `yanitlayan`. Personel yalnız okur (onaylıyı şubeyi gören, bekleyeni ve reddi şubenin öğretmeni); yazma yalnız RPC |
| `oyun_setleri`, `oyun_atamalari`, `oyun_sonuclari` | Oyun atölyesi (38): öğretmenin içeriği (`tur` cift/soru/grup/sira, `icerik` JSON, `surum` içerik değişince artar, `aktif` false = silindi); içerik × şube (tekil; açık oyunlar, son gün, aktif); öğrencinin her oynayışı (oyun, ilk denemede doğru, toplam, süre, yanlış maddelerin sırası, hafızada hamle). Doğrudan erişim yok, yalnız RPC |
| `paneller` | Panel sekmeleri (13): kod, ad, açıklama, hangi yetkilerle açıldığı, aktif, yerleşik |
| `yedek_ogrenciler` | Şubenin bekleme listesi (23): ad soyad, doğum, veli tel, not, durum bekliyor/alindi/vazgecti, alınınca `ogrenci_id`. Yalnız RPC |
| `sinavlar`, `sinav_puanlari` | Şube sınavı (23): ad, tarih, en yüksek puan, isteğe bağlı konu (oturum), aktif; öğrenci × sınav puanı ya da `girmedi`. Yalnız RPC |
| `altbilgi` | Altbilgi ayarı (32), tek satır (`id = 1`): `goster`, `logo` (kovadaki dosya adı), `logo_ad`, `logo_boy` (kucuk/orta/buyuk), `logo_url`, `metin` (≤600), `baglantilar` (en çok 6 `{ad, url}`), `guncelleyen` (dışarı verilmez), `guncellendi`. Satır yoksa hazır altbilgi. Herkes okur, yazma yalnız RPC |
| `sistem_modulleri` | Modüller (13): ad, panel, gereken yetki, aktif, isteğe bağlı `https://` bağlantı, yerleşik. Kapalı modül sayfalarda gizlenir; `ogrenci_hesap` kapalıysa `ogrenci_hesaplari` yazımı tetikleyiciyle durur |

### 5.1 Yardımcı fonksiyonlar (security definer)

`yetkim(k)`, `aktif_mi()`, `tam_yetkili()`, `benim_zumrem()`,
`zumrede_yetkim(k, z)`, `zumreyi_gorur_mu(z)`, `dersi_veriyor_mu(d)`,
`subede_yetkim(k, s)`, `subeyi_gorur_mu(s)`, `ust_yetkili_mi(hedef)`.
07: `kurumda_mi(k, gorev)`, `kurumu_gorur_mu(k)`; `subeyi_gorur_mu`
kurum yöneticisini de kapsar.
08: `sunumu_gorur_mu(ogretmen, ders, paylas)`, `sunum_dosyasini_gorur_mu(yol)`.
09: `sinif_kodu_uret()`, `ogr_token_bul(p_token)`.

### 5.2 RPC

`hesap_durumu`, `yetki_ver`, `unvan_kaydet`, `ders_secimi_karar`,
`geri_bildirim_yanitla`, `ilk_yoneticiyi_ata` (yalnızca SQL Editor'den).

06 ile gelenler:

- `ders_bitti(p_sube, p_tarih, p_oturum, p_kayit, p_kazanim, p_islendi)`:
  **security invoker** (çağıranın kendi kurallarıyla çalışır). Tek işlemde
  yoklamayı (işlendi işaretiyle), yoklama satırlarını ve kazanımları yazar
  (seviye 0 = işareti kaldır). `p_islendi` ise şubeyi o oturumdan sonraki
  oturuma geçirir; şube zaten ilerideyse geri almaz. Bir parça yasaksa
  hiçbiri kaydedilmez. Dönüş: `{yoklama_id, ilerledi, sonraki_no}`.
- `katalog_esitle(p, p_surum)`: security definer, `katalog_duzenle` ya da tam
  yetki. `katalog.json` biçimindeki dersleri/modülleri/oturumları ekler,
  günceller (silmez), `sistem.katalog_surumu` yazar, işlem kaydına ekler.

07 ile gelenler:

- `kurum_kaydet(p_id, p_ad, p_aktif)`: kurum_yonet ya da tam. `p_id` boşsa
  yeni kurum; döner: kurum kimliği. İşlem kaydına yazar.
- `kurum_uyelik(p_kurum, p_kisi, p_gorev, p_ekle)`: kuruma ekler/çıkarır
  (yetki kuralı 4.4'te).
- `kisi_adlari(p_ids)`: yalnızca ad soyad döner; kişinin kendisi, görebildiği
  şubelerin öğretmenleri ve görebildiği kurumların üyeleri için.

08 ile gelen: `sunum_alani()` → `{bayt, adet, sinir}` (gelistirici ya da tam).

09 ile gelenler (KVKK korumalı öğrenci portfolyosu ve öğretmen değerlendirme):

- Öğrenci RPC'leri (`anon, authenticated`): `ogr_kurumlar()`,
  `ogr_sube_dogrula(p_sinif_kodu, p_kurum_id)` (sınıf kodu olmadan liste dönmez, PIN dönmez),
  `ogr_giris(p_ogrenci_id, p_pin)` (token üretir + günlük giriş kaydı ekler; 14 ile
  `ogr_giris(p_ogrenci_id, p_pin, p_kurum_id)` olur ve kurum şubenin kurumu değilse reddeder),
  `ogr_cikis(p_token)`, `ogr_sure_durum(p_token)`, `ogr_sure_uzat(p_token, p_dk)` (35, 6.19), `ogr_profil(p_token)` (katılım %, konu hakimiyeti %, projeler),
  `ogr_proje_kaydet(...)`, `ogr_proje_indir(p_token, p_proje_id)`, `ogr_proje_sil(p_token, p_proje_id)`.
- Öğretmen RPC'leri (`authenticated`): `sube_sinif_kodu_guncelle(p_sube_id, p_yeni_kod)`,
  `ogretmen_proje_degerlendir(p_proje_id, p_seviye, p_not, p_rozet)` (projeye not/rozet verir ve ilgili oturum kazanımını otomatik eşitler).

10 ile gelenler (`supabase/10_ogrenci_bilgi.sql` — veli KVKK onaylı tam öğrenci kartı):

- `ogrenciler` sütunları: `ad_soyad`, `dogum_tarihi`, `veli_telefon`, `onceki_bilgiler`, `yarismalar`.
- `ogr_sube_dogrula`: sınıf kodunu giren öğrenciye seçici listede `ad_soyad` gösterir; `veli_telefon`, `dogum_tarihi`, `onceki_bilgiler`, `yarismalar` ve `pin` alanlarını `anon` istemciye **asla** dönmez.
- `ogr_profil`: PIN ile oturum açan öğrencinin kendi profilinde `ad_soyad`, hesaplanan `yas`, `onceki_bilgiler` ve `yarismalar` alanlarını döner; `veli_telefon` yalnızca girişli öğretmenlerin `sinif.html` ve `rapor.html` ekranlarında görünür.

14 ile gelenler (canlıda; ayrıntı 6.7):

- `ogr_sube_dogrula`: aktif kurum varken kurum seçilmeden liste dönmez.
- `ogr_giris(p_ogrenci_id, p_pin, p_kurum_id)`: eski iki parametreli sürüm silinip yerine konur.
- Öğrenci (`anon, authenticated`, token ile): `ogr_mesajlar(p_token)`,
  `ogr_mesaj_okunmamis(p_token)`, `ogr_mesaj_gonder(p_token, p_metin, p_dosya_b64, p_dosya_ad)`,
  `ogr_mesaj_dosya(p_token, p_mesaj_id)`.
- Öğretmen (`authenticated`, yalnız şubenin kendi öğretmeni): `ogt_mesaj_ozet()`,
  `ogt_mesajlar(p_ogrenci_id)`, `ogt_mesaj_gonder(p_ogrenci_id, p_metin, p_dosya_b64, p_dosya_ad)`,
  `ogt_mesaj_dosya(p_mesaj_id)`.

18 ile gelenler (öğretmenin öğrenci görünümü, 6.13; `authenticated`, yalnız
`mesaj_ogretmeni_mi` geçen, yani şubenin kendi öğretmeni):
- `ogt_ogrenci_profil(p_ogrenci_id)`: `ogr_profil` ile aynı yapı + `gorunum: true`;
  yoklama satırı **eklemez**, `bugun_giris` yalnız okunur; `ogrenci_gorunumu`
  işlem kaydı yazar.
- `ogt_ogrenci_mesajlar(p_ogrenci_id)`: öğrencinin mesaj kutusu, okundu
  işaretlemez (`okunmamis` sayısını da döner).
- `ogt_ogrenci_proje_indir(p_ogrenci_id, p_proje_id)`: portfolyodaki proje dosyası.

13 ile gelenler:

- `kurum_tur_ayarla(p_id, p_tur)`, `sube_yonet(...)` (4.4).

17 ile gelenler (4.5):

- `kurum_sube_verisi(p_kurum)`: yetkili olunan kurumlar; kurum verilirse
  şubeleri (ders, öğretmen, gün, öğrenci ve yoklama sayısı) ve atanabilir
  öğretmenler.
- `kurum_sube_kaydet(p_id, p_kurum, p_ad, p_ders_gunu)`: boş `p_id` yeni
  atanmamış şube açar, doluysa ad/gün değiştirir.
- `sube_ata(p_sube, p_ogretmen, p_ders, p_baslangic, p_ders_gunu)`.
- `kurum_sube_sil(p_sube)`: yalnız boş şube.

71 ile gelenler (6.65): öğretmen `ders_zilim()`, `ders_zili_kaydet(p_acik, p_ogrenci, p_soyle, p_giris, p_cikis, p_seviye)`, `ders_zili_ders(p_ders, p_acik, p_aralar)`;
öğrenci (`anon`, jetonla) `ogr_zil(p_token)`: jeton geçersizse `null`, zil kapalıysa boş liste.
76 ile gelenler (6.70): öğretmen `ders_sonu_ayarim()`, `ders_sonu_kaydet(p_acik)`; `ogr_nabiz` yanıtına `kalan_sn`, `ders_sn`, oturum kapandıysa `ders` (nedeni dersin bitişi mi); `ogr_sure_durum` yanıtına `ders_sn`.

75 ile gelenler (6.44.1): öğrenci `ogr_satranc_bulmaca(p_token, p_cozulen)` yazar ve okur; personel `ogt_satranc_bulmaca()` gördüğü şubeleri okur.
77 ile gelenler (6.47): dersin öğretmeni `ogt_canli_cizim(p_ders, p_slayt, p_ekran, p_sira, p_yeni)` ve `ogt_canli_kura(p_ders, p_kura)` yazar; öğrenci `ogr_canli_tahta(p_token, p_bilinen)` okur.

72 ile gelenler (6.66): öğretmen `ogt_yarisma_ek()`, `ogt_yarisma_takim_kur(p_yarisma, p_adlar, p_kopya)`, `ogt_yarisma_dis_yaz(p_id, p_ad, p_sinif, p_dogum, p_okul)`,
`ogt_yarisma_dis_sil(p_id)`, `ogt_yarisma_dis_takim(p_takim, p_dis, p_ekle)`, `ogt_yarisma_davet(p_yarisma, p_takim, p_ogrenciler, p_dis, p_not)`, `ogt_yarisma_davet_degis(p_id, p_durum)`,
`ogt_yarisma_davet_sayi()`, `ogt_yarisma_davet_gordum()`; öğrenci (`anon`, jetonla) `ogr_yarisma_davet_yanit(p_token, p_id, p_kabul, p_aile)`.

70 ile gelenler (6.63):

- Öğretmen: `sube_isteklerim()`, `sube_ekle_iste(p_kurum, p_ders, p_ad, p_ders_gunu, p_aciklama)`, `sube_sil_iste(p_sube, p_aciklama)`
  (döner: `durum` bekliyor ya da onaylandi), `sube_istek_vazgec(p_istek)`.
- Zümre başkanı: `sube_istek_sayi()` (yetkisi olmayana 0), `sube_istekleri_bekleyen()`, `sube_istek_karar(p_istek, p_onay, p_neden)`,
  `sube_arsiv_listesi(p_kurum)`, `sube_geri_al(p_sube)`.

25 ile gelenler (6.17, canlıda):

- Öğrenci (`anon, authenticated`, jetonla): `ogr_anlama(p_token, p_kod)` (bir konudaki kendi durumları),
  `ogr_anlama_kaydet(p_token, p_kod, p_parca, p_durum, p_baslik, p_yanlis)` (upsert; anlamadım/öğrenemedim `tur`u
  bir artırır, `p_yanlis` eklenir, 0–50 ile sınırlı), `ogr_anlamalarim(p_token)` (bütün konular). Modül kapalıysa
  okuma `kapali:true` ve boş, yazma `kaydedildi:false` döner.
- Personel (`authenticated`): `ogt_anlama_sube(p_sube)` (şubenin aktif öğrencileri ve kayıtları; `subeyi_gorur_mu`:
  şubenin öğretmeni, zümre başkanı, kurum yöneticisi, koordinatör), `ogt_ogrenci_anlama(p_ogrenci)`
  (`ogrenciyi_gorur_mu`; öğrenci görünümü). Salt okunur; kimse öğrencinin yerine yazamaz.

23 ile gelenler (6.15, canlıda):

- Okuma (şubeyi gören: `subeyi_gorur_mu`): `takip_ozet(p_kurum)` (yalnız `denetci_mi`; kurumun
  bütün şubeleri + `takip_sube_sayilari` özeti), `takip_sube(p_sube)` (konular: kazanım =
  `oturumlar.icerik->>'aim'`, işlendiği günler, gelen sayısı, gelmeyenler, kazanım ortalaması;
  öğrenciler: katılım, devamsız olduğu konular, ödev teslim/tamam, sınav puanları; ödevler;
  sınavlar; yedekler; yedek telefonu ve doğumu yalnız `yedek_yazar`a), `ogt_sinavlar(p_sube)`,
  `ogt_sinav_puanlar(p_sinav)`.
- Yazma: `takip_sube_ayar(p_sube, p_kontenjan, p_ders_saati)` yalnız `subeyi_kurar_mi`, işlem
  kaydına düşer; `takip_yedek_kaydet`, `takip_yedek_durum` (bekliyor ↔ vazgecti),
  `takip_yedek_al` (şubede yeni öğrenci: sıradaki `Ö` kodu, PIN sütun varsayılanı; işlem kaydı)
  `yedek_yazar_mi` = şube yetkilisi ya da şubenin öğretmeni; `ogt_sinav_kaydet`,
  `ogt_sinav_kaldir` (silinmez), `ogt_sinav_puan_kaydet(p_sinav, [{ogrenci, puan, girmedi}])`
  yalnız şubenin öğretmeni (`sube_sahibi_mi`), puan 0…en yüksek.
- Yardımcılar (dışarı kapalı): `yedek_yazar_mi`, `sinav_ort` (yüzde), `takip_sube_sayilari`.

19 ile gelenler (4.5, canlıda):

- `ogretmen_sube_secenekleri()`: öğretmen üyesi olunan aktif kurumlar ve
  boş şubeleri (id, ad, ders günü, öğrenci sayısı).
- `ogretmen_sube_al(p_sube, p_ders)`, `ogretmen_sube_birak(p_sube)`.
- `sube_sinif_kodu_guncelle(p_sube_id, p_yeni_kod)`: şubenin öğretmeni ya da
  o kurumun şube yetkilisi (`subeyi_kurar_mi`).
- `takvim_durumu(p_subeler uuid[], p_tarih date)`: **security invoker**;
  şube kimliğine göre JSON döner (5.5).
- `takvim_yazabilir(kurum, sube)`: RLS yardımcısı.
- `panel_kaydet`, `panel_sil` (yerleşik silinmez), `modul_kaydet`,
  `modul_sil`, `yetki_tanimla(p_kod, p_ad, p_aciklama, p_grup)`, `yetki_sil`
  (kişilerden, unvanlardan, panellerden de çıkarır): tam yetkili ya da
  modul_yonet. `modul_acik(kod)` anon dahil herkese.
- `yetki_dagit(p_kisi, p_yetkiler, p_unvan)`: tam ya da yetki_dagit. Kendine
  uygulanamaz. Tam yetkili değilse: hedef tam yetkili olamaz, kendi
  zümresinde ya da beklemede olmalı, değişen her yetki kendi yetkilerinde
  olmalı ve `yetki_yonet`, `yetki_dagit`, `modul_yonet` değişemez; içinde
  yetki_yonet olan unvanı veremez. İşlem kaydına eklenen/çıkan yazılır.

12 ile gelen sıkılaştırma: `ogretmen_kurum_ve_ders_ata` tam yetkili
olmayana kendini, üst yetkiliyi ve başka zümreyi yasaklar; öğrenci hesap
bilgilerini (şifre dahil) yalnızca şubenin kendi öğretmeni okur.

### 5.3 RLS özeti

- Katalog: herkes okur, yazma `katalog_duzenle` ya da tam yetki.
- Şube ve altı: sahibi kendi yetkisiyle yazar (sinif_yonet, yoklama_al,
  kazanim_gir); okuma sahibine, zümresinde `zumre_gor`a ve `tum_gor`a açık.
- Şube açma ve silme (70): `subeler` tablosuna kimse doğrudan satır ekleyemez, silemez (ekleme ve silme izni ile
  `sube_ekle`, `sube_sil` kuralları kalktı); yalnız RPC. Arşivdeki şube `sube_oku` ve `sube_kurum_oku`'dan düşer,
  `subeyi_gorur_mu` ve `subeyi_kurar_mi` onun için hayır der. 05 ya da 07 yeniden çalışırsa ardından 70 çalışır.
- Kurum: aktif herkes kurum adlarını okur. Üyelik: kendi satırı,
  kurumu gören, kurum_yonet, uye_onayla. Şube eklerken/düzenlerken öğretmen
  o kurumun öğretmen üyesi olmalı.
- Sunum: okuma sahibine, dersin zümresini gören zumre_gor/tum_gor/tam'a,
  `paylas` açıksa o dersi onaylı veren öğretmenlere. Ekleme yalnız kendi
  adına, sinif_yonet ile, verdiği (ya da şubesi olan) derse; oturum o
  dersin olmalı. Dosya, sahip ve ders sonradan değişmez (tetikleyici).
  Silme sahibine.
- Storage "sunumlar": yükleme yalnız kendi klasörüne (`<uid>/<uuid>.pdf`),
  okuma kendi klasörü ya da görebildiği sunumun dosyası, silme kendi
  klasörü. Kova gizli, yalnız `application/pdf`, 50 MB.
- Öğrenci portfolyo, tam öğrenci kartı & giriş yoklaması (09–10): `anon`
  doğrudan hiçbir tabloyu okuyamaz/yazamaz; tüm öğrenci erişimi
  `SECURITY DEFINER` RPC'lerle sınıf kodu + PIN + token doğrulamasıyla
  yapılır. `veli_telefon` ve `dogum_tarihi` yalnızca `authenticated`
  öğretmen/yönetici RLS'i (`subeyi_gorur_mu` / `subede_yetkim`) ile okunur.
- Öneri: gönderen kendininkini görür; `oneri_yonet` hepsini görür.
- İşlem kaydı: `kayit_gor`.
- Ders: `INSERT ... RETURNING` SELECT kuralını da denetler; SELECT kuralları
  satırın kendi sütunlarına bakmalı.
- Takvim (13): aktif herkes genel olayları ve görebildiği şubenin olaylarını
  okur. Yazma `takvim_yazabilir`: genel olay takvim_yonet/tam; kurum olayı
  ayrıca o kurumun yöneticisi (kurum_gor + yönetici üyeliği); şube olayı o
  şubenin öğretmeni (sinif_yonet).
- Paneller ve modüller (13): herkes (anon dahil) okur; yazma yalnız RPC.
- Takvim yönetimi (20): `takvim_yoneticisi()` = aktif ve (tam yetkili ya da
  takvim_yonet). Eğitim yılı ve olay türü yalnız RPC ile yazılır
  (`takvim_donem_kaydet`, `takvim_donem_sil`, `takvim_tur_kaydet`,
  `takvim_tur_sil`; hepsi işlem kaydına düşer). `takvim_turleri` giriş yapan
  herkese okunur, anon okuyamaz.
- Konu kontrolü (25): `konu_anlama` RLS açık, hiçbir role doğrudan izin yok; yazma yalnız öğrencinin jetonuyla
  `ogr_anlama_kaydet`, okuma öğrencinin kendisi ve şubeyi gören personel.
- Altbilgi (32): okuma herkese (`guncelleyen` sütunu hariç); yazma yalnız `altbilgi_kaydet` / `altbilgi_sifirla`, ikisi de
  `gelistirici` yetkisi ister (tam yetki tek başına yetmez). Kova `altbilgi`: herkes görür, yükleme/silme yalnız `gelistirici`.
- Takip (23): `yedek_ogrenciler`, `sinavlar`, `sinav_puanlari` RLS açık, hiçbir role doğrudan izin
  yok; her erişim 23'teki RPC'lerle. Görme `subeyi_gorur_mu`, yazma yukarıdaki kurallar.
- Kurum şubeleri (17): `sube_kurum_oku` (kurumda şube kurabilen kurumun
  bütün şubelerini okur); `ogr_kurum_oku` / `ogr_kurum_yaz` (o şubelerin
  öğrencilerini okur, ekler, günceller, siler). Şube ekleme/atama yalnız RPC.

### 5.4 SQL çalıştırma sırası

Yeni kurulum: `01` → `02` → `04` → `05` → `06` → `07` → `08` → `09` → `10` → `11` → `12` → `13` → `14` → `15` → `16` → `17` → `18` → `19` → `20` → `21` → `22` → `23` → `24` → `25` → `26` → `27` → `28` → `29` → `30` → `32` → `33` → `34` → `35` → `36` → `37` → `38` → `39` → `40` → `41` → `42` → `43` → `44` → `45` → `46` → `47` → `48` → `49` → `50` → … → `63` → `65` → `66` → `67` → `68` → `69` → `70` → `71` → `72` → `73` → `74` → `75` → `76` → `77` → `78` → `79` → `80` → `81` → `82` → `83` → `84` → `86` → `87` → `88` → `89` → `90` → `91` → `92` → `93` → `94` → `95` → `96` → `97` → `98` → `99` → `100` → `101` → `102` → `107` → `108` (64 ayrıldı; 31 başka işe ayrıldı; 33, 30'dan sonra çalışır). Sunucu işlevi `mufredat-dosya` 33'ten sonra yayınlanır; `davet-eposta` 89'dan sonra, `RESEND_API_KEY` ve `DAVET_GONDEREN` gizli değerleriyle.

86 **canlıda** (2026-12-28, zümre takibi). Yeni tablo `zumre_defter` ve işlevleri; `toplantilar.kime` kuralına `zumre` eklenir, başka tablo ve satıra dokunmaz.

77 yazıldı (2026-12-27, canlı derste kalem ve kura) ve Fettah'ın onayıyla ("Canlıya al") **canlıya uygulandı** (migration 77_canli_kalem_kura). Canlı kontrol: altı işlevin gövdesi yereldekiyle aynı (md5); anon yalnız `ogr_canli_tahta`'yı çağırabilir, tablolar kapalı ve RLS açık; satır sayıları değişmedi; geri alınan denemede öğretmen çizdi ve kura çekti, öğrenci ikisini gördü, çıkan ad aynıydı, başka şubenin öğrencisi havuza girmedi, ders bitince kayıt kalmadı. Eski sayfa 77 ile de çalışır.

76 yazıldı (2026-12-27, ders bitince oturum kapanması) ve Fettah'ın onayıyla ("Canlıya al") **canlıya uygulandı** (migration 76_ders_sonu_oturum). Canlı kontrol: sekiz işlevin gövdesi yereldekiyle aynı (md5); anon yalnız `ogr_nabiz` ve `ogr_sure_durum`'u çağırabilir; satır sayıları değişmedi; geri alınan denemede oturum ders bitişine çekildi, başka şubenin öğrencisi 50 dakika kaldı, kapanan oturumun nedeni "ders" döndü.

73 yazıldı (2026-12-27, bir sınıfın birden çok dersi) ve Fettah'ın onayıyla ("Canlıya al") **canlıya uygulandı** (2026-12-27 09:30 UTC civarı, migration 73_sinif_dersleri). Canlı kontrol: 13 şube, 181 öğrenci, 17 yoklama ve öğrenci özeti uygulamadan önceki ile aynı; beş işlevin gövdesi yereldekiyle aynı (yorum satırları hariç md5); `sinif_kardesleri` dışarı kapalı, `sinif_dersleri` yalnız girişliye açık; geri alınan gerçek denemede 5A'ya açılan yeni şubeye 16 öğrenci geldi, eklenen öğrenci kardeşe yayıldı, aynı ders reddedildi, iz kalmadı.
32 yazıldı (2026-12-22, altbilgi ve logo) ve Fettah'ın onayıyla ("Uygula", "Tekrar dene") **canlıya uygulandı** (2026-12-23 13:56 UTC civarı, migration 32_altbilgi). Canlı kontrol: işlevlerin gövdesi yereldekiyle aynı (md5); anon tabloyu okur, `guncelleyen` sütununu okuyamaz, `altbilgi_kaydet`'i çağıramaz; kimse tabloya doğrudan yazamaz; kova herkese açık, 1 MB; 10 şube, 132 öğrenci aynen; ziyaretçi ana sayfasında yeni karşılama yazısı tarayıcıda görüldü. Panelden kaydetme ve logo yükleme canlıda henüz denenmedi. Yerel Postgres 16'da 01–30 sırayla, 32 iki kez çalıştı; deneme (47 kontrol, geri alınan işlemde): geliştirici logo yükler, kaydeder, gizler, sıfırlar, logosunu siler; öğretmen, zümre başkanı (tanitim_yonet, modul_yonet) ve pasif geliştirici kaydedemez, sıfırlayamaz, yükleyemez, silemez; anon yalnız okur; tabloya kimse doğrudan yazamaz, `guncelleyen` okunamaz; javascript:, http:, `//`, tırnaklı ve kullanıcı@ adresler, 7. bağlantı, adsız bağlantı, 600 harften uzun yazı, kovada olmayan ya da yol içeren logo, svg reddedilir.

35 yazıldı (2026-12-23, öğrenci süreyi uyarıdan uzatır) ve Fettah'ın onayıyla ("Uygula") **canlıya uygulandı** (2026-12-23 14:21 UTC civarı, migration 35_ogrenci_sure_uzat). Canlı kontrol: üç işlevin gövdesi yereldekiyle aynı (md5); anon yalnız `ogr_sure_durum` ve `ogr_sure_uzat`'ı çağırabilir; geri alınan denemede anon rolüyle 46. dakikadaki geçici oturum 40, sonra 30 dakika uzadı, 120 dakikada durdu, uydurma jeton reddedildi; 10 şube, 132 öğrenci, 10 yoklama aynen, deneme oturumu kalmadı. 27'den sonra çalışır, başka dosyaya bağlı değil. Yerel Postgres 16'da (yalnız iki tablo ve `ogr_token_bul` ile kurulan küçük şemada) iki kez çalıştı; anon rolüyle deneme: 46. dakikada 10/20/40 sunulur, 40 uzatınca 10/20/30, 120 dakikada seçenek kalmaz; listede olmayan süre (999, -10, 0, boş, 15), süresi bitmiş, pasif öğrencinin, uydurma ve boş jetonu reddedilir; anon `ogr_sure_ayar`'ı ve tabloyu doğrudan kullanamaz.

33 yazıldı (2026-12-22, öğretmenin konu kaynakları öğrencinin konu sayfasında) ve Fettah'ın onayıyla ("Kaynakları canlıya al") **canlıya uygulandı** (2026-12-22 06:20 UTC civarı, migration 33_ogrenci_konu_kaynaklari); sunucu işlevi `mufredat-dosya` aynı anda yayınlandı (sürüm 1, `verify_jwt` kapalı). Canlı kontrol: 6 işlevin gövdesi yereldekiyle aynı (md5); anon yalnız `ogr_konu_kaynaklari`'yı, authenticated ayrıca `ogt_*` ikisini, yalnız service_role `ogr_kaynak_dosya`'yı çağırabiliyor; iç işlevler kimseye açık değil. Canlı denemede (geçici iki jeton ve iki kaynak, sonra yalnız bunlar silindi) Dijital Dünya'da bir öğretmenin şubesindeki öğrenci 2 kaynağı gördü (dosya yolu gelmedi), başka öğretmenin şubesindeki öğrenci 0, başka konuda 0; jetonsuz istek, anonun dosya yolu, tablo ve personel işlevi reddedildi; sunucu rolü kendi şubesinin öğrencisi için yolu aldı, başka şubenin öğrencisi ve dosyasız kaynak için alamadı; öğretmen kendi öğrencisinin görünümünde 2 kaynak ve dosyayı aldı, başka öğretmenin öğrencisini göremedi, `ogr_kaynak_dosya`'yı çağıramadı. Sunucu işlevi GET isteğine "Yalnız POST" döndü (çalışıyor). Bu ortamdan Supabase'e doğrudan HTTP isteği atılamadığı için sunucu işlevinin POST ile imzalı bağlantı üretmesi canlıda denenmedi; ilk gerçek resim/video yüklendiğinde öğrenci sayfasında bakılmalı. Sonra 10 şube, 132 öğrenci, 10 yoklama, 0 kaynak, 0 dosya aynen. Yerel Postgres 16'da 01–30 üstüne 33 iki kez çalıştı, 30'un 77 kontrollük denemesi 33'ten sonra da geçti. Deneme (28 kontrol, geri alınan işlemde): S1 öğrencisi kendi öğretmeninin 3 kaynağını görür, S2 öğrencisi yalnız kendi öğretmeninin kaynağını görür (S1 öğretmeninin "herkes" işaretli kaynağı dahil gelmez); dosya yolu öğrenciye gitmez; başka dersin konusu, kaynağı olmayan konu boş; süresi biten, uydurma ve boş jeton, pasif öğrencinin jetonu reddedilir; anon ve girişli öğretmen `ogr_kaynak_dosya`'yı çağıramaz, anon personel ve iç işlevleri çağıramaz; sunucu rolü kendi şubesinin öğrencisi için yolu alır, başka şubenin öğrencisi, dosyasız kaynak ve ek hafta kaynağı için alamaz; öğretmen kendi öğrencisinin görünümünde aynı listeyi ve dosyayı alır, başka şubenin öğrencisininkini alamaz, ilgisiz öğretmen göremez; modül kapalıyken liste boş ve dosya verilmez; silinen kaynak öğrenciden de kalkar. Sayfa (jsdom, 16 kontrol): girişsiz ziyaretçide istek yok, kutu gizli; jetonla liste, bağlantı yeni sekmede, başlık kaçışlı, http(s) olmayan bağlantı çizilmez; dosya sunucu işlevinden imzalı bağlantıyla resim/video olur, reddedilirse kısa not; jeton bitince ve liste boşken kutu gizli; öğrenci görünümünde personel oturumu bilinince personel RPC'si, dosya isteğinde jeton yok.
30 yazıldı (2026-12-21, öğretmen müfredatı, kaynaklar, öğretmen soruları, işledim tiki) ve Fettah'ın onayıyla ("Uygula") **canlıya uygulandı** (2026-12-22 06:10 UTC civarı, migration 30_ogretmen_mufredati). Canlı kontrol: uygulamadan önce değiştirilen 11 işlevin gövdesi yerel 01–29 ile aynıydı (md5); sonra 25 işlevin gövdesi yereldeki 30 ile aynı; eski `mufredat_getir(uuid,uuid)` ve `mufredat_olustur(uuid,uuid,boolean)` kalktı; 10 şube, 132 öğrenci, 10 yoklama, 63 kazanım, 1033 soru aynen; 10 şubenin `takvim_durumu` çıktısı birebir aynı (md5); `mufredat` kovası özel, 50 MB, 3 depolama kuralı; yeni tablolarda RLS açık, anon ve authenticated doğrudan okuyamaz, anon yeni RPC'leri çağıramaz, `sinav_soru_ogrenciye` authenticated'a kapalı, öğrenci sınav işlevleri jetonla yine açık. Geri alınan canlı denemede gerçek bir öğretmen kendi müfredatını açtı (34 hafta, ana müfredattan), şubesi bu listeye geçti, plan haftaları ve tarihleri aynı kaldı (yalnız `mufredat`, `plan_sira` işaretleri eklendi), YouTube kaynağı, soru ve işledim tiki ekledi; kurum listesi olmadığından kurum listesine yazamadı; anon göremedi; sonra hiçbir deneme verisi, işlem kaydı ya da dosya kalmadı. Yerel Postgres 16'da 01–29 sırayla, 30 iki kez çalıştı; 30'dan önce ve sonra iki şubenin `takvim_durumu` çıktısı birebir aynı (md5, biri kurum müfredatlı, biri ek haftalı). Deneme (77 kontrol, geri alınan işlemde): öğretmen kendi müfredatını açar (kurum listesi kapalı ve ek haftasıyla kopyalanır), ikinci kez açamaz; kendi şubesi bu listeyle, başka öğretmenin şubesi eski listeyle ilerler; başka öğretmen, zümre başkanı ve koordinatör değiştiremez, silemez (yönetici salt okur, öğretmen göremez); dersi vermeyen açamaz, göremez; boş müfredat başlatılır; YouTube olmayan adres, http olmayan bağlantı, başka dersin oturumu, iki konu birden, başkasının klasöründeki dosya, site türüne dosya reddedilir; herkese açık olmayan kaynağı başka öğretmen görmez, açılınca görür, zümre başkanı hepsini görür; depoya yalnız kendi klasörüne yükler, başkasının dosyasını yalnız kaynağı görürse okur, anon okuyamaz; öğretmen sorusu 101. sırada, yalnız kendi şubesinin öğrencisinin sınavına girer (T1 öğrencisi 1 soruyla sınava girer, T2 öğrencisi giremez); tek şık, aralık dışı doğru, vermediği dersin konusu reddedilir; cevaplanmış soru değişince eskisi pasif olur, cevaplanmamış silinir; işledim tiki tek kayıt, başka dersin konusu ve olmayan ek hafta reddedilir, başka öğretmen kaldıramaz, koordinatör görür, ilgisiz öğretmen görmez; kendi müfredatı silinince plan ilk hâline döner; modül kapalıyken yazma durur ve plan ana müfredata döner; anon RPC'leri ve tabloları kullanamaz.
29 yazıldı (2026-12-21) ve Fettah'ın onayıyla **canlıya uygulandı** (2026-12-21 22:05 UTC, migration 29_cevrimici_mesaj_guvenligi). Canlıda 18 fonksiyonun gövdesi yerelde denenen sürümle aynı (yorum satırları hariç md5 eşleşti); öğrenci, profil, takvim olayı ve arkadaş mesajı sayıları değişmedi; güvenlik denetimindeki iki arama yolu bulgusu kapandı. Yerel Postgres 16'da 01–28 sırayla, 29 üç kez çalıştı; deneme (60 kontrol, geri alınan işlemde): küfür filtresi (tam söz, 0/1/3/@ yazımı, aralıklı ve noktalı yazım, büyük İ/I) yakalar, "sıkıcı, sıktı, yaramaz, mal, it, amin" gibi normal sözlere takılmaz; Scratch/Tinkercad bağlantısı geçer, başka bağlantı ve arkadaşa telefon numarası engellenir; .exe'nin resim adıyla gönderilmesi, çift uzantı, JavaScript'li PDF, makrolu Word, sahte .sb3, bozuk base64 reddedilir, gerçek png/pdf/docx/sb3/txt geçer; nabız ve çevrimiçi (3 dk, çıkışta düşer); öğrenci yalnız kendi sınıfının çevrimiçisini görür; engellenen mesaj kaydedilir, gönderilmez; öğretmen öğrenciler arası mesajları ve engel kaydını göremez, zümre başkanı yalnız kendi zümresindekini görür ve kaldırır, koordinatör göremez; öğretmen kendi şubesinin, zümre başkanı zümresinin çevrimiçi listesini görür, koordinatör görmez; anon iç işlevleri, tabloyu ve personel işlevlerini kullanamaz; zümre başkanı takvim yöneticisidir.
28 canlıda (2026-12-21, Fettah'ın onayıyla, "Uygula"). Yerel Postgres 16'da 01–27 sırayla, 28 iki kez çalıştı; deneme (36 kontrol, geri alınan işlemde): konu işlenmeden sınav açılmaz, işlenince açılır; 10 soru gelir, soruda doğru şık yok; sayfa yenilenince aynı soru ve süre; yarım deneme sürer; başkasının denemesi açılmaz; doğru cevap 500-1000 puan, yanlış ve süre bitti 0, ikinci cevap sonucu değiştirmez, gösterilmeyen soru cevaplanmaz, geç cevap (30 sn + 2,5 sn sonra) sayılmaz; 8/10 sonuç ve portfolyo özeti doğru; yeni deneme 2. olur; öğretmen kendi şubesini, soru istatistiğini ve önizlemeyi görür, başka şubeyi ve vermediği dersin sorularını göremez; anon ve authenticated tabloları okuyamaz, anon iç işlevleri ve personel işlevlerini çağıramaz; modül kapalıyken sınav açılmaz. Canlıda: işlevlerin tanımı yereldekiyle aynı (md5; `ogr_sinav_basla`'da yalnız bir yorum satırı eksik). Sorular: öğretmen notlarındaki Kahoot soruları sunucuda `ogretmen_notlari.icerik`ten kopyalandı (35 konu, yerel gizli dosyayla md5 aynı), ek sorular gizli dosyadan; toplam 73 konu, 1017 soru (aynı gün robotik ekiyle 1033), md5 gizli `28_sinav_sorulari.sql` ile aynı. Geri alınan canlı denemede gerçek bir öğrenciye geçici jetonla sınav başladı, 10 soru cevaplandı (soruda doğru şık yoktu), sonuç ve puan doğru; anon tabloyu, önizlemeyi ve iç işlevi kullanamadı; şubenin öğretmeni 14 öğrenciyi, soru istatistiğini ve önizlemeyi gördü, tabloyu doğrudan okuyamadı. Sonra deneme verisi ve jeton kalmadı; 132 öğrenci, 10 şube, 10 yoklama, 3 konu kontrolü kaydı aynen.
26 canlıda (2026-12-20, Fettah'ın onayıyla). Kontrol: 10 şube, 117 öğrenci, 102 oturum, 6 yoklama, 34 kazanım ve şubelerin güncel oturumları aynen; yeni tablolar boş, RLS açık; anon ve authenticated tabloları okuyamaz; anon RPC'yi çağıramaz, iç yardımcılar (`mufredat_yazma_izni` vb.) authenticated'a kapalı; mufredat_duzenle 2 kişide, mufredat_yonet 1 kişide; modül açık, zümre paneli mufredat_yonet ile açılır. 10 şubenin `takvim_durumu` çıktısı uygulamadan önceki ile aynı; tek fark başlama tarihi girilmemiş 2 şubeye eklenen `"mufredat": false` (ekran bunu kullanmaz). Geri alınan canlı denemede tam yetkili hesap 8 kurum gördü, ana müfredatın 34 oturumunu kopyalayarak kurum müfredatı oluşturdu, 2. haftayı kapatıp başa ek hafta ekledi: plan 34 hafta, sıra ek hafta → Oturum 1 → Oturum 3; anon kapsamı çağıramadı; deneme verisi ve işlem kaydı kalmadı. Canlıdaki `ders_bitti` 24 ile birebir aynıydı, `takvim_durumu` yalnız bir yorum satırı farkıyla 20 ile aynıydı (uygulamadan önce denetlendi). Yerel Postgres 16'da 01–25 sırayla ve 26 iki kez çalıştı; 26'dan önce ve sonra kurum müfredatı olmayan 3 şubenin `takvim_durumu` çıktısı birebir aynı (md5). Deneme (35 kontrol, geri alınan işlemde): öğretmen kapsamda kendi kurumunu ve dersini görür, başka kurumu görmez; kurum müfredatı yokken ana müfredat döner; oluşturunca 34 oturum kopyalanır ve plan değişmez; ikinci kez oluşturulamaz; tablo doğrudan okunamaz; kapalı hafta plandan çıkar (2. ders haftası Oturum 3 olur); ek hafta araya girer (başlığıyla, `no` boş); "işlendi" olunca şube kapalı ve ek haftayı atlayıp Oturum 3'e geçer; başka dersin oturumu ve boş başlık reddedilir; taşıma ve sıralama sırayı boşluksuz tutar, eksik sıra listesi reddedilir; silince yeniden numaralanır; işlem kaydına düşer; dersi vermeyen öğretmen göremez, yazamaz; kurumun üyesi olmayan öğretmen o kurumda oluşturamaz; zümre başkanı her kurumda her dersi düzenler, boş müfredat başlatır, oturum seçince başlık oturumdan gelir; koordinatör okur, düzenleyemez, silemez; anon RPC'yi ve tabloyu kullanamaz; modül kapalıyken yazma durur ve plan ana müfredata döner; müfredat silinince plan ve `ders_bitti` eski hâline döner.
25 canlıda (2026-12-19, Fettah'ın onayıyla). Kontrol: 117 öğrenci, 10 şube, 102 oturum, 31 kazanım, 4 yoklama aynen; öğrenci ve kazanım özetleri uygulamadan önceki ile aynı; `konu_anlama` boş, RLS açık; anon ve authenticated tabloya doğrudan erişemez; anon `ogt_*` ve iç `anlama_kayitlari`'nı çağıramaz; modül açık. Geri alınan canlı denemede öğrenci jetonla anladım / anlamadım / öğrendim yazdı (tur 1, yanlış 2 birikti), anon öğretmen işlevini ve tabloyu kullanamadı, yanlış jeton reddedildi, şubenin öğretmeni şubeyi (14 öğrenci) ve öğrencinin 2 kaydını gördü; deneme verisi ve deneme jetonu kalmadı. Uygulamadan önce canlıdaki bağımlılıklar salt okunur sorguyla denetlendi (`ogr_token_bul`, `modul_acik`, `aktif_mi`, `subeyi_gorur_mu`, `ogrenciyi_gorur_mu`; `ogrenciler.etiket/ad_soyad/gorunen_ad/aktif/sube_id`; `oturumlar.kod`; `sistem_modulleri` sütunları; `konu_anlama` yok). Yerel Postgres 16'da (bağımlılıkları taklit eden şema üstünde) 25 iki kez çalıştı; 23 kontrol geçti: öğrenci jetonla anladım / anlamadım / öğrenemedim / öğrendim yazar, `tur` ve `yanlis` birikir; süresi dolmuş jeton, geçersiz durum, 0-9 dışı parça ve bilinmeyen konu reddedilir; anon tabloyu, `ogt_*`'ı ve iç işlevi kullanamaz; authenticated tabloyu okuyamaz; öğretmen kendi şubesini ve öğrencisini görür, başka şubeyi ve öğrenciyi göremez; yönetici görür; modül kapalıyken yazma durur, okuma boş döner.
24 canlıda (2026-12-19, Fettah'ın onayıyla, "Uygula, eskilere de işle"). Kontrol: 10 şube, 117 öğrenci, 4 yoklama, 58 yoklama satırı, 136 mesaj aynen; yoklama ve elle verilmiş 23 kazanımın özeti uygulamadan önceki ile aynı; tekillik yalnız `yoklamalar_sube_tarih_oturum_key`; 3 tetikleyici yerinde; anon ve authenticated `arkadas_mesajlar`'ı ve iç işlevleri kullanamaz, anon `ogt_*` çağıramaz; modül açık. Ardından eski yoklamalara işlendi: 13 gelmeyen kaydından 5'inde öğretmenin verdiği seviye vardı (dokunulmadı), 8'ine otomatik "henüz değil" kondu; işaretsiz gelmeyen kalmadı. Geri alınan canlı denemede öğrenci konu geçmişini gördü, arkadaşına yazdı, alıcı okudu, başka şubeden yazma reddedildi; deneme verisi kalmadı. Yerel Postgres'te 01–24 sırayla ve 24 iki kez çalıştı; deneme (20 kontrol, geri alınan işlemde): gelmeyen öğrenci oturumda otomatik 1 alır, gelen almaz; aynı tarihte ikinci oturum ayrı kayıt olur ve şube ilerler; öğrenci aynı oturumda "var"a çevrilince otomatik işaret kalkar, `islendi` korunur; öğretmenin elle verdiği seviye otomatikle ezilmez; oturumsuz kayıt yine tek; yoklama silinince otomatik işaret kalkar, elle verilen kalır; başka öğretmen yazamaz; öğrenci konu geçmişini görür; öğrenci yalnız kendi şubesindeki arkadaşına yazar ve onun mesajını okur, okundu işlenir; başka şubeden yazamaz, okuyamaz; şubenin öğretmeni görür ve kaldırır, kaldırılan öğrencilerden gizlenir; yönetici (tum_gor) ve anon göremez; iç işlevler dışarı kapalı.
23 canlıda (2026-12-19, Fettah'ın onayıyla; 10 şube, 117 öğrenci, 4 yoklama aynen duruyor, öğrenci ve şube özetleri uygulamadan önceki ile aynı; anon ve authenticated yeni tablolara doğrudan erişemez, yardımcılar dışarı kapalı; Fettah hesabıyla geri alınan canlı denemede 5A'ya sınav açıldı, puan girildi, kontenjan 16 ve ders saati 2 yazıldı, yedek eklenip şubeye alındı (Ö17), özet doğru hesaplandı; deneme sonrası test verisi kalmadı). Yerel Postgres'te 01–23 sırayla ve 23 iki kez çalıştı; deneme: öğretmen kendi şubesine sınav açar, puan girer, en yüksekten büyük puan reddedilir; öğretmen kontenjan değiştiremez, takip_ozet çağıramaz ama yedek ekler ve yedeğin telefonunu görür; başka öğretmen şubeyi göremez, sınav/yedek ekleyemez; koordinatör (tum_gor) özeti ve ayrıntıyı görür, yedek telefonunu görmez, kontenjan/yedek/puan yazamaz; sube_kur'suz kurum yöneticisi görür, yazamaz; sube_kur'lu kurum yöneticisi kontenjan girer, yedeği şubeye alır (Ö05 kodu, PIN kendiliğinden), alınan yedek ikinci kez alınamaz; zümre başkanı (sube_yonet) yazar, yedeği vazgeçti yapar; kısa veli telefonu reddedilir; kaldırılan sınav özetten düşer; anon hiçbir RPC'yi ve tabloyu okuyamaz.
22 canlıda (2026-12-19, Fettah'ın onayıyla; geri alınan denemede takvim_yonet hesabı başlangıcı 5 Ekim'e aldı, cumartesi şubesinin planı 14'ten 11'e indi, yeni yıl eklendi, etkin yapıldı, geri dönüldü, silindi; canlı veri değişmedi). Neden: canlıda eğitim yılı Kaydet'i "UPDATE requires a WHERE clause" ile reddediliyordu. **Kural:** Supabase API'den çağrılan fonksiyonlarda her UPDATE/DELETE'te WHERE olmalı (`authenticator` rolünde `safeupdate` yüklü; yerel Postgres'te yok, denemede görünmez; `on conflict do update` etkilenmez).
21 canlıda (2026-12-19). Canlıda geri alınan denemede 37 kontrol geçti: öğretmen kendi şubesine ödev verir, öğrenci jetonla görür ve teslim eder, öğretmen "tamam" deyince öğrenci yeniden teslim edemez; başka öğretmen ödevi göremez, kaldıramaz, toplu mesaj atamaz; istek gönderilir, öğrenci de gönderir, istek listesini yalnız oneri_yonet görür; anon personel RPC'lerini çağıramaz; ekip mesajı gider, alıcı okuyunca okunmamış 0 olur; zümre başkanı başkasının şubesindeki öğrencinin profilini ve denetim ayrıntısını görür ama mesajları `gizli` gelir, o şubeye ödev veremez; klavye sonucunda ders adı temizlenir; takvime 3 işaret eklenir. Deneme sonrası tablolarda test verisi kalmadığı doğrulandı.
20 canlıda (2026-12-18, Fettah'ın onayıyla; 10 şubenin planı uygulamadan önceki ile birebir aynı; 11 olay ve 2 yoklama duruyor, hepsi 2026-2027 yılına bağlı; 8 yerleşik tür; anon RPC'leri ve tür tablosunu okuyamaz; takvim_yonet olan hesap tür ekleyebildi (deneme geri alındı)). Önce yerel Postgres'te denendi (30 kontrol geçti; 20'den önce ve sonra iki şubenin planı aynı; iki kez çalıştırılabilir): yeni yıl eklenir, çakışan ya da ters tarihli yıl reddedilir; tek etkin yıl; etkin yıl kapatılamaz, silinemez; yoklamalı yıl silinmez; boş yıl olaylarıyla silinir; bitiş öne çekilince plan biter, başlangıç ileri alınınca ilk ders kayar; telafi (yalnız çarşamba) çarşamba şubesine ek ders koyar, cumartesi şubesine koymaz; tatile denk telafi tatili geçer; çok günlü telafi ve bilinmeyen tür reddedilir; tür eklenir, yerleşik tür yeniden adlandırılır ama silinmez, silinen türün olayları Diğer olur; öğretmen yıl ve tür değiştiremez, kendi şubesine telafi ekler; kurum yöneticisi yıl silemez; anon çağıramaz.
19 canlıda (2026-12-18, Fettah'ın onayıyla; 8 şube ve 2 yoklama aynen duruyor; anon çağıramaz; Fettah'ta 2 kurum görünüyor). Önce yerel Postgres'te denendi: kurum yöneticisi sınıf kodunu değiştirir; öğretmen yalnız üyesi olduğu kurumun boş şubelerini görür; onaysız dersle alamaz; aldığı şubeyi ve öğrencilerini görür, ikinci kez alamaz; başka öğretmen aynı şubeyi alamaz, bırakamaz, kodunu değiştiremez; kurumda olmayan öğretmen hiçbir şey görmez; bırakınca şube boşa düşer; yoklamalı şube bırakılamaz; anon çağıramaz.
18 canlıda (2026-12-18); kontrol: kendi öğretmeni profil, mesaj ve proje dosyasını okur; başka öğretmen üçünde de reddedilir, anon çağıramaz; giriş yoklaması ve mesajın okundu bilgisi değişmez; işlem kaydına düşer (geri alındı).
17 canlıda (2026-12-18, Fettah'ın onayıyla; 8 mevcut şube ve yoklamalar aynen duruyor). Önce yerel Postgres'te denendi: kurum yöneticisi kendi kurumunda şube açar, başka kurumda açamaz; öğrenci ekler; kurumda olmayan öğretmeni atayamaz; atanan öğretmen şubeyi ve öğrencilerini görür, başkası göremez; yoklamalı şubenin dersi değişmez; dolu şube silinmez; anon çağıramaz; atanmamış şubeye öğrenci girişi yok. Tekrar çalıştırılabilir.
16 canlıda (2026-12-18); kontrol: anon yalnız açık bölümleri okur, öğretmen bölüm güncelleyemez (0 satır), zümre başkanı bölüm açar ve öğe ekler, işlem kaydına düşer (geri alındı).
15 canlıda (2026-12-18); kontrol: authenticated rolü yalnız ad_soyad/telefon/foto güncelleyebilir, yetkiler/unvan/durum reddedilir.
14 canlıda (2026-12-17). Canlı deneme: kurumsuz/yanlış kurumla liste ve giriş reddi, doğru giriş, mesaj ve pdf gönderimi, .exe reddi, öğretmen özeti ve yanıtı, başka öğretmenin erişememesi (13 kontrol, geri alındı).
05–13 tekrar çalıştırılabilir (13 hiçbir şey silmez, yalnız ekler). 05'ten sonra 01 ya da 04 **yeniden çalıştırılmaz**
(eski kuralları geri getirir); yeni şema değişikliği bir sonraki numaralı
dosyayla (`31_...sql`) yapılır. 07 şube okuma/ekleme kurallarını yeniden
yazar; 05 tekrar çalıştırılırsa ardından 07 de çalıştırılmalıdır.
İlk tam yetkili: SQL Editor'de `select ilk_yoneticiyi_ata('eposta');`

75 canlıda (2026-12-27 09:27 UTC, Fettah'ın onayıyla, "Dördünü de al"). Kontrol: iki işlevin gövdesi yereldekiyle aynı (md5), anon yalnız `ogr_satranc_bulmaca` çalıştırır, tablo kapalı ve RLS açık; geri alınan denemede öğrenci yazdı ve okudu, öğretmen gördü; öğrenci, şube ve oyun sayıları değişmedi.

72 canlıda (2026-12-27 06:15 UTC civarı, Fettah'ın onayıyla, "Canlıya al"). Kontrol: 15 işlevin gövdesi ve yetkisi yereldekiyle aynı (md5); uygulamadan önce `yarisma_ogrenci_bilgisi` 61'deki ile aynıydı; üç tabloya anon ve authenticated doğrudan erişemez, RLS açık; 180 öğrenci, 13 şube aynen. Geri alınan denemede öğretmen iki takım kurdu, iki öğrenci ve bir dış öğrenci davet etti, öğrenci jetonuyla kabul edip takıma girdi, takım başka yarışmaya getirildi; deneme verisi kalmadı.

63 canlıda (2026-12-26 14:00 UTC civarı, Fettah'ın onayıyla, "Grupları canlıya al"). Kontrol: 21 işlevin gövdesi ve yetkisi yereldekiyle aynı (md5); üç tabloya anon ve authenticated doğrudan erişemez, RLS açık; 180 öğrenci, 11 şube, 728 arkadaş mesajı, 242 öğretmen mesajı aynen. Geri alınan denemede davetli ve üye olmayan öğrenci grubu okuyamadı, başka şubenin öğrencisine boş liste geldi, öğretmen grubu ve yalnız bildirilen mesajı gördü, grubu kapattı; deneme verisi kalmadı.

### 5.5 Akademik takvim çekirdeği (13)

Amaç: müfredatın bu hafta hangi oturumda olması gerektiğini takvime göre
bulmak ve geride kalmanın nedenini yazmak.

1. Dönem: `donemler` 2026-2027 (14 Eylül 2026 – 25 Haziran 2027, MEB).
2. Şubenin ders tarihleri: derse başlama tarihinden itibaren haftada bir,
   `ders_gunu` (1 = pazartesi … 7 = pazar) varsa o gün, yoksa başlangıç
   gününde; dönem sonuna kadar.
3. Her ders tarihi için `ders_yok` olan bir olay varsa (genel, şubenin
   kurumu ya da şubenin kendisi) o hafta **tatil**: oturum numarası
   ilerlemez, `kayip_liste`ye nedeniyle girer.
4. Kalan haftalar sırayla Oturum 1, 2, 3… alır. Bugünkü haftaya kadar
   olanların sonuncusu `plan_no`.
5. Geçmiş ders haftasında o hafta (pazartesi–pazar) yoklama varsa
   `islendi`, yoksa `kayitsiz`.
6. Dönüş: `{gun, plan_no, guncel_no, fark (pozitif = geride), toplam,
   kayip, kayip_liste, kayitsiz, bu_hafta, tahmini_bitis, yetmiyor,
   donem_sonu, haftalar[{tarih, no, durum, neden, tur}]}`; başlangıç
   yoksa `{baslangic_yok}`.

20 ile değişenler: şubenin yılı `sube_donem_id` ile bulunur (şubenin
kendi `donem_id`'si → başlangıcını kapsayan yıl → etkin yıl → en son yıl);
ilk ders tarihi şubenin başlangıcı ile yılın başlangıcından sonra olanıdır,
son ders yılın bitişidir. Kapsamdaki `ders_var` (telafi) olayının günü,
`yerine_gun` boşsa ya da şubenin ders günüyse, ders tarihlerine eklenir ve
sıradaki oturumu alır (tatile denk gelse de ders sayılır); satırda
`telafi: true` ve `neden` olur. Bir haftada iki ders varsa yoklama sayısı
o haftanın kaçıncı dersi olduğuyla karşılaştırılır. Dönüşe `donem_bas`
eklendi; imza ve yetkiler aynı.

29 ile `takvim_yoneticisi()` ve `takvim_yazabilir()` `zumre_gor` (zümre başkanı) için de doğrudur; panelde zümre başkanı eğitim yılını, olay türlerini ve bütün olayları yönetir.

Ekranda `daTakvim` (site.js) bunu çağırır; modül kapalıysa ya da 13 yoksa
`{}` döner ve sayfa eski haftalık sayıma (`daPlanNo`) düşer.
`daTakvimMetin` cümleyi kurar: "Bu hafta ders yok: Kar tatili", "2 hafta
tatil nedeniyle kaydı", "1 oturum geride", "dönem sonuna 2 oturum
sığmıyor". Kullanıldığı yerler: Sınıflarım > İlerleme ve **Takvim planı**
sekmesi, Raporlar, panel uyarıları, Kurumlarım, Şube atama, Şef özeti,
ana sayfa "Bu haftam".

İlk çalıştırmada 2026-2027 MEB tatilleri (29 Ekim, 1. ve 2. ara tatil,
yarıyıl, 1 Ocak, bayramlar, 23 Nisan, 1 ve 19 Mayıs) **bütün kurumlar için**
eklenir. Ara tatilde ders veren kurum varsa o olay silinir ya da yerine
kurum olayı girilir.

**Hafta sonu dersleri (99):** MEB ara tatilleri pazartesi-cuma yazar. Takvime aynen girilince cumartesi ve pazar
şubeleri tatilde ders yapmış sayılıyordu (21-22 Kasım'a Oturum 8 düşüyordu; Fettah'ın bildirdiği hata, 2027-01-02).
99 ile üç olay haftanın pazarına kadar sürer: 16-22 Kasım, 25 Ocak-7 Şubat, 8-14 Mart. Tatilden önceki hafta sonu
ders haftasıdır. Yeni eğitim yılında da tatilin bitişi pazar girilir. Yoklama ve `guncel_oturum_id` değişmez.
Deneme: `scripts/hafta-sonu-tatil.sql`, `hafta-sonu-tatil-ekran.js`.

## 6. Sayfalar ve paneller

| Sayfa | Kim | İçerik |
|---|---|---|
| `giris.html` | herkes | Giriş ve kayıt; yeni kayıt "beklemede" olur |
| `profil.html` | girişli | Profilim: ad soyad, telefon, salt okunur e-posta/unvan/durum; fotoğraf yükleme ve daire içinde kırpma (sürükle, yakınlaştır, döndür); mevcut şifre doğrulanarak şifre değiştirme. Sol menüde "Hesap › Profilim" ve alttaki ad/fotoğraf kutusu buraya gider (`js/profil.js`) |
| `dersplan.html` | öğretmen | Ders planı: `?sube=ID` şubenin bu haftası, ders günü ve tarihi, gelecek haftanın konusu, dönem takvimi tablosu ve tatiller; `?ders=KOD` şubesi açılmamış dersin oturum listesi; parametresiz şube seçimi (`js/plan.js`, 6.11) |
| `panel.html` | girişli | Yetkilere göre sekmeler (aşağıda) |
| `sinif.html` | sinif_yonet / yoklama_al / kazanim_gir | Şubelerim, Sınıf Kodu, PIN/Giriş Kartları, Yoklama (otomatik giriş onayıyla), Portfolyo İnceleme ve Sınıf Defteri |
| `subeler.html?kurum=&sube=` | sube_kur / sube_yonet / kurum_yonet / tam | Kurum şubeleri: şube aç/düzenle/sil ve öğrencinin bütün işleri; ders/öğretmen ataması yok (4.5, `js/subeler.js`) |
| `talepler.html` | sinif_yonet / yoklama_al / kazanim_gir | Öğrenci talepleri: ortak proje onayı, silme izni, örnek dosya izni (6.54, `js/talep.js`) |
| `mesajlar.html?sube=&ogr=` | sinif_yonet / yoklama_al / kazanim_gir | Yalnız öğrenci mesajlaşması: şube seç, öğrenci seç, yazış (6.7, `js/mesaj.js`) |
| `rapor.html` | rapor_kendi / zumre_gor / tum_gor | Katılım, kazanım, plana göre gecikme ve öğrenci bazlı yüzdelik karne (katılım %, konu hakimiyeti %, portfolyo) |
| `portfolyo.html` | öğrenci (Sınıf Kodu + PIN) | Öğrenci profili, ders/konu takibi, gömülü TurboWarp Scratch 3.0 editörü, `.sb3`/`.stl`/Tinkercad proje yükleme ve portfolyo galerisi (`js/ogrenci.js`) |
| `robotik-yeni.html` (akademi), `robotik-yeni-s1/s2/s3.html` (seviye + yıllık plan), `robotik-yeni-1..32.html`, `robotik-yeni-s2-1..32.html`, `robotik-yeni-s3-1..32.html` | yalnız zümre başkanı (`#ygate`, `daYeniMufGorur`) | Birbirinin devamı üç seviyeli sarmal robotik müfredatı taslağı; öğretmene, öğrenciye ve kataloga kapalı (6.43) |
| `ogretmen.html` | dersi onaylı veren | Öğretmen notları |
| `index.html` | herkes (müfredat girişliye) | Giriş yapmayana tanıtım sayfası (6.12; tablo okunamazsa yalnız giriş kapısı); öğretmen/personel her şeyi, öğrenci yalnız kendisine tanımlı dersi görür (6.0). Girişli öğretmene "Senin haftan" kutusu, üst çubukta öğrenci portfolyo rozeti |
| `tasarim.html`, `dijital.html`, `robotik.html` … | girişli | Ders sayfası: müfredat kapının arkasında; öğrenci yalnız kendi dersini açar (6.0) |
| `scratch.html?oturum=` | öğretmen (ders_sec, katalog_duzenle, zumre_gor ya da tum_gor) | Öğretmenin öğrenciden bağımsız Scratch 3.0 sayfası: gömülü TurboWarp editörü, tam ekran, kendi scratch.mit.edu profilini yeni sekmede açma (`js/site.js` `initScratchOgretmen`) |
| `portfolyo.html` › Öğretmenime Yaz | öğrenci | Kendi öğretmeniyle mesajlaşma ve dosya gönderme (6.7) |
| `portfolyo.html?gorunum=<öğrenci>` | şubenin kendi öğretmeni | Öğrenci görünümü: öğrencinin gördüğü portfolyo, salt okunur (6.13). Sınıflarım öğrenci listesindeki "👁 Profilini aç" yeni sekmede açar |
| `istek.html` | personel ve öğrenci | İstek, öneri ya da sorun bildirme ve kendi gönderdiklerinin durumu/yanıtı; oneri_yonet olan gelenlerin hepsini görür, durum ve yanıt yazar. Üst çubuktaki "İstek ve öneri" düğmesi buraya gelir (6.14) |
| `ekip.html?kisi=` | aktif personel | Ekip mesajları: öğretmen ↔ öğretmen / yönetici, toplu mesaj (6.14) |
| `odevler.html?sube=&sekme=sinav` | şube sahibi öğretmen | Ödev ve sınav: ödev ver, teslimleri gör ve değerlendir (6.14); Sınavlar sekmesi: sınav aç, puan ya da "girmedi" gir (6.15) |
| `mufredat.html?kurum=&ders=` | mufredat_duzenle / mufredat_yonet / görebilen yönetici | Müfredat modülü: kurum seç, ders seç, kurumun haftalık müfredatı; yetkiliye oluştur / hafta ekle / düzenle / sil / sırala / aç-kapat (6.18, `js/mufredat.js`) |
| `mufredat.html?yap=<ders id>` / `?yap=yeni` | mufredat_yonet (kendi zümresi) / tam yetkili | Yeni ders ekle; dersin konularını, sorularını, öğretmenlerini düzenle (6.18.2) |
| `ders.html?k=<kod>` | personel, o dersin öğrencisi | Panelden eklenen dersin ders / konu sayfası; `&tahta=1` tahta sunumu (6.18.2) |
| `takip.html?kurum=&sube=` | zumre_gor / tum_gor / kurum_gor / yetki_yonet | Ders takibi: kurumun şubeleri (öğretmen, ders, işlenen ders ve saat, konu, plan geride/ileride, katılım, öğrenci/kontenjan, yedek, ödev, sınav); şube ayrıntısı (konular ve kazanımlar, öğrenciler, ödevler, sınavlar, yedek liste) (6.15) |
| `ogretmenler.html?kurum=&ogretmen=&ogrenci=` | zumre_gor / tum_gor / kurum_gor / yetki_yonet | Salt okunur denetim: kurum → öğretmen (dersler, şubeler, müfredat, yoklamalar, öğrenciler, ödevler) → öğrenci (yoklama, kazanım, proje, ödev, klavye; "Öğrenci görünümünü aç") (6.14) |
| `oyunlar.html?hazir=<kod>&oyun=<oyun>` | herkes | Oyun atölyesi: hazır oyunlar girişsiz de oynanır; öğretmen hazırlar, sınıfa verir, sonuç görür; öğrenci öğretmeninin verdiklerini oynar (6.27) |
| `gorev-sahasi.html` | herkes | Görev Sahası: robot yarışması görevlerine sanal sahada hazırlık. Sunucu kullanmaz (6.56) |
| `yagmur-ormani.html` | herkes | Yağmur Ormanı: dört rollü robot takımı için sanal saha, yapay zekâ atölyesi, başvuru rehberi. Sunucu kullanmaz (6.59) |
| `kod-tuvali.html`, `?proje=<kod>`, `?ders=<kod>&hafta=<no>` | herkes | Kod Tuvali: sanal araba, motor, renk sensörü ve kumandayı blokla çalıştırma, 12 proje, haftanın görevi (6.64). Sunucu kullanmaz (6.62) |
| `satranc.html` | herkes | Satranç: öğrenci sınıf arkadaşıyla, öğretmen kendi öğrencisiyle iki ekranda oynar; personel gördüğü şubeleri izler; aynı ekranda iki kişi girişsiz de oynanır (6.44); tek başına bulmaca (6.44.1) |
| `polatcraft.html` | herkes | PolatCraft: öğretmen sınıfının blok dünyasını açar, şube aynı dünyada birlikte yapar; tek başına oynamak girişsizdir (6.58) |
| `klavye.html` | herkes | Klavye Kütüphanesi: 12 kurs, dersler ve oyunlar; öğrenci girişliyse sonuç kaydedilir (6.28) |
| `portfolyo.html?sekme=odev` | öğrenci | Ödevlerim: şubenin açık ödevleri, teslim ve öğretmen notu (6.14) |
| `sunum.html?id=` | sunumu görebilen | Öğretmen PDF'i tahta sunumu olarak (tam ekran, ok tuşları, dokunma, kalem, süre) |

### 6.0 Müfredat kapısı (`js/site.js` `daMufredatKapisi`, `kaynak/build.py`)

- Ana sayfada ve ders sayfalarında müfredat `#ana-icerik` içindedir ve
  başta gizlidir. Önce `#ana-kapi` görünür: öğrenci ve öğretmen giriş düğmeleri.
- **Personel** (girişli, hesabı aktif): kapı kalkar, her şey görünür.
- **Öğrenci** (`da_ogr_token` + `da_ogr_ozet`): kurum, öğrencinin dersinden
  bulunur (`DA_DERS_KURUM`, `js/ayarlar.js`; build.py data.py'deki grup
  adından üretir: "Bilgi Ev…" → bilgi_evi, "Çocuk Üniversitesi…" →
  cocuk_universitesi). **2026-12-20'den beri** ana sayfada yalnız kendisine
  tanımlı dersin kartı (aynı kurumun öbür dersleri de gizli), o dersin hafta
  kartı ve "Merhaba … / Portfolyoma git" kapısı görünür; grup başlığındaki
  ders sayısı "Dersin" olur; "nasıl kullanılır" (`.tonly-ana`) gizlenir. Başka
  bir dersin ders sayfasında (aynı kurumda olsa da) "Bu ders senin dersin
  değil" yazar. `da_ogr_ozet.kurum` = şubenin kurum adı.
- **Başka dersin oturum/tahta/adım sayfası** (`daDersKilidi`, `initTeacherBar`
  çağırır): girişli öğrenci (personel değil, öğrenci görünümü değil)
  `tasarim-5.html`, `tahta-dijital-12.html`, `ogrenci-robotik-3.html` gibi
  başka bir dersin sayfasını açarsa sayfanın üstüne "Bu ders senin dersin
  değil" kutusu gelir (Ana sayfa / Portfolyom). Ders adı dosya adından okunur,
  `DA_DERS_KURUM`'da olmalı. Girişsiz ziyaretçiye aynı işlev giriş kutusunu gösterir (6.69).
- Hesabı beklemede olan personele "Hesabın henüz onaylanmadı" yazar.
- **Sınır**: site durağandır; kapı yalnız göstermeyi düzenler, dosyanın kendisi
  herkese açıktır (6.69). Gizli veri burada değildir (öğretmen notları ayrı,
  veritabanında yetkiyle).

### 6.1 Panel sekmeleri (`js/hesap.js`)

**Rol seçimi (Dec 17; 2026-12-28'den beri sorulmaz)**: görünen her panel bir roldür. Girişte "hangi rol" sorulmaz (Fettah'ın isteği): öğretmen
rolü varsa o açılır, yoksa kişinin unvanının paneli (`rolKur`, `DA_UNVAN_ROL`). Seçim `localStorage.da_rol` = `{kisi, kod, ad}`
(yalnız o kişi için; `daRolOku/daRolYaz/daRolSil`, `js/site.js`). Her girişte ve Çıkış yap'ta silinir; yani her giriş varsayılan rolle başlar.
Girişten gelen `geri` adresi varsa oraya dönülür. **Menüde üç rol** (`daRolMenu`): Yazılım geliştirici rolü de olan zümre başkanı yalnız Öğretmen, Zümre
başkanı ve Yazılım geliştirici'yi görür; Kurum yöneticisi, Koordinatör, Şef ve Öğrenci, Yazılım geliştirici rolündeyken çıkar. Geliştirici rolü olmayan
koordinatörün ya da şefin menüsü değişmez. Seçili rolde panel yalnız o rolün sayfasını çizer; sol
menüdeki **Rolüm** düğmesi (2026-12-21'den beri tek düğme, altında şu anki rol; tıklanınca açılır menüde roller, dışarı tıklayınca ya da Esc ile kapanır; `daYanRolKapat`) rol değiştirir. Rolleri arasında **Şef** olan kişide menüde **Öğrenci** de var: kurum → şube → öğrenci seçilir (`daOgrRolSec`, liste kişinin kendi satır kurallarıyla `subeler`, `kurumlar`, `dersler`, `ogrenciler`den okunur), aynı sekmede 6.13'teki salt okunur öğrenci görünümü (`portfolyo.html?gorunum=<id>`) açılır; "Görünümü kapat" geldiği sayfaya döner (`sessionStorage.da_gorunum_donus`). `da_rol` değişmez. Şef'in tek rolü olsa da Rolüm görünür (uyarı kutusundaki başka panel
bağlantısı da). Başlıkta "Şu an: … rolü" rozeti. `daRolProfil`:
**ogretmen** rolünde yetkiler `DA_OGRETMEN_YETKI` ile öğretmen yetkilerine
indirilir (site sayfaları, Sınıflarım ve Raporlar da öyle görür); diğer
rollerde yetkiler aynı kalır, çünkü zümre bölümleri panel listesinde olmayan
yetkileri de kullanır. Bu yalnız ekrandır; asıl izni veritabanı denetler.
Önizleme (6.2) açıkken rol uygulanmaz.

**Panel menüsü iki sıradır (2026-12-24, Fettah: "hangi buton nerede olmalı")**: üst sıra ana başlıklar (kategori, `.psira`), alt sıra
yalnız seçili başlığın bölümleri (`.palt`); sağda "Tümü". Bir anda bir bölüm görünür. Telefonda ana başlıklar iki sütun, bölümler
sarılır, yana kayma yoktur. Bölüm kimliği `panel-kategori.bolum` yazısından gelir (`kisaAd`); adreste `?bolum=kategori.bolum` ya da
yalnız `?bolum=kategori` durur, böylece doğrudan bağlantı verilebilir ve yenileyince korunur. Son bakılan `sessionStorage
da_pbolum_<panel>`. Düğme adı bölümün ilk `<h2>`'sidir. `PANEL_BOLUM` öğeleri `['Kategori', html]`; Zümre: Onaylar / İdari işler /
Öğretmenler ve yetkiler / Öğrenciler / Kurumlar ve şubeler / Müfredat ve takvim / Site.

**Düğme yerleşimi kuralları**: genel gezinme ve Çıkış yalnız sol menüde (panel başlığında ikinci Çıkış yok; onay bekleyen hesapta durur).
Bölümün ana işi (Grup ekle, PDF raporu) bölüm başlığının sağında, dolu renkli tek düğme; ikincil işler yanında çerçeveli. Silme satırın
sonunda, kırmızı yazılı. Dikkat edilecek bir şey yoksa ayrı kutu yerine başlıkta rozet. Öğretmen menüsünde "Sınıf" günlük işler,
"Uygulamalar" Scratch, Oyunlar, Klavye ve Kitap.

**13'ten sonra** sekmeler `paneller` tablosundan gelir: panel açıksa ve
kişinin panelin yetkilerinden biri varsa görünür. Yerleşik paneller ve
bölümleri (`PANEL_BOLUM`):

- **Öğretmen** (`#ogretmen`): Kısayollar, Kurumlarım ve şubelerim, Derslerim.
- **Zümre başkanı** (`#zumre`, adı kişinin unvanı): onaylar, Zümre
  öğretmenleri, Şubeler-kurumları-öğretmenleri (sube_yonet), Bilgi
  Evleri/Kurumlar (tür seçimiyle), Müfredat arşivi, Zümremde yetki ver/al
  (yetki_dagit, tam yetkili olmayana), Kişiler ve Unvanlar (yetki_yonet),
  Modüller-Paneller-Yetki tanımları (modul_yonet / tam), Son işlemler.
- **Kurum yöneticisi** (`#kurum`): Kurumum, kurum takvimi.
- **Koordinatör** (`#koordinator`): Akademik takvim yönetimi, Genel bakış.
- **Şef** (`#sef`): Kurumların özeti (öğretmen, şube, öğrenci, geride
  kalan şube, bu hafta ders olmayan şube).
- **Yazılım geliştirici** (`#gelistirici`): Önizleme, Altbilgi ve logo (6.23), Modüller, Öneriler,
  Sistem.
- Panelden tanımlanan yeni panellerde, o panele bağlanmış ve bağlantısı
  olan modüller düğme olarak görünür. `#yonetim` adresi `#zumre`ye gider.
- Bir bölüm iki panelde çizilebilir (Modüller); düğmeler alanları `id` ile
  değil kendi kutusunda (`closest`) arar.

13 yoksa (tablo okunamazsa) aşağıdaki eski üç sekme düzeni kullanılır.
Eski düzende sekme, kişinin o gruptan en az bir yetkisi varsa görünür.
Adres sonuna `#ogretmen`, `#yonetim`, `#gelistirici` yazılarak doğrudan açılır.

- **Öğretmen paneli**: Sınıflarım + Bu haftam (sinif_yonet / rapor_kendi),
  Derslerim + Ders seç (ders_sec).
- **Yönetim paneli** (adı kişinin unvanıdır, ör. "Zümre başkanı paneli"):
  Onay bekleyen hesaplar (uye_onayla), Ders seçimi onayları (ders_onayla),
  **Kurumum** (kurum_gor: yöneticisi olduğu her kurumun sayıları, öğretmen
  adları, şube tablosu ve kuruma süzülmüş rapor bağlantısı),
  Zümre öğretmenleri (zumre_gor / uye_onayla; öğretmenin kurumları yazılır),
  Genel bakış (tum_gor), **Kurumlar** (kurum_yonet: üstte kurum seçici
  ve "+ Yeni kurum"; seçilen kurumun düzenleme formu: ad, tür, açık/kapalı,
  sayılar, üye ekle/çıkar, şube listesi, şubesiz kurumu silme; altta
  tıklanınca seçen özet tablo. Seçim `sessionStorage da_kurum_sec`),
  **Akademik takvim** (`bolumTakvimYonet`): pazartesiden başlayan aylık
  takvim, ay ileri/geri/Bugün, kapsam süzgeci (genel/kurum), olay türüne
  göre renkli etiketler, yaklaşan olaylar. 20 canlıysa üstte etkin eğitim
  yılı özeti (1. ve 2. dönem genel yarıyıl tatilinden çıkarılır, yılın
  başı/sonu düğmeleri) ve açılır kutular: **Eğitim yılı** (her yılın adı,
  başlangıcı, bitişi, etkin seçimi, Kaydet/Sil, yeni yıl satırı), **Olay
  türleri ve renkleri** (renk, ad, yeni olayda ders yok, sıra; yerleşik
  olmayan silinir, yeni tür satırı; yalnız takvim_yonet ve tam yetki) ve
  **Bu yılın bütün olayları** (tarih, tür, kapsam, derse etkisi, Sil).
  Açık kutular yeniden çizimde açık kalır (`TK.acik`). Takvimde yıl dışı
  günler gri çizgili, yılın başladığı ve bittiği gün etiketli, telafi günü
  yeşil. Renk ve tür adı `takvim_turleri`nden gelir; tablo yoksa yerleşik
  liste (`OLAY_AD`) kullanılır ve eski düzen çalışır. Güne tıklayınca pencere açılır:
  o günün ders var/yok durumu, olayların düzenleme formu (ad, tür, başlangıç,
  bitiş, kapsam, ders yok; 20 ile **Derse etkisi**: ders yapılmaz / ders
  saatini etkilemez / telafi: bu gün ek ders, telafide "Hangi şubeler"
  bütün şubeler ya da yalnız bir ders gününün şubeleri) ve yeni olay ekleme.
  Tür seçilince türün hazır etkisi gelir; telafi tek gündür. Yazma yetkisi RLS'de
  (`takvim_yazabilir`): genel olay takvim_yonet ya da tam yetki, kurum
  olayı ayrıca o kurumun yöneticisi; yetkisiz kişi salt okur. Şube olayları
  burada değişmez (Sınıflarım > Takvim planı). Seçim `sessionStorage da_takvim`.
  Zümre, Kurum ve Koordinatör panellerinde görünür. onay satırında kurum seçimi (uye_onayla),
  Kişiler, unvanlar ve yetkiler + Unvan şablonları (yetki_yonet),
  Son işlemler (kayit_gor).
- **Yazılım geliştirici paneli**: Önizleme (gelistirici), Gelen öneriler
  (oneri_yonet), Sistem: sayılar, site sürümü, bağlantı/katalog durumu,
  sunum dosyalarının kapladığı yer, yetki kataloğu (gelistirici).
- Öneri/istek formu: oneri_gonder olup oneri_yonet olmayan herkese, ilk
  sekmenin sonunda.

- **Dikkat edilecekler (uyarı kutusu)**: bölüm düğmelerinin altında, yalnız ilk bölümde (ve "Tümü"nde) durur; ilk 3 uyarı görünür,
  gerisi "… uyarı daha göster" ile açılır. Öbür bölümlerde başlıktaki "Dikkat: N uyarı" düğmesi oraya götürür (2026-12-26, 6.48;
  önce her bölümün üstündeydi ve telefonda bölüm düğmelerini bir ekran aşağı itiyordu).
  Hepsi kişinin kendi satır kurallarıyla okunur; öğretmen yalnız kendi
  şubelerini, zümre başkanı (zumre_gor) zümresini öğretmen adıyla,
  tum_gor hepsini görür.
  - **Öğretmende seçili kurum** (2026-12-26, Fettah'ın isteği): liste, sayı ve rozet yalnız sol menüde seçili kurumun şubelerinden gelir
    (`V.kurumSec`, 6.35); "Tüm kurumlarım"da hepsi. Kurum değişince sayfa yeniden açıldığı için liste de yenilenir. Yönetim rollerinde süzme yoktur.
  - Birden çok rolü olan kişi öğretmen rolündeyken site geneli iki uyarıyı (katalog, sunum alanı) görmez; bunlar yönetim rolünde çıkar.
  - Kırmızı: öğrencinin kayıtlı son 2 dersinde de "Yok" (son 70 gün).
  - Turuncu: şube plana göre **2 hafta ya da daha fazla** geride; derse
    başlama tarihi 8 günden eskiyken son 8 günde ders kaydı yok; açılmayan
    bağlantı; katalog yazılamadı.
  - Mavi: onay bekleyen hesap (uye_onayla), ders seçimi (ders_onayla), yeni
    öneri (oneri_yonet), elle bakılacak bağlantı, bağlantı denetimi 9 günden
    eski, katalog eşitlendi bilgisi.
  - Sunum dosyaları 1 GB'ın %80'ini geçince turuncu, %95'ini geçince kırmızı
    (gelistirici / tam).
  - Kurum yöneticisi kendi kurumunun şubeleri için aynı uyarıları görür.
  - Uyarı yoksa başlıkta "Derslerde uyarı yok" rozeti (ilgili yetkisi olana); öğretmen bir kurum seçtiyse "Bu kurumda uyarı yok".

### 6.2 Önizleme

Geliştirici, bir unvanın gözüyle paneli, Sınıflarım'ı ve Raporlar'ı açar.
`sessionStorage.da_onizleme` = `{ad, unvan, durum, yetkiler}`; yalnızca o
sekmede ve yalnızca `gelistirici` yetkisi olan için geçerlidir
(`daOnizProfil`). Veri kişinin kendi hesabıyla okunur ve ekranda o
yetkilerin göreceği kadarına indirilir; düğmeler kapalıdır, hiçbir şey
kaydedilmez. Sınıflarım'da şube açma, sekme ve tarih düğmeleri önizlemede
de çalışır (yalnızca gezinme).

### 6.3 Sınıflarım sekmeleri (`js/sinif.js`)

**2026-12-27'den beri** işlemler menüsü ve hızlı düğmeler yoktur: işler simge simge durur, şubenin kendi işleri sol menüdeki "Şube ayarları" sayfasındadır (6.71).
Aşağıda "İşlemler ▾", "Tüm işlemler" ve "Hızlı düğmeler" geçen yerler bu düzenle okunur; sekme adları ve adresler aynıdır.

**Şube seçici ve İşlemler menüsü** (2026-12-17): eski Şubelerim tablosu ve
sekme çubuğu kalktı. Üstte tek satır: **Şube** açılır menüsü (kuruma göre
`optgroup`, seçenekte şube · ders · gün · yeni mesaj sayısı), kısa özet
(gün, bu haftaki oturum, öğrenci sayısı, son ders tarihi), sağda o haftanın
Tahta sunumu / Sunumum bağlantıları ve **İşlemler ▾** düğmesi. Menü üç
grup: Ders (Ders bitti, Yoklama, Konu kazanımı, Sunumlar, Sınıf defteri),
Öğrenciler (Öğrenciler, Tinkercad bilgileri, Mesajlar, Portfolyolar), Şube (Takvim planı,
**Şube ayarları ve ilerleme** = eski ilerleme kutusu: oturum, başlama
tarihi, ders günü, sınıf kodu, Tinkercad kodu; **Şube aç / ata** = 17'den beri Şubeler sayfasına yönlendirme, 4.5). Menü
dışarı tıklayınca ya da Esc ile kapanır. Seçili bölümün adı içerik kartının
başlığıdır. Şubesi olmayan öğretmene doğrudan yeni şube formu çıkar.
`sekme` adları değişmedi (URL `?sube=&sekme=` çalışır); yeni olanlar
`ayar` ve `yeni`.

**Açılış tarihi**: sayfa ilk açılınca bugün ders günü olan şube seçilir
(yoksa ilki). Şube açılınca tarih `sonDersTarihi`: bugün ders günüyse
bugün, değilse son ders günü (perşembe açılan çarşamba şubesi → dünkü
tarih, kaydı yüklü gelir). Eskiden tarih hep bugündü; ertesi gün açılan
şubede boş form çıktığı için kayıtlı yoklama "silinmiş" sanıldı.
Ders bitti'de tarih satırının altında yeşil "Oturum N yoklaması alınmış ·
dd.mm.yyyy · işlendi" kutusu ya da sarı "Oturum N için yoklama alınmamış"
kutusu (+ ders günü uyarısı) ve **Kayıtlı dersler** tarih düğmeleri durur.

**Her oturumun yoklaması kendine ait** (2026-12-18): yoklama tabloda
şube + tarih ile tutulur, oturum o kaydın alanıdır. Ders bitti'de oturum
seçilince (`bittiOturumSec`) o oturumun bu şubedeki kaydı aranır
(`oturumYoklamasi`, aynı oturum iki kez işlendiyse en yenisi): varsa
tarihi o kayda geçer ve yoklaması yüklenir; yoksa form boş açılır ("yoklama
alınmamış"), öğrenci düğmeleri hiçbir şey işaretli gelmez (eskiden hepsi
"var" gelirdi ve son yoklama sanılıyordu). Seçili tarihte başka oturumun
kaydı varsa tarih son ders günü (boşsa) ya da bugün olur, kayıtlıysa boş
kalır; kaydetmede tarih boşsa uyarı, başka oturumun kaydının üstüne
yazılacaksa onay sorulur. Oturum listesinde kaydı olanlar "✓ yoklama
dd.mm.yyyy", olmayanlar "(yoklama yok)" diye işaretli. Tablonun üstünde
canlı sayaç (`#b-ozet`, işaretledikçe güncellenir): var / yok / geç /
izinli / işaretlenmedi, katılım % (var+geç / öğrenci), kazanım için
biliyor / kısmen / henüz değil / bakılmadı ve konu başarısı % (biliyor 1,
kısmen 0,5 sayılır; bakılmayanlar hesaba girmez). Sınıf defteri kartında
da "x geldi, y gelmedi, z izinli (katılım %)" yazar.

**Gelmeyen öğrenci ve aynı gün/hafta iki oturum** (24, 2026-12-19): Ders bitti'de bir öğrenci "Yok" ya da
"İzinli" işaretlenince kazanım kutusu "Henüz değil" olur (`data-oto`, öğretmen elle değiştirirse kalkar,
"Var"a çevrilirse "Bakılmadı"ya döner); kaydederken bu otomatik değer gönderilmez, veritabanı
tetikleyicisi koyar ve `otomatik = true` yazar. Yalnız **değişen** kazanımlar gönderilir. Oturum
seçilince tarih artık değişmez: aynı tarihte başka oturumun kaydı varsa "Bu tarihte Oturum N de
kayıtlı; bu oturum ayrı bir ders kaydı olarak eklenir" notu çıkar ve kayıt ayrı tutulur (eskiden
üstüne yazılır diye onay soruluyordu). Kayıtlı dersler düğmeleri tarih + oturum taşır (`data-o`).
Açık kaydın yanında **Bu ders kaydını sil** (yoklama_al; onay sorar, şubenin oturumu geri alınmaz).
Eski Yoklama ekranı aynı mantıkla tarih + konu kaydını açar ve `sube_id,tarih,oturum_id` ile yazar.
24'ün canlı olup olmadığı `kazanimlar.otomatik` okunarak anlaşılır (`s24()`, `V.s24`); canlı
değilse ekran eskisi gibi davranır. Tahta kurası bugünün bütün kayıtlarını okur (birinde var/geç
olan burada sayılır; 6.4.1).

**Hızlı düğmeler, Tüm işlemler ve Giriş kartları** (2026-12-24): şube satırının altında hep görünen dört düğme vardır: Ders bitti,
Giriş kartları, Öğrenciler, Mesajlar (`hizliIsler`). "Tüm işlemler ▾" üç sütunlu paneldir; her işin simgesi ve kısa açıklaması (`MENU_IS`),
yoklamada bugün alınıp alınmadığı, öğrencilerde sayı yazar. Ok tuşlarıyla gezilir, Esc kapatır.
Giriş kartları ayrı ekrandır (`sekme=kart`, `bolumKart`, izin `sinif_yonet`): sınıf kodu, ada göre arama (Türkçe harf farkı gözetilmez), öğrenci
başına Kopyala ve Yazdır, hepsini yazdır. Baskıda yalnız kartlar çıkar (`kartYazdir`, `#kart-baski`, dikey A4, satırda üç kart). Panel › Bu haftam'da her
şubenin yanında doğrudan bağlantısı vardır (`sinif.html?sube=ID&sekme=kart`).

Şube açılınca ilk bölüm **Ders bitti** (yoklama_al ya da kazanim_gir varsa),
yoksa Öğrenciler.

- **Ders bitti**: tarih + oturum (varsayılan şubenin şu anki oturumu; o
  tarihte kayıt varsa onun oturumu). Her öğrenci için yoklama ve katılım
  (yoklama_al), konu kazanımı (kazanim_gir). **Yoklamayı kaydet** → `ders_bitti` RPC
  (`p_islendi: false`; şube aynı konuda kalır). Kayıttan sonra altta **Konuyu işlendi yap**
  düğmesi çıkar (`islendiKutu`, işlem `konu-islendi`): kaydı işlendi yapar, sinif_yonet varsa
  şube sonraki konuya geçer; ekrandaki son işaretler de kaydedilir. Aynı düğme Yoklama
  bölümünde de vardır (konusuz kayıtta önce konu seçtirir). Unutulursa sonraki derste sarı
  kutuda yine çıkar. Altında o oturumun sınıf
  defteri metni ve Kopyala düğmeleri. Oturum değiştirilince girilen
  yoklama korunur.
- **Öğrenciler**, **Yoklama**, **Konu kazanımı**: ayrı ayrı düzenleme
  (eski ekranlar).
- **Tinkercad bilgileri** (`tinkercad`, sinif_yonet, 2026-12-19,
  `bolumTinkercad`): üstte şubenin Tinkercad sınıf kodu (kaydet, kopyala,
  Tinkercad sınıfı ↗); altta şubenin aktif öğrencileri tek tabloda, her
  birine Tinkercad kullanıcı adı (takma ad) kutusu. **Tümünü kaydet**
  yalnız değişen satırları `ogrenci_hesaplari`'na `upsert` eder ve yalnız
  `tinkercad_takma_ad` gönderir (Scratch ve diğer alanlar olduğu gibi
  kalır). **Listeyi kopyala**: sınıf kodu + "Ad (kod): kullanıcı adı"
  satırları. Sekme `ogrenci_hesap` modülü kapalıysa ya da tablo/kolon
  okunamazsa (`V.hesapVar`, `V.tkSubeVar`) gizlenir. Veritabanı değişikliği
  yoktur (alanlar 12'den beri var). Şube ayarlarındaki Tinkercad kodu
  kutusu artık şubenin öğrenci sınıf kodu olmasa da görünür.
- **Sınıf defteri**: şubenin bütün ders kayıtları, yeniden eskiye: tarih,
  oturum, gelen/toplam, işlendi rozeti, kazanım ve etkinlik metni (oturum
  içeriğindeki `notebook`; PostgREST `notebook:icerik->notebook`), tek tek
  ya da hepsi birlikte kopyalama. Derse başlama tarihinden itibaren haftada
  bir sayılır; **bitmiş** bir haftada kayıt yoksa "bu hafta için ders kaydı
  yok" kutusu çıkar (tatil haftası olabilir).
- **Sunumlar** (sinif_yonet): şubenin dersi için PDF yükleme (başlık,
  oturum, "diğer öğretmenler de kullanabilsin" kutusu), liste, Tahtada aç,
  Paylaş, Sil. Şubenin "Bu hafta" satırında o oturumun sunumu için
  "Sunumum" / "Paylaşılan sunum" düğmesi çıkar.
- Birden çok kurumda ders veren öğretmen için şube listesinde ve başlıkta
  kurum adı yazar; şube açarken kurum seçilir.
- 13: Şubelerim tablosu kuruma göre gruplanır (kurum adı ve türü, şubesi
  olmayan kurum da görünür). İlerleme bölümünde ders günü seçilir ve plan
  takvime göre yazılır. **Takvim planı** sekmesi: haftalar (tarih, Oturum N
  ya da ders yok nedeni, işlendi/kayıtsız/bu hafta/planlı/tatil) ve şubeye
  özel iptal ekleme (öğretmen hastalığı, yağış). Takvim, portfolyo ve
  sunum sekmeleri modül kapalıysa gizlenir.

### 6.5 Öğrenci Scratch bilgileri (`js/ogrenci.js`, 12–13)

- Öğrenci Hesaplarım sekmesinde Scratch kullanıcı adını ve şifresini
  kaydeder; Göster/Kopyala ile bakar.
- **Kim görür**: yalnızca öğrencinin kendisi (sınıf kodu + PIN oturumu) ve
  şubenin kendi öğretmeni. Zümre başkanı, koordinatör, kurum yöneticisi
  göremez. Şifre veritabanında **düz metin** durur (öğrenci bakıp
  hatırlayabilsin diye); bu yüzden PIN 4 hanelidir uyarısı ve gerçek
  e-posta şifresi girilmemesi öğrenciye söylenir.
- "scratch.mit.edu profilimi aç": kullanıcı adını panoya kopyalar ve yeni
  sekmede `https://scratch.mit.edu/users/<ad>/` açar. Giriş yapılmamışsa
  öğrenci sağ üstteki Giriş Yap'a basar, adı yapıştırır, şifreyi yazar;
  sonra kendi profilinde kalır. Başka bir siteden scratch.mit.edu'ya
  otomatik giriş tarayıcı güvenliği gereği **mümkün değildir**.
- `ogrenci_hesap` modülü kapatılırsa sekme gizlenir ve kayıt durur.
- Atölye sekmesinin üstünde de aynı bilgiler bir şerit olarak durur
  (kullanıcı adı ve şifre için Göster/Kopyala, scratch.mit.edu düğmesi),
  böylece öğrenci sekme değiştirmeden şifresine bakar. Modül kapalıysa
  şerit görünmez.

- **Tinkercad kartı** (2026-12-19, `tinkercadKart`): profil başlığında,
  sayaçların altında "🧱 Tinkercad sınıfım" kartı: sınıf kodu (öğrencinin
  kendi kodu yoksa şubenin kodu) ve öğretmenin girdiği kullanıcı adı, ikisi
  için Kopyala, "Tinkercad'e gir ↗" (`tk-hizli`: `tinkercad.com/joinclass/<kod>`
  açar, kullanıcı adını panoya kopyalar). İkisi de boşsa ya da modül
  kapalıysa kart çıkmaz; kart varken başlıktaki eski Tinkercad düğmesi
  gizlenir. Stil `kaynak/build.py` içindeki `.tk-kart`.

### 6.5.1 Kaydet ve Devam et (`js/ogrenci.js`)

- **2026-12-18'den beri** Atölye sekmesinde TurboWarp yerine kendi
  uygulamamız (`blok.html`, 6.6.1) var. **💾 Portfolyoma Kaydet** projeyi
  doğrudan kaydeder (`ogr_proje_kaydet`, `p_tur='diger'`, dosya
  `<başlık>.blok`, içerik JSON'un base64'ü, özet `uygulama:'blok'`).
  Galeride bu kartlar "BLOK" yazar; **▶ Devam et** projeyi indirmeden
  atölyede açar ve sonraki kayıt aynı projenin üstüne yazar
  (`S.devam.blok`). Aşağıdaki maddeler `.sb3` dosyaları için hâlâ geçerli;
  `.sb3` artık Scratch sitesinde açılır.
- **Sınır**: TurboWarp ve scratch.mit.edu başka sitedir. Sitemiz onların
  içine düğme koyamaz, iframe'deki projeyi okuyamaz (tarayıcı güvenliği).
  Bu yüzden kayıt `.sb3` dosyası üzerinden yapılır.
- **💾 Projemi Kaydet**: editörün yanında ve tam ekran çubuğunda. Tam
  ekrandan çıkar, "Projemi Portfolyoma Kaydet" kutusuna kayar ve dosya
  seçiciyi açar. Öğrenci önce editörde Dosya → Bilgisayarına Kaydet yapar,
  inen dosyayı seçer. "Yeni Sekmede Aç" ile çalışan öğrenci de bu sekmeye
  dönüp aynı düğmeye basar.
- **▶ Devam et**: galerideki her `.sb3` kartında ve İncele penceresinde.
  `ogr_proje_indir` ile dosyayı indirir, Atölye sekmesini açar, projenin
  haftasını seçer ve sarı bir yönerge bandı gösterir (Dosya →
  Bilgisayarından Yükle). Bant açıkken kayıt `ogr_proje_kaydet`'e
  `p_proje_id` ile gider: **aynı projenin üstüne yazılır**, öğretmen notu
  ve rozeti kalır, eski dosya hâli silinir. "Vazgeç" yeni proje olarak
  kaydeder.
- **Scratch sitesi bağlantısı**: "Web bağlantısı" türünde
  `https://scratch.mit.edu/projects/<no>` kaydedilirse kartta
  **▶ Devam et ↗** projeyi `.../projects/<no>/editor` adresinde açar
  (`scratchEditorLink`). Veritabanı değişikliği yoktur.
- TurboWarp'ın adresle proje açma özelliği (`project_url`) kullanılmadı:
  dosyanın başka siteye açık bir adresten verilmesi gerekir ve buradan
  doğrulanamadı. İleride Edge Function ile denenebilir (8. Açık işler).

### 6.6 Öğretmen Scratch (`scratch.html`, `js/site.js`)

- Menüde ve başlıkta adı **Scratch** (eskiden "Scratch 3.0"). Öğretmen modu
  açıkken başlıkta **🧩 Scratch** düğmesi görünür (`.tonly`); `scratch.html`
  açılır. Öğrenci girişi gerekmez, öğretmen hesabı yeter; hesabı olmayan ya
  da onaylanmamış kişiye giriş kutusu gösterilir ve atölye yüklenmez.
- Sayfada kendi uygulamamız `blok.html?k=ogt` gömülüdür (6.6.1); öğretmenin
  çalışması o tarayıcıda `da_blok_ogt` anahtarıyla saklanır. Portfolyo
  düğmesi öğretmende görünmez; Bilgisayara Kaydet ile `.blok` indirilir.
- Ders sayfalarındaki "Sitede Scratch Aç" düğmeleri (portfolyoya,
  `sekme=atolye`) öğretmen modunda `scratch.html?oturum=<ders>` olur
  (`daScratchBaglantilari`); öğrenci görünümüne dönünce eski adres geri gelir.
- Öğretmenin kendi scratch.mit.edu kullanıcı adı yalnızca o tarayıcıda
  (`localStorage` `da_ogretmen_scratch`) tutulur; şifre hiçbir yerde
  tutulmaz. Düğme profili yeni sekmede açar ve adı kopyalar (hazır `.sb3`
  dosyaları için). Veritabanı değişikliği yoktur.

### 6.6.0 Gerçek Scratch düzenleyicisi (`scratch3/`)

- **Neden (2026-12-22)**: Fettah "birebir gerçek Scratch gibi olsun" dedi, bu yolu denedi ve aynı gün "gerçek Scratch
  blok atölyesi yerine geçsin, blok atölyesini kaldıralım" dedi. Artık öğrenci Atölye sekmesinde ve öğretmen
  `scratch.html`'de yalnız gerçek Scratch açılır (sayfanın içinde, yeni sekmede değil); seçici kaldırıldı.
  `blok.html` dosyası silinmedi: yalnız eski `.blok` projelerin oynatılması ve "Devam et"i için duruyor
  (2026-12-22'de veritabanında 14 proje vardı, hepsi `.sb3`, `.blok` proje 0; hiçbir kayıt silinmedi).
- **Kaynak**: Scratch Vakfı'nın kendi derlediği düzenleyici, `scratchfoundation/scratch-editor` gh-pages dalı
  `develop/scratch-gui` (npm bu ortamdan kapalı olduğu için kaynaktan derlenmedi). Lisans GNU AGPL-3.0: değiştirilmiş
  hâlinin kodu herkese açık olmalı; depo açık. Ayrıntı `scratch3/OKU.md`.
- **Değişiklikler** (`kaynak/scratch3_hazirla.py <kaynak klasör>` tekrar çalıştırılabilir; `scratch3/index.html` ve
  `OKU.md` elle yazılmıştır, betik onlara dokunmaz): varsayılan projedeki kedi kılıkları Robi ile değişir
  (`kaynak/scratch3_robi.json`, md5 kimlikleri yeniden hesaplanır); kukla/kılık kütüphanesinden kedi, Gobo, Pico,
  Nano, Tera, Giga çıkar (41 kayıt); `onVmInit` içinde `window.daScratchVM` açılır; yalnız Türkçe/İngilizce eğitim
  resimleri kalır. `index.html` menü logosunu bizimkiyle değiştirir (MutationObserver), logoya tıklamayı durdurur,
  `window.Scratch3Api` (kaydet → sb3 Blob, ac(ArrayBuffer), degistiMi, kaydedildi) verir ve üst sayfada
  `daScratch3Hazir(api)` çağırır. Dosya menüsü her yerde Scratch'teki gibidir, "Bilgisayarına kaydet" dosyayı indirir
  (2026-12-30'a kadar portfolyoda "Portfolyoma kaydet" oluyordu); portfolyoya kayıt kendiliğindendir, Ctrl/Cmd+S hemen kaydeder (6.85).
- **Portfolyo** (`js/ogrenci.js`): `sc3Kaydet` projeyi `.sb3` (tür `sb3`, `ozet.uygulama = 'scratch3'`, Kodlama dersi
  olmayanda `ek_ogrenme`) olarak `ogr_proje_kaydet` ile saklar; 2026-12-30'dan beri 5 saniyede bir kendiliğinden (6.85).
  Sayfa yeniden çizilince iframe yeniden yüklendiği için son kaydın kopyası bellekte durur (`S.sc3Yedek`)
  ve yeniden yüklenince açılır; kaydedilmemiş değişiklik varken çıkılırsa tarayıcı uyarır. Galerideki `.sb3` projede "Devam et"
  sormadan sitedeki Scratch'te açar; sonraki kayıt aynı projenin üstüne yazar.
- **2026-12-23 kütüphane hatası (Fettah: "kütüphaneden seçilen kukla eklenmiyor")**: varlık indirme işçisi
  (fetch-worker) kök yoldan `/chunks/...` yüklenmeye çalışıp 404 alıyordu; indirme sözleri hiç bitmediği için kütüphane
  kuklası/dekoru/kılığı/sesi eklenmiyordu (önizleme resimleri `<img>` ile geldiği için görünüyordu). `yol_duzelt`
  (`scratch3_hazirla.py`) yolu göreli yapar ve işçi yüklenemezse işleri normal fetch'e düşürür. `index.html` dili
  Türkçe açar (`?locale=tr`), Paylaş / Proje Sayfası / hesap düğmelerini gizler; `?tani=1` deneme tarayıcısında
  WebGL uyarısını gizler (yalnız tanı için).
- **2026-12-23 deneme oyunu**: sitede kütüphane kuklası + dekor + ses, sürüklenen bloklar, yeşil bayrak, değişken ve
  "Bilgisayarına kaydet" denendi, çalıştı. Ardından: çevirisi hiç olmayan yazılar Türkçe (`TR_EKSIK`, ör. "Bilgisayarından
  yükle"), Sırt Çantası kapalı (Scratch hesabı ister), varsayılan kukla adı "Robi". WebGL'siz tarayıcıda çizici yok,
  sürekli döngüler kare beklemez (yalnız deneme ortamında). `gui.js?v=20261223b`.
- **Bilinen sınırlar**: düzenleyici ~17 MB `gui.js` + parçalar (toplam ~70 MB klasör, ilk açılış yavaş); hazır
  kukla/dekor/ses görselleri çalışırken `assets.scratch.mit.edu`'dan gelir (belediye ağında engellenirse kütüphane
  boş görünür); gerçek telefonda henüz denenmedi.
  Claude'daki kopyaya konmadı (yalnız GitHub Pages).

### 6.6.2 Oynat ve değerlendir (`js/sc-oynat.js`, `js/sc-degerlendir.js`)

- **Neden (2026-12-22)**: Fettah "öğretmen portfolyodaki Scratch projesine tıklayınca oynatma sahnesi açılsın,
  deneme yapabilsin; sistem senaryoyu anlayıp değişkenlere, kuklalara, dekorlara ve betiklere göre öğretmen gibi
  puan versin, bu puan değerlendirme notu olsun" dedi.
- **Oynatıcı**: `scratch3/index.html?oynat=1` düzenleyiciyi sahne tam boy (Redux `SET_PLAYER` + `SET_FULL_SCREEN`,
  depo `window.daScratchStore`, `scratch3_hazirla.py` 3b) açar; sağ altta **🔍 Kodlara bak / ▶ Sahneye dön** düğmesi
  var. Oynatıcıda yapılan değişiklik hiçbir yere kaydedilmez, Dosya menüsü portfolyoya bağlanmaz. Hazır olunca üst
  sayfada `daScratch3OynatHazir(api)` çağrılır (düzenleyici `daScratch3Hazir`; ikisi karışmasın diye ayrı ad);
  `api.json()` projenin JSON'unu verir.
- **Öğretmen** (Sınıf → Portfolyolar): `.sb3` kartında **▶ Oynat ve Değerlendir** penceresi açılır: solda oynatıcı,
  sağda sistemin değerlendirmesi. Dosya `ogrenci_proje_dosya`'dan okunur. Kazanım yetkisi (`kazanim_gir`) olan
  puanı/kazanımı/rozeti/notu değiştirip **Değerlendirmeyi Kaydet** der: mevcut `ogretmen_proje_degerlendir` RPC'si,
  not `Puan NN/100. …` ile başlar, kazanım seviyesi puandan önerilir (70+ Biliyor, 40-69 Kısmen, altı Henüz değil).
  **Ayrı puan alanı (Fettah: "Ayrı alan olsun", 2026-12-22)**: `supabase/34_proje_puani.sql` `ogrenci_projeleri.puan`
  (0-100) ve `puan_ayrinti` (sistem puanı, ölçüt dökümü, boyutlar) ekler; RPC'ye `p_puan`, `p_puan_ayrinti` (verilmezse
  eski puan kalır); `ogr_profil`, `ogt_ogrenci_profil`, `yon_ogrenci_detay` proje listesine `puan` koyar. Kod iki
  durumda da çalışır: `puan` sütunu okunabiliyorsa (`V.puanVar`) puan kendi alanına yazılır, not puansız kalır;
  okunamıyorsa (34 canlı değil) eski yol: puan notun başında. Kartlarda ve öğrencinin proje sayfasında
  "Puan NN/100" rozeti görünür. 34 yerel Postgres 16'da iki kez çalıştı ve Fettah'ın onayıyla **canlıya uygulandı** (2026-12-22 06:53 UTC, migration
  34_proje_puani): 14 proje yerinde, puan alanı boş; RPC yalnız `authenticated`; üç liste işlevinin yetkileri aynı.
- **Öğrenci proje sayfası** (`js/ogrenci.js`): `.sb3` projeler sayfada gerçek Scratch oynatıcısıyla oynar. Öğretmen
  öğrenci görünümündeyse altında sistemin değerlendirmesi özet olarak görünür (kaydetmez).
- **Değerlendirici** (`ScDeg.analiz(json)`): tür tahmini (oyun, hikâye, bilgi yarışması, çizim, müzik, animasyon,
  serbest, yeni başlanmış); senaryo cümleleri (kuklalar, dekorlar, hangi tuş hangi kuklayı yönetiyor, "X'e dokununca
  puan artıyor", haber gelince ne oluyor, değişkenler, konuşmalar, bitiş). Kodlama boyutları 0-3: akış kontrolü,
  veri, mantık, etkileşim, paralellik, eş zamanlama, soyutlama (toplam 21). Puan (100): kodlama becerisi 40,
  kuklalar/dekorlar/sesler 15, değişkenler ve veri 10, senaryo bütünlüğü (türe göre) 20, düzen ve özen 15 (boşta
  blok, kukla/değişken adları, açıklama notu, başlangıç ayarı, büyüklük). Güçlü yönler, öneriler ve 500 karakterlik
  not taslağı üretir. Kurallar sezgiseldir; son karar öğretmenindir.
- **Pencereler arası dosya (2026-12-23)**: üst sayfanın `ArrayBuffer`'ı iframe'de başka türdür, Scratch "Non-ascii character in
  FixedAsciiString" deyip açmazdı. `scratch3/index.html` `yerelBuf` baytları kendi penceresine kopyalar. "Hazır" çağrısı da
  düzenleyicinin kendi boş projesi yüklendikten sonra yapılır (`acilisBitti`); yoksa boş proje öğrencininkinin üstüne yazardı.
  Hatalarda neden yazılır ve **Yeniden dene** çıkar; Scratch 75 saniyede açılmazsa uyarır.
- **Bilinen sınırlar**: değerlendirme betiklerin yapısına bakar, oyunu çalıştırıp denemez; gerçek tarayıcıda ve
  belediye ağında henüz denenmedi.

### 6.6.1 Blok Atölyesi: kendi Scratch benzeri uygulamamız (`blok.html`, `js/blok.js`)

- **Neden**: TurboWarp başka siteydi; belediye ağı engelleyebiliyor, proje
  içeriği okunamadığı için kayıt `.sb3` indir-yükle ile yapılıyordu. Kendi
  uygulamamız aynı sitede çalışır, dış servise bağlanmaz.
- **Görünüm (2026-12-21)**: Fettah "gerçek Scratch gibi görünsün" dedi. Düzen, öğrencinin alıştığı blok kodlama
  düzenine çekildi: üstte mavi menü çubuğu, solda **Kod / Kılıklar (sahne seçiliyken Dekorlar)** sekmeleri, renkli
  daireli kategori sütunu,
  ortada açık gri noktalı kod alanı, sağda yeşil bayrak ve kırmızı durdur simgeleri, sahne, altında kukla bilgisi
  (ad, x, y, göster, boyut, yön) ve kukla listesi, sağ sütunda sahne seçimi; seçili kukla mor çerçeve. Kategori
  renkleri alışılmış düzende (`RENK`). Logo, kedi, adlar ve kukla çizimleri yine bizim; Scratch'in logosu ve kedisi
  kullanılmaz. Kılıklar sekmesi `#ba-kilikler`i sol alana açar (`sekmeSec`). Stil `css/blok.css`, kabuk `build_blok`.
- **Palet (2026-12-22)**: Fettah "renk paleti renkli değil" dedi; neden: Blockly kategori simgesini
  `visibility:hidden` ile gizliyordu, renkli daireler hiç görünmüyordu. Artık Blockly'nin kategori araç kutusu
  kullanılmıyor: `aracKutusu()` tek parça **flyoutToolbox** üretir (her kategorinin başında adı, `kategoriler()`
  listesinden), solda kendi HTML sütunumuz `#ba-kat` (`katCiz`) renkli daire + ad gösterir; tıklanınca palet o
  kategoriye kayar (`katGit`, `paletKaydir`), palet kaydıkça seçili daire değişir (`katIzle`, 250 ms). Değişken
  eklenince/silinince palet yenilenir (`aracYenile`).
- **Kalem (2026-12-22)**: `Kalem` kategorisi (`kl_*`): tümünü sil, damga bas, kalemi bastır/kaldır, kalem rengini
  [renkli daire seçici] yap, rengi değiştir (gökkuşağında kaydırır), kalınlığı yap/değiştir. Kalem katmanı
  `kalemTuval` (960×720) dekorun üstünde, kuklaların altında çizilir; `R.git` kalem aşağıdaysa çizgi çeker. Kalem
  durumu çalışma anına aittir, projeye kaydedilmez; proje açılınca katman temizlenir; kopya kalemi devralır.
- **Çizim düzenleyicisi (2026-12-22)**: istek kutusundaki "kendi karakterini tasarlama" önerisi için. Kılıklar
  (sahnede Dekorlar) sekmesi solda kılık listesi (`#ba-kl-liste`; 🖌 çiz, 🔍 kütüphane, ⤒ resim yükle), sağda
  `js/blok-boya.js` (`BlokBoya.ac`): fırça, silgi, doldur, çizgi, daire, dikdörtgen, yazı; dolgu/kenar rengi (hazır
  renkler + renk/doygunluk/parlaklık kaydırıcıları, "renk yok"), kalınlık, geri/ileri al (Ctrl+Z). Çizim 960×720
  tuvalde, sonuç 1 kat PNG; kuklada boş kenarlar merkezden eşit kırpılır (kukla yerinden kaymaz), dekor 480×360.
  Her çizgiden sonra kılığa yazılır (`boyaGuncelle`, `boyaSon` ile kendi yazdığını yeniden yüklemez). Kukla
  seçiminde "Kendin çiz" boş kuklayla Kılıklar sekmesini açar.
- **Kütüphane (2026-12-22)**: `js/blok-varlik.js`'e 19 yeni kukla (Kedi, Köpek, Ayı, Tavşan, Kurbağa, Penguen,
  Kelebek, Güvercin, Dinozor, Ali, Ece, Uzaylı, Hayalet, Ağaç, Bulut, Güneş, Ev, Elmas, Başla Düğmesi; hayvan ve
  insanlar 2 kılıklı) ve 6 dekor (Oda, Orman, Şehir, Sınıf, Gece, Kış) eklendi; hepsi bizim çizimimiz. Kuklaların
  `tur` alanı var (hayvan / insan / fantastik / nesne); kukla seçme penceresinde süzgeç ve arama (`modalSuz`).
  Eski 12 kukla ve 7 dekor aynı sırada durur (kod `V.KUKLALAR[0]` ve `[10]`a bakar).
- **Sesler (2026-12-22)**: üçüncü sekme **Sesler** (`#ba-sesler`, `sesCiz`): kuklanın (ya da sahnenin) kendi sesleri;
  🎤 mikrofonla kayıt (MediaRecorder, en çok 10 sn; iframe'lere `allow="microphone"` eklendi), ⤒ dosya yükleme
  (en çok 1,5 MB), ad değiştirme (bloklardaki ad da değişir), dalga görüntüsü, hazır seslerin önizlemesi. Projede
  `sesler: [{ad, src: data:audio/...}]` (en çok 20; `sesleriDuzelt` yalnız data: ses adresi kabul eder). Bloklar:
  "%1 sesini başlat" ve "%1 sesini sonuna kadar çal" (`DN('SES','ses')`: önce kendi sesleri, sonra hazır sesler;
  eski projelerdeki bip/zil… değerleri aynen çalışır). Kendi sesi `R.sesCal` ile WebAudio'da çözülüp çalınır.
- **Oynatıcı** (`blok.html?oynat=1`): yalnız sahne, bayrak ve durdur; tarayıcıya yazmaz (`OYNAT`), hazır olunca üst
  sayfada `daBlokOynatHazir(api)` çağrılır (öğrencinin proje sayfası, 6.22). `BlokAtolye.kapak()` sahnenin 200×150
  JPEG küçük resmini verir (portfolyo kapağı).
- **Parçalar**: blok düzenleyici Blockly 12.5.1 (`js/blockly/`, Apache-2.0,
  değiştirilmedi). Blokların hepsi, derleyici, çalıştırıcı, sahne, sesler ve
  arayüz `js/blok.js`'te bizim yazdığımız koddur. Kukla/dekor görselleri
  `js/blok-varlik.js`'te kendi çizdiğimiz SVG'lerdir; Scratch'in logosu,
  kedisi ve görünümü kullanılmadı, renkler ve adlar farklıdır.
- **Bloklar** (Türkçe): Hareket, Görünüm, Ses, Olaylar, Kontrol, Algılama,
  İşlemler, Değişkenler. Sahne seçiliyken Hareket ve kukla bloklarının bir
  kısmı gizlenir. Kılık, dekor, kukla ve mesaj menüleri projeden gelir
  (`field_dinamik`); "Yeni mesaj…" ad sorar.
- **Çalıştırma**: blok JSON'u üretici (generator) fonksiyona derlenir
  (`new Function`, yalnızca sabit parçalar + `JSON.stringify` ile kaçışlanmış
  değerler). Her betik bir iplik; saniyede 30 adım, döngüler her turda ve
  beklemeler süre dolana dek sıra verir. ▶ Başlat, tuş, kuklaya tıklama,
  mesaj, kopya olarak başlama olayları; kopyalar (en çok 300); piksel
  düzeyinde değme denetimi. Koordinatlar Scratch'teki gibi: orta (0,0),
  sahne 480×360, yön 90 = sağ. Kod alanındaki bir yığına tıklamak onu
  çalıştırır, yine tıklamak durdurur.
- **Proje**: JSON (`.blok`). `{surum, ad, sahne{dekorlar, dekor, bloklar},
  kuklalar[{id, ad, kilikler, kilik, x, y, yon, boyut, gorunur, donus,
  bloklar}], degiskenler[{id, ad, deger, goster}], mesajlar}`. Resimler
  yalnızca `data:image/...` olabilir; dosyadan açarken başka adresler kabul
  edilmez (`projeDuzelt`). Yüklenen resim en çok 480×360'a küçültülür.
- **Saklama**: her değişiklikte tarayıcıya (`localStorage`
  `da_blok_<k>`; öğrenci `k=ogr-<öğrenci id>`, öğretmen `k=ogt`). Üst sayfa
  her yeniden çizimden önce `BlokAtolye.sakla()` çağırır (iframe yeniden
  yüklenince iş kaybolmasın).
- **Üst sayfa ile bağ** (aynı köken): uygulama hazır olunca
  `parent.daBlokHazir(BlokAtolye)` çağırır. `BlokAtolye.portfolyo(fn, etiket)`
  portfolyo düğmesini gösterir; `ac(proje)`, `proje()`, `ozet()`,
  `portfolyoKaydet()`.
- **Sınırlar**: Scratch `.sb3` dosyaları bu uygulamada açılmaz (bağlantıları
  Scratch sitesine verilir). Kalem, liste, kendi bloğunu yapma, ses kaydı
  yok (8. Açık işler).

### 6.7 Öğrenci–öğretmen mesajlaşması ve kurum kilidi (14, `js/ogrenci.js`, `js/sinif.js`, `js/hesap.js`)

- **Kim kiminle**: öğrenci yalnızca kendi şubesinin öğretmeniyle yazışır.
  Öğrenciler birbirine 24 ile ayrı bir yerden yazar (6.7.1). 29 ile öğrencinin gönderdiği metin ve dosya güvenlik
  süzgecinden geçer (6.21). Zümre başkanı, koordinatör ve kurum
  yöneticisi mesajları göremez (KVKK). Tablolara doğrudan erişim yoktur;
  her şey `SECURITY DEFINER` RPC'lerle olur.
- **Nereden açılır (bulunurluk)** (2026-12-18): öğretmende sol menüde
  **Öğrenci mesajları** → ayrı sayfa `mesajlar.html` (yoklama, kazanım vb.
  yok; yalnız mesajlaşma). Üst çubukta sağda **zil** (okunmamış sayısı),
  panelin Öğretmen rolündeki "Öğrenci mesajları" bölümü (son 10 yazışma,
  "Aç" → `mesajlar.html?sube=ID&ogr=OGRID`). Öğrencide profil başlığında
  **💬 Öğretmenime Yaz** ve sol menüde "Öğretmenime yaz". Eski
  `sinif.html?sekme=mesaj&sube=&ogr=` bağlantıları `mesajlar.html`'e
  yönlenir; Sınıflarım İşlemler > Mesajlar da o şubeyle bu sayfayı açar.
  Sınıflarım'ın üstündeki mesaj kutusu kaldırıldı (zil onun yerini aldı).
  Önizlemede (rol önizlemesi) mesaj sayfası bilgi notu gösterir, çünkü
  özet gerçek kişinindir.
- **Mesajlar sayfası** (`js/mesaj.js`): üstte **Şube** açılır menüsü
  (birden çok kurumda kuruma göre gruplu, seçenekte "N yeni"), solda arama
  kutusu ve öğrenci listesi (baş harf rozeti, son mesaj, saat, okunmamış
  sayısı; okunmamışlar en üstte, sonra son yazışma), sağda sohbet: gün
  ayraçlı balonlar, kendi mesajında "✓ Gönderildi / ✓✓ Görüldü", dosya
  indirme, altta yazma kutusu (Enter gönderir, Shift+Enter alt satır, 📎
  dosya, gönder düğmesi). Seçim adrese yazılır (`?sube=&ogr=`), yenilemede
  aynı yazışma açılır. Ekran bir kez kurulur, parçalar ayrı güncellenir
  (yazılan metin yenilemede kaybolmaz). Telefonda tek sütun, "←" ile
  listeye döner. Veri yalnız 14'ün RPC'leri; yeni SQL yok.
- **Zil** (`js/site.js` `daZilKur/daZilSay/daZilTikla`): `header.top
  .tctl` içine JS ile eklenir (build değişmedi). Öğretmen: tek yazışmada
  yeni mesaj varsa tıklayınca doğrudan o yazışma açılır; birden çoksa kısa
  liste (en çok 8, "Tüm mesajlar"); yoksa mesajlar sayfası. Öğrenci:
  `portfolyo.html?sekme=mesaj`. Hiç öğrencisi olmayan hesapta zil çıkmaz.
  Okunmamış sayısı sekme başlığına da yazılır: "(3) …".
- **Öğrenci**: portfolyoda **💬 Öğretmenime Yaz** sekmesi. Metin (en çok
  2000 karakter) ve isteğe bağlı tek dosya. Dosya türleri: pdf, png, jpg,
  jpeg, gif, webp, sb3, sb2, stl, txt, docx, pptx, xlsx; dosya başı 3 MB.
  Sınır: 10 dakikada 20 mesaj, günde 10 dosya. Okunmamış öğretmen mesajı
  sekme rozetinde görünür.
- **Öğretmen** (eski, 2026-12-18'e kadar): Sınıflarım'da **Mesajlar**
  sekmesi (kod `js/sinif.js`'te duruyor ama artık açılmıyor). Solda öğrenci listesi (okunmamışlar), sağda konuşma; telefonda
  tek sütun, "← Liste" ile döner. Dosyalar indirilir.
- **Canlı değil**: Realtime kullanılmadı. Mesajlar sayfası 10 saniyede,
  zil her sayfada 30 saniyede bir (sekme görünürken) yeniler; öğrencinin
  portfolyo sohbeti 20 saniyede bir.
- Dosyalar şimdilik veritabanında base64 (`mesaj_dosya`); depolama alanı
  kullanılmaz. Boyut 5.5 kotası içinde izlenmeli.
- `mesaj` modülü panelden kapatılırsa sekmeler gizlenir, gönderim durur.
- **Kurum kilidi**: girişte kurum seçimi zorunlu. Liste yalnız seçilen
  kurumdaki sınıf koduyla gelir; kurum değişince liste sıfırlanır. 14 ile
  `ogr_giris` de şubenin kurumunu denetler, yani sınıf kodu doğru olsa bile
  yanlış kurumla giriş sunucuda da reddedilir.
- **Geriye uyum** (14 öncesi için kaldı): `ogr_giris` üç
  parametreyle bulunamazsa (PGRST202) iki parametreyle denenir; mesaj
  RPC'leri yoksa öğrenci "Mesajlaşma çok yakında açılacak." görür,
  öğretmende Mesajlar sekmesi çıkmaz.

### 6.7.1 Öğrenciler arası mesaj (24, `js/ogrenci.js`, `js/mesaj.js`)

- **Öğrenci**: portfolyoda **👥 Sınıf Arkadaşlarım** sekmesi (okunmamış rozetli). Solda kendi
  şubesindeki aktif arkadaşlar (son mesaj, okunmamış), sağda yazışma; yalnız yazı (en çok 1000
  karakter), dosya yok. Sınır: 10 dakikada 20, günde 200 mesaj. Üstte "Öğretmenin bu mesajları
  görebilir", altta kibarlık uyarısı. 20 saniyede bir yenilenir. Öğrenci görünümünde (6.13) sekme
  yoktur.
- **Kim kiminle**: yalnız aynı şubedeki iki aktif öğrenci (`arkadas_mi`). Başka şubeye yazamaz,
  okuyamaz. Öğrenci şubeden çıkarılınca (pasif) yazışma kapanır.
- **Denetim: yalnız zümre başkanı** (29, Fettah'ın isteği 2026-12-21: "öğrenciden öğrenciye olan mesajları
  öğretmen görmesin, sadece zümre başkanı görsün"). `mesajlar.html?denetim=1` (sol menü Denetim › **Mesaj denetimi**,
  panelde Zümre başkanı › Öğrenciler ve mesajlar, mesajlar sayfasında **Öğrenciler arası mesaj denetimi** düğmesi):
  şube seç (`zb_arkadas_subeler`: 7 günlük mesaj ve engel sayısı, çevrimiçi sayısı), son 300 mesaj, **Kaldır / Geri
  getir** (işlem kaydına düşer) ve **Engellenen denemeler** (`zb_mesaj_engelleri`). Kapı `arkadas_denetcisi_mi`:
  `zumre_gor` + şubenin dersi kendi zümresinde, ya da tam yetkili. Şubenin öğretmeni, koordinatör ve kurum yöneticisi
  görmez. Şubesi olmayan zümre başkanı sayfayı doğrudan denetimde açar. Öğrenci sekmesinde "Bu mesajları zümre başkanı
  denetleyebilir" yazar.
- Modül `arkadas_mesaj` panelden kapatılabilir; kapalıyken sekme gizlenir, gönderim durur.

### 6.8 Mobil görünüm (`css/site.css`)

- 640px altında: üst çubuk sarılır, ekmek kırıntısı tek satırda yatay
  kayar, giriş kutuları 16px (iOS yakınlaştırmasın), panel sekmeleri
  yatay kayar, kartların iç boşluğu azalır, gömülü editör 72vh,
  `html, body` yatay taşmayı keser; resim, video ve iframe genişliği
  ekranı aşmaz.
- 2026-12-21 (Fettah: "mobil görünüm menüler taşmasın"): 640px altında üst çubuk iki satır (ekmek kırıntısı alt
  satırda), "İstek ve öneri" yalnız ampul simgesi (çizgi simge, `--ik-fikir`), öğretmenin "🧩 Scratch" kısayolu gizli (sol menüde var), 380px altında
  geri/ileri okları gizli. Portfolyo sekmeleri ikişerli dizilir. Mesajlar üst çubuğunda şube seçici tam satır.
  Takvim penceresi telefonda daha dar kenar boşluklu, form iki sütun (380px altında tek). Blok Atölyesi 900px altında
  menü çubuğu sarılır.

### 6.9 Robotik adım adım akış (`kaynak/build.py` `sprite_guides_html`)

- Kukla/sahne rehberleri üç adımda sıralanır: **1. Kuklaları ekle ve
  hareket ettir** (değişken yok, ilk başarı), **2. Sahneyi ve dekorları
  kur** (dekor geçişi, duvar rengi, kazanma/kaybetme), **3. Değişkenleri
  ekle** (puan, süre, can). Değişkeni olmayan derste 3. adım yoktur.
- Blok adımı: değişken bloğu ya da `(DEĞİŞKEN)` geçen blok → 3; dekor
  geçişi, renk denetimi → 2; geri kalan → 1. Kartın kendi adımından sonraki
  bloklar soluk ve kesik çizgili gösterilir, üstünde "N. adımda" yazar.
  Bir betikte anlamlı blok kalmıyorsa betiğin tamamı o adıma kayar.
- Öğrenci robotik sayfaları ve `robotik-yeni` taslağı değişmedi.
- Oturum 14 bu sırayı kullanmaz, akışı kendi verisindedir (6.9.2).

### 6.9.2 Akışını kendi veren oturum: Oturum 14 (`kaynak/build.py` `akis_html`, `akis_adimi`, 2026-12-31)

Fettah'ın isteği: önce değişkenler ve sahne betikleri gelsin, yeni kod soluk değil yanında "Yeni kod bloğu" yazsın, anlatım çocuğa
ne yapacağını ve neden yaptığını söylesin. Şimdilik yalnız `robotik-14`; 6-13 ve 15 eski sırayla (6.9) çalışır.

- **Açılışı**: `robotik_ornekler_data.py`'de bir `guides` kaydında `"asama": {no, baslik, metin}` varsa oturum akışlıdır; kartlar yazıldığı
  sırayla dizilir, 6.9'un sıralaması ve soluk bloğu uygulanmaz.
- **Kart alanları**: `yap` (numaralı işler), `dene` (bayrağa basınca ne görülmeli), `gorsel` (kartın içinden inen dosyalar), `tablo`, `ayarlar`
  (`boyut`, `konum`), `nedenler`. Oturumda `amac` ("Bu projeyi neden yapıyoruz?"), `assets_not`, `ornek_notu`.
- **Yeni blok**: betik satırının 4. değeri `True` ise `render_blocks` blok ya da C bloğun yanına `.sb-yeni-et` koyar. Aynı adlı betik kart kart
  büyür; son hâlleri sayfanın altındaki "Bütün kodların son hâli" kutusunda ve tahtada kullanılır.
- **Dosya adı = kukla/dekor adı**: Scratch adı dosyadan alır. `assets` kaydındaki `indir`, inen dosyanın adıdır (`Araba.png` → Araba); kod bu adı arar.
- **Öğrenci adımı** `.sakis`: solda anlatım, sağda resim ve kod, küçültülmez kaydırılır (`daSigdir` atlar). "Dinle" işleri ve Dene satırını da okur.
- **Bağlı veriler**: konu sınavı (canlı `sinav_sorulari`) ve `anlama_data.py` şu değerleri sorar; biri değişirse hepsi değişir: 0.01 saniye,
  3-2-1 sırası, x -90..90, y < -175, 100 puan, 3 can. `anlama_data.py`'deki `adim`, öğrenci sayfasının adım numarasıdır.
- **Düzeltilenler**: ayının 2. kostümü pakette yoktu; ayı ve muz dosyası çizimden küçüktü (ayı kesiliyordu); bitiş ekranlarının yazısı sahnenin dışındaydı;
  yol dekorları 413 piksel yüksekti (altta beyaz şerit); kod `Kukla1` arıyordu, yüklenen kukla `kukla_araba` oluyordu; kod 0.05, anlatım 0.01 saniye diyordu;
  `Puan = 100` iki muz aynı karede yakalanınca kaçıyordu (99 → 101), `Puan > 99` oldu.
- **Deneme** (sitedeki gerçek düzenleyicide): dosyalar yükleme düğmelerinden yüklendi, sayfadaki bloklar birebir Scratch bloğuna çevrilip oynatıldı:
  başlangıç, yol sırası, dört tuş, iki kostüm, hızlar, can, puan, iki bitiş ekranı, yeniden başlama. Gerçek sınıfta ve öğrenci girişiyle denenmedi.
- **Öbür oturumlarda duran aynı kusurlar**: soluk blok ve kukla önce sırası 8-13 ve 15; bitiş ekranında yazı yok ya da kesik 9, 11, 12, 15; pakette
  tek kostüm (kod "sonraki kostüm" kullanıyor) 6, 7, 13; kesilen kukla 6 (ayı, güvercin) ve 15 (güvercin).

### 6.9.1 Çocuk Üniversitesi 4 yıllık yol paneli (`kaynak/build.py` `yol_html`)

- `data.COCUK_UNI_YOL`: 1. yıl 4. sınıf Dijital Dünya 101, 2. yıl 5. sınıf
  Tasarım Odaklı Düşünme, 3. yıl 6. sınıf ölçülü model ve test, 4. yıl
  7. sınıf proje tasarımı. Oturum sözlüğünde `"yol"` metni varsa öğretmen
  oturum sayfasında (öğrenci köşesinden sonra) "4 yıllık yolda bu ders"
  paneli çıkar; o dersin kartı vurgulanır, altında "Bu oturum neyi
  hazırlıyor?" yazar. `yol` alanı olmayan oturumlarda panel yoktur
  (`tasarim-12` ve `tasarim-13` ve sonrası). Stil: `css/site.css` `.yol-list`, `.yol-bu`.

### 6.4 Sunum (PDF → tahta)

- **Neden PDF**: tarayıcı PowerPoint (.pptx) dosyasını kendisi gösteremez.
  Dönüştürmek için sunucu ya da ücretli bir servis gerekir (ücretsiz plan
  dışında). Öğretmen PowerPoint'te Dosya > Farklı Kaydet > PDF yapar;
  slaytlar aynen görünür, animasyon ve ses PDF'e geçmez. .pptx seçilirse
  site bunu açıklar ve yüklemez.
- **Yükleme** (`sunumYukle`): uzantı/tür ve 50 MB denetimi → dosyanın
  `%PDF-` ile başladığı ve pdf.js ile açıldığı denetimi (sayfa sayısı
  buradan) → Storage'a `<uid>/<uuid>.pdf` → `sunumlar` satırı. Satır
  yazılamazsa dosya geri silinir. Silmede önce dosya, sonra satır.
- **Gösterim** (`initSunum`): satır RLS ile okunur, dosya indirilir, her
  sayfa bir `.slide.pdfslide` içinde tuvale çizilir; yalnızca açık sayfa ve
  iki komşusu çizilir, pencere boyutu ya da tam ekran değişince yeniden.
  Gezinme, kalem, süre sayacı `initBoard`/`initTools` (diğer tahta
  sunumlarıyla aynı). Süre sayacı 60 dakikadan sonra `s:dd:ss` gösterir
  (`.tpanel.uzun` yazıyı küçültür); "+1 dk" en çok 9:59:59'a kadar ekler.
- **Ortak PDF ekranı** (`sunumEkrani`, 2026-12-24): `sunum.html` (öğretmenin yüklediği) ve `oku.html` (sitenin kitabı `?d=kitap#16`,
  sınıf sunumu `?d=sunum`; liste `OKU`) aynı kodu kullanır. Parmakla kaydırma sayfayı çevirir; yakınlaştırma düğme, iki parmak,
  Ctrl + tekerlek ve `+ - 0` tuşlarıyla %100-%400. Yakındayken tek parmak sayfayı gezdirir, kenardan kaydırınca sayfa çevrilir.
  Kalem açıkken yakınlaştırma ve kaydırma kilitlidir. Tuval en çok 12 milyon piksel (iOS sınırı), uzaktaki sayfaların tuvali boşaltılır.
  Yazdır düğmesi PDF'in kendisini açar.
- **Kaldığı sayfa**: `localStorage` `da_kaldi_<kitap|sunum|sunum id>_<kişi>`; kişi personelde hesap id'si, öğrencide ad + kurum + şube +
  ders, girişsizde `z`. Yalnız o tarayıcıda geçerlidir, cihazlar arasında taşınmaz. Adreste `#sayfa` varsa o açılır.
- **Güvenlik**: pdf.js `isEvalSupported: false` ile açılır (PDF yazı
  tiplerinden kod üretimi kapalı). Kova gizlidir; bağlantıyı bilen ama
  yetkisi olmayan açamaz.
- **Kota**: ücretsiz planda toplam 1 GB. Panelde Sistem satırı ve uyarı
  kutusu doluluğu gösterir. Dolarsa eski sunumlar silinir ya da plan
  yükseltmesi Fettah'ın kararıdır.

### 6.4.1 Tahta kurası: isimle çekiliş (`js/site.js` `initTools`, 2026-12-18)

- **Şube**: canlı ders sürüyorsa onun şubesi; yoksa tahta adresindeki `?sube=` (Sınıflarım ve "Senin haftan"daki
  Tahta sunumu bağlantıları bunu ekler); yoksa bu sekmede son seçilen şube (`sessionStorage kura-sube`, `{id, an}`; seçimden sonra
  başka şubenin dersi başladıysa sayılmaz); yoksa programa göre o an dersi olan şube (`kura_dersim`, 98); yoksa sayfanın dersindeki
  (`tahta-<kod>.html` → `oturumlar.kod`) kendi şubelerinden bugün ders günü olan, sonra bu oturumda olan, sonra ilki.
  Birden çok şube varsa kura kutusunda şube seçici çıkar.
- **Sınıf mevcudu**: şubenin aktif öğrenci sayısı; kutuda salt okunur.
- **Kuraya girenler** (`kura_havuzu(şube)`, 98, 2027-01-02, Fettah'ın isteği: "bir önceki yoklamaya göre asla gitme"). Karar sunucudadır:
  1. **Derse giriş yapan**: o şubenin programdaki dersinden (56) 15 dakika önce ya da ders sürerken giriş yapan. Sabah evden giren sayılmaz.
     30 dakikadan az arayla süren dersler tek derstir, bitişten 10 dakika sonrasına kadar geçer; tatil ve telafi zil ile aynı kuraldır (71).
     Canlı derse katılan her zaman derstedir. Ders saati bilinmiyorsa (şube programda yok ya da canlı ders program dışı saatte) o an sitede olan.
  2. **Bugünün yoklaması** öğretmenin sözüdür, önce gelir: `var`/`gec` giriş yapmasa da çıkar; `yok`/`izinli` giriş yapmış olsa da çıkmaz.
  3. **İkisi de yoksa ad çıkmaz**: "Çek" soluktur, kutu nedenini yazar; basılırsa listeye yeniden bakılır. Bütün sınıf listesine dönülmez (2027-01-02'ye kadar dönülüyordu).
  Önceki günlerin yoklaması ve girişi hiçbir durumda okunmaz.
- **Tazelenir**: kutu açılınca, açıkken 15 saniyede bir ve liste boşsa ya da 30 saniyeden eskiyse "Çek"ten önce (`kTaze`). Sonradan giren eklenir; duran ad ve
  çekilenler silinmez. Bağlantı koparsa eldeki liste kalır. Liste hiç okunamazsa (98 kurulu değilse de) numara kurası açılır ve kutuda yazar.
- **Görünen ad**: `ad_soyad`, yoksa `gorunen_ad`, yoksa kod (Ö01).
  Animasyon: isimler hızlanıp yavaşlayarak döner, tık sesi, çıkan isim
  zıplar, konfeti ve tek bip. Her öğrenci bir kez çıkar; herkes çıkınca
  baştan (`sessionStorage kura-d-<şube>-<gün>`; açık kalan tahtada önceki günün çekilenleri sayılmaz).
- **Kim görür (2026-12-22)**: ⏱ Süre, Kura ve ✎ Kalem yalnız personelde
  (`daTahtaAracGorur`; `initTools` sonundaki `personelAraclari`). Oturum okunana
  kadar hiçbiri görünmez. Öğrenci, girişsiz ziyaretçi, onay bekleyen hesap ve
  **öğrenci görünümü / Şef'in Öğrenci rolü** (6.13) tahta (`tahta-*`), öğrenci adım
  (`ogrenci-*`) ve PDF sunum sayfalarında bu üç düğmeyi görmez. Aynı tarayıcıda
  öğrenci girişi (`da_ogr_token`) açıksa öğretmen oturumu olsa bile gizlidir (ortak
  bilgisayar); öğrenci çıkınca ya da süresi dolunca geri gelir. Akıllı tahtada
  araçlar için öğretmen girişi gerekir.
- **Canlı ders sürerken** kura dersin şubesinden çekilir ve öğrencilerin ekranında da görünür (6.47).
- **Gizlilik**: isimler yalnızca öğretmenin kendi oturumunda, RLS ile
  okunur (`subeyi_gorur_mu`); canlı ders dışında hiçbir yere yazılmaz. Girişsiz ya da şubesiz
  açılışta eski numara kurası (elle mevcut) çalışır.
- **Deneme**: `scripts/kura.sql` (kural ve izinler), `scripts/kura-ekran.js` (tahtada), gerçek girişle `gercek.js`.

### 6.4.2 Tahta kalemi: çizim, yazı, şekil (`js/kalem.js`, `css/kalem.css`, 2026-12-22)

- **Yükleme**: `initTools` içindeki `kalemYukle`, yalnız `daTahtaAracGorur()` doğruysa. Öğrenciye yalnız canlı derste çizimi göstermek için iner (`daKalemIc.ciz`, 6.47).
  Adres `js/site.js`'in kendi `?v=` ekini kullanır; `build.py` `surum("js/site.js")` bu eki kalem dosyalarından da
  hesaplar (yalnız kalem değişse bile önbellek yenilenir). Tahta, öğrenci adım ve `sunum.html` aynı kalemi kullanır.
- **Araçlar**: Kalem (serbest), Düzgün çiz, Şekil (14 hazır şekil, "İçini boya"), Yazı (5 yazı tipi, 7 boy, kalın),
  Taşı (seç, sürükle, büyüt/küçült, sil, renk/kalınlık/yazı değiştir), Silgi, Renk (16 renk + başka renk), Kalınlık
  (7 basamak), Geri al / Yinele (Ctrl+Z / Ctrl+Y), Temizle, Yer (çubuğu alta/üste alır), Kapat. Son seçilen renk,
  kalınlık ve yazı ayarı `localStorage.da_kalem`.
- **Nesne modeli**: her çizgi/şekil/yazı ayrı nesne (`ciz`, `cok`, `elips`, `ok`, `yazi`), değiştirilmez, yenisi yapılır;
  geçmiş nesne listelerinin sırasıdır (150 adım). Silgi elle çizilen çizginin yalnız dokunulan yerini, şekil ve yazıyı
  bütün olarak siler. Alt tuval biten nesneler, üst tuval o an çizilen + seçim + silgi halkası.
- **Düzgün çiz** (`tani`): parmak/kalem kalkınca çizgiyi 96 eşit noktaya böler; düz çizgi, kırık çizgi (L, Z), üçgen,
  kare, dikdörtgen, eşkenar dörtgen, beşgen, altıgen, daire, elips olarak tanır; yataya/dikeye yakın kenarları oturtur.
  Benzemeyeni yalnız yumuşatır. Düzeltme ayrı geçmiş adımıdır: Geri al'a bir kez basınca elle çizilen hâli gelir.
- **Dokunma**: tek işaretçi çizer; ikinci parmak/avuç yok sayılır, kalem ucu gelince süren parmak çizgisi iptal olur;
  kalemin silgi ucu silgi gibi çalışır. Düğmeler 46-58 px.
- Canlı ders sürerken çizim öğrencilere gider (6.47). Bunun dışında hiçbir şey kaydedilmez: slayt değişince silinir (önceki kalem gibi). Kapat yalnız gizler, aynı slaytta yeniden açınca
  çizim durur. Tam ekrana geçince çizim slaytla birlikte ölçeklenir.

### 6.4.3 Kura sorusu: sorunun sonundaki “Kura çek” (`js/site.js` `kuraSor`, 2027-01-02)

- **Fettah'ın isteği**: tahtadaki “Parmak kaldır” soruları kura sorusu olsun; sayfada soru varsa sonunda düğme çıksın, hemen çekilsin.
- **Yazı**: kavram, video ve deneme sayfalarında soru “Kura sorusu:” diye başlar (`kaynak/build.py` `slide_html`, `kaynak/etkinlik/algoritma_tahta.py`).
  Yardım istemek anlamındaki “Takılırsan parmak kaldır” notları değişmedi.
- **Düğme nerede çıkar**: `.hand` soruları, açılış ve günlük sayfasının soru işaretiyle biten büyük sorusu (`.qbig`), “Kura çek” ya da
  “Önce kura çek” diye başlayan not. HTML'de yoktur, `initTools` ekler; yeni sayfada ayrıca bir şey yazılmaz.
- **Ne yapar**: kura kutusunu açar, listeyi bekler ve kutunun kendi “Çek” düğmesine basar. Kimin çıkacağı 6.4.1'dedir; burada ayrı kural yoktur.
- **Kim görür**: 6.4.1 ile aynı (`daTahtaAracGorur`). Canlı derste öğrencinin çerçevesinde (`daIzle`) düğme görünmez ama yeri durur
  (`.ksor.yer`): kalkarsa slayt tahtadakinden başka dizilir, kalem çizimi kayar (6.47).
- Panelden açılan dersin düz sunumunda (`js/ders.js` `tahtaCiz`) araç çubuğu ve kura yoktur, düğme de çıkmaz.
- Deneme: `scripts/kura-soru-ekran.js` (üç ekran boyu, dört ders), canlı dersteki hâli `scripts/canli-tahta.js`.

### 6.18.1 Konu kaynakları öğrencinin konu sayfasında (33, `js/kaynak.js`, sunucu işlevi `mufredat-dosya`)

Fettah'ın isteği (2026-12-22): "Evet, öğrenci görsün". Öğretmenin Müfredat'ta bir konuya eklediği kaynaklar o öğretmenin
şubesindeki öğrenci oturum sayfasını (`<kod>.html`) açınca "Öğretmeninin eklediği kaynaklar" kutusunda görünür. Tahta ve
adım adım öğrenci sayfası bu işin dışında.

- **Kural** (`kaynak_ogrenciye_acik`): kaynak bir oturuma bağlı, oturumun dersi öğrencinin şubesinin dersi, kaynağı ekleyen
  o şubenin öğretmeni, öğrenci aktif, müfredat modülü açık. Öğretmenin "yalnız ben / herkes" işareti öğrenciyi etkilemez:
  başka öğretmenin herkese açık kaynağı öğrenciye gelmez. Ek haftaya (oturumsuz) bağlı kaynak konu sayfasında yok.
- **Sayfa**: `build.py` `kaynak_panel` boş ve gizli `<section id="konu-kaynak" data-konu="<kod>">` koyar, `js/kaynak.js`
  `daKonuKaynak()` doldurur. Öğrenci (`da_ogr_token`) → `ogr_konu_kaynaklari`; öğrenci görünümündeki personel → `dahazir`
  sonrası `ogt_ogrenci_konu_kaynaklari`; girişsiz ziyaretçi ve normal öğretmen için istek atılmaz, kutu gizli kalır.
  Liste boşsa, jeton bitmişse ya da 33 yoksa kutu gizli kalır. Bağlantılar yeni sekmede (`noopener noreferrer`); yalnız
  http(s). Görünüm kurumsal: tür etiketi (YouTube, Site …) ve bağlantı, emoji yok.
- **Yüklenen dosya**: `mufredat` kovası özel, öğrencinin Supabase hesabı yok. Liste dosya yolunu vermez, yalnız `dosya: true`.
  Sayfa `mufredat-dosya` sunucu işlevine `{token, kaynak}` (görünümde `{ogrenci, kaynak}` + personel oturumu) gönderir;
  işlev `ogr_kaynak_dosya` / `ogt_kaynak_dosya` ile kuralı denetler, uygunsa 1 saatlik imzalı bağlantı döner. Resim `<img>`,
  video `<video controls>` olarak gösterilir. `ogr_kaynak_dosya` yalnız `service_role`'e açık.

### 6.19 Öğrenci oturum süresi: 50 dakika, uyarıdan uzatılır (2026-12-20, uzatma 2026-12-23, `js/site.js`, `js/ogrenci.js`, 27, 35)

- **Giriş anı**: `ogrenci.js` PIN girişi başarılı olunca `localStorage.da_ogr_bas`
  (ms) yazar; yoksa site ilk görüldüğü anı yazar. Oturum `DA_OGR_SURE_DK` (50)
  dakikayla başlar.
- **Bekçi** (`daOgrSureKur` / `daOgrSureBak`, her sayfada `initTeacherBar`):
  açılışta, 15 saniyede bir ve sekmeye dönünce bakar.
- **Uyarı ve uzatma** (`daOgrSureUyar`): 5 dakika kala "Oturumun N dakika sonra
  kapanacak. Ne kadar uzatmak istersin?" ve düğmeler: **10, 20, 40 dakika**,
  "Şimdi değil". Seçince `ogr_sure_uzat` çağrılır, yeni bitiş
  `da_ogr_bitis` = `<bas>|<bitiş ms>` yazılır (başka girişten kalmışsa sayılmaz).
  Uyarı, öğrenci cevap verene kadar her sayfada yeniden çıkar
  (`da_ogr_uyari` = cevaplanan bitiş); uzatılan sürenin sonuna 5 dakika kala
  yeniden gelir. Başka sekmede cevaplanınca buradaki de kapanır (`storage`).
- **Üst sınır**: girişten en çok **120 dakika** (3 ders × 40 dk). Sınıra
  yaklaşınca seçenekler kısalır (ör. 10, 20, 30); sınır dolunca uyarı bunu söyler,
  öğrenci oturum kapanınca yeniden giriş yapar.
- **Seçenekleri ya da üst sınırı değiştirmek**: yalnız veritabanındaki
  `ogr_sure_ayar()` işlevi (35); site listeyi `ogr_sure_durum`'dan okur. Giriş
  süresini (50) değiştirmek için `ogrenci_oturumlari.bitis` varsayılanı ve
  `DA_OGR_SURE_DK` birlikte değişir.
- **Ağ yokken** (ya da 35 kurulmamış bir kopyada) uyarı seçeneksiz, eski hâliyle çıkar
  ("Çalışmanı şimdi portfolyona kaydet", Tamam).
- **Süre dolunca** (`daOgrSureDoldu`) `ogr_cikis` çağrılır, `da_ogr_*` anahtarları
  silinir, `portfolyo.html?sure=1` açılır ve giriş ekranında "Oturum süren doldu" yazar.
- Öğretmenin öğrenci görünümünü (6.13) etkilemez; Scratch iframe'i ana
  sayfanın bekçisine bağlıdır.
- **Veritabanında**: asıl sınır `ogrenci_oturumlari.bitis`tir (`ogr_token_bul`
  `bitis > now()`); saklanmış anahtar bitişten sonra hiçbir öğrenci RPC'sinde işe
  yaramaz. `ogr_sure_uzat` yalnız açık oturumu ve yalnız listedeki süreyi kabul eder.
- **Kapanmadan önce** (`daOgrSureDoldu`) sunucuya bir kez daha sorulur; bilgisayarın saati kaymışsa oturum yanlışlıkla kapanmaz (2026-12-27).
- **Ders sonu** (6.70): öğretmen açtıysa bitiş, dersin bitiş saatini geçemez.

### 6.10 Kurumsal tema ve açılır kapanır sol menü

- **Tema** (`css/site.css` `:root` + sondaki "Kurumsal tema" bloğu):
  lacivert ana renk (`--marka:#0b4f8c`, menü zemini `--yan:#0f2a47`),
  açık gri sayfa, beyaz kartlar, 6–10 px köşe, tek yazı ailesi (Segoe UI /
  sistem). Süslü emoji ve serif başlıklar arayüz çerçevesinden çıkarıldı.
  Yeni renk gerekiyorsa değişkenden al, sabit renk yazma.
- **İçerik genişliği**: `.wrap` ve `.hesap` en fazla 1280 px (eskiden dar ve
  iki yanı boştu).
- **Sol menü** (`js/site.js` → `daYanCiz`): `header.top` olan ve
  `body.boardpage` olmayan her sayfada `<aside id="da-yan">` çizilir,
  `body.yanli` eklenir. Kimin menüsü olduğu `daYanKim()` ile bulunur
  (öğretmen oturumu > öğrenci jetonu > ziyaretçi; oturum gelmeden önce
  `localStorage.da_yan_ogt` ile titreme önlenir). Ders bağlantıları
  derlemenin her sayfaya koyduğu gizli `<nav id="da-dersler">`den okunur
  (`kaynak/build.py` `header()`), öğrenciye yalnız kendi dersi.
  **2026-12-18'den beri:** öğretmen menüsü: Ana sayfa, Panel, **Derslerim**
  (tek bağlantı → `dersplan.html`: önce kurum, sonra ders/şube seçilir,
  sonra dersin planı açılır, 6.11), Sınıf grubu. Ders listesi ve ayrı
  "Hesap › Profilim" grubu menüde yok; hesap tek yerde, menünün altındaki
  ad + fotoğraf kutusu (`profil.html`'e gider) ve Çıkış. Menü kaydırma
  çubuğu gizli (`.yan-nav` yine kaydırılabilir). **Giriş yapılmamışken** sol
  menüde yalnız "Giriş yap" vardır (öğrenci girişi bağlantısı `giris.html`
  içinde); anasayfa ona tanıtım sayfasını gösterir (6.12).
  **Müfredat** (26, 6.18): öğretmen menüsünde Derslerim'in altında (mufredat_duzenle / mufredat_yonet /
  yetki_yonet), yönetim rollerinde ayrı "Müfredat" grubunda (mufredat_yonet, yetki_yonet, zumre_gor, tum_gor,
  kurum_gor; görenler salt okur). İkon `DA_IKON.mufredat`.
  **Kurum › Şubeler** (17): sube_kur / sube_yonet / kurum_yonet / yetki_yonet
  yetkisi olana görünür, `subeler.html`'e gider (4.5).
  Okunmamış mesaj sayısı `daYanSayGetir` ile (öğretmen `ogt_mesaj_ozet`,
  öğrenci `ogr_mesaj_okunmamis`); aynı sayı üst çubuktaki zilde (6.7). Çıkış menünün altındadır.
  Telefonda (≤900 px) menü gizlenir, üst çubuktaki ⋮ ile kayarak açılır.
- **Açılır başlıklar** (2026-12-24, Fettah: "sol menüde açılı menü yap"; `daYanCiz` `grup`): bağlantılar başlıkların içindedir, bir
  anda tek başlık açık durur, bulunulan sayfanın başlığı açık gelir. Kapalı başlık içindeki okunmamış toplamını gösterir
  (`daYanTopla`). İçinde tek bağlantı kalan başlık çizilmez, bağlantı doğrudan görünür. Bu düzen yukarıdaki eski sıraların yerine geçer:
  - Öğretmen: Ana sayfa, Panel, Sınıflarım, Şube ayarları (6.71), İş takibi (başlıksız) · Öğrenci takibi · Ders ve müfredat · Kodlama ve robotik · Oyunlar · Yarışmalar · İletişim · Rolüm (6.72)
  - Yönetim: Ana sayfa, Yönetim paneli (zümre başkanında İdari işler) · Müfredat · Kurum ve kadro · Yarışmalar · Kodlama ve robotik · Takip · İletişim · Rolüm
  - Öğrenci: Ana sayfa · Derslerim · Çalışmalarım · Kodlama ve robotik · Oyunlar · İletişim
- **Menüyü aç/kapat** (2026-12-27, Fettah: "üst menüdeki menü butonu yerine sol menü yanında açılır kapanır bir çıkıntı"; `daYanAcKapa`, `daYanDurum`):
  geniş ekranda (≥901 px) düğme (`.yan-ac`) menünün kenarında, dikey "Menü" yazılı lacivert çıkıntıdır: menü kapalıyken ekranın sol kenarında,
  açıkken menünün sağ kenarında durur. 26 px genişliğindedir, içeriğin 32 px kenar boşluğuna sığar, yazının üstünü örtmez; pencereler ve tam ekran
  (z 45 ve üstü) onu örter. Telefon ve tablette (≤900 px) kenarda yer olmadığı için üst çubuğun başındaki ⋮ olarak kalır. Klavye sırası görünen sırayla
  aynı olsun diye düğme HTML'de yer değiştirir. `body.yan-kapali` menüyü tamamen gizler, logo ve ad üst çubukta en solda durur; menü açılınca aynı yerde
  kalır (`.yan-marka` ölçüsü üst çubukla aynı). **Her sayfa menü kapalı başlar** (2026-12-24), seçim saklanmaz.
  Menü kapalıyken içinde Scratch düzenleyicisi (`.tw-frame`) olan sayfada `.wrap` 1280 px sınırına takılmaz, bütün
  genişliğe yayılır (`scratch.html`, portfolyo Atölye). Telefonda (≤900 px) `body.yan-acik` eskisi gibi çalışır, saklanmaz.
- **Kural**: sayfanın genel gezinmesi yalnız sol menüde; sayfaya özel
  düğmeler üst çubukta ya da içeriğin üstünde/sağında durur. Panelin
  bölüm düğmeleri (Tümü, Sınıflarım, Mesajlar…) artık içeriğin üstünde
  yatay çubuktur (`.pmenu`, `kaynak/build.py`).
- Tahta sayfaları (`tahta-*`, `ogrenci-*`, `sunum.html`) menüsüz kalır.

### 6.12 Tanıtım anasayfası (16, `js/tanitim.js`)

- **Ziyaretçi** (giriş yok, öğrenci jetonu yok): `index.html` sabit
  karşılama ve giriş kutusunu gizler, `#ana-tanitim` içine açık bölümleri
  `sira` sırasıyla çizer: *Karşılama* (başlık, yazı, öğrenci/öğretmen girişi
  düğmeleri), *Tanıtım videosu* (YouTube `youtube-nocookie` gömme ya da
  `tanitim` kovasındaki MP4/WEBM), *Görseller* (galeri), *Başarılar*
  (tarih, görsel, bağlantı), *Verilen dersler* (derlemenin sayfaya koyduğu
  `window.DA_TANITIM_DERSLER`, `ayar.gizli` listesindekiler hariç; ders
  sayfasına bağlantı yok), *Duyurular*. Tablo yoksa, okunamazsa ya da açık
  bölüm yoksa eski karşılama ve giriş kutusu kalır.
- **Önizleme**: girişliyken `index.html?tanitim=1` ziyaretçi görünümünü gösterir.
- **Yönetim**: zümre paneli › "Tanıtım sayfası" (`hesap.js` `bolumTanitim`
  yer tutucu koyar, `ciz()` sonunda `daTanitimYonet` doldurur; olayları
  kendi `data-tn-*` öznitelikleriyle dinler). Bölüm aç/kapa anahtarı,
  ↑↓ sıra, Düzenle (başlık, metin; videoda kaynak seçimi ve dosya yükleme;
  derslerde gösterilecek dersler), öğe ekle / gizle / sırala / sil.
  Görsel tarayıcıda en çok 1600 px JPEG'e küçültülür; dosya adı rastgele
  uuid. Öğe silinince görseli de kovadan silinir.
- **İzin**: okuma herkese (yalnız açıklar; yönetici hepsini görür). Yazma
  ve dosya yükleme/silme `tanitim_yoneticisi()` = aktif ve
  (`tanitim_yonet` ya da tam yetkili). Bölüm `ayar`ı yalnız `kaynak`, `yol`,
  `url`, `gizli` anahtarlarını alır, tetikleyici denetler. Her değişiklik
  işlem kaydına düşer.

### 6.11 Ders planı: Derslerim → `dersplan.html` (`js/plan.js`)

**Seçim** (parametresiz, menüdeki Derslerim): 1. adım kurum kartları (şube
sayısı, dersler, boş şube sayısı; öğretmen üyesi olunan ama şubesi olmayan
kurumlar da) ve şubesi olmayan onaylı dersler; 2. adım `?kurum=ID` o
kurumdaki ders/şube kartları ve Şube ayarları bağlantısı (şube açma, alma,
devir ve silme 2027-01-02'den beri oradadır, 6.71). Tek kurum varsa doğrudan 2. adım. Ders
planında "‹ Derslerim" o kuruma döner.

Yeni tablo yok; 13'teki `takvim_durumu` (5.5) ile `subeler`, `oturumlar`,
`donemler`, `takvim_olaylari`, `takvim_turleri` (20, tür adları) kişinin kendi
RLS kurallarıyla okunur. Şubenin yılı veritabanıyla aynı sırayla bulunur
(şubenin yılı → başlangıcını kapsayan yıl → etkin yıl). Telafi satırı
tabloda "Telafi" etiketiyle durur, dönem haftası sayılmaz; başka ders
gününün telafisi olay listesinde gösterilmez. Sınıflarım › Takvim planı
da telafi satırını etiketler.
- **Üst kart**: ders, şube, kurum, ders günü, başlama tarihi, dönem;
  "Ders bitti / yoklama" (`sinif.html?sube=…&sekme=bitti`), ders sayfası,
  yazdır. Başlama tarihi yoksa Şube ayarları'na yönlendirir.
- **Dersin akademik takvimi: dört düğme** (2027-01-02, Fettah'ın isteği; aynı gün bir öğretmenin isteğiyle sadeleşti, 6.94; `haftaSec`, `haftaDugme`): *Önceki hafta*, *Bu hafta*,
  *Gelecek hafta* yan yana üç ızgara (700 px altında alt alta), her birinde oturum, konu, ders tarihi ve durum. Açılışta bu hafta seçilidir; kart
  seçilince alttaki "Bu konunun işleri" o konuya geçer (`konuyaGec`). Konu adı oturum sayfasını açan bağlantıdır, yoklaması eksik haftada etiket "Yoklamayı gir" bağlantısıdır;
  kartların altında ayrıca ayrıntı çerçevesi yoktur. Haftada iki ders (telafi) varsa kartta ikisi de durur. Tatil haftası nedenini yazar; seçilince işler ondan önceki ya da sıradaki derse geçer. Dördüncü düğme
  *Bütün haftalar* eski tabloyu açıp kapatır: ay ayırıcılı, bu hafta vurgulu, geçmiş soluk, tatil sarı; kapalı gelir, yazdırınca her zaman basılır.
  Dönem haftası = dönem başlangıcının pazartesisinden sayılır. Eski üç kart (bu hafta, anlatma günü, gelecek hafta) kalktı.
- **Haftanın konusu şubeden gelir** (2026-12-31, `daIlerleyenPlan`): takvim haftaları sayar, tatile gelen dersi telafi edip öne geçen
  ya da geride kalan şubede bu sayı sınıftaki konu değildir. Tarihler `takvim_durumu`'ndan, konular şubeden alınır: yoklaması olan
  derste o gün işlenen konu; bu haftadan sonra `guncel_oturum_id` ve sırayla gelenler; yoklaması olmayan geçmiş hafta iki kayıt
  arasındaysa öncekinden sırayla sürer, değilse takvimin konusudur. Hiç "işlendi" kaydı ya da şu anki konusu olmayan şubede plan eskisi gibi takvimdir. Panel ve Sınıflarım › Takvim planı takvimi göstermeyi sürdürür. Deneme: `scripts/ilerleyen-plan.js`, `ilerleyen-plan-ekran.js`.
- **Kaç oturum ilerde** (2027-01-02, Fettah'ın isteği): takvimin cümlesinin başında "N oturum ilerdesin", "N oturum geridesin" ya da
  "Plana uygun" etiketi (`T.ilerde`). Bu haftanın konusu takvimin `plan_no`'suyla karşılaştırılır; ders işlenip `guncel_oturum_id` ilerleyince sayı değişmez.
- **Yoklamasız işlenen konular** (100, `islenen_konular`): siteden önce bir haftada iki konu işlendiyse (gelmeyen öğretmenin dersine girildi)
  buraya yazılır, takvim o haftada ikisini gösterir. Satır yalnız SQL ile girer; yoklaması olan günde yoklama geçerlidir.
- **Takvimdeki tatil ve etkinlikler**: genel, kurum ve şube olayları.

### 6.13 Öğretmenin öğrenci görünümü (18, `js/site.js`, `js/ogrenci.js`, `js/sinif.js`)

Üst sağda artık "Öğretmen modu" rozeti ve "Öğrenci/Öğretmen görünümü"
düğmesi yok; girişli öğretmen ders sayfalarında öğretmene özel kısımları
(`.tonly`) hep görür. Öğrencinin gözünden bakmak için Sınıflarım öğrenci
listesinde her etkin öğrencinin yanında **👁 Profilini aç** var; yeni
sekmede `portfolyo.html?gorunum=<öğrenci id>` açılır.

- **PIN ve öğrenci oturumu kullanılmaz.** Öğretmen kendi oturumuyla 18'deki
  salt okunur RPC'leri (18) çağırır; öğrencinin token'ı üretilmez,
  `localStorage` (`da_ogr_token`, `da_ogr_ozet`) değişmez, öğrencinin kendi
  girişi etkilenmez. Seçim yalnız o sekmede: `sessionStorage.da_gorunum` =
  `{id, ad, sube, ders, kurum}` (`daGorunum`, `daGorunumYaz`, `daGorunumBitir`).
  Personel sayfalarına (panel, sınıf, rapor…) geçilince kendiliğinden biter.
- **Salt okunur.** `js/ogrenci.js` `rpc()` sarmalayıcısı görünümde yazma
  RPC'lerini (`ogr_mesaj_gonder`, `ogr_proje_kaydet`, `ogr_proje_sil`,
  `ogr_hesap_kaydet`, `ogr_cikis`…) hiç göndermez; okuma çağrılarını
  `ogt_ogrenci_*` ve `ogt_mesaj_dosya`ya yönlendirir. Formlar kapalı,
  kaydet/sil/çıkış düğmeleri gizli; Blok Atölyesi'nde "Portfolyoma Kaydet"
  yok (iframe anahtarı `gor-<id>`, öğrencinin kendi taslağına dokunmaz).
- **Görünen**: üstte sarı şerit "X öğrencisinin görünümü · salt okunur" ve
  "Görünümü kapat"; sol menü öğrenci menüsü (o öğrencinin adı ve kurumu),
  müfredat kapısı öğrencinin kendi kurumunun derslerini gösterir; zil ve
  okunmamış sayısı sorgulanmaz. Profilde "Bugün giriş yaptı / henüz
  yapmadı" gerçek yoklamadan okunur.
- **Şef'in Öğrenci rolü** (2026-12-21, 6.1): aynı görünüm sol menü › Rolüm › Öğrenci'den de açılır (öğrenciyi gören
  yönetici, 21'deki `ogrenciyi_gorur_mu`); `daGorunumKapat` önce `da_gorunum_donus`'a bakar, yoksa eskisi gibi
  sekmeyi kapatır / Sınıflarım'a döner.
- **Yetki veritabanında**: başka şubenin öğrencisi, girişsiz kişi ya da
  öğrenci hesabı RPC'den hata alır; sayfa "Öğrenci görünümü açılamadı" der.
  Her açılış işlem kaydına `ogrenci_gorunumu` olarak düşer.

### 6.14 El yazısı talimatlar (2026-12-19): roller, denetim, ödev, mesaj, istek, klavye

- **Rol düzeni (sol menü, `js/site.js` `daYanCiz`)**: rol `localStorage.da_rol`'dan
  (`daRolOku`). Öğretmen rolünde (ya da rol seçilmemişken) menü öğretmenlik işleridir:
  Ana sayfa, Panel, Derslerim, Sınıflarım, Ödev ve sınav, Öğrenci mesajları, Raporlar, Sınıf
  defteri, Scratch, Oyunlar (6.27), Klavye oyunları, İletişim (Ekip mesajları, İstek ve öneri). Yönetim
  rollerinde (zumre, kurum, koordinator, sef, gelistirici) menü idari işlerdir: Ana sayfa,
  Yönetim paneli, Denetim (Ders takibi, Öğretmenler, Şubeler, Raporlar; yetkiye göre), İletişim.
  Birden çok rolü olana menünün altında **Rolüm** bölümü çıkar; tıklanan rol
  `daRolYaz` ile yazılır ve `panel.html#rol` açılır. Tek rolü yönetim olanın rolünü panel
  kendisi yazar (`rolKur`), yoksa ona öğretmen menüsü çıkardı. Rol listesi `paneller` tablosundan
  (`daRollerGetir`, `localStorage.da_yan_roller`; panel `rolKur` da yazar). Panelin
  içindeki "Rolüm" seçme kutusu kaldırıldı, panel başlığındaki "Profilim" düğmesi
  kaldırıldı (profil sol menünün altındaki ad/fotoğraf kutusunda). Yetki yine
  veritabanında; menü yalnız gösterimdir.
- **"Senin haftan"** (`daHaftamCiz`) öğretmen rolünde kendi şubeleri, yönetim rolünde gördüğü bütün şubeler için çizilir (6.38).
- **Üst çubuk**: sağdaki "Öğretmen" düğmesi yerine **İstek ve öneri** (`istek.html`);
  solda logonun yanında **geri / ileri** düğmeleri (`daGezinKur`, geçmiş yoksa geri ana
  sayfaya gider).
- **Öğretmenler (denetim)**: `yon_kurumlar` → `yon_ogretmenler(kurum)` →
  `yon_ogretmen_detay(ogretmen, kurum)` → `yon_ogrenci_detay(ogrenci)`. Kapsam
  `subeyi_gorur_mu` ile süzülür. "Öğrenci görünümünü aç" → `portfolyo.html?gorunum=`
  (6.13; 21 ile şubeyi gören yöneticiye de açık). **KVKK**: öğrenci–öğretmen mesajları
  yalnız şubenin öğretmenine; yöneticiye `ogt_ogrenci_mesajlar` boş liste ve
  `gizli:true` döner, portfolyo "mesajlar gizlidir" yazar.
- **Ödev**: `ogt_odev_kaydet/kaldir/odevler/odev_teslimler/teslim_degerlendir`,
  öğrenci `ogr_odevler`, `ogr_odev_teslim`. Ödev silinmez, kaldırılır. "Tamam"
  denen ödev yeniden teslim edilmez. Modül `odev` (panelden kapatılabilir).
- **Toplu mesaj**: Öğrenci mesajları'nda "Şubeye toplu mesaj" → `ogt_toplu_mesaj`
  (şubedeki her aktif öğrenciye ayrı mesaj). Ekip mesajlarında "Toplu mesaj" →
  `pm_gonder(alicilar[])` (en çok 300). Okunmamış ekip mesajı sol menüde rozet
  (`pm_okunmamis`).
- **İstek ve öneri**: `istek_gonder` (aktif personel), `ogr_istek_gonder`
  (öğrenci, günde 10), `isteklerim`, `ogr_isteklerim`, `istek_listesi`
  (oneri_yonet) ve yanıt için `geri_bildirim_yanitla`. Panelin eski "Öneri ve istek"
  bölümü de aynı tabloyu okur.
- **Klavye oyunları**: Türkçe Q klavye, parmak renkleri, 10 ders, Balon patlat, Hız
  yarışı. Sonuç öğrencide `ogr_klavye_kaydet` (günde 300), yoksa `localStorage.da_klavye`.
  Telefonda klavye küçülür; oyun fiziksel klavye ister.
- **Kura**: `crypto.getRandomValues` ile gerçek rastgele; yeni turda önceki turun ilk
  çekileni ilk sırada tekrar çıkmaz (`kura-ilk-*`); çekilenler listesi iki sütun.
- **Tahta**: slayt içeriği sığmazsa `daSigdir` `--olcek` ile küçültür; görsel
  kutusu küçülmez, üst üste binme kalktı.
- **Yükleniyor**: `kaynak/build.py` `YUK()`; Ders Atölyesi logosu etrafında iki
  dönen halka ve parıltı (`.da-yuk`). Hata yazısı gelince düz yazıya döner.
- **MEB takvimi**: tatiller MEB 2026-2027 çalışma takvimiyle zaten aynıydı; 21 ile
  "1. dönem sonu (22 Ocak)", "2. dönem başlangıcı (8 Şubat)" ve "Kurban Bayramı arifesi
  (15 Mayıs, yarım gün)" eklendi.

### 6.15 Ders takibi ve sınavlar (2026-12-19, 23, `js/takip.js`, `js/odev.js`)

- **Kim**: sol menü (yönetim rolü) › Denetim › **Ders takibi** (`takip.html`); zumre_gor,
  tum_gor, kurum_gor ya da yetki_yonet. Kapsam veritabanında: koordinatör bütün kurumlar,
  kurum yöneticisi kendi kurumu, zümre başkanı zümresinin şubeleri.
- **Özet** (kurum seç, sağ üstte): kutular (şube, öğretmen, işlenen ders/saat, öğrenci/kontenjan,
  ortalama katılım, plandan geride şube, bekleyen yedek) ve şube tablosu: öğretmen, şube · ders ·
  gün, işlenen ders sayısı (yoklama günü) ve saat (× `ders_saati`), son yoklama, şu anki konu,
  **Plan** (takvim_durumu `plan_no` − şubenin oturumu: "N konu geride / ileride / Planda"),
  katılım ve devamsızlık, öğrenci/kontenjan (ayrılan sayısı) ve **öneri** ("N yer boş, yedekten
  alınabilir / yeni öğrenci alınabilir", "Kontenjan aşıldı", "Dolu", "girilmedi"), ödev teslim
  oranı, sınav ortalaması.
- **Şube** (satıra tıkla): üstte özet ve plan rozetleri, sağda "Kontenjan ve ders saati"
  (şube yetkilisi) ve "Yedek öğrenci ekle" (şube yetkilisi ya da şubenin öğretmeni). Sekmeler:
  Konular ve kazanımlar, Öğrenciler (öğrenciye tıklayınca `ogretmenler.html?ogrenci=`),
  Ödevler, Sınavlar, Yedek liste (Şubeye al, Düzenle, Vazgeçti, Listeye geri al).
- **Sınav girişi** öğretmende: sol menü › Sınıf › **Ödev ve sınav** (`odevler.html`), Sınavlar
  sekmesi: Yeni sınav (ad, tarih, en yüksek puan, isteğe bağlı konu), Puanları gir (puan ya da
  Girmedi), Düzenle, Kaldır/Geri getir. 23 canlı değilse sekme "veritabanı güncellemesinden sonra
  açılır" yazar, ödevler eskisi gibi çalışır.
- **KVKK**: öğrenci–öğretmen mesajları bu sayfada yok; yedeğin veli telefonu ve doğumu yalnız
  yedek yazabilene döner. Yedek şubeye alınınca veli telefonu ve not öğrenci kartına taşınır.
- Sınırlar: ayrılan öğrencinin ayrılış tarihi tutulmuyor (yalnız sayı); koordinatör (yalnız
  tum_gor) kontenjan ve yedek yazamaz, gerekirse sube_kur ya da sube_yonet verilir.

### 6.16 Öğrencinin işlenen ve kaçırılan konuları (24, `js/ogrenci.js`)

**Konu seviyesi verisinin kuralları (başka özellikler için, çakışmasın):**
- `kazanimlar` öğretmenin değerlendirmesidir (seviye 1 henüz değil, 2 kısmen, 3 biliyor). Yazanlar:
  `ders_bitti`, Konu kazanımı ekranı, proje değerlendirme ve 24'ün tetikleyicisi.
- `otomatik` sütununu **elle yazma**: `kazanimlar_oto_bayrak` tetikleyicisi her ekleme/güncellemede
  onu yeniden belirler; yalnız `yoklama_kazanim_esitle` içinde (oturum ayarı `da.oto_kazanim = '1'`)
  true olur, başka her yazım false yapar. Yani öğretmenin herhangi bir yazımı otomatik işareti
  "elle verilmiş" seviyeye çevirir ve bu satıra tetikleyici artık dokunmaz.
- Tetikleyici yalnız `otomatik = true` satırları siler; elle verilmiş seviyeyi asla silmez ya da
  değiştirmez. Yoklama satırı eklenince, durumu değişince, yoklama silinince ya da oturumu
  değişince o öğrenci + oturum için yeniden hesaplar.
- **Öğrencinin kendi geri bildirimi** (ör. "anladım / anlamadım") `kazanimlar`'a yazılmamalı:
  öğretmenin değerlendirmesini ezer ve otomatik işareti bozar. Ayrı bir tabloda (öğrenci ×
  oturum, öğrenci token RPC'si ile) tutulup ekranda yan yana gösterilmeli.


- Portfolyo › **Ders & Konu Takibim** sekmesinde **İşlediğimiz Konular** kartı (`ogr_konularim`;
  öğrenci görünümünde `ogt_ogrenci_konularim`). Şubede yoklaması alınmış her oturum: tarih(ler),
  konu ve öğrencinin durumu: **Katıldın** (o oturumun bir dersinde var/geç), **Kaçırdın**
  (yalnız yok/izinli; otomatik "henüz değil" varsa "Bu konuyu henüz bilmiyorsun"), **Sen gelmeden
  işlendi** (o derste listede yoktu). Kaçırılanlarda "Dersi aç, kendin çalış". Üstte "N konu
  işlendi, X katıldın, Y kaçırdın". 24 canlı değilse kart çıkmaz.
- Yönetici Ders takibi (6.15) devamsızlığı yine yoklamadan okur; aynı oturumun iki kaydı olursa
  konu satırında iki tarih görünür. `takip_sube_sayilari.ders_sayisi` yoklama sayısıdır: aynı
  gün işlenen iki oturum iki ders sayılır.

### 6.17 Konu kontrolü: öğrenci öğrenene kadar (25, `js/anlama.js`, `kaynak/anlama_data.py`)

- **Nerede**: öğrenci adım adım sayfasının (`ogrenci-<kod>.html`) son kartı "Son · Konu kontrolü"
  (`#<adım sayısı + 2>`); öğrenci sayfası olmayan oturumlarda (dijital-10, dijital-11) oturum
  sayfasında `#konu-kontrol` bölümü; diğer oturum sayfalarında "Konuyu anladın mı?" bölümü son karta götürür.
  Adres `build.py` `anlama_url`.
- **Akış** (her konu 3 alt konu): her alt konu için **✓ Anladım** / **✗ Anlamadım**. Anladım: yeşil tik ve
  "Aferin". Anlamadım: "Tekrar bak, incele", ayrıntılı açıklama (`a`), örnek (`o`), "Konuya geri dön: Adım N"
  (öğrenci sayfasında o adıma gider) ve **Kendini dene** sorusu (`d`). "Öğrendim" yalnız soru doğru
  yanıtlanınca açılır; yanlışta "başka bir şık dene". **✗ Öğrenemedim**: "Daha basit anlatayım" (`k`) eklenir,
  soru sıfırlanır; döngü öğrenene kadar sürer. İki turdan sonra "Öğretmenin görüyor, yardım edecek" ve
  öğrenci girişliyse "buradan yaz" (portfolyo mesaj sekmesi). Bütün alt konular tamamsa büyük tik:
  "Aferin! Bu konuyu öğrendin." "Baştan kendimi bir daha dene" yalnız ekranı sıfırlar.
- **Kayıt**: öğrenci girişi (`da_ogr_token`) varsa her seçim `ogr_anlama_kaydet` ile yazılır, açılışta
  `ogr_anlama` okunur (sunucu esastır; sunucuda olmayan yerel işaretler sunucuya taşınır). Girişsiz
  öğrenci ve öğretmende yalnız `localStorage.da_anlama_<kod>`; ekranda nedeni yazar. Slayt sayfasının
  ok/boşluk tuşları bileşende slaytı değiştirmez; `daSigdir` bu kartı küçültmez, kart kaydırılır.
- **Öğrenci portfolyosu**: Ders & Konu Takibim'de **Konu kontrolüm** kartı (`ogr_anlamalarim`; öğrenci
  görünümünde `ogt_ogrenci_anlama`): konu başına ✓ "öğrendin" ya da "N kısım kaldı" + **Tekrar incele**.
- **Öğretmen**: Sınıflarım › **Konu kontrolü**. **Yönetici**: Ders takibi › şube ›
  **Konu kontrolü** sekmesi. İkisi de `ogt_anlama_sube` + `daAnlamaRapor`: konu başına rozet (öğrenemedi /
  tekrar bakıyor / herkes anladı), alt konu başına öğrenci adları (yeşil anladı/öğrendi, sarı tekrar
  bakıyor, kırmızı öğrenemedi; `×N` tur, üstüne gelince yanlış sayısı). Öğrenemeyeni olan konu açık gelir.
- **İçerik**: `kaynak/anlama_data.py` (ve `dd_kur.anlama_ekle`) (3 alt konu her oturumda; çocuk diliyle elle yazıldı, oturum
  verisindeki blok adları ve değerlerle uyumlu). Yapay zekâ servisi ya da gizli anahtar yok; her şey
  statik. Alt konunun sırası `parca` numarasıdır: anlamı değişen alt konu sona eklenir. Yeni oturum
  eklenince buraya da 3 alt konu eklenmeli, yoksa o konuda kontrol çıkmaz.
- `kazanimlar`'a yazılmaz (6.16'daki kural): öğretmenin değerlendirmesi ayrı, öğrencinin geri bildirimi ayrı.
- Modül `konu_anlama` panelden kapatılabilir; kapalıyken sekmeler gizlenir, öğrenci işaretleri yalnız
  tarayıcıda kalır. 25 olmayan bir kopyada öğretmen sekmesi "veritabanı güncellemesinden sonra açılır" yazar,
  öğrenci bileşeni yerel çalışır.

### 6.18 Müfredat modülü (26, `js/mufredat.js`, `mufredat.html`)

- **Model**: ana müfredat (`data.py` → `oturumlar`) her kurumda aynıdır ve bu modülle değişmez. Bir kurumda
  bir ders için **kurum müfredatı** oluşturulunca (`mufredatlar`, kurum × ders tekil) o kurumdaki bütün şubeler
  o listeyle ilerler; diğer kurumlar etkilenmez. Hafta (`mufredat_haftalari`) ana müfredattaki bir oturuma
  bağlı olabilir (oturum sayfası, tahta, yoklama ve kazanım o oturumdan) ya da **ek hafta** olur (yalnız
  başlık/açıklama/kazanım yazısı; yoklaması alınır, kazanımı ve sayfası yoktur). **Kapalı** hafta plandan çıkar.
- **Kim**: `mufredati_duzenler_mu(kurum, ders)` = aktif ve (tam yetkili, ya da `mufredat_yonet` +
  dersin zümresi kendi zümresi, ya da `mufredat_duzenle` + dersi onaylı veriyor + kurumun öğretmen üyesi ya da
  o kurumda o derse kendi şubesi var). `mufredati_gorur_mu` = düzenleyen, kurumu gören (kurum yöneticisi,
  koordinatör), zümresini gören, o kurumda o dersin şubesi olan. Yazma modül açıkken (`modul_acik('mufredat')`).
- **Ekran**: üstte kurum seçici; solda kurumun dersleri ("Bu kurumdaki dersler": şubesi ya da kurum müfredatı
  olan; zümre başkanında altta "Diğer dersler"), her kartta durum (Ana müfredat · N oturum / Kurum müfredatı ·
  açık/toplam hafta) ve Salt okunur işareti; sağda dersin üst kartı (Hafta ekle, Ana müfredata döndür ya da
  Kurum müfredatı oluştur / Boş müfredat başlat, Ders sayfası), sayılar, **müfredat notu**, hafta tablosu
  (açık haftalara sırayla Hafta 1, 2…; kapalı satır soluk ve üstü çizili; anahtar Açık/Kapalı; ↑ ↓,
  Düzenle, Altına ekle, Sil), düzenleme formu (başlık, ana müfredattaki oturum, sıra, açıklama, kazanım, araç,
  açık), bu müfredatla ilerleyen şubeler (Ders planı bağlantısı), değişiklik geçmişi (`islem_kaydi`, son 15).
  Adres `?kurum=&ders=`. 26 yoksa "veritabanı güncellemesinden (26) sonra açılır".
- **Plan**: `takvim_durumu` kurum müfredatı varsa her ders haftasına sırayla bir **açık** hafta koyar:
  `hafta.no` bağlı oturumun no'su (ek haftada boş), `hafta_no` (açıklar içindeki sıra), `baslik`, `ozel`;
  `toplam` açık hafta sayısı; `plan_no` plana göre son bağlı oturumun no'su (şubenin `guncel_no`'suyla
  karşılaştırılır); `mufredat: true`, `plan_sira`. Kurum müfredatı yoksa çıktı 20 ile birebir aynı.
  `ders_bitti` "işlendi"de şubeyi listedeki bir sonraki açık ve oturuma bağlı haftaya ilerletir.
  `plan.js` (Derslerim), `sinif.js` (Takvim planı) ve `daTakvimMetin` başlığı ve "Ek hafta"yı gösterir.
  invoker işlevler tabloyu `sube_mufredat_haftalari(şube)` (yalnız şubeyi görene) ile okur.
- **Sınıflarım** (`js/sinif.js`): takvim `mufredat` diyen şubelerin açık haftaları `sube_mufredat_haftalari` ile
  `V.muf`'a alınır. Ders bitti'deki oturum seçici kurum müfredatı sırasıyla gelir ("Hafta N · Oturum M: kurumun
  başlığı"; ek hafta seçilemez satır olarak yerinde görünür; kapalı ya da çıkarılmış oturumlar ayrı grupta, eski
  yoklamaları açılabilsin diye). "İşlendi" kutusundaki sonraki oturum, "şube zaten ileride" karşılaştırması ve
  Şubenin haftası seçicisi (Geri/İleri) aynı sırayı kullanır (`mufH`, `konularSirali`, `konuSira`, `konuEtiket`).
- **Silme**: "Ana müfredata döndür" yalnız kurumun listesini siler; oturumlar, yoklama, kazanım silinmez.
- **Benim müfredatım** (30, 2026-12-21, Fettah: "öğretmen her şeyi ekleyebilsin, ana müfredata kendi ekini yapıp kendine
  göre özelleştirsin"): dersin üst kartında sekmeler **Kurum müfredatı** / **Benim müfredatım** (yöneticide ayrıca
  **Öğretmen müfredatları** seçicisi, salt okunur). Adres `?gorunum=kurum|benim|<id>`. Kendi müfredatı yoksa kopyalanacak
  liste salt okunur görünür; "Kendi müfredatımı oluştur" kurum müfredatını (yoksa ana müfredatı; kapalı haftalar ve ek
  haftalar dahil, ek haftada `kopya_kaynagi`) kopyalar, "Boş başlat" boş açar. Sonra 26'daki bütün işlemler (ekle, sil,
  düzenle, sırala, aç/kapat, not) kendi listesinde; "Kurum müfredatına dön" yalnız listeyi siler (kaynak, soru, tik, yoklama
  kalır). Yalnız sahibi değiştirir (`mufredat_yazma_izni`); kim açabilir: `mufredat_kendim_olusturur` (dersi onaylı veren +
  mufredat_duzenle ya da sinif_yonet + kurumun öğretmen üyesi ya da o kurumda o derse şubesi var; tam yetkili). **Plan**:
  `sube_mufredati(şube)` = şubenin öğretmeninin kendi müfredatı > kurum müfredatı > ana; `takvim_durumu`, `ders_bitti`,
  `sube_mufredat_haftalari` ve Sınıflarım (6.3) değişmeden buna uyar. Şube tablosunda "Liste" sütunu (öğretmenin kendi /
  kurum / ana) ve "İşlendi" sayısı.
- **Hafta anahtarı** (30): oturuma bağlı hafta için `oturum_id`, ek hafta için `coalesce(kopya_kaynagi, id)`
  (`mufredat_getir` → `anahtar`). Kaynak ve tik bu anahtara bağlıdır; böylece aynı oturumun kaynağı ana, kurum ve kendi
  listesinde görünür, kopyalanan ek haftanın kaynağı ve tiki kopyada da görünür.
- **Konu kaynakları** (30): her satırda **Kaynaklar (N)** düğmesi satırın altında panel açar: liste (YouTube ▶, video, resim
  önizlemesi, site, uygulama; ekleyen/herkes bilgisi; kendi kaynağında "Herkes görsün" anahtarı ve Sil) ve ekleme formu
  (tür, ad, bağlantı; resim ve videoda bağlantı yerine dosya). Dosya önce `mufredat` kovasına `<kişi>/<uuid>.<uzantı>` olarak
  yüklenir, sonra `mufredat_kaynak_kaydet`; kayıt reddedilirse dosya silinir. Sınır: resim 5 MB (sayfa), video 50 MB (kova),
  yalnız jpg/png/webp/gif/mp4/webm. Dosya imzalı bağlantıyla (1 saat) gösterilir. Kim ekler: `ders_icerik_ekler_mu` (dersi
  veren, zümrede mufredat_yonet / katalog_duzenle, tam yetkili). Kim görür: `kaynagi_gorur_mu` (ekleyen, tam yetkili,
  zümresini gören, `herkes` ise dersi veren öğretmenler). Silinen kaynağın dosyası başka kaynakta kullanılmıyorsa depodan da
  silinir (`mufredat_kaynak_sil` → `dosya_sil`). Öğrenci, konu sayfasında kendi şubesinin öğretmeninin kaynaklarını görür (6.18.1, 33).
- **Sorularım** (30, 6.20): oturuma bağlı satırda **Sorularım (N)**: bankadaki soru sayısı, "Sınavı önizle", öğretmenin
  kendi soruları (cevap anahtarıyla, Düzenle / Sil) ve form (soru, 2-4 şık, doğru şık, açıklama; boş şıklar atılır, doğru
  şıkkın yeri korunur). Ek haftada konu sınavı olmadığı için yok.
- **İşledim tiki** (30): öğretmenin bu kurumda bu derste şubesi varsa tabloda **İşledim** sütunu ve üstte şube seçici
  (birden çok şubede). Tik `konu_islendi_isaretle(şube, oturum | anahtar, true/false)`; yalnız şubenin öğretmeni (ya da tam
  yetkili). Tikli satır yeşil, konunun yanında ✓; üst kartta "N işlendi (şube)". `konu_islendi_listesi(şube)` şubeyi
  gören herkese (Ders planı ve denetim için hazır, şimdilik yalnız bu sayfa kullanıyor). Yoklama ve kazanıma yazmaz.
- 30 canlıda (2026-12-22). 30 olmayan bir kopyada sayfa eski imzaya (`mufredat_getir(kurum, ders)`) düşer, yeni bölümler gizlenir ve "veritabanı
  güncellemesinden (30) sonra açılır" yazar.

### 6.18.2 Panelden yeni ders ve sıfırdan müfredat (48, `js/mufredat.js`, `js/ders.js`, `ders.html`)

- **Mantık**: eklenen ders de `dersler`, konuları da `oturumlar` satırıdır; bu yüzden şube, yoklama, kazanım, takvim, konu sınavı,
  kaynak ve portfolyo değişmeden çalışır. Fark: `dersler.panelden = true` ve kod `ozel` ile başlar (`ozel<ad>`, konu `ozel<ad>-N`;
  N `konu_sayac`tan gelir ve sıra değişse de değişmez). Durağan sayfası yoktur, `ders.html` veritabanından çizer. `katalog_esitle` dokunmaz.
- **Kim**: `ders_yonetir_mu(zümre)`: `mufredat_yonet` olan kendi zümresinde, tam yetkili her zümrede. Site dersleri (`panelden = false`)
  bu işlevlerle değiştirilemez. Bütün yazmalar `ders_yazma_izni` denetiminden geçer ve `islem_kaydi`na yazılır.
- **Adımlar** (ekranda beş adımlı rehber): ders bilgisi → konular → yayına al → öğretmen → şube. Yeni ders **taslak** açılır
  (`aktif = false, arsiv = false`), yalnız yönetenlerin listesinde görünür. Yayına almak için en az bir konu gerekir.
- **Konu**: başlık, bölüm (`moduller`; yazınca açılır, boşalınca silinir), araç, sıra, kazanım, etkinlik adımları, gerekenler, ödev, ders akışı,
  defter yazısı, öğretmen notu (`ogretmen_notlari`, SQL'de kaçışlanır; öğrenciye gitmez), hazır mı (`durum` hazir/sirada). **Toplu ekle**: satır başına konu,
  `#` bölüm, sütunlar sekme (Excel) ya da `|` ile "konu, araç, kazanım". En çok 200 konu.
- `oturumlar.icerik` tablosu herkese açık okunur; **ders akışı ve defter yazısı gizli değildir**, gizli bilgi yalnız öğretmen notuna yazılır.
- **Kaynak ve soru**: Müfredat'taki paneller kullanılır. Bu derste yönetenin "herkes" işaretli kaynağı bütün şubelerin öğrencisine açılır
  (`kaynak_ogrenciye_acik`); sorular `kaynak = 'ek'` ile bütün şubelere sorulur (`ders_soru_kaydet`).
- **Silme**: şubesi, kaydı, sunumu ya da yüklenmiş dosyası olan ders/konu silinmez; ders arşive alınır (`ders_arsivle`). Silinen konu bir şubenin
  şu anki konusuysa şube sonraki konuya geçer.
- **Bağlantılar**: konu ya da ders adresi elle yazılmaz: `daSayfa(kod)`, `daTahta(kod, şube)`, `daMateryalVar(kod)` (`js/site.js`).

### 6.20 Konu sınavı: Kahoot gibi, öğrenci konuyu ne kadar anladı (28, `js/sinav.js`, `sinav.html`)

- **Nerede**: konu kontrolünün hemen altında mor "Konu sınavı" kutusu (`build.py` `sinav_kutu`): öğrenci adım adım sayfasının
  son kartında, öğrenci sayfası olmayan oturumda oturum sayfasının `#konu-kontrol` bölümünde. "Sınava gir" → `sinav.html?k=<kod>`.
  Portfolyo › Ders & Konu Takibim'de **Konu sınavlarım** kartı (işlenen konular: "Sınava gir" / "Devam et" / ilk ve en iyi yüzde,
  "Tekrar dene"; öğrenci görünümünde düğmesiz, `ogt_ogrenci_sinav`).
- **Kural**: öğrenci girişi gerekir (jeton). Konu kendi şubesinde işlenmeden (yoklaması alınmadan) sınav açılmaz; böylece
  derste Kahoot oynanmadan sorular görülmez. Her denemede bankadan **rastgele en çok 10 soru**, her soruda şıklar karışık.
  Süre soru başına **30 sn**, süre sunucuda ölçülür (sayfa yenilense de sıfırlanmaz; 2,5 sn tolerans). Puan Kahoot gibi:
  doğruya `1000 × (1 − süre/30/2)` (500-1000), yanlış ve süre bitti 0. Her sorudan sonra doğru şık ve açıklama görünür
  (yalnız o soru için, cevaptan sonra). Yarım kalan deneme 3 saat içinde kaldığı yerden sürer, sonra kapanır.
  **Anlama ölçüsü ilk denemenin doğru yüzdesidir** (sonraki denemelerde sorular tanıdık gelebilir); raporlar ilk ve en iyiyi ayrı gösterir.
- **Ekran** (`daSinavSayfa`): lobi (soru sayısı, süre, önceki denemeler, "Önce konuya bak"), soru (Soru N/T, dairesel sayaç,
  puan; büyük soru, 🔊 sesli oku; dört renkli şık ▲◆●■ kırmızı/mavi/sarı/yeşil; klavyede 1-4), geri bildirim (Doğru! +puan,
  üst üste doğru serisi / Yanlış / Süre bitti, doğrusu ve nedeni, "Sonraki soru"), sonuç (büyük yüzde, çubuk, ≥80 / 50-79 / <50
  mesajı, yanlış yapılan sorular ve doğruları, "Konuyu tekrar incele", %80 altında "Konu kontrolünü aç", "Yeniden dene").
- **Öğretmen**: girişli personel aynı sayfada `ogt_sinav_onizle` ile bütün soruları sırayla dener, cevap anahtarını açar; tahtada
  sınıfça oynatılabilir. Hiçbir şey kaydedilmez. Yetki öğretmen notuyla aynı (dersi onaylı veren, zümresini gören, katalog düzenleyen, tam yetkili).
- **Rapor** (`daSinavRapor`): öğretmende Sınıflarım › Öğrenciler › **Konu sınavı**, yöneticide Ders takibi › şube › **Konu sınavı**
  (ikisi de `ogt_sinav_sube` + `ogt_sinav_var`). Şubede işlenen ve sınavı hazır her konu: "Anlama %N" (ilk deneme ortalaması),
  "giren / öğrenci", %50 altı sayısı; öğrenci adları ilk yüzdeye göre yeşil (≥80) / sarı (50-79) / kırmızı (<50), girmeyen kesik
  çizgili; çok deneme yapanda "→ en iyi ×N"; **en çok yanlış yapılan 3 soru** (ilk denemelerde doğru oranı). Öğretmende "Soruları gör, tahtada oynat".
- **Soru bankası** (`sinav_sorulari`): öğretmen notlarındaki 20'şer Kahoot sorusu (`kaynak: kahoot`) ve Kahoot'u olmayan konular
  için 10'ar ek soru (`kaynak: ek`; gizli `sinav_ek/<kod>.json`). Sitedeki konu kontrolü sorusuyla (cevabı `anlama.json`'da açık)
  neredeyse aynı olan soru bankaya alınmaz. Sorular herkese açık depoda yoktur: `kaynak/sinav_sql.py` gizli klasörden
  `28_sinav_sorulari.sql` üretir, tekrar çalıştırılabilir ((oturum, sıra) üstüne yazar, fazlayı pasif yapar, silmez).
  Yeni oturum eklenince ya da öğretmen notundaki Kahoot soruları değişince betik yeniden çalıştırılıp çıktı veritabanına uygulanır.
- **Öğretmen soruları** (30): `sinav_sorulari.kaynak = 'ogretmen'`, `ekleyen`, sıra 101-200 (Kahoot ve ek sorular 1-100;
  `sinav_sql.py` 100'den çok banka sorusuna izin vermez ve pasif yaparken öğretmen sorularına dokunmaz). Müfredat › Sorularım'dan
  `ogt_sorularim`, `ogt_soru_kaydet`, `ogt_soru_sil`. Öğretmen sorusu yalnız ekleyenin şubesindeki öğrencinin çekilişine girer
  (`sinav_soru_ogrenciye`; `ogr_sinav_durum`, `ogr_sinav_basla`, `ogr_sinavlarim`, `ogt_ogrenci_sinav`); personel önizlemesi
  ve `ogt_sinav_var` bankayı ve kişinin kendi sorularını sayar (`sinav_soru_bana`). Cevaplanmış soru değişirse eskisi pasif,
  yenisi eklenir; silinirse cevaplanmışsa pasif, değilse silinir (raporlar bozulmaz).
- `kazanimlar`'a ve `konu_anlama`'ya yazmaz (6.16 kuralı): öğretmen değerlendirmesi, öğrencinin geri bildirimi ve sınav sonucu ayrı.
  Ders takibi'ndeki "sınav ortalaması" öğretmenin girdiği sınavlardır (6.15), konu sınavı oraya katılmaz.
- Modül `konu_sinavi` panelden kapatılabilir: kapalıyken öğrenci sınava giremez, sekmeler ve portfolyo kartı gizlenir.

### 6.21 Çevrimiçi öğrenci ve mesaj güvenliği (29, `js/site.js` `daOgrNabiz`, `js/mesaj.js`, `js/hesap.js`, `js/ogrenci.js`)

- **Çevrimiçi**: öğrenci sitede bir sayfa açıkken dakikada bir `ogr_nabiz` çağrılır (sekme arkadayken gönderilmez,
  öğretmenin öğrenci görünümünde hiç gönderilmez). Son 3 dakikada nabzı olan ve oturumu açık öğrenci çevrimiçidir
  (`cevrimici_mi`); `ogr_cikis` işareti hemen siler. Kim görür: öğrenci yalnız kendi sınıfındaki arkadaşlarını
  (Sınıf Arkadaşlarım: yeşil nokta, "N arkadaşın şu an sitede", çevrimiçiler üstte); öğretmen kendi şubelerini
  (`mesajlar.html`: avatarda yeşil nokta, "Şu an sitede: N öğrenci", sohbet başlığında "Şu an sitede"; panel
  Öğretmen › Mesajlar › **Şu an sistemde olan öğrenciler**); zümre başkanı zümresindeki bütün şubeleri (panel Zümre
  başkanı › Öğrenciler ve mesajlar); tam yetkili hepsini. Koordinatör ve kurum yöneticisi görmez. Panel listesi
  dakikada bir kendiliğinden yenilenir (`cvYenile`).
- **Metin süzgeci** (`metin_sade`, `metin_uygunsuz`, `ogr_mesaj_denetle`): yalnız öğrencinin gönderdiği metne
  (öğretmene ve arkadaşa) uygulanır. Küçük harf, Türkçe harf → Latin, 0/1/3/4/5/7/@/$ → harf, işaretler silinir,
  aralıklı tek harfler birleşir, harf tekrarı teke iner; sonra kısa bir küfür/hakaret listesi (tam söz ve kök) aranır.
  Normal sözlere takılmaması için "sik" kökü yerine tam biçimler, "yaram", "mal", "it", "eşek" listede yok. Bağlantı
  yalnız scratch.mit.edu, tinkercad.com ve github.io; arkadaşa telefon numarası gönderilmez. Takılan mesaj
  **gönderilmez**, `{engellendi, hata}` döner (öğrenci nedeni görür) ve `mesaj_engelleri`ne yazılır (yalnız zümre
  başkanı görür). Dosya adında küfür de engellenir.
- **Dosya denetimi** (`mesaj_dosya_denetle`, öğretmen ve öğrenci için ortak): uzantı listesi ve 3 MB aynı; ayrıca
  dosyanın ilk baytları uzantıyla uyuşmalı (png/jpg/gif/webp imzası, PDF `%PDF`, zip tabanlılar `PK`, .sb3 içinde
  project.json, Office içinde word/ppt/xl klasörü, txt'de boş bayt yok), program (MZ/ELF) ve adında çalıştırılabilir
  uzantı (`ödev.pdf.exe`, `x.exe.pdf`) reddedilir; makrolu Office (vbaProject.bin) ve JavaScript/otomatik
  çalıştırma/gömülü dosya içeren PDF reddedilir. Bu bir virüs tarayıcısı değildir; bilinen tehlikeli türleri durdurur.
- Hız sınırları (10 dakikada 20 mesaj, günde 10 dosya / 200 arkadaş mesajı) aynen.

### 6.22 Scratch Sayfam ve proje sayfası (`js/ogrenci.js` `sekmeScratch`, `projeSayfaHtml`)

- Portfolyoda **⭐ Scratch Sayfam** sekmesi (sol menüde de): Scratch profiline benzer sayfa. Baş harfli renkli
  avatar, ad, sınıf ve kurum, sayaçlar (proje, kod bloğu, rozet, ek öğrenme), scratch.mit.edu profil düğmesi (hesabı
  kayıtlıysa), **Projelerim** ızgarası: kapak resmi (`ozet.kapak`, atölyede kaydederken sahnenin küçük resmi; yalnız
  `data:image/jpeg;base64` kabul edilir), başlık, "Ek öğrenme" ya da oturum, tarih. Scratch projesi sayılanlar: Blok
  Atölyesi projesi, .sb3, Scratch bağlantısı (stl ve Tinkercad sayılmaz).
- **Proje sayfası** (karta ya da galerideki **Proje sayfası**na basınca): solda sahne (`blok.html?oynat=1`, yeşil
  bayrakla oynar; .sb3 için indirme, bağlantı için Scratch'te aç), sağda **Talimatlar** ve **Notlar ve Katkılar**
  (`ozet.talimat`, `ozet.notlar`; öğrenci yazar ve Kaydet'e basar, öğretmenin öğrenci görünümünde salt okunur),
  öğretmen yorumu (not, rozet, seviye), **İçeriye bak** (projeyi atölyede açar = Devam et). Not kaydı içeriği
  indirip aynı projeye `ogr_proje_kaydet` ile yazar; içerik değişmez. Atölyede üstüne kaydedince talimat, notlar ve
  ek öğrenme işareti korunur.
- **Ek öğrenme**: Kodlama ve Robotik dersi olmayan öğrenci (`ders.kod`/`ad` içinde robotik ya da kodlama yoksa)
  atölyeyi aynen kullanır; atölyede kaydettiği ve .sb3 / Scratch bağlantısı olarak yüklediği projeler `ozet.ek_ogrenme
  = true` ile ve oturumsuz saklanır, galeride ve Scratch Sayfam'da mor **Ek öğrenme** rozeti çıkar. Veritabanı
  değişikliği yoktur (özet serbest JSON). Tinkercad .stl yüklemeleri dersin oturumuna bağlanmaya devam eder.

### 6.23 Altbilgi ve logo ayarı (32, `js/altbilgi.js`, `js/site.js` `daAltbilgi`)

- **Hazır hâl**: `build.py` `foot()` her sayfaya logosuz altbilgi koyar (yalnız `SITE["subtitle"]`; aynı yazı `js/site.js`
  `DA_ALTBILGI_HAZIR`, ikisi birlikte değişir): "Ders Atölyesi". Belediyenin ve kurumların (Çocuk Üniversitesi, Bilgi Evleri) adı yazılmaz.
- **Ayar yeri**: Panel › Yazılım geliştirici › Site görünümü › **Altbilgi ve logo** (yalnız `gelistirici` yetkisi). Göster/gizle,
  logo (yükle, değiştir, kaldır, boy, adı, tıklanınca açılacak adres), yazı, en çok 6 bağlantı, canlı önizleme, "Hazır hâline dön".
- **Gösterim**: `daAltbilgi` her sayfada `altbilgi` satırını okur (kütüphane yüklemeden, REST + herkese açık anahtar);
  `localStorage.da_altbilgi` = `{t, v}` ile hemen çizer, 10 dakikada bir yeniler. Satır, tablo ya da ağ yoksa hazır altbilgi kalır.
  Logo, yazı ve bağlantı yoksa altbilgi şeridi hiç görünmez. Üst çubuk ve menüdeki simge bu ayardan etkilenmez.
- **Güvenilmeyen girdi**: logo tarayıcıda yeniden çizilip en çok 800×320 PNG olur (SVG alınmaz), dosya adı rastgele uuid;
  yazı ve adlar `daHx` ile düz yazı; adres yalnız `https://…` ya da site sayfası (`ornek.html`). Aynı denetim veritabanında da var.

### 6.24 Ders Atölyesi logosu (2026-12-23, `assets/logo/`)

- **Çizim**: 64'lük karede üç düz parça. Lacivert gövde **D**; içindeki boşluk **A** (tabana açılan atölye sehpası); ortadaki
  sarı parça tahta/ışık. Renkler `--marka` #0b4f8c, sarı #f2a541, koyu zeminde beyaz. Geçiş, gölge ve maskot yok.
- **Yatay hâl** (`-yatay*.svg`): simge + "Ders Atölyesi" (Inter Display kalın, eğriye çevrilmiş; yazı tipi gerekmez).
- **Nerede**: üst çubuk ve yükleniyor ekranı `SITE["logo_mark"]`; sol menü `SITE["logo_koyu"]` (üst çubuktaki resmin
  `data-koyu` özelliğinden okunur); sekme ve ana ekran simgesi `build.py` `simge()`; Scratch düzenleyicisinin menüsü ve sekmesi
  `scratch3/index.html`. **Altbilgide logo yok** (Fettah'ın isteği).
- **Eskiye dönüş**: `data.py`'de `logo_mark` ve `logo_koyu` = `assets/cocuk-universitesi-mark.png`, sonra derle.

### 6.25 Örnek Scratch dosyası öğretmen izniyle iner (36, `js/ornek.js`, `kaynak/build.py` `ornek_btn`)

Fettah'ın isteği (2026-12-23): Kodlama ve Robotik'te öğrenci konunun örnek dosyasını indirmek için öğretmenine istek gönderir.

- **Dosyalar**: 36 dosya (21 `.sb2`, Robotik 6–15 sayfalarında; 15 `.sb3`, Yeni Müfredat Taslağı ve kullanılmayan eski örnekler).
- **Öğrenci**: konu sayfasındaki her örnek düğmesi "İndirme izni iste" olur; "Örnek Scratch dosyası" kutusunda durum yazar.
  İzin **konu başınadır**: ana örnek ve o sayfadaki ek örnekler birlikte açılır, izin kaldırılana kadar sürer. Beklerken
  sayfa 10 saniyede bir sorar, izin gelince düğmeler kendiliğinden açılır. Reddedilirse 5 dakika sonra yeniden isteyebilir.
- **Öğretmen**: üst çubuktaki zil ve sol menüdeki "Öğrenci talepleri" bekleyen istekleri sayar. `talepler.html`de (6.54)
  "Örnek dosya indirme istekleri": İzin ver, Reddet, şube şube "Hepsine izin ver", son 14 günde yanıtlananlarda "İzni kaldır".
  İsteği yalnız öğrencinin şubesinin öğretmeni görür ve yanıtlar (zümre başkanı ve koordinatör görmez).
- **Onaylı personel** örnekleri izinsiz indirir. Girişsiz ziyaretçi, dosya siteden kalkınca "İndirmek için giriş yap" görür.
- **Dosyanın yeri**: dosyalar veritabanındadır, 2026-12-23'te depodan ve siteden silindi; `ornek_btn` dosya depoda yoksa adresi
  sayfaya yazmaz. Depoya yeniden konan örnek dosya herkese açık olur. **Sınır**: depo herkese açık olduğundan silinen
  dosyalar eski sürüm geçmişinde kalır. İzinli öğrencinin indirdiği dosyayı arkadaşına vermesi engellenemez.
- **Yükleme SQL'i** (`36_ornek_dosyalar_yukle.sql`) ve dosyaların yedeği gizli klasördedir (`ornek_dosyalar/`). Yeni örnek
  eklemek: aynı kalıpla `ornek_dosyalar` ve `ornek_konu` satırı eklenir, `robotik_ornekler_data.py`'de yol yazılır (dosya depoya konmaz).
- **36 yokken** sayfa eskisi gibi çalışır (düz bağlantı), öğretmende kutu çıkmaz.
- Deneme (2026-12-23): yerel Postgres 16'da 01–34 üstüne 36 iki kez; 41 kontrol (izinsiz, beklerken, reddedilince, izin
  kaldırılınca inmez; başka konu, başka dersin öğrencisi, pasif öğrenci, süresi biten jeton, başka öğretmen, zümre başkanı,
  onaysız hesap reddedilir; inen dosya birebir aynı). `js/ornek.js` yerel veritabanına bağlı taklit sayfada 23 kontrol. Gerçek
  tarayıcıda öğrenci ve öğretmen girişiyle henüz denenmedi.
- **Canlı** (2026-12-23 14:36 UTC civarı, migration 36_ornek_dosya_izni, Fettah "Canlıya al", "Tekrar dene"): 36 dosya, sha256'ların hepsi
  doğru, 21 konu satırı; 8 işlevin gövdesi yereldekiyle aynı (md5); anon ve authenticated tabloları okuyamaz; http eklentisi kaldırıldı;
  10 şube, 132 öğrenci, 10 yoklama aynen. Geri alınan canlı denemede öğrenci izinsiz indiremedi, istek öğretmenine gitti, başka
  personel yanıtlayamadı, izinden sonra dosya birebir indi.

### 6.26 Arkadaşla yapılan proje, öğretmen onayıyla (37, `js/ortak.js`, `js/ogrenci.js`, `js/sinif.js`)

Fettah'ın isteği (2026-12-23): öğrenci aynı hafta içinde projeyi arkadaşıyla yapabilir; yüklediği projede arkadaşının ismini
seçip onay için öğretmene gönderir.

- **Öğrenci**: yükleme formunda "Bu projeyi kiminle yaptın?" (Tek başıma yaptım / arkadaş adı); Portfolyo Galerim kartında ve
  proje sayfasında **Arkadaşımla yaptım**. Yalnız kendi şubesinin aktif öğrencilerinden **bir** arkadaş; liste Sınıf
  Arkadaşlarım'daki adlardan fazlasını göstermez. Beklerken **Vazgeç**, reddedilince 5 dakika sonra **Yeniden gönder** (başka
  arkadaşla da olur). "Aynı hafta" = projenin ilk kaydından sonra **7 gün**. Gün ve bekleme süresi yalnız SQL'deki
  `proje_ortak_ayar()` işlevinden değişir. Sayfa beklerken 20 saniyede bir sorar; açık oynatıcı ve atölye yeniden yüklenmez.
- **İstek gönderilince** (44, Fettah'ın isteği) proje hemen arkadaşın galerisinde ve Scratch Sayfam'da "Ortak" görünür: oynatır, indirir ve **düzenler** (45). **Onaya kadar** puan, not ve rozet arkadaşa gitmez
  (`ortak_bilgisi` gizler), kazanımı ve karnesi değişmez; **onaylanınca** ikisi de görür. 
- **Birlikte düzenleme** (45): ikisi de Devam et / İçeriye bak ile aynı projenin üstüne kaydeder. Her kayıt `surum`u artırır; proje sen
  açtıktan sonra değiştiyse kayıt `DA409` ile reddedilir ve sayfa çalışmanı ayrı proje olarak kaydetmeyi önerir (`projeKaydet`). Sürüm
  `p_ozet._surum` ile gider, saklanmaz; göndermeyen eski sayfa eskisi gibi üstüne yazar.
- **Silme** (45): ortak projede Sil, öğretmenden izin ister (zil, `talepler.html` "Ortak projeyi silme istekleri"). İzin çıkınca yalnız isteyen
  siler, proje ikisinden de gider; silene kadar öğretmen izni kaldırabilir, öğrenci vazgeçebilir. Retten sonra 5 dakika beklenir. Ortak olmayan
  proje izinsiz silinir. Arkadaşı çalışıp kaydettiyse yükleyen ortaklık isteğinden vazgeçemez.
- **Kazanım**: projeye verilen seviye iki öğrenciye de işlenir (değerlendirme önceyse onay anında). Arkadaşın kendi aldığı daha
  yüksek seviye düşmez; seviyesi projeden geldiyse projenin yeni seviyesini izler (`ortak_kazanim_isle`).
- **Reddedilirse** ya da yükleyen vazgeçerse proje arkadaştan kalkar, yalnız yükleyenin kalır. Öğretmen onayı sonradan kaldırabilir; proje arkadaştan gider,
  o güne kadar işlenen kazanım kalır (Konu kazanımı ekranından düzeltilir).
- **Öğretmen**: zil ve sol menüdeki "Öğrenci talepleri" bekleyenleri sayar (`DA_ZIL_ISTEK`, site.js: yeni istek türü buraya bir satır
  eklenir). `talepler.html`de (6.54) "Arkadaşla yapılan projeler" kutusu (6.25 ile aynı kutu, `daIstekKutusu`): Projeyi gör, Onayla,
  Reddet, Hepsini onayla, Onayı kaldır. Portfolyolar kartında da Onayla / Reddet; onaylıda "+ arkadaş adı", öğrenci süzgeci
  ortağı da bulur. Bekleyeni yalnız şubenin öğretmeni görür ve yanıtlar.
- **Raporlar**: ortak proje iki öğrencinin karnesinde de sayılır, şube toplamında bir kez. Denetim ekranında "ortak proje" yazar.
- **37 yokken** hiçbir yerde görünmez, sayfalar eskisi gibi çalışır.
- Deneme (2026-12-23): yerel Postgres 16'da 01–36 üstüne 37 iki kez; 52 kontrol (başka sınıftan, pasif, kendisi, başkasının
  projesi, uydurma ve süresi biten jeton, 7 gün sonrası, başka öğretmen, zümre başkanı, onaysız hesap reddedilir; onaysız
  indirme yok; ortak yazamaz, silemez; kazanım kuralları). Yerel veritabanına bağlı taklit sayfada öğrenci 26, öğretmen 13
  kontrol; örnek dosya kutusunun 23 kontrolü yeniden geçti. Gerçek tarayıcıda girişli denenmedi.
- **Canlı** (2026-12-23 14:53 UTC civarı, migration 37_proje_ortagi, Fettah "Canlıya al"): 16 işlevin gövdesi ve yetkileri
  yereldekiyle aynı (md5); anon tabloyu okuyamaz, authenticated tabloya yazamaz. Geri alınan canlı denemede öğrenci isteği
  gönderdi, arkadaşı onaydan önce görmedi, başka personel görmedi, öğretmen onayladı, arkadaşı projeyi gördü ve indirdi.
  132 öğrenci, 10 şube, 63 kazanım aynen; deneme verisi kalmadı.

### 6.27 Oyun atölyesi: bir içerik, birçok oyun (38, `oyunlar.html`, `js/oyun.js`, `js/oyun-motor.js`)

Fettah'ın isteği (2026-12-23): "wordwall.net gibi bir sistemi kendi sitemize çocuklar için kuralım". Mantığı alındı (öğretmen
içeriği bir kez girer, aynı içerik farklı oyunlarla oynanır); ad, çizim, ses ve kod bizimdir, dış servis yok.

- **İçerik türleri ve oyunlar** (`DA_OYUN_TUR`; SQL'de `oyun_uygun`, ikisi birlikte değişir):

| Tür | İçerik | Oyunlar |
|---|---|---|
| `cift` Kelime ve anlamı | `{maddeler:[{a, b}]}` | Eşleştir, Soru yarışı, Balon patlat, Hafıza kartları, Kelimeyi bul, Kutuyu aç |
| `soru` Şıklı soru | `{maddeler:[{s, c:[2-4 şık], d}]}` | Soru yarışı, Balon patlat, Kutuyu aç |
| `grup` Gruplara ayırma | `{gruplar:[2-5], maddeler:[{m, g}]}` | Gruplara ayır, Soru yarışı, Balon patlat, Kutuyu aç |
| `sira` Adımları sıralama | `{maddeler:[{m}]}` (doğru sırayla) | Sıraya diz, Soru yarışı |

  3-40 madde; bir oyunda en çok 20'si (rastgele), hafızada 8 eş. `daOyunUygun` içeriğe yetmeyen oyunu gizler: Kelimeyi bul en
  az 3 tek kelimelik madde, Balon en çok 40 harflik şık, Hafıza en çok 60 harflik karşılık ister.
- **Oynama** (`daOyunOyna`): üstte ilerleme, süre, ses aç/kapa, tam ekran (tarayıcı izin vermezse
  `#oy.oy-dolu` ile pencereyi kaplar; 430 px altında düğme gizli). Dokun-dokun her cihazda; 900 px ve üstünde ayrıca
  sürükle bırak (telefonda sürükleme kapalı, sayfa kaysın diye). Klavye: şıklar 1-4, Kelimeyi bul harf tuşları. Sonuçta yıldız,
  "Bunlara bir daha bak" listesi. **Ölçü ilk denemedir**: maddede bir kez yanılan öğrenci sonra bulsa da o madde yanlış sayılır.
  Hafıza kartlarında yüzde yok, hamle sayısı var.
- **Hazır oyunlar** (`kaynak/oyun_data.py` → `oyunlar.json`; Dijital Dünya 7-9 ve 17-34 ile beş kavram sözlüğü `dd_kur.oyun_paketleri`): 67 paket; `dersler` öğrencide süzer (`genel` herkese). Sonuç
  kaydedilmez. `?hazir=<kod>&oyun=<oyun>` doğrudan açar. Konu sınavı soruları buraya yazılmaz (cevap anahtarı gizli).
- **Öğretmen**: Yeni oyun (tür seç, satır satır yaz; **Toplu yapıştır** Excel'den ya da `kelime = karşılık`; soru türünde
  **Konunun sorularından al**: `anlama.json` konu kontrolü soruları ve `ogt_sinav_onizle`; sınav soruları işaretsiz gelir ve
  uyarı yazar, çünkü önce oyunda görülen soru konu sınavının ilk deneme ölçüsünü bozar), **Dene** (kaydetmeden), Kaydet. Yarım
  kalan çalışma `localStorage.da_oyun_taslak_<kisi>`'de saklanır. **Sınıfa ver**: şubeler, açık oyunlar, isteğe bağlı son gün;
  yeniden verince aynı atama güncellenir. Hazır oyun "Sınıfa ver" denince öğretmenin listesine kopyalanır (aynı adla varsa o
  kullanılır). Sonuç: öğrenci × oyun ilk yüzde, en iyi, kaç kez; en çok zorlanılan 5 madde (içeriğin son `surum`'üyle).
- **Öğrenci**: yalnız kendi şubesine o şubenin öğretmeninin verdiği, geri alınmamış, son günü geçmemiş oyunlar
  (`oyun_acik_mi`). Kendi en iyisini görür; **öğrenciler arasında sıralama yoktur**, başkasının sonucu gösterilmez.
- **Güven sınırı**: içerik (cevaplarıyla) tarayıcıya gelir ve doğru sayısı orada hesaplanır; oyun alıştırmadır, not değildir.
  `kazanimlar`, `konu_anlama` ve konu sınavına yazmaz. Not için konu sınavı (6.20). Günde öğrenci başına en çok 300 kayıt.
- **Görünüm** (6.13): öğrenci görünümünde liste salt okunur (`ogt_ogrenci_oyunlar`).
- **38 yokken** ya da modül `oyun` kapalıyken sayfa yalnız hazır oyunlarla çalışır, hazırlama düğmeleri görünmez.
- **Yeni oyun eklemek**: `DA_OYUNLAR`, `DA_OYUN_TUR`, `KUR` (oyun-motor.js) ve yeni bir SQL dosyasıyla `oyun_uygun`.
- Deneme (2026-12-23): yerel Postgres 16'da 01–37 üstüne 38 iki kez, 73 kontrol (başka öğretmen, başka şube, onaysız hesap,
  uydurma jeton, pasif öğrenci, kapalı modül, bozuk içerik, süre, geri alma, silme, sınır). Oyun motoru 19 paket × uygun
  oyunlar, hatasız ve bir hatalı oynanış (2792 kontrol). Sayfa, yerel veritabanıyla öğretmen ve öğrenci akışı (64 kontrol).
  Gerçek tarayıcı (canlı site): sekiz oyun, öğretmen ve öğrenci ekranları uydurma veriyle 1440, 500 ve 360 px'te; sürükleme,
  tam ekran, toplu yapıştırma. Gerçek öğretmen/öğrenci girişi, akıllı tahta ve telefonda ses henüz denenmedi.
- **Canlı** (2026-12-23 15:40 UTC civarı, migration 38_oyun_atolyesi, Fettah "Canlıya al"): 18 işlevin gövdesi ve yetkileri
  yereldekiyle aynı (md5); anon ve authenticated tabloları okuyamaz; 10 şube, 132 öğrenci aynen. Yalnız okuyan denemede şubesi olan
  iki öğretmen de oyun hazırlayabiliyor ve şubelerini görüyor. Canlıda kayıt yazan deneme yapılmadı.

### 6.28 Klavye Kütüphanesi (`klavye.html`, `js/klavye.js`, `klavye.json`)

Fettah'ın isteği (2026-12-23): çocuklar için kurs kurs ilerleyen bir klavye kütüphanesi. Kurs adları, metinler, hikâyeler,
simgeler ve kod bizimdir; başka bir sitenin dersi, adı ya da çizimi buraya konmaz.

- **İçerik**: 12 kurs, 302 ders. `kaynak/klavye_data.py` → `klavye.json`. Tuş alıştırmaları kuralla üretilir (hep aynı çıktı,
  uygunsuz öbek süzülür); konu metinleri `kaynak/klavye_metin.json`, ana fikirleri `kaynak/klavye_konular.py`.
  `denetle()` ders kodunu, tekrarı ve klavyede olmayan karakteri derlemede yakalar.
- **Yeni ünite**: ana fikirleri `klavye_konular.py`'ye yaz, yerel Ollama ile `klavye_uret.py` taslak çıkarır. Taslak yayımlanmaz:
  okunup düzeltilir, `klavye_metin.json`'a yazılır (ilk üretimde metinlerin çoğu elle yeniden yazıldı).
- **Adres**: `#kurs=guvenli`, `#ders=guvenli-1-2`. Ödeve bağlantı olarak konabilir.
- **Ekran**: sıradaki tuş, Shift (harfin karşı eli) ve parmak gösterilir; Caps Lock açıksa uyarır.
- **Yıldız**: 1: %80 doğruluk; 2: 15 kelime/dk ve %90; 3: 25 kelime/dk ve %95. Balonda 4, 10, 20 balon. Bütün dersler açıktır.
- **Sonuç**: SQL değişmedi (21). Öğrenci girişliyse ilerleme `ogr_klavye_sonuclarim`'dan okunur, ortak bilgisayarda başkasının
  yıldızı görünmez; giriş yoksa `localStorage.da_klavye`. Eski on dersin kodları korundu. Ders kodu değişirse eski yıldız kaybolur.
  Öğretmenler sayfasında sonuçlar kurs kurs toplanır (`js/denetim.js` `KAD`; yeni kurs eklenince oraya da yazılır).

### 6.29 “Sıfırdan Zirveye” kitabı ve sunumu (`kaynak/kitap/`, `assets/kitap/`)

- **Ne**: bilgisayar, donanım, algoritma, akış şeması, temel kavramlar, Scratch'in bütün komutları ve altı proje. 63 sayfalık PDF
  ve öğretmen notlu 56 slaytlık PPTX.
  Sayfası `kitap.html` (`build.py` `build_kitap`): öğrenci ve öğretmen menüsünde, ana sayfada Bilgi Evleri başlığında.
  Bölüm kartları PDF'in sayfa numarasını açar; kitap sayfaları kayarsa `bolumler` listesi de değişir. Bağlantılar `oku.html`'i açar (6.4). Sunumun
  ekranda gösterilen kopyası `sifirdan-zirveye-sunum.pdf`; PPTX değişince yenilenir: `soffice --headless --convert-to pdf`. Sunum düğmesi yalnız öğretmene
  görünür (dosya yine herkese açık depodadır).
- **Kaynak**: `uret.py` (sayfalar), `bloklar.py` (komut tablosu), `cizim.py` (özgün SVG çizimler), `kitap.css`, `sunum.py` (slaytlar).
  Bloklar `lib/scratchblocks` (MIT) ile çizilir; metinleri `scratch3/` ile aynıdır.
- **Yeniden üretmek**: `cd kaynak/kitap && python3 uret.py && node bas.js gecici gorsel && python3 sunum.py gecici`, sonra
  `gecici/kitap.pdf` ve `gecici/sunum.pptx` dosyalarını `assets/kitap/` içine kopyala. `bas.js` taşan sayfayı ve tanınmayan bloğu yazar.

### 6.30 İdari işler (39, `js/idari.js`, zümre paneli)

Fettah'ın isteği (2026-12-23): zümrenin Drive'da tuttuğu "Kayıt ve Sınava Giren Öğrenci Sayıları" tablosunun mantığı panele
taşındı. Drive dosyası yalnız okundu; site ona bağlı değildir, sayılar bundan sonra sitede tutulur.

- **Yer**: Zümre başkanı paneli › **İdari işler**: Genel durum, Kayıt ve sınavlar, Gruplar, Sınav kitapçığı, Toplantı saatleri, Ayarlar.
  Sol menüde doğrudan **İdari işler** bağlantısı vardır (`panel.html?bolum=idari-isler`, zümre başkanı rolü).
  Yalnız `zumre_gor` (kendi zümresi) ve tam yetkili görür; aynı kural veritabanındadır (`idari_yetkim`).
- **İlke**: yalnız ham sayı saklanır. Toplam, yüzde, grup sayısı, kitapçık adedi `js/idari.js`'te hesaplanır; hesaplanan hiçbir
  şey tabloya yazılmaz. Bir hücre değişince o hücre kaydedilir, bütün bölümler yenilenir.
- **Ayarlar** (40, `idari_ayar.ayar`, varsayılanı `VARSAYILAN`): programlar (ad, kısa ad, genel durumdaki başlık, sıra, gizle), sütunlar
  (yazılan sayı `s`, yüzde `y` = a ÷ b, grup sayısı `g`), sınav kitapçıkları, bilgi evi sırası ve gizleme, devam uyarı sınırı (`esik`),
  en kısa toplantı (`sure`), genel durum kutuları, PDF başlığı ve bölümleri. Bütün yıllarda geçerlidir. Gizlenen toplamlara katılmaz,
  verisi durur. Herhangi bir yılda sayısı/grubu olan program ve sütun silinemez, yalnız gizlenir. Yeni kodlar rastgeledir (`P…`, `x…`, `k…`).
  40 canlı değilse varsayılan düzen çalışır, Ayarlar bölümü bunu yazar.
- Varsayılan programlar: KRG, RK, RM, VEX = Bilişim Akademisi; ALG = İşlem Algoritma.
- **Yeni yıl**: grup yoksa Gruplar'da "önceki yılın gruplarını kopyala" çıkar (ad, öğretmen, program; sayılar boş).
- **Hesaplar**: ÖDS katılım = ÖDS / kayıt; KGS katılım = giren / kontenjan; RK doluluk = kayıt / kontenjan; RKS katılım = giren / kayıt;
  devam = güncel / kayıt. Sınav toplamına yalnız sayısı girilmiş bilgi evleri, devam oranına iki sayısı da dolu gruplar katılır.
- **Sınav kitapçığı**: kutu boşsa KGS için kontenjan, RKS için kayıt; yazılan sayı öncelikli.
- **Kontrol edilecekler**: program kaydı ile grup toplamı tutmuyorsa, kontenjan aşılmışsa, güncel kayıttan fazlaysa, güncel kayıtın
  ayardaki sınırın (varsayılan %70) altındaysa ya da güncel boşsa satır çıkar.
- **Toplantı**: `gunler` = `{"3":"09.30-15.30","1":"izin","6":"yok"}`. Her gün en çok kişinin birlikte uygun olduğu, en az 30 dakikalık
  aralık bulunur; en iyi üç gün gösterilir.
- **Rapor**: PDF (tarayıcının yazdırma penceresi) ve Excel (`js/excel.js`). Toplantı saatleri PDF'e girmez.
- Bilgi evleri `kurumlar` tablosundan gelir (açık, türü `bilgi_evi`); yıl `donemler`den.
- **Depo herkese açıktır**: gerçek sayılar ve öğretmen adları SQL dosyasına, belgeye ya da koda yazılmaz.
- **Canlı** (2026-12-23, migration 39_idari_isler, Fettah "Canlıya al"): 2026-2027 verisi Drive tablosundan bir kez aktarıldı
  (kaynakla özet karşılaştırması aynı). Zümre başkanı bütün satırları, öğretmen 0 satır görür; anon okuyamaz.
- 39 canlı değilse bölümler "tablolar henüz kurulmadı" der, panelin geri kalanı etkilenmez.
- Yerel deneme: 39 iki kez çalıştı; zümre başkanı ve tam yetkili okur/yazar, öğretmen, başka zümrenin başkanı ve pasif hesap 0 satır
  görür ve ekleyemez, anon okuyamaz. Panel tarayıcıda sahte veritabanıyla denendi (yazma, silme, hata dönüşü, odak, mobil).

### 6.31 Öğretmen ekleme, düzenleme, silme (41, 42, 43, `js/idari.js`, `js/hesap.js`, `js/denetim.js`)

**Tek liste** (Fettah'ın isteği, 42): Öğretmenler ve yetkiler › Öğretmenler. Siteye girenler (`profiller`) ile yalnız idari kayıtlarda adı
geçenler (`idari_ogretmenler`, etkin yılın `idari_gruplar` ve `idari_musait` satırları) aynı tabloda durur. Eşleşme ada göredir; büyük/küçük
harf ve boşluk farkı önemsizdir (`adDuz`, veritabanında `ad_duz`). İdari işlerde ayrı öğretmen bölümü yoktur: Gruplar ve Toplantı saatleri
adı bu listeden seçtirir (`js/idari.js` `ogretmenler`), elle ad yazılmaz.

- **Ekle**: ad ve not yeter; "Siteye giriş hesabı da aç" işaretlenirse e-posta, şifre, bilgi evi, ders ve unvan istenir. Hesabı olmayan satırda
  "Site hesabı aç" aynı formu doldurur; ad tamamlanırsa kısa adla yazılı gruplar da yeni ada geçer.
- **Düzenle**: hesabı olanda ad, not, bilgi evleri, dersler (`ogretmen_guncelle`); olmayanda ad ve not (`idari_ogretmen_adi`, bütün yıllar).
  Listedeki başka bir ad yazılırsa ikisi birleşir. Tek adla yazılmış kişi listede tek bir tam adla başlıyorsa "… ile birleştir" düğmesi çıkar.
- **Çalışma şekli** (43): tam zamanlı ya da part time; ekleme ve düzenleme formunda seçilir, listede, sayı özetinde (pasifler sayılmaz) ve
  Toplantı saatleri'nde adın altında görünür. Hesabı olsun olmasın `idari_ogretmenler.calisma`'da durur.
- **Ad her yerde değişir**: hesap adı panelden ya da öğretmenin kendi profilinden değişince `profil_ad_idari` idari kayıtları da değiştirir.
  Öğretmen kendi adını başka birinin adına çevirirse idari kayıtlar değişmez (yalnız yetkili birleştirebilir).
- **Sil**: hesabı olmayanda etkin yılın gruplarında öğretmen boşalır, toplantı satırı silinir; grup ve sayılar kalır. Hesabı olanda
  "Bilgi evlerinden çıkar" (pasif) ya da "Hesabı sil" (`ogretmen_sil`): şube, sunum, oyun, müfredat ya da konu kaynağı varsa reddedilir
  (şube silinirse öğrenciler de silinirdi); gruplardaki adı kalır. Şubesi olan bilgi evi ya da ders kaldırılamaz. E-posta buradan değişmez.
  Kural: tam yetkili herkesi, `uye_onayla` yalnız kendi zümresinin üst yetkisi olmayan öğretmenini; kendini kimse silemez.
- `ogretmenler.html` ve Şubeler bölümü bu listeye bağlantı verir (`panel.html?bolum=ogretmenler-ve-yetkiler&ogretmen=<id>` düzenlemeyi açar).
- **Düzelen hata**: `ogretmen_ders`in tekil anahtarı (öğretmen, ders, dönem) iken 12 ve 13'teki işlevler `on conflict (ogretmen_id, ders_id)`
  yazıyordu; ders seçerek öğretmen eklemek ve şubenin öğretmenini değiştirmek her seferinde hata veriyordu. 12 ya da 13 yeniden
  çalıştırılırsa ardından 41 de çalıştırılmalıdır.
- Yerel deneme: 01–41 sırayla kuruldu, 41 iki kez çalıştı; yetki, engel, birleştirme ve silme kuralları denendi, anon çağıramaz.

### 6.32 Öğrencinin Profilim sekmesi (46, `js/ogrenci.js`, `js/kirp.js`)

Fettah'ın isteği (2026-12-24): öğrenci profilinde yalnız ad soyad, sınıf kodu ve PIN görünsün; yalnız fotoğrafını ve PIN'ini değiştirsin.

- `portfolyo.html?sekme=profil`: "👤 Profilim" sekmesi ve sol menünün altındaki ad kutusu açar. Ad soyad ve sınıf kodu salt okunurdur,
  yazan bir RPC yoktur. PIN gizli gelir, **Göster** ile açılır.
- **PIN**: tam 4 rakam; dördü aynı olan, 0123, 1234 ve 4321 kabul edilmez. Değişince öğrencinin başka bilgisayarlardaki oturumları kapanır.
  Öğretmen yeni PIN'i Sınıflarım'da ve Şubeler'de görür, değiştirebilir; basılmış giriş kartı eski PIN'i gösterir.
- **Fotoğraf**: tarayıcıda kırpılıp 256x256 JPEG olur. Profilim'de ve Scratch Sayfam'da görünür; arkadaşları görmez. Öğretmen "Profilini aç"
  görünümünde Profilim'den fotoğrafı kaldırabilir (bu görünümde yazan tek işlem budur).

### 6.33 Açık oturum, sesli sohbet, filtre ve yasak (47, `js/ses.js`, `js/ogrenci.js`, `js/mesaj.js`, `js/hesap.js`)

- **Açık oturumlar**: panelde Mesajlar → "Oturumu açık öğrenciler" (`ogt_acik_oturumlar`). Yeşil sitede, gri sayfayı kapatmış ama çıkmamış.
  ✕ bir öğrencinin, "Hepsini kapat" şubenin oturumlarını siler (`ogt_oturum_kapat`). Öğrencinin sayfası bir sonraki nabızda
  (en geç bir dakika) `ok: false` alır ve `portfolyo.html?kapandi=1`e gider. Kapsam 29'daki çevrimiçi listesiyle aynı.
- **Sohbet yönetimi** (`mesajlar.html?yonet=1`): şubenin öğretmeni ve zümre başkanı yazışma, sesli mesaj ve sesli aramayı ayrı ayrı açar.
  **Ses ve arama kapalı başlar**, çünkü konuşulan söz süzülemez. Buradan yasak konur, kaldırılır, süren arama bitirilir.
- **Yasak**: yalnız arkadaş sohbetini kapatır, öğretmene yazma açık kalır. 24 saatte 3 kaba söz denemesi 24 saat kendiliğinden yasaklar (sayı ayarlanır, 0 kapalı).
- **Filtre**: 29'daki liste genişledi; `s*k`, `amk!` gibi yazımlar ve şubeye özel sözler de yakalanır. `metin_sade` hızlandı (boşluksuz 2000 harf 7 saniye sürüyordu, şimdi birkaç milisaniye).
- **Sesli mesaj**: en çok 60 saniye, günde 30. Arkadaşa giden 30 gün sonra dinlenemez ve silinir. Öğretmenle yazışmada dosya olarak gider (`sesli-mesaj-12sn.webm`).
- **Sesli arama**: WebRTC, iki tarayıcı arasında doğrudan; kaydedilmez. Bağlantı bilgisi `ogr_arama_*` ile taşınır, arama bitince silinir. En çok 10 dakika,
  yalnız aynı şube. Yalnız STUN var (`stun.cloudflare.com`), aktarma (TURN) sunucusu yok: bazı kısıtlı ağlarda arama kurulamaz.
  Gelen arama yalnız `portfolyo.html` açıkken çalar.
- **Bildirme**: öğrenci gelen mesajı öğretmenine bildirir; öğretmen yalnız bildirilen mesajı görür, dinler, kaldırır. Diğerlerini yine yalnız zümre başkanı görür.

### 6.34 Lisanslar (`LICENSE`, `lisanslar.html`)

- **Kendi içeriğimiz**: tüm hakları saklı (`LICENSE`). MIT seçilmedi: verilen izin dağıtılmış kopyalar için geri alınamaz, sonradan açmak ise kolaydır.
- **Scratch düzenleyicisi** AGPL-3.0'dır: `scratch3/` klasörü, `kaynak/scratch3_hazirla.py` ve `kaynak/scratch3_robi.json` herkese açık kalmalı.
  Depo gizlenirse bu üçü ayrı, açık bir yerde yayımlanmalı ve bağlantılar güncellenmeli. `scratch.html` ve portfolyo Atölye'de
  düzenleyicinin altında "Kaynak kodu ve lisans" bağlantısı durur, kaldırılmaz.
- **Hazır parçalar**: lisans metni parçanın yanında durur (`js/supabase.LICENSE.txt`, `js/pdfjs/LICENSE`, `js/blockly/LICENSE`, `kaynak/kitap/lib/*`).
  Yeni parça eklenince ya da sürümü değişince `build_lisanslar` listesi de güncellenir.
- **Ek etkinlikler** CC BY-NC-SA 4.0'dır (6.46): `kaynak/okuldan_*.py`, `ek-*.html`, `okuldan.html`. Sayfa altındaki kaynak satırı kaldırılmaz, ticari kullanılmaz.
- Hazır altbilgide "Lisanslar" bağlantısı vardır. Altbilgi panelden özelleştirilirse (6.23) bağlantı `lisanslar.html` olarak oradan eklenir.

### 6.35 Öğretmenin kurumu (50, `js/site.js` `daKurum…`, `js/hesap.js`)

- **Mantık**: öğretmen hangi kurumlara gittiğini kendisi söyler, zümre başkanı onaylar. Üyelik yine `kurum_uyeleri`'nde durur;
  bekleyen ya da reddedilen seçim `kurum_istekleri`'ndedir (tabloya doğrudan erişim yok).
- **İlk giriş**: öğretmen rolündeki kişinin kurumu ve bekleyen isteği yoksa "Hangi kurumlarda ders veriyorsun?" penceresi açılır
  (`daKurumSor`). "Sonra" denirse o oturumda yinelenmez. Sonradan sol menüdeki "Kurumlarımı düzenle" ile açılır. Hesabı onay bekleyen kişi de
  panelden seçebilir; seçimi "Onay bekleyen hesaplar" satırında yazar ve kurum kutusunda hazır gelir.
- **Kaydetme** (`kurumlarimi_sec`): yeni işaret istek açar; işareti kalkan istek geri çekilir; işareti kalkan kurumdan ayrılınır, o kurumda
  şubesi varsa ayrılamaz. Seçen kişi zaten karar yetkisi olan kişiyse kurum hemen eklenir.
- **Onay**: Panel › Onaylar › Kurum istekleri; "Dikkat edilecekler" ve zil sayısında da görünür. Karar yetkisi `kurum_uyelik` ile aynıdır
  (tam yetkili, `kurum_yonet`, kendi zümresi için `uye_onayla`). Panelden, şube atamasından ya da öğretmen düzenlemeden eklenen kurum onay beklemez, varsa istek kapanır.
- **Onaya kadar** kurumun boş şubeleri görünmez ve alınamaz (`ogretmen_sube_secenekleri`, `ogretmen_sube_al` yalnız üyeliğe bakar).
- **Tek seçici**: sol menünün başında, birden çok kurumu olan öğretmende. Panel (Bu haftam, Kurumlarım), ana sayfadaki "Senin haftan", Derslerim, Müfredat,
  Sınıflarım, Ödev ve sınav, Raporlar buna uyar (`daKurumGetir` + `daKurumSuz`); Öğrenci talepleri ve sayısı (`daTalepSuz`, 6.54) ile paneldeki "Dikkat edilecekler" (6.1) de. Menü kapalıyken seçili kurum üst çubuğun altındaki satırda yazar.
- **Şube seçilen her yer** aynı kurala uyar (Fettah'ın isteği, 2026-12-27): canlı ders paneli (6.47), tahtadaki kura (6.4.1), oyunu sınıfa verme (6.27), PolatCraft sınıf
  dünyaları (6.58), çalışma kâğıtları tablosu (6.61), yarışmada takıma ve davete öğrenci seçme (6.66), yarışma takviminde öğrenciler (6.37). Yeni bir şube listesi
  yazılırsa `daKurumGetir(daRolProfil(profil))` beklenir ve liste `daKurumSuz`'dan geçirilir (sunucudan `kurum_id` gelmezse kurum adından bulur). Liste bu yüzden boşsa
  nedeni ve kurumun nereden değişeceği yazılır (`daKurumBosYazi`); tahtada sol menü olmadığı için canlı ders panelinde öbür kuruma geçen düğme vardır.
- **Seçime bakmayanlar**: süren canlı ders ve açık PolatCraft dünyası (görünür, bitirilir), takımda zaten olan öğrenci, mesajlar (6.54), zildeki öbür bildirimler,
  ders programı ve zil (bütün hafta tek program), satrançta o an sitede olan öğrenciler. Deneme: `scripts/sube-kurum.js`.
- **Kendiliğinden seçim**: elle seçilen kurum o gün geçerlidir; yeni günde bugün dersi olan kurum, yoksa son seçilen, o da yoksa "Tüm kurumlarım".
  Adresteki şube ya da kurum başka kurumdansa seçim o kuruma geçer.
- Zümre başkanı ve yönetim rollerinde seçici ve süzme yoktur. 50 canlı değilse öğretmende de çıkmaz, sayfalar eskisi gibi çalışır.

### 6.36 Öğrenci listesi ve yarışmalar (51, `js/yarisma.js`)

- **Öğrenci listesi** (`ogrenciler.html?g=yas|sinif|sube`): aynı öğrenciler yaşa, okul sınıfına ya da şubeye göre gruplanır; arama, kurum
  süzgeci, Excel, yazdırma. Yaş, doğum tarihinden bugüne göre hesaplanır. Bilgisi eksik olanlar en sonda ayrı gruptadır.
- **Okul sınıfı** (`ogrenciler.okul_sinifi`, 1-12) yalnız bu sayfada, tek tek ya da seçip toplu yazılır. Yeni öğretim yılında kendiliğinden artmaz.
- **Yarışmalar** (`yarismalar.html?y=<id>`): yarışma (ad, düzenleyen, tarihler, takım boyu, durum, site, not), katılma istekleri, takımların özeti. Takım kurma, öğrenci ekleme, davet, sonuç ve Excel **Takımlar** sayfasındadır (`takimlar.html`, 6.66).
  Bir yarışmada takımı olan öğrenci seçicide kilitlidir; takım boyu yalnız uyarır.
- **Yetki**: yarışmayı etkin her personel görür, ekleyen ve tam yetkili değiştirir. Takımı kuran yönetir; içindeki öğrenciyi yalnız o öğrenciyi
  zaten görebilen kişi görür ve yalnız kendi görebildiği öğrenciyi ekler. Takımı olan yarışma silinmez. Öğrenci bu sayfaları görmez.
- Öğretmen rolünde yalnız kendi şubeleri, yönetim rollerinde görme yetkisi olan bütün şubeler listelenir.
- `ogrenciler.yarismalar` serbest metni değişmeden durur; listede takım kayıtlarıyla birlikte gösterilir.

### 6.37 Yarışma takvimi (52, `js/yarisma-takvim.js`, `js/yarisma-katalog.js`)

- **Katalog** (`YR_KATALOG`): her satır bir yarışma. İlk içerik 2026-27 yarışma araştırması tablosu ve 2026-12-24 web taraması; 2026-12-26'da Fettah'ın isteğiyle
  ("Türkiye'de ne kadar yarışma varsa hepsi") bilişim dışına da genişledi: matematik, fen, satranç ve zekâ, resim, yazı, film ve müzik, bilgi ve dil, girişimcilik. `yeni` son taramada eklenen.
  Lise yarışmaları da vardır (`kademe` içinde `l`, yalnız liseye açıksa `uygun: "lise"`); yalnız üniversiteye açık ve bir kez yapılıp bitmiş yerel yarışmalar alınmaz.
  `kaynak`: `resmi` düzenleyenin sayfasından okundu, `kismen` bir kısmı, `ikincil` yalnız haber ya da toplayıcı site (sayfada "Resmî sayfadan doğrulanamadı" yazar).
  Depo herkese açık: kişi adı, telefon, kurumun malzeme listesi ve bütçesi yazılmaz.
  Tablonun malzeme, fiyat, alım listesi ve karşılaştırma sayfaları bu yüzden sitede yoktur. `YR_DISI`: bakılıp alınmayanlar ve nedeni.
- Ek alanlar: `ilet` düzenleyenin sitesi ya da kurum e-postası, `ev` ev sahibi, `dikkat` ek not, `sor` başvurmadan önce sorulacaklar (liste).
- **Güncelleme**: satırı düzelt; o satırın kaynağına bakıldıysa `kon` (son kontrol günü), katalog değiştiyse `YR_KONTROL` yazılır; `build.py` çalıştırılır. `kod` değişmez (takip kayıtları ve takım bağı ona bakar).
  `tarih`: `t` gün, `b` bitiş, `tur` `son` (son başvuru), `tes` (proje teslimi), `bas` (açılış), `gun` (yarışma günü), `ad`, `n` açıklama, `yer`.
- **Uygunluk** (`uygun` + `neden`): `evet` girebiliriz, `sart` şartı var, `malzeme` malzeme gerekir, `teyit` önce sorulmalı (dinî içerikli vakıf yarışmaları da: veli ve kurum onayı ister, öğrenciye kendiliğinden düşmez), `lise` yalnız lise öğrencisine, `kapali` bize kapalı (ör. yalnız başka ildekilere açık).
- **Katılabilecek öğrenciler**: `kur` kuralı (`s` sınıf, `y` yaş ve `g` hangi gün, `d` doğum tarihi aralığı, `ad` kategori; biri uyarsa yeter, boş kural herkese açık)
  `yrUygunMu` ile öğrencinin doğum tarihi ve okul sınıfına bakar. Biri eksikse öbüründen tahmin edilir ve "Büyük olasılıkla uygun" yazar; ikisi de yoksa sayılmaz, söylenir.
  Cinsiyet, okulun ili gibi sistemde olmayan koşul `ek` alanında uyarı olarak yazılır. Kişi yalnız zaten görebildiği öğrenciyi görür; rol önizlemesinde öğrenci çıkmaz.
  "Öğrenciye göre" görünümü aynı hesabı tersinden yapar. Takvimden açılan yarışmada takım seçicisi uymayanı gizler ("Bütün öğrenciler" ile açılır).
- **Malzeme**: `mlz` [[kategori, [getirilecekler]]], `ver` düzenleyenin verdikleri, `yasak`, `mbil` not. Bizde olup olmadığı ve fiyat yazılmaz. **Bağlantı**: `bag` yarışma sitesi; `hb: 1` ise haber sayfasıdır.
- `tur: son` yalnız herkese açık son başvurudur. Elemeyi geçenlerin final kaydı, takım onayı gibi sonraki günler `tes` yazılır; `son` yazılırsa kaydı bitmiş yarışma açık görünür.
- **Durum** elle yazılmaz, tarihten hesaplanır (`yrDurum`); `durum` alanı yalnız tarihi olmayan satırda kullanılır. Kaydı biten yarışmada "Gelecek sezon" yazar.
- `boy` ([en az, en çok] kişi) yalnız kuralı bilinen yarışmada vardır; "Takım kur" bunu takım boyuna yazar.
- **Sayfa** (`yarisma-takvimi.html?g=yaklasan|ay|hepsi`, `?k=<kod>`): yaklaşanlar, ay görünümü, bütün yarışmalar; süzgeçler; tek yarışma sayfası.
  "Takım kur" Yarışmalar'da (6.36) `katalog_kod` bağlı kayıt açar; takımlar aynı sayfada tek seferde kurulur (6.66).
- **Tarama yerleri**: düzenleyenlerin sayfaları esastır. Yeni yarışma aramaya robotyarisi.com.tr, trbl.org.tr, yarismarehberi.com ve hubcup.educathub.com.tr listeleriyle başla; listede yazan, düzenleyenin sayfasından doğrulanmadan kataloğa girmez.
- **Bilişim ve ücret** (2026-12-31, Fettah'ın isteği): `bil: 1` bilişim alanı (kodlama, algoritma, siber güvenlik, yapay zekâ, robotik, dron, bilgisayarla tasarım ve mühendislik).
  Takvim ilk açılışta yalnız bunları gösterir ("Yalnız bilişim" / "Bütün alanlar" düğmesi); öbür alanlar silinmedi. `ucretli: 1` kayıt, sınav ya da zorunlu set için para ödenir, `bedava: true` ücretsiz,
  ikisi de yoksa "Ücreti bilinmiyor" (nereye bakıldığı `ucret`'te). Düğmelerdeki sayı, öbür süzgeçler dururken kaç yarışma çıkacağıdır. Adres: `u=ucretli|bedava|yok`, `b=hepsi`.
- **Kurum koşulu** (2026-12-31, Fettah'ın kuralı: kurum belediyeye bağlı, yalnız MEB okulu, özel okul ya da Deneyap diyen yarışmaya giremez): `kk: "okul"` yalnız okul üzerinden,
  `kk: "serbest"` okul şartı yok, yoksa kuralda yazmıyor; `kkn` dayanağı. "Öğrenci okulda okuyor olmalı" kuralı kurumu dışlamaz. `okul` olanlar ilk açılışta gizlidir, sayısı yazar, "Göster" ile açılır.
  Yalnız bilişim satırlarına bakıldı. Öğrencinin sayfasında (6.52) görünmeye devam ederler: öğrenci kendi okulundan girebilir.
- Takip edilen yarışma alan ve kurum süzgecine takılmaz.
- **Bildirim**: zilde "Yaklaşan yarışma". Bilişim alanındaki, okullara özel olmayan `evet`/`sart` yarışmaların son başvurusu, takip edilenlerin bütün günleri `YR_UYARI_GUN` (21) gün kala düşer; gizlenen düşmez.
  Günde bir kez hesaplanır (localStorage `da_yr_zil`), takvim açılınca görülmüş sayılır.
- 52 canlı değilse takvim ve bildirim çalışır; takip, gizleme ve takım düğmeleri çıkmaz. Öğrenci bu sayfayı görmez, ama katalog dosyası herkese açıktır.

### 6.38 Bilgi Evi ve Çocuk Üniversitesi dersleri ayrı; haftanın konusu (53, `js/site.js`)
**Ders ayrımı.** Dersin kurum türü `dersler.kurum_turu` (`bilgi_evi`, `cocuk_universitesi`, boş = ikisinde de). 53 canlı değilken ekran `DA_DERS_KURUM`'a bakar.
- **Öğretmen**: yalnız ders verdiği kurum türünün derslerini görür. İki kurumda da çalışan ikisini görür; sol menüde bir kurum seçince listeler o kuruma iner, sayfa kilidi bütün kurumlarına bakar. Kurumu onaylanmamış öğretmen ders görmez.
- **Yönetim rolleri** (zümre başkanı, koordinatör, kurum yöneticisi, şef, geliştirici) hepsini görür. **Öğrenci** yalnız kendi dersini (6.0).
- Ortak kural `daDersAcik(K, ders, secili)`. Uyan yerler: ana sayfa (panelden eklenen ders kartları dahil) ve ders sayfası (`daMufredatKapisi`, `daOzelKartlar`), oturum/tahta/adım/atölye sayfaları ve dersin yardımcı araçları (`daDersKilidi`, `DA_DERS_ARAC`), `ders.html`, panelde "Derslerim" ve ders seçimi, Derslerim'de şube alma, Müfredat ("Eklediğimiz dersler" dahil), Ek etkinlikler, Oyun atölyesi, Öğretmen notları, Sınıf defteri, Blok Sözlüğü'nün üstteki yol bağlantısı (`daKirintiSuz`).
- **Panelden eklenen dersin türü** (`ozel…`) derlemede bilinmez. `daKurumGetir` öğretmende `dersler.kod, kurum_turu` okuyup `DA_DERS_TUR`'a yazar; orada olmayan `ozel…` ders öğretmene kapalıdır (`ders_oku` başka kurumun dersini vermez).
- Yeni bir ders aracı sayfası eklenirse `DA_DERS_ARAC`'a yazılır. Kitap, blok sözlüğü, Scratch ve oyunlar ortaktır.
- Panelden eklenen dersin türü Müfredat'taki ders formunda seçilir (`ders_turu_ayarla`). Öbür türde şubesi olan dersin türü değişmez.
- Veritabanı: `ders_oku`, `oturum_oku`, `modul_oku` girişli öğretmene öbür türü vermez; girişsiz istek (tanıtım sayfası, öğrenci `anon`) hepsini okur. Şube ya da kurum müfredatına yanlış türde ders yazılamaz (tetikleyici). **Sınır:** durağan sayfalar herkese açık dosyalardır; kilit yalnız ekrandadır.

**Haftanın konusu.** Eskiden panel `guncel_oturum_id`'yi gösterirdi; konu "işlendi" olunca şube sonraki konuya geçtiği için aynı hafta yanlış konu görünürdü.
- `daHaftaKonusu(s, O, Y, T)`: bu hafta (pazartesi–pazar) ders kaydı varsa o kaydın konusu, hafta bitene kadar; altında "Sıradaki". Kayıt yoksa şubenin şu anki konusu. Hafta tatilse ve kayıt yoksa "Bu hafta ders yok: neden" ve sıradaki konu.
- Plana göre geride/önde hesabı da bu hafta işlenen derse bakar (`daHaftaGecikme`).
- **Şu anki konu işlenmiş konunun gerisinde kalırsa** (2026-12-29, 5D'de görüldü: Oturum 13 işlendi, şu anki konu 13'te kaldı, panel "1 geride" dedi): Sınıflarım > şube ayarında uyarı ve "Oturum N'e geç" düğmesi (`sonIslenen`). Şube ayarındaki Kaydet (tarih, gün) oturum seçimine dokunulmadıysa `guncel_oturum_id` yazmaz; başka cihazda açık kalmış eski sayfa ilerleyen konuyu geri çekemez. Geri ya da seçimle işlenmiş bir konuya dönülürse onay sorulur (`islenmiseGeriOnay`). Konunun kendisi (`ders_bitti`) ve hesap değişmedi; değişiklik kaydı tutulmadığı için 5D'de konunun nasıl geri kaldığı kesin bilinmiyor.
- Görüldüğü yerler: panelde "Bu haftam"; zümre başkanı ve koordinatörde yeni ilk bölüm "Bu hafta" (`bolumHafta`); Kurumum; ana sayfa ve ders sayfası; Sınıflarım şube özeti; öğrencide portfolyo ve ana sayfa.
- Öğrencinin ana sayfası `da_ogr_ozet.hafta`'yı okur (portfolyo açılınca yazılır). Ana sayfa `ogr_profil` çağırmaz, çünkü o işlev öğrenciyi "bugün girdi" diye işaretler.
- Durağan "Bu hafta" kartları (`week_cards`, `week_banner`) girişli kişide gizlenir; bir şubeye bağlı değildirler.
- Deneme (2026-12-25): yerel Postgres 16'da 01–53, 53 iki kez; beş öğretmen türü ve ziyaretçi. Ekranda sahte veriyle 1366 ve 360 px: Bilgi Evi, Çocuk Üniversitesi, iki kurum, kurumsuz öğretmen, zümre başkanı, iki öğrenci, ziyaretçi. Gerçek hesapla denenmedi.

### 6.39 İşlem ve Algoritma dersi ve ekranda yapılan çalışma kâğıtları (54, `js/etkinlik.js`)
**Mantık.** Kâğıt tek resimdir. Üstüne aynı ölçüyle görünmez parçalar oturur: kart (K), yapıştırma yeri (Y), yazı (T), işaret (M), boya karesi (P), çizgi eşi (L), yön haritası (R). Öğrenci çıktıda ne yapıyorsa ekranda onu yapar.
- **Sayfalar:** konu sayfasında (`ders.html`) "Çalışma kâğıtların" kutusu; kâğıt `etkinlik.html?k=<konu kodu>&e=<kâğıt>`. 32 oturum, 67 kâğıt: 62'si kitapçıktan, 5'i (2-2, 4-2, 5-4, 30-1, 30-2) kitapçıkta sayfası olmadığı için hazırlandı.
- **Öğrenci:** kart kes (dokun ya da sürükle), yapıştır, döndür, çoğalt; kalem, düz çizgi, boya, silgi; yaz, işaretle; geri al; büyüt; yazdır. Kartın içine çizilen çizim kartla taşınır. "Kontrol et" doğru, yanlış ve boş yerleri gösterir; tek doğrusu olmayan yer sayılmaz. Yön kâğıtlarında "Çalıştır" piyonu yürütür.
- **Kayıt:** her değişiklik önce tarayıcıya (`da_etk_…`), 3,5 saniye sonra sunucuya. İnternet yoksa çalışma tarayıcıda bekler. "Öğretmenime ver" teslim zamanını yazar.
- **Öğretmen:** konu sayfasında şube seçer, kim başladı, kim verdi görür; öğrencinin kâğıdını salt okunur açar, not yazar.
- **Sınır:** doğru cevaplar `js/etkinlik/algoritma.json` içinde, yani herkese açık; puan öğrencinin tarayıcısında hesaplanır. Not vermek için değil, kendini denemek içindir.
- **Üretim:** kâğıt tanımı `kaynak/etkinlik/algoritma.py`, kendi kâğıtlarımız `ek_kagitlar.html`; `cd kaynak/etkinlik && python3 uret.py <kitapçık.pdf>`. Kitapçık depoda durmaz. Konu metinleri `mufredat.py`, `python3 uret_sql.py` 54'ü yazar (şablon `54_sablon.sql`).
- Kitapçıktaki eksikler: 5-3'te 10 adım gerekir, 7 kutu vardı (3 eklendi); 6-2'de 13 gerekir, 12 vardı (2 eklendi); 6-1 ve 6-2'de kart yetmez ("Çoğalt"). 23-2'deki ek soru BATI değil BAPĞ verir, denetlenmez. Şifre kâğıtları 29 harfli alfabeyle: +3'te A→Ç.
- **Anında kontrol, boş baskı, portfolyo, zengin tahta (2026-12-31):** 6.88.
- Deneme (2026-12-25): yerel Postgres 16'da 54 iki kez, 24 izin ve sınır denetimi. Ekranda sahte veriyle 1366 ve 360 px: 67 kâğıdın hepsi doğru cevapla açıldı; kesme, sürükleme, çizim, eşleştirme, yazı, boya, silgi, teslim, öğretmen notu, baskı. Gerçek hesapla denenmedi.

### 6.43 Üç seviyeli robotik müfredat taslağı (`robotik-yeni*.html`, 2026-12-23)

- Sıra: 1. Seviye keşif (Scratch, 3B, simülasyon) → 2. Seviye yapım (mBot2, gerçek Arduino, ilk model) →
  3. Seviye mühendislik (4 × 8 haftalık döngü). Her haftada `once` / `sonra` alanı sarmal bağı kurar.
- Yalnız zümre başkanı görür (Fettah'ın isteği, 2026-12-23): `daYeniMufGorur()` (`js/site.js`; `zumre_gor` yetkisi ve seçili rol
  zümre başkanı ya da rol seçilmemiş). Tek açılış yeri sol menü › **Müfredat** başlığı › **Yeni müfredat**. Öğretmende ne menüde
  ne sayfada açılır; ana sayfa, robotik ders sayfası ve `mufredat.html` içinde bağlantı yoktur.
- Hafta alanları: `kod, once, sonra, flow_120, destek, zengin, kanit, guvenlik, odev, notebook, malzeme`; isteğe bağlı
  `blocks`, `arduino_code`, `python_code`, `kart="esp32"`. 1. Seviyede bu ek alanlar `robotik_akademi_data._EK` içindedir.
- MEB kodları (RK1, RK2, YZU) yalnız yayımlanmış programlardan alınır. 3. Seviyenin resmî düzeyi yoktur.
- Kod değişirse UNO kodları `arduino-cli compile -b arduino:avr:uno`, ESP32 kodu `esp32:esp32:esp32` ile derlenir
  (kütüphaneler: Servo, Stepper, LiquidCrystal, DHT sensor library, IRremote 4.x), Python kodları çalıştırılır.
- Kapı yalnız tarayıcıdadır (HTML herkese açık depodadır): bu sayfalara kişisel ya da gizli bilgi, kitapçıklardan
  aynen alınmış metin konmaz. Sayfalarda `noindex` vardır.

### 6.44 Satranç (49, 62, `satranc.html`, `js/satranc.js`, 2026-12-24)

Fettah'ın isteği: "aynı anda iki kişi aynı sınıfta satranç oynasın".

- **Akış**: öğrenci sınıf arkadaşını çağırır (5 dakika geçerli), o kabul edince oyun başlar; renkler rastgeledir. Karşılıklı çağrı
  oyunu hemen başlatır. Öğrencinin aynı anda tek oyunu olur; 45 dakika hamlesiz oyun yarıda kalmış sayılır. Çağrı başka
  sayfadaki öğrenciye `ogr_nabiz` ile duyurulur (`daSatrancCagri`, en geç 1 dakikada).
- **Öğretmen öğrencisiyle** (62, 2026-12-26, Fettah: "öğretmen öğrenciyle oynayabilsin online"): öğretmen kendi şubelerinde o an sitede olan
  öğrencileri görür ve çağırır; kabul edilince oyun iki ekranda birden açılır. Yalnız öğretmen çağırır. Öğretmenin de aynı anda tek çağrısı ve
  tek oyunu olur. "Satranç sayfasına dön" ile oyunu bırakmadan izleme listesine geçebilir, "Oyuna dön" ile sürdürür. Zümre başkanı ve kurum
  yöneticisi bu oyunu yalnız izler; kendi şubesi olan başkan da oynar.
  - Tabloda öğretmenin oturduğu taraf (`beyaz_id` ya da `siyah_id`) boştur, kişi `ogretmen_id`'dedir. Kim olduğunu soran her yer
    `satranc_taraf` / `satranc_rakip` kullanır; `beyaz_id` ile doğrudan karşılaştırmak boş değerde sıra denetimini sessizce geçirir.
  - `ogr_satranc_*` ve `ogt_satranc_*` yalnız kimliği doğrular, işi ortak `satranc_hal`, `satranc_hamle_isle`, `satranc_islem_isle` yapar.
  - Oturumu biten öğrencinin oyunu sunucuda kalır; yeniden girip sayfayı açınca sürer. Rakip 90 saniye görünmezse oyun yarıda bitirilebilir.
  - 62 canlı değilse öğretmende yalnız izleme görünür.
- **Güven sınırı**: kuralı sunucu denetler (`satranc_oyna`): hamle, sıra, rok, geçerken alma, terfi, mat, pat, üç tekrar,
  50 hamle, yetersiz taş. Tarayıcıdaki `daSatranc` yalnız gösterim içindir; ikisi birlikte değişir. Tablolar dışarı kapalıdır.
- **Eşleşme** (2026-12-24, ikinci sürüm): Supabase Realtime yayını, kanal `satranc:<oyun id>` (çağrının id'si oyunun da id'sidir).
  Kanaldan yalnız `h` ("yeni hal var") ve `s` ("rakip bu taşı eline aldı", yalnız görüntü) gider; tahta her zaman RPC'den
  okunur, yani kanala yazan biri oyunu değiştiremez. Kanal açıkken 7 sn'de bir, kapalıyken 1,5-4 sn'de bir yoklama sürer
  (sayfada olma bilgisi de bundan gelir). Bağlantı kopunca oyun sunucuda kalır, dönünce sürer. Sekme arkadayken durur.
- **3 boyutlu tahta** (`daSatranc3B`): dokunarak ya da sürükleyerek oynanır, boş yerden sürükleyince bakış döner. Yalnız hareket
  varken çizer. Yavaş bilgisayarda önce kalite düşer, sonra düz tahtaya geçilir (öğrenci 3 boyutu kendisi seçtiyse geçilmez).
  WebGL yoksa düz tahta açılır. Seçimler: `localStorage.da_satranc_gor` (`3b`/`2b`), `da_satranc_ses` (`0` kapalı).
  Klavye ve ekran okuyucu için düz tahta kullanılır.
- Sıralama, puan, yazışma yok. Öğretmen (`subeyi_gorur_mu`) son 24 saatin oyunlarını izler. Modül `satranc` panelden kapatılır.
- **Çevrim dışı, aynı bilgisayarda iki kişi**: girişsiz, sayfa açıldıktan sonra internetsiz; `localStorage.da_satranc_yerel`; hamle geri alınabilir.
- Deneme: SQL ve JS motoru python-chess ile 2075 konum ve 80 tam oyunda aynı; RPC akışı 40 kontrol (yerel Postgres, temel
  tablolar taklit); iki tarayıcıyla uçtan uca oyun. Öğretmen-öğrenci oyunu: SQL 84 kontrol; her PR'da iki ayrı oturumla çağrıdan mata kadar
  (`scripts/satranc.js`: `duman.js` yerel veritabanıyla, `gercek.js` gerçek girişle, kopma ve oturum bitişiyle). Canlıda geri alınan işlemde çağrıdan mata kadar çalıştı;
  gerçek kişilerle tarayıcıda denenmedi.

#### 6.44.1 Satranç bulmacaları (75, `js/satranc-bulmaca.js`, `kaynak/satranc/`, 2026-12-27)

Fettah'ın isteği: öğrenci satrançta tek başına da çalışsın (önerilen bulmacalara "hepsini yap").

- **Basamaklar**: bedava taşı al, tek hamlede mat, çatal, tek hamlede mat (zor), açmaz ve şiş, iki hamlede mat, karışık (ne arayacağı söylenmez), üç hamlede mat.
  Sıra önerilir, kilit yoktur. Her basamak kolaydan zora dizilidir. İlk iki basamakta öğrenci hep beyazdır.
- **Tek doğru hamle**: yanlış hamle tahtada görünür, nedeni kuraldan okunup söylenir ("şah f8 karesine kaçabiliyor"), taş geri gelir. İki kademeli ipucu ve
  "Çözümü göster" vardır; çözüme bakmak çözülmüş saymaz. Bitince o hamlenin neden iyi olduğu bir cümleyle yazılır.
- **Kaynak ve denetim**: konumlar kendi üretecimizle, kendi kendine oynanan oyunlardan çıkar; dışarıdan bulmaca alınmadı. Mat bulmacasında her adımda tek hamlenin
  bütün savunmalara karşı mat ettiği iki ayrı kural motoruyla kanıtlanır; taş kazanmada ikinci iyi hamle olmadığı 7 yarım hamle derinlikte aranır (`kaynak/satranc/README.md`).
- **Kayıt**: öğrencide sunucuda (`satranc_bulmacalari`), ziyaretçi ve personelde `localStorage.da_satranc_bulmaca`. Kayıt kodu `basamak-sıra`dır; bu yüzden **canlıdaki bulmacanın sırası
  değişmez**, yenisi sona eklenir. 75 yoksa ya da internet kesikse öğrencinin çözdüğü tarayıcıda bekler, sonraki açılışta gider. Sunucu çözümü denetlemez: not ve sıralama yoktur. Aynı sınıfın başka dersindeki öğrenci satırı (6.68) ayrı kayıttır.
- **Öğretmen** "Öğrencilerimin çözdükleri"nde gördüğü şubeleri (`subeyi_gorur_mu`) okur: kaç bulmaca, kaçı yardımsız, en ileri basamak.
- Bulmaca düz tahtayla açılır (`da_satranc_bgor`), 3 boyutlu tahtaya geçilebilir. Bulmaca çözen öğrenciye sınıf arkadaşının ya da öğretmenin çağrısı yine düşer.
- **Adres**: `satranc.html#bulmaca`, `#bulmaca=catal`, `#bulmaca=catal-7` (ödeve bağlantı konabilir).
- **Deneme**: `scripts/satranc-bulmaca.sql` (19 denetim), `kaynak/satranc/denetle.js`, `scripts/satranc-bulmaca-ekran.js` (bütün bulmacalar tıklanarak çözülür; `atolye` işinde).

### 6.40 Şube eğitim öğretim yılına göre açılır (55)

- **Sorun**: şube alınınca başlangıç "bugün", konu "1" yazılıyordu; aralıkta açılan şube yılın başındaymış gibi görünüyordu.
- **Kural**: şubeye ders ilk kez verildiğinde (ya da dersi değiştiğinde) `sube_yil_basi_once` başlangıcı eğitim yılının ilk
  günü yapar, `sube_yil_basi_sonra` şu anki konuyu `takvim_durumu`nun bu haftaki `plan_no`'su yapar (tatiller düşülür).
- Bu yılın içinde elle verilen başlangıç korunur; geçen yıldan kalan başlangıç yeni yılın başına çekilir.
- Yıl: bugünü kapsayan yıl, yoksa sıradaki yıl (yazın açılan şube 1. konudan başlar), o da yoksa bugün.
- Şube nereden açılırsa açılsın (Derslerim, Sınıflarım, `sube_ata`) aynı kural geçerlidir. Açık şubelere dokunulmaz.
- Geçen haftalar "yoklama yok" diye sayılır; bu, eylülde başlayan bütün şubelerle aynıdır.

### 6.41 Ders programı (56, `program.html`, `js/program.js`)

- **Yapı**: eğitim yılı → gün + kurum (`program_gunleri`) → ders saati (`program_dersleri`) → isteğe bağlı şube.
- **Öğretmen** iki adımda girer: 1) hangi gün hangi kurumda (yalnız onaylı kurumları; aynı gün iki kurum olabilir),
  2) o günün saatleri ve şubeleri. Şubesi olan günler öneri olarak gelir, saati yazılmamış şubeler kesik çizgili düğmedir.
- **Eşleşme**: şube seçilince `subeler.ders_gunu` programdaki gün olur (gün farklıysa önce sorulur), akademik takvim ona göre
  hesaplanır. Boş şube seçilirse `ogretmen_sube_al` ile öğretmene atanır, sonra eşleşir. Şubesiz ders de yazılabilir.
- **Kurallar** (veritabanında): saatler kurumlar arasında da çakışamaz; plan şube başına tek gün olduğundan bir şube tek günde olabilir;
  başka kurumun ya da başka öğretmenin şubesi eşleşmez. Gün ya da ders silmek şubeyi ve öğrencileri etkilemez.
- Şube el değiştirir ya da silinirse eski programdaki satır adıyla kalır, bağ kopar.
- Şubenin günü başka sayfadan değişirse programda "Şubede ders günü … yazıyor" uyarısı çıkar; program kendiliğinden değişmez.
- **Yönetim** salt okunur görür (`program_ekip`): zümre başkanı zümresini, kurum yöneticisi yalnız kendi kurumundaki günleri; programını
  girmeyenler ayrıca yazılır.
- **Saat nerede görünür**: `daProgramGetir` ile Derslerim, ders planı, panel "Bu haftam" ve ana sayfa; şubeler gün ve saate göre dizilir.
  Sol menüdeki "Kurumum" o gün gidilen kurumla açılır.
- Yeni eğitim yılında program boş başlar; eski yılınki durur.

### 6.42 Ücretsiz eğitimler (57, 59, `egitimler.html`, `js/egitim.js`)

- Öğretmenler için ücretsiz eğitimlerin ortak listesi. Etkin her personel görür ve ekler; eklenen hemen herkese görünür, onay beklemez.
- **Alanlar**: bağlantı, ad, konu, dil, belge; isteğe bağlı veren kurum, süre, son başvuru günü, kısa bilgi. Kartta ekleyenin adı yazar.
- **Yetki**: ekleyen kendi eğitimini, tam yetkili hepsini düzeltir ve siler. Tabloya doğrudan erişim yok. Öğrenci ve ziyaretçi göremez.
- **Aynı bağlantı** iki kez eklenmez: `egitim_adres_ozu` http/https, www, alan adının harfi, sondaki / ve `utm_` farkını yok sayar; yolun büyük küçük harfi fark sayılır.
- Son başvurusu geçen eğitim silinmez, alttaki "Başvurusu bitenler" bölümüne iner. Kişi başı günde en çok 40 ekleme.
- **Başlangıç listesi** (12 eğitim, 2026-12-25'te kaynakların sitesinden bakıldı) yalnız tablo boşken eklenir; silinen geri gelmez. Belgesi doğrulanamayanda etiket çıkmaz.
- **Kurumlar** (59): BTK Akademi, Enstitü İstanbul İSMEK, Boğaziçi Enstitüsü (Boenstitü), Udemy, Turkcell, ATADEMİX, Cisco'dan 29 eğitim. Yalnız dosya ilk çalıştığında eklenir; silinen geri gelmez, listede olan bağlantı atlanır.
- **Belgesi ücretli** (`ucretli`): dersi ücretsiz, belgesi parayla olan (Boenstitü 2026-12-25'te 990-1.290 TL). "Belge verenler" süzgecine girmez.
- Udemy otomatik erişime kapalı olduğundan kursları arama sonucundan alındı; ücretsiz kurslarında bitirme belgesi yok.
- Menüde öğretmen ve yönetim rollerinde ilk grupta. Site bağlantının gerçekten ücretsiz ya da açık olduğunu denetlemez.

### 6.45 Toplantı akışı (58, `toplanti.html`, `js/toplanti.js`)

- **Yer**: zümre başkanı rolünde sol menü › Toplantı akışı. Yalnız `zumre_gor` (kendi zümresi) ve tam yetkili; kural veritabanında (`idari_yetkim`).
- **Muhatap başına gündem** (`KIME`): şef = sonuç ve ihtiyaç (20 dk), koordinatör = işleyiş (40 dk), eğitim danışmanı = eğitim niteliği (40 dk).
  Maddeler `MADDE`'dedir; sıra, süre, çıkarma, ekleme ve kendi maddesi ekrandan değişir. Yeni toplantı, aynı kişiyle yapılan son toplantının
  düzenini alır (notlar gelmez).
- **Veri**: kayıt, grup, devam, sınav `js/idari.js` `daIdariOzet`'ten (panelle aynı hesap); şube, yoklama, kazanım, zor konu, konu sınavı,
  yarışma, takvim, onay sayıları `toplanti_veri`'den; plana göre fark `takvim_durumu`'ndan; yaklaşan yarışma katalogdan. Bu verilerin hiçbiri
  elle yazılmaz; her maddenin altında düzeltileceği sayfanın bağlantısı vardır. **Öğrenci adı dönmez ve gösterilmez.**
- **Toplantıdan önce tamamla**: zümre başkanının takip edeceği eksikler (boş sayı, öğretmensiz grup, hesabı olmayan öğretmen, yoklamasız ve geride
  şube, girilmemiş program, bekleyen onay).
- **Kararlar**: karar, sorumlu, son gün. Her karar alındığı toplantının tarihi altında durur; açık olanlar aynı kişiyle sonraki toplantının ilk maddesinde
  kendi tarihiyle hatırlatılır, yeni kararlar yeni tarihe yazılır. İş takibine eklenir (6.79).
- **Toplantı yapıldı**: o günün verisi `toplantilar.veri`'de saklanır; sonraki toplantıda ▲▼ ile değişim görünür. Kapalı toplantı değişmez, yeniden açılabilir.
- **Sunum** tam ekran, ok tuşları ve kaydırma, madde süresi; **PDF** A4 dikey. Yazılmamış ihtiyaç ve boş karar maddesi ikisinde de çıkmaz.
- 58 canlı değilse sayfa "Toplantı akışı henüz açılmadı." der.

### 6.46 Ek etkinlikler (`ek-<oturum>.html`, `okuldan.html`, `css/ek.css`)

- **Kaynak**: "Yapay Zekâyı Okuldan Öğrendim" (okuldanogrendim.com.tr; özgün içerik MIT, CC BY-NC-SA 4.0). 19 modül, 51 ders; hepsi yerleşti.
  Metinler 5-8. sınıf düzeyinden 4-5. sınıfa sadeleştirilip yeniden yazıldı; fotoğraf, logo, video ve çalışma kâğıdı alınmadı.
- **Yer**: 65 etkinlik: Dijital Dünya 28, Tasarım 20, Robotik 8, İşlem ve Algoritma 9. Oturumun planı, süresi, sınavı ve kataloğu değişmez;
  etkinlik ayrı sayfadır. Oturum sayfasında başlıktaki "Ek etkinlik" düğmesi ve "Ek etkinlik" kutusu; panelden eklenen derste `js/ders.js` `ekKutu`
  (`DA_EK`, derlemede `ders.html`'e yazılır, anahtar konu kodu).
- **Veri**: `kaynak/okuldan_dijital.py`, `okuldan_diger.py` (etkinlikler), `okuldan_data.py` (modüller, `ALINMAYAN`, `kontrol()`). Eksik alan,
  hatalı cevap sırası ya da yerleşmemiş ders derlemeyi durdurur. SQL gerekmez.
- **Sayfa**: amaç, resim, tablo, dört adım, iki soru, öğretmene ipucu (`.tonly`), ekranda oyun (`js/dd-atolye.js`), kaynak ve lisans satırı.
  Hiçbir şey kaydedilmez. İpucu gizli bilgi değildir (sayfa kaynağında durur). "Adımları yazdır" yalnız adımları tek A4 sayfaya basar (ipucu çıkmaz).
- **`okuldan.html`**: sol menü › Müfredat › Ek etkinlikler (personel). Derse göre liste ve modül modül yerleşim; öğretmen kendi kurum türünün derslerini görür.
- **Ders ayrımı**: `ek-` sayfaları `daDersKilidi`'ndedir; panelden eklenen dersin ek sayfaları başka dersin öğrencisine kapanır.

### 6.47 Canlı ders (60, `js/canli.js`, `css/canli.css`, 2026-12-25)

Fettah'ın isteği: öğretmen dersi başlatınca konu öğrencilerin ekranında açılsın, ders sürerken sitede başka bir şey yapamasınlar,
tam ekranda kalsınlar. Bu bölüm çevrim içi moddur; internetsiz hâli 6.51'dedir.

- **Öğretmen**: tahta sayfasında (`tahta-<konu>.html`, `ders.html?…&tahta=1`) "Dersi başlat". Şubesini seçer (`?sube=` ile gelirse seçili).
  Sayfa ve video durumu kendiliğinden gider. Düğme "Derste 5/8" yazar; panelde herkesin durumu görünür, ayrılanın adı kırmızı çıkar.
  Başka konunun tahtasında "Bu konuya geçir", sitenin öbür sayfalarında "Ders sürüyor · Tahtaya dön · Dersi bitir" şeridi çıkar
  (`localStorage.da_canli_ogt`). Kalem çizimi ve kura öğrenciye gider (77, aşağıda); süre ve PDF sunumlar gitmez.
- **Öğrenci**: hangi sayfada olursa olsun ders katmanı açılır; altındaki sayfa kapanmaz, yazdığı kaybolmaz. "Derse katıl" bir kez basılır
  (tarayıcı tam ekran için dokunuş ister). Sunum tahta sayfasının kendisidir: iframe, `izle=1` (`daIzle`), dokunulamaz. Video sessiz oynar.
- **Video öğrencide ekranı kaplar** (2026-12-27, SQL yok): öğretmen oynatınca büyür, durdurunca kare büyük kalır, video bitince ya da sayfa
  değişince slayt geri gelir. Öğretmenin videoyu kendi ekranında büyütüp küçültmesi öğrenciye gitmez, gerek de yoktur. Büyütme çerçevenin
  içinde CSS iledir (`kapla`, `.cnl-tam`): tarayıcının video tam ekranı öğrencinin dokunuşunu ister ve `pencere` ("ayrıldı") saydırırdı.
  Videolu slayt yalnız Dijital Dünya ve Tasarım tahtalarındadır; panelden eklenen konunun tahtasında (`ders.html`) video yoktur, konuya eklenen
  YouTube bağlantısı da tahtada açılmaz. Böyle bir slayt eklenirse `<video>` ise kendiliğinden büyür, YouTube çerçevesi büyümez.
- **Kalem öğrencide** (77, 2026-12-27): öğretmenin çizdiği, yazdığı, sildiği ve geri aldığı yaklaşık yarım saniyede öğrencide görünür; çizgi
  bitmeden de gelir. Kalemi kapatınca kalkar, açınca geri gelir; Temizle ve sayfa değişimi siler. Yol: `kalem.anlik()` → `DA_TAHTA` (`js/site.js`) →
  `tahtaBasla` → `ogt_canli_cizim`. Nesneler değişmediği için her birine numara verilir; öğretmen yalnız yenileri, öğrenci yalnız elinde
  olmayanları (`p_bilinen`) taşır. `eksik` dönerse hepsi yeniden yollanır. Konu değişince ya da ders bitince tetikleyici (`canli_tahta_sil`) siler.
- **Çizim kaymasın**: slayt her ekranda başka dizilir (yazı boyu ekran ölçüsünden gelir). Bu yüzden **çizim varken** öğrencinin çerçevesi
  öğretmenin penceresi ölçüsünde (`ekran`) açılır, yalnız slayt alanı kalacak biçimde küçültülür (`cizim`). Çizim kalkınca slayt yine öğrencinin
  ekranına göre dizilir. Dik telefonda çizimli slayt küçük görünür. Çizim varken video büyümez: tahtada ne varsa o görünür.
- **Kura öğrencide** (77): öğretmen kutuyu açınca açılır, "Çek"te onlarda da döner ve aynı adda durur, kapatınca kapanır. Öğrencide düğme ve ses
  yoktur. Öğretmen kimlik yollar, adı sunucu dersin şubesinden bulur. Ders sürerken kura dersin şubesinden çekilir; öğretmen kutuda başka şube
  seçerse kura öğrencilere gitmez ve kutuda bu yazar. Yerel sınıfta (6.51) liste olmadığı için numara kurasıdır.
- **Yük**: aralıksız çizimde öğretmenden saniyede en çok 2 istek, öğrenci başına da o kadar okuma. Yavaş bilgisayar ara halleri atlar, son hali alır.
- **Kilidin sınırı**: site pencereyi kapatmayı ya da küçültmeyi yasaklayamaz. Yapılan: katman altı `inert`, tuşlar kapalı,
  `navigator.keyboard.lock` (Chrome/Edge, tam ekranda), kapatırken soru, öğretmene haber. Kesin kilit Windows kiosk ayarıdır.
- **Durumlar** (`canli_katilim.durum`): `katildi`, `pencere` (tam ekrandan çıktı), `arka` (başka pencere), `kapatti` (30 sn ses yok; arkadaysa 100 sn).
  Kaydı olmayan: `bekliyor` (sitede) ya da `yok`. Yalnız son dersin kaydı durur; devam ve not yerine geçmez.
- **Kilitli kalmama**: öğretmenden 3 dakika ses gelmezse ders biter; öğrenci 3 dakika sunucuya ulaşamazsa katman kalkar. Süren derste
  öğrencinin oturumu en az 10 dakika uzar.
- **Güven sınırı**: yalnız `sube_sahibi_mi` başlatır, ilerletir, bitirir. Realtime `ders:<şube id>` kanalında yalnız `h`, `c` ve `d` haberi vardır (çizim ve ad kanaldan geçmez);
  hal hep RPC'den okunur, kanala yazan biri dersi değiştiremez. Kanal oturumsuz istemciyle açılır. Yoklama (kanal açık/kapalı): derste
  8 / 2,5 sn, ders yokken 20 / 10 sn; 60 sn arkada kalan boş sekme bağlantıyı bırakır.
- SQL 60 canlı değilken ya da modül `canli_ders` kapalıyken düğme ve katman çıkmaz.
- Deneme (yerel veritabanı, gerçek Realtime, iki öğrenci): ders 0,9 sn'de açıldı, sayfa 0,2-0,3 sn'de değişti, ayrılma 1,3 sn'de göründü.
  Gerçek sınıfta, okul ağında ve gerçek Windows'ta Alt+Tab ile denenmedi.

### 6.48 Tek düzen: taşma, başlık ve düğme kuralları (`css/site.css` sonundaki "Tek düzen" bölümü, 2026-12-26)

Fettah'ın isteği: ekran görüntüsüyle bakıp mobil ve webde taşan, kesilen, mantıksız duran yerleri gidermek. 8 rolde 359 ekran
(telefon 390 px, bilgisayar 1280 px) uydurma ama dolu veriyle görüntülendi ve ölçüldü.

- **Taşma**: `main` içindeki seçim ve yazı kutuları kabından geniş olamaz; `.ad-duzen`, `.ekle-kutu`, `.hform`, `.pbas`, `.msj-ust` çocukları
  küçülebilir. Tek sütunlu ızgara `1fr` değil `minmax(0,1fr)` yazılır (`1fr` içeriği kadar genişler ve sayfayı taşırır). Geniş tablo
  `.tablo-kay` içine konur, kendi içinde kayar. Telefonda tablo düğmeleri (`td.act`) alt alta iner.
- **Sayfa başı**: ilk kart üst çubuğa her sayfada aynı uzaklıkta; başlık 26 px (telefon 22 px), başlık ile yazı ve düğme arasındaki boşluk aynı.
  Ana düğme her yerde marka mavisi (siyah ana düğme yok).
- **Telefonda dokunma**: üst çubuk, menü satırı, panel düğmesi ve form kutusu en az 44 px, küçük düğme en az 40 px.
- **Öğrencinin adım sayfası ve tahta telefonda**: yazı 16–18 px'ten küçük olmaz, ileri ve geri düğmeleri altta, sığmayan kısım kaydırılır
  (`daSigdir` telefonda en çok 0,85'e iner).
- **Portfolyo**: karne kutuları ve kısayol düğmeleri yalnız ilk sekmede; öbür sekmeler ad satırından hemen sonra içerikle başlar.
  Çıkış sol menüde her sekmede durur. **Sınıflarım**: KVKK notu açılır satırda (yazı aynı).
- **Ders programı metni** (`daProgramGetir`): aynı şubenin başka günü kendi adıyla yazılır; üç ve daha çok günde yalnız günler.
- **Konu kartı çizimi** (`robotik_data.py` `_satir`): SVG yazısı kendiliğinden bölünmez; iki satıra bölünür, sığmayanın sonuna … konur.

### 6.49 mBot ve mBot2 dersi (`mbot*.html`, `mbot-rehber.html`, `js/robot.js`, 2026-12-26)

Fettah'ın isteği: mBot ve mBot2'yi sıfırdan zirveye öğreten dersler, çalışan örnek projeler, kodları belli olsun. Hangi şubeye
verileceğini kendisi seçer; derleme hiçbir şubeye ve öğretmene bağlamaz.

- **Ders**: kod `mbot`, 24 oturum, 7 modül, 5. sınıf ve üzeri. `COURSES["mbot"]["kurum"] = ""`: iki kurum türüne de açık
  (`kurum_of`; veritabanında `kurum_turu` boş kalır, 53). `"hafta": False` ana sayfadaki "Bu hafta" kartını, `"sinav": False` konu
  sınavı kutusunu kapatır: sınav soruları ve öğretmen notu henüz yazılmadı. Sorular yüklenince `sinav` satırı silinir.
- **İki robot, iki kod**: mBot (mCore, Arduino C++) ile mBot2'nin (CyberPi, Python) kodu ayrıdır. Sayfada ikisi de durur;
  `html[data-robot]` seçilmeyeni gizler, seçim tarayıcıda kalır (`da_robot`). 1-17. oturumda bloklar, 18'den sonra metin önce açılır.
- **Blok yazımı** (`mbot_data.py`): satır = girinti (2 boşluk) + tür harfi + metin. Görüntüsü gerçek mBlock'tan gelir (6.53). Adların
  sözlüğü `mbot-rehber.html`'dedir.
- **Ortak ders**: `DA_DERS_KURUM`'da kurumu boş yazılan ders (`daOrtakDers`) iki kurum türünün öğretmenine ve hangi derse kayıtlı olursa olsun bütün
  öğrencilere açıktır; ana sayfada öğrencinin kendi dersinin yanında "Herkese açık ders" olarak durur. Hiçbir şubenin dersini değiştirmez.
  Öğretmende sol menüde, panelin Dersler bölümünde ve Derslerim'de "Herkese açık dersler" kutusunda şubesiz ve onaysız görünür (`daOrtakKartlar`).
- **Oturumun sırası** (`mbot_ders.py`): Hatırla, Tahmin et, Çalıştır, İncele, Hatayı bul, Değiştir, Kendin yap. 60 ve 120 dakikalık planlar bu sıraya göredir.
  Oturum sayfasında öğretmene üç düzeyli değerlendirme tablosu vardır (Başlıyor, Yapıyor, İleride).
- **Kod değişirse** ikisi de denenir: `cd kaynak/robot/deneme && python3 deneme.py` (metin) ve `BLOK=1 python3 deneme.py` (blok), `BLOK=2` (mBlock'un ürettiği kod),
  sonra `python3 belge_denetim.py` (mBot2'de belgede olmayan işlev var mı). `g++` gerekir. Oturum numarası verilirse yalnız onu dener.
- **Denemenin sınırı**: sanal robot mantığı, sırayı ve sayıların makul olduğunu gösterir. mBot kodu gerçek kütüphaneyle değil,
  aynı işlev adlarını taşıyan `MeMCore.h` taklidiyle derlenir. Gerçek robotta denenmedi; hız, dönüş süresi ve eşikler robota,
  pile ve zemine göre ayarlanır (her sayfada Ayarlar tablosu).
- Sanal robotta öğrenilen: çizgiyle çevrili alanda 2,5 cm'lik bantta robot 20 denemede 1-2 kez dışarı çıktı, 4 cm'de 80 denemede hiç
  çıkmadı. Bu yüzden 23. oturumun bandı iki sıradır.
- Yan etki: `_fmt_inline_tokens` artık iç içe `<…>` koşulunu da çizer; robotik-yeni 5 ve 9'daki üç blokta fazladan görünen `<` düzeldi.

### 6.50 Masaüstü teması (`js/site.js` `daPencere`, `daMasaustu`; `css/site.css` sonundaki "Masaüstü teması", 2026-12-26)

Fettah'ın isteği: "site aynı bir işletim sistemi temasında olmalı, kullanıcı çok rahat etmeli ve gezmeli". İki öneriden "Masaüstü"nü seçti.
Hiçbir işletim sisteminin simgesi ya da logosu kullanılmaz; simgeler sitenin kendi çizgi simgeleridir (`DA_IKON`).

- **Tek kaynak**: `daYanCiz` menüyü çizerken `DA_YAN.model` dizisini de doldurur (başlık, bağlantı, simge, aktif mi). Üst çubuk, ana sayfa ve
  alt çubuk bu diziden çizilir. Menüye bağlantı eklemek yeterlidir; ayrıca masaüstüne eklenmez. Yetki kuralı da menüdekiyle aynıdır.
- **Üst çubuk** (`daPencere`): her sayfada o sayfanın simgesi ve menüdeki adı (`.pnc-ik`, `.crumbs`). Renk başlıktan gelir (`DA_RENK`). Menüde
  yeri olmayan sayfanın simgesi `DA_SAYFA_IK`. Telefonda logo ve geri/ileri düğmesi gizlenir; oturum sayfasında dersin sayfasına dönen ok durur.
  Üst çubuktaki Scratch kısayolu yalnız menüsünde Scratch olmayan rollerde görünür (`body.masa-sc`).
- **Ana sayfa** (`daMasaustu`): girişli kişide karşılama yerine başlık başlık simgeler (`#da-masa`). Altındaki "Senin haftan" ve dersler aynen durur.
  Ziyaretçide tanıtım sayfası değişmez (6.12).
- **Telefonda alt çubuk** (`#da-dok`, 640 px altı): en çok 5 yer (`DA_DOK`), yalnız menüde olanlar. Ziyaretçide, tahtada, öğrencinin adım
  sayfasında ve sunumda yoktur; tam ekran Scratch ve oyunda altta kalır; yazı yazarken gizlenir (`body.yaziyor`). Sayfanın altına eklenen
  sabit kutu `.dok-var :is(…)` listesine yazılır, yoksa çubuğun altında kalır.
- **Okunmamış sayısı**: `.masa-say` öğesi (`data-yan-say="yan-msj"`, `yan-talep` ya da `yan-pm`) menüdeki sayıyı gösterir (`daYanTopla`).
- **Sekmeler tek biçim**: panel (`.psira`), öğrenci sayfası (`.psekme`), takip, ödev ve oyun (`.dn-sekmeler`) aynı kutu, aynı seçili rengi, aynı simge boyu.
  Panel başlığının simgesi `KAT_IK` (anahtar `kisaAd`).
- **Emoji yerine çizgi simge**: arayüzde `daSg('kaydet')` gibi yazılır. `textContent` ile yazılan metne simge konmaz. Oyunların ve çocuk
  etkinliklerinin içindeki resimler içeriktir, kalır.
- **Menüde yer değiştirenler**: Yarışmalar ve Yarışma takvimi kendi başlığına çıktı ("Yarışmalar"); öğretmende Ücretsiz eğitimler "Ders ve müfredat"
  altına indi. Adres değişmedi, hiçbir sayfa kalkmadı.
- **Sohbet telefonda**: yazışma açıkken şube seçimi gizlenir, ekran yazışmaya kalır; ← ile listeye dönünce yine görünür.
- **Deneme**: `duman.js` her PR'da menüdeki her bağlantının simgesi var mı, alt çubuk doğru yerlerde mi ve sayfa sonunu kapatıyor mu diye bakar.

### 6.51 Yerel sınıf: internetsiz çalışan program (`yerel/`, 2026-12-26)

Fettah'ın isteği: internet olmayan yerde de site kullanılsın, masaüstünde kısayolu olsun, internet gelince GitHub'dan güncellensin,
öğretmen kendi bilgisayarından öğrencileri görsün. Bu ilk aşamadır: çevrim dışı site ve canlı ders (6.47).

- **Mantığı**: program yalnız öğretmenin Windows bilgisayarına kurulur ve küçük bir site sunucusu olur. Öğrenciler Chrome'a
  `<öğretmenin adresi>:8080` yazar; onlara bir şey kurulmaz. Go ile yazıldı, tek dosyadır, yönetici izni istemez.
- **Kurulum**: ilk açılışta kendini `%LOCALAPPDATA%\DersAtolyesi` klasörüne koyar, masaüstüne kısayol yapar, paneli (`localhost:8080/yerel/`)
  açar. 8080 doluysa 8090. Zaten çalışıyorsa yalnız paneli açar. Kapatma düğmesi paneldedir. Kendini güncellemez; yeni exe üstüne çalıştırılır.
- **Güncelleme** (`guncelle.go`): saatte bir `main`'in son sürümüne bakar, değişen dosyaları indirir (600'den çoksa tek zip). Her dosya git
  özetiyle doğrulanır, hepsi tamam olmadan eldekine dokunulmaz; yarıda kesilirse bir sonrakinde onarılır; ders sürerken kurulmaz, ders bitince
  kurulur. `kaynak`, `supabase`, `docs`, `durum`, `yerel` indirilmez. İnternet hiç yoksa GitHub'dan indirilen zip `site.zip` adıyla exe'nin
  yanına konup exe çalıştırılır.
- **Site tarafı**: program HTML'in başına `window.DA_YEREL = {rol, ad}` yazar. `daYerel()` doluysa `daAcik()` false olur: hesap, ödev, portfolyo, mesaj,
  panelden eklenen ders ve iki ekranlı satranç yoktur; dersler, tahta, oyunlar, klavye, Scratch ve kitap açıktır. Menü rolü `yerel`dir (`daYanKim`).
  Yeni bir sayfa veritabanı istiyorsa yerelde de kırılmamalıdır; yeni menü rolü eklenirse `DA_DOK`'a da yazılır.
- **Canlı ders**: `js/canli.js` aynı soruları `/yerel/rpc/<ad>` adresine sorar, haber `/yerel/olay` (EventSource) ile gelir. Yanıtların biçimi
  `supabase/60_canli_ders.sql` ve `77_canli_kalem_kura.sql` ile aynı olmalıdır: SQL'de biri değişirse `yerel/ders.go` da değişir.
- **Güven sınırı**: öğretmen, programın çalıştığı bilgisayarda `localhost` adresini açan kişidir; öğretmen isteği ayrıca `X-Yerel` başlığı ister.
  Öğrenci yalnız adını yazar, adlar bellekte durur, program kapanınca silinir. Aynı ağdaki herkes adını yazıp girebilir.
- **Sınırlar**: adres `http` olduğu için öğrencide mikrofon, kamera ve tuş kilidi (`navigator.keyboard.lock`) çalışmaz. Ekran izleme ve
  kilitleme yoktur; o iş Veyon'undur. Exe imzasız olduğu için Windows ilk açılışta uyarır; güvenlik duvarı izni yönetici isteyebilir.
- **Derleme**: `cd yerel && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o DersAtolyesi.exe .`
- **Deneme**: `cd yerel && go test ./...` (PR'da da koşar). Linux'ta öğretmen ve iki öğrenci tarayıcıyla: ders 0,1 sn'de açıldı, sayfa 0,05 sn'de
  geçti, dışarıya istek gitmedi; 40 öğrenci taklidi yetişti. Windows sürümü Wine'da denendi (kurulum, kısayol, kapatma, üstüne kurma).
  Gerçek Windows'ta, okul ağında ve güvenlik duvarıyla denenmedi.

### 6.52 Öğrencinin yarışmaları ve katılma isteği (61, `js/yarismalarim.js`, `js/yarisma-cocuk.js`, 2026-12-26)

Fettah'ın isteği: şartını sağlayan öğrenciye yarışmalar kendiliğinden düşsün; öğrenci şartları, neden katılması gerektiğini ve ne kazanacağını
kendisi okusun, katılma isteği göndersin; öğretmen sürekli tanıtım yapmasın, aynı soruları yanıtlamasın.

- **Kime ne düşer** (`ycUygunlar`): katalogda `evet`, `sart` ya da `lise` (sınıf kuralı onu yalnız lise öğrencisine düşürür), sezonu bitmemiş ve `yrUygunMu` sonucu evet/belki olanlar. Öğretmenin takvimde
  gizlediği yarışma (52) kendi şubelerinin öğrencilerine çıkmaz, isteği sunucu da reddeder. Doğum tarihi de sınıfı da yazılı olmayan öğrenci
  sınıfını kendisi seçer (`da_yr_sinif`); bu sınıf istekte "kendi yazdığı" diye öğretmene gider, öğrenci kaydını değiştirmez.
- **Anlatım** (`YC`, anahtar katalogdaki `kod`): ne yapılır, neden, kime göre, üç kazanç, adımlar, ödül, özel şart. Kataloğa `evet`/`sart` satır
  eklenince buraya da yazılır; yazılmazsa alana göre genel anlatım (`YC_ALAN`) çıkar. Hazır sorular katalog alanlarından üretilir (`sss`).
  Yanıtı olmayan soru `ogr_mesaj_gonder` ile öğretmene mesaj olur.
- **Liste**: başvurusu açık olanlardan son günü en yakın 12'si görünür, gerisi "… yarışma daha göster" ile; tarihi belli olmayanlar kapalı "Yakında açılacak" bölümünde. Alan düğmeleri üsttedir.
- **İstek**: neden, kiminle, ailesine söyledi mi. En çok 5 bekleyen istek; yanıtlanmadan vazgeçilebilir; yanıtlanan istek 180 gün sonra (yeni sezon)
  yeniden gönderilebilir. Metin 21'deki söz denetiminden geçer. İstek kayıt değildir, sayfada açıkça yazar.
- **Öğretmen**: `yarismalar.html` başındaki "Öğrencilerin katılma istekleri" (yarışmaya göre gruplu), zilde "Yarışmaya katılma isteği" (yalnız kendi
  şubeleri). Şubenin öğretmeni ya da tam yetkili yanıtlar; yanıt öğrenciye mesaj olarak da gider. Takım kurarken isteyenler listede önde çıkar.
  İsteği, öğrenciyi zaten görebilen personel okur (`yarisma_ogrencim_mi`).
- Portfolyonun "Derslerim" sekmesinde kısa kart (`yarismaKarti`); katalog ancak o zaman yüklenir. Öğrenci görünümünde (6.13) salt okunur.
- SQL 61 canlı değilken ya da modül `yarisma_istek` kapalıyken kart, zil ve istek bölümü çıkmaz; sayfa durumu yazar.
- Uygunluk sayfada hesaplanır (katalog veritabanında değildir); sunucu yalnız kodun biçimine, gizlemeye ve sınıra bakar. Son söz öğretmenindir.

### 6.53 Gerçek mBlock blokları ve mBlock atölyesi (`mblock.html`, `mblock/`, 2026-12-26)

Fettah'ın isteği: mBot dersinin blokları mBlock'takiyle birebir aynı görünsün, mBlock sitenin içinde açılsın, kodlar insin.

- **Mantığı**: blokları biz çizmiyoruz. Dersin blok yazısı (`mbot_data.py`) gerçek mBlock 5'te kurulur; blok görüntüsü, `.mblock` dosyası ve mBlock'un
  ürettiği kod oradan alınır. Bu yüzden sayfadaki görüntü ile inen dosya aynı programdır.
- **Zincir**: `mblock_cevir.py` (yazı → mBlock blok adları) → `robot/mblock/uret.js` (Playwright ile ide.mblock.cc) → `mblock_gorsel.py` (sade SVG).
  Hepsi: `bash kaynak/robot/mblock/uret.sh` (internet ister, ~30 sn). Çıktı: `mblock/proje/*.mblock`, `mblock/blok/*.svg`, `kaynak/robot/mblock/<robot>.json`.
- **Blok yazısı değişirse** görüntü eskir: `build.py` özeti karşılaştırır, tutmazsa durur ve bu komutu söyler. Sonra `BLOK=1` ve `BLOK=2` denemesi koşulur
  (`BLOK=2`: mBlock'un ürettiği kodu sanal robotta çalıştırır).
- **Dil**: mBlock, CyberPi ve mBot2 bloklarının çoğunu Türkçeye çevirmemiş. Görüntü olduğu gibi kalır; altındaki "Türkçe oku" düz okunuşu verir.
- **`mblock.html`**: gerçek mBlock çerçevede açılır, proje seçilip indirilir. mBlock'a adresten proje verilemez; kullanıcı Dosya → Bilgisayarınızdan açın der.
  `?p=<robot>-<no>` projeyi, `?oturum=N` seçili robotun o oturumunu getirir. İnternet yoksa ve yerel sınıfta (6.51) çerçeve yerine açıklama durur, indirme çalışır.
- **Denenen**: 52 dosyanın hepsi mBlock'ta dosyadan açıldı, blok sayısı tuttu; bir proje gömülü mBlock'ta indirilip açıldı. **Denenmeyen**: gerçek robota
  bağlanma ve yükleme (çerçeveye `serial` izni verildi, olmazsa "Yeni sekmede aç" düğmesi var).
- **Hak**: blok tasarımı ve adlar Makeblock'undur; `lisanslar.html#mblock` bunu yazar. Üreticinin program kodu depoda yoktur.

### 6.54 Öğrenci talepleri (`talepler.html`, `js/talep.js`, `js/site.js` `daTalep…`, 2026-12-26)

Fettah'ın isteği: arkadaşla yapılan projeler ve örnek dosya talepleri Mesajlar'dan ayrılsın, kendi sayfası sol menüde olsun; yalnız seçili
kurumun öğrencileri gelsin, bekleyen talep sayısı düğmenin üzerinde görünsün.

- **Sayfa**: üç kutu (arkadaşla yapılan proje 6.26, ortak projeyi silme 6.26, örnek dosya indirme 6.25). `mesajlar.html`de yalnız yazışma kaldı.
- **Kurum**: liste işlevleri öğretmenin bütün şubelerini döndürür; `daTalepSuz` seçili kurumun şubelerine indirir ("Tüm kurumlarım"da hepsi). Bu bir
  görünüm süzmesidir: talepler zaten öğretmenin kendi öğrencileridir, kimin yanıtlayacağına veritabanı karar verir. "Son yanıtladıkların" sunucudan
  bütün kurumlar için en çok 40 satır gelir, sonra süzülür.
- **Sayı**: sol menüdeki düğmede, ana sayfadaki simgede (`yan-talep`, `daTalepYaz`) ve zilde; hepsi seçili kuruma göre. Mesaj sayısına karışmaz.
  Önce ucuz sayı işlevi sorulur, sıfır değilse ve kurum seçiliyse liste okunup süzülür. 30 saniyede bir, sayfa açıkken 10 saniyede bir yenilenir.
- **Yeni talep türü** eklemek: `DA_ZIL_ISTEK`'e `liste` alanıyla bir satır, `build_talepler`e kutu, `initTalepler`de sayılan kutu sayısı (3).
- **Kimde**: öğretmen menüsünde. Yönetim rolünde menüde yoktur; şubesi olan başkan zilden açar, süzme yoktur.
- **Deneme**: `duman.js` iki kurumlu öğretmenle süzmeyi ve sayıyı, `gercek.js` gerçek girişle izin vermeyi dener.

### 6.55 Sohbet grupları (63, `js/grup.js`, `js/ogrenci.js`, `js/mesaj.js`, 2026-12-26)

Fettah'ın isteği: "öğrenciler kendi sınıfı içinde mesajlaşmak için kendi grubunu kurup arkadaşlarını davet edebilsin; ilgili grup dışında başka
öğrenci grubu görmesin." Yer: portfolyo › Sınıf Arkadaşlarım; gruplar ve davetler arkadaş listesinin üstünde.

- **Kurma ve davet**: öğrenci ad yazar (2-30 harf), kendi şubesinden en az bir arkadaş seçer. Çağrılan "Katıl" demeden üye olmaz; istemeyen ya da
  ayrılan 24 saat yeniden çağrılamaz. Yalnız grubu kuran çağırır; o ayrılırsa ya da şubeden giderse en eski üye (`grup_sahibi`, saklanmaz, hesaplanır).
- **Kim görür**: grubun adını, üyelerini, mesajlarını yalnız üyeler. Davetli yalnız adı, çağıranı ve üye sayısını görür. Ötekilere hiçbir işlev iz
  vermez; olmayan grupla üye olunmayan grubun hata sözü aynıdır. Üye yalnız katıldıktan sonraki mesajları görür. Kapı `grup_uyesi_mi`: üye + aktif
  + hâlâ grubun şubesinde. Şube değiştirene grup kapanır, dönerse açılır; son üye çıkınca grup kapanır, davetler düşer.
- **Denetim** arkadaş mesajıyla aynı (6.7.1, 6.21, 6.33): süzgeç, şubenin ek sözleri, kendiliğinden yasak, şube izni, modül. Grup adı da süzülür.
  Zümre başkanı bütün grup mesajlarını `mesajlar.html?denetim=1`de okur ve kaldırır. Şubenin öğretmeni `?yonet=1`de grubun adını, üyelerini, mesaj
  sayısını ve yalnız bildirilen mesajları görür; grubu kapatır, açar (işlem kaydına düşer). Öğrenciye bu, grup kurarken ve yazışmanın altında yazar.
- **Sınırlar**: öğrencinin en çok 3 açık grubu, günde 5 yeni grup, grupta en çok 20 kişi (davetliler dahil), 1000 harf; hız sınırı arkadaş mesajıyla
  ortak (10 dakikada 20, günde 200). Grupta yalnız yazı var; ses, arama ve dosya yok.
- 63 canlı değilse öğrencide ve öğretmende grup bölümü görünmez, öbür yazışma aynen çalışır.
- **Deneme**: `scripts/sohbet-grup.js` (kuran, davetli, dışarıdaki öğrenci, öğretmen, zümre başkanı); `duman.js` ve `gercek.js` kullanır.

### 6.56 Görev Sahası: robot simülasyonu (`gorev-sahasi.html`, `js/saha-motor.js`, `js/saha.js`, 2026-12-26)

Fettah'ın isteği: "fll lego similasyon yapıp görevleri ekleyip bir sistem yapabiliyor muyuz". Öğrenci sanal robotu bloklarla programlar, görevleri dener,
2,5 dakikalık maç yapar, puanını görür. SQL ve sunucu yoktur; hepsi tarayıcıda çalışır, iki boyutludur (eski okul bilgisayarı için).

- **Hak sınırı**: FIRST'ün ad ve telif politikası (19.04.2025) mat, görev modeli, logo ve kural kitabı metninin değiştirilerek kullanılmasını da yasaklar;
  kayıtlı takım olmayanın ad kullanımını izne bağlar. Bu yüzden saha yerleşimi, çizim, görev adı ve anlatımlar bizimdir; resmî belgeye yalnız bağlantı verilir;
  sayfa adında marka yoktur, altta bağımsızlık notu durur. Resmî mat resmi, ölçülü yerleşimi, logo ya da kitaptan cümle **eklenmez**.
- **Görevler** (`GOREV`): sezonun 15 görevinden 8'i (3, 5, 6, 7, 10, 11, 12, 14), en çok 220 puan; denetim 20, jeton 50/50/35/25/15/10/0. Puanlar 26.12.2026'da kural
  kitabından bakıldı. Yeni sezonda ya da resmî güncellemede `GOREV`, `puan` ve sayfadaki "Kurallar için" metni birlikte değişir. Alınmayan ve sadeleşen kısımlar sayfada yazar.
- **Motor** (`daSaha`): cm ve derece, sabit 1/60 sn adım. `dunya` sahayı kurar, `cikis` robotu evden çıkarır, `program` + `adim` yürütür, `puan` sayar. Program düğüm dizisidir
  (`{t:'ileri',cm:20}`); bloklar `js/saha.js` `cevir` ile buna döner, `eval` yoktur. Parça türleri: `kayan` (itilir ya da kancayla çekilir), `serbest` (itilen daire), `sabit`, `sicak` (kolun etkilediği yer).
- **Sapma**: her çıkışta ve harekette küçük rastgele hata (yok, az, çok). "10 kez dene" aynı programı ekransız 10 ayrı sapmayla koşturur ve görev başına kaç kez tuttuğunu gösterir. Gerçek robottan ölçülmedi, tahmindir.
- **Maç**: süre durmaz, robot eve dönünce başka program çıkar, dışarıda elle almak 1 jeton götürür. Son 20 maç saklanır.
- **Sahayı düzenle**: koç parçaları kendi matındaki yerlerine taşır; düzen `#duzen=…` bağlantısıyla paylaşılır (yalnız yer ve yön, `duzenDuzelt` denetler).
- **Saklama** (girişli kişide hesabı, 6.77): `da_saha` (programlar, düzen, maçlar); dosyaya kaydet / dosyadan aç. Girişsiz kullanımda ortak bilgisayarda herkes aynı kaydı görür. Öğretmen öğrencinin puanını **görmez** (açık iş).
- **Menü**: öğrenci, öğretmen ve yerel sınıfta Oyunlar altında; yönetim rollerinde Yarışmalar altında.
- **Deneme**: `node .claude/skills/ders-atolyesi/scripts/saha.js` her görevi çözer, ters durumları ve rastgele programları dener (`AYRINTI=1` sapmayla başarı oranı). `duman.js` sayfayı gerçek tarayıcıda, 6 kat yavaşlatılmış işlemciyle de dener.

### 6.58 PolatCraft: sınıfça oynanan blok dünyası (65, 66, 67, 69, 74, `polatcraft.html`, `js/polatcraft.js`, `js/pc-dunya.js`, `js/pc-motor.js`, `js/pc-macera.js`, 2026-12-26)

İstek (Fettah, öğrencilerinin adına): adı PolatCraft olsun, haritası büyük olsun, bütün sınıf aynı haritada, birden çok dünya ve özellik.
**Durum: canlıda** (2026-12-26, Fettah "PolatCraft'ı al"). Can, gece yaratıkları, toplama ve çarşı 6.58.4'tedir; eski bölümlerde "yok" denen yerde 6.58.4 geçerlidir. Minecraft ile bağı yoktur.

- **Özgünlük**: ad dışında hiçbir şey başka oyundan alınmaz. Dokular, sesler, karakterler, hayvanlar ve motor bizim kodumuzla çizilir; kitaplık yok,
  dışarıdan dosya yüklenmez. Bilinen oyunların karakteri, dokusu, yazı biçimi eklenmez.
- **Dünyalar**: Yeşil Vadi, Altın Çöl, Buz Ülkesi, Bulut Adaları, Ay Üssü; her biri 2048×2048 blok, yükseklik 96. Meydandaki geçitlerle geçilir.
  Her dünyada sınıfça aranan 20 yıldız, 50'den çok koyulabilir blok, zararsız hayvanlar, gece ve gündüz. Kan yok. Altıncı dünya Çarşı Kasabası 6.58.4'te.
- **Dünya tohumdan üretilir, saklanan yalnız farktır.** `PC.Uretici` bir dünya için **bir daha değiştirilmez**: değişirse sınıfların yaptıkları
  yanlış yerde kalır. Yeni özellik yeni dünya numarasıyla ya da yeni blokla gelir; blok numaraları da değişmez, sona eklenir.
- **Realtime kullanılmaz.** Ücretsiz sınır saniyede 100 mesajdır (gönderilen ve her alıcıya giden ayrı sayılır); 20 kişi saniyede bir konum
  yollasa 400 eder ve canlı dersle satrancı da durdurur. Onun yerine her oyuncu saniyede **tek istek** atar (`ogr_pc_es` / `ogt_pc_es`):
  kendi yolu ve blokları gider, ötekilerinki gelir. Arkadaşların hareketi bu yüzden 1-2 saniye geriden, ama akıcı görünür.
- **Veri payı**: 22 kişi sürekli yaparken ölçülen, saatte yaklaşık 145 MB. Ayda 2 GB ayrıldı (`pc_ayar()`; ücretsiz çıkış ayda 5 GB ve bütün site
  içindir): kabaca ayda 14 saat kalabalık sınıf oyunu. Pay dolunca dünya açılmaz, sitenin kalanı etkilenmez; oranı öğretmen ekranında yazar.
- **Kim girer**: yalnız öğretmenin açtığı süre içinde (20, 40, 60, 120 dakika) o şubenin öğrencisi. Şube istekten değil öğrencinin oturumundan
  bulunur. Tablolar dışarıya kapalıdır, her şey işlevlerden geçer. Zümre başkanı başkasının dünyasını açamaz.
- **Kalıcılık**: dünya `pc_parca`da durur (16×16×16 parça, 255 = doğal), süre bitse de silinmez. `pc_kisi` geçicidir (unlogged). `pc_gunluk` 7 gün.
- **Sıra**: her dünyanın `sira` sayacı satır kilidiyle artar; oyuncu "son gördüğüm sıra"dan sonrasını ister, kopan bağlantı kaldığı yerden sürer.
- **Öğretmen**: süreyi seçip açar, kapatır; yapımı herkese ya da bir öğrenciye durdurur; herkesi yanına çağırır; bir öğrencinin ya da herkesin son
  yaptıklarını geri alır; öğrencinin yanına gider. Meydan (14 blok) korumalıdır. Bir öğrenci 10 saniyede en çok 500 blok değiştirir.
- **Yazışma yok**: 6 hazır işaret var ("Yardım eder misin?" gibi). Serbest yazı Fettah'ın kararıdır, kendiliğinden eklenmez.
- **Not değildir**: puan ve öğrenciler arası sıralama yok; yıldızlar sınıfın ortak sayısıdır.
- **Zayıf bilgisayar**: WebGL 1; kare yavaşlayınca önce çözünürlük, sonra görüş uzaklığı kendiliğinden düşer (Menü'den elle de seçilir).
- **Tek başına**: girişli kişide hesabında (6.77, SQL 84), girişsizde o bilgisayarda (`da_pc_yerel_N`; çanta `da_pc_mac_y`, görev `da_pc_grv_y`). Ayarlar ve karakter `da_pc_ayar`, o bilgisayarda.
- **Ölçülen** (2026-12-26, GitHub'daki geçici kopya; canlı Supabase değil): 22 taklit oyuncu 45 saniye, 990 istek, hata 0, yanıt süresi ortada 3 ms,
  %95'i 6 ms altında, 1935 blok. Yerel Postgres'te 40 oyuncu saniyede 533 istek (gereken 40).
- **Yapı araçları (66, `supabase/66_polatcraft_bloklar.sql`)**: kapı (iki blok; sağ tık açar, 70-73), yarım yükseklikte basamak (66-69, 76; yürüyerek
  çıkılır, ikisi üst üste tam blok olur), kiremit, mermer. Dünya üretimi değişmedi. `PC.kutu(b)` çarpışma kutusudur; `T` 8 yarım, 9 kapalı, 10 açık kapı.
  Geri al (Z, son 40 iş, yalnız kendi bloğu), Doldur (R, iki köşe, en çok 150 blok; sunucunun 10 saniyede 500 sınırı için sınıfta araya 4,5 saniye girer),
  fotoğraf (C, PNG iner, adlar çıkmaz), "Ne yapsam?" 20 yapı fikri, menüden gündüz/gece (yalnız o ekranda). 66 olmayan kurulumda sınıf dünyası yeni blokları geri çevirir.
- **Çıkış**: oyun kapanırken `loseContext` çağrılır; bu da `webglcontextlost` yollar. `M.yok` bunu ayırır (`kapandi`), yoksa oyun kendiliğinden yeniden açılır.
  Çıkarken son bloklar gönderilir, internet yanıt vermezse 3 saniyede yine çıkılır.
- **Deneme**: `scripts/polatcraft-tek.js` (tek başına: çıkış ve yapı araçları), `scripts/polatcraft.sql` (44 izin ve kural denetimi), `scripts/polatcraft.js` (iki tarayıcı: aç, gir, karşılıklı blok, geri al, yeniden gir,
  kapat; `duman.js` ve `gercek.js` çağırır). Sınama kancası `window.DA_DENE = 1` iken `DA_PC`.
- **Denenmedi**: okuldaki eski HP'ler, akıllı tahta, gerçek telefon, belediye ağı, canlı sitede gerçek öğretmen ve öğrenci girişi, ses. Canlı veritabanında geri
  alınan denemede aç, gir, blok koy, geri al ve kapat çalıştı; başka şubenin öğrencisi giremedi.
- **Yok**: kan, ölüm, serbest sohbet, akan su. Malzeme toplama, eşya yapma ve taşıt 6.58.2'de, can ve gece yaratıkları 6.58.4'te geldi.

#### 6.58.1 Kapı, sandık ve ev eşyası (67, 2026-12-26)

İstek (Fettah): "Oyunda kapı sandık eşyalar gibi şeyler yok"; öğrencisi ocak, tezgâh, mutfak eşyası, yemek ve koltuk istedi, "masa da ekle".
**Durum: canlıda (2026-12-26, Fettah'ın onayıyla).** Canlı veritabanında geri alınan denemeyle iki kişi arasında kapı ve sandık denendi; gerçek öğrenci girişi,
eski HP, akıllı tahta, tablet ve kalabalık sınıfla denenmedi.

- **Blok numaraları 77-211** (`js/pc-dunya.js` `esya()`): numara = ilk numara + yön (0-3) + durum (4: açık). Çantada yalnız ilk numara görünür.
  Numaralar kayıtlı dünyalarda durur, değiştirilmez; yenisi 212'den sona eklenir. Var olan dünyaların üretimi değişmedi (parça özeti aynı).
  Listeye ekleyince `koyulur()` ile SQL'deki `pc_blok_olur`, `pc_esya_olur`, `pc_cevrilir`, `pc_kap_mi` birlikte değişir.
- **Çizim**: tür 11 ("e"), dokusu ve ölçüsü 1/16 blok olan kutulardan kurulur (`MODEL`); ayrı tampon (`m`, köşe başına 12 bayt) ve ayrı gölgelendirici
  çeşidi (`ESYA`). Dokular yine kodla çizilir. Çantadaki resim ve eldeki görünüş aynı kutulardan çıkar. Lamba eğrisi yumuşatıldı: çatılı evin içi loş kalmaz.
- **Yapı**: tahta ve mavi kapı (dört yöne bakar, iki kat, yan yana konunca çift kanat), çit, çit kapısı, merdiven (tahta, taş, tuğla), el merdiveni, meşale. Zıplamadan çıkılır.
  66'nın kapısı (70-73) çantadan çıktı, konmuş olanlar açılıp kapanmaya devam eder; yarım basamakları (66-69, 76) durur.
- **Ev ve mutfak**: sandık, masa, sandalye, yatak ("evim burası" olur), koltuk (oturulur), bilgisayar, televizyon ve ocak (açılıp kapanır), halı, saksı, ayaklı lamba,
  tezgâh, lavabo, buzdolabı, üst dolap, çaydanlık, tencere, pizza, pasta, çorba, meyve, ekmek (yiyince 20 saniye hızlı koşulur). Yan yana koltuk ve masa birleşir.
- **Eldeki eşya 301-310** (dünyaya konmaz, sandığa girer): kazma (3×3 kırar), boya fırçası, dürbün, balon (yavaş düşürür), altın para, mücevher, anahtar, kitap, oyuncak ayı, kupa.
  Her şey sınırsızdır; malzeme toplama ve sayma yoktur.
- **Kapı**: açık/kapalı hali blok numarasındadır, bu yüzden bütün sınıfa var olan eşleşmeyle gider. Öğretmen yapımı durdurunca kapı, ocak ve televizyon
  yine açılıp kapanır (`pc_hepsi_cevrilir`), başka değişiklik kabul edilmez. Kapanan kapının içinde kalan oyuncu sıkışmaz (`muaf`).
- **Sandık, buzdolabı, üst dolap**: 18 göz, gözde en çok 99; içerik `pc_sandik`'te, tek başına oyunda tarayıcıda (`YD.s`). Bütün şube ortak kullanır, son dokunanın
  adı yazar. Koyma ve alma dünya satırının kilidiyle sıraya girer, aynı eşyayı iki kişi alamaz. Pencere açıkken 2 saniyede bir yenilenir. 12 bloktan uzaktan açılmaz.
  İçi dolu sandık kırılmaz (sunucu da geri çevirir); öğretmenin geri alması içindekiyle birlikte kaldırır.
- **Dokunmatik**: kapıya, sandığa, koltuğa dokunmak Kır kipinde de kullanır; uzun basmak kırar.
- **Deneme**: `scripts/polatcraft.sql` (69 denetim), `scripts/polatcraft.js` (iki ekranda kapı ve sandık), `scripts/polatcraft-esya.js` (tek başına, gerçek nişan alarak 20 adım).
- **Denenmedi**: eski HP, akıllı tahta, gerçek telefon ve tablet, belediye ağı, canlı gerçek sınıf.

#### 6.58.2 Tarla, düzenek, taşıt, hayvan, hava ve macera biçimi (69, `js/pc-macera.js`, 2026-12-26)

İstek (Fettah): "minecrafta ne kadar özellik varsa ekle". **Durum: canlıda (Fettah "Canlıya al").** (Can ve yaratıkları Fettah sonra istedi: 6.58.4.)
Çizimler, adlar ve kurallar yine bizimdir; başka oyundan doku, ses, karakter ya da metin alınmaz.

- **`js/pc-macera.js`** iki parçadır: `PCKural` (tarif, düşen eşya, düzenek hesabı, hava, alışveriş; sayfasız, Node'da denenir) ve `PCMacera(A)` (oyuna bağlanan işler).
  Sunucuya **yeni istek yoktur**: blok değişikliği eski eşleşmeyle gider; taşıt ve evcil hayvan `p_yol`'un ilk örneğine eklenen iki sayıdır (`durumYaz`, havai fişek). Havai fişek
  2,6 saniye yinelenir, alan bir kez oynatır; yoksa iki eş arasında kaybolabiliyordu.
- **Bloklar 212-249**: tarla, üç ekin (üçer boy), fidan, ray, kablo, kol, düğme, basma levhası, düzenek lambası, VE, DEĞİL, fişek kutusu, asansör, iki tablo, kamp ateşi, çalışma masası.
  **250 ve 251 6.58.5'te kullanıldı, 252-254 boş, 255 kullanılamaz** (doğal hal). Yer azaldı: yeni blok gerçekten gerekliyse eklenir. Dünya üretimi değişmedi (`polatcraft-kural.js` özetle denetler).
- **Tarla**: çapa toprağı tarla yapar, tohum ekilir, sulama kabı her seferinde bir boy büyütür (saat tutulmaz, sunucu işi yok). Olgun ekin sağ tıkla toplanır, başa döner. Fidan sulanınca ağaç olur.
- **Düzenek**: kol, düğme (2,5 saniyede kapanır) ve levha kaynaktır; kablo taşır, bir basamak çıkar iner. VE ile DEĞİL girişi yandan alır, çıkışı üstünden verir; kabloları birleştirmek VEYA'dır.
  Lamba, kapı, çit kapısı, ocak ve televizyon çalışır; nota taşı çalar, fişek kutusu atar (`tetik`, herkesin ekranında). `PCKural.devre` değişen yerin çevresini hesaplar, 700 parçadan büyüğüne dokunmaz.
  Sonucu değiştiren oyuncu yollar. Yapım kapalıyken de çalışır (`pc_cevrilir`, bir seferde 80 blok).
- **Taşıt**: kayık (suda), vagon (ray; altına hız yolu konursa hızlanır; viraj ve yokuş komşudan bulunur, `rayYon`), at, planör (havada Boşluk; aşağı bakınca hızlanır). İnmek Shift.
- **Hayvan**: inek, koyun, tavuk, at, kedi, köpek eklendi. Yem verilen hayvan arkadaş olur, peşinden gelir, sınıf da görür. Macerada inek süt, koyun yün, tavuk yumurta verir.
- **Hava**: `PCKural.hava(dünya, saat)`; Vadi'de ve Bulut'ta yağmur, Buz Ülkesi'nde kar. Saatten çıktığı için bütün sınıfta aynıdır. Menüden kapatılır. Şimşek yok (ışık çakması bilerek konmadı).
- **Macera biçimi** (Menü, herkes kendi seçer): blok vura vura kırılır, eşya çantaya düşer, konunca eksilir; 60 kadar tarif, çalışma masası ve ocak; enerji koşunca azalır, yemekle dolar, bitince yalnız yavaşlatır.
  Uçma ve geri alma yoktur. Bilgi kutusunda sıradaki hedef yazar. Kum ve çakıl düşer. Serbest biçim eskisi gibidir ve başlangıçta odur.
- **Çanta nerede**: bu tarayıcıda, `da_pc_mac_<anahtar>`; tek başına `y`, sınıfta `pc_gir`'in verdiği `k` (kimliği açığa vurmayan özet; aynı bilgisayarı kullanan iki öğrencinin çantası karışmaz).
  74'ten sonra sınıfta sunucuda da durur (6.58.4). Sunucu içindekini denetlemez: puan ya da not değildir.
- **Köylüler**: tohumdaki yapıların önünde durur (`yapiYeri`), altı meslek; macerada alışveriş, serbestte selam. **Olta**, **havai fişek**, **asansör**, **24 başarı** (yalnız kendisi görür, sıralama yok).
- **Deneme**: `scripts/polatcraft-kural.js` (Node, 1300'den çok denetim), `scripts/polatcraft.sql` (78), `scripts/polatcraft-macera.js` (tek başına 36 adım), `scripts/polatcraft.js` (iki ekranda düzenek, at, kedi, fişek).
- **Denenmedi**: eski HP, akıllı tahta, gerçek telefon ve tablet, belediye ağı, ses, canlı gerçek sınıf, kalabalıkta düzenek.

#### 6.58.3 Haftanın görevi (`js/pc-gorev.js`, 2026-12-26)

İstek (Fettah): "serbest mod olsa işte normal bide ilgili hafta konusu olacak şekilde görevli adım adım". **Durum: canlıda** (Fettah "Görevleri canlıya al", 2026-12-27). SQL yok.

- **Serbest oyun değişmedi.** Görev istenince başlar, istenince bırakılır; kaldığı adımdan sürer. Not, süre, sıralama yok; ilerleme tarayıcıda (`da_pc_grv_<anahtar>`, çantayla aynı anahtar), öğretmen görmez.
- **38 görev, 178 adım** (`PCGorevK.G`). Her görevde `konu: [[ders kodu, oturum no, …]]`: 6 dersin 188 haftasından 111'i bağlı. Siber zorbalık, sunum hazırlama gibi oyuna uymayan haftaya
  **zorlama görev yazılmaz**; o hafta liste "uygun görev yok, serbest oyna" der. Yeni görev: `G`'ye ekle, `scripts/polatcraft-gorev.js`'teki `COZ`'e çözümünü yaz (çözümü olmayan görev denemeden geçmez).
- **Adım** ya bir denetimdir (`f(c)` → [yapılan, gereken]), ya kısa bir soru (yanlışta ceza yok, yeniden seçilir), ya da "Anlattım" düğmesi.
  Denetim yalnız öğrencinin **görev sırasında kendi koyduğu** bloklara bakar (en çok 600); arkadaşınınki sayılmaz. Şekil dört yöne ve aynasına, "esnek" ise engebeye de uyar.
  Olaylar (kol açıldı, lamba yandı, ekin toplandı…) blok değişikliğinden çıkar (`olaylar`), taşıt ve asansör yoldan sayılır.
- **Hangi hafta**: öğrencide `daHaftaKonum()` (6.64, `js/hafta-konu.js`); dünyaya ilk girişte haftanın görevi en üstte açılır, giriş sayfasında da yazar. Öğretmen ve girişsiz kişi dersi ve haftayı listeden seçer (`js/hafta-dizin.js`).
- **Tuş**: G görev listesi ya da soru, H ipucu. Görev sürerken bloklar sınırsızdır, can ve yaratık yoktur; bitince çanta geri gelir (6.58.4). Başlayınca gerekenler çubuğa gelir, bitince eski çubuk döner.
- **Deneme**: `scripts/polatcraft-gorev.js` (Node: her görev gerçek düzenek hesabıyla baştan sona çözülür, çözülmeden bitmediği de bakılır), `scripts/polatcraft-gorev-ekran.js` (gerçek ekran).
- **Denenmedi**: gerçek öğrenciyle anlaşılırlık ve süre, akıllı tahta, eski HP.

#### 6.58.4 Can, toplama, çarşı, arsa, vurma, gece yaratıkları ve tuşlar (74, `js/pc-yasam.js`, `js/pc-carsi.js`, `js/pc-tus.js`, 2026-12-27)

İstek (Fettah): "Can ekle, kırma süresi ekle, sayfayı kolaylaştır, malzeme toplama ekle, … birbirine vurma, eşya kırma, çarşı meydan vs, ortak buluşma ev yapma, hangi tuş hangi işi yapacak
özelleştirme, eğilme ekle, bloklar sonsuz olmasın"; "Zombiler vs de ekle orijinal minecraftaki özellikleri araştır ve hepsini ekle"; "Blok zıplayıp koymak lazım, blok ayaklarının altına koymaman lazim".
**Durum: canlıda** (2026-12-27, Fettah "Dördünü de al"). Çizimler ve adlar bizimdir; yaratıklar genel masal yaratıklarıdır, başka oyunun kendi karakteri eklenmez.

- **Bloklar sınırlı** (`X.acik`): sınıfta ve tek başına varsayılan budur. Blok basılı tutunca kırılır (`PCKural.sure(blok, alet)`), yere düşer, yanına gidince toplanır; koyunca eksilir. Düşen eşya kaybolmaz, 75 saniyede kendiliğinden
  çantaya gelir. Alet eskir ve kırılır (`DAYAN`, `MC.d`). Başlangıç çantası: ekmek, meşale, tahta, para, balta. Sınırsız: öğretmen bütün sınıfa, tek başına oynayan kendine (Menü › Ayarlar) açar; o zaman can, yaratık ve yere düşen eşya da yoktur.
- **Ayağının altına koyma**: yerdeyken olmaz, zıplayıp havadayken basılır. **Eğilme** (Shift): yavaş yürür, kenardan düşmez, bir buçuk blokluk aralıktan geçer; arkadaşları eğik görür.
- **Can**: 20 yarım kalp, çantayla saklanır (`MC.can`). Düşme, boğulma, ateş, açlık, yaratık ve yastık azaltır; tok olunca kendiliğinden dolar, yara bandı ve yemek iyileştirir, kask ve yelek korur. Bitince oyuncu **bayılır**, evinde ya da
  meydanda uyanır, **çantası durur**. Kan, ölüm, ceza yoktur.
- **Gece yaratıkları**: zombi, iskelet (yayla ok atar), dev örümcek (duvara tırmanır), jöle (zıplar), hayalet (uçar), patpat (şişip patlar). Gece ve derin mağarada çıkar, ışığın yanında ve meydan ile kasabada çıkmaz, gündüz kaybolur, pano açıkken saldırmaz. Her oyuncu kendi yaratığını
  yürütür (en çok 4); en yakın 5'i `p_yol`un sonuna eklenir (`yarYaz`), arkadaşı da görür ve vurabilir (`vurYaz`). Sunucuya yeni istek yoktur.
- **Patpat** (Fettah: "kriper olsun … patlasın"): o karakter başka oyunundur, **adı ve görünüşü konmaz**; yerine turuncu, dikenli balon yaptık. 2,6 bloktan yakında şişer, 1,5 saniyede patlar, uzaklaşınca söner. Can yakar ve iter.
  Çukuru yalnız el değmemiş, yumuşak arazide açar: 6 blok çevresinde insan eli değmiş bir blok, arsa ya da meydan varsa yere dokunmaz (`cukur`). Yolda 6 yürüyor, 7 şişiyor, 8 patladı diye gider; arkadaşının ekranında da patlar.
- **Tokluk**: on elma (`.pc-enerji`), kalplerin karşısında; koşunca ve vurunca azalır, yemekle dolar, bitince can azalır.
- **Birbirine vurma**: yalnız Çarşı'daki oyun alanında (`PC.oyunAlani`), yastık en çok iter. Vuruşu vurulanın sayfası kabul eder. Öğretmene vurulmaz.
- **Sınıf kuralı** `pc_oyun.kural` (bit): 1 bloklar sınırsız, 2 vurma her yerde, 4 vurma kapalı, 8 yaratık yok; varsayılan 0. Öğretmen Sınıfı yönet'ten değiştirir (`ogt_pc_kural`), öğrenciye bir saniyede ulaşır.
- **Çarşı Kasabası**: dünya 5, sınıfın ve tek başına oyunun başlangıcı. Meydan, 8 dükkân (köylülerle alışveriş; Boyacı ve Şifacı yalnız burada), park, oyun alanı, 48 arsa (14×14). Kasabanın dışı serbest arazi: ağaç, taş oradan toplanır.
  `arsaNo(x, z)` ile SQL'deki `pc_arsa_no` aynı olmak zorundadır (iki yanda da denenir). Üretimi artık değiştirilmez; öbür beş dünya da değişmedi (özetleri `polatcraft-kural.js`'te).
- **Arsa** (`pc_arsa`): öğrenci başına bir tane. Yalnız sahibi kurar, isterse bütün sınıfa açar; başkası gezer, kapıyı ve kolu açar, sandıktan alamaz. Yol ve çarşı değişmez. Kuralı `pc_yaz` ve `pc_sandik_is` uygular. Öğretmen her yerde kurar, arsayı boşaltır.
- **Buluşma**: Buluş panosu (T): meydana git, arsam, işaretler, arkadaşlarım nerede. İşaret 7 "Meydanda buluşalım" ve 8 "Yanıma gelin" öbür dünyalarda da görünür, Y ya da Git düğmesi götürür (`cg`).
- **Çanta sunucuda** (`pc_canta`): yarım dakikada bir ve çıkarken yazılır, girişte yenisi (`sv`) geçerlidir. Serbest yazı girmez (biçim denetimi), en çok 6000 karakter, başkası okuyamaz; bir yıl açılmayan ve silinen öğrencininki temizlenir.
- **Tuşlar** (`PCTus`): 21 iş, klavye ya da fare; çakışan yer değiştirir. Seçim bu tarayıcıda (`da_pc_ayar.tus`). Ok tuşları, 1-9 ve Esc değişmez.
- **Sayfa**: tek büyük Oyna düğmesi; başka dünya, karakter ve tuşlar açılır bölümlerde. Oyunda menü ile ayarlar ayrıldı.
- **Orijinal oyundan kalanlar** (araştırıldı, bu pakette yok): öteki boyut ve büyük canavar, zırh çeşitleri, akan su. Yay, seviye, güçlendirme, iksir ve sınıfça uyuma 6.58.5'te geldi.
- **Deneme**: `scripts/polatcraft-sayfasiz.js` (gerçek oyun kodu, taklit tarayıcı `polatcraft-taklit.js`: 59 denetim), `scripts/polatcraft-iki-sayfasiz.js` (iki öğrenci, yerel veritabanı: arsa, çağrı, yastık, ortak zombi, çanta),
  `scripts/polatcraft-carsi-ekran.js` (gerçek ekran, telefon boyu), `scripts/polatcraft.js` (öğretmen ve öğrenci), `scripts/polatcraft.sql` (119), `scripts/polatcraft-kural.js` (2700). Tarayıcı denemelerinde eski dünyalara `polatcraft-ortak.js` girer.
- **Denenmedi**: eski HP, akıllı tahta, gerçek telefon ve tablet, belediye ağı, ses, kalabalık sınıfta yaratık yükü, canlı gerçek giriş.
- Dünya kapanınca öğrenci bekleme sayfasında "Öğretmenin dünyayı kapattı" yazısını 12 saniye görür (`S.cikis`; sayfanın kendi hatası `S.hata` tazelenince silinir). Kapanışı hangi istek yakalarsa yakalasın yazı aynıdır.

#### 6.58.5 Yay, seviye, güç masası, iksir ve sınıfça uyuma (78, `js/pc-guc.js`, 2026-12-27)

İstek (Fettah): "minecrafta ne kadar özellik varsa ekle"; kalanlardan bu dördü için "Hazırla". **Durum: canlıda** (2026-12-28, Fettah "Canlıya al"). Çizimler, adlar ve kurallar bizimdir.

- **Yay ve ok** (eşya 341, 342): basılı tutunca gerilir, bırakınca atar. Bir saniyede tam gerilir (gerçek saatle ölçülür, yavaş bilgisayarda da aynıdır). Yere düşen ok geri toplanır, iskelet de ok düşürür. Telefonda dokunmak yarım gerilmiş ok atar.
  Oyuncuya yalnız vurmanın açık olduğu yerde, yaratığa her yerde değer. Yolda 8 numaralı olaydır (`yolYaz`), yeni istek yoktur.
- **Seviye** (`PCKural.seviye`, `MC.xp`): maden, ekin, yaratık, balık, eşya ve iksir yapma deneyim verir; toprak ve taş vermez. Seviye n için toplam 2n(n+4). Yalnız artar, **not değildir, başkası görmez, sıralama yoktur**.
- **Güç masası** (blok 250): her seviye bir güç puanıdır, puan ve kristalle alet güçlenir (`GUC`, `GUCLU`, en çok 3 derece): Hızlı, Bereketli, Sağlam, Keskin, Koruyan, Şanslı. Güç eşyanın türünde kalır (`MC.g`), eşya kırılsa da yenisi güçlü olur.
- **İksir** (blok 251 kazan; eşya 343-352): şişe suya daldırılır, kazanın yanında çantanın Eşya yap sekmesinde yapılır, sağ tıkla içilir. Sekiz iksir: şifa, hız, zıplama, gece görüşü, su altı, kuvvet, tüy, gizlenme. Süre ekranda yazar; oyundan çıkınca biter, boş şişe geri gelir.
- **Sınıfça uyuma**: gece yatağa sağ tıklanınca yatılır (yolun durum sayısında 8). O dünyadakilerin **en az yarısı** yatınca sunucu saati sabaha alır (`pc_sabah`, `pc_dunya.kayma`, herkese `ky` ile gider). Öğretmen Sınıfı yönet'teki düğmeyle geceyi tek başına bitirir.
  Yer altı dünyasında (4) gece yoktur. Kalk düğmesi ya da yürümek uyandırır, canı yanan da uyanır. Tek başına oynayınca hemen sabah olur.
- Yavaş bilgisayarda Boşluk iki kare arasında basılıp bırakılabilir; `ziplaT` bu kısa basışı bir sonraki kareye taşır, zıplama kaçmaz.
- Denemelerde tek başına dünyaların tohumu sabittir (`polatcraft-ortak.js`, `TOHUM=`): rastgele tohumda deneme yeri dağa ya da doğal yapıya düşebiliyordu.
- Fare kilidini tarayıcı geç verebilir (panoyu kapatıp hemen yenisini açınca). `kilitOlay` açık panoda ya da uyurken gelen kilidi hemen bırakır, yoksa fare kaybolur ve düğmelere basılamaz.
- **Deneme**: `scripts/polatcraft-guc-sayfasiz.js` (46 denetim), `scripts/polatcraft-guc-ekran.js` (gerçek ekran, telefon boyu), `polatcraft-iki-sayfasiz.js` (iki öğrenci uyur), `polatcraft.sql` (133), `polatcraft-kural.js`.
- **Denenmedi**: gerçek sınıf, eski HP, akıllı tahta, gerçek telefon, belediye ağı, ses. Kalabalık sınıfta yarısının aynı anda yatması.

### 6.59 Yağmur Ormanı: dört rollü takım, yapay zekâ seti ve rehber (`yagmur-ormani.html`, `js/orman-motor.js`, `js/orman-dil.js`, `js/orman.js`, `js/orman-rehber.js`, 2026-12-26)

Fettah'ın isteği: FLL'nin yapay zekâ setli yeni yarışmasının (Future Edition) başvurusu, rehberliği, teması, robotları ve kod ortamı sanala uyarlansın. SQL ve sunucu yoktur.
6.56'daki **hak sınırı** aynen geçerlidir: yerleşim, model, ad ve anlatım bizimdir, resmî belgeye yalnız bağlantı verilir, altta bağımsızlık notu durur.

- **Bölümler**: Çalışma (5 ders: sıra, döngü, koşul, değişken, yapay zekâ), Maç (150 sn), Yapay zekâ, Rehber ve başvuru. `#mac`, `#zeka`, `#rehber` ile doğrudan açılır.
- **Motor** (`daOrman`): saha 236 × 114 cm, iki yarı 180° dönüktür; `cev` takımın kendi ölçüsünü alana çevirir. Sabit 1/60 sn adım. `YER` yerleşimi, `puan` puanı, `otoAc` sanal arkadaşı tutar.
  Puan ve ceza 26.12.2026'da resmî kuraldan alındı; jeton sayısı ve ölçüler bizim. Kural değişirse `puan` ile rehberdeki "Oyunun özü" birlikte değişir.
- **Roller**: Sürücü (iki kollu kumanda), Operatör (fırlatıcı), Teknisyen (tek motor, renk sensörü), Uzman (ağacın çift motoru). Maçta öteki roller ve ortak takım sanaldır; program bir aracı kullanınca o rolün sanal arkadaşı çekilir (`arkadas`).
- **Kod**: blok üç görünümdedir (simge, kelime, Python). Blok da metin de `daOrmanDil` ağacına döner, `kos` adım adım yürütür, `eval` yoktur. Komut adları gerçek setin Python kitaplığıyla aynıdır;
  `tasi` gerçek sete götürülecek dosyayı yazar. **Gerçek donanımda denenmedi**; dosyanın başında da yazar. `kamera` yalnız sanaldadır.
- **Yapay zekâ**: öğrenci çizim canlıları yerli/istilacı diye etiketler, model en yakın üç örneğe bakar (`tahmin`), görmediği 60 canlıda sınanır. Renk sensörünün aldandığı "kılık değiştirmiş" istilacıyı kolun kamerası bu modelle ayırır.
  Gerçek kamera açılmaz. Dersin sahası `kilik: 'hep'` ile kurulur; yoksa bazı kurulumlarda aranan istilacı hiç gelmez.
- **Rehber** (`OR_BAKIS` son bakılan gün): başvuru, takvim, malzeme, roller, 16 buluşma, proje, jüri sayacı, turnuva günü, gelecek sezon. Program 2026-27'de ilk ve son kez uygulanıyor; sezon bitince Başvuru ve Takvim bölümü güncellenir ya da kaldırılır.
  Yarışma takviminde `fll-future` ve `fll-future-ilkokul` kayıtları vardır (6.37); tarih değişirse iki yer birlikte düzeltilir.
- **Saklama** (girişli kişide hesabı, 6.77): `da_orman` (programlar, ders durumu, model örnekleri, son 20 maç, rehber işaretleri). Öğretmen öğrencinin sonucunu **görmez** (açık iş).
- **Deneme**: `node .claude/skills/ders-atolyesi/scripts/orman.js` motoru ve dili; `duman.js` beş dersi, bütün blokların Python'a çevrilip geri okunmasını, maçı ve rehberi masaüstünde ve telefonda dener.

### 6.60 Sıfırdan Turnuvaya: öğrenme yolu ve sanal saha dersleri (`sifirdan-turnuvaya.html`, `js/turnuva-yolu.js`, `js/turnuva-adim.js`, `js/saha-ders.js`, 2026-12-26)

Fettah'ın isteği: "fll sıfırdan biri herşeyi her aşamayı burda öğrenmeli". Yarışmayı hiç bilmeyen öğrenci ya da koç, 17 adımda ilk günden turnuva sonrasına gider.
FLL **Challenge** içindir; Future Edition'ın rehberi 6.59'dadır, ilk adım oraya bağlanır. SQL ve sunucu yoktur, girişsiz açılır.

- **Adımlar** (`TY_ADIM`, altı grup): tanı, robotu kur, kodla, maça hazırlan, projeni yap, turnuvaya çık. Her adımda anlatım, somut örnek, sarı **Koç için** kutusu ve kısa sorular vardır.
  Koç kutusu öğrencide kapalı, ötekilerde açık başlar; düğmesiyle değişir.
- **Bitme kuralı** (`bitti`): bütün sorular doğru cevaplanınca; kod adımlarında bağlı sanal saha dersleri de bitince. Elle "bitti" denmez.
- **Araçlar** (`ARAC`): robotun parçaları, teker hesabı, 15 görevin puan hesaplayıcısı ve çıkış planı, proje defteri (yazdırılır ya da PDF olur), 30 dakikalık jüri sayacı, soru kartı, kendini puanlama.
  Ayrı sekmelerde 12 buluşmalık plan (turnuva seçilince geri sayım), sözlük ve resmî belgeler.
- **Dersler** (`js/saha-ders.js`, `gorev-sahasi.html?ders=N`): 14 küçük ders. Her ders açılış programı, hedef, ipuçları, çözüm ve `olcut` denetimi taşır; program bitince kendisi denetlenir. `karar` ve `saglam` dersleri ayrıca
  10 ayrı sapmayla denenir (en az 8). Ders kendi yerleşimini (`duzen`) kullanır, öğrencinin kendi programlarına ve düzenine dokunmaz.
- **Saklama** (girişli kişide hesabı, 6.77): `da_turnuva` (cevap, liste, puan, defter), `localStorage.da_saha_ders` (biten ders, ders programı). Öğretmen öğrencinin ilerlemesini **görmez** (açık iş).
- **Yeni sezonda**: `TY_BAKIS`, `TY_KAYNAK`, `TY_TURNUVA`, `TY_GOREV` ve "katil", "malzeme", "sonra" adımları resmî belgeden yeniden okunur. Bilgiler 26.12.2026'da şartname, turnuva takvimi, kural kitabı, güncellemeler, jüri akışı ve değerlendirme formlarından alındı.
- **Hak sınırı** 6.56 ile aynıdır: kitaptan cümle, resmî çizim, logo konmaz; altta bağımsızlık notu durur.
- **Deneme**: `scripts/saha.js` her dersin çözümünün geçtiğine, açılıştaki hâlinin geçmediğine ve yol verisinin tutarlılığına bakar. `duman.js` 14 dersi ve 17 adımı masaüstü ve telefonda gerçekten bitirir.

### 6.61 İşlem ve Algoritma Atölyesi: bilgisayarda yapılan etkinlikler (68, `ekran.html`, `js/ekran.js`, `js/ekran-motor.js`, 2026-12-26)

- **Ders:** Fettah'ın panelden açtığı "İşlem ve Algoritma Atölyesi" (`ozelislemvealgoritmaatol`, 2. ve 3. sınıf, Bilgi Evi). 4. sınıfın dersi (`ozelislemvealgoritma`, 6.39) ayrıdır. 32 oturum; her oturumda
  kısa anlatım, bilgisayarsız sınıf oyunu (öğretmen notunda ve tahtada) ve iki bilgisayar etkinliği. Metinler `atolye_mufredat.py`, veritabanına SQL 68 ile bir kez girer; sonra Müfredat sayfasından değişir.
- **Etkinlik:** kâğıt resmi değil, gerçek ekran. 64 etkinlik 208 küçük görevdir; ekranda bir görev, bir kısa cümle, büyük düğmeler. Türler: `yer` (kartı yerine koy), `izgara` (komut kartlarını diz, çalıştır), `izle`
  (kodu oku, kareye dokun), `sec`, `esle`, `piksel`, `sayi` (değişken), `sirala` (kabarcık), `agac` (evet/hayır), `zar` (kurala göre karakter), `harita` ve `tahta` (kendi haritanı kur), `ciz`, `form`, `oyna` (iki kişilik masa oyunu), `sertifika`.
  Alanlar `atolye.py` yardımcılarında, denetim `js/ekran-motor.js`'tedir; **doğru mu kararı yalnız `EkranMotor.denet` verir**. Komut dili dosyanın başındadır (`3r`, `2(ru)`, `!r` engele kadar, `~Kr` K'ye kadar, `E` eğer/değilse, `$A` işlev).
- **Birbirine bağlı görevler:** `kay` önceki görevde kurulan haritayı kullanır. 30-2'deki oyun tahtası ile 31-2'deki kurallar 31-2 ve 32-1'de oynanan oyunu oluşturur; öğrencide yoksa hazır tahta gelir. 8-1, 16-2, 24-1 bitince rozet, 32-2 sonunda yazdırılan sertifika.
- **Kayıt:** SQL 54'ün tablosu ve işlevleri; yeni tablo yok. Etkinlik kodu kâğıt kodudur. `veri` = `{v, g: {görev: durum}, b: [biten görevler], d: {görev: yanlış deneme}}`, puan = biten görev, toplam = görev sayısı; son görev bitince kendiliğinden teslim olur.
  Önce tarayıcıya (`da_ekr_*`), 3,5 saniye sonra sunucuya. Öğretmen konu sayfasındaki tablodan `&ogr=` ile salt okunur açar, not yazar.
- **Dizin:** `js/etkinlik-dizin.js` iki dersi birlikte tutar; her üretici `dizin.py` ile yalnız kendi dersini yazar. `ekran: 1` olan derste `ders.js` kâğıt yerine `ekran.html` kutusunu konu sayfasının en üstüne koyar ve tahta sunumunu zenginleştirir (günün sözcüğü, sınıf oyunu, etkinlik düğmeleri, sorular; `atolye.json` `tahta`).
- **Simgeler** `assets/etkinlik/simge.webp` resminden çizilir (Noto Color Emoji, SIL OFL 1.1): Windows'un eski sürümlerinde diş fırçası, atkı, robot kolu gibi yeni emojiler boş kutu çıkıyor. Yeni simge için `atolye_uret.py` yeniden çalıştırılır.
- **Ses:** ritim ve dans kartları tarayıcıda üretilir (dosya yok); "Dinle" yalnız bilgisayarda Türkçe ses varsa görünür. Ses kapalıyken kart büyüyerek ritmi gösterir.
- **Kitapçıktan farklar** (öğretmen notlarında da yazar): kedi-mama kodu kutuya çarpıyordu; orta ve zor labirentin çıkışı yoktu; 6, 8, 12, 19, 24, 28. haftaların harita ve kodlarında hata vardı; 20. oturumun planı 21'in aynısıydı, 1. etkinliği de 19'un. Hepsi çözülür hâle getirildi.
  6 ve 16. haftada tek etkinlik vardı, sınıf oyununun ekran hâli eklendi. Kitapçık depoda durmaz.
- **Sınır:** cevaplar `atolye.json` içinde, yani herkese açık; puan öğrencinin tarayıcısında hesaplanır. Not vermek için değildir.
- **Deneme:** `node .claude/skills/ders-atolyesi/scripts/ekran.js` her görevin çözülebildiğini, en az kart sayılarını, yanlış cevabın kabul edilmediğini dener. `scripts/ekran-tarayici.js` (PR'da ayrı `atolye` işi) 208 görevi masaüstünde ve telefonda dokunarak çözer, tahta sunumlarını gezer, öğrenci kaydını ve öğretmen notunu dener.
- **Değiştirmek için:** `atolye.py` / `atolye_mufredat.py` → `cd kaynak/etkinlik && python3 atolye_uret.py` → `ekran.js` denemesi → derleme.

### 6.62 Kod Tuvali: sanal parçalarla serbest blok kodlama (`kod-tuvali.html`, `js/tuval-motor.js`, `js/tuval-proje.js`, `js/tuval.js`, 2026-12-26)

Fettah "Coding Canvas uygulamasını birebir ekle" dedi; birebir kopya konamayacağı söylenince "Kendi sürümümüzü yap" dedi. Bu sayfa o sürümdür.

- **Hak sınırı**: Coding Canvas LEGO Education'ın ücretsiz uygulamasıdır. Görünümü, simgeleri, logosu ve ders metni **alınmaz**; bizim çizimimiz, bloğumuz ve projemiz kullanılır, altta bağımsızlık notu durur. "Nasıl çalışır"da resmî uygulamanın bağlantısı vardır. Bluetooth yoktur, sete bağlanılmaz.
- **Masa** (`daTuval.dunya`): 160 x 100 cm; araba (çift motor), tek motor (ucunda pervane, kapı kolu ya da dönme dolap), renk sensörü (masada ya da arabanın önünde), kumanda, 15 cm'lik renk kartları. Her parçadan bir tane. Fizik kesindir, sapma yoktur. Her "Çalıştır" masayı programın kayıtlı yerleşimine (`yer`) döndürür; program dururken sürüklenen parça yeni başlangıç yeridir, kart her zaman kaydedilir.
- **Programlar** (`daTuval.kosucu`): beş olay bloğu (başlayınca, düğme, renk, kumanda kolu, haber). Hepsi yan yana yürüyen üreteçtir; olay yeniden gelince kendi programı baştan başlar. Değişkenler ortaktır. Aynı parçaya gelen yeni komut eskisini bitirir. Olaylı program ya da sürekli dönen motor varsa çalışma "Durdur"a kadar açık kalır.
- **Ağaç**: `daTuvalProje.oku()` Blockly **kayıt JSON'unu** çevirir, Blockly nesnesine dokunmaz; çözümler bu yüzden Node'da denenir. Ağaç 6.59'daki biçimdedir, Python metnini `daOrmanDil.yaz` üretir. Python burada yalnız okunur. "Gerçek sete taşı" yalnız "program başlayınca" ile başlayan tek programda olur (`tasinir`); indirilen dosya gerçek sette **denenmedi**.
- **Projeler** (`daTuvalProje.PROJE`): 12 proje, her birinde 2 ya da 3 kendiliğinden işaretlenen adım, ipucu, ayrı tuvalde açılan çözüm ve iki "şimdi değiştir" sorusu. Yeni proje eklerken `b` (çözüm) ve gerekiyorsa `dene` (olay zamanları) yaz; boş programla hiçbir adım tamamlanmamalı.
- **Saklama** (girişli kişide hesabı, 6.77): `da_tuval` (en çok 60 tuval, biten projeler, seçilen ders ve hafta) ve `.kodtuvali.json` dosyası. Açılan dosyada yalnız `kt_` blokları kabul edilir. Öğretmen öğrencinin sonucunu **görmez** (açık iş).
- **Deneme**: `node .claude/skills/ders-atolyesi/scripts/tuval.js` motoru, çeviriyi ve 12 çözümü; `duman.js` içinden `tuval-ekran.js` projeleri gerçek düğme, sürükleme ve kumandayla iki ekranda dener.

### 6.63 Öğretmenin şube isteği ve şube arşivi (70, `js/sube-is.js`, `js/hesap.js`, `js/subeler.js`, 2026-12-26)

Fettah'ın isteği: şube ekleme ve silmeyi öğretmen yapabilsin, onayı zümre başkanına düşsün.

- **Öğretmen** (Şube ayarları, 6.71): "Yeni şube aç" (ders, ad, gün, not) ve "Şube sil" (şube, neden) istek gönderir; "Şube isteklerim"de
  durumu, red nedenini görür, bekleyeni geri çeker (kararlar 60 gün durur). Yalnız öğretmeni olduğu kurum, onaylı dersi ve kendi şubesi. Boş şubeyi
  alma ve bırakma (19) onaysız kalır: ikisi de şube açıp silmez. Üçüncü tür istek devirdir (6.80).
- **Kime düşer** (`sube_onaylar_mi`): dersin zümresinde `sube_yonet` yetkisi olan kişi ya da tam yetkili. Kurum yöneticisi ve başka zümrenin başkanı
  karar veremez. Zümre başkanı kuruma değil zümreye bağlıdır; kurumda üyeliği olmasa da istek ona düşer. Zümrenin başkanı yoksa tam yetkili yanıtlar.
- **Öğretmen aynı zamanda karar verecek kişiyse** istek açılmaz, iş hemen yapılır; silmeden önce öğrenci sayısı yine sorulur.
- **Onay**: Panel › Onaylar › Şube istekleri; "Dikkat edilecekler" ve zil sayısında da görünür. Silmede öğrenci, ders kaydı ve proje sayısı yazar. Koşullar
  onay anında yeniden denetlenir (`sube_istek_engeli`): öğretmen kurumdan ya da dersten çıktıysa istek yalnız reddedilir.
- **Kararı verenin adı** öğretmene hiçbir yoldan dönmez; ekranda yalnız "zümre başkanı" yazar (4.3).
- **Silmek = arşive kaldırmak**: `subeler` satırı ve ona bağlı hiçbir kayıt silinmez. Öğretmeni boşalır, `sube_arsivi`'ne satır düşer. Şube bütün
  listelerden, raporlardan ve öğretmenden kalkar; sınıf kodu bulunmaz, PIN ile girilmez, açık öğrenci oturumu çalışmaz (`ogr_token_bul`).
  Tetikleyici `sube_arsiv_koru` arşivdeki şubenin değişmesini ve kalıcı silinmesini engeller.
- **Geri alma**: Şubeler sayfasında kurumun altındaki "Arşivdeki şubeler" (karar verebilen kişi). Şube eski öğretmenine, programındaki yerine döner; öğrenciler
  aynı kod ve PIN ile girer. Öğretmen artık o dersi o kurumda vermiyorsa şube boş açılır.
- **Kapanan açık**: 04, 05 ve 07'den kalan kurallarla öğretmen `subeler`e doğrudan satır ekleyebiliyor, kendi şubesini bütün öğrenci kayıtlarıyla
  silebiliyordu (ekranda düğmesi yoktu). 70 bu izni kaldırır. Boş şubeyi yetkilinin kalıcı silmesi (`kurum_sube_sil`, 17) sürer.
- **Deneme**: `scripts/sube-istek.sql` (67 izin ve kural denetimi, geri alınır), `scripts/sube-istek.js` (öğretmen, başkan, öğrenci ekranda; `duman.js` ve `gercek.js`).

### 6.64 Haftanın görevi: oyunda dersin konusuna uygun adım adım görev (`js/hafta-konu.js`, `js/hafta-dizin.js`, `js/tuval-hafta.js`, 2026-12-26)

Fettah: "ilgili haftanın konusu ile ilgili görev verilse, serbest mod da olsa". İki oyunda istedi (Kod Tuvali burada, PolatCraft 6.58.3'te). Serbest mod hiçbir yerde kalkmaz.

- **Konuyu bulmak** (`daHaftaKonum()`, ortak parça): `{ders, dersAd, no, kod, baslik, tatil, eski}` ya da `null`. Yalnız portfolyonun yazdığı `da_ogr_ozet.hafta`'yı (6.38) ya da öğretmenin açtığı öğrenci görünümünü okur, **sunucuya gitmez**; oyunu açmak öğrenciyi "bugün girdi" yapmaz. Özet geçen haftadansa `eski: true` gelir, ekran "Portfolyom'u bir kez aç" der. `js/site.js`'ten sonra yüklenir, başka şeye bağlı değildir. Yeni oyun: betiği ekle, `ders` ve `no` ile kendi görev tablona bak.
- **Başlık listesi** (`DA_HAFTA`): `[{kod, ad, h: [oturum başlıkları]}]`; katalog ve `kaynak/etkinlik/` müfredatından üretilir. Oturum adı ya da sırası değişince `python3 kaynak/hafta_dizin.py` çalıştır ve `HAFTA` tablosunu gözden geçir.
- **Kod Tuvali tablosu** (`daTuvalHafta.HAFTA`): ders → oturum sırası → `[görev kodu, dersle bağı]`. 188 haftanın 102'sinde görev var. Konusu masaya uymayan (siber zorbalık, 3B çizim, sunum) ve proje haftaları **bilerek boştur**; zorlama görev eklenmez, o hafta yalnız serbest mod görünür.
- **Görev** (`GOREV`, 50 tane, kodları `h-` ile başlar): hazır projeyle aynı biçim, farkı `adim[i][2]` (o adımın yol tarifi) ve `on()` (hata bulma gibi görevlerde öğrenciye verilen program). 12 hazır projeden 11'i de görev olabilir, tarifleri `TARIF`'tedir. Yalnız sıradaki adımın tarifi açıktır. `on()` olan görevin ilk adımı izlemedir; sonraki adım biterse izlenmiş sayılır (`tamamla`).
- **Ekran**: üstte "Bu haftanın görevi / Serbest mod". Öğrencide görev bitene kadar kendiliğinden açılır ve ders seçtirilmez. Girişsiz kişi ve öğretmen dersi ve konuyu seçer; bağlantı `kod-tuvali.html?ders=<kod>&hafta=<no>`. Parçasız görevlerde (takas, sıralama) değişkenler masada kutu olarak çizilir.
- **Sınır**: görevin bittiği yalnız öğrencinin tarayıcısında durur, öğretmen görmez; not değildir.
- **Deneme**: `tuval.js` her çözümü ve hafta tablosunu Node'da, `tuval-hafta-ekran.js` 50 görevi iki ekranda gerçek düğme ve sürüklemeyle dener (PR'da `atolye` işinin ikinci kolu).

### 6.65 Ders ve teneffüs zili (71, `js/ders-zili.js`, `css/ders-zili.css`, 2026-12-27)

Bildirim ziliyle (`daZil…`, mesaj sayısı) ilgisi yoktur; bu özelliğin adları `daDersZili`, `dz-`, `da_dz`'dir.

- **Saat nereden**: ders programından (6.41). Program satırı bir dersliktir ama bir saatten uzun olabilir (125 dakikalık blok gibi).
  Dersin başı giriş zili, sonu çıkış zilidir. **Teneffüs iki yolla bulunur**: aynı kurumda sıradaki ders en çok 30 dakika sonraysa aradaki boşluk
  (kendiliğinden); uzun dersin içindeki teneffüsü öğretmen saatiyle yazar (`zil_ders.aralar`, en çok 4). Boşluk daha uzunsa "Ders bitti" denir.
- **Takvim**: `zil_gunluk` tatil, şube iptali ve telafi gününü `takvim_durumu` (5.5) ile aynı kuralla uygular; o gün zil çalmaz, ayarda nedeni yazar.
- **Öğretmen ayarı** (`program.html#zil`, öğretmen rolünde): zil açık/kapalı (başta kapalı), ders ders açma/kapama, iki ayrı ses, ses yüksekliği,
  öğrencide çalsın mı, "Teneffüs" diye seslensin mi. Hesapta durur, her bilgisayarda geçerlidir. "Bugün bu bilgisayarda sustur" yalnız o tarayıcıdadır
  ve ertesi gün kalkar.
- **Çalan yer**: girişli her sayfa ve tahta sunumu (alt çubukta "Zil" düğmesi: bugünün zilleri, susturma, deneme). Hangi rol seçili olursa olsun kişinin
  kendi dersleri çalar. Çerçeve içindeki sayfalarda, öğrenci görünümünde (6.13) ve yerel sınıfta (6.51) çalışmaz.
- **Öğrenci**: `ogr_zil(jeton)` yalnız kendi şubesinin o günkü saatlerini, sesleri ve teneffüsün bitişini verir; öğretmen adı, başka sınıf dönmez. Ekranda
  "Teneffüs" kartı ve geri sayım çıkar; kapatınca sayaç köşede kalır, sonradan açılan sayfada da görünür. Oturum süresi (6.19) ders bitmeden dolarsa o gün için
  bilinen ziller çalmayı sürdürür; öğrenci **kendisi çıkarsa** `da_dzil` silinir ve susar.
- **Sunucu saati (Fettah'ın isteği)**: zil anları sunucudan mutlak zaman damgası olarak gelir (milisaniye); `simdi` ile bilgisayarın saati arasındaki fark
  her hesaba katılır, saat dilimi hiç kullanılmaz. Sayfa açıkken saat değişirse ya da bilgisayar uykudan kalkarsa `Date` ile `performance.now` ayrışır ve
  sunucuya yeniden sorulur; cevap gelene kadar zil çalmaz. Zilden bir iki dakika önce de sorulur (öğretmen son anda kapattıysa bilinsin). Bir dakikadan
  fazla geçmiş zil hiç çalmaz.
- **Tarayıcı ses izni**: sayfaya bir kez dokunulmadan ses çıkmaz (tarayıcı kuralı). İzin yokken köşede "Sesi açmak için dokun" yazar, kart yine çıkar.
- **Arka plan**: gizli sekmede zamanlayıcı dakikada bire düşer; bu yüzden saniye vuruşu Worker'dan gelir (yalnız o gün zil kaldıysa çalışır). Uyuyan bilgisayarda çalmaz.
- **Birkaç sekme**: `navigator.locks` ve `da_dz_son` ile yalnız biri çalar; önce sesi açık olan ve görünen sekme. Kart görünen her sekmede çıkar.
- **Sesler**: `SES` listesi kodla üretilir, ses dosyası yoktur; ezgiler telif süresi dolmuş eserlerdir. **Kendi müziği** siteye yüklenmez (depo sınırı ve telif):
  dosya o tarayıcıda durur (IndexedDB, en çok 15 MB, ilk 20 saniye). Dosyası olmayan bilgisayarda ve öğrencide yerine klasik zil çalar.
- **Seslenme**: `speechSynthesis`, yalnız Türkçe ses yüklüyse; yoksa sessiz geçer.
- 71 canlı değilse ayar bölümü çıkmaz, sayfalar eskisi gibi çalışır.
- **Deneme**: `scripts/ders-zili.sql` (izin, saat, takvim), `scripts/ders-zili-tarayici.js` (PR'da ayrı `zil` işi: gerçek saatle, saati ve saat dilimi bozuk bilgisayarla).

### 6.66 Yarışmada birden çok takım, dışarıdan öğrenci ve davet (72, `js/yarisma.js`, `js/yarisma-takvim.js`, `js/yarismalarim.js`, 2026-12-27)

Fettah: "yarışma takviminde yarışmalarda birden çok takım seçmemi ve kurmamı sağla, şubelerde olmayan öğrenci eklememe izin ver, seçtiğim öğrencileri davet etmeme izin ver".

- **Takımlar sayfası** (`takimlar.html`, menüde Yarışmalar'ın yanında; Fettah: “takımları ayrı bir sayfada yap”). Yarışmalar ile aynı kod (`yrEkran`), aynı veri ve aynı izinler; kimse eskisinden fazlasını görmez.
  Adresler: `?y=<yarışma>` o yarışmanın takımları, `&t=<takım>` tek takım, `&t=davet` yarışmanın davetleri, `&kur=1` takım kurma formu açık. Eski `yarismalar.html?y=&t=` adresleri buraya döner. Tarayıcının Geri düğmesi görünümler arasında çalışır.
  Takım sayfası: takımdakiler, öğrenci ekle, “Davet edildi, henüz takımda değil” (eklenen ile davet edilen karışmasın), sonuç. Boş takımda seçme bölümü açık gelir. Kaç öğrencinin işaretli olup eklenmediği ve ekleme düğmesi ekranın altında durur (`.yr-alt`);
  işaretli öğrenci varken çıkılırsa sorulur. Dışarıdan yazılmış ama takımı olmayan öğrenci listede önde ve uyarıyla durur, takım seçilerek eklenir.
- **Takım kurma** (`yrKurForm`, `yrKur`; takvimdeki yarışma sayfası ve `takimlar.html` ortak kullanır): bir yarışmaya tek seferde birden çok takım adı yazılır.
  Kişinin yönettiği başka yarışmadaki takım da seçilir; öğrencileriyle **kopyalanır**, eski yarışmadaki takım durur. Bu yarışmada zaten takımı olan öğrenci
  kopyalanmaz, sayısı söylenir. Aynı kişinin aynı yarışmada iki takımı aynı adı taşıyamaz. Takvimdeki yarışmanın kaydı yoksa ilk takım ya da davette açılır.
- **Dışarıdan öğrenci**: hiçbir şubede olmayan, sitede hesabı ve PIN'i olmayan öğrenci. Ad soyad ve okul sınıfı; istenirse doğum tarihi (yaş koşulu için) ve okulu.
  **Telefon, adres, kimlik numarası, veli adı tutulmaz**; ada ve okul kutusuna numara yazılırsa sunucu reddeder. Kaydı yalnız **ekleyen ve tam yetkili**
  görür, düzeltir, siler; zümre başkanı (tam yetkisi yoksa), aynı takımda öğrencisi olan öğretmen, öğrenci ve ziyaretçi göremez. Silinince takımlardan ve davetlerden
  de çıkar. Ekleyenin hesabı silinirse kaydı da silinir. Kendiliğinden silinmez: `takimlar.html` altındaki "Dışarıdan eklenen öğrenciler" bölümünden silinir.
  Takımın içindeki “+ Listede olmayan öğrenci ekle” öğrenciyi **tek adımda o takıma** yazar; davet ekranında kaydeder ve işaretler. Önceden takımda da yalnız işaretliyor,
  ikinci düğmeye basılmazsa öğrenci takımsız kalıyordu (Fettah: “takım kurdum öğrenci ekledim olmadı”). Aynı ad ve sınıfla kendi yazdığı öğrenci varsa o kayıt kullanılır.
- **Başka öğretmenin öğrencisi**: öğretmen rolünde seçicide yalnız kendi şubeleri çıkar. Yetkisi daha geniş olan kişide (zümre başkanı gibi) "Başka öğretmenlerin
  şubelerindeki … öğrenciyi de göster" kutusu vardır. İzin genişlemedi: 51'deki kural (`yarisma_ogrencim_mi`) aynen; düz öğretmende kutu çıkmaz.
- **Davet**: seçilen öğrenciler bir takıma ya da takım sonra belli olmak üzere davet edilir, not yazılabilir.
  Sitedeki öğrenci daveti portfolyosundaki kartta ve Yarışmalar sayfasında görür, "Katılmak istiyorum" deyince seçilen takıma girer. Takım dolduysa ya da
  belli değilse kabul yazılır, öğretmen listeden takımını seçer. Mesaj, şubenin öğretmeni ya da tam yetkili davet edince ayrıca gider (6.52 ile aynı kural).
  Yanıt davet edenin zilinde "Yarışma davetine yanıt" olur, sayfa açılınca görülmüş sayılır.
- **Katılma isteğiyle bağı** (6.52): öğrenci o yarışmaya zaten istek göndermişse davet beklemez, isteği kabul edilir ve takıma girer (isteği yanıtlama yetkisi olan
  davet ederse). Davetliyken istek formu yerine davet çıkar. "Olmaz" denmiş öğrenci yeniden davet edilebilir. Yaşı uymayan ya da öğretmenin gizlediği yarışma da davetle görünür.
- **Dışarıdaki öğrenciye site hiçbir şey göndermez**: velisine öğretmenin kendisinin göndereceği "Davet yazısı" çıkar (kopyalanır); yanıtı öğretmen işaretler. 89 canlıyken bu yazı "Veliye gönder" panelinde düzenlenir, WhatsApp'ta kişiyi öğretmen seçer (6.82).
- Tamamlanmış yarışmaya davet olmaz, bekleyen davet öğrenciden kalkar. Modül `yarisma_istek` kapalıyken sitedeki öğrenci davet edilemez.
- 72 canlı değilken: takımlar eski yoldan (tek tek satır) kurulur; dışarıdan öğrenci, davet, takım getirme ve zil satırı çıkmaz.
- **Deneme**: `scripts/yarisma-davet.sql` (izin ve kurallar), `scripts/yarisma-davet.js` (gerçek girişle öğretmen ve öğrenci, `gercek.js` içinde).

### 6.67 Panelde kaçıncı hafta ve yaklaşan tatiller (`js/yakin-tatil.js`, `js/hesap.js`, 2026-12-27)

Fettah: "panelde akademik takvime göre aslında kaçıncı haftada olduğun yazsın, yakın tatil günlerini de göster, o gün hangi ders olmayacak bilgisi gösterilsin". SQL yok; `donemler`, `takvim_olaylari`, `takvim_durumu` (5.5) ve ders programı (6.41) zaten okunuyordu.

- **İki ayrı sayı var, karıştırma.** *Eğitim yılının haftası* takvimdir: yılın başladığı hafta (pazartesi) 1'dir, tatil haftaları da sayılır; ders planındaki "Dönemin N. haftası" ile aynıdır (6.11). *Olması gereken oturum* şubenin planıdır: o şubenin tatile denk gelen dersleri çıkarılır (`plan_no`), bu yüzden şubeden şubeye değişir.
- **Hafta satırı** (`haftaSatiri`): panelin "Merhaba" kartında, her rolde ve her bölümde. Hafta no, haftanın tarihleri, dönem (genel yarıyıl tatilinden), bugün ya da bu hafta tatilse adı, şimdiye kadarki tam tatil haftası (pazartesi–cuma). Yıl başlamadıysa başlangıç, bittiyse bitiş günü; eğitim yılı yoksa hiçbir şey. Yılın başlangıcı yanlışsa sayı da kayar: Akademik takvim › Eğitim yılı'ndan düzeltilir.
- **Şube satırı** (`planSatiri`): "Takvime göre olması gereken: Oturum N (tatile gelen K ders sayılmadı) · 2 oturum geride". Öğretmenin "Bu haftam" tablosunda, zümre başkanı ve koordinatörün "Bu hafta", kurum yöneticisinin "Kurumum" tablosunda. Başlama tarihi yoksa bunu söyler ve öğretmene bağlantı verir.
- **Yaklaşan tatiller** (`bolumTatil`): ilk bölümün üstünde kart; en yakın 3 tatil açık, gerisi "Sonraki tatiller"de. Tatil = `ders_yok` olan her olay (kar, kurum olayı da); arife gibi tatil türünde ama ders yapılan gün "Takvimde bu gün ders var görünüyor" diye yazar; karne günü ve telafi listeye girmez. Başka tatilin içinde kalan bayram ayrı satır olmaz ("içinde: Ramazan Bayramı"). Süren tatilde yalnız kalan günlerin dersleri sayılır.
- **Hangi ders olmayacak**: `takvim_durumu` haftalarında o tarihte `tatil` olan şubeler; kural ekranda yeniden yazılmaz. Saat programdan (`daProgramGetir`); programdaki şubesiz satırlar `DA._progEk` ile eklenir. Programda olmayan şubenin saati yazmaz ve ders programına yönlendirilir.
- **Kim ne görür**: öğretmen kendi şubelerini, sol menüdeki kuruma göre; seçili kurumda ders yoksa "Bu kurumda o gün dersin yok" ve varsa "Öbür kurumunda N ders yapılmayacak". Zümre başkanı, koordinatör ve şef gördükleri bütün şubeleri öğretmen adıyla; kurum yöneticisi kendi kurumunu. Tek şubenin iptali yalnız öğretmeninde çıkar. Yazılım geliştirici yalnız hafta satırını görür.
- `<h2 data-ek>`: kart bölüm düğmesine adını vermez (`bolumBaslik`). Takvim modülü kapalıysa satır da kart da çıkmaz.
- **Deneme**: `scripts/yakin-tatil.js` (hesap, Node) ve `scripts/yakin-tatil-ekran.js` (öğretmen ve zümre başkanı, iki ekran, boş durumlar; takvimi bugüne göre kurduğu için `deneme` işinde en son çalışır), `gercek.js` her rolde satırı arar.

### 6.68 Bir sınıf birden çok derse girer, öğrenci listesi ortak (73, `js/subeler.js`, `js/plan.js`, 2026-12-27)

Fettah: "çocuk üniversitesinde örneğin 5a sınıfı var. bu sınıftaki öğrenciler tasarım odaklı dışında başka derslere giriyorlar … şube açarak eklemek lazım".

- **Sınıf nedir**: aynı kurumda aynı adı taşıyan (büyük/küçük harf ve baştaki/sondaki boşluk gözetilmez), arşivde olmayan şubeler. Yeni tablo yok; her ders şubesi eskisi gibi kendi öğretmeni, sınıf kodu, yoklaması, kazanımı, mesajı ve ders günüyle durur. Başka kurumdaki aynı ad aynı sınıf değildir. Şubenin adını değiştirmek onu başka sınıfa taşır (liste kopyalanmaz).
- **Aynı ders iki kez olmaz**: `subeler_sinif_ders_tekrar` (BEFORE, `sube_*` tetikleyicilerinden sonra çalışır) aynı sınıfta dersi aynı olan ikinci şubeyi reddeder: "5A sınıfında bu ders zaten var". Öğretmenin boş şubeyi alması (19), şube isteğinin onayı (70) ve ad değişikliği aynı kuralla durur.
- **Liste gelir**: `subeler_sinif_listesi` (AFTER INSERT) yeni şube boşsa sınıfın en kalabalık şubesindeki aktif öğrencileri kopyalar: aynı kod, PIN, ad, doğum, veli telefonu, notlar, okul sınıfı. Hesap bilgileri (Scratch/Tinkercad), yoklama, puan, proje kopyalanmaz. Şube nereden açılırsa açılsın (Şubeler, öğretmen isteği, doğrudan) aynıdır.
- **Liste ortak kalır**: `ogrenciler_sinif_yay` bir şubeye eklenen öğrenciyi kardeş şubelere de ekler; kod, ad, PIN, doğum, veli telefonu, notlar, yarışmalar ve okul sınıfı değişince diğerlerinde de değişir (eşleşme öğrenci koduyla; kardeşte o kod başka öğrencideyse o şubeye dokunmaz). Pasife almak ve silmek **yayılmaz**: öğrenci bir dersi bırakabilir. Yayılma bir kez olur (`pg_trigger_depth() > 1` ise durur). Arşivdeki şubeye yayılmaz.
- **Ekran** (Şubeler, `sinifBolumu`): açık şubenin altında "5A sınıfının dersleri": diğer ders şubeleri (ders · öğretmen · öğrenci sayısı, yetkilinin açabildiği için Aç) ve "+ Bu sınıfa başka ders ekle" (`kurum_sube_kaydet` ile aynı adla öğretmensiz şube açar). Sınıfın öğretmen almamış şubesi varsa düğme çıkmaz (17 aynı adla ikinci boş şubeyi zaten açtırmaz). `sinif_dersleri` yoksa bölüm gizlenir. Derslerim'de "Yeni şube aç" altında: var olan sınıfın adını yazan öğretmenin listesi o sınıftan gelir.
- **Kim görür** (`sinif_dersleri(şube)`): şubenin öğretmeni, kurumda şube kurabilen (`kurumda_sube_kurar_mi`) ya da tam yetkili. Başka öğretmenin şubesinin kimliği dönmez; ders, öğretmen adı, gün ve öğrenci sayısı döner. `sinif_kardesleri` yalnız iç işlevdir.
- **Sınır**: öğretmen kendi şubesine öğrenci ekleyince öğrenci aynı sınıftaki meslektaşının şubesine de girer; amaç budur (liste kurumun). Her dersin sınıf kodu ayrıdır; öğrenci her derse o dersin koduyla girer, PIN aynıdır.
- **Deneme**: `scripts/sinif-dersleri.sql` (23 denetim, geri alınır; PR'da `deneme` işinde), `scripts/sinif-dersleri-ekran.js` (yetkili, masaüstü ve telefon; açtığı şubeyi siler).
### 6.70 Ders bitince öğrenci oturumları kapanır (76, `js/site.js` `daOgrSure…`, `daDersBittiPerde`, `js/program.js` `dersSonu`, 2026-12-27)

Fettah'ın isteği: ders bitince oturumu açık kalan öğrencinin oturumu kapansın, her öğretmenin dersi yalnız kendi şubesini ilgilendirsin.

- **"Ders bitti" ne demek**: ders programındaki bitiş saati (6.41), sunucu saatiyle. Tatil, iptal ve telafi günü zille aynı (`zil_gunluk`, 6.65); zilin açık olması
  gerekmez. "Dersi bitir" (6.47) oturum kapatmaz, çünkü öğretmen yayını erken bitirip etkinliğe geçebilir.
- **Ayar**: `program.html`, "4. Ders bitince öğrenci oturumları". Öğretmenindir, hesapta durur, kapalı başlar, yalnız kendi şubelerini etkiler. Açılıp kapanınca
  o an açık olan oturumlar da yeniden hesaplanır. Ders uzayacaksa buradan kapatılır ya da dersin bitişi değiştirilir; öğrenciye bir dakika içinde ulaşır.
- **Hangi oturum, ne zaman**: girişten sonraki ilk ders bitişinde (`oturum_ders_sonu`). Aynı şubenin en çok 30 dakika arayla süren dersleri tek ders sayılır, sonuncusu
  beklenir. Ders bittikten sonra evden giren öğrencinin önünde ders sonu yoktur, 50 dakikası normal işler. Dersin içindeki teneffüs ders sonu değildir.
- **Sınır veritabanında**: `ogrenci_oturumlari.ders_sonu` girişte yazılır, `bitis` hiçbir yoldan onu geçemez (tetikleyici `oturum_ders_siniri`; uzatma ve canlı ders de
  buradan geçer). Bilgisayar uyusa, saati yanlış olsa da anahtar ders sonunda işe yaramaz. Program okunamazsa giriş engellenmez, oturum eski kuralla sürer.
- **Canlı ders** sürüyorsa derse katılmış öğrenci atılmaz: oturumu hep 3 dakika ileride kalır, yayın bitince uyarı çıkar ve en geç 3 dakikada kapanır.
- **Öğrencinin gördüğü**: 5 dakika kala "Ders bitiyor. Oturumun 5 dakika sonra kapanacak. Çalışmanı şimdi kaydet."; Tamam derse son dakikada bir kez daha. Uzatma
  seçenekleri ders sonunu geçmez. Bitince 3 saniye sonra "Ders bitti" perdesi bütün sekmeleri örter, 15 saniye sonra giriş sayfası açılır. Sayfa hemen değişmez,
  yoksa çalan çıkış zili kesilirdi. Çalışma kendiliğinden kaydedilmez. Dönüş adresi (6.69) verilmez: aynı bilgisayara sıradaki sınıfın öğrencisi girebilir.
- **Site nereden bilir**: dakikada bir giden nabız (`ogr_nabiz`) kalan süreyi ve ders sonunu saniye olarak verir (`da_ogr_bitis`, `da_ogr_ders`). 76 canlı değilse bu alanlar
  gelmez, site eskisi gibi çalışır, ayar bölümü çıkmaz. Yerel sınıfta (6.51) hesap yoktur, çalışmaz.
- **Deneme**: `scripts/ders-sonu.sql` (iki öğretmen, üç şube, peş peşe ders, iptal, canlı ders), `scripts/ders-sonu-ekran.js` (PR'da ayrı `ders-sonu` işi, gerçek saatle:
  uyarı, perde, zil, ikinci sekme, saati yanlış bilgisayar, başka öğretmenin öğrencisi, canlı ders).

### 6.71 Şube ayarları sayfası ve Sınıflarım'ın simgeleri (`js/sinif.js` `islemMasasi`, `js/sube-is.js`, `js/site.js` `subeIs`, 2026-12-27, 2027-01-02)

Fettah'ın ilk isteği şube işlerinin sol menüde bir açılır başlık olması, Sınıflarım'da kalanların masaüstü teması gibi görünmesiydi. 2027-01-02'de başlıktaki
şube satırlarının hepsinin Şube ayarları'nda toplanmasını istedi; menüde tek bağlantı kaldı.

- **Şube ayarları** (öğretmen menüsünde Sınıflarım'ın altında, `sinif.html?sekme=ayar`): Genel ayarlar (`ayar`: şu anki konu, başlama tarihi, gün, kodlar), Takvim planı (`takvim`),
  Yeni şube aç (`yeni`), Şube al ya da bırak (`al`), Şube devret (`devir`), Şube sil (`sil`). Sayfa Sınıflarım ile aynıdır; bu altı sekmeden biri açıkken başlık "Şube ayarları" olur ve yalnız bu altı simge
  çizilir (`subeIsi`, `SUBE_GRUP`), Sınıflarım'ın simgeleri görünmez. Son dördü `sinif_yonet` ister. Şube değişince açık iş değişmez. Şubesi olmayan öğretmende yalnız açma ve alma vardır.
- **Son dört bölüm** `js/sube-is.js` `daSubeIs`'tedir: `getir` (şubeler, boş şubeler, `sube_isteklerim`), `ciz`, `yap`. Kurum sol menüden gelir; "Tüm kurumlarım" seçiliyse bölümün başında sorulur ve seçili şubenin kurumuyla başlar.
  "Şube isteklerim" listesi dördünün de altındadır. Kural ve yetki değişmedi (19, 70, 88). Derslerim'de yalnız ders kartları, "onayı bekliyor" yazısı ve "Sana devredilen şubeler" kalır.
- **Eski adresler** (`dersplan.html#dp-yeni`, `#dp-al`, `#dp-devir`, `#dp-sil`) Şube ayarları'nın ilgili bölümüne gider.
- Yönetim rollerinde yoktur, orada "Kurum ve kadro › Şubeler" durur.
- **Sınıflarım açıkken** menüdeki bağlantı sayfayı yeniden açmaz, seçili şube korunur (`js/sinif.js` tıklamayı kendisi işler). Hangi bölümün açık olduğunu `DA_YAN.sn` taşır.
- **Simgeler** (`islemMasasi`, `MASA_GRUP`): Ders (Ders bitti, Yoklama, Konu kazanımı, Sınıf defteri, Sunumlar) ve Öğrenciler (Öğrenciler, Giriş kartları, Mesajlar,
  Portfolyolar, Konu kontrolü, Konu sınavı, Tinkercad bilgileri). Ana sayfanın `.masa-i` biçimi; bağlantı değil düğmedir. Altında yalnız durum yazar (bugün yoklama alındı mı,
  öğrenci ve proje sayısı), açıklama üstüne gelince çıkar. Yeni iş eklenince `sekmeListesi`, `MASA_GRUP` ve `MASA_IS`'e yazılır. Bölümün başlığı ekranda değilse sayfa oraya kayar (`bolumeGit`).
- **Deneme**: `scripts/subelerim.js` (bilgisayar ve telefon, her PR'da).

### 6.72 Sol menünün başlıkları işe göre (`js/site.js` `daYanCiz`, 2026-12-27)

Fettah'ın isteği: şubeler hem Sınıflarım'da hem menüdeki "Şubelerim"de sıralanıyordu, tekrar kalksın; menü mantıklı başlıklara ayrılsın.

- **Şube tek yerde seçilir**: Sınıflarım'ın başındaki "Şube" kutusu. Menüdeki şube listesi ve onu saklayan `da_yan_sube` kalktı (eskisi sayfa açılınca silinir).
- **Sınıflarım başlığa gömülmez**, Ana sayfa ve Panel'in altında tek dokunuştadır. Her bağlantı menüde bir kez geçer. Öğretmenin başlıkları:
  - Öğrenci takibi: Öğrenci listesi, Öğrenci talepleri, Ödev ve sınav, Sınıf defteri, Raporlar. Başlık kapalıyken bekleyen talep sayısını gösterir.
  - Ders ve müfredat: Derslerim, Ders programım, herkese açık dersler, Müfredat, Ek etkinlikler, Sıfırdan Zirveye, Ücretsiz eğitimler.
  - Şubenin işleri başlık değildir: Şube ayarları tek bağlantıdır (6.71).
  - Kodlama ve robotik (`kodGrup`): Scratch, Sıfırdan Turnuvaya, Kod Tuvali, Görev Sahası, Yağmur Ormanı. Öğrencide, yönetimde ve yerel sınıfta da vardır.
  - Oyunlar (`oyunGrup`): Oyun atölyesi, PolatCraft, Satranç, Klavye Kütüphanesi.
  - Yarışmalar, İletişim.
- **Ana sayfadaki simgeler** menünün sırasıyla gelir, ayrıca sıralanmaz. "Uygulamalar" ve "Sınıf" başlıkları kalktı; hiçbir sayfa kalkmadı, adres değişmedi.
- **Deneme**: `scripts/subelerim.js` (başlıklar, sıra, tekrar eden bağlantı).

### 6.69 Ders sayfaları yalnız girişle açılır (`js/site.js` `daDersKilidi`, `kaynak/build.py` `giris_kapisi`, 2026-12-27)

Fettah'ın isteği: adresi bilen herkes ders sayfasını girişsiz açamasın. SQL yok.

- **Kapalı sayfalar**: `(ogrenci-|tahta-|atolye-|ek-)?<ders>-<no>.html` ve `DA_DERS_ARAC`'taki ders araçları (Dijital'in sekiz aracı, `mbot-rehber.html`).
  Derleme bunları `<html data-giris="1">` ile işaretler. Yeni ders kendiliğinden kapsanır; adı bu kalıba uymayan yeni ders aracı `DA_DERS_ARAC`'a yazılır, derleme listeyi oradan okur.
- **Girişsiz açık kalanlar**: tanıtım ana sayfası, giriş sayfaları, lisanslar; oyunlar, satranç, PolatCraft, Görev Sahası, Yağmur Ormanı, Sıfırdan Turnuvaya, Kod Tuvali, klavye;
  hiçbir derse bağlı olmayan başvuru ve araçlar (kitap, blok sözlüğü, blok ve mBlock atölyesi). Ders listeleri ve `ders.html`, `ekran.html`, `etkinlik.html` zaten girişliydi.
- **Kim girer**: açık öğrenci girişi (`da_ogr_token`) ya da personel girişi olan. Hesabı onaylanmamış personele "Hesabın henüz onaylanmadı" çıkar. Hangi dersin kime açık olduğu değişmedi (6.0, 6.38).
- **Nasıl**: sayfanın başındaki kısa betik (`GIRIS_BETIK`) tarayıcıda giriş izi yoksa `giris-bekle` sınıfını koyar; içerik hiç çizilmez, çıktısı da boştur. Kutuyu `daDersKilidi` çizer.
  Giriş izi `daGirisIzi()`: süresi biten ya da geçersiz girişi supabase-js siler, kapı kapanır; internet kesilince silmez, bu yüzden derste bağlantı kopunca sayfa kapanmaz.
- **Dönüş**: `daGeriEk()` düğmelere `?geri=<sayfa>` ekler, `daGeriTemiz()` yalnız bu sitenin sayfasını kabul eder (tahtanın `#sayfa`sı korunur, `?fbclid` gibi ekler atılır). Öğretmen `giris.html`'den,
  birden çok rolü varsa rolünü seçince; öğrenci `portfolyo.html`'de PIN'ini yazınca açtığı sayfaya döner. Ders sayfasında oturum süresi dolan öğrenci de öyle.
- **Akıllı tahta**: öğretmen tahtada bir kez e-postasıyla girer, çıkış yapana kadar açık kalır. Ortak tahtada ders bitince çıkış yapılır; yoksa öğrenci panele ulaşır. Yerel sınıf programında (6.51) hesap yoktur, dersler açıktır.
- **Sınır**: kapı ekrandadır. HTML'in kaynağı, ders videoları ve resimleri siteden, hepsi herkese açık depodan girişsiz indirilebilir. `ders_oku`, `oturum_oku` ve `modul_oku` da girişsiz isteğe yanıt verir (6.38).
- **Gerçekten kapatmak** için depo gizli olmalı **ve** dosyayı vermeden önce girişi soran bir sunucu gerekir; biri tek başına yetmez. GitHub Pages girişe bakamaz: depo gizli olsa da yayınlanan site açıktır.
  Bedeli: yayın yeri değişir, yerel sınıf programının güncellemesi (açık depodan indirir) ve otomatik denemeler (gizli depoda dakika sınırı) yeniden kurulur; bugüne kadar indirilmiş kopyalar geri alınamaz.
- **Deneme**: `scripts/ders-kapisi.js` (ayrı `kapi` işi: bütün ders sayfaları girişsiz, her rolde örnekler, internetsiz, geçersiz giriş, yerel sınıf, onaysız hesap); `gercek.js` gerçek girişle dönüşü ve canlı derste öğrencinin çerçevede tahtayı gördüğünü (6.47) dener.

### 6.73 Dosya deposu: Google Drive ve kurye (79, `kurye/kurye.js`, `js/dosya.js`, 2026-12-27)

Fettah'ın isteği: panelden yüklenen her dosya Google Drive'da dursun, Supabase (1 GB depo, ayda 5 GB trafik) ve GitHub dolmasın.

```
Tarayıcı ──dosya──▶ Kurye (Cloudflare Worker, dosya.fettahpolat.dev) ──▶ Google Drive "Ders Atölyesi Dosyaları"
                      │ "bu kişi yükleyebilir / açabilir / silebilir mi?"
                      ▼
                   Supabase RPC (79), isteği yapanın kendi oturumuyla
```

- **Anahtar**: `kaynak/data.py` `dosya_kuryesi`. Boşken her şey eskisi gibi Supabase deposuna gider; doluyken (2026-12-28'den beri) yeni dosyalar Drive'a. Sorunda boşaltıp yeniden yayınlamak yeni yüklemeleri Supabase'e döndürür.
  Eskiden yüklenmiş dosya kuryede bulunmazsa Supabase'den açılır ve silinir, taşıma gerekmez.
- **Neler geçer**: öğretmen sunumları, konu kaynakları (resim, video ve yeni **Dosya** türü: Word, PowerPoint, zip, Scratch…), tanıtım sayfası
  görsel ve videoları, altbilgi logosu. Dosyayı kullanan yer `daDosya().then(d => d.yukle(sb, kova, yol, blob, {tur, ad, durum}))` çağırır;
  yeni bir yükleme yeri eklenince kovası `dosyalar.kova`, `dosya_siniri`, `dosya_yazabilir_mi`, `dosya_tur_uygun`, `dosya_bul` ve kuryedeki `ALT`'a eklenir.
- **Öğrenci dosyaları** (proje, mesaj eki, sesli mesaj) ayrı yoldan, şifreli geçer: 6.73.1. Profil resimleri veritabanında kalır (küçük, sayıca az).
- **Sınırlar**: sunum 200 MB, konu kaynağı 500 MB, tanıtım 200 MB, logo 1 MB (`dosya_siniri`; ekranda `daDosyaMB`). Drive ücretsiz 15 GB, Gmail ve
  Fotoğraflar ile ortaktır. Cloudflare ücretsiz: günde 100.000 istek, indirme trafiği ücretsiz. Program dosyaları (exe, bat, js…) yüklenmez.
- **Yükleme** 8 MB'lık parçalarla gider, bağlantı koparsa Drive'a nerede kaldığı sorulup sürdürülür. **Silinen** dosya Drive'ın çöpünde 30 gün durur.
- **Güvenlik**: kuryede Supabase gizli anahtarı yoktur; Drive izni `drive.file` olduğundan kurye yalnız kendi yüklediği dosyaları görür, Drive'daki
  öbür dosyalara erişemez. Dosya adresleri şifreli ve 6 saat sürelidir. `dosyalar` kaydı kuryenin imzasını taşır: tabloya elle uydurulan kayıt açılmaz.
  Yalnız resim, video, ses ve PDF tarayıcıda açılır, kalanı iner. Öğrenciye dosyanın yolu verilmez.
- **Girişsiz iki kapı** (`kapi.txt`): `dosya_bul` (yalnız `tanitim` ve `altbilgi` için yanıt verir) ve `dosya_kaynak_bul` (geçerli öğrenci jetonu ister).
- **Panelde**: Yazılım geliştirici > Sistem, Drive'ın doluluğunu ve bağlantının kopup kopmadığını yazar; %85'i geçince uyarır.
- **Kurulum** adımları `kurye/OKU.md`'dedir. Deneme: `scripts/kurye.js` (gerçek Workers motoru, sahte Drive, yerel veritabanı) ve `scripts/kurye-ekran.js`.
  Gerçek Drive ile 2026-12-28'de Fettah PDF yükledi, açtı, sildi.

#### 6.73.1 Öğrenci dosyaları Drive'da şifreli (80, 2026-12-28)

Fettah'ın kararı: öğrenci projesi, mesaj eki ve sesli mesaj da Drive'a gitsin ama **şifreli**. Drive'a bakan (hesap sahibi dahil) yalnız
`proje-1a2b3c4d.kilitli` gibi adsız, okunmaz dosyalar görür. **SQL 80 ve kurye canlıda (2026-12-28); taşıma kapalı, Fettah panelden başlatır.**

- **Yazma değişmedi**: öğrenci kaydedince dosya yine veritabanına yazılır; hızlıdır, içerik denetimleri aynı yerdedir ve kurye dursa da çalışır.
- **Taşıma**: kurye 15 dakikada bir (`wrangler.jsonc` `crons`) `kurye_isler`'e sorar. Bir günden eski içerik AES-GCM ile şifrelenir, Drive'a konur,
  Drive'ın verdiği md5 karşılaştırılır; `kurye_tasindi` içeriği ancak hâlâ aynıysa boşaltır (`icerik_b64 = null`). Kopya eksikse, Drive doluysa ya da
  öğrenci bu arada yeniden kaydettiyse veri veritabanında kalır, sonra yeniden denenir. Eski dosyalar da aynı yoldan taşınır.
- **Okuma**: kural değişmedi. Var olan işlevler (`ogr_proje_indir`, `ogr_mesaj_dosya`, `ogr_arkadas_ses`, öğretmendeki karşılıkları) içerik boşsa `kurye`
  alanında dosyanın yerini de verir; sayfada `daGizliRpc` bunu görünce aynı işlevi kuryeye sordurur, kurye de isteği yapanın oturumuyla
  veritabanına sorup çözer. Dosya veren yeni işlev bu kalıba uyar ve kuryedeki `GIZLI_IS` listesine eklenir.
- **Silme**: proje, mesaj ya da ses silinince, proje yeniden kaydedilince (tetikleyici `gizli_birak`) Drive'daki dosya `dosya_cop`'a düşer, sonraki turda
  çöpe uğramadan silinir. Sesli mesajın 30 günlük silinmesi de böyle geçer.
- **Aç / kapat**: Yazılım geliştirici > Sistem > Taşımayı başlat. Durdurunca yeni dosya taşınmaz, taşınmışlar açılmaya devam eder.
- **Anahtar**: şifre kuryenin deposundaki `gizli`'den türer; veritabanında ve Drive'da yoktur. **Kaybolursa taşınmış dosyalar açılmaz.** Yedeği
  `/kurulum` sayfasında, kurulum şifresiyle "Yedek anahtarı göster"; depo silinirse aynı sayfaya yedek yazılıp bağlanınca dosyalar açılır.
- **Girişsiz dört kapı** (`kapi.txt`): `kurye_isler`, `kurye_icerik`, `kurye_tasindi`, `kurye_silindi`. Hepsi kuryenin parolasını ister (`kurye_denetle`;
  veritabanında yalnız özeti durur). Parola ilk açışta tanınır, sonra panelden değiştirilemez: yönetici de kendini kurye gibi tanıtıp okuyamaz.
- **Sınır**: Cloudflare ücretsiz planında bir turun işlemci süresi kısadır; turda en çok 8 dosya ve yaklaşık 2 MB taşınır.
- **Deneme**: `scripts/kurye-gizli.js` (taşıma, izinler, yarışma durumu, bozuk kopya, silme, yedek anahtar) ve `scripts/kurye-gizli-ekran.js`.

### 6.74 Veli girişi ve izinleri (81, `veli.html`, `js/veli.js`, 2026-12-28)

Fettah'ın isteği: veli siteye kendi girsin, gizlilik izinlerini kendi versin; öğrenci dosyası ancak ondan sonra Drive'a gitsin.
**SQL ve kurye canlıda (2026-12-30); metin taslak, `[DOLDUR` yerleri dolup yayınlanmadan veli girişi açılmaz.** Yayın yokken hiçbir veli izni yoktur; bu yüzden Drive'daki dosyalar (`gizli_dosyalar`, o gün 44) kurye her turda dörder dörder veritabanına döner.

- **Giriş**: öğretmen Sınıflarım > Giriş kartları'ndan veli mektubu basar. Mektupta 10 harf ve rakamlık, öğrencinin PIN'inden ayrı bir kod yazar;
  öğrenci kendi iznini veremesin. Kodun yalnız özeti saklanır, yeni mektup eskisini geçersiz kılar. Kodu yalnız şubenin öğretmeni üretir, kimin ürettiği kaydedilir.
- **Form**: önce bilgilendirme (onay istenmez), sonra ayrı ayrı izinler: Drive, profil fotoğrafı, arkadaşa sesli mesaj. Hiçbiri önceden seçili gelmez.
  Her kayıt yeni satırdır (metin sürümü, ad, yakınlık, zaman); geçerli olan son satırdır. Veli aynı kodla istediği zaman değiştirir.
- **Etkisi**: fotoğrafa hayır denirse yüklü fotoğraf silinir, yenisi yüklenemez; sese hayır denirse yeni sesli mesaj gitmez. Yanıt vermeyen velinin çocuğu
  bu ikisini eskisi gibi kullanır. Drive'da ise açık bir "evet" şarttır (`drive_izinli`): ortak projede iki veli de izin vermelidir, izin geri alınınca
  kurye dosyayı veritabanına döndürür (`kurye_geri`) ve Drive'dakini siler.
- **Yayın kilidi**: metinde `[DOLDUR` kaldıkça `veli_metin_yayinla` çalışmaz; yayın yoksa kod üretilmez, giriş açılmaz, hiçbir dosya taşınmaz. Yayınlanan metin
  değişmez, değişiklik yeni sürüm olarak eklenir. Önizleme: Yazılım geliştirici > Sistem > Formu gör (`veli.html?taslak=1`).
- **Yurt dışına aktarım**: 6698 sayılı Kanun m. 9/6 açık rızayı yalnız arızi (süreklilik göstermeyen) aktarımda kabul eder; m. 9/7 bunu kamu kurumlarının kamu hukukuna
  tabi faaliyetlerine uygulamaz. Bu yüzden veli izni Drive için tek başına yetmez; kurumun m. 9/4'teki güvencelerden birini (örneğin standart sözleşme)
  sağlaması gerekir. Aynı soru Supabase veritabanı için de vardır. Dayanağı kurum yazar.
- **Girişsiz beş kapı** (`kapi.txt`): `veli_giris`, `veli_form`, `veli_kaydet`, `veli_cikis` (kod ya da jeton ister) ve `kurye_geri` (kuryenin parolasını ister).
- **Kanıt Drive'da** (95, canlıda 2026-12-31; Fettah'ın kararı 2026-12-31): veli kaydedince ad, IP ve tarayıcı önce veritabanına yazılır; taşıma açıksa sonraki kurye turunda (en çok 15 dk) bunlar, cevaplar, zaman ve metin sürümüyle tek bir JSON olarak şifrelenip Drive'a (`onay-xxxxxxxx.kilitli`) konur, veritabanındaki ad, IP ve tarayıcı silinir. Kayıt arada değiştiyse (özet tutmazsa) taşınmaz. Evet/hayır cevapları ve yakınlık veritabanında kalır, çünkü izinlere her işlemde bakılır. Şubenin öğretmeni kanıtı kuryeden `ogt_veli_kanit` ile açar, her açılış `islem_kaydi`'ne yazılır. Kayıt silinince dosya da silinir; 96'nın arşivine alınmışsa arşivden silinene kadar kalır. Deneme: `scripts/veli-kanit.sql`, `scripts/kurye-gizli.js`.
- **Deneme**: `scripts/veli-ekran.js`; taşımaya etkisi `scripts/kurye-gizli.js`.

### 6.75 İş takibi (82, `isler.html`, `js/isler.js`, 2026-12-28)

Fettah'ın isteği: koordinatör zümre başkanına iş versin, zümre başkanı koordinatörden talepte bulunsun, ikisi de takip edilsin; zümre başkanının ve öğretmenin
ayrı ayrı iş listesi olsun; işin tanımlandığı gün, süresi ve bitip bitmediği görünsün. SQL 2026-12-28'den beri canlıda.

- **Zincir** (`is_sira`): şef, koordinatör, kurum yöneticisi, zümre başkanı, öğretmen. İş aşağı verilir, talep yukarı gider (`is_ust_mu`). Zümre başkanı yalnız kendi
  zümresinin, kurum yöneticisi yalnız kendi kurumunun öğretmenine iş verir. Zincirde olmayan unvan yalnız kendi listesini kullanır.
- **Dört liste**: Kendi işlerim, Bana gelenler, Taleplerim, Verdiğim işler. Kendi listesi role göre ayrıdır (`liste`): ders veren zümre başkanı öğretmen rolünde
  yalnız öğretmenlik listesini görür, tek dokunuşla yönetim listesine geçer.
- **Tarih**: tanımlandığı gün, son gün (3 gün, 1 hafta, 2 hafta, 30 gün düğmeleri), kalan ya da geciken gün; kapanınca kaç günde bittiği. Verilen işte tanım günü bugündür, kendi listesinde değiştirilebilir.
- **Durum**: işi yapan "Başladım" ve "Bitti" der; talebi alan kabul eder, karşılar ya da nedenini yazarak karşılanamaz der. Veren kendisi bitti diyemez; vazgeçer ya da eksiği yazıp yeniden açar.
- **Kayıt**: her değişiklik ve not `is_hareketleri`'nde zamanıyla durur. Verilen iş ve talep silinmez; yalnız kendi listesindeki iş silinir.
- **Kim görür**: yalnız veren ve alan. Öbür koordinatör, zümre başkanı ya da tam yetkili başkasının kaydını göremez.
- **Bildirim**: zilde ve menüdeki sayıda, karşı taraftan gelen yenilik (`is_yeni_sayi`) ve son günü gelen iş (`is_gunu_sayi`).
- **Hesabı olmayan üst**: talep gönderilecek kimse yoksa sayfa söyler; iş kendi listesine "İlgili kişi" adıyla yazılır.
- **Toplantı kararlarından farkı** (6.45): orada sorumlu serbest yazıdır ve kararı yalnız zümre başkanı görür; burada iki hesap aynı kaydı görür. Karar, zümre başkanının kendi listesine bağlanabilir (6.79).
- **Deneme**: `scripts/isler.js`.

### 6.76 Site adresi: atolye.fettahpolat.dev (`CNAME`, 2026-12-28; canlıda)

Eski adres `fettahpolat.dev/ders-atolyesi/`. Adres `CNAME` (GitHub Pages özel alan adı) ve `kaynak/build.py` `SITE_KOK` (canonical) içinde durur; sayfalar göreli yol kullanır.

- **Geçiş sırası**: Supabase Auth yönlendirme listesi → kurye `SITELER` (iki adres birden) → Cloudflare DNS `CNAME atolye → fettahpolat.github.io` (gri bulut) →
  bu değişikliğin birleştirilmesi → GitHub Pages'te adresin ve HTTPS'in görülmesi → portfolyo (bağlantılar, `tasi.html`, `404.html`).
  DNS kaydı birleştirmeden hemen önce açılır; sahipsiz bekleyen kayıt başkasının deposuna bağlanabilir.
- **Tarayıcı kaydı**: `localStorage` adrese bağlıdır. `js/site.js` başındaki taşıma, ilk gelişte portfolyodaki `tasi.html`'i gizli çerçevede açar;
  `da_`, `dl:`, `dfs:` kayıtlarını (Kod Tuvali, Görev Sahası, Yağmur Ormanı, blok, turnuva, taslaklar) bir kez alır, sayfayı yeniler. İki yanda da adres denetlenir.
  Giriş, rol ve veli kaydı taşınmaz: herkes bir kez yeniden girer. Deneme: `scripts/tasima.js`.
- **Eski bağlantılar**: GitHub `fettahpolat.dev/ders-atolyesi/...` ve `github.io` yolunu yeni adrese yönlendirir; portfolyodaki `404.html` yedektir.
- **HTTPS**: Pages ayarındaki "Enforce HTTPS" açıktır. Kapalıyken yönlendirme `http`'ye gider, kurye de `http` kökenini tanımaz.
- **Kurye `SITELER`**: iki adres birden durur; eski adreste açık kalmış sekmeler kaydını göndermeyi sürdürür.
- **Geri dönüş**: `CNAME` silinir, `SITE_KOK` eski hâline alınır, DNS kaydı kaldırılır.

### 6.77 Oyun ilerlemesi hesapta (83, `js/ilerleme.js`, kurye `/ilerleme`, 2026-12-28; canlıda)

Fettah'ın kararı: ilerleme tarayıcıda değil, Google Drive'da durur. Kapsam: Kod Tuvali, Görev Sahası (serbest ve dersler), Yağmur Ormanı, Turnuva Yolu, Blok Atölyesi.

- **Yol**: oyun `daKayit.getItem/setItem` çağırır. Son değişiklikten en çok 15 sn sonra ve sayfa gizlenince `PUT /ilerleme?oyun=AD&surum=N`; açılışta `GET`. Kişi başına, oyun başına
  bir şifreli dosya (80'deki anahtar; adı `ilerleme-xxxxxxxx.kilitli`, kişiyi söylemez). Her kayıt yeni dosyadır, eskisi hemen silinir; silinemezse `dosya_cop`. Sınır 4 MB, kişi başına 60 kayıt, günde 2000 yazma.
- **Kim**: öğrenci `authorization: Ogrenci JETON`, personel kendi oturumu. Herkes yalnız kendi kaydını görür. Yazmak için ayrıca kuryenin parolası gerekir; elle çağrılamaz.
- **İki bilgisayar**: sürüm tutmazsa 409; ekran "Oradaki kalsın / Buradaki kalsın" diye sorar. Sunucudaki, sekmenin kendi son yazdığıysa sorulmaz (sayfa yenilenirken yolda kalan kayıt).
- **Tarayıcıda kalan**: gönderilmemiş son değişiklik sekme kapanana kadar `sessionStorage` `da_ilr_*`. Giriş yoksa, 83 ya da kurye yeni sürümü canlıda değilse, kuryeye ulaşılamıyorsa kayıt eskisi gibi `localStorage`'dadır.
- **Eski kayıt**: bilgisayarda dolu bir kayıt varsa girişte "senin mi" diye sorulur; evet denirse hesaba alınır ve bilgisayardan silinir.
- **Canlıya alma**: 83 → kurye (`kurye.js`) → site. Taşıma bir kez açılmış olmalı (`dosya_ayar.kurye_ozet`), canlıda açık. Sıra tersine dönerse oyunlar eskisi gibi bilgisayara yazar.
- **Açık**: öğretmen öğrencinin ilerlemesini görmez.
- **Veli izni** (94, canlıda 2026-12-31): öğrencinin ilerlemesi Drive'a yalnız velisi Drive'a evet dediyse gider (`ilerleme_yer` → `drive`); yoksa kurye `ilerleme_db_yaz` ile veritabanına (`icerik_b64`) yazar ve okurken oradan verir. Personel eskisi gibi Drive'dadır. Drive'daki eski kayıt taşınmaz; izinsiz öğrenci yeniden kaydedince yeni sürüm veritabanına yazılır, eski Drive dosyası her güncellemedeki gibi çöpe (`dosya_cop`) gider. Sıra 94 → kurye; kurye önce çıkarsa `drive` gelmez, eskisi gibi Drive'a yazar. Deneme: `scripts/ilerleme-izin.sql`, `scripts/ilerleme.js`.
- **PolatCraft** (84, canlıda): altı "Tek başına" dünyası, çantası ve görevi ayrı kayıtlardır. Sıra 84 → site; ters olursa kayıt reddedilir. Kurye değişmez. "Çık" denince beklemeden gönderilir.
  20.000 karakteri geçen kayıt kapanan sayfadan yetişmez; gönderilmemişse tarayıcı "çıkılsın mı" diye sorar. Sınıf dünyası zaten veritabanındadır.
- **Sınıf dünyasının görevi** (85, canlıda): kişinin bütün sınıf dünyaları tek kayıttır, `da_pc_grv_x` = `{ anahtar: görev }`, en çok 20 dünya. Anahtarı `pc_gir` verir, dünyaya ve kişiye özeldir;
  bilgisayarda kalmış eski `da_pc_grv_<anahtar>` bu yüzden sorulmadan sahibine geçer, hesapta görülünce silinir. Hesaba ulaşılamayan günden kalan kopya daha yeniyse (`an`) o alınır. Sıra 85 → site; kurye değişmez.
  Tarayıcıda kalan: ayar ve karakter (`da_pc_ayar`), sınıf çantasının kopyası (`da_pc_mac_<anahtar>`; aslı `pc_canta`).
- Deneme: `scripts/ilerleme.js` (kurye ve ekran birlikte).

### 6.78 Zümre takibi (86, `zumre-takibi.html`, `js/zumre-takibi.js`, 2026-12-28)

Fettah'ın isteği: eğitim danışmanının toplantıda söyledikleri zümre başkanının sayfalarına yerleşsin, eksik sayfa eklensin; yalnız zümre başkanı görsün.

- **Ne nerede**: karar ve netleşecek soru → Toplantı akışı (6.45); iş ve talep → İş takibi (6.75); kayıt, grup, sınav → İdari işler (6.30); tarih → akademik takvim;
  ücretsiz eğitim → 6.42; yarışma → 6.37. Bunların yeri olduğundan yenisi yapılmadı. Yeri olmayan beş şey bu sayfadadır.
- **Bölümler**: *Bilgi evleri* (yönetici, ders programı toplanacak / istendi / geldi, dersler doğrulandı mı, not; alan değişince kaydedilir), *Haftalık dağılım* (gün, öğretmen,
  bilgi evi, saat; programını siteye giren öğretmen `program_ekip`'ten kendiliğinden gelir, hesabı olmayanı zümre başkanı yazar; aynı kişinin çakışan saati söylenir),
  *Malzeme* (toplam, geldi mi, bilgi evi başına verilen, kalan; dağıtılan toplamı aşamaz), *Yıl sonu etkinliği* (etkinliği yazılmamış dersler sayılır), *Zümre ilkeleri*.
- **Dönem**: her kayıt eğitim yılı ve yarıyıla (`yari`) bağlıdır. 2. dönem yarıyıl tatili bitince açılır ve boş başlar; eskisi "Dönem" kutusundan görünür ve değiştirilebilir.
  "Önceki dönemden getir" yönetici, malzeme, ilke ve yapılmamış etkinliği taşır; program durumu yeniden "toplanacak" olur, haftalık dağılım taşınmaz. Yalnız boş döneme taşınır.
- **Ders haftası** = eğitim yılının haftası (6.67) eksi tam tatil haftaları. Zümrenin "13. hafta" dediği sayı budur; panelde yazan takvim haftası ara tatil kadar öndedir.
- **Zümre toplantısı** (6.45'e dördüncü muhatap): önceki kararlar, müfredat ilerlemesi, öğrenme, konuyu öğrenemeyenler (ad yazılmaz), müfredat geri bildirimi, ilkeler, işleyiş ve
  şikâyetler, eğitim istekleri, yıl sonu etkinliği. İlke ve etkinlik bu sayfadan gelir. "Toplantıdan önce tamamla" programı gelmeyen bilgi evlerini de sayar.
  Yalnız serbest nottan oluşan toplantı (sonradan işlenen tutanak) sonraki toplantının düzenine örnek olmaz.
- **Yetki**: `idari_yetkim` (kendi zümresinin başkanı, tam yetkili). Tabloya doğrudan erişim yok. Öğrenci adı ya da rehberlik kaydı tutulmaz.
- **Depo herkese açıktır**: toplantı notları ve kişi adları yalnız veritabanına yazılır, dosyaya konmaz.
- **Deneme**: `scripts/zumre-takibi.js`.

### 6.79 Toplantı kararı iş takibinde (87, `js/toplanti.js`, `js/isler.js`, 2026-12-28)

Fettah'ın isteği: kararlar alındığı toplantının tarihi altında dursun, iş takibine taşınabilsin ya da oradan seçilebilsin; kendi işlerimde kiminle halledeceğimi seçeyim.

- **Toplantı akışı**: "Toplantılar ve kararları" listesinde her toplantı bir karttır, kararları içindedir; en yeni toplantı açık gelir, kapanan kararlar altta katlıdır.
- **Ekleme**: kararın yanındaki "İş takibine ekle", toplantının "N kararı iş takibine ekle" düğmesi, karar yazarken "İş takibime de ekle" kutusu ya da İş takibi › Kendi işlerim'de
  "Karar seç ve ekle" (toplantı tarihine göre gruplu, çoklu seçim). Aynı karar bir kişinin listesine bir kez girer (`isler.karar_id`).
- **Tek durum**: iş bitince karar da biter, karar kapanınca iş de kapanır; son gün de iki yönlü yazılır (tetikler `is_karar_yansit`, `karar_is_yansit`). İş silinirse karar kalır, karar silinirse iş bağsız kalır.
- **Kiminle?**: satırdaki açılır liste `isler.ilgili`'yi yazar: siteyi kullananlar, zümre öğretmenleri, bilgi evi yöneticileri, toplantılarda sorumlu yazılanlar, daha önce yazılanlar ya da yeni bir ad.
  Liste kişiye göre süzülür. Yalnız nottur: seçilen kişiye iş ya da bildirim gitmez (onun için "Verdiğim işler").
- **Yetki**: kararı gören kişi (`idari_yetkim`) ekleyebilir; `is_kararlari` başkasına boş döner. 87 canlı değilse düğmeler çıkmaz, iki sayfa eskisi gibi çalışır.
- **Deneme**: `scripts/karar-is.js`.

### 6.80 Şube devri (88, `js/sube-is.js`, `js/plan.js`, `js/hesap.js`, 2026-12-28)

Fettah'ın isteği: öğretmenin kurumu değişince ders şubesini yeni gelen öğretmene olduğu gibi devretsin, onay zümre başkanına düşsün.

- **Öğretmen** (Şube ayarları › Şube devret, 6.71; "Kurumlarımı düzenle" penceresinde bağlantı): açık kurumdaki şubelerinden birini ya da birkaçını işaretler,
  dersin zümresindeki aktif öğretmenlerden birini seçer. Listede yalnız ad görünür, unvan yazmaz (4.3). Birinde engel varsa hiçbiri gitmez.
- **Onay**: 6.63'teki şube istekleriyle aynı yer ve aynı kişi (`sube_onaylar_mi`); öğretmen, yeni öğretmen, öğrenci ve kayıt sayısı görünür. Koşullar onay anında yeniden denetlenir (`sube_devir_engeli`).
  Devreden zaten karar verecek kişiyse beklemez. Yeni öğretmenden ayrıca onay istenmez.
- **Olduğu gibi** (`sube_devret`): `subeler` satırının yalnız öğretmeni değişir. Öğrenci, yoklama, kazanım, konu yeri, proje, ödev, sınav, mesaj, sınıf kodu, PIN ve açık öğrenci oturumu şubeye bağlı olduğu için kalır.
  Öğretmene bağlı olanlar ayrıca taşınır: programdaki saat (yeni öğretmenin o saatte dersi varsa eklenmez, ona söylenir), eski öğretmenin o kurumdaki kendi müfredatının kopyası
  (yeni öğretmenin kendi müfredatı varsa o geçerlidir), şubeye verilmiş oyunların kopyası (oyun ancak set sahibinin şubesinde açılır; sonuçlar kalır). Yeni öğretmen kuruma ve derse eklenir.
- **Taşınmayan**: öğretmenin yüklediği sunumlar ve yalnız kendine açık konu kaynakları; paylaştıkları zaten zümreye açıktır. Eski öğretmen kurumdan kendiliğinden çıkmaz, "Kurumlarımı düzenle"den çıkar.
- **Yeni öğretmen**: zilde "Sana devredilen şube", Derslerim'in başında 30 gün "Sana devredilen şubeler".
- `sube_ata` (17) sürer: yetkili öğretmeni doğrudan değiştirebilir, ama program, müfredat ve oyun taşımaz.
- **Deneme**: `scripts/sube-devir.js`. 87 ve 88 canlıda.

### 6.81 Karanlık mod (`kaynak/koyu.py`, `js/site.js` `daTemaKur`, 2026-12-28)

Fettah'ın isteği: sitede karanlık ve aydınlık yapan düğme olsun.

- **Düğme**: üst çubuğun sağında güneş/ay; tek dokunuş. Seçim o cihazda durur (`localStorage` `da_tema`), açık öbür sekmeler de döner. İlk açılış aydınlıktır, cihazın ayarına bakılmaz.
- **Hangi sayfalar**: ana sayfa, panel, sınıf, öğrenci, müfredat, yarışma ve ders sayfaları (`build.py` `KOYU_SAYFA` ve ders kodları). Sayfa `<html data-koyu>` taşır; taşımayanda düğme çıkmaz.
- **Hep aydınlık**: tahta ve öğrenci sunumları (`boardpage`), tam ekran toplantı sunumu (`daTemaSunum`), baskı ve PDF (`media="screen"`), oyunlar, düzenleyiciler, atölye ve ek etkinlik sayfaları.
- **Renkler elle ikinci kez yazılmaz**: `koyu.py` derlemede her renk kuralını okur, rengin işine (zemin, yazı, kenar) göre koyusunu hesaplar, başına `html.koyu` ekler. Yeni css kuralı kendiliğinden koyulaşır.
  Tutmayan yer `koyu_ek.css`'te düzeltilir. Canlı renkli düğme zemini ve üstündeki yazı değişmez. `HESAP_CSS` taşıyan sayfa `koyu-hesap.css`'i, öbürleri `koyu.css`'i alır.
- **Satır içi renk**: JS'te `style="color:#…"` yazılmaz, değişken kullanılır; marka renginde yazı `var(--marka-y)`, zemin `var(--marka)`.
- **Yanıp sönmez**: css, sayfa çizilmeden `<head>` betiğiyle yüklenir; aydınlıkta hiç indirilmez.
- **Deneme**: `scripts/karanlik.js` sayfalardaki her yazının zeminiyle karşıtlığını ve kalan açık kutuları ölçer. Canlıda değil.

### 6.82 Yarışma davetini veliye gönderme (89, `js/yarisma.js`, `js/tanitim-pdf.js`, `yarisma-tanitim.html`, işlev `davet-eposta`, 2026-12-29)

Fettah'ın isteği: öğrenci profilinde veli e-postası; yarışmaya davette veliye e-posta ve WhatsApp ile gidecek, öğretmenin düzenleyebileceği hazır metin;
yarışmanın ne olduğunu ve nasıl katılınacağını anlatan tanıtım PDF'i ek olarak. Kararlar (Fettah, 2026-12-29): WhatsApp öğretmenin kendi hesabından
(sohbet hazır açılır, öğretmen yalnız Gönder'e basar), e-posta siteden (Resend), PDF'i site yarışmanın bilgilerinden hazırlar, veli onayı veli sayfasında (81),
veri sorumlusu projenin sahibidir (belediye ya da kurum değil), velinin onayı verdiği zaman, IP ve tarayıcıyla kanıtlanır.
**Site ve SQL canlıda (2026-12-30, Fettah'ın onayıyla); sunucu işlevi `davet-eposta` ve Resend değil.** Veli metni yayınlanana kadar gönderim düğmeleri izin yok der.

- **Veli e-postası**: Sınıflarım öğrenci kartında ve Şubeler'de "Veli e-postası" (telefonun yanında). Biçimi veritabanında da denetlenir. Telefon gibi yalnız
  personel görür, kardeş şubelere yayılır (73'ün tetikleyicileri 89'da yenilenir). 89 canlı değilken alan çıkmaz.
- **Tanıtım**: yarışma formunda "Bu yarışma nedir?", "Nasıl katılınır?" ve "Veliye davet mesajı" (yer tutucular `{ogrenci}`, `{yarisma}`, `{takim}`, `{bilgi}`,
  `{tanitim}`, `{not}`, `{ogretmen}`). Her yarışmaya tahmin edilemeyen 12 harflik `tanitim_kod` verilir. Velinin açtığı `yarisma-tanitim.html?k=` girişsiz
  çalışır (`yarisma_tanitim`, kapı listesinde), yalnız yarışmanın bilgisini döner, tamamlanan yarışmada boştur. PDF tarayıcıda pdf-lib ile, Türkçe harfli
  DejaVu Sans ile hazırlanır (`js/pdflib/`, yalnız gerektiğinde yüklenir); öğrenci bilgisi içermez.
- **Veliye gönder** (Takımlar › Davetler, bekleyen kendi davetinde): düzenlenebilir mesaj ve e-posta konusu; düzenleme yeniden çizimde kaybolmaz.
  - WhatsApp: `ogt_davet_whatsapp` izni ve numarayı denetler (0532… → 90532…), `https://wa.me/<numara>?text=` açılır. WhatsApp bağlantısı kullanıcı adı ve ek
    almaz; PDF mesajdaki tanıtım bağlantısından açılır. Dışarıdaki öğrencide numara yoktur, kişiyi öğretmen seçer.
  - E-posta: tarayıcı PDF'i hazırlar, `davet-eposta` işlevine yollar; işlev öğretmenin oturumuyla `ogt_davet_eposta_hazirla` çağırır (izin, adres, günde 40,
    aynı veliye 10 dakikada bir), Resend ile PDF ekli gönderir, sonucu yalnız service_role'ün çağırdığı `davet_eposta_sonuc` yazar. Adres tarayıcıya dönmez;
    yanıt öğretmenin e-postasına gelir (reply_to).
  - Telefonda "PDF ile paylaş" (dosya paylaşımı olan tarayıcıda), "Tanıtım PDF'ini gör", "Yazıyı kopyala".
  - Her gönderim `davet_gonderimleri`'ne yazılır (yol, durum, zaman, gönderen); panelde "Gönderilenler".
- **İzin**: sitedeki öğrencinin velisi veli sayfasında "Yarışma davetleri" (`iletisim`) iznine evet demediyse hiçbir yol açılmaz; davet öğrencinin sayfasında kalır.
  Davet yanıtlandıysa ya da geri çekildiyse, öğrenci öğretmenin listesinden çıktıysa gönderilmez. Yalnız daveti gönderen öğretmen kullanır.
- **Onayın kanıtı**: `veli_izinleri`'ne eklenen her satıra tetikleyici PostgREST istek başlıklarından IP (`cf-connecting-ip`, `x-real-ip`, `x-forwarded-for`'un ilki)
  ve tarayıcı bilgisini yazar; tarayıcı bunları değiştiremez. Zaman 81'de zaten vardı. Şubenin öğretmeni `ogt_veli_gecmis` ile bütün kayıtları görür
  (ekranı henüz yok). Veli metninde bu kayıt ayrı bölümde anlatılır.
- **Veli metni** (81'in taslağı, yayınlanmışsa dokunulmaz): veri sorumlusu projenin sahibi, e-posta adresi, Resend, WhatsApp'ı öğretmenin kendi hesabından
  göndermesi ve yeni izin eklendi; kurum notunda yurt dışı aktarım (m. 9) ve VERBİS kontrolü.
- **Canlıya alırken**: 81 ve 89 SQL; Resend hesabı ve alan adı doğrulaması (DNS); `RESEND_API_KEY`, `DAVET_GONDEREN` gizli değerleri; `davet-eposta` işlevi
  (verify_jwt açık kalabilir). Fettah veli metnindeki `[DOLDUR` yerlerini doldurup yayınlar.
- **Deneme**: `scripts/veli-davet.sql` (izin, kanıt, kapılar, sınırlar), `scripts/veli-davet-ekran.js` (panel, WhatsApp kaydı, tanıtım sayfası, PDF). E-posta işlevi
  yerelde denenmez.

### 6.83 Bu konunun işleri: Excel, yoklama, değerlendirme, işlendi (90, `js/konu-is.js`, `js/plan.js`, `js/profil.js`, 2026-12-30)

Fettah'ın isteği: Derslerim'de ders ve konu seçilince sayfanın en altında, konu, etkinlik ve kazanımı kopyalayıp kurumun Drive'daki dijital ders takip Excel'ini
yeni sekmede açan düğme; yoklama ve öğrenci değerlendirme sayfa içinde açılsın; konu işlendi düğmesi olsun; yalnız öğretmen rolünde. Bağlantıyı her kurum için zümre başkanı profilinden ekler.
**SQL 90 ve site 2026-12-30'da Fettah'ın onayıyla canlıda.** Canlı veritabanında yetkiler ve kaydetme geri alınan bir denemeyle sınandı; hiçbir kurumun bağlantısı henüz girilmedi.

- **Nerede**: ders planının (`dersplan.html?sube=`) en altında, konu kutudan seçilir (açılışta bu haftanın konusu); konunun kendi sayfasının en altında (`#konu-is`, panelden eklenen derste `ders.html`),
  birden çok şubede şube seçilir. Ders planındaki konu bağlantıları şubeyi (`?sube=`) taşır. `daKurumRolu` ve şubenin öğretmeni değilse çizilmez; öğrenci, ziyaretçi ve yönetim rolü görmez.
- **Kopyala ve Excel'i aç**: pano iki hücredir (sekme ile ayrılmış): konu, sonra "Kazanım: … Etkinlik: …". Kurumların çizelgesinde "İşlenen konu" ve "Kazanım / Etkinlik" sütunları yan yanadır.
  Kopyalama `execCommand('copy')` ile, sekme açılmadan biter; sekmeyi `<a target="_blank">` açar, telefonda engellenmez. Tarayıcı izin vermezse yazı kutuda seçili gelir. Bağlantı yoksa düğme yalnız kopyalar ve nedenini yazar.
- **Yoklama al / Öğrencileri değerlendir**: Sınıflarım'ın `yok` ve `kaz` ekranları pencerede açılır (`sinif.html?pencere=1&sube=&sekme=&konu=`). `daGomme()` menüyü, üst çubuğu ve altbilgiyi gizler, zil ve canlı ders yüklenmez.
  Konunun yoklaması varsa o günün kaydı açılır. Kapat, Esc ve telefonun geri tuşu pencereyi kapatır; kaydedilmemiş işaret varsa sorar. Kayıttan sonra `sn-kaydedildi` olayıyla alttaki sayfa yenilenir.
- **Konuyu işlendi yap**: yoklaması olan kaydı `ders_bitti` ile işlendi yapar, şube sıradaki konuya geçer (6.3 ile aynı kural). Yoklama yoksa önce yoklama penceresi açılır.
- **Kurumun ek haftası** (26): yalnız adı kopyalanır, öbür düğmeler çıkmaz.
- **Profilim › Kurumların Excel bağlantıları**: zümre başkanı rolünde, açık her kurum için bir satır. Yalnız `https://docs.google.com/` ve `https://drive.google.com/`; aynı denetim veritabanında da vardır. Bağlantı zümreye ve kuruma
  bağlıdır (`idari_yetkim`); öğretmen yalnız kendi şubesinin kurumununkini okur. Dosyayı kimin açabildiğini Drive'daki paylaşım belirler.
- 90 canlı değilken bölüm Profilim'de çıkmaz, ders planındaki düğme yalnız kopyalar.
- **Deneme**: `scripts/takip-dosyasi.sql` (19 denetim), `scripts/konu-is-ekran.js` (masaüstü, telefon, roller, 90 yokken), `gercek.js` (gerçek girişle yoklama, değerlendirme ve işlendi kaydı).

### 6.84 İş takibinde kişi rehberi (91, `js/isler.js`, 2026-12-30)

Fettah'ın isteği: iş takibinde kişilerin e-postası ve telefonu dursun, eklenip değiştirilebilsin.
**SQL 91 ve site 2026-12-30'da Fettah'ın onayıyla canlıda.** Canlı veritabanında kaydetme, ad değişikliği ve gizlilik geri alınan bir denemeyle sınandı.

- **Yeri**: İş takibi › **Kişiler** sekmesi (ekle, değiştir, sil) ve kendi işlerimde "Kiminle?"nin hemen altı: seçilen kişinin e-postası ve telefonu dokununca açılan bağlantıdır,
  yanında "Bilgiyi değiştir" ya da "E-posta ve telefon ekle" vardır. Bilgisi yazılmamış, açık işte adı geçen kişiler Kişiler sekmesinde önerilir.
- **Bağ**: işe ad üzerinden bağlanır (`isler.ilgili`; büyük küçük harf ve boşluk farkı sayılmaz, `is_rehber_anahtar` = `js/isler.js` `kucuk`). Rehberde ad değişince kişinin kendi listesindeki işlerde de değişir; silinince işteki ad durur.
- **Kim görür**: yalnız sahibi. Tam yetkili de başkasının rehberini göremez. Site hesaplarının e-postası buraya kendiliğinden gelmez.
- **Depo herkese açıktır**: gerçek ad, adres ve numara yalnız veritabanına yazılır.
- 91 canlıda değilse sekme ve satır çıkmaz, sayfa eskisi gibi çalışır. **Deneme**: `scripts/is-rehber.js`.

### 6.85 Scratch ekrana sığar, kendiliğinden kaydeder (`js/ogrenci.js`, `js/site.js`, `scratch3/index.html`, 2026-12-30)

Fettah'ın isteği: Scratch tam ekran tuşuna basmadan yüksekliğe tam sığsın, öğrenci çalışmaya başlayınca 5 saniyede bir kendiliğinden kaydetsin, Dosya'dan bilgisayara kaydedilsin.

- **Yükseklik**: Atölye sekmesinde ve `scratch.html`'de düzenleyici üst çubuğun hemen altındadır (`.sc-ekran`): tek satır düğme, kalanı Scratch. Öğrencinin adı, sekmeler, hesap
  şeridi, açıklama ve yükleme formu altına indi. `daEkranaSigdir` (`site.js`) `[data-ekrana-sigdir]` bölümünü ekranın altına kadar uzatır; üst çubuğu ve telefondaki alt çubuğu ölçer.
  Düzenleyicinin kendi 640 piksellik alt sınırı kaldırıldı; 640'tan alçak alanda sahne küçük boyla açılır (`sahneSigdir`), alan büyüyünce eski boyuna döner.
- **Otomatik kayıt**: 5 saniyede bir bakılır; değişiklik varsa proje `ogr_proje_kaydet` ile portfolyoya gider. Değişmediyse gönderilmez, bir kayıt bitmeden öbürü başlamaz. İlk
  değişiklikte portfolyoda proje açılır; adı Scratch'in menüsündeki ad kutusudur, boşsa oturumun adı ya da "Scratch projem". Yalnız açıp bakmak proje oluşturmaz.
- **Büyük proje**: 300 KB'yi geçen 15, 1 MB'yi geçen 30 saniyede bir gider (2026-12-30'da 41 projenin ortancası 27 KB, %90'ı 111 KB'nin altında, en büyüğü 758 KB). 4 MB üstü kaydedilmez, söylenir.
- **Hangi proje**: her açık projenin sırası `SK.no`, portfolyodaki kaydı `SK.kimlik[no]`'dur. Dosya > Yeni, Bilgisayarından yükle ve "+ Yeni proje" sırayı artırır: eski proje yerinde kalır,
  yenisi ayrı kaydedilir. Yükleme formu yalnız başlığında adı yazan projenin üstüne yazar (`data-ustune`).
- **Kayıp olmasın**: sekme değişince, çıkışta ve sayfa gizlenince son değişiklik hemen gider (`sc3Yakala`, `daScratchBitir`). Bağlantı kopunca çubukta yazar, aralığı açarak yeniden dener.
  Çıkışta bellekteki kopya silinir; aynı bilgisayardaki sıradaki öğrenci öncekinin projesini görmez.
- **Boş an**: proje değişirken (Dosya > Yeni, dosyadan yükleme, Devam et) düzenleyici bir an boştur. `api.mesgul()` doğruyken kayıt alınmaz; ayrıca dekoru olmayan dosya
  gönderilmez. İlk yayında (2026-12-30) bu koruma yoktu, eski projenin üstüne boş dosya yazılabiliyordu; canlıda etkilenen kayıt olmadan düzeltildi.
- **Ortak proje**: arkadaşı bu arada kaydettiyse (DA409) otomatik kayıt durur, üstüne yazmaz; öğrenci "Benimkini ayrı proje yap" diyebilir.
- **Kim**: yalnız öğrenci. Öğretmenin öğrenci görünümü ve `scratch.html` hiçbir şey kaydetmez.
- SQL yok. `scratch3/index.html`'e yeni işlev eklenince çerçeve adresindeki `?s=` artırılır; yoksa tarayıcıdaki eski kopya yeni `ogrenci.js` ile açılır.
- **Deneme**: `scripts/scratch-ekran.js` (`BOLUM=boy|kayit|proje|ortak`).

#### 6.85.1 Konu başına en çok 5 Scratch projesi (92, 2026-12-30)

Fettah'ın kuralı: Scratch bir konudan açıldıysa öğrencinin o konuda en çok 5 projesi olur; konudan bağımsız açıldıysa istediği kadar proje yapar.

- **Konudan açmak**: ders sayfasındaki düğme (`portfolyo.html?oturum=KOD&sekme=atolye`), konu kartındaki "Atölyede Yap", konusu olan projede "Devam et". **Bağımsız**: menüdeki Scratch, sekme, "+ Yeni proje".
  Ayrım `S.scKonu`'dur (boşsa bağımsız). 6.85'e kadar menüden açılan da bu haftanın konusuna yazılıyordu; artık konusuz kaydedilir, "Ek öğrenme" ise eskisi gibidir.
- **Konu doluyken** başlanan çalışma kaybolmaz: konudan bağımsız kaydedilir, çubukta "5 projen dolu" yazar. Sayım öğrencinin kendi `.sb3` projeleridir; arkadaşının ortak projesi sayılmaz. Var olan projeye çalışmak sayıyı değiştirmez.
- **Veritabanı** (92): `ogr_proje_kaydet` altıncıyı `DA305` ile durdurur, dolu konuya taşımayı da. Scratch'te toplam 60 sınırı kalktı; Scratch dışı dosya ve bağlantılarda 60 duruyor. Hiçbir proje silinmez;
  2026-12-30'da canlıda bir konuda en çok 2 proje vardı.
- **Canlıya alma**: 92 → site. Site önce çıkarsa da çalışır (5 sınırını ekran uygular, toplam 60 sınırı kalkmamış olur).
- **Deneme**: `scripts/konu-siniri.sql`, `scripts/scratch-ekran.js` (`BOLUM=konu`).

### 6.86 Girişte bilişim soruları ve “Kim hangi yarışmaya uygun” (93, `js/tanima.js`, `js/uygunluk.js`, `uygunluk.html`, 2026-12-31)

Fettah'ın isteği: “Öğrenci sisteme her girildiğinde cevaplamadığı soruları sor, mesela çocuk bilişimden neler biliyor, yapay zekâda ne kullanıyor; buna göre yarışmalara hangi öğrenci uygun karar veririz.”
**Canlıda (2026-12-31), modül kapalı.** Veli metni (6.74) bu soruları anlatarak yayınlanmadan açılmamalıdır.

- **Sorular** (`js/tanima.js` `SORU`, 12 tane): okul sınıfı (öğretmen yazdıysa sorulmaz), kod yazdığı araçlar, kullandığı yapay zekâ araçları, ilgisini çeken yarışmalar (en çok 3), kodlama düzeyi,
  yapay zekâyla yaptıkları, çalıştığı robotlar, robotik düzeyi, 3 boyutlu tasarım, güvenlik ve şifre, takımla mı tek mi, yarışma deneyimi. Hepsi seçmelidir; **serbest yazı yoktur**, çocuk ad, telefon yazamaz.
  “Hiç” diyene düzeyi sorulmaz (`eger`). Evde bilgisayar var mı gibi aileyle ilgili soru bilerek yoktur. Yeni soru sona eklenir, kod değişmez; cevaplamamış herkese sonraki girişinde sorulur.
- **Pencere** (`js/site.js` `daTanimaSor`): her girişte bir kez, cevaplanmamışlardan sıradaki 3 soru; hangi sayfaya girdiyse orada, tahta dışında. Her cevap hemen kaydedilir. “Şimdi değil” ya da Esc ile kapanır, o girişte bir daha çıkmaz;
  sonunda “Devam et” kalanları sorar. Girişin damgası `localStorage` `da_tanima`. Canlı ders ekranı üstte kalır.
- **Profilim**: “Bilişim kartım” cevapları gösterir, değiştirir. Öğretmenin öğrenci görünümünde salt okunur.
- **Öğretmen** (`uygunluk.html`, menüde Yarışmalar altında): *Yarışmaya göre* yaşı ve sınıfı uyan öğrencileri Güçlü aday (istiyor ve düzeyi en az 2), Uygun olabilir, Önce hazırlık, Şimdilik istemiyor diye ayırır, nedenini öğrencinin kendi cevabıyla yazar;
  bu alanda cevabı olmayan ayrı durur, uygun değil sayılmaz. *Öğrenciye göre* cevapları ve öne çıkan en çok 4 yarışmayı gösterir. Yalnız bilişim ve robotik yarışmaları (`ugDallar`; katalogda `bil` işareti varsa o, yoksa alana ve ada bakar); yalnız okulların girebildiği (`kk: "okul"`) çıkmaz. Sayfa hiçbir şey kaydetmez ve karar vermez; takım ve davet takvimdedir.
  Okul sınıfı yazılmamış öğrencide kendi yazdığı sınıf kullanılır ve “kendi yazdı” diye belirtilir; `ogrenciler.okul_sinifi` değişmez.
- **İzin** (93): öğrenci yalnız kendi cevabını okur, yazar, siler. Personelde şubenin öğretmeni, zümresini ya da kurumunu gören yönetici (`subeyi_gorur_mu`); yalnız şube kurma yetkisi olan cevabı görmez. Tabloya doğrudan erişim yoktur.
  Aynı sınıfın birden çok dersinde (73) bir kez sorulur, en yeni cevap geçerlidir. Öğrenci silinince cevapları da silinir.
- **Kişisel veri**: çocuğun beyanı yeni bir veri ve yeni bir amaçtır. 93, yayınlanmamış veli metnine “hangi bilgiler” ve “ne için” satırlarını ekler; yayınlanmış metne dokunmaz (o durumda yeni sürüm gerekir).
- **Canlıya alma**: 93 → site → veli metni yayını → Modüller'den “Girişte bilişim soruları” açılır. Site önce çıkarsa bozulmaz: pencere ve kart çıkmaz, sayfa güncellemeyi bekler.
- **Deneme**: `scripts/tanima.sql` (izin, sınır, kardeş şube), `scripts/tanima-ekran.js` (pencere, Profilim, öğretmen sayfası, telefon, modül kapalı, SQL yok).

### 6.87 Saklama süresi (96, `js/hesap.js` `saklamaYaz`, 2026-12-31)

Fettah'ın kararı (veli metni, 4B): öğrenci kurstan ayrıldıktan 1 yıl sonra bilgileri, veli izin kayıtları 3 yıl sonra silinir. **Canlıda (2026-12-31); modül kapalı, kendiliğinden silmez.** 15 pasif öğrencinin ayrılma tarihi o gün yazıldı, en erken 2027-12-31'de listeye girerler.

- **Ayrılma günü** (`ogrenciler.ayrilma`): öğrenci pasife alınınca tetikleyici yazar, geri alınınca boşaltır; elle değiştirilemez. 95'ten önce pasif olanlar için kurulum günü sayılır (gerçek günleri bilinmiyor).
- **Liste** (`saklama_listesi`, geliştirici): pasif ve ayrılalı 1 yılı geçen öğrenciler (şube, kod, gün); yerine yenisi gelmiş, 3 yıldan eski izin kayıtları; 3 yılı dolan arşiv. Panel: Yazılım geliştirici > Sistem, "Saklama süresi" satırı.
- **Silme** (`saklama_sil`): yalnız modül `saklama_silme` açıkken, geliştiricinin onayıyla. Öğrencinin izin kayıtları önce `veli_izin_arsivi`'ne alınır (silinme günüyle), sonra öğrenci silinir (bağlı her şey gider; başkasına yazdığı mesajlar `on delete set null` ile kalır). Geçerli (son) izin hiç silinmez. Arşiv 3 yıl sonra silinir.
- **Açık**: zamanlanmış iş yok; Fettah isterse aylık bir çalıştırma eklenir. Deneme: `scripts/saklama.sql`.

### 6.88 İşlem ve Algoritma: zengin tahta sunumu, anında kontrol, boş baskı, portfolyoda kâğıtlar (97, `js/sunum-ders.js`, `js/kagit-portfolyo.js`, 2026-12-31)

Fettah'ın isteği (Oturum 13): tahta Tasarım Odaklı Düşünme'deki gibi görünsün ve çalışsın, kâğıt cevabı anında kontrol etsin, öğretmen kâğıdı basabilsin, öğrencinin çizdiği ve yerleştirdiği her şey portfolyosu olsun. **Canlıda (2026-12-31).**

- **Tahta.** İşlem ve Algoritma panelden eklenen bir ders: sayfası `ders.html`, metni veritabanında. `kaynak/etkinlik/algoritma_tahta.py` içinde oturum numarasıyla sunum yazılırsa (`S = {13: [...]}`) derleme onu `build.py` `slide_html` ile çizer, `js/etkinlik/algoritma-tahta.json`'a koyar; `ders.html?k=…&tahta=1` düz yazı yerine bunu açar. Süre, kura, kalem, tam ekran, yazdır ve canlı ders öbür tahtalarla aynı koddan gelir (`initBoard`, `initTools`). Sunumu olmayan oturum eskisi gibi açılır.
- **Yeni sayfa türleri:** `adim` (basınca açılan basamaklar), `dene` (denemeler, `ne` alanıyla: `robot` döngüyle yürür (13), `dans` iki döngülü dans (14), `izgara` iç içe döngüyle boyar, “en sola dön” silinince robot dışarı çıkar (15), `oyun` zarlı örnek oyun, akışın çalışan kutusu yanar (16)), `soru` (cevabı gizli). Oklar `▲▼◀▶` yazılır; `okla()` hepsini aynı çizimle basar, çünkü tablet ◀ ▶'yi emoji yapar..
- **Öğrenci sayfası.** “Konuyu öğren” kutusu aynı sunumu evde açar (öğretmen araçları görünmez).
- **Anında kontrol** (`js/etkinlik.js` `anlikBak`; kâğıt tanımında `an`). Bölüm dolunca ✓ ya da ✗ ve ipucu çıkar, alttaki şerit kaç yerin doğru olduğunu söyler; şerit ekranda kalır. İpucu doğru cevabı söylemez. `an` = {anahtar: [yanlışta ipucu, doğruda açıklama]}; anahtar `y0` yapıştırma yeri, `t4` yazı, `p` boya, `k1` kart. Yazı kutusuna yazılırken ✗ çıkmaz, kutudan çıkınca bakılır. Açık olan kâğıtlar: 13-1, 14-1, 14-2, 15-1, 15-2, 16-1, 16-2. Seçimi serbest kâğıtta (14-1) kartın türü ve seçilen döngüye göre toplam (`oz: dans`), 15-1'de dokuz karenin boyanması (`oz: robi`), 16-2'de tangram parçalarının gövdeye göre yeri (`oz: kedi`, kedi büyük ya da küçük olabilir) denetlenir. Yalnız ipucu değişince kitapçık gerekmez: `python3 uret.py ek`.
- **Yazdırma.** Öğretmenin konu sayfasında her kâğıdın yanında “Boş kâğıdı yazdır” (`etkinlik.html?…&yazdir=1`): öğrenci işi ve ✓ ✗ olmadan, tek sayfa. Öğrencinin doldurduğu kâğıt da yazdırılır.
- **Kayıt ve portfolyo.** Kayıt yeri değişmedi: `etkinlik_kagitlari` (54), her değişiklikten 3,5 saniye sonra. 97 yalnız okutur. Öğrenci Portfolyo Galerim'de “Çalışma kâğıtlarım” altında küçük resmini, tarihini, kaç doğrusu olduğunu ve öğretmen notunu görür; öğretmen öğrencinin portfolyosunda aynısını görür (`ogrenciyi_gorur_mu`). Kâğıdı hiç açmayan öğrencide bölüm görünmez; 97 yoksa da görünmez, sayfa bozulmaz.
- **Veli metni.** Yayında olmayan metnin (1. sürüm) “Hangi bilgiler tutulur?” bölümünde çalışma kâğıdına çizilen, yazılan ve yerleştirilenler geçmiyor; yayından önce eklenmeli.
- **Sınır.** Robot denemesi canlı derste öğrencinin ekranına yansımaz, yalnız sayfa yansır. Video yok.
- **Deneme:** `scripts/kagit-portfolyo.sql` (yetki, başka öğrencinin kâğıdı, boş durum), `scripts/oturum13-ekran.js` (tahta, telefon, kâğıt, baskı, portfolyo), `scripts/oturum14-16-ekran.js` (üç tahta, denemeler, altı kâğıt); hepsi her PR'da çalışır.
- **Yarıyıla kadar (2026-12-31, Fettah'ın isteği):** 4A'nın kalan dersleri 7, 14 ve 21 Ocak: Oturum 14, 15, 16. Her birine 13 sayfalık sunum yazıldı. **Canlıda (2026-12-31, Fettah'ın onayıyla).** SQL yok. 17 ve sonrası eski düz sunumla açılır.
- **Kitapçıktaki baskı hataları** (`kaynak/etkinlik/duzelt.py`, `uret.py` çağırır): 14-1, 15-1, 16-1'de basılı “2026” “20__” oldu, yılı `yil` alanı doldurur; “OOMUZ SALLA”, “ETRAFINDADÖN” (14-1), “1 meşhur 4” (15-2) ve `**` işaretleri (15-1) düzeltildi. Basılı 2026, 17 ve sonrasındaki kâğıtlarda duruyor.

### 6.89 Tamamlama belgeleri (101, 102, `js/sertifika.js`, `js/sinif.js` `bolumSert`, `js/ogrenci.js` `sekmeSertifika`, 2026-12-27)

Fettah'ın görevi: her ders ve her konu için öğrenciye sertifika, yoklamada derse gelenlere toplu, yazdırılabilir; öğrenci de öğretmenin seçtiği temayla görür.
Sonra (2027-01-02) istedi: belgede Ders Atölyesi logosu olmasın, Çocuk Üniversitesi logosu ve adı yazsın, başlıkta ders adı olsun, 4 oturumluk tamamlama belgesi olsun, "sertifika" adı geçmesin.

- **Söz kuralı**: belgede, ekranda, düğmede, ipucunda ve hata yazısında "sertifika" geçmez; "belge" denir. Dosya, tablo, işlev ve `sekme=sertifika` adları kodun içinde kaldı. `sertifika-ekran.js` iki ekranda da bu sözü arar.
- **4 oturumluk belge** (hazır gelen tür): şubede yoklaması alınmış oturumlar ilk işlendiği güne göre dörder dörder ayrılır (`dortlu`; yoklama 12. oturumda başladıysa ilk dörtlü 12, 13, 14, 15).
  Dördü de işlenince öğrencinin en az üçüne (öğretmen 2, 3 ya da 4 seçer; `dort_en_az`) var ya da geç olması yeter. Üstünde dört konu ve dördüncü oturumun günü yazar. Dolmamış dörtlüde belge çıkmaz, tema yine seçilir. Aynı kural
  `sertifikalar` işlevinde de var; biri değişirse öbürü de değişir. Geçmiş bir oturumun yoklaması sonradan eklenirse dörtlüler kayar.

- **Yeri**: Sınıflarım › Öğrenciler › Belgeler (`sinif.html?sube=ID&sekme=sert`; izin `yoklama_al` ya da `sinif_yonet`). Yoklaması kayıtlı konunun
  altında da "Belgeleri hazırla" düğmesi çıkar (`sertDugme`).
- **Konu belgesi**: seçilen oturumun bu şubedeki yoklamasında **var** ya da **geç** olan öğrenci alır; yok ve izinli almaz, elle de seçilemez (önce yoklama
  düzeltilir). Aynı oturum iki kez işlendiyse birine gelmek yeter. Üstündeki tarih öğrencinin geldiği dersin tarihidir. Yoklaması olmayan konuda uyarı çıkar.
- **Ders belgesi**: şubenin bütün yoklamalarına göre katılım oranı seçilen sınırı (hazır %70) geçen öğrenci alır; tarih bugündür. Her konunun yoklaması
  yoksa "ders henüz bitmemiş" uyarısı çıkar, yazdırmayı engellemez.
- **Çizim**: tek SVG (`daSertifika.svg`), önizleme ile baskı aynıdır. Üstte kurumun adı, iri başlıkta ders adı, altında belgenin türü, öğrencinin adı soyadı, konu, güzel söz, tarih, öğretmenin adı ve imza çizgisi
  yer alır. Ders Atölyesi logosu ve belediye adı yoktur; kurum adı yalnız belgede yazar (6.23'teki kural sitenin altı içindir). Uzun ad küçülür, uzun konu satırlara bölünür.
- **Temalar** (Fettah'ın isteği: "Birden çok tema olacak şekilde öğretmen temayı seçecek"): Renkli (hazır), Kutlama, Uzay, Doğa, Robot, Klasik, Lacivert, Sade. Öğretmen küçük resimlerden
  seçer. Yeni tema `TASARIM`'a bir işlev olarak eklenir; ortalı yazı düzeni `ortali`'dedir, süsü `sus` bir kez çizip saklar. Anahtar küçük harf ve Türkçe harfsiz olur (101'deki denetim).
- **Şubenin ayarı** (101, `sube_sertifika`): tema, söz, öğrencide görünme, ders belgesinin günü ve katılım sınırı, 4 oturumluk belgenin görünmesi ve en az sayısı (102). `sertifika_ayar` şubeyi gören, `sertifika_ayar_kaydet` yalnız şubenin öğretmeni.
  Değişiklik yarım saniye sonra kendiliğinden kaydedilir. **İlk tema seçiminde 4 oturumluk belge öğrencide açılır**, konu ve ders belgesi ayrı kutularla açılır; hiç seçilmemiş şubede öğrenci bir şey görmez.
- **Öğrencide** (`js/ogrenci.js` `sekmeSertifika`, `portfolyo.html?sekme=sertifika`): "Belgelerim" sekmesi yalnız belgesi olana çıkar; öğretmenin teması ve sözüyle çizilir, büyür, yazdırılır.
  `ogr_sertifikalarim` yalnız kendi verisini döner; hak yoklamadan hesaplanır, saklanmaz. Ders belgesini öğretmen ayrıca açar. Öğretmenin öğrenci görünümünde `ogt_ogrenci_sertifikalar`.
  101 canlıda değilken sekme ve öğretmendeki kutu çıkmaz, tema yalnız o tarayıcıda kalır.
- **Çocuk Üniversitesi logosu ve adı** (Fettah'ın isteği): dersin türü `cocuk_universitesi` ise belgede `assets/cocuk-universitesi.png` ve "Çocuk Üniversitesi" yazısı durur (`sertCu`); iki kurumda da okutulan derste şubenin
  kurumuna bakılır. Bilgi Evi derslerinde logo yok, şubenin kurum adı yazar (`kurumYaz`). Baskı, logo inmeden başlamaz.
- **Ad soyad**: kayıtta hep büyük (ya da hep küçük) harfle yazılmış ad belgede baş harfleri büyük yazılır (`adYaz`, Türkçe i/ı); kayıt değişmez. Adı ya da soyadı eksik öğrenci uyarıda adıyla çıkar.
- **Güzel söz** (Fettah'ın isteği): 8 hazır söz kod sırasına göre dağılır (öğretmende ve öğrencide aynı söz); öğretmen herkese aynısını seçebilir, kendisi yazabilir (en çok 120 harf) ya da kaldırabilir.
- **Baskı**: `kartYazdir` ile aynı yol: `#sert-baski` gövdenin sonuna konur, `body.sert-bas` kalanını gizler. Sayfada 1 (A4 yatay) ya da 2 (A4 dikey, ortadan kesilir).
- **Canlıya alma (2027-01-02)**: beş işlevin gövdesi yereldekiyle aynı (md5), anon yalnız `ogr_sertifikalarim`'ı çağırabilir, tablo kapalı, öbür tabloların satır sayısı değişmedi; geri alınan denemede öğretmen tema seçti, öğrencisi aynı temayı ve geldiği konuları gördü, başka öğretmen seçemedi.
- **102'yi canlıya alma (2027-01-02)**: işlev gövdeleri yereldekiyle aynı (md5), izinler ve satır sayıları değişmedi; geri alınan denemede 6 oturum işlenmiş şubede belge alan öğrenci sayısı yoklamadan elle sayılanla aynı çıktı, başka öğretmen kaydedemedi.
- **Deneme**: `scripts/sertifika.sql` (izinler, hak, tema değişince öğrenci), `scripts/sertifika-ekran.js` (öğretmen seçer, öğrenci görür; hak, uyarılar, gerçek baskının sayfa sayısı, masaüstü ve telefon; her PR'da `deneme` işinde).


### 6.90 Veritabanı isteklerinin sırası (`js/site.js` `daAg`, 2027-01-02)

**Olay (2027-01-02, 14.05-14.13)**: sınıf aynı anda girerken 50 saniyede 70'ten çok giriş denemesi geldi. Her giriş portfolyoda 15 kadar istek daha açar, her sayfa da 20-30 saniyede bir sayaç sorardı. Ücretsiz sunucu yetişemedi: 171 istek süre aşımına düştü, kuyruktakiler 2,5 dakikaya kadar bekledi, site açılmadı. Kendiliğinden düzeldi. Sunucunun o anki işlemci ölçüsü görülemedi; neden isteklerin kaydından çıkarıldı.

- **Sıra**: `daSupa`'nın istemcisi `daAg` ile çalışır. Sekme başına en çok 3 veritabanı isteği birlikte gider. Giriş (`DA_AG.HIZLI`), canlı ders, satranç ve blok oyunu (`DA_AG.AYRI`) beklemez. 15 saniyede dönmeyen istek sırayı tutmaz.
- **Sayaçlar** (`DA_AG.ARKA`: okunmamış mesaj, çevrimiçi, bekleyen iş sayıları) en son gider, aynısı yoldayken yenisi gönderilmez, sunucu hata verince 1-2 dakika susar. Yeni sayaç işlevi `_sayi` ya da `okunmamis` ile biterse kendiliğinden kurala girer.
- **Aralık**: zil ve menü sayıları 30 saniye yerine, portfolyoda yazışma açık değilken 20 yerine yaklaşık dakikada bir (6.92 `daSaat`). Yazışma açıkken 20 saniye aynıdır. Rozet bu yüzden en çok bir buçuk dakika geç görünür.
- **Deneme**: `scripts/ag-sira.js`. **Denenmedi**: gerçek sınıfın aynı anda girişi.

### 6.91 Sık çağrılan işlevlerin maliyeti (107, 2027-01-02)

Fettah'ın isteği: 1000 kişi aynı anda girsin, 1000 kişi sitedeyken yavaşlamasın. İlk adım veritabanında iş başına harcanan süre.

- **Neden pahalıydı**: `language sql` ve `security definer` işlev sorgunun içine açılmaz, planı da saklanmaz; her çağrıda yeniden planlanır. Bir öğrencinin açılışında `ogr_token_bul` 19, `cevrimici_mi` 82, `grup_uyesi_mi` 22 kez çağrılıyordu. Satır izinlerinde de böyle: 1500 öğrencili kopyada öğretmenin öğrenci listesi `yetkim`'i 5000 kez çağırır.
- **Kural**: her istekte ya da satır izninde çağrılan yeni işlev `plpgsql` yazılır. Tabloya gitmeyen ifade `return ifade;` olur, `return (select …)` değil. Gövdenin başındaki `#variable_conflict use_column`, ad çakışınca `sql` dilindeki gibi sütunu seçer.
- **Liste işlevinde** kişi başına alt sorgu yerine veriyi bir kez oku, sonra birleştir (`ogr_arkadaslar`, `ogt_mesaj_ozet`). Dıştaki `jsonb_agg(x order by x->>…)` içteki `x`'i her kullanımda baştan hesaplamasın diye iç sorgu `offset 0` ile biter.
- **Ölçü** (yerel kopya, 60 şube, 1500 uydurma öğrenci, bağlantı sıcakken, ms): giriş 2,2 → 1,4; `ogr_nabiz` 1,07 → 0,38; `ogr_canli` 0,51 → 0,15; `ogr_arkadas_okunmamis` 1,39 → 0,20; `ogr_arkadaslar` 2,92 → 0,72; `ogr_gruplarim` 2,65 → 0,99; `ogr_sertifikalarim` 1,97 → 0,21; öğretmen sayaçlarının çoğu 2-4 kat; öğretmenin bir şubesinin öğrencileri 2,2 → 0,7.
- **Eşitlik**: 15 öğrenci işlevi 120 öğrenciyle, 17 personel işlevi ve 13 izin denetimi 18 hesap ve 61 şubeyle eski ve yeni hâlde çalıştırıldı; fark yalnız aynı saniyede yazılmış kayıtların sırasındadır. Canlıdaki gövdeler depodakiyle aynı (md5).
- **Deneme**: `scripts/hizli-islev.sql` (her PR'da). Canlıda 2027-01-02 15.40'ta uygulandı: gövdeler depodakiyle aynı (md5), yetkiler değişmedi, geri alınan denemede öğrenci girişi, 18 öğrenci ve 12 öğretmen sorusu cevap verdi. **Denenmedi**: gerçek sınıfın aynı anda girişi.

### 6.92 Toplu istek ve tek tıklama (108, `js/site.js` `daAg`, `js/ogrenci.js`, 2027-01-02)

Fettah'ın isteği: 1000 kişi aynı anda girsin; "sınıf listesi butonuna tıklandığında ilk tıklama dışındaki istekleri yoksay", aynısı Giriş düğmesinde.

- **İlk tıklama**: `bekleYaz('kod'|'pin')` cevap gelene kadar iki düğmeyi ve ad listesini kapatır, ne beklendiğini düğmeye yazar. Sunucu meşgulse (`yogunMu`: 5xx, 57014, bağlantı yok) `sabirli` kendisi yeniden dener (6.93), araları rastgele açılır, düğmede "sıradasın" yazar; öğrenci yeniden basmaz. Personel giriş sayfasındaki dört form da aynı kurala uyar (`js/hesap.js` `tekTik`).
- **Bütün sitede**: adı, içeriği ve oturumu aynı olan istek yoldayken yenisi gitmez, soranların hepsi aynı cevabı alır (`DA_AG.ayni`). Araya başka bir iş girdiyse yeniden sorulur: kayıttan sonra eski liste gelmesin. Tablo okuması, 2000 harften uzun istek ve `DA_AG.AYRI` (canlı ders, satranç, blok oyunu) paylaşılmaz.
- **Toplu istek**: 25 ms içinde sorulan okumalar (`DA_AG.OGR`, `DA_AG.OGT`) tek istekte `ogr_toplu` / `ogt_toplu` ile gider. Biri hata verirse yalnız o hata alır. 108 canlıda değilse 404 gelir ve 10 dakika eski yolla sorulur. Toplu istek süreye sığmazsa asıl işler tek tek yeniden sorulur, sayaçlar sorulmaz. **Yeni okuma işlevi** eklerken üç yere yaz: 108'deki `case`, `DA_AG.OGR`/`OGT`, `scripts/ag-sira.js`'deki sayı. Yalnız `p_token` alan (personelde hiçbir şey almayan) ve yazmayan işlev eklenir; `ogr_zil` ile `ders_zilim` eklenmez, sunucu saatini ölçerler.
- **Tek saat**: sayaçlar `daSaat(işlev)` ile 60-75 saniyede bir hep birlikte yenilenir, böylece bir istekte giderler. Yeni sayaç kendi `setInterval`'ini kurmaz. Arkadaş ve grup listesinin tamamı 5 dakikada bir, arada yalnız okunmamış sayısı. Canlı ders yoklaması ve sesli arama bakışı rastgele aralıklıdır.
- **Kurum listesi**: okunamayınca boş sayılıyordu; kurum kutusu çıkmıyor, sunucu da doğru sınıf kodunu "Önce kurumunu seç" diye reddediyordu (olay günü 7 dakikada 46 kez). Artık tarayıcıda 10 dakika saklanır (`da_kurumlar`), okunamazsa eskisi kullanılır, o da yoksa hata ve "Yeniden dene" çıkar.
- **Oturum**: portfolyo açılırken sunucu meşgulse oturum siliniyordu; sınıf yeniden giriş yapıyor, kuyruk uzuyordu. Artık yalnız sunucu "oturum bitti" derse silinir (`oturumAc`).
- **Ölçü** (yerel kopya, 1000 uydurma öğrenci 10 saniyede girer, 30 öğretmen, herkes 2 dakikada bir sayfa değiştirir): istek sayısı yarıya iner (110 / 193 istek/sn), 2 çekirdekte sayfa en geç 0,8 sn'de hazır (107 ile eski istemci 3,7), 1 çekirdekte 10,7 sn; hata yok. Giriş 1 dakikaya yayılınca 0,4 çekirdek de yetiyor (en geç 0,9 sn, hata yok); 0,2 çekirdek yetmiyor; 0,1 çekirdek 300 kişiyi hatasız alıyor. Canlı ücretsiz sunucu, olay günü 0,1 çekirdek gibi davrandı (tahmin).
- **Deneme**: `scripts/ag-sira.js`, `scripts/toplu-istek.sql`, `scripts/ilk-tik-ekran.js` (her PR'da). Canlıda geri alınan denemede 16 öğrenci ve 15 öğretmen sorusu tek istekte cevap verdi. **Denenmedi**: gerçek sınıf, 1000 açık yayın bağlantısı (Realtime).

### 6.93 Site sunucunun gücüne uyar (109, `js/site.js`, 2027-01-02)

Fettah'ın isteği: "sistemi 1000 kişi olarak kodla ve ücretsizde kal; ileride paket yükseltirsem kodda bir değişiklik yapmayayım."

- **Sunucunun hâli** (`DA_YUK.k`, 1 rahat, 8 çok yoğun): her cevabın süresinden ölçülür (700 ms üstü yavaş sayılır), hata gelince hemen büyür, cevaplar hızlanınca kendiliğinden küçülür. Kodda sunucuya ya da pakete göre ayar yoktur: paket yükselince aynı kod sık sormaya döner.
- **Düzenli soru kuralı**: sunucuya belli aralıkla soran her şey `daYokla(işlev, ms, en)` ya da `daAra(ms, en)` kullanır; kendi `setInterval`'ini kurmaz. `ms` rahatken, `en` yoğunken aşılmayacak aralıktır. Sınırların nedeni: çevrimiçi sayacı 2,5 dakikayı geçmez (3 dakikada çevrimdışı sayılır), ders sürerken canlı yoklama 26 saniyeyi geçmez (30 saniyede "ayrıldı" sayılır). Blok oyununun soruları `daAg` içinde yavaşlar, oyunun dosyaları değişmedi.
- **Hata yerine sıra** (`daAgYine`): sunucu dolu cevabında (PGRST000-003, 53xxx, 40001, 55P03) iş hiç başlamamıştır, kayıt da güvenle en çok 7 kez, araları açılarak yeniden gönderilir. Bağlantı koptuğunda ve başka 5xx'te yalnız okuma yeniden sorulur, kayıt iki kez yazılmasın. Ağır sorgu (57014) en çok iki kez. Sayaçlar yeniden denenmez. Beklenirken sayfanın altında "Site şu an kalabalık, sırada bekleniyor" yazar (`daKalabalik`; tahtada çıkmaz).
- **Girişte sabır**: `sabirli` 4 yerine 12 kez, yaklaşık 4 dakika dener. İstek hemen kopuyorsa (internet yok) 4 denemeden sonra söylenir.
- **Sesli arama**: her öğrenci 8-12 saniyede bir "arayan var mı" diye soruyordu, 1000 kişide saniyede 100 istek. Artık `ogr_canli` cevabındaki `arama` ve sınıf kanalındaki `a` haberi (içeriği boş) bildirir, sayfa o zaman bakar. Canlı ders modülü kapalıysa eskisi gibi sorulur.
- **Yayın sınırı**: ücretsiz pakette aynı anda 200 yayın bağlantısı vardır. Kanal 3 kez açılamazsa bırakılır, 5-10 dakika (ders sürerken 1-2) sonra yeniden denenir; arada yoklama yürür (ders sürerken 4 saniye, boşken 15 saniye × k). Kanal açıkken boş yoklama 40 saniyedir. 200'den çok kişide bazı öğrencilere ders ve slayt birkaç saniye geç gelir.
- **Ölçü** (yerel kopya, sitenin gerçek istek koduyla 1000 uydurma öğrenci ve 30 öğretmen, herkes 2 dakikada bir sayfa değiştirir; 180 kişide kanal açık sayıldı). Hiçbirinde kullanıcıya hata çıkmadı, herkes girdi:

| İşlemci | Giriş | Sayfa hazır: ortanca / en geç |
| --- | --- | --- |
| 1 çekirdek | 1000 kişi, 10 sn'de | 2 sn / 9 sn |
| 0,4 çekirdek | 1000 kişi, 10 sn'de | 20 sn / 33 sn |
| 0,1 çekirdek | 250 kişi, 20 sn'de | 14 sn / 33 sn |
| 0,1 çekirdek | 1000 kişi, 1 dakikada | 87 sn / 185 sn |

  Herkes girdikten sonra 0,1 çekirdekte cevaplar yeniden 0,1 saniyenin altındadır. Canlı ücretsiz sunucunun 0,1 çekirdek gibi davrandığı olay gününden tahmindir. Bir yıllık veriyle (240 bin arkadaş mesajı, 60 bin arama) soru başına süre en çok 1,5 kat arttı.
- **Deneme**: `scripts/ag-sira.js`, `scripts/arama-haberi.sql`, `scripts/kalabalik-ekran.js` (her PR'da). Canlıda geri alınan denemede arama yokken, çalarken ve arayanda beklenen cevap geldi; gövde depodakiyle aynı (md5), izin ve satır sayıları değişmedi. **Denenmedi**: gerçek sınıf, 1000 açık yayın bağlantısı, satranç ve blok oyunu kalabalığı.

### 6.94 Ders tek sunumdan yürür: araçlar sunumun içinde, sonda "Sıra sende", ana sayfada arama (`js/site.js`, `js/ara.js`, `kaynak/build.py`, 2027-01-02)

Bir öğretmenin istekleri (Fettah iletti): ders anlatırken sunumdan çıkıp başka sayfa aramak gerekmesin.

- **Sunuma eklenen sayfalar** (`tahta_slaytlari`): Dijital Dünya, Tasarım ve öbür derslerde konuda varsa *Tartışma soruları* (kura düğmesiyle) ve *Ek etkinlik*, Tasarım Günlüğü'nden önce; en sonda *Sıra sende* (`son`): adım adım öğrenci sayfası, "Konuyu anladın mı?", Kahoot. `data.py`'deki `slides` değişmez, sayfalar derlemede eklenir. Oturum sayfasındaki bölümler yerinde durur. İşlem ve Algoritma'nın ayrı sunumunda (6.88) bu sayfalar yoktur, yalnız ✕ vardır.
- **Araç düğmesi** (`arac_slaytlari`): konunun aracı (Hikâye Makinesi, Yapay Zekâ Avı...) onu kullanan görev sayfasında düğmedir. Sitedeki sayfa sunumun üstünde pencerede açılır (`daTahtaPen`, `data-pen`), dış site (Tinkercad, code.org) yeni sekmede: dış siteler çerçevede açılmaz, çoğu hesap ister. `data-kalsin` olan pencere ✕ ya da Esc ile kapanınca yok edilmez, gizlenir: yarım kalan hikâye durur. Pencere açıkken ok tuşları sayfa çevirmez.
- **Kahoot** yalnız öğretmene görünür: adres öğretmenin Kahoot hesabını ister. Canlı derste öğrencinin çerçevesinde yeri boş durur, yerleşim aynı kalır. Canlı derste öğrenci pencereleri görmez, yalnız slaytı görür.
- **Kapatma**: son sayfada ileri oku ✕ olur ("Sunumu kapat"), geldiği sayfaya, yoksa oturum sayfasına döner. Hızlı ikinci basışla kapanmasın diye ilk 0,8 saniye tıklama sayılmaz; klavye ve sunum kumandası kapatmaz.
- **Öğrenci köşesi** (`yalniz-ogr`): Dijital Dünya ve Tasarım'da öğretmenin oturum sayfasında görünmez, öğrencide durur: öğrenci adım sayfasına oradan girer. Robotik derslerinde öğretmende de durur: örnek dosyalar oradadır.
- **Ana sayfa düğmesi** (`a.pnc-ev`, `daPencere`): üst çubukta her sayfada durur; 640 px altında alt çubukta zaten vardır.
- **Arama** (`js/ara.js`, yalnız öğretmen ve yönetici): `index.html`in başında. Menüdeki sayfaları ve konuların başlık, tanım, terim, görev ve tartışma metnini arar; konu listesi öğretmenin kurumunun dersleriyle sınırlıdır. Büyük küçük harf, şapka ve Türkçe harf farkı gözetmez, bütün kelimeler geçmelidir, başlıkta geçen öne gelir. `arama.json` ilk yazışta iner. Öğrenci adı, not ve mesaj aranmaz; öğretmen notları dosyaya girmez.
- **Deneme**: `scripts/hoca-talepleri-ekran.js` (her PR'da), `scripts/ara.js`. **Denenmedi**: gerçek akıllı tahta, gerçek sınıf, gerçek Kahoot oturumu.

## 7. Test yöntemi

Hazır düzenek: `.claude/skills/ders-atolyesi/scripts/` (`kur.sh` bütün SQL'leri yerelde kurar, `tarayici.js` siteyi onunla açar). Deneme tarayıcısı canlı veritabanına da canlı anlık yayına da bağlanmaz (`c.route` WebSocket'i tutmaz; tarayıcı canlı sunucunun adını hiç çözmez); gerçek yayın yalnız `REALTIME=1` ile denenir.

1. **Yerel Postgres**: 01, 02, 04, eski rol verisi, 05, sonra 05 bir kez daha
   (tekrar çalışabilirlik), 06 iki kez. Yetki testi (39 kontrol) ve otomasyon
   testi (21 kontrol: ders bitti, işlendi, ilerleme, başkasının şubesi,
   koordinatör salt okunur, katalog eşitleme yetkisi, silmeme), kurum testi
   (27 kontrol, `07`), sunum testi (21 kontrol, `08`; Storage tabloları
   yerelde taklit şemayla). Yetki senaryoları (öğretmen kapsamı, kendine
   yetki verememe, koordinatör salt okunur, tam yetkili atama, zümre başkanı
   sınırları, pasif hesap) tek tek denenir.
2. **jsdom duman testi**: sahte Supabase istemcisiyle panel, sınıf, rapor ve
   her unvanın önizlemesi çizilir; RPC çağrılarının parametreleri kontrol
   edilir. İki kurumlu öğretmen, kurum yöneticisi, kuruma süzülmüş rapor,
   sunum yükleme (pptx, 60 MB, PDF olmayan dosya reddi), paylaş/sil sırası ve
   `sunum.html` sayfa çizimi de denenir. pdf.js gerçek bir PDF ile Node'da
   açılarak denenir.
3. **Canlı deneme**: Supabase SQL Editor'de, test kullanıcıları SQL ile
   oluşturulup bir `DO` bloğu içinde kullanıcı değiştirilerek
   (`request.jwt.claims`) senaryolar çalıştırılır; blok sonunda hata
   fırlatılarak her şey geri alınır. Sonra test verisi kalmadığı doğrulanır.
4. **Yayın kontrolü**: Pages'teki dosya özetleri yereldekiyle karşılaştırılır,
   panel tarayıcıda açılıp hata olmadığı görülür.

## 8. Açık işler

- **Ders tek sunumdan (6.94)**: canlıda (2027-01-02, Fettah'ın onayıyla). Kalan: gerçek sınıfta ve akıllı tahtada bakmak.
- **Kurada yalnız derste olanlar (98, 6.4.1)**: canlıda (2027-01-02); SQL 98 `execute_sql` ile uygulandı, işlev gövdeleri yereldekiyle aynı (md5), satır sayıları değişmedi. Kalan: gerçek sınıfta bakmak.
- **İşlem ve Algoritma Oturum 13 (97, 6.88)**: canlıda (2026-12-31, "bittiği gibi canlıya al"); SQL 97 `execute_sql` ile uygulandı. Kalan: gerçek sınıfta ve akıllı tahtada bakmak; veli metnine çalışma kâğıtlarını eklemek; Oturum 14, 15, 16 da canlıda; istenirse 1-12 ve 17-32'ye de aynısı.
- **KVKK uyumu (94, 95, 96; 6.74, 6.77, 6.87)**: 94, 95, 96, kurye ve site canlıda (2026-12-31). SQL `execute_sql` ile uygulandı, `schema_migrations`'a yazılmadı. Kalan: silme modülünü açmak ayrıca onay ister.
- **Oturum 14'ün yeni anlatımı (6.9.2)**: canlıda (2026-12-31). Kalan: gerçek sınıfta bakmak; hazır örnek dosya (`hafta14_araba_yarisi.sb2`, veritabanında) eski sürüm; aynı kusurlar öbür oturumlarda duruyor.

- **Girişte bilişim soruları (93, 6.86)**: canlıda, modül kapalı (2026-12-31). Kalan: veli metninin yayını, sonra Fettah'ın ayrı onayıyla modülün açılması; gerçek sınıfta denemek.

- **Konu başına 5 Scratch projesi (92, 6.85.1)**: canlıda. Kalan: gerçek sınıfta bir öğrenciyle bakmak.

- **Scratch ekrana sığar, kendiliğinden kaydeder (6.85)**: canlıda (2026-12-30, Fettah'ın onayıyla). Kalan: gerçek sınıfta aynı anda çalışan öğrencilerle ve gerçek telefonda bakmak.

- **Bu konunun işleri (90, 6.83)**: canlıda. Kalan: zümre başkanı rolünde her kurumun Excel bağlantısını girmesi; gerçek telefonda Excel'e yapıştırmayı denemek.

- **Yarışma daveti veliye de gitsin (89, 6.82)**: site ve SQL canlıda (2026-12-30). Kalan: Resend hesabı ve alan adı doğrulaması;
  veli metnindeki `[DOLDUR` yerleri (veri sorumlusu bilgisi, hukuki dayanak, yurt dışı aktarımın dayanağı, saklama süresi); öğretmene veli onay geçmişini
  (`ogt_veli_gecmis`) gösteren ekran. Velinin yanıtı (katılacak mı) hâlâ öğretmene e-posta ya da WhatsApp ile gelir, öğretmen işaretler.

- **Öğrenci dosyaları Drive'da şifreli (80, 6.73.1)**: SQL, kurye ve site canlıda. Taşıma 2026-12-28'de başladı. Kalan: taşınan bir proje siteden indirilip denenir. Veli onay metninde Google Drive'ın geçip geçmediğine Fettah bakacak.
- **Veli sayfası (81, 6.74)**: SQL, kurye ve site canlıda (2026-12-30). Kalan: Fettah (veri sorumlusu) dört boş yeri doldurur, yurt dışına aktarımın dayanağını sağlar, metni yayınlar. 80'in taşımasını Fettah 2026-12-28'de başlattı; 81 canlıya alınana kadar taşıma veli iznine bakmaz.

- PolatCraft can ve çarşı paketi (74, 6.58.4): canlıda. İlk derste yaratık ve vurma kuralı sınıfa göre ayarlanır. Orijinalden kalan özellikler 6.58.4'te sıralı.
- PolatCraft yay, seviye, iksir ve uyuma paketi (78, 6.58.5): canlıda, gerçek sınıfta denenmedi.

- PolatCraft (65, 6.58): canlıda. İlk iş eski HP'de ve akıllı tahtada bir sınıfla denemek. Kapı, sandık ve ev eşyası (67, 6.58.1) da
  canlıda, aynı denemede bakılır. Tarla, düzenek, taşıt ve macera (69, 6.58.2) da canlıda. Haftanın görevi (6.58.3) canlıda. Sonraki adaylar: yapı yarışması konuları, sınıfın dünyasının resmini portfolyoya kaydetme.

- Görev Sahası (6.56): öğrencinin puanını öğretmene gösterme (SQL gerekir), kalan 7 görev, yapay zekâ setiyle yapılan yeni sürüm, gerçek akıllı tahtada ve gerçek robotla karşılaştırma yapılmadı.
- Oyun atölyesi (38, 6.27): canlıda. Sonraki adaylar: kelime
  avı, çengel bulmaca, resimli kartlar (resim yükleme), oyunu konu sayfasına ve ödeve bağlama, öğretmenler arası paylaşım,
  yöneticinin sonuçları görmesi.

- Arkadaşla yapılan proje (37, 6.26): canlıda. Gerçek tarayıcıda öğrenci ve öğretmen girişiyle denenmedi.

- Öğrenci süre uzatma (35, 6.19): canlıda. Gerçek tarayıcıda öğrenci girişiyle henüz denenmedi (sahte DOM ile 17 kontrol,
  veritabanı işlevleri canlıda denendi).

- Konu sınavı (28): öğretmen notunda Kahoot'u sonradan yazılan dijital-11, dijital-12, tasarim-11, tasarim-12 için yerel gizli
  `ogretmen_verisi.py`'de soru yok, bu dört konu şimdilik 10'ar ek soruyla çalışıyor; gizli dosya güncellenince `sinav_sql.py`
  yeniden çalıştırılırsa Kahoot sorularına geçer. Ders takibi özet tablosunda konu sınavı ortalaması yok (yalnız şube ayrıntısında).
  Öğretmen sınavı şubeye kendisi açıp kapatamıyor (konu işlenince kendiliğinden açılır). Robotik 6–15 sayfalarında iki ayrı oyun
  var (ana etkinlik `robotik_data.WEEKS` ve öğretmenin örnek projesi `robotik_ornekler_data`); öğrenci sayfası çoğunlukla yalnız ana
  etkinliği gösterir. Sınav sorularında sayı geçiyorsa oyunun adı yazılır (2026-12-21'de robotik-8, 10, 11, 13 böyle düzeltildi).

- Konu kaynakları (33, 6.18.1): canlıda. Sunucu işlevinin imzalı bağlantısı (yüklenen resim/video) gerçek tarayıcıda henüz
  denenmedi. Konu sayfası olmayan oturumlarda (Robotik 33–34) kaynak öğrenciye görünmez;
  o konuların sayfası yapılınca kutu kendiliğinden gelir.

- Müfredat modülü (26): Ders takibi'nde "N / toplam konu"
  ana müfredatın oturum sayısıyla; ek haftaya konu kontrolü ve öğrenci sayfası yok.
- Müfredat 30: konu kaynakları ve işledim tiki şimdilik yalnız Müfredat sayfasında; Ders planı (Derslerim), tahta ve öğrenci
  portfolyosu göstermiyor. Öğretmen sorusu en çok 100 / konu (bütün öğretmenler birlikte). Bir şubeye öğretmen değişirse
  şube yeni öğretmenin kendi müfredatına (varsa) geçer; eski tikler şubede kalır. Kova boyutu sunumlarla aynı 1 GB'lık ücretsiz
  alanı paylaşır; panelin Sistem sayacı yalnız sunumları sayıyor.

- Tasarım 1-9 ve 13 sonrası (şimdilik 1-9, 13-34): öğretmen notları ve Kahoot cevap anahtarı gizli dosyada (`ogretmen_verisi.py`,
  `03_ogretmen_notlari.sql`); Fettah'ın onayıyla `ogretmen_notlari` tablosuna yüklendi (2026-12-20, 1-9 ve 13-34; html'nin
  md5'i gizli SQL ile aynı). Yeni hazırlanan haftalar da yapıldıkça yüklenir.
  Kahoot bağlantıları 1-34'ün hepsinde dolu (2026-12-26, Fettah'ın Kahoot hesabında oluşturuldu; 10 `data.py`, ötekiler
  `tasarim_data.py`). Dijital 1-34 de dolu (10-12 `data.py`, 13-16 `dijital_yz_data.py`, 1-9 ve 17-34 `dd_kur.py` içindeki `KAHOOT`). Durumları
  "sırada"; Fettah panelden Hazır yapar.

- Konu kontrolü ileride `oturumlar` dışındaki yeni dersler
  (ör. Yeni Müfredat Taslağı) için de yazılabilir; `anlama_data.py`'de olmayan oturumda kontrol çıkmaz.

- Öğrenciler arası mesajda öğrencinin "şikâyet et" düğmesi ve eski mesaj temizliği yok.
- Mesaj süzgeci (29) kısa bir liste ve kurallarla çalışır; yeni kaba sözler `metin_uygunsuz` listesine eklenir.
  Dosyalar gerçek bir virüs tarayıcısından geçmez (ücretsiz planda yok); türü ve tehlikeli içerik izleri denetlenir.
- Scratch Sayfam (6.22): "Hakkımda" yazısı yok (veritabanında yeri yok); öğrenciler birbirinin Scratch sayfasını
  göremez (istenmedi). Telefonda düzen gerçek cihazda denenmeli.

- Her şubeye kontenjan ve ders saati girilmeli (Ders takibi › şube › "Kontenjan ve ders saati");
  girilmezse saat ve kontenjan önerisi "girilmedi" görünür.
- Öğrencinin şubeden ayrılış tarihi (kontenjan azalmasını zamana göre görmek için).
- Öğrencinin kendi sınav puanlarını portfolyoda görmesi (istenmedi).


- Blok Atölyesi: kalem (çizim) blokları, listeler, "blok yap" (kendi
  bloğunu tanımlama), ses kaydı/yükleme; `.sb3` içe aktarma; öğretmenin
  Sınıflarım'daki portfolyo incelemesinde `.blok` projeyi tek tıkla
  oynatması (şimdilik indirip `scratch.html`'de Aç).

- Ders sayfalarının kapısı ekrandadır (6.69): dosyalar siteden ve herkese açık depodan
  indirilebilir. Gerçekten kapatmanın yolları ve bedeli 6.69'da, karar Fettah'ta.
- Mesajlar için öğretmen dışı denetim (ör. zümre başkanının şikâyet
  üzerine bakması) ve eski mesaj/dosya temizliği (ör. dönem sonu)
  kararlaştırılmadı. Veritabanı boyutu izlenmeli.

- Devam et'te dosyayı indirip elle yükleme yerine TurboWarp'ta doğrudan
  açma: kısa ömürlü tek kullanımlık kod + Edge Function ile `project_url`
  denenebilir (doğrulanmadı).
- Takvime toplu olay girişi (ör. aynı olayı seçilen birkaç kuruma tek
  seferde; bütün kurumlar için genel olay zaten var).

- Dijital portfolyo (öğrenci ürünleri) modülü.
- Koordinatör için yazdırılabilir dönem raporu (PDF).
- Katalog düzenleme ekranı (şimdilik SQL ile).
- Diğer zümrelerin dersleri eklendiğinde zümre seçimli kayıt.
- Pages şu an "daldan yayın" modunda; GitHub Actions ile yayına geçmek
  istenirse depo ayarlarından (Settings → Pages → Source: GitHub Actions)
  yapılır, workflow'a deploy adımı eklenir.
- Haftalık e-posta özeti (seçilmedi).
- Kurum yöneticisinin kendi kurumuna öğretmen eklemesi (şimdilik yalnız
  kurum_yonet ve uye_onayla ekler).
- Sunumlarda öğretmen başına kota (şimdilik yalnızca toplam izleniyor).

## 9. Değişiklik günlüğü

- **2027-01-02** · Ders tek sunumdan yürür: araç, tartışma, ek etkinlik, adım sayfası, konu kontrolü ve Kahoot sunumun içinde; sonda ✕; Derslerim'de konu adı oturumu açar, alttaki çerçeve kalktı; üst çubukta ana sayfa düğmesi, ana sayfada arama (bir öğretmenin istekleri; 6.94, 6.11, `kaynak/build.py`, `js/site.js`, `js/ara.js`, `js/plan.js`). SQL yok. Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Site sunucunun gücüne kendisi uyar: yoğunken seyrek sorar, hata yerine sırada bekletir, sunucu hızlanınca ya da paket yükselince kendiliğinden hızlanır; sesli arama ayrıca yoklanmaz (Fettah'ın isteği; 6.93, `js/site.js`, `js/canli.js`, `js/ses.js`, `js/ogrenci.js`, `supabase/109_arama_haberi.sql`). Canlıda (Fettah'ın sözüyle).
- **2027-01-02** · Sınıf listesi ve Giriş düğmesinde yalnız ilk tıklama sayılır; sayfanın küçük soruları tek istekte toplanır, meşgul sunucuda oturum silinmez, kurum listesi kaybolmaz (Fettah'ın isteği; 6.92, `js/site.js`, `js/ogrenci.js`, `supabase/108_toplu_istek.sql`). Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Giriş, sayaç ve izin işlevleri hafifledi: aynı cevap, daha az işlemci (Fettah: "aynı anda 1000 kişi giriş yapacak"; 6.91, `supabase/107_hizli_islevler.sql`). Site dosyası değişmedi. Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · PR denemeleri canlı sunucuya anlık yayın bağlantısı açıyordu (100 dakikada yaklaşık 3000); deneme tarayıcısı artık açmaz (7, `scripts/tarayici.js`). Site dosyası ve SQL değişmedi.
- **2027-01-02** · Sınıf aynı anda girince site tıkandı; sayfalar veritabanına artık sırayla sorar, sayaçlar seyrekleşti ve sunucu zorlanınca susar (Fettah: "siteyi acil kullanabilir hale getirmemiz lazım"; 6.90, `js/site.js`, `js/ogrenci.js`). SQL yok. Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Belgede Çocuk Üniversitesi logosu ve adı, başlıkta ders adı var; Ders Atölyesi logosu ve "sertifika" sözü kalktı, 4 oturumluk tamamlama belgesi eklendi (Fettah'ın isteği; 6.89, `supabase/102_tamamlama_belgesi.sql`). Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Öğretmen, yoklamada derse gelenlere konu sertifikasını, katılımı yetenlere ders sertifikasını toplu ya da tek tek yazdırır (Fettah'ın görevi; 6.89, `js/sertifika.js`). 8 tema; öğretmenin seçtiği tema öğrencinin "Sertifikalarım" sekmesinde de görünür (`supabase/101_sertifika.sql`). Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Sol menüdeki "Şube işlemleri" başlığı kalktı, altı şube işi Şube ayarları sayfasında toplandı; Derslerim'de dersin akademik takvimi dört düğme: önceki, bu, gelecek hafta ve bütün haftalar (Fettah'ın isteği; 6.11, 6.71, `js/sube-is.js`, `js/plan.js`, `js/sinif.js`, `js/site.js`). SQL yok. Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Derslerim'de takvimin kaç oturum ilerisinde olunduğu etiketle yazar; yoklamasız bir haftada işlenen iki konu takvimde görünür, sonraki haftalar sırayla sürer (Fettah'ın isteği; 6.11, `supabase/100_islenen_konular.sql`, `js/plan.js`). Canlıda (Fettah'ın onayıyla; sekiz hafta sonu şubesine 16 satır yazıldı).
- **2027-01-02** · Ara tatiller ve yarıyıl cumartesi, pazar derslerini de kapsar; hafta sonu şubelerinin akademik takviminde o hafta tatil görünür, konular kayar (Fettah'ın bildirdiği hata; 5.5, `supabase/99_hafta_sonu_tatil.sql`). Canlıda (Fettah'ın onayıyla; 15 olay, 29 yoklama ve 22 şube aynen).
- **2027-01-02** · Tahta kurasında yalnız derse giriş yapanlar ve bugünkü yoklamada gelenler çıkar; kimse yoksa ad çıkmaz, önceki yoklamaya hiç bakılmaz (Fettah'ın isteği; 6.4.1, `supabase/98_kura_havuzu.sql`, `js/site.js`, `css/site.css`). Canlıda (Fettah'ın onayıyla).
- **2027-01-02** · Tahtadaki “Parmak kaldır” soruları “Kura sorusu” oldu; sorunun sonunda tek basışla çeken “Kura çek” düğmesi var (Fettah'ın isteği; 6.4.3, `js/site.js`, `css/site.css`, `kaynak/build.py`, `kaynak/etkinlik/algoritma_tahta.py`, `kaynak/data.py`). SQL yok. Canlıda (Fettah'ın onayıyla).
- **2026-12-31** · İşlem ve Algoritma Oturum 14, 15 ve 16 (yarıyıl tatiline kadarki dersler): 13'er sayfalık tahta sunumu, dans kodlama, iç içe döngüyle boyama ve zarlı oyun denemeleri, altı kâğıtta anında kontrol ve ipucu (Fettah'ın isteği; 6.88, `kaynak/etkinlik/algoritma_tahta.py`, `kaynak/etkinlik/algoritma.py`, `js/sunum-ders.js`, `js/etkinlik.js`). SQL yok. Canlıda.
- **2026-12-31** · İşlem ve Algoritma Oturum 13: konuyu anlatan 12 sayfalık tahta sunumu (süre, kura, kalem, robot denemesi), cevabı anında kontrol eden kâğıt, öğretmene boş kâğıt baskısı, çalışma kâğıtları portfolyoda (Fettah'ın isteği; 6.88, `kaynak/etkinlik/algoritma_tahta.py`, `js/sunum-ders.js`, `js/etkinlik.js`, `js/kagit-portfolyo.js`, `supabase/97_kagit_portfolyo.sql`). Canlıda.
- **2026-12-31** · Veli onayının kanıtı (ad, IP, tarayıcı) Supabase'de kalmaz, şifreli Drive'da durur (Fettah'ın kararı; 6.74, `supabase/95_veli_izin_kaniti.sql`, `kurye/kurye.js`, `js/veli.js`). Canlıda (2026-12-31).
- **2026-12-31** · Oyun ilerlemesi velinin Drive iznine bağlandı; ayrılandan 1 yıl, izin kaydından 3 yıl sonra silme kapalı olarak kuruldu (Fettah'ın isteği, veli metniyle uyum; 6.77, 6.87, `supabase/94_ilerleme_veli_izni.sql`, `supabase/96_saklama_suresi.sql`, `kurye/kurye.js`, `js/hesap.js`). Canlıda (2026-12-31).
- **2026-12-31** · Oturum 14 (Proje Çalışması I) baştan yazıldı: değişken ve sahne betikleri önce, yeni bloğun yanında “Yeni kod bloğu”, her kartta “Dene”, projenin amacı; ayının 2. kostümü ve düzgün dekorlar (Fettah'ın isteği; 6.9.2, `kaynak/robotik_ornekler_data.py`, `kaynak/build.py`, `css/site.css`, `js/site.js`). SQL yok. Canlıda.
- **2026-12-31** · Derslerim'deki ders planı haftanın konusunu takvimden saymak yerine şubenin gerçek konusundan gösterir; alttaki "Bu konunun işleri" de o konuyla açılır (Fettah'ın bildirdiği hata: Oturum 14 yerine 12; 6.11, `js/plan.js`; SQL yok). Canlıda.
- **2026-12-31** · Yarışma takvimi yalnız bilişim yarışmalarıyla açılır, ücretli ve ücretsizler tek düğmeyle süzülür, yalnız okulların girebildikleri gizlenir; zil ve toplantı sayfası da bilişime bakar. 17 yeni bilişim yarışması, ilk açılıştaki kayıtlara düzenleyenin sayfasından iki kez bakıldı, 28 kaydın tarihi, ücreti ya da koşulu düzeltildi (Fettah'ın isteği; 6.37, `js/yarisma-katalog.js`, `js/yarisma-takvim.js`, SQL yok). Canlıda (Fettah'ın onayıyla).
- **2026-12-31** · Öğrenciye her girişte cevaplamadığı bilişim soruları sorulur; öğretmen “Kim hangi yarışmaya uygun” sayfasında adayları nedeniyle görür (Fettah'ın isteği; 6.86, `supabase/93_ogrenci_tanima.sql`, `js/tanima.js`, `js/uygunluk.js`, `js/site.js`, `js/ogrenci.js`). Canlıda, modül kapalı.
- **2026-12-30** · Veli sayfası (81) ve veliye yarışma daveti (89) veritabanında canlıya alındı (Fettah'ın onayıyla; 6.74, 6.82). Supabase'in geçiş onayı telefona ulaşmadığı için SQL geçiş kaydı olmadan doğrudan çalıştırıldı (`schema_migrations`'ta yok). Canlı kontrol: 181 öğrenci, 22 şube, 44 Drive dosyası öncesiyle aynı; 29 işlevin gövdesi yereldekiyle aynı; girişsiz kapılar yereldekiyle aynı; geri alınan denemede izin, WhatsApp numarası ve tanıtım çalıştı, iz kalmadı. Veli metni taslak; e-posta için Resend ve `davet-eposta` bekliyor.
- **2026-12-30** · Konudan açılan Scratch'te konu başına en çok 5 proje, konudan bağımsızda sınırsız (Fettah'ın kuralı; 6.85.1, `supabase/92_konu_proje_siniri.sql`, `js/ogrenci.js`). Canlıda.
- **2026-12-30** · Scratch tam ekran tuşuna basmadan ekrana sığar, öğrencinin projesi 5 saniyede bir kendiliğinden kaydedilir, Dosya menüsü bilgisayara kaydeder (Fettah'ın isteği; 6.85, `js/ogrenci.js`, `js/site.js`, `scratch3/index.html`). Canlıda.
- **2026-12-30** · İş takibinde kişi rehberi: Kişiler sekmesi, işin satırında e-posta ve telefon (Fettah'ın isteği; 6.84, `supabase/91_is_rehberi.sql`, `js/isler.js`). Canlıda.
- **2026-12-30** · Konunun altında dört düğme: konu, kazanım ve etkinliği kopyalayıp kurumun Drive'daki Excel'ini açma, yoklama ve değerlendirmeyi sayfa içinde açma, konuyu işlendi yapma; kurum bağlantıları zümre başkanının Profilim sayfasında (Fettah'ın isteği; 6.83, `supabase/90_takip_dosyalari.sql`, `js/konu-is.js`, `js/plan.js`, `js/profil.js`). Canlıda (2026-12-30, Fettah'ın onayıyla).
- **2026-12-29** · Yarışma davetini veliye gönderme: öğrenci kartında veli e-postası, düzenlenebilir mesaj, WhatsApp'ta hazır sohbet, siteden PDF ekli e-posta, velinin girişsiz tanıtım sayfası, veli onayının IP ve tarayıcı kanıtı (Fettah'ın isteği; 6.82, `supabase/89_veli_davet.sql`, `supabase/functions/davet-eposta`, `js/yarisma.js`, `js/tanitim-pdf.js`). Canlıda değil.
- **2026-12-29** · Şu anki konu işlenmiş konunun gerisinde kalınca uyarı ve tek düğmeyle düzeltme; şube ayarındaki Kaydet konuyu geri çekmez (Fettah'ın isteği, 5D; 6.38, `js/sinif.js`; SQL yok). Canlıda (2026-12-29, Fettah'ın onayıyla).
- **2026-12-28** · Karanlık mod: üst çubukta güneş/ay düğmesi (Fettah'ın isteği; 6.81, `kaynak/koyu.py`, `js/site.js`; SQL yok). Canlıda değil.
- **2026-12-28** · Şube devri: öğretmen şubesini yeni öğretmene olduğu gibi devreder, zümre başkanı onaylar (Fettah'ın isteği; 6.80, `supabase/88_sube_devri.sql`, `js/plan.js`, `js/hesap.js`). Canlıda.
- **2026-12-28** · Toplantı kararları kendi tarihinin altında ve iş takibinde; işlerde "Kiminle?" seçimi (Fettah'ın isteği; 6.79, `supabase/87_karar_is.sql`, `js/toplanti.js`, `js/isler.js`). Canlıda.
- **2026-12-28** · Zümre takibi sayfası ve zümre toplantısı gündemi (Fettah'ın isteği; 6.78, `supabase/86_zumre_takibi.sql`, `js/zumre-takibi.js`, `js/toplanti.js`). SQL canlıda.
- **2026-12-28** · Skill'e yerel Ollama kuralı: hangi iş hangi yerel modele verilir (Fettah'ın isteği; `.claude/skills/ders-atolyesi/`). Site ve veritabanı değişmedi.
- **2026-12-28** · PolatCraft'ın sınıf dünyasındaki görev ilerlemesi de hesapta (Fettah'ın isteği; 6.77, `supabase/85_polatcraft_sinif_gorevi.sql`, `js/polatcraft.js`). Canlıda.
- **2026-12-28** · PolatCraft'ın tek başına dünyaları da hesapta (Fettah'ın isteği; 6.77, `supabase/84_polatcraft_ilerleme.sql`, `js/polatcraft.js`, `js/ilerleme.js`). Canlıda.
- **2026-12-28** · Site adresi atolye.fettahpolat.dev oldu; tarayıcıdaki ilerleme bir kez taşınır (6.76, `CNAME`, `js/site.js`, `robots.txt`, `sitemap.xml`; SQL yok).
- **2026-12-28** · Oyun ilerlemesi hesapta, Drive'da şifreli (Fettah'ın kararı; 6.77, `supabase/83_oyun_ilerlemesi.sql`, `js/ilerleme.js`, `kurye/kurye.js`). Canlıda. İki Claude hesabının birlikte çalışma kuralları (`CLAUDE.md`, SKILL.md).
- **2026-12-28** · Girişte rol sorulmaz, öğretmen rolüyle başlar; Rolüm menüsünde üç rol, ötekiler yalnız Yazılım geliştirici rolünde (Fettah'ın isteği; 6.1, `js/site.js`, `js/hesap.js`; SQL yok).
- **2026-12-28** · İş takibi: koordinatör ve zümre başkanı arasında iş ve talep, herkesin kendi iş listesi, son gün ve bitti işareti (Fettah'ın isteği; 6.75, `supabase/82_is_takibi.sql`, `isler.html`, `js/isler.js`). Canlıda.
- **2026-12-28** · Veli girişi, bilgilendirme ve ayrı ayrı izinler; öğrenci dosyası yalnız velisi izin verirse taşınır (Fettah'ın isteği; 6.74, `supabase/81_veli_izinleri.sql`, `veli.html`, `kurye/`). Canlıda değil.
- **2026-12-28** · Öğrenci projesi, mesaj eki ve sesli mesajın şifrelenip Google Drive'a taşınması hazırlandı (Fettah'ın isteği; 6.73.1, `supabase/80_ogrenci_dosyalari_sifreli.sql`, `kurye/`). SQL ve kurye canlıda, taşıma kapalı.
- **2026-12-27** · Panelden yüklenen dosyalar için Google Drive deposu ve kurye; konu kaynaklarına her türden dosya eklenebilmesi (Fettah'ın isteği; 6.73, `supabase/79_dosya_kuryesi.sql`, `kurye/`, `js/dosya.js`). SQL ve kurye canlıda, site kuryeyi kullanıyor.
- **2026-12-28** · PolatCraft'a yay ve ok, seviye ve güç masası, sekiz iksir, gece sınıfça uyuyup sabaha geçme (Fettah "Hazırla", "Canlıya al"; 6.58.5, SQL 78; canlıda).
- **2026-12-27** · Sol menü işe göre yeniden gruplandı: tekrar eden şube listesi kalktı, Sınıflarım en üste çıktı, robot ve kod sayfaları oyunlardan ayrıldı (Fettah'ın isteği; 6.72, SQL yok).
- **2026-12-27** · Menü düğmesi üst çubuktan sol menünün kenarına çıkıntı olarak taşındı (telefonda aynı); sol menüde "Şubelerim" başlığı şubeleri ve bütün şube işlerini toplar; Sınıflarım'daki işlemler ana sayfadaki gibi simge simge (Fettah'ın isteği; 6.10, 6.71, SQL yok).
- **2026-12-27** · Canlı derste öğretmenin kalemle çizdikleri ve kura öğrencilerin ekranında da görünür, öğretmen kapatınca kapanır (Fettah'ın isteği; 6.47, `supabase/77_canli_kalem_kura.sql`, `js/canli.js`, `js/kalem.js`, `js/site.js`, `yerel/ders.go`; canlıda).
- **2026-12-27** · Yarışma takımları ayrı sayfada: Takımlar (`takimlar.html`), her takımın kendi sayfası, ekranın altında duran ekleme düğmesi, davet edilen ile takımda olan ayrı yazılır (Fettah'ın isteği; 6.66, SQL yok).
- **2026-12-27** · Yarışma takımının içinden yazılan, listede olmayan öğrenci tek adımda takıma girer; önceden yalnız işaretleniyor, takım boş kalıyordu (Fettah'ın bildirdiği hata; 6.66, SQL yok).
- **2026-12-27** · Şube seçilen her yerde yalnız sol menüde seçili kurumun şubeleri çıkar: canlı ders, kura, oyunu sınıfa verme, PolatCraft, çalışma kâğıtları, yarışma (Fettah'ın isteği; 6.35, SQL yok).
- **2026-12-27** · Ders sayfaları (konu, tahta, öğrenci adımları, atölye, ek etkinlik ve ders araçları) yalnız girişle açılır; giriş yapan açtığı sayfaya döner; oyunlar ve ortak araçlar girişsiz kalır (Fettah'ın isteği; 6.69, SQL yok).
- **2026-12-27** · PolatCraft'ta iskelet ok atar, şişip patlayan patpat geldi, açlık on elmayla görünür (Fettah'ın isteği; 6.58.4, SQL yok; canlıda).
- **2026-12-27** · PolatCraft'a can, kırma süresi, malzeme toplama, sınırlı blok, gece yaratıkları, yastık savaşı, Çarşı Kasabası, ev arsası, buluşma çağrısı, eğilme, tuş seçme ve sade giriş sayfası (Fettah'ın isteği; 6.58.4, `supabase/74_polatcraft_carsi.sql`; canlıda).
- **2026-12-27** · Canlı derste öğretmen videoyu açınca öğrencinin ekranını kaplar, bitince slayta döner; önceden slaydın içinde küçük kalıyordu (Fettah bildirdi; 6.47, `js/canli.js`, SQL yok).
- **2026-12-27** · Satrançta tek başına çözülen bulmacalar: 8 basamak, ipucu, yanlış hamlenin nedeni, öğretmene öğrencilerin çözdükleri (Fettah'ın isteği; 6.44.1, `supabase/75_satranc_bulmaca.sql`, `js/satranc-bulmaca.js`; canlıda).
- **2026-12-27** · Bir sınıf (örnek: Çocuk Üniversitesi 5A) birden çok derse girer: Şubeler'de "Bu sınıfa başka ders ekle", öğrenci listesi ortak, aynı sınıfa aynı ders iki kez verilmez (Fettah'ın isteği; 6.68, `supabase/73_sinif_dersleri.sql`, `js/subeler.js`, `js/plan.js`; canlıda).
- **2026-12-27** · Ders saati bitince o şubede açık kalan öğrenci oturumları kapanır, 5 dakika önce uyarı çıkar; her öğretmen kendi şubeleri için açar (Fettah'ın isteği; 6.70, `supabase/76_ders_sonu_oturum.sql`; canlıda, Fettah "Canlıya al", PR #82; canlı veritabanında geri alınan denemede çalıştı, canlı sitede gerçek girişle denenmedi).
- **2026-12-27** · Bilgisayar görünümünde logo üst çubuğun en solunda, menü düğmesi hemen sağında; telefon aynı (Fettah'ın isteği; 6.10, SQL yok).
- **2026-12-27** · Panelde eğitim yılının kaçıncı haftası, her şubenin takvime göre olması gereken oturumu, yaklaşan tatiller ve o gün yapılmayacak dersler (Fettah'ın isteği; 6.67, `js/yakin-tatil.js`, SQL yok).
- **2026-12-27** · Yarışma takviminden tek seferde birden çok takım kurulur, başka yarışmadaki takım getirilir; hiçbir şubede olmayan öğrenci eklenir; seçilen öğrenciler davet edilir, öğrenci kendi sayfasında yanıtlar (Fettah'ın isteği; 6.66, `supabase/72_yarisma_davet.sql`; canlıda).
- **2026-12-27** · Ders ve teneffüs zili: ders programına göre öğretmenin ve girişli öğrencinin bilgisayarında çalar, teneffüsün kalan süresini gösterir, sunucu saatiyle çalışır; öğretmen ders ders açıp kapatır, sesini seçer (Fettah'ın isteği; 6.65, `supabase/71_ders_zili.sql`; canlıda, Fettah "al", PR #73; canlı veritabanında geri alınan denemede çalıştı, gerçek girişle ve okul bilgisayarında denenmedi).
- **2026-12-26** · Kod Tuvali'nde haftanın görevi: 50 adım adım görev, 6 dersin 102 haftası, serbest mod yanında; konuyu bulan parça başka oyunlarla ortak (Fettah'ın isteği; 6.64, SQL yok).
- **2026-12-26** · PolatCraft'ta haftanın konusuna uygun adım adım görevler: 38 görev, serbest oyun yanında (Fettah'ın isteği; 6.58.3, `js/pc-gorev.js`, SQL yok; 2026-12-27'de canlıda).
- **2026-12-26** · Öğretmen Derslerim'den şube açma ve silme isteği gönderir, zümre başkanı panelden onaylar ya da reddeder; silinen şube arşive kalkar, öğrenci kayıtları durur, geri alınabilir. Öğretmenin tabloya doğrudan ekleme ve silme izni kapandı (Fettah'ın isteği; 6.63, `supabase/70_sube_istekleri.sql`; canlıda).
- **2026-12-26** · Kod Tuvali: sanal araba, motor, renk sensörü ve kumandayı blokla çalıştıran serbest tuval, 12 proje, resmî Coding Canvas bağlantısı (Fettah'ın isteği; 6.62, SQL yok).
- **2026-12-26** · İşlem ve Algoritma Atölyesi (2. ve 3. sınıf): 32 oturum ve bilgisayarda yapılan 64 etkinlik, tahta sunumu, öğretmen tablosu (Fettah'ın isteği; 6.61, `supabase/68_islem_algoritma_atolyesi.sql`, canlıda; ders taslak durur, yayına Fettah alır).
- **2026-12-26** · Yağmur Ormanı: FLL'nin yapay zekâ setli programına sanal hazırlık; dört rol, 2,5 dakikalık maç, simge/kelime/Python kod, yapay zekâ atölyesi, başvuru rehberi (Fettah'ın isteği; 6.59, SQL yok). Yarışma takvimine Future Edition'ın iki kaydı eklendi (315 yarışma).
- **2026-12-26** · Sıfırdan Turnuvaya: robot yarışmasını hiç bilmeyen için 17 adımlık öğrenme yolu ve Görev Sahası'nda 14 ders (Fettah'ın isteği; 6.60, SQL yok).
- **2026-12-26** · PolatCraft'a tarla, düzenek (kol, kablo, VE, DEĞİL), kayık, vagon, at, planör, çiftlik hayvanları, yağmur ve kar, olta, köylüler, başarılar ve toplayıp yapılan macera biçimi (Fettah'ın isteği; 6.58.2, `supabase/69_polatcraft_ozellik.sql`, `js/pc-macera.js`; canlıda).
- **2026-12-26** · PolatCraft'a kapı, sandık, ocak, tezgâh, mutfak eşyası, yemek, koltuk, masa ve eldeki eşyalar (öğrencilerin isteği, Fettah iletti; 6.58.1, `supabase/67_polatcraft_esya.sql`; canlıda).
- **2026-12-26** · PolatCraft: "Oyundan çık" deyince oyun yeniden açılıyordu, düzeldi (Fettah bildirdi). Kapı, basamak, kiremit, mermer, geri al, doldur, fotoğraf, yapı fikirleri, gündüz/gece (6.58, `supabase/66_polatcraft_bloklar.sql`; canlıda).
- **2026-12-26** · Yarışma takvimi 313 yarışma: Root (Rokodemi) ve bilişim dışındaki yarışmalarla 239 yeni satır, lise kademesi ve süzgeci; eski kayıtların yakın tarihleri kaynağından denetlendi, 8 kayıt düzeltildi. Öğrencide liste 12'şer açılır (Fettah'ın isteği; 6.37, 6.52, SQL yok). Yeni satırların 59'unda bilgi yalnız haber sitelerinden.
- **2026-12-26** · PolatCraft: sınıfça oynanan blok dünyası, beş büyük dünya (öğrencilerin isteği, Fettah iletti; 6.58, `supabase/65_polatcraft.sql`; canlıda).
- **2026-12-26** · Görev Sahası: FIRST LEGO League görevlerine çalışmak için sanal robot sahası, 8 görev, maç ve puan (Fettah'ın isteği; 6.56, SQL yok).
- **2026-12-26** · Öğrenci sınıf arkadaşlarıyla kendi sohbet grubunu kurar; grubu yalnız üyeleri görür (Fettah'ın isteği; 6.55, `supabase/63_sohbet_gruplari.sql`, `js/grup.js`; canlıda). Yerelde 66 veritabanı denemesi, canlıda geri alınan deneme geçti; gerçek öğrenci girişiyle denenmedi.
- **2026-12-26** · Paneldeki "Dikkat edilecekler" öğretmende yalnız seçili kurumun şubelerinden gelir, sayısı da öyle (Fettah'ın isteği; 6.1, 6.35, SQL yok). Yönetim rollerinde değişmedi.
- **2026-12-26** · Satrançta öğretmen kendi öğrencisiyle iki ayrı ekrandan oynar (Fettah'ın isteği; 6.44, `supabase/62_satranc_ogretmen.sql`, `js/satranc.js`; canlıda).
- **2026-12-26** · Öğrenci talepleri ayrı sayfada (`talepler.html`) ve sol menüde; yalnız seçili kurumun öğrencileri, bekleyen sayısı düğmede (Fettah'ın isteği; 6.54, SQL yok).
- **2026-12-26** · Dijital Dünya 1-10 ve 13, Tasarım 1-10 ve 17-34: 39 Kahoot, Fettah'ın Kahoot hesabında oluşturuldu, bağlantıları eklendi (Fettah'ın isteği, SQL yok). İki derste bağlantısız oturum kalmadı. Gerçek öğretmen girişiyle açılması denenmedi.
- **2026-12-26** · Herkese açık ders (mBot) öğretmenin sol menüsünde, panelinde ve Derslerim sayfasında da görünür; Derslerim yalnız şubesi olan dersi listelediği için çıkmıyordu (Fettah bildirdi; 6.49, SQL yok).
- **2026-12-26** · mBot dersi: bloklar gerçek mBlock görüntüsü, 52 `.mblock` dosyası iner, mBlock sitenin içinde açılır; her oturuma hatırla, tahmin et, hatayı bul ve
  değerlendirme eklendi; ders bütün kurumların öğretmen ve öğrencilerine açık (Fettah'ın isteği; 6.49, 6.53, SQL yok). Gerçek robotta denenmedi.
- **2026-12-26** · Dijital Dünya 14-34: 21 Kahoot, Fettah'ın Kahoot hesabında öğretmen notlarındaki hazır sorularla oluşturuldu, bağlantıları eklendi (Fettah'ın isteği, SQL yok). Şıkların yerini Kahoot aracı kendisi karıştırır.
- **2026-12-26** · Öğrenciye uygun yarışmalar düşer, anlatımını okur, katılma isteği gönderir; öğretmen Yarışmalar sayfasında yanıtlar (Fettah'ın isteği; 6.52). SQL 61 canlıda.
- **2026-12-26** · Yerel sınıf programı: site öğretmenin bilgisayarından internetsiz açılır, canlı ders aynı ağda çalışır, internet gelince GitHub'dan güncellenir (Fettah'ın isteği; 6.51, SQL yok). Çevrim içi site değişmedi; gerçek Windows'ta denenmedi.
- **2026-12-26** · Tasarım 13-16: Kahoot bağlantıları eklendi (Fettah'ın isteği; başlıklar Kahoot'tan doğrulandı, SQL yok). Veritabanındaki katalog kopyası (`oturumlar.icerik`) panel açılınca `katalog_esitle` ile kendiliğinden güncellenir (3.1).
- **2026-12-26** · Masaüstü teması: ana sayfada simgeler, üst çubukta sayfa simgesi, telefonda alt çubuk, tek biçim sekmeler, emoji yerine çizgi simge (Fettah'ın isteği ve seçimi; 6.50, SQL yok). Menüde Yarışmalar kendi başlığına çıktı.
- **2026-12-26** · mBot ve mBot2 dersi: 24 oturum, 24 proje, iki robotun blok ve metin kodu, robot rehberi (Fettah'ın isteği; 6.49, SQL yok). Kodlar sanal robotta denendi, gerçek robotta denenmedi.
- **2026-12-26** · Deneme robotu geçici hesaplarla her unvanda ve öğrenci olarak gerçekten giriş yapar (Fettah'ın isteği; 3.3). Robotun bulduğu hata düzeldi: tek rolü kurum yöneticisi olan kişi yönetim menüsü yerine öğretmen menüsünü görüyordu (6.14).
- **2026-12-26** · Tek düzen, birinci parça: telefonda ve dar ekranda taşan kutu ve tablolar, kesilen yazılar, küçük düğmeler, panelde bölüm düğmelerini
  aşağı iten uyarılar, farklı başlık boşlukları ve siyah/mavi karışık düğmeler düzeldi (Fettah'ın isteği; 6.48, SQL yok). Adres ve özellik değişmedi.
- **2026-12-26** · Her PR'da otomatik deneme, giriş yapmadan ulaşılan kapıların listesi ve `CLAUDE.md` (Fettah'ın isteği; 3.3). Site ve veritabanı değişmedi.
- **2026-12-26** · Öğretmende panelden eklenen ders de kuruma göre süzülür: ana sayfa, panelde Derslerim, Müfredat, Ek etkinlikler, `ders.html`, Blok Sözlüğü yolu (Fettah'ın isteği; 6.38, SQL yok).
  Yerelde bütün SQL'ler ve taklit tarayıcıyla denendi (yalnız ÇÜ, yalnız Bilgi Evi, iki kurumlu öğretmen, öğretmen rolündeki başkan); zümre başkanı, öğrenci ve ziyaretçi ekranı değişmedi. Gerçek tarayıcıda denenmedi.
- **2026-12-25** · Canlı ders: öğretmenin tahtası öğrencilerin ekranında tam ekran açılır ve birlikte ilerler (Fettah'ın isteği; 6.47, SQL 60). Panelden eklenen
  derslerin tahta kapağında başlık beyaz üstüne beyaz çıkıyordu, düzeldi.
- **2026-12-25** · Ek etkinlikler: okuldanogrendim.com.tr'nin 19 modülündeki 51 ders sadeleştirilip 65 etkinlik olarak oturumlara yerleşti (6.46, SQL yok).
- **2026-12-25** · Ücretsiz eğitimlere 7 kurumdan 29 eğitim ve "Belgesi ücretli" seçeneği (6.42, SQL 59).
- **2026-12-25** · Toplantı akışı: şef, koordinatör ve eğitim danışmanı toplantılarının gündemi, verisi, sunumu, PDF’i ve karar takibi (6.45, SQL 58).
- **2026-12-25** · Ücretsiz eğitimler: öğretmenlerin bulduğu eğitimleri eklediği ortak liste, 12 başlangıç eğitimi (6.42, SQL 57).
- **2026-12-25** · Projeye özel skill ve kalıcı yerel deneme düzeneği (Fettah'ın isteği; `.claude/skills/ders-atolyesi/`). Site ve veritabanı değişmedi.
- **2026-12-25** · Ders programı: öğretmen gün, kurum ve saatini girer, şubesiyle eşleştirir; yönetim ekibin programını görür (6.41, SQL 56).
- **2026-12-25** · Yeni şube eğitim öğretim yılına göre bu haftanın konusundan açılır (6.40, SQL 55).
- **2026-12-25** · İşlem ve Algoritma dersi: 32 oturum ve ekranda kesilip yapıştırılan 67 çalışma kâğıdı (6.39, SQL 54).
- **2026-12-25** · Bilgi Evi ve Çocuk Üniversitesi dersleri ayrıldı; panelde, ana sayfada ve öğrencide haftanın gerçek konusu (6.38, SQL 53).
- **2026-12-25** · Yarışma takvimi: katılabilecek öğrenciler, "Öğrenciye göre" görünümü, malzeme listesi, her yarışmaya bağlantı; takım seçicisinde koşul süzgeci (6.36, 6.37). SQL yok.
- **2026-12-25** · Yarışma takvimi 74 yarışma: 7 yeni (TÜBİTAK Ortaokul Bilgisayar, Başakşehir 13×13 gibi); belgelerin hepsi, iletişim, ev sahibi, ek not ve "Başvurmadan önce sor" (6.37).
- **2026-12-24** · Yarışma takvimi sayfası, 67 yarışma, uygunluk, takip/gizle, zilde yaklaşan son günler (6.37, SQL 52).
- **2026-12-24** · **Öğrenci listesi ve Yarışmalar** (Fettah'ın isteği; `supabase/51_sinif_ve_yarisma.sql`, `js/yarisma.js`): öğrenciler yaşa, okul
  sınıfına, şubeye göre; yarışma, takım, öğrenci ekleme (6.36). `js/odev.js`: yorum satırına karışan ders ve kurum adları geri geldi.
- **2026-12-24** · **Sınıflarım: hızlı düğmeler ve Giriş kartları ekranı** (Fettah'ın isteği; `js/sinif.js`, `js/hesap.js`, `css/site.css`):
  giriş kartları tek dokunuşta; açıklamalı Tüm işlemler paneli (6.3). Veritabanı değişmedi.
- **2026-12-24** · **Satranç 3 boyutlu ve anlık** (Fettah'ın isteği; `js/satranc3b.js`, `js/satranc.js`): gerçekçi tahta, taş
  hareketleri ve sesler; hamle Realtime yayınıyla karşıya hemen geçer; çevrim içi ve çevrim dışı oyun ayrıldı (6.44). Veritabanı değişmedi.
- **2026-12-24** · **Öğretmen kurumunu kendi seçer** (Fettah'ın isteği; `supabase/50_ogretmen_kurum.sql` canlıda, `js/site.js`, `js/hesap.js`):
  ilk girişte kurum sorusu, zümre başkanı onayı, sol menüde tek kurum seçici (6.35).
- **2026-12-24** · **Satranç ve açılır sol menü** (Fettah'ın isteği; `supabase/49_satranc.sql`, `js/satranc.js`, `js/site.js`): aynı
  sınıftan iki öğrenci iki ekranda oynar (6.44); sol menü açılır başlıklarla düzenlendi (6.10).
- **2026-12-24** · **Panelden yeni ders ve sıfırdan müfredat** (Fettah'ın isteği; `supabase/48_yeni_ders.sql` canlıda, `js/mufredat.js`, `js/ders.js`, `ders.html`):
  zümre başkanı ders ekler, konularını tek tek ya da toplu yazar, yayına alır, öğretmene verir (6.18.2).
- **2026-12-24** · **Hak notu ve lisans listesi** (Fettah'ın isteği; `LICENSE`, `lisanslar.html`, `scratch3/LICENSE`): tüm hakları saklı notu,
  hazır parçaların listesi, eksik lisans metinleri, Scratch sayfalarında kaynak bağlantısı (6.34).
- **2026-12-24** · **Sol menü kapalı başlar, düğmesi üç nokta** (Fettah'ın isteği; `js/site.js`, `css/site.css`, `js/ogrenci.js`):
  her sayfada menü ⋮ ile açılır (6.10). Öğrenci giriş ekranından "KVKK Korumalı" yazısı kalktı.
- **2026-12-24** · **Açık oturum kapatma, sesli mesaj ve arama, filtre, sohbet yasağı** (Fettah'ın isteği; `supabase/47_sohbet_ses_oturum.sql`, `js/ses.js`):
  öğretmen açık kalan oturumu kapatır, arkadaş sohbetini şube şube ve öğrenci öğrenci açıp kapatır (6.33).
- **2026-12-24** · **Öğrencinin Profilim sekmesi** (Fettah'ın isteği; `supabase/46_ogrenci_profilim.sql`, `js/ogrenci.js`, `js/kirp.js`): fotoğraf yükler,
  PIN'ini değiştirir; ad soyad ve sınıf kodu salt okunur (6.32).
- **2026-12-24** · **Ortak projede iki öğrenci de düzenler, silmek izinle** (Fettah'ın isteği; `supabase/45_ortak_duzenle_sil.sql`, `js/ortak.js`,
  `js/ogrenci.js`, `js/site.js`): aynı anda çalışırlarsa kimse diğerinin işini ezmez (6.26).
- **2026-12-24** · **Telefonda öğrenci sekmeleri** (`css/site.css`): sıkışıp okunmayan üst sekmeler ikişerli dizilir (`.psekme`, 640 px ve altı).
- **2026-12-24** · **Ortak proje hemen iki portfolyoda** (Fettah'ın isteği; `supabase/44_ortak_proje_hemen.sql`, `js/ortak.js`): öğretmen onayı artık yalnız
  puan, not, rozet ve kazanımın arkadaşa geçmesi için gerekir (6.26).
- **2026-12-24** · **Konuyu işlendi yap düğmesi** (Fettah'ın isteği, `js/sinif.js`): yoklamayı kaydetmek şubeyi artık sonraki konuya geçirmez; öğretmen konu bitince
  düğmeye basar. Yoklama bölümünde şubenin şu anki konusu hazır seçili gelir.
- **2026-12-24** · **Öğretmenin çalışma şekli** (Fettah'ın isteği; `supabase/43_calisma_sekli.sql`): tam zamanlı ya da part time seçilir ve gösterilir (6.31).
- **2026-12-24** · **Tek öğretmen listesi** (Fettah'ın isteği; `supabase/42_tek_ogretmen_listesi.sql`, `js/hesap.js`, `js/idari.js`): site hesapları ile
  idari işlerdeki öğretmenler tek yerden yönetilir; gruplar ve toplantı saatleri adı listeden seçer (6.31).
- **2026-12-24** · **Öğretmen ekleme, düzenleme, silme** (Fettah'ın isteği; `supabase/41_ogretmen_yonetimi.sql`, `js/idari.js`, `js/hesap.js`,
  `js/denetim.js`): İdari işlerde öğretmen listesi ve ad birleştirme; site hesaplarında düzenleme ve kalıcı silme; ders seçerek ekleme ve
  şube öğretmeni değiştirme hatası düzeldi (6.31).
- **2026-12-24** · **İdari işler ayarlanabilir oldu, panel menüsü sadeleşti** (Fettah'ın isteği; `js/idari.js`, `js/hesap.js`, `js/site.js`,
  `supabase/40_idari_ayar.sql` aynı gün canlıda): Ayarlar bölümü, bütün bilgi evleri bir arada, grubun programını değiştirme, önceki yıldan
  kopyalama, uyarıdan düzeltme yerine gitme; iki sıralı panel menüsü, sol menüde İdari işler (6.0, 6.30).
- **2026-12-24** · **Dijital Dünya 101'in eksik 27 oturumu tamamlandı (1-9 ve 17-34)** (Fettah'ın isteği): her oturumda
  tahta sunumu (10 slayt), video, öğrenci sayfası, sitede çalışan atölye, konu kontrolü, defter metni, 60 dakikalık
  plan ve Oyun Atölyesi'nde hazır oyun. 34 oturumun tartışma soruları eklendi. Öğretmen notları ile sınav soruları depoda değildir; gizli dosyadan
  veritabanına yüklenir. Oturum durumlarını (hazır / sırada) koordinatör panelden değiştirir.
- **2026-12-24** · **Görev slaydı genişledi** (`css/site.css`): resimsiz görev slaydında adımlar dar
  sütun yerine geniş satıra yazılır.

- **2026-12-23** · **İdari işler** (Fettah'ın isteği; `js/idari.js`, `js/hesap.js`, `css/site.css`, `kaynak/build.py`,
  `supabase/39_idari_isler.sql` aynı gün canlıda): zümre panelinde kayıt, grup, sınav ve toplantı takibi (6.30).

- **2026-12-23** · **“Sıfırdan Zirveye” kitabı ve sunumu** (Fettah'ın isteği; `kaynak/kitap/`, `assets/kitap/`): 6.29.


- **2026-12-23** · Robotik Akademisi taslağı: birbirini hazırlayan üç seviye, 96 hafta, sarmal harita, yıllık planlar
  (yalnız zümre başkanı, 6.43).
- **2026-12-23** · **Oynat ve değerlendir düzeltmesi** (Fettah bildirdi; `scratch3/index.html`, `js/sc-oynat.js`, `js/ogrenci.js`):
  öğrenci projesi oynatıcıya yüklenmiyor, değerlendirme çıkmıyordu (6.6.2). Aynı düzeltme öğrencinin proje sayfası ve
  kaldığı yerden devam etmesi için de geçerli.

- **2026-12-23** · **Tasarım Odaklı Düşünme eksikleri** (Fettah'ın isteği; yeni `kaynak/tasarim10_data.py`, `kaynak/oyun_data.py`,
  `kaynak/data.py`, `kaynak/tasarim_video.py`, `css/site.css`): 34 oturum denetlendi. Oturum 10'a öğrenci sayfası (13 adım), hikâye ve
  Tinkercad videosu, 4 yıllık yol ve uyarlama; 11 ve 12'ye eksik notlar; 21 yeni hazır oyunla her oturuma en az bir oyun (toplam 40);
  katalogdaki araç adı oturumda kullanılan araçla aynı. Öğrenci sayfalarında alttan kesilen çizimler düzeldi (`.sart`).
  Tasarım 10-12 için 10'ar ek sınav sorusu ve Oturum 10 öğretmen notuna video sayfası Fettah'ın onayıyla canlı veritabanına eklendi (2026-12-23; içerik depoda yok).

- **2026-12-23** · **Klavye Kütüphanesi** (Fettah'ın isteği; `js/klavye.js`, `css/site.css`, `js/denetim.js`, `js/site.js`,
  `kaynak/build.py`, yeni `kaynak/klavye_data.py`, `klavye_konular.py`, `klavye_metin.json`, `klavye_uret.py`, `klavye.json`,
  `.github/workflows/yayin.yml`): klavye oyunları sayfası 12 kursluk kütüphaneye dönüştü (6.28).

- **2026-12-23** · **Oyun atölyesi** (Fettah'ın isteği; yeni `oyunlar.html`, `js/oyun.js`, `js/oyun-motor.js`, `css/oyun.css`,
  `kaynak/oyun_data.py`, `oyunlar.json`, `supabase/38_oyun_atolyesi.sql` (aynı gün canlıda), `kaynak/build.py` `build_oyunlar`,
  `js/site.js` sol menü "Oyunlar", `.github/workflows/yayin.yml`): bir içerik 8 oyunla oynanır; 19 hazır oyun herkese açık,
  öğretmenin kendi oyunları ve sonuçlar 38 ile (6.27).

- **2026-12-23** · **Arkadaşla yapılan proje, öğretmen onayıyla** (Fettah'ın isteği; yeni `supabase/37_proje_ortagi.sql` (aynı gün
  Fettah'ın onayıyla canlıda), yeni `js/ortak.js`, `js/ogrenci.js`, `js/sinif.js`, `js/ornek.js` `daIstekKutusu`, `js/site.js` `DA_ZIL_ISTEK`,
  `js/denetim.js`, `kaynak/build.py`, `css/site.css`): öğrenci projesini birlikte yaptığı arkadaşını seçer, öğretmen onaylarsa
  proje ikisinin olur (6.26).

- **2026-12-23** · **Örnek Scratch dosyası öğretmen izniyle iner** (Fettah'ın isteği; yeni `supabase/36_ornek_dosya_izni.sql`
  (canlıda), yeni `js/ornek.js`, `kaynak/build.py` `ornek_btn`, `ornek_panel`, `js/site.js` zil, `css/site.css`): öğrenci konu
  sayfasından izin ister, öğretmen Öğrenci mesajları'ndan verir; 36 örnek dosya siteden silindi, veritabanında durur (6.25).

- **2026-12-23** · **Öğrenci oturum süresini uyarıdan seçerek uzatır** (Fettah'ın isteği; `js/site.js` `daOgrSureUyar`,
  `js/ogrenci.js`, `css/site.css`, yeni `supabase/35_ogrenci_sure_uzat.sql`, aynı gün Fettah'ın onayıyla canlıda): 5 dakika kala çıkan uyarıda
  10, 20, 40 dakika seçenekleri; girişten en çok 120 dakika (6.19).

- **2026-12-23** · **Sol menü açılıp kapanır** (Fettah'ın isteği; `js/site.js` `daYanAcKapa`, `daYanDurum`, `css/site.css`):
  üst çubuktaki ☰ bilgisayarda da menüyü kapatıp açar, seçim tarayıcıda hatırlanır; Scratch sayfaları menü kapalıyken
  bütün genişliği kullanır (6.10).

- **2026-12-23** · **Yeni logo ve sade altbilgi** (Fettah'ın isteği; yeni `assets/logo/`, `kaynak/data.py` SITE, `kaynak/build.py`
  `simge()` ve `header()`, `js/site.js` `daYanCiz` ve `DA_ALTBILGI_HAZIR`, `css/site.css`, `scratch3/index.html`): Çocuk
  Üniversitesi simgesinin yerine Ders Atölyesi'nin kendi logosu, ilk kez sekme simgesi (6.24). Altbilgide yalnız "Ders Atölyesi"
  yazar, kurum adları kalktı (6.23). 32 aynı gün Fettah'ın onayıyla canlıda: footer panelden ayarlanır, karşılama
  yazısından belediyenin adı kalktı.

- **2026-12-22** · **Konu kaynakları öğrencinin konu sayfasında** (Fettah'ın isteği "Evet, öğrenci görsün"; yeni
  `supabase/33_ogrenci_konu_kaynaklari.sql` ve `supabase/functions/mufredat-dosya` (ikisi de canlıya onayla), yeni `js/kaynak.js`,
  `kaynak/build.py` `kaynak_panel`, `css/site.css`; 33 ve sunucu işlevi aynı gün Fettah'ın onayıyla canlıda): öğretmenin konuya eklediği video, resim, site ve uygulama bağlantıları kendi
  şubesindeki öğrencinin oturum sayfasında görünür; başka şubenin öğrencisi ve girişsiz ziyaretçi görmez (6.18.1). Deneme: yerel
  SQL 28 kontrol, sayfa 16 kontrol.

- **2026-12-22** · **Tahta kalemi yenilendi** (Fettah'ın isteği 2026-12-21; yeni `js/kalem.js`, `css/kalem.css`;
  `js/site.js` `initTools`, `kaynak/build.py` `surum`): kalınlık, renk paleti, yazı (tip, boy), hazır şekiller, elle
  çizileni otomatik düzeltme, taşıma, silgi, geri al (6.4.2). Deneme: düzeltme 14 biçim × 3 titreme × 200 örnek (az ve
  orta titremede %90 ve üstü doğru), arayüz 32 kontrol (dokunma, kalem, fare olayları taklidi). Veritabanı değişmedi.

- **2026-12-22** · **Altbilgi ve logo ayarı** (Fettah'ın isteği 2026-12-21; `supabase/32_altbilgi.sql` (2026-12-23'te canlıda),
  `js/altbilgi.js`, `js/site.js` `daAltbilgi*`, `js/hesap.js` `bolumAltbilgi`, `css/site.css`, `kaynak/build.py`): yazılım
  geliştirici altbilgiye logo, yazı ve bağlantı koyar (6.23). 32 canlı değilken site hazır altbilgiyle çalışır, panelde
  "henüz kurulmadı" yazar. Deneme: yerel Postgres 47/47 (5.4); Node'da küçük DOM taklidiyle 31/31 (hazır hâl, önbellek, ağ
  yok, zararlı yazı/adres, logo yükleme/değiştirme/kaldırma, hata olunca geri alma, gizleme, sıfırlama). Gerçek tarayıcıda görsel
  deneme yapılamadı (bu ortamda tarayıcı yok).

- **2026-12-22** · **Tahtada süre, kura ve kalem öğrencide hiç görünmez** (Fettah'ın isteği 2026-12-21; `js/site.js`
  `daTahtaAracGorur`, `personelAraclari`): 6.4.1. Önceden süre herkesteydi; kura ve kalem de Şef'in Öğrenci rolünde,
  ortak bilgisayarda öğretmen oturumu açık kalınca ve sayfa ilk açılırken görünebiliyordu. Deneme: 9 giriş durumu,
  tahta ve adım sayfası (18 kontrol). Veritabanı değişmedi.

- **2026-12-22** · **Altbilgi logosu ve belediye adı kaldırıldı** (Fettah'ın isteği 2026-12-21): altbilgide logo yok,
  yalnız `SITE["subtitle"]` ("Çocuk Üniversitesi ve Bilgi Evleri"); sol menünün üstünde yalnız "Ders Atölyesi". Belediyenin adı
  `kaynak/data.py`, `js/site.js`, `README.md` ve `16_tanitim.sql` başlangıç metninden çıkarıldı; yeni metinlere yazılmaz.
  Üst çubuk ve menüdeki Çocuk Üniversitesi simgesi durur. Ders içeriğindeki ilçe adı (Tasarım 25) ve "belediye başkanı olsan"
  sorusu (Tasarım 23) konunun parçasıdır, değişmedi.

- **2026-12-21** · **Öğretmen müfredatı, konu kaynakları, öğretmen soruları, işledim tiki; Rolüm açılır menü ve Şef'in
  Öğrenci rolü** (Fettah'ın isteği 2026-12-21; `supabase/30_ogretmen_mufredati.sql` (Fettah onayıyla canlıda, 2026-12-22), `js/mufredat.js`,
  `js/site.js` (`daYanCiz` Rolüm, `daYanRolKapat`, `daOgrRolSec`, `daGorunumKapat`), `css/site.css`, `kaynak/sinav_sql.py`):
  6.18 Benim müfredatım / kaynaklar / sorularım / işledim tiki, 6.20 öğretmen soruları, 6.1 ve 6.13 Rolüm ve Öğrenci rolü.
  Deneme: yerel Postgres 77/77 (5.4); jsdom ile müfredat sayfası 24/24 (kendi müfredatı oluşturma, tik/kaldırma, ek konu
  anahtarı, YouTube reddi ve kaydı, resim yükleme + imzalı önizleme, ek konuya kaynak, soru ekleme ve şık sıkıştırma) ve
  sol menü 15/15 (tek rollü Şef'te Rolüm, aç/kapa, dışarı tık ve Esc, Öğrenci penceresi kurum → şube → öğrenci, görünüm ve
  dönüş adresi, Şef olmayanda Öğrenci yok, tek rollü öğretmende Rolüm yok).

- **2026-12-21** · **Tahta süre sayacı düzeltmesi** (öğrenci önerisi, istek ve öneri kutusu, klavye.html): sayaç
  60 dakikadan sonra saate geçmiyor, 99 dakikadan sonra 00'a dönüyordu. `js/site.js` `fmt` artık 1 saat ve üstünü
  `1:05:00` gibi yazar; "+1 dk" 9:59:59'da durur; `css/site.css` `.tpanel.uzun` uzun süreyi sığdırır. Veritabanı değişmedi.

- **2026-12-21** · **Çevrimiçi öğrenci, mesaj güvenliği, zümre denetimi, takvim penceresi, Scratch görünümü, Scratch
  Sayfam, mobil menüler** (Fettah'ın isteği 2026-12-21; `supabase/29_cevrimici_mesaj_guvenligi.sql` (Fettah onayıyla canlıda),
  `js/site.js`, `js/mesaj.js`, `js/hesap.js`, `js/ogrenci.js`, `js/blok.js`, `css/blok.css`, `css/site.css`,
  `kaynak/build.py` `build_blok`): 6.21 çevrimiçi ve süzgeç, 6.7.1 öğrenciler arası mesajı yalnız zümre başkanı
  denetler, 6.22 Scratch Sayfam / proje sayfası / ek öğrenme, 6.6.1 yeni atölye görünümü ve oynatıcı, 6.8 telefon.
  **Hata**: akademik takvimde güne basınca açılan pencerede hiçbir şey yapılamıyordu; pencere ile arkasındaki koyu
  örtü kardeş öğelerdi, örtü (z-index 1000) pencerenin üstünü kapatıyor, her tıklama örtüye gidip pencereyi
  kapatıyordu. Pencere örtünün içine alındı, örtü yalnız boş yerine tıklanınca kapanır (`data-tk-ort`). Zümre başkanı
  (`zumre_gor`) takvimde tam yetkili (ekran + 29). Supabase güvenlik denetiminin iki bulgusu (arama yolu sabit
  olmayan `ogrenci_adi`, `sinav_bitmis`) 29'da düzeltildi. Deneme: yerel Postgres 60/60; jsdom ile panel (takvim
  penceresi, çevrimiçi, denetim) 15/15, portfolyo (Scratch Sayfam, proje sayfası, not kaydı, ek öğrenme, çevrimiçi
  arkadaş, engellenen mesaj) 21/21, mesajlar (öğretmen / zümre / şubesiz zümre / yetkisiz) 9/9; 27 sayfa çalışma
  hatasız açıldı.

- **2026-12-21** · **Konu sınavı: her konuya Kahoot gibi sınav** (Fettah'ın isteği 2026-12-20, "Uygula" onayı 2026-12-21;
  `supabase/28_konu_sinavi.sql`, `js/sinav.js`, `sinav.html`, `kaynak/sinav_sql.py`, `kaynak/build.py` `sinav_kutu`/`build_sinav`,
  `js/sinif.js` Konu sınavı sekmesi, `js/takip.js` Konu sınavı sekmesi, `js/ogrenci.js` Konu sınavlarım kartı, `css/site.css` `.ks-*`):
  öğrenci işlenen konunun sonunda süreli, puanlı, dört renkli şıklı sınava girer; cevap anahtarı yalnız veritabanında, puan ve süre
  sunucuda; öğretmen ve yönetici ilk deneme yüzdesini ve en çok yanlış yapılan soruları görür, öğretmen soruları tahtada oynatır.
  73 konu, 1017 soru (Kahoot olmayan 38 konuya 10'ar soru yazıldı, gizli). Ayrıntı 6.20, deneme 5.4.
  Ek (aynı gün, Fettah'ın "Evet" onayı): robotik-8, 10, 11, 13'te "çelişen sayı" sanılan değerler iki ayrı oyuna ait çıktı
  (ana etkinlik: ok ±4, Süre 30, elma y 170, oyuncu x 160; örnek proje, öğretmenin .sb2 dosyalarıyla aynı: ok ±5, Kalan Süre 15,
  elma y 180, Yeşil Top x 203). Sayfa içeriği doğru, değiştirilmedi. Bu dört konuda sayı geçen sorulara oyunun adı eklendi, ana
  etkinlikten 4'er soru yazıldı; canlıda 73 konu, 1033 soru (md5 gizli `28_sinav_sorulari.sql` ile aynı).

- **2026-12-20** · **Tasarım Oturum 9: Eskiz: Fikrimizi Çizerek Anlatmak** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (eskiz, kılavuz çizgileri, etiket ve ok, yakın plan),
  45 sn "Defne Eskiz Çiziyor" videosu, tahtada sınıfla adım adım örnek eskiz, kâğıt yerine Paint'te 8. haftada seçilen
  "çantaya bağlı uzayan anahtarlık" eskizi (`_eskiz09`, `_yay09`; açık gri kılavuz, siyah kalın ana çizgi, zikzak ip, ok,
  etiket, yakın plan; 10 adımlı öğrenci sayfası + 45 sn Paint videosu), konu kontrolü, defter metni. Böylece 1-9 tamam;
  10. oturumdan sonra Tinkercad başlar.

- **2026-12-20** · **Tasarım Oturum 8: Fikir Seçmek: Karar Matrisi** (`kaynak/tasarim_data.py`, `kaynak/tasarim_video.py`,
  `kaynak/anlama_data.py`): tahta akışı (fikir seçmek, ölçüt: işe yarar / yapılabilir / ucuz, 1-3 puanlı karar matrisi,
  nokta oylaması), 45 sn "Emre Karar Veriyor" videosu, tahtada 7. haftanın anahtar çözümleriyle karar matrisi (ip 8, askı 7,
  zil 5) ve Mentimeter yerine parmak kaldırarak nokta oylaması, Paint'te karar matrisi (`_karar08`, `_yildiz`, `_pasta`,
  `_noktalar`, `_OLCUT08`, `_KARAR08`, `_OY08`; tablo, puan, toplam, yıldız; 10 adımlı öğrenci sayfası + 45 sn Paint videosu),
  konu kontrolü, defter metni.

- **2026-12-20** · **Tasarım Oturum 7: Bir Probleme Birden Fazla Çözüm Üretmek** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (yağmurda ıslanmamak örneği, tek problem çok çözüm,
  nesne/yer/alışkanlık yönleri, çözüm matrisi, artı ve eksi), 45 sn "Emre'nin Kayıp Anahtarı" videosu, tahtada "anahtar
  kayboluyor" için üç çözümlü matris, Paint'te üç sütunlu çözüm matrisi (`_cozum07`, `_matris07`, `_COZUM07`, `_yagmur07`;
  Shift ile üçe bölme, çizim, yeşil artı ve kırmızı eksi; 10 adımlı öğrenci sayfası + 45 sn Paint videosu), konu kontrolü,
  defter metni. 6. oturumla aynı haftada işlendiği uyarlama notunda yazılı; zil/askı/ip çözümleri 8. haftada puanlanır.

- **2026-12-20** · **Tasarım Oturum 6: SCAMPER ile Yaratıcı Düşünme** (`kaynak/tasarim_data.py`, `kaynak/tasarim_video.py`,
  `kaynak/anlama_data.py`): tahta akışı (SCAMPER, S Yer değiştir, C Birleştir, A Uyarla), 45 sn "Zeynep'in Hibrit Nesnesi"
  videosu, kart ya da zar yerine 1-6 arası sayılarla tahtadaki iki listeden kura yapılan "Nesne Hibritleri" etkinliği,
  Paint'te hibrit nesne (`_sems`, `_fener`, `_hibrit06`, `_harf`, `_SCAMPER`, `_KURA06`; çiz, Seç ile taşı, Döndür; 10
  adımlı öğrenci sayfası + 45 sn Paint videosu), konu kontrolü, defter metni. 7. oturumla aynı haftada işlendiği
  uyarlama notunda yazılı.

- **2026-12-20** · **Öğrenci: 50 dakikalık oturum, tahtada kura/kalem yok, yalnız kendi dersi** (`js/site.js`,
  `js/ogrenci.js`, `css/site.css`, `supabase/27_ogrenci_oturum_50dk.sql`): öğrenci girişi 50 dakika sonra kendiliğinden
  kapanır, 5 dakika kala uyarı (6.19); Kura ve Kalem yalnız personelde, Süre herkeste (6.4.1); öğrenci ana sayfada
  yalnız kendisine tanımlı dersi görür, başka dersin ders/oturum/tahta/adım sayfasında "Bu ders senin dersin değil"
  (6.0). 27 Fettah'ın onayıyla canlıya uygulandı (açık oturum yoktu; varsayılan 50 dakika doğrulandı).

- **2026-12-20** · **Tasarım Oturum 5: Beyin Fırtınası: Çılgın Fikirler Dünyası** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı ("Uçan Ayakkabı" ısınması, beyin fırtınası, önce çok
  fikir, dört altın kural, fikirleri gruplamak), 45 sn "Can'ın Alarm Sorunu" videosu, Post-it Fırtınası yerine tahtada
  "okula geç kalmayı engelleyen çılgın alarm" fikirleri ve Mekanik/Dijital/Eğlenceli gruplaması, Padlet yerine Paint'te
  dijital yapışkan notlar (`_not`, `_gruplar05`, `_FIKIR05`, `_KURAL05`, `_kanatli`, `_bulut`, `_ampul`; Shift ile kare,
  kova, metin, Seç + Ctrl+C/V; 10 adımlı öğrenci sayfası + 45 sn Paint videosu), konu kontrolü, defter metni.

- **2026-12-20** · **Tasarım Oturum 4: Empati Kurmak: Başkasının Ayakkabılarıyla Yürümek** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (empati, kullanıcı, empati haritası, açık uçlu soru
  ve dinlemek), 45 sn "Mert'in Alçılı Günü" videosu, "Bir Gün Onun Yerinde Olsaydım" canlandırması ve tahtada empati
  haritası, malzeme gerektiren eldiven deneyi yerine bilgisayarı tek elle kullanma deneyimi, Paint'te Shift ile dört
  bölme, konuşma balonu ve empati haritası (`_alcili`, `_canta`, `_EMPATI04`; `_empati_harita` 27. haftayla ortak; 10
  adımlı öğrenci sayfası + 45 sn Paint videosu), konu kontrolü, defter metni. Mentimeter yerine tahta ve Paint.

- **2026-12-20** · **Tasarım Oturum 3: Problemi Fark Etmek: Problem Avcıları İş Başında** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (tasarım odaklı düşünmenin 5 adımı, problem, gözlem,
  kim/nerede/ne zaman/neden), 45 sn "Mert Problem Avında" videosu, sınıfta yerinden kalkmadan iki dakikalık gözlem ve
  tahtada problem listesi (Problem Avı yürüyüşü yapılmadığı için gözlem sınıf içinde; günlük hayattan problemler sözlü
  eklenir, deftere yazılmaz), Paint'te problemi çizip kırmızı daireyle işaretleme ve dört soruyu yazma (`_tahta_sahne`,
  `_ADIM5`; 10 adımlı öğrenci sayfası + 45 sn Paint videosu), konu kontrolü, defter metni. Öğretmen notu gizli dosyada.

- **2026-12-20** · **Tasarım Oturum 2: İyi Tasarım Nedir? (Kullanılabilirlik ve Estetik)** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (kullanılabilirlik, ergonomi, estetik, tasarım
  çeşitleri; “İTİNİZ” yazan kollu kapı, köşeli ve kavisli fare, kulpsuz fincan), 45 sn "Mert'in Dedektif Günü" videosu,
  tahtada Ürün Dedektifleri tablosu (kolay mı, vücuda uygun mu, göze hoş mu), Paint'te kulpsuz fincanı çizip boyama,
  Seç + Ctrl + C/V ile kopyalayıp kulp ekleme, önce/sonra etiketi (`_kapi`, `_fincan`, `_fare`, `_cesitler`; 10 adımlı
  öğrenci sayfası + 45 sn Paint videosu), konu kontrolü, defter metni. Canva yerine Paint. Öğretmen notu gizli dosyada.

- **2026-12-20** · **Tasarım Oturum 1: Tasarım Nedir? Günlük Yaşamda Tasarım İzleri** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): 1-9. haftalar Tinkercad'den önce geldiği için bilgisayar görevi
  Windows Paint ile (hesap ve internet gerekmez; `_paint` pencere çizimi, `_paint_ac`, `_kaydet`; öğrenci videosu
  `assets/tasarim-N-paint.mp4`, `tasarim_video.py` 10'dan küçük haftalarda bu adı yazar; öğrenci sayfası 10 adım).
  Tahta akışı (tasarım, doğal ve tasarlanmış, tasarım izi, tasarımcı gibi bakmak; açılmayan şişe ve kırık kalem),
  45 sn "Mert ve Açılmayan Şişe" videosu, tahtada "Etrafımdaki Tasarımlar" tablosu, Paint'te bir eşyayı şekillerle
  çizip tasarım izini okla ve yazıyla gösterme, PNG kaydetme, konu kontrolü, defter metni. Yıllık plandaki Canva
  yerine Paint. Öğretmen notu gizli dosyada ve veritabanında (8).

- **2026-12-20** · **Tasarım Oturum 34: Tasarım Fuarı ve Portfolyo Sunumu** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (tasarım fuarı ve stant, patlatılmış görünüm,
  portfolyo, ziyaretçi geri bildirimi ve yansıtma; 17. haftanın geri bildirim matrisi ziyaretçi kartı olur), 45 sn
  "Mert'in Tasarım Fuarı" videosu, Tinkercad'de "Buyuk Proje - Parcalar": v2 yapıştırılır, Ungroup, bardak + iç Hole +
  süzgeç deliği + oyuk kutusu yeniden Group, plaka ~40, kollar ve numara ~80 arkaya, numara 30 yukarı, Text ile 1-4,
  Win + Shift + S ile "parcalar" görüntüsü; A4'ten dört sayfalık portfolyo (kapak, süreç, prototip ve test,
  öğrendiklerim), stant ve dört bölmeli ziyaretçi kartı, A/B gruplu fuar (10 + 10 dk), "v3 fikri" ve yıl
  değerlendirmesi (`_patlat`, `_sayfa`, `_stant`; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü,
  defter metni. Yıllık plandaki Book Creator yerine portfolyo A4 kitapçık. 33. haftanın açılışındaki hafta sayısı
  düzeltildi (sekiz hafta). Öğretmen notu gizli dosyada ve veritabanında (8).

- **2026-12-20** · **Tasarım Oturum 33: Sunum Hazırlıkları** (`kaynak/tasarim_data.py`, `kaynak/tasarim_video.py`,
  `kaynak/anlama_data.py`): tahta akışı (sunumun hikâyesi: sorun, kullanıcı, çözüm, test, sonuç; görsel kanıt ve doğru
  açı; poster düzeni; prova ve sorulara hazırlık; 15. haftanın asansör konuşmasına bağlanır), 45 sn "Mert Sunuma
  Hazırlanıyor" videosu, A4 beş kutulu sunum planı, Tinkercad'de "Buyuk Proje - Sunum" sahnesi (v1, v2 ve termos
  kopyalanır, sıra kenarı Box 200 × 100 × 25, 109 yukarı), Text etiketleri (yükseklik 2), açı seçimi, Win + Shift + S
  ile üç ekran görüntüsü (sunum-1/2/3; olmazsa PrtSc + Paint), A4 poster, bir dakikalık konuşma metni, süre tutarak
  prova ve iki soruya cevap (`_poster`, `_kronometre`, `_HIKAYE33`; 13 adımlı öğrenci sayfası + 45 sn Tinkercad
  videosu), konu kontrolü, defter metni. Yıllık plandaki Canva yerine poster A4'e elle; görseller ekran alıntısıyla.
  Öğretmen notu gizli dosyada ve veritabanında (8).

- **2026-12-20** · **Tasarım Oturum 32: Tasarımı Geliştirme (İterasyon)** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (değişiklik zinciri, Hole kutuyla oyuk, yeniden
  test, ne zaman durulur; 19. ve 20. haftaya bağlanır), 45 sn "Mert'in v2'si" videosu, A4 değişiklik zinciri tablosu,
  Tinkercad'de v1'in kopyası + Ungroup, bardak ve iç Hole 70 → 100, plaka 110 → 140, kollar ve numara 30 yukarı
  (73 → 103, 104 → 134), parmak oyuğu Box 30 × 10 × 40 Hole (60 yukarı), Group, üç şişe ve kelepçeyle yeniden test,
  v1/v2 test tablosu, sürüm notu (`_zincir`, `_surum_tablo`; `_test_yan` artık v2, oyuk ve tabandan yatma çizer;
  13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü, defter metni. Yıllık planda araç yok;
  Tinkercad'e uyarlandı. Öğretmen notu gizli dosyada ve veritabanında (8).

- **2026-12-20** · **Tasarım Oturum 31: Test Etme ve İlk Geri Bildirimler** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (test planı: soru + geçme ölçütü, sayıyla test,
  en zor durum, bulgudan karara; 16. haftanın kullanıcı testine ve 17. haftanın geri bildirim matrisine bağlanır),
  45 sn "Mert Test Ediyor" videosu, Tinkercad'de prototipin üç kopyası ve üç şişeyle (65 × 200, 75 × 250, 85 × 260)
  sığma testi (TOP), Ruler ile üçte bir kuralı (200 → 67 ✓, 250 → 83 ✗, 260 → 87 ✗; bardak 70), üstten parmak
  testi (boşluk 2,5 mm), yeşil/kırmızı işaretleme, A4 test tablosu, arkadaşla geri bildirim matrisi ve v2 listesi
  (`_test_yan`, `_parmak_ust`; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü, defter metni.
  Yıllık plandaki Canva yerine tablo ve matris A4'e uyarlandı. Öğretmen notu gizli dosyada ve veritabanında (8).

- **2026-12-20** · **Tasarım Oturum 30: Prototip Üretimi: Detaylar ve İşlevsellik** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (işlev, kelepçe ve ölçü, ayrıntılar, kolay ve
  güvenli kullanım), 45 sn "Her Parçanın Bir İşi Var" videosu, A4 parça-işlev tablosu, Tinkercad'de "Buyuk Proje -
  Prototip" üstüne sıra kenarı Box 200 × 100 × 25 (79 yukarı), kelepçe kolları Box 40 × 40 × 6 (73 ve 104 yukarı,
  arası 25), süzgeç deliği Cylinder 8 Hole, sıra numarası Text (yükseklik 3, 110 yukarı), Radius 2, Group ve termosla
  takılı hâli (`_yuva` artık `sise` ile şişeyi bardağın içinde çizer; 13 adımlı öğrenci sayfası + 45 sn Tinkercad
  videosu), konu kontrolü, defter metni. Yıllık planda araç yok; Tinkercad'e uyarlandı. Öğretmen notu gizli
  dosyada ve veritabanında (8). Aynı gün 13-29'un öğretmen notları da veritabanına yüklendi.

- **2026-12-20** · **Tasarım Oturum 29: Prototip Üretimi: Gövde ve İskelet** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (prototip, gövde ve iskelet, Hole ile içi boş
  şekil, pay), 45 sn "Mert'in Prototipi" videosu, A4 ölçülü plan (önden, yandan), Tinkercad'de "Buyuk Proje -
  Prototip": bardak Cylinder 100 × 70, iç boşluk Cylinder 90 Hole (4 yukarı), Align + Group, arka plaka Box
  40 × 6 × 110, termosun yapıştırılıp üstten denenmesi (`_yuva`: önden/yandan/üstten, v1/v2, kelepçe, delik, numara,
  oyuk, sıra seçenekleri; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), plan karşılaştırma ve prototip
  günlüğü, konu kontrolü, defter metni. Yıllık planda araç yok; Tinkercad'e uyarlandı. Öğretmen notu gizli
  dosyada (8).

- **2026-12-20** · **Tasarım Oturum 28: Çözüm Fikri ve Eskizler** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (çok fikir, eskiz, puanla seçme / karar matrisi,
  3B taslak), 45 sn "Mert'in Üç Fikri" videosu, A4'te üç etiketli eskiz ve puan tablosu (0-1-2), Tinkercad'de
  "Buyuk Proje - Fikirler" tasarımında gerçek ölçülü üç hızlı taslak (A kenar askısı, B ağır tabanlı stand, C monitör
  arkası cep; `_taslak28`, `_puan_tablo`, `_eskiz_kagit`), termosun Kullanici tasarımından Ctrl + C / Ctrl + V ile
  getirilmesi, seçilen taslağın yeşile boyanması (13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu
  kontrolü, defter metni. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 27: Kullanıcı Araştırması ve Empati Haritası** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (kullanıcı araştırması, açık uçlu soru, empati
  haritası, kullanıcı ölçüleri), 45 sn "Mert Soruyor" videosu, ikili görüşme ve ölçü (cetvel ya da A4'ün 21 cm'lik
  kenarı), Tinkercad'de gerçek ölçü (1 birim = 1 mm): örnek şişeler pet Ø65×200, matara Ø75×250, termos Ø85×260
  ve sıra kenarı Box 200×100×25, Ruler ile kontrol (`_sise_on`, `_empati_harita`; 13 adımlı öğrenci sayfası + 45 sn
  Tinkercad videosu), A4 empati haritası ve ihtiyaç listesi, konu kontrolü, defter metni. Miro yerine A4 ve
  Tinkercad. Ölçüler örnek olarak verildi; öğrenci kendi sınıfında ölçer. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 26: Proje Seçimi ve Problem Tanımı** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): Büyük Tasarım Projesi (26-34) başladı. Örnek proje
  boyunca aynı: bilgisayar sınıfında su şişeleri (kullanıcı: sınıf arkadaşları); öğrenciler kendi sorununu seçer,
  adımlar yöntemi örnek üzerinden gösterir. Tahta akışı (dokuz haftalık yol, büyük proje, proje alanı, problem
  tanımı, "Nasıl yapabiliriz?"), 45 sn "Mert'in Şişesi" videosu, A4 proje kartı ve Tinkercad'de önden sorun sahnesi
  (`_masa_on`: tabla, ayaklar, monitör, klavye, fare, iki şişe, uyarı konisi; tasarım adı "Buyuk Proje - Sorun";
  13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü, defter metni. Padlet yerine A4 ve Tinkercad.
  Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 25: Küçükçekmece İçin Tasarım Fikirleri** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (yerel tasarım, sorun avı, fikir kartı,
  etki-kolaylık sıralaması), 45 sn "Ayşe Nine'nin Durağı" videosu, A4 fikir kartı ve Tinkercad'de önden otobüs
  durağı: bugünkü durak (direk + tabela, Text ile DURAK) ve yeni durak (çatı, bank, arka panel ve bilgi panosu,
  Wedge rampa, çöp kutusu; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), ihtiyaç-parça eşlemesi, konu
  kontrolü, defter metni. Miro yerine A4 ve Tinkercad. İlçeye özgü doğrulanmamış bilgi kullanılmadı. Öğretmen
  notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 24: Geleceğin Okulu Nasıl Olmalı?** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (hayal ve ihtiyaç, esnek sınıf, öğrenme
  köşeleri, doğa ve ışık), 45 sn "Sınıfımızın Hayali" videosu, Tinkercad'de üstten sınıf planı: bugünkü sınıf
  (Ctrl + D tekrarıyla sıralar) ve geleceğin sınıfı (grup masaları, okuma köşesi, bitkiler, proje masası; 13
  adımlı öğrenci sayfası + 45 sn Tinkercad videosu), A4 ihtiyaç tablosu, konu kontrolü, defter metni. Miro
  yerine A4 ve Tinkercad. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 23: Çocuk Dostu Şehir Tasarımı** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (çocuk dostu şehir, güvenli yol, oyun ve yeşil
  alan, çocuğa sor), 45 sn "Mahallemizin Sokağı" videosu, Tinkercad'de üstten sokak modeli: v1 (arabalar
  kaldırımda) ve çocuk dostu v2 (arabaları silme, Ctrl + D tekrarıyla yaya geçidi, kasis, Cylinder + Sphere
  ağaç, otoparktan park; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), A4 "çocuk gözüyle" tablosu,
  konu kontrolü, defter metni. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 22: Çevre Dostu Tasarım ve Sürdürülebilirlik** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (ürünün yaşam döngüsü, az malzeme, sök-tamir
  et-değiştir, uzun ömür), 45 sn "Defne'nin Kitap Desteği" videosu, Tinkercad'de dolu, tek parça kitap desteği ve
  çevre dostu v2 (Box Hole pencereler, tabanda delik + duvar altında pim ile geçme, Ungroup, kalem oluğu, D ile
  takma; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), A4 çevre tablosu, konu kontrolü, defter metni.
  14. haftanın geri dönüşüm konusunu tekrar etmez. Canva yerine Tinkercad. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 21: Engelsiz Yaşam ve Evrensel Tasarım** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (engel çevrededir, evrensel tasarım,
  farklı kullanıcılar, "kim kullanamaz?"), 45 sn "Okulun Kapısı" videosu, Tinkercad'de basamaklı girişin v1'i ve
  herkes için v2 (Wedge ile rampa, gerekirse Mirror; sarı yön şeridi; geniş ve zıt renkli kapı; 13 adımlı
  öğrenci sayfası + 45 sn Tinkercad videosu), A4 kullanıcı tablosu, konu kontrolü, defter metni. Canva yerine
  Tinkercad. Rampa eğimi için ölçü verilmedi; öğretmen notunda modelin gerçek rampadan dik olduğu söylenir.
  Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 20: İkinci Nesil Prototip (v2.0) ve Nihai İnceleme** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (ikinci nesil, her değişiklik bir sorunu
  çözer, kontrol listesiyle nihai inceleme, önce-sonra), 45 sn "Ece'nin Anahtarlığı" videosu, Tinkercad'de
  anahtarlığın v1'i ve üç kullanıcı notuna göre v2.0 (tırnak, Box Hole askı yuvası, renkli kancalar,
  Multicolor ile Group; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), A4 önce-sonra kartı, konu
  kontrolü, defter metni. Book Creator yerine A4. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 19: Ürünü Geliştirmek (İterasyon)** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (iterasyon döngüsü, sürümleri saklamak,
  bir seferde bir değişiklik, sürüm notu), 45 sn "Deniz'in Kapı Tabelası" videosu, Tinkercad'de kapı
  tabelasının v1-v2-v3 sürümleri yan yana (Ctrl + A, Ctrl + D, Shift + ok; v2 yalnız yazı, v3 yalnız asma
  deliği; 13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), A4 sürüm tablosu, konu kontrolü, defter metni.
  Padlet yerine A4. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 18: Hataları Görmek: Hata Benim Dostumdur** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (hata bir bilgidir, erken hata kolay
  düzeltilir, ne-nerede-neden, düzelt ve yeniden dene), 45 sn "Can'ın Taburesi" videosu, Tinkercad'de bilerek
  üç hatalı tarifle tabure ve hata avı (kısa bacak → 40, havadaki bacak → D tuşu, dışarıdaki bacak → Align;
  13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü, defter metni. Öğretmen notu gizli
  dosyada (8); 17. haftanın Kahoot doğru cevap yerleri de karıştırıldı.

- **2026-12-20** · **Tasarım Oturum 17: Geri Bildirim Almak: Geri Bildirim Matrisi** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (geri bildirim, dört bölmeli matris, nazik ve
  somut, dinle-savunma yapma), 45 sn "Elif'in Geri Bildirimi" videosu, A4'te ikili matris ve bir geri bildirime
  göre Tinkercad'de geliştirme (örnek: üç kutudan kulp; 12 adımlı öğrenci sayfası + 45 sn Tinkercad videosu),
  konu kontrolü, defter metni. Padlet yerine A4. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 16: Ürünü Test Etmek: Kullanıcı Deneyimi Gözlemi** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (test etmek, kullanıcı, gözlem, görev ver
  ve not al), 45 sn "Zeynep'in Kullanıcı Testi" videosu, Tinkercad'de kalemliği gerçek ölçülerdeki kalem, silgi
  ve cetvel modelleriyle sığma testi ve ikili kullanıcı testi (12 adımlı öğrenci sayfası + 45 sn Tinkercad
  videosu), konu kontrolü, defter metni. Mentimeter anketi yerine ikili gözlem ve kâğıda not. Öğretmen notu
  gizli dosyada (8).

- **2026-12-20** · **Tasarım Oturum 15: İlk Prototip Sunumu: Asansör Konuşması** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (prototip sunumu, asansör konuşması, sorun-
  çözüm-neden iyi, göster ve anlat), 45 sn "Can'ın Sunumu" videosu, Tinkercad'de prototipe kaide ve Text ile
  isim (13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), yarım dakikalık ikili prova, konu kontrolü,
  defter metni. Yıllık plandaki Mentimeter yerine sözlü sunum ve Kahoot. Öğretmen notu gizli dosyada (8).

- **2026-12-20** · **Müfredat modülü** (`supabase/26_mufredat.sql` canlıda, `js/mufredat.js`,
  `mufredat.html`, `kaynak/build.py` `build_mufredat`, `css/site.css` `.mf-*`, `js/site.js` sol menü ve
  `DA_OGRETMEN_YETKI`, `daTakvimMetin`, `js/plan.js` ve `js/sinif.js` ek hafta ve kurum başlığı): Fettah'ın
  isteğiyle kuruma özel haftalık müfredat; öğretmen verdiği dersi, zümre başkanı kurum seçip bütün dersleri
  düzenler; hafta ekle/sil/değiştir/sırala/aç-kapat; plan ve şube ilerlemesi bu listeye göre (6.18).
  Aynı gün: Sınıflarım › Ders bitti ve Şubenin haftası seçicisi kurum müfredatının sırasını gösterir (veritabanı
  değişikliği yok).

- **2026-12-20** · **Tasarım Oturum 14: Geri Dönüştürülebilir Malzemelerle Sürdürülebilir Tasarım**
  (`kaynak/tasarim_data.py`, `kaynak/tasarim_video.py`, `kaynak/anlama_data.py`): tahta akışı (atık ve geri
  dönüşüm, yeniden kullanım, azalt-yeniden kullan-geri dönüştür sırası, sürdürülebilir tasarım), 45 sn
  "Elif'in Saksısı" videosu, Tinkercad'de pet şişe modelleyip Hole ve Align ile kesip oyarak saksıya çevirme
  (13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü, defter metni. Sınıfta atık malzeme ve
  makas olmadığı için saksı dijital modeldir. Öğretmen notu gizli dosyada, veritabanına yüklenmedi (8).

- **2026-12-20** · **Tasarım Oturum 13: LEGO ve Yapı Blokları ile Modüler Tasarım** (`kaynak/tasarim_data.py`,
  `kaynak/tasarim_video.py`, `kaynak/video_uret.py`, `kaynak/anlama_data.py`, `kaynak/build.py` oturum sayfasında
  "Uyarlama" satırı): tahta akışı (modül, standart ölçü, çıkıntı-yuva bağlantısı, modülerin gücü), 45 sn
  altyazılı hikâye videosu, Tinkercad'de kendi yapı bloğunu tasarlayıp Ctrl + D ile çoğaltarak merdiven kurma
  (12 adımlı öğrenci sayfası + 45 sn Tinkercad videosu), konu kontrolü (3 alt konu), sınıf defteri metni.
  Sınıfta LEGO olmadığı için bloklar Tinkercad'de tasarlanır. Araç sütunu "—" yerine Tinkercad.
  Öğretmen notu ve 20 Kahoot sorusu gizli dosyada, veritabanına yüklenmedi (8).

- **2026-12-19** · **Konu kontrolü: öğrenci öğrenene kadar** (`supabase/25_konu_anlama.sql` canlıda,
  `js/anlama.js`, `kaynak/anlama_data.py`, `anlama.json`, `kaynak/build.py` öğrenci sayfası son kartı ve oturum
  sayfası bölümü, `js/sinif.js` ve `js/takip.js` "Konu kontrolü" sekmeleri, `js/ogrenci.js` "Konu kontrolüm"
  kartı, `js/site.js` `daSigdir`, `css/site.css` `.anl-*`, yayın akışı `anlama.json`'u da yazar): öğrenci
  konunun sonunda her kısım için anladım / anlamadım der; anlamadığı kısmın ayrıntılı açıklamasını, örneğini
  ve kontrol sorusunu görür, doğru yanıtlayınca "öğrendim" der, öğrenemezse daha basit anlatım gelir; hepsi
  bitince "Aferin". Öğretmen ve yönetici kimin neyi anlamadığını görür (6.17).

- **2026-12-19** · **Kaçırılan konu, aynı haftada iki oturum, şube içi mesaj**
  (`supabase/24_yoklama_konu_arkadas_mesaj.sql` canlıda, eski yoklamalara da işlendi, `js/sinif.js`, `js/ogrenci.js`,
  `js/mesaj.js`, `js/site.js`, `css/site.css`): derse gelmeyen öğrencinin o konusu kendiliğinden
  "henüz değil" olur; öğretmen bir gün ya da haftada iki oturumun yoklamasını ayrı ayrı alır,
  yanlış ders kaydını silebilir; öğrenci işlenen ve kaçırdığı konuları görür; öğrenciler kendi
  şubesindeki arkadaşlarıyla yazışır, öğretmen bu mesajları görür ve uygunsuz olanı kaldırır
  (6.3, 6.7.1, 6.16).

- **2026-12-19** · **Yönetici ders takibi** (`supabase/23_yonetici_takip.sql` canlıda,
  `takip.html`, `js/takip.js`, `js/odev.js` Sınavlar sekmesi, `js/site.js` menü "Ders takibi" ve
  "Ödev ve sınav", `css/site.css` `.tk-*`, `kaynak/build.py` `build_takip`): hangi öğretmen
  hangi şubede hangi dersi kaç saat işledi, plana göre geride/ileride, kazanımlar, ödevler,
  konu bazında devamsızlık, katılım, kontenjan önerisi, yedek liste, sınav puanları (6.15).
- **2026-12-19** · **Tinkercad sınıf kodu ve öğrenci kullanıcı adları**
  (`js/sinif.js`, `js/ogrenci.js`, `kaynak/build.py`; veritabanı değişikliği
  yok): Sınıflarım › İşlemler › Tinkercad bilgileri sekmesinde öğretmen
  şubenin Tinkercad kodunu ve bütün öğrencilerin Tinkercad kullanıcı
  adlarını tek ekranda girer ve günceller (6.3). Öğrenci profilinin
  üstünde Tinkercad kartı: kod, kullanıcı adı, Kopyala ve tek tıkla giriş
  (6.5).

- **2026-12-19** · **Eğitim yılı kaydedilmiyordu** (`supabase/22_takvim_duzeltme.sql`
  canlıda, `supabase/20_takvim_yonetimi.sql` yeni kurulum için
  düzeltildi): etkin yıl satırında WHERE yoktu, Supabase API bağlantısı
  reddediyordu. 5.4'e kural eklendi.
- **2026-12-19** · **Fettah'ın el yazısı talimatları (15 madde)**
  (`supabase/21_odev_mesaj_istek_denetim.sql` canlıda, `js/site.js`, `js/hesap.js`,
  `js/mesaj.js`, `js/ogrenci.js`, yeni `js/istek.js`, `js/ekip.js`, `js/odev.js`,
  `js/denetim.js`, `js/klavye.js`, `css/site.css`, `kaynak/build.py`): üst çubukta
  İstek ve öneri düğmesi ve geri/ileri; panelde Profilim düğmesi kalktı; rol seçimi
  sol menüde; Senin haftan yalnız öğretmen rolünde; yönetim rollerinde idari sol menü ve
  Öğretmenler denetim sayfası; MEB takviminden eksik işaretler; gerçek rastgele kura ve
  iki sütunlu liste; tahtada üst üste binme düzeltmesi; ödev; klavye oyunları;
  yükleniyor ekranında logo efekti; şubeye toplu mesaj ve ekip mesajları (6.14).

- **2026-12-18** · **Koordinatör akademik takvimi tamamen özelleştirir**
  (`supabase/20_takvim_yonetimi.sql` canlıda, `js/hesap.js`,
  `js/plan.js`, `js/sinif.js`, `css/site.css`): Akademik takvim bölümünde
  eğitim yılı başlangıcı ve bitişi değişir, yeni yıl eklenir, etkin yıl
  seçilir, boş yıl silinir; olay türleri adı ve rengiyle eklenir,
  değiştirilir, silinir; olaylara telafi (ek ders) günü eklenir; yılın
  bütün olayları tek listede. Derslerim planı yılın tarihlerine ve telafi
  günlerine göre hesaplanır (4.1, 5, 5.5, 6.1, 6.11).
- **2026-12-18** · **Şubeler yalnız şube ve öğrenci; öğretmen şubeyi
  Derslerim'den kendine alır** (`js/subeler.js`, `js/plan.js`,
  `js/sinif.js`, `css/site.css`, `supabase/19_ogretmen_sube_al.sql`
  canlıda): Şubeler sayfasından ders/öğretmen atama kalktı; öğrenci
  ekleme, düzenleme, PIN, Excel, giriş kartları ve sınıf kodu geldi.
  Derslerim'de öğretmen kurumunu, onaylı dersini ve boş şubeyi seçip
  kendine alır, yoklamasız şubeyi bırakabilir (4.5, 6.11).
- **2026-12-18** · **Şubeler kuruma bağlı; şube aç, öğrenci ekle, ders ve
  öğretmen ata** (`supabase/17_kurum_subeleri.sql`, `js/subeler.js`,
  `subeler.html`, `kaynak/build.py`, `js/site.js`, `js/sinif.js`,
  `js/hesap.js`): sol menüde Kurum › Şubeler; yetkili kurumu seçer, şube
  açar, öğrenci listesini ekler, sonra şubeye ders ve öğretmen atar.
  Öğretmen yalnız atandığı şubeleri görür. Yeni yetki `sube_kur`. Mevcut
  şubeler ve kayıtlar değişmedi (4.5).
- **2026-12-18** · **Öğretmenin öğrenci görünümü, üst sağdaki mod yazısı
  kaldırıldı** (`js/site.js`, `js/ogrenci.js`, `js/sinif.js`,
  `css/site.css`, `kaynak/build.py`, `supabase/18_ogrenci_gorunumu.sql`
  canlıda): üst sağda "Öğretmen modu" ve görünüm düğmesi yok;
  Sınıflarım'da "👁 Profilini aç" öğrencinin portfolyosunu yeni sekmede,
  öğretmenin kendi oturumuyla salt okunur açar (6.13).
- **2026-12-18** · **Dijital Dünya 13-16. hafta materyalleri**
  (`kaynak/dijital_yz_data.py`, `kaynak/data.py`, `kaynak/build.py`,
  `js/resim.js`, `js/hikaye.js`, `js/komut.js`, `js/dogru.js`,
  `assets/dijital-13..16-video.mp4`): yapay zekâ ünitesi. Oturum 13 Resim
  üretme (tarif), 14 Hikâye yazma (taslak, yazar sensin), 15 Doğru soru
  sorma (komut), 16 Doğru bilgi (uydurma bilgi, iki kaynak). Her oturumda
  10 sahnelik tahta sunumu, video, öğrenci sayfası, sitede çalışan oyun,
  defter kazanım metni. Öğrenciler gerçek yapay zekâ aracına hesap açmaz;
  oyunlar sitenin içinde, çevrimdışı. Öğretmen notları ve 20'şer Kahoot
  sorusu gizli klasörde (`03_ogretmen_notlari.sql`), depoya girmedi.
  Durumları "Sırada"; panelden "Hazır" yapılınca "Bu hafta" ilerler.
  Kahoot bağlantıları panelden eklenir. `katalog.json` sürümü değişti,
  `katalog_esitle` oturumları kendisi ekler.
- **2026-12-18** · **Sol menü sadeleşti** (`js/site.js`, `js/plan.js`,
  `css/site.css`): Derslerim tek bağlantı, tıklanınca önce kurum sonra ders
  seçilir; menüdeki ikinci "Hesap" grubu kaldırıldı (hesap alttaki ad +
  fotoğraf kutusunda); menünün kaydırma çubuğu gizlendi (6.10, 6.11).
- **2026-12-18** · **Tanıtım anasayfası ve zümre panelinden yönetimi**
  (`supabase/16_tanitim.sql` canlıda, `js/tanitim.js`, `js/hesap.js`,
  `kaynak/build.py`, `css/site.css`): girişsiz ziyaretçi anasayfada
  karşılama, tanıtım videosu, görseller, başarılar, verilen dersler ve
  duyuruları görür; zümre başkanı her bölümü panelden açıp kapatır,
  sıralar, içerik ve dosya ekler (6.12). Yeni yetki `tanitim_yonet`.
- **2026-12-18** · **Sol menüde Derslerim, ders planı sayfası, ziyaretçiye
  yalnız Giriş yap** (`js/site.js`, `js/plan.js`, `kaynak/build.py`,
  `css/site.css`): öğretmen menüsünde kendi şubeleri; tıklayınca
  `dersplan.html` bu haftanın konusu, anlatma günü ve tarihi, gelecek hafta
  ve dönem takvimi (6.11). Girişsiz ziyaretçinin menüsünde yalnız
  "Giriş yap"; `giris.html`ye öğrenci girişi bağlantısı. SQL değişikliği yok.
- **2026-12-18** · **Tahta kurasında isimle çekiliş** (`js/site.js`,
  `js/sinif.js`, `css/site.css`): kura sınıf mevcudunu şubeden alıyor ve
  numara yerine bugün yoklamada var olan ya da sisteme giriş yapan
  öğrencilerin adını soyadını çekiyor; dönen isim animasyonu, konfeti.
  Tahta sunumu bağlantılarına `?sube=` eklendi (6.4.1). Veritabanı
  değişmedi.

- **2026-12-18** · **Kendi Scratch uygulamamız, menüde "Scratch"**
  (`blok.html`, `js/blok.js`, `js/blok-varlik.js`, `js/blockly/`,
  `css/blok.css`, `js/ogrenci.js`, `js/site.js`, `css/site.css`,
  `kaynak/build.py`): menü, başlık ve ders düğmelerinde "Scratch 3.0"
  yerine "Scratch". TurboWarp yerine siteye gömülü kendi blok kodlama
  uygulamamız: sürükle-bırak bloklar, sahne, kuklalar, kılık/dekor
  kütüphanesi, resim yükleme, ses, değişken, mesaj, kopya. Öğrenci tek
  tıkla portfolyosuna kaydeder ve Devam et ile kaldığı yerden açar.
  Blockly (Apache-2.0) depoya kondu. Veritabanı değişmedi (`tur='diger'`,
  6.6.1).

- **2026-12-18** · **Öğrenci mesajları ayrı sohbet sayfası ve zil**
  (`mesajlar.html`, `js/mesaj.js`, `js/site.js`, `js/sinif.js`,
  `js/hesap.js`, `kaynak/build.py`, `css/site.css`): sol menüdeki Öğrenci
  mesajları artık Sınıflarım'ı (yoklama vb.) açmıyor; yalnız şube ve
  öğrenci seçilip yazışılan sohbet ekranı. Üst çubukta sağda okunmamış
  sayılı zil, tıklayınca mesaja gider. Eski bağlantılar yönlenir,
  Sınıflarım'daki mesaj kutusu kalktı (6.7). Veritabanı değişmedi.

- **2026-12-18** · **Kurum düzenleme, takvim görünümü, Profilim**
  (`js/hesap.js`, `js/profil.js`, `js/site.js`, `css/site.css`,
  `kaynak/build.py`, `supabase/15_profil.sql` canlıda): Kurumlar bölümünde
  kurum seçip tek formda düzenleme; akademik takvim gerçek aylık takvim,
  güne tıklayınca takvim_yonet/kurum yöneticisi olayları değiştirir (zümre
  paneline de eklendi); yeni `profil.html` (bilgiler, şifre, kırpılabilir
  fotoğraf), sol menüde Profilim ve fotoğraflı ad kutusu. Panelde "Adımı
  kaydet" yerine Profilim bağlantısı.

- **2026-12-18** · **Oturum başına yoklama, katılım ve başarı sayacı,
  İşlemler menüsü sağda** (`js/sinif.js`, `css/site.css`): Ders bitti'de
  oturum seçince o oturumun kendi yoklaması açılır, kaydı olmayan oturumda
  "yoklama alınmamış" ve boş form çıkar (eskiden son yoklama görünüyordu).
  Var/yok/geç/izinli, katılım % ve konu başarısı % sayacı; sınıf defterinde
  gelen/gelmeyen sayısı. İşlemler menüsü artık sol menünün altına girmiyor
  (6.3). Veritabanı değişmedi.

- **2026-12-18** · **Tasarım Odaklı Düşünme Oturum 12: Karton ve Mukavva
  ile Üretim** (`kaynak/data.py`, `kaynak/build.py`, `css/site.css`,
  `assets/tasarim-12-*.mp4`): bilgisayar odasına göre dijital oturum;
  tahta akışı (karton/mukavva, açınım, katlama çizgisi ve kulakçık, ölç-çiz-
  kes-katla), 45 sn altyazılı hikâye videosu, Tinkercad'de kalemlik açınımı
  ve kurulmuş kalemlik (13 adımlı öğrenci sayfası + 45 sn Tinkercad videosu),
  20 soruluk Kahoot, sınıf defteri metni. Öğretmen oturum sayfasına 4 yıllık
  yol paneli eklendi (6.9.1). Öğretmen notları ve Kahoot cevap anahtarı
  Fettah'ın onayıyla `ogretmen_notlari` tablosuna yüklendi (yalnız
  `tasarim-12` satırı); RLS gereği yalnız dersi veren öğretmen ve zümre
  yetkilileri görür, öğrenci görmez.

- **2026-12-17** · **Şube açılır menüsü, tek İşlemler düğmesi, kayıtlı ders
  görünür** (`js/sinif.js`, `css/site.css`): Şubelerim tablosu yerine şube
  seçici, bütün şube işlemleri İşlemler menüsünde; şube son ders günüyle
  açılır, kayıtlı ders yeşil kutuyla ve tarih düğmeleriyle görünür (6.3).
  Çarşamba RK1'in 16.12 yoklaması veritabanında yerindeydi (Oturum 12,
  14 öğrenci, işlendi); ekran bugünün tarihiyle açıldığı için boş
  görünüyordu. Perşembe RK1 ders günü artık 4 (perşembe).

- **2026-12-17** · **Kurumsal tema, sabit sol menü, geniş içerik**
  (`css/site.css`, `js/site.js`, `kaynak/build.py`, `js/hesap.js`,
  `js/sinif.js`): lacivert kurumsal renkler, 1280 px içerik, her sayfada
  sabit sol menü (telefonda ☰), panel bölüm düğmeleri üstte; telefonda üst
  çubuk taşması ve alt bilginin yukarıda kalması düzeltildi (6.10).

- **2026-12-17** · **Mesajlar görünür oldu** (`js/hesap.js`, `js/sinif.js`,
  `js/ogrenci.js`, `css/site.css`): panelde Öğretmen rolüne
  "💬 Öğrenci mesajları" bölümü, Sınıflarım'ın üstüne tüm şubelerin mesaj
  kutusu, URL ile konuşma açma, öğrenci başlığına "Öğretmenime Yaz"
  düğmesi; mesaj sekmeleri ikinci sıraya alındı (6.7).

- **2026-12-17** · **Mesajlaşma, kurum kilidi, mobil, robotik adımları**
  (`supabase/14_mesajlasma_ve_kurum_kilidi.sql` canlıda, `js/ogrenci.js`,
  `js/sinif.js`, `css/site.css`, `kaynak/build.py`): öğrenci kendi
  öğretmenine yazar ve dosya gönderir, öğretmen Sınıflarım > Mesajlar'dan
  yanıtlar; girişte kurum zorunlu, yanlış kurumla girilemez; telefon
  düzeni; robotik kukla rehberi kuklalar → sahne → değişkenler adımlarıyla
  (6.7, 6.8, 6.9).

- **2026-12-17** · **Müfredat kapısı, rol seçimi, sol menü** (`js/site.js`,
  `js/hesap.js`, `js/sinif.js`, `js/ogrenci.js`, `kaynak/build.py`,
  `css/site.css`): giriş yapmayana müfredat gizli, öğrenci yalnız kendi
  kurumunun derslerini görür; birden çok rolü olan girişte rol seçer ve
  roller arası geçer; panel solda kategorili menü (6.0, 6.1).

- **2026-12-17** · **Scratch projesini kaydet / devam et** (`js/ogrenci.js`,
  `css/site.css`): Atölye'de 💾 Projemi Kaydet, galeride ▶ Devam et (aynı
  projenin üstüne kayıt), Scratch sitesi bağlantısıyla editörde devam,
  Atölye'de kullanıcı adı ve şifre şeridi (6.5, 6.5.1).

- **2026-12-17** · **Öğretmen Scratch 3.0 sayfası** (`kaynak/build.py`,
  `js/site.js`, `css/site.css`): öğretmen modunda başlıkta Scratch 3.0
  düğmesi, öğrenciden bağımsız `scratch.html` (6.6).

- **2026-12-17** · **Kurumlar, akademik takvim, paneller ve modüller**
  (`supabase/13_takvim_ve_paneller.sql`, `js/site.js`, `js/hesap.js`,
  `js/sinif.js`, `js/ogrenci.js`, `kaynak/build.py`):
  kurum türü (Bilgi Evi / Çocuk Üniversitesi), şube ders günü, zümre
  başkanının şubenin kurumunu ve öğretmenini değiştirmesi, öğretmen
  panelinde Kurumlarım ve şubelerim; akademik takvim ve takvim çekirdeği
  (5.5), Sınıflarım'da Takvim planı sekmesi, raporlar ve uyarılar takvime
  göre; panellerin `paneller` tablosundan gelmesi, Kurum yöneticisi,
  Koordinatör, Şef panelleri; modül açma/kapama, panel ve yetki tanımlama,
  zümrede yetki dağıtma. Öğrenci Scratch düğmesi profil sayfasını yeni
  sekmede açar. 12 canlıda çalıştırıldı ve iki kural sıkılaştırıldı (5.2).
  13 de 2026-12-17'de canlıda çalıştırıldı; yetkisiz kullanıcıyla şube
  taşıma, yetki dağıtma, modül değiştirme ve takvime yazma reddedildi.

- **2026-12-16** · **Yönetim Genişletmeleri ve Öğrenci Scratch/Tinkercad Hesap Kasası**
  (`supabase/12_yonetim_ve_hesap_kasasi.sql`, `js/hesap.js`, `js/sinif.js`, `js/ogrenci.js`, `css/site.css`):
  - **Bilgi Evi ekleme/çıkartma:** `panel.html` Yönetim sekmesindeki Bilgi Evleri bölümüne bağlı şubesi olmayan kurumları kalıcı çıkarma (`kurum_sil`) eklendi.
  - **Öğretmen ekleme/çıkartma:** Yöneticinin oturumu kapanmadan izole istemciyle yeni öğretmen oluşturup anında aktifleştiren + bilgi evi ve ders atayan (`ogretmen_kurum_ve_ders_ata`) hızlı ekleme formu, kopyalanabilir öğretmen kayıt linki ve öğretmeni tüm bilgi evlerinden çıkarıp pasife alan (`ogretmen_cikar`) düğmesi eklendi.
  - **Müfredat arşivi:** `dersler.arsiv`, `arsiv_tarihi`, `arsiv_notu` + `ders_arsivle` RPC ve `panel.html` “Müfredatlar ve Arşiv” kartı eklendi. Arşivlenen müfredat yeni ders seçimi ve yeni şube açmada gizlenir, eski şubeler ve portfolyolar korunur.
  - **Öğrenci Scratch & Tinkercad Hesap Kasası + Tek Tıkla Giriş:** `ogrenci_hesaplari` tablosu, `subeler.tinkercad_sinif_kodu` şube-geneli kod aktarımı, `ogr_hesap_kaydet` RPC ve `portfolyo.html` → **🔑 Hesaplarım** sekmesi eklendi. Öğrenciler bilgilerini kaydedip 👁 Göster / 📋 Kopyala ile görebilir; tek tıkla sitede şifresiz Scratch 3.0'ı açabilir, kullanıcı adını kopyalayarak `scratch.mit.edu/login/`'e geçebilir veya takma adını otomatik kopyalayarak doğrudan `tinkercad.com/joinclass/<KOD>` sınıf ekranına girebilir. Öğretmenler de `sinif.html` üzerinden şubenin Tinkercad Sınıf Kodunu ve öğrenci hesap bilgilerini görüntüleyip düzenleyebilir.
- **2026-12-16** · **Bilgi Evleri Dersleri · 1. Seviye Robotik ve Kodlamaya Giriş**
  (`kaynak/robotik_data.py`, `robotik.html`, `robotik-1..34.html`, `tahta-robotik-1..34.html`,
  `ogrenci-robotik-1..34.html`, `blok-sozlugu.html`, `assets/robotik/*.sb3`):
  Ana sayfa kurum gruplarına ayrıldı (Çocuk Üniversitesi Dersleri ve Bilgi Evleri Dersleri).
  4–5. sınıflar için 34 haftalık sarmal müfredat (1. dönem Scratch 3.0, 2. dönem Tinkercad 3D & Arduino,
  haftada 3×40 dk) eklendi. Oturum, tahta ve öğrenci sayfalarına dış CDN'e bağlı olmayan
  görsel renkli Scratch 3.0 blok bileşeni, Arduino C++ kod kutusu (Bloklar ↔ Metin sekmesi +
  tek tıkla kopyala), sarmal bağlantı haritası, 120 dk (3×40 dk) akış, Yıldızlı Meydan Okuma,
  Hata Avı (Debug Dedektifi) ve indirilebilir `.sb3` örnek dosyaları eklendi. `katalog.json`
  ve `supabase/02_katalog.sql` 3. ders (8 modül, 34 oturum) ile güncellendi.
- **2026-12-12** · Öğretmen sunumları (`08_sunumlar.sql`): Sınıflarım >
  Sunumlar'dan PDF yükleme, `sunum.html` ile tahtada tam ekran gösterim
  (pdf.js sitenin içinde), paylaşma, panelde depolama doluluğu. PowerPoint
  için "PDF olarak kaydet" yönlendirmesi. 07 ve 08 canlı veritabanında
  çalıştırıldı; mevcut kayıtlar Çocuk Üniversitesi kurumuna bağlandı.
- **2026-12-12** · Çok kurumlu yapı (`07_kurumlar.sql`): kurumlar, kurum
  üyeleri, şubenin kurumu, kurum yöneticisi unvanı ve kapsamı, panelde
  Kurumum ve Kurumlar bölümleri, onayda kurum seçimi, raporlarda kurum
  süzgeci. Önizlemede Sınıflarım sekmeleri arasında gezinme açıldı.
- **2026-12-12** · Belediye logosu ve belediye başkanının adı kaldırıldı;
  başlık ve altbilgide Çocuk Üniversitesi logosu var. Altbilgi alt yazısı
  "Küçükçekmece Belediyesi · Çocuk Üniversitesi" olarak kaldı.
- **2026-12-12** · Otomasyonlar (`06_otomasyon.sql`): Ders bitti ekranı
  (yoklama + kazanım + işlendi tek kayıtta, şube sonraki oturuma geçer),
  Sınıf defteri sekmesi (tarihli kayıt, kopyala, eksik haftalar), panelde
  Dikkat edilecekler kutusu, otomatik yayın (GitHub Actions + `katalog.json`
  ile veritabanına kendiliğinden katalog yazımı), haftalık bağlantı bekçisi.

- **2026-12-12** · Rol sistemi kaldırıldı; yerine durum + unvan + yetki
  (`05_yetkiler.sql`). Panel üç sekmeye ayrıldı (Öğretmen, unvan adlı
  Yönetim, Yazılım geliştirici). Kişiler/yetkiler ve unvan şablonu
  ekranları eklendi. Sınıflarım ve Raporlar yetkiye bağlandı. Bu belge
  eklendi.
- **2026-12-12** · Şube okuma kuralı yeni kayıtta da çalışsın; boş öneri
  alanları düzeltildi.
- **2026-12-12** · Her öğretmen kendi haftasını ayarlar; raporlarda plana
  göre gecikme.
- **2026-12-12** · Sınıflarım, Raporlar, öneri/istek, rol önizlemesi.
- **2026-12-12** · Çok öğretmenli yapı: Supabase girişi, onay paneli, ders
  seçimi, öğretmen notları veritabanında.
