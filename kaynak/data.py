# -*- coding: utf-8 -*-
"""Ders sitesi icerik dosyasi.
Yeni oturum eklemek icin: ilgili dersin modulunde oturumun status'unu "hazir"
yap ve SESSIONS sozlugune ayni anahtarla icerigini ekle. Sonra: python3 build.py

Ogretmen notlari (teacher, mistakes, stuck, Kahoot sorulari) bu dosyada DEGIL:
herkese acik depoya konmayan ogretmen_verisi.py dosyasindadir. Notlar sitede
yalnizca Supabase girisiyle, veritabanindan okunur.
"""

SITE = {
    "title": "Ders Atölyesi",
    "owner": "Fettah Polat",      # sitede gorunmuyor, ic kayit
    # Altbilginin hazır yazısı. Logo, yazı ve bağlantılar panelden gelir (Yazılım
    # geliştirici > Altbilgi, docs/MIMARI.md 6.23); kayıt yoksa yalnız bu yazı görünür.
    # Kurum adı yazılmaz (Fettah, 2026-12-23). js/site.js DA_ALTBILGI_HAZIR ile aynı kalmalı.
    "subtitle": "Ders Atölyesi",
    # Sitenin kendi logosu (docs/MIMARI.md 6.24). Eskisine dönmek için iki satır da
    # "assets/cocuk-universitesi-mark.png" yapılır.
    "logo_mark": "assets/logo/ders-atolyesi-simge.svg",        # açık zemin
    "logo_koyu": "assets/logo/ders-atolyesi-simge-acik.svg",   # koyu zemin (sol menü)
    "logo_alt": "Ders Atölyesi",
    # Supabase baglantisi (ikisi de herkese acik bilgilerdir; gizli anahtar
    # buraya ASLA yazilmaz). Bos ise ogretmen girisi kapali kalir.
    "supabase_url": "https://ncinqbhxxrqsgsebanjm.supabase.co",
    "supabase_key": "sb_publishable_RYYc7dV-zTGxr6vnq7ZbZQ_yeRcpAA7",
    # Dosya kuryesi (docs/MIMARI.md 6.73). Dolu olunca panelden yüklenen dosyalar Google Drive'a gider:
    # "https://dosya.fettahpolat.dev". Boşken Supabase deposuna gider. Kurye kurulup denenmeden doldurulmaz.
    "dosya_kuryesi": "",
}

# ---------------------------------------------------------------- DERSLER

COURSES = {
    "tasarim": {
        "group": "Çocuk Üniversitesi Dersleri",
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
                (12, "Karton ve Mukavva ile Üretim", "Tinkercad", "hazir"),
                (13, "LEGO ve Yapı Blokları ile Modüler Tasarım", "Tinkercad", "sirada"),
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
        "group": "Çocuk Üniversitesi Dersleri",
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
                (12, "Yapay Zekâ Günlük Hayatımızda Nerede?", "Öneri Makinesi", "hazir"),
                (13, "Yapay Zekâ ile Resim Üretme", "Resim Makinesi (sitede)", "sirada"),
                (14, "Yapay Zekâ ile Hikâye Oluşturma", "Hikâye Makinesi (sitede)", "sirada"),
                (15, "Yapay Zekâya Doğru Soru Sormak (Prompt)", "Komut Ustası (sitede)", "sirada"),
                (16, "Yapay Zekâ Doğru Bilgi Verir mi?", "Doğru mu? oyunu + arama motoru", "sirada"),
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
    "kahoot": {
        "title": "Oturum 10 - Süper Kanca",
        "count": 8,
        "url": "https://create.kahoot.it/creator/6a0c26da-e54f-4294-b793-813f5900c2c7",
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
    "kahoot": {
        "title": "Oturum 10 - Güvenli İnternet",
        "count": 5,
        "url": "https://create.kahoot.it/creator/92b34573-4a6f-4453-a30e-68a3d7f5ed21",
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
    "kahoot": {
        "title": "Oturum 11 - Maket ve Prototip", "count": 20,
    },
}

# ---------------------------------------------------------------- DIJITAL 11

SESSIONS["dijital-11"] = {
    "course": "dijital", "no": 11,
    "title": "Yapay Zekâ Nedir?",
    "aim": "Yapay zekânın sihir olmadığını, örneklere bakarak öğrendiğini ve "
           "yanılabileceğini açıklamak.",
    "tool": "AI for Oceans (code.org)",
    "backup": "Site açılmazsa bu sitedeki Çizimi Tahmin Et ya da Makineye Öğret oyunu oynanır; "
              "ikisi de aynı fikri anlatır ve internet gerektirmez.",
    "backup_link": [("Çizimi Tahmin Et", "cizimi-tahmin.html"), ("Makineye Öğret", "makineye-ogret.html")],
    "tool_open": "AI for Oceans'ı aç",
    "tool_name": "AI for Oceans",
    "student_links": [("Çizimi Tahmin Et (çizim oyunu)", "cizimi-tahmin.html"),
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
                  "hangisinde daha çok doğru bildiğini tek cümleyle yaz. Sonra Çizimi Tahmin Et "
                  "oyununda makineye öğrettiğin bir şeyi çiz; doğru bildi mi, kâğıdına yaz."},
        {"kind": "gunluk",
         "question": "Makine neden bazen yanlış tahmin etti?",
         "closing": "Üç kelime: örnek görür, ortak şeyi yakalar, yine de yanılır."},
    ],
    "kahoot": {
        "title": "Oturum 11 - Yapay Zekâ Nedir?", "count": 20,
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

SESSIONS["dijital-11"]["video"] = "assets/dijital-11-video.mp4"
SESSIONS["dijital-11"]["video_note"] = ("46 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                                        "gönüllü bir öğrenci sesli okur.")
SESSIONS["dijital-11"]["slides"].insert(5, {
    "kind": "video", "title": "Makine Nasıl Öğrendi?",
    "note": "İzlerken bakın: makine ne zaman doğru bildi?",
    "ask": "Makine ilk seferde neden yanıldı?"})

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


# ---------------------------------------------------------------- OTURUM 12 SVG

SVG["gorunmez_ev"] = """<svg viewBox="0 0 470 220" role="img" aria-label="Ev, içinde gizli yapay zekâ yardımcıları">
  <path d="M 60 100 L 235 25 L 410 100" fill="none" stroke="#111" stroke-width="8" stroke-linejoin="round"/>
  <rect x="85" y="100" width="300" height="105" fill="none" stroke="#111" stroke-width="8"/>
  <rect x="112" y="128" width="40" height="62" rx="6" fill="none" stroke="#111" stroke-width="5"/>
  <circle cx="132" cy="150" r="9" fill="none" stroke="#0e7490" stroke-width="4"/>
  <rect x="190" y="128" width="88" height="56" fill="none" stroke="#111" stroke-width="5"/>
  <path d="M 225 143 l 20 13 l -20 13 z" fill="#0e7490"/>
  <rect x="318" y="140" width="40" height="50" rx="18" fill="none" stroke="#111" stroke-width="5"/>
  <path d="M 366 150 q 12 15 0 30 M 376 143 q 20 22 0 44" fill="none" stroke="#0e7490" stroke-width="4"/>
  <text x="132" y="122" text-anchor="middle" font-size="17" fill="#0e7490">yüz</text>
  <text x="234" y="122" text-anchor="middle" font-size="17" fill="#0e7490">öneri</text>
  <text x="338" y="133" text-anchor="middle" font-size="17" fill="#0e7490">ses</text>
  <text x="235" y="80" text-anchor="middle" font-size="22" font-weight="700" fill="#111">?</text>
</svg>"""

SVG["oneri_sistemi"] = """<svg viewBox="0 0 470 210" role="img" aria-label="İzlenen üç kedi videosundan sonra kedi videosu önerisi">
  <g fill="none" stroke="#111" stroke-width="5">
    <rect x="20" y="40" width="78" height="50"/><rect x="20" y="100" width="78" height="50"/><rect x="108" y="70" width="78" height="50"/>
  </g>
  <g font-size="30" text-anchor="middle"><text x="59" y="76">🐱</text><text x="59" y="136">🐱</text><text x="147" y="106">🐱</text></g>
  <text x="103" y="185" text-anchor="middle" font-size="18" fill="#111">izlediklerin</text>
  <path d="M 200 95 l 36 0" stroke="#111" stroke-width="7"/><path d="M 236 85 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="262" y="48" width="96" height="94" fill="none" stroke="#111" stroke-width="8"/>
  <text x="310" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#111">YAPAY</text>
  <text x="310" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#111">ZEKÂ</text>
  <path d="M 370 95 l 24 0" stroke="#111" stroke-width="7"/><path d="M 394 85 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="414" y="68" width="48" height="54" fill="none" stroke="#16a34a" stroke-width="6"/>
  <text x="438" y="106" text-anchor="middle" font-size="28">🐱</text>
  <text x="430" y="160" text-anchor="middle" font-size="18" fill="#16a34a">sıradaki</text>
</svg>"""

SVG["yuz_tanima"] = """<svg viewBox="0 0 460 215" role="img" aria-label="Yüzdeki noktalar ölçülür, kilit açılır">
  <ellipse cx="120" cy="105" rx="72" ry="88" fill="none" stroke="#111" stroke-width="7"/>
  <g fill="#0e7490"><circle cx="92" cy="85" r="7"/><circle cx="148" cy="85" r="7"/><circle cx="120" cy="115" r="7"/>
    <circle cx="96" cy="148" r="7"/><circle cx="144" cy="148" r="7"/></g>
  <g stroke="#0e7490" stroke-width="3" stroke-dasharray="6 5"><line x1="92" y1="85" x2="148" y2="85"/>
    <line x1="92" y1="85" x2="120" y2="115"/><line x1="148" y1="85" x2="120" y2="115"/>
    <line x1="120" y1="115" x2="96" y2="148"/><line x1="120" y1="115" x2="144" y2="148"/></g>
  <text x="120" y="210" text-anchor="middle" font-size="18" fill="#111">noktalar arası ölçülür</text>
  <path d="M 222 105 l 40 0" stroke="#111" stroke-width="7"/><path d="M 262 95 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="300" y="35" width="110" height="160" rx="16" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="330" y="108" width="50" height="40" rx="6" fill="none" stroke="#16a34a" stroke-width="6"/>
  <path d="M 340 108 v -16 a 15 15 0 0 1 30 0" fill="none" stroke="#16a34a" stroke-width="6"/>
  <text x="355" y="180" text-anchor="middle" font-size="18" fill="#16a34a">açıldı</text>
</svg>"""

SVG["sesli_asistan"] = """<svg viewBox="0 0 470 200" role="img" aria-label="Soru sesle sorulur, asistan cevap verir">
  <circle cx="60" cy="80" r="30" fill="none" stroke="#111" stroke-width="6"/>
  <path d="M 20 175 q 40 -60 80 0" fill="none" stroke="#111" stroke-width="6"/>
  <path d="M 112 40 h 140 a 12 12 0 0 1 12 12 v 40 a 12 12 0 0 1 -12 12 h -110 l -22 18 v -18 h -8 a 12 12 0 0 1 -12 -12 v -40 a 12 12 0 0 1 12 -12 z"
        fill="none" stroke="#111" stroke-width="5"/>
  <text x="188" y="80" text-anchor="middle" font-size="19" fill="#111">Hava nasıl?</text>
  <rect x="330" y="85" width="56" height="82" rx="24" fill="none" stroke="#111" stroke-width="7"/>
  <path d="M 398 105 q 14 21 0 42 M 412 96 q 26 30 0 60" fill="none" stroke="#0e7490" stroke-width="5"/>
  <path d="M 290 30 h 150 a 10 10 0 0 1 10 10 v 22 a 10 10 0 0 1 -10 10 h -150 a 10 10 0 0 1 -10 -10 v -22 a 10 10 0 0 1 10 -10 z"
        fill="none" stroke="#16a34a" stroke-width="5"/>
  <text x="365" y="58" text-anchor="middle" font-size="18" fill="#16a34a">Yarın güneşli.</text>
</svg>"""

# ---------------------------------------------------------------- DIJITAL 12

SESSIONS["dijital-12"] = {
    "course": "dijital", "no": 12,
    "title": "Yapay Zekâ Günlük Hayatımızda Nerede?",
    "aim": "Evde, okulda ve sokakta fark etmeden kullandığımız yapay zekâ destekli "
           "teknolojileri bulmak ve ne işe yaradıklarını örnekle açıklamak.",
    "tool": "Öneri Makinesi (bu sitede)",
    "tool_name": "Öneri Makinesi",
    "tool_open": "Öneri Makinesi'ni aç",
    "tool_url": "oneri-makinesi.html",
    "backup": "İki oyun da bu sitede, ek bir siteye gerek yok. Bilgisayarlar çalışmazsa "
              "öğretmen ekranından sınıfça oynanır; Yapay Zekâ Avı kartları parmak kaldırarak cevaplanır.",
    "student_links": [("Yapay Zekâ Avı (kart oyunu)", "yz-avi.html")],
    "notebook": {
        "kazanim": "Günlük hayatta kullandığı yapay zekâ destekli teknolojileri fark eder. "
                   "Öneri sistemi, yüz tanıma ve sesli asistanın ne yaptığını örnekle açıklar.",
        "etkinlik": "Öneri Makinesi oyunuyla video önerilerinin nasıl oluştuğu denendi, Yapay Zekâ "
                    "Avı'nda kartlar ayrıldı, evdeki görünmez asistanlar listelendi.",
    },
    "slides": [
        {"kind": "acilis", "title": "Bu sabah kaç yapay zekâyla karşılaştın?",
         "lead": "Telefon yüzünü tanıdı, harita yolu gösterdi, YouTube sıradaki videoyu seçti. Hiçbirini görmedin.",
         "question": "Yapay zekâ sadece robotlarda mı yaşar?",
         "link": "Geçen hafta yapay zekânın örneklerden öğrendiğini gördük; bu hafta onu evimizde ve cebimizde arıyoruz.",
         "svg": SVG["gorunmez_ev"]},
        {"kind": "kavram", "no": 1, "name": "Görünmez Asistan",
         "definition": "Arka planda sessizce çalışan, bizim fark etmediğimiz yapay zekâdır.",
         "examples": ["Fotoğrafları yüzlere göre kendiliğinden ayıran galeri.",
                      "Telefonda yazarken sıradaki kelimeyi öneren klavye."],
         "ask": "Bir yardımcı görünmüyorsa onu nasıl fark ederiz?", "svg": SVG["gorunmez_ev"]},
        {"kind": "kavram", "no": 2, "name": "Öneri Sistemi",
         "definition": "İzlediklerine bakıp beğeneceğin şeyi tahmin eden yapay zekâdır.",
         "examples": ["YouTube'da sıradaki video.", "Müzik uygulamasının senin için seçtiği şarkılar."],
         "ask": "Üç kedi videosu izlersen dördüncü öneri ne olur?", "svg": SVG["oneri_sistemi"]},
        {"kind": "kavram", "no": 3, "name": "Yüz Tanıma",
         "definition": "Yüzündeki noktaları ölçüp seni başkalarından ayıran yapay zekâdır.",
         "examples": ["Telefonun kilidini yüzünle açması.",
                      "Fotoğraf uygulamasının aynı kişinin resimlerini bir araya toplaması."],
         "ask": "Gözlük takınca telefon seni yine tanır mı?", "svg": SVG["yuz_tanima"]},
        {"kind": "kavram", "no": 4, "name": "Sesli Asistan",
         "definition": "Söylediğini anlayıp cevap veren yapay zekâdır.",
         "examples": ["“Yarın hava nasıl?” diye sormak.", "Arabada “Eve yol tarifi” demek."],
         "ask": "Sesli asistan seni her zaman doğru anlar mı?", "svg": SVG["sesli_asistan"]},
        {"kind": "video", "title": "Ela'nın Görünmez Asistanları",
         "note": "İzlerken sayın: Ela bir günde kaç yapay zekâyla karşılaştı?",
         "ask": "Hangisini daha önce hiç fark etmemiştin?"},
        {"kind": "gorev", "no": 1, "title": "Öneri Makinesi",
         "steps": ["Öğretmeninin açtığı Öneri Makinesi sayfasına gir.",
                   "İzlemek istediğin 5 videoya tıkla.",
                   "Makinenin sana önerdiği videolara bak.",
                   "Neden bunu önerdiğini oku, kâğıdına tek cümleyle yaz.",
                   "“Baştan başla”ya bas, bu kez bambaşka videolar seç."],
         "svg": None,
         "note": "Gerçek video açılmaz, sadece kapaklar var. Hesap açılmaz, ad yazılmaz."},
        {"kind": "gorev", "no": 2, "title": "Yapay Zekâ Avı",
         "steps": ["Yapay Zekâ Avı sayfasını aç.",
                   "Her kartta “Yapay zekâ var” ya da “Yapay zekâ yok” düğmesine bas.",
                   "Yanıldığın kartın açıklamasını oku.",
                   "Kâğıdına evinde kullandığın 3 görünmez asistanı yaz.",
                   "Her birinin yanına neyi öğrendiğini yaz: sesimi, yüzümü, izlediklerimi..."],
         "svg": None,
         "note": "İpucu: Öğreniyor ve tahmin ediyorsa yapay zekâ vardır. Listeyi kâğıda yazıyoruz."},
        {"kind": "kontrol",
         "items": ["Günlük hayattan üç yapay zekâ örneği söyleyebiliyorum.",
                   "Öneri Makinesi'nin neden o videoyu önerdiğini yazdım.",
                   "Yapay Zekâ Avı'nı bitirdim.",
                   "Evimdeki 3 görünmez asistanı kâğıda yazdım."],
         "extra": "Erken bitirdiysen: sıra arkadaşının Öneri Makinesi'nde seçtiklerine bak. "
                  "Makineden önce sen tahmin et: ona ne önerilecek? Sonra karşılaştırın."},
        {"kind": "gunluk",
         "question": "YouTube senin hangi videoları seveceğini nasıl biliyor?",
         "closing": "Son söz: yapay zekâ önerir, kararı biz veririz."},
    ],
    "kahoot": {
        "title": "Oturum 12 - Yapay Zekâ Günlük Hayatımızda", "count": 20,
    },
    "video": "assets/dijital-12-video.mp4",
    "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                   "gönüllü bir öğrenci sesli okur."),
}


# ---------------------------------------------------------------- OTURUM 12 DERS AKIŞI (oturum 11 düzeni)

SESSIONS["dijital-12"]["kahoot"]["url"] = "https://create.kahoot.it/creator/e9d2cbc4-7815-4319-a4d6-3fac2febc7bb"
SESSIONS["dijital-12"]["backup_link"] = [("Yapay Zekâ Avı", "yz-avi.html")]
SESSIONS["dijital-12"]["backup"] = ("Öneri Makinesi açılmazsa bu sitedeki Yapay Zekâ Avı oynanır; o da aynı fikri anlatır. "
                                    "Bilgisayarlar çalışmazsa iki oyun öğretmen ekranından sınıfça oynanır, "
                                    "kartlar parmak kaldırarak cevaplanır.")


def _ekran(ic, etiket=""):
    """Öğrenci adım çizimleri için basit tarayıcı penceresi."""
    alt = (f'<text x="320" y="326" text-anchor="middle" font-size="20" fill="#7d746a">{etiket}</text>'
           if etiket else "")
    return ('<svg viewBox="0 0 640 340" role="img" aria-label="' + (etiket or "ekran") + '">'
            '<rect x="70" y="20" width="500" height="280" rx="14" fill="none" stroke="#111" stroke-width="6"/>'
            '<line x1="70" y1="58" x2="570" y2="58" stroke="#111" stroke-width="4"/>'
            '<circle cx="94" cy="39" r="6" fill="#111"/><circle cx="114" cy="39" r="6" fill="#111"/>'
            '<circle cx="134" cy="39" r="6" fill="#111"/>' + ic + alt + '</svg>')


def _kart(x, y, emoji, secili=False, w=96, h=70):
    renk = "#0e7490" if secili else "#111"
    k = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{"#e0f7fa" if secili else "none"}" stroke="{renk}" stroke-width="4"/>'
    k += f'<text x="{x + w / 2}" y="{y + h / 2 + 12}" text-anchor="middle" font-size="32">{emoji}</text>'
    if secili:
        k += f'<text x="{x + w - 8}" y="{y + 18}" text-anchor="end" font-size="15" font-weight="700" fill="#0e7490">izledin</text>'
    return k


_izgara = "".join(_kart(110 + (i % 4) * 108, 80 + (i // 4) * 80,
                        ["🍪", "🥋", "🐶", "🚀", "🐼", "👩‍🚀", "🐬", "🚴"][i]) for i in range(8))
_secimli = "".join(_kart(110 + (i % 4) * 108, 80 + (i // 4) * 80,
                         ["🍪", "🥋", "🐶", "🚀", "🐼", "👩‍🚀", "🐬", "🚴"][i], secili=i in (0, 2, 4, 6))
                   for i in range(8))
_oktik = ('<path d="M 520 270 L 470 220" stroke="#16a34a" stroke-width="7"/>'
          '<path d="M 476 236 l -10 -20 l 20 6 z" fill="#16a34a"/>')

STUDENT["dijital-12"] = {
    "title": "Öneri Makinesi",
    "intro": "Bir video sitesinin seni nasıl tanıdığını kendin göreceksin. Önce videoları seçeceksin, "
             "sonra makinenin sana ne önerdiğine bakacaksın. Takılırsan parmak kaldır.",
    "steps": [
        {"t": "Öneri Makinesi'ni aç",
         "d": "Oturum sayfasındaki Öğrenci köşesinden “Öneri Makinesi'ni aç” düğmesine bas. Ekranda video kartları göreceksin.",
         "stuck": "Sayfa açılmazsa öğretmenine söyle; o tahtadan açar, sınıfça oynarız.",
         "svg": _ekran(_izgara, "Öneri Makinesi")},
        {"t": "İzlemek istediğin 5 videoyu seç",
         "d": "Hangi videoyu gerçekten izlemek isterdin? Ona tıkla. Tıkladığın kartta “izledin” yazar. 5 tane seçince makine düşünmeye başlar.",
         "stuck": "Yanlış karta tıkladıysan sorun değil, devam et. Sonunda “Baştan başla” var.",
         "svg": _ekran(_secimli, "5 video seç")},
        {"t": "Makinenin önerilerine bak",
         "d": "“Makinenin önerileri” bölümünde senin için seçtiği 3 video çıkar. Hangi türden videolar geldi? Seçtiklerine benziyor mu?",
         "stuck": "Öneriler çıkmadıysa 5 video seçtiğinden emin ol.",
         "svg": _ekran("".join(_kart(150 + i * 120, 110, e, w=100, h=80) for i, e in enumerate(["🐱", "🐧", "🦜"]))
                       + '<text x="320" y="240" text-anchor="middle" font-size="24" font-weight="700" fill="#111">Senin için seçtikleri</text>',
                       "3 öneri")},
        {"t": "“Neden?” yazısını oku",
         "d": "Mavi kutuda makinenin nasıl tahmin ettiği yazıyor: kaç tane hangi türden video seçtiğini sayıyor. Seni sadece tıkladıklarından tanıyor.",
         "stuck": "Okuyamadıysan arkadaşınla birlikte sesli oku.",
         "svg": _ekran('<rect x="110" y="90" width="420" height="110" rx="12" fill="#e0f7fa" stroke="#0e7490" stroke-width="4"/>'
                       '<text x="320" y="135" text-anchor="middle" font-size="22" fill="#111">5 videonun 3 tanesinde</text>'
                       '<text x="320" y="170" text-anchor="middle" font-size="22" font-weight="700" fill="#111">hayvan videosu seçtin.</text>',
                       "makine sayıyor")},
        {"t": "Çubuklara bak",
         "d": "Altta “Makinenin senin hakkında öğrendikleri” çubukları var. En uzun çubuk, makinenin senin en çok sevdiğini düşündüğü tür.",
         "stuck": "Çubuklar görünmüyorsa sayfayı aşağı kaydır.",
         "svg": _ekran("".join(f'<text x="130" y="{105 + i * 48}" font-size="20" fill="#111">{t}</text>'
                               f'<rect x="230" y="{86 + i * 48}" width="{w}" height="24" rx="6" fill="#0e7490"/>'
                               for i, (t, w) in enumerate([("Hayvan", 260), ("Spor", 90), ("Uzay", 40), ("Mutfak", 0)])),
                       "en uzun çubuk = tahmin")},
        {"t": "Bir öneriye tıkla, ne değişti?",
         "d": "Önerilerden birine tıkla, izlemiş ol. Makine hemen yeni öneriler getirir. İki kez daha dene. Öneriler hep aynı türden mi geliyor?",
         "stuck": "Ekranda bir not çıkarsa oku: makine başka türleri hiç göstermiyor.",
         "svg": _ekran("".join(_kart(150 + i * 120, 110, e, w=100, h=80, secili=i == 0) for i, e in enumerate(["🐱", "🐧", "🦜"]))
                       + _oktik.replace("520 270 L 470 220", "220 270 L 200 200").replace("476 236", "206 216"),
                       "tıkla, öneriler değişsin")},
        {"t": "Baştan başla, bu kez farklı seç",
         "d": "“Baştan başla” düğmesine bas. Bu sefer bilerek başka türden videolar seç. Öneriler de değişti mi? Arkadaşının önerileriyle karşılaştır.",
         "stuck": "Düğmeyi bulamazsan sayfanın en altına bak.",
         "svg": _ekran('<rect x="220" y="130" width="200" height="64" rx="12" fill="none" stroke="#111" stroke-width="6"/>'
                       '<text x="320" y="171" text-anchor="middle" font-size="24" font-weight="700" fill="#111">Baştan başla</text>',
                       "yeniden dene")},
        {"t": "Yapay Zekâ Avı'nı oyna",
         "d": "Öğrenci köşesinden “Yapay Zekâ Avı” oyununu aç. Her kartta bir şey var: içinde yapay zekâ var mı, yok mu? Öğreniyor ve tahmin ediyorsa vardır.",
         "stuck": "Emin olamadığın kartta kendine sor: bu şey benden öğreniyor mu?",
         "svg": _ekran('<rect x="200" y="80" width="240" height="120" rx="12" fill="none" stroke="#111" stroke-width="5"/>'
                       '<text x="320" y="150" text-anchor="middle" font-size="44">⌨️</text>'
                       '<rect x="160" y="216" width="150" height="50" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>'
                       '<text x="235" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#111">Yapay zekâ var</text>'
                       '<rect x="330" y="216" width="150" height="50" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="4"/>'
                       '<text x="405" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#111">Yapay zekâ yok</text>',
                       "Yapay Zekâ Avı")},
        {"t": "Evindeki görünmez asistanları yaz",
         "d": "Kâğıdına evinde olan 3 görünmez asistanı yaz. Her birinin yanına ne yaptığını tek cümleyle ekle. Örnek: Telefon yüzümü tanıyıp açılıyor.",
         "stuck": "Aklına gelmiyorsa telefonu, televizyonu ve haritayı düşün.",
         "svg": ('<svg viewBox="0 0 640 340" role="img" aria-label="Kâğıda yazılan liste">'
                 '<rect x="190" y="30" width="260" height="280" fill="none" stroke="#111" stroke-width="6"/>'
                 + "".join(f'<text x="215" y="{100 + i * 70}" font-size="26" font-weight="700" fill="#111">{i + 1}.</text>'
                           f'<line x1="250" y1="{102 + i * 70}" x2="425" y2="{102 + i * 70}" stroke="#cfc6b8" stroke-width="4"/>'
                           for i in range(3))
                 + '</svg>')},
    ],
}
STUDENT["dijital-12"]["video"] = "assets/dijital-12-oneri.mp4"
STUDENT["dijital-12"]["video_note"] = ("41 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.")
STUDENT["dijital-12"]["video_step"] = ("Öneri Makinesi videosunu göster",
                                       "41 saniye, sessiz ve altyazılı — önce bunu izlet")

# ---------------------------------------------------------------- CUCUK UNIVERSITESI 4 YILLIK YOL

# Cocuk Universitesi 4 yil surer. Her oturum sayfasinda bu basamagin neyi
# hazirladigi "yol" alaniyla gosterilir (build.py yol_html).
COCUK_UNI_YOL = [
    ("1. yıl", "4. sınıf", "Dijital Dünya 101",
     "Bilgisayarı ve dijital araçları güvenli kullanır, üretmeye başlar."),
    ("2. yıl", "5. sınıf", "Tasarım Odaklı Düşünme",
     "Problemi bulur, fikir üretir, eskiz çizer, kaba prototip yapar."),
    ("3. yıl", "6. sınıf", "Ölçülü model ve test",
     "Ölçülü modeller kurar, dener, geri bildirimle geliştirir."),
    ("4. yıl", "7. sınıf", "Proje tasarımı",
     "Kendi projesini problemden prototipe ve sunuma kadar tasarlar."),
]

# ---------------------------------------------------------------- TASARIM 12 SVG

SVG["dagnik_masa"] = '''<svg viewBox="0 0 470 220" role="img" aria-label="Masada dağınık kalemler ve yanda düzenli bir kalemlik">
  <line x1="20" y1="180" x2="450" y2="180" stroke="#111" stroke-width="8"/>
  <line x1="40" y1="172" x2="150" y2="150" stroke="#111" stroke-width="7"/>
  <line x1="70" y1="140" x2="190" y2="170" stroke="#dc2626" stroke-width="7"/>
  <line x1="120" y1="120" x2="210" y2="150" stroke="#2563eb" stroke-width="7"/>
  <rect x="60" y="100" width="34" height="18" rx="4" fill="none" stroke="#111" stroke-width="5"/>
  <text x="125" y="208" text-anchor="middle" font-size="19" fill="#dc2626">dağınık</text>
  <path d="M 225 120 l 40 0" stroke="#16a34a" stroke-width="7"/><path d="M 265 110 l 14 10 l -14 10 z" fill="#16a34a"/>
  <line x1="330" y1="45" x2="338" y2="110" stroke="#dc2626" stroke-width="7"/>
  <line x1="355" y1="35" x2="355" y2="110" stroke="#2563eb" stroke-width="7"/>
  <line x1="380" y1="50" x2="372" y2="110" stroke="#111" stroke-width="7"/>
  <rect x="310" y="90" width="90" height="90" fill="none" stroke="#b45309" stroke-width="8"/>
  <text x="355" y="208" text-anchor="middle" font-size="19" fill="#16a34a">düzenli</text>
</svg>'''

SVG["karton_mukavva"] = '''<svg viewBox="0 0 470 210" role="img" aria-label="İnce karton ve oluklu kalın mukavva kesiti">
  <rect x="30" y="80" width="170" height="10" fill="#fef3c7" stroke="#b45309" stroke-width="4"/>
  <text x="115" y="60" text-anchor="middle" font-size="22" font-weight="700" fill="#111">karton</text>
  <text x="115" y="130" text-anchor="middle" font-size="18" fill="#111">ince, kolay katlanır</text>
  <rect x="260" y="70" width="180" height="40" fill="#fef3c7" stroke="#b45309" stroke-width="4"/>
  <path d="M 262 106 q 11 -32 22 0 q 11 32 22 0 q 11 -32 22 0 q 11 32 22 0 q 11 -32 22 0 q 11 32 22 0 q 11 -32 22 0 q 11 32 22 0"
        fill="none" stroke="#b45309" stroke-width="4" transform="translate(0,-16)"/>
  <text x="350" y="52" text-anchor="middle" font-size="22" font-weight="700" fill="#111">mukavva</text>
  <text x="350" y="140" text-anchor="middle" font-size="18" fill="#111">kalın, sert, yük taşır</text>
  <text x="350" y="172" text-anchor="middle" font-size="17" fill="#7d746a">içi oluklu</text>
</svg>'''

SVG["acinim"] = '''<svg viewBox="0 0 470 240" role="img" aria-label="Küpün artı biçimli açınımı ve kurulmuş küp">
  <g fill="none" stroke="#111" stroke-width="6">
    <rect x="90" y="20" width="50" height="50"/><rect x="40" y="70" width="50" height="50"/>
    <rect x="90" y="70" width="50" height="50"/><rect x="140" y="70" width="50" height="50"/>
    <rect x="90" y="120" width="50" height="50"/><rect x="90" y="170" width="50" height="50"/>
  </g>
  <text x="115" y="100" text-anchor="middle" font-size="13" fill="#b45309">taban</text>
  <path d="M 230 120 l 50 0" stroke="#16a34a" stroke-width="7"/><path d="M 280 110 l 14 10 l -14 10 z" fill="#16a34a"/>
  <g fill="none" stroke="#111" stroke-width="6" stroke-linejoin="round">
    <path d="M 320 100 L 380 100 L 380 160 L 320 160 Z"/>
    <path d="M 320 100 L 350 75 L 410 75 L 380 100"/><path d="M 410 75 L 410 135 L 380 160"/>
  </g>
  <text x="365" y="200" text-anchor="middle" font-size="19" fill="#111">katla, kur</text>
</svg>'''

SVG["kulakcik"] = '''<svg viewBox="0 0 470 220" role="img" aria-label="Kesik çizgili katlama yerleri ve yapıştırma kulakçıkları">
  <g fill="none" stroke="#111" stroke-width="6">
    <rect x="60" y="60" width="90" height="90"/><rect x="150" y="60" width="90" height="90"/>
    <rect x="240" y="60" width="90" height="90"/>
  </g>
  <line x1="150" y1="60" x2="150" y2="150" stroke="#fef3c7" stroke-width="8"/>
  <line x1="150" y1="60" x2="150" y2="150" stroke="#2563eb" stroke-width="5" stroke-dasharray="10 8"/>
  <line x1="240" y1="60" x2="240" y2="150" stroke="#fef3c7" stroke-width="8"/>
  <line x1="240" y1="60" x2="240" y2="150" stroke="#2563eb" stroke-width="5" stroke-dasharray="10 8"/>
  <path d="M 330 70 L 365 85 L 365 125 L 330 140" fill="#fde68a" stroke="#b45309" stroke-width="5"/>
  <text x="195" y="40" text-anchor="middle" font-size="19" fill="#2563eb">katlama çizgisi</text>
  <text x="400" y="185" text-anchor="middle" font-size="19" fill="#b45309">kulakçık</text>
  <path d="M 395 165 L 360 125" stroke="#b45309" stroke-width="4"/>
</svg>'''

SVG["olc_kes"] = '''<svg viewBox="0 0 470 200" role="img" aria-label="Ölç, çiz, kes, katla sırası">
  <g fill="none" stroke="#111" stroke-width="5">
    <rect x="20" y="70" width="80" height="26"/>
    <line x1="34" y1="70" x2="34" y2="82"/><line x1="48" y1="70" x2="48" y2="86"/><line x1="62" y1="70" x2="62" y2="82"/><line x1="76" y1="70" x2="76" y2="86"/>
    <path d="M 150 100 L 190 60 L 198 68 L 158 108 Z"/>
    <circle cx="265" cy="100" r="12"/><circle cx="295" cy="100" r="12"/><path d="M 272 90 L 300 55 M 288 90 L 260 55"/>
    <path d="M 360 105 L 400 105 L 420 80 L 380 80 Z"/><line x1="380" y1="80" x2="360" y2="105" stroke-dasharray="6 6"/>
  </g>
  <text x="60" y="140" text-anchor="middle" font-size="20" font-weight="700" fill="#111">1 ölç</text>
  <text x="172" y="140" text-anchor="middle" font-size="20" font-weight="700" fill="#111">2 çiz</text>
  <text x="280" y="140" text-anchor="middle" font-size="20" font-weight="700" fill="#111">3 kes</text>
  <text x="390" y="140" text-anchor="middle" font-size="20" font-weight="700" fill="#111">4 katla</text>
  <text x="235" y="185" text-anchor="middle" font-size="18" fill="#16a34a">iki kere ölç, bir kere kes</text>
</svg>'''

SVG["kalemlik_acinim"] = '''<svg viewBox="0 0 470 250" role="img" aria-label="Kalemliğin artı biçimli açınımı ve ölçüleri">
  <g fill="none" stroke="#111" stroke-width="6">
    <rect x="195" y="95" width="60" height="60"/>
    <rect x="195" y="15" width="60" height="80"/><rect x="195" y="155" width="60" height="80"/>
    <rect x="115" y="95" width="80" height="60"/><rect x="255" y="95" width="80" height="60"/>
  </g>
  <text x="225" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#b45309">taban</text>
  <text x="225" y="60" text-anchor="middle" font-size="15" fill="#111">duvar</text>
  <text x="225" y="200" text-anchor="middle" font-size="15" fill="#111">duvar</text>
  <text x="155" y="130" text-anchor="middle" font-size="15" fill="#111">duvar</text>
  <text x="295" y="130" text-anchor="middle" font-size="15" fill="#111">duvar</text>
  <text x="400" y="110" text-anchor="middle" font-size="17" fill="#111">taban 60×60</text>
  <text x="400" y="138" text-anchor="middle" font-size="17" fill="#111">duvar 60×80</text>
  <text x="400" y="166" text-anchor="middle" font-size="17" fill="#16a34a">yükseklik 3</text>
</svg>'''

SVG["kalemlik_kur"] = '''<svg viewBox="0 0 470 240" role="img" aria-label="Kalemliğin üstten görünüşü: ön-arka duvar 60, yan duvar 54">
  <rect x="140" y="40" width="190" height="190" fill="none" stroke="#7d746a" stroke-width="3" stroke-dasharray="8 6"/>
  <rect x="140" y="40" width="190" height="16" fill="#fde68a" stroke="#111" stroke-width="4"/>
  <rect x="140" y="214" width="190" height="16" fill="#fde68a" stroke="#111" stroke-width="4"/>
  <rect x="140" y="56" width="16" height="158" fill="#fef3c7" stroke="#111" stroke-width="4"/>
  <rect x="314" y="56" width="16" height="158" fill="#fef3c7" stroke="#111" stroke-width="4"/>
  <text x="235" y="30" text-anchor="middle" font-size="18" font-weight="700" fill="#111">ön-arka: 60</text>
  <text x="395" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="#16a34a">yan: 54</text>
  <text x="235" y="140" text-anchor="middle" font-size="17" fill="#7d746a">üstten bakış</text>
  <text x="70" y="140" text-anchor="middle" font-size="16" fill="#111">60−3−3</text>
</svg>'''

# ---------------------------------------------------------------- TASARIM 12

SESSIONS["tasarim-12"] = {
    "course": "tasarim", "no": 12,
    "title": "Karton ve Mukavva ile Üretim",
    "aim": "Düz bir levhadan katlayarak kutu kurulabileceğini görmek; açınım, katlama "
           "çizgisi ve malzeme kalınlığını hesaba katarak ölçülü bir kalemlik tasarlamak.",
    "tool": "Tinkercad",
    "tool_url": "https://www.tinkercad.com",
    "backup": "Tinkercad açılmazsa kalemliğin açınımı ölçüleriyle A4'e çizilir (1 kare = 1 cm). "
              "Makas varsa kesilip katlanır, yoksa çizim yeterli.",
    "notebook": {
        "kazanim": "Karton ile mukavvanın farkını söyler. Kutunun açınımını tanır, ölçü ve "
                   "malzeme kalınlığını düşünerek basit bir açınım tasarlar.",
        "etkinlik": "Mukavva kalemlik üzerinden açınım, katlama çizgisi ve kulakçık konuşuldu. "
                    "Tinkercad'de kalemliğin açınımı ve kurulmuş hâli ölçüyle yapıldı.",
    },
    "yol": ("4. yılda projesini tasarlarken öğrenci fikrini ölçülü bir plana döküp o plandan "
            "maket kuracak. Bugün açınım çizmeyi, katlama yerini ve malzeme kalınlığını "
            "hesaba katmayı öğreniyor; bu, planla çalışmanın ilk basamağı."),
    "slides": [
        {"kind": "acilis", "title": "Kalemlerin masada dağılıyor mu?",
         "lead": "Kalem bir yanda, silgi öbür yanda, cetvel yere düşmüş. Oysa marketteki her şey bir kutunun içinde.",
         "question": "Düz bir kartondan nasıl kutu çıkar?",
         "link": "Geçen hafta kâğıdı katlayıp hızlı bir stand yaptık; bu hafta ölçüyle çalışıp sağlam bir kutu tasarlıyoruz.",
         "svg": SVG["dagnik_masa"]},
        {"kind": "kavram", "no": 1, "name": "Karton ve Mukavva",
         "definition": "Karton ince ve kolay katlanır; mukavva kalın ve serttir, yük taşır.",
         "examples": ["Mısır gevreği kutusu kartondur.", "Taşınma kolisi oluklu mukavvadır."],
         "ask": "Ağır kitapları hangisiyle taşırsın?", "svg": SVG["karton_mukavva"]},
        {"kind": "kavram", "no": 2, "name": "Açınım",
         "definition": "Bir kutunun açılıp düz hâle getirilmiş planıdır.",
         "examples": ["Boş bir süt kutusunu açınca çıkan şekil.", "Hediye kutusunun kalıbı."],
         "ask": "Bir küpün açınımında kaç kare vardır?", "svg": SVG["acinim"]},
        {"kind": "kavram", "no": 3, "name": "Katlama Çizgisi ve Kulakçık",
         "definition": "Katlama çizgisi kartonun büküleceği yerdir; kulakçık yapıştırmak için bırakılan küçük kanattır.",
         "examples": ["Kutunun kenarındaki ince çizgiler katlama yeridir.", "Zarfın yapışkanlı kapağı bir kulakçıktır."],
         "ask": "Kulakçık olmasa duvarlar birbirine nasıl tutunur?", "svg": SVG["kulakcik"]},
        {"kind": "kavram", "no": 4, "name": "Ölç, Çiz, Kes, Katla",
         "definition": "Karton işinde sıra önemlidir: önce ölçülür, sonra çizilir, en son kesilir.",
         "examples": ["Marangozun sözü: iki kere ölç, bir kere kes.", "Ölçüsüz kesilen duvarlar birbirini tutmaz."],
         "ask": "Önce kesip sonra ölçersek ne olur?", "svg": SVG["olc_kes"]},
        {"kind": "video", "title": "Zeynep'in Mukavva Kalemliği",
         "note": "İzlerken bakın: Zeynep'in ilk kalemliği neden dağıldı?",
         "ask": "Zeynep ikinci denemede neleri değiştirdi?"},
        {"kind": "gorev", "no": 1, "title": "Tinkercad'de Kalemlik Açınımı",
         "steps": ["Tinkercad'i aç, yeni bir 3B tasarım başlat.",
                   "Bir kutu getir: taban 60 × 60, yükseklik 3.",
                   "Dört duvar levhası ekle: 60 × 80, yükseklik 3.",
                   "Duvarları tabanın dört kenarına değdirip artı biçiminde diz.",
                   "Bu düz plan senin açınımın: kartondan kesilecek şekil."],
         "svg": SVG["kalemlik_acinim"],
         "note": "Yükseklik 3, levhanın 3 mm mukavva kadar ince olması demek."},
        {"kind": "gorev", "no": 2, "title": "Kalemliği Kur",
         "steps": ["Açınımın yanına yeni bir taban koy: 60 × 60 × 3.",
                   "Ön ve arka duvar: 60 × 3, yükseklik 80. Tabanın kenarına diktir.",
                   "Sağ ve sol duvar: 3 × 54, yükseklik 80. Aradaki boşluğa yerleştir.",
                   "Hepsini seç, Group'a bas.",
                   "Kendi eklemeni yap: içine bir bölme koy ya da ön duvarı alçalt."],
         "svg": SVG["kalemlik_kur"],
         "note": "Yan duvar neden 54? Ön ve arka duvarın kalınlığı 3 + 3 yer kaplıyor."},
        {"kind": "kontrol",
         "items": ["Karton ile mukavvanın farkını söyleyebiliyorum.",
                   "Açınımın ne olduğunu anlattım.",
                   "Tinkercad'de kalemliğimin açınımını dizdim.",
                   "Kalemliği ölçülerine göre kurup Group yaptım."],
         "extra": "Erken bitirdiysen: kalemliğe bir bölme ekle. Aynı bölmeyi açınımda nereye "
                  "koyman gerektiğini sıra arkadaşına göster."},
        {"kind": "gunluk",
         "question": "Düz bir kartondan kutu yaparken en çok neye dikkat etmek gerekir?",
         "closing": "Son söz: iki kere ölç, bir kere kes."},
    ],
    "kahoot": {
        "title": "Oturum 12 - Karton ve Mukavva ile Üretim", "count": 20,
        "url": "https://create.kahoot.it/creator/f55eff43-c82a-4474-9348-8e44673ad980",
    },
    "video": "assets/tasarim-12-video.mp4",
    "video_note": ("45 saniye, sessiz, altyazılı. Altyazıları sen ya da "
                   "gönüllü bir öğrenci sesli okur."),
}

# ---------------------------------------------------------------- TASARIM 12 OGRENCI ADIM ADIM

def _ust(ic, etiket=""):
    """Tinkercad calisma duzlemi, ustten bakis (kareli zemin)."""
    kare = "".join(f'<line x1="{60 + i * 40}" y1="20" x2="{60 + i * 40}" y2="300" stroke="#e5ded2" stroke-width="2"/>'
                   for i in range(14))
    kare += "".join(f'<line x1="60" y1="{20 + i * 40}" x2="580" y2="{20 + i * 40}" stroke="#e5ded2" stroke-width="2"/>'
                    for i in range(8))
    alt = (f'<text x="320" y="330" text-anchor="middle" font-size="21" fill="#111">{etiket}</text>'
           if etiket else "")
    return f'<svg viewBox="0 0 640 340" role="img" aria-label="{etiket or "çalışma düzlemi"}">{kare}{ic}{alt}</svg>'

def _lev(x, y, w, h, col="#111", fill="none"):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{col}" stroke-width="6"/>'

_TB = (283, 123, 75, 75)            # taban, ustten (1 birim = 1.25 px)

def _acinim_ciz(adet=4, vurgu=None):
    s = _lev(*_TB, fill="#fef3c7")
    yer = [(283, 23, 75, 100), (283, 198, 75, 100), (183, 123, 100, 75), (358, 123, 100, 75)]
    for i in range(adet):
        x, y, w, h = yer[i]
        s += _lev(x, y, w, h, "#16a34a" if vurgu == i else "#111")
    return s

STUDENT["tasarim-12"] = {
    "title": "Tinkercad'de Mukavva Kalemlik",
    "intro": "Önce kalemliğin açınımını, yani kartondan kesilecek düz planını kuracaksın. Sonra aynı "
             "kalemliği dik duvarlarla kurup ölçüleri karşılaştıracaksın. Takılırsan parmak kaldır.",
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
         "d": "Yeni bir 3B tasarım oluştur. Kareli zemine yukarıdan bakmak için sol üstteki küpün "
              "TOP (üst) yüzüne tıkla. Böylece açınımı rahat dizersin.",
         "stuck": "Küpü bulamazsan sol üst köşeye bak; F tuşu da görünümü toplar.",
         "svg": _ust('<rect x="270" y="110" width="100" height="100" fill="#fff" stroke="#111" stroke-width="5"/>'
                     '<text x="320" y="170" text-anchor="middle" font-size="28" font-weight="700" fill="#111">TOP</text>',
                     "üstten bakış")},
        {"t": "Tabanı getir: 60 × 60",
         "d": "Box'ı zemine sürükle. Beyaz köşe karesine tıklayınca ölçü kutuları çıkar. "
              "Uzunluk 60, genişlik 60 yaz.",
         "stuck": "Ölçü kutusu çıkmazsa köşedeki beyaz kareye bir kez tıkla, sayıyı yaz, Enter'a bas.",
         "svg": _ust(_lev(*_TB, fill="#fef3c7") +
                     '<text x="320" y="167" text-anchor="middle" font-size="20" font-weight="700" fill="#b45309">60 × 60</text>',
                     "taban")},
        {"t": "Tabanı mukavva kadar incelt",
         "d": "Kutunun üstündeki beyaz kareye tıkla, yüksekliği 3 yap. Artık bu kutu 3 mm "
              "kalınlığında bir mukavva levha gibi.",
         "stuck": "Yüksekliği bulamazsan modeli biraz döndür, üstteki kareyi gör.",
         "svg": svg(grid() + box(170, 270, 300, 20) + HANDLE.format(x=312, y=262) +
                    '<text x="320" y="230" text-anchor="middle" font-size="24" font-weight="700" fill="#16a34a">yükseklik 3</text>',
                    alt="İnceltilmiş taban")},
        {"t": "İlk duvar levhası: 60 × 80",
         "d": "Yeni bir Box getir. Uzunluk 60, genişlik 80, yükseklik 3 yap. Tabanın üst kenarına "
              "değdir; arada boşluk kalmasın.",
         "stuck": "Levha tabanın üstüne binerse biraz yukarı çek, kenarlar sadece değsin.",
         "svg": _ust(_acinim_ciz(1, 0) +
                     '<text x="320" y="80" text-anchor="middle" font-size="18" fill="#16a34a">60 × 80</text>',
                     "kenarlar değsin")},
        {"t": "Kopyala, yapıştır: ikinci duvar",
         "d": "Duvarı seç, Ctrl + C sonra Ctrl + V'ye bas. Kopyayı tabanın alt kenarına götür.",
         "stuck": "Kopya görünmüyorsa ilkinin üstündedir; sürükleyip ayır.",
         "svg": _ust(_acinim_ciz(2, 1) +
                     '<text x="530" y="60" text-anchor="middle" font-size="22" font-weight="700" fill="#16a34a">Ctrl + C</text>'
                     '<text x="530" y="92" text-anchor="middle" font-size="22" font-weight="700" fill="#16a34a">Ctrl + V</text>',
                     "ikinci duvar")},
        {"t": "Yan duvarları da diz",
         "d": "İki kopya daha yap. Bunları tabanın sağına ve soluna koy. Yan duvarda ölçüleri "
              "çevir: uzunluk 80, genişlik 60.",
         "stuck": "Yan duvar yanlış yöne uzadıysa iki sayının yerini değiştir.",
         "svg": _ust(_acinim_ciz(4, 3), "artı biçimi")},
        {"t": "Açınımına bak",
         "d": "Artı biçimli bu düz plan, kalemliğin açınımı. Kartondan bu şekli kesip "
              "tabanın kenarlarından katlarsan kalemlik çıkar.",
         "stuck": "Bir duvar tabana değmiyorsa katlanınca ayrı kalır; kenarına yaklaştır.",
         "svg": _ust(_acinim_ciz(4) +
                     '<g stroke="#2563eb" stroke-width="5" stroke-dasharray="10 8">'
                     '<line x1="283" y1="123" x2="358" y2="123"/><line x1="283" y1="198" x2="358" y2="198"/>'
                     '<line x1="283" y1="123" x2="283" y2="198"/><line x1="358" y1="123" x2="358" y2="198"/></g>',
                     "mavi çizgiler = katlama yeri")},
        {"t": "Kurulu hâli için yeni taban",
         "d": "Açınımın yanına, boş bir yere yeni bir taban koy: 60 × 60, yükseklik 3. "
              "Kalemliği bu kez dik duvarlarla kuracağız.",
         "stuck": "Yer kalmadıysa açınımı biraz kenara sürükle.",
         "svg": svg(grid() + box(170, 270, 300, 20) +
                    '<text x="320" y="230" text-anchor="middle" font-size="22" fill="#111">60 × 60 × 3</text>',
                    alt="Yeni taban")},
        {"t": "Ön ve arka duvar: 60 × 3 × 80",
         "d": "Bir Box getir. Uzunluk 60, genişlik 3, yükseklik 80 yap. İnce, dik bir duvar olur. "
              "Tabanın ön kenarına koy, kopyasını arka kenara koy.",
         "stuck": "Duvar havada duruyorsa D tuşuna bas, zemine iner.",
         "svg": svg(grid() + box(170, 270, 300, 20) + box(170, 70, 300, 200, 6) +
                    '<text x="320" y="178" text-anchor="middle" font-size="22" font-weight="700" fill="#111">60 × 3 × 80</text>',
                    alt="Dik ön duvar")},
        {"t": "Yan duvar neden 54?",
         "d": "Yan duvarlar ön ve arka duvarın arasına girer. Ön ve arka duvar 3'er yer kaplar: "
              "60 − 3 − 3 = 54. Yan duvar: uzunluk 3, genişlik 54, yükseklik 80.",
         "stuck": "60 yazarsan duvarlar üst üste biner. Hesabı kâğıda yaz, sonra gir.",
         "svg": svg('<rect x="190" y="30" width="260" height="22" fill="#fde68a" stroke="#111" stroke-width="5"/>'
                    '<rect x="190" y="268" width="260" height="22" fill="#fde68a" stroke="#111" stroke-width="5"/>'
                    '<rect x="190" y="52" width="22" height="216" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
                    '<rect x="428" y="52" width="22" height="216" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
                    '<text x="320" y="150" text-anchor="middle" font-size="26" font-weight="700" fill="#16a34a">60 − 3 − 3 = 54</text>'
                    '<text x="320" y="190" text-anchor="middle" font-size="20" fill="#7d746a">üstten bakış</text>',
                    alt="Yan duvar hesabı")},
        {"t": "Hepsini seç, Group'a bas",
         "d": "Kurulu kalemliğin taban ve dört duvarını çerçeveye al, Group'a bas. Tek parça oldu. "
              "Modeli döndürüp içine bak.",
         "stuck": "Açınım da seçildiyse Shift'e basılı tutup açınıma tıkla, seçimden çıkar.",
         "svg": svg(grid() + box(170, 270, 300, 20) + box(170, 70, 22, 200) + box(448, 70, 22, 200) +
                    box(140, 50, 360, 255, 5, "#0e7490", "14 10") +
                    '<text x="320" y="170" text-anchor="middle" font-size="30" font-weight="700" fill="#0e7490">Group</text>',
                    alt="Group")},
        {"t": "Kendi bölmeni ekle",
         "d": "Kalemliğin içine bir bölme koy: uzunluk 3, genişlik 54, yükseklik 50. Kalemler bir "
              "yanda, cetvel öbür yanda dursun. Aynı bölme açınımda nereye gelirdi, düşün.",
         "stuck": "Fikir bulamazsan ön duvarı alçalt; kalemleri almak kolaylaşır.",
         "svg": svg('<rect x="190" y="30" width="260" height="22" fill="#fde68a" stroke="#111" stroke-width="5"/>'
                    '<rect x="190" y="268" width="260" height="22" fill="#fde68a" stroke="#111" stroke-width="5"/>'
                    '<rect x="190" y="52" width="22" height="216" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
                    '<rect x="428" y="52" width="22" height="216" fill="#fef3c7" stroke="#111" stroke-width="5"/>'
                    '<rect x="300" y="52" width="16" height="216" fill="none" stroke="#dc2626" stroke-width="5"/>'
                    '<text x="308" y="320" text-anchor="middle" font-size="21" fill="#dc2626">senin bölmen</text>',
                    alt="Bölme eklenmiş kalemlik")},
    ],
    "video": "assets/tasarim-12-tinkercad.mp4",
    "video_note": "45 saniye, sessiz ve altyazılı. Önce bunu izletip sonra adımlara geç.",
    "video_step": ("Tinkercad videosunu göster", "45 saniye, sessiz ve altyazılı — önce bunu izlet"),
}

# ---------------------------------------------------------------- BILGI EVLERI · ROBOTIK KODLAMA (34 HAFTA)
from robotik_data import register_robotik
register_robotik(COURSES, SESSIONS, STUDENT)

from dijital_yz_data import register_dijital_yz
register_dijital_yz(SESSIONS, STUDENT, _ekran)

from dd_kur import register_dijital  # Dijital Dünya 1-9 ve 17-34 + bütün oturumların tartışma soruları
register_dijital(SESSIONS, STUDENT, COURSES)

from tasarim_data import register_tasarim
register_tasarim(SESSIONS, STUDENT, svg, box, grid, HANDLE, _ust)

from tasarim10_data import register_tasarim10
register_tasarim10(SESSIONS, STUDENT, svg, box, grid, _ust)

# Katalogdaki araç adı oturumda gerçekten kullanılan araçla aynı olsun (yıllık plandaki
# Canva, Padlet, Miro vb. yerine sınıfta Paint ve Tinkercad kullanılıyor).
COURSES["tasarim"]["modules"] = [
    (ad, [(no, baslik, SESSIONS[f"tasarim-{no}"]["tool"], durum) for no, baslik, _, durum in liste])
    for ad, liste in COURSES["tasarim"]["modules"]]

# ---------------------------------------------------------------- mBOT VE mBOT2 (iki kurum türüne de açık, 6.49)
from mbot_sayfa import register_mbot
register_mbot(COURSES, SESSIONS, STUDENT)
