# -*- coding: utf-8 -*-
"""Kitabın sınıf sunumu (PPTX). Önce: python3 uret.py && node bas.js <klasör> gorsel ; sonra: python3 sunum.py <klasör>"""
import sys, pathlib
from PIL import Image
from pptx import Presentation
from pptx.util import Inches as I, Pt
from pptx.dml.color import RGBColor as RGB
from pptx.enum.shapes import MSO_SHAPE as SH
from pptx.enum.text import PP_ALIGN as AL, MSO_ANCHOR as AN
import bloklar as B
K = pathlib.Path(sys.argv[1]); IMG = K / "img"
P = Presentation(); P.slide_width, P.slide_height = I(13.333), I(7.5)
BOL = {1: ("2563EB", "Bilgisayarı Tanıyalım"), 2: ("059669", "Algoritma ve Akış Şeması"), 3: ("EA580C", "Kodlamanın Temel Fikirleri"), 4: ("7C4DCC", "Scratch Komutları"), 5: ("DB2777", "Projeler")}
KOYU = "1E293B"; rk = RGB.from_string; F = BOL[1][0]

def acik(h, o=.1): return "".join(f"{int(255-(255-int(h[i:i+2],16))*o):02X}" for i in (0, 2, 4))
def sekil(s, x, y, w, h, renk, tip=SH.RECTANGLE, yuv=None):
    q = s.shapes.add_shape(tip, I(x), I(y), I(w), I(h)); q.fill.solid(); q.fill.fore_color.rgb = rk(renk); q.line.fill.background(); q.shadow.inherit = False
    if yuv is not None: q.adjustments[0] = yuv
    return q
def yaz(s, x, y, w, h, metin, b=24, renk=KOYU, kalin=False, hiza=AL.LEFT, dikey=AN.TOP, ara=6):
    t = s.shapes.add_textbox(I(x), I(y), I(w), I(h)).text_frame; t.word_wrap = True; t.vertical_anchor = dikey
    for i, m in enumerate(metin if isinstance(metin, (list, tuple)) else [metin]):
        p = t.paragraphs[0] if i == 0 else t.add_paragraph(); p.alignment = hiza; p.space_after = Pt(ara)
        for j, parca in enumerate(m.split("**")):
            if parca:
                q = p.add_run(); q.text = parca; q.font.size = Pt(b); q.font.bold = kalin or j % 2 == 1; q.font.color.rgb = rk(renk); q.font.name = "Calibri"
def resim(s, ad, x, y, w, h, sol=False):
    f = IMG / f"{ad}.png"; a, b = Image.open(f).size; o = min(w / a, h / b)
    s.shapes.add_picture(str(f), I(x if sol else x + (w - a * o) / 2), I(y + (h - b * o) / 2), I(a * o), I(b * o))
def slayt(bas, not_=""):
    s = P.slides.add_slide(P.slide_layouts[5]); s.background.fill.solid(); s.background.fill.fore_color.rgb = rk("FFFFFF")
    t = s.shapes.title; t.left, t.top, t.width, t.height = I(.6), I(.35), I(12.1), I(.9)
    t.text_frame.text = bas; t.text_frame.vertical_anchor = AN.MIDDLE; p = t.text_frame.paragraphs[0]; p.alignment = AL.LEFT; r = p.runs[0].font; r.size, r.bold, r.name = Pt(38), True, "Calibri"; r.color.rgb = rk(F if F not in ("FFBF00", "FFAB19") else KOYU)
    yaz(s, 11.9, 6.98, .9, .4, str(len(P.slides)), 14, "64748B", hiza=AL.RIGHT)
    if not_: s.notes_slide.notes_text_frame.text = not_
    return s
def bolum(n, alt, not_=""):
    global F; F = BOL[n][0]; s = slayt(BOL[n][1], not_); s.background.fill.fore_color.rgb = rk(F); t = s.shapes.title
    t.top, t.left, t.width, t.height = I(2.7), I(3.9), I(8.8), I(1.2); t.text_frame.paragraphs[0].runs[0].font.size = Pt(50); t.text_frame.paragraphs[0].runs[0].font.color.rgb = rk("FFFFFF")
    yaz(s, 1, 2.1, 2.6, 3, str(n), 170, "FFFFFF", True, AL.CENTER, AN.MIDDLE); yaz(s, 3.9, 3.95, 8.5, 1.4, alt, 26, "FFFFFF")
def gm(bas, ad, m, not_="", o=7.2, b=25, ters=False):
    """görsel + metin"""
    s = slayt(bas, not_); w = 12.1 - o - .4
    resim(s, ad, .6 if not ters else .6 + w + .4, 1.45, o, 5.4); yaz(s, .6 + o + .4 if not ters else .6, 1.5, w, 5.3, m, b, dikey=AN.MIDDLE, ara=12); return s
def buyuk(bas, ad, alt="", not_=""):
    s = slayt(bas, not_); resim(s, ad, .6, 1.35, 12.1, 4.75 if alt else 5.5)
    if alt: yaz(s, .6, 6.2, 11.3, .8, alt, 24, hiza=AL.CENTER, dikey=AN.MIDDLE)
def kart(bas, l, not_="", n=3, ust=1.5, alt=None):
    """l: [(görsel|None, başlık, metin)]"""
    s = slayt(bas, not_); sat = -(-len(l) // n); w = (12.1 - .25 * (n - 1)) / n; H = (6.75 if not alt else 5.95) - ust; h = (H - .25 * (sat - 1)) / sat
    for i, (g, a, m) in enumerate(l):
        x, y = .6 + (i % n) * (w + .25), ust + (i // n) * (h + .25); sekil(s, x, y, w, h, acik(F), SH.ROUNDED_RECTANGLE, .06)
        gh = (h - 1.25 if sat > 1 else h * .5) if g else 0
        if g: resim(s, g, x + .2, y + .12, w - .4, gh)
        yaz(s, x + .12, y + gh + .12, w - .24, h - gh - .15, ["**" + a + "**", m], 20 if sat > 1 else 24, hiza=AL.CENTER if g else AL.LEFT, dikey=AN.TOP if g else AN.MIDDLE, ara=1)
    if alt: yaz(s, .6, 6.1, 11.3, .8, alt, 24, hiza=AL.CENTER, dikey=AN.MIDDLE)
def tablo(bas, sat, gen, not_="", b=22, alt=None):
    s = slayt(bas, not_); h = min(.78, (4.6 if alt else 5.3) / len(sat)); q = s.shapes.add_table(len(sat), len(gen), I(.6), I(1.5), I(sum(gen)), I(h * len(sat))).table
    for j, w in enumerate(gen): q.columns[j].width = I(w)
    for i, r in enumerate(sat):
        for j, m in enumerate(r):
            c = q.cell(i, j); c.text = m; c.vertical_anchor = AN.MIDDLE; c.fill.solid(); c.fill.fore_color.rgb = rk(F if i == 0 else acik(F) if i % 2 else "FFFFFF"); f = c.text_frame.paragraphs[0].runs[0].font; f.size, f.name, f.bold = Pt(b), "Calibri", i == 0 or j == 0; f.color.rgb = rk("FFFFFF" if i == 0 else KOYU)
    if alt: yaz(s, .6, 6.15, 11.3, .8, alt, 24, dikey=AN.MIDDLE)
def soru(bas, l, not_=""):
    s = slayt(bas, not_); y = 1.55; h = 5.2 / len(l)
    for i, m in enumerate(l):
        q = sekil(s, .6, y + i * h + (h - .7) / 2, .7, .7, F, SH.OVAL); q.text_frame.text = str(i + 1); p = q.text_frame.paragraphs[0]; p.alignment = AL.CENTER; p.runs[0].font.size = Pt(24); p.runs[0].font.bold = True; p.runs[0].font.color.rgb = rk("FFFFFF")
        yaz(s, 1.6, y + i * h, 11, h, m, 26, dikey=AN.MIDDLE, ara=0)

# ---- Kapak
s = slayt("Sıfırdan Zirveye", "Beş bölümlük sunum. Bir derste bitirilmez; her bölüm en az bir oturumdur. Ayrıntılar ve cevaplar kitapta."); s.background.fill.fore_color.rgb = rk("7DD3FC")
sekil(s, 0, 6.5, 4.3, 1, "59C059"); s.shapes.add_picture(str(IMG / "kapak-dag.png"), I(4.2), I(1.25), width=I(9.133)); t = s.shapes.title; t.top, t.width, t.height = I(1.1), I(6.5), I(1.9); t.text_frame.word_wrap = True; t.text_frame.paragraphs[0].runs[0].font.size = Pt(66); t.text_frame.paragraphs[0].runs[0].font.color.rgb = rk("0B4F8C")
yaz(s, .6, 3.05, 4.6, 1.3, "Bilgisayar, Algoritma ve Scratch", 28, KOYU, True); yaz(s, .6, 6.6, 5, .6, "Fettah Öğretmen", 24, KOYU, True)

# ---- 1
bolum(1, "Bilgisayar nedir, içinde neler var, nasıl çalışır?")
kart("Bilgisayar nedir?", [("ikon-klavye", "Alır", "Bilgi içeri girer."), ("ikon-islemci", "İşler", "Hesaplar, karar verir."), ("ikon-ssd", "Saklar", "Dosyanı unutmaz."), ("ikon-monitor", "Gösterir", "Sonucu sana verir.")], "Sor: Evinizde içinde gizli bilgisayar olan 5 eşya sayın. (Çamaşır makinesi, asansör, araba, televizyon...)", 4, alt="Komutları sırayla ve çok hızlı yapan elektronik makinedir.")
buyuk("Giriş, işlem, çıkış", "giris-cikis", "Meyve suyu makinesi gibi: portakal girer, sıkılır, meyve suyu çıkar.", "Hesap makinesi, şarkı açma ve bankamatik örneklerini öğrencilere sor: giriş ne, işlem ne, çıkış ne?")
kart("Donanım ve yazılım", [("ikon-klavye", "Donanım", "Elle tutulan parçalar: ekran, fare, işlemci."), ("ikon-monitor", "Yazılım", "Programlar: Scratch, Paint, oyunlar, Pardus.")], "Piyano donanım, çalınan şarkı yazılımdır. Bir parça söyle, sınıf “donanım” ya da “yazılım” diye cevap versin.", 2, alt="Piyano donanımdır, çalınan şarkı yazılımdır.")
buyuk("Dış donanım: 1'den 9'a kim kimdir?", "masa", "1 Kasa · 2 Monitör · 3 Klavye · 4 Fare · 5 Hoparlör · 6 Yazıcı · 7 Kamera · 8 Mikrofon · 9 Kulaklık", "Önce alttaki cevap yazısını kapat, numaraları sınıfa sor.")
kart("Giriş birimleri", [("ikon-klavye", "Klavye", "Yazı girer."), ("ikon-fare", "Fare", "Tıklar, sürükler."), ("ikon-mikrofon", "Mikrofon", "Sesi alır."), ("ikon-kamera", "Kamera", "Görüntüyü alır."), ("ikon-tarayici", "Tarayıcı", "Kâğıdı resme çevirir."), ("ikon-oyunkolu", "Oyun kolu", "Oyunu yönetir.")])
kart("Çıkış birimleri ve iki yönlüler", [("ikon-monitor", "Monitör", "Çıkış"), ("ikon-hoparlor", "Hoparlör", "Çıkış"), ("ikon-yazici", "Yazıcı", "Çıkış"), ("ikon-projeksiyon", "Projeksiyon", "Çıkış"), ("ikon-dokunmatik", "Dokunmatik ekran", "Giriş + çıkış"), ("ikon-usb", "USB bellek", "Giriş + çıkış"), ("ikon-kulaklik", "Mikrofonlu kulaklık", "Giriş + çıkış"), ("ikon-modem", "Modem", "Giriş + çıkış")], n=4)
gm("Kasanın kapağını açalım", "kasa-ici", ["**1** Anakart", "**2** İşlemci ve fanı", "**3** RAM", "**4** Ekran kartı", "**5** Güç kaynağı", "**6** SSD", "**7** Sabit disk", "**8** Kasa fanı"], "Varsa eski bir kasa getirip fişi takılı değilken göster. Güç kaynağının içi asla açılmaz.", 7.6, 24)
kart("Kim ne iş yapar?", [("ikon-islemci", "İşlemci = beyin", "Hesaplar, karar verir."), ("ikon-anakart", "Anakart = sinirler", "Herkesi bağlar."), ("ikon-ram", "RAM = çalışma masası", "Geçici tutar."), ("ikon-ssd", "SSD = hızlı dolap", "Kalıcı saklar."), ("ikon-hdd", "HDD = büyük depo", "Kalıcı saklar, yavaştır."), ("ikon-ekrankarti", "Ekran kartı = ressam", "Görüntü çizer."), ("ikon-guc", "Güç kaynağı = kalp", "Elektrik dağıtır."), ("ikon-fan", "Fan = ter atma", "Serinletir.")], "Canlandırma: 8 öğrenci birer parça olsun, “boşluk tuşuna basıldı” haberini elden ele taşısın.", 4)
buyuk("RAM ile disk arasındaki fark", "ram-disk", "Kaydetmeden kapatırsan masadaki silinir, raftaki kalır. Sık sık kaydet!")
tablo("Bilgi nasıl ölçülür?", [["Birim", "Ne kadar?", "Örnek"], ["1 bit", "0 ya da 1", "En küçük bilgi"], ["1 bayt", "8 bit", "Bir harf"], ["1 KB", "1024 bayt", "Kısa bir yazı"], ["1 MB", "1024 KB", "Bir fotoğraf birkaç MB"], ["1 GB", "1024 MB", "Uzunca bir video"], ["1 TB", "1024 GB", "Kocaman bir arşiv"]], [2.6, 3.8, 5.7], "4 MB'lık fotoğraftan 1 GB'a kaç tane sığar? 1024 / 4 = 256.")
gm("Bilgisayarın dili: 0 ve 1", "piksel", ["Anahtar **kapalı** ise 0, **açık** ise 1.", "Kartlar: **16, 8, 4, 2, 1**", "13 = 8 + 4 + 1 → **01101**", "18 = 16 + 2 → **10010**", "Ekran da **piksel** denen minik karelerden oluşur."], "5 öğrenci kart tutsun, sınıf sayı söylesin, kartlar açılıp kapansın. 7 = 00111, 21 = 10101.", 5.2, 27)
soru("Bilmece zamanı", ["Bana “beyin” derler. Ben kimim?", "Elektrik gidince her şeyi unuturum. Ben kimim?", "Kuyruğum var, adım hayvan adı. Ben kimim?", "Bütün parçalar bana takılır. Ben kimim?"], "Cevaplar: işlemci, RAM, fare, anakart.")
# ---- 2
bolum(2, "Bir işi adım adım anlatmayı ve çizmeyi öğreniyoruz.")
kart("Algoritma nedir?", [(None, "Tost yapmak", "1. Ekmeği aç. 2. Peynir koy. 3. Makineye yerleştir. 4. 3 dakika bekle. 5. Çıkar ve ye."), (None, "Diş fırçalamak", "1. Fırçayı al. 2. Macun sür. 3. 2 dakika fırçala. 4. Ağzını çalkala. 5. Fırçanı yıka."), (None, "Çiçek sulamak", "1. Toprağa dokun. 2. Kuruysa su getir. 3. Toprağı ıslat. 4. Fazla suyu dök.")], "Algoritma sözcüğü matematikçi Hârizmî'nin adından gelir.", alt="Bir işi yapmak için izlenen **sıralı ve açık adımlara** algoritma denir.")
kart("İyi bir algoritma nasıl olur?", [(None, "Açıktır", "“Biraz yürü” değil, “10 adım yürü”."), (None, "Sıralıdır", "Hangi adımın önce geldiği bellidir."), (None, "Biter", "Bir sonu vardır."), (None, "İşe yarar", "Sonunda istediğimiz olur.")], "Robot arkadaş oyunu: Bir öğrenci robot olur, sınıf onu yalnız “ileri 1 adım, sağa dön, sola dön” ile kapıya götürür.", 2)
gm("Robi'yi yıldıza götür", "labirent-kagit", ["Gri kareler duvar.", "Komutlar: **→** sağa 1, **↓** aşağı 1", "Hangi yoldan gidersin?", "En az kaç komut gerekir?"], "En az 8 komut. Bir çözüm: sağ, sağ, sağ, aşağı, aşağı, sağ, aşağı, aşağı.", 5.6, 28)
tablo("Akış şemasının şekilleri", [["Şekil", "Adı", "Ne zaman?"], ["Oval", "Başla / Bitir", "En başta ve en sonda"], ["Dikdörtgen", "İşlem", "Bir iş yapılırken"], ["Paralelkenar", "Giriş / Çıkış", "Sorarken ya da gösterirken"], ["Eşkenar dörtgen", "Karar", "Cevap evet ya da hayır ise"], ["Altıgen", "Döngü", "Sayılı tekrar varken"], ["Ok", "Yön", "Sıradaki adımı gösterirken"]], [3.4, 3.3, 5.4], "Her şekli tahtaya çiz, öğrenciler elleriyle havada çizsin.")
s = slayt("1. Sıralı akış", "Soldaki tost, sağdaki iki sayıyı toplama."); resim(s, "akis-tost", .6, 1.35, 3.6, 5.6); resim(s, "akis-topla", 4.4, 1.35, 3.6, 5.6); resim(s, "kod-topla", 8.2, 1.35, 4.5, 5.4)
s = slayt("2. Kararlı akış", "Sorunun cevabına göre yalnız bir yoldan gidilir."); resim(s, "akis-karar", .6, 1.3, 6.3, 5.6); resim(s, "kod-yagmur", 7.2, 1.5, 5.5, 5)
gm("3. Döngülü akış", "akis-dongu", ["Kırmızı ok başa döner.", "Cevap **Hayır** ise bir tur daha.", "Sayaç 10 olunca **Evet** yolundan çıkarız.", "Çıkış şartı olmazsa döngü hiç bitmez: **sonsuz döngü**."], "Bir öğrenci top zıplatsın, sınıf sayacı yüksek sesle söylesin.", 6)
gm("Üçü bir arada: Sayı tahmin oyunu", "akis-tahmin", ["**Sıralı** kısım nerede?", "Kaç tane **karar** var?", "**Döngü** nereye dönüyor?", "Hadi bir arkadaşınla oyna!"], "İki karar var. Döngü “Tahminini sor” adımına döner. Hep ortadaki sayı söylenirse en fazla 7 tahminde bulunur.", 7)
# ---- 3
bolum(3, "Değişken, döngü, koşul, fonksiyon ve parametre")
s = slayt("Değişken: adı olan kutu", "Koddan sonra puan sırasıyla 0, 5, 10, 3, 2 olur."); [resim(s, a, .6 + i * 2.3, 1.4, 2.1, 1.8) for i, a in enumerate(("kutu-puan", "kutu-can", "kutu-isim"))]
yaz(s, .6, 3.5, 6.6, 3.3, ["Kutunun **adı** değişmez, **içindeki** değişir.", "**yap:** boşaltır, yenisini koyar.", "**kadar değiştir:** üstüne ekler.", "Sağdaki kodun sonunda puan kaç?"], 26); resim(s, "kod-puan", 7.6, 1.5, 5.1, 5)
s = slayt("Üç çeşit döngü", "Dönen rüzgârgülü sonsuz, kare sayılı, duvara giden araba şartlı döngüdür.")
for i, (a, b_, m) in enumerate((("kod-tekrarla", "Sayılı", "Sayısı belliyse"), ("kod-surekli", "Sonsuz", "Hep sürsün istiyorsan"), ("kod-olana", "Şartlı", "Bir şey olana kadar"))): sekil(s, .6 + i * 4.12, 1.5, 3.87, 5.2, acik(F), SH.ROUNDED_RECTANGLE, .05); yaz(s, .75 + i * 4.12, 1.65, 3.6, 1.3, ["**" + b_ + "**", m], 25, ara=0); resim(s, a, .8 + i * 4.12, 3.0, 3.47, 3.4)
s = slayt("Döngü içinde döngü", "İçteki kareyi çizer (4), dıştaki 10 kere çevirir. 10 x 36 = 360. Toplam 40 çizgi."); resim(s, "kod-ic-ice", .6, 1.35, 5, 5.5); resim(s, "kap-kareler", 6.6, 1.35, 5.8, 5.5)
s = slayt("Koşul: eğer, değilse", "Koşul yalnız bir kere sorar. Oyunda sürekli tekrarla içine konmalı."); resim(s, "kod-eger", .6, 2.3, 5.8, 3.4); resim(s, "kod-degilse", 6.9, 2.1, 5.8, 3.8); yaz(s, .6, 1.45, 5.8, .6, "Doğruysa yapar, değilse geçer.", 25, kalin=True); yaz(s, 6.9, 1.45, 5.8, .6, "İki yoldan birini mutlaka yapar.", 25, kalin=True); yaz(s, .6, 6.15, 11.3, .7, "Oyun boyunca kontrol etsin istiyorsan **sürekli tekrarla** içine koy.", 25)
s = slayt("Mantık: ve, veya, değil", "Ayağa kalk oyunu: Gözlüklü VE kıvırcık olanlar! Kırmızı VEYA mavi giyenler!")
for i, (a, b_, m) in enumerate((("kod-ve", "VE", "İkisi de doğru olmalı."), ("kod-veya", "VEYA", "Biri doğru olsa yeter."), ("kod-degil", "DEĞİL", "Cevabı tersine çevirir."))): sekil(s, .6, 1.5 + i * 1.78, 12.1, 1.55, acik(F), SH.ROUNDED_RECTANGLE, .12); yaz(s, .9, 1.5 + i * 1.78, 5, 1.55, ["**" + b_ + "**", m], 26, dikey=AN.MIDDLE, ara=0); resim(s, a, 6.1, 1.65 + i * 1.78, 6.3, 1.25)
s = slayt("Fonksiyon: kendi komutunu yap", "Tost makinesi benzetmesi: düğmesine basarsın, içindeki adımları kendi yapar."); resim(s, "makine-tost", .6, 1.35, 6.2, 2.4); yaz(s, .6, 3.95, 6.2, 2.9, ["Adımları **bir kere** öğret.", "Sonra yalnız **adını** söyle.", "Hata varsa **tek yerde** düzelt.", "Scratch'te yeri: **Bloklarım**"], 27); resim(s, "kod-zipla", 7.1, 1.5, 2.7, 5.2); resim(s, "kod-zipla-kullan", 10, 1.5, 2.8, 5.2)
s = slayt("Parametre: fonksiyona bilgi vermek", "Aynı tarif, farklı boyut."); resim(s, "makine-kare", .6, 1.35, 6.2, 2.4); resim(s, "kap-uckare", .6, 4, 2.7, 2.7); yaz(s, 3.6, 4, 3.4, 2.7, ["Tek tarif,", "**30, 60 ve 90** adımlık üç kare."], 26, dikey=AN.MIDDLE); resim(s, "kod-kare", 7.2, 1.5, 2.9, 5.2); resim(s, "kod-kare-kullan", 10.3, 1.5, 2.3, 5.2)
s = slayt("Haber ve liste", "Haber: teneffüs zili gibi. Duyan herkes kendi işini yapar. Liste kodunda Robi “muz” der."); yaz(s, .6, 1.4, 5.8, .9, "**Haber:** kuklalar birbirine seslenir.", 25); resim(s, "kod-haber1", .6, 2.1, 5.8, 2.6, True); resim(s, "kod-haber2", .6, 4.9, 5.8, 1.9, True); yaz(s, 6.9, 1.4, 5.8, .9, "**Liste:** çok gözlü dolap. Robi ne der?", 25); resim(s, "kod-liste", 6.9, 2.1, 5.8, 4.6, True)
gm("Böcek avı: iki hatayı bul", "kod-bocek", ["Her elma yiyişte puan **1 artmalı**.", "Ama artmıyor. Neden?", "İpucu 1: Kaç kere kontrol ediyor?", "İpucu 2: “yap” mı, “değiştir” mi?"], "1) Eğer, sürekli tekrarla içinde değil. 2) “1 yap” yerine “1 kadar değiştir” olmalı.", 6.4, 27)
# ---- 4
bolum(4, "Her renk bir görev. Her komutun tablosu kitapta.", "Komutların tamamı kitabın 4. bölümünde. Burada her renkten seçilmiş örnekler var.")
gm("Ekran turu", "ekran-turu", ["**1** Kod sekmesi", "**2** Kod alanı", "**3** Sahne", "**4** Bayrak ve dur", "**5** Kukla listesi", "**6** Sahne ayarı", "**7** Kostümler, Sesler", "**8** Kategoriler"], "Scratch'i aç, aynı yerleri canlı göster.", 8.6, 23)
gm("Sahnenin adresi: x ve y", "koordinat", ["**x** sağ-sol: -240 ile 240", "**y** yukarı-aşağı: -180 ile 180", "Tam orta: **x: 0 y: 0**", "Sol üst köşenin adresi ne?"], "Sol üst köşe x: -240, y: 180. Yerde bantla koordinat çizip öğrencileri yürütebilirsin.", 7.2, 27)
gm("Yönler", "yonler", ["Kukla **90** yönünde, yani sağa bakarak başlar.", "“10 adım git” baktığı yöne götürür.", "**değiştir** ekler, **yap** tam o sayıya koyar."], "", 5.6, 28)
SEC = {"Hareket": (0, 4, 13, 9), "Görünüm": (0, 5, 14, 9), "Ses": (0, 1, 7, 2), "Olaylar": (0, 1, 6, 7), "Kontrol": (0, 3, 6, 9), "Algılama": (0, 1, 4, 6), "Operatörler": (4, 5, 8, 11), "Değişkenler": (1, 2)}
for k in B.KATEGORI:
    F = k["renk"][1:]; st = [k["satir"][i] for i in SEC[k["ad"]]]; s = slayt(k["ad"] + " blokları", "Kodu birlikte kurun, sayıları değiştirip sonucu tahmin ettirin.\n" + "\n".join(f"- {n} Örnek: {o}" for _, n, o in st))
    sekil(s, 0, 0, .28, 7.5, F); yaz(s, .6, 1.2, 12, .6, k["soz"], 25); ms = [f"mini-{k['kod']}-{i}" for i in range(len(k["mini"]))]
    if k["ad"] == "Değişkenler": ms = ["kod-puan"]
    yaz(s, .6, 2.0, 5.2, .5, "Neler yapabiliriz?", 25, kalin=True); yaz(s, .6, 2.55, 5.3, 4.2, [o for _, _, o in st], 24, ara=14)
    w = 6.5 / len(ms); [resim(s, m, 6.2 + i * w, 1.95, w - .2, 4.9) for i, m in enumerate(ms)]
F = "FF6680"; s = slayt("Kalem: çizen kukla", "Kalem eklentisi sol alttaki düğmeden eklenir."); yaz(s, .6, 1.5, 5.6, 5, ["Sol alttan **eklenti ekle**, Kalem'i seç.", "**kalemi bastır:** çizmeye başlar.", "**kalemi kaldır:** iz bırakmaz.", "**tümünü sil:** tahtayı temizler."], 27, dikey=AN.MIDDLE, ara=14); resim(s, "mini-kalem", 6.8, 1.4, 5.6, 5.4)
# ---- 5
bolum(5, "Küçükten büyüğe altı oyun. Kodların tamamı kitapta.")
for ad, g_, m, n in (("1. Robi'yle tanış", "sahne-tanis", ["Adını sorar, seni adınla selamlar.", "Yaşına 1 ekler.", "**Öğrendiğimiz:** sıralı akış, soru-yanıt, değişken"], "Kodlar kitapta."),
    ("2. Yıldız avcısı", "sahne-yildiz", ["Ok tuşlarıyla yıldız topla.", "30 saniyen var.", "**Öğrendiğimiz:** döngü, koşul, puan, süre"], "Yıldızda iki ayrı bayrak kodu aynı anda çalışır."),
    ("3. Labirent", "sahne-labirent", ["Duvara değme, yıldıza ulaş.", "Duvara değersen adımını geri al.", "**Öğrendiğimiz:** renk algılama"], "Duvar rengini damlalıkla seçtir."),
    ("4. Sayı tahmin oyunu", "sahne-tahmin", ["Bilgisayar 1-100 arası sayı tutar.", "Sen bulana kadar ipucu verir.", "**Öğrendiğimiz:** şemadan koda geçiş"], "2. bölümdeki akış şemasını yanına aç."),
    ("5. Çiçek makinesi", "sahne-cicek", ["12 altıgen, her biri 30 derece dönük.", "Sayıları değiştir, yeni desen bul.", "**Öğrendiğimiz:** fonksiyon ve parametre"], "12 x 30 = 360."),
    ("6. Zıpla Robi! Zirve projesi", "sahne-zipla", ["Boşlukla zıpla, kaktüsten kaç.", "3 canın var.", "**Öğrendiğimiz:** yer çekimi, ikiz, haber, can"], "Hız her adımda 1 azalır; eksiye düşünce Robi iner.")):
    gm(ad, g_, m, n, 7, 28)
    if g_ == "sahne-tahmin": s = slayt("Sayı tahmin oyunu: kod"); resim(s, "proje-tahmin-0", .6, 1.3, 12.1, 5.7)
    if g_ == "sahne-cicek": s = slayt("Çiçek makinesi: kod"); resim(s, "proje-cicek-0", .6, 1.4, 6, 5.4); resim(s, "proje-cicek-1", 6.8, 1.4, 6, 5.4)
soru("Kendi oyununu tasarla", ["Kahramanın kim?", "Amacı ne, engeli ne?", "Hangi tuşlarla oynanacak?", "Hangi değişkenler lazım? (puan, can, süre)", "Oyun nasıl bitecek?"], "Önce kâğıda çizdir, sonra bilgisayara geçir.")
P.core_properties.title = "Sıfırdan Zirveye"; P.core_properties.author = "Fettah Öğretmen"
P.save(K / "sunum.pptx"); print(len(P.slides), "slayt")
