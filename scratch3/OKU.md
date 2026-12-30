# scratch3/ · Gerçek blok kodlama düzenleyicisi (deneme)

Bu klasördeki düzenleyici (`gui.js`, `chunks/`, `static/`), Scratch Vakfı'nın açık kaynak
düzenleyicisinin kendi yayınladığı derlenmiş sürümüdür:

- Kaynak: https://github.com/scratchfoundation/scratch-editor (gh-pages dalı, `develop/scratch-gui`)
- Lisans: GNU AGPL-3.0 (https://scratchfoundation.org/open-source-license). Tam metin bu klasördeki `LICENSE`; düzenleyicinin içindeki
  diğer kütüphanelerin notları `gui.js.LICENSE.txt`. 2026-12-22'de alındı. Bu klasörün tamamı, `kaynak/scratch3_hazirla.py` ve
  `kaynak/scratch3_robi.json` aynı lisansla (AGPL-3.0) sunulur.

## Bizim yaptığımız değişiklikler

Hepsi `kaynak/scratch3_hazirla.py` ile yapılır ve bu depoda herkese açıktır:

1. Varsayılan projedeki kedi kılıkları, Ders Atölyesi'nin kendi "Robi" kılıklarıyla değiştirildi.
2. Kukla ve kılık kütüphanesinden markalı karakterler (kedi, Gobo, Pico, Nano, Tera, Giga) çıkarıldı.
3. Portfolyoya kaydetmek için düzenleyicinin sanal makinesi `window.daScratchVM` olarak açıldı.
4. Yalnız Türkçe ve İngilizce eğitim resimleri bırakıldı.
5. `index.html` bizim yazdığımız kabuktur: menü logosu ve sekme simgesi Ders Atölyesi'nindir, logo başka siteye götürmez. Düzenleyici
   çerçevesinin yüksekliğine sığar (640 piksellik alt sınır yok, alçak ekranda sahne küçük boyla açılır).

"Scratch" adı, Scratch logosu, Scratch Kedisi, Gobo, Pico, Nano, Tera ve Giga MIT'nin markasıdır; bu sayfa
Scratch Vakfı tarafından onaylanmış ya da desteklenmiş değildir.

Hazır kukla, dekor ve seslerin görselleri çalışırken Scratch'in kendi sunucusundan (assets.scratch.mit.edu) gelir.

## 2026-12-23 yol düzeltmesi
- `gui.js` içindeki varlık indirme işçisi (scratch-storage fetch-worker) kök yoldan (`/chunks/...`) yükleniyordu. Site
  `/ders-atolyesi/scratch3/` altında olduğu için işçi 404 alıyor, kütüphaneden seçilen kukla, dekor, kılık ve ses hiç
  inmiyordu (eklenmiyordu). Yol göreli yapıldı ve işçi yüklenemezse bekleyen işlerin normal fetch'e düşmesi için hata
  dinleyicisi eklendi (`kaynak/scratch3_hazirla.py` → `yol_duzelt`). Yüz algılama eklentisinin mediapipe yolu da göreli.
- `index.html`: dil adreste yoksa Türkçe (`?locale=tr`); Scratch sitesine bağlı Paylaş / Proje Sayfası / hesap
  düğmeleri gizli; `?tani=1` yalnız WebGL'i olmayan deneme tarayıcısı için uyarıyı gizler.

## 2026-12-23 deneme oyunu sonrası
- Sitede bir deneme oyunu kuruldu (kütüphaneden Elma kuklası, Mavi Gökyüzü dekoru, Coin sesi; yeşil bayrak + sürekli
  tekrarla + adım git + dön + değişken). Bloklar sürüklenip birleşti, bayrakla çalıştı, değişken arttı, "Bilgisayarına
  kaydet" dosyayı indirdi.
- Hiçbir dilde çevirisi olmayan yazılar Türkçe yapıldı (`TR_EKSIK`): "Bilgisayarından yükle", proje değiştirme uyarısı
  ve ekran okuyucu etiketleri.
- Sırt Çantası (Scratch hesabı ister) kapatıldı (`backpackVisible:!1`).
- Varsayılan kuklanın adı "Sprite1" yerine "Robi".
- Not: WebGL'i olmayan deneme tarayıcısında çizici olmadığı için sürekli döngüler kare beklemeden çok hızlı döner
  (Scratch'in kendi davranışı); WebGL'li normal bilgisayarda olmaz.
