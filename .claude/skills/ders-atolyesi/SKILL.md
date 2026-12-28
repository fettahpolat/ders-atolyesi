---
name: ders-atolyesi
description: Ders Atölyesi sitesinde (bu depo) her iş için çalışma kılavuzu. Sayfa, panel, müfredat, ders içeriği, oyun, yarışma, css/js, Supabase SQL, hata düzeltme, deneme, "canlıya al" ve PR işlerinde, tek satırlık değişiklikte bile ilk iş olarak yükle. İş bitince öğrenileni bu skill'e yazmak da buradaki adımlardandır.
---

# Ders Atölyesi çalışma kılavuzu

Öğretmen, öğrenci ve zümre başkanı için Türkçe, statik bir site: vanilla JS, GitHub Pages, Supabase.
Sistemin tek doğru kaynağı `docs/MIMARI.md`'dir (uzun; `grep -n "^##" docs/MIMARI.md` ile ilgili bölümü bul, yalnız onu oku).
Bu dosya nasıl çalışılacağını anlatır. İkisi çelişirse koda ve MIMARI'ye bak, burayı düzelt.

## Değişmez kurallar

- **Depo herkese açık.** Gerçek kişi adı, öğrenci bilgisi, şifre, gizli anahtar, sınav cevabı hiçbir dosyaya, commit'e, PR'a girmez. Denemede uydurma ad kullan.
- **Canlıya yalnız Fettah'ın açık onayıyla** çıkılır ("Canlıya al"): birleştirme de, canlı veritabanına SQL de. Onay yalnız sorulan işi kapsar.
- **İzin veritabanındadır.** Düğmeyi gizlemek güvenlik değildir; her kural RLS ya da işlev içinde de olur.
- **Üretilen dosyaya dokunma**: kökteki `*.html`, `katalog.json`, `anlama.json`, `oyunlar.json`, `klavye.json`, `js/ayarlar.js`, `supabase/02_katalog.sql` derlemeden çıkar; kaynağı `kaynak/`'tır.
- **Belge aynı commit'te** güncellenir: MIMARI'nin ilgili bölümü ve "9. Değişiklik günlüğü".

## Bir işin akışı

1. `git fetch origin main`, dalı `origin/main`'den başlat. Başka oturumlar da birleştirir; SQL ve bölüm numarasını main'e ve açık PR'lara bakıp al.
2. İlgili MIMARI bölümünü ve kodu oku. Var olan yardımcıyı ve CSS sınıfını kullan, benzerini yazma.
3. Kodu yaz, derle, dene (aşağıda), MIMARI'yi ve gerekiyorsa bu skill'i güncelle.
4. Commit, push, taslak PR. PR'da ne değişti, ne denendi, ne denenmedi yazar.
5. Fettah'a kısa anlat (önce ne işe yaradığı, somut örnek), canlıya alma onayını sor.

## İki hesap birlikte

Fettah iki Claude hesabı kullanır. Öbür hesabın ne yaptığı yalnız GitHub'dan görülür; **açık taslak PR = "bu iş alındı"**.

1. **Başlamadan bak**: `git fetch origin` ve açık PR'lar (`gh api "repos/fettahpolat/ders-atolyesi/pulls?state=open"`): başlığı, açıklaması, değiştirdiği dosyalar.
   Aynı iş ya da aynı dosyalar açıksa başlama; Fettah'a "bu iş öbür hesapta açık" de.
2. **İşi al**: ilk commit'ten hemen sonra, iş bitmeden taslak PR aç. Açıklamanın başına şunu yaz:
   `İş: … · Dokunduğu yerler: … · SQL: NN (yoksa "yok") · MIMARI: 6.NN`. Numara, main ile açık PR'lardakilerin en büyüğünün bir fazlasıdır.
3. **Kendi dalında kal**: öbür hesabın dalına gönderme, PR'ını birleştirme, kapatma. Yarım kalmış işini ancak Fettah isterse devral.
4. **Canlı işler tek tek**: SQL, kurye yayını ve birleştirme öncesi main'i yeniden al. Main ilerlediyse kendi dalına birleştir, derle, dene; sonra çık.
   Kökteki `*.html` çakışırsa elle düzeltme: `kaynak/`, `js/`, `css/` çakışmasını çöz, yeniden derle.
5. **Öğrendiğini depoya yaz** (`references/ogrenilenler.md`, MIMARI "8. Açık işler"); hesabın hafızasında kalan bilgi öbür hesaba ulaşmaz.

## Yerel modeller (Ollama)

Fettah'ın isteği (2026-12-28): yerel Ollama ve yerel modeller mutlaka kullanılır. Ollama Fettah'ın Mac'inde çalışır (`http://127.0.0.1:11434`).

- **Bağlan**: bulut oturumunda `list_computer_folders` → `request_computer_folder` (`ai-yonlendirici`), sonra komutu `_host` ile Mac'te çalıştır. Mac kapalıysa bunu Fettah'a söyle, işi onsuz sürdür.
- **Ne verilir**: çocuk metni, soru ve çeldirici, ödev ve oyun içeriği, özet, etiketleme, küçük bağımsız işlev taslağı. Bütün depoyu gerektiren iş (birkaç dosyalık değişiklik, SQL, yetki) verilmez.
- **Çıktı taslaktır**: metin ve doğru şık okunur, kod çalıştırılarak denenir; denetlenmeden depoya girmez.
- **Hangi model** (tek ölçüm, 2026-12-28, 3 örnek iş; listeyi `/api/tags` ile tazele):

| İş | Model | Not |
|---|---|---|
| Çocuk metni, soru | `gemma4:26b-mlx` | En temiz Türkçe, 5-7 sn |
| Kod taslağı, uzun iş | `qwen4:35b-a3b-nvfp4` | Türkçe harf işinde tek doğru kod; metninde araya İngilizce sözcük kaçtı |
| İkinci görüş | `gemma4:31b-mlx` | Temiz, üç kat yavaş (13 sn) |

- `/api/chat`'e `"think": false`, JSON istenirse `"format": "json"`, `"stream": false` ver. Modeller 18-35 GB, bellek 48 GB: aynı anda tek model çalıştır, işleri modele göre sırala. Toplu üretimin örneği `kaynak/klavye_uret.py`.

## Derleme

```bash
cd kaynak && python3 build.py >/dev/null && cp -r out/* ..
```

- css/js değişince html'lerdeki `?v=` özeti değişir; yüzlerce html'in değişmesi olağandır.
- Yeni js/css dosyası `build.py` içindeki `varliklar` listesine eklenir.
- Main'e giden değişiklikten sonra GitHub Actions da derler ve commit atabilir.

## Ekran

- Dil sade Türkçe; düğme ne yapacağını söyler. Arama ve sıralamada Türkçe harf (`toLocaleLowerCase('tr')`, `localeCompare(…, 'tr')`).
- Kullanıcıdan gelen her metin `hx()` ile kaçışlanır.
- Sık yapılan iş menünün içine gömülmez. Sayfanın genel gezinmesi yalnız sol menüdedir.
- 1280 ve 390 pikselde yana taşma olmaz; düğme telefonda en az 44 piksel.
- Yeni bir özellik, SQL'i canlıda yokken sayfayı bozmaz: eksikse gizlenir ya da eski hâliyle çalışır.

## Veritabanı

- Her değişiklik yeni bir `supabase/NN_ad.sql`; tekrar çalıştırılabilir (`create or replace`, `if not exists`). Eski dosya değiştirilmez.
- İşlevler: `security definer set search_path = public`; ardından `revoke all on function … from public, anon, authenticated` ve yalnız gereken role `grant execute`.
- Her `update`/`delete` satırında `where` olur (Supabase API'si yoksa reddeder; yerelde görünmez).
- MIMARI'de dosya durumu ("yazıldı / canlıda") ve "Yeni kurulum" sırası güncellenir.

## Deneme

```bash
bash .claude/skills/ders-atolyesi/scripts/kur.sh          # bütün SQL'ler + uydurma kişiler, birkaç saniye
PORT=8181 node .claude/skills/ders-atolyesi/scripts/tarayici.js .claude/skills/ders-atolyesi/scripts/ornek.js
bash .claude/skills/ders-atolyesi/scripts/kur.sh kapat
```

- `tarayici.js` siteyi gerçek tarayıcıda açar, Supabase isteklerini yerel veritabanına çevirir; canlıya gitmez. Komutları dosyanın başında.
- Kendi deneme dosyanı depo dışına (scratchpad) yaz, `ornek.js`'i örnek al. Ekran görüntüleri `/tmp/da-deneme/resim`; açıp bak.
- Dene: öğretmen, zümre başkanı, yetkisiz ya da başka zümreden kişi, öğrenci, ziyaretçi; boş liste; masaüstü ve telefon. SQL varsa dosyayı ikinci kez de çalıştır.
- **PR'da kendiliğinden çalışır** (`.github/workflows/deneme.yml`, MIMARI 3.3). Bu ortamda tarayıcı yoksa (`chromium` indirilemiyorsa) taslak PR aç, sonucu oradan oku; kırmızıysa düzelt. PR'da "gerçek tarayıcıda denenmedi" yazmadan önce bu sonuca bak.
- **Gerçek giriş** aynı PR'da `girisli` işinde denenir (`scripts/gercek.js`): geçici hesaplar tek kullanımlık kopyada açılır. Canlı projede deneme hesabı açma. Yeni unvan ve menüye eklenen sayfa kendiliğinden kapsanır; yeni bir akış (gönder, onayla) için `olmali(...)` satırı ekle. İki kişinin karşılıklı kullandığı ekran için `scripts/satranc.js` örnektir.
- Yeni sayfa eklenince `scripts/duman.js` listesine de eklenir. İşleve özel deneme yine kendi betiğinle yapılır.
- Giriş yapmadan çağrılan yeni bir işlev bilerek açıldıysa `bash .claude/skills/ders-atolyesi/scripts/kapi.sh yaz` ile listeye eklenir ve nedeni PR'da yazılır.
- Komutlar yaklaşık bir dakikada bitsin; bağımsız denemeleri farklı `PORT` ile aynı anda çalıştır.

## Canlıya alma ("Canlıya al" denince)

1. Çalışma ağacı temiz, dal `origin/main`'i içeriyor, PR başı yerelle aynı mı bak. Main ilerlediyse birleştir, yeniden derle, dene.
2. SQL varsa **önce** o. Öncesinde ve sonrasında ilgili tabloların satır sayısı; sonra işlev gövdelerinin `md5(prosrc)` karşılaştırması, `anon` yetkisi, `raise exception` ile geri alınan gerçek deneme. Deneme verisi kalmadığını doğrula, MIMARI'ye "canlıda" yaz ve gönder.
3. PR'ı taslaktan çıkar, birleştir.
4. Pages yayınını bekle, değişen js/css/html dosyalarının özetini `git show origin/main:DOSYA` ile karşılaştır. Yayın bir iki dakika sürebilir.
5. Fettah'a neyin canlıda olduğunu, neyin canlıda denenmediğini söyle.

## Öğrendikçe güncelle

Fettah'ın isteği: her öğrenilen bu skill'e işlenir. İş bitmeden sor: "Bunu baştan bilsem ne kadar kısalırdı?"

- **Yaz**: beklenmedik davranış ve nedeni, Fettah'ın düzelttiği ya da beğendiği şey, işe yarayan yeni yöntem, düzenekteki eksik.
- **Yazma**: yapılan işlerin listesi (o, MIMARI günlüğünde), koddan zaten okunan şey, gizli ya da kişisel bilgi, emin olunmayan tahmin.
- **Nereye**: kural değiştiyse buraya; tuzak ve çözümü [references/ogrenilenler.md](references/ogrenilenler.md) dosyasına, konusunun altına, bir iki satır. Aynısı varsa onu düzelt; yanlış çıkanı sil.
- Deneme betiği eksik kalırsa betiği düzelt, yanına not düşme.
- Güncelleme işin kendi commit'ine girer ve onunla canlıya çıkar; yalnız skill için PR açmak gerekmez.

Yeni işe başlarken `ogrenilenler.md` dosyasında ilgili başlığa bak.
