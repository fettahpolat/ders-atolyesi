# -*- coding: utf-8 -*-
"""Tasarım Odaklı Düşünme · Oturum 13 ve sonrası.

Her oturum Tasarım 12 düzenindedir: tahta akışı (açılış, en çok 4 kavram,
hikâye videosu, iki Tinkercad görevi, kontrol listesi, günlük), öğrenci adım
adım Tinkercad sayfası, Tinkercad videosu, sınıf defteri metni ve 4 yıllık yol.

Sınıf koşulu: bilgisayar sınıfı; akıllı tahta, bilgisayar, A4 ve kalem var.
Karton, LEGO, post-it, makas ve atık malzeme yok. Yıllık planda fiziksel
malzeme isteyen etkinlikler Tinkercad'e uyarlanmıştır (her oturumun
"uyarlama" alanı neyin değiştiğini söyler).

Öğretmen notları ve Kahoot cevap anahtarı burada değil, gizli
kaynak/ogretmen_verisi.py dosyasındadır. Videolar kaynak/tasarim_video.py ile
üretilir (assets/tasarim-NN-video.mp4, assets/tasarim-NN-tinkercad.mp4).
"""

SVG = {}

# ---------------------------------------------------------------- ORTAK CIZIM

def _b(x, y, w=60, h=30, fill="none", col="#111", lw=5, cikinti=True):
    """Yandan yapı bloğu: gövde + üstte iki çıkıntı. (x, y) gövdenin sol üstü."""
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
    if cikinti:
        cw, ch = w * 0.27, h * 0.4
        for cx in (x + w * 0.25, x + w * 0.75):
            s += (f'<rect x="{cx - cw / 2:.1f}" y="{y - ch:.1f}" width="{cw:.1f}" height="{ch:.1f}" '
                  f'fill="{fill}" stroke="{col}" stroke-width="{lw}"/>')
    return s


def _bu(x, y, w=150, h=75, fill="#fef3c7", col="#111", lw=6, cikinti=True):
    """Üstten yapı bloğu: dikdörtgen + iki daire çıkıntı."""
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
    if cikinti:
        r = h * 0.27
        for cx in (x + w * 0.25, x + w * 0.75):
            s += f'<circle cx="{cx:.1f}" cy="{y + h / 2:.1f}" r="{r:.1f}" fill="#fff" stroke="{col}" stroke-width="{lw - 1}"/>'
    return s


def _t(x, y, s, size=19, col="#111", b=False, anchor="middle"):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}"'
            f'{" font-weight=\"700\"" if b else ""} fill="{col}">{s}</text>')


def _ok(x1, y1, x2, y2, col="#16a34a", lw=7):
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    bx, by = x2 - 14 * math.cos(a), y2 - 14 * math.sin(a)
    p1 = (x2 - 16 * math.cos(a) + 8 * math.sin(a), y2 - 16 * math.sin(a) - 8 * math.cos(a))
    p2 = (x2 - 16 * math.cos(a) - 8 * math.sin(a), y2 - 16 * math.sin(a) + 8 * math.cos(a))
    return (f'<line x1="{x1}" y1="{y1}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{col}" stroke-width="{lw}"/>'
            f'<path d="M {x2} {y2} L {p1[0]:.1f} {p1[1]:.1f} L {p2[0]:.1f} {p2[1]:.1f} Z" fill="{col}"/>')


# ---------------------------------------------------------------- 13 SVG

SVG["kirik_oyuncak"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kırılan tek parça kule ve bir bloğu değiştirilen modüler kule">'
    '<path d="M 40 190 L 40 70 L 55 70 L 55 52 L 75 52 L 75 70 L 95 70 L 95 52 L 115 52 L 115 70 L 130 70 L 130 190 Z" '
    'fill="none" stroke="#111" stroke-width="6"/>'
    '<path d="M 88 70 L 76 104 L 97 126 L 80 160 L 92 190" fill="none" stroke="#dc2626" stroke-width="5"/>'
    + _t(85, 220, "tek parça", 19, "#dc2626", True)
    + _ok(160, 150, 215, 150, "#7d746a", 6)
    + _b(270, 160, 60, 30) + _b(330, 160, 60, 30)
    + _b(270, 118, 60, 30, "#dcfce7", "#16a34a") + _b(330, 118, 60, 30)
    + _b(300, 76, 60, 30)
    + _t(330, 220, "modüler", 19, "#16a34a", True)
    + _t(232, 100, "yeni", 18, "#16a34a", True)
    + _ok(240, 108, 266, 128, "#16a34a", 4)
    + '</svg>')

SVG["modul"] = ('<svg viewBox="0 0 470 220" role="img" aria-label="Aynı tuğlalardan örülmüş duvar, bir tuğla vurgulu">'
    + "".join(f'<rect x="{40 + i * 80 + (40 if r % 2 else 0)}" y="{30 + r * 40}" width="80" height="40" '
              f'fill="{"#fde68a" if (r, i) == (1, 2) else "none"}" stroke="{"#b45309" if (r, i) == (1, 2) else "#111"}" '
              f'stroke-width="{7 if (r, i) == (1, 2) else 5}"/>'
              for r in range(4) for i in range(4 if r % 2 else 5))
    + _t(330, 212, "bir tuğla = bir modül", 20, "#b45309", True)
    + '</svg>')

SVG["standart_olcu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Aynı ölçüde bloklar uyuyor, farklı ölçüde blok uymuyor">'
    + _b(55, 150, 100, 40) + _b(55, 98, 100, 40, "#dcfce7", "#16a34a")
    + '<path d="M 175 75 l 14 16 l 26 -34" fill="none" stroke="#16a34a" stroke-width="7"/>'
    + _t(105, 220, "aynı ölçü: uyar", 19, "#16a34a", True)
    + _b(290, 150, 100, 40)
    + '<rect x="300" y="62" width="150" height="40" fill="#fee2e2" stroke="#dc2626" stroke-width="5"/>'
    + '<rect x="318" y="46" width="40" height="16" fill="#fee2e2" stroke="#dc2626" stroke-width="5"/>'
    + '<rect x="392" y="46" width="40" height="16" fill="#fee2e2" stroke="#dc2626" stroke-width="5"/>'
    + '<rect x="320" y="84" width="36" height="18" fill="#fff" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 4"/>'
    + '<rect x="394" y="84" width="36" height="18" fill="#fff" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 4"/>'
    + '<path d="M 250 60 l 26 26 M 276 60 l -26 26" stroke="#dc2626" stroke-width="7"/>'
    + _t(345, 220, "farklı ölçü: uymaz", 19, "#dc2626", True)
    + '</svg>')

SVG["baglanti"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Alttaki bloğun çıkıntıları üstteki bloğun yuvalarına giriyor">'
    + _b(150, 150, 170, 55)
    + '<rect x="150" y="40" width="170" height="55" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
    + '<rect x="173" y="73" width="38" height="22" fill="#fff" stroke="#111" stroke-width="4" stroke-dasharray="7 5"/>'
    + '<rect x="259" y="73" width="38" height="22" fill="#fff" stroke="#111" stroke-width="4" stroke-dasharray="7 5"/>'
    + _ok(235, 103, 235, 128, "#16a34a", 6)
    + _t(80, 88, "yuva", 20, "#b45309", True) + '<line x1="104" y1="82" x2="170" y2="84" stroke="#111" stroke-width="3"/>'
    + _t(80, 150, "çıkıntı", 20, "#111", True) + '<line x1="112" y1="144" x2="172" y2="140" stroke="#111" stroke-width="3"/>'
    + _t(400, 125, "takılır", 21, "#16a34a", True)
    + '</svg>')

SVG["moduler_guc"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Modüler yapı: değiştir, büyüt, yeniden kur">'
    + _b(20, 150, 50, 26) + _b(70, 150, 50, 26) + _b(20, 114, 50, 26, "#dcfce7", "#16a34a") + _b(70, 114, 50, 26)
    + _t(70, 210, "değiştir", 19, "#111", True)
    + _b(175, 150, 50, 26) + _b(225, 150, 50, 26)
    + '<rect x="275" y="150" width="50" height="26" fill="none" stroke="#16a34a" stroke-width="5" stroke-dasharray="7 5"/>'
    + _t(250, 210, "büyüt", 19, "#111", True)
    + _b(335, 150, 50, 26) + _b(405, 150, 50, 26) + _b(350, 114, 90, 26)
    + _t(395, 210, "yeniden kur", 19, "#111", True)
    + '</svg>')

SVG["blok_olcu"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Yapı bloğunun ölçüleri: 30 × 15, yükseklik 10, çıkıntı 8 × 8 × 4">'
    + _b(90, 100, 270, 90, "#fef3c7", "#111", 6)
    + '<line x1="90" y1="212" x2="360" y2="212" stroke="#111" stroke-width="3"/>'
    + '<line x1="90" y1="204" x2="90" y2="220" stroke="#111" stroke-width="3"/><line x1="360" y1="204" x2="360" y2="220" stroke="#111" stroke-width="3"/>'
    + _t(225, 236, "uzunluk 30 · genişlik 15", 18, "#111", True)
    + '<line x1="60" y1="100" x2="60" y2="190" stroke="#111" stroke-width="3"/>'
    + _t(40, 152, "10", 20, "#111", True)
    + _t(400, 34, "çıkıntı", 18, "#16a34a", True) + _t(400, 56, "8 × 8 × 4", 18, "#16a34a", True)
    + '<line x1="370" y1="62" x2="322" y2="78" stroke="#16a34a" stroke-width="3"/>'
    + '</svg>')

SVG["merdiven"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Altı bloktan üç basamaklı merdiven">'
    + _b(60, 176, 90, 34) + _b(150, 176, 90, 34) + _b(240, 176, 90, 34)
    + _b(150, 128, 90, 34) + _b(240, 128, 90, 34)
    + _b(240, 80, 90, 34, "#dcfce7", "#16a34a")
    + '<line x1="350" y1="210" x2="390" y2="210" stroke="#7d746a" stroke-width="3"/>'
    + _t(420, 216, "0", 20, "#111", True) + _t(420, 168, "10", 20, "#111", True) + _t(420, 120, "20", 20, "#16a34a", True)
    + _t(420, 30, "yükseklik", 17, "#7d746a")
    + '</svg>')


def _s13(svg, box, grid, HANDLE, _ust):
    """Oturum 13 öğrenci adım çizimleri (640 × 340; 1 birim = 5 px)."""
    def yan(x, yb, w=150, h=50, fill="#fef3c7", col="#111", cik=True):
        return _b(x, yb - h, w, h, fill, col, 6, cik)
    G = grid()
    return {
        "ac": svg(box(170, 90, 300, 150) +
                  '<text x="320" y="150" text-anchor="middle" font-size="26" font-weight="700" fill="#111">Log In</text>'
                  '<text x="320" y="196" text-anchor="middle" font-size="20" fill="#111">sınıf kodu + giriş adı</text>',
                  alt="Tinkercad giriş kutusu"),
        "yeni": svg(G + '<text x="320" y="70" text-anchor="middle" font-size="24" fill="#7d746a">çalışma düzlemi</text>',
                    alt="Kareli çalışma düzlemi"),
        "govde": svg(G + yan(245, 300, cik=False) + HANDLE.format(x=387, y=292) +
                     _t(320, 280, "30 × 15", 22, "#b45309", True) +
                     _t(320, 210, "yükseklik 10", 24, "#16a34a", True), alt="Blok gövdesi"),
        "silindir": svg(G + yan(120, 300, cik=False) +
                        '<rect x="430" y="280" width="40" height="20" fill="#fff" stroke="#111" stroke-width="6"/>' +
                        _t(450, 250, "8 × 8 × 4", 22, "#16a34a", True) + _t(195, 230, "gövde", 20, "#7d746a"),
                        alt="Küçük silindir çıkıntı"),
        "kaldir": svg(G + yan(120, 300, cik=False) +
                      '<rect x="430" y="230" width="40" height="20" fill="#fff" stroke="#111" stroke-width="6"/>'
                      '<path d="M 438 222 L 450 196 L 462 222 Z" fill="#111"/>' +
                      _ok(500, 290, 500, 240, "#16a34a", 6) + _t(540, 270, "10", 26, "#16a34a", True) +
                      '<line x1="110" y1="250" x2="480" y2="250" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 6"/>' +
                      _t(195, 236, "aynı hiza", 18, "#2563eb"), alt="Silindir 10 yukarı kaldırıldı"),
        "yerlestir": _ust('<rect x="245" y="123" width="150" height="75" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
                          '<circle cx="282" cy="160" r="20" fill="#fff" stroke="#16a34a" stroke-width="6"/>' +
                          _t(282, 230, "sol yarı", 18, "#16a34a", True), "üstten bakış"),
        "kopya": _ust(_bu(245, 123) + _t(530, 70, "Ctrl + D", 24, "#16a34a", True) +
                      _ok(282, 110, 357, 110, "#16a34a", 5), "iki çıkıntı"),
        "grup": svg(G + yan(245, 300) + box(215, 210, 210, 110, 5, "#0e7490", "14 10") +
                    _t(320, 190, "Group", 30, "#0e7490", True), alt="Group"),
        "cogalt": svg(G + yan(150, 300) + yan(300, 300, fill="#dcfce7", col="#16a34a") +
                      _t(375, 210, "Ctrl + D", 24, "#16a34a", True), alt="İki modül yan yana"),
        "ust": svg(G + yan(150, 300) + yan(300, 300) + yan(225, 250, fill="#dcfce7", col="#16a34a") +
                   _t(530, 240, "10 yukarı", 22, "#16a34a", True), alt="Üst sıraya blok"),
        "merdiven": svg(G + yan(90, 300, 130, 44) + yan(220, 300, 130, 44) + yan(350, 300, 130, 44) +
                        yan(220, 256, 130, 44) + yan(350, 256, 130, 44) + yan(350, 212, 130, 44, "#dcfce7", "#16a34a") +
                        _t(560, 292, "0", 22) + _t(560, 248, "10", 22) + _t(560, 204, "20", 22, "#16a34a", True),
                        alt="Merdiven"),
        "degistir": svg(G + yan(90, 300, 130, 44) + yan(220, 300, 130, 44) + yan(350, 300, 130, 44) +
                        yan(220, 256, 130, 44, "#fee2e2", "#dc2626") + yan(350, 256, 130, 44) +
                        yan(350, 212, 130, 44) +
                        _t(150, 190, "yeni renk", 22, "#dc2626", True) + _ok(190, 200, 250, 225, "#dc2626", 5),
                        alt="Bir blok değiştirildi"),
    }


def _sessions():
    S = {}
    S["tasarim-13"] = {
        "course": "tasarim", "no": 13,
        "title": "LEGO ve Yapı Blokları ile Modüler Tasarım",
        "aim": "Aynı ölçüdeki küçük parçaların (modüllerin) birleşerek büyük yapılar "
               "oluşturduğunu, parçanın değiştirilip yapının büyütülebildiğini görmek; "
               "Tinkercad'de kendi yapı bloğunu tasarlayıp çoğaltarak kurmak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Sınıfta yapı bloğu olmadığı için bloklar Tinkercad'de tasarlanıp "
                    "çoğaltılarak kurulur.",
        "backup": "Tinkercad açılmazsa A4 kareli kâğıda 3 × 1 karelik bloklarla merdiven ve "
                  "köprü planı çizilir; her bloğun üstüne iki küçük daire çıkıntı konur.",
        "notebook": {
            "kazanim": "Modülün ne olduğunu açıklar. Aynı ölçüde yapılan parçaların birbirine "
                       "uyduğunu ve modüler bir yapının onarılıp büyütülebildiğini fark eder.",
            "etkinlik": "Yapı blokları üzerinden modül, standart ölçü ve bağlantı konuşuldu. "
                        "Tinkercad'de bir blok tasarlanıp kopyalarıyla merdiven kuruldu.",
        },
        "yol": ("4. yılda proje büyüdükçe öğrenci onu parçalara bölecek: her parçayı ayrı "
                "tasarlayıp sonra birleştirecek. Bugün aynı ölçüde modül yapıp birleştirmeyi "
                "öğreniyor; bu, büyük bir işi parçalara ayırarak yönetmenin ilk basamağı."),
        "slides": [
            {"kind": "acilis", "title": "Oyuncağın bir parçası kırıldı, hepsi çöpe mi?",
             "lead": "Tek parça oyuncak kırılınca bütünüyle atılır. Bloklardan kurulan bir kalede ise "
                     "yalnızca kırılan bloğu değiştirirsin.",
             "question": "Aynı küçük parçalardan nasıl yüzlerce farklı şey kurulur?",
             "link": "Geçen hafta düz kartondan ölçülü bir kalemlik kurduk; bu hafta küçük, aynı "
                     "parçalarla büyük yapılar kuracağız.",
             "svg": SVG["kirik_oyuncak"]},
            {"kind": "kavram", "no": 1, "name": "Modül",
             "definition": "Tek başına bir parça olan, başka parçalarla birleşip büyük bir bütünü "
                           "oluşturan, tekrar eden birimdir.",
             "examples": ["Duvardaki tuğlaların her biri bir modüldür.",
                          "Sınıf dolabının aynı boydaki gözleri birer modüldür."],
             "ask": "Sınıfımızda modüllerden oluşan neler var?", "svg": SVG["modul"]},
            {"kind": "kavram", "no": 2, "name": "Standart Ölçü",
             "definition": "Bütün modüller aynı ölçüde yapılırsa birbirine tam uyar.",
             "examples": ["Yapı bloklarının çıkıntıları hep aynı aralıktadır; her blok her bloğa takılır.",
                          "AA pil, AA pil yuvası olan her oyuncağa girer."],
             "ask": "Bir blok ötekilerden biraz büyük yapılsa ne olur?", "svg": SVG["standart_olcu"]},
            {"kind": "kavram", "no": 3, "name": "Bağlantı: Çıkıntı ve Yuva",
             "definition": "Modüllerin birbirine tutunduğu yerdir: bir parçanın çıkıntısı ötekinin "
                           "yuvasına girer.",
             "examples": ["Bloğun üstündeki çıkıntılar, üstteki bloğun altındaki boşluğa girer.",
                          "Yapbozun girintisi ve çıkıntısı parçaları birbirine tutturur."],
             "ask": "Bağlantı olmasaydı bloklar üst üste nasıl dururdu?", "svg": SVG["baglanti"]},
            {"kind": "kavram", "no": 4, "name": "Modülerin Gücü",
             "definition": "Modüler bir üründe bozulan parça değiştirilir, ürün büyütülür, aynı "
                           "parçalardan başka bir şey kurulur.",
             "examples": ["Modüler raf: kitap çoğalınca bir göz daha eklersin.",
                          "Oyuncak tren rayı: parça ekleyerek yolu uzatırsın."],
             "ask": "Bozulan parçayı tek başına değiştirebilmek neden iyi?", "svg": SVG["moduler_guc"]},
            {"kind": "video", "title": "Mert'in Yapı Blokları",
             "note": "İzlerken bakın: Mert'in ilk kulesi kırılınca ne oldu?",
             "ask": "Mert ikinci kez neyi farklı yaptı?"},
            {"kind": "gorev", "no": 1, "title": "Tinkercad'de Yapı Bloğu",
             "steps": ["Box getir: 30 × 15, yükseklik 10. Bu bloğun gövdesi.",
                       "Cylinder getir: 8 × 8, yükseklik 4. Bu bir çıkıntı.",
                       "Silindiri siyah koniyle 10 yukarı kaldır, bloğun üstüne koy.",
                       "Ctrl + D ile ikinci çıkıntıyı yap, bloğun öbür yarısına koy.",
                       "Hepsini seç, Group'a bas: ilk modülün hazır."],
             "svg": SVG["blok_olcu"],
             "note": "Bütün bloklar aynı ölçüde olacak. Modülün kuralı bu."},
            {"kind": "gorev", "no": 2, "title": "Modüllerle Kur",
             "steps": ["Bloğu seç, Ctrl + D'ye bas: aynı bloktan bir tane daha.",
                       "Kopyayı yana sürükle; iki blok yan yana dursun.",
                       "Üçüncü bloğu 10 yukarı kaldır, iki bloğun üstüne koy.",
                       "Altı blokla merdiven, köprü ya da kule kur.",
                       "Bir bloğu sil, yerine başka renkte bir kopya koy."],
             "svg": SVG["merdiven"],
             "note": "Her kat 10 yukarıda: 0, 10, 20, 30."},
            {"kind": "kontrol",
             "items": ["Modülün ne olduğunu bir örnekle anlattım.",
                       "Bloğumu 30 × 15 × 10 yapıp iki çıkıntı ekledim.",
                       "Ctrl + D ile bloğumu çoğalttım.",
                       "Bloklarla merdiven, köprü ya da kule kurdum."],
             "extra": "Erken bitirdiysen: 60 × 15 × 10 uzun bir blok tasarla, dört çıkıntı koy. "
                      "Kaç küçük blok onun yerini tutar?"},
            {"kind": "gunluk",
             "question": "Bir ürünü modüllerden yapmak ne işe yarar? Bir örnek ver.",
             "closing": "Son söz: aynı ölçü, sınırsız fikir."},
        ],
        "kahoot": {"title": "Oturum 13 - Modüler Tasarım", "count": 20, "url": ""},
        "video": "assets/tasarim-13-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }
    return S


def _students(svg, box, grid, HANDLE, _ust):
    T = {}
    s = _s13(svg, box, grid, HANDLE, _ust)
    T["tasarim-13"] = {
        "title": "Tinkercad'de Yapı Bloğu",
        "intro": "Önce kendi yapı bloğunu tasarlayacaksın: bir gövde ve iki çıkıntı. Sonra onu "
                 "çoğaltıp bloklarla merdiven kuracaksın. Bütün bloklar aynı ölçüde olacak. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin, yani çalışma düzlemi gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Gövde: Box 30 × 15 × 10",
             "d": "Box'ı zemine sürükle. Köşedeki beyaz kareye tıkla; uzunluk 30, genişlik 15 yaz. "
                  "Üstteki beyaz kareye tıklayıp yüksekliği 10 yap.",
             "stuck": "Ölçü kutusu çıkmazsa köşedeki beyaz kareye bir kez tıkla, sayıyı yaz, Enter'a bas.",
             "svg": s["govde"]},
            {"t": "Çıkıntı: Cylinder 8 × 8 × 4",
             "d": "Şekil listesinden Cylinder'ı zemine sürükle, bloğun yanına bırak. Ölçülerini 8, 8, "
                  "yükseklik 4 yap. Küçük bir düğme gibi oldu.",
             "stuck": "Silindir bloğun içine düştüyse yanına sürükle; önce ölçüyü ayarla.",
             "svg": s["silindir"]},
            {"t": "Çıkıntıyı 10 yukarı kaldır",
             "d": "Silindiri seç. Üstündeki küçük siyah koniyi tutup yukarı çek. Çıkan sayıya tıkla, "
                  "10 yaz, Enter'a bas. Silindir artık bloğun üst yüzüyle aynı hizada.",
             "stuck": "Koniyi bulamazsan silindire tıkla; koni şeklin tam üstünde çıkar.",
             "svg": s["kaldir"]},
            {"t": "Çıkıntıyı bloğun üstüne koy",
             "d": "Sağ üstteki küpün TOP (üst) yüzüne tıkla, yukarıdan bak. Silindiri bloğun sol "
                  "yarısının ortasına sürükle.",
             "stuck": "Silindir yine zemine indiyse yüksekliğini tekrar 10 yap.",
             "svg": s["yerlestir"]},
            {"t": "Ctrl + D: ikinci çıkıntı",
             "d": "Silindir seçiliyken Ctrl + D'ye bas. Aynı yerde bir kopya çıkar. Kopyayı bloğun "
                  "sağ yarısına sürükle.",
             "stuck": "Kopyayı göremiyorsan ilkinin üstündedir; tutup sağa çek.",
             "svg": s["kopya"]},
            {"t": "Hepsini seç, Group'a bas",
             "d": "Gövdeyi ve iki çıkıntıyı çerçeveye al, Group'a bas (Ctrl + G). İlk modülün hazır: "
                  "artık tek parça bir blok.",
             "stuck": "Bir parça seçime girmediyse Shift'e basılı tutup ona da tıkla.",
             "svg": s["grup"]},
            {"t": "Bloğu çoğalt",
             "d": "Bloğu seç, Ctrl + D'ye bas, kopyayı yana sürükle. Aynı ölçüde iki modülün oldu.",
             "stuck": "Kopya ilkine biniyorsa biraz daha uzağa çek, kenarları değsin.",
             "svg": s["cogalt"]},
            {"t": "Üst sıraya çık",
             "d": "Bir kopya daha yap. Siyah koniyle 10 yukarı kaldır, iki bloğun üstüne, ortaya koy. "
                  "Çıkıntılar üstteki bloğun içine girer; gerçek blokta altta bunun için boşluk vardır.",
             "stuck": "Blok havada kaldıysa yüksekliğe bak: üst sıra 10, bir üstü 20 olmalı.",
             "svg": s["ust"]},
            {"t": "Altı blokla merdiven kur",
             "d": "Altta üç, ortada iki, en üstte bir blok olsun. Her kat 10 daha yüksekte: 0, 10, 20.",
             "stuck": "Bloklar kayıyorsa yukarıdan bakıp hizala, sonra yandan kontrol et.",
             "svg": s["merdiven"]},
            {"t": "Bir modülü değiştir",
             "d": "Bir bloğu seç, Delete ile sil. Yerine yeni bir kopya koy, sağ üstteki panelden "
                  "Solid'e tıklayıp rengini değiştir. Merdiven bozulmadı: modülün gücü bu.",
             "stuck": "Silinen yere kopya oturmuyorsa yüksekliği öbür bloklarınkiyle aynı yap.",
             "svg": s["degistir"]},
        ],
        "video": "assets/tasarim-13-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }
    return T


def register_tasarim(SESSIONS, STUDENT, svg, box, grid, HANDLE, _ust):
    SESSIONS.update(_sessions())
    STUDENT.update(_students(svg, box, grid, HANDLE, _ust))
