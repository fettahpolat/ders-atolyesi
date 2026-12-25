# -*- coding: utf-8 -*-
"""Ek etkinlikler (MIMARI 6.46): okuldanogrendim.com.tr'deki "Yapay Zekâyı Okuldan Öğrendim" modüllerinden
esinlenip kendi cümlelerimizle, 4 ve 5. sınıf düzeyine sadeleştirerek yazılan etkinlikler.

LİSANS: Kaynak CC BY-NC-SA 4.0 (MIT Day of AI içeriğinin Türkçe uyarlaması). Bu yüzden okuldan_*.py
içindeki metin ve oyunlar ile bunlardan üretilen ek-*.html ve okuldan.html de CC BY-NC-SA 4.0'dır;
sitenin "tüm hakları saklıdır" notu bunları kapsamaz. Fotoğraf, logo ve çalışma kâğıdı alınmadı.
İçerik SESSIONS'a ve katalog.json'a girmez, müfredat değişmez.

Etkinlik: ad, kaynak [(modül, ders no)], sure (dk), mlz, amac, adim [..], soru [..], ipucu (yalnız öğretmen),
r (dd_cizim SVG), tablo (isteğe bağlı, ilk satır başlık), oyun (js/dd-atolye.js bölümleri).
Yeni etkinlik: ilgili sözlüğe ekle, derle; kontrol() eksik ya da yanlış alanı derlemede durdurur.
"""
from okuldan_dijital import E as _D
from okuldan_diger import T as _T, R as _R, A as _A

SITE = "https://www.okuldanogrendim.com.tr/tr"
CC = "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.tr"

# kısa ad: (sitedeki yol, modülün adı, [ders adları])
MODUL = {
    "yz-nedir": ("yapay-zeka-nedir", "Yapay Zekâ Nedir?", ["Yapay Zekâ Nedir?", "Makineler Gerçekten Öğrenebilir mi?", "Algoritma Nedir?"]),
    "nasil-ogrenir": ("makineler-nasil-ogrenir", "Makineler Nasıl Öğrenir?", ["Makineler Nasıl Öğrenir?", "Yapay Zekâda Ön Yargı"]),
    "kodlama-ile": ("makineler-nasil-ogrenir-kodlama-ile", "Makineler Nasıl Öğrenir? (Kodlama ile)", ["Blok Kodlamaya Giriş", "Pekiştirmeli Öğrenme ile Tasarım", "Paylaş ve Keşfet"]),
    "nasil-uretir": ("makineler-nasil-uretir", "Makineler Nasıl Üretir?", ["Üretken Yapay Zekâ Nedir?", "Yapay Zekâ ile Görsel Oluşturma", "Gerçekçi Sahte İçerik (Deepfake)"]),
    "okuryazarlik": ("yapay-zeka-okuryazarligi", "Yapay Zekâ Okuryazarlığı", ["Yapay Zekâ Okuryazarlığı"]),
    "etik-tartisma": ("yapay-zeka-etik-tartismasi", "Yapay Zekâ Etik Tartışması", ["Yapay Zekâ Etik Tartışması"]),
    "etik-kullanim": ("yapay-zekanin-etik-kullanimini-kesfetme", "Yapay Zekânın Etik Kullanımını Keşfetme", ["Yapay Zekânın Etik Kullanımını Keşfetme"]),
    "bot": ("botun-arkasindaki-beyin", "Botun Arkasındaki Beyin", ["Sohbet Botları Nedir ve Nasıl Çalışır?", "Sohbet Botlarında Ön Yargı / İnterneti Sorgulamak", "Bağlantı Anlarımızı Haritalamak", "Sınıfımızda Yapay Zekâ Kullanım Normları"]),
    "bilissel-caba": ("yapay-zeka-bilissel-caba-ve-beynimiz", "Yapay Zekâ, Bilişsel Çaba ve Beynimiz", ["Yapay Zekâ, Çaba ve Beynimiz"]),
    "kart-oyunu": ("bilissel-kart-oyunu", "Bilişsel Kart Oyunu", ["Bilişsel Kart Oyunu"]),
    "gercek-hileler": ("gercek-hileler-ve-yapay-zeka", "Gerçek, Hileler ve Yapay Zekâ", ["Bilgiyi Doğrulamayı Öğrenmek"]),
    "insan-haklari": ("insan-haklari-ve-yapay-zeka", "İnsan Hakları ve Yapay Zekâ", ["İnsan Hakları ve Ayrıcalıklar", "Ayrımcılığa Uğramama Hakkı", "Gizlilik Hakkı", "Güvenlik Hakkı", "Eyleme Geçmek"]),
    "calisma-hayati": ("yapay-zeka-caginda-calisma-hayati", "Yapay Zekâ Çağında Çalışma Hayatı", ["Yapay Zekâ İş Gücünü Nasıl Değiştiriyor?", "Yapay Zekâ ve Kariyer Araştırması"]),
    "oncu-kadinlar": ("yapay-zeka-ve-bilgisayar-biliminde-oncu-kadinlar", "Yapay Zekâ ve Bilgisayar Biliminde Öncü Kadınlar", ["Kadın Öncüler", "Sohbet Botu Rol Yapma Etkinliği"]),
    "ecobits": ("ecobits-kasifleri", "Ecobits Kâşifleri", ["Sensörleri Kurma", "İyi Sorular ve Yaratıcı Fikirler", "Proje Fikirleri", "Veri Uygulamaları Oluşturma", "Son Sensör Verilerini Alma ve Değerlendirme", "Doğa Verilerini İklim Verileriyle Bağdaştırma"]),
    "cevremiz": ("cevremizi-anlamlandirmak", "Çevremizi Anlamlandırmak", ["Gözlem (1. Tur)", "Karşılaştırma ve Yeniden Değerlendirme", "Gözlem (2. Tur)", "Veri Görselleştirme", "Veri Yorumlama", "Doğa Verilerini İklim Verileriyle Bağdaştırma"]),
    "gozetim": ("veriden-karara-yz-gozetim-ve-sorumluluk", "Veriden Karara: YZ, Gözetim ve Sorumluluk", ["Gizlilik ve Gözetim", "Yapay Zekâ ve Karar Verme"]),
    "cevre-etkisi": ("yapay-zekanin-cevre-uzerindeki-etkisi", "Yapay Zekânın Çevre Üzerindeki Etkisi", ["Yapay Zekânın İklim Etkisi", "Karbon Ayak İzimiz"]),
    "spor": ("sporda-yapay-zekayi-adil-kullanmak", "Sporda Yapay Zekâyı Adil Kullanmak", ["Spor Daha Tarafsız mı?", "Sporlar Daha Güvenli mi?", "Spor Daha Stratejik mi?", "Sporcu Performansı Gelişiyor mu?", "Sporu İzlemek Daha Eğlenceli mi?"]),
}

# Dersin alınmayan ya da değiştirilen kısmı: genel bakış sayfasında açıkça yazılır.
ALINMAYAN = {
    ("kodlama-ile", 1): "Hazır oyun taslağı yerine kendi Top Sektirme projemiz kullanıldı.",
    ("kodlama-ile", 2): "Scratch'teki hazır öğrenme kodu bu yaşa ağır; aynı fikir kâğıtta ve bardaklarla anlatıldı.",
    ("ecobits", 1): "Telefon uygulamasıyla Bluetooth bağlantısı alınmadı; micro:bit ekranı yetiyor.",
    ("ecobits", 4): "App Inventor ile uygulama yapma bölümü 5. sınıf üstüdür; yalnız grafik türü seçme alındı.",
    ("ecobits", 5): "Veriyi uygulamaya aktarma alınmadı; proje vitrini ve grafik kontrolü alındı.",
    ("ecobits", 6): "Küresel iklim grafikleri yerine hava ile iklim ayrımı ve üç soru alındı.",
    ("cevremiz", 6): "Küresel iklim grafikleri yerine hava ile iklim ayrımı ve üç soru alındı.",
    ("gozetim", 1): "Yüz fotoğraflarıyla model eğitme bilerek alınmadı; çocukların yüz verisi toplanmasın.",
    ("gozetim", 2): "Havalimanında şüpheli arama hikâyesi yerine sınıfta kaybolan kurabiye anlatıldı.",
    ("bilissel-caba", 1): "Beyin ölçümü araştırması henüz başka bilim insanlarınca onaylanmadığı için alınmadı.",
    ("nasil-uretir", 3): "Sahte içerik örnekleri izletilmez, yapımı gösterilmez; durum kartları kullanılır.",
    ("spor", 2): "Gerçek sağlık verisi kullanılmaz; tablodaki oyuncular uydurmadır.",
}

DERS = {"dijital": "Dijital Dünya 101", "tasarim": "Tasarım Odaklı Düşünme", "robotik": "1. Seviye Robotik ve Kodlama", "ozelislemvealgoritma": "İşlem ve Algoritma"}

# İşlem ve Algoritma'nın konuları veritabanındadır (SQL 54); başlık yalnız burada gösterilir.
ALGO_KONU = {1: "Algoritma ve İşlem Nedir?", 3: "Hata Bulma (Debugging)", 8: "En Kısa Yol (Optimizasyon)", 9: "“EĞER / DEĞİLSE” Mantığı", 11: "Mantıksal İşleçler (VE / VEYA)",
             12: "Akış Şemaları", 18: "Skor ve Can Takibi", 21: "Kalıpları Bulma", 28: "Seçmeli Sıralama (Selection Sort)"}

EK = {f"{d}-{n}": e for d, s in (("dijital", _D), ("tasarim", _T), ("robotik", _R), ("ozelislemvealgoritma", _A)) for n, e in sorted(s.items())}


def ders_no(skey):
    d, n = skey.rsplit("-", 1)
    return d, int(n)


def modul_adres(m):
    return f"{SITE}/egitim-icerikleri/{MODUL[m][0]}"


def kontrol():
    """Yazım hatası canlıya çıkmasın: eksik alan, olmayan ders, yanlış doğru-şık numarası derlemeyi durdurur."""
    kull = set()
    for k, e in EK.items():
        def ol(sart, ne):
            if not sart:
                raise SystemExit(f"okuldan_data {k}: {ne}")
        ol(set(e) - {"tablo"} == {"ad", "kaynak", "sure", "mlz", "amac", "adim", "soru", "ipucu", "r", "oyun"}, "alanlar eksik ya da fazla")
        ol(len(e["adim"]) == 4 and len(e["soru"]) == 2 and 5 <= e["sure"] <= 30, "adım, soru ya da süre")
        for m, n in e["kaynak"]:
            ol(m in MODUL and 1 <= n <= len(MODUL[m][2]), f"kaynak {m} {n}")
            kull.add((m, n))
        if "tablo" in e:
            ol(len({len(s) for s in e["tablo"]}) == 1, "tablo sütunları")
        for b in e["oyun"]:
            t = b["t"]
            ol(b["b"] and b["soru"], "oyun başlığı")
            if t == "sinifla":
                ol(all(len(c) == 3 and 0 <= c[1] < len(b["sepet"]) for c in b["kart"]), b["b"])
                ol({c[1] for c in b["kart"]} == set(range(len(b["sepet"]))), b["b"] + ": boş sepet")
            elif t == "sec":
                ol(all(len(c) == 4 and 0 <= c[2] < len(c[1]) and len(set(c[1])) == len(c[1]) for c in b["kart"]), b["b"])
            elif t == "sirala":
                ol(len(b["adim"]) > 2, b["b"])
            elif t == "kur":
                ol({int(x) for kl in b["kalip"] for x in __import__("re").findall(r"\{(\d+)\}", kl[1])} == set(range(len(b["alan"]))), b["b"] + ": kalıp")
            else:
                ol(t == "liste" and len(b["madde"]) > 3, t)
    eksik = [(m, i + 1) for m, v in MODUL.items() for i in range(len(v[2])) if (m, i + 1) not in kull]
    if eksik:
        raise SystemExit(f"okuldan_data: yerleşmeyen ders {eksik}")
    return kull


kontrol()
