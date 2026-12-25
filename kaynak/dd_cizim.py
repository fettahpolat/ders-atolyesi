# -*- coding: utf-8 -*-
"""Dijital Dünya 101 çizim kitaplığı (oturum 1-9 ve 17-34).

Her resim küçük simgelerden kurulur; oturum dosyaları yalnızca tarif yazar:
    Z("başlık", "zarf:mektup", "sunucu:depo")        oklu zincir
    K("başlık", "kilit:güçlü:+", "anahtar:zayıf:-")  yan yana, tik ya da çarpı
    E("ekran altı yazısı", "klasor:Resimler", "[Başla]", "[*seçili]")  öğrenci ekranı
    P("1. satır", "2. satır")                        kâğıt
Simge adları S sözlüğündedir. Renkler ve çizgi kalınlığı 10-16. oturumlarla aynıdır.
"""
import html

A, AC, KIR, YES = "#0e7490", "#cffafe", "#dc2626", "#16a34a"


def _r(x, y, w, h, rx=0, f="none", ek=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}"{ek}/>'


def _c(x, y, r, f="none", ek=""):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"{ek}/>'


def _p(d, f="none", ek=""):
    return f'<path d="{d}" fill="{f}"{ek}/>'


def _y(x, y, s, n=30, renk="#111"):
    return (f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{n}" font-weight="700" '
            f'fill="{renk}" stroke="none">{s}</text>')


_KISI = _c(50, 28, 17) + _p("M 18 90 a 32 34 0 0 1 64 0")
_KAGIT = _p("M 24 8 h 38 l 18 18 v 66 h -56 z M 62 8 v 18 h 18")
_EKRAN = _r(8, 14, 84, 56, 6)

S = {
    "pc": _EKRAN + _p("M 50 70 v 16 M 30 88 h 40"),
    "kasa": _r(26, 8, 48, 84, 5) + _p("M 36 24 h 28 M 36 36 h 28") + _c(50, 70, 7, AC),
    "islemci": _r(26, 26, 48, 48, 4, AC) + _p("M 38 26 v -14 M 50 26 v -14 M 62 26 v -14 M 38 74 v 14 M 50 74 v 14 M 62 74 v 14 "
                                              "M 26 38 h -14 M 26 50 h -14 M 26 62 h -14 M 74 38 h 14 M 74 50 h 14 M 74 62 h 14"),
    "anakart": _r(10, 10, 80, 80, 4) + _r(22, 22, 26, 26, 2, AC) + _p("M 62 22 v 40 M 74 22 v 40 M 22 62 h 24 M 22 76 h 50"),
    "bellek": _r(6, 32, 88, 34, 3) + _r(18, 40, 14, 16, 1, AC) + _r(43, 40, 14, 16, 1, AC) + _r(68, 40, 14, 16, 1, AC)
              + _p("M 16 66 v 9 M 30 66 v 9 M 44 66 v 9 M 58 66 v 9 M 72 66 v 9 M 86 66 v 9"),
    "disk": _r(16, 8, 68, 84, 6) + _c(50, 44, 24, AC) + _c(50, 44, 5, "#111") + _p("M 72 78 L 54 52"),
    "klavye": _r(4, 26, 92, 48, 6) + _p("M 16 40 h 6 M 32 40 h 6 M 48 40 h 6 M 64 40 h 6 M 80 40 h 4 M 16 52 h 6 M 32 52 h 6 M 48 52 h 6 M 64 52 h 6 M 80 52 h 4 M 30 64 h 40"),
    "fare": _r(28, 14, 44, 74, 22) + _p("M 50 14 v 30 M 28 46 h 44"),
    "yazici": _r(10, 36, 80, 36, 5) + _r(26, 10, 48, 26) + _r(26, 60, 48, 32, 0, "#fff"),
    "uygulama": _r(8, 14, 84, 72, 6) + _p("M 8 32 h 84") + _r(20, 44, 24, 28, 2, AC) + _p("M 56 48 h 24 M 56 62 h 24"),
    "klasor": _p("M 8 24 h 30 l 9 11 h 45 v 51 h -84 z", "#fef3c7"),
    "dosya": _KAGIT + _p("M 36 44 h 32 M 36 58 h 32 M 36 72 h 20"),
    "kagit": _KAGIT,
    "resim": _r(8, 16, 84, 68, 5) + _c(30, 38, 8, "#fde68a") + _p("M 8 74 L 36 52 L 54 68 L 70 48 L 92 68"),
    "zarf": _r(8, 24, 84, 54, 4) + _p("M 8 26 L 50 56 L 92 26"),
    "sunucu": _r(18, 8, 64, 24, 4) + _r(18, 38, 64, 24, 4, AC) + _r(18, 68, 64, 24, 4) + _p("M 30 20 h 2 M 30 50 h 2 M 30 80 h 2 M 52 20 h 18 M 52 50 h 18 M 52 80 h 18"),
    "yonlendirici": _r(8, 54, 84, 30, 5) + _p("M 26 54 v -34 M 74 54 v -34 M 24 69 h 2 M 38 69 h 2 M 52 69 h 2") + _p("M 38 30 a 16 16 0 0 1 24 0", ek=f' stroke="{A}"'),
    "kablo": _p("M 4 22 q 12 -12 24 0 t 24 0 t 24 0 t 24 0", ek=f' stroke="{A}"') + _p("M 4 70 q 24 -18 46 0 t 46 0") + _p("M 4 82 q 24 -18 46 0 t 46 0") + _p("M 4 96 h 92"),
    "dunya": _c(50, 50, 40, AC) + _p("M 10 50 h 80 M 50 10 q -36 40 0 80 M 50 10 q 36 40 0 80"),
    "kilit": _r(18, 44, 64, 46, 6, AC) + _p("M 32 44 v -14 a 18 18 0 0 1 36 0 v 14 M 50 60 v 14"),
    "anahtar": _c(28, 50, 18, "#fef3c7") + _p("M 46 50 h 46 M 78 50 v 16 M 90 50 v 12"),
    "kalkan": _p("M 50 8 L 86 20 V 48 Q 84 78 50 93 Q 16 78 14 48 V 20 z", AC) + _p("M 34 50 l 12 13 l 22 -27"),
    "kisi": _KISI,
    "uzgun": _c(50, 50, 40) + _p("M 34 40 v 4 M 66 40 v 4 M 32 72 q 18 -18 36 0"),
    "mutlu": _c(50, 50, 40, "#fef3c7") + _p("M 34 38 v 4 M 66 38 v 4 M 30 58 q 20 24 40 0"),
    "ekip": _c(30, 32, 13) + _c(70, 32, 13) + _p("M 6 84 a 24 28 0 0 1 48 0 M 46 84 a 24 28 0 0 1 48 0"),
    "ev": _p("M 8 48 L 50 12 L 92 48 M 20 40 v 50 h 60 v -50 M 42 90 v -26 h 16 v 26"),
    "okul": _p("M 6 90 v -42 h 88 v 42 z M 30 48 L 50 26 L 70 48 M 50 26 v -18 h 18 v 9 h -18") + _r(42, 66, 16, 24, 0, AC),
    "soru": _y(50, 82, "?", 92, A),
    "unlem": _p("M 50 10 L 94 88 H 6 z", "#fef3c7") + _p("M 50 38 v 24 M 50 74 v 2"),
    "tik": _p("M 14 52 L 40 78 L 88 22", ek=f' stroke="{YES}" stroke-width="10"'),
    "carpi": _p("M 20 20 L 80 80 M 80 20 L 20 80", ek=f' stroke="{KIR}" stroke-width="10"'),
    "balon": _p("M 8 16 h 84 v 50 h -46 l -20 20 v -20 h -18 z") + _p("M 24 34 h 52 M 24 48 h 34"),
    "kotubalon": _p("M 8 16 h 84 v 50 h -46 l -20 20 v -20 h -18 z", "#fee2e2", f' stroke="{KIR}"') + _p("M 28 32 l 14 16 M 42 32 l -14 16 M 58 32 l 14 16 M 72 32 l -14 16", ek=f' stroke="{KIR}"'),
    "parmak": _p("M 50 92 v -32 M 38 88 v -36 a 12 12 0 0 1 24 0 v 34 M 26 80 v -28 a 24 24 0 0 1 48 0 v 28 M 14 66 v -16 a 36 36 0 0 1 72 0 v 16", ek=f' stroke="{A}"'),
    "ayak": "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="16" fill="{AC}"/>' + _c(x, y - 25, 4, "#111") for x, y in ((28, 74), (64, 50))) ,
    "telefon": _r(28, 6, 44, 88, 8) + _p("M 28 20 h 44 M 28 76 h 44 M 48 85 h 4"),
    "tv": _r(6, 24, 88, 56, 6) + _p("M 34 6 L 50 24 L 66 6 M 26 90 h 48"),
    "saat": _c(50, 50, 40) + _p("M 50 24 v 26 l 18 12"),
    "kitap": _p("M 50 22 Q 30 8 8 16 V 80 Q 30 72 50 86 Q 70 72 92 80 V 16 Q 70 8 50 22 V 86"),
    "buyutec": _c(42, 42, 28, AC) + _p("M 62 62 L 90 90", ek=' stroke-width="10"'),
    "gazete": _r(10, 12, 80, 76, 3) + _p("M 22 28 h 56 M 22 44 h 22 M 22 56 h 22 M 22 70 h 56") + _r(54, 42, 24, 18, 0, AC),
    "robot": _r(18, 30, 64, 54, 8) + _p("M 50 30 v -14 M 36 70 h 28") + _c(50, 12, 5, "#111") + _c(36, 50, 6, A) + _c(64, 50, 6, A),
    "kalp": _p("M 50 88 Q 6 54 10 32 Q 16 10 36 14 Q 46 16 50 28 Q 54 16 64 14 Q 84 10 90 32 Q 94 54 50 88 z", "#fecaca"),
    "terazi": _p("M 50 40 L 34 88 H 66 z", AC) + _p("M 6 48 L 94 32", ek=' stroke-width="8"') + _r(10, 24, 18, 18) + _c(82, 22, 9),
    "agac": _p("M 50 92 V 60") + _p("M 50 6 L 82 62 H 18 z", "#dcfce7"),
    "top": _c(50, 50, 38) + _p("M 50 34 l 16 12 l -6 18 h -20 l -6 -18 z M 50 34 V 12 M 66 46 l 20 -8 M 60 64 l 12 18 M 40 64 l -12 18 M 34 46 l -20 -8", ek=' stroke-width="4"'),
    "kamera": _r(6, 28, 60, 46, 6) + _p("M 66 46 L 94 30 V 72 L 66 58") + _c(24, 44, 5, KIR),
    "mikrofon": _r(36, 6, 28, 48, 14, AC) + _p("M 24 42 a 26 26 0 0 0 52 0 M 50 68 v 20 M 32 90 h 36"),
    "nota": _c(28, 76, 12, "#111") + _c(72, 66, 12, "#111") + _p("M 40 76 V 22 L 84 12 V 66"),
    "film": _r(8, 20, 84, 60, 3) + _p("M 8 34 h 84 M 8 66 h 84 M 36 34 v 32 M 64 34 v 32 M 18 27 h 4 M 38 27 h 4 M 58 27 h 4 M 78 27 h 4 M 18 73 h 4 M 38 73 h 4 M 58 73 h 4 M 78 73 h 4"),
    "makas": _c(24, 76, 13) + _c(76, 76, 13) + _p("M 32 66 L 72 10 M 68 66 L 28 10"),
    "palet": _p("M 50 10 a 42 40 0 1 0 6 80 q 8 -4 2 -14 q -4 -12 10 -12 h 14 q 12 -2 10 -18 a 42 40 0 0 0 -42 -36 z") + _c(30, 38, 6, KIR) + _c(52, 26, 6, "#eab308") + _c(74, 38, 6, "#2563eb") + _c(28, 62, 6, YES),
    "yazi": _y(38, 84, "A", 88) + _y(80, 84, "a", 48, A),
    "slayt": _r(8, 12, 84, 56, 3) + _p("M 50 68 v 12 M 50 78 L 32 94 M 50 78 L 68 94 M 20 26 h 34") + _r(58, 34, 24, 24, 0, AC),
    "doluslayt": _r(8, 12, 84, 56, 3) + _p("M 50 68 v 12 M 50 78 L 32 94 M 50 78 L 68 94") + _p("M 16 21 h 68 M 16 29 h 68 M 16 37 h 68 M 16 45 h 68 M 16 53 h 68 M 16 61 h 60", ek=' stroke-width="3"'),
    "afis": _r(20, 6, 60, 88, 3) + _y(50, 32, "SU", 24, A) + _p("M 50 40 Q 34 62 50 70 Q 66 62 50 40 z", AC) + _p("M 34 82 h 32"),
    "damla": _p("M 50 8 Q 18 52 20 66 a 30 26 0 0 0 60 0 Q 82 52 50 8 z", AC),
    "cop": _p("M 22 28 h 56 l -6 64 h -44 z M 14 28 h 72 M 38 28 v -14 h 24 v 14 M 42 42 v 36 M 58 42 v 36"),
    "kalem": _p("M 14 86 L 20 64 L 70 14 L 86 30 L 36 80 z M 60 24 L 76 40", "#fef3c7"),
    "imza": _KAGIT + _p("M 34 42 h 34") + _p("M 32 74 q 8 -18 12 0 t 12 -4 t 14 2", ek=f' stroke="{A}"'),
    "yildiz": _p("M 50 8 L 62 38 L 94 40 L 69 60 L 78 92 L 50 74 L 22 92 L 31 60 L 6 40 L 38 38 z", "#fde68a"),
    "kupa": _p("M 26 10 h 48 v 24 q 0 26 -24 28 q -24 -2 -24 -28 z M 26 18 h -16 q 0 24 20 26 M 74 18 h 16 q 0 24 -20 26 M 50 62 v 18 M 30 90 h 40 M 38 80 h 24", "#fde68a"),
    "isik": _r(32, 4, 36, 92, 10) + _c(50, 22, 10, "#ef4444") + _c(50, 50, 10, "#facc15") + _c(50, 78, 10, "#22c55e"),
    "takvim": _r(10, 18, 80, 72, 5) + _p("M 10 38 h 80 M 30 8 v 18 M 70 8 v 18 M 26 54 h 8 M 46 54 h 8 M 66 54 h 8 M 26 72 h 8 M 46 72 h 8"),
    "megafon": _p("M 10 40 v 20 h 20 L 72 84 V 16 L 30 40 z M 30 60 l 6 28 h 12 l -6 -22 M 82 36 q 10 14 0 28"),
    "ampul": _p("M 34 64 q -20 -14 -14 -36 a 31 27 0 0 1 60 0 q 6 22 -14 36 v 10 h -32 z M 38 84 h 24 M 42 94 h 16", "#fef3c7"),
    "hedef": _c(50, 50, 40) + _c(50, 50, 24, AC) + _c(50, 50, 7, KIR),
    "pizza": _c(50, 50, 40, "#fef3c7") + _p("M 50 10 V 90 M 10 50 H 90") + _p("M 50 50 V 10 A 40 40 0 0 1 90 50 z", "#fdba74"),
    "telif": _c(50, 50, 40) + _p("M 66 36 a 21 21 0 1 0 0 28"),
    "uyku": _p("M 66 80 A 38 38 0 1 1 52 12 A 30 30 0 0 0 66 80 z", "#fde68a") + _y(82, 34, "z", 32) + _y(66, 52, "z", 22),
    "goz": _p("M 6 50 Q 50 6 94 50 Q 50 94 6 50 z") + _c(50, 50, 14, A),
    "oyun": _p("M 24 28 h 52 q 20 4 20 40 q -4 20 -24 -4 h -44 q -20 24 -24 4 q 0 -36 20 -40 z M 30 42 v 16 M 22 50 h 16") + _c(68, 44, 4, "#111") + _c(76, 54, 4, "#111"),
    "kaydir": _r(28, 6, 44, 70, 8) + _p("M 50 20 v 34 M 38 42 l 12 14 l 12 -14 M 50 82 v 2 M 50 92 v 2", ek=f' stroke="{A}"'),
    "zil": _p("M 18 74 q 12 -8 12 -32 a 20 22 0 0 1 40 0 q 0 24 12 32 z M 42 82 a 8 8 0 0 0 16 0", "#fef3c7") + _c(76, 22, 12, KIR),
    "dur": _p("M 32 8 h 36 l 24 24 v 36 l -24 24 h -36 l -24 -24 v -36 z", "#fee2e2", f' stroke="{KIR}"') + _y(50, 60, "DUR", 27, KIR),
    "liste": _r(16, 8, 68, 84, 4) + _p("M 26 28 l 5 6 l 9 -12 M 26 52 l 5 6 l 9 -12 M 26 76 l 5 6 l 9 -12", ek=f' stroke="{YES}"') + _p("M 52 28 h 22 M 52 52 h 22 M 52 76 h 22"),
    "kutu": _r(12, 20, 76, 64, 4) + _p("M 12 42 h 76"),
    "cizgi": _p("M 6 50 h 88"),
    "okyukari": _p("M 50 88 V 14 M 22 42 L 50 14 L 78 42"),
    "okasagi": _p("M 50 12 V 86 M 22 58 L 50 86 L 78 58"),
    "oksag": _p("M 12 50 H 86 M 58 22 L 86 50 L 58 78"),
    "oksol": _p("M 88 50 H 14 M 42 22 L 14 50 L 42 78"),
    "grafik": _p("M 12 10 V 90 H 92") + _r(24, 56, 14, 34, 2, "#cffafe") + _r(46, 36, 14, 54, 2, "#fef3c7") + _r(68, 20, 14, 70, 2, "#dcfce7"),
    "satirlar": _p("M 10 20 h 80 M 10 40 h 80 M 10 60 h 80 M 10 80 h 50"),
    "kapat": _r(8, 14, 84, 56, 4, "#374151") + _p("M 50 70 v 16 M 28 88 h 44") + _p("M 50 28 v 16", ek=' stroke="#fff"') + _p("M 38 34 a 16 16 0 1 0 24 0", ek=' stroke="#fff"'),
    "hediye": _r(12, 40, 76, 50, 3, "#fee2e2") + _p("M 50 40 v 50 M 6 24 h 88 v 16 h -88 z M 50 24 q -26 -2 -20 -14 q 10 -8 20 14 q 10 -22 20 -14 q 6 12 -20 14"),
}


def _sar(s, en):
    """Yazıyı en fazla `en` harflik satırlara böler; | elle satır sonudur."""
    out = []
    for parca in s.split("|"):
        sat = ""
        for w in parca.split():
            if sat and len(sat) + 1 + len(w) > en:
                out.append(sat)
                sat = w
            else:
                sat = (sat + " " + w).strip()
        out.append(sat)
    return out


def _yazi(cx, y, s, gen, n=18, renk="#111"):
    sat = _sar(s, max(6, int(gen / (n * 0.56))))
    return "".join(f'<text x="{cx:.0f}" y="{y + i * (n + 4):.0f}" text-anchor="middle" font-size="{n}" fill="{renk}">{html.escape(t, quote=False)}</text>'
                   for i, t in enumerate(sat))


def ikon(ad, x, y, b):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({b / 100:.3f})" fill="none" stroke="#111" stroke-width="5" '
            f'stroke-linecap="round" stroke-linejoin="round">{S[ad]}</g>')


def _sahne(etiket, parcalar, ok, W=470, H=220):
    n = len(parcalar)
    g = W / n
    b = min(108 if n < 3 else 92, g - (34 if ok else 18))
    ic = ""
    for i, p in enumerate(parcalar):
        ad, _, yazi = p.partition(":")
        im = yazi[-1] if yazi[-2:] in (":+", ":-") else ""
        yazi = yazi[:-2] if im else yazi
        cx = g * i + g / 2
        ic += '<g class="p">' + ikon(ad, cx - b / 2, 26, b)
        renk = {"+": YES, "-": KIR}.get(im, "#111")
        if im == "+":
            ic += ikon("tik", cx + b / 2 - 12, 8, 34)
        if im == "-":
            ic += ikon("carpi", cx + b / 2 - 12, 8, 30)
        ic += _yazi(cx, 26 + b + 32, yazi, g - 8, 19 if n < 4 else 17, renk)
        if ok and i < n - 1:
            ox = g * (i + 1)
            oy = 26 + b / 2
            ic += (f'<path d="M {ox - 13:.0f} {oy:.0f} h 15" stroke="{A}" stroke-width="6"/>'
                   f'<path d="M {ox + 1:.0f} {oy - 9:.0f} l 13 9 l -13 9 z" fill="{A}"/>')
        ic += "</g>"
    return f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{html.escape(etiket)}">{ic}</svg>'


def Z(etiket, *p):
    return _sahne(etiket, p, True)


def K(etiket, *p):
    return _sahne(etiket, p, False)


def E(etiket, *p):
    """Öğrenci ekranı: '[yazı]' düğme, '[*yazı]' seçili düğme, 'simge:yazı' resim, '"yazı' düz satır."""
    ic, dug, sim, sat = "", [], [], []
    for x in p:
        (dug if x.startswith("[") else sat if x.startswith('"') else sim).append(x)
    y = 78
    for s in sat:
        ic += f'<text x="320" y="{y + 20}" text-anchor="middle" font-size="22" fill="#111">{html.escape(s[1:], quote=False)}</text>'
        y += 36
    if sim:
        g = 480 / len(sim)
        b = min(96, g - 20, 296 - y - (66 if dug else 0) - 44)
        for i, s in enumerate(sim):
            ad, _, yz = s.partition(":")
            cx = 80 + g * i + g / 2
            ic += ikon(ad, cx - b / 2, y, b) + _yazi(cx, y + b + 24, yz, g - 8, 18)
        y += b + 50
    if dug:
        satir = [dug[i:i + 3] for i in range(0, len(dug), 3)]
        h = 48
        y = max(y, 292 - len(satir) * (h + 10)) if sim or sat else 178 - len(satir) * (h + 10) / 2
        for r in satir:
            g = 470 / len(r)
            for i, s in enumerate(r):
                sec = s.startswith("[*")
                yz = s.strip("[]*")
                w = min(g - 10, max(90, len(yz) * 12 + 34))
                cx = 85 + g * i + g / 2
                n = min(20, int((w - 12) / (len(yz) * 0.56)))
                ic += (f'<rect x="{cx - w / 2:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h}" rx="11" fill="{AC if sec else "#fff"}" '
                       f'stroke="{A if sec else "#111"}" stroke-width="4"/><text x="{cx:.0f}" y="{y + 31:.0f}" text-anchor="middle" '
                       f'font-size="{n}" font-weight="700" fill="#111">{html.escape(yz, quote=False)}</text>')
            y += h + 10
    return (f'<svg viewBox="0 0 640 340" role="img" aria-label="{html.escape(etiket)}">'
            '<rect x="70" y="20" width="500" height="280" rx="14" fill="none" stroke="#111" stroke-width="6"/>'
            '<line x1="70" y1="58" x2="570" y2="58" stroke="#111" stroke-width="4"/>'
            '<circle cx="94" cy="39" r="6" fill="#111"/><circle cx="114" cy="39" r="6" fill="#111"/><circle cx="134" cy="39" r="6" fill="#111"/>'
            f'{ic}<text x="320" y="326" text-anchor="middle" font-size="20" fill="#7d746a">{html.escape(etiket, quote=False)}</text></svg>')


def P(*satirlar):
    """Kâğıt: her satıra numara ve kısa yazı."""
    ic = "".join(f'<text x="165" y="{88 + i * 58}" font-size="21" fill="#111"><tspan font-weight="700">{i + 1}.</tspan> {html.escape(s, quote=False)}</text>'
                 f'<line x1="165" y1="{98 + i * 58}" x2="475" y2="{98 + i * 58}" stroke="#cfc6b8" stroke-width="3"/>'
                 for i, s in enumerate(satirlar))
    return ('<svg viewBox="0 0 640 340" role="img" aria-label="Kâğıda yazılanlar">'
            f'<rect x="140" y="26" width="360" height="288" fill="#fff" stroke="#111" stroke-width="6"/>{ic}</svg>')


def atolye_ac(ad, *bolum):
    """Öğrenci sayfasının ortak ilk adımı: atölyeyi aç."""
    return ("Atölyeyi aç",
            f"Oturum sayfasındaki Öğrenci köşesinden “Atölyeyi aç: {ad}” düğmesine bas. Üstte sıralı bölümler göreceksin; 1. bölümden başla.",
            "Sayfa açılmazsa öğretmenine söyle; o tahtadan açar, sınıfça yaparız.",
            E(ad, *[f"[{'*' if i == 0 else ''}{b}]" for i, b in enumerate(bolum)]))
