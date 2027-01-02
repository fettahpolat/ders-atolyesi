# Dosya kuryesi: kurulum

Panelden yüklenen dosyaları (PDF, video, resim, Word, zip…) Google Drive'a koyan ve oradan getiren küçük program.
Mantığı: site → kurye → Drive. Kurye kapıdaki görevli gibidir; dosyayı vermeden önce veritabanına "bu kişi görebilir mi?" diye sorar.

Şifre ve anahtarlar yalnız Cloudflare'in gizli ayarlarına yazılır. Bu depoya, sohbete ya da e-postaya yazılmaz.

## 1. Google tarafı (bir kez)

1. <https://console.cloud.google.com> → üstten **Yeni proje** → ad: `Ders Atölyesi`.
2. **API'ler ve Hizmetler → Kitaplık** → "Google Drive API" → **Etkinleştir**.
3. **OAuth izin ekranı (Google Auth Platform)** → kullanıcı türü **Harici** → uygulama adı `Ders Atölyesi`, e-postalar kendi adresin.
   Kapsam (Data access): yalnız `.../auth/drive.file`.
4. Aynı yerde **Kitle (Audience) → Uygulamayı yayınla**. Durum "Üretimde" olmalı; "Test" kalırsa bağlantı 7 günde bir kopar.
5. **İstemciler (Clients) → İstemci oluştur** → tür **Web uygulaması** → yetkili yönlendirme adresi:
   `https://dosya.fettahpolat.dev/kurulum/donus`
6. Çıkan **istemci kimliği** ve **istemci gizli anahtarı** bir sonraki adımda kullanılır.

## 2. Cloudflare tarafı (bir kez)

Kurye yayınlandıktan sonra **Workers & Pages → dosya-kuryesi → Settings → Variables and Secrets → Add → Secret**:

| Ad | Değer |
|---|---|
| `GOOGLE_KIMLIK` | istemci kimliği |
| `GOOGLE_GIZLI` | istemci gizli anahtarı |
| `KURULUM_SIFRESI` | kendi seçtiğin, en az 12 karakterlik bir şifre |

## 3. Bağlama

<https://dosya.fettahpolat.dev/kurulum> → kurulum şifresi → Google'da izin ver. "Drive bağlandı" yazınca biter.
Bağlantı bir gün koparsa aynı adresten, aynı Google hesabıyla yeniden bağlanır; dosyalar kaybolmaz.

## 4. Yedek anahtar (bir kez, önemli)

Öğrenci dosyaları Drive'da kilitlidir; kilidin anahtarı yalnız kuryededir. Anahtar kaybolursa o dosyalar bir daha açılmaz.
<https://dosya.fettahpolat.dev/kurulum> → kurulum şifresi → **Yedek anahtarı göster** → çıkan yazıyı şifrelerini sakladığın yere kaydet.
Kuryenin deposu bir gün silinirse aynı sayfada çıkan "Yedek anahtar" kutusuna yazıp Google ile bağla.

## Yayınlama (geliştirici)

`cd kurye && npx wrangler deploy` (zamanlı iş `crons` da bununla kurulur). KV deposu (`DEPO`, `dosya-kuryesi-depo`) silinmez: içindeki `gizli` kaybolursa eski dosyaların
imzası tutmaz ve açılmazlar. Sıra: 79 numaralı SQL → kurye → bağlama → deneme → `kaynak/data.py` içinde `dosya_kuryesi` adresi.
