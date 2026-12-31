"""4. sınıf İşlem ve Algoritma: Tasarım Odaklı Düşünme'nin tahtasıyla aynı görünümde tahta sunumları (docs/MIMARI.md 6.88).
Sayfa türleri build.py slide_html'dedir; burada yalnız bu derse özgü üç tür eklenir: adim, dene, soru.
S = {oturum: [sayfalar]}. Listede olmayan oturum eski düz sunumla açılır (js/ders.js tahtaCiz). Çıktı: js/etkinlik/algoritma-tahta.json.
Ok işaretleri (▲ ▼ ◀ ▶) metinde yazılır, okla() onları çizime çevirir: bazı cihazlar ▶ ve ◀ işaretini emoji gösterir."""
import html, re

YON = {'▲': ('u', 'yukarı'), '▼': ('d', 'aşağı'), '◀': ('l', 'sola'), '▶': ('r', 'sağa')}
MAVI, YES, TUR, KOY, GRI = '#2b6fab', '#16a34a', '#d9480f', '#111', '#7d746a'

def okla(h):
    """Etiketlerin ve svg'nin içine dokunmadan metindeki okları çizime çevirir; “3 x [ … ]” (iç içe de olsa) ve art arda oklar satır sonunda bölünmez."""
    def tek(m): return ''.join('<i class="okc %s" role="img" aria-label="%s"></i>' % YON[c] for c in m.group(0) if c in YON)
    def metin(p):
        p = re.sub(r'(\d+ x \[(?:[^\[\]]|\[[^\]]*\])*\]|[▲▼◀▶](?: [▲▼◀▶])+)', r'<span class="okc-k">\1</span>', p)
        return re.sub(r'[▲▼◀▶]', tek, p)
    return ''.join(p if p.startswith('<') else metin(p) for p in re.split(r'(<svg.*?</svg>|<[^>]+>)', h, flags=re.S))

# ------------------------------------------------------------ çizim
def ok(c, x, y, b=30, r=MAVI):
    """Merkezi (x, y), boyu b olan ok"""
    k, i = b / 2, b * .42
    n = {'▲': [(0, -k), (k, i), (-k, i)], '▼': [(0, k), (k, -i), (-k, -i)], '▶': [(k, 0), (-i, k), (-i, -k)], '◀': [(-k, 0), (i, k), (i, -k)]}[c]
    return '<polygon points="%s" fill="%s"/>' % (' '.join('%.1f,%.1f' % (x + a, y + d) for a, d in n), r)
def dizi(s, x, y, ara=40, b=30, r=MAVI): return ''.join(ok(c, x + i * ara, y, b, r) for i, c in enumerate(s))
def yz(t, x, y, b=20, r=KOY, k=700, a='middle'): return '<text x="%s" y="%s" text-anchor="%s" font-size="%s" font-weight="%s" fill="%s">%s</text>' % (x, y, a, b, k, r, html.escape(t))
def kutu(x, y, w, h, r=KOY, d='none', s=5, ek=''): return '<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="%s" stroke="%s" stroke-width="%s" %s/>' % (x, y, w, h, d, r, s, ek)
def cz(x1, y1, x2, y2, r=KOY, s=3, ek=''): return '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" %s/>' % (x1, y1, x2, y2, r, s, ek)
def svg(w, h, ad, *ic): return '<svg viewBox="0 0 %d %d" role="img" aria-label="%s">%s</svg>' % (w, h, html.escape(ad, quote=True), ''.join(ic))

UZUN_KISA = svg(560, 230, 'Solda on satır “sağa adım at”, sağda tek satır için soru işareti',
    kutu(20, 14, 190, 202, KOY, '#fff', 4),
    ''.join(ok('▶', 46, 32 + i * 18.5, 13) + cz(64, 32 + i * 18.5, 186, 32 + i * 18.5, GRI, 5) for i in range(10)),
    cz(232, 115, 282, 115, GRI, 6), '<path d="M 300 115 L 280 104 L 280 126 Z" fill="%s"/>' % GRI,
    kutu(322, 76, 218, 78, YES, '#dcfce7', 5), yz('?', 431, 132, 50, YES),
    yz('tek satır', 431, 190, 21, YES))
PARCA = svg(520, 200, 'Sağa ve yukarı oklarından oluşan parça üç kez tekrar ediyor',
    ''.join(kutu(22 + i * 164, 50, 148, 76, TUR, '#fff4ec', 5, 'stroke-dasharray="11 7"') + dizi('▶▲', 66 + i * 164, 88, 60, 42) + yz('%d.' % (i + 1), 96 + i * 164, 34, 22, TUR) for i in range(3)),
    yz('Aynı parça 3 kez geldi', 260, 174, 23, KOY))
ANATOMI = svg(520, 230, '5 x [ sağa ]: 5 sayısı kaç kez, ayraç içi ne tekrar edecek',
    kutu(70, 84, 380, 86, MAVI, '#e6eef5', 5),
    yz('5', 140, 145, 52, TUR), yz('x', 200, 142, 36, KOY), yz('[', 270, 145, 48, KOY), ok('▶', 330, 127, 50), yz(']', 390, 145, 48, KOY),
    yz('Kaç kez?', 140, 36, 24, TUR), cz(140, 48, 140, 76, TUR, 4), yz('Ne tekrar edecek?', 330, 218, 24, MAVI), cz(330, 194, 330, 166, MAVI, 4))
UC_ADIM = svg(500, 290, 'Yukarı yukarı sağa parçası üç kez; kısa hâli 3 x [ yukarı yukarı sağa ]',
    ''.join('<ellipse cx="%s" cy="66" rx="74" ry="40" fill="#fff4ec" stroke="%s" stroke-width="5"/>' % (88 + i * 162, TUR) + dizi('▲▲▶', 50 + i * 162, 66, 38, 29) + yz(str(i + 1), 88 + i * 162, 134, 25, TUR) for i in range(3)),
    cz(250, 150, 250, 172, GRI, 6), '<path d="M 250 190 L 239 170 L 261 170 Z" fill="%s"/>' % GRI,
    kutu(92, 204, 316, 74, YES, '#dcfce7', 5), yz('3 x [', 160, 253, 34, KOY), dizi('▲▲▶', 226, 242, 42, 34), yz(']', 354, 253, 34, KOY))
def yol(x0, y0, s, renk, ad):
    x, y, n = x0, y0, [(x0, y0)]
    for c in s:
        x += 44 * (c == '▶') - 44 * (c == '◀'); y += 44 * (c == '▼') - 44 * (c == '▲'); n.append((x, y))
    iz = ''.join(cz(a[0], a[1], b[0], b[1], renk, 7) for a, b in zip(n, n[1:]))
    izg = ''.join(cz(x0 - 22 + i * 44, y0 + 22, x0 - 22 + i * 44, y0 - 154, '#cbd5e1', 2) for i in range(5)) + ''.join(cz(x0 - 22, y0 + 22 - i * 44, x0 + 154, y0 + 22 - i * 44, '#cbd5e1', 2) for i in range(5))
    return izg + iz + '<circle cx="%s" cy="%s" r="11" fill="%s"/>' % (x0, y0, KOY) + '<circle cx="%s" cy="%s" r="13" fill="%s"/>' % (x, y, YES) + ad
SIRA = svg(520, 250, 'Aynı kareye giden iki ayrı yol: önce sağa, önce yukarı',
    yol(62, 174, '▶▲▶▲▶▲', MAVI, yz('3 x [', 86, 236, 24) + dizi('▶▲', 134, 228, 30, 24) + yz(']', 186, 236, 24)),
    yol(332, 174, '▲▶▲▶▲▶', TUR, yz('3 x [', 356, 236, 24) + dizi('▲▶', 404, 228, 30, 24, TUR) + yz(']', 456, 236, 24)))
FAYDA = svg(520, 230, 'Robot 5 adım yerine 8 adım atsın: döngüde yalnız sayı değişir',
    kutu(40, 28, 300, 72, KOY, '#fff', 4), yz('5 x [', 128, 77, 36, KOY), ok('▶', 206, 64, 38), yz(']', 246, 77, 36, KOY),
    cz(94, 98, 94, 124, TUR, 5), '<path d="M 94 142 L 83 122 L 105 122 Z" fill="%s"/>' % TUR,
    kutu(40, 146, 300, 72, YES, '#dcfce7', 5), yz('8 x [', 128, 195, 36, KOY), ok('▶', 206, 182, 38), yz(']', 246, 195, 36, KOY),
    yz('Yalnız sayı', 432, 118, 23, TUR), yz('değişti', 432, 146, 23, TUR))
def cocuk(x, kol, zip_=0, r=KOY):
    y = -zip_
    return ('<circle cx="%s" cy="%s" r="19" fill="#fff" stroke="%s" stroke-width="6"/>' % (x, 62 + y, r) + cz(x, 82 + y, x, 138 + y, r, 6)
            + ''.join(cz(x, 98 + y, x + a, 98 + b + y, r, 6) for a, b in kol) + cz(x, 138 + y, x - 20, 180 + y, r, 6) + cz(x, 138 + y, x + 20, 180 + y, r, 6))
OYUN = svg(520, 260, 'Zıplayan ve el çırpan çocuk, döngü oku ve 3 kez yazısı',
    cocuk(120, [(-34, -30), (34, -30)], 26), cz(88, 198, 152, 198, GRI, 4, 'stroke-dasharray="8 8"'), yz('zıpla', 120, 236, 24, MAVI),
    cocuk(290, [(30, 16), (-30, 16)]), cz(320, 114, 294, 122, KOY, 6), cz(260, 114, 286, 122, KOY, 6), yz('el çırp', 290, 236, 24, MAVI),
    cz(172, 120, 226, 120, GRI, 6), '<path d="M 244 120 L 224 109 L 224 131 Z" fill="%s"/>' % GRI,
    '<path d="M 392 150 A 46 46 0 1 1 446 158" fill="none" stroke="%s" stroke-width="8" stroke-linecap="round"/>' % TUR, '<path d="M 430 176 L 454 164 L 434 144 Z" fill="%s"/>' % TUR,
    yz('3', 420, 134, 46, TUR), yz('kez', 420, 236, 24, TUR))
KAGIT = svg(520, 220, 'Kâğıtta uzun dizinin yanına bırakılan doğru kart ve yeşil tik',
    kutu(14, 20, 492, 78, GRI, '#fff', 4), dizi('▶▶▶▶▶', 50, 59, 38, 29), kutu(258, 34, 194, 50, MAVI, '#f3e5f5', 4), yz('5 x [', 322, 69, 27), ok('▶', 374, 59, 27), yz(']', 404, 69, 27),
    '<circle cx="478" cy="59" r="18" fill="%s"/><path d="M 469 59 l 7 8 l 12 -16" fill="none" stroke="#fff" stroke-width="5"/>' % YES,
    kutu(14, 122, 492, 78, GRI, '#fff', 4), dizi('▼▼▼', 50, 161, 38, 29), kutu(258, 136, 194, 50, MAVI, '#f3e5f5', 4), yz('2 x [', 322, 171, 27), ok('▼', 374, 161, 27), yz(']', 404, 171, 27),
    '<circle cx="478" cy="161" r="18" fill="#dc2626"/><path d="M 470 153 l 16 16 M 486 153 l -16 16" fill="none" stroke="#fff" stroke-width="5"/>')

def okcuk(x1, y1, x2, y2, r=GRI, s=6):
    """Ucu dolu düz ok"""
    import math
    a = math.atan2(y2 - y1, x2 - x1); q = lambda d, b: (x2 + d * math.cos(a) - b * math.sin(a), y2 + d * math.sin(a) + b * math.cos(a))
    return cz(x1, y1, *['%.1f' % v for v in q(-14, 0)], r, s) + '<path d="M %.1f %.1f L %.1f %.1f L %.1f %.1f Z" fill="%s"/>' % (x2, y2, *q(-19, 10), *q(-19, -10), r)
def nota(x, y, r=MAVI, b=1): return '<g transform="translate(%s %s) scale(%s)"><ellipse cx="0" cy="0" rx="11" ry="8" fill="%s" transform="rotate(-18)"/><path d="M 10 -3 V -44 q 4 14 16 18" fill="none" stroke="%s" stroke-width="5" stroke-linecap="round"/></g>' % (x, y, b, r, r)
def tik(x, y): return '<circle cx="%s" cy="%s" r="18" fill="%s"/><path d="M %s %s l 7 8 l 12 -16" fill="none" stroke="#fff" stroke-width="5"/>' % (x, y, YES, x - 9, y)
def carpi(x, y): return '<circle cx="%s" cy="%s" r="18" fill="#dc2626"/><path d="M %s %s l 16 16 M %s %s l -16 16" fill="none" stroke="#fff" stroke-width="5"/>' % (x, y, x - 8, y - 8, x + 8, y - 8)

# ---- Oturum 14
MOR = '#7c3aed'
SARKI = svg(520, 230, 'Şarkının beş parçası; ikinci ve dördüncü parça aynı renkte ve üstünde soru işareti var',
    ''.join(kutu(12 + i * 101, 86, 92, 92, TUR if i % 2 else MAVI, '#fff4ec' if i % 2 else '#e6eef5', 5) + (yz('?', 58 + i * 101, 150, 50, TUR) if i % 2 else nota(50 + i * 101, 152)) for i in range(5)),
    ''.join('<path d="M %s 74 q 101 -84 202 0" fill="none" stroke="%s" stroke-width="5" stroke-dasharray="10 8"/>' % (159, TUR) for _ in (1,)), yz('aynı yer geri geldi', 260, 216, 23, TUR))
NAKARAT = svg(520, 250, 'Kıta 1, nakarat, kıta 2, nakarat, kıta 3, nakarat. Nakarat hep aynı.',
    ''.join(kutu(14, 12 + i * 78, 230, 62, MAVI, '#e6eef5', 4) + yz('%d. kıta' % (i + 1), 129, 52 + i * 78, 25, KOY) + okcuk(250, 43 + i * 78, 284, 43 + i * 78) + kutu(290, 12 + i * 78, 216, 62, TUR, '#fff4ec', 5) + yz('nakarat', 398, 52 + i * 78, 25, TUR) for i in range(3)))
DANS3 = svg(520, 230, 'Alkışlayan, ayağını vuran ve kendi etrafında dönen çocuk, aralarında oklar',
    cocuk(80, [(30, 16), (-30, 16)]), cz(110, 114, 84, 122, KOY, 6), cz(50, 114, 76, 122, KOY, 6), yz('alkış', 80, 222, 24, MAVI), okcuk(136, 116, 190, 116),
    '<g><circle cx="256" cy="62" r="19" fill="#fff" stroke="%s" stroke-width="6"/>' % KOY + cz(256, 82, 256, 138, KOY, 6) + cz(256, 98, 226, 120, KOY, 6) + cz(256, 98, 286, 120, KOY, 6) + cz(256, 138, 240, 182, KOY, 6) + cz(256, 138, 286, 150, KOY, 6) + cz(286, 150, 284, 178, KOY, 6) + cz(272, 190, 298, 190, TUR, 6) + '</g>', yz('ayak vur', 256, 222, 24, MAVI), okcuk(322, 116, 376, 116),
    cocuk(446, [(-30, 0), (30, 0)]), '<path d="M 404 160 A 44 14 0 1 0 488 160" fill="none" stroke="%s" stroke-width="6" stroke-linecap="round"/><path d="M 498 148 L 494 172 L 476 158 Z" fill="%s"/>' % (TUR, TUR), yz('dön', 446, 222, 24, MAVI))
ARTI = svg(520, 220, '2 x [ alkış, ayak vur ] sonra 3 x [ dön ]',
    kutu(10, 60, 268, 78, MAVI, '#e6eef5', 5), yz('2 x [ alkış, ayak vur ]', 144, 107, 20, KOY), yz('+', 303, 113, 44, TUR), kutu(328, 60, 182, 78, MOR, '#f3ecff', 5), yz('3 x [ dön ]', 419, 107, 20, KOY),
    yz('önce bu biter', 144, 38, 22, MAVI), yz('sonra bu başlar', 415, 38, 21, MOR), okcuk(60, 178, 470, 178, GRI, 5), yz('zaman', 260, 210, 20, GRI))
TOPLAM = svg(520, 256, '2 kere 2 eşittir 4, 3 kere 1 eşittir 3, toplam 7 hareket',
    kutu(10, 12, 500, 62, MAVI, '#e6eef5', 4), yz('2 x [ alkış, ayak vur ]', 26, 51, 23, KOY, a='start'), yz('2 x 2 = 4', 494, 51, 25, MAVI, a='end'),
    kutu(10, 90, 500, 62, MOR, '#f3ecff', 4), yz('3 x [ dön ]', 26, 129, 23, KOY, a='start'), yz('3 x 1 = 3', 494, 129, 25, MOR, a='end'),
    okcuk(260, 158, 260, 186), kutu(120, 190, 280, 56, YES, '#dcfce7', 5), yz('4 + 3 = 7 hareket', 260, 227, 25, KOY))
SAHNE = svg(520, 240, 'Sahnede dans eden iki çocuk, kod okuyan bir çocuk ve izleyen bir denetçi',
    '<path d="M 120 196 H 400" stroke="%s" stroke-width="10" stroke-linecap="round"/>' % TUR, cocuk(210, [(-32, -28), (32, -28)], 4), cocuk(310, [(-32, -28), (32, -28)], 4), nota(258, 44, MOR, .8),
    cocuk(54, [(26, 14), (-22, 24)]), kutu(66, 94, 34, 42, MAVI, '#e6eef5', 4), yz('okuyucu', 56, 226, 21, MAVI), cocuk(466, [(-24, 22), (24, 22)]), tik(466, 124), yz('denetçi', 464, 226, 21, YES), yz('dansçılar', 260, 228, 21, TUR))
SOZ = svg(520, 220, 'Solda dört satır “Hop hop!”, sağda tek satırlık döngü',
    kutu(10, 12, 176, 196, KOY, '#fff', 4), ''.join(yz('“Hop hop!”', 98, 50 + i * 45, 25, TUR) for i in range(4)), okcuk(200, 110, 246, 110),
    kutu(256, 62, 254, 96, YES, '#dcfce7', 5), yz('4 x [ söyle:', 383, 102, 25, KOY), yz('“Hop hop!” ]', 383, 138, 25, TUR))
KAGIT14A = svg(520, 220, 'Döngü kartı, iki hareket kartı ve toplam kutusu yan yana', kutu(8, 46, 504, 104, GRI, '#fff', 4),
    kutu(20, 66, 96, 64, '#2563eb', '#eff6ff', 5), yz('3 x', 68, 108, 30, '#2563eb'), kutu(126, 66, 108, 64, MOR, '#faf5ff', 5), yz('zıpla', 180, 107, 24, MOR), kutu(244, 66, 108, 64, MOR, '#faf5ff', 5), yz('alkış', 298, 107, 24, MOR), yz('6 kez', 408, 107, 25, KOY), tik(480, 98),
    yz('döngü', 68, 186, 22, '#2563eb'), yz('hareketler', 240, 186, 22, MOR), yz('3 x 2 = 6', 430, 186, 22, KOY))
KAGIT14B = svg(520, 210, 'Şarkının tekrar eden satırları tek döngü kartına dönüşüyor', kutu(10, 14, 200, 182, GRI, '#fff', 4),
    ''.join(cz(34, 42 + i * 42, 186, 42 + i * 42, TUR if i in (1, 2) else '#cbd5e1', 10) for i in range(4)), okcuk(222, 104, 268, 104), kutu(280, 62, 228, 84, '#f59e0b', '#fffde7', 5, 'stroke-dasharray="11 7"'), yz('? kez tekrar et', 394, 112, 24, '#92400e'))

# ---- Oturum 15
def bebek(x, y, b, r): return ('<g transform="translate(%s %s) scale(%s)"><path d="M -46 100 C -72 40 -44 14 -34 -6 A 38 38 0 1 1 34 -6 C 44 14 72 40 46 100 Z" fill="%s" stroke="#111" stroke-width="5"/><circle cx="0" cy="-26" r="24" fill="#fff" stroke="#111" stroke-width="4"/><circle cx="-8" cy="-28" r="3" fill="#111"/><circle cx="8" cy="-28" r="3" fill="#111"/><path d="M -7 -17 q 7 7 14 0" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="54" r="18" fill="#fff"/></g>' % (x, y, b, r))
MATRUSKA = svg(520, 250, 'Büyükten küçüğe iç içe giren üç bebek', bebek(100, 118, 1.15, TUR), bebek(280, 146, .86, MAVI), bebek(420, 170, .6, YES), okcuk(178, 214, 216, 214), okcuk(338, 214, 372, 214))
ICICE = svg(520, 240, 'Dış döngü kutusunun içinde iç döngü kutusu, onun içinde boya komutu',
    kutu(8, 8, 504, 224, TUR, '#fff4ec', 6), yz('3 kez tekrar et (satır)', 28, 46, 25, TUR, a='start'), kutu(44, 64, 440, 100, MAVI, '#e6eef5', 6), yz('3 kez tekrar et (kare)', 62, 100, 25, MAVI, a='start'), kutu(80, 112, 380, 42, KOY, '#fff', 4), yz('1 kare boya, sağa geç', 270, 141, 23, KOY),
    yz('alt satıra geç, en sola dön', 46, 204, 23, KOY, a='start'))
def saat():
    import math
    c = ''.join(cz(*['%.1f' % v for v in (150 + 92 * math.sin(i * math.pi / 6), 120 - 92 * math.cos(i * math.pi / 6), 150 + 102 * math.sin(i * math.pi / 6), 120 - 102 * math.cos(i * math.pi / 6))], KOY, 5) for i in range(12))
    return '<circle cx="150" cy="120" r="110" fill="#fff" stroke="%s" stroke-width="7"/>' % KOY + c + cz(150, 120, 196, 62, TUR, 10) + cz(150, 120, 150, 32, MAVI, 4) + '<circle cx="150" cy="120" r="8" fill="%s"/>' % KOY
SAAT = svg(520, 240, 'Saat: mavi saniye ibresi iç döngü, turuncu yelkovan dış döngü', saat(), cz(300, 78, 346, 78, MAVI, 5), yz('saniye ibresi', 360, 72, 22, MAVI, a='start'), yz('iç döngü', 360, 100, 22, KOY, a='start'), cz(300, 160, 346, 160, TUR, 10), yz('yelkovan', 360, 154, 22, TUR, a='start'), yz('dış döngü', 360, 182, 22, KOY, a='start'))
def izgara(x, y, n, b, dolu, yazi=None):
    return ''.join('<rect x="%s" y="%s" width="%s" height="%s" rx="6" fill="%s" stroke="%s" stroke-width="4"/>' % (x + j * b, y + i * b, b - 6, b - 6, '#fed7aa' if dolu(i, j) else '#fff', KOY) + (yz(yazi(i, j), x + j * b + b / 2 - 3, y + i * b + b / 2 + 5, 24, KOY) if yazi and yazi(i, j) else '') for i in range(n) for j in range(n))
SATIR = svg(520, 250, '3 x 3 kare; robot kareleri soldan sağa, satır satır 1’den 9’a kadar boyuyor',
    izgara(130, 14, 3, 76, lambda i, j: 1, lambda i, j: str(i * 3 + j + 1)), ''.join(okcuk(92, 48 + i * 76, 122, 48 + i * 76, MAVI) for i in range(3)), ''.join('<path d="M 368 %s h 46 v 38" fill="none" stroke="%s" stroke-width="5" stroke-dasharray="9 7"/>' % (48 + i * 76, TUR) + ok('▼', 414, 92 + i * 76, 22, TUR) for i in range(2)), yz('satır', 462, 82, 22, TUR), yz('sonu', 462, 108, 22, TUR))
UNUTTU = svg(520, 220, 'Robot satır sonunda en sola dönmeyi unuttu, ikinci satırda tahtanın dışında',
    izgara(40, 14, 3, 66, lambda i, j: i == 0), okcuk(60, 44, 256, 44, MAVI), ok('▼', 272, 78, 24, TUR), kutu(252, 94, 44, 38, KOY, '#fff', 5), '<circle cx="265" cy="110" r="4" fill="#111"/><circle cx="283" cy="110" r="4" fill="#111"/>', cz(266, 122, 282, 122, KOY, 3), carpi(330, 113), yz('Tahtanın', 420, 108, 23, '#dc2626'), yz('dışına çıktı!', 420, 136, 23, '#dc2626'), yz('En sola dönmedi.', 412, 188, 21, KOY))
KURAL = svg(520, 250, '3 x 3 kare, satır ve sütun numaraları; ilk iki satırda toplamı 4 olan kareler boyalı, son satır soru işaretli',
    ''.join(yz(str(j + 1), 88 + j * 66, 30, 24, MAVI) + yz(str(j + 1), 32, 82 + j * 66, 24, TUR) for j in range(3)), izgara(58, 42, 3, 66, lambda i, j: i < 2 and i + j == 2, lambda i, j: str(i + j + 2) if i < 2 else '?'), yz('Kural:', 388, 72, 24, KOY), yz('satır + sütun', 388, 108, 25, MAVI), yz('4 ise boya', 388, 142, 25, TUR), yz('değilse boş bırak', 388, 190, 22, GRI))
INSAN = svg(520, 240, 'Kodu okuyan programcı ve yerdeki 3 x 3 karede yürüyen robot çocuk',
    cocuk(70, [(30, 10), (-24, 24)]), kutu(92, 88, 40, 50, MAVI, '#e6eef5', 4), yz('programcı', 80, 226, 22, MAVI), izgara(250, 34, 3, 58, lambda i, j: i == 0 or (i == 1 and j == 0)), '<g transform="translate(270 24)">' + cocuk(66, [(28, 12), (-28, 12)]) + '</g>', yz('robot', 462, 130, 22, TUR))
KAGIT15A = svg(520, 220, 'Dıştan içe: satır döngüsü, kare döngüsü, iki komut, satır sonu', ''.join(kutu(x, y, w, 36, r, d, 4, 'stroke-dasharray="10 6"') + yz(t, x + w / 2, y + 25, 19, r) for x, y, w, r, d, t in (
    (10, 8, 310, TUR, '#fff4ec', 'dış döngü'), (30, 52, 290, MAVI, '#e6eef5', 'iç döngü'), (50, 96, 130, YES, '#dcfce7', '1. komut'), (190, 96, 130, YES, '#dcfce7', '2. komut'), (10, 140, 310, MOR, '#f3ecff', 'satır sonu'))), izgara(362, 20, 3, 48, lambda i, j: 1), yz('Boya ve say', 434, 194, 21, KOY))
KAGIT15B = svg(520, 200, 'Kodu izle, doğru deseni kes ve yapıştır', kutu(8, 20, 200, 150, GRI, '#fff', 4), ''.join(cz(30 + a, 50 + i * 30, 30 + a + w, 50 + i * 30, MAVI if i < 2 else '#94a3b8', 9) for i, (a, w) in enumerate(((0, 130), (16, 130), (32, 110), (32, 80)))), okcuk(222, 96, 264, 96), kutu(276, 20, 236, 150, '#0284c7', '#f0f9ff', 5, 'stroke-dasharray="11 7"'), yz('?', 394, 114, 54, '#0284c7'))

# ---- Oturum 16
def dortgen(x, y, w, h, r, d): return '<path d="M %s %s L %s %s L %s %s L %s %s Z" fill="%s" stroke="%s" stroke-width="5" stroke-linejoin="round"/>' % (x, y - h / 2, x + w / 2, y, x, y + h / 2, x - w / 2, y, d, r)
def hap(x, y, w, h, r, d): return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" stroke="%s" stroke-width="5"/>' % (x - w / 2, y - h / 2, w, h, h / 2, d, r)
ZAR = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)]}
def zar(x, y, n, b=54): return '<rect x="%s" y="%s" width="%s" height="%s" rx="10" fill="#fff" stroke="%s" stroke-width="5"/>' % (x - b / 2, y - b / 2, b, b, KOY) + ''.join('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (x + a * b * .26, y + c * b * .26, b * .09, KOY) for a, c in ZAR[n])
DONEM = svg(520, 250, 'Dört kutu: algoritma, hata bulma, koşul, döngü; ortada zar',
    ''.join(kutu(x, y, 200, 96, r, d, 5) + yz(t, x + 100, y + 58, 25, r) for x, y, r, d, t in ((10, 10, MAVI, '#e6eef5', 'algoritma'), (310, 10, '#dc2626', '#fef2f2', 'hata bulma'), (10, 144, TUR, '#fff4ec', 'koşul'), (310, 144, MOR, '#f3ecff', 'döngü'))), zar(260, 125, 5, 74))
SEKIL = svg(520, 260, 'Oval: başla ve bitir. Dikdörtgen: iş yap. Eşkenar dörtgen: eğer.',
    hap(130, 40, 210, 60, YES, '#dcfce7'), yz('Başla', 130, 49, 25), yz('başlat, bitir', 270, 48, 23, YES, a='start'), kutu(25, 92, 210, 60, MAVI, '#e6eef5', 5), yz('Zar at, ilerle', 130, 130, 24), yz('bir iş yap', 270, 130, 23, MAVI, a='start'),
    dortgen(130, 214, 226, 86, TUR, '#fff4ec'), yz('Kırmızı mı?', 130, 222, 22), yz('sor: evet, hayır', 270, 222, 23, TUR, a='start'))
def serit(n0, n, renk=None, x0=12, y=92, b=62): return ''.join('<rect x="%s" y="%s" width="%s" height="%s" rx="8" fill="%s" stroke="%s" stroke-width="4"/>' % (x0 + i * b, y, b - 6, b - 6, (renk or {}).get(n0 + i, '#fff'), KOY) + yz(str(n0 + i), x0 + i * b + b / 2 - 3, y + b / 2 + 5, 24, '#fff' if (renk or {}).get(n0 + i) else KOY) for i in range(n))
EGER = svg(520, 220, 'Kareli yol; 5. kare kırmızı, ok iki kare geriyi, 3. kareyi gösteriyor',
    serit(0, 8, {5: '#dc2626'}, 14), '<path d="M 352 84 Q 290 14 230 72" fill="none" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/><path d="M 219 84 L 246 72 L 226 56 Z" fill="#dc2626"/>', yz('2 geri', 292, 36, 24, '#dc2626'), yz('Eğer kırmızıdaysan 2 adım geri git.', 260, 194, 24, KOY))
DONKARE = svg(520, 220, 'Mor kare: 3 kez zar at ve ilerle. Zarlar 2, 1 ve 4.',
    kutu(12, 62, 96, 96, MOR, MOR, 5), yz('3 x', 60, 122, 34, '#fff'), okcuk(120, 110, 164, 110), ''.join(zar(212 + i * 92, 110, n, 66) for i, n in enumerate((2, 1, 4))), yz('3 kez tekrar et: zar at, ilerle', 260, 204, 24, MOR), yz('1. tur', 212, 58, 20, GRI), yz('2. tur', 304, 58, 20, GRI), yz('3. tur', 396, 58, 20, GRI))
AKIS = svg(520, 330, 'Akış şeması: başla, zar at ve ilerle, kırmızı mı, bitişe geldin mi, bitir',
    hap(170, 26, 150, 42, YES, '#dcfce7'), yz('Başla', 170, 34, 22), okcuk(170, 48, 170, 70, GRI, 4), kutu(80, 72, 180, 44, MAVI, '#e6eef5', 5), yz('Zar at, ilerle', 170, 101, 21), okcuk(170, 118, 170, 136, GRI, 4),
    dortgen(170, 172, 196, 70, TUR, '#fff4ec'), yz('Kırmızı mı?', 170, 179, 20), okcuk(270, 172, 338, 172, GRI, 4), yz('evet', 300, 162, 18, TUR), kutu(342, 150, 160, 44, '#dc2626', '#fef2f2', 5), yz('2 geri git', 422, 179, 21), okcuk(170, 208, 170, 226, GRI, 4), yz('hayır', 136, 226, 18, TUR),
    dortgen(170, 258, 196, 62, MOR, '#f3ecff'), yz('Bitiş mi?', 170, 265, 20), '<path d="M 72 258 H 30 V 94 H 60" fill="none" stroke="%s" stroke-width="4"/>' % GRI + ok('▶', 68, 94, 20, GRI), yz('hayır', 40, 284, 18, MOR), okcuk(270, 258, 338, 258, GRI, 4), yz('evet', 300, 248, 18, MOR), hap(422, 258, 150, 42, YES, '#dcfce7'), yz('Bitir', 422, 266, 22),
    '<path d="M 422 196 V 226 H 176" fill="none" stroke="%s" stroke-width="4" stroke-dasharray="8 6"/>' % GRI)
TAHTA16 = svg(520, 250, 'Kıvrılan kareli oyun yolu; kırmızı ve mor kareler, başlangıç ve bitiş',
    ''.join('<rect x="%s" y="%s" width="54" height="54" rx="8" fill="%s" stroke="%s" stroke-width="4"/>' % (x, y, {0: YES, 4: '#dc2626', 9: MOR, 13: '#dc2626', 19: YES}.get(i, '#fff'), KOY) for i, (x, y) in enumerate([(20 + j * 62, 180) for j in range(8)] + [(454, 118)] + [(454 - j * 62, 56) for j in range(8)] + [(20, -6 + 0 * j) for j in range(0)])),
    yz('Başla', 47, 214, 18, '#fff'), yz('EĞER', 295, 214, 17, '#fff'), yz('3 x', 481, 92, 21, '#fff'), yz('EĞER', 233, 90, 17, '#fff'), '<rect x="20" y="56" width="54" height="54" rx="8" fill="%s" stroke="%s" stroke-width="4"/>' % (YES, KOY), yz('Bitiş', 47, 90, 18, '#fff'), zar(150, 146, 3, 46), yz('Oyunun adı', 300, 28, 22, GRI))
NETLIK = svg(520, 210, 'Eksik kural: Geri git. Tam kural: Eğer kırmızıdaysan 2 adım geri git.', kutu(8, 16, 440, 74, '#dc2626', '#fef2f2', 5), yz('Geri git.', 228, 62, 26), carpi(484, 53), kutu(8, 116, 440, 78, YES, '#dcfce7', 5), yz('Eğer kırmızıdaysan', 228, 149, 24), yz('2 adım geri git.', 228, 179, 24), tik(484, 155))
KAGIT16A = svg(520, 250, 'Boş akış şeması kutuları ve kesilecek kartlar', ''.join(kutu(20, 8 + i * 48, 230, 34, r, '#fff', 4, 'stroke-dasharray="10 6"') + (ok('▼', 135, 50 + i * 48, 11, GRI) if i < 4 else '') for i, r in enumerate((YES, MAVI, TUR, MOR, YES))), okcuk(326, 124, 266, 124, KOY), ''.join('<g transform="rotate(%s 430 %s)">' % (a, 48 + i * 74) + kutu(350, 22 + i * 74, 150, 52, r, d, 5) + yz(t, 425, 55 + i * 74, 21, r) + '</g>' for i, (a, r, d, t) in enumerate(((-4, MAVI, '#e6eef5', 'Zar at'), (3, TUR, '#fff4ec', 'EĞER'), (-2, MOR, '#f3ecff', 'Döngü')))))
KEDI = svg(520, 260, 'Solda beş parça, sağda parçalardan yapılmış kedi', kutu(24, 24, 62, 62, '#1d4ed8', '#3b82f6', 4), '<path d="M 150 24 l 44 62 h -88 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="4"/><path d="M 46 124 l 24 40 h -48 Z" fill="#f59e0b" stroke="#b45309" stroke-width="4"/><path d="M 116 124 l 24 40 h -48 Z" fill="#10b981" stroke="#047857" stroke-width="4"/><path d="M 182 124 h 50 l -20 40 h -50 Z" fill="#8b5cf6" stroke="#6d28d9" stroke-width="4"/>', okcuk(252, 126, 304, 126),
    '<g transform="translate(336 22)"><path d="M 14 62 l 18 -30 l 18 30 Z" fill="#f59e0b" stroke="#b45309" stroke-width="4"/><path d="M 90 62 l 18 -30 l 18 30 Z" fill="#10b981" stroke="#047857" stroke-width="4"/><path d="M 70 28 l 62 74 h -124 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="4"/><path d="M 116 166 l 40 -48 l 14 22 l -40 48 Z" fill="#8b5cf6" stroke="#6d28d9" stroke-width="4"/><rect x="24" y="102" width="92" height="92" fill="#3b82f6" stroke="#1d4ed8" stroke-width="4"/></g>', yz('Sıra: 1, 2, 3, 4, 5', 122, 210, 23, KOY))

# ------------------------------------------------------------ sayfalar
S = {
 13: [
  dict(kind='acilis', title='Aynı komutu 10 kez yazar mısın?', lead='Robot 10 adım sağa gidecek. Tahtaya 10 kez “Sağa adım at” yazmak çok uzun sürer.', svg=UZUN_KISA, question='Bunu tek satırda nasıl yazarız?'),
  dict(kind='kavram', no=1, name='Tekrar Eden Parça', definition='Bir komut dizisinde hep aynı sırayla yeniden gelen parçadır.', svg=PARCA,
       examples=['▼ ▼ ▼ ▼ dizisinde tekrar eden parça: ▼', '▶ ▲ ▶ ▲ ▶ ▲ dizisinde tekrar eden parça: ▶ ▲'], ask='▲ ▲ ◀ ▲ ▲ ◀ dizisinde hangi parça tekrar ediyor?'),
  dict(kind='kavram', no=2, name='Döngü (Loop)', definition='Aynı komutları istediğimiz kadar tekrar ettiren kısa yazımdır.', svg=ANATOMI,
       examples=['5 x [ ▶ ] şöyle okunur: “Sağa gitmeyi 5 kez tekrar et.”', '2 x [ diş fırçala ]: her gün yaptığın bir döngü.'], ask='Okulda her gün tekrar ettiğin bir iş söyle.'),
  dict(kind='adim', kno='Nasıl yapılır?', title='Uzun Kodu 3 Adımda Kısalt', svg=UC_ADIM,
       steps=['Tekrar eden parçayı bul, daire içine al.', 'Kaç kez geldiğini say.', 'Önce sayıyı yaz, sonra parçayı köşeli ayracın içine koy.'], note='Kendini kontrol et: 3 kez 3 ok, 9 ok eder. Uzun kodda da 9 ok var.'),
  dict(kind='dene', ne='robot', kno='Deneyelim', title='Robotu Döngüyle Yürüt', ask='Sayıyı değiştir ama çalıştırma. Robot nerede durur?'),
  dict(kind='kavram', no=3, name='Ayracın İçinde Sıra Önemli', definition='Robot, ayracın içindeki komutları yazıldığı sırayla yapar, sonra başa döner.', svg=SIRA,
       examples=['3 x [ ▶ ▲ ] önce sağa gider.', '3 x [ ▲ ▶ ] önce yukarı gider.'], ask='İki robot da aynı kareye vardı. Öyleyse farkları ne?'),
  dict(kind='kavram', no=4, name='Döngü Neden İşe Yarar?', definition='Kod kısalır, hata azalır, değiştirmek kolaylaşır.', svg=FAYDA,
       examples=['100 komut yazmak yerine 1 satır yazarsın.', 'Kısa kod, bilgisayarın hafızasında daha az yer tutar.'], ask='Robot 8 yerine 12 adım atsın istersek neyi değiştiririz?'),
  dict(kind='adim', kno='Sınıf oyunu', title='Beden Eğitimi Döngüsü', svg=OYUN,
       steps=['Ayağa kalk, sıranın yanında dur.', '3 x [ zıpla, el çırp ]', '5 x [ eğil, kalk ]', 'Her turu yüksek sesle say, tam sayıda dur.', 'Kurada çıkan arkadaşın yeni bir döngü söylesin.'], note='Zıplamak istemeyen, masaya vurarak da yapabilir.'),
  dict(kind='soru', kno='Birlikte çözelim', title='Bu Kodu Nasıl Kısaltırız?',
       sorular=[('▶ ▶ ▶ ▶ ▶ ▶ ▶', '7 x [ ▶ ]', 'Tek ok, 7 kez.'), ('▲ ◀ ▲ ◀ ▲ ◀ ▲ ◀ ▲ ◀', '5 x [ ▲ ◀ ]', 'İki oklu parça, 5 kez.'), ('▼ ▼ ▶ ▼ ▼ ▶', '2 x [ ▼ ▼ ▶ ]', 'Üç oklu parça, 2 kez.')], note='Önce parmak kaldır, sonra cevabı aç.'),
  dict(kind='adim', kno='Görev', title='Çalışma Kâğıdı: Kod Sıkıştırma', svg=KAGIT, kagit='13-1',
       steps=['Uzun diziye bak, tekrar eden parçayı kalemle daire içine al.', 'Kaç kez geldiğini say.', 'Doğru kartı kes, satırın yanına bırak.', '✗ çıkarsa ipucunu oku, başka kart dene.', 'Bitince “Öğretmenime ver”e bas.'], note='Yedek kart şaşırtmacadır, dikkat et.'),
  dict(kind='kontrol', items=['Uzun dizide tekrar eden parçayı bulabiliyorum.', '4 x [ ▲ ] kodunu okuyabiliyorum.', 'Uzun bir ok dizisini döngüyle yazabiliyorum.', 'Döngünün neden işe yaradığını söyleyebiliyorum.'],
       extra='Erken bitirdiysen kâğıdın boş yerine kendi döngünü yaz, robotun yolunu çiz.'),
  dict(kind='gunluk', ad='Günün sorusu', question='Evde her gün tekrar ettiğin bir işi döngüyle nasıl yazarsın?', closing='Ödev: Tekrar ettiğin 3 işi döngü gibi yaz. Örnek: 2 x [ diş fırçala ].'),
 ],
 14: [
  dict(kind='acilis', title='Şarkıda hep geri gelen yer neresi?', lead='Şarkının bazı yerleri değişir, bir yeri hep aynı kalır. Herkes orayı birlikte söyler.', svg=SARKI, question='Bu tekrar sana geçen haftadan neyi hatırlatıyor?'),
  dict(kind='kavram', no=1, name='Nakarat', definition='Şarkıda aynı sözlerle yeniden gelen bölümdür. Müziğin döngüsüdür.', svg=NAKARAT,
       examples=['Kıtanın sözü değişir, nakarat aynı kalır.', 'Şarkıda 3 kez geliyorsa döngüsü 3 kez döner.'], ask='Bildiğin bir şarkının nakaratı kaç kez geliyor?'),
  dict(kind='kavram', no=2, name='Dans da Bir Algoritmadır', definition='Hareketler belli bir sırayla yapılır. Sıra bozulursa dans da bozulur.', svg=DANS3,
       examples=['2 x [ alkış, ayak vur ]: bu ikiliyi 2 kez yap.', 'Ayracın içi bitince yeniden başına dönersin.'], ask='[ alkış, ayak vur ] ile [ ayak vur, alkış ] aynı dans mı?'),
  dict(kind='kavram', no=3, name='Döngüden Sonra Döngü', definition='Artı işareti burada “sonra” demektir. İlk döngü biter, ikincisi başlar.', svg=ARTI,
       examples=['Önce 2 kez alkış ve ayak vur.', 'Ardından 3 kez kendi etrafında dön.'], ask='İki döngünün yerini değiştirsek dans nasıl olurdu?'),
  dict(kind='dene', ne='dans', kno='Deneyelim', title='Dansı Kodla, Çocuk Oynasın', ask='Çalıştırmadan söyle: çocuk toplam kaç hareket yapacak?'),
  dict(kind='adim', kno='Nasıl yapılır?', title='Toplam Hareketi Hesapla', svg=TOPLAM,
       steps=['Ayracın içindeki hareketleri say.', 'Döngünün sayısıyla çarp.', 'İki döngü varsa sonuçları topla.'], note='Çalışma kâğıdında her bölümün toplamını ayrı yazacaksın.'),
  dict(kind='adim', kno='Sınıf oyunu', title='Algoritmik Dans', svg=SAHNE,
       steps=['Dört gruba ayrılın.', 'Üç hareket ve iki döngü seçin.', 'Dansınızı prova edin.', 'Sahnede oynayın, biri kodu okusun.', 'İzleyenler baksın: Sayı tuttu mu? Sıra doğru mu?'], note='Sahneye çıkmak istemeyen kod okuyucu ya da denetçi olur.'),
  dict(kind='kavram', no=4, name='Tekrar Eden Sözü Kısalt', definition='Art arda gelen aynı sözü bir kez yaz, başına kaç kez söyleneceğini koy.', svg=SOZ,
       examples=['Uzun hâli 4 satır, kısa hâli 1 satır.', 'Söz de sayı da değişmez, yalnız yazımı kısalır.'], ask='“Hop hop!” 6 kez söylenecekse neyi değiştiririz?'),
  dict(kind='soru', kno='Birlikte çözelim', title='Bu Dansı Nasıl Kodlarız?',
       sorular=[('alkış, zıpla, alkış, zıpla, alkış, zıpla', '3 x [ alkış, zıpla ]', '3 x 2 = 6 hareket.'), ('dön, dön, dön, dön', '4 x [ dön ]', '4 x 1 = 4 hareket.'), ('alkış, alkış, zıpla, zıpla, zıpla', '2 x [ alkış ] + 3 x [ zıpla ]', 'İki ayrı döngü, 5 hareket.')], note='Önce ayağa kalkıp dansı yap, sonra cevabı aç.'),
  dict(kind='adim', kno='1. görev', title='Çalışma Kâğıdı: Algoritmik Dans', svg=KAGIT14A, kagit='14-1',
       steps=['Mavi kartlardan döngünü seç, yapıştır.', 'Mor kartlardan hareketlerini seç, yapıştır.', 'Toplam hareketi hesapla, boşluğa yaz.', '✗ çıkarsa ipucunu oku, düzelt.', 'Dansını grubunla oyna.'], note='Kartları sen seçersin. Kâğıt, kart türünü ve toplamı kontrol eder.'),
  dict(kind='adim', kno='2. görev', title='Çalışma Kâğıdı: Şarkı Sözü Kodlama', svg=KAGIT14B, kagit='14-2',
       steps=['Şarkının iki kısmını oku.', 'Art arda tekrar eden satırları bul, say.', 'Doğru döngü bloğunu kes, 3. adıma yapıştır.', 'Bitince “Öğretmenime ver”e bas.'], note='Joker bloklar şaşırtmacadır.'),
  dict(kind='kontrol', items=['Nakaratın neden döngü olduğunu söyleyebiliyorum.', '2 x [ alkış, zıpla ] dansını yapabiliyorum.', 'Dansımda kaç hareket olduğunu hesaplayabiliyorum.', 'Tekrar eden sözü döngüyle kısaltabiliyorum.'],
       extra='Erken bitirdiysen iki döngülü bir dans daha yaz, sıra arkadaşın oynasın.'),
  dict(kind='gunluk', ad='Günün sorusu', question='Müzik ile kod yazmak hangi konuda birbirine benziyor?', closing='Ödev: Sevdiğin bir şarkının nakaratını bul. Şarkıda kaç kez tekrar ediyor?'),
 ],
 15: [
  dict(kind='acilis', title='Bebeğin içinden bebek çıkarsa?', lead='Matruşkayı açarsın, içinden daha küçüğü çıkar. Onu da açarsın, bir tane daha!', svg=MATRUSKA, question='Döngünün içine de döngü koyabilir miyiz?'),
  dict(kind='kavram', no=1, name='Dış Döngü, İç Döngü', definition='Dış döngü bir tur atarken iç döngü baştan sona çalışır.', svg=ICICE,
       examples=['Dış döngü satırları sayar.', 'İç döngü o satırdaki kareleri sayar.'], ask='Dış döngü 3 tur atarsa iç döngü kaç kez baştan başlar?'),
  dict(kind='kavram', no=2, name='Saat Gibi Çalışır', definition='Saniye ibresi tam bir tur dönünce yelkovan bir dakika ilerler.', svg=SAAT,
       examples=['Saniye ibresi iç döngüdür: hızlı, 60 adım.', 'Yelkovan dış döngüdür: yavaş, 1 adım.'], ask='Yelkovan 2 dakika ilerleyince saniye ibresi kaç tur döner?'),
  dict(kind='adim', kno='Nasıl çalışır?', title='Robot Tahtayı Satır Satır Boyar', svg=SATIR,
       steps=['Bir kare boya, sağa geç. Bunu 3 kez yap.', 'Satır bitti: alt satıra geç, en sola dön.', 'Hepsini 3 satır için tekrar et.'], note='3 satır, her satırda 3 kare: 3 x 3 = 9 kare boyanır.'),
  dict(kind='dene', ne='izgara', kno='Deneyelim', title='Boyama Robotunu Çalıştır', ask='Sayıları değiştir ama çalıştırma. Kaç kare boyanır?'),
  dict(kind='kavram', no=3, name='Unutulan Adım: En Sola Dön', definition='Robot satır sonunda başa dönmezse tahtanın dışına çıkar.', svg=UNUTTU,
       examples=['Bu adım iç döngünün dışındadır.', 'Ama dış döngünün içindedir: her satırda 1 kez çalışır.'], ask='Bu adımı iç döngünün içine yazsaydık ne olurdu?'),
  dict(kind='adim', kno='Sınıf oyunu', title='İnsansı Robot', svg=INSAN,
       steps=['Yere ya da tahtaya 3 x 3 kare çizin.', 'Biri robot, biri programcı olsun.', 'Programcı kodu satır satır okusun.', 'Robot yalnız duyduğunu yapsın.', 'Robot şaşırırsa hatayı birlikte bulun.'], note='Her turda robot ve programcı değişsin.'),
  dict(kind='kavram', no=4, name='Kuraldan Desen Çıkar', definition='Her karenin satır ve sütun numarasına bakar, kurala göre boyarsın.', svg=KURAL,
       examples=['1. satır, 3. sütun: 1 + 3 = 4. Boya.', '1. satır, 1. sütun: 1 + 1 = 2. Boş bırak.'], ask='3. satır, 1. sütun boyanır mı? Neden?'),
  dict(kind='soru', kno='Birlikte çözelim', title='Kaç Kez Yapılır?',
       sorular=[('2 x [ 4 x [ boya ] ]', '8 kare', '2 satır, her satırda 4 kare.'), ('5 x [ 2 x [ zıpla ] ]', '10 zıplama', '5 tur, her turda 2 zıplama.'), ('3 x [ 2 x [ alkış ], dön ]', '6 alkış, 3 dönüş', 'Dön, iç döngünün dışında: her turda 1 kez.')], note='İpucu: önce iç döngüyü bitir, sonra dış döngünün sayısıyla çarp.'),
  dict(kind='adim', kno='1. görev', title='Çalışma Kâğıdı: Süper Robot', svg=KAGIT15A, kagit='15-1',
       steps=['Döngü kartlarını dıştan içe doğru yapıştır.', 'İçteki iki komutu sırayla koy.', 'Robot gibi ilerle, kareleri boya.', 'Toplam kaç kare boyandığını yaz.'], note='Bir kart kullanılmayacak, dikkat et.'),
  dict(kind='adim', kno='2. görev', title='Çalışma Kâğıdı: Matris Desenleri', svg=KAGIT15B, kagit='15-2',
       steps=['EĞER satırındaki kuralı oku.', 'İlk satırdaki dört kareyi tek tek dene.', 'Bu satırı desenlerle karşılaştır.', 'Doğru deseni kes, görevin altına yapıştır.', 'Bitince “Öğretmenime ver”e bas.'], note='VEYA: ikisinden biri doğruysa boyanır.'),
  dict(kind='kontrol', items=['Dış döngüyle iç döngüyü ayırt edebiliyorum.', 'Dış döngünün her turunda iç döngünün baştan çalıştığını biliyorum.', '3 x [ 5 x [ boya ] ] kaç kare eder, bulabiliyorum.', 'Satır ve sütun kuralından deseni bulabiliyorum.'],
       extra='Erken bitirdiysen kendi 4 x 4 desenini boya, kuralını yanına yaz.'),
  dict(kind='gunluk', ad='Günün sorusu', question='Evde ya da okulda iç içe iki döngü bul. Hangisi dış, hangisi iç döngü?', closing='Ödev: Kareli deftere 4 x 4 satranç deseni boya. Kuralını bir cümleyle yaz.'),
 ],
 16: [
  dict(kind='acilis', title='Bu dönem neler öğrendik?', lead='Algoritma, hata bulma, koşul, akış şeması ve döngü. Bugün hepsi tek bir oyunda buluşacak.', svg=DONEM, question='Kendi masaüstü oyununu yapsan ilk kuralı ne olurdu?'),
  dict(kind='soru', kno='Hatırlayalım', title='Bu Neydi?',
       sorular=[('Bir işi bitirmek için izlenen sıralı adımlar', 'Algoritma', 'Sıra bozulursa sonuç da bozulur.'), ('Koddaki yanlışı bulup düzeltmek', 'Hata ayıklama', 'Hataya “bug” deriz.'), ('Eğer yağmur yağıyorsa şemsiye al', 'Koşul', 'Cevap evetse yapılır, hayırsa yapılmaz.')], note='Her soruyu kurada çıkan öğrenci cevaplasın.'),
  dict(kind='kavram', no=1, name='Akış Şemasının Şekilleri', definition='Şekle bakınca o adımda ne yapılacağını anlarsın.', svg=SEKIL,
       examples=['Oklar sırayı gösterir.', 'Eşkenar dörtgenden iki ok çıkar: evet ve hayır.'], ask='“Bitişe geldin mi?” hangi şeklin içine yazılır?'),
  dict(kind='kavram', no=2, name='EĞER Karesi', definition='Piyon o kareye gelince bir kural çalışır.', svg=EGER,
       examples=['Koşul: kırmızı karede misin?', 'Evet ise 2 adım geri git. Hayır ise yerinde kal.'], ask='7. kare kırmızı olsaydı piyon kaçıncı kareye dönerdi?'),
  dict(kind='kavram', no=3, name='Döngü Karesi', definition='Piyonu o kareye gelen, aynı işi birkaç kez yapar.', svg=DONKARE,
       examples=['Uzun hâli: zar at, zar at, zar at.', 'Kısa hâli: 3 kez tekrar et: zar at.'], ask='Zarlar 2, 1 ve 4 geldi. Piyon toplam kaç kare gitti?'),
  dict(kind='dene', ne='oyun', kno='Deneyelim', title='Örnek Oyunu Oyna', ask='Piyon kırmızıya gelirse akışın hangi kutusu çalışır?'),
  dict(kind='adim', kno='Kural yaz', title='Oyunun Akış Şeması', svg=AKIS,
       steps=['Başla: piyonları ilk kareye koy.', 'Zar at, zar kadar ilerle.', 'Kırmızıdaysan 2 adım geri git.', 'Bitişe gelmediysen yeniden zar at.', 'Bitişe ilk gelen kazanır.'], note='Parmağınla okları izle, oyunu bir tur oyna.'),
  dict(kind='adim', kno='Grup projesi', title='Kendi Masaüstü Oyununu Yap', svg=TAHTA16,
       steps=['Üçer kişilik grup kurun, oyununuza ad verin.', 'A3 kartona kareli yol çizin.', 'En az 2 EĞER karesi, 1 döngü karesi koyun.', 'Kuralları akış şemasına dizin.', 'Başka grupla değiştirip oynayın.'], note='Süreler: tasarım 30 dakika, akış şeması 10 dakika, oynama 15 dakika.'),
  dict(kind='kavram', no=4, name='İyi Kural Soru Sordurmaz', definition='Ne zaman, ne yapılacak, kaç kez? Üçü de kuralda yazmalı.', svg=NETLIK,
       examples=['“Geri git” eksik: Ne zaman? Kaç adım?', 'Bilgisayar gibi düşün: yalnız yazanı yap.'], ask='“Bir tur bekle” kuralında eksik olan ne?'),
  dict(kind='adim', kno='1. görev', title='Çalışma Kâğıdı: Oyununu Kodla', svg=KAGIT16A, kagit='16-1',
       steps=['Kartları oku: hangisi iş, hangisi koşul, hangisi döngü?', 'Akış şemasına yukarıdan aşağıya yapıştır.', 'Boş yere oyununun yolunu çiz.', '✗ çıkarsa ipucunu oku, düzelt.', 'Bitince “Öğretmenime ver”e bas.'], note='İki EĞER kartı var. Oyununa uyan birini seç.'),
  dict(kind='adim', kno='2. görev', title='Çalışma Kâğıdı: Hayvanlar Tangramı', svg=KEDI, kagit='16-2',
       steps=['Kareyi sağdaki alana koy: gövde.', 'Büyük üçgeni üstüne koy: kafa.', 'İki küçük üçgeni kafanın köşelerine koy: kulaklar.', 'Paralelkenarı yana koy: kuyruk.'], note='Parçaya dokun, altta çıkan düğmelerle döndür ve büyüt.'),
  dict(kind='kontrol', items=['Akış şemasının şekillerini tanıyorum.', 'Oyunum için EĞER kuralı yazabiliyorum.', 'Oyunuma döngü koyabiliyorum.', 'Arkadaşımın kuralını okuyup oynayabiliyorum.'],
       extra='Erken bitirdiysen tangram parçalarıyla başka bir hayvan yap.'),
  dict(kind='gunluk', ad='Günün sorusu', question='Bu dönem en çok hangi konuyu sevdin? Neden?', closing='Ödev: Oyununu evde birine oynat. Hangi kuralı anlamadı? Düzelt.'),
 ],
}

def sayfa(s, slide_html):
    e = html.escape
    if s['kind'] == 'adim':
        dg = '<a class="btn primary drt-kagit" data-kagit="%s">Kâğıdı aç</a>' % s['kagit'] if s.get('kagit') else ''
        h = '<div class="sl sl-gorev"><span class="kno">%s</span><h2>%s</h2><div class="krow"><ol class="steps">%s</ol><div class="art">%s</div></div><p class="note">%s</p>%s</div>' % (
            e(s['kno']), e(s['title']), ''.join('<li>%s</li>' % e(x) for x in s['steps']), s['svg'], e(s['note']), dg)
    elif s['kind'] == 'dene':
        h = '<div class="sl sl-dene"><span class="kno">%s</span><h2>%s</h2><div class="dng" data-dene="%s"></div><p class="hand"><b>Parmak kaldır:</b> %s</p></div>' % (e(s['kno']), e(s['title']), e(s['ne']), e(s['ask']))
    elif s['kind'] == 'soru':
        h = '<div class="sl sl-soru"><span class="kno">%s</span><h2>%s</h2><ol class="drt-soru">%s</ol><p class="note">%s</p></div>' % (e(s['kno']), e(s['title']),
            ''.join('<li><span class="drt-uz">%s</span><button type="button" class="btn" data-cevap>Cevabı göster</button><span class="drt-cv" hidden><b>%s</b><small>%s</small></span></li>' % tuple(e(x) for x in q) for q in s['sorular']), e(s['note']))
    else: h = slide_html(s)
    if s['kind'] == 'kontrol': h = re.sub(r'<li>(<span class="box"></span>)(.*?)</li>', r'<li>\1<span>\2</span></li>', h, flags=re.S)  # li esnek kutu, yazısı tek parça kalsın
    return okla(h)

# Öğrencinin konu sayfasındaki kutunun yazısı (ders.html DA_SUNUM)
TANIT = {13: 'Döngü nedir, nasıl yazılır? Sayfaları sırayla çevir, robotu kendin yürüt. Sonra çalışma kâğıdına geç.',
 14: 'Nakarat neden bir döngüdür? Sayfaları çevir, dansı kodla, çocuk oynasın. Sonra çalışma kâğıtlarına geç.',
 15: 'Döngünün içine döngü konur mu? Sayfaları çevir, boyama robotunu çalıştır. Sonra çalışma kâğıtlarına geç.',
 16: 'Dönemin konuları tek oyunda. Örnek oyunu oyna, kuralların nasıl yazıldığını gör. Sonra çalışma kâğıtlarına geç.'}
def tanit(): return {'ozelislemvealgoritma-%d' % n: TANIT[n] for n in S}

def uret(slide_html): return {str(n): [sayfa(s, slide_html) for s in l] for n, l in S.items()}
