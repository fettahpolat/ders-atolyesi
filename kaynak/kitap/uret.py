# -*- coding: utf-8 -*-
"""“Sıfırdan Zirveye” kitabı: kitap.html üretir. PDF ve görseller için: node bas.js
Kullanım: python3 uret.py && node bas.js && python3 sunum.py"""
import html, pathlib
import cizim as C
from cizim import ikon, robi, robi_ic, svg, g, r, c, p, t
import bloklar as B

BUR = pathlib.Path(__file__).parent
SAYFA, ICINDEKILER = [], []
BOLUM = {1: ("#2563eb", "#eff6ff", "Bilgisayarı Tanıyalım"), 2: ("#059669", "#ecfdf5", "Algoritma ve Akış Şeması"),
         3: ("#ea580c", "#fff7ed", "Kodlamanın Temel Fikirleri"), 4: ("#7c4dcc", "#f5f3ff", "Scratch'in Bütün Komutları"),
         5: ("#db2777", "#fdf2f8", "Projeler: Zirveye Tırmanış")}


def sb(kod, o=.62, ad=""):
    return f'<pre class="sb" data-o="{o}"' + (f' data-img="{ad}"' if ad else "") + f'>{html.escape(kod)}</pre>'


def sayfa(b, baslik, ic, giris="", renk=None, cls="", ilk=False):
    f, s, ad = BOLUM[b]
    f = renk or f
    n = len(SAYFA) + 1
    ICINDEKILER.append((b, baslik, n))
    ust = f'<div class="bant"><i>{b}</i><span>{ad}</span></div>' if ilk else f'<div class="kose">{b}. Bölüm · {ad}</div>'
    SAYFA.append(f'<section class="s {cls}" style="--f:{f};--s:{s}" id="s{n}">{ust}<div class="ic {'ilk' if ilk else ''}"><h1>{baslik}</h1>'
                 + (f'<p class="giris">{giris}</p>' if giris else "") + ic + f'</div><footer><span>Sıfırdan Zirveye</span><b>{n}</b></footer></section>')


def kart(bas, ic, gor="", cls=""):
    return f'<div class="k {cls}">{gor}<div><h3>{bas}</h3><p>{ic}</p></div></div>'


def yatay(bas, ic, kod, o=.66, ad=""):
    return f'<div class="k yat"><div><h3>{bas}</h3><p>{ic}</p></div>{sb(kod, o, ad)}</div>'


def izgara(n, *k, cls=""):
    return f'<div class="iz {cls}" style="--n:{n}">' + "".join(k) + "</div>"


def robi_der(m, ek=None, bas="Robi diyor ki"):
    return f'<div class="robi-der">{robi("robi", **(ek or {}))}<div><b>{bas}</b><p>{m}</p></div></div>'


def dene(m, bas="Sıra sende"):
    return f'<div class="dene"><b>{bas}</b><p>{m}</p></div>'


def tablo(bas, sat, cls=""):
    return f'<table class="{cls}"><thead><tr>' + "".join(f"<th>{x}</th>" for x in bas) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{x}</td>" for x in s) + "</tr>" for s in sat) + "</tbody></table>"


def iki(a, b, o="1fr 1fr", cls=""):
    return f'<div class="iki {cls}" style="grid-template-columns:{o}"><div>{a}</div><div>{b}</div></div>'


def adimlar(*a):
    return '<ol class="ad">' + "".join(f"<li>{x}</li>" for x in a) + "</ol>"


NL = chr(10)
H2 = lambda s: f"<h2>{s}</h2>"

# ================================================================= Kapak ve harita
SAYFA.append("KAPAK"); SAYFA.append("HARITA"); SAYFA.append("HARITA2")

# ================================================================= 1. BÖLÜM
sayfa(1, "Bilgisayar nedir?", 
  H2("Bilgisayarın dört işi") + izgara(4, kart("Alır", "Tuşa basarsın, bilgi içeri girer."), kart("İşler", "Hesaplar, karşılaştırır, karar verir."), kart("Saklar", "Fotoğrafını, oyununu, ödevini tutar."), kart("Gösterir", "Sonucu ekranda gösterir, sesle duyurur."), cls="dort")
  + H2("Bilgisayar her yerde") + izgara(3, *[f'<div class="ur">{ikon(i)}<b>{a}</b><span>{m}</span></div>' for i, a, m in (
      ("monitor", "Masaüstü", "Masada durur, güçlüdür."), ("dizustu", "Dizüstü", "Katlanır, çantaya girer."), ("dokunmatik", "Tablet ve telefon", "Ekranına dokunursun."),
      ("oyunkolu", "Oyun konsolu", "Oyun için yapılmıştır."), ("saat", "Akıllı saat", "Adımını sayar, saati gösterir."), ("modem", "Modem", "Evine interneti dağıtır."))])
  + dene("Çamaşır makinesi, trafik lambası, asansör ve araba... Hepsinin içinde küçük bir bilgisayar çalışır. Evinde ya da sokağında gizli bilgisayar olan <b>5 eşya</b> bul ve yaz.", "Gizli bilgisayar avı")
  + robi_der("Bilgisayar çok hızlıdır ama kendi kendine bir şey istemez. Ne yapacağını ona insanlar söyler. Bu kitabın sonunda sen de söyleyeceksin!", C.EL_SALLA),
  "Bilgisayar; bilgiyi alan, işleyen, saklayan ve sonucu bize gösteren elektronik bir makinedir. Verdiğimiz komutları sırayla ve çok hızlı yapar.", ilk=True)

sayfa(1, "Bilgisayarın yolculuğu",
  '<div class="zaman">' + "".join(f'<div><i>{y}</i><section><h3>{b}</h3><p>{m}</p></section></div>' for y, b, m in (
    ("Çok eskiden", "Abaküs", "İnsanlar boncukları kaydırarak hesap yapıyordu. Elektrik yoktu, hesap yine vardı."),
    ("800'ler", "Hârizmî", "Büyük matematikçi Hârizmî, işlemleri adım adım yazdı. “Algoritma” sözcüğü onun adından gelir."),
    ("1843", "Ada Lovelace", "Daha bilgisayar yapılmadan, bir hesap makinesi için adım adım komutlar yayımladı. İlk programcılardan sayılır."),
    ("1946", "ENIAC", "Koca bir salonu dolduran, yaklaşık 30 ton ağırlığında bir bilgisayar tanıtıldı."),
    ("1960", "Türkiye'nin ilk bilgisayarı", "Karayolları Genel Müdürlüğü'ne kuruldu. Yol hesaplarında kullanıldı."),
    ("1970-80'ler", "Evlere giren bilgisayar", "Bilgisayar küçüldü, ucuzladı ve masaların üstüne kondu."),
    ("2007", "Scratch", "Çocukların blokları birleştirerek kod yazabilmesi için herkese açıldı."),
    ("Bugün", "Cebimizdeki bilgisayar", "Telefonun, o koca salonu dolduran ENIAC'tan kat kat hızlıdır.")))
  + "</div>" + dene("Büyüklerine sor: İlk bilgisayarını ne zaman gördü? O bilgisayarda neler yapılıyordu? Cevabı defterine yaz, sınıfta anlat.", "Röportaj yap"),
  "Bugün cebimize sığan bilgisayarlar eskiden bir salonu dolduruyordu.")

sayfa(1, "Bilgisayar nasıl çalışır?", C.giris_cikis()
  + H2("Meyve suyu makinesi gibi düşün") + izgara(4, kart("Giriş", "Portakalı makineye koyarsın."), kart("İşlem", "Makine portakalı sıkar."), kart("Çıkış", "Bardağa meyve suyu dolar."), kart("Depolama", "Kalanı şişeye koyup dolaba kaldırırsın."), cls="dort")
  + H2("Gerçek örnekler") + tablo(["Ne yapıyorsun?", "Giriş", "İşlem", "Çıkış"], [
    ["Hesap makinesinde 5 + 3", "Tuşlara basmak", "5 ile 3'ü toplamak", "Ekranda 8"],
    ["Şarkı açmak", "Fareyle tıklamak", "Ses dosyasını okumak", "Hoparlörden müzik"],
    ["Oyunda zıplamak", "Boşluk tuşu", "Yeni yeri hesaplamak", "Karakterin zıplaması"],
    ["Fotoğraf çekmek", "Kameraya gelen ışık", "Işığı resme çevirmek", "Ekranda fotoğraf"]])
  + dene("Bankamatikten para çekerken giriş, işlem ve çıkış nedir? Market kasasında ürün okutulurken peki?"),
  "Bilgisayarda her iş aynı yoldan geçer: <b>giriş → işlem → çıkış</b>. Gerekirse sonuç saklanır.")

sayfa(1, "Donanım ve yazılım", iki(
    kart("Donanım", "Bilgisayarın <b>elle tutulan</b> parçalarıdır. Düşerse kırılır.<br><br>Ekran, klavye, fare, işlemci, yazıcı.", ikon("klavye")),
    kart("Yazılım", "Donanıma ne yapacağını söyleyen <b>programlardır</b>. Görürsün ama eline alamazsın.<br><br>Scratch, oyunlar, internet tarayıcısı, Paint.", ikon("dizustu")), cls="esit")
  + H2("Benzetelim") + tablo(["Donanım", "Yazılım"], [["Piyano", "Çalınan şarkı"], ["Mutfak ve tencere", "Yemek tarifi"], ["Futbol sahası ve top", "Oyunun kuralları"]])
  + H2("İşletim sistemi: apartman yöneticisi") + "<p>Bilgisayar açılınca ilk çalışan büyük yazılım <b>işletim sistemidir</b>. Programları açar, dosyaları yerleştirir, donanımla yazılımı konuşturur. Bilgisayarda Windows, macOS, Linux ve Pardus; telefonda Android ve iOS vardır.</p>"
  + izgara(3, kart("Sistem yazılımı", "Bilgisayarı yönetir.<br>Windows, Pardus, Android"), kart("Uygulama yazılımı", "Bir işimizi görür.<br>Paint, Word, tarayıcı, oyun"), kart("Programlama yazılımı", "Yeni yazılım yapmaya yarar.<br>Scratch, Python"))
  + dene("Hangisi donanım, hangisi yazılım? <b>Mikrofon · hesap makinesi uygulaması · USB bellek · Scratch · hoparlör · Android</b>")
  + robi_der("Donanım bedenim, yazılım aklımdır. Biri olmadan öteki işe yaramaz."),
  "Bilgisayar iki şeyin takım çalışmasıdır.")

DIS = [("Kasa", "Bilgisayarın asıl parçaları içindedir."), ("Monitör", "Görüntüyü gösterir."), ("Klavye", "Yazı ve komut girer."), ("Fare", "İmleci oynatır, tıklar."), ("Hoparlör", "Sesi duyurur."),
       ("Yazıcı", "Ekrandakini kâğıda basar."), ("Kamera", "Görüntünü bilgisayara verir."), ("Mikrofon", "Sesini bilgisayara verir."), ("Kulaklık", "Sesi yalnız sana duyurur.")]
sayfa(1, "Dış donanım: masanın üstü", C.masa() + '<div class="liste-no">' + "".join(f"<div><i>{i+1}</i><p><b>{a}</b> {m}</p></div>" for i, (a, m) in enumerate(DIS)) + "</div>"
  + H2("Kablolar nereye takılır?") + izgara(4, kart("USB", "Klavye, fare, bellek, yazıcı"), kart("HDMI", "Monitör, projeksiyon, televizyon"), kart("Ses girişi", "Kulaklık, hoparlör, mikrofon"), kart("Ağ (Ethernet)", "Kabloyla internet"), cls="dort")
  + dene("Kendi sınıfındaki bilgisayara bak. Bu 9 parçadan hangileri var? Kaç tane kablo sayabildin?"),
  "Kasanın dışında duran, elimizle kullandığımız parçalara <b>dış donanım</b> ya da <b>çevre birimi</b> denir.")

def dk(i, a, m): return f'<div class="dk">{ikon(i, ver=True)}<b>{a}</b><span>{m}</span></div>'
sayfa(1, "Giriş mi, çıkış mı?",
  '<div class="grup" style="--g:#2563eb"><h2>Giriş birimleri <small>bilgi içeri girer</small></h2><div class="dkz">' + "".join(dk(*x) for x in (("klavye", "Klavye", "Yazı yazar"), ("fare", "Fare", "Tıklar, sürükler"), ("mikrofon", "Mikrofon", "Sesi alır"), ("kamera", "Kamera", "Görüntüyü alır"), ("tarayici", "Tarayıcı", "Kâğıdı resme çevirir"), ("oyunkolu", "Oyun kolu", "Oyunu yönetir"))) + "</div></div>"
  + '<div class="grup" style="--g:#059669"><h2>Çıkış birimleri <small>sonuç dışarı çıkar</small></h2><div class="dkz">' + "".join(dk(*x) for x in (("monitor", "Monitör", "Gösterir"), ("hoparlor", "Hoparlör", "Duyurur"), ("yazici", "Yazıcı", "Kâğıda basar"), ("projeksiyon", "Projeksiyon", "Duvara yansıtır"))) + "</div></div>"
  + '<div class="grup" style="--g:#7c3aed"><h2>Hem giriş hem çıkış <small>iki yönlü çalışır</small></h2><div class="dkz">' + "".join(dk(*x) for x in (("dokunmatik", "Dokunmatik ekran", "Gösterir ve dokunuşu alır"), ("kulaklik", "Mikrofonlu kulaklık", "Duyurur ve sesini alır"), ("usb", "USB bellek", "Dosya alır, dosya verir"), ("modem", "Modem", "İnternete gönderir, getirir"))) + "</div></div>"
  + robi_der("Kendine sor: Bilgi bilgisayara <b>doğru mu</b> gidiyor, bilgisayardan <b>bana mı</b> geliyor? Bana geliyorsa çıkıştır."),
  "Okun yönüne bak: Bilgi bilgisayara gidiyorsa giriş, bilgisayardan geliyorsa çıkış birimidir.")

IC = [("Anakart", "Bütün parçaları birbirine bağlayan büyük kart."), ("İşlemci ve fanı", "Fanın altında, bilgisayarın beyni var."), ("RAM", "Açık programların kısa süreli belleği."), ("Ekran kartı", "Görüntüleri hazırlar."),
      ("Güç kaynağı", "Parçalara uygun elektriği dağıtır."), ("SSD", "Hızlı ve sessiz kalıcı depo."), ("Sabit disk (HDD)", "İçinde dönen plaka olan depo."), ("Kasa fanı", "Sıcak havayı değiştirir.")]
sayfa(1, "İç donanım: kasanın kapağını açalım", C.kasa_ici() + '<div class="liste-no">' + "".join(f"<div><i>{i+1}</i><p><b>{a}</b> {m}</p></div>" for i, (a, m) in enumerate(IC)) + "</div>"
  + '<div class="uyari"><b>Dikkat!</b> Kasayı kendi başına açma. Önce fiş çekilir, yanında mutlaka bir büyük olur. Güç kaynağının içi hiçbir zaman açılmaz.</div>',
  "Kasa bir ev gibidir. Evin içinde herkesin ayrı bir görevi vardır. Resimdeki numaraları aşağıdaki listeyle eşleştir.")

def ick(i, a, bz, m): return f'<div class="ick">{ikon(i, ver=True)}<div><h3>{a}</h3><em>{bz}</em><p>{m}</p></div></div>'
sayfa(1, "Kim ne iş yapar?", '<div class="ickz">' + "".join(ick(*x) for x in (
    ("islemci", "İşlemci (CPU)", "Beyin", "Hesaplar ve karar verir. Saniyede milyarlarca küçük adım atar."),
    ("anakart", "Anakart", "Sinir sistemi ve iskelet", "Her parça ona takılır, haberler onun yollarından geçer."),
    ("ram", "RAM (bellek)", "Çalışma masası", "O an açık olanları tutar. Elektrik gidince boşalır."),
    ("ssd", "SSD", "Hızlı dolap", "Dosyaları kalıcı saklar. İçinde dönen parça yoktur, hızlıdır."),
    ("hdd", "Sabit disk (HDD)", "Büyük depo", "Dönen plakalara yazar. Genelde daha ucuz ama daha yavaştır."),
    ("ekrankarti", "Ekran kartı (GPU)", "Ressam", "Oyunların ve videoların görüntüsünü hızla çizer."),
    ("guc", "Güç kaynağı", "Kalp", "Prizdeki elektriği parçalara uygun hâle getirip dağıtır."),
    ("fan", "Fan", "Ter atma sistemi", "Isınan parçaları serinletir. Duyduğun vızıltı odur."))) + "</div>"
  + dene("8 öğrenci birer parça olsun. “Boşluk tuşuna basıldı!” diye başlayın. Haber sırayla kimden kime gider? Klavye → anakart → işlemci → RAM → ekran kartı → monitör yolunu canlandırın.", "Canlandırma oyunu"),
  "Bilgisayarı insan vücuduna benzetelim. Benzetmeler birebir aynı değildir ama akılda tutmayı kolaylaştırır.")

sayfa(1, "RAM ile disk, bir de bayt merdiveni", C.ram_disk()
  + "<p>Ödev yaparken kitabı raftan alıp <b>masana</b> koyarsın. İşin bitince <b>rafa</b> kaldırırsın. Bilgisayar da programı diskten alır, RAM'e koyar, orada çalıştırır. Kaydetmeden kapatırsan masadaki silinir, raftaki kalır.</p>"
  + H2("Bilgi nasıl ölçülür?") + '<div class="merdiven">' + "".join(f'<div style="--h:{h}mm"><b>{a}</b><span>{m}</span><i>{o}</i></div>' for h, a, m, o in (
     (30, "1 bit", "0 ya da 1", "En küçük bilgi"), (35, "1 bayt", "8 bit", "Bir harf"), (40, "1 KB", "1024 bayt", "Kısa bir yazı"), (46, "1 MB", "1024 KB", "Bir fotoğraf birkaç MB"), (51, "1 GB", "1024 MB", "Uzunca bir video"), (57, "1 TB", "1024 GB", "Kocaman bir arşiv"))) + "</div>"
  + dene("Bir fotoğraf 4 MB olsun. 1 GB (1024 MB) belleğe kaç fotoğraf sığar? İpucu: 1024'ü 4'e böl.")
  + robi_der("<b>Sık sık kaydet!</b> Elektrik giderse kaydetmediğin her şey RAM'le birlikte uçar.", C.SASKIN), "İkisi de bilgi tutar ama işleri çok farklıdır.")

sayfa(1, "Bilgisayarın dili: 0 ve 1",
  "<p>İşlemcinin içinde milyarlarca minik anahtar vardır. Her anahtar ya <b>kapalı (0)</b> ya <b>açık (1)</b> olur. Tıpkı lamba gibi. Yazı, resim, ses, oyun... hepsi sonunda 0 ve 1 olur.</p>"
  + H2("Kartlarla sayı yazalım") + iki(C.ikili_kart([0, 1, 1, 0, 1]), "<p>Açık kartların noktalarını topla:<br><b>8 + 4 + 1 = 13</b></p><p>Demek ki 13 sayısı bilgisayar dilinde <b>01101</b>.</p>", "1.2fr 1fr", "orta")
  + iki(C.ikili_kart([1, 0, 0, 1, 0]), "<p>Bu kaç eder?<br>16 + 2 = <b>18</b>, yani <b>10010</b>.</p>", "1.2fr 1fr", "orta")
  + iki(H2("Harfler") + "<p>Her harfin bir numarası vardır. Büyük <b>A</b> harfinin numarası 65'tir. Bilgisayar onu <b>01000001</b> diye saklar.</p>" + H2("Renkler") + "<p>Ekran minik karelerden oluşur. Bu karelerin her birine <b>piksel</b> denir. Bilgisayar her pikselin rengini sayı olarak tutar.</p>", '<div class="ortala">' + C.piksel() + "<p>8 x 8 = 64 pikselden bir gülen yüz</p></div>", "1.5fr 1fr")
  + dene("Beş kart hazırla: 16, 8, 4, 2, 1. Kartları açıp kapatarak <b>7</b>, <b>21</b> ve kendi <b>yaşını</b> yaz. En büyük kaç yazabilirsin?"),
  "Bilgisayar Türkçe ya da İngilizce bilmez. Yalnız iki şeyi anlar: var ve yok.")

sayfa(1, "Bir tuşa bastığında neler olur?", '<div class="yol">' + "".join(f'<div>{ikon(i)}<section><b>{n}. {a}</b><p>{m}</p></section></div>' for n, (i, a, m) in enumerate((
    ("klavye", "Klavye haber verir", "“Boşluk tuşuna basıldı” bilgisini gönderir."), ("anakart", "Anakart taşır", "Bilgi, anakartın yollarından işlemciye ulaşır."),
    ("islemci", "İşlemci karar verir", "Oyunun kodunu okur: “Boşluksa karakter zıplasın.”"), ("ram", "RAM hatırlar", "Karakterin yeni yeri belleğe yazılır."),
    ("ekrankarti", "Ekran kartı çizer", "Zıplayan karakterin resmini hazırlar."), ("monitor", "Monitör gösterir", "Sen zıplamayı görürsün. Hepsi göz açıp kapayana kadar!")), 1)) + "</div>"
  + H2("Bilgisayarı sağlıklı kullan") + iki(C.cocuk_masa(), "<ul><li>Sırtını dik tut, ayakların yere bassın.</li><li>Ekrana yaklaşık bir kol boyu uzakta otur.</li><li><b>20-20-20:</b> 20 dakikada bir, 20 saniye, 6 metre uzağa bak.</li><li>Yanında açık bardak bulundurma.</li><li>Kapat menüsünden kapat, fişini çekme.</li><li>Şifreni ve adresini kimseyle paylaşma.</li></ul>", "1.15fr 1fr", "orta"),
  "Oyunda boşluk tuşuna bastın ve karakterin zıpladı. İşte o kısacık anda olanlar:")

sayfa(1, "Etkinlik: Donanım dedektifi",
  H2("1. Bilmeceler") + adimlar("Her şeyi hesaplarım, bana “beyin” derler. Ben kimim?", "Elektrik gidince her şeyi unuturum. Ben kimim?", "Kuyruğum var ama hayvan değilim, adım bir hayvan adı. Ben kimim?", "Ekrandaki resmini kâğıda dökerim. Ben kimim?", "Bütün parçalar bana takılır. Ben kimim?")
  + H2("2. Doğru sütuna işaret koy") + tablo(["Parça", "Giriş", "Çıkış", "Hem giriş hem çıkış"], [[x, "", "", ""] for x in ("Tarayıcı", "Hoparlör", "Dokunmatik ekran", "Mikrofon", "Projeksiyon", "USB bellek")], "bos")
  + H2("3. Doğru mu, yanlış mı?") + tablo(["Cümle", "D / Y"], [[x, ""] for x in ("Scratch bir donanımdır.", "SSD, elektrik kesilince içindekileri saklar.", "1 bayt 8 bittir.", "Bilgisayar yalnızca 0 ve 1'i anlar.", "Klavye bir çıkış birimidir.", "Fan, bilgisayarın müzik çalan parçasıdır.")], "bos dy")
  + dene("Hayalindeki bilgisayarı çiz. En az 3 giriş ve 2 çıkış birimi olsun. Parçalara ad ver.", "4. Çiz") + '<p class="kucuk">Cevaplar kitabın sonunda.</p>',
  "Öğrendiklerimizi deneyelim. Kalemini al!")

# ================================================================= 2. BÖLÜM
sayfa(2, "Algoritma nedir?", iki(
    H2("Diş fırçalama algoritması") + adimlar("Diş fırçanı al.", "Üzerine macun sür.", "Dişlerini 2 dakika fırçala.", "Ağzını çalkala.", "Fırçanı yıka ve yerine koy."),
    '<div class="ortala buyukrobi">' + robi("robi", **C.EL_SALLA) + "</div>" + "<p>Bir yemek tarifi, bir oyunun kuralları, okul yolunu tarif etmek... Hepsi algoritmadır.</p>", "1.3fr 1fr")
  + H2("İyi bir algoritmanın dört özelliği") + izgara(4, kart("Açıktır", "“Biraz yürü” değil, “10 adım yürü”."), kart("Sıralıdır", "Hangi adımın önce geldiği bellidir."), kart("Biter", "Sonsuza kadar sürmez, bir sonu vardır."), kart("İşe yarar", "Sonunda istediğimiz olur."), cls="dort")
  + H2("Günlük hayattan üç örnek") + izgara(3, *[f'<div class="mini-alg"><h3>{a}</h3><ol>' + "".join(f"<li>{x}</li>" for x in s) + "</ol></div>" for a, s in (
     ("Tost yapmak", ("Ekmeği aç.", "Arasına peynir koy.", "Tost makinesine yerleştir.", "3 dakika bekle.", "Çıkar ve ye.")), ("Kitap ödünç almak", ("Kütüphaneye gir.", "Kitabı rafta bul.", "Görevliye götür.", "Kaydını yaptır.", "Zamanında geri getir.")), ("Çiçek sulamak", ("Toprağa dokun.", "Kuruysa su getir.", "Toprağı ıslat.", "Fazla suyu dök.")))]) 
  + robi_der("“Algoritma” sözcüğü büyük matematikçi <b>Hârizmî</b>'nin adından gelir.", bas="Biliyor muydun?"),
  "Bir işi yapmak ya da bir sorunu çözmek için izlenen <b>sıralı ve açık adımlara</b> algoritma denir.", ilk=True)

ROT = lambda s: svg(200, 200, "".join(r(10 + i * 36, 10 + j * 36, 36, 36, "#fff" if (i, j) not in ((2, 1), (1, 3), (3, 3)) else "#94a3b8", 0, 'stroke-width="2"') for i in range(5) for j in range(5)) + g(robi_ic(), 14, 13, .27) + C.yildiz(172, 172, 13) + s, "kap", "labirent-kagit")
sayfa(2, "Sıra önemlidir!", iki('<div class="k yanlis"><div><h3>Yanlış sıra</h3><ol><li>Ayakkabını giy.</li><li>Çorabını giy.</li><li>Bağcığını bağla.</li></ol><p>Çorap ayakkabının üstünde kaldı!</p></div></div>', '<div class="k dogru"><div><h3>Doğru sıra</h3><ol><li>Çorabını giy.</li><li>Ayakkabını giy.</li><li>Bağcığını bağla.</li></ol><p>Artık yürüyebilirsin.</p></div></div>', cls="esit")
  + H2("Bilgisayar tahmin etmez") + "<p>Bir arkadaşına “bana su ver” desen bardağı bulur, doldurur, getirir. Bilgisayar ise yalnız söyleneni yapar. Bu yüzden büyük işi <b>küçük ve açık adımlara</b> böleriz.</p>"
  + tablo(["Belirsiz komut", "Açık komut"], [["Biraz ilerle.", "3 adım ilerle."], ["Şuraya dön.", "90 derece sağa dön."], ["Az bekle.", "2 saniye bekle."], ["Topu at.", "Topu sarı kutunun içine at."]])
  + H2("Robi'yi yıldıza götür") + iki(ROT(""), "<p>Gri kareler duvar. Robi yalnız şu komutları anlıyor:</p><p class='komut'><b>→</b> sağa 1 kare &nbsp; <b>↓</b> aşağı 1 kare</p><p>Bir çözüm:<br><b>→ → → ↓ ↓ → ↓ ↓</b></p><p>Başka yol bulabilir misin? En az kaç komut gerekiyor?</p>", "1fr 1.4fr", "orta")
  + dene("Bir arkadaşın robot olsun. Ona yalnız “ileri 1 adım”, “sağa dön”, “sola dön” diyerek sınıf kapısına götür. Yazdığın adımlar yetti mi?", "Robot arkadaş oyunu"),
  "Aynı adımlar yanlış sırayla yapılırsa sonuç bozulur.")

sayfa(2, "Akış şeması: algoritmanın haritası", tablo(["Şekil", "Adı", "Ne zaman kullanılır?", "Örnek"], [
    [C.sembol("b", "BAŞLA"), "<b>Başla / Bitir</b><br>oval", "Algoritmanın başında ve sonunda.", "BAŞLA, BİTİR"],
    [C.sembol("i", "Puanı 1 artır"), "<b>İşlem</b><br>dikdörtgen", "Bir iş yapılırken ya da hesaplanırken.", "Suyu kaynat. toplam = a + b"],
    [C.sembol("g", "Adını sor"), "<b>Giriş / Çıkış</b><br>paralelkenar", "Bilgi alırken ya da gösterirken.", "Adını sor. “Bravo” yaz."],
    [C.sembol("k", "Hava|soğuk mu?"), "<b>Karar</b><br>eşkenar dörtgen", "Cevabı evet ya da hayır olan soruda.", "Hava soğuk mu? Puan 10 mu?"],
    [C.sembol("h", "10 defa"), "<b>Döngü</b><br>altıgen", "Bir şey belli sayıda tekrar ederken.", "10 defa tekrarla."],
    [C.sembol_ok(), "<b>Ok</b>", "Sıradaki adımın hangisi olduğunu gösterirken.", "Yukarıdan aşağıya oku."]], "semb")
  + H2("Dört altın kural") + adimlar("Her şema <b>BAŞLA</b> ile başlar, <b>BİTİR</b> ile biter.", "Karar şeklinden <b>iki ok</b> çıkar: Evet ve Hayır.", "Kutuların içine kısa yaz.", "Okları takip et: Hiçbir yol boşlukta kalmasın.")
  + robi_der("Şekli görünce işi anla: Köşesi sivri mi? Karar var. Oval mi? Ya başlıyoruz ya bitiriyoruz."),
  "Algoritmayı yazı yerine <b>şekiller ve oklarla</b> gösterirsek akış şeması olur. Her şeklin bir anlamı vardır.")

TOST = [("b", "BAŞLA"), ("i", "Ekmeği aç"), ("i", "Peynir koy"), ("i", "Makineye yerleştir"), ("i", "3 dakika bekle"), ("i", "Tostu çıkar"), ("b", "BİTİR")]
TOPLA = [("b", "BAŞLA"), ("g", "1. sayıyı sor"), ("g", "2. sayıyı sor"), ("i", "toplam = 1. + 2."), ("g", "toplamı göster"), ("b", "BİTİR")]
sayfa(2, "1. akış: Sıralı akış", iki('<div class="ortala">' + H2("Tost yapmak") + C.akis_sira("akis-tost", TOST) + "</div>", '<div class="ortala">' + H2("İki sayıyı toplamak") + C.akis_sira("akis-topla", TOPLA) + "</div>")
  + iki(H2("Scratch'te toplama") + "<p>Şemadaki her kutunun bir bloğu var. Paralelkenar “sor” ya da “de” oldu, dikdörtgen “yap” oldu.</p>", sb("when flag clicked\nask [1. sayı?] and wait\nset [a v] to (answer)\nask [2. sayı?] and wait\nset [b v] to (answer)\nset [toplam v] to ((a) + (b))\nsay (toplam)", .62, "kod-topla"), "1fr 1.3fr", "orta")
  + dene("“Kumbaraya para atma” işinin sıralı akış şemasını çiz. En az 5 kutu olsun."),
  "En kolay akıştır. Adımlar tek sıra hâlinde, yukarıdan aşağıya yapılır. Atlama ve geri dönme yoktur.")

sayfa(2, "2. akış: Kararlı akış", iki('<div class="ortala">' + C.akis_karar() + "</div>", H2("Şemayı okuyalım") + "<p><b>Yağmur yağıyorsa</b> soldaki yoldan gidersin: şemsiye alırsın.</p><p><b>Yağmıyorsa</b> sağdaki yoldan gidersin: güneş gözlüğü alırsın.</p><p>İki yol sonunda yeniden birleşir: dışarı çıkarsın.</p>", "1.7fr 1fr")
  + iki(H2("Scratch'te aynısı") + sb("when flag clicked\nask [Yağmur var mı?] and wait\nif <(answer) = [evet]> then\nsay [Şemsiyeni al.] for (2) seconds\nelse\nsay [Güneş gözlüğünü al.] for (2) seconds\nend\nsay [Dışarı çık!] for (2) seconds", .56, "kod-yagmur"), H2("Her gün karar veriyoruz") + tablo(["Soru", "Evet", "Hayır"], [["Trafik ışığı yeşil mi?", "Sağına soluna bak, geç.", "Bekle."], ["Ödevim bitti mi?", "Oyun oyna.", "Ödevi tamamla."], ["Şarj yüzde 20'den az mı?", "Şarja tak.", "Kullanmaya devam et."]]), "1fr 1.25fr")
  + dene("“Yaşın 7'den küçük mü?” sorusuyla lunapark treni için akış şeması çiz. Küçükler büyüğüyle, diğerleri tek başına binsin."),
  "Bazen yol ikiye ayrılır. Sorunun cevabına göre <b>yalnız bir yoldan</b> gidilir.")

sayfa(2, "3. akış: Döngülü akış", iki('<div class="ortala">' + C.akis_dongu() + "</div>", H2("Geri dönen ok") + "<p>Kırmızı ok yukarı çıkıyor. Cevap “Hayır” oldukça başa döner, topu yine zıplatırız. Sayaç 10 olunca “Evet” yolundan çıkarız.</p>"
     + H2("Sayacı izleyelim") + tablo(["Tur", "sayaç", "10 oldu mu?"], [["1", "1", "Hayır"], ["2", "2", "Hayır"], ["...", "...", "Hayır"], ["9", "9", "Hayır"], ["10", "10", "<b>Evet, bitir</b>"]]), "1.5fr 1fr")
  + iki(H2("Uzun yol") + "<p>Zıplat, zıplat, zıplat, zıplat... 10 tane alt alta. 100 olsaydı?</p>", H2("Kısa yol") + sb("repeat (10)\nchange y by (60)\nwait (0.2) seconds\nchange y by (-60)\nwait (0.2) seconds\nend", .6), "1fr 1fr")
  + dene("Merdiven çıkma algoritmasını döngüyle çiz: “Bir basamak çık. Basamak bitti mi? Hayırsa tekrar çık.”")
  + robi_der("Şarttan çıkış yoksa döngü hiç bitmez. Buna <b>sonsuz döngü</b> denir. Oyunlarda bazen bilerek kullanırız!", C.SASKIN),
  "Aynı işi tekrar tekrar yapacaksak ok yukarı döner. Şart gerçekleşince döngüden çıkılır.")

sayfa(2, "Üç akış bir arada: Sayı tahmin oyunu", iki('<div class="ortala">' + C.akis_tahmin() + "</div>", H2("Üçünü de bul") + "<ul><li><b>Sıralı:</b> Önce gizli sayı seçilir, sonra tahmin sorulur.</li><li><b>Kararlı:</b> İki sarı eşkenar dörtgen var.</li><li><b>Döngülü:</b> Kırmızı oklar yeniden sormaya döner.</li></ul>"
     + H2("Bir oyun izleyelim") + "<p>Gizli sayı 42 olsun.</p>" + tablo(["Tahmin", "Bilgisayar"], [["50", "Daha küçük"], ["25", "Daha büyük"], ["37", "Daha büyük"], ["43", "Daha küçük"], ["42", "Bildin!"]]), "2.3fr 1fr")
  + dene("Bir arkadaşınla bu oyunu kâğıtta oyna. Biri bilgisayar olsun, şemayı parmağıyla takip etsin. Hep ortadaki sayıyı söylersen 1-100 arasını <b>en fazla 7 tahminde</b> bulursun. Dene!")
  + robi_der("Bu oyunun Scratch kodu 5. bölümde seni bekliyor. Şemayı anladıysan kodu da anlayacaksın."),
  "Gerçek programlarda sıralı, kararlı ve döngülü akış birlikte çalışır.")

sayfa(2, "Etkinlik: Algoritma atölyesi", H2("1. Karışan adımları sırala") + "<p>Kutulara 1'den 6'ya kadar numara yaz.</p>" + '<div class="sirala">' + "".join(f"<div><i></i>{x}</div>" for x in ("Tohumun üstünü toprakla ört.", "Saksıya toprak koy.", "Her gün kontrol et.", "Saksı ve tohum al.", "Tohumu toprağa koy.", "Su ver.")) + "</div>"
  + H2("2. Hangi şekil?") + tablo(["Adım", "Şeklin adı"], [[x, ""] for x in ("Kapı kilitli mi?", "BAŞLA", "Şifreyi sor.", "sayaç = sayaç + 1", "“Hoş geldin” yaz.")], "bos")
  + H2("3. Hatayı bul") + '<div class="k"><div><p><b>Çay demleme:</b> 1) BAŞLA 2) Bardağa çay doldur. 3) Suyu kaynat. 4) Demliğe çay koy. 5) Kaynar suyu demliğe dök, demlenmesini bekle. 6) BİTİR</p><p>Hangi adım yanlış yerde? Nereye gelmeli?</p></div></div>'
  + H2("4. Çiz") + "<p>“Karşıdan karşıya geçme” akış şemasını çiz. Işık kırmızıysa beklemeye geri dönsün.</p><div class='cizalan'></div>", "Kâğıt, kalem ve biraz düşünme yeter.")

# ================================================================= 3. BÖLÜM
sayfa(3, "Değişken: adı olan kutu", iki('<div class="kutular">' + C.kutu_degisken("puan", "10", im="kutu-puan") + C.kutu_degisken("can", "3", "#e11d48", "kutu-can") + C.kutu_degisken("isim", "Ela", "#2563eb", "kutu-isim") + "</div>", "<p>Kutunun <b>adı</b> hiç değişmez. <b>İçindeki</b> değişir. O yüzden adı değişken!</p>", "2fr 1fr", "orta")
  + H2("Üç temel iş") + izgara(3, kart("Kur", "Oyun başında ilk değeri ver." + sb("set [puan v] to (0)", .52)), kart("Değiştir", "Olay oldukça ekle ya da çıkar." + sb("change [puan v] by (5)", .52)), kart("Kullan", "İçine bakıp karar ver ya da göster." + sb("say (puan)", .52)))
  + H2("Kodu satır satır izleyelim") + iki(sb("when flag clicked\nset [puan v] to (0)\nchange [puan v] by (5)\nchange [puan v] by (5)\nset [puan v] to (3)\nchange [puan v] by (-1)", .68, "kod-puan"), tablo(["Çalışan blok", "puan"], [["puanı 0 yap", "0"], ["5 kadar değiştir", "5"], ["5 kadar değiştir", "10"], ["3 yap", "<b>3</b>, eski değer silindi"], ["-1 kadar değiştir", "2"]]), "1fr 1.2fr", "orta")
  + robi_der("<b>“yap”</b> kutuyu boşaltıp yenisini koyar. <b>“kadar değiştir”</b> içindekinin üstüne ekler. En çok karışan yer burasıdır!")
  + dene("Bir futbol oyununda hangi değişkenlere ihtiyacın var? En az 4 tane yaz ve başlangıç değerlerini belirle."),
  "Bilgisayar bir şeyi hatırlasın istiyorsan ona bir kutu verirsin. Üstüne ad yazar, içine değer koyarsın.", ilk=True)

sayfa(3, "Döngü: tekrar ettirme sanatı", izgara(1,
    yatay("Sayılı döngü", "Kaç kere olacağını <b>biliyorsan</b>.<br>Örnek: 4 kenarlı kare", "repeat (4)\nmove (50) steps\nturn cw (90) degrees\nend", .56, "kod-tekrarla"),
    yatay("Sonsuz döngü", "Hep sürsün <b>istiyorsan</b>.<br>Örnek: dönen rüzgârgülü", "forever\nturn cw (5) degrees\nend", .56, "kod-surekli"),
    yatay("Şartlı döngü", "Bir şey <b>olana kadar</b> sürsün istiyorsan.<br>Örnek: duvara kadar giden araba", "repeat until <touching (kenar v) ?>\nmove (5) steps\nend", .56, "kod-olana"))
  + H2("Döngü olmasaydı?") + iki(sb("move (50) steps\nturn cw (90) degrees\nmove (50) steps\nturn cw (90) degrees\nmove (50) steps\nturn cw (90) degrees\nmove (50) steps\nturn cw (90) degrees", .56, "kod-uzun"), "<p class='buyuk'>8 blok yerine 3 blok</p><p>İki kod da aynı kareyi çizer. Kenarı 100 yapmak istersen uzun kodda 4 yeri, döngülü kodda <b>tek yeri</b> değiştirirsin.</p><div class='kap-yan'>" + C.kaplumbaga(C.cokgen(4, 50), 110, "#ea580c", 5) + "</div>", "1fr 1.4fr", "orta")
  + H2("Hangisini seçmeliyim?") + tablo(["Durum", "Döngü"], [["Zilin 3 kere çalması", "3 defa tekrarla"], ["Balığın hep yüzmesi", "sürekli tekrarla"], ["Can bitene kadar oyunun sürmesi", "can = 0 olana kadar tekrarla"]])
  + dene("Sabah yaptığın işlerden hangileri döngüdür? Hangisi sayılı, hangisi şartlı?"),
  "Aynı komutu yüz kere yazmak yerine bir kere yazar, “yüz defa yap” deriz.")

RENKLI = [q for i in range(10) for q in ([("r", f"hsl({i*36} 80% 50%)")] + C.cokgen(4, 70) + [("s", 36)])]
sayfa(3, "Döngü içinde döngü", iki(sb("when flag clicked\nerase all\npen down\nrepeat (10)\nrepeat (4)\nmove (70) steps\nturn cw (90) degrees\nend\nturn cw (36) degrees\nchange pen (renk v) by (10)\nend\npen up", .66, "kod-ic-ice"), '<div class="ortala">' + C.kaplumbaga(RENKLI, 230, ad="kap-kareler") + "</div>", "1fr 1fr", "orta")
  + H2("Ne oldu?") + "<p><b>İçteki</b> döngü bir kare çizer (4 tekrar). <b>Dıştaki</b> döngü bunu 10 kere yaptırır ve her seferinde 36 derece çevirir. 10 x 36 = 360, tam bir tur. Toplam 10 x 4 = <b>40 çizgi</b>.</p>"
  + H2("Saat gibi düşün") + izgara(3, kart("Saniye", "60 kere atar, dakika 1 artar. İçteki döngü."), kart("Dakika", "60 kere artar, saat 1 artar. Ortadaki döngü."), kart("Saat", "24 kere artar, gün biter. Dıştaki döngü."))
  + H2("Çokgen bilmecesi") + iki(tablo(["Şekil", "Kaç defa?", "Kaç derece?"], [["Üçgen", "3", "360 / 3 = 120"], ["Kare", "4", "360 / 4 = 90"], ["Beşgen", "5", "360 / 5 = 72"], ["Altıgen", "6", "360 / 6 = 60"]]), '<div class="kapz">' + "".join(C.kaplumbaga(C.cokgen(k, 50), 78, f, 5) for k, f in ((3, "#e11d48"), (4, "#ea580c"), (5, "#16a34a"), (6, "#2563eb"))) + "</div>", "1.3fr 1fr", "orta")
  + dene("8 kenarlı şekil için kaç defa tekrar, kaç derece dönüş gerekir? 36 kenarlı yaparsan ne görürsün?"),
  "Bir döngünün içine başka bir döngü koyarsan birkaç blokla şaşırtıcı desenler çıkar.")

sayfa(3, "Koşul: eğer, değilse", iki(kart("Eğer ... ise", "Şart doğruysa yapar. Yanlışsa hiçbir şey yapmadan geçer." + sb("if <touching (Elma v) ?> then\nchange [puan v] by (1)\nend", .62, "kod-eger")), kart("Eğer ... ise, değilse", "İki yoldan birini mutlaka yapar." + sb("if <(puan) > (9)> then\nsay [Kazandın!]\nelse\nsay [Devam et!]\nend", .62, "kod-degilse")), cls="esit")
  + H2("İkiden çok yol: iç içe koşul") + iki(sb("ask [Notun kaç?] and wait\nif <(answer) > (84)> then\nsay [Harika!] for (2) seconds\nelse\nif <(answer) > (49)> then\nsay [Geçtin, güzel!] for (2) seconds\nelse\nsay [Biraz daha çalışalım.] for (2) seconds\nend\nend", .58, "kod-not"), tablo(["Yanıt", "Ne der?"], [["95", "Harika!"], ["70", "Geçtin, güzel!"], ["30", "Biraz daha çalışalım."], ["84", "Geçtin, güzel! (84, 84'ten büyük değil)"]]), "1.15fr 1fr", "orta")
  + H2("Sürekli kontrol et") + iki("<p>Koşul bloğu soruyu <b>yalnız bir kere</b> sorar. Oyun boyunca kontrol etsin istiyorsan onu <b>sürekli tekrarla</b> içine koymalısın.</p><p>“Kodum çalışmıyor” diyenlerin en sık unuttuğu şey budur.</p>", sb("when flag clicked\nforever\nif <touching (Elma v) ?> then\nchange [puan v] by (1)\nend\nend", .6), "1.2fr 1fr", "orta")
  + dene("Şu cümleyi bloklara çevir: “Eğer can 0 ise ‘Oyun bitti’ de, değilse zıpla.”"),
  "Kararlı akışın Scratch'teki hâlidir. Altıgen boşluğa sorumuzu koyarız. Cevap ya <b>doğru</b> ya <b>yanlıştır</b>.")

dg = lambda x: f'<span class="{"dg" if x else "yn"}">{"doğru" if x else "yanlış"}</span>'
sayfa(3, "Mantık: ve, veya, değil", izgara(1, yatay("VE", "İkisi de doğru olmalı.<br>Anahtarın yoksa kapı açılmaz.", "<<(anahtar) = (1)> and <touching (Kapı v) ?>>", .7, "kod-ve"), yatay("VEYA", "Biri doğru olsa yeter.<br>Can da bitse süre de bitse oyun biter.", "<<(can) = (0)> or <(süre) = (0)>>", .7, "kod-veya"), yatay("DEĞİL", "Cevabı tersine çevirir.<br>Zeminde değilsen düşüyorsun.", "<not <touching (Zemin v) ?>>", .7, "kod-degil"))
  + H2("Doğruluk tablosu") + tablo(["A", "B", "A ve B", "A veya B", "A değil"], [[dg(a), dg(b), dg(a and b), dg(a or b), dg(not a)] for a, b in ((1, 1), (1, 0), (0, 1), (0, 0))], "dt")
  + H2("Günlük hayattan") + tablo(["Cümle", "Sonuç"], [["Ödevim bitti <b>ve</b> hava güzelse parka giderim.", "İkisi de olmalı. Hava güzel ama ödev bitmediyse gidemem."], ["Cumartesi <b>veya</b> pazarsa okul yok.", "Birinin olması yeter."], ["Uykum var <b>değil</b>se kitap okurum.", "Uykum yoksa okurum."]])
  + H2("Ayağa kalk oyunu") + "<p>Öğretmen söyler, şarta uyan ayağa kalkar: “Gözlüklü <b>ve</b> kıvırcık olanlar!”, “Kırmızı <b>veya</b> mavi giyenler!”, “Adı A ile başlayan <b>değil</b>ler!” Hangisinde daha çok kişi kalktı, neden?</p>"
  + robi_der("<b>Ve</b> titizdir, ikisini de ister. <b>Veya</b> cömerttir, birine razı olur. <b>Değil</b> inatçıdır, hep tersini söyler.", C.SEVINC),
  "Bazen tek soru yetmez. Soruları yeşil altıgen bloklarla birleştiririz.")

sayfa(3, "Fonksiyon: kendi komutunu yap", C.makine("tost yap", "ekmek|peynir", "tost", "makine-tost")
  + "<p>Tost makinesine her seferinde “ısın, bastır, bekle” demezsin. Düğmesine basarsın, o kendi işini bilir. <b>Fonksiyon</b> da böyledir: Adımları bir kere öğretirsin, sonra yalnız adını söylersin. Scratch'te adı <b>Bloklarım</b>.</p>"
  + iki(H2("Bir kere öğret") + sb("define zıpla\nrepeat (10)\nchange y by (8)\nend\nrepeat (10)\nchange y by (-8)\nend", .66, "kod-zipla"), H2("İstediğin kadar kullan") + sb("define zıpla\n\nwhen [boşluk v] key pressed\nzıpla\n\nwhen this sprite clicked\nzıpla\nsay [Hop!] for (1) seconds\nzıpla", .66, "kod-zipla-kullan"))
  + H2("Neden işimize yarar?") + izgara(3, kart("Kod kısalır", "Aynı blokları tekrar tekrar dizmezsin."), kart("Kolay düzelir", "Hatayı tek yerde düzeltirsin, her yerde düzelir."), kart("Kolay okunur", "“zıpla” yazısını gören ne olduğunu hemen anlar."))
  + H2("Nasıl yapılır?") + adimlar("<b>Bloklarım</b> kategorisine tıkla, <b>Bir Blok Oluştur</b> düğmesine bas.", "Bloğa ad ver: zıpla. Tamam de.", "Gelen “tanımla” bloğunun altına adımları diz.", "Yeni bloğunu istediğin yere sürükle."),
  "Sık yaptığın adımları tek bir bloğun içine toplayıp ona ad verebilirsin.")

sayfa(3, "Parametre: fonksiyona bilgi vermek", C.makine("kare", "boyut|80", g(C.kaplumbaga(C.cokgen(4, 50), 60, "#ea580c", 5).replace("<svg ", '<svg width="54" height="54" '), 352, 53), "makine-kare")
  + "<p>Makineye “kaç santim?” bilgisini de verirsen aynı makine küçük de çizer büyük de. Fonksiyonun içine verdiğin bu bilgiye <b>parametre</b> denir.</p>"
  + iki(H2("Tarif") + sb("define kare (boyut)\npen down\nrepeat (4)\nmove (boyut) steps\nturn cw (90) degrees\nend\npen up", .64, "kod-kare"), H2("Kullanım") + sb("define kare (boyut)\n\nwhen flag clicked\nerase all\nkare (30)\nkare (60)\nkare (90)", .64, "kod-kare-kullan"), cls="")
  + iki('<div class="ortala">' + C.kaplumbaga(C.cokgen(4, 30) + C.cokgen(4, 60) + C.cokgen(4, 90), 120, "#ea580c", 4, "kap-uckare") + "<p>Tek tarif, üç ayrı kare</p></div>", H2("İki parametre: her çokgen") + sb("define çokgen (kenar) (uzunluk)\nrepeat (kenar)\nmove (uzunluk) steps\nturn cw ((360) / (kenar)) degrees\nend", .6, "kod-cokgen"), "1fr 1.7fr", "orta")
  + tablo(["Çağırma", "Sonuç"], [["çokgen 3 80", "Kenarı 80 adım olan üçgen"], ["çokgen 6 40", "Kenarı 40 adım olan altıgen"], ["çokgen 36 10", "Neredeyse yuvarlak bir şekil"]])
  + dene("<b>merdiven (basamak)</b> adlı bir blok tasarla. İçinde hangi döngü olur? Her basamakta hangi hareketler yapılır?"),
  "Parametre, fonksiyona dışarıdan verdiğin değerdir. Sonucu o değiştirir.")

sayfa(3, "Olaylar, haberler ve listeler", H2("Olay: “şu olunca bunu yap”") + iki("<p>Teneffüs zili çalınca sınıf dışarı çıkar. Zil <b>olay</b>, çıkmak <b>tepkidir</b>. Scratch'te her kod kümesi bir olayla başlar: bayrağa tıklamak, tuşa basmak, haber almak.</p>", sb("when [boşluk v] key pressed\nstart sound (Pop v)\nchange y by (50)", .62), "1.4fr 1fr", "orta")
  + H2("Haber: kuklaların mesajlaşması") + iki(sb("when flag clicked\nrepeat until <(can) = (0)>\nmove (3) steps\nend\nbroadcast (oyun bitti v)", .6, "kod-haber1"), sb("when I receive [oyun bitti v]\nswitch backdrop to (son v)\nstop all sounds", .6, "kod-haber2"), "1fr 1fr", "orta")
  + "<p>Robi haberi salar. Onu duyan her kukla ve sahne kendi işini yapar. Bir haberi birden çok kukla duyabilir.</p>"
  + H2("Liste: çok gözlü dolap") + iki("<p>Değişken tek kutudur, liste <b>numaralı gözleri olan</b> dolaptır. Sınıf listesi, alışveriş listesi, soru bankası...</p>" + tablo(["Sıra", "meyveler"], [["1", "elma"], ["2", "muz"], ["3", "kiraz"]]), sb("when flag clicked\ndelete all of [meyveler v]\nadd [elma] to [meyveler v]\nadd [muz] to [meyveler v]\nadd [kiraz] to [meyveler v]\nsay (item (2) of [meyveler v]) for (2) seconds", .6, "kod-liste") + "<p>Robi ne der? <b>muz</b></p>", "1fr 1.3fr", "orta")
  + dene("Listenin sonuna “armut” ekle, sonra 1. öğeyi sil. Şimdi 2. sırada ne var?"),
  "Üç fikir daha: kodu başlatan olay, kuklaları konuşturan haber ve çok bilgiyi tutan liste.")

sayfa(3, "Hata ayıklama: böcek avı", H2("Beş adımda böcek avla") + adimlar("<b>Ne bekliyordum, ne oldu?</b> Farkı cümleyle söyle.", "<b>Tek tek dene.</b> Bir blok kümesine tıkla, yalnız o çalışsın.", "<b>İzle.</b> Değişkenleri sahnede göster, araya “de” bloğu koy.", "<b>Tek şeyi değiştir</b>, yeniden dene.", "<b>Bir arkadaşına anlat.</b> Anlatırken çoğu zaman hatayı kendin bulursun.")
  + H2("En sık görülen hatalar") + tablo(["Ne oluyor?", "Neden?", "Çözüm"], [
    ["Bayrağa basıyorum, kukla yok.", "Önceki oyunda gizlenmiş.", "Başa <b>göster</b> koy."], ["Puan eski oyundan kalıyor.", "Sıfırlanmamış.", "Başa <b>puan değişkenini 0 yap</b> koy."],
    ["Çarpınca bir şey olmuyor.", "Eğer bloğu bir kere çalışıp bitmiş.", "<b>Sürekli tekrarla</b> içine al."], ["Bir elma 10 puan veriyor.", "Kukla hâlâ elmaya değiyor.", "Elmayı hemen başka yere gönder ya da gizle."],
    ["Kukla baş aşağı dönüyor.", "Dönüş stili tüm yönler.", "<b>Dönüş stilini sol-sağ yap.</b>"], ["Kukla çok hızlı, göremiyorum.", "Araya bekleme konmamış.", "<b>0,1 saniye bekle</b> ekle."]])
  + H2("Sen bul: Bu kodda böcek var!") + iki(sb("when flag clicked\nset [puan v] to (0)\nif <touching (Elma v) ?> then\nset [puan v] to (1)\nend", .64, "kod-bocek"), "<p>Robi her elma yediğinde puan <b>1 artmalı</b>. Ama artmıyor.</p><p>Kodda <b>iki</b> hata var. Bulabildin mi?</p>", "1.2fr 1fr", "orta")
  + robi_der("Hata yapmak kötü değildir. Dünyanın en iyi programcıları da her gün hata yapar ve düzeltir."),
  "Kod istediğin gibi çalışmıyorsa içinde bir <b>böcek (bug)</b> vardır. Onu bulup düzeltmeye hata ayıklama denir.")

# ================================================================= 4. BÖLÜM
EK = [("Kod sekmesi", "Bütün bloklar buradadır."), ("Kod alanı", "Blokları buraya sürükler, birleştirirsin."), ("Sahne", "Kodun sonucunu burada izlersin."), ("Bayrak ve dur", "Yeşil başlatır, kırmızı durdurur."),
      ("Kukla listesi", "Kuklaların burada durur, + ile eklersin."), ("Sahne ayarı", "Dekoru, yani arka planı seçersin."), ("Kostümler ve Sesler", "Kılıkları çizer, sesleri düzenlersin."), ("Kategoriler", "Blokları renklerine göre açar.")]
sayfa(4, "Scratch'e giriş: ekran turu", C.ekran_turu() + '<div class="liste-no">' + "".join(f"<div><i>{i+1}</i><p><b>{a}</b> {m}</p></div>" for i, (a, m) in enumerate(EK)) + "</div>"
  + H2("İlk kodun: 1 dakikada") + iki(adimlar("<b>Olaylar</b>dan yeşil bayrak bloğunu kod alanına sürükle.", "<b>Hareket</b>ten “10 adım git” bloğunu altına yapıştır.", "<b>Görünüm</b>den “Merhaba! de” bloğunu ekle.", "Yeşil bayrağa bas!"), sb("when flag clicked\nmove (10) steps\nsay [Merhaba!] for (2) seconds", .74, "kod-ilk"), "1.4fr 1fr", "orta"),
  "Scratch'te kod yazmak yapboz yapmaya benzer. Blokları sürükler, birbirine takarsın. Tarayıcıda <b>scratch.mit.edu</b> adresinden ücretsiz açılır.", ilk=True)

sayfa(4, "Sahne, koordinat ve yön", iki(C.koordinat(), H2("x ve y") + "<p><b>x</b> sağ-sol, <b>y</b> yukarı-aşağı demektir. Tam orta <b>x: 0 y: 0</b> noktasıdır.</p><ul><li>Sağa gidersen x büyür, en sağ 240</li><li>Sola gidersen x küçülür, en sol -240</li><li>Yukarı çıkarsan y büyür, en üst 180</li><li>Aşağı inersen y küçülür, en alt -180</li></ul>", "1.35fr 1fr", "orta")
  + iki('<div class="ortala dar">' + C.yonler() + "</div>", H2("Yön sayıları") + "<p>Kuklalar <b>90 yönünde</b>, yani sağa bakarak başlar. “10 adım git” dediğinde baktığı yöne gider.</p>" + tablo(["Blok", "Farkı"], [["konumuna git", "Işınlanır, bir anda orada."], ["saniyede ... git", "Kayarak gider, yolu görürsün."], ["x'i değiştir", "Yönüne bakmadan sağa sola kayar."], ["adım git", "Baktığı yöne doğru ilerler."]]), "1fr 1.6fr", "orta")
  + dene("Sahnenin sol üst köşesi hangi x ve y'dir? Robi x: 100 iken “x konumunu -150 değiştir” dersen nereye gelir? Tahmin et, sonra Scratch'te dene.")
  + robi_der("“x konumunu 10 <b>değiştir</b>” 10 ekler. “x konumunu 10 <b>yap</b>” doğrudan 10 noktasına koyar. Değişkendeki kuralın aynısı!"),
  "Kuklanı doğru yere koymak için adresini bilmelisin. Sahnedeki her noktanın iki sayılı bir adresi vardır.")

SK = [("Şapka blok", "Kodu başlatır. Üstüne blok takılmaz.", "when flag clicked"), ("Yığın blok", "Komut verir. Alt alta dizilir.", "move (10) steps"), ("C blok", "Başka blokları içine alır.", "repeat (10)\nend"),
      ("Kapak blok", "Kodu bitirir. Altına blok takılmaz.", "stop [tümü v] :: cap"), ("Oval blok", "Değer verir: sayı ya da yazı.", "(x position)"), ("Altıgen blok", "Doğru ya da yanlış cevabı verir.", "<mouse down?>")]
sayfa(4, "Blokların şekli sana ipucu verir", '<div class="sekz">' + "".join(f'<div>{sb(k, .8)}<b>{a}</b><p>{m}</p></div>' for a, m, k in SK) + "</div>"
  + H2("Şekil şekle uyar") + "<p>Oval blok yuvarlak boşluğa, altıgen blok altıgen boşluğa girer. Uymuyorsa Scratch “burası yanlış” diyordur.</p>" + sb("wait until <(x position) > (200)>", .8)
  + H2("Dokuz renk, dokuz görev") + '<div class="renkz">' + "".join(f'<div style="--r:{k["renk"]}"><b>{k["ad"]}</b><span>{k["soz"]}</span></div>' for k in B.KATEGORI) + '<div style="--r:#FF6680"><b>Bloklarım</b><span>Kendi komutunu yaparsın.</span></div></div>'
  + '<div class="uyari mavi"><b>Komut sayfaları nasıl okunur?</b> Şimdi her renge tek tek bakacağız. Solda blok, ortada ne işe yaradığı, sağda örneği var. Sonunda da o renkle yapılmış küçük kodlar bulacaksın. İçindeki sayıları değiştirip dene.</div>',
  "Yapbozun parçası gibi: Bir blok nereye uyuyorsa oraya aittir.")


def komut_satir(sat, o=.6):
    return "".join(f'<div class="ks"><div>{sb(k, o)}</div><p>{n}</p><p class="or">{e}</p></div>' for k, n, e in sat)


KBAS = '<div class="ks kb"><div>Blok</div><p>Ne işe yarar?</p><p class="or">Örnek</p></div>'


def miniler(k):
    n = len(k["mini"])
    if k["kod"] in ("algilama", "kontrol"):
        n = 1
    return H2("Bunlarla neler yapılır?") + f'<div class="iz" style="--n:{min(n,2)}">' + "".join(
        f'<div class="mini"><h3>{a}</h3>{sb(s, .6, "mini-" + k["kod"] + "-" + str(i))}<p>{m}</p></div>' for i, (a, s, m) in enumerate(k["mini"])) + "</div>"


BENZET = lambda k: f'<div class="benzet"><b>Benzetme:</b> {k["benzet"]}.</div>'
BOL = {"Hareket": 12, "Görünüm": 12, "Algılama": 11, "Operatörler": 11, "Kontrol": 7}
KAT_DENE = {
 "Hareket": "Kare şeklinde yürüyen bir kukla yap: 100 adım git, 90 derece dön. Kaç defa tekrarlamalısın?",
 "Görünüm": "Bir kuklayı 5 kere büyütüp 5 kere küçülterek nefes aldır.",
 "Ses": "Üç kukla seç, her birine tıklayınca farklı ses çalsın. İşte kendi orkestran!",
 "Olaylar": "İki kuklayı haberle konuştur: Biri soru sorsun, haberi duyan cevap versin.",
 "Kontrol": "Trafik lambası yap: kırmızı 5, sarı 1, yeşil 5 saniye. Sürekli tekrarlansın.",
 "Algılama": "Fareye 100 adımdan çok yaklaşınca kaçan bir kelebek yap.",
 "Operatörler": "Yazdığın sayının tek mi çift mi olduğunu söyleyen bir program yap. İpucu: mod 2.",
 "Değişkenler": "Geri sayım yap: süre 10'dan başlasın, her saniye 1 azalsın, 0 olunca “Süre bitti!” desin."}
for k in B.KATEGORI:
    st, b = k["satir"], k["ad"]
    son = miniler(k) + dene(KAT_DENE[b])
    baslik = f'{b} blokları'
    if b == "Değişkenler":
        sayfa(4, "Değişkenler blokları", BENZET(k) + KBAS + komut_satir(st, .72) + H2("Değişken nasıl oluşturulur?") + adimlar("<b>Değişkenler</b> kategorisini aç.", "<b>Bir Değişken Oluştur</b> düğmesine bas.", "Ne sakladığını anlatan bir ad ver: puan, can, süre.", "<b>Tüm kuklalar için</b> seçersen herkes görür. <b>Yalnız bu kukla için</b> seçersen sadece o kukla kullanır.")
              + H2("Bunlarla neler yapılır?") + '<div class="iz" style="--n:2">' + f'<div class="mini"><h3>Sayacı sıfırla</h3>{sb("when flag clicked" + NL + "set [tık v] to (0)" + NL + "show variable [tık v]", .66)}<p>Bayrağa basınca sayaç baştan başlar.</p></div><div class="mini"><h3>Tıklama sayacı</h3>{sb("when this sprite clicked" + NL + "change [tık v] by (1)" + NL + "change size by (2)", .66)}<p>Her tıkta sayı artar, kukla biraz büyür.</p></div></div>' + dene(KAT_DENE[b]), k["soz"], k["renk"], "komut")
        sayfa(4, "Liste blokları", '<div class="benzet"><b>Benzetme:</b> Numaralı gözleri olan dolap.</div>' + KBAS + komut_satir(k["satir2"], .62) + H2("Bunlarla neler yapılır?")
              + f'<div class="mini"><h3>{k["mini"][0][0]}</h3>{sb(k["mini"][0][1], .61, "mini-degiskenler-0")}<p>{k["mini"][0][2]} Önce “sınıf” listesine isimleri ekle.</p></div>' + dene("“Çantam” adlı bir liste yap. Robi'nin sorduğu eşyaları tek tek listeye ekle."), "Birden çok bilgiyi sırayla saklar.", "#FF661A", "komut")
        sayfa(4, "Bloklarım ve Kalem", KBAS + komut_satir(B.BLOKLARIM) + H2("Kalem eklentisi") + "<p>Sol alttaki <b>eklenti ekle</b> düğmesine bas, Kalem'i seç. Kuklan artık yürürken çizer.</p>" + KBAS + komut_satir(B.KALEM)
              + H2("Bunlarla neler yapılır?") + f'<div class="k yat"><div><h3>Serbest çizim</h3><p>Fareye basılı tuttukça çizer, bırakınca durur.</p><p class="kucuk">Başka eklentiler de var: Müzik, Video Algılama, Metinden Sese, Çeviri ve micro:bit.</p></div>{sb(NL.join(("when flag clicked", "erase all", "forever", "go to (fare-imleci v)", "if <mouse down?> then", "pen down", "else", "pen up", "end", "end")), .5, "mini-kalem")}</div>', "Kendi komutunu yap, sonra kuklana kalem ver.", "#FF6680", "komut")
        continue
    if b in BOL:
        n = BOL[b]
        sayfa(4, baslik, BENZET(k) + KBAS + komut_satir(st[:n], .66 if len(st) > 12 else .7), k["soz"], k["renk"], "komut")
        sayfa(4, baslik + " (devam)", KBAS + komut_satir(st[n:], .64) + son, "", k["renk"], "komut")
    else:
        sayfa(4, baslik, BENZET(k) + KBAS + komut_satir(st, .7) + son, k["soz"], k["renk"], "komut")

# ================================================================= 5. BÖLÜM
def proje(ad, zor, giris, fikir, gor, kodlar, neden, gelistir, ilk=False, kol="1fr 1fr", o=.56, kim="", hazir=None, test=()):
    y = '<div class="zor">Zorluk ' + "".join(f'<i class="{"d" if i < zor else ""}"></i>' for i in range(5)) + "</div>"
    kk = "".join(f'<div class="kod"><h3>{a}</h3>{sb(s, o, f"proje-{kim}-{i}")}</div>' for i, (a, s) in enumerate(kodlar))
    kk = f'<div class="iki kodz" style="grid-template-columns:{kol}">{kk}</div>'
    son = H2("Neden böyle?") + f"<p>{neden}</p>" + dene(gelistir, "Geliştir")
    if hazir:
        sayfa(5, ad, y + f'<div class="gorgenis">{gor}</div>' + H2("Plan") + adimlar(*fikir) + H2("Hazırlık") + tablo(["Ne lazım?", "Nasıl olsun?"], hazir) + son, giris, ilk=ilk)
        sayfa(5, ad + ": kodlar", kk + H2("Çalıştır ve kontrol et") + adimlar(*test), "Blokları üstten başlayarak sırayla diz. Her kuklanın kodu kendi kod alanına yazılır.", cls="ust")
    else:
        sayfa(5, ad, y + iki(gor, H2("Plan") + adimlar(*fikir), "1fr 1.25fr", "orta") + H2("Kod") + kk + son, giris, ilk=ilk)


proje("1. Robi'yle tanış", 1, "Sıralı akış ve soru-cevap. İlk etkileşimli programın.",
  ["Robi merhaba desin.", "Adını sorsun, sen yaz.", "Seni adınla selamlasın.", "Yaşını sorsun, gelecek yılki yaşını hesaplasın."],
  C.sahne(p("M2 270 H478 V345 Q478 358 465 358 H15 Q2 358 2 345 z", "#86efac", 'stroke="none"') + g(robi_ic(**C.EL_SALLA), 90, 150, 1.4) + C.balon(200, 60, 240, "Merhaba Ayşe!|Gelecek yıl 11 olacaksın.", 70), "sahne-tanis"),
  [("Robi", "when flag clicked\ngo to x: (-100) y: (-50)\nsay [Merhaba, ben Robi!] for (2) seconds\nask [Senin adın ne?] and wait\nset [isim v] to (answer)\nsay (join [Memnun oldum ] (isim)) for (2) seconds\nask [Kaç yaşındasın?] and wait\nsay (join [Gelecek yıl ] (join ((answer) + (1)) [ olacaksın.])) for (3) seconds")],
  "<b>Yanıt</b> bloğu yalnız son cevabı tutar. Yaşı sorunca ad silinirdi, bu yüzden adı hemen <b>isim</b> değişkenine koyduk.",
  "En sevdiği rengi sorsun. “mavi” derse dekor deniz, değilse orman olsun.", ilk=True, kol="1fr", o=.7, kim="tanis")

proje("2. Yıldız avcısı", 2, "Döngü, koşul, değişken ve rastgele sayı bir arada.",
  ["Robi ok tuşlarıyla hareket etsin.", "Yıldıza değince puan 1 artsın.", "Yıldız rastgele yere kaçsın.", "30 saniye bitince oyun dursun."],
  C.sahne(p("M2 14 Q2 2 14 2 H466 Q478 2 478 14 V346 Q478 358 466 358 H14 Q2 358 2 346 z", "#312e81") + "".join(c(x, y, 2, "#fff", 'stroke="none"') for x, y in ((60, 90), (130, 200), (300, 70), (420, 160), (380, 300), (90, 300))) + g(robi_ic(**C.SEVINC), 170, 150, 1.1) + C.yildiz(340, 170, 34) + C.gosterge(16, 16, "puan 7") + C.gosterge(120, 16, "süre 18"), "sahne-yildiz"),
  [("Robi", "when flag clicked\ngo to x: (0) y: (0)\nforever\nif <key (sağ ok v) pressed?> then\nchange x by (8)\nend\nif <key (sol ok v) pressed?> then\nchange x by (-8)\nend\nif <key (yukarı ok v) pressed?> then\nchange y by (8)\nend\nif <key (aşağı ok v) pressed?> then\nchange y by (-8)\nend\nend"),
   ("Yıldız", "when flag clicked\nset [puan v] to (0)\nforever\nif <touching (Robi v) ?> then\nchange [puan v] by (1)\nstart sound (Pop v)\ngo to (rastgele konum v)\nend\nend\n\nwhen flag clicked\nset [süre v] to (30)\nrepeat until <(süre) = (0)>\nwait (1) seconds\nchange [süre v] by (-1)\nend\nstop [tümü v] :: cap")],
  "Yıldızda iki ayrı bayrak kodu var ve <b>aynı anda</b> çalışırlar: biri dokunmayı kontrol eder, öteki süreyi sayar.",
  "Değince puanı 3 azaltan bir göktaşı ekle. 10 puana gelince yıldız küçülsün.", o=.68, kim="yildiz", hazir=[["Kuklalar", "Robi ve Yıldız"], ["Dekor", "Gece ya da uzay"], ["Değişkenler", "puan, süre"], ["Ses", "Pop"]], test=("Dört ok tuşu da çalışıyor mu? İkisine birden basınca çapraz gidiyor mu?", "Yıldız yakalanınca puan yalnız 1 mi artıyor?", "Süre 0 olunca her şey duruyor mu?"))

LAB = r(14, 40, 452, 306, "#fef9c3", 4) + p("M90 40 V240 M180 110 V346 M270 40 V250 M360 120 V346", ek='stroke="#2563eb" stroke-width="16" stroke-linecap="butt"')
proje("3. Labirent", 3, "Renge dokunmayı fark etme ve geri itme fikri.",
  ["Duvarları tek renkle (mavi) çizilmiş bir dekor yap.", "Robi'yi yollara sığacak kadar küçült.", "Duvara değerse yaptığı hareketi geri alsın.", "Yıldıza varınca “Kazandın!” desin."],
  C.sahne(LAB + g(robi_ic(), 30, 60, .42) + C.yildiz(415, 310, 24), "sahne-labirent"),
  [("Robi: sağ ve sol", "when flag clicked\nset size to (30) %\ngo to x: (-190) y: (100)\nforever\nif <key (sağ ok v) pressed?> then\nchange x by (4)\nif <touching color [#2563eb] ?> then\nchange x by (-4)\nend\nend\nif <key (sol ok v) pressed?> then\nchange x by (-4)\nif <touching color [#2563eb] ?> then\nchange x by (4)\nend\nend\nend"),
   ("Robi: yukarı, aşağı ve bitiş", "when flag clicked\nforever\nif <key (yukarı ok v) pressed?> then\nchange y by (4)\nif <touching color [#2563eb] ?> then\nchange y by (-4)\nend\nend\nif <key (aşağı ok v) pressed?> then\nchange y by (-4)\nif <touching color [#2563eb] ?> then\nchange y by (4)\nend\nend\nif <touching (Yıldız v) ?> then\nsay [Kazandın!] for (2) seconds\nstop [tümü v] :: cap\nend\nend")],
  "Önce adım atar, sonra “duvara mı girdim?” diye bakar. Girdiyse aynı kadar geri döner. O kadar hızlı olur ki duvar katı gibi görünür. Renk kutusuna tıklayıp <b>damlalıkla</b> dekordaki duvar rengini seç.",
  "İkinci bir labirent dekoru ekle. Yıldıza değince oyun bitmesin, sonraki dekora geçsin.", o=.68, kim="labirent", hazir=[["Kuklalar", "Robi ve Yıldız"], ["Dekor", "Açık zemin üstüne mavi kalın duvarlar"], ["Robi'nin boyutu", "Yüzde 30, yollardan rahat geçsin"], ["Yıldızın yeri", "Labirentin çıkışı"]], test=("Robi duvarın içinden geçebiliyor mu? Geçiyorsa rengi damlalıkla yeniden seç.", "Başlangıç noktası duvara değiyor mu? Değiyorsa Robi kıpırdayamaz, x ve y'yi değiştir.", "Yıldıza varınca “Kazandın!” yazıyor mu?"))

proje("4. Sayı tahmin oyunu", 3, "2. bölümdeki akış şemasının koda dönüşmüş hâli.",
  ["1 ile 100 arasında gizli sayı seç.", "Doğru bulunana kadar tahmin sor.", "Küçükse “daha büyük”, büyükse “daha küçük” de.", "Bilince kaç denemede bulduğunu söyle."],
  C.sahne(g(robi_ic(), 60, 150, 1.4) + C.balon(180, 50, 260, "Daha büyük bir sayı!", 56) + r(200, 280, 250, 40, "#fff", 20) + t(222, 307, "37", 20, a="start") + C.gosterge(16, 16, "deneme 3"), "sahne-tahmin"),
  [("Robi", "when flag clicked\nset [gizli v] to (pick random (1) to (100))\nhide variable [gizli v]\nset [deneme v] to (0)\nset [tahmin v] to (0)\nrepeat until <(tahmin) = (gizli)>\nask [Tahminin kaç?] and wait\nset [tahmin v] to (answer)\nchange [deneme v] by (1)\nif <(tahmin) < (gizli)> then\nsay [Daha büyük bir sayı!] for (1) seconds\nend\nif <(tahmin) > (gizli)> then\nsay [Daha küçük bir sayı!] for (1) seconds\nend\nend\nsay (join [Bildin! Deneme sayın: ] (deneme)) for (4) seconds")],
  "<b>tahmin</b> değişkenini başta 0 yaptık. Gizli sayı en az 1 olduğu için döngü mutlaka çalışmaya başlar. Yapmasaydık eski oyundan kalan doğru cevap oyunu başlamadan bitirebilirdi.",
  "En fazla 7 deneme hakkı ver. Hakkı bitince gizli sayıyı söylesin.", kol="1fr", o=.6, kim="tahmin")

proje("5. Çiçek makinesi", 4, "Fonksiyon, parametre ve iç içe döngüyle desen çizimi.",
  ["<b>çokgen</b> adında iki parametreli blok yap.", "Kenar sayısı ve uzunluğu dışarıdan gelsin.", "Çokgeni 12 kere, her seferinde 30 derece dönerek çiz.", "Her seferinde rengi değiştir."],
  '<div class="ortala">' + C.kaplumbaga(cic := C.cicek(12, 6, 40), 215, kal=2.5, ad="sahne-cicek") + "</div>",
  [("Tarif", "define çokgen (kenar) (uzunluk)\npen down\nrepeat (kenar)\nmove (uzunluk) steps\nturn cw ((360) / (kenar)) degrees\nend\npen up"),
   ("Ana kod", "define çokgen (kenar) (uzunluk)\n\nwhen flag clicked\nerase all\nhide\ngo to x: (0) y: (0)\npoint in direction (90)\nset pen size to (2)\nrepeat (12)\nçokgen (6) (40)\nturn cw (30) degrees\nchange pen (renk v) by (8)\nend")],
  "12 x 30 = 360, tam bir tur. Sayıları değiştirince bambaşka desenler çıkar. Bunlar aynı kodun farklı parametrelerle sonucu:"
  + '<span class="kapz dort">' + "".join(f'<span>{C.kaplumbaga(C.cicek(*q), 96, kal=2)}<small>{q[0]} defa, çokgen {q[1]} {q[2]}</small></span>' for q in ((8, 4, 60), (18, 3, 70), (10, 5, 45), (24, 8, 24))) + "</span>",
  "“Kaç yaprak olsun?” diye sor, yanıtı <b>tekrar sayısı</b> yap. Dönüş açısı kaç olmalı? İpucu: 360 / yanıt.", o=.6, kim="cicek")

proje("6. Zıpla Robi! Zirve projesi", 5, "Yer çekimi, ikizler, can, puan ve haberler. Kitaptaki her şey burada!",
  ["Boşluk tuşuyla Robi zıplasın, yer çekimi onu indirsin.", "Kaktüsler sağdan gelsin, her biri bir ikiz olsun.", "Kaktüsü geçince puan artsın.", "Çarpınca can azalsın, can bitince oyun bitsin."],
  C.sahne(p("M2 280 H478 V345 Q478 358 465 358 H15 Q2 358 2 345 z", "#fcd34d") + c(400, 70, 30, "#fde047") + g(robi_ic(**C.SEVINC), 60, 105, 1.0) + p("M110 230 q0 25 0 36", ek='stroke-dasharray="5 7"') + "".join(g(p("M0 0 V-62 M0 -22 H-20 V-42 M0 -30 H20 V-50", ek='stroke="#14532d" stroke-width="17"') + p("M0 0 V-62 M0 -22 H-20 V-42 M0 -30 H20 V-50", ek='stroke="#22c55e" stroke-width="11"'), x, 278) for x in (250, 420)) + C.gosterge(16, 16, "can 3") + C.gosterge(106, 16, "puan 12"), "sahne-zipla"),
  [("Robi", "when flag clicked\nset size to (50) %\ngo to x: (-150) y: (-100)\nset [hız v] to (0)\nforever\nif <<key (boşluk v) pressed?> and <(y position) < (-99)>> then\nset [hız v] to (14)\nend\nchange y by (hız)\nchange [hız v] by (-1)\nif <(y position) < (-100)> then\nset y to (-100)\nset [hız v] to (0)\nend\nend\n\nwhen I receive [oyun bitti v]\nsay (join [Puanın: ] (puan)) for (3) seconds\nstop [tümü v] :: cap"),
   ("Kaktüs", "when flag clicked\nset [can v] to (3)\nset [puan v] to (0)\nset size to (40) %\nhide\nforever\nwait (pick random (1.5) to (3)) seconds\ncreate clone of (kendim v)\nend\n\nwhen I start as a clone\ngo to x: (230) y: (-105)\nshow\nrepeat until <(x position) < (-225)>\nchange x by (-6)\nif <touching (Robi v) ?> then\nchange [can v] by (-1)\nif <(can) = (0)> then\nbroadcast (oyun bitti v)\nend\ndelete this clone\nend\nend\nchange [puan v] by (1)\ndelete this clone")],
  "<b>Yer çekimi:</b> Zıplayınca hız 14 olur. Her adımda 1 azalır: 14, 13, 12... 0, -1, -2... Hız eksiye düşünce Robi iner. Gerçekte havaya attığın top da böyledir.",
  "Her 10 puanda kaktüsleri hızlandır. En yüksek puanı ayrı bir değişkende sakla.", o=.56, kim="zipla", hazir=[["Kuklalar", "Robi ve Kaktüs"], ["Dekor", "Çöl"], ["Değişkenler", "hız, can, puan"], ["Haber", "oyun bitti"]], test=("Robi havadayken boşluğa basınca yeniden zıplıyor mu? Zıplamamalı.", "Çarpınca can yalnız 1 mi azalıyor?", "Can bitince puanını söyleyip duruyor mu?"))

sayfa(5, "Kendi oyununu tasarla", iki(H2("Oyun tasarım kâğıdı") + tablo(["Soru", "Benim oyunum"], [[x, ""] for x in ("Oyunun adı", "Kahraman kim?", "Amaç ne?", "Engel ne?", "Hangi tuşlar?", "Hangi değişkenler?", "Nasıl kazanılır?", "Nasıl biter?")], "bos tas"), H2("Sahneni çiz") + "<div class='cizalan uzun'></div>", "1.3fr 1fr")
  + H2("Ustalık merdiveni") + '<div class="ustalik">' + "".join(f"<label><i></i>{x}</label>" for x in ("Bilgisayarın iç ve dış parçalarını sayabilirim.", "Giriş, işlem, çıkışı örnekle anlatırım.", "Bir işi algoritma olarak yazarım.", "Akış şeması çizer ve okurum.", "Değişken kurar, değiştiririm.", "Üç döngünün farkını bilirim.", "Eğer / değilse kullanırım.", "Kendi bloğumu parametreyle yaparım.", "Haberle kuklaları konuştururum.", "Baştan sona bir oyun yaptım!")) + "</div>"
  + H2("Paylaşmadan önce") + adimlar("Bir arkadaşın oynasın, sen hiç konuşma. Nerede takıldı?", "Oyunun kuralını ilk ekranda bir cümleyle yaz.", "Kapat, yeniden aç, baştan dene. Puan ve can sıfırlanıyor mu?"),
  "Artık bütün parçalar elinde. Sıra senin fikrinde!")

SOZ = [("Algılama", "Kuklanın dokunmayı, tuşu, rengi fark etmesi."), ("Akış şeması", "Algoritmanın şekil ve oklarla çizimi."), ("Algoritma", "Bir işi yapmanın sıralı, açık adımları."), ("Anakart", "Parçaları birbirine bağlayan kart."), ("Bayt", "8 bitlik bilgi. Yaklaşık bir harf."), ("Bit", "En küçük bilgi: 0 ya da 1."), ("Dekor", "Sahnenin arka plan resmi."), ("Değişken", "Değeri değişebilen, adı olan kutu."), ("Donanım", "Bilgisayarın elle tutulan parçaları."), ("Döngü", "Komutların tekrarlanması."), ("Fonksiyon", "Adı olan, tekrar kullanılan komut grubu."), ("Haber", "Kuklaların birbirine yolladığı mesaj."), ("Hata ayıklama", "Koddaki hatayı bulup düzeltme."), ("İkiz (klon)", "Kuklanın çalışırken üretilen kopyası."), ("İşlemci", "Hesap yapan ve karar veren parça."), ("İşletim sistemi", "Bilgisayarı yöneten ana yazılım."), ("Kılık (kostüm)", "Kuklanın görünüşlerinden biri."), ("Koordinat", "Sahnedeki noktanın x ve y adresi."), ("Koşul", "Cevabı doğru ya da yanlış olan şart."), ("Kukla", "Sahnedeki karakter ya da nesne."), ("Liste", "Birden çok bilgiyi sırayla tutan yapı."), ("Olay", "Kodu başlatan şey: tık, tuş, haber."), ("Operatör", "Hesap ve karşılaştırma bloğu."), ("Parametre", "Fonksiyona verilen bilgi."), ("Piksel", "Ekranı oluşturan minik kare."), ("RAM", "Açık programları tutan geçici bellek."), ("SSD", "Dosyaları kalıcı saklayan hızlı depo."), ("Yazılım", "Donanıma ne yapacağını söyleyen program.")]
sayfa(5, "Küçük sözlük", '<div class="soz">' + "".join(f"<p><b>{a}</b> {m}</p>" for a, m in SOZ) + "</div>", "Unutursan buraya bak.")

sayfa(5, "Cevap anahtarı", '<div class="cevap">'
  + H2("1. Bölüm") + "<p><b>Bankamatik:</b> Giriş kart ve şifre, işlem hesabı kontrol etmek, çıkış para ve ekran. <b>Donanım:</b> mikrofon, USB bellek, hoparlör. <b>Yazılım:</b> hesap makinesi uygulaması, Scratch, Android. <b>Fotoğraf:</b> 1024 / 4 = 256. <b>Kartlar:</b> 7 = 00111, 21 = 10101, en büyük 31 = 11111.</p>"
  + "<p><b>Bilmeceler:</b> 1 işlemci, 2 RAM, 3 fare, 4 yazıcı, 5 anakart. <b>Tablo:</b> Tarayıcı giriş, hoparlör çıkış, dokunmatik ekran ikisi de, mikrofon giriş, projeksiyon çıkış, USB bellek ikisi de. <b>Doğru / yanlış:</b> Y, D, D, D, Y, Y.</p>"
  + H2("2. Bölüm") + "<p><b>Robi'nin yolu:</b> En az 8 komut gerekir, 4 sağa ve 4 aşağı. Birden çok yol vardır. <b>Sıralama</b> (yukarıdan aşağıya, önce sol sonra sağ kutu): örtmek 4, toprak koymak 2, kontrol 6, saksı ve tohum almak 1, tohumu koymak 3, su vermek 5.</p><p><b>Şekiller:</b> eşkenar dörtgen, oval, paralelkenar, dikdörtgen, paralelkenar. <b>Çay:</b> “Bardağa çay doldur” yanlış yerde. En sona, BİTİR'den önceye gelmeli.</p>"
  + H2("3. Bölüm") + "<p><b>Sekizgen:</b> 8 defa, 360 / 8 = 45 derece. 36 kenarlı şekil daireye benzer. <b>Liste:</b> elma, muz, kiraz, armut olur. 1. öğe silinince muz, kiraz, armut kalır. 2. sırada kiraz vardır.</p><p><b>Böcek avı:</b> 1) “Eğer” bloğu “sürekli tekrarla” içinde değil. 2) “puan değişkenini 1 yap” yerine “1 kadar değiştir” olmalı.</p>"
  + sb("when flag clicked\nset [puan v] to (0)\nforever\nif <touching (Elma v) ?> then\nchange [puan v] by (1)\nwait until <not <touching (Elma v) ?>>\nend\nend", .58) + "<p>Sondaki bekleme, bir elmanın yalnız bir puan vermesini sağlar.</p>"
  + H2("4. ve 5. Bölüm") + "<p><b>Sol üst köşe:</b> x: -240, y: 180. <b>Robi:</b> 100 - 150 = -50. <b>Kare:</b> 4 defa. <b>Çiçek:</b> dönüş açısı 360 / yaprak sayısı.</p>"
  + sb("when flag clicked\nask [Bir sayı yaz.] and wait\nif <((answer) mod (2)) = (0)> then\nsay [Çift sayı] for (2) seconds\nelse\nsay [Tek sayı] for (2) seconds\nend", .58) + "</div>", "Önce kendin dene, sonra bak.")

SAYFA.append(f'<section class="s son" style="--f:#0b4f8c;--s:#fff"><div class="ic">{robi("robi", **C.SEVINC)}<h1>Zirvedesin!</h1><p>Bilgisayarın içini açtın, adımları şemaya döktün,<br>komutları öğrendin ve kendi oyununu yaptın.</p><p><b>Şimdi yeni bir fikir bul ve yeşil bayrağa bas.</b></p>'
             '<small>Scratch, Scratch Vakfı\'nın MIT Media Lab ile geliştirdiği ücretsiz bir projedir: scratch.mit.edu. Blok görselleri scratchblocks (Tim Radvan, MIT lisansı) ile çizilmiştir. Diğer bütün çizimler bu kitap için hazırlanmıştır.</small></div></section>')

# ================================================================= Kapak, içindekiler
SAYFA[0] = ('<section class="s kapak"><div class="ic"><div class="kust"><img src="../../assets/logo/ders-atolyesi-yatay-acik.svg" alt="Ders Atölyesi"></div><h1>Sıfırdan<br>Zirveye</h1><h2>Bilgisayar, Algoritma ve Scratch</h2><p>Bilgisayarın içinden kendi oyununa,<br>resimlerle ve örneklerle</p>'
  + svg(760, 520, p("M-20 520 L150 300 L230 380 L420 90 L560 300 L620 230 L800 520 z", "#0b4f8c", 'stroke="none"') + p("M420 90 L352 194 L392 178 L418 206 L452 176 L492 198 z", "#fff", 'stroke="none"')
        + p("M-20 520 V440 C150 400 260 470 420 430 S680 420 800 450 V520 z", "#59C059", 'stroke="none"') + p("M60 490 C200 440 90 400 210 380 S330 330 300 290 S400 210 412 120", ek='stroke="#fde68a" stroke-width="7" stroke-dasharray="4 16"')
        + p("M420 92 V22") + p("M420 24 L478 42 L420 60 z", "#4ade80") + g(robi_ic(**C.SEVINC), 340, 20, .75)
        + "".join(g(r(0, 0, w, 34, f, 7) + t(w / 2, 23, s, 16, "#fff"), x, y) for x, y, w, f, s in ((20, 442, 116, "#2563eb", "Bilgisayar"), (196, 386, 110, "#059669", "Algoritma"), (322, 298, 104, "#ea580c", "Kodlama"), (318, 212, 90, "#855CD6", "Scratch")))
        + g(C.d_monitor(), 560, 372, 1.15) + g(C.i_islemci(), 30, 330, .75) + g(C.d_oyunkolu(), 640, 290, .7), "kapak-dag", "kapak-dag") + '<b class="yazar">Fettah Öğretmen</b></div></section>')
def bolum_kutu(b):
    f, s, ad = BOLUM[b]
    satir = []
    for x, a, n in ICINDEKILER:
        if x == b and "(devam)" not in a and not a.endswith(": kodlar"):
            satir.append(f'<a href="#s{n}"><span>{a}</span><i></i><b>{n}</b></a>')
    return f'<div class="icb" style="--f:{f};--s:{s}"><h2><i>{b}</i>{ad}</h2>{"".join(satir)}</div>'
SAYFA[1] = '<section class="s harita" style="--f:#0b4f8c;--s:#eff6ff"><div class="ic"><h1>Yolculuk haritası</h1><p class="giris">Beş durak var. Sırayla git, hiçbir basamağı atlama.</p>' + "".join(bolum_kutu(b) for b in (1, 2, 3)) + "</div><footer><span>Sıfırdan Zirveye</span><b>2</b></footer></section>"
SAYFA[2] = '<section class="s harita" style="--f:#0b4f8c;--s:#eff6ff"><div class="ic">' + "".join(bolum_kutu(b) for b in (4, 5)) + H2("Kitaptaki kutular") + dene("Okuduğunu hemen denemen için küçük görevler.") + robi_der("Aklında kalması gereken ipuçlarını sana ben veririm!", C.EL_SALLA) + '<div class="uyari"><b>Dikkat!</b> Güvenliğin için önemli uyarılar.</div>' + "</div><footer><span>Sıfırdan Zirveye</span><b>3</b></footer></section>"

font = "".join(f"@font-face{{font-family:'{a}';font-weight:{w};src:url(lib/{d}-{s}-{w}-normal.woff2);unicode-range:{u}}}" for a, d, ws in (("Baloo 2", "baloo-2", (600, 800)), ("Nunito", "nunito", (500, 800))) for w in ws
               for s, u in (("latin", "U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC"), ("latin-ext", "U+0100-0130,U+0132-0151,U+0154-024F")))
CSS = font + (BUR / "kitap.css").read_text(encoding="utf8")
JS = """
const tr=JSON.parse(document.getElementById('tr').textContent); tr.code='tr';
scratchblocks.loadLanguages({tr});
document.querySelectorAll('pre.sb').forEach(e=>{const d=scratchblocks.parse(e.textContent,{languages:['en']});
 d.translate(scratchblocks.allLanguages.tr);
 // yalnız kullanım gösterilen yerlerde ilk "tanımla" satırı ayrıştırma içindir, çizilmez
 if(e.textContent.startsWith('define ')&&e.textContent.split('\\n')[1]==='')d.scripts.shift();
 const s=scratchblocks.render(d,{style:'scratch3',scale:+e.dataset.o});s.classList.add('sbs');if(e.dataset.img)s.dataset.img=e.dataset.img;
 s.dataset.kod=e.textContent;e.replaceWith(s)});
document.fonts.ready.then(()=>{
 // Her sayfayı doldur: içerik kısaysa büyüt, uzunsa küçült (0.8 - 1.16)
 document.querySelectorAll('.s:not(.kapak):not(.son)').forEach(s=>{const c=s.querySelector('.ic'),H=c.clientHeight,W=c.clientWidth,L=c.offsetLeft,T=c.offsetTop;
  const uyar=z=>{c.style.zoom=z;c.style.width=W/z+'px';c.style.height=H/z+'px';c.style.left=L/z+'px';c.style.top=T/z+'px';c.style.right=c.style.bottom='auto';return c.scrollHeight<=c.clientHeight+1&&![...c.querySelectorAll('.iki>div,.k,.mini,.kod')].some(k=>k.scrollWidth>k.clientWidth+2)};
  let a=.8,b=1.16;if(!uyar(b)){for(let i=0;i<9;i++){const m=(a+b)/2;uyar(m)?a=m:b=m}uyar(a);s.dataset.z=a.toFixed(2)}else s.dataset.z=b});
 document.body.dataset.hazir=1});
"""
(BUR / "kitap.html").write_text(f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Sıfırdan Zirveye: Bilgisayar, Algoritma ve Scratch</title><style>{CSS}</style></head><body>{"".join(SAYFA)}'
  f'<script type="application/json" id="tr">{(BUR/"lib/scratchblocks-tr.json").read_text(encoding="utf8").replace("<", chr(92)+"u003c")}</script><script src="lib/scratchblocks.min.js"></script><script>{JS}</script></body></html>', encoding="utf8")
print(len(SAYFA), "sayfa")
