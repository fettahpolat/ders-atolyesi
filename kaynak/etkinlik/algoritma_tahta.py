"""4. sınıf İşlem ve Algoritma: Tasarım Odaklı Düşünme'nin tahtasıyla aynı görünümde tahta sunumları (docs/MIMARI.md 6.88).
Sayfa türleri build.py slide_html'dedir; burada yalnız bu derse özgü üç tür eklenir: adim, dene, soru.
S = {oturum: [sayfalar]}. Listede olmayan oturum eski düz sunumla açılır (js/ders.js tahtaCiz). Çıktı: js/etkinlik/algoritma-tahta.json.
Ok işaretleri (▲ ▼ ◀ ▶) metinde yazılır, okla() onları çizime çevirir: bazı cihazlar ▶ ve ◀ işaretini emoji gösterir."""
import html, re

YON = {'▲': ('u', 'yukarı'), '▼': ('d', 'aşağı'), '◀': ('l', 'sola'), '▶': ('r', 'sağa')}
MAVI, YES, TUR, KOY, GRI = '#2b6fab', '#16a34a', '#d9480f', '#111', '#7d746a'

def okla(h):
    """Etiketlerin içine dokunmadan metindeki okları çizime çevirir; “3 x [ … ]” satır sonunda bölünmez."""
    h = re.sub(r'(\d+ x \[[^\]<]*\])', r'<span class="okc-k">\1</span>', h)
    def tek(m): return ''.join('<i class="okc %s" role="img" aria-label="%s"></i>' % YON[c] for c in m.group(0) if c in YON)
    return ''.join(p if p.startswith('<') else re.sub(r'[▲▼◀▶]', tek, p) for p in re.split(r'(<[^>]+>)', h))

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

UZUN_KISA = svg(560, 230, 'Solda on satır “sağa adım at”, sağda tek satır: 10 x [ sağa ]',
    kutu(20, 14, 190, 202, KOY, '#fff', 4),
    ''.join(ok('▶', 46, 32 + i * 18.5, 13) + cz(64, 32 + i * 18.5, 186, 32 + i * 18.5, GRI, 5) for i in range(10)),
    cz(232, 115, 282, 115, GRI, 6), '<path d="M 300 115 L 280 104 L 280 126 Z" fill="%s"/>' % GRI,
    kutu(322, 76, 218, 78, YES, '#dcfce7', 5), yz('10 x [', 385, 126, 32, KOY), ok('▶', 458, 115, 34), yz(']', 493, 126, 32, KOY),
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
    cocuk(290, [(30, 16), (-30, 16)]), cz(320, 114, 294, 122, KOY, 6), cz(260, 114, 286, 122, KOY, 6), ''.join(cz(290 + a, 122 + b, 290 + 1.7 * a, 122 + 1.7 * b, TUR, 4) for a, b in ((-13, 14), (0, 20), (13, 14))), yz('el çırp', 290, 236, 24, MAVI),
    cz(172, 120, 226, 120, GRI, 6), '<path d="M 244 120 L 224 109 L 224 131 Z" fill="%s"/>' % GRI,
    '<path d="M 392 150 A 46 46 0 1 1 446 158" fill="none" stroke="%s" stroke-width="8" stroke-linecap="round"/>' % TUR, '<path d="M 430 176 L 454 164 L 434 144 Z" fill="%s"/>' % TUR,
    yz('3', 420, 134, 46, TUR), yz('kez', 420, 236, 24, TUR))
KAGIT = svg(520, 220, 'Kâğıtta uzun dizinin yanına bırakılan doğru kart ve yeşil tik',
    kutu(14, 20, 492, 78, GRI, '#fff', 4), dizi('▶▶▶▶▶', 50, 59, 38, 29), kutu(258, 34, 194, 50, MAVI, '#f3e5f5', 4), yz('5 x [', 322, 69, 27), ok('▶', 374, 59, 27), yz(']', 404, 69, 27),
    '<circle cx="478" cy="59" r="18" fill="%s"/><path d="M 469 59 l 7 8 l 12 -16" fill="none" stroke="#fff" stroke-width="5"/>' % YES,
    kutu(14, 122, 492, 78, GRI, '#fff', 4), dizi('▼▼▼', 50, 161, 38, 29), kutu(258, 136, 194, 50, MAVI, '#f3e5f5', 4), yz('2 x [', 322, 171, 27), ok('▼', 374, 161, 27), yz(']', 404, 171, 27),
    '<circle cx="478" cy="161" r="18" fill="#dc2626"/><path d="M 470 153 l 16 16 M 486 153 l -16 16" fill="none" stroke="#fff" stroke-width="5"/>')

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
  dict(kind='dene', kno='Deneyelim', title='Robotu Döngüyle Yürüt', ask='Sayıyı değiştir ama çalıştırma. Robot nerede durur?'),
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
}

def sayfa(s, slide_html):
    e = html.escape
    if s['kind'] == 'adim':
        dg = '<a class="btn primary drt-kagit" data-kagit="%s">Kâğıdı aç</a>' % s['kagit'] if s.get('kagit') else ''
        h = '<div class="sl sl-gorev"><span class="kno">%s</span><h2>%s</h2><div class="krow"><ol class="steps">%s</ol><div class="art">%s</div></div><p class="note">%s</p>%s</div>' % (
            e(s['kno']), e(s['title']), ''.join('<li>%s</li>' % e(x) for x in s['steps']), s['svg'], e(s['note']), dg)
    elif s['kind'] == 'dene':
        h = '<div class="sl sl-dene"><span class="kno">%s</span><h2>%s</h2><div class="dng" data-dongu></div><p class="hand"><b>Parmak kaldır:</b> %s</p></div>' % (e(s['kno']), e(s['title']), e(s['ask']))
    elif s['kind'] == 'soru':
        h = '<div class="sl sl-soru"><span class="kno">%s</span><h2>%s</h2><ol class="drt-soru">%s</ol><p class="note">%s</p></div>' % (e(s['kno']), e(s['title']),
            ''.join('<li><span class="drt-uz">%s</span><button type="button" class="btn" data-cevap>Cevabı göster</button><span class="drt-cv" hidden><b>%s</b><small>%s</small></span></li>' % tuple(e(x) for x in q) for q in s['sorular']), e(s['note']))
    else: h = slide_html(s)
    return okla(h)

# Öğrencinin konu sayfasındaki kutunun yazısı (ders.html DA_SUNUM)
TANIT = {13: 'Döngü nedir, nasıl yazılır? Sayfaları sırayla çevir, robotu kendin yürüt. Sonra çalışma kâğıdına geç.'}
def tanit(): return {'ozelislemvealgoritma-%d' % n: TANIT[n] for n in S}

def uret(slide_html): return {str(n): [sayfa(s, slide_html) for s in l] for n, l in S.items()}
