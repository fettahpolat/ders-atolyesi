# -*- coding: utf-8 -*-
"""Ders sitesi icerik dosyasi.
Yeni oturum eklemek icin: ilgili dersin modulunde oturumun status'unu "hazir"
yap ve SESSIONS sozlugune ayni anahtarla icerigini ekle. Sonra: python3 build.py
"""

SITE = {
    "title": "Ders Atölyesi",
    "owner": "Fettah Polat",      # sitede gorunmuyor, ic kayit
    "mayor": "Kemal Çebi",
    "mayor_title": "Küçükçekmece Belediye Başkanı",
    "subtitle": "Küçükçekmece Belediyesi · Çocuk Üniversitesi",
    "teacher_pin": "çocuk3434",
    "logo": "assets/logo.png",
    "logo_mark": "assets/logo-mark.png",
    "logo_color": "#004891",
    "logo_alt": "Küçükçekmece Belediyesi",
}

# ---------------------------------------------------------------- DERSLER

COURSES = {
    "tasarim": {
        "title": "Tasarım Odaklı Düşünme",
        "grade": "5. sınıf",
        "accent": "#b45309",
        "accent_soft": "#fef3c7",
        "intro": "Öğrenci çevresindeki problemleri fark eder, fikir üretir, "
                 "eskizler ve basit prototiplerle çözüm geliştirir. "
                 "Haftada bir ders, 30+30 dakika.",
        "modules": [
            ("Tasarımcı Gibi Düşünmek", [
                (1, "Tasarım Nedir? Günlük Yaşamda Tasarım İzleri", "Canva", "anlatildi"),
                (2, "İyi Tasarım Nedir? (Kullanılabilirlik ve Estetik)", "Canva", "anlatildi"),
                (3, "Problemi Fark Etmek: Problem Avcıları İş Başında", "—", "anlatildi"),
                (4, "Empati Kurmak: Başkasının Ayakkabılarıyla Yürümek", "Mentimeter", "anlatildi"),
            ]),
            ("Fikir Üretme", [
                (5, "Beyin Fırtınası ve Vahşi Fikirler", "Padlet", "anlatildi"),
                (6, "SCAMPER ile Yaratıcı Düşünme", "—", "anlatildi"),
                (7, "Bir Probleme Birden Fazla Çözüm Üretmek", "Padlet", "anlatildi"),
                (8, "En İyi Fikri Seçmek: Oylama ve Karar Matrisi", "Mentimeter", "anlatildi"),
                (9, "Fikirleri Çizmek: Eskiz ve Görselleştirme", "Canva", "anlatildi"),
                (10, "İlk Mini Tasarım Projesi: Süper Kanca", "Tinkercad", "hazir"),
            ]),
            ("Prototip Geliştirme", [
                (11, "Maket ve Prototip Nedir? Düşük Sadakatli Modeller", "Tinkercad", "hazir"),
                (12, "Karton ve Mukavva ile Üretim", "—", "sirada"),
                (13, "LEGO ve Yapı Blokları ile Modüler Tasarım", "—", "sirada"),
                (14, "Geri Dönüştürülebilir Malzemelerle Sürdürülebilir Tasarım", "Tinkercad", "sirada"),
                (15, "İlk Prototip Sunumu: Asansör Konuşması", "Mentimeter", "sirada"),
            ]),
            ("Test Et ve Geliştir", [
                (16, "Ürünü Test Etmek: Kullanıcı Deneyimi Gözlemi", "Mentimeter", "sirada"),
                (17, "Geri Bildirim Almak: Geri Bildirim Matrisi", "Padlet", "sirada"),
                (18, "Hataları Görmek: Hata Benim Dostumdur", "Tinkercad", "sirada"),
                (19, "Ürünü Geliştirmek (İterasyon)", "Padlet", "sirada"),
                (20, "İkinci Nesil Prototip (v2.0) ve Nihai İnceleme", "Book Creator", "sirada"),
            ]),
            ("Tasarım ve Toplum", [
                (21, "Engelsiz Yaşam ve Evrensel Tasarım", "Canva", "sirada"),
                (22, "Çevre Dostu Tasarım ve Sürdürülebilirlik", "Canva", "sirada"),
                (23, "Çocuk Dostu Şehir Tasarımı", "Tinkercad", "sirada"),
                (24, "Geleceğin Okulu Nasıl Olmalı?", "Miro", "sirada"),
                (25, "Küçükçekmece İçin Tasarım Fikirleri", "Miro", "sirada"),
            ]),
            ("Büyük Tasarım Projesi", [
                (26, "Proje Seçimi ve Problem Tanımı", "Padlet", "sirada"),
                (27, "Kullanıcı Araştırması ve Empati Haritası", "Miro", "sirada"),
                (28, "Çözüm Fikri ve Eskizler", "Tinkercad", "sirada"),
                (29, "Prototip Üretimi: Gövde ve İskelet", "—", "sirada"),
                (30, "Prototip Üretimi: Detaylar ve İşlevsellik", "Tinkercad", "sirada"),
                (31, "Test Etme ve İlk Geri Bildirimler", "Canva", "sirada"),
                (32, "Tasarımı Geliştirme (İterasyon)", "—", "sirada"),
                (33, "Sunum Hazırlıkları", "Canva", "sirada"),
                (34, "Tasarım Fuarı ve Portfolyo Sunumu", "Book Creator", "sirada"),
            ]),
        ],
    },
    "dijital": {
        "title": "Dijital Dünya 101",
        "grade": "4. sınıf",
        "accent": "#0e7490",
        "accent_soft": "#cffafe",
        "intro": "Öğrenci dijital teknolojileri güvenli, etik ve üretken biçimde "
                 "kullanmayı öğrenir; siber güvenlik, yapay zekâ okuryazarlığı ve "
                 "dijital vatandaşlık kazanır. 34 hafta, haftada 60 dakika.",
        "modules": [
            ("Dijital Dünyayı Tanıyorum", [
                (1, "Bilgisayar Nedir?", "—", "anlatildi"),
                (2, "Bilgisayarımı Tanıyorum", "Klavye/fare hız testi", "anlatildi"),
                (3, "Dosya ve Klasör Düzeni", "—", "anlatildi"),
                (4, "İnternet Nasıl Çalışır?", "—", "anlatildi"),
            ]),
            ("Güvenli Dijital Yaşam", [
                (5, "Güçlü Şifre Oluşturma", "Şifre test sitesi", "anlatildi"),
                (6, "Kişisel Bilgilerimizi Neden Koruruz?", "Google Interland", "anlatildi"),
                (7, "Dijital Ayak İzi", "—", "anlatildi"),
                (8, "Siber Zorbalık", "—", "anlatildi"),
                (9, "Sahte Haberler: Doğru Bilgi Nasıl Bulunur?", "Arama motoru", "anlatildi"),
                (10, "Güvenli İnternet Uygulamaları", "Google Interland", "hazir"),
            ]),
            ("Yapay Zekâ ile Tanışıyorum", [
                (11, "Yapay Zekâ Nedir?", "AI for Oceans", "hazir"),
                (12, "Yapay Zekâ Günlük Hayatımızda Nerede?", "—", "sirada"),
                (13, "Yapay Zekâ ile Resim Üretme", "Görsel üretim aracı", "sirada"),
                (14, "Yapay Zekâ ile Hikâye Oluşturma", "Metin aracı", "sirada"),
                (15, "Yapay Zekâya Doğru Soru Sormak (Prompt)", "Metin aracı", "sirada"),
                (16, "Yapay Zekâ Doğru Bilgi Verir mi?", "Arama motoru", "sirada"),
                (17, "Yapay Zekâ ile Öğrenme", "Metin aracı", "sirada"),
                (18, "Yapay Zekânın Sınırları", "—", "sirada"),
                (19, "Yapay Zekâ ve Etik", "—", "sirada"),
                (20, "Mini Yapay Zekâ Projesi", "Kodsuz üretim araçları", "sirada"),
            ]),
            ("Dijital Üretim", [
                (21, "Sunum Hazırlama", "Canva", "sirada"),
                (22, "Poster Tasarlama", "Canva", "sirada"),
                (23, "Dijital Hikâye Oluşturma", "Book Creator", "sirada"),
                (24, "Basit Video Hazırlama", "Kodsuz video editörü", "sirada"),
                (25, "Ses Kaydı ve Podcast", "Ses kayıt aracı", "sirada"),
            ]),
            ("Dijital Vatandaşlık", [
                (26, "Dijital Etik", "—", "sirada"),
                (27, "Teknoloji Bağımlılığı", "—", "sirada"),
                (28, "Dijital Denge", "—", "sirada"),
                (29, "Dijital Vatandaşlık Sözleşmesi Hazırlama", "—", "sirada"),
            ]),
            ("Proje Süreci", [
                (30, "Benim Dijital Dünyam: Proje Fikri ve Planlama", "—", "sirada"),
                (31, "Proje Çalışması: Araç Seçimi ve İlk Taslaklar", "Canva / Book Creator", "sirada"),
                (32, "Proje Çalışması: Dijital İçerik Üretimi", "Kodsuz üretim araçları", "sirada"),
                (33, "Proje Çalışması: Test, Düzenleme ve Çıktı Alma", "—", "sirada"),
                (34, "Dijital Dünya Festivali ve Sunum", "—", "sirada"),
            ]),
        ],
    },
}

STATUS = {
    "hazir": ("Materyal hazır", "ok"),
    "anlatildi": ("Anlatıldı", "done"),
    "sirada": ("Sırada", "soon"),
    "eksik": ("Müfredat eklenecek", "miss"),
}

# ---------------------------------------------------------------- SVG PARCALARI

def jhook(t=26, h=170, wid=120, tip=70, color="#111"):
    """Basit J kanca: kalin siyah cizgi, sus yok."""
    return f'''<path d="M 40 20 L 40 {20+h} L {40+wid} {20+h} L {40+wid} {20+h-tip}"
      fill="none" stroke="{color}" stroke-width="{t}" stroke-linecap="square"/>'''

SVG = {}

SVG["kanca_kirik"] = f'''<svg viewBox="0 0 420 240" role="img" aria-label="Kırık kanca ve yere düşen çanta">
  <path d="M 50 20 L 50 150 L 120 150" fill="none" stroke="#111" stroke-width="24" stroke-linecap="square"/>
  <line x1="128" y1="128" x2="166" y2="96" stroke="#dc2626" stroke-width="9"/>
  <line x1="128" y1="172" x2="166" y2="204" stroke="#dc2626" stroke-width="9"/>
  <rect x="230" y="150" width="130" height="80" fill="none" stroke="#111" stroke-width="10"/>
  <path d="M 262 150 q 33 -40 66 0" fill="none" stroke="#111" stroke-width="8"/>
  <path d="M 150 60 q 60 40 80 80" fill="none" stroke="#16a34a" stroke-width="7" stroke-dasharray="14 10"/>
  <path d="M 222 132 l 14 16 l -20 6 z" fill="#16a34a"/>
</svg>'''

SVG["problem_cumlesi"] = '''<svg viewBox="0 0 460 240" role="img" aria-label="Problem cümlesinin üç parçası">
  <rect x="10" y="60" width="130" height="110" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="165" y="60" width="130" height="110" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="320" y="60" width="130" height="110" fill="none" stroke="#111" stroke-width="7"/>
  <text x="75" y="105" text-anchor="middle" font-size="24" font-weight="700" fill="#111">KİM</text>
  <text x="75" y="145" text-anchor="middle" font-size="20" fill="#111">öğrenci</text>
  <text x="230" y="105" text-anchor="middle" font-size="24" font-weight="700" fill="#111">NE</text>
  <text x="230" y="140" text-anchor="middle" font-size="20" fill="#111">çanta</text>
  <text x="230" y="163" text-anchor="middle" font-size="20" fill="#111">düşüyor</text>
  <text x="385" y="105" text-anchor="middle" font-size="24" font-weight="700" fill="#111">NEDEN</text>
  <text x="385" y="140" text-anchor="middle" font-size="20" fill="#111">kanca</text>
  <text x="385" y="163" text-anchor="middle" font-size="20" fill="#111">kırık</text>
  <path d="M 143 115 l 18 0" stroke="#111" stroke-width="6"/>
  <path d="M 161 108 l 10 7 l -10 7 z" fill="#111"/>
  <path d="M 298 115 l 18 0" stroke="#111" stroke-width="6"/>
  <path d="M 316 108 l 10 7 l -10 7 z" fill="#111"/>
</svg>'''

SVG["uc_fikir"] = '''<svg viewBox="0 0 460 240" role="img" aria-label="Üç fikir çizimi, biri daire içinde seçilmiş">
  <path d="M 40 30 L 40 150 L 95 150 L 95 118" fill="none" stroke="#111" stroke-width="12" stroke-linecap="square"/>
  <path d="M 190 30 L 190 150 L 255 150 L 255 100" fill="none" stroke="#111" stroke-width="20" stroke-linecap="square"/>
  <path d="M 350 30 L 350 150 L 405 150" fill="none" stroke="#111" stroke-width="12" stroke-linecap="square"/>
  <line x1="405" y1="150" x2="432" y2="124" stroke="#111" stroke-width="12"/>
  <circle cx="222" cy="95" r="88" fill="none" stroke="#dc2626" stroke-width="7"/>
  <text x="67" y="205" text-anchor="middle" font-size="22" fill="#111">1</text>
  <text x="222" y="212" text-anchor="middle" font-size="22" font-weight="700" fill="#dc2626">2 · seçilen</text>
  <text x="390" y="205" text-anchor="middle" font-size="22" fill="#111">3</text>
</svg>'''

SVG["eskiz"] = '''<svg viewBox="0 0 460 250" role="img" aria-label="Parça adları ve oklarla eskiz">
  <path d="M 120 30 L 120 190 L 250 190 L 250 120" fill="none" stroke="#111" stroke-width="26" stroke-linecap="square"/>
  <line x1="300" y1="60" x2="258" y2="128" stroke="#111" stroke-width="5"/>
  <path d="M 262 118 l -8 16 l 16 -2 z" fill="#111"/>
  <text x="308" y="56" font-size="22" font-weight="700" fill="#111">uç</text>
  <line x1="60" y1="90" x2="104" y2="90" stroke="#111" stroke-width="5"/>
  <path d="M 104 83 l 12 7 l -12 7 z" fill="#111"/>
  <text x="10" y="84" font-size="22" font-weight="700" fill="#111">kol</text>
  <circle cx="250" cy="160" r="54" fill="none" stroke="#dc2626" stroke-width="6"/>
  <text x="250" y="238" text-anchor="middle" font-size="20" fill="#dc2626">detay penceresi</text>
</svg>'''

SVG["asansor"] = '''<svg viewBox="0 0 470 200" role="img" aria-label="Asansör konuşmasının üç adımı">
  <rect x="8" y="40" width="135" height="110" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="168" y="40" width="135" height="110" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="328" y="40" width="135" height="110" fill="none" stroke="#111" stroke-width="7"/>
  <text x="75" y="82" text-anchor="middle" font-size="22" font-weight="700" fill="#111">1. Sorun</text>
  <text x="75" y="118" text-anchor="middle" font-size="19" fill="#111">çanta düşüyor</text>
  <text x="235" y="82" text-anchor="middle" font-size="22" font-weight="700" fill="#111">2. Çözüm</text>
  <text x="235" y="118" text-anchor="middle" font-size="19" fill="#111">kapaklı kanca</text>
  <text x="395" y="82" text-anchor="middle" font-size="22" font-weight="700" fill="#111">3. Neden iyi?</text>
  <text x="395" y="118" text-anchor="middle" font-size="19" fill="#111">kaymaz, kırılmaz</text>
  <path d="M 146 95 l 18 0" stroke="#16a34a" stroke-width="7"/>
  <path d="M 164 87 l 11 8 l -11 8 z" fill="#16a34a"/>
  <path d="M 306 95 l 18 0" stroke="#16a34a" stroke-width="7"/>
  <path d="M 324 87 l 11 8 l -11 8 z" fill="#16a34a"/>
</svg>'''

SVG["fikir_dosyasi"] = '''<svg viewBox="0 0 340 420" role="img" aria-label="A4 fikir dosyası düzeni">
  <rect x="10" y="10" width="320" height="400" fill="none" stroke="#111" stroke-width="6"/>
  <text x="28" y="48" font-size="19" fill="#111">Sorun: .............................</text>
  <line x1="10" y1="68" x2="330" y2="68" stroke="#111" stroke-width="4"/>
  <path d="M 50 95 L 50 150 L 78 150" fill="none" stroke="#111" stroke-width="8"/>
  <path d="M 150 95 L 150 150 L 184 150 L 184 132" fill="none" stroke="#111" stroke-width="13"/>
  <path d="M 262 95 L 262 150 L 290 150" fill="none" stroke="#111" stroke-width="8"/>
  <circle cx="167" cy="124" r="44" fill="none" stroke="#dc2626" stroke-width="5"/>
  <line x1="10" y1="196" x2="330" y2="196" stroke="#111" stroke-width="4"/>
  <path d="M 110 240 L 110 360 L 225 360 L 225 300" fill="none" stroke="#111" stroke-width="22" stroke-linecap="square"/>
  <line x1="268" y1="276" x2="233" y2="306" stroke="#111" stroke-width="4"/>
  <text x="274" y="272" font-size="17" font-weight="700" fill="#111">uç</text>
  <line x1="62" y1="300" x2="96" y2="300" stroke="#111" stroke-width="4"/>
  <text x="20" y="295" font-size="17" font-weight="700" fill="#111">kol</text>
</svg>'''

SVG["kanca_kur"] = '''<svg viewBox="0 0 440 230" role="img" aria-label="Üç kutudan J kanca kurma">
  <rect x="20" y="60" width="44" height="110" fill="none" stroke="#111" stroke-width="8"/>
  <rect x="20" y="170" width="100" height="44" fill="none" stroke="#111" stroke-width="8"/>
  <rect x="120" y="126" width="44" height="88" fill="none" stroke="#111" stroke-width="8"/>
  <path d="M 196 130 l 36 0" stroke="#16a34a" stroke-width="8"/>
  <path d="M 232 120 l 14 10 l -14 10 z" fill="#16a34a"/>
  <text x="214" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#16a34a">Group</text>
  <path d="M 290 40 L 290 180 L 400 180 L 400 128" fill="none" stroke="#111" stroke-width="26" stroke-linecap="square"/>
</svg>'''

# ---------------------------------------------------------------- OTURUM ICERIKLERI

SESSIONS = {}

SESSIONS["tasarim-10"] = {
    "course": "tasarim",
    "no": 10,
    "title": "İlk Mini Tasarım Projesi: Süper Kanca",
    "aim": "Küçük bir probleme empati, fikir üretme ve eskiz adımlarını "
           "kullanarak çözüm geliştirmek; çözümü kısa ve anlaşılır tanıtmak.",
    "tool": "Tinkercad",
    "backup": "İnternet ya da Tinkercad açılmazsa aynı üç bölüm A4 kâğıda çizilir; "
              "fikir dosyası elde tamamlanır.",
    "notebook": {
        "kazanim": "Küçük bir probleme empati, fikir üretme ve eskiz adımlarını "
                   "kullanarak çözüm geliştirir. Çözümünü kısa ve anlaşılır biçimde tanıtır.",
        "etkinlik": "Sıra kancası sorunu için fikir dosyası hazırlandı ve kısa sunumlar yapıldı.",
    },
    "slides": [
        {"kind": "acilis",
         "title": "Çantan hiç yerde ezildi mi?",
         "lead": "Sıramızın kancası kırık. Çantalar yere düşüyor, kirleniyor, eziliyor.",
         "question": "Çantan kancadan düşünce ya da kanca kırılınca ne oluyor?",
         "link": "Geçen derslerde fikrimizi çizmeyi öğrendik. Bugün baştan sona bir çözüm hazırlıyoruz.",
         "svg": SVG["kanca_kirik"]},

        {"kind": "kavram", "no": 1, "name": "Problem Cümlesi",
         "definition": "Sorunu kim yaşıyor, ne oluyor ve neden oluyor; üçünü tek cümlede söylemektir.",
         "examples": ["Öğrencinin çantası düşüyor, çünkü kanca kırık.",
                      "Kalemim masadan yuvarlanıyor, çünkü masa eğimli."],
         "ask": "Sınıfımızda böyle bir sorun daha var mı?",
         "svg": SVG["problem_cumlesi"]},

        {"kind": "kavram", "no": 2, "name": "Fikir Üret ve Seç",
         "definition": "Önce çok fikir bulursun, sonra içinden gerçekten yapılabilecek olanı seçersin.",
         "examples": ["Üç kanca fikri çiz, en sağlam olanı daire içine al.",
                      "Çok pahalı ya da çok zor olanı kenara koy."],
         "ask": "İki fikir arasında kalsan neye bakarak seçersin?",
         "svg": SVG["uc_fikir"]},

        {"kind": "kavram", "no": 3, "name": "Eskiz: Tasarım Dili",
         "definition": "Fikrini anlatan çizimdir; parçaların adı yazılır, oklarla gösterilir.",
         "examples": ["Kancanın ucunu okla gösterip 'uç' yaz.",
                      "Önemli yeri daire içine alıp büyük çiz."],
         "ask": "Çizimine bakan biri hangi parçayı anlamaz? Nasıl belli edersin?",
         "svg": SVG["eskiz"]},

        {"kind": "kavram", "no": 4, "name": "Asansör Konuşması",
         "definition": "Fikrini çok kısa ve net anlatan küçük konuşmadır: sorun, çözüm, neden işe yarar.",
         "examples": ["Çantalarımız yere düşüp kirleniyor. Ucu yukarı kıvrık, kapaklı bir kanca tasarladım. Kapak kapanınca çanta kayıp çıkamıyor.",
                      "Girişi soruyla yapabilirsin: 'Hiç çantan yerde ezildi mi?'"],
         "ask": "Birini ikna etmek için ilk ne söylersin?",
         "svg": SVG["asansor"]},

        {"kind": "gorev", "no": 1, "title": "Fikir Dosyam (A4 kâğıt)",
         "steps": ["Problem cümleni yaz.",
                   "Üç küçük fikir çiz.",
                   "Birini yuvarlak içine al.",
                   "Seçtiğin kancayı büyük çiz, parçalarını adlandır."],
         "svg": SVG["fikir_dosyasi"],
         "note": "Kâğıdı üçe böl: sorun, fikirler, seçilen tasarım."},

        {"kind": "gorev", "no": 2, "title": "Tinkercad'e Gir",
         "steps": ["tinkercad.com adresini aç.",
                   "“Log In” düğmesine tıkla.",
                   "“Students with a Class Code” seç.",
                   "Sınıf kodunu yaz.",
                   "“Join with Login Code” seç.",
                   "Giriş adını yaz.",
                   "Yeni bir 3D tasarım aç."],
         "svg": None,
         "note": "Takılırsan parmak kaldır, rastgele tıklama."},

        {"kind": "gorev", "no": 3, "title": "Kancanı Kur",
         "steps": ["“Box” şeklini zemine sürükle.",
                   "Küçük karelerden boyunu ayarla, üç parça yap.",
                   "Parçaları birbirine değdirip J harfi yap.",
                   "Hepsini seç, “Group” tıkla.",
                   "Kendi iyileştirmeni ekle: kapak, uzun uç ya da kalın kol."],
         "svg": SVG["kanca_kur"],
         "note": None},

        {"kind": "kontrol",
         "items": ["Problem cümlem kâğıtta yazılı.",
                   "Üç fikrim çizili, biri seçili.",
                   "Seçtiğim kancayı parça adlarıyla çizdim.",
                   "Tinkercad'de J kancamı kurdum ve gruplandırdım.",
                   "Kendi iyileştirmemi ekledim."],
         "extra": "Erken bitirdiysen: modeli döndürüp arkadan bak, eksik gördüğün yeri düzelt. "
                  "Sonra sıra arkadaşına asansör konuşmanı yap."},

        {"kind": "gunluk",
         "question": "Bugün tasarladığın kanca, kırılan kancadan neden daha iyi? Tek cümleyle söyle.",
         "closing": "Herkes sıra arkadaşına anlatır, tahtaya 3-4 gönüllü çıkar."},
    ],
    "teacher": [
        {"say": ["Bakın şu kancaya. Kırılmış. Çantanızı asacak yer yok.",
                 "Bugün bu sorunu çözen bir kanca tasarlayacağız, baştan sona.",
                 "Geçen hafta fikirlerimizi çizmeyi öğrendik; bugün o çizimi bir dosyaya dönüştürüyoruz."],
         "write": ["SÜPER KANCA", "Sorun → Fikir → Eskiz → Anlat"],
         "draw": ["1. Uzun dik çizgi çek.", "2. Altına kısa yatay çizgi ekle (L gibi).",
                  "3. Ucunu kırık göster: iki küçük kırmızı çentik."],
         "expect": ["“Çantam kirleniyor.” → Tam olarak bu, buna sorun diyoruz.",
                    "“Yeni kanca takarız.” → Olur, ama biz kendimiz tasarlayacağız.",
                    "Sessizlik olursa: “Çantanı nereye koyuyorsun şimdi?” diye sor."]},
        {"say": ["Sorunu anlatmanın bir yolu var: kim, ne, neden.",
                 "Üçü bir arada olmazsa karşıdaki anlamaz."],
         "write": ["KİM – NE – NEDEN", "Öğrencinin çantası düşüyor, çünkü kanca kırık."],
         "draw": ["1. Yan yana üç dikdörtgen çiz.", "2. İçlerine KİM, NE, NEDEN yaz.",
                  "3. Aralarına ok koy."],
         "expect": ["“Çanta düşüyor.” → İyi, ama kim ve neden eksik.",
                    "Tek kelimelik cevaplarda kalıbı tekrar okut."]},
        {"say": ["Tasarımcı tek fikirle yetinmez, önce çok fikir bulur.",
                 "Sonra içinden yapılabilecek olanı seçer."],
         "write": ["Çok fikir → Sonra seç", "Soru: Yapılabilir mi?"],
         "draw": ["1. Üç basit kanca çiz, kalınlıkları farklı olsun.",
                  "2. Ortadakini kırmızı daire içine al."],
         "expect": ["“Hepsi güzel.” → Birini seçmen gerek, hangisi daha sağlam?",
                    "“En havalı olan.” → Havalı yetmez, kullanışlı mı?"]},
        {"say": ["Çizim de bir dildir. Parçaların adını yazmazsan kimse anlamaz.",
                 "Önemli yeri büyütüp daire içine alırız, buna detay penceresi diyoruz."],
         "write": ["Parça adı + ok", "Detay penceresi"],
         "draw": ["1. Büyük bir J kanca çiz.", "2. Ucuna ok çek, yanına 'uç' yaz.",
                  "3. Ucun etrafına kırmızı daire çiz."],
         "expect": ["“Çizmeyi bilmiyorum.” → Güzel çizim istemiyorum, anlaşılır çizim istiyorum.",
                    "Boş kâğıt bekleyenlere kendi tahta çizimini kopyalat."]},
        {"say": ["Fikrini bir dakikada anlatman gerekse ne derdin?",
                 "Üç adım: sorun, çözüm, neden işe yarar.",
                 "Ben bir örnek yapayım, sonra siz sıra arkadaşınıza yapacaksınız."],
         "write": ["1. Sorun  2. Çözüm  3. Neden iyi?"],
         "draw": ["1. Üç kutu çiz.", "2. Kutuların arasına yeşil ok koy.",
                  "3. İçlerine sırayla 1, 2, 3 yaz."],
         "expect": ["Uzun anlatanı “üç cümle” diye durdur.",
                    "“Utanıyorum.” → Tahtaya değil, sıra arkadaşına anlatacaksın."]},
        {"say": ["Şimdi kâğıdı alın. Dört adım var, tahtada yazılı.",
                 "Çizim güzel olmasın, anlaşılır olsun."],
         "write": ["1. Problem cümlesi", "2. Üç fikir", "3. Birini seç", "4. Büyük çiz + parça adları"],
         "draw": ["1. A4'ü üçe bölen iki yatay çizgi çiz.",
                  "2. Üst bölüme 'Sorun', ortaya 'Fikirler', alta 'Seçilen' yaz."],
         "expect": ["“Bitti” diyen 2 dakikada bitirdiyse parça adlarını sor.",
                    "Hiç başlamayana kendi sorununu söylet, sen yaz."]},
        {"say": ["Bilgisayarları açın. Önce ben ekranda göstereceğim, sonra siz yapacaksınız.",
                 "Sınıf kodunu ve giriş adını ben vereceğim, kendi e-postanızla hesap açmıyoruz."],
         "write": ["tinkercad.com", "Students with a Class Code"],
         "draw": ["Kutu çiz, içine 'Sınıf kodu: ....' ve 'Giriş adım: ....' yaz."],
         "expect": ["Giriş adı kabul edilmezse: büyük/küçük harfe bak, baştaki İ harfi sorun çıkarabiliyor.",
                    "Oturum düşerse kodu yeniden girdir."]},
        {"say": ["Üç kutuyla J harfi yapacağız, hepsi bu.",
                 "Sonra Group'a basıp tek parça haline getireceğiz."],
         "write": ["Box → boyut → J → Group"],
         "draw": ["1. Dik duran bir dikdörtgen çiz.", "2. Altına yatay bir dikdörtgen ekle.",
                  "3. Sağ uca kısa bir dikdörtgen daha ekle."],
         "expect": ["Parçalar havada kalırsa: zemine indir, yükseklik oku sıfır olsun.",
                    "Group çalışmazsa hepsinin seçili olduğunu kontrol ettir."]},
        {"say": ["Listeye bakın, beş madde. Hepsini yapabildiniz mi?",
                 "Erken bitirenler modeli döndürüp arkadan baksın."],
         "write": ["Kontrol listesi: 5 madde"],
         "draw": ["Beş kare çiz, yanlarına kısa çizgi."],
         "expect": ["“Hepsi tamam” diyene modeli göstertip bir maddeyi sor."]},
        {"say": ["Son soru: tasarladığın kanca kırılandan neden daha iyi?",
                 "Önce sıra arkadaşına anlat, sonra 3-4 kişi tahtaya çıkar.",
                 "Kapanışta Kahoot oynayacağız."],
         "write": ["Benim kancam daha iyi, çünkü ..."],
         "draw": ["Tahtaya cümlenin başını yaz, boşluğu öğrenciler doldursun."],
         "expect": ["“Daha güzel.” → Güzellik dışında bir sebep bul.",
                    "“Kırılmaz.” → Neden kırılmaz, neresini kalınlaştırdın?"]},
    ],
    "mistakes": [
        "Problem cümlesinde 'neden' kısmı atlanıyor; cümle 'çanta düşüyor'da kalıyor.",
        "Üç fikir çizmek yerine tek fikre kilitleniyorlar, sonra seçim adımı boş geçiyor.",
        "Eskizde parça adları yazılmıyor; çizim kendi başına anlaşılmaz kalıyor.",
    ],
    "stuck": [
        "Tinkercad giriş adı: baştaki İ harfi kabul edilmeyebiliyor (İlker, İnci Beril, İlayda). Sorun olursa kodu sen gir.",
        "Parçalar zemine oturmazsa yükseklik değeri sıfırlanmalı, yoksa kanca havada duruyor.",
        "Group düğmesi tüm parçalar seçili değilken birleştirmiyor.",
        "Oturum zaman aşımına düşerse sınıf kodu yeniden girilmeli.",
    ],
    "kahoot": {
        "title": "Oturum 10 - Süper Kanca",
        "count": 8,
        "notes": ["Şık sırası kaydederken karıştı; 1. ve 5. soruda doğru şıkkı sürükleyip "
                  "yerini kontrol et.",
                  "Soru görselleri otomatik seçildi, derse girmeden önce bir kez gözden geçir.",
                  "Öğrenciler hesap açmaz; oyun kodu ve takma adla katılır.",
                  "Kahoot hesabındaki bu adlı sınavı aç, siteye bağlantı koymadım."],
    },
}

# ---------------------------------------------------------------- DIJITAL 10 SVG

SVG["tuzak_pencere"] = '''<svg viewBox="0 0 440 250" role="img" aria-label="Sahte ödül penceresi">
  <rect x="20" y="20" width="400" height="200" fill="none" stroke="#111" stroke-width="9"/>
  <line x1="20" y1="66" x2="420" y2="66" stroke="#111" stroke-width="9"/>
  <line x1="384" y1="31" x2="408" y2="55" stroke="#dc2626" stroke-width="8"/>
  <line x1="408" y1="31" x2="384" y2="55" stroke="#dc2626" stroke-width="8"/>
  <text x="212" y="112" text-anchor="middle" font-size="27" font-weight="700" fill="#111">TEBRİKLER!</text>
  <text x="212" y="146" text-anchor="middle" font-size="23" fill="#111">iPhone kazandın!</text>
  <rect x="135" y="162" width="155" height="42" fill="none" stroke="#dc2626" stroke-width="7"/>
  <text x="212" y="190" text-anchor="middle" font-size="21" font-weight="700" fill="#dc2626">HEMEN TIKLA</text>
</svg>'''

SVG["uc_ipucu"] = '''<svg viewBox="0 0 470 170" role="img" aria-label="Tuzağın üç ipucu">
  <rect x="8" y="30" width="140" height="105" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="165" y="30" width="140" height="105" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="322" y="30" width="140" height="105" fill="none" stroke="#111" stroke-width="7"/>
  <text x="78" y="78" text-anchor="middle" font-size="24" font-weight="700" fill="#111">ACELE</text>
  <text x="78" y="110" text-anchor="middle" font-size="18" fill="#111">son 10 saniye</text>
  <text x="235" y="78" text-anchor="middle" font-size="24" font-weight="700" fill="#111">BEDAVA</text>
  <text x="235" y="110" text-anchor="middle" font-size="18" fill="#111">karşılıksız ödül</text>
  <text x="392" y="78" text-anchor="middle" font-size="24" font-weight="700" fill="#111">BİLGİ</text>
  <text x="392" y="110" text-anchor="middle" font-size="18" fill="#111">adın, adresin</text>
</svg>'''

SVG["guvenli_arama"] = '''<svg viewBox="0 0 450 200" role="img" aria-label="Kapalı ve açık arama karşılaştırması">
  <rect x="20" y="25" width="330" height="48" fill="none" stroke="#111" stroke-width="6"/>
  <text x="38" y="58" font-size="24" fill="#111">oyun</text>
  <line x1="372" y1="34" x2="404" y2="66" stroke="#dc2626" stroke-width="8"/>
  <line x1="404" y1="34" x2="372" y2="66" stroke="#dc2626" stroke-width="8"/>
  <rect x="20" y="120" width="330" height="48" fill="none" stroke="#111" stroke-width="6"/>
  <text x="38" y="153" font-size="24" fill="#111">4. sınıf matematik oyunu</text>
  <path d="M 372 146 l 12 14 l 26 -32" fill="none" stroke="#16a34a" stroke-width="9" stroke-linecap="round"/>
</svg>'''

SVG["guvenli_indirme"] = '''<svg viewBox="0 0 460 200" role="img" aria-label="Reklam düğmesi ve resmi site">
  <rect x="15" y="40" width="195" height="72" fill="none" stroke="#dc2626" stroke-width="9"/>
  <text x="112" y="86" text-anchor="middle" font-size="26" font-weight="700" fill="#dc2626">HEMEN İNDİR</text>
  <text x="112" y="140" text-anchor="middle" font-size="19" fill="#111">reklam olabilir</text>
  <line x1="60" y1="162" x2="164" y2="162" stroke="#dc2626" stroke-width="5"/>
  <rect x="250" y="40" width="195" height="72" fill="none" stroke="#111" stroke-width="7"/>
  <text x="347" y="84" text-anchor="middle" font-size="19" fill="#111">resmi sitesi</text>
  <text x="347" y="140" text-anchor="middle" font-size="19" fill="#111">önce büyüğüne sor</text>
  <path d="M 300 158 l 12 14 l 26 -32" fill="none" stroke="#16a34a" stroke-width="8" stroke-linecap="round"/>
</svg>'''

SVG["kask"] = '''<svg viewBox="0 0 420 200" role="img" aria-label="Kask benzetmesi">
  <path d="M 60 150 a 75 75 0 0 1 150 0 z" fill="none" stroke="#111" stroke-width="10"/>
  <line x1="60" y1="150" x2="210" y2="150" stroke="#111" stroke-width="10"/>
  <line x1="135" y1="76" x2="135" y2="150" stroke="#111" stroke-width="7"/>
  <text x="268" y="100" font-size="38" font-weight="700" fill="#111">=</text>
  <text x="330" y="88" text-anchor="middle" font-size="21" font-weight="700" fill="#111">virüs</text>
  <text x="330" y="118" text-anchor="middle" font-size="21" font-weight="700" fill="#111">koruma</text>
  <text x="210" y="190" text-anchor="middle" font-size="19" fill="#111">Korur, ama dikkat yine şart.</text>
</svg>'''

# ---------------------------------------------------------------- DIJITAL 10

SESSIONS["dijital-10"] = {
    "course": "dijital",
    "no": 10,
    "title": "Güvenli İnternet Uygulamaları",
    "aim": "Güvenli internet kullanım kurallarını laboratuvar ortamında uygulamak: "
           "aldatıcı pencereyi tanımak, açık ifadelerle aramak, dosyayı güvenilir "
           "kaynaktan indirmek.",
    "tool": "Google Interland (Gerçeklik Nehri)",
    "backup": "Interland açılmaz ya da yavaşsa öğretmen kendi ekranından açar, "
              "sorular sınıfça cevaplanır.",
    "video": "assets/dijital-10-video.mp4",
    "video_note": "45 saniye, sessiz, altyazılı. Altyazıları sen ya da gönüllü bir "
                  "öğrenci sesli okur.",
    "notebook": {
        "kazanim": "Aldatıcı pencereleri tanır, açık ifadelerle arama yapar ve "
                   "dosyaları güvenilir kaynaktan indirir.",
        "etkinlik": "Tuzak pencere örnekleri incelendi, güvenli arama ve indirme "
                    "uygulandı, Interland'de Gerçeklik Nehri oynandı.",
    },
    "slides": [
        {"kind": "acilis",
         "title": "Ekranda bu çıktı. Sen ne yaparsın?",
         "lead": "Oyun oynarken birden bir kutu açılıyor: ödül kazandın, hemen tıkla.",
         "question": "Hiç çekilişe katılmadan ödül kazanılır mı?",
         "link": "Geçen haftalarda şifremizi ve kişisel bilgimizi korumayı öğrendik. Bugün bunları bilgisayar başında uyguluyoruz.",
         "svg": SVG["tuzak_pencere"]},

        {"kind": "kavram", "no": 1, "name": "Tuzak Pencere",
         "definition": "Seni kandırıp tıklatmak isteyen sahte penceredir.",
         "examples": ["Üç ipucu: acele ettirir, bedava der, bilgini ister.",
                      "Düğmelerine basma → sekmeyi kapat (Ctrl + W) → büyüğüne söyle."],
         "ask": "Sokakta bir yabancı “Gel, bedava telefon!” dese gider misin?",
         "svg": SVG["uc_ipucu"]},

        {"kind": "kavram", "no": 2, "name": "Güvenli Arama",
         "definition": "Ne istediğini açık yazarsan doğru sonuç gelir.",
         "examples": ["“oyun” yazarsan kafan karışır; “4. sınıf matematik oyunu” yazarsan bulursun.",
                      "Tıklamadan önce adresi oku. “Sponsorlu” yazan reklamdır."],
         "ask": "Gezegen ödevi için arama kutusuna ne yazarsın?",
         "svg": SVG["guvenli_arama"]},

        {"kind": "kavram", "no": 3, "name": "Güvenli İndirme",
         "definition": "Programı kendi resmi sitesinden alırız, önce büyüğe sorarız.",
         "examples": ["Kocaman, yanıp sönen indir düğmesi reklam olabilir.",
                      "Ekmeği fırından alırız, yoldan bulduğumuzu yemeyiz."],
         "ask": "İki İNDİR düğmesi var; hemen kocaman olana mı basarsın?",
         "svg": SVG["guvenli_indirme"]},

        {"kind": "kavram", "no": 4, "name": "Virüs Koruma Programı",
         "definition": "Bilgisayara zarar veren programları yakalamaya çalışan bekçidir.",
         "examples": ["Bisiklet kaskı gibi: korur, ama her tehlikeyi durduramaz.",
                      "Kask varken de yola bakarız."],
         "ask": "Kask takan biri gözü kapalı bisiklet sürebilir mi?",
         "svg": SVG["kask"]},

        {"kind": "video",
         "title": "Dur, Düşün, Sor!",
         "note": "Videoyu izlerken tuzağın ipuçlarını say.",
         "ask": "Ela hangi üç ipucunu fark etti?"},

        {"kind": "gorev", "no": 1, "title": "Tuzak mı, güvenli mi?",
         "steps": ["“Telefon kazandın! Adresini yaz.”",
                   "Öğretmenin açtığı ders sitesi.",
                   "“Bilgisayarında 99 virüs var! HEMEN TIKLA”",
                   "scratch.mit.edu adresindeki indirme sayfası."],
         "svg": None,
         "note": "Parmak kaldır ve ipucunu söyle."},

        {"kind": "gorev", "no": 2, "title": "Güvenli Arama Yap",
         "steps": ["Tarayıcıyı öğretmeninle birlikte aç.",
                   "Arama kutusuna yaz: TÜBİTAK gezegenler",
                   "“Sponsorlu” yazanları geç.",
                   "Adresi oku: içinde tubitak.gov.tr var mı?",
                   "Sayfadan bir gezegen bilgisi bul."],
         "svg": None,
         "note": None},

        {"kind": "gorev", "no": 3, "title": "Interland · Gerçeklik Nehri",
         "steps": ["Adresi aç: beinternetawesome.withgoogle.com/tr_all/interland",
                   "Gerçeklik Nehri'ni seç.",
                   "Gerçek adını değil, takma ad yaz.",
                   "Soruyu oku, düşün, sonra seç.",
                   "Karşıya geçince parmak kaldır."],
         "svg": None,
         "note": "Güvenli indirmeyi yalnızca öğretmen kendi ekranında gösterir; "
                 "öğrenci bilgisayarına dosya indirilmez."},

        {"kind": "kontrol",
         "items": ["Tuzak pencerenin üç ipucunu sayabiliyorum.",
                   "Açık ifadeyle arama yaptım.",
                   "Adresi okuyup “Sponsorlu” olanı geçtim.",
                   "Interland'de Gerçeklik Nehri'ni bitirdim."],
         "extra": "Erken bitirdiysen: kâğıda uydurma bir tuzak mesajı yaz, "
                  "içindeki 2 ipucunu daire içine al. Bunu bilgisayardan kimseye gönderme."},

        {"kind": "gunluk",
         "question": "Bugün dijital dünyada ne öğrendim? “Bundan sonra internette … yapacağım.”",
         "closing": "Özet: DUR — hemen tıklama. DÜŞÜN — ipucu var mı, adres doğru mu? SOR — büyüğüne söyle."},
    ],
    "teacher": [
        {"say": ["Oyun oynarken birden şöyle bir kutu açılıyor: tebrikler, telefon kazandın.",
                 "Bugün bu kutuların ne olduğunu ve ne yapmamız gerektiğini öğreneceğiz.",
                 "Geçen haftalarda şifremizi ve kişisel bilgimizi korumayı konuştuk; bugün bilgisayar başında uyguluyoruz."],
         "write": ["GÜVENLİ İNTERNET", "DUR → DÜŞÜN → SOR"],
         "draw": ["Büyük bir dikdörtgen çiz (pencere).",
                  "Üst kenarına ince bir şerit ve sağ köşesine çarpı koy.",
                  "İçine küçük bir düğme çiz, üstüne TIKLA yaz."],
         "expect": ["“Tıklarım.” → Dur bakalım, tıklayınca ne olabilir?",
                    "“Sahtedir.” → Nereden anladın, hangi ipucu ele veriyor?"]},
        {"say": ["Ekranda bir anda hediye kazandığını söyleyen bir kutu çıkarsa dur.",
                 "Üç ipucu var: acele ettirir, bedava der, bilgini ister.",
                 "Basma, sekmeyi kapat, büyüğüne söyle."],
         "write": ["Acele + Bedava + Bilgi", "Basma → Kapat → Söyle"],
         "draw": ["Yan yana üç kutu çiz.",
                  "İçlerine ACELE, BEDAVA, BİLGİ yaz."],
         "expect": ["“Hayır, kandırmaca olabilir.” → Tam olarak bu.",
                    "Yanlış cevaba: “Gerçek olsaydı neden bu kadar acele ettirsin? Neden adresini istesin?”"]},
        {"say": ["Kütüphaneciye yalnız “kitap” dersek ne vereceğini bilemez.",
                 "Aramada da ne istediğimizi açık yazarız.",
                 "Sonra adresi okuruz; “Sponsorlu” yazan reklamdır."],
         "write": ["Açık yaz", "Adresi oku", "Sponsorlu = reklam"],
         "draw": ["Üst üste iki arama kutusu çiz.",
                  "Üsttekine “oyun” yaz, yanına kırmızı çarpı koy.",
                  "Alttakine “4. sınıf matematik oyunu” yaz, yanına yeşil tik koy."],
         "expect": ["Beklenen: “4. sınıf gezegenler”, “TÜBİTAK gezegenler” gibi açık ifadeler.",
                    "Yanlış cevaba: iki aramayı yan yana yapıp sonuçları karşılaştır."]},
        {"say": ["Ekmeği fırından alırız, yoldan bulduğumuzu yemeyiz.",
                 "Programı da kendi resmi sitesinden alırız.",
                 "Önce büyüğe sorulur, sonra indirilir."],
         "write": ["Sor → Resmi site → İndir"],
         "draw": ["İki düğme çiz: soldaki kocaman, sağdaki normal.",
                  "Soldakinin altına “reklam olabilir” yaz.",
                  "Sağdakinin altına yeşil tik koy."],
         "expect": ["Beklenen: “Hayır; adresi okur, büyüğüme sorarım.”",
                    "Yanlış cevaba: “En büyük düğme en doğru düğme değildir, reklam olabilir.”"]},
        {"say": ["Virüs koruma, zararlı programları yakalamaya çalışan bekçidir.",
                 "Kask gibi korur ama her tehlikeyi durduramaz.",
                 "İstersen Başlat menüsünden “Windows Güvenliği”ni açıp gösterebilirsin."],
         "write": ["Virüs koruma = kask", "Korur, ama dikkat şart"],
         "draw": ["Yarım daire çiz (kask).", "Altına düz çizgi çek.",
                  "Yanına eşittir işareti ve “virüs koruma” yaz."],
         "expect": ["Beklenen: “Hayır, dikkat de gerekir.”",
                    "Yanlış cevaba: “Kask düşmeyi engeller mi, yoksa zararı mı azaltır?”"]},
        {"say": ["Şimdi 45 saniyelik kısa bir video izleyeceğiz. Sesi yok, yazıları okuyacağız.",
                 "İzlerken tuzağın ipuçlarını sayın."],
         "write": ["Kaç ipucu gördün?"],
         "draw": ["Tahtaya 1, 2, 3 yaz; öğrenciler söyledikçe karşısına yaz."],
         "expect": ["Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
                    "Sonunda sor: “Ela hangi üç ipucunu fark etti?”"]},
        {"say": ["Dört örnek göstereceğim. Her biri için tuzak mı güvenli mi diyeceksiniz.",
                 "Sadece cevap değil, hangi ipucundan anladığınızı da söyleyin."],
         "write": ["A – B – C – D", "Tuzak mı? Güvenli mi?"],
         "draw": ["Tahtayı ikiye böl: TUZAK / GÜVENLİ. Cevaplar geldikçe harfleri yerleştir."],
         "expect": ["A tuzak (adres istiyor), B güvenli (öğretmen açtı), C tuzak (korkutup acele ettiriyor).",
                    "D resmi adres; yine de indirmeden önce büyüğe sorulur."]},
        {"say": ["Bilgisayarları açın. Önce ben göstereceğim, sonra siz adım adım yapacaksınız.",
                 "Gerçek kişisel bilgi yazmıyoruz."],
         "write": ["TÜBİTAK gezegenler", "tubitak.gov.tr"],
         "draw": ["Arama kutusu çiz, içine aranacak ifadeyi yaz."],
         "expect": ["Dersten önce google.com/safesearch adresinden “Filtrele” seçili mi bak.",
                    "Aynı aramayı kendin bir kez yapıp sonuçları kontrol et."]},
        {"say": ["Şimdi Interland'de Gerçeklik Nehri'ni oynayacağız.",
                 "Takma adla giriyoruz, gerçek adınızı yazmıyoruz."],
         "write": ["Takma ad kullan"],
         "draw": ["Tahtaya adresi yaz, harf harf okut."],
         "expect": ["Açılmaz ya da yavaşsa kendi ekranından açıp sınıfça cevaplayın.",
                    "Okuma hızı farklıysa ikili eşleştir.",
                    "Beklenmedik pencere çıkarsa: “Elini fareden çek, parmak kaldır.” Ctrl + W ile sen kapat."]},
        {"say": ["Listeye bakalım, dört madde. Hepsini yapabildiniz mi?",
                 "Erken bitirenlere kâğıt görevi var."],
         "write": ["Kontrol listesi: 4 madde"],
         "draw": ["Dört kare çiz, yanlarına kısa çizgi."],
         "expect": ["“Hepsi tamam” diyene bir maddeyi gösterterek sor."]},
        {"say": ["Üç kelimeyi birlikte söyleyelim: Dur, Düşün, Sor.",
                 "Defterinize bugünün cümlesini yazın: “Bundan sonra internette … yapacağım.”",
                 "Kapanışta Kahoot oynayacağız."],
         "write": ["DUR · DÜŞÜN · SOR", "Bundan sonra internette ..."],
         "draw": ["Üç kelimeyi alt alta büyük yaz, aralarına ok koy."],
         "expect": ["“Tıklamayacağım.” → Peki ne yapacaksın, kime söyleyeceksin?",
                    "“Dikkatli olacağım.” → Dikkatli olmak tam olarak ne yapmak?"]},
    ],
    "mistakes": [
        "“Bedava yazıyorsa bedavadır.” Karşılığında bilgimiz istenebilir ya da zararlı program gelebilir; her ücretsiz şey tuzak değildir, kaynağına bakarız.",
        "“Virüs programı varsa her yere tıklayabilirim.” Kask örneğiyle düzeltilir.",
        "“En üstteki sonuç en doğrusudur.” En üstte reklam olabilir; adres okutulur.",
    ],
    "stuck": [
        "Dersten önce google.com/safesearch adresinde Güvenli Arama için “Filtrele” seçili mi kontrol et.",
        "“TÜBİTAK gezegenler” aramasını önceden kendin yapıp sonuçlara bak.",
        "Interland'de Gerçeklik Nehri'ni bir kez dene; açılmazsa kendi ekranından oynatırsın.",
        "scratch.mit.edu/download sayfasının açıldığını doğrula; öğrenci bilgisayarına dosya indirilmez.",
        "Gerçek tuzak sitesine girilmez, gerçek kişisel bilgi yazılmaz.",
    ],
    "kahoot": {
        "title": "Oturum 10 - Güvenli İnternet",
        "count": 5,
        "notes": ["Cevaplar: 1) Sekmeyi kapatıp büyüğüme söylerim — tıklamak tuzağı başlatabilir.",
                  "2) “Acele et, son 10 saniye!” — acele ettirmek düşünmemizi engeller.",
                  "3) “4. sınıf için gezegenler” — açık arama uygun sonuç getirir.",
                  "4) Büyüğüne sorup resmi sitesinden indirmek — kaynağı bellidir.",
                  "5) Kask — korur ama dikkati bırakmayız.",
                  "Öğrenciler hesap açmaz; PIN ve takma adla katılır.",
                  "Kahoot bağlantısını öğretmen panelinden kendin ekle, siteye gömmedim."],
    },
}

# ---------------------------------------------------------------- OTURUM 11 SVG

SVG["maket"] = '''<svg viewBox="0 0 460 230" role="img" aria-label="Gerçek bina ve küçük maketi">
  <rect x="25" y="25" width="120" height="175" fill="none" stroke="#111" stroke-width="9"/>
  <line x1="25" y1="75" x2="145" y2="75" stroke="#111" stroke-width="5"/>
  <line x1="25" y1="125" x2="145" y2="125" stroke="#111" stroke-width="5"/>
  <line x1="25" y1="165" x2="145" y2="165" stroke="#111" stroke-width="5"/>
  <text x="85" y="222" text-anchor="middle" font-size="20" fill="#111">gerçek bina</text>
  <path d="M 185 115 l 44 0" stroke="#111" stroke-width="7"/>
  <path d="M 229 105 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="300" y="135" width="52" height="65" fill="none" stroke="#111" stroke-width="7"/>
  <line x1="300" y1="158" x2="352" y2="158" stroke="#111" stroke-width="4"/>
  <line x1="300" y1="180" x2="352" y2="180" stroke="#111" stroke-width="4"/>
  <line x1="265" y1="200" x2="400" y2="200" stroke="#111" stroke-width="6"/>
  <text x="332" y="222" text-anchor="middle" font-size="20" fill="#111">maket</text>
</svg>'''

SVG["prototip"] = '''<svg viewBox="0 0 470 200" role="img" aria-label="Kaba ilk örnekten düzgün ürüne">
  <rect x="25" y="45" width="115" height="105" fill="none" stroke="#111" stroke-width="9"/>
  <line x1="35" y1="60" x2="128" y2="52" stroke="#111" stroke-width="4"/>
  <line x1="33" y1="140" x2="130" y2="132" stroke="#111" stroke-width="4"/>
  <text x="82" y="182" text-anchor="middle" font-size="20" fill="#111">ilk örnek</text>
  <path d="M 175 95 l 105 0" stroke="#16a34a" stroke-width="8"/>
  <path d="M 280 83 l 16 12 l -16 12 z" fill="#16a34a"/>
  <text x="228" y="72" text-anchor="middle" font-size="19" fill="#16a34a">dene, düzelt</text>
  <rect x="330" y="45" width="115" height="105" rx="10" fill="none" stroke="#111" stroke-width="9"/>
  <circle cx="387" cy="97" r="22" fill="none" stroke="#111" stroke-width="6"/>
  <text x="387" y="182" text-anchor="middle" font-size="20" fill="#111">ürün</text>
</svg>'''

SVG["dusuk_sadakat"] = '''<svg viewBox="0 0 460 215" role="img" aria-label="Kaba model ile ayrıntılı model karşılaştırması">
  <path d="M 45 40 L 45 150 L 125 150" fill="none" stroke="#111" stroke-width="14" stroke-linecap="square"/>
  <text x="90" y="186" text-anchor="middle" font-size="21" font-weight="700" fill="#111">2 dakika</text>
  <text x="90" y="210" text-anchor="middle" font-size="18" fill="#111">düşük sadakat</text>
  <line x1="230" y1="30" x2="230" y2="200" stroke="#111" stroke-width="3" stroke-dasharray="10 8"/>
  <path d="M 320 40 L 320 150 L 410 150 L 410 112" fill="none" stroke="#111" stroke-width="20" stroke-linecap="square"/>
  <line x1="300" y1="70" x2="338" y2="70" stroke="#111" stroke-width="4"/>
  <line x1="300" y1="100" x2="338" y2="100" stroke="#111" stroke-width="4"/>
  <circle cx="404" cy="124" r="16" fill="none" stroke="#dc2626" stroke-width="5"/>
  <text x="365" y="186" text-anchor="middle" font-size="21" font-weight="700" fill="#111">2 saat</text>
  <text x="365" y="210" text-anchor="middle" font-size="18" fill="#111">yüksek sadakat</text>
</svg>'''

SVG["hizli_yanil"] = '''<svg viewBox="0 0 460 210" role="img" aria-label="Kâğıtta hata ucuz, fabrikada pahalı">
  <rect x="25" y="35" width="90" height="70" fill="none" stroke="#111" stroke-width="6"/>
  <text x="70" y="78" text-anchor="middle" font-size="19" fill="#111">kâğıt</text>
  <path d="M 128 70 l 36 0" stroke="#111" stroke-width="6"/>
  <path d="M 164 61 l 13 9 l -13 9 z" fill="#111"/>
  <path d="M 190 45 l 12 60 l 46 0 l 12 -60 z" fill="none" stroke="#111" stroke-width="6"/>
  <text x="130" y="135" text-anchor="middle" font-size="20" font-weight="700" fill="#16a34a">ucuz hata</text>
  <rect x="285" y="35" width="90" height="70" fill="none" stroke="#111" stroke-width="6"/>
  <text x="330" y="70" text-anchor="middle" font-size="17" fill="#111">fabrika</text>
  <text x="330" y="92" text-anchor="middle" font-size="17" fill="#111">1000 adet</text>
  <path d="M 388 70 l 24 0" stroke="#111" stroke-width="6"/>
  <path d="M 412 61 l 13 9 l -13 9 z" fill="#111"/>
  <text x="330" y="135" text-anchor="middle" font-size="20" font-weight="700" fill="#dc2626">pahalı hata</text>
  <text x="230" y="186" text-anchor="middle" font-size="21" font-weight="700" fill="#111">Hatayı erken bul.</text>
</svg>'''

SVG["kagit_model"] = '''<svg viewBox="0 0 460 190" role="img" aria-label="A4 kâğıdı katlayıp yırtarak model">
  <rect x="20" y="30" width="80" height="110" fill="none" stroke="#111" stroke-width="6"/>
  <text x="60" y="170" text-anchor="middle" font-size="18" fill="#111">1. düz A4</text>
  <path d="M 120 85 l 26 0" stroke="#16a34a" stroke-width="6"/><path d="M 146 77 l 11 8 l -11 8 z" fill="#16a34a"/>
  <rect x="172" y="30" width="80" height="110" fill="none" stroke="#111" stroke-width="6"/>
  <line x1="212" y1="30" x2="212" y2="140" stroke="#111" stroke-width="4" stroke-dasharray="9 7"/>
  <text x="212" y="170" text-anchor="middle" font-size="18" fill="#111">2. katla</text>
  <path d="M 272 85 l 26 0" stroke="#16a34a" stroke-width="6"/><path d="M 298 77 l 11 8 l -11 8 z" fill="#16a34a"/>
  <path d="M 345 30 L 345 120 L 420 120" fill="none" stroke="#111" stroke-width="18" stroke-linecap="square"/>
  <text x="382" y="170" text-anchor="middle" font-size="18" fill="#111">3. yırt, bük</text>
</svg>'''

SVG["yz_kutu"] = '''<svg viewBox="0 0 470 200" role="img" aria-label="Resimler kutuya girer, tahmin çıkar">
  <rect x="18" y="45" width="62" height="46" fill="none" stroke="#111" stroke-width="5"/>
  <rect x="28" y="62" width="62" height="46" fill="none" stroke="#111" stroke-width="5"/>
  <rect x="38" y="79" width="62" height="46" fill="none" stroke="#111" stroke-width="5"/>
  <text x="62" y="158" text-anchor="middle" font-size="19" fill="#111">örnekler</text>
  <path d="M 118 88 l 36 0" stroke="#111" stroke-width="7"/><path d="M 154 78 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="182" y="38" width="118" height="100" fill="none" stroke="#111" stroke-width="9"/>
  <text x="241" y="82" text-anchor="middle" font-size="20" font-weight="700" fill="#111">YAPAY</text>
  <text x="241" y="108" text-anchor="middle" font-size="20" font-weight="700" fill="#111">ZEKÂ</text>
  <path d="M 318 88 l 36 0" stroke="#111" stroke-width="7"/><path d="M 354 78 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="378" y="62" width="80" height="52" fill="none" stroke="#111" stroke-width="6"/>
  <text x="418" y="96" text-anchor="middle" font-size="22" font-weight="700" fill="#111">kedi</text>
  <text x="418" y="158" text-anchor="middle" font-size="19" fill="#111">tahmin</text>
</svg>'''

SVG["veri"] = '''<svg viewBox="0 0 440 190" role="img" aria-label="Az örnek ve çok örnek">
  <rect x="30" y="80" width="70" height="52" fill="none" stroke="#111" stroke-width="5"/>
  <rect x="40" y="68" width="70" height="52" fill="none" stroke="#111" stroke-width="5"/>
  <text x="75" y="165" text-anchor="middle" font-size="20" fill="#111">2 örnek</text>
  <text x="75" y="50" text-anchor="middle" font-size="22" font-weight="700" fill="#dc2626">zor</text>
  <line x1="215" y1="30" x2="215" y2="150" stroke="#111" stroke-width="3" stroke-dasharray="9 7"/>
  <g stroke="#111" stroke-width="4" fill="none">
    <rect x="265" y="100" width="56" height="40"/><rect x="275" y="90" width="56" height="40"/>
    <rect x="285" y="80" width="56" height="40"/><rect x="295" y="70" width="56" height="40"/>
    <rect x="305" y="60" width="56" height="40"/><rect x="315" y="50" width="56" height="40"/>
  </g>
  <text x="330" y="165" text-anchor="middle" font-size="20" fill="#111">binlerce örnek</text>
  <text x="330" y="36" text-anchor="middle" font-size="22" font-weight="700" fill="#16a34a">kolay</text>
</svg>'''

SVG["ogrenme"] = '''<svg viewBox="0 0 450 215" role="img" aria-label="Kedi ve köpek sütunları, ortak özellikler">
  <text x="112" y="38" text-anchor="middle" font-size="24" font-weight="700" fill="#111">KEDİ</text>
  <text x="338" y="38" text-anchor="middle" font-size="24" font-weight="700" fill="#111">KÖPEK</text>
  <line x1="225" y1="20" x2="225" y2="200" stroke="#111" stroke-width="4"/>
  <line x1="20" y1="52" x2="430" y2="52" stroke="#111" stroke-width="4"/>
  <text x="112" y="88" text-anchor="middle" font-size="20" fill="#111">sivri kulak</text>
  <text x="112" y="124" text-anchor="middle" font-size="20" fill="#111">küçük burun</text>
  <text x="112" y="160" text-anchor="middle" font-size="20" fill="#111">ince bıyık</text>
  <text x="338" y="88" text-anchor="middle" font-size="20" fill="#111">düşük kulak</text>
  <text x="338" y="124" text-anchor="middle" font-size="20" fill="#111">uzun burun</text>
  <text x="338" y="160" text-anchor="middle" font-size="20" fill="#111">geniş ağız</text>
  <text x="225" y="202" text-anchor="middle" font-size="19" fill="#16a34a">ortak şeyi yakalar</text>
</svg>'''

SVG["tahmin_hata"] = '''<svg viewBox="0 0 440 190" role="img" aria-label="Görmediği şeyi tanıyamaz">
  <rect x="25" y="55" width="110" height="80" fill="none" stroke="#111" stroke-width="7"/>
  <text x="80" y="110" text-anchor="middle" font-size="42" font-weight="700" fill="#111">?</text>
  <text x="80" y="165" text-anchor="middle" font-size="18" fill="#111">hiç görmedi</text>
  <path d="M 155 95 l 40 0" stroke="#111" stroke-width="7"/><path d="M 195 85 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="222" y="38" width="105" height="114" fill="none" stroke="#111" stroke-width="8"/>
  <text x="274" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#111">YAPAY ZEKÂ</text>
  <path d="M 345 95 l 34 0" stroke="#111" stroke-width="7"/><path d="M 379 85 l 14 10 l -14 10 z" fill="#111"/>
  <line x1="400" y1="72" x2="430" y2="118" stroke="#dc2626" stroke-width="8"/>
  <line x1="430" y1="72" x2="400" y2="118" stroke="#dc2626" stroke-width="8"/>
  <text x="415" y="165" text-anchor="middle" font-size="18" fill="#dc2626">yanılır</text>
</svg>'''

SVG["kitap_stand"] = '''<svg viewBox="0 0 460 210" role="img" aria-label="Üçgen kâğıt stand ve üstünde kitap">
  <path d="M 60 170 L 135 55 L 210 170 Z" fill="none" stroke="#111" stroke-width="9"/>
  <line x1="60" y1="170" x2="210" y2="170" stroke="#111" stroke-width="9"/>
  <path d="M 88 118 L 196 76 L 214 110 L 106 152 Z" fill="none" stroke="#111" stroke-width="7"/>
  <line x1="150" y1="97" x2="168" y2="131" stroke="#111" stroke-width="5"/>
  <text x="135" y="200" text-anchor="middle" font-size="19" fill="#111">kâğıt stand + kitap</text>
  <path d="M 268 150 l 0 -58" stroke="#16a34a" stroke-width="7"/>
  <path d="M 258 92 l 10 -14 l 10 14 z" fill="#16a34a"/>
  <text x="300" y="112" font-size="20" fill="#16a34a">açıyı değiştir</text>
  <text x="300" y="150" font-size="20" fill="#111">devrilirse tekrar dene</text>
</svg>'''

SVG["uc_fikir_stand"] = '''<svg viewBox="0 0 470 180" role="img" aria-label="Üç farklı stand fikri">
  <path d="M 25 140 L 70 55 L 115 140 Z" fill="none" stroke="#111" stroke-width="8"/>
  <text x="70" y="170" text-anchor="middle" font-size="19" fill="#111">üçgen</text>
  <path d="M 190 50 L 190 140 L 265 140" fill="none" stroke="#111" stroke-width="8"/>
  <line x1="190" y1="95" x2="240" y2="140" stroke="#111" stroke-width="8"/>
  <text x="222" y="170" text-anchor="middle" font-size="19" fill="#111">L biçimli</text>
  <rect x="340" y="75" width="95" height="65" fill="none" stroke="#111" stroke-width="8"/>
  <line x1="340" y1="75" x2="400" y2="40" stroke="#111" stroke-width="8"/>
  <text x="388" y="170" text-anchor="middle" font-size="19" fill="#111">kutudan</text>
</svg>'''

# ---------------------------------------------------------------- TASARIM 11

SESSIONS["tasarim-11"] = {
    "course": "tasarim", "no": 11,
    "title": "Maket ve Prototip Nedir? Düşük Sadakatli Modeller",
    "aim": "Fikri anlatmak için kusursuz değil, hızlı ve kaba bir model yapmanın "
           "yeterli olduğunu kavramak.",
    "tool": "Tinkercad",
    "backup": "Tinkercad açılmazsa üç stand fikri A4'ün arkasına çizilir.",
    "notebook": {
        "kazanim": "Maket ve prototip kavramlarını ayırt eder. Fikrini hızlı ve kaba "
                   "bir modelle anlatabileceğini açıklar.",
        "etkinlik": "A4 kâğıttan kitap standı yapılıp kitapla denendi, üç stand fikri "
                    "Tinkercad'de kabaca kuruldu.",
    },
    "slides": [
        {"kind": "acilis", "title": "Kitap okurken boynun ağrıyor mu?",
         "lead": "Kitap masada düz duruyor, başını eğiyorsun. Üstelik sayfalar kapanıp duruyor.",
         "question": "Kitabı eğik tutan bir şeyi bugün yapabilir miyiz?",
         "link": "Geçen hafta fikrimizi çizip ekranda kurduk; bu hafta elimizle tutup deneyeceğiz.",
         "svg": SVG["kitap_stand"]},
        {"kind": "kavram", "no": 1, "name": "Maket",
         "definition": "Bir şeyin küçültülmüş örneğidir.",
         "examples": ["Mimarın masasındaki bina maketi.", "Oyuncak araba, gerçek arabanın maketidir."],
         "ask": "Maket gerçek binanın işini görür mü?", "svg": SVG["maket"]},
        {"kind": "kavram", "no": 2, "name": "Prototip",
         "definition": "Denemek için yapılan ilk örnektir, satılmak için değil.",
         "examples": ["İlk telefonun tahtadan yapılmış modeli.", "Aşçının önce tek porsiyon denemesi."],
         "ask": "İlk deneme neden güzel olmak zorunda değil?", "svg": SVG["prototip"]},
        {"kind": "kavram", "no": 3, "name": "Düşük Sadakat",
         "definition": "Kabaca ve hızlıca yapılan modeldir; ayrıntı yoktur, fikir vardır.",
         "examples": ["Kâğıdı katlayıp kitap standı yapmak.", "Üç kutuyla bir şeklin kabasını kurmak."],
         "ask": "Hangisini yapmak iki dakika sürer?", "svg": SVG["dusuk_sadakat"]},
        {"kind": "kavram", "no": 4, "name": "Hızlı Yanıl, Ucuz Yanıl",
         "definition": "Hatayı kâğıtta bulmak bedavadır, fabrikada bulmak pahalıdır.",
         "examples": ["Standın devrilirse yenisini katlarsın.", "Bin tane üretildikten sonra devrilirse hepsi çöpe gider."],
         "ask": "Hatayı ne zaman bulmak daha iyi?", "svg": SVG["hizli_yanil"]},
        {"kind": "gorev", "no": 1, "title": "Kâğıt Kitap Standı (elde)",
         "steps": ["A4'ü uzunlamasına üçe katla.",
                   "Uçlarını birbirine geçirip üçgen hâline getir.",
                   "Masaya koy, üstüne kitabını yasla.",
                   "Devrilirse açıyı değiştir, tekrar dene.",
                   "Kaç derecede durduğunu arkadaşına söyle."],
         "svg": SVG["kitap_stand"],
         "note": "Makas ve yapıştırıcı yok: katla, geçir, dene. Güzel olması gerekmiyor, durması yeterli."},
        {"kind": "gorev", "no": 2, "title": "Tinkercad'de Üç Fikir",
         "steps": ["Tinkercad'i aç, yeni bir 3D tasarım başlat.",
                   "Birinci fikir: üçgen stand, iki kutuyu eğip birleştir.",
                   "İkinci fikir: L biçimli stand, iki kutu dik dursun.",
                   "Üçüncü fikir: kutudan stand, bir kutunun üstünü eğ.",
                   "Üçünü yan yana bırak, hiçbirini süsleme."],
         "svg": SVG["uc_fikir_stand"],
         "note": "Tek güzel model değil, üç hızlı seçenek. Her birine iki dakika."},
        {"kind": "kontrol",
         "items": ["Kâğıttan bir kitap standı yaptım.",
                   "Standıma gerçek kitabımı yasladım.",
                   "Devrildiğinde açıyı değiştirip tekrar denedim.",
                   "Tinkercad'de üç farklı stand fikri kurdum."],
         "extra": "Erken bitirdiysen: üç fikirden hangisinin en sağlam olduğunu seç, "
                  "nedenini tek cümleyle sıra arkadaşına anlat."},
        {"kind": "gunluk",
         "question": "Kâğıt standın devrildi mi? Neyi değiştirdin?",
         "closing": "Önce sıra arkadaşına söyle, sonra 3-4 gönüllü sınıfa anlatır."},
    ],
    "teacher": [
        {"say": ["Kitap okurken masaya eğiliyor musunuz? Boynunuz ağrıyor mu?",
                 "Bir de kitap kapanıp duruyor, elinizle bastırıyorsunuz.",
                 "Bugün bu sorunu çözen bir stand yapacağız. Elimizde karton yok, sadece kâğıt var; yeter de artar."],
         "write": ["MAKET · PROTOTİP", "Hızlı > Güzel"],
         "draw": ["Bir masa çizgisi çek.", "Üstüne üçgen bir stand çiz.",
                  "Standın eğik yüzüne yaslanmış bir kitap çiz."],
         "expect": ["“Kitabı elimle tutarım.” → İki elin de doluysa ne yapacaksın?",
                    "“Kalemlikle desteklerim.” → Güzel fikir; bugün ona bir isim koyacağız."]},
        {"say": ["Maket, bir şeyin küçültülmüş örneğidir.",
                 "Mimar binayı yapmadan önce masaya küçük bir binayı koyar."],
         "write": ["Maket = küçültülmüş örnek"],
         "draw": ["Solda uzun bir dikdörtgen çiz, içine kat çizgileri koy (bina).",
                  "Sağda aynı şeklin küçüğünü çiz.", "Altına masa çizgisi çek."],
         "expect": ["“Hayır, içinde oturulmaz.” → Doğru, maket göstermek içindir.",
                    "“Oyuncak gibi.” → Tam olarak; oyuncak araba da bir makettir."]},
        {"say": ["Prototip, denemek için yapılan ilk örnektir.",
                 "Satmak için değil, görmek ve denemek için yapılır.",
                 "İlk örnek hep çirkindir, sorun değil."],
         "write": ["Prototip = ilk deneme", "Dene → Düzelt → Tekrar"],
         "draw": ["Solda eğri büğrü bir kutu çiz.", "Yeşil ok çek.",
                  "Sağda köşeleri yuvarlak düzgün bir kutu çiz."],
         "expect": ["“Çirkin olursa kimse beğenmez.” → Prototipi kimseye satmıyoruz, biz deniyoruz.",
                    "Sessizlik olursa: “Bir yemeği ilk kez pişirirken ne yaparsın?”"]},
        {"say": ["Düşük sadakat demek, kabaca ve hızlıca yapmak demek.",
                 "Ayrıntı yok, fikir var.",
                 "İki dakikada bitmeyen şey düşük sadakatli değildir."],
         "write": ["Düşük sadakat = kaba + hızlı", "Ayrıntı yok, fikir var"],
         "draw": ["Solda kalın tek çizgiyle kaba bir şekil çiz.",
                  "Ortaya kesik çizgi çek.",
                  "Sağda aynı şekli parça adları ve detay daireleriyle çiz."],
         "expect": ["“Soldaki yarım kalmış.” → Yarım değil, kasıtlı olarak kaba.",
                    "“Sağdaki daha iyi.” → Daha güzel; ama on kat uzun sürdü."]},
        {"say": ["Kâğıt standın devrilirse ne kaybedersin? Bir kâğıt.",
                 "Fabrikada bin tane üretildikten sonra devrilirse ne kaybedersin? Hepsini.",
                 "Bu yüzden hatayı en ucuz yerde ararız."],
         "write": ["Hatayı erken bul", "Kâğıtta ucuz, fabrikada pahalı"],
         "draw": ["Solda kâğıt kutusu, yanında çöp kutusu çiz.",
                  "Sağda fabrika kutusu, altına 1000 adet yaz, yanında çöp kutusu."],
         "expect": ["“Hiç hata yapmasak?” → Herkes hata yapar; önemli olan ne zaman fark ettiğin.",
                    "“Başta.” → Tam olarak bu, buna hızlı yanılmak diyoruz."]},
        {"say": ["Şimdi herkes bir A4 alsın ve kitabını çıkarsın.",
                 "Makas yok, yapıştırıcı yok. Katla, geçir, dene.",
                 "Güzel olmasını istemiyorum, kitabı tutmasını istiyorum."],
         "write": ["Katla → Geçir → Yasla → Devrilirse açıyı değiştir"],
         "draw": ["Üçgen standı adım adım çiz: önce düz kâğıt, sonra üç katlı şerit, sonra üçgen.",
                  "Üstüne eğik bir kitap ekle."],
         "expect": ["“Devrildi.” → Güzel, şimdi açıyı değiştir; bu da tasarımın bir parçası.",
                    "Mükemmel yapmaya çalışana: “Süre doldu, elindekiyle dene.”",
                    "Duran standı olana: “Kaç derece eğim verdin, arkadaşına söyle.”"]},
        {"say": ["Şimdi Tinkercad'e geçiyoruz, ama bu kez tek model yapmayacağız.",
                 "Üç farklı stand fikri kuracaksınız: üçgen, L biçimli, kutudan.",
                 "Her birine iki dakika. Renk yok, süsleme yok."],
         "write": ["3 fikir: üçgen · L · kutudan", "Her birine 2 dakika"],
         "draw": ["Üç küçük eskiz çiz yan yana: üçgen, L, eğik üstlü kutu."],
         "expect": ["Tek modeli güzelleştirmeye çalışana: “Bugün üç fikir istiyorum, bir tane değil.”",
                    "Giriş sorunu olursa geçen haftaki sınıf koduyla girdir."]},
        {"say": ["Listeye bakın, dört madde.",
                 "Erken bitirenlere ek görev var."],
         "write": ["Kontrol listesi: 4 madde"],
         "draw": ["Dört kare çiz, yanlarına kısa çizgi."],
         "expect": ["“Hepsi tamam” diyene üç fikirden hangisini seçtiğini sor."]},
        {"say": ["Son soru: kâğıt standın devrildi mi, neyi değiştirdin?",
                 "Önce sıra arkadaşına söyle, sonra birkaç kişi sınıfa anlatsın.",
                 "Kapanışta Kahoot oynayacağız."],
         "write": ["Devrildi, ben de ... değiştirdim."],
         "draw": ["Cümlenin başını tahtaya yaz, boşluğu öğrenciler doldursun."],
         "expect": ["“Hiç devrilmedi.” → Şanslısın; kitabı biraz daha ağır olsa ne olurdu?",
                    "“Açıyı dikleştirdim.” → Güzel; buna düzeltme, yani iterasyon diyoruz."]},
    ],
    "mistakes": [
        "Öğrenciler modeli güzel yapmaya çalışıp süreyi aşıyor; “kaba olsun” talimatı tekrarlanmalı.",
        "Maket ile prototip karıştırılıyor: maket göstermek için, prototip denemek içindir.",
        "Düşük sadakat “yarım bırakmak” sanılıyor; kasıtlı bir seçim olduğu vurgulanmalı.",
    ],
    "stuck": [
        "Kâğıt sık yırtılır ve stand devrilir; sınıfa fazladan A4 bulundur.",
        "Tinkercad girişinde takılan olursa geçen haftaki sınıf kodu kullanılır.",
        "Group düğmesi tüm parçalar seçili değilken birleştirmez.",
        "Süslemeye dalanlar olur; her fikre iki dakikayı tahtadan say.",
        "Üçgen stand çok dik katlanırsa devrilir; eğimi azalttır.",
    ],
    "kahoot": {
        "title": "Oturum 11 - Maket ve Prototip", "count": 20,
        "notes": ["Kahoot bağlantısını öğretmen panelinden kendin ekle.",
                  "Öğrenciler hesap açmaz; PIN ve takma adla katılır."],
        "questions": [
            ("Maket nedir?", ["Bir şeyin küçültülmüş örneği", "Bir çeşit boya", "Bilgisayar programı", "Ölçü aleti"], 0,
             "Maket, gerçeğin küçültülmüş hâlidir."),
            ("Prototip ne için yapılır?", ["Denemek için", "Satmak için", "Hediye etmek için", "Sergilemek için"], 0,
             "Prototip ilk denemedir, satılmak için değil."),
            ("Düşük sadakatli model nasıldır?", ["Kaba ve hızlı", "Ayrıntılı ve yavaş", "Boyalı ve parlak", "Metalden"], 0,
             "Düşük sadakatte ayrıntı yoktur, fikir vardır."),
            ("Hatayı nerede bulmak daha ucuzdur?", ["Kâğıt modelde", "Fabrikada", "Mağazada", "Müşteride"], 0,
             "Kâğıtta hata bedava, fabrikada pahalıdır."),
            ("Bugün kâğıttan yaptığın kitap standı nedir?", ["Düşük sadakatli prototip", "Bitmiş ürün", "Maket ev", "Teknik çizim"], 0,
             "Denemek için yaptığın kaba ilk örnek."),
            ("Mimar binayı yapmadan önce masasına ne koyar?", ["Maket", "Fatura", "Anahtar", "Tuğla"], 0,
             "Küçültülmüş bina örneği, yani maket."),
            ("Oyuncak araba neyin örneğidir?", ["Gerçek arabanın maketi", "Prototip", "Ürün tasarımı", "Teknik çizim"], 0,
             "Küçültülmüş örnek olduğu için makettir."),
            ("Tinkercad'de neden tek model değil üç fikir kurdun?", ["Çok seçenek üretmek için", "Üç renk vardı", "Öğretmen öyle dedi", "Tek model yasak"], 0,
             "Düşük sadakatte çok sayıda hızlı seçenek üretilir."),
            ("Standın devrilince ne yaptın?", ["Açıyı değiştirip tekrar denedim", "Vazgeçtim", "Yenisini aldım", "Kitabı kaldırdım"], 0,
             "Denemek ve düzeltmek tasarımın parçasıdır."),
            ("“Hızlı yanıl” ne demektir?", ["Hatayı erken bul", "Çabuk vazgeç", "Hemen bitir", "Hiç deneme"], 0,
             "Erken bulunan hata ucuza düzeltilir."),
            ("Prototip çirkin olursa ne olur?", ["Sorun yok, denemek için", "Baştan yapılır", "Atılır", "Not kırılır"], 0,
             "İlk örneğin güzel olması beklenmez."),
            ("Düşük sadakatli bir model kaç dakikada bitmeli?", ["Birkaç dakikada", "Birkaç saatte", "Birkaç günde", "Bir haftada"], 0,
             "Uzun sürüyorsa düşük sadakatli değildir."),
            ("Maket ile prototip arasındaki fark nedir?", ["Maket gösterir, prototip denenir", "İkisi aynıdır", "Maket büyüktür", "Prototip kâğıttandır"], 0,
             "Maket göstermek, prototip denemek içindir."),
            ("Kâğıt standını neden kitapla denedin?", ["Gerçekten tutuyor mu görmek için", "Güzel dursun diye", "Kitap ağır olsun diye", "Süre dolsun diye"], 0,
             "Prototip denenmek için yapılır."),
            ("Bin tane üretildikten sonra hata bulunursa ne olur?", ["Büyük kayıp olur", "Hiçbir şey olmaz", "Daha ucuz olur", "Daha hızlı biter"], 0,
             "Geç bulunan hata pahalıya patlar."),
            ("Üç farklı stand fikri üretmek neden iyidir?", ["Karşılaştırıp en iyisini seçeriz", "Daha çok kâğıt biter", "Süre dolar", "Zorunludur"], 0,
             "Çok seçenek, daha iyi karar demektir."),
            ("Aşçı yeni bir yemeği ilk kez nasıl yapar?", ["Önce tek porsiyon dener", "Hemen yüz kişiye yapar", "Hiç denemez", "Tarifi atar"], 0,
             "Tek porsiyon bir prototiptir."),
            ("Hangisi yüksek sadakatli bir modeldir?", ["Parça adları ve ölçüleri olan ayrıntılı model", "Katlanmış kâğıt", "Üç kutulu kaba şekil", "Karalama çizim"], 0,
             "Ayrıntı arttıkça sadakat yükselir."),
            ("Tasarımcı neden hemen güzel model yapmaz?", ["Önce fikrin işe yaradığını görmek ister", "Tembellik eder", "Malzemesi yoktur", "Acelesi vardır"], 0,
             "Fikir denenmeden güzelleştirmek zaman kaybıdır."),
            ("Standın açısını değiştirip tekrar denemene ne denir?", ["İterasyon", "Maket", "Eskiz", "Empati"], 0,
             "Deneyip düzelterek ilerlemeye iterasyon denir."),
        ],
    },
}

# ---------------------------------------------------------------- DIJITAL 11

SESSIONS["dijital-11"] = {
    "course": "dijital", "no": 11,
    "title": "Yapay Zekâ Nedir?",
    "aim": "Yapay zekânın sihir olmadığını, örneklere bakarak öğrendiğini ve "
           "yanılabileceğini açıklamak.",
    "tool": "AI for Oceans (code.org)",
    "backup": "Site açılmazsa AutoDraw açılır (belediye ağında açılıyor): çocuklar bir şey "
              "çizer, makinenin tahminine bakar. Hiç internet yoksa bu sitedeki Makineye Öğret "
              "oyunu oynanır; aynı fikri anlatır.",
    "backup_link": ("Makineye Öğret", "makineye-ogret.html"),
    "tool_open": "AI for Oceans'ı aç",
    "tool_name": "AI for Oceans",
    "student_links": [("AutoDraw (çizimini tanıyan site)", "https://www.autodraw.com/"),
                      ("Makineye Öğret (yedek oyun)", "makineye-ogret.html")],
    "notebook": {
        "kazanim": "Yapay zekânın örneklerden öğrendiğini açıklar. Tahmin yaptığını "
                   "ve yanılabileceğini fark eder.",
        "etkinlik": "AI for Oceans ile makineye balık ve çöp örnekleri öğretildi; "
                    "makinenin doğru ve yanlış tahminleri not edildi.",
    },
    "slides": [
        {"kind": "acilis", "title": "Telefonun yüzünü nasıl tanıyor?",
         "lead": "Telefonu kaldırıyorsun, bir anda açılıyor. Seni nereden biliyor?",
         "question": "Bilgisayar kendi başına öğrenebilir mi?",
         "link": "Geçen hafta tuzak pencereleri tanıdık; bu hafta ekranın arkasındaki akıllı kısma bakıyoruz.",
         "svg": SVG["yz_kutu"]},
        {"kind": "kavram", "no": 1, "name": "Yapay Zekâ",
         "definition": "Bilgisayarın örneklere bakarak tahmin yapmasıdır.",
         "examples": ["Fotoğraftaki kediyi tanıması.", "Söylediğin şarkıyı bulması."],
         "ask": "Bilgisayar gerçekten biliyor mu, tahmin mi ediyor?", "svg": SVG["yz_kutu"]},
        {"kind": "kavram", "no": 2, "name": "Veri",
         "definition": "Makineye gösterdiğimiz örneklerdir.",
         "examples": ["Binlerce kedi fotoğrafı.", "Binlerce el yazısı rakam."],
         "ask": "Elmayı tanıtmak için kaç fotoğraf gerekir sence?", "svg": SVG["veri"]},
        {"kind": "kavram", "no": 3, "name": "Öğrenme",
         "definition": "Çok örnek görünce ortak şeyi yakalamasıdır.",
         "examples": ["Bebek önce her hayvana “kedi” der, sonra ayırmayı öğrenir.",
                      "Sen de bisiklete düşe kalka binmeyi öğrendin."],
         "ask": "Sana sadece iki kedi fotoğrafı gösterseydim ayırt edebilir miydin?",
         "svg": SVG["ogrenme"]},
        {"kind": "kavram", "no": 4, "name": "Tahmin ve Hata",
         "definition": "Yapay zekâ yanılabilir, çünkü sadece gördüğünü bilir.",
         "examples": ["Hiç görmediği bir hayvanı yanlış adlandırır.",
                      "Acele çizilmiş bir resmi tanıyamaz."],
         "ask": "Hiç görmediği bir şeyi nasıl tanısın?", "svg": SVG["tahmin_hata"]},
        {"kind": "gorev", "no": 1, "title": "AI for Oceans ile Makineye Öğret",
         "steps": ["Öğretmeninin açtığı AI for Oceans sayfasına gir, dili Türkçe yap.",
                   "Her resimde “Balık” ya da “Balık değil” düğmesine bas.",
                   "En az 20 örnek öğret, sonra “Devam”a bas.",
                   "Makinenin denizi temizlemesini izle.",
                   "Kâğıdına bir doğru ve bir yanlış tahmin yaz."],
         "svg": None,
         "note": "Hesap açılmaz. Gerçek adını hiçbir yere yazma."},
        {"kind": "kontrol",
         "items": ["Yapay zekânın örneklerden öğrendiğini anlattım.",
                   "Makineye en az 20 örnek öğrettim.",
                   "Bir doğru tahmini kâğıda yazdım.",
                   "Bir yanlış tahmini kâğıda yazdım."],
         "extra": "Erken bitirdiysen: makineye önce az, sonra çok örnek öğret; "
                  "hangisinde daha çok doğru bildiğini tek cümleyle yaz. Sonra "
                  "AutoDraw'da hızlıca bir hayvan çiz; makine çizimini tanıdı mı, kâğıdına yaz."},
        {"kind": "gunluk",
         "question": "Makine neden bazen yanlış tahmin etti?",
         "closing": "Üç kelime: örnek görür, ortak şeyi yakalar, yine de yanılır."},
    ],
    "teacher": [
        {"say": ["Telefonu kaldırıyorsunuz, bir anda açılıyor. Sizi nereden biliyor?",
                 "Bugün ekranın arkasındaki akıllı kısma bakacağız.",
                 "Geçen hafta bilgisayarın bizi kandırabileceğini gördük; bu hafta nasıl öğrendiğini göreceğiz."],
         "write": ["YAPAY ZEKÂ", "Örnek → Öğrenme → Tahmin"],
         "draw": ["Ortaya büyük bir kutu çiz, içine YAPAY ZEKÂ yaz.",
                  "Soluna üç küçük fotoğraf dikdörtgeni, sağına bir cevap kutusu çiz.",
                  "Aralarına ok koy."],
         "expect": ["“Yüzümü tanıyor.” → Peki yüzünü nereden öğrendi?",
                    "“Sihir gibi.” → Sihir değil, bugün nasıl olduğunu göreceğiz."]},
        {"say": ["Yapay zekâ, bilgisayarın örneklere bakarak tahmin yapmasıdır.",
                 "Bilmiyor, tahmin ediyor. Bu ikisi aynı şey değil."],
         "write": ["Yapay zekâ = örnekten tahmin"],
         "draw": ["Kutuyu tekrar göster, girişe örnekler, çıkışa “kedi” yaz."],
         "expect": ["“Biliyor.” → Emin mi, yoksa en yakın cevabı mı söylüyor?",
                    "“Tahmin ediyor.” → Tam olarak; bazen de yanlış tahmin eder."]},
        {"say": ["Makineye gösterdiğimiz örneklere veri diyoruz.",
                 "Az örnek verirsen karıştırır, çok örnek verirsen daha iyi tahmin eder."],
         "write": ["Veri = gösterdiğimiz örnekler", "Az örnek = zor, çok örnek = kolay"],
         "draw": ["Solda iki fotoğraf dikdörtgeni çiz, üstüne ZOR yaz.",
                  "Sağda üst üste altı dikdörtgen çiz, üstüne KOLAY yaz."],
         "expect": ["“Bir tane yeter.” → Bir elmayla tüm elmaları tanıyabilir mi?",
                    "Büyük sayı söyleyene: “Evet, binlerce; şaşırtıcı değil mi?”"]},
        {"say": ["Çok örnek görünce ortak şeyi yakalar, buna öğrenme diyoruz.",
                 "Bebek de önce her hayvana kedi der, sonra ayırmayı öğrenir."],
         "write": ["KEDİ | KÖPEK", "Ortak şeyi yakalar"],
         "draw": ["Tahtayı ikiye böl, başlıklara KEDİ ve KÖPEK yaz.",
                  "Öğrencilerden gelen özellikleri alt alta yaz."],
         "expect": ["“Kulağından.” → Güzel, yaz bakalım; başka?",
                    "Zorlananlara: “İkisini yan yana düşün, farkı nerede?”"]},
        {"say": ["Yapay zekâ yanılabilir, çünkü sadece gördüğünü bilir.",
                 "Hiç görmediği bir şeyi tanıyamaz, ama yine de bir cevap verir.",
                 "Bu yüzden söylediği her şeye hemen inanmayız."],
         "write": ["Sadece gördüğünü bilir", "Yanılabilir"],
         "draw": ["Soru işaretli bir kutu çiz.", "Oku yapay zekâ kutusuna götür.",
                  "Çıkışa kırmızı çarpı koy."],
         "expect": ["“Her şeyi bilir.” → Hiç görmediği bir hayvanı nasıl bilsin?",
                    "“O zaman işe yaramaz.” → Yarar, ama kontrol ederiz."]},
        {"say": ["Şimdi makineyi deneyeceğiz. Siz çizeceksiniz, o tahmin edecek.",
                 "Hesap açmıyoruz, gerçek adınızı hiçbir yere yazmıyoruz.",
                 "Kâğıdınıza bir doğru, bir yanlış tahmin yazın."],
         "write": ["Doğru tahmin: ...", "Yanlış tahmin: ..."],
         "draw": ["Tahtayı ikiye böl: DOĞRU / YANLIŞ. Örnekler geldikçe yaz."],
         "expect": ["Site açılmazsa sitedeki Makineye Öğret oyununu aç, sınıfça oynatın.",
                    "Hızlı basıp geçene: “Her resme bak, makine senden öğreniyor.”"]},
        {"say": ["Listeye bakalım, dört madde.",
                 "Erken bitirenlere ek görev var."],
         "write": ["Kontrol listesi: 4 madde"],
         "draw": ["Dört kare çiz, yanlarına kısa çizgi."],
         "expect": ["“Hepsi tamam” diyene kâğıdındaki yanlış tahmini okut."]},
        {"say": ["Son soru: makine neden bazen yanlış tahmin etti?",
                 "Defterinize bugünün cümlesini yazın.",
                 "Kapanışta Kahoot oynayacağız."],
         "write": ["Yapay zekâ ... öğrenir, ama ... yanılır."],
         "draw": ["Üç kelimeyi alt alta yaz: ÖRNEK → ORTAK ŞEY → TAHMİN."],
         "expect": ["“Yanlış öğrettim.” → Olabilir; makine de senin verdiğin örneklerden yanlış öğrenir.",
                    "“Aptal.” → Aptal değil, az örnek görmüş."]},
    ],
    "mistakes": [
        "Yapay zekânın “bildiği” sanılıyor; tahmin ettiği vurgulanmalı.",
        "“Robot” ile “yapay zekâ” karıştırılıyor; yapay zekânın gövdesi olmadığı söylenmeli.",
        "Makinenin yanılmasının arıza sanılması; az örnek görmüş olabileceği açıklanmalı.",
    ],
    "stuck": [
        "AI for Oceans hesap istemiyor; öğrenciler giriş yapmadan oynar. Hesap açtırma, ad yazdırma.",
        "Adresin okul ağında açıldığını derse girmeden kendin doğrula.",
        "Site yavaşsa tek ekrandan sınıfça oynatılır.",
        "Açılmazsa bu sitedeki Makineye Öğret oyununa geç; aynı fikri meyve resimleriyle anlatır.",
        "Öğrenciler gerçek ad ya da kişisel bilgi yazmaz.",
    ],
    "kahoot": {
        "title": "Oturum 11 - Yapay Zekâ Nedir?", "count": 20,
        "notes": ["Kahoot bağlantısını öğretmen panelinden kendin ekle.",
                  "Öğrenciler hesap açmaz; PIN ve takma adla katılır."],
        "questions": [
            ("Yapay zekâ ne yapar?", ["Örneklere bakıp tahmin eder", "Her şeyi bilir", "İnsan gibi hisseder", "Elektrik üretir"], 0,
             "Gördüğü örneklerden yola çıkıp tahmin eder."),
            ("Makineye gösterdiğimiz örneklere ne denir?", ["Veri", "Kablo", "Ekran", "Şifre"], 0,
             "Örneklerin tamamına veri diyoruz."),
            ("Bilgisayar kediyi nasıl tanımayı öğrenir?", ["Çok sayıda kedi fotoğrafı görerek", "Kitap okuyarak", "Kendi kendine", "Rüyasında"], 0,
             "Çok örnek görüp ortak özellikleri yakalar."),
            ("Yapay zekâ yanılır mı?", ["Evet, yanılabilir", "Hayır, asla", "Sadece geceleri", "Sadece oyunlarda"], 0,
             "Sadece gördüğünü bilir, görmediğinde yanılır."),
            ("Az örnek gören bir yapay zekâ nasıl olur?", ["Daha çok yanılır", "Daha hızlı olur", "Daha akıllı olur", "Hiç değişmez"], 0,
             "Örnek azaldıkça tahmin zayıflar."),
            ("Quick, Draw! senin çizimini nasıl tahmin ediyor?", ["Önceki çizimlere benzeterek", "Adını okuyarak", "Kamerayla", "Sesinden"], 0,
             "Daha önce gördüğü karalamalarla karşılaştırır."),
            ("Yapay zekânın söylediği her şeye inanmalı mıyız?", ["Hayır, kontrol ederiz", "Evet, hep doğrudur", "Sadece sabah", "Sadece ödevde"], 0,
             "Tahmin yapar, bu yüzden kontrol gerekir."),
            ("Yapay zekâ ile robot aynı şey midir?", ["Hayır, yapay zekânın gövdesi yoktur", "Evet, aynıdır", "İkisi de metaldir", "Robot daha akıllıdır"], 0,
             "Yapay zekâ bir programdır; robot bir gövdedir."),
            ("Telefon yüzünü nasıl tanıyor?", ["Daha önce gördüğü yüz örneklerinden", "Sesinden", "Parmak izinden", "Adından"], 0,
             "Yüzünün örneklerini görmüş ve öğrenmiştir."),
            ("Hiç görmediği bir hayvanı yapay zekâ ne yapar?", ["Yanlış tahmin edebilir", "Doğru bilir", "Susar", "Kapanır"], 0,
             "Sadece gördüğünü bildiği için yanılır."),
            ("Makine öğrenmesi ne demektir?", ["Örneklerden ortak şeyi yakalamak", "Ezberlemek", "Kitap okumak", "Kod yazmak"], 0,
             "Çok örnekten genel kuralı çıkarır."),
            ("Bebek önce her hayvana “kedi” der, sonra ayırır. Bu neye benzer?", ["Makinenin öğrenmesine", "Oyun oynamaya", "Şifre kurmaya", "Dosya açmaya"], 0,
             "İkisi de çok örnek görerek ayırmayı öğrenir."),
            ("YouTube sana neden sevdiğin videoları öneriyor?", ["İzlediklerinden öğrendiği için", "Seni tanıdığı için", "Rastgele", "Öğretmenin söylediği için"], 0,
             "İzleme verilerinden tahmin yapar."),
            ("Bir elmayı tanıtmak için kaç örnek gerekir?", ["Çok sayıda", "Bir tane", "İki tane", "Hiç"], 0,
             "Tek örnek tüm elmaları anlatmaya yetmez."),
            ("Yapay zekâ üzgün olabilir mi?", ["Hayır, duygusu yoktur", "Evet, ağlar", "Bazen", "Sadece kapanınca"], 0,
             "Duyguları yoktur, sadece tahmin yapar."),
            ("Çizimini makine tanıyamadıysa en olası sebep nedir?", ["Benzerini daha önce görmemiş", "Bozulmuş", "İnternet yok", "Kâğıt küçük"], 0,
             "Görmediği biçimi tanıyamaz."),
            ("Hangisi veridir?", ["Binlerce kedi fotoğrafı", "Klavye", "Fare", "Ekran"], 0,
             "Veri, makineye gösterilen örneklerdir."),
            ("Yapay zekâ ödevini senin yerine yapmalı mı?", ["Hayır, anlatması için kullanılır", "Evet, hepsini", "Sadece matematikte", "Sadece resimde"], 0,
             "Öğrenme asistanıdır, kopya aracı değil."),
            ("Yapay zekâ “sihir” midir?", ["Hayır, örneklerden öğrenir", "Evet", "Bazen", "Sadece telefonlarda"], 0,
             "Arkasında veri ve öğrenme vardır."),
            ("Makinenin tahmininin yanlış olduğunu nasıl anlarız?", ["Kendimiz kontrol ederek", "Beklersek", "Yeniden başlatarak", "Sesini açarak"], 0,
             "Doğruluğu biz denetleriz."),
        ],
    },
}

# ---------------------------------------------------------------- OTURUM 11 VIDEOLARI

SESSIONS["tasarim-11"]["kahoot"]["url"] = "https://create.kahoot.it/creator/16380060-e955-4495-a7a8-1df3036bcdb8"
SESSIONS["dijital-11"]["kahoot"]["url"] = "https://create.kahoot.it/creator/ce14950e-aa4d-46d3-a866-72eeec62ac7e"

SESSIONS["tasarim-10"]["tool_url"] = "https://www.tinkercad.com"
SESSIONS["tasarim-11"]["tool_url"] = "https://www.tinkercad.com"
SESSIONS["dijital-10"]["tool_url"] = "https://beinternetawesome.withgoogle.com/tr_all/interland"
SESSIONS["dijital-11"]["tool_url"] = "https://studio.code.org/s/oceans"

SESSIONS["tasarim-11"]["video"] = "assets/tasarim-11-video.mp4"
SESSIONS["tasarim-11"]["video_note"] = ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                                        "gönüllü bir öğrenci sesli okur.")
SESSIONS["tasarim-11"]["slides"].insert(5, {
    "kind": "video", "title": "Ali'nin Kitap Standı",
    "note": "İzlerken sayın: Ali kaç kez denedi?",
    "ask": "Stand devrilince Ali ne değiştirdi?"})
SESSIONS["tasarim-11"]["teacher"].insert(5, {
    "say": ["Şimdi 45 saniyelik kısa bir video izleyeceğiz. Sesi yok, yazıları okuyacağız.",
            "İzlerken Ali'nin kaç kez denediğini sayın."],
    "write": ["Kaç deneme?"],
    "draw": ["Tahtaya 1, 2, 3 yaz; öğrenciler söyledikçe işaretle."],
    "expect": ["Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
               "Sonunda sor: “Stand devrilince Ali ne değiştirdi?” Beklenen: açıyı yatırdı."]})

SESSIONS["dijital-11"]["video"] = "assets/dijital-11-video.mp4"
SESSIONS["dijital-11"]["video_note"] = ("46 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                                        "gönüllü bir öğrenci sesli okur.")
SESSIONS["dijital-11"]["slides"].insert(5, {
    "kind": "video", "title": "Makine Nasıl Öğrendi?",
    "note": "İzlerken bakın: makine ne zaman doğru bildi?",
    "ask": "Makine ilk seferde neden yanıldı?"})
SESSIONS["dijital-11"]["teacher"].insert(5, {
    "say": ["Şimdi 46 saniyelik kısa bir video izleyeceğiz. Sesi yok, yazıları okuyacağız.",
            "İzlerken makinenin ne zaman doğru bildiğine dikkat edin."],
    "write": ["Ne zaman doğru bildi?"],
    "draw": ["Tahtaya iki sütun: AZ ÖRNEK / ÇOK ÖRNEK. Cevaplar geldikçe yaz."],
    "expect": ["Beklenen: binlerce fotoğraf gördükten sonra doğru bildi.",
               "Sonunda sor: “Makine ilk seferde neden yanıldı?” Beklenen: tek örnek yetmedi."]})

# ---------------------------------------------------------------- OGRENCI ADIM ADIM

def box(x, y, w, h, lw=7, col="#111", dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{col}" stroke-width="{lw}"{d}/>'

def grid(c="#cfc6b8"):
    return (f'<line x1="30" y1="300" x2="610" y2="300" stroke="{c}" stroke-width="4"/>'
            + "".join(f'<line x1="{30+i*58}" y1="294" x2="{30+i*58}" y2="306" stroke="{c}" stroke-width="3"/>'
                      for i in range(11)))

def svg(inner, w=640, h=340, alt=""):
    return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{alt}">{inner}</svg>'

HANDLE = '<rect x="{x}" y="{y}" width="16" height="16" fill="#fff" stroke="#111" stroke-width="4"/>'

STUDENT = {}

STUDENT["tasarim-11"] = {
    "title": "Tinkercad'de Kitap Standı",
    "intro": "Üç kutudan bir kitap standı kuracaksın. Döndürme yok, sadece kutu "
             "ekleyip boyutlandıracaksın. Takılırsan parmak kaldır.",
    "steps": [
        {"t": "Tinkercad'i aç",
         "d": "tinkercad.com adresine git. “Log In” düğmesine bas, “Students with a Class Code” seç, "
              "öğretmeninin verdiği sınıf kodunu ve giriş adını yaz.",
         "stuck": "Giriş adın kabul edilmezse büyük-küçük harfe bak, olmazsa parmak kaldır.",
         "svg": svg(box(170, 90, 300, 150) +
                    '<text x="320" y="150" text-anchor="middle" font-size="26" font-weight="700" fill="#111">Log In</text>'
                    '<text x="320" y="196" text-anchor="middle" font-size="20" fill="#111">sınıf kodu + giriş adı</text>',
                    alt="Tinkercad giriş kutusu")},
        {"t": "Yeni bir 3D tasarım başlat",
         "d": "Açılan sayfadan yeni bir 3B tasarım oluştur. Karşına kareli bir zemin gelecek. "
              "Bu zemine çalışma düzlemi diyoruz.",
         "stuck": "Kareli zemini göremiyorsan sayfayı bir kez yenile.",
         "svg": svg(grid() + '<text x="320" y="70" text-anchor="middle" font-size="24" fill="#7d746a">çalışma düzlemi</text>',
                    alt="Kareli çalışma düzlemi")},
        {"t": "Birinci kutuyu getir: TABAN",
         "d": "Sağdaki şekil listesinden Box'ı bul. Fareyle tutup kareli zemine sürükle, bırak. "
              "Bu standın tabanı olacak.",
         "stuck": "Kutu havada duruyorsa aşağı sürükle, zemine değsin.",
         "svg": svg(grid() + box(200, 200, 240, 90) +
                    '<path d="M 540 140 L 460 200" stroke="#16a34a" stroke-width="7"/>'
                    '<path d="M 470 188 l -14 16 l 20 4 z" fill="#16a34a"/>'
                    '<text x="556" y="130" font-size="22" font-weight="700" fill="#16a34a">sürükle</text>',
                    alt="Zemine sürüklenen kutu")},
        {"t": "Tabanı genişlet",
         "d": "Kutunun köşesindeki küçük beyaz kareyi tut, dışarı doğru çek. Taban genişlesin. "
              "Uzunluk için 80, derinlik için 60 yaz ya da gözünle yaklaştır.",
         "stuck": "Yanlışlıkla şekli taşırsan Ctrl + Z ile geri al.",
         "svg": svg(grid() + box(150, 210, 340, 80) +
                    HANDLE.format(x=482, y=282) + HANDLE.format(x=142, y=282) +
                    '<text x="320" y="330" text-anchor="middle" font-size="22" fill="#111">uzunluk 80 · derinlik 60</text>',
                    alt="Köşe karelerinden genişletilen taban")},
        {"t": "Tabanı incelt",
         "d": "Kutunun üstündeki beyaz kareyi aşağı çek. Taban ince bir tabla gibi olsun, "
              "yükseklik 10 yeter.",
         "stuck": "Çok inceltirsen kaybolur; biraz yukarı çek, geri gelir.",
         "svg": svg(grid() + box(150, 258, 340, 32) + HANDLE.format(x=312, y=250) +
                    '<path d="M 320 200 L 320 240" stroke="#16a34a" stroke-width="7"/>'
                    '<path d="M 310 240 l 10 14 l 10 -14 z" fill="#16a34a"/>'
                    '<text x="320" y="330" text-anchor="middle" font-size="22" fill="#111">yükseklik 10</text>',
                    alt="İnceltilen taban")},
        {"t": "İkinci kutuyu getir: ARKALIK",
         "d": "Yeni bir Box'ı daha zemine sürükle. Bu, kitabın yaslanacağı arkalık olacak.",
         "stuck": "İki kutu üst üste binerse birini kenara çek, sonra yerleştir.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(420, 150, 110, 100) +
                    '<text x="475" y="130" text-anchor="middle" font-size="22" font-weight="700" fill="#16a34a">yeni kutu</text>',
                    alt="İkinci kutu eklendi")},
        {"t": "Arkalığı tabanın arka kenarına yasla",
         "d": "İkinci kutuyu sürükle, tabanın arka kenarına değdir. Aralarında boşluk kalmasın.",
         "stuck": "Boşluk kalırsa model tek parça olmaz; yaklaştır, değsin.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(420, 170, 70, 90) +
                    '<path d="M 560 215 L 500 215" stroke="#16a34a" stroke-width="7"/>'
                    '<path d="M 500 205 l -14 10 l 14 10 z" fill="#16a34a"/>'
                    '<circle cx="455" cy="258" r="26" fill="none" stroke="#dc2626" stroke-width="5"/>'
                    '<text x="455" y="330" text-anchor="middle" font-size="20" fill="#dc2626">burası değsin</text>',
                    alt="Tabana yaslanan arkalık")},
        {"t": "Arkalığı yükselt ve incelt",
         "d": "Arkalığın üst karesini yukarı çek, yükseklik 60 olsun. Sonra yan karesinden "
              "inceltin, kalınlık 10 yeter.",
         "stuck": "Çok yüksek yaparsan kitap devrilir; tabanın yarısı kadar yeter.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(430, 110, 40, 150) +
                    HANDLE.format(x=442, y=102) +
                    '<path d="M 450 180 L 450 130" stroke="#16a34a" stroke-width="7"/>'
                    '<path d="M 440 130 l 10 -14 l 10 14 z" fill="#16a34a"/>'
                    '<text x="320" y="330" text-anchor="middle" font-size="22" fill="#111">yükseklik 60 · kalınlık 10</text>',
                    alt="Yükseltilen arkalık")},
        {"t": "Üçüncü kutuyu getir: ÖN DUDAK",
         "d": "Bir Box daha ekle. Bunu tabanın ön kenarına koy. Kitabın öne kaymasını bu engelleyecek.",
         "stuck": "Ön dudağı unutursan kitap öne kayar; küçük de olsa koy.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(430, 110, 40, 150) +
                    box(150, 225, 40, 35) +
                    '<text x="170" y="200" text-anchor="middle" font-size="20" font-weight="700" fill="#16a34a">ön dudak</text>',
                    alt="Ön dudak eklendi")},
        {"t": "Ön dudağı alçak tut",
         "d": "Ön dudağın yüksekliği 15 olsun, fazlası kitabın sayfalarını kapatır.",
         "stuck": "Çok yüksek yaptıysan üst karesinden aşağı çek.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(430, 110, 40, 150) +
                    box(150, 230, 40, 30) + HANDLE.format(x=162, y=222) +
                    '<text x="320" y="330" text-anchor="middle" font-size="22" fill="#111">yükseklik 15</text>',
                    alt="Alçak ön dudak")},
        {"t": "Kitabı hayal et, dene",
         "d": "Arkalık ile ön dudak arasında kitabın duracağı boşluk var mı? Dar geldiyse "
              "ön dudağı biraz öne al.",
         "stuck": "Boşluk yoksa kitap sığmaz; tabanı biraz daha uzat.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(430, 110, 40, 150) + box(150, 230, 40, 30) +
                    '<path d="M 200 240 L 420 160 L 432 186 L 212 266 Z" fill="none" stroke="#7d746a" stroke-width="5" stroke-dasharray="12 8"/>'
                    '<text x="300" y="130" text-anchor="middle" font-size="22" fill="#7d746a">kitap buraya</text>',
                    alt="Kitabın duracağı boşluk")},
        {"t": "Üç kutuyu birden seç",
         "d": "Boş bir yerden başlayıp fareyle üç kutuyu içine alan bir çerçeve çiz. "
              "Üçü birden seçili olsun.",
         "stuck": "Biri seçilmediyse Shift tuşunu basılı tutup ona da tıkla.",
         "svg": svg(grid() + box(150, 258, 340, 32) + box(430, 110, 40, 150) + box(150, 230, 40, 30) +
                    box(120, 85, 390, 220, 5, "#0e7490", "14 10") +
                    '<text x="315" y="70" text-anchor="middle" font-size="22" font-weight="700" fill="#0e7490">hepsini çerçeveye al</text>',
                    alt="Üç kutu birden seçili")},
        {"t": "Group'a bas",
         "d": "Üçü seçiliyken Group düğmesine bas. Üç kutu tek parça hâline gelir. "
             "Artık standın hazır.",
         "stuck": "Group çalışmazsa üçünün de seçili olduğundan emin ol.",
         "svg": svg(grid() +
                    '<path d="M 150 290 L 150 258 L 490 258 L 490 290 Z M 430 258 L 430 110 L 470 110 L 470 258 M 150 258 L 150 230 L 190 230 L 190 258"'
                    ' fill="none" stroke="#111" stroke-width="8"/>' +
                    '<rect x="230" y="60" width="170" height="54" fill="none" stroke="#16a34a" stroke-width="6"/>'
                    '<text x="315" y="98" text-anchor="middle" font-size="28" font-weight="700" fill="#16a34a">Group</text>',
                    alt="Group ile birleştirilmiş stand")},
        {"t": "Kendi iyileştirmeni ekle",
         "d": "Standı daha iyi yapacak tek bir şey ekle: arkalığı kalınlaştır, ön dudağı "
              "uzat ya da tabana bir kalem yuvası aç. Sonra modeli döndürüp arkadan bak.",
         "stuck": "Fikir bulamazsan sıra arkadaşının modeline bak, farkı sor.",
         "svg": svg(grid() +
                    '<path d="M 150 290 L 150 258 L 490 258 L 490 290 Z M 420 258 L 420 110 L 470 110 L 470 258 M 150 258 L 150 220 L 195 220 L 195 258"'
                    ' fill="none" stroke="#111" stroke-width="8"/>' +
                    '<circle cx="300" cy="245" r="22" fill="none" stroke="#dc2626" stroke-width="5"/>'
                    '<text x="300" y="330" text-anchor="middle" font-size="22" fill="#dc2626">senin eklediğin</text>',
                    alt="İyileştirilmiş stand")},
    ],
}

STUDENT["tasarim-11"]["video"] = "assets/tasarim-11-tinkercad.mp4"
STUDENT["tasarim-11"]["video_note"] = ("43 saniye, Türkçe sesli ve altyazılı. Ses bilgisayar "
                                       "üretimi. Önce bunu izletip sonra adımlara geç.")
