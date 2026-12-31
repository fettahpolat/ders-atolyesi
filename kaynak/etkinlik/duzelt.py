"""Kitapçıktaki baskı hatalarını kâğıt resminde düzeltir (docs/MIMARI.md 6.88). uret.py resmi kaydettikten sonra çağırır; tek başına da çalışır: python3 duzelt.py
Harf yeniden yazılmaz, resimdeki harfler kesilip kaydırılır; yazı tipi değişmez. Ham kitapçık resmine bir kez uygulanır."""
import json, os
from PIL import Image
B = os.path.dirname(os.path.abspath(__file__)); IM = os.path.join(os.path.dirname(os.path.dirname(B)), 'assets/etkinlik/algoritma')
O = json.load(open(os.path.join(B, 'algoritma_olcu.json')))
SAYFA = {'14-1': '26', '15-1': '28', '15-2': '29', '16-1': '30'}

def kutu(im, w, ust=1.0):  # sözcüğün yeri, piksel
    q = im.width / 595.276; return [round(w[0] * q) - 1, round((w[1] - ust) * q), round((w[0] + w[2]) * q) + 2, round((w[1] + w[3] + 1.6) * q)]
def sozcuk(p, t, kac=0): return [w for w in O[p]['w'] if w[4] == t][kac]
def fark(a, b): return sum(abs(x - y) for x, y in zip(a, b))
def harfler(im, k, esik=90):
    """Kutudaki harflerin [baş, son) sütunları"""
    x0, y0, x1, y1 = k; px = im.load(); L = []; ac = None
    for x in range(x0, x1 + 1):
        dolu = x < x1 and any(fark(px[x, y], px[x, y0]) > esik for y in range(y0, y1))
        if dolu and ac is None: ac = x
        if not dolu and ac is not None: L.append((ac, x)); ac = None
    return L
def sil(im, k):
    """Zemini üst ve alt kenardan doldurur; renk geçişli zeminde de iz kalmaz"""
    x0, y0, x1, y1 = k; px = im.load()
    for x in range(x0, x1):
        a, b = px[x, y0 - 1], px[x, y1]
        for y in range(y0, y1): t = (y - y0 + 1) / (y1 - y0 + 1); px[x, y] = tuple(round(i + (j - i) * t) for i, j in zip(a, b))

def yil(im, p):
    """2026 → 20__ : yılı öğrencinin bilgisayarı doldurur (T alanı 'yil')"""
    k = kutu(im, sozcuk(p, '2026')); h = harfler(im, k); assert 3 <= len(h) <= 4, h  # kalın yazıda ilk iki rakam bitişik
    y = sozcuk(p, '2026'); ay = kutu(im, [u for u in O[p]['u'] if abs(u[1] - y[1]) < 1 and u[0] < y[0]][-1], ust=0)
    px = im.load(); x = (ay[0] + ay[2]) // 2; z = px[x, ay[1]]; sat = [y for y in range(ay[1], ay[3] + 4) if fark(px[x, y], z) > 150]; renk = px[x, sat[len(sat) // 2]]
    bas = h[-2][0]; sil(im, [bas - 1, k[1], k[2] + 1, k[3]]); px = im.load()
    for y in sat:
        for x in range(bas, h[-1][1] + round(3 * im.width / 595.276)): px[x, y] = renk

def yildiz(im, p, bas, son, ilk, bit, orta=0):
    """Satırdaki ** işaretlerini çıkarır, kalan sözcükleri kaydırır. bas/son: ** ile başlayan ve biten sözcük; ilk/bit: satırın uçları"""
    a, b, i, s = (kutu(im, w) for w in (bas, son, ilk, bit)); y0, y1 = a[1], a[3]
    g = round(bas[3] * .778 * im.width / 595.276); x0, x1 = a[0] + 1, b[2] - 2  # Arial'de ** genişliği: 2 x 0,389
    son_ = s[2] + 6; P = [im.crop(k) for k in ((i[0], y0, x0, y1), (x0 + g, y0, x1 - g, y1), (x1, y0, son_, y1))]; sil(im, [i[0], y0, son_, y1])
    x = i[0] + (g if orta else 0)
    for c in P: im.paste(c, (x, y0)); x += c.width

def duzelt(kod, im):
    p = SAYFA.get(kod); im = im.convert('RGB')
    if kod == '14-1':
        yil(im, p); a, b = kutu(im, sozcuk(p, 'OOMUZ')), sozcuk(p, 'OOMUZ'); s = [w for w in O[p]['w'] if w[1] == b[1] and w[0] > b[0]][0]; k = [a[0], a[1], kutu(im, s)[2], a[3]]; h = harfler(im, k)
        c = im.crop((h[1][0], k[1], h[-1][1], k[3])); sil(im, k); im.paste(c, (h[0][0] + (h[1][0] - h[0][0]) // 2, k[1]))
        k = kutu(im, sozcuk(p, 'ETRAFINDADÖN')); h = harfler(im, k); d = h[-3][0]; A, C = im.crop((h[0][0], k[1], d - 1, k[3])), im.crop((d - 1, k[1], h[-1][1], k[3])); sil(im, k); im.paste(A, (h[0][0] - 3, k[1])); im.paste(C, (d + 2, k[1]))
    if kod == '15-1':
        yil(im, p); W = O[p]['w']; sat = lambda t: sorted([w for w in W if abs(w[1] - sozcuk(p, t)[1]) < 1 and w[0] > (330 if t != '**1,' else 300)], key=lambda w: w[0])
        L = sat('kareyi**'); yildiz(im, p, sozcuk(p, '**en', 0), sozcuk(p, 'kareyi**'), L[0], L[-1]); L = sat('sola**'); yildiz(im, p, sozcuk(p, '**en', 1), sozcuk(p, 'sola**'), L[0], L[-1]); L = sat('**1,'); yildiz(im, p, sozcuk(p, '**1,'), sozcuk(p, '9**'), L[0], L[-1], 1)
    if kod == '15-2':  # “(1 meşhur 4):” → üst satırdaki “(1'den 4'e):”
        m = sozcuk(p, 'meşhur'); W = O[p]['w']; alt = sorted([w for w in W if abs(w[1] - m[1]) < 1 and w[0] < 290], key=lambda w: w[0]); bas = [w for w in alt if w[4].startswith('(')][0]; ust = sorted([w for w in W if 5 < m[1] - w[1] < 14 and w[0] < 290], key=lambda w: w[0]); ub = [w for w in ust if w[4].startswith('(')][0]
        a, s, u, v = kutu(im, bas), kutu(im, alt[-1]), kutu(im, ub), kutu(im, ust[-1]); c = im.crop((u[0], u[1], v[2] + 2, u[3])); sil(im, [a[0], a[1], s[2] + 2, a[3]]); im.paste(c, (a[0], a[1]))
    if kod == '16-1': yil(im, p)
    return im
if __name__ == '__main__':
    for k in SAYFA: y = os.path.join(IM, k + '.webp'); duzelt(k, Image.open(y)).save(y, quality=90, method=6)
