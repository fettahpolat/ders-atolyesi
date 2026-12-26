# -*- coding: utf-8 -*-
"""mBot ve mBot2 ile Sıfırdan Zirveye Robotik: 24 oturum (docs/MIMARI.md 6.49).

Her oturum iki robot için ayrı kod taşır; birinin kodu ötekinde çalışmaz. Metin kodları kaynak/robot/mbot/*.ino ve
kaynak/robot/mbot2/*.py dosyalarındadır (deneme: kaynak/robot/deneme). Blok yazımı: her satır girinti (2 boşluk) + tür harfi + metin.
Türler: o olay, h hareket, g ışık ve ekran, s ses, k kontrol, a algılama, v değişken, t blok tanımla, b kendi bloğunu çağır."""
import os

from dd_cizim import K, Z
from mbot_cizim import PROJE

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "robot")
TUR = {"o": "events", "h": "motion", "g": "looks", "s": "sound", "k": "control", "a": "sensing", "v": "variables", "t": "myblocks", "b": "cagir"}

MODUL = [("Tanışma ve İlk Hareket", 1, 4), ("Işık, Ses ve Düğme", 5, 8), ("Mesafeyi Gören Robot", 9, 11), ("Çizgiyi Gören Robot", 12, 15),
         ("Kumanda ve Haberleşme", 16, 17), ("Metinle Kodlama", 18, 21), ("Zirve: Kendi Robotun", 22, 24)]


def blok(metin):
    out = []
    for s in metin.strip("\n").split("\n"):
        g = len(s) - len(s.lstrip())
        out.append([TUR[s[g]], s[g + 2:], g // 2])
    return out


def kod(robot, dosya):
    with open(os.path.join(KOK, robot, dosya), encoding="utf-8") as f:
        return f.read()


O = {}


def oturum(no, **k):
    O[no] = k


GUC_NOT = "Bloklarda motor gücü yüzdedir, Arduino kodunda 0 ile 255 arasıdır. Blokta %50, kodda yaklaşık 127 demektir."

# ================================================================ MODÜL 1
oturum(1, baslik="Robotumla Tanışıyorum: Sağlık Testi",
 amac="Robotun parçalarını giriş, karar ve çıkış diye ayırır; robotun sağlam çalıştığını test programıyla denetler.",
 soru="Gözün, beynin ve bacakların bir robotta hangi parçaya benziyor?",
 hikaye="Doktor muayeneye başlamadan önce sırayla bakar: göz, kulak, kalp. Biz de robotla işe başlamadan önce aynısını yapacağız. Test programı bütün parçaları tek tek çalıştırır.",
 kavram=[("Giriş, karar, çıkış", "Robot önce algılar, sonra karar verir, en son bir şey yapar.", ["Giriş: uzaklık sensörü, çizgi sensörü, ışık sensörü, düğme.", "Çıkış: motorlar, ışıklar, hoparlör (mBot2'de bir de ekran)."], "Uzaklık sensörü giriş mi, çıkış mı?", Z("Giriş, karar, çıkış", "goz:sensör algılar", "islemci:kart karar verir", "robot:motor ve ışık yapar")),
         ("İki robot, iki ayrı kart", "mBot'un kartı mCore'dur. mBot2'nin kartı CyberPi'dir: ekranı, mikrofonu ve hareket sensörü de vardır.", ["mBot'ta 2 ışık ve 2 çizgi gözü, mBot2'de 5 ışık ve 4 çizgi gözü bulunur.", "Kartlar farklı olduğu için birinin kodu ötekinde çalışmaz."], "Elindeki robotun ekranı var mı? Öyleyse hangi robot?", K("mBot ve mBot2", "kasa:mBot: mCore", "telefon:mBot2: CyberPi, ekranlı"))],
 malzeme=["Robot (2-3 öğrenciye bir tane), şarjlı", "Parça adlarını yazmak için küçük kâğıtlar ve bant"],
 parkur="Boş bir masa yetmez, robotu yere koy: test sırasında tekerleri döner.",
 guvenlik="Robot yerde çalışır. Dönen tekere parmak ve saç yaklaşmaz. Pili yalnız öğretmen şarj eder.",
 adim=[("Robotu incele", "Robotu eline al, altına ve üstüne bak. Resimdeki parçaları tek tek bul.", "Çizgi sensörü ön tarafta, alttadır. Yere bakar."),
       ("Etiketle", "Her parçanın adını küçük kâğıda yazıp yanına yapıştır. Girişlere G, çıkışlara Ç yaz.", "Kararsız kalırsan sor: Bu parça bilgi mi topluyor, iş mi yapıyor?"),
       ("Aç ve bekle", "Robotu yere koy, güç düğmesini aç. Test programı önceden yüklüdür.", "Işık yanmıyorsa pil bitmiş olabilir."),
       ("Sırayı izle", "Işık kırmızı, yeşil, mavi olur. Sonra iki ses gelir. Önce sol, sonra sağ teker döner.", "Kaçırdıysan robotu kapatıp aç, test baştan başlar."),
       ("Gözünü dene", "Elini robotun önüne yaklaştır. 15 santimetreden yakınsa ışık kırmızı olur.", "Elini düz tut. Yumuşak ve eğik yüzeyi sensör zor görür.")],
 kod=[("Sağlık testi", "01.ino", "01.py", """
o mBot (mCore) başlayınca
g LED (hepsi) rengi [kırmızı] olsun
k (0.7) saniye bekle
g LED (hepsi) rengi [yeşil] olsun
k (0.7) saniye bekle
g LED (hepsi) rengi [mavi] olsun
k (0.7) saniye bekle
s (C5) notasını (0.2) vuruş çal
s (G5) notasını (0.3) vuruş çal
h sol teker %(40), sağ teker %(0) güçle dönsün
k (0.5) saniye bekle
h dur
k (0.5) saniye bekle
h sol teker %(0), sağ teker %(40) güçle dönsün
k (0.5) saniye bekle
h dur
k sürekli tekrarla
  k eğer <(uzaklık sensörü port 3, cm) < (15)> ise
    g LED (hepsi) rengi [kırmızı] olsun
  k değilse
    g LED (hepsi) rengi [yeşil] olsun
""", """
o CyberPi başlayınca
g LED (hepsi) rengi [kırmızı] olsun
k (0.7) saniye bekle
g LED (hepsi) rengi [yeşil] olsun
k (0.7) saniye bekle
g LED (hepsi) rengi [mavi] olsun
k (0.7) saniye bekle
s (523) Hz sesi (0.2) saniye çal
s (784) Hz sesi (0.3) saniye çal
h encoder motor EM1 %(40), EM2 %(0) güçle dönsün
k (0.5) saniye bekle
h encoder motorları durdur (hepsi)
k (0.5) saniye bekle
h encoder motor EM1 %(0), EM2 %(-40) güçle dönsün
k (0.5) saniye bekle
h encoder motorları durdur (hepsi)
k sürekli tekrarla
  g ekranın ortasına (uzaklık) yaz
  k eğer <(uzaklık sensörü 2, cm) < (15)> ise
    g LED (hepsi) rengi [kırmızı] olsun
  k değilse
    g LED (hepsi) rengi [yeşil] olsun
""")],
 anlat=dict(ort=[("sırayla", "Program yukarıdan aşağı okunur. Önce ışıklar, sonra ses, sonra motorlar."), ("sürekli tekrarla", "Son bölüm hiç bitmez. Robot durmadan uzaklığa bakar.")],
            mbot=[("sur(100, 0)", "Sol tekere güç verir, sağ tekeri durdurur."), ("distanceCm()", "Önündeki cisme olan uzaklığı santimetre olarak verir.")],
            mbot2=[("drive_power(40, 0)", "Sol tekere güç verir, sağ tekeri durdurur."), ("ultrasonic2.get(1)", "1 numaralı uzaklık sensörünü santimetre olarak okur.")]),
 dene=["Üç renk de yandı mı? İki ses de geldi mi?", "Önce sol, sonra sağ teker öne doğru döndü mü?", "Elini yaklaştırınca ışık kırmızıya döndü mü?", "Kâğıda yaz: çalışan ve çalışmayan parça."],
 takil=[("Tekerler ters sırayla dönüyor", "Motor kabloları yer değiştirmiş. mBot'ta sol motor M1'e, sağ motor M2'ye; mBot2'de sol EM1'e, sağ EM2'ye takılır."), ("Işık hep yeşil", "Uzaklık sensörünün kablosu çıkmış olabilir. mBot'ta 3 numaralı porta takılır."), ("Hiçbir şey olmuyor", "Pili ve güç düğmesini denetle, programı yeniden yükle.")],
 ayar=dict(mbot=[("15 cm", "Işığın renk değiştirdiği uzaklık", "10 ile 30 arasında dene")], mbot2=[("15 cm", "Işığın renk değiştirdiği uzaklık", "10 ile 30 arasında dene")]),
 gorev="Arkadaşına robotu tanıt: beş parça göster, her biri için giriş mi çıkış mı olduğunu söyle.",
 yildiz="Sensörün göremediği bir şey bul. Sünger, kazak, ince kalem ve eğik kitap dene; sonucu tabloya yaz.",
 gunluk="Robotun hangi parçası senin hangi organına benziyor?",
 defter=("Robotun giriş, işlem ve çıkış birimlerini ayırt eder; test programıyla parçaların çalıştığını denetler.", "mBot/mBot2 parçaları incelendi ve etiketlendi, sağlık testi programı çalıştırılıp sonuçlar yazıldı."))

oturum(2, baslik="mBlock'u Aç, İlk Programını Yükle",
 amac="mBlock'ta robotu bağlar, ilk programını yazar ve robota yükler; canlı kip ile yükleme kipinin farkını söyler.",
 soru="Kabloyu çıkarınca robot programını unutur mu?",
 hikaye="Bugün robotuna ilk mesajını göndereceksin: yeşil ışık ve kısa bir ses. Kabloyu çıkarsan da robot bunu yapmaya devam edecek.",
 kavram=[("Canlı kip ve yükleme kipi", "Canlı kipte robot bilgisayara bağlıyken çalışır. Yükleme kipinde program robotun içine girer, kablo çıkınca da çalışır.", ["Canlı kip: hızlı denemek için.", "Yükleme kipi: robot yerde serbest gezerken."], "Engelden kaçan bir robot için hangi kip gerekir?", K("İki kip", "pc:canlı: bağlı kalır", "robot:yükleme: serbest gezer")),
         ("Program sırayla çalışır", "Bloklar yukarıdan aşağı, birer birer çalışır. Sıra değişirse sonuç da değişir.", ["Önce ışık, sonra ses: ışık yanar yanmaz ses gelir.", "Bekle bloğunu silersen ışık hemen söner, göremezsin."], "Işığı söndüren bloğu en üste koysak ne olur?", Z("Sıra", "ampul:yak", "nota:çal", "saat:bekle", "kapat:söndür"))],
 malzeme=["Robot ve kendi USB kablosu", "mBlock 5 yüklü bilgisayar ya da ide.mblock.cc"],
 parkur="Parkur gerekmez, robot masada durabilir: bu programda teker dönmez.",
 guvenlik="Kabloyu robotu tutarak tak ve çıkar. Kabloluyken robotu masanın kenarına koyma.",
 adim=[("Robotu ekle", "mBlock'u aç. Cihazlar bölümünde + düğmesine bas. mBot için mBot'u, mBot2 için CyberPi'yi seç.", "mBot2 listede yoksa doğru yer CyberPi'dir."),
       ("mBot2 ise eklentileri aç", "Blokların altındaki eklenti düğmesinden mBot2, Ultrasonic Sensor 2 ve Quad RGB Sensor'u ekle.", "mBot'ta bu adım yok, blokları hazır gelir."),
       ("Bağla", "Kabloyu tak, robotu aç, Bağlan'a bas ve çıkan bağlantı noktasını seç.", "Liste boşsa kabloyu çıkarıp yeniden tak. Yalnız şarj eden kablolar da vardır, başka kablo dene."),
       ("Yükleme kipine geç", "Anahtarı Yükle konumuna getir ve blokları aşağıdaki gibi diz.", "İlk blok mutlaka 'başlayınca' bloğu olmalı."),
       ("Yükle ve kabloyu çıkar", "Yükle düğmesine bas, bitmesini bekle. Kabloyu çıkar, robotu kapatıp aç.", "Yükleme yarıda kalırsa robotun açık olduğuna bak.")],
 kod=[("İlk program", "02.ino", "02.py", """
o mBot (mCore) başlayınca
g LED (hepsi) rengi [yeşil] olsun
s (700) Hz sesi (0.3) saniye çal
k (1) saniye bekle
g LED (hepsi) rengi [siyah: kapalı] olsun
""", """
o CyberPi başlayınca
g LED (hepsi) rengi [yeşil] olsun
g ekranın ortasına (Merhaba!) yaz
s (700) Hz sesi (0.3) saniye çal
k (1) saniye bekle
g LED'leri söndür (hepsi)
""")],
 anlat=dict(ort=[("başlayınca", "Robot açılınca programı başlatır. Bu blok yoksa program çalışmaz."), ("1 saniye bekle", "Işığın yanık kaldığı süre. Bilgisayar çok hızlıdır, beklemezse göremeyiz.")],
            mbot=[("led.show()", "Rengi seçmek yetmez, bu satır rengi ışığa gönderir."), ("delay(1000)", "Arduino'da süre milisaniyedir: 1000 = 1 saniye.")],
            mbot2=[("led.on(0, 255, 0)", "Üç sayı kırmızı, yeşil ve mavi miktarıdır."), ("time.sleep(1)", "Python'da süre saniyedir: 1 = 1 saniye.")]),
 dene=["Kabloyu çıkar, robotu kapatıp aç. Program yine çalıştı mı?", "Süreyi 1 yerine 3 yap, yeniden yükle. Ne değişti?", "Rengi değiştir, arkadaşın hangi rengi seçtiğini bilsin."],
 takil=[("Bağlantı noktası görünmüyor", "Robotu aç, kabloyu değiştir, başka USB girişini dene. mBot'ta bilgisayara CH340 sürücüsü gerekebilir."), ("Program yüklendi ama eski hareket sürüyor", "Yükleme bitmeden kablo çıkmıştır. Yeniden yükle ve bitti yazısını bekle."), ("Güncelleme istiyor", "Kabloyla bağlıyken izin ver, yarıda kesme. Öğretmenine haber ver.")],
 ayar=dict(mbot=[("700 Hz", "Sesin inceliği", "200 kalın, 2000 ince"), ("1000", "Işığın yanık kalma süresi (ms)", "istediğin gibi")], mbot2=[("700 Hz", "Sesin inceliği", "200 kalın, 2000 ince"), ("1", "Işığın yanık kalma süresi (sn)", "istediğin gibi")]),
 gorev="Işığı üç kez yakıp söndüren programı yaz.",
 yildiz="Adının harf sayısı kadar bip sesi çıkaran programı yaz. Kaç blok kullandın?",
 gunluk="Canlı kip ile yükleme kipini bir arkadaşına nasıl anlatırsın?",
 defter=("mBlock ortamında robotu bağlar, basit bir programı yükleme kipinde robota aktarır.", "mBlock'ta robot bağlandı, ışık ve sesten oluşan ilk program yazılıp robota yüklendi."))

oturum(3, baslik="İleri, Geri, Dur: Robotu Ölçerek Sür",
 amac="Robotu düğmeyle başlatıp ileri ve geri sürer; gittiği yolu ölçer ve sonucu tabloya yazar.",
 soru="Robota '50 santimetre git' desek tam 50 santimetre gider mi?",
 hikaye="Garajda yer dar. Robotun tam çizgide durması gerekiyor. Bugün önce tahmin edeceğiz, sonra metreyle ölçeceğiz.",
 kavram=[("Güç ve süre", "mBot'a ne kadar güçle ve kaç saniye gideceğini söyleriz. Gittiği yol pile ve zemine göre değişir.", ["Aynı güçte 2 saniye, 1 saniyenin iki katı yol demektir.", "Pil azalınca robot aynı sürede daha az yol gider."], "Halıda mı daha uzağa gider, parkede mi?", Z("Süreyle gitmek", "saat:2 saniye", "robot:gider", "soru:kaç cm?")),
         ("Encoder: tekerini sayan motor", "mBot2'nin motoru kaç derece döndüğünü bilir. Bu yüzden ona doğrudan santimetre söyleyebiliriz.", ["'50 cm git' deyince tekeri sayıp durur.", "Teker kayarsa o da yanılır, ölçmek yine gerekir."], "Robotu havada tutsak, gittiğini sanır mı?", Z("Mesafeyle gitmek", "hedef:50 cm", "robot:teker sayar", "tik:durur"))],
 malzeme=["Robot", "Metre ya da cetvel, renkli bant", "Ölçüm tablosu (deneme, tahmin, ölçüm)"],
 parkur="Yere bantla başlangıç çizgisi çek. Robotun ön ucunu çizgiye koy. Önünde en az 1 metre boşluk olsun.",
 guvenlik="Robot yerde yürür. Düğmeye bastıktan sonra elini çek ve önünde durma.",
 adim=[("Programı yükle", "Kodu yükle, kabloyu çıkar, robotu başlangıç çizgisine koy.", "Robot hemen yürümez. Düğmeyi bekler."),
       ("Tahmin et", "Robotun kaç santimetre gideceğini kâğıda yaz.", "Yanlış tahmin sorun değil, fark önemli."),
       ("Çalıştır ve ölç", "Düğmeye bas. İleri gidip durduğu yeri işaretle ve ölç.", "mBot'ta düğme kartın üstünde, mBot2'de A düğmesi."),
       ("Üç kez tekrarla", "Aynı programı üç kez çalıştır, üç sonucu da yaz.", "Sonuçlar tam aynı çıkmaz. Bu normaldir."),
       ("Hedefe ayarla", "Bandı 40 santimetreye koy. Süreyi ya da mesafeyi değiştirerek robotu tam orada durdur.", "Her seferinde yalnız bir sayıyı değiştir.")],
 kod=[("İleri ve geri", "03.ino", "03.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
h ileri git, güç %(50), süre (2) saniye
k (1) saniye bekle
h geri git, güç %(50), süre (2) saniye
""", """
o (A) düğmesine basılınca
h (ileri) (50) cm git, bitene kadar bekle
k (1) saniye bekle
h (geri) (50) cm git, bitene kadar bekle
""")],
 anlat=dict(ort=[("düğmeyi bekle", "Robot elindeyken yürümesin diye. Bundan sonra yürüyen her programda bunu kullanacağız.")],
            mbot=[("sur(HIZ, HIZ)", "İki tekere aynı gücü verir, robot düz gider."), ("delay(SURE)", "Robot bu süre boyunca gitmeyi sürdürür."), ("sur(0, 0)", "Bunu yazmazsan robot hiç durmaz.")],
            mbot2=[("straight(MESAFE, HIZ)", "Verilen santimetreyi gider, bitmeden sonraki satıra geçmez."), ("straight(-MESAFE, HIZ)", "Eksi sayı geri demektir."), ("rpm", "Tekerin dakikadaki tur sayısı.")]),
 dene=["Üç denemede en uzun ve en kısa yol arasındaki fark kaç santimetre?", "Robot başladığı yere dönebildi mi?", "Hızı artırınca sonuç daha mı iyi, daha mı kötü?"],
 takil=[("Robot düz gitmiyor, bir yana kayıyor", "Ön tekerlek kirli olabilir, temizle. Sürüyorsa mBot'ta hızlı taraftaki sayıyı biraz azalt: sur(120, 112) gibi."), ("Düğmeye basınca bir şey olmuyor", "Robotun açık olduğuna ve programın yüklendiğine bak."), ("Motor ses çıkarıyor ama dönmüyor", "Güç düşük ya da pil zayıf. Hızı artır, pili şarj et.")],
 ayar=dict(mbot=[("HIZ = 120", "Motor gücü (0-255)", "80 yavaş, 200 hızlı"), ("SURE = 2000", "Gitme süresi (ms)", "hedefe göre ölçerek")], mbot2=[("HIZ = 50", "Teker hızı (rpm)", "30 yavaş, 100 hızlı"), ("MESAFE = 50", "Gidilecek yol (cm)", "hedefe göre")]),
 gorev="Robotu 40 santimetredeki çizgide durdur. En yakın duran takım yöntemini anlatsın.",
 yildiz="1 metrelik yol için gereken süreyi önce hesapla, sonra dene. Kaç santimetre saptın?",
 gunluk="Aynı programı üç kez çalıştırdın, neden üç ayrı sonuç çıktı?", not_=dict(mbot=GUC_NOT),
 defter=("Robotu ileri ve geri hareket ettirir, gittiği yolu ölçerek programındaki değeri düzeltir.", "Robot düğmeyle başlatıldı, ileri-geri sürüldü; tahmin ve ölçüm tablosu dolduruldu."))

oturum(4, baslik="Dön ve Kare Çiz: Tekrarın Gücü",
 amac="Robotu 90 derece döndürür ve tekrar bloğuyla kare çizdirir; dönüşü ölçerek ayarlar.",
 soru="Kareyi en az kaç blokla çizebiliriz?",
 hikaye="Robot bahçenin çevresinde nöbet tutacak: dört kenar, dört köşe. Aynı işi dört kez yazmak yerine bir kez yazıp tekrarlatacağız.",
 kavram=[("Yerinde dönüş", "Bir teker ileri, öteki geri dönerse robot olduğu yerde döner.", ["Sol ileri, sağ geri: robot sağa döner.", "mBot'ta süreyle, mBot2'de dereceyle döneriz."], "İki teker de aynı yöne ama farklı hızda dönerse ne olur?", K("İki dönüş", "oksag:sol ileri, sağ geri", "oksol:sol geri, sağ ileri")),
         ("Tekrar (döngü)", "Aynı adımları yeniden yazmak yerine kaç kez yapılacağını söyleriz.", ["Kare: 'ileri, dön' ikilisi 4 kez.", "Üçgen: 3 kez, her köşede 120 derece."], "Beşgen için kaç kez tekrar gerekir?", Z("Tekrar", "okyukari:ileri", "oksag:dön", "liste:4 kez"))],
 malzeme=["Robot", "Bant, metre", "İsteğe bağlı: robotun arkasına bağlanan keçeli kalem ve büyük kâğıt"],
 parkur="Yere 30 santimetre kenarlı kareyi bantla çiz. Robotu bir köşeye, kenar boyunca bakacak şekilde koy.",
 guvenlik="Dönüşte robotun arkası dışarı savrulur, çevresinde yarım metre boşluk bırak.",
 adim=[("Tek dönüşü ayarla", "Önce yalnız dönüşü dene. Robot tam 90 derece dönüyor mu?", "mBot'ta az döndüyse süreyi artır, çok döndüyse azalt. 20'şer 20'şer değiştir."),
       ("Kenarı ekle", "İleri git ve dön bloklarını yan yana koy, bir kez çalıştır.", "Aradaki kısa bekleme robotun savrulmasını önler."),
       ("Dört kez tekrarla", "İki bloğu tekrar bloğunun içine al.", "Dönüş bloğu da tekrarın içinde olmalı."),
       ("Başladığın yere dön", "Robot bitince başladığı köşeye ne kadar yakın? Ölç ve yaz.", "Küçük dönüş hataları dört köşede birikir.")],
 kod=[("Kare çizen robot", "04.ino", "04.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k (4) defa tekrarla
  h ileri git, güç %(50), süre (1.5) saniye
  k (0.3) saniye bekle
  h sağa dön, güç %(50), süre (0.48) saniye
  k (0.3) saniye bekle
""", """
o (A) düğmesine basılınca
k (4) defa tekrarla
  h (ileri) (30) cm git, bitene kadar bekle
  k (0.3) saniye bekle
  h (sağa) (90)° dön, bitene kadar bekle
  k (0.3) saniye bekle
""")],
 anlat=dict(ort=[("4 defa tekrarla", "İçindeki adımları dört kez yapar.")],
            mbot=[("for (int i = 0; i < 4; i++)", "i sayacı 0'dan başlar, 4 olunca döngü biter: dört tur."), ("sur(HIZ, -HIZ)", "Sol teker ileri, sağ teker geri: yerinde sağa dönüş."), ("DONUS = 480", "90 derecenin süresi. Her robotta biraz farklıdır.")],
            mbot2=[("for i in range(4):", "İçerideki satırları dört kez çalıştırır."), ("turn(90, HIZ)", "Artı 90 sağa, eksi 90 sola döndürür.")]),
 dene=["Robot dört köşeyi de döndü mü?", "Bitiş noktası başlangıca kaç santimetre uzak?", "Kenarı iki katına çıkarınca hata da büyüdü mü?"],
 takil=[("Kare kapanmıyor, açık kalıyor", "Dönüş az. mBot'ta DONUS değerini büyüt."), ("Kareden çok yıldız gibi", "Dönüş fazla. mBot'ta DONUS değerini küçült."), ("Her seferinde başka şekil", "Pil azalmış ya da zemin kaygan. mBot2'de hızı düşür.")],
 ayar=dict(mbot=[("DONUS = 480", "90 derece dönüş süresi (ms)", "kendi robotunda 350-700 arası"), ("KENAR = 1500", "Kenarı gitme süresi (ms)", "kare büyüklüğüne göre")], mbot2=[("KENAR = 30", "Kenar uzunluğu (cm)", "alana göre"), ("HIZ = 50", "Dönüş hızı (rpm)", "yavaşlık doğruluğu artırır")]),
 gorev="Aynı programı bir sayı değiştirerek dikdörtgen çizecek hâle getir. İpucu: iki uzun, iki kısa kenar.",
 yildiz="Üçgen ve altıgen çizdir. Kuralı bul: köşedeki dönüş = 360 ÷ kenar sayısı.",
 gunluk="Döngü kullanmasaydın kaç blok yazman gerekirdi?", not_=dict(mbot=GUC_NOT),
 defter=("Yerinde dönüşü ayarlar, tekrar yapısını kullanarak robota kare çizdirir.", "90 derece dönüş ölçülerek ayarlandı, tekrar bloğuyla kare çizen robot programı yapıldı."))

# ================================================================ MODÜL 2
oturum(5, baslik="Trafik Işığına Uyan Robot",
 amac="Işık renklerini ve bekleme sürelerini kullanarak trafik ışığı kuralına göre duran ve giden robotu programlar.",
 soru="Sürücü olmasa araba kırmızıda durması gerektiğini nereden bilir?",
 hikaye="Robot şehirde geziyor. Kendi üstünde küçük bir trafik ışığı var: kırmızıda durur, sarıda hazırlanır, yeşilde gider.",
 kavram=[("Renk üç sayıdır", "Işık; kırmızı, yeşil ve mavinin karışımıdır. Her birinin miktarını sayıyla veririz.", ["(255, 0, 0) kırmızı, (0, 255, 0) yeşil.", "Kırmızı ile biraz yeşil karışınca sarı olur."], "Üçü de aynı miktarda olursa hangi renk çıkar?", Z("Renk karışımı", "damla:kırmızı", "damla:yeşil", "ampul:sarı")),
         ("Hareket sürerken beklemek", "'İleri git' deyip beklersek robot bekleme boyunca gider. 'Dur' demezsek durmaz.", ["Yeşilde: git + 2 saniye bekle.", "Kırmızıda: dur + 3 saniye bekle."], "Kırmızı bölümündeki 'dur' bloğunu silsek ne olur?", Z("Sürekli döngü", "dur:kırmızı", "saat:sarı", "okyukari:yeşil"))],
 malzeme=["Robot", "Bantla çizilmiş düz yol (2-3 metre)", "Oyuncak ev, kutu gibi şehir parçaları"],
 parkur="Yolun iki yanına bant çek. Robot yolun başından başlar.",
 guvenlik="Yolun sonunda bir öğrenci robotu durdurmak için hazır beklesin.",
 adim=[("Kırmızıyı yaz", "Işığı kırmızı yap, robotu durdur, 3 saniye bekle.", "Dur bloğu ışıktan hemen sonra gelsin."),
       ("Sarı ve yeşili ekle", "Sarıda 1 saniye bekle. Yeşilde ileri git ve 2 saniye bekle.", "Yeşilde 'süre' istemeyen ileri git bloğunu kullan."),
       ("Sürekli tekrarla", "Üç bölümü de sürekli tekrarın içine koy.", "Tekrar bitince başa, yani kırmızıya döner."),
       ("Şehirde dene", "Yolu kur, birkaç robotu arka arkaya diz. Hepsi aynı anda başlarsa ne olur?", "Düğmelere aynı anda basın.")],
 kod=[("Trafik ışığı", "05.ino", "05.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k sürekli tekrarla
  g LED (hepsi) rengi [kırmızı] olsun
  h dur
  k (3) saniye bekle
  g LED (hepsi) rengi [sarı] olsun
  k (1) saniye bekle
  g LED (hepsi) rengi [yeşil] olsun
  h ileri git, güç %(45)
  k (2) saniye bekle
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  g LED (hepsi) rengi [kırmızı] olsun
  g ekranın ortasına (DUR) yaz
  h encoder motorları durdur (hepsi)
  k (3) saniye bekle
  g LED (hepsi) rengi [sarı] olsun
  g ekranın ortasına (HAZIR) yaz
  k (1) saniye bekle
  g LED (hepsi) rengi [yeşil] olsun
  g ekranın ortasına (GEC) yaz
  h (ileri) (40) rpm hızla git
  k (2) saniye bekle
""")],
 anlat=dict(ort=[("sürekli tekrarla", "Üç ışık bitince yeniden kırmızıya döner."), ("ileri git (süresiz)", "Robot yeni bir komut gelene kadar gider. Durduran, kırmızıdaki 'dur' komutudur.")],
            mbot=[("isik(80, 40, 0)", "Kırmızı 80, yeşil 40: sarıya yakın bir renk. 255 göze fazla parlaktır.")],
            mbot2=[("show_label(\"DUR\", 32, \"center\")", "Yazıyı büyük harflerle ekranın ortasına koyar. Ekranda Türkçe harf çıkmayabilir, o yüzden GEC yazdık.")]),
 dene=["Kırmızıda tam duruyor mu?", "Yeşil iki saniye mi sürüyor? Kronometreyle ölç.", "İki robot arka arkaya giderken çarpışıyor mu?"],
 takil=[("Robot hiç durmuyor", "Kırmızı bölümünde dur bloğu eksik."), ("Sarı, yeşile benziyor", "Yeşil miktarını azalt: 80, 40, 0 yerine 80, 25, 0 dene."), ("Işıklar göz alıyor", "Sayıları küçült, robotun içine doğrudan bakma.")],
 ayar=dict(mbot=[("3000 / 1000 / 2000", "Kırmızı, sarı, yeşil süreleri (ms)", "yolun uzunluğuna göre")], mbot2=[("3 / 1 / 2", "Kırmızı, sarı, yeşil süreleri (sn)", "yolun uzunluğuna göre")]),
 gorev="Yeşilden sonra kırmızıya geçmeden önce sarı yakıp söndür. Gerçek trafik ışıkları gibi olsun.",
 yildiz="Ambulans modu yap: kırmızı ve mavi hızlıca değişsin, robot hiç durmadan gitsin.",
 gunluk="Trafik ışığında renkler olmasaydı yerine ne koyardın?",
 defter=("Işık, bekleme ve hareket komutlarını sıraya koyarak tekrarlayan bir davranış programlar.", "Trafik ışığı kuralına göre duran ve giden robot yapıldı, sınıfta kurulan yolda denendi."))

oturum(6, baslik="Geri Sayım ve Robot Dansı",
 amac="Notaları sıraya koyarak kendi melodisini çalar; geri sayım ve hareketi melodiyle birleştirir.",
 soru="Robot müziği duymadan dans edebilir mi?",
 hikaye="Uzay aracı kalkışa hazır: 3, 2, 1... Kalkış müziğini sen besteliyorsun, dansı da robotun yapıyor.",
 kavram=[("Nota ve frekans", "Her notanın saniyedeki titreşim sayısı vardır. Sayı büyüdükçe ses incelir.", ["DO 523, MI 659, SOL 784 Hz.", "mBot2'de notalar sırayla numaralıdır: DO 72, RE 74, MI 76."], "880 mi ince, 440 mı?", Z("Kalından inceye", "nota:DO 523", "nota:MI 659", "nota:SOL 784")),
         ("Sayaçla geri sayım", "Bir değişken 3'ten başlar, her turda bir azalır.", ["3, 2, 1 olunca döngü biter.", "Ekranda ya da bip sesiyle gösterebiliriz."], "10'dan başlatmak için neyi değiştiririz?", Z("Geri sayım", "liste:3", "liste:2", "liste:1", "yildiz:kalkış"))],
 malzeme=["Robot", "Nota yazmak için kâğıt"],
 parkur="Robotun çevresinde yarım metre boş alan yeter.",
 guvenlik="Sesi kısık tut. Sese duyarlı arkadaşın varsa yalnız ışıkla çalış.",
 adim=[("Geri sayımı yap", "3 defa tekrarla: kırmızı ışık, kısa bip, bekle.", "Işığı söndürmeyi unutma, yoksa yanıp sönmez."),
       ("Melodini yaz", "Kâğıda DO, RE, MI, SOL ile 7 notalık bir sıra yaz.", "Aynı notayı yan yana kullanabilirsin. Kendi melodin olsun, bilinen bir şarkı değil."),
       ("Notaları diz", "Her nota için bir blok koy, süreleri ayarla.", "0.25 kısa, 0.5 uzun nota."),
       ("Dansı ekle", "Melodinin başına sağa dön, ortasına sola dön, sonuna dur koy.", "Nota çalarken teker dönmeye devam eder."),
       ("Sahneye çıkar", "Takımlar sırayla gösteri yapsın.", "Düğmeye aynı anda basarsanız koro olur.")],
 kod=[("Kalkış melodisi", "06.ino", "06.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k (3) defa tekrarla
  g LED (hepsi) rengi [kırmızı] olsun
  s (440) Hz sesi (0.2) saniye çal
  g LED (hepsi) rengi [siyah: kapalı] olsun
  k (0.8) saniye bekle
g LED (hepsi) rengi [yeşil] olsun
s (880) Hz sesi (0.6) saniye çal
h sağa dön, güç %(50)
s (C5) notasını (0.25) vuruş çal
s (E5) notasını (0.25) vuruş çal
s (G5) notasını (0.25) vuruş çal
s (E5) notasını (0.25) vuruş çal
h sola dön, güç %(50)
s (D5) notasını (0.25) vuruş çal
s (E5) notasını (0.25) vuruş çal
s (C5) notasını (0.5) vuruş çal
h dur
""", """
o (A) düğmesine basılınca
v sayac, (3) yap
k (3) defa tekrarla
  g ekranın ortasına (sayac) yaz
  g LED (hepsi) rengi [kırmızı] olsun
  s (440) Hz sesi (0.2) saniye çal
  g LED'leri söndür (hepsi)
  k (0.8) saniye bekle
  v sayac, (-1) değiştir
g ekranın ortasına (KALKIS) yaz
g LED (hepsi) rengi [yeşil] olsun
s (880) Hz sesi (0.6) saniye çal
h (sağa) (60) rpm hızla dön
s (72) notasını (0.25) vuruş çal
s (76) notasını (0.25) vuruş çal
s (79) notasını (0.25) vuruş çal
s (76) notasını (0.25) vuruş çal
h (sola) (60) rpm hızla dön
s (74) notasını (0.25) vuruş çal
s (76) notasını (0.25) vuruş çal
s (72) notasını (0.5) vuruş çal
h encoder motorları durdur (hepsi)
""")],
 anlat=dict(ort=[("dön, sonra nota çal", "Dönme komutu süresizdir. Notalar çalarken teker dönmeyi sürdürür, böylece robot dans eder.")],
            mbot=[("const int DO = 523", "Sayıya isim verdik. Artık 523 yerine DO yazarız, okuması kolay olur."), ("ses.tone(DO, 250)", "DO notasını 250 milisaniye çalar ve bitmesini bekler.")],
            mbot2=[("range(3, 0, -1)", "3, 2, 1 diye geri sayar."), ("for nota in [DO, MI, SOL, MI]", "Listedeki notaları sırayla çalar.")]),
 dene=["Geri sayım tam üç bip mi?", "Melodi ortasında robot yön değiştirdi mi?", "Arkadaşın gözü kapalıyken hangi notanın ince olduğunu bilebiliyor mu?"],
 takil=[("Robot son notadan sonra dönmeye devam ediyor", "En sona dur bloğu koy."), ("Notalar birbirine karışıyor", "Araya 0.05 saniye bekleme koy."), ("Ses cızırtılı", "Pil zayıfsa ses bozulur, şarj et.")],
 ayar=dict(mbot=[("250 / 500", "Nota süreleri (ms)", "melodine göre"), ("130", "Dans dönüş gücü", "100-180")], mbot2=[("0.25 / 0.5", "Nota süreleri (vuruş)", "melodine göre"), ("60", "Dans dönüş hızı (rpm)", "40-100")]),
 gorev="Melodine üç nota daha ekle ve her notada ışığın rengi değişsin.",
 yildiz="Aynı melodiyi iki kez çaldır: ilki yavaş, ikincisi iki kat hızlı.",
 gunluk="Melodin hangi duyguyu anlatıyor? Neden o notaları seçtin?",
 defter=("Nota ve süreleri sıralayarak melodi oluşturur, ses ile hareketi eşzamanlı kullanır.", "Geri sayım yapıldı, öğrenciler kendi melodilerini yazıp robotla dans gösterisi hazırladı."))

oturum(7, baslik="Karanlıkta Yanan Far",
 amac="Işık sensörünü okur, odaya göre eşik değer belirler ve karanlıkta farı kendiliğinden yakar.",
 soru="Sokak lambası akşam olduğunu nereden anlar?",
 hikaye="Robot tünele giriyor. Kimse düğmeye basmıyor ama farları yanıyor. Bunu nasıl yaptı?",
 kavram=[("Sensör sayı söyler", "Işık sensörü 'karanlık' demez, bir sayı verir. Aydınlıkta sayı büyür.", ["mBot 0 ile 1023 arası sayı verir.", "mBot2 0 ile 100 arası sayı verir."], "Elinle sensörü kapatınca sayı büyür mü, küçülür mü?", K("Işık değeri", "ampul:aydınlık: büyük sayı", "uyku:karanlık: küçük sayı")),
         ("Eşik değer", "Karar verdiğimiz sınır sayısıdır. Altındaysa karanlık, üstündeyse aydınlık deriz.", ["Oda 60 ise eşik 36 olabilir.", "Eşiği kafadan yazma, ölç."], "Perdeyi kapatınca eşik değişmeli mi?", Z("Karar", "buyutec:ölç", "terazi:eşikle karşılaştır", "ampul:yak ya da söndür"))],
 malzeme=["Robot", "Karton kutudan tünel ya da el feneri"],
 parkur="Robotu masada denemek yeter. Kutudan tünel yaparsan içinden elinle geçir.",
 guvenlik="Fenerin ve robotun ışığını kimsenin gözüne tutma.",
 adim=[("Sayıyı gör", "Sensörün değerini oku: mBot2'de ekranda yazar, mBot'ta canlı kipte değişken olarak göster.", "mBot'ta ışık sensörü kartın üstündedir."),
       ("Üç ölçüm yap", "Oda, gölge, elinle kapalı. Üç sayıyı yaz.", "Sayılar oynuyorsa ortalamasını al."),
       ("Eşiği seç", "Oda ile karanlık arasında bir sayı seç. Program bunu kendisi de yapar: açılıştaki ışığın %60'ı.", "Robotu açarken sensörü kapatma, yoksa odayı karanlık sanır."),
       ("Farı bağla", "Değer eşikten küçükse farı yak, değilse söndür.", "Söndürme bölümünü unutursan far bir kez yanar, hiç sönmez.")],
 kod=[("Otomatik far", "07.ino", "07.py", """
o mBot (mCore) başlayınca
v toplam, (0) yap
k (10) defa tekrarla
  v toplam, (ışık sensörü) kadar değiştir
  k (0.05) saniye bekle
v esik, ((toplam) / (10) * (0.6)) yap
k sürekli tekrarla
  k eğer <(ışık sensörü) < (esik)> ise
    g LED (hepsi) rengi [beyaz] olsun
  k değilse
    g LED (hepsi) rengi [siyah: kapalı] olsun
""", """
o CyberPi başlayınca
v toplam, (0) yap
k (10) defa tekrarla
  v toplam, (ortam ışığı) kadar değiştir
  k (0.05) saniye bekle
v esik, ((toplam) / (10) * (0.6)) yap
k sürekli tekrarla
  g ekranın ortasına (ortam ışığı) yaz
  k eğer <(ortam ışığı) < (esik)> ise
    g LED (hepsi) rengi [beyaz] olsun
  k değilse
    g LED'leri söndür (hepsi)
""")],
 anlat=dict(ort=[("10 kez ölç", "Tek ölçüm yanıltabilir. On ölçümün ortalaması daha güvenilirdir."), ("%60", "Odanın ışığı bu orana düşünce karanlık sayarız."), ("eğer / değilse", "İki yoldan birini seçer. İkisi aynı anda çalışmaz.")],
            mbot=[("isikSensoru.read()", "0 ile 1023 arası sayı verir."), ("* 6 / 10", "Tam sayılarla %60 almanın yolu.")],
            mbot2=[("get_bri()", "Ortam ışığını 0 ile 100 arası verir."), ("str(deger)", "Sayıyı ekrana yazmak için metne çevirir.")]),
 dene=["Elinle sensörü kapat: far yandı mı?", "Elini çek: söndü mü?", "Robotu pencere kenarında yeniden aç. Eşik değişti mi?"],
 takil=[("Far hep yanık", "Robot karanlıkta açılmış ya da eşik büyük. Aydınlıkta kapatıp aç."), ("Far hiç yanmıyor", "Eşik küçük. 0.6 yerine 0.8 dene."), ("Far titriyor", "Değer eşiğin tam çevresinde geziyor. Yakma ve söndürme için iki ayrı eşik kullan.")],
 ayar=dict(mbot=[("6 / 10", "Karanlık oranı", "8 / 10 daha erken yakar")], mbot2=[("0.6", "Karanlık oranı", "0.8 daha erken yakar")]),
 gorev="Karanlık olunca far yansın ve bir kez bip sesi gelsin.",
 yildiz="Farın parlaklığı karanlıkla artsın: ne kadar karanlık, o kadar parlak.",
 gunluk="Evde kendiliğinden yanan ya da kapanan ne var? Hangi sensörü kullanıyor olabilir?",
 defter=("Işık sensörü değerini okur, ölçerek eşik belirler ve eğer/değilse yapısıyla karar verdirir.", "Farklı ortamlarda ışık ölçüldü, eşik belirlendi ve karanlıkta yanan far yapıldı."))

oturum(8, baslik="Proje: Duygu Robotu",
 amac="Değişkenle robotun hâlini tutar; düğmeye her basışta başka bir duyguya geçen robot yapar.",
 soru="Yüzü olmayan bir robot mutlu olduğunu nasıl anlatır?",
 hikaye="Robotun üç hâli var: uykulu, neşeli, kızgın. Düğmeye bastıkça huyu değişiyor. Her hâlin ışığı ve hareketi başka.",
 kavram=[("Değişken: robotun hafızası", "Değişken, içinde bir değer duran etiketli kutudur. Robot hangi hâlde olduğunu orada saklar.", ["mod = 0 uykulu, 1 neşeli, 2 kızgın.", "Basınca mod bir artar."], "mod 2 iken bir kez daha basarsak ne olmalı?", Z("mod değişkeni", "kutu:0", "kutu:1", "kutu:2", "kutu:0")),
         ("Bir basış bir kez sayılsın", "Bilgisayar çok hızlıdır: parmağın düğmedeyken yüz kez bakabilir. Parmak kalkana kadar beklersek bir kez sayar.", ["Basıldı, say, bırakılmasını bekle.", "Beklemezsek mod rastgele değişir gibi görünür."], "Asansör düğmesi uzun basınca neden kat atlamaz?", Z("Basış", "parmak:bas", "liste:bir say", "saat:bırakılsın"))],
 malzeme=["Robot", "Renkli karton, bant: robotuna yüz yap"],
 parkur="Boş zemin.",
 guvenlik="Karton parçaları tekere ve sensörlere değmesin.",
 adim=[("Modu say", "mod değişkenini oluştur, düğmeye basınca bir artır.", "mBot2'de A düğmesini kullan."),
       ("Başa döndür", "mod 2'yi geçince 0 yap.", "'mod > 2 ise 0 yap' artırmadan hemen sonra gelsin."),
       ("Üç hâli yaz", "Her mod için ışık ve hareket seç.", "Önce yalnız ışıkla dene, sonra hareketi ekle."),
       ("Yüzünü yap", "Kartondan yüz ya da kostüm ekle.", "Uzaklık sensörünün önünü kapatma."),
       ("Tahmin oyunu", "Başka takım robotuna baksın, hangi duygu olduğunu söylesin.", "Bilemezlerse ışığı ya da hareketi değiştir.")],
 kod=[("Duygu robotu", "08.ino", "08.py", """
o mBot (mCore) başlayınca
v mod, (0) yap
k sürekli tekrarla
  k eğer <kart düğmesine basıldı mı?> ise
    v mod, (1) değiştir
    k eğer <(mod) > (2)> ise
      v mod, (0) yap
    s (600) Hz sesi (0.1) saniye çal
    k <kart düğmesine basıldı mı? değil> olana kadar bekle
  k eğer <(mod) = (0)> ise
    g LED (hepsi) rengi [koyu mavi] olsun
    h dur
  k eğer <(mod) = (1)> ise
    g LED (hepsi) rengi [yeşil] olsun
    h sağa dön, güç %(45), süre (0.15) saniye
    h sola dön, güç %(45), süre (0.15) saniye
  k eğer <(mod) = (2)> ise
    g LED (hepsi) rengi [kırmızı] olsun
    h ileri git, güç %(50), süre (0.1) saniye
    h geri git, güç %(50), süre (0.1) saniye
""", """
o CyberPi başlayınca
v mod, (0) yap
k sürekli tekrarla
  k eğer <(A) düğmesi basılı mı?> ise
    v mod, (1) değiştir
    k eğer <(mod) > (2)> ise
      v mod, (0) yap
    s (600) Hz sesi (0.1) saniye çal
    k <(A) düğmesi basılı mı? değil> olana kadar bekle
  k eğer <(mod) = (0)> ise
    g ekranın ortasına (uykulu) yaz
    g LED (hepsi) rengi [koyu mavi] olsun
    h encoder motorları durdur (hepsi)
  k eğer <(mod) = (1)> ise
    g ekranın ortasına (neseli) yaz
    g LED (hepsi) rengi [yeşil] olsun
    h (sağa) (50) rpm hızla (0.15) saniye dön
    h (sola) (50) rpm hızla (0.15) saniye dön
  k eğer <(mod) = (2)> ise
    g ekranın ortasına (kizgin) yaz
    g LED (hepsi) rengi [kırmızı] olsun
    h (ileri) (60) rpm hızla (0.1) saniye git
    h (geri) (60) rpm hızla (0.1) saniye git
""")],
 anlat=dict(ort=[("mod", "Robotun hangi hâlde olduğunu tutar. Yalnız düğmeye basınca değişir."), ("parmak kalkana kadar bekle", "Bir basış bir kez sayılır."), ("eğer mod = 1", "Her hâlin kendi davranışı var, yalnız biri çalışır.")],
            mbot=[("mod = mod + 1", "Kutudaki sayıyı bir artırır."), ("else if", "İlk koşul tutmadıysa ikinciye bakar.")],
            mbot2=[("ADLAR[mod]", "Listeden modun adını seçer: ADLAR[0] uykulu."), ("elif", "İlk koşul tutmadıysa ikinciye bakar.")]),
 dene=["Üç basışta üç ayrı duygu geldi mi, dördüncüde başa döndü mü?", "Düğmeye uzun basınca ne oluyor?", "Başka takım duyguları bilebildi mi?"],
 takil=[("Basınca mod bazen iki atlıyor", "Parmak kalkana kadar bekleme bölümü eksik ya da çok kısa."), ("Kızgınken düğme geç algılanıyor", "Robot hareketi bitirmeden düğmeye bakamaz. Düğmeyi biraz uzun bas."), ("Hiç kıpırdamıyor", "Titreme süresi çok kısa olabilir, 0.1 yerine 0.2 dene.")],
 ayar=dict(mbot=[("110 / 130", "Sallanma ve titreme gücü", "90-160"), ("150 / 100", "Hareket süreleri (ms)", "80-300")], mbot2=[("50 / 60", "Sallanma ve titreme hızı (rpm)", "30-100"), ("0.15 / 0.1", "Hareket süreleri (sn)", "0.08-0.3")]),
 gorev="Dördüncü bir duygu ekle: şaşkın. Işığını ve hareketini sen seç.",
 yildiz="Neşeli hâldeyken kendi melodini de çalsın (6. oturum).",
 gunluk="İnsanlar robotunun duygusunu en çok neyden anladı: ışık mı, hareket mi?",
 defter=("Değişken kullanarak robotun durumunu saklar, düğmeyle durumlar arasında geçiş yapar.", "Düğmeyle değişen üç duygulu robot projesi yapıldı ve akran denemesiyle geliştirildi."))

# ================================================================ MODÜL 3
oturum(9, baslik="Park Sensörü: Yaklaştıkça Hızlanan Bip",
 amac="Uzaklık sensörünün nasıl ölçtüğünü açıklar; uzaklığa göre sıklaşan sesli uyarı yapar.",
 soru="Arabanın arkasında göz yok, duvarı nasıl anlıyor?",
 hikaye="Baban arabayı park ederken bip sesi sıklaşıyor. Bugün aynı aleti robotunla yapacaksın.",
 kavram=[("Ses gider, yankı döner", "Sensör duyamadığımız ince bir ses gönderir. Ses cisme çarpıp dönünce geçen süreden uzaklığı bulur.", ["Yarasa da yolunu böyle bulur.", "Süre uzunsa cisim uzaktadır."], "Yumuşak bir battaniye sesi geri yollar mı?", Z("Yankı", "megafon:ses gider", "kutu:çarpar", "saat:süreyi ölç", "hedef:uzaklık")),
         ("Üç bölge", "Tek eşik yerine iki eşik kullanırsak üç ayrı davranış yazabiliriz.", ["10'dan az: kesintisiz ses.", "10-40 arası: sıklaşan bip. 40'tan çok: sessiz."], "Araba için 10 santimetre yeterli mi?", K("Üç bölge", "yildiz:uzak: sessiz", "zil:orta: bip bip", "dur:yakın: biiip"))],
 malzeme=["Robot", "Cetvel", "Karton duvar, kitap, sünger, bardak"],
 parkur="Robotu sabit tut, önünde kartonu hareket ettir.",
 guvenlik="Sesi kısık tut. Sensörü kulağına yaklaştırma.",
 adim=[("Doğru mu ölçüyor?", "Kartonu 10, 20 ve 30 santimetreye koy. Sensörün yazdığıyla cetveli karşılaştır.", "mBot2'de sayı ekranda yazar. mBot'ta canlı kipte değişken olarak göster."),
       ("Yakın bölgeyi yaz", "10'dan küçükse kırmızı ışık ve kesintisiz ses.", "Önce en yakın durumu sor, sonra uzaktakini."),
       ("Orta bölgeyi yaz", "40'tan küçükse kısa bip ve uzaklıkla artan bir bekleme.", "Bekleme = uzaklık × 0,012 saniye. 30 cm'de yaklaşık 0,4 saniye eder."),
       ("Uzak bölgeyi yaz", "Hiçbiri değilse yeşil ışık ve sessizlik.", "Bu bölüm 'değilse' içinde durur."),
       ("Göremediklerini bul", "Sünger, bardak, eğik kitap dene. Tabloya yaz.", "Eğik yüzey sesi başka yöne yollar.")],
 kod=[("Park sensörü", "09.ino", "09.py", """
o mBot (mCore) başlayınca
k sürekli tekrarla
  v d, (uzaklık sensörü port 3, cm) yap
  k eğer <(d) < (10)> ise
    g LED (hepsi) rengi [kırmızı] olsun
    s (1000) Hz sesi (0.2) saniye çal
  k değilse
    k eğer <(d) < (40)> ise
      g LED (hepsi) rengi [turuncu] olsun
      s (1000) Hz sesi (0.06) saniye çal
      k ((d) * (0.012)) saniye bekle
    k değilse
      g LED (hepsi) rengi [yeşil] olsun
      k (0.1) saniye bekle
""", """
o CyberPi başlayınca
k sürekli tekrarla
  v d, (uzaklık sensörü 2, cm) yap
  g ekranın ortasına (d) yaz
  k eğer <(d) < (10)> ise
    g LED (hepsi) rengi [kırmızı] olsun
    s (1000) Hz sesi (0.2) saniye çal
  k değilse
    k eğer <(d) < (40)> ise
      g LED (hepsi) rengi [turuncu] olsun
      s (1000) Hz sesi (0.06) saniye çal
      k ((d) * (0.012)) saniye bekle
    k değilse
      g LED (hepsi) rengi [yeşil] olsun
      k (0.1) saniye bekle
""")],
 anlat=dict(ort=[("d değişkeni", "Uzaklığı bir kez okuyup saklarız. Böylece bütün sorular aynı sayıya bakar."), ("bekleme uzaklıkla artar", "Uzakken uzun, yakınken kısa bekler: bip sıklaşır.")],
            mbot=[("float d", "Virgüllü sayı tutan değişken: 12.4 gibi."), ("400", "Yankı dönmezse sensör 400 yazar, yani önü boş.")],
            mbot2=[("ultrasonic2.get(1)", "3 ile 300 santimetre arasını ölçer."), ("d * 0.012", "30 santimetrede 0,36 saniye bekler.")]),
 dene=["Cetvelle sensör arasında en çok kaç santimetre fark var?", "Kartonu yavaşça yaklaştır: bip gerçekten sıklaşıyor mu?", "Hangi cismi göremedi?"],
 takil=[("Sayı hep 400 ya da 300", "Önünde ölçülecek cisim yok ya da kablo çıkık. mBot'ta port 3'e bak."), ("Sayı çok oynuyor", "Cisim eğik ya da yumuşak. Düz kartonla dene."), ("Bip gecikiyor", "Bekleme uzun, 0.012 yerine 0.008 dene.")],
 ayar=dict(mbot=[("10 ve 40", "Bölge sınırları (cm)", "oyuna göre"), ("12", "Bekleme çarpanı (ms)", "6-20")], mbot2=[("10 ve 40", "Bölge sınırları (cm)", "oyuna göre"), ("0.012", "Bekleme çarpanı (sn)", "0.006-0.02")]),
 gorev="Dördüncü bölge ekle: 60 santimetreden yakınsa mavi ışık yansın, ses olmasın.",
 yildiz="Gözü kapalı park yarışı: robotu elinle duvara yaklaştır, yalnız sesi dinleyerek 10 santimetrede dur.",
 gunluk="Görme engelli biri bu aleti nerede kullanabilir?",
 defter=("Uzaklık sensörünün çalışma ilkesini açıklar, birden çok eşikle kademeli uyarı sistemi yapar.", "Sensör ölçümleri cetvelle karşılaştırıldı, yaklaştıkça sıklaşan bip veren park sensörü yapıldı."))

oturum(10, baslik="Engelden Kaçan Robot",
 amac="Sensör verisiyle hareketi birleştirir; engeli görünce durup yön değiştiren gezgin robot yapar.",
 soru="Gözlerin bağlı olsa odada nasıl dolaşırdın?",
 hikaye="Robot bilmediği bir odaya bırakıldı. Kimse yönetmiyor. Kutulara çarpmadan gezmesi gerekiyor.",
 kavram=[("Algıla, karar ver, yap", "Gezgin robot bu üç adımı saniyede onlarca kez tekrarlar.", ["Ölç: 18 cm. Karar: 20'den küçük, engel var.", "Yap: geri çekil ve dön."], "Saniyede bir kez baksaydı ne olurdu?", Z("Durmadan döner", "goz:ölç", "soru:engel mi?", "oksag:kaç", "okyukari:git")),
         ("Rastgelelik", "Robot hep aynı yöne dönerse köşede sıkışır. Yazı tura atarsa kurtulur.", ["Sağ mı sol mu: rastgele.", "Dönüş açısı da rastgele."], "Hangi oyunlarda zar atarız, neden?", K("Zar", "oksol:sola", "oksag:sağa"))],
 malzeme=["Robot", "Kutular, kitaplar", "Kronometre"],
 parkur="Yere 2 × 1,5 metre alan kur. Çevresini kutuyla kapat, içine 3 kutu koy. Kutular robottan yüksek olsun.",
 guvenlik="Alanın içinde ayakta durma. Merdivenden ve masadan uzak çalış.",
 adim=[("Yalnız dur", "Önce engeli görünce yalnız duran programı yap.", "20 santimetre kala durmalı."),
       ("Geri çekil", "Durunca biraz geri gitsin.", "Geri çekilmezse dönerken ön tarafı kutuya sürter."),
       ("Rastgele dön", "Yazı tura: sağa ya da sola, rastgele bir miktar.", "Rastgele bloğu işlemler bölümündedir."),
       ("Yoluna devam", "Engel yoksa ileri git.", "Süresiz ileri git bloğunu kullan."),
       ("İki dakika testi", "Alanda iki dakika bırak, çarpmaları say. Tek bir sayı değiştir, yeniden dene.", "Çarpma sebebini yaz: kör nokta mı, hız mı?")],
 kod=[("Gezgin robot", "10.ino", "10.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k sürekli tekrarla
  k eğer <(uzaklık sensörü port 3, cm) < (20)> ise
    h dur
    k (0.2) saniye bekle
    h geri git, güç %(50), süre (0.4) saniye
    k eğer <((0) ile (1) arasında rastgele sayı) = (0)> ise
      h sağa dön, güç %(50)
    k değilse
      h sola dön, güç %(50)
    k (((35) ile (65) arasında rastgele sayı) * (0.01)) saniye bekle
    h dur
  k değilse
    h ileri git, güç %(50)
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  k eğer <(uzaklık sensörü 2, cm) < (20)> ise
    h encoder motorları durdur (hepsi)
    k (0.2) saniye bekle
    h (geri) (8) cm git, bitene kadar bekle
    k eğer <((0) ile (1) arasında rastgele sayı) = (0)> ise
      h (sağa) ((60) ile (120) arasında rastgele sayı)° dön, bitene kadar bekle
    k değilse
      h (sola) ((60) ile (120) arasında rastgele sayı)° dön, bitene kadar bekle
  k değilse
    h (ileri) (50) rpm hızla git
""")],
 anlat=dict(ort=[("20 cm eşiği", "Robotun durması için gereken pay. Hızlı robotta daha büyük olmalı."), ("rastgele", "Aynı köşede sıkışıp kalmasını önler.")],
            mbot=[("random(2)", "0 ya da 1 verir: yazı tura."), ("random(350, 650)", "Bu iki sayı arasında rastgele süre seçer.")],
            mbot2=[("random.randint(60, 120)", "60 ile 120 derece arasında rastgele açı seçer."), ("aci = -aci", "Eksi açı sola dönüş demektir.")]),
 dene=["İki dakikada kaç kez çarptı?", "Hangi köşede zorlandı?", "Eşiği 30 yapınca çarpma azaldı mı, gezdiği alan küçüldü mü?"],
 takil=[("Kutunun köşesine yandan sürtüyor", "Sensör yalnız önünü görür, yanı kör noktadır. Bu programın hatası değil, sınırıdır. Eşiği büyüt ya da hızı düşür."), ("Çok geç duruyor", "Hız fazla ya da eşik küçük."), ("Boşlukta da kaçıyor", "Sensör zemini görüyor olabilir, sensörün yatık takılmadığına bak.")],
 ayar=dict(mbot=[("ESIK = 20", "Engel sayılan uzaklık (cm)", "15-35"), ("HIZ = 120", "Gezme gücü", "90-180"), ("350-650", "Dönüş süresi aralığı (ms)", "robotuna göre")], mbot2=[("ESIK = 20", "Engel sayılan uzaklık (cm)", "15-35"), ("HIZ = 50", "Gezme hızı (rpm)", "30-90"), ("60-120", "Dönüş açısı aralığı", "alana göre")]),
 gorev="Engeli görünce ışığı kırmızı, yol boşken yeşil olsun.",
 yildiz="Yazı tura yerine akıllı seçim: önce sağa bak ölç, sonra sola bak ölç, boş olana git.",
 gunluk="Robotun iki dakikada kaç kez çarptı? Bir dahaki sefere hangi sayıyı değiştirirsin?", not_=dict(mbot=GUC_NOT),
 defter=("Uzaklık verisine göre hareket kararı veren, engelden kaçan robotu programlar ve test eder.", "Engelden kaçan gezgin robot yapıldı, iki dakikalık testlerle çarpma sayısı kaydedilip iyileştirildi."))

oturum(11, baslik="Peşinden Gelen Evcil Robot",
 amac="Uzaklığı aralıklara bölerek önündeki eli izleyen, çok yaklaşınca geri çekilen robot yapar.",
 soru="Köpeğin seninle yürürken neden sana çarpmıyor?",
 hikaye="Robot artık evcil hayvanın. Elini uzaklaştır, peşinden gelsin. Üstüne yürü, geri çekilsin.",
 kavram=[("Aralıkla karar", "Tek sınır yerine dört bölge kullanırız: çok yakın, tam yerinde, uzak, kimse yok.", ["12'den az: geri. 12-20: dur.", "20-50: ileri. 50'den çok: bekle."], "'Tam yerinde' bölgesi hiç olmasa robot ne yapardı?", K("Bölgeler", "okasagi:yakın: geri", "tik:yerinde: dur", "okyukari:uzak: ileri")),
         ("Geri besleme", "Robot hareket eder, sonucu yine ölçer, ona göre düzeltir.", ["Elini oynattıkça robot yeni kararlar verir.", "Klima da sıcaklığı ölçüp açılıp kapanır."], "Bisiklet sürerken gözün hangi işi yapar?", Z("Geri besleme", "goz:ölç", "robot:hareket et", "goz:yeniden ölç"))],
 malzeme=["Robot", "Düz karton (eline alıp robotun önünde tut)"],
 parkur="Önü açık 2 metre alan.",
 guvenlik="Robotu merdivene doğru çekme.",
 adim=[("Dört bölgeyi çiz", "Kâğıda bir çizgi çek, 12, 20 ve 50'yi işaretle. Her aralığa ne yapacağını yaz.", "Aralık boş kalmasın, robot ne yapacağını bilemez."),
       ("En yakından başla", "Önce 'd < 12' sor, sonra 'd < 20', sonra 'd < 50'.", "Sıra karışırsa bazı bölgeler hiç çalışmaz."),
       ("Işıkları ekle", "Kırmızı geri, yeşil dur, mavi takip.", "Işık robotun ne düşündüğünü gösterir."),
       ("Yürüyüşe çık", "Kartonu robotun önünde tut, yavaşça çek.", "Hızlı çekersen 50 santimetreyi aşar ve robot seni kaybeder."),
       ("Adını koy", "Robotuna isim ver, hangi hareketi yaptığını sınıfa göster.", "Kartonu düz tut.")],
 kod=[("Takipçi robot", "11.ino", "11.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k sürekli tekrarla
  v d, (uzaklık sensörü port 3, cm) yap
  k eğer <(d) < (12)> ise
    g LED (hepsi) rengi [kırmızı] olsun
    h geri git, güç %(45)
  k değilse
    k eğer <(d) < (20)> ise
      g LED (hepsi) rengi [yeşil] olsun
      h dur
    k değilse
      k eğer <(d) < (50)> ise
        g LED (hepsi) rengi [mavi] olsun
        h ileri git, güç %(45)
      k değilse
        g LED (hepsi) rengi [siyah: kapalı] olsun
        h dur
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  v d, (uzaklık sensörü 2, cm) yap
  k eğer <(d) < (12)> ise
    g LED (hepsi) rengi [kırmızı] olsun
    h (geri) (45) rpm hızla git
  k değilse
    k eğer <(d) < (20)> ise
      g LED (hepsi) rengi [yeşil] olsun
      h encoder motorları durdur (hepsi)
    k değilse
      k eğer <(d) < (50)> ise
        g LED (hepsi) rengi [mavi] olsun
        h (ileri) (45) rpm hızla git
      k değilse
        g LED'leri söndür (hepsi)
        h encoder motorları durdur (hepsi)
""")],
 anlat=dict(ort=[("sıralı sorular", "'d < 20' sorusuna gelindiyse d zaten 12'den küçük değildir. Bu yüzden 12-20 arası demektir."), ("son değilse", "Yukarıdakilerin hiçbiri olmadıysa: kimse yok.")],
            mbot=[("else if (d < 20)", "Önceki koşul tutmadıysa buraya bakar.")],
            mbot2=[("elif d < 20:", "Önceki koşul tutmadıysa buraya bakar.")]),
 dene=["Durunca kartonla arasında kaç santimetre kalıyor?", "En hızlı ne kadar çekebiliyorsun?", "Yeşil ışıkta gerçekten duruyor mu, titriyor mu?"],
 takil=[("Robot ileri geri titriyor", "'Tam yerinde' aralığı dar. 12-20 yerine 12-24 yap."), ("Seni hemen kaybediyor", "50 yerine 70 yaz ya da daha yavaş yürü."), ("Kartonun kenarına kayıyor", "Robot yalnız ileri geri gider, dönmeyi bilmez. Kartonu tam önünde tut.")],
 ayar=dict(mbot=[("12, 20, 50", "Bölge sınırları (cm)", "istediğin mesafeye göre"), ("HIZ = 110", "Takip gücü", "90-160")], mbot2=[("12, 20, 50", "Bölge sınırları (cm)", "istediğin mesafeye göre"), ("HIZ = 45", "Takip hızı (rpm)", "30-90")]),
 gorev="Robot seni kaybedince 'neredesin' der gibi iki kez bip yapsın.",
 yildiz="Tren yap: iki robotu arka arkaya koy, arkadaki öndekini takip etsin.",
 gunluk="Robotun ne zaman gerçekten canlı gibi göründü?",
 defter=("Uzaklığı aralıklara ayırarak geri beslemeli takip davranışı programlar.", "Eli izleyen ve yaklaşınca geri çekilen evcil robot projesi yapıldı."))

# ================================================================ MODÜL 4
oturum(12, baslik="Çizgiyi Gör: Sınırdan Çıkmayan Robot",
 amac="Çizgi sensörünün siyah ve beyazı nasıl ayırdığını açıklar; siyah sınırın içinde kalan robot yapar.",
 soru="Robot masadan düşmemeyi nasıl öğrenir?",
 hikaye="Robot siyah bantla çevrili bir adada yaşıyor. Bandın dışı deniz. Sınırı görünce geri dönmeli.",
 kavram=[("Siyah ışığı yutar", "Sensör yere ışık gönderir ve geri dönen ışığa bakar. Beyaz geri yollar, siyah yutar.", ["Beyaz kâğıt: çok ışık döner.", "Siyah bant: az ışık döner."], "Yazın siyah tişört neden daha çok ısınır?", K("Yansıma", "kagit:beyaz: geri yollar", "kapat:siyah: yutar")),
         ("Kaç göz, kaç cevap", "mBot'un iki gözü vardır ve cevabı 0, 1, 2, 3'tür. mBot2'nin dört gözü vardır.", ["mBot: 0 iki göz siyahta, 3 iki göz beyazda.", "mBot: 1 yalnız sol siyahta, 2 yalnız sağ siyahta."], "mBot'ta 'en az biri siyah gördü' nasıl yazılır?", K("mBot'un cevapları", "kapat:0: ikisi siyah", "kagit:3: ikisi beyaz"))],
 malzeme=["Robot", "Mat siyah elektrik bandı (2 cm)", "Beyaz zemin: fon kartonu, masa örtüsü ya da açık renk yer"],
 parkur="Beyaz zemine bantla en az 120 × 90 santimetre kapalı bir alan çiz. Köşelerde boşluk kalmasın. Zemin beyaz değilse büyük kâğıt ser.",
 guvenlik="Bu programı masa kenarında deneme. Sensör boşluğu her zaman doğru görmez.",
 adim=[("Değerleri oku", "Robotu elinle beyaza, siyaha ve kenara koy. Sensörün üstündeki ışıklara bak.", "mBot'ta göz beyaz görünce küçük ışığı yanar, siyahta söner."),
       ("mBot2 ise öğret", "Sensörü zemine koy, arkasındaki düğmeye iki kez bas ve sensörü çizgi üstünde sağa sola oynat.", "Işıklar hızlı yanıp sönerken öğreniyordur, durunca biter. Yavaş yanıp sönerse baştan yap."),
       ("Sınırda dur", "Beyazdayken git, çizgi görünce dur.", "Hızlı giderse çizgiyi geçer. Yavaş başla."),
       ("Geri çekil ve dön", "Durduktan sonra geri git, içeriye dön.", "Geri çekilme çizgiyi bırakacak kadar uzun olsun."),
       ("Bir dakika testi", "Alana bırak. Bir dakikada dışarı çıktı mı?", "Köşelere özellikle bak.")],
 kod=[("Adada yaşayan robot", "12.ino", "12.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k sürekli tekrarla
  k eğer <(çizgi sensörü port 2 değeri) = (3)> ise
    h ileri git, güç %(40)
  k değilse
    h dur
    k (0.1) saniye bekle
    h geri git, güç %(40), süre (0.5) saniye
    h sağa dön, güç %(40)
    k (((50) ile (90) arasında rastgele sayı) * (0.01)) saniye bekle
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  k eğer <dört renkli sensör 1: (herhangi) göz (çizgi) gördü mü?> ise
    h encoder motorları durdur (hepsi)
    k (0.1) saniye bekle
    h (geri) (10) cm git, bitene kadar bekle
    h (sağa) ((110) ile (180) arasında rastgele sayı)° dön, bitene kadar bekle
  k değilse
    h (ileri) (40) rpm hızla git
""")],
 anlat=dict(ort=[("beyazsa git, değilse kaç", "Robot güvenli olanı sorar. Sensör ne derse desin, beyaz değilse durur.")],
            mbot=[("readSensors() == 3", "İki göz de beyaz görüyor demektir."), ("random(500, 900)", "Her seferinde başka yöne dönsün diye.")],
            mbot2=[("is_line(\"any\", 1)", "Dört gözden herhangi biri çizgi gördüyse doğru olur."), ("straight(-10, HIZ)", "Çizgiden 10 santimetre uzaklaşır.")]),
 dene=["Bir dakikada kaç kez sınıra geldi, kaç kez çıktı?", "Hızı artırınca hangi hızda ilk kez dışarı çıktı?", "Perdeyi açınca sonuç değişti mi?"],
 takil=[("Çizgiyi hiç görmüyor", "Bant parlak olabilir, mat bant kullan. mBot2'de öğretme adımını yeniden yap."), ("Her yerde duruyor", "Zemin koyu ya da desenli. Beyaz kâğıt ser."), ("Çizgiyi geçiyor", "Hızı azalt ya da bandı iki kat genişlet.")],
 ayar=dict(mbot=[("HIZ = 100", "Gezme gücü", "80-140"), ("500", "Geri çekilme süresi (ms)", "300-800")], mbot2=[("HIZ = 40", "Gezme hızı (rpm)", "25-70"), ("-10", "Geri çekilme (cm)", "5-15")]),
 gorev="Sınıra her gelişinde bip sesi çıkarsın ve ışık turuncu olsun.",
 yildiz="Alanın içine kutu koy, engelden kaçmayı da ekle (10. oturum). İki kural birlikte çalışsın.",
 gunluk="Robot süpürge merdivenden neden düşmüyor olabilir?",
 defter=("Yansıyan ışıkla siyah ve beyazı ayırt eden sensörü kullanarak sınır içinde kalan robot programlar.", "Çizgi sensörü değerleri okundu, siyah bantla çevrili alandan çıkmayan robot yapıldı."))

oturum(13, baslik="Çizgi İzleyen Robot",
 amac="İki gözün durumuna göre düz giden, sola ya da sağa düzelten çizgi izleme programını yazar.",
 soru="Karanlıkta duvara dokunarak nasıl yürürsün?",
 hikaye="Fabrikada robotlar yerdeki çizgiyi izleyerek malzeme taşır. Direksiyonda kimse yoktur.",
 kavram=[("Dört durum, dört karar", "İki göz siyahtaysa düz git. Yalnız sol göz siyahtaysa çizgi solda kalmış, sola dön. Sağ göz siyahtaysa sağa dön.", ["İkisi de beyazsa çizgi kayboldu.", "Kaybolunca son hareketi sürdürürse çoğu zaman bulur."], "Yalnız sağ göz siyah görüyorsa robot hangi yana kaymış?", K("Karar", "oksol:sol siyah", "okyukari:ikisi siyah", "oksag:sağ siyah")),
         ("Bir teker yavaş, öteki hızlı", "Yerinde dönmek yerine bir tekeri durdurursak robot giderken döner.", ["Sol teker durur, sağ gider: sola kıvrılır.", "Durmadan düzelttiği için zikzak yapar."], "Araba dönerken hangi tekeri daha çok yol gider?", Z("Zikzak", "oksol:düzelt", "okyukari:git", "oksag:düzelt"))],
 malzeme=["Robot", "Mat siyah bant (2 cm)", "Beyaz zemin", "Kronometre"],
 parkur="Bantla kapalı bir yol yap: düz kenarlar ve yumuşak dönüşler. Keskin köşe yapma, bandı küçük parçalarla kıvır. Yol kenardan 15 santimetre içeride olsun.",
 guvenlik="Yarışta robota yalnız bir kişi dokunur.",
 adim=[("Tabloyu doldur", "Dört durumu yaz: iki göz siyah, yalnız sol, yalnız sağ, ikisi beyaz. Yanına kararını yaz.", "Robotu elinle çizgi üstünde gezdirip ışıklarına bak."),
       ("Düz gidişi yaz", "İki göz siyahtaysa ileri.", "Bant dar gelirse iki göz birlikte siyah görmez, iki bandı yan yana yapıştır."),
       ("Düzeltmeleri ekle", "Sol siyahsa sola, sağ siyahsa sağa kıvrıl.", "Ters yöne gidiyorsa iki kararın yerini değiştir."),
       ("Kaybolunca bekleme", "İki göz beyazsa hiçbir şey yazma, son hareket sürer.", "Dur yazarsan robot ilk virajda kalır."),
       ("Tur süresi", "Üç tur ölç, en iyisini yaz.", "Hızlandırınca virajdan çıkıyorsa hızı biraz düşür.")],
 kod=[("Çizgi izleyen", "13.ino", "13.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k sürekli tekrarla
  v durum, (çizgi sensörü port 2 değeri) yap
  k eğer <(durum) = (0)> ise
    h sol teker %(35), sağ teker %(35) güçle dönsün
  k eğer <(durum) = (1)> ise
    h sol teker %(0), sağ teker %(35) güçle dönsün
  k eğer <(durum) = (2)> ise
    h sol teker %(35), sağ teker %(0) güçle dönsün
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  k eğer <L1 ve R1 (çizgi) durumu (11) mi?> ise
    h encoder motor EM1 %(30), EM2 %(-30) güçle dönsün
  k eğer <L1 ve R1 (çizgi) durumu (10) mı?> ise
    h encoder motor EM1 %(0), EM2 %(-30) güçle dönsün
  k eğer <L1 ve R1 (çizgi) durumu (01) mi?> ise
    h encoder motor EM1 %(30), EM2 %(0) güçle dönsün
""")],
 anlat=dict(ort=[("üç eğer, dört durum", "Dördüncü durumda (çizgi yok) yeni komut vermeyiz, robot son hareketini sürdürür.")],
            mbot=[("durum == 1", "Yalnız sol göz siyahta: sola kıvrıl."), ("sur(YAVAS, HIZ)", "Sol teker durur, sağ teker gider.")],
            mbot2=[("is_line(\"L1\", 1)", "Ortadaki iki gözden soldaki çizgiyi görüyor mu? R1 sağdakidir."), ("drive_power(sol, -sag)", "Sağ motor ters baktığı için eksi yazarız.")]),
 dene=["Üç tur üst üste çizgiden çıkmadan dönebildi mi?", "En hızlı tur kaç saniye?", "Robotu ters yönde koyunca da çalışıyor mu?"],
 takil=[("Çizgiden kaçıyor", "Sol ve sağ kararları ters. mBot'ta 1 ile 2'nin yerini, mBot2'de L1 ile R1'in yerini değiştir."), ("Virajda çıkıyor", "Hız fazla ya da viraj çok keskin."), ("Çok zikzak yapıyor", "Durdurduğun tekere sıfır yerine küçük bir güç ver.")],
 ayar=dict(mbot=[("HIZ = 90", "Sürüş gücü", "70-130"), ("YAVAS = 0", "İçteki teker", "0-50, büyüdükçe yumuşar")], mbot2=[("GUC = 30", "Sürüş gücü (%)", "20-50"), ("YAVAS = 0", "İçteki teker (%)", "0-15")]),
 gorev="Düz giderken yeşil, düzeltirken turuncu ışık yaksın.",
 yildiz="Yolun içine 5 santimetrelik kesik koy. Robot boşluğu geçip yola devam edebiliyor mu?",
 gunluk="Robotun en çok nerede zorlandı? Yolu mu, programı mı değiştirmeli?", not_=dict(mbot=GUC_NOT),
 defter=("Çizgi sensörünün durumlarına göre yön düzelten çizgi izleme algoritması geliştirir.", "Bantla yol yapıldı, çizgi izleyen robot programlandı ve tur süreleri ölçülerek iyileştirildi."))

oturum(14, baslik="Yerdeki Kodu Oku",
 amac="Yerdeki işaretleri komuta çevirir: mBot şerit sayar, mBot2 renkleri okur.",
 soru="Kasadaki bip sesi ürünün adını nereden biliyor?",
 hikaye="Robot kargo deposunda. Yerdeki işaret ona ne yapacağını söylüyor. İki robot aynı işi iki ayrı yolla yapıyor.",
 kavram=[("mBot: saymak", "Barkod, siyah ve beyaz çizgilerdir. mBot beyazdan siyaha her geçişi bir şerit sayar.", ["1 şerit: sağa dön, 2 şerit: sola dön.", "Siyahın üstünde dururken yeniden saymaz."], "Şerit üstünde kalırken sayaç neden artmamalı?", Z("Şerit say", "kagit:beyaz", "kapat:siyah: +1", "kagit:beyaz", "kapat:siyah: +1")),
         ("mBot2: renk görmek", "mBot2'nin sensörü renkleri ayırt eder. Her renge bir komut veririz.", ["Kırmızı: 2 saniye dur. Mavi: sağa dön.", "Yeşil: bitiş."], "mBot renkleri neden göremez?", K("Renk komutları", "dur:kırmızı", "oksag:mavi", "tik:yeşil"))],
 malzeme=["Robot", "mBot için siyah bant (2 cm)", "mBot2 için canlı kırmızı, mavi, yeşil fon kartonu (6 × 8 cm)", "Beyaz zemin"],
 parkur="mBot: beyaz zemine 2 santimetrelik siyah şeritleri 3 santimetre arayla yan yana yapıştır. mBot2: renkli kartları robotun yolu üzerine 25-30 santimetre arayla koy ve bantla.",
 guvenlik="Kartların kenarı kalkmasın, teker takılır.",
 adim=[("İşaretleri hazırla", "Kodunu yere kur: mBot için şeritler, mBot2 için renkli kartlar.", "Şeritler robotun iki gözünden de geniş olsun."),
       ("Tek işareti dene", "mBot tek şeritte bir bip yapmalı. mBot2 kırmızıda durmalı.", "Olmuyorsa robotu daha yavaş sür."),
       ("Çift saymayı önle", "mBot: yalnız beyazdan siyaha geçince say. mBot2: komuttan sonra kartın üstünden çık.", "Aksi hâlde aynı işareti iki kez okur."),
       ("Komutları bağla", "Her sayıya ya da renge bir iş ver.", "Önce ses ve ışıkla dene, sonra dönüş ekle."),
       ("Rota kur", "Arkadaşın için gizli bir rota hazırla. Robotu nereye gidecek, önceden tahmin etsin.", "mBot tek kod okur, sonra düğme bekler. mBot2 kartları sırayla okur.")],
 kod=[("Kod okuyucu", "14.ino", "14.py", """
o mBot (mCore) başlayınca
k sürekli tekrarla
  k <kart düğmesine basıldı mı?> olana kadar bekle
  v sayi, (0) yap
  v siyahta, (0) yap
  h ileri git, güç %(35)
  k <<(sayi) > (0)> ve <(zamanlayıcı) > (1.5)>> olana kadar tekrarla
    k eğer <(çizgi sensörü port 2 değeri) = (0)> ise
      k eğer <(siyahta) = (0)> ise
        v sayi, (1) değiştir
        a zamanlayıcıyı sıfırla
      v siyahta, (1) yap
    k değilse
      v siyahta, (0) yap
  h dur
  k (sayi) defa tekrarla
    s (700) Hz sesi (0.15) saniye çal
  k eğer <(sayi) = (1)> ise
    h sağa dön, güç %(35), süre (0.64) saniye
  k eğer <(sayi) = (2)> ise
    h sola dön, güç %(35), süre (0.64) saniye
""", """
o (A) düğmesine basılınca
h (ileri) (35) rpm hızla git
k sürekli tekrarla
  k eğer <dört renkli sensör 1: (herhangi) göz (kırmızı) gördü mü?> ise
    h encoder motorları durdur (hepsi)
    g ekranın ortasına (DUR) yaz
    k (2) saniye bekle
    h (ileri) (8) cm git, bitene kadar bekle
    h (ileri) (35) rpm hızla git
  k eğer <dört renkli sensör 1: (herhangi) göz (mavi) gördü mü?> ise
    h (ileri) (8) cm git, bitene kadar bekle
    h (sağa) (90)° dön, bitene kadar bekle
    h (ileri) (35) rpm hızla git
  k eğer <dört renkli sensör 1: (herhangi) göz (yeşil) gördü mü?> ise
    h encoder motorları durdur (hepsi)
    g ekranın ortasına (BITTI) yaz
    k durdur (bu betiği)
""")],
 anlat=dict(ort=[("komut + çık", "İşareti okuduktan sonra üstünden çıkmazsa aynı komutu yine okur.")],
            mbot=[("siyah && !siyahta", "Şimdi siyah ama az önce beyazdı: yeni şerit."), ("millis() - sonSerit", "Son şeritten bu yana geçen süre. 1,5 saniyeyi geçerse kod bitmiştir."), ("return sayi", "İşlev bittiğinde bulduğu sayıyı geri verir.")],
            mbot2=[("is_color(\"red\", \"any\", 1)", "Dört gözden biri kırmızı görüyorsa doğru."), ("break", "Döngüden çıkar, program biter.")]),
 dene=["On denemede kaç kez doğru okudu?", "Şerit aralığını 1 santimetreye indirince ne oldu?", "Arkadaşının gizli rotası tahminine uydu mu?"],
 takil=[("mBot fazla ya da eksik sayıyor", "Şeritlere dik gelmiyor olabilir. Robotu düz koy, aralığı aç."), ("mBot 1 şeridi sayıp hemen duruyor", "Ara uzunsa 1500 değerini büyüt."), ("mBot2 rengi karıştırıyor", "Soluk ya da parlak kâğıt kullanma. Işığı değiştirip yeniden dene."), ("mBot2 maviden sonra bir daha dönüyor", "Kart büyük. 8 santimetreden uzun kart kullanma ya da 8 yerine 12 santimetre ilerlet.")],
 ayar=dict(mbot=[("HIZ = 90", "Okuma gücü", "70-110"), ("DONUS = 640", "90 derece dönüş süresi (ms)", "4. oturumdaki gibi ölç"), ("BITTI = 1500", "Kod bitti sayılan süre (ms)", "800-2500")], mbot2=[("HIZ = 35", "Okuma hızı (rpm)", "20-50"), ("8", "Karttan çıkma yolu (cm)", "kart boyuna göre")]),
 gorev="Yeni bir komut ekle. mBot: 4 şerit geri dönsün. mBot2: sarı kart melodi çalsın.",
 yildiz="mBot ile mBot2'yi aynı masada yarıştır: hangisi aynı rotayı daha az hatayla bitiriyor? Nedenini yaz.",
 gunluk="Aynı işi iki ayrı sensörle yaptık. Hangisi hangi durumda daha iyi?", not_=dict(mbot=GUC_NOT),
 defter=("Sensör geçişlerini sayarak ya da renkleri ayırt ederek işaretleri komuta dönüştürür.", "Yerdeki şerit ve renk kodlarını okuyup komut uygulayan robot yapıldı, okuma doğruluğu denendi."))

oturum(15, baslik="Proje: Kurye Robot",
 amac="Çizgi izleme, engelde bekleme ve teslim etmeyi tek programda birleştirir; programı işlevlere böler.",
 soru="Büyük bir işi yarım saatte bitirmek için nasıl bölüşürsünüz?",
 hikaye="Restoranda tepsiyi robot taşıyor. Çizgiyi izliyor, önüne biri çıkınca bekliyor, masaya varınca haber veriyor.",
 kavram=[("İşi parçalara böl", "Her küçük işe bir ad veririz: çizgi izle, paketi bekle, teslim et. Buna işlev ya da kendi bloğum denir.", ["Ana program kısa kalır, okuması kolay olur.", "Hata çıkınca hangi parçaya bakacağını bilirsin."], "Sandviç yapmayı hangi üç işe bölersin?", Z("Kurye", "cizgi:çizgi izle", "kutu:yolu bekle", "zil:teslim et")),
         ("Önce hangisi?", "Kurallar çakışınca sırası önemlidir. Güvenlik her zaman önce sorulur.", ["1. Önünde biri var mı? 2. Yol bitti mi? 3. Çizgiyi izle.", "Sıra ters olursa robot insana çarpar."], "Ambulansta hangi kural en önde gelir?", Z("Öncelik", "dur:1. güvenlik", "hedef:2. varış", "cizgi:3. çizgi"))],
 malzeme=["Robot", "Siyah bant, beyaz zemin", "Küçük kutu (robottan yüksek)", "Kâğıttan küçük tepsi"],
 parkur="mBot: bir ucu açık çizgi yolu yap, yolun bittiği yer teslim noktası. mBot2: yolun düz yerlerine yolu dik kesen 10 santimetrelik üç şerit yapıştır, bunlar durak. İkisinde de yolun üstüne bir kutu koy.",
 guvenlik="Tepsiye sıvı koyma. Kutuyu robot durduktan sonra kaldır.",
 adim=[("Eski parçayı getir", "13. oturumdaki çizgi izleme programını 'çizgi izle' adında bir bloğa koy.", "Çalıştığını tek başına dene."),
       ("Engelde bekle", "10 santimetreden yakın bir şey varsa dur, kalkana kadar bekle.", "Kalkınca bir saniye daha beklesin, elin arada kalmasın."),
       ("Varışı anla", "mBot: çizgi 1,5 saniye görünmezse yol bitmiştir. mBot2: en dıştaki iki göz birlikte siyah görürse duraktır.", "mBot2'de şerit yola tam dik olsun."),
       ("Birleştir", "Ana programda önce engeli, sonra varışı, en son çizgiyi sor.", "Sırayı değiştirip ne olduğunu gör."),
       ("Prova ve gösteri", "Üç kez çalıştır. En az ikisinde görev tamamlansın.", "Olmadıysa yalnız bir şeyi değiştir.")],
 kod=[("Kurye", "15.ino", "15.py", """
t tanımla: çizgi izle
v durum, (çizgi sensörü port 2 değeri) yap
k eğer <(durum) < (3)> ise
  v yon, (durum) yap
  a zamanlayıcıyı sıfırla
k eğer <(yon) = (0)> ise
  h sol teker %(35), sağ teker %(35) güçle dönsün
k eğer <(yon) = (1)> ise
  h sol teker %(0), sağ teker %(35) güçle dönsün
k eğer <(yon) = (2)> ise
  h sol teker %(35), sağ teker %(0) güçle dönsün
t tanımla: paketi bekle
h dur
g LED (hepsi) rengi [turuncu] olsun
s (880) Hz sesi (0.15) saniye çal
k <(uzaklık sensörü port 3, cm) > (15)> olana kadar bekle
k (1) saniye bekle
g LED (hepsi) rengi [yeşil] olsun
a zamanlayıcıyı sıfırla
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
a zamanlayıcıyı sıfırla
k sürekli tekrarla
  k eğer <(uzaklık sensörü port 3, cm) < (10)> ise
    b paketi bekle
  k değilse
    k eğer <(zamanlayıcı) > (1.5)> ise
      h dur
      s (C5) notasını (0.25) vuruş çal
      s (G5) notasını (0.5) vuruş çal
      k <kart düğmesine basıldı mı?> olana kadar bekle
      a zamanlayıcıyı sıfırla
    k değilse
      b çizgi izle
""", """
t tanımla: çizgi izle
k eğer <L1 ve R1 (çizgi) durumu (11) mi?> ise
  v yon, (düz) yap
k eğer <L1 ve R1 (çizgi) durumu (10) mı?> ise
  v yon, (sol) yap
k eğer <L1 ve R1 (çizgi) durumu (01) mi?> ise
  v yon, (sağ) yap
b yöne göre sür
t tanımla: yöne göre sür
k eğer <(yon) = (düz)> ise
  h encoder motor EM1 %(30), EM2 %(-30) güçle dönsün
k eğer <(yon) = (sol)> ise
  h encoder motor EM1 %(0), EM2 %(-30) güçle dönsün
k eğer <(yon) = (sağ)> ise
  h encoder motor EM1 %(30), EM2 %(0) güçle dönsün
o (A) düğmesine basılınca
v durak, (0) yap
v yon, (düz) yap
k <(durak) = (3)> olana kadar tekrarla
  k eğer <(uzaklık sensörü 2, cm) < (10)> ise
    h encoder motorları durdur (hepsi)
    g ekranın ortasına (Yol kapali) yaz
    k <(uzaklık sensörü 2, cm) > (15)> olana kadar bekle
    k (1) saniye bekle
  k değilse
    k eğer <L2 ve R2 aynı anda (çizgi) gördü mü?> ise
      v durak, (1) değiştir
      h encoder motorları durdur (hepsi)
      g ekranın ortasına (durak) yaz
      k (2) saniye bekle
      h (ileri) (5) cm git, bitene kadar bekle
    k değilse
      b çizgi izle
g ekranın ortasına (Teslim edildi) yaz
""")],
 anlat=dict(ort=[("yon değişkeni", "Robot en son hangi yöne düzelttiğini hatırlar. Kutuda bekleyip yeniden yola çıkınca kaldığı gibi sürer."), ("engel < 10, bekle > 15", "İki ayrı sayı kullandık. Tek sayı olsaydı robot sınırda dur-kalk yapardı.")],
            mbot=[("sonGorme = millis()", "Çizgiyi gördüğü anı yazar."), ("millis() - sonGorme > KAYIP", "1,5 saniyedir çizgi yok: yol bitti.")],
            mbot2=[("durakta_mi()", "L2 ve R2 en dıştaki gözlerdir. İkisi birden çizgi görüyorsa yolu enine kesen şerittedir."), ("global yon", "İşlevin dışındaki değişkeni değiştirebilmek için yazılır.")]),
 dene=["Üç denemenin kaçında görev tamamlandı?", "Kutuyu kaldırınca yola devam etti mi?", "Tepsideki yük düştü mü? Neden?"],
 takil=[("mBot yolun ortasında 'bitti' diyor", "Çizgi uzun süre kayboluyor. Virajı yumuşat ya da 1500'ü 2500 yap."), ("mBot2 durağı kaçırıyor", "Şeridi genişlet (3 santimetre) ve yola dik yapıştır."), ("mBot2 virajda durak sanıyor", "Durakları viraja değil düz yere koy."), ("Kutuya çarpıyor", "Kutu alçak ya da eğik. Eşiği 10 yerine 14 yap.")],
 ayar=dict(mbot=[("ESIK = 10", "Kutuda durma uzaklığı (cm)", "8-18"), ("KAYIP = 1500", "Yol bitti süresi (ms)", "1000-3000")], mbot2=[("ESIK = 10", "Kutuda durma uzaklığı (cm)", "8-18"), ("SON_DURAK = 3", "Kaçıncı durakta bitsin", "durak sayısına göre")]),
 gorev="Teslim edince robot kendi çevresinde 180 derece dönsün.",
 yildiz="Dönüş yolunu da yap: teslimden sonra aynı çizgiden başa dönsün.",
 gunluk="Takımında kim hangi parçayı yaptı? Birleştirirken ne zor geldi?", not_=dict(mbot=GUC_NOT),
 defter=("Bir görevi alt işlere böler, kendi bloklarını tanımlar ve öncelik sırasına göre birleştirir.", "Çizgi izleyen, engelde bekleyen ve teslimat yapan kurye robot projesi takım çalışmasıyla yapıldı."))

# ================================================================ MODÜL 5
oturum(16, baslik="Robotu Uzaktan Yönet",
 amac="mBot'u kızılötesi kumandayla sürer; mBot2'ye kolla girilen rotayı liste olarak kaydedip çalıştırır.",
 soru="Televizyon kumandasının ışığını neden göremiyoruz?",
 hikaye="Kontrol bu kez sende. mBot kumandanın tuşuna anında uyar. mBot2 ise rotayı ezberler, sonra tek başına yapar.",
 kavram=[("mBot: kızılötesi", "Kumanda, gözümüzün görmediği bir ışıkla mesaj yollar. Her tuşun ayrı numarası vardır.", ["Tuş basılıyken git, bırakınca dur.", "Araya kitap girerse sinyal kesilir."], "Telefon kamerasıyla kumandanın ucuna bakınca ne görürsün?", Z("Kumanda", "parmak:tuş", "isik:kızılötesi", "robot:hareket")),
         ("mBot2: liste", "Liste, sıralı bir kutu dizisidir. Her kola basışta sona bir komut eklenir.", ["ileri, ileri, sağa, geri.", "A'ya basınca listeyi baştan sona yapar."], "Listenin sırası karışırsa robot aynı yere varır mı?", Z("Rota listesi", "okyukari:ileri", "okyukari:ileri", "oksag:sağa", "okasagi:geri"))],
 malzeme=["mBot ve kendi kumandası (CR2025 pil)", "mBot2 (ek parça gerekmez)", "Bantla çizilmiş labirent"],
 parkur="20 santimetrelik karelerden oluşan bir ızgara çiz. Başlangıç ve hazine karesini işaretle, araya engel koy.",
 guvenlik="Kumandanın pili küçüktür, ağza alınmaz. Pil kapağını yalnız öğretmen açar.",
 adim=[("Tuşları eşle", "mBot: ok tuşlarına yön ver. mBot2: kolun dört yönüne komut ekle.", "mBot2'de kolu bırakana kadar bekle, yoksa bir itiş on komut olur."),
       ("Durmayı unutma", "mBot: tuş bırakılınca dur. mBot2: komut bitince kendiliğinden durur.", "mBot'ta 'değilse dur' bölümü olmazsa robot durmaz."),
       ("Labirenti geç", "mBot'u kumandayla hazineye götür, süreyi ölç.", "Kumandayı robota doğru tut."),
       ("Rotayı planla", "mBot2 için rotayı önce kâğıda yaz, sonra kolla gir.", "Yanlış girersen B düğmesi listeyi siler."),
       ("Karşılaştır", "Hangisi daha hızlı bitirdi? Hangisi aynı yolu ikinci kez aynen yapabilir?", "Uzaktan sürüş ile özerk sürüşün farkı budur.")],
 kod=[("Kumanda / rota kaydı", "16.ino", "16.py", """
o mBot (mCore) başlayınca
k sürekli tekrarla
  k eğer <kumandada (↑) basılı mı?> ise
    h ileri git, güç %(55)
  k değilse
    k eğer <kumandada (↓) basılı mı?> ise
      h geri git, güç %(55)
    k değilse
      k eğer <kumandada (←) basılı mı?> ise
        h sola dön, güç %(55)
      k değilse
        k eğer <kumandada (→) basılı mı?> ise
          h sağa dön, güç %(55)
        k değilse
          h dur
""", """
o kol (yukarı) itilince
v (ileri) öğesini rota listesine ekle
g ekranın ortasına (rota uzunluğu) yaz
o kol (aşağı) itilince
v (geri) öğesini rota listesine ekle
g ekranın ortasına (rota uzunluğu) yaz
o kol (sağa) itilince
v (sag) öğesini rota listesine ekle
g ekranın ortasına (rota uzunluğu) yaz
o kol (sola) itilince
v (sol) öğesini rota listesine ekle
g ekranın ortasına (rota uzunluğu) yaz
o (B) düğmesine basılınca
v rota listesini boşalt
o (A) düğmesine basılınca
v sira, (1) yap
k (rota uzunluğu) defa tekrarla
  k eğer <(rotanın sira. öğesi) = (ileri)> ise
    h (ileri) (20) cm git, bitene kadar bekle
  k eğer <(rotanın sira. öğesi) = (geri)> ise
    h (geri) (20) cm git, bitene kadar bekle
  k eğer <(rotanın sira. öğesi) = (sag)> ise
    h (sağa) (90)° dön, bitene kadar bekle
  k eğer <(rotanın sira. öğesi) = (sol)> ise
    h (sola) (90)° dön, bitene kadar bekle
  v sira, (1) değiştir
""")],
 anlat=dict(ort=[("iki ayrı yol", "mBot2 kutusunda kızılötesi kumanda yoktur. Bu yüzden ona rota kaydeden program yazdık.")],
            mbot=[("kumanda.loop()", "Gelen sinyali okur. Döngüde her turda çalışmalıdır."), ("keyPressed(IR_BUTTON_UP)", "Yukarı tuşu basılı mı?"), ("sur(0, 0)", "Hiçbir tuş yoksa durur.")],
            mbot2=[("rota.append(komut)", "Listenin sonuna komut ekler."), ("for komut in rota", "Listedeki komutları sırayla alır."), ("birakilsin()", "Kol bırakılana kadar bekler.")]),
 dene=["mBot: tuşu bırakınca hemen duruyor mu?", "mBot2: girdiğin komut sayısı ekrandakiyle aynı mı?", "mBot2: aynı rotayı iki kez çalıştır. Aynı yere mi vardı?"],
 takil=[("mBot kumandaya uymuyor", "Pil bitmiş, önünde engel var ya da güneş ışığı güçlü. Yaklaşıp dene."), ("İki mBot aynı kumandaya uyuyor", "Bütün kumandalar aynı sinyali yollar. Robotları uzaklaştır, sırayla sür."), ("mBot2 komutu iki kez ekliyor", "Bırakılmasını bekleyen bölüm eksik.")],
 ayar=dict(mbot=[("HIZ = 140", "Sürüş gücü", "100-200")], mbot2=[("KARE = 20", "Bir ileri kaç santimetre", "ızgaranın kare boyu"), ("HIZ = 50", "Sürüş hızı (rpm)", "30-80")]),
 gorev="mBot: A tuşuna korna ver. mBot2: her komutta farklı renkte ışık yaksın.",
 yildiz="Hazine avı: engelli labirenti en az komutla geçen rotayı bul.",
 gunluk="Mars'taki robotu kumandayla mı, rota yükleyerek mi yönetmek daha mantıklı? Neden?", not_=dict(mbot=GUC_NOT),
 defter=("Uzaktan kontrol ile önceden kaydedilmiş rota arasındaki farkı açıklar, birini robotunda uygular.", "mBot kumandayla sürüldü, mBot2'de kolla girilen rota listeye kaydedilip çalıştırıldı; labirentte karşılaştırıldı."))

oturum(17, baslik="Konuşan Robotlar",
 amac="İki robot arasında mesaj gönderir ve alır; mesaja göre davranan robot yazar.",
 soru="İki robot aynı anda dansa başlamak için nasıl anlaşır?",
 hikaye="Bir robot şef, öteki dansçı. Şef işaret verince dansçı başlıyor. Aralarında kablo yok.",
 kavram=[("Gönderen ve alan", "Haberleşme için iki program gerekir: biri mesajı yollar, öteki bekler ve yapar.", ["Mesaj iki tarafta da harfi harfine aynı olmalı.", "'DANS' ile 'Dans' aynı mesaj değildir."], "Telefonda karşı taraf başka dil konuşsa ne olur?", Z("Mesaj", "robot:gönderen", "balon:DANS", "robot:alan")),
         ("İki farklı yol", "mBot kızılötesi ışıkla konuşur, birbirlerini görmeleri gerekir. mBot2 radyo dalgasıyla konuşur, arada duvar olabilir.", ["mBot: yüz yüze, 1 metre.", "mBot2: aynı odada, arkası dönük de olur."], "Hangisi kalabalık sınıfta karışır?", K("Yollar", "isik:mBot: ışık", "yonlendirici:mBot2: radyo"))],
 malzeme=["Aynı türden iki robot (mBot + mBot ya da mBot2 + mBot2)"],
 parkur="mBot'ları yüz yüze, yarım metre arayla koy. mBot2'lerden biri elde kumanda olur, öteki yerde gezer.",
 guvenlik="Yerdeki robotu sürerken önüne bak.",
 adim=[("Rolleri seç", "Takım ikiye bölünsün: gönderen ve alan.", "İki robota ayrı program yüklenecek, karıştırma."),
       ("Mesajı kararlaştırın", "Mesajı kâğıda büyük harfle yazın. İkiniz de aynısını yazın.", "Türkçe harf kullanmayın: DANS, DUR, GEL."),
       ("Göndereni yükle", "mBot: düğmeye basınca mesaj yollar. mBot2: kolun yönünü yollar.", "Işık yanınca gönderdiğini anlarsın."),
       ("Alanı yükle", "Mesaj gelince ne yapacağını yaz.", "Başka mesajda hiçbir şey yapmamalı."),
       ("Mesafe testi", "Robotları uzaklaştır, araya kitap koy. Nerede kesiliyor?", "Sonucu iki robot türü için karşılaştır.")],
 kod=[("Gönderen", "17a.ino", "17a.py", """
o mBot (mCore) başlayınca
k sürekli tekrarla
  k eğer <kart düğmesine basıldı mı?> ise
    g LED (hepsi) rengi [mavi] olsun
    a (DANS) mesajını kızılötesiyle gönder
    k (0.5) saniye bekle
    g LED (hepsi) rengi [siyah: kapalı] olsun
""", """
o CyberPi başlayınca
g ekranın ortasına (KUMANDA) yaz
v komut, (dur) yap
k sürekli tekrarla
  v yeni, (dur) yap
  k eğer <kol (yukarı) itili mi?> ise
    v yeni, (ileri) yap
  k eğer <kol (aşağı) itili mi?> ise
    v yeni, (geri) yap
  k eğer <kol (sola) itili mi?> ise
    v yeni, (sol) yap
  k eğer <kol (sağa) itili mi?> ise
    v yeni, (sag) yap
  k eğer <(yeni) = (komut) değil> ise
    v komut, (yeni) yap
    a (hareket) mesajını (komut) değeriyle yerel ağda yayınla
"""),
      ("Alan", "17b.ino", "17b.py", """
t tanımla: dans
g LED (hepsi) rengi [mor] olsun
k (3) defa tekrarla
  h sağa dön, güç %(50), süre (0.3) saniye
  h sola dön, güç %(50), süre (0.3) saniye
g LED (hepsi) rengi [siyah: kapalı] olsun
o mBot (mCore) başlayınca
k sürekli tekrarla
  k eğer <(gelen kızılötesi mesaj) = (DANS)> ise
    b dans
""", """
o yerel ağda (hareket) mesajı gelince
v komut, (hareket mesajının değeri) yap
g ekranın ortasına (komut) yaz
k eğer <(komut) = (ileri)> ise
  h (ileri) (50) rpm hızla git
k eğer <(komut) = (geri)> ise
  h (geri) (50) rpm hızla git
k eğer <(komut) = (sag)> ise
  h (sağa) (50) rpm hızla dön
k eğer <(komut) = (sol)> ise
  h (sola) (50) rpm hızla dön
k eğer <(komut) = (dur)> ise
  h encoder motorları durdur (hepsi)
""")],
 anlat=dict(ort=[("iki ayrı program", "Birini gönderen robota, ötekini alan robota yükle.")],
            mbot=[("sendString(\"DANS\")", "Mesajı harf harf kızılötesiyle yollar."), ("getString() == \"DANS\"", "Gelen mesaj tam bu mu?")],
            mbot2=[("wifi_broadcast.set(\"hareket\", komut)", "'hareket' adlı mesajla komutu yayınlar."), ("@cyberpi.event.wifi_broadcast", "Mesaj gelince altındaki bölümü kendiliğinden çalıştırır."), ("yeni != komut", "Yalnız değişince gönderir, ağı boş yere doldurmaz.")]),
 dene=["On mesajdan kaçı ulaştı?", "En uzak kaç metreden çalıştı?", "Yan takımın mesajı sizin robotu da çalıştırdı mı?"],
 takil=[("mBot mesajı almıyor", "Robotları yüz yüze çevir, yaklaştır. Yazının aynı olduğuna bak."), ("Başka takımın robotu da dans ediyor", "Mesaja takım adınızı ekleyin: DANS1 gibi."), ("mBot2 mesajı almıyor", "İki CyberPi de aynı kanalda olmalı. İkisini de aynı kablosuz ağa bağlamak bunu düzeltir.")],
 ayar=dict(mbot=[("\"DANS\"", "Mesaj metni", "takımınıza özel yapın")], mbot2=[("\"hareket\"", "Mesaj adı", "takımınıza özel yapın"), ("HIZ = 50", "Alan robotun hızı (rpm)", "30-80")]),
 gorev="İkinci bir mesaj ekleyin: alan robot bu mesajda ışığını değiştirsin.",
 yildiz="Alan robot işi bitirince 'BITTI' mesajı yollasın, gönderen robot melodi çalsın.",
 gunluk="Mesaj yolda kaybolursa robot ne yapmalı?", not_=dict(mbot=GUC_NOT),
 defter=("İki robot arasında kablosuz mesaj gönderip alır, mesaja göre davranış programlar.", "Gönderen ve alan robot programları yazıldı, mesafe ve engel denemeleri yapıldı."))

# ================================================================ MODÜL 6
oturum(18, baslik="Bloktan Metne: İlk Kendi Kodun",
 amac="Blok programın metin karşılığını okur; metin kodunda değişiklik yapar, bir hata mesajını bulup düzeltir.",
 soru="Blokların arkasında ne yazıyor?",
 hikaye="Bugüne kadar blok dizdin. Şimdi aynı işi yazarak yapacaksın. mBot'un dili Arduino (C++), mBot2'nin dili Python.",
 kavram=[("Aynı düşünce, başka yazı", "Döngü yine döngü, eğer yine eğerdir. Yalnız yazılışı değişir.", ["mBot: eğer → if ( ) { }", "mBot2: eğer → if ... : ve alt satır içeri kayar."], "'5 defa tekrarla' iki dilde nasıl yazılıyor? Kodda bul.", K("Yazılış", "robot:mBot: { } ve ;", "robot:mBot2: : ve girinti")),
         ("Listeyle dans", "Adımları listeye yazarsak program kısalır. Yeni adım eklemek için bir satır yazmak yeter.", ["Her satır: sol teker, sağ teker, süre.", "Döngü satırları sırayla çalıştırır."], "Listeye altıncı satırı eklersen döngüyü de değiştirmek gerekir mi?", Z("Liste", "kagit:satırı oku", "robot:yap", "kagit:sonraki satır"))],
 malzeme=["Robot", "Bilgisayar", "mBot: Arduino IDE ve Makeblock kütüphanesi ya da mBlock'un Arduino C görünümü", "mBot2: mBlock-Python Editor"],
 parkur="1 × 1 metre boş yer.",
 guvenlik="Yüklemeden önce robotu yere koy.",
 adim=[("Eşini bul", "Blok sekmesiyle metin sekmesini yan yana aç. Her bloğun karşılığını metinde bul.", "Önce 'bekle' bloğunu ara: mBot'ta delay, mBot2'de time.sleep."),
       ("Yükle ve izle", "Kodu olduğu gibi kopyala, yükle, dansı izle.", "Kopyalarken ilk ve son satırı kaçırma."),
       ("Bir sayıyı değiştir", "Dönüş süresini iki katına çıkar. Ne değiştiğini söyle.", "Aynı anda iki şeyi değiştirme."),
       ("Bir satır ekle", "Listeye kendi hareketini ekle.", "mBot'ta satır { } içinde ve virgülle biter. mBot2'de ( ) içindedir."),
       ("Bilerek boz", "Bir noktalı virgülü ya da iki noktayı sil. Hata mesajındaki satır numarasını oku, düzelt.", "Hata çoğu zaman yazan satırda ya da bir üstündedir.")],
 kod=[("Dans listesi", "18.ino", "18.py", """
o mBot (mCore) başlayınca
k sürekli tekrarla
  k <kart düğmesine basıldı mı?> olana kadar bekle
  h sol teker %(47), sağ teker %(47) güçle dönsün
  k (0.5) saniye bekle
  h sol teker %(55), sağ teker %(-55) güçle dönsün
  k (0.4) saniye bekle
  h sol teker %(-55), sağ teker %(55) güçle dönsün
  k (0.4) saniye bekle
  h sol teker %(-47), sağ teker %(-47) güçle dönsün
  k (0.5) saniye bekle
  h sol teker %(63), sağ teker %(-63) güçle dönsün
  k (0.9) saniye bekle
  h dur
""", """
o (A) düğmesine basılınca
h encoder motor EM1 %(40), EM2 %(-40) güçle dönsün
k (0.5) saniye bekle
h encoder motor EM1 %(50), EM2 %(50) güçle dönsün
k (0.4) saniye bekle
h encoder motor EM1 %(-50), EM2 %(-50) güçle dönsün
k (0.4) saniye bekle
h encoder motor EM1 %(-40), EM2 %(40) güçle dönsün
k (0.5) saniye bekle
h encoder motor EM1 %(60), EM2 %(60) güçle dönsün
k (0.9) saniye bekle
h encoder motorları durdur (hepsi)
""")],
 anlat=dict(ort=[("uzun blok, kısa metin", "Bloklarda her adım iki satır tutar. Metinde adımlar listede, işi yapan döngü tektir.")],
            mbot=[("const int DANS[][3]", "Her satırında üç sayı olan tablo."), ("DANS[i][0]", "i numaralı satırın ilk sayısı. Saymaya 0'dan başlanır."), ("setup() ve loop()", "setup bir kez, loop durmadan çalışır.")],
            mbot2=[("for sol, sag, sure in DANS", "Listeden bir satır alır, üç sayıyı üç ada dağıtır."), ("def sur(sol, sag)", "Kendi komutunu tanımlar. Sonra sur(40, 40) diye çağırırsın.")]),
 dene=["Eklediğin adım çalıştı mı?", "Hata mesajı hangi satırı gösterdi, hata gerçekten neredeydi?"],
 takil=[("mBot: 'MeMCore.h: No such file'", "Makeblock kütüphanesi kurulu değil. Arduino IDE'de kütüphaneyi ekle."), ("mBot: yükleme olmuyor", "Kart Arduino Uno seçili olmalı, doğru bağlantı noktası seçilmeli."), ("mBot2: IndentationError", "Satır başı boşlukları bozulmuş. Aynı bölümdeki satırlar aynı hizada olmalı."), ("Yalnız bir tur dans ediyor", "Doğrusu bu, her düğmede bir kez yapar.")],
 ayar=dict(mbot=[("sayılar", "Teker gücü -255 ile 255, süre ms", "dansına göre")], mbot2=[("sayılar", "Teker gücü -100 ile 100, süre saniye", "dansına göre")]),
 gorev="Listeyi değiştirip en az 8 adımlı kendi dansını yaz, müziğe uydur.",
 yildiz="Her satıra dördüncü sayı ekle: o adımda çalınacak ses.",
 gunluk="Blokla mı daha rahatsın, yazarak mı? Hangi işte hangisi?", not_=dict(mbot=GUC_NOT),
 defter=("Blok programın metin tabanlı karşılığını okur, düzenler ve basit yazım hatalarını giderir.", "Dans programı metin kodu olarak yazıldı, listeye yeni adımlar eklendi, hata mesajı okuma çalışıldı."))

oturum(19, baslik="Aynı Anda İki İş",
 amac="Bekleme komutunun programı durdurduğunu gösterir; saate bakarak iki işi birlikte yürütür.",
 soru="Yemek pişerken neden ocağın başında durmadan başka iş yapabilirsin?",
 hikaye="Polis arabası giderken ışığı da çakar. Işık için beklersek araba duvarı göremez. Bekleme yerine saate bakmayı öğreneceğiz.",
 kavram=[("Bekle, her şeyi durdurur", "Robot 'bekle' derken sensöre bakamaz, karar veremez.", ["1 saniye beklerken robot 20-30 santimetre gider.", "O sırada çıkan engeli görmez."], "Otobüs beklerken gözünü kapatsan ne olur?", K("Fark", "dur:bekle: kör kalır", "saat:saate bak: çalışır")),
         ("Zamanı geldi mi?", "Son yaptığımız anı yazarız. Her turda 'yeterince süre geçti mi?' diye sorarız.", ["Son çakma 1000'de, şimdi 1250: süre doldu, çak.", "Dolmadıysa bir şey yapma, öteki işe geç."], "Fırındaki keke nasıl bakarsın?", Z("Saate bak", "saat:süre doldu mu?", "ampul:doldu: çak", "robot:öteki iş"))],
 malzeme=["Robot", "Kutular"],
 parkur="10. oturumdaki kutulu alan.",
 guvenlik="Yanıp sönen ışığa uzun süre yakından bakma. Rahatsız olan varsa söylesin, ışığı yavaşlatırız.",
 adim=[("Kötü örneği dene", "10. oturumun programına 'ışığı yak, 1 saniye bekle, söndür, 1 saniye bekle' ekle. Çarpma sayısını gör.", "Bu programı saklama, yalnız farkı görmek için."),
       ("Işık işini yaz", "Süre dolduysa rengi değiştir, anı yaz. Bekleme kullanma.", "mBot'ta saat millis(), mBot2'de timer.get()."),
       ("Gezme işini yaz", "Dönmeye başlarken 'ne zamana kadar döneceğim' sayısını yaz.", "Süre dolana kadar dönmeyi sürdür."),
       ("İkisini döngüye koy", "Ana döngüde yalnız iki satır kalsın: çakar, devriye.", "Çok hızlı döndüğü için aynı anda gibi görünür."),
       ("Karşılaştır", "İki programın çarpma sayılarını yaz.", "Aynı alanda, aynı sürede dene.")],
 kod=[("Çakarlı devriye", "19.ino", "19.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
a zamanlayıcıyı sıfırla
v cakma, (0) yap
v kirmizi, (0) yap
v donus, (0) yap
k sürekli tekrarla
  k eğer <((zamanlayıcı) - (cakma)) > (0.25)> ise
    v cakma, (zamanlayıcı) yap
    k eğer <(kirmizi) = (0)> ise
      v kirmizi, (1) yap
      g LED (hepsi) rengi [kırmızı] olsun
    k değilse
      v kirmizi, (0) yap
      g LED (hepsi) rengi [mavi] olsun
  k eğer <(zamanlayıcı) < (donus)> ise
    h sağa dön, güç %(43)
  k değilse
    k eğer <(uzaklık sensörü port 3, cm) < (25)> ise
      v donus, ((zamanlayıcı) + (0.5)) yap
    k değilse
      h ileri git, güç %(43)
""", """
o (A) düğmesine basılınca
a zamanlayıcıyı sıfırla
v cakma, (0) yap
v kirmizi, (0) yap
v donus, (0) yap
k sürekli tekrarla
  k eğer <((zamanlayıcı) - (cakma)) > (0.25)> ise
    v cakma, (zamanlayıcı) yap
    k eğer <(kirmizi) = (0)> ise
      v kirmizi, (1) yap
      g LED (hepsi) rengi [kırmızı] olsun
    k değilse
      v kirmizi, (0) yap
      g LED (hepsi) rengi [mavi] olsun
  k eğer <(zamanlayıcı) < (donus)> ise
    h (sağa) (45) rpm hızla dön
  k değilse
    k eğer <(uzaklık sensörü 2, cm) < (25)> ise
      v donus, ((zamanlayıcı) + (0.5)) yap
    k değilse
      h (ileri) (45) rpm hızla git
""")],
 anlat=dict(ort=[("iki küçük iş", "Her işlev bakar, gerekiyorsa yapar, hemen çıkar. Hiçbiri beklemez.")],
            mbot=[("millis()", "Robot açıldığından beri geçen milisaniye."), ("kirmiziMi = !kirmiziMi", "Evet ise hayır, hayır ise evet yapar."), ("donusBitis = millis() + 500", "Dönüşün biteceği anı yazar.")],
            mbot2=[("cyberpi.timer.get()", "Saniye olarak geçen süre."), ("not kirmizi_mi", "Doğruyu yanlış, yanlışı doğru yapar."), ("global", "İşlevin dışındaki değişkeni değiştirmek için.")]),
 dene=["Işık dönüş sırasında da çakıyor mu?", "Hangi program daha az çarptı?"],
 takil=[("Robot hep dönüyor", "Çevre dar ya da eşik büyük."), ("Işık çakmıyor", "Son çakma anını güncelleyen satır eksik."), ("Tepki yavaş", "Kodun bir yerinde bekle kalmış.")],
 ayar=dict(mbot=[("250", "Çakma aralığı (ms)", "150-1000"), ("ESIK = 25", "Engel uzaklığı (cm)", "15-35")], mbot2=[("0.25", "Çakma aralığı (sn)", "0.15-1"), ("ESIK = 25", "Engel uzaklığı (cm)", "15-35")]),
 gorev="Üçüncü iş ekle: her 5 saniyede bir kısa bip.",
 yildiz="Engel yaklaştıkça çakma hızlansın. İki işi birbirine bağla.",
 gunluk="Günlük hayatta aynı anda yaptığın iki işi yaz. Gerçekten aynı anda mı, sırayla mı?",
 defter=("Bekleme kullanmadan zaman denetimiyle birden çok görevi birlikte yürüten program yazar.", "Işığı çakarken engelden kaçan robot yapıldı, beklemeli ve beklemesiz programlar karşılaştırıldı."))

oturum(20, baslik="Yumuşak Kontrol: Hata Kadar Düzelt",
 amac="Hatayı hesaplar, düzeltmeyi hatayla orantılı yapar; katsayıyı deneyerek ayarlar.",
 soru="Bisikletle hafif kayınca direksiyonu sonuna kadar mı çevirirsin?",
 hikaye="13. oturumdaki robot zikzak çiziyordu, çünkü az kaysa da çok kaysa da aynı düzeltmeyi yapıyordu. Şimdi az kayınca az, çok kayınca çok düzeltecek.",
 kavram=[("Hata = olan − istenen", "Robot hedeften ne kadar uzakta olduğunu hesaplar.", ["Hedef 20 cm, ölçüm 26 cm: hata 6, ileri git.", "Hedef 20 cm, ölçüm 17 cm: hata −3, geri git."], "Ölçüm 20 ise robot ne yapmalı?", K("Hata", "hedef:hedef 20", "goz:ölçüm 26", "okyukari:hata 6")),
         ("Katsayı", "Hatayı bir sayıyla çarpıp hız buluruz. Bu sayıya KP denir.", ["KP küçükse robot tembel davranır.", "KP büyükse titrer."], "Duş sıcaklığını ayarlarken musluğu ne kadar çevirirsin?", Z("Oranlı kontrol", "goz:ölç", "terazi:hatayı bul", "grafik:KP ile çarp", "robot:hızı ver"))],
 malzeme=["Robot", "Düz karton", "13. oturumdaki çizgi yolu", "Kronometre"],
 parkur="Birinci deneme için boş alan, ikinci deneme için çizgi yolu.",
 guvenlik="Hız artınca robotun önünden çekil.",
 adim=[("Hatayı elle hesapla", "Cetvelle üç uzaklık ölç, hatayı ve hızı defterde hesapla.", "Eksi çıkarsa robot geri gider."),
       ("Mesafe tut", "İlk programı yükle. Kartonu yaklaştırıp uzaklaştır, robot 20 santimetrede kalmaya çalışsın.", "Kartonu düz tut."),
       ("KP'yi ayarla", "KP'yi yarıya indir, sonra iki katına çıkar. Davranışı tabloya yaz.", "Titremeye başladığı değerin biraz altı iyidir."),
       ("Çizgiye uygula", "İkinci programı yükle. mBot2 çizgiden ne kadar kaydığını sayı olarak bilir. mBot bilmez, kayma uzarsa sertleşen iki kademe kullanır.", "mBot2'de sensöre çizgiyi yeniden öğretmen gerekebilir."),
       ("Süreleri karşılaştır", "13. oturumdaki tur süresiyle bugünküyü yan yana yaz.", "Üç turun ortalamasını al.")],
 kod=[("Mesafe tutan robot", "20a.ino", "20a.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k sürekli tekrarla
  v hata, ((uzaklık sensörü port 3, cm) - (20)) yap
  k eğer <<(hata) > (60)> veya <(hata) mutlak değeri < (1.5)>> ise
    h dur
  k değilse
    v hiz, ((hata) * (3.5)) yap
    k eğer <(hiz) > (70)> ise
      v hiz, (70) yap
    h ileri git, güç %(hiz)
  k (0.03) saniye bekle
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  v hata, ((uzaklık sensörü 2, cm) - (20)) yap
  k eğer <<(hata) > (60)> veya <(hata) mutlak değeri < (1)>> ise
    h encoder motorları durdur (hepsi)
  k değilse
    v hiz, ((hata) * (5)) yap
    k eğer <(hiz) > (100)> ise
      v hiz, (100) yap
    h (ileri) (hiz) rpm hızla git
  k (0.03) saniye bekle
"""),
      ("Yumuşak çizgi izleyen", "20b.ino", "20b.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
v yon, (0) yap
a zamanlayıcıyı sıfırla
k sürekli tekrarla
  v durum, (çizgi sensörü port 2 değeri) yap
  k eğer <(durum) < (3)> ise
    k eğer <(durum) = (yon) değil> ise
      v yon, (durum) yap
      a zamanlayıcıyı sıfırla
  v ic, (27) yap
  k eğer <(zamanlayıcı) > (0.12)> ise
    v ic, (-16) yap
  k eğer <(yon) = (0)> ise
    h sol teker %(51), sağ teker %(51) güçle dönsün
  k eğer <(yon) = (1)> ise
    h sol teker %(ic), sağ teker %(51) güçle dönsün
  k eğer <(yon) = (2)> ise
    h sol teker %(51), sağ teker %(ic) güçle dönsün
""", """
o (A) düğmesine basılınca
k sürekli tekrarla
  v duzeltme, ((çizgiden sapma, -100 ile 100) * (0.4)) yap
  v sol, ((35) - (duzeltme)) yap
  v sag, ((35) + (duzeltme)) yap
  h encoder motor EM1 %(sol), EM2 %((0) - (sag)) güçle dönsün
""")],
 anlat=dict(ort=[("hata * KP", "Hata iki katına çıkınca hız da iki katına çıkar."), ("en çok sınırı", "Hata çok büyüse de hız bu sayıyı geçmez.")],
            mbot=[("constrain(hiz, EN_AZ, EN_COK)", "Sayıyı iki sınırın arasında tutar. 60'ın altında motor dönmez."), ("SABIR = 120", "0,12 saniyede düzelmezse sert dönüşe geçer.")],
            mbot2=[("max(-EN_COK, min(EN_COK, hiz))", "Hızı -100 ile 100 arasında tutar."), ("get_offset_track(1)", "Çizgiden ne kadar kaydığını -100 ile 100 arasında verir.")]),
 dene=["Kartonla robot arasındaki uzaklık en çok kaç santimetre oynuyor?", "Hangi KP'de titremeye başladı?", "Tur süren kısaldı mı?"],
 takil=[("Robot yerinde titriyor", "KP büyük ya da durma payı dar."), ("Hedefe varmadan duruyor", "KP küçük ya da motor o güçte dönmüyor. mBot'ta EN_AZ'ı artır."), ("mBot2 çizgiden ters yöne kaçıyor", "Sapmanın işareti ters geliyorsa KP'nin önüne eksi koy."), ("Virajda çıkıyor", "TABAN'ı düşür ya da KP'yi artır.")],
 ayar=dict(mbot=[("KP = 9", "Düzeltme katsayısı", "4-15"), ("EN_AZ = 60", "Motorun döndüğü en küçük güç", "robotuna göre ölç"), ("SABIR = 120", "Sert dönüşe geçme süresi (ms)", "60-250")], mbot2=[("KP = 5", "Mesafe katsayısı", "2-8"), ("TABAN = 35, KP = 0.4", "Çizgi hızı ve katsayısı", "25-60 ve 0.2-0.8")]),
 gorev="Hedefi 20'den 35 santimetreye çıkar. KP'yi değiştirmen gerekti mi?",
 yildiz="Çizgi izlerken önündeki robotla mesafesini de koru: iki kontrolü birleştir.",
 gunluk="Bisiklet, duş, klima: hangisinde oranlı düzeltme var?", not_=dict(mbot=GUC_NOT + " Bloklarda hız eksiye düşünce sınırlama yoktur, geri gidişte robot biraz sert davranabilir."),
 defter=("Hedefle ölçüm arasındaki farkı hesaplayıp orantılı düzeltme yapan kontrol programı yazar ve katsayısını ayarlar.", "Mesafe tutan ve yumuşak çizgi izleyen robot denendi, farklı katsayılarla sonuçlar tabloya yazıldı."))

oturum(21, baslik="Güvenlik Robotu: Hâl Hâl Düşün",
 amac="Robotun davranışını hâllere ayırıp geçişleri çizer; durum makinesi yazar.",
 soru="Trafik ışığı aynı anda iki renk yakabilir mi?",
 hikaye="Gece müze boş. Robot bir ileri bir geri devriye geziyor. Önüne biri çıkarsa alarm veriyor, gidince devriyesine dönüyor.",
 kavram=[("Bir anda tek hâl", "Robot ya bekler, ya devriye gezer, ya döner, ya alarm verir. İkisi birden olmaz.", ["BEKLE: mavi ışık.", "DEVRIYE yeşil, DONUS turuncu, ALARM kırmızı."], "Sen şu an hangi hâldesin: ders, teneffüs, yemek?", K("Dört hâl", "saat:bekle", "robot:devriye", "zil:alarm")),
         ("Geçiş kuralı", "Bir hâlden ötekine ancak belli bir olayla geçilir. Önce okları çizeriz, sonra yazarız.", ["DEVRIYE'den ALARM'a: 25 cm'den yakında biri var.", "ALARM'dan DEVRIYE'ye: 3 saniye geçti ve yol açık."], "ALARM'dan BEKLE'ye hangi olayla geçilsin?", Z("Geçişler", "robot:devriye", "zil:alarm", "tik:yol açık", "robot:devriye"))],
 malzeme=["Robot", "Kâğıt ve kalem", "Kutu ya da karton"],
 parkur="2 metre uzunlukta koridor. İki yanına kitap diz.",
 guvenlik="Alarm sesini kısa tut, yan sınıfı düşün.",
 adim=[("Şemayı çiz", "Dört daire çiz, içine hâlleri yaz. Aralarına ok çiz, okun üstüne olayı yaz.", "Her hâlden çıkan en az bir ok olmalı."),
       ("Tek hâli dene", "Yalnız BEKLE ve DEVRIYE ile başla.", "Düğmeye basınca geçiyor mu?"),
       ("Dönüşü ekle", "Süre dolunca DONUS, dönüş bitince yine DEVRIYE.", "mBot'ta 180 derece için süreyi ölçerek bul."),
       ("Alarmı ekle", "Biri görününce dur, ışık ve ses ver.", "Alarm en az 3 saniye sürsün, yoksa açılıp kapanır."),
       ("Şemayla karşılaştır", "Robotu izle, yaptığı her geçişi şemada parmağınla göster.", "Şemada olmayan bir şey yapıyorsa kodda hata vardır.")],
 kod=[("Güvenlik robotu", "21.ino", "21.py", """
o mBot (mCore) başlayınca
v durum, (0) yap
a zamanlayıcıyı sıfırla
k sürekli tekrarla
  k eğer <(durum) = (0)> ise
    h dur
    g LED (hepsi) rengi [koyu mavi] olsun
    k eğer <kart düğmesine basıldı mı?> ise
      k <kart düğmesine basıldı mı? değil> olana kadar bekle
      v durum, (1) yap
      a zamanlayıcıyı sıfırla
  k eğer <(durum) = (1)> ise
    h ileri git, güç %(39)
    g LED (hepsi) rengi [yeşil] olsun
    k eğer <(uzaklık sensörü port 3, cm) < (25)> ise
      v durum, (3) yap
      a zamanlayıcıyı sıfırla
    k eğer <(zamanlayıcı) > (2.5)> ise
      v durum, (2) yap
      a zamanlayıcıyı sıfırla
    k eğer <kart düğmesine basıldı mı?> ise
      k <kart düğmesine basıldı mı? değil> olana kadar bekle
      v durum, (0) yap
      a zamanlayıcıyı sıfırla
  k eğer <(durum) = (2)> ise
    g LED (hepsi) rengi [turuncu] olsun
    h sağa dön, güç %(39), süre (1.15) saniye
    v durum, (1) yap
    a zamanlayıcıyı sıfırla
  k eğer <(durum) = (3)> ise
    h dur
    g LED (hepsi) rengi [kırmızı] olsun
    s (900) Hz sesi (0.12) saniye çal
    g LED (hepsi) rengi [siyah: kapalı] olsun
    s (600) Hz sesi (0.12) saniye çal
    k eğer <<(zamanlayıcı) > (3)> ve <(uzaklık sensörü port 3, cm) > (30)>> ise
      v durum, (1) yap
      a zamanlayıcıyı sıfırla
    k eğer <kart düğmesine basıldı mı?> ise
      k <kart düğmesine basıldı mı? değil> olana kadar bekle
      v durum, (0) yap
      a zamanlayıcıyı sıfırla
""", """
o CyberPi başlayınca
v durum, (BEKLE) yap
a zamanlayıcıyı sıfırla
g ekranın ortasına (BEKLE) yaz
k sürekli tekrarla
  k eğer <(durum) = (BEKLE)> ise
    h encoder motorları durdur (hepsi)
    g LED (hepsi) rengi [koyu mavi] olsun
    k eğer <(A) düğmesi basılı mı?> ise
      k <(A) düğmesi basılı mı? değil> olana kadar bekle
      v durum, (DEVRIYE) yap
      a zamanlayıcıyı sıfırla
      g ekranın ortasına (DEVRIYE) yaz
  k eğer <(durum) = (DEVRIYE)> ise
    h (ileri) (40) rpm hızla git
    g LED (hepsi) rengi [yeşil] olsun
    k eğer <(uzaklık sensörü 2, cm) < (25)> ise
      v durum, (ALARM) yap
      a zamanlayıcıyı sıfırla
      g ekranın ortasına (ALARM) yaz
    k eğer <(zamanlayıcı) > (2.5)> ise
      v durum, (DONUS) yap
      a zamanlayıcıyı sıfırla
      g ekranın ortasına (DONUS) yaz
    k eğer <(A) düğmesi basılı mı?> ise
      k <(A) düğmesi basılı mı? değil> olana kadar bekle
      v durum, (BEKLE) yap
      a zamanlayıcıyı sıfırla
      g ekranın ortasına (BEKLE) yaz
  k eğer <(durum) = (DONUS)> ise
    g LED (hepsi) rengi [turuncu] olsun
    h (sağa) (180)° dön, bitene kadar bekle
    v durum, (DEVRIYE) yap
    a zamanlayıcıyı sıfırla
    g ekranın ortasına (DEVRIYE) yaz
  k eğer <(durum) = (ALARM)> ise
    h encoder motorları durdur (hepsi)
    g LED (hepsi) rengi [kırmızı] olsun
    s (900) Hz sesi (0.12) saniye çal
    g LED'leri söndür (hepsi)
    s (600) Hz sesi (0.12) saniye çal
    k eğer <<(zamanlayıcı) > (3)> ve <(uzaklık sensörü 2, cm) > (30)>> ise
      v durum, (DEVRIYE) yap
      a zamanlayıcıyı sıfırla
      g ekranın ortasına (DEVRIYE) yaz
    k eğer <(A) düğmesi basılı mı?> ise
      k <(A) düğmesi basılı mı? değil> olana kadar bekle
      v durum, (BEKLE) yap
      a zamanlayıcıyı sıfırla
      g ekranın ortasına (BEKLE) yaz
""")],
 anlat=dict(ort=[("durum değişkeni", "Robotun şu anki hâlini tutar."), ("giris", "Bu hâle girdiği an. 'Kaç saniyedir böyle?' sorusu bununla yanıtlanır.")],
            mbot=[("enum Durum { ... }", "Hâllere ad verir, sayı ezberlemezsin."), ("switch (durum)", "O anki hâlin bölümüne gider. break yazmazsan alttaki bölüme de girer.")],
            mbot2=[("durum = \"BEKLE\"", "Hâl bir yazıyla tutulur. Yazım yanlışı yaparsan hiçbir bölüm çalışmaz."), ("gec(\"ALARM\")", "Hâli, anı ve ekrandaki yazıyı birlikte değiştirir.")]),
 dene=["Dört hâlin dördünü de gördün mü?", "Alarm sırasında düğme çalışıyor mu?", "Robot sıkışırsa hangi hâlde kalıyor?"],
 takil=[("Tam geri dönmüyor", "mBot'ta YARIM_TUR süresini ayarla."), ("Alarm hiç bitmiyor", "Robotun önünde hâlâ bir şey var, 30 santimetreden uzağa çek."), ("Düğme tutmuyor", "Alarm sesi çalarken düğme okunmaz, biraz basılı tut.")],
 ayar=dict(mbot=[("YOL = 2500", "Bir yöne yürüme (ms)", "koridora göre"), ("YARIM_TUR = 1150", "180 derece süresi (ms)", "robotunda ölç")], mbot2=[("YOL = 2.5", "Bir yöne yürüme (sn)", "koridora göre"), ("25 ve 30", "Alarm başlama ve bitme uzaklığı", "15-60")]),
 gorev="Beşinci hâl ekle: UYKU. 30 saniye düğmeye basılmazsa ışık sönsün.",
 yildiz="Alarmda şifre iste: düğmeye üç kez kısa basılınca sussun.",
 gunluk="Çamaşır makinesinin hâllerini ve geçişlerini çiz.",
 defter=("Bir sistemin hâllerini ve geçişlerini şemayla gösterir, durum makinesi olarak programlar.", "Güvenlik robotunun hâl şeması çizildi; bekleme, devriye, dönüş ve alarm hâlleri kodlandı."))

# ================================================================ MODÜL 7
oturum(22, baslik="Kendi Projen: Planla ve Başla",
 amac="Gerçek bir soruna robot çözümü tasarlar; planını yazar, hazır iskelet üstünde ilk sürümü çalıştırır.",
 soru="Okulda ya da evde hangi işi robot yapsa rahatlardık?",
 hikaye="Bundan sonrası senin. Sorunu sen bulacaksın, robotu sen tasarlayacaksın. Elinde hazır bir iskelet var, içini dolduracaksın.",
 kavram=[("Küçükten başla", "Önce en basit çalışan sürüm yapılır, sonra her seferinde bir şey eklenir.", ["Sürüm 1: engelde durur.", "Sürüm 2: ses çıkarır. Sürüm 3: yön seçer."], "Fikrinin en küçük çalışan hâli nedir?", Z("Sürümler", "robot:çalışsın", "yildiz:bir şey ekle", "tik:düzelt")),
         ("Ölçülebilir hedef", "'İyi çalışsın' ölçülemez. Sayı yazarsak başarıyı görürüz.", ["10 denemede en az 8 kez doğru dursun.", "2 dakikada en çok 1 kez çarpsın."], "Senin projen için sayı ne olur?", K("Hedef", "hedef:10'da 8", "saat:2 dakika"))],
 malzeme=["Robot", "Plan kâğıdı", "Karton, bant, makas", "Önceki oturumların kodları"],
 parkur="Projene göre kendin kur.",
 guvenlik="Robota eklediğin parça sensörü kapatmasın, tekere değmesin.",
 adim=[("Sorunu seç", "Kısa yaz: Kim, nerede, ne zorluk yaşıyor?", "Fikir yoksa: kaybolan kalemi bulan, bitki yanında bekleyen, kapıda karşılayan robot."),
       ("Planı doldur", "Giriş (hangi sensör), karar (hangi kural), çıkış (ne yapacak), hedef (hangi sayı).", "Üçten fazla kural yazma."),
       ("Kartondan dene", "Robotu elinle oynatarak senaryoyu canlandır.", "Eksik kalan durumu burada fark edersin."),
       ("İskeleti yükle", "Hazır iskeleti çalıştır. Düğmeyle başlar, düğmeyle ya da 60 saniyede durur.", "Yalnız 'görev' bölümünü değiştireceksin."),
       ("Sürüm 1", "Görev bölümüne ilk kuralını yaz, dene, sonucu yaz.", "Eski oturumlardan kod almak serbest.")],
 kod=[("Proje iskeleti", "22.ino", "22.py", """
t tanımla: görev
k eğer <(uzaklık sensörü port 3, cm) < (20)> ise
  h dur
  g LED (hepsi) rengi [kırmızı] olsun
k değilse
  h ileri git, güç %(43)
  g LED (hepsi) rengi [yeşil] olsun
o mBot (mCore) başlayınca
k sürekli tekrarla
  g LED (hepsi) rengi [mavi] olsun
  k <kart düğmesine basıldı mı?> olana kadar bekle
  k (0.5) saniye bekle
  a zamanlayıcıyı sıfırla
  k <<kart düğmesine basıldı mı?> veya <(zamanlayıcı) > (60)>> olana kadar tekrarla
    b görev
  h dur
  k (0.5) saniye bekle
""", """
t tanımla: görev
k eğer <(uzaklık sensörü 2, cm) < (20)> ise
  h encoder motorları durdur (hepsi)
  g LED (hepsi) rengi [kırmızı] olsun
k değilse
  h (ileri) (45) rpm hızla git
  g LED (hepsi) rengi [yeşil] olsun
o CyberPi başlayınca
k sürekli tekrarla
  g ekranın ortasına (Hazir: A) yaz
  k <(A) düğmesi basılı mı?> olana kadar bekle
  k (0.5) saniye bekle
  a zamanlayıcıyı sıfırla
  k <<(A) düğmesi basılı mı?> veya <(zamanlayıcı) > (60)>> olana kadar tekrarla
    b görev
  h encoder motorları durdur (hepsi)
  k (0.5) saniye bekle
""")],
 anlat=dict(ort=[("görev bölümü", "Değiştireceğin tek yer burası. Başlatma, durdurma ve süre hazır."), ("ayarlar yukarıda", "Hız ve eşik gibi sayılar tek yerde durur, aramazsın.")],
            mbot=[("calisiyor", "Robot görevde mi, bekliyor mu? Evet ya da hayır tutar."), ("GOREV_SURESI = 60000", "60 saniye. Unutulan robot kendiliğinden durur.")],
            mbot2=[("yaz(\"Gorevde\")", "Ekrana yazan kısa komutumuz."), ("GOREV_SURESI = 60", "60 saniye. Unutulan robot kendiliğinden durur.")]),
 dene=["Planındaki hedef sayıyla ölçülebiliyor mu?", "Sürüm 1 beş denemede kaç kez çalıştı?"],
 takil=[("Fikir çok büyük", "Yalnız ilk kuralı seç, ötekileri 'sonra' listesine yaz."), ("Robot başlamıyor", "İskelet düğme bekler. mBot'ta kart düğmesi, mBot2'de A."), ("Takımda anlaşmazlık var", "İki fikri de beşer dakika dene, sonuca göre seç.")],
 ayar=dict(mbot=[("HIZ, ESIK", "Hız ve eşik", "projene göre"), ("GOREV_SURESI", "Kendiliğinden durma (ms)", "20000-120000")], mbot2=[("HIZ, ESIK", "Hız ve eşik", "projene göre"), ("GOREV_SURESI", "Kendiliğinden durma (sn)", "20-120")]),
 gorev="Plan kâğıdını tamamla ve sürüm 1'i çalışır hâle getir.",
 yildiz="Projeni kullanacak birine göster, bir önerisini al ve plana ekle.",
 gunluk="Sorunu yaşayan kişi senin çözümünü kullanır mıydı? Neden?",
 defter=("Gerçek bir sorun için robot çözümü tasarlar, giriş-karar-çıkış planı ve ölçülebilir hedef yazar.", "Proje sorunları belirlendi, plan kâğıtları dolduruldu, proje iskeletiyle ilk sürüm çalıştırıldı."))

oturum(23, baslik="Test Et, Ölç, İyileştir",
 amac="Projesini aynı koşullarda tekrar tekrar dener, sonuçları tabloya yazar, tek değişiklikle iyileştirir.",
 soru="Bir kere çalıştı diye robot hazır mı?",
 hikaye="Mühendisler robotu bir kez değil, yüz kez dener. Bugün kendi projeni deneyeceksin. Örnek olarak temizlikçi robotu inceleyeceğiz.",
 kavram=[("Adil deneme", "Her denemede başlangıç yeri, süre ve zemin aynı olur. Yalnız bir şey değişir.", ["Hızı değiştirdiysen eşiğe dokunma.", "İkisini birden değiştirirsen hangisi işe yaradı bilemezsin."], "Hangi tohumun daha hızlı büyüdüğünü nasıl adil denersin?", K("Adil deneme", "terazi:aynı koşul", "parmak:tek değişiklik")),
         ("Ortalama", "Tek deneme şans olabilir. En az üç deneme yapıp ortalamasını alırız.", ["9, 12, 9 parça: ortalama 10.", "Yeni ayar 13 ise gerçekten iyileşti."], "Neden üç deneme bir denemeden iyidir?", Z("Döngü", "robot:dene", "kagit:yaz", "parmak:tek şey değiştir", "robot:yeniden dene"))],
 malzeme=["Robot", "Karton kürek (robotun önüne, sensörün altına)", "Buruşturulmuş 20 küçük kâğıt", "Siyah bant", "Kronometre"],
 parkur="Siyah bantla 1,5 × 1,1 metre alan çiz, bandı yan yana iki sıra yap (4 santimetre). İçine 20 kâğıt top dağıt. Topları alan çizgisinin dışına çıkarmak puandır.",
 guvenlik="Kürek kartondan olsun, sivri kalmasın. Uzaklık ve çizgi sensörünün önünü kapatmasın.",
 adim=[("Örneği çalıştır", "Temizlikçi robotu 60 saniye çalıştır, dışarı çıkan kâğıtları say.", "Çizgiyi görünce geri çekilir, bu sırada kâğıtlar dışarıda kalır."),
       ("Tabloyu kur", "Sütunlar: deneme, değişen şey, sonuç, not. Kendi projen için de aynısını çiz.", "Notlara 'neden böyle oldu' yaz."),
       ("Üç kez dene", "Aynı ayarla üç deneme yap, ortalamayı bul.", "Kâğıtları her seferinde aynı biçimde dağıt."),
       ("Tek şeyi değiştir", "Hız, eşik ya da kürek biçimi. Yine üç deneme.", "Kötüleştiyse bu da bilgidir, yaz."),
       ("Projene uygula", "Kendi projende hedefini ölç, en iyi ayarı seç.", "Süre biterse en iyi sürümü sakla, bozma.")],
 kod=[("Temizlikçi robot", "23.ino", "23.py", """
t tanımla: kaç
h dur
h geri git, güç %(43), süre (0.45) saniye
k eğer <((0) ile (1) arasında rastgele sayı) = (0)> ise
  h sağa dön, güç %(43)
k değilse
  h sola dön, güç %(43)
k (((45) ile (95) arasında rastgele sayı) * (0.01)) saniye bekle
v donus, (1) değiştir
o mBot (mCore) başlayınca
k sürekli tekrarla
  k <kart düğmesine basıldı mı?> olana kadar bekle
  a zamanlayıcıyı sıfırla
  v donus, (0) yap
  g LED (hepsi) rengi [yeşil] olsun
  k <(zamanlayıcı) > (60)> olana kadar tekrarla
    k eğer <(çizgi sensörü port 2 değeri) = (3)> ise
      k eğer <(uzaklık sensörü port 3, cm) < (12)> ise
        b kaç
      k değilse
        h ileri git, güç %(43)
    k değilse
      b kaç
  h dur
  g LED (hepsi) rengi [mavi] olsun
""", """
t tanımla: kaç
h encoder motorları durdur (hepsi)
h (geri) (8) cm git, bitene kadar bekle
k eğer <((0) ile (1) arasında rastgele sayı) = (0)> ise
  h (sola) ((80) ile (170) arasında rastgele sayı)° dön, bitene kadar bekle
k değilse
  h (sağa) ((80) ile (170) arasında rastgele sayı)° dön, bitene kadar bekle
v donus, (1) değiştir
o (A) düğmesine basılınca
v donus, (0) yap
a zamanlayıcıyı sıfırla
g LED (hepsi) rengi [yeşil] olsun
k <(zamanlayıcı) > (60)> olana kadar tekrarla
  k eğer <dört renkli sensör 1: (herhangi) göz (çizgi) gördü mü?> ise
    b kaç
  k değilse
    k eğer <(uzaklık sensörü 2, cm) < (12)> ise
      b kaç
    k değilse
      h (ileri) (45) rpm hızla git
h encoder motorları durdur (hepsi)
g ekranın ortasına (donus) yaz
""")],
 anlat=dict(ort=[("60 saniye döngüsü", "Süre bitene kadar üç kural döner: sınır, eşya, ileri."), ("dönüş sayısı", "Robot kaç kez döndüğünü sayar. Bu da tabloya yazılacak bir ölçümdür.")],
            mbot=[("Serial.println(donusSayisi)", "Sayıyı bilgisayardaki seri ekrana yazar. mBot'un ekranı olmadığı için.")],
            mbot2=[("str(donus_sayisi) + \" donus\"", "Sayıyı yazıya çevirip ekrana basar."), ("for nota in [72, 76, 79]", "Üç notayı sırayla çalar.")]),
 dene=["Üç denemenin ortalaması kaç kâğıt?", "Değişiklikten sonra ortalama arttı mı?", "Robot hangi bölgeye hiç gitmedi?"],
 takil=[("Kâğıtlar tekere dolanıyor", "Küreği genişlet, yere değecek kadar indir."), ("Arada bir alanın dışına çıkıyor", "Çizgiye çok yakınken dönerse sensör çizginin üstünden atlayabilir. Bandı genişlet, robotu alana geri koy ve tabloya yaz."), ("Sensör küreği engel sanıyor", "Kürek uzaklık sensörünün önüne gelmesin, altında kalsın."), ("Sonuçlar çok değişiyor", "Rastgele dönüş var, bu normal. Deneme sayısını artır.")],
 ayar=dict(mbot=[("HIZ = 110", "Temizlik gücü", "90-160"), ("450-950", "Dönüş süresi aralığı (ms)", "robotuna göre")], mbot2=[("HIZ = 45", "Temizlik hızı (rpm)", "30-80"), ("80-170", "Dönüş açısı aralığı", "60-180")]),
 gorev="Kendi projen için en az altı satırlık deneme tablosu doldur.",
 yildiz="Rastgele yerine düzenli tarama yaz: git, dön, yanından geri gel. Hangisi daha çok topladı?",
 gunluk="En çok işe yarayan değişiklik neydi? Bunu nereden biliyorsun?", not_=dict(mbot=GUC_NOT),
 defter=("Projesini kontrollü denemelerle test eder, verileri tabloya kaydeder ve veriye göre iyileştirir.", "Temizlikçi robot örneği denendi, takımlar kendi projeleri için deneme tablosu doldurup iyileştirme yaptı."))

oturum(24, baslik="Final: Mini Sumo ve Proje Fuarı",
 amac="Projesini ölçüm sonuçlarıyla sunar; öğrendiği bütün parçaları sumo robotunda birleştirir.",
 soru="Yirmi dört hafta önce robotuna ne yaptırabiliyordun, şimdi ne yaptırıyorsun?",
 hikaye="Bugün hem gösteri hem yarış var. Önce projeler sergilenir. Sonra robotlar ringe çıkar: rakibini çizginin dışına iten kazanır.",
 kavram=[("Üç kural, bir öncelik", "Önce ringde kal, sonra rakibi it, yoksa ara. Sıra bozulursa robot kendini dışarı atar.", ["Çizgi gördü: geri çekil.", "35 cm içinde biri var: it. Yoksa dönerek ara."], "Rakibi iterken çizgiyi görürsen ne yapmalısın?", Z("Sumo", "dur:1. çizgide kaç", "robot:2. rakibi it", "goz:3. ara")),
         ("İyi sunum", "Sorun, çözüm, ölçüm ve bir dahaki adım. Dört cümle yeter.", ["10 denemenin 8'inde doğru durdu.", "Bir dahaki sefere daha geniş kürek yapacağız."], "Projeni 30 saniyede nasıl anlatırsın?", Z("Sunum", "soru:sorun", "robot:çözüm", "hedef:ölçüm", "yildiz:sonraki adım"))],
 malzeme=["Robotlar", "Beyaz büyük karton ya da zemin", "Siyah bant", "Kronometre, puan tablosu"],
 parkur="Çapı yaklaşık 100 santimetre beyaz daire. Kenarına 4-5 santimetre genişliğinde siyah bant (iki sıra yan yana). Ring yerde olsun, masada değil.",
 guvenlik="Ringin içine el uzatılmaz. Robotlara sert ya da sivri parça takılmaz. Kural: düğmeden sonra 3 saniye herkes geri çekilir.",
 adim=[("Fuar", "Her takım projesini 2 dakikada gösterir. Dinleyenler bir soru sorar, bir güzel yan söyler.", "Robot çalışmazsa tabloyu göster, ne olduğunu anlat."),
       ("Ring testi", "Robotu tek başına ringe koy, 30 saniye dışarı çıkmıyor mu?", "Çıkıyorsa itiş gücünü azalt ya da çizgiyi genişlet."),
       ("Rakip testi", "Karşısına boş kutu koy, bulup itiyor mu?", "Kutu robottan alçaksa sensör göremez."),
       ("Karşılaşma", "İki robot arka arkaya durur, düğmeye basılır. Üç turun ikisini alan kazanır. Süre 60 saniye.", "İkisi de ringdeyse tur berabere."),
       ("Kapanış", "Kodunu ve deneme tablonu portfolyona ekle. Bir dahaki robotun için bir cümle yaz.", "Kodun son hâlini kaydettiğine bak.")],
 kod=[("Mini sumo", "24.ino", "24.py", """
o mBot (mCore) başlayınca
k <kart düğmesine basıldı mı?> olana kadar bekle
k (3) defa tekrarla
  s (500) Hz sesi (0.2) saniye çal
  k (0.8) saniye bekle
s (1000) Hz sesi (0.2) saniye çal
k sürekli tekrarla
  k eğer <(çizgi sensörü port 2 değeri) = (3)> ise
    k eğer <(uzaklık sensörü port 3, cm) < (35)> ise
      g LED (hepsi) rengi [kırmızı] olsun
      h ileri git, güç %(86)
    k değilse
      g LED (hepsi) rengi [mavi] olsun
      h sağa dön, güç %(39)
  k değilse
    g LED (hepsi) rengi [turuncu] olsun
    h geri git, güç %(86), süre (0.35) saniye
    h sağa dön, güç %(39), süre (0.5) saniye
""", """
o (A) düğmesine basılınca
k (3) defa tekrarla
  s (500) Hz sesi (0.2) saniye çal
  k (0.8) saniye bekle
s (1000) Hz sesi (0.2) saniye çal
k sürekli tekrarla
  k eğer <dört renkli sensör 1: (herhangi) göz (çizgi) gördü mü?> ise
    g LED (hepsi) rengi [turuncu] olsun
    h encoder motor EM1 %(-90), EM2 %(90) güçle dönsün
    k (0.35) saniye bekle
    h encoder motor EM1 %(40), EM2 %(40) güçle dönsün
    k (0.5) saniye bekle
  k değilse
    k eğer <(uzaklık sensörü 2, cm) < (35)> ise
      g LED (hepsi) rengi [kırmızı] olsun
      h encoder motor EM1 %(90), EM2 %(-90) güçle dönsün
    k değilse
      g LED (hepsi) rengi [mavi] olsun
      h encoder motor EM1 %(40), EM2 %(40) güçle dönsün
""")],
 anlat=dict(ort=[("çizgi ilk sırada", "Ne olursa olsun önce ringde kalmaya bakar."), ("3 saniye", "Yarış kuralı: eller çekilene kadar robot kıpırdamaz.")],
            mbot=[("ITIS = 220", "İtiş gücü. 255 en çoktur ama pil çabuk düşer."), ("readSensors() != 3", "En az bir göz siyahta: sınırdasın.")],
            mbot2=[("sur(ITIS, ITIS)", "İki tekere aynı güç: ileri iter."), ("range(3, 0, -1)", "3, 2, 1 diye geri sayar.")]),
 dene=["Tek başına 30 saniye ringde kaldı mı?", "Rakibi kaç saniyede buldu?", "Üç turda sonuç ne oldu?"],
 takil=[("Robot kendini dışarı atıyor", "Hız çok yüksek ya da çizgi ince. Bandı genişlet."), ("Rakibi bulamıyor", "Arama dönüşü hızlı, sensör kaçırıyor. ARAMA'yı azalt."), ("Seyircileri rakip sanıyor", "Ringe 50 santimetreden fazla yaklaşmayın ya da GORUS'u 25 yapın.")],
 ayar=dict(mbot=[("ARAMA = 100", "Arama dönüş gücü", "80-140"), ("ITIS = 220", "İtiş gücü", "150-255"), ("GORUS = 35", "Rakip görme uzaklığı (cm)", "20-50")], mbot2=[("ARAMA = 40", "Arama dönüş gücü (%)", "25-60"), ("ITIS = 90", "İtiş gücü (%)", "60-100"), ("GORUS = 35", "Rakip görme uzaklığı (cm)", "20-50")]),
 gorev="Projeni dört cümleyle anlat: sorun, çözüm, ölçüm, sonraki adım.",
 yildiz="Sumo stratejini değiştir: önce kaç, rakip çizgiye yaklaşınca it.",
 gunluk="İlk oturumdaki kendine bir cümle söyleyebilsen ne derdin?", not_=dict(mbot=GUC_NOT),
 defter=("Projesini ölçüm verileriyle sunar, öncelik sırasına göre çalışan yarışma robotu programlar.", "Proje fuarı yapıldı, mini sumo karşılaşmaları oynandı, kodlar ve deneme tabloları portfolyoya eklendi."))
