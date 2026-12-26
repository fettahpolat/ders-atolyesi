# -*- coding: utf-8 -*-
"""mBot / mBot2 dersinin resimleri (kendi çizimimiz; robot genel bir iki tekerli robot olarak çizilir, ürün resmi değildir).

Her oturumun bir proje resmi vardır: PROJE[no]. Kavram kartları dd_cizim'deki Z ve K ile çizilir."""
import html
import math

M, AC, KIR, YES, TUR, GRI = "#0f766e", "#ccfbf1", "#dc2626", "#16a34a", "#f59e0b", "#64748b"


def _svg(ic, ad, w=640, h=320):
    return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(ad)}">{ic}</svg>'


def yazi(x, y, s, n=20, renk="#111", orta=True, kalin=True):
    return (f'<text x="{x}" y="{y}" {"text-anchor=" + chr(34) + "middle" + chr(34) if orta else ""} font-size="{n}" '
            f'{"font-weight=" + chr(34) + "700" + chr(34) if kalin else ""} fill="{renk}">{html.escape(s, quote=False)}</text>')


def robot(x, y, aci=0, b=1.0, renk=AC, isik=None):
    """Üstten bakış; aci derece, 0 sağa bakar, artı saat yönü."""
    i = isik or "#fff"
    return (f'<g transform="translate({x} {y}) rotate({aci}) scale({b})" stroke="#111" stroke-width="4" stroke-linejoin="round">'
            '<rect x="-30" y="-41" width="40" height="13" rx="5" fill="#334155"/><rect x="-30" y="28" width="40" height="13" rx="5" fill="#334155"/>'
            f'<rect x="-40" y="-27" width="74" height="54" rx="13" fill="{renk}"/>'
            '<rect x="34" y="-19" width="11" height="38" rx="5" fill="#fff"/><circle cx="40" cy="-10" r="5" fill="#111"/><circle cx="40" cy="10" r="5" fill="#111"/>'
            f'<circle cx="8" cy="-13" r="6" fill="{i}"/><circle cx="8" cy="13" r="6" fill="{i}"/></g>')


def ok(x1, y1, x2, y2, renk=M, kesik=False, k=6):
    a = math.atan2(y2 - y1, x2 - x1)
    p = [(x2 + 15 * math.cos(a + s), y2 + 15 * math.sin(a + s)) for s in (0, 2.45, -2.45)]
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{renk}" stroke-width="{k}"{" stroke-dasharray=" + chr(34) + "12 9" + chr(34) if kesik else ""}/>'
            f'<path d="M {p[0][0]:.0f} {p[0][1]:.0f} L {p[1][0]:.0f} {p[1][1]:.0f} L {p[2][0]:.0f} {p[2][1]:.0f} z" fill="{renk}"/>')


def yol(d, renk=M, k=6, kesik=True, dolgu="none"):
    return f'<path d="{d}" fill="{dolgu}" stroke="{renk}" stroke-width="{k}" stroke-linecap="round" stroke-linejoin="round"{" stroke-dasharray=" + chr(34) + "12 11" + chr(34) if kesik else ""}/>'


def bant(d, k=17): return yol(d, "#111", k, False)


def kutu(x, y, w=54, h=54, renk="#fde68a"):
    return (f'<g stroke="#111" stroke-width="4"><rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="4" fill="{renk}"/>'
            f'<path d="M {x - w / 2} {y} h {w} M {x} {y - h / 2} v {h}" fill="none"/></g>')


def dalga(x, y, n=3, renk=TUR, yon=1):
    return "".join(f'<path d="M {x + yon * i * 17} {y - 13 - i * 8} q {yon * (11 + i * 4)} {13 + i * 8} 0 {26 + i * 16}" fill="none" stroke="{renk}" stroke-width="5" stroke-linecap="round"/>' for i in range(n))


def olcu(x1, x2, y, s): return ok((x1 + x2) / 2, y, x1 + 12, y, GRI, k=4) + ok((x1 + x2) / 2, y, x2 - 12, y, GRI, k=4) + yazi((x1 + x2) / 2, y - 12, s, 19, GRI)


def masa(ic="", w=580, h=250, x=30, y=35, renk="#fff"): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{renk}" stroke="#cbd5e1" stroke-width="4"/>' + ic


def _parcalar():
    r = robot(320, 165, 0, 2.3, isik="#fca5a5")
    et = [(120, 60, "Teker ve motor", 270, 80), (520, 52, "Uzaklık sensörü", 418, 140), (105, 170, "Işıklar", 330, 135), (120, 282, "Hoparlör (kartta)", 290, 185), (520, 282, "Çizgi sensörü (altta)", 395, 210), (560, 172, "Ana kart", 300, 160)]
    return _svg(r + "".join(f'<line x1="{x}" y1="{y + 8 if y < 200 else y - 22}" x2="{a}" y2="{b}" stroke="{M}" stroke-width="3"/>' + yazi(x, y, s, 19) for x, y, s, a, b in et[:5]), "Robotun parçaları")


def _baglan():
    return _svg('<g fill="none" stroke="#111" stroke-width="6" stroke-linejoin="round"><rect x="50" y="60" width="210" height="140" rx="10" fill="#fff"/><path d="M 110 240 h 90 M 155 200 v 40"/>'
                '<rect x="72" y="84" width="60" height="24" rx="6" fill="#fde68a"/><rect x="72" y="116" width="90" height="24" rx="6" fill="#ddd6fe"/><rect x="72" y="148" width="74" height="24" rx="6" fill="#fbcfe8"/></g>'
                + yol("M 260 150 C 330 150 330 230 410 200", "#111", 6, False) + robot(480, 180, 0, 1.6, isik="#86efac") + dalga(560, 110, 3) + yazi(155, 290, "1. Programı yaz") + yazi(335, 270, "2. Kabloyla yükle") + yazi(500, 290, "3. Robot çalışsın"), "Program bilgisayardan robota kabloyla yüklenir")


def _ilerigeri():
    return _svg(masa(robot(130, 130) + robot(480, 130, renk="#f1f5f9") + ok(190, 105, 395, 105) + ok(410, 160, 215, 160, TUR) + '<line x1="80" y1="60" x2="80" y2="210" stroke="#dc2626" stroke-width="7"/>' + olcu(80, 430, 245, "50 cm") + yazi(80, 54, "başla", 17, KIR)), "Robot bant çizgisinden 50 cm ileri gidip geri gelir")


def _kare():
    return _svg(masa(yol("M 230 230 H 430 V 80 H 230 Z") + robot(265, 230) + "".join(yazi(x, y, "90°", 20, KIR) for x, y in ((465, 262), (467, 62), (190, 62), (185, 262))) + yazi(330, 162, "4 kere tekrarla", 22, M)), "Robot dört eşit kenar ve dört 90 derece dönüşle kare çizer")


def _trafik():
    l = "".join(f'<circle cx="110" cy="{y}" r="22" fill="{r}" stroke="#111" stroke-width="4"/>' for y, r in ((85, "#ef4444"), (145, "#facc15"), (205, "#22c55e")))
    return _svg('<rect x="78" y="50" width="64" height="190" rx="18" fill="#334155"/>' + l + "".join(robot(260, y, 0, .58, isik=r) + yazi(330, y + 7, s, 20, orta=False) for y, r, s in ((85, "#ef4444", "dur, 3 saniye bekle"), (145, "#facc15", "hazırlan, 1 saniye"), (205, "#22c55e", "geç, 2 saniye git"))), "Kırmızıda durur, sarıda hazırlanır, yeşilde geçer")


def _melodi():
    n = "".join(f'<g fill="#111" stroke="#111" stroke-width="5"><ellipse cx="{x}" cy="{y}" rx="12" ry="9"/><path d="M {x + 11} {y} v -46" fill="none"/></g>' for x, y in ((330, 200), (390, 180), (450, 160), (510, 180), (560, 192)))
    return _svg("".join(f'<line x1="290" y1="{y}" x2="600" y2="{y}" stroke="#cbd5e1" stroke-width="3"/>' for y in (130, 150, 170, 190, 210)) + n + "".join(f'<circle cx="{70 + i * 68}" cy="70" r="27" fill="{AC}" stroke="#111" stroke-width="4"/>' + yazi(70 + i * 68, 79, s, 26) for i, s in enumerate("321")) + robot(140, 200, -20, 1.5) + yol("M 60 150 a 95 80 0 0 1 150 -20", TUR) + yazi(445, 262, "çal ve dön", 22, M), "Geri sayım, melodi ve dans")


def _far():
    return _svg('<rect x="0" y="0" width="330" height="320" fill="#fef9c3"/><rect x="330" y="0" width="310" height="320" fill="#1e293b"/><circle cx="70" cy="60" r="28" fill="#fde047" stroke="#111" stroke-width="4"/>'
                '<path d="M 500 165 L 640 95 V 245 L 500 175 z" fill="#fef08a" opacity=".85"/>' + robot(150, 170, 0, 1.2) + robot(440, 170, 0, 1.2, isik="#fef08a") + yazi(160, 275, "aydınlık: far kapalı") + yazi(480, 285, "karanlık: far açık", renk="#fff"), "Karanlık olunca farı yanan robot")


def _duygu():
    k = ((110, "#bfdbfe", "uykulu", "M 88 92 h 16 M 116 92 h 16 M 96 122 h 28"), (320, "#bbf7d0", "neşeli", "M 300 90 v 6 M 340 90 v 6 M 300 116 q 20 20 40 0"), (530, "#fecaca", "kızgın", "M 502 82 l 18 10 M 558 82 l -18 10 M 512 126 q 18 -16 36 0"))
    return _svg("".join(f'<circle cx="{x}" cy="105" r="52" fill="{r}" stroke="#111" stroke-width="5"/><path d="{d}" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/>' + yazi(x, 192, s, 22) for x, r, s, d in k) + ok(175, 105, 248, 105) + ok(385, 105, 458, 105) + yol("M 530 210 V 262 H 110 V 215", M) + yazi(320, 290, "düğmeye her basışta bir sonraki", 20, M), "Düğmeye basınca uykulu, neşeli, kızgın")


def _park():
    return _svg(masa('<rect x="560" y="60" width="26" height="190" fill="#94a3b8" stroke="#111" stroke-width="4"/>' + robot(130, 160) + dalga(190, 160, 4) + "".join(f'<rect x="{x}" y="222" width="{w}" height="16" rx="8" fill="{r}"/>' for x, w, r in ((190, 170, "#22c55e"), (365, 120, "#f59e0b"), (490, 65, "#ef4444"))) + yazi(275, 268, "sessiz", 18) + yazi(425, 268, "bip ... bip", 18) + yazi(522, 268, "biiip", 18)), "Duvara yaklaştıkça bipler sıklaşır")


def _engel():
    return _svg(masa(kutu(330, 110) + kutu(480, 215) + yol("M 110 130 H 235 L 190 220 L 330 235 H 395 L 440 110 H 555") + robot(100, 130, 0, .9) + dalga(150, 130, 3)), "Robot kutulara çarpmadan dolaşır")


def _takip():
    e = '<g fill="#fed7aa" stroke="#111" stroke-width="4"><rect x="{x}" y="90" width="34" height="130" rx="16"/></g>'
    return _svg(masa(robot(130, 155) + dalga(190, 155, 3) + e.format(x=470) + olcu(178, 465, 262, "20 cm: tam yerinde") + ok(520, 120, 590, 120) + ok(590, 190, 520, 190, TUR) + yazi(555, 104, "kaç", 17, M) + yazi(555, 218, "yaklaş", 17, TUR)), "Robot elinle arasındaki uzaklığı korur")


def _arena():
    return _svg('<rect x="90" y="30" width="460" height="260" rx="20" fill="#fff" stroke="#111" stroke-width="16"/>' + yol("M 200 200 L 505 105 L 455 85 L 360 240 L 345 215 L 160 90") + robot(185, 205, -17, .9) + yazi(330, 268, "çizgiyi görünce geri çekil ve dön", 19, M), "Siyah çizgiyle çevrili alanda gezen robot")


def _cizgi():
    d = "M 150 240 H 470 Q 560 240 560 165 Q 560 85 470 85 H 370 Q 320 85 300 125 Q 280 165 230 165 H 150 Q 80 165 80 203 Q 80 240 150 240"
    return _svg(masa(bant(d)) + robot(330, 240, 0, .85), "Siyah bant çizgisini izleyen robot")


def _kod():
    s = "".join(f'<rect x="{x}" y="45" width="15" height="90" fill="#111"/>' for x in (250, 285))
    r = "".join(f'<rect x="{x}" y="195" width="52" height="74" rx="4" fill="{c}" stroke="#111" stroke-width="3"/>' for x, c in ((250, "#ef4444"), (380, "#3b82f6"), (510, "#22c55e")))
    return _svg(masa(s + r + robot(110, 90, 0, .85) + robot(110, 232, 0, .85) + yazi(440, 98, "mBot: 2 şerit = sola dön", 19) + yazi(180, 160, "mBot2: renk = komut", 19) + yazi(276, 290 - 2, "dur", 16) + yazi(406, 288, "sağa", 16) + yazi(536, 288, "bitiş", 16), h=265), "mBot şeritleri sayar, mBot2 renkleri okur")


def _kurye():
    return _svg(masa(bant("M 60 200 H 220 Q 270 200 285 150 Q 300 100 350 100 H 590", 15) + robot(110, 200, 0, .85) + kutu(455, 100, 44, 44) + '<rect x="560" y="60" width="16" height="80" fill="#111"/>' + yazi(455, 62, "paket", 17) + yazi(540, 176, "teslim noktası", 18, KIR)), "Çizgiyi izler, kutuda bekler, teslim eder")


def _kumanda():
    t = "".join(f'<circle cx="{x}" cy="{y}" r="17" fill="{AC}" stroke="#111" stroke-width="4"/>' + yazi(x, y + 8, s, 22) for x, y, s in ((110, 90, "↑"), (110, 170, "↓"), (68, 130, "←"), (152, 130, "→")))
    return _svg('<rect x="30" y="45" width="160" height="190" rx="22" fill="#fff" stroke="#111" stroke-width="5"/>' + t + dalga(212, 130, 3) + robot(330, 130) + yazi(180, 280, "mBot: kumandayla anında", 19)
                + "".join(f'<rect x="{430 + (i % 3) * 62}" y="{60 + (i // 3) * 58}" width="50" height="44" rx="9" fill="#fef3c7" stroke="#111" stroke-width="4"/>' + yazi(455 + (i % 3) * 62, 91 + (i // 3) * 58, s, 26) for i, s in enumerate("↑↑→↑←↑")) + yazi(515, 215, "sırayı ekle, A ile çalıştır", 18, M) + yazi(515, 280, "mBot2: rotayı kaydet", 19), "Kumandayla sürüş ve rota kaydı")


def _haber():
    return _svg(masa(robot(130, 160, 0, 1.2) + robot(500, 160, 180, 1.2, isik="#e879f9") + dalga(205, 160, 4) + '<rect x="270" y="70" width="110" height="46" rx="12" fill="#fff" stroke="#111" stroke-width="4"/>' + yazi(325, 101, "DANS") + yazi(130, 250, "gönderen") + yazi(500, 250, "alan")), "Bir robot mesaj gönderir, öteki yapar")


def _dans():
    s = (("↑", "0,5"), ("↻", "0,4"), ("↺", "0,4"), ("↓", "0,5"), ("↻", "0,9"))
    return _svg("".join(f'<rect x="{40 + i * 114}" y="50" width="98" height="98" rx="12" fill="{AC if i != 2 else "#fde68a"}" stroke="#111" stroke-width="4"/>' + yazi(89 + i * 114, 100, a, 42) + yazi(89 + i * 114, 136, b + " sn", 17) + yazi(89 + i * 114, 40, str(i), 18, GRI) for i, (a, b) in enumerate(s)) + ok(317, 215, 317, 172) + robot(317, 255, -15, .9, isik="#e879f9") + yazi(480, 262, "sıradaki adımı oku", 19, M), "Dans adımları bir listede sırayla durur")


def _zaman():
    def serit(y, ad, ds): return yazi(52, y + 24, ad, 18, orta=False) + "".join(f'<rect x="{x}" y="{y}" width="{w}" height="36" rx="6" fill="{r}" stroke="#111" stroke-width="3"/>' for x, w, r in ds)
    return _svg(serit(60, "ışık", [(150 + i * 55, 55, "#fca5a5" if i % 2 == 0 else "#93c5fd") for i in range(8)]) + serit(130, "sürüş", [(150, 190, AC), (340, 80, "#fde68a"), (420, 170, AC)]) + ok(150, 215, 580, 215, GRI, k=4) + yazi(365, 245, "zaman", 18, GRI) + yazi(320, 290, "iki iş birbirini beklemeden ilerler", 21, M), "Işık ve sürüş aynı anda ilerler")


def _oransal():
    g = "".join(ok(150 + i * 0, 80 + i * 60, 150 + w, 80 + i * 60, r, k=9) + yazi(110, 87 + i * 60, a, 18) for i, (a, w, r) in enumerate((("az", 60, YES), ("orta", 140, TUR), ("çok", 250, KIR))))
    return _svg(yazi(110, 48, "hata", 20) + yazi(260, 48, "düzeltme", 20) + g + bant("M 470 40 Q 520 150 470 290", 15) + robot(520, 175, -88, .85) + yazi(300, 280, "hata büyükse çok, küçükse az düzelt", 19, M), "Hata ne kadar büyükse düzeltme o kadar büyük")


def _durum():
    k = ((120, 80, "BEKLE", "#bfdbfe"), (470, 80, "DEVRİYE", "#bbf7d0"), (470, 245, "ALARM", "#fecaca"), (120, 245, "DÖNÜŞ", "#fde68a"))
    return _svg(ok(195, 72, 372, 72) + ok(470, 118, 470, 192, KIR) + ok(520, 208, 520, 134, YES) + ok(400, 108, 205, 220, TUR) + ok(150, 208, 385, 95, YES, True, 4) + yazi(284, 58, "düğme", 17) + yazi(392, 162, "biri var", 17, KIR) + yazi(585, 176, "gitti", 17, YES)
                + "".join(f'<rect x="{x - 78}" y="{y - 34}" width="156" height="68" rx="20" fill="{r}" stroke="#111" stroke-width="5"/>' + yazi(x, y + 8, s, 22) for x, y, s, r in k), "Nöbetçi robotun dört hâli ve aralarındaki geçişler")


def _plan():
    a = ("Sorun", "Fikir", "Parçalar", "Kod", "Deneme")
    return _svg("".join(f'<rect x="{25 + i * 122}" y="90" width="104" height="76" rx="12" fill="{"#fef3c7" if i % 2 else AC}" stroke="#111" stroke-width="4"/>' + yazi(77 + i * 122, 135, s, 19) + (ok(131 + i * 122, 128, 138 + i * 122, 128, k=5) if i < 4 else "") for i, s in enumerate(a)) + yol("M 565 175 V 230 H 435 V 182", KIR) + yazi(500, 262, "olmadıysa koda dön", 18, KIR) + yazi(200, 262, "her kutuya bir cümle yaz", 20, M), "Projenin beş adımı")


def _temizlik():
    t = "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#94a3b8"/>' for x, y in ((170, 80), (240, 235), (300, 90), (410, 240), (480, 90), (500, 200), (360, 160), (150, 170), (230, 130), (440, 150)))
    return _svg('<rect x="80" y="30" width="480" height="260" rx="16" fill="#fff" stroke="#111" stroke-width="14"/>' + t + kutu(320, 215, 46, 46) + kutu(470, 105, 40, 40) + yol("M 180 225 L 280 75 L 330 130 L 150 100 L 240 250") + robot(175, 232, -56, .85), "Temizlikçi robot alanı gezer")


def _sumo():
    return _svg('<circle cx="320" cy="160" r="142" fill="#fff" stroke="#111" stroke-width="15"/>' + robot(260, 175, -15, 1) + robot(385, 142, 165, 1, "#fecaca") + dalga(135, 160, 0) + yazi(320, 262, "ringde kal, rakibi it", 18, M), "Yuvarlak ringde iki sumo robotu")


PROJE = {i: f() for i, f in enumerate((_parcalar, _baglan, _ilerigeri, _kare, _trafik, _melodi, _far, _duygu, _park, _engel, _takip, _arena, _cizgi, _kod, _kurye, _kumanda, _haber, _dans, _zaman, _oransal, _durum, _plan, _temizlik, _sumo), 1)}
