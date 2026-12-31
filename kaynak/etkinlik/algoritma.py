"""4. sınıf İşlem ve Algoritma etkinlik kitapçığı -> ekranda yapılan çalışma kâğıtları.
algoritma_olcu.json: kitapçıktaki kutuların (k), boşlukların (u: ____  c: [ ]) ve sözcüklerin (w) yerleri, pt.
Bu dosya her kâğıtta neyin ne olduğunu söyler: K kesilecek kart, Y yapıştırma yeri, T yazı, M işaret kutusu, P boyanacak kare,
L çizgiyle eşleştirme, R yön komutuyla gidilen harita. Sayı = k[...] sırası. Çıktı: js/etkinlik/algoritma.json (uret.py)."""
import json, os
O = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'algoritma_olcu.json')))
KAGIT = []

class S:
    def __init__(s, kod, oturum, ad, sayfa, ipucu='', alt=None):
        s.kod, s.o, s.ad, s.ipucu = kod, oturum, ad, ipucu
        s.sayfa = sayfa if isinstance(sayfa, list) else [sayfa]
        s.K, s.Y, s.T, s.M, s.P, s.L, s.R, s.E = [], [], [], [], [], [], [], []
        s.ki, s.yi, s.pi, s.ozel, s.cok, s.an = {}, {}, {}, None, 0, None
        s.boy, s.kay = [], []
        t = 0
        for i, p in enumerate(s.sayfa):  # sayfanın altındaki boşluk kırpılır
            v = O[str(p)]; b = max([x[1] + x[3] for x in v['w']] + [x[1] + x[3] for x in v['k'] if x[3] < 80])
            h = min(842, (alt if alt and i == len(s.sayfa) - 1 else b + 16)); s.boy.append(round(h, 1)); s.kay.append(t); t += h
        s.h = round(t, 1); KAGIT.append(s)
    def r(s, a, n=0):  # başvuruyu dikdörtgene çevir
        p = O[str(s.sayfa[n])]
        if isinstance(a, (tuple, list)): x, y, w, h = a
        elif isinstance(a, int): x, y, w, h = p['k'][a]
        else:
            x, y, w, h = p[a[0]][int(a[1:])]
        return [round(x, 1), round(y + s.kay[n], 1), round(w, 1), round(h, 1)]
    def yazi(s, a, n=0):
        x, y, w, h = O[str(s.sayfa[n])]['k'][a] if isinstance(a, int) else a
        t = [q for q in O[str(s.sayfa[n])]['w'] if x - 1 <= q[0] + q[2] / 2 <= x + w + 1 and y - 1 <= q[1] + q[3] / 2 <= y + h + 1]
        return ' '.join(q[4] for q in t).replace('OOMUZ', 'OMUZ').replace('ETRAFINDADÖN', 'ETRAFINDA DÖN')  # baskı hatası, resimde duzelt.py düzeltir
    def k(s, *a, n=0, tip='', ad=None, sek=None):
        for i in a:
            s.ki[i] = len(s.K); s.K.append(s.r(i, n) + [ad or s.yazi(i, n), tip, sek or ''])
        return s
    def y(s, a, cv=None, n=0, tip='', ek=''):  # cv: kabul edilen kartlar
        s.yi[a] = len(s.Y); s.Y.append(s.r(a, n) + [[s.ki[c] for c in cv] if cv else 0, tip, ek]); return s
    def ys(s, a, cv=None, tip=''):
        for i, q in enumerate(a): s.y(q, cv[i] if cv else None, tip=tip)
        return s
    def t(s, a, cv=None, n=0, tur=''):  # tur: ad | tarih | '' ; cv: doğru yazılar, '=n' son sayı, '~a,b' içinde geçer
        x, y, w, h = s.r(a, n)
        if isinstance(a, str):
            if a[0] == 'c': x, w = x + 2, w - 4
            y, h = y - 1.5, max(h + 3, 11)
        elif isinstance(a, int): x, y, w, h = x + 1.5, y + 1.2, w - 3, h - 2.4
        s.T.append([round(x, 1), round(y, 1), round(w, 1), round(h, 1), [cv] if isinstance(cv, (str, int)) else (cv or 0), tur]); return s
    def ts(s, a, cv=None, n=0):
        for i, q in enumerate(a): s.t(q, cv[i] if cv else None, n)
        return s
    def bas(s, tarih=(), ad='u0', diger=()):  # üstteki ad, sınıf, tarih boşlukları
        if ad is not None: s.t(ad, tur='ad')
        for d in diger: s.t(d)
        for d, tr in zip(tarih, ('gun', 'ay', 'yil')): s.t(d, tur=tr)
        return s
    def bas3(s, b, bic='AAY', tur=('ad', '', 'tarih')):  # ad / sınıf / tarih: A altındaki noktalar, Y yanındaki noktalar
        x0, y0, w0, h0 = O[str(s.sayfa[0])]['k'][b]
        W = sorted([q for q in O[str(s.sayfa[0])]['w'] if x0 <= q[0] <= x0 + w0 and y0 <= q[1] + q[3] / 2 <= y0 + h0], key=lambda q: q[0])
        E = []
        for q in W:
            if E and q[0] - (E[-1][0] + E[-1][2]) < 7: E[-1][2] = q[0] + q[2] - E[-1][0]
            else: E.append(list(q[:4]))
        for q, m, tu in zip(E, bic, tur):
            if m == 'A': s.T.append([round(q[0], 1), round(q[1] + q[3] + .5, 1), 122, 12.5, 0, tu])
            else: s.T.append([round(q[0] + q[2] + 3, 1), round(q[1], 1), round(min(122 if len(bic) and bic[0] != 'Y' else 146, x0 + w0 - q[0] - q[2] - 6), 1), 13, 0, tu])
        return s
    def m(s, a, dogru=None, n=0):  # bir seçenek kümesi; dogru: doğru olanın sırası
        g = 1 + max([q[4] for q in s.M] or [0])
        for i, q in enumerate(a):
            x, y, w, h = s.r(q, n)
            if isinstance(q, str): b = 11; x, y, w, h = x + w / 2 - b / 2, y + h / 2 - b / 2, b, b
            elif isinstance(q, int) and w < 14: x, y, w, h = x - 1.5, y - 1.5, w + 3, h + 3
            s.M.append([round(x, 1), round(y, 1), round(w, 1), round(h, 1), g, 0 if dogru is None else (1 if i == dogru else -1)])
        return s
    def p(s, a, cv=None):  # boyanacak kareler; cv: '01..' beklenen siyahlar
        g = 1 + max([q[4] for q in s.P] or [0])
        for i, q in enumerate(a): s.pi[q] = len(s.P); s.P.append(s.r(q) + [g, 0 if cv is None else (1 if cv[i] == '1' else -1)])
        return s
    def l(s, *c):  # çizgiyle eşleştir
        for a, b in c: s.L.append([s.r(a), s.r(b)])
        return s
    def yol(s, h, sut, bas, hedef, duvar, yer, puan=None, donus=False):
        K = {}
        for i, q in enumerate(s.K):
            a = q[4].upper()
            if any(z in a for z in ('YAKIT', 'HIZLI', 'NOKTASI', 'ENGEL')): continue
            if donus: c = 'R' if 'SAĞA' in a else 'L' if 'SOLA' in a else 'F' if 'İLERİ' in a else 'B' if 'GERİ' in a else ''
            else: c = 'r' if 'SAĞA' in a else 'l' if 'SOLA' in a else 'u' if 'İLERİ' in a or 'YUKARI' in a else 'd' if 'GERİ' in a or 'AŞAĞI' in a else ''
            if c: K[i] = c
        s.R.append(dict(h=[s.r(q) for q in h], s=sut, b=bas, z=hedef, d=duvar, y=[s.yi[q] for q in yer], k=K, **({'p': puan} if puan else {}))); return s

R = lambda a, b: list(range(a, b + 1))
YON = 'Kartı kes, sıradaki kutuya yapıştır. Bitince “Çalıştır” ile piyonu yürüt.'

# ---- I. dönem
a = S('1-1', 1, 'Karışık Hayatlar: Sandviç Kartları', 1, 'Kartları kes, alttaki masaya 1’den 6’ya doğru sırayla diz.', alt=820)
a.k(5, 6, 16, 17, 27, 28)
for i, c in enumerate((6, 17, 27, 28, 5, 16)): a.y((40 + i * 87, 702, 82, 66), [c], ek=f'{i + 1}')
a = S('1-2', 1, 'Kes, Çiz, Yapıştır: Tohumdan Fidana', 2, 'Önce kalemle kartların içine çiz, sonra kartı kes ve sıradaki kutuya yapıştır.')
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).k(23, 24, 25, 26).ys((8, 9, 10, 11), [[23], [24], [25], [26]]).ts(('c0', 'c1', 'c2', 'c3'), '1234')
a = S('1-3', 1, 'Görsel Algoritma Çizimi', 3, 'Kutulara kalemle çiz. Adım numarasını ve ne olduğunu yaz.')
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).ts(('u5', 'u6', 'u7', 'u8'), '1234').ts((12, 13, 22, 23))
a = S('2-1', 2, 'Robotu Doğru Çalıştır!', 4, 'Kartların içine çiz, kes ve komut kutularına sırayla yapıştır.')
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).k(22, 23, 24, 25).ys((8, 9, 10, 11), [[22], [23], [24], [25]]).ts(('c0', 'c1', 'c2', 'c3'), '1234')
a = S('3-1', 3, 'Bug Avcısı: Robotu Kurtar!', 5, 'Hatalı adımı kırmızı kalemle çiz, doğru bloğu kesip üstüne yapıştır.')
a.bas(('u1', 'u2', 'u3')).k(18, 19, 20, 21).y((152, 344, 240, 36), [19])
a = S('3-2', 3, 'Dedektif Görevde: Kek Kaosu', 6, 'Kartları kes, doğru sıraya yapıştır. Yanına notunu yaz.')
a.bas(('u1', 'u2', 'u3'), diger=('u4', 'u5')).k(36, 37, 38, 40, 41).ys((10, 15, 20, 25, 30), [[40], [41, 37], [37, 41], [38], [36]]).ts((11, 16, 21, 26, 31))
a = S('4-1', 4, 'Sınıf Partisi Planlama', 8, 'Grubunun 5 kartını bul, kes ve yapılış sırasına göre yapıştır.')
a.bas().m(('c0', 'c1', 'c2', 'c3')).k(*R(47, 66)).ys((13, 19, 25, 31, 37)).ts((14, 20, 26, 32, 38)); a.ozel = 'parti'
a = S('5-1', 5, '4x4 Matris ve Yön Komutları', 9, YON)
a.bas(diger=('u1', 'u2')).k(*R(49, 60)).ys((21, 28, 30, 37, 39, 46)).yol([12, 13, 14, 16, 22, 23, 24, 26, 31, 32, 33, 35, 40, 41, 42, 44], 4, 12, [3], [5, 10], (21, 28, 30, 37, 39, 46))
a = S('5-2', 5, 'Dev Izgarada Hareket: Top ve Kitap', 7, YON)
z = R(58, 73)
a.bas(('u1', 'u2', 'u3')).k(*R(79, 102)).ys(z).yol([15, 16, 17, 19, 21, 23, 24, 25, 27, 29, 31, 32, 33, 35, 37, 39, 40, 41, 43, 45, 47, 48, 49, 51, 53], 5, 0, [7, 16, 24], [], z)
a = S('5-3', 5, 'Dev Izgarada Hareket: Piyonu Hedeflere Ulaştır', 10, YON + ' 8, 9 ve 10. adım kutuları haritanın altında.')
ek = [(30 + i * 88, 351, 84, 22) for i in range(3)]; z = [16, 25, 34, 41, 43, 50, 52] + ek
a.bas(diger=('u1',)).k(*R(55, 66)).ys(z[:7])
for i, q in enumerate(ek): a.y(q, ek=f'{8 + i}. adım')
a.yol(R(7, 11) + R(17, 21) + R(26, 30) + R(35, 39) + R(44, 48), 5, 20, [12, 4], [6, 13], z)
a = S('6-1', 6, 'Labirent Yolu: En Az Adım', 11, YON + ' GERİ kartı yetmezse “Çoğalt”a bas.')
z = R(45, 48) + R(50, 57) + R(59, 62)
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).k(*R(68, 91)).ys(z).yol(R(13, 17) + R(19, 23) + R(25, 29) + R(31, 35) + R(37, 41), 5, 0, [24], [2, 6, 9, 13, 15, 17], z)
a = S('6-2', 6, 'Kodlama Robotu Akıllı Fare', 12, YON + ' Kart yetmezse “Çoğalt”a bas. 13 ve 14. adım kutuları tablonun altında.')
ek = [(330, 280, 80, 22), (440, 280, 80, 22)]; z = [23, 35, 47, 59, 63, 75, 25, 37, 49, 61, 65, 77] + ek
a.bas(diger=('u1', 'u2')).k(*R(104, 117)).ys(z[:12])
for i, q in enumerate(ek): a.y(q, ek=f'{13 + i}. adım')
a.yol(R(9, 16) + R(26, 33) + R(38, 45) + R(50, 57) + R(66, 73) + R(78, 85) + R(86, 93) + R(94, 101), 8, 56, [6], [9, 11, 13, 17, 21, 27, 33, 35, 37, 41, 45, 51], z)
a = S('7-1', 7, 'Kör Navigasyon: Sesli Kodlama', 13, YON + ' Dönüş kartı piyonu yerinde döndürür.')
z = R(57, 72)
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).k(*R(78, 101)).ys(z).yol([15, 16, 17, 19, 21, 23, 24, 25, 27, 29, 31, 32, 33, 35, 37, 39, 40, 41, 43, 45, 47, 48, 49, 51, 53], 5, 0, [24], [2, 6, 9, 13, 15, 17], z, donus=True)
a = S('7-2', 7, 'Gözü Kapalı Çizgi', 14, YON + ' Yolu kalemle haritaya da çizebilirsin.')
z = [23, 33, 37, 47, 51, 25, 35, 39, 49, 53]
a.bas(diger=('u1',)).k(*R(74, 87)).ys(z).yol(R(11, 16) + [26, 27, 28, 29, 31, 30] + R(40, 45) + R(54, 59) + R(60, 65) + R(66, 71), 6, 30, [5], [2, 4, 7, 9, 16, 18, 19, 20, 27, 28], z)
a = S('8-1', 8, 'Yakıt Tasarrufu: En Verimli Rota', 15, 'Rotaları karşılaştır, en az yakıt harcayanı kartlarla kodla ve çalıştır.')
z = [97, 99, 101, 103, 105, 106, 107, 109, 116, 117, 118, 119, 120, 121, 122, 123]
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).ts((82, 83, 'u10', 86, 87, 'u15', 91, 92)).t('u20', '8')
a.k(127, 129, 131, 133, 134, 136, 138, 140, 149, 150, 151, 152, 145, 153, 154, 155, 157, 159, 161, 163, 164, 166, 168, 170).ys(z)
a.yol([18, 20, 22, 24, 26, 31, 33, 35, 37, 39, 44, 46, 48, 50, 52, 55, 57, 59, 61, 63, 66, 68, 70, 72, 74], 5, 0, [24], [], z, puan=[0, 1, 5, 2, 5, 5, 1, 1, 5, 1, 2, 5, 1, 2, 1, 1, 1, 5, 5, 1, 5, 2, 1, 1, 0])
a = S('8-2', 8, 'En Kısa Rota: Evden Okula', 16, 'Üç rotayı kartlarla diz. Kart yetmezse “Çoğalt”a bas. En verimli rotayı işaretle.')
g = R(7, 11) + R(14, 18) + R(29, 33) + R(36, 40) + R(51, 55)
a.bas(diger=('u1',)).k(*R(72, 89)).ys(R(19, 27) + R(41, 49) + R(59, 67)).m(((57, 337, 42, 12), (107, 337, 42, 12), (157, 337, 74, 12)))
a.yol(g, 5, 20, [4], [2, 6, 13, 15], R(19, 27)).yol(g, 5, 20, [4], [2, 6, 13, 15], R(59, 67))
a = S('9-1', 9, 'Simon Beni Kodluyor', 17, 'Sana uyan hareketi işaretle, sonra 4 koşul kartı seçip kendi oyununu kur.')
a.bas(('u2', 'u3', 'u4'), diger=('u1',)).m(('c0', 'c1')).m(('c2', 'c3')).k(28, 30, 32, 34, 36, 38, 40, 42).ys((21, 22, 23, 24))
a = S('9-2', 9, 'Karar Ağacı Algoritması', 18, 'Soruları oku, EVET ve HAYIR oklarını izle, sonuç kartını yapıştır.')
a.bas(diger=('u1',)).k(*R(23, 30)).ys((17, 18, 19, 20), [[23, 27], [24, 27], [25, 28], [26, 29, 30]])
a = S('10-1', 10, 'Algoritmik Kart Savaşı', 19, 'Kartları kes, desteyi karıştır, çektiklerini tabloya yaz ve puanını hesapla.')
a.bas(diger=('u1', 'u2', 'u3', 'u4')).k(*R(37, 60)); a.ozel = 'karistir'
for q in (16, 21, 26, 31): a.ts((q, (O['19']['k'][q + 1][0] + 6, O['19']['k'][q + 1][1] + 1, 28, 14), q + 2, (O['19']['k'][q + 3][0] + 12, O['19']['k'][q + 3][1] + 1, 30, 14)))
a = S('10-2', 10, 'Kendi Oyununu Kodla', 20, 'Kare ve eylem kartlarını kurallara yapıştır, sonra arkadaşınla oyna.')
a.bas(diger=('u1',)).k(*R(99, 110)).ys((24, 66, 85), [R(99, 104)] * 3).ys((36, 57, 73, 80, 87, 96), [R(105, 110)] * 6).ts(('u2', 'u3', 'u4', 'u5', 'u6', 'u7'))
a = S('11-1', 11, 'Mantık Kapısı Sandalyeleri', 21, 'İki sandalyeye birer kart yapıştır, iki kurala göre EVET ya da HAYIR işaretle.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).k(63, 64, 65, 66, 67, 68, 70, 71).ys((19, 23, 36, 37, 41, 45, 58, 59))
for i in range(8): a.m((f'c{2 * i}', f'c{2 * i + 1}'))
a.ozel = 'mantik'
a = S('11-2', 11, 'Doğru mu Yanlış mı? (VE / VEYA)', 22, 'Önermeyi oku, DOĞRU ya da YANLIŞ kartını yapıştır.')
D, N = [35, 36, 37, 38, 43, 45, 47], [39, 40, 41, 42, 44, 46, 48]
a.bas(diger=('u1',)).k(*R(35, 48)).ys((6, 10, 14, 18, 22, 26, 30), [D + N, D, N, D, D, D, N])
a = S('12-1', 12, 'Soru Sor ve Çöz: Akış Şemaları', [23, 24], 'Eksik adımları yaz, kalemle doğru sembolü (dikdörtgen ya da eşkenar dörtgen) çiz.')
a.bas3(3).ts((14, 17)).ts((3, 7), n=1)
a = S('13-1', 13, 'Kod Sıkıştırma ve Döngüler', 25, 'Uzun ok dizisinin kısa hâlini bul, kes ve yanına yapıştır.')
a.bas3(3).k(*R(25, 30)).ys((13, 15, 17, 19, 21), [[25], [26], [27], [28], [29]])
a.an = [  # anında kontrol (6.88): yer sırasıyla [yanlışta ipucu, doğruda açıklama]; liste yazılırsa y0, y1… olur
    ["Hep aynı ok yazılmış. Kaç tane olduğunu say, o sayıyla başlayan karta bak.", "Doğru! Yukarı oku 4 kez tekrar ediyor."],
    ["Okun yönüne ve sayısına yeniden bak.", "Doğru! Aşağı oku 6 kez tekrar ediyor."],
    ["Burada iki ok birlikte tekrar ediyor. Önce o parçayı bul, sonra kaç kez geldiğini say.", "Doğru! İki oklu parça 3 kez geliyor."],
    ["Yine iki oklu bir parça var. İlk iki oka bak, sonra aynı ikili kaç kez geliyor, say.", "Doğru! İki oklu parça 4 kez geliyor."],
    ["Bu kez parça üç oktan oluşuyor. İlk üç oku daire içine al, sonra say.", "Doğru! Üç oklu parça 3 kez geliyor."],
]
a = S('14-1', 14, 'Algoritmik Dans Koreografisi', 26, 'Mavi döngü kartlarını ve mor hareket kartlarını yapıştır, dansını kodla.')
d, h = [35, 37, 39, 41, 42, 44, 46, 48], [50, 52, 54, 56, 57, 59, 61, 63]
a.bas(('u2', 'u3'), diger=('u1',)).k(*d, *h).ys((18, 28), [d, d]).ys((19, 20, 29), [h, h, h]).ts(('u4', 'u5')).t((500.6, 53.4, 12.5, 11), tur='yil')
a.ozel = 'dans'  # toplam, seçilen döngü kartına göre hesaplanır
HR = "Buraya mor hareket kartı gelir: alkış, zıpla, dön gibi."
a.an = {
    'y0': ["Buraya mavi döngü kartı gelir. Dansın bu bölümü kaç kez dönecek?", "1. döngün hazır. Şimdi ayracın içine iki hareket seç."],
    'y1': ["Buraya da mavi döngü kartı gelir. 3. hareketi kaç kez yapacaksın?", "2. döngün hazır. Yanına bir hareket seç."],
    'y2': [HR, "1. hareket hazır."], 'y3': [HR, "2. hareket hazır. Toplam hareketi de hesapla."], 'y4': [HR, "3. hareket hazır. Toplamını yanına yaz."],
    't4': ["Her turda 2 hareket var. Döngü kartındaki sayıyı 2 ile çarp.", "Doğru! Döngü sayısı x 2 hareket."],
    't5': ["Bu bölümde tek hareket var. Döngü kartındaki sayıya bak.", "Doğru! Tek hareket, döngü sayısı kadar yapılır."],
}
a = S('14-2', 14, 'Şarkı Sözü Kodlama', 27, 'Tekrar eden sözlerin döngü bloğunu kes ve 3. adıma yapıştır.')
a.bas3(3).k(38, 39, 40, 41).ys((30, 31), [[38], [39]])
a.an = [
    ["Koyunlu kısma dön. Art arda gelen aynı satırı bul, kaç tane olduğunu say.", "Doğru! Koyunun sesi 2 kez tekrar ediyor."],
    ["Kedili kısma dön. Sarı işaretli satırları tek tek say.", "Doğru! Kedinin sesi 4 kez tekrar ediyor."],
]
a = S('15-1', 15, 'Süper Robot Izgara Boyama', 28, 'Kod kartlarını yapıştır, robotun boyadığı kareleri boya.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).k(*R(36, 41)).ys((9, 19, 24, 25, 32), [[36], [37], [38], [39], [40]]).p((11, 13, 15, 16, 20, 21, 27, 29, 31)).t('c1', '9').t((502.7, 71.1, 12.5, 11), tur='yil')
a.ozel = 'robi'  # dokuz kare de boyanınca doğru
a.an = {
    'y0': ["En dıştaki döngü satırları sayar. Üstünde SATIR yazan döngü kartını ara.", "Doğru! Dış döngü 3 satır için döner."],
    'y1': ["İçteki döngü bir satırdaki kareleri sayar. KARE yazan döngü kartını ara.", "Doğru! İç döngü her satırda 3 kare için döner."],
    'y2': ["Robot bulunduğu karede önce ne yapar?", "Doğru! Önce kareyi boyar."],
    'y3': ["Kare boyandı. Sıradaki kareye nasıl geçer?", "Doğru! Sonra sağa bir adım atar."],
    'y4': ["Satır bitti. Yeni satırın başına gitmek için hangi kart gerekir?", "Doğru! Alt satıra iner, en sola döner."],
    't5': ["3 satır var, her satırda 3 kare. Boyadığın kareleri say.", "Doğru! 3 x 3 = 9 kare."],
    'p': ["Robot hiçbir kareyi atlamaz. Boş kalanı da boya.", "Doğru! Bütün kareler boyandı."],
}
a = S('15-2', 15, 'Matris Desenleri ve İç İçe Döngüler', 29, 'Kodu satır satır izle, oluşan deseni kes ve altına yapıştır.')
a.bas3(3).k(*R(24, 28)).ys((12, 13, 21, 20), [[24], [25], [26], [27]])
a.an = [
    ["1. satırı dene: 1 + 1 = 2 çift, siyah. 1 + 2 = 3 tek, beyaz. Hangi desen siyah, beyaz diye gidiyor?", "Doğru! Siyah ve beyaz sırayla geliyor: satranç tahtası."],
    ["1. satırda 1. ve 4. kare siyah olur. 2. satırda hangileri siyah, onu da bul.", "Doğru! İki köşegen birleşince X oluyor."],
    ["Kural: ilk ve son satır, ilk ve son sütun siyah. Orta kareler nasıl kalır?", "Doğru! Kenarlar siyah, ortası beyaz: çerçeve."],
    ["Kural yalnız sütuna bakıyor. 2. ve 4. sütun yukarıdan aşağıya siyah olmalı.", "Doğru! 2. ve 4. sütun siyah: dikey çizgiler."],
]
a = S('16-1', 16, 'Kendi Masaüstü Oyununu Kodla', 30, 'Kartları akış şemasına yapıştır. Oyun yolunu boş yere çizebilirsin.')
a.bas(('u4', 'u5'), diger=('u1', 'u2', 'u3')).k(19, 21, 22, 24, 26, 28).ys((12, 13, 14, 15, 16), [[19], [21], [22, 26], [24], [28]]).t((515.9, 58.7, 12.5, 11), tur='yil')
a.an = [
    ["Akış şemasının ilk kutusu oyunu başlatır.", "Doğru! Her akış “Başla” ile açılır."],
    ["Oyun başladı. Piyonun ilerlemesi için önce ne yaparsın?", "Doğru! Zar atılır, piyon ilerler."],
    ["Buraya koşul gelir. EĞER ile başlayan bir kart seç.", "Doğru! Bu bir koşul: yalnız o kareye gelince çalışır."],
    ["Buraya döngü gelir. “Tekrar et” yazan kartı ara.", "Doğru! Bu bir döngü: aynı iş 3 kez yapılır."],
    ["Son kutu oyunu bitirir.", "Doğru! Bitişe gelen oyunu kazanır."],
]
a = S('16-2', 16, 'Akış Diyagramı ile Hayvanlar Tangramı', 31, 'Parçaları kes, sağdaki alana taşı. Seçili parçayı döndür ve büyüt.')
a.bas3(3)
for q, ad, p in ((29, 'Gövde (kare)', ''), (30, 'Kafa (büyük üçgen)', '50% 0,100% 100%,0 100%'), (31, 'Sol kulak (küçük üçgen)', '50% 0,100% 100%,0 100%'), (32, 'Sağ kulak (küçük üçgen)', '50% 0,100% 100%,0 100%'), (33, 'Kuyruk (paralelkenar)', '24% 0,100% 0,76% 100%,0 100%')): a.k(q, tip='s', ad=ad, sek=p)
a.ozel = 'kedi'  # parçaların gövdeye göre yeri (js/etkinlik.js kedi)
a.an = {
    'k0': ["Kareyi sağdaki yapıştırma alanına düz koy.", "Gövde yerinde. Şimdi kafayı üstüne koy."],
    'k1': ["Kafa, gövdenin tam üstüne gelir. Tabanı karenin üst kenarına değsin.", "Kafa yerinde. Sırada kulaklar var."],
    'k2': ["Kulak, kafanın üst köşesine gelir: biri solda, biri sağda.", "Kulak yerinde."],
    'k3': ["Kulak, kafanın üst köşesine gelir: biri solda, biri sağda.", "Kulak yerinde."],
    'k4': ["Kuyruk gövdenin yanına gelir. Döndür düğmesiyle eğ.", "Kuyruk yerinde."],
}
# ---- II. dönem
a = S('17-1', 17, 'Canlı Değişken Kutuları', 32, 'Değer kartlarını kutulara yapıştır, 4. komuttan sonraki değerleri yaz.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).k(46, 47, 49, 51, 53, 54).ys((12, 13, 14), [[46], [49], [53]]).ts(('u5', 'u6', 'u7'), ('15', 'Ayşe', '2'))
a = S('17-2', 17, 'Değişken Takip Masası (RAM)', 33, 'Kodu satır satır çalıştır, değişkenin yeni değerinin çipini yapıştır.')
v = {5: [42, 45], 10: [48, 51], 8: [54, 57], 18: [64, 68], 16: [66]}
a.bas3(3).k(42, 45, 48, 51, 54, 57, 64, 66, 68, 70, 72, 74).ys((16, 21, 23, 26, 28, 31, 33, 36, 38), [v[q] for q in (5, 5, 10, 8, 10, 8, 18, 16, 18)])
a = S('18-1', 18, 'Fiziksel Super Mario', 34, 'Olayları izle, eksik Can ve Skor değerlerini yaz.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).ts(('c0', 'c1', 'c2'), ('30', '1', '0')).t('c3', '~bitti').ts(('c4', 'c5', 'c6'), ('40', '2', 'Hayır'))
a = S('18-2', 18, 'Oyun Motoru Algoritması', 35, 'Her hamlede yeni değerin rozetini yapıştır. Aynı rozet yine gerekirse “Çoğalt”a bas.')
v = {'c3': [55, 58], 'c2': [61, 64], 1: [67, 70], 3: [55, 58], 150: [72], 130: [75], 230: [78], 460: [81]}
a.bas3(3).k(55, 58, 61, 64, 67, 70, 72, 75, 78, 81, 84, 87).ys((23, 25, 27, 31, 33, 35, 41, 42, 43, 47, 49, 51), [v[q] for q in ('c3', 1, 150, 'c2', 1, 130, 'c2', 3, 230, 'c3', 3, 460)])
a = S('19-1', 19, 'Veri Ayrıştırma Yarışması', 36, 'Çizgi aracıyla her veriyi doğru kovaya bağla, soruları yanıtla.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).l((13, 12), (17, 21), (22, 27), (29, 12), (14, 27), (18, 21), (25, 12), (30, 21)).t((37, 457, 255, 26)).m(('c0', 'c1'), 1).m(('c2', 'c3'), 0)
a = S('19-2', 19, 'Veri Tipleri Çalışma Kağıdı', 37, 'Çizgiyle eşleştir, kısaltmaları yaz, doğru tipi işaretle.')
a.bas3(3).l((11, 12), (16, 17), (21, 22), (26, 27)).ts((41, 47, 53, 59), ('INT', 'STR', 'FLT', 'BOOL')).m((70, 71, 72, 73), 2).m((78, 79, 80, 81), 1).m((86, 87, 88, 89), 3)
a = S('19-3', 19, 'Veri Tipi Eşleştirme', 38, 'Değere bak, doğru veri tipi rozetini kes ve yapıştır.')
I, T_, F, B = [69, 71], [73, 75], [80, 82], [84, 86]
a.bas3(3).k(69, 71, 73, 75, 80, 82, 84, 86).ys((23, 29, 35, 40, 46, 53, 59, 65), [I, T_, F, B, I, T_, B, F])
a = S('20-1', 20, 'Gizemli Bardaklar Değiş-Tokuşu', 40, 'Boşlukları doldur, son durumda bardakları doğru renge boya.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).ts(('c0', 'c1', 'c2'), ('A', 'B', 'mavi')).p((20, 21, 22))
a = S('20-2', 20, 'Takas (Swap) Algoritması', 39, 'Üç adımda takası tamamla, değişkenlerin değerini izle.')
a.bas3(3).ts(('u0', 'u1', 'u2'), ('A', 'B', 'gecici')).ts((32, 34, 39), ('10', '20', '10')).ts(('u3', 'u4', 'u5', 'u6', 'u7'), ('x', 'y', 'yedek', 'sayi2', 'gecici'))
a = S('21-1', 21, 'Gizli Kuralı Bul: Dedektif Akademisi', 41, 'Kuralı bul, sıradakini yaz. Sonra kendi örüntünü tasarla.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).ts(('u5', 'u6', 'u9', 'u10')).t('u7', ['kare', '■', '□']).t('u8', '32').t('u11', ['muz', '🍌']).t('u12', '17').ts(('c0', 'c1', 'c2', 'c3', 'u15', 'u13', 'u14', 'u16'))
a = S('21-2', 21, 'Görsel Örüntü ve Kalıp Analizi', 42, 'Soru işaretli kutulara çiz ya da yaz, kuralı açıkla.')
a.bas3(3).ts((40, 42), ('32', '128'))
for q in (15, 25, 32, 43): b = O['42']['k'][q]; a.t((b[0] + 66, b[1] + 3, 350, 15))
a = S('22-1', 22, 'Dikte Sıkıştırma: Piksel Kodlama', 43, 'Kodu dinle ya da oku, kareleri dokunarak boya.')
kalp = '0110110' + '1111111' * 2 + '0111110' + '0011100' + '0001000'; yuz = '0011100' + '0100010' + '1010101' + '1000001' + '1011101' + '0100010' + '0011100'
a.bas(('u3', 'u4'), diger=('u1', 'u2')).p(R(7, 48), kalp).p(R(54, 102), yuz).p(R(107, 131)).t('u5', '~kalp').t('u6', '~yüz').ts([f'u{i}' for i in R(7, 22)])
a = S('22-2', 22, 'Kendi Piksel Resmini Kodla', 44, 'Kareleri boya, her satırın kodunu yaz: 3B, 2S, 3B gibi.')
sol = sum([R(12 + 16 * i, 19 + 16 * i) for i in range(8)], []); sag = sum([R(20 + 16 * i, 27 + 16 * i) for i in range(8)], [])
a.bas3(3, 'AAA', ('ad', '', '')).p(sol).p(sag).ts((144, 146, 148, 151, 154, 156, 158, 160)).m(('c0', 'c1')).ts((149, 152)); a.ozel = 'rle'
a = S('23-1', 23, 'İnsan Binary Sayacı', 45, 'Açık kart 1, kapalı kart 0. Kartları kesip masada deneyebilirsin.')
a.bas(('u3', 'u4'), diger=('u1', 'u2')).k(80, 76, 77, 78, 81)
for b, u, kod in ((32, 9, '01100'), (39, 19, '10011'), (47, 29, '11001'), (54, 39, '11111')): a.ts([f'u{u + i}' for i in range(5)], kod).t(b, kod)
a.ts([f'u{i}' for i in R(45, 54)], ('8', '2', '10', '16', '1', '17', '16', '4', '2', '22'))
a = S('23-2', 23, 'Binary Dönüştürücü', 46, 'Kutucuklara 0 ya da 1 yaz, toplama işlemini göster.')
a.bas3(3, 'YAA', ('ad', '', ''))
for b, kod in ((29, '01001'), (37, '00110'), (45, '10011'), (52, '11001'), (61, '11111')): a.ts(R(b, b + 4), kod)
a.ts((36, 44, 57, 60), ('4+2', '16+2+1', '16+8+1', '16+8+4+2+1')).ts((83, 92, 101, 110), ('8+4', '16+4+1', '16+8+2', '16+8+4+2+1')).ts((84, 93, 102, 111), ('12', '21', '26', '31')).ts(('u0', 'u1', 'u2', 'u3'))
a = S('24-1', 24, 'Binary Şifreli Mesajlaşma', 47, 'Tablodan harfin kodunu bul. Mesajını yaz, arkadaşınınkini çöz.')
a.bas(('u2', 'u3'), diger=('u1',)).ts(R(109, 124)).ts(R(127, 142)); a.ozel = 'harf'
a = S('24-2', 24, 'Uzaydan Gelen Gizli Mesaj', 48, 'Koda uyan harf kartını kes, sinyalin altına yapıştır.')
a.bas3(3, 'YAA', ('ad', '', '')).k(42, 44, 45, 47, 49, 50, 51, 52).ys((31, 32, 33, 34, 28, 35, 36), [[42], [50], [49], [52], [47], [45], [51]]).ts([f'u{i}' for i in range(7)], 'ALİTGER')
a = S('25-1', 25, 'Bardak Altındaki Hazine', 49, 'Oyunu oyna, her turun adımını ve süresini yaz.')
a.bas(('u2', 'u3'), diger=('u1',)).ts([f'u{i}' for i in R(4, 18)]).t('u19', '1').t('u20', '10')
a = S('25-2', 25, 'Karışık Kütüphane: Doğrusal Arama', 50, 'Baştan sona tek tek bak, kaç adımda bulduğunu yaz.')
a.bas3(3, 'YAA', ('ad', '', '')).ts((27, 28, 29, 31, 32, 33, 35, 36, 37), (None, '=4', None, None, '=8', None, None, '=8', '~bulunamadı')).ts((58, 59, 60, 62, 63, 64, 66, 67, 68), (None, '=1', None, None, '=10', None, None, '=7', None)).ts((71, 72), (None, '~10'))
a = S('26-1', 26, 'Sayı Tahmin Oyunu', 52, 'Her adımda tam ortadaki sayıyı sor, aralığı yarıya indir.')
a.bas(('u2', 'u3'), diger=('u1',)).ts([f'u{i}' for i in R(5, 28)])
for i in range(6): a.m((f'c{2 * i}', f'c{2 * i + 1}'))
a = S('26-2', 26, 'İkili Arama Ağacı', 51, 'Ortadaki sayıdan başla, ağacı kalemle çiz, tabloyu doldur.')
a.bas3(3, 'YAA', ('ad', '', '')).ts((27, 28, 29, 30), ('~0,2', '8', '~sağ', None)).ts((50, 51, 52, 53), ('~0,8', '41', '~sağ', None)).ts((55, 56, 57, 58), ('~5,8', '70', '~sağ', None)).ts((60, 61, 62, 63), ('~7,8', '88', None, '~bulundu')).t(66, '~7')
a = S('27-1', 27, 'Canlı Bubble Sort Oyunu', 55, 'Yan yana ikiliyi karşılaştır, tur sonundaki sırayı yaz.')
a.bas(('u2', 'u3'), diger=('u1',))
for c, u, d, tk, en in ((0, 4, (15, 42, 23, 7, 88), 3, 88), (6, 5, (15, 23, 7, 42, 88), 2, 42), (12, 6, (15, 7, 23, 42, 88), 1, 23), (18, 7, (7, 15, 23, 42, 88), 1, None)):
    a.ts([f'c{c + i}' for i in range(5)], [[str(q), f'0{q}'] if q < 10 else str(q) for q in d]).t(f'u{u}', str(tk))
    if en: a.t(f'c{c + 5}', str(en))
a = S('27-2', 27, 'Adım Adım Bubble Sort', [53, 54], 'Kutulara dizinin yeni hâlini yaz, yaptığını işaretle.')
a.bas(('u0', 'u1'), ad=3, diger=(4,))
for z, d in (((24, 25), '37'), ((32, 33, 34), '357'), ((43, 44, 45), '352'), ((54, 55, 56), '352'), ((63, 64, 65), '352'), ((73, 74, 75), '325')): a.ts(z, d)
for q, d in (((19, 20), 0), ((28, 29), 0), ((37, 38), 0), ((58, 59), 1), ((67, 68), 0)): a.m(q, d)
a.ts((6, 7, 8), '325', 1).ts((16, 17, 18), '235', 1).m((11, 12), 0, 1).t('u1', '~6', 1)
a = S('28-1', 28, 'Canlı Selection Sort: Boy Sıralaması', 58, 'Her adımda dizinin yeni hâlini kartlarla kur. Kart bitmez, istediğin kadar kes.')
b = {175: 6, 150: 7, 168: 8, 142: 9, 160: 10, 172: 11}; a.cok = 1; a.bas(('u2', 'u3'), diger=('u1',)).k(*R(6, 11))
for z, d in (((31, 34, 37, 40, 43, 46), (142, 150, 168, 175, 160, 172)), ((53, 56, 59, 62, 65, 68), (142, 150, 168, 175, 160, 172)), (R(88, 93), (142, 150, 160, 175, 168, 172)), (R(110, 115), (142, 150, 160, 168, 175, 172)), (R(132, 137), (142, 150, 160, 168, 172, 175))): a.ys(z, [[b[q]] for q in d])
for i, q in enumerate((142, 150, 160, 168, 172)): a.t(f'u{5 + 2 * i}', str(q)).t(f'u{6 + 2 * i}', str(q))
a = S('28-2', 28, 'En Küçük Hangisi?', [56, 57], 'Kalanların en küçüğünü bul, başa al, kutuları doldur.')
a.bas(('u0', 'u1'), ad=3, diger=(4,)).ts(('u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'), ('1', '3', '7', '4', '8', '11', '15'))
for z in ((58, 59, 61, 62), (67, 68, 70, 71), (77, 78, 80, 82)): a.ts(z, '1379')
for z, d in ((R(99, 103), (4, 8, 22, 11, 15)), (R(107, 111), (4, 8, 22, 11, 15)), (R(117, 121), (4, 8, 11, 22, 15)), (R(127, 131), (4, 8, 11, 15, 22))): a.ts(z, [str(q) for q in d])
a.t('u0', '~99', 1)
a = S('29-1', 29, 'Ağ Haritası ve Rota Bulma', 59, 'Rotaları renkli kalemle haritaya çiz, süreleri topla.')
a.bas(('u0', 'u1'), ad=3, diger=(4,)).ts((34, 35, 38)).ts([f'u{i}' for i in R(2, 13)]).t(37, '~R3,R6').t(40, '~R3,R6'); a.ozel = 'toplam'
a = S('29-2', 29, 'İnsan İnternet Ağ Simülasyonu', 60, 'Mesajını üç pakete böl, paketlerin yolunu tabloya yaz.')
a.bas(('u2', 'u3'), diger=('u1',)).ts([f'u{i}' for i in R(4, 9)])
for i in (0, 3, 6): a.m((f'c{i}', f'c{i + 1}')).m((f'c{i + 2}',))
a = S('29-3', 29, 'Ağ Haritası ve Yönlendirme', [61, 62], 'Gecikme sürelerini topla, en hızlı rotayı bul.')
a.bas(('u0', 'u1'), ad=3, diger=(4,)).ts((29, 34, 39), ('=8', '=6', '=10')).ts(('u2', 'u3', 'u4', 'u5'), ('3', '6', '~R1,R2,R4', '6')).t('u0', n=1)
a = S('31-1', 31, 'Grup Çalışması: Masaüstü Oyun Tasarımı', 63, 'Rolleri paylaşın, haritayı çizin, kuralları ve kartları yazın.')
a.bas(('u0', 'u1'), ad=None, diger=(4, 3)).ts([f'u{i}' for i in R(2, 13)])
for x, y in ((52, 543.5), (297, 543.5), (52, 557), (297, 557)): a.m(((x, y, 10, 10),))
a = S('31-2', 31, 'Masaüstü Oyun Tasarımı: Proje Kağıdı', [64, 65], 'Projenizin bütün parçalarını burada planlayın.')
a.ts((5, 10, 12, 14, 16, 'c0', 'c1', 25, 27, 29, 26, 28, 30, 35, 37, 36, 38)).ts((3, 4), n=1).ts(R(7, 76), n=1)
a = S('32-1', 32, 'Stant Tanıtım Rehberi', 66, 'Oyununuzu anlatın, gelenlerin görüşlerini not edin.')
a.ts((2, 'u0', 'u1')).ts([q for i in range(5) for q in R(11 + 4 * i, 13 + 4 * i)]).ts(('u2', 'u3'))
a = S('32-2', 32, 'Oyun Şenliği ve Akran Değerlendirme', 67, 'Denediğin oyunlara yıldız ver, önerini nazikçe yaz.')
a.bas(('u0', 'u1'), ad=3, diger=(4,)).ts([f'u{i}' for i in R(2, 13)]).ts((42, 43, 45, 46))
for s0 in (17, 24, 30, 37):
    for i in range(3):
        b = O['67']['k'][s0 + i]; a.m([(b[0] + b[2] / 2 - 29 + 11.6 * j, b[1] + 4.5, 11.6, 12) for j in range(5)])
a.ozel = 'yildiz'
