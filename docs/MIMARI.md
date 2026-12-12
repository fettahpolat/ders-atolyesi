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
| `kaynak/data.py` | Site ayarları, dersler, oturum içerikleri |
| `kaynak/build.py` | HTML üreticisi; sayfa iskeletleri ve panel CSS'i burada |
| `kaynak/ogretmen_verisi.py` | Öğretmen notları (depoda **yok**, gitignore) |
| `*.html` (kök) | `build.py` çıktısı; elle düzenlenmez |
| `css/site.css` | Genel stil (elle) |
| `js/ayarlar.js` | Supabase URL ve herkese açık anahtar (build üretir) |
| `js/site.js` | Ortak: Supabase bağlantısı, oturum, yetki yardımcıları, "Bu haftam" |
| `js/hesap.js` | Giriş/kayıt ekranı ve panel (sekmeler, onaylar, yetki atama) |
| `js/sinif.js` | Sınıflarım (şube, öğrenci, yoklama, kazanım) ve Raporlar |
| `js/supabase.js` | Supabase istemci kütüphanesi (dış kaynak, küçültülmüş) |
| `js/avi.js, cizim.js, makine.js, oneri.js` | Sınıf oyunları |
| `supabase/01_sema.sql` | Temel şema: zümre, profil, katalog, öğretmen-ders, işlem kaydı |
| `supabase/02_katalog.sql` | Ders/modül/oturum kataloğu verisi |
| `supabase/04_ogrenci_yoklama.sql` | Şube, öğrenci, yoklama, kazanım, öneri tabloları |
| `supabase/05_yetkiler.sql` | Yetki sistemi; 01 ve 04'teki kuralların yerini alır |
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
| `uye_onayla` | Yönetim | Bekleyen hesapları onaylamak, öğretmeni pasif/aktif yapmak |
| `ders_onayla` | Yönetim | Ders seçimlerini onaylamak |
| `katalog_duzenle` | Yönetim | Ders, modül, oturum, öğretmen notu düzenlemek |
| `zumre_gor` | Yönetim | Zümresindeki öğretmenleri ve şubelerini görmek |
| `tum_gor` | Yönetim | Bütün zümreleri, şubeleri, raporları görmek (salt okunur) |
| `kayit_gor` | Yönetim | İşlem kaydını görmek |
| `yetki_yonet` | Yönetim | **Tam yetki**: kişilere unvan/yetki vermek, unvan şablonları, tüm zümreler |
| `oneri_yonet` | Yazılım geliştirici | Gelen önerileri görmek ve yanıtlamak |
| `gelistirici` | Yazılım geliştirici | Önizleme ve sistem bilgisi |

### 4.2 Hazır unvanlar (`unvanlar` tablosu, panelden değiştirilebilir)

| Unvan | Yetkiler |
|---|---|
| Öğretmen | 6 öğretmen yetkisi |
| Zümre başkanı | Öğretmen + uye_onayla, ders_onayla, katalog_duzenle, zumre_gor, kayit_gor |
| Koordinatör | tum_gor, kayit_gor, oneri_gonder |
| Yazılım geliştirici | oneri_yonet, gelistirici |

Tam yetkili kişi (yetki_yonet) panelden yeni unvan ekleyebilir.
Fettah: unvan Zümre başkanı, durum aktif, 15 yetkinin hepsi.

### 4.3 Kurallar

- Kimse kendine yetki veremez; profil tablosunda kişi yalnızca `ad_soyad`
  alanını değiştirebilir. Diğer her şey RPC fonksiyonlarıyla olur.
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
| `profiller` | auth.users ile 1-1; ad_soyad, eposta, durum, unvan, yetkiler, zumre_id |
| `yetkiler`, `unvanlar` | Yetki kataloğu ve unvan şablonları |
| `donemler`, `dersler`, `moduller`, `oturumlar` | Ders kataloğu |
| `ogretmen_notlari` | Oturum başına öğretmen notu (yalnızca dersi verenler okur) |
| `ogretmen_ders` | Öğretmenin ders seçimi; durum beklemede/onaylandi/reddedildi |
| `subeler` | Öğretmenin şubesi; `guncel_oturum_id` ve `baslangic` ile kendi haftası |
| `ogrenciler` | KVKK: yalnızca kod (Ö01) ya da baş harf; ad soyad yok |
| `yoklamalar`, `yoklama_kayit` | Gün bazında yoklama ve katılım (1-3) |
| `kazanimlar` | Öğrenci × oturum seviyesi (1-3) |
| `geri_bildirim` | Öneri/istek; durum yeni/inceleniyor/yapildi; yanıt |
| `islem_kaydi` | Yönetim işlemleri günlüğü |

### 5.1 Yardımcı fonksiyonlar (security definer)

`yetkim(k)`, `aktif_mi()`, `tam_yetkili()`, `benim_zumrem()`,
`zumrede_yetkim(k, z)`, `zumreyi_gorur_mu(z)`, `dersi_veriyor_mu(d)`,
`subede_yetkim(k, s)`, `subeyi_gorur_mu(s)`, `ust_yetkili_mi(hedef)`.

### 5.2 RPC

`hesap_durumu`, `yetki_ver`, `unvan_kaydet`, `ders_secimi_karar`,
`geri_bildirim_yanitla`, `ilk_yoneticiyi_ata` (yalnızca SQL Editor'den).

### 5.3 RLS özeti

- Katalog: herkes okur, yazma `katalog_duzenle` ya da tam yetki.
- Şube ve altı: sahibi kendi yetkisiyle yazar (sinif_yonet, yoklama_al,
  kazanim_gir); okuma sahibine, zümresinde `zumre_gor`a ve `tum_gor`a açık.
- Öneri: gönderen kendininkini görür; `oneri_yonet` hepsini görür.
- İşlem kaydı: `kayit_gor`.
- Ders: `INSERT ... RETURNING` SELECT kuralını da denetler; SELECT kuralları
  satırın kendi sütunlarına bakmalı.

### 5.4 SQL çalıştırma sırası

Yeni kurulum: `01` → `02` → `04` → `05`. 05 tekrar çalıştırılabilir. 05'ten
sonra 01 ya da 04 **yeniden çalıştırılmaz** (eski kuralları geri getirir);
şema değişikliği yeni bir `06_...sql` dosyasıyla yapılır.
İlk tam yetkili: SQL Editor'de `select ilk_yoneticiyi_ata('eposta');`

## 6. Sayfalar ve paneller

| Sayfa | Kim | İçerik |
|---|---|---|
| `giris.html` | herkes | Giriş ve kayıt; yeni kayıt "beklemede" olur |
| `panel.html` | girişli | Yetkilere göre sekmeler (aşağıda) |
| `sinif.html` | sinif_yonet / yoklama_al / kazanim_gir | Şubelerim; sekmeler yetkiye göre |
| `rapor.html` | rapor_kendi / zumre_gor / tum_gor | Katılım, kazanım, plana göre gecikme |
| `ogretmen.html` | dersi onaylı veren | Öğretmen notları |
| `index.html` | herkes | Girişli öğretmene "Senin haftan" kutusu |

### 6.1 Panel sekmeleri (`js/hesap.js`)

Sekme, kişinin o gruptan en az bir yetkisi varsa görünür. Adres sonuna
`#ogretmen`, `#yonetim`, `#gelistirici` yazılarak doğrudan açılır.

- **Öğretmen paneli**: Sınıflarım + Bu haftam (sinif_yonet / rapor_kendi),
  Derslerim + Ders seç (ders_sec).
- **Yönetim paneli** (adı kişinin unvanıdır, ör. "Zümre başkanı paneli"):
  Onay bekleyen hesaplar (uye_onayla), Ders seçimi onayları (ders_onayla),
  Zümre öğretmenleri (zumre_gor / uye_onayla), Genel bakış (tum_gor),
  Kişiler, unvanlar ve yetkiler + Unvan şablonları (yetki_yonet),
  Son işlemler (kayit_gor).
- **Yazılım geliştirici paneli**: Önizleme (gelistirici), Gelen öneriler
  (oneri_yonet), Sistem: sayılar, site sürümü, yetki kataloğu (gelistirici).
- Öneri/istek formu: oneri_gonder olup oneri_yonet olmayan herkese, ilk
  sekmenin sonunda.

### 6.2 Önizleme

Geliştirici, bir unvanın gözüyle paneli, Sınıflarım'ı ve Raporlar'ı açar.
`sessionStorage.da_onizleme` = `{ad, unvan, durum, yetkiler}`; yalnızca o
sekmede ve yalnızca `gelistirici` yetkisi olan için geçerlidir
(`daOnizProfil`). Veri kişinin kendi hesabıyla okunur ve ekranda o
yetkilerin göreceği kadarına indirilir; düğmeler kapalıdır, hiçbir şey
kaydedilmez.

## 7. Test yöntemi

1. **Yerel Postgres**: 01, 02, 04, eski rol verisi, 05, sonra 05 bir kez daha
   (tekrar çalışabilirlik). Yetki senaryoları (öğretmen kapsamı, kendine
   yetki verememe, koordinatör salt okunur, tam yetkili atama, zümre başkanı
   sınırları, pasif hesap) tek tek denenir.
2. **jsdom duman testi**: sahte Supabase istemcisiyle panel, sınıf, rapor ve
   her unvanın önizlemesi çizilir; RPC çağrılarının parametreleri kontrol
   edilir.
3. **Canlı deneme**: Supabase SQL Editor'de, test kullanıcıları SQL ile
   oluşturulup bir `DO` bloğu içinde kullanıcı değiştirilerek
   (`request.jwt.claims`) senaryolar çalıştırılır; blok sonunda hata
   fırlatılarak her şey geri alınır. Sonra test verisi kalmadığı doğrulanır.
4. **Yayın kontrolü**: Pages'teki dosya özetleri yereldekiyle karşılaştırılır,
   panel tarayıcıda açılıp hata olmadığı görülür.

## 8. Açık işler

- Dijital portfolyo (öğrenci ürünleri) modülü.
- Koordinatör için yazdırılabilir dönem raporu (PDF).
- Katalog düzenleme ekranı (şimdilik SQL ile).
- Diğer zümrelerin dersleri eklendiğinde zümre seçimli kayıt.

## 9. Değişiklik günlüğü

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
