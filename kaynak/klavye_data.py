"""Klavye Kütüphanesi (docs/MIMARI.md 6.28). build.py -> klavye.json.

Tuş alıştırmaları burada kuralla üretilir (hep aynı çıktı), konu metinleri klavye_metin.json'dadır.
Bütün içerik bu site için özgündür. Ders kodu SQL 21'de ^[a-z0-9_-]{1,40}$ olmalı; kod değişirse öğrencinin eski yıldızı kaybolur."""
import json
import os
import random
import re

from klavye_konular import KONULAR

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "klavye_metin.json"), encoding="utf-8") as _f:
    METIN = json.load(_f)

# (başlık, yeni tuşlar, kelimeler): kelimelerde yalnız o ana kadar öğrenilen harfler olur, denetle() bakar
TUSLAR = [
    ("F ve J", "fj", ""),
    ("D ve K", "dk", ""),
    ("S ve L", "sl", ""),
    ("A ve Ş", "aş", "kafa dal şal kasa masal kaş saf dalda asa şaka sal kala"),
    ("G ve H", "gh", "gaga hala hasas saha kaşla galaksa halk şahla"),
    ("E ve İ", "ei", "kedi elek ilk sekiz deli şeker gel şişe eşik hediye kile leke"),
    ("R ve U", "ru", "uğur su kuru kare sıra duru sakar gurur sular karga dere şurada"),
    ("T ve Y", "ty", "yel tuşla kutu ayak yatak ayı tilki tatil yaka süt yeşil tarla kartal yıldız"),
    ("I ve O", "ıo", "kol sıra kısa oda ışık okul yol altı dolu koyu yağ sarı radyo toka"),
    ("N ve M", "nm", "masa deniz nane limon orman mandalina insan mantar minik yaman roman ekmek"),
    ("B ve V", "bv", "ev baba balık vali bulut vida sebze tavuk bahar veri kabuk davul"),
    ("C ve Ö", "cö", "göl can cam gece ördek böcek gömlek baca sıcak döner cadde"),
    ("Z ve Ç", "zç", "deniz çam göz çiçek zil ağaç üzüm çorba saz çizim gezi kuzu"),
    ("P ve Ğ", "pğ", "pil dağ ağaç kapı yağmur ipek toprak soğan kitap pamuk doğa papatya"),
    ("Ü", "ü", "gül üzüm süt gümüş gün ütü köprü müzik küçük sürpriz bütün gökyüzü"),
]
KOTU = "am sik göt got bok piç pic oç sıç mal aq seks sex ibne döl taş aş kaka öl kan çiş osur".split()


def _grup(r, harfler, yeni, n=22):
    """Yeni tuşu her öbekte geçen 3-4 harflik öbekler."""
    out = []
    while len(out) < n:
        g = [r.choice(yeni)] + [r.choice(harfler) for _ in range(r.choice([2, 2, 3]))]
        r.shuffle(g)
        g = "".join(g)
        if not any(k in g for k in KOTU) and (not out or out[-1] != g):
            out.append(g)
    return " ".join(out)


def _ders(kod, ad, tur, metin, **ek):
    return dict({"id": kod, "ad": ad, "t": tur, "m": metin}, **ek)


def temel():
    r = random.Random(7)
    bilinen, uniteler = "", []
    for n, (ad, yeni, kel) in enumerate(TUSLAR, 1):
        onceki, bilinen = bilinen, bilinen + yeni
        a, b = yeni[0], yeni[-1]
        k = f"tus-{n}"
        d = [_ders(f"{k}-1", "Tuşla tanış", "tus", " ".join([a * 3, b * 3, a + b + a, b + a + b, a * 2 + b, b * 2 + a, a + b * 2, a * 3, b * 3, a + b + a]) if a != b
                   else " ".join([a * 3, a + "l" + a, a + "k" + a, a * 2, "l" + a + "l", a + "s" + a, "t" + a + "t", a * 3]), y=yeni),
             _ders(f"{k}-2", "Isınma", "tus", _grup(r, yeni + (onceki[-4:] or yeni), yeni, 16), y=yeni)]
        if onceki:
            d.append(_ders(f"{k}-3", "Öğrendiklerinle karışık", "tus", _grup(r, bilinen, yeni), y=yeni))
        uygun = [w for w in kel.split() if set(w) <= set(bilinen)]
        if len(uygun) >= 6:
            iki = uygun[:]
            r.shuffle(iki)
            d.append(_ders(f"{k}-4", "Kelimeler", "kelime", " ".join(uygun + iki)))
            d.append(_ders(f"{k}-b", "Balon patlat", "balon", " ".join(uygun)))
        uniteler.append({"ad": ad, "d": d})
    return uniteler


KLASIK = [
    ("ana-1", "Ana sıra: a s d f", "asdf fdsa adsf sfad dasf fads asdf sdfa"),
    ("ana-2", "Ana sıra: j k l ş", "jklş şlkj jlkş kşjl ljşk şkjl jklş klşj"),
    ("ana-3", "Ana sıra bir arada", "asdf jklş fj dk sl aş fjdk slaş ajsk dlfş"),
    ("ana-4", "g ve h tuşları", "fg hj gh fgh jhg gaga hala dağ şal kalk"),
    ("ust-1", "Üst sıra: e r t y u", "ere tut yur rey tuy ter yet uyu rette"),
    ("ust-2", "Üst sıra: q w ı o p ğ ü", "olu pul ışık oyun ütü düğü soğuk kuş öğün"),
    ("alt-1", "Alt sıra: z x c v b n m", "can bam nem zor cam bina vazo masa zemin"),
    ("alt-2", "ö ç ve noktalama", "göç, çöp. öykü, çiçek. böcek, gölge. çocuk."),
    ("kelime", "Kelimeler", "bilgisayar klavye fare ekran robot kodlama oyun proje sınıf öğretmen"),
    ("cumle", "Cümleler", "Bugün atölyede robot yaptık. Scratch ile oyun kodladık. Klavyeyi on parmak kullanıyorum."),
]
ISARET = [
    ("Büyük harf", [("Sol elin harfleri", "A S D F G E R T Z C V B Ali Defne Selin Ela Can"), ("Sağ elin harfleri", "J K L Ş H U I O P N M Ö Ç İ Kerem Mira Işık İnci Ömer"),
                    ("Özel adlar", "Ankara İzmir Trabzon Van Konya Küçükçekmece Marmara Ege Tuna Nil"), ("Cümle başı", "Hava güneşli. Parka gidiyoruz. Ece top getirdi. Oyun başladı.")]),
    ("Nokta, virgül, soru", [("Nokta", "Geldim. Gördüm. Yazdım. Bitti. Şimdi sıra sende."), ("Virgül", "kalem, silgi, defter, cetvel, boya, makas, kağıt"),
                             ("Soru işareti", "Nasılsın? Kaç yaşındasın? En sevdiğin ders ne? Oyun oynayalım mı?"), ("Hepsi bir arada", "Çantamda elma, su ve kitap var. Senin çantanda ne var? Söyle, merak ettim.")]),
    ("Rakamlar", [("1 2 3 4 5", "111 222 333 444 555 123 345 12 45 531 24 15 54321"), ("6 7 8 9 0", "666 777 888 999 000 678 890 67 90 768 80 97 67890"),
                  ("Karışık sayılar", "10 25 37 48 59 60 71 82 93 104 256 380 1923 2026"), ("Günlük sayılar", "Saat 9.30 oldu. Sınıfta 24 kişi var. Haftada 7 gün, yılda 12 ay var.")]),
    ("İşaretler", [("Ünlem ve kesme", "Yaşasın! Dikkat! İstanbul'da kar var! Ali'nin robotu yürüdü!"), ("Ayraç ve bölü", "(kedi) (robot) 1/2 3/4 (sol/sağ) (açık/kapalı) 23/04"),
                   ("Artı, eşittir, yüzde", "2+3=5 4+4=8 10+7=17 %50 %100 9+1=10 %25"), ("Tire ve iki nokta", "Ders: Robotik. Saat: 10-12. Not: Pil, kablo ve motor getir.")]),
]
# kod: ad, açıklama, konu, düzey (1 başlangıç, 2 orta, 3 ileri), sınıf, renk, simge
KURSLAR = [
    ("tus", "Tuş Atölyesi", "Her ünitede iki yeni tuş. Klavyeye hiç alışık değilsen buradan başla.", "Klavye", 1, "2-5. sınıf", "#0b4f8c", "tus"),
    ("klasik", "On Adımda Klavye", "Bütün klavyeyi on kısa derste dolaş. Ödev ve hızlı tekrar için.", "Klavye", 1, "3-8. sınıf", "#1f7a8c", "hiz"),
    ("isaret", "Rakam ve İşaretler", "Büyük harf, noktalama, sayılar ve özel işaretler.", "Klavye", 2, "3-8. sınıf", "#6b4fa0", "isaret"),
    ("oyku-isik", "Pırıl'ın Işığı", "Tavan arasında bulunan lamba robotun eksik parçalarını ara. Beş bölümlük hikâye.", "Hikâye", 2, "3-6. sınıf", "#c2700c", "lamba"),
    ("oyku-ruzgar", "Rüzgâr Haritası", "Mira kayıp uçurtmasını rüzgârın izlerinden bulmaya çalışıyor. Dört bölümlük hikâye.", "Hikâye", 2, "3-6. sınıf", "#2a7f62", "ucurtma"),
    ("guvenli", "Güvenli İnternet", "Şifre, kişisel bilgi, doğru kaynak ve nazik mesaj.", "Dijital yaşam", 2, "3-8. sınıf", "#1d5fbf", "kalkan"),
    ("robot", "Robot ve Kod", "Algoritma, bloklar, robotun parçaları ve tasarım adımları.", "Dijital yaşam", 2, "4-8. sınıf", "#475569", "robot"),
    ("duygu", "Duygular ve Arkadaşlık", "Duygunu tanı, sakinleş, dinle, yeniden dene.", "Sosyal beceri", 2, "2-6. sınıf", "#b83b5e", "kalp"),
    ("harclik", "Akıllı Harçlık", "İhtiyaç mı istek mi? Biriktirme, alışveriş ve kazanç.", "Para bilgisi", 2, "3-7. sınıf", "#8a6d00", "kumbara"),
    ("kelime", "Kelime Hazinesi", "Yeni kelimeler ve deyimler, anlamı ve örnek cümlesiyle.", "Kelime", 2, "3-6. sınıf", "#7a4b2a", "kitap"),
    ("merak", "Merak Köşesi", "Gökyüzü, hayvanlar, bedenimiz ve su hakkında kısa bilgiler.", "Okuma", 3, "3-8. sınıf", "#0f766e", "gezegen"),
    ("ingilizce", "First English Lines", "Kolay İngilizce cümleler. Q, W ve X tuşlarını da çalıştırır.", "İngilizce", 3, "3-7. sınıf", "#a3341f", "abc"),
]
DURAK = set("çünkü olarak yalnız sonra kadar yerine zaman başka hangi böyle bunun nasıl gibi".split())


def _balon(metinler):
    """Ünitenin metinlerinden balon oyunu kelimeleri."""
    ks = []
    for t in metinler:
        for w in re.findall(r"[a-zçğıöşü]{4,9}", re.sub(r"\b[A-ZÇĞİÖŞÜ]\w*", " ", t)):
            if w not in ks and w not in DURAK:
                ks.append(w)
    random.Random(len(ks)).shuffle(ks)
    return " ".join(ks[:18])


def _konu(kod):
    out = []
    for n, (ad, fikir) in enumerate(KONULAR[kod], 1):
        ms = METIN[f"{kod}-{n}"]
        assert len(ms) == len(fikir), (kod, n)
        d = [_ders(f"{kod}-{n}-{i}", f"{i}. metin" if not kod.startswith("oyku") else f"{i}. sayfa", "metin", t) for i, t in enumerate(ms, 1)]
        d.append(_ders(f"{kod}-{n}-b", "Balon patlat", "balon", _balon(ms)))
        out.append({"ad": ad, "d": d})
    return out


def kutuphane():
    k = []
    for kod, ad, acik, konu, duzey, sinif, renk, simge in KURSLAR:
        if kod == "tus":
            u = temel()
        elif kod == "klasik":
            u = [{"ad": "On ders", "d": [_ders(i, a, "metin" if i == "cumle" else "tus", m) for i, a, m in KLASIK]}]
        elif kod == "isaret":
            u = [{"ad": a, "d": [_ders(f"isaret-{n}-{i}", b, "metin", m) for i, (b, m) in enumerate(l, 1)]} for n, (a, l) in enumerate(ISARET, 1)]
        else:
            u = _konu(kod)
        k.append({"kod": kod, "ad": ad, "acik": acik, "konu": konu, "duzey": duzey, "sinif": sinif, "renk": renk, "simge": simge, "u": u})
    denetle(k)
    return {"kurslar": k}


def denetle(kurslar):
    izin = re.compile(r"[a-zA-ZçğıöşüÇĞİÖŞÜ0-9 .,?!'()/+=%:\-]+")
    gorulen = set()
    for k in kurslar:
        for u in k["u"]:
            assert u["d"], (k["kod"], u["ad"])
            for d in u["d"]:
                assert re.fullmatch(r"[a-z0-9_-]{1,40}", d["id"]) and d["id"] not in gorulen, d["id"]
                gorulen.add(d["id"])
                assert izin.fullmatch(d["m"]) and "  " not in d["m"] and d["m"] == d["m"].strip(), (d["id"], d["m"])
                assert d["t"] != "balon" or len(d["m"].split()) >= 6, d["id"]


if __name__ == "__main__":
    v = kutuphane()
    for k in v["kurslar"]:
        print(k["ad"], len(k["u"]), sum(len(u["d"]) for u in k["u"]))
    for u in v["kurslar"][0]["u"]:
        print(u["ad"], "|", next((d["m"] for d in u["d"] if d["t"] == "balon"), "-"))
    print(v["kurslar"][0]["u"][5]["d"][2]["m"]); print(v["kurslar"][5]["u"][0]["d"][5]["m"])
