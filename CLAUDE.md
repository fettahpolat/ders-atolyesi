# Ders Atölyesi

Her işe `.claude/skills/ders-atolyesi/SKILL.md` ile başla; çalışma biçimi ve deneme düzeneği oradadır.
Sistemin ayrıntısı `docs/MIMARI.md`'de. Dosya uzun: başlıkları `grep -n "^##"` ile bul, yalnız ilgili bölümü oku.

Fettah iki ayrı Claude hesabıyla çalışır; hesaplar birbirinin konuşmasını ve hafızasını görmez. Ortak yer bu depodur:
işe başlamadan SKILL.md'deki "İki hesap birlikte" bölümünü uygula.

Hiçbir işte atlanmayanlar:

- Depo herkese açık. Gerçek ad, öğrenci bilgisi, şifre ya da anahtar hiçbir dosyaya, commit'e, PR'a girmez.
- Birleştirme ve canlı veritabanına SQL, yalnız Fettah o iş için "Canlıya al" deyince yapılır.
- Kökteki `*.html` derlemeden çıkar; değişiklik `kaynak/`, `js/` ya da `css/` içinde yapılır.
- PR'da "Otomatik deneme" yeşil olmadan iş bitmiş sayılmaz.
