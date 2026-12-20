# -*- coding: utf-8 -*-
"""Tasarım Odaklı Düşünme videoları (Oturum 13 ve sonrası).

    cd kaynak && python3 tasarim_video.py 13        # assets/tasarim-13-*.mp4
    python3 tasarim_video.py 13 /tmp/onizleme      # + sahne önizleme PNG'leri

Her oturumda iki video: hikâye videosu (tahtada) ve Tinkercad videosu
(öğrenci sayfasında). 6 sahne × 7,5 sn = 45 sn, sessiz, altyazılı.
"""
import os, sys
from video_uret import uret, tx, kutu, cizgi, daire, ok, kareli, baslik
from tasarim_data import _b, _bu

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
S = 7.5


# ---------------------------------------------------------------- 13

def v13_hikaye():
    kule = ('<path d="M 300 470 L 300 230 L 330 230 L 330 195 L 370 195 L 370 230 L 410 230 L 410 195 '
            'L 450 195 L 450 230 L 480 230 L 480 470 Z" fill="#fef3c7" stroke="#111" stroke-width="7"/>')
    catlak = '<path d="M 395 230 L 372 300 L 412 345 L 380 410 L 398 470" fill="none" stroke="#dc2626" stroke-width="7"/>'
    cop = (kutu(840, 330, 130, 140, "#111", 7) + cizgi(825, 330, 985, 330, "#111", 8) +
           cizgi(880, 312, 930, 312, "#111", 8) + cizgi(880, 360, 880, 440, "#7d746a", 5) +
           cizgi(930, 360, 930, 440, "#7d746a", 5))
    bloklar = [_b(250 + i * 200, 330, 150, 70, "#fef3c7", "#111", 7) for i in range(4)]
    zemin = cizgi(200, 470, 1080, 470, "#111", 6)

    def kat(x, y, fill="#fef3c7", col="#111"):
        return _b(x, y, 150, 60, fill, col, 7)
    alt1, alt2 = kat(490, 410), kat(640, 410)
    orta1, orta2 = kat(490, 326), kat(640, 326)
    ust = kat(565, 242)
    return [
        (S, [(0, baslik("Mert'in", "Yapı Blokları")), (1, _b(600, 360, 80, 40, "none", "#b45309", 6))],
         "Mert bugün oyuncak tasarlayacak."),
        (S, [(0, zemin), (0, kule), (2.5, catlak), (4, ok(520, 340, 800, 390, "#7d746a", 7)), (5, cop),
             (2.5, tx(390, 520, "kırıldı", 30, "#dc2626", True))],
         "Mert'in tek parça kulesi düştü ve kırıldı.\nBütün oyuncak çöpe gitti."),
        (S, [(0, zemin)] + [(0.8 + i * 1.1, b) for i, b in enumerate(bloklar)] +
         [(5.2, tx(640, 150, "hepsi aynı ölçüde", 34, "#16a34a", True))],
         "Mert bu kez küçük, aynı ölçüde bloklar tasarladı.\nHepsinin üstünde aynı çıkıntılar var."),
        (S, [(0, zemin), (0.5, alt1), (1.5, alt2), (2.5, orta1), (3.5, orta2), (4.5, ust),
             (5.5, tx(980, 300, "takıldı", 32, "#16a34a", True))],
         "Bloklar çıkıntılarla birbirine takıldı.\nMert onlardan bir kule kurdu."),
        (S, [(0, zemin), (0, alt1), (0, alt2), (0, orta2), (0, ust),
             (0, kat(490, 326, "#fee2e2", "#dc2626")),
             (0.5, '<path d="M 525 300 l 80 80 M 605 300 l -80 80" stroke="#dc2626" stroke-width="9"/>'),
             (2.8, kat(170, 326, "#dcfce7", "#16a34a")), (3.8, ok(340, 356, 470, 356, "#16a34a", 8)),
             (5, tx(980, 300, "yalnız biri", 32, "#16a34a", True))],
         "Bir blok kırıldı. Mert sadece onu değiştirdi.\nKule yine ayakta."),
        (S, [(0, zemin), (0.4, kat(300, 410)), (0.8, kat(830, 410)), (1.3, kat(300, 326)), (1.7, kat(830, 326)),
             (2.3, kat(420, 242)), (2.7, kat(570, 242)), (3.1, kat(720, 242)),
             (4.5, tx(640, 130, "Küçük parça, büyük fikir.", 44, "#16a34a", True))],
         "Aynı bloklardan bu kez bir köprü kurdu.\nMert'in sözü: Küçük parça, büyük fikir."),
    ]


def v13_tinkercad():
    G = kareli(440, 40, 400, 400)
    yan_zemin = cizgi(300, 470, 980, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Yapı Bloğu", "gövde + çıkıntı + kopyala"))],
         "Önce bir blok yapacağız, sonra onu çoğaltacağız."),
        (S, [(0, tx(640, 30, "1. GÖVDE", 30, "#111", True)), (0, G),
             (1, kutu(565, 202, 150, 75, "#111", 7, "#fef3c7")), (2, tx(640, 250, "30 × 15", 26, "#b45309", True)),
             (3, kutu(707, 269, 16, 16, "#111", 4, "#fff")), (4, tx(980, 240, "yükseklik 10", 30, "#16a34a", True))],
         "Box'ı zemine sürükle.\nUzunluk 30, genişlik 15, yükseklik 10."),
        (S, [(0, tx(640, 30, "2. ÇIKINTI", 30, "#111", True)), (0, yan_zemin),
             (0, _b(380, 370, 300, 100, "#fef3c7", "#111", 7, False)),
             (1, kutu(820, 430, 80, 40, "#111", 7, "#fff")), (1.8, tx(860, 515, "8 × 8 × 4", 26, "#16a34a", True)),
             (3, kutu(820, 330, 80, 40, "#111", 7, "#fff")),
             (3, '<path d="M 846 318 L 860 290 L 874 318 Z" fill="#111"/>'),
             (3, cizgi(370, 370, 920, 370, "#2563eb", 4, "10 8")), (4, ok(990, 460, 990, 345, "#16a34a", 8)),
             (4.5, tx(1040, 410, "10", 34, "#16a34a", True))],
         "Cylinder getir: 8 × 8, yükseklik 4.\nSiyah koniyle 10 yukarı kaldır."),
        (S, [(0, tx(640, 30, "3. İKİ ÇIKINTI + GROUP", 30, "#111", True)), (0, G),
             (0, kutu(565, 202, 150, 75, "#111", 7, "#fef3c7")),
             (0.8, daire(602, 240, 20, "#111", 6, "#fff")),
             (2, daire(677, 240, 20, "#16a34a", 6, "#fff")), (2, tx(980, 160, "Ctrl + D", 32, "#16a34a", True)),
             (4, kutu(540, 180, 200, 120, "#0e7490", 5, "none", "14 10")),
             (4.6, tx(980, 330, "Group", 34, "#0e7490", True))],
         "Ctrl + D ile ikinci çıkıntıyı yap.\nHepsini seç, Group'a bas."),
        (S, [(0, tx(640, 30, "4. ÇOĞALT", 30, "#111", True)), (0, yan_zemin),
             (0, _b(330, 400, 200, 70, "#fef3c7", "#111", 7)),
             (1.2, _b(530, 400, 200, 70, "#dcfce7", "#16a34a", 7)),
             (2.6, _b(730, 400, 200, 70, "#dcfce7", "#16a34a", 7)),
             (1.2, tx(640, 200, "Ctrl + D", 36, "#16a34a", True)),
             (4, tx(640, 260, "hepsi aynı ölçüde", 30, "#111", True))],
         "Bloğu seç, Ctrl + D'ye bas.\nKopyaları yan yana diz."),
        (S, [(0, tx(640, 30, "5. KUR", 30, "#111", True)), (0, yan_zemin),
             (0, _b(380, 400, 180, 70)), (0, _b(560, 400, 180, 70)), (0, _b(740, 400, 180, 70)),
             (1.2, _b(560, 316, 180, 70)), (1.6, _b(740, 316, 180, 70)),
             (2.6, _b(740, 232, 180, 70, "#dcfce7", "#16a34a", 7)),
             (3.4, tx(1010, 455, "0", 30, "#111", True)), (3.4, tx(1010, 370, "10", 30, "#111", True)),
             (3.4, tx(1010, 285, "20", 30, "#16a34a", True))],
         "Her kat 10 daha yukarıda: 0, 10, 20.\nAltı blokla merdiven, köprü ya da kule kur."),
    ]


VIDEOLAR = {13: (v13_hikaye, v13_tinkercad)}

if __name__ == "__main__":
    no = int(sys.argv[1])
    oniz = sys.argv[2] if len(sys.argv) > 2 else None
    h, t = VIDEOLAR[no]
    uret(h(), os.path.join(A, f"tasarim-{no}-video.mp4"), oniz and os.path.join(oniz, "hikaye"))
    uret(t(), os.path.join(A, f"tasarim-{no}-tinkercad.mp4"), oniz and os.path.join(oniz, "tinkercad"))
    print("tamam", no)
