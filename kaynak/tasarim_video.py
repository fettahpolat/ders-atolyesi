# -*- coding: utf-8 -*-
"""Tasarım Odaklı Düşünme videoları (Oturum 1–10 ve 13 sonrası).

    cd kaynak && python3 tasarim_video.py 13        # assets/tasarim-13-*.mp4
    python3 tasarim_video.py 13 /tmp/onizleme      # + sahne önizleme PNG'leri

Her oturumda iki video: hikâye videosu (tahtada) ve Tinkercad videosu
(öğrenci sayfasında). 6 sahne × 7,5 sn = 45 sn, sessiz, altyazılı.
"""
import os, sys
from video_uret import uret, tx, kutu, cizgi, daire, ok, kareli, baslik
from tasarim_data import _b, _bu, _sise, _saksi, _bitki, _insan, _balon, _saat, _kalemlik, _kalem, _matris, _tabure, _tabela, _askilik_on, _askilik_yan, _anahtar, _giris_yan, _giris_ust, _sandalye, _bebek_arabasi, _bavul, _destek_on, _sokak_ust, _agac_ust, _insan as _ins, _sinif_ust, _durak_on, _masa_on, _sise_on, _SISELER27, _empati_harita, _EMPATI27, _taslak28, _puan_tablo, _eskiz_kagit, _yuva, _TERMOS, _test_yan, _parmak_ust, _surum_tablo, _zincir, _poster, _kronometre, _HIKAYE33, _patlat, _stant, _sayfa, _YOLCULUK34, _KART34, _paint, _kapak_tirtik, _altigen_kalem, _altigen_ust, _tuslar, _yaprak, _semsiye, _makas, _kapi, _fincan, _fare, _cesitler, _tahta_sahne, _ADIM5, _alcili, _canta, _empati_harita, _EMPATI04, _not, _FIKIR05, _KURAL05, _gruplar05, _sems, _fener, _hibrit06, _KURA06, _cozum07, _matris07, _COZUM07, _karar08, _OLCUT08, _KARAR08, _noktalar, _OY08, _eskiz09

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
S = 7.5


# ---------------------------------------------------------------- 10

def _kanca_on(x, y, k=1.0, kirik=False, kapak=False, col="#111", fill="#fef3c7"):
    """Önden J kanca (boy 70k, en 40k)."""
    p = lambda *n: " L ".join(f"{x + a * k:.1f} {y + b * k:.1f}" for a, b in n)
    if kirik:
        s = f'<path d="M {p((0, 0), (10, 0), (10, 42), (6, 47), (9, 51), (0, 56))} Z" '
    else:
        s = f'<path d="M {p((0, 0), (10, 0), (10, 60), (30, 60), (30, 35), (40, 35), (40, 70), (0, 70))} Z" '
    s += f'fill="{fill}" stroke="{col}" stroke-width="7" stroke-linejoin="round"/>'
    if kapak:
        s += kutu(x + 10 * k, y + 35 * k, 20 * k, 5 * k, "#dc2626", 5, "#fee2e2")
    return s


def _canta_as(x, y):
    """Askısının tepesi (x, y) olan çanta."""
    return (f'<path d="M {x - 22} {y + 70} V {y + 12} Q {x} {y - 12} {x + 22} {y + 12} V {y + 70}" fill="none" '
            'stroke="#1d4ed8" stroke-width="9"/>' + kutu(x - 65, y + 70, 130, 130, "#111", 7, "#dbeafe", rx=20) +
            kutu(x - 40, y + 130, 80, 48, "#111", 5, "#fff", rx=8))


def v10_hikaye():
    duvar = kutu(470, 60, 340, 24, "#111", 6, "#e5e7eb")
    zemin = cizgi(200, 500, 1080, 500, "#111", 6)
    uc_fikir = [
        _kanca_on(300, 170, 3) + tx(360, 430, "1. düz", 28),
        _kanca_on(580, 170, 3, kapak=True) + tx(640, 430, "2. kapaklı", 28),
        '<path d="M 870 170 H 890 V 340 H 980 V 360 H 870 Z" fill="#fef3c7" stroke="#111" stroke-width="7"/>' + tx(925, 430, "3. uçsuz", 28),
    ]
    return [
        (S, [(0, baslik("Defne'nin", "Süper Kancası")), (1, _kanca_on(610, 370, 2))],
         "Defne bugün sınıftaki bir sorunu çözecek."),
        (S, [(0, duvar), (0, zemin), (0, _kanca_on(560, 84, 3.4, kirik=True)), (1.5, _canta_as(820, 298)),
             (3, tx(330, 200, "kanca kırık", 32, "#dc2626", True)), (4.2, tx(1010, 420, "çanta yerde", 32, "#dc2626", True))],
         "Sıranın kancası kırılmıştı.\nÇantalar yere düşüp kirleniyordu."),
        (S, [(0, kutu(250, 90, 780, 380, "#111", 6, "#fff"))] +
         [(0.6 + i * 1.6, tx(320, 190 + i * 100, a, 34, "#b45309", True, "start") + tx(560, 190 + i * 100, b, 34, "#111", False, "start"))
          for i, (a, b) in enumerate((("Kim?", "öğrenciler"), ("Ne oluyor?", "çanta düşüyor"), ("Neden?", "çünkü kanca kırık")))],
         "Defne önce sorunu tek cümleyle yazdı:\nÖğrencinin çantası düşüyor, çünkü kanca kırık."),
        (S, [(0, tx(640, 50, "üç fikir", 36, "#111", True))] + [(0.5 + i * 1.1, f) for i, f in enumerate(uc_fikir)] +
         [(4.6, '<ellipse cx="640" cy="285" rx="130" ry="190" fill="none" stroke="#dc2626" stroke-width="8"/>')],
         "Üç fikir çizdi, hepsine baktı.\nEn sağlam ve yapılabilir olanı seçti."),
        (S, [(0, duvar), (0, _kanca_on(560, 84, 4)), (1, _canta_as(640, 296)),
             (3, _kanca_on(560, 84, 4, kapak=True)), (3.6, ok(900, 200, 700, 232, "#dc2626", 7)),
             (3.6, tx(990, 195, "kapak", 34, "#dc2626", True))],
         "İlk modelde askı kancanın ucundan kayabiliyordu.\nDefne bir kapak ekledi."),
        (S, [(0, _kanca_on(180, 170, 4, kapak=True))] +
         [(0.6 + i * 1.5, kutu(480, 90 + i * 125, 620, 95, "#16a34a", 6, "#fff", rx=16) + tx(790, 150 + i * 125, s, 30, "#111", True))
          for i, s in enumerate(("Sorun: çantalar yere düşüyor.", "Çözüm: kapaklı bir kanca.", "Neden iyi: askı kayıp çıkamaz."))],
         "Sonra fikrini üç cümleyle anlattı.\nSorun, çözüm, neden işe yarar."),
    ]


def v10_tinkercad():
    G = kareli(400, 60, 480, 440, 40)
    X, Y, b = 560, 140, 4   # 10 birim = 1 kare
    kol = lambda c="#111", f="#fef3c7": kutu(X, Y, 10 * b, 60 * b, c, 7, f)
    alt = lambda c="#111", f="#fef3c7": kutu(X, Y + 60 * b, 40 * b, 10 * b, c, 7, f)
    uc = lambda c="#111", f="#fef3c7": kutu(X + 30 * b, Y + 35 * b, 10 * b, 25 * b, c, 7, f)
    Ye, Yf = "#16a34a", "#dcfce7"
    bas = lambda s: (0, tx(640, 42, s, 30, "#111", True))
    return [
        (S, [(0, baslik("Tinkercad'de", "Süper Kanca", "kol + alt + uç = J harfi"))],
         "Üç kutudan bir kanca kuracağız.\nHepsinin yüksekliği 10."),
        (S, [bas("1. KOL"), (0, G), (1, kol(Ye, Yf)), (2, tx(1020, 230, "10 × 60", 36, Ye, True)),
             (3, tx(1020, 285, "yükseklik 10", 28, "#111"))],
         "Yukarıdan bak: TOP. Box'ı zemine sürükle.\nUzunluk 10, genişlik 60, yükseklik 10."),
        (S, [bas("2. ALT"), (0, G), (0, kol()), (1, alt(Ye, Yf)), (2, tx(1020, 400, "40 × 10", 36, Ye, True)),
             (3.5, daire(X + 20, Y + 240, 34, "#dc2626", 6)), (3.5, tx(250, Y + 250, "burası değsin", 28, "#dc2626", True))],
         "İkinci kutu: 40 × 10.\nKolun alt ucuna değdir."),
        (S, [bas("3. UÇ"), (0, G), (0, kol() + alt()), (1, uc(Ye, Yf)), (2, tx(1020, 330, "10 × 25", 36, Ye, True)),
             (4, tx(250, 250, "J harfi", 40, "#b45309", True))],
         "Üçüncü kutu: 10 × 25.\nSağ ucun üstüne değdir. J harfi oldu."),
        (S, [bas("4. GROUP"), (0, G), (0, kol() + alt() + uc()), (1, kutu(X - 26, Y - 26, 212, 332, "#0e7490", 5, "none", "14 10")),
             (2.6, tx(1020, 270, "Group", 44, "#0e7490", True)), (4, _kanca_on(X, Y, b))],
         "Üçünü birden seç, Group'a bas.\nArtık tek parça."),
        (S, [bas("5. SENİN FİKRİN"), (0, G), (0, _kanca_on(X, Y, b)),
             (1.2, kutu(X + 40, Y + 140, 80, 16, "#dc2626", 5, "#fee2e2")), (1.2, tx(1020, 200, "kapak 20 × 4", 32, "#dc2626", True)),
             (3, tx(1020, 290, "ya da uzun uç", 30, "#111")), (4, tx(1020, 350, "ya da kalın kol", 30, "#111"))],
         "Kancanı daha iyi yapan bir parça ekle.\nSonra arkadaşına üç cümleyle anlat."),
    ]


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


# ---------------------------------------------------------------- 15

def v15_hikaye():
    zemin = cizgi(150, 470, 1130, 470, "#111", 5)
    can = _insan(300, 470, 2.0, "#111", 7)
    masa = (cizgi(380, 360, 600, 360, "#111", 8) + cizgi(400, 360, 400, 470, "#111", 6) +
            cizgi(580, 360, 580, 470, "#111", 6))
    kalem = kutu(450, 270, 90, 90, "#b45309", 7, "#fef3c7")
    dinleyen = [_insan(820 + i * 140, 470, 1.6, "#7d746a", 6) for i in range(3)]
    uzun = _balon(150, 40, 420, 150, 300, 230, "#111", 5) + "".join(
        cizgi(180, 75 + j * 28, 540 - (j % 3) * 50, 75 + j * 28, "#7d746a", 8) for j in range(4))
    kart = (kutu(260, 60, 760, 390, "#111", 7) + cizgi(260, 190, 1020, 190, "#111", 5) + cizgi(260, 320, 1020, 320, "#111", 5))
    return [
        (S, [(0, baslik("Can'ın", "Sunumu")), (1, kutu(612, 330, 56, 56, "#b45309", 6, "#fef3c7"))],
         "Can bugün kalemliğini sınıfa tanıtacak."),
        (S, [(0, zemin), (0, can), (0, masa), (0, kalem), (1, uzun), (3.5, _saat(760, 200, 55, "", "#dc2626", 7)),
             (3.5, tx(760, 300, "3 dakika", 32, "#dc2626", True))],
         "Can kalemliğini anlatmaya başladı.\nÜç dakika konuştu, bir türlü bitiremedi."),
        (S, [(0, zemin)] + [(0.5 + i * 0.6, d) for i, d in enumerate(dinleyen)] +
         [(2.5, tx(820, 200, "?", 70, "#dc2626", True)), (3, tx(960, 200, "?", 70, "#dc2626", True)),
          (3.5, tx(1100, 200, "?", 70, "#dc2626", True))],
         "Arkadaşları birbirine baktı.\nKalemliğin neyi çözdüğünü anlamadılar."),
        (S, [(0, kart), (1, tx(295, 140, "Sorun: kalemler dağılıyor", 32, "#111", True, "start")),
             (2.6, tx(295, 270, "Çözüm: bölmeli kalemlik", 32, "#111", True, "start")),
             (4.2, tx(295, 400, "Neden iyi: her şey yerinde", 32, "#16a34a", True, "start"))],
         "Can bir kart hazırladı: Sorun, Çözüm, Neden iyi.\nHer birine tek cümle yazdı."),
        (S, [(0, zemin), (0, can), (0, masa), (0, kalem), (0.5, ok(560, 250, 760, 250, "#16a34a", 7)),
             (1.5, _saat(900, 220, 60, "", "#16a34a", 7)), (2, tx(900, 330, "yarım dakika", 34, "#16a34a", True))],
         "İkinci sunumda kalemliği sınıfa dönük tuttu.\nYarım dakikada bitirdi."),
        (S, [(0, zemin), (0, can), (0, masa), (0, kalem)] + [(0, d) for d in dinleyen] +
         [(1, _balon(840, 60, 300, 90, 960, 190, "#16a34a", 5)), (1.4, tx(990, 118, "Neden bölmeli?", 32, "#16a34a", True))],
         "Arkadaşları soru sordu: Neden bölmeli?\nCan'ın sözü: Kısa, net, göstererek."),
    ]


def v15_tinkercad():
    zem = cizgi(300, 470, 980, 470, "#8a8378", 4)
    kaide = kutu(380, 430, 520, 40, "#111", 7, "#e5e7eb")
    proto = kutu(660, 280, 180, 150, "#111", 7, "#fef3c7")
    yazi = kutu(410, 410, 200, 20, "#1d4ed8", 4, "#1d4ed8")
    pencere = (kutu(340, 60, 600, 400, "#111", 7) + cizgi(340, 120, 940, 120, "#111", 5) +
               tx(640, 103, "3D Designs", 32, "#111", True))
    return [
        (S, [(0, baslik("Tinkercad'de", "Sunum Kaidesi", "kaide + prototip + isim"))],
         "Prototipini bir kaideye koyup adını yazacağız."),
        (S, [(0, tx(640, 30, "1. TASARIMINI AÇ", 30, "#111", True)), (0, pencere)] +
         [(0.5 + i * 0.5, kutu(380 + i * 190, 170, 150, 120, "#111", 6)) for i in range(3)] +
         [(2.5, kutu(570, 170, 150, 120, "#16a34a", 9)), (3, tx(645, 340, "geçen haftaki tasarımın", 30, "#16a34a", True)),
          (4.5, tx(640, 410, "Edit ile aç", 30, "#111", True))],
         "3D Designs'tan geçen haftaki tasarımını aç.\nBulamazsan hızlı bir kalemlik kur."),
        (S, [(0, tx(640, 30, "2. KAİDE", 30, "#111", True)), (0, zem), (0.5, kaide),
             (1, tx(640, 520, "Box 100 × 70 × 10", 28, "#111", True)),
             (2.5, proto), (3, ok(940, 460, 940, 330, "#16a34a", 8)), (3.4, tx(990, 400, "10", 32, "#16a34a", True))],
         "Kaide: Box 100 × 70 × 10, açık renk.\nPrototipi 10 yukarı kaldır, arka yarıya koy."),
        (S, [(0, tx(640, 30, "3. İSİM YAZISI", 30, "#111", True)), (0, kutu(700, 70, 280, 380, "#111", 6)),
             (0, tx(840, 115, "Text", 32, "#111", True)), (1, kutu(725, 150, 230, 64, "#16a34a", 6, "#fff")),
             (1.6, tx(840, 195, "KALEMLIK", 32, "#16a34a", True)), (2.5, tx(450, 280, "KALEMLIK", 70, "#111", True)),
             (4, tx(450, 380, "uzunluk 80 · yükseklik 3", 28, "#16a34a", True))],
         "Text şekli getir, sağdaki kutuya ürününün adını yaz.\nUzunluk 80, yükseklik 3 yap."),
        (S, [(0, tx(640, 30, "4. ÖNE KOY + GROUP", 30, "#111", True)), (0, zem), (0, kaide), (0, proto),
             (1, yazi), (1.6, tx(510, 380, "isim önde", 28, "#1d4ed8", True)),
             (3.5, kutu(350, 250, 580, 240, "#0e7490", 5, "none", "14 10")),
             (4, tx(640, 230, "Group", 34, "#0e7490", True))],
         "Yazıyı 10 yukarı kaldır, kaidenin önüne koy.\nRenk ver, hepsini seç, Group'a bas."),
        (S, [(0, tx(640, 30, "5. ANLAT", 30, "#111", True)), (0, kutu(300, 70, 460, 400, "#111", 7)),
             (0, cizgi(300, 203, 760, 203, "#111", 5)), (0, cizgi(300, 336, 760, 336, "#111", 5)),
             (0.8, tx(325, 145, "Sorun:", 34, "#111", True, "start")), (1.6, tx(325, 278, "Çözüm:", 34, "#111", True, "start")),
             (2.4, tx(325, 411, "Neden iyi:", 34, "#16a34a", True, "start")),
             (3.6, _saat(950, 230, 70, "", "#16a34a", 7)), (4, tx(950, 350, "yarım dakika", 32, "#16a34a", True))],
         "Kartına üç cümle yaz: Sorun, Çözüm, Neden iyi.\nArkadaşına yarım dakikada anlat."),
    ]


# ---------------------------------------------------------------- 16

def v16_hikaye():
    zemin = cizgi(150, 470, 1130, 470, "#111", 5)
    zeynep = _insan(260, 470, 2.0, "#111", 7)
    ali = _insan(260, 470, 2.0, "#16a34a", 7)
    kal = _kalemlik(560, 470, 180, 190, 12)
    kalemler = _kalem(600, 458, 250, 20) + _kalem(630, 458, 240, 20, "#2563eb")
    cetvel_dik = '<rect x="680" y="190" width="30" height="268" fill="#fde68a" stroke="#111" stroke-width="5"/>'
    cetvel_dus = ('<rect x="680" y="190" width="30" height="268" fill="#fde68a" stroke="#dc2626" stroke-width="6" '
                  'transform="rotate(35 695 458)"/>')
    silgi = '<rect x="590" y="430" width="60" height="28" fill="#f9a8d4" stroke="#111" stroke-width="4"/>'
    return [
        (S, [(0, baslik("Zeynep'in", "Kullanıcı Testi")), (1, kutu(612, 330, 56, 56, "#b45309", 6, "#fef3c7"))],
         "Zeynep kalemliğini bir kullanıcıyla deneyecek."),
        (S, [(0, zemin), (0, zeynep), (0.8, kal), (0.8, kalemler),
             (2.2, _balon(110, 60, 260, 100, 250, 210, "#111", 5)), (2.6, tx(240, 125, "Harika!", 40, "#111", True))],
         "Zeynep kalemliğinin çok iyi olduğunu düşünüyordu.\nYine de bir kullanıcıyla denemeye karar verdi."),
        (S, [(0, kutu(300, 70, 680, 300, "#111", 7)), (0.6, tx(640, 150, "Görev:", 44, "#2563eb", True)),
             (1.4, tx(640, 230, "Cetveli ve silgiyi kalemliğe koy.", 36, "#111", True)),
             (3.4, tx(640, 320, "Sonra sus ve izle.", 32, "#16a34a", True))],
         "Ali'ye bir görev verdi: Cetveli ve silgiyi koy.\nSonra sustu ve yalnızca izledi."),
        (S, [(0, zemin), (0, ali), (0, kal), (0, kalemler),
             (0.5, _balon(110, 60, 280, 100, 250, 210, "#16a34a", 5)), (0.8, tx(250, 125, "Çok güzel!", 38, "#16a34a", True)),
             (1.8, cetvel_dik), (3, cetvel_dus), (3.2, tx(950, 230, "devrildi", 34, "#dc2626", True)),
             (4.2, silgi), (4.6, tx(950, 330, "silgi zor çıktı", 32, "#dc2626", True))],
         "Ali “Çok güzel!” dedi ama cetvel devrildi.\nSilgiyi dipten çıkarmakta zorlandı."),
        (S, [(0, kutu(380, 50, 520, 410, "#111", 7)), (0.5, tx(410, 130, "Ne yaptı?", 34, "#111", True, "start")),
             (1.2, tx(410, 180, "cetveli dik koydu", 28, "#7d746a", False, "start")),
             (2, tx(410, 250, "Nerede zorlandı?", 34, "#dc2626", True, "start")),
             (2.7, tx(410, 300, "cetvel devrildi, silgi dipte", 28, "#7d746a", False, "start")),
             (3.5, tx(410, 370, "Ne dedi?", 34, "#111", True, "start")),
             (4.2, tx(410, 420, "“Çok güzel!”", 28, "#7d746a", False, "start"))],
         "Zeynep gördüklerini not aldı.\nAli “güzel” demişti ama zorlanmıştı."),
        (S, [(0, zemin), (0, kal), (0, kalemler),
             (1, kutu(745, 380, 130, 90, "#16a34a", 8, "#dcfce7")), (1.6, tx(880, 360, "silgi gözü", 30, "#16a34a", True)),
             (2.6, kutu(500, 230, 46, 240, "#16a34a", 7, "#dcfce7")), (3.1, tx(430, 220, "cetvel yeri", 28, "#16a34a", True)),
             (4.4, tx(640, 110, "Kullanıcı ne yapıyorsa ona bak.", 40, "#16a34a", True))],
         "İkinci sürüme silgi gözü ve cetvel yeri ekledi.\nZeynep'in sözü: Kullanıcı ne yapıyorsa ona bak."),
    ]


def v16_tinkercad():
    zem = cizgi(300, 470, 980, 470, "#8a8378", 4)
    kal = _kalemlik(560, 470, 120, 160, 9)
    return [
        (S, [(0, baslik("Tinkercad'de", "Sığma Testi", "kalem + silgi + cetvel"))],
         "Kalemliği gerçek ölçülerdeki nesnelerle deneyeceğiz."),
        (S, [(0, tx(640, 30, "1. KALEM MODELİ", 30, "#111", True)), (0, zem),
             (0.6, _kalem(500, 470, 300, 18)), (1.6, tx(800, 250, "Cylinder 8 × 8 × 150", 30, "#dc2626", True)),
             (2.6, tx(800, 300, "rengi kırmızı", 28, "#7d746a"))],
         "Kalem modeli yap: Cylinder 8 × 8, yükseklik 150.\nBu senin test kalemin."),
        (S, [(0, tx(640, 30, "2. KALEMLİĞE KOY", 30, "#111", True)), (0, zem), (0, kal),
             (0.8, _kalem(585, 461, 300, 18)), (2, _kalem(610, 461, 300, 18, "#2563eb")),
             (2.4, _kalem(635, 461, 300, 18, "#16a34a")), (2, tx(880, 170, "Ctrl + D", 32, "#16a34a", True)),
             (3.6, cizgi(760, 120, 760, 310, "#dc2626", 5)), (4, tx(880, 230, "70 dışarıda", 32, "#dc2626", True))],
         "Kalemi 3 yukarı kaldır, kalemliğe koy.\nCtrl + D ile çoğalt. Kalemin ne kadarı dışarıda?"),
        (S, [(0, tx(640, 30, "3. SİLGİ VE CETVEL", 30, "#111", True)), (0, zem), (0, kal),
             (0.6, kutu(580, 438, 80, 24, "#111", 4, "#f9a8d4")), (1.2, tx(400, 420, "silgi sığdı", 28, "#16a34a", True)),
             (2.6, kutu(608, 60, 24, 400, "#dc2626", 5, "#fde68a")), (3.4, tx(900, 200, "cetvel 300", 30, "#111", True)),
             (4, tx(900, 250, "çok dışarıda", 30, "#dc2626", True))],
         "Silgi (40 × 20 × 10) sığdı mı?\nCetvel (300 × 30 × 3) ne kadar dışarıda kaldı?"),
        (S, [(0, tx(640, 30, "4. KULLANICI TESTİ", 30, "#111", True)), (0, kutu(220, 170, 260, 170, "#111", 7)),
             (0, cizgi(350, 340, 350, 390, "#111", 7)), (0.6, _insan(600, 470, 1.8, "#16a34a", 7)),
             (1.4, _insan(880, 470, 1.8, "#111", 7)), (2.2, tx(880, 150, "sessizce izle", 34, "#2563eb", True)),
             (3.4, tx(600, 140, "görevi yap", 30, "#16a34a", True))],
         "Arkadaşın senin bilgisayarında görevi yapsın.\nSen sessizce izle, yardım etme."),
        (S, [(0, tx(640, 30, "5. NOT AL", 30, "#111", True)), (0, kutu(380, 60, 520, 410, "#111", 7)),
             (0.6, tx(410, 160, "Ne yaptı?", 38, "#111", True, "start")),
             (1.6, tx(410, 290, "Nerede zorlandı?", 38, "#dc2626", True, "start")),
             (2.6, tx(410, 420, "Ne dedi?", 38, "#111", True, "start"))],
         "Üç başlıkla not al: Ne yaptı, nerede zorlandı, ne dedi?\nSonra yer değiştirin."),
    ]


# ---------------------------------------------------------------- 17

def v17_hikaye():
    zemin = cizgi(150, 470, 1130, 470, "#111", 5)
    mert = _insan(300, 470, 2.0, "#111", 7)
    elif_ = _insan(900, 470, 2.0, "#16a34a", 7)
    saksi = _saksi(520, 470, 160, 150, 12, "#fef3c7", "#111", 7, True, True)
    return [
        (S, [(0, baslik("Elif'in", "Geri Bildirimi")), (1, _saksi(605, 410, 70, 70, 7, "#fef3c7", "#b45309", 5, False))],
         "Elif saksısı için geri bildirim alacak."),
        (S, [(0, zemin), (0, mert), (0, elif_), (0, saksi),
             (0.8, _balon(150, 60, 300, 100, 290, 210, "#111", 5)), (1.2, tx(300, 125, "Güzel değil.", 38, "#111", True)),
             (3.5, tx(1010, 160, "Neyi", 34, "#dc2626", True)), (3.5, tx(1010, 205, "değiştireyim?", 30, "#dc2626", True))],
         "Mert, Elif'in saksısına bakıp “Güzel değil.” dedi.\nElif üzüldü; neyi değiştireceğini anlamadı."),
        (S, [(0.5, _matris(290, 40, 700, 440, None, 7, None, 40))],
         "Öğretmenleri bir matris gösterdi:\nBeğendim, Değiştirilmeli, Sorular, Fikirler."),
        (S, [(0, _matris(290, 40, 700, 440, ["renk güzel", "delikler kenarda", "su nereye akar?", "altına tabak"], 7, None, 40))]
         ,
         "Mert bu kez somut yazdı: Delikler kenarda.\nSu nereye akacak? Altına bir tabak koy."),
        (S, [(0, zemin), (0, mert), (0, elif_), (0, saksi),
             (0.8, _balon(760, 60, 300, 100, 890, 210, "#16a34a", 5)), (1.2, tx(910, 125, "Teşekkürler!", 36, "#16a34a", True)),
             (2.5, kutu(990, 290, 60, 80, "#111", 5, "#fff")), (3.8, tx(420, 110, "seçmek Elif'in elinde", 32, "#2563eb", True))],
         "Elif sözünü kesmedi, teşekkür edip not aldı.\nHangi fikri kullanacağına kendisi karar verdi."),
        (S, [(0, zemin), (0, _saksi(560, 450, 160, 150, 12, "#fef3c7", "#111", 7, True, True)),
             (1, '<path d="M 520 450 L 540 470 L 740 470 L 760 450 Z" fill="#dcfce7" stroke="#16a34a" stroke-width="7"/>'),
             (1.6, tx(900, 460, "tabak", 32, "#16a34a", True)),
             (3.5, tx(640, 120, "Geri bildirim bir hediyedir.", 42, "#16a34a", True))],
         "Saksının altına bir tabak ekledi.\nElif'in sözü: Geri bildirim bir hediyedir."),
    ]


def v17_tinkercad():
    zem = cizgi(300, 470, 980, 470, "#8a8378", 4)
    kal = _kalemlik(480, 470, 150, 200, 9)
    cubuk = kutu(680, 230, 15, 215, "#16a34a", 6, "#dcfce7")
    kol_a = kutu(630, 420, 50, 25, "#16a34a", 6, "#dcfce7")
    kol_u = kutu(630, 230, 50, 25, "#16a34a", 6, "#dcfce7")
    return [
        (S, [(0, baslik("Tinkercad'de", "Geri Bildirimle Geliştir", "matris + bir değişiklik"))],
         "Önce geri bildirim vereceğiz, sonra tasarımımızı geliştireceğiz."),
        (S, [(0, tx(640, 30, "1. MATRİS", 30, "#111", True)), (0.5, _matris(340, 60, 600, 420, None, 7, None, 34))],
         "A4'ü dörde böl: Beğendim, Değiştirilmeli,\nSorular, Fikirler."),
        (S, [(0, tx(640, 30, "2. ARKADAŞINA BAK", 30, "#111", True)), (0, kutu(220, 170, 260, 170, "#111", 7)),
             (0, _kalemlik(320, 320, 60, 100, 5)), (0, cizgi(350, 340, 350, 390, "#111", 7)),
             (0.6, _insan(650, 470, 1.8, "#111", 7)), (1.2, _insan(850, 470, 1.8, "#16a34a", 7)),
             (2.4, tx(750, 140, "nazik ve somut yaz", 34, "#16a34a", True))],
         "Arkadaşının tasarımına onun ekranından bak.\nHer kutuya nazik ve somut bir not yaz."),
        (S, [(0, tx(640, 30, "3. BİR NOT SEÇ", 30, "#111", True)),
             (0, _matris(340, 60, 600, 420, ["renk güzel", "yazı küçük", "neden bu boy?", "yana kulp"], 7, None, 34)),
             (2, _matris(340, 60, 600, 420, ["renk güzel", "yazı küçük", "neden bu boy?", "yana kulp"], 7, 3, 34))],
         "Kendi matrisini oku, dinle, teşekkür et.\nEn işe yarayan bir notu seç."),
        (S, [(0, tx(640, 30, "4. DEĞİŞİKLİĞİ YAP", 30, "#111", True)), (0, zem), (0, kal),
             (0.8, cubuk), (1.4, tx(900, 260, "çubuk 6 × 20 × 50", 28, "#16a34a", True)),
             (2.6, kol_a), (3.1, kol_u), (3.6, tx(900, 330, "iki kol 15 × 20 × 6", 28, "#16a34a", True))],
         "Örnek, yana kulp: dik çubuk 15 yukarıda,\niki kol 15 ve 59 yukarıda."),
        (S, [(0, tx(640, 30, "5. GROUP + YAZ", 30, "#111", True)), (0, zem), (0, kal), (0, cubuk), (0, kol_a), (0, kol_u),
             (0.8, kutu(450, 220, 270, 265, "#0e7490", 5, "none", "14 10")), (1.2, tx(585, 205, "Group", 32, "#0e7490", True)),
             (2.6, tx(950, 300, "Ne değiştirdim?", 30, "#111", True)), (3.2, tx(950, 350, "Neden?", 30, "#16a34a", True))],
         "Group'a bas, rengini seç.\nMatrisin altına ne değiştirdiğini ve nedenini yaz."),
    ]


def v18_hikaye():
    zemin = cizgi(150, 470, 1130, 470, "#111", 5)
    can = _insan(260, 470, 2.0, "#111", 7)
    sal = ('<path d="M 440 250 q -20 35 0 70 M 415 240 q -30 50 0 95" fill="none" stroke="#7d746a" stroke-width="6"/>'
           '<path d="M 840 250 q 20 35 0 70 M 865 240 q 30 50 0 95" fill="none" stroke="#7d746a" stroke-width="6"/>')
    return [
        (S, [(0, baslik("Can'ın", "Taburesi")), (1, _tabure(580, 420, 2, (), lw=5))],
         "Can bir tabure yaptı. Üstüne oturmak istiyor."),
        (S, [(0, zemin), (0, can), (0, _tabure(490, 470, 5, ("kisa",), lw=7)), (0.8, sal),
             (1.6, tx(640, 150, "sallanıyor!", 40, "#dc2626", True)),
             (3.5, _balon(90, 40, 300, 100, 240, 200, "#111", 5)), (3.8, tx(240, 105, "Yapamıyorum!", 34, "#111", True))],
         "Tabure sallandı. Can önce “Yapamıyorum!” dedi.\nSonra durdu ve düşündü."),
        (S, [(0, zemin), (0, can), (0, _tabure(490, 470, 5, ("kisa",), lw=7)),
             (0.8, _balon(90, 40, 360, 110, 240, 200, "#16a34a", 5)), (1.1, tx(270, 90, "Hata bana bir", 30, "#16a34a", True)),
             (1.1, tx(270, 128, "şey söylüyor.", 30, "#16a34a", True)),
             (2.6, daire(785, 390, 90, "#dc2626", 7)), (3.4, tx(1000, 300, "sağ bacak kısa", 32, "#dc2626", True))],
         "“Hata bana bir şey söylüyor.” dedi.\nBaktı: sağ bacak ötekilerden kısa."),
        (S, [(0, kutu(160, 150, 300, 200, "#111", 7)), (0.3, tx(310, 230, "NE?", 44, "#dc2626", True)),
             (0.6, tx(310, 290, "bacak kısa", 30, "#111")),
             (1.4, kutu(490, 150, 300, 200, "#111", 7)), (1.7, tx(640, 230, "NEREDE?", 44, "#dc2626", True)),
             (2.0, tx(640, 290, "sağ ön", 30, "#111")),
             (2.8, kutu(820, 150, 300, 200, "#111", 7)), (3.1, tx(970, 230, "NEDEN?", 44, "#dc2626", True)),
             (3.4, tx(970, 290, "tabure sallanır", 30, "#111"))],
         "Hatayı üç soruyla yazdı:\nNe? Nerede? Neden?"),
        (S, [(0, zemin), (0, can), (0, _tabure(490, 470, 5, ("kisa",), lw=7)),
             (1.2, _tabure(490, 470, 5, (), "#dcfce7", "#16a34a", 7)), (2.2, tx(1000, 300, "40 yaptı", 34, "#16a34a", True)),
             (3.4, tx(640, 150, "yeniden dene", 38, "#16a34a", True))],
         "Kısa bacağı ötekiler kadar uzattı.\nSonra yeniden denedi."),
        (S, [(0, zemin), (0, _tabure(490, 470, 5, (), "#dcfce7", "#16a34a", 7)), (0.4, _insan(640, 270, 1.4, "#111", 6)),
             (1.6, tx(1000, 330, "sallanmıyor", 32, "#16a34a", True)),
             (3.3, tx(640, 80, "Hata benim dostumdur.", 44, "#16a34a", True))],
         "Tabure artık sallanmıyor.\nCan'ın sözü: Hata benim dostumdur."),
    ]


def v18_tinkercad():
    zem = cizgi(260, 470, 1020, 470, "#8a8378", 4)
    hat = _tabure(490, 470, 5, ("kisa", "hava", "disari"), lw=7)
    sil = '<rect x="0" y="75" width="1280" height="420" fill="#fbfaf5"/>'

    def iz(x, ust, h):
        return kutu(x - 14, ust - 14, 58, h + 28, "#dc2626", 5, "none", "10 8", 12)
    return [
        (S, [(0, baslik("Tinkercad'de", "Hata Avı", "bul, yaz, düzelt, dene"))],
         "Hatalı bir tabure yapıp hatalarını bulacağız."),
        (S, [(0, tx(640, 50, "1. HATALI TARİF", 30, "#111", True)), (0, zem), (0.5, hat),
             (1.8, tx(1060, 180, "kısa bacak", 26, "#dc2626", True)), (2.4, tx(1060, 220, "havada bacak", 26, "#dc2626", True)),
             (3.0, tx(1060, 260, "dışarıda bacak", 26, "#dc2626", True))],
         "Tarifteki üç hatayı bilerek yap:\nkısa, havada ve dışarıda bir bacak."),
        (S, [(0, tx(640, 50, "2. HATA AVI", 30, "#111", True)), (0, zem), (0, hat),
             (0.6, tx(1080, 140, "FRONT", 36, "#111", True)), (1.6, iz(760, 320, 150)),
             (2.2, iz(560, 220, 200)), (2.8, iz(820, 270, 200)),
             (3.6, tx(1080, 300, "Ne? Nerede?", 30, "#111", True)), (3.6, tx(1080, 345, "Neden?", 30, "#dc2626", True))],
         "Önden bak (FRONT). Her hatayı bul\nve A4 tablosuna Ne? Nerede? Neden? diye yaz."),
        (S, [(0, tx(640, 50, "3. KISA BACAK", 30, "#111", True)), (0, zem), (0, hat),
             (1.0, sil), (1.0, zem), (1.0, _tabure(490, 470, 5, ("hava", "disari"), lw=7)),
             (1.0, kutu(760, 270, 30, 200, "#16a34a", 7, "#dcfce7")),
             (2.0, tx(1080, 330, "yükseklik → 40", 30, "#16a34a", True))],
         "Kısa bacağı seç.\nYüksekliğini 40 yap."),
        (S, [(0, tx(640, 50, "4. HAVADAKİ BACAK", 30, "#111", True)), (0, zem),
             (0, _tabure(490, 470, 5, ("hava", "disari"), lw=7)),
             (1.0, sil), (1.0, zem), (1.0, _tabure(490, 470, 5, ("disari",), lw=7)),
             (1.0, kutu(560, 270, 30, 200, "#16a34a", 7, "#dcfce7")),
             (2.0, tx(1080, 330, "D tuşu", 34, "#16a34a", True))],
         "Havada duran bacağı seç.\nD tuşuna bas; zemine iner."),
        (S, [(0, tx(640, 50, "5. DIŞARIDAKİ BACAK", 30, "#111", True)), (0, zem),
             (0, _tabure(490, 470, 5, ("disari",), lw=7)),
             (1.0, sil), (1.0, zem), (1.0, _tabure(490, 470, 5, (), "#dcfce7", "#16a34a", 7)),
             (1.6, tx(1080, 300, "Align", 34, "#16a34a", True)),
             (2.6, kutu(470, 210, 340, 280, "#0e7490", 5, "none", "14 10")), (3.0, tx(640, 195, "Group", 32, "#0e7490", True)),
             (3.8, tx(1080, 360, "yeniden dene", 30, "#16a34a", True))],
         "Dışarıdaki bacağı Align ile köşeye hizala.\nGroup'a bas ve yeniden dene."),
    ]


def v19_hikaye():
    zemin = cizgi(80, 470, 1200, 470, "#111", 5)
    kapi = kutu(850, 90, 240, 380, "#7c4a1e", 7, "#f5e6d3") + daire(1060, 290, 10, "#7c4a1e", 5, "#7c4a1e")
    kardes = _insan(220, 470, 1.8, "#111", 7)
    civi = daire(970, 150, 6, "#111", 4, "#111")
    return [
        (S, [(0, baslik("Deniz'in", "Kapı Tabelası")), (1, _tabela(560, 390, 2.0, 24))],
         "Deniz odasının kapısına bir tabela yapacak."),
        (S, [(0, zemin), (0, kapi), (0.6, _tabela(906, 180, 1.6, 24)), (0.4, kardes),
             (2.0, _balon(110, 60, 280, 100, 220, 210, "#111", 5)), (2.3, tx(250, 125, "Ne yazıyor?", 34, "#111", True)),
             (3.6, tx(970, 70, "v1", 34, "#b45309", True))],
         "Deniz ilk tabelasını yaptı: v1.\nKardeşi uzaktan yazıyı okuyamadı."),
        (S, [(0, _tabela(150, 170, 4.0, 24, False)), (0, tx(310, 380, "v1", 38, "#b45309", True)),
             (1.2, ok(500, 250, 640, 250, "#16a34a", 7)), (1.6, _tabela(680, 170, 4.0, 64, False)),
             (2.0, tx(840, 380, "v2", 38, "#b45309", True)),
             (3.2, tx(640, 110, "yalnız yazı büyüdü", 34, "#16a34a", True))],
         "Deniz v1'i silmedi. Kopyaladı ve\nyalnız yazıyı büyüttü: v2."),
        (S, [(0, zemin), (0, kapi), (0, kardes), (0, _tabela(906, 180, 1.6, 64)),
             (0.8, _balon(110, 60, 280, 100, 220, 210, "#16a34a", 5)), (1.1, tx(250, 125, "ODAM!", 38, "#16a34a", True)),
             (2.6, tx(640, 300, "Nasıl asacağım?", 34, "#dc2626", True))],
         "Kardeşi bu kez yazıyı okudu.\nAma tabelayı kapıya asmanın bir yolu yoktu."),
        (S, [(0, zemin), (0, kapi), (0, civi), (0.8, _tabela(906, 140, 1.6, 64, True)),
             (1.6, tx(640, 200, "v3: asma deliği", 34, "#16a34a", True))],
         "v3'te tek bir şey ekledi: asma deliği.\nTabela kapıya asıldı."),
        (S, [(0, _tabela(140, 150, 3.0, 24, False, None)), (0, _tabela(500, 150, 3.0, 64)),
             (0, _tabela(860, 150, 3.0, 64, True)),
             (0.3, tx(260, 320, "v1", 34, "#b45309", True)), (0.3, tx(620, 320, "v2", 34, "#b45309", True)),
             (0.3, tx(980, 320, "v3", 34, "#b45309", True)),
             (2.8, tx(640, 420, "Her sürüm bir adımdır.", 44, "#16a34a", True))],
         "Üç sürümü yan yana koyup notunu yazdı.\nDeniz'in sözü: Her sürüm bir adımdır."),
    ]


def v19_tinkercad():
    sil = '<rect x="0" y="75" width="1280" height="420" fill="#fbfaf5"/>'
    return [
        (S, [(0, baslik("Tinkercad'de", "Kapı Tabelası", "v1 → v2 → v3"))],
         "Bir tabelayı üç sürümde geliştireceğiz."),
        (S, [(0, tx(640, 50, "1. v1", 30, "#111", True)), (0.4, _tabela(160, 140, 4.0, 0)),
             (0.9, tx(320, 345, "Box 80 × 40 × 4", 28, "#111", True)), (1.6, _tabela(160, 140, 4.0, 24)),
             (2.2, tx(860, 200, "Text: ODAM", 30, "#0e7490", True)), (2.6, tx(860, 245, "24 × 6, 4 yukarı", 28, "#7d746a", True)),
             (3.6, tx(860, 340, "TOP + uzaklaş", 30, "#111", True)), (4.2, tx(860, 385, "okunuyor mu?", 30, "#dc2626", True))],
         "Plaka ve küçük bir ODAM yazısı yap.\nÜstten bak, uzaklaş: okunuyor mu?"),
        (S, [(0, tx(640, 50, "2. KOPYALA", 30, "#111", True)), (0, _tabela(160, 170, 3.0, 24)),
             (1.0, _tabela(560, 170, 3.0, 24, False, None, "#fff")),
             (1.0, kutu(545, 155, 270, 150, "#0e7490", 4, "none", "12 9")),
             (1.6, tx(640, 120, "Ctrl + A, Ctrl + D", 32, "#16a34a", True)),
             (2.6, ok(560, 380, 800, 380, "#16a34a", 6)), (2.6, tx(680, 440, "Shift + → (10 kez)", 30, "#111", True))],
         "Hepsini seç, Ctrl + D ile kopyala,\nShift + sağ ok ile 100 sağa taşı."),
        (S, [(0, tx(640, 50, "3. v2: YALNIZ YAZI", 30, "#111", True)), (0, _tabela(160, 170, 3.0, 24)),
             (0, _tabela(560, 170, 3.0, 24)), (1.2, sil), (1.2, tx(640, 50, "3. v2: YALNIZ YAZI", 30, "#111", True)),
             (1.2, _tabela(160, 170, 3.0, 24)), (1.2, _tabela(560, 170, 3.0, 64)),
             (2.0, tx(1030, 230, "64 × 16", 32, "#16a34a", True)), (2.6, tx(1030, 275, "Align: ortala", 26, "#7d746a", True)),
             (3.4, tx(640, 420, "başka hiçbir şeye dokunma", 30, "#dc2626", True))],
         "v2'de yalnız yazıyı 64 × 16 yap\nve Align ile ortala."),
        (S, [(0, tx(640, 50, "4. v3: DELİK", 30, "#111", True)), (0, _tabela(340, 130, 7.0, 64)),
             (1.0, daire(620, 172, 21, "#7d746a", 5, "#e5e7eb")), (1.6, tx(1030, 170, "Hole", 32, "#7d746a", True)),
             (1.6, tx(1030, 210, "6 × 6 × 10", 28, "#7d746a", True)),
             (2.8, _tabela(340, 130, 7.0, 64, True)), (2.8, tx(1030, 330, "Group", 32, "#0e7490", True))],
         "v2'yi kopyala. v3'te üst ortaya bir delik koy,\nplakayla birlikte Group yap."),
        (S, [(0, tx(640, 50, "5. ETİKET + NOT", 30, "#111", True)),
             (0, _tabela(140, 110, 3.0, 24)), (0, _tabela(500, 110, 3.0, 64)), (0, _tabela(860, 110, 3.0, 64, True)),
             (0.8, tx(260, 270, "v1", 32, "#b45309", True)), (1.1, tx(620, 270, "v2", 32, "#b45309", True)),
             (1.4, tx(980, 270, "v3", 32, "#b45309", True)),
             (2.4, kutu(240, 320, 800, 140, "#111", 5, "#fff")), (2.4, cizgi(240, 365, 1040, 365, "#111", 4)),
             (2.6, tx(340, 352, "Sürüm", 26, "#111", True)), (2.6, tx(540, 352, "Ne değişti?", 26, "#111", True)),
             (2.6, tx(760, 352, "Neden?", 26, "#dc2626", True)), (2.6, tx(940, 352, "Sonuç", 26, "#16a34a", True)),
             (3.4, tx(340, 420, "v2", 26, "#111", True)), (3.4, tx(540, 420, "yazı büyüdü", 24, "#111")),
             (3.4, tx(760, 420, "okunmuyordu", 24, "#111")), (3.4, tx(940, 420, "okunuyor", 24, "#111"))],
         "Altlarına Text ile v1, v2, v3 yaz.\nSürüm tablosuna her değişikliği ve nedenini yaz."),
    ]


def _liste(x, y, maddeler, isaret, boy=30):
    """Kontrol listesi: isaret[i] = 'v' (tik), 'x' (çarpı) ya da '' (boş)."""
    s = kutu(x, y, 520, 60 + len(maddeler) * 56, "#111", 6, "#fff", None, 14)
    for i, m in enumerate(maddeler):
        yy = y + 30 + i * 56
        s += kutu(x + 30, yy, 34, 34, "#111", 4, "#fff")
        if isaret[i] == "v":
            s += f'<path d="M {x + 35} {yy + 17} l 10 10 l 18 -22" fill="none" stroke="#16a34a" stroke-width="6"/>'
        elif isaret[i] == "x":
            s += cizgi(x + 36, yy + 6, x + 58, yy + 28, "#dc2626", 6) + cizgi(x + 58, yy + 6, x + 36, yy + 28, "#dc2626", 6)
        s += tx(x + 85, yy + 27, m, boy, "#111", False, "start")
    return s


_MADDE = ["sorunu çözüyor", "havada parça yok", "parçalar değiyor", "sağlam ve güvenli", "Group yapıldı"]


def v20_hikaye():
    return [
        (S, [(0, baslik("Ece'nin", "Anahtarlığı")), (1, _askilik_on(560, 450, 1.6))],
         "Ece ailesi için bir anahtarlık yapacak."),
        (S, [(0, _askilik_on(470, 440, 3.4)), (0.3, tx(640, 470, "v1", 30, "#b45309", True)),
             (1.0, _balon(40, 40, 360, 90, 200, 180, "#111", 5)), (1.2, tx(220, 98, "Anahtarım düştü!", 30, "#111", True)),
             (2.0, _balon(460, 30, 360, 90, 640, 150, "#111", 5)), (2.2, tx(640, 88, "Nasıl asacağım?", 30, "#111", True)),
             (3.0, _balon(880, 40, 360, 90, 1040, 180, "#111", 5)), (3.2, tx(1060, 98, "Hangisi kimin?", 30, "#111", True))],
         "Ece anahtarlığının v1'ini yaptı.\nAilesi denedi ve üç not verdi."),
        (S, [(0, tx(380, 90, "SORUN", 36, "#dc2626", True)), (0, tx(900, 90, "ÇÖZÜM", 36, "#16a34a", True))] +
            [(0.5 + i * 1.1, kutu(150, 130 + i * 110, 460, 80, "#dc2626", 5, "#fee2e2", None, 14)) for i in range(3)] +
            [(0.5 + i * 1.1, tx(380, 182 + i * 110, a, 32, "#111", True)) for i, a in enumerate(("anahtar kayıyor", "asılamıyor", "karışıyor"))] +
            [(0.9 + i * 1.1, ok(625, 170 + i * 110, 665, 170 + i * 110, "#7d746a", 6)) for i in range(3)] +
            [(0.9 + i * 1.1, kutu(680, 130 + i * 110, 460, 80, "#16a34a", 5, "#dcfce7", None, 14)) for i in range(3)] +
            [(0.9 + i * 1.1, tx(910, 182 + i * 110, b, 32, "#111", True)) for i, b in enumerate(("uca tırnak", "askı yuvası", "renkli kancalar"))],
         "Ece her not için bir çözüm yazdı:\ntırnak, askı yuvası, renkli kancalar."),
        (S, [(0, _askilik_on(470, 440, 3.4)), (1.0, _askilik_on(470, 440, 3.4, True)),
             (2.0, _askilik_on(470, 440, 3.4, True, True)), (3.0, _askilik_on(470, 440, 3.4, True, True, True)),
             (3.6, tx(640, 120, "v2.0", 44, "#16a34a", True))],
         "Değişiklikleri tek tek yapıp\nher birini denedi: v2.0 hazır."),
        (S, [(0, _liste(380, 70, _MADDE, ["v", "x", "v", "v", "v"])),
             (1.6, tx(1050, 210, "bir tırnak", 30, "#dc2626", True)), (1.6, tx(1050, 250, "havada!", 30, "#dc2626", True)),
             (3.2, _liste(380, 70, _MADDE, ["v", "v", "v", "v", "v"])), (3.4, tx(1050, 330, "düzeldi", 30, "#16a34a", True))],
         "Bitirmeden önce kontrol listesine baktı.\nBir tırnak havada kalmıştı; düzeltti."),
        (S, [(0, kutu(240, 60, 800, 300, "#111", 6, "#fff", None, 14)), (0, cizgi(640, 60, 640, 360, "#111", 4)),
             (0, tx(440, 110, "ÖNCE (v1)", 32, "#dc2626", True)), (0, tx(840, 110, "SONRA (v2.0)", 32, "#16a34a", True)),
             (0, _askilik_on(340, 330, 2.0)), (0, _askilik_on(740, 330, 2.0, True, True, True)),
             (2.6, tx(640, 440, "Bitirmeden önce bir kez daha bak.", 40, "#16a34a", True))],
         "Önce-sonra kartını hazırladı. Ece'nin sözü:\nBitirmeden önce bir kez daha bak."),
    ]


def v20_tinkercad():
    zem = cizgi(120, 470, 1160, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Anahtarlık", "v1 → v2.0"))],
         "Bir anahtarlığı kullanıcı notlarıyla geliştireceğiz."),
        (S, [(0, tx(640, 50, "1. v1", 30, "#111", True)), (0, zem),
             (0.4, kutu(160, 254, 360, 216, "#111", 4, "#fef3c7")), (0.8, tx(340, 230, "Box 100 × 6 × 60", 28, "#111", True)),
             (1.6, _askilik_on(160, 470, 3.6)),
             (2.6, _askilik_yan(820, 470, 3.6)), (3.0, tx(900, 210, "RIGHT", 30, "#111", True)),
             (3.4, tx(960, 440, "kanca 6 × 20 × 6", 26, "#7d746a", True))],
         "Dik bir duvar ve üç kanca yap.\nYandan bakınca kancalar öne çıkar."),
        (S, [(0, tx(640, 50, "2. KOPYALA + TIRNAK", 30, "#111", True)), (0, zem), (0, _askilik_yan(500, 470, 5.0)),
             (0.4, tx(420, 140, "Shift + → (15 kez)", 28, "#16a34a", True)),
             (1.4, _askilik_yan(500, 470, 5.0, True)), (2.0, tx(900, 260, "tırnak 6 × 6 × 10", 30, "#16a34a", True)),
             (3.0, _anahtar(570, 300, 1.4, "#16a34a")), (3.4, tx(900, 330, "anahtar kaymaz", 28, "#16a34a", True))],
         "v1'i kopyala, 150 sağa taşı.\nKanca uçlarına 6 × 6 × 10 tırnak koy."),
        (S, [(0, tx(640, 50, "3. ASKI YUVASI", 30, "#111", True)), (0, zem), (0, _askilik_on(380, 470, 4.0, True)),
             (1.0, _askilik_on(380, 470, 4.0, True, True)), (1.6, tx(1000, 200, "Box → Hole", 30, "#111", True)),
             (2.2, tx(1000, 245, "10 × 10 × 6", 28, "#7d746a", True)), (2.6, tx(1000, 290, "46 yukarı", 28, "#7d746a", True))],
         "Askı yuvası: Box Hole 10 × 10 × 6,\n46 yukarı, plakanın üst ortası."),
        (S, [(0, tx(640, 50, "4. RENK + GROUP", 30, "#111", True)), (0, zem), (0, _askilik_on(380, 470, 4.0, True, True)),
             (1.0, _askilik_on(380, 470, 4.0, True, True, True)),
             (2.4, kutu(365, 215, 430, 270, "#0e7490", 5, "none", "14 10")), (2.8, tx(580, 200, "Group", 32, "#0e7490", True)),
             (3.4, tx(1000, 300, "Multicolor", 28, "#7d746a", True))],
         "Kancalara renk ver, hepsini seçip Group yap.\nRenkler gitmesin diye Multicolor'u seç."),
        (S, [(0, tx(640, 50, "5. NİHAİ İNCELEME", 30, "#111", True)),
             (0.4, _liste(120, 90, _MADDE, ["v", "v", "v", "v", "v"], 26)),
             (2.4, kutu(700, 120, 480, 300, "#111", 5, "#fff", None, 12)), (2.4, cizgi(940, 120, 940, 420, "#111", 3)),
             (2.6, tx(820, 160, "ÖNCE", 26, "#dc2626", True)), (2.6, tx(1060, 160, "SONRA", 26, "#16a34a", True)),
             (2.8, _askilik_on(730, 360, 1.8)), (2.8, _askilik_on(970, 360, 1.8, True, True, True))],
         "Kontrol listesiyle incele.\nA4'e önce-sonra kartını hazırla."),
    ]


def _kullanici_tablo(x, y, sutun):
    """sutun: [(v1, v2)] dört kullanıcı için."""
    s = kutu(x, y, 760, 330, "#111", 6, "#fff", None, 12) + cizgi(x, y + 60, x + 760, y + 60, "#111", 4)
    s += cizgi(x + 420, y, x + 420, y + 330, "#111", 3) + cizgi(x + 590, y, x + 590, y + 330, "#111", 3)
    s += tx(x + 210, y + 42, "Kullanıcı", 28, "#111", True) + tx(x + 505, y + 42, "v1", 28, "#111", True)
    s += tx(x + 675, y + 42, "v2", 28, "#111", True)
    renk = {"✗": "#dc2626", "?": "#b45309", "✓": "#16a34a"}
    for i, n in enumerate(("tekerlekli sandalye", "görme engelli", "bebek arabası", "ayağı alçıda")):
        yy = y + 112 + i * 62
        s += tx(x + 30, yy, n, 28, "#111", False, "start")
        for j, xx in enumerate((505, 675)):
            if sutun[i][j]:
                s += tx(x + xx, yy + 4, sutun[i][j], 38, renk[sutun[i][j]], True)
    return s


def v21_hikaye():
    zem = cizgi(60, 470, 1220, 470, "#111", 5)
    return [
        (S, [(0, baslik("Okulun", "Kapısı")), (1, _giris_yan(560, 450, 2.0))],
         "Bu bir okulun giriş kapısı."),
        (S, [(0, zem), (0, _giris_yan(560, 470, 6.0)), (0.6, _sandalye(330, 470, 1.6)),
             (1.8, tx(330, 230, "Ali", 34, "#2563eb", True)),
             (3.0, '<path d="M 540 360 l 70 70 M 610 360 l -70 70" stroke="#dc2626" stroke-width="8"/>')],
         "Ali tekerlekli sandalye kullanıyor. Okulun\ngirişinde iki basamak var; Ali giremiyor."),
        (S, [(0, zem), (0, _giris_yan(560, 470, 6.0)), (0, _sandalye(330, 470, 1.6)),
             (0.8, daire(650, 425, 80, "#dc2626", 6)),
             (2.0, tx(640, 120, "Engel Ali'de değil,", 40, "#111", True)),
             (2.6, tx(640, 175, "basamakta.", 40, "#dc2626", True))],
         "Sınıf düşündü: engel Ali'de değil,\nbasamaktaydı."),
        (S, [(0, zem), (0, _giris_yan(560, 470, 6.0)), (0.8, _giris_yan(560, 470, 6.0, True)),
             (2.0, _sandalye(420, 446, 1.4)), (3.2, tx(400, 160, "rampa", 40, "#16a34a", True))],
         "Basamakların yanına bir rampa tasarladılar.\nAli artık okula girebiliyor."),
        (S, [(0, zem), (0, _giris_yan(560, 470, 6.0, True)),
             (0.6, _bebek_arabasi(330, 462, 1.4)), (1.8, _bavul(470, 428, 1.4)),
             (3.0, tx(400, 160, "herkes kullanıyor", 40, "#16a34a", True))],
         "Rampayı bebek arabalı bir anne\nve bavullu bir öğretmen de kullandı."),
        (S, [(0, _sandalye(400, 330, 1.4)), (0.4, _bebek_arabasi(580, 330, 1.4)), (0.8, _bavul(780, 330, 1.4)),
             (2.4, tx(640, 430, "Herkes için tasarla.", 48, "#16a34a", True))],
         "Bir kişi için yapılan iyi tasarım herkese yaradı.\nSınıfın sözü: Herkes için tasarla."),
    ]


def v21_tinkercad():
    zem = cizgi(120, 470, 1160, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Herkes İçin Giriş", "rampa, şerit, geniş kapı"))],
         "Basamaklı bir girişi herkes için tasarlayacağız."),
        (S, [(0, tx(640, 50, "1. v1: BASAMAKLI GİRİŞ", 30, "#111", True)), (0, zem),
             (0.4, kutu(620, 350, 320, 120, "#111", 5, "#e7e5e4")),
             (1.8, _giris_yan(460, 470, 8.0)), (0.8, tx(780, 422, "sahanlık 40 × 60 × 15", 22, "#111", True)),
             (2.4, tx(375, 458, "basamaklar", 26, "#7d746a", True)),
             (3.2, tx(1090, 200, "kapı 6 × 20 × 25", 26, "#7c4a1e", True))],
         "Sahanlık, iki basamak ve kapı:\nilk sürüm basamaklı bir giriş."),
        (S, [(0, tx(640, 50, "2. KİM GİREMEZ?", 30, "#111", True)),
             (0.4, _kullanici_tablo(260, 100, [("", "")] * 4)),
             (1.2, _kullanici_tablo(260, 100, [("✗", ""), ("", ""), ("", ""), ("", "")])),
             (2.0, _kullanici_tablo(260, 100, [("✗", ""), ("?", ""), ("", ""), ("", "")])),
             (2.8, _kullanici_tablo(260, 100, [("✗", ""), ("?", ""), ("✗", ""), ("", "")])),
             (3.6, _kullanici_tablo(260, 100, [("✗", ""), ("?", ""), ("✗", ""), ("✗", "")]))],
         "Dört kullanıcıyı düşün: bu girişten kim giremez?\nA4 tablosuna yaz."),
        (S, [(0, tx(640, 50, "3. RAMPA", 30, "#111", True)), (0, _giris_ust(560, 100, 5.0)),
             (1.0, _giris_ust(560, 100, 5.0, True)), (1.8, tx(400, 440, "Wedge 60 × 20 × 15", 30, "#16a34a", True)),
             (3.0, tx(1000, 440, "ters ise: M (Mirror)", 26, "#7d746a", True))],
         "Wedge şekliyle rampa yap: 60 × 20 × 15.\nYüksek ucu sahanlığa baksın."),
        (S, [(0, tx(640, 50, "4. ŞERİT + KAPI", 30, "#111", True)), (0, _giris_ust(560, 100, 5.0, True)),
             (1.0, _giris_ust(560, 100, 5.0, True, True)), (1.6, tx(250, 330, "sarı şerit", 28, "#a16207", True)),
             (2.6, _giris_ust(560, 100, 5.0, True, True, True, "#1d4ed8")),
             (3.2, tx(1040, 240, "kapı 30 geniş", 28, "#1d4ed8", True)), (3.6, tx(1040, 280, "zıt renk", 28, "#1d4ed8", True))],
         "Kapıya giden sarı yön şeridi ekle.\nKapıyı 30 genişlet, zıt bir renk ver."),
        (S, [(0, tx(640, 50, "5. TABLOYU TAMAMLA", 30, "#111", True)),
             (0, _kullanici_tablo(260, 100, [("✗", ""), ("?", ""), ("✗", ""), ("✗", "")])),
             (1.0, _kullanici_tablo(260, 100, [("✗", "✓"), ("?", "✓"), ("✗", "✓"), ("✗", "✓")])),
             (2.6, tx(640, 470, "herkes girebiliyor", 32, "#16a34a", True))],
         "Group yap ve tabloya v2'yi işaretle:\nherkes girebiliyor mu?"),
    ]


def _kitaplar(x, yb, k=1.0):
    renk = ("#dc2626", "#2563eb", "#16a34a", "#b45309")
    s = ""
    for i, c in enumerate(renk):
        s += kutu(x + i * 34 * k, yb - (150 - i * 8) * k, 30 * k, (150 - i * 8) * k, "#111", 4, c)
    return s


def _cop(x, yb):
    return ('<polygon points="{0},{1} {2},{1} {3},{4} {5},{4}" fill="#e5e7eb" stroke="#111" stroke-width="6"/>'
            .format(x, yb - 200, x + 180, x + 160, yb, x + 20) + cizgi(x - 15, yb - 200, x + 195, yb - 200, "#111", 8)
            + cizgi(x + 60, yb - 170, x + 65, yb - 30, "#7d746a", 4) + cizgi(x + 120, yb - 170, x + 115, yb - 30, "#7d746a", 4))


def v22_hikaye():
    zem = cizgi(80, 470, 1200, 470, "#111", 5)
    catlak = '<path d="M 640 150 l 25 40 l -30 40 l 30 45 l -25 40" fill="none" stroke="#dc2626" stroke-width="8"/>'
    return [
        (S, [(0, baslik("Defne'nin", "Kitap Desteği")), (1, _destek_on(580, 450, 1.4))],
         "Defne kitapları için bir destek yapacak."),
        (S, [(0, zem), (0.4, _destek_on(514, 470, 4.2)), (1.6, _kitaplar(370, 470, 1.0)),
             (2.6, tx(950, 200, "v1", 40, "#b45309", True)), (3.2, tx(950, 250, "dolu, tek parça", 30, "#111", True))],
         "Defne dolu ve tek parça\nbir kitap desteği yaptı: v1."),
        (S, [(0, zem), (0, _destek_on(514, 470, 4.2)), (0.8, catlak), (1.4, tx(640, 110, "çatladı!", 38, "#dc2626", True)),
             (2.8, _cop(900, 470)), (3.4, ok(820, 300, 890, 330, "#dc2626", 6))],
         "Duvar çatladı. Parçalar yapıştırılmış\nolduğu için hepsi çöpe gitti."),
        (S, [(0, tx(640, 90, "Defne yeniden düşündü", 38, "#111", True))] +
            [(0.8 + i * 1.0, kutu(330, 140 + i * 105, 620, 80, "#16a34a", 5, "#dcfce7", None, 14)) for i in range(3)] +
            [(0.8 + i * 1.0, tx(640, 192 + i * 105, t, 34, "#111", True)) for i, t in
             enumerate(("daha az malzeme", "sökülüp takılan parçalar", "bir iş daha: kalem oluğu"))],
         "Daha az malzeme, sökülebilir parçalar\nve bir iş daha gören bir taban."),
        (S, [(0, zem), (0, _destek_on(514, 470, 4.2, True, True, 20, True, fill="#dcfce7", col="#16a34a")),
             (2.4, '<rect x="0" y="75" width="1280" height="420" fill="#fbfaf5"/>'), (2.4, zem),
             (2.4, _destek_on(514, 470, 4.2, True, True, 0, True, fill="#dcfce7", col="#16a34a")),
             (2.4, ok(420, 120, 420, 240, "#16a34a", 7)), (3.0, tx(1000, 300, "tak", 36, "#16a34a", True))],
         "Duvara pencereler açtı, pimlerle taktı,\ntabana kalem oluğu ekledi."),
        (S, [(0, zem), (0, _destek_on(514, 470, 4.2, True, True, 0, True, fill="#dcfce7", col="#16a34a")),
             (0.6, _kitaplar(370, 470, 1.0)),
             (2.4, tx(640, 110, "Az kullan, tamir et, uzun kullan.", 42, "#16a34a", True))],
         "Defne'nin sözü:\nAz kullan, tamir et, uzun kullan."),
    ]


def v22_tinkercad():
    zem = cizgi(160, 470, 1120, 470, "#8a8378", 4)
    D = lambda *a, **kw: _destek_on(514, 470, 4.2, *a, **kw)
    return [
        (S, [(0, baslik("Tinkercad'de", "Çevre Dostu Kitap Desteği", "az malzeme, sökülebilir, uzun ömürlü"))],
         "Dolu bir kitap desteğini çevre dostu yapacağız."),
        (S, [(0, tx(640, 50, "1. v1: TEK PARÇA", 30, "#111", True)), (0, zem), (0.4, D()),
             (1.4, tx(1000, 300, "taban 60 × 40 × 6", 26, "#111", True)), (1.8, tx(1000, 200, "duvar 60 × 6 × 60", 26, "#111", True)),
             (2.8, kutu(500, 160, 280, 325, "#0e7490", 5, "none", "14 10")),
             (3.2, tx(320, 300, "Group", 32, "#0e7490", True))],
         "Taban ve duvarı yap, Group ile tek parça yap.\nSonra kopyala, sağa taşı, Ungroup yap."),
        (S, [(0, tx(640, 50, "2. PENCERELER", 30, "#111", True)), (0, zem), (0, D()), (1.0, D(True)),
             (1.8, tx(1010, 250, "3 × Box Hole", 30, "#16a34a", True)), (2.4, tx(1010, 295, "12 × 10 × 30", 28, "#7d746a", True))],
         "Duvara üç pencere aç: Box Hole 12 × 10 × 30.\nAynı iş, daha az malzeme."),
        (S, [(0, tx(640, 50, "3. DELİK VE PİM", 30, "#111", True)), (0, zem), (0, D(True, "delik")),
             (1.0, tx(1010, 440, "delik 6 × 6 × 6", 26, "#7d746a", True)),
             (2.0, '<rect x="0" y="75" width="1280" height="420" fill="#fbfaf5"/>'), (2.0, zem), (2.0, D(True, True, 20)), (2.0, tx(1010, 440, "delik 6 × 6 × 6", 26, "#7d746a", True)),
             (2.8, tx(1010, 330, "pim 5 × 5 × 6", 26, "#16a34a", True))],
         "Tabana iki delik, duvarın altına iki pim yap.\nDuvar ile pimleri, taban ile delikleri grupla."),
        (S, [(0, tx(640, 50, "4. KALEM OLUĞU", 30, "#111", True)), (0, zem), (0, D(True, True, 20)),
             (1.0, D(True, True, 20, True)), (1.8, tx(1010, 440, "Box Hole 40 × 8 × 4", 26, "#7d746a", True))],
         "Tabanın önüne kalem oluğu aç.\nTaban bir iş daha görür."),
        (S, [(0, tx(640, 50, "5. TAK VE DENE", 30, "#111", True)), (0, zem), (0, D(True, True, 20, True)),
             (1.0, '<rect x="0" y="75" width="1280" height="420" fill="#fbfaf5"/>'), (1.0, zem), (1.0, D(True, True, 0, True)),
             (1.0, ok(400, 140, 400, 260, "#16a34a", 7)), (1.4, tx(1010, 260, "D tuşu", 34, "#16a34a", True)),
             (2.6, tx(1010, 320, "kırılırsa: yalnız", 26, "#111", True)), (2.6, tx(1010, 356, "o parça değişir", 26, "#111", True))],
         "Duvarı D tuşuyla indir: pimler deliğe girer.\nKırılan parça tek başına değiştirilir."),
    ]


def v23_hikaye():
    U = lambda **kw: _sokak_ust(336, 80, 3.8, **kw)
    sil = '<rect x="0" y="60" width="1280" height="440" fill="#fbfaf5"/>'
    return [
        (S, [(0, baslik("Mahallemizin", "Sokağı")), (1, _sokak_ust(570, 370, 0.85))],
         "Efe'nin mahallesinde bir sokak var."),
        (S, [(0, U()), (0.8, '<path d="M 300 300 l -60 0 M 300 330 l -80 0 M 300 360 l -60 0" stroke="#dc2626" stroke-width="6"/>'),
             (1.2, tx(200, 260, "hızlı!", 34, "#dc2626", True)),
             (2.4, daire(336 + 68 * 3.8, 80 + 27.5 * 3.8, 50, "#dc2626", 6)), (3.2, daire(336 + 118 * 3.8, 80 + 82.5 * 3.8, 50, "#dc2626", 6))],
         "Efe'nin sokağında arabalar hızlı gidiyor,\nkaldırımlar park etmiş arabalarla dolu."),
        (S, [(0, _ins(330, 460, 1.6, "#111", 7)), (0.4, _ins(640, 460, 1.6, "#2563eb", 7)), (0.8, _ins(950, 460, 1.6, "#16a34a", 7)),
             (1.4, _balon(160, 40, 340, 100, 320, 180, "#111", 5)), (1.6, tx(330, 105, "geçit olsun", 34, "#111", True)),
             (2.4, _balon(470, 40, 340, 100, 630, 180, "#2563eb", 5)), (2.6, tx(640, 105, "ağaç olsun", 34, "#2563eb", True)),
             (3.4, _balon(780, 40, 340, 100, 940, 180, "#16a34a", 5)), (3.6, tx(950, 105, "park olsun", 34, "#16a34a", True))],
         "Efe ve arkadaşları sokağı çocuk gözüyle\ninceleyip fikirlerini yazdı."),
        (S, [(0, U()), (1.0, sil), (1.0, U(araba=False)), (2.0, U(araba=False, gecit=True)),
             (3.0, U(araba=False, gecit=True, kasis=True))],
         "Çizimlerini belediyeye götürdüler:\nboş kaldırım, yaya geçidi ve kasis."),
        (S, [(0, U(araba=False, gecit=True, kasis=True)), (1.2, U(araba=False, gecit=True, kasis=True, agac=True)),
             (2.6, U(araba=False, gecit=True, kasis=True, agac=True, park=True))],
         "Sokak ağaçlarla yeşillendi,\notopark küçük bir parka dönüştü."),
        (S, [(0, _sokak_ust(424, 60, 2.7, False, True, True, True, True)),
             (1.8, tx(640, 420, "Çocuklar için güvenli sokak,", 40, "#16a34a", True)),
             (1.8, tx(640, 470, "herkes için güvenlidir.", 40, "#16a34a", True))],
         "Efe'nin sözü: Çocuklar için güvenli sokak,\nherkes için güvenlidir."),
    ]


def v23_tinkercad():
    U = lambda **kw: _sokak_ust(336, 80, 3.8, **kw)
    sil = '<rect x="0" y="60" width="1280" height="440" fill="#fbfaf5"/>'
    k, x0, y0 = 3.8, 336, 80
    bar = lambda yy: kutu(x0 + 120 * k, y0 + yy * k, 16 * k, 4 * k, "#d1d5db", 3, "#fff")
    return [
        (S, [(0, baslik("Tinkercad'de", "Çocuk Dostu Sokak", "geçit, kasis, ağaç, park"))],
         "Bugünkü bir sokağı çocuk dostu yapacağız."),
        (S, [(0, tx(640, 45, "1. v1: BUGÜNKÜ SOKAK", 30, "#111", True)),
             (0.3, kutu(x0, y0 + 35 * k, 160 * k, 40 * k, "#111", 3, "#6b7280")), (0.6, tx(200, 300, "yol", 28, "#7d746a", True)),
             (1.2, U(araba=False)), (2.4, U()), (3.0, tx(200, 200, "kaldırımda", 26, "#dc2626", True)),
             (3.0, tx(200, 235, "araba!", 26, "#dc2626", True))],
         "Yol, kaldırımlar, evler ve otopark.\nArabalar kaldırıma park etmiş."),
        (S, [(0, tx(640, 45, "2. SİL + YAYA GEÇİDİ", 30, "#111", True)), (0, U()),
             (0.6, sil), (0.6, tx(640, 45, "2. SİL + YAYA GEÇİDİ", 30, "#111", True)), (0.6, U(araba=False)),
             (1.4, bar(37)), (2.0, bar(45)), (2.4, bar(53)), (2.8, bar(61)), (3.2, bar(69)),
             (2.0, tx(1130, 280, "Ctrl + D", 30, "#16a34a", True)), (2.4, tx(1130, 320, "tekrar", 28, "#16a34a", True))],
         "Arabaları sil. Beyaz çizgiyi Ctrl + D ile kopyala,\n8 kaydır, sonra Ctrl + D ile tekrarla."),
        (S, [(0, tx(640, 45, "3. KASİS", 30, "#111", True)), (0, U(araba=False, gecit=True)),
             (1.0, U(araba=False, gecit=True, kasis=True)), (1.8, tx(1130, 300, "4 × 40 × 2", 28, "#a16207", True))],
         "Geçidin iki yanına sarı kasis koy:\nBox 4 × 40 × 2. Arabalar yavaşlar."),
        (S, [(0, tx(640, 45, "4. AĞAÇ", 30, "#111", True)),
             (0.3, kutu(165, 330, 24, 120, "#111", 4, "#7c4a1e")), (0.6, cizgi(80, 450, 280, 450, "#8a8378", 4)),
             (1.0, daire(177, 290, 58, "#15803d", 5, "#86efac")), (1.4, tx(177, 510, "Cylinder + Sphere", 24, "#111", True)),
             (2.2, _sokak_ust(420, 90, 3.2, False, True, True, True))],
         "Ağaç: Cylinder gövde, Sphere tepe, Group.\nKaldırıma koy, Ctrl + D ile çoğalt."),
        (S, [(0, tx(640, 45, "5. PARK", 30, "#111", True)), (0, U(araba=False, gecit=True, kasis=True, agac=True)),
             (1.0, U(araba=False, gecit=True, kasis=True, agac=True, park=True)),
             (1.8, tx(1130, 420, "bank", 26, "#a16207", True)), (2.2, tx(1130, 455, "kum havuzu", 26, "#a16207", True))],
         "Otoparkı yeşil yap; bank, kum havuzu\nve bir ağaç ekle. Sokak hazır."),
    ]


def _tablo4(x, y, satirlar, sutun, baslik_="", gen=800):
    s = kutu(x, y, gen, 330, "#111", 6, "#fff", None, 12) + cizgi(x, y + 60, x + gen, y + 60, "#111", 4)
    s += cizgi(x + gen - 340, y, x + gen - 340, y + 330, "#111", 3) + cizgi(x + gen - 170, y, x + gen - 170, y + 330, "#111", 3)
    s += tx(x + (gen - 340) / 2, y + 42, baslik_, 28, "#111", True)
    s += tx(x + gen - 255, y + 42, "v1", 28, "#111", True) + tx(x + gen - 85, y + 42, "v2", 28, "#111", True)
    renk = {"✗": "#dc2626", "?": "#b45309", "✓": "#16a34a"}
    for i, n in enumerate(satirlar):
        yy = y + 112 + i * 62
        s += tx(x + 24, yy, n, 26, "#111", False, "start")
        for j, xx in enumerate((gen - 255, gen - 85)):
            if sutun[i][j]:
                s += tx(x + xx, yy + 4, sutun[i][j], 38, renk[sutun[i][j]], True)
    return s


_IHTIYAC = ("grupla çalışabilir miyim?", "rahatça okuyabilir miyim?", "proje yapacak yer var mı?", "doğadan bir parça var mı?")


def v24_hikaye():
    U = lambda **kw: _sinif_ust(400, 80, 3.0, **kw)
    return [
        (S, [(0, baslik("Sınıfımızın", "Hayali")), (1, _sinif_ust(590, 370, 0.65))],
         "Zeynep'in sınıfı geleceğin okulunu düşünecek."),
        (S, [(0, U()), (1.6, _balon(40, 60, 320, 100, 300, 200, "#111", 5)), (1.9, tx(200, 105, "Hep aynı", 30, "#111", True)),
             (1.9, tx(200, 140, "sıralar...", 30, "#111", True))],
         "Zeynep'in sınıfında sıralar hep aynı düzende.\nHerkes yalnız tahtaya bakıyor."),
        (S, [(0, _ins(330, 470, 1.6, "#111", 7)), (0.4, _ins(640, 470, 1.6, "#7c3aed", 7)), (0.8, _ins(950, 470, 1.6, "#16a34a", 7)),
             (1.2, _balon(170, 40, 330, 100, 320, 190, "#111", 5)), (1.4, tx(335, 105, "uçan sıra!", 34, "#111", True)),
             (2.2, _balon(475, 40, 330, 100, 630, 190, "#7c3aed", 5)), (2.4, tx(640, 105, "dev kitaplık!", 34, "#7c3aed", True)),
             (3.2, _balon(780, 40, 330, 100, 940, 190, "#16a34a", 5)), (3.4, tx(945, 105, "orman sınıf!", 34, "#16a34a", True))],
         "Öğrenciler geleceğin okulunu hayal etti:\nuçan sıralar, dev kitaplık, orman sınıf."),
        (S, [(0, tx(640, 70, "Neden?", 44, "#dc2626", True))] +
            [(0.6 + i * 1.0, kutu(170, 120 + i * 120, 360, 84, "#7c3aed", 5, "#ede9fe", None, 42)) for i in range(3)] +
            [(0.6 + i * 1.0, tx(350, 175 + i * 120, a, 32, "#111", True)) for i, a in enumerate(("uçan sıra", "dev kitaplık", "orman sınıf"))] +
            [(1.0 + i * 1.0, ok(550, 162 + i * 120, 700, 162 + i * 120, "#7d746a", 6)) for i in range(3)] +
            [(1.0 + i * 1.0, kutu(720, 120 + i * 120, 390, 84, "#16a34a", 5, "#dcfce7", None, 12)) for i in range(3)] +
            [(1.0 + i * 1.0, tx(915, 175 + i * 120, b, 30, "#111", True)) for i, b in enumerate(("grupla çalışacak yer", "rahat okuma köşesi", "sınıfta bitkiler"))],
         "Öğretmenleri her hayal için “Neden?” diye sordu.\nHayallerin arkasındaki ihtiyaçları buldular."),
        (S, [(0, U()), (0.8, U(grup=True)), (1.6, U(grup=True, okuma=True)), (2.4, U(grup=True, okuma=True, bitki=True)),
             (3.2, U(grup=True, okuma=True, bitki=True, atolye=True))],
         "İhtiyaçlara göre sınıfı yeniden düzenlediler:\ngrup masaları, okuma köşesi, bitkiler, proje masası."),
        (S, [(0, _sinif_ust(480, 70, 2.0, True, True, True, True)),
             (2.0, tx(640, 450, "Hayal et, nedenini sor, tasarla.", 44, "#16a34a", True))],
         "Sınıfın sözü:\nHayal et, nedenini sor, tasarla."),
    ]


def v24_tinkercad():
    U = lambda **kw: _sinif_ust(400, 80, 3.0, **kw)
    sil = '<rect x="0" y="60" width="1280" height="440" fill="#fbfaf5"/>'
    return [
        (S, [(0, baslik("Tinkercad'de", "Geleceğin Sınıfı", "grup masası, köşeler, bitkiler"))],
         "Bugünkü bir sınıfı geleceğin sınıfına dönüştüreceğiz."),
        (S, [(0, tx(640, 45, "1. v1: BUGÜNKÜ SINIF", 30, "#111", True)),
             (0.3, kutu(400, 80, 480, 360, "#78716c", 3, "#fafaf9")), (0.8, tx(220, 200, "zemin 160 × 120 × 2", 26, "#111", True)),
             (1.6, U()), (2.4, tx(1080, 260, "sıra 20 × 12 × 10", 26, "#a16207", True)),
             (3.0, tx(1080, 300, "Ctrl + D tekrar", 26, "#16a34a", True))],
         "Zemin, tahta, öğretmen masası ve\nCtrl + D tekrarıyla altı sıra."),
        (S, [(0, tx(640, 45, "2. GRUP MASALARI", 30, "#111", True)), (0, U()),
             (1.2, sil), (1.2, tx(640, 45, "2. GRUP MASALARI", 30, "#111", True)), (1.2, U(grup=True)),
             (2.2, tx(1080, 280, "4'lü ve 2'li", 28, "#111", True))],
         "Kopyada sıraları taşı:\n4'lü ve 2'li grup masaları yap."),
        (S, [(0, tx(640, 45, "3. OKUMA KÖŞESİ", 30, "#111", True)), (0, U(grup=True)), (1.0, U(grup=True, okuma=True)),
             (1.8, tx(1080, 330, "halı, minder,", 26, "#1d4ed8", True)), (2.2, tx(1080, 365, "kitaplık", 26, "#1d4ed8", True))],
         "Halı: Cylinder 36 × 36 × 1. Minderler ve\nkitaplıkla okuma köşesi kur."),
        (S, [(0, tx(640, 45, "4. BİTKİ + PROJE MASASI", 30, "#111", True)), (0, U(grup=True, okuma=True)),
             (1.0, U(grup=True, okuma=True, bitki=True)), (1.4, tx(240, 380, "bitkiler", 28, "#15803d", True)),
             (2.4, U(grup=True, okuma=True, bitki=True, atolye=True)), (2.8, tx(640, 520, "proje masası 40 × 20 × 10", 26, "#c2410c", True))],
         "Pencere kenarına saksılı bitkiler,\nortaya bir proje masası ekle."),
        (S, [(0, tx(640, 45, "5. İHTİYAÇ TABLOSU", 30, "#111", True)),
             (0, _tablo4(240, 100, _IHTIYAC, [("✗", "")] * 4, "Bu sınıfta...")),
             (1.2, _tablo4(240, 100, _IHTIYAC, [("✗", "✓")] * 4, "Bu sınıfta..."))],
         "Group yap ve ihtiyaç tablosuna bak:\nher ✓'yi hangi köşe sağlıyor?"),
    ]


def _yagmur(x1, x2, y1, y2):
    return "".join(cizgi(x, y1 + (i % 3) * 30, x - 12, y1 + (i % 3) * 30 + 34, "#60a5fa", 4)
                   for i, x in enumerate(range(x1, x2, 46)))


def v25_hikaye():
    zem = cizgi(80, 470, 1200, 470, "#111", 5)
    D = lambda **kw: _durak_on(430, 470, 6.0, True, **kw)
    return [
        (S, [(0, baslik("Ayşe Nine'nin", "Durağı")), (1, _durak_on(620, 450, 1.6))],
         "Ali'nin mahallesinde bir otobüs durağı var."),
        (S, [(0, zem), (0, _durak_on(400, 470, 6.0)), (0.6, _ins(820, 470, 2.0, "#7c3aed", 7)),
             (1.0, tx(820, 150, "Ayşe Nine", 30, "#7c3aed", True)), (1.8, _yagmur(140, 1180, 80, 200)),
             (2.6, _ins(1080, 470, 1.6, "#2563eb", 7)), (2.8, tx(1080, 260, "Ali", 30, "#2563eb", True))],
         "Ali her sabah durakta Ayşe Nine'yi görüyor.\nYağmurda bile ayakta bekliyor."),
        (S, [(0, kutu(260, 70, 760, 380, "#111", 6, "#fff", None, 14))] +
            [(0.5 + i * 0.8, tx(300, 150 + i * 80, a, 34, "#dc2626", True, "start")) for i, a in enumerate(("Ne?", "Nerede?", "Kim?", "Ne zaman?"))] +
            [(0.8 + i * 0.8, tx(520, 150 + i * 80, b, 32, "#111", False, "start")) for i, b in
             enumerate(("oturacak, sığınacak yer yok", "okulun önündeki durak", "yaşlılar, çocuklar", "her sabah, yağmurda"))],
         "Ali sorun avına çıktı ve notunu aldı:\nne, nerede, kimi etkiliyor, ne zaman?"),
        (S, [(0, kutu(290, 70, 350, 190, "#16a34a", 6, "#dcfce7")), (0, kutu(640, 70, 350, 190, "#a16207", 6, "#fef9c3")),
             (0, kutu(290, 260, 350, 190, "#78716c", 6, "#f5f5f4")), (0, kutu(640, 260, 350, 190, "#dc2626", 6, "#fee2e2")),
             (0.8, tx(465, 150, "bank + çatı", 32, "#111", True)), (1.2, tx(815, 150, "yeni metro", 32, "#111", True)),
             (1.6, tx(465, 340, "renkli tabela", 32, "#111", True)), (2.0, tx(815, 340, "uçan otobüs", 32, "#111", True)),
             (2.8, tx(465, 210, "önce bunu yap!", 30, "#16a34a", True)), (2.8, kutu(296, 76, 338, 178, "#16a34a", 10))],
         "Sınıf fikirleri sıraladı: çok kişiye yarayan\nve kolay olan fikir önce gelir."),
        (S, [(0, zem), (0, D()), (0.6, D(cati=True)), (1.2, D(cati=True, bank=True)), (1.8, D(cati=True, bank=True, panel=True)),
             (2.4, D(cati=True, bank=True, panel=True, rampa=True)), (3.0, D(cati=True, bank=True, panel=True, rampa=True, cop=True))],
         "Yeni durakta çatı, bank, bilgi panosu,\nrampa ve çöp kutusu var."),
        (S, [(0, zem), (0, D(cati=True, bank=True, panel=True, rampa=True, cop=True)), (0.6, _yagmur(120, 1180, 60, 120)),
             (1.0, _ins(730, 458, 1.4, "#7c3aed", 6)),
             (2.4, tx(640, 530, "Mahallemi en iyi ben tanırım.", 40, "#16a34a", True))],
         "Ayşe Nine artık çatının altında bekliyor.\nAli'nin sözü: Mahallemi en iyi ben tanırım."),
    ]


def v25_tinkercad():
    zem = cizgi(160, 470, 1120, 470, "#8a8378", 4)
    D = lambda **kw: _durak_on(460, 470, 6.0, True, **kw)
    return [
        (S, [(0, baslik("Tinkercad'de", "Mahallemin Durağı", "çatı, bank, panel, rampa"))],
         "Bugünkü bir durağı herkes için yeniden tasarlayacağız."),
        (S, [(0, tx(640, 45, "1. v1: BUGÜNKÜ DURAK", 30, "#111", True)), (0, zem),
             (0.4, _durak_on(460, 470, 7.0)), (1.2, tx(400, 300, "direk", 28, "#7d746a", True)),
             (1.6, tx(400, 335, "Cylinder 3 × 3 × 50", 24, "#7d746a", True)),
             (2.4, tx(900, 140, "tabela 16 × 2 × 10", 26, "#1d4ed8", True)), (3.0, tx(900, 180, "Text: DURAK", 26, "#1d4ed8", True))],
         "Direk ve tabela: bugünkü durak.\nTabelaya Text ile DURAK yazabilirsin."),
        (S, [(0, tx(640, 45, "2. ZEMİN + ÇATI", 30, "#111", True)), (0, zem), (0.3, D()),
             (0.8, tx(640, 510, "zemin 60 × 20 × 2", 24, "#111", True)), (1.4, D(cati=True)),
             (2.0, tx(250, 200, "direk 3 × 3 × 40", 24, "#111", True)), (2.4, tx(250, 235, "çatı 64 × 24 × 2", 24, "#1d4ed8", True))],
         "Zemin, iki direk ve çatı:\nartık yağmurda ıslanılmaz."),
        (S, [(0, tx(640, 45, "3. BANK + PANEL", 30, "#111", True)), (0, zem), (0, D(cati=True)),
             (1.0, D(cati=True, bank=True)), (1.4, tx(250, 420, "bank 30 × 8 × 8", 24, "#a16207", True)),
             (2.2, D(cati=True, bank=True, panel=True)), (2.6, tx(250, 250, "arka panel", 24, "#0e7490", True)),
             (2.8, tx(250, 285, "bilgi panosu", 24, "#a16207", True))],
         "Bekleyenler için bank, arka panel\nve otobüs saatleri için bilgi panosu."),
        (S, [(0, tx(640, 45, "4. RAMPA + ÇÖP KUTUSU", 30, "#111", True)), (0, zem), (0, D(cati=True, bank=True, panel=True)),
             (1.0, D(cati=True, bank=True, panel=True, rampa=True)), (1.4, tx(330, 420, "Wedge 14 × 20 × 2", 24, "#16a34a", True)),
             (2.2, D(cati=True, bank=True, panel=True, rampa=True, cop=True)), (2.6, tx(1020, 380, "çöp kutusu", 24, "#16a34a", True))],
         "Rampa: Wedge 14 × 20 × 2.\nYanına bir çöp kutusu ekle, Group yap."),
        (S, [(0, tx(640, 45, "5. İHTİYAÇ ↔ PARÇA", 30, "#111", True)),
             (0.2, kutu(240, 90, 800, 400, "#111", 6, "#fff", None, 12)), (0.2, cizgi(240, 150, 1040, 150, "#111", 4)),
             (0.2, cizgi(640, 90, 640, 490, "#111", 3)),
             (0.2, tx(440, 132, "ihtiyaç", 28, "#111", True)), (0.2, tx(840, 132, "parça", 28, "#111", True))] +
            [(0.6 + i * 0.6, tx(270, 205 + i * 62, a, 26, "#111", False, "start")) for i, a in
             enumerate(("ıslanmamak", "oturmak", "saati öğrenmek", "tekerlekle çıkmak", "çöpü atmak"))] +
            [(0.9 + i * 0.6, tx(670, 205 + i * 62, b, 26, "#16a34a", True, "start")) for i, b in
             enumerate(("çatı", "bank", "bilgi panosu", "rampa", "çöp kutusu"))],
         "Her parçayı bir ihtiyaçla eşleştir.\nFikir kartını çizimle tamamla."),
    ]



# ---------------------------------------------------------------- 26

def _sise_yatik(x, y, k=5.0):
    """Tablanın üstünde yana devrilmiş şişe; (x, y) sol alt köşe, kapak sağda."""
    return (kutu(x, y - 8 * k, 17 * k, 8 * k, "#1d4ed8", 4, "#bfdbfe") +
            kutu(x + 17 * k, y - 6 * k, 3 * k, 4 * k, "#1d4ed8", 4, "#1d4ed8"))


def _alanlar26(x, y, satirlar, gen=820, renkler=None):
    s = kutu(x, y, gen, 80 + 78 * (len(satirlar) - 1) + 30, "#111", 6, "#fff", None, 14)
    for i, (a, b) in enumerate(satirlar):
        c = renkler[i] if renkler else "#dc2626"
        s += tx(x + 40, y + 70 + i * 78, a, 34, c, True, "start") + tx(x + 270, y + 70 + i * 78, b, 32, "#111", False, "start")
    return s


_T26 = (("Kim?", "bilgisayar sınıfındaki öğrenciler", "#7c3aed"), ("Nerede?", "sıranın üstünde", "#0e7490"),
        ("Ne?", "şişeyi güvenle koyacak yer yok", "#dc2626"), ("Çünkü?", "sıra klavye ve fareyle dolu", "#b45309"))


def v26_hikaye():
    M = lambda **kw: _masa_on(300, 470, 5.0, monitor=True, klavye=True, **kw)
    zem = cizgi(80, 470, 1200, 470, "#8a8378", 4)
    sil = '<rect x="424" y="140" width="52" height="107" fill="#fbfaf5"/>'
    return [
        (S, [(0, baslik("Mert'in", "Şişesi")), (1, _masa_on(560, 470, 1.4, monitor=True, klavye=True, sise=1))],
         "Mert bilgisayar dersini çok seviyor."),
        (S, [(0, zem), (0, M(sise=1)), (0.4, _ins(1060, 470, 2.0, "#2563eb", 7)), (0.8, tx(1060, 150, "Mert", 30, "#2563eb", True)),
             (2.2, sil), (2.2, _sise_yatik(385, 250, 4.0)),
             (2.6, daire(476, 240, 7, "#1d4ed8", 3, "#93c5fd")), (2.9, daire(496, 236, 6, "#1d4ed8", 3, "#93c5fd")),
             (3.4, tx(200, 170, "az kalsın!", 38, "#dc2626", True))],
         "Şişesini klavyenin yanına koydu. Şişe devrildi,\naz kalsın klavyeye dökülüyordu."),
        (S, [(0, cizgi(60, 440, 1220, 440, "#8a8378", 4))] +
            [(0.3 + i * 0.6, _masa_on(80 + i * 390, 440, 2.6, monitor=True, klavye=True, sise=2)) for i in range(3)] +
            [(2.2 + i * 0.4, daire(80 + i * 390 + 30 * 2.6, 440 - 52 * 2.6, 40, "#dc2626", 5, "none")) for i in range(3)] +
            [(2.4 + i * 0.4, daire(80 + i * 390 + 112 * 2.6, 440 - 52 * 2.6, 40, "#dc2626", 5, "none")) for i in range(3)],
         "Sınıfa baktı: herkesin şişesi klavyenin\nyanında ya da sıranın kenarındaydı."),
        (S, [(0, kutu(230, 60, 820, 400, "#111", 6, "#fff", None, 14))] +
            [(0.5 + i * 0.8, tx(270, 150 + i * 85, a, 34, "#dc2626", True, "start")) for i, a in enumerate(("Ne?", "Nerede?", "Kim?", "Ne zaman?"))] +
            [(0.8 + i * 0.8, tx(500, 150 + i * 85, b, 32, "#111", False, "start")) for i, b in
             enumerate(("şişe devrilebiliyor", "bilgisayar sınıfı, sıra", "sınıf arkadaşlarım", "her bilgisayar dersinde"))],
         "Mert sorun avı notunu aldı:\nne, nerede, kimi etkiliyor, ne zaman?"),
        (S, [(0, tx(640, 60, "Problem tanımı", 38, "#111", True)), (0.2, kutu(150, 90, 980, 400, "#111", 6, "#fff", None, 14))] +
            [(0.6 + i * 0.8, kutu(190, 125 + i * 88, 200, 64, c, 5, "#fff", None, 12)) for i, (a, b, c) in enumerate(_T26)] +
            [(0.6 + i * 0.8, tx(290, 169 + i * 88, a, 32, c, True)) for i, (a, b, c) in enumerate(_T26)] +
            [(0.9 + i * 0.8, tx(420, 169 + i * 88, b, 32, "#111", False, "start")) for i, (a, b, c) in enumerate(_T26)],
         "Notunu tek cümlede topladı:\nkim, nerede, ne sorunu yaşıyor, çünkü…"),
        (S, [(0, kutu(170, 50, 940, 280, "#a16207", 6, "#fef9c3", None, 18)), (0.2, tx(640, 115, "Nasıl yapabiliriz?", 44, "#a16207", True)),
             (0.8, tx(640, 185, "Şişeleri klavyeden uzakta ve devrilmeden", 34, "#111")),
             (1.2, tx(640, 240, "tutmak için nasıl bir şey tasarlayabiliriz?", 34, "#111", True)),
             (2.6, tx(640, 420, "İyi tanımlanmış sorun, yarısı çözülmüş sorundur.", 38, "#16a34a", True))],
         "Sonra problemini bir soruya çevirdi.\nİyi tanımlanmış sorun, yarısı çözülmüş sorundur."),
    ]


def v26_tinkercad():
    M = lambda **kw: _masa_on(340, 480, 5.0, **kw)
    zem = cizgi(160, 480, 1120, 480, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Sorun Sahnem", "sıra, monitör, klavye, şişeler"))],
         "Sorunun yaşandığı yeri basit şekillerle kuracağız."),
        (S, [(0, tx(640, 45, "1. SIRA: TABLA + AYAKLAR", 30, "#111", True)), (0, zem), (0.3, M(ayak=False)),
             (0.8, tx(640, 150, "tabla 120 × 60 × 4, 40 yukarı", 28, "#a16207", True)), (1.8, M()),
             (2.4, tx(640, 195, "ayak 4 × 4 × 40, Ctrl + D ile 4 köşe", 28, "#16a34a", True))],
         "Tabla: Box 120 × 60 × 4, 40 yukarı.\nAyak: Box 4 × 4 × 40, Ctrl + D ile dört köşeye."),
        (S, [(0, tx(640, 45, "2. MONİTÖR, KLAVYE, FARE", 30, "#111", True)), (0, zem), (0, M()), (0.6, M(monitor=True)),
             (1.0, tx(200, 150, "ekran 40 × 4 × 28", 26, "#111", True)), (1.4, tx(200, 190, "52 yukarı", 24, "#7d746a")),
             (2.2, M(monitor=True, klavye=True)), (2.6, tx(1080, 170, "klavye 40 × 14 × 2", 26, "#111", True)),
             (3.0, tx(1080, 210, "fare 6 × 10 × 2", 26, "#111", True))],
         "Monitör ayağı ve ekranı, önüne klavye,\nyanına fare."),
        (S, [(0, tx(640, 45, "3. ŞİŞELER", 30, "#111", True)), (0, zem), (0, M(monitor=True, klavye=True)),
             (0.8, M(monitor=True, klavye=True, sise=1)), (1.2, tx(220, 150, "Cylinder 8 × 8 × 20", 26, "#1d4ed8", True)),
             (2.0, M(monitor=True, klavye=True, sise=2)), (2.4, tx(1080, 150, "Ctrl + D: kenara", 26, "#dc2626", True))],
         "Şişe: Cylinder 8 × 8 × 20, 44 yukarı.\nBiri klavyenin yanında, biri kenarda."),
        (S, [(0, tx(640, 45, "4. UYARI KONİSİ + GROUP", 30, "#111", True)), (0, zem), (0, M(monitor=True, klavye=True, sise=2)),
             (0.8, M(monitor=True, klavye=True, sise=2, uyari=True)), (1.2, tx(1080, 150, "Cone 6 × 6 × 10", 26, "#f97316", True)),
             (2.2, kutu(320, 90, 640, 400, "#0e7490", 5, "none", "16 12")), (2.4, tx(640, 525, "Group (Multicolor)", 28, "#0e7490", True))],
         "Sorunun olduğu yere turuncu bir koni koy.\nHepsini seç, Group yap."),
        (S, [(0, tx(640, 45, "5. PROJE KARTI", 30, "#111", True)), (0.2, kutu(150, 80, 980, 420, "#111", 6, "#fff", None, 14))] +
            [(0.5 + i * 0.5, tx(190, 145 + i * 62, a, 30, c, True, "start")) for i, (a, b, c) in enumerate(_T26)] +
            [(0.7 + i * 0.5, tx(390, 145 + i * 62, b, 28, "#111", False, "start")) for i, (a, b, c) in enumerate(_T26)] +
            [(2.8, tx(190, 420, "Nasıl yapabiliriz?", 30, "#a16207", True, "start")),
             (3.2, tx(190, 465, "Şişeleri klavyeden uzakta, devrilmeden tutmak için…", 28, "#111", False, "start"))],
         "A4'e problem tanımını yaz ve bunu\n“Nasıl yapabiliriz?” sorusuna çevir."),
    ]


# ---------------------------------------------------------------- 27

def _siseler_v(x, yb, k=1.0, aralik=60, etiket=True, adet=3, vurgu=None):
    s = ""
    for i, (tur, cap, boy, f, c, ad) in enumerate(_SISELER27[:adet]):
        s += _sise_on(x, yb, cap, boy, k, tur, f, c, 5)
        if etiket:
            s += tx(x + cap * k / 2, yb + 46, f"Ø{cap} × {boy}", 26, c, True)
        if vurgu == i:
            s += kutu(x - 14, yb - boy * k - 14, cap * k + 28, boy * k + 28, "#dc2626", 5, "none", "14 10")
        x += cap * k + aralik
    return s


def v27_hikaye():
    zem = cizgi(80, 470, 1200, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Mert", "Soruyor")), (1, _siseler_v(520, 470, 0.45, 30, False))],
         "Mert sorununu yaşayan arkadaşlarını tanımak istiyor."),
        (S, [(0, zem), (0, _ins(400, 470, 2.0, "#2563eb", 7)), (0.2, tx(400, 520, "Mert", 26, "#2563eb", True)),
             (0, _ins(880, 470, 2.0, "#15803d", 7)), (0.2, tx(880, 520, "Elif", 26, "#15803d", True)),
             (0.6, _balon(170, 40, 470, 100, 380, 200, "#2563eb", 5)), (0.8, tx(405, 102, "Şişe yuvası ister misin?", 30, "#2563eb", True)),
             (2.0, _balon(800, 60, 200, 90, 880, 200, "#15803d", 5)), (2.2, tx(900, 118, "Evet.", 34, "#15803d", True)),
             (3.2, tx(400, 250, "?", 60, "#dc2626", True))],
         "İlk sorusu “evet” ya da “hayır” ile bitti.\nMert hiçbir şey öğrenemedi."),
        (S, [(0, zem), (0, _ins(260, 470, 1.8, "#2563eb", 7)), (0, _ins(700, 470, 1.8, "#15803d", 7)), (0, _ins(1060, 470, 1.8, "#dc2626", 7)),
             (0.2, _balon(60, 30, 400, 100, 250, 220, "#2563eb", 5)), (0.4, tx(260, 90, "Şişeni nereye koyuyorsun?", 23, "#2563eb", True)),
             (1.4, _balon(480, 160, 430, 100, 690, 250, "#15803d", 5)), (1.6, tx(695, 205, "Yere koyuyorum, ama", 26, "#15803d", True)),
             (1.6, tx(695, 240, "ayağım çarpıp deviriyor.", 26, "#15803d", True)),
             (2.8, _balon(860, 30, 390, 100, 1050, 220, "#dc2626", 5)), (3.0, tx(1055, 75, "Termosum hiçbir", 26, "#dc2626", True)),
             (3.0, tx(1055, 110, "yere sığmıyor!", 26, "#dc2626", True))],
         "Sonra açık uçlu sordu: “Şişeni nereye koyuyorsun?”\nArkadaşları anlattıkça anlattı."),
        (S, [(0, _empati_harita(220, 40, 840, 460, None, 26, 30)),
             (0.6, tx(250, 140, "“Şişem hep devriliyor.”", 28, "#111", False, "start")),
             (1.2, tx(1030, 140, "“Bilgisayar bozulursa?”", 28, "#111", False, "end")),
             (1.8, tx(250, 370, "şişeyi yere koyuyor", 28, "#111", False, "start")),
             (2.4, tx(1030, 370, "korkuyor, sıkılıyor", 28, "#111", False, "end"))],
         "Öğrendiklerini empati haritasına yerleştirdi:\nne söylüyor, düşünüyor, yapıyor, hissediyor?"),
        (S, [(0, zem), (0.3, _siseler_v(360, 470, 1.25, 90, True, 1)), (1.0, _siseler_v(360, 470, 1.25, 90, True, 2)),
             (1.7, _siseler_v(360, 470, 1.25, 90, True, 3)), (2.8, _siseler_v(360, 470, 1.25, 90, True, 3, 2)),
             (3.0, tx(1100, 200, "en kalın!", 34, "#dc2626", True))],
         "Arkadaşlarının şişelerini ölçtü.\nZeynep'in termosu en kalın şişeydi: 85 mm."),
        (S, [(0, kutu(260, 40, 760, 330, "#b45309", 6, "#fff", None, 14)), (0.2, tx(300, 100, "Tasarımım şunları yapmalı:", 34, "#b45309", True, "start"))] +
            [(0.6 + i * 0.5, tx(300, 165 + i * 55, "☐ " + q, 30, "#111", False, "start")) for i, q in
             enumerate(("şişeyi klavyeden uzakta tutmalı", "şişe devrilmemeli", "85 mm'lik termosu da almalı", "şişe kolay alınıp konmalı"))] +
            [(2.8, tx(640, 450, "Önce kullanıcıyı dinle, sonra tasarla.", 40, "#16a34a", True))],
         "Notlarından ihtiyaç listesini çıkardı.\nÖnce kullanıcıyı dinle, sonra tasarla."),
    ]


def v27_tinkercad():
    zem = cizgi(160, 470, 1120, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Kullanıcılarımın Şişeleri", "gerçek ölçü: 1 birim = 1 mm"))],
         "Kullanıcıların şişelerini gerçek ölçüleriyle yapacağız."),
        (S, [(0, tx(640, 45, "1. ÖLÇÜ AL", 30, "#111", True)), (0.2, kutu(300, 110, 380, 380, "#111", 5, "#fff")),
             (0.2, tx(490, 98, "A4 kısa kenar = 21 cm", 24, "#7d746a", True, "middle")),
             (0.6, daire(490, 270, 95, "#15803d", 6, "#bbf7d0")),
             (1.4, cizgi(395, 140, 395, 475, "#dc2626", 4, "10 8")), (1.6, cizgi(585, 140, 585, 475, "#dc2626", 4, "10 8")),
             (2.2, ok(410, 440, 570, 440, "#dc2626", 4)), (2.2, ok(570, 440, 410, 440, "#dc2626", 4)),
             (2.4, tx(490, 425, "7,5 cm", 28, "#dc2626", True)), (3.2, tx(950, 280, "7,5 cm = 75 mm", 34, "#16a34a", True))],
         "Şişeyi A4'e koy, iki yanını işaretle, cetvelle ölç.\nSantimetreyi 10 ile çarp: milimetre olur."),
        (S, [(0, tx(640, 45, "2. ŞİŞELER: CYLINDER", 30, "#111", True)), (0, zem),
             (0.4, _siseler_v(360, 470, 1.25, 90, True, 1)), (1.4, _siseler_v(360, 470, 1.25, 90, True, 2)),
             (2.4, _siseler_v(360, 470, 1.25, 90, True, 3))],
         "Pet şişe 65 × 200, matara 75 × 250,\ntermos 85 × 260 (örnek ölçüler)."),
        (S, [(0, tx(640, 45, "3. RULER + SIRA KENARI", 30, "#111", True)), (0, zem), (0, _siseler_v(180, 470, 1.25, 90, True, 3)),
             (0.8, cizgi(535, 110, 641, 110, "#b45309", 5)), (0.8, cizgi(535, 96, 535, 124, "#b45309", 5)), (0.8, cizgi(641, 96, 641, 124, "#b45309", 5)),
             (1.0, tx(588, 88, "85", 30, "#b45309", True)),
             (2.0, kutu(800, 440, 300, 30, "#111", 5, "#d6d3d1")), (2.4, tx(950, 410, "sıra: Box 200 × 100 × 25", 26, "#111", True))],
         "Ruler ile ölçüleri kontrol et.\nSıra kenarı: Box 200 × 100 × 25."),
        (S, [(0, tx(640, 45, "4. EMPATİ HARİTASI", 30, "#111", True)), (0.3, _empati_harita(240, 80, 800, 420, _EMPATI27, 26, 30))],
         "A4'ü dört kutuya böl, görüşme notlarını\nsöylüyor, düşünüyor, yapıyor, hissediyor kutularına yaz."),
        (S, [(0, tx(640, 45, "5. İHTİYAÇ LİSTESİ", 30, "#111", True)), (0.2, kutu(240, 90, 800, 360, "#b45309", 6, "#fff", None, 14)),
             (0.4, tx(280, 150, "Tasarımım şunları yapmalı:", 32, "#b45309", True, "start"))] +
            [(0.8 + i * 0.5, tx(280, 215 + i * 58, "☐ " + q, 28, "#111", False, "start")) for i, q in
             enumerate(("şişeyi klavyeden uzakta tutmalı", "şişe devrilmemeli", "85 mm'lik termosu da almalı", "şişe kolay alınıp konmalı"))],
         "Görüşmeden ve ölçülerden en az dört madde çıkar.\nŞişe modellerini silme, testte kullanacağız."),
    ]


# ---------------------------------------------------------------- 28

def _taslaklar_v(k=1.6, yb=470, renk=None, termos=False, harf=True, xs=(150, 380, 680, 930)):
    renk = renk or (None, None, None)
    s = (_taslak28(xs[0], yb, k, "A", renk[0], 5) + _taslak28(xs[1], yb, k, "B", renk[1], 5) +
         _taslak28(xs[2], yb, k, "C", renk[2], 5))
    if harf:
        s += (tx(xs[0] + 47.5 * k, yb + 40, "A", 32, "#b45309", True) + tx(xs[1] + 70 * k, yb + 40, "B", 32, "#1d4ed8", True) +
              tx(xs[2] + 50 * k, yb + 40, "C", 32, "#7c3aed", True))
    if termos:
        s += _sise_on(xs[3], yb, 85, 260, k, "termos", "#fecaca", "#dc2626", 5) + tx(xs[3] + 42.5 * k, yb + 40, "termos", 28, "#dc2626", True)
    return s


def v28_hikaye():
    zem = cizgi(80, 470, 1200, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Mert'in", "Üç Fikri")), (1, _taslaklar_v(0.55, 450, harf=False, xs=(500, 580, 680, 0)))],
         "Mert ihtiyaç listesine baktı ve düşünmeye başladı."),
        (S, [(0, zem), (0, _ins(640, 470, 2.0, "#2563eb", 7)),
             (0.6, _balon(60, 60, 320, 100, 520, 250, "#b45309", 5)), (0.8, tx(220, 122, "kenar askısı", 32, "#b45309", True)),
             (1.6, _balon(480, 20, 320, 100, 620, 200, "#1d4ed8", 5)), (1.8, tx(640, 82, "ağır stand", 32, "#1d4ed8", True)),
             (2.6, _balon(900, 60, 320, 100, 760, 250, "#7c3aed", 5)), (2.8, tx(1060, 122, "monitör cebi", 32, "#7c3aed", True))],
         "İlk fikirde durmadı.\nBirbirinden farklı üç fikir buldu."),
        (S, [(0, _eskiz_kagit(190, 40, 900, 460, 28))],
         "Her fikrin hızlı bir eskizini çizdi.\nGüzel değil ama anlaşılır."),
        (S, [(0, zem), (0, _taslaklar_v(1.6, 470, termos=True)),
             (1.4, cizgi(685, 285, 835, 462, "#dc2626", 8)), (1.4, cizgi(835, 285, 685, 462, "#dc2626", 8)),
             (1.8, tx(760, 250, "termos sığmaz", 30, "#dc2626", True)),
             (2.6, tx(492, 290, "sırada yer kaplar", 28, "#1d4ed8", True))],
         "Tinkercad'de hızlı taslaklar kurdu, termosu yanlarına koydu.\nCep çok dardı, stand sırada yer kaplıyordu."),
        (S, [(0, _puan_tablo(290, 50, 700, 72, 30, False, 0)), (0.8, _puan_tablo(290, 50, 700, 72, 30, False, 1)),
             (1.4, _puan_tablo(290, 50, 700, 72, 30, False, 2)), (2.0, _puan_tablo(290, 50, 700, 72, 30, False, 3)),
             (2.6, _puan_tablo(290, 50, 700, 72, 30, True, 4))],
         "İhtiyaç listesine göre puan verdi: 0, 1 ya da 2.\nKenar askısı 7 puanla birinci oldu."),
        (S, [(0, zem), (0, _taslaklar_v(1.6, 470, ("#bbf7d0", "#e5e7eb", "#e5e7eb"))),
             (0.8, tx(226, 220, "★", 80, "#16a34a", True)),
             (2.4, tx(640, 120, "Çok fikir üret, sonra en iyisini seç.", 42, "#16a34a", True))],
         "Mert kenar askısını seçti.\nÇok fikir üret, sonra en iyisini seç."),
    ]


def v28_tinkercad():
    zem = cizgi(100, 470, 1180, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Üç Hızlı Taslak", "A, B, C ve termos"))],
         "Üç fikri birkaç şekille hızlıca kuracağız."),
        (S, [(0, tx(640, 45, "1. TASLAK A: KENAR ASKISI", 30, "#111", True)), (0, zem),
             (0.4, _taslak28(150, 470, 1.6, "A", None, 5)), (1.0, tx(700, 220, "Cylinder 95 × 95 × 70", 30, "#b45309", True)),
             (1.8, tx(700, 270, "arkasına Box 40 × 6 × 110", 30, "#111", True))],
         "Kenar askısı: Cylinder 95 × 95 × 70,\narkasına gri plaka Box 40 × 6 × 110."),
        (S, [(0, tx(640, 45, "2. TASLAK B VE C", 30, "#111", True)), (0, zem), (0, _taslak28(150, 470, 1.6, "A", None, 5)),
             (0.6, _taslak28(380, 470, 1.6, "B", None, 5)), (1.0, tx(560, 150, "taban 140 × 140 × 15", 26, "#1d4ed8", True)),
             (1.3, tx(560, 190, "Cylinder 95 × 95 × 80", 26, "#1d4ed8", True)),
             (2.2, _taslak28(680, 470, 1.6, "C", None, 5)), (2.6, tx(1000, 250, "Box 100 × 40 × 120", 26, "#7c3aed", True))],
         "Stand: taban ve üstünde silindir.\nCep: Box 100 × 40 × 120."),
        (S, [(0, tx(640, 45, "3. HARFLER + TERMOS", 30, "#111", True)), (0, zem), (0, _taslaklar_v(1.6, 470, harf=False)),
             (0.6, _taslaklar_v(1.6, 470)), (1.6, _taslaklar_v(1.6, 470, termos=True)),
             (2.0, tx(640, 130, "Ctrl + C → Ctrl + V", 30, "#16a34a", True))],
         "Text ile A, B, C yaz. Termosu Kullanici\ntasarımından kopyala ve buraya yapıştır."),
        (S, [(0, tx(640, 45, "4. PUAN TABLOSU", 30, "#111", True)), (0.2, _puan_tablo(290, 80, 700, 68, 28, False, 0)),
             (1.0, _puan_tablo(290, 80, 700, 68, 28, False, 2)), (1.8, _puan_tablo(290, 80, 700, 68, 28, False, 4))],
         "Her ihtiyaç için 0, 1 ya da 2 puan ver.\nToplamları yaz."),
        (S, [(0, tx(640, 45, "5. SEÇ VE BOYA", 30, "#111", True)), (0, zem), (0, _taslaklar_v(1.6, 470)),
             (0.8, _taslaklar_v(1.6, 470, ("#bbf7d0", "#e5e7eb", "#e5e7eb"))), (1.4, tx(226, 220, "★", 80, "#16a34a", True)),
             (2.2, tx(960, 200, "seçilen: yeşil", 30, "#16a34a", True)), (2.4, tx(960, 245, "diğerleri: gri", 28, "#7d746a"))],
         "En yüksek puanlı fikri yeşile boya.\nNedenini iki cümleyle arkadaşına anlat."),
    ]


# ---------------------------------------------------------------- 29
BG = "#fbfaf5"


def _termos_ust(cx, cy, k):
    return (daire(cx, cy, 42.5 * k, "#dc2626", 5, "#fecaca") + tx(cx, cy + 12, "85", 34, "#dc2626", True))


def v29_hikaye():
    zem = cizgi(80, 470, 1200, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Mert'in", "Prototipi")), (1, _yuva(560, 470, 1.2, "yan", lw=3, bg=BG))],
         "Mert seçtiği kenar askısının prototipine başlıyor."),
        (S, [(0, kutu(150, 40, 980, 460, "#111", 6, "#fff", None, 14)),
             (0.4, _yuva(260, 440, 2.6, "on", lw=4)), (0.4, tx(390, 85, "önden", 28, "#7d746a", True)),
             (1.4, _yuva(700, 440, 2.6, "yan", lw=4)), (1.4, tx(830, 85, "yandan", 28, "#7d746a", True)),
             (2.2, tx(390, 485, "100", 28, "#dc2626", True)), (2.4, tx(225, 360, "70", 28, "#dc2626", True)),
             (2.6, tx(500, 165, "110", 28, "#dc2626", True)), (2.8, tx(830, 485, "100", 28, "#dc2626", True))],
         "Önce ölçülü bir plan çizdi:\nönden ve yandan, bütün ölçüleriyle."),
        (S, [(0, zem), (0.2, kutu(340, 246, 320, 224, "#111", 5, "#fde68a")), (0.8, tx(500, 220, "Cylinder 100", 30, "#b45309", True)),
             (1.6, kutu(356, 230, 288, 227, "#7d746a", 5, "#f5f5f4", "14 10")), (1.9, tx(860, 300, "Hole 90, 4 yukarı", 30, "#7d746a", True)),
             (2.8, '<rect x="300" y="160" width="700" height="320" fill="#fbfaf5"/>'), (2.8, zem),
             (2.8, _yuva(340, 470, 3.2, "on", plaka=False, bg=BG)), (3.1, tx(860, 300, "Group: içi boş!", 34, "#16a34a", True))],
         "Gövdeyi kurdu: bir silindir, içine daha küçük\nbir Hole. Gruplayınca içi boş bir bardak oldu."),
        (S, [(0, zem), (0, _yuva(300, 470, 3.2, "yan", plaka=False, bg=BG)), (1.0, _yuva(300, 470, 3.2, "yan", bg=BG)),
             (1.4, ok(820, 200, 650, 200, "#111", 5)), (1.6, tx(980, 190, "arka plaka", 32, "#111", True)),
             (1.8, tx(980, 230, "40 × 6 × 110", 28, "#7d746a", True))],
         "Sonra iskeleti ekledi: bardağı sıraya\nbağlayacak arka plaka."),
        (S, [(0, _yuva(470, 520, 3.4, "ust", bg=BG)), (1.0, _termos_ust(640, 350, 3.4)),
             (2.0, tx(1000, 300, "85 < 90", 40, "#111", True)), (2.4, tx(1000, 360, "sığdı!", 40, "#16a34a", True))],
         "Termosu bardağın içine koyup üstten baktı.\nDelik 90 mm, termos 85 mm: rahatça girdi."),
        (S, [(0, cizgi(100, 400, 1180, 400, "#8a8378", 4)), (0, _yuva(150, 400, 1.8, "yan", plaka=False, bg=BG)),
             (0.6, _yuva(500, 400, 1.8, "yan", bg=BG)), (1.2, _yuva(830, 400, 1.8, "yan", kelepce=True, delik=True, numara=True, bg=BG)),
             (0.2, tx(240, 450, "gövde", 30, "#b45309", True)), (0.8, tx(590, 450, "iskelet", 30, "#111", True)),
             (1.4, tx(960, 450, "ayrıntı: gelecek hafta", 28, "#16a34a", True)),
             (2.4, tx(640, 90, "Önce gövde, sonra ayrıntı.", 44, "#16a34a", True))],
         "Mert'in sözü: Önce gövde, sonra ayrıntı.\nGelecek hafta kelepçe ve delikler gelecek."),
    ]


def v29_tinkercad():
    zem = cizgi(160, 470, 1120, 470, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Gövde ve İskelet", "Cylinder + Hole + arka plaka"))],
         "Prototipin gövdesini gerçek ölçüyle kuracağız."),
        (S, [(0, tx(640, 45, "1. BARDAK", 30, "#111", True)), (0, zem),
             (0.4, kutu(300, 246, 320, 224, "#111", 5, "#fde68a")), (1.2, tx(920, 280, "Cylinder", 32, "#111", True)),
             (1.5, tx(920, 325, "100 × 100 × 70", 32, "#b45309", True))],
         "Cylinder: 100 × 100, yükseklik 70.\nBu, şişenin gireceği gövde."),
        (S, [(0, tx(640, 45, "2. İÇ BOŞLUK + ALIGN + GROUP", 30, "#111", True)), (0, zem),
             (0, kutu(300, 246, 320, 224, "#111", 5, "#fde68a")),
             (0.6, kutu(330, 220, 288, 224, "#7d746a", 5, "#f5f5f4", "14 10")), (0.9, tx(920, 230, "Cylinder 90 → Hole", 28, "#7d746a", True)),
             (1.2, tx(920, 270, "4 yukarı", 28, "#16a34a", True)),
             (2.0, '<rect x="280" y="200" width="360" height="290" fill="#fbfaf5"/>'), (2.0, zem),
             (2.0, kutu(300, 246, 320, 224, "#111", 5, "#fde68a")), (2.0, kutu(316, 230, 288, 227, "#7d746a", 5, "#f5f5f4", "14 10")),
             (2.0, tx(920, 330, "Align (L) → ortala", 28, "#111", True)),
             (2.8, '<rect x="280" y="200" width="360" height="290" fill="#fbfaf5"/>'), (2.8, zem),
             (2.8, _yuva(300, 470, 3.2, "on", plaka=False, bg=BG)), (2.9, tx(920, 390, "Group: içi boş", 30, "#16a34a", True))],
         "İç silindiri Hole yap, 4 yukarı kaldır.\nAlign ile ortala, Group yap."),
        (S, [(0, tx(640, 45, "3. ARKA PLAKA", 30, "#111", True)), (0, zem), (0, _yuva(300, 470, 3.2, "yan", plaka=False, bg=BG)),
             (0.8, _yuva(300, 470, 3.2, "yan", bg=BG)), (1.2, tx(920, 220, "Box 40 × 6 × 110", 30, "#111", True)),
             (1.6, tx(920, 265, "yandan bak (RIGHT)", 26, "#7d746a", True))],
         "Arka plaka: Box 40 × 6 × 110.\nYandan bakıp bardağın arkasına koy."),
        (S, [(0, tx(640, 45, "4. TERMOSU DENE", 30, "#111", True)), (0.2, _yuva(370, 520, 3.4, "ust", bg=BG)),
             (1.0, _termos_ust(540, 350, 3.4)), (1.6, tx(980, 280, "Ctrl + C → Ctrl + V", 28, "#16a34a", True)),
             (2.2, tx(980, 340, "üstten: sığdı ✓", 32, "#16a34a", True))],
         "Termosu yapıştır, bardağa koy ve üstten bak.\nDuvarlara değmeden giriyor mu?"),
        (S, [(0, tx(640, 45, "5. GROUP + GÜNLÜK", 30, "#111", True)), (0, zem), (0, _yuva(200, 470, 3.0, "yan", bg=BG)),
             (0.6, kutu(180, 100, 360, 385, "#0e7490", 5, "none", "16 12")), (0.8, tx(360, 520, "Group (Multicolor)", 26, "#0e7490", True)),
             (1.4, kutu(650, 110, 500, 300, "#b45309", 5, "#fff", None, 12)), (1.6, tx(680, 165, "Prototip günlüğüm", 30, "#b45309", True, "start")),
             (2.0, tx(680, 225, "Bugün: bardak, plaka", 26, "#111", False, "start")),
             (2.4, tx(680, 280, "Zorlandım: Hole'u ortalamak", 26, "#111", False, "start")),
             (2.8, tx(680, 335, "Gelecek hafta: kelepçe", 26, "#16a34a", False, "start"))],
         "Bardak ve plakayı grupla.\nPrototip günlüğüne üç satır yaz."),
    ]

# ---------------------------------------------------------------- 30

def _damla(x, y):
    return f'<path d="M {x} {y - 14} Q {x + 9} {y} {x} {y + 6} Q {x - 9} {y} {x} {y - 14} Z" fill="#7dd3fc" stroke="#0e7490" stroke-width="3"/>'


def v30_hikaye():
    zem = cizgi(80, 470, 1200, 470, "#8a8378", 4)
    K = 3.0
    return [
        (S, [(0, baslik("Her Parçanın", "Bir İşi Var")), (1, _yuva(480, 545, 1.3, "yan", sira=True, lw=3, bg=BG))],
         "Mert'in prototipi hazır ama sıraya nasıl\ntakılacak? Ayrıntı zamanı."),
        (S, [(0, _yuva(150, 470, K, "yan", sira=True, bg=BG)), (0.6, tx(820, 330, "sıra: 25 mm", 34, "#78716c", True)),
             (1.6, _yuva(150, 470, K, "yan", sira=True, kelepce=True, bg=BG)),
             (2.2, cizgi(150 + 128 * K, 470 - 79 * K, 150 + 128 * K, 470 - 104 * K, "#dc2626", 6)),
             (2.4, tx(820, 390, "kolların arası: 25", 34, "#dc2626", True)), (3.0, tx(820, 445, "kelepçe tam oturdu ✓", 32, "#16a34a", True))],
         "Önce sıranın kalınlığını ölçtü: 25 mm.\nKelepçenin iki kolu arasına tam 25 mm bıraktı."),
        (S, [(0, _yuva(330, 440, K, "on", bg=BG)), (0.4, tx(950, 140, "Can: “Şişeden su damlarsa?”", 30, "#111", True)),
             (1.6, _yuva(330, 440, K, "on", delik=True, bg=BG)), (2.0, tx(950, 260, "süzgeç deliği: Ø8", 32, "#0e7490", True)),
             (2.6, _damla(480, 485)), (3.0, _damla(480, 520)), (3.4, _damla(480, 552)),
             (3.2, tx(950, 320, "su akıp gider ✓", 30, "#16a34a", True))],
         "Can sordu: “Şişeden su damlarsa bardakta birikir mi?”\nMert tabana küçük bir süzgeç deliği açtı."),
        (S, [(0, _yuva(400, 520, 2.8, "ust", kelepce=True, delik=True, bg=BG)), (0.4, tx(960, 150, "Elif: “Hangisi benim?”", 30, "#111", True)),
             (1.6, _yuva(400, 520, 2.8, "ust", kelepce=True, delik=True, numara=True, bg=BG)),
             (2.0, tx(960, 260, "sıra numarası", 32, "#1d4ed8", True)), (2.4, tx(960, 310, "üstten okunur ✓", 30, "#16a34a", True))],
         "Elif sordu: “Hangisi benim?”\nMert üst kolun üstüne sıra numarasını koydu."),
        (S, [(0, kutu(160, 140, 340, 250, "#111", 6, "#d6d3d1")), (0.4, tx(330, 450, "köşeli: ele batar ✗", 32, "#dc2626", True)),
             (1.4, ok(560, 265, 720, 265, "#16a34a", 7)),
             (1.8, f'<rect x="780" y="140" width="340" height="250" rx="40" fill="#d6d3d1" stroke="#111" stroke-width="6"/>'),
             (2.2, tx(950, 450, "Radius 2: yumuşak ✓", 32, "#16a34a", True))],
         "Zeynep'in eli plakanın köşesine takıldı.\nMert köşeleri yuvarlattı: artık ele batmıyor."),
        (S, [(0, _yuva(180, 520, 1.5, "yan", kelepce=True, delik=True, numara=True, sira=True, bg=BG, sise=_TERMOS)),
             (0.6, tx(900, 140, "kelepçe → sıraya takılır", 28, "#111", True)),
             (1.0, tx(900, 190, "delik → su akar", 28, "#0e7490", True)),
             (1.4, tx(900, 240, "numara → kimin olduğu belli", 28, "#1d4ed8", True)),
             (1.8, tx(900, 290, "yuvarlak köşe → ele batmaz", 28, "#16a34a", True)),
             (2.6, tx(880, 485, "Her parçanın bir işi olsun.", 40, "#16a34a", True))],
         "Mert'in sözü: Her parçanın bir işi olsun.\nGelecek hafta prototipi kullanıcılarla test edecek."),
    ]


def v30_tinkercad():
    K = 3.0
    return [
        (S, [(0, baslik("Tinkercad'de", "Kelepçe ve Ayrıntılar", "Box + Hole + Text + Radius"))],
         "Prototipe her biri bir işe yarayan\nayrıntılar ekleyeceğiz."),
        (S, [(0, tx(640, 45, "1. SIRA KENARI", 30, "#111", True)), (0.2, _yuva(150, 470, K, "yan", bg=BG)),
             (0.8, _yuva(150, 470, K, "yan", sira=True, bg=BG)),
             (1.2, tx(820, 340, "Box 200 × 100 × 25", 32, "#78716c", True)), (1.6, tx(820, 395, "79 yukarı", 32, "#16a34a", True))],
         "Sıra kenarı: Box 200 × 100, yükseklik 25.\n79 yukarı kaldır, plakanın arkasına koy."),
        (S, [(0, tx(640, 45, "2. KELEPÇE", 30, "#111", True)), (0, _yuva(150, 470, K, "yan", sira=True, bg=BG)),
             (0.6, kutu(150 + 104 * K, 470 - 79 * K, 40 * K, 6 * K, "#111", 5, "#d6d3d1")),
             (0.8, tx(820, 340, "alt kol: Box 40 × 40 × 6, 73 yukarı", 28, "#111", True)),
             (1.8, _yuva(150, 470, K, "yan", sira=True, kelepce=True, bg=BG)),
             (2.0, tx(820, 390, "Ctrl + D → üst kol, 104 yukarı", 28, "#111", True)),
             (2.6, cizgi(150 + 128 * K, 470 - 79 * K, 150 + 128 * K, 470 - 104 * K, "#dc2626", 6)),
             (2.8, tx(820, 445, "104 − 79 = 25 ✓", 32, "#dc2626", True))],
         "Alt kol 73 yukarıda, üst kol 104 yukarıda.\nAralarında sıranın kalınlığı kadar, 25 mm boşluk."),
        (S, [(0, tx(640, 45, "3. SÜZGEÇ DELİĞİ", 30, "#111", True)), (0, cizgi(160, 470, 1120, 470, "#8a8378", 4)),
             (0.2, _yuva(250, 470, K, "on", bg=BG)), (1.0, _yuva(250, 470, K, "on", delik=True, bg=BG)),
             (1.2, tx(880, 250, "Cylinder 8 × 8 × 10", 30, "#111", True)), (1.6, tx(880, 300, "Hole → tabanın ortası", 30, "#0e7490", True)),
             (2.2, tx(880, 350, "Align + Group", 30, "#16a34a", True))],
         "Cylinder 8 × 8 × 10 getir, Hole yap.\nAlign ile tabanın ortasına koy, Group yap."),
        (S, [(0, tx(640, 45, "4. SIRA NUMARASI + RADIUS", 30, "#111", True)),
             (0.2, _yuva(330, 530, 2.6, "ust", kelepce=True, delik=True, bg=BG)),
             (1.0, _yuva(330, 530, 2.6, "ust", kelepce=True, delik=True, numara=True, bg=BG)),
             (1.2, tx(940, 200, "Text: 12", 32, "#1d4ed8", True)), (1.5, tx(940, 250, "yükseklik 3, 110 yukarı", 28, "#7d746a", True)),
             (2.2, tx(940, 340, "plaka ve kollar:", 28, "#111", True)), (2.5, tx(940, 390, "Radius 2", 32, "#16a34a", True))],
         "Text ile sıra numaranı yaz, üst kolun üstüne koy.\nPlaka ve kolların Radius ayarını 2 yap."),
        (S, [(0, tx(640, 45, "5. GROUP + TAKILI HÂLİ", 30, "#111", True)),
             (0, _yuva(180, 520, 1.5, "yan", kelepce=True, delik=True, numara=True, sira=True, bg=BG)),
             (0.6, kutu(160, 520 - 118 * 1.5, 144 * 1.5 + 40, 118 * 1.5 + 14, "#0e7490", 5, "none", "16 12")),
             (0.8, tx(900, 200, "Group (sıra ve termos hariç)", 28, "#0e7490", True)),
             (1.8, _yuva(180, 520, 1.5, "yan", kelepce=True, delik=True, numara=True, sira=True, bg=BG, sise=_TERMOS)),
             (2.2, tx(900, 290, "termos bardakta,", 30, "#111", True)), (2.5, tx(900, 340, "kelepçe sırada ✓", 30, "#16a34a", True))],
         "Sıra ve termos dışındakileri grupla.\nTermosu bardağa koy, takılı hâline yandan bak."),
    ]


# ---------------------------------------------------------------- 31

def _ust3(cy, k, tik=True):
    s = ""
    for x, (t, c, b, f, cl, _) in zip((340, 640, 940), _SISELER27):
        s += (daire(x, cy, 50 * k, "#111", 5, "#fde68a") + daire(x, cy, 45 * k, "#111", 5, BG) +
              daire(x, cy, c / 2 * k, cl, 5, f) + tx(x, cy + 12, str(c), 34, cl, True))
    return s


def _tikler3(y):
    return "".join(tx(x, y, "✓", 54, "#16a34a", True) for x in (340, 640, 940))


def v31_hikaye():
    zem = cizgi(80, 520, 1200, 520, "#8a8378", 4)
    tablo = lambda satir: (kutu(200, 60, 880, 400, "#111", 6, "#fff", None, 14) + cizgi(200, 130, 1080, 130, "#111", 4) +
                           cizgi(650, 60, 650, 460, "#111", 3) + satir)
    return [
        (S, [(0, baslik("Mert", "Test Ediyor")),
             (1, "".join(_test_yan(x, 545, 0.8, i, bg=BG) for i, x in enumerate((400, 600, 800))))],
         "Prototip hazır. Ama Can'ın, Elif'in ve Zeynep'in\nşişeleriyle gerçekten işe yarıyor mu?"),
        (S, [(0, tablo(tx(425, 108, "soru", 32, "#111", True) + tx(865, 108, "geçme ölçütü", 32, "#111", True))),
             (0.6, tx(230, 210, "1. Termos sığıyor mu?", 30, "#111", False, "start")), (0.9, tx(675, 210, "bardağa değmeden girer", 30, "#16a34a", False, "start")),
             (1.5, tx(230, 310, "2. Uzun şişe devrilir mi?", 30, "#111", False, "start")), (1.8, tx(675, 310, "bardak ≥ şişe boyu ÷ 3", 30, "#16a34a", False, "start")),
             (2.4, tx(230, 410, "3. Kolay çıkarılıyor mu?", 30, "#111", False, "start")), (2.7, tx(675, 410, "parmaklar şişeyi kavrar", 30, "#16a34a", False, "start"))],
         "Önce bir test planı yazdı:\nüç soru ve her birinin geçme ölçütü."),
        (S, [(0, tx(640, 70, "TEST 1: SIĞIYOR MU?", 34, "#111", True)), (0.3, _ust3(280, 2.4)),
             (1.4, tx(340, 470, "✓", 54, "#16a34a", True)), (1.9, tx(640, 470, "✓", 54, "#16a34a", True)),
             (2.4, tx(940, 470, "✓", 54, "#16a34a", True))],
         "Test 1: Üç şişeyi de bardağa koydu.\nHepsi duvara değmeden sığdı."),
        (S, [(0, zem), (0, tx(640, 60, "TEST 2: DEVRİLİR Mİ?", 34, "#111", True)),
             (0.2, _test_yan(260, 520, 1.4, 2, bg=BG, lw=4)),
             (1.2, '<rect x="200" y="80" width="440" height="460" fill="#fbfaf5"/>'), (1.2, zem),
             (1.2, _test_yan(260, 520, 1.4, 2, egik=-10, bg=BG, lw=4)),
             (1.0, ok(640, 380, 450, 380, "#dc2626", 7)), (1.1, tx(560, 360, "çarp!", 30, "#dc2626", True)),
             (2.0, tx(930, 260, "260 ÷ 3 ≈ 87", 38, "#111", True)), (2.4, tx(930, 320, "bardak: 70", 34, "#b45309", True)),
             (2.8, tx(930, 390, "sallanıyor ✗", 38, "#dc2626", True))],
         "Test 2: Sıraya hafifçe çarpınca uzun termos sallandı.\nHesapladı: 260 ÷ 3 ≈ 87, bardak ise 70 mm."),
        (S, [(0, tx(640, 60, "TEST 3: KOLAY ÇIKAR MI?", 34, "#111", True)), (0.3, _parmak_ust(420, 310, 3.6, 5, BG)),
             (1.2, tx(900, 240, "Zeynep:", 30, "#111", True)), (1.5, tx(900, 285, "“Parmağım girmiyor!”", 30, "#c2410c", True)),
             (2.3, tx(900, 360, "boşluk 2,5 mm ✗", 34, "#dc2626", True))],
         "Test 3: Zeynep termosu çıkarmak istedi.\nParmakları bardağa sığmadı; termosu zor kavradı."),
        (S, [(0, tablo(tx(425, 108, "ne oldu?", 32, "#111", True) + tx(865, 108, "ne yapacağım?", 32, "#111", True))),
             (0.4, tx(230, 210, "✓ hepsi sığdı", 30, "#16a34a", False, "start")), (0.6, tx(675, 210, "aynı kalsın", 30, "#111", False, "start")),
             (1.0, tx(230, 310, "✗ termos sallandı", 30, "#dc2626", False, "start")), (1.2, tx(675, 310, "bardak 100 derin", 30, "#111", False, "start")),
             (1.6, tx(230, 410, "✗ parmak sığmadı", 30, "#dc2626", False, "start")), (1.8, tx(675, 410, "önüne parmak oyuğu", 30, "#111", False, "start")),
             (2.6, tx(640, 530, "Tahmin etme, test et.", 42, "#16a34a", True))],
         "Mert'in sözü: Tahmin etme, test et.\nGelecek hafta bu listeyle v2'yi yapacak."),
    ]


def v31_tinkercad():
    zem = cizgi(120, 500, 1160, 500, "#8a8378", 4)
    uc = lambda r=("#fde68a",) * 3: "".join(_test_yan(x, 500, 1.2, i, renk=r[i], bg=BG, lw=4) for i, x in enumerate((240, 560, 880)))
    return [
        (S, [(0, baslik("Tinkercad'de", "Prototip Testi", "üç şişe + Ruler + renk"))],
         "Prototipi üç şişeyle test edeceğiz."),
        (S, [(0, tx(640, 45, "1. ŞİŞELER VE KOPYALAR", 30, "#111", True)), (0, zem),
             (0.3, _yuva(240, 500, 1.2, "yan", lw=4, bg=BG)), (0.9, _yuva(560, 500, 1.2, "yan", lw=4, bg=BG)),
             (1.3, _yuva(880, 500, 1.2, "yan", lw=4, bg=BG)), (0.9, tx(640, 100, "Ctrl + D, Shift + → (15 kez)", 28, "#16a34a", True)),
             (2.2, uc()), (2.4, tx(640, 140, "Ctrl + C → Ctrl + V: şişeler, 4 yukarı", 28, "#16a34a", True))],
         "Prototipi iki kez çoğalt. Kullanici tasarımından\nşişeleri yapıştır, her birini bir bardağa koy."),
        (S, [(0, tx(640, 45, "2. TEST 1: SIĞIYOR MU? (TOP)", 30, "#111", True)), (0.3, _ust3(260, 2.4)), (1.6, _tikler3(450))],
         "Küpte TOP'a tıkla, üstten bak.\nHer şişe bardağa değmeden duruyor mu?"),
        (S, [(0, tx(640, 45, "3. TEST 2: RULER İLE ÖLÇ", 30, "#111", True)), (0, zem), (0, uc()),
             (0.8, "".join(cizgi(x - 15, 500 - (b / 3 + 4) * 1.2, x + 135, 500 - (b / 3 + 4) * 1.2, cl, 6)
                           for x, (t, c, b, f, cl, _) in zip((240, 560, 880), _SISELER27))),
             (1.4, tx(70, 120, "200 ÷ 3 ≈ 67 ✓", 28, "#1d4ed8", True, "start")),
             (1.8, tx(70, 165, "250 ÷ 3 ≈ 83 ✗", 28, "#15803d", True, "start")),
             (2.2, tx(70, 210, "260 ÷ 3 ≈ 87 ✗", 28, "#dc2626", True, "start")),
             (2.6, tx(70, 255, "bardak: 70", 28, "#b45309", True, "start"))],
         "Ruler ile şişe boylarını ölç ve 3'e böl.\nSonuç 70'ten büyükse şişe sallanır: ✗."),
        (S, [(0, tx(640, 45, "4. TEST 3: PARMAK SIĞAR MI?", 30, "#111", True)), (0.3, _parmak_ust(420, 300, 3.6, 5, BG)),
             (1.2, tx(900, 260, "boşluk: 2,5 mm", 32, "#111", True)), (1.6, tx(900, 310, "parmak: ~15 mm", 32, "#c2410c", True)),
             (2.2, tx(900, 380, "✗", 60, "#dc2626", True))],
         "Üstten termosa bak. Arada her yanda 2,5 mm var.\nParmağın sığar mı? Sonucu yaz."),
        (S, [(0, tx(640, 45, "5. RENK + TEST TABLOSU", 30, "#111", True)), (0, zem), (0, uc()),
             (0.8, uc(("#86efac", "#fca5a5", "#fca5a5"))), (1.2, tx(640, 100, "geçti: yeşil · kaldı: kırmızı", 30, "#111", True)),
             (2.2, tx(640, 150, "A4: ne oldu? → ne yapacağım?", 30, "#16a34a", True))],
         "Geçeni yeşile, kalanı kırmızıya boya.\nTest tablosunu ve v2 listesini A4'e yaz."),
    ]


# ---------------------------------------------------------------- 32

def v32_hikaye():
    zem = cizgi(80, 520, 1200, 520, "#8a8378", 4)
    K = 2.2
    return [
        (S, [(0, baslik("Mert'in", "v2'si")),
             (1, _test_yan(400, 545, 0.85, 2, egik=-8, eksen="taban", kelepce=True, bg=BG)),
             (1.6, ok(560, 450, 680, 450, "#16a34a", 6)),
             (2.0, _test_yan(740, 545, 0.85, 2, v=2, oyuk=True, kelepce=True, bg=BG))],
         "Mert v2 listesini açtı: bardak 100 mm derin olacak,\nönüne de parmak oyuğu açılacak."),
        (S, [(0, zem), (0, _yuva(200, 520, K, "yan", kelepce=True, sira=True, bg=BG)),
             (1.2, '<rect x="150" y="80" width="1100" height="445" fill="#fbfaf5"/>'), (1.2, zem),
             (1.2, _yuva(200, 520, K, "yan", v=2, plaka=False, bg=BG)),
             (1.2, kutu(200 + 104 * K, 520 - 79 * K, 40 * K, 6 * K, "#dc2626", 4, "#fecaca")),
             (1.2, kutu(200 + 104 * K, 520 - 110 * K, 40 * K, 6 * K, "#dc2626", 4, "#fecaca")),
             (1.5, tx(900, 240, "Kollar bardağın hizasında kaldı!", 30, "#dc2626", True)),
             (3.2, '<rect x="150" y="80" width="1100" height="445" fill="#fbfaf5"/>'), (3.2, zem),
             (3.2, _yuva(200, 520, K, "yan", v=2, kelepce=True, sira=True, bg=BG)),
             (3.5, tx(900, 440, "plaka +30 · kollar +30 ✓", 30, "#16a34a", True))],
         "Bardağı uzatınca kollar yanlış yerde kaldı.\nPlakayı ve kolları da 30 mm yukarı taşıdı."),
        (S, [(0, _yuva(380, 520, 3.2, "on", v=2, kesik=False, bg=BG)),
             (0.8, kutu(380 + 35 * 3.2, 520 - 100 * 3.2, 30 * 3.2, 40 * 3.2, "#7d746a", 5, "none", "14 10")),
             (0.9, tx(980, 200, "Box 30 × 10 × 40 → Hole", 30, "#111", True)),
             (2.0, _yuva(380, 520, 3.2, "on", v=2, oyuk=True, kesik=False, bg=BG)),
             (2.6, f'<ellipse cx="{380 + 50 * 3.2:.1f}" cy="{520 - 75 * 3.2:.1f}" rx="22" ry="32" fill="#fed7aa" stroke="#c2410c" stroke-width="5"/>'),
             (2.8, tx(980, 300, "parmak oyuğu ✓", 34, "#16a34a", True))],
         "Bardağın önüne Hole yapılmış bir kutuyla\nparmak oyuğu açtı."),
        (S, [(0, cizgi(100, 520, 1180, 520, "#8a8378", 4)),
             (0.2, "".join(_test_yan(x, 520, 1.15, i, v=2, oyuk=True, bg=BG, lw=4) for i, x in enumerate((240, 560, 880)))),
             (1.2, tx(640, 80, "Yeniden test: bütün testler, ✓ alanlar da", 32, "#111", True)),
             (2.0, "".join(tx(x + 58, 560, "✓", 40, "#16a34a", True) for x in (240, 560, 880)))],
         "Bitince bütün testleri yeniden yaptı;\ngeçen hafta ✓ alanları da."),
        (S, [(0, _surum_tablo(260, 60, 760, 82, 30))],
         "v1 ve v2'yi aynı testlerle karşılaştırdı.\nİki ✗ de ✓ oldu, kelepçe hâlâ yerine oturuyor."),
        (S, [(0, _test_yan(220, 520, 1.1, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True, bg=BG, lw=4)),
             (0.8, tx(880, 220, "Hepsi ✓: sürüm hazır.", 40, "#16a34a", True)),
             (1.6, tx(880, 290, "Süs eklemek yok,", 30, "#111", True)), (1.9, tx(880, 335, "sırada sunum var.", 30, "#111", True)),
             (2.8, tx(880, 430, "Değiştir, yeniden test et.", 38, "#16a34a", True))],
         "Mert'in sözü: Değiştir, yeniden test et.\nGelecek hafta projesinin sunumunu hazırlayacak."),
    ]


def v32_tinkercad():
    zem = cizgi(120, 500, 1160, 500, "#8a8378", 4)
    K = 2.0
    return [
        (S, [(0, baslik("Tinkercad'de", "Prototip v2", "Ungroup + uzat + oyuk"))],
         "Prototipin ikinci sürümünü yapacağız."),
        (S, [(0, tx(640, 45, "1. KOPYALA + UNGROUP", 30, "#111", True)), (0, zem),
             (0.2, _yuva(200, 500, 1.6, "yan", kelepce=True, delik=True, numara=True, bg=BG)),
             (0.8, _yuva(700, 500, 1.6, "yan", kelepce=True, delik=True, numara=True, bg=BG, renk="#fef3c7")),
             (0.8, ok(470, 330, 680, 330, "#16a34a", 6)), (1.0, tx(575, 305, "Ctrl + D", 28, "#16a34a", True)),
             (2.0, kutu(680, 250, 270, 260, "#dc2626", 5, "none", "14 10")), (2.2, tx(815, 230, "Ungroup", 30, "#dc2626", True))],
         "v1'i Ctrl + D ile kopyala, 150 sağa taşı.\nKopyada Ungroup yap; v1 olduğu gibi kalsın."),
        (S, [(0, tx(640, 45, "2. BARDAK VE PLAKA: +30", 30, "#111", True)), (0, zem),
             (0.2, kutu(300, 500 - 70 * K, 100 * K, 70 * K, "#7d746a", 5, "none", "14 10")),
             (1.0, _yuva(300, 500, K, "yan", v=2, plaka=False, bg=BG)),
             (1.2, tx(900, 230, "Cylinder ve iç Hole: 70 → 100", 28, "#111", True)),
             (2.2, _yuva(300, 500, K, "yan", v=2, bg=BG)), (2.4, tx(900, 290, "plaka: 110 → 140", 28, "#16a34a", True))],
         "Bardak silindirini ve iç Hole'u 100 yap.\nPlakayı 140'a uzat."),
        (S, [(0, tx(640, 45, "3. KELEPÇE VE NUMARA: +30", 30, "#111", True)), (0, zem),
             (0, _yuva(300, 500, K, "yan", v=2, bg=BG)),
             (0.2, kutu(300 + 104 * K, 500 - 79 * K, 40 * K, 6 * K, "#dc2626", 4, "#fecaca")),
             (0.2, kutu(300 + 104 * K, 500 - 110 * K, 40 * K, 6 * K, "#dc2626", 4, "#fecaca")),
             (0.6, tx(900, 230, "üçünü birlikte seç", 28, "#111", True)),
             (1.6, '<rect x="280" y="150" width="320" height="360" fill="#fbfaf5"/>'), (1.6, zem),
             (1.6, _yuva(300, 500, K, "yan", v=2, kelepce=True, numara=True, bg=BG)),
             (1.8, tx(900, 290, "siyah koni: 73 → 103", 28, "#16a34a", True)), (2.4, tx(900, 345, "kollar arası yine 25", 28, "#dc2626", True))],
         "İki kolu ve numarayı birlikte seç.\nSiyah koniyle 73'ten 103'e kaldır: hepsi 30 yukarı."),
        (S, [(0, tx(640, 45, "4. PARMAK OYUĞU", 30, "#111", True)), (0, zem),
             (0.2, _yuva(330, 500, 2.8, "on", v=2, kesik=False, bg=BG)),
             (0.8, kutu(330 + 35 * 2.8, 500 - 100 * 2.8, 30 * 2.8, 40 * 2.8, "#7d746a", 5, "#e7e5e4", "14 10")),
             (1.0, tx(930, 220, "Box 30 × 10 × 40 → Hole", 28, "#111", True)), (1.3, tx(930, 265, "60 yukarı, önde ortada", 26, "#7d746a", True)),
             (2.2, _yuva(330, 500, 2.8, "on", v=2, oyuk=True, kesik=False, bg=BG)), (2.4, tx(930, 330, "Group → oyuk açıldı", 28, "#16a34a", True))],
         "Box 30 × 10 × 40'ı Hole yap, 60 yukarı kaldır,\nbardağın önüne koy ve hepsini grupla."),
        (S, [(0, tx(640, 45, "5. YENİDEN TEST", 30, "#111", True)), (0, zem),
             (0.2, "".join(_test_yan(x, 500, 1.1, i, v=2, oyuk=True, bg=BG, lw=4) for i, x in enumerate((240, 560, 880)))),
             (1.2, tx(640, 95, "boy ÷ 3: 67 · 83 · 87 ≤ 100 ✓", 28, "#16a34a", True)),
             (2.0, tx(640, 140, "A4: test · v1 · v2 + sürüm notu", 28, "#111", True))],
         "Şişeleri v2'ye koy ve bütün testleri yeniden yap.\nTabloya v1 ve v2'yi yan yana yaz."),
    ]


# ---------------------------------------------------------------- 33

def v33_hikaye():
    zem = cizgi(80, 520, 1200, 520, "#8a8378", 4)
    return [
        (S, [(0, baslik("Mert", "Sunuma Hazırlanıyor")),
             (1.2, _kronometre(1080, 420, 60, "60 sn", 5))],
         "Mert'in fuarda projesini anlatmak için\nbir dakikası olacak."),
        (S, [(0, tx(640, 90, "Projenin yolculuğu: beş adım", 34, "#b45309", True)),
             (0.4, _zincir(85, 200, 190, 110, 26, 40, _HIKAYE33)),
             (2.6, tx(640, 420, "Her kutu bir cümle.", 34, "#16a34a", True))],
         "Mert projesini sırayla anlatmaya karar verdi:\nsorun, kullanıcı, çözüm, test, sonuç."),
        (S, [(0, cizgi(80, 465, 1200, 465, "#8a8378", 4)),
             (0.3, _test_yan(220, 465, 1.15, 2, egik=-8, eksen="taban", kelepce=True, bg=BG, lw=4)),
             (0.9, _test_yan(640, 465, 1.15, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True, bg=BG, lw=4)),
             (1.8, kutu(262, 480, 70, 40, "#111", 4, "#d6d3d1")), (1.8, tx(297, 510, "v1", 28, "#111", True)),
             (1.8, kutu(682, 480, 70, 40, "#111", 4, "#86efac")), (1.8, tx(717, 510, "v2", 28, "#111", True)),
             (2.8, tx(1080, 230, "önce ve sonra", 32, "#111", True))],
         "Tinkercad'de v1 ile v2'yi yan yana koydu\nve altlarına etiket yazdı."),
        (S, [(0, _poster(150, 40, 300, 480, 4)),
             (1.0, ok(700, 70, 470, 70, "#b45309", 5)), (1.0, tx(720, 80, "başlık: 3 metreden okunur", 28, "#b45309", True, "start")),
             (1.8, ok(700, 260, 470, 260, "#2563eb", 5)), (1.8, tx(720, 270, "ekran görüntüsü", 28, "#2563eb", True, "start")),
             (2.6, ok(700, 440, 470, 440, "#16a34a", 5)), (2.6, tx(720, 450, "test tablosu + sonuç", 28, "#16a34a", True, "start"))],
         "Üç ekran görüntüsü aldı ve A4'e posterini çizdi:\nbaşlık, resim, tablo."),
        (S, [(0, _insan(400, 500, 1.6)), (0, _kronometre(820, 300, 110, "2 dk", 6, "#dc2626")),
             (2.6, '<rect x="690" y="140" width="260" height="290" fill="#fbfaf5"/>'),
             (2.6, _kronometre(820, 300, 110, "60 sn", 6, "#16a34a")),
             (3.0, tx(820, 490, "uzun cümleler çıktı ✓", 30, "#16a34a", True))],
         "İlk provası iki dakika sürdü.\nUzun cümleleri kısalttı, bir dakikaya indi."),
        (S, [(0, _balon(120, 60, 420, 110, 260, 260, "#111", 5)), (0.2, tx(330, 128, "Termos dökülürse?", 32, "#111", True)),
             (0, _insan(260, 500, 1.4, "#7d746a")),
             (1.4, tx(880, 160, "süzgeç deliği var", 32, "#16a34a", True)),
             (2.8, tx(880, 330, "Sunum, projenin", 40, "#b45309", True)), (3.0, tx(880, 390, "hikâyesidir.", 40, "#b45309", True))],
         "Arkadaşları zor sorular sordu, Mert cevaplarını hazırladı.\nMert'in sözü: Sunum, projenin hikâyesidir."),
    ]


def v33_tinkercad():
    zem = cizgi(120, 500, 1160, 500, "#8a8378", 4)
    return [
        (S, [(0, baslik("Tinkercad'de", "Sunum Sahnesi", "kopyala + etiket + ekran görüntüsü"))],
         "Sunum için Tinkercad'de bir sahne kuracağız."),
        (S, [(0, tx(640, 45, "1. SAHNEYİ KUR", 30, "#111", True)),
             (0.2, kutu(380, 80, 520, 60, "#111", 5, "#fff", rx=8)), (0.2, tx(640, 122, "Buyuk Proje - Sunum", 32, "#111", True)),
             (0.8, zem), (1.0, _test_yan(260, 500, 1.1, 2, egik=-8, eksen="taban", kelepce=True, bg=BG, lw=4)),
             (1.6, _test_yan(640, 500, 1.1, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True, bg=BG, lw=4)),
             (2.2, tx(1060, 300, "Ctrl + C → Ctrl + V", 28, "#16a34a", True))],
         "Yeni tasarım aç: “Buyuk Proje - Sunum”.\nv1, v2 ve termosu kopyalayıp buraya yapıştır."),
        (S, [(0, tx(640, 45, "2. ETİKETLE", 30, "#111", True)), (0, zem),
             (0, _test_yan(260, 500, 1.1, 2, egik=-8, eksen="taban", kelepce=True, bg=BG, lw=4)),
             (0, _test_yan(640, 500, 1.1, 2, v=2, oyuk=True, kelepce=True, numara=True, sira=True, bg=BG, lw=4)),
             (0.8, kutu(290, 515, 70, 40, "#111", 4, "#d6d3d1")), (0.8, tx(325, 545, "v1", 28, "#111", True)),
             (1.6, kutu(670, 515, 70, 40, "#111", 4, "#86efac")), (1.6, tx(705, 545, "v2", 28, "#111", True)),
             (2.2, tx(1060, 260, "Text, yükseklik 2", 28, "#111", True)), (2.5, tx(1060, 305, "yerde, önde", 28, "#7d746a", True))],
         "Text şekliyle v1 ve v2 yaz.\nYüksekliği 2 yap, yuvaların önüne koy."),
        (S, [(0, tx(640, 45, "3. AÇIYI SEÇ", 30, "#111", True)),
             (0.2, '<circle cx="250" cy="250" r="90" fill="none" stroke="#2563eb" stroke-width="7" stroke-dasharray="20 12"/>'),
             (0.2, ok(320, 190, 335, 235, "#2563eb", 7)), (0.6, tx(250, 390, "sağ tık + sürükle", 30, "#2563eb", True)),
             (1.2, tx(250, 440, "Home: ev simgesi", 28, "#7d746a", True)),
             (1.8, cizgi(520, 470, 1200, 470, "#8a8378", 4)),
             (1.8, _yuva(600, 470, 1.8, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, bg=BG))],
         "Sağ tıkla sürükleyerek sahneyi döndür.\nKaybolursan ev simgesiyle başa dön."),
        (S, [(0, tx(640, 45, "4. EKRAN GÖRÜNTÜSÜ", 30, "#111", True)),
             (0, cizgi(160, 470, 1120, 470, "#8a8378", 4)),
             (0, _yuva(300, 470, 2.0, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, bg=BG)),
             (0.8, kutu(220, 120, 820, 380, "#2563eb", 6, "none", "20 12")),
             (0.8, tx(630, 105, "Win + Shift + S → alanı seç", 30, "#2563eb", True)),
             (2.2, tx(640, 538, "bildirime tıkla → Kaydet: sunum-1", 28, "#111", True))],
         "Win + Shift + S ile alanı seç.\nBildirime tıkla ve “sunum-1” adıyla kaydet."),
        (S, [(0, tx(640, 45, "5. ÜÇ GÖRÜNTÜ", 30, "#111", True)),
             (0, "".join(kutu(x, 100, 330, 360, "#2563eb", 6, "#fff", rx=12) for x in (100, 475, 850))),
             (0.4, _yuva(140, 410, 1.4, "yan", v=2, oyuk=True, kelepce=True, numara=True, sira=True, lw=4)),
             (0.4, tx(265, 500, "sunum-1: yandan", 28, "#111", True)),
             (1.2, _yuva(555, 410, 1.7, "on", v=2, oyuk=True, numara=True, kesik=False, lw=4)),
             (1.2, tx(640, 500, "sunum-2: önden", 28, "#111", True)),
             (2.0, _yuva(930, 420, 1.6, "ust", v=2, kelepce=True, delik=True, numara=True, lw=4)),
             (2.0, tx(1015, 500, "sunum-3: üstten", 28, "#111", True))],
         "Yandan, önden ve üstten üç görüntü al.\nPostere bunlardan birini koyacaksın."),
    ]


# ---------------------------------------------------------------- 34

def v34_hikaye():
    zem = cizgi(80, 500, 1200, 500, "#8a8378", 4)
    ort = '<rect x="150" y="60" width="900" height="470" fill="#fbfaf5"/>'
    return [
        (S, [(0, baslik("Mert'in", "Tasarım Fuarı")), (1.2, _stant(950, 360, 0.9, 4))],
         "Büyük projenin son günü: bugün tasarım fuarı var."),
        (S, [(0, _stant(160, 110, 1.9, 5)),
             (1.0, tx(1010, 190, "poster", 34, "#b45309", True)), (1.8, tx(1010, 260, "ekranda model", 34, "#2563eb", True)),
             (2.6, tx(1010, 330, "portfolyo", 34, "#16a34a", True))],
         "Mert standını kurdu: posteri, portfolyosu\nve ekranda Tinkercad modeli."),
        (S, [(0, _insan(330, 500, 1.6)), (0.6, _insan(950, 500, 1.6, "#7d746a")),
             (1.0, _balon(790, 60, 380, 100, 920, 250, "#7d746a", 5)), (1.2, tx(980, 122, "Bu ne işe yarıyor?", 30, "#111", True)),
             (2.4, tx(620, 300, "sorun → kullanıcı → çözüm", 30, "#b45309", True)),
             (3.2, _kronometre(620, 420, 50, "1 dk", 5))],
         "İlk ziyaretçi sordu: Bu ne işe yarıyor?\nMert bir dakikada sorunu, kullanıcıları ve çözümü anlattı."),
        (S, [(0, zem), (0, _patlat(330, 500, 1.9, 0, 5, bg=BG)),
             (1.4, ort), (1.4, zem), (1.4, _patlat(330, 500, 1.9, 0.5, 5, bg=BG)),
             (2.6, ort), (2.6, zem), (2.6, _patlat(330, 500, 1.9, 1, 5, etiket=True, bg=BG)),
             (3.2, tx(1060, 190, "1 bardak", 32, "#111", True)), (3.5, tx(1060, 245, "2 plaka", 32, "#111", True)),
             (3.8, tx(1060, 300, "3 kollar", 32, "#111", True)), (4.1, tx(1060, 355, "4 numara", 32, "#111", True))],
         "Ziyaretçi nasıl yapıldığını merak etti.\nMert patlatılmış görünümü gösterdi: dört parça."),
        (S, [(0, _matris(180, 50, 640, 440, _KART34, 6, yazi=30)),
             (2.4, _matris(180, 50, 640, 440, _KART34, 6, vurgu=3, yazi=30)),
             (2.8, ok(840, 380, 930, 380, "#b45309", 7)),
             (3.0, tx(1080, 370, "v3 fikri:", 36, "#b45309", True)), (3.2, tx(1080, 420, "kalem yuvası", 32, "#b45309", True))],
         "Ziyaretçiler kartına not bıraktı.\nMert bir fikri seçti: v3'e kalem yuvası."),
        (S, [(0, tx(640, 80, "Bir projenin yolculuğu", 34, "#b45309", True)),
             (0.3, _zincir(70, 140, 165, 110, 26, 30, _YOLCULUK34)),
             (2.4, tx(640, 380, "Tasarımcı dinler,", 42, "#16a34a", True)), (2.8, tx(640, 445, "dener, geliştirir.", 42, "#16a34a", True))],
         "Mert portfolyosunun son sayfasına öğrendiklerini yazdı.\nMert'in sözü: Tasarımcı dinler, dener, geliştirir."),
    ]


def v34_tinkercad():
    zem = cizgi(120, 500, 1160, 500, "#8a8378", 4)
    ort = '<rect x="250" y="90" width="620" height="440" fill="#fbfaf5"/>'
    return [
        (S, [(0, baslik("Tinkercad'de", "Patlatılmış Görünüm", "Ungroup + grupla + aralıkla"))],
         "Şişe yuvasının parçalarını ayrık göstereceğiz."),
        (S, [(0, tx(640, 45, "1. YAPIŞTIR VE UNGROUP", 30, "#111", True)),
             (0.2, kutu(360, 70, 560, 60, "#111", 5, "#fff", rx=8)), (0.2, tx(640, 112, "Buyuk Proje - Parcalar", 32, "#111", True)),
             (0.8, zem), (0.8, _patlat(420, 500, 2.0, 0, 5, bg=BG)),
             (2.0, kutu(395, 180, 340, 340, "#dc2626", 5, "none", "16 10")), (2.2, tx(1000, 330, "Ungroup", 34, "#dc2626", True))],
         "Yeni tasarım aç: “Buyuk Proje - Parcalar”.\nv2'yi buraya yapıştır ve Ungroup yap."),
        (S, [(0, tx(640, 45, "2. BARDAĞI BİRLEŞTİR", 30, "#111", True)), (0, zem),
             (0, _patlat(300, 500, 2.0, 0, 5, bg=BG)),
             (0.6, kutu(280, 280, 245, 235, "#16a34a", 6, "none", "16 10")),
             (1.0, tx(930, 220, "silindir + iç Hole", 30, "#111", True)), (1.4, tx(930, 270, "+ süzgeç deliği + oyuk", 30, "#111", True)),
             (2.4, tx(930, 350, "→ Group: tek parça", 32, "#16a34a", True))],
         "Bardak silindirini ve üç Hole'u birlikte seç,\nGroup yap: bardak tek parça oldu."),
        (S, [(0, tx(640, 45, "3. PARÇALARI AYIR", 30, "#111", True)), (0, zem),
             (0, _patlat(300, 500, 2.0, 0, 5, bg=BG)),
             (1.0, ort), (1.0, zem), (1.0, _patlat(300, 500, 2.0, 0.5, 5, bg=BG)),
             (2.2, ort), (2.2, zem), (2.2, _patlat(300, 500, 2.0, 1, 5, bg=BG)),
             (1.2, tx(1020, 230, "plaka: ~40 arkaya", 28, "#16a34a", True)), (2.4, tx(1020, 285, "kollar + numara: ~80", 28, "#16a34a", True)),
             (3.4, tx(1020, 340, "numara: 30 yukarı", 28, "#2563eb", True))],
         "Yandan bakarak plakayı yaklaşık 40, kolları ve numarayı\n80 arkaya sürükle; numarayı 30 yukarı kaldır."),
        (S, [(0, tx(640, 45, "4. NUMARALA", 30, "#111", True)), (0, zem),
             (0, _patlat(300, 500, 2.0, 1, 5, bg=BG)), (0.8, _patlat(300, 500, 2.0, 1, 5, etiket=True, bg=BG)),
             (1.2, tx(1020, 250, "Text: 1, 2, 3, 4", 30, "#111", True)), (1.6, tx(1020, 300, "yükseklik 2", 28, "#7d746a", True))],
         "Text ile 1, 2, 3, 4 yaz ve her rakamı\nkendi parçasının önüne koy."),
        (S, [(0, tx(640, 45, "5. GÖRÜNTÜ AL", 30, "#111", True)), (0, zem),
             (0, _patlat(260, 480, 1.8, 1, 5, etiket=True, bg=BG)),
             (0.6, kutu(220, 120, 500, 420, "#2563eb", 6, "none", "20 12")),
             (0.8, tx(470, 105, "Win + Shift + S → parcalar", 28, "#2563eb", True)),
             (2.2, _sayfa(3, 880, 90, 260, 4)), (2.2, tx(1010, 540, "portfolyo: sayfa 3", 26, "#111", True))],
         "Win + Shift + S ile görüntüyü al, “parcalar” adıyla kaydet.\nPortfolyonun üçüncü sayfasına bu resmi çiz."),
    ]


# ---------------------------------------------------------------- 1-9 ortak

def _pw(v=None, b="Adsız - Paint"):
    return _paint(140, 60, 1000, 490, v, b, 2.0, 4)


def _ara_paint():
    return (kutu(340, 170, 600, 80, "#111", 5, "#fff", rx=40) + daire(400, 210, 18, "#111", 5) + cizgi(413, 223, 428, 238, "#111", 5) +
            tx(450, 225, "paint", 36, "#111", False, "start"))


def _paint_sonuc():
    return (kutu(340, 290, 600, 100, "#c2410c", 5, "#fed7aa", rx=12) + tx(460, 355, "Paint", 40, "#111", True, "start") +
            tx(910, 355, "Enter", 30, "#c2410c", True, "end") + daire(400, 340, 26, "#111", 4, "#fff"))


def _kaydet_v():
    return (kutu(120, 150, 240, 90, "#111", 5, "#fff", rx=12) + tx(240, 207, "Dosya", 36, "#111", True) +
            ok(380, 195, 450, 195, "#16a34a", 7) +
            kutu(470, 150, 330, 90, "#111", 5, "#fff", rx=12) + tx(635, 207, "Farklı kaydet", 34, "#111", True) +
            ok(820, 195, 890, 195, "#16a34a", 7) +
            kutu(910, 150, 220, 90, "#c2410c", 5, "#fed7aa", rx=12) + tx(1020, 207, "PNG", 36, "#111", True))


# ---------------------------------------------------------------- 1

def v1_hikaye():
    zem = cizgi(80, 500, 1200, 500, "#8a8378", 4)
    sise = (kutu(560, 260, 110, 240, "#111", 6, "#dbeafe", rx=16) + kutu(578, 222, 74, 40, "#111", 6, "#94a3b8"))
    return [
        (S, [(0, baslik("Mert ve", "Açılmayan Şişe"))], "Mert'in elinde bir su şişesi var."),
        (S, [(0, zem), (0, _insan(330, 500, 1.6)), (0, sise),
             (1.2, _balon(720, 80, 360, 100, 700, 230, "#dc2626", 5)), (1.4, tx(900, 142, "Açılmıyor!", 38, "#dc2626", True)),
             (2.6, tx(545, 240, "kaygan kapak", 30, "#dc2626", True, "end"))],
         "Mert suyunu içmek istedi ama kapak açılmadı.\nEli kapağın üstünde kayıyordu."),
        (S, [(0, _kapak_tirtik(420, 290, 170, 1, 6)), (0.2, tx(420, 302, "tırtık", 40, "#111", True)),
             (1.4, tx(920, 250, "Parmak kaymıyor,", 36, "#16a34a", True)), (1.8, tx(920, 310, "kapak dönüyor.", 36, "#16a34a", True))],
         "Annesi tırtıklı kapaklı bir şişe verdi; kolayca açıldı.\nFark kapağın kenarındaki tırtıklardaydı."),
        (S, [(0, zem), (0, daire(330, 450, 50, "#111", 6, "#facc15")), (0.6, ok(400, 470, 560, 470, "#dc2626", 7)),
             (0.8, tx(330, 360, "yuvarlak: yuvarlanır", 30, "#dc2626", True)),
             (2.0, _altigen_ust(860, 446, 54, 6)), (2.4, tx(860, 360, "altıgen: durur", 30, "#16a34a", True))],
         "Mert masasındaki kaleme baktı: altıgen.\nYuvarlak olsaydı masadan yuvarlanıp düşerdi."),
        (S, [(0, _tuslar(250, 230, 110, 6)),
             (1.6, ok(470, 470, 420, 370, "#dc2626", 7)), (1.6, ok(820, 470, 860, 370, "#dc2626", 7)),
             (2.0, tx(640, 520, "F ve J'de küçük çıkıntı", 34, "#dc2626", True))],
         "Klavyede F ve J tuşlarında küçük çıkıntılar fark etti.\nBakmadan parmaklarını yerleştirebiliyordu."),
        (S, [(0, _insan(300, 500, 1.6)), (0.4, _balon(420, 90, 560, 110, 360, 260, "#111", 5)),
             (0.6, tx(700, 160, "Bu neden böyle yapılmış?", 36, "#111", True)),
             (2.4, tx(820, 360, "Her eşya bir sorunun", 38, "#b45309", True)), (2.8, tx(820, 420, "çözümüdür.", 38, "#b45309", True))],
         "Mert artık her eşyaya soruyor: Bu neden böyle yapılmış?\nMert'in sözü: Etrafındaki her eşya, bir sorunun çözümüdür."),
    ]


def v1_paint():
    kalem = _altigen_kalem(260, 330, 420, 70, 5)
    return [
        (S, [(0, baslik("Paint'te", "Tasarım İzi", "çiz + ok + yazı"))], "Bir eşyayı Paint'te çizip tasarım izini göstereceğiz."),
        (S, [(0, tx(640, 70, "1. PAINT'İ AÇ", 30, "#111", True)), (0.3, _ara_paint()), (1.6, _paint_sonuc())],
         "Başlat düğmesine bas, “paint” yaz ve Enter'a bas."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "2. ŞEKİLLERLE ÇİZ", 28, "#111", True)), (1.0, kalem), (2.4, tx(640, 500, "dikdörtgen + üçgen", 30, "#c2410c", True))],
         "Şekiller'den dikdörtgen ve üçgenle\nseçtiğin eşyayı çiz. Örnek: kalem."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "3. KIRMIZI OK", 28, "#111", True)), (0, kalem), (1.0, ok(980, 260, 560, 345, "#dc2626", 8)),
             (1.6, tx(980, 240, "renk: kırmızı", 28, "#dc2626", True))],
         "Renklerden kırmızıyı seç, Şekiller'den oku al\nve tasarım izini göster."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "4. YAZI EKLE", 28, "#111", True)), (0, kalem), (0, ok(930, 300, 560, 345, "#dc2626", 8)),
             (0.8, tx(980, 230, "altıgen gövde:", 32, "#dc2626", True)), (1.4, tx(980, 272, "yuvarlanmaz", 32, "#dc2626", True))],
         "Metin aracına (A) tıkla ve okun yanına\nizin ne işe yaradığını yaz."),
        (S, [(0, tx(640, 80, "5. KAYDET", 30, "#111", True)), (0.3, _kaydet_v()),
             (1.6, kutu(240, 320, 800, 90, "#111", 4, "#fff", rx=8)), (1.6, tx(280, 378, "Dosya adı:", 30, "#7d746a", False, "start")),
             (2.0, tx(470, 378, "hafta1-tasarim-izi", 34, "#111", True, "start"))],
         "Dosya → Farklı kaydet → PNG.\nAdı “hafta1-tasarim-izi” olsun, Resimler'e kaydet."),
    ]


# ---------------------------------------------------------------- 2

def v2_hikaye():
    zem = cizgi(80, 500, 1200, 500, "#8a8378", 4)
    return [
        (S, [(0, baslik("Mert'in", "Dedektif Günü"))], "Mert bugün eşyalara dedektif gibi bakıyor."),
        (S, [(0, zem), (0, _kapi(200, 140, 2.0, True, "İTİNİZ", 5)), (0.4, _insan(620, 500, 1.6)),
             (1.2, _balon(720, 80, 420, 110, 680, 250, "#111", 5)), (1.4, tx(930, 125, "Yazı it diyor,", 32, "#111", True)),
             (1.8, tx(930, 165, "kol çek diyor!", 32, "#dc2626", True))],
         "Okul kapısında “İTİNİZ” yazıyordu ama kapıda bir kol vardı.\nMert önce çekti. Sorun Mert'te değil, tasarımdaydı."),
        (S, [(0, _fincan(260, 470, 3.0, False, "#f9a8d4", 6, True)), (0.6, tx(360, 535, "Ah, sıcak!", 36, "#dc2626", True)),
             (2.2, _fincan(760, 470, 3.0, True, "#f9a8d4", 6, True)), (2.6, tx(860, 540, "kulp: el yanmaz ✓", 32, "#16a34a", True))],
         "Kulpsuz fincan çok güzeldi ama sıcak çayda eli yaktı.\nKulplu fincan hem güzel hem kullanışlıydı."),
        (S, [(0, _fare(380, 300, 2.6, True, 6)), (0.4, tx(380, 520, "köşeli: el yorulur", 32, "#dc2626", True)),
             (1.8, _fare(880, 300, 2.6, False, 6)), (2.2, tx(880, 520, "kavisli: ele oturur", 32, "#16a34a", True))],
         "Bilgisayardaki fareye baktı: elinin şekline göre kavisliydi.\nKöşeli olsaydı eli çabuk yorulurdu. Buna ergonomi denir."),
        (S, [(0, _cesitler(160, 140, 2.2, 6)), (2.4, tx(640, 80, "Tasarım her yerde", 38, "#b45309", True))],
         "Sonra tasarımın her yerde olduğunu fark etti:\neşyada, afişte, binada, telefonda ve kıyafette."),
        (S, [(0, tx(640, 120, "Mert'in üç sorusu", 38, "#b45309", True)),
             (0.6, tx(640, 220, "1. Kullanması kolay mı?", 36, "#111", True)), (1.2, tx(640, 290, "2. Vücuda uygun mu?", 36, "#111", True)),
             (1.8, tx(640, 360, "3. Göze hoş mu?", 36, "#111", True)), (2.8, tx(640, 470, "İyi tasarım kendini anlatır.", 40, "#16a34a", True))],
         "Mert artık her ürüne bu üç soruyu soruyor.\nMert'in sözü: İyi tasarım kendini anlatır."),
    ]


def v2_paint():
    return [
        (S, [(0, baslik("Paint'te", "Kötü Tasarımı Düzelt", "şekil + boya + kopyala"))], "Kulpsuz bir fincanı çizip düzelteceğiz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "1. FİNCANI ÇİZ", 28, "#111", True)),
             (0.8, '<path d="M 300 260 L 520 260 L 495 500 L 325 500 Z" fill="none" stroke="#111" stroke-width="6"/>'),
             (1.8, tx(860, 330, "Şekiller: yamuk", 32, "#c2410c", True))],
         "Paint'i aç. Şekiller'den yamuğu seç\nve bir fincan gövdesi çiz."),
        (S, [(0, _pw("kova")), (0, tx(640, 42, "2. BOYA", 28, "#111", True)),
             (0, '<path d="M 300 260 L 520 260 L 495 500 L 325 500 Z" fill="none" stroke="#111" stroke-width="6"/>'),
             (1.2, _fincan(300, 500, 3.43, False, "#93c5fd", 6)), (1.6, tx(860, 330, "renk seç, içine tıkla", 30, "#c2410c", True))],
         "Renk ile doldur aracını seç,\nbir renk seç ve fincanın içine tıkla."),
        (S, [(0, _pw("sec")), (0, tx(640, 42, "3. SEÇ, KOPYALA, YAPIŞTIR", 28, "#111", True)),
             (0, _fincan(240, 500, 3.0, False, "#93c5fd", 6)),
             (0.8, kutu(220, 270, 240, 250, "#2563eb", 4, "none", "14 10")),
             (1.8, _fincan(700, 500, 3.0, False, "#93c5fd", 6)), (1.8, ok(480, 400, 680, 400, "#16a34a", 7)),
             (2.2, tx(580, 245, "Ctrl + C · Ctrl + V", 28, "#16a34a", True))],
         "Seç aracıyla fincanı çerçevele. Ctrl + C, Ctrl + V\nile kopyala ve kopyayı sağa sürükle."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "4. KULP EKLE", 28, "#111", True)),
             (0, _fincan(240, 500, 3.0, False, "#93c5fd", 6)), (0, _fincan(700, 500, 3.0, False, "#93c5fd", 6)),
             (1.2, _fincan(700, 500, 3.0, True, "#93c5fd", 6)), (1.8, tx(1010, 300, "oval, kalın", 28, "#c2410c", True))],
         "Sağdaki fincana kulp ekle:\nŞekiller'den oval, kalın çizgi."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "5. ETİKETLE VE KAYDET", 28, "#111", True)),
             (0, _fincan(240, 500, 3.0, False, "#93c5fd", 6)), (0, _fincan(700, 500, 3.0, True, "#93c5fd", 6)),
             (0.6, tx(335, 250, "önce ✗", 34, "#dc2626", True)), (1.0, tx(795, 250, "sonra ✓", 34, "#16a34a", True)),
             (2.2, tx(640, 535, "Kaydet: hafta2-iyi-tasarim.png", 26, "#111", True))],
         "Metin aracıyla “önce ✗” ve “sonra ✓” yaz.\nDosya → Farklı kaydet → PNG: hafta2-iyi-tasarim."),
    ]


# ---------------------------------------------------------------- 3

def v3_hikaye():
    return [
        (S, [(0, baslik("Mert", "Problem Avında"))], "Mert bugün problem avcısı."),
        (S, [(0, daire(420, 280, 130, "#111", 10, "#e0f2fe")), (0, cizgi(512, 372, 600, 470, "#111", 22)),
             (0.4, tx(420, 295, "2 dakika", 40, "#2563eb", True)),
             (1.4, tx(900, 240, "Yerinden kalkmadan", 36, "#111", True)), (1.8, tx(900, 300, "sessizce izledi.", 36, "#111", True))],
         "Mert yerinden kalkmadan iki dakika\nsınıfını dikkatle izledi."),
        (S, [(0, _tahta_sahne(260, 90, 2.0, 5)), (1.6, _tahta_sahne(260, 90, 2.0, 5, True)),
             (2.2, tx(1000, 330, "Alt satır görünmüyor!", 32, "#dc2626", True))],
         "İlk problemi buldu: arka sıradaki arkadaşı\ntahtanın alt satırını göremiyordu."),
        (S, [(0, cizgi(150, 500, 1130, 500, "#8a8378", 4)),
             (0, '<rect x="260" y="250" width="420" height="34" fill="#d6b48a" stroke="#111" stroke-width="6" transform="rotate(-4 470 267)"/>'),
             (0, cizgi(300, 290, 290, 500, "#111", 8)), (0, cizgi(640, 270, 650, 460, "#111", 8)),
             (1.0, tx(680, 455, "kısa ayak", 30, "#dc2626", True, "start")),
             (2.0, tx(980, 220, "Sıra sallanıyor,", 34, "#111", True)), (2.4, tx(980, 270, "yazı titriyor.", 34, "#111", True))],
         "İkinci problem: bir sıranın ayağı kısaydı.\nYazı yazarken sıra sallanıyordu."),
        (S, [(0, tx(640, 80, "Problem avcısının 4 sorusu", 36, "#b45309", True)),
             (0.5, tx(640, 180, "Kim? arka sıradakiler", 34, "#111", True)), (1.1, tx(640, 250, "Nerede? tahtanın alt satırı", 34, "#111", True)),
             (1.7, tx(640, 320, "Ne zaman? alta yazı yazılınca", 34, "#111", True)), (2.3, tx(640, 390, "Neden? öndeki baş kapatıyor", 34, "#111", True))],
         "Mert ilk problemi dört soruyla anlattı:\nkim, nerede, ne zaman, neden?"),
        (S, [(0, _zincir(70, 120, 200, 110, 28, 32, _ADIM5)), (0.4, kutu(300, 110, 220, 130, "#dc2626", 6, "none", rx=14)),
             (1.6, tx(640, 330, "Problemi fark eden,", 40, "#16a34a", True)), (2.0, tx(640, 395, "çözümün yarısını bulmuştur.", 40, "#16a34a", True))],
         "Tasarımın beş adımı var; önce problemi fark etmek gerekir.\nMert'in sözü: Problemi fark eden, çözümün yarısını bulmuştur."),
    ]


def v3_paint():
    sahne = _tahta_sahne(220, 230, 1.6, 5)
    sahne_i = _tahta_sahne(220, 230, 1.6, 5, True)
    return [
        (S, [(0, baslik("Paint'te", "Problemi Göster", "çiz + kırmızı daire + 4 soru"))], "Bir problemi Paint'te çizip dört soruyla anlatacağız."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "1. PROBLEMİ ÇİZ", 28, "#111", True)), (0.6, sahne),
             (1.8, tx(720, 290, "tahta, sıra, insan", 30, "#c2410c", True, "start"))],
         "Listeden bir problem seç ve problemin olduğu\nyeri basit şekillerle çiz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "2. KIRMIZI DAİRE", 28, "#111", True)), (0, sahne), (1.0, sahne_i),
             (1.6, tx(740, 290, "renk: kırmızı", 30, "#dc2626", True, "start")), (2.0, tx(740, 335, "Boyut: kalın", 30, "#7d746a", True, "start"))],
         "Kırmızı rengi ve kalın çizgiyi seç;\nŞekiller'den ovalle problemi çevrele."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "3. KİM? NEREDE?", 28, "#111", True)), (0, sahne_i),
             (0.6, tx(700, 270, "Kim? arka sıradakiler", 30, "#111", True, "start")), (1.4, tx(700, 320, "Nerede? alt satır", 30, "#111", True, "start"))],
         "Metin aracıyla yanına yaz:\n“Kim? ...” ve “Nerede? ...”"),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "4. NE ZAMAN? NEDEN?", 28, "#111", True)), (0, sahne_i),
             (0, tx(700, 270, "Kim? arka sıradakiler", 30, "#111", True, "start")), (0, tx(700, 320, "Nerede? alt satır", 30, "#111", True, "start")),
             (0.6, tx(700, 370, "Ne zaman? alta yazınca", 30, "#111", True, "start")), (1.4, tx(700, 420, "Neden? baş kapatıyor", 30, "#111", True, "start"))],
         "Altına iki satır daha yaz:\n“Ne zaman? ...” ve “Neden? ...”"),
        (S, [(0, tx(640, 80, "5. KAYDET", 30, "#111", True)), (0.3, _kaydet_v()),
             (1.6, kutu(240, 320, 800, 90, "#111", 4, "#fff", rx=8)), (1.6, tx(280, 378, "Dosya adı:", 30, "#7d746a", False, "start")),
             (2.0, tx(470, 378, "hafta3-problem", 34, "#111", True, "start"))],
         "Dosya → Farklı kaydet → PNG.\nAdı “hafta3-problem” olsun, Resimler'e kaydet."),
    ]


# ---------------------------------------------------------------- 4

def v4_hikaye():
    zem = cizgi(80, 500, 1200, 500, "#8a8378", 4)
    return [
        (S, [(0, baslik("Mert'in", "Alçılı Günü"))], "Mert'in sağ kolu bir hafta alçıda kalacak."),
        (S, [(0, zem), (0, _alcili(330, 500, 2.0, "#111", 6)), (0.4, _canta(560, 330, 2.4, 5)),
             (1.4, _balon(800, 70, 380, 110, 760, 300, "#dc2626", 5)), (1.6, tx(990, 135, "Tek elle açılmıyor!", 32, "#dc2626", True))],
         "Sabah çantasının fermuarını tek elle açamadı.\nEskiden hiç düşünmeden yapıyordu."),
        (S, [(0, _alcili(220, 500, 1.6, "#111", 6)), (0, kutu(360, 250, 560, 230, "#111", 6, "#fff")),
             (0.2, '<path d="M 400 320 q 20 -24 40 0 t 40 0 t 40 0 t 40 0 M 400 380 q 25 30 50 0 t 50 0 t 50 0" fill="none" stroke="#2563eb" stroke-width="5"/>'),
             (0.4, ok(640, 360, 820, 400, "#dc2626", 7)), (0.8, tx(640, 210, "Kâğıt kayıyor, yazı bozuluyor.", 34, "#111", True))],
         "Derste tek elle yazmaya çalıştı.\nKâğıdı tutacak eli olmadığı için kâğıt hep kaydı."),
        (S, [(0, _alcili(320, 500, 1.6, "#111", 6)), (0.3, _insan(900, 500, 1.6, "#7d746a", 6)),
             (0.8, _balon(520, 60, 520, 110, 870, 280, "#16a34a", 5)), (1.0, tx(780, 105, "En çok neyi yaparken", 30, "#16a34a", True)),
             (1.3, tx(780, 145, "zorlanıyorsun?", 30, "#16a34a", True))],
         "Arkadaşı Elif “Zor mu?” diye sormadı.\n“En çok neyi yaparken zorlanıyorsun?” diye sordu ve dinledi."),
        (S, [(0, _empati_harita(220, 40, 840, 470, _EMPATI04, 28, 32))],
         "Elif öğrendiklerini bir empati haritasına yazdı:\nMert ne söylüyor, ne düşünüyor, ne yapıyor, ne hissediyor?"),
        (S, [(0, _alcili(330, 500, 1.6, "#111", 6)), (0.4, tx(820, 240, "Önce anla,", 44, "#16a34a", True)),
             (0.9, tx(820, 310, "sonra tasarla.", 44, "#16a34a", True))],
         "Elif artık bir şey tasarlamadan önce kullanıcısını dinliyor.\nElif'in sözü: Önce anla, sonra tasarla."),
    ]


def v4_paint():
    X0, Y0, W, H = 170, 200, 940, 330
    ciz = (cizgi(X0 + W / 2, Y0, X0 + W / 2, Y0 + H, "#111", 6) + cizgi(X0, Y0 + H / 2, X0 + W, Y0 + H / 2, "#111", 6))
    bas = (tx(X0 + 16, Y0 + 40, "Söylüyor", 30, "#2563eb", True, "start") + tx(X0 + W - 16, Y0 + 40, "Düşünüyor", 30, "#7c3aed", True, "end")
           + tx(X0 + 16, Y0 + H / 2 + 40, "Yapıyor", 30, "#16a34a", True, "start") + tx(X0 + W - 16, Y0 + H / 2 + 40, "Hissediyor", 30, "#dc2626", True, "end"))
    bal = _balon(X0 + 20, Y0 + 56, 360, 70, X0 + 40, Y0 + 150, "#2563eb", 4) + tx(X0 + 200, Y0 + 102, "“Çantamı açar mısın?”", 26, "#111", True)
    return [
        (S, [(0, baslik("Paint'te", "Empati Haritası", "tek elle dene + dört bölme"))], "Önce tek elle deneyeceğiz, sonra bir empati haritası çizeceğiz."),
        (S, [(0, tx(640, 70, "1. TEK ELLE DENE", 30, "#111", True)),
             (0.3, kutu(240, 160, 420, 300, "#111", 6, "#fef3c7", rx=20)), (0.5, tx(450, 280, "bir elin arkanda", 36, "#111", True)),
             (0.9, tx(450, 360, "Paint'i aç, adını yaz", 30, "#b45309", True)), (1.6, _kronometre(920, 320, 110, "kaç sn?", 7))],
         "Yazı yazdığın elini arkana koy.\nDiğer elinle Paint'i aç ve adını yaz: nasıl hissettin?"),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "2. DÖRDE BÖL", 28, "#111", True)), (0.8, ciz),
             (1.8, tx(1100, 515, "Shift: dümdüz", 26, "#c2410c", True, "end"))],
         "Şimdi iki elini kullan. Şekiller'den çizgiyi seç;\nShift basılıyken bir dikey, bir yatay çizgi çiz."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "3. BAŞLIKLAR", 28, "#111", True)), (0, ciz), (0.6, bas)],
         "Metin aracıyla dört köşeye yaz:\nSöylüyor, Düşünüyor, Yapıyor, Hissediyor."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "4. KONUŞMA BALONU", 28, "#111", True)), (0, ciz), (0, bas), (0.8, bal)],
         "Şekiller'den konuşma balonunu seç; içine\nkullanıcının söylediği bir cümleyi yaz."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "5. DOLDUR VE KAYDET", 28, "#111", True)), (0, ciz), (0, bas), (0, bal),
             (0.5, tx(X0 + W - 16, Y0 + 100, "“Herkese yük oluyorum.”", 26, "#111", False, "end")),
             (1.0, tx(X0 + 16, Y0 + H / 2 + 100, "tek elle yazıyor", 26, "#111", False, "start")),
             (1.5, tx(X0 + W - 16, Y0 + H / 2 + 100, "yorgun, biraz üzgün", 26, "#111", False, "end"))],
         "Diğer üç bölmeyi de doldur.\nDosya → Farklı kaydet → PNG: hafta4-empati."),
    ]


def v5_hikaye():
    fikir = [f for _, (r, fs) in _FIKIR05.items() for f in [(r, x) for x in fs]]
    return [
        (S, [(0, baslik("Can'ın", "Alarm Sorunu"))], "Can her sabah alarmı kapatıp yeniden uyuyor."),
        (S, [(0, daire(470, 165, 40, "#111", 6, "#fde047")), (0, daire(650, 165, 40, "#111", 6, "#fde047")),
             (0, _saat(560, 290, 140, "", "#111", 8)), (0.6, tx(860, 160, "Z z z", 54, "#2563eb", True)),
             (1.4, _balon(780, 300, 400, 110, 700, 330, "#dc2626", 5)), (1.6, tx(980, 368, "Yine geç kaldım!", 34, "#dc2626", True))],
         "Bu hafta üç kez okula geç kaldı.\nSınıf ona yardım etmek için beyin fırtınası yaptı."),
        (S, [(0, tx(640, 80, "BEYİN FIRTINASININ KURALLARI", 34, "#111", True))]
            + [(0.3 + i * 0.6, _not(110 + i * 270, 160, 240, r, (a, b), 30, 5)) for i, (a, b, r) in enumerate(_KURAL05)],
         "Öğretmen önce dört kuralı hatırlattı:\neleştirmek yasak, çılgın fikirler serbest."),
        (S, [(0.2 + i * 0.5, _not(150 + (i % 3) * 360 + (i // 3) * 60, 30 + (i // 3) * 165, 160, fikir[j][0], fikir[j][1], 22, 4))
             for i, j in enumerate((0, 4, 8, 3, 7, 2, 6, 1, 5))],
         "Beş dakikada tahtaya dokuz fikir yazıldı.\nKimse “olmaz” demedi."),
        (S, [(0, _not(140, 170, 240, "#bfdbfe", ("kalkınca", "susan halı"), 30, 5)), (0.6, tx(450, 310, "+", 80, "#111", True)),
             (0.6, _not(520, 170, 240, "#fbcfe8", ("odada", "kaçar"), 30, 5)), (1.4, ok(800, 290, 870, 290, "#16a34a", 8)),
             (1.6, _not(890, 140, 300, "#bbf7d0", ("kaçar, halıya", "basınca susar"), 32, 5, True))],
         "Defne iki fikri “Evet, ve...” diye birleştirdi:\nalarm odada kaçar, ancak halıya basınca susar."),
        (S, [(0, _gruplar05(140, 20, 1000, 170, 24, 36, 5)), (1.6, tx(640, 520, "Çok fikir, iyi fikri getirir.", 36, "#16a34a", True))],
         "Sonra fikirleri gruplara ayırdılar:\nMekanik, Dijital ve Eğlenceli."),
    ]


def v5_paint():
    kare = kutu(300, 250, 200, 200, "#111", 6)
    sari = _not(300, 250, 200, "#fde68a", (), 30, 5)
    yaz = _not(300, 250, 200, "#fde68a", ("yatağı", "sallar"), 32, 5)
    return [
        (S, [(0, baslik("Paint'te", "Yapışkan Notlar", "kare · kova · metin · kopyala"))], "Fikirlerimizi Paint'te renkli yapışkan notlara yazacağız."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "1. KARE ÇİZ", 28, "#111", True)), (0.8, kare),
             (1.6, tx(840, 360, "Dikdörtgen + Shift", 34, "#c2410c", True))],
         "Şekiller'den dikdörtgeni seç;\nShift basılıyken çizince kare olur."),
        (S, [(0, _pw("kova")), (0, tx(640, 42, "2. BOYA", 28, "#111", True)), (0, kare), (0.8, sari),
             (1.4, tx(840, 360, "Kova + sarı", 34, "#c2410c", True))],
         "Renklerden sarıyı seç.\nKova ile karenin içine tıkla."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "3. FİKRİNİ YAZ", 28, "#111", True)), (0, sari), (0.8, yaz),
             (1.4, tx(840, 360, "Metin aracı", 34, "#c2410c", True))],
         "Metin aracıyla notun içine\nkısa bir alarm fikri yaz."),
        (S, [(0, _pw("sec")), (0, tx(640, 42, "4. ÇOĞALT", 28, "#111", True)), (0, yaz),
             (0.4, kutu(288, 238, 224, 224, "#2563eb", 4, dash="12 8")),
             (1.0, _not(560, 250, 200, "#fde68a", ("yorganı", "çeker"), 32, 5)),
             (1.8, _not(820, 250, 200, "#bfdbfe", ("ışıkları", "yakar"), 32, 5)),
             (2.2, tx(640, 510, "Seç → Ctrl+C → Ctrl+V → sürükle", 30, "#c2410c", True))],
         "Notu seç, Ctrl+C ve Ctrl+V ile çoğalt; yanına sürükle.\nHer nota farklı bir fikir yaz; en az altı not yap."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "5. GRUPLA VE KAYDET", 28, "#111", True)),
             (0.4, _gruplar05(170, 205, 940, 135, 20, 30, 4, True, ((0, 1), (2, 1), (0, 1)))),
             (1.6, tx(640, 470, "sarı Mekanik · mavi Dijital · pembe Eğlenceli", 28, "#7d746a", True))],
         "Notları Mekanik, Dijital, Eğlenceli diye grupla.\nDosya → Farklı kaydet → PNG: hafta5-fikirler."),
    ]


def _kura_v(isaret=True):
    s = kutu(160, 40, 960, 470, "#111", 6, "#14532d", rx=10)
    for j, liste in enumerate(_KURA06):
        for i, n in enumerate(liste):
            s += tx(260 + j * 460, 105 + i * 62, f"{i + 1}. {n}", 34, "#f5f5f4", False, "start")
    if isaret:
        s += ('<ellipse cx="342" cy="155" rx="105" ry="30" fill="none" stroke="#fde68a" stroke-width="6"/>'
              '<ellipse cx="818" cy="93" rx="125" ry="30" fill="none" stroke="#fde68a" stroke-width="6"/>')
    return s


def _serit(cx, ty, r):
    return f'<line x1="{cx - r}" y1="{ty + r * 0.75:.1f}" x2="{cx + r}" y2="{ty + r * 0.75:.1f}" stroke="#f97316" stroke-width="12" stroke-dasharray="22 12"/>'


def v6_hikaye():
    return [
        (S, [(0, baslik("Zeynep'in", "Hibrit Nesnesi"))], "Zeynep bugün iki nesneyi birleştirip yeni bir ürün yapacak."),
        (S, [(0, _kura_v(False)), (1.2, _kura_v(True))], "Sıra arkadaşı “2 ve 1” dedi.\nKuradan şemsiye ve el feneri çıktı."),
        (S, [(0, _sems(230, 150, 120)), (0.5, tx(420, 300, "+", 80, "#111", True)), (0.8, _fener(480, 280, 1.4, 0, False)),
             (1.6, kutu(760, 200, 400, 180, "#16a34a", 6, "#bbf7d0", rx=20)), (1.8, tx(960, 280, "Fenerli", 46, "#111", True)),
             (1.8, tx(960, 340, "Şemsiye", 46, "#111", True))],
         "C ile ikisini birleştirdi:\nkaranlıkta yolu aydınlatan Fenerli Şemsiye."),
        (S, [(0, _hibrit06(380, 120, 150, "#2563eb", 6)), (0.8, ok(620, 300, 700, 300, "#16a34a", 8)),
             (1.2, _hibrit06(920, 120, 150, "#e0f2fe", 6)), (1.8, tx(920, 80, "S: şeffaf plastik", 34, "#c2410c", True))],
         "S ile kumaşın yerine şeffaf plastik koydu;\nartık yağmurda önünü görüyor."),
        (S, [(0, _hibrit06(520, 120, 150, "#e0f2fe", 6)), (0.8, _serit(520, 120, 150)),
             (1.4, daire(970, 220, 30, "#111", 5, "#fde047")), (1.4, daire(1070, 220, 30, "#111", 5, "#fde047")),
             (1.4, tx(1020, 310, "kedi gözü", 30, "#111", True)), (1.8, tx(1020, 360, "A: ışığı yansıtır", 30, "#c2410c", True))],
         "A ile kedi gözünden fikir aldı:\nkenarına ışığı yansıtan şeritler ekledi."),
        (S, [(0, kutu(0, 0, 1280, 560, "#1e293b", 0, "#1e293b")), (0, _hibrit06(420, 110, 150, "#e0f2fe", 6)), (0, _serit(420, 110, 150)),
             (0.8, tx(900, 260, "Akşam yağmurunda", 40, "#fde68a", True)), (1.2, tx(900, 320, "güvenle yürü.", 40, "#fde68a", True))],
         "Bir şemsiye ve bir fenerden yeni bir ürün çıktı.\nYeni fikirler bazen eski şeylerin içinde saklıdır."),
    ]


def v6_paint():
    sm = _sems(420, 240, 120, "#93c5fd", 5)
    fy = _fener(720, 360, 1.3, 0, False, 5)
    return [
        (S, [(0, baslik("Paint'te", "Hibrit Nesne", "çiz · seç · taşı · döndür"))], "İki nesneyi Paint'te çizip birleştireceğiz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "1. İLK NESNE", 28, "#111", True)), (0.6, sm),
             (1.6, tx(880, 300, "yay + çizgi", 34, "#c2410c", True))],
         "Şekiller'den yay ve çizgiyle şemsiyeyi çiz;\nkova ile boya."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "2. İKİNCİ NESNE", 28, "#111", True)), (0, sm), (0.6, fy),
             (1.6, tx(880, 470, "dikdörtgen + yamuk", 32, "#c2410c", True))],
         "Yanına el fenerini çiz:\nbir dikdörtgen ve ucunda küçük bir yamuk."),
        (S, [(0, _pw("sec")), (0, tx(640, 42, "3. SEÇ VE TAŞI", 28, "#111", True)), (0, sm), (0, fy),
             (0.5, kutu(705, 325, 130, 70, "#2563eb", 4, dash="12 8")), (1.2, ok(700, 380, 450, 400, "#2563eb", 6))],
         "Seç aracıyla feneri seç\nve şemsiyenin sapına sürükle."),
        (S, [(0, _pw("sec")), (0, tx(640, 42, "4. DÖNDÜR", 28, "#111", True)), (0, sm),
             (0.4, _fener(420, 366, 1.26, 35, False, 5)),
             (1.0, '<path d="M 560 330 A 90 90 0 0 1 590 420" fill="none" stroke="#c2410c" stroke-width="6"/>'),
             (1.0, ok(585, 405, 588, 425, "#c2410c", 6)), (1.4, tx(880, 300, "Döndür", 36, "#c2410c", True))],
         "Seçim duruyorken Döndür düğmesine bas;\nfener aşağı ve öne baksın."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "5. AD VER VE KAYDET", 28, "#111", True)), (0, _hibrit06(420, 240, 120, "#93c5fd", 5)),
             (0.6, tx(870, 280, "Fenerli Şemsiye", 40, "#111", True)), (1.2, ok(740, 450, 650, 450, "#16a34a", 6)),
             (1.2, tx(760, 460, "ışık", 30, "#16a34a", True, "start"))],
         "Ürüne ad ver, oklarla parçalarını göster.\nDosya → Farklı kaydet → PNG: hafta6-hibrit."),
    ]


def v7_hikaye():
    return [
        (S, [(0, baslik("Emre'nin", "Kayıp Anahtarı"))], "Emre'nin anahtarı yine kayboldu."),
        (S, [(0, kutu(760, 120, 180, 380, "#111", 6, "#d6b38a")), (0, daire(910, 320, 10, "#111", 4, "#111")),
             (0.3, _insan(480, 500, 2.0, "#111", 6)),
             (0.9, _balon(220, 40, 420, 100, 460, 250, "#dc2626", 5)), (1.1, tx(430, 105, "Anahtarım nerede?", 36, "#dc2626", True))],
         "Emre kapının önünde anahtarını arıyor.\nBu ay üçüncü kez kayboldu."),
        (S, [(0, _insan(300, 500, 1.8, "#111", 6)), (0, _insan(980, 500, 1.8, "#7d746a", 6)),
             (0.4, kutu(90, 60, 480, 100, "#111", 5, "#fff", rx=14)), (0.4, tx(330, 122, "Yeni anahtar yaptırırım.", 30, "#111", True)),
             (1.4, _balon(720, 60, 420, 100, 960, 280, "#16a34a", 5)), (1.6, tx(930, 122, "Başka nasıl?", 38, "#16a34a", True))],
         "Aklına tek bir çözüm geldi: yeni anahtar yaptırmak.\nAblası sordu: “Başka nasıl çözebilirsin?”"),
        (S, [(0.2 + i * 0.7, _cozum07(i, 280 + i * 360, 230, 2.4)) for i in range(3)]
            + [(0.4 + i * 0.7, tx(280 + i * 360, 460, t, 38, "#b45309", True)) for i, t in enumerate(("nesne", "yer", "alışkanlık"))],
         "Emre probleme üç farklı yönden baktı:\nnesneyi, yeri ve alışkanlığını değiştirdi."),
        (S, [(0, _matris07(140, 20, 1000, 500, 26, True, False, False)), (0.8, _matris07(140, 20, 1000, 500, 26, True, True, False)),
             (1.6, _matris07(140, 20, 1000, 500, 26))],
         "Çözümleri bir matrise yazdı;\nher birinin artısını ve eksisini ekledi."),
        (S, [(0, _insan(330, 500, 2.0, "#111", 6)), (0.4, tx(820, 240, "İlk çözüm,", 48, "#16a34a", True)),
             (0.9, tx(820, 310, "son çözüm değildir.", 48, "#16a34a", True))],
         "Artık elinde üç seçenek var.\nHangisini seçeceğine sonra karar verecek."),
    ]


def v7_paint():
    X, Y, W, H = 170, 200, 940, 320
    cz = cizgi(X + W / 3, Y, X + W / 3, Y + H, "#111", 6) + cizgi(X + 2 * W / 3, Y, X + 2 * W / 3, Y + H, "#111", 6)
    cx = [X + W / 6 + i * W / 3 for i in range(3)]
    bas = "".join(tx(cx[i], Y + 36, c[0][0], 26, "#111", True) + tx(cx[i], Y + 68, c[0][1], 26, "#111", True) for i, c in enumerate(_COZUM07))
    ciz = "".join(_cozum07(i, cx[i], Y + 150, 1.4) for i in range(3))
    return [
        (S, [(0, baslik("Paint'te", "Çözüm Matrisi", "üçe böl · çiz · artı ve eksi"))], "Üç çözümü Paint'te yan yana koyacağız."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "1. ÜÇE BÖL", 28, "#111", True)),
             (0.6, cizgi(X + W / 3, Y, X + W / 3, Y + H, "#111", 6)), (1.2, cizgi(X + 2 * W / 3, Y, X + 2 * W / 3, Y + H, "#111", 6)),
             (1.8, tx(640, 380, "Shift", 34, "#c2410c", True))],
         "Shift basılıyken iki dikey çizgi çiz;\nsayfa üç sütun olsun."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "2. BAŞLIKLAR", 28, "#111", True)), (0, cz), (0.6, bas)],
         "Metin aracıyla her sütunun üstüne\nbir çözümün adını yaz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "3. ÇİZ", 28, "#111", True)), (0, cz), (0, bas)]
            + [(0.4 + i * 0.6, _cozum07(i, cx[i], Y + 150, 1.4)) for i in range(3)],
         "Her çözümü şekillerle küçükçe çiz ve boya."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "4. ARTI VE EKSİ", 28, "#111", True)), (0, cz), (0, bas), (0, ciz)]
            + [(0.4 + i * 0.4, tx(cx[i], Y + 250, "+ " + c[1], 24, "#16a34a", True)) for i, c in enumerate(_COZUM07)]
            + [(1.6 + i * 0.4, tx(cx[i], Y + 295, "− " + c[2], 24, "#dc2626", True)) for i, c in enumerate(_COZUM07)],
         "Yeşille her çözümün artısını,\nkırmızıyla eksisini yaz."),
        (S, [(0, tx(640, 70, "5. ANLAT VE KAYDET", 30, "#111", True)), (0.3, _kaydet_v()),
             (1.0, kutu(340, 320, 600, 90, "#111", 5, "#fff", rx=12)), (1.2, tx(640, 378, "hafta7-cozumler", 38, "#111", True))],
         "Arkadaşına üç çözümünü anlat.\nDosya → Farklı kaydet → PNG: hafta7-cozumler."),
    ]


def v8_hikaye():
    M = lambda **a: _karar08(140, 30, 1000, 470, 30, **a)
    oy = (kutu(140, 30, 1000, 470, "#111", 6, "#14532d", rx=10) + tx(640, 90, "Nokta oylaması", 38, "#fde68a", True)
          + "".join(tx(200, 190 + i * 110, ad, 34, "#f5f5f4", True, "start") + _noktalar(620, 175 + i * 110, n, 11, 30, "#fde68a", 14)
                    for i, ((ad, _), n) in enumerate(zip(_KARAR08, _OY08))))
    return [
        (S, [(0, baslik("Emre", "Karar Veriyor"))], "Emre'nin anahtar problemi için üç çözümü var."),
        (S, [(0.2 + i * 0.5, _cozum07(i, 280 + i * 360, 250, 2.4)) for i in range(3)]
            + [(1.6, tx(320, 110, "♥", 90, "#dc2626", True))],
         "Emre en çok zilli anahtarlığı beğendi,\nçünkü havalı görünüyordu."),
        (S, [(0, _insan(1080, 520, 1.6, "#7d746a", 6)), (0, _balon(480, 40, 660, 100, 1050, 330, "#16a34a", 5)),
             (0.2, tx(810, 105, "Beğenmek yetmez, ölçüte bak!", 32, "#16a34a", True))]
            + [(0.8 + i * 0.4, kutu(60 + i * 300, 300, 270, 150, "#2563eb", 6, "#e0f2fe", rx=20)) for i in range(3)]
            + [(0.9 + i * 0.4, tx(195 + i * 300, 385, o + " mı?", 32, "#111", True)) for i, o in enumerate(_OLCUT08)],
         "Ablası üç ölçüt önerdi:\nişe yarar mı, yapılabilir mi, ucuz mu?"),
        (S, [(0, M(puan=0, toplam=False, yildiz=False)), (0.8, M(toplam=False, yildiz=False)), (1.8, M(yildiz=False))],
         "Her çözüme her ölçüt için 1'den 3'e puan verdi\nve puanları topladı."),
        (S, [(0, M())],
         "En yüksek puanı, 8 ile çantaya bağlı ip aldı.\nZilli anahtarlık uzaktan duyulmadığı için geride kaldı."),
        (S, [(0, oy), (1.6, kutu(240, 440, 800, 50, "#16a34a", 0, "#14532d")), (1.6, tx(640, 478, "Seçerken beğeniye değil, ölçüte bak.", 32, "#86efac", True))],
         "Sınıftaki nokta oylaması da aynı çözümü seçti.\nSeçerken beğeniye değil, ölçüte bak."),
    ]


def v8_paint():
    M = lambda **a: _karar08(180, 205, 920, 315, 26, **a)
    bos = M(satir=0, puan=0, toplam=False)
    for k in ("Çözüm", "Toplam", "İşe yarar", "Yapılabilir", "Ucuz"):
        bos = bos.replace(f">{k}<", "><")
    return [
        (S, [(0, baslik("Paint'te", "Karar Matrisi", "tablo · puan · toplam · yıldız"))], "Çözümlerimizi puanlayıp en uygununu seçeceğiz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "1. TABLOYU ÇİZ", 28, "#111", True)), (0.6, bos)],
         "Dikdörtgen çiz; Shift ile çizgiler çizip\nbeş sütun ve dört satıra böl."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "2. BAŞLIKLAR VE ÇÖZÜMLER", 28, "#111", True)), (0, bos),
             (0.6, M(satir=0, puan=0, toplam=False)), (1.4, M(puan=0, toplam=False))],
         "Üst satıra ölçütleri, ilk sütuna\nüç çözümünü yaz."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "3. PUAN VER", 28, "#111", True)), (0, M(puan=0, toplam=False)),
             (0.6, M(puan=1, toplam=False)), (1.2, M(puan=2, toplam=False)), (1.8, M(toplam=False))],
         "Her ölçüt için 1, 2 ya da 3 puan yaz.\n1 az, 2 orta, 3 çok demek."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "4. TOPLA", 28, "#111", True)), (0, M(toplam=False)), (0.8, M(yildiz=False))],
         "Her satırın puanlarını topla\nve Toplam sütununa yaz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "5. YILDIZ VE KAYDET", 28, "#111", True)), (0, M(yildiz=False)), (0.8, M())],
         "En yüksek toplamın yanına yıldız çiz.\nDosya → Farklı kaydet → PNG: hafta8-karar."),
    ]


def v9_hikaye():
    E = lambda **a: _eskiz09(200, 40, 1.9, lab=13, **a)
    return [
        (S, [(0, baslik("Defne", "Eskiz Çiziyor"))], "Defne, sınıfın seçtiği fikri arkadaşına anlatmak istiyor."),
        (S, [(0, _insan(250, 510, 1.8, "#111", 6)), (0, _insan(1030, 510, 1.8, "#7d746a", 6)),
             (0.3, _balon(120, 30, 560, 220, 250, 300, "#7d746a", 5))]
            + [(0.4 + j * 0.25, cizgi(150, 70 + j * 34, 640 - (j % 3) * 60, 70 + j * 34, "#a8a29e", 10)) for j in range(5)]
            + [(1.8, tx(1030, 230, "?", 110, "#dc2626", True))],
         "Defne fikrini arkadaşı Arda'ya uzun uzun anlattı.\nArda kafasında canlandıramadı."),
        (S, [(0, E(ana=False, ip=False, anahtar=False, ok=False, detay=False))],
         "Defne önce silik, ince kılavuz çizgileri çizdi:\nçantanın yeri ve ipin yolu."),
        (S, [(0, E(ana=False, ip=False, anahtar=False, ok=False, detay=False)), (0.5, E(ip=False, anahtar=False, ok=False, detay=False)),
             (1.2, E(anahtar=False, ok=False, detay=False)), (1.8, E(ok=False, detay=False))],
         "Sonra üzerinden koyu çizgilerle\nçantayı, ipi ve anahtarı çizdi."),
        (S, [(0, E(ok=False, detay=False)), (0.6, E(detay=False)), (1.6, E())],
         "Oklar ve etiketler ekledi;\nküçük klipsi yanına büyüterek çizdi."),
        (S, [(0, _eskiz09(90, 120, 1.05, kilavuz=False, lab=13)), (0.3, _insan(1060, 510, 1.8, "#7d746a", 6)),
             (0.6, _balon(640, 40, 420, 100, 1040, 300, "#16a34a", 5)), (0.8, tx(850, 105, "Şimdi anladım!", 38, "#16a34a", True)),
             (1.6, tx(330, 470, "Güzel değil, anlaşılır.", 34, "#b45309", True))],
         "Arda hemen anladı. Eskiz güzel olmak zorunda değil,\nanlaşılır olmalı."),
    ]


def v9_paint():
    E = lambda **a: _eskiz09(330, 212, 1.3, lab=13, **a)
    return [
        (S, [(0, baslik("Paint'te", "Eskiz", "kılavuz · ana çizgi · ok · yakın plan"))], "Seçtiğimiz fikrin eskizini Paint'te çizeceğiz."),
        (S, [(0, _pw("renk")), (0, tx(640, 42, "1. KILAVUZ ÇİZGİLERİ", 28, "#111", True)),
             (0.6, E(ana=False, ip=False, anahtar=False, ok=False, detay=False))],
         "Açık gri rengi seç; çantanın yerini ve\nipin yolunu ince çizgilerle çiz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "2. ANA ÇİZGİLER", 28, "#111", True)),
             (0, E(ana=False, ip=False, anahtar=False, ok=False, detay=False)), (0.8, E(ip=False, anahtar=False, ok=False, detay=False))],
         "Siyah rengi seç, kalınlığı artır;\nkılavuzların üzerinden çantayı çiz."),
        (S, [(0, _pw("kalem")), (0, tx(640, 42, "3. İP VE ANAHTAR", 28, "#111", True)),
             (0, E(ip=False, anahtar=False, ok=False, detay=False)), (0.6, E(anahtar=False, ok=False, detay=False)), (1.4, E(ok=False, detay=False))],
         "Kalemle klipsten zikzak bir ip çiz;\nucuna anahtarı ekle."),
        (S, [(0, _pw("metin")), (0, tx(640, 42, "4. OKLAR VE ETİKETLER", 28, "#111", True)),
             (0, E(ok=False, detay=False)), (0.6, E(detay=False, etiket=False)), (1.4, E(detay=False))],
         "Oklar çiz ve parçaların adlarını\nboş yerlere yaz."),
        (S, [(0, _pw("sekil")), (0, tx(640, 42, "5. YAKIN PLAN VE KAYDET", 28, "#111", True)), (0, E(detay=False)), (0.8, E())],
         "Klipsi büyük bir dairenin içinde yeniden çiz.\nDosya → Farklı kaydet → PNG: hafta9-eskiz."),
    ]


VIDEOLAR = {10: (v10_hikaye, v10_tinkercad), 13: (v13_hikaye, v13_tinkercad), 14: (v14_hikaye, v14_tinkercad), 15: (v15_hikaye, v15_tinkercad), 16: (v16_hikaye, v16_tinkercad), 17: (v17_hikaye, v17_tinkercad), 18: (v18_hikaye, v18_tinkercad), 19: (v19_hikaye, v19_tinkercad), 20: (v20_hikaye, v20_tinkercad), 21: (v21_hikaye, v21_tinkercad), 22: (v22_hikaye, v22_tinkercad), 23: (v23_hikaye, v23_tinkercad), 24: (v24_hikaye, v24_tinkercad), 25: (v25_hikaye, v25_tinkercad), 26: (v26_hikaye, v26_tinkercad), 27: (v27_hikaye, v27_tinkercad), 28: (v28_hikaye, v28_tinkercad), 29: (v29_hikaye, v29_tinkercad), 30: (v30_hikaye, v30_tinkercad), 31: (v31_hikaye, v31_tinkercad), 32: (v32_hikaye, v32_tinkercad), 33: (v33_hikaye, v33_tinkercad), 34: (v34_hikaye, v34_tinkercad), 1: (v1_hikaye, v1_paint), 2: (v2_hikaye, v2_paint), 3: (v3_hikaye, v3_paint), 4: (v4_hikaye, v4_paint), 5: (v5_hikaye, v5_paint), 6: (v6_hikaye, v6_paint), 7: (v7_hikaye, v7_paint), 8: (v8_hikaye, v8_paint), 9: (v9_hikaye, v9_paint)}

if __name__ == "__main__":
    no = int(sys.argv[1])
    oniz = sys.argv[2] if len(sys.argv) > 2 else None
    h, t = VIDEOLAR[no]
    uret(h(), os.path.join(A, f"tasarim-{no}-video.mp4"), oniz and os.path.join(oniz, "hikaye"))
    ad = "paint" if no < 10 else "tinkercad"
    uret(t(), os.path.join(A, f"tasarim-{no}-{ad}.mp4"), oniz and os.path.join(oniz, "tinkercad"))
    print("tamam", no)
