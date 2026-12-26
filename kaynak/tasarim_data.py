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


def _ekran(ic, etiket=""):
    """Öğrenci adım çizimleri için basit tarayıcı penceresi (data._ekran ile aynı)."""
    alt = (f'<text x="320" y="326" text-anchor="middle" font-size="20" fill="#7d746a">{etiket}</text>'
           if etiket else "")
    return ('<svg viewBox="0 0 640 340" role="img" aria-label="' + (etiket or "ekran") + '">'
            '<rect x="70" y="20" width="500" height="280" rx="14" fill="none" stroke="#111" stroke-width="6"/>'
            '<line x1="70" y1="58" x2="570" y2="58" stroke="#111" stroke-width="4"/>'
            '<circle cx="94" cy="39" r="6" fill="#111"/><circle cx="114" cy="39" r="6" fill="#111"/>'
            '<circle cx="134" cy="39" r="6" fill="#111"/>' + ic + alt + '</svg>')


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
        "kahoot": {"title": "Oturum 13 - Modüler Tasarım", "count": 20, "url": "https://create.kahoot.it/creator/1ad76826-3b50-4034-9a2a-c9b4ff87c169"},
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



# ---------------------------------------------------------------- 14 SVG

def _sise(x, yb, w=24, h=60, fill="none", col="#111", lw=5, kesik=None):
    """Yandan pet şişe: gövde + boyun + kapak. kesik: gövdenin kesileceği yükseklik (px)."""
    nw, nh, kw, kh = w * 0.4, h * 0.25, w * 0.46, h * 0.08
    s = f'<rect x="{x}" y="{yb - h}" width="{w}" height="{h}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
    s += (f'<rect x="{x + (w - nw) / 2:.1f}" y="{yb - h - nh:.1f}" width="{nw:.1f}" height="{nh:.1f}" '
          f'fill="{fill}" stroke="{col}" stroke-width="{lw}"/>')
    s += (f'<rect x="{x + (w - kw) / 2:.1f}" y="{yb - h - nh - kh:.1f}" width="{kw:.1f}" height="{kh:.1f}" '
          f'fill="{col}" stroke="{col}" stroke-width="{lw}"/>')
    if kesik:
        s += (f'<line x1="{x - 8}" y1="{yb - kesik}" x2="{x + w + 8}" y2="{yb - kesik}" stroke="#dc2626" '
              f'stroke-width="{max(3, lw - 1)}" stroke-dasharray="8 6"/>')
    return s


def _bitki(cx, yt, k=1.0, col="#16a34a"):
    """Saksı ağzından çıkan fide: sap + iki yaprak. yt: toprak çizgisi."""
    h = 46 * k
    return (f'<line x1="{cx}" y1="{yt}" x2="{cx}" y2="{yt - h:.1f}" stroke="{col}" stroke-width="{5 * k:.1f}"/>'
            f'<path d="M {cx} {yt - h * 0.55:.1f} q {-26 * k:.1f} {-6 * k:.1f} {-30 * k:.1f} {-26 * k:.1f} '
            f'q {22 * k:.1f} {0:.1f} {30 * k:.1f} {26 * k:.1f} Z" fill="{col}"/>'
            f'<path d="M {cx} {yt - h * 0.8:.1f} q {26 * k:.1f} {-6 * k:.1f} {30 * k:.1f} {-26 * k:.1f} '
            f'q {-22 * k:.1f} 0 {-30 * k:.1f} {26 * k:.1f} Z" fill="{col}"/>')


def _saksi(x, yb, w, h, duvar=5, fill="#fef3c7", col="#111", lw=5, delik=True, bitki=False):
    """Kesit: içi boş, tabanı kapalı saksı."""
    s = (f'<path d="M {x} {yb - h} L {x} {yb} L {x + w} {yb} L {x + w} {yb - h} L {x + w - duvar} {yb - h} '
         f'L {x + w - duvar} {yb - duvar} L {x + duvar} {yb - duvar} L {x + duvar} {yb - h} Z" '
         f'fill="{fill}" stroke="{col}" stroke-width="{lw}" stroke-linejoin="round"/>')
    if delik:
        for dx in (0.32, 0.5, 0.68):
            cx = x + w * dx
            s += f'<rect x="{cx - 4:.1f}" y="{yb - duvar - 1:.1f}" width="8" height="{duvar + 2}" fill="#fff" stroke="none"/>'
    if bitki:
        yt = yb - h * 0.25
        s += f'<line x1="{x + duvar}" y1="{yt:.1f}" x2="{x + w - duvar}" y2="{yt:.1f}" stroke="#92400e" stroke-width="5"/>'
        s += _bitki(x + w / 2, yt, w / 110)
    return s


SVG["sise_saksi"] = ('<svg viewBox="0 0 470 245" role="img" aria-label="Çöpe giden şişeler ve şişeden yapılmış saksı">'
    + _sise(58, 112, 24, 60) + _sise(90, 104, 24, 60) + _sise(122, 114, 24, 60)
    + '<path d="M 40 100 L 52 210 L 152 210 L 164 100 Z" fill="none" stroke="#111" stroke-width="6"/>'
    + '<line x1="30" y1="100" x2="174" y2="100" stroke="#111" stroke-width="7"/>'
    + _t(102, 238, "çöp", 19, "#dc2626", True)
    + _ok(195, 155, 265, 155, "#16a34a", 7)
    + _saksi(300, 210, 110, 110, 7, bitki=True)
    + _t(355, 238, "saksı", 19, "#16a34a", True)
    + '</svg>')

SVG["geri_donusum"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Atık şişe fabrikada eritilip yeni malzemeye dönüşüyor">'
    + _sise(30, 170, 34, 80)
    + _t(47, 205, "atık", 19, "#111", True)
    + _ok(80, 130, 125, 130, "#111", 6)
    + '<path d="M 140 175 L 140 105 L 175 85 L 175 105 L 210 85 L 210 105 L 245 85 L 245 175 Z" fill="none" stroke="#111" stroke-width="6"/>'
    + '<rect x="222" y="50" width="16" height="40" fill="none" stroke="#111" stroke-width="5"/>'
    + _t(192, 205, "eritilir", 19, "#111", True)
    + _ok(258, 130, 303, 130, "#111", 6)
    + "".join(f'<circle cx="{320 + (i % 3) * 16}" cy="{122 + (i // 3) * 16}" r="6" fill="#16a34a"/>' for i in range(6))
    + _t(337, 205, "yeni malzeme", 19, "#16a34a", True)
    + _ok(370, 130, 405, 130, "#111", 6)
    + _sise(420, 170, 34, 80, "#dcfce7", "#16a34a")
    + '</svg>')

SVG["yeniden_kullan"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kavanoz kalemlik olarak, şişe saksı olarak yeniden kullanılıyor">'
    + '<line x1="78" y1="40" x2="70" y2="120" stroke="#2563eb" stroke-width="6"/>'
    + '<line x1="100" y1="34" x2="100" y2="120" stroke="#dc2626" stroke-width="6"/>'
    + '<line x1="122" y1="44" x2="128" y2="120" stroke="#111" stroke-width="6"/>'
    + '<rect x="50" y="80" width="100" height="110" rx="10" fill="none" stroke="#111" stroke-width="6"/>'
    + '<rect x="46" y="70" width="108" height="14" fill="none" stroke="#111" stroke-width="5"/>'
    + _t(100, 220, "kavanoz → kalemlik", 18, "#111", True)
    + _sise(270, 190, 50, 110, "none", "#7d746a", 4, 70)
    + _ok(335, 150, 362, 150, "#16a34a", 5)
    + _saksi(372, 190, 60, 70, 5, bitki=True)
    + _t(350, 220, "şişe → saksı", 18, "#111", True)
    + '</svg>')

SVG["azalt_sira"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Önce azalt, sonra yeniden kullan, en son geri dönüştür">'
    + '<rect x="70" y="20" width="380" height="54" fill="#dcfce7" stroke="#16a34a" stroke-width="6"/>'
    + '<rect x="110" y="86" width="300" height="54" fill="none" stroke="#111" stroke-width="6"/>'
    + '<rect x="125" y="152" width="270" height="54" fill="none" stroke="#111" stroke-width="6"/>'
    + _t(260, 56, "1. AZALT", 24, "#16a34a", True)
    + _t(260, 122, "2. YENİDEN KULLAN", 22, "#111", True)
    + _t(260, 188, "3. GERİ DÖNÜŞTÜR", 19, "#111", True)
    + _ok(30, 30, 30, 200, "#7d746a", 6)
    + _t(30, 222, "en son", 15, "#7d746a", True) + _t(30, 16, "önce", 15, "#16a34a", True)
    + '</svg>')

SVG["surdurulebilir"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sürdürülebilir tasarım: az malzeme, uzun ömür, ayrılabilir parça">'
    + '<path d="M 40 60 L 50 170 L 110 170 L 120 60" fill="none" stroke="#111" stroke-width="4"/>'
    + _t(80, 210, "az malzeme", 18, "#111", True)
    + '<rect x="185" y="70" width="100" height="90" rx="8" fill="none" stroke="#111" stroke-width="6"/>'
    + '<rect x="205" y="100" width="40" height="22" fill="none" stroke="#111" stroke-width="4"/>'
    + '<rect x="245" y="106" width="6" height="10" fill="#111"/>'
    + _ok(300, 112, 258, 112, "#16a34a", 5)
    + _t(235, 210, "uzun ömür", 18, "#111", True)
    + '<rect x="335" y="80" width="52" height="80" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
    + '<rect x="405" y="80" width="52" height="80" fill="#dcfce7" stroke="#16a34a" stroke-width="6"/>'
    + _ok(380, 60, 340, 60, "#7d746a", 4) + _ok(412, 60, 452, 60, "#7d746a", 4)
    + _t(396, 210, "parçalar ayrılır", 18, "#111", True)
    + '</svg>')

SVG["sise_olcu"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Pet şişe modelinin ölçüleri">'
    + _sise(80, 220, 80, 150, "#fef3c7", "#111", 6)
    + _t(195, 150, "gövde 60 × 60 × 120", 19, "#111", True, "start")
    + _t(195, 66, "boyun 24 × 24 × 30", 19, "#111", True, "start")
    + _t(195, 34, "kapak 28 × 28 × 10", 19, "#111", True, "start")
    + '<line x1="190" y1="60" x2="140" y2="62" stroke="#111" stroke-width="3"/>'
    + '<line x1="190" y1="28" x2="144" y2="26" stroke="#111" stroke-width="3"/>'
    + _t(195, 205, "üçünü Align ile ortala", 19, "#16a34a", True, "start")
    + '</svg>')

SVG["saksi_kesit"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Saksının kesiti: duvar 3, taban 3, yükseklik 70, su delikleri">'
    + _saksi(140, 210, 150, 150, 9, bitki=False)
    + '<line x1="115" y1="60" x2="115" y2="210" stroke="#111" stroke-width="3"/>'
    + _t(96, 140, "70", 20, "#111", True)
    + _t(330, 82, "duvar 3", 19, "#b45309", True, "start") + '<line x1="325" y1="76" x2="290" y2="90" stroke="#b45309" stroke-width="3"/>'
    + _t(330, 192, "taban 3", 19, "#b45309", True, "start") + '<line x1="325" y1="186" x2="290" y2="204" stroke="#b45309" stroke-width="3"/>'
    + _t(215, 236, "su delikleri", 18, "#2563eb", True) + '<line x1="215" y1="220" x2="215" y2="212" stroke="#2563eb" stroke-width="3"/>'
    + '</svg>')


def _s14(svg, box, grid, HANDLE, _ust):
    """Oturum 14 öğrenci adım çizimleri (640 × 340; 1 birim = 1,6 px)."""
    G = grid()
    X, YB, W = 272, 300, 96                        # gövde: 60 birim = 96 px

    def govde(h=192, fill="#fef3c7", col="#111"):
        return f'<rect x="{X}" y="{YB - h}" width="{W}" height="{h}" fill="{fill}" stroke="{col}" stroke-width="6"/>'
    boyun = '<rect x="300.8" y="60" width="38.4" height="48" fill="{f}" stroke="{c}" stroke-width="6"/>'
    kapak = '<rect x="297.6" y="44" width="44.8" height="16" fill="{f}" stroke="{c}" stroke-width="6"/>'
    sise = govde() + boyun.format(f="#fef3c7", c="#111") + kapak.format(f="#fef3c7", c="#111")
    kesik = govde(112)
    oyuk = _saksi(X, YB, W, 112, 5, delik=False)
    return {
        "ac": _s13(svg, box, grid, HANDLE, _ust)["ac"],
        "yeni": _s13(svg, box, grid, HANDLE, _ust)["yeni"],
        "govde": svg(G + govde() + _t(470, 200, "60 × 60 × 120", 22, "#b45309", True), alt="Şişe gövdesi"),
        "boyun": svg(G + govde() + boyun.format(f="#dcfce7", c="#16a34a") +
                     _t(470, 80, "24 × 24 × 30", 22, "#16a34a", True) +
                     _t(470, 110, "120 yukarıda", 20, "#16a34a"), alt="Şişe boynu"),
        "kapak": svg(G + govde() + boyun.format(f="#fef3c7", c="#111") + kapak.format(f="#dcfce7", c="#16a34a") +
                     _t(470, 50, "28 × 28 × 10", 22, "#16a34a", True) +
                     _t(470, 80, "150 yukarıda", 20, "#16a34a"), alt="Şişe kapağı"),
        "hizala": _ust('<circle cx="320" cy="160" r="70" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
                       '<circle cx="400" cy="110" r="30" fill="none" stroke="#7d746a" stroke-width="5" stroke-dasharray="8 6"/>'
                       '<circle cx="320" cy="160" r="30" fill="#fff" stroke="#16a34a" stroke-width="6"/>' +
                       _ok(385, 125, 345, 150, "#16a34a", 5) +
                       '<circle cx="320" cy="38" r="8" fill="#111"/><circle cx="96" cy="160" r="8" fill="#111"/>' +
                       _t(470, 66, "Align (L)", 22, "#16a34a", True) + _t(470, 92, "ortadaki noktalar", 19, "#16a34a", True), "üstten bakış"),
        "grup": svg(G + sise + box(240, 30, 160, 285, 5, "#0e7490", "14 10") +
                    _t(510, 170, "Group", 30, "#0e7490", True), alt="Şişe tek parça"),
        "bicak": svg(G + sise + '<rect x="256" y="60" width="128" height="128" fill="none" stroke="#7d746a" '
                     'stroke-width="5" stroke-dasharray="10 7"/>' +
                     _t(510, 110, "Hole", 26, "#7d746a", True) + _t(510, 140, "80 × 80 × 80", 20, "#7d746a") +
                     _t(510, 168, "70 yukarıda", 20, "#7d746a"), alt="Delik kutusu"),
        "kesildi": svg(G + kesik + _t(500, 230, "70'ten kesildi", 22, "#16a34a", True) +
                       '<line x1="240" y1="188" x2="400" y2="188" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/>',
                       alt="Kesilmiş şişe"),
        "oy": svg(G + kesik + '<rect x="276.8" y="183" width="86.4" height="112" fill="none" stroke="#7d746a" '
                  'stroke-width="5" stroke-dasharray="10 7"/>' +
                  _t(500, 210, "Hole silindir", 22, "#7d746a", True) + _t(500, 240, "54 × 54 × 70", 20, "#7d746a") +
                  _t(500, 268, "3 yukarıda", 20, "#7d746a"), alt="Delik silindir"),
        "oyuldu": svg(G + oyuk + _t(500, 210, "duvar 3", 22, "#b45309", True) +
                      _t(500, 245, "taban 3", 22, "#b45309", True) + _t(320, 170, "kesit", 18, "#7d746a"),
                      alt="İçi oyulmuş saksı"),
        "delik": _ust('<circle cx="320" cy="160" r="70" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
                      '<circle cx="320" cy="160" r="63" fill="#fff" stroke="#111" stroke-width="3"/>' +
                      "".join(f'<circle cx="{cx}" cy="{cy}" r="9" fill="none" stroke="#2563eb" stroke-width="5" stroke-dasharray="5 4"/>'
                              for cx, cy in ((296, 150), (344, 150), (320, 186))) +
                      _t(490, 70, "üç su deliği", 22, "#2563eb", True), "üstten bakış"),
        "bitti": svg(G + _saksi(X, YB, W, 112, 5, "#dbeafe", "#1d4ed8") +
                     '<path d="M 470 150 l 18 20 l 34 -44" fill="none" stroke="#16a34a" stroke-width="8"/>' +
                     _t(500, 220, "içi boş,", 20, "#16a34a", True) + _t(500, 246, "tabanı kapalı", 20, "#16a34a", True), alt="Saksı hazır"),
    }


def _ses14():
    return {"tasarim-14": {
        "course": "tasarim", "no": 14,
        "title": "Geri Dönüştürülebilir Malzemelerle Sürdürülebilir Tasarım",
        "aim": "Atığın yeni bir ürünün malzemesi olabileceğini, önce azaltmanın sonra yeniden "
               "kullanmanın en son geri dönüştürmenin geldiğini fark etmek; Tinkercad'de pet şişeyi "
               "kesip oyarak saksıya çevirmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Sınıfta atık malzeme ve makas olmadığı için pet şişeden saksı Tinkercad'de "
                    "dijital model olarak yapılır.",
        "backup": "Tinkercad açılmazsa evdeki bir atığın (şişe, kavanoz, kutu) yeni işi A4'e çizilir: "
                  "önce hâli, sonra yeni hâli ve hangi parçasının değiştiği.",
        "notebook": {
            "kazanim": "Geri dönüşüm ile yeniden kullanımı ayırt eder. Atığı azaltmanın önemini ve "
                       "sürdürülebilir bir tasarımın özelliklerini açıklar.",
            "etkinlik": "Azalt, yeniden kullan, geri dönüştür sırası konuşuldu. Tinkercad'de pet şişe "
                        "modellenip delik şekilleriyle saksıya çevrildi.",
        },
        "yol": ("4. yılda öğrenci projesinin malzemesini seçerken doğaya etkisini de düşünecek. Bugün "
                "bir atığı yeni bir ürüne dönüştürmeyi ve Hole ile Align araçlarıyla bir modeli kesip "
                "oymayı öğreniyor; ikisi de proje tasarımında sık kullanacağı beceriler."),
        "slides": [
            {"kind": "acilis", "title": "Her gün kaç şişe çöpe gidiyor?",
             "lead": "Su içtik, şişe çöpe. Meyve suyu bitti, şişe yine çöpe. Çöp kovası çabucak doluyor.",
             "question": "Çöpe gidecek bir şişe başka neye dönüşebilir?",
             "link": "Geçen hafta aynı modüllerle yapılar kurduk; bu hafta atılacak bir şeyi yeni bir "
                     "ürüne çevireceğiz.",
             "svg": SVG["sise_saksi"]},
            {"kind": "kavram", "no": 1, "name": "Atık ve Geri Dönüşüm",
             "definition": "Atık, kullanılıp atılan şeydir. Geri dönüşüm, atığın fabrikada işlenip yeni "
                           "bir malzemeye çevrilmesidir.",
             "examples": ["Kırık cam şişeler eritilir, yeni cam şişe yapılır.",
                          "Atık kâğıttan yeniden kâğıt ve karton üretilir."],
             "ask": "Evde en çok hangi atık çıkıyor?", "svg": SVG["geri_donusum"]},
            {"kind": "kavram", "no": 2, "name": "Yeniden Kullanım",
             "definition": "Bir eşyayı atmadan, olduğu gibi ya da küçük bir değişiklikle başka bir işte "
                           "kullanmaktır.",
             "examples": ["Boş reçel kavanozunda kalem saklamak.",
                          "Pet şişeyi kesip saksı yapmak."],
             "ask": "Çöpe atmadan önce bir eşyaya hangi yeni işi verebilirsin?", "svg": SVG["yeniden_kullan"]},
            {"kind": "kavram", "no": 3, "name": "Azalt, Yeniden Kullan, Geri Dönüştür",
             "definition": "En iyisi atığı hiç çıkarmamaktır: önce azalt, sonra yeniden kullan, en son "
                           "geri dönüştür.",
             "examples": ["Matarayla su içmek, her gün yeni şişe almamaktır.",
                          "Kâğıdın iki yüzünü de kullanmak atığı azaltır."],
             "ask": "Hangisi daha iyi: şişeyi geri dönüştürmek mi, hiç almamak mı?", "svg": SVG["azalt_sira"]},
            {"kind": "kavram", "no": 4, "name": "Sürdürülebilir Tasarım",
             "definition": "Doğaya az zarar veren tasarımdır: az malzeme kullanır, uzun ömürlüdür, "
                           "parçaları ayrılıp geri dönüştürülebilir.",
             "examples": ["Pil kapağı açılan oyuncak, pil bitince atılmaz.",
                          "Tek malzemeden yapılan ürün kolay geri dönüştürülür."],
             "ask": "Bir oyuncağın uzun ömürlü olması doğaya nasıl yardım eder?", "svg": SVG["surdurulebilir"]},
            {"kind": "video", "title": "Elif'in Saksısı",
             "note": "İzlerken bakın: Elif şişeyi atmadan önce kendine ne sordu?",
             "ask": "Elif şişeyi saksı yaparken hangi adımları izledi?"},
            {"kind": "gorev", "no": 1, "title": "Tinkercad'de Pet Şişe",
             "steps": ["Cylinder getir: 60 × 60, yükseklik 120. Bu şişenin gövdesi.",
                       "Boyun: Cylinder 24 × 24, yükseklik 30. 120 yukarı kaldır.",
                       "Kapak: Cylinder 28 × 28, yükseklik 10. 150 yukarı kaldır.",
                       "Üçünü seç, Align'a (L) bas, ortadaki noktalara tıkla.",
                       "Group'a bas: pet şişen hazır."],
             "svg": SVG["sise_olcu"],
             "note": "Align, seçtiğin şekilleri birbirine göre ortalar."},
            {"kind": "gorev", "no": 2, "title": "Şişeyi Saksıya Çevir",
             "steps": ["Box getir, Hole yap: 80 × 80 × 80. 70 yukarı kaldır.",
                       "Şişeyle birlikte seç, Align ile ortala, Group: şişe 70'ten kesildi.",
                       "Hole silindir: 54 × 54, yükseklik 70. 3 yukarı kaldır.",
                       "Saksıyla ortala, Group: içi oyuldu, duvar 3 kaldı.",
                       "Tabana üç küçük Hole silindir koy, Group: su delikleri."],
             "svg": SVG["saksi_kesit"],
             "note": "Hole şekli, Group yapınca dokunduğu yeri oyar."},
            {"kind": "kontrol",
             "items": ["Geri dönüşüm ile yeniden kullanımın farkını söyleyebiliyorum.",
                       "Azalt, yeniden kullan, geri dönüştür sırasını biliyorum.",
                       "Tinkercad'de pet şişeyi Align ile ortalayıp Group yaptım.",
                       "Hole ile şişeyi kesip oyarak saksıya çevirdim."],
             "extra": "Erken bitirdiysen: saksının içine bir fide yap (ince silindir sap, iki küçük küre "
                      "yaprak). Ya da şişenin kesilen üst parçasından bir huni tasarla."},
            {"kind": "gunluk",
             "question": "Evinden çıkan bir atığa hangi yeni işi verirdin?",
             "closing": "Son söz: önce azalt, sonra yeniden kullan."},
        ],
        "kahoot": {"title": "Oturum 14 - Sürdürülebilir Tasarım", "count": 20, "url": "https://create.kahoot.it/creator/101ec9eb-e09f-46fb-86a1-b36eb7bff229"},
        "video": "assets/tasarim-14-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr14(svg, box, grid, HANDLE, _ust):
    s = _s14(svg, box, grid, HANDLE, _ust)
    return {"tasarim-14": {
        "title": "Tinkercad'de Şişeden Saksı",
        "intro": "Önce bir pet şişe modelleyeceksin: gövde, boyun ve kapak. Sonra delik (Hole) "
                 "şekilleriyle şişeyi kesip oyacak, saksıya çevireceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Gövde: Cylinder 60 × 60 × 120",
             "d": "Cylinder'ı zemine sürükle. Köşedeki beyaz kareye tıklayıp uzunluk 60, genişlik 60 yaz. "
                  "Üstteki beyaz kareyle yüksekliği 120 yap.",
             "stuck": "Silindir yamuk görünüyorsa iki sayının da 60 olduğuna bak.",
             "svg": s["govde"]},
            {"t": "Boyun: 24 × 24 × 30, 120 yukarıda",
             "d": "Bir Cylinder daha getir: 24, 24, yükseklik 30. Siyah koniyi yukarı çek, çıkan sayıya "
                  "120 yaz. Boyun gövdenin tam üstünden başlar.",
             "stuck": "Boyun gövdenin içinde kaldıysa yükseklik sayısına tekrar bak: 120 olmalı.",
             "svg": s["boyun"]},
            {"t": "Kapak: 28 × 28 × 10, 150 yukarıda",
             "d": "Üçüncü Cylinder: 28, 28, yükseklik 10. Siyah koniyle 150 yukarı kaldır: 120 gövde + "
                  "30 boyun = 150.",
             "stuck": "Kapak boyundan ayrı duruyorsa yüksekliği 150 yaptığına bak.",
             "svg": s["kapak"]},
            {"t": "Üçünü ortala: Align",
             "d": "Üç silindiri birden çerçeveye al. Align'a bas (kısayol L). Çıkan siyah noktalardan "
                  "ortadakilere tıkla: biri sağ-sol, biri ön-arka için. Boyun ve kapak gövdenin "
                  "tam ortasına gelir.",
             "stuck": "Noktalar çıkmadıysa üç şekil de seçili mi bak; Shift'e basılı tutup eksik olana tıkla.",
             "svg": s["hizala"]},
            {"t": "Group: şişe tek parça",
             "d": "Üçü seçiliyken Group'a bas (Ctrl + G). Pet şişen hazır.",
             "stuck": "Group sonrası bir parça ayrı kaldıysa Ctrl + Z ile geri al, hepsini yeniden seç.",
             "svg": s["grup"]},
            {"t": "Kesme kutusu: Hole 80 × 80 × 80",
             "d": "Box getir, sağ üstteki panelde Hole'a tıkla; kutu saydam ve çizgili olur. Ölçüsü "
                  "80, 80, yükseklik 80. Siyah koniyle 70 yukarı kaldır. Bu kutu şişenin üstünü kesecek.",
             "stuck": "Hole düğmesini bulamazsan kutu seçiliyken sağ üstteki küçük panele bak.",
             "svg": s["bicak"]},
            {"t": "Şişeyi 70'ten kes",
             "d": "Şişeyi ve Hole kutusunu birlikte seç. Align ile ortala, sonra Group'a bas. Şişenin "
                  "70'ten yukarısı gitti.",
             "stuck": "Kesilmediyse kutu Hole değil Solid kalmıştır; Ctrl + Z, kutuyu Hole yap, tekrar Group.",
             "svg": s["kesildi"]},
            {"t": "İç oyma: Hole silindir 54 × 54 × 70",
             "d": "Cylinder getir, Hole yap: 54, 54, yükseklik 70. Siyah koniyle 3 yukarı kaldır; "
                  "böylece taban kapalı kalır.",
             "stuck": "3 yerine 0 kalırsa saksının dibi de oyulur, su akıp gider.",
             "svg": s["oy"]},
            {"t": "Ortala ve oy",
             "d": "Kesilmiş şişeyi ve Hole silindiri birlikte seç, Align ile ortala, Group'a bas. "
                  "Saksının içi boşaldı; duvarı 3, tabanı 3 kalınlığında.",
             "stuck": "Duvar bir yanda ince bir yanda kalın görünüyorsa Align'ı yapmadan Group'a basmışsın.",
             "svg": s["oyuldu"]},
            {"t": "Su delikleri",
             "d": "Üç küçük Hole silindir yap: 6, 6, yükseklik 10. Üstten bakıp saksının tabanına, ortaya "
                  "yakın yerleştir. Hepsini seç, Group'a bas.",
             "stuck": "Delik duvara gelirse duvarı da keser; delikleri ortaya doğru çek.",
             "svg": s["delik"]},
            {"t": "Rengini seç, kontrol et",
             "d": "Saksıyı seç, Solid'e tıklayıp bir renk seç. Modeli döndürüp içine bak: içi boş, "
                  "tabanı kapalı, altında üç delik olmalı.",
             "stuck": "Altını görmek için modeli fareyle sağ tıklayıp sürükleyerek döndür.",
             "svg": s["bitti"]},
        ],
        "video": "assets/tasarim-14-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- 15 SVG

def _insan(x, yf, k=1.0, col="#111", lw=5):
    """Çöp adam: (x, yf) ayak hizasının ortası."""
    h = 110 * k
    bas = yf - h
    return (f'<circle cx="{x}" cy="{bas + 14 * k:.1f}" r="{14 * k:.1f}" fill="none" stroke="{col}" stroke-width="{lw}"/>'
            f'<line x1="{x}" y1="{bas + 28 * k:.1f}" x2="{x}" y2="{yf - 40 * k:.1f}" stroke="{col}" stroke-width="{lw}"/>'
            f'<line x1="{x - 24 * k:.1f}" y1="{bas + 56 * k:.1f}" x2="{x + 24 * k:.1f}" y2="{bas + 46 * k:.1f}" stroke="{col}" stroke-width="{lw}"/>'
            f'<line x1="{x}" y1="{yf - 40 * k:.1f}" x2="{x - 16 * k:.1f}" y2="{yf}" stroke="{col}" stroke-width="{lw}"/>'
            f'<line x1="{x}" y1="{yf - 40 * k:.1f}" x2="{x + 16 * k:.1f}" y2="{yf}" stroke="{col}" stroke-width="{lw}"/>')


def _balon(x, y, w, h, kuyruk_x, kuyruk_y, col="#111", lw=4, fill="#fff"):
    return (f'<path d="M {x + 12} {y} L {x + w - 12} {y} Q {x + w} {y} {x + w} {y + 12} L {x + w} {y + h - 12} '
            f'Q {x + w} {y + h} {x + w - 12} {y + h} L {x + w * 0.35:.1f} {y + h} L {kuyruk_x} {kuyruk_y} '
            f'L {x + w * 0.22:.1f} {y + h} L {x + 12} {y + h} Q {x} {y + h} {x} {y + h - 12} L {x} {y + 12} '
            f'Q {x} {y} {x + 12} {y} Z" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>')


def _saat(cx, cy, r, yazi="", col="#111", lw=5):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" stroke="{col}" stroke-width="{lw}"/>'
            f'<line x1="{cx}" y1="{cy}" x2="{cx}" y2="{cy - r * 0.7:.1f}" stroke="{col}" stroke-width="{lw}"/>'
            f'<line x1="{cx}" y1="{cy}" x2="{cx + r * 0.5:.1f}" y2="{cy}" stroke="{col}" stroke-width="{lw}"/>'
            + (_t(cx, cy + r + 24, yazi, 18, col, True) if yazi else ""))


SVG["uzun_konusma"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Çok uzun konuşan biri ve sıkılan dinleyici">'
    + _insan(70, 215, 1.0)
    + _balon(20, 10, 210, 80, 70, 100)
    + "".join(f'<line x1="36" y1="{28 + j * 14}" x2="{210 - (j % 3) * 22}" y2="{28 + j * 14}" stroke="#7d746a" stroke-width="5"/>' for j in range(4))
    + _insan(380, 215, 1.0, "#7d746a")
    + _t(380, 80, "?", 54, "#dc2626", True)
    + _saat(250, 165, 26, "3 dakika", "#dc2626")
    + '</svg>')

SVG["prototip_sunumu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Prototipini gösteren öğrenci ve dinleyenler">'
    + _insan(70, 215)
    + '<line x1="110" y1="160" x2="230" y2="160" stroke="#111" stroke-width="6"/>'
    + '<line x1="125" y1="160" x2="125" y2="215" stroke="#111" stroke-width="5"/><line x1="215" y1="160" x2="215" y2="215" stroke="#111" stroke-width="5"/>'
    + '<rect x="145" y="110" width="50" height="50" fill="#fef3c7" stroke="#b45309" stroke-width="5"/>'
    + _t(170, 100, "prototip", 17, "#b45309", True)
    + _insan(330, 215, 0.85) + _insan(410, 215, 0.85)
    + _balon(320, 20, 110, 52, 350, 90, "#16a34a")
    + _t(375, 54, "Neden?", 20, "#16a34a", True)
    + '</svg>')

SVG["asansor_sure"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Asansör ve yarım dakikalık konuşma">'
    + '<rect x="40" y="20" width="160" height="195" fill="none" stroke="#111" stroke-width="6"/>'
    + '<line x1="120" y1="20" x2="120" y2="215" stroke="#111" stroke-width="5"/>'
    + _ok(95, 110, 60, 110, "#7d746a", 4) + _ok(145, 110, 180, 110, "#7d746a", 4)
    + '<path d="M 230 60 l 14 -22 l 14 22 Z" fill="#111"/><path d="M 230 80 l 14 22 l 14 -22 Z" fill="#111"/>'
    + _saat(360, 100, 50, "yarım dakika", "#16a34a")
    + '</svg>')

SVG["uc_parca"] = ('<svg viewBox="0 0 470 210" role="img" aria-label="Asansör konuşmasının üç parçası: sorun, çözüm, neden iyi">'
    + '<rect x="5" y="40" width="140" height="120" fill="none" stroke="#111" stroke-width="6"/>'
    + '<rect x="165" y="40" width="140" height="120" fill="none" stroke="#111" stroke-width="6"/>'
    + '<rect x="325" y="40" width="140" height="120" fill="#dcfce7" stroke="#16a34a" stroke-width="6"/>'
    + _t(75, 80, "1. Sorun", 19, "#111", True) + _t(75, 112, "kalemler", 18) + _t(75, 136, "dağılıyor", 18)
    + _t(235, 80, "2. Çözüm", 19, "#111", True) + _t(235, 112, "bölmeli", 18) + _t(235, 136, "kalemlik", 18)
    + _t(395, 80, "3. Neden iyi?", 17, "#16a34a", True) + _t(395, 112, "her şey", 18) + _t(395, 136, "yerinde", 18)
    + _ok(147, 100, 163, 100, "#16a34a", 6) + _ok(307, 100, 323, 100, "#16a34a", 6)
    + _t(235, 196, "her parçaya bir cümle", 18, "#7d746a")
    + '</svg>')

SVG["dinleyici"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sunumda göz teması, yüksek ve yavaş ses, prototipi gösterme">'
    + '<path d="M 25 110 Q 80 55 135 110 Q 80 165 25 110 Z" fill="none" stroke="#111" stroke-width="6"/>'
    + '<circle cx="80" cy="110" r="18" fill="#111"/>'
    + _t(80, 200, "göz teması", 18, "#111", True)
    + '<path d="M 185 90 L 205 90 L 230 68 L 230 152 L 205 130 L 185 130 Z" fill="none" stroke="#111" stroke-width="6"/>'
    + '<path d="M 248 88 q 16 22 0 44 M 264 76 q 26 34 0 68" fill="none" stroke="#16a34a" stroke-width="6"/>'
    + _t(230, 200, "yüksek, yavaş", 18, "#111", True)
    + '<rect x="345" y="80" width="64" height="64" fill="#fef3c7" stroke="#b45309" stroke-width="6"/>'
    + _ok(377, 175, 377, 152, "#16a34a", 6)
    + _t(377, 200, "göster", 18, "#111", True)
    + '</svg>')

SVG["kaide"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kaide, üstünde prototip ve önünde isim yazısı">'
    + '<rect x="60" y="170" width="350" height="34" fill="#e5e7eb" stroke="#111" stroke-width="6"/>'
    + '<rect x="220" y="60" width="150" height="110" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
    + '<rect x="80" y="155" width="120" height="15" fill="#111" stroke="#111" stroke-width="3"/>'
    + _t(235, 224, "kaide 100 × 70 × 10", 18, "#111", True)
    + _t(140, 140, "isim yazısı", 18, "#16a34a", True)
    + _t(295, 120, "prototip", 20, "#b45309", True)
    + '</svg>')

SVG["konusma_karti"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Üç bölmeli konuşma kartı ve yarım dakika">'
    + '<rect x="30" y="15" width="270" height="210" fill="none" stroke="#111" stroke-width="6"/>'
    + '<line x1="30" y1="85" x2="300" y2="85" stroke="#111" stroke-width="4"/>'
    + '<line x1="30" y1="155" x2="300" y2="155" stroke="#111" stroke-width="4"/>'
    + _t(45, 45, "Sorun:", 20, "#111", True, "start") + '<line x1="45" y1="68" x2="280" y2="68" stroke="#cfc6b8" stroke-width="3"/>'
    + _t(45, 115, "Çözüm:", 20, "#111", True, "start") + '<line x1="45" y1="138" x2="280" y2="138" stroke="#cfc6b8" stroke-width="3"/>'
    + _t(45, 185, "Neden iyi:", 20, "#16a34a", True, "start") + '<line x1="45" y1="208" x2="280" y2="208" stroke="#cfc6b8" stroke-width="3"/>'
    + _saat(385, 105, 45, "yarım dakika", "#16a34a")
    + '</svg>')


def _s15(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    kaide = '<rect x="150" y="270" width="340" height="30" fill="#e5e7eb" stroke="#111" stroke-width="6"/>'
    proto = '<rect x="330" y="170" width="120" height="100" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
    yazi_ust = ('<rect x="170" y="230" width="260" height="70" fill="#e5e7eb" stroke="#111" stroke-width="6"/>')
    return {
        "ac": s13["ac"],
        "tasarimlar": svg(box(120, 40, 400, 260, 6) +
                          '<line x1="120" y1="80" x2="520" y2="80" stroke="#111" stroke-width="4"/>' +
                          _t(320, 68, "3D Designs", 22, "#111", True) +
                          "".join(box(150 + i * 125, 110, 100, 80, 5, "#16a34a" if i == 1 else "#111") for i in range(3)) +
                          _t(325, 220, "geçen haftaki tasarımın", 20, "#16a34a", True) +
                          _t(320, 330, "bulamazsan: hızlı kalemlik kur", 18, "#7d746a"),
                          alt="Tasarımlarım sayfası"),
        "kaide": svg(G + kaide + _t(320, 250, "Box 100 × 70 × 10", 22, "#111", True) +
                     _t(320, 210, "açık gri", 20, "#7d746a"), alt="Kaide"),
        "proto": svg(G + kaide + proto + _ok(520, 290, 520, 220, "#16a34a", 6) +
                     _t(565, 255, "10", 24, "#16a34a", True) + _t(390, 150, "prototip", 20, "#b45309", True) +
                     _t(390, 225, "arka yarı", 18, "#7d746a"), alt="Prototip kaidenin üstünde"),
        "metin": _ekran('<rect x="380" y="80" width="170" height="200" fill="none" stroke="#111" stroke-width="4"/>' +
                        _t(465, 110, "Text", 22, "#111", True, "middle") +
                        '<rect x="395" y="130" width="140" height="40" fill="#fff" stroke="#16a34a" stroke-width="4"/>' +
                        _t(465, 158, "KALEMLIK", 20, "#16a34a", True) +
                        _t(220, 170, "ABC", 60, "#111", True), "yazı kutusu sağ panelde"),
        "kucult": svg(G + '<rect x="190" y="282" width="260" height="18" fill="#111"/>' +
                      HANDLE.format(x=442, y=292) + _t(320, 250, "uzunluk 80 · yükseklik 3", 22, "#16a34a", True),
                      alt="Küçültülmüş yazı"),
        "onune": _ust(yazi_ust.replace('y="230"', 'y="120"').replace('height="70"', 'height="150"') +
                      '<rect x="190" y="225" width="140" height="28" fill="#111"/>' +
                      '<rect x="340" y="135" width="75" height="75" fill="#fef3c7" stroke="#111" stroke-width="5"/>' +
                      _t(260, 290, "yazı önde", 20, "#16a34a", True) + _t(378, 110, "prototip", 18, "#b45309", True),
                      "üstten bakış"),
        "renk": svg(G + kaide + proto + '<rect x="170" y="258" width="130" height="12" fill="#1d4ed8"/>' +
                    _t(235, 240, "koyu yazı", 20, "#1d4ed8", True) + _t(320, 330, "açık kaide", 18, "#7d746a"),
                    alt="Renkler"),
        "grup": svg(G + kaide + proto + '<rect x="170" y="258" width="130" height="12" fill="#1d4ed8"/>' +
                    box(130, 150, 380, 165, 5, "#0e7490", "14 10") + _t(320, 135, "Group", 28, "#0e7490", True),
                    alt="Group"),
        "kart": svg('<rect x="140" y="20" width="360" height="300" fill="none" stroke="#111" stroke-width="6"/>'
                    '<line x1="140" y1="120" x2="500" y2="120" stroke="#111" stroke-width="4"/>'
                    '<line x1="140" y1="220" x2="500" y2="220" stroke="#111" stroke-width="4"/>' +
                    _t(160, 60, "Sorun:", 24, "#111", True, "start") + _t(160, 160, "Çözüm:", 24, "#111", True, "start") +
                    _t(160, 260, "Neden iyi:", 24, "#16a34a", True, "start"), alt="Konuşma kartı"),
        "prova": svg(_insan(200, 300, 1.6) + _insan(450, 300, 1.6, "#7d746a") +
                     _saat(450, 70, 36, "", "#16a34a") + _t(530, 80, "30", 30, "#16a34a", True) +
                     _balon(70, 20, 200, 70, 190, 110) + _t(170, 64, "Sorun şu...", 22), alt="Arkadaşa prova"),
        "soru": svg(_insan(200, 300, 1.6) + _insan(450, 300, 1.6, "#7d746a") +
                    _balon(360, 20, 220, 70, 430, 110, "#16a34a") + _t(470, 64, "Neden bölmeli?", 22, "#16a34a", True),
                    alt="Arkadaşın sorusu"),
        "goster": svg(G + kaide + proto + '<rect x="170" y="258" width="130" height="12" fill="#1d4ed8"/>' +
                      '<path d="M 590 150 A 50 50 0 1 1 540 100" fill="none" stroke="#16a34a" stroke-width="6"/>' +
                      '<path d="M 540 86 l 20 14 l -20 14 Z" fill="#16a34a"/>' +
                      _t(300, 80, "döndürerek göster", 22, "#16a34a", True), alt="Modeli döndür"),
    }


def _ses15():
    return {"tasarim-15": {
        "course": "tasarim", "no": 15,
        "title": "İlk Prototip Sunumu: Asansör Konuşması",
        "aim": "Prototipini kısa ve anlaşılır biçimde tanıtmayı öğrenmek: sorunu, çözümü ve "
               "çözümün neden iyi olduğunu yarım dakikada anlatmak; Tinkercad'de prototipe isimli "
               "bir sunum kaidesi yapmak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Mentimeter anketi yerine sunum sözlü yapılır, ders sonu "
                    "değerlendirmesi Kahoot ile olur; prototip Tinkercad'deki tasarım üzerinden gösterilir.",
        "backup": "Tinkercad açılmazsa prototip A4'e çizilir, altına adı büyük harflerle yazılır; konuşma "
                  "kartı ve 30 saniyelik prova aynen yapılır.",
        "notebook": {
            "kazanim": "Prototipini kısa ve anlaşılır biçimde tanıtır. Sunumda sorunu, çözümü ve çözümün "
                       "neden iyi olduğunu sırasıyla anlatır.",
            "etkinlik": "Asansör konuşmasının üç parçası konuşuldu. Tinkercad'de prototipe isimli bir kaide "
                        "yapıldı, yarım dakikalık sunum sıra arkadaşına yapıldı.",
        },
        "yol": ("4. yılın sonunda öğrenci projesini bir fuarda dinleyicilere sunacak. Bugün ilk kez kendi "
                "prototipini kısa ve düzenli anlatmayı deniyor; sunum becerisi her yıl bu küçük "
                "konuşmalarla büyüyecek."),
        "slides": [
            {"kind": "acilis", "title": "Fikrini anlatırken herkes sıkıldı mı?",
             "lead": "Harika bir fikrin var ama anlatmaya başlayınca bir türlü bitiremiyorsun. Dinleyenler "
                     "sonunda fikrin ne olduğunu anlamıyor.",
             "question": "Bir fikri kısa sürede nasıl anlatırız?",
             "link": "Son haftalarda kalemlik, yapı bloğu ve saksı tasarladık; bugün birini seçip "
                     "başkalarına tanıtacağız.",
             "svg": SVG["uzun_konusma"]},
            {"kind": "kavram", "no": 1, "name": "Prototip Sunumu",
             "definition": "Yaptığın prototipi başkalarına gösterip fikrini anlatmaktır. Amaç övülmek değil, "
                           "fikri anlaşılır kılıp görüş almaktır.",
             "examples": ["Bir mucit yeni oyuncağını önce birkaç çocuğa gösterir.",
                          "Mimar binanın maketini aileye anlatır, sorularını dinler."],
             "ask": "Fikrini başkasına anlatmak sana ne kazandırır?", "svg": SVG["prototip_sunumu"]},
            {"kind": "kavram", "no": 2, "name": "Asansör Konuşması",
             "definition": "Fikrini bir asansör yolculuğu kadar kısa sürede, yarım dakika kadar, "
                           "anlatmaktır.",
             "examples": ["Asansörde karşılaştığın birine fikrini kapı açılmadan anlatmak.",
                          "Okul gezisinde tek cümleyle ilgini çeken bir tanıtım."],
             "ask": "Neden kısa konuşmak uzun konuşmaktan daha zordur?", "svg": SVG["asansor_sure"]},
            {"kind": "kavram", "no": 3, "name": "Üç Parça: Sorun, Çözüm, Neden İyi",
             "definition": "Asansör konuşması üç parçadır: önce sorunu, sonra çözümü, en son çözümün "
                           "neden iyi olduğunu söylersin.",
             "examples": ["Sorun: kalemler masada dağılıyor. Çözüm: bölmeli kalemlik.",
                          "Neden iyi: her şey yerinde, aradığını hemen bulursun."],
             "ask": "Sorunu söylemeden çözümü anlatırsak ne olur?", "svg": SVG["uc_parca"]},
            {"kind": "kavram", "no": 4, "name": "Göster ve Anlat",
             "definition": "Sunumda dinleyenlerin gözüne bak, yüksek ve yavaş konuş, prototipini onlara "
                           "dönük tutarak göster.",
             "examples": ["Tahtaya değil, sınıfa dönük konuşmak.",
                          "Prototipin hangi parçasından söz ediyorsan onu göstermek."],
             "ask": "İyi bir sunumu dinlerken sen neye dikkat edersin?", "svg": SVG["dinleyici"]},
            {"kind": "video", "title": "Can'ın Sunumu",
             "note": "İzlerken bakın: Can'ın ilk sunumunda arkadaşları neden bir şey anlamadı?",
             "ask": "Can ikinci sunumda neyi değiştirdi?"},
            {"kind": "gorev", "no": 1, "title": "Tinkercad'de Sunum Kaidesi",
             "steps": ["Geçen haftalardaki tasarımlarından birini aç.",
                       "Kaide: Box 100 × 70, yükseklik 10, açık renk.",
                       "Prototipi 10 yukarı kaldır, kaidenin arka yarısına koy.",
                       "Text şekli getir, ürününün adını yaz; yüksekliği 3 yap.",
                       "Yazıyı 10 yukarı kaldır, kaidenin önüne koy, hepsini Group yap."],
             "svg": SVG["kaide"],
             "note": "Türkçe harf görünmezse (Ş, Ğ, İ) düz harfle yaz: KALEMLIK."},
            {"kind": "gorev", "no": 2, "title": "Yarım Dakikalık Konuşma",
             "steps": ["A4'ü üçe böl: Sorun, Çözüm, Neden iyi.",
                       "Her bölmeye tek bir cümle yaz.",
                       "Sıra arkadaşına prototipini göstererek anlat; o süre tutsun.",
                       "Arkadaşın bir soru sorsun, sen cevapla.",
                       "Yer değiştirin: şimdi sen dinle ve süre tut."],
             "svg": SVG["konusma_karti"],
             "note": "Kartı okuma, ona bakıp kendi sözlerinle anlat."},
            {"kind": "kontrol",
             "items": ["Asansör konuşmasının üç parçasını söyleyebiliyorum.",
                       "Tinkercad'de prototipime isimli bir kaide yaptım.",
                       "Konuşma kartıma üç cümle yazdım.",
                       "Prototipimi yarım dakikada arkadaşıma anlattım."],
             "extra": "Erken bitirdiysen: konuşmanı 15 saniyeye indir. Hangi kelimeleri çıkardın? "
                      "Ya da kaidene ikinci bir yazı ekle: senin adının baş harfleri."},
            {"kind": "gunluk",
             "question": "Sunum yaparken seni en çok ne zorladı? Bir dahaki sefere neyi değiştirirsin?",
             "closing": "Son söz: kısa, net, göstererek."},
        ],
        "kahoot": {"title": "Oturum 15 - Asansör Konuşması", "count": 20, "url": "https://create.kahoot.it/creator/80c167d1-a7c2-4986-825b-b8961e6aeaac"},
        "video": "assets/tasarim-15-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr15(svg, box, grid, HANDLE, _ust):
    s = _s15(svg, box, grid, HANDLE, _ust)
    return {"tasarim-15": {
        "title": "Tinkercad'de Sunum Kaidesi ve Konuşma",
        "intro": "Geçen haftalardaki prototiplerinden birini seçip isimli bir kaidenin üstüne koyacaksın. "
                 "Sonra yarım dakikalık bir konuşma hazırlayıp arkadaşına sunacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Tasarımını aç",
             "d": "Ana sayfada 3D Designs bölümüne bak. Kalemlik, yapı bloğu ya da saksı tasarımından "
                  "birine tıkla, Edit ile aç.",
             "stuck": "Tasarımını bulamazsan yeni bir tasarım başlat: Box 60 × 60 × 80 getir, içine "
                      "Hole kutu 54 × 54 × 80 koyup 3 yukarı kaldır, Align ve Group yap. Hızlı bir kalemlik oldu.",
             "svg": s["tasarimlar"]},
            {"t": "Kaide: Box 100 × 70 × 10",
             "d": "Prototipinin yanına bir Box getir. Uzunluk 100, genişlik 70, yükseklik 10 yap. "
                  "Solid'e tıklayıp açık gri seç.",
             "stuck": "Kaide prototipin içine girdiyse boş bir yere sürükle.",
             "svg": s["kaide"]},
            {"t": "Prototipi kaideye koy",
             "d": "Prototipini seç. Siyah koniyle 10 yukarı kaldır ve kaidenin arka yarısına sürükle.",
             "stuck": "Prototip kaideden büyükse köşe karelerinden biraz küçült.",
             "svg": s["proto"]},
            {"t": "Text şekli getir",
             "d": "Şekil listesinden Text'i zemine sürükle. Sağ üstte açılan panelde Text kutusuna "
                  "ürününün adını yaz: KALEMLIK, SAKSI, BLOK gibi.",
             "stuck": "Ş, Ğ, İ gibi harfler görünmezse düz harf yaz: S, G, I.",
             "svg": s["metin"]},
            {"t": "Yazıyı küçült",
             "d": "Yazının köşe karesine tıkla, uzunluğu 80 yap. Üstteki beyaz kareyle yüksekliği 3 yap. "
                  "Yazı ince bir levha gibi olur.",
             "stuck": "Yazı uzunluğu kaideden taşarsa sayıyı küçült: 70 dene.",
             "svg": s["kucult"]},
            {"t": "Yazıyı kaidenin önüne koy",
             "d": "Yazıyı siyah koniyle 10 yukarı kaldır. Üstten bakarak kaidenin ön yarısına sürükle.",
             "stuck": "Yazı ters görünüyorsa üstten bakışa geç (küpün TOP yüzü).",
             "svg": s["onune"]},
            {"t": "Renkleri seç",
             "d": "Yazıyı seç, koyu bir renk ver. Kaide açık kalsın; yazı kolay okunsun.",
             "stuck": "Renk paleti çıkmazsa Solid kutusuna tıkla.",
             "svg": s["renk"]},
            {"t": "Hepsini Group yap",
             "d": "Kaide, prototip ve yazıyı çerçeveye al, Group'a bas. Sunum modelin hazır.",
             "stuck": "Group sonrası renkler tek renk olduysa sorun değil; istersen Solid'den Multicolor seç.",
             "svg": s["grup"]},
            {"t": "Konuşma kartını yaz",
             "d": "A4'ü üçe böl. Sorun, Çözüm ve Neden iyi başlıklarının altına birer cümle yaz.",
             "stuck": "Sorunu bulamazsan kendine sor: bu ürünü neden yaptım, neyi kolaylaştırıyor?",
             "svg": s["kart"]},
            {"t": "Yarım dakikada anlat",
             "d": "Ekranda prototipini göstererek sıra arkadaşına anlat. Arkadaşın süre tutsun; yarım "
                  "dakikayı geçme.",
             "stuck": "Süre yetmediyse her bölümden gereksiz kelimeleri çıkar, yeniden dene.",
             "svg": s["prova"]},
            {"t": "Soruya cevap ver",
             "d": "Arkadaşın bir soru sorsun, sen kısaca cevapla. Sonra yer değiştirin: şimdi sen dinle "
                  "ve süre tut.",
             "stuck": "Cevabını bilmiyorsan “Bunu henüz denemedim, deneyeceğim.” demek de iyi bir cevaptır.",
             "svg": s["soru"]},
            {"t": "Sınıfa göster",
             "d": "Öğretmenin seni seçerse modeli fareyle döndürerek sınıfa göster ve konuşmanı yap.",
             "stuck": "Modeli döndürmek için sağ tıklayıp sürükle; yakınlaştırmak için fare tekerleğini çevir.",
             "svg": s["goster"]},
        ],
        "video": "assets/tasarim-15-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- 16 SVG

def _kalemlik(x, yb, w=60, h=80, duvar=6, fill="#fef3c7", col="#111", lw=5):
    """Kesit kalemlik (delik yok)."""
    return _saksi(x, yb, w, h, duvar, fill, col, lw, delik=False)


def _kalem(x, yb, h, w=10, col="#dc2626"):
    """Dik kalem: gövde + sivri uç (yukarıda)."""
    return (f'<rect x="{x}" y="{yb - h}" width="{w}" height="{h}" fill="{col}" stroke="#111" stroke-width="2"/>'
            f'<path d="M {x} {yb - h} L {x + w / 2:.1f} {yb - h - w * 1.4:.1f} L {x + w} {yb - h} Z" fill="#fde68a" stroke="#111" stroke-width="2"/>')


SVG["test_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kalemlikten devrilen cetvel ve dipte kaybolan silgi">'
    + '<line x1="40" y1="210" x2="430" y2="210" stroke="#111" stroke-width="5"/>'
    + _kalemlik(170, 210, 110, 120, 8)
    + _kalem(195, 202, 150, 12, "#2563eb") + _kalem(215, 202, 140, 12, "#16a34a")
    + '<rect x="240" y="40" width="22" height="170" fill="#fde68a" stroke="#dc2626" stroke-width="4" transform="rotate(28 251 200)"/>'
    + '<rect x="186" y="186" width="30" height="16" fill="#f9a8d4" stroke="#111" stroke-width="3"/>'
    + _t(380, 70, "devrildi", 20, "#dc2626", True)
    + _t(100, 170, "silgi", 18, "#7d746a", True) + '<line x1="122" y1="172" x2="184" y2="192" stroke="#7d746a" stroke-width="3"/>'
    + '</svg>')

SVG["tadina_bak"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Aşçının yemeği tadarak denemesi">'
    + '<path d="M 60 110 L 70 200 L 230 200 L 240 110 Z" fill="none" stroke="#111" stroke-width="6"/>'
    + '<line x1="40" y1="110" x2="260" y2="110" stroke="#111" stroke-width="7"/>'
    + '<path d="M 110 95 q 10 -25 0 -45 M 150 95 q 10 -25 0 -45 M 190 95 q 10 -25 0 -45" fill="none" stroke="#7d746a" stroke-width="4"/>'
    + '<line x1="280" y1="150" x2="370" y2="70" stroke="#111" stroke-width="6"/>'
    + '<ellipse cx="380" cy="62" rx="20" ry="12" fill="none" stroke="#111" stroke-width="5" transform="rotate(-40 380 62)"/>'
    + _t(330, 215, "önce tadına bak", 20, "#16a34a", True)
    + '</svg>')

SVG["kullanici"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarımcı ve ürünü kullanan kullanıcı">'
    + _insan(90, 205, 1.1)
    + '<line x1="114" y1="140" x2="140" y2="110" stroke="#2563eb" stroke-width="5"/>'
    + _t(90, 225, "tasarımcı", 18, "#111", True)
    + _ok(160, 140, 250, 140, "#7d746a", 5)
    + _insan(330, 205, 0.85, "#16a34a")
    + '<rect x="360" y="160" width="50" height="45" fill="#fef3c7" stroke="#b45309" stroke-width="5"/>'
    + _t(350, 225, "kullanıcı", 18, "#16a34a", True)
    + '</svg>')

SVG["gozlem"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kullanıcı kolay diyor ama üç kez deniyor">'
    + _insan(110, 210, 1.0)
    + _balon(40, 20, 130, 56, 100, 92)
    + _t(105, 56, "Kolay!", 24, "#111", True)
    + '<rect x="200" y="150" width="60" height="60" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
    + '<path d="M 215 140 q 15 -30 30 0" fill="none" stroke="#dc2626" stroke-width="4"/>'
    + '<path d="M 210 125 q 20 -45 40 0" fill="none" stroke="#dc2626" stroke-width="4"/>'
    + '<path d="M 205 110 q 25 -60 50 0" fill="none" stroke="#dc2626" stroke-width="4"/>'
    + _t(230, 40, "3 deneme", 18, "#dc2626", True)
    + '<path d="M 310 120 Q 365 75 420 120 Q 365 165 310 120 Z" fill="none" stroke="#111" stroke-width="6"/>'
    + '<circle cx="365" cy="120" r="16" fill="#111"/>'
    + _t(365, 200, "yaptığına bak", 19, "#16a34a", True)
    + '</svg>')

SVG["not_al"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Gözlem notu: ne yaptı, nerede zorlandı, ne dedi">'
    + '<rect x="70" y="15" width="330" height="215" fill="none" stroke="#111" stroke-width="6"/>'
    + _t(90, 50, "Görev: kırmızı kalemi koy", 19, "#2563eb", True, "start")
    + '<line x1="70" y1="65" x2="400" y2="65" stroke="#111" stroke-width="4"/>'
    + _t(90, 105, "Ne yaptı?", 20, "#111", True, "start")
    + _t(90, 155, "Nerede zorlandı?", 20, "#dc2626", True, "start")
    + _t(90, 205, "Ne dedi?", 20, "#111", True, "start")
    + "".join(f'<line x1="270" y1="{y}" x2="385" y2="{y}" stroke="#cfc6b8" stroke-width="3"/>' for y in (108, 158, 208))
    + '</svg>')

SVG["sigma_testi"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Kalemlikte kalem, silgi ve cetvel testi">'
    + '<line x1="30" y1="220" x2="440" y2="220" stroke="#8a8378" stroke-width="4"/>'
    + _kalemlik(60, 220, 100, 110, 7)
    + _kalem(80, 213, 180, 12) + _kalem(100, 213, 180, 12, "#2563eb") + _kalem(120, 213, 180, 12, "#16a34a")
    + _t(260, 60, "kalem 8 × 8 × 150", 18, "#111", True, "start")
    + _t(260, 92, "silgi 40 × 20 × 10", 18, "#111", True, "start")
    + _t(260, 124, "cetvel 300 × 30 × 3", 18, "#111", True, "start")
    + _t(260, 175, "sığdı mı? taştı mı?", 20, "#16a34a", True, "start")
    + '</svg>')

SVG["kullanici_testi"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Kullanıcı bilgisayarda görevi yaparken tasarımcı not alıyor">'
    + '<rect x="40" y="70" width="140" height="95" fill="none" stroke="#111" stroke-width="6"/>'
    + '<line x1="110" y1="165" x2="110" y2="195" stroke="#111" stroke-width="6"/><line x1="80" y1="195" x2="140" y2="195" stroke="#111" stroke-width="6"/>'
    + _insan(230, 225, 1.0, "#16a34a") + _t(230, 238, "kullanıcı", 15, "#16a34a", True)
    + _insan(370, 225, 1.0)
    + '<rect x="395" y="150" width="34" height="44" fill="#fff" stroke="#111" stroke-width="4"/>'
    + _t(370, 238, "tasarımcı", 15, "#111", True)
    + _t(370, 40, "sessizce izle", 20, "#2563eb", True)
    + '</svg>')


def _s16(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    KX, KW, KH = 272, 96, 128                    # kalemlik 60 × 80, 1 birim = 1,6 px
    kal = _kalemlik(KX, 300, KW, KH, 6)
    return {
        "ac": s13["ac"],
        "kalemlik": svg(G + kal + _t(500, 200, "kalemlik 60 × 80", 22, "#b45309", True) +
                        _t(320, 330, "yoksa: hızlı kalemlik kur", 18, "#7d746a"), alt="Kalemlik kesiti"),
        "kalem": svg(G + _kalem(150, 300, 240, 13) + _t(380, 150, "Cylinder 8 × 8 × 150", 22, "#dc2626", True) +
                     _t(380, 185, "kırmızı", 20, "#7d746a"), alt="Kalem modeli"),
        "koy": svg(G + kal + _kalem(300, 295, 240, 13) + _ok(470, 290, 470, 250, "#16a34a", 6) +
                   _t(510, 275, "3", 24, "#16a34a", True) + _t(510, 120, "içeri", 22, "#16a34a", True),
                   alt="Kalem kalemliğin içinde"),
        "cogalt": svg(G + kal + _kalem(288, 295, 240, 13) + _kalem(306, 295, 240, 13, "#2563eb") +
                      _kalem(324, 295, 240, 13, "#16a34a") + _kalem(342, 295, 240, 13, "#111") +
                      _t(500, 120, "Ctrl + D", 24, "#16a34a", True), alt="Beş kalem"),
        "olc": svg(G + kal + _kalem(300, 295, 240, 13) +
                   '<line x1="420" y1="55" x2="420" y2="172" stroke="#dc2626" stroke-width="4"/>' +
                   '<line x1="410" y1="172" x2="430" y2="172" stroke="#dc2626" stroke-width="4"/>' +
                   _t(500, 115, "70 dışarıda", 22, "#dc2626", True) + _t(500, 145, "150 − 80", 20, "#7d746a"),
                   alt="Kalemin dışarıda kalan kısmı"),
        "silgi": svg(G + kal + '<rect x="288" y="278" width="64" height="16" fill="#f9a8d4" stroke="#111" stroke-width="4"/>' +
                     _t(510, 200, "silgi 40 × 20 × 10", 22, "#111", True) +
                     '<path d="M 490 240 l 14 16 l 26 -34" fill="none" stroke="#16a34a" stroke-width="7"/>',
                     alt="Silgi sığdı"),
        "cetvel": svg(grid() + _kalemlik(272, 300, 48, 64, 4) +
                      '<rect x="290" y="60" width="12" height="236" fill="#fde68a" stroke="#dc2626" stroke-width="4"/>' +
                      _t(470, 120, "cetvel 300 × 30 × 3", 22, "#111", True) +
                      _t(470, 160, "çok dışarıda: devrilir mi?", 20, "#dc2626", True), alt="Cetvel taşıyor"),
        "plan": svg('<rect x="140" y="30" width="360" height="280" fill="none" stroke="#111" stroke-width="6"/>' +
                    _t(320, 80, "Görev:", 26, "#2563eb", True) +
                    _t(320, 130, "Kalemliğe kırmızı kalemi", 22, "#111") + _t(320, 162, "ve silgiyi koy.", 22, "#111") +
                    '<line x1="170" y1="200" x2="470" y2="200" stroke="#cfc6b8" stroke-width="3"/>' +
                    '<line x1="170" y1="240" x2="470" y2="240" stroke="#cfc6b8" stroke-width="3"/>', alt="Görev kartı"),
        "izle": svg('<rect x="70" y="90" width="170" height="115" fill="none" stroke="#111" stroke-width="6"/>' +
                    '<line x1="155" y1="205" x2="155" y2="240" stroke="#111" stroke-width="6"/>' +
                    _insan(320, 310, 1.5, "#16a34a") + _insan(500, 310, 1.5) +
                    _t(500, 60, "sessiz", 24, "#2563eb", True) +
                    '<path d="M 470 80 l 60 0" stroke="#2563eb" stroke-width="5"/>', alt="Sessizce izle"),
        "not": svg('<rect x="150" y="20" width="340" height="300" fill="none" stroke="#111" stroke-width="6"/>' +
                   _t(170, 80, "Ne yaptı?", 26, "#111", True, "start") +
                   _t(170, 170, "Nerede zorlandı?", 26, "#dc2626", True, "start") +
                   _t(170, 260, "Ne dedi?", 26, "#111", True, "start") +
                   "".join(f'<line x1="170" y1="{y}" x2="470" y2="{y}" stroke="#cfc6b8" stroke-width="3"/>' for y in (110, 200, 290)),
                   alt="Gözlem notu"),
        "gelistir": svg(G + _kalemlik(200, 300, 150, 128, 6) +
                        '<rect x="372" y="252" width="80" height="48" fill="#dcfce7" stroke="#16a34a" stroke-width="6"/>' +
                        _t(440, 236, "silgi gözü", 20, "#16a34a", True) + _t(320, 60, "bir geliştirme fikri", 24, "#16a34a", True),
                        alt="Geliştirme fikri"),
    }


def _ses16():
    return {"tasarim-16": {
        "course": "tasarim", "no": 16,
        "title": "Ürünü Test Etmek: Kullanıcı Deneyimi Gözlemi",
        "aim": "Bir ürünün iyi olup olmadığına tasarımcının değil kullanıcının karar verdiğini fark etmek; "
               "kullanıcıya görev verip sessizce gözlem yapmayı ve gördüğünü not etmeyi öğrenmek; "
               "Tinkercad'de kalemliği gerçek ölçülerdeki nesnelerle denemek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Mentimeter kullanıcı anketi yerine sınıfta ikili gözlem yapılır, notlar "
                    "kâğıda alınır; ürün Tinkercad'deki modelle denenir.",
        "backup": "Tinkercad açılmazsa kalemlik A4'e yandan çizilir; kalem, silgi ve cetvel aynı ölçekte "
                  "yanına çizilip sığıp sığmadığına bakılır. İkili gözlem kâğıt üzerinde yapılır.",
        "notebook": {
            "kazanim": "Ürünün kullanıcıyla denenmesi gerektiğini açıklar. Kullanıcıya görev verip "
                       "sessizce gözlem yapar ve gördüklerini not eder.",
            "etkinlik": "Test, kullanıcı ve gözlem kuralları konuşuldu. Tinkercad'de kalemlik kalem, silgi ve "
                        "cetvelle denendi, ikili kullanıcı testi yapıldı.",
        },
        "yol": ("3. ve 4. yılda öğrenci her modelini gerçek kullanıcılarla deneyip sonuca göre geliştirecek. "
                "Bugün test etmenin ilk kuralını öğreniyor: kullanıcıya görev ver, karışma, gördüğünü yaz."),
        "slides": [
            {"kind": "acilis", "title": "Kalemliğin gerçekten işe yarıyor mu?",
             "lead": "Ekranda harika görünüyor. Ama biri onu kullanınca cetvel devrilebilir, silgi dipte "
                     "kaybolabilir.",
             "question": "Bir ürünün iyi olduğunu nasıl anlarız?",
             "link": "Geçen hafta prototipimizi anlattık; bu hafta onu bir kullanıcıyla deneyeceğiz.",
             "svg": SVG["test_acilis"]},
            {"kind": "kavram", "no": 1, "name": "Test Etmek",
             "definition": "Ürünün gerçekten işe yarayıp yaramadığını kullanarak denemektir.",
             "examples": ["Aşçı yemeği sofraya koymadan önce tadına bakar.",
                          "Yeni ayakkabıyı almadan önce mağazada birkaç adım yürürsün."],
             "ask": "Bir oyunu oynamadan iyi olup olmadığını bilebilir misin?", "svg": SVG["tadina_bak"]},
            {"kind": "kavram", "no": 2, "name": "Kullanıcı",
             "definition": "Ürünü kullanacak kişidir. Ürünün iyi olup olmadığına tasarımcı değil, "
                           "kullanıcı karar verir.",
             "examples": ["Çocuk sandalyesinin kullanıcısı çocuktur, mobilyacı değil.",
                          "Okul çantasının kullanıcısı onu her gün taşıyan öğrencidir."],
             "ask": "Senin kalemliğinin kullanıcısı kim?", "svg": SVG["kullanici"]},
            {"kind": "kavram", "no": 3, "name": "Gözlem",
             "definition": "Kullanıcının ne söylediğinden çok ne yaptığına sessizce bakmaktır.",
             "examples": ["Arkadaşın “Kolay!” der ama kapağı açmak için üç kez dener.",
                          "Kullanıcı takılınca hemen yardım etme; nerede takıldığını gör."],
             "ask": "İnsanlar bazen söylediklerinden farklı davranır mı?", "svg": SVG["gozlem"]},
            {"kind": "kavram", "no": 4, "name": "Görev Ver, Not Al",
             "definition": "Kullanıcıya yapacağı işi söyle, karışma, gördüğünü yaz: ne yaptı, nerede "
                           "zorlandı, ne dedi.",
             "examples": ["Görev: kalemliğe kırmızı kalemi ve silgiyi koy.",
                          "Not: silgiyi dipten çıkarmakta zorlandı."],
             "ask": "Not almazsak ne olur?", "svg": SVG["not_al"]},
            {"kind": "video", "title": "Zeynep'in Kullanıcı Testi",
             "note": "İzlerken bakın: Ali ne söyledi, ne yaptı?",
             "ask": "Zeynep testten sonra kalemliğinde neyi değiştirdi?"},
            {"kind": "gorev", "no": 1, "title": "Tinkercad'de Sığma Testi",
             "steps": ["Kalemliğini aç (yoksa hızlı bir kalemlik kur).",
                       "Kalem modeli: Cylinder 8 × 8 × 150. 3 yukarı kaldır, kalemliğe koy.",
                       "Ctrl + D ile dört kalem daha yap, renklerini değiştir.",
                       "Silgiyi (40 × 20 × 10) ve cetveli (300 × 30 × 3) de dene.",
                       "Kâğıda yaz: ne sığdı, ne taştı, ne devrilebilir?"],
             "svg": SVG["sigma_testi"],
             "note": "Ölçüler gerçek eşyaların milimetre ölçüleri gibidir."},
            {"kind": "gorev", "no": 2, "title": "Arkadaşınla Kullanıcı Testi",
             "steps": ["Görevini kâğıda yaz: “Kalemliğe kırmızı kalemi ve silgiyi koy.”",
                       "Arkadaşın senin bilgisayarına geçsin, görevi okusun.",
                       "Sessizce izle, yardım etme, ipucu verme.",
                       "Not al: ne yaptı, nerede zorlandı, ne dedi?",
                       "Yer değiştirin; sonra birer geliştirme fikri yazın."],
             "svg": SVG["kullanici_testi"],
             "note": "Kullanıcı takılırsa bu bir hata değil, bir bilgidir."},
            {"kind": "kontrol",
             "items": ["Testin ve kullanıcının ne olduğunu söyleyebiliyorum.",
                       "Kalemliğimi kalem, silgi ve cetvelle denedim.",
                       "Arkadaşıma görev verip sessizce izledim.",
                       "Gördüklerimi üç başlıkla not aldım."],
             "extra": "Erken bitirdiysen: notlarına göre kalemliğine bir geliştirme ekle, örneğin alçak bir "
                      "silgi gözü ya da cetvel için uzun bir bölme."},
            {"kind": "gunluk",
             "question": "Kullanıcın senin hiç düşünmediğin bir şeyi yaptı mı? Ne öğrendin?",
             "closing": "Son söz: kullanıcı ne yapıyorsa ona bak."},
        ],
        "kahoot": {"title": "Oturum 16 - Kullanıcı Testi", "count": 20, "url": "https://create.kahoot.it/creator/80d59f1e-7aad-4c0f-97fc-8aab12ba6f89"},
        "video": "assets/tasarim-16-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr16(svg, box, grid, HANDLE, _ust):
    s = _s16(svg, box, grid, HANDLE, _ust)
    return {"tasarim-16": {
        "title": "Tinkercad'de Sığma Testi ve Kullanıcı Testi",
        "intro": "Kalemliğini gerçek ölçülerdeki kalem, silgi ve cetvel modelleriyle deneyeceksin. Sonra "
                 "arkadaşına bir görev verip sessizce izleyecek, not alacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Kalemliğini aç",
             "d": "3D Designs bölümünden 12. haftada yaptığın kalemliği aç. İçi boş, 60 × 60, yüksekliği 80.",
             "stuck": "Bulamazsan yeni tasarımda Box 60 × 60 × 80 kur, içine Hole kutu 54 × 54 × 80 koyup "
                      "3 yukarı kaldır, Align ve Group yap.",
             "svg": s["kalemlik"]},
            {"t": "Kalem modeli yap",
             "d": "Cylinder getir: 8, 8, yükseklik 150. Rengini kırmızı yap. Bu senin test kalemin.",
             "stuck": "Kalem çok kalın görünüyorsa iki ölçünün de 8 olduğuna bak.",
             "svg": s["kalem"]},
            {"t": "Kalemi kalemliğe koy",
             "d": "Kalemi siyah koniyle 3 yukarı kaldır; kalemliğin tabanı 3 kalınlığında. Üstten bakarak "
                  "kalemliğin içine sürükle.",
             "stuck": "Kalem duvarın içinden geçiyorsa biraz ortaya çek.",
             "svg": s["koy"]},
            {"t": "Dört kalem daha",
             "d": "Kalemi seç, Ctrl + D'ye bas, kopyayı biraz yana çek. Dört kez yap, her kalemi başka renk yap.",
             "stuck": "Kopya görünmüyorsa ilk kalemin içindedir; tutup yana çek.",
             "svg": s["cogalt"]},
            {"t": "Ne kadarı dışarıda?",
             "d": "Modeli yandan gör. Kalem 150, kalemlik 80: kalemin 70'i dışarıda. Bunu kâğıdına yaz.",
             "stuck": "Yandan bakmak için sağ üstteki küpün FRONT (ön) yüzüne tıkla.",
             "svg": s["olc"]},
            {"t": "Silgi testi",
             "d": "Box getir: 40, 20, yükseklik 10, rengi pembe. 3 yukarı kaldırıp kalemliğin dibine koy. "
                  "Sığdı mı? Kalemlerin arasından nasıl çıkardın?",
             "stuck": "Silgi duvara giriyorsa döndürmeden ortaya çek; iç genişlik 54.",
             "svg": s["silgi"]},
            {"t": "Cetvel testi",
             "d": "Box getir: 300, 30, yükseklik 3. Bu 30 santimetrelik bir cetvel. Kalemliğin içine dik "
                  "koymaya çalış. Ne kadarı dışarıda kaldı? Gerçekte devrilir mi? Kâğıdına yaz.",
             "stuck": "Cetveli dik koymak zorsa yan yatır ve kalemlikle boyunu karşılaştır.",
             "svg": s["cetvel"]},
            {"t": "Görevini yaz",
             "d": "Kâğıdına kullanıcıya vereceğin görevi yaz: “Kalemliğe kırmızı kalemi ve silgiyi koy.”",
             "stuck": "Görev tek bir iş olsun; ne yapacağını açıkça söylesin.",
             "svg": s["plan"]},
            {"t": "Sessizce izle",
             "d": "Arkadaşın senin bilgisayarına geçsin, görevini okusun ve yapsın. Sen yanında dur, konuşma, "
                  "yardım etme.",
             "stuck": "Arkadaşın sana soru sorarsa “Sen nasıl yapardın?” de, cevabı söyleme.",
             "svg": s["izle"]},
            {"t": "Not al",
             "d": "Üç başlıkla yaz: Ne yaptı? Nerede zorlandı? Ne dedi? Gördüğünü yaz, tahmin yazma.",
             "stuck": "Zorlandığı yer yoksa ne kadar sürede bitirdiğini yaz.",
             "svg": s["not"]},
            {"t": "Yer değiştir, geliştir",
             "d": "Şimdi sen arkadaşının kalemliğini dene, o not alsın. Sonra notlarına bakıp kalemliğin için "
                  "bir geliştirme fikri yaz, istersen Tinkercad'de hemen ekle.",
             "stuck": "Fikir bulamazsan en çok zorlanılan yere bak: oradaki sorunu çözen bir parça ekle.",
             "svg": s["gelistir"]},
        ],
        "video": "assets/tasarim-16-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- 17 SVG

def _matris(x, y, w, h, notlar=None, lw=5, vurgu=None, yazi=19):
    """Geri bildirim matrisi: + Beğendim, Δ Değiştirilmeli, ? Sorular, ! Fikirler."""
    bas = [("+ Beğendim", "#16a34a"), ("Δ Değiştirilmeli", "#dc2626"), ("? Sorular", "#2563eb"), ("! Fikirler", "#b45309")]
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
         f'<line x1="{x + w / 2}" y1="{y}" x2="{x + w / 2}" y2="{y + h}" stroke="#111" stroke-width="{lw}"/>'
         f'<line x1="{x}" y1="{y + h / 2}" x2="{x + w}" y2="{y + h / 2}" stroke="#111" stroke-width="{lw}"/>')
    yazi = min(yazi, int((w / 2 - 24) / 10.2))
    for k, (b, c) in enumerate(bas):
        bx, by = x + (k % 2) * w / 2, y + (k // 2) * h / 2
        if vurgu == k:
            s += (f'<rect x="{bx + 4}" y="{by + 4}" width="{w / 2 - 8}" height="{h / 2 - 8}" fill="none" '
                  f'stroke="{c}" stroke-width="{lw + 2}"/>')
        s += _t(bx + 12, by + yazi + 10, b, yazi, c, True, "start")
        if notlar and notlar[k]:
            s += _t(bx + 12, by + yazi * 2 + 22, notlar[k], yazi - 3, "#111", False, "start")
    return s


SVG["guzel_degil"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Güzel değil diyen biri ve ne yapacağını bilmeyen tasarımcı">'
    + _insan(90, 215) + _balon(30, 15, 150, 60, 85, 102) + _t(105, 54, "Güzel değil.", 20, "#111", True)
    + _insan(330, 215, 1.0, "#7d746a")
    + '<path d="M 322 116 q 8 -6 16 0" fill="none" stroke="#7d746a" stroke-width="3"/>'
    + _t(400, 45, "Neyi", 20, "#dc2626", True) + _t(400, 70, "değiştireyim?", 18, "#dc2626", True)
    + '</svg>')

SVG["hediye"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Geri bildirim bir hediye gibi ürünü geliştirir">'
    + '<rect x="40" y="90" width="120" height="100" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
    + '<rect x="30" y="70" width="140" height="28" fill="#fef3c7" stroke="#111" stroke-width="6"/>'
    + '<line x1="100" y1="70" x2="100" y2="190" stroke="#dc2626" stroke-width="8"/>'
    + '<path d="M 100 70 q -30 -35 -40 -5 q 10 15 40 5 q 30 -35 40 -5 q -10 15 -40 5" fill="none" stroke="#dc2626" stroke-width="5"/>'
    + _t(100, 220, "geri bildirim", 18, "#111", True)
    + _ok(190, 140, 250, 140, "#16a34a", 6)
    + _kalemlik(275, 190, 70, 80, 6) + _t(310, 220, "v1", 18, "#7d746a", True)
    + _ok(355, 140, 375, 140, "#16a34a", 5)
    + _kalemlik(385, 190, 70, 80, 6, "#dcfce7", "#16a34a")
    + '<rect x="455" y="125" width="10" height="40" fill="none" stroke="#16a34a" stroke-width="4"/>'
    + _t(420, 220, "v2", 18, "#16a34a", True)
    + '</svg>')

SVG["matris"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Geri bildirim matrisinin dört bölümü">'
    + _matris(40, 15, 390, 210, ["renk güzel", "yazı küçük", "su nereye akar?", "altına tabak"], 5, None, 20)
    + '</svg>')

SVG["somut"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Genel söz yerine somut ve nazik geri bildirim">'
    + _balon(20, 30, 180, 70, 70, 130, "#dc2626") + _t(110, 74, "Kötü olmuş.", 22, "#dc2626", True)
    + '<path d="M 90 160 l 40 40 M 130 160 l -40 40" stroke="#dc2626" stroke-width="7"/>'
    + _balon(235, 30, 220, 70, 300, 130, "#16a34a") + _t(345, 62, "Yazı küçük,", 21, "#16a34a", True)
    + _t(345, 88, "okunmuyor.", 21, "#16a34a", True)
    + '<path d="M 325 180 l 18 20 l 34 -44" fill="none" stroke="#16a34a" stroke-width="8"/>'
    + '</svg>')

SVG["dinle"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Geri bildirimi dinle, teşekkür et, not al">'
    + _insan(120, 215, 1.0, "#16a34a")
    + '<rect x="145" y="140" width="34" height="44" fill="#fff" stroke="#111" stroke-width="4"/>'
    + _balon(40, 15, 170, 60, 110, 100, "#16a34a") + _t(125, 52, "Teşekkürler!", 20, "#16a34a", True)
    + _balon(260, 50, 170, 60, 300, 140, "#7d746a") + _t(345, 87, "Ama ben...", 20, "#7d746a", True)
    + '<path d="M 270 55 L 420 105 M 420 55 L 270 105" stroke="#dc2626" stroke-width="6"/>'
    + _t(345, 190, "savunma yapma", 19, "#dc2626", True)
    + '</svg>')

SVG["matris_a4"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="A4 kâğıtta dört bölmeli geri bildirim matrisi">'
    + _matris(20, 10, 430, 220, ["", "", "", ""], 6, None, 20)
    + '</svg>')

SVG["kulp"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Kalemliğin yanına üç kutuyla eklenen kulp">'
    + '<line x1="40" y1="220" x2="440" y2="220" stroke="#8a8378" stroke-width="4"/>'
    + _kalemlik(100, 220, 150, 200, 9)
    + '<rect x="250" y="168" width="38" height="15" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>'
    + '<rect x="250" y="58" width="38" height="15" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>'
    + '<rect x="288" y="58" width="15" height="125" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>'
    + _t(375, 110, "kulp", 22, "#16a34a", True) + _t(375, 140, "3 kutu", 18, "#16a34a")
    + '</svg>')


def _s17(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    KX, KW, KH = 232, 96, 128
    kal = _kalemlik(KX, 300, KW, KH, 6)
    # kulp: 1 birim = 1,6 px; kol 15 × 6, çubuk 6 × 50, alt kol 15'te, üst kol 59'da
    kol_alt = '<rect x="328" y="256.4" width="24" height="9.6" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
    kol_ust = '<rect x="328" y="186" width="24" height="9.6" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
    cubuk = '<rect x="352" y="186" width="9.6" height="80" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
    return {
        "ac": s13["ac"],
        "ac2": svg(G + kal + _t(470, 200, "kalemliğini aç", 22, "#b45309", True), alt="Kalemlik"),
        "bol": svg(_matris(60, 20, 520, 300, None, 6, None, 24), alt="Dörde bölünmüş kâğıt"),
        "bak": svg('<rect x="70" y="80" width="190" height="125" fill="none" stroke="#111" stroke-width="6"/>' +
                   _kalemlik(135, 190, 50, 70, 4) +
                   '<line x1="165" y1="205" x2="165" y2="240" stroke="#111" stroke-width="6"/>' +
                   _insan(370, 310, 1.5) + _insan(510, 310, 1.5, "#16a34a") +
                   _t(440, 60, "arkadaşının ekranı", 22, "#111", True), alt="Arkadaşın tasarımına bak"),
        "ust_yaz": svg(_matris(60, 20, 520, 300, ["renk güzel", "yazı küçük", "", ""], 6, None, 24), alt="Beğendim ve Değiştirilmeli"),
        "alt_yaz": svg(_matris(60, 20, 520, 300, ["renk güzel", "yazı küçük", "neden bu boy?", "yana kulp"], 6, None, 24),
                       alt="Sorular ve Fikirler"),
        "dinle": svg(_insan(200, 310, 1.6, "#16a34a") + _insan(450, 310, 1.6) +
                     _balon(100, 20, 210, 70, 190, 120, "#16a34a") + _t(205, 64, "Teşekkürler!", 24, "#16a34a", True),
                     alt="Teşekkür et"),
        "sec": svg(_matris(60, 20, 520, 300, ["renk güzel", "yazı küçük", "neden bu boy?", "yana kulp"], 6, 3, 24),
                   alt="Bir not seçildi"),
        "cubuk": svg(G + kal + cubuk + _t(500, 150, "Box 6 × 20 × 50", 22, "#16a34a", True) +
                     _t(500, 180, "15 yukarı", 20, "#16a34a"), alt="Kulp çubuğu"),
        "kol": svg(G + kal + cubuk + kol_alt + kol_ust + _t(500, 150, "kol 15 × 20 × 6", 22, "#16a34a", True) +
                   _t(500, 180, "biri 15, biri 59 yukarıda", 18, "#16a34a"), alt="Kulp kolları"),
        "grup": svg(G + kal + cubuk + kol_alt + kol_ust + box(210, 150, 175, 165, 5, "#0e7490", "14 10") +
                    _t(300, 135, "Group", 28, "#0e7490", True), alt="Group"),
        "yaz": svg('<rect x="140" y="20" width="360" height="300" fill="none" stroke="#111" stroke-width="6"/>' +
                   _t(160, 70, "Yaptığım değişiklik:", 24, "#16a34a", True, "start") +
                   _t(160, 115, "yana kulp ekledim", 22, "#111", False, "start") +
                   _t(160, 180, "Neden:", 24, "#16a34a", True, "start") +
                   _t(160, 225, "arkadaşım fikir verdi,", 22, "#111", False, "start") +
                   _t(160, 260, "taşıması kolay olsun", 22, "#111", False, "start"), alt="Değişikliği yaz"),
    }


def _ses17():
    return {"tasarim-17": {
        "course": "tasarim", "no": 17,
        "title": "Geri Bildirim Almak: Geri Bildirim Matrisi",
        "aim": "Geri bildirimin ürünü geliştiren bir hediye olduğunu fark etmek; dört bölmeli matrisle "
               "nazik ve somut geri bildirim vermek, savunma yapmadan dinlemek ve aldığı bir geri "
               "bildirime göre Tinkercad modelini geliştirmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Padlet panosu yerine matris A4 kâğıda çizilir, geri bildirim ikili "
                    "verilir; tasarım Tinkercad'deki model üzerinden incelenip geliştirilir.",
        "backup": "Tinkercad açılmazsa geri bildirim arkadaşın daha önceki çizimi ya da sınıftaki bir eşya "
                  "üzerine verilir; seçilen değişiklik A4'e önce ve sonra hâliyle çizilir.",
        "notebook": {
            "kazanim": "Geri bildirim matrisini kullanarak bir ürün hakkında nazik ve somut görüş bildirir. "
                       "Aldığı geri bildirimi dinler ve ürününü buna göre geliştirir.",
            "etkinlik": "Geri bildirim matrisinin dört bölümü konuşuldu. İkili matris dolduruldu, bir "
                        "geri bildirime göre Tinkercad modeli geliştirildi.",
        },
        "yol": ("4. yılda proje, kullanıcılardan ve jüriden gelen geri bildirimlerle olgunlaşacak. Bugün "
                "geri bildirim vermeyi, almayı ve aldığını ürüne çevirmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "“Güzel değil” sözü işine yarar mı?",
             "lead": "Arkadaşın tasarımına bakıp “güzel değil” dedi. Üzüldün ama neyi değiştireceğini de "
                     "bilmiyorsun.",
             "question": "İşe yarayan bir geri bildirim nasıl verilir?",
             "link": "Geçen hafta kullanıcımızı izleyip not aldık; bu hafta ondan düzenli geri bildirim "
                     "alacağız.",
             "svg": SVG["guzel_degil"]},
            {"kind": "kavram", "no": 1, "name": "Geri Bildirim",
             "definition": "Başkasının ürünün hakkında söylediği görüştür. Ürünü geliştirmek için verilen "
                           "bir hediyedir.",
             "examples": ["Öğretmenin ödevine yazdığı not bir geri bildirimdir.",
                          "Arkadaşının “yazın küçük, okuyamadım” demesi de bir geri bildirimdir."],
             "ask": "Bir geri bildirim seni ne zaman geliştirdi?", "svg": SVG["hediye"]},
            {"kind": "kavram", "no": 2, "name": "Geri Bildirim Matrisi",
             "definition": "Geri bildirimi dört kutuya ayırır: beğendiklerim, değişmesi gerekenler, "
                           "sorularım ve fikirlerim.",
             "examples": ["Beğendim: renkleri güzel. Değiştirilmeli: yazı küçük.",
                          "Soru: su nereye akacak? Fikir: altına bir tabak koy."],
             "ask": "Neden önce beğendiğimiz şeyi söyleriz?", "svg": SVG["matris"]},
            {"kind": "kavram", "no": 3, "name": "Nazik ve Somut",
             "definition": "Ürünü değerlendir, kişiyi değil. Genel söz yerine neyin, nerede ve neden "
                           "değişmesi gerektiğini söyle.",
             "examples": ["“Kötü olmuş” yerine “yazı küçük, arkadan okunmuyor.”",
                          "“Bence şöyle olsa daha kolay taşınır” diye öneri ekle."],
             "ask": "“Kötü olmuş” sözünü işe yarar hâle nasıl getiririz?", "svg": SVG["somut"]},
            {"kind": "kavram", "no": 4, "name": "Dinle, Savunma Yapma",
             "definition": "Geri bildirim alırken sözü kesme, hemen açıklama yapma. Teşekkür et, not al; "
                           "hangisini kullanacağına sonra sen karar ver.",
             "examples": ["“Ama ben öyle yapmak istedim” yerine “Teşekkürler, not aldım.”",
                          "Bütün fikirleri uygulamak zorunda değilsin; en işe yarayanı seçersin."],
             "ask": "Biri ürünümüzü eleştirince neden hemen kendimizi savunmak isteriz?", "svg": SVG["dinle"]},
            {"kind": "video", "title": "Elif'in Geri Bildirimi",
             "note": "İzlerken bakın: Mert'in ilk sözü Elif'e neden yardım etmedi?",
             "ask": "Elif geri bildirimi aldıktan sonra ne yaptı?"},
            {"kind": "gorev", "no": 1, "title": "Geri Bildirim Matrisi",
             "steps": ["A4'ü dörde böl: + Beğendim, Δ Değiştirilmeli, ? Sorular, ! Fikirler.",
                       "Arkadaşının Tinkercad'deki tasarımına onun ekranından bak.",
                       "Her kutuya en az bir not yaz; nazik ve somut ol.",
                       "Matrisi arkadaşına ver, onunkini sen al.",
                       "Geri bildirimi dinle, “Teşekkürler” de, açıklama yapma."],
             "svg": SVG["matris_a4"],
             "note": "Ürünü değerlendir, arkadaşını değil."},
            {"kind": "gorev", "no": 2, "title": "Geri Bildirimle Geliştir",
             "steps": ["Matrisini oku, bir Değiştirilmeli ya da Fikir notu seç.",
                       "Tasarımını aç, o değişikliği yap.",
                       "Örnek, yana kulp: dik çubuk Box 6 × 20 × 50, 15 yukarıda.",
                       "İki kol: Box 15 × 20 × 6; biri 15, biri 59 yukarıda. Group.",
                       "Matrisin altına yaz: ne değiştirdin, neden?"],
             "svg": SVG["kulp"],
             "note": "Bütün fikirleri değil, en işe yarayanı seç."},
            {"kind": "kontrol",
             "items": ["Geri bildirim matrisinin dört bölümünü söyleyebiliyorum.",
                       "Arkadaşıma nazik ve somut geri bildirim yazdım.",
                       "Geri bildirimi savunma yapmadan dinledim.",
                       "Bir geri bildirime göre tasarımımı geliştirdim."],
             "extra": "Erken bitirdiysen: matristen ikinci bir notu da uygula ya da arkadaşının sorusuna "
                      "tasarımında bir cevap ver."},
            {"kind": "gunluk",
             "question": "Aldığın geri bildirimlerden hangisi seni en çok düşündürdü? Neden?",
             "closing": "Son söz: geri bildirim bir hediyedir."},
        ],
        "kahoot": {"title": "Oturum 17 - Geri Bildirim Matrisi", "count": 20, "url": "https://create.kahoot.it/creator/4b7fd445-5463-4197-ad7c-4f55434cabf4"},
        "video": "assets/tasarim-17-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr17(svg, box, grid, HANDLE, _ust):
    s = _s17(svg, box, grid, HANDLE, _ust)
    return {"tasarim-17": {
        "title": "Geri Bildirim Matrisi ve Tinkercad'de Geliştirme",
        "intro": "Arkadaşının tasarımına dört bölmeli bir matrisle geri bildirim vereceksin, kendi tasarımın "
                 "için de geri bildirim alacaksın. Sonra bir notu seçip Tinkercad'de tasarımını "
                 "geliştireceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Tasarımını aç",
             "d": "3D Designs bölümünden kalemliğini ya da geçen haftalardaki başka bir tasarımını aç. "
                  "Ekranda açık bıraktığında arkadaşın onu inceleyecek.",
             "stuck": "Bulamazsan hızlı kalemlik kur: Box 60 × 60 × 80, içine Hole kutu 54 × 54 × 80, "
                      "3 yukarıda; Align ve Group.",
             "svg": s["ac2"]},
            {"t": "A4'ü dörde böl",
             "d": "Kâğıdın ortasından bir dik, bir yatay çizgi çiz. Kutulara yaz: + Beğendim, "
                  "Δ Değiştirilmeli, ? Sorular, ! Fikirler. Üstüne arkadaşının adını yaz.",
             "stuck": "Δ işaretini çizemezsen küçük bir üçgen çiz; “değişim” demek.",
             "svg": s["bol"]},
            {"t": "Arkadaşının tasarımına bak",
             "d": "Arkadaşının bilgisayarına geç. Tasarımını fareyle döndürüp her yanından incele. Bir "
                  "şeyi değiştirme, sadece bak.",
             "stuck": "Döndürmek için sağ tıklayıp sürükle; yakınlaştırmak için fare tekerleğini çevir.",
             "svg": s["bak"]},
            {"t": "Beğendim ve Değiştirilmeli",
             "d": "Beğendiğin bir şeyi yaz. Sonra değişmesi gereken bir şeyi somut yaz: neyin, nerede, neden. "
                  "“Kötü” değil, “yazı küçük, okunmuyor” gibi.",
             "stuck": "Değişecek bir şey bulamazsan ürünü kullandığını düşün: nerede zorlanırdın?",
             "svg": s["ust_yaz"]},
            {"t": "Sorular ve Fikirler",
             "d": "Merak ettiğin bir şeyi soru olarak yaz. Ürünü daha iyi yapacak bir fikri de Fikirler "
                  "kutusuna yaz.",
             "stuck": "Soru bulamazsan “Bu parça ne işe yarıyor?” diye başla.",
             "svg": s["alt_yaz"]},
            {"t": "Matrisi ver, dinle",
             "d": "Matrisi arkadaşına ver, onunkini sen al. Arkadaşın anlatırken sözünü kesme, açıklama "
                  "yapma. “Teşekkürler” de.",
             "stuck": "Bir nota katılmıyorsan sorun yok; sadece not al, sonra karar verirsin.",
             "svg": s["dinle"]},
            {"t": "Bir not seç",
             "d": "Kendi matrisine bak. Değiştirilmeli ya da Fikirler kutusundan ürününü en çok geliştirecek "
                  "bir notu seç, etrafını yuvarlak içine al.",
             "stuck": "Hangisini seçeceğini bilemezsen en kolay yapılabilecek olanla başla.",
             "svg": s["sec"]},
            {"t": "Örnek değişiklik: kulp çubuğu",
             "d": "Örneğin arkadaşın “yana kulp” dediyse: Box getir, 6 × 20, yükseklik 50. Siyah koniyle 15 "
                  "yukarı kaldır. Kalemliğin sağına, arada 15 boşluk kalacak şekilde koy.",
             "stuck": "Senin notun başkaysa o değişikliği yap; bu adımı ve sonrakini kendi fikrine göre uygula.",
             "svg": s["cubuk"]},
            {"t": "Kulp kolları",
             "d": "İki Box daha: 15 × 20, yükseklik 6. Birini 15, ötekini 59 yukarı kaldır. Kalemliğin duvarı "
                  "ile çubuğun arasına koy; kulp C harfine benzesin.",
             "stuck": "Kollar çubuğa değmiyorsa önden bak (FRONT) ve sağa-sola kaydır.",
             "svg": s["kol"]},
            {"t": "Group ve renk",
             "d": "Kalemliği ve kulp parçalarını seç, Group'a bas. Rengini seç.",
             "stuck": "Kalemlik zaten gruptaysa sorun değil; yeni parçalarla birlikte yeniden Group yap.",
             "svg": s["grup"]},
            {"t": "Değişikliği yaz",
             "d": "Matrisin altına iki satır yaz: Yaptığım değişiklik ne? Neden yaptım?",
             "stuck": "“Arkadaşım ... dediği için ... ekledim” diye yazabilirsin.",
             "svg": s["yaz"]},
        ],
        "video": "assets/tasarim-17-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- 18 SVG

def _tabure(x, yb, k=1.0, hatali=(), fill="#fef3c7", col="#111", lw=5, numara=False):
    """Önden tabure: oturak 60 × 6, 40 yukarıda; bacaklar 6 × 40. k: px/birim.
    hatali: "kisa" (sağ bacak 30), "hava" (sol arka bacak 10 yukarıda), "disari" (sağ arka bacak dışarıda)."""
    def r(xx, yy, w, h, c=col, f=fill):
        return (f'<rect x="{x + xx * k:.1f}" y="{yb - (yy + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"/>')
    s = r(0, 40, 60, 6)
    s += r(0, 0, 6, 40)                                                   # sol ön
    s += r(54, 0, 6, 30, "#dc2626", "#fee2e2") if "kisa" in hatali else r(54, 0, 6, 40)
    if "hava" in hatali:
        s += r(14, 10, 6, 40, "#dc2626", "#fee2e2")
    if "disari" in hatali:
        s += r(66, 0, 6, 40, "#dc2626", "#fee2e2")
    if numara:
        for n, (xx, yy) in zip("123", ((46, 12), (17, 54), (82, 26))):
            if (n == "1" and "kisa" in hatali) or (n == "2" and "hava" in hatali) or (n == "3" and "disari" in hatali):
                s += (f'<circle cx="{x + xx * k:.1f}" cy="{yb - yy * k:.1f}" r="{13 * k / 3 + 6:.1f}" fill="#fff" '
                      f'stroke="#dc2626" stroke-width="3"/>' + _t(x + xx * k, yb - yy * k + 6, n, 16, "#dc2626", True))
    return s


SVG["sallanan_tabure"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir bacağı kısa olduğu için yere değmeyen ve sallanan tabure">'
    + '<line x1="40" y1="210" x2="430" y2="210" stroke="#111" stroke-width="5"/>'
    + '<rect x="140" y="72" width="180" height="18" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
    + '<rect x="140" y="90" width="18" height="120" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
    + '<rect x="302" y="90" width="18" height="90" fill="#fee2e2" stroke="#dc2626" stroke-width="5"/>'
    + '<line x1="290" y1="195" x2="335" y2="195" stroke="#dc2626" stroke-width="3" stroke-dasharray="5 4"/>'
    + _t(375, 200, "boşluk", 18, "#dc2626", True)
    + '<path d="M 110 90 q -12 20 0 40 M 95 85 q -18 30 0 55" fill="none" stroke="#7d746a" stroke-width="4"/>'
    + '<path d="M 350 90 q 12 20 0 40 M 365 85 q 18 30 0 55" fill="none" stroke="#7d746a" stroke-width="4"/>'
    + _t(230, 50, "sallanıyor", 20, "#dc2626", True)
    + '</svg>')

SVG["hata_bilgi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Dar tabanlı kule yıkıldı, geniş tabanla yeniden kuruldu">'
    + '<line x1="20" y1="200" x2="450" y2="200" stroke="#111" stroke-width="5"/>'
    + '<g transform="rotate(25 120 200)">'
    + "".join(f'<rect x="100" y="{170 - j * 30}" width="40" height="30" fill="none" stroke="#111" stroke-width="5"/>' for j in range(4))
    + '</g>'
    + _t(100, 225, "yıkıldı", 18, "#dc2626", True)
    + _ok(200, 130, 255, 130, "#16a34a", 6)
    + '<rect x="290" y="170" width="120" height="30" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>'
    + '<rect x="310" y="140" width="80" height="30" fill="none" stroke="#111" stroke-width="5"/>'
    + '<rect x="330" y="110" width="40" height="30" fill="none" stroke="#111" stroke-width="5"/>'
    + '<rect x="330" y="80" width="40" height="30" fill="none" stroke="#111" stroke-width="5"/>'
    + _t(350, 225, "geniş taban", 18, "#16a34a", True)
    + '</svg>')

SVG["erken_ucuz"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kâğıtta hatayı silmek kolay, kesilmiş tahtayı düzeltmek zor">'
    + '<rect x="30" y="40" width="150" height="120" fill="none" stroke="#111" stroke-width="5"/>'
    + '<path d="M 50 130 L 90 70 L 130 130" fill="none" stroke="#7d746a" stroke-width="4" stroke-dasharray="6 5"/>'
    + '<rect x="120" y="120" width="44" height="22" rx="4" fill="#f9a8d4" stroke="#111" stroke-width="4" transform="rotate(-20 142 131)"/>'
    + _t(105, 190, "kâğıtta: sil", 19, "#16a34a", True)
    + '<rect x="270" y="90" width="80" height="34" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
    + '<rect x="362" y="90" width="60" height="34" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
    + '<path d="M 345 70 l 22 70" stroke="#dc2626" stroke-width="5" stroke-dasharray="7 5"/>'
    + _t(345, 190, "kesilen geri gelmez", 19, "#dc2626", True)
    + _ok(95, 215, 410, 215, "#7d746a", 4)
    + _t(40, 222, "erken", 14, "#16a34a", True, "start") + _t(430, 222, "geç", 14, "#dc2626", True, "start")
    + '</svg>')

SVG["ne_nerede_neden"] = ('<svg viewBox="0 0 470 210" role="img" aria-label="Hatayı bul: ne, nerede, neden">'
    + "".join(f'<rect x="{10 + i * 155}" y="40" width="140" height="120" fill="none" stroke="#111" stroke-width="6"/>' for i in range(3))
    + _t(80, 85, "NE?", 24, "#dc2626", True) + _t(80, 122, "bacak kısa", 18)
    + _t(235, 85, "NEREDE?", 24, "#dc2626", True) + _t(235, 122, "sağ ön", 18)
    + _t(390, 85, "NEDEN?", 24, "#dc2626", True) + _t(390, 122, "tabure", 18) + _t(390, 146, "sallanır", 18)
    + _ok(152, 100, 163, 100, "#111", 5) + _ok(307, 100, 318, 100, "#111", 5)
    + '</svg>')

SVG["duzelt_dene"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Hatayı bul, düzelt, yeniden dene döngüsü">'
    + '<circle cx="235" cy="115" r="80" fill="none" stroke="#16a34a" stroke-width="6" stroke-dasharray="20 12"/>'
    + _t(235, 24, "bul", 22, "#dc2626", True) + _t(375, 122, "düzelt", 22, "#111", True)
    + _t(100, 122, "dene", 22, "#16a34a", True)
    + '<path d="M 300 60 l 16 2 l -4 16" fill="none" stroke="#16a34a" stroke-width="6"/>'
    + '<path d="M 250 196 l -14 -2 l 4 -14" fill="none" stroke="#16a34a" stroke-width="6"/>'
    + '<path d="M 162 82 l 2 -16 l 14 6" fill="none" stroke="#16a34a" stroke-width="6"/>'
    + _t(235, 122, "işe yaradı mı?", 17, "#7d746a", True)
    + '</svg>')

SVG["hatali_tabure"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Üç hatası numaralı tabure">'
    + '<line x1="30" y1="220" x2="440" y2="220" stroke="#8a8378" stroke-width="4"/>'
    + _tabure(120, 220, 3.0, ("kisa", "hava", "disari"), numara=True)
    + _t(330, 60, "3 hata gizli", 20, "#dc2626", True, "start")
    + '</svg>')

SVG["duzgun_tabure"] = ('<svg viewBox="0 0 470 240" role="img" aria-label="Düzeltilmiş, dört bacağı yerde tabure">'
    + '<line x1="30" y1="220" x2="440" y2="220" stroke="#8a8378" stroke-width="4"/>'
    + _tabure(140, 220, 3.0, (), "#dcfce7", "#16a34a")
    + '<path d="M 360 120 l 18 20 l 34 -44" fill="none" stroke="#16a34a" stroke-width="8"/>'
    + _t(385, 180, "sağlam", 20, "#16a34a", True)
    + '</svg>')


def _s18(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    X, K = 230, 3.0
    oturak = (f'<rect x="{X}" y="{300 - 46 * K}" width="{60 * K}" height="{6 * K}" fill="#fef3c7" stroke="#111" stroke-width="5"/>')

    def bacak(xx, yy, h, c="#111", f="#fef3c7"):
        return (f'<rect x="{X + xx * K}" y="{300 - (yy + h) * K}" width="{6 * K}" height="{h * K}" fill="{f}" '
                f'stroke="{c}" stroke-width="5"/>')
    tam = _tabure(X, 300, K, ("kisa", "hava", "disari"), numara=True)
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "oturak": svg(G + oturak + _t(320, 120, "Box 60 × 60 × 6", 22, "#111", True) +
                      _ok(500, 290, 500, 170, "#16a34a", 6) + _t(540, 240, "40", 24, "#16a34a", True), alt="Oturak"),
        "iki": svg(G + oturak + bacak(0, 0, 40, "#16a34a", "#dcfce7") +
                   _t(450, 200, "6 × 6 × 40", 22, "#16a34a", True) + _t(450, 230, "sol ön köşe", 18, "#7d746a"),
                   alt="Birinci bacak"),
        "kisa": svg(G + oturak + bacak(0, 0, 40) + bacak(54, 0, 30, "#dc2626", "#fee2e2") +
                    _t(520, 200, "6 × 6 × 30", 22, "#dc2626", True) + _t(520, 230, "sağ ön, tarife uy", 18, "#7d746a"),
                    alt="İkinci bacak"),
        "hava": svg(G + tam + _t(520, 120, "10 yukarıda,", 20, "#dc2626", True) +
                    _t(520, 146, "biraz dışarıda", 20, "#dc2626", True) + _t(520, 175, "tarife uy", 18, "#7d746a"),
                    alt="Üçüncü ve dördüncü bacak"),
        "bak": svg(G + tam + _t(510, 70, "FRONT", 26, "#111", True) + _t(510, 100, "önden bak", 20, "#7d746a"),
                   alt="Önden bak"),
        "yaz": svg('<rect x="60" y="20" width="520" height="300" fill="none" stroke="#111" stroke-width="6"/>'
                   '<line x1="60" y1="75" x2="580" y2="75" stroke="#111" stroke-width="4"/>'
                   '<line x1="230" y1="20" x2="230" y2="320" stroke="#111" stroke-width="3"/>'
                   '<line x1="400" y1="20" x2="400" y2="320" stroke="#111" stroke-width="3"/>' +
                   _t(145, 58, "NE?", 22, "#dc2626", True) + _t(315, 58, "NEREDE?", 22, "#dc2626", True) +
                   _t(490, 58, "NEDEN?", 22, "#dc2626", True) +
                   _t(145, 125, "bacak kısa", 19) + _t(315, 125, "sağ ön", 19) + _t(490, 125, "sallanır", 19) +
                   "".join(f'<line x1="80" y1="{y}" x2="560" y2="{y}" stroke="#cfc6b8" stroke-width="3"/>' for y in (170, 230, 290)),
                   alt="Hata tablosu"),
        "d1": svg(G + _tabure(X, 300, K, ("hava", "disari")) + _t(530, 150, "kısa bacak → 40", 22, "#16a34a", True),
                  alt="Kısa bacak düzeltildi"),
        "d2": svg(G + _tabure(X, 300, K, ("disari",)) + _t(520, 180, "D tuşu", 26, "#16a34a", True) +
                  _t(520, 210, "zemine indi", 20, "#16a34a"), alt="Havadaki bacak indi"),
        "d3": _ust('<rect x="230" y="70" width="180" height="180" fill="#fef3c7" stroke="#111" stroke-width="5"/>' +
                   "".join(f'<rect x="{x}" y="{y}" width="18" height="18" fill="#fff" stroke="#111" stroke-width="4"/>'
                           for x, y in ((230, 70), (392, 70), (230, 232))) +
                   '<rect x="428" y="232" width="18" height="18" fill="#fee2e2" stroke="#dc2626" stroke-width="4"/>' +
                   '<rect x="392" y="232" width="18" height="18" fill="#dcfce7" stroke="#16a34a" stroke-width="4" stroke-dasharray="5 4"/>' +
                   _ok(426, 241, 414, 241, "#16a34a", 4) + _t(320, 300, "Align: köşeye hizala", 20, "#16a34a", True),
                   "üstten bakış"),
        "grup": svg(G + _tabure(X, 300, K, ()) + box(205, 150, 230, 165, 5, "#0e7490", "14 10") +
                    _t(320, 135, "Group", 28, "#0e7490", True), alt="Group"),
        "dene": svg(G + _tabure(X, 300, K, (), "#dcfce7", "#16a34a") +
                    '<path d="M 470 180 l 18 20 l 34 -44" fill="none" stroke="#16a34a" stroke-width="8"/>' +
                    _t(530, 240, "dört bacak yerde", 20, "#16a34a", True), alt="Yeniden dene"),
    }


def _ses18():
    return {"tasarim-18": {
        "course": "tasarim", "no": 18,
        "title": "Hataları Görmek: Hata Benim Dostumdur",
        "aim": "Hatanın saklanacak bir şey değil, öğreten bir bilgi olduğunu ve erken bulunan hatanın kolay "
               "düzeltildiğini fark etmek; Tinkercad'de hatalı bir modelin hatalarını bulup adlandırmak, "
               "düzeltmek ve yeniden denemek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "backup": "Tinkercad açılmazsa tahtaya üç hatalı tabure çizimi yapılır; öğrenciler hataları A4'te "
                  "ne-nerede-neden tablosuna yazar ve düzeltilmiş hâlini çizer.",
        "notebook": {
            "kazanim": "Hatanın öğrenmeye yarayan bir bilgi olduğunu açıklar. Bir modeldeki hataları bulur, "
                       "nedenini söyler, düzeltip yeniden dener.",
            "etkinlik": "Hatalardan öğrenme ve hatayı erken bulmanın önemi konuşuldu. Tinkercad'de hatalı bir "
                        "tabure kurulup üç hata bulundu ve düzeltildi.",
        },
        "yol": ("4. yılda öğrenci projesinde çok kez yanılacak; iyi tasarımcı hatayı saklamaz, ondan "
                "yararlanır. Bugün hatayı bulup adlandırmayı, düzeltip yeniden denemeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Taburen sallanıyorsa ne yaparsın?",
             "lead": "Kendi yaptığın tabureye oturdun, sallanıyor. Sinirlenip bırakabilirsin ya da neden "
                     "sallandığını bulabilirsin.",
             "question": "Bir hata bize ne söyler?",
             "link": "Geçen hafta arkadaşlarımızdan geri bildirim aldık; bu hafta hataları kendimiz bulup "
                     "düzelteceğiz.",
             "svg": SVG["sallanan_tabure"]},
            {"kind": "kavram", "no": 1, "name": "Hata Bir Bilgidir",
             "definition": "Hata, neyin işe yaramadığını gösteren bir bilgidir. Tasarımcı hatasını saklamaz, "
                           "ondan öğrenir.",
             "examples": ["Kulesi yıkılan çocuk bir dahaki sefere tabanı geniş yapar.",
                          "Bisiklete binmeyi düşe kalka öğreniriz."],
             "ask": "Bir hatadan bir şey öğrendiğin oldu mu?", "svg": SVG["hata_bilgi"]},
            {"kind": "kavram", "no": 2, "name": "Erken Hata Ucuzdur",
             "definition": "Hatayı ne kadar erken bulursan düzeltmek o kadar kolay ve ucuz olur.",
             "examples": ["Kâğıttaki çizimi silmek kolaydır; kesilmiş tahtayı eski hâline getiremezsin.",
                          "Tinkercad'de bir hatayı Ctrl + Z ile bir saniyede geri alırsın."],
             "ask": "Bir hatayı neden üretimden önce bulmak isteriz?", "svg": SVG["erken_ucuz"]},
            {"kind": "kavram", "no": 3, "name": "Hatayı Bul: Ne, Nerede, Neden?",
             "definition": "Hatayı düzeltmeden önce adlandır: ne yanlış, nerede, neden sorun çıkarıyor?",
             "examples": ["Ne: bacak kısa. Nerede: sağ ön. Neden: tabure sallanır.",
                          "Ne: delik duvarda. Nerede: saksının dibi. Neden: duvar kesilir."],
             "ask": "“Bir şey yanlış” demek neden yetmez?", "svg": SVG["ne_nerede_neden"]},
            {"kind": "kavram", "no": 4, "name": "Düzelt ve Yeniden Dene",
             "definition": "Hatayı düzelttikten sonra ürünü yeniden dene. Düzeltme işe yaradı mı, yeni bir "
                           "sorun çıktı mı bak.",
             "examples": ["Bacağı uzatınca tabureye yeniden oturup sallanıyor mu bakarsın.",
                          "Bir yazım hatasını düzeltince cümleyi baştan okursun."],
             "ask": "Düzelttikten sonra neden yeniden deneriz?", "svg": SVG["duzelt_dene"]},
            {"kind": "video", "title": "Can'ın Taburesi",
             "note": "İzlerken bakın: Can tabure sallanınca önce ne dedi, sonra ne yaptı?",
             "ask": "Can hatayı nasıl buldu ve düzeltti?"},
            {"kind": "gorev", "no": 1, "title": "Hatalı Tarifle Tabure Kur",
             "steps": ["Oturak: Box 60 × 60 × 6, 40 yukarı kaldır.",
                       "Birinci bacak: Box 6 × 6 × 40, sol ön köşenin altına.",
                       "İkinci bacak: Box 6 × 6 × 30, sağ ön köşeye.",
                       "Üçüncü bacak: 6 × 6 × 40, 10 yukarı kaldır, sol arka köşeye.",
                       "Dördüncü bacak: 6 × 6 × 40, sağ arka köşenin biraz dışına. Group yapma."],
             "svg": SVG["hatali_tabure"],
             "note": "Bu tarifte bilerek üç hata var. Bulmak senin işin."},
            {"kind": "gorev", "no": 2, "title": "Hata Avı ve Düzeltme",
             "steps": ["Önden ve yandan bak; üç hatayı bul.",
                       "Her hatayı yaz: ne, nerede, neden?",
                       "Kısa bacağın yüksekliğini 40 yap.",
                       "Havadaki bacağı seç, D tuşuna bas: zemine iner.",
                       "Dışarıdaki bacağı Align ile köşeye hizala, Group yap, yeniden bak."],
             "svg": SVG["duzgun_tabure"],
             "note": "D tuşu, seçili şekli çalışma düzlemine indirir."},
            {"kind": "kontrol",
             "items": ["Hatanın neden bir bilgi olduğunu söyleyebiliyorum.",
                       "Taburedeki üç hatayı buldum.",
                       "Hataları ne, nerede, neden diye yazdım.",
                       "Hataları düzeltip taburemi yeniden kontrol ettim."],
             "extra": "Erken bitirdiysen: sıra arkadaşının taburesine bilerek bir hata koy (onun haberi olsun). "
                      "O bulsun, sen de onunkini bul."},
            {"kind": "gunluk",
             "question": "Bugün yaptığın bir hatadan ne öğrendin?",
             "closing": "Son söz: hata benim dostumdur."},
        ],
        "kahoot": {"title": "Oturum 18 - Hata Benim Dostumdur", "count": 20, "url": "https://create.kahoot.it/creator/66421606-41c4-479c-ae94-0171fa7cf7f9"},
        "video": "assets/tasarim-18-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr18(svg, box, grid, HANDLE, _ust):
    s = _s18(svg, box, grid, HANDLE, _ust)
    return {"tasarim-18": {
        "title": "Tinkercad'de Hatalı Tabure: Hata Avı",
        "intro": "Önce bir tabureyi tarife aynen uyarak kuracaksın. Tarifte bilerek üç hata var. Sonra "
                 "hataları bulup yazacak, düzeltecek ve tabureyi yeniden kontrol edeceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Oturak: 60 × 60 × 6",
             "d": "Box getir: 60, 60, yükseklik 6. Siyah koniyle 40 yukarı kaldır. Bu taburenin oturağı.",
             "stuck": "Yükseklik sayısı çıkmazsa koniyi tutarken çıkan sayıya bir kez tıkla, 40 yaz.",
             "svg": s["oturak"]},
            {"t": "Birinci bacak: 6 × 6 × 40",
             "d": "Box getir: 6, 6, yükseklik 40. Üstten bakarak oturağın sol ön köşesinin altına koy. "
                  "Bu bacak doğru.",
             "stuck": "Bacak oturağın üstünde görünüyorsa yerde olduğuna bak; oturak 40'ta, bacak 0'dan başlar.",
             "svg": s["iki"]},
            {"t": "İkinci bacak (tarife uy)",
             "d": "Birinci bacağı Ctrl + D ile kopyala, yüksekliğini 30 yap. Sağ ön köşenin altına koy.",
             "stuck": "Bu bacak bilerek kısa. Şimdi düzeltme; hata avında bulacaksın.",
             "svg": s["kisa"]},
            {"t": "Üçüncü ve dördüncü bacak (tarife uy)",
             "d": "Üçüncü bacak: 6, 6, yükseklik 40; siyah koniyle 10 yukarı kaldır, sol arka köşenin altına koy. "
                  "Dördüncü bacak: 6, 6, yükseklik 40; sağ arka köşenin biraz dışına, yere koy.",
             "stuck": "Bu iki bacakta da bilerek birer hata var. Group yapma.",
             "svg": s["hava"]},
            {"t": "Önden ve yandan bak",
             "d": "Sağ üstteki küpün FRONT (ön) yüzüne, sonra RIGHT (sağ) yüzüne tıkla. Hangi bacaklar yere "
                  "değmiyor, hangisi oturağa ulaşmıyor, hangisi dışarıda?",
             "stuck": "Bulamazsan her bacağı tek tek seç, yüksekliğine ve yerden yüksekliğine bak.",
             "svg": s["bak"]},
            {"t": "Hataları yaz",
             "d": "A4'e üç sütunlu bir tablo çiz: Ne? Nerede? Neden? Bulduğun üç hatayı yaz.",
             "stuck": "Neden sütununa hatanın taburede ne sorun çıkaracağını yaz: sallanır, devrilir gibi.",
             "svg": s["yaz"]},
            {"t": "1. düzeltme: kısa bacak",
             "d": "Kısa bacağı seç, yüksekliğini 40 yap. Artık oturağa değiyor.",
             "stuck": "Bacak yukarı doğru uzamadıysa üstteki beyaz kareye tıklayıp 40 yaz.",
             "svg": s["d1"]},
            {"t": "2. düzeltme: havadaki bacak",
             "d": "Havada duran bacağı seç ve klavyede D tuşuna bas. Bacak zemine iner.",
             "stuck": "İnmediyse önce bacağa bir kez tıklayıp seçtiğinden emin ol.",
             "svg": s["d2"]},
            {"t": "3. düzeltme: dışarıdaki bacak",
             "d": "Oturağı ve dışarıdaki bacağı birlikte seç, Align'a (L) bas. Bacağın olması gereken köşenin "
                  "iki kenarındaki noktalara tıkla: bacak köşeye hizalanır.",
             "stuck": "Yanlış noktaya tıklarsan Ctrl + Z ile geri al, öbür kenardaki noktayı dene.",
             "svg": s["d3"]},
            {"t": "Group",
             "d": "Oturağı ve dört bacağı seç, Group'a bas. Taburen tek parça.",
             "stuck": "Bir parça seçime girmediyse Shift'e basılı tutup ona da tıkla.",
             "svg": s["grup"]},
            {"t": "Yeniden dene",
             "d": "Önden ve yandan yeniden bak. Dört bacak yerde mi, hepsi oturağa değiyor mu, hiçbiri dışarıda "
                  "değil mi? Tablona “düzeldi” diye işaret koy.",
             "stuck": "Yeni bir sorun gördüysen onu da tabloya yaz ve düzelt.",
             "svg": s["dene"]},
        ],
        "video": "assets/tasarim-18-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 19
def _tabela(x, y, k=1.6, yazi=30, delik=False, etiket=None, renk="#e0f2fe", cizgi="#0e7490", yazi_renk="#111", lw=4):
    """Üstten tabela: plaka 80 × 40; yazi = ODAM yazısının genişliği (birim). k: px/birim."""
    w, h = 80 * k, 40 * k
    s = (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{3 * k:.1f}" fill="{renk}" '
         f'stroke="{cizgi}" stroke-width="{lw}"/>')
    boy = yazi * k / 3.44
    s += _t(round(x + w / 2, 1), round(y + h / 2 + boy * 0.36, 1), "ODAM", round(boy, 1), yazi_renk, True)
    if delik:
        s += f'<circle cx="{x + w / 2:.1f}" cy="{y + 6 * k:.1f}" r="{3 * k:.1f}" fill="#fff" stroke="#111" stroke-width="3"/>'
    if etiket:
        s += _t(round(x + w / 2, 1), round(y + h + 26, 1), etiket, 20, "#b45309", True)
    return s


SVG["uc_surum"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir tabelanın üç sürümü: v1, v2, v3">'
    + _tabela(30, 80, 1.4, 24, False, "v1")
    + _ok(148, 108, 172, 108, "#7d746a", 4)
    + _tabela(180, 80, 1.4, 64, False, "v2")
    + _ok(298, 108, 322, 108, "#7d746a", 4)
    + _tabela(330, 80, 1.4, 64, True, "v3")
    + _t(235, 45, "her sürüm biraz daha iyi", 20, "#16a34a", True)
    + '</svg>')

SVG["iterasyon_dongu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yap, dene, geliştir döngüsü">'
    + '<circle cx="235" cy="120" r="72" fill="none" stroke="#16a34a" stroke-width="6" stroke-dasharray="18 12"/>'
    + '<path d="M 291 78 l 14 -4 l -2 15 z" fill="#16a34a"/><path d="M 238 192 l -12 8 l 14 6 z" fill="#16a34a"/>'
    + '<path d="M 170 88 l 2 -15 l 12 9 z" fill="#16a34a"/>'
    + _t(235, 32, "yap", 24, "#111", True) + _t(362, 160, "dene", 24, "#dc2626", True)
    + _t(100, 160, "geliştir", 24, "#16a34a", True)
    + _t(235, 128, "tekrar", 18, "#7d746a", True)
    + '</svg>')

SVG["surumler"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç sürüm yan yana saklanıyor, hiçbiri silinmiyor">'
    + "".join(f'<rect x="{30 + i * 145}" y="50" width="120" height="110" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>'
              + _t(90 + i * 145, 98, f"v{i + 1}", 30, "#111", True)
              + _t(90 + i * 145, 135, ("ilk hâl", "1. değişiklik", "2. değişiklik")[i], 14, "#7d746a", True)
              for i in range(3))
    + _t(235, 200, "eskisini silme, sakla", 20, "#16a34a", True)
    + '</svg>')

SVG["bir_degisiklik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir seferde tek değişiklik yapılınca neyin işe yaradığı bilinir">'
    + _tabela(20, 40, 1.3, 24)
    + _ok(130, 60, 175, 60, "#16a34a", 5) + _tabela(180, 40, 1.3, 56)
    + _t(395, 64, "yazı büyüdü", 18, "#16a34a", True)
    + _tabela(20, 140, 1.3, 24)
    + _ok(130, 160, 175, 160, "#dc2626", 5)
    + _tabela(180, 140, 1.3, 40, True, None, "#fde68a", "#b45309")
    + _t(375, 158, "3 şey değişti:", 18, "#dc2626", True) + _t(375, 182, "hangisi işe yaradı?", 15, "#dc2626", True)
    + '</svg>')

SVG["surum_notu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sürüm notu tablosu: sürüm, ne değişti, neden, sonuç">'
    + '<rect x="15" y="20" width="440" height="190" fill="#fff" stroke="#111" stroke-width="5"/>'
    + '<line x1="15" y1="62" x2="455" y2="62" stroke="#111" stroke-width="4"/>'
    + "".join(f'<line x1="{x}" y1="20" x2="{x}" y2="210" stroke="#111" stroke-width="3"/>' for x in (85, 215, 340))
    + _t(50, 48, "Sürüm", 16, "#111", True) + _t(150, 48, "Ne değişti?", 16, "#111", True)
    + _t(277, 48, "Neden?", 16, "#dc2626", True) + _t(397, 48, "Sonuç", 16, "#16a34a", True)
    + _t(50, 100, "v2", 18, "#111", True) + _t(150, 100, "yazı büyüdü", 15)
    + _t(277, 100, "uzaktan", 15) + _t(277, 120, "okunmuyordu", 15) + _t(397, 100, "okunuyor", 15)
    + _t(50, 160, "v3", 18, "#111", True) + _t(150, 160, "delik eklendi", 15)
    + _t(277, 160, "asılamıyordu", 15) + _t(397, 160, "asılabilir", 15)
    + '</svg>')

SVG["v1_tabela"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Uzaktan bakınca küçük yazılı tabela okunmuyor">'
    + _tabela(40, 70, 2.0, 24, False, "v1")
    + '<circle cx="340" cy="100" r="20" fill="none" stroke="#111" stroke-width="5"/>'
    + '<line x1="320" y1="100" x2="230" y2="100" stroke="#7d746a" stroke-width="3" stroke-dasharray="8 6"/>'
    + _t(340, 160, "uzaktan:", 18, "#111", True) + _t(340, 186, "okunmuyor", 20, "#dc2626", True)
    + '</svg>')

SVG["uc_tabela"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tinkercad\'de yan yana üç tabela sürümü">'
    + _tabela(15, 70, 1.75, 24, False, "v1") + _tabela(165, 70, 1.75, 64, False, "v2")
    + _tabela(315, 70, 1.75, 64, True, "v3", "#dcfce7", "#16a34a")
    + _t(235, 40, "kopyala, bir şeyi değiştir, dene", 18, "#16a34a", True)
    + '</svg>')


def _s19(svg, box, grid, HANDLE, _ust):
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    K = 1.6

    def uc(n, vurgu=None, delik3=False):
        t = ""
        for i in range(n):
            t += _tabela(80 + i * 160, 120, K, 24 if i == 0 else 64, delik3 and i == 2, None)
        return t
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "plaka": _ust(_tabela(80, 120, 3.0, 0) + _t(200, 100, "Box 80 × 40 × 4", 24, "#111", True), "üstten bakış"),
        "yazi": _ust(_tabela(80, 120, 3.0, 24) + _t(470, 150, "Text: ODAM", 24, "#0e7490", True) +
                     _t(470, 180, "24 × 6, yükseklik 2", 18, "#7d746a") + _t(470, 210, "4 yukarı", 18, "#7d746a"),
                     "üstten bakış"),
        "bak1": _ust(_tabela(260, 140, 1.0, 24) + _t(320, 90, "TOP + uzaklaş", 24, "#111", True) +
                     _t(320, 230, "okunuyor mu?", 24, "#dc2626", True), "fare tekerini geri çevir"),
        "not1": svg('<rect x="40" y="20" width="560" height="300" fill="none" stroke="#111" stroke-width="6"/>'
                    '<line x1="40" y1="75" x2="600" y2="75" stroke="#111" stroke-width="4"/>' +
                    "".join(f'<line x1="{x}" y1="20" x2="{x}" y2="320" stroke="#111" stroke-width="3"/>' for x in (130, 290, 450)) +
                    _t(85, 58, "Sürüm", 20, "#111", True) + _t(210, 58, "Ne değişti?", 20, "#111", True) +
                    _t(370, 58, "Neden?", 20, "#dc2626", True) + _t(525, 58, "Sonuç", 20, "#16a34a", True) +
                    _t(85, 125, "v1", 24, "#111", True) + _t(210, 125, "ilk hâl", 19) + _t(370, 125, "—", 19) +
                    _t(525, 125, "okunmuyor", 19, "#dc2626") +
                    "".join(f'<line x1="60" y1="{y}" x2="580" y2="{y}" stroke="#cfc6b8" stroke-width="3"/>' for y in (175, 235, 295)),
                    alt="Sürüm tablosu"),
        "kopya": _ust(_tabela(80, 120, K, 24) + _tabela(240, 120, K, 24, False, None, "#fff", "#0e7490") +
                      '<rect x="234" y="114" width="140" height="76" fill="none" stroke="#0e7490" stroke-width="3" stroke-dasharray="8 6"/>' +
                      _ok(212, 92, 262, 92, "#16a34a", 5) + _t(240, 70, "Ctrl + A, Ctrl + D", 20, "#16a34a", True) +
                      _t(310, 220, "Shift + → (10 kez)", 20, "#111", True), "kopyayı 100 sağa taşı"),
        "v2": _ust(uc(2) + _t(400, 220, "yazı 64 × 16", 20, "#16a34a", True) +
                   _t(400, 248, "Align ile ortala", 18, "#7d746a"), "v2: tek değişiklik"),
        "bak2": _ust(_tabela(170, 140, 1.0, 24) + _tabela(370, 140, 1.0, 64) +
                     _t(210, 220, "okunmuyor", 20, "#dc2626", True) + _t(410, 220, "okunuyor", 20, "#16a34a", True),
                     "uzaktan iki sürüm"),
        "kopya2": _ust(uc(3) + '<rect x="394" y="114" width="140" height="76" fill="none" stroke="#0e7490" stroke-width="3" stroke-dasharray="8 6"/>' +
                       _t(464, 220, "v2'yi kopyala", 20, "#16a34a", True), "v3 için kopya"),
        "delik": _ust(_tabela(140, 100, 4.0, 64, True) +
                      _t(300, 300, "Cylinder → Hole, 6 × 6 × 10", 20, "#111", True), "üstte ortada delik, sonra Group"),
        "etiket": _ust(uc(3, delik3=True) + "".join(_t(144 + i * 160, 205, f"v{i + 1}", 24, "#b45309", True) for i in range(3)),
                       "Text ile v1, v2, v3"),
        "not": svg('<rect x="40" y="20" width="560" height="300" fill="none" stroke="#111" stroke-width="6"/>'
                   '<line x1="40" y1="75" x2="600" y2="75" stroke="#111" stroke-width="4"/>' +
                   "".join(f'<line x1="{x}" y1="20" x2="{x}" y2="320" stroke="#111" stroke-width="3"/>' for x in (130, 290, 450)) +
                   _t(85, 58, "Sürüm", 20, "#111", True) + _t(210, 58, "Ne değişti?", 20, "#111", True) +
                   _t(370, 58, "Neden?", 20, "#dc2626", True) + _t(525, 58, "Sonuç", 20, "#16a34a", True) +
                   _t(85, 125, "v1", 24, "#111", True) + _t(210, 125, "ilk hâl", 19) + _t(525, 125, "okunmuyor", 19) +
                   _t(85, 195, "v2", 24, "#111", True) + _t(210, 195, "yazı büyüdü", 19) + _t(370, 195, "okunmuyordu", 19) +
                   _t(525, 195, "okunuyor", 19) +
                   _t(85, 265, "v3", 24, "#111", True) + _t(210, 265, "delik", 19) + _t(370, 265, "asılamıyordu", 19) +
                   _t(525, 265, "asılabilir", 19),
                   alt="Doldurulmuş sürüm tablosu"),
    }


def _ses19():
    return {"tasarim-19": {
        "course": "tasarim", "no": 19,
        "title": "Ürünü Geliştirmek (İterasyon)",
        "aim": "Bir tasarımın tek seferde değil, dene-geliştir döngüsüyle adım adım iyileştiğini fark etmek; "
               "Tinkercad'de bir ürünün sürümlerini yan yana saklayarak her sürümde tek bir değişiklik yapmak "
               "ve bunu sürüm notuyla kaydetmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Padlet panosu yerine sürüm notları A4 kâğıda tablo olarak yazılır; "
                    "sürümler Tinkercad'de yan yana kopyalanarak saklanır.",
        "backup": "Tinkercad açılmazsa kapı tabelası A4'e üç kez çizilir: v1 küçük yazılı, v2 büyük yazılı, "
                  "v3 asma delikli. Sürüm tablosu aynen doldurulur.",
        "notebook": {
            "kazanim": "Bir ürünü dene-geliştir döngüsüyle adım adım iyileştirir. Sürümlerini saklar, her "
                       "sürümde yaptığı değişikliği ve nedenini yazar.",
            "etkinlik": "İterasyon, sürüm ve tek değişiklik kuralı konuşuldu. Tinkercad'de kapı tabelasının üç "
                        "sürümü yapıldı, her biri denenip sürüm notu yazıldı.",
        },
        "yol": ("4. yılda öğrencinin büyük projesi tek seferde bitmeyecek; v1, v2, v3 diye gelişecek. Bugün "
                "sürümleri saklamayı ve her değişikliğin nedenini yazmayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Bir tasarım bir kerede mi biter?",
             "lead": "Telefonundaki oyun ya da uygulama sık sık güncellenir. Her güncelleme bir öncekinden biraz "
                     "daha iyidir. Tasarımcılar da ürünlerini böyle adım adım geliştirir.",
             "question": "Bir ürün neden birçok kez yeniden yapılır?",
             "link": "Geçen haftalarda test ettik, geri bildirim aldık, hataları bulduk. Bugün bunları sırayla "
                     "kullanıp ürünü geliştireceğiz.",
             "svg": SVG["uc_surum"]},
            {"kind": "kavram", "no": 1, "name": "İterasyon",
             "definition": "İterasyon, bir tasarımı yapıp deneyerek ve her seferinde biraz geliştirerek tekrar "
                           "tekrar yenilemektir: yap, dene, geliştir, yine dene.",
             "examples": ["Bir resmi önce kurşun kalemle çizer, sonra düzeltir, sonra boyarız.",
                          "Bir oyunun yeni sürümünde önceki sürümdeki sorunlar giderilir."],
             "ask": "Bir şeyi birkaç denemede geliştirdiğin oldu mu?", "svg": SVG["iterasyon_dongu"]},
            {"kind": "kavram", "no": 2, "name": "Sürümleri Sakla",
             "definition": "Her deneme bir sürümdür: v1, v2, v3. Eski sürümü silmeyiz; yenisiyle karşılaştırır, "
                           "gerekirse ona geri döneriz.",
             "examples": ["Yazdığın hikâyenin ilk taslağını saklarsan neyi geliştirdiğini görürsün.",
                          "Tinkercad'de tasarımı kopyalayıp yanında değiştirirsen ikisi de kalır."],
             "ask": "Eski sürümü neden silmeyiz?", "svg": SVG["surumler"]},
            {"kind": "kavram", "no": 3, "name": "Bir Seferde Bir Değişiklik",
             "definition": "Her sürümde yalnız bir şeyi değiştir. Aynı anda çok şeyi değiştirirsen hangisinin işe "
                           "yaradığını bilemezsin.",
             "examples": ["Kek tarifinde yalnız şekeri artırırsan tadın neden değiştiğini bilirsin.",
                          "Tabelada yalnız yazıyı büyütürsen okunmanın yazı boyundan geldiğini anlarsın."],
             "ask": "Rengi, boyu ve yazıyı aynı anda değiştirirsen ne olur?", "svg": SVG["bir_degisiklik"]},
            {"kind": "kavram", "no": 4, "name": "Sürüm Notu",
             "definition": "Her sürümün altına kısa bir not yazarız: ne değişti, neden, sonuç ne oldu?",
             "examples": ["v2: yazı büyüdü, çünkü uzaktan okunmuyordu; şimdi okunuyor.",
                          "v3: delik eklendi, çünkü asılamıyordu; şimdi asılabilir."],
             "ask": "Not yazmazsak bir hafta sonra ne olur?", "svg": SVG["surum_notu"]},
            {"kind": "video", "title": "Deniz'in Kapı Tabelası",
             "note": "İzlerken bakın: Deniz tabelasını kaç kez değiştirdi, her seferinde neyi?",
             "ask": "Deniz eski sürümleri neden sakladı?"},
            {"kind": "gorev", "no": 1, "title": "v1: Kapı Tabelası",
             "steps": ["Plaka: Box 80 × 40 × 4.",
                       "Text şekli: ODAM yaz; boyut 24 × 6, yükseklik 2.",
                       "Yazıyı 4 yukarı kaldır, Align ile plakanın ortasına getir.",
                       "TOP görünümüne geç, fare tekeriyle uzaklaş: okunuyor mu?",
                       "A4'teki sürüm tablosuna v1 satırını yaz."],
             "svg": SVG["v1_tabela"],
             "note": "Text şeklinde Türkçe harfler görünmeyebilir; ODAM yazısında Türkçe harf yok."},
            {"kind": "gorev", "no": 2, "title": "v2 ve v3: Kopyala ve Geliştir",
             "steps": ["Ctrl + A ile hepsini seç, Ctrl + D ile kopyala, Shift + → ile 100 sağa taşı.",
                       "v2'de yalnız yazıyı 64 × 16 yap, ortala, yeniden uzaktan bak.",
                       "v2'yi kopyalayıp sağa taşı; v3'te üst ortaya 6 × 6 delik aç, Group yap.",
                       "Her tabelanın altına Text ile v1, v2, v3 yaz.",
                       "Sürüm tablosuna v2 ve v3 satırlarını yaz."],
             "svg": SVG["uc_tabela"],
             "note": "Her sürümde tek değişiklik: v2'de yazı, v3'te delik."},
            {"kind": "kontrol",
             "items": ["İterasyonun ne demek olduğunu söyleyebiliyorum.",
                       "Üç sürümü yan yana sakladım.",
                       "Her sürümde yalnız bir şeyi değiştirdim.",
                       "Sürüm tablosuna ne değiştiğini ve nedenini yazdım."],
             "extra": "Erken bitirdiysen: v4 yap. Tek bir şeyi değiştir (örneğin plakanın rengi ya da köşeleri) "
                      "ve tablona yaz."},
            {"kind": "gunluk",
             "question": "Bugün tasarımını hangi sürümde en çok geliştirdin? Neden?",
             "closing": "Son söz: her sürüm bir adımdır."},
        ],
        "kahoot": {"title": "Oturum 19 - Ürünü Geliştirmek (İterasyon)", "count": 20, "url": "https://create.kahoot.it/creator/28c874ba-b942-4477-bbe6-968f8242cff8"},
        "video": "assets/tasarim-19-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr19(svg, box, grid, HANDLE, _ust):
    s = _s19(svg, box, grid, HANDLE, _ust)
    return {"tasarim-19": {
        "title": "Tinkercad'de Kapı Tabelası: v1, v2, v3",
        "intro": "Odanın kapısına bir tabela yapacaksın. Önce ilk sürümü yapıp deneyeceksin. Sonra kopyalayıp "
                 "her seferinde tek bir şeyi değiştireceksin ve sürüm tablona yazacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Plaka: 80 × 40 × 4",
             "d": "Box getir: 80, 40, yükseklik 4. Açık bir renk seç. Bu tabelanın plakası.",
             "stuck": "Sayıyı yazamıyorsan beyaz kare tutamaca bir kez tıkla, çıkan kutuya yaz.",
             "svg": s["plaka"]},
            {"t": "Yazı: ODAM",
             "d": "Sağdaki listeden Text şeklini getir, yazısını ODAM yap. Boyutunu 24 × 6, yüksekliğini 2 yap. "
                  "Siyah koniyle 4 yukarı kaldır. Yazıyla plakayı birlikte seçip Align ile ortala. Koyu bir renk ver.",
             "stuck": "Yazı kutusu sağdaki ayar penceresinde, Text satırındadır.",
             "svg": s["yazi"]},
            {"t": "v1'i dene",
             "d": "Sağ üstteki küpün TOP (üst) yüzüne tıkla. Fare tekerini geri çevirip uzaklaş; tabelanı kapıdan "
                  "bakıyormuş gibi küçük gör. Yazı okunuyor mu?",
             "stuck": "Çok uzaklaştıysan teker ile yaklaş ya da küpün altındaki ev simgesine bas.",
             "svg": s["bak1"]},
            {"t": "Sürüm tablosu",
             "d": "A4'e dört sütunlu bir tablo çiz: Sürüm, Ne değişti?, Neden?, Sonuç. İlk satıra v1'i yaz.",
             "stuck": "Sonuç sütununa denemede ne gördüğünü yaz: okunuyor ya da okunmuyor.",
             "svg": s["not1"]},
            {"t": "Kopyala",
             "d": "Ctrl + A ile plakayı ve yazıyı seç, Ctrl + D ile kopyala. Shift'e basılı tutup sağ ok tuşuna "
                  "10 kez bas: kopya 100 sağa gider. Soldaki v1 olduğu gibi kalır.",
             "stuck": "Kopya yerinden oynamadıysa önce zemine değil, kopyaya tıklayıp seçili olduğuna bak.",
             "svg": s["kopya"]},
            {"t": "v2: yalnız yazı",
             "d": "Sağdaki kopyada yalnız yazıyı değiştir: boyutunu 64 × 16 yap, sonra plakayla birlikte seçip "
                  "Align ile yeniden ortala. Başka hiçbir şeye dokunma.",
             "stuck": "Yazı ezilmiş görünüyorsa iki sayıyı da yazdığından emin ol: 64 ve 16.",
             "svg": s["v2"]},
            {"t": "v2'yi dene",
             "d": "TOP görünümünde yine uzaklaş ve iki tabelayı karşılaştır. Tabloya v2 satırını yaz: ne değişti, "
                  "neden, sonuç.",
             "stuck": "Neden sütununa v1'in denemesinde gördüğün sorunu yaz.",
             "svg": s["bak2"]},
            {"t": "v3 için kopyala",
             "d": "v2'nin plakasını ve yazısını seç, Ctrl + D ile kopyala, Shift + sağ ok ile 100 sağa taşı.",
             "stuck": "Üç tabela ekrana sığmazsa uzaklaş.",
             "svg": s["kopya2"]},
            {"t": "v3: asma deliği",
             "d": "Tabela kapıya nasıl asılacak? Cylinder getir, Hole yap: 6 × 6, yükseklik 10. Plakanın üst "
                  "kenarına yakın, tam ortaya koy. Plakayı ve deliği seçip Group yap.",
             "stuck": "Delik yazının üstüne biniyorsa deliği biraz yukarı, plakanın kenarına doğru kaydır.",
             "svg": s["delik"]},
            {"t": "Sürüm etiketleri",
             "d": "Text ile küçük v1, v2, v3 yazıları yap ve her tabelanın altına koy.",
             "stuck": "Etiket yazısı büyük gelirse boyutunu 12 × 6 yap.",
             "svg": s["etiket"]},
            {"t": "Tabloyu bitir",
             "d": "Tabloya v3 satırını yaz. Üç sürüme birlikte bak: en büyük gelişme hangisinde oldu?",
             "stuck": "Her satırda tek değişiklik olmalı; birden fazla yazdıysan hangisinin işe yaradığını düşün.",
             "svg": s["not"]},
        ],
        "video": "assets/tasarim-19-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 20
_KANCA_RENK = ("#dc2626", "#2563eb", "#16a34a")


def _askilik_on(x, yb, k=3.0, tirnak=False, yuva=False, renk=False, lw=4, fill="#fef3c7", col="#111"):
    """Önden anahtarlık: duvar plakası 100 × 60; kancalar 6 × 6, 25 yukarıda, x = 17, 47, 77."""
    def r(xx, zz, w, h, f, c=col, extra=""):
        return (f'<rect x="{x + xx * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"{extra}/>')
    s = r(0, 0, 100, 60, fill)
    for i, cx in enumerate((17, 47, 77)):
        f = _KANCA_RENK[i] if renk else "#fde68a"
        s += r(cx, 25, 6, 10 if tirnak else 6, f)
    if yuva:
        s += r(45, 46, 10, 6, "#fff", "#7d746a", ' stroke-dasharray="5 4"')
    return s


def _askilik_yan(x, yb, k=4.0, tirnak=False, lw=4, fill="#fef3c7", col="#111"):
    """Yandan (RIGHT) anahtarlık: plaka 6 kalın, 60 yüksek; kanca 20 öne çıkar, 25 yukarıda; tırnak 6 × 10."""
    def r(yy, zz, w, h, f):
        return (f'<rect x="{x + yy * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{col}" stroke-width="{lw}"/>')
    s = r(0, 0, 6, 60, fill) + r(6, 25, 20, 6, "#fde68a")
    if tirnak:
        s += r(20, 31, 6, 4, "#fde68a")
    return s


def _anahtar(cx, cy, s=1.0, col="#7d746a", aci=0):
    return (f'<g transform="rotate({aci} {cx} {cy})">'
            f'<circle cx="{cx}" cy="{cy + 12 * s:.1f}" r="{12 * s:.1f}" fill="none" stroke="{col}" stroke-width="{4 * s:.1f}"/>'
            f'<rect x="{cx - 4 * s:.1f}" y="{cy + 24 * s:.1f}" width="{8 * s:.1f}" height="{36 * s:.1f}" fill="{col}"/>'
            f'<rect x="{cx + 4 * s:.1f}" y="{cy + 46 * s:.1f}" width="{8 * s:.1f}" height="{5 * s:.1f}" fill="{col}"/>'
            f'<rect x="{cx + 4 * s:.1f}" y="{cy + 54 * s:.1f}" width="{6 * s:.1f}" height="{5 * s:.1f}" fill="{col}"/></g>')


SVG["v1_v20"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Anahtarlığın ilk sürümü ve geliştirilmiş ikinci nesli">'
    + _askilik_on(25, 170, 1.6) + _t(105, 200, "v1", 22, "#b45309", True)
    + _ok(200, 120, 255, 120, "#7d746a", 5)
    + _askilik_on(285, 170, 1.6, True, True, True) + _t(365, 200, "v2.0", 22, "#16a34a", True)
    + _t(235, 40, "öğrendiklerimizle yeni sürüm", 20, "#111", True)
    + '</svg>')

SVG["ikinci_nesil"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="İlk sürümde anahtar kayıyor, ikinci nesilde tırnak tutuyor">'
    + '<line x1="20" y1="215" x2="450" y2="215" stroke="#8a8378" stroke-width="3"/>'
    + _askilik_yan(60, 215, 2.6) + _anahtar(140, 128, 0.8, "#dc2626", 35)
    + _t(110, 40, "v1: kayıyor", 20, "#dc2626", True)
    + _askilik_yan(290, 215, 2.6, True) + _anahtar(330, 132, 0.8, "#16a34a")
    + _t(345, 40, "v2.0: tutuyor", 20, "#16a34a", True)
    + '</svg>')

SVG["sorun_cozum"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Her sorun için bir çözüm: kayma, asma, karışma">'
    + _t(110, 34, "SORUN", 20, "#dc2626", True) + _t(350, 34, "ÇÖZÜM", 20, "#16a34a", True)
    + "".join(f'<rect x="15" y="{50 + i * 58}" width="190" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/>'
              + _t(110, 78 + i * 58, a, 16, "#111", True)
              + _ok(212, 72 + i * 58, 250, 72 + i * 58, "#7d746a", 4)
              + f'<rect x="255" y="{50 + i * 58}" width="190" height="44" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/>'
              + _t(350, 78 + i * 58, b, 16, "#111", True)
              for i, (a, b) in enumerate((("anahtar kayıyor", "uca tırnak"), ("duvara asılamıyor", "askı yuvası"),
                                          ("anahtarlar karışıyor", "renkli kancalar"))))
    + '</svg>')

SVG["kontrol_listesi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Nihai inceleme için beş maddelik kontrol listesi">'
    + '<rect x="90" y="12" width="290" height="208" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>'
    + "".join(f'<rect x="110" y="{30 + i * 38}" width="22" height="22" fill="#fff" stroke="#111" stroke-width="3"/>'
              f'<path d="M 113 {41 + i * 38} l 7 7 l 12 -14" fill="none" stroke="#16a34a" stroke-width="4"/>'
              + _t(145, 48 + i * 38, m, 17, "#111", False, "start")
              for i, m in enumerate(("sorunu çözüyor", "havada parça yok", "parçalar değiyor", "sağlam ve güvenli",
                                     "Group yapıldı")))
    + '</svg>')

SVG["once_sonra"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Önce ve sonra kartı: iki çizim ve değişiklik listesi">'
    + '<rect x="15" y="12" width="440" height="208" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>'
    + '<line x1="235" y1="12" x2="235" y2="150" stroke="#111" stroke-width="3"/>'
    + '<line x1="15" y1="150" x2="455" y2="150" stroke="#111" stroke-width="3"/>'
    + _t(125, 40, "ÖNCE (v1)", 18, "#dc2626", True) + _t(345, 40, "SONRA (v2.0)", 18, "#16a34a", True)
    + _askilik_on(65, 138, 1.2) + _askilik_on(285, 138, 1.2, True, True, True)
    + _t(35, 178, "1. uca tırnak: anahtar kaymıyor", 15, "#111", False, "start")
    + _t(35, 204, "2. askı yuvası: duvara asılıyor", 15, "#111", False, "start")
    + '</svg>')

SVG["v1_askilik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Anahtarlığın ilk sürümü ve üç kullanıcı notu">'
    + _askilik_on(20, 200, 2.0)
    + "".join(f'<rect x="232" y="{25 + i * 62}" width="230" height="48" rx="10" fill="#fff" stroke="#111" stroke-width="3"/>'
              + _t(347, 55 + i * 62, n, 14, "#111", True)
              for i, n in enumerate(("“Anahtarım kayıp düştü.”", "“Duvara nasıl asacağım?”", "“Hangisi kimin, karıştı.”")))
    + '</svg>')

SVG["v20_askilik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tırnaklı, askı yuvalı, renkli kancalı ikinci nesil anahtarlık">'
    + _askilik_on(30, 200, 2.4, True, True, True)
    + '<path d="M 330 110 l 22 22 l 40 -46" fill="none" stroke="#16a34a" stroke-width="10"/>'
    + _t(370, 175, "v2.0", 26, "#16a34a", True)
    + '</svg>')


def _s20(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    ON = lambda **a: _askilik_on(90, 300, 2.6, **a)
    YAN = lambda **a: _askilik_yan(260, 300, 3.6, **a)
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "plaka": svg(G + '<rect x="90" y="144" width="260" height="156" fill="#fef3c7" stroke="#111" stroke-width="4"/>' +
                     _t(500, 120, "Box 100 × 6 × 60", 22, "#111", True) + _t(500, 150, "dik duvar", 20, "#7d746a"),
                     alt="Duvar plakası"),
        "kanca": svg(G + YAN() + _t(470, 150, "Box 6 × 20 × 6", 22, "#111", True) +
                     _t(470, 180, "25 yukarı, duvarın önüne", 18, "#7d746a") + _t(300, 40, "RIGHT: yandan", 20, "#7d746a"),
                     alt="Bir kanca, yandan"),
        "uc_kanca": svg(G + ON() + _t(500, 150, "Ctrl + D", 24, "#16a34a", True) + _t(500, 180, "3 kanca", 20, "#7d746a"),
                        alt="Üç kanca, önden"),
        "notlar": SVG["v1_askilik"],
        "kopya": _ust('<rect x="80" y="150" width="160" height="10" fill="#fef3c7" stroke="#111" stroke-width="4"/>' +
                      '<rect x="320" y="150" width="160" height="10" fill="#fff" stroke="#0e7490" stroke-width="4"/>' +
                      "".join(f'<rect x="{x0 + c * 1.6:.1f}" y="160" width="9.6" height="32" fill="#fde68a" stroke="#111" stroke-width="3"/>'
                              for x0 in (80, 320) for c in (17, 47, 77)) +
                      _ok(250, 120, 310, 120, "#16a34a", 5) + _t(280, 100, "Ctrl + A, Ctrl + D", 20, "#16a34a", True) +
                      _t(400, 250, "Shift + → (15 kez)", 20, "#111", True), "üstten bakış: kopya 150 sağda"),
        "tirnak": svg(G + YAN(tirnak=True) + _t(500, 150, "Box 6 × 6 × 10", 22, "#16a34a", True) +
                      _t(500, 180, "kancanın ucuna", 18, "#7d746a") + _t(500, 205, "25 yukarı", 18, "#7d746a") + _anahtar(310, 186, 0.8, "#16a34a"),
                      alt="Kancanın ucunda tırnak"),
        "yuva": svg(G + ON(tirnak=True, yuva=True) + _t(500, 110, "Box → Hole", 22, "#111", True) +
                    _t(500, 140, "10 × 10 × 6, 46 yukarı", 18, "#7d746a") + _t(500, 168, "plakayı deler", 18, "#7d746a"),
                    alt="Askı yuvası"),
        "renk": svg(G + ON(tirnak=True, yuva=True, renk=True) + _t(500, 150, "her kanca", 22, "#111", True) +
                    _t(500, 180, "bir renk", 22, "#111", True), alt="Renkli kancalar"),
        "grup": svg(G + ON(tirnak=True, yuva=True, renk=True) +
                    '<rect x="78" y="132" width="284" height="180" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                    _t(220, 120, "Group", 24, "#0e7490", True), alt="Group"),
        "inceleme": SVG["kontrol_listesi"],
        "kart": SVG["once_sonra"],
    }


def _ses20():
    return {"tasarim-20": {
        "course": "tasarim", "no": 20,
        "title": "İkinci Nesil Prototip (v2.0) ve Nihai İnceleme",
        "aim": "Testlerden ve geri bildirimlerden gelen notlarla bir ürünün ikinci neslini tasarlamak; ürünü "
               "bir kontrol listesiyle son kez incelemek ve önce-sonra karşılaştırmasıyla neyin neden "
               "değiştiğini anlatmak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Book Creator kitabı yerine önce-sonra kartı A4'e hazırlanır; ürün "
                    "Tinkercad'de geliştirilir.",
        "backup": "Tinkercad açılmazsa anahtarlığın v1'i A4'e önden ve yandan çizilir; kullanıcı notlarına göre "
                  "v2.0 yanına çizilir, kontrol listesi ve önce-sonra kartı aynen yapılır.",
        "notebook": {
            "kazanim": "Kullanıcı notlarına göre bir ürünün ikinci neslini tasarlar. Ürünü kontrol listesiyle "
                       "inceler, önce ve sonra hâlini karşılaştırıp değişiklikleri açıklar.",
            "etkinlik": "İkinci nesil ürün, nihai inceleme ve önce-sonra karşılaştırması konuşuldu. Tinkercad'de "
                        "anahtarlığın v1'i kuruldu, kullanıcı notlarına göre v2.0 yapıldı ve önce-sonra kartı hazırlandı.",
        },
        "yol": ("4. yılda öğrenci büyük projesini sunmadan önce son bir inceleme yapacak ve ilk hâliyle son hâlini "
                "yan yana gösterecek. Bugün bunun provasını yapıyor."),
        "slides": [
            {"kind": "acilis", "title": "İkinci nesil ne demek?",
             "lead": "Telefonların, bisikletlerin, oyun konsollarının yeni modelleri çıkar. Yeni model, eskisinde "
                     "yaşanan sorunlardan öğrenilerek yapılır.",
             "question": "Bir ürünün yeni modeli neden daha iyidir?",
             "link": "Geçen hafta sürümleri sakladık ve her sürümde bir şeyi değiştirdik. Bugün ürünün ikinci "
                     "neslini yapıp son incelemesini yapacağız.",
             "svg": SVG["v1_v20"]},
            {"kind": "kavram", "no": 1, "name": "İkinci Nesil (v2.0)",
             "definition": "İkinci nesil, ilk sürümden öğrendiklerimizle yaptığımız yeni ve gelişmiş üründür. "
                           "Küçük denemelerin hepsi bir araya gelir.",
             "examples": ["Bir telefonun yeni modelinde eskisinin çabuk biten pili büyütülür.",
                          "Anahtarlığın ilk hâlinde anahtar kayıyorsa ikinci neslinde kancanın ucuna tırnak konur."],
             "ask": "Kullandığın bir eşyanın yeni modeli neyi daha iyi yapıyor?", "svg": SVG["ikinci_nesil"]},
            {"kind": "kavram", "no": 2, "name": "Her Değişiklik Bir Sorunu Çözer",
             "definition": "İkinci nesli yaparken kullanıcı notlarına döneriz. Her değişiklik bir sorunu çözmeli; "
                           "sorunu olmayan yeri boşuna değiştirmeyiz.",
             "examples": ["“Anahtarım düştü.” notu, kancaya tırnak eklemeye götürür.",
                          "“Duvara nasıl asacağım?” notu, askı yuvası açmaya götürür."],
             "ask": "Bir değişikliğin hangi sorunu çözdüğünü neden bilmeliyiz?", "svg": SVG["sorun_cozum"]},
            {"kind": "kavram", "no": 3, "name": "Nihai İnceleme",
             "definition": "Ürünü bitirmeden önce bir kontrol listesiyle son kez inceleriz: sorunu çözüyor mu, "
                           "havada parça var mı, parçalar birbirine değiyor mu, sağlam ve güvenli mi?",
             "examples": ["Pilot uçmadan önce bir listeyle uçağı kontrol eder.",
                          "Ödevini teslim etmeden önce adını yazdın mı diye bakarsın."],
             "ask": "Liste olmadan kontrol edersek ne olabilir?", "svg": SVG["kontrol_listesi"]},
            {"kind": "kavram", "no": 4, "name": "Önce ve Sonra",
             "definition": "İlk sürümü ve ikinci nesli yan yana gösterip neyin, neden değiştiğini anlatırız. "
                           "Böylece emeğimiz ve öğrendiklerimiz görünür.",
             "examples": ["Odanın toplanmadan önceki ve sonraki fotoğrafı farkı hemen gösterir.",
                          "Önce-sonra kartında iki çizim ve altında değişiklik listesi olur."],
             "ask": "Önce-sonra karşılaştırması bize ne gösterir?", "svg": SVG["once_sonra"]},
            {"kind": "video", "title": "Ece'nin Anahtarlığı",
             "note": "İzlerken bakın: Ece hangi notlara göre neyi değiştirdi, bitirmeden önce ne yaptı?",
             "ask": "Ece'nin kontrol listesi neyi yakaladı?"},
            {"kind": "gorev", "no": 1, "title": "v1: Anahtarlık",
             "steps": ["Duvar: Box 100 × 6 × 60, dik dursun.",
                       "Kanca: Box 6 × 20 × 6, 25 yukarı, duvarın önüne.",
                       "Ctrl + D ile üç kanca yap, eşit aralıkla diz.",
                       "Tahtadaki üç kullanıcı notunu oku, A4'e yaz.",
                       "Her notun yanına bir çözüm fikri yaz."],
             "svg": SVG["v1_askilik"],
             "note": "Yandan bakmak için küpte RIGHT yüzüne tıkla; kancaların öne çıktığını görürsün."},
            {"kind": "gorev", "no": 2, "title": "v2.0 ve Nihai İnceleme",
             "steps": ["v1'i kopyala, Shift + → ile 150 sağa taşı.",
                       "Kanca uçlarına tırnak: Box 6 × 6 × 10.",
                       "Askı yuvası: Box Hole 10 × 10 × 6, 46 yukarı, plakanın ortası.",
                       "Kancalara farklı renk ver, Group yap.",
                       "Kontrol listesiyle incele, A4'e önce-sonra kartını hazırla."],
             "svg": SVG["v20_askilik"],
             "note": "Her değişikliği yapınca dene: anahtar kayar mı, duvara asılır mı?"},
            {"kind": "kontrol",
             "items": ["İkinci neslin ne demek olduğunu söyleyebiliyorum.",
                       "Her değişikliğin hangi sorunu çözdüğünü biliyorum.",
                       "Ürünümü kontrol listesiyle inceledim.",
                       "Önce-sonra kartımı hazırladım."],
             "extra": "Erken bitirdiysen: dördüncü bir kullanıcı notu uydur (örneğin “Kancalar az.”) ve v2.1'de "
                      "çöz; kartına ekle."},
            {"kind": "gunluk",
             "question": "Ürününün ikinci neslinde en çok hangi değişiklikten memnunsun? Neden?",
             "closing": "Son söz: bitirmeden önce bir kez daha bak."},
        ],
        "kahoot": {"title": "Oturum 20 - İkinci Nesil Prototip", "count": 20, "url": "https://create.kahoot.it/creator/f987c8e9-0d03-4143-89fe-7eba9ea1171e"},
        "video": "assets/tasarim-20-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr20(svg, box, grid, HANDLE, _ust):
    s = _s20(svg, box, grid, HANDLE, _ust)
    return {"tasarim-20": {
        "title": "Tinkercad'de Anahtarlık: v1'den v2.0'a",
        "intro": "Önce basit bir anahtarlık yapacaksın. Sonra kullanıcıların üç notuna göre ikinci neslini "
                 "tasarlayacak, kontrol listesiyle inceleyecek ve önce-sonra kartını hazırlayacaksın. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Duvar plakası",
             "d": "Box getir: 100, 6, yükseklik 60. İnce ve dik bir duvar oldu. Açık bir renk ver.",
             "stuck": "Plaka yatık görünüyorsa ikinci sayının 6, yüksekliğin 60 olduğuna bak.",
             "svg": s["plaka"]},
            {"t": "Bir kanca",
             "d": "Box getir: 6, 20, yükseklik 6. Siyah koniyle 25 yukarı kaldır. Plakanın önüne, ona değecek "
                  "şekilde koy. Küpte RIGHT yüzüne tıklayıp yandan bak.",
             "stuck": "Kanca plakanın içinde kaldıysa ok tuşlarıyla öne doğru kaydır, plakaya değsin.",
             "svg": s["kanca"]},
            {"t": "Üç kanca",
             "d": "FRONT görünümüne dön. Kancayı seç, Ctrl + D ile iki kez kopyala. Kancaları plaka boyunca eşit "
                  "aralıkla diz.",
             "stuck": "Kopya görünmüyorsa ilkinin tam üstündedir; ok tuşlarıyla yana kaydır.",
             "svg": s["uc_kanca"]},
            {"t": "Kullanıcı notlarını oku",
             "d": "Tahtadaki üç notu A4'e yaz: “Anahtarım kayıp düştü.”, “Duvara nasıl asacağım?”, “Hangisi "
                  "kimin, karıştı.” Her notun yanına bir çözüm fikri yaz.",
             "stuck": "Notu okurken kendine sor: bu sorunu anahtarlıkta hangi parça çözer?",
             "svg": s["notlar"]},
            {"t": "v1'i kopyala",
             "d": "Ctrl + A ile hepsini seç, Ctrl + D ile kopyala. Shift'e basılı tutup sağ oka 15 kez bas: kopya "
                  "150 sağa gider. Soldaki v1 olduğu gibi kalsın.",
             "stuck": "Ctrl + A çalışmazsa önce boş zemine bir kez tıkla.",
             "svg": s["kopya"]},
            {"t": "1. not: tırnak",
             "d": "Sağdaki kopyada her kancanın ucuna küçük bir Box koy: 6, 6, yükseklik 10, 25 yukarıda. Kancanın "
                  "ucu yukarı kalktı; anahtar artık kaymaz. Yandan bakıp dene.",
             "stuck": "Tırnak kancanın ucundan taşıyorsa yandan bakarak ok tuşlarıyla geri kaydır.",
             "svg": s["tirnak"]},
            {"t": "2. not: askı yuvası",
             "d": "Box getir, Hole yap: 10, 10, yükseklik 6. Siyah koniyle 46 yukarı kaldır, plakanın üst ortasına "
                  "koy; plakayı önden arkaya geçsin. Bu yuvaya duvardaki çivi girer.",
             "stuck": "Yuva plakanın içinde tam ortalanmadıysa plakayla birlikte seçip Align ile ortala.",
             "svg": s["yuva"]},
            {"t": "3. not: renkli kancalar",
             "d": "Kancaları ve tırnaklarını tek tek seçip her birine başka bir renk ver: kırmızı, mavi, yeşil. "
                  "Herkes anahtarını kendi renginde asar.",
             "stuck": "Renk penceresi açılmıyorsa sağdaki Solid satırına tıkla.",
             "svg": s["renk"]},
            {"t": "Group",
             "d": "v2.0'ın bütün parçalarını seç, Group'a bas. Askı yuvası plakada delik olarak açılır.",
             "stuck": "Renkler tek renge döndüyse Group'tan sonra yeniden çok renk ayarını (Multicolor) seç.",
             "svg": s["grup"]},
            {"t": "Nihai inceleme",
             "d": "A4'e kontrol listesini yaz ve tek tek bak: sorunları çözüyor mu, havada parça var mı, parçalar "
                  "birbirine değiyor mu, sağlam ve güvenli mi, Group yapıldı mı?",
             "stuck": "Havada parça var mı görmek için FRONT ve RIGHT görünümlerine geç.",
             "svg": s["inceleme"]},
            {"t": "Önce-sonra kartı",
             "d": "A4'ün bir yüzünü ikiye böl. Sola v1'i, sağa v2.0'ı çiz. Altına her değişikliği ve hangi notu "
                  "çözdüğünü yaz.",
             "stuck": "Çizimin basit olabilir; önemli olan neyin neden değiştiğini yazman.",
             "svg": s["kart"]},
        ],
        "video": "assets/tasarim-20-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 21
def _sandalye(x, yb, s=1.0, col="#2563eb"):
    """Tekerlekli sandalyede oturan kişi (sade simge). x: tekerlek merkezi, yb: zemin."""
    r = 22 * s
    return (f'<circle cx="{x}" cy="{yb - r:.1f}" r="{r:.1f}" fill="none" stroke="{col}" stroke-width="{4 * s:.1f}"/>'
            f'<circle cx="{x + 30 * s:.1f}" cy="{yb - 6 * s:.1f}" r="{6 * s:.1f}" fill="none" stroke="{col}" stroke-width="{3 * s:.1f}"/>'
            f'<path d="M {x - 8 * s:.1f} {yb - 30 * s:.1f} L {x + 22 * s:.1f} {yb - 30 * s:.1f} L {x + 30 * s:.1f} {yb - 12 * s:.1f}" '
            f'fill="none" stroke="{col}" stroke-width="{4 * s:.1f}"/>'
            f'<line x1="{x - 8 * s:.1f}" y1="{yb - 30 * s:.1f}" x2="{x - 8 * s:.1f}" y2="{yb - 62 * s:.1f}" stroke="{col}" stroke-width="{4 * s:.1f}"/>'
            f'<circle cx="{x + 2 * s:.1f}" cy="{yb - 74 * s:.1f}" r="{9 * s:.1f}" fill="none" stroke="#111" stroke-width="{3.5 * s:.1f}"/>'
            f'<path d="M {x + 2 * s:.1f} {yb - 65 * s:.1f} L {x + 2 * s:.1f} {yb - 36 * s:.1f} L {x + 24 * s:.1f} {yb - 36 * s:.1f} '
            f'L {x + 26 * s:.1f} {yb - 14 * s:.1f}" fill="none" stroke="#111" stroke-width="{3.5 * s:.1f}"/>'
            f'<line x1="{x + 2 * s:.1f}" y1="{yb - 55 * s:.1f}" x2="{x + 18 * s:.1f}" y2="{yb - 46 * s:.1f}" stroke="#111" stroke-width="{3.5 * s:.1f}"/>')


def _bebek_arabasi(x, yb, s=1.0, col="#b45309"):
    return (f'<path d="M {x:.1f} {yb - 50 * s:.1f} q 0 -22 26 -22 l 0 22 z" fill="#fef3c7" stroke="{col}" stroke-width="{3 * s:.1f}"/>'
            f'<rect x="{x:.1f}" y="{yb - 50 * s:.1f}" width="{40 * s:.1f}" height="{22 * s:.1f}" rx="{5 * s:.1f}" fill="#fef3c7" '
            f'stroke="{col}" stroke-width="{3 * s:.1f}"/>'
            f'<line x1="{x + 40 * s:.1f}" y1="{yb - 46 * s:.1f}" x2="{x + 54 * s:.1f}" y2="{yb - 66 * s:.1f}" stroke="{col}" stroke-width="{3 * s:.1f}"/>'
            f'<circle cx="{x + 8 * s:.1f}" cy="{yb - 9 * s:.1f}" r="{8 * s:.1f}" fill="none" stroke="#111" stroke-width="{3 * s:.1f}"/>'
            f'<circle cx="{x + 32 * s:.1f}" cy="{yb - 9 * s:.1f}" r="{8 * s:.1f}" fill="none" stroke="#111" stroke-width="{3 * s:.1f}"/>')


def _bavul(x, yb, s=1.0, col="#7c3aed"):
    return (f'<rect x="{x:.1f}" y="{yb - 50 * s:.1f}" width="{30 * s:.1f}" height="{40 * s:.1f}" rx="{4 * s:.1f}" fill="#ede9fe" '
            f'stroke="{col}" stroke-width="{3 * s:.1f}"/>'
            f'<path d="M {x + 9 * s:.1f} {yb - 50 * s:.1f} l 0 -14 l 12 0 l 0 14" fill="none" stroke="{col}" stroke-width="{3 * s:.1f}"/>'
            f'<circle cx="{x + 7 * s:.1f}" cy="{yb - 5 * s:.1f}" r="{5 * s:.1f}" fill="#111"/>'
            f'<circle cx="{x + 23 * s:.1f}" cy="{yb - 5 * s:.1f}" r="{5 * s:.1f}" fill="#111"/>')


def _giris_yan(x0, yb, k=4.0, rampa=False, serit=False, kapi="#7c4a1e", lw=4):
    """Önden (FRONT) giriş: model x = 0 svg'de x0. Basamaklar 0-20, sahanlık 20-60 (15 yüksek),
    kapı 54-60 (25 yüksek); rampa -40..20 (Wedge 60 × 20 × 15); şerit -70..-40 zeminde."""
    def r(xx, zz, w, h, f, c="#111"):
        return (f'<rect x="{x0 + xx * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"/>')
    s = ""
    if rampa:
        s += (f'<polygon points="{x0 - 40 * k:.1f},{yb} {x0 + 20 * k:.1f},{yb - 15 * k:.1f} {x0 + 20 * k:.1f},{yb}" '
              f'fill="#dcfce7" stroke="#16a34a" stroke-width="{lw}"/>')
    s += r(0, 0, 10, 5, "#e7e5e4") + r(10, 0, 10, 10, "#e7e5e4") + r(20, 0, 40, 15, "#e7e5e4")
    s += r(54, 15, 6, 25, kapi)
    if serit:
        s += r(-70, 0, 30, 1.5, "#facc15", "#a16207") + r(20, 15, 34, 1.5, "#facc15", "#a16207")
    return s


def _giris_ust(x0, y0, k=2.6, rampa=False, serit=False, genis=False, kapi="#7c4a1e", lw=3):
    """Üstten giriş: model (x, y) -> svg (x0 + x k, y0 + y k)."""
    def r(xx, yy, w, h, f, c="#111", extra=""):
        return (f'<rect x="{x0 + xx * k:.1f}" y="{y0 + yy * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"{extra}/>')
    s = r(20, 0, 40, 60, "#e7e5e4") + r(0, 0, 10, 40, "#f5f5f4") + r(10, 0, 10, 40, "#d6d3d1")
    if rampa:
        s += r(-40, 40, 60, 20, "#dcfce7", "#16a34a")
        s += "".join(f'<line x1="{x0 + xx * k:.1f}" y1="{y0 + 42 * k:.1f}" x2="{x0 + xx * k:.1f}" y2="{y0 + 58 * k:.1f}" '
                     f'stroke="#16a34a" stroke-width="2"/>' for xx in range(-30, 20, 10))
    if serit:
        s += r(-70, 47, 30, 6, "#facc15", "#a16207") + r(20, 47, 34, 6, "#facc15", "#a16207")
    s += r(54, 15, 6, 30, kapi) if genis else r(54, 20, 6, 20, kapi)
    return s


SVG["merdiven_giris"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Basamaklı bir giriş ve önünde tekerlekli sandalye kullanan biri">'
    + '<line x1="20" y1="210" x2="450" y2="210" stroke="#8a8378" stroke-width="3"/>'
    + _giris_yan(200, 210, 4.0)
    + _sandalye(90, 210, 1.0)
    + _t(160, 60, "?", 48, "#dc2626", True)
    + '</svg>')

SVG["engel_cevrede"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Engel basamaktadır; rampa engeli kaldırır">'
    + '<line x1="10" y1="200" x2="460" y2="200" stroke="#8a8378" stroke-width="3"/>'
    + _giris_yan(95, 200, 2.0) + _sandalye(45, 200, 0.6)
    + '<path d="M 93 160 l 40 40 M 133 160 l -40 40" stroke="#dc2626" stroke-width="5"/>'
    + _t(120, 40, "engel: basamak", 18, "#dc2626", True)
    + _giris_yan(330, 200, 2.0, True) + _sandalye(285, 190, 0.6)
    + _t(360, 40, "çözüm: rampa", 18, "#16a34a", True)
    + '</svg>')

SVG["herkes_rampa"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Rampayı tekerlekli sandalye, bebek arabası ve bavul kullanan herkes kullanır">'
    + '<line x1="10" y1="205" x2="460" y2="205" stroke="#8a8378" stroke-width="3"/>'
    + '<polygon points="40,205 400,95 400,205" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>'
    + _sandalye(120, 181, 0.75) + _bebek_arabasi(215, 146, 0.9) + _bavul(320, 114, 0.9)
    + _t(235, 30, "herkes kullanır", 22, "#16a34a", True)
    + '</svg>')

SVG["farkli_kullanicilar"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Farklı kullanıcılar ve ihtiyaçları">'
    + "".join(f'<rect x="{12 + i * 114}" y="20" width="104" height="190" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
              + _t(64 + i * 114, 120, a, 15, "#111", True) + _t(64 + i * 114, 160, b, 14, "#16a34a", True)
              + _t(64 + i * 114, 182, c, 14, "#16a34a", True)
              for i, (a, b, c) in enumerate((("görme", "kabartma,", "zıt renk"), ("işitme", "ışıklı", "uyarı"),
                                             ("hareket", "rampa,", "geniş kapı"), ("geçici", "otomatik", "kapı"))))
    + '<circle cx="64" cy="70" r="24" fill="none" stroke="#111" stroke-width="4"/><circle cx="64" cy="70" r="8" fill="#111"/>'
    + '<path d="M 160 52 q 26 0 26 24 q 0 14 -14 20 q -8 4 -8 14" fill="none" stroke="#111" stroke-width="5"/>'
    + _sandalye(285, 100, 0.55)
    + '<rect x="390" y="58" width="16" height="40" rx="4" fill="#e7e5e4" stroke="#111" stroke-width="4"/>'
    + '<line x1="380" y1="62" x2="416" y2="62" stroke="#111" stroke-width="4"/>'
    + '</svg>')

SVG["kim_kullanamaz"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kim kullanamaz sorusu ve kullanıcı kartları">'
    + _t(235, 50, "Bunu kim kullanamaz?", 26, "#dc2626", True)
    + "".join(f'<rect x="{25 + i * 110}" y="80" width="90" height="120" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
              + _t(70 + i * 110, 185, n, 14, "#111", True) for i, n in enumerate(("Ayşe", "Murat", "Zehra", "Can")))
    + _sandalye(62, 160, 0.5) + '<path d="M 156 125 q 24 -24 48 0 q -24 24 -48 0 z" fill="none" stroke="#111" stroke-width="4"/>'
    + '<circle cx="180" cy="125" r="7" fill="#111"/><line x1="160" y1="145" x2="200" y2="105" stroke="#dc2626" stroke-width="4"/>'
    + _bebek_arabasi(270, 160, 0.7) + '<rect x="376" y="100" width="14" height="50" rx="4" fill="#e7e5e4" stroke="#111" stroke-width="4"/>'
    + '</svg>')

SVG["giris_v1"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Basamaklı girişin ilk sürümü, önden">'
    + '<line x1="20" y1="200" x2="450" y2="200" stroke="#8a8378" stroke-width="3"/>'
    + _giris_yan(150, 200, 4.4)
    + _t(180, 140, "basamak", 18, "#7d746a", True) + _t(320, 120, "sahanlık", 18, "#7d746a", True)
    + _t(445, 60, "kapı", 18, "#7d746a", True)
    + '</svg>')

SVG["giris_v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Rampalı, sarı şeritli ve geniş kapılı giriş, üstten">'
    + _giris_ust(205, 30, 2.6, True, True, True, "#1d4ed8")
    + _t(100, 205, "rampa", 18, "#16a34a", True) + _t(62, 140, "şerit", 18, "#a16207", True)
    + _t(420, 115, "geniş", 16, "#1d4ed8", True) + _t(420, 135, "kapı", 16, "#1d4ed8", True)
    + '</svg>')


def _s21(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    tablo = lambda isaret: svg(
        '<rect x="40" y="20" width="560" height="300" fill="none" stroke="#111" stroke-width="6"/>'
        '<line x1="40" y1="75" x2="600" y2="75" stroke="#111" stroke-width="4"/>'
        '<line x1="300" y1="20" x2="300" y2="320" stroke="#111" stroke-width="3"/>'
        '<line x1="450" y1="20" x2="450" y2="320" stroke="#111" stroke-width="3"/>' +
        _t(170, 58, "Kullanıcı", 20, "#111", True) + _t(375, 58, "v1", 20, "#111", True) + _t(525, 58, "v2", 20, "#111", True) +
        "".join(_t(60, 118 + i * 58, n, 18, "#111", False, "start") +
                _t(375, 120 + i * 58, isaret[i][0], 26, {"✗": "#dc2626", "?": "#b45309"}.get(isaret[i][0], "#16a34a"), True) +
                _t(525, 120 + i * 58, isaret[i][1], 26, "#dc2626" if isaret[i][1] == "✗" else "#16a34a", True)
                for i, n in enumerate(("tekerlekli sandalye", "görme engelli", "bebek arabası", "ayağı alçıda")))
        , alt="Kullanıcı tablosu")
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "sahanlik": svg(G + f'<rect x="380" y="240" width="160" height="60" fill="#e7e5e4" stroke="#111" stroke-width="4"/>' +
                        _t(460, 200, "Box 40 × 60 × 15", 22, "#111", True) + _t(460, 225, "sahanlık", 18, "#7d746a"),
                        alt="Sahanlık"),
        "basamak": svg(G + '<rect x="300" y="280" width="40" height="20" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
                       '<rect x="340" y="260" width="40" height="40" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
                       '<rect x="380" y="240" width="160" height="60" fill="#e7e5e4" stroke="#111" stroke-width="4"/>' +
                       _t(160, 200, "10 × 40 × 5", 20, "#16a34a", True) + _t(160, 228, "10 × 40 × 10", 20, "#16a34a", True),
                       alt="İki basamak"),
        "kapi": svg(G + _giris_yan(300, 300, 4.0) + _t(160, 160, "kapı", 22, "#7c4a1e", True) +
                    _t(160, 190, "6 × 20 × 25", 20, "#111", True) + _t(160, 218, "15 yukarı", 18, "#7d746a"),
                    alt="Kapı"),
        "empati": tablo([("✗", ""), ("?", ""), ("✗", ""), ("✗", "")]),
        "kopya": _ust(_giris_ust(110, 60, 1.6) + _giris_ust(350, 60, 1.6) +
                      f'<rect x="342" y="52" width="112" height="112" fill="none" stroke="#0e7490" stroke-width="3" stroke-dasharray="8 6"/>' +
                      _t(260, 210, "Ctrl + A, Ctrl + D", 20, "#16a34a", True) + _t(260, 240, "Shift + → (15 kez)", 20, "#111", True),
                      "üstten bakış: kopya 150 sağda"),
        "rampa": _ust(_giris_ust(290, 60, 2.6, True) + _t(170, 260, "Wedge 60 × 20 × 15", 20, "#16a34a", True),
                      "rampa basamakların yanında"),
        "rampa_bak": svg(G + _giris_yan(300, 300, 4.0, True) +
                         '<circle cx="380" cy="240" r="20" fill="none" stroke="#16a34a" stroke-width="4"/>' +
                         _t(190, 190, "uç sahanlıkla", 20, "#16a34a", True) + _t(190, 215, "aynı hizada", 20, "#16a34a", True),
                         alt="Rampa önden"),
        "serit": _ust(_giris_ust(290, 60, 2.6, True, True) + _t(170, 260, "sarı şerit, 1 yüksek", 20, "#a16207", True),
                      "kapıya giden yol"),
        "kapi2": _ust(_giris_ust(290, 60, 2.6, True, True, True, "#1d4ed8") + _t(170, 260, "kapı 30 geniş, zıt renk", 20, "#1d4ed8", True),
                      "geniş ve fark edilen kapı"),
        "grup": _ust(_giris_ust(290, 60, 2.6, True, True, True, "#1d4ed8") +
                     '<rect x="98" y="50" width="380" height="176" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                     _t(290, 40, "Group (Multicolor)", 20, "#0e7490", True), "Group"),
        "tablo": tablo([("✗", "✓"), ("?", "✓"), ("✗", "✓"), ("✗", "✓")]),
    }


def _ses21():
    return {"tasarim-21": {
        "course": "tasarim", "no": 21,
        "title": "Engelsiz Yaşam ve Evrensel Tasarım",
        "aim": "Engelin kişide değil çevrede olduğunu fark etmek; farklı kullanıcıların ihtiyaçlarını düşünerek "
               "herkesin kullanabileceği bir tasarım yapmak; Tinkercad'de basamaklı bir girişi rampa, yön şeridi "
               "ve geniş kapıyla herkes için kullanılır hâle getirmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Canva afişi yerine evrensel tasarım Tinkercad'de bir bina girişi modeliyle "
                    "yapılır; kullanıcı tablosu A4'e çizilir.",
        "backup": "Tinkercad açılmazsa okul girişi A4'e önden çizilir; dört kullanıcı kartına göre rampa, sarı "
                  "şerit ve geniş kapı çizime eklenir, kullanıcı tablosu doldurulur.",
        "notebook": {
            "kazanim": "Engelin çevreden kaynaklandığını açıklar. Farklı kullanıcıların ihtiyaçlarını düşünerek "
                       "herkesin kullanabileceği bir tasarım önerir.",
            "etkinlik": "Erişilebilirlik ve evrensel tasarım konuşuldu. Tinkercad'de basamaklı bir giriş kuruldu, "
                        "kullanıcı kartlarına göre rampa, yön şeridi ve geniş kapı eklendi.",
        },
        "yol": ("4. yılda öğrenci büyük projesini tasarlarken “bunu kim kullanamaz?” diye soracak. Bugün "
                "ürününü herkes için düşünmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Bu kapıdan herkes girebilir mi?",
             "lead": "Bir binanın girişinde iki basamak var. Sen koşarak çıkarsın. Peki tekerlekli sandalye "
                     "kullanan bir arkadaşın, bebek arabalı bir anne ya da ayağı alçıda biri ne yapar?",
             "question": "Bir girişi herkes için nasıl tasarlarız?",
             "link": "Geçen hafta ürünümüzü kullanıcı notlarıyla geliştirdik. Bugün kullanıcıların hepsini, "
                     "farklı ihtiyaçları olanları da düşüneceğiz.",
             "svg": SVG["merdiven_giris"]},
            {"kind": "kavram", "no": 1, "name": "Engel Çevrededir",
             "definition": "Bir kişi bir yere giremiyorsa çoğu zaman sorun o kişide değil, çevrededir. Basamak, "
                           "tekerlekli sandalye kullanan biri için bir engeldir; rampa bu engeli kaldırır.",
             "examples": ["Asansörü olmayan bir bina, yürüyemeyen biri için üst katları kapatır.",
                          "Altyazısız bir video, işitme engelli biri için anlaşılmaz olur."],
             "ask": "Okulumuzda birinin zorlanacağı bir yer var mı?", "svg": SVG["engel_cevrede"]},
            {"kind": "kavram", "no": 2, "name": "Evrensel Tasarım",
             "definition": "Evrensel tasarım, bir yeri ya da ürünü en baştan herkesin kullanabileceği şekilde "
                           "tasarlamaktır. Böyle bir tasarım çoğu zaman herkesin işini kolaylaştırır.",
             "examples": ["Rampayı tekerlekli sandalye kullananlar da, bebek arabası ve bavul taşıyanlar da kullanır.",
                          "Otomatik kapıdan elleri dolu olan da, kolu alçıda olan da kolayca geçer."],
             "ask": "Herkesin işine yarayan başka hangi tasarımları biliyorsun?", "svg": SVG["herkes_rampa"]},
            {"kind": "kavram", "no": 3, "name": "Farklı Kullanıcılar",
             "definition": "Tasarlarken farklı ihtiyaçları düşünürüz: görme, işitme, hareket ve geçici durumlar. "
                           "Her biri için çözüm başka olabilir.",
             "examples": ["Görme engelli biri yolu yerdeki kabartmalı sarı şeritlerle bulur.",
                          "İşitme engelli biri yangın alarmını yanıp sönen ışıkla fark eder."],
             "ask": "Kolun bir hafta alçıda olsa hangi işlerde zorlanırdın?", "svg": SVG["farkli_kullanicilar"]},
            {"kind": "kavram", "no": 4, "name": "Kim Kullanamaz?",
             "definition": "Bir tasarımı bitirmeden önce kendimize sorarız: bunu kim kullanamaz? Cevap bize neyi "
                           "geliştirmemiz gerektiğini gösterir.",
             "examples": ["Çok yüksek bir düğmeye boyu kısa olan uzanamaz; düğme alçaltılır.",
                          "Küçük yazılı bir tabelayı gözleri az gören okuyamaz; yazı büyütülür."],
             "ask": "Sınıfımızdaki bir eşyayı kim kullanamaz?", "svg": SVG["kim_kullanamaz"]},
            {"kind": "video", "title": "Okulun Kapısı",
             "note": "İzlerken bakın: Ali neden okula giremedi, sınıf ne tasarladı, rampayı kimler kullandı?",
             "ask": "Rampa yalnız Ali'nin mi işine yaradı?"},
            {"kind": "gorev", "no": 1, "title": "v1: Basamaklı Giriş",
             "steps": ["Sahanlık: Box 40 × 60 × 15.",
                       "Basamaklar: Box 10 × 40 × 5 ve 10 × 40 × 10, sahanlığın önüne.",
                       "Kapı: Box 6 × 20 × 25, 15 yukarı, sahanlığın arka kenarına.",
                       "A4'e kullanıcı tablosu çiz: dört kullanıcı bu girişi kullanabilir mi?",
                       "Kullanamayanların yanına bir çözüm fikri yaz."],
             "svg": SVG["giris_v1"],
             "note": "Dört kullanıcı: tekerlekli sandalye kullanan, görme engelli, bebek arabalı, ayağı alçıda."},
            {"kind": "gorev", "no": 2, "title": "v2: Herkes İçin Giriş",
             "steps": ["v1'i kopyala, 150 sağa taşı.",
                       "Rampa: Wedge 60 × 20 × 15, basamakların yanına; yüksek ucu sahanlığa.",
                       "Sarı yön şeridi: zeminden kapıya kadar, 6 geniş, 1 yüksek.",
                       "Kapıyı 30 genişlet ve zıt bir renk ver.",
                       "Group yap, kullanıcı tablosuna v2'yi işaretle."],
             "svg": SVG["giris_v2"],
             "note": "Rampa ters duruyorsa seçip M tuşuna bas (Mirror) ve yatay oka tıkla."},
            {"kind": "kontrol",
             "items": ["Engelin çevrede olduğunu bir örnekle anlatabiliyorum.",
                       "Evrensel tasarımın herkese yaradığını biliyorum.",
                       "Girişime rampa, yön şeridi ve geniş kapı ekledim.",
                       "Kullanıcı tablomda herkes için ✓ var."],
             "extra": "Erken bitirdiysen: kapının yanına alçak bir zil düğmesi ekle; boyu kısa biri de ona "
                      "uzanabilsin."},
            {"kind": "gunluk",
             "question": "Okulunda ya da mahallende herkes için değiştirmek istediğin bir yer var mı? Ne yapardın?",
             "closing": "Son söz: herkes için tasarla."},
        ],
        "kahoot": {"title": "Oturum 21 - Engelsiz Yaşam ve Evrensel Tasarım", "count": 20, "url": "https://create.kahoot.it/creator/fb943757-4757-4f4d-838f-972f62909457"},
        "video": "assets/tasarim-21-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr21(svg, box, grid, HANDLE, _ust):
    s = _s21(svg, box, grid, HANDLE, _ust)
    return {"tasarim-21": {
        "title": "Tinkercad'de Herkes İçin Giriş",
        "intro": "Önce basamaklı bir bina girişi yapacaksın. Sonra dört farklı kullanıcıyı düşünüp girişi herkesin "
                 "kullanabileceği hâle getireceksin: rampa, yön şeridi ve geniş kapı. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Sahanlık",
             "d": "Box getir: 40, 60, yükseklik 15. Bu, kapının önündeki düz yer, yani sahanlık. Gri bir renk ver.",
             "stuck": "Sayıyı yazamıyorsan beyaz kare tutamaca bir kez tıkla, çıkan kutuya yaz.",
             "svg": s["sahanlik"]},
            {"t": "İki basamak",
             "d": "Box getir: 10, 40, yükseklik 5; sahanlığın önüne, ona değecek şekilde koy. Bir Box daha: 10, 40, "
                  "yükseklik 10; ilk basamakla sahanlık arasına koy. İkisi de sahanlığın bir kenarıyla hizalı olsun.",
             "stuck": "Basamaklar sahanlığa değmiyorsa üstten (TOP) bakıp ok tuşlarıyla yanaştır.",
             "svg": s["basamak"]},
            {"t": "Kapı",
             "d": "Box getir: 6, 20, yükseklik 25. Siyah koniyle 15 yukarı kaldır ve sahanlığın arka kenarına koy. "
                  "Kahverengi yap.",
             "stuck": "Kapı sahanlığın içine gömüldüyse yüksekliği 15 olarak yeniden yaz.",
             "svg": s["kapi"]},
            {"t": "Kim giremez?",
             "d": "A4'e bir tablo çiz: tekerlekli sandalye kullanan, görme engelli, bebek arabalı, ayağı alçıda. "
                  "Her biri bu girişten girebilir mi? ✓ ya da ✗ koy; ✗ olanların yanına bir çözüm fikri yaz.",
             "stuck": "Kendini her kullanıcının yerine koy: basamaklara nasıl çıkardın, kapıyı nasıl bulurdun?",
             "svg": s["empati"]},
            {"t": "v1'i kopyala",
             "d": "Ctrl + A ile hepsini seç, Ctrl + D ile kopyala. Shift'e basılı tutup sağ oka 15 kez bas: kopya "
                  "150 sağa gider. Soldaki v1 olduğu gibi kalsın.",
             "stuck": "Ctrl + A çalışmazsa önce boş zemine bir kez tıkla.",
             "svg": s["kopya"]},
            {"t": "Rampa",
             "d": "Sağdaki listeden Wedge (kama) şeklini getir: 60, 20, yükseklik 15. Basamakların yanına, sahanlığa "
                  "değecek şekilde koy. Yüksek ucu sahanlığa baksın.",
             "stuck": "Rampa ters duruyorsa seç, M tuşuna bas (Mirror) ve uzun kenar boyunca duran oka tıkla.",
             "svg": s["rampa"]},
            {"t": "Rampayı dene",
             "d": "Küpte FRONT yüzüne tıkla. Rampanın üst ucu sahanlıkla aynı hizada mı, arada basamak kalmış mı? "
                  "Tekerlekli bir sandalye buradan çıkabilir mi?",
             "stuck": "Arada boşluk varsa rampayı ok tuşlarıyla sahanlığa yaklaştır.",
             "svg": s["rampa_bak"]},
            {"t": "Sarı yön şeridi",
             "d": "Box getir: 30, 6, yükseklik 1; rampanın önüne zemine koy. Bir tane daha: 34, 6, yükseklik 1; 15 "
                  "yukarı kaldırıp sahanlıkta kapıya kadar uzat. İkisini sarı yap. Görme engelli biri yolu bu şeritle bulur.",
             "stuck": "Şerit görünmüyorsa sahanlığın içinde kalmıştır; yüksekliğinin 15'ten başladığına bak.",
             "svg": s["serit"]},
            {"t": "Geniş ve zıt renkli kapı",
             "d": "Kapıyı seç, genişliğini 20'den 30'a çıkar ve sahanlıkta ortala. Duvara zıt, kolay fark edilen bir "
                  "renk ver: örneğin koyu mavi.",
             "stuck": "Kapı ortadan kaydıysa sahanlıkla birlikte seçip Align ile ortala.",
             "svg": s["kapi2"]},
            {"t": "Group",
             "d": "v2'nin bütün parçalarını seç, Group'a bas. Renkler kalsın diye Multicolor'u seç.",
             "stuck": "Bir parça seçime girmediyse Shift'e basılı tutup ona da tıkla.",
             "svg": s["grup"]},
            {"t": "Tabloyu tamamla",
             "d": "Kullanıcı tablona v2 sütununu ekle. Dört kullanıcı yeni girişi kullanabilir mi? Hâlâ ✗ olan "
                  "varsa onun için bir çözüm daha düşün.",
             "stuck": "Her kullanıcı için tek tek düşün: rampa, şerit, geniş kapı onun işine yarıyor mu?",
             "svg": s["tablo"]},
        ],
        "video": "assets/tasarim-21-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 22
def _destek_on(x, yb, k=3.0, pencere=False, pim=False, ayrik=0, oluk=False, lw=4,
               fill="#fef3c7", col="#111"):
    """Önden kitap desteği: taban 60 × 6 (önden), duvar 60 × 60 tabanın üstünde.
    pencere: duvarda üç 12 × 30 boşluk; pim: tabanda iki delik + duvarın altında iki pim;
    ayrik: duvarın kaç birim yukarı kaldırıldığı (pim görünür); oluk: tabanın önünde kalem oluğu."""
    def r(xx, zz, w, h, f, c=col, extra=""):
        return (f'<rect x="{x + xx * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"{extra}/>')
    kes = ' stroke-dasharray="6 4"'
    s = r(0, 0, 60, 6, fill)
    if oluk:
        s += r(10, 3, 40, 3, "#fff", "#7d746a", kes)
    if pim:  # True: delik + pim, "delik": yalnız delik
        s += r(12, 0, 6, 6, "#fff", "#7d746a", kes) + r(42, 0, 6, 6, "#fff", "#7d746a", kes)
    s += r(0, 6 + ayrik, 60, 60, fill)
    if pencere:
        for wx in (6, 24, 42):
            s += r(wx, 20 + ayrik, 12, 30, "#fff", "#7d746a", kes)
    if pim is True:
        for px in (12.5, 42.5):
            s += r(px, ayrik, 5, 6, "#dcfce7" if ayrik else "none", "#16a34a", "" if ayrik else kes)
    return s


SVG["kitap_destegi_ikisi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Dolu kitap desteği ve çevre dostu ikinci sürümü">'
    + _destek_on(40, 210, 2.6) + _t(118, 30, "v1", 20, "#b45309", True)
    + _ok(212, 120, 252, 120, "#7d746a", 5)
    + _destek_on(272, 210, 2.6, True, True, 0, True, fill="#dcfce7", col="#16a34a")
    + _t(350, 30, "çevre dostu", 20, "#16a34a", True)
    + '</svg>')

SVG["yasam_dongusu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ürünün yaşam döngüsü: malzeme, üretim, kullanım, atık ya da yeniden">'
    + "".join(f'<rect x="{x}" y="{y}" width="130" height="48" rx="12" fill="{f}" stroke="{c}" stroke-width="4"/>'
              + _t(x + 65, y + 30, n, 15, "#111", True)
              for x, y, n, f, c in ((170, 10, "malzeme", "#dcfce7", "#16a34a"), (325, 90, "üretim", "#fef3c7", "#b45309"),
                                    (170, 172, "kullanım", "#e0f2fe", "#0e7490"), (15, 90, "atık / yeniden", "#fee2e2", "#dc2626")))
    + _ok(298, 40, 360, 84, "#7d746a", 4) + _ok(372, 142, 300, 186, "#7d746a", 4)
    + _ok(170, 190, 104, 144, "#7d746a", 4) + _ok(92, 84, 168, 40, "#7d746a", 4)
    + _t(235, 112, "tasarımcı", 15, "#16a34a", True) + _t(235, 132, "hepsini düşünür", 15, "#16a34a", True)
    + '</svg>')

SVG["az_malzeme"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Dolu duvar ve pencereli, daha az malzemeli duvar">'
    + _destek_on(40, 205, 2.4) + _t(112, 30, "dolu", 20, "#dc2626", True)
    + _destek_on(280, 205, 2.4, True, fill="#dcfce7", col="#16a34a") + _t(352, 30, "pencereli", 20, "#16a34a", True)
    + _t(235, 224, "aynı iş, az malzeme", 15, "#16a34a", True)
    + '</svg>')

SVG["sokulebilir"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Geçmeli parçalar: duvar pimlerle tabana takılır, sökülür">'
    + _destek_on(160, 215, 2.2, False, True, 18, fill="#dcfce7", col="#16a34a")
    + _ok(400, 60, 400, 150, "#16a34a", 5) + _ok(430, 150, 430, 60, "#7d746a", 5)
    + _t(405, 180, "tak", 16, "#16a34a", True) + _t(436, 45, "sök", 16, "#7d746a", True)
    + _t(80, 175, "pim", 16, "#16a34a", True) + _t(80, 205, "delik", 16, "#7d746a", True)
    + '</svg>')

SVG["uzun_omur"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tek kullanımlık şişe çabuk atılır, matara yıllarca kullanılır">'
    + _sise(80, 200, 48, 120, "#e0f2fe", "#0e7490", 4)
    + '<path d="M 60 70 l 80 120 M 140 70 l -80 120" stroke="#dc2626" stroke-width="5"/>'
    + _t(110, 222, "bir kez", 17, "#dc2626", True)
    + '<rect x="315" y="80" width="60" height="120" rx="18" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>'
    + '<rect x="330" y="62" width="30" height="20" rx="5" fill="#16a34a"/>'
    + _t(345, 222, "yıllarca", 17, "#16a34a", True)
    + _ok(190, 140, 270, 140, "#7d746a", 5)
    + '</svg>')

SVG["destek_v1"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Dolu, tek parça kitap desteği">'
    + _destek_on(150, 215, 2.8)
    + _t(80, 190, "taban", 16, "#7d746a", True) + _t(80, 110, "duvar", 16, "#7d746a", True)
    + _t(390, 110, "Group:", 16, "#111", True) + _t(390, 132, "tek parça", 16, "#111", True)
    + '</svg>')

SVG["destek_v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Pencereli, pimli ve kalem oluklu çevre dostu kitap desteği, parçaları ayrık">'
    + _destek_on(150, 215, 2.6, True, True, 14, True, fill="#dcfce7", col="#16a34a")
    + _t(390, 80, "pencere", 16, "#16a34a", True) + _t(390, 160, "pim", 16, "#16a34a", True)
    + _t(390, 205, "kalem oluğu", 16, "#7d746a", True)
    + '</svg>')


def _s22(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    D = lambda *a, **kw: _destek_on(230, 300, 3.0, *a, **kw)
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "taban": svg(G + '<rect x="230" y="282" width="180" height="18" fill="#fef3c7" stroke="#111" stroke-width="4"/>' +
                     _t(320, 250, "Box 60 × 40 × 6", 22, "#111", True), alt="Taban"),
        "duvar": svg(G + D() + _t(530, 150, "Box 60 × 6 × 60", 20, "#111", True) +
                     _t(530, 178, "6 yukarı, arka kenar", 18, "#7d746a"), alt="Duvar"),
        "grup1": svg(G + D() + '<rect x="218" y="88" width="204" height="222" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                     _t(530, 160, "Group", 24, "#0e7490", True) + _t(530, 190, "v1: tek parça", 18, "#7d746a"), alt="v1"),
        "kopya": _ust('<rect x="80" y="110" width="96" height="64" fill="#fef3c7" stroke="#111" stroke-width="4"/>'
                      '<rect x="80" y="164" width="96" height="10" fill="#fde68a" stroke="#111" stroke-width="3"/>'
                      '<rect x="320" y="110" width="96" height="64" fill="#fff" stroke="#0e7490" stroke-width="4"/>'
                      '<rect x="320" y="164" width="96" height="10" fill="#fff" stroke="#0e7490" stroke-width="3"/>' +
                      _ok(200, 92, 290, 92, "#16a34a", 5) + _t(245, 70, "Ctrl + D, sonra Ungroup", 18, "#16a34a", True) +
                      _t(368, 230, "Shift + → (15 kez)", 20, "#111", True), "üstten bakış: kopya 150 sağda"),
        "pencere": svg(G + D(True) + _t(530, 140, "3 × Box Hole", 20, "#16a34a", True) +
                       _t(530, 168, "12 × 10 × 30", 18, "#7d746a") + _t(530, 194, "20 yukarı", 18, "#7d746a"),
                       alt="Pencereler"),
        "delik": svg(G + D(True, "delik") + _t(530, 230, "2 × Cylinder Hole", 20, "#7d746a", True) +
                     _t(530, 256, "6 × 6 × 6", 18, "#7d746a"), alt="Tabanda delikler"),
        "pim": svg(G + D(True, True, 20) + _t(520, 220, "2 × Cylinder", 20, "#16a34a", True) +
                   _t(520, 246, "5 × 5 × 6, 20 yukarı", 18, "#7d746a"), alt="Pimler"),
        "ayir": svg(G + D(True, True, 20) +
                    '<rect x="218" y="22" width="204" height="248" fill="none" stroke="#0e7490" stroke-width="3" stroke-dasharray="10 8"/>' +
                    _t(520, 120, "Group 1:", 20, "#0e7490", True) + _t(520, 146, "duvar + pimler", 18, "#0e7490") +
                    _t(520, 250, "Group 2:", 20, "#0e7490", True) + _t(520, 276, "taban + delikler", 18, "#0e7490"), alt="İki ayrı parça"),
        "oluk": svg(G + D(True, True, 20, True) + _t(530, 230, "Box Hole 40 × 8 × 4", 18, "#7d746a", True) +
                    _t(530, 256, "3 yukarı, ön kenar", 18, "#7d746a"), alt="Kalem oluğu"),
        "tak": svg(G + D(True, True, 0, True) + _ok(500, 80, 500, 150, "#16a34a", 6) +
                   _t(560, 200, "D tuşu", 24, "#16a34a", True) + _t(560, 228, "pimler deliğe", 18, "#7d746a"),
                   alt="Duvar tabana takıldı"),
        "tablo": svg('<rect x="40" y="20" width="560" height="300" fill="none" stroke="#111" stroke-width="6"/>'
                     '<line x1="40" y1="75" x2="600" y2="75" stroke="#111" stroke-width="4"/>'
                     '<line x1="360" y1="20" x2="360" y2="320" stroke="#111" stroke-width="3"/>'
                     '<line x1="480" y1="20" x2="480" y2="320" stroke="#111" stroke-width="3"/>' +
                     _t(200, 58, "Çevre sorusu", 20, "#111", True) + _t(420, 58, "v1", 20, "#111", True) +
                     _t(540, 58, "v2", 20, "#111", True) +
                     "".join(_t(60, 125 + i * 62, n, 18, "#111", False, "start") +
                             _t(420, 128 + i * 62, "✗", 26, "#dc2626", True) + _t(540, 128 + i * 62, "✓", 26, "#16a34a", True)
                             for i, n in enumerate(("az malzeme mi?", "sökülüp tamir edilir mi?", "birden çok iş görür mü?"))),
                     alt="Çevre tablosu"),
    }


def _ses22():
    return {"tasarim-22": {
        "course": "tasarim", "no": 22,
        "title": "Çevre Dostu Tasarım ve Sürdürülebilirlik",
        "aim": "Bir ürünün doğadan gelip yeniden doğaya ya da çöpe dönen yolculuğunu fark etmek; ürünü baştan az "
               "malzemeli, sökülüp tamir edilebilen ve uzun ömürlü tasarlamak; Tinkercad'de dolu bir kitap "
               "desteğini pencereli, geçmeli ve kalem oluklu çevre dostu bir sürüme çevirmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Canva afişi yerine çevre dostu tasarım Tinkercad'de bir kitap desteği "
                    "modeliyle yapılır; çevre tablosu A4'e çizilir.",
        "backup": "Tinkercad açılmazsa kitap desteği A4'e önden çizilir: önce dolu ve tek parça, sonra pencereli, "
                  "pimli ve kalem oluklu. Çevre tablosu aynen doldurulur.",
        "notebook": {
            "kazanim": "Bir ürünün yaşam döngüsünü açıklar. Ürünü az malzemeli, sökülüp tamir edilebilen ve uzun "
                       "ömürlü olacak şekilde yeniden tasarlar.",
            "etkinlik": "Ürünün yaşam döngüsü, az malzeme, sökülebilirlik ve uzun ömür konuşuldu. Tinkercad'de kitap "
                        "desteği pencereli, geçmeli ve kalem oluklu olarak yeniden tasarlandı.",
        },
        "yol": ("4. yılda öğrenci büyük projesinin malzemesini seçerken ve parçalarını birleştirirken doğayı da "
                "düşünecek. Bugün çevre dostu tasarımın üç sorusunu öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Bir eşya kırılınca nereye gider?",
             "lead": "Bir oyuncağın küçük bir parçası kırılınca çoğu zaman bütün oyuncak çöpe gider. Peki tasarımcı "
                     "bunu en baştan önleyebilir mi?",
             "question": "Bir ürünü doğa için nasıl daha iyi tasarlarız?",
             "link": "14. haftada atıkları yeniden kullanmayı konuştuk. Bugün ürünü en baştan çevre dostu "
                     "tasarlayacağız.",
             "svg": SVG["kitap_destegi_ikisi"]},
            {"kind": "kavram", "no": 1, "name": "Ürünün Yaşam Döngüsü",
             "definition": "Her ürün bir yolculuk yapar: malzemesi doğadan gelir, üretilir, kullanılır, sonra çöpe "
                           "gider ya da yeniden malzeme olur. Tasarımcı bu yolculuğun hepsini düşünür.",
             "examples": ["Bir kâğıt defterin yolculuğu ağaçla başlar, geri dönüşüm kutusunda yeni kâğıda döner.",
                          "Plastik bir oyuncak kırılıp çöpe giderse yolculuğu çöplükte biter."],
             "ask": "Elindeki kalemin yolculuğu nerede başladı, nerede bitecek?", "svg": SVG["yasam_dongusu"]},
            {"kind": "kavram", "no": 2, "name": "Az Malzeme",
             "definition": "Aynı işi daha az malzemeyle yapmak doğayı korur. Gerekmeyen yerleri boşaltırız ama ürün "
                           "yine sağlam kalır.",
             "examples": ["Meyve kasalarının yanları delikli olur; hem hafiftir hem az malzeme harcar.",
                          "Kitap desteğinin duvarına pencereler açarsak kitaplar yine durur."],
             "ask": "Sınıftaki hangi eşya daha az malzemeyle yapılabilirdi?", "svg": SVG["az_malzeme"]},
            {"kind": "kavram", "no": 3, "name": "Sök, Tamir Et, Değiştir",
             "definition": "Parçaları yapıştırmak yerine geçmeli yaparsak ürün sökülebilir. Bir parça kırılınca "
                           "yalnız o parça değiştirilir; bütün ürün çöpe gitmez.",
             "examples": ["Kumandanın pil kapağı kırılınca yalnız kapak değişir.",
                          "Vidalı bir sandalyenin kırılan ayağı sökülüp yenisi takılır."],
             "ask": "Bir parçası kırıldığı için attığın bir eşya oldu mu?", "svg": SVG["sokulebilir"]},
            {"kind": "kavram", "no": 4, "name": "Uzun Ömür",
             "definition": "Uzun süre kullanılan ürün daha az atık demektir. Dayanıklı ve birden çok işe yarayan "
                           "ürünler daha geç çöpe gider.",
             "examples": ["Tek kullanımlık şişe yerine yıllarca kullanılan bir matara.",
                          "Kitap desteğinin tabanına kalem oluğu açarsak o da bir iş daha görür."],
             "ask": "Yıllardır kullandığın bir eşyan var mı? Neden bu kadar dayandı?", "svg": SVG["uzun_omur"]},
            {"kind": "video", "title": "Defne'nin Kitap Desteği",
             "note": "İzlerken bakın: Defne'nin ilk kitap desteği neden çöpe gitti, ikincisini nasıl tasarladı?",
             "ask": "Defne hangi üç şeyi değiştirdi?"},
            {"kind": "gorev", "no": 1, "title": "v1: Dolu Kitap Desteği",
             "steps": ["Taban: Box 60 × 40 × 6.",
                       "Duvar: Box 60 × 6 × 60, 6 yukarı, tabanın arka kenarına.",
                       "İkisini seçip Group yap: yapıştırılmış gibi tek parça.",
                       "A4'e çevre tablosu çiz: az malzeme mi, sökülür mü, çok iş görür mü?",
                       "v1 için ✓ ya da ✗ koy."],
             "svg": SVG["destek_v1"],
             "note": "v1 bilerek dolu ve tek parça; bugün onu çevre dostu yapacağız."},
            {"kind": "gorev", "no": 2, "title": "v2: Çevre Dostu Kitap Desteği",
             "steps": ["v1'i kopyala, 150 sağa taşı, Ungroup yap.",
                       "Duvara üç pencere aç: Box Hole 12 × 10 × 30, 20 yukarı.",
                       "Tabana iki delik, duvarın altına iki pim: duvar takılıp sökülsün.",
                       "Tabanın önüne kalem oluğu aç: Box Hole 40 × 8 × 4.",
                       "Duvarı D ile tak, tabloya v2'yi işaretle."],
             "svg": SVG["destek_v2"],
             "note": "Pim deliğe girsin diye pim 5, delik 6 genişliğinde; arada biraz boşluk kalır."},
            {"kind": "kontrol",
             "items": ["Bir ürünün yaşam döngüsünü anlatabiliyorum.",
                       "Duvara pencere açarak malzemeyi azalttım.",
                       "Duvarı pimlerle sökülebilir yaptım.",
                       "Çevre tablomda v2 için üç ✓ var."],
             "extra": "Erken bitirdiysen: duvarı yukarı kaldırıp kırıldığını düşün. Yalnız duvarın yeni bir kopyasını "
                      "yapıp tabana tak: tamir edilebilir!"},
            {"kind": "gunluk",
             "question": "Evinde ya da okulunda çevre dostu olmayan bir eşya düşün. Sen olsan onu nasıl tasarlardın?",
             "closing": "Son söz: az kullan, tamir et, uzun kullan."},
        ],
        "kahoot": {"title": "Oturum 22 - Çevre Dostu Tasarım", "count": 20, "url": "https://create.kahoot.it/creator/87dee83e-2a49-4b5a-ad38-d5a60365c114"},
        "video": "assets/tasarim-22-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr22(svg, box, grid, HANDLE, _ust):
    s = _s22(svg, box, grid, HANDLE, _ust)
    return {"tasarim-22": {
        "title": "Tinkercad'de Çevre Dostu Kitap Desteği",
        "intro": "Önce dolu ve tek parça bir kitap desteği yapacaksın. Sonra onu çevre dostu yapacaksın: daha az "
                 "malzeme, sökülüp takılabilen parçalar ve bir iş daha gören bir taban. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Taban",
             "d": "Box getir: 60, 40, yükseklik 6. Bu kitap desteğinin tabanı.",
             "stuck": "Sayıyı yazamıyorsan beyaz kare tutamaca bir kez tıkla, çıkan kutuya yaz.",
             "svg": s["taban"]},
            {"t": "Duvar",
             "d": "Box getir: 60, 6, yükseklik 60. Siyah koniyle 6 yukarı kaldır ve tabanın arka kenarına koy. "
                  "Kitaplar bu duvara yaslanacak.",
             "stuck": "Duvar tabanın dışına taştıysa ikisini birlikte seçip Align ile hizala.",
             "svg": s["duvar"]},
            {"t": "v1: tek parça",
             "d": "Tabanı ve duvarı seçip Group yap. Bu, parçaları yapıştırmak gibidir. A4'e çevre tablosunu çiz ve "
                  "v1 için az malzeme, sökülür, çok iş sorularına ✓ ya da ✗ koy.",
             "stuck": "Tablodaki üç soru: Az malzeme mi? Sökülüp tamir edilir mi? Birden çok iş görür mü?",
             "svg": s["grup1"]},
            {"t": "Kopyala ve ayır",
             "d": "v1'i seç, Ctrl + D ile kopyala, Shift'e basılı tutup sağ oka 15 kez bas. Kopya seçiliyken "
                  "Ungroup'a bas (Ctrl + Shift + G): taban ve duvar yeniden ayrı.",
             "stuck": "Ungroup düğmesi, üstteki araç çubuğunda Group düğmesinin yanındadır.",
             "svg": s["kopya"]},
            {"t": "Az malzeme: pencereler",
             "d": "Box getir, Hole yap: 12, 10, yükseklik 30. 20 yukarı kaldır ve duvarın soluna yerleştir; duvarı "
                  "önden arkaya geçsin. Ctrl + D ile iki kopya yap, aralıklı diz. Duvarla üç deliği seçip Group yap.",
             "stuck": "Pencereler duvarın kenarına çok yakınsa ortadakini önce ortala, ötekileri ona göre diz.",
             "svg": s["pencere"]},
            {"t": "Tabana iki delik",
             "d": "Cylinder getir, Hole yap: 6, 6, yükseklik 6. Duvarın tam altına gelecek yere, tabanın içine koy. "
                  "Ctrl + D ile ikincisini yap, öbür uca koy. Bunlar pimlerin gireceği delikler.",
             "stuck": "Delikleri görmek için tabanın üstünden bak (TOP); duvarın duracağı şeridin içinde olsunlar.",
             "svg": s["delik"]},
            {"t": "Duvarın altına iki pim",
             "d": "Duvarı seç, siyah koniyle 26 yukarı kaldır. Cylinder getir: 5, 5, yükseklik 6; siyah koniyle 20 "
                  "yukarı kaldır ve bir deliğin tam üstüne koy. Ctrl + D ile ikincisini öbür deliğin üstüne koy.",
             "stuck": "Pim deliğin tam üstünde mi görmek için TOP görünümüne geç.",
             "svg": s["pim"]},
            {"t": "İki ayrı parça",
             "d": "Duvarla iki pimi seçip Group yap. Tabanla iki deliği seçip Group yap. Artık iki parçan var: "
                  "duvar ve taban.",
             "stuck": "Yanlış parçaları gruplarsan Ctrl + Z ile geri al.",
             "svg": s["ayir"]},
            {"t": "Uzun ömür: kalem oluğu",
             "d": "Box getir, Hole yap: 40, 8, yükseklik 4. 3 yukarı kaldır ve tabanın ön kenarına koy. Tabanla "
                  "birlikte seçip Group yap. Taban artık kalemleri de tutar.",
             "stuck": "Oluk tabanı delip geçtiyse yüksekliğini 3'ten başlattığına bak.",
             "svg": s["oluk"]},
            {"t": "Tak ve dene",
             "d": "Duvarı seç ve D tuşuna bas: duvar iner, pimler deliklere girer. Önden bak: duvar tabanın üstüne "
                  "oturdu mu?",
             "stuck": "Pimler deliğe denk gelmediyse duvarı yeniden kaldırıp TOP'tan bakarak hizala.",
             "svg": s["tak"]},
            {"t": "Tabloyu tamamla",
             "d": "Çevre tablona v2 sütununu ekle: az malzeme, sökülür, çok iş görür. Yanına bir cümle yaz: "
                  "duvar kırılırsa ne olur?",
             "stuck": "İpucu: duvar kırılırsa yalnız duvarı yeniden yapıp tabana takarız.",
             "svg": s["tablo"]},
        ],
        "video": "assets/tasarim-22-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 23
def _agac_ust(cx, cy, r, lw=3):
    return (f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="#86efac" stroke="#15803d" stroke-width="{lw}"/>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r * 0.25:.1f}" fill="#7c4a1e"/>')


def _sokak_ust(x0, y0, k=2.0, araba=True, gecit=False, kasis=False, agac=False, park=False, lw=3):
    """Üstten sokak: x 0-160 (yol boyu), y: evler 0-20, kaldırım 20-35, yol 35-75, kaldırım 75-90, otopark 90-110."""
    def r(xx, yy, w, h, f, c="#111", extra=""):
        return (f'<rect x="{x0 + xx * k:.1f}" y="{y0 + yy * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"{extra}/>')
    s = r(0, 35, 160, 40, "#6b7280") + r(0, 20, 160, 15, "#e5e7eb") + r(0, 75, 160, 15, "#e5e7eb")
    s += "".join(f'<line x1="{x0 + xx * k:.1f}" y1="{y0 + 55 * k:.1f}" x2="{x0 + (xx + 10) * k:.1f}" y2="{y0 + 55 * k:.1f}" '
                 f'stroke="#fff" stroke-width="{max(2, k):.1f}"/>' for xx in range(5, 100, 20))
    s += r(20, 0, 30, 20, "#fde68a") + r(70, 0, 30, 20, "#fecaca")
    s += r(90, 90, 60, 20, "#bbf7d0" if park else "#9ca3af", "#15803d" if park else "#111")
    if araba:
        s += r(60, 23.5, 16, 8, "#dc2626") + r(110, 78.5, 16, 8, "#2563eb")
    if gecit:
        s += "".join(r(120, yy, 16, 4, "#fff", "#d1d5db") for yy in (37, 45, 53, 61, 69))
    if kasis:
        s += r(106, 35, 4, 40, "#facc15", "#a16207") + r(146, 35, 4, 40, "#facc15", "#a16207")
    if agac:
        s += "".join(_agac_ust(x0 + xx * k, y0 + 27.5 * k, 6 * k, lw) for xx in (15, 45, 75, 105))
        s += "".join(_agac_ust(x0 + xx * k, y0 + 82.5 * k, 6 * k, lw) for xx in (15, 45, 75))
    if park:
        s += r(96, 95, 12, 4, "#a16207") + r(118, 93, 14, 14, "#fde047", "#a16207")
        s += _agac_ust(x0 + 142 * k, y0 + 100 * k, 6 * k, lw)
    return s


def _sokak_yan_cocuk(x, yb, s=1.0, col="#111"):
    return _insan(x, yb, 0.9 * s, col, 5)


SVG["sokak_soru"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Arabaların kaldırımda durduğu, geçidi olmayan bir sokak">'
    + _sokak_ust(75, 5, 2.0)
    + _t(40, 120, "?", 40, "#dc2626", True) + _t(430, 120, "?", 40, "#dc2626", True)
    + '</svg>')

SVG["cocuk_dostu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ağaçlı, geçitli ve parklı çocuk dostu sokak">'
    + _sokak_ust(75, 5, 2.0, False, True, True, True, True)
    + '</svg>')

SVG["guvenli_yol"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yaya geçidi ve iki yanında yavaşlatma kasisi">'
    + '<rect x="20" y="60" width="430" height="110" fill="#6b7280" stroke="#111" stroke-width="3"/>'
    + "".join(f'<rect x="205" y="{66 + i * 21}" width="60" height="12" fill="#fff"/>' for i in range(5))
    + '<rect x="150" y="60" width="14" height="110" fill="#facc15" stroke="#a16207" stroke-width="3"/>'
    + '<rect x="306" y="60" width="14" height="110" fill="#facc15" stroke="#a16207" stroke-width="3"/>'
    + _t(235, 40, "yaya geçidi", 18, "#111", True) + _t(157, 200, "kasis", 16, "#a16207", True)
    + _t(313, 200, "kasis", 16, "#a16207", True)
    + '<rect x="45" y="100" width="56" height="28" rx="6" fill="#dc2626" stroke="#111" stroke-width="3"/>'
    + _t(73, 152, "yavaş", 15, "#fff", True)
    + '</svg>')

SVG["oyun_yesil"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ağaçlı, banklı ve kum havuzlu küçük bir park">'
    + '<rect x="40" y="30" width="390" height="170" rx="16" fill="#dcfce7" stroke="#15803d" stroke-width="4"/>'
    + _agac_ust(95, 80, 30) + _agac_ust(380, 80, 30) + _agac_ust(95, 160, 26)
    + '<rect x="270" y="130" width="80" height="50" fill="#fde047" stroke="#a16207" stroke-width="4"/>'
    + '<rect x="170" y="70" width="80" height="18" fill="#a16207" stroke="#111" stroke-width="3"/>'
    + _t(210, 110, "bank", 15, "#111", True) + _t(310, 160, "kum", 15, "#111", True)
    + '</svg>')

SVG["cocuga_sor"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Çocuklar fikirlerini söylüyor">'
    + _insan(110, 215, 1.0, "#111", 5) + _insan(235, 215, 1.0, "#2563eb", 5) + _insan(360, 215, 1.0, "#16a34a", 5)
    + _balon(20, 15, 150, 60, 100, 110, "#111", 3) + _t(95, 52, "geçit olsun", 16, "#111", True)
    + _balon(160, 15, 150, 60, 230, 110, "#2563eb", 3) + _t(235, 52, "ağaç olsun", 16, "#2563eb", True)
    + _balon(300, 15, 150, 60, 360, 110, "#16a34a", 3) + _t(375, 52, "park olsun", 16, "#16a34a", True)
    + '</svg>')

SVG["sokak_v1"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sokağın ilk sürümü: arabalar kaldırımda">'
    + _sokak_ust(75, 5, 2.0)
    + _t(40, 60, "ev", 16, "#7d746a", True) + _t(40, 125, "yol", 16, "#7d746a", True)
    + _t(430, 210, "otopark", 15, "#7d746a", True)
    + '</svg>')

SVG["sokak_v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sokağın çocuk dostu ikinci sürümü">'
    + _sokak_ust(75, 5, 2.0, False, True, True, True, True)
    + _t(430, 210, "park", 15, "#15803d", True) + _t(430, 120, "geçit", 15, "#111", True)
    + '</svg>')


def _s23(svg, box, grid, HANDLE, _ust):
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    U = lambda etiket, ek="", **kw: _ust(_sokak_ust(150, 40, 2.0, **kw) + ek, etiket)
    tablo = lambda v2: svg(
        '<rect x="30" y="20" width="580" height="300" fill="none" stroke="#111" stroke-width="6"/>'
        '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/>'
        '<line x1="440" y1="20" x2="440" y2="320" stroke="#111" stroke-width="3"/>'
        '<line x1="525" y1="20" x2="525" y2="320" stroke="#111" stroke-width="3"/>' +
        _t(235, 58, "Çocuk gözüyle", 20, "#111", True) + _t(482, 58, "v1", 20, "#111", True) +
        _t(567, 58, "v2", 20, "#111", True) +
        "".join(_t(48, 120 + i * 60, n, 17, "#111", False, "start") + _t(482, 124 + i * 60, "✗", 26, "#dc2626", True) +
                (_t(567, 124 + i * 60, "✓", 26, "#16a34a", True) if v2 else "")
                for i, n in enumerate(("Karşıya güvenle geçebilir miyim?", "Kaldırımda rahat yürüyebilir miyim?",
                                       "Arabalar yavaş mı gidiyor?", "Oynayacak, dinlenecek yer var mı?"))),
        alt="Çocuk gözüyle tablo")
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "yol": _ust(f'<rect x="150" y="110" width="320" height="80" fill="#6b7280" stroke="#111" stroke-width="3"/>' +
                    _t(310, 90, "Box 160 × 40 × 1", 22, "#111", True), "yol: koyu gri"),
        "kaldirim": _ust(f'<rect x="150" y="110" width="320" height="80" fill="#6b7280" stroke="#111" stroke-width="3"/>'
                         f'<rect x="150" y="80" width="320" height="30" fill="#e5e7eb" stroke="#111" stroke-width="3"/>'
                         f'<rect x="150" y="190" width="320" height="30" fill="#e5e7eb" stroke="#111" stroke-width="3"/>' +
                         _t(310, 60, "2 × Box 160 × 15 × 3", 22, "#111", True), "kaldırımlar: açık gri"),
        "ev_araba": U("evler, otopark ve kaldırımda arabalar", araba=True),
        "cocuk_gozu": tablo(False),
        "kopya": _ust(_sokak_ust(150, 150, 1.0) + _sokak_ust(150, 20, 1.0) +
                      _t(430, 75, "kopya", 20, "#0e7490", True) + _t(430, 100, "Shift + ↑ (15 kez)", 18, "#111", True) +
                      _t(430, 210, "v1", 20, "#b45309", True), "kopya 150 yukarıda"),
        "temizle": U("kaldırımı arabalardan temizle", _t(340, 280, "seç + Delete", 20, "#dc2626", True), araba=False),
        "gecit": U("yaya geçidi: Ctrl + D ile tekrarla", araba=False, gecit=True),
        "kasis": U("geçidin iki yanına kasis", araba=False, gecit=True, kasis=True),
        "agac": U("kaldırımlara ağaç", araba=False, gecit=True, kasis=True, agac=True),
        "park": U("otopark yerine park", araba=False, gecit=True, kasis=True, agac=True, park=True),
        "tablo": tablo(True),
    }


def _ses23():
    return {"tasarim-23": {
        "course": "tasarim", "no": 23,
        "title": "Çocuk Dostu Şehir Tasarımı",
        "aim": "Bir sokağa çocuk gözüyle bakıp güvenlik, oyun ve yeşil alan ihtiyaçlarını fark etmek; Tinkercad'de "
               "arabaların öncelikli olduğu bir sokağı yaya geçidi, kasis, ağaç ve parkla çocuk dostu hâle getirmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "backup": "Tinkercad açılmazsa sokak A4'e üstten çizilir: önce arabaların kaldırımda olduğu hâli, sonra geçit, "
                  "kasis, ağaç ve parklı hâli. Çocuk gözüyle tablosu aynen doldurulur.",
        "notebook": {
            "kazanim": "Bir sokağı çocukların güvenliği, oyunu ve yeşil alan ihtiyacı açısından değerlendirir. "
                       "Sokağı çocuk dostu yapacak değişiklikler tasarlar.",
            "etkinlik": "Çocuk dostu şehir, güvenli yol, oyun ve yeşil alan konuşuldu. Tinkercad'de bir sokak modeli "
                        "kuruldu ve yaya geçidi, kasis, ağaç ve parkla çocuk dostu yapıldı.",
        },
        "yol": ("4. yılda öğrenci büyük projesini kendi mahallesi ya da okulu için seçebilir. Bugün bir yeri "
                "kullanıcı gözüyle inceleyip değiştirmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Sokağında güvenle yürüyebiliyor musun?",
             "lead": "Bazı sokaklarda arabalar hızlı gider, kaldırıma park eder, karşıya geçecek yer yoktur. "
                     "Oynayacak bir köşe de bulunmaz.",
             "question": "Bir sokak çocuklar için nasıl daha iyi olur?",
             "link": "Geçen hafta ürünü doğa için tasarladık. Bugün daha büyük bir şeyi, bir sokağı çocuklar için "
                     "tasarlayacağız.",
             "svg": SVG["sokak_soru"]},
            {"kind": "kavram", "no": 1, "name": "Çocuk Dostu Şehir",
             "definition": "Çocuk dostu şehir, çocukların güvenle yürüyebildiği, oynayabildiği ve fikirlerinin "
                           "sorulduğu şehirdir. Çocuklar için güvenli bir sokak herkes için güvenlidir.",
             "examples": ["Okula yürüyerek gidebilmek için güvenli kaldırım ve geçitler.",
                          "Evlerin yakınında oyun alanları ve ağaçlar."],
             "ask": "Mahallende seni en çok mutlu eden yer neresi?", "svg": SVG["cocuk_dostu"]},
            {"kind": "kavram", "no": 2, "name": "Güvenli Yol",
             "definition": "Yayaların güvenle yürüyüp karşıya geçebildiği yoldur. Yaya geçidi geçilecek yeri gösterir, "
                           "kasis arabaları yavaşlatır, boş kaldırım yürümeyi kolaylaştırır.",
             "examples": ["Okul önlerinde arabaları yavaşlatan kasisler olur.",
                          "Kaldırıma park eden araba, bebek arabalı annenin de yolunu kapatır."],
             "ask": "Okul yolunda seni zorlayan bir yer var mı?", "svg": SVG["guvenli_yol"]},
            {"kind": "kavram", "no": 3, "name": "Oyun ve Yeşil Alan",
             "definition": "Çocuklar oynamak, koşmak, dinlenmek için yere ihtiyaç duyar. Ağaçlar gölge yapar, havayı "
                           "temizler; parklar herkesi buluşturur.",
             "examples": ["Bir otopark küçük bir parka dönüşebilir.",
                          "Kaldırım ağaçları yazın yolu serinletir."],
             "ask": "Sokağında bir ağaç daha olsa nereye dikerdin?", "svg": SVG["oyun_yesil"]},
            {"kind": "kavram", "no": 4, "name": "Çocuğa Sor",
             "definition": "Şehri tasarlarken onu kullanan çocukların da fikri alınır. Çocuklar yetişkinlerin "
                           "fark etmediği sorunları görebilir.",
             "examples": ["Çocuklar, yetişkinlerin göremediği alçak engelleri fark eder.",
                          "Okul yolunu çizip tehlikeli yerleri işaretleyen bir sınıf, belediyeye fikir verebilir."],
             "ask": "Belediye başkanı olsan sokağında ilk neyi değiştirirdin?", "svg": SVG["cocuga_sor"]},
            {"kind": "video", "title": "Mahallemizin Sokağı",
             "note": "İzlerken bakın: Efe ve arkadaşları sokakta hangi sorunları gördü, ne önerdiler?",
             "ask": "Sokak çocuk dostu olunca kimler sevindi?"},
            {"kind": "gorev", "no": 1, "title": "v1: Bugünkü Sokak",
             "steps": ["Yol: Box 160 × 40 × 1, koyu gri.",
                       "İki kaldırım: Box 160 × 15 × 3, yolun iki yanına.",
                       "İki ev, bir otopark ve kaldırıma park etmiş iki araba ekle.",
                       "A4'e çocuk gözüyle tablosunu çiz, v1 için ✓ ya da ✗ koy.",
                       "Her ✗ için bir çözüm fikri yaz."],
             "svg": SVG["sokak_v1"],
             "note": "Sokağa üstten (TOP) bakmak işini kolaylaştırır."},
            {"kind": "gorev", "no": 2, "title": "v2: Çocuk Dostu Sokak",
             "steps": ["v1'i kopyala, 150 yukarı taşı; kaldırımdaki arabaları sil.",
                       "Yaya geçidi: Box 16 × 4 × 1,2 beyaz; Ctrl + D ile tekrarla.",
                       "Geçidin iki yanına kasis: Box 4 × 40 × 2, sarı.",
                       "Kaldırımlara ağaç: Cylinder gövde + Sphere tepe, Group.",
                       "Otoparkı parka çevir: yeşil zemin, bank, kum havuzu."],
             "svg": SVG["sokak_v2"],
             "note": "Ctrl + D'ye ikinci kez basınca Tinkercad son kaydırmayı tekrar eder: çizgiler eşit aralıklı olur."},
            {"kind": "kontrol",
             "items": ["Çocuk dostu şehrin ne olduğunu anlatabiliyorum.",
                       "Sokağıma yaya geçidi ve kasis ekledim.",
                       "Kaldırımları boşaltıp ağaç diktim.",
                       "Otoparkı parka çevirdim, tabloda hepsi ✓."],
             "extra": "Erken bitirdiysen: parka bir kaydırak ya da salıncak çerçevesi yap; yalnız Box'larla."},
            {"kind": "gunluk",
             "question": "Okul yolunda değiştirmek istediğin bir yer var mı? Ne yapardın?",
             "closing": "Son söz: çocuklar için güvenli sokak, herkes için güvenlidir."},
        ],
        "kahoot": {"title": "Oturum 23 - Çocuk Dostu Şehir", "count": 20, "url": "https://create.kahoot.it/creator/e7fddf74-030f-4cd7-9b56-3731dcc7a959"},
        "video": "assets/tasarim-23-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr23(svg, box, grid, HANDLE, _ust):
    s = _s23(svg, box, grid, HANDLE, _ust)
    return {"tasarim-23": {
        "title": "Tinkercad'de Çocuk Dostu Sokak",
        "intro": "Önce bugünkü gibi bir sokak yapacaksın: arabalar kaldırımda, geçit yok, park yok. Sonra sokağa "
                 "çocuk gözüyle bakıp onu çocuk dostu yapacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Karşına kareli zemin gelecek. Küpte TOP yüzüne tıkla, üstten bak.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Yol",
             "d": "Box getir: 160, 40, yükseklik 1. Koyu gri yap. Bu sokağın araba yolu.",
             "stuck": "Yol ekrana sığmıyorsa fare tekeriyle uzaklaş.",
             "svg": s["yol"]},
            {"t": "Kaldırımlar",
             "d": "Box getir: 160, 15, yükseklik 3. Açık gri yap, yolun bir kenarına değecek şekilde koy. Ctrl + D ile "
                  "kopyala ve yolun öbür kenarına koy.",
             "stuck": "Kaldırım yola tam değmiyorsa ikisini seçip Align ile kenarları hizala.",
             "svg": s["kaldirim"]},
            {"t": "Evler, otopark, arabalar",
             "d": "Bir kaldırımın arkasına iki ev koy: Box 30, 20, yükseklik 30. Öbür kaldırımın arkasına otopark: Box "
                  "60, 20, yükseklik 1, gri. İki araba yap: Box 16, 8, yükseklik 6; ikisini de kaldırımın üstüne koy.",
             "stuck": "Arabalar kaldırıma gömüldüyse siyah koniyle 3 yukarı kaldır.",
             "svg": s["ev_araba"]},
            {"t": "Çocuk gözüyle bak",
             "d": "A4'e tablo çiz. Dört soru: Karşıya güvenle geçebilir miyim? Kaldırımda rahat yürüyebilir miyim? "
                  "Arabalar yavaş mı gidiyor? Oynayacak, dinlenecek yer var mı? v1 için ✓ ya da ✗ koy.",
             "stuck": "Kendini 10 yaşında, okula yürüyen biri gibi düşün.",
             "svg": s["cocuk_gozu"]},
            {"t": "Kopyala",
             "d": "Ctrl + A ile hepsini seç, Ctrl + D ile kopyala. Shift'e basılı tutup yukarı oka 15 kez bas: kopya "
                  "150 yukarı gider. Alttaki v1 olduğu gibi kalsın.",
             "stuck": "Ctrl + A çalışmazsa önce boş zemine bir kez tıkla.",
             "svg": s["kopya"]},
            {"t": "Kaldırımı temizle",
             "d": "Kopyada kaldırımdaki iki arabayı tek tek seç ve Delete tuşuna bas. Kaldırım yayalara kaldı.",
             "stuck": "Yanlış şeyi sildiysen Ctrl + Z ile geri al.",
             "svg": s["temizle"]},
            {"t": "Yaya geçidi",
             "d": "Box getir: 16, 4, yükseklik 1,2; beyaz yap, yolun bir ucuna yakın, kaldırım kenarına koy. Ctrl + D "
                  "ile kopyala, yukarı ok tuşuna 8 kez basarak kopyayı yolun karşısına doğru 8 kaydır. Sonra Ctrl + D'ye "
                  "üç kez daha bas: Tinkercad aynı kaydırmayı tekrarlar, çizgiler eşit aralıkla dizilir.",
             "stuck": "Ctrl + D tekrarı çalışmazsa ilk kopyayı taşıdıktan hemen sonra başka bir şeye tıklamadan bas.",
             "svg": s["gecit"]},
            {"t": "Kasis",
             "d": "Box getir: 4, 40, yükseklik 2; sarı yap. Geçidin bir yanına, yolun enine koy. Ctrl + D ile kopyala, "
                  "geçidin öbür yanına koy. Arabalar geçide yaklaşırken yavaşlar.",
             "stuck": "Kasis yolun dışına taşıyorsa uzunluğunun 40 olduğuna bak.",
             "svg": s["kasis"]},
            {"t": "Ağaçlar",
             "d": "Gövde: Cylinder 3, 3, yükseklik 10, kahverengi. Tepe: Sphere 12, 12, 12, yeşil, 10 yukarı. İkisini "
                  "Group yap, 3 yukarı kaldırıp kaldırıma koy. Ctrl + D ile kopyala, Shift + sağ ok ile 30 sağa kaydır (3 kez), sonra Ctrl + D ile tekrarla.",
             "stuck": "Sphere bulamazsan sağdaki listede top şeklindedir; arama kutusuna Sphere yazabilirsin.",
             "svg": s["agac"]},
            {"t": "Otoparktan park",
             "d": "Otoparkı seç, yeşil yap. Üstüne bir bank: Box 12, 4, yükseklik 4, kahverengi. Bir kum havuzu: Box "
                  "16, 16, yükseklik 2, sarı. Bir ağacı Ctrl + D ile kopyalayıp parka taşı.",
             "stuck": "Bank otoparkın içine gömüldüyse 1 yukarı kaldır.",
             "svg": s["park"]},
            {"t": "Yeniden çocuk gözüyle",
             "d": "Tablona v2 sütununu ekle ve dört soruyu yeniden sor. Hâlâ ✗ olan varsa onun için bir değişiklik "
                  "daha yap.",
             "stuck": "Her soruyu v2'deki bir parçayla eşleştir: geçit, kasis, boş kaldırım, park.",
             "svg": s["tablo"]},
        ],
        "video": "assets/tasarim-23-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 24
_SIRA_V1 = [(30, 45), (70, 45), (110, 45), (30, 75), (70, 75), (110, 75)]
_SIRA_V2 = [(15, 45), (35, 45), (15, 57), (35, 57), (70, 45), (70, 57)]


def _sinif_ust(x0, y0, k=2.0, grup=False, okuma=False, bitki=False, atolye=False, lw=3):
    """Üstten sınıf: zemin 160 × 120; tahta üstte, sıralar 20 × 12."""
    def r(xx, yy, w, h, f, c="#111", rx=0):
        return (f'<rect x="{x0 + xx * k:.1f}" y="{y0 + yy * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'rx="{rx * k:.1f}" fill="{f}" stroke="{c}" stroke-width="{lw}"/>')

    def c(cx, cy, rr, f, col="#111"):
        return (f'<circle cx="{x0 + cx * k:.1f}" cy="{y0 + cy * k:.1f}" r="{rr * k:.1f}" fill="{f}" '
                f'stroke="{col}" stroke-width="{lw}"/>')
    s = r(0, 0, 160, 120, "#fafaf9", "#78716c")
    s += r(50, 0, 60, 4, "#166534") + r(120, 10, 30, 15, "#a16207")
    for xx, yy in (_SIRA_V2 if grup else _SIRA_V1):
        s += r(xx, yy, 20, 12, "#fde68a")
    if okuma:
        s += c(130, 95, 18, "#bfdbfe", "#1d4ed8") + c(122, 92, 5, "#fde047", "#a16207") + c(138, 99, 5, "#fde047", "#a16207")
        s += r(115, 114, 30, 6, "#a16207")
    if bitki:
        for yy in (82, 97, 112):
            s += c(8, yy, 4, "#d6d3d1", "#78716c") + c(8, yy, 3, "#86efac", "#15803d")
    if atolye:
        s += r(40, 92, 40, 20, "#fed7aa", "#c2410c")
    return s


SVG["gelecek_okul"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bugünkü sıra düzeniyle ve köşeli geleceğin sınıfı">'
    + _sinif_ust(20, 30, 1.25) + _t(120, 22, "bugün", 17, "#7d746a", True)
    + _ok(222, 105, 248, 105, "#7d746a", 4)
    + _sinif_ust(250, 30, 1.25, True, True, True, True) + _t(350, 22, "gelecek?", 17, "#16a34a", True)
    + '</svg>')

SVG["hayal_ihtiyac"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Hayalden nedenini sorarak ihtiyaca ulaşmak">'
    + _t(100, 34, "HAYAL", 19, "#7c3aed", True) + _t(370, 34, "İHTİYAÇ", 19, "#16a34a", True)
    + "".join(f'<rect x="15" y="{48 + i * 58}" width="170" height="44" rx="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="3"/>'
              + _t(100, 76 + i * 58, a, 15, "#111", True)
              + _ok(192, 70 + i * 58, 268, 70 + i * 58, "#7d746a", 4) + _t(230, 62 + i * 58, "neden?", 13, "#dc2626", True)
              + f'<rect x="275" y="{48 + i * 58}" width="180" height="44" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/>'
              + _t(365, 76 + i * 58, b, 15, "#111", True)
              for i, (a, b) in enumerate((("uçan sıra", "daha çok yer"), ("robot öğretmen", "herkese yardım"),
                                          ("orman sınıf", "doğayı görmek"))))
    + '</svg>')

SVG["esnek_sinif"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Aynı sıralar sıra düzeninde ve grup düzeninde">'
    + "".join(f'<rect x="{30 + (i % 3) * 52}" y="{60 + (i // 3) * 50}" width="40" height="26" fill="#fde68a" stroke="#111" stroke-width="3"/>'
              for i in range(6))
    + _t(105, 40, "sınav, ders", 16, "#7d746a", True)
    + _ok(205, 110, 255, 110, "#7d746a", 4)
    + "".join(f'<rect x="{x}" y="{y}" width="40" height="26" fill="#fde68a" stroke="#111" stroke-width="3"/>'
              for x, y in ((280, 70), (320, 70), (280, 96), (320, 96), (385, 70), (385, 96)))
    + _t(350, 40, "grup çalışması", 16, "#16a34a", True)
    + _t(235, 205, "masalar işe göre yer değiştirir", 15, "#111", True)
    + '</svg>')

SVG["ogrenme_koseleri"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Okuma köşesi, proje masası ve sessiz köşe">'
    + '<circle cx="90" cy="110" r="55" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="4"/>'
    + '<circle cx="75" cy="100" r="14" fill="#fde047" stroke="#a16207" stroke-width="3"/>'
    + '<circle cx="108" cy="122" r="14" fill="#fde047" stroke="#a16207" stroke-width="3"/>'
    + '<rect x="185" y="70" width="110" height="70" fill="#fed7aa" stroke="#c2410c" stroke-width="4"/>'
    + '<rect x="340" y="75" width="100" height="60" rx="10" fill="#e9d5ff" stroke="#7c3aed" stroke-width="4"/>'
    + _t(90, 195, "okuma köşesi", 16, "#1d4ed8", True) + _t(240, 195, "proje masası", 16, "#c2410c", True)
    + _t(390, 195, "sessiz köşe", 16, "#7c3aed", True)
    + '</svg>')

SVG["doga_isik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Büyük pencereli, bitkili, aydınlık bir sınıf duvarı">'
    + '<rect x="30" y="30" width="410" height="170" fill="#fafaf9" stroke="#78716c" stroke-width="4"/>'
    + '<rect x="70" y="55" width="150" height="90" fill="#e0f2fe" stroke="#0e7490" stroke-width="4"/>'
    + '<line x1="145" y1="55" x2="145" y2="145" stroke="#0e7490" stroke-width="3"/>'
    + '<rect x="250" y="55" width="150" height="90" fill="#e0f2fe" stroke="#0e7490" stroke-width="4"/>'
    + '<line x1="325" y1="55" x2="325" y2="145" stroke="#0e7490" stroke-width="3"/>'
    + '<circle cx="410" cy="40" r="18" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>'
    + "".join(f'<rect x="{x - 12}" y="170" width="24" height="26" fill="#d6d3d1" stroke="#78716c" stroke-width="3"/>'
              f'<circle cx="{x}" cy="160" r="16" fill="#86efac" stroke="#15803d" stroke-width="3"/>' for x in (100, 235, 370))
    + '</svg>')

SVG["sinif_v1"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bugünkü sınıf: sıra sıra masalar, önde tahta">'
    + _sinif_ust(70, 15, 1.55)
    + _t(40, 25, "tahta", 15, "#166534", True) + _t(370, 45, "öğretmen", 14, "#a16207", True)
    + '</svg>')

SVG["sinif_v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Geleceğin sınıfı: grup masaları, okuma köşesi, bitkiler, proje masası">'
    + _sinif_ust(70, 15, 1.55, True, True, True, True)
    + _t(365, 165, "okuma", 14, "#1d4ed8", True) + _t(40, 165, "bitki", 14, "#15803d", True)
    + _t(163, 222, "proje masası", 14, "#c2410c", True)
    + '</svg>')


def _s24(svg, box, grid, HANDLE, _ust):
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    U = lambda etiket, ek="", **kw: _ust(_sinif_ust(160, 25, 2.0, **kw) + ek, etiket)
    tablo = lambda v2: svg(
        '<rect x="30" y="20" width="580" height="300" fill="none" stroke="#111" stroke-width="6"/>'
        '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/>'
        '<line x1="440" y1="20" x2="440" y2="320" stroke="#111" stroke-width="3"/>'
        '<line x1="525" y1="20" x2="525" y2="320" stroke="#111" stroke-width="3"/>' +
        _t(235, 58, "Bu sınıfta...", 20, "#111", True) + _t(482, 58, "v1", 20, "#111", True) +
        _t(567, 58, "v2", 20, "#111", True) +
        "".join(_t(48, 120 + i * 60, n, 17, "#111", False, "start") + _t(482, 124 + i * 60, "✗", 26, "#dc2626", True) +
                (_t(567, 124 + i * 60, "✓", 26, "#16a34a", True) if v2 else "")
                for i, n in enumerate(("grupla çalışabilir miyim?", "rahatça kitap okuyabilir miyim?",
                                       "proje yapacak yer var mı?", "doğadan bir parça var mı?"))),
        alt="İhtiyaç tablosu")
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "zemin": _ust(f'<rect x="160" y="25" width="320" height="240" fill="#fafaf9" stroke="#78716c" stroke-width="3"/>' +
                      _t(320, 150, "Box 160 × 120 × 2", 22, "#111", True), "sınıfın zemini"),
        "tahta": _ust(f'<rect x="160" y="25" width="320" height="240" fill="#fafaf9" stroke="#78716c" stroke-width="3"/>'
                      f'<rect x="260" y="25" width="120" height="8" fill="#166534" stroke="#111" stroke-width="3"/>'
                      f'<rect x="400" y="45" width="60" height="30" fill="#a16207" stroke="#111" stroke-width="3"/>' +
                      _t(300, 60, "tahta 60 × 4 × 30", 16, "#166534", True) + _t(430, 98, "öğretmen", 15, "#a16207", True) +
                      _t(430, 116, "masası", 15, "#a16207", True),
                      "tahta ve öğretmen masası"),
        "siralar": U("6 sıra: Ctrl + D ile tekrarla"),
        "ihtiyac": tablo(False),
        "kopya": _ust(_sinif_ust(100, 150, 1.0) + _sinif_ust(100, 15, 1.0) +
                      _t(400, 75, "kopya", 20, "#0e7490", True) + _t(400, 100, "Shift + ↑ (15 kez)", 18, "#111", True) +
                      _t(400, 210, "v1", 20, "#b45309", True), "kopya 150 yukarıda"),
        "grup": U("sıralardan grup masaları", grup=True),
        "okuma": U("okuma köşesi: halı, minder, kitaplık", grup=True, okuma=True),
        "bitki": U("pencere kenarına bitkiler", grup=True, okuma=True, bitki=True),
        "atolye": U("proje masası", grup=True, okuma=True, bitki=True, atolye=True),
        "grup2": U("Group (Multicolor)", '<rect x="150" y="15" width="340" height="260" fill="none" stroke="#0e7490" '
                   'stroke-width="4" stroke-dasharray="12 9"/>', grup=True, okuma=True, bitki=True, atolye=True),
        "tablo": tablo(True),
    }


def _ses24():
    return {"tasarim-24": {
        "course": "tasarim", "no": 24,
        "title": "Geleceğin Okulu Nasıl Olmalı?",
        "aim": "Geleceğin okulunu hayal edip her hayalin arkasındaki ihtiyacı bulmak; esnek sınıf, öğrenme köşeleri, "
               "doğa ve ışık fikirleriyle Tinkercad'de bugünkü bir sınıfı geleceğin sınıfına dönüştürmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Miro panosu yerine hayaller ve ihtiyaçlar A4'e yazılır; geleceğin sınıfı "
                    "Tinkercad'de üstten bir plan olarak tasarlanır.",
        "backup": "Tinkercad açılmazsa sınıf A4'e üstten çizilir: önce bugünkü sıra düzeni, sonra grup masaları, okuma "
                  "köşesi, bitkiler ve proje masası. İhtiyaç tablosu aynen doldurulur.",
        "notebook": {
            "kazanim": "Bir hayalin arkasındaki ihtiyacı bulur. Okulun bir bölümünü öğrencilerin ihtiyaçlarına göre "
                       "yeniden tasarlar.",
            "etkinlik": "Hayal ve ihtiyaç, esnek sınıf, öğrenme köşeleri, doğa ve ışık konuşuldu. Tinkercad'de bugünkü "
                        "sınıf planı geleceğin sınıfına dönüştürüldü.",
        },
        "yol": ("4. yılda öğrenci büyük projesinde önce hayal kuracak, sonra hayalini gerçek bir ihtiyaca "
                "bağlayacak. Bugün “neden?” diye sorarak hayalden ihtiyaca gitmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "20 yıl sonra okullar nasıl olacak?",
             "lead": "Belki uçan sıralar, belki robot yardımcılar, belki ağaçların arasında dersler... Hayal etmek "
                     "serbest. Ama iyi bir tasarım, hayalin arkasındaki ihtiyacı da bulur.",
             "question": "Senin hayalindeki okul neye benziyor?",
             "link": "Geçen hafta bir sokağı çocuklar için tasarladık. Bugün her gün içinde olduğumuz yeri, okulu "
                     "tasarlayacağız.",
             "svg": SVG["gelecek_okul"]},
            {"kind": "kavram", "no": 1, "name": "Hayal ve İhtiyaç",
             "definition": "Geleceği tasarlarken önce hayal ederiz, sonra “neden?” diye sorup hayalin arkasındaki "
                           "ihtiyacı buluruz. İhtiyacı bulunca onu bugün de karşılayabiliriz.",
             "examples": ["“Uçan sıra” hayalinin arkasında “sınıfta daha çok yer olsun” ihtiyacı vardır.",
                          "“Orman sınıf” hayalinin arkasında “doğayı görmek” ihtiyacı vardır."],
             "ask": "Okulla ilgili bir hayalin var mı? Neden onu istiyorsun?", "svg": SVG["hayal_ihtiyac"]},
            {"kind": "kavram", "no": 2, "name": "Esnek Sınıf",
             "definition": "Esnek sınıf, farklı işler için şekil değiştirebilen sınıftır. Masalar ders için sıra sıra, "
                           "grup çalışması için ada ada dizilebilir.",
             "examples": ["Tekerlekli masalar birkaç saniyede yer değiştirir.",
                          "Katlanır sandalyeler toplanınca sınıfta oyun ya da sahne için yer açılır."],
             "ask": "Sınıfımızda masaları değiştirebilsek ne yapardık?", "svg": SVG["esnek_sinif"]},
            {"kind": "kavram", "no": 3, "name": "Öğrenme Köşeleri",
             "definition": "Herkes aynı şekilde öğrenmez. Okuma köşesi, proje masası, sessiz köşe gibi alanlar "
                           "farklı işlere ve farklı öğrencilere uygun yer açar.",
             "examples": ["Okuma köşesinde halı ve minderle rahatça kitap okunur.",
                          "Proje masasında birlikte bir şey yapılır, kesilir, yapıştırılır."],
             "ask": "Sınıfta bir köşe sana ait olsa nasıl bir köşe olurdu?", "svg": SVG["ogrenme_koseleri"]},
            {"kind": "kavram", "no": 4, "name": "Doğa ve Işık",
             "definition": "Aydınlık, havadar ve içinde doğadan bir parça olan sınıf daha rahattır. Pencereler, "
                           "bitkiler ve okul bahçesi bunu sağlar.",
             "examples": ["Pencere kenarındaki bitkileri sınıfça sulamak ve büyütmek.",
                          "Güzel havada dersin bir bölümünü okul bahçesinde yapmak."],
             "ask": "Sınıfımızda nereye bir bitki koyardın?", "svg": SVG["doga_isik"]},
            {"kind": "video", "title": "Sınıfımızın Hayali",
             "note": "İzlerken bakın: Zeynep'in sınıfı neler hayal etti, öğretmenleri hangi soruyu sordu?",
             "ask": "Hayallerin arkasındaki ihtiyaçlar nelerdi?"},
            {"kind": "gorev", "no": 1, "title": "v1: Bugünkü Sınıf",
             "steps": ["Zemin: Box 160 × 120 × 2.",
                       "Tahta: Box 60 × 4 × 30; öğretmen masası: Box 30 × 15 × 10.",
                       "Sıra: Box 20 × 12 × 10; Ctrl + D tekrarıyla iki sıra hâlinde 6 tane.",
                       "A4'e ihtiyaç tablosu çiz: bu sınıfta neler yapabiliyorum?",
                       "Her ✗ için bir hayal ve onun ihtiyacını yaz."],
             "svg": SVG["sinif_v1"],
             "note": "Sınıfa üstten (TOP) bakarak çalış."},
            {"kind": "gorev", "no": 2, "title": "v2: Geleceğin Sınıfı",
             "steps": ["v1'i kopyala, 150 yukarı taşı.",
                       "Sıraları 4'lü ve 2'li grup masası yap.",
                       "Okuma köşesi: halı, iki minder, kitaplık.",
                       "Pencere kenarına bitkiler, ortaya bir proje masası.",
                       "Group yap, ihtiyaç tablosuna v2'yi işaretle."],
             "svg": SVG["sinif_v2"],
             "note": "Her yeni köşe tablodaki bir ihtiyacı karşılamalı."},
            {"kind": "kontrol",
             "items": ["Bir hayalin arkasındaki ihtiyacı söyleyebiliyorum.",
                       "Sıraları grup masasına dönüştürdüm.",
                       "Okuma köşesi, bitkiler ve proje masası ekledim.",
                       "İhtiyaç tablomda v2 için hepsi ✓."],
             "extra": "Erken bitirdiysen: sınıfa bir sessiz köşe ya da küçük bir sahne ekle; hangi ihtiyacı "
                      "karşıladığını tabloya yaz."},
            {"kind": "gunluk",
             "question": "Geleceğin okulunda olmasını en çok istediğin şey ne? Hangi ihtiyacını karşılar?",
             "closing": "Son söz: hayal et, nedenini sor, tasarla."},
        ],
        "kahoot": {"title": "Oturum 24 - Geleceğin Okulu", "count": 20, "url": "https://create.kahoot.it/creator/b5b142c3-6b6a-4d52-89e7-827b5081abb4"},
        "video": "assets/tasarim-24-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr24(svg, box, grid, HANDLE, _ust):
    s = _s24(svg, box, grid, HANDLE, _ust)
    return {"tasarim-24": {
        "title": "Tinkercad'de Geleceğin Sınıfı",
        "intro": "Önce bugünkü gibi bir sınıf planı yapacaksın: sıra sıra masalar ve önde tahta. Sonra ihtiyaçları "
                 "düşünüp onu geleceğin sınıfına dönüştüreceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Küpte TOP yüzüne tıkla, üstten bak.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Sınıfın zemini",
             "d": "Box getir: 160, 120, yükseklik 2. Açık bir renk ver. Bu sınıfın tabanı.",
             "stuck": "Zemin ekrana sığmıyorsa fare tekeriyle uzaklaş.",
             "svg": s["zemin"]},
            {"t": "Tahta ve öğretmen masası",
             "d": "Tahta: Box 60, 4, yükseklik 30; koyu yeşil, zeminin üst kenarının ortasına. Öğretmen masası: Box 30, "
                  "15, yükseklik 10; kahverengi, tahtanın sağ önüne. İkisini 2 yukarı kaldır.",
             "stuck": "Parçalar zemine gömüldüyse siyah koniyle 2 yukarı kaldır.",
             "svg": s["tahta"]},
            {"t": "Sıralar",
             "d": "Box getir: 20, 12, yükseklik 10, sarı, 2 yukarı. Tahtanın karşısına koy. Ctrl + D ile kopyala, 40 "
                  "sağa kaydır, Ctrl + D ile tekrarla: üç sıra oldu. Üçünü seçip Ctrl + D, 30 aşağı kaydır: ikinci sıra.",
             "stuck": "Kaydırmak için Shift + ok tuşu her basışta 10 kaydırır.",
             "svg": s["siralar"]},
            {"t": "İhtiyaç tablosu",
             "d": "A4'e tablo çiz: Bu sınıfta grupla çalışabilir miyim? Rahatça kitap okuyabilir miyim? Proje yapacak "
                  "yer var mı? Doğadan bir parça var mı? v1 için ✓ ya da ✗ koy. Her ✗ için bir hayal ve nedenini yaz.",
             "stuck": "Hayalini yazınca “neden?” diye sor; cevabı ihtiyaçtır.",
             "svg": s["ihtiyac"]},
            {"t": "Kopyala",
             "d": "Ctrl + A ile hepsini seç, Ctrl + D ile kopyala. Shift'e basılı tutup yukarı oka 15 kez bas: kopya "
                  "150 yukarı gider. Alttaki v1 olduğu gibi kalsın.",
             "stuck": "Ctrl + A çalışmazsa önce boş zemine bir kez tıkla.",
             "svg": s["kopya"]},
            {"t": "Grup masaları",
             "d": "Kopyada sıraları taşı: dört sırayı ikişer ikişer karşılıklı birleştirip bir ada yap, kalan iki sırayı "
                  "da yan yana karşılıklı koy. Artık grup hâlinde çalışılabilir.",
             "stuck": "Sıralar birbirine tam değsin diye TOP'tan bakıp ok tuşlarıyla yanaştır.",
             "svg": s["grup"]},
            {"t": "Okuma köşesi",
             "d": "Halı: Cylinder 36, 36, yükseklik 1, mavi; sağ arka köşeye. İki minder: Cylinder 10, 10, yükseklik 4, "
                  "sarı, halının üstüne. Kitaplık: Box 30, 6, yükseklik 30, kahverengi, arka duvar kenarına.",
             "stuck": "Minderler halıya gömüldüyse 3 yukarı kaldır.",
             "svg": s["okuma"]},
            {"t": "Bitkiler",
             "d": "Saksı: Cylinder 8, 8, yükseklik 8, gri. Bitki: Sphere 10, 10, 10, yeşil, 8 yukarı. İkisini Group yap, "
                  "sol kenara (pencere tarafına) koy. Ctrl + D ile iki tane daha yap.",
             "stuck": "Sphere bulamazsan arama kutusuna Sphere yaz.",
             "svg": s["bitki"]},
            {"t": "Proje masası",
             "d": "Box getir: 40, 20, yükseklik 10, turuncu, 2 yukarı. Sınıfın ön ortasına koy. Burada birlikte "
                  "proje yapılır.",
             "stuck": "Masa başka bir şeye çarpıyorsa biraz kaydır; aralarda yürüyecek yer kalsın.",
             "svg": s["atolye"]},
            {"t": "Group",
             "d": "v2'nin bütün parçalarını seç, Group'a bas. Renkler kalsın diye Multicolor'u seç.",
             "stuck": "Bir parça seçime girmediyse Shift'e basılı tutup ona da tıkla.",
             "svg": s["grup2"]},
            {"t": "İhtiyaçlara bak",
             "d": "İhtiyaç tablona v2 sütununu ekle. Her ✓'nin yanına onu sağlayan köşeyi yaz: grup masası, okuma "
                  "köşesi, proje masası, bitkiler.",
             "stuck": "Hâlâ ✗ varsa onu karşılayacak bir köşe daha düşün.",
             "svg": s["tablo"]},
        ],
        "video": "assets/tasarim-24-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 25
def _durak_on(x0, yb, k=3.0, v2=False, cati=False, bank=False, panel=False, rampa=False, cop=False, lw=4):
    """Önden otobüs durağı. v1: tek direk + DURAK tabelası. v2: 2 yüksek platform (x 0-60) üstüne parçalar."""
    def r(xx, zz, w, h, f, c="#111", extra=""):
        return (f'<rect x="{x0 + xx * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"{extra}/>')
    if not v2:
        return (r(28.5, 0, 3, 50, "#9ca3af") + r(22, 42, 16, 10, "#1d4ed8")
                + _t(round(x0 + 30 * k, 1), round(yb - 45.5 * k, 1), "DURAK", round(3.2 * k, 1), "#fff", True))
    s = r(0, 0, 60, 2, "#d6d3d1")
    if panel:
        s += r(6, 2, 48, 30, "#e0f2fe", "#0e7490") + r(40, 12, 12, 16, "#fef08a", "#a16207")
    if cati:
        s += r(2, 2, 3, 40, "#9ca3af") + r(55, 2, 3, 40, "#9ca3af") + r(-2, 42, 64, 2, "#1d4ed8")
    if bank:
        s += r(12, 2, 30, 8, "#a16207")
    if rampa:
        s += (f'<polygon points="{x0 - 14 * k:.1f},{yb} {x0:.1f},{yb - 2 * k:.1f} {x0:.1f},{yb}" fill="#dcfce7" '
              f'stroke="#16a34a" stroke-width="{lw}"/>')
    if cop:
        s += r(64, 0, 6, 10, "#16a34a")
    return s


SVG["kucukcekmece"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="İlçemizde göl, deniz, okul, park ve durak">'
    + '<path d="M 20 195 q 60 -24 120 0 t 120 0 t 120 0 t 80 -8 L 460 225 L 20 225 Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3"/>'
    + '<rect x="40" y="70" width="70" height="70" fill="#fde68a" stroke="#111" stroke-width="4"/>'
    + '<path d="M 35 72 L 75 40 L 115 72 Z" fill="#fecaca" stroke="#111" stroke-width="4"/>'
    + _agac_ust(180, 110, 26) + _agac_ust(230, 125, 20)
    + _durak_on(310, 160, 1.6)
    + _t(75, 160, "okul", 15, "#111", True) + _t(205, 160, "park", 15, "#15803d", True)
    + _t(408, 150, "durak", 15, "#1d4ed8", True) + _t(240, 221, "göl ve deniz", 15, "#1d4ed8", True)
    + '</svg>')

SVG["yerel_tasarim"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Mahallesini en iyi orada yaşayan bilir">'
    + '<rect x="40" y="40" width="390" height="150" rx="16" fill="#f5f5f4" stroke="#78716c" stroke-width="4"/>'
    + "".join(f'<rect x="{x}" y="{y}" width="50" height="40" fill="{c}" stroke="#111" stroke-width="3"/>'
              for x, y, c in ((70, 70, "#fde68a"), (140, 70, "#fecaca"), (300, 70, "#bfdbfe"), (370, 70, "#fde68a"),
                              (70, 130, "#bbf7d0"), (370, 130, "#fecaca")))
    + _insan(235, 175, 0.9, "#2563eb", 5)
    + '<circle cx="235" cy="105" r="46" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="10 7"/>'
    + _t(235, 30, "burayı en iyi ben tanırım", 17, "#2563eb", True)
    + '</svg>')

SVG["sorun_avi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sorun avı notu: ne, nerede, kim, ne zaman">'
    + '<rect x="25" y="15" width="365" height="200" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>'
    + "".join(_t(45, 55 + i * 42, a, 17, "#dc2626", True, "start") + _t(165, 55 + i * 42, b, 16, "#111", False, "start")
              for i, (a, b) in enumerate((("Ne?", "durakta oturacak yer yok"), ("Nerede?", "okulun önündeki durak"),
                                          ("Kim?", "yaşlılar, çocuklar"), ("Ne zaman?", "her sabah, yağmurda"))))
    + '<circle cx="425" cy="60" r="22" fill="none" stroke="#111" stroke-width="5"/>'
    + '<line x1="441" y1="76" x2="462" y2="98" stroke="#111" stroke-width="7"/>'
    + '</svg>')

SVG["fikir_karti"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Fikir kartı: sorun, kullanıcı, fikir ve çizim">'
    + '<rect x="20" y="15" width="430" height="200" rx="12" fill="#fff" stroke="#111" stroke-width="5"/>'
    + '<line x1="250" y1="15" x2="250" y2="215" stroke="#111" stroke-width="3"/>'
    + _t(40, 50, "Sorun:", 16, "#dc2626", True, "start") + _t(40, 75, "oturacak yer yok", 15, "#111", False, "start")
    + _t(40, 110, "Kullanıcı:", 16, "#7c3aed", True, "start") + _t(40, 135, "yaşlılar, çocuklar", 15, "#111", False, "start")
    + _t(40, 170, "Fikrim:", 16, "#16a34a", True, "start") + _t(40, 195, "banklı, çatılı durak", 15, "#111", False, "start")
    + _t(350, 45, "Çizim", 16, "#7d746a", True)
    + _durak_on(272, 200, 2.4, True, True, True, False)
    + '</svg>')

SVG["etki_kolaylik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Fikirleri etki ve kolaylığa göre dört kutuya ayırmak">'
    + '<rect x="90" y="15" width="170" height="90" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
    + '<rect x="260" y="15" width="170" height="90" fill="#fef9c3" stroke="#a16207" stroke-width="4"/>'
    + '<rect x="90" y="105" width="170" height="90" fill="#f5f5f4" stroke="#78716c" stroke-width="4"/>'
    + '<rect x="260" y="105" width="170" height="90" fill="#fee2e2" stroke="#dc2626" stroke-width="4"/>'
    + _t(175, 66, "önce bunu yap", 16, "#16a34a", True) + _t(345, 66, "planla", 16, "#a16207", True)
    + _t(175, 156, "belki", 16, "#78716c", True) + _t(345, 156, "bekleyebilir", 16, "#dc2626", True)
    + _t(175, 218, "kolay", 15, "#111", True) + _t(345, 218, "zor", 15, "#111", True)
    + _t(50, 64, "çok", 15, "#111", True) + _t(50, 84, "kişiye", 15, "#111", True)
    + _t(50, 154, "az", 15, "#111", True) + _t(50, 174, "kişiye", 15, "#111", True)
    + '</svg>')

SVG["durak_v1"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bugünkü durak: yalnız bir direk ve tabela">'
    + '<line x1="40" y1="210" x2="430" y2="210" stroke="#8a8378" stroke-width="3"/>'
    + _durak_on(110, 210, 3.6) + _insan(330, 210, 1.0, "#111", 5)
    + _t(330, 85, "nerede oturayım?", 16, "#dc2626", True)
    + '</svg>')

SVG["durak_v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yeni durak: çatı, bank, bilgi panosu, rampa ve çöp kutusu">'
    + '<line x1="20" y1="215" x2="450" y2="215" stroke="#8a8378" stroke-width="3"/>'
    + _durak_on(110, 215, 3.6, True, True, True, True, True, True)
    + '</svg>')


def _s25(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    D = lambda **kw: _durak_on(250, 300, 3.6, True, **kw)
    kart = svg('<rect x="30" y="15" width="580" height="310" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>'
               '<line x1="330" y1="15" x2="330" y2="325" stroke="#111" stroke-width="3"/>' +
               _t(55, 60, "Sorun:", 20, "#dc2626", True, "start") + _t(55, 120, "Kim etkileniyor?", 20, "#7c3aed", True, "start") +
               _t(55, 180, "Nerede?", 20, "#0e7490", True, "start") + _t(55, 240, "Fikrim:", 20, "#16a34a", True, "start") +
               "".join(f'<line x1="55" y1="{y}" x2="305" y2="{y}" stroke="#cfc6b8" stroke-width="3"/>' for y in (85, 145, 205, 265, 300)) +
               _t(470, 55, "Çizim", 20, "#7d746a", True), alt="Fikir kartı")
    return {
        "ac": s13["ac"], "yeni": s13["yeni"],
        "sorun": kart,
        "v1": svg(G + _durak_on(300, 300, 4.0) + _t(150, 150, "Cylinder 3 × 3 × 50", 20, "#111", True) +
                  _t(150, 180, "tabela 16 × 2 × 10", 20, "#1d4ed8", True), alt="Bugünkü durak"),
        "zemin": svg(G + D() + _t(470, 240, "zemin 60 × 20 × 2", 20, "#111", True), alt="Durak zemini"),
        "cati": svg(G + D(cati=True) + _t(120, 150, "2 direk 3 × 3 × 40", 18, "#111", True) +
                    _t(120, 176, "çatı 64 × 24 × 2", 18, "#1d4ed8", True), alt="Çatı"),
        "bank": svg(G + D(cati=True, bank=True) + _t(120, 250, "bank 30 × 8 × 8", 18, "#a16207", True), alt="Bank"),
        "panel": svg(G + D(cati=True, bank=True, panel=True) + _t(120, 150, "arka panel", 18, "#0e7490", True) +
                     _t(120, 176, "48 × 2 × 30", 18, "#7d746a") + _t(120, 210, "bilgi panosu", 18, "#a16207", True),
                     alt="Panel ve bilgi panosu"),
        "rampa": svg(G + D(cati=True, bank=True, panel=True, rampa=True) + _t(160, 240, "Wedge 14 × 20 × 2", 18, "#16a34a", True),
                     alt="Rampa"),
        "cop": svg(G + D(cati=True, bank=True, panel=True, rampa=True, cop=True) + _t(560, 240, "çöp kutusu", 18, "#16a34a", True),
                   alt="Çöp kutusu"),
        "grup": svg(G + D(cati=True, bank=True, panel=True, rampa=True, cop=True) +
                    '<rect x="190" y="125" width="320" height="185" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                    _t(350, 112, "Group (Multicolor)", 20, "#0e7490", True), alt="Group"),
        "esle": svg('<rect x="30" y="20" width="580" height="300" fill="none" stroke="#111" stroke-width="6"/>'
                    '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/>'
                    '<line x1="330" y1="20" x2="330" y2="320" stroke="#111" stroke-width="3"/>' +
                    _t(180, 58, "Kullanıcının ihtiyacı", 20, "#111", True) + _t(470, 58, "Durağın parçası", 20, "#111", True) +
                    "".join(_t(50, 115 + i * 45, a, 17, "#111", False, "start") + _t(350, 115 + i * 45, b, 17, "#16a34a", True, "start")
                            for i, (a, b) in enumerate((("yağmurda ıslanmamak", "çatı"), ("oturup beklemek", "bank"),
                                                        ("otobüsü öğrenmek", "bilgi panosu"), ("tekerlekle çıkmak", "rampa"),
                                                        ("çöpü atmak", "çöp kutusu")))),
                    alt="İhtiyaç ve parça eşleme"),
        "kart": kart,
    }


def _ses25():
    return {"tasarim-25": {
        "course": "tasarim", "no": 25,
        "title": "Küçükçekmece İçin Tasarım Fikirleri",
        "aim": "Kendi ilçemizde gözlem yapıp gerçek bir sorunu bulmak, bunu bir fikir kartıyla anlatmak ve fikirleri "
               "etkisine ve kolaylığına göre sıralamak; Tinkercad'de mahalledeki bir otobüs durağını kullanıcıların "
               "ihtiyaçlarına göre yeniden tasarlamak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Miro panosu yerine fikir kartları A4'e hazırlanır; seçilen fikir Tinkercad'de "
                    "otobüs durağı modeliyle tasarlanır.",
        "backup": "Tinkercad açılmazsa durak A4'e önden çizilir: önce yalnız direk ve tabela, sonra çatı, bank, panel, "
                  "rampa ve çöp kutusu. Fikir kartı ve ihtiyaç eşlemesi aynen yapılır.",
        "notebook": {
            "kazanim": "Yaşadığı çevrede gözlem yaparak bir sorunu tanımlar. Fikrini fikir kartıyla anlatır ve "
                       "kullanıcı ihtiyaçlarına göre bir çözüm tasarlar.",
            "etkinlik": "Yerel tasarım, sorun avı, fikir kartı ve etki-kolaylık matrisi konuşuldu. Tinkercad'de bir "
                        "otobüs durağı kullanıcı ihtiyaçlarına göre yeniden tasarlandı.",
        },
        "yol": ("4. yılda öğrencinin büyük projesi büyük olasılıkla kendi çevresindeki bir soruna çözüm olacak. Bugün "
                "ilçesine tasarımcı gözüyle bakmayı ve fikrini bir kartla anlatmayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "İlçemiz için ne tasarlardın?",
             "lead": "Küçükçekmece bizim ilçemiz: okullarımız, parklarımız, sokaklarımız, duraklarımız, gölümüz ve "
                     "denizimiz var. Her gün gördüğümüz yerlerde küçük sorunlar da var.",
             "question": "Mahallende her gün karşılaştığın bir sorun hangisi?",
             "link": "Geçen haftalarda sokak ve okul tasarladık. Bugün kendi ilçemiz için fikir üreteceğiz.",
             "svg": SVG["kucukcekmece"]},
            {"kind": "kavram", "no": 1, "name": "Yerel Tasarım",
             "definition": "Yerel tasarım, insanın kendi yaşadığı yer için tasarım yapmasıdır. Bir yerin sorunlarını "
                           "en iyi orada yaşayanlar bilir.",
             "examples": ["Okul yolunda hangi kaldırımın bozuk olduğunu her gün yürüyen öğrenci bilir.",
                          "Parkta hangi salıncağın eksik olduğunu orada oynayan çocuklar bilir."],
             "ask": "Mahallenin en iyi bildiğin yeri neresi?", "svg": SVG["yerel_tasarim"]},
            {"kind": "kavram", "no": 2, "name": "Sorun Avı",
             "definition": "Sorun avı, çevremize dikkatle bakıp sorunları not almaktır. Dört soru sorarız: Ne? Nerede? "
                           "Kimi etkiliyor? Ne zaman?",
             "examples": ["Ne: durakta oturacak yer yok. Nerede: okulun önündeki durak.",
                          "Kim: yaşlılar ve çocuklar. Ne zaman: her sabah, özellikle yağmurda."],
             "ask": "Okul yolunda bugün ne gördün?", "svg": SVG["sorun_avi"]},
            {"kind": "kavram", "no": 3, "name": "Fikir Kartı",
             "definition": "Fikir kartı, bir fikri kısa ve anlaşılır anlatan kâğıttır: sorun, kullanıcı, fikir ve "
                           "küçük bir çizim. Bir fikri başkasına göstermenin en kolay yoludur.",
             "examples": ["Sorun: oturacak yer yok. Kullanıcı: yaşlılar. Fikir: banklı, çatılı durak.",
                          "Kartı arkadaşına gösterince fikrin hemen anlaşılır."],
             "ask": "Bir fikri anlatırken neden çizim de ekleriz?", "svg": SVG["fikir_karti"]},
            {"kind": "kavram", "no": 4, "name": "Önce Hangisi?",
             "definition": "Çok fikir olunca hangisinden başlayacağımızı seçeriz. İki soru: Çok kişiye yarar mı? "
                           "Kolay yapılır mı? Çok kişiye yarayan ve kolay olan fikir önce gelir.",
             "examples": ["Durağa bank koymak çok kişiye yarar ve kolaydır: önce bu.",
                          "Yeni bir metro hattı çok kişiye yarar ama zordur: planlanır."],
             "ask": "Sınıfımızın fikirlerinden hangisi önce yapılmalı?", "svg": SVG["etki_kolaylik"]},
            {"kind": "video", "title": "Ayşe Nine'nin Durağı",
             "note": "İzlerken bakın: Ali durakta neyi fark etti, sınıf durağa neler ekledi?",
             "ask": "Yeni durak kimlerin işine yaradı?"},
            {"kind": "gorev", "no": 1, "title": "Sorun Avı ve v1",
             "steps": ["A4'e fikir kartı çiz: sorun, kim etkileniyor, nerede, fikrim.",
                       "Mahallendeki bir durağı düşünüp kartın ilk üç satırını doldur.",
                       "Tinkercad'de bugünkü durak: direk Cylinder 3 × 3 × 50.",
                       "Tabela: Box 16 × 2 × 10, mavi, direğin tepesine.",
                       "İstersen tabelaya Text ile DURAK yaz."],
             "svg": SVG["durak_v1"],
             "note": "DURAK kelimesinde Türkçe harf yok, Text şeklinde rahat görünür."},
            {"kind": "gorev", "no": 2, "title": "Yeni Durak",
             "steps": ["v1'in yanına zemin: Box 60 × 20 × 2.",
                       "Çatı: iki direk 3 × 3 × 40 ve üstte Box 64 × 24 × 2.",
                       "Bank 30 × 8 × 8; arka panel 48 × 2 × 30 ve bilgi panosu.",
                       "Rampa: Wedge 14 × 20 × 2; yanına çöp kutusu.",
                       "Group yap; her parçayı bir ihtiyaçla eşleştir, kartı bitir."],
             "svg": SVG["durak_v2"],
             "note": "Her parça bir kullanıcının ihtiyacını karşılamalı."},
            {"kind": "kontrol",
             "items": ["Yerel tasarımın ne demek olduğunu söyleyebiliyorum.",
                       "Sorun avında dört soruyu kullandım.",
                       "Durağa çatı, bank, panel, rampa ve çöp kutusu ekledim.",
                       "Fikir kartımı çizimle tamamladım."],
             "extra": "Erken bitirdiysen: durağın yanına bir bisiklet park yeri ya da bir ağaç ekle; hangi ihtiyacı "
                      "karşıladığını kartına yaz."},
            {"kind": "gunluk",
             "question": "Küçükçekmece için bir şey tasarlayabilsen ne olurdu? Kimin işine yarardı?",
             "closing": "Son söz: mahallemi en iyi ben tanırım."},
        ],
        "kahoot": {"title": "Oturum 25 - Küçükçekmece İçin Tasarım", "count": 20, "url": "https://create.kahoot.it/creator/ba4868f7-e82b-4181-884d-7d09f4b91375"},
        "video": "assets/tasarim-25-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr25(svg, box, grid, HANDLE, _ust):
    s = _s25(svg, box, grid, HANDLE, _ust)
    return {"tasarim-25": {
        "title": "Tinkercad'de Mahallemin Durağı",
        "intro": "Önce mahallendeki bir sorunu fikir kartına yazacaksın. Sonra Tinkercad'de bugünkü gibi basit bir "
                 "durak yapıp yanına herkesin işine yarayan yeni bir durak tasarlayacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni bir 3D tasarım başlat",
             "d": "Yeni bir 3B tasarım oluştur. Küpte FRONT yüzüne tıkla, önden bak.",
             "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
             "svg": s["yeni"]},
            {"t": "Fikir kartı",
             "d": "A4'ü dikey çizgiyle ikiye böl. Sola dört satır yaz: Sorun, Kim etkileniyor?, Nerede?, Fikrim. "
                  "Mahallendeki bir durağı düşün ve ilk üç satırı doldur.",
             "stuck": "Sorun bulamazsan düşün: durakta beklerken neler zor geliyor?",
             "svg": s["sorun"]},
            {"t": "v1: bugünkü durak",
             "d": "Direk: Cylinder 3, 3, yükseklik 50, gri. Tabela: Box 16, 2, yükseklik 10, mavi; siyah koniyle 42 "
                  "yukarı kaldır, direğin tepesine koy. İstersen Text ile tabelaya DURAK yaz.",
             "stuck": "Tabela direğe değmiyorsa ikisini seçip Align ile ortala.",
             "svg": s["v1"]},
            {"t": "Yeni durağın zemini",
             "d": "v1'in sağına, aralık bırakarak Box getir: 60, 20, yükseklik 2, açık gri. Bu yeni durağın zemini.",
             "stuck": "Zemin ekrana sığmıyorsa fare tekeriyle uzaklaş.",
             "svg": s["zemin"]},
            {"t": "Çatı",
             "d": "İki direk: Box 3, 3, yükseklik 40, gri; 2 yukarı, zeminin iki ucuna. Çatı: Box 64, 24, yükseklik 2, "
                  "mavi; 42 yukarı kaldır, direklerin üstüne ortala. Artık yağmurda ıslanılmaz.",
             "stuck": "Çatı direklere oturmuyorsa yüksekliğinin 42'den başladığına bak.",
             "svg": s["cati"]},
            {"t": "Bank",
             "d": "Box getir: 30, 8, yükseklik 8, kahverengi; 2 yukarı kaldır, zeminin arka tarafına koy. Bekleyenler "
                  "oturabilir.",
             "stuck": "Bank direğe çarpıyorsa biraz ortaya kaydır.",
             "svg": s["bank"]},
            {"t": "Panel ve bilgi panosu",
             "d": "Arka panel: Box 48, 2, yükseklik 30, açık mavi; 2 yukarı, zeminin arka kenarına. Bilgi panosu: Box "
                  "12, 1, yükseklik 16, sarı; panelin önüne, 12 yukarı. Burada otobüs saatleri yazar.",
             "stuck": "Bilgi panosu panelin içinde kaldıysa önüne doğru biraz kaydır.",
             "svg": s["panel"]},
            {"t": "Rampa",
             "d": "Wedge getir: 14, 20, yükseklik 2. Zeminin sol kenarına, yüksek ucu zemine bakacak şekilde koy. "
                  "Tekerlekli sandalye ve bebek arabası rahat çıkar.",
             "stuck": "Rampa ters duruyorsa seç, M tuşuna bas ve uzun kenar boyunca duran oka tıkla.",
             "svg": s["rampa"]},
            {"t": "Çöp kutusu",
             "d": "Cylinder getir: 6, 6, yükseklik 10, yeşil. Zeminin sağ yanına koy.",
             "stuck": "Çöp kutusu zemine gömüldüyse zeminin dışında, yerde durduğuna bak.",
             "svg": s["cop"]},
            {"t": "Group",
             "d": "Yeni durağın bütün parçalarını seç, Group'a bas. Renkler kalsın diye Multicolor'u seç.",
             "stuck": "Bir parça seçime girmediyse Shift'e basılı tutup ona da tıkla.",
             "svg": s["grup"]},
            {"t": "İhtiyaç ve parça",
             "d": "Kartının altına iki sütun çiz: kullanıcının ihtiyacı ve durağın parçası. Her parçayı bir ihtiyaçla "
                  "eşleştir: çatı, bank, bilgi panosu, rampa, çöp kutusu.",
             "stuck": "Bir parça hiçbir ihtiyaca yaramıyorsa onu çıkarmayı düşün.",
             "svg": s["esle"]},
            {"t": "Kartı bitir",
             "d": "Fikir kartının “Fikrim” satırını doldur ve sağ yarısına yeni durağının çizimini yap. Kartı sıra "
                  "arkadaşına göster.",
             "stuck": "Çizim basit olabilir; önemli olan fikrin anlaşılması.",
             "svg": s["kart"]},
        ],
        "video": "assets/tasarim-25-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 26
# Büyük Tasarım Projesi (26-34) boyunca örnek proje: bilgisayar sınıfında su şişesi
# yuvası (kullanıcı: sınıf arkadaşları). Öğrenciler kendi sorunlarını seçer; adımlar
# örnek proje üzerinden aynı yöntemi gösterir.

def _masa_on(x0, yb, k=3.0, ayak=True, tabla=True, monitor=False, klavye=False, sise=0, uyari=False, lw=4):
    """Önden bilgisayar sırası sahnesi (küçük ölçek). Tabla x 0-120, 40-44 yukarı."""
    def r(xx, zz, w, h, f, c="#111"):
        return (f'<rect x="{x0 + xx * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"/>')
    s = ""
    if ayak:
        s += r(0, 0, 4, 40, "#a16207") + r(116, 0, 4, 40, "#a16207")
    if tabla:
        s += r(0, 40, 120, 4, "#d6a35c")
    if monitor:
        s += r(58, 44, 4, 8, "#374151") + r(40, 52, 40, 28, "#1f2937") + r(43, 55, 34, 22, "#93c5fd", "#1f2937")
    if klavye:
        s += r(38, 44, 44, 2, "#9ca3af") + r(88, 44, 6, 2, "#9ca3af")
    for i, xx in enumerate((26, 108)[:sise]):
        s += r(xx, 44, 8, 17, "#bfdbfe", "#1d4ed8") + r(xx + 2, 61, 4, 3, "#1d4ed8", "#1d4ed8")
    if uyari:
        s += (f'<polygon points="{x0 + 98 * k:.1f},{yb - 44 * k:.1f} {x0 + 106 * k:.1f},{yb - 44 * k:.1f} '
              f'{x0 + 102 * k:.1f},{yb - 54 * k:.1f}" fill="#f97316" stroke="#111" stroke-width="{lw}"/>')
    return s


_YOL26 = ("seç", "araştır", "fikir", "gövde", "detay", "test", "geliştir", "sunum", "fuar")


def _yol26(vurgu=0):
    xs = [(50, 65), (140, 65), (230, 65), (320, 65), (410, 65), (365, 160), (275, 160), (185, 160), (95, 160)]
    s = ('<path d="M 50 65 L 410 65 Q 450 65 430 115 Q 415 160 365 160 L 95 160" fill="none" stroke="#cfc6b8" '
         'stroke-width="6" stroke-dasharray="12 8"/>')
    for i, ((x, y), ad) in enumerate(zip(xs, _YOL26)):
        on = i == vurgu
        s += (f'<circle cx="{x}" cy="{y}" r="21" fill="{"#fde68a" if on else "#fff"}" stroke="{"#b45309" if on else "#111"}" '
              f'stroke-width="{5 if on else 3}"/>' + _t(x, y + 6, str(26 + i), 15, "#111", True) +
              _t(x, y + 42, ad, 14, "#b45309" if on else "#7d746a", on))
    return s


SVG["proje_yolu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Büyük projenin dokuz haftalık yolu">'
    + _yol26(0) + '</svg>')

SVG["buyuk_proje"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarım odaklı düşünmenin beş adımı tek projede">'
    + "".join(f'<rect x="{12 + i * 92}" y="70" width="78" height="62" rx="10" fill="{f}" stroke="#111" stroke-width="3"/>'
              + _t(51 + i * 92, 107, a, 14, "#111", True)
              for i, (a, f) in enumerate((("empati", "#fce7f3"), ("tanımla", "#fef3c7"), ("fikir", "#dcfce7"),
                                          ("prototip", "#dbeafe"), ("test", "#ede9fe"))))
    + "".join(_ok(91 + i * 92, 101, 103 + i * 92, 101, "#7d746a", 3) for i in range(4))
    + '<path d="M 420 140 Q 235 215 52 140" fill="none" stroke="#16a34a" stroke-width="4"/>'
    + _t(235, 205, "geliştir ve yeniden dene", 15, "#16a34a", True)
    + _t(235, 45, "hepsi tek bir projede", 18, "#b45309", True)
    + '</svg>')


def _ev(x, yb, w=90, col="#111"):
    return (f'<rect x="{x}" y="{yb - w * 0.7:.0f}" width="{w}" height="{w * 0.7:.0f}" fill="#fecaca" stroke="{col}" stroke-width="4"/>'
            f'<path d="M {x - 8} {yb - w * 0.7 + 2:.0f} L {x + w / 2:.0f} {yb - w * 1.15:.0f} L {x + w + 8} {yb - w * 0.7 + 2:.0f} Z" '
            f'fill="#fde68a" stroke="{col}" stroke-width="4"/>'
            f'<rect x="{x + w * 0.4:.0f}" y="{yb - w * 0.35:.0f}" width="{w * 0.2:.0f}" height="{w * 0.35:.0f}" fill="#fff" stroke="{col}" stroke-width="3"/>')


def _agac_yan(x, yb, s=1.0):
    return (f'<rect x="{x - 6 * s:.0f}" y="{yb - 40 * s:.0f}" width="{12 * s:.0f}" height="{40 * s:.0f}" fill="#a16207" stroke="#111" stroke-width="3"/>'
            f'<circle cx="{x}" cy="{yb - 62 * s:.0f}" r="{30 * s:.0f}" fill="#bbf7d0" stroke="#15803d" stroke-width="4"/>')


SVG["proje_alanlari"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç proje alanı: sınıfım, evim, bahçem ve mahallem">'
    + "".join(f'<rect x="{18 + i * 150}" y="20" width="134" height="170" rx="12" fill="#fff" stroke="#111" stroke-width="4"/>' for i in range(3))
    + _masa_on(30, 150, 0.92, True, True, True, True, 1)
    + _ev(195, 150, 80) + _agac_yan(385, 150, 1.0)
    + _t(85, 178, "sınıfım", 16, "#111", True) + _t(235, 178, "evim", 16, "#111", True) + _t(385, 178, "bahçem", 16, "#111", True)
    + '<rect x="10" y="12" width="150" height="186" rx="16" fill="none" stroke="#16a34a" stroke-width="5" stroke-dasharray="12 8"/>'
    + _t(235, 222, "gerçek kullanıcı + 9 haftada çözülebilir", 15, "#16a34a", True)
    + '</svg>')

_TANIM26 = (("Kim?", "bilgisayar sınıfındaki öğrenciler", "#7c3aed"), ("Nerede?", "sıranın üstünde", "#0e7490"),
            ("Ne?", "şişeyi güvenle koyacak yer yok", "#dc2626"), ("Çünkü?", "sıra klavye ve fareyle dolu", "#b45309"))

SVG["problem_tanimi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Problem tanımı: kim, nerede, ne, çünkü">'
    + '<rect x="20" y="15" width="430" height="200" rx="12" fill="#fff" stroke="#111" stroke-width="5"/>'
    + "".join(f'<rect x="38" y="{32 + i * 44}" width="100" height="34" rx="8" fill="#fff" stroke="{c}" stroke-width="4"/>'
              + _t(88, 56 + i * 44, a, 16, c, True) + _t(155, 56 + i * 44, b, 16, "#111", False, "start")
              for i, (a, b, c) in enumerate(_TANIM26))
    + '</svg>')

SVG["nasil_soru"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Nasıl yapabiliriz sorusu">'
    + '<rect x="20" y="15" width="430" height="150" rx="14" fill="#fef9c3" stroke="#a16207" stroke-width="5"/>'
    + _t(235, 50, "Nasıl yapabiliriz?", 22, "#a16207", True)
    + _t(235, 88, "Su şişelerini klavyeden uzakta", 17, "#111") + _t(235, 114, "ve devrilmeden tutmak için", 17, "#111")
    + _t(235, 140, "nasıl bir şey tasarlayabiliriz?", 17, "#111", True)
    + '<rect x="70" y="180" width="330" height="40" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/>'
    + _t(235, 207, "✗ “Şişe rafı nasıl yaparız?”", 16, "#dc2626", True)
    + '</svg>')

SVG["sorun_sahnesi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sorun sahnesi: klavyenin yanında ve kenarda şişeler">'
    + '<line x1="20" y1="215" x2="450" y2="215" stroke="#8a8378" stroke-width="3"/>'
    + _masa_on(85, 218, 2.5, True, True, True, True, 2, True)
    + '</svg>')

SVG["problem_karti"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Proje kartı: problem tanımı ve nasıl yapabiliriz sorusu">'
    + '<rect x="25" y="12" width="420" height="206" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>'
    + _t(45, 45, "Proje alanım:", 16, "#16a34a", True, "start") + _t(180, 45, "sınıfım", 16, "#111", False, "start")
    + _t(45, 80, "Problem:", 16, "#dc2626", True, "start")
    + _t(45, 104, "Bilgisayar sınıfındaki öğrenciler sıranın", 14, "#111", False, "start")
    + _t(45, 124, "üstünde şişelerini güvenle koyamıyor, çünkü", 14, "#111", False, "start")
    + _t(45, 144, "sıra klavye ve fareyle dolu.", 14, "#111", False, "start")
    + _t(45, 176, "Nasıl yapabiliriz?", 16, "#a16207", True, "start")
    + _t(45, 200, "Şişeleri klavyeden uzakta ve devrilmeden tutmak için…", 14, "#111", False, "start")
    + '</svg>')


def _s26(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    M = lambda **kw: _masa_on(140, 300, 3.0, **kw)
    return {
        "ac": s13["ac"],
        "yeni": svg(G + '<rect x="30" y="20" width="300" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(48, 50, "Buyuk Proje - Sorun", 22, "#111", True, "start") + _ok(400, 42, 340, 42, "#16a34a", 6) +
                    _t(480, 50, "adına tıkla", 20, "#16a34a", True), alt="Tasarımın adını değiştirmek"),
        "alan": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                    _t(320, 62, "Proje alanım hangisi?", 24, "#111", True) +
                    _masa_on(75, 260, 1.2, True, True, True, True, 1) + _ev(275, 260, 90) + _agac_yan(500, 260, 1.4) +
                    _t(147, 295, "sınıfım", 20, "#111", True) + _t(320, 295, "evim", 20, "#111", True) +
                    _t(500, 295, "bahçem", 20, "#111", True) +
                    '<ellipse cx="147" cy="215" rx="100" ry="98" fill="none" stroke="#16a34a" stroke-width="5" stroke-dasharray="12 8"/>',
                    alt="Üç proje alanından birini seçmek"),
        "not": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                   "".join(_t(55, 85 + i * 62, a, 21, "#dc2626", True, "start") + _t(205, 85 + i * 62, b, 19, "#111", False, "start")
                           for i, (a, b) in enumerate((("Ne?", "şişe devrilebiliyor"), ("Nerede?", "bilgisayar sınıfı, sıra"),
                                                       ("Kim?", "sınıf arkadaşlarım"), ("Ne zaman?", "her bilgisayar dersinde")))),
                   alt="Sorun avı notu"),
        "tabla": svg(G + M(ayak=False) + _t(320, 100, "tabla 120 × 60 × 4", 22, "#a16207", True) +
                     _t(320, 130, "40 yukarı", 20, "#16a34a", True), alt="Sıranın tablası"),
        "ayak": svg(G + M() + _t(320, 100, "ayak 4 × 4 × 40", 22, "#a16207", True) +
                    _t(320, 130, "Ctrl + D ile 4 köşeye", 20, "#16a34a", True), alt="Dört ayak"),
        "monitor": svg(G + M(monitor=True) + _t(80, 70, "ekran", 20, "#111", True) + _t(80, 95, "40 × 4 × 28", 18, "#7d746a") +
                       _t(80, 125, "ayağı", 20, "#111", True) + _t(80, 150, "4 × 4 × 8", 18, "#7d746a"), alt="Monitör"),
        "klavye": svg(G + M(monitor=True, klavye=True) + _t(565, 70, "klavye", 20, "#111", True) +
                      _t(565, 95, "40 × 14 × 2", 18, "#7d746a") + _t(565, 125, "fare", 20, "#111", True) +
                      _t(565, 150, "6 × 10 × 2", 18, "#7d746a"), alt="Klavye ve fare"),
        "sise": svg(G + M(monitor=True, klavye=True, sise=2) + _t(75, 70, "şişe", 20, "#1d4ed8", True) +
                    _t(75, 95, "Cylinder", 18, "#7d746a") + _t(75, 120, "8 × 8 × 20", 18, "#7d746a") +
                    _t(565, 80, "kenarda", 20, "#dc2626", True), alt="İki şişe"),
        "uyari": svg(G + M(monitor=True, klavye=True, sise=2, uyari=True) + _t(550, 60, "uyarı konisi", 20, "#f97316", True) +
                     _t(550, 85, "Cone 6 × 6 × 10", 18, "#7d746a"), alt="Uyarı konisi"),
        "grup": svg(G + M(monitor=True, klavye=True, sise=2, uyari=True) +
                    '<rect x="122" y="65" width="396" height="250" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                    _t(320, 48, "Group (Multicolor)", 22, "#0e7490", True), alt="Group"),
        "tanim": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                     "".join(f'<rect x="50" y="{45 + i * 66}" width="130" height="46" rx="10" fill="#fff" stroke="{c}" stroke-width="4"/>' +
                             _t(115, 76 + i * 66, a, 21, c, True) + _t(200, 76 + i * 66, b, 19, "#111", False, "start")
                             for i, (a, b, c) in enumerate(_TANIM26)), alt="Problem tanımı"),
        "soru": svg('<rect x="30" y="20" width="580" height="210" rx="14" fill="#fef9c3" stroke="#a16207" stroke-width="6"/>' +
                    _t(320, 65, "Nasıl yapabiliriz?", 28, "#a16207", True) +
                    _t(320, 115, "Su şişelerini klavyeden uzakta ve", 22, "#111") +
                    _t(320, 150, "devrilmeden tutmak için nasıl bir", 22, "#111") +
                    _t(320, 185, "şey tasarlayabiliriz?", 22, "#111", True) +
                    _insan(150, 330, 0.65, "#2563eb", 5) + _insan(490, 330, 0.65, "#16a34a", 5) +
                    _t(320, 300, "sıra arkadaşına oku", 20, "#16a34a", True), alt="Nasıl yapabiliriz sorusu"),
    }


def _ses26():
    return {"tasarim-26": {
        "course": "tasarim", "no": 26,
        "title": "Proje Seçimi ve Problem Tanımı",
        "aim": "Büyük tasarım projesine başlarken bir proje alanı seçmek, gerçek bir kullanıcının sorununu kim, "
               "nerede, ne ve neden sorularıyla tek cümlede tanımlamak ve bunu “Nasıl yapabiliriz?” sorusuna "
               "çevirmek; Tinkercad'de sorunun yaşandığı yeri basit bir sahne olarak kurmak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Padlet panosu yerine proje kartı A4'e yazılır; sorunun yaşandığı yer Tinkercad'de "
                    "basit bir sahne olarak kurulur.",
        "backup": "Tinkercad açılmazsa sorun sahnesi A4'e önden çizilir: sıra, monitör, klavye ve şişeler; sorunun olduğu "
                  "yer kırmızıyla işaretlenir. Proje kartı aynen yazılır.",
        "notebook": {
            "kazanim": "Büyük tasarım projesi için bir proje alanı seçer. Gerçek bir kullanıcının sorununu kim, nerede, "
                       "ne ve neden sorularıyla tanımlar ve “Nasıl yapabiliriz?” sorusuna çevirir.",
            "etkinlik": "Büyük projenin dokuz haftalık yolu, proje alanı, problem tanımı ve “Nasıl yapabiliriz?” sorusu "
                        "konuşuldu. Tinkercad'de sorunun yaşandığı yer sahne olarak kuruldu, proje kartı yazıldı.",
        },
        "yol": ("4. yılda öğrenci kendi büyük projesini baştan sona yürütecek. Bu yılki büyük proje onun ilk provası: "
                "bugün bir sorun seçip onu tek cümlede tanımlamayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Büyük projeye hoş geldin",
             "lead": "Bugünden itibaren dokuz hafta boyunca tek bir sorun üzerinde çalışacağız: seçeceğiz, araştıracağız, "
                     "fikir üreteceğiz, prototip yapacağız, test edip geliştireceğiz ve fuarda sunacağız.",
             "question": "Dokuz hafta boyunca bir sorunu çözecek olsan hangisini seçerdin?",
             "link": "Şimdiye kadar öğrendiğimiz her şeyi (empati, fikir, prototip, test, geliştirme) bu projede birlikte "
                     "kullanacağız.",
             "svg": SVG["proje_yolu"]},
            {"kind": "kavram", "no": 1, "name": "Büyük Proje",
             "definition": "Büyük proje, bir sorunu baştan sona kendimiz çözdüğümüz uzun bir çalışmadır. Tasarım odaklı "
                           "düşünmenin bütün adımlarını sırayla kullanırız: empati, tanımlama, fikir, prototip, test.",
             "examples": ["Bu hafta sorunu seçip tanımlıyoruz; 34. haftada tasarım fuarında sunuyoruz.",
                          "Her hafta projeye bir parça ekliyoruz; hepsi sonunda bir portfolyoda toplanıyor."],
             "ask": "Bir sorunu dokuz hafta boyunca çalışmak neden işe yarar?", "svg": SVG["buyuk_proje"]},
            {"kind": "kavram", "no": 2, "name": "Proje Alanı",
             "definition": "Proje alanı, sorununu arayacağın yerdir: sınıfın, evin ya da okul bahçen ve mahallen. İyi bir "
                           "proje, gerçek bir kullanıcının gerçek sorunudur ve dokuz haftada çözülebilecek büyüklüktedir.",
             "examples": ["Sınıfım: bilgisayar sınıfında su şişeleri klavyenin yanında duruyor.",
                          "Bahçem: teneffüste oturacak gölge yer az. Ama “bütün şehri değiştirmek” dokuz haftaya sığmaz."],
             "ask": "Hangi alanda daha çok sorun görüyorsun?", "svg": SVG["proje_alanlari"]},
            {"kind": "kavram", "no": 3, "name": "Problem Tanımı",
             "definition": "Problem tanımı, sorunu tek cümlede anlatmaktır: Kim, nerede, ne sorunu yaşıyor ve neden? Sorunu "
                           "iyi tanımlarsak çözümü bulmak da kolaylaşır.",
             "examples": ["İyi: Bilgisayar sınıfındaki öğrenciler sıranın üstünde şişelerini güvenle koyamıyor, çünkü sıra "
                          "klavye ve fareyle dolu.",
                          "Kötü: “Sınıf kötü.” Kim, nerede, neden belli değil."],
             "ask": "“Okul kötü” neden iyi bir problem tanımı değildir?", "svg": SVG["problem_tanimi"]},
            {"kind": "kavram", "no": 4, "name": "Nasıl Yapabiliriz?",
             "definition": "Problem tanımını bir soruya çeviririz: “… için nasıl bir şey tasarlayabiliriz?” Bu soru bizi "
                           "çözüm düşünmeye çağırır ama çözümü baştan söylemez.",
             "examples": ["Doğru: Su şişelerini klavyeden uzakta ve devrilmeden tutmak için nasıl bir şey tasarlayabiliriz?",
                          "Yanlış: “Şişe rafı nasıl yaparız?” Çözümü baştan söylüyor, başka fikirlere yer bırakmıyor."],
             "ask": "Sorunun çözümü baştan söylemesi neden fikirleri azaltır?", "svg": SVG["nasil_soru"]},
            {"kind": "video", "title": "Mert'in Şişesi",
             "note": "İzlerken bakın: Mert hangi sorunu fark etti, problemi hangi cümleyle yazdı?",
             "ask": "Mert'in “Nasıl yapabiliriz?” sorusu neydi?"},
            {"kind": "gorev", "no": 1, "title": "Proje Alanı ve Sorun Sahnesi",
             "steps": ["A4'e üç alan yaz: sınıfım, evim, bahçem; birini seç.",
                       "Seçtiğin alandaki sorun için sorun avı notu al: ne, nerede, kim, ne zaman.",
                       "Tinkercad'de yeni tasarım aç, adını “Buyuk Proje - Sorun” yap.",
                       "Sorunun yaşandığı yeri kur: örnekte sıranın tablası ve ayakları.",
                       "Monitör, klavye ve fareyi ekle."],
             "svg": SVG["sorun_sahnesi"],
             "note": "Kendi sorunun başka bir yerdeyse o yeri basit şekillerle kur; yöntem aynı."},
            {"kind": "gorev", "no": 2, "title": "Sorunu Tanımla",
             "steps": ["Şişeleri ekle: Cylinder 8 × 8 × 20; biri klavyenin yanına, biri kenara.",
                       "Sorunun olduğu yere turuncu bir uyarı konisi koy, Group yap.",
                       "Proje kartına problem tanımını yaz: kim, nerede, ne, çünkü.",
                       "Bunu “Nasıl yapabiliriz?” sorusuna çevir.",
                       "Sıra arkadaşına oku; anlaşılmayan yeri düzelt."],
             "svg": SVG["problem_karti"],
             "note": "Soru çözümü söylememeli; birçok fikre kapı açmalı."},
            {"kind": "kontrol",
             "items": ["Proje alanımı seçtim.",
                       "Sorunun yaşandığı yeri Tinkercad'de sahne olarak kurdum.",
                       "Problem tanımımda kim, nerede, ne ve neden var.",
                       "“Nasıl yapabiliriz?” sorum çözümü baştan söylemiyor."],
             "extra": "Erken bitirdiysen: aynı sorunu yaşayan iki farklı kullanıcı düşün; her birinin sorunu nasıl farklı "
                      "yaşadığını kartının arkasına yaz."},
            {"kind": "gunluk",
             "question": "Seçtiğin sorunu neden önemli buluyorsun? Çözülürse kimin işi kolaylaşır?",
             "closing": "Son söz: İyi tanımlanmış bir sorun, yarısı çözülmüş bir sorundur."},
        ],
        "kahoot": {"title": "Oturum 26 - Proje Seçimi ve Problem Tanımı", "count": 20, "url": "https://create.kahoot.it/creator/f8b6ed47-e2cc-4757-8777-15ba5ca7d8aa"},
        "video": "assets/tasarim-26-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr26(svg, box, grid, HANDLE, _ust):
    s = _s26(svg, box, grid, HANDLE, _ust)
    return {"tasarim-26": {
        "title": "Tinkercad'de Sorun Sahnem",
        "intro": "Büyük projeye başlıyoruz. Önce proje alanını seçip sorununu not alacaksın. Sonra Tinkercad'de sorunun "
                 "yaşandığı yeri kuracak ve problemini tek cümlede yazacaksın. Örnek projemiz bilgisayar sınıfındaki su "
                 "şişeleri; senin sorunun başka olabilir, yöntem aynı. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni tasarım ve adı",
             "d": "Yeni bir 3B tasarım oluştur. Sol üstteki tasarım adına tıkla, “Buyuk Proje - Sorun” yaz ve Enter'a bas. "
                  "Dokuz hafta boyunca projeni bu adla bulacaksın.",
             "stuck": "Ad değişmiyorsa adın üstüne bir kez tıkla, yazının seçildiğini gör, sonra yaz.",
             "svg": s["yeni"]},
            {"t": "Proje alanını seç",
             "d": "A4'ün üstüne “Proje Kartım” yaz. Altına üç alan yaz: sınıfım, evim, bahçem. Her birinde gördüğün bir "
                  "sorunu düşün ve en çok önemsediğini yuvarlak içine al.",
             "stuck": "Karar veremiyorsan kendine sor: Bu sorunu kim yaşıyor? Onunla konuşabilir miyim?",
             "svg": s["alan"]},
            {"t": "Sorun avı notu",
             "d": "Seçtiğin sorun için dört soruyu yanıtla: Ne? Nerede? Kim? Ne zaman? Örnek: şişe devrilebiliyor, "
                  "bilgisayar sınıfında sıranın üstünde, sınıf arkadaşlarım, her bilgisayar dersinde.",
             "stuck": "“Kim?” sorusunda yalnız kendini değil, aynı sorunu yaşayan başkalarını da düşün.",
             "svg": s["not"]},
            {"t": "Sıranın tablası",
             "d": "Şimdi sorunun yaşandığı yeri kuruyoruz. Box getir: 120, 60, yükseklik 4, kahverengi. Siyah koniyle 40 "
                  "yukarı kaldır. Kendi sorunun başka bir yerdeyse o yerin zeminini kur.",
             "stuck": "Sayıyı yazmak için kutunun kenarındaki beyaz noktaya tıkla, sayıyı yaz, Enter'a bas.",
             "svg": s["tabla"]},
            {"t": "Ayaklar",
             "d": "Box getir: 4, 4, yükseklik 40, koyu kahverengi. Tablanın bir köşesinin altına koy. Ctrl + D ile üç kez "
                  "çoğalt, her birini bir köşeye taşı.",
             "stuck": "Ayak tablanın içine girdiyse yerde, 0 yükseklikte durduğuna bak.",
             "svg": s["ayak"]},
            {"t": "Monitör",
             "d": "Monitör ayağı: Box 4, 4, yükseklik 8, gri; 44 yukarı, tablanın ortasına ve arkasına. Ekran: Box 40, 4, "
                  "yükseklik 28, siyah; 52 yukarı, ayağın üstüne.",
             "stuck": "Ekran havada kaldıysa yüksekliğin 52'den başladığına bak.",
             "svg": s["monitor"]},
            {"t": "Klavye ve fare",
             "d": "Klavye: Box 40, 14, yükseklik 2, gri; 44 yukarı, monitörün önüne. Fare: Box 6, 10, yükseklik 2; "
                  "klavyenin sağına.",
             "stuck": "Klavye görünmüyorsa TOP'tan (üstten) bak ve monitörün önünde olduğundan emin ol.",
             "svg": s["klavye"]},
            {"t": "Şişeler",
             "d": "Cylinder getir: 8, 8, yükseklik 20, açık mavi; 44 yukarı kaldır ve klavyenin hemen yanına koy. Ctrl + D "
                  "ile bir şişe daha yap, tablanın kenarına taşı.",
             "stuck": "Şişe tablaya gömüldüyse yüksekliğinin 44'ten başladığına bak.",
             "svg": s["sise"]},
            {"t": "Sorunu işaretle",
             "d": "Cone (koni) getir: 6, 6, yükseklik 10, turuncu; 44 yukarı kaldır ve kenardaki şişenin yanına koy. Bu "
                  "uyarı konisi sorunun olduğu yeri gösterir.",
             "stuck": "Cone'u bulamazsan arama kutusuna Cone yaz.",
             "svg": s["uyari"]},
            {"t": "Group",
             "d": "Bütün parçaları seç, Group'a bas, Multicolor'u seç. Sahneye bir de TOP'tan bak: şişeler klavyeye ne "
                  "kadar yakın?",
             "stuck": "Bir parça seçime girmediyse Shift'e basılı tutup ona da tıkla.",
             "svg": s["grup"]},
            {"t": "Problem tanımı",
             "d": "Proje kartına “Problem:” yaz ve dört parçayı tek cümlede birleştir: Kim, nerede, ne sorunu yaşıyor, "
                  "çünkü… Örnek: Bilgisayar sınıfındaki öğrenciler sıranın üstünde şişelerini güvenle koyamıyor, çünkü "
                  "sıra klavye ve fareyle dolu.",
             "stuck": "Cümlede “çünkü” yoksa sorunun nedenini düşün: bu sorun neden oluyor?",
             "svg": s["tanim"]},
            {"t": "Nasıl yapabiliriz?",
             "d": "Problemini bir soruya çevir: “… için nasıl bir şey tasarlayabiliriz?” Soruda çözümü söyleme. Kartını sıra "
                  "arkadaşına oku; anlamadığı bir yer varsa düzelt.",
             "stuck": "Sorunda “raf”, “kutu” gibi bir çözüm varsa onu çıkar ve ne istediğini yaz: “klavyeden uzakta tutmak” gibi.",
             "svg": s["soru"]},
        ],
        "video": "assets/tasarim-26-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 27
# Örnek kullanıcı şişeleri (örnek ölçüler, mm): pet Ø65×200, matara Ø75×250, termos Ø85×260.
_SISELER27 = (("pet", 65, 200, "#bfdbfe", "#1d4ed8", "Can'ın pet şişesi"),
              ("matara", 75, 250, "#bbf7d0", "#15803d", "Elif'in matarası"),
              ("termos", 85, 260, "#fecaca", "#dc2626", "Zeynep'in termosu"))


def _sise_on(x, yb, cap, boy, k=1.0, tur="pet", fill="#bfdbfe", col="#1d4ed8", lw=4):
    """Önden gerçek ölçülü şişe; x sol kenar, yb taban."""
    W = cap * k
    if tur == "pet":
        g, o, b = boy * 0.72 * k, boy * 0.14 * k, boy * 0.14 * k
        n = W * 0.45
        return (f'<rect x="{x:.1f}" y="{yb - g:.1f}" width="{W:.1f}" height="{g:.1f}" rx="{W * 0.12:.1f}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
                f'<path d="M {x:.1f} {yb - g:.1f} L {x + (W - n) / 2:.1f} {yb - g - o:.1f} L {x + (W + n) / 2:.1f} {yb - g - o:.1f} '
                f'L {x + W:.1f} {yb - g:.1f} Z" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
                f'<rect x="{x + (W - n) / 2:.1f}" y="{yb - g - o - b:.1f}" width="{n:.1f}" height="{b:.1f}" fill="{col}" stroke="{col}" stroke-width="{lw}"/>')
    if tur == "matara":
        g, b = boy * 0.88 * k, boy * 0.12 * k
        n = W * 0.6
        return (f'<rect x="{x:.1f}" y="{yb - g:.1f}" width="{W:.1f}" height="{g:.1f}" rx="{W * 0.2:.1f}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
                f'<rect x="{x + (W - n) / 2:.1f}" y="{yb - g - b:.1f}" width="{n:.1f}" height="{b:.1f}" rx="4" fill="{col}" stroke="{col}" stroke-width="{lw}"/>')
    g, b = boy * 0.82 * k, boy * 0.18 * k
    return (f'<rect x="{x:.1f}" y="{yb - g:.1f}" width="{W:.1f}" height="{g:.1f}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'
            f'<rect x="{x - 2:.1f}" y="{yb - g - b:.1f}" width="{W + 4:.1f}" height="{b:.1f}" fill="{col}" stroke="{col}" stroke-width="{lw}"/>')


def _siseler27(x, yb, k=1.0, aralik=40, etiket=True, size=15):
    s = ""
    for tur, cap, boy, f, c, ad in _SISELER27:
        s += _sise_on(x, yb, cap, boy, k, tur, f, c)
        if etiket:
            s += _t(round(x + cap * k / 2, 1), yb + size + 8, f"Ø{cap} × {boy}", size, c, True)
        x += cap * k + aralik
    return s


def _empati_harita(x, y, w, h, yazi=None, size=15, baslik=17):
    """2 × 2 empati haritası: Söylüyor, Düşünüyor, Yapıyor, Hissediyor; ortada kullanıcı."""
    ad = (("Söylüyor", "#2563eb"), ("Düşünüyor", "#7c3aed"), ("Yapıyor", "#16a34a"), ("Hissediyor", "#dc2626"))
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
         f'<line x1="{x + w / 2}" y1="{y}" x2="{x + w / 2}" y2="{y + h}" stroke="#111" stroke-width="3"/>'
         f'<line x1="{x}" y1="{y + h / 2}" x2="{x + w}" y2="{y + h / 2}" stroke="#111" stroke-width="3"/>')
    for i, (a, c) in enumerate(ad):
        sag = i % 2 == 1
        tx_ = x + w - 12 if sag else x + 12
        cy = y + (i // 2) * h / 2
        an = "end" if sag else "start"
        s += _t(round(tx_, 1), round(cy + baslik + 8, 1), a, baslik, c, True, an)
        if yazi:
            for j, satir in enumerate(yazi[i]):
                s += _t(round(tx_, 1), round(cy + baslik + 14 + (j + 1) * (size + 6), 1), satir, size, "#111", False, an)
    s += (f'<circle cx="{x + w / 2}" cy="{y + h / 2}" r="{min(w, h) * 0.11:.0f}" fill="#fef3c7" stroke="#111" stroke-width="4"/>'
          + _insan(x + w / 2, y + h / 2 + min(w, h) * 0.08, min(w, h) * 0.0016, "#111", 3))
    return s


_EMPATI27 = ((["“Şişem hep", "devriliyor.”"], ["“Bilgisayar", "bozulursa?”"]),
             (["şişeyi yere", "koyuyor"], ["korkuyor,", "sıkılıyor"]))
_EMPATI27 = (_EMPATI27[0][0], _EMPATI27[0][1], _EMPATI27[1][0], _EMPATI27[1][1])

SVG["kullanici_arastirma"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kullanıcı araştırması: gözlem ve görüşme">'
    + '<rect x="20" y="20" width="200" height="190" rx="12" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<rect x="250" y="20" width="200" height="190" rx="12" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<circle cx="105" cy="95" r="34" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="105" cy="95" r="12" fill="#111"/>'
    + '<path d="M 60 95 Q 105 45 150 95 Q 105 145 60 95 Z" fill="none" stroke="#111" stroke-width="4"/>'
    + _t(120, 175, "gözlem", 18, "#0e7490", True) + _t(120, 198, "ne yapıyor?", 14, "#7d746a")
    + _insan(315, 150, 0.55, "#2563eb", 4) + _insan(395, 150, 0.55, "#16a34a", 4)
    + _balon(300, 40, 70, 34, 315, 85, "#2563eb", 3) + _t(335, 63, "?", 20, "#2563eb", True)
    + _t(350, 175, "görüşme", 18, "#7c3aed", True) + _t(350, 198, "ne diyor?", 14, "#7d746a")
    + '</svg>')

SVG["iyi_soru"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Açık uçlu soru ve evet-hayır sorusu">'
    + '<rect x="20" y="20" width="430" height="85" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="4"/>'
    + _t(40, 52, "✗ “Şişe yuvası ister misin?”", 17, "#dc2626", True, "start")
    + _t(40, 84, "→ “Evet.” (Hiçbir şey öğrenmedik.)", 16, "#111", False, "start")
    + '<rect x="20" y="120" width="430" height="95" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
    + _t(40, 152, "✓ “Şişeni derste nereye koyuyorsun?”", 17, "#16a34a", True, "start")
    + _t(40, 186, "→ “Yere koyuyorum, ama ayağım çarpıyor.”", 16, "#111", False, "start")
    + '</svg>')

SVG["empati_haritasi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Empati haritası: söylüyor, düşünüyor, yapıyor, hissediyor">'
    + _empati_harita(25, 10, 420, 210, _EMPATI27, 14, 16) + '</svg>')

SVG["kullanici_olcu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kullanıcıların şişeleri farklı ölçülerde">'
    + '<line x1="20" y1="200" x2="450" y2="200" stroke="#8a8378" stroke-width="3"/>'
    + _siseler27(70, 200, 0.58, 60, True, 14)
    + _t(235, 24, "tasarım en büyüğüne de uymalı", 16, "#b45309", True)
    + '</svg>')

SVG["gorusme_karti"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Görüşme soruları kartı">'
    + '<rect x="25" y="12" width="420" height="206" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>'
    + _t(45, 45, "Görüşme soruları", 17, "#7c3aed", True, "start")
    + "".join(_t(45, 82 + i * 34, f"{i + 1}. {q}", 15, "#111", False, "start")
              for i, q in enumerate(("Şişeni derste nereye koyuyorsun?", "Şişen hiç devrildi mi? Ne oldu?",
                                     "Şişen ne büyüklükte? Ölçebilir miyim?", "Sence en zor yanı ne?")))
    + '</svg>')

SVG["siseler_tinkercad"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tinkercad’de kullanıcıların şişeleri ve sıra kenarı">'
    + '<line x1="20" y1="200" x2="450" y2="200" stroke="#8a8378" stroke-width="3"/>'
    + _siseler27(30, 200, 0.6, 45, True, 12)
    + '<rect x="290" y="185" width="150" height="15" fill="#d6d3d1" stroke="#111" stroke-width="3"/>'
    + _t(365, 172, "sıra 25 kalın", 13, "#111", True)
    + '</svg>')


def _s27(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    kart = lambda ic, alt: svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' + ic, alt=alt)
    S1 = lambda i, x: _sise_on(x, 300, _SISELER27[i][1], _SISELER27[i][2], 0.85, _SISELER27[i][0], _SISELER27[i][3], _SISELER27[i][4])
    hepsi = S1(0, 80) + S1(1, 175) + S1(2, 280)
    return {
        "ac": s13["ac"],
        "yeni": svg(G + '<rect x="30" y="20" width="350" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(48, 50, "Buyuk Proje - Kullanici", 22, "#111", True, "start") + _ok(450, 42, 390, 42, "#16a34a", 6) +
                    _t(520, 50, "yeni ad", 20, "#16a34a", True), alt="Yeni tasarımın adı"),
        "sorular": kart(_t(55, 70, "Görüşme soruları", 24, "#7c3aed", True, "start") +
                        "".join(_t(55, 125 + i * 48, f"{i + 1}. {q}", 20, "#111", False, "start")
                                for i, q in enumerate(("Şişeni derste nereye koyuyorsun?", "Şişen hiç devrildi mi? Ne oldu?",
                                                       "Şişen ne büyüklükte? Ölçebilir miyim?", "Sence en zor yanı ne?"))),
                        "Görüşme soruları"),
        "gorusme": svg(_insan(200, 300, 1.1, "#2563eb", 6) + _insan(440, 300, 1.1, "#16a34a", 6) +
                       _balon(90, 30, 220, 80, 200, 150, "#2563eb", 4) + _t(200, 78, "Nereye koyuyorsun?", 17, "#2563eb", True) +
                       _balon(350, 30, 220, 80, 440, 150, "#16a34a", 4) + _t(460, 78, "Yere, ama...", 17, "#16a34a", True) +
                       '<rect x="250" y="230" width="130" height="80" fill="#fff" stroke="#111" stroke-width="4"/>' +
                       "".join(f'<line x1="262" y1="{y}" x2="368" y2="{y}" stroke="#cfc6b8" stroke-width="3"/>' for y in (255, 275, 295)),
                       alt="Sıra arkadaşıyla görüşme"),
        "olcu": svg('<rect x="60" y="40" width="300" height="270" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(210, 30, "A4 kısa kenar = 21 cm", 18, "#7d746a", True) +
                    '<circle cx="210" cy="165" r="70" fill="#bbf7d0" stroke="#15803d" stroke-width="5"/>' +
                    '<line x1="140" y1="292" x2="140" y2="85" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/>' +
                    '<line x1="280" y1="292" x2="280" y2="85" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/>' +
                    _ok(150, 285, 270, 285, "#dc2626", 4) + _ok(270, 285, 150, 285, "#dc2626", 4) +
                    _t(210, 278, "7,5 cm", 18, "#dc2626", True) +
                    _t(490, 140, "Şişeyi kâğıda koy,", 18, "#111") + _t(490, 168, "iki yanını işaretle,", 18, "#111") +
                    _t(490, 196, "arasını cetvelle ölç.", 18, "#111") + _t(490, 240, "Boyunu da ölç.", 18, "#16a34a", True),
                    alt="Şişenin çapını ölçmek"),
        "pet": svg(G + S1(0, 280) + _t(470, 150, "Cylinder", 20, "#111", True) + _t(470, 178, "65 × 65 × 200", 20, "#1d4ed8", True) +
                   _t(150, 150, "1 birim = 1 mm", 20, "#16a34a", True), alt="Pet şişe"),
        "matara": svg(G + S1(0, 120) + S1(1, 260) + _t(500, 150, "Cylinder", 20, "#111", True) +
                      _t(500, 178, "75 × 75 × 250", 20, "#15803d", True), alt="Matara"),
        "termos": svg(G + hepsi + _t(500, 150, "Cylinder", 20, "#111", True) + _t(500, 178, "85 × 85 × 260", 20, "#dc2626", True),
                      alt="Termos"),
        "cetvel": svg(G + hepsi + '<line x1="280" y1="70" x2="352" y2="70" stroke="#b45309" stroke-width="4"/>' +
                      '<line x1="280" y1="60" x2="280" y2="80" stroke="#b45309" stroke-width="4"/>' +
                      '<line x1="352" y1="60" x2="352" y2="80" stroke="#b45309" stroke-width="4"/>' +
                      _t(316, 55, "85", 20, "#b45309", True) + _t(510, 150, "Ruler (cetvel)", 20, "#b45309", True) +
                      _t(510, 178, "ölçüleri kontrol et", 18, "#7d746a"), alt="Ruler ile ölçmek"),
        "sira": svg(G + hepsi + '<rect x="400" y="280" width="200" height="20" fill="#d6d3d1" stroke="#111" stroke-width="4"/>' +
                    _t(500, 240, "sıra kenarı", 20, "#111", True) + _t(500, 266, "Box 200 × 100 × 25", 18, "#7d746a"),
                    alt="Sıra kenarı"),
        "sirala": svg(G + hepsi + '<rect x="270" y="60" width="92" height="245" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="10 7"/>' +
                      _t(500, 130, "en kalın şişe:", 20, "#dc2626", True) + _t(500, 158, "termos, 85 mm", 20, "#111") +
                      _t(500, 200, "yuva buna da", 18, "#b45309", True) + _t(500, 224, "uymalı", 18, "#b45309", True),
                      alt="En kalın şişe"),
        "harita": svg(_empati_harita(30, 20, 580, 300, _EMPATI27, 19, 21), alt="Empati haritası"),
        "ihtiyac": kart(_t(55, 70, "Tasarımım şunları yapmalı:", 23, "#b45309", True, "start") +
                        "".join(_t(55, 125 + i * 48, "☐ " + q, 20, "#111", False, "start")
                                for i, q in enumerate(("şişeyi klavyeden uzakta tutmalı", "şişe devrilmemeli",
                                                       "85 mm'lik termosu da almalı", "şişe kolay alınıp konmalı"))),
                        "İhtiyaç listesi"),
    }


def _ses27():
    return {"tasarim-27": {
        "course": "tasarim", "no": 27,
        "title": "Kullanıcı Araştırması ve Empati Haritası",
        "aim": "Projenin kullanıcılarını gözlem ve açık uçlu sorularla araştırmak, öğrendiklerini empati haritasına "
               "yerleştirmek ve kullanıcıların eşyalarını ölçerek tasarımın uyması gereken koşulları yazmak; "
               "Tinkercad'de kullanıcıların şişelerini gerçek ölçüleriyle modellemek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Miro panosu yerine empati haritası A4'e çizilir; kullanıcıların eşyaları "
                    "Tinkercad'de gerçek ölçüleriyle modellenir.",
        "backup": "Tinkercad açılmazsa şişeler A4'e önden ve ölçekli çizilir (1 cm = 1 kare gibi); en kalını "
                  "işaretlenir. Görüşme, empati haritası ve ihtiyaç listesi aynen yapılır.",
        "notebook": {
            "kazanim": "Projesinin kullanıcılarını gözlem ve açık uçlu sorularla araştırır. Öğrendiklerini empati "
                       "haritasıyla düzenler ve kullanıcı ölçülerinden tasarım koşulları çıkarır.",
            "etkinlik": "Kullanıcı araştırması, iyi soru, empati haritası ve kullanıcı ölçüleri konuşuldu. İkili "
                        "görüşme yapıldı, şişeler ölçüldü ve Tinkercad'de gerçek ölçüleriyle modellendi.",
        },
        "yol": ("4. yılda büyük projede kullanıcıyla görüşmek ve ölçü almak ilk iş olacak. Bugün doğru soruyu sormayı "
                "ve dinlediğini düzenlemeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Kullanıcını tanıyor musun?",
             "lead": "Geçen hafta bir sorun seçtik. Ama o sorunu yaşayan kişiyi gerçekten tanıyor muyuz? Ne diyor, ne "
                     "yapıyor, ne hissediyor, eşyaları ne büyüklükte?",
             "question": "Sorununu yaşayan kişiye hangi soruyu sormak isterdin?",
             "link": "Empati haftalarında kullanıcının yerine geçmeyi öğrenmiştik. Bugün bunu kendi projemizde yapıyoruz.",
             "svg": SVG["kullanici_olcu"]},
            {"kind": "kavram", "no": 1, "name": "Kullanıcı Araştırması",
             "definition": "Kullanıcı araştırması, tasarımı kullanacak kişileri tanımak için yaptığımız çalışmadır. İki "
                           "yolu var: gözlem (ne yaptığına bakmak) ve görüşme (ne düşündüğünü sormak).",
             "examples": ["Gözlem: derste arkadaşların şişelerini nereye koyuyor?",
                          "Görüşme: “Şişen hiç devrildi mi? Ne oldu?”"],
             "ask": "Gözlem ile görüşme arasındaki fark ne?", "svg": SVG["kullanici_arastirma"]},
            {"kind": "kavram", "no": 2, "name": "İyi Soru",
             "definition": "İyi soru açık uçludur: cevabı “evet” ya da “hayır” değildir, kullanıcının anlatmasını sağlar. "
                           "“Nasıl, ne zaman, nerede, neden” ile başlayan sorular kullanıcıyı konuşturur.",
             "examples": ["Kötü: “Şişe yuvası ister misin?” Cevap “evet”; hiçbir şey öğrenmedik.",
                          "İyi: “Şişeni derste nereye koyuyorsun?” Cevap: “Yere, ama ayağım çarpıyor.”"],
             "ask": "“Şişen büyük mü?” sorusunu nasıl açık uçlu yaparsın?", "svg": SVG["iyi_soru"]},
            {"kind": "kavram", "no": 3, "name": "Empati Haritası",
             "definition": "Empati haritası, kullanıcıdan öğrendiklerimizi dört kutuya yerleştirdiğimiz bir çizimdir: "
                           "ne söylüyor, ne düşünüyor, ne yapıyor, ne hissediyor.",
             "examples": ["Söylüyor: “Şişem hep devriliyor.” Düşünüyor: “Bilgisayar bozulursa?”",
                          "Yapıyor: şişeyi yere koyuyor. Hissediyor: korkuyor, sıkılıyor."],
             "ask": "Bir kullanıcının ne hissettiğini nasıl anlayabiliriz?", "svg": SVG["empati_haritasi"]},
            {"kind": "kavram", "no": 4, "name": "Kullanıcı Ölçüleri",
             "definition": "Tasarımın kullanıcıya uyması için onun eşyalarını ölçeriz. Kullanıcıların eşyaları farklı "
                           "büyüklükte olabilir; tasarım en büyüğüne de uymalıdır.",
             "examples": ["Can'ın pet şişesi 6,5 cm, Elif'in matarası 7,5 cm, Zeynep'in termosu 8,5 cm genişliğinde "
                          "(örnek ölçüler).",
                          "Yuva yalnız pet şişeye göre yapılırsa termos sığmaz."],
             "ask": "Neden yalnız kendi şişemizi ölçmek yetmez?", "svg": SVG["kullanici_olcu"]},
            {"kind": "video", "title": "Mert Soruyor",
             "note": "İzlerken bakın: Mert'in ilk sorusu neden işe yaramadı, sonra ne değiştirdi?",
             "ask": "Mert görüşmelerden ne öğrendi?"},
            {"kind": "gorev", "no": 1, "title": "Görüşme ve Ölçü",
             "steps": ["A4'e dört açık uçlu görüşme sorusu yaz.",
                       "Sıra arkadaşınla görüş: o kullanıcı, sen tasarımcı; sonra yer değiştirin.",
                       "Cevapları kısa notlarla yaz.",
                       "Arkadaşının şişesini ölç: genişliği ve boyu (cetvel ya da A4'ün 21 cm'lik kısa kenarı).",
                       "Sıranın kalınlığını da ölç."],
             "svg": SVG["gorusme_karti"],
             "note": "Sözünü kesme; kullanıcı konuşsun, sen yaz."},
            {"kind": "gorev", "no": 2, "title": "Şişeler ve Empati Haritası",
             "steps": ["Tinkercad'de “Buyuk Proje - Kullanici” adlı yeni tasarım aç (1 birim = 1 mm).",
                       "Şişeleri gerçek ölçüleriyle yap: Cylinder 65 × 200, 75 × 250, 85 × 260.",
                       "Sıra kenarı: Box 200 × 100 × 25; Ruler ile ölçüleri kontrol et.",
                       "A4'e empati haritasını çiz ve görüşme notlarını yerleştir.",
                       "İhtiyaç listesini yaz: tasarımım şunları yapmalı…"],
             "svg": SVG["siseler_tinkercad"],
             "note": "Örnek ölçüler yerine kendi sınıfında ölçtüğün sayıları kullan."},
            {"kind": "kontrol",
             "items": ["En az dört açık uçlu soru sordum.",
                       "Empati haritasının dört kutusunu doldurdum.",
                       "Şişeleri gerçek ölçüleriyle Tinkercad'de yaptım.",
                       "İhtiyaç listemde en büyük eşyayı da düşündüm."],
             "extra": "Erken bitirdiysen: bir kullanıcı kartı hazırla: adı, yaşı, şişesi, en büyük derdi ve bir sözü."},
            {"kind": "gunluk",
             "question": "Görüşmede seni en çok şaşırtan cevap hangisiydi? Tasarımını nasıl değiştirebilir?",
             "closing": "Son söz: Önce kullanıcıyı dinle, sonra tasarla."},
        ],
        "kahoot": {"title": "Oturum 27 - Kullanıcı Araştırması ve Empati Haritası", "count": 20, "url": "https://create.kahoot.it/creator/e19c02a9-3644-4b2d-bf60-fda7a6e745ca"},
        "video": "assets/tasarim-27-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr27(svg, box, grid, HANDLE, _ust):
    s = _s27(svg, box, grid, HANDLE, _ust)
    return {"tasarim-27": {
        "title": "Tinkercad'de Kullanıcılarımın Şişeleri",
        "intro": "Bugün kullanıcılarını araştıracaksın. Önce sıra arkadaşınla görüşüp şişesini ölçeceksin. Sonra "
                 "Tinkercad'de şişeleri gerçek ölçüleriyle yapacak, empati haritanı ve ihtiyaç listeni yazacaksın. "
                 "Örnekteki ölçüler yerine kendi ölçtüklerini kullanabilirsin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni tasarım",
             "d": "Yeni bir 3B tasarım oluştur ve adını “Buyuk Proje - Kullanici” yap. Bundan sonra gerçek ölçüyle "
                  "çalışıyoruz: Tinkercad'de 1 birim 1 milimetredir.",
             "stuck": "Geçen haftaki tasarımı silme; ikisi de projenin parçası.",
             "svg": s["yeni"]},
            {"t": "Görüşme soruları",
             "d": "A4'e dört açık uçlu soru yaz. Örnek: Şişeni derste nereye koyuyorsun? Şişen hiç devrildi mi, ne oldu? "
                  "Şişen ne büyüklükte? Sence en zor yanı ne?",
             "stuck": "Sorunun cevabı “evet” ya da “hayır” olabiliyorsa başına “nasıl”, “nerede” ya da “neden” ekle.",
             "svg": s["sorular"]},
            {"t": "Görüşme",
             "d": "Sıra arkadaşın kullanıcı, sen tasarımcısın. Sorularını sor, cevapları kısa notlarla yaz. Sonra yer "
                  "değiştirin. Kendi sorunun başkaysa kendi kullanıcını düşünerek sor.",
             "stuck": "Arkadaşın kısa cevap verirse “Biraz daha anlatır mısın?” de.",
             "svg": s["gorusme"]},
            {"t": "Ölçü al",
             "d": "Arkadaşının şişesini A4'ün üstüne koy, iki yanını kalemle işaretle ve arasını cetvelle ölç. Cetvel "
                  "yoksa A4'ün kısa kenarının 21 cm olduğunu kullan. Şişenin boyunu ve sıranın kalınlığını da ölç.",
             "stuck": "Santimetreyi milimetreye çevirmek için 10 ile çarp: 7,5 cm = 75 mm.",
             "svg": s["olcu"]},
            {"t": "Pet şişe",
             "d": "Cylinder getir: 65, 65, yükseklik 200, açık mavi. Bu, Can'ın pet şişesi (örnek ölçü). Kendi ölçtüğün "
                  "bir şişe varsa onun sayılarını yaz.",
             "stuck": "Şişe ekrana sığmıyorsa fare tekeriyle uzaklaş.",
             "svg": s["pet"]},
            {"t": "Matara",
             "d": "Cylinder getir: 75, 75, yükseklik 250, yeşil. Bu, Elif'in matarası. Pet şişenin yanına koy.",
             "stuck": "Şişeler birbirinin içine girdiyse aralarını aç.",
             "svg": s["matara"]},
            {"t": "Termos",
             "d": "Cylinder getir: 85, 85, yükseklik 260, kırmızı. Bu, Zeynep'in termosu. Diğerlerinin yanına koy.",
             "stuck": "Sayı kutusu kaybolduysa şekle bir kez tıkla, beyaz noktalar yeniden görünür.",
             "svg": s["termos"]},
            {"t": "Ruler ile kontrol",
             "d": "Sağ üstteki Ruler'a (cetvel) bas ve çalışma düzlemine koy. Termosa tıkla: genişliği ve boyu sayı "
                  "olarak görünür. 85 ve 260 mı?",
             "stuck": "Ruler'ı kaldırmak için köşesindeki X'e bas.",
             "svg": s["cetvel"]},
            {"t": "Sıra kenarı",
             "d": "Box getir: 200, 100, yükseklik 25, gri. Bu, sıranın kenarı; 25 mm sıranın kalınlığı. Kendi sıranı "
                  "ölçtüysen onun kalınlığını yaz.",
             "stuck": "Kalınlığı yükseklik kutusuna yaz; genişlik ve derinlik kutuları başka.",
             "svg": s["sira"]},
            {"t": "En büyüğü bul",
             "d": "Şişeleri inceden kalına sırala. En kalın şişe hangisi? Örnekte termos, 85 mm. Tasarımın ona da uymalı. "
                  "Bu modelleri silme; ileride testte kullanacağız.",
             "stuck": "İki şişe aynı kalınlıktaysa daha uzun olanı da not al.",
             "svg": s["sirala"]},
            {"t": "Empati haritası",
             "d": "A4'ü dört kutuya böl: Söylüyor, Düşünüyor, Yapıyor, Hissediyor. Ortaya kullanıcını çiz. Görüşme "
                  "notlarını doğru kutulara yaz.",
             "stuck": "“Hissediyor” kutusu boşsa yüz ifadesini ve ses tonunu hatırla: üzgün müydü, kızgın mı?",
             "svg": s["harita"]},
            {"t": "İhtiyaç listesi",
             "d": "Kartına “Tasarımım şunları yapmalı:” yaz ve öğrendiklerinden en az dört madde çıkar. Örnek: şişeyi "
                  "klavyeden uzakta tutmalı, şişe devrilmemeli, 85 mm'lik termosu da almalı, kolay alınıp konmalı.",
             "stuck": "Her maddeyi empati haritandaki bir nota bağla.",
             "svg": s["ihtiyac"]},
        ],
        "video": "assets/tasarim-27-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 28
def _taslak28(x, yb, k=1.0, tur="A", fill=None, lw=4):
    """Önden 3B taslaklar (gerçek ölçü, mm). A: kenar askısı, B: ağır tabanlı stand, C: monitör arkası cep."""
    def r(xx, zz, w, h, f, c="#111"):
        return (f'<rect x="{x + xx * k:.1f}" y="{yb - (zz + h) * k:.1f}" width="{w * k:.1f}" height="{h * k:.1f}" '
                f'fill="{f}" stroke="{c}" stroke-width="{lw}"/>')
    if tur == "A":
        f = fill or "#fde68a"
        return r(27.5, 0, 40, 110, "#d6d3d1") + r(0, 0, 95, 70, f)
    if tur == "B":
        f = fill or "#bfdbfe"
        return r(0, 0, 140, 15, "#d6d3d1") + r(22.5, 15, 95, 80, f)
    f = fill or "#e9d5ff"
    return r(0, 0, 100, 120, f)


_FIKIR28 = (("A", "kenar askısı", "#b45309"), ("B", "ağır tabanlı stand", "#1d4ed8"), ("C", "monitör arkası cep", "#7c3aed"))
_PUAN28 = (("klavyeden uzak", (2, 0, 2)), ("devrilmez", (2, 2, 1)), ("termos sığar", (2, 2, 0)), ("kolay alınır", (1, 2, 1)))


def _puan_tablo(x, y, w, satir_h=34, size=15, vurgu=True, dolu=4):
    """İhtiyaç × fikir puan tablosu (0-1-2). dolu: kaç satır doldurulmuş."""
    sol = w * 0.46
    sw = (w - sol) / 3
    n = len(_PUAN28) + 2
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{n * satir_h}" fill="#fff" stroke="#111" stroke-width="4"/>'
    for i in range(1, n):
        s += f'<line x1="{x}" y1="{y + i * satir_h}" x2="{x + w}" y2="{y + i * satir_h}" stroke="#111" stroke-width="{3 if i in (1, n - 1) else 1.5}"/>'
    for j in range(3):
        s += f'<line x1="{x + sol + j * sw:.1f}" y1="{y}" x2="{x + sol + j * sw:.1f}" y2="{y + n * satir_h}" stroke="#111" stroke-width="2"/>'
    ty = lambda i: y + i * satir_h + satir_h * 0.68
    s += _t(x + 10, round(ty(0), 1), "ihtiyaç", size, "#111", True, "start")
    for j, (h, _, c) in enumerate(_FIKIR28):
        s += _t(round(x + sol + (j + 0.5) * sw, 1), round(ty(0), 1), h, size + 1, c, True)
    top = [0, 0, 0]
    for i, (ad, p) in enumerate(_PUAN28):
        s += _t(x + 10, round(ty(i + 1), 1), ad, size, "#111", False, "start")
        if i < dolu:
            for j in range(3):
                top[j] += p[j]
                s += _t(round(x + sol + (j + 0.5) * sw, 1), round(ty(i + 1), 1), str(p[j]), size, "#111")
    s += _t(x + 10, round(ty(n - 1), 1), "toplam", size, "#111", True, "start")
    if dolu >= len(_PUAN28):
        for j in range(3):
            s += _t(round(x + sol + (j + 0.5) * sw, 1), round(ty(n - 1), 1), str(top[j]), size + 1, "#16a34a" if j == 0 else "#111", True)
        if vurgu:
            s += (f'<rect x="{x + sol + 3:.1f}" y="{y + 3}" width="{sw - 6:.1f}" height="{n * satir_h - 6}" fill="none" '
                  f'stroke="#16a34a" stroke-width="4" stroke-dasharray="10 7"/>')
    return s


def _eskiz_kagit(x, y, w, h, size=14, cizim=True):
    """A4'ü üçe bölünmüş eskiz kâğıdı: her bölmede bir fikir çizimi ve adı."""
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>'
    s += "".join(f'<line x1="{x + w * i / 3:.1f}" y1="{y}" x2="{x + w * i / 3:.1f}" y2="{y + h}" stroke="#cfc6b8" stroke-width="3"/>' for i in (1, 2))
    k = min(w / 3 / 170, h / 190)
    for j, ((h_, _, c), ad) in enumerate(zip(_FIKIR28, ("kenar askısı", "ağır stand", "monitör cebi"))):
        cx = x + w * (j + 0.5) / 3
        s += _t(round(x + w * j / 3 + 10, 1), y + size + 8, h_, size + 4, c, True, "start")
        if cizim:
            tw = (95, 140, 100)[j] * k
            s += _taslak28(cx - tw / 2, y + h - size * 2.6, k, h_, lw=3)
        s += _t(round(cx, 1), round(y + h - size * 0.9, 1), ad, size, c, True)
    return s


SVG["fikir_uretmek"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Önce çok fikir, sonra seçim">'
    + "".join(f'<rect x="{x}" y="{y}" width="110" height="46" rx="10" fill="#fef9c3" stroke="#a16207" stroke-width="3"/>'
              + _t(x + 55, y + 29, a, 14, "#111", True)
              for (x, y), a in zip(((20, 25), (150, 15), (20, 90), (150, 85), (20, 155), (150, 160)),
                                   ("kenar askısı", "ağır stand", "monitör cebi", "duvar rafı", "şişe kılıfı", "yer tutacağı")))
    + _ok(280, 115, 345, 115, "#16a34a", 5)
    + '<rect x="355" y="85" width="100" height="60" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
    + _t(405, 112, "en iyisini", 14, "#16a34a", True) + _t(405, 132, "seç", 14, "#16a34a", True)
    + '</svg>')

SVG["eskiz"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Etiketli hızlı eskiz">'
    + '<rect x="20" y="15" width="430" height="200" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<path d="M 230 40 L 228 170" stroke="#111" stroke-width="3" fill="none"/>'
    + '<path d="M 228 170 L 300 172" stroke="#111" stroke-width="3" fill="none"/>'
    + '<path d="M 140 105 Q 138 175 185 176 Q 228 176 226 105" fill="#fde68a" stroke="#111" stroke-width="3"/>'
    + '<ellipse cx="183" cy="104" rx="43" ry="10" fill="#fff" stroke="#111" stroke-width="3"/>'
    + '<rect x="228" y="40" width="85" height="14" fill="#d6d3d1" stroke="#111" stroke-width="3"/>'
    + _ok(95, 70, 150, 120, "#dc2626", 3) + _t(70, 62, "halka", 15, "#dc2626", True)
    + _ok(380, 60, 318, 50, "#dc2626", 3) + _t(395, 82, "sıraya", 15, "#dc2626", True) + _t(395, 100, "takılır", 15, "#dc2626", True)
    + _ok(95, 175, 140, 160, "#dc2626", 3) + _t(70, 195, "şişe girer", 15, "#dc2626", True)
    + '</svg>')

SVG["fikir_secmek"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Fikirleri ihtiyaç listesine göre puanlamak">'
    + _puan_tablo(40, 10, 390, 34, 15) + '</svg>')

SVG["taslak_3b"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç fikrin Tinkercad’de hızlı taslakları ve termos">'
    + '<line x1="20" y1="200" x2="450" y2="200" stroke="#8a8378" stroke-width="3"/>'
    + _taslak28(30, 200, 0.62, "A") + _taslak28(130, 200, 0.62, "B") + _taslak28(255, 200, 0.62, "C")
    + _sise_on(360, 200, 85, 260, 0.62, "termos", "#fecaca", "#dc2626")
    + _t(59, 224, "A", 16, "#b45309", True) + _t(173, 224, "B", 16, "#1d4ed8", True) + _t(286, 224, "C", 16, "#7c3aed", True)
    + _t(386, 224, "termos", 14, "#dc2626", True)
    + '</svg>')

SVG["eskiz_kagidi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç fikrin eskizleri">'
    + _eskiz_kagit(20, 15, 430, 200, 13) + '</svg>')


def _s28(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    k = 1.1
    A = lambda f=None: _taslak28(60, 300, k, "A", f)
    B = lambda f=None: _taslak28(215, 300, k, "B", f)
    C = lambda f=None: _taslak28(410, 300, k, "C", f)
    T = _sise_on(535, 300, 85, 260, k, "termos", "#fecaca", "#dc2626")
    harf = lambda: (_t(112, 330, "A", 22, "#b45309", True) + _t(292, 330, "B", 22, "#1d4ed8", True) +
                    _t(465, 330, "C", 22, "#7c3aed", True))
    return {
        "ac": s13["ac"],
        "yeni": svg(G + '<rect x="30" y="20" width="330" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(48, 50, "Buyuk Proje - Fikirler", 22, "#111", True, "start") + _ok(440, 42, 370, 42, "#16a34a", 6) +
                    _t(520, 50, "yeni ad", 20, "#16a34a", True), alt="Yeni tasarımın adı"),
        "fikirler": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                        _t(55, 70, "Üç fikrim", 24, "#a16207", True, "start") +
                        "".join(_t(55, 130 + i * 60, f"{h}: {ad}", 22, c, True, "start") for i, (h, ad, c) in enumerate(_FIKIR28)),
                        alt="Üç fikir"),
        "eskiz": svg(_eskiz_kagit(30, 20, 580, 300, 18), alt="Üç eskiz"),
        "A": svg(G + A() + _t(380, 120, "A: kenar askısı", 22, "#b45309", True) +
                 _t(380, 160, "Cylinder 95 × 95 × 70", 18, "#111") + _t(380, 188, "Box 40 × 6 × 110", 18, "#111"),
                 alt="Taslak A"),
        "B": svg(G + A() + B() + _t(470, 120, "B: ağır tabanlı stand", 20, "#1d4ed8", True) +
                 _t(470, 156, "taban 140 × 140 × 15", 18, "#111") + _t(470, 184, "Cylinder 95 × 95 × 80", 18, "#111"),
                 alt="Taslak B"),
        "C": svg(G + A() + B() + C() + _t(520, 90, "C: monitör", 20, "#7c3aed", True) + _t(520, 116, "arkası cep", 20, "#7c3aed", True) +
                 _t(520, 150, "Box 100 × 40 × 120", 17, "#111"), alt="Taslak C"),
        "harf": svg(G + A() + B() + C() + harf() + _t(320, 80, "Text: A, B, C", 22, "#111", True), alt="Harfler"),
        "termos": svg(G + A() + B() + C() + T + _t(300, 60, "Ctrl + C → Ctrl + V", 22, "#16a34a", True) +
                      _t(582, 330, "termos", 18, "#dc2626", True), alt="Termosu yapıştırmak"),
        "ust": _ust('<rect x="60" y="80" width="200" height="140" fill="#fff" stroke="#7d746a" stroke-width="3"/>' +
                    _t(160, 240, "sıranın köşesi", 16, "#7d746a") +
                    '<rect x="150" y="135" width="105" height="80" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="4"/>' +
                    _t(202, 182, "B", 22, "#1d4ed8", True) +
                    '<circle cx="390" cy="140" r="38" fill="#fde68a" stroke="#b45309" stroke-width="4"/>' +
                    '<line x1="265" y1="80" x2="265" y2="230" stroke="#111" stroke-width="4"/>' +
                    _t(390, 147, "A", 22, "#b45309", True) + _t(390, 205, "sıranın dışında", 16, "#b45309", True),
                    "üstten: B sırada yer kaplar"),
        "puan": svg(_puan_tablo(60, 25, 520, 46, 20), alt="Puan tablosu"),
        "sec": svg(G + A("#bbf7d0") + B("#e5e7eb") + C("#e5e7eb") + harf() + _t(112, 150, "★", 40, "#16a34a", True) +
                   _t(380, 100, "seçilen: yeşil", 22, "#16a34a", True) + _t(380, 130, "diğerleri: gri", 20, "#7d746a"),
                   alt="Seçilen fikir"),
        "anlat": svg('<rect x="30" y="20" width="580" height="200" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="6"/>' +
                     _t(55, 65, "Seçtiğim fikir: A, kenar askısı", 22, "#16a34a", True, "start") +
                     _t(55, 110, "Neden: şişeyi sıranın dışında tutuyor,", 20, "#111", False, "start") +
                     _t(55, 145, "termos da sığıyor, en yüksek puanı aldı.", 20, "#111", False, "start") +
                     _insan(200, 335, 0.6, "#2563eb", 5) + _insan(440, 335, 0.6, "#16a34a", 5) +
                     _t(320, 305, "arkadaşına anlat", 20, "#16a34a", True), alt="Seçimini anlatmak"),
    }


def _ses28():
    return {"tasarim-28": {
        "course": "tasarim", "no": 28,
        "title": "Çözüm Fikri ve Eskizler",
        "aim": "İhtiyaç listesine bakarak birbirinden farklı en az üç çözüm fikri üretmek, bunları etiketli eskizlerle "
               "çizmek ve Tinkercad'de hızlı 3B taslaklarla karşılaştırmak; fikirleri ihtiyaçlara göre puanlayıp en "
               "uygununu seçmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "backup": "Tinkercad açılmazsa üç fikir A4'te önden ve üstten çizilir, termos aynı ölçekte yanına çizilir. Puan "
                  "tablosu ve seçim aynen yapılır.",
        "notebook": {
            "kazanim": "İhtiyaçlara göre birden fazla çözüm fikri üretir ve etiketli eskizlerle anlatır. Fikirleri "
                       "ölçütlere göre puanlayıp en uygun olanı seçer.",
            "etkinlik": "Çok fikir üretmek, eskiz, fikir seçmek ve 3B taslak konuşuldu. Üç fikir eskizle çizildi, "
                        "Tinkercad'de hızlı taslaklar yapıldı, puan tablosuyla bir fikir seçildi.",
        },
        "yol": ("4. yılda büyük projede fikirleri karşılaştırıp gerekçesiyle seçmek gerekecek. Bugün tek fikre "
                "takılmadan seçenek üretmeyi ve seçimini açıklamayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Tek fikir yeter mi?",
             "lead": "Geçen hafta kullanıcılarımızı dinledik ve ihtiyaç listemizi yazdık. Şimdi çözüm zamanı. Ama aklımıza "
                     "gelen ilk fikir en iyisi olmayabilir.",
             "question": "İhtiyaç listene bakınca aklına kaç farklı çözüm geliyor?",
             "link": "Fikir üretme haftalarında beyin fırtınası, karar matrisi ve eskizi öğrenmiştik. Bugün üçünü de "
                     "kendi projemizde kullanacağız.",
             "svg": SVG["taslak_3b"]},
            {"kind": "kavram", "no": 1, "name": "Çok Fikir Üretmek",
             "definition": "İyi bir fikre ulaşmanın yolu çok fikir üretmektir. Önce fikirleri eleştirmeden yazarız, sonra "
                           "seçeriz. Fikirler birbirinden farklı olmalı.",
             "examples": ["Şişe için: sıranın kenarına asılan halka, ağır tabanlı stand, monitörün arkasına cep.",
                          "“Mavi halka” ile “kırmızı halka” iki fikir değildir; ikisi aynı fikir."],
             "ask": "Neden ilk fikrimizde durmuyoruz?", "svg": SVG["fikir_uretmek"]},
            {"kind": "kavram", "no": 2, "name": "Eskiz",
             "definition": "Eskiz, bir fikri hızlıca çizip göstermektir. Güzel olmak zorunda değildir, anlaşılır olmalıdır. "
                           "Parçalara ok ve kısa etiketler ekleriz.",
             "examples": ["Halka çizilir, yanına “şişe girer” yazılır.",
                          "Sıraya takılan parçaya ok çizilir: “sıraya takılır”."],
             "ask": "Eskizde etiketler ne işe yarar?", "svg": SVG["eskiz"]},
            {"kind": "kavram", "no": 3, "name": "Fikir Seçmek",
             "definition": "Fikirleri ihtiyaç listemize göre puanlarız: ihtiyacı karşılamıyorsa 0, biraz karşılıyorsa 1, "
                           "tam karşılıyorsa 2. Bu tabloya karar matrisi de denir. En yüksek puanlı ve yapılabilir fikri seçeriz.",
             "examples": ["Monitör arkası cep termosu almıyor: “termos sığar” satırında 0.",
                          "Kenar askısı toplam 7 puanla birinci oldu."],
             "ask": "Puanla seçmek neden “en çok beğendiğimi seçerim”den daha iyidir?", "svg": SVG["fikir_secmek"]},
            {"kind": "kavram", "no": 4, "name": "3B Taslak",
             "definition": "3B taslak, fikri Tinkercad'de birkaç basit şekille hızlıca kurmaktır. Ayrıntı yoktur; yalnız "
                           "büyüklüğü ve yeri görürüz. Fikirleri yan yana ve gerçek ölçüyle karşılaştırırız.",
             "examples": ["Termos modelini taslakların yanına koyunca cebin dar olduğu hemen görülür.",
                          "Üstten bakınca standın sırada ne kadar yer kapladığı görülür."],
             "ask": "Taslakta neden ayrıntı eklemiyoruz?", "svg": SVG["taslak_3b"]},
            {"kind": "video", "title": "Üç Fikir",
             "note": "İzlerken bakın: Mert hangi üç fikri buldu, hangisini neden seçti?",
             "ask": "Monitör arkası cep neden en az puanı aldı?"},
            {"kind": "gorev", "no": 1, "title": "Fikirler ve Eskizler",
             "steps": ["İhtiyaç listene bak; birbirinden farklı üç fikir yaz: A, B, C.",
                       "A4'ü üçe böl, her fikrin eskizini çiz.",
                       "Eskizlere ok ve kısa etiketler ekle.",
                       "Tinkercad'de “Buyuk Proje - Fikirler” adlı yeni tasarım aç.",
                       "Her fikrin hızlı taslağını birkaç şekille kur."],
             "svg": SVG["eskiz_kagidi"],
             "note": "Eskiz güzel olmak zorunda değil, anlaşılır olsun."},
            {"kind": "gorev", "no": 2, "title": "Karşılaştır ve Seç",
             "steps": ["Taslakların önüne Text ile A, B, C yaz.",
                       "Kullanici tasarımından termosu kopyala, buraya yapıştır.",
                       "Taslaklara önden ve üstten bak, termosu yanlarına koy.",
                       "A4'te puan tablosunu doldur: 0, 1 ya da 2.",
                       "En yüksek puanlıyı seç, yeşile boya; nedenini arkadaşına anlat."],
             "svg": SVG["fikir_secmek"],
             "note": "Puanlar eşitse hangisini yapabileceğine bak."},
            {"kind": "kontrol",
             "items": ["Birbirinden farklı üç fikir ürettim.",
                       "Fikirlerimin etiketli eskizlerini çizdim.",
                       "Tinkercad'de üç hızlı taslak kurdum.",
                       "Puan tablosuyla bir fikir seçtim ve nedenini söyleyebiliyorum."],
             "extra": "Erken bitirdiysen: dördüncü bir fikir bul ve tabloya ekle. Seçtiğin fikri geçebiliyor mu?"},
            {"kind": "gunluk",
             "question": "Hangi fikri seçtin, neden? Seçmediğin bir fikrin en güzel yanı neydi?",
             "closing": "Son söz: Çok fikir üret, sonra en iyisini seç."},
        ],
        "kahoot": {"title": "Oturum 28 - Çözüm Fikri ve Eskizler", "count": 20, "url": "https://create.kahoot.it/creator/63277829-1855-4d6e-9ae3-7b16aa300c59"},
        "video": "assets/tasarim-28-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr28(svg, box, grid, HANDLE, _ust):
    s = _s28(svg, box, grid, HANDLE, _ust)
    return {"tasarim-28": {
        "title": "Tinkercad'de Üç Hızlı Taslak",
        "intro": "Bugün sorunun için üç farklı fikir üretecek, eskizlerini çizecek ve Tinkercad'de hızlı taslaklarını "
                 "kuracaksın. Sonra puan tablosuyla en iyisini seçeceksin. Örnek proje şişe yuvası; senin fikirlerin kendi "
                 "sorununa göre olacak. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni tasarım",
             "d": "Yeni bir 3B tasarım oluştur ve adını “Buyuk Proje - Fikirler” yap. Gerçek ölçüyle çalışıyoruz: 1 birim "
                  "1 milimetre.",
             "stuck": "Ad değişmiyorsa sol üstteki ada bir kez tıkla, yazı seçilince yaz.",
             "svg": s["yeni"]},
            {"t": "Üç fikir",
             "d": "Geçen haftaki ihtiyaç listene bak. A4'e birbirinden farklı üç fikir yaz: A, B, C. Örnek: A kenar askısı, "
                  "B ağır tabanlı stand, C monitör arkası cep.",
             "stuck": "Fikir bulamazsan sor: Şişe sıranın üstünde, yanında, altında ya da arkasında nerede durabilir?",
             "svg": s["fikirler"]},
            {"t": "Eskizler",
             "d": "A4'ü dikey iki çizgiyle üçe böl. Her bölmeye bir fikrin eskizini çiz. Parçalara ok çiz ve kısa etiketler "
                  "yaz: “şişe girer”, “sıraya takılır” gibi.",
             "stuck": "Çizim güzel olmak zorunda değil; arkadaşın baktığında anlarsa yeter.",
             "svg": s["eskiz"]},
            {"t": "Taslak A",
             "d": "Kenar askısı: Cylinder 95, 95, yükseklik 70, sarı. Arkasına Box 40, 6, yükseklik 110, gri: sıraya "
                  "takılacak plaka. Ayrıntı yok, yalnız büyüklük.",
             "stuck": "Plaka silindirin içine girdiyse arka kenarına doğru kaydır.",
             "svg": s["A"]},
            {"t": "Taslak B",
             "d": "Ağır tabanlı stand: taban Box 140, 140, yükseklik 15, gri. Üstüne Cylinder 95, 95, yükseklik 80, mavi; 15 "
                  "yukarı kaldır ve tabanın ortasına koy.",
             "stuck": "Silindir tabana gömüldüyse yüksekliğinin 15'ten başladığına bak.",
             "svg": s["B"]},
            {"t": "Taslak C",
             "d": "Monitör arkası cep: Box 100, 40, yükseklik 120, mor. Taslakları aralarında boşluk bırakarak yan yana diz.",
             "stuck": "Taslaklar ekrana sığmıyorsa fare tekeriyle uzaklaş.",
             "svg": s["C"]},
            {"t": "Harfler",
             "d": "Text getir, sağdaki ayar penceresinde yazıyı A yap ve A taslağının önüne koy. Aynı şekilde B ve C'yi yaz. "
                  "Harfler yerde yatar; üstten okunur.",
             "stuck": "Yazı değişmiyorsa Text satırındaki eski yazıyı silip yeniden yaz.",
             "svg": s["harf"]},
            {"t": "Termosu getir",
             "d": "Tasarımlar sayfasından “Buyuk Proje - Kullanici”yı aç, termosu seç, Ctrl + C'ye bas. “Buyuk Proje - "
                  "Fikirler”e dön ve Ctrl + V'ye bas. Termosu taslakların yanına koy.",
             "stuck": "Yapıştırma olmazsa termosu burada yeniden yap: Cylinder 85, 85, yükseklik 260.",
             "svg": s["termos"]},
            {"t": "Önden ve üstten bak",
             "d": "Önden bak: termos hangi taslağa sığmaz? Sonra TOP'tan bak: hangisi sıranın üstünde yer kaplar? "
                  "Gördüklerini not al.",
             "stuck": "Termos ile cebi karşılaştır: cebin derinliği 40, termos 85.",
             "svg": s["ust"]},
            {"t": "Puan tablosu",
             "d": "A4'e tablo çiz: satırlara ihtiyaç listendeki maddeler, sütunlara A, B, C. Her kutuya 0, 1 ya da 2 yaz: "
                  "karşılamıyor, biraz, tam. Sonra toplamları yaz.",
             "stuck": "Notlarına bak: termos C'ye sığmıyorsa “termos sığar” satırında C'ye 0.",
             "svg": s["puan"]},
            {"t": "Seç ve boya",
             "d": "En yüksek puanlı ve yapabileceğin fikri seç. Tinkercad'de onun taslağını yeşile, diğerlerini griye boya. "
                  "Eskizinin yanına bir yıldız çiz.",
             "stuck": "Puanlar eşitse kendine sor: Hangisini Tinkercad'de yapabilirim?",
             "svg": s["sec"]},
            {"t": "Seçimini anlat",
             "d": "A4'e iki cümle yaz: “Seçtiğim fikir… Neden: …” Sonra sıra arkadaşına anlat. O da sana anlatsın.",
             "stuck": "Nedeni yazarken puan tablosundaki en yüksek puanlara bak.",
             "svg": s["anlat"]},
        ],
        "video": "assets/tasarim-28-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 29
# Prototip (şişe yuvası, gerçek ölçü, mm). v1: bardak Ø100 × 70, iç Ø90 (taban 4), arka plaka 40 × 6 × 110,
# kelepçe kolları 40 × 40 × 6 (alt kol 73, üst kol 104; aralık 25 = sıra kalınlığı). v2: bardak 100 yüksek,
# plaka 140, ön tarafta parmak oyuğu 30 × 40.

def _yuva(x0, yb, k=1.0, gor="yan", v=1, ic=True, plaka=True, kelepce=False, delik=False, numara=False,
          oyuk=False, sira=False, renk="#fde68a", lw=4, bg="#fff", kesik=True, sise=None):
    """sise: (çap, boy, dolgu, çizgi) ise şişe bardağın içinde çizilir."""
    H = 70 if v == 1 else 100
    P = H + 40
    gap = 25
    gri, kes = "#d6d3d1", ' stroke-dasharray="8 6"'

    def rect(px, py, w, h, f, c="#111", d=""):
        return (f'<rect x="{px:.1f}" y="{py:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" stroke="{c}" '
                f'stroke-width="{lw}"{d}/>')

    def poly(pts, f, c="#111", d=""):
        return (f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="{f}" stroke="{c}" '
                f'stroke-width="{lw}"{d}/>')

    def path(pts, c="#7d746a"):
        return (f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="none" stroke="{c}" '
                f'stroke-width="{max(2, lw - 1)}"{kes}/>')

    s = ""
    if gor == "yan":
        Y = lambda y: x0 + y * k
        Z = lambda z: yb - z * k
        R = lambda y, z, w, h, f, c="#111", d="": rect(Y(y), Z(z + h), w * k, h * k, f, c, d)
        if sira:
            s += R(104, H + 9, 200, gap, "#e7e5e4", "#78716c")
        if plaka:
            s += R(98, 0, 6, P, gri)
        if kelepce:
            s += R(104, P - 6, 40, 6, gri) + R(104, H + 3, 40, 6, gri)
        if numara:
            s += R(114, P, 20, 3, "#1d4ed8", "#1d4ed8")
        if sise:
            s += R(50 - sise[0] / 2, 4, sise[0], sise[1], sise[2], sise[3])
        if oyuk:
            s += poly([(Y(0), Z(0)), (Y(100), Z(0)), (Y(100), Z(H)), (Y(5), Z(H)), (Y(5), Z(H - 40)), (Y(0), Z(H - 40))], renk)
        else:
            s += R(0, 0, 100, H, renk)
        if ic and kesik:
            s += path([(Y(5), Z(H)), (Y(5), Z(4)), (Y(95), Z(4)), (Y(95), Z(H))])
        if delik:
            s += R(46, 0, 8, 4, "none", "#7d746a", kes)
        return s
    if gor == "on":
        X = lambda x: x0 + (x + 50) * k
        Z = lambda z: yb - z * k
        if plaka:
            s += rect(X(-20), Z(P), 40 * k, P * k, gri)
        if numara:
            s += rect(X(-10), Z(P + 3), 20 * k, 3 * k, "#1d4ed8", "#1d4ed8")
        if sise:
            s += rect(X(-sise[0] / 2), Z(4 + sise[1]), sise[0] * k, sise[1] * k, sise[2], sise[3])
        if oyuk:
            s += poly([(X(-50), Z(0)), (X(50), Z(0)), (X(50), Z(H)), (X(15), Z(H)), (X(15), Z(H - 40)),
                       (X(-15), Z(H - 40)), (X(-15), Z(H)), (X(-50), Z(H))], renk)
        else:
            s += rect(X(-50), Z(H), 100 * k, H * k, renk)
        if ic and kesik:
            s += path([(X(-45), Z(H)), (X(-45), Z(4)), (X(45), Z(4)), (X(45), Z(H))])
        if delik:
            s += rect(X(-4), Z(4), 8 * k, 4 * k, "none", "#7d746a", kes)
        return s
    # üstten: ön (y = 0) altta, sıra yukarıda
    X = lambda x: x0 + (x + 50) * k
    Yp = lambda y: yb - y * k
    if sira:
        s += rect(X(-110), Yp(304), 220 * k, 200 * k, "#e7e5e4", "#78716c")
    if kelepce:
        s += rect(X(-20), Yp(144), 40 * k, 40 * k, gri)
    if plaka:
        s += rect(X(-20), Yp(104), 40 * k, 6 * k, gri)
    s += f'<circle cx="{X(0):.1f}" cy="{Yp(50):.1f}" r="{50 * k:.1f}" fill="{renk}" stroke="#111" stroke-width="{lw}"/>'
    if ic:
        s += f'<circle cx="{X(0):.1f}" cy="{Yp(50):.1f}" r="{45 * k:.1f}" fill="{bg}" stroke="#111" stroke-width="{lw}"/>'
    if sise:
        s += f'<circle cx="{X(0):.1f}" cy="{Yp(50):.1f}" r="{sise[0] / 2 * k:.1f}" fill="{sise[2]}" stroke="{sise[3]}" stroke-width="{lw}"/>'
    if oyuk:
        s += rect(X(-15), Yp(7), 30 * k, 9 * k, bg, bg) + \
             f'<polyline points="{X(-15):.1f},{Yp(-1):.1f} {X(-15):.1f},{Yp(7):.1f} {X(15):.1f},{Yp(7):.1f} {X(15):.1f},{Yp(-1):.1f}" ' \
             f'fill="none" stroke="#111" stroke-width="{lw}"/>'
    if delik:
        s += f'<circle cx="{X(0):.1f}" cy="{Yp(50):.1f}" r="{4 * k:.1f}" fill="none" stroke="#7d746a" stroke-width="{max(2, lw - 1)}"{kes}/>'
    if numara:
        s += _t(round(X(0), 1), round(Yp(118), 1), "12", round(16 * k, 1), "#1d4ed8", True)
    return s


SVG["prototip_nedir"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Taslaktan prototipe">'
    + '<line x1="20" y1="185" x2="450" y2="185" stroke="#8a8378" stroke-width="3"/>'
    + _taslak28(45, 185, 0.9, "A", lw=3)
    + _ok(170, 120, 230, 120, "#16a34a", 5)
    + _yuva(260, 185, 1.15, "yan", lw=3)
    + _t(88, 214, "taslak: büyüklük", 15, "#7d746a", True) + _t(330, 214, "prototip: gerçek ölçü, içi boş", 15, "#16a34a", True)
    + '</svg>')

SVG["govde_iskelet"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Önce gövde, sonra iskelet, sonra ayrıntılar">'
    + '<line x1="15" y1="175" x2="455" y2="175" stroke="#8a8378" stroke-width="3"/>'
    + _yuva(20, 175, 0.85, "yan", plaka=False, lw=3)
    + _yuva(165, 175, 0.85, "yan", lw=3)
    + _yuva(305, 175, 0.85, "yan", kelepce=True, numara=True, delik=True, lw=3)
    + _t(62, 205, "1. gövde", 16, "#b45309", True) + _t(210, 205, "2. iskelet", 16, "#111", True)
    + _t(375, 205, "3. ayrıntı", 16, "#16a34a", True) + _t(375, 224, "(gelecek hafta)", 13, "#7d746a")
    + '</svg>')

SVG["ici_bos"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Cylinder ve Hole ile içi boş bardak">'
    + '<line x1="15" y1="170" x2="455" y2="170" stroke="#8a8378" stroke-width="3"/>'
    + '<rect x="25" y="86" width="100" height="84" fill="#fde68a" stroke="#111" stroke-width="3"/>'
    + _t(140, 132, "+", 30, "#111", True)
    + '<rect x="160" y="82" width="90" height="84" fill="#f5f5f4" stroke="#7d746a" stroke-width="3" stroke-dasharray="8 6"/>'
    + _t(272, 132, "=", 30, "#111", True)
    + _yuva(300, 170, 1.2, "on", plaka=False, lw=3)
    + _t(75, 196, "Cylinder 100", 14, "#b45309", True) + _t(75, 214, "yükseklik 70", 13, "#7d746a")
    + _t(205, 196, "Hole 90", 14, "#7d746a", True) + _t(205, 214, "4 yukarı", 13, "#7d746a")
    + _t(360, 196, "Group → kap", 14, "#16a34a", True) + _t(360, 214, "taban 4, duvar 5", 13, "#7d746a")
    + '</svg>')

SVG["pay"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Termos ile delik arasında pay">'
    + '<circle cx="120" cy="105" r="72" fill="#fde68a" stroke="#111" stroke-width="4"/>'
    + '<circle cx="120" cy="105" r="66" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<circle cx="120" cy="105" r="56" fill="#fecaca" stroke="#dc2626" stroke-width="4"/>'
    + _t(120, 112, "85", 20, "#dc2626", True) + _t(120, 205, "delik 90: rahat girer ✓", 15, "#16a34a", True)
    + '<circle cx="350" cy="105" r="68" fill="#fde68a" stroke="#111" stroke-width="4"/>'
    + '<circle cx="350" cy="105" r="61" fill="#fecaca" stroke="#dc2626" stroke-width="4"/>'
    + _t(350, 112, "85", 20, "#dc2626", True) + _t(350, 205, "delik 85: sıkışır ✗", 15, "#dc2626", True)
    + '</svg>')

SVG["plan29"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ölçülü plan: önden ve yandan">'
    + '<rect x="15" y="10" width="440" height="210" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
    + _yuva(55, 195, 1.15, "on", lw=3)
    + _yuva(260, 195, 1.15, "yan", lw=3)
    + _t(112, 30, "önden", 14, "#7d746a", True) + _t(330, 30, "yandan", 14, "#7d746a", True)
    + _t(112, 215, "100", 13, "#dc2626", True) + _t(40, 160, "70", 13, "#dc2626", True)
    + _t(160, 75, "110", 13, "#dc2626", True) + _t(320, 215, "100", 13, "#dc2626", True)
    + '</svg>')

SVG["termos_dene"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üstten bakış: termos bardağa sığıyor">'
    + _yuva(140, 215, 1.6, "ust")
    + '<circle cx="220" cy="135" r="68" fill="#fecaca" fill-opacity="0.85" stroke="#dc2626" stroke-width="4"/>'
    + _t(220, 142, "termos 85", 18, "#dc2626", True) + _t(400, 120, "iç 90", 18, "#111", True)
    + _t(400, 150, "sığdı ✓", 18, "#16a34a", True)
    + '</svg>')


def _s29(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    k = 2.0
    return {
        "ac": s13["ac"],
        "yeni": svg(G + '<rect x="30" y="20" width="350" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(48, 50, "Buyuk Proje - Prototip", 22, "#111", True, "start") + _ok(450, 42, 390, 42, "#16a34a", 6) +
                    _t(520, 50, "yeni ad", 20, "#16a34a", True), alt="Yeni tasarımın adı"),
        "plan": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                    _yuva(90, 290, 1.6, "on", lw=3) + _yuva(350, 290, 1.6, "yan", lw=3) +
                    _t(170, 50, "önden", 18, "#7d746a", True) + _t(445, 50, "yandan", 18, "#7d746a", True) +
                    _t(170, 312, "100", 17, "#dc2626", True) + _t(65, 240, "70", 17, "#dc2626", True) +
                    _t(235, 140, "110", 17, "#dc2626", True) + _t(203, 105, "40", 17, "#dc2626", True) +
                    _t(430, 312, "100", 17, "#dc2626", True) + _t(530, 180, "6", 17, "#dc2626", True),
                    alt="Ölçülü plan"),
        "bardak": svg(G + _yuva(120, 300, k, "on", ic=False, plaka=False) + _t(480, 160, "Cylinder", 22, "#111", True) +
                      _t(480, 190, "100 × 100 × 70", 22, "#b45309", True), alt="Bardak"),
        "hole": svg(G + _yuva(120, 300, k, "on", ic=False, plaka=False) +
                    '<rect x="130" y="152" width="180" height="140" fill="#f5f5f4" fill-opacity="0.7" stroke="#7d746a" stroke-width="4" stroke-dasharray="10 7"/>' +
                    _t(480, 150, "Cylinder 90 × 90 × 70", 19, "#111", True) + _t(480, 180, "Hole yap", 20, "#7d746a", True) +
                    _t(480, 210, "4 yukarı", 20, "#16a34a", True), alt="İç boşluk"),
        "hizala": svg(G + _yuva(120, 300, k, "on", plaka=False) + _t(480, 150, "ikisini seç:", 20, "#111", True) +
                      _t(480, 180, "Align → ortala", 22, "#16a34a", True), alt="Hizalama"),
        "grup": _ust(f'<circle cx="320" cy="160" r="100" fill="#fde68a" stroke="#111" stroke-width="5"/>'
                     f'<circle cx="320" cy="160" r="90" fill="#fff" stroke="#111" stroke-width="5"/>' +
                     _t(320, 167, "içi boş", 22, "#16a34a", True) + _t(530, 90, "Group", 24, "#0e7490", True),
                     "üstten: kap oldu"),
        "plaka": svg(G + _yuva(150, 300, k, "yan", plaka=True) + _t(480, 120, "arka plaka", 22, "#111", True) +
                     _t(480, 150, "Box 40 × 6 × 110", 20, "#7d746a") + _t(480, 190, "yandan bak", 18, "#16a34a", True),
                     alt="Arka plaka"),
        "ust": _ust(_yuva(200, 300, 2.2, "ust") + _t(500, 100, "plaka bardağın", 20, "#111", True) +
                    _t(500, 128, "arkasına değsin", 20, "#111", True), "üstten bakış"),
        "termos": _ust(_yuva(200, 300, 2.2, "ust") +
                       '<circle cx="310" cy="190" r="93" fill="#fecaca" fill-opacity="0.85" stroke="#dc2626" stroke-width="4"/>' +
                       _t(310, 197, "85", 24, "#dc2626", True) + _t(530, 120, "termos 85", 20, "#dc2626", True) +
                       _t(530, 150, "iç 90", 20, "#111", True) + _t(530, 185, "sığdı ✓", 22, "#16a34a", True),
                       "termosu dene"),
        "grup2": svg(G + _yuva(150, 300, k, "yan") +
                     '<rect x="135" y="68" width="250" height="245" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                     _t(500, 150, "Group", 24, "#0e7490", True) + _t(500, 180, "(Multicolor)", 20, "#0e7490"), alt="Group"),
        "karsilastir": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                           _t(55, 70, "Planım ile Tinkercad aynı mı?", 23, "#111", True, "start") +
                           "".join(_t(55, 125 + i * 45, a, 20, "#111", False, "start") + _t(450, 125 + i * 45, "✓", 24, "#16a34a", True)
                                   for i, a in enumerate(("bardak 100 × 70", "iç boşluk 90, taban 4", "plaka 40 × 6 × 110",
                                                          "termos sığıyor"))), alt="Plan karşılaştırma"),
        "gunluk": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                      _t(55, 70, "Prototip günlüğüm", 23, "#b45309", True, "start") +
                      _t(55, 125, "Bugün kurdum: bardak, iç boşluk, arka plaka.", 19, "#111", False, "start") +
                      _t(55, 175, "Zorlandım: Hole'u ortalamak.", 19, "#111", False, "start") +
                      _t(55, 225, "Gelecek hafta: kelepçe, süzgeç deliği,", 19, "#16a34a", False, "start") +
                      _t(55, 255, "sıra numarası.", 19, "#16a34a", False, "start"), alt="Prototip günlüğü"),
    }


def _ses29():
    return {"tasarim-29": {
        "course": "tasarim", "no": 29,
        "title": "Prototip Üretimi: Gövde ve İskelet",
        "aim": "Seçilen fikrin prototipine ölçülü bir planla başlamak; önce taşıyıcı parçaları kurmak, Hole ile içi boş "
               "gövde yapmak ve kullanıcının eşyasının rahat girmesi için pay bırakmak; Tinkercad'de prototipin gövdesini "
               "ve iskeletini gerçek ölçüyle kurmak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık planda bu hafta için dijital araç yok; sınıfta malzeme olmadığından prototip gövdesi "
                    "Tinkercad'de gerçek ölçüyle kurulur.",
        "backup": "Tinkercad açılmazsa prototip A4'e önden, yandan ve üstten ölçülü çizilir; iç boşluk kesik çizgiyle "
                  "gösterilir. Termos aynı ölçekte üstten çizilip sığıp sığmadığına bakılır.",
        "notebook": {
            "kazanim": "Seçtiği fikrin prototipine ölçülü bir planla başlar. Gövdeyi ve taşıyıcı parçaları gerçek ölçüyle "
                       "kurar, içi boş şekil yapar ve pay bırakır.",
            "etkinlik": "Prototip, gövde ve iskelet, içi boş şekil ve pay konuşuldu. A4'e ölçülü plan çizildi; Tinkercad'de "
                        "Cylinder ve Hole ile bardak, arka plaka kuruldu ve termos denendi.",
        },
        "yol": ("4. yılda büyük projenin prototipini ölçülü bir planla, adım adım kuracak. Bugün işe taşıyıcı parçalardan "
                "başlamayı ve ölçüyle çalışmayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Taslaktan prototipe",
             "lead": "Geçen hafta üç taslak arasından birini seçtik. Taslak yalnız büyüklüğü gösteriyordu. Bugün onu gerçek "
                     "ölçülü, içi boş, denenebilir bir prototipe dönüştürmeye başlıyoruz.",
             "question": "Bir evi yaparken işe hangi parçalardan başlanır?",
             "link": "Prototip haftalarında düşük sadakatli modelleri tanımıştık. Şimdi kendi fikrimizin daha gerçekçi "
                     "modelini yapıyoruz.",
             "svg": SVG["prototip_nedir"]},
            {"kind": "kavram", "no": 1, "name": "Prototip",
             "definition": "Prototip, fikrin denenebilir ilk modelidir. Taslaktan farkı: gerçek ölçülüdür ve işe yarayıp "
                           "yaramadığını görebiliriz.",
             "examples": ["Taslak A dolu bir silindirdi; prototipte içi boş bir bardak olacak, termos içine girecek.",
                          "Prototip mükemmel olmak zorunda değil; denenip geliştirilecek."],
             "ask": "Taslak ile prototip arasındaki fark ne?", "svg": SVG["prototip_nedir"]},
            {"kind": "kavram", "no": 2, "name": "Gövde ve İskelet",
             "definition": "Önce tasarımı taşıyan ana parçaları kurarız: gövde ve iskelet. Ayrıntılar (delik, yazı, süs) "
                           "sonra gelir. Ev yaparken de önce temel ve duvarlar yapılır, boya en son.",
             "examples": ["Gövde: şişenin girdiği bardak. İskelet: bardağı sıraya bağlayacak arka plaka.",
                          "Kelepçe, süzgeç deliği ve sıra numarası gelecek haftanın ayrıntıları."],
             "ask": "Ayrıntıya önce başlarsak ne olur?", "svg": SVG["govde_iskelet"]},
            {"kind": "kavram", "no": 3, "name": "İçi Boş Şekil",
             "definition": "Bir şeklin içini boşaltmak için içine daha küçük bir şekil koyup onu Hole yaparız ve ikisini "
                           "gruplarız. Hole'u biraz yukarı kaldırırsak altta taban kalır.",
             "examples": ["Cylinder 100 + Hole 90 (4 yukarı) = tabanı 4 mm, duvarı 5 mm olan bardak.",
                          "Duvar kalınlığı: (100 − 90) ÷ 2 = 5 mm."],
             "ask": "Hole'u yukarı kaldırmasaydık ne olurdu?", "svg": SVG["ici_bos"]},
            {"kind": "kavram", "no": 4, "name": "Pay",
             "definition": "Bir şeyin bir yere rahatça girmesi için biraz boşluk bırakırız; buna pay denir. Delik tam eşya "
                           "kadar olursa sıkışır.",
             "examples": ["Termos 85 mm, delik 90 mm: her yanda 2,5 mm pay, rahat girer.",
                          "Delik 85 mm olsaydı termos sıkışırdı; hiç girmeyebilirdi."],
             "ask": "Ayakkabın neden ayağından biraz büyüktür?", "svg": SVG["pay"]},
            {"kind": "video", "title": "Mert'in Prototipi",
             "note": "İzlerken bakın: Mert işe hangi parçayla başladı, termosu nasıl denedi?",
             "ask": "Mert neden deliği 90 mm yaptı?"},
            {"kind": "gorev", "no": 1, "title": "Plan ve Gövde",
             "steps": ["A4'e prototipin ölçülü planını çiz: önden ve yandan.",
                       "Tinkercad'de “Buyuk Proje - Prototip” adlı tasarım aç.",
                       "Bardak: Cylinder 100 × 100 × 70.",
                       "İç boşluk: Cylinder 90 × 90 × 70, Hole yap, 4 yukarı.",
                       "İkisini Align ile ortala ve Group yap."],
             "svg": SVG["plan29"],
             "note": "Kendi prototipinin ana gövdesi neyse onu kur; yöntem aynı."},
            {"kind": "gorev", "no": 2, "title": "İskelet ve Deneme",
             "steps": ["Arka plaka: Box 40 × 6 × 110, bardağın arkasına.",
                       "Termosu Kullanici tasarımından yapıştır.",
                       "TOP'tan bak: termos bardağa sığıyor mu?",
                       "Bardak ve plakayı Group yap (Multicolor).",
                       "Planı Tinkercad ile karşılaştır, prototip günlüğünü yaz."],
             "svg": SVG["termos_dene"],
             "note": "Termosu silme; yanına çek, gelecek haftalarda da kullanacağız."},
            {"kind": "kontrol",
             "items": ["Prototipimin ölçülü planını çizdim.",
                       "Hole ile içi boş bir gövde yaptım.",
                       "Taşıyıcı parçayı (iskelet) ekledim.",
                       "Kullanıcının eşyasının rahat girdiğini denedim."],
             "extra": "Erken bitirdiysen: prototipin üstten görünüşünü de A4'e ölçülü çiz."},
            {"kind": "gunluk",
             "question": "Prototipini kurarken seni en çok ne zorladı? Nasıl çözdün?",
             "closing": "Son söz: Önce gövde, sonra ayrıntı."},
        ],
        "kahoot": {"title": "Oturum 29 - Prototip: Gövde ve İskelet", "count": 20, "url": "https://create.kahoot.it/creator/6df9ca75-743d-4bd0-b7ce-271db97a0e7e"},
        "video": "assets/tasarim-29-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr29(svg, box, grid, HANDLE, _ust):
    s = _s29(svg, box, grid, HANDLE, _ust)
    return {"tasarim-29": {
        "title": "Tinkercad'de Prototipin Gövdesi",
        "intro": "Bugün seçtiğin fikrin prototipine başlıyorsun. Önce ölçülü planını çizecek, sonra Tinkercad'de gövdeyi ve "
                 "taşıyıcı parçayı gerçek ölçüyle kuracaksın. Örnekte şişe yuvasının bardağı ve arka plakası var. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Yeni tasarım",
             "d": "Yeni bir 3B tasarım oluştur ve adını “Buyuk Proje - Prototip” yap. 1 birim 1 milimetre.",
             "stuck": "Ad değişmiyorsa sol üstteki ada bir kez tıkla, yazı seçilince yaz.",
             "svg": s["yeni"]},
            {"t": "Ölçülü plan",
             "d": "A4'e prototipini önden ve yandan çiz, ölçülerini yaz. Örnek: bardak 100 genişlik, 70 yükseklik; arka plaka "
                  "40 genişlik, 6 kalınlık, 110 yükseklik. İç boşluğu kesik çizgiyle göster.",
             "stuck": "Önden çizim: karşıdan bakınca gördüğün. Yandan çizim: yan taraftan bakınca gördüğün.",
             "svg": s["plan"]},
            {"t": "Bardak",
             "d": "Cylinder getir: 100, 100, yükseklik 70, sarı. Bu, şişenin gireceği gövde.",
             "stuck": "Silindir çok küçük göründüyse sayıları yeniden yaz ve Enter'a bas.",
             "svg": s["bardak"]},
            {"t": "İç boşluk",
             "d": "Bir Cylinder daha getir: 90, 90, yükseklik 70. Sağdaki pencereden Hole'u seç. Siyah koniyle 4 yukarı "
                  "kaldır. Böylece altta 4 mm taban kalacak.",
             "stuck": "Hole'u bulamazsan şekle tıkla; sağdaki pencerede Solid'in yanındaki çizgili kutu Hole'dur.",
             "svg": s["hole"]},
            {"t": "Ortala",
             "d": "İki silindiri birlikte seç, Align'a bas (L tuşu da olur). Çıkan noktalardan iki yönün ortadaki noktasına "
                  "tıkla. Hole tam ortaya gelir.",
             "stuck": "İkisini seçmek için fareyle çevrelerine bir kutu çiz.",
             "svg": s["hizala"]},
            {"t": "Group: kap oldu",
             "d": "İkisi seçiliyken Group'a bas. TOP'tan bak: bardağın içi boş olmalı. Duvar 5 mm, taban 4 mm.",
             "stuck": "İçi dolu görünüyorsa Hole'u seçmeyi unutmuşsundur; Ungroup yapıp yeniden dene.",
             "svg": s["grup"]},
            {"t": "Arka plaka",
             "d": "Box getir: 40, 6, yükseklik 110, gri. Yandan bak ve plakayı bardağın arkasına koy; bardağa biraz girsin ki "
                  "sağlam birleşsin. Bu, bardağı sıraya bağlayacak iskelet.",
             "stuck": "Yan görünüş için küpteki RIGHT yüzüne tıkla.",
             "svg": s["plaka"]},
            {"t": "Üstten kontrol",
             "d": "TOP'tan bak: plaka bardağın arkasının ortasında mı? Değilse ikisini seçip Align ile sağ-sol ortala.",
             "stuck": "Yalnız sağ-sol ortalanacak; ön-arka hizalamayı değiştirme.",
             "svg": s["ust"]},
            {"t": "Termosu dene",
             "d": "“Buyuk Proje - Kullanici”dan termosu Ctrl + C ile kopyala, buraya Ctrl + V ile yapıştır. Termosu bardağın "
                  "içine taşı ve TOP'tan bak: duvarlara değmeden giriyor mu? Sonra yanına çek.",
             "stuck": "Yapıştırma olmazsa termosu yeniden yap: Cylinder 85, 85, yükseklik 260.",
             "svg": s["termos"]},
            {"t": "Group",
             "d": "Bardağı ve plakayı seç, Group'a bas, Multicolor'u seç. Termos gruba girmesin.",
             "stuck": "Termos da seçildiyse Shift'e basılı tutup ona tıkla, seçimden çıkar.",
             "svg": s["grup2"]},
            {"t": "Planla karşılaştır",
             "d": "A4'teki planına bak. Tinkercad'deki ölçüler aynı mı? Her satırın yanına ✓ koy; farklıysa hangisinin doğru "
                  "olduğuna karar ver ve düzelt.",
             "stuck": "Ölçüyü görmek için parçaya tıkla ya da Ruler kullan.",
             "svg": s["karsilastir"]},
            {"t": "Prototip günlüğü",
             "d": "A4'e üç satır yaz: Bugün ne kurdum? Beni ne zorladı? Gelecek hafta ne ekleyeceğim? Örnek: kelepçe, süzgeç "
                  "deliği, sıra numarası.",
             "stuck": "Gelecek hafta için ihtiyaç listene bak: hangi ihtiyaç henüz karşılanmadı?",
             "svg": s["gunluk"]},
        ],
        "video": "assets/tasarim-29-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}




# ---------------------------------------------------------------- TASARIM 30
_TERMOS = (85, 260, "#fecaca", "#dc2626")

SVG["islev"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Her parçanın bir işi: kelepçe, süzgeç deliği, sıra numarası">'
    + _yuva(150, 200, 1.35, "yan", kelepce=True, delik=True, numara=True, sira=True, lw=3)
    + _ok(95, 60, 290, 50, "#1d4ed8", 3) + _t(70, 52, "numara:", 14, "#1d4ed8", True) + _t(70, 70, "kimin?", 14, "#1d4ed8")
    + _ok(355, 150, 335, 104, "#111", 3) + _t(380, 168, "kelepçe:", 14, "#111", True) + _t(380, 186, "sıraya takılır", 13, "#111")
    + _ok(95, 205, 210, 198, "#0e7490", 3) + _t(55, 200, "delik:", 14, "#0e7490", True) + _t(55, 218, "su akar", 13, "#0e7490")
    + '</svg>')

SVG["kelepce"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kelepçe: iki kol arasında sıra kalınlığı kadar boşluk">'
    + '<rect x="190" y="88" width="270" height="62" fill="#e7e5e4" stroke="#78716c" stroke-width="3"/>'
    + '<rect x="160" y="20" width="16" height="200" fill="#d6d3d1" stroke="#111" stroke-width="3"/>'
    + '<rect x="176" y="72" width="110" height="16" fill="#d6d3d1" stroke="#111" stroke-width="3"/>'
    + '<rect x="176" y="150" width="110" height="16" fill="#d6d3d1" stroke="#111" stroke-width="3"/>'
    + '<line x1="320" y1="88" x2="320" y2="150" stroke="#dc2626" stroke-width="3"/>'
    + _t(345, 125, "25", 18, "#dc2626", True) + _t(390, 125, "sıra", 16, "#78716c", True)
    + _t(231, 62, "üst kol", 14, "#111", True) + _t(231, 188, "alt kol", 14, "#111", True)
    + _t(80, 120, "plaka", 14, "#111", True)
    + '</svg>')

SVG["ayrintilar"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Süzgeç deliği ve sıra numarası">'
    + _yuva(35, 205, 1.35, "on", delik=True, numara=True, lw=3)
    + _yuva(250, 206, 1.35, "ust", kelepce=True, delik=True, numara=True, lw=3)
    + _t(102, 222, "önden", 13, "#7d746a", True) + _t(317, 228, "üstten", 13, "#7d746a", True)
    + _t(420, 70, "12", 16, "#1d4ed8", True) + _t(420, 90, "numara", 13, "#1d4ed8")
    + _t(420, 160, "Ø8", 16, "#0e7490", True) + _t(420, 180, "delik", 13, "#0e7490")
    + '</svg>')

SVG["kelepce_olcu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kelepçe kolları: alt kol 73, üst kol 104 yukarıda">'
    + _yuva(30, 215, 1.25, "yan", kelepce=True, sira=True, lw=3)
    + _t(330, 180, "alt kol: 73 yukarı", 14, "#111", True) + _t(330, 200, "üst kol: 104 yukarı", 14, "#111", True)
    + _t(330, 220, "arası: 104 − 79 = 25", 14, "#dc2626", True)
    + '</svg>')

SVG["kullanim"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kolay ve güvenli kullanım: yuvarlatılmış köşe">'
    + '<rect x="50" y="50" width="120" height="90" fill="#d6d3d1" stroke="#111" stroke-width="4"/>'
    + '<rect x="290" y="50" width="120" height="90" rx="16" fill="#d6d3d1" stroke="#111" stroke-width="4"/>'
    + _t(110, 175, "köşeli: ele batar ✗", 15, "#dc2626", True) + _t(350, 175, "Radius 2: yumuşak ✓", 15, "#16a34a", True)
    + _t(235, 215, "kullanıcı her gün elleyecek", 15, "#7d746a", True)
    + '</svg>')

SVG["takili_v1"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Prototip v1 sıraya takılı, termos içinde">'
    + _yuva(110, 222, 0.75, "yan", kelepce=True, delik=True, numara=True, sira=True, lw=3, sise=_TERMOS)
    + _t(380, 140, "sıra", 15, "#78716c", True) + _t(65, 120, "termos", 15, "#dc2626", True)
    + '</svg>')

SVG["islev_tablo"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Parça ve işlev tablosu">'
    + '<rect x="25" y="12" width="420" height="206" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<line x1="25" y1="52" x2="445" y2="52" stroke="#111" stroke-width="3"/><line x1="200" y1="12" x2="200" y2="218" stroke="#111" stroke-width="2"/>'
    + _t(112, 40, "parça", 16, "#111", True) + _t(322, 40, "işi", 16, "#111", True)
    + "".join(_t(40, 82 + i * 31, a, 14, "#111", False, "start") + _t(215, 82 + i * 31, b, 14, "#16a34a", False, "start")
              for i, (a, b) in enumerate((("bardak", "şişeyi tutar"), ("arka plaka", "bardağı taşır"), ("kelepçe", "sıraya takılır"),
                                          ("süzgeç deliği", "dökülen su akar"), ("sıra numarası", "kimin olduğu belli olur"))))
    + '</svg>')


def _s30(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    K = 1.4
    Y = lambda **kw: _yuva(40, 305, K, "yan", **kw)
    return {
        "ac": s13["ac"],
        "ac2": svg(G + '<rect x="30" y="20" width="350" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                   _t(48, 50, "Buyuk Proje - Prototip", 22, "#111", True, "start") + _ok(450, 42, 390, 42, "#16a34a", 6) +
                   _t(520, 50, "aç", 20, "#16a34a", True) + _yuva(220, 290, 1.4, "yan", lw=3), alt="Prototipi açmak"),
        "liste": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                     '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/><line x1="270" y1="20" x2="270" y2="320" stroke="#111" stroke-width="3"/>' +
                     _t(150, 58, "eklenecek parça", 20, "#111", True) + _t(440, 58, "işi", 20, "#111", True) +
                     "".join(_t(50, 125 + i * 60, a, 20, "#111", False, "start") + _t(290, 125 + i * 60, b, 20, "#16a34a", False, "start")
                             for i, (a, b) in enumerate((("kelepçe", "sıraya takılır"), ("süzgeç deliği", "dökülen su akar"),
                                                         ("sıra numarası", "kimin olduğu belli olur"), ("yuvarlak köşe", "ele batmaz")))),
                     alt="İşlev listesi"),
        "sira": svg(G + Y(sira=True) + _t(340, 230, "sıra kenarı", 20, "#78716c", True) +
                    _t(340, 256, "Box 200 × 100 × 25", 18, "#7d746a") + _t(340, 282, "79 yukarı", 18, "#16a34a", True),
                    alt="Sıra kenarı"),
        "alt": svg(G + Y(sira=True) +
                   f'<rect x="{40 + 104 * K:.1f}" y="{305 - 79 * K:.1f}" width="{40 * K:.1f}" height="{6 * K:.1f}" fill="#d6d3d1" stroke="#111" stroke-width="4"/>' +
                   _t(340, 250, "alt kol", 20, "#111", True) + _t(340, 278, "Box 40 × 40 × 6, 73 yukarı", 17, "#7d746a"),
                   alt="Alt kol"),
        "ust": svg(G + Y(sira=True, kelepce=True) + _t(340, 250, "üst kol", 20, "#111", True) +
                   _t(340, 278, "Box 40 × 40 × 6, 104 yukarı", 17, "#7d746a"), alt="Üst kol"),
        "olc": svg(G + Y(sira=True, kelepce=True) +
                   f'<line x1="{40 + 128 * K:.1f}" y1="{305 - 79 * K:.1f}" x2="{40 + 128 * K:.1f}" y2="{305 - 104 * K:.1f}" stroke="#dc2626" stroke-width="4"/>' +
                   _t(340, 250, "kollar arası: 25", 20, "#dc2626", True) + _t(340, 278, "sıra tam oturur ✓", 18, "#16a34a", True),
                   alt="Kollar arası ölçü"),
        "delik": svg(G + _yuva(120, 300, 2.0, "on", delik=True) + _t(480, 210, "süzgeç deliği", 20, "#0e7490", True) +
                     _t(480, 238, "Cylinder 8 × 8 × 10 → Hole", 17, "#7d746a") + _t(480, 266, "tabanın ortasına", 17, "#7d746a"),
                     alt="Süzgeç deliği"),
        "numara": _ust(_yuva(170, 292, 1.55, "ust", kelepce=True, delik=True, numara=True) +
                       _t(510, 70, "Text: 12", 22, "#1d4ed8", True) + _t(510, 98, "yükseklik 3", 18, "#7d746a") +
                       _t(510, 126, "110 yukarı", 18, "#16a34a", True), "üstten: sıra numarası"),
        "yuvarlak": svg('<rect x="80" y="70" width="180" height="140" fill="#d6d3d1" stroke="#111" stroke-width="6"/>' +
                        '<rect x="380" y="70" width="180" height="140" rx="22" fill="#d6d3d1" stroke="#111" stroke-width="6"/>' +
                        _ok(280, 140, 360, 140, "#16a34a", 6) + _t(170, 250, "köşeli", 20, "#dc2626", True) +
                        _t(470, 250, "Radius 2", 20, "#16a34a", True) + _t(320, 40, "plaka ve kollar", 20, "#111", True),
                        alt="Köşeleri yuvarlatmak"),
        "grup": svg(G + Y(sira=True, kelepce=True, delik=True, numara=True) +
                    f'<rect x="25" y="{305 - 116 * K:.1f}" width="{144 * K + 30:.1f}" height="{116 * K + 10:.1f}" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                    _t(390, 250, "Group", 20, "#0e7490", True) + _t(390, 278, "sıra ve termos hariç", 18, "#7d746a"), alt="Group"),
        "son": svg(G + _yuva(150, 300, 1.0, "yan", kelepce=True, delik=True, numara=True, sira=True, sise=_TERMOS) +
                   _t(500, 60, "takılı hâli", 22, "#16a34a", True) + _t(500, 90, "termos içinde,", 18, "#111") +
                   _t(500, 116, "kelepçe sırada", 18, "#111"), alt="Takılı hâli"),
        "tablo": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                     _t(55, 65, "Her parçanın bir işi var mı?", 22, "#111", True, "start") +
                     "".join(_t(55, 115 + i * 42, a, 19, "#111", False, "start") + _t(560, 115 + i * 42, "✓", 24, "#16a34a", True)
                             for i, a in enumerate(("bardak: şişeyi tutar", "arka plaka: bardağı taşır", "kelepçe: sıraya takılır",
                                                    "süzgeç deliği: su akar", "sıra numarası: kimin olduğu belli"))),
                     alt="İşlev kontrolü"),
    }


def _ses30():
    return {"tasarim-30": {
        "course": "tasarim", "no": 30,
        "title": "Prototip Üretimi: Detaylar ve İşlevsellik",
        "aim": "Prototipe her biri bir işe yarayan ayrıntılar eklemek: tasarımı yerine bağlayan bir kelepçe, küçük işlevsel "
               "delikler ve kullanıcıya yardım eden bir etiket; kolay ve güvenli kullanım için kenarları yumuşatmak; "
               "Tinkercad'de bunları gerçek ölçüyle kurup sıra modeliyle denemek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "backup": "Tinkercad açılmazsa prototip A4'e yandan çizilir: sıra kenarı, kelepçenin iki kolu (aralarında 25 mm), "
                  "süzgeç deliği ve sıra numarası eklenir; parça-işlev tablosu aynen doldurulur.",
        "notebook": {
            "kazanim": "Prototipine her biri bir işe yarayan ayrıntılar ekler. Parçaları ölçüye göre yerleştirir, "
                       "kullanım kolaylığını ve güvenliği düşünür.",
            "etkinlik": "İşlev, kelepçe, ayrıntılar ve kullanım kolaylığı konuşuldu. Tinkercad'de kelepçe, süzgeç deliği, "
                        "sıra numarası eklendi, köşeler yuvarlatıldı ve prototip sıra modeliyle denendi.",
        },
        "yol": ("4. yılda büyük projenin her parçasını bir işe bağlayarak tasarlayacak. Bugün “bu parça ne işe yarıyor?” "
                "diye sormayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Bu parça ne işe yarıyor?",
             "lead": "Geçen hafta prototipin gövdesini ve iskeletini kurduk. Bugün ayrıntılar zamanı. Ama her ayrıntı bir işe "
                     "yaramalı; süs olsun diye parça eklemiyoruz.",
             "question": "Prototipine hangi parçayı eklersen kullanıcının işi kolaylaşır?",
             "link": "Geçen hafta “önce gövde, sonra ayrıntı” dedik. Şimdi ayrıntıları ekliyoruz.",
             "svg": SVG["takili_v1"]},
            {"kind": "kavram", "no": 1, "name": "İşlev",
             "definition": "İşlev, bir parçanın yaptığı iştir. Tasarıma bir parça eklerken “Bu ne işe yarıyor?” diye sorarız. "
                           "Bir işe yaramayan parça gereksizdir.",
             "examples": ["Kelepçe: yuvayı sıraya takar. Süzgeç deliği: içine su dökülürse akıp gider.",
                          "Sıra numarası: herkes kendi yuvasını bulur."],
             "ask": "Bir işe yaramayan parçayı neden çıkarırız?", "svg": SVG["islev"]},
            {"kind": "kavram", "no": 2, "name": "Kelepçe",
             "definition": "Kelepçe, bir parçayı bir yere sabitler. İki kol arasında, tutunacağı şeyin kalınlığı kadar boşluk "
                           "bırakırız. Bu yüzden önce ölçü alırız.",
             "examples": ["Sıra 25 mm kalınsa kolların arası da 25 mm olur.",
                          "Aralık küçükse kelepçe sıraya girmez; büyükse sallanır."],
             "ask": "Sıra 30 mm olsaydı kollar arası ne olmalıydı?", "svg": SVG["kelepce"]},
            {"kind": "kavram", "no": 3, "name": "Ayrıntılar",
             "definition": "Küçük ayrıntılar büyük farklar yaratır: küçük bir delik, bir yazı, bir işaret. Ayrıntıyı doğru yere "
                           "ve doğru ölçüde koyarız.",
             "examples": ["Bardağın tabanının ortasına 8 mm'lik süzgeç deliği.",
                          "Üst kolun üstüne 3 mm yüksekliğinde sıra numarası: üstten okunur."],
             "ask": "Numarayı neden üst kolun üstüne koyduk?", "svg": SVG["ayrintilar"]},
            {"kind": "kavram", "no": 4, "name": "Kolay ve Güvenli Kullanım",
             "definition": "Tasarımı kullanıcı her gün elleyecek. Keskin köşeler ele batabilir; köşeleri yuvarlatırız. Parçalar "
                           "kolay görünür ve kolay ulaşılır olmalı.",
             "examples": ["Tinkercad'de Box'ın Radius ayarı köşeleri yuvarlatır: Radius 2.",
                          "Şişe sıranın dışında durduğu için alırken el klavyeye çarpmaz."],
             "ask": "Sınıfındaki hangi eşyanın köşesi yuvarlatılmış?", "svg": SVG["kullanim"]},
            {"kind": "video", "title": "Her Parçanın Bir İşi Var",
             "note": "İzlerken bakın: Mert hangi parçaları ekledi, her biri ne işe yarıyor?",
             "ask": "Süzgeç deliği ne işe yarar?"},
            {"kind": "gorev", "no": 1, "title": "Kelepçe",
             "steps": ["A4'e parça-işlev tablosu çiz: eklenecek parça ve işi.",
                       "“Buyuk Proje - Prototip” tasarımını aç.",
                       "Sıra kenarı: Box 200 × 100 × 25, 79 yukarı, plakanın arkasına.",
                       "Alt kol: Box 40 × 40 × 6, 73 yukarı; üst kol: aynı, 104 yukarı.",
                       "Yandan bak: sıra kolların arasına tam oturuyor mu?"],
             "svg": SVG["kelepce_olcu"],
             "note": "Kendi sıranın kalınlığını ölçtüysen kolların arasını ona göre ayarla."},
            {"kind": "gorev", "no": 2, "title": "Ayrıntılar",
             "steps": ["Süzgeç deliği: Cylinder 8 × 8 × 10, Hole, tabanın ortasına.",
                       "Sıra numarası: Text, yükseklik 3, üst kolun üstüne.",
                       "Plaka ve kolların köşelerini Radius 2 ile yuvarlat.",
                       "Sıra ve termos dışındaki her şeyi Group yap.",
                       "Termosu bardağa koy, takılı hâline yandan bak; tabloyu bitir."],
             "svg": SVG["islev_tablo"],
             "note": "Her parçanın işini tabloya yazamıyorsan o parçayı çıkarmayı düşün."},
            {"kind": "kontrol",
             "items": ["Eklediğim her parçanın işini söyleyebiliyorum.",
                       "Kelepçenin kolları arasını ölçüye göre ayarladım.",
                       "Küçük ayrıntıları (delik, numara) doğru yere koydum.",
                       "Köşeleri yuvarlattım ve prototipi takılı hâliyle denedim."],
             "extra": "Erken bitirdiysen: kelepçenin üst koluna, sıraya daha sıkı tutunsun diye küçük bir çıkıntı ekle ve işini "
                      "tabloya yaz."},
            {"kind": "gunluk",
             "question": "Prototipine eklediğin en önemli ayrıntı hangisi? Kullanıcının işini nasıl kolaylaştırıyor?",
             "closing": "Son söz: Her parçanın bir işi olsun."},
        ],
        "kahoot": {"title": "Oturum 30 - Prototip: Detaylar ve İşlevsellik", "count": 20, "url": "https://create.kahoot.it/creator/5efa2a65-02d0-42da-a52c-88e8bf49b291"},
        "video": "assets/tasarim-30-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr30(svg, box, grid, HANDLE, _ust):
    s = _s30(svg, box, grid, HANDLE, _ust)
    return {"tasarim-30": {
        "title": "Tinkercad'de Kelepçe ve Ayrıntılar",
        "intro": "Bugün prototipine her biri bir işe yarayan ayrıntılar ekleyeceksin: kelepçe, süzgeç deliği, sıra numarası "
                 "ve yuvarlak köşeler. Sonra prototipini sıra modeline takıp deneyeceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Prototipini aç",
             "d": "Tasarımlar sayfasında “Buyuk Proje - Prototip”i bul ve aç. Geçen hafta kurduğun bardak ve plaka orada.",
             "stuck": "Tasarımı bulamazsan tasarımlar sayfasındaki arama kutusuna Prototip yaz.",
             "svg": s["ac2"]},
            {"t": "Parça-işlev tablosu",
             "d": "A4'e iki sütunlu tablo çiz: eklenecek parça ve işi. Örnek: kelepçe, sıraya takılır; süzgeç deliği, dökülen "
                  "su akar; sıra numarası, kimin olduğu belli olur; yuvarlak köşe, ele batmaz.",
             "stuck": "İşini yazamadığın parçayı ekleme.",
             "svg": s["liste"]},
            {"t": "Sıra kenarı",
             "d": "Box getir: 200, 100, yükseklik 25, açık gri. 79 yukarı kaldır ve yandan bakarak plakanın arkasına koy. Bu, "
                  "kelepçeyi denemek için sıranın kenarı. (Kullanici tasarımındakini de yapıştırabilirsin.)",
             "stuck": "Yan görünüş için küpteki RIGHT yüzüne tıkla.",
             "svg": s["sira"]},
            {"t": "Alt kol",
             "d": "Box getir: 40, 40, yükseklik 6, gri. 73 yukarı kaldır. Plakanın arkasına, sıranın altına koy.",
             "stuck": "Kol plakadan ayrık duruyorsa plakaya değene kadar kaydır.",
             "svg": s["alt"]},
            {"t": "Üst kol",
             "d": "Alt kolu seç, Ctrl + D ile kopyala ve 104 yukarı kaldır. Üst kol sıranın üstüne oturur.",
             "stuck": "Kopya yana kaydıysa önden bak ve alt kolun tam üstüne getir.",
             "svg": s["ust"]},
            {"t": "Aralığı ölç",
             "d": "Ruler ile ya da yandan bakarak kontrol et: iki kolun arası 25 mm mi? Sıra kenarı kolların arasına tam "
                  "oturuyor mu?",
             "stuck": "Alt kolun üstü 79, üst kolun altı 104: 104 − 79 = 25.",
             "svg": s["olc"]},
            {"t": "Süzgeç deliği",
             "d": "Cylinder getir: 8, 8, yükseklik 10. Hole yap. Bardakla birlikte seçip Align ile tabanın ortasına getir. "
                  "Yerde (0 yükseklikte) dursun ki tabanı delsin.",
             "stuck": "Delik görünmüyorsa bardakla birlikte gruplamayı unutmuşsundur; Group'a bas.",
             "svg": s["delik"]},
            {"t": "Sıra numarası",
             "d": "Text getir, yazıyı kendi sıra numaran yap (örnek: 12). Yüksekliği 3, mavi. 110 yukarı kaldır ve üst kolun "
                  "üstüne koy. Üstten okunur.",
             "stuck": "Yazı çok büyükse genişliğini 20 yap; üst kolun içine sığsın.",
             "svg": s["numara"]},
            {"t": "Köşeleri yuvarlat",
             "d": "Plakayı seç; sağdaki pencerede Radius'u 2 yap. Aynısını iki kol için de yap. Köşeler artık ele batmaz.",
             "stuck": "Radius görünmüyorsa parçayı Ungroup yap; Radius yalnız tek bir Box'ta görünür.",
             "svg": s["yuvarlak"]},
            {"t": "Group",
             "d": "Bardak, plaka, kollar, delik ve numarayı seç, Group'a bas, Multicolor'u seç. Sıra kenarı ve termos gruba "
                  "girmesin.",
             "stuck": "Sıra da seçildiyse Shift'e basılı tutup ona tıkla, seçimden çıkar.",
             "svg": s["grup"]},
            {"t": "Takılı hâli",
             "d": "Termosu bardağın içine koy (taban 4 yukarıda). Yandan bak: termos bardakta, kelepçe sırada. Prototipin "
                  "kullanılırken böyle görünecek.",
             "stuck": "Termos bardağın içinde görünmüyorsa 4 yukarı kaldır.",
             "svg": s["son"]},
            {"t": "Tabloyu bitir",
             "d": "Parça-işlev tablonun her satırına bak. Her parça işini yapıyor mu? Yapıyorsa ✓ koy. Prototip günlüğüne bugün "
                  "eklediklerini yaz.",
             "stuck": "Bir parça işini yapmıyorsa yerini ya da ölçüsünü düzelt.",
             "svg": s["tablo"]},
        ],
        "video": "assets/tasarim-30-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}



# ---------------------------------------------------------------- TASARIM 31
def _test_yan(x0, yb, k, i, renk="#fde68a", egik=0, lw=3, bg="#fff", kelepce=False, v=1, eksen="kenar", **kw):
    """Yandan prototip (v1 ya da v2) ve içinde _SISELER27[i] şişesi; egik derece kadar şişe yana yatar."""
    tur, cap, boy, fill, col, _ = _SISELER27[i]
    sise = _sise_on(x0 + (50 - cap / 2) * k, yb - 4 * k, cap, boy, k, tur, fill, col, lw)
    if egik:
        ex = x0 + ((50 - cap / 2) if eksen == "taban" else 50) * k
        ey = yb - (4 if eksen == "taban" else (70 if v == 1 else 100)) * k
        sise = f'<g transform="rotate({egik} {ex:.1f} {ey:.1f})">{sise}</g>'
    return sise + _yuva(x0, yb, k, "yan", v=v, renk=renk, lw=lw, bg=bg, kelepce=kelepce, **kw)


def _parmak_ust(cx, cy, k, lw=3, bg="#fff"):
    """Üstten: bardak (iç 90), içinde termos (85) ve sığmayan parmak."""
    return (f'<circle cx="{cx}" cy="{cy}" r="{50 * k:.1f}" fill="#fde68a" stroke="#111" stroke-width="{lw}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{45 * k:.1f}" fill="{bg}" stroke="#111" stroke-width="{lw}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{42.5 * k:.1f}" fill="#fecaca" stroke="#dc2626" stroke-width="{lw}"/>'
            f'<ellipse cx="{cx:.1f}" cy="{cy + 44 * k:.1f}" rx="{8 * k:.1f}" ry="{11 * k:.1f}" fill="#fed7aa" stroke="#c2410c" stroke-width="{lw}"/>')


SVG["test_uc"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç şişe, üç prototip: hangisi işe yarıyor?">'
    + _test_yan(45, 210, 0.62, 0) + _test_yan(195, 210, 0.62, 1) + _test_yan(345, 210, 0.62, 2)
    + "".join(_t(x, 226, n, 13, c, True) for x, n, c in ((76, "pet", "#1d4ed8"), (226, "matara", "#15803d"), (376, "termos", "#dc2626")))
    + _t(132, 110, "?", 30, "#b45309", True) + _t(282, 110, "?", 30, "#b45309", True) + _t(432, 110, "?", 30, "#b45309", True)
    + '</svg>')

SVG["test_plan"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Test planı: soru ve ölçüt">'
    + '<rect x="15" y="12" width="440" height="206" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<line x1="15" y1="50" x2="455" y2="50" stroke="#111" stroke-width="3"/><line x1="200" y1="12" x2="200" y2="218" stroke="#111" stroke-width="2"/>'
    + _t(107, 38, "soru", 16, "#111", True) + _t(327, 38, "geçme ölçütü", 16, "#111", True)
    + "".join(_t(28, 88 + i * 52, a, 14, "#111", False, "start") + _t(213, 88 + i * 52, b, 14, "#16a34a", False, "start")
              for i, (a, b) in enumerate((("Termos sığıyor mu?", "bardağa değmeden girer"),
                                          ("Uzun şişe devrilir mi?", "bardak ≥ şişe boyu ÷ 3"),
                                          ("Kolay çıkarılıyor mu?", "parmaklar şişeyi kavrar"))))
    + '</svg>')

SVG["ucte_bir"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üçte bir kuralı: bardak 70 mm, şişe boyunun üçte biri">'
    + '<line x1="20" y1="212" x2="450" y2="212" stroke="#8a8378" stroke-width="3"/>'
    + '<line x1="20" y1="163" x2="450" y2="163" stroke="#b45309" stroke-width="3" stroke-dasharray="10 7"/>'
    + _t(22, 155, "bardak 70", 13, "#b45309", True, "start")
    + _sise_on(110, 212, 65, 200, 0.7, "pet", "#bfdbfe", "#1d4ed8", 3)
    + _sise_on(220, 212, 75, 250, 0.7, "matara", "#bbf7d0", "#15803d", 3)
    + _sise_on(330, 212, 85, 260, 0.7, "termos", "#fecaca", "#dc2626", 3)
    + "".join(f'<line x1="{x - 8}" y1="{212 - h * 0.7 / 3:.1f}" x2="{x + w * 0.7 + 8:.1f}" y2="{212 - h * 0.7 / 3:.1f}" stroke="{c}" stroke-width="4"/>'
              for x, w, h, c in ((110, 65, 200, "#1d4ed8"), (220, 75, 250, "#15803d"), (330, 85, 260, "#dc2626")))
    + _t(178, 148, "67 ✓", 15, "#16a34a", True) + _t(298, 142, "83 ✗", 15, "#dc2626", True) + _t(428, 138, "87 ✗", 15, "#dc2626", True)
    + '</svg>')

SVG["en_zor"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="En zor durum: sıraya çarpınca uzun termos sallanır">'
    + _test_yan(70, 215, 0.62, 0) + _test_yan(250, 215, 0.62, 2, egik=-10)
    + _ok(440, 150, 345, 150, "#dc2626", 4) + _t(425, 135, "çarp!", 16, "#dc2626", True)
    + _t(100, 226, "pet: sabit ✓", 13, "#16a34a", True) + _t(285, 226, "termos: sallanır ✗", 13, "#dc2626", True)
    + '</svg>')

SVG["bulgu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bulgudan karara: test sonucu ve değişiklik">'
    + '<rect x="15" y="12" width="440" height="206" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
    + '<line x1="15" y1="50" x2="455" y2="50" stroke="#111" stroke-width="3"/><line x1="225" y1="12" x2="225" y2="218" stroke="#111" stroke-width="2"/>'
    + _t(120, 38, "ne oldu?", 16, "#111", True) + _t(340, 38, "ne yapacağım?", 16, "#111", True)
    + "".join(_t(28, 88 + i * 52, a, 14, c, False, "start") + _t(238, 88 + i * 52, b, 14, "#111", False, "start")
              for i, (a, b, c) in enumerate((("✓ termos sığdı", "aynı kalsın", "#16a34a"),
                                             ("✗ termos sallandı", "bardak 100 derin", "#dc2626"),
                                             ("✗ parmak sığmadı", "önüne parmak oyuğu", "#dc2626"))))
    + '</svg>')

SVG["sigma_ust"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üstten: üç şişe de bardağa sığıyor">'
    + "".join(f'<circle cx="{x}" cy="105" r="62" fill="#fde68a" stroke="#111" stroke-width="3"/>'
              f'<circle cx="{x}" cy="105" r="56" fill="#fff" stroke="#111" stroke-width="3"/>'
              f'<circle cx="{x}" cy="105" r="{c * 0.62:.1f}" fill="{f}" stroke="{cl}" stroke-width="3"/>'
              + _t(x, 112, str(c), 17, cl, True) + _t(x, 200, "✓", 26, "#16a34a", True)
              for x, (t, c, b, f, cl, _) in zip((85, 235, 385), _SISELER27))
    + _t(235, 225, "üstten: üçü de sığdı", 13, "#7d746a", True)
    + '</svg>')

SVG["parmak"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üstten: termos ile bardak arasında parmak sığmıyor">'
    + _parmak_ust(150, 112, 1.75)
    + _t(330, 80, "boşluk: 2,5 mm", 16, "#111", True) + _t(330, 108, "parmak: ~15 mm", 16, "#c2410c", True)
    + _t(330, 140, "kavramak zor ✗", 16, "#dc2626", True)
    + '</svg>')


def _s31(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    k = 0.88
    uc = lambda r=("#fde68a",) * 3, **kw: "".join(_test_yan(x, 312, k, i, renk=r[i], **kw) for i, x in enumerate((60, 250, 440)))
    return {
        "ac": s13["ac"],
        "plan": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                    '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/><line x1="300" y1="20" x2="300" y2="320" stroke="#111" stroke-width="3"/>' +
                    _t(165, 58, "soru", 20, "#111", True) + _t(455, 58, "geçme ölçütü", 20, "#111", True) +
                    "".join(_t(48, 130 + i * 70, a, 19, "#111", False, "start") + _t(318, 130 + i * 70, b, 19, "#16a34a", False, "start")
                            for i, (a, b) in enumerate((("1. Termos sığıyor mu?", "bardağa değmeden girer"),
                                                        ("2. Uzun şişe devrilir mi?", "bardak ≥ boy ÷ 3"),
                                                        ("3. Kolay çıkarılıyor mu?", "parmaklar kavrar")))),
                    alt="Test planı"),
        "ac2": svg(G + '<rect x="30" y="20" width="350" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                   _t(48, 50, "Buyuk Proje - Prototip", 22, "#111", True, "start") + _ok(450, 42, 390, 42, "#16a34a", 6) +
                   _t(520, 50, "aç", 20, "#16a34a", True) + _yuva(220, 300, 1.3, "yan", kelepce=True, delik=True, numara=True, lw=3),
                   alt="Prototipi açmak"),
        "siseler": svg(G + "".join(_sise_on(x, 312, c, b, k, t, f, cl, 4) for (t, c, b, f, cl, _), x in zip(_SISELER27, (90, 280, 470))) +
                       _t(320, 40, "Ctrl + C → Ctrl + V", 22, "#16a34a", True), alt="Şişeleri yapıştırmak"),
        "cogalt": svg(G + "".join(_yuva(x, 312, k, "yan", lw=3) for x in (60, 250, 440)) +
                      _t(320, 60, "Ctrl + D, Shift + → (15 kez)", 22, "#16a34a", True) + _t(320, 92, "üç prototip yan yana", 18, "#7d746a"),
                      alt="Prototipi çoğaltmak"),
        "yerles": svg(G + uc() + _t(320, 40, "her şişe bir bardağa, 4 yukarı", 20, "#16a34a", True), alt="Şişeleri yerleştirmek"),
        "sigma": _ust("".join(f'<circle cx="{x}" cy="170" r="{50 * 1.2:.1f}" fill="#fde68a" stroke="#111" stroke-width="4"/>'
                              f'<circle cx="{x}" cy="170" r="{45 * 1.2:.1f}" fill="#fff" stroke="#111" stroke-width="4"/>'
                              f'<circle cx="{x}" cy="170" r="{c / 2 * 1.2:.1f}" fill="{f}" stroke="{cl}" stroke-width="4"/>' +
                              _t(x, 177, str(c), 20, cl, True) + _t(x, 262, "✓", 30, "#16a34a", True)
                              for x, (t, c, b, f, cl, _) in zip((150, 320, 490), _SISELER27)), "üstten: üçü de sığdı"),
        "olcum": svg(G + uc() + "".join(f'<line x1="{x - 12}" y1="{312 - (b / 3 + 4) * k:.1f}" x2="{x + 100 * k + 12:.1f}" y2="{312 - (b / 3 + 4) * k:.1f}" stroke="{cl}" stroke-width="4"/>'
                                         for x, (t, c, b, f, cl, _) in zip((60, 250, 440), _SISELER27)) +
                     _t(45, 40, "boy ÷ 3 (bardak 70)", 18, "#111", True, "start") + _t(45, 66, "200 → 67 ✓", 17, "#1d4ed8", True, "start") +
                     _t(45, 90, "250 → 83 ✗", 17, "#15803d", True, "start") + _t(45, 114, "260 → 87 ✗", 17, "#dc2626", True, "start"),
                     alt="Üçte bir kuralı"),
        "parmak": _ust(_parmak_ust(220, 160, 2.3, 4) + _t(480, 120, "boşluk 2,5 mm", 20, "#111", True) +
                       _t(480, 150, "parmak ~15 mm", 20, "#c2410c", True) + _t(480, 185, "✗", 30, "#dc2626", True), "üstten: parmak sığıyor mu?"),
        "renk": svg(G + uc(("#86efac", "#fca5a5", "#fca5a5")) + _t(320, 40, "geçti: yeşil · kaldı: kırmızı", 20, "#111", True),
                    alt="Sonuçları renkle işaretlemek"),
        "tablo": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                     '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/><line x1="320" y1="20" x2="320" y2="320" stroke="#111" stroke-width="3"/>' +
                     _t(175, 58, "ne oldu?", 20, "#111", True) + _t(465, 58, "ne yapacağım?", 20, "#111", True) +
                     "".join(_t(48, 130 + i * 70, a, 19, c, False, "start") + _t(338, 130 + i * 70, b, 19, "#111", False, "start")
                             for i, (a, b, c) in enumerate((("✓ üç şişe de sığdı", "aynı kalsın", "#16a34a"),
                                                            ("✗ uzun şişeler sallandı", "bardak 100 derin", "#dc2626"),
                                                            ("✗ parmak sığmadı", "önüne parmak oyuğu", "#dc2626")))),
                     alt="Test tablosu"),
        "matris": svg(_matris(60, 20, 520, 300, ["kelepçe sağlam", "termos sallanıyor", "kalın masa olursa?", "daha derin bardak"], 6, None, 22),
                      alt="Arkadaşınla geri bildirim matrisi"),
        "liste": svg('<rect x="80" y="20" width="480" height="300" rx="12" fill="#fff" stroke="#b45309" stroke-width="6"/>' +
                     _t(110, 70, "Prototip günlüğüm: v2 için", 22, "#b45309", True, "start") +
                     "".join(_t(110, 130 + i * 55, a, 20, "#111", False, "start")
                             for i, a in enumerate(("1. bardağı 100 mm derin yap", "2. önüne parmak oyuğu aç",
                                                    "3. plakayı da 30 uzat (140)", "4. kelepçe aynı kalsın"))) +
                     "",
                     alt="v2 listesi"),
    }


def _ses31():
    return {"tasarim-31": {
        "course": "tasarim", "no": 31,
        "title": "Test Etme ve İlk Geri Bildirimler",
        "aim": "Prototipi bir test planıyla denemek: her test için bir soru ve geçme ölçütü yazmak, sonuçları ölçerek ve en zor "
               "durumla kontrol etmek, arkadaştan geri bildirim almak ve bulgulardan bir sonraki sürüm için değişiklik listesi "
               "çıkarmak; Tinkercad'de prototipi üç şişeyle test etmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Canva yerine test tablosu ve geri bildirim matrisi A4'e hazırlanır; testler Tinkercad'de "
                    "prototip ve şişe modelleriyle yapılır.",
        "backup": "Tinkercad açılmazsa prototip ve üç şişe A4'e yandan, aynı ölçekte çizilir; üçte bir kuralı hesaplanır, test "
                  "tablosu ve geri bildirim matrisi aynen doldurulur.",
        "notebook": {
            "kazanim": "Prototipini bir test planıyla dener. Sonuçları ölçerek ve geri bildirimle değerlendirir, bir sonraki "
                       "sürüm için ne değiştireceğini belirler.",
            "etkinlik": "Test planı, sayıyla test, en zor durum ve bulgudan karara konuşuldu. Tinkercad'de prototip üç şişeyle "
                        "sığma, derinlik ve kavrama açısından test edildi; sonuçlar test tablosuna ve geri bildirim matrisine yazıldı.",
        },
        "yol": ("4. yılda projelerini test planıyla deneyecek. Bugün ölçütle test etmeyi ve sonuçtan karar çıkarmayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Prototipin gerçekten işe yarıyor mu?",
             "lead": "Prototipimiz hazır: bardak, plaka, kelepçe, delik ve numara. Ekranda iyi görünüyor. Peki Can'ın, Elif'in ve "
                     "Zeynep'in şişeleriyle gerçekten işe yarıyor mu?",
             "question": "Prototipinin işe yaradığından nasıl emin olursun?",
             "link": "16. haftada kullanıcı testi yaptık, 17. haftada geri bildirim matrisini kullandık. Bugün ikisini büyük "
                     "projede birleştiriyoruz.",
             "svg": SVG["test_uc"]},
            {"kind": "kavram", "no": 1, "name": "Test Planı",
             "definition": "Test planı, prototipte neyi deneyeceğimizi önceden yazdığımız listedir. Her satırda bir soru ve bir "
                           "geçme ölçütü olur. Ölçüt, sonucun ✓ mi ✗ mi olduğuna karar vermemizi sağlar.",
             "examples": ["Soru: Termos sığıyor mu? Ölçüt: termos bardağa değmeden girer.",
                          "Ölçüt yoksa biri “iyi” der, biri “kötü” der; karar çıkmaz."],
             "ask": "“Kolay çıkarılıyor mu?” sorusu için nasıl bir ölçüt yazarsın?", "svg": SVG["test_plan"]},
            {"kind": "kavram", "no": 2, "name": "Sayıyla Test",
             "definition": "Bazı sonuçları gözle değil sayıyla kontrol ederiz: ölçeriz, hesaplarız, karşılaştırırız. Sayı, "
                           "tahmini bitirir.",
             "examples": ["Uzun şişe için kural: bardak, şişe boyunun en az üçte biri kadar derin olmalı. Termos 260 mm: "
                          "260 ÷ 3 ≈ 87. Bardak 70 mm: ✗.",
                          "Pay: 90 − 85 = 5 mm, her yanda 2,5 mm. Termos sığar ama parmak sığmaz."],
             "ask": "Can'ın pet şişesi 200 mm. Bardak en az kaç mm derin olmalı?", "svg": SVG["ucte_bir"]},
            {"kind": "kavram", "no": 3, "name": "En Zor Durum",
             "definition": "Prototipi yalnız kolay durumda değil, en zor durumda da deneriz: en büyük eşya, en uzun şişe, "
                           "sıraya çarpan bir dirsek. Tasarım en zor durumda da çalışmalı.",
             "examples": ["En kalın ve en uzun şişe Zeynep'in termosu; testleri onunla da yaparız.",
                          "Sıraya hafifçe çarpınca pet şişe yerinde kaldı, uzun termos sallandı."],
             "ask": "Ayakkabı rafını denerken neden en büyük ayakkabıyı da koyarız?", "svg": SVG["en_zor"]},
            {"kind": "kavram", "no": 4, "name": "Bulgudan Karara",
             "definition": "Test sonuçlarını bir tabloya yazarız: ne oldu, ne yapacağız. ✗ alan her satır gelecek sürüm için bir "
                           "iş olur. ✓ alan parçayı boşuna değiştirmeyiz.",
             "examples": ["Termos sallandı → bardağı 100 mm derin yap.",
                          "Parmak sığmadı → bardağın önüne parmak oyuğu aç."],
             "ask": "Testte ✓ alan bir parçayı neden değiştirmeyiz?", "svg": SVG["bulgu"]},
            {"kind": "video", "title": "Mert Test Ediyor",
             "note": "İzlerken bakın: Mert hangi testleri yaptı, hangileri ✗ aldı?",
             "ask": "Termos neden sallandı?"},
            {"kind": "gorev", "no": 1, "title": "Test Planı ve Şişe Testi",
             "steps": ["A4'e test planını yaz: üç soru ve geçme ölçütleri.",
                       "“Buyuk Proje - Prototip”i aç, üç şişeyi Kullanici tasarımından yapıştır.",
                       "Prototipi Ctrl + D ile iki kez çoğalt, yan yana diz.",
                       "Her şişeyi bir bardağa koy (4 yukarı) ve üstten bak.",
                       "Test 1'in sonucunu yaz: hepsi sığdı mı?"],
             "svg": SVG["sigma_ust"],
             "note": "Kendi kullanıcılarının şişe ölçüleri farklıysa onlarla test et."},
            {"kind": "gorev", "no": 2, "title": "Ölç, Dene, Karar Ver",
             "steps": ["Test 2: Ruler ile şişe boylarını ölç, üçte bir kuralını hesapla.",
                       "Test 3: üstten bak; termos ile bardak arasında parmak sığar mı?",
                       "Geçen prototipi yeşile, kalanı kırmızıya boya.",
                       "Sıra arkadaşın prototipini incelesin, geri bildirim matrisini doldursun.",
                       "Test tablosunu ve v2 için değişiklik listeni yaz."],
             "svg": SVG["parmak"],
             "note": "✓ alan parçayı değiştirme; yalnız ✗ alanları listeye yaz."},
            {"kind": "kontrol",
             "items": ["Test planımda her testin bir sorusu ve ölçütü var.",
                       "Sonuçları ölçerek ve hesaplayarak kontrol ettim.",
                       "Prototipimi en zor durumla, en büyük şişeyle de denedim.",
                       "✗ alan her test için ne değiştireceğimi yazdım."],
             "extra": "Erken bitirdiysen: dördüncü bir test ekle: kelepçe 30 mm kalın bir masaya takılır mı? Ölçütünü ve "
                      "sonucunu tabloya yaz."},
            {"kind": "gunluk",
             "question": "Testte seni en çok şaşırtan sonuç neydi? Prototipinde neyi değiştireceksin?",
             "closing": "Son söz: Tahmin etme, test et."},
        ],
        "kahoot": {"title": "Oturum 31 - Test Etme ve Geri Bildirim", "count": 20, "url": "https://create.kahoot.it/creator/88c4a5d2-0be9-40d3-9d72-587706e092b6"},
        "video": "assets/tasarim-31-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr31(svg, box, grid, HANDLE, _ust):
    s = _s31(svg, box, grid, HANDLE, _ust)
    return {"tasarim-31": {
        "title": "Tinkercad'de Prototip Testi",
        "intro": "Bugün prototipini üç şişeyle test edeceksin. Önce bir test planı yazacak, sonra ölçecek, hesaplayacak ve "
                 "arkadaşından geri bildirim alacaksın. Sonunda v2 için bir değişiklik listen olacak. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Test planı",
             "d": "A4'e iki sütunlu tablo çiz: soru ve geçme ölçütü. Üç satır yaz: 1. Termos sığıyor mu? (bardağa değmeden "
                  "girer) 2. Uzun şişe devrilir mi? (bardak ≥ şişe boyu ÷ 3) 3. Kolay çıkarılıyor mu? (parmaklar kavrar).",
             "stuck": "Ölçüt, sonuca ✓ ya da ✗ diye karar verdirecek kadar açık olmalı.",
             "svg": s["plan"]},
            {"t": "Prototipini aç",
             "d": "Tasarımlar sayfasında “Buyuk Proje - Prototip”i aç. Sıra kenarını ve eski termosu seçip sil; test için "
                  "yalnız gruplanmış prototip kalsın.",
             "stuck": "Prototip yanlışlıkla silinirse hemen Ctrl + Z'ye bas.",
             "svg": s["ac2"]},
            {"t": "Şişeleri getir",
             "d": "“Buyuk Proje - Kullanici” tasarımını aç, üç şişeyi seç, Ctrl + C'ye bas. Prototip tasarımına dön, "
                  "Ctrl + V'ye bas.",
             "stuck": "Yapıştırma olmazsa şişeleri yeniden yap: 65 × 200, 75 × 250, 85 × 260.",
             "svg": s["siseler"]},
            {"t": "Prototipi çoğalt",
             "d": "Prototipi seç, Ctrl + D'ye bas ve Shift'e basılı tutup sağ oka 15 kez bas: kopya 150 sağa gider. "
                  "Bir kez daha Ctrl + D'ye bas: üçüncü prototip de aynı aralıkla gelir.",
             "stuck": "Üçüncüsü gelmezse araya başka bir tıklama girmiştir; yeniden kopyalayıp taşı.",
             "svg": s["cogalt"]},
            {"t": "Şişeleri yerleştir",
             "d": "Her şişeyi bir bardağın içine koy: pet birinciye, matara ikinciye, termos üçüncüye. Şişeyi 4 yukarı kaldır, "
                  "bardakla birlikte seçip Align ile ortala.",
             "stuck": "Align'dan sonra bardak kaydıysa Ctrl + Z ile geri al, önce şişeyi seçip sonra bardağa tıkla.",
             "svg": s["yerles"]},
            {"t": "Test 1: Sığıyor mu?",
             "d": "Küpte TOP'a tıkla, üstten bak. Her şişe bardağın iç duvarına değmeden duruyor mu? Sonucu test planına yaz.",
             "stuck": "Termos bardağa değiyorsa bardağın iç deliğinin 90 olduğunu kontrol et.",
             "svg": s["sigma"]},
            {"t": "Test 2: Devrilir mi?",
             "d": "Ruler ile her şişenin boyunu ölç ve 3'e böl: 200 → 67, 250 → 83, 260 → 87. Bardak 70 mm. Sonuç bardaktan "
                  "büyükse şişe sallanır: ✗.",
             "stuck": "Ruler'ı şişenin dibine koy, yukarı doğru çıkan sayıya bak.",
             "svg": s["olcum"]},
            {"t": "Test 3: Kolay çıkar mı?",
             "d": "Üstten termosa bak. Termos ile bardak arasında her yanda yalnız 2,5 mm var. Parmağın yaklaşık 15 mm: "
                  "termosu alttan kavrayabilir misin? Sonucu yaz.",
             "stuck": "Kendi parmağını cetvelle ölç; kaç milimetre geldi?",
             "svg": s["parmak"]},
            {"t": "Renkle işaretle",
             "d": "Bütün testlerden geçen prototipi yeşile, bir testten kalan prototipi kırmızıya boya. Böylece sonuçlar bir "
                  "bakışta görünür.",
             "stuck": "Gruplanmış parçanın rengi değişmiyorsa Multicolor işaretini kaldır, sonra renk seç.",
             "svg": s["renk"]},
            {"t": "Test tablosu",
             "d": "A4'e ikinci tablo çiz: ne oldu, ne yapacağım. ✓ alan satıra “aynı kalsın”, ✗ alan satıra ne değiştireceğini "
                  "yaz.",
             "stuck": "Bir satırda iki değişiklik yazdıysan en önemlisini seç.",
             "svg": s["tablo"]},
            {"t": "Arkadaşınla dene",
             "d": "Sıra arkadaşın senin prototipine baksın; sen karışma. Gördüklerini geri bildirim matrisine yazsın: "
                  "beğendim, değiştirilmeli, sorular, fikirler. Sonra yer değiştirin.",
             "stuck": "Arkadaşın “güzel” derse “En çok neyi değiştirirdin?” diye sor.",
             "svg": s["matris"]},
            {"t": "v2 listesi",
             "d": "Prototip günlüğüne v2 için değişiklik listesini yaz: test tablosundaki ✗'lar ve matristeki önemli notlar. "
                  "Gelecek hafta bu listeyle v2'yi yapacaksın.",
             "stuck": "Listede en fazla dört madde olsun; en büyük sorun en üstte.",
             "svg": s["liste"]},
        ],
        "video": "assets/tasarim-31-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 32
def _zincir(x, y, w=130, h=58, size=15, gap=36, kutular=None):
    """Değişiklik zinciri: kutular ve oklar."""
    kutular = kutular or (("bardak", "+30"), ("plaka", "+30"), ("kelepçe", "+30"))
    s = ""
    for i, (a, b) in enumerate(kutular):
        bx = x + i * (w + gap)
        s += (f'<rect x="{bx}" y="{y}" width="{w}" height="{h}" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>'
              + _t(bx + w / 2, y + h / 2 - 2, a, size, "#111", True) + _t(bx + w / 2, y + h / 2 + size + 2, b, size - 1, "#b45309", True))
        if i:
            s += _ok(bx - gap + 4, y + h / 2, bx - 4, y + h / 2, "#b45309", 3)
    return s


def _surum_tablo(x, y, w, satir_h=34, size=15, satirlar=None, bas=("test", "v1", "v2")):
    satirlar = satirlar or (("sığıyor mu?", "✓", "✓"), ("devrilir mi?", "✗", "✓"), ("kolay çıkar mı?", "✗", "✓"), ("kelepçe oturur mu?", "✓", "✓"))
    h = satir_h * (len(satirlar) + 1) + 12
    c1, c2 = x + w * 0.58, x + w * 0.79
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
         f'<line x1="{x}" y1="{y + satir_h + 6}" x2="{x + w}" y2="{y + satir_h + 6}" stroke="#111" stroke-width="3"/>'
         f'<line x1="{c1}" y1="{y}" x2="{c1}" y2="{y + h}" stroke="#111" stroke-width="2"/>'
         f'<line x1="{c2}" y1="{y}" x2="{c2}" y2="{y + h}" stroke="#111" stroke-width="2"/>'
         + _t(x + 16, y + satir_h - 6, bas[0], size + 1, "#111", True, "start")
         + _t((c1 + c2) / 2, y + satir_h - 6, bas[1], size + 1, "#111", True) + _t((c2 + x + w) / 2, y + satir_h - 6, bas[2], size + 1, "#111", True))
    for i, (a, b, c) in enumerate(satirlar):
        yy = y + satir_h * (i + 2) - 2
        s += (_t(x + 16, yy, a, size, "#111", False, "start")
              + _t((c1 + c2) / 2, yy, b, size + 3, "#16a34a" if b == "✓" else "#dc2626", True)
              + _t((c2 + x + w) / 2, yy, c, size + 3, "#16a34a" if c == "✓" else "#dc2626", True))
    return s


SVG["v1v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Prototip v1 ve v2 yan yana">'
    + _test_yan(40, 215, 0.6, 2, egik=-8, kelepce=True, eksen="taban") + _test_yan(280, 215, 0.6, 2, v=2, oyuk=True, kelepce=True)
    + _ok(170, 150, 260, 150, "#16a34a", 4)
    + _t(75, 228, "v1", 14, "#7d746a", True) + _t(315, 228, "v2", 14, "#16a34a", True)
    + '</svg>')

SVG["zincir"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Değişiklik zinciri: bardak, plaka, kelepçe 30 mm">'
    + _zincir(25, 30, 120, 58, 15, 30)
    + _t(235, 140, "kollar: 73 → 103 · 104 → 134", 16, "#111", True)
    + _t(235, 170, "numara: 110 → 140", 16, "#1d4ed8", True)
    + _t(235, 205, "Bu değişiklik başka neyi etkiler?", 15, "#b45309", True)
    + '</svg>')

SVG["oyuk"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Parmak oyuğu: bardağın önünde Hole kutuyla açılan kesik">'
    + _yuva(25, 215, 1.2, "on", v=2, kesik=False)
    + f'<rect x="{25 + 35 * 1.2:.1f}" y="{215 - 100 * 1.2:.1f}" width="{30 * 1.2:.1f}" height="{40 * 1.2:.1f}" fill="none" stroke="#7d746a" stroke-width="3" stroke-dasharray="8 6"/>'
    + _ok(155, 150, 195, 150, "#16a34a", 4)
    + _yuva(205, 215, 1.2, "on", v=2, oyuk=True, kesik=False)
    + f'<ellipse cx="{205 + 50 * 1.2:.1f}" cy="{215 - 72 * 1.2:.1f}" rx="9" ry="13" fill="#fed7aa" stroke="#c2410c" stroke-width="3"/>'
    + _t(462, 120, "Box 30 × 10 × 40", 13, "#111", True, "end") + _t(462, 140, "Hole, 60 yukarı", 13, "#7d746a", True, "end")
    + '</svg>')

SVG["v2_yan"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Prototip v2 yandan: bardak 100, plaka 140, kollar 103 ve 134">'
    + _yuva(40, 220, 1.3, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=3)
    + _t(20, 160, "100", 14, "#16a34a", True) + _t(390, 30, "plaka 140", 14, "#111", True)
    + _t(390, 120, "kollar 103 · 134", 14, "#111", True) + _t(390, 140, "arası yine 25", 14, "#dc2626", True)
    + '</svg>')

SVG["test_v2"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="v2 yeniden test: üç şişe de dik duruyor">'
    + "".join(_test_yan(x, 205, 0.62, i, v=2, oyuk=True) for i, x in enumerate((45, 195, 345)))
    + "".join(_t(x + 31, 225, "✓", 20, "#16a34a", True) for x in (45, 195, 345))
    + '</svg>')

SVG["yeniden"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yeniden test: v1 ve v2 sonuçları">'
    + _surum_tablo(35, 18, 400, 36, 15) + '</svg>')

SVG["dur"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ne zaman dururuz: bütün testler geçtiyse sürüm hazır">'
    + '<rect x="20" y="85" width="110" height="56" rx="10" fill="#fff" stroke="#111" stroke-width="3"/>' + _t(75, 119, "yeniden test", 14, "#111", True)
    + _ok(134, 113, 176, 113, "#111", 3)
    + '<polygon points="235,63 300,113 235,163 170,113" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>' + _t(235, 110, "hepsi", 14, "#111", True) + _t(235, 128, "✓ mi?", 14, "#111", True)
    + _ok(300, 113, 330, 60, "#16a34a", 3) + _t(395, 52, "evet: sürüm hazır", 14, "#16a34a", True)
    + _ok(300, 113, 330, 170, "#dc2626", 3) + _t(395, 185, "hayır: v3 listesi", 14, "#dc2626", True)
    + '</svg>')


def _s32(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    K = 1.55
    Y1 = lambda x, **kw: _yuva(x, 312, K, "yan", **kw)
    return {
        "ac": s13["ac"],
        "liste": svg('<rect x="30" y="20" width="580" height="300" rx="12" fill="#fff" stroke="#111" stroke-width="6"/>' +
                     '<line x1="30" y1="75" x2="610" y2="75" stroke="#111" stroke-width="4"/><line x1="290" y1="20" x2="290" y2="320" stroke="#111" stroke-width="3"/>' +
                     _t(160, 58, "değişiklik", 20, "#111", True) + _t(450, 58, "etkilediği parçalar", 20, "#111", True) +
                     "".join(_t(48, 130 + i * 70, a, 19, "#111", False, "start") + _t(308, 130 + i * 70, b, 19, "#b45309", False, "start")
                             for i, (a, b) in enumerate((("bardak 70 → 100", "plaka, kelepçe, numara"),
                                                         ("parmak oyuğu", "bardağın önü"),
                                                         ("kelepçe", "değişmez ✓")))),
                     alt="Değişiklik zinciri tablosu"),
        "kopya": svg(G + _yuva(60, 300, 1.1, "yan", kelepce=True, delik=True, numara=True, lw=3) +
                     _yuva(360, 300, 1.1, "yan", kelepce=True, delik=True, numara=True, lw=3, renk="#fef3c7") +
                     _ok(235, 200, 345, 200, "#16a34a", 5) + _t(290, 180, "Ctrl + D", 18, "#16a34a", True) +
                     _t(120, 330, "v1 (kalsın)", 17, "#7d746a", True) + _t(420, 330, "kopya → v2", 17, "#16a34a", True),
                     alt="v1'i kopyalamak"),
        "ungroup": svg(G + _yuva(150, 300, 1.4, "yan", kelepce=True, delik=True, numara=True, lw=3, renk="#fef3c7") +
                       '<rect x="135" y="80" width="235" height="235" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="12 9"/>' +
                       _t(500, 150, "Ungroup", 24, "#dc2626", True) + _t(500, 180, "Ctrl + Shift + G", 18, "#7d746a"),
                       alt="Ungroup"),
        "bardak": svg(G + f'<rect x="80" y="{312 - 70 * K:.1f}" width="{100 * K:.1f}" height="{70 * K:.1f}" fill="none" stroke="#7d746a" stroke-width="4" stroke-dasharray="10 8"/>' +
                      _yuva(380, 312, K, "yan", v=2, plaka=False) +
                      _ok(250, 230, 360, 230, "#16a34a", 5) + _t(70, 265, "70", 22, "#7d746a", True, "end") + _t(550, 240, "100", 22, "#16a34a", True, "start") +
                      _t(320, 40, "Cylinder ve iç Hole: yükseklik 100", 18, "#111", True), alt="Bardağı uzatmak"),
        "plaka": svg(G + Y1(150, v=2) + _t(470, 120, "plaka", 22, "#111", True) + _t(470, 150, "110 → 140", 20, "#16a34a", True),
                     alt="Plakayı uzatmak"),
        "kelepce": svg(G + Y1(130, v=2) +
                       f'<rect x="{130 + 104 * K:.1f}" y="{312 - 79 * K:.1f}" width="{40 * K:.1f}" height="{6 * K:.1f}" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/>' +
                       f'<rect x="{130 + 104 * K:.1f}" y="{312 - 110 * K:.1f}" width="{40 * K:.1f}" height="{6 * K:.1f}" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/>' +
                       Y1(130, v=2, kelepce=True, numara=True, ic=False, kesik=False) +
                       _t(500, 120, "kollar + numara", 20, "#111", True) + _t(500, 150, "73 → 103", 20, "#16a34a", True) +
                       _t(500, 180, "hepsi 30 yukarı", 18, "#7d746a"), alt="Kelepçeyi taşımak"),
        "oyuk": svg(G + _yuva(110, 312, 1.8, "on", v=2, kesik=False) +
                    f'<rect x="{110 + 35 * 1.8:.1f}" y="{312 - 100 * 1.8:.1f}" width="{30 * 1.8:.1f}" height="{40 * 1.8:.1f}" fill="#e7e5e4" fill-opacity="0.6" stroke="#7d746a" stroke-width="4" stroke-dasharray="10 8"/>' +
                    _t(470, 120, "Box 30 × 10 × 40", 20, "#111", True) + _t(470, 150, "Hole, 60 yukarı", 20, "#7d746a", True) +
                    _t(470, 180, "bardağın önüne, ortaya", 18, "#7d746a"), alt="Parmak oyuğu"),
        "grup": svg(G + _yuva(110, 312, 1.8, "on", v=2, oyuk=True, numara=True, kesik=False) +
                    f'<rect x="95" y="{312 - 146 * 1.8:.1f}" width="{100 * 1.8 + 30:.1f}" height="{146 * 1.8 + 10:.1f}" fill="none" stroke="#0e7490" stroke-width="4" stroke-dasharray="12 9"/>' +
                    _t(470, 140, "Group", 24, "#0e7490", True) + _t(470, 170, "Multicolor", 18, "#7d746a"), alt="Group"),
        "test": svg(G + "".join(_test_yan(x, 312, 0.88, i, v=2, oyuk=True) for i, x in enumerate((60, 250, 440))) +
                    "".join(_t(x + 44, 336, "✓", 24, "#16a34a", True) for x in (60, 250, 440)),
                    alt="Yeniden test"),
        "tablo": svg(_surum_tablo(70, 30, 500, 52, 20), alt="v1 ve v2 test tablosu"),
        "not": svg('<rect x="80" y="20" width="480" height="300" rx="12" fill="#fff" stroke="#b45309" stroke-width="6"/>' +
                   _t(110, 70, "Sürüm notu: v2", 24, "#b45309", True, "start") +
                   "".join(_t(110, 125 + i * 55, a, 19, "#111", False, "start")
                           for i, a in enumerate(("Ne değişti? bardak 100, oyuk", "Neden? termos sallanıyordu,", "parmak sığmıyordu", "Sonuç: bütün testler ✓"))),
                   alt="Sürüm notu"),
        "dur": svg('<rect x="40" y="135" width="150" height="70" rx="12" fill="#fff" stroke="#111" stroke-width="4"/>' + _t(115, 177, "yeniden test", 20, "#111", True) +
                   _ok(195, 170, 245, 170, "#111", 5) +
                   '<polygon points="320,95 400,170 320,245 240,170" fill="#fef3c7" stroke="#b45309" stroke-width="4"/>' +
                   _t(320, 165, "hepsi", 20, "#111", True) + _t(320, 190, "✓ mi?", 20, "#111", True) +
                   _ok(400, 170, 440, 95, "#16a34a", 5) + _t(530, 85, "evet: hazır", 20, "#16a34a", True) +
                   _ok(400, 170, 440, 245, "#dc2626", 5) + _t(530, 265, "hayır: v3 listesi", 20, "#dc2626", True),
                   alt="Ne zaman dururuz?"),
    }


def _ses32():
    return {"tasarim-32": {
        "course": "tasarim", "no": 32,
        "title": "Tasarımı Geliştirme (İterasyon)",
        "aim": "Test sonuçlarından çıkan v2 listesini uygulamak: bir değişikliğin başka hangi parçaları etkilediğini bulmak, "
               "Hole kutuyla oyuk açmak, değişiklikten sonra bütün testleri yeniden yapmak ve bütün ölçütler geçince "
               "durmayı bilmek; Tinkercad'de prototipin ikinci sürümünü yapıp v1 ile karşılaştırmak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık planda bu hafta için dijital araç yok; prototipin ikinci sürümü Tinkercad'de yapılır.",
        "backup": "Tinkercad açılmazsa v2 A4'e v1'in yanına yandan ve önden çizilir: bardak 100, plaka 140, kollar 30 yukarıda, "
                  "önde parmak oyuğu; v1 ve v2 test tablosu aynen doldurulur.",
        "notebook": {
            "kazanim": "Test sonuçlarına göre tasarımının yeni sürümünü yapar. Bir değişikliğin diğer parçaları nasıl "
                       "etkilediğini fark eder, değişiklikten sonra yeniden test eder.",
            "etkinlik": "Değişiklik zinciri, oyuk açmak, yeniden test ve ne zaman durulacağı konuşuldu. Tinkercad'de prototipin "
                        "v2'si yapıldı: bardak ve plaka 30 mm uzatıldı, kelepçe taşındı, parmak oyuğu açıldı; v1 ve v2 aynı "
                        "testlerle karşılaştırıldı.",
        },
        "yol": ("4. yılda tasarımlarını sürüm sürüm geliştirecek. Bugün bir değişikliğin zincirleme etkisini ve yeniden test "
                "etmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "v2 listesi hazır. Şimdi ne olacak?",
             "lead": "Geçen hafta testler iki sorun gösterdi: uzun şişeler sallanıyor, termosu kavramak zor. Listemiz hazır: "
                     "bardak 100 mm derin olacak, önüne parmak oyuğu açılacak. Bugün v2'yi yapıyoruz.",
             "question": "Bardağı uzatınca başka hangi parçalar değişmek zorunda kalır?",
             "link": "19. haftada sürümleri saklamayı, 20. haftada ikinci nesli öğrendik. Bugün bunları büyük projede "
                     "test sonuçlarıyla birlikte kullanıyoruz.",
             "svg": SVG["v1v2"]},
            {"kind": "kavram", "no": 1, "name": "Değişiklik Zinciri",
             "definition": "Bir parçayı değiştirince ona bağlı parçalar da değişebilir. Değiştirmeden önce sorarız: Bu değişiklik "
                           "başka neyi etkiler?",
             "examples": ["Bardak 30 mm uzayınca plaka da 30 uzamalı; yoksa kelepçe bardağın hizasında kalır.",
                          "Kollar ve sıra numarası da 30 yukarı çıkar: 73 → 103, 104 → 134."],
             "ask": "Bardağı 20 mm uzatsaydık kollar kaç yukarı çıkmalıydı?", "svg": SVG["zincir"]},
            {"kind": "kavram", "no": 2, "name": "Oyuk Açmak",
             "definition": "Bir parçanın kenarından küçük bir parça çıkarmaya oyuk açmak denir. Tinkercad'de oyuk, Hole "
                           "yapılmış bir kutuyla açılır.",
             "examples": ["Parmak oyuğu: Box 30 × 10 × 40, Hole, 60 yukarı, bardağın önüne ortalı.",
                          "Oyuk 30 mm geniş: parmak rahat girer, şişe yine de yerinde kalır."],
             "ask": "Oyuğu bardağın en altına kadar açsaydık ne olurdu?", "svg": SVG["oyuk"]},
            {"kind": "kavram", "no": 3, "name": "Yeniden Test",
             "definition": "Değişiklikten sonra testleri yeniden yaparız; önceki testte ✓ alanları da. Bir düzeltme başka bir "
                           "şeyi bozmuş olabilir.",
             "examples": ["Bardak uzayınca termos artık sallanmıyor: 87 < 100 ✓.",
                          "Kelepçe hâlâ sıraya oturuyor mu? Kollar taşındığı için onu da yeniden ölçeriz."],
             "ask": "Geçen hafta ✓ alan testi neden yeniden yaparız?", "svg": SVG["yeniden"]},
            {"kind": "kavram", "no": 4, "name": "Ne Zaman Dururuz?",
             "definition": "Bütün ölçütler ✓ olduğunda ve kullanıcı memnun olduğunda sürüm hazırdır. Ondan sonra değişiklik "
                           "ancak yeni bir ihtiyaç çıkarsa yapılır.",
             "examples": ["v2 bütün testleri geçti; Mert süs eklemek yerine sunuma hazırlanıyor.",
                          "Bir test hâlâ ✗ ise v3 listesi yazılır ve döngü sürer."],
             "ask": "Bütün testleri geçen bir tasarıma neden süs eklemeyiz?", "svg": SVG["dur"]},
            {"kind": "video", "title": "Mert'in v2'si",
             "note": "İzlerken bakın: Mert bardağı uzatınca başka neleri değiştirmek zorunda kaldı?",
             "ask": "Mert v2'yi bitirince neden testleri yeniden yaptı?"},
            {"kind": "gorev", "no": 1, "title": "v2'yi Kur",
             "steps": ["A4'e değişiklik zinciri tablosu çiz: değişiklik ve etkilediği parçalar.",
                       "v1'i Ctrl + D ile kopyala, 150 sağa taşı; kopyada Ungroup yap.",
                       "Bardak ve iç Hole: yükseklik 100. Plaka: 140.",
                       "İki kolu ve numarayı birlikte seç, 30 yukarı kaldır.",
                       "Box 30 × 10 × 40'ı Hole yap, 60 yukarı, bardağın önüne koy; Group."],
             "svg": SVG["v2_yan"],
             "note": "v1'e dokunma; karşılaştırmak için yanında kalsın."},
            {"kind": "gorev", "no": 2, "title": "Yeniden Test ve Karar",
             "steps": ["Üç şişeyi v2'ye koy, geçen haftaki üç testi yeniden yap.",
                       "Kelepçe testini de tekrarla: kolların arası hâlâ 25 mi?",
                       "A4'e v1 ve v2 sütunlu test tablosu yaz.",
                       "Prototip günlüğüne v2'nin sürüm notunu yaz.",
                       "Hepsi ✓ mi? Değilse v3 listesini yaz."],
             "svg": SVG["test_v2"],
             "note": "Bütün testler ✓ ise yeni parça ekleme; tasarımın hazır."},
            {"kind": "kontrol",
             "items": ["Bir değişikliğin hangi parçaları etkilediğini buldum.",
                       "Hole kutuyla oyuk açtım.",
                       "Değişiklikten sonra bütün testleri yeniden yaptım.",
                       "v1 ve v2'yi aynı testlerle karşılaştırıp sürüm notu yazdım."],
             "extra": "Erken bitirdiysen: v2'nin üstten görünüşünü A4'e ölçülü çiz ve oyuğun genişliğini göster."},
            {"kind": "gunluk",
             "question": "v1'den v2'ye en önemli değişiklik hangisiydi? Hangi testin sonucunu değiştirdi?",
             "closing": "Son söz: Değiştir, yeniden test et."},
        ],
        "kahoot": {"title": "Oturum 32 - Tasarımı Geliştirme", "count": 20, "url": "https://create.kahoot.it/creator/2a0a4ed6-9b50-41bb-9428-96ec9975388e"},
        "video": "assets/tasarim-32-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr32(svg, box, grid, HANDLE, _ust):
    s = _s32(svg, box, grid, HANDLE, _ust)
    return {"tasarim-32": {
        "title": "Tinkercad'de Prototip v2",
        "intro": "Bugün geçen haftaki v2 listenle prototipinin ikinci sürümünü yapacaksın. Bir değişikliğin başka hangi "
                 "parçaları etkilediğini bulacak, oyuk açacak ve bütün testleri yeniden yapacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Değişiklik zinciri",
             "d": "A4'e iki sütunlu tablo çiz: değişiklik ve etkilediği parçalar. Bardak 70 → 100 olunca plaka, kelepçe ve "
                  "numara da değişir. Parmak oyuğu yalnız bardağın önünü etkiler. Kelepçe sorunsuz: değişmez.",
             "stuck": "Her değişiklik için “Bu parçaya bağlı başka parça var mı?” diye sor.",
             "svg": s["liste"]},
            {"t": "v1'i kopyala",
             "d": "“Buyuk Proje - Prototip”i aç. Gruplanmış v1'i seç, Ctrl + D'ye bas, Shift'e basılı tutup sağ oka 15 kez bas: "
                  "kopya 150 sağa gider. v1 olduğu gibi kalsın; kopya v2 olacak.",
             "stuck": "Geçen haftaki şişeler ve kopyalar ekrandaysa v1 dışındakileri kenara çek.",
             "svg": s["kopya"]},
            {"t": "Ungroup",
             "d": "Kopyayı seç, Ungroup'a bas (Ctrl + Shift + G). Bardak, iç Hole, plaka, kollar, delik ve numara yeniden ayrı "
                  "parçalar oldu.",
             "stuck": "Ungroup düğmesi Group düğmesinin hemen yanında.",
             "svg": s["ungroup"]},
            {"t": "Bardağı uzat",
             "d": "Bardak silindirini seç, yüksekliğini 70'ten 100'e çıkar. İç Hole silindirini seç, onun da yüksekliğini 100 "
                  "yap; 4 yukarıda kalsın.",
             "stuck": "İç Hole'u seçemiyorsan bardağı bir an kenara çek, Hole'u seç, sonra bardağı geri getir.",
             "svg": s["bardak"]},
            {"t": "Plakayı uzat",
             "d": "Arka plakayı seç, yüksekliğini 110'dan 140'a çıkar. Plaka bardaktan yine 40 mm yukarı uzanır.",
             "stuck": "Yalnız yükseklik sayısını değiştir; genişlik 40, kalınlık 6 kalsın.",
             "svg": s["plaka"]},
            {"t": "Kelepçe ve numara",
             "d": "Alt kolu, üst kolu ve sıra numarasını Shift ile birlikte seç. Siyah koniyi tutup çıkan sayıyı 73'ten 103'e "
                  "değiştir: üçü birlikte 30 yukarı çıkar. Üst kol artık 134'te.",
             "stuck": "Yalnız biri yükseldiyse Ctrl + Z ile geri al, üçünü yeniden birlikte seç.",
             "svg": s["kelepce"]},
            {"t": "Parmak oyuğu",
             "d": "Box getir: 30, 10, yükseklik 40. Hole yap. Siyah koniyle 60 yukarı kaldır, bardağın ön duvarına, tam ortaya "
                  "koy. Oyuk bardağın üst kenarından 40 mm aşağı iner.",
             "stuck": "Ortalamak için Hole kutuyla bardağı birlikte seçip Align'da yalnız sağ-sol orta noktaya tıkla.",
             "svg": s["oyuk"]},
            {"t": "Group",
             "d": "Bardak, iç Hole, plaka, kollar, delik, numara ve oyuk kutusunu seçip Group'a bas, Multicolor'u seç. Önden "
                  "bak: oyuk açıldı mı?",
             "stuck": "Oyuk görünmüyorsa oyuk kutusu gruba girmemiştir; Shift ile ekleyip yeniden Group yap.",
             "svg": s["grup"]},
            {"t": "Yeniden test",
             "d": "Üç şişeyi v2'ye koy (4 yukarı). Üç testi yeniden yap: sığıyor mu, boy ÷ 3 ≤ 100 mü, parmak oyuktan giriyor mu? "
                  "Kelepçe kollarının arasını da ölç: 25 mi?",
             "stuck": "Ruler'ı alt kolun üstüne koy: üst kolun altına kadar 25 olmalı.",
             "svg": s["test"]},
            {"t": "Test tablosu",
             "d": "A4'e üç sütunlu tablo çiz: test, v1, v2. Her testin iki sonucunu yan yana yaz. Hangi ✗'lar ✓ oldu?",
             "stuck": "v1 sütununu geçen haftaki test tablondan kopyala.",
             "svg": s["tablo"]},
            {"t": "Sürüm notu",
             "d": "Prototip günlüğüne v2'nin sürüm notunu yaz: ne değişti, neden değişti, sonuç ne oldu?",
             "stuck": "19. haftada yazdığın sürüm notlarını hatırla: üç kısa satır yeter.",
             "svg": s["not"]},
            {"t": "Ne zaman dururuz?",
             "d": "Tablona bak. Bütün testler ✓ ise v2 hazır; yeni parça ekleme. Bir test ✗ ise v3 için listeni yaz.",
             "stuck": "Süs eklemek istersen önce sor: hangi testi ya da hangi ihtiyacı karşılıyor?",
             "svg": s["dur"]},
        ],
        "video": "assets/tasarim-32-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 33
_HIKAYE33 = (("sorun", "dökülüyor"), ("kullanıcı", "Can, Elif..."), ("çözüm", "şişe yuvası"),
             ("test", "v1 → v2"), ("sonuç", "hepsi ✓"))


def _poster(x, y, w, h, lw=3, baslik="Sıra Şişe Yuvası", tablo=True):
    """A4 dikey poster taslağı: başlık, resim, tablo, sonuç."""
    k = w / 200
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{6 * k:.1f}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
         f'<rect x="{x + 10 * k:.1f}" y="{y + 10 * k:.1f}" width="{180 * k:.1f}" height="{34 * k:.1f}" rx="{4 * k:.1f}" fill="#b45309"/>'
         + _t(x + w / 2, y + 33 * k, baslik, max(9, int(15 * k)), "#fff", True)
         + _t(x + 14 * k, y + 62 * k, "Sorun: şişeler klavyeye dökülüyor", max(7, int(8.5 * k)), "#111", False, "start")
         + f'<rect x="{x + 10 * k:.1f}" y="{y + 70 * k:.1f}" width="{180 * k:.1f}" height="{h - 150 * k:.1f}" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="2"/>'
         + _yuva(x + 40 * k, y + h - 88 * k, 0.55 * k * (h / w) / 1.4, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=2, bg="#f5f5f4"))
    if tablo:
        ty = y + h - 72 * k
        s += (f'<rect x="{x + 10 * k:.1f}" y="{ty:.1f}" width="{110 * k:.1f}" height="{44 * k:.1f}" fill="#fff" stroke="#111" stroke-width="2"/>'
              + "".join(f'<line x1="{x + 10 * k:.1f}" y1="{ty + i * 11 * k:.1f}" x2="{x + 120 * k:.1f}" y2="{ty + i * 11 * k:.1f}" stroke="#d6d3d1" stroke-width="1.5"/>' for i in (1, 2, 3))
              + _t(x + 155 * k, ty + 26 * k, "✓✓✓✓", max(8, int(11 * k)), "#16a34a", True))
    s += _t(x + w / 2, y + h - 12 * k, "Sonuç: bütün testler geçti", max(7, int(8.5 * k)), "#111", True)
    return s


def _kronometre(cx, cy, r, yazi="60 sn", lw=4, col="#111"):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" stroke="{col}" stroke-width="{lw}"/>'
            f'<rect x="{cx - r * 0.18:.1f}" y="{cy - r * 1.32:.1f}" width="{r * 0.36:.1f}" height="{r * 0.22:.1f}" fill="{col}"/>'
            f'<line x1="{cx}" y1="{cy}" x2="{cx + r * 0.45:.1f}" y2="{cy - r * 0.6:.1f}" stroke="#dc2626" stroke-width="{lw}"/>'
            + _t(cx, cy + r * 0.55, yazi, max(10, int(r * 0.32)), col, True))


SVG["hikaye5"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sunumun hikâyesi: sorun, kullanıcı, çözüm, test, sonuç">'
    + _zincir(5, 70, 84, 64, 12, 10, _HIKAYE33)
    + _t(235, 40, "Projenin yolculuğu, sırayla", 16, "#b45309", True)
    + _t(235, 185, "15. hafta: 3 parça · şimdi: 5 adım", 14, "#7d746a", True)
    + '</svg>')

SVG["aci"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Doğru açı: yandan kelepçe, önden oyuk görünür">'
    + _yuva(25, 200, 1.0, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=3)
    + _yuva(350, 200, 1.0, "on", v=2, oyuk=True, numara=True, kesik=False, lw=3)
    + _t(120, 222, "yandan: kelepçe ✓", 13, "#16a34a", True) + _t(400, 222, "önden: oyuk ✓", 13, "#16a34a", True)
    + '</svg>')

SVG["poster"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Poster düzeni: büyük başlık, büyük resim, az yazı">'
    + _poster(150, 8, 150, 214)
    + _ok(318, 25, 318, 205, "#7d746a", 3) + _t(330, 30, "1. başlık", 13, "#111", True, "start")
    + _t(330, 110, "2. resim", 13, "#111", True, "start") + _t(330, 180, "3. tablo + sonuç", 13, "#111", True, "start")
    + _t(75, 110, "3 metreden", 13, "#7d746a", True) + _t(75, 128, "okunmalı", 13, "#7d746a", True)
    + '</svg>')

SVG["prova"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Prova ve sorulara hazırlık">'
    + _kronometre(90, 120, 55, "60 sn")
    + _insan(250, 215) + _balon(285, 20, 175, 60, 300, 110) + _t(372, 47, "Termos", 15, "#111", True) + _t(372, 66, "dökülürse?", 15, "#111", True)
    + _t(372, 150, "cevap hazır:", 13, "#7d746a", True) + _t(372, 170, "süzgeç deliği var", 13, "#16a34a", True)
    + '</svg>')

SVG["uc_goruntu"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç ekran görüntüsü: yandan, önden, üstten">'
    + "".join(f'<rect x="{x}" y="20" width="140" height="170" rx="8" fill="#fff" stroke="#2563eb" stroke-width="3"/>' for x in (12, 165, 318))
    + _yuva(24, 170, 0.6, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=2)
    + _yuva(195, 170, 0.8, "on", v=2, oyuk=True, numara=True, kesik=False, lw=2)
    + _yuva(348, 175, 0.75, "ust", v=2, kelepce=True, delik=True, numara=True, lw=2)
    + _t(82, 212, "sunum-1", 13, "#111", True) + _t(235, 212, "sunum-2", 13, "#111", True) + _t(388, 212, "sunum-3", 13, "#111", True)
    + '</svg>')

SVG["konusma5"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir dakikalık konuşma: beş adım, beş cümle">'
    + '<rect x="10" y="12" width="330" height="206" rx="10" fill="#fff" stroke="#b45309" stroke-width="3"/>'
    + _t(25, 40, "Konuşmam", 16, "#b45309", True, "start")
    + "".join(_t(25, 70 + i * 32, a, 12, "#111", False, "start") for i, a in enumerate((
        "1. Şişeler klavyeye dökülüyordu.", "2. Can, Elif ve Zeynep'i dinledim.", "3. Sıraya takılan bir yuva yaptım.",
        "4. Test ettim, v2'de derinleştirdim.", "5. Şimdi bütün şişeler güvende.")))
    + _kronometre(405, 120, 45, "60 sn", 3)
    + '</svg>')

SVG["sahne"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Sunum sahnesi: v1 ve v2 yan yana, v2 sıraya takılı">'
    + _test_yan(50, 205, 0.62, 2, egik=-8, eksen="taban", kelepce=True)
    + _test_yan(200, 205, 0.62, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True)
    + _t(80, 224, "v1", 14, "#7d746a", True) + _t(230, 224, "v2", 14, "#16a34a", True)
    + f'<rect x="10" y="12" width="450" height="200" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="10 7"/>'
    + _t(450, 200, "Win + Shift + S", 13, "#2563eb", True, "end")
    + '</svg>')


def _s33(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    return {
        "ac": s13["ac"],
        "plan": svg(_zincir(18, 110, 105, 90, 16, 15, _HIKAYE33) + _t(320, 60, "Sunum planı: beş adım", 24, "#b45309", True) +
                    _t(320, 270, "her kutuya bir cümle", 20, "#7d746a"), alt="Sunum planı"),
        "yeni": svg(G + '<rect x="30" y="20" width="350" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(48, 50, "Buyuk Proje - Sunum", 22, "#111", True, "start") + _ok(450, 42, 390, 42, "#16a34a", 6) +
                    _t(520, 50, "yeni ad", 20, "#16a34a", True) +
                    _yuva(120, 300, 1.2, "yan", kelepce=True, delik=True, numara=True, lw=3) +
                    _yuva(370, 300, 1.2, "yan", v=2, oyuk=True, kelepce=True, delik=True, numara=True, lw=3) +
                    _t(320, 110, "Ctrl + C → Ctrl + V: v1, v2, termos", 18, "#16a34a", True), alt="Yeni sunum tasarımı"),
        "sahne": svg(G + _test_yan(50, 312, 0.85, 2, egik=-8, eksen="taban", kelepce=True) +
                     _test_yan(260, 312, 0.85, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True) +
                     _t(560, 70, "v2 sırada,", 20, "#111", True) + _t(560, 98, "termos içinde", 20, "#111", True),
                     alt="Sahneyi kurmak"),
        "etiket": svg(G + _test_yan(50, 290, 0.85, 2, egik=-8, eksen="taban", kelepce=True) +
                      _test_yan(260, 290, 0.85, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True) +
                      '<rect x="70" y="300" width="50" height="26" fill="#d6d3d1" stroke="#111" stroke-width="3"/>' + _t(95, 320, "v1", 18, "#111", True) +
                      '<rect x="280" y="300" width="50" height="26" fill="#86efac" stroke="#111" stroke-width="3"/>' + _t(305, 320, "v2", 18, "#111", True) +
                      _t(520, 70, "Text: v1, v2", 20, "#111", True) + _t(520, 98, "yükseklik 2", 18, "#7d746a"),
                      alt="Etiketler"),
        "aci": svg(G + '<circle cx="110" cy="110" r="50" fill="none" stroke="#2563eb" stroke-width="5" stroke-dasharray="12 8"/>' +
                   _ok(150, 80, 160, 105, "#2563eb", 5) + _t(110, 190, "sağ tık + sürükle", 18, "#2563eb", True) +
                   _yuva(330, 300, 1.25, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=3) +
                   _t(110, 230, "Home: ev simgesi", 18, "#7d746a", True), alt="Açı seçmek"),
        "ekran": svg(G + _yuva(150, 290, 1.35, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=3) +
                     '<rect x="120" y="60" width="440" height="250" fill="none" stroke="#2563eb" stroke-width="5" stroke-dasharray="14 9"/>' +
                     _t(340, 45, "Win + Shift + S → alanı seç", 20, "#2563eb", True) + _t(340, 335, "bildirime tıkla → Kaydet: sunum-1", 17, "#111", True),
                     alt="Ekran görüntüsü"),
        "uc": svg("".join(f'<rect x="{x}" y="60" width="180" height="200" rx="10" fill="#fff" stroke="#2563eb" stroke-width="4"/>' for x in (30, 230, 430)) +
                  _yuva(55, 230, 0.75, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=2) +
                  _yuva(270, 230, 1.0, "on", v=2, oyuk=True, numara=True, kesik=False, lw=2) +
                  _yuva(470, 235, 0.95, "ust", v=2, kelepce=True, delik=True, numara=True, lw=2) +
                  _t(120, 290, "sunum-1: yandan", 16, "#111", True) + _t(320, 290, "sunum-2: önden", 16, "#111", True) +
                  _t(520, 290, "sunum-3: üstten", 16, "#111", True), alt="Üç ekran görüntüsü"),
        "duzen": svg('<rect x="220" y="15" width="200" height="310" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                     '<rect x="235" y="30" width="170" height="40" fill="none" stroke="#b45309" stroke-width="3" stroke-dasharray="8 6"/>' + _t(320, 56, "başlık", 16, "#b45309", True) +
                     '<rect x="235" y="85" width="170" height="140" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 6"/>' + _t(320, 160, "resim", 16, "#2563eb", True) +
                     '<rect x="235" y="240" width="105" height="50" fill="none" stroke="#111" stroke-width="3" stroke-dasharray="8 6"/>' + _t(287, 270, "tablo", 15, "#111", True) +
                     _t(320, 312, "sonuç", 15, "#16a34a", True) + _t(110, 170, "A4 dikey", 20, "#7d746a", True),
                     alt="Poster düzeni"),
        "poster": svg(_poster(210, 12, 220, 316), alt="Poster"),
        "konusma": svg('<rect x="60" y="20" width="520" height="300" rx="12" fill="#fff" stroke="#b45309" stroke-width="6"/>' +
                       _t(90, 65, "Konuşmam (1 dakika)", 22, "#b45309", True, "start") +
                       "".join(_t(90, 112 + i * 46, a, 18, "#111", False, "start") for i, a in enumerate((
                           "1. Şişeler klavyeye dökülüyordu.", "2. Can, Elif ve Zeynep'i dinledim.",
                           "3. Sıraya takılan bir şişe yuvası yaptım.", "4. Test ettim, v2'de bardağı derinleştirdim.",
                           "5. Şimdi bütün şişeler güvende.")))
                       , alt="Konuşma metni"),
        "prova": svg(_kronometre(150, 180, 85, "60 sn") + _insan(400, 300) + _insan(520, 300, 1.0, "#7d746a") +
                     _t(460, 60, "arkadaşın süre tutsun", 18, "#111", True), alt="Prova"),
        "soru": svg(_insan(130, 300) + _balon(40, 30, 260, 90, 140, 150) + _t(170, 70, "Termos dökülürse?", 18, "#111", True) +
                    _t(170, 96, "Masa kalınsa?", 18, "#111", True) +
                    '<rect x="330" y="60" width="270" height="200" rx="10" fill="#fff" stroke="#16a34a" stroke-width="4"/>' +
                    _t(350, 100, "cevaplarım:", 18, "#16a34a", True, "start") + _t(350, 145, "süzgeç deliği var", 17, "#111", False, "start") +
                    _t(350, 185, "kolları kalınlığa", 17, "#111", False, "start") + _t(350, 210, "göre ayarlarım", 17, "#111", False, "start"),
                    alt="Sorulara hazırlık"),
    }


def _ses33():
    return {"tasarim-33": {
        "course": "tasarim", "no": 33,
        "title": "Sunum Hazırlıkları",
        "aim": "Büyük projenin sunumunu hazırlamak: projenin yolculuğunu sorun, kullanıcı, çözüm, test ve sonuç adımlarıyla "
               "anlatmak, doğru açıdan görsel kanıt seçmek, uzaktan okunur bir poster düzenlemek, bir dakikalık konuşmayı "
               "prova edip sorulara hazırlanmak; Tinkercad'de sunum sahnesi kurup ekran görüntüleri almak.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Canva yerine poster A4'e elle hazırlanır; modelin görüntüleri Tinkercad'den ekran "
                    "alıntısıyla alınıp bilgisayara kaydedilir ve tahtada gösterilir.",
        "backup": "Tinkercad açılmazsa sunum sahnesi A4'e yandan ve önden çizilir; poster ve konuşma metni aynen hazırlanır, "
                  "prova sıra arkadaşıyla yapılır.",
        "notebook": {
            "kazanim": "Projesinin sunumunu hazırlar. Projenin yolculuğunu sırayla anlatır, görsel kanıt ve poster kullanır, "
                       "konuşmasını prova eder.",
            "etkinlik": "Sunumun hikâyesi, görsel kanıt, poster düzeni, prova ve sorulara hazırlık konuşuldu. Tinkercad'de sunum "
                        "sahnesi kurulup üç ekran görüntüsü alındı; A4 poster ve bir dakikalık konuşma hazırlanıp prova edildi.",
        },
        "yol": ("4. yılda projelerini sergide kendisi sunacak. Bugün projesinin hikâyesini kanıtlarla anlatmayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Projeni hiç görmemiş birine nasıl anlatırsın?",
             "lead": "Sekiz haftadır bir sorun üzerinde çalışıyoruz. Gelecek hafta tasarım fuarı var: arkadaşlarımız, belki "
                     "aileler gelecek. Bugün projemizi anlatmaya hazırlanıyoruz.",
             "question": "Projeni hiç görmemiş birine ilk olarak neyi söylersin?",
             "link": "15. haftada asansör konuşması yaptık: sorun, çözüm, neden iyi. Bugün büyük projenin bütün yolculuğunu "
                     "anlatacağız.",
             "svg": SVG["sahne"]},
            {"kind": "kavram", "no": 1, "name": "Sunumun Hikâyesi",
             "definition": "İyi bir sunum projenin yolculuğunu sırayla anlatır: sorun, kullanıcı, çözüm, test, sonuç. Dinleyen "
                           "kişi her adımda nedenini anlar.",
             "examples": ["Sorun: şişeler klavyeye dökülüyordu. Kullanıcı: Can, Elif ve Zeynep.",
                          "Test: termos sallandı, v2'de bardağı derinleştirdik. Sonuç: bütün testler ✓."],
             "ask": "Asansör konuşmasıyla bu sunum arasındaki fark ne?", "svg": SVG["hikaye5"]},
            {"kind": "kavram", "no": 2, "name": "Görsel Kanıt",
             "definition": "Doğru açıdan bir resim uzun bir anlatımdan iyidir. Önemli parçaların göründüğü açıyı seçeriz; "
                           "söylediğimizi resimle kanıtlarız.",
             "examples": ["Yandan bakınca kelepçe ve sıra, önden bakınca parmak oyuğu görünür.",
                          "v1 ile v2'yi yan yana koymak neyin değiştiğini tek bakışta gösterir."],
             "ask": "Kelepçeyi göstermek için hangi açıyı seçersin?", "svg": SVG["aci"]},
            {"kind": "kavram", "no": 3, "name": "Poster Düzeni",
             "definition": "Poster uzaktan bakılınca anlaşılmalı: büyük başlık, büyük resim, az yazı. Göz posteri yukarıdan "
                           "aşağıya, soldan sağa okur.",
             "examples": ["Başlık en üstte, üç metreden okunacak kadar büyük.",
                          "Uzun paragraf yerine kısa satırlar ve küçük bir test tablosu."],
             "ask": "Posterde hangi bilgi en büyük yazılmalı?", "svg": SVG["poster"]},
            {"kind": "kavram", "no": 4, "name": "Prova ve Sorulara Hazırlık",
             "definition": "Sunumdan önce yüksek sesle prova yaparız ve süreyi ölçeriz. Dinleyicilerin soracağı soruları "
                           "tahmin edip cevaplarını hazırlarız.",
             "examples": ["Bir dakikalık konuşma: beş adımın her birinden bir cümle.",
                          "Olası soru: “Termos dökülürse?” Cevap: “Tabanda süzgeç deliği var.”"],
             "ask": "Projen hakkında sana hangi soru sorulabilir?", "svg": SVG["prova"]},
            {"kind": "video", "title": "Mert Sunuma Hazırlanıyor",
             "note": "İzlerken bakın: Mert sunumunu hangi sırayla anlatıyor, hangi soruya hazırlanıyor?",
             "ask": "Mert neden v1 ile v2'yi yan yana koydu?"},
            {"kind": "gorev", "no": 1, "title": "Sunum Sahnesi ve Ekran Görüntüleri",
             "steps": ["A4'e sunum planını yaz: sorun, kullanıcı, çözüm, test, sonuç.",
                       "“Buyuk Proje - Sunum” adlı yeni tasarımı aç; v1, v2 ve termosu yapıştır.",
                       "v2'yi sıraya tak, termosu içine koy; v1 yanında dursun, etiketle.",
                       "Önemli parçaların göründüğü açıyı seç.",
                       "Win + Shift + S ile üç ekran görüntüsü al ve kaydet."],
             "svg": SVG["uc_goruntu"],
             "note": "Görüntüleri “sunum-1, sunum-2, sunum-3” adıyla kaydet; gelecek hafta fuarda kullanacağız."},
            {"kind": "gorev", "no": 2, "title": "Poster ve Konuşma",
             "steps": ["A4'ü dik tut, düzeni kurşun kalemle çiz: başlık, resim, tablo, sonuç.",
                       "Posteri doldur: büyük başlık, sorun cümlesi, v2 çizimi, test tablosu.",
                       "Konuşma metnini yaz: beş adımdan beş cümle.",
                       "Sıra arkadaşına anlat; o süre tutsun: bir dakika.",
                       "Arkadaşın iki soru sorsun; cevaplarını not al."],
             "svg": SVG["konusma5"],
             "note": "Posterde uzun paragraf olmasın; kısa satır, büyük resim."},
            {"kind": "kontrol",
             "items": ["Sunum planımda beş adım var: sorun, kullanıcı, çözüm, test, sonuç.",
                       "Önemli parçaların göründüğü üç ekran görüntüsü aldım.",
                       "Posterimde büyük başlık, resim ve test tablosu var.",
                       "Konuşmamı bir dakikada prova ettim ve iki soruya cevap hazırladım."],
             "extra": "Erken bitirdiysen: konuşmanı 30 saniyeye kısalt. Hangi cümleleri tuttun, neden?"},
            {"kind": "gunluk",
             "question": "Sunumunda en çok neyi göstermek istiyorsun? Neden?",
             "closing": "Son söz: Sunum, projenin hikâyesidir."},
        ],
        "kahoot": {"title": "Oturum 33 - Sunum Hazırlıkları", "count": 20, "url": "https://create.kahoot.it/creator/e9f1af05-2cd3-4b53-a474-4740f73d0ffe"},
        "video": "assets/tasarim-33-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr33(svg, box, grid, HANDLE, _ust):
    s = _s33(svg, box, grid, HANDLE, _ust)
    return {"tasarim-33": {
        "title": "Sunum Sahnesi, Poster ve Konuşma",
        "intro": "Bugün gelecek haftaki tasarım fuarına hazırlanacaksın: Tinkercad'de bir sunum sahnesi kurup ekran görüntüleri "
                 "alacak, A4'e poster yapacak ve bir dakikalık konuşmanı prova edeceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Sunum planı",
             "d": "A4'ün bir yüzüne beş kutu çiz: 1. sorun, 2. kullanıcı, 3. çözüm, 4. test, 5. sonuç. Her kutuya projenden kısa "
                  "bir not yaz.",
             "stuck": "Notları proje kartından, empati haritandan ve test tablolarından al.",
             "svg": s["plan"]},
            {"t": "Sunum tasarımı",
             "d": "Yeni bir tasarım aç, adını “Buyuk Proje - Sunum” yap. Prototip tasarımından v1'i, v2'yi ve termosu seçip "
                  "Ctrl + C, burada Ctrl + V.",
             "stuck": "Yapıştırma olmazsa önce v2'yi getir; v1 olmasa da sunum yapılır.",
             "svg": s["yeni"]},
            {"t": "Sahneyi kur",
             "d": "Box 200 × 100 × 25 ile sıra kenarını yap, 109 yukarı kaldır ve v2'nin kollarının arasına koy. Termosu v2'nin "
                  "içine koy (4 yukarı). v1'i biraz solda bırak.",
             "stuck": "Sıra kenarı kolların arasına girmiyorsa yandan (RIGHT) bakıp kaydır.",
             "svg": s["sahne"]},
            {"t": "Etiketle",
             "d": "Text ile “v1” ve “v2” yaz; yükseklik 2. Her etiketi kendi modelinin önüne, yere koy. İstersen v2'yi parlak bir "
                  "renge boya.",
             "stuck": "Yazı ters görünüyorsa üstten (TOP) bakıp döndür.",
             "svg": s["etiket"]},
            {"t": "Açıyı seç",
             "d": "Küpün yanındaki ev simgesine bas. Sonra farenin sağ tuşuna basılı tutup sürükle: model döner. Kelepçenin, "
                  "termosun ve oyuğun birlikte göründüğü açıda dur.",
             "stuck": "Model kaybolursa yine ev simgesine bas.",
             "svg": s["aci"]},
            {"t": "Ekran görüntüsü",
             "d": "Win + Shift + S tuşlarına bas, fareyle modelin çevresini seç. Sağ altta çıkan bildirime tıkla ve “sunum-1” "
                  "adıyla kaydet.",
             "stuck": "Win + Shift + S çalışmazsa PrtSc tuşuna bas, Paint'i aç, Ctrl + V ile yapıştırıp kaydet.",
             "svg": s["ekran"]},
            {"t": "Üç görüntü",
             "d": "İki görüntü daha al: FRONT'tan (parmak oyuğu görünsün) “sunum-2”, TOP'tan (numara ve kelepçe) “sunum-3”.",
             "stuck": "Her görüntüden önce küpte doğru yüze tıkla, sonra Win + Shift + S.",
             "svg": s["uc"]},
            {"t": "Poster düzeni",
             "d": "Yeni bir A4'ü dik tut. Kurşun kalemle hafifçe düzeni çiz: üstte başlık, ortada büyük resim, altta küçük tablo ve "
                  "bir sonuç cümlesi.",
             "stuck": "Resim yeri kâğıdın yarısı kadar büyük olsun.",
             "svg": s["duzen"]},
            {"t": "Posteri doldur",
             "d": "Başlığı büyük harflerle yaz. Altına sorun cümleni yaz. Ortaya ekrandaki görüntüye bakarak v2'yi çiz. Altta "
                  "v1 ve v2 test tablosunu ve sonuç cümleni yaz.",
             "stuck": "Başlığı uzaktan okuyabiliyor musun? Arkadaşın üç adım geri gidip baksın.",
             "svg": s["poster"]},
            {"t": "Konuşma metni",
             "d": "Sunum planındaki beş kutudan beş cümle yaz. Bir cümle, bir adım. Toplam yaklaşık bir dakika sürmeli.",
             "stuck": "Cümleleri “ben” diye kur: “Şişelerin döküldüğünü fark ettim.”",
             "svg": s["konusma"]},
            {"t": "Prova",
             "d": "Posterini göstererek konuşmanı sıra arkadaşına anlat. Arkadaşın süre tutsun. Bir dakikayı geçtiyse bir cümleyi "
                  "kısalt. Sonra yer değiştirin.",
             "stuck": "Metne bakmadan anlatmayı dene; takılırsan posterdeki resim sana hatırlatır.",
             "svg": s["prova"]},
            {"t": "Sorulara hazırlık",
             "d": "Arkadaşın projen hakkında iki soru sorsun. Soruları ve cevaplarını konuşma metninin altına yaz.",
             "stuck": "Soru gelmezse kendine sor: “Bu tasarım hangi durumda işe yaramaz?”",
             "svg": s["soru"]},
        ],
        "video": "assets/tasarim-33-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 34
_YOLCULUK34 = (("26", "sorun"), ("27", "kullanıcı"), ("28", "fikir"), ("29-30", "prototip"), ("31", "test"), ("32", "v2"))
_KART34 = ("kelepçe sağlam", "renkli olabilir", "masa kalınsa?", "kalem yuvası")


def _patlat(x0, yb, k=1.0, d=1.0, lw=3, etiket=False, renk="#fde68a", bg="#fff"):
    """v2 şişe yuvasının yandan patlatılmış görünümü. d = 0 birleşik, d = 1 tam ayrık.
    1 bardak, 2 plaka (40 arkaya), 3 kollar (80 arkaya), 4 numara (80 arkaya, 30 yukarı)."""
    H, P = 100, 140
    Y = lambda y: x0 + y * k
    Z = lambda z: yb - z * k
    gri = "#d6d3d1"

    def R(y, z, w, h, f, c="#111", dash=""):
        return (f'<rect x="{Y(y):.1f}" y="{Z(z + h):.1f}" width="{w * k:.1f}" height="{h * k:.1f}" fill="{f}" stroke="{c}" '
                f'stroke-width="{lw}"{dash}/>')
    p, a = 40 * d, 80 * d
    s = R(98 + p, 0, 6, P, gri) + R(104 + a, P - 6, 40, 6, gri) + R(104 + a, H + 3, 40, 6, gri)
    s += R(114 + a, P + 30 * d, 20, 3, "#1d4ed8", "#1d4ed8")
    s += (f'<polygon points="{Y(0):.1f},{Z(0):.1f} {Y(100):.1f},{Z(0):.1f} {Y(100):.1f},{Z(H):.1f} {Y(5):.1f},{Z(H):.1f} '
          f'{Y(5):.1f},{Z(H - 40):.1f} {Y(0):.1f},{Z(H - 40):.1f}" fill="{renk}" stroke="#111" stroke-width="{lw}"/>')
    s += (f'<polyline points="{Y(5):.1f},{Z(H):.1f} {Y(5):.1f},{Z(4):.1f} {Y(95):.1f},{Z(4):.1f} {Y(95):.1f},{Z(H):.1f}" '
          f'fill="none" stroke="#7d746a" stroke-width="{max(2, lw - 1)}" stroke-dasharray="8 6"/>')
    s += R(46, 0, 8, 4, "none", "#7d746a", ' stroke-dasharray="8 6"')
    if etiket:
        r = max(8, 9 * k)
        for no, (yy, zz) in enumerate(((50, -16), (101 + p, -16), (124 + a, -16), (124 + a, P + 30 * d + 18)), 1):
            s += (f'<circle cx="{Y(yy):.1f}" cy="{Z(zz):.1f}" r="{r:.1f}" fill="#fff" stroke="#111" stroke-width="{max(2, lw - 1)}"/>'
                  + _t(round(Y(yy), 1), round(Z(zz) + r * 0.45, 1), str(no), round(r * 1.25, 1), "#111", True))
    return s


def _sayfa(i, x, y, w, lw=3):
    """Portfolyo kitapçığının sayfası (taban 100 × 140)."""
    k = w / 100
    h = 140 * k
    fs = lambda n: round(max(6, n * k), 1)
    s = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{3 * k:.1f}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
    if i == 1:
        s += (f'<rect x="{x + 8 * k:.1f}" y="{y + 10 * k:.1f}" width="{84 * k:.1f}" height="{24 * k:.1f}" rx="{3 * k:.1f}" fill="#b45309"/>'
              + _t(round(x + w / 2, 1), round(y + 26 * k, 1), "Sıra Şişe Yuvası", fs(9.5), "#fff", True)
              + _yuva(x + 22 * k, y + 108 * k, 0.4 * k, "yan", v=2, oyuk=True, kelepce=True, numara=True, lw=max(1.5, lw - 1))
              + _t(round(x + w / 2, 1), round(y + 128 * k, 1), "Portfolyo", fs(10), "#111", True))
    elif i == 2:
        s += _t(round(x + w / 2, 1), round(y + 20 * k, 1), "Süreç", fs(11), "#b45309", True)
        for j, (a, b) in enumerate((("sorun", "dökülüyor"), ("kullanıcı", "Can, Elif..."), ("fikir", "kenar askısı"))):
            yy = y + (32 + j * 34) * k
            s += (f'<rect x="{x + 8 * k:.1f}" y="{yy:.1f}" width="{84 * k:.1f}" height="{28 * k:.1f}" rx="{3 * k:.1f}" fill="#fef3c7" stroke="#b45309" stroke-width="{max(1.5, lw - 1)}"/>'
                  + _t(round(x + w / 2, 1), round(yy + 12 * k, 1), a, fs(8.5), "#111", True)
                  + _t(round(x + w / 2, 1), round(yy + 23 * k, 1), b, fs(7.5), "#b45309", False))
    elif i == 3:
        s += (_t(round(x + w / 2, 1), round(y + 20 * k, 1), "Prototip ve test", fs(10), "#b45309", True)
              + _yuva(x + 8 * k, y + 72 * k, 0.28 * k, "yan", kelepce=True, lw=max(1.5, lw - 1))
              + _yuva(x + 54 * k, y + 72 * k, 0.28 * k, "yan", v=2, oyuk=True, kelepce=True, lw=max(1.5, lw - 1))
              + _t(round(x + 22 * k, 1), round(y + 84 * k, 1), "v1", fs(8), "#7d746a", True)
              + _t(round(x + 68 * k, 1), round(y + 84 * k, 1), "v2", fs(8), "#16a34a", True))
        for j, (a, b, c) in enumerate((("devrilir mi?", "✗", "✓"), ("kolay çıkar mı?", "✗", "✓"))):
            yy = y + (96 + j * 16) * k
            s += (f'<line x1="{x + 8 * k:.1f}" y1="{yy + 5 * k:.1f}" x2="{x + 92 * k:.1f}" y2="{yy + 5 * k:.1f}" stroke="#d6d3d1" stroke-width="1.5"/>'
                  + _t(round(x + 9 * k, 1), round(yy, 1), a, fs(7), "#111", False, "start")
                  + _t(round(x + 72 * k, 1), round(yy, 1), b, fs(8), "#dc2626", True) + _t(round(x + 86 * k, 1), round(yy, 1), c, fs(8), "#16a34a", True))
    else:
        s += _t(round(x + w / 2, 1), round(y + 20 * k, 1), "Öğrendiklerim", fs(10), "#b45309", True)
        for j, a in enumerate(("1. Kullanıcıyı dinle.", "2. Ölçütle test et.", "3. Değiştir, yine dene.")):
            s += _t(round(x + 9 * k, 1), round(y + (42 + j * 18) * k, 1), a, fs(7.5), "#111", False, "start")
        s += (f'<rect x="{x + 8 * k:.1f}" y="{y + 100 * k:.1f}" width="{84 * k:.1f}" height="{28 * k:.1f}" rx="{3 * k:.1f}" fill="none" stroke="#16a34a" stroke-width="{max(1.5, lw - 1)}" stroke-dasharray="6 4"/>'
              + _t(round(x + w / 2, 1), round(y + 112 * k, 1), "v3 fikri:", fs(7.5), "#16a34a", True)
              + _t(round(x + w / 2, 1), round(y + 123 * k, 1), "kalem yuvası", fs(7.5), "#16a34a", True))
    return s


def _stant(x, y, k=1.0, lw=3):
    """Fuar standı (taban 300 × 190): masa, poster, ekranda model, portfolyo."""
    X = lambda a: x + a * k
    Yy = lambda b: y + b * k
    s = (f'<rect x="{X(0):.1f}" y="{Yy(150):.1f}" width="{300 * k:.1f}" height="{10 * k:.1f}" fill="#e7e5e4" stroke="#111" stroke-width="{lw}"/>'
         f'<line x1="{X(20):.1f}" y1="{Yy(160):.1f}" x2="{X(20):.1f}" y2="{Yy(190):.1f}" stroke="#111" stroke-width="{lw}"/>'
         f'<line x1="{X(280):.1f}" y1="{Yy(160):.1f}" x2="{X(280):.1f}" y2="{Yy(190):.1f}" stroke="#111" stroke-width="{lw}"/>')
    ince = max(1.5, lw - 1)
    s += (f'<rect x="{X(12):.1f}" y="{Yy(42):.1f}" width="{72 * k:.1f}" height="{108 * k:.1f}" rx="{3 * k:.1f}" fill="#fff" stroke="#111" stroke-width="{ince}"/>'
          f'<rect x="{X(18):.1f}" y="{Yy(48):.1f}" width="{60 * k:.1f}" height="{14 * k:.1f}" fill="#b45309"/>'
          f'<rect x="{X(18):.1f}" y="{Yy(68):.1f}" width="{60 * k:.1f}" height="{50 * k:.1f}" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="1.5"/>'
          + _yuva(X(28), Yy(114), 0.28 * k, "yan", v=2, oyuk=True, kelepce=True, lw=max(1, ince - 1), bg="#f5f5f4")
          + "".join(f'<line x1="{X(18):.1f}" y1="{Yy(b):.1f}" x2="{X(62):.1f}" y2="{Yy(b):.1f}" stroke="#7d746a" stroke-width="1.5"/>' for b in (126, 133, 140))
          + _t(round(X(71), 1), round(Yy(136), 1), "✓", round(max(7, 10 * k), 1), "#16a34a", True))
    s += (f'<rect x="{X(104):.1f}" y="{Yy(52):.1f}" width="{116 * k:.1f}" height="{76 * k:.1f}" rx="{4 * k:.1f}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
          f'<rect x="{X(156):.1f}" y="{Yy(128):.1f}" width="{12 * k:.1f}" height="{18 * k:.1f}" fill="#111"/>'
          f'<rect x="{X(140):.1f}" y="{Yy(145):.1f}" width="{44 * k:.1f}" height="{5 * k:.1f}" fill="#111"/>'
          + _yuva(X(128), Yy(120), 0.45 * k, "yan", v=2, oyuk=True, kelepce=True, numara=True, lw=max(1.5, lw - 1)))
    s += (f'<rect x="{X(232):.1f}" y="{Yy(118):.1f}" width="{58 * k:.1f}" height="{32 * k:.1f}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
          f'<line x1="{X(261):.1f}" y1="{Yy(118):.1f}" x2="{X(261):.1f}" y2="{Yy(150):.1f}" stroke="#7d746a" stroke-width="{max(1.5, lw - 1)}"/>'
          f'<rect x="{X(236):.1f}" y="{Yy(122):.1f}" width="{21 * k:.1f}" height="{7 * k:.1f}" fill="#b45309"/>')
    return s


SVG["stant"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Fuar standı: poster, ekranda model, portfolyo">'
    + _stant(20, 25, 1.0)
    + _t(395, 60, "poster", 14, "#b45309", True) + _t(395, 90, "ekranda model", 14, "#2563eb", True)
    + _t(395, 120, "portfolyo", 14, "#16a34a", True) + _t(395, 175, "1 dakika", 14, "#111", True)
    + '</svg>')

SVG["fuar"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarım fuarı: tasarımcılar sunar, ziyaretçiler gezer">'
    + _stant(40, 120, 0.5, 2) + _stant(275, 120, 0.5, 2)
    + _insan(20, 218, 0.7) + _insan(255, 218, 0.7)
    + _insan(212, 218, 0.7, "#7d746a") + _insan(448, 218, 0.7, "#7d746a")
    + _t(5, 105, "sunan", 12, "#111", True, "start") + _t(212, 105, "ziyaretçi", 12, "#7d746a", True)
    + _ok(180, 50, 290, 50, "#7d746a", 3) + _t(235, 30, "ziyaretçiler stantları gezer", 14, "#7d746a", True)
    + '</svg>')

SVG["patlat"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Patlatılmış görünüm: parçalar aralıklı ve numaralı">'
    + '<line x1="10" y1="175" x2="460" y2="175" stroke="#8a8378" stroke-width="2"/>'
    + _patlat(20, 175, 0.75, 0, 2)
    + _ok(145, 110, 190, 110, "#16a34a", 4)
    + _patlat(205, 175, 0.85, 1, 2, etiket=True)
    + _t(70, 215, "birleşik", 13, "#7d746a", True) + _t(320, 215, "1 bardak · 2 plaka · 3 kollar · 4 numara", 12, "#111", True)
    + '</svg>')

SVG["kitapcik4"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Dört sayfalık portfolyo kitapçığı">'
    + "".join(_sayfa(i, 12 + (i - 1) * 115, 12, 100, 2) for i in (1, 2, 3, 4))
    + _t(235, 175, "A4 ikiye katlanır: 4 sayfa", 14, "#7d746a", True)
    + '</svg>')

SVG["kart"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ziyaretçi kartı: geri bildirim matrisi ve v3 fikri">'
    + _matris(15, 15, 300, 200, _KART34, 3, vurgu=3, yazi=15)
    + _ok(320, 165, 360, 165, "#b45309", 4)
    + _t(410, 160, "v3 fikri", 15, "#b45309", True) + _t(410, 180, "kalem yuvası", 13, "#b45309", True)
    + '</svg>')

SVG["yolculuk"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Projenin yolculuğu: sorun, kullanıcı, fikir, prototip, test, v2">'
    + _t(235, 35, "Portfolyo yolculuğu gösterir", 16, "#b45309", True)
    + _zincir(11, 75, 68, 64, 10, 8, _YOLCULUK34)
    + _t(235, 180, "her hafta bir sayfa değil: en önemli adımlar", 13, "#7d746a", True)
    + '</svg>')

SVG["ab"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="A grubu sunar, B grubu gezer, sonra yer değiştirir">'
    + '<rect x="15" y="20" width="200" height="170" rx="10" fill="#fff" stroke="#2563eb" stroke-width="3"/>'
    + '<rect x="255" y="20" width="200" height="170" rx="10" fill="#fff" stroke="#16a34a" stroke-width="3"/>'
    + _t(115, 48, "1. tur", 15, "#2563eb", True) + _t(355, 48, "2. tur", 15, "#16a34a", True)
    + _t(115, 85, "A grubu sunar", 14, "#111", True) + _t(115, 110, "B grubu gezer", 14, "#7d746a", True)
    + _t(355, 85, "B grubu sunar", 14, "#111", True) + _t(355, 110, "A grubu gezer", 14, "#7d746a", True)
    + _kronometre(115, 155, 22, "10 dk", 2) + _kronometre(355, 155, 22, "10 dk", 2)
    + _ok(220, 105, 250, 105, "#b45309", 4) + _t(235, 215, "öğretmen işaret verince yer değiştir", 13, "#b45309", True)
    + '</svg>')


def _s34(svg, box, grid, HANDLE, _ust):
    G = grid()
    s13 = _s13(svg, box, grid, HANDLE, _ust)
    zem = '<line x1="30" y1="300" x2="610" y2="300" stroke="#8a8378" stroke-width="3"/>'
    return {
        "ac": s13["ac"],
        "yeni": svg(G + '<rect x="30" y="20" width="370" height="44" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' +
                    _t(48, 50, "Buyuk Proje - Parcalar", 22, "#111", True, "start") + _ok(470, 42, 410, 42, "#16a34a", 6) +
                    _t(540, 50, "yeni ad", 20, "#16a34a", True) +
                    _yuva(150, 300, 1.3, "yan", v=2, oyuk=True, kelepce=True, delik=True, numara=True, lw=3) +
                    _t(490, 160, "Prototipten v2:", 18, "#111", True) + _t(490, 190, "Ctrl + C → Ctrl + V", 18, "#16a34a", True),
                    alt="Yeni parçalar tasarımı"),
        "grup": svg(G + zem + _patlat(120, 300, 1.3, 0, 3) +
                    '<rect x="105" y="155" width="160" height="155" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="12 8"/>' +
                    _t(185, 140, "Ungroup", 20, "#dc2626", True) +
                    _t(470, 120, "bardak silindiri", 17, "#111", True) + _t(470, 148, "+ iç Hole + süzgeç deliği", 17, "#111", True) +
                    _t(470, 176, "+ oyuk kutusu", 17, "#111", True) + _t(470, 220, "→ Group: tek parça", 19, "#16a34a", True),
                    alt="Ungroup ve bardağı birleştirmek"),
        "ayir": svg(G + zem + _patlat(60, 300, 1.3, 1, 3) +
                    _ok(196, 225, 234, 225, "#16a34a", 4) + _t(215, 212, "~40", 16, "#16a34a", True) +
                    _ok(252, 142, 294, 142, "#16a34a", 4) + _t(273, 190, "~80", 16, "#16a34a", True) +
                    _ok(325, 114, 325, 92, "#2563eb", 4) + _t(345, 100, "30 yukarı", 16, "#2563eb", True, "start") +
                    _t(520, 180, "hepsi arkaya,", 18, "#111", True) + _t(520, 208, "aynı sırayla", 18, "#111", True),
                    alt="Parçaları ayırmak"),
        "goruntu": svg(G + zem + _patlat(60, 280, 1.25, 1, 3, etiket=True) +
                       '<rect x="30" y="30" width="390" height="300" fill="none" stroke="#2563eb" stroke-width="4" stroke-dasharray="14 9"/>' +
                       _t(530, 120, "Text: 1, 2, 3, 4", 18, "#111", True) + _t(530, 148, "yükseklik 2", 16, "#7d746a") +
                       _t(530, 220, "Win + Shift + S", 18, "#2563eb", True) + _t(530, 248, "Kaydet: parcalar", 16, "#2563eb", True),
                       alt="Numaralamak ve görüntü almak"),
        "kitapcik": svg('<rect x="30" y="80" width="250" height="176" fill="#fff" stroke="#111" stroke-width="4"/>' +
                        '<line x1="155" y1="80" x2="155" y2="256" stroke="#7d746a" stroke-width="3" stroke-dasharray="10 7"/>' +
                        _t(155, 60, "A4 yatay: ortadan katla", 18, "#111", True) + _ok(295, 170, 345, 170, "#16a34a", 5) +
                        "".join(_sayfa(i, 360 + (i - 1) % 2 * 130, 20 + (i - 1) // 2 * 160, 105, 2) for i in (1, 2, 3, 4)),
                        alt="Portfolyo kitapçığı"),
        "kapak": svg(_sayfa(1, 230, 10, 230, 4) + _t(110, 170, "sayfa 1", 20, "#7d746a", True), alt="Kapak"),
        "surec": svg(_sayfa(2, 230, 10, 230, 4) + _t(110, 170, "sayfa 2", 20, "#7d746a", True), alt="Süreç sayfası"),
        "prototip": svg(_sayfa(3, 230, 10, 230, 4) + _t(110, 170, "sayfa 3", 20, "#7d746a", True), alt="Prototip ve test sayfası"),
        "ogrendim": svg(_sayfa(4, 230, 10, 230, 4) + _t(110, 170, "sayfa 4", 20, "#7d746a", True), alt="Öğrendiklerim sayfası"),
        "stant": svg(_stant(20, 70, 1.3, 4) +
                     '<rect x="440" y="90" width="180" height="150" fill="#fff" stroke="#111" stroke-width="3"/>' +
                     '<line x1="530" y1="90" x2="530" y2="240" stroke="#111" stroke-width="3"/>' +
                     '<line x1="440" y1="165" x2="620" y2="165" stroke="#111" stroke-width="3"/>' +
                     _t(485, 140, "+", 34, "#16a34a", True) + _t(575, 140, "Δ", 30, "#dc2626", True) +
                     _t(485, 215, "?", 32, "#2563eb", True) + _t(575, 215, "!", 32, "#b45309", True) +
                     _t(530, 70, "ziyaretçi kartı", 16, "#111", True), alt="Stant"),
        "fuar": svg(_stant(60, 190, 0.7, 3) + _stant(380, 190, 0.7, 3) +
                    _insan(32, 325, 0.85) + _insan(352, 325, 0.85) +
                    _insan(300, 325, 0.85, "#7d746a") + _insan(615, 325, 0.85, "#7d746a") +
                    _t(32, 208, "A", 22, "#111", True) + _t(352, 208, "A", 22, "#111", True) +
                    _t(300, 208, "B", 22, "#7d746a", True) + _t(615, 208, "B", 22, "#7d746a", True) +
                    _ok(250, 80, 390, 80, "#7d746a", 4) + _t(320, 60, "B grubu gezer", 18, "#7d746a", True) +
                    _t(320, 120, "A grubu sunar", 18, "#111", True), alt="Fuar"),
        "degerlendir": svg(_matris(30, 30, 380, 280, _KART34, 4, vurgu=3, yazi=18) +
                           _ok(420, 240, 470, 240, "#b45309", 5) +
                           _t(545, 232, "v3 fikri:", 20, "#b45309", True) + _t(545, 262, "kalem yuvası", 18, "#b45309", True),
                           alt="Kartları değerlendirmek"),
    }


def _ses34():
    return {"tasarim-34": {
        "course": "tasarim", "no": 34,
        "title": "Tasarım Fuarı ve Portfolyo Sunumu",
        "aim": "Büyük projeyi tasarım fuarında ziyaretçilere sunmak: ürünün parçalarını patlatılmış görünümle göstermek, "
               "projenin yolculuğunu dört sayfalık bir portfolyoda toplamak, ziyaretçi geri bildirimlerini okuyup bir sonraki "
               "sürüm için fikir çıkarmak ve yıl boyunca öğrendiklerini değerlendirmek.",
        "tool": "Tinkercad",
        "tool_url": "https://www.tinkercad.com",
        "uyarlama": "Yıllık plandaki Book Creator yerine portfolyo, ikiye katlanmış bir A4'ten dört sayfalık kitapçık olarak elle "
                    "hazırlanır; Tinkercad'de patlatılmış görünüm hazırlanır ve fuarda ekranda gösterilir.",
        "backup": "Tinkercad açılmazsa patlatılmış görünüm portfolyonun üçüncü sayfasına elle çizilir; fuar poster, portfolyo ve "
                  "geçen haftanın ekran görüntüleriyle yapılır.",
        "notebook": {
            "kazanim": "Projesini tasarım fuarında sunar. Patlatılmış görünümle ürünün parçalarını gösterir, süreci portfolyoda "
                       "belgeler, ziyaretçi geri bildirimlerinden bir sonraki sürüm için fikir çıkarır.",
            "etkinlik": "Tasarım fuarı, patlatılmış görünüm, portfolyo, geri bildirim ve yansıtma konuşuldu. Tinkercad'de patlatılmış "
                        "görünüm hazırlandı; A4'ten dört sayfalık portfolyo yapıldı. Sınıf iki grup hâlinde fuar düzenledi, "
                        "ziyaretçi kartları okunup yıl değerlendirildi.",
        },
        "yol": ("4. yılda projelerini ailelerin geldiği büyük bir sergide sunacak. Bugün ilk tasarım fuarını yapıyor ve "
                "projesinin yolculuğunu portfolyoda topluyor."),
        "slides": [
            {"kind": "acilis", "title": "Bugün tasarım fuarı!",
             "lead": "Dokuz hafta önce bir sorun seçtik: şişeler klavyeye dökülüyordu. Kullanıcıları dinledik, fikir ürettik, "
                     "prototip yaptık, test edip geliştirdik. Bugün emeğimizi ziyaretçilere gösteriyoruz.",
             "question": "Fuarda bir ziyaretçiye projenle ilgili ilk neyi göstermek istersin?",
             "link": "Geçen hafta poster, üç ekran görüntüsü ve bir dakikalık konuşma hazırladık. Bugün hepsini standımızda kullanacağız.",
             "svg": SVG["stant"]},
            {"kind": "kavram", "no": 1, "name": "Tasarım Fuarı",
             "definition": "Tasarım fuarında her tasarımcının bir standı olur: poster, model ve kısa bir konuşma. Ziyaretçiler "
                           "stantları gezer, dinler, soru sorar ve geri bildirim bırakır.",
             "examples": ["Sınıfın yarısı sunar, yarısı gezer; sonra yer değiştirir.",
                          "Ziyaretçiye önce sorunu söyle, sonra modeli göster."],
             "ask": "Bir ziyaretçiyi standına çekmek için ne yaparsın?", "svg": SVG["fuar"]},
            {"kind": "kavram", "no": 2, "name": "Patlatılmış Görünüm",
             "definition": "Bir ürünün parçalarını birbirinden biraz ayırıp aynı sırayla göstermeye patlatılmış görünüm denir. "
                           "Ürünün hangi parçalardan oluştuğunu ve nasıl birleştiğini tek resimde gösterir.",
             "examples": ["Mobilya kurulum kâğıtlarında parçalar böyle ayrık çizilir.",
                          "Şişe yuvası: 1 bardak, 2 plaka, 3 kelepçe kolları, 4 numara."],
             "ask": "Patlatılmış görünüm ziyaretçiye neyi anlatır?", "svg": SVG["patlat"]},
            {"kind": "kavram", "no": 3, "name": "Portfolyo",
             "definition": "Portfolyo, bir tasarımcının işlerini ve sürecini gösteren dosyadır. Yalnız son ürünü değil, "
                           "yolculuğu da gösterir: sorun, kullanıcı, fikir, prototip, test.",
             "examples": ["Bir A4'ü ikiye katlayınca dört sayfalık kitapçık olur.",
                          "Üçüncü sayfa: v1 ve v2 yan yana, test sonuçlarıyla."],
             "ask": "Portfolyoya neden yalnız son ürünü koymuyoruz?", "svg": SVG["kitapcik4"]},
            {"kind": "kavram", "no": 4, "name": "Geri Bildirim ve Yansıtma",
             "definition": "Fuarda ziyaretçiler kartımıza not bırakır: beğendim, değiştirilmeli, soru, fikir. Sonunda kendi "
                           "yolculuğumuza bakıp ne öğrendiğimizi yazarız; buna yansıtma denir.",
             "examples": ["17. haftadaki geri bildirim matrisi bugün ziyaretçi kartı oluyor.",
                          "Bir ziyaretçi fikri “v3 fikri” olur: tasarım burada bitmez."],
             "ask": "Bir ziyaretçi “renkli olsun” derse ne yaparsın?", "svg": SVG["kart"]},
            {"kind": "video", "title": "Mert'in Tasarım Fuarı",
             "note": "İzlerken bakın: Mert standında neler var, ziyaretçiye ne gösteriyor, karttan hangi fikri alıyor?",
             "ask": "Ziyaretçi patlatılmış görünüme bakınca neyi anladı?"},
            {"kind": "gorev", "no": 1, "title": "Patlatılmış Görünüm ve Portfolyo",
             "steps": ["“Buyuk Proje - Parcalar” adlı yeni tasarıma v2'yi yapıştır.",
                       "Ungroup yap; bardağı ve deliklerini yeniden grupla.",
                       "Plakayı, kolları ve numarayı arkaya doğru aralıklı taşı; Text ile 1-4 yaz.",
                       "Win + Shift + S ile “parcalar” görüntüsünü al.",
                       "A4'ü ikiye katla, dört sayfalık portfolyonu doldur."],
             "svg": SVG["yolculuk"],
             "note": "Portfolyoda uzun yazı yok: her sayfada bir resim ve iki üç kısa satır."},
            {"kind": "gorev", "no": 2, "title": "Tasarım Fuarı",
             "steps": ["Standını kur: poster, portfolyo, ekranda sunum tasarımın.",
                       "Bir A4'ü dört bölmeye ayır: ziyaretçi kartın.",
                       "A grubu sunar, B grubu gezer; işaret gelince yer değiştirin.",
                       "Her ziyaretçiye bir dakikada anlat; kartına not bırakmasını iste.",
                       "Kartını oku, bir fikri “v3 fikri” olarak yaz."],
             "svg": SVG["ab"],
             "note": "Ziyaretçiyken nazik ve somut yaz: neyi beğendin, neyi değiştirirdin?"},
            {"kind": "kontrol",
             "items": ["Tinkercad'de patlatılmış görünüm hazırladım ve görüntüsünü aldım.",
                       "Portfolyomun dört sayfası dolu: kapak, süreç, prototip ve test, öğrendiklerim.",
                       "Fuarda projemi en az iki ziyaretçiye anlattım.",
                       "Ziyaretçi kartımı okudum ve bir v3 fikri yazdım."],
             "extra": "Erken bitirdiysen: patlatılmış görünümü portfolyonun üçüncü sayfasına ölçüleriyle çiz."},
            {"kind": "gunluk",
             "question": "Bu projede en çok neyi öğrendin? Gelecek yıl hangi sorunu çözmek istersin?",
             "closing": "Son söz: Tasarımcı dinler, dener, geliştirir."},
        ],
        "kahoot": {"title": "Oturum 34 - Tasarım Fuarı ve Portfolyo", "count": 20, "url": "https://create.kahoot.it/creator/a21c7af0-d1ba-4f6a-91f9-4998ff47195d"},
        "video": "assets/tasarim-34-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr34(svg, box, grid, HANDLE, _ust):
    s = _s34(svg, box, grid, HANDLE, _ust)
    return {"tasarim-34": {
        "title": "Patlatılmış Görünüm, Portfolyo ve Fuar",
        "intro": "Bugün büyük projenin son günü: Tinkercad'de ürününün parçalarını ayrık gösterecek, dört sayfalık portfolyonu "
                 "hazırlayacak ve tasarım fuarında projeni ziyaretçilere anlatacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Tinkercad'i aç",
             "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
                  "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
             "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Parçalar tasarımı",
             "d": "Yeni bir tasarım aç, adını “Buyuk Proje - Parcalar” yap. “Buyuk Proje - Prototip”ten v2'yi seçip Ctrl + C, "
                  "burada Ctrl + V.",
             "stuck": "Yapıştırma olmazsa iki tasarımı da kapatıp yeniden aç, sonra tekrar dene.",
             "svg": s["yeni"]},
            {"t": "Ungroup ve bardak",
             "d": "v2'yi seçip Ungroup'a bas. Bardak silindirini, iç Hole'u, süzgeç deliğini ve oyuk kutusunu Shift ile birlikte "
                  "seç, Group'a bas: bardak yine oyuklu ve delikli, ama tek parça.",
             "stuck": "Hole'lar görünmüyorsa bardağı bir an yana çek; içlerindeki şeffaf şekilleri o zaman seçersin.",
             "svg": s["grup"]},
            {"t": "Parçaları ayır",
             "d": "Yandan (RIGHT) bak. Plakayı arkaya doğru yaklaşık 40 mm sürükle. İki kolu ve numarayı birlikte seçip yaklaşık "
                  "80 mm arkaya sürükle. Sonra yalnız numarayı siyah koniyle 30 yukarı kaldır.",
             "stuck": "Parçalar aynı hizada kalsın: yalnız arkaya kaydır, yukarı ya da yana kaçırma.",
             "svg": s["ayir"]},
            {"t": "Numarala ve görüntü al",
             "d": "Text ile 1, 2, 3, 4 yaz (yükseklik 2): 1 bardak, 2 plaka, 3 kollar, 4 numara. Her rakamı kendi parçasının "
                  "önüne koy. Win + Shift + S ile görüntüyü al, “parcalar” adıyla kaydet.",
             "stuck": "Win + Shift + S çalışmazsa PrtSc tuşuna bas, Paint'i aç, Ctrl + V ile yapıştırıp kaydet.",
             "svg": s["goruntu"]},
            {"t": "Portfolyo kitapçığı",
             "d": "Bir A4'ü yatay tut ve ortadan ikiye katla. Dört sayfan oldu: 1 kapak, 2 süreç, 3 prototip ve test, "
                  "4 öğrendiklerim. Sayfaların köşesine numara yaz.",
             "stuck": "Katlama çizgisini parmağınla bastırarak düzelt; sayfalar düz dursun.",
             "svg": s["kitapcik"]},
            {"t": "Kapak",
             "d": "Birinci sayfaya projenin adını büyük harflerle yaz, ortasına şişe yuvasını çiz, altına “Portfolyo” yaz.",
             "stuck": "Çizimi posterdeki resminden ya da ekran görüntüsünden kopyalayabilirsin.",
             "svg": s["kapak"]},
            {"t": "Süreç sayfası",
             "d": "İkinci sayfaya üç kutu çiz: sorun, kullanıcı, fikir. Her kutuya kısa bir not yaz: şişeler klavyeye dökülüyordu, "
                  "Can, Elif ve Zeynep, kenar askısı.",
             "stuck": "Notları geçen haftaki sunum planından al.",
             "svg": s["surec"]},
            {"t": "Prototip ve test sayfası",
             "d": "Üçüncü sayfaya v1 ve v2'yi yan yana küçük çiz. Altına iki satır test sonucu yaz: v1'de ✗ olan, v2'de ✓ olan "
                  "testler.",
             "stuck": "Test tablonu 32. haftadaki sürüm notundan al.",
             "svg": s["prototip"]},
            {"t": "Öğrendiklerim sayfası",
             "d": "Dördüncü sayfaya bu projede öğrendiğin üç şeyi kısa cümlelerle yaz. Altta bir kutu bırak: “v3 fikri” buraya "
                  "fuardan sonra yazılacak.",
             "stuck": "Kendine sor: Kullanıcıyı dinlemek bana ne kazandırdı? Test olmasaydı ne olurdu?",
             "svg": s["ogrendim"]},
            {"t": "Standını kur",
             "d": "Masana posterini ve portfolyonu koy, ekranda “Buyuk Proje - Sunum” ya da “Parcalar” tasarımını aç. Bir A4'ü dört "
                  "bölmeye ayır ve başlıkları yaz: + Beğendim, Δ Değiştirilmeli, ? Sorular, ! Fikirler. Bu, ziyaretçi kartın.",
             "stuck": "Kart başlıklarını 17. haftadaki geri bildirim matrisinden hatırla.",
             "svg": s["stant"]},
            {"t": "Tasarım fuarı",
             "d": "Önce A grubu sunar, B grubu gezer; öğretmen işaret verince yer değiştirin. Sunarken her ziyaretçiye bir dakikada "
                  "anlat ve kartına not bırakmasını iste. Gezerken her standın kartına nazik ve somut bir not yaz.",
             "stuck": "Ne diyeceğini unutursan posterine bak: başlık, resim, tablo sırayla anlat.",
             "svg": s["fuar"]},
            {"t": "Kartları değerlendir",
             "d": "Ziyaretçi kartını oku. Bir fikri seç ve portfolyonun dördüncü sayfasındaki “v3 fikri” kutusuna yaz. Tasarım "
                  "günlüğüne bu projede en çok neyi öğrendiğini yaz.",
             "stuck": "Bir fikri seçerken sor: Bu, kullanıcının işine yarar mı?",
             "svg": s["degerlendir"]},
        ],
        "video": "assets/tasarim-34-tinkercad.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 1-9 ORTAK (Paint)
def _paint(x, y, w, h, vurgu=None, baslik="Adsız - Paint", k=1.0, lw=3):
    """Paint penceresi: başlık, araç şeridi, beyaz tuval. vurgu: kalem, metin, sekil, kova, sec, renk."""
    bh, th = 22 * k, 36 * k
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{4 * k:.1f}" fill="#f5f5f4" stroke="#111" stroke-width="{lw}"/>'
         f'<rect x="{x}" y="{y}" width="{w}" height="{bh:.1f}" rx="{4 * k:.1f}" fill="#e7e5e4" stroke="#111" stroke-width="{lw}"/>'
         + _t(round(x + 10 * k, 1), round(y + 16 * k, 1), baslik, round(12 * k, 1), "#111", False, "start"))
    ty = y + bh
    ara = {"sec": 0, "kalem": 1, "kova": 2, "metin": 3, "sekil": 4, "renk": 5}
    for ad, i in ara.items():
        ix = x + (12 + i * 40) * k
        if vurgu == ad:
            s += f'<rect x="{ix - 4 * k:.1f}" y="{ty + 4 * k:.1f}" width="{(36 if ad != "renk" else 64) * k:.1f}" height="{28 * k:.1f}" rx="{4 * k:.1f}" fill="#fed7aa" stroke="#c2410c" stroke-width="{max(1.5, lw - 1)}"/>'
        cx, cy = ix + 14 * k, ty + 18 * k
        if ad == "sec":
            s += f'<rect x="{cx - 9 * k:.1f}" y="{cy - 8 * k:.1f}" width="{18 * k:.1f}" height="{16 * k:.1f}" fill="none" stroke="#111" stroke-width="{1.5 * k:.1f}" stroke-dasharray="{3 * k:.1f} {2 * k:.1f}"/>'
        elif ad == "kalem":
            s += (f'<line x1="{cx - 8 * k:.1f}" y1="{cy + 8 * k:.1f}" x2="{cx + 7 * k:.1f}" y2="{cy - 7 * k:.1f}" stroke="#111" stroke-width="{3 * k:.1f}"/>'
                  f'<circle cx="{cx - 8 * k:.1f}" cy="{cy + 8 * k:.1f}" r="{1.8 * k:.1f}" fill="#111"/>')
        elif ad == "kova":
            s += (f'<path d="M {cx - 8 * k:.1f} {cy - 4 * k:.1f} L {cx + 6 * k:.1f} {cy - 4 * k:.1f} L {cx + 3 * k:.1f} {cy + 8 * k:.1f} L {cx - 5 * k:.1f} {cy + 8 * k:.1f} Z" fill="#fff" stroke="#111" stroke-width="{1.6 * k:.1f}"/>'
                  f'<circle cx="{cx + 9 * k:.1f}" cy="{cy + 5 * k:.1f}" r="{2.4 * k:.1f}" fill="#2563eb"/>')
        elif ad == "metin":
            s += _t(round(cx, 1), round(cy + 7 * k, 1), "A", round(19 * k, 1), "#111", True)
        elif ad == "sekil":
            s += (f'<rect x="{cx - 10 * k:.1f}" y="{cy - 6 * k:.1f}" width="{10 * k:.1f}" height="{10 * k:.1f}" fill="none" stroke="#111" stroke-width="{1.6 * k:.1f}"/>'
                  f'<circle cx="{cx + 6 * k:.1f}" cy="{cy:.1f}" r="{5.5 * k:.1f}" fill="none" stroke="#111" stroke-width="{1.6 * k:.1f}"/>')
        else:
            for j, c in enumerate(("#111", "#dc2626", "#2563eb", "#16a34a", "#facc15")):
                s += f'<circle cx="{ix + (4 + j * 12) * k:.1f}" cy="{cy:.1f}" r="{4.5 * k:.1f}" fill="{c}" stroke="#111" stroke-width="{0.8 * k:.1f}"/>'
    s += f'<rect x="{x + 8 * k:.1f}" y="{ty + th + 4 * k:.1f}" width="{w - 16 * k:.1f}" height="{h - bh - th - 12 * k:.1f}" fill="#fff" stroke="#d6d3d1" stroke-width="{max(1, lw - 2)}"/>'
    return s


def _paint_ac(svg):
    return svg('<rect x="130" y="60" width="380" height="48" rx="24" fill="#fff" stroke="#111" stroke-width="4"/>'
               '<circle cx="165" cy="82" r="10" fill="none" stroke="#111" stroke-width="3"/>'
               '<line x1="172" y1="89" x2="180" y2="97" stroke="#111" stroke-width="3"/>' + _t(195, 92, "paint", 22, "#111", False, "start") +
               '<rect x="130" y="130" width="380" height="64" rx="8" fill="#fed7aa" stroke="#c2410c" stroke-width="3"/>'
               '<path d="M 160 175 q -12 -22 8 -32 q 22 -8 30 8 q 5 12 -8 12 q -8 0 -6 8 q 2 8 -10 8 q -10 0 -14 -4 Z" fill="#fff" stroke="#111" stroke-width="2.5"/>'
               '<circle cx="168" cy="152" r="3.5" fill="#dc2626"/><circle cx="181" cy="149" r="3.5" fill="#2563eb"/><circle cx="189" cy="159" r="3.5" fill="#16a34a"/>' +
               _t(220, 170, "Paint", 24, "#111", True, "start") + _t(500, 170, "Enter", 18, "#c2410c", True, "end") +
               _t(320, 250, "Başlat düğmesi → “paint” yaz → Enter", 20, "#7d746a") +
               _t(320, 290, "Paint açılmazsa parmak kaldır.", 18, "#7d746a"), alt="Paint'i açmak")


def _kaydet(svg, ad):
    return svg('<rect x="40" y="70" width="140" height="56" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' + _t(110, 106, "Dosya", 22, "#111", True) +
               _ok(190, 98, 240, 98, "#16a34a", 5) +
               '<rect x="250" y="70" width="170" height="56" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>' + _t(335, 106, "Farklı kaydet", 20, "#111", True) +
               _ok(430, 98, 480, 98, "#16a34a", 5) +
               '<rect x="490" y="70" width="120" height="56" rx="8" fill="#fed7aa" stroke="#c2410c" stroke-width="4"/>' + _t(550, 106, "PNG", 22, "#111", True) +
               '<rect x="120" y="180" width="400" height="50" rx="6" fill="#fff" stroke="#111" stroke-width="3"/>' +
               _t(140, 213, "Dosya adı:", 18, "#7d746a", False, "start") + _t(250, 213, ad, 20, "#111", True, "start") +
               _t(320, 280, "Resimler klasörüne kaydet → Kaydet", 20, "#16a34a", True), alt="Resmi kaydetmek")


# ---------------------------------------------------------------- TASARIM 1
def _kapak_tirtik(cx, cy, r, k=1.0, lw=3, renk="#fca5a5"):
    import math
    pts = []
    for i in range(48):
        a = i * math.pi / 24
        rr = r if i % 2 == 0 else r * 0.9
        pts.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{renk}" stroke="#111" stroke-width="{lw}"/>'


def _altigen_kalem(x, y, L, h, lw=3):
    """Yandan altıgen kalem: gövde, uç."""
    return (f'<rect x="{x}" y="{y}" width="{L}" height="{h}" fill="#facc15" stroke="#111" stroke-width="{lw}"/>'
            f'<line x1="{x}" y1="{y + h / 3:.1f}" x2="{x + L}" y2="{y + h / 3:.1f}" stroke="#b45309" stroke-width="{max(1, lw - 1)}"/>'
            f'<line x1="{x}" y1="{y + 2 * h / 3:.1f}" x2="{x + L}" y2="{y + 2 * h / 3:.1f}" stroke="#b45309" stroke-width="{max(1, lw - 1)}"/>'
            f'<path d="M {x + L} {y} L {x + L + h * 1.6:.1f} {y + h / 2:.1f} L {x + L} {y + h} Z" fill="#fde68a" stroke="#111" stroke-width="{lw}"/>'
            f'<path d="M {x + L + h * 1.1:.1f} {y + h * 0.34:.1f} L {x + L + h * 1.6:.1f} {y + h / 2:.1f} L {x + L + h * 1.1:.1f} {y + h * 0.66:.1f} Z" fill="#111"/>')


def _altigen_ust(cx, cy, r, lw=3, renk="#facc15"):
    import math
    pts = " ".join(f"{cx + r * math.cos(math.pi / 6 + i * math.pi / 3):.1f},{cy + r * math.sin(math.pi / 6 + i * math.pi / 3):.1f}" for i in range(6))
    return f'<polygon points="{pts}" fill="{renk}" stroke="#111" stroke-width="{lw}"/>'


def _tuslar(x, y, s, lw=3):
    """Klavyede F ve J tuşları, üstlerinde çıkıntı."""
    out = ""
    for i, harf in enumerate("DFGHJK"):
        tx_ = x + i * (s + 6)
        out += (f'<rect x="{tx_}" y="{y}" width="{s}" height="{s}" rx="{s * 0.12:.1f}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
                + _t(round(tx_ + s / 2, 1), round(y + s * 0.62, 1), harf, round(s * 0.42, 1), "#111", True))
        if harf in "FJ":
            out += f'<line x1="{tx_ + s * 0.35:.1f}" y1="{y + s * 0.82:.1f}" x2="{tx_ + s * 0.65:.1f}" y2="{y + s * 0.82:.1f}" stroke="#dc2626" stroke-width="{max(3, s * 0.08):.1f}" stroke-linecap="round"/>'
    return out


def _yaprak(cx, cy, r, lw=3):
    return (f'<path d="M {cx - r} {cy} Q {cx} {cy - r * 0.9:.1f} {cx + r} {cy} Q {cx} {cy + r * 0.9:.1f} {cx - r} {cy} Z" fill="#86efac" stroke="#15803d" stroke-width="{lw}"/>'
            f'<line x1="{cx - r}" y1="{cy}" x2="{cx + r * 0.9:.1f}" y2="{cy}" stroke="#15803d" stroke-width="{max(1, lw - 1)}"/>')


def _semsiye(cx, ty, r, lw=3):
    return (f'<path d="M {cx - r} {ty + r * 0.6:.1f} Q {cx} {ty - r * 0.5:.1f} {cx + r} {ty + r * 0.6:.1f} Z" fill="#93c5fd" stroke="#111" stroke-width="{lw}"/>'
            f'<line x1="{cx}" y1="{ty + r * 0.1:.1f}" x2="{cx}" y2="{ty + r * 1.5:.1f}" stroke="#111" stroke-width="{lw}"/>'
            f'<path d="M {cx} {ty + r * 1.5:.1f} q 0 {r * 0.25:.1f} {-r * 0.22:.1f} {r * 0.25:.1f} q {-r * 0.18:.1f} 0 {-r * 0.18:.1f} {-r * 0.15:.1f}" fill="none" stroke="#111" stroke-width="{lw}"/>')


def _makas(cx, cy, k=1.0, lw=3):
    return (f'<circle cx="{cx - 18 * k:.1f}" cy="{cy + 22 * k:.1f}" r="{11 * k:.1f}" fill="#fff" stroke="#dc2626" stroke-width="{lw}"/>'
            f'<circle cx="{cx + 18 * k:.1f}" cy="{cy + 22 * k:.1f}" r="{11 * k:.1f}" fill="#fff" stroke="#dc2626" stroke-width="{lw}"/>'
            f'<line x1="{cx - 10 * k:.1f}" y1="{cy + 14 * k:.1f}" x2="{cx + 12 * k:.1f}" y2="{cy - 40 * k:.1f}" stroke="#78716c" stroke-width="{lw + 1}"/>'
            f'<line x1="{cx + 10 * k:.1f}" y1="{cy + 14 * k:.1f}" x2="{cx - 12 * k:.1f}" y2="{cy - 40 * k:.1f}" stroke="#78716c" stroke-width="{lw + 1}"/>'
            f'<circle cx="{cx}" cy="{cy - 6 * k:.1f}" r="{2.5 * k:.1f}" fill="#111"/>')


SVG["w1_sise"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Açılmayan şişe ve tırtıklı kapak">'
    + '<rect x="60" y="80" width="70" height="130" rx="10" fill="#dbeafe" stroke="#111" stroke-width="3"/>'
    + '<rect x="72" y="58" width="46" height="24" fill="#94a3b8" stroke="#111" stroke-width="3"/>'
    + _t(95, 40, "kaygan kapak", 14, "#dc2626", True)
    + _ok(160, 130, 230, 130, "#16a34a", 4)
    + _kapak_tirtik(320, 115, 60) + _t(320, 120, "tırtık", 15, "#111", True)
    + _t(320, 205, "parmak kaymıyor", 14, "#16a34a", True)
    + '</svg>')

SVG["w1_tasarim"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarım: sorun, düşünce, çözüm">'
    + "".join(f'<rect x="{x}" y="70" width="120" height="70" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>' for x in (20, 175, 330))
    + _t(80, 100, "sorun", 16, "#111", True) + _t(80, 122, "kalem yuvarlanıyor", 11, "#b45309")
    + _t(235, 100, "düşünce", 16, "#111", True) + _t(235, 122, "köşe olsa durur", 11, "#b45309")
    + _t(390, 100, "çözüm", 16, "#111", True) + _t(390, 122, "altıgen kalem", 11, "#b45309")
    + _ok(145, 105, 172, 105, "#b45309", 3) + _ok(300, 105, 327, 105, "#b45309", 3)
    + _altigen_ust(390, 185, 22) + _t(235, 200, "tasarım = bilerek yapılan plan", 13, "#7d746a", True)
    + '</svg>')

SVG["w1_dogal"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Doğal yaprak ve ondan esinlenen şemsiye">'
    + _yaprak(110, 110, 70) + _t(110, 200, "doğal: yaprak", 15, "#15803d", True)
    + _ok(200, 110, 260, 110, "#7d746a", 4)
    + _semsiye(350, 55, 75) + _t(350, 215, "tasarlanmış: şemsiye", 15, "#2563eb", True)
    + '</svg>')

SVG["w1_iz"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarım izleri: makas sapı ve F, J tuşları">'
    + _makas(110, 100, 1.5)
    + _ok(30, 170, 70, 140, "#dc2626", 3) + _t(30, 190, "parmak delikleri", 13, "#dc2626", True, "start")
    + _tuslar(215, 85, 36)
    + _ok(300, 170, 268, 128, "#dc2626", 3) + _t(320, 185, "F ve J'de çıkıntı", 13, "#dc2626", True)
    + _t(320, 205, "bakmadan bulursun", 12, "#7d746a")
    + '</svg>')

SVG["w1_neden"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarımcı gibi bakmak: Bu neden böyle yapılmış?">'
    + _insan(90, 215) + _balon(150, 20, 290, 70, 125, 118) + _t(295, 62, "Bu neden böyle yapılmış?", 17, "#111", True)
    + _altigen_kalem(200, 150, 130, 24) + _t(285, 205, "her şeklin bir nedeni var", 13, "#7d746a", True)
    + '</svg>')

SVG["w1_tablo"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Etrafımdaki tasarımlar tablosu">'
    + '<rect x="10" y="15" width="450" height="200" rx="8" fill="#fff" stroke="#111" stroke-width="3"/>'
    + '<line x1="10" y1="52" x2="460" y2="52" stroke="#111" stroke-width="3"/>'
    + '<line x1="140" y1="15" x2="140" y2="215" stroke="#111" stroke-width="2"/><line x1="310" y1="15" x2="310" y2="215" stroke="#111" stroke-width="2"/>'
    + _t(75, 40, "nesne", 15, "#111", True) + _t(225, 40, "çözdüğü sorun", 15, "#111", True) + _t(385, 40, "tasarım izi", 15, "#111", True)
    + "".join(_t(75, 82 + i * 38, a, 13, "#111") + _t(225, 82 + i * 38, b, 12, "#111") + _t(385, 82 + i * 38, c, 12, "#b45309")
              for i, (a, b, c) in enumerate((("kalem", "yuvarlanıyor", "altıgen gövde"), ("fare", "el yoruluyor", "ele göre kavis"),
                                            ("sandalye", "sırt ağrıyor", "sırt dayanağı"), ("makas", "parmak acıyor", "yumuşak sap"))))
    + '</svg>')

SVG["w1_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint penceresinde kalem ve tasarım izi">'
    + _paint(15, 10, 440, 210, "metin", "tasarim-izi - Paint")
    + _altigen_kalem(70, 130, 170, 30)
    + _ok(300, 100, 190, 133, "#dc2626", 3) + _t(305, 92, "altıgen gövde:", 14, "#dc2626", True, "start")
    + _t(305, 112, "yuvarlanmaz", 14, "#dc2626", True, "start")
    + '</svg>')


def _s01(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    return {
        "ac": _paint_ac(svg),
        "tablo": svg('<rect x="20" y="20" width="600" height="300" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
                     '<line x1="20" y1="70" x2="620" y2="70" stroke="#111" stroke-width="4"/>'
                     '<line x1="190" y1="20" x2="190" y2="320" stroke="#111" stroke-width="3"/><line x1="420" y1="20" x2="420" y2="320" stroke="#111" stroke-width="3"/>' +
                     _t(105, 55, "nesne", 20, "#111", True) + _t(305, 55, "çözdüğü sorun", 20, "#111", True) + _t(520, 55, "tasarım izi", 20, "#111", True) +
                     _t(105, 115, "kalem", 19) + _t(305, 115, "yuvarlanıyor", 18) + _t(520, 115, "altıgen gövde", 18, "#b45309") +
                     _t(105, 170, "...", 22, "#7d746a") + _t(305, 170, "...", 22, "#7d746a") + _t(520, 170, "...", 22, "#7d746a"),
                     alt="Etrafımdaki tasarımlar tablosu"),
        "kalem": svg(P("kalem") + '<path d="M 120 250 C 180 160, 260 300, 330 200 S 470 160, 520 240" fill="none" stroke="#111" stroke-width="4"/>' +
                     _t(480, 120, "Kalem: serbest çizgi", 18, "#c2410c", True), alt="Kalem aracı"),
        "sekil": svg(P("sekil") + '<rect x="110" y="150" width="200" height="110" fill="none" stroke="#111" stroke-width="4"/>' +
                     '<circle cx="440" cy="205" r="55" fill="none" stroke="#111" stroke-width="4"/>' +
                     _t(320, 300, "Shift basılıyken: düzgün kare ve daire", 17, "#c2410c", True), alt="Şekiller"),
        "ciz": svg(P("sekil") + _altigen_kalem(90, 190, 260, 40, 4) + _t(320, 300, "bir nesne seç ve çiz", 18, "#7d746a"), alt="Nesneyi çizmek"),
        "ok": svg(P("sekil") + _altigen_kalem(90, 190, 260, 40, 4) + _ok(480, 130, 270, 192, "#dc2626", 5) +
                  _t(480, 120, "Şekiller: ok, kırmızı", 18, "#dc2626", True), alt="Okla göstermek"),
        "metin": svg(P("metin") + _altigen_kalem(90, 190, 260, 40, 4) + _ok(470, 150, 270, 195, "#dc2626", 5) +
                     '<rect x="420" y="95" width="180" height="50" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 4"/>' +
                     _t(510, 118, "altıgen gövde:", 17, "#dc2626", True) + _t(510, 138, "yuvarlanmaz", 17, "#dc2626", True),
                     alt="Metin aracı"),
        "baslik": svg(P("metin") + _t(320, 105, "Etrafımdaki Tasarım: Kalem", 24, "#111", True) +
                      _altigen_kalem(90, 190, 260, 40, 4) + _ok(470, 150, 270, 195, "#dc2626", 5) +
                      _t(440, 290, "sorun: yuvarlanıyordu", 16, "#7d746a", True), alt="Başlık yazmak"),
        "kaydet": _kaydet(svg, "hafta1-tasarim-izi"),
        "goster": svg(_insan(150, 310) + _insan(470, 310, 1.0, "#7d746a") + _balon(170, 30, 300, 80, 168, 165) +
                      _t(320, 65, "Bu kalem neden altıgen?", 20, "#111", True) + _t(320, 92, "Çünkü masadan yuvarlanmasın.", 16, "#16a34a"),
                      alt="Sıra arkadaşına göstermek"),
    }


def _ses01():
    return {"tasarim-1": {
        "course": "tasarim", "no": 1,
        "title": "Tasarım Nedir? Günlük Yaşamda Tasarım İzleri",
        "aim": "Tasarımın bir sorunu çözmek için bilerek yapılan plan olduğunu fark etmek; çevresindeki nesnelerde tasarım "
               "izlerini bulmak, doğal ve tasarlanmış nesneleri ayırt etmek, bir nesneye “Bu neden böyle yapılmış?” diye bakmak.",
        "tool": "Paint",
        "uyarlama": "Yıllık plandaki Canva yerine Windows'taki Paint kullanılır; hesap ve internet gerekmez. Etkinlikler tahtada "
                    "ve bilgisayarda yapılır, başka malzeme gerekmez.",
        "backup": "Bilgisayarlar açılmazsa nesne çizimi tahtada birlikte yapılır; her öğrenci bir nesnenin tasarım izini sözlü anlatır.",
        "notebook": {
            "kazanim": "Tasarımın bir sorunu çözmek için yapılan plan olduğunu açıklar. Çevresindeki nesnelerde tasarım izlerini bulur.",
            "etkinlik": "Açılmayan şişe ve kırık kalem örnekleriyle tasarım konuşuldu. “Etrafımdaki Tasarımlar” etkinliğinde sınıftaki "
                        "nesnelerin hangi sorunu çözdüğü tahtada tabloya yazıldı; Paint'te bir nesne çizilip tasarım izi gösterildi.",
        },
        "yol": ("4. yılda kendi projesini tasarlayacak. Bugün tasarımın bir sorunla başladığını ve her şeyin bir nedeni olduğunu görüyor."),
        "slides": [
            {"kind": "acilis", "title": "Hiç açılmayan bir şişeyle uğraştın mı?",
             "lead": "Elimiz kayıyor, kapak dönmüyor. Bir de ucu sürekli kırılan bir kalem düşünün. İkisinde de can sıkan bir sorun var.",
             "question": "Bu kapağı ya da kalemi kim, nasıl daha iyi yapabilirdi?",
             "link": "Bu yıl tasarımcı gibi düşünmeyi öğreneceğiz: sorunu fark edip ona çözüm üreteceğiz.",
             "svg": SVG["w1_sise"]},
            {"kind": "kavram", "no": 1, "name": "Tasarım",
             "definition": "Tasarım, bir sorunu çözmek ya da bir işi kolaylaştırmak için düşünülerek yapılan plandır. Sonunda bir eşya, "
                           "bir yer ya da bir hizmet ortaya çıkar.",
             "examples": ["Kapağın kenarındaki tırtıklar elin kaymasını önler.",
                          "Altıgen kalem masada yuvarlanmaz, düşüp ucu kırılmaz."],
             "ask": "Sınıfımızda bir sorunu çözen hangi eşyayı görüyorsun?", "svg": SVG["w1_tasarim"]},
            {"kind": "kavram", "no": 2, "name": "Doğal mı, Tasarlanmış mı?",
             "definition": "Doğada kendiliğinden oluşan şeyler doğaldır. İnsanların bir amaçla düşünüp yaptığı şeyler tasarlanmıştır. "
                           "Tasarımcılar çoğu zaman doğadan fikir alır.",
             "examples": ["Yaprak doğaldır; yağmuru akıtan şekli şemsiyeye fikir vermiş olabilir.",
                          "Taş doğaldır; taştan yapılmış merdiven tasarlanmıştır."],
             "ask": "Penceren dışında gördüğün bir doğal şey ve bir tasarım söyler misin?", "svg": SVG["w1_dogal"]},
            {"kind": "kavram", "no": 3, "name": "Tasarım İzi",
             "definition": "Tasarım izi, tasarımcının bir eşyada verdiği kararın görünen yüzüdür: tutma yeri, şekil, renk, malzeme ya "
                           "da küçük bir çıkıntı.",
             "examples": ["Makasın sap delikleri parmaklara göre yapılmıştır.",
                          "Klavyede F ve J tuşlarındaki küçük çıkıntı, bakmadan parmağını yerleştirmeni sağlar."],
             "ask": "Kendi klavyende F ve J tuşlarını bulabilir misin?", "svg": SVG["w1_iz"]},
            {"kind": "kavram", "no": 4, "name": "Tasarımcı Gibi Bakmak",
             "definition": "Tasarımcı bir eşyaya bakınca “Bu neden böyle yapılmış?” diye sorar. Her şeklin, rengin ve parçanın bir "
                           "nedeni olduğunu düşünür.",
             "examples": ["Sandalyenin sırtı neden hafif eğik? Sırtımız rahat etsin diye.",
                          "Uyarı levhaları neden sarı ya da kırmızı? Uzaktan görünsün diye."],
             "ask": "Elindeki kalemin şekli neden böyle olabilir?", "svg": SVG["w1_neden"]},
            {"kind": "video", "title": "Mert ve Açılmayan Şişe",
             "note": "İzlerken bakın: Mert hangi sorunu yaşıyor, etrafında hangi tasarım izlerini buluyor?",
             "ask": "Mert klavyede neyi fark etti?"},
            {"kind": "gorev", "no": 1, "title": "Etrafımdaki Tasarımlar",
             "steps": ["Yerinden kalkmadan sınıfa bak: beş eşya seç.",
                       "Her eşyanın hangi sorunu çözdüğünü düşün.",
                       "Sırayla söyleyin; tahtadaki tabloya yazalım.",
                       "Her eşyada bir tasarım izi bul: şekil, tutma yeri, renk."],
             "svg": SVG["w1_tablo"],
             "note": "Kimse aynı eşyayı ikinci kez söylemesin; yeni bir eşya bul."},
            {"kind": "gorev", "no": 2, "title": "Paint'te Tasarım İzi",
             "steps": ["Paint'i aç.",
                       "Tablodaki eşyalardan birini şekillerle çiz.",
                       "Tasarım izini kırmızı okla göster.",
                       "Metin aracıyla izin ne işe yaradığını yaz.",
                       "Resmini kaydet ve sıra arkadaşına anlat."],
             "svg": SVG["w1_paint"],
             "note": "Güzel çizmek gerekmez; neyi gösterdiğin anlaşılsın yeter."},
            {"kind": "kontrol",
             "items": ["Tasarımın bir sorunu çözmek için yapılan plan olduğunu söyleyebiliyorum.",
                       "Doğal ve tasarlanmış birer örnek verebiliyorum.",
                       "Sınıfta en az iki eşyanın tasarım izini buldum.",
                       "Paint'te bir eşyayı çizip tasarım izini okla gösterdim."],
             "extra": "Erken bitirdiysen: aynı eşyanın kötü tasarlanmış hâlini çiz. Neyi değiştirdin?"},
            {"kind": "gunluk",
             "question": "Evinde her gün kullandığın bir eşya hangi sorunu çözüyor?",
             "closing": "Son söz: Etrafındaki her eşya, bir sorunun çözümüdür."},
        ],
        "kahoot": {"title": "Oturum 1 - Tasarım Nedir?", "count": 20, "url": "https://create.kahoot.it/creator/379507dd-5bdf-44c0-8591-3a4685bd7e60"},
        "video": "assets/tasarim-1-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr01(svg, box, grid, HANDLE, _ust):
    s = _s01(svg, box, grid, HANDLE, _ust)
    return {"tasarim-1": {
        "title": "Etrafımdaki Tasarımlar ve Paint",
        "intro": "Bugün sınıftaki eşyalara tasarımcı gibi bakacak, bir eşyayı Paint'te çizip tasarım izini göstereceksin. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Eşyaları seç",
             "d": "Yerinden kalkmadan sınıfa bak. Beş eşya seç: kalem, sandalye, fare, pencere kolu gibi. Her biri hangi sorunu çözüyor?",
             "stuck": "Elindeki eşyalardan başla: kalem, silgi, defter.",
             "svg": s["tablo"]},
            {"t": "Paint'i aç",
             "d": "Ekranın altındaki Başlat düğmesine bas, “paint” yaz ve Enter'a bas. Beyaz bir sayfa açılacak.",
             "stuck": "Paint açılmazsa parmak kaldır; öğretmenin masaüstündeki kısayolu gösterir.",
             "svg": s["ac"]},
            {"t": "Kalemi dene",
             "d": "Araçlardan Kalem'e tıkla. Fareyi basılı tutup sürükle: çizgi çıkar. Yanlış olursa Ctrl + Z ile geri al.",
             "stuck": "Ctrl + Z son çizgiyi siler; birkaç kez basabilirsin.",
             "svg": s["kalem"]},
            {"t": "Şekilleri dene",
             "d": "Şekiller'den dikdörtgeni seç ve sürükleyerek çiz. Sonra daireyi (oval) çiz. Shift basılıyken çizersen düzgün kare ve "
                  "daire olur.",
             "stuck": "Şekil seçili kaldıysa boş bir yere tıkla.",
             "svg": s["sekil"]},
            {"t": "Eşyanı çiz",
             "d": "Seçtiğin eşyalardan birini şekillerle çiz. Örnek: kalem için uzun bir dikdörtgen ve ucuna bir üçgen.",
             "stuck": "Eşyayı basit şekillere böl: kutu, daire, üçgen.",
             "svg": s["ciz"]},
            {"t": "Tasarım izini göster",
             "d": "Renklerden kırmızıyı seç. Şekiller'den oku seç ve tasarım izini gösterecek şekilde çiz.",
             "stuck": "Ok ters çıktıysa Ctrl + Z ile geri al ve öbür yönden çiz.",
             "svg": s["ok"]},
            {"t": "Açıklama yaz",
             "d": "Metin aracına (A) tıkla, okun yanına tıkla ve izin ne işe yaradığını yaz: “altıgen gövde: yuvarlanmaz”.",
             "stuck": "Yazı kutusunun dışına tıklayınca yazı sabitlenir; düzeltmek için Ctrl + Z.",
             "svg": s["metin"]},
            {"t": "Başlık koy",
             "d": "Sayfanın üstüne büyük harflerle başlık yaz: “Etrafımdaki Tasarım: ...” Altına eşyanın çözdüğü sorunu yaz.",
             "stuck": "Yazı küçükse Metin aracında yazı boyutunu büyüt.",
             "svg": s["baslik"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG resmi. Dosya adını “hafta1-tasarim-izi” yap ve Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
            {"t": "Arkadaşına anlat",
             "d": "Çizimini sıra arkadaşına göster: eşya hangi sorunu çözüyor, tasarım izi ne? Sonra o sana anlatsın.",
             "stuck": "Şöyle başla: “Bu eşya ... sorununu çözüyor, çünkü ...”",
             "svg": s["goster"]},
        ],
        "video": "assets/tasarim-1-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 2
def _kapi(x, y, k=1.0, kol=True, yazi="İTİNİZ", lw=3):
    """Kapı: kasa, kanat, kol ya da itme plakası, üstte yazı."""
    s = (f'<rect x="{x}" y="{y}" width="{100 * k:.1f}" height="{180 * k:.1f}" fill="#fde68a" stroke="#111" stroke-width="{lw}"/>'
         f'<rect x="{x + 8 * k:.1f}" y="{y + 8 * k:.1f}" width="{84 * k:.1f}" height="{164 * k:.1f}" fill="#fef3c7" stroke="#b45309" stroke-width="{max(1, lw - 1)}"/>')
    if kol:
        s += (f'<rect x="{x + 74 * k:.1f}" y="{y + 70 * k:.1f}" width="{8 * k:.1f}" height="{44 * k:.1f}" rx="{4 * k:.1f}" fill="#78716c" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')
    else:
        s += (f'<rect x="{x + 66 * k:.1f}" y="{y + 76 * k:.1f}" width="{22 * k:.1f}" height="{30 * k:.1f}" fill="#d6d3d1" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')
    if yazi:
        s += (f'<rect x="{x + 18 * k:.1f}" y="{y + 30 * k:.1f}" width="{64 * k:.1f}" height="{20 * k:.1f}" fill="#fff" stroke="#111" stroke-width="{max(1, lw - 2)}"/>'
              + _t(round(x + 50 * k, 1), round(y + 45 * k, 1), yazi, round(11 * k, 1), "#dc2626", True))
    return s


def _fincan(x, yb, k=1.0, kulp=False, renk="#93c5fd", lw=3, buhar=False):
    s = ""
    if kulp:
        s += (f'<path d="M {x + 60 * k:.1f} {yb - 52 * k:.1f} q {26 * k:.1f} 0 {26 * k:.1f} {20 * k:.1f} q 0 {20 * k:.1f} {-26 * k:.1f} {20 * k:.1f}" '
              f'fill="none" stroke="#111" stroke-width="{lw + 4 * k:.1f}"/>'
              f'<path d="M {x + 60 * k:.1f} {yb - 52 * k:.1f} q {26 * k:.1f} 0 {26 * k:.1f} {20 * k:.1f} q 0 {20 * k:.1f} {-26 * k:.1f} {20 * k:.1f}" '
              f'fill="none" stroke="{renk}" stroke-width="{lw + 1 * k:.1f}"/>')
    s += f'<path d="M {x} {yb - 70 * k:.1f} L {x + 64 * k:.1f} {yb - 70 * k:.1f} L {x + 56 * k:.1f} {yb} L {x + 8 * k:.1f} {yb} Z" fill="{renk}" stroke="#111" stroke-width="{lw}"/>'
    if buhar:
        for i in range(3):
            bx = x + (14 + i * 18) * k
            s += f'<path d="M {bx:.1f} {yb - 78 * k:.1f} q {-8 * k:.1f} {-10 * k:.1f} 0 {-20 * k:.1f} q {8 * k:.1f} {-10 * k:.1f} 0 {-20 * k:.1f}" fill="none" stroke="#9ca3af" stroke-width="{max(1.5, lw - 1)}"/>'
    return s


def _fare(cx, cy, k=1.0, koseli=False, lw=3):
    if koseli:
        return (f'<rect x="{cx - 30 * k:.1f}" y="{cy - 45 * k:.1f}" width="{60 * k:.1f}" height="{90 * k:.1f}" fill="#e7e5e4" stroke="#111" stroke-width="{lw}"/>'
                f'<line x1="{cx:.1f}" y1="{cy - 45 * k:.1f}" x2="{cx:.1f}" y2="{cy - 10 * k:.1f}" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')
    return (f'<path d="M {cx:.1f} {cy - 48 * k:.1f} C {cx + 38 * k:.1f} {cy - 48 * k:.1f} {cx + 36 * k:.1f} {cy + 48 * k:.1f} {cx:.1f} {cy + 48 * k:.1f} '
            f'C {cx - 36 * k:.1f} {cy + 48 * k:.1f} {cx - 38 * k:.1f} {cy - 48 * k:.1f} {cx:.1f} {cy - 48 * k:.1f} Z" fill="#bfdbfe" stroke="#111" stroke-width="{lw}"/>'
            f'<line x1="{cx:.1f}" y1="{cy - 48 * k:.1f}" x2="{cx:.1f}" y2="{cy - 12 * k:.1f}" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')


def _cesitler(x, y, s=1.0, lw=3):
    """Tasarım çeşitleri: ürün, grafik, mimari, dijital, moda (her biri 80 birim aralıklı)."""
    o = ""
    for i, ad in enumerate(("ürün", "grafik", "mimari", "dijital", "moda")):
        cx = x + (40 + i * 88) * s
        cy = y + 40 * s
        if ad == "ürün":
            o += _fincan(cx - 32 * s, cy + 30 * s, 0.8 * s, True, "#fca5a5", lw)
        elif ad == "grafik":
            o += (f'<rect x="{cx - 26 * s:.1f}" y="{cy - 32 * s:.1f}" width="{52 * s:.1f}" height="{66 * s:.1f}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
                  f'<rect x="{cx - 20 * s:.1f}" y="{cy - 26 * s:.1f}" width="{40 * s:.1f}" height="{12 * s:.1f}" fill="#b45309"/>'
                  f'<circle cx="{cx:.1f}" cy="{cy + 8 * s:.1f}" r="{12 * s:.1f}" fill="#facc15" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')
        elif ad == "mimari":
            o += (f'<path d="M {cx - 32 * s:.1f} {cy - 2 * s:.1f} L {cx:.1f} {cy - 32 * s:.1f} L {cx + 32 * s:.1f} {cy - 2 * s:.1f} Z" fill="#fca5a5" stroke="#111" stroke-width="{lw}"/>'
                  f'<rect x="{cx - 26 * s:.1f}" y="{cy - 2 * s:.1f}" width="{52 * s:.1f}" height="{36 * s:.1f}" fill="#fef3c7" stroke="#111" stroke-width="{lw}"/>'
                  f'<rect x="{cx - 7 * s:.1f}" y="{cy + 12 * s:.1f}" width="{14 * s:.1f}" height="{22 * s:.1f}" fill="#b45309"/>')
        elif ad == "dijital":
            o += (f'<rect x="{cx - 20 * s:.1f}" y="{cy - 34 * s:.1f}" width="{40 * s:.1f}" height="{68 * s:.1f}" rx="{6 * s:.1f}" fill="#111"/>'
                  f'<rect x="{cx - 15 * s:.1f}" y="{cy - 27 * s:.1f}" width="{30 * s:.1f}" height="{50 * s:.1f}" fill="#bfdbfe"/>'
                  + "".join(f'<rect x="{cx - 11 * s + (j % 2) * 13 * s:.1f}" y="{cy - 22 * s + (j // 2) * 14 * s:.1f}" width="{9 * s:.1f}" height="{9 * s:.1f}" fill="#2563eb"/>' for j in range(6)))
        else:
            o += (f'<path d="M {cx - 30 * s:.1f} {cy - 20 * s:.1f} L {cx - 12 * s:.1f} {cy - 32 * s:.1f} L {cx + 12 * s:.1f} {cy - 32 * s:.1f} L {cx + 30 * s:.1f} {cy - 20 * s:.1f} '
                  f'L {cx + 22 * s:.1f} {cy - 6 * s:.1f} L {cx + 14 * s:.1f} {cy - 10 * s:.1f} L {cx + 14 * s:.1f} {cy + 32 * s:.1f} L {cx - 14 * s:.1f} {cy + 32 * s:.1f} '
                  f'L {cx - 14 * s:.1f} {cy - 10 * s:.1f} L {cx - 22 * s:.1f} {cy - 6 * s:.1f} Z" fill="#86efac" stroke="#111" stroke-width="{lw}"/>')
        o += _t(round(cx, 1), round(y + 100 * s, 1), ad, round(14 * s, 1), "#111", True)
    return o


SVG["w2_kapi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kolu olan ama İTİNİZ yazan kapı">'
    + _kapi(60, 25, 1.0, True, "İTİNİZ")
    + _insan(260, 215) + _balon(290, 25, 170, 70, 285, 112) + _t(375, 55, "İteyim mi,", 15, "#111", True) + _t(375, 77, "çekeyim mi?", 15, "#111", True)
    + _t(110, 222, "kol: çek diyor", 12, "#dc2626", True)
    + '</svg>')

SVG["w2_kullanim"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kullanılabilirlik: plaka it, kol çek">'
    + _kapi(40, 20, 0.95, False, "") + _t(88, 210, "plaka: it", 14, "#16a34a", True)
    + _kapi(170, 20, 0.95, True, "") + _t(218, 210, "kol: çek", 14, "#16a34a", True)
    + _t(380, 90, "Yazı okumadan", 15, "#111", True) + _t(380, 112, "anlaşılıyor ✓", 15, "#16a34a", True)
    + '</svg>')

SVG["w2_ergonomi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ergonomi: köşeli fare ve ele uygun fare">'
    + _fare(110, 105, 1.2, True) + _t(110, 200, "köşeli: el yorulur", 14, "#dc2626", True)
    + _ok(180, 105, 260, 105, "#16a34a", 4)
    + _fare(340, 105, 1.2, False) + _t(340, 200, "kavisli: ele oturur", 14, "#16a34a", True)
    + '</svg>')

SVG["w2_estetik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Estetik: güzel ama kulpsuz fincan sıcakta eli yakar">'
    + _fincan(50, 180, 1.4, False, "#f9a8d4", 3, True) + _t(95, 210, "güzel ama kulpsuz", 13, "#dc2626", True)
    + _t(210, 120, "Ah, sıcak!", 15, "#dc2626", True)
    + _fincan(280, 180, 1.4, True, "#f9a8d4", 3, True) + _t(330, 210, "güzel ve kullanışlı", 13, "#16a34a", True)
    + '</svg>')

SVG["w2_cesit"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarım çeşitleri: ürün, grafik, mimari, dijital, moda">'
    + _t(235, 35, "Tasarım her yerde", 16, "#b45309", True)
    + _cesitler(15, 75, 1.0)
    + '</svg>')

SVG["w2_dedektif"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Ürün dedektifi soruları tablosu">'
    + '<rect x="10" y="15" width="450" height="200" rx="8" fill="#fff" stroke="#111" stroke-width="3"/>'
    + '<line x1="10" y1="55" x2="460" y2="55" stroke="#111" stroke-width="3"/>'
    + '<line x1="230" y1="15" x2="230" y2="215" stroke="#111" stroke-width="2"/><line x1="345" y1="15" x2="345" y2="215" stroke="#111" stroke-width="2"/>'
    + _t(120, 42, "dedektif sorusu", 15, "#111", True) + _t(288, 42, "kulpsuz", 14, "#111", True) + _t(402, 42, "kulplu", 14, "#111", True)
    + "".join(_t(120, 95 + i * 50, q, 13, "#111") + _t(288, 95 + i * 50, a, 18, "#dc2626" if a == "✗" else "#16a34a", True)
              + _t(402, 95 + i * 50, "✓", 18, "#16a34a", True)
              for i, (q, a) in enumerate((("Kullanması kolay mı?", "✗"), ("Vücuda uygun mu?", "✗"), ("Göze hoş mu?", "✓"))))
    + '</svg>')

SVG["w2_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: önce kulpsuz, sonra kulplu fincan">'
    + _paint(15, 10, 440, 210, "kova", "iyi-tasarim - Paint")
    + _fincan(80, 178, 1.0, False, "#93c5fd") + _t(112, 200, "önce ✗", 13, "#dc2626", True)
    + _ok(180, 145, 240, 145, "#16a34a", 3)
    + _fincan(280, 178, 1.0, True, "#93c5fd") + _t(312, 200, "sonra ✓", 13, "#16a34a", True)
    + '</svg>')


def _s02(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    return {
        "dedektif": svg('<rect x="20" y="20" width="600" height="300" rx="10" fill="#fff" stroke="#111" stroke-width="4"/>'
                        '<line x1="20" y1="75" x2="620" y2="75" stroke="#111" stroke-width="4"/>'
                        '<line x1="330" y1="20" x2="330" y2="320" stroke="#111" stroke-width="3"/><line x1="475" y1="20" x2="475" y2="320" stroke="#111" stroke-width="3"/>' +
                        _t(175, 58, "dedektif sorusu", 21, "#111", True) + _t(402, 58, "ürün 1", 20, "#111", True) + _t(547, 58, "ürün 2", 20, "#111", True) +
                        _t(175, 135, "Kullanması kolay mı?", 19) + _t(175, 205, "Vücuda uygun mu?", 19) + _t(175, 275, "Göze hoş mu?", 19) +
                        _t(402, 205, "✓ / ✗", 22, "#7d746a", True), alt="Ürün dedektifi tablosu"),
        "ac": _paint_ac(svg),
        "fincan": svg(P("sekil") + '<path d="M 230 130 L 380 130 L 362 290 L 248 290 Z" fill="none" stroke="#111" stroke-width="4"/>' +
                      _t(500, 160, "Şekiller: yamuk", 18, "#c2410c", True) + _t(500, 188, "ya da dikdörtgen", 16, "#7d746a"), alt="Fincanı çizmek"),
        "boya": svg(P("kova") + _fincan(230, 290, 2.3, False, "#93c5fd", 4) + _t(500, 160, "Renk ile doldur:", 18, "#c2410c", True) +
                    _t(500, 188, "renk seç, içine tıkla", 16, "#7d746a"), alt="Boya kovası"),
        "kopya": svg(P("sec") + _fincan(80, 290, 2.0, False, "#93c5fd", 4) +
                     '<rect x="70" y="135" width="150" height="165" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 6"/>' +
                     _fincan(360, 290, 2.0, False, "#93c5fd", 4) + _ok(240, 210, 340, 210, "#16a34a", 5) +
                     _t(290, 130, "Ctrl + C, Ctrl + V", 18, "#16a34a", True), alt="Seç ve kopyala"),
        "kulp": svg(P("sekil") + _fincan(80, 290, 2.0, False, "#93c5fd", 4) + _fincan(360, 290, 2.0, True, "#93c5fd", 4) +
                    _t(520, 140, "kulp eklendi", 18, "#16a34a", True), alt="Kulp eklemek"),
        "etiket": svg(P("metin") + _fincan(80, 290, 2.0, False, "#93c5fd", 4) + _fincan(360, 290, 2.0, True, "#93c5fd", 4) +
                      _t(144, 130, "önce ✗ eli yakar", 18, "#dc2626", True) + _t(430, 130, "sonra ✓ kulp", 18, "#16a34a", True),
                      alt="Etiketlemek"),
        "baslik": svg(P("metin") + _t(320, 112, "Kötü Tasarımı Düzelttim", 24, "#111", True) +
                      _fincan(120, 300, 1.8, False, "#93c5fd", 4) + _ok(250, 240, 350, 240, "#16a34a", 5) + _fincan(380, 300, 1.8, True, "#93c5fd", 4),
                      alt="Başlık"),
        "kaydet": _kaydet(svg, "hafta2-iyi-tasarim"),
        "rapor": svg(_insan(150, 310) + _insan(470, 310, 1.0, "#7d746a") + _balon(155, 25, 340, 110, 168, 165) +
                     _t(325, 60, "Kolay mı? Vücuda uygun mu?", 18, "#111", True) + _t(325, 88, "Göze hoş mu?", 18, "#111", True) +
                     _t(325, 118, "Kulplu: üçü de ✓", 16, "#16a34a", True), alt="Dedektif raporu"),
    }


def _ses02():
    return {"tasarim-2": {
        "course": "tasarim", "no": 2,
        "title": "İyi Tasarım Nedir? (Kullanılabilirlik ve Estetik)",
        "aim": "İyi tasarımın kullanması kolay, vücuda uygun ve göze hoş olduğunu fark etmek; kullanılabilirlik, ergonomi ve "
               "estetik kavramlarını örneklerle açıklamak, ürünleri dedektif sorularıyla değerlendirmek ve tasarım çeşitlerini tanımak.",
        "tool": "Paint",
        "uyarlama": "Yıllık plandaki Canva yerine Windows'taki Paint kullanılır; hesap ve internet gerekmez. Ürün Dedektifleri "
                    "etkinliği tahtada, örnek ürünlerin çizimleriyle yapılır.",
        "backup": "Bilgisayarlar açılmazsa önce-sonra fincan çizimi tahtada birlikte yapılır; dedektif tablosu tahtada doldurulur.",
        "notebook": {
            "kazanim": "İyi tasarımın özelliklerini (kullanılabilirlik, ergonomi, estetik) açıklar. Ürünleri bu ölçütlere göre değerlendirir.",
            "etkinlik": "İyi ve kötü tasarım örnekleri incelendi, tasarım çeşitlerine değinildi. Ürün Dedektifleri etkinliğinde ürünler üç "
                        "soruyla değerlendirildi; Paint'te kulpsuz fincan çizilip kulp eklenerek düzeltildi.",
        },
        "yol": ("4. yılda kendi ürününü kullanıcıya göre tasarlayacak. Bugün bir ürünün iyi olup olmadığına neye bakarak karar verildiğini öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Hiç itmen gereken bir kapıyı çektin mi?",
             "lead": "Kapının üstünde “İTİNİZ” yazıyor ama kapıda çekmek için yapılmış bir kol var. Herkes önce çekiyor, sonra yazıyı görüyor.",
             "question": "Bu kapıda sorun kapıyı kullanan kişide mi, yoksa tasarımda mı?",
             "link": "Geçen hafta her eşyanın bir sorunu çözdüğünü gördük. Bugün iyi bir tasarımın nasıl olduğuna bakıyoruz.",
             "svg": SVG["w2_kapi"]},
            {"kind": "kavram", "no": 1, "name": "Kullanılabilirlik",
             "definition": "Bir ürünün kolay anlaşılması ve kolay kullanılmasıdır. İyi tasarlanmış bir ürün, nasıl kullanılacağını "
                           "kendisi gösterir; yazı okumaya gerek kalmaz.",
             "examples": ["Kapıda düz bir plaka varsa itersin, kol varsa çekersin.",
                          "Simgeli tuşları olan kumandayı ilk kez gören biri de kullanabilir."],
             "ask": "Sınıfımızda kullanması kolay bir eşya hangisi?", "svg": SVG["w2_kullanim"]},
            {"kind": "kavram", "no": 2, "name": "Ergonomi",
             "definition": "Bir ürünün insan vücuduna uygun olmasıdır: ele oturması, yormaması, rahat kullanılması.",
             "examples": ["Fare elin kavisine göre yapılır, el yorulmaz.",
                          "Sandalye, oturunca ayakların yere basacağı yükseklikte olmalıdır."],
             "ask": "Elini fareye koy: el yoruluyor mu, rahat mı?", "svg": SVG["w2_ergonomi"]},
            {"kind": "kavram", "no": 3, "name": "Estetik",
             "definition": "Bir ürünün renk, şekil ve görünüşüyle göze hoş gelmesidir. İnsan güzel bir eşyayı kullanmak ister; ama "
                           "yalnız güzel olmak yetmez.",
             "examples": ["Renkli, şık bir fincan göze hoş gelir.",
                          "Kulpu yoksa sıcak çayda eli yakar: güzel ama kullanışsız."],
             "ask": "Güzel ama kullanışsız bir eşya biliyor musun?", "svg": SVG["w2_estetik"]},
            {"kind": "kavram", "no": 4, "name": "Tasarım Çeşitleri",
             "definition": "Tasarım yalnız eşya yapmak değildir. Eşya, afiş, bina, telefon uygulaması ve kıyafet de tasarlanır.",
             "examples": ["Ürün tasarımı: kalem, fincan. Grafik tasarım: afiş, kitap kapağı.",
                          "Mimari: bina ve park. Dijital: uygulama ve oyun ekranı. Moda: kıyafet."],
             "ask": "Bugün gördüğün bir grafik tasarım örneği söyler misin?", "svg": SVG["w2_cesit"]},
            {"kind": "video", "title": "Mert'in Dedektif Günü",
             "note": "İzlerken bakın: Mert hangi ürünlerde sorun buluyor, hangi üç soruyu soruyor?",
             "ask": "Mert kulpsuz fincanda hangi sorunu buldu?"},
            {"kind": "gorev", "no": 1, "title": "Ürün Dedektifleri",
             "steps": ["Tahtadaki iki ürüne dedektif gibi bakın.",
                       "Birinci soru: Kullanması kolay mı?",
                       "İkinci soru: Vücuda uygun mu?",
                       "Üçüncü soru: Göze hoş mu? Tabloya ✓ ya da ✗ koyalım."],
             "svg": SVG["w2_dedektif"],
             "note": "Her cevabın nedenini söyleyin: “Kulpu yok, çünkü...”"},
            {"kind": "gorev", "no": 2, "title": "Paint'te Kötü Tasarımı Düzelt",
             "steps": ["Paint'te kulpsuz bir fincan çiz ve boya.",
                       "Seç aracıyla kopyala, yanına yapıştır.",
                       "Kopyaya kulp ekle.",
                       "Altlarına “önce ✗” ve “sonra ✓” yaz.",
                       "Kaydet ve arkadaşına dedektif raporunu anlat."],
             "svg": SVG["w2_paint"],
             "note": "Fincan yerine başka bir kötü tasarım da seçebilirsin; önce-sonra düzeni aynı kalsın."},
            {"kind": "kontrol",
             "items": ["Kullanılabilirlik, ergonomi ve estetiği birer örnekle anlatabiliyorum.",
                       "Bir ürünü üç dedektif sorusuyla değerlendirdim.",
                       "Paint'te bir kötü tasarımı önce-sonra çizimiyle düzelttim.",
                       "En az üç tasarım çeşidi sayabiliyorum."],
             "extra": "Erken bitirdiysen: İTİNİZ yazan kollu kapıyı düzelt. Ne değiştirirdin?"},
            {"kind": "gunluk",
             "question": "Evinde güzel ama kullanışsız bir eşya var mı? Onu nasıl düzeltirdin?",
             "closing": "Son söz: İyi tasarım kendini anlatır."},
        ],
        "kahoot": {"title": "Oturum 2 - İyi Tasarım Nedir?", "count": 20, "url": "https://create.kahoot.it/creator/1fb54309-39c8-4ec9-86fc-3cd385062746"},
        "video": "assets/tasarim-2-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr02(svg, box, grid, HANDLE, _ust):
    s = _s02(svg, box, grid, HANDLE, _ust)
    return {"tasarim-2": {
        "title": "Ürün Dedektifleri ve Paint'te Önce-Sonra",
        "intro": "Bugün ürünlere dedektif gibi bakacak, Paint'te bir kötü tasarımı çizip düzelteceksin. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Dedektif ol",
             "d": "Tahtadaki iki ürüne bak ve üç soruyu sor: Kullanması kolay mı? Vücuda uygun mu? Göze hoş mu? Cevaplarını söyle, tabloya yazalım.",
             "stuck": "Ürünü elinde tuttuğunu düşün: rahat mı, eli yakar mı, nasıl açılır?",
             "svg": s["dedektif"]},
            {"t": "Paint'i aç",
             "d": "Başlat düğmesine bas, “paint” yaz ve Enter'a bas.",
             "stuck": "Paint açılmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Fincanı çiz",
             "d": "Şekiller'den yamuğu ya da dikdörtgeni seç ve bir fincan gövdesi çiz. Kulp yok: bu bizim kötü tasarımımız.",
             "stuck": "Yamuk ters çıktıysa Ctrl + Z ile geri al, aşağıdan yukarı sürükleyerek çiz.",
             "svg": s["fincan"]},
            {"t": "Boya",
             "d": "Renk ile doldur aracını (boya kovası) seç, bir renk seç ve fincanın içine tıkla.",
             "stuck": "Bütün sayfa boyandıysa çizginde boşluk var: Ctrl + Z, çizgiyi kapat, yeniden dene.",
             "svg": s["boya"]},
            {"t": "Seç ve kopyala",
             "d": "Seç aracıyla fincanın çevresine bir çerçeve çiz. Ctrl + C ile kopyala, Ctrl + V ile yapıştır ve kopyayı sağa sürükle.",
             "stuck": "Kopya sol üstte belirir; üzerine basılı tutup sürükle.",
             "svg": s["kopya"]},
            {"t": "Kulp ekle",
             "d": "Sağdaki fincana kulp ekle: Şekiller'den ovali seç ve fincanın sağ yanına yarım bir halka çiz. Kalın çizgi seç.",
             "stuck": "Çizgi kalınlığını Boyut düğmesinden seçebilirsin.",
             "svg": s["kulp"]},
            {"t": "Etiketle",
             "d": "Metin aracıyla soldakinin üstüne “önce ✗ eli yakar”, sağdakinin üstüne “sonra ✓ kulp” yaz.",
             "stuck": "✓ ve ✗ işaretleri yerine “doğru” ve “yanlış” da yazabilirsin.",
             "svg": s["etiket"]},
            {"t": "Başlık",
             "d": "Sayfanın üstüne başlık yaz: “Kötü Tasarımı Düzelttim”. İki fincanın arasına bir ok çiz.",
             "stuck": "Ok, Şekiller'in içinde.",
             "svg": s["baslik"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta2-iyi-tasarim” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
            {"t": "Dedektif raporu",
             "d": "Sıra arkadaşına çizimini göster ve üç soruyu iki fincan için cevapla. Sonra o sana kendi raporunu anlatsın.",
             "stuck": "“Kulpsuz fincan kolay değil, çünkü...” diye başla.",
             "svg": s["rapor"]},
        ],
        "video": "assets/tasarim-2-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 3
_ADIM5 = (("empati", "anla"), ("tanımla", "netleştir"), ("fikir", "çok çözüm"), ("prototip", "model yap"), ("test", "dene"))


def _tahta_sahne(x, y, k=1.0, lw=3, isaret=False):
    """Sınıf: tahta (alt satır), önde bir baş, arkada göremeyen öğrenci."""
    s = (f'<rect x="{x}" y="{y}" width="{220 * k:.1f}" height="{110 * k:.1f}" fill="#14532d" stroke="#111" stroke-width="{lw}"/>'
         + "".join(f'<line x1="{x + 20 * k:.1f}" y1="{y + (24 + i * 22) * k:.1f}" x2="{x + (170 - i * 30) * k:.1f}" y2="{y + (24 + i * 22) * k:.1f}" stroke="#f5f5f4" stroke-width="{max(2, 3 * k):.1f}"/>' for i in range(4)))
    s += (f'<circle cx="{x + 95 * k:.1f}" cy="{y + 118 * k:.1f}" r="{26 * k:.1f}" fill="#fcd34d" stroke="#111" stroke-width="{lw}"/>'
          f'<rect x="{x + 55 * k:.1f}" y="{y + 142 * k:.1f}" width="{80 * k:.1f}" height="{40 * k:.1f}" rx="{10 * k:.1f}" fill="#93c5fd" stroke="#111" stroke-width="{lw}"/>')
    s += (f'<circle cx="{x + 170 * k:.1f}" cy="{y + 150 * k:.1f}" r="{18 * k:.1f}" fill="#fde68a" stroke="#111" stroke-width="{lw}"/>'
          f'<rect x="{x + 145 * k:.1f}" y="{y + 168 * k:.1f}" width="{50 * k:.1f}" height="{24 * k:.1f}" rx="{8 * k:.1f}" fill="#fca5a5" stroke="#111" stroke-width="{lw}"/>'
          + _t(round(x + 205 * k, 1), round(y + 140 * k, 1), "?", round(26 * k, 1), "#dc2626", True))
    if isaret:
        s += f'<ellipse cx="{x + 90 * k:.1f}" cy="{y + 92 * k:.1f}" rx="{88 * k:.1f}" ry="{26 * k:.1f}" fill="none" stroke="#dc2626" stroke-width="{lw + 2}"/>'
    return s


SVG["w3_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Arkadaki öğrenci tahtanın alt satırını göremiyor">'
    + _tahta_sahne(30, 15, 1.0) + _balon(290, 40, 170, 70, 232, 150) + _t(375, 70, "Alt satırı", 15, "#111", True) + _t(375, 92, "göremiyorum!", 15, "#111", True)
    + '</svg>')

SVG["w3_adim5"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tasarım odaklı düşünmenin beş adımı">'
    + _t(235, 40, "Tasarım odaklı düşünme: 5 adım", 16, "#b45309", True)
    + _zincir(5, 75, 84, 64, 11, 10, _ADIM5)
    + _t(235, 180, "bugün: problemi fark etmek", 14, "#7d746a", True)
    + '</svg>')

SVG["w3_problem"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Problem: sallanan sıra, kayan kalem">'
    + '<rect x="40" y="90" width="180" height="16" fill="#d6b48a" stroke="#111" stroke-width="3" transform="rotate(-4 130 98)"/>'
    + '<line x1="60" y1="106" x2="55" y2="190" stroke="#111" stroke-width="4"/><line x1="200" y1="100" x2="205" y2="175" stroke="#111" stroke-width="4"/>'
    + _t(205, 200, "kısa ayak", 13, "#dc2626", True) + _t(130, 60, "sıra sallanıyor", 15, "#dc2626", True)
    + _altigen_kalem(270, 120, 110, 18) + _ok(395, 150, 445, 175, "#dc2626", 3) + _t(360, 200, "kalem kayıyor", 14, "#dc2626", True)
    + '</svg>')

SVG["w3_gozlem"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Gözlem: dikkatle izlemek">'
    + '<circle cx="110" cy="100" r="55" fill="#e0f2fe" stroke="#111" stroke-width="5"/>'
    + '<line x1="150" y1="140" x2="200" y2="195" stroke="#111" stroke-width="10" stroke-linecap="round"/>'
    + _t(110, 108, "kim?", 20, "#2563eb", True)
    + _t(330, 70, "bakmak ✗", 18, "#dc2626", True) + _t(330, 110, "dikkatle izlemek ✓", 18, "#16a34a", True)
    + _t(330, 160, "kim zorlanıyor, ne zaman?", 14, "#7d746a", True)
    + '</svg>')

SVG["w3_sorular"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Problem avcısı soruları: kim, nerede, ne zaman, neden">'
    + "".join(f'<rect x="{15 + (i % 2) * 225}" y="{20 + (i // 2) * 100}" width="215" height="88" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>'
              + _t(122 + (i % 2) * 225, 52 + (i // 2) * 100, q, 18, "#b45309", True) + _t(122 + (i % 2) * 225, 82 + (i // 2) * 100, a, 12, "#111")
              for i, (q, a) in enumerate((("Kim?", "arka sıradakiler"), ("Nerede?", "tahtanın alt satırı"),
                                          ("Ne zaman?", "alta yazı yazılınca"), ("Neden?", "öndeki baş kapatıyor"))))
    + '</svg>')

SVG["w3_liste"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tahtada problem listesi">'
    + '<rect x="15" y="15" width="440" height="200" rx="6" fill="#14532d" stroke="#111" stroke-width="3"/>'
    + _t(235, 45, "Sınıfımızdaki problemler", 16, "#fef3c7", True)
    + "".join(_t(40, 80 + i * 32, f"{i + 1}. {a}", 14, "#f5f5f4", False, "start") for i, a in enumerate((
        "Alt satır arkadan görünmüyor.", "Bir sıra sallanıyor.", "Kalemler masadan yuvarlanıyor.", "Günlük hayattan: otobüs durağı güneşte.")))
    + '</svg>')

SVG["w3_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: problemi çizip kırmızı daireyle göstermek">'
    + _paint(15, 10, 440, 210, "sekil", "problem - Paint")
    + _tahta_sahne(35, 78, 0.62, 2, True)
    + _t(285, 105, "Kim? arka sıra", 12, "#111", True, "start") + _t(285, 125, "Nerede? alt satır", 12, "#111", True, "start")
    + _t(285, 145, "Ne zaman? yazınca", 12, "#111", True, "start") + _t(285, 165, "Neden? baş kapatıyor", 12, "#111", True, "start")
    + '</svg>')


def _s03(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    sahne = _tahta_sahne(60, 105, 1.0, 3)
    sahne_i = _tahta_sahne(60, 105, 1.0, 3, True)
    return {
        "gozlem": svg('<circle cx="200" cy="150" r="80" fill="#e0f2fe" stroke="#111" stroke-width="6"/>'
                      '<line x1="258" y1="208" x2="320" y2="280" stroke="#111" stroke-width="14" stroke-linecap="round"/>' +
                      _t(200, 160, "2 dakika", 24, "#2563eb", True) + _t(470, 120, "yerinden kalkma,", 20, "#111", True) +
                      _t(470, 150, "sessizce izle", 20, "#111", True) + _t(470, 210, "kim zorlanıyor?", 20, "#dc2626", True), alt="Gözlem"),
        "liste": svg('<rect x="20" y="20" width="600" height="300" rx="8" fill="#14532d" stroke="#111" stroke-width="4"/>' +
                     _t(320, 60, "Problem listesi", 24, "#fef3c7", True) +
                     "".join(_t(60, 110 + i * 48, f"{i + 1}. {a}", 20, "#f5f5f4", False, "start") for i, a in enumerate((
                         "Alt satır arkadan görünmüyor.", "Bir sıra sallanıyor.", "Kalemler yuvarlanıyor.", "Günlük hayattan: ...")))
                     , alt="Tahtada problem listesi"),
        "ac": _paint_ac(svg),
        "ciz": svg(P("sekil") + sahne + _t(480, 140, "problemi çiz:", 18, "#c2410c", True) + _t(480, 168, "kim, nerede?", 16, "#7d746a"),
                   alt="Problemi çizmek"),
        "daire": svg(P("sekil") + sahne_i + _t(480, 140, "Şekiller: oval", 18, "#dc2626", True) + _t(480, 168, "renk kırmızı, Boyut kalın", 15, "#7d746a"),
                     alt="Kırmızı daire"),
        "kim": svg(P("metin") + sahne_i + _t(320, 120, "Kim? arka sıradakiler", 16, "#111", True, "start") +
                   _t(320, 150, "Nerede? alt satır", 16, "#111", True, "start"), alt="Kim, nerede"),
        "neden": svg(P("metin") + sahne_i + _t(320, 120, "Kim? arka sıradakiler", 16, "#111", True, "start") +
                     _t(320, 150, "Nerede? alt satır", 16, "#111", True, "start") + _t(320, 180, "Ne zaman? alta yazınca", 16, "#111", True, "start") +
                     _t(320, 210, "Neden? baş kapatıyor", 16, "#111", True, "start"), alt="Ne zaman, neden"),
        "baslik": svg(P("metin") + _t(320, 112, "Problem: Alt satır görünmüyor", 22, "#dc2626", True) + _tahta_sahne(80, 125, 0.9, 3, True),
                      alt="Başlık"),
        "kaydet": _kaydet(svg, "hafta3-problem"),
        "konus": svg(_insan(150, 310) + _insan(470, 310, 1.0, "#7d746a") + _balon(155, 25, 340, 110, 168, 165) +
                     _t(325, 62, "Bu problem kimi zorluyor?", 18, "#111", True) + _t(325, 90, "Neden önemli?", 18, "#111", True) +
                     _t(325, 118, "Çözülmezse ne olur?", 16, "#b45309", True), alt="Arkadaşınla konuş"),
    }


def _ses03():
    return {"tasarim-3": {
        "course": "tasarim", "no": 3,
        "title": "Problemi Fark Etmek: Problem Avcıları İş Başında",
        "aim": "Tasarım odaklı düşünmenin beş adımını tanımak; problemi “birini zorlayan durum” olarak açıklamak, sınıfta ve "
               "günlük hayatta gözlem yaparak problem fark etmek, problemi kim, nerede, ne zaman ve neden sorularıyla anlatmak.",
        "tool": "Paint",
        "uyarlama": "Problem Avı yürüyüşü yapılmaz: gözlem sınıfın içinde, yerinden kalkmadan yapılır; günlük hayattan "
                    "problemler sözlü eklenir ve tahtaya yazılır. Bilgisayar görevi Paint ile yapılır; hesap ve internet gerekmez.",
        "backup": "Bilgisayarlar açılmazsa seçilen problem tahtada birlikte çizilir ve dört soru tahtada cevaplanır.",
        "notebook": {
            "kazanim": "Tasarım odaklı düşünmenin aşamalarını sıralar. Çevresinde gözlem yaparak problemleri fark eder ve anlatır.",
            "etkinlik": "Tasarım odaklı düşünmenin beş aşaması kısaca anlatıldı. Sınıf içinde gözlem yapılarak sınıftaki ve günlük "
                        "hayattaki problemler fark edildi, tartışma soruları konuşuldu; bir problem Paint'te çizilip kim, nerede, ne "
                        "zaman ve neden sorularıyla gösterildi.",
        },
        "yol": ("4. yılda kendi projesinin problemini kendisi seçecek. Bugün çevresindeki problemleri fark etmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Sınıfta seni zorlayan bir şey var mı?",
             "lead": "Arka sırada oturan bir arkadaşımız tahtanın alt satırını göremiyor. Her gün aynı şey oluyor ama kimse fark etmiyor.",
             "question": "Sınıfımızda her gün yaşadığımız ama alıştığımız için fark etmediğimiz bir sorun var mı?",
             "link": "Geçen hafta iyi tasarımın nasıl olduğunu konuştuk. İyi bir tasarım için önce bir problemi fark etmek gerekir.",
             "svg": SVG["w3_acilis"]},
            {"kind": "kavram", "no": 1, "name": "Tasarım Odaklı Düşünmenin 5 Adımı",
             "definition": "Tasarımcılar bir sorunu çözerken beş adım izler: empati (kullanıcıyı anla), tanımla (sorunu net söyle), "
                           "fikir (çok çözüm düşün), prototip (basit bir model yap), test (kullanıcıyla dene).",
             "examples": ["Yıl boyunca bu adımları tek tek öğreneceğiz.",
                          "Bugün işin başındayız: önce problemi fark etmek."],
             "ask": "Sence neden önce kullanıcıyı anlamak gerekiyor?", "svg": SVG["w3_adim5"]},
            {"kind": "kavram", "no": 2, "name": "Problem",
             "definition": "Problem, birini zorlayan ya da olması gerektiği gibi olmayan bir durumdur. Tasarımcı için her problem, "
                           "bir tasarım fırsatıdır.",
             "examples": ["Sıranın bir ayağı kısa; yazı yazarken sıra sallanıyor.",
                          "Masa hafif eğik; kalemler yuvarlanıp düşüyor."],
             "ask": "Bu hafta seni zorlayan küçük bir durum oldu mu?", "svg": SVG["w3_problem"]},
            {"kind": "kavram", "no": 3, "name": "Gözlem",
             "definition": "Gözlem, bakmak değil dikkatle izlemektir. Problem avcısı insanların nerede zorlandığını, ne zaman "
                           "beklediğini, neye kızdığını fark eder.",
             "examples": ["Sabah kapıda kalabalık oluyor; herkes bekliyor.",
                          "Bir arkadaşımız düşen kalemini almak için sık sık eğiliyor."],
             "ask": "Şu an sınıfa bakınca kimin bir şeyle uğraştığını görüyorsun?", "svg": SVG["w3_gozlem"]},
            {"kind": "kavram", "no": 4, "name": "Problem Avcısı Soruları",
             "definition": "Fark ettiğin problemi dört soruyla anlatırsın: Kim zorlanıyor? Nerede? Ne zaman? Neden?",
             "examples": ["Kim: arka sıradakiler. Nerede: tahtanın alt satırı.",
                          "Ne zaman: öğretmen alta yazınca. Neden: öndeki arkadaşın başı kapatıyor."],
             "ask": "Sallanan sıra için bu dört soruyu cevaplayabilir misin?", "svg": SVG["w3_sorular"]},
            {"kind": "video", "title": "Mert Problem Avında",
             "note": "İzlerken bakın: Mert hangi problemleri fark ediyor, hangi soruları soruyor?",
             "ask": "Mert yerinden kalkmadan hangi problemleri fark etti?"},
            {"kind": "gorev", "no": 1, "title": "Sınıfta Problem Avı",
             "steps": ["Yerinden kalkmadan iki dakika sessizce sınıfı izle.",
                       "Kimin, nerede zorlandığını düşün.",
                       "Sırayla söyleyin; problemleri tahtaya yazalım.",
                       "Günlük hayattan bir problem de ekle: yol, ev, otobüs.",
                       "Hangisi en çok kişiyi zorluyor? Birlikte konuşalım."],
             "svg": SVG["w3_liste"],
             "note": "Problemi söylerken birini suçlamayalım: “Biri dağıtıyor” değil, “Çöp kutusu uzakta.”"},
            {"kind": "gorev", "no": 2, "title": "Paint'te Problemi Göster",
             "steps": ["Paint'i aç; listeden bir problem seç.",
                       "Problemin olduğu yeri basit şekillerle çiz.",
                       "Problemi kırmızı bir daireyle işaretle.",
                       "Kim, nerede, ne zaman, neden: dört cevabı yaz.",
                       "Kaydet ve arkadaşınla konuş: bu problem neden önemli?"],
             "svg": SVG["w3_paint"],
             "note": "Çözüm çizme; bugün yalnız problemi gösteriyoruz."},
            {"kind": "kontrol",
             "items": ["Tasarım odaklı düşünmenin beş adımını sırayla söyleyebiliyorum.",
                       "Sınıfta en az bir problem fark ettim.",
                       "Bir problemi kim, nerede, ne zaman ve neden sorularıyla anlattım.",
                       "Paint'te problemi çizip kırmızı daireyle gösterdim."],
             "extra": "Erken bitirdiysen: günlük hayattan bir problemi de aynı dört soruyla çiz."},
            {"kind": "gunluk",
             "question": "Okula gelirken yolda fark ettiğin bir problem var mı? Kimi zorluyor?",
             "closing": "Son söz: Problemi fark eden, çözümün yarısını bulmuştur."},
        ],
        "kahoot": {"title": "Oturum 3 - Problemi Fark Etmek", "count": 20, "url": "https://create.kahoot.it/creator/4c95a7b1-afa0-4be2-8c30-1179eee068dc"},
        "video": "assets/tasarim-3-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr03(svg, box, grid, HANDLE, _ust):
    s = _s03(svg, box, grid, HANDLE, _ust)
    return {"tasarim-3": {
        "title": "Problem Avı ve Paint'te Problemi Göster",
        "intro": "Bugün problem avcısısın: sınıfı dikkatle izleyecek, bir problemi Paint'te çizip dört soruyla anlatacaksın. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Gözlem yap",
             "d": "Yerinden kalkmadan iki dakika sessizce sınıfı izle. Kim bir şeyle uğraşıyor? Nerede bekleniyor, nerede zorlanılıyor?",
             "stuck": "Kendine bak: bugün seni ne zorladı? Sandalye, kalem, tahta, pencere?",
             "svg": s["gozlem"]},
            {"t": "Problemleri söyle",
             "d": "Sıra sana gelince fark ettiğin problemi söyle; tahtaya yazalım. Günlük hayattan da bir problem ekle.",
             "stuck": "Şöyle söyle: “... zorlanıyor, çünkü ...”",
             "svg": s["liste"]},
            {"t": "Paint'i aç",
             "d": "Başlat düğmesine bas, “paint” yaz ve Enter'a bas.",
             "stuck": "Paint açılmazsa parmak kaldır.",
             "svg": s["ac"]},
            {"t": "Problemi çiz",
             "d": "Listeden bir problem seç. Problemin olduğu yeri basit şekillerle çiz: tahta, sıra, insanlar.",
             "stuck": "İnsanı bir daire ve bir dikdörtgenle çizebilirsin.",
             "svg": s["ciz"]},
            {"t": "Kırmızı daire",
             "d": "Renklerden kırmızıyı seç, Boyut'tan kalın çizgiyi seç. Şekiller'den ovalle problemin olduğu yeri çevrele.",
             "stuck": "Oval içini kapatıyorsa Dolgu'yu “Dolgu yok” yap.",
             "svg": s["daire"]},
            {"t": "Kim? Nerede?",
             "d": "Metin aracıyla yanına yaz: “Kim? ...” ve “Nerede? ...”",
             "stuck": "Yazı rengini siyaha çevirmeyi unutma.",
             "svg": s["kim"]},
            {"t": "Ne zaman? Neden?",
             "d": "Altına iki satır daha yaz: “Ne zaman? ...” ve “Neden? ...”",
             "stuck": "Neden sorusunda birini suçlama; durumu anlat.",
             "svg": s["neden"]},
            {"t": "Başlık",
             "d": "Sayfanın üstüne kırmızıyla başlık yaz: “Problem: ...”",
             "stuck": "Başlık kısa olsun: dört beş kelime.",
             "svg": s["baslik"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta3-problem” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
            {"t": "Arkadaşınla konuş",
             "d": "Çizimini sıra arkadaşına göster. Bu problem kimi zorluyor, neden önemli, çözülmezse ne olur?",
             "stuck": "Arkadaşının problemi için de aynı soruları sor.",
             "svg": s["konus"]},
        ],
        "video": "assets/tasarim-3-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 4
_EMPATI04 = (["“Çantamı açar", "mısın?”"], ["“Herkese yük", "oluyorum.”"], ["tek elle", "yazıyor"], ["yorgun,", "biraz üzgün"])


def _alcili(x, yf, k=1.0, col="#111", lw=5):
    """Sağ kolu alçıda çöp adam."""
    bas = yf - 110 * k
    return (_insan(x, yf, k, col, lw)
            + f'<line x1="{x + 3 * k:.1f}" y1="{bas + 50.5 * k:.1f}" x2="{x + 26 * k:.1f}" y2="{bas + 45.5 * k:.1f}" stroke="#111" stroke-width="{13 * k:.1f}" stroke-linecap="round"/>'
            + f'<line x1="{x + 3 * k:.1f}" y1="{bas + 50.5 * k:.1f}" x2="{x + 26 * k:.1f}" y2="{bas + 45.5 * k:.1f}" stroke="#fff" stroke-width="{8 * k:.1f}" stroke-linecap="round"/>')


def _canta(x, y, k=1.0, lw=3):
    return (f'<rect x="{x}" y="{y}" width="{90 * k:.1f}" height="{70 * k:.1f}" rx="{10 * k:.1f}" fill="#fca5a5" stroke="#111" stroke-width="{lw}"/>'
            f'<line x1="{x + 8 * k:.1f}" y1="{y + 14 * k:.1f}" x2="{x + 82 * k:.1f}" y2="{y + 14 * k:.1f}" stroke="#111" stroke-width="{max(1, lw - 1)}" stroke-dasharray="{4 * k:.1f} {3 * k:.1f}"/>'
            f'<rect x="{x + 56 * k:.1f}" y="{y + 10 * k:.1f}" width="{8 * k:.1f}" height="{14 * k:.1f}" fill="#78716c"/>'
            f'<path d="M {x + 25 * k:.1f} {y} q {20 * k:.1f} {-26 * k:.1f} {40 * k:.1f} 0" fill="none" stroke="#111" stroke-width="{lw}"/>')


SVG["w4_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kolu alçıda biri çantasını tek elle açmaya çalışıyor">'
    + _alcili(110, 215, 1.2) + _canta(200, 130, 1.0)
    + _balon(280, 20, 180, 75, 250, 120) + _t(370, 52, "Tek elle", 15, "#111", True) + _t(370, 74, "açılmıyor!", 15, "#dc2626", True)
    + '</svg>')

SVG["w4_empati"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Empati: kendini başkasının yerine koymak">'
    + _insan(110, 200, 1.1) + _alcili(330, 200, 1.1, "#7d746a")
    + _ok(160, 120, 280, 120, "#b45309", 4) + _t(220, 105, "onun yerine geç", 13, "#b45309", True)
    + _t(220, 220, "o ne hissediyor?", 14, "#111", True)
    + '</svg>')

SVG["w4_kullanici"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kullanıcı: ürünü kullanacak kişi">'
    + _insan(90, 200, 1.1, "#7d746a") + _t(90, 222, "dede", 14, "#111", True)
    + '<rect x="160" y="70" width="80" height="120" rx="10" fill="#111"/>'
    + "".join(f'<rect x="{170 + (i % 3) * 22}" y="{82 + (i // 3) * 26}" width="18" height="20" rx="3" fill="#fef3c7"/>' for i in range(12))
    + _t(200, 210, "büyük tuşlar", 13, "#16a34a", True)
    + _t(350, 90, "Tasarımcı kendisi için", 14, "#111", True) + _t(350, 112, "değil, kullanıcı için", 14, "#111", True)
    + _t(350, 134, "tasarlar.", 14, "#111", True)
    + '</svg>')

SVG["w4_harita"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Empati haritası: söylüyor, düşünüyor, yapıyor, hissediyor">'
    + _empati_harita(15, 10, 440, 210, _EMPATI04, 13, 15)
    + '</svg>')

SVG["w4_soru"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Açık uçlu soru sormak">'
    + '<rect x="15" y="25" width="205" height="110" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/>'
    + _t(117, 60, "Zor mu?", 18, "#dc2626", True) + _t(117, 90, "cevap: evet / hayır", 12, "#7d746a") + _t(117, 115, "az şey öğreniriz", 12, "#7d746a")
    + '<rect x="250" y="25" width="205" height="110" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/>'
    + _t(352, 55, "En çok neyi yaparken", 13, "#16a34a", True) + _t(352, 75, "zorlanıyorsun?", 13, "#16a34a", True)
    + _t(352, 110, "çok şey öğreniriz", 12, "#7d746a")
    + _t(235, 180, "sor, sonra sözünü kesmeden dinle", 14, "#111", True)
    + '</svg>')

SVG["w4_drama"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir gün onun yerinde olsaydım: durum kartları">'
    + "".join(f'<rect x="{15 + i * 152}" y="30" width="135" height="90" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>'
              + _t(82 + i * 152, 70, a, 13, "#111", True) + _t(82 + i * 152, 92, b, 13, "#111", True)
              for i, (a, b) in enumerate((("kolu alçıda", "bir arkadaş"), ("gözlüğünü", "unutan biri"), ("okula yeni", "gelen öğrenci"))))
    + _t(235, 160, "Bir gönüllü canlandırır,", 15, "#111", True) + _t(235, 185, "sınıf haritayı doldurur.", 15, "#111", True)
    + '</svg>')

SVG["w4_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: empati haritası">'
    + _paint(15, 10, 440, 210, "metin", "empati - Paint")
    + _empati_harita(30, 72, 410, 140, _EMPATI04, 9, 11)
    + '</svg>')


def _s04(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    X0, Y0, W, H = 40, 95, 560, 225
    cizgi = (f'<line x1="{X0 + W / 2}" y1="{Y0}" x2="{X0 + W / 2}" y2="{Y0 + H}" stroke="#111" stroke-width="4"/>'
             f'<line x1="{X0}" y1="{Y0 + H / 2}" x2="{X0 + W}" y2="{Y0 + H / 2}" stroke="#111" stroke-width="4"/>')
    bas = (_t(X0 + 12, Y0 + 26, "Söylüyor", 18, "#2563eb", True, "start") + _t(X0 + W - 12, Y0 + 26, "Düşünüyor", 18, "#7c3aed", True, "end")
           + _t(X0 + 12, Y0 + H / 2 + 26, "Yapıyor", 18, "#16a34a", True, "start") + _t(X0 + W - 12, Y0 + H / 2 + 26, "Hissediyor", 18, "#dc2626", True, "end"))
    balon = _balon(X0 + 20, Y0 + 36, 200, 50, X0 + 30, Y0 + 104, "#2563eb", 3) + _t(X0 + 120, Y0 + 68, "“Çantamı açar mısın?”", 14, "#111", True)
    return {
        "durum": svg("".join(f'<rect x="{25 + i * 200}" y="50" width="180" height="120" rx="12" fill="#fef3c7" stroke="#b45309" stroke-width="4"/>'
                             + _t(115 + i * 200, 100, a, 19, "#111", True) + _t(115 + i * 200, 130, b, 19, "#111", True)
                             for i, (a, b) in enumerate((("kolu alçıda", "bir arkadaş"), ("gözlüğünü", "unutan biri"), ("okula yeni", "gelen öğrenci"))))
                     + _t(320, 230, "Öğretmen bir kart okur, bir gönüllü canlandırır.", 18, "#7d746a"), alt="Durum kartları"),
        "harita": svg(_empati_harita(40, 20, 560, 300, _EMPATI04, 17, 20), alt="Empati haritası tahtada"),
        "tekel": svg('<rect x="40" y="60" width="250" height="200" rx="14" fill="#fef3c7" stroke="#111" stroke-width="4"/>' +
                     _t(165, 120, "bir elin", 22, "#111", True) + _t(165, 152, "arkanda", 22, "#111", True) +
                     _t(165, 210, "Paint'i aç, adını yaz", 17, "#b45309", True) +
                     _kronometre(470, 160, 70, "kaç sn?", 5), alt="Tek elle deneyim"),
        "his": svg(_insan(150, 310) + _insan(470, 310, 1.0, "#7d746a") + _balon(155, 25, 340, 110, 168, 165) +
                   _t(325, 62, "Tek elle nasıl hissettin?", 18, "#111", True) + _t(325, 90, "En çok neyi zorlandın?", 18, "#111", True) +
                   _t(325, 118, "yavaş, sinir bozucu...", 15, "#b45309", True), alt="Nasıl hissettin?"),
        "bol": svg(P("sekil") + cizgi + _t(470, 300, "Shift ile dümdüz çizgi", 16, "#c2410c", True), alt="Sayfayı dörde bölmek"),
        "basliklar": svg(P("metin") + cizgi + bas, alt="Başlıklar"),
        "balon": svg(P("sekil") + cizgi + bas + balon, alt="Konuşma balonu"),
        "doldur": svg(P("metin") + cizgi + bas + balon +
                      _t(X0 + W - 12, Y0 + 60, "“Herkese yük oluyorum.”", 14, "#111", False, "end") +
                      _t(X0 + 12, Y0 + H / 2 + 60, "tek elle yazıyor", 14, "#111", False, "start") +
                      _t(X0 + W - 12, Y0 + H / 2 + 60, "yorgun, biraz üzgün", 14, "#111", False, "end"), alt="Haritayı doldurmak"),
        "kaydet": _kaydet(svg, "hafta4-empati"),
        "soru": svg('<rect x="60" y="60" width="520" height="120" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>' +
                    _t(320, 105, "Benim sorum:", 20, "#16a34a", True) + _t(320, 145, "“En çok neyi yaparken zorlanıyorsun?”", 20, "#111", True) +
                    _t(320, 240, "Evet/hayır ile cevaplanmayan bir soru yaz.", 18, "#7d746a"), alt="Açık uçlu soru"),
    }


def _ses04():
    return {"tasarim-4": {
        "course": "tasarim", "no": 4,
        "title": "Empati Kurmak: Başkasının Ayakkabılarıyla Yürümek",
        "aim": "Empatiyi kendini başkasının yerine koyup onun ne hissettiğini anlamak olarak açıklamak; tasarımcının kendisi için "
               "değil kullanıcı için tasarladığını fark etmek, empati haritası hazırlamak ve kullanıcıya açık uçlu sorular sormak.",
        "tool": "Paint",
        "uyarlama": "Malzeme gerektiren eldivenle iğne alma deneyi yerine bilgisayarda tek elle çalışma deneyimi yapılır. Yıllık "
                    "plandaki Mentimeter yerine empati haritası tahtada ve Paint'te hazırlanır; hesap ve internet gerekmez.",
        "backup": "Bilgisayarlar açılmazsa tek elle deneyim tahtaya adını yazarak yapılır; empati haritası tahtada doldurulur.",
        "notebook": {
            "kazanim": "Empatinin ne olduğunu açıklar. Bir kullanıcının ne söylediğini, düşündüğünü, yaptığını ve hissettiğini empati "
                       "haritasıyla gösterir.",
            "etkinlik": "“Bir Gün Onun Yerinde Olsaydım” canlandırmasıyla empati konuşuldu ve empati haritası tahtada dolduruldu. "
                        "Öğrenciler bilgisayarı tek elle kullanmayı denedi, Paint'te kolu alçıdaki bir arkadaş için empati haritası hazırladı.",
        },
        "yol": ("4. yılda projesine kullanıcısını tanıyarak başlayacak. Bugün başkasının yerine kendini koymayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Bir gün sağ elini kullanamasaydın?",
             "lead": "Kolu alçıda olan bir arkadaşımız çantasının fermuarını tek elle açmaya çalışıyor. Kalemini düşürüyor, defteri kayıyor.",
             "question": "Onun yerinde olsaydın gün içinde en çok neyi yaparken zorlanırdın?",
             "link": "Geçen hafta problemleri fark ettik. Bir problemi gerçekten anlamak için onu yaşayan kişinin yerine geçmemiz gerekir.",
             "svg": SVG["w4_acilis"]},
            {"kind": "kavram", "no": 1, "name": "Empati",
             "definition": "Empati, kendini başkasının yerine koyup onun ne hissettiğini ve neden zorlandığını anlamaya çalışmaktır. "
                           "“Başkasının ayakkabılarıyla yürümek” de denir.",
             "examples": ["Kolu alçıda olan arkadaşımız çantasını tek elle açamıyor; biz iki elle hiç düşünmüyoruz.",
                          "Okula yeni gelen bir öğrenci ilk gün kimseyi tanımıyor; kendini yalnız hissedebilir."],
             "ask": "En son ne zaman birinin ne hissettiğini anlamaya çalıştın?", "svg": SVG["w4_empati"]},
            {"kind": "kavram", "no": 2, "name": "Kullanıcı",
             "definition": "Kullanıcı, bir ürünü kullanacak kişidir. Tasarımcı kendisi için değil, kullanıcı için tasarlar; kendisine "
                           "kolay gelen şey kullanıcıya zor gelebilir.",
             "examples": ["Yaşlı bir dedenin telefonunun tuşları büyük ve yazıları net olmalı.",
                          "Küçük bir çocuğun bardağı düşünce kırılmamalı."],
             "ask": "Okul çantası tasarlasaydın kullanıcın kim olurdu?", "svg": SVG["w4_kullanici"]},
            {"kind": "kavram", "no": 3, "name": "Empati Haritası",
             "definition": "Empati haritası, kullanıcıyı dört soruyla anlamamızı sağlar: Ne söylüyor? Ne düşünüyor? Ne yapıyor? Ne "
                           "hissediyor? Ortada kullanıcı vardır.",
             "examples": ["Söylüyor: “Çantamı açar mısın?” Düşünüyor: “Herkese yük oluyorum.”",
                          "Yapıyor: tek elle yazıyor. Hissediyor: yorgun, biraz üzgün."],
             "ask": "Söylediği ile düşündüğü neden farklı olabilir?", "svg": SVG["w4_harita"]},
            {"kind": "kavram", "no": 4, "name": "Sormak ve Dinlemek",
             "definition": "Kullanıcıyı anlamak için sorular sorar ve sözünü kesmeden dinleriz. “Evet” ya da “hayır” ile cevaplanmayan "
                           "açık uçlu sorular daha çok şey öğretir.",
             "examples": ["“Zor mu?” yerine “En çok neyi yaparken zorlanıyorsun?”",
                          "“Bunu sever misin?” yerine “Bunu kullanırken neler oluyor?”"],
             "ask": "Kolu alçıdaki arkadaşına hangi açık uçlu soruyu sorardın?", "svg": SVG["w4_soru"]},
            {"kind": "video", "title": "Mert'in Alçılı Günü",
             "note": "İzlerken bakın: Mert tek elle neleri yapamıyor, Elif ona nasıl bir soru soruyor?",
             "ask": "Elif, Mert'e “zor mu?” yerine ne sordu?"},
            {"kind": "gorev", "no": 1, "title": "Bir Gün Onun Yerinde Olsaydım",
             "steps": ["Öğretmen bir durum kartı okur.",
                       "Bir gönüllü o kişiyi canlandırır: sabah, okul, ders.",
                       "Sınıf olarak empati haritasını tahtada dolduralım.",
                       "Söylediği ile hissettiği farklı mı? Konuşalım."],
             "svg": SVG["w4_drama"],
             "note": "Canlandırırken kimseyle alay etmiyoruz; amaç onu anlamak."},
            {"kind": "gorev", "no": 2, "title": "Tek Elle Deneyim ve Paint'te Empati Haritası",
             "steps": ["Bir elini arkana koy; Paint'i aç ve adını yaz.",
                       "Nasıl hissettiğini arkadaşınla konuş.",
                       "İki elinle Paint'te sayfayı dört bölmeye ayır.",
                       "Söylüyor, Düşünüyor, Yapıyor, Hissediyor yaz ve doldur.",
                       "Kullanıcıya soracağın açık uçlu bir soru yaz; kaydet."],
             "svg": SVG["w4_paint"],
             "note": "Haritayı kolu alçıdaki arkadaş için ya da canlandırılan başka bir kişi için yapabilirsin."},
            {"kind": "kontrol",
             "items": ["Empatinin ne olduğunu kendi cümlemle söyleyebiliyorum.",
                       "Tasarımcının kullanıcı için tasarladığını anlatabiliyorum.",
                       "Bilgisayarı tek elle kullanmayı denedim ve nasıl hissettiğimi anlattım.",
                       "Paint'te dört bölmeli bir empati haritası hazırladım."],
             "extra": "Erken bitirdiysen: aynı kişi için “Ne görüyor?” diye beşinci bir bölme ekle."},
            {"kind": "gunluk",
             "question": "Ailende ya da çevrende hangi kişinin yerine bir gün geçmek isterdin? Neyi anlamak için?",
             "closing": "Son söz: Önce anla, sonra tasarla."},
        ],
        "kahoot": {"title": "Oturum 4 - Empati Kurmak", "count": 20, "url": "https://create.kahoot.it/creator/6e93daf1-47ff-4c24-aebe-321e0c740ce2"},
        "video": "assets/tasarim-4-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr04(svg, box, grid, HANDLE, _ust):
    s = _s04(svg, box, grid, HANDLE, _ust)
    return {"tasarim-4": {
        "title": "Tek Elle Deneyim ve Empati Haritası",
        "intro": "Bugün başkasının yerine geçecek, bilgisayarı tek elle kullanmayı deneyecek ve Paint'te bir empati haritası "
                 "hazırlayacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Durumu dinle",
             "d": "Öğretmenin okuduğu durum kartını dinle: kolu alçıda bir arkadaş, gözlüğünü unutan biri ya da okula yeni gelen bir öğrenci. "
                  "Bir gönüllü o kişiyi canlandırır.",
             "stuck": "Gözlerini kapat ve o kişinin sabahını düşün: kalkıyor, giyiniyor, okula geliyor...",
             "svg": s["durum"]},
            {"t": "Haritayı birlikte doldur",
             "d": "Tahtadaki empati haritası için fikir söyle: O kişi ne söylüyor, ne düşünüyor, ne yapıyor, ne hissediyor?",
             "stuck": "Hissediyor bölmesine duygu yaz: üzgün, yorgun, utanmış, sinirli, mutlu.",
             "svg": s["harita"]},
            {"t": "Tek elle dene",
             "d": "Yazmak için kullandığın elini arkana koy. Diğer elinle Paint'i aç ve Metin aracıyla adını yaz. Ne kadar sürdü?",
             "stuck": "Acele etme; zorlandığın anları aklında tut.",
             "svg": s["tekel"]},
            {"t": "Nasıl hissettin?",
             "d": "Sıra arkadaşınla konuş: Tek elle en çok neyi zorlandın? Nasıl hissettin? Kolu alçıdaki biri her gün böyle mi yaşıyor?",
             "stuck": "“En çok ... zorlandım, çünkü ...” diye başla.",
             "svg": s["his"]},
            {"t": "Sayfayı dörde böl",
             "d": "Şimdi iki elini kullan. Yeni bir sayfada Şekiller'den çizgiyi seç; Shift basılıyken biri dikey biri yatay iki çizgi çiz.",
             "stuck": "Shift basılı tutarsan çizgi dümdüz olur.",
             "svg": s["bol"]},
            {"t": "Başlıkları yaz",
             "d": "Metin aracıyla dört köşeye yaz: Söylüyor, Düşünüyor, Yapıyor, Hissediyor. Her birini farklı renkle yazabilirsin.",
             "stuck": "Yazmadan önce rengi seç, sonra tuvale tıkla.",
             "svg": s["basliklar"]},
            {"t": "Konuşma balonu",
             "d": "Şekiller'den konuşma balonunu seç ve Söylüyor bölmesine çiz. İçine kullanıcının söylediği bir cümleyi yaz.",
             "stuck": "Balonun içine yazı sığmazsa balonu biraz büyük çiz.",
             "svg": s["balon"]},
            {"t": "Diğerlerini doldur",
             "d": "Düşünüyor, Yapıyor ve Hissediyor bölmelerine de birer kısa not yaz.",
             "stuck": "Düşündüğü, bazen söylemediği şeydir: “Herkese yük oluyorum.”",
             "svg": s["doldur"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta4-empati” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
            {"t": "Bir soru yaz",
             "d": "Bu kullanıcıya soracağın açık uçlu bir soru düşün ve arkadaşına söyle. Evet ya da hayır ile cevaplanmasın.",
             "stuck": "Soruyu “Ne, nasıl, neden, en çok” gibi kelimelerle başlat.",
             "svg": s["soru"]},
        ],
        "video": "assets/tasarim-4-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 5
_FIKIR05 = {
    "Mekanik": ("#fde68a", (("yatağı", "sallar"), ("yorganı", "çeker"), ("yüze su", "püskürtür"))),
    "Dijital": ("#bfdbfe", (("matematik", "sorusu sorar"), ("kalkınca", "susan halı"), ("ışıkları", "yakar"))),
    "Eğlenceli": ("#fbcfe8", (("odada", "kaçar"), ("dans edince", "susar"), ("kahvaltı", "kokusu yayar"))),
}
_KURAL05 = (("Eleştirmek", "yasak", "#fecaca"), ("Çılgın fikir", "serbest", "#fde68a"),
            ("Ne kadar çok,", "o kadar iyi", "#bbf7d0"), ("Fikirleri", "birleştir", "#bfdbfe"))


def _not(x, y, s, renk="#fde68a", satir=(), size=14, lw=3, yildiz=False):
    """Kare yapışkan not: sağ alt köşesi kıvrık, içinde iki satır yazı."""
    k = s / 10
    d = (f'<path d="M {x} {y} L {x + s} {y} L {x + s} {y + s - 2 * k:.1f} L {x + s - 2 * k:.1f} {y + s} L {x} {y + s} Z" '
         f'fill="{renk}" stroke="#111" stroke-width="{lw}"/>'
         f'<path d="M {x + s} {y + s - 2 * k:.1f} L {x + s - 2 * k:.1f} {y + s - 2 * k:.1f} L {x + s - 2 * k:.1f} {y + s}" '
         f'fill="none" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')
    n = len(satir)
    for i, t in enumerate(satir):
        d += _t(round(x + s / 2, 1), round(y + s / 2 + (i - (n - 1) / 2) * size * 1.25 + size * 0.35, 1), t, size, "#111", True)
    if yildiz:
        d += _t(round(x + s - 1.6 * k, 1), round(y + 2.4 * k, 1), "★", round(3 * k, 1), "#dc2626", True)
    return d


def _kanatli(x, y, k=1.0, lw=4):
    """Kanatlı ayakkabı: (x, y) tabanın sol ucu."""
    s = (f'<path d="M {x} {y} L {x + 150 * k:.1f} {y} Q {x + 170 * k:.1f} {y - 4 * k:.1f} {x + 165 * k:.1f} {y - 22 * k:.1f} '
         f'Q {x + 150 * k:.1f} {y - 38 * k:.1f} {x + 100 * k:.1f} {y - 44 * k:.1f} L {x + 70 * k:.1f} {y - 70 * k:.1f} '
         f'L {x + 18 * k:.1f} {y - 70 * k:.1f} Q {x + 4 * k:.1f} {y - 40 * k:.1f} {x} {y} Z" fill="#fca5a5" stroke="#111" stroke-width="{lw}"/>'
         f'<line x1="{x}" y1="{y - 8 * k:.1f}" x2="{x + 160 * k:.1f}" y2="{y - 8 * k:.1f}" stroke="#111" stroke-width="{lw}"/>')
    for i in range(3):
        s += (f'<path d="M {x + 30 * k:.1f} {y - (50 - i * 8) * k:.1f} Q {x - (25 + i * 8) * k:.1f} {y - (95 - i * 22) * k:.1f} '
              f'{x - (55 - i * 6) * k:.1f} {y - (80 - i * 24) * k:.1f} Q {x - 10 * k:.1f} {y - (55 - i * 10) * k:.1f} {x + 30 * k:.1f} {y - (40 - i * 8) * k:.1f} Z" '
              f'fill="#fff" stroke="#111" stroke-width="{max(1.5, lw - 1)}"/>')
    return s


def _bulut(cx, cy, k=1.0, lw=4, fill="#e0f2fe"):
    return (f'<path d="M {cx - 90 * k:.1f} {cy + 30 * k:.1f} Q {cx - 120 * k:.1f} {cy - 5 * k:.1f} {cx - 75 * k:.1f} {cy - 20 * k:.1f} '
            f'Q {cx - 60 * k:.1f} {cy - 60 * k:.1f} {cx - 15 * k:.1f} {cy - 45 * k:.1f} Q {cx + 20 * k:.1f} {cy - 75 * k:.1f} {cx + 50 * k:.1f} {cy - 35 * k:.1f} '
            f'Q {cx + 105 * k:.1f} {cy - 35 * k:.1f} {cx + 95 * k:.1f} {cy + 5 * k:.1f} Q {cx + 120 * k:.1f} {cy + 30 * k:.1f} {cx + 85 * k:.1f} {cy + 30 * k:.1f} Z" '
            f'fill="{fill}" stroke="#111" stroke-width="{lw}"/>')


def _ampul(cx, cy, r=14, lw=3):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fde047" stroke="#111" stroke-width="{lw}"/>'
            f'<rect x="{cx - r * 0.45:.1f}" y="{cy + r * 0.85:.1f}" width="{r * 0.9:.1f}" height="{r * 0.6:.1f}" fill="#a8a29e" stroke="#111" stroke-width="{max(1, lw - 1)}"/>')


def _gruplar05(x, y, w, s, size, bas_size, lw=3, yan=False, sec=((0, 1), (0, 1), (0, 1))):
    """Üç sütun: Mekanik / Dijital / Eğlenceli başlıkları ve altlarında birer çift not."""
    g = w / 3
    out = ""
    for i, (ad, (renk, fikir)) in enumerate(_FIKIR05.items()):
        cx = x + g * i + g / 2
        out += _t(round(cx, 1), y + bas_size, ad, bas_size, "#111", True)
        for j, f in enumerate(sec[i]):
            if yan:
                nx, ny = cx - s - 3 + j * (s + 6), y + bas_size * 1.6
            else:
                nx, ny = cx - s / 2, y + bas_size * 1.6 + j * (s + 8)
            out += _not(round(nx, 1), round(ny, 1), s, renk, fikir[f], size, lw)
    return out


SVG["w5_ayakkabi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Uçan ayakkabı: kanatlı bir ayakkabı ve fikirler">'
    + _kanatli(90, 190, 1.0)
    + _balon(270, 15, 190, 50, 250, 95, "#16a34a", 3) + _t(365, 46, "Su birikintisi geç!", 14, "#111", True)
    + _balon(270, 85, 190, 50, 250, 140, "#16a34a", 3) + _t(365, 116, "Merdiven çıkmaz!", 14, "#111", True)
    + _t(330, 218, "“olmaz” demek yasak", 17, "#dc2626", True)
    + '</svg>')

SVG["w5_firtina"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Beyin fırtınası: bir bulut ve ondan yağan fikirler">'
    + _bulut(235, 80, 1.3)
    + _t(235, 85, "beyin fırtınası", 17, "#111", True)
    + "".join(_ampul(120 + i * 58, 160 + (i % 2) * 22, 12) for i in range(5))
    + _t(235, 222, "kısa sürede, yargılamadan, çok fikir", 14, "#7d746a", True)
    + '</svg>')

SVG["w5_nicelik"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Çok sayıda fikirden bir iyi fikir çıkar">'
    + "".join(_not(20 + (i % 4) * 58, 22 + (i // 4) * 62, 48, ("#fde68a", "#bfdbfe", "#fbcfe8")[i % 3]) for i in range(12))
    + _ok(255, 115, 320, 115, "#16a34a", 5)
    + _not(335, 55, 115, "#bbf7d0", ("iyi", "fikir"), 17, 4, True)
    + _t(120, 220, "12 fikir", 15, "#111", True) + _t(392, 200, "içinden çıkar", 14, "#7d746a", True)
    + '</svg>')

SVG["w5_kurallar"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Beyin fırtınasının dört altın kuralı">'
    + "".join(_not(12 + i * 114, 40, 104, r, (a, b), 13, 3) + _t(64 + i * 114, 30, str(i + 1), 18, "#b45309", True)
              for i, (a, b, r) in enumerate(_KURAL05))
    + _t(235, 190, "“Olmaz” yerine “Evet, ve...” de.", 16, "#16a34a", True)
    + '</svg>')

SVG["w5_grup"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Fikirleri Mekanik, Dijital ve Eğlenceli diye gruplamak">'
    + _gruplar05(10, 4, 450, 92, 11, 16)
    + '</svg>')

SVG["w5_tahta"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tahtada fikir listesi">'
    + '<rect x="15" y="10" width="440" height="210" rx="6" fill="#14532d" stroke="#111" stroke-width="4"/>'
    + _t(235, 38, "Okula geç kalmayı engelleyen çılgın alarm", 14, "#fde68a", True)
    + "".join(_t(40 + (i // 4) * 210, 72 + (i % 4) * 34, f"{i + 1}. {a} {b}", 13, "#f5f5f4", False, "start")
              for i, (a, b) in enumerate(_FIKIR05["Mekanik"][1] + _FIKIR05["Dijital"][1][:2] + _FIKIR05["Eğlenceli"][1]))
    + _kronometre(432, 202, 13, "", 3)
    + '</svg>')

SVG["w5_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: dijital yapışkan notlar">'
    + _paint(15, 10, 440, 210, "kova", "fikirler - Paint")
    + _gruplar05(30, 80, 410, 60, 8, 12, 2, True, ((0, 1), (2, 1), (0, 1)))
    + '</svg>')


def _s05(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    dik = '<rect x="80" y="120" width="140" height="140" fill="none" stroke="#111" stroke-width="4"/>'
    sari = _not(80, 120, 140, "#fde68a")
    yazili = _not(80, 120, 140, "#fde68a", ("yatağı", "sallar"), 22)
    return {
        "kurallar": svg("".join(_not(20 + i * 152, 60, 140, r, (a, b), 18, 4) + _t(90 + i * 152, 48, str(i + 1), 24, "#b45309", True)
                                for i, (a, b, r) in enumerate(_KURAL05))
                        + _t(320, 265, "“Olmaz” yerine “Evet, ve...” de.", 22, "#16a34a", True), alt="Dört altın kural"),
        "problem": svg(f'<circle cx="88" cy="88" r="26" fill="#fde047" stroke="#111" stroke-width="5"/><circle cx="192" cy="88" r="26" fill="#fde047" stroke="#111" stroke-width="5"/>'
                       + '<line x1="95" y1="232" x2="78" y2="258" stroke="#111" stroke-width="7"/><line x1="185" y1="232" x2="202" y2="258" stroke="#111" stroke-width="7"/>'
                       + _saat(140, 160, 80, "", "#111", 6)
                       + '<rect x="260" y="70" width="350" height="170" rx="14" fill="#fef3c7" stroke="#b45309" stroke-width="4"/>'
                       + _t(435, 120, "Okula geç kalmayı", 22, "#111", True) + _t(435, 152, "engelleyen", 22, "#111", True)
                       + _t(435, 184, "çılgın bir alarm", 22, "#dc2626", True)
                       + _t(435, 218, "5 dakika · çok fikir", 16, "#7d746a", True), alt="Problem"),
        "tahta": svg('<rect x="30" y="20" width="580" height="290" rx="8" fill="#14532d" stroke="#111" stroke-width="5"/>'
                     + _t(320, 58, "Çılgın alarm fikirleri", 22, "#fde68a", True)
                     + "".join(_t(60 + (i // 4) * 290, 100 + (i % 4) * 46, f"{i + 1}. {a} {b}", 19, "#f5f5f4", False, "start")
                               for i, (a, b) in enumerate(_FIKIR05["Mekanik"][1] + _FIKIR05["Dijital"][1] + _FIKIR05["Eğlenceli"][1][:2]))
                     , alt="Tahtaya fikir söylemek"),
        "dikdortgen": svg(P("sekil") + dik + _t(430, 190, "Dikdörtgen + Shift", 20, "#c2410c", True)
                          + _t(430, 220, "= kare not", 18, "#7d746a", True), alt="Kare çizmek"),
        "boya": svg(P("kova") + sari + _t(430, 190, "Kova + sarı", 20, "#c2410c", True)
                    + _t(430, 220, "karenin içine tıkla", 18, "#7d746a", True), alt="Notu boyamak"),
        "yaz": svg(P("metin") + yazili + _t(430, 190, "Metin aracı", 20, "#c2410c", True)
                   + _t(430, 220, "fikrini kısaca yaz", 18, "#7d746a", True), alt="Fikri yazmak"),
        "cogalt": svg(P("sec") + yazili
                      + '<rect x="72" y="112" width="156" height="156" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 5"/>'
                      + _not(270, 120, 140, "#fde68a") + _not(440, 120, 140, "#bfdbfe")
                      + _t(320, 305, "Seç → Ctrl+C → Ctrl+V → sürükle", 19, "#c2410c", True), alt="Notu çoğaltmak"),
        "grupla": svg(P("metin") + _gruplar05(40, 104, 560, 85, 11, 18, 3, True, ((0, 1), (2, 1), (0, 1)))
                      + _t(320, 290, "sarı = Mekanik · mavi = Dijital · pembe = Eğlenceli", 17, "#7d746a", True), alt="Notları gruplamak"),
        "birlestir": svg(P("sekil") + _not(50, 140, 120, "#bfdbfe", ("kalkınca", "susan halı"), 14)
                         + _t(200, 210, "+", 40, "#111", True) + _not(230, 140, 120, "#fbcfe8", ("odada", "kaçar"), 14)
                         + _ok(365, 200, 410, 200, "#16a34a", 5)
                         + _not(425, 120, 160, "#bbf7d0", ("kaçar, halıya", "basınca susar"), 15, 3, True), alt="Fikirleri birleştirmek"),
        "kaydet": _kaydet(svg, "hafta5-fikirler"),
    }


def _ses05():
    return {"tasarim-5": {
        "course": "tasarim", "no": 5,
        "title": "Beyin Fırtınası: Çılgın Fikirler Dünyası",
        "aim": "Beyin fırtınasını kısa sürede, yargılamadan çok sayıda fikir üretmek olarak açıklamak; dört altın kurala uyarak "
               "bir probleme fikir üretmek, fikirleri birleştirmek ve benzer fikirleri gruplamak.",
        "tool": "Paint",
        "uyarlama": "Yıllık plandaki Post-it Fırtınası yerine fikirler tahtaya yazılır ve tahtada gruplanır. Bilgisayar görevinde "
                    "hesap ve internet gerektiren Padlet yerine Paint'te dijital yapışkan notlar hazırlanır; Padlet istenirse "
                    "yalnız tanıtım olarak gösterilebilir.",
        "backup": "Bilgisayarlar açılmazsa öğrenciler fikirlerini defterlerine kare notlar çizerek yazar ve renkli kalemle gruplar.",
        "notebook": {
            "kazanim": "Beyin fırtınasının kurallarını açıklar. Bir probleme yargılamadan çok sayıda fikir üretir ve fikirleri gruplar.",
            "etkinlik": "“Uçan Ayakkabı” ısınmasıyla beyin fırtınasının dört altın kuralı konuşuldu. “Okula geç kalmayı engelleyen "
                        "çılgın alarm” için fikirler tahtaya yazılıp Mekanik, Dijital ve Eğlenceli diye gruplandı. Öğrenciler "
                        "Paint'te fikirlerini dijital yapışkan notlara yazdı.",
        },
        "yol": ("4. yılda projesine çok sayıda fikirle başlayacak. Bugün fikir üretmenin kurallarını öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Uçabilen bir ayakkabı olsaydı?",
             "lead": "Bir ayakkabı düşünün, kanatları var ve uçabiliyor. Bu ayakkabı ne işe yarardı? Bugün bir kural var: “olmaz” "
                     "kelimesi yasak.",
             "question": "Uçan ayakkabı ne işe yarardı? Aklınıza ilk gelen en çılgın şeyi söyleyin.",
             "link": "Geçen hafta kullanıcıyı anlamayı öğrendik. Kullanıcıyı anlayınca sıra ona çözümler bulmaya gelir; bunun için "
                     "önce bol bol fikir üretmemiz gerekir.",
             "svg": SVG["w5_ayakkabi"]},
            {"kind": "kavram", "no": 1, "name": "Beyin Fırtınası",
             "definition": "Beyin fırtınası, bir problem için kısa sürede, birbirimizi yargılamadan olabildiğince çok fikir "
                           "üretmektir. Fikirler bir fırtına gibi peş peşe gelir.",
             "examples": ["Sınıf beş dakikada “okula geç kalmamak” için on iki fikir buldu.",
                          "Bir şirket yeni bir ürün için toplantıda yüz fikir yazar, sonra en iyilerini seçer."],
             "ask": "Tek başına mı, arkadaşlarınla mı daha çok fikir bulursun? Neden?", "svg": SVG["w5_firtina"]},
            {"kind": "kavram", "no": 2, "name": "Önce Çok Fikir",
             "definition": "Beyin fırtınasında fikirlerin sayısı önemlidir. Ne kadar çok fikir üretirsek içinden iyi bir fikir "
                           "çıkma ihtimali o kadar artar. Seçmeyi sonraya bırakırız.",
             "examples": ["Bir balıkçı tek oltayla değil, geniş bir ağla daha çok balık yakalar.",
                          "Ressam ilk çizimde durmaz; çok eskiz yapar, en güzelini seçer."],
             "ask": "İlk aklına gelen fikir her zaman en iyisi midir?", "svg": SVG["w5_nicelik"]},
            {"kind": "kavram", "no": 3, "name": "Dört Altın Kural",
             "definition": "1. Eleştirmek yasak. 2. Çılgın fikirler serbest. 3. Ne kadar çok fikir, o kadar iyi. 4. Fikirleri "
                           "birleştir; arkadaşının fikrine “Evet, ve...” diye ekle.",
             "examples": ["“Yatağı sallayan alarm” fikrine “Evet, ve kalkınca durur” diye eklemek.",
                          "“Bu saçma” demek yerine “Bunu nasıl yapabiliriz?” diye sormak."],
             "ask": "Biri fikrine “olmaz” deseydi ne hissederdin?", "svg": SVG["w5_kurallar"]},
            {"kind": "kavram", "no": 4, "name": "Fikirleri Gruplamak",
             "definition": "Fikirler çoğalınca benzer olanları bir araya koyarız. Böylece hangi tür fikirlerimizin çok, hangisinin "
                           "az olduğunu görürüz.",
             "examples": ["Mekanik: yatağı sallayan alarm. Dijital: matematik sorusu soran alarm.",
                          "Eğlenceli: dans edince susan alarm."],
             "ask": "Bir fikir iki gruba birden girebilir mi?", "svg": SVG["w5_grup"]},
            {"kind": "video", "title": "Can'ın Alarm Sorunu",
             "note": "İzlerken bakın: Sınıf hangi kuralları uyguluyor, hangi iki fikir birleşiyor?",
             "ask": "Hangi iki fikir birleşti ve ortaya ne çıktı?"},
            {"kind": "gorev", "no": 1, "title": "Tahtada Fikir Fırtınası",
             "steps": ["Problem: Okula geç kalmayı engelleyen çılgın bir alarm.",
                       "Beş dakika boyunca herkes fikir söyler, öğretmen tahtaya yazar.",
                       "“Olmaz” yasak; arkadaşının fikrine “Evet, ve...” diye ekle.",
                       "Fikirleri Mekanik, Dijital ve Eğlenceli diye gruplayalım."],
             "svg": SVG["w5_tahta"],
             "note": "Fikirleri yazarken hiçbirini silmiyoruz; en çılgın fikir de listeye girer."},
            {"kind": "gorev", "no": 2, "title": "Paint'te Dijital Yapışkan Notlar",
             "steps": ["Paint'te bir kare çiz ve kova ile boya.",
                       "İçine bir alarm fikri yaz.",
                       "Notu kopyalayıp çoğalt; en az altı not yap.",
                       "Notları renklerine göre üç gruba yerleştir.",
                       "İki fikri birleştirip yeni bir not yap; kaydet."],
             "svg": SVG["w5_paint"],
             "note": "Renkler: sarı Mekanik, mavi Dijital, pembe Eğlenceli."},
            {"kind": "kontrol",
             "items": ["Beyin fırtınasının ne olduğunu söyleyebiliyorum.",
                       "Dört altın kuralı sayabiliyorum.",
                       "Tahtaya en az bir fikir söyledim.",
                       "Paint'te en az altı yapışkan not hazırlayıp grupladım."],
             "extra": "Erken bitirdiysen: aynı problem için “hiç ses çıkarmayan” bir alarm fikri bul."},
            {"kind": "gunluk",
             "question": "Bugün söylenen fikirlerden hangisi seni en çok şaşırttı? Neden?",
             "closing": "Son söz: İyi bir fikir bulmanın yolu, çok fikir bulmaktır."},
        ],
        "kahoot": {"title": "Oturum 5 - Beyin Fırtınası", "count": 20, "url": "https://create.kahoot.it/creator/b92b18ba-904f-4e4f-948b-8383d0ef4548"},
        "video": "assets/tasarim-5-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr05(svg, box, grid, HANDLE, _ust):
    s = _s05(svg, box, grid, HANDLE, _ust)
    return {"tasarim-5": {
        "title": "Beyin Fırtınası ve Dijital Yapışkan Notlar",
        "intro": "Bugün bir probleme çok sayıda fikir üreteceksin. Önce tahtada birlikte, sonra Paint'te kendi yapışkan notlarınla. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Kuralları hatırla",
             "d": "Dört altın kural: Eleştirmek yasak. Çılgın fikirler serbest. Ne kadar çok, o kadar iyi. Fikirleri birleştir.",
             "stuck": "Arkadaşının fikrine “olmaz” yerine “Evet, ve...” diye başlayarak ekle.",
             "svg": s["kurallar"]},
            {"t": "Problemi oku",
             "d": "Bugünün problemi: Okula geç kalmayı engelleyen çılgın bir alarm. Sabah uyanamayan biri için ne yapılabilir?",
             "stuck": "Alarm ses çıkarmak zorunda değil; titreyebilir, ışık yakabilir, koku yayabilir.",
             "svg": s["problem"]},
            {"t": "Tahtaya fikir söyle",
             "d": "Beş dakika boyunca fikirlerini söyle, öğretmen tahtaya yazsın. En az bir fikir söyle; çılgın olması sorun değil.",
             "stuck": "“Yataktan kalkmadan susmayan bir alarm...” gibi bir cümleyle başla.",
             "svg": s["tahta"]},
            {"t": "Bir kare çiz",
             "d": "Paint'i aç. Şekiller'den dikdörtgeni seç; Shift basılıyken çizersen kare olur. Bu senin yapışkan notun.",
             "stuck": "Shift tuşunu fareyi bırakana kadar basılı tut.",
             "svg": s["dikdortgen"]},
            {"t": "Notu boya",
             "d": "Renklerden sarıyı seç. Kova aracıyla karenin içine tıkla; not sarı olsun.",
             "stuck": "Boya tüm sayfaya yayıldıysa kare kapalı değildir: Ctrl+Z ile geri al ve kareyi yeniden çiz.",
             "svg": s["boya"]},
            {"t": "Fikrini yaz",
             "d": "Metin aracıyla notun içine bir alarm fikri yaz. İki üç kelime yeter: “yatağı sallar” gibi.",
             "stuck": "Yazı nota sığmazsa yazı boyutunu küçült.",
             "svg": s["yaz"]},
            {"t": "Notu çoğalt",
             "d": "Seç aracıyla notu seç, Ctrl+C ile kopyala, Ctrl+V ile yapıştır ve yeni notu yana sürükle. Her nota farklı bir "
                  "fikir yaz; en az altı not yap.",
             "stuck": "Eski yazıyı silmek için Seç ile yazıyı seçip Delete'e bas; beyaz kalan yeri kova ile notun rengine boya.",
             "svg": s["cogalt"]},
            {"t": "Notları grupla",
             "d": "Üstte üç başlık yaz: Mekanik, Dijital, Eğlenceli. Notları sürükleyip doğru başlığın altına yerleştir. Mavi "
                  "Dijital, pembe Eğlenceli için kova ile renk değiştirebilirsin.",
             "stuck": "Mekanik: bir şeyi hareket ettirir. Dijital: ekran ya da sensör kullanır. Eğlenceli: oyun gibidir.",
             "svg": s["grupla"]},
            {"t": "Fikirleri birleştir",
             "d": "İki farklı fikri birleştirip yeni bir not yap. Yeşil olsun ve köşesine yıldız koy.",
             "stuck": "“Odada kaçan alarm” ile “kalkınca susan halı”: alarm kaçar, ancak halıya basınca susar.",
             "svg": s["birlestir"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta5-fikirler” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
        ],
        "video": "assets/tasarim-5-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 6
_SCAMPER = (("S", "Yer değiştir"), ("C", "Birleştir"), ("A", "Uyarla"), ("M", "Büyüt, küçült"),
            ("P", "Başka işte kullan"), ("E", "Çıkar"), ("R", "Ters çevir"))
_KURA06 = (("kalem", "şemsiye", "çanta", "ayakkabı", "bardak", "saat"),
           ("el feneri", "hoparlör", "mıknatıs", "tekerlek", "bitki", "yastık"))


def _sems(cx, ty, r, fill="#93c5fd", lw=3):
    """Şemsiye: kubbe (ty kubbenin tepesi), sap ve kıvrık kulp."""
    return (f'<path d="M {cx - r} {ty + r * 0.75:.1f} Q {cx} {ty - r * 0.75:.1f} {cx + r} {ty + r * 0.75:.1f} Z" fill="{fill}" stroke="#111" stroke-width="{lw}"/>'
            f'<line x1="{cx}" y1="{ty:.1f}" x2="{cx}" y2="{ty + r * 1.7:.1f}" stroke="#111" stroke-width="{lw}"/>'
            f'<path d="M {cx} {ty + r * 1.7:.1f} q 0 {r * 0.28:.1f} {-r * 0.24:.1f} {r * 0.28:.1f} q {-r * 0.2:.1f} 0 {-r * 0.2:.1f} {-r * 0.16:.1f}" fill="none" stroke="#111" stroke-width="{lw}"/>')


def _fener(x, y, k=1.0, aci=0, isik=True, lw=3):
    """El feneri: (x, y) gövdenin sol orta noktası, sağa bakar; aci derece döndürür."""
    s = ""
    if isik:
        s += (f'<path d="M {x + 78 * k:.1f} {y - 15 * k:.1f} L {x + 150 * k:.1f} {y - 38 * k:.1f} L {x + 150 * k:.1f} {y + 38 * k:.1f} '
              f'L {x + 78 * k:.1f} {y + 15 * k:.1f} Z" fill="#fef08a" stroke="#eab308" stroke-width="{max(1, lw - 1)}"/>')
    s += (f'<rect x="{x}" y="{y - 10 * k:.1f}" width="{60 * k:.1f}" height="{20 * k:.1f}" rx="{4 * k:.1f}" fill="#475569" stroke="#111" stroke-width="{lw}"/>'
          f'<path d="M {x + 60 * k:.1f} {y - 10 * k:.1f} L {x + 78 * k:.1f} {y - 17 * k:.1f} L {x + 78 * k:.1f} {y + 17 * k:.1f} L {x + 60 * k:.1f} {y + 10 * k:.1f} Z" fill="#94a3b8" stroke="#111" stroke-width="{lw}"/>'
          f'<rect x="{x + 22 * k:.1f}" y="{y - 5 * k:.1f}" width="{12 * k:.1f}" height="{10 * k:.1f}" fill="#dc2626"/>')
    return f'<g transform="rotate({aci} {x} {y})">{s}</g>' if aci else s


def _hibrit06(cx, ty, r, fill="#93c5fd", lw=3):
    """Fenerli şemsiye: şemsiyenin sapına aşağı ve öne bakan fener."""
    return _sems(cx, ty, r, fill, lw) + _fener(cx, ty + r * 1.05, r / 95, 35, True, lw)


def _harf(x, y, s, harf, ad, vurgu=True, size=None):
    size = size or s * 0.55
    return (f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s * 0.12:.1f}" fill="{"#fed7aa" if vurgu else "#f5f5f4"}" '
            f'stroke="{"#c2410c" if vurgu else "#a8a29e"}" stroke-width="3"/>'
            + _t(round(x + s / 2, 1), round(y + s * 0.7, 1), harf, round(size, 1), "#111" if vurgu else "#a8a29e", True))


SVG["w6_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kalem ile el feneri birleşince ışıklı kalem olur">'
    + _altigen_kalem(20, 60, 90, 18) + _t(70, 115, "kalem", 14, "#111", True)
    + _t(162, 80, "+", 30, "#111", True)
    + _fener(185, 69, 0.75, 0, False) + _t(215, 115, "el feneri", 14, "#111", True)
    + _t(272, 80, "=", 30, "#111", True)
    + _altigen_kalem(300, 60, 70, 18) + _fener(300, 52, 0.4, 0, True)
    + _t(370, 115, "ışıklı kalem", 14, "#16a34a", True)
    + _t(235, 180, "Karanlıkta da yazabilirim!", 16, "#b45309", True)
    + '</svg>')

SVG["w6_scamper"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="SCAMPER: yedi soru, bugün S, C ve A">'
    + "".join(_harf(12 + i * 64, 40, 56, h, a, i < 3) for i, (h, a) in enumerate(_SCAMPER))
    + _t(40, 115, "Yer", 11, "#111", True) + _t(40, 129, "değiştir", 11, "#111", True)
    + _t(104, 115, "Birleştir", 11, "#111", True) + _t(168, 115, "Uyarla", 11, "#111", True)
    + _t(235, 170, "Bugün ilk üç harf: S, C, A", 17, "#c2410c", True)
    + _t(235, 200, "Diğerlerini ileride kullanacağız.", 13, "#7d746a")
    + '</svg>')

SVG["w6_s"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yer değiştir: kumaşın yerine şeffaf plastik">'
    + _sems(110, 50, 80, "#2563eb") + _t(110, 220, "kumaş: önünü göremez", 13, "#7d746a", True)
    + _ok(205, 110, 255, 110, "#16a34a", 5)
    + _sems(350, 50, 80, "#e0f2fe")
    + _t(350, 220, "şeffaf: önünü görür", 13, "#16a34a", True)
    + '</svg>')

SVG["w6_c"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Birleştir: kalem ve silgi, silgili kalem olur">'
    + _altigen_kalem(20, 90, 100, 22) + _t(80, 150, "kalem", 14, "#111", True)
    + _t(170, 108, "+", 30, "#111", True)
    + '<rect x="195" y="88" width="40" height="26" rx="4" fill="#fbcfe8" stroke="#111" stroke-width="3"/>' + _t(215, 150, "silgi", 14, "#111", True)
    + _t(260, 108, "=", 30, "#111", True)
    + '<rect x="285" y="90" width="28" height="22" rx="3" fill="#fbcfe8" stroke="#111" stroke-width="3"/>'
    + '<rect x="311" y="88" width="10" height="26" fill="#a8a29e" stroke="#111" stroke-width="2"/>'
    + _altigen_kalem(321, 90, 95, 22)
    + _t(370, 150, "silgili kalem", 14, "#16a34a", True)
    + '</svg>')

SVG["w6_a"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Uyarla: dikenli tohumdan cırt cırt bant">'
    + '<circle cx="110" cy="100" r="40" fill="#a16207" stroke="#111" stroke-width="3"/>'
    + "".join(f'<path d="M {110 + 40 * c:.1f} {100 + 40 * s:.1f} l {14 * c:.1f} {14 * s:.1f} l {-6 * s:.1f} {6 * c:.1f}" fill="none" stroke="#111" stroke-width="3"/>'
              for c, s in ((1, 0), (0.7, 0.7), (0, 1), (-0.7, 0.7), (-1, 0), (-0.7, -0.7), (0, -1), (0.7, -0.7)))
    + _t(110, 185, "tüye yapışan tohum", 13, "#7d746a", True)
    + _ok(190, 100, 250, 100, "#16a34a", 5)
    + '<rect x="270" y="60" width="170" height="36" fill="#fca5a5" stroke="#111" stroke-width="3"/>'
    + "".join(f'<path d="M {280 + i * 14} 96 q 0 12 6 12" fill="none" stroke="#111" stroke-width="2"/>' for i in range(11))
    + '<rect x="270" y="116" width="170" height="36" fill="#93c5fd" stroke="#111" stroke-width="3"/>'
    + "".join(f'<circle cx="{282 + i * 14}" cy="112" r="4" fill="none" stroke="#111" stroke-width="2"/>' for i in range(11))
    + _t(355, 185, "cırt cırt bant", 14, "#16a34a", True)
    + '</svg>')

SVG["w6_kura"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tahtada iki liste, kurayla birer nesne">'
    + '<rect x="15" y="10" width="440" height="210" rx="6" fill="#14532d" stroke="#111" stroke-width="4"/>'
    + "".join(_t(60 + j * 210, 40 + i * 28, f"{i + 1}. {n}", 14, "#f5f5f4", False, "start")
              for j, liste in enumerate(_KURA06) for i, n in enumerate(liste))
    + '<ellipse cx="100" cy="63" rx="50" ry="13" fill="none" stroke="#fde68a" stroke-width="3"/>'
    + '<ellipse cx="312" cy="35" rx="56" ry="13" fill="none" stroke="#fde68a" stroke-width="3"/>'
    + _t(235, 210, "sıra arkadaşın 1-6 arası iki sayı söyler", 13, "#fde68a", True)
    + '</svg>')

SVG["w6_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: fenerli şemsiye">'
    + _paint(15, 10, 440, 210, "sec", "hibrit - Paint")
    + _hibrit06(150, 80, 50)
    + _t(330, 120, "Fenerli Şemsiye", 17, "#111", True)
    + _t(330, 150, "karanlıkta yolu aydınlatır", 12, "#7d746a", True)
    + '</svg>')


def _s06(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    sems = _sems(170, 115, 85)
    fener_yan = _fener(380, 185, 0.9, 0, False)
    hib = _hibrit06(170, 115, 85)
    return {
        "sca": svg("".join(_harf(40 + i * 200, 40, 160, h, a) + _t(120 + i * 200, 240, a, 22, "#111", True)
                           for i, (h, a) in enumerate(_SCAMPER[:3]))
                   + _t(320, 290, "Bir nesneyi değiştirmek için üç soru", 18, "#7d746a"), alt="S, C, A"),
        "kura": svg('<rect x="30" y="20" width="580" height="290" rx="8" fill="#14532d" stroke="#111" stroke-width="5"/>'
                    + "".join(_t(80 + j * 290, 70 + i * 38, f"{i + 1}. {n}", 21, "#f5f5f4", False, "start")
                              for j, liste in enumerate(_KURA06) for i, n in enumerate(liste))
                    + '<ellipse cx="134" cy="101" rx="68" ry="18" fill="none" stroke="#fde68a" stroke-width="4"/>'
                    + '<ellipse cx="428" cy="63" rx="82" ry="18" fill="none" stroke="#fde68a" stroke-width="4"/>'
                    + _t(320, 296, "“2 ve 1” → şemsiye + el feneri", 19, "#fde68a", True), alt="Kurayla iki nesne"),
        "isim": svg(_sems(90, 60, 55) + _t(190, 110, "+", 40, "#111", True) + _fener(230, 100, 0.8, 0, False)
                    + _t(380, 110, "=", 40, "#111", True)
                    + '<rect x="410" y="55" width="200" height="110" rx="12" fill="#bbf7d0" stroke="#16a34a" stroke-width="4"/>'
                    + _t(510, 100, "Fenerli", 22, "#111", True) + _t(510, 132, "Şemsiye", 22, "#111", True)
                    + _t(320, 240, "Ne işe yarar? Karanlıkta yolu aydınlatır,", 19, "#111")
                    + _t(320, 272, "arabalar seni uzaktan görür.", 19, "#111"), alt="Birleştir ve isim ver"),
        "semsiye": svg(P("sekil") + sems + _t(460, 190, "yay + çizgi", 20, "#c2410c", True)
                       + _t(460, 220, "kova ile mavi", 18, "#7d746a", True), alt="Şemsiyeyi çizmek"),
        "fener": svg(P("sekil") + sems + fener_yan + _t(440, 290, "dikdörtgen + yamuk", 20, "#c2410c", True), alt="Feneri çizmek"),
        "tasi": svg(P("sec") + sems + fener_yan
                    + '<rect x="370" y="165" width="85" height="40" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 5"/>'
                    + _ok(365, 185, 200, 205, "#2563eb", 4)
                    + _t(470, 290, "Seç → sürükle", 20, "#c2410c", True), alt="Feneri taşımak"),
        "dondur": svg(P("sec") + sems + _fener(170, 205, 0.9, 35, False)
                      + _t(460, 170, "Döndür", 22, "#c2410c", True) + _t(460, 200, "ya da köşeden çevir", 17, "#7d746a", True), alt="Döndürmek"),
        "etiket": svg(P("metin") + hib + _t(440, 130, "Fenerli Şemsiye", 24, "#111", True)
                      + _ok(330, 255, 260, 255, "#16a34a", 4) + _t(340, 261, "ışık", 18, "#16a34a", True, "start")
                      + _t(440, 290, "Ad + oklar + kısa açıklama", 17, "#7d746a", True), alt="Ad ve etiketler"),
        "gelistir": svg(P("kova") + _hibrit06(170, 115, 85, "#e0f2fe") + _t(440, 150, "S: kumaş yerine", 21, "#c2410c", True)
                        + _t(440, 180, "şeffaf plastik", 21, "#c2410c", True) + _t(440, 220, "önünü görürsün", 17, "#7d746a", True),
                        alt="S ile geliştirmek"),
        "kaydet": _kaydet(svg, "hafta6-hibrit"),
    }


def _ses06():
    return {"tasarim-6": {
        "course": "tasarim", "no": 6,
        "title": "SCAMPER ile Yaratıcı Düşünme",
        "aim": "SCAMPER'ın var olan bir nesneden yeni fikir çıkarmak için sorulan sorular olduğunu açıklamak; Yer değiştir, "
               "Birleştir ve Uyarla sorularıyla bir nesneyi geliştirmek ve kurayla gelen iki nesneden yeni bir ürün tasarlamak.",
        "tool": "Paint",
        "uyarlama": "Kura için kart ya da zar yerine öğrenciler 1-6 arasında sayı söyler; nesneler tahtadaki iki listeden seçilir. "
                    "Bu oturum 7. oturumla aynı haftada işlendi; iki oturum da kendi 30+30 dakikasına sığacak şekilde hazırlandı.",
        "backup": "Bilgisayarlar açılmazsa öğrenciler hibrit nesnelerini defterlerine çizer, adını ve ne işe yaradığını yazar.",
        "notebook": {
            "kazanim": "SCAMPER tekniğinin Yer değiştir, Birleştir ve Uyarla sorularını açıklar ve bir nesneye uygular.",
            "etkinlik": "SCAMPER'ın ilk üç harfi örneklerle konuşuldu. “Nesne Hibritleri” etkinliğinde kurayla gelen iki nesne "
                        "birleştirilip yeni bir ürün düşünüldü. Öğrenciler hibrit nesnelerini Paint'te çizip adlandırdı.",
        },
        "yol": ("4. yılda projesini geliştirirken var olan çözümleri değiştirecek. Bugün bir nesneyi değiştirmenin yollarını öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Kalem ile el feneri birleşse?",
             "lead": "Bir kalem ve bir el feneri düşünün. İkisini birleştirince ucunda ışığı olan bir kalem çıkar; karanlıkta da "
                     "yazabilirsiniz.",
             "question": "Sıranın üstündeki iki eşyayı birleştirsen ne çıkardı?",
             "link": "Geçen hafta sıfırdan çok fikir ürettik. Bugün var olan bir nesneyi değiştirerek yeni fikirler bulacağız.",
             "svg": SVG["w6_acilis"]},
            {"kind": "kavram", "no": 1, "name": "SCAMPER",
             "definition": "SCAMPER, var olan bir nesneden yeni fikir çıkarmak için sorduğumuz soruların listesidir. Her harf bir "
                           "sorudur. Bugün ilk üç harfi öğreniyoruz: S, C ve A.",
             "examples": ["S: Yer değiştir. C: Birleştir. A: Uyarla.",
                          "Bir ürünü bu sorularla değiştirince ortaya yeni bir ürün çıkar."],
             "ask": "Kullandığın eşyalardan hangisi başka bir eşyanın değiştirilmiş hâli olabilir?", "svg": SVG["w6_scamper"]},
            {"kind": "kavram", "no": 2, "name": "S: Yer Değiştir",
             "definition": "Nesnenin bir parçasının ya da malzemesinin yerine başka bir şey koyarız. Soru: “Bunun yerine ne "
                           "kullanabilirim?”",
             "examples": ["Şemsiyenin kumaşı yerine şeffaf plastik: yağmurda önünü görürsün.",
                          "Bardağın camı yerine plastik: düşünce kırılmaz."],
             "ask": "Okul çantanın kumaşı yerine ne kullanılsa daha iyi olurdu?", "svg": SVG["w6_s"]},
            {"kind": "kavram", "no": 3, "name": "C: Birleştir",
             "definition": "İki nesneyi ya da iki özelliği bir araya getiririz. Soru: “Bunu neyle birleştirebilirim?”",
             "examples": ["Kalem ile silgi birleşti: silgili kalem.",
                          "Telefon ile fotoğraf makinesi birleşti: kameralı telefon."],
             "ask": "Su şişesini neyle birleştirirdin?", "svg": SVG["w6_c"]},
            {"kind": "kavram", "no": 4, "name": "A: Uyarla",
             "definition": "Başka bir yerde, doğada ya da başka bir üründe işe yarayan bir fikri kendi nesnemize uyarlarız. Soru: "
                           "“Bu fikir başka nerede kullanılıyor?”",
             "examples": ["Köpeğin tüyüne yapışan dikenli tohumdan cırt cırt bant yapıldı.",
                          "Karanlıkta parlayan kedi gözünden yol kenarındaki reflektörler yapıldı."],
             "ask": "Doğada gördüğün hangi şey bir ürüne fikir verebilir?", "svg": SVG["w6_a"]},
            {"kind": "video", "title": "Zeynep'in Hibrit Nesnesi",
             "note": "İzlerken bakın: Zeynep hangi iki nesneyi birleştiriyor, sonra S ve A ile neyi değiştiriyor?",
             "ask": "Zeynep S harfiyle neyi değiştirdi?"},
            {"kind": "gorev", "no": 1, "title": "Nesne Hibritleri",
             "steps": ["Tahtadaki iki listeye bak.",
                       "Sıra arkadaşın 1-6 arası iki sayı söylesin; her listeden bir nesne gelir.",
                       "İki nesneyi birleştir ve yeni ürüne bir ad ver.",
                       "Ne işe yaradığını tek cümleyle sınıfa söyle."],
             "svg": SVG["w6_kura"],
             "note": "Garip bir eşleşme gelirse daha iyi: en çılgın hibritler en çok konuşulanlardır."},
            {"kind": "gorev", "no": 2, "title": "Paint'te Hibrit Nesne",
             "steps": ["Kurayla gelen ilk nesneyi şekillerle çiz.",
                       "İkinci nesneyi yanına çiz.",
                       "Seç aracıyla birini taşıyıp diğerine ekle; gerekirse döndür.",
                       "Ürüne ad ver, oklarla parçalarını göster.",
                       "S ya da A ile bir şeyini daha geliştir; kaydet."],
             "svg": SVG["w6_paint"],
             "note": "Örnek: şemsiye + el feneri = Fenerli Şemsiye."},
            {"kind": "kontrol",
             "items": ["SCAMPER'ın ne işe yaradığını söyleyebiliyorum.",
                       "S, C ve A harflerinin anlamını biliyorum.",
                       "Kurayla gelen iki nesneden yeni bir ürün düşündüm.",
                       "Hibrit nesnemi Paint'te çizip adlandırdım."],
             "extra": "Erken bitirdiysen: aynı hibrite C ile üçüncü bir nesne ekle."},
            {"kind": "gunluk",
             "question": "Evdeki hangi eşyayı S, C ya da A ile değiştirmek isterdin? Nasıl?",
             "closing": "Son söz: Yeni fikirler bazen eski şeylerin içinde saklıdır."},
        ],
        "kahoot": {"title": "Oturum 6 - SCAMPER", "count": 20, "url": "https://create.kahoot.it/creator/2004a42a-abc9-4680-9335-7061dd96ea63"},
        "video": "assets/tasarim-6-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr06(svg, box, grid, HANDLE, _ust):
    s = _s06(svg, box, grid, HANDLE, _ust)
    return {"tasarim-6": {
        "title": "Nesne Hibritleri ve SCAMPER",
        "intro": "Bugün kurayla gelen iki nesneyi birleştirip yeni bir ürün tasarlayacak ve Paint'te çizeceksin. Takılırsan "
                 "parmak kaldır.",
        "steps": [
            {"t": "S, C, A'yı hatırla",
             "d": "S: Yer değiştir, bir parçanın yerine başka bir şey koy. C: Birleştir, iki şeyi bir araya getir. A: Uyarla, başka "
                  "yerdeki bir fikri kullan.",
             "stuck": "Silgili kalem C'ye, cırt cırt bant A'ya örnektir.",
             "svg": s["sca"]},
            {"t": "Kurayla iki nesne",
             "d": "Sıra arkadaşın 1'den 6'ya kadar iki sayı söylesin. Tahtadaki ilk listeden birinci sayıyı, ikinci listeden ikinci "
                  "sayıyı al.",
             "stuck": "“2 ve 1” derse: şemsiye ve el feneri.",
             "svg": s["kura"]},
            {"t": "Birleştir ve ad ver",
             "d": "İki nesne birleşince ne olur? Yeni ürününe bir ad ver ve ne işe yaradığını düşün.",
             "stuck": "“... ile ... birleşince ... yapabilen bir ... olur” diye cümle kur.",
             "svg": s["isim"]},
            {"t": "İlk nesneyi çiz",
             "d": "Paint'i aç. Şekiller'den uygun şekilleri seçerek ilk nesneyi çiz; kova ile boya.",
             "stuck": "Şemsiye için yay ve düz çizgi, çanta için dikdörtgen kullanabilirsin.",
             "svg": s["semsiye"]},
            {"t": "İkinci nesneyi çiz",
             "d": "İkinci nesneyi ilkinin yanına, boş bir yere çiz ve boya.",
             "stuck": "El feneri: bir dikdörtgen ve ucunda küçük bir yamuk.",
             "svg": s["fener"]},
            {"t": "Seç ve taşı",
             "d": "Seç aracıyla ikinci nesnenin etrafını seç. Seçimi sürükleyip ilk nesneye ekle.",
             "stuck": "Seçimi bırakmadan önce yerini iyi ayarla; yanlış olursa Ctrl+Z.",
             "svg": s["tasi"]},
            {"t": "Gerekirse döndür",
             "d": "Seçim duruyorken Döndür düğmesine bas ya da seçimin köşesinden çevir. Nesne istediğin yöne baksın.",
             "stuck": "Döndür düğmesi Resim bölümündedir.",
             "svg": s["dondur"]},
            {"t": "Ad ve oklar",
             "d": "Metin aracıyla ürünün adını yaz. Oklarla parçalarını göster ve ne işe yaradığını kısaca yaz.",
             "stuck": "Ok şekli Şekiller listesindedir.",
             "svg": s["etiket"]},
            {"t": "S ya da A ile geliştir",
             "d": "Ürününde bir şeyi daha değiştir: S ile bir malzemenin yerine başka bir şey koy ya da A ile doğadan bir fikir ekle.",
             "stuck": "Fenerli şemsiyenin kumaşını şeffaf yapınca önünü görürsün: bu S'dir.",
             "svg": s["gelistir"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta6-hibrit” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
        ],
        "video": "assets/tasarim-6-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 7
_COZUM07 = ((("Zilli", "anahtarlık"), "sallayınca öter", "uzakta duyulmaz"),
            (("Kapı yanına", "askı"), "hep aynı yerde", "asmayı unutursun"),
            (("Çantaya bağlı", "uzayan ip"), "hiç düşmez", "ip takılabilir"))


def _cozum07(i, cx, cy, k=1.0):
    """Anahtar çözümlerinin simgesi, (cx, cy) merkezli, yaklaşık 90 × 80."""
    if i == 0:
        s = (_anahtar(-18, -38, 1.0, "#7d746a")
             + '<line x1="-18" y1="-38" x2="22" y2="-30" stroke="#111" stroke-width="3"/>'
             + '<path d="M 8 0 L 36 0 Q 34 -28 22 -30 Q 10 -28 8 0 Z" fill="#fde047" stroke="#111" stroke-width="3"/>'
             + '<circle cx="22" cy="5" r="4" fill="#111"/>'
             + '<path d="M 44 -22 q 8 8 0 16 M 52 -28 q 14 14 0 28" fill="none" stroke="#2563eb" stroke-width="3"/>')
    elif i == 1:
        s = ('<rect x="-45" y="-40" width="42" height="80" fill="#d6b38a" stroke="#111" stroke-width="3"/>'
             '<circle cx="-11" cy="2" r="4" fill="#111"/>'
             '<rect x="8" y="-22" width="36" height="12" fill="#fde68a" stroke="#111" stroke-width="3"/>'
             '<line x1="26" y1="-10" x2="26" y2="-4" stroke="#111" stroke-width="3"/>'
             + _anahtar(26, -4, 0.55, "#7d746a"))
    else:
        s = (_canta(-48, -12, 0.55, 3)
             + '<path d="M 2 8 l 6 -9 l 6 9 l 6 -9 l 6 9 l 6 -9" fill="none" stroke="#2563eb" stroke-width="3"/>'
             + _anahtar(40, -12, 0.55, "#7d746a", -30))
    return f'<g transform="translate({cx} {cy}) scale({k})">{s}</g>'


def _matris07(x, y, w, h, size=12, cizim=True, arti=True, eksi=True, lw=3, kare=None):
    g = w / 3
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" stroke="#111" stroke-width="{lw}"/>'
         + "".join(f'<line x1="{x + g * i:.1f}" y1="{y}" x2="{x + g * i:.1f}" y2="{y + h}" stroke="#111" stroke-width="{lw}"/>' for i in (1, 2)))
    for i, (ad, a, e) in enumerate(_COZUM07):
        cx = x + g * i + g / 2
        s += _t(round(cx, 1), round(y + size * 1.4, 1), ad[0], size, "#111", True) + _t(round(cx, 1), round(y + size * 2.7, 1), ad[1], size, "#111", True)
        if cizim:
            s += _cozum07(i, round(cx, 1), round(y + h * 0.48, 1), kare or h / 240)
        if arti:
            s += _t(round(cx, 1), round(y + h - size * 2.4, 1), "+ " + a, size, "#16a34a", True)
        if eksi:
            s += _t(round(cx, 1), round(y + h - size * 0.9, 1), "− " + e, size, "#dc2626", True)
    return s


def _yagmur07(x1, x2, y1, y2, n=9):
    return "".join(f'<line x1="{x1 + (x2 - x1) * i / (n - 1):.1f}" y1="{y1 + (i % 2) * 10}" x2="{x1 + (x2 - x1) * i / (n - 1) - 8:.1f}" '
                   f'y2="{y2 + (i % 2) * 10}" stroke="#2563eb" stroke-width="3"/>' for i in range(n))


SVG["w7_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yağmurda ıslanmamak için üç farklı yol">'
    + _bulut(120, 55, 0.7) + _yagmur07(70, 175, 85, 105) + _insan(120, 215, 0.8)
    + "".join(f'<rect x="250" y="{20 + i * 62}" width="200" height="48" rx="10" fill="#e0f2fe" stroke="#2563eb" stroke-width="3"/>'
              + _t(350, 51 + i * 62, t, 15, "#111", True) for i, t in enumerate(("şemsiye aç", "yağmurluk giy", "saçak altında bekle")))
    + _t(220, 120, "?", 34, "#b45309", True)
    + '</svg>')

SVG["w7_cok"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir problem, birden fazla çözüm">'
    + '<rect x="15" y="85" width="130" height="60" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/>'
    + _t(80, 112, "anahtar", 15, "#111", True) + _t(80, 132, "kayboluyor", 15, "#111", True)
    + "".join(_ok(150, 115, 250, 40 + i * 75, "#16a34a", 4) for i in range(3))
    + "".join(f'<rect x="260" y="{15 + i * 75}" width="195" height="50" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/>'
              + _t(357, 46 + i * 75, f"{c[0][0]} {c[0][1]}", 13, "#111", True) for i, c in enumerate(_COZUM07))
    + '</svg>')

SVG["w7_yon"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Çözümün türleri: nesne, yer, alışkanlık">'
    + "".join(_cozum07(i, 80 + i * 155, 85, 0.85) + _t(80 + i * 155, 170, t, 15, "#b45309", True)
              + _t(80 + i * 155, 192, a, 12, "#7d746a") for i, (t, a) in
              enumerate((("nesneyi değiştir", "zilli anahtarlık"), ("yeri düzenle", "kapı yanına askı"), ("alışkanlık edin", "anahtarı çantaya bağla"))))
    + '</svg>')

SVG["w7_matris"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç çözümlü matris">'
    + _matris07(10, 10, 450, 210, 12, True, False, False)
    + '</svg>')

SVG["w7_artieksi"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Her çözümün artısı ve eksisi var">'
    + _matris07(10, 10, 450, 210, 11)
    + '</svg>')

SVG["w7_tahta"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tahtada üç çözümlü matris">'
    + '<rect x="10" y="10" width="450" height="210" rx="6" fill="#14532d" stroke="#111" stroke-width="4"/>'
    + _t(235, 36, "Problem: Anahtar kayboluyor", 14, "#fde68a", True)
    + '<line x1="160" y1="50" x2="160" y2="210" stroke="#f5f5f4" stroke-width="2"/><line x1="310" y1="50" x2="310" y2="210" stroke="#f5f5f4" stroke-width="2"/>'
    + "".join(_t(85 + i * 150, 75, f"{i + 1}. çözüm", 13, "#f5f5f4", True) + _t(85 + i * 150, 150, "+ ...", 13, "#86efac", True)
              + _t(85 + i * 150, 185, "− ...", 13, "#fca5a5", True) for i in range(3))
    + '</svg>')

SVG["w7_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: üç çözüm kartı">'
    + _paint(15, 10, 440, 210, "metin", "cozumler - Paint")
    + _matris07(25, 72, 420, 140, 9, True, True, True, 2, 0.6)
    + '</svg>')


def _s07(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    X, Y, W, H = 40, 98, 560, 216
    cz = (f'<line x1="{X + W / 3:.1f}" y1="{Y}" x2="{X + W / 3:.1f}" y2="{Y + H}" stroke="#111" stroke-width="4"/>'
          f'<line x1="{X + 2 * W / 3:.1f}" y1="{Y}" x2="{X + 2 * W / 3:.1f}" y2="{Y + H}" stroke="#111" stroke-width="4"/>')
    bas = "".join(_t(round(X + W / 6 + i * W / 3, 1), Y + 22, c[0][0], 16, "#111", True) + _t(round(X + W / 6 + i * W / 3, 1), Y + 42, c[0][1], 16, "#111", True)
                  for i, c in enumerate(_COZUM07))
    cizim = lambda n: "".join(_cozum07(i, round(X + W / 6 + i * W / 3, 1), Y + 105, 0.9) for i in range(n))
    arti = "".join(_t(round(X + W / 6 + i * W / 3, 1), Y + 172, "+ " + c[1], 14, "#16a34a", True) for i, c in enumerate(_COZUM07))
    eksi = "".join(_t(round(X + W / 6 + i * W / 3, 1), Y + 200, "− " + c[2], 14, "#dc2626", True) for i, c in enumerate(_COZUM07))
    return {
        "problem": svg('<rect x="60" y="40" width="300" height="120" rx="14" fill="#fee2e2" stroke="#dc2626" stroke-width="4"/>'
                       + _t(210, 92, "Anahtar", 26, "#111", True) + _t(210, 128, "hep kayboluyor!", 26, "#dc2626", True)
                       + _anahtar(470, 60, 2.0, "#7d746a", 25)
                       + _t(210, 220, "Ya da 3. haftada fark ettiğin bir problem", 16, "#7d746a"), alt="Problem"),
        "uc": svg("".join(_cozum07(i, 110 + i * 210, 110, 1.4) + _t(110 + i * 210, 215, t, 19, "#b45309", True)
                          for i, t in enumerate(("nesne", "yer", "alışkanlık")))
                  + _t(320, 270, "Üç farklı yönden üç çözüm düşün.", 19, "#7d746a"), alt="Üç çözüm düşünmek"),
        "bol": svg(P("sekil") + cz + _t(320, 205, "Shift + çizgi", 18, "#c2410c", True), alt="Sayfayı üçe bölmek"),
        "baslik": svg(P("metin") + cz + bas, alt="Başlıklar"),
        "ciz1": svg(P("sekil") + cz + bas + cizim(1), alt="Birinci çözümü çizmek"),
        "ciz23": svg(P("sekil") + cz + bas + cizim(3), alt="Diğer çözümleri çizmek"),
        "arti": svg(P("metin") + cz + bas + cizim(3) + arti, alt="Artılar"),
        "eksi": svg(P("metin") + cz + bas + cizim(3) + arti + eksi, alt="Eksiler"),
        "anlat": svg(_insan(150, 300) + _insan(480, 300, 1.0, "#7d746a") + _balon(170, 30, 300, 110, 175, 175)
                     + _t(320, 70, "Üç çözümüm var:", 19, "#111", True) + _t(320, 100, "zil, askı ve ip.", 19, "#111", True)
                     + _t(320, 125, "Her birinin artısı...", 15, "#7d746a"), alt="Arkadaşına anlatmak"),
        "kaydet": _kaydet(svg, "hafta7-cozumler"),
    }


def _ses07():
    return {"tasarim-7": {
        "course": "tasarim", "no": 7,
        "title": "Bir Probleme Birden Fazla Çözüm Üretmek",
        "aim": "Bir problemin genellikle birden fazla çözümü olduğunu fark etmek; probleme nesne, yer ve alışkanlık gibi farklı "
               "yönlerden bakarak üç çözüm üretmek ve her çözümün artısını ve eksisini bir matriste göstermek.",
        "tool": "Paint",
        "uyarlama": "Bu oturum 6. oturumla aynı haftada işlendi; iki oturum da kendi 30+30 dakikasına sığacak şekilde hazırlandı. "
                    "Çözüm matrisi kâğıt yerine tahtada ve Paint'te yapılır.",
        "backup": "Bilgisayarlar açılmazsa öğrenciler defterlerine üç sütunlu matris çizip çözümlerini, artılarını ve eksilerini yazar.",
        "notebook": {
            "kazanim": "Bir probleme farklı yönlerden bakarak birden fazla çözüm üretir; çözümlerin artı ve eksilerini karşılaştırır.",
            "etkinlik": "Yağmurda ıslanmamak örneğiyle bir problemin birden fazla çözümü olduğu konuşuldu. “Anahtar kayboluyor” "
                        "problemi için tahtada üç çözümlü matris yapıldı. Öğrenciler Paint'te üç çözümü çizip artı ve eksilerini yazdı.",
        },
        "yol": ("4. yılda projesi için tek bir fikirle yetinmeyip seçenekler üretecek. Bugün bir probleme birkaç çözüm bulmayı öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Yağmurda ıslanmamak için kaç yol var?",
             "lead": "Okuldan çıktın, yağmur başladı. Şemsiye açabilir, yağmurluk giyebilir ya da bir saçak altında bekleyebilirsin. "
                     "Bir problemin tek bir çözümü yoktur.",
             "question": "Yağmurda ıslanmamak için başka hangi yolları sayabilirsin?",
             "link": "Geçen derste SCAMPER ile bir nesneden yeni fikirler çıkardık. Bugün bir probleme tek değil, birden fazla "
                     "çözüm bulacağız.",
             "svg": SVG["w7_acilis"]},
            {"kind": "kavram", "no": 1, "name": "Tek Problem, Çok Çözüm",
             "definition": "Bir problemin genellikle birden fazla çözümü vardır. Aklımıza gelen ilk çözümde durmaz, “Başka nasıl?” "
                           "diye sormaya devam ederiz.",
             "examples": ["Anahtar kayboluyor: zilli anahtarlık, kapı yanına askı, çantaya bağlı uzayan ip.",
                          "Okula geç kalmak: erken yatmak, iki alarm kurmak, çantayı akşamdan hazırlamak."],
             "ask": "Bir probleme neden tek çözüm yetmeyebilir?", "svg": SVG["w7_cok"]},
            {"kind": "kavram", "no": 2, "name": "Farklı Yönlerden Bakmak",
             "definition": "Çözümler farklı yönlerden gelebilir: nesneyi değiştirmek, yeri düzenlemek ya da yeni bir alışkanlık "
                           "edinmek. Her yönden en az bir çözüm aramak fikirlerimizi çeşitlendirir.",
             "examples": ["Nesne: anahtara zil takmak. Yer: kapının yanına askı koymak.",
                          "Alışkanlık: eve girer girmez anahtarı aynı yere bırakmak."],
             "ask": "Okula geç kalmak için bir nesne, bir yer ve bir alışkanlık çözümü söyleyebilir misin?", "svg": SVG["w7_yon"]},
            {"kind": "kavram", "no": 3, "name": "Çözüm Matrisi",
             "definition": "Çözüm matrisi, çözümleri yan yana yazdığımız bir tablodur. Her sütunda bir çözüm, onun çizimi ve kısa "
                           "açıklaması olur. Böylece çözümleri bir bakışta görürüz.",
             "examples": ["Üç sütun: zilli anahtarlık, kapı yanına askı, çantaya bağlı uzayan ip.",
                          "Altına her çözümün nasıl çalıştığını kısaca yazarız."],
             "ask": "Çözümleri tabloya yazmak neden işimizi kolaylaştırır?", "svg": SVG["w7_matris"]},
            {"kind": "kavram", "no": 4, "name": "Artı ve Eksi",
             "definition": "Her çözümün iyi yanları (artı) ve zayıf yanları (eksi) vardır. Artıları ve eksileri yazınca çözümleri "
                           "karşılaştırabiliriz. Hangisini seçeceğimize gelecek derste karar vereceğiz.",
             "examples": ["Zilli anahtarlık: artısı sallayınca öter, eksisi uzaktaysa duyulmaz.",
                          "Kapı yanına askı: artısı hep aynı yerde, eksisi asmayı unutabilirsin."],
             "ask": "Şemsiyenin artısı ve eksisi ne?", "svg": SVG["w7_artieksi"]},
            {"kind": "video", "title": "Emre'nin Kayıp Anahtarı",
             "note": "İzlerken bakın: Emre önce kaç çözüm buluyor, sonra kaç? Her çözümün eksisi ne?",
             "ask": "Emre hangi üç çözümü buldu?"},
            {"kind": "gorev", "no": 1, "title": "Tahtada Üç Çözümlü Matris",
             "steps": ["Problem: Anahtar kayboluyor.",
                       "Sınıf olarak üç farklı çözüm bulalım: nesne, yer, alışkanlık.",
                       "Her çözümü bir sütuna yazalım.",
                       "Her çözümün altına bir artı ve bir eksi yazalım."],
             "svg": SVG["w7_tahta"],
             "note": "Matrisi silmiyoruz; gelecek derste bu çözümlerden birini seçeceğiz."},
            {"kind": "gorev", "no": 2, "title": "Paint'te Çözüm Matrisi",
             "steps": ["Paint'te sayfayı Shift ile iki dikey çizgiyle üçe böl.",
                       "Her sütunun üstüne bir çözümün adını yaz.",
                       "Her çözümü şekillerle küçükçe çiz.",
                       "Altına yeşille artısını, kırmızıyla eksisini yaz.",
                       "Arkadaşına anlat ve kaydet."],
             "svg": SVG["w7_paint"],
             "note": "Anahtar problemini ya da 3. haftada fark ettiğin bir problemi seçebilirsin."},
            {"kind": "kontrol",
             "items": ["Bir problemin birden fazla çözümü olabileceğini anlatabiliyorum.",
                       "Bir probleme farklı yönlerden üç çözüm buldum.",
                       "Her çözümün bir artısını ve bir eksisini yazdım.",
                       "Paint'te üç sütunlu çözüm matrisimi kaydettim."],
             "extra": "Erken bitirdiysen: dördüncü bir çözüm bul ve eksisini nasıl giderebileceğini yaz."},
            {"kind": "gunluk",
             "question": "Bu hafta yaşadığın bir problem için üç farklı çözüm yaz.",
             "closing": "Son söz: İlk çözüm, son çözüm değildir."},
        ],
        "kahoot": {"title": "Oturum 7 - Birden Fazla Çözüm", "count": 20, "url": "https://create.kahoot.it/creator/66d9289e-f219-44f7-ae37-25851bc8f3bd"},
        "video": "assets/tasarim-7-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr07(svg, box, grid, HANDLE, _ust):
    s = _s07(svg, box, grid, HANDLE, _ust)
    return {"tasarim-7": {
        "title": "Üç Çözümlü Matris",
        "intro": "Bugün bir probleme üç farklı çözüm bulacak, Paint'te üç sütunlu bir matrise çizecek ve artı ile eksilerini "
                 "yazacaksın. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Problemi seç",
             "d": "Problem: Anahtar hep kayboluyor. İstersen 3. haftada fark ettiğin bir problemi de seçebilirsin.",
             "stuck": "Seçemezsen anahtar problemiyle devam et.",
             "svg": s["problem"]},
            {"t": "Üç çözüm düşün",
             "d": "Probleme üç farklı yönden bak: nesneyi değiştir, yeri düzenle, bir alışkanlık edin. Her yönden bir çözüm bul.",
             "stuck": "Nesne: anahtara zil tak. Yer: kapının yanına askı koy. Alışkanlık: anahtarı çantaya bağla.",
             "svg": s["uc"]},
            {"t": "Sayfayı üçe böl",
             "d": "Paint'i aç. Şekiller'den çizgiyi seç; Shift basılıyken iki dikey çizgi çizerek sayfayı üç sütuna böl.",
             "stuck": "Çizgiler eşit aralıklı olsun; tuvalin altındaki ölçüye bakabilirsin.",
             "svg": s["bol"]},
            {"t": "Başlıkları yaz",
             "d": "Metin aracıyla her sütunun üstüne bir çözümün adını yaz.",
             "stuck": "Kısa yaz: “Zilli anahtarlık” gibi.",
             "svg": s["baslik"]},
            {"t": "Birinci çözümü çiz",
             "d": "Şekillerle birinci çözümü küçükçe çiz ve boya.",
             "stuck": "Anahtar için daire ve dikdörtgen, zil için yamuk yeter.",
             "svg": s["ciz1"]},
            {"t": "Diğer çözümleri çiz",
             "d": "İkinci ve üçüncü çözümü de kendi sütunlarına çiz.",
             "stuck": "Benzer bir parçayı tekrar çizmek yerine Seç, Ctrl+C ve Ctrl+V ile kopyalayabilirsin.",
             "svg": s["ciz23"]},
            {"t": "Artıları yaz",
             "d": "Yeşil rengi seç. Her çözümün altına “+” ile iyi yanını yaz.",
             "stuck": "“Bu çözüm neden işe yarar?” diye sor.",
             "svg": s["arti"]},
            {"t": "Eksileri yaz",
             "d": "Kırmızı rengi seç. Her çözümün altına “−” ile zayıf yanını yaz.",
             "stuck": "“Bu çözüm nerede işe yaramayabilir?” diye sor.",
             "svg": s["eksi"]},
            {"t": "Arkadaşına anlat",
             "d": "Sıra arkadaşına üç çözümünü ve artı, eksilerini anlat. O da sana anlatsın.",
             "stuck": "“Birinci çözümüm ..., artısı ..., eksisi ...” diye başla.",
             "svg": s["anlat"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta7-cozumler” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
        ],
        "video": "assets/tasarim-7-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 8
_OLCUT08 = ("İşe yarar", "Yapılabilir", "Ucuz")
_KARAR08 = (("Zilli anahtarlık", (1, 2, 2)), ("Kapı yanına askı", (2, 3, 2)), ("Çantaya bağlı ip", (3, 2, 3)))


def _yildiz(cx, cy, r, fill="#facc15", lw=2):
    import math
    p = " ".join(f"{cx + (r if i % 2 == 0 else r * 0.45) * math.sin(math.pi * i / 5):.1f},"
                 f"{cy - (r if i % 2 == 0 else r * 0.45) * math.cos(math.pi * i / 5):.1f}" for i in range(10))
    return f'<polygon points="{p}" fill="{fill}" stroke="#111" stroke-width="{lw}"/>'


def _karar08(x, y, w, h, size=13, satir=3, puan=3, toplam=True, yildiz=True, lw=3, cizgi="#111", yazi="#111", zemin="#fff", rp="#b45309", rt="#2563eb"):
    """Karar matrisi: çözüm sütunu + üç ölçüt + toplam. puan: kaç ölçüt sütunu dolu."""
    c0 = w * 0.34
    cw = (w - c0) / 4
    rh = h / 4
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{zemin}" stroke="{cizgi}" stroke-width="{lw}"/>'
    for i in range(1, 4):
        s += f'<line x1="{x}" y1="{y + rh * i:.1f}" x2="{x + w}" y2="{y + rh * i:.1f}" stroke="{cizgi}" stroke-width="{lw}"/>'
    for j in range(4):
        xx = x + c0 + cw * j
        s += f'<line x1="{xx:.1f}" y1="{y}" x2="{xx:.1f}" y2="{y + h}" stroke="{cizgi}" stroke-width="{lw}"/>'
    ty = lambda r: round(y + rh * r + rh / 2 + size * 0.35, 1)
    s += _t(round(x + c0 / 2, 1), ty(0), "Çözüm", size, yazi, True)
    for j, o in enumerate(_OLCUT08 + ("Toplam",)):
        s += _t(round(x + c0 + cw * j + cw / 2, 1), ty(0), o, round(size * 0.85, 1), yazi if j < 3 else rt, True)
    en = max(range(3), key=lambda i: sum(_KARAR08[i][1]))
    for i, (ad, p) in enumerate(_KARAR08[:satir]):
        s += _t(round(x + 8, 1), ty(i + 1), ad, round(size * 0.85, 1), yazi, True, "start")
        for j in range(puan):
            s += _t(round(x + c0 + cw * j + cw / 2, 1), ty(i + 1), str(p[j]), round(size * 1.1, 1), rp, True)
        if toplam:
            s += _t(round(x + c0 + cw * 3 + cw / 2, 1), ty(i + 1), str(sum(p)), round(size * 1.2, 1), rt, True)
        if yildiz and toplam and i == en:
            s += _yildiz(round(x + w - size * 0.9, 1), round(y + rh * (i + 1) + rh / 2, 1), round(size * 0.7, 1))
    return s


def _pasta(cx, yb, k=1.0, renk="#92400e", ust="#fbcfe8", lw=3):
    return (f'<rect x="{cx - 40 * k:.1f}" y="{yb - 50 * k:.1f}" width="{80 * k:.1f}" height="{50 * k:.1f}" fill="{renk}" stroke="#111" stroke-width="{lw}"/>'
            f'<rect x="{cx - 40 * k:.1f}" y="{yb - 60 * k:.1f}" width="{80 * k:.1f}" height="{12 * k:.1f}" rx="{5 * k:.1f}" fill="{ust}" stroke="#111" stroke-width="{lw}"/>'
            f'<rect x="{cx - 3 * k:.1f}" y="{yb - 82 * k:.1f}" width="{6 * k:.1f}" height="{22 * k:.1f}" fill="#93c5fd" stroke="#111" stroke-width="{max(1, lw - 1)}"/>'
            f'<path d="M {cx} {yb - 92 * k:.1f} q {5 * k:.1f} {6 * k:.1f} 0 {10 * k:.1f} q {-5 * k:.1f} {-4 * k:.1f} 0 {-10 * k:.1f} Z" fill="#f97316"/>')


def _noktalar(x, y, n, r=6, aralik=16, renk="#dc2626", sira=10):
    return "".join(f'<circle cx="{x + (i % sira) * aralik}" cy="{y + (i // sira) * aralik}" r="{r}" fill="{renk}"/>' for i in range(n))


_OY08 = (5, 9, 14)

SVG["w8_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç pasta arasından seçim yapmak">'
    + "".join(_pasta(85 + i * 150, 160, 1.1, r, u) + _t(85 + i * 150, 190, a, 14, "#111", True)
              for i, (a, r, u) in enumerate((("çikolatalı", "#78350f", "#a16207"), ("meyveli", "#fde68a", "#f87171"), ("dondurmalı", "#e0f2fe", "#fbcfe8"))))
    + _t(235, 220, "Hangisini seçerdin? Neye bakarak?", 15, "#b45309", True)
    + '</svg>')

SVG["w8_secmek"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Çok fikirden bir fikir seçmek">'
    + "".join(_not(20 + (i % 3) * 52, 30 + (i // 3) * 52, 44, ("#fde68a", "#bfdbfe", "#fbcfe8")[i % 3]) for i in range(9))
    + _ok(185, 107, 245, 107, "#16a34a", 5)
    + '<path d="M 255 60 L 355 60 L 320 110 L 320 160 L 290 170 L 290 110 Z" fill="#e0f2fe" stroke="#111" stroke-width="3"/>'
    + _t(305, 52, "ölçütler", 14, "#2563eb", True)
    + _ok(365, 140, 395, 140, "#16a34a", 5)
    + _not(400, 115, 55, "#bbf7d0", (), 12, 3, True)
    + _t(235, 215, "Çok fikir → ölçüt süzgeci → en uygun fikir", 14, "#7d746a", True)
    + '</svg>')

SVG["w8_olcut"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Üç ölçüt: işe yarar mı, yapılabilir mi, ucuz mu">'
    + "".join(f'<rect x="{15 + i * 152}" y="30" width="136" height="110" rx="12" fill="#e0f2fe" stroke="#2563eb" stroke-width="3"/>'
              + _t(83 + i * 152, 75, o, 16, "#111", True) + _t(83 + i * 152, 105, "mı?", 16, "#111", True)
              for i, o in enumerate(_OLCUT08))
    + _t(235, 180, "Her ölçüte 1, 2 ya da 3 puan", 16, "#b45309", True)
    + _t(235, 205, "1 = az · 2 = orta · 3 = çok", 13, "#7d746a")
    + '</svg>')

SVG["w8_matris"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Karar matrisi: çözümler, ölçütler, puanlar ve toplam">'
    + _karar08(10, 15, 450, 200, 14)
    + '</svg>')

SVG["w8_oy"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Nokta oylaması">'
    + '<rect x="10" y="10" width="450" height="210" rx="6" fill="#14532d" stroke="#111" stroke-width="4"/>'
    + "".join(_t(30, 60 + i * 60, ad, 14, "#f5f5f4", True, "start") + _noktalar(215, 46 + i * 60, n, 5, 13, "#fde68a")
              for i, ((ad, _), n) in enumerate(zip(_KARAR08, (5, 9, 14))))
    + _t(235, 210, "her öğrenci bir nokta", 13, "#fde68a", True)
    + '</svg>')

SVG["w8_tahta"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tahtada karar matrisi">'
    + '<rect x="5" y="5" width="460" height="220" rx="6" fill="#14532d" stroke="#111" stroke-width="4"/>'
    + _karar08(15, 15, 440, 200, 13, 3, 3, True, False, 2, "#f5f5f4", "#f5f5f4", "#14532d", "#fde68a", "#93c5fd")
    + '</svg>')

SVG["w8_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: karar matrisi">'
    + _paint(15, 10, 440, 210, "metin", "karar - Paint")
    + _karar08(28, 78, 414, 128, 11, lw=2)
    + '</svg>')


def _s08(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    X, Y, W, H = 40, 100, 560, 210
    M = lambda **a: _karar08(X, Y, W, H, 17, **a)
    return {
        "hatirla": svg(_matris07(40, 20, 560, 230, 15) + _t(320, 290, "Geçen haftanın üç çözümü", 18, "#7d746a"), alt="Üç çözüm"),
        "olcut": svg("".join(f'<rect x="{30 + i * 200}" y="40" width="180" height="120" rx="14" fill="#e0f2fe" stroke="#2563eb" stroke-width="4"/>'
                             + _t(120 + i * 200, 92, o, 22, "#111", True) + _t(120 + i * 200, 126, "mı?", 22, "#111", True)
                             for i, o in enumerate(_OLCUT08))
                     + _t(320, 220, "1 = az · 2 = orta · 3 = çok", 22, "#b45309", True), alt="Ölçütler"),
        "tablo": svg(P("sekil") + M(satir=0, puan=0, toplam=False).replace("Çözüm", "").replace(">Toplam<", "><")
                     .replace(">İşe yarar<", "><").replace(">Yapılabilir<", "><").replace(">Ucuz<", "><"), alt="Tablo çizmek"),
        "baslik": svg(P("metin") + M(satir=0, puan=0, toplam=False), alt="Başlıklar"),
        "cozum": svg(P("metin") + M(puan=0, toplam=False), alt="Çözümler"),
        "puan": svg(P("metin") + M(toplam=False), alt="Puanlar"),
        "topla": svg(P("metin") + M(yildiz=False), alt="Toplam"),
        "yildiz": svg(P("sekil") + M(), alt="En yüksek puana yıldız"),
        "oy": svg('<rect x="30" y="20" width="580" height="290" rx="8" fill="#14532d" stroke="#111" stroke-width="5"/>'
                  + _t(320, 56, "Sınıfın nokta oylaması", 22, "#fde68a", True)
                  + "".join(_t(60, 115 + i * 70, ad, 20, "#f5f5f4", True, "start") + _noktalar(320, 98 + i * 70, n, 7, 19, "#fde68a")
                            for i, ((ad, _), n) in enumerate(zip(_KARAR08, _OY08)))
                  + _t(320, 296, "Senin matrisinle aynı mı çıktı?", 18, "#fde68a", True), alt="Nokta oylaması"),
        "kaydet": _kaydet(svg, "hafta8-karar"),
    }


def _ses08():
    return {"tasarim-8": {
        "course": "tasarim", "no": 8,
        "title": "Fikir Seçmek: Karar Matrisi",
        "aim": "Çok sayıda fikir arasından seçim yaparken beğeniye değil ölçütlere bakmak gerektiğini fark etmek; işe yarar, "
               "yapılabilir ve ucuz ölçütleriyle bir karar matrisi hazırlamak, puanları toplayıp en uygun çözümü seçmek.",
        "tool": "Paint",
        "uyarlama": "Yıllık plandaki Mentimeter oylaması yerine tahtada nokta oylaması yapılır: her öğrenci bir kez parmak kaldırır, "
                    "öğretmen tahtaya nokta koyar. Hesap ve internet gerekmez. Matriste 7. haftanın anahtar çözümleri kullanılır.",
        "backup": "Bilgisayarlar açılmazsa öğrenciler karar matrisini defterlerine çizip puanlar ve toplamı yazar.",
        "notebook": {
            "kazanim": "Ölçüt belirleyerek fikirleri karşılaştırır ve karar matrisiyle en uygun fikri seçer.",
            "etkinlik": "Fikir seçerken ölçütlere bakmanın önemi konuşuldu. Geçen haftanın anahtar çözümleri tahtada işe yarar, "
                        "yapılabilir ve ucuz ölçütleriyle puanlandı ve nokta oylaması yapıldı. Öğrenciler Paint'te karar matrisi hazırladı.",
        },
        "yol": ("4. yılda projesi için fikirleri arasından gerekçeli seçim yapacak. Bugün ölçütle karar vermeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Hangi pastayı seçerdin?",
             "lead": "Doğum günün için üç pasta var: çikolatalı, meyveli ve dondurmalı. Birini seçmen gerekiyor. Neye bakarak "
                     "karar verirsin: tadına mı, fiyatına mı, misafirlere mi?",
             "question": "Hangi pastayı seçerdin? Neye bakarak karar verdin?",
             "link": "Geçen hafta anahtar problemine üç çözüm bulduk. Bugün bunların arasından en uygununu nasıl seçeceğimizi öğreneceğiz.",
             "svg": SVG["w8_acilis"]},
            {"kind": "kavram", "no": 1, "name": "Fikir Seçmek",
             "definition": "Çok fikir ürettikten sonra aralarından en uygun olanı seçeriz. Seçerken “en çok hangisini beğendim” diye "
                           "değil, belirlediğimiz ölçütlere göre karar veririz.",
             "examples": ["Emre zilli anahtarlığı görüntüsü için beğendi, ama ölçütlere bakınca başka bir çözüm öne çıktı.",
                          "Bir okul gezisi için yer seçerken mesafeye, fiyata ve güvenliğe bakılır."],
             "ask": "Beğendiğin fikir her zaman en uygun fikir midir?", "svg": SVG["w8_secmek"]},
            {"kind": "kavram", "no": 2, "name": "Ölçüt",
             "definition": "Ölçüt, bir fikri değerlendirmek için sorduğumuz sorudur. Bugün üç ölçüt kullanıyoruz: İşe yarar mı? "
                           "Yapılabilir mi? Ucuz mu? Her ölçüte 1, 2 ya da 3 puan veririz.",
             "examples": ["İşe yarar mı: problemi gerçekten çözüyor mu?",
                          "Yapılabilir mi: elimizdeki imkânlarla yapabilir miyiz? Ucuz mu: az para mı tutar?"],
             "ask": "Bir oyuncak seçerken hangi ölçütlere bakardın?", "svg": SVG["w8_olcut"]},
            {"kind": "kavram", "no": 3, "name": "Karar Matrisi",
             "definition": "Karar matrisi, çözümleri satırlara, ölçütleri sütunlara yazdığımız bir tablodur. Her çözüme her ölçüt "
                           "için puan verir, puanları toplarız. En yüksek toplam, en uygun çözümü gösterir.",
             "examples": ["Çantaya bağlı ip: 3 + 2 + 3 = 8 puan.",
                          "Kapı yanına askı 7, zilli anahtarlık 5 puan aldı."],
             "ask": "İki çözümün toplamı eşit çıkarsa ne yaparız?", "svg": SVG["w8_matris"]},
            {"kind": "kavram", "no": 4, "name": "Nokta Oylaması",
             "definition": "Nokta oylamasında herkes en uygun bulduğu fikrin yanına bir nokta koyar; en çok nokta alan fikir görünür "
                           "olur. Karar matrisiyle birlikte kullanınca hem ölçütleri hem sınıfın görüşünü görürüz.",
             "examples": ["Tahtada her çözümün yanına parmak kaldıran her öğrenci için bir nokta konur.",
                          "Matrisle oylama aynı sonucu verirse kararımıza daha çok güveniriz."],
             "ask": "Oylama ile matris farklı sonuç verirse ne düşünürsün?", "svg": SVG["w8_oy"]},
            {"kind": "video", "title": "Emre Karar Veriyor",
             "note": "İzlerken bakın: Emre önce hangi çözümü beğeniyor? Ölçütlere bakınca hangi çözüm kazanıyor?",
             "ask": "Karar matrisinde hangi çözüm en yüksek puanı aldı?"},
            {"kind": "gorev", "no": 1, "title": "Tahtada Karar Matrisi ve Nokta Oylaması",
             "steps": ["Geçen haftanın üç anahtar çözümünü tahtaya yazalım.",
                       "Her çözüme üç ölçüt için 1-3 puan verelim.",
                       "Puanları toplayalım.",
                       "Nokta oylaması: her öğrenci bir kez parmak kaldırsın, sonuçları karşılaştıralım."],
             "svg": SVG["w8_tahta"],
             "note": "Puan verirken nedenini de söyleyelim: “İşe yarar 3, çünkü anahtar hiç düşmez.”"},
            {"kind": "gorev", "no": 2, "title": "Paint'te Karar Matrisi",
             "steps": ["Paint'te beş sütun ve dört satırlık bir tablo çiz.",
                       "Başlıkları ve kendi üç çözümünü yaz.",
                       "Her ölçüt için 1-3 puan ver.",
                       "Puanları topla, en yüksek puana yıldız koy.",
                       "Nokta oylamasıyla karşılaştır; kaydet."],
             "svg": SVG["w8_paint"],
             "note": "Geçen haftaki kendi çözümlerini kullanabilirsin."},
            {"kind": "kontrol",
             "items": ["Fikir seçerken ölçüte bakmanın neden önemli olduğunu söyleyebiliyorum.",
                       "Üç ölçütü sayabiliyorum: işe yarar, yapılabilir, ucuz.",
                       "Karar matrisinde puan verip topladım.",
                       "En uygun çözümümü yıldızla işaretleyip kaydettim."],
             "extra": "Erken bitirdiysen: dördüncü bir ölçüt ekle, örneğin “güzel görünür mü?”, ve sonucun değişip değişmediğine bak."},
            {"kind": "gunluk",
             "question": "Bu hafta verdiğin bir kararı düşün. Hangi ölçütlere bakmıştın?",
             "closing": "Son söz: Seçerken beğeniye değil, ölçüte bak."},
        ],
        "kahoot": {"title": "Oturum 8 - Fikir Seçmek", "count": 20, "url": "https://create.kahoot.it/creator/bc9e1ab8-5bc3-4c7f-9e8a-09bd4bb6ca6f"},
        "video": "assets/tasarim-8-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr08(svg, box, grid, HANDLE, _ust):
    s = _s08(svg, box, grid, HANDLE, _ust)
    return {"tasarim-8": {
        "title": "Karar Matrisi",
        "intro": "Bugün geçen haftanın üç çözümünü ölçütlere göre puanlayacak ve Paint'te bir karar matrisi hazırlayacaksın. "
                 "Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Çözümlerini hatırla",
             "d": "Geçen hafta bir probleme üç çözüm bulmuştun. Hangileriydi? Anahtar problemi için: zilli anahtarlık, kapı yanına "
                  "askı, çantaya bağlı ip.",
             "stuck": "Geçen haftanın resmini görmek için Paint'te Dosya → Aç → Resimler → hafta7-cozumler.",
             "svg": s["hatirla"]},
            {"t": "Ölçütleri öğren",
             "d": "Üç ölçüt: İşe yarar mı? Yapılabilir mi? Ucuz mu? Her birine 1 (az), 2 (orta) ya da 3 (çok) puan vereceksin.",
             "stuck": "Ucuz mu sorusunda 3 puan “çok ucuz” demektir.",
             "svg": s["olcut"]},
            {"t": "Tabloyu çiz",
             "d": "Paint'te yeni bir sayfa aç. Dikdörtgen çiz, sonra Shift ile çizgiler çizerek beş sütun ve dört satıra böl.",
             "stuck": "İlk sütunu biraz geniş bırak; çözüm adları oraya yazılacak.",
             "svg": s["tablo"]},
            {"t": "Başlıkları yaz",
             "d": "Üst satıra yaz: Çözüm, İşe yarar, Yapılabilir, Ucuz, Toplam.",
             "stuck": "Yazı sığmazsa yazı boyutunu küçült.",
             "svg": s["baslik"]},
            {"t": "Çözümleri yaz",
             "d": "İlk sütuna üç çözümünü alt alta yaz.",
             "stuck": "Kısa adlar kullan: “Çantaya bağlı ip” gibi.",
             "svg": s["cozum"]},
            {"t": "Puan ver",
             "d": "Her çözüme her ölçüt için 1, 2 ya da 3 puan yaz. Her puanın nedenini aklından söyle.",
             "stuck": "“İşe yarar 3, çünkü anahtar hiç düşmez” gibi düşün.",
             "svg": s["puan"]},
            {"t": "Topla",
             "d": "Her satırın puanlarını topla ve Toplam sütununa yaz.",
             "stuck": "3 + 2 + 3 = 8.",
             "svg": s["topla"]},
            {"t": "Yıldız koy",
             "d": "Şekiller'den yıldızı seç ve en yüksek toplamın yanına çiz; kova ile sarıya boya. Bu senin seçtiğin çözüm.",
             "stuck": "İki toplam eşitse “İşe yarar” puanı yüksek olanı seç.",
             "svg": s["yildiz"]},
            {"t": "Oylamayla karşılaştır",
             "d": "Tahtadaki nokta oylamasına bak. Sınıfın seçtiği çözüm ile senin matrisinin seçtiği çözüm aynı mı?",
             "stuck": "Farklıysa sorun değil; sıra arkadaşına nedenini anlat.",
             "svg": s["oy"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta8-karar” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
        ],
        "video": "assets/tasarim-8-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


# ---------------------------------------------------------------- TASARIM 9
def _yay09(x1, y1, x2, y2, n=9, a=8, col="#2563eb", lw=3):
    """İki nokta arasında zikzak (uzayan ip)."""
    import math
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    px, py = -uy, ux
    pts = [(x1, y1)]
    for i in range(1, n):
        t = i / n
        sgn = 1 if i % 2 else -1
        pts.append((x1 + ux * L * t + px * a * sgn, y1 + uy * L * t + py * a * sgn))
    pts.append((x2, y2))
    return f'<polyline points="{" ".join(f"{p:.1f},{q:.1f}" for p, q in pts)}" fill="none" stroke="{col}" stroke-width="{lw}"/>'


def _eskiz09(x, y, k=1.0, kilavuz=True, ana=True, ip=True, anahtar=True, ok=True, detay=True, lab=12, etiket=True):
    """Çantaya bağlı uzayan anahtarlık eskizi; yaklaşık 450 × 225, (x, y) sol üst."""
    s = ""
    if kilavuz:
        s += ('<rect x="20" y="50" width="150" height="130" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>'
              '<line x1="0" y1="180" x2="340" y2="180" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>'
              '<line x1="172" y1="105" x2="292" y2="140" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>'
              '<circle cx="305" cy="160" r="28" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>')
    if ana:
        s += ('<rect x="20" y="50" width="150" height="130" rx="14" fill="none" stroke="#111" stroke-width="4"/>'
              '<path d="M 20 85 Q 95 112 170 85" fill="none" stroke="#111" stroke-width="3"/>'
              '<path d="M 60 50 Q 95 4 130 50" fill="none" stroke="#111" stroke-width="4"/>')
    if ip:
        s += ('<rect x="164" y="96" width="14" height="18" rx="3" fill="#94a3b8" stroke="#111" stroke-width="2"/>'
              + _yay09(178, 105, 296, 140))
    if anahtar:
        s += _anahtar(300, 132, 0.9, "#111", -20)
    if ok:
        s += _ok(95, 200, 95, 184, "#16a34a", 3) + _ok(232, 200, 236, 132, "#16a34a", 3) + _ok(340, 202, 318, 188, "#16a34a", 3)
        if etiket:
            s += (_t(95, 214, "çanta", lab, "#111", True) + _t(225, 214, "uzayan ip", lab, "#111", True)
                  + _t(350, 214, "anahtar", lab, "#111", True))
    if detay:
        s += ('<circle cx="171" cy="105" r="16" fill="none" stroke="#dc2626" stroke-width="2"/>'
              '<line x1="185" y1="97" x2="350" y2="75" stroke="#dc2626" stroke-width="2"/>'
              '<circle cx="395" cy="68" r="48" fill="#fff" stroke="#dc2626" stroke-width="3"/>'
              '<rect x="378" y="42" width="30" height="42" rx="6" fill="#94a3b8" stroke="#111" stroke-width="3"/>'
              '<path d="M 393 84 L 393 98 Q 393 108 403 108" fill="none" stroke="#111" stroke-width="3"/>'
              '<line x1="385" y1="52" x2="401" y2="52" stroke="#111" stroke-width="2"/>'
              + _t(395, 134, "yakın plan: klips", lab, "#dc2626", True))
    return f'<g transform="translate({x} {y}) scale({k})">{s}</g>'


SVG["w9_acilis"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Bir fikri sözle anlatmak ve çizerek anlatmak">'
    + _balon(10, 10, 210, 120, 60, 160, "#7d746a", 3)
    + "".join(f'<line x1="26" y1="{32 + j * 16}" x2="{204 - (j % 3) * 22}" y2="{32 + j * 16}" stroke="#a8a29e" stroke-width="5"/>' for j in range(6))
    + _insan(40, 220, 0.5) + _t(140, 215, "uzun uzun anlatmak", 12, "#7d746a", True)
    + _eskiz09(240, 30, 0.5, kilavuz=False, ok=False, detay=False)
    + _t(355, 165, "tek bir çizim", 13, "#16a34a", True) + _t(355, 185, "“Hah, şimdi anladım!”", 13, "#16a34a", True)
    + '</svg>')

SVG["w9_eskiz"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Eskiz: çantaya bağlı uzayan anahtarlık taslağı">'
    + _eskiz09(10, 2, 1.0, kilavuz=False, detay=False)
    + '</svg>')

SVG["w9_kilavuz"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Kılavuz çizgileri: silik ince çizgilerle başlamak">'
    + _eskiz09(10, 2, 1.0, ana=False, ip=False, anahtar=False, ok=False, detay=False)
    + _t(395, 60, "önce silik,", 15, "#64748b", True) + _t(395, 82, "ince çizgiler", 15, "#64748b", True)
    + _t(395, 120, "sonra koyu", 15, "#111", True) + _t(395, 142, "çizgiler", 15, "#111", True)
    + '</svg>')

SVG["w9_etiket"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Etiket ve ok: parçaların adlarını göstermek">'
    + _eskiz09(10, 2, 1.0, kilavuz=False, detay=False, lab=14)
    + _t(400, 60, "ok + kısa ad", 15, "#16a34a", True)
    + '</svg>')

SVG["w9_detay"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Yakın plan: küçük bir parçayı büyüterek göstermek">'
    + _eskiz09(10, 2, 1.0, kilavuz=False, ok=False)
    + '</svg>')

SVG["w9_tahta"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Tahtada adım adım eskiz">'
    + '<rect x="5" y="5" width="460" height="220" rx="6" fill="#14532d" stroke="#111" stroke-width="4"/>'
    + "".join(f'<rect x="{18 + i * 112}" y="30" width="100" height="100" rx="8" fill="none" stroke="#f5f5f4" stroke-width="2"/>'
              + _t(68 + i * 112, 155, f"{i + 1}. {a}", 13, "#fde68a", True)
              for i, a in enumerate(("kılavuz", "ana çizgi", "ok + ad", "yakın plan")))
    + '<rect x="35" y="55" width="50" height="45" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/>'
    + '<rect x="147" y="55" width="50" height="45" rx="6" fill="none" stroke="#f5f5f4" stroke-width="3"/>' + _yay09(197, 72, 235, 85, 5, 4, "#93c5fd", 2)
    + '<rect x="259" y="55" width="40" height="40" rx="6" fill="none" stroke="#f5f5f4" stroke-width="3"/>' + _ok(320, 115, 300, 95, "#86efac", 3)
    + '<circle cx="404" cy="80" r="35" fill="none" stroke="#fca5a5" stroke-width="3"/>'
    + _t(235, 200, "Sınıf parça adlarını söyler, öğretmen çizer.", 13, "#f5f5f4")
    + '</svg>')

SVG["w9_paint"] = ('<svg viewBox="0 0 470 230" role="img" aria-label="Paint: eskiz">'
    + _paint(15, 10, 440, 210, "kalem", "eskiz - Paint")
    + _eskiz09(30, 74, 0.6, lab=13)
    + _t(395, 150, "Çantaya Bağlı", 11, "#111", True) + _t(395, 166, "Uzayan Anahtarlık", 11, "#111", True)
    + '</svg>')


def _s09(svg, box, grid, HANDLE, _ust):
    P = lambda v=None, b="Adsız - Paint": _paint(20, 10, 600, 320, v, b, 1.3)
    E = lambda v, **a: svg(P(v) + _eskiz09(90, 94, 0.98, **a), alt="Eskiz")
    return {
        "hatirla": svg(_karar08(60, 30, 520, 200, 17) + _t(320, 290, "Seçtiğimiz fikir: çantaya bağlı uzayan ip", 18, "#7d746a"), alt="Seçilen fikir"),
        "parca": svg("".join(f'<rect x="{30 + i * 150}" y="70" width="130" height="90" rx="12" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>'
                             + _t(95 + i * 150, 122, a, 20, "#111", True) for i, a in enumerate(("çanta", "klips", "uzayan ip", "anahtar")))
                     + _t(320, 230, "Önce parçaları say, sonra çiz.", 20, "#7d746a"), alt="Parçalar"),
        "kilavuz": E("sekil", ana=False, ip=False, anahtar=False, ok=False, detay=False),
        "ana": E("sekil", ip=False, anahtar=False, ok=False, detay=False),
        "ip": E("kalem", anahtar=False, ok=False, detay=False),
        "anahtar": E("sekil", ok=False, detay=False),
        "oklar": svg(P("sekil") + _eskiz09(90, 94, 0.98, detay=False, etiket=False), alt="Oklar"),
        "etiket": E("metin", detay=False, lab=14),
        "detay": E("sekil", lab=14),
        "kaydet": _kaydet(svg, "hafta9-eskiz"),
    }


def _ses09():
    return {"tasarim-9": {
        "course": "tasarim", "no": 9,
        "title": "Eskiz: Fikrimizi Çizerek Anlatmak",
        "aim": "Eskizin fikri hızlı ve anlaşılır biçimde gösteren basit bir taslak olduğunu fark etmek; kılavuz çizgileriyle "
               "başlayıp ana çizgileri, etiketleri, okları ve yakın planı ekleyerek seçilen fikrin eskizini çizmek.",
        "tool": "Paint",
        "uyarlama": "Eskiz kâğıt yerine Paint'te çizilir; kılavuz çizgileri için açık gri renk, ana çizgiler için siyah ve kalın "
                    "çizgi kullanılır. Tahtadaki örnek eskizi öğretmen sınıfla birlikte adım adım çizer.",
        "backup": "Bilgisayarlar açılmazsa öğrenciler eskizi defterlerine kurşun kalemle çizer: önce hafif, sonra bastırarak.",
        "notebook": {
            "kazanim": "Seçtiği fikrin eskizini kılavuz çizgileri, etiketler, oklar ve yakın planla çizer.",
            "etkinlik": "Eskizin ne olduğu ve nasıl çizildiği konuşuldu; tahtada sınıfla birlikte adım adım örnek eskiz çizildi. "
                        "Öğrenciler geçen hafta seçtikleri çantaya bağlı uzayan anahtarlığın eskizini Paint'te çizdi.",
        },
        "yol": ("4. yılda projesinin fikrini önce eskizle anlatacak. Bugün fikrini hızlı ve anlaşılır çizmeyi öğreniyor."),
        "slides": [
            {"kind": "acilis", "title": "Sözle mi, çizerek mi?",
             "lead": "Arkadaşına “çantaya klipsle takılan, çekince uzayan, bırakınca geri toplanan bir ip ve ucunda anahtar” diye "
                     "anlatıyorsun. Arkadaşın kafasında canlandıramıyor. Bir çizim yapınca hemen anlıyor.",
             "question": "Bir fikri anlatmak için sözle mi, çizimle mi daha kolay? Neden?",
             "link": "Geçen hafta karar matrisiyle en uygun çözümü seçtik: çantaya bağlı uzayan anahtarlık. Bugün bu fikri "
                     "çizerek anlatacağız.",
             "svg": SVG["w9_acilis"]},
            {"kind": "kavram", "no": 1, "name": "Eskiz",
             "definition": "Eskiz, bir fikri hızlıca gösteren basit bir çizimdir. Güzel olması değil, anlaşılır olması önemlidir. "
                           "Tasarımcılar bir şeyi yapmadan önce mutlaka eskizini çizer.",
             "examples": ["Bir mimar binayı önce bir kâğıda birkaç çizgiyle çizer.",
                          "Bir araba tasarımcısı yüzlerce eskiz çizip aralarından birini seçer."],
             "ask": "Bir eskizin güzel olması mı, anlaşılır olması mı daha önemli?", "svg": SVG["w9_eskiz"]},
            {"kind": "kavram", "no": 2, "name": "Kılavuz Çizgileri",
             "definition": "Kılavuz çizgileri, çizime başlarken kullandığımız silik ve ince çizgilerdir. Önce nesnenin ana şeklini "
                           "ve yerini bu çizgilerle belirler, sonra üzerinden koyu çizgilerle çizeriz.",
             "examples": ["Çantayı önce kesik çizgili bir dikdörtgenle, ipin yolunu tek bir çizgiyle gösteririz.",
                          "Paint'te kılavuz için açık gri, ana çizgi için siyah renk kullanırız."],
             "ask": "Neden hemen koyu çizgilerle başlamıyoruz?", "svg": SVG["w9_kilavuz"]},
            {"kind": "kavram", "no": 3, "name": "Etiket ve Ok",
             "definition": "Eskizde parçaların adlarını kısa etiketlerle yazar, oklarla hangi parçayı gösterdiğimizi belirtiriz. "
                           "Böylece eskizi gören herkes parçaları anlar.",
             "examples": ["“uzayan ip” yazısından ipe bir ok çizeriz.",
                          "Etiketler kısa olmalı: “anahtar”, “çanta”, “klips”."],
             "ask": "Etiket olmasaydı arkadaşın ipi neyle karıştırabilirdi?", "svg": SVG["w9_etiket"]},
            {"kind": "kavram", "no": 4, "name": "Yakın Plan",
             "definition": "Küçük ama önemli bir parçayı yanına büyük bir daire içinde ayrıca çizeriz. Buna yakın plan (detay) "
                           "denir. Böylece küçük parçanın nasıl çalıştığı görünür.",
             "examples": ["Çantaya takılan klipsi büyüterek yanına çizeriz.",
                          "Bir telefon eskizinde küçük düğmeyi büyüterek gösteririz."],
             "ask": "Senin fikrinde hangi küçük parçanın yakın planı gerekir?", "svg": SVG["w9_detay"]},
            {"kind": "video", "title": "Defne Eskiz Çiziyor",
             "note": "İzlerken bakın: Defne çizime nasıl başlıyor? Hangi parçayı büyüterek çiziyor?",
             "ask": "Defne çizime hangi çizgilerle başladı?"},
            {"kind": "gorev", "no": 1, "title": "Tahtada Adım Adım Eskiz",
             "steps": ["Öğretmen tahtada kılavuz çizgilerini çizer.",
                       "Sınıf parçaları sayar; öğretmen ana çizgileri çizer.",
                       "Öğrenciler parça adlarını söyler, oklar ve etiketler eklenir.",
                       "Klipsin yakın planı çizilir."],
             "svg": SVG["w9_tahta"],
             "note": "Tahtadaki eskiz mükemmel olmak zorunda değil; anlaşılır olması yeter."},
            {"kind": "gorev", "no": 2, "title": "Paint'te Eskiz",
             "steps": ["Açık gri renkle kılavuz çizgilerini çiz.",
                       "Siyah ve kalın çizgiyle ana şekilleri üzerinden çiz.",
                       "Uzayan ipi ve anahtarı ekle.",
                       "Oklar çiz ve parçaların adlarını yaz.",
                       "Klipsin yakın planını çiz; kaydet."],
             "svg": SVG["w9_paint"],
             "note": "Geçen hafta matrisinde başka bir çözüm seçtiysen onun eskizini çizebilirsin."},
            {"kind": "kontrol",
             "items": ["Eskizin ne olduğunu ve neden çizildiğini söyleyebiliyorum.",
                       "Çizime kılavuz çizgileriyle başladım.",
                       "Eskizime oklar ve etiketler ekledim.",
                       "Küçük bir parçanın yakın planını çizip eskizimi kaydettim."],
             "extra": "Erken bitirdiysen: aynı ürünü yandan gören ikinci bir küçük eskiz çiz."},
            {"kind": "gunluk",
             "question": "Eskiz çizmek fikrini anlatmana nasıl yardım etti?",
             "closing": "Son söz: İyi bir eskiz bin kelimeye bedeldir."},
        ],
        "kahoot": {"title": "Oturum 9 - Eskiz", "count": 20, "url": "https://create.kahoot.it/creator/9cba1242-b327-412e-88f4-8a727a6abee2"},
        "video": "assets/tasarim-9-video.mp4",
        "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                       "gönüllü bir öğrenci sesli okur."),
    }}


def _ogr09(svg, box, grid, HANDLE, _ust):
    s = _s09(svg, box, grid, HANDLE, _ust)
    return {"tasarim-9": {
        "title": "Paint'te Eskiz",
        "intro": "Bugün geçen hafta seçtiğin fikrin eskizini Paint'te çizeceksin: önce kılavuz çizgileri, sonra ana çizgiler, "
                 "oklar, etiketler ve yakın plan. Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Seçtiğin fikri hatırla",
             "d": "Geçen hafta karar matrisinde en yüksek puanı alan çözüm: çantaya bağlı uzayan ip. Kendi matrisinde başka bir "
                  "çözüm seçtiysen onu çizebilirsin.",
             "stuck": "Geçen haftanın resmi için Paint'te Dosya → Aç → Resimler → hafta8-karar.",
             "svg": s["hatirla"]},
            {"t": "Parçaları say",
             "d": "Çizmeden önce fikrinin parçalarını say: çanta, klips, uzayan ip, anahtar.",
             "stuck": "Parçaları arkadaşına söyle; o da eksik bir parça var mı diye baksın.",
             "svg": s["parca"]},
            {"t": "Kılavuz çizgileri",
             "d": "Paint'te yeni bir sayfa aç. Açık gri rengi seç. Şekiller'den dikdörtgen ve çizgiyle çantanın yerini ve ipin "
                  "yolunu ince çizgilerle çiz.",
             "stuck": "Rengi değiştirmek için Renk 1 kutusuna tıklayıp açık griyi seç.",
             "svg": s["kilavuz"]},
            {"t": "Ana çizgiler",
             "d": "Siyah rengi seç ve çizgi kalınlığını artır. Kılavuz çizgilerinin üzerinden çantayı, kapağını ve sapını çiz.",
             "stuck": "Kalınlık için Boyut düğmesine bas ve kalın bir çizgi seç.",
             "svg": s["ana"]},
            {"t": "Uzayan ipi çiz",
             "d": "Çantanın yanına küçük bir klips çiz. Kalem aracıyla klipsten anahtara doğru zikzak bir ip çiz; ip uzayabilir.",
             "stuck": "Zikzak için fareyi küçük adımlarla bir yukarı bir aşağı oynat.",
             "svg": s["ip"]},
            {"t": "Anahtarı çiz",
             "d": "İpin ucuna anahtarı çiz: bir daire ve uzun bir dikdörtgen yeter.",
             "stuck": "Daireyi Shift ile çizersen yuvarlak olur.",
             "svg": s["anahtar"]},
            {"t": "Oklar ekle",
             "d": "Şekiller'den oku seç. Her parçaya, altına yazacağın etiketten bir ok çiz.",
             "stuck": "Okları yeşil renkle çizersen çizimden ayrılır.",
             "svg": s["oklar"]},
            {"t": "Etiketleri yaz",
             "d": "Metin aracıyla okların ucuna kısa adlar yaz: çanta, uzayan ip, anahtar.",
             "stuck": "Etiketleri çizimin üstüne değil, boş yere yaz.",
             "svg": s["etiket"]},
            {"t": "Yakın plan",
             "d": "Klipsin etrafına küçük kırmızı bir daire çiz. Yanına büyük bir daire çiz ve içine klipsi büyük çiz. İki daireyi "
                  "bir çizgiyle birleştir.",
             "stuck": "Büyük dairenin içi boş kalsın diye Şekil Doldurma'yı kapalı bırak.",
             "svg": s["detay"]},
            {"t": "Kaydet",
             "d": "Dosya → Farklı kaydet → PNG. Adı “hafta9-eskiz” olsun, Resimler klasörüne kaydet.",
             "stuck": "Kaydet penceresinde soldan Resimler'i seç.",
             "svg": s["kaydet"]},
        ],
        "video": "assets/tasarim-9-paint.mp4",
        "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
        "video_step": ("Paint videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
    }}


def register_tasarim(SESSIONS, STUDENT, svg, box, grid, HANDLE, _ust):
    SESSIONS.update(_sessions())
    SESSIONS.update(_ses14())
    SESSIONS.update(_ses15())
    SESSIONS.update(_ses16())
    SESSIONS.update(_ses17())
    SESSIONS.update(_ses18())
    SESSIONS.update(_ses19())
    SESSIONS.update(_ses20())
    SESSIONS.update(_ses21())
    SESSIONS.update(_ses22())
    SESSIONS.update(_ses23())
    SESSIONS.update(_ses24())
    SESSIONS.update(_ses25())
    SESSIONS.update(_ses26())
    SESSIONS.update(_ses27())
    SESSIONS.update(_ses28())
    SESSIONS.update(_ses29())
    SESSIONS.update(_ses30())
    SESSIONS.update(_ses31())
    SESSIONS.update(_ses32())
    SESSIONS.update(_ses33())
    SESSIONS.update(_ses34())
    SESSIONS.update(_ses01())
    SESSIONS.update(_ses02())
    SESSIONS.update(_ses03())
    SESSIONS.update(_ses04())
    SESSIONS.update(_ses05())
    SESSIONS.update(_ses06())
    SESSIONS.update(_ses07())
    SESSIONS.update(_ses08())
    SESSIONS.update(_ses09())
    STUDENT.update(_students(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr14(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr15(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr16(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr17(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr18(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr19(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr20(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr21(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr22(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr23(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr24(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr25(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr26(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr27(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr28(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr29(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr30(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr31(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr32(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr33(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr34(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr01(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr02(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr03(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr04(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr05(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr06(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr07(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr08(svg, box, grid, HANDLE, _ust))
    STUDENT.update(_ogr09(svg, box, grid, HANDLE, _ust))
