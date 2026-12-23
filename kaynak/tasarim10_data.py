# -*- coding: utf-8 -*-
"""Tasarım Odaklı Düşünme · Oturum 10–12 tamamlayıcıları.

Oturum 10 (Süper Kanca): öğrenci adım adım sayfası, iki video, 4 yıllık yol ve uyarlama notu.
Oturum 11 ve 12: eksik kalan yol / uyarlama notları.
Kanca ölçüleri (üstten bakış, 10 birim = 1 kare): kol 10 × 60, alt 40 × 10, uç 10 × 25, hepsi 10 yüksek.
"""

SARI, KOYU, YESIL, KIRMIZI, MAVI = "#fef3c7", "#111", "#16a34a", "#dc2626", "#0e7490"


def _r(x, y, w, h, fill=SARI, col=KOYU, lw=6):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'


def _y(x, y, s, size=20, col=KOYU, anchor="middle"):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="700" fill="{col}">{s}</text>'


def kanca(x=240, y=20, b=4, parca=3, vurgu=None, uc=25, kol=10, dolgu=SARI):
    """J kanca, üstten: (x, y) kolun iç sınırının solu; b = bir birimin pikseli."""
    p = [(x - (kol - 10) * b, y, kol * b, 60 * b), (x, y + 60 * b, 40 * b, 10 * b),
         (x + 30 * b, y + (60 - uc) * b, 10 * b, uc * b)]
    return "".join(_r(*q, "#dcfce7" if vurgu == i else dolgu, YESIL if vurgu == i else KOYU)
                   for i, q in enumerate(p[:parca]))


def tek_kanca(x=240, y=20, b=4, uc=25, dolgu=SARI):
    """Group sonrası: tek parça çizgisi."""
    X, Y = (lambda v: x + v * b), (lambda v: y + v * b)
    n = [(0, 0), (10, 0), (10, 60), (30, 60), (30, 60 - uc), (40, 60 - uc), (40, 70), (0, 70)]
    return ('<path d="M ' + " L ".join(f"{X(a)} {Y(c)}" for a, c in n) +
            f' Z" fill="{dolgu}" stroke="{KOYU}" stroke-width="7" stroke-linejoin="round"/>')


def _adimlar(svg, box, grid, _ust):
    G = grid()
    return [
        {"t": "Fikir dosyanı yanına koy",
         "d": "Kâğıdında problem cümlen, üç küçük fikrin ve seçtiğin kanca olmalı. Bilgisayarda bu seçtiğin "
              "kancayı kuracaksın.",
         "stuck": "Kâğıdın eksikse önce problem cümleni yaz: Kim? Ne oluyor? Neden?",
         "svg": svg(box(210, 20, 220, 290) +
                    '<line x1="210" y1="85" x2="430" y2="85" stroke="#111" stroke-width="4"/>'
                    '<line x1="210" y1="165" x2="430" y2="165" stroke="#111" stroke-width="4"/>' +
                    _y(320, 62, "1. Sorun", 22) + _y(320, 133, "2. Üç fikir", 22) +
                    _y(320, 200, "3. Seçtiğim", 22, KIRMIZI) + kanca(300, 215, 1.1), alt="Üç bölümlü fikir dosyası")},
        {"t": "Tinkercad'i aç",
         "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç. "
              "Öğretmeninin verdiği sınıf kodunu yaz, “Join with Login Code” seç, giriş adını yaz.",
         "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
         "svg": svg(box(170, 90, 300, 150) + _y(320, 150, "Log In", 26) + _y(320, 196, "sınıf kodu + giriş adı"),
                    alt="Tinkercad giriş kutusu")},
        {"t": "Yeni bir 3D tasarım başlat",
         "d": "Yeni bir 3B tasarım oluştur. Sol üstteki küpün TOP (üst) yüzüne tıkla. Kancayı zeminde yatarken, "
              "yukarıdan bakarak kuracağız.",
         "stuck": "Küpü bulamazsan sol üst köşeye bak.",
         "svg": _ust(_r(270, 110, 100, 100, "#fff", KOYU, 5) + _y(320, 170, "TOP", 28), "üstten bakış")},
        {"t": "Birinci kutu: KOL",
         "d": "Box'ı zemine sürükle. Köşedeki beyaz kareye tıkla: uzunluk 10, genişlik 60 yaz. Üstteki beyaz "
              "kareye tıkla, yüksekliği 10 yap. Bu, kancanın uzun kolu.",
         "stuck": "Ölçü kutusu çıkmazsa köşedeki beyaz kareye bir kez tıkla, sayıyı yaz, Enter'a bas.",
         "svg": _ust(kanca(parca=1, vurgu=0) + _y(360, 150, "10 × 60", 24, YESIL), "kol")},
        {"t": "İkinci kutu: ALT",
         "d": "Yeni bir Box getir. Uzunluk 40, genişlik 10, yükseklik 10 yap. Bu parça çantanın askısını taşıyacak.",
         "stuck": "Kutu yanlış yöne uzadıysa iki sayının yerini değiştir.",
         "svg": _ust(kanca(parca=1) + _r(380, 140, 160, 40, "#dcfce7", YESIL) + _y(460, 215, "40 × 10", 24, YESIL),
                     "alt parça")},
        {"t": "Kol ile altı birleştir",
         "d": "Alt parçayı sürükle, kolun alt ucuna değdir. Sol kenarları aynı hizada olsun. Şimdi bir L harfi gibi.",
         "stuck": "Arada boşluk kalırsa ok tuşlarıyla azar azar yaklaştır.",
         "svg": _ust(kanca(parca=2, vurgu=1) + f'<circle cx="260" cy="260" r="34" fill="none" stroke="{KIRMIZI}" '
                     'stroke-width="5"/>' + _y(130, 266, "burası değsin", 20, KIRMIZI), "L harfi")},
        {"t": "Üçüncü kutu: UÇ",
         "d": "Bir Box daha getir. Uzunluk 10, genişlik 25, yükseklik 10 yap. Alt parçanın sağ ucunun üstüne "
              "değdir. L harfi J oldu.",
         "stuck": "Uç alt parçaya değmiyorsa çanta oradan kayar; yaklaştır, değsin.",
         "svg": _ust(kanca(vurgu=2) + _y(470, 220, "10 × 25", 24, YESIL), "J harfi")},
        {"t": "Askı sığar mı, bak",
         "d": "Kol ile uç arasında 20 birim boşluk var: 40 − 10 − 10 = 20. Çantanın askısı bu boşluğa girecek. "
              "Tasarımcı boşluğu hep kontrol eder.",
         "stuck": "Boşluk dar çıktıysa alt parçanın uzunluğuna bak: 40 olmalı.",
         "svg": _ust(kanca() + f'<line x1="284" y1="215" x2="356" y2="215" stroke="{MAVI}" stroke-width="5"/>'
                     f'<path d="M 280 215 l 12 -7 v 14 z M 360 215 l -12 -7 v 14 z" fill="{MAVI}"/>' +
                     _y(320, 200, "20", 26, MAVI), "askının yeri")},
        {"t": "Üç kutuyu birden seç",
         "d": "Boş bir yerden başla, fareyle üç kutuyu içine alan bir çerçeve çiz. Üçü birden seçili olsun.",
         "stuck": "Biri seçilmediyse Shift'e basılı tut, ona da tıkla.",
         "svg": _ust(kanca() + f'<rect x="215" y="8" width="210" height="304" fill="none" stroke="{MAVI}" '
                     'stroke-width="5" stroke-dasharray="14 10"/>' + _y(500, 160, "hepsi", 24, MAVI))},
        {"t": "Group'a bas",
         "d": "Üçü seçiliyken Group düğmesine bas. Üç kutu tek parça oldu. Bir ucundan sürükle: bütün kanca "
              "birlikte geliyorsa doğru yaptın.",
         "stuck": "Bir parça ayrı kaldıysa Ctrl + Z yap, üçünü yeniden seç.",
         "svg": _ust(tek_kanca() + _y(500, 150, "Group", 30, YESIL), "tek parça kanca")},
        {"t": "Döndür, arkadan bak",
         "d": "Farenin sağ tuşuna basılı tutup görünümü döndür. Havada duran ya da eksik bir yer var mı?",
         "stuck": "Model gözden kaybolduysa F tuşuna bas, görünüm ona döner.",
         "svg": svg(G + '<path d="M 170 290 V 250 H 470 V 290 Z" fill="#fef3c7" stroke="#111" stroke-width="7"/>'
                    f'<path d="M 200 170 Q 320 90 440 170" fill="none" stroke="{YESIL}" stroke-width="7"/>'
                    f'<path d="M 452 182 l -22 -4 l 14 -16 z" fill="{YESIL}"/>' +
                    _y(320, 80, "döndür", 24, YESIL), alt="Kancanın yandan görünüşü ve döndürme oku")},
        {"t": "Kendi iyileştirmeni ekle",
         "d": "Bir tanesini seç. Kapak: Box 20 × 4 × 10, kol ile ucun arasına, en üste koy. Uzun uç: ucun üstüne "
              "Box 10 × 10 × 10 ekle. Kalın kol: kolun soluna Box 5 × 60 × 10 yasla. Kapağa başka renk ver.",
         "stuck": "Kararsız kaldıysan problem cümleni oku: çanta neden düşüyordu? Onu çözen fikri seç.",
         "svg": _ust(tek_kanca() + _r(280, 160, 80, 16, "#fee2e2", KIRMIZI, 5) +
                     f'<line x1="440" y1="120" x2="350" y2="158" stroke="{KIRMIZI}" stroke-width="4"/>' +
                     _y(490, 112, "kapak", 24, KIRMIZI), "senin fikrin")},
        {"t": "Kancanı anlat",
         "d": "Tasarımının adını “super-kanca” yap. Sonra sıra arkadaşına üç cümle söyle: Sorun ne? Çözümün ne? "
              "Neden işe yarar?",
         "stuck": "Şöyle başla: “Hiç çantan yerde ezildi mi?”",
         "svg": svg("".join(box(30 + i * 200, 90, 170, 120) + _y(115 + i * 200, 145, a, 24) + _y(115 + i * 200, 182, b, 18, "#7d746a")
                            for i, (a, b) in enumerate((("1. Sorun", "çanta düşüyor"), ("2. Çözüm", "benim kancam"),
                                                        ("3. Neden iyi?", "çanta kaymaz")))), alt="Üç cümlelik konuşma")},
    ]


def register_tasarim10(SESSIONS, STUDENT, svg, box, grid, _ust):
    d = SESSIONS["tasarim-10"]
    d["yol"] = ("4. yılda öğrenci kendi projesini problemden sunuma kadar tek başına yürütecek. Bugün aynı yolu "
                "ilk kez, küçük bir sorunla ve baştan sona yürüyor: sorun, fikir, eskiz, model, anlatım.")
    d["uyarlama"] = ("Yıllık plandaki Canva dosyası yerine fikir dosyası A4 kâğıda hazırlanır; seçilen kanca "
                     "Tinkercad'de kurulur. Başka malzeme gerekmez.")
    d["notebook"]["etkinlik"] = ("Sıra kancası sorunu için fikir dosyası hazırlandı. Seçilen kanca Tinkercad'de "
                                 "kuruldu, iyileştirildi ve kısa sunumlarla tanıtıldı.")
    d["video"] = "assets/tasarim-10-video.mp4"
    d["video_note"] = "45 saniye, sessiz, altyazılı. Altyazıları sen ya da gönüllü bir öğrenci sesli okur."
    sl = d["slides"]
    sl.insert(next(i for i, s in enumerate(sl) if s["kind"] == "gorev"), {
        "kind": "video", "title": "Defne'nin Süper Kancası",
        "note": "İzlerken sayın: Defne kaç fikir çizdi, hangisini seçti?",
        "ask": "Defne kancasına sonradan ne ekledi? Neden?"})
    for s in sl:
        if s["kind"] == "gorev" and s["no"] == 2:
            s["svg"] = ('<svg viewBox="0 0 440 260" role="img" aria-label="Giriş sırası: Log In, sınıf kodu, giriş adı">'
                        + "".join(_r(70, 15 + i * 82, 300, 56, "none", KOYU, 6) + _y(220, 51 + i * 82, t, 22)
                                  for i, t in enumerate(("Log In", "Sınıf kodu", "Giriş adı")))
                        + "".join(f'<path d="M 220 {75 + i * 82} v 10" stroke="{YESIL}" stroke-width="6"/>'
                                  f'<path d="M 210 {83 + i * 82} h 20 l -10 12 z" fill="{YESIL}"/>' for i in range(2))
                        + '</svg>')
        if s["kind"] == "gorev" and s["no"] == 3:
            s["steps"] = ["“Box” getir: 10 × 60, yükseklik 10. Bu, kol.",
                          "İkinci Box: 40 × 10. Kolun alt ucuna değdir.",
                          "Üçüncü Box: 10 × 25. Sağ ucun üstüne değdir: J harfi.",
                          "Hepsini seç, “Group” tıkla.",
                          "Kendi iyileştirmeni ekle: kapak, uzun uç ya da kalın kol."]
            s["note"] = "Bütün parçaların yüksekliği 10. Kol ile uç arasında 20 birim boşluk kalır."

    STUDENT["tasarim-10"] = {
        "title": "Tinkercad'de Süper Kanca",
        "intro": "Fikir dosyanda seçtiğin kancayı üç kutuyla kuracaksın: kol, alt ve uç. Sonra kendi "
                 "iyileştirmeni ekleyip arkadaşına anlatacaksın. Takılırsan parmak kaldır.",
        "steps": _adimlar(svg, box, grid, _ust),
        "video": "assets/tasarim-10-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }

    SESSIONS["tasarim-11"]["yol"] = (
        "4. yılda öğrenci projesinin prototipini yapıp deneyecek. Bugün ilk modelin mükemmel olmasının "
        "gerekmediğini, hızlı ve ucuz denemelerle öğrenildiğini görüyor.")
    SESSIONS["tasarim-11"]["uyarlama"] = (
        "Yıllık plandaki oyun hamuru ve çubuk yerine A4 kâğıt ve Tinkercad kullanılır; aynı denge ve "
        "dayanıklılık denemesi kitap standıyla yapılır.")
    SESSIONS["tasarim-12"]["uyarlama"] = (
        "Yıllık plandaki makas ve atık mukavva yerine açınım, katlama ve ölçü Tinkercad'de 3 mm kalınlıkta "
        "levhalarla çalışılır; ürün telefon standı yerine kalemliktir.")
