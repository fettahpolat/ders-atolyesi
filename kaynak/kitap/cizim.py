# -*- coding: utf-8 -*-
"""Kitaptaki bütün çizimler (SVG). Hepsi özgün; dış görsel kullanılmaz."""
import math, html

K = "#1e293b"          # kontur
YAZI = "font-family:'Nunito';font-weight:800"


def svg(w, h, ic, cls="", ad=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" class="{cls}"'
            + (f' data-img="{ad}"' if ad else '') + f'><g stroke="{K}" stroke-width="3" stroke-linejoin="round" '
            f'stroke-linecap="round" fill="none">{ic}</g></svg>')


def r(x, y, w, h, f="#fff", rx=6, ek=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" {ek}/>'


def c(x, y, a, f="#fff", ek=""):
    return f'<circle cx="{x}" cy="{y}" r="{a}" fill="{f}" {ek}/>'


def p(d, f="none", ek=""):
    return f'<path d="{d}" fill="{f}" {ek}/>'


NS = 'stroke="none"'


def t(x, y, s, b=16, f=K, a="middle", ek=""):
    return (f'<text x="{x}" y="{y}" font-size="{b}" fill="{f}" text-anchor="{a}" stroke="none" '
            f'style="{YAZI}" {ek}>{html.escape(str(s))}</text>')


def ts(x, y, satirlar, b=16, f=K, a="middle", ara=1.2):
    n = len(satirlar)
    y0 = y - (n - 1) * b * ara / 2 + b * .35
    return "".join(t(x, round(y0 + i * b * ara, 1), s, b, f, a) for i, s in enumerate(satirlar))


def g(ic, x=0, y=0, s=1, ek=""):
    return f'<g transform="translate({x} {y}) scale({s})" {ek}>{ic}</g>'


def no(x, y, n, f="#e11d48"):
    return c(x, y, 15, f, 'stroke="#fff" stroke-width="3"') + t(x, y + 6, n, 17, "#fff")


# ---------------------------------------------------------------- Robi
def robi_ic(agiz="M39 51 q9 6 18 0", kol="M26 70 L12 88 M70 70 L84 88", el=((11, 90), (85, 90))):
    return (f'<line x1="48" y1="9" x2="48" y2="20"/>{c(48,8,5,"#f59e0b")}{r(20,20,56,40,"#7dd3fc",11)}'
            f'{c(36,39,7.5)}{c(60,39,7.5)}{c(37,40,3,K,NS)}{c(61,40,3,K,NS)}{p(agiz)}{p(kol)}'
            + "".join(c(x, y, 5, "#fde68a") for x, y in el)
            + f'{r(26,64,44,34,"#38bdf8",8)}{r(38,72,20,10,"#fde68a",3)}{r(32,98,11,13,"#64748b",3)}{r(53,98,11,13,"#64748b",3)}')


EL_SALLA = dict(kol="M26 70 L12 88 M70 70 L87 52", el=((11, 90), (89, 49)))
SEVINC = dict(agiz="M38 49 q10 13 20 0 z", kol="M26 70 L9 52 M70 70 L87 52", el=((7, 49), (89, 49)))
SASKIN = dict(agiz="M44 52 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0")


def robi(cls="robi", ad="", **k):
    return svg(96, 116, robi_ic(**k), cls, ad)


# ---------------------------------------------------------------- Dış donanım (120x100 kutular)
def d_monitor():
    return (p("M50 74 h20 l4 16 h-28 z", "#94a3b8") + r(34, 88, 52, 6, "#64748b", 3) + r(8, 8, 104, 68, "#334155", 7)
            + r(15, 15, 90, 52, "#7dd3fc", 3) + c(88, 28, 7, "#fde047", NS) + p("M16 66 L42 40 L62 60 L78 46 L104 66 z", "#4ade80", NS)
            + p("M20 30 h26 M20 38 h16", ek='stroke="#fff"'))


def d_kasa():
    return (r(34, 4, 52, 90, "#475569", 6) + r(41, 12, 38, 10, "#94a3b8", 2) + r(41, 27, 38, 10, "#94a3b8", 2)
            + c(60, 50, 6, "#4ade80") + "".join(f'<line x1="44" y1="{y}" x2="76" y2="{y}" stroke="#94a3b8"/>' for y in (66, 73, 80, 87)))


def d_klavye():
    tus = "".join(r(12 + i * 12.2, 36 + j * 12, 9, 8.5, "#fff", 2, 'stroke-width="1.6"') for j in range(3) for i in range(8))
    return r(4, 28, 112, 54, "#cbd5e1", 8) + tus + r(34, 72, 52, 6, "#fff", 2, 'stroke-width="1.6"')


def d_fare():
    return (p("M60 22 C60 8 74 14 78 4") + p("M36 50 C36 30 46 22 60 22 C74 22 84 30 84 50 L84 66 C84 84 74 94 60 94 C46 94 36 84 36 66 z", "#e2e8f0")
            + p("M60 22 V50 M36 52 H84") + r(55.5, 30, 9, 15, "#38bdf8", 4.5))


def d_hoparlor():
    def h(x):
        return r(x, 14, 42, 74, "#475569", 6) + c(x + 21, 32, 8, "#cbd5e1") + c(x + 21, 62, 14, "#cbd5e1") + c(x + 21, 62, 5, K)
    return h(12) + h(66)


def d_mikrofon():
    return (r(46, 6, 28, 48, "#f87171", 14) + p("M46 22 h28 M46 32 h28", ek='stroke-width="2"') + p("M36 40 C36 74 84 74 84 40 M60 66 V88")
            + r(40, 86, 40, 7, "#64748b", 3))


def d_kamera():
    return r(24, 18, 72, 50, "#475569", 22) + c(60, 43, 18, "#e2e8f0") + c(60, 43, 10, "#0ea5e9") + c(56, 39, 3, "#fff", NS) + c(86, 32, 3, "#4ade80", NS) + p("M48 68 h24 l8 20 h-40 z", "#94a3b8")


def d_yazici():
    return (r(34, 6, 52, 34, "#fff", 2) + r(10, 34, 100, 38, "#94a3b8", 7) + c(96, 46, 4, "#4ade80") + r(30, 58, 60, 36, "#fff", 2)
            + p("M38 68 h44 M38 76 h44 M38 84 h28", ek='stroke="#38bdf8"'))


def d_tarayici():
    return (p("M14 56 L26 14 L112 14 L104 56 z", "#cbd5e1") + p("M24 50 L33 21 L103 21 L97 50 z", "#fff") + r(8, 56, 104, 28, "#64748b", 6)
            + r(18, 62, 72, 8, "#5eead4", 3) + c(101, 72, 4, "#fde047"))


def d_kulaklik():
    return (p("M22 60 C22 -4 98 -4 98 60", ek='stroke-width="9"') + p("M22 60 C22 -4 98 -4 98 60", ek=f'stroke="#a78bfa" stroke-width="4"')
            + r(12, 48, 22, 38, "#7c3aed", 9) + r(86, 48, 22, 38, "#7c3aed", 9) + p("M24 86 C28 96 44 94 52 92") + c(56, 91, 5, "#f87171"))


def d_usb():
    return r(10, 32, 70, 38, "#fb923c", 10) + r(80, 38, 30, 26, "#e2e8f0", 2) + r(90, 44, 6, 5, K, 1, NS) + r(90, 54, 6, 5, K, 1, NS) + c(24, 51, 5, "#fff")


def d_dokunmatik():
    return (r(20, 6, 64, 88, "#334155", 8) + r(26, 14, 52, 70, "#a5f3fc", 3) + "".join(r(32 + i * 16, 22 + j * 16, 10, 10, f, 3, NS)
            for j, sat in enumerate((("#f87171", "#fbbf24", "#4ade80"), ("#a78bfa", "#38bdf8", "#fb923c"))) for i, f in enumerate(sat))
            + p("M72 92 L62 74 C60 70 66 67 69 71 L73 77 V60 C73 55 81 55 81 60 V72 C92 72 97 76 95 86 L92 96", "#fde68a"))


def d_oyunkolu():
    return (p("M34 30 H86 C108 30 116 84 100 86 C90 87 86 70 78 70 H42 C34 70 30 87 20 86 C4 84 12 30 34 30 z", "#6366f1")
            + p("M36 42 v16 M28 50 h16", ek='stroke="#fff" stroke-width="5"') + c(80, 44, 4.5, "#f87171") + c(90, 54, 4.5, "#4ade80") + c(80, 60, 3.5, "#fde047") + c(71, 52, 3.5, "#7dd3fc"))


def d_dizustu():
    return r(22, 12, 76, 54, "#334155", 6) + r(28, 18, 64, 42, "#7dd3fc", 2) + p("M42 32 l-8 7 8 7 M78 32 l8 7 -8 7 M64 29 l-8 20", ek='stroke="#fff" stroke-width="4"') + p("M22 66 H98 L114 86 H6 z", "#cbd5e1") + p("M50 78 h20")


def d_saat():
    return r(42, 2, 36, 96, "#fb7185", 8) + r(32, 24, 56, 52, "#334155", 14) + r(38, 30, 44, 40, "#0f172a", 9) + t(60, 56, "10:20", 14, "#5eead4")


def d_projeksiyon():
    return r(12, 36, 78, 38, "#e2e8f0", 9) + c(66, 55, 13, "#7dd3fc") + p("M24 48 h16 M24 56 h16 M24 64 h10") + r(20, 74, 10, 8, K, 2) + r(70, 74, 10, 8, K, 2) + p("M92 46 L114 30 V80 L92 64 z", "#fef08a", 'stroke-dasharray="4 5"')


def d_modem():
    return p("M30 56 V14 M90 56 V14") + r(10, 54, 100, 30, "#475569", 8) + "".join(c(26 + i * 14, 69, 4, f, NS) for i, f in enumerate(("#4ade80", "#4ade80", "#fde047", "#38bdf8"))) + p("M50 40 a14 14 0 0 1 20 0 M43 31 a24 24 0 0 1 34 0") + c(60, 46, 2.5, K)


# ---------------------------------------------------------------- İç donanım
def i_anakart():
    ic = r(12, 4, 96, 92, "#16a34a", 5) + p("M20 14 h12 v22 M100 60 h-14 v24 M20 88 h22 v-16 M62 12 v10 M22 50 h14", ek='stroke="#86efac" stroke-width="2"')
    ic += r(36, 18, 30, 30, "#e2e8f0", 3) + r(43, 25, 16, 16, "#94a3b8", 2)
    ic += "".join(r(74 + i * 8, 14, 5, 42, f, 1, 'stroke-width="2"') for i, f in enumerate(("#1d4ed8", "#e2e8f0", "#1d4ed8")))
    return ic + r(22, 60, 56, 6, "#1e293b", 1, NS) + r(22, 72, 56, 6, "#1e293b", 1, NS) + c(92, 74, 8, "#cbd5e1") + r(22, 84, 24, 6, "#fbbf24", 1, 'stroke-width="2"')


def i_islemci():
    ayak = "".join(p(f"M{34+i*13} 8 V20 M{34+i*13} 80 V92 M18 {24+i*13} H30 M90 {24+i*13} H102", ek='stroke="#ca8a04" stroke-width="4"') for i in range(5))
    return ayak + r(28, 18, 64, 64, "#15803d", 5) + r(37, 27, 46, 46, "#e2e8f0", 5) + t(60, 57, "CPU", 18)


def i_ram():
    return (r(4, 28, 112, 40, "#16a34a", 3) + "".join(r(11 + i * 26.5, 35, 19, 20, "#334155", 2) for i in range(4))
            + "".join(r(9 + i * 7, 62, 4, 11, "#fbbf24", 0, NS) for i in range(15)) + p("M4 28 h112 v40 h-50 v-6 h-6 v6 H4 z"))


def i_ssd():
    return r(22, 12, 76, 78, "#334155", 7) + r(30, 22, 60, 36, "#7dd3fc", 3) + t(60, 47, "SSD", 20) + r(40, 78, 40, 12, "#fbbf24", 2) + c(32, 68, 2.5, "#94a3b8", NS) + c(88, 68, 2.5, "#94a3b8", NS)


def i_hdd():
    return r(20, 4, 80, 92, "#cbd5e1", 7) + c(56, 40, 30, "#f8fafc") + c(56, 40, 20, "none", 'stroke="#cbd5e1" stroke-width="2"') + c(56, 40, 7, "#94a3b8") + p("M88 84 L62 50 L68 46 L94 78 z", "#64748b") + c(88, 82, 7, "#475569")


def pervane(x, y, a, f="#38bdf8"):
    k = "".join(f'<path transform="rotate({i*60} {x} {y})" d="M{x} {y} C{x-a*.1} {y-a*.5} {x+a*.15} {y-a*.95} {x+a*.6} {y-a*.72} C{x+a*.4} {y-a*.45} {x+a*.2} {y-a*.2} {x} {y} z" fill="{f}" stroke-width="2"/>' for i in range(6))
    return c(x, y, a, "#e2e8f0") + k + c(x, y, a * .22, K)


def i_ekrankarti():
    return p("M8 14 V88", ek='stroke-width="6"') + r(12, 24, 102, 48, "#475569", 6) + pervane(38, 48, 18, "#a78bfa") + pervane(86, 48, 18, "#a78bfa") + r(28, 72, 52, 9, "#fbbf24", 1)


def i_guc():
    return r(12, 16, 82, 66, "#64748b", 5) + pervane(46, 49, 24, "#fbbf24") + r(76, 26, 12, 16, "#1e293b", 2) + p("M94 58 C108 58 100 80 112 80 M94 66 C102 66 96 90 108 90", ek='stroke="#ef4444" stroke-width="4"') + p("M84 52 l-6 9 h6 l-3 9 9-12 h-6 l3-6z", "#fde047", 'stroke-width="1.5"')


def i_fan():
    return r(16, 4, 88, 92, "#94a3b8", 8) + pervane(60, 50, 38) + "".join(c(x, y, 3, K, NS) for x in (25, 95) for y in (13, 87))


IKON = {k[2:]: v for k, v in list(globals().items()) if k[:2] in ("d_", "i_") and callable(v)}


def ikon(ad, cls="ikon", ver=False):
    return svg(120, 100, IKON[ad](), cls, f"ikon-{ad}" if ver else "")


# ---------------------------------------------------------------- Büyük sahneler
def masa():
    ic = r(0, 0, 760, 330, "#fff7e6", 0, NS) + p("M0 60 H760 M0 130 H760 M0 200 H760", ek='stroke="#fde9c4" stroke-width="2"')
    ic += r(20, 284, 720, 22, "#d6a06a", 5) + p("M60 306 V330 M700 306 V330", ek='stroke-width="12"')
    ic += g(d_kasa(), 40, 86, 2.1) + g(d_monitor(), 232, 64, 2.3) + g(d_kamera(), 340, 28, .6) + g(d_hoparlor(), 480, 190, 1.0)
    ic += g(d_yazici(), 590, 158, 1.35) + g(d_klavye(), 262, 222, 1.0) + g(d_fare(), 398, 236, .55) + g(d_mikrofon(), 176, 176, 1.1) + g(d_kulaklik(), 600, 40, .95)
    pts = [(90, 112), (490, 110), (268, 250), (448, 270), (470, 232), (742, 226), (418, 40), (224, 178), (720, 84)]
    return svg(760, 330, ic + "".join(no(x, y, i + 1) for i, (x, y) in enumerate(pts)), "genis", "masa")


def kasa_ici():
    ic = r(10, 10, 640, 440, "#475569", 18) + r(30, 30, 600, 400, "#e2e8f0", 10)
    # anakart
    ic += r(60, 50, 330, 270, "#16a34a", 8) + p("M80 80 h40 v60 M380 230 h-50 v60 M80 300 h70 v-40 M230 60 v26 M300 300 v-34 h-50", ek='stroke="#86efac" stroke-width="3"')
    ic += "".join(c(x, y, 5, "#fbbf24", 'stroke-width="2"') for x in (74, 376) for y in (64, 306))
    # işlemci + soğutucu
    ic += r(112, 82, 116, 116, "#cbd5e1", 8) + pervane(170, 140, 50)
    # ram
    for i, f in enumerate(("#1d4ed8", "#94a3b8", "#1d4ed8", "#94a3b8")):
        ic += r(262 + i * 24, 72, 14, 134, f, 3) + (r(265 + i * 24, 84, 8, 110, "#334155", 1, NS) if i % 2 == 0 else "")
    # ekran kartı
    ic += r(56, 226, 300, 62, "#334155", 8) + pervane(110, 257, 24, "#a78bfa") + pervane(180, 257, 24, "#a78bfa") + r(222, 242, 116, 30, "#7c3aed", 4) + t(280, 263, "EKRAN KARTI", 15, "#fff")
    # islemci cipi gosterimi
    ic += p("M228 160 H246", ek='stroke-dasharray="3 5"')
    # güç
    ic += r(60, 340, 210, 78, "#64748b", 6) + pervane(110, 379, 30, "#fbbf24") + t(204, 385, "220 V", 20, "#fff")
    ic += p("M270 360 C330 340 330 330 372 322 M270 380 C420 400 440 330 470 330", ek='stroke="#ef4444" stroke-width="5"') + p("M270 370 C360 376 380 340 384 322", ek='stroke="#fde047" stroke-width="5"')
    # diskler
    ic += r(436, 60, 176, 330, "#cbd5e1", 8) + g(i_ssd(), 452, 66, 1.15) + g(i_hdd(), 444, 206, 1.35)
    # kasa fani
    ic += r(406, 90, 20, 100, "#38bdf8", 5) + p("M410 110 h12 M410 130 h12 M410 150 h12 M410 170 h12", ek='stroke-width="2"')
    pts = [(74, 212), (170, 140), (310, 58), (344, 230), (260, 346), (596, 84), (596, 226), (416, 80)]
    return svg(660, 460, ic + "".join(no(x, y, i + 1) for i, (x, y) in enumerate(pts)), "genis", "kasa-ici")


def giris_cikis():
    def kutu(x, w, renk, bas, alt):
        return r(x, 20, w, 150, renk, 20) + t(x + w / 2, 52, bas, 22, "#fff") + ts(x + w / 2, 148, [alt], 14, "#fff")
    ok = lambda x: p(f"M{x} 88 h26 v-13 l24 22 -24 22 v-13 h-26 z", "#fbbf24")
    ic = kutu(10, 190, "#2563eb", "GİRİŞ", "Bilgi içeri girer") + kutu(275, 210, "#7c3aed", "İŞLEM", "Bilgisayar düşünür") + kutu(560, 190, "#059669", "ÇIKIŞ", "Sonuç dışarı çıkar")
    ic += g(d_klavye(), 28, 62, .7) + g(d_fare(), 118, 60, .7) + g(i_islemci(), 333, 60, .8) + g(d_monitor(), 575, 62, .7) + g(d_hoparlor(), 662, 62, .66)
    ic += ok(212) + ok(496)
    ic += r(285, 208, 190, 62, "#f97316", 16) + t(400, 236, "DEPOLAMA", 18, "#fff") + t(400, 256, "Bilgi saklanır", 13, "#fff") + g(i_ssd(), 290, 214, .5)
    ic += p("M360 174 V204 M353 196 l7 8 7-8 M400 204 V174 M393 182 l7-8 7 8")
    return svg(760, 280, ic, "genis", "giris-cikis")


def cocuk_masa():
    """Doğru oturuş"""
    ic = r(0, 0, 360, 250, "#ecfeff", 14, NS) + p("M20 236 H340") + r(196, 138, 140, 10, "#d6a06a", 3) + p("M322 148 V236", ek='stroke-width="7"')
    ic += p("M292 138 V122") + r(284, 52, 14, 72, "#334155", 4) + p("M220 134 h44", ek='stroke-width="7"')
    ic += p("M70 150 H140 M80 96 V150 M106 150 V236 M84 236 h44", ek='stroke-width="8" stroke="#6366f1"')
    ic += p("M104 88 V146 H164 V226 H184", ek='stroke-width="20" stroke="#38bdf8"') + p("M106 104 L144 128 L222 128", ek='stroke-width="11" stroke="#7dd3fc"')
    ic += c(108, 58, 24, "#fcd9b6") + p("M84 58 C82 24 134 26 131 50 C120 42 104 42 98 58 z", "#7c4a21") + c(120, 58, 2.5, K, NS) + p("M114 68 q6 4 11 0")
    ic += p("M136 56 H278", ek='stroke="#e11d48" stroke-dasharray="7 7"') + t(206, 46, "50-60 cm", 16, "#e11d48")
    ic += t(26, 80, "Sırt dik", 15, "#4338ca", "start") + t(196, 214, "Ayaklar", 15, "#4338ca", "start") + t(196, 230, "yerde", 15, "#4338ca", "start")
    return svg(360, 250, ic, "genis", "oturus")


# ---------------------------------------------------------------- Akış şeması
SEKIL_RENK = {"b": ("#dcfce7", "#16a34a"), "i": ("#dbeafe", "#2563eb"), "k": ("#fef3c7", "#d97706"), "g": ("#fce7f3", "#db2777"), "h": ("#ede9fe", "#7c3aed")}


def dugum(tip, x, y, w, h, s, b=16):
    f, k = SEKIL_RENK[tip]
    e = f'stroke="{k}" stroke-width="3.5"'
    if tip == "b":
        sek = r(x - w / 2, y - h / 2, w, h, f, h / 2, e)
    elif tip == "i":
        sek = r(x - w / 2, y - h / 2, w, h, f, 4, e)
    elif tip == "k":
        sek = p(f"M{x} {y-h/2} L{x+w/2} {y} L{x} {y+h/2} L{x-w/2} {y} z", f, e)
    elif tip == "g":
        sek = p(f"M{x-w/2+16} {y-h/2} H{x+w/2} L{x+w/2-16} {y+h/2} H{x-w/2} z", f, e)
    else:
        sek = p(f"M{x-w/2+18} {y-h/2} H{x+w/2-18} L{x+w/2} {y} L{x+w/2-18} {y+h/2} H{x-w/2+18} L{x-w/2} {y} z", f, e)
    return sek + ts(x, y, s.split("|"), b)


def okcizgi(nokta, etiket=None, ex=0, ey=0, renk="#475569"):
    d = "M" + " L".join(f"{x} {y}" for x, y in nokta)
    (x1, y1), (x2, y2) = nokta[-2:]
    a = math.degrees(math.atan2(y2 - y1, x2 - x1))
    bas = f'<path transform="translate({x2} {y2}) rotate({a})" d="M0 0 L-12 -7 V7 z" fill="{renk}" stroke="{renk}" stroke-width="2"/>'
    s = f'<path d="{d}" stroke="{renk}" stroke-width="3.5"/>' + bas
    if etiket:
        s += t(ex, ey, etiket, 17, "#16a34a" if etiket == "Evet" else "#dc2626" if etiket == "Hayır" else K)
    return s


def akis_sira(ad, dugumler, w=300, dy=84, gen=230):
    """Yukarıdan aşağı sıralı şema: [(tip, metin)]"""
    x = w / 2
    ic, y = "", 34
    for i, (tip, s) in enumerate(dugumler):
        h = 52
        if i:
            ic += okcizgi([(x, y - dy + 26), (x, y - 28)])
        ic += dugum(tip, x, y, gen if tip != "b" else 130, h, s)
        y += dy
    return svg(w, y - dy + 34, ic, "akis", ad)


def akis_karar():
    ic = dugum("b", 260, 32, 130, 48, "BAŞLA") + dugum("i", 260, 112, 220, 50, "Pencereden bak") + dugum("k", 260, 216, 230, 110, "Yağmur|yağıyor mu?")
    ic += dugum("i", 100, 330, 180, 56, "Şemsiyeni al") + dugum("i", 420, 330, 180, 56, "Güneş|gözlüğünü al") + dugum("i", 260, 420, 200, 50, "Dışarı çık") + dugum("b", 260, 496, 130, 48, "BİTİR")
    ic += okcizgi([(260, 56), (260, 85)]) + okcizgi([(260, 137), (260, 159)]) + okcizgi([(145, 216), (100, 216), (100, 300)], "Evet", 122, 204) + okcizgi([(375, 216), (420, 216), (420, 300)], "Hayır", 400, 204)
    ic += okcizgi([(100, 358), (100, 420), (158, 420)]) + okcizgi([(420, 358), (420, 420), (362, 420)]) + okcizgi([(260, 445), (260, 470)])
    return svg(520, 526, ic, "akis", "akis-karar")


def akis_dongu():
    ic = dugum("b", 230, 32, 130, 48, "BAŞLA") + dugum("i", 230, 112, 230, 50, "sayaç = 0") + dugum("i", 230, 200, 230, 50, "Topu yerde zıplat") + dugum("i", 230, 288, 230, 50, "sayaç = sayaç + 1")
    ic += dugum("k", 230, 396, 230, 110, "sayaç|10 oldu mu?") + dugum("b", 230, 502, 130, 48, "BİTİR")
    ic += okcizgi([(230, 56), (230, 85)]) + okcizgi([(230, 137), (230, 173)]) + okcizgi([(230, 225), (230, 261)]) + okcizgi([(230, 313), (230, 339)])
    ic += okcizgi([(230, 451), (230, 476)], "Evet", 258, 472) + okcizgi([(345, 396), (420, 396), (420, 200), (347, 200)], "Hayır", 384, 386, "#dc2626") + t(436, 304, "↺", 30, "#dc2626")
    return svg(460, 532, ic, "akis", "akis-dongu")


def akis_tahmin():
    ic = dugum("b", 300, 30, 130, 46, "BAŞLA") + dugum("i", 300, 106, 270, 50, "gizli = 1-100 arası rastgele") + dugum("g", 300, 188, 250, 50, "Tahminini sor") + dugum("k", 300, 290, 230, 104, "tahmin = gizli?")
    ic += dugum("k", 300, 420, 230, 104, "tahmin < gizli?") + dugum("g", 110, 520, 180, 54, "“Daha büyük”|yaz") + dugum("g", 490, 520, 180, 54, "“Daha küçük”|yaz") + dugum("g", 530, 372, 150, 54, "“Bildin!”|yaz") + dugum("b", 530, 446, 120, 44, "BİTİR")
    ic += okcizgi([(300, 53), (300, 79)]) + okcizgi([(300, 131), (300, 161)]) + okcizgi([(300, 213), (300, 236)]) + okcizgi([(415, 290), (530, 290), (530, 343)], "Evet", 460, 280) + okcizgi([(530, 399), (530, 422)])
    ic += okcizgi([(300, 342), (300, 366)], "Hayır", 334, 360) + okcizgi([(185, 420), (110, 420), (110, 491)], "Evet", 150, 410) + okcizgi([(300, 472), (300, 520), (404, 520)], "Hayır", 340, 510)
    ic += okcizgi([(28, 520), (10, 520), (10, 188), (180, 188)], None, 0, 0, "#dc2626") + okcizgi([(490, 547), (490, 572), (10, 572), (10, 500)], None, 0, 0, "#dc2626")
    return svg(612, 584, ic, "akis", "akis-tahmin")


def sembol(tip, s=""):
    return svg(170, 74, dugum(tip, 85, 37, 160, 62 if tip == "k" else 50, s, 15), "sembol")


def sembol_ok():
    return svg(170, 74, okcizgi([(20, 37), (150, 37)]), "sembol")


# ---------------------------------------------------------------- Sahne, koordinat, yön
def koordinat():
    ic = r(0, 0, 480, 360, "#f0f9ff", 0) + "".join(f'<path d="M{x} 0 V360" stroke="#bae6fd" stroke-width="1.5"/>' for x in range(40, 480, 50)) + "".join(f'<path d="M0 {y} H480" stroke="#bae6fd" stroke-width="1.5"/>' for y in range(30, 360, 50))
    ic += p("M0 180 H480", ek='stroke="#2563eb"') + p("M240 0 V360", ek='stroke="#dc2626"')
    ic += t(438, 170, "x = 240", 15, "#2563eb") + t(46, 170, "x = -240", 15, "#2563eb") + t(286, 20, "y = 180", 15, "#dc2626") + t(290, 350, "y = -180", 15, "#dc2626")
    def nokta(x, y, f, a=0):
        X, Y = 240 + x, 180 - y
        return c(X, Y, 7, f) + t(X, Y - 14, f"x: {x}  y: {y}", 15, K)
    ic += nokta(100, 100, "#f59e0b") + nokta(-150, 50, "#22c55e") + nokta(-100, -100, "#a855f7") + nokta(150, -50, "#ec4899")
    ic += g(robi_ic(), 216, 151, .5) + t(280, 206, "x: 0  y: 0", 14)
    return svg(480, 360, ic, "genis", "koordinat")


def yonler():
    ic = c(130, 130, 82, "#eff6ff", 'stroke="#4C97FF" stroke-width="4"')
    for a, s, x, y in ((0, "0  yukarı", 130, 24), (90, "90 sağ", 232, 122), (180, "180  aşağı", 130, 250), (-90, "-90 sol", 28, 122)):
        ra = math.radians(a - 90)
        ic += okcizgi([(130 + 34 * math.cos(ra), 130 + 34 * math.sin(ra)), (130 + 78 * math.cos(ra), 130 + 78 * math.sin(ra))], None, 0, 0, "#4C97FF") + t(x, y, s, 15)
    return svg(262, 262, ic + g(robi_ic(), 106, 101, .5), "genis", "yonler")


def ekran_turu():
    ic = r(4, 4, 752, 420, "#f1f5f9", 12) + r(4, 4, 752, 36, "#855CD6", 12) + r(4, 26, 752, 14, "#855CD6", 0, NS) + t(60, 28, "SCRATCH", 16, "#fff") + t(150, 28, "Dosya", 13, "#fff") + t(210, 28, "Düzenle", 13, "#fff")
    for i, (s, f) in enumerate((("Kod", "#fff"), ("Kostümler", "#cbd5e1"), ("Sesler", "#cbd5e1"))):
        ic += r(14 + i * 86, 46, 80, 26, f, 8, 'stroke-width="2"') + t(54 + i * 86, 64, s, 13)
    ic += r(14, 72, 206, 342, "#fff", 0, 'stroke-width="2"')
    kat = [("Hareket", "#4C97FF"), ("Görünüm", "#9966FF"), ("Ses", "#CF63CF"), ("Olaylar", "#FFBF00"), ("Kontrol", "#FFAB19"), ("Algılama", "#5CB1D6"), ("Operatörler", "#59C059"), ("Değişkenler", "#FF8C1A"), ("Bloklarım", "#FF6680")]
    for i, (s, f) in enumerate(kat):
        ic += c(48, 88 + i * 35, 9, f, 'stroke-width="2"') + t(48, 109 + i * 35, s, 9.5)
    ic += p("M84 72 V414", ek='stroke-width="2"')
    for i, w in enumerate((92, 112, 112, 104, 84)):
        ic += r(94, 88 + i * 44, w, 28, "#4C97FF", 6, 'stroke="#3373CC" stroke-width="2"')
    for i, s in enumerate(("10 adım git", "15 derece dön", "90 yönüne dön", "x konumunu yap", "kenarda sek")):
        ic += t(101, 106 + i * 44, s, 11, "#fff", "start")
    ic += r(228, 72, 266, 342, "#fff", 0, 'stroke-width="2"') + r(256, 104, 146, 32, "#FFBF00", 8, 'stroke="#CC9900" stroke-width="2"') + t(329, 125, "⚑ e tıklandığında", 12.5) + r(256, 136, 104, 28, "#4C97FF", 5, 'stroke="#3373CC" stroke-width="2"') + t(308, 155, "10 adım git", 12, "#fff") + r(256, 164, 104, 28, "#9966FF", 5, 'stroke="#774DCB" stroke-width="2"') + t(308, 183, "Merhaba! de", 12, "#fff")
    ic += t(522, 64, "⚑", 24, "#16a34a") + c(552, 56, 9, "#ef4444", 'stroke-width="2"')
    ic += r(504, 74, 242, 182, "#bae6fd", 6, 'stroke-width="2"') + p("M505 220 C560 200 640 235 745 212 V256 H505 z", "#86efac", NS) + g(robi_ic(), 596, 140, .8)
    ic += r(504, 264, 178, 150, "#fff", 6, 'stroke-width="2"') + r(516, 318, 54, 54, "#ede9fe", 8, 'stroke="#855CD6"') + g(robi_ic(), 528, 322, .38) + t(593, 288, "Kukla adı: Robi", 13) + t(543, 390, "Robi", 12)
    ic += r(690, 264, 56, 150, "#fff", 6, 'stroke-width="2"') + t(718, 284, "Sahne", 12) + r(697, 294, 42, 30, "#bae6fd", 3, 'stroke-width="2"') + c(660, 394, 13, "#855CD6", 'stroke="none"') + t(660, 400, "+", 18, "#fff")
    pts = [(206, 250), (470, 300), (728, 100), (580, 58), (584, 340), (718, 356), (270, 58), (17, 88)]
    return svg(760, 428, ic + "".join(no(x, y, i + 1) for i, (x, y) in enumerate(pts)), "genis", "ekran-turu")


# ---------------------------------------------------------------- Kaplumbağa çizimi (kalem örneklerinin gerçek sonucu)
def kaplumbaga(adimlar, boy=150, renk="#7c3aed", kal=3, ad=""):
    """adimlar: ('g',uzunluk) git | ('s',derece) sağa dön | ('r',renk). Scratch gibi 90 yönünde (sağa) başlar."""
    x = y = 0.0
    yon = 90.0
    cizgi, rk = [], renk
    for k, v in adimlar:
        if k == "g":
            a = math.radians(yon)
            nx, ny = x + v * math.sin(a), y - v * math.cos(a)
            cizgi.append((x, y, nx, ny, rk)); x, y = nx, ny
        elif k == "s":
            yon += v
        else:
            rk = v
    xs = [q for z in cizgi for q in (z[0], z[2])]; ys = [q for z in cizgi for q in (z[1], z[3])]
    ol = max(max(xs) - min(xs), max(ys) - min(ys), 1); s = (boy - 16) / ol
    ox = (boy - (max(xs) - min(xs)) * s) / 2 - min(xs) * s; oy = (boy - (max(ys) - min(ys)) * s) / 2 - min(ys) * s
    ic = "".join(f'<path d="M{a*s+ox:.1f} {b*s+oy:.1f} L{e*s+ox:.1f} {d*s+oy:.1f}" stroke="{f}" stroke-width="{kal}"/>' for a, b, e, d, f in cizgi)
    return svg(boy, boy, ic, "kap", ad)


def cokgen(k, u):
    return [q for _ in range(k) for q in (("g", u), ("s", 360 / k))]


def cicek(n, k, u):
    a = []
    for i in range(n):
        a += [("r", f"hsl({int(i*360/n)} 80% 50%)")] + cokgen(k, u) + [("s", 360 / n)]
    return a


# ---------------------------------------------------------------- Küçük anlatım çizimleri
def kutu_degisken(ad, deger, f="#FF8C1A", im=""):
    ic = p("M14 52 L34 30 H146 L126 52 z", "#fed7aa") + r(14, 52, 112, 66, "#fdba74", 3) + p("M126 52 L146 30 V96 L126 118 z", "#fb923c") + r(26, 78, 88, 26, "#fff", 4, 'stroke-width="2"') + t(70, 97, ad, 17)
    return svg(160, 126, r(46, 2, 58, 44, "#fff", 6, f'stroke="{f}" stroke-width="4"') + t(75, 24, deger, 20, f) + ic, "kutu", im)


def makine(ad, giris, cikis, im="", f="#FF6680"):
    ic = r(120, 30, 170, 100, f, 16) + t(205, 88, ad, 22, "#fff") + p("M120 62 h-16 v36 h16 M290 62 h16 v36 h-16", "#94a3b8") + c(150, 118, 5, "#fde047", 'stroke-width="2"') + c(168, 118, 5, "#4ade80", 'stroke-width="2"') + p("M190 30 V14 h30 V30", "#94a3b8")
    ic += okcizgi([(72, 80), (100, 80)]) + okcizgi([(310, 80), (338, 80)]) + r(4, 58, 64, 44, "#fff", 8) + ts(36, 80, giris.split("|"), 16) + r(342, 48, 74, 64, "#fff", 8)
    ic += cikis if cikis.startswith("<") else ts(379, 80, cikis.split("|"), 16)
    return svg(420, 144, ic, "genis", im)


def ram_disk():
    ic = r(0, 0, 340, 200, "#f0f9ff", 14, NS) + r(380, 0, 340, 200, "#fff7ed", 14, NS)
    ic += r(30, 120, 280, 14, "#d6a06a", 3) + p("M50 134 V186 M290 134 V186", ek='stroke-width="8"') + r(60, 84, 60, 36, "#fff", 2) + p("M70 96 h40 M70 106 h30", ek='stroke="#38bdf8"') + r(136, 98, 70, 22, "#f87171", 3) + r(142, 78, 60, 20, "#4ade80", 3) + p("M236 120 L262 74 l8 4 L244 122 z", "#fde047")
    ic += t(170, 34, "RAM = çalışma masan", 20, "#2563eb") + t(170, 56, "Hızlı ama geçici", 15)
    ic += r(560, 54, 120, 132, "#d6a06a", 5) + p("M560 98 H680 M560 142 H680") + "".join(r(568 + i * 13, y, 10, 34, f, 2, 'stroke-width="2"') for y in (62, 106, 150) for i, f in enumerate(("#f87171", "#38bdf8", "#4ade80", "#fde047", "#a78bfa", "#fb923c", "#38bdf8")[: 7 if y < 150 else 4]))
    ic += t(470, 98, "DİSK =", 20, "#c2410c") + t(470, 122, "kitaplığın", 20, "#c2410c") + t(470, 146, "Kalıcı saklar", 15)
    return svg(720, 200, ic, "genis", "ram-disk")


def ikili_kart(bitler):
    ic = ""
    for i, (b, d) in enumerate(zip(bitler, (16, 8, 4, 2, 1))):
        x = 4 + i * 72
        ic += r(x, 4, 62, 82, "#fef08a" if b else "#334155", 8) + t(x + 31, 54, d, 28, K if b else "#64748b") + t(x + 31, 112, "1" if b else "0", 24, "#16a34a" if b else "#dc2626")
    return svg(364, 120, ic, "genis")


def piksel():
    des = ["..1111..", ".111111.", "11311311", "11111111", "11311311", "11133111", ".111111.", "..1111.."]
    return svg(168, 168, "".join(r(4 + x * 20, 4 + y * 20, 20, 20, {"1": "#fde047", "3": "#334155", ".": "#e0f2fe"}[k], 0, 'stroke-width="1" stroke="#94a3b8"') for y, s in enumerate(des) for x, k in enumerate(s)), "kap", "piksel")


def sahne(ic, ad=""):
    return svg(480, 360, r(1, 1, 478, 358, "#bae6fd", 14) + ic, "sahne", ad)


def yildiz(x, y, a=18, f="#fde047"):
    n = " L".join(f"{x+(a if i%2==0 else a*.45)*math.sin(math.pi*i/5):.1f} {y-(a if i%2==0 else a*.45)*math.cos(math.pi*i/5):.1f}" for i in range(10))
    return p(f"M{n} z", f)


def balon(x, y, w, s, h=44):
    return r(x, y, w, h, "#fff", 14) + p(f"M{x+24} {y+h-1.5} l-10 18 28 -18", "#fff") + ts(x + w / 2, y + h / 2, s.split("|"), 17)


def gosterge(x, y, s):
    w = 24 + len(s) * 9.6
    return r(x, y, w, 30, "#fff", 8, 'stroke-width="2"') + t(x + w / 2, y + 21, s, 16, "#c2410c")
