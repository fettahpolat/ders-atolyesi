# -*- coding: utf-8 -*-
"""Tasarım Odaklı Düşünme videoları (Oturum 13 ve sonrası).

    cd kaynak && python3 tasarim_video.py 13        # assets/tasarim-13-*.mp4
    python3 tasarim_video.py 13 /tmp/onizleme      # + sahne önizleme PNG'leri

Her oturumda iki video: hikâye videosu (tahtada) ve Tinkercad videosu
(öğrenci sayfasında). 6 sahne × 7,5 sn = 45 sn, sessiz, altyazılı.
"""
import os, sys
from video_uret import uret, tx, kutu, cizgi, daire, ok, kareli, baslik
from tasarim_data import _b, _bu, _sise, _saksi, _bitki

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


# ---------------------------------------------------------------- 14

def v14_hikaye():
    zemin = cizgi(200, 470, 1080, 470, "#111", 6)
    kova = ('<path d="M 480 250 L 505 470 L 735 470 L 760 250 Z" fill="none" stroke="#111" stroke-width="8"/>' +
            cizgi(460, 250, 780, 250, "#111", 10))
    siseler = [_sise(520 + i * 60, 270 + (i % 2) * 14, 44, 110, "none", "#111", 6) for i in range(4)]
    tek = _sise(580, 470, 90, 230, "#fef3c7", "#111", 7)
    return [
        (S, [(0, baslik("Elif'in", "Saksısı")), (1, _sise(615, 410, 30, 70, "none", "#b45309", 5))],
         "Elif bugün bir şişeye yeni bir iş bulacak."),
        (S, [(0, zemin)] + [(0.6 + i * 0.7, x) for i, x in enumerate(siseler)] + [(0, kova),
             (4, tx(960, 380, "kova hemen doldu", 32, "#dc2626", True))],
         "Elif'in evinde her gün pet şişeler çöpe gidiyordu.\nÇöp kovası çabucak doluyordu."),
        (S, [(0, zemin), (0.5, tek), (2.5, tx(800, 230, "?", 90, "#16a34a", True)),
             (3.2, tx(470, 230, "?", 70, "#16a34a", True))],
         "Elif bir şişeyi ayırdı. Atmadan önce sordu:\nBu şişe başka ne olabilir?"),
        (S, [(0, zemin), (0, _sise(420, 470, 90, 230, "#fef3c7", "#111", 7, 140)),
             (1.5, tx(320, 340, "kes", 30, "#dc2626", True)),
             (3, ok(560, 380, 660, 380, "#16a34a", 8)),
             (3.6, _saksi(700, 470, 150, 140, 10, "#fef3c7", "#111", 7)),
             (5, tx(775, 520, "su delikleri", 28, "#2563eb", True))],
         "Bir büyüğüyle şişeyi ortadan kesti.\nAlt kısmına küçük su delikleri açtılar."),
        (S, [(0, zemin), (0, _saksi(565, 470, 150, 140, 10, "#fef3c7", "#111", 7)),
             (1.5, cizgi(575, 365, 705, 365, "#92400e", 8)),
             (3, _bitki(640, 365, 1.8)), (4.8, tx(900, 330, "yeni iş: saksı", 32, "#16a34a", True))],
         "İçine toprak ve bir fide koydu.\nŞişe artık bir saksı."),
        (S, [(0, zemin), (0, kutu(300, 300, 160, 170, "#16a34a", 8)),
             (0, tx(380, 395, "geri", 28, "#16a34a", True)), (0, tx(380, 430, "dönüşüm", 26, "#16a34a", True)),
             (1.5, _sise(330, 250, 40, 100, "none", "#111", 6)),
             (3, tx(800, 170, "1. Azalt", 40, "#16a34a", True)),
             (3.6, tx(800, 240, "2. Yeniden kullan", 36, "#111", True)),
             (4.2, tx(800, 305, "3. Geri dönüştür", 32, "#111", True))],
         "Kalan şişeleri geri dönüşüm kutusuna attı.\nElif'in sözü: Önce azalt, sonra yeniden kullan."),
    ]


def v14_tinkercad():
    zem = cizgi(300, 470, 980, 470, "#8a8378", 4)
    X, W = 590, 100                                 # 1 birim = 1,67 px

    def sise(fill="#fef3c7"):
        return (kutu(X, 270, W, 200, "#111", 7, fill) + kutu(X + 30, 220, 40, 50, "#111", 7, fill) +
                kutu(X + 27, 203, 46, 17, "#111", 7, fill))
    kesik = kutu(X, 353, W, 117, "#111", 7, "#fef3c7")
    return [
        (S, [(0, baslik("Tinkercad'de", "Şişeden Saksı", "modelle + kes + oy"))],
         "Önce pet şişe modelleyeceğiz, sonra saksıya çevireceğiz."),
        (S, [(0, tx(640, 30, "1. ŞİŞE", 30, "#111", True)), (0, zem),
             (0.5, kutu(X, 270, W, 200, "#111", 7, "#fef3c7")), (1, tx(860, 380, "60 × 60 × 120", 28, "#b45309", True)),
             (2.2, kutu(X + 30, 220, 40, 50, "#16a34a", 7, "#dcfce7")), (2.6, tx(860, 250, "boyun: 120 yukarıda", 26, "#16a34a", True)),
             (3.8, kutu(X + 27, 203, 46, 17, "#16a34a", 7, "#dcfce7")), (4.2, tx(860, 200, "kapak: 150 yukarıda", 26, "#16a34a", True)),
             (5.5, tx(420, 300, "Align", 32, "#0e7490", True)), (5.5, tx(420, 340, "Group", 32, "#0e7490", True))],
         "Gövde, boyun ve kapak: üç silindir.\nAlign ile ortala, Group'a bas."),
        (S, [(0, tx(640, 30, "2. KES", 30, "#111", True)), (0, zem), (0, sise()),
             (1, kutu(573, 220, 134, 133, "#7d746a", 6, "none", "12 8")),
             (1.6, tx(860, 260, "Hole 80 × 80 × 80", 28, "#7d746a", True)),
             (2.2, tx(860, 300, "70 yukarıda", 26, "#7d746a")),
             (4, cizgi(540, 353, 740, 353, "#dc2626", 5, "10 8"))],
         "Box'ı Hole yap: 80 × 80 × 80, 70 yukarıda.\nŞişeyle ortala, Group: şişe 70'ten kesildi."),
        (S, [(0, tx(640, 30, "3. OY", 30, "#111", True)), (0, zem), (0, kesik),
             (1.2, kutu(X + 5, 347, W - 10, 118, "#7d746a", 6, "none", "12 8")),
             (1.8, tx(870, 360, "Hole 54 × 54 × 70", 28, "#7d746a", True)),
             (2.4, tx(870, 400, "3 yukarıda", 26, "#7d746a")),
             (4.2, _saksi(330, 470, W, 117, 6, "#fef3c7", "#111", 6, False)),
             (4.2, tx(380, 330, "içi boş", 26, "#16a34a", True))],
         "Hole silindir: 54 × 54 × 70, 3 yukarıda.\nOrtala, Group: içi boşaldı, duvar 3 kaldı."),
        (S, [(0, tx(640, 30, "4. SU DELİKLERİ", 30, "#111", True)), (0, kareli(440, 60, 400, 400)),
             (0, daire(640, 260, 110, "#111", 7, "#fef3c7")), (0, daire(640, 260, 100, "#111", 3, "#fff")),
             (1.2, daire(605, 245, 12, "#2563eb", 5, "none")), (2, daire(675, 245, 12, "#2563eb", 5, "none")),
             (2.8, daire(640, 300, 12, "#2563eb", 5, "none")),
             (3.6, tx(1010, 250, "Hole 6 × 6 × 10", 26, "#2563eb", True)),
             (4.6, tx(1010, 300, "Group", 30, "#0e7490", True))],
         "Tabana üç küçük Hole silindir koy, ortaya yakın.\nHepsini seç, Group: su delikleri hazır."),
        (S, [(0, tx(640, 30, "SAKSI HAZIR", 30, "#16a34a", True)), (0, zem),
             (0, _saksi(565, 470, 150, 176, 10, "#dbeafe", "#1d4ed8", 7)),
             (1.5, tx(900, 330, "duvar 3", 30, "#b45309", True)), (2, tx(900, 380, "taban 3", 30, "#b45309", True)),
             (3, tx(380, 330, "atık şişe", 30, "#7d746a", True)), (3.6, ok(460, 345, 545, 375, "#16a34a", 7))],
         "Modeli döndür: içi boş, tabanı kapalı.\nAtık şişe artık bir saksı."),
    ]


VIDEOLAR = {13: (v13_hikaye, v13_tinkercad), 14: (v14_hikaye, v14_tinkercad)}

if __name__ == "__main__":
    no = int(sys.argv[1])
    oniz = sys.argv[2] if len(sys.argv) > 2 else None
    h, t = VIDEOLAR[no]
    uret(h(), os.path.join(A, f"tasarim-{no}-video.mp4"), oniz and os.path.join(oniz, "hikaye"))
    uret(t(), os.path.join(A, f"tasarim-{no}-tinkercad.mp4"), oniz and os.path.join(oniz, "tinkercad"))
    print("tamam", no)
