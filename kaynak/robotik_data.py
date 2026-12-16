# -*- coding: utf-8 -*-
"""Bilgi Evleri Dersleri · 1. Seviye Robotik ve Kodlamaya Giris (34 Hafta).
Bu dosya data.py tarafindan yuklenir ve COURSES, SESSIONS, STUDENT sozluklerine
34 haftalik sarmal mufredatin tamamini, gorsel Scratch bloklarini, Arduino C++
kodlarini, tahta sunumu slaytlarini ve ogrenci adim-adim rehberlerini ekler.
"""
import html as _html
from robotik_varliklar import WEEK_ASSETS, WEEK_GUIDES

MODULES = [
    ("1. Dönem · Dijital Başlangıç ve Bilgisayarla Düşünme", [1, 2, 3, 4]),
    ("1. Dönem · Scratch 3.0 Temelleri ve Etkileşimli Animasyon", [5, 6, 7, 8]),
    ("1. Dönem · Sarmal Oyun Geliştirme Atölyesi", [9, 10, 11, 12, 13]),
    ("1. Dönem · Bitirme Projesi: Kendi Oyunumu Tasarlıyorum", [14, 15, 16, 17]),
    ("2. Dönem · 2D'den 3D'ye Dijital Tasarım (Tinkercad 3D)", [18, 19, 20, 21, 22, 23]),
    ("2. Dönem · Temel Elektronik ve Arduino'ya Geçiş", [24, 25, 26, 27]),
    ("2. Dönem · Sensörler, Karar Yapıları ve Motorlar", [28, 29, 30, 31]),
    ("2. Dönem · Bütünleşik Robotik Projesi ve Şenlik", [32, 33, 34]),
]


def _svg_card(badge, title, subtitle, accent="#2563eb", soft="#dbeafe", icon="🧩"):
    b = _html.escape(badge)
    t = _html.escape(title[:38])
    s = _html.escape(subtitle[:56])
    return (
        f'<svg viewBox="0 0 560 250" role="img" aria-label="{t}">'
        f'<rect x="18" y="16" width="524" height="218" rx="20" fill="#ffffff" stroke="{accent}" stroke-width="5"/>'
        f'<rect x="18" y="16" width="524" height="50" rx="20" fill="{soft}"/>'
        f'<rect x="18" y="46" width="524" height="20" fill="{soft}"/>'
        f'<text x="44" y="49" font-size="18" font-weight="700" fill="{accent}">{b}</text>'
        f'<text x="74" y="150" text-anchor="middle" font-size="52">{icon}</text>'
        f'<text x="132" y="128" font-size="24" font-weight="700" fill="#16130f">{t}</text>'
        f'<text x="132" y="164" font-size="17" fill="#413a32">{s}</text>'
        f'<line x1="132" y1="186" x2="508" y2="186" stroke="#e4ded3" stroke-width="3"/>'
        f'<text x="132" y="212" font-size="14" font-weight="600" fill="{accent}">Bilgi Evleri · 1. Seviye Robotik ve Kodlamaya Giriş</text>'
        f'</svg>'
    )


def _svg_step(step_no, title, hint, term=1):
    accent = "#2563eb" if term == 1 else "#0f766e"
    soft = "#dbeafe" if term == 1 else "#ccfbf1"
    t = _html.escape(title[:40])
    h = _html.escape(hint[:58])
    icon = "💻" if term == 1 else "⚡"
    return (
        f'<svg viewBox="0 0 640 300" role="img" aria-label="{t}">'
        f'<rect x="52" y="18" width="536" height="264" rx="18" fill="#ffffff" stroke="#16130f" stroke-width="5"/>'
        f'<rect x="52" y="18" width="536" height="54" rx="18" fill="{soft}"/>'
        f'<rect x="52" y="50" width="536" height="22" fill="{soft}"/>'
        f'<circle cx="86" cy="45" r="7" fill="{accent}"/>'
        f'<circle cx="108" cy="45" r="7" fill="{accent}" opacity=".55"/>'
        f'<circle cx="130" cy="45" r="7" fill="{accent}" opacity=".28"/>'
        f'<text x="156" y="52" font-size="18" font-weight="700" fill="{accent}">ADIM {step_no}</text>'
        f'<text x="320" y="142" text-anchor="middle" font-size="54">{icon}</text>'
        f'<text x="320" y="198" text-anchor="middle" font-size="24" font-weight="700" fill="#16130f">{t}</text>'
        f'<text x="320" y="236" text-anchor="middle" font-size="16" fill="#413a32">{h}</text>'
        f'</svg>'
    )


def _icon_for(no):
    if no <= 3: return "🖥️"
    if no == 4: return "🧭"
    if no <= 7: return "🐱"
    if no <= 13: return "🎮"
    if no <= 17: return "🏆"
    if no <= 23: return "🧊"
    if no <= 25: return "💡"
    if no <= 28: return "🚦"
    if no <= 31: return "🤖"
    return "🚀"


WEEKS = [{'no': 1,
  'term': 1,
  'tool': 'Bilgisayar & Donanım Kartları',
  'tool_url': 'https://learningapps.org/watch?v=pqfkx04nt17',
  'title': 'Bilgisayarımı ve Atölyemi Tanıyorum',
  'aim': 'Bilgisayarın temel donanım ve yazılım bileşenlerini ayırt etmek, güvenli açma-kapama, doğru oturuş ve atölye '
         'çalışma kültürünü kazanmak.',
  'spiral_prev': 'Atölye başlangıcı: Günlük yaşamda karşılaştığımız dijital araçlardan (tablet, telefon, akıllı tahta) '
                 'yola çıkılır.',
  'spiral_new': 'Giriş – İşlem – Çıkış birimleri · Donanım (dokunabildiğimiz) vs Yazılım (komut/program) · Güvenli '
                'açma/kapama · Ergonomi.',
  'spiral_next': '2. haftada giriş birimlerinin en çok kullanılan ikilisi fare ve klavyeyi ustalıkla kullanıp kendi '
                 'atölye klasörümüzü oluşturacağız.',
  'standards': 'MEB TYMM BTY.5.1.1 – BTY.5.1.5 (Bilgisayar Sistemlerinin Kullanımı) · MEGEP Bilgisayar Donanımı',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "Tanışma ve atölye kuralları. 'Bilgisayarın içi nasıl çalışır?' sohbeti; donanım–yazılım ayrımını insan "
            'bedeni (vücut = donanım, düşünce/bilgi = yazılım) benzetmesiyle somutlaştırma.'),
           ('2. Ders (40 dk) · Uygulama',
            'Her öğrenci kendi bilgisayarını doğru açar. Masaüstü, görev çubuğu ve Başlat menüsünü tanır. Etkileşimli '
            'Donanım–Yazılım ve Giriş–Çıkış birimleri eşleştirme etkinliklerini tamamlar.'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "'Dedektif Görevi': Sınıftaki 14 bilgisayarda gördüğümüz tüm donanımları kâğıda Giriş / İşlem / Çıkış "
            'olarak gruplama. Güvenli kapatma provası ve tasarım günlüğü.')],
  'concepts': [('Donanım ve Yazılım',
                'Dokunabildiğimiz fiziksel parçalar donanım; onlara ne yapacağını söyleyen programlar yazılımdır.',
                ['Klavye, fare, ekran ve kasa donanımdır.', 'Scratch, Paint ve tarayıcı yazılımdır.'],
                'Yazılımı olmayan bir bilgisayar ne yapabilir?'),
               ('Giriş – İşlem – Çıkış',
                'Bilgisayar dışarıdan bilgi alır (giriş), işler (işlemci) ve sonucu gösterir (çıkış).',
                ['Klavye, fare ve mikrofon giriş birimidir.', 'Ekran, hoparlör ve yazıcı çıkış birimidir.'],
                'Dokunmatik ekran hem giriş hem çıkış olabilir mi?')],
  'blocks': None,
  'code_note': 'Bu hafta bilgisayarı ve çalışma düzenini tanıyoruz; kod bloklarına 4. haftada algoritma ile, 5. '
               'haftada Scratch 3.0 ile başlayacağız.',
  'steps': [('Bilgisayarını güvenle aç',
             'Kasa üzerindeki güç düğmesine bir kez bas, ekranın açılmasını sabırla bekle.',
             'Ekran karanlıksa monitörün altındaki güç ışığının yandığını kontrol et.'),
            ('Masaüstünü keşfet',
             'Fare imlecini hareket ettir; simgeleri, saat bölümünü ve Başlat düğmesini incele.',
             'İmleci kaybettiysen fareyi sağa sola hafifçe salla.'),
            ('Donanım – Yazılım eşleştirmesi',
             'Öğrenci köşesindeki etkinlik bağlantısını aç ve parçaları doğru kutulara sürükle.',
             'Emin olamadığın parçada kendine sor: Buna elimle dokunabiliyor muyum?'),
            ('Güvenli kapatma provası',
             'Ders sonunda fişi çekmeden Başlat → Güç → Bilgisayarı Kapat sırasıyla kapat.',
             'Kapatmadan önce açık pencere bırakmadığından emin ol.')],
  'challenge': 'Evindeki 5 dijital aleti (ör. çamaşır makinesi, TV, tablet) defterine yaz; her birinin 1 giriş ve 1 '
               'çıkış birimini bul.',
  'debug_tip': 'Hata Avı: Bilgisayarı doğrudan güç düğmesine basılı tutarak kapatırsak açık dosyalarımız kaybolabilir '
               '— her zaman Başlat menüsünden kapatırız.',
  'notebook': {'kazanim': 'Bilgisayarın temel donanım ve yazılım bileşenlerini giriş-işlem-çıkış mantığıyla '
                          'sınıflandırır; bilgisayarı güvenli ve ergonomik biçimde kullanır.',
               'etkinlik': 'Donanım-yazılım beyin fırtınası yapıldı, etkileşimli eşleştirme etkinlikleri uygulandı ve '
                           'güvenli açma-kapama provası tamamlandı.'},
  'discussion': ['Bilgisayarı hayatımızdan bir günlüğüne çıkarsak en çok hangi işler aksardı?',
                 'Donanım ile yazılım arasındaki farkı bir arkadaşımıza nasıl anlatırız?']},
 {'no': 2,
  'term': 1,
  'tool': 'Klavye & Klasör Uygulaması',
  'tool_url': 'https://learningapps.org/view4018555',
  'title': 'Fare, Klavye ve Hızlı Kısayol Ustası',
  'aim': 'Farenin sol-sağ tık ve sürükle-bırak işlevlerini, klavye özel tuşlarını ve temel kısayolları kullanarak '
         'kendi düzenli atölye klasörünü oluşturmak.',
  'spiral_prev': '1. haftada öğrendiğimiz iki temel giriş birimini (fare ve klavye) pratik üretim araçlarına '
                 'dönüştürür.',
  'spiral_new': 'Sol/sağ tık, çift tık, sürükle-bırak · Shift, Caps Lock, Backspace, Enter, AltGr · Ctrl+C, Ctrl+V, '
                'Ctrl+Z, Ctrl+S · Klasör oluşturma ve yeniden adlandırma.',
  'spiral_next': "3. haftada bugün oluşturduğumuz 'Kodlama_Atolyem' klasörünün içine internetten güvenli görseller "
                 'indirip uzantılarına göre arşivleyeceğiz.',
  'standards': 'MEB TYMM BTY.5.1.5 – BTY.5.1.6 (Dosya ve Klasör Yönetimi) · MEGEP Temel Bilgisayar Kullanımı',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "1. haftadan 3 soruluk hızlı hatırlatma. Tahtada fare hareketleri ve klavyenin 'gizli kahraman tuşları' "
            '(Shift, Backspace, Ctrl+Z = Zaman Makinesi!).'),
           ('2. Ders (40 dk) · Uygulama',
            "Masaüstünde kendi adıyla 'Kodlama_Atolyem' ana klasörünü ve içinde 'Scratch_Projelerim', 'Gorseller', "
            "'3D_ve_Arduino' alt klasörlerini oluşturma. Metin belgesinde kısayol alıştırmaları."),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Klavye hız ve doğruluk yarışması (eğlenceli mini parkur). 'Ctrl+Z kurtarıcıdır' testi: Bir cümleyi "
            'yanlışlıkla silip geri getirme.')],
  'concepts': [('Sihirli Kısayollar',
                'İki tuşa aynı anda basarak uzun işlemleri tek saniyede yapmamızı sağlayan komutlardır.',
                ['Ctrl + C: Kopyala · Ctrl + V: Yapıştır', 'Ctrl + Z: Geri Al (Hata kurtarıcı!) · Ctrl + S: Kaydet'],
                'Neden Ctrl+Z her yazılımcının en sevdiği kısayoldur?'),
               ('Klasör Ağacı',
                'Klasörler dijital çekmecelerdir; projelerimizi kaybetmemek için düzenli saklarız.',
                ['Ana klasör: Kodlama_Atolyem', 'Alt klasörler: Scratch_Projelerim, Gorseller, 3D_ve_Arduino'],
                'Tüm eşyalar tek kutuda olsa aradığını kolay bulabilir misin?')],
  'blocks': None,
  'code_note': "Bugün açtığın 'Kodlama_Atolyem' klasörü tüm yıl boyunca senin dijital portfolyo sandığın olacak!",
  'steps': [('Ana klasörünü oluştur',
             "Masaüstünde boş bir alana sağ tıkla → Yeni → Klasör seç. Adını 'Kodlama_Atolyem' yap ve Enter'a bas.",
             "Klasör adını yazmadan tıkladıysan klasöre sağ tıklayıp 'Yeniden Adlandır' (veya F2) kullan."),
            ('3 alt klasör ekle',
             "'Kodlama_Atolyem' klasörünü çift tıklayıp aç. İçine 'Scratch_Projelerim', 'Gorseller' ve '3D_ve_Arduino' "
             'klasörlerini aç.',
             'Büyük harf için Shift tuşuna basılı tutarak harfe bas.'),
            ('Kısayol parkurunu tamamla',
             "Not Defteri'ni aç, adını yaz; seçip Ctrl+C ile kopyala, Ctrl+V ile 3 kez yapıştır. Bir satırı silip "
             'Ctrl+Z ile geri getir.',
             'Ctrl tuşunu basılı tutup diğer harfe tek kez basıp bırak.'),
            ('Dosyanı kaydet',
             "Ctrl+S tuşlarına bas ve dosyanı 'Kodlama_Atolyem' klasörüne 'ilk_notum.txt' adıyla kaydet.",
             "Kaydet penceresinde sol taraftan Masaüstü'nü seçmeyi unutma.")],
  'challenge': 'Klasörlerinden birinin simgesini (Sağ tık → Özellikler → Özelleştir → Simge Değiştir) yıldız veya '
               'bilgisayar simgesiyle değiştir!',
  'debug_tip': 'Hata Avı: Caps Lock açık kalınca tüm harfler BÜYÜK yazılır — klavyedeki küçük Caps Lock ışığını '
               'kontrol et!',
  'notebook': {'kazanim': 'Fare ve klavyeyi etkin kullanır; temel kısayol tuşlarını uygular; düzenli klasör ve alt '
                          'klasör yapısı oluşturur.',
               'etkinlik': 'Kodlama_Atolyem portfolyo klasör ağacı oluşturuldu; Ctrl+C/V/Z/S kısayol parkuru ve klavye '
                           'etkileşimli etkinlikleri tamamlandı.'},
  'discussion': ['Fare olmadan sadece klavyeyle bilgisayarı yönetebilir miyiz?',
                 'Klasör düzeni 10 hafta sonra proje ararken bize ne kazandırır?']},
 {'no': 3,
  'term': 1,
  'tool': 'Web Tarayıcı & Dosya Gezgini',
  'tool_url': 'https://learningapps.org/watch?v=ptvvzsow517',
  'title': 'Dosya Uzantıları ve Güvenli Dijital Arşiv',
  'aim': 'Dosya uzantılarının ne işe yaradığını kavramak, internette güvenli ve bilinçli görsel araması yaparak şeffaf '
         '(PNG) görselleri kendi klasörüne arşivlemek.',
  'spiral_prev': "2. haftada oluşturduğumuz 'Kodlama_Atolyem/Gorseller' klasörünü ve Ctrl+C / Ctrl+V kısayollarını "
                 'doğrudan kullanır.',
  'spiral_new': 'Dosya uzantıları (.png, .jpg, .sb3, .stl, .pdf) · Şeffaf PNG vs JPG farkı · Güvenli arama & kişisel '
                'bilgi gizliliği · Farklı kaydetme.',
  'spiral_next': "Bugün 'Gorseller' klasörüne indirdiğimiz karakter ve arka planları 6–7. haftada kendi Scratch "
                 'animasyon ve hikâyelerimize yükleyeceğiz!',
  'standards': 'MEB TYMM BTY.5.1.6 – BTY.5.3.3 – BTY.5.4.2 (Güvenli Arama ve Dijital Gizlilik)',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "Geçen hafta açtığımız klasörü kontrol etme. 'Dosyaların soyadı nedir?' oyunu: .png, .jpg, .mp3, .sb3, "
            '.stl uzantı kartları.'),
           ('2. Ders (40 dk) · Uygulama',
            'Web tarayıcısında güvenli arama kuralları. Uzay/deniz temalı 1 arka plan (.jpg) ve 1 şeffaf karakter '
            "(.png) arayıp 'Kodlama_Atolyem/Gorseller' klasörüne anlamlı isimle kaydetme."),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            'Aynı klasörde aynı isimde iki dosya neden olamaz deneyi. Güvenli internet 3 altın kural afişi (Gerçek '
            'ad/adres paylaşma, bilmediğin dosyayı indirme, emin değilsen sor).')],
  'concepts': [('Dosya Uzantısı',
                'Dosya adının noktasından sonra gelen, dosyanın türünü bilgisayara söyleyen soyadıdır.',
                ['.png ve .jpg: Resim (.png arka planı şeffaf olabilir!)',
                 '.sb3: Scratch 3.0 projesi · .stl: 3D yazıcı modeli'],
                'Bir dosyanın adına bakarak müzik mi resim mi olduğunu nasıl anlarsın?'),
               ('Güvenli Dijital Arşiv',
                'İnternetten sadece güvendiğimiz ve izinli görselleri indirir, anlamlı adlarla klasörümüze koyarız.',
                ["'indir (1).png' yerine 'uzay_roketi.png' yaz.",
                 'Kişisel bilgilerini (ad-soyad, ev adresi, şifre) hiçbir siteye yazma.'],
                "İnternette karşına çıkan her 'İndir' düğmesine tıklamalı mıyız?")],
  'blocks': None,
  'code_note': 'İndirdiğin .png karakter ve .jpg arka plan dosyalarını sakla — 7. haftada Scratch sahnene bunları '
               'yükleyeceksin!',
  'steps': [('Tarayıcıyı aç ve güvenli ara',
             "Öğretmeninin belirttiği güvenli görsel arama sayfasını aç. 'roket png' veya 'balık png' yazıp ara.",
             'Reklam veya şüpheli indirme düğmelerine tıklama.'),
            ('Doğru klasöre kaydet',
             "Beğendiğin görsele sağ tıkla → 'Resmi farklı kaydet' seç. Masaüstü → Kodlama_Atolyem → Gorseller "
             'klasörünü aç.',
             "Dosya adını 'indir' bırakma; 'roket' gibi anlaşılır bir ad yaz."),
            ('JPG ve PNG farkını incele',
             'Bir tane arka plan (.jpg) ve bir tane karakter (.png) indir. Klasörde Ayrıntılar görünümüne geçip '
             'türlerini incele.',
             "Görünüm menüsünden 'Dosya adı uzantıları' kutucuğunu işaretleyebilirsin."),
            ('Aynı isim deneyini yap',
             'Aynı klasörde aynı isimde ikinci dosya oluşturmayı dene ve bilgisayarın verdiği uyarıyı oku.',
             'Bilgisayar eski dosyanın silinmemesi için seni uyarır.')],
  'challenge': "Kendi gelecekteki oyun fikrin için 1 kahraman (.png) ve 1 arka plan (.jpg) daha seçip 'Gorseller' "
               'klasörüne düzenli isimlerle ekle.',
  'debug_tip': "Hata Avı: İndirdiğin dosya '.webp' olarak inerse Scratch bazen açmayabilir — dosya türünün .png veya "
               '.jpg olmasına dikkat et!',
  'notebook': {'kazanim': 'Temel dosya uzantılarını (.png, .jpg, .sb3, .stl) ayırt eder; güvenli web aramasıyla '
                          'görselleri doğru klasöre anlamlı isimlerle arşivler.',
               'etkinlik': 'Dosya uzantıları eşleştirildi; PNG–JPG farkı incelendi ve Scratch projelerinde kullanılmak '
                           'üzere güvenli görsel arşivi oluşturuldu.'},
  'discussion': ['JPG ile şeffaf PNG arasındaki fark oyun tasarlarken neden çok önemlidir?',
                 'Aynı klasörde aynı isimde iki dosya neden bulunamaz?']},
 {'no': 4,
  'term': 1,
  'tool': 'Bilgisayarsız Oyun & Code.org',
  'tool_url': 'https://studio.code.org/hoc/1',
  'title': 'Algoritma ve Akış Mantığı: Robot Arkadaşım',
  'aim': 'Bir problemi küçük, sıralı ve kesin adımlara (algoritma) ayırmak; akış yönü, tekrar ve hata ayıklama (debug) '
         'kavramlarını hem bilgisayarsız hem çevrim içi bloklarla deneyimlemek.',
  'spiral_prev': '1–3. haftalardaki temel bilgisayar ve fare kontrolü becerileriyle ilk kez mantıksal komut dizisi '
                 'kurar.',
  'spiral_new': 'Algoritma (Başla → Adımlar → Bitir) · Ayrıştırma (küçük parçalara bölme) · Sıralama · Tekrar (Döngü '
                'ön fikri) · Hata Ayıklama (Bug / Debug).',
  'spiral_next': "Bugün kâğıtta ve Code.org'da kurduğumuz adım adım blok algoritmalarını 5. haftada Scratch 3.0 "
                 'sahnesinde kendi kuklamıza uygulayacağız!',
  'standards': 'MEB TYMM BTY.6.6.1 · MEB EBA Kodlamayı Öğreniyorum (5.1–5.6) · MEGEP Programlama Mantığı',
  'flow': [('1. Ders (40 dk) · Bilgisayarsız Algoritma',
            "'Arkadaşını Robot Gibi Kodla' oyunu: Bir öğrenci robot olur, diğerleri sadece 'İleri 1 adım, Sağa dön "
            "90°' komutlarıyla onu sınıfta hedefe ulaştırır. Eksik adım = Bug!"),
           ('2. Ders (40 dk) · Blok Bulmacaları',
            'Code.org Labirent / Angry Birds (1–10. seviyeler) üzerinde blokları alt alta ekleyerek sıralı komut ve '
            'tekrar bloğunu keşfetme.'),
           ('3. Ders (40 dk) · Akış Şeması & Debug',
            "Günlük hayattan 1 algoritma yazma (ör. 'Sabah okula hazırlanma' veya 'Sandviç yapma'). Öğretmenin tahtaya "
            "yazdığı 3 hatalı algoritmadaki bug'ları sınıfça ayıklama.")],
  'concepts': [('Algoritma',
                'Bir problemi çözmek veya bir işi başarmak için izlenen açık, sıralı ve sonlu adımlar listesidir.',
                ['1. Başla → 2. İleri git → 3. Sağa dön → 4. Hedefe ulaş → 5. Bitir.',
                 'Yemek tarifi ve LEGO kurulum kılavuzu da birer algoritmadır.'],
                'Adımlardan ikisinin sırası değişirse ne olur?'),
               ('Hata Ayıklama (Debug)',
                'Kodun beklediğimiz gibi çalışmadığı yeri dedektif gibi bulup düzeltmektir.',
                ['Robot duvara çarptıysa dönme yönünü kontrol et.',
                 'Hata yapmak başarısızlık değil, kodlamanın en doğal parçasıdır!'],
                'Bir bulmacada yanlış yola gittiğinde tüm kodu mu silersin, sadece hatalı adımı mı düzeltirsin?')],
  'blocks': [('events', 'Başla (Algoritma Başlangıcı)', 0),
             ('motion', '1 adım ileri git', 0),
             ('motion', '1 adım ileri git', 0),
             ('motion', 'Sağa dön (90°)', 0),
             ('control', '3 defa tekrarla', 0),
             ('motion', '1 adım ileri git', 1),
             ('end', 'son', 0),
             ('events', 'Hedefe ulaşıldı · Bitir', 0)],
  'code_note': "Gördüğün gibi alt alta dizilen her blok bir algoritmadır! Tekrar eden adımları 'tekrarla' bloğuna "
               'koyunca kodumuz kısalır ve temizlenir.',
  'steps': [('Robot arkadaşını yönlendir',
             "Sınıf etkinliğinde sadece 3 komut kullan: İleri, Sağa Dön, Sola Dön. Belirsiz söz ('biraz git') yasak!",
             'Robot yanlış yöne döndüyse kendi yönünle onun yönünü karıştırmış olabilirsin.'),
            ("Code.org Labirent'i aç",
             "Öğrenci köşesinden Code.org sayfasına gir, 1. bölümden başla ve blokları 'çalıştığı zaman' bloğunun "
             'altına mıknatıs gibi yapıştır.',
             'Bloklar yapışmıyorsa sarı tırnağı tam altına yaklaştır.'),
            ('Tekrar bloğunu keşfet',
             "6. seviyeden sonra aynı 'ileri git' bloğunu 5 kez koymak yerine pembe 'tekrarla' bloğunu kullan.",
             "Yeşil 'Çalıştır' tuşuna basıp adım adım izle."),
            ('Kendi algoritmanı yaz',
             "Kâğıdına 'Okula Gitme' veya 'Diş Fırçalama' algoritmasını en az 6 net adımda yaz.",
             "En başa '1. Başla', en sona 'Bitir' yazmayı unutma.")],
  'challenge': "Code.org'da 10. seviyeye kadar en az blok sayısını kullanarak (tam yeşil daireyle!) ulaşmayı dene.",
  'debug_tip': 'Hata Avı: Robot hedefi 1 kare geçiyorsa tekrar sayısını 1 azalt; 1 kare erken duruyorsa 1 artır.',
  'notebook': {'kazanim': 'Günlük yaşam problemlerini sıralı ve kesin algoritma adımlarına dönüştürür; blok ortamında '
                          'tekrar ve hata ayıklama (debug) uygulamaları yapar.',
               'etkinlik': "Bilgisayarsız 'Robot Arkadaşım' oyunu oynandı, Code.org blok labirentleri çözüldü ve "
                           'hatalı algoritmalarda hata ayıklama çalışıldı.'},
  'discussion': ['Okuldan eve giderken tek bir yol mu vardır? En kısa yol ne demektir?',
                 "Bilgisayara 'biraz sağa kay' dersek neden anlayamaz?"]},
 {'no': 5,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta05_hazine_kasifi.sb3',
  'title': 'Scratch 3.0 Atölyesine Giriş ve Koordinat Sahnesi',
  'aim': 'Scratch 3.0 arayüzünü (Sahne, Kukla, Dekor, Blok Kategorileri) tanımak; X–Y koordinat düzlemini kullanarak '
         'sıralı hareket ve konuşma içeren ilk Scratch projesini oluşturmak.',
  'spiral_prev': '4. haftada kurduğumuz sıralı algoritma mantığını + 2. haftadaki sürükle-bırak ve '
                 "'Kodlama_Atolyem/Scratch_Projelerim' klasörüne kaydetme becerisini kullanır.",
  'spiral_new': 'Scratch 3.0 arayüzü · Olay bloğu (Yeşil Bayrak) · X–Y Koordinat Düzlemi (x:-240..240, y:-180..180) · '
                "'x: y: konumuna git' · '1 sn'de x: y: konumuna süzül' · 'merhaba de'.",
  'spiral_next': "6. haftada bugün öğrendiğimiz başlangıç koordinatını ('x: y: konumuna git') ve hareket bloklarını "
                 'döngülerin içine koyarak canlı bir Akvaryum Animasyonu yapacağız!',
  'standards': 'MEB TYMM BTY.6.6.1 (Blok Tabanlı Programlama Ortamına Giriş) · Harvard Creative Computing Unit 1 · '
               'MEGEP Kodlamaya Hazırlık',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "4. haftadaki robot komutlarını Scratch'in 9 renkli blok kategorisiyle eşleştirme. Tahtada X–Y koordinat "
            'oyunu (Xy-grid dekoru): Merkez (0,0), Sağ (+X), Sol (-X), Yukarı (+Y), Aşağı (-Y).'),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "'Hazine Haritasında Kâşif' projesi: Xy-grid dekorunu ekle, kedi kuklasını (-180, -120) başlangıç "
            'noktasına koy, 3 durağa sırayla süzülerek her durakta koordinatını söylet.'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Projeyi 'hafta05_kasif.sb3' adıyla 'Scratch_Projelerim' klasörüne kaydetme (Dosya → Bilgisayarına "
            'kaydet). Meydan okuma: 4. durak ve sevinç sesi ekle!')],
  'concepts': [('X–Y Koordinat Sahnesi',
                'Scratch sahnesi bir harita gibidir: X sağa–sola (-240 ile +240), Y yukarı–aşağı (-180 ile +180) '
                'konumu belirler.',
                ['Tam orta nokta: x = 0, y = 0', 'Sağa gitmek için X artar, yukarı çıkmak için Y artar.'],
                'Kukla x:-200, y:150 noktasındaysa sahnenin hangi köşesindedir?'),
               ('Başlangıç Sıfırlama Kuralı',
                'Her profesyonel Scratch kodu, yeşil bayrağa basılınca kuklayı başlangıç konumuna geri koyarak başlar.',
                ["Önce 'x: -180 y: -120 konumuna git' koy, sonra süzülme adımlarını ekle.",
                 'Yoksa oyun tekrar başlayınca kukla kaldığı yerde takılır!'],
                'Başlangıç konumunu yazmazsak yeşil bayrağa 2. kez basınca ne olur?')],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında', 0),
             ('motion', 'x: (-180) y: (-120) konumuna git', 0),
             ('looks', '(Hazine avı başlıyor!) diye (2) saniye konuş', 0),
             ('motion', '(1) saniyede x: (0) y: (100) konumuna git', 0),
             ('looks', '(Tepeye ulaştım! x:0 y:100) diye (2) saniye konuş', 0),
             ('motion', '(1) saniyede x: (160) y: (-80) konumuna git', 0),
             ('sound', '(Meow) sesini başlat', 0),
             ('looks', '(Hazineyi buldum!) diye (2) saniye konuş', 0)],
  'code_note': 'Önemli alışkanlık: Yeşil bayrağın hemen altına başlangıç koordinatını koy! Bu kuralı yıl sonuna kadar '
               'bütün oyunlarımızda kullanacağız.',
  'steps': [("Scratch 3.0'ı aç ve dili Türkçe yap",
             "Masaüstünden Scratch 3'ü veya tarayıcıdan scratch.mit.edu'yu aç. Sol üstteki dünya simgesinden Türkçe "
             'seç.',
             'İnternet yavaşsa masaüstündeki Scratch Desktop uygulamasını kullan.'),
            ('Koordinat dekorunu seç',
             "Sağ alttaki 'Bir Dekor Seç' düğmesine tıkla, en alttan 'Xy-grid' dekorunu ekle.",
             "Arama kutusuna 'xy' yazarak hemen bulabilirsin."),
            ('Başlangıç ve 3 durağı kodla',
             "Sarı Olaylar'dan 'yeşil bayrak', Mavi Hareket'ten 'x: y: konumuna git' ve '1 sn'de x: y: konumuna git' "
             'bloklarını birleştir.',
             'Kuklayı fareyle istediğin yere sürüklersen sol paneldeki koordinatlar otomatik güncellenir!'),
            ('Konuşma ekle ve .sb3 olarak kaydet',
             "Mor Görünüm'den '2 saniye konuş' bloklarını ekle. Dosya → Bilgisayarına kaydet ile 'Scratch_Projelerim' "
             'klasörüne kaydet.',
             'Yeşil bayrağa 2 kez basıp kuklanın her seferinde başa döndüğünü test et.')],
  'challenge': 'Kedi kuklasının yanına 1 hazine sandığı veya yıldız kuklası ekle; kedi tam yıldızın koordinatına '
               'ulaştığında boyutunu %120 yapıp zıplasın!',
  'debug_tip': "Hata Avı: Kuklan çok hızlı ışınlanıyorsa 'x: y: konumuna git' yerine '1 saniyede x: y: konumuna git' "
               '(süzülme) bloğunu seçmelisin.',
  'notebook': {'kazanim': 'Scratch 3.0 arayüz bileşenlerini tanır; X-Y koordinat düzlemini kullanarak başlangıç '
                          'sıfırlamalı ve sıralı hareketli ilk projesini oluşturur.',
               'etkinlik': "Xy-grid dekoru üzerinde 'Hazine Haritasında Kâşif' projesi kodlandı, sıralı süzülme ve "
                           'konuşma blokları uygulanıp .sb3 olarak kaydedildi.'},
  'discussion': ['Scratch ile sadece oyun mu yapılır, başka neler üretebiliriz?',
                 'Koordinat sistemi gerçek hayatta nerelerde (harita, gemi, drone) kullanılır?']},
 {'no': 6,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta06_canli_akvaryum.sb3',
  'title': 'Döngüler ve İlk Animasyonum: Canlı Akvaryum',
  'aim': "Döngü bloklarını ('sürekli tekrarla' ve 'N defa tekrarla') kullanarak kılık değiştirme, kenardan sekme ve "
         'dönüş stiliyle akıcı bir çoklu kukla animasyonu oluşturmak.',
  'spiral_prev': "5. haftada öğrendiğimiz Yeşil Bayrak başlangıcı, X–Y başlangıç konumu ('x: y: konumuna git') ve ses "
                 'bloğu bu haftaki akvaryum balıklarının temelini oluşturur!',
  'spiral_new': "Döngüler ('sürekli tekrarla' vs '10 defa tekrarla') · Kılık değişimi ('sonraki kılık') · 'kenara "
                "geldiyse sektir' · 'dönüş stilini sol-sağ yap' · '0.2 sn bekle'.",
  'spiral_next': "7. haftada bugün canlandırdığımız hareketli kuklaları 'haber salma' (broadcast) ile birbirleriyle "
                 'konuşan ve sahne değiştiren bir hikâyeye bağlayacağız!',
  'standards': 'MEB TYMM BTY.6.6.1 – BTY.6.6.2 · Harvard Creative Computing Unit 2 (Animations) · MIT Scratch Animate '
               'Cards',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "5. hafta hatırlatması: 'Balık 100 kez 10 adım gitsin desek 100 blok mu koyarız?' Çizgi film mantığı "
            '(kılıkların hızlı değişimi = hareket). Döngü çeşitleri: Sonlu vs Sürekli.'),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "'Canlı Akvaryum' projesi: Underwater dekoru, 2 farklı balık kuklası (farklı hızlarda yüzme, kenardan baş "
            'aşağı dönmeden sekme) + yukarı çıkan köpekbalığı veya baloncuk animasyonu.'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            'PRIMM Değiştir & Üret: Denizyıldızı veya ahtapot ekleyip kılık değiştirme hızını ayarla; su altı baloncuk '
            "sesi ekle. 'Balığım neden ters döndü?' hata avı!")],
  'concepts': [('Döngü (Tekrar)',
                "Aynı blokları onlarca kez alt alta yazmak yerine bilgisayara 'bunu tekrar et' demektir.",
                ["'sürekli tekrarla': Oyun durana kadar kesintisiz çalışır.",
                 "'10 defa tekrarla': Sadece 10 kez çalışır, sonra alttaki koda geçer."],
                'Akvaryumdaki balığın yüzmesi için hangi döngüyü seçmeliyiz?'),
               ('Kılık ve Dönüş Stili',
                "Bir kuklanın farklı duruşlarına kılık denir. Kenardan sekerken baş aşağı dönmemesi için 'sol-sağ' "
                'stili seçilir.',
                ["'sonraki kılık' + '0.2 saniye bekle' = akıcı hareket!",
                 "'dönüş stilini sol-sağ yap' bloğu balığı düz tutar."],
                "'0.2 saniye bekle' koymazsak kılık değişimi nasıl görünür?")],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında', 0),
             ('motion', 'x: (-150) y: (40) konumuna git', 0),
             ('motion', 'dönüş stilini (sol-sağ) yap', 0),
             ('control', 'sürekli tekrarla', 0),
             ('motion', '(5) adım git', 1),
             ('looks', 'sonraki kılık', 1),
             ('motion', 'kenara geldiyse sektir', 1),
             ('control', '(0.15) saniye bekle', 1),
             ('end', 'son', 0)],
  'code_note': "5. haftadan miras: 'x: -150 y: 40 konumuna git' bloğunu döngünün DIŞINA (üstüne) koyduk! Döngünün "
               'içine koysaydık balık hiç ilerleyemezdi!',
  'steps': [('Deniz altı sahnesini kur',
             "Kedi kuklasını sil. Dekorlardan 'Underwater 1', kuklalardan 'Fish' ve 'Shark 2' (veya 'Octopus') ekle.",
             "Kukla kütüphanesinde 'Hayvanlar' sekmesine tıklayarak hızlıca bulabilirsin."),
            ('Başlangıç ve dönüş stilini ayarla',
             "5. haftadaki gibi yeşil bayrak altına başlangıç koordinatını ve 'dönüş stilini sol-sağ yap' bloğunu "
             'yerleştir.',
             'Bu iki blok döngünün ÜSTÜNDE olmalı.'),
            ('Sürekli yüzme döngüsünü kur',
             "Turuncu Kontrol'den 'sürekli tekrarla' ekle. İçine '5 adım git', 'sonraki kılık', 'kenara geldiyse "
             "sektir' ve '0.15 sn bekle' koy.",
             'Yeşil bayrağa basıp balığın yüzmesini izle!'),
            ('İkinci kuklaya farklı hız ve ses ver',
             "İkinci kuklaya aynı mantığı farklı adım sayısıyla (ör. 3 adım) ekle; arka plana hafif 'Bubbles' sesi "
             'koy.',
             'İki kukla farklı hızda hareket edince akvaryum çok gerçekçi görünür.')],
  'challenge': "Sahneye bir yengeç ekle: Sadece tabanda (y: -140) sağa-sola yürüsün ve her 3 saniyede bir 'Merhaba "
               "deniz!' desin (paralel ikinci yeşil bayrak bloğu kullan!).",
  'debug_tip': "Hata Avı: Balık kenara çarpınca baş aşağı yüzüyorsa 'dönüş stilini sol-sağ yap' bloğunu ekle! Çok "
               "titriyorsa '0.15 sn bekle' süresini artır.",
  'notebook': {'kazanim': 'Sonlu ve sürekli döngü bloklarını ayırt ederek kılık değişimi, kenardan sekme ve dönüş '
                          'stiliyle çoklu kuklalı animasyon oluşturur.',
               'etkinlik': "5. haftanın başlangıç koordinatı bilgisi üzerine döngüler eklenerek 'Canlı Akvaryum' "
                           'animasyonu geliştirildi ve hata ayıklama yapıldı.'},
  'discussion': ['Çizgi filmler saniyede kaç resim göstererek hareket hissi oluşturur?',
                 "Başlangıç konumunu yanlışlıkla 'sürekli tekrarla' içine koyarsak ne olur?"]},
 {'no': 7,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta07_etkilesimli_hikaye.sb3',
  'title': 'Etkileşimli Hikâye: Haber Salma ve Sahne Geçişleri',
  'aim': "Kuklalar arası senkronizasyonu 'haber salma' (broadcast) bloklarıyla kurmak; tıklama olayları, çoklu dekor "
         'geçişleri ve 3. haftada arşivlenen görsellerle etkileşimli hikâye üretmek.',
  'spiral_prev': "3. haftada 'Gorseller' klasörüne indirdiğimiz .png/.jpg dosyalarını + 5. haftanın koordinat/süzülme "
                 '+ 6. haftanın kılık animasyonu ve döngülerini birleştirir!',
  'spiral_new': "Olay odaklı programlama ('bu kuklaya tıklandığında') · 'haberini sal' / 'haberi gelince' (Broadcast) "
                "· Çoklu dekor geçişi ('dekoruna geç') · Göster/Gizle · Paralel bloklar.",
  'spiral_next': "8. haftada kuklaların kontrolünü tamamen oyuncunun klavyesine vereceğiz ve 'Seviye 2' geçişini bugün "
                 'öğrendiğimiz haber salma bloğuyla yapacağız!',
  'standards': 'MEB TYMM BTY.6.6.2 · Harvard Creative Computing Unit 3 (Stories) · MIT Scratch Story Cards',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "6. hafta akvaryumu hatırlatma. 'İki karakter aynı anda konuşup birbirini nasıl bölmez?' Tiyatro kulisi "
            "benzetmesi: Yönetmen 'Sahne 2!' diye haber salar, herkes kendi görevini yapar."),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "'Uzay Macerası' (2 sahneli etkileşimli hikâye): Sahne 1'de astronot ile roket konuşur; kullanıcı rokete "
            "(veya 'Fırlat!' düğmesine) tıklayınca 'firlama' haberi salınır, dekor Uzay'a geçer ve roket 6. hafta "
            'döngüsüyle alev saçarak yükselir!'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            '3. haftadaki kendi görselini sahneye yükleme ve kendi sesini kaydetme. Akran izleme: Sıra arkadaşının '
            'hikâyesinde düğmeye tıklayıp sahne geçişini test et.')],
  'concepts': [('Haber Salma (Broadcast)',
                'Bir kuklanın veya dekorun diğer bütün kuklalara gizli telsiz mesajı göndermesidir.',
                ["Düğmeye basılınca 'uzay_sahnesi' haberini sal.",
                 "Roket ve dekor 'uzay_sahnesi haberi gelince' kendi kodunu çalıştırır."],
                'Haber salma olmadan iki kuklanın sırayla konuşmasını ayarlamak neden zordur?'),
               ('Sahne ve Görünürlük Yönetimi',
                "Her sahnede hangi kuklanın görüneceğini 'göster' ve 'gizle' bloklarıyla yönetiriz.",
                ["Yeşil bayrakta: 'Sahne 1 dekoruna geç' ve ilk sahne kuklalarını 'göster'.",
                 "2. sahne haberi gelince gereksiz kuklaları 'gizle'."],
                "Gizlediğin bir kuklayı yeşil bayrakta tekrar 'göster' demezsen ne olur?")],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında  [Fırlat Düğmesi]', 0),
             ('looks', '(Başlangıç) dekoruna geç', 0),
             ('looks', 'göster', 0),
             ('events', 'bu kuklaya tıklandığında  [Fırlat Düğmesi]', 0),
             ('events', '(uzay_sahnesi) haberini sal', 0),
             ('looks', 'gizle', 0),
             ('events', '(uzay_sahnesi) haberi gelince  [Roket Kuklası]', 0),
             ('looks', '(Space) dekoruna geç', 0),
             ('motion', 'x: (0) y: (-130) konumuna git', 0),
             ('control', '(20) defa tekrarla', 0),
             ('motion', 'y konumunu (10) değiştir', 1),
             ('looks', 'sonraki kılık', 1),
             ('end', 'son', 0)],
  'code_note': "Sarmal bağlantı: Roketin kalkışında 5. haftanın başlangıç koordinatını, 6. haftanın sonlu döngüsü ('20 "
               "defa tekrarla') ve 'sonraki kılık' animasyonunu yeniden kullandık!",
  'steps': [('İki dekor hazırla',
             "Sahne'ye tıkla → Dekorlar sekmesinden 1. sahne (ör. 'City' veya 3. haftada indirdiğin görsel) ve 2. "
             "sahne ('Space') ekle.",
             "3. haftadaki görseli eklemek için 'Dekor Yükle' simgesine tıkla."),
            ('Karakter ve fırlat düğmesi ekle',
             "Astronot, Roket ve 'Button2' (üzerine 'FIRLAT' yaz) kuklalarını ekle.",
             "Düğmenin üstüne yazı yazmak için Kostümler sekmesinden 'T' (Metin) aracını seç."),
            ('Haber salma köprüsünü kur',
             "Button2'ye tıklanınca 'uzay_sahnesi' haberini sal ve düğmeyi gizle. Rokete 'uzay_sahnesi haberi gelince' "
             "dekoru değiştir ve 20 defa y'yi +10 değiştir.",
             'Haber adını yazarken Türkçe karakterde tutarlı ol (ör. uzay_sahnesi).'),
            ('Başlangıç sıfırlamasını unutma!',
             "Yeşil bayrak tıklandığında 1. dekora geç ve tüm 1. sahne kuklalarına 'göster' bloğunu koy.",
             'Test et: Hikâye bitince yeşil bayrağa tekrar bas, her şey en başa dönüyor mu?')],
  'challenge': "Hikâyene 3. bir sahne ('Gezegen') ekle ve roket yukarı ulaştığında yeni bir haber ('gezegen_inis') "
               'salarak 3. sahneye geçsin!',
  'debug_tip': "Hata Avı: Yeşil bayrağa 2. kez bastığında 'FIRLAT' düğmesi kayıp mı? Çünkü gizledin ama yeşil bayrakta "
               "'göster' bloğunu eklemeyi unuttun!",
  'notebook': {'kazanim': 'Tıklama olayları, haber salma (broadcast), dekor geçişleri ve görünürlük bloklarıyla çok '
                          'sahneli etkileşimli dijital hikâye tasarlar.',
               'etkinlik': '3. haftada arşivlenen görseller ve 5–6. haftanın animasyon blokları haber salma ile '
                           "birleştirilerek 2 sahneli 'Uzay Macerası' hikâyesi kodlandı."},
  'discussion': ['İnteraktif hikâye ile televizyonda izlediğimiz çizgi film arasındaki en büyük fark nedir?',
                 "Oyunlarda 'Oyun Bitti' veya '2. Bölüm' ekranı hangi blokla açılır?"]},
 {'no': 8,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta08_ilk_labirent.sb3',
  'title': 'Klavye Kontrolü ve Koşullar: İlk Labirent Oyunum',
  'aim': "Koşul blokları ('eğer ... ise') ve algılama bloklarıyla klavyeden yönetilen, duvar çarpışmasını kontrol eden "
         've hedefe ulaşınca seviye atlayan ilk oyununu programlamak.',
  'spiral_prev': "5. haftanın X–Y konum değişimi, 6. haftanın 'sürekli tekrarla' döngüsü ve 7. haftanın 'haber salma' "
                 '(Seviye 2 / Kazandın geçişi) bu oyunda birleşiyor!',
  'spiral_new': "Koşullu ifade ('eğer ... ise') · Algılama ('sağ ok tuşuna basıldı mı?', '... rengine değiyor mu?', "
                "'... değiyor mu?') · X/Y konumunu artırma-azaltma · Çarpışma kontrolü.",
  'spiral_next': "9. haftada bugün öğrendiğimiz 'eğer ... değiyor mu?' algılamasını ve sahne kontrolünü matematiksel "
                 'operatörlerle birleştirip Top Sektirme (Pong) oyununu yapacağız!',
  'standards': 'MEB TYMM BTY.6.6.2 · MEGEP Kontrol Deyimleri · Harvard Creative Computing Unit 4 (Games)',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "Gerçek hayattan 'Eğer ... ise' kararları (Eğer yağmur yağıyorsa şemsiye aç). Neden klavye hareketini "
            "'sürekli tekrarla + eğer tuşa basıldıysa' ile yapmak daha akıcıdır?"),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            'Dekorda tek renk duvarlı (ör. koyu mavi) sade bir labirent çizimi. Kâşif kuklası 4 ok tuşuyla hareket '
            "eder; mavi duvara değerse başa ışınlanır, altın yıldıza değerse 'kazandin' haberi salınır!"),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            '6. haftanın döngüsüyle labirent içine gidip gelen 1 hareketli engel ekleme! Arkadaşının labirentini oyna '
            've duvar geçiş hatası (bug) var mı test et.')],
  'concepts': [('Koşul (Eğer ... ise)',
                'Bilgisayarın karar vermesini sağlar: Şart doğruysa içindeki bloklar çalışır, değilse atlanır.',
                ['Eğer sağ ok tuşuna basıldıysa → x konumunu 5 değiştir.',
                 'Eğer mavi renge değiyorsa → başlangıç noktasına git!'],
                "Koşul bloğunu 'sürekli tekrarla' dışına koyarsak neden çalışmaz?"),
               ('Algılama ve Çarpışma',
                'Kuklanın çevresini hissetmesini sağlayan açık mavi bloklardır (robot sensörlerinin yazılım ikizi!).',
                ["'rengine değiyor mu?' ile duvarı algılarız.",
                 "'Yıldız değiyor mu?' ile hedefe ulaştığımızı anlarız."],
                '2. dönemdeki robotların duvarı algılaması ile bu bloğun benzerliği nedir?')],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında', 0),
             ('looks', '(Labirent1) dekoruna geç', 0),
             ('motion', 'x: (-200) y: (-140) konumuna git', 0),
             ('control', 'sürekli tekrarla', 0),
             ('control', 'eğer <(sağ ok) tuşuna basıldı mı?> ise', 1),
             ('motion', 'x konumunu (5) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(sol ok) tuşuna basıldı mı?> ise', 1),
             ('motion', 'x konumunu (-5) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(yukarı ok) tuşuna basıldı mı?> ise', 1),
             ('motion', 'y konumunu (5) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(aşağı ok) tuşuna basıldı mı?> ise', 1),
             ('motion', 'y konumunu (-5) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <[#1d4ed8] rengine değiyor mu?> ise', 1),
             ('sound', '(Boing) sesini başlat', 2),
             ('motion', 'x: (-200) y: (-140) konumuna git', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(Yıldız) değiyor mu?> ise', 1),
             ('events', '(kazandin) haberini sal', 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'code_note': 'Harika bir mühendislik ipucu: Algılama bloğundaki renk seçiciden (damlalık) sahnedeki duvar rengini '
               'birebir tıkla ki ton farkı olmasın!',
  'steps': [('Labirent dekorunu çiz',
             'Dekorlar → Çizim bölümünde tek bir koyu renkle (ör. mavi) geniş koridorlu basit bir labirent çiz. 2. '
             "dekor olarak 'Kazandın!' ekranı ekle.",
             'Koridorları kuklanın rahatça geçeceği kadar geniş bırak (kuklanın boyutunu 40–50 yap).'),
            ('4 yönlü klavye hareketini kodla',
             "Sürekli tekrarla içine 4 adet 'eğer ... tuşuna basıldı mı?' bloğu koy; sağ (+5 x), sol (-5 x), yukarı "
             '(+5 y), aşağı (-5 y).',
             "Her 'eğer' bloğunu bir öncekinin ALTINA koy, içine değil!"),
            ('Duvar çarpışmasını ekle',
             "Aynı sürekli tekrarla içine 'eğer [duvar rengi] rengine değiyor mu?' bloğunu ekle; değince başlangıç "
             'koordinatına geri dön.',
             'Renk kutusuna tıklayıp alttaki damlalık simgesiyle sahnedeki duvar rengini seç.'),
            ('Ödül ve kazanma haberini bağla',
             "Yıldız kuklası ekle. Yıldıza değince 'kazandin' haberini sal; haber gelince 'Kazandın!' dekoruna geç ve "
             'alkış sesi çal.',
             'Yeşil bayrağa basınca tekrar Labirent1 dekoruna döndüğünden emin ol.')],
  'challenge': '6. haftada öğrendiğin döngüyle labirentin ortasında yukarı-aşağı devriye gezen kırmızı bir '
               'lazer/düşman kuklası ekle; ona değince de başa dön!',
  'debug_tip': "Hata Avı: Kukla sadece bir yöne gidiyor ama diğer ok tuşları çalışmıyorsa 'eğer' bloklarını "
               'yanlışlıkla iç içe koymuş olabilirsin — hepsi aynı hizada alt alta olmalı!',
  'notebook': {'kazanim': "Koşul ('eğer...ise') ve algılama bloklarını döngü içinde kullanarak klavye kontrollü, duvar "
                          'çarpışmalı ve kazanma ekranlı labirent oyunu geliştirir.',
               'etkinlik': "5–7. haftaların koordinat, döngü ve haber salma bilgileri birleştirilerek 'İlk Labirent "
                           "Oyunum' kodlandı ve akran testiyle hataları ayıklandı."},
  'discussion': ['Oyun oynamak mı daha eğlenceli yoksa kendi kurallarını koyduğun oyunu yapmak mı?',
                 'Duvar algılama bloğu bir robotun önündeki engeli görmesine nasıl benziyor?']},
 {'no': 9,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta09_top_sektirme.sb3',
  'title': 'Operatörler ve Açı Fiziği: Top Sektirme Oyunu',
  'aim': 'Matematiksel ve rastgele sayı operatörlerini, yön/açı kontrolünü ve fare koordinat takibini kullanarak '
         'klasik Pong (Top Sektirme) oyununu programlamak.',
  'spiral_prev': "6. haftanın 'kenara geldiyse sektir' döngüsü + 8. haftanın 'eğer ... değiyor mu?' çarpışma "
                 "algılaması + 7. haftanın 'Oyun Bitti' haber salması birleşir!",
  'spiral_new': "Yeşil Operatörler ('160 ile 200 arasında rastgele sayı seç', '180 - yön') · Fare X takibi ('x "
                "konumunu farenin x'i yap') · Yön belirleme ('45 yönüne yönel') · Oyun sonu çizgisi.",
  'spiral_next': '10. haftada bugün yaptığımız Top Sektirme oyununu AÇIP içine Değişkenler (Puan + 30 sn Geri Sayım + '
                 "Hız Artışı) ekleyerek 'Zamana Karşı Yarış'a yükselteceğiz!",
  'standards': 'MEB TYMM BTY.6.6.2 · MEGEP Programlama Mantığı (Operatörler) · MIT Scratch Pong Game Cards',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "8. hafta labirentinden köprü: 'Top hep aynı açıdan sekerse oyun sıkıcı olur mu?' Tahtada açı ve rastgele "
            'sayı deneyi (zar atmak gibi!).'),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            '3 kuklalı Pong mimarisi: (1) Raket (fare X konumunu takip eder), (2) Top (45° açıyla başlar, kenardan '
            'seker, rakete değince 160–200° arası rastgele döner + 15 adım uzaklaşır), (3) Alt kırmızı çizgi (değince '
            "'oyun_bitti' haberi)."),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Topun rakete yapışıp titreme hatasını (sticky paddle bug!) 15 adım uzaklaşma ve '0.1 sn bekle' ile çözme. "
            "Dosyayı 'hafta09_top_sektirme.sb3' olarak kaydet (haftaya devam edeceğiz!).")],
  'concepts': [('Rastgele Sayı Operatörü',
                'Bilgisayarın verdiğimiz iki sayı arasından her seferinde sürpriz bir sayı seçmesini sağlar.',
                ["'160 ile 200 arasında rastgele sayı seç' → top her sektiğinde farklı yöne gider!",
                 'Şans ve heyecan katan tüm oyunların sırrıdır.'],
                'Top her seferinde tam 180° geri dönseydi oyun nasıl olurdu?'),
               ('Fare Takibi',
                'Raket kuklasının sadece yatayda (X) fareyi takip etmesi, dikeyde (Y) sabit kalmasıdır.',
                ["'x konumunu (farenin x'i) yap' → Y hep -145 kalır.",
                 'İstersen 8. haftadaki sağ-sol ok tuşlarıyla da kontrol edebilirsin.'],
                "Raket 'fare imlecine git' deseydik ne sorun çıkardı?")],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında  [Raket Kuklası]', 0),
             ('motion', 'x: (0) y: (-145) konumuna git', 0),
             ('control', 'sürekli tekrarla', 0),
             ('motion', "x konumunu (farenin x'i) yap", 1),
             ('end', 'son', 0),
             ('events', '⚑ yeşil bayrak tıklandığında  [Top Kuklası]', 0),
             ('motion', 'x: (0) y: (120) konumuna git', 0),
             ('motion', '(45) yönüne yönel', 0),
             ('control', 'sürekli tekrarla', 0),
             ('motion', '(10) adım git', 1),
             ('motion', 'kenara geldiyse sektir', 1),
             ('control', 'eğer <(Raket) değiyor mu?> ise', 1),
             ('sound', '(Pop) sesini başlat', 2),
             ('motion', '↻ ((160) ile (200) arasında rastgele sayı seç) derece dön', 2),
             ('motion', '(15) adım git', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(KırmızıÇizgi) değiyor mu?> ise', 1),
             ('events', '(oyun_bitti) haberini sal', 2),
             ('control', '(tümünü) durdur', 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'code_note': "Kaydetmeyi unutma: 10. haftada sıfırdan başlamayacağız; tam olarak bu 'hafta09_top_sektirme.sb3' "
               'dosyasını açıp Puan ve Süre ekleyeceğiz!',
  'steps': [('Sahne ve 3 kuklayı ekle',
             "'Neon Tunnel' dekorunu seç. 'Ball' (Top), 'Paddle' (Raket) ve 'Line' (alt kenara kırmızı çizgi, y:-170) "
             'kuklalarını ekle.',
             'Line kuklasını sahnenin en altına yerleştir.'),
            ('Raketi fareye bağla',
             "Paddle kuklasında yeşil bayrak → 'x:0 y:-145 konumuna git' → 'sürekli tekrarla' içinde 'x konumunu "
             "farenin x'i yap'.",
             'Raket sadece sağa-sola kaymalı, yukarı çıkmamalı.'),
            ('Topun hareketi ve sekmesini yaz',
             "Ball kuklasında '45 yönüne yönel' + sürekli '10 adım git' + 'kenara geldiyse sektir'. Rakete değerse "
             'rastgele 160–200° dön ve 15 adım uzaklaş.',
             '15 adım uzaklaşma bloğu topun raketin içine sıkışmasını önler.'),
            ('Kırmızı çizgi ve bitişi ekle',
             "Top 'Line' kuklasına değerse 'oyun_bitti' haberini sal ve 'tümünü durdur'.",
             "Kaydet: 'Scratch_Projelerim/hafta09_top_sektirme.sb3'.")],
  'challenge': "Top rakete her çarptığında 'renk etkisini 25 değiştir' bloğuyla topun rengini değiştir ve oyun alanına "
               'üstten çarptığında seken 1 tane bonus kutu ekle!',
  'debug_tip': "Hata Avı: Top raketin üstünde titreyip sıkışıyorsa, dönüş bloğunun hemen altına '15 adım git' ve '0.1 "
               "sn bekle' ekle.",
  'notebook': {'kazanim': 'Rastgele sayı ve yön operatörleri ile fare koordinat takibini kullanarak etkileşimli Top '
                          'Sektirme (Pong) oyunu geliştirir.',
               'etkinlik': "6–8. haftaların döngü ve algılama blokları üzerine rastgele açı fiziği eklenerek 'Top "
                           "Sektirme' oyunu kodlandı ve kaydedildi."},
  'discussion': ['Oyun tasarımında matematik (açılar, koordinatlar, rastgele sayılar) neden vazgeçilmezdir?',
                 'Raket hızını veya top boyutunu değiştirirsek oyunun zorluğu nasıl değişir?']},
 {'no': 10,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta10_zamana_karsi.sb3',
  'title': 'Değişkenler (Puan ve Süre): Zamana Karşı Yarış',
  'aim': 'Değişken kavramını (bellekte veri saklama ve güncelleme) öğrenerek 9. haftada yapılan Top Sektirme oyununa '
         'Puan, 30 Saniyelik Geri Sayım ve Dinamik Hız mekaniği eklemek.',
  'spiral_prev': "Doğrudan 9. haftada kaydettiğimiz 'hafta09_top_sektirme.sb3' projesini açar ve geliştirir! Ayrıca 7. "
                 'haftanın haber salma mekaniğini kullanır.',
  'spiral_new': "Turuncu Değişkenler ('Bir Değişken Oluştur') · Başlangıç sıfırlama ('Puan = 0', 'Süre = 30', 'Hız = "
                "8') · Değişken artırma/azaltma · Karşılaştırma ('Süre = 0', 'Puan > 9').",
  'spiral_next': "11. haftada bugün öğrendiğimiz Puan ve Süre değişkenlerinin yanına 'Can' (hak) değişkenini ve 'İkiz "
                 "Oluşturma' (klonlama) bloklarını ekleyip Elma Toplama oyunu yapacağız!",
  'standards': 'MEB TYMM BTY.6.6.2 · MEGEP Programlamaya Giriş (Değişkenler) · Harvard Creative Computing Unit 4',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "Somut benzetme: Üzerinde 'PUAN' ve 'SÜRE' yazılı iki fiziksel kutu/bardak — içine taş atınca artar, "
            'çıkarınca azalır. Bilgisayarın hafızasındaki etiketli kutular = Değişken!'),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "9. haftanın Top Sektirme dosyasını aç! (1) 'Puan', 'Süre' ve 'Hız' değişkenlerini oluştur. (2) Rakete her "
            "değince Puan +1 ve Hız +0.5! (3) Paralel blokla her 1 saniyede Süre -1; Süre = 0 olunca 'Kazandın!' "
            'haberi.'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Sınıf rekoru turnuvası: 30 saniyede en yüksek puanı kim topluyor? 'Neden yeşil bayrağa basınca Puan "
            "sıfırlanmadı?' debug testi.")],
  'concepts': [('Değişken (Hafıza Kutusu)',
                'Program çalışırken değeri değişebilen verileri (puan, süre, can, hız) saklayan etiketli bellek '
                'kutusudur.',
                ['Oyun başında MUTLAKA başlangıç değeri ver: Puan = 0, Süre = 30.',
                 "Olay oldukça değiştir: Rakete değince Puan'ı 1 kadar değiştir."],
                "Oyun başında 'Puan'ı 0 yap' koymazsak ikinci oyunda ne olur?"),
               ('Dinamik Zorluk (Hız Değişkeni)',
                "Sabit '10 adım git' yerine '(Hız) adım git' yazarsak oyun ilerledikçe heyecan kendiliğinden artar!",
                ["Başta Hız = 8, her sektirmede Hız'ı 0.5 değiştir.",
                 'Aynı değişkeni gelecekte Arduino motor hızında da kullanacağız!'],
                'Hız sınırsız artarsa oyun oynanabilir kalır mı? Üst sınır koyabilir miyiz?')],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında  [Zamanlayıcı - Sahne/Top]', 0),
             ('variables', '(Puan) değişkenini (0) yap', 0),
             ('variables', '(Süre) değişkenini (30) yap', 0),
             ('variables', '(Hız) değişkenini (8) yap', 0),
             ('control', '((Süre) = (0)) olana kadar tekrarla', 0),
             ('control', '(1) saniye bekle', 1),
             ('variables', '(Süre) değişkenini (-1) kadar değiştir', 1),
             ('end', 'son', 0),
             ('events', '(sure_bitti_kazandin) haberini sal', 0),
             ('control', '(tümünü) durdur', 0),
             ('control', 'eğer <(Raket) değiyor mu?> ise  [Top İçine Ekle]', 0),
             ('variables', '(Puan) değişkenini (1) kadar değiştir', 1),
             ('variables', '(Hız) değişkenini (0.5) kadar değiştir', 1),
             ('sound', '(Pop) sesini başlat', 1),
             ('motion', '↻ ((160) ile (200) arasında rastgele sayı seç) derece dön', 1),
             ('motion', '(15) adım git', 1),
             ('end', 'son', 0)],
  'code_note': "9. haftadaki '10 adım git' bloğunun içine turuncu '(Hız)' değişkenini sürükleyip bırak! İşte gerçek "
               'bir oyun motoru böyle güncellenir.',
  'steps': [('9. haftanın dosyasını aç',
             "Dosya → Bilgisayarından yükle diyerek 'hafta09_top_sektirme.sb3' projeni aç.",
             "Dosyanı bulamadıysan Öğrenci Köşesi'nden 9. hafta başlangıç .sb3 dosyasını indirebilirsin."),
            ('3 değişken oluştur',
             "Turuncu Değişkenler bölümünden 'Puan', 'Süre' ve 'Hız' değişkenlerini oluştur. 'Hız'ın yanındaki tiki "
             'kaldırıp gizleyebilirsin.',
             'Sahnede sadece Puan ve Süre görünmesi daha temiz olur.'),
            ('Geri sayım sayacını yaz',
             "Yeni bir yeşil bayrak bloğu ekle: Süre=30, Puan=0, Hız=8 yap. 'Süre = 0 olana kadar tekrarla' içine '1 "
             "sn bekle' ve 'Süre'yi -1 değiştir' koy.",
             "Eğer '1 sn bekle' koymazsan 30 saniye göz açıp kapayıncaya kadar sıfırlanır!"),
            ('Puan ve hız artışını bağla',
             "Topun 'Raket değiyor mu?' bloğunun içine Puan +1 ve Hız +0.5 ekle; '10 adım git' yerine '(Hız) adım git' "
             "yap. Farklı kaydet: 'hafta10_zamana_karsi.sb3'.",
             '30 saniye dayanıp kaç puan topladığını test et!')],
  'challenge': "Bir de 'En Yüksek Puan' değişkeni ekle! Süre bittiğinde 'eğer Puan > En Yüksek Puan ise En Yüksek "
               "Puan'ı Puan yap' kodunu yaz!",
  'debug_tip': "Hata Avı: Süre 0'ın altına (-1, -2...) düşüyorsa 'sürekli tekrarla' yerine 'Süre = 0 olana kadar "
               "tekrarla' bloğunu kullan!",
  'notebook': {'kazanim': 'Değişken kavramını kullanarak oyunlarda puan, geri sayım sayacı ve dinamik hız mekaniği '
                          'geliştirir.',
               'etkinlik': "9. haftada yapılan Top Sektirme oyunu değişkenlerle geliştirilerek 'Zamana Karşı Yarış' "
                           'sürümüne yükseltildi.'},
  'discussion': ['Bir oyunda zaman sınırı olması oyuncunun heyecanını nasıl değiştirir?',
                 'Günlük hayatta bilgisayarların değişken (hafıza) olarak tuttuğu başka hangi sayılar vardır (saat, '
                 'sıcaklık, adım sayacı)?']},
 {'no': 11,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta11_elma_toplama.sb3',
  'title': 'Can Sistemi ve İkizler (Klonlama): Elma Toplama',
  'aim': "Klonlama (ikiz oluşturma), 'eğer ... ise / değilse' ikili karar yapısı ve 'Can' (hak) değişkeniyle yukarıdan "
         'düşen iyi/zararlı nesneleri yakalama oyunu geliştirmek.',
  'spiral_prev': '10. haftanın Puan & Süre değişkenleri + 9. haftanın rastgele sayı operatörü + 8. haftanın '
                 "klavye/fare kontrolü bu oyunda yeni 'Can' ve 'İkizler' ile genişler!",
  'spiral_new': "İkiz Oluşturma ('kendimin ikizini yarat', 'ikiz olarak başladığımda', 'bu ikizi sil') · 'Can' "
                "değişkeni (3 hak → 0'da kaybet) · 'eğer ... ise / değilse' · Yerçekimi hissi (y'yi azaltma).",
  'spiral_next': '12. haftada bugün öğrendiğimiz klonlama ve can sistemini, kendi Özel Bloklarımızla (Fonksiyonlar) '
                 'temizleyip 3 Seviyeli bir Uzay Kalkanı oyununa dönüştüreceğiz!',
  'standards': 'MEB TYMM BTY.6.6.2 · MIT Scratch Catch Game Cards · MEGEP Kontrol Deyimleri',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "10. haftadan köprü: 'Ekrandan 20 tane elma yağsın istesek 20 ayrı kukla mı ekleriz?' Klonlama (İkiz) "
            'fikri: 1 ana elma saklanır, her saniye kendi ikizini doğurup aşağı bırakır!'),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "'Bahçeden Elma Toplama' oyunu: Sepet (ok tuşlarıyla yatay hareket), Kırmızı Elma ikizleri (sepete değerse "
            "Puan +1, yere düşerse Can -1!), Çürük Elma / Taş ikizleri (sepete değerse Can -1!). Can = 0 olunca 'Oyun "
            "Bitti'."),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Altın Elma (+3 Puan, nadir düşer!) ekleme ve 'İkizleri silmezsek Scratch neden yavaşlar?' (bellek "
            'temizliği) tartışması.')],
  'concepts': [('İkiz Oluşturma (Klonlama)',
                'Tek bir kukladan çalışma anında onlarca kopya üretmek ve işi bitince silmektir.',
                ["Ana kukla 'gizle' olur, her 1 sn'de 'kendimin ikizini yarat' der.",
                 "İkiz doğunca 'göster' olur, yukarıdan rastgele X'te düşer, işi bitince 'bu ikizi sil' çalışır."],
                'İkizleri işi bitince silmezsek ekranda ne olur?'),
               ('Can (Hak) Sistemi ve Eğer/Değilse',
                'Oyuncuya 3 hata hakkı veririz; can 0 olunca kaybetme ekranı açılır.',
                ["Başta Can = 3 · Çürük elmaya değince Can'ı -1 değiştir.",
                 "Eğer Can = 0 ise 'oyun_bitti' haberini sal."],
                'Bir oyunda hiç kaybetme ihtimali olmasa o oyun heyecanlı olur muydu?')],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında  [Elma Kuklası - Ana]', 0),
             ('variables', '(Puan) değişkenini (0) yap', 0),
             ('variables', '(Can) değişkenini (3) yap', 0),
             ('looks', 'gizle', 0),
             ('control', 'sürekli tekrarla', 0),
             ('control', '(kendimin) ikizini yarat', 1),
             ('control', '((0.8) ile (1.5) arasında rastgele sayı seç) saniye bekle', 1),
             ('end', 'son', 0),
             ('control', 'ikiz olarak başladığımda  [Düşen Elma]', 0),
             ('motion', 'x: ((-210) ile (210) arasında rastgele sayı seç) y: (170) konumuna git', 0),
             ('looks', 'göster', 0),
             ('control', '<(y konumu) < (-165)> olana kadar tekrarla', 0),
             ('motion', 'y konumunu (-6) değiştir', 1),
             ('control', 'eğer <(Sepet) değiyor mu?> ise', 1),
             ('variables', '(Puan) değişkenini (1) kadar değiştir', 2),
             ('sound', '(Chomp) sesini başlat', 2),
             ('control', 'bu ikizi sil', 2),
             ('end', 'son', 1),
             ('end', 'son', 0),
             ('variables', '(Can) değişkenini (-1) kadar değiştir', 0),
             ('control', 'eğer <(Can) = (0)> ise', 0),
             ('events', '(oyun_bitti) haberini sal', 1),
             ('control', '(tümünü) durdur', 1),
             ('end', 'son', 0),
             ('control', 'bu ikizi sil', 0)],
  'code_note': "Dikkat! Düşen elma sepete değmeden yere (y < -165) ulaşırsa döngü biter, Can -1 düşer ve 'bu ikizi "
               "sil' belleği tertemiz tutar!",
  'steps': [('Bahçe dekoru, Sepet ve Elma ekle',
             "'Blue Sky' dekorunu, 'Bowl' (Sepet) ve 'Apple' (Elma) kuklalarını ekle.",
             'Sepeti y:-140 hizasına koy ve 8. haftadaki gibi sağ-sol ok tuşlarıyla (+8 / -8 x) hareket ettir.'),
            ('Puan ve Can değişkenlerini kur',
             "Değişkenlerden 'Puan' ve 'Can' oluştur. Yeşil bayrakta Puan=0, Can=3 yap.",
             'Ana elma kuklasını gizle ki sahnede donmuş bir elma kalmasın.'),
            ('İkiz düşüş kodunu yaz',
             "'ikiz olarak başladığımda' bloğuyla elmayı rastgele X (-210..210), y:170'te göster ve 'y konumu < -165 "
             "olana kadar' y'yi -6 değiştir.",
             "Sepete değince Puan +1 + ses + 'bu ikizi sil' ekle!"),
            ('Zararlı nesne (Taş / Çürük Elma) ekle',
             'Elma kuklasını kopyala, rengini kahverengi/gri yap; sepete değerse Can -1 olsun, yere düşerse bir şey '
             'olmasın.',
             "Can = 0 olunca 'oyun_bitti' haberiyle dekoru değiştir.")],
  'challenge': "Puan 10'u geçtiğinde elmaların düşme hızı (-6'dan -9'a) artsın ve ara sıra düşen 1 'Kalp' ikizi "
               'yakalanınca Can +1 versin!',
  'debug_tip': "Hata Avı: Ekranda yüzlerce elma birikip donuyorsa, ikiz kodunun en altına 'bu ikizi sil' bloğunu "
               'koymayı unutmuşsundur!',
  'notebook': {'kazanim': 'İkiz oluşturma (klonlama), can değişkeni ve karşılaştırma operatörlerini kullanarak '
                          'yukarıdan düşen nesneleri yakalama oyunu geliştirir.',
               'etkinlik': "10. haftanın değişken bilgileri klonlama ile birleştirilerek 'Elma Toplama' oyunu (puan + "
                           '3 can + zararlı nesne) kodlandı.'},
  'discussion': ["Gerçek dünyada yerçekimi nesneleri aşağı çeker; Scratch'te yerçekimini hangi eksen ve işlemle taklit "
                 'ettik?',
                 'Klonlama (ikiz oluşturma) yerine 30 ayrı kukla ekleseydik kodda hata düzeltmek neden çok '
                 'zorlaşırdı?']},
 {'no': 12,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta12_uzay_kalkani.sb3',
  'title': 'Özel Bloklar (Fonksiyonlar) ve Çok Seviyeli Oyun',
  'aim': "Tekrar eden kod gruplarını 'Bloklarım' (özel blok/fonksiyon) altında toplayarak temiz ve okunabilir kod "
         'yazmak; 3 seviyeli (Level 1–2–3) bir oyun mimarisi kurmak.',
  'spiral_prev': '7. hafta haber salma + 8. hafta yön tuşları + 10. hafta puan/hız değişkeni + 11. hafta ikiz '
                 'oluşturma ve can sistemi — hepsi bu hafta Özel Bloklarla birleşiyor!',
  'spiral_new': "Pembe 'Bloklarım' (Bir Blok Oluştur: OyunuSifirla, HasarAl, SeviyeGec) · Seviye değişkeni (Seviye 1 → "
                '2 → 3) · Temiz ve modüler yazılım mimarisi.',
  'spiral_next': '13. haftada artık tek oyunculu oyunları aşıp aynı klavyede arkadaşınla yarışacağın Çift Kişilik '
                 '(Multiplayer) oyunu bu modüler yapıyla kuracağız!',
  'standards': 'MEB TYMM BTY.6.6.2 · MEGEP Metotlar (Alt Programlar) · Harvard Creative Computing Unit 5',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "'Aynı 5 bloğu oyunun 3 farklı yerinde tekrar yazmak zorunda kalsak ne olur?' Kendi pembe bloğunu icat "
            "etme: 'HasarAl' bloğu tek satırda ses + titreme + Can -1 yapar!"),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "'Uzay Kalkanı: 3 Seviye' — Uzay gemisi göktaşlarından (ikizler) kaçar ve enerji kürelerini toplar. Puan "
            "5'te Seviye 2'ye (hız artar, dekor değişir), Puan 12'de Seviye 3'e geçer! 'OyunuSifirla' ve 'HasarAl' "
            'özel blokları tanımlanır.'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Kod Temizliği Atölyesi: Karmaşık uzun kodu özel bloklarla kısaltıp okunabilirliğini karşılaştırma. '2. "
            "dönem Arduino'da fonksiyon (void) yazınca bunu hatırlayacaksınız!'")],
  'concepts': [('Özel Blok (Fonksiyon / Metot)',
                'Birden çok komutu tek bir isim altında toplayan kendi ürettiğimiz özel kod bloğudur.',
                ["'HasarAl' bloğu: Ses çal + 3 kez renk yanıp sön + Can'ı -1 değiştir.",
                 'Bir şeyi değiştirmek istediğinde tek yerden değiştirirsin!'],
                'Özel bloklar kodumuzu hem nasıl kısaltır hem de hata bulmayı nasıl kolaylaştırır?'),
               ('Seviye (Level) Mimarisi',
                'Oyuncunun başarısına göre dekorun, hızın ve kuralların aşamalı olarak zorlaşmasıdır.',
                ['Seviye 1 (Puan 0–4): Yavaş göktaşları · Seviye 2 (Puan 5–11): Orta hız · Seviye 3 (Puan 12+): Hızlı '
                 '+ Büyük Final!'],
                'Seviye geçişi oyuncuya neden daha fazla motivasyon verir?')],
  'blocks': [('myblocks', 'tanımla [HasarAl]', 0),
             ('sound', '(Laser2) sesini başlat', 0),
             ('variables', '(Can) değişkenini (-1) kadar değiştir', 0),
             ('control', '(3) defa tekrarla', 0),
             ('looks', 'hayalet etkisini (60) yap', 1),
             ('control', '(0.1) saniye bekle', 1),
             ('looks', 'görsel etkileri temizle', 1),
             ('control', '(0.1) saniye bekle', 1),
             ('end', 'son', 0),
             ('myblocks', 'tanımla [SeviyeKontrol]', 0),
             ('control', 'eğer <<(Puan) = (5)> ve <(Seviye) = (1)>> ise', 0),
             ('variables', '(Seviye) değişkenini (2) yap', 1),
             ('variables', '(Hız) değişkenini (10) yap', 1),
             ('looks', '(Nebula) dekoruna geç', 1),
             ('looks', '(SEVİYE 2 BAŞLADI!) diye (1.5) saniye konuş', 1),
             ('end', 'son', 0),
             ('events', '⚑ yeşil bayrak tıklandığında  [Uzay Gemisi]', 0),
             ('control', 'sürekli tekrarla', 0),
             ('control', 'eğer <(Göktaşı) değiyor mu?> ise', 1),
             ('myblocks', 'HasarAl', 2),
             ('end', 'son', 1),
             ('myblocks', 'SeviyeKontrol', 1),
             ('end', 'son', 0)],
  'code_note': "Özel blok sayesinde ana 'sürekli tekrarla' döngün sadece 4 satır ve kitap gibi okunaklı! İşte büyük "
               'yazılımcılar kodu böyle düzenler.',
  'steps': [('3 farklı uzay dekoru ekle',
             "'Stars' (Seviye 1), 'Nebula' (Seviye 2) ve 'Galaxy' (Seviye 3) dekorlarını sahneye ekle.",
             'Dekor adlarını Seviye1, Seviye2, Seviye3 yaparsan kodlaması daha kolay olur.'),
            ('Kendi özel bloğunu oluştur',
             "Pembe 'Bloklarım' → 'Bir Blok Oluştur' → adını 'HasarAl' koy. Altına ses, yanıp sönme ve 'Can -1' "
             'bloklarını diz.',
             "Artık 'HasarAl' bloğunu her yerde tek parça gibi kullanabilirsin!"),
            ("'SeviyeKontrol' bloğunu yaz",
             "'Seviye' değişkeni ekle (başta 1). Puan 5 olunca Seviye=2, Hız artar, Nebula dekoruna geçer; Puan 12 "
             'olunca Seviye=3 olur.',
             "'ve' yeşil operatörüyle seviye geçişinin sadece 1 kez tetiklenmesini sağla."),
            ('İkiz göktaşları ve enerji yıldızları ekle',
             '11. haftadaki ikiz mantığıyla göktaşları (-Hız) ile düşsün; enerji yıldızları +1 Puan versin.',
             "Puan 20'ye ulaşınca 'Galaksiyi Kurtardın!' final ekranını aç.")],
  'challenge': 'Gemine Boşluk (Space) tuşuyla ateşlenen bir kalkan/lazer ikizi ekle; lazer göktaşına değince her iki '
               'ikiz de silinsin ve +1 puan gelsin!',
  'debug_tip': "Hata Avı: Seviye 2 yazısı ekranda sürekli tekrar çıkıyorsa 'Puan = 5' koşulunun yanına 've Seviye = 1' "
               'şartını eklemeyi unutmuşsundur!',
  'notebook': {'kazanim': 'Tekrar eden işlemleri özel bloklar (fonksiyonlar) içinde modülerleştirerek çok seviyeli '
                          'oyun mimarisi geliştirir.',
               'etkinlik': "Önceki haftaların değişken ve klonlama mekanikleri 'HasarAl' ve 'SeviyeKontrol' özel "
                           "bloklarıyla düzenlenerek 3 seviyeli 'Uzay Kalkanı' oyunu kodlandı."},
  'discussion': ['Özel blok (fonksiyon) kullanmak uzun bir kodda hata aramayı nasıl kolaylaştırır?',
                 'Bir oyunda zorluğun aniden çok zor olması yerine kademeli artması neden önemlidir?']},
 {'no': 13,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'sb3_file': 'assets/robotik/hafta13_cift_kisilik_yaris.sb3',
  'title': 'Çift Kişilik (Multiplayer) Oyun ve Akıllı Rakip',
  'aim': 'Aynı klavyede iki bağımsız kontrol şeması (W-A-S-D ve Ok Tuşları), iki ayrı puan değişkeni ve üç durumlu '
         'kazanma mantığı (1. Oyuncu / 2. Oyuncu / Berabere) ile çift kişilik oyun programlamak.',
  'spiral_prev': '1–12. haftalardaki TÜM Scratch becerilerinin (koordinat, döngü, haber salma, klavye, rastgele '
                 'operatör, değişken, süre, özel blok) ortak şöleni!',
  'spiral_new': 'Çift klavye kontrolü (W-A-S-D vs Ok Tuşları) · İki bağımsız puan değişkeni (Puan1, Puan2) · İç içe '
                "'eğer/değilse' ile 3 sonuçlu karar (Kazanan1 / Kazanan2 / Berabere).",
  'spiral_next': 'Artık tüm Scratch araç kutusu tamam! 14–17. haftalarda kendi özgün 1. Dönem Bitirme Oyununu '
                 "planlayıp kodlayacak ve Oyun Fuarı'nda sunacaksın!",
  'standards': 'MEB TYMM BTY.6.6.2 · MEGEP Programlama Uygulamaları',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "14 bilgisayarda 2'şer kişilik eşli çalışma heyecanı! Aynı klavyede 2 kişi el ele çarpmadan nasıl oynar? "
            'Sol el: W-A-S-D, Sağ el: Ok Tuşları.'),
           ('2. Ders (40 dk) · Kodla & İnşa Et',
            "'Hazine Avı Düellosu (2 Kişilik)': Sahnede rastgele yer değiştiren 1 Altın Yıldız ve 1 Hızlı Kutu. 1. "
            'Oyuncu (Mavi Robot - WASD) ve 2. Oyuncu (Turuncu Robot - Oklar) 45 saniyede en çok yıldızı toplar. Süre '
            'bitince Puan1 vs Puan2 karşılaştırılır!'),
           ('3. Ders (40 dk) · Turnuva & Debug',
            'Çift kişilik mini sınıf turnuvası! Berabere kalma durumunu bilerek test etme (ör. ikisi de 0 veya 5 '
            "puanla bitirince 'BERABERE!' diyor mu?).")],
  'concepts': [('Bağımsız Kontrol ve Paralellik',
                'İki farklı kukla aynı anda kendi yeşil bayrak döngüsünü çalıştırarak birbirini beklemeden hareket '
                'eder.',
                ['1. Kukla: W (yukarı), S (aşağı), A (sola), D (sağa).',
                 '2. Kukla: Yukarı, Aşağı, Sol, Sağ ok tuşları.'],
                'İki oyuncunun hızları farklı olsa oyun adil olur muydu?'),
               ('Üç Durumlu Karar Zinciri',
                'İki sayıyı karşılaştırırken 3 ihtimal vardır: Büyük, Küçük veya Eşit (Berabere)!',
                ['Eğer Puan1 > Puan2 ise → 1. Oyuncu Kazandı!',
                 'Değilse: Eğer Puan2 > Puan1 ise → 2. Oyuncu Kazandı! Değilse → Berabere!'],
                "Sadece 'Puan1 > Puan2' yazıp değilse '2. Oyuncu Kazandı' deseydik beraberlikte ne olurdu?")],
  'blocks': [('events', '⚑ yeşil bayrak tıklandığında  [1. Oyuncu - WASD]', 0),
             ('motion', 'x: (-160) y: (0) konumuna git', 0),
             ('control', 'sürekli tekrarla', 0),
             ('control', 'eğer <(w) tuşuna basıldı mı?> ise', 1),
             ('motion', 'y konumunu (6) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(s) tuşuna basıldı mı?> ise', 1),
             ('motion', 'y konumunu (-6) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(a) tuşuna basıldı mı?> ise', 1),
             ('motion', 'x konumunu (-6) değiştir', 2),
             ('end', 'son', 1),
             ('control', 'eğer <(d) tuşuna basıldı mı?> ise', 1),
             ('motion', 'x konumunu (6) değiştir', 2),
             ('end', 'son', 1),
             ('end', 'son', 0),
             ('events', '(sure_bitti) haberi gelince  [Hakem / Kazanan Kontrolü]', 0),
             ('control', 'eğer <(Puan1) > (Puan2)> ise', 0),
             ('looks', '(1. OYUNCU KAZANDI!) diye (4) saniye konuş', 1),
             ('control', 'değilse', 0),
             ('control', 'eğer <(Puan2) > (Puan1)> ise', 1),
             ('looks', '(2. OYUNCU KAZANDI!) diye (4) saniye konuş', 2),
             ('control', 'değilse', 1),
             ('looks', '(BERABERE! RÖVANŞ ZAMANI!) diye (4) saniye konuş', 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'code_note': 'Önemli kontrol: Yıldız kuklası 1. Oyuncuya değerse Puan1 +1, 2. Oyuncuya değerse Puan2 +1 yapar ve '
               "hemen 'rastgele konuma git' bloğuyla yeni yere ışınlanır!",
  'steps': [('İki farklı renkte oyuncu kuklası ekle',
             'Oyuncu1 (Mavi) ve Oyuncu2 (Turuncu) kuklalarını ekle; başlangıçta biri sola (-160, 0), diğeri sağa '
             '(+160, 0) yerleşsin.',
             'Boyutlarını aynı (ör. %60) yap ki yarışma adil olsun.'),
            ('WASD ve Ok Tuşlarını kodla',
             "Oyuncu1'e W-A-S-D, Oyuncu2'ye Ok Tuşları hareket kodunu yaz. İkisinin de hızı 6 olsun.",
             '1. Oyuncunun kodunu 2. Oyuncunun üstüne sürükleyip sadece tuş adlarını değiştirerek zamandan '
             'kazanabilirsin!'),
            ('Rastgele ışınlanan Yıldız ve 45 sn Süre ekle',
             "Yıldız: Oyuncu1'e değince Puan1 +1 + rastgele konuma git; Oyuncu2'ye değince Puan2 +1 + rastgele konuma "
             'git. 10. haftadaki 45 sn sayacı ekle.',
             "Süre bitince 'sure_bitti' haberini sal!"),
            ('3 durumlu kazanan hakemini yaz',
             "'sure_bitti' haberi gelince iç içe 'eğer / değilse' ile Kazanan 1, Kazanan 2 ve Berabere mesajlarını "
             'ekle.',
             'Sıra arkadaşınla 1 el oynayıp tüm durumları test et!')],
  'challenge': "Sahneye 3 saniyede bir kaybolup çıkan 'Süper Elmas' (+3 puan) ve dokunan oyuncuyu 2 saniye donduran "
               "'Buz Küpü' ekle!",
  'debug_tip': 'Hata Avı: Yıldız bir oyuncuya değdiğinde puan 1 yerine 5-6 birden artıyorsa, puanı artırdıktan hemen '
               "sonra 'rastgele konuma git' bloğunu koymayı unutmuşsundur!",
  'notebook': {'kazanim': 'Çift klavye kontrolü, iki bağımsız puan değişkeni ve iç içe karar yapılarıyla çift kişilik '
                          'etkileşimli oyun geliştirir.',
               'etkinlik': "1–12. haftaların tüm blok yapıları birleştirilerek WASD ve Ok tuşlarıyla oynanan 'Hazine "
                           "Avı Düellosu' kodlandı ve sınıf turnuvası yapıldı."},
  'discussion': ['Tek kişilik oyunlarla çift kişilik oyunların tasarımında en büyük fark nedir?',
                 'Beraberlik durumunu kodlamasaydık oyunda hangi adaletsizlik olurdu?']},
 {'no': 14,
  'term': 1,
  'tool': 'Scratch 3.0 + Tasarım Kâğıdı',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'title': '1. Dönem Proje Tasarımı: Fikir, Algoritma ve Sahne',
  'aim': 'Dönem boyunca öğrenilen tüm Scratch kavramlarını kapsayan özgün bir oyun veya eğitici uygulama tasarlamak; '
         'tasarım belgesi oluşturup sahne ve kuklaları hazırlamak.',
  'spiral_prev': '5–13. haftalarda yapılan 4 ana mekanik (Hikâye, Labirent, Top Sektirme, Elma Toplama / Uzay Kalkanı '
                 '/ Düello) arasından kendi özgün karışımını seçer.',
  'spiral_new': 'Oyun Tasarım Belgesi (Amaç, Hedef Kitle, Kontroller, Değişkenler, Kazanma/Kaybetme Kuralı) · Proje '
                'planlama ve görev paylaşımı · Vektör kukla/dekor çizimi.',
  'spiral_next': '15. haftada bugün hazırladığımız sahne, kuklalar ve tasarım kâğıdına göre oyunun ana kodlama '
                 'motorunu yazacağız!',
  'standards': 'MEB TYMM BTY.6.6.2 (Yazılım Geliştirme Sürecini Planlar ve Tasarlar) · Harvard Creative Computing '
               'Final Project',
  'flow': [('1. Ders (40 dk) · Fikir & Tasarım Belgesi',
            "'Nasıl bir oyun/eğitici uygulama hayal ediyorsun?' Proje kriterleri panosu: En az 2 dekor, 2 kukla, 1 "
            'döngü, 2 koşul, 2 değişken (Puan/Can/Süre), 1 haber salma ve başlangıç sıfırlama!'),
           ('2. Ders (40 dk) · Sahne ve Kukla Üretimi',
            'Tasarım kâğıdındaki başlangıç ekranı, oyun sahnesi, kazanma/kaybetme dekorları ve karakterlerin '
            "Scratch'te hazırlanması (vektör çizim veya güvenli görseller)."),
           ('3. Ders (40 dk) · Akran Fikir Geri Bildirimi',
            "30 saniyelik 'Fikir Paylaşımı': Sıra arkadaşına oyun fikrini anlat; 1 beğeni + 1 geliştirme önerisi al. "
            "Dosyayı 'proje_v1_taslak.sb3' olarak kaydet.")],
  'concepts': [('Önce Tasarla, Sonra Kodla',
                'Büyük oyun stüdyoları tek bir kod bloğu koymadan önce oyunun kurallarını ve ekranlarını kâğıda çizer.',
                ['Oyunun amacı ne? Nasıl kazanılır, nasıl kaybedilir?',
                 'Hangi değişkenler (Puan, Can, Süre, Seviye) gerekecek?'],
                'Plan yapmadan doğrudan kodlamaya başlarsak hangi sorunlarla karşılaşırız?'),
               ('Proje Başarı Kriterleri',
                '1. dönem bitirme oyunumuzda 13 haftalık emeğimizin izleri bulunmalıdır.',
                ['Başlangıç sıfırlama + Döngü + Koşul + Değişken + Haber salma + Ses/Efekt.',
                 'Eğitici bir tema (ör. geri dönüşüm, matematik, trafik, uzay) seçebilirsin!'],
                'Oyunun hem eğlenceli hem öğretici olması için ne ekleyebilirsin?')],
  'blocks': None,
  'code_note': 'Bugün kod yazmaya acele etmiyoruz: Sağlam bir Oyun Tasarım Kâğıdı ve tertemiz sahne/kuklalar 15. '
               'haftadaki kodlamayı 2 kat hızlandırır!',
  'steps': [('Oyun Tasarım Kâğıdını doldur',
             'Kâğıdına 5 başlık yaz: 1) Oyun Adı ve Amacı, 2) Kuklalar, 3) Kontroller, 4) Değişkenler, 5) '
             'Kazanma/Kaybetme Kuralı.',
             'İstersen geri dönüşüm toplama, matematik yarışı veya uzay kurtarma teması seç.'),
            ('Dekorlarını hazırla',
             "Scratch'te en az 3 dekor oluştur: Başlangıç ekranı (Oyun Adı + Başla), Oyun Sahnesi, Kazandın/Kaybettin "
             'ekranı.',
             'Yazıların okunaklı olması için arka planla zıt renk seç.'),
            ('Kuklalarını çiz veya düzenle',
             'Ana karakterini, toplanacak nesneleri ve engel/düşmanı ekle; boyutlarını sahneye uygun ayarla.',
             "Her kuklaya 'Kukla1' yerine 'Kahraman', 'Altin', 'Engel' gibi anlaşılır adlar ver!"),
            ('Taslağını kaydet',
             "Dosyanı 'Scratch_Projelerim/donem1_projem_v1.sb3' adıyla kaydet.",
             'Kuklalara anlamlı ad vermek haftaya kod yazarken büyük kolaylık sağlar.')],
  'challenge': 'Ana karakterine Kostümler sekmesinden yürüyüş veya sevinç için en az 2 kılık (kostüm) çiz!',
  'debug_tip': 'Tasarım İpucu: Tek seferde 10 özellik eklemeye çalışma — önce çekirdek oyunu (MVP) mükemmel yap, sonra '
               'ekstra seviyeleri ekle!',
  'notebook': {'kazanim': 'Özgün bir Scratch oyunu için yazılım tasarım belgesi oluşturur; dekor, kukla ve değişken '
                          'planlamasını yapar.',
               'etkinlik': '1. dönem bitirme projesi için Oyun Tasarım Kâğıdı dolduruldu, sahneler ve kuklalar Scratch '
                           "3.0'da hazırlanarak v1 taslağı kaydedildi."},
  'discussion': ['Eğitici ve eğlenceli bir oyun hangi özelliklere sahip olmalıdır?',
                 "Kuklalara 'Kukla1, Kukla2' yerine anlamlı adlar vermek neden önemlidir?"]},
 {'no': 15,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'title': '1. Dönem Proje Kodlama I: Temel Mekanik ve Değişkenler',
  'aim': 'Tasarlanan bitirme projesinin ana hareket mekaniğini, başlangıç sıfırlamasını, çarpışma koşullarını ve '
         'puan/can/süre değişkenlerini kodlamak.',
  'spiral_prev': "14. haftadaki 'donem1_projem_v1.sb3' taslağını açar ve 5–13. haftaların blok kalıplarını kendi özgün "
                 'oyununda uygular.',
  'spiral_new': 'Bağımsız yazılım geliştirme · Eski haftalardan blok şablonu uyarlama (Remix / Yeniden Kullanım) · '
                'Aşamalı test (her 5 blokta bir çalıştır-dene).',
  'spiral_next': '16. haftada bugün çalışan ana oyun iskeletine seviye, ses, efekt ve başlangıç/bitiş ekranlarını '
                 "ekleyip 'Debug Dedektifi' akran testi yapacağız!",
  'standards': 'MEB TYMM BTY.6.6.2 (Blok Tabanlı Ortamda Yazılımı Oluşturur)',
  'flow': [('1. Ders (40 dk) · Çekirdek Hareket & Başlangıç',
            "Tasarım kâğıdına göre önce 'Başla' düğmesi (haber salma) + ana karakterin başlangıç sıfırlaması ve "
            'klavye/fare hareketinin kodlanması.'),
           ('2. Ders (40 dk) · Kurallar & Değişkenler',
            'Hedef/engel kuklaları (ikizler veya hareket döngüsü), çarpışma koşulları, Puan / Can / Süre '
            'değişkenlerinin bağlanması.'),
           ('3. Ders (40 dk) · Ara Kontrol (v2)',
            'Her öğrenci kendi oyununu 1 dakika oynar: Karakter hareket ediyor mu? Puan artıyor mu? Yeşil bayrak her '
            "şeyi sıfırlıyor mu? 'donem1_projem_v2.sb3' olarak kaydet.")],
  'concepts': [('Önce Çekirdek Oyun (MVP)',
                'Bütün süslemeleri eklemeden önce oyunun temel oynanışının hatasız çalışmasını sağlamaktır.',
                ['1. Karakter hareket ediyor mu? 2. Hedef puan veriyor mu? 3. Kazanma/kaybetme çalışıyor mu?'],
                'Ses eklemeden önce karakter hareketini test etmek neden daha akıllıcadır?'),
               ('Aşamalı Test Kuralı',
                '30 blok ekleyip tek seferde denemek yerine her yeni özellikten sonra yeşil bayrağa basıp dene!',
                ['Hata çıkarsa son eklediğin 3–4 bloğa bakmak yeterlidir.'],
                'Bir hata çıktığında nerenin bozuk olduğunu en hızlı nasıl bulursun?')],
  'blocks': None,
  'code_note': "Takıldığında bu sitedeki 5–13. hafta oturum sayfalarına ve Blok Sözlüğü'ne dönüp istediğin mekaniğin "
               'koduna bakabilirsin — yazılımcılar dokümantasyon okur!',
  'steps': [('v1 taslağını aç',
             "'donem1_projem_v1.sb3' dosyanı aç ve tasarım kâğıdını masana koy.",
             'Kriter kontrol listesini gözünün önünde tut.'),
            ('Başlangıç ve hareketi kodla',
             "Yeşil bayrakta başlangıç ekranı gelsin, Başla düğmesine basınca 'oyun_basla' haberiyle karakterin "
             'kontrolü açılsın.',
             'Karakterin başlangıç X–Y konumunu ve boyutunu sıfırlamayı unutma.'),
            ('Değişkenleri ve kuralları ekle',
             'Puan, Can veya Süre değişkenlerini oluştur; başlangıç değerlerini ata ve çarpışma koşullarını bağla.',
             'Ödül veya düşman çokluysa 11. haftadaki ikiz oluşturma kalıbını kullan.'),
            ('Test et ve v2 kaydet',
             "Oyunu baştan sona 2 kez oyna; çalışıyorsa 'donem1_projem_v2.sb3' adıyla kaydet.",
             'Eski v1 dosyasının üstüne yazma — sürüm tutmak seni kurtarır!')],
  'challenge': 'Tekrar eden bir kod grubun varsa (ör. HasarAl veya OyunuSifirla) 12. haftadaki gibi pembe Özel Blok '
               'oluştur!',
  'debug_tip': "Hata Avı: Kuklan sahne dışına çıkıp kayboluyorsa 'kenara geldiyse sektir' veya X/Y sınır koşulu ekle!",
  'notebook': {'kazanim': 'Planladığı bitirme oyununun çekirdek hareket, koşul, algılama ve değişken kodlarını '
                          'bağımsız olarak geliştirir.',
               'etkinlik': '1. dönem bitirme projesinin ana kodlama aşaması tamamlandı, aşamalı testlerle v2 sürümü '
                           'kaydedildi.'},
  'discussion': ['Kodlarken önceki hangi haftanın bloğu işine en çok yaradı?',
                 'Sürüm numarası (v1, v2, v3) tutmak yazılımcıları hangi kazalardan korur?']},
 {'no': 16,
  'term': 1,
  'tool': 'Scratch 3.0',
  'tool_url': 'https://scratch.mit.edu/projects/editor/',
  'title': '1. Dönem Proje Kodlama II: Seviye, Ses ve Debug Dedektifi',
  'aim': "Bitirme oyununa seviye geçişi, ses efektleri ve görsel cila eklemek; sistematik akran testi ('Debug "
         "Dedektifi') ile kod hatalarını ayıklayıp oyunu sunuma hazır hâle getirmek.",
  'spiral_prev': "15. haftadaki 'donem1_projem_v2.sb3' sürümünü geliştirir; 12. haftanın seviye/özel blok ve 4. "
                 'haftanın debug disiplinini birleştirir.',
  'spiral_new': 'Kullanıcı deneyimi (UX) cilası (ses, talimat, görsel efekt) · Sistematik Hata Ayıklama Kontrol '
                "Listesi · Akran testi ('2 Yıldız + 1 Dilek' geri bildirimi).",
  'spiral_next': '17. haftada bugün cilalayıp hatasız hâle getirdiğin final oyununu sınıfça düzenlenecek 1. Dönem Oyun '
                 "Fuarı'nda sunacaksın!",
  'standards': 'MEB TYMM BTY.6.6.2 (Oluşturulan Yazılımı Değerlendirir ve Geliştirir)',
  'flow': [('1. Ders (40 dk) · Cila & Seviye',
            "Oyuna ses efektleri, kısa 'Nasıl Oynanır?' yönergesi, kazanma/kaybetme ekranları ve isteğe bağlı 2. "
            'seviye ekleme.'),
           ('2. Ders (40 dk) · Debug Dedektifi Akran Testi',
            'Öğrenciler yer değiştirip arkadaşının oyununu oynar! Test kartı: (1) Yeşil bayrağa 2 kez basınca '
            "sıfırlanıyor mu? (2) Kazanma ve kaybetme çalışıyor mu? (3) Hiç takılan kukla var mı? '2 Yıldız "
            "(beğendiğim) + 1 Dilek (geliştirme)' yazılır."),
           ('3. Ders (40 dk) · Son Rötuşlar & Final Kayıt',
            "Geri bildirimlere göre son düzeltmeler yapılır ve 'donem1_projem_FINAL.sb3' kaydedilir.")],
  'concepts': [('Debug Dedektifi Testi',
                'Kendi yazdığımız koddaki hataları bazen göremeyiz; başka bir oyuncu (test kullanıcısı) ilk 30 '
                'saniyede yakalar!',
                ['Test 1: Yeşil bayrağa 2. kez bas.',
                 'Test 2: Bilerek kaybet ve bilerek kazan.',
                 'Test 3: Beklenmedik tuşlara bas!'],
                "Neden tüm gerçek oyun şirketlerinde 'Oyun Test Uzmanı' mesleği vardır?"),
               ('2 Yıldız + 1 Dilek',
                'Yapıcı geri bildirim tekniğidir: Önce 2 güzel yönü söyle, sonra 1 geliştirme önerisi ver.',
                ["Yıldız: 'Sesler ve renkler çok canlı!'",
                 "Dilek: 'Başlangıçta hangi tuşlarla oynandığını yazsan harika olur.'"],
                'Kırıcı eleştiri yerine yapıcı öneri arkadaşımıza nasıl yardımcı olur?')],
  'blocks': None,
  'code_note': 'Final kontrolü: Oyunun ilk açıldığında hiçbir şey bilmeyen biri sadece ekrana bakarak hangi tuşlarla '
               'oynanacağını anlayabiliyor mu?',
  'steps': [('Ses ve yönerge ekle',
             "Başlangıç ekranına 'Ok tuşlarıyla oyna!' gibi kısa bir yönerge yaz; puan ve bitiş anlarına uygun ses "
             'ekle.',
             "Ses çok uzunsa 'bitene kadar çal' yerine 'sesini başlat' bloğunu kullan."),
            ('Akran testine katıl',
             'Öğretmenin işaretiyle yanındaki bilgisayara geç, arkadaşının oyununu 5 dakika test et ve 2 Yıldız + 1 '
             'Dilek notu bırak.',
             'Hata bulursan gülmeden, tam olarak ne yapınca olduğunu açıkla.'),
            ('Geri bildirimi uygula',
             'Kendi bilgisayarına dön, arkadaşının bulduğu hatayı düzelt ve dileğinden en az 1 iyileştirme ekle.',
             'Düzeltmeden sonra tüm oyunu baştan sona tekrar dene.'),
            ('FINAL sürümünü kaydet',
             "Dosyanı 'Scratch_Projelerim/donem1_projem_FINAL.sb3' olarak kaydet ve sunum için 3 cümlelik tanıtımını "
             'hazırla.',
             'Yedek olarak öğretmenin sınıf klasörüne de kopyala.')],
  'challenge': "Oyununun 'Kazandın!' ekranına 6. haftadaki döngüyle konfeti/havai fişek animasyonu ekle!",
  'debug_tip': 'Hata Avı: Oyun bittiğinde arkada müzik veya ikizler çalışmaya devam ediyorsa, bitiş haberinin sonuna '
               "'tümünü durdur' bloğu ekle!",
  'notebook': {'kazanim': 'Geliştirdiği yazılımı kullanıcı deneyimi açısından zenginleştirir; akran testi ve hata '
                          'ayıklama adımlarıyla nihai sürüme ulaştırır.',
               'etkinlik': "Bitirme oyunlarına ses, yönerge ve görsel efekt eklendi; 'Debug Dedektifi' akran testi ve "
                           "'2 Yıldız + 1 Dilek' geri bildirimiyle FINAL sürümleri oluşturuldu."},
  'discussion': ['Başka birinin oyununu test ederken kendi oyunun için de yeni bir fikir fark ettin mi?',
                 "Yazılımda 'test etme' aşamasını atlarsak kullanıcılar ne yaşar?"]},
 {'no': 17,
  'term': 1,
  'tool': 'Scratch 3.0 & Akıllı Tahta',
  'tool_url': 'https://scratch.mit.edu/',
  'title': '1. Dönem Oyun Fuarı ve Portfolyo Sunumu',
  'aim': 'Geliştirilen özgün Scratch 3.0 oyununu topluluk önünde özgüvenle sunmak, kullanılan algoritma ve kod '
         'yapılarını açıklamak ve 1. dönem portfolyosunu tamamlamak.',
  'spiral_prev': '1–16. haftaların tüm birikimi (Klasör düzeni, Algoritma, Koordinat, Döngü, Haber, Koşul, Operatör, '
                 'Değişken, İkiz, Özel Blok) bu fuarda sergilenir!',
  'spiral_new': 'Teknik proje sunumu (2 dakikalık demo: Fikrim → Kullandığım Kodlar → Çözdüğüm En Zor Hata) · Öz '
                'değerlendirme · 2. Döneme (3D & Arduino) köprü!',
  'spiral_next': '2. Dönemde (18. haftadan itibaren) bu ekrandaki kodlama mantığını 3 Boyutlu Tasarıma ve gerçek '
                 'Arduino elektronik devrelerine taşıyacağız!',
  'standards': 'MEB TYMM BTY.6.6.3 (Ürün Geliştirme ve Sunum) · Harvard Creative Computing Showcase',
  'flow': [('1. Ders (40 dk) · Sunumlar I (1–7. Öğrenci)',
            "Her öğrenci akıllı tahtada oyununu 2 dakika oynatır ve 'Kodları Gör' diyerek kullandığı 1 döngüyü, 1 "
            'koşulu ve 1 değişkeni gösterir.'),
           ('2. Ders (40 dk) · Sunumlar II (8–14. Öğrenci)',
            'Kalan sunumlar tamamlanır; her sunum sonunda sınıfça alkış ve 1 övgü sorusu.'),
           ('3. Ders (40 dk) · Serbest Oyun Fuarı & 2. Dönem Fragmanı',
            '15 dk serbest oyun sergisi (herkes arkadaşlarının oyunlarını dener). Son 15 dk: 2. dönem sürprizi — '
            'Tinkercad 3D & Arduino trafik lambası/park sensörü canlı önizlemesi!')],
  'concepts': [('2 Dakikalık Mühendis Sunumu',
                'İyi bir proje sunumu sadece oyunu göstermek değil, arkasındaki mühendislik düşüncesini anlatmaktır.',
                ['1. Oyunumun adı ve amacı...',
                 '2. En çok gurur duyduğum kod bloğu...',
                 '3. Karşılaştığım ve çözdüğüm en zor hata...'],
                'Dinleyicilerin dikkatini çekmek için sunuma nasıl başlamalıyız?'),
               ('1. Dönemden 2. Döneme Köprü',
                '1. dönemde öğrendiğin hiçbir kavram bitmiyor — sadece ekranın dışına, 3B dünyaya ve elektroniğe '
                'taşınıyor!',
                ["Scratch 'sürekli tekrarla' → Arduino 'void loop()'",
                 "Scratch 'eğer ... ise' → Arduino 'if (...)'",
                 "Scratch 'değişken' → Arduino 'int mesafe'"],
                'Scratch bilmek 2. dönemde Arduino öğrenmeyi nasıl kolaylaştıracak?')],
  'blocks': None,
  'code_note': 'Tebrikler! 1. Dönem Scratch 3.0 ve Bilgisayarla Düşünme yolculuğunu tamamladın. Artık bir Oyun '
               'Geliştiricisisin — 2. Dönemde Robotik Mühendisliğine geçiyoruz!',
  'steps': [('Sunum provasını yap',
             'Oyununu tam ekran aç, yeşil bayrağa basıp çalıştığından emin ol. 3 cümlelik tanıtımını içinden tekrarla.',
             'Heyecanlanırsan derin bir nefes al; bu senin ürettiğin eser!'),
            ('Tahtada oyununu ve kodunu tanıt',
             "Önce 30 saniye oyunu oyna, sonra 'İçine Bak' diyerek kullandığın değişken ve koşul bloklarını "
             'arkadaşlarına göster.',
             'Arkadaşların alkışladığında teşekkür etmeyi unutma.'),
            ("Oyun Fuarı'nda arkadaşlarının oyunlarını dene",
             'Serbest fuar bölümünde en az 3 arkadaşının oyununu oyna ve beğendiğin bir fikri not al.',
             'Başkalarının kodlarını incelemek yeni fikirler doğurur.'),
            ('1. Dönem Portfolyo Kontrolü',
             "'Kodlama_Atolyem/Scratch_Projelerim' klasöründe dönem projelerinin tam olduğunu kontrol et.",
             '1. Dönem Başarı Rozetini hak ettin!')],
  'challenge': "Evde ailenle birlikte kendi oyununu oyna ve onlara 'değişken' ile 'döngü'nün ne işe yaradığını 1 "
               'dakikada anlat!',
  'debug_tip': "Sunum İpucu: Sunum sırasında beklenmedik bir hata olursa panik yapma — 'Canlı demoda bug yakaladık!' "
               'deyip yeşil bayrağa yeniden bas!',
  'notebook': {'kazanim': 'Geliştirdiği özgün Scratch projesini topluluk önünde sunar; kullandığı algoritmik yapıları '
                          've çözdüğü problemleri açıklar.',
               'etkinlik': '1. Dönem Oyun Fuarı düzenlendi; tüm öğrenciler final projelerini kodlarıyla birlikte sundu '
                           've 2. dönem 3D–Arduino modülüne geçiş tanıtımı yapıldı.'},
  'discussion': ['1. dönemin başında yapamayacağını düşündüğün ama şimdi rahatça yaptığın en büyük beceri ne?',
                 '2. dönemde Arduino ile hangi gerçek hayat makinesini yapmak istersin?']},
 {'no': 18,
  'term': 2,
  'tool': 'Paint & Scratch Vektör',
  'tool_url': 'https://www.tinkercad.com/',
  'title': "2 Boyutlu Tasarım ve 2D'den 3D'ye Köprü",
  'aim': 'İki boyutlu (En × Boy) çizim kavramını üç boyutlu (En × Boy × Yükseklik) tasarımla karşılaştırmak; geometrik '
         'şekillerle kendi 2D robot/anahtarlık teknik taslağını oluşturmak.',
  'spiral_prev': '1. dönemdeki X–Y koordinat sahnesi (5. hafta) ve dosya kaydetme (3. hafta) bilgisini alır, buna 3. '
                 'boyut olan Z (yükseklik) eksenini ekler!',
  'spiral_new': '2D (X–Y: En × Boy) vs 3D (X–Y–Z: En × Boy × Yükseklik) · Temel geometrik şekillerle parçalara ayırma '
                '(Ayrıştırma!) · Önden ve üstten görünüm eskizi.',
  'spiral_next': '19. haftada bugün 2 boyutlu çizdiğimiz şekilleri Tinkercad 3D çalışma düzlemine taşıyıp gerçek '
                 'hacimli 3 boyutlu modellere dönüştüreceğiz!',
  'standards': 'MEB TYMM BTY.5.2.1 – BTY.5.2.3 (Görsel Ürün Geliştirme) · MEGEP Üç Boyutlu Model Oluşturma',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            '2. Döneme hoş geldiniz! Sınıfta kâğıt (2D) vs silgi/küp (3D) karşılaştırması. 1. dönemdeki X–Y eksenine '
            'bugün Z ekseni (yükseklik) ekleniyor!'),
           ('2. Ders (40 dk) · 2D Tasarım Uygulaması',
            'Paint (veya Scratch Vektör) üzerinde sadece temel geometrik şekillerle (dikdörtgen, daire, üçgen) '
            "'Hayalimdeki Robot' ve 'İsimli Anahtarlık' önden görünüm çizimi; 'Kodlama_Atolyem/3D_ve_Arduino' "
            'klasörüne kaydetme.'),
           ('3. Ders (40 dk) · 3D Düşünme Oyunu',
            "'Bu 2D şekil 3D olursa ne olur?' eşleştirme oyunu (Kare → Küp, Daire → Silindir/Küre, Üçgen → "
            'Piramit/Koni).')],
  'concepts': [('2D ve 3D Arasındaki Fark',
                '2D şekillerin sadece eni ve boyu vardır (ekrandaki resim); 3D cisimlerin ayrıca yüksekliği/derinliği '
                '(Z ekseni) vardır.',
                ['Kare (2D) → Küp (3D) · Daire (2D) → Silindir veya Küre (3D).',
                 'Elimize alıp her yanından bakabildiğimiz her şey 3 boyutludur.'],
                'Bir kitabın kapağına çizilen ev 2D midir, 3D midir?'),
               ('Şekilleri Parçalara Ayırma',
                'Karmaşık bir robot veya araba aslında küçük kutu, silindir ve kürelerin birleşimidir (Algoritmadaki '
                'ayrıştırma!).',
                ['Robot kafası = Küp + 2 Küre göz + 1 Silindir anten.'],
                'Oturduğun sandalye kaç farklı temel 3D şekilden oluşur?')],
  'blocks': None,
  'code_note': "1. dönemdeki 'Ayrıştırma' becerisi 3D tasarımda da işe yarıyor: Büyük bir modeli küçük geometrik "
               'parçalara bölerek kolayca kurarız!',
  'steps': [('Paint programını aç',
             "Başlat menüsünden Paint'i aç ve üstteki Şekiller (Dikdörtgen, Oval, Üçgen) araçlarını incele.",
             'Düzgün kare veya tam daire çizmek için çizerken Shift tuşuna basılı tut!'),
            ('Geometrik robotunu çiz',
             'Sadece temel şekilleri kullanarak kendi 2D robotunun önden görünümünü çiz ve renklendir.',
             'Her parçanın yanına hangi 3D şekle karşılık geleceğini (Küp, Silindir) düşün.'),
            ('Anahtarlık taslağı oluştur',
             'Yeni bir sayfada dikdörtgen taban + sol tarafta halka deliği + adının baş harfleri olan bir anahtarlık '
             'taslağı çiz.',
             "20. haftada bu anahtarlığı Tinkercad'de 3 boyutlu üreteceğiz!"),
            ('Klasörüne kaydet',
             "Ctrl+S ile 'Kodlama_Atolyem/3D_ve_Arduino/robot_2d_taslak.png' olarak kaydet.",
             '3. haftadaki düzenli arşiv alışkanlığını sürdür!')],
  'challenge': "Çizdiğin robotun bir de 'üstten görünüm' (kuş bakışı) taslağını yanına çiz!",
  'debug_tip': 'Çizim İpucu: Kova (doldur) aracını kullandığında tüm ekran boyanıyorsa, şeklin kenarında minik bir '
               'açıklık kalmıştır — Ctrl+Z ile geri alıp çizgiyi kapat!',
  'notebook': {'kazanim': 'İki boyutlu ve üç boyutlu tasarım kavramlarını ayırt eder; temel geometrik şekillerle 3D '
                          'modellemeye ön hazırlık niteliğinde 2D taslak çizimi yapar.',
               'etkinlik': '2D–3D dönüşüm karşılaştırması yapıldı; Paint ile geometrik robot ve anahtarlık taslakları '
                           'çizilerek 3D_ve_Arduino klasörüne kaydedildi.'},
  'discussion': ['Gördüğümüz ve dokunduğumuz her şey 3 boyutlu mudur? Gölge kaç boyutludur?',
                 'Bir 2D çizim bilgisayar yardımıyla nasıl 3 boyutlu nesneye dönüştürülür?']},
 {'no': 19,
  'term': 2,
  'tool': 'Tinkercad 3D',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Tinkercad 3D Arayüzü ve Çalışma Düzlemi',
  'aim': 'Tinkercad sınıf koduyla giriş yapmak, çalışma düzlemini (1 mm / 1 cm ızgara), ViewCube kamera kontrollerini '
         'kullanmak ve temel 3D şekillerle ilk sahnesini kurmak.',
  'spiral_prev': '18. haftada çizdiğimiz 2D geometrik şekilleri artık 3 boyutlu X–Y–Z çalışma düzlemine yerleştirir!',
  'spiral_new': 'Tinkercad sınıf girişi · Çalışma Düzlemi (Workplane: küçük kare 1 mm, büyük kare 1 cm) · ViewCube & '
                'Sağ tık kamera döndürme · Yakınlaşma/Uzaklaşma · Temel 3D şekiller.',
  'spiral_next': '20. haftada bugün yerleştirdiğimiz şekilleri milimetrik olarak boyutlandırıp döndürecek, Katı + '
                 'Delik birleştirme ile kendi İsimli Anahtarlığımızı yapacağız!',
  'standards': 'MEGEP Üç Boyutlu Model Oluşturma Ve Düzenleme · 1. Seviye 3D Modelleme Modülü',
  'flow': [('1. Ders (40 dk) · Giriş & Kamera Ustası',
            'Tinkercad sınıf koduyla güvenli giriş (kişisel bilgi yok!). Kamera 3 altın hareketi: Sağ tık sürükle = '
            "Döndür · Tekerlek çevir = Yaklaş/Uzaklaş · Tekerlek basılı sürükle = Kaydır · ViewCube 'Ev' = Sıfırla."),
           ('2. Ders (40 dk) · İlk 3D Yapım: Mini Kule / Ev',
            'Çalışma düzlemindeki 1 mm / 1 cm ölçeğini tanıma. Kutu, Çatı, Silindir ve Küre ekleyerek zemine tam '
            'oturan (havada uçmayan!) mini bir kale veya ev kurma.'),
           ('3. Ders (40 dk) · 360° Denetim',
            'Sıra arkadaşının modelini 4 yönden (Ön, Sağ, Arka, Üst) döndürerek kontrol etme: Havada asılı kalan parça '
            'var mı?')],
  'concepts': [('Çalışma Düzlemi ve Ölçek',
                'Mavi zemin gerçek bir 3D yazıcı tablası gibidir: Her küçük kare 1 mm, her kalın büyük kare 1 cm (10 '
                "mm)'dir.",
                ["Varsayılan kutu: 20 mm × 20 mm × 20 mm = 2 cm'lik bir küp!",
                 '3D tasarımda her zaman etraftan dönüp bakılır.'],
                'Önden düzgün görünen iki şekil yandan bakınca ayrı durabilir mi?'),
               ('Kamera Kontrolü (ViewCube)',
                'Şekli hareket ettirmeden sadece bakış açımızı değiştirmemizi sağlar.',
                ['Sol üstteki ViewCube küpüne tıkla veya farenin sağ tuşuyla sürükle.',
                 "Kaybolursan 'Ev (Home)' düğmesine bas!"],
                'Kamera döndürme ile şekli döndürme arasındaki fark nedir?')],
  'blocks': None,
  'code_note': 'Altın 3D Kuralı: Bir parçayı koyduktan sonra mutlaka sağ tıkla etrafında dönüp her açıdan değdiğini '
               'kontrol et!',
  'steps': [("Tinkercad'e sınıf koduyla gir",
             'tinkercad.com → Giriş Yap → Öğrenciler (Sınıf Kodu) → Öğretmeninin verdiği kodu ve takma adını gir.',
             "Yeni bir '3B Tasarım' (3D Design) oluştur ve sol üstten projene adını ver."),
            ('Kamera hareketlerini dene',
             "Bir Kutu (Box) sürükle. Sağ tıkla etrafında dön, tekerlekle yaklaş, ViewCube'dan Üst/Ön görünüme bas.",
             'Ekran kaybolursa sol taraftaki Ev (Home) simgesine tıkla.'),
            ('Temel şekillerle mini ev/kale kur',
             'Kutu, Çatı (Roof), Silindir ve Koni ekleyerek kendi mini yapını oluştur. Çatıyı üstteki siyah koni '
             'okuyla yukarı kaldırıp kutunun üstüne oturt.',
             'Üstteki siyah üçgen (koni) şekli Z ekseninde yukarı-aşağı kaldırır!'),
            ('360° kontrol yap',
             'Sağ tıkla modelin arkasına ve altına bak; havada uçan parça varsa yerine oturt.',
             'Tinkercad çalışmalarını otomatik kaydeder!')],
  'challenge': 'Mini evinin bahçesine silindir ve küre kullanarak 2 ağaç ve bir güneş/bayrak direği ekle!',
  'debug_tip': "Hata Avı: Şeklin yanlışlıkla çalışma düzleminin altına battıysa, seçili iken klavyeden 'D' tuşuna bas "
               '— Tinkercad şekli tam zemine (0 mm) indirir!',
  'notebook': {'kazanim': 'Tinkercad 3D arayüzünü, çalışma düzlemi ölçeğini (mm/cm) ve kamera kontrollerini kullanarak '
                          'temel 3D şekillerle model oluşturur.',
               'etkinlik': "Sınıf koduyla Tinkercad 3D'ye giriş yapıldı, ViewCube ve kamera kontrolleri uygulandı, "
                           'temel şekillerle 3B mini yapı tasarlandı.'},
  'discussion': ['Önden bitişik görünen iki şekil neden yandan bakınca havada çıkabilir?',
                 'Milimetre (mm) ile santimetre (cm) arasındaki ilişki 3D baskıda neden önemlidir?']},
 {'no': 20,
  'term': 2,
  'tool': 'Tinkercad 3D',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Ölçeklendirme, Döndürme ve Katı–Delik Birleştirme',
  'aim': '3D şekillere hassas en-boy-yükseklik ölçüsü girmek, 3 eksende döndürmek, Katı (Solid) ve Delik (Hole) '
         'şekilleri Gruplandırma (Ctrl+G) ile birleştirerek özgün İsimli Anahtarlık tasarlamak.',
  'spiral_prev': '18. haftadaki anahtarlık taslağını ve 19. haftadaki çalışma düzlemi + kamera becerilerini '
                 'birleştirir!',
  'spiral_new': 'Milimetrik ölçülendirme · 3 eksende açısal döndürme · Katı (Solid) + Delik (Hole) Boolean çıkarma · '
                'Gruplandırma (Ctrl+G) ve Grubu Çözme (Ctrl+Shift+G).',
  'spiral_next': '21. haftada bugün öğrendiğimiz Katı–Delik ve Gruplandırma araçlarının yanına Hizalama (L), Aynalama '
                 '(M) ve Scribble ekleyerek 4 tekerlekli simetrik Robot Gövdesi tasarlayacağız!',
  'standards': 'MEGEP Üç Boyutlu Model Oluşturma Ve Düzenleme · Tinkercad Boolean Modelleme',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            'Heykeltıraş benzetmesi: 3D modelleme ya parça ekleyerek (Katı + Katı) ya da oyarak (Katı + Delik) '
            'yapılır! Gruplandırma (Ctrl+G) = Kaynak yapma / oyma işlemi.'),
           ('2. Ders (40 dk) · Uygulama: İsimli Anahtarlık',
            "Taban (60×25×4 mm) + Sol köşeye Delik Silindir (çap 6 mm) + Üzerine 'Metin (Text)' aracıyla kendi takma "
            'adı/baş harfleri (yükseklik 6 mm) → Hepsini seç → Gruplandır (Ctrl+G)!'),
           ('3. Ders (40 dk) · Geliştir & Kontrol',
            'İkinci mini görev: İçi oyuk kalemlik veya bardak! (Büyük silindir Katı + İçine daha dar ve 3 mm yüksekte '
            'Delik silindir → Grupla).')],
  'concepts': [('Katı (Solid) + Delik (Hole) = Oyma',
                "Herhangi bir 3D şekli 'Delik' yapıp bir katının içine koyar ve Gruplandırırsan, o şekil katıyı oyar!",
                ['Anahtarlık halkası için delik silindir koy ve Ctrl+G yap.',
                 'İçi boş bardak, pencere ve sensör yuvası hep bu yöntemle açılır.'],
                'Delik şekli yerleştirdin ama henüz boşluk açılmadıysa hangi adımı unuttun?'),
               ('Hassas Ölçü ve Gruplandırma',
                'Beyaz köşe karelerine tıklayıp sayıyı klavyeden yazarak tam milimetre ölçüsü verebilirsin.',
                ['Ctrl+G: Seçili parçaları tek bir bütün yap.', 'Ctrl+Shift+G: Grubu çöz, parçaları tekrar düzenle!'],
                'Gruplama yapmadan önce parçaların yüksekliğini kontrol etmek neden önemlidir?')],
  'blocks': None,
  'code_note': 'Kısayol hatırlatması (2. hafta bağı!): Ctrl+Z (Geri Al), Ctrl+C / Ctrl+V (Kopyala/Yapıştır) ve bugün '
               'yeni: Ctrl+G (Grupla)!',
  'steps': [('Anahtarlık tabanını ölçülendir',
             'Kutu ekle, köşe beyaz karesine tıkla ve ölçüleri 60 mm (en), 25 mm (boy), 4 mm (yükseklik) yap.',
             "Köşeleri yumuşatmak için sağdaki özellik kutusundan 'Yarıçap (Radius)' değerini 2 yapabilirsin."),
            ('Halka deliğini aç',
             "Çizgili 'Silindir (Delik)' ekle, çapını 6×6 mm, yüksekliğini 10 mm yap ve tabanın sol ucuna yerleştir.",
             'Deliğin tabanın kenarından en az 3 mm içeride olmasına dikkat et ki kırılmasın!'),
            ('Yazını yerleştir',
             "'Metin (Text)' şeklini sürükle, adını veya baş harflerini yaz; yüksekliğini 6 mm yapıp tabanın üstüne "
             "(z=0'dan başlayarak) oturt.",
             'Yazı tabandan 2 mm daha yüksek olduğu için kabartmalı görünecek!'),
            ('Gruplandır ve incele',
             "Fareyle tüm şekilleri kapsayacak şekilde seç ve sağ üstten 'Gruplandır (Ctrl+G)' düğmesine bas.",
             'Delik açıldı mı? Sağ tıkla arkasına ve altına bak!')],
  'challenge': "Kendi odan için içi oyuk (delik silindirli) ve üzerinde yıldız kabartması olan bir '3B Kalemlik' "
               'tasarla!',
  'debug_tip': "Hata Avı: Gruplandırınca tüm renkler tek renge döndüyse sağdaki 'Katı' rengine tıkla ve 'Çok Renkli "
               "(Multicolor)' kutucuğunu işaretle!",
  'notebook': {'kazanim': '3D şekilleri milimetrik ölçeklendirir ve döndürür; Katı–Delik birleştirme ve gruplandırma '
                          'teknikleriyle işlevsel 3B model tasarlar.',
               'etkinlik': "Tinkercad 3D'de ölçülü delik açma ve gruplandırma ile 'İsimli Anahtarlık' ve 'İçi Oyuk "
                           "Kalemlik' modelleri oluşturuldu."},
  'discussion': ['Bir parçayı sıfırdan çizmek mi yoksa katı ve delik şekilleri birleştirmek mi daha hızlıdır?',
                 'Anahtarlık deliğini kenara çok yakın açarsak 3D yazıcıdan çıktığında ne olur?']},
 {'no': 21,
  'term': 2,
  'tool': 'Tinkercad 3D',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Hizalama, Aynalama ve Scribble: Mini Robot Gövdesi',
  'aim': 'Hizalama (Align), Aynalama (Mirror), Çoğaltma (Ctrl+D) ve serbest çizim (Scribble) araçlarını kullanarak '
         'simetrik 4 tekerlekli bir mini robot gövdesi tasarlamak.',
  'spiral_prev': '20. haftadaki ölçülendirme, döndürme, Katı–Delik oyma ve Gruplandırma tekniklerini simetrik '
                 'mühendislik aracına uygular!',
  'spiral_new': 'Hizala (Align / L) · Aynala (Mirror / M) · Akıllı Çoğaltma (Ctrl+D) · Serbest 3D çizim (Scribble) · '
                'Simetri ve denge.',
  'spiral_next': "22. haftada tüm bu araçları gerçek bir robotik bileşen (2. dönem Arduino'da kullanacağımız Trafik "
                 'Lambası veya Ultrasonik Sensör kutusu) için kullanacağız!',
  'standards': 'MEGEP Üç Boyutlu Model Oluşturma Ve Düzenleme',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            "'Göz kararı ortalamak mı, Hizala (L) düğmesiyle milimetrik ortalamak mı?' Simetri oyunu: Arabanın sağ ve "
            'sol tekerleği hizalı olmazsa ne olur?'),
           ('2. Ders (40 dk) · Kodla/Tasarlar: 4 Tekerlekli Mini Robot',
            'Robot gövdesi (60×40×20 mm) + Silindiri 90° yatırıp 1 tekerlek yap + Ctrl+D ile 4 tekerleğe çoğalt + '
            'Hizala (L) ile kusursuz hizala + Scribble ile robotun ön tamponunu/logosunu çiz + Aynala (M) ile simetrik '
            'anten/kol ekle!'),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            "Robotun gözleri (delik veya renkli küre) ve arka spoyleri ekleme. 'Tekerlekler aynı hizada mı?' üstten ve "
            'önden kontrol.')],
  'concepts': [('Hizalama (Align / L)',
                'Birden fazla şekli tam ortadan, kenardan veya üstten kusursuzca hizalar.',
                ['İki şekli seç → L tuşuna bas → Ortadaki siyah noktalara tıkla!',
                 "Bir şekli sabit tutmak istersen L'ye bastıktan sonra o şekle tek kez tıkla."],
                'Bir arabanın tekerlekleri milimetrik hizalı olmazsa nasıl gider?'),
               ('Aynalama (Mirror / M) ve Scribble',
                'Aynalama bir parçanın tam simetrik eşini oluşturur; Scribble el çizimini anında 3D şekle çevirir!',
                ['Sağ robot kolunu kopyala (Ctrl+D), sola taşı ve M ile aynala!',
                 'Scribble ile kendi imzanı veya şimşek logosunu 3B yap.'],
                'Vücudumuzda veya bir robotta hangi parçalar ayna simetrisindedir?')],
  'blocks': None,
  'code_note': 'Mühendis Kısayolları: L = Hizala · M = Aynala · Ctrl+D = Çoğalt · D = Zemine İndir · Ctrl+G = Grupla!',
  'steps': [('Robot şasisini (gövdesini) kur',
             '60×40×18 mm bir Kutu koy ve zeminden 6 mm yukarı kaldır (tekerlek payı!).',
             'Yükseklik verirken üstteki siyah koniyi kullanıp 6 yaz.'),
            ("1 tekerlek yap ve 4'e çoğalt",
             'Bir Silindiri 90° döndür, 18×18×6 mm yap. Seçip Ctrl+D ile 3 kopyasını oluştur ve 4 köşeye yerleştir.',
             'Ön 2 tekerleği ve arka 2 tekerleği L (Hizala) aracıyla hizala!'),
            ('Simetrik kollar/antenler ekle',
             'Robotun sağına 1 kol veya sensör kulağı yap, Ctrl+D ile çoğalt, sol tarafa çek ve M (Aynala) ile '
             'simetrisini çevir.',
             'Aynalama okları çıkınca yatay oka tıklaman yeterli.'),
            ('Scribble ile özel logo ekle',
             "Temel Şekiller'den 'Scribble'ı seç, robotuna özel bir yıldırım/yüz çiz, Bitti'ye bas ve gövdenin önüne "
             'hizala.',
             'Hepsini seçip Ctrl+G (Çok Renkli açık!) ile grupla.')],
  'challenge': 'Robot gövdesinin üstüne 20. haftadaki Delik yöntemiyle pil yuvası (dikdörtgen oyuk) aç!',
  'debug_tip': "Hata Avı: Ctrl+D'ye bastığında hiçbir şey olmamış gibi görünüyorsa yeni kopya eskisinin TAM ÜSTÜNDEDİR "
               '— ok tuşlarıyla yana kaydır!',
  'notebook': {'kazanim': 'Hizalama, aynalama, akıllı çoğaltma ve serbest çizim (Scribble) araçlarını kullanarak '
                          'simetrik 3 boyutlu robot gövdesi tasarlar.',
               'etkinlik': "Tinkercad 3D'de L (Hizala), M (Aynala), Ctrl+D ve Scribble araçlarıyla 4 tekerlekli "
                           'simetrik mini robot gövdesi modellendi.'},
  'discussion': ['Doğada ve mühendislikte simetri neden bu kadar yaygındır?',
                 'Hizalama ve aynalama araçları olmasaydı bu robotu yapmak ne kadar sürerdi?']},
 {'no': 22,
  'term': 2,
  'tool': 'Tinkercad 3D',
  'tool_url': 'https://www.tinkercad.com/',
  'title': '3D Prototip Tasarımı: Robotik Sensör / Trafik Lambası Kutusu',
  'aim': '2. dönemin Arduino projelerinde kullanılacak gerçek bir elektronik bileşeni barındıracak ölçülü 3D muhafaza '
         'kutusu (Trafik Lambası Kasası veya Ultrasonik Sensör Yuvası) tasarlamak.',
  'spiral_prev': '19–21. haftaların TÜM 3D araçlarını (ölçülendirme, Katı–Delik oyma, hizalama, aynalama, gruplama) '
                 'gerçek bir mühendislik probleminde birleştirir!',
  'spiral_new': 'Mühendislik toleransı (gerçek LED = 5 mm çap → delik = 5.4 mm pay!) · İşlevsel prototip (elektronik '
                'parça + 3D kasa uyumu) · Çalışma düzlemi aracı (W).',
  'spiral_next': '23. haftada bugün tamamladığın prototipi .STL olarak dışa aktaracak ve 3D yazıcı dilimleme mantığını '
                 'göreceksin; 27. haftada ise bu trafik lambasını Arduino ile gerçekten yakacaksın!',
  'standards': 'MEGEP Üç Boyutlu Model Oluşturma Ve Düzenleme · STEM Mühendislik Tasarım Süreci',
  'flow': [('1. Ders (40 dk) · Gerçek Ölçüler & Tolerans',
            "Gerçek bir 5 mm LED ve HC-SR04 ultrasonik sensörün ölçülerini inceleme. '5 mm'lik LED'e tam 5.0 mm delik "
            "açarsak sığar mı?' Tolerans (+0.4 mm boşluk) kavramı!"),
           ('2. Ders (40 dk) · Prototip Üretimi',
            "Seçmeli 2 görevden biri: (A) 3 LED'li Trafik Lambası Kasası (kırmızı-sarı-yeşil için 3 hizalı 5.5 mm "
            'delik + güneşlik siperlik + direk tabanı) VEYA (B) Ultrasonik Sensör Gözlüğü (iki 16.5 mm delikli robot '
            'kafası).'),
           ('3. Ders (40 dk) · Mühendislik Kontrolü',
            "Cetvel (R) aracıyla delik çaplarını ve merkez mesafelerini doğrulama. Prototipini 'prototip_kasa' adıyla "
            'tamamlama.')],
  'concepts': [('Mühendislik Toleransı',
                'İki parçanın birbirine rahatça geçebilmesi için bırakılan küçük ölçüm payıdır.',
                ['LED çapı 5 mm ise delik 5.5 mm açılır.',
                 'Pay bırakmazsak plastik esnemediği için parça deliğe girmez!'],
                'Kapının çerçevesi kapıyla tam milimetresi milimetresine aynı boyda olsa kapı açılır mıydı?'),
               ('İşlevsel Tasarım',
                '3D tasarım sadece süs değil; elektronik devremizi koruyan ve düzenli tutan gerçek bir gövdedir.',
                ['Kabloların çıkması için arkada mutlaka bir kablo boşluğu bırakılır!'],
                'Trafik lambası kasasının arkası tamamen kapalı olsaydı kabloları nereden geçirirdik?')],
  'blocks': None,
  'code_note': 'Harika bir köprü: 27. haftada Arduino ile Trafik Lambası, 30. haftada Mesafe Sensörü kodlarken bugün '
               'tasarladığın 3D kasayı gözünün önüne getir!',
  'steps': [('Kasa gövdesini oluştur',
             '30 mm (en) × 25 mm (derinlik) × 75 mm (yükseklik) bir dikdörtgen kutu koy. İçini oymak için arkadan '
             '24×22×69 mm bir Delik kutu yerleştir.',
             "Arkadan açık olması kabloların ve LED'lerin kolayca takılmasını sağlar."),
            ('3 LED deliğini hizala',
             '5.5 mm çaplı 3 adet yatay Delik silindiri alt alta (aralarında 20 mm olacak şekilde) yerleştir ve L '
             '(Hizala) ile tam ortaya hizala.',
             'Silindirlerin ön duvardan tamamen geçip boşluk açtığını yandan kontrol et.'),
            ('Siperlik ve taban ekle',
             'Her deliğin üstüne yarım silindir (veya ince kutu) ile trafik lambası siperliği ekle; en alta 45×45×4 mm '
             'dengeli ayak koy.',
             'Ayak küçük olursa trafik lambası devrilir!'),
            ('Cetvelle ölç ve grupla',
             'Sağ üstteki Cetvel (R) aracını çalışma düzlemine koyup ölçüleri doğrula; Ctrl+G ile tüm kasayı '
             'birleştir.',
             'Haftaya bu modelin .STL çıktısını alacağız!')],
  'challenge': "Kasanın yanına 20. haftadaki Metin aracıyla 'BİLGİ EVİ' veya kendi imzanı kabartma (1 mm kalınlık) "
               'olarak ekle!',
  'debug_tip': "Hata Avı: İçi oyuk kasa duvarları 1 mm'den ince kalırsa 3D yazıcıda kırılır — duvar kalınlığı en az "
               '2.5–3 mm olmalı!',
  'notebook': {'kazanim': 'Elektronik bileşen ölçülerini ve tolerans payını dikkate alarak işlevsel bir 3D robotik '
                          'muhafaza prototipi tasarlar.',
               'etkinlik': 'LED ve sensör ölçülerine göre hizalı delikleri ve kablo çıkışı bulunan 3D Trafik Lambası '
                           'Kasası / Sensör Gövdesi prototipi tasarlandı.'},
  'discussion': ['3D yazıcıların sanayide ve tıpta (protez, yedek parça) kullanılması hayatı nasıl değiştiriyor?',
                 'Kablo çıkışını tasarım aşamasında unutsaydık baskıdan sonra ne sorun yaşardık?']},
 {'no': 23,
  'term': 2,
  'tool': 'Tinkercad 3D & Dilimleme',
  'tool_url': 'https://www.tinkercad.com/',
  'title': '3D Dosya Aktarma (.STL) ve 3D Yazıcı Dilimleme Mantığı',
  'aim': 'Hazırlanan 3D tasarımı .STL formatında dışa aktarmak, dışarıdan hazır 3D model içe aktarıp düzenlemek ve 3D '
         'yazıcının katman-katman (dilimleme / G-Code) çalışma mantığını kavramak.',
  'spiral_prev': '22. haftada bitirdiği 3D prototipi + 3. haftadaki dosya uzantıları (.stl, .obj, .gcode) ve klasör '
                 'arşivleme bilgisini kullanır!',
  'spiral_new': 'Dışa Aktar (.STL / .OBJ) · İçe Aktar (Import) ve düzenleme · 3D Yazıcı anatomisi (Nozzle, Filament, '
                'Tabla) · Dilimleme (Slicing): Katman kalınlığı, doluluk oranı (%20), destek (support).',
  'spiral_next': "Robotumuzun 3B gövdesi artık üretime hazır! 24. haftadan itibaren Tinkercad'in 'Devreler (Circuits)' "
                 "kapısından girip elektroniğe ve Arduino'ya can vereceğiz!",
  'standards': 'MEGEP Üç Boyutlu Model Oluşturma Ve Düzenleme · 3D Baskı Süreçleri',
  'flow': [('1. Ders (40 dk) · 3D Yazıcı Nasıl Çalışır?',
            'Sıcak silikon tabancası / pasta kreması benzetmesi: Plastik filament erir, yazıcı kafası X–Y–Z '
            'koordinatlarında katman katman (0.2 mm!) üst üste örer.'),
           ('2. Ders (40 dk) · Dışa Aktarma (.STL) & İçe Aktarma',
            "20. haftadaki Anahtarlık ve 22. haftadaki Kasa prototipini 'Dışa Aktar → .STL' ile "
            "'Kodlama_Atolyem/3D_ve_Arduino' klasörüne indirme. Hazır bir .STL modelini 'İçe Aktar' ile alıp üzerine "
            'kendi imzasını ekleme.'),
           ('3. Ders (40 dk) · Dilimleme Önizlemesi & Hata Avı',
            'Tahtada dilimleme yazılımında (Cura / PrusaSlicer) 1 öğrenci modelinin katman katman önizlemesi: Havada '
            'asılı parça neden destek (support) ister? Doluluk %15 vs %100 süre farkı!')],
  'concepts': [('STL ve Dilimleme (Slicing)',
                'Tinkercad modelimizi .STL dosyası olarak verir; dilimleyici program bu 3B modeli yazıcının anlayacağı '
                'yüzlerce ince yatay katmana (G-Code) böler.',
                ['Tinkercad (.STL) → Dilimleyici (.GCODE) → 3D Yazıcı → Gerçek Nesne!',
                 'Doluluk %15–20 hem sağlam hem hızlıdır.'],
                'Modelin içinde boşluk (petek dokusu) bırakmak neden akıllıcadır?'),
               ('Destek (Support) Kuralı',
                '3D yazıcı boşluğa (havaya) plastik basamaz; havada çıkıntı varsa altına sökülebilir destek iskeleleri '
                'örer.',
                ['Tasarımını düz tabanlı yaparsan destek gerekmez ve baskı pürüzsüz çıkar.'],
                "Bir 'T' harfini dik mi yoksa sırt üstü yatırarak mı basmak daha kolaydır?")],
  'blocks': None,
  'code_note': '3. haftadaki dosya uzantıları haritamız tamamlanıyor: .png/.jpg (Resim), .sb3 (Scratch), .stl (3D '
               'Model), .ino (Arduino Kodu)!',
  'steps': [('Modelini baskıya hazırla',
             '22. haftadaki prototipini veya 20. haftadaki anahtarlığını aç. Tüm parçaların gruplu ve zemine tam '
             "oturmuş ('D' tuşu!) olduğunu kontrol et.",
             'Havada 1 mm bile boşluk kalırsa baskı bozulur.'),
            ('.STL olarak dışa aktar',
             "Sağ üstten 'Dışa Aktar (Export)' → 'Tasarımdaki her şey' → '.STL' düğmesine tıkla.",
             "İnen .stl dosyasını 'Kodlama_Atolyem/3D_ve_Arduino' klasörüne taşı."),
            ('Hazır modeli içe aktar ve geliştir',
             "Yeni bir 3D tasarım aç, sağ üstten 'İçe Aktar (Import)' ile az önce indirdiğin .stl dosyasını geri yükle "
             've üstüne bir iyileştirme (ör. ekstra delik/yazı) ekle.',
             'Böylece hazır açık kaynak modelleri de kendi projene göre düzenleyebilirsin!'),
            ('Dilimleme parametrelerini incele',
             'Öğretmenin tahtada açtığı dilimleyicide modelinin baskı süresini, gramajını ve katman sayısını gözlemle.',
             'Tebrikler, 3D Tasarım modülünü tamamladın!')],
  'challenge': 'Kendi tasarladığın modeli dilimleyicide en az destek gerektirecek şekilde hangi yüzeyinin üzerine '
               'yatırman gerektiğini kâğıda çizerek açıkla!',
  'debug_tip': "Hata Avı: 'İçe Aktar' dediğinde dosya çok büyük uyarısı alırsan Tinkercad'de ölçeği %50'ye küçülterek "
               'içe aktarabilirsin.',
  'notebook': {'kazanim': '3D modelleri .STL formatında dışa ve içe aktarır; 3D yazıcının katmanlı üretim, doluluk '
                          'oranı ve destek yapısı mantığını açıklar.',
               'etkinlik': 'Tasarlanan 3D modeller .STL olarak arşivlendi, içe aktarma düzenlemesi yapıldı ve '
                           'dilimleme yazılımında baskı katmanları incelendi.'},
  'discussion': ['Tinkercad içinde doğrudan dilimleme ve baskı süresi tahmini olsaydı hangi aşamada işimizi '
                 'kolaylaştırırdı?',
                 'Plastik filamenti boşa harcamamak için baskıdan önce neleri kontrol etmeliyiz?']},
 {'no': 24,
  'term': 2,
  'tool': 'Tinkercad Circuits',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Temel Elektronik: Pil, Direnç, LED ve Basit Devre',
  'aim': 'Elektrik devresinin temel çalışma mantığını (kapalı/açık devre, artı-eksi kutup, direnç koruma görevi) '
         'kavrayarak Tinkercad Circuits ortamında butonlu el feneri devresi kurmak.',
  'spiral_prev': "19–23. haftalarda ustalaştığımız Tinkercad hesabını bu kez 'Devreler (Circuits)' sekmesinde "
                 'kullanır!',
  'spiral_new': 'Elektrik akımı & Kapalı/Açık devre · Pil (+ / −) · LED (Anot = Uzun/Kıvrık bacak +, Katot = Kısa '
                'bacak −) · Direnç (220Ω koruyucu) · Buton · Simülasyonu Başlat.',
  'spiral_next': '25. haftada bugün kurduğumuz tek LED devresini kabloları karıştırmadan düzenli kurmak için '
                 'Breadboard (deney tahtası) ile çoklu LED dijital pano yapacağız!',
  'standards': 'MEGEP Elektriğin Temel Esasları · MEGEP Elektrik Devreleri · Ankara Üni Tinkercad Circuits',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            'Su borusu benzetmesi: Pil = Su pompası (Voltaj), Kablo = Boru, Akım = Akan su, Direnç = Boruyu daraltan '
            'musluk (LED patlamasın diye suyu yavaşlatır!).'),
           ('2. Ders (40 dk) · Simülasyon Deneyi',
            "Tinkercad Circuits'te 2 deney: (1) 9V pili LED'e dirençsiz bağlarsak ne olur? (PATLAR! Simülasyonda "
            "güvenli hata!) (2) 220Ω–330Ω direnç + Buton ekleyerek 'El Feneri' devresini güvenle yak!"),
           ('3. Ders (40 dk) · Geliştir & Paylaş',
            'Farklı direnç değerleri (100Ω, 220Ω, 1kΩ, 10kΩ) deneyerek LED parlaklığının nasıl değiştiğini gözlemleme '
            've tabloya yazma.')],
  'concepts': [('LED ve Direnç Kardeşliği',
                'LED sadece tek yönden (+ anot → − katot) elektrik geçirir ve fazla akımdan korunmak için mutlaka '
                'direnç ister.',
                ['Anot (+): Uzun/kıvrık bacak → Kırmızı kablo.',
                 'Katot (−): Kısa/düz bacak → Siyah kablo (GND).',
                 "Direnç (220Ω–330Ω): LED'in patlamasını önleyen koruyucu kalkan!"],
                "LED'i ters bağlarsak patlar mı yoksa sadece yanmaz mı?"),
               ('Açık ve Kapalı Devre',
                "Elektriğin pilden çıkıp LED'den geçerek tekrar pile dönmesi için kesintisiz bir yol (kapalı devre) "
                'gerekir.',
                ['Butona basınca köprü kapanır → LED yanar!', 'Bırakınca yol açılır → LED söner.'],
                'Evimizdeki lamba anahtarı devreyi nasıl kontrol eder?')],
  'blocks': None,
  'code_note': "Tinkercad Circuits'in en büyük süper gücü: Gerçek laboratuvarda LED yakmadan önce burada sınırsız "
               'deney yapıp güvenle hata görebiliriz!',
  'steps': [("Tinkercad Circuits'i aç",
             "Tinkercad ana sayfasında 'Oluştur → Devre (Circuit)' seç. Sağdaki bileşen kutusundan Pil (9V veya 3V), "
             'LED, Direnç ve Basma Düğmesi (Buton) sürükle.',
             'Kablo çizmek için bir bacağın ucuna tıkla, diğer uca tıkla.'),
            ('Önce direncin önemini keşfet',
             "Direnci seçip sağ üstteki değer kutusunu '220 Ω (Ohm)' yap. (kΩ değil, düz Ω seçmeye dikkat!)",
             'kΩ (kiloohm) seçersen 1000 kat büyük direnç olur ve LED çok kısık yanar.'),
            ('Butonlu El Feneri devresini kur',
             'Pil (+) → Buton bir bacağı → Buton çapraz bacağı → 220Ω Direnç → LED Anot (+) → LED Katot (−) → Pil (−) '
             'yolunu tamamla.',
             'Kablo renklerini düzenli yap: Artı hatlar Kırmızı, eksi hatlar Siyah!'),
            ('Simülasyonu Başlat ve test et',
             "Sağ üstten 'Simülasyonu Başlat'a bas ve butona basılı tut. LED parlak ve uyarısız yanıyor mu?",
             "Ünlem işareti çıkıyorsa direnç değerini 330Ω veya 470Ω'a yükselt.")],
  'challenge': 'Devrene ikinci bir LED ve kendi 220Ω direncini paralel olarak ekleyip tek butonla 2 farklı renkte '
               "LED'i aynı anda yak!",
  'debug_tip': 'Hata Avı: LED hiç yanmıyorsa 3 şeyi kontrol et: (1) LED ters bağlı mı? (2) Direnç 220 kΩ yerine 220 Ω '
               'mı? (3) Kablolar butonun çapraz uçlarına mı bağlı?',
  'notebook': {'kazanim': 'Basit elektrik devresinde pil, direnç, LED ve butonun görevlerini açıklar; Tinkercad '
                          'Circuits üzerinde güvenli butonlu devre simülasyonu kurar.',
               'etkinlik': "Su borusu analojisiyle voltaj-akım-direnç kavrandı, Tinkercad Circuits'te 220Ω dirençli ve "
                           'butonlu el feneri devresi kurulup direnç-parlaklık deneyi yapıldı.'},
  'discussion': ["LED'i neden doğrudan 9V pile bağlamadan araya direnç koyarız?",
                 'Kablo renklerini (+ kırmızı, − siyah) standart kullanmak karmaşık devrelerde ne işe yarar?']},
 {'no': 25,
  'term': 2,
  'tool': 'Tinkercad Circuits',
  'tool_url': 'https://www.tinkercad.com/',
  'title': "Breadboard Kullanımı ve LED'li Dijital Pano",
  'aim': 'Breadboard (deney tahtası) iç iletken yollarını kavrayarak lehim yapmadan çoklu LED bağlantıları kurmak ve '
         'ışıklı harf/dijital pano oluşturmak.',
  'spiral_prev': '24. haftada öğrendiğimiz Pil + Direnç + LED devresini tek tek havada bağlamak yerine düzenli '
                 'Breadboard üzerine taşır!',
  'spiral_new': "Breadboard iç yapısı (Yatay +/- güç rayları vs Dikey 5'li sütunlar ve orta hendek) · Ortak GND (Eksi) "
                'hattı · Paralel çoklu LED dizilimi.',
  'spiral_next': "26. haftada bugün Breadboard üzerine dizdiğimiz LED'lerin enerjisini pilden alıp Arduino UNO'nun "
                 'pinlerine bağlayacağız ve ilk robotik kodumuzu yazacağız!',
  'standards': 'MEGEP Elektrik Devreleri · 1. Seviye Temel Elektronik Modülü',
  'flow': [("1. Ders (40 dk) · Breadboard'un Gizli Haritası",
            "Breadboard üzerindeki deliklerin altındaki gizli metal rayları keşfetme (Tinkercad'de bir deliğe fareyle "
            'gelince yeşil yanan bağlı delikler!). Orta oluk (vadi) elektriği ayırır.'),
           ('2. Ders (40 dk) · Uygulama: Işıklı Dijital Pano',
            "Küçük Breadboard üzerine 5 LED'i yan yana (her biri kendi 220Ω direnciyle) bağlayıp ortak (-) eksi "
            "rayından güç verme. Ardından LED'lerle kendi adının baş harfini veya ok işaretini ışıklı pano yapma!"),
           ('3. Ders (40 dk) · Hata Avı',
            "'Neden 3. LED yanmıyor?' sınıf dedektifliği: Aynı sütuna iki bacağı birden takma (kısa devre!) hatasını "
            'bulup düzeltme.')],
  'concepts': [('Breadboard İç Yolları',
                'Breadboard, kabloları lehimlemeden takıp çıkarabildiğimiz akıllı deney tahtasıdır.',
                ['Üst ve alttaki uzun kırmızı (+)/siyah (−) şeritler YATAY bağlıdır.',
                 "Ortadaki a-b-c-d-e delikleri 5'li DİKEY sütunlar hâlinde bağlıdır."],
                "Bir LED'in iki bacağını aynı dikey sütuna takarsak ne olur?"),
               ('Ortak Toprak (GND) Hattı',
                "Bütün LED'lerin eksi (−) bacaklarını siyah (−) güç rayında toplarsak kablo karmaşası biter!",
                ['Bu düzeni 26. haftadan 34. haftaya kadar tüm Arduino devrelerinde kullanacağız.'],
                '5 LED için 5 ayrı eksi kablo çekmek yerine ortak ray kullanmak ne kazandırır?')],
  'blocks': None,
  'code_note': "Altın Breadboard Kuralı: LED'in iki bacağını ASLA aynı dikey sütuna takma — yan yana 2 farklı sütuna "
               'tak ki elektrik içinden geçsin!',
  'steps': [('Breadboard ve Pil ekle',
             "Yeni Devre aç; 'Deneysel Devre Küçük (Breadboard Small)' ve 3V–4.5V (3×AA) pil kutusu ekle.",
             "Pilin kırmızı (+) kablosunu Breadboard'un (+) rayına, siyah (−) kablosunu (−) rayına bağla."),
            ('Delik bağlantılarını gözlemle',
             'Fare imlecini Breadboard deliklerinin üzerinde gezdir; yeşil dairelerle hangi deliklerin birbirine '
             'içeriden bağlı olduğunu gör.',
             'Orta boşluğun iki yanının birbirine bağlı olmadığını fark et.'),
            ("5 LED'li sıra veya harf panosu kur",
             '5 adet LED yerleştir (her birinin katot bacağını 220Ω dirençle ortak (−) rayına, anot bacağını (+) '
             'rayına bağla).',
             "İstersen LED'leri farklı renklere (kırmızı, sarı, yeşil, mavi) boyayabilirsin!"),
            ('Simülasyonu Başlat ve denetle',
             'Simülasyonu başlat; 5 LED de yanıyor mu? Yanmayan varsa aynı sütun hatasını ve direnç birimini (Ω) '
             'kontrol et.',
             'Araya 1 adet kayar anahtar (slide switch) ekleyip panoyu aç-kapa yapabilirsin!')],
  'challenge': 'Breadboard üzerinde 7 LED kullanarak kendi adının ilk harfini (ör. A, F, E, M, T...) oluşturan ışıklı '
               'bir tabela tasarla!',
  'debug_tip': "Hata Avı: Bir LED yanmıyorsa Tinkercad'de fareyle bacakların oturduğu sütuna bak — direnç ile LED "
               'bacağı aynı dikey sütunda buluşmalıdır!',
  'notebook': {'kazanim': "Breadboard'un yatay güç raylarını ve dikey bağlantı sütunlarını doğru kullanarak çoklu LED "
                          'devresi ve ışıklı pano kurar.',
               'etkinlik': "Breadboard iç bağlantı haritası incelendi; ortak GND hattıyla 5'li LED sıralaması ve harf "
                           'şeklinde ışıklı dijital pano simülasyonu tamamlandı.'},
  'discussion': ['Breadboard olmasaydı yeni bir devre denerken her seferinde ne yapmak zorunda kalırdık?',
                 'Günlük hayatta LED dijital panoları nerelerde (otobüs tabelası, eczane, skorboard) görüyoruz?']},
 {'no': 26,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': "Arduino UNO ve Scratch'ten Arduino'ya Kod Köprüsü",
  'aim': 'Arduino UNO mikrodenetleyicisinin temel pinlerini tanımak; 1. dönemde öğrenilen Scratch bloklarını Tinkercad '
         "'Bloklar + Metin' görünümünde Arduino C++ komutlarıyla eşleştirerek ilk kodlu LED (Blink / SOS) devresini "
         'çalıştırmak.',
  'spiral_prev': "1. Dönem Scratch blokları ('sürekli tekrarla', '1 sn bekle') + 25. hafta Breadboard & LED bağlantısı "
                 'bu hafta ilk kez birleşiyor!',
  'spiral_new': 'Mikrodenetleyici (Arduino UNO) · Dijital Pinler (2–13; Pin 0–1 neden boş bırakılır!) · GND · Bloklar '
                '+ Metin görünümü · setup() vs loop() · digitalWrite(HIGH/LOW) · delay(ms).',
  'spiral_next': '27. haftada bugün tek pini (Pin 8) yakıp söndürdüğümüz kodu 3 ve 4 pine çıkararak Gerçekçi Trafik '
                 'Lambası ve Karaşimşek yapacağız!',
  'standards': 'MEGEP Mikrodenetleyici · MEGEP Mikrodenetleyici Programlama · Ankara Üni Tinkercad Arduino',
  'flow': [('1. Ders (40 dk) · Scratch ↔ Arduino Sözlüğü',
            "Tahtada büyük keşif tablosu: Scratch 'sürekli tekrarla' = Arduino 'void loop()' · Scratch '1 saniye "
            "bekle' = Arduino 'delay(1000)' (1 sn = 1000 milisaniye!). Pin 0 ve 1 haberleşme (RX/TX) pinidir, devre "
            'için Pin 2–13 kullanılır!'),
           ('2. Ders (40 dk) · İlk Kodlu Devre: Blink & SOS',
            "Arduino UNO + Breadboard + 220Ω Direnç + LED'i Pin 8 ve GND'ye bağla. 'Kod → Bloklar + Metin' sekmesini "
            "aç! Önce 1 saniye yan-sön (Blink), ardından '··· −−− ···' Mors Kodu SOS sinyali!"),
           ('3. Ders (40 dk) · Blok Değiştir, Metni İzle',
            "Bloktaki süreyi 1 sn'den 0.2 sn'ye çekince sağdaki C++ kodunun 'delay(200);' olarak anında değişmesini "
            'gözlemleme!')],
  'concepts': [('Arduino UNO: Robotun Beyni',
                'Tıpkı bilgisayarın işlemcisi gibi, içine yüklediğimiz kodlara göre pinlere elektrik (5V = HIGH) verip '
                'kesen (0V = LOW) küçük bir beyindir.',
                ['Dijital Pin 2–13: Çıkış (LED/Motor yak) veya Giriş (Buton/Sensör oku).',
                 'GND: Toprak / Eksi (−) hattı · Pin 0–1: Bilgisayarla haberleşir, boş bırak!'],
                "Bir LED'i pil yerine Arduino ile yakmak bize hangi süper gücü verir?"),
               ("Scratch'ten Arduino C++'a Köprü",
                '1. dönemde öğrendiğin tüm mantık burada aynen geçerli; sadece kelimeler İngilizce metne dönüşüyor!',
                ['Yeşil bayrak (1 kez hazırlık) → void setup() { pinMode(8, OUTPUT); }',
                 'Sürekli tekrarla → void loop() { ... }',
                 '1 saniye bekle → delay(1000);'],
                'delay(500) komutu kaç saniye bekler?')],
  'blocks': [('events', 'Arduino Başladığında  →  void setup()', 0),
             ('arduino_block', "Pin (8)'i ÇIKIŞ (OUTPUT) yap", 1),
             ('control', 'Sürekli Tekrarla  →  void loop()', 0),
             ('arduino_block', '(8) pinini YÜKSEK (HIGH) yap   [LED Yanar]', 1),
             ('control', '(1) saniye bekle   [delay(1000)]', 1),
             ('arduino_block', '(8) pinini ALÇAK (LOW) yap    [LED Söner]', 1),
             ('control', '(1) saniye bekle   [delay(1000)]', 1),
             ('end', 'son', 0)],
  'arduino_code': '// Oturum 26 - Ilk Arduino Devrem: Yanip Sonen LED (Blink)\n'
                  '// Pin 0 ve 1 seri haberlesme (RX/TX) icin ayrildigindan Pin 8 kullaniyoruz!\n'
                  '\n'
                  'void setup() {\n'
                  '  pinMode(8, OUTPUT);   // 8 numarali pini CIKIS olarak ayarla\n'
                  '}\n'
                  '\n'
                  'void loop() {\n'
                  "  digitalWrite(8, HIGH); // LED'e 5V gonder -> YAN\n"
                  '  delay(1000);           // 1000 ms (1 saniye) bekle\n'
                  '  digitalWrite(8, LOW);  // Elektrigi kes -> SON\n'
                  '  delay(1000);           // 1000 ms (1 saniye) bekle\n'
                  '}',
  'code_note': "Tinkercad'de Kod düğmesine bastığında 'Bloklar + Metin' seçeneğini aç! Soldan blok dizdikçe sağda "
               'gerçek C++ mühendis kodunun kendiliğinden yazıldığını göreceksin!',
  'steps': [("Arduino UNO ve Breadboard'u yerleştir",
             'Yeni Devre aç; Arduino UNO R3, Küçük Breadboard, 1 Kırmızı LED ve 1 adet 220Ω direnç ekle.',
             "Arduino'nun GND pininden Breadboard'un siyah (−) rayına siyah bir kablo çek."),
            ("LED'i Pin 8'e bağla",
             "LED'i Breadboard'a tak. Katot (−) bacağını 220Ω dirençle (−) rayına, Anot (+) bacağını kablo ile "
             "Arduino'nun 8 numaralı pinine bağla.",
             "Pin 0 ve 1'i kullanmıyoruz — her zaman 2 ile 13 arasını seç!"),
            ('Bloklar + Metin kodunu kur',
             "Sağ üstten 'Kod'a tıkla ve görünümü 'Bloklar + Metin' yap. '8 pinini YÜKSEK yap → 1 sn bekle → 8 pinini "
             "ALÇAK yap → 1 sn bekle' bloklarını yerleştir.",
             'Sağ paneldeki digitalWrite ve delay satırlarını oku ve eşleştir.'),
            ('SOS Mors Sinyali dene!',
             '3 kısa yanıp sönme (200 ms), 3 uzun yanıp sönme (600 ms) ve tekrar 3 kısa yanıp sönme ile uluslararası '
             'SOS yardım sinyali oluştur!',
             "Simülasyonu Başlat'a basıp LED'in ritmini izle.")],
  'challenge': "Pin 9'a ikinci bir mavi LED bağla ve polis çakarı gibi biri yanarken diğeri sönsün (150 ms hızla)!",
  'debug_tip': "Hata Avı: LED hep yanık kalıyorsa 'ALÇAK (LOW)' yaptıktan sonra alttaki '1 saniye bekle' bloğunu "
               'unutmuşsundur — bilgisayar o kadar hızlı ki beklemezse sönmeyi gözümüz göremez!',
  'notebook': {'kazanim': 'Arduino UNO mikrodenetleyicisinin temel pin yapısını tanır; Tinkercad Bloklar + Metin '
                          'ortamında dijital çıkış (HIGH/LOW) ve gecikme (delay) kullanarak LED kontrol eder.',
               'etkinlik': 'Scratch–Arduino kod sözlüğü oluşturuldu, Pin 8 ve 220Ω dirençle ilk Blink ve SOS Mors '
                           'sinyali devresi simülasyonda çalıştırıldı.'},
  'discussion': ['Ledi pil ile yakmak yerine neden Arduino ile kodlayarak yakıyoruz?',
                 '1 saniyenin 1000 milisaniye olması bilgisayarların ne kadar hızlı çalıştığını nasıl gösterir?']},
 {'no': 27,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Sıralı Akış ve Zamanlama: Trafik Lambası & Karaşimşek',
  'aim': 'Birden fazla dijital çıkış pinini sıralı ve zamanlamalı olarak kontrol etmek; gerçekçi Kavşak Trafik Lambası '
         've Karaşimşek ışık şeridi devresini kurup kodlamak.',
  'spiral_prev': '26. haftadaki tek LED Blink devresini 3 ve 4 pine genişletir + 22. haftada 3D tasarladığımız Trafik '
                 'Lambası kasasına artık gerçek beyin ve kod takar!',
  'spiral_new': "Çoklu çıkış pini (Pin 8, 9, 10, 11) · Durum sıralaması (Kırmızı → Sarı → Yeşil → Sarı) · 4 LED'li "
                'gidip gelen tarama (Karaşimşek) · Tekrar ve değişkenle hız kontrolü.',
  'spiral_next': "28. haftada bu Trafik Lambası devresini AÇIP içine bir Yaya Butonu ve 'eğer/değilse' karar yapısı "
                 "ekleyerek 'Akıllı Yaya Geçidi'ne dönüştüreceğiz!",
  'standards': 'MEGEP Mikrodenetleyici Uygulamaları · 1. Seviye Arduino Çıkış Modülü',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            'Gerçek trafik lambası hangi sırayla yanar? (Kırmızı → Kırmızı+Sarı / Sarı → Yeşil → Sarı → Kırmızı!). '
            'Eski müfredattaki Pin 1 hatasını düzeltip temiz Pin 8-9-10 düzenini kurma.'),
           ('2. Ders (40 dk) · Görev 1: Kavşak Trafik Lambası',
            'Pin 8 = Kırmızı, Pin 9 = Sarı, Pin 10 = Yeşil LED (her birine ayrı 220Ω direnç!). Bloklar + Metin ile 4 '
            'sn Kırmızı, 1.5 sn Sarı, 4 sn Yeşil, 1.5 sn Sarı döngüsü.'),
           ('3. Ders (40 dk) · Görev 2: Karaşimşek (4 LED)',
            "Pin 11'e 4. LED ekle! 150 ms hızla soldan sağa (8→9→10→11) ve sağdan sola (10→9) akan Karaşimşek "
            'animasyonu. Devreyi kaydet (haftaya buton ekleyeceğiz!).')],
  'concepts': [('Çoklu Pin Yönetimi',
                'Her LED kendi bağımsız dijital pinine ve kendi 220Ω direncine bağlanır; tüm eksiler ortak GND rayında '
                'birleşir.',
                ['Pin 8 = Kırmızı · Pin 9 = Sarı · Pin 10 = Yeşil.',
                 "Bir LED'i yakarken diğerlerini LOW (sönük) yapmayı unutma!"],
                '3 LED için tek bir direnç kullansaydık ne gibi bir sorun oluşabilirdi?'),
               ('Zamanlama ve Sıra',
                'Algoritmadaki sıralama (4. hafta!) gerçek dünyada trafik güvenliği demektir: Aynı anda hem kırmızı '
                'hem yeşil yanarsa kaza olur!',
                ["Süreleri kolay değiştirmek için 'bekleme' adında bir değişken kullanabilirsin."],
                'Sarı ışık olmasaydı ve kırmızıdan doğrudan yeşile geçseydi trafikte ne olurdu?')],
  'blocks': [('control', 'Sürekli Tekrarla  →  void loop() [Trafik Lambası]', 0),
             ('arduino_block', 'Pin 8 (Kırmızı)=YÜKSEK · Pin 9=ALÇAK · Pin 10=ALÇAK', 1),
             ('control', '(4) saniye bekle   [delay(4000)]', 1),
             ('arduino_block', 'Pin 8=ALÇAK · Pin 9 (Sarı)=YÜKSEK · Pin 10=ALÇAK', 1),
             ('control', '(1.5) saniye bekle [delay(1500)]', 1),
             ('arduino_block', 'Pin 8=ALÇAK · Pin 9=ALÇAK · Pin 10 (Yeşil)=YÜKSEK', 1),
             ('control', '(4) saniye bekle   [delay(4000)]', 1),
             ('arduino_block', 'Pin 8=ALÇAK · Pin 9 (Sarı)=YÜKSEK · Pin 10=ALÇAK', 1),
             ('control', '(1.5) saniye bekle [delay(1500)]', 1),
             ('end', 'son', 0)],
  'arduino_code': '// Oturum 27 - Trafik Lambasi (Pin 8: Kirmizi, Pin 9: Sari, Pin 10: Yesil)\n'
                  'const int KIRMIZI = 8;\n'
                  'const int SARI    = 9;\n'
                  'const int YESIL   = 10;\n'
                  '\n'
                  'void setup() {\n'
                  '  pinMode(KIRMIZI, OUTPUT);\n'
                  '  pinMode(SARI, OUTPUT);\n'
                  '  pinMode(YESIL, OUTPUT);\n'
                  '}\n'
                  '\n'
                  'void loop() {\n'
                  '  // 1) Kirmizi: DUR (4 saniye)\n'
                  '  digitalWrite(KIRMIZI, HIGH);\n'
                  '  digitalWrite(SARI, LOW);\n'
                  '  digitalWrite(YESIL, LOW);\n'
                  '  delay(4000);\n'
                  '\n'
                  '  // 2) Sari: HAZIRLAN (1.5 saniye)\n'
                  '  digitalWrite(KIRMIZI, LOW);\n'
                  '  digitalWrite(SARI, HIGH);\n'
                  '  digitalWrite(YESIL, LOW);\n'
                  '  delay(1500);\n'
                  '\n'
                  '  // 3) Yesil: GEC (4 saniye)\n'
                  '  digitalWrite(KIRMIZI, LOW);\n'
                  '  digitalWrite(SARI, LOW);\n'
                  '  digitalWrite(YESIL, HIGH);\n'
                  '  delay(4000);\n'
                  '\n'
                  '  // 4) Sari: YAVASLA (1.5 saniye)\n'
                  '  digitalWrite(KIRMIZI, LOW);\n'
                  '  digitalWrite(SARI, HIGH);\n'
                  '  digitalWrite(YESIL, LOW);\n'
                  '  delay(1500);\n'
                  '}',
  'code_note': "Dikkat! Eski dokümanlarda Pin 1 kullanılıyordu ama Arduino UNO'da Pin 0 ve 1 bilgisayarla haberleştiği "
               '(RX/TX) için Pin 8, 9, 10 kullanmak gerçek mühendislik doğrusudur!',
  'steps': [("3 LED'li devreyi kur",
             "Breadboard'a Kırmızı (Pin 8), Sarı (Pin 9) ve Yeşil (Pin 10) LED'leri tak; her birinin katoduna ayrı "
             '220Ω direnç koyup ortak GND rayına bağla.',
             'Kablo renklerini LED renkleriyle aynı (kırmızı, sarı, yeşil) seçersen takip etmesi çok kolay olur!'),
            ('Trafik lambası döngüsünü kodla',
             'Bloklar + Metin görünümünde Kırmızı (4 sn) → Sarı (1.5 sn) → Yeşil (4 sn) → Sarı (1.5 sn) sırasını '
             'oluştur.',
             "Her adımda diğer iki LED'in ALÇAK (LOW) olduğundan emin ol."),
            ('Simülasyonu başlat ve sırayı izle',
             'Yeşilden sonra doğrudan kırmızıya atlamıyor, araya sarı giriyor mu kontrol et.',
             "Çalışıyorsa bu projeyi 'Trafik_Lambasi' adıyla sakla — 28. haftada üstüne yaya butonu ekleyeceğiz!"),
            ('Bonus Görev: Karaşimşek',
             "Pin 11'e 4. bir LED ekle ve 200 ms aralıklarla 8→9→10→11→10→9 sırasıyla akan ışık şeridi oluştur.",
             'Hızı 100 ms yaparsan daha hızlı akar!')],
  'challenge': "Gerçek kavşaklardaki gibi 'Yaya Kırmızı (Pin 11)' ve 'Yaya Yeşil (Pin 12)' LED'lerini de ekle: "
               'Araçlara kırmızı yanarken yayalara yeşil yansın!',
  'debug_tip': "Hata Avı: Kırmızı LED yanık kalıyor ve hiç sönmüyorsa, Sarı ışık adımında Pin 8'i ALÇAK (LOW) yapmayı "
               'unutmuşsundur!',
  'notebook': {'kazanim': 'Arduino üzerinde çoklu dijital çıkış pinlerini sıralı ve zamanlamalı olarak kodlar; Trafik '
                          'Lambası ve Karaşimşek simülasyonlarını geliştirir.',
               'etkinlik': "Pin 8–9–10 ile 4 aşamalı Kavşak Trafik Lambası ve 4 LED'li Karaşimşek devresi Tinkercad "
                           'Bloklar + Metin ile kodlanıp çalıştırıldı.'},
  'discussion': ["LED'ler trafik lambası dışında günlük hayatta nerelerde sıralı/kodlu olarak kullanılıyor?",
                 "Arduino'da Pin 0 ve 1 yerine neden 8, 9, 10 pinlerini tercih ettik?"]},
 {'no': 28,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Dijital Giriş ve Karar Yapısı (if/else): Yaya Butonlu Işık',
  'aim': "Arduino'da dijital giriş (INPUT / digitalRead) kavramını ve 'eğer / değilse' (if/else) karar yapısını "
         'öğrenerek butonla kontrol edilen LED ve Akıllı Yaya Geçidi yapmak.',
  'spiral_prev': "27. haftanın Trafik Lambası devresi + 24. haftanın Buton elemanı + 1. Dönem 11. haftanın 'eğer...ise "
                 "/ değilse' karar yapısı birleşiyor!",
  'spiral_new': 'Giriş (INPUT) vs Çıkış (OUTPUT) · digitalRead(pin) (0 = Basılmadı, 1 = Basıldı) · 10kΩ Pull-Down '
                "direnç · if / else karar yapısı · Seri Monitör'de canlı veri izleme.",
  'spiral_next': '29. haftada bugün elimizle bastığımız butonun yerine PIR Hareket Sensörü takacağız — yani devremiz '
                 'artık insan hareketini KENDİSİ algılayacak!',
  'standards': 'MEGEP Kontrol Deyimleri · MEGEP Mikrodenetleyici Programlama · Ankara Üni Tinkercad Buton',
  'flow': [('1. Ders (40 dk) · Keşfet & Bağla',
            'Çıkış (Arduino dışarı emir verir: LED) vs Giriş (Arduino dışarıyı dinler: Buton!). 1. dönemdeki Scratch '
            "'tuşa basıldı mı?' bloğunun Arduino ikizi: 'digitalRead(5) == 1'."),
           ('2. Ders (40 dk) · Görev 1: Butonla LED & Seri Monitör',
            "Pin 5'e buton (10kΩ pull-down dirençle GND'ye, diğer ucu 5V'a!) ve Pin 8'e LED bağla. Seri Monitör'de 0 "
            've 1 değerlerini canlı gör; basılınca LED yansın, bırakınca sönsün.'),
           ('3. Ders (40 dk) · Görev 2: Akıllı Yaya Geçidi (27. Hafta Bağı!)',
            'Normalde araçlara Yeşil (Pin 10) yanar; yaya butona (Pin 5) basınca önce Sarı (Pin 9, 1 sn), sonra Araç '
            'Kırmızı (Pin 8, 4 sn) yanıp yayaya güvenli geçiş verir!')],
  'concepts': [('Giriş (INPUT) ve digitalRead',
                'Arduino sadece emir vermez, dış dünyayı dinleyip karar verir!',
                ['Buton basılı değil → digitalRead(5) = 0 (LOW).',
                 'Buton basılı → digitalRead(5) = 1 (HIGH).',
                 '10kΩ Pull-Down direnç, buton boşta iken değerin net 0 kalmasını sağlar.'],
                '10kΩ direnç koymazsak boşta duran pin neden rastgele 0 ve 1 okur?'),
               ('if / else = Eğer / Değilse',
                "Scratch'teki turuncu 'eğer ... ise / değilse' bloğunun C++ hâlidir!",
                ['if (digitalRead(5) == 1) { digitalWrite(8, HIGH); }', 'else { digitalWrite(8, LOW); }'],
                'Bu yapı 1. dönemdeki hangi Scratch bloğuyla birebir aynıdır?')],
  'blocks': [('control', 'Sürekli Tekrarla  →  void loop() [Akıllı Yaya Geçidi]', 0),
             ('control', 'eğer <(5) dijital pinini oku = (1)> ise', 1),
             ('arduino_block', 'Pin 10 (Yeşil)=ALÇAK · Pin 9 (Sarı)=YÜKSEK', 2),
             ('control', '(1.5) saniye bekle', 2),
             ('arduino_block', 'Pin 9 (Sarı)=ALÇAK · Pin 8 (Kırmızı)=YÜKSEK  [Yaya Geçsin!]', 2),
             ('control', '(4) saniye bekle', 2),
             ('arduino_block', 'Pin 8 (Kırmızı)=ALÇAK', 2),
             ('control', 'değilse', 1),
             ('arduino_block', 'Pin 10 (Yeşil)=YÜKSEK  [Araçlar Devam]', 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'arduino_code': '// Oturum 28 - Dijital Giris ve if/else: Yaya Butonlu Trafik Lambasi\n'
                  'const int BUTON   = 5;\n'
                  'const int KIRMIZI = 8;\n'
                  'const int SARI    = 9;\n'
                  'const int YESIL   = 10;\n'
                  '\n'
                  'void setup() {\n'
                  '  pinMode(BUTON, INPUT);\n'
                  '  pinMode(KIRMIZI, OUTPUT);\n'
                  '  pinMode(SARI, OUTPUT);\n'
                  '  pinMode(YESIL, OUTPUT);\n'
                  '  Serial.begin(9600);   // Seri Monitoru baslat\n'
                  '}\n'
                  '\n'
                  'void loop() {\n'
                  '  int durum = digitalRead(BUTON);\n'
                  '  Serial.println(durum); // Basiliysa 1, degilse 0 yazar\n'
                  '\n'
                  '  if (durum == 1) {\n'
                  '    // Yaya butona basti!\n'
                  '    digitalWrite(YESIL, LOW);\n'
                  '    digitalWrite(SARI, HIGH);\n'
                  '    delay(1500);\n'
                  '    digitalWrite(SARI, LOW);\n'
                  '    digitalWrite(KIRMIZI, HIGH);\n'
                  '    delay(4000);\n'
                  '    digitalWrite(KIRMIZI, LOW);\n'
                  '  } else {\n'
                  '    // Normal akis: Araclara yesil\n'
                  '    digitalWrite(YESIL, HIGH);\n'
                  '  }\n'
                  '  delay(20);\n'
                  '}',
  'code_note': "Harika bir mühendislik alışkanlığı: Devren çalışmıyorsa alt taraftaki 'Seri Monitör'ü aç! Butona "
               "basınca 0'dan 1'e dönüyorsa bağlantın sağlamdır.",
  'steps': [('Butonu 10kΩ dirençle bağla',
             "Breadboard'a bir Basma Düğmesi koy. Sol alt bacağını 5V'a bağla; sağ alt bacağından hem Pin 5'e kablo "
             "çek hem de 10kΩ (kiloohm!) dirençle GND'ye bağla.",
             'LED direnci 220 Ω, buton direnci 10 kΩ olmalı — karıştırma!'),
            ("LED'leri bağla",
             "27. haftadaki gibi Pin 8 (Kırmızı), Pin 9 (Sarı), Pin 10 (Yeşil) LED'lerini 220Ω dirençlerle bağla.",
             '27. haftadaki devreni çoğaltıp üzerine sadece butonu ekleyebilirsin!'),
            ('if / else kararını kodla',
             "Bloklar + Metin ile 'eğer 5 dijital pini oku = 1 ise' içine Sarı → Kırmızı geçişini, 'değilse' içine "
             'Yeşil=YÜKSEK bloğunu koy.',
             "Seri Monitöre '5 dijital pinini oku' yazdırıp canlı izle."),
            ('Simülasyonu test et',
             'Normalde yeşil yanmalı; butona tıkladığında sarı, ardından 4 saniye kırmızı yanıp tekrar yeşile dönmeli!',
             'Yaya geçidini başarıyla otomatize ettin!')],
  'challenge': "Yaya geçerken görme engelli yayalar için Pin 4'e bir Piezo Buzzer bağla ve Kırmızı yanarken kısa bip "
               'sesleriyle geçiş uyarısı ver!',
  'debug_tip': 'Hata Avı: Butona basmadan bile Seri Monitör hep 1 veya karışık 0-1 gösteriyorsa 10kΩ direncin GND '
               'hattına doğru takıldığını kontrol et!',
  'notebook': {'kazanim': "Arduino'da dijital giriş (INPUT) okur, pull-down direnç bağlantısı kurar ve if/else karar "
                          'yapısıyla buton kontrollü akıllı yaya geçidi geliştirir.',
               'etkinlik': '27. haftanın trafik lambasına 10kΩ dirençli yaya butonu eklendi; Seri Monitör ile veri '
                           'okundu ve if/else ile Akıllı Yaya Geçidi kodlandı.'},
  'discussion': ['Giriş (INPUT) ve Çıkış (OUTPUT) kavramlarını insan vücudundaki hangi organlara benzetebiliriz?',
                 'Seri Monitör bir devre tasarlarken hata ayıklamaya (debug) nasıl yardımcı olur?']},
 {'no': 29,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Hareket Sensörü (PIR) ve Buzzer: Akıllı Güvenlik Alarmı',
  'aim': 'PIR hareket sensörünün çalışma mantığını kavramak; 28. haftadaki dijital giriş ve if/else karar yapısını '
         'kullanarak hareket algılayınca LED + Buzzer ile uyaran Akıllı Güvenlik Alarmı yapmak.',
  'spiral_prev': "28. haftadaki 'digitalRead(5) == 1' ve 'if / else' karar yapısını birebir korur — sadece el "
                 'butonunun yerine otomatik PIR Hareket Sensörü ve Buzzer ekler!',
  'spiral_new': 'Sensör (Robotun duyu organı) · PIR Hareket Sensörü (Sinyal, Güç 5V, Toprak GND) · Piezo Buzzer ses '
                'üretimi (tone / noTone) · Otomasyon kavramı.',
  'spiral_next': "30. haftada 'hareket var/yok (0 veya 1)' ötesine geçip Ultrasonik Mesafe Sensörü ile santimetre "
                 'cinsinden SAYISAL mesafe ölçen Akıllı Park Sensörü yapacağız!',
  'standards': 'MEGEP Sensör Ve Transduser · MEGEP Mikrodenetleyici Uygulamaları',
  'flow': [('1. Ders (40 dk) · Sensörler = Robotun Duyuları',
            'İnsanın 5 duyusu ↔ Robot sensörleri eşleştirmesi (Göz = Kamera/Mesafe, Kulak = Mikrofon, Ten/Isı = PIR '
            'Hareket Sensörü). PIR sensörü insan vücudunun kızılötesi sıcaklığını algılar!'),
           ('2. Ders (40 dk) · Devre & Kod: Akıllı Alarm',
            'PIR sensörünün 3 bacağı (Sinyal → Pin 5, Güç → 5V, Toprak → GND), Kırmızı LED (Pin 8) ve Piezo Buzzer '
            '(Pin 4). Hareket algılanınca LED yanıp söner + Buzzer iki tonlu siren (800 Hz / 1200 Hz) çalar!'),
           ('3. Ders (40 dk) · Simülasyonda Hareket Testi',
            'Tinkercad simülasyonunda PIR sensörüne tıklayıp çıkan mavi topu sensörün görüş alanı içinde oynatarak '
            'alarmı tetikleme ve test etme.')],
  'concepts': [('PIR Hareket Sensörü',
                "Görüş alanındaki canlı hareketini kızılötesi ısı değişiminden algılayıp Arduino'ya 1 (HIGH) sinyali "
                'gönderen dijital sensördür.',
                ['3 bacak: Sinyal (Pin 5), Güç (+5V), Toprak (GND).',
                 'Hareket varsa 1, yoksa 0 verir — kod mantığı 28. haftadaki butonla aynı!'],
                'Apartman merdiven ışıkları gece hareketimizi nasıl anlıyor?'),
               ('Piezo Buzzer (Ses Çıkışı)',
                'Elektrik titreşimiyle farklı frekanslarda (Hz) ses ve melodi üreten çıkış bileşenidir.',
                ["'tone(4, 1000)' → 4. pindeki buzzer'dan 1000 Hz bip sesi çıkarır.", "'noTone(4)' → sesi susturur."],
                'Siren sesini gerçekçi yapmak için hangi iki frekansı peş peşe çalabiliriz?')],
  'blocks': [('control', 'Sürekli Tekrarla  →  void loop() [Akıllı Alarm]', 0),
             ('control', 'eğer <(5) dijital pinini oku = (1)> ise', 1),
             ('arduino_block', 'Pin 8 (Kırmızı LED)=YÜKSEK · Buzzer (Pin 4) 1000 Hz Çal', 2),
             ('control', '(0.25) saniye bekle', 2),
             ('arduino_block', 'Pin 8 (Kırmızı LED)=ALÇAK · Buzzer (Pin 4) 600 Hz Çal', 2),
             ('control', '(0.25) saniye bekle', 2),
             ('control', 'değilse', 1),
             ('arduino_block', 'Pin 8 (Kırmızı LED)=ALÇAK · Buzzer (Pin 4) Sustur', 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'arduino_code': '// Oturum 29 - PIR Hareket Sensoru + Buzzer: Akilli Guvenlik Alarmi\n'
                  'const int PIR_PIN    = 5;\n'
                  'const int LED_PIN    = 8;\n'
                  'const int BUZZER_PIN = 4;\n'
                  '\n'
                  'void setup() {\n'
                  '  pinMode(PIR_PIN, INPUT);\n'
                  '  pinMode(LED_PIN, OUTPUT);\n'
                  '  pinMode(BUZZER_PIN, OUTPUT);\n'
                  '  Serial.begin(9600);\n'
                  '}\n'
                  '\n'
                  'void loop() {\n'
                  '  int hareket = digitalRead(PIR_PIN);\n'
                  '  Serial.println(hareket);\n'
                  '\n'
                  '  if (hareket == 1) {\n'
                  '    // Hareket algilandi -> Siren + Yanip sonen kirmizi LED\n'
                  '    digitalWrite(LED_PIN, HIGH);\n'
                  '    tone(BUZZER_PIN, 1000);\n'
                  '    delay(250);\n'
                  '    digitalWrite(LED_PIN, LOW);\n'
                  '    tone(BUZZER_PIN, 600);\n'
                  '    delay(250);\n'
                  '  } else {\n'
                  '    // Guvenli -> LED sonuk, buzzer sessiz\n'
                  '    digitalWrite(LED_PIN, LOW);\n'
                  '    noTone(BUZZER_PIN);\n'
                  '  }\n'
                  '}',
  'code_note': 'Fark ettin mi? 28. haftadaki buton kodundan tek farkı: Artık butona elinle basmana gerek yok, PIR '
               "sensörü hareketi algılayıp kendisi '1' gönderiyor!",
  'steps': [('PIR sensörünü doğru bağla',
             "Bileşenlerden 'PIR Sensörü' ekle. Bacaklarının üzerine fareyle gelip adlarını oku: Sinyal → Pin 5, Güç → "
             '5V, Toprak → GND.',
             'Güç ve Toprak bacaklarını ters bağlamamaya çok dikkat et!'),
            ('Kırmızı LED ve Piezo Buzzer ekle',
             "Pin 8'e 220Ω dirençli Kırmızı LED; Pin 4'e Piezo Buzzer'ın (+) bacağını, (−) bacağını GND'ye bağla.",
             "Buzzer'ın sesi çok yüksek gelirse bilgisayarının sesini kısabilirsin."),
            ('Sirenli if/else kodunu yaz',
             "Bloklar + Metin ile '5 dijital pini oku = 1 ise' içine LED yan/sön + iki farklı tonda hoparlör çal "
             "bloklarını koy; 'değilse' içinde ikisini de kapat.",
             "Eski devredeki 'else' kısmında LED'i kapatmayı unutma!"),
            ('Simülasyonda hırsız testi yap',
             'Simülasyonu Başlat → PIR sensörünün üstüne tıkla → Mavi noktayı yeşil koninin içinde hareket ettir!',
             'Hareket durunca birkaç saniye sonra alarmın susmasını gözlemle.')],
  'challenge': "Devrene bir Yeşil LED (Pin 9) ekle: Hareket yokken Yeşil LED 'Güvenli' anlamında yansın, hareket "
               'olunca Yeşil sönüp Kırmızı + Siren devreye girsin!',
  'debug_tip': "Hata Avı: Hareket dursa bile buzzer susmuyorsa 'else' (değilse) bölümüne 'noTone(4);' (hoparlörü "
               'kapat) bloğunu eklemeyi unutmuşsundur!',
  'notebook': {'kazanim': 'PIR hareket sensörünün dijital sinyal mantığını ve Piezo Buzzer ses çıkışını if/else karar '
                          'yapısıyla birleştirerek güvenlik alarmı tasarlar.',
               'etkinlik': '28. haftadaki dijital giriş mantığı PIR sensörüne uyarlandı; LED ve iki tonlu buzzer '
                           'sirenli Akıllı Güvenlik Alarmı simülasyonu yapıldı.'},
  'discussion': ['Hareket sensörleri günlük hayatta enerji tasarrufu için nerelerde kullanılır?',
                 'Sadece 0 ve 1 (var/yok) veren bir sensörle bir nesnenin kaç santimetre uzakta olduğunu ölçebilir '
                 'miyiz?']},
 {'no': 30,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Ultrasonik Mesafe Sensörü: Akıllı Park Asistanı',
  'aim': 'HC-SR04 ultrasonik mesafe sensörüyle ses dalgası yankısı üzerinden santimetre cinsinden mesafe ölçmek; '
         'değişken ve çoklu koşul (if / else if / else) ile kademeli Araç Park Sensörü geliştirmek.',
  'spiral_prev': "29. haftanın LED + Buzzer uyarısı + 1. Dönem 10. haftanın Değişken ('mesafe') kavramı + 9. haftanın "
                 'karşılaştırma operatörleri (< 15, < 30, < 50) birleşiyor!',
  'spiral_new': 'Ultrasonik Mesafe Sensörü (HC-SR04: Trig = ses gönder, Echo = yankı dinle) · Sayısal Değişken (long '
                "mesafe) · Çoklu kademeli karar (if / else if / else) · Seri Monitör'de canlı cm ölçümü.",
  'spiral_next': '31. haftada bugün ölçtüğümüz mesafeye göre sadece LED yakmakla kalmayıp, bir Servo Motor kolunu 90° '
                 "kaldırarak 'Otomatik Otopark Bariyeri' yapacağız!",
  'standards': 'MEGEP Sensör Ve Transduser · MEGEP Mikrodenetleyici Uygulamaları · 1. Seviye Sensör Modülü',
  'flow': [('1. Ders (40 dk) · Yarasa Teknolojisi (Ultrasonik)',
            'Yarasalar ve yunuslar karanlıkta nasıl yön bulur? Ses dalgası gönderir (Trig), engele çarpıp dönen '
            'yankının süresini ölçer (Echo) ve mesafeyi hesaplar!'),
           ('2. Ders (40 dk) · Devre & Kod: Kademeli Park Sensörü',
            'HC-SR04 (VCC→5V, GND→GND, Trig→Pin 6, Echo→Pin 7) + 3 LED (Yeşil Pin 8, Sarı Pin 9, Kırmızı Pin 10) + '
            'Buzzer (Pin 4). Kademeler: <15 cm (Kırmızı + hızlı bip!), 15–30 cm (Sarı + orta bip), 30–50 cm (Yeşil + '
            'yavaş bip), >50 cm (Sessiz).'),
           ('3. Ders (40 dk) · Canlı Mesafe Testi',
            "Simülasyonda sensöre tıklayıp yeşil topu yaklaştırıp uzaklaştırarak Seri Monitör'deki cm değerini ve "
            'LED/bip kademelerini test etme.')],
  'concepts': [('HC-SR04 Mesafe Sensörü',
                'İnsan kulağının duymadığı yüksek frekanslı ses dalgasıyla 2 cm ile 400 cm arasını ölçer.',
                ['Trig (Tetik) → Çıkış: Ses dalgası gönderir.',
                 'Echo (Yankı) → Giriş: Geri dönen sesin süresini ölçer.',
                 "Tinkercad bloklarında hazır 'ultrasonik mesafe sensörünü cm olarak oku' bloğu vardır!"],
                'Mesafe sensörü ile PIR hareket sensörü arasındaki en büyük fark nedir?'),
               ('Çoklu Koşul (if / else if / else)',
                'İki ihtimal yetmediğinde kademeli kararlar vermek için kullanılır.',
                ['< 15 cm: Tehlike (Kırmızı) · < 30 cm: Dikkat (Sarı) · < 50 cm: Yakın (Yeşil) · Değilse: Uzak '
                 '(Kapalı).'],
                'Koşulları küçükten büyüğe (<15, <30, <50) sıralamak neden önemlidir?')],
  'blocks': [('control', 'Sürekli Tekrarla  →  void loop() [Akıllı Park Asistanı]', 0),
             ('variables', '(mesafe) değişkenini [Trig:6 Echo:7 sensöründen cm oku] yap', 1),
             ('arduino_block', 'Seri Monitöre (mesafe) yaz', 1),
             ('control', 'eğer <(mesafe) < (15)> ise', 1),
             ('arduino_block', 'Kırmızı(10)=YÜKSEK · Buzzer Hızlı Bip (100 ms)', 2),
             ('control', 'değilse eğer <(mesafe) < (30)> ise', 1),
             ('arduino_block', 'Sarı(9)=YÜKSEK · Buzzer Orta Bip (300 ms)', 2),
             ('control', 'değilse eğer <(mesafe) < (50)> ise', 1),
             ('arduino_block', 'Yeşil(8)=YÜKSEK · Buzzer Yavaş Bip (600 ms)', 2),
             ('control', 'değilse', 1),
             ('arduino_block', "Tüm LED'ler=ALÇAK · Buzzer Sustur", 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'arduino_code': '// Oturum 30 - HC-SR04 Ultrasonik Mesafe Sensoru: Akilli Park Asistani\n'
                  'const int TRIG_PIN   = 6;\n'
                  'const int ECHO_PIN   = 7;\n'
                  'const int YESIL_LED  = 8;\n'
                  'const int SARI_LED   = 9;\n'
                  'const int KIRMIZI_LED = 10;\n'
                  'const int BUZZER_PIN = 4;\n'
                  '\n'
                  'long mesafeOkuCm() {\n'
                  '  digitalWrite(TRIG_PIN, LOW);\n'
                  '  delayMicroseconds(2);\n'
                  '  digitalWrite(TRIG_PIN, HIGH);\n'
                  '  delayMicroseconds(10);\n'
                  '  digitalWrite(TRIG_PIN, LOW);\n'
                  '  long sure = pulseIn(ECHO_PIN, HIGH, 30000);\n'
                  '  if (sure == 0) return 400; // Menzil disi\n'
                  "  return sure / 58;          // sureyi cm'ye cevir\n"
                  '}\n'
                  '\n'
                  'void setup() {\n'
                  '  pinMode(TRIG_PIN, OUTPUT);\n'
                  '  pinMode(ECHO_PIN, INPUT);\n'
                  '  pinMode(YESIL_LED, OUTPUT);\n'
                  '  pinMode(SARI_LED, OUTPUT);\n'
                  '  pinMode(KIRMIZI_LED, OUTPUT);\n'
                  '  pinMode(BUZZER_PIN, OUTPUT);\n'
                  '  Serial.begin(9600);\n'
                  '}\n'
                  '\n'
                  'void loop() {\n'
                  '  long mesafe = mesafeOkuCm();\n'
                  '  Serial.print("Mesafe: ");\n'
                  '  Serial.print(mesafe);\n'
                  '  Serial.println(" cm");\n'
                  '\n'
                  '  digitalWrite(YESIL_LED, LOW);\n'
                  '  digitalWrite(SARI_LED, LOW);\n'
                  '  digitalWrite(KIRMIZI_LED, LOW);\n'
                  '\n'
                  '  if (mesafe < 15) {\n'
                  '    digitalWrite(KIRMIZI_LED, HIGH);\n'
                  '    tone(BUZZER_PIN, 1400); delay(100);\n'
                  '    noTone(BUZZER_PIN);     delay(100);\n'
                  '  } else if (mesafe < 30) {\n'
                  '    digitalWrite(SARI_LED, HIGH);\n'
                  '    tone(BUZZER_PIN, 1000); delay(150);\n'
                  '    noTone(BUZZER_PIN);     delay(250);\n'
                  '  } else if (mesafe < 50) {\n'
                  '    digitalWrite(YESIL_LED, HIGH);\n'
                  '    tone(BUZZER_PIN, 700);  delay(150);\n'
                  '    noTone(BUZZER_PIN);     delay(500);\n'
                  '  } else {\n'
                  '    noTone(BUZZER_PIN);\n'
                  '    delay(150);\n'
                  '  }\n'
                  '}',
  'code_note': "12. haftada Scratch'te kendi Özel Bloğunu (Fonksiyon) yapmıştın — bak yukarıdaki 'long mesafeOkuCm()' "
               "de Arduino'daki Özel Bloğumuzdur!",
  'steps': [('HC-SR04 sensörünü bağla',
             "Bileşenlerde 'Tümü'nü seçip 4 bacaklı 'Ultrasonik Mesafe Sensörü (HC-SR04)' ekle. VCC→5V, GND→GND, "
             'TRIG→Pin 6, ECHO→Pin 7.',
             '3 bacaklı PING yerine 4 bacaklı HC-SR04 seçmeye dikkat et!'),
            ('3 LED ve Buzzer ekle',
             'Pin 8 Yeşil, Pin 9 Sarı, Pin 10 Kırmızı LED (220Ω dirençli) ve Pin 4 Piezo Buzzer bağla.',
             "Tüm eksi uçları Breadboard'un siyah (−) rayında topla."),
            ("'mesafe' değişkeni ve kademeleri kodla",
             "'mesafe' değişkenini oluştur, sensörden cm oku ve Seri Monitör'e yazdır. Ardından <15, <30, <50 cm "
             'kademelerini ekle.',
             "Her adımın başında eski LED'leri kapat ki sadece doğru kademe yansın."),
            ('Simülasyonda mesafeyi kaydır',
             "Simülasyonu Başlat → HC-SR04'e tıkla → Yeşil topu 10 cm, 25 cm, 45 cm ve 80 cm'ye çekip park sensörünü "
             'dene!',
             "Seri Monitör'deki sayı ile ekrandaki cm değerinin uyuştuğunu gör.")],
  'challenge': "Mesafe 8 cm'nin altına düşerse Buzzer kesintisiz (durmadan) çalsın ve 3 LED'in hepsi birden tehlike "
               'uyarısı olarak yanıp sönsün!',
  'debug_tip': 'Hata Avı: Seri Monitör hep 0 cm gösteriyorsa Trig (Pin 6) ve Echo (Pin 7) kabloları ters bağlanmış '
               'olabilir!',
  'notebook': {'kazanim': 'Ultrasonik mesafe sensörü (HC-SR04) ile santimetre cinsinden mesafe okur; değişken ve çoklu '
                          'karar yapısıyla kademeli Araç Park Asistanı geliştirir.',
               'etkinlik': 'HC-SR04, 3 LED ve buzzer kullanılarak mesafeye göre görsel ve işitsel uyarı hızı değişen '
                           'Akıllı Park Sensörü kodlandı ve test edildi.'},
  'discussion': ['Park sensörü sürücülere ve görme engelli bireyler için akıllı bastonlara nasıl fayda sağlar?',
                 'Koşulları <50, <30, <15 diye büyükten küçüğe yazsaydık 10 cm mesafede hangi blok çalışırdı?']},
 {'no': 31,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'DC Motor ve Servo Motor: Akıllı Otopark Bariyeri',
  'aim': 'Eyleyici (motor) çeşitlerinden Servo Motor (hassas açı) ve DC Motor (sürekli dönüş) farkını kavramak; 30. '
         'haftanın mesafe sensörünü Servo Motorla birleştirerek Otomatik Otopark Bariyeri yapmak.',
  'spiral_prev': '30. haftadaki HC-SR04 Mesafe Sensörü + Yeşil/Kırmızı LED devresine bugün Servo Motor ekleyerek '
                 'gerçek hareketli bir robotik mekanizma kurar!',
  'spiral_new': 'Eyleyici (Actuator) kavramı · Servo Motor (0°–90°–180° hassas açı, #include <Servo.h>) · DC Motor '
                '(sürekli dönüş & PWM hız) · Sensör → Beyin → Motor tam robotik döngüsü!',
  'spiral_next': 'Artık bir robotun 3 ana parçasına da (Sensör + Mikrodenetleyici + Motor) hâkimsin! 32–34. haftalarda '
                 '2. Dönem Bütünleşik Robotik Bitirme Projeni tasarlayıp sergileyeceksin!',
  'standards': 'MEGEP Motorlar · MEGEP Mikrodenetleyici Uygulamaları · 1. Seviye Hareket & Motor Modülü',
  'flow': [('1. Ders (40 dk) · Servo mu, DC Motor mu?',
            'Günlük hayattan karşılaştırma: Vantilatör ve araba tekerleği sürekli döner (DC Motor); otopark bariyeri, '
            'robot kolu ve uçak kanadı belirli bir açıya döner (Servo Motor: 0°–180°)!'),
           ('2. Ders (40 dk) · Proje: Akıllı Otopark Bariyeri',
            '30. haftadaki HC-SR04 (Pin 6–7) + Kırmızı/Yeşil LED + Mikro Servo Motor (Sinyal→Pin 3, Güç→5V, '
            "Toprak→GND). Araç 30 cm'den yaklaşınca Yeşil LED yanar, Servo 90° açılır (3 sn bekler); araç uzaklaşınca "
            'Kırmızı yanar, Servo 0° kapanır!'),
           ('3. Ders (40 dk) · DC Motor Hız Gözlemi (PWM)',
            'İkinci mini deney: DC motoru simülasyonda 9V/5V ve PWM değeriyle (yavaş / hızlı) döndürüp Servo ile '
            'farkını not etme.')],
  'concepts': [('Tam Robotik Döngüsü: Algıla → Düşün → Hareket Et',
                "Bir makineyi 'robot' yapan şey, sensörle çevreyi algılayıp kodla karar vermesi ve motorla tepki "
                'üretmesidir!',
                ['Algıla: HC-SR04 (mesafe < 30 cm)',
                 'Düşün: Arduino if (mesafe < 30)',
                 'Hareket Et: Servo 90° açılır!'],
                'Sensörsüz, sadece dönen bir pervane robot sayılır mı?'),
               ('Servo Motor vs DC Motor',
                'Servo motor tam istediğimiz dereceye (0°, 90°, 180°) gider ve orada sabit durur; DC motor sürekli '
                '360° döner.',
                ['Servo 3 kablo: Kahverengi/Siyah = GND, Kırmızı = 5V, Turuncu/Sarı = Sinyal (Pin 3).',
                 "Kodda '#include <Servo.h>' kütüphanesi ve 'bariyer.write(90);' kullanılır."],
                'Akıllı çöp kutusunun kapağı için DC motor mu yoksa Servo motor mu seçmelisin?')],
  'blocks': [('control', 'Sürekli Tekrarla  →  void loop() [Akıllı Bariyer]', 0),
             ('variables', '(mesafe) değişkenini [Trig:6 Echo:7 sensöründen cm oku] yap', 1),
             ('control', 'eğer <(mesafe) < (30)> ise', 1),
             ('arduino_block', 'Yeşil LED(8)=YÜKSEK · Kırmızı LED(10)=ALÇAK', 2),
             ('arduino_block', '(3) pinindeki servoyu (90) dereceye döndür  [BARİYER AÇIK]', 2),
             ('control', '(3) saniye bekle', 2),
             ('control', 'değilse', 1),
             ('arduino_block', 'Yeşil LED(8)=ALÇAK · Kırmızı LED(10)=YÜKSEK', 2),
             ('arduino_block', '(3) pinindeki servoyu (0) dereceye döndür   [BARİYER KAPALI]', 2),
             ('end', 'son', 1),
             ('end', 'son', 0)],
  'arduino_code': '// Oturum 31 - Mesafe Sensorlu Akilli Otopark Bariyeri (Servo Motor)\n'
                  '#include <Servo.h>\n'
                  '\n'
                  'const int TRIG_PIN    = 6;\n'
                  'const int ECHO_PIN    = 7;\n'
                  'const int YESIL_LED   = 8;\n'
                  'const int KIRMIZI_LED = 10;\n'
                  'const int SERVO_PIN   = 3;\n'
                  '\n'
                  'Servo bariyer;\n'
                  '\n'
                  'long mesafeOkuCm() {\n'
                  '  digitalWrite(TRIG_PIN, LOW);  delayMicroseconds(2);\n'
                  '  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);\n'
                  '  digitalWrite(TRIG_PIN, LOW);\n'
                  '  long sure = pulseIn(ECHO_PIN, HIGH, 30000);\n'
                  '  return (sure == 0) ? 400 : (sure / 58);\n'
                  '}\n'
                  '\n'
                  'void setup() {\n'
                  '  pinMode(TRIG_PIN, OUTPUT);\n'
                  '  pinMode(ECHO_PIN, INPUT);\n'
                  '  pinMode(YESIL_LED, OUTPUT);\n'
                  '  pinMode(KIRMIZI_LED, OUTPUT);\n'
                  '  bariyer.attach(SERVO_PIN);\n'
                  '  bariyer.write(0);   // Baslangicta bariyer kapali (0 derece)\n'
                  '  Serial.begin(9600);\n'
                  '}\n'
                  '\n'
                  'void loop() {\n'
                  '  long mesafe = mesafeOkuCm();\n'
                  '  Serial.println(mesafe);\n'
                  '\n'
                  '  if (mesafe < 30) {\n'
                  '    // Arac geldi -> Yesil yak, bariyeri 90 derece ac!\n'
                  '    digitalWrite(YESIL_LED, HIGH);\n'
                  '    digitalWrite(KIRMIZI_LED, LOW);\n'
                  '    bariyer.write(90);\n'
                  '    delay(3000);\n'
                  '  } else {\n'
                  '    // Yol bos -> Kirmizi yak, bariyeri kapat!\n'
                  '    digitalWrite(YESIL_LED, LOW);\n'
                  '    digitalWrite(KIRMIZI_LED, HIGH);\n'
                  '    bariyer.write(0);\n'
                  '    delay(200);\n'
                  '  }\n'
                  '}',
  'code_note': 'Önemli mühendislik notu: Gerçek (fiziksel) DC motorlar fazla akım çektiği için Arduino pinine doğrudan '
               "değil motor sürücüyle bağlanır; Tinkercad simülasyonunda küçük mikro servo Pin 3'ten güvenle sürülür.",
  'steps': [('30. hafta devreni çoğalt',
             "30. haftadaki HC-SR04 + LED devreni aç (çoğalt) ve bileşenlerden 'Mikro Servo' ekle.",
             'Mikro Servonun bacaklarına bak: Toprak→GND, Güç→5V, Sinyal→Pin 3.'),
            ('Servo bloğunu ekle',
             "Bloklar + Metin görünümünde Çıkış kategorisinden '(3) pinindeki servoyu (90) dereceye döndür' bloğunu "
             'bul.',
             "Sağda '#include <Servo.h>' satırının otomatik eklendiğini gör!"),
            ('Bariyer karar kodunu kur',
             'Mesafe < 30 ise Yeşil LED yak + Servo 90° + 3 sn bekle; değilse Kırmızı LED yak + Servo 0°.',
             '3 sn bekleme, aracın bariyerin altından güvenle geçmesi içindir!'),
            ('Simülasyonu dene',
             "Simülasyonu Başlat → HC-SR04'te aracı 20 cm'ye yaklaştır: Bariyer kolunun 90° kalktığını ve yeşil ışığın "
             'yandığını izle!',
             "Aracı 60 cm'ye çekince kolun 0° kapandığını doğrula.")],
  'challenge': "Bariyer açılırken Pin 4'teki Buzzer'dan kısa bir 'hoş geldiniz' bip sesi çalsın ve Seri Monitör'e "
               "'Bariyer Acildi - Geciniz' yazsın!",
  'debug_tip': "Hata Avı: Servo kolu hiç dönmüyorsa Sinyal kablosunun Pin 3'e (kodda yazdığın pin numarasıyla birebir "
               "aynı pine!) takılı olduğunu ve Güç/Toprak kablolarının 5V/GND'de olduğunu kontrol et!",
  'notebook': {'kazanim': 'Servo motor ve DC motorun kullanım farklarını ayırt eder; ultrasonik mesafe sensörü ve '
                          'servo motoru birleştirerek Otomatik Otopark Bariyeri geliştirir.',
               'etkinlik': 'Algıla–Düşün–Hareket Et robotik döngüsü kavrandı; HC-SR04, LED ve Mikro Servo ile mesafe '
                           'kontrollü Otomatik Otopark Bariyeri kodlandı.'},
  'discussion': ['Robot kolları, akıllı kapılar ve otopark bariyerleri neden DC motor yerine Servo motor kullanır?',
                 'Araç tam bariyerin altındayken bariyerin kapanmaması için koda nasıl bir güvenlik kuralı eklerdin?']},
 {'no': 32,
  'term': 2,
  'tool': 'Tinkercad 3D + Circuits',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Yıl Sonu Robotik Projesi: Problem, Devre ve 3D Planlama',
  'aim': '2. dönem boyunca öğrenilen 3D tasarım, temel elektronik, sensör ve motor becerilerini gerçek bir günlük '
         'yaşam sorununa çözüm üreten bütünleşik bir robotik projede planlamak.',
  'spiral_prev': 'Modül 5 (Tinkercad 3D) + Modül 6 (Breadboard & Arduino) + Modül 7 (Buton, PIR, HC-SR04, Buzzer, '
                 'Servo) + 1. Dönem Algoritma becerilerinin zirve birleşimi!',
  'spiral_new': 'Bütünleşik Sistem Tasarımı (Mekanik 3D Gövde + Elektronik Devre + Yazılım Algoritması) · Bonus Köşe: '
                'Farklı Kartlar (Arduino UNO vs Micro:bit karşılaştırması).',
  'spiral_next': '33. haftada bugün planladığın devreyi kurup kodlayacak, Seri Monitör ile hata ayıklayıp çalışır '
                 'simülasyon prototipine dönüştüreceksin!',
  'standards': 'MEB TYMM BTY.6.6.3 · TÜBİTAK 4006 STEAM Proje Adımları',
  'flow': [('1. Ders (40 dk) · Proje Seçimi & Sistem Şeması',
            '4 örnek proje temasından birini seç (veya kendi fikrini öner): (1) Temassız Akıllı Çöp Kutusu (HC-SR04 + '
            'Servo), (2) Akıllı Ev Güvenlik Sistemi (PIR + Buzzer + LED + Buton), (3) Engelsiz Akıllı Yaya Geçidi '
            '(Buton + Trafik LED + Buzzer), (4) Akıllı Otopark (HC-SR04 + Servo + LED).'),
           ('2. Ders (40 dk) · Malzeme Listesi & 3D Gövde Taslağı',
            'Proje kartına Giriş (Sensör/Buton), İşlem (Arduino + Kurallar) ve Çıkış (LED/Buzzer/Servo) bileşenlerini '
            "yazma; Tinkercad 3D'de dış kasa eskizini oluşturma."),
           ('3. Ders (40 dk) · Bonus Keşif: Micro:bit Karşılaştırması',
            "Tinkercad Circuits içinde Micro:bit kartına 10 dakikalık hızlı bakış: 'Arduino'daki setup/loop ile "
            "Micro:bit'teki Başlangıçta/Süresiz blokları nasıl aynı mantık?'")],
  'concepts': [('Robotik Sistemin 3 Ayağı',
                'Gerçek bir robotik ürün 3 parçadan oluşur ve üçünü de bu yıl öğrendin!',
                ['1. Mekanik (3D Gövde — Modül 5)',
                 '2. Elektronik (Devre, Sensör, Motor — Modül 6–7)',
                 '3. Yazılım (Algoritma, Koşul, Değişken — 1. ve 2. Dönem)'],
                'Bu 3 ayaktan biri eksik olursa projemiz neden yarım kalır?'),
               ('Farklı Kartlar, Aynı Mantık',
                'Arduino UNO, Micro:bit veya Raspberry Pi — donanım değişse de algoritma ve kodlama mantığı hep '
                'aynıdır!',
                ["Scratch 'yeşil bayrak / sürekli' = Arduino 'setup / loop' = Micro:bit 'başlangıçta / süresiz'."],
                'Micro:bit ekranı İngilizce karakter seti kullandığı için neden Ü, İ, Ç harflerini doğrudan '
                'göstermez?')],
  'blocks': None,
  'code_note': 'Proje başarı ölçütü: Devrende en az 1 GİRİŞ (Buton, PIR veya Mesafe sensörü), en az 1 ÇIKIŞ (LED, '
               'Buzzer veya Servo) ve en az 1 KARAR YAPISI (if/else) bulunmalıdır!',
  'steps': [('Proje temanı seç',
             'Günlük hayattan çözmek istediğin bir problem belirle (Akıllı Çöp Kutusu, Akıllı Ev, Akıllı Otopark, '
             'Akıllı Yaya Geçidi vb.).',
             'Tek başına veya 2 kişilik ekip olarak çalışabilirsin.'),
            ('Giriş – İşlem – Çıkış tablosunu doldur',
             'Kâğıdına hangi sensörü hangi pine, hangi LED/Buzzer/Motoru hangi pine bağlayacağını pin numaralarıyla '
             'yaz.',
             'Pin çakışmasını önlemek için pin haritası çıkarmak çok önemlidir!'),
            ('3D dış gövde taslağını oluştur',
             "Tinkercad 3D'de projenin sensör ve LED yuvaları olan sade bir kasa modelini başlat.",
             '22. haftadaki tolerans ve kablo boşluğu kuralını hatırla.'),
            ('Micro:bit bonus keşfini yap',
             "Tinkercad Circuits'te 1 Micro:bit ekleyip 'başlangıçta' bloğuyla ekranda gülen yüz göstererek Arduino "
             'ile benzerliğini gözlemle.',
             'Farklı kartların aynı algoritma diliyle çalıştığını keşfettin!')],
  'challenge': 'Projene ikinci bir güvenlik veya enerji tasarrufu kuralı ekle (ör. Akıllı Çöp Kutusu 5 saniye sonra '
               'kapağı otomatik kapatsın!).',
  'debug_tip': 'Planlama İpucu: Aynı pin numarasını iki farklı elemana yazmadığından emin olmak için her elemanın '
               'yanına kullandığı pin numarasını not et!',
  'notebook': {'kazanim': 'Mekanik (3D), elektronik (sensör/eyleyici) ve yazılım bileşenlerini birleştiren bütünleşik '
                          'bir robotik proje planı oluşturur; farklı mikrodenetleyici platformlarını karşılaştırır.',
               'etkinlik': '2. dönem bitirme projesi için Giriş-İşlem-Çıkış pin haritası ve 3D gövde taslağı '
                           'hazırlandı; Micro:bit ile Arduino karşılaştırması yapıldı.'},
  'discussion': ['Başlangıçta (setup) ve Süresiz (loop) blokları arasındaki fark tüm kodlama ortamlarında neden '
                 'aynıdır?',
                 'Gelecek yıl 2. Seviyede bu devreleri gerçek kart ve kablolarla kurarken en çok hangi projeyi yapmak '
                 'istersin?']},
 {'no': 33,
  'term': 2,
  'tool': 'Tinkercad Circuits (Blok + Metin)',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Yıl Sonu Projesi Geliştirme: Devre, Kod ve Hata Ayıklama',
  'aim': 'Planlanan 2. dönem bütünleşik robotik projesinin Tinkercad Circuits devresini kurmak, Bloklar + Metin '
         'koduyla çalıştırmak ve Seri Monitör yardımıyla tüm hataları ayıklamak.',
  'spiral_prev': '32. haftadaki pin haritasını ve 24–31. haftalardaki tüm devre/kod şablonlarını kendi özgün '
                 'projesinde hayata geçirir!',
  'spiral_new': 'Bütünleşik devre kurulumu · Seri Monitör ile canlı sensör kalibrasyonu · Akran Devre Denetimi (Kablo, '
                'Direnç, Pin ve Mantık Kontrolü).',
  'spiral_next': '34. haftada hem 1. dönem Scratch oyununu hem 2. dönem 3D + Arduino projeni Yıl Sonu Robotik & '
                 "Kodlama Şenliği'nde sergileyeceksin!",
  'standards': 'MEB TYMM BTY.6.6.3 · MEGEP Mikrodenetleyici Uygulamaları',
  'flow': [('1. Ders (40 dk) · Devre Kurulumu',
            'Pin haritasına göre Arduino UNO, Breadboard, sensör, 220Ω/10kΩ dirençler, LED/Buzzer/Servo '
            'bağlantılarının düzenli renkli kablolarla kurulması.'),
           ('2. Ders (40 dk) · Kodlama & Seri Monitör Testi',
            "Bloklar + Metin görünümünde ana karar akışının yazılması; Seri Monitör'de sensör değerlerinin ve durum "
            "mesajlarının ('Alarm Aktif!', 'Kapak Acildi!') doğrulanması."),
           ('3. Ders (40 dk) · Mühendis Denetimi & Sunum Hazırlığı',
            'Akran Devre Denetimi: Arkadaşının devresini simülasyonda çalıştır, sınır durumlarını test et! 2 dakikalık '
            'yıl sonu sunum kartını tamamla.')],
  'concepts': [('Donanım + Yazılım Hata Ayıklama',
                'Robotik projede bir şey çalışmıyorsa sorun ya DEVREDE (kablo/direnç/pin) ya da KODDADIR!',
                ['Adım 1: Seri Monitör doğru değer okuyor mu? (Sensör sağlam mı?)',
                 'Adım 2: Çıkış pin numarası devredekiyle aynı mı?',
                 'Adım 3: if/else koşul işareti (< veya >) doğru mu?'],
                'Hatayı bulmak için devreyi ve kodu ayrı ayrı test etmek neden zaman kazandırır?')],
  'blocks': None,
  'code_note': 'Takıldığında 26–31. haftalardaki Arduino kod kutularına ve Blok ↔ Metin karşılaştırma rehberine göz '
               'atabilirsin!',
  'steps': [('Devreni temiz kablolarla kur',
             "Pin haritana göre tüm bileşenleri Breadboard'a yerleştir. 5V'u kırmızı, GND'yi siyah kabloyla bağla.",
             'Her LED için 220Ω direnç koymayı unutma!'),
            ('Kodunu parça parça yaz ve dene',
             "Önce sadece sensörü Seri Monitör'de oku; doğru değer geldiğini görünce LED/Buzzer/Servo kodunu ekle.",
             "15. haftadaki 'Aşamalı Test Kuralı' burada da geçerli!"),
            ('Akran Devre Denetimi yap',
             'Sıra arkadaşın simülasyonunu çalıştırsın; sensörü tetikleyip hem normal durumu hem alarm/hareket '
             'durumunu test etsin.',
             'Çıkan en küçük hatayı bile birlikte ayıklayın.'),
            ('3D model + Devre sunumunu hazırla',
             "Hem 3D kasa sekmeni hem çalışan devre sekmeni isimlendir ('final_3d_govde', 'final_arduino_devre').",
             'Yarınki Yıl Sonu Şenliğine hazırsın!')],
  'challenge': "Seri Monitör'e projenin adını, canlı sensör değerini ve o anki durumunu ('SISTEM HAZIR', 'KAPAK ACIK' "
               'vb.) okunaklı şekilde yazdır!',
  'debug_tip': "Hata Avı: Devre hiç tepki vermiyorsa Arduino'nun GND pininin Breadboard'un (−) rayına bağlı olup "
               "olmadığını ilk sırada kontrol et — en sık unutulan kablo ortak GND'dir!",
  'notebook': {'kazanim': 'Tasarladığı robotik projenin elektronik devresini ve yazılımını bütünleştirir; Seri Monitör '
                          've akran testiyle donanım/yazılım hatalarını ayıklar.',
               'etkinlik': '2. dönem bitirme projelerinin Tinkercad Circuits devreleri ve kodları tamamlandı, Seri '
                           'Monitör testleri ve akran devre denetimleri yapıldı.'},
  'discussion': ['Devredeki hatayı mı yoksa koddaki hatayı mı bulmak daha kolay geldi? Neden?',
                 'Simülasyonda test etmek gerçek malzemeye geçmeden önce bize hangi avantajı sağlar?']},
 {'no': 34,
  'term': 2,
  'tool': 'Scratch 3.0 + Tinkercad + Tahta',
  'tool_url': 'https://www.tinkercad.com/',
  'title': 'Yıl Sonu Robotik & Kodlama Şenliği ve Portfolyo Sunumu',
  'aim': '34 haftalık üretim yolculuğunu (Scratch 3.0 Oyunu + 3D Tasarım + Tinkercad Arduino Projesi) sergilemek, yıl '
         'boyu kazanılan bilgisayarla düşünme ve robotik becerilerini değerlendirmek.',
  'spiral_prev': "1. haftada 'Bilgisayar nedir?' sorusuyla başlayan yolculuk, 34. haftada kendi oyununu, 3B modelini "
                 've akıllı Arduino sistemini üreten genç bir teknoloji üreticisine dönüşür!',
  'spiral_new': 'Yıl Sonu Portfolyo Sergisi · 34 Haftalık Gelişim Yansıtması · 2. Seviye (Fiziksel Arduino, Gerçek '
                'Sensörler ve Robot Kitleri) Yol Haritası!',
  'spiral_next': "2. Seviye Robotik Kodlama Atölyesi'nde bu yıl simülasyonda ustalaştığın tüm devreleri ve kodları "
                 'gerçek Arduino kartları, gerçek sensörler ve hareketli robotlarla fiziksel dünyada inşa edeceksin!',
  'standards': 'MEB TYMM BTY.6.6.3 · Bilgi Evleri 1. Seviye Mezuniyet ve Portfolyo',
  'flow': [('1. Ders (40 dk) · Robotik Sergisi I (1–7. Öğrenci)',
            'Her öğrenci 2 dakikada 3D gövdesini + çalışan Tinkercad Arduino simülasyonunu tahtada gösterir ve '
            'kodundaki 1 koşulu açıklar.'),
           ('2. Ders (40 dk) · Robotik Sergisi II (8–14. Öğrenci)',
            "Kalan sunumlar tamamlanır; 'Yılın En Yaratıcı Fikri', 'En Temiz Kod', 'En İyi Debug Dedektifi', 'En "
            "İşlevsel 3D Tasarım' rozetleri!"),
           ('3. Ders (40 dk) · Portfolyo Arşivi & 2. Seviyeye Merhaba',
            "Tüm 1. ve 2. dönem ürünlerinin ('Kodlama_Atolyem') kontrolü, hatıra fotoğrafı ve 2. Seviye Fiziksel "
            'Robotik ön gösterimi.')],
  'concepts': [('Tüketiciden Üreticiye Yolculuk',
                '34 hafta önce teknolojiyi sadece kullanan bir öğrenciydin; bugün oyun kodlayan, 3B tasarım yapan ve '
                'akıllı devre kuran bir ÜRETİCİSİN!',
                ['1. Dönem: Bilgisayarla Düşünme & Scratch 3.0 Oyunları',
                 '2. Dönem: Tinkercad 3D Tasarım & Arduino Akıllı Sistemler',
                 'Gelecek Yıl (2. Seviye): Gerçek Arduino Kartları ve Fiziksel Robotlar!'],
                'Bu yıl öğrendiğin bilgilerle gelecekte hangi gerçek problemi çözmek istersin?')],
  'blocks': None,
  'code_note': "Tebrikler! 34 haftalık 1. Seviye Robotik ve Kodlamaya Giriş Atölyesi'ni başarıyla tamamladın. Merakını "
               've üretme heyecanını hiç kaybetme!',
  'steps': [('Final sunum sekmelerini hazırla',
             'Tarayıcıda 1. sekmede 3D gövdeni, 2. sekmede çalışan Tinkercad Arduino devreni ve kodunu hazır tut.',
             'Simülasyonu önceden 1 kez çalıştırıp test et.'),
            ('Projeyi 3 adımda sun',
             'Tahtada: (1) Çözdüğüm problem, (2) Devredeki sensör ve motorlar, (3) Kodumun çalışma mantığı şeklinde '
             'sun.',
             'Kullandığın if/else kararını hem blok hem metin görünümünde gösterebilirsin!'),
            ('Arkadaşlarının sergilerini gez',
             'Diğer projeleri incele, yıl boyunca en çok etkilendiğin 2 projeyi tebrik et.',
             'Bilgi paylaştıkça çoğalır!'),
            ('Yıllık Portfolyonu teslim al',
             "'Kodlama_Atolyem' klasöründeki tüm Scratch .sb3 ve 3D .stl dosyalarını kontrol edip yıl sonu başarı "
             'belgeni al.',
             "2. Seviye Robotik Kodlama Atölyesi'nde görüşmek üzere!")],
  'challenge': "Yaz tatilinde Scratch veya Tinkercad'de kendi merak ettiğin 1 yeni proje (ör. Akıllı Çiçek Sulama veya "
               'Matematik Yarışı) tasarlayıp yeni döneme getir!',
  'debug_tip': 'Mezuniyet Notu: Unutma — en iyi mühendisler hiç hata yapmayanlar değil, hatayı merakla araştırıp '
               'düzeltenlerdir!',
  'notebook': {'kazanim': 'Yıl boyunca geliştirdiği Scratch, 3D tasarım ve Arduino projelerini bütünleşik bir '
                          'portfolyo hâlinde sunar ve öğrenme sürecini değerlendirir.',
               'etkinlik': 'Yıl Sonu Robotik & Kodlama Şenliği gerçekleştirildi; öğrenciler 3D ve Arduino projelerini '
                           'sundu, portfolyo değerlendirmesi ve 2. seviye geçiş tanıtımı yapıldı.'},
  'discussion': ['34 haftalık atölyede seni en çok heyecanlandıran an hangisiydi?',
                 'Kodlama, 3D tasarım ve elektronikten hangisinde daha derinleşmek istiyorsun?']}]


def register_robotik(COURSES, SESSIONS, STUDENT):
    by_no = {w["no"]: w for w in WEEKS}
    mods = []
    for mname, nos in MODULES:
        items = []
        for n in nos:
            w = by_no[n]
            items.append((n, w["title"], w["tool"], "hazir"))
        mods.append((mname, items))

    COURSES["robotik"] = {
        "group": "Bilgi Evleri Dersleri",
        "title": "1. Seviye Robotik ve Kodlamaya Giriş",
        "grade": "4. ve 5. sınıf · Bilgi Evleri",
        "accent": "#2563eb",
        "accent_soft": "#dbeafe",
        "intro": "4. ve 5. sınıflar için 34 haftalık bağlantılı (sarmal) atölye: 1. dönem bilgisayarla düşünme ve Scratch 3.0 ile oyun geliştirme, 2. dönem Tinkercad 3D tasarım, temel elektronik ve Arduino akıllı devreleri. Haftada 3×40 dakika.",
        "extra_links": [
            ("Öğrenci Girişi · Sitede Scratch 3.0 & Portfolyom", "portfolyo.html"),
            ("Blok Sözlüğü ve Scratch ↔ Arduino Köprüsü", "blok-sozlugu.html"),
        ],
        "modules": mods,
    }

    for w in WEEKS:
        no = w["no"]
        skey = f"robotik-{no}"
        term = w["term"]
        accent = "#2563eb" if term == 1 else "#0f766e"
        soft = "#dbeafe" if term == 1 else "#ccfbf1"
        icon = _icon_for(no)

        slides = [
            {
                "kind": "acilis",
                "title": w["title"],
                "lead": w["aim"],
                "question": w["discussion"][0] if w.get("discussion") else "Bugün ne üreteceğiz?",
                "link": w["spiral_prev"],
                "svg": _svg_card(f"{term}. DÖNEM · OTURUM {no}", w["title"], w["spiral_new"], accent, soft, icon),
            }
        ]
        for ci, (cname, cdef, cex, cask) in enumerate(w["concepts"], 1):
            slides.append({
                "kind": "kavram",
                "no": ci,
                "name": cname,
                "definition": cdef,
                "examples": cex,
                "ask": cask,
                "svg": _svg_card(f"KAVRAM {ci}", cname, cdef, accent, soft, icon),
            })

        if w.get("blocks") or w.get("arduino_code"):
            slides.append({
                "kind": "kod",
                "title": "Kod Blokları" if term == 1 else "Tinkercad Bloklar ↔ Arduino C++",
                "blocks": w.get("blocks"),
                "arduino_code": w.get("arduino_code"),
                "note": w.get("code_note") or "",
            })

        slides.append({
            "kind": "gorev",
            "no": 1,
            "title": "Adım Adım Uygulama",
            "steps": [f"{t}: {d}" for t, d, _ in w["steps"]],
            "svg": None,
            "note": w["debug_tip"],
        })
        slides.append({
            "kind": "kontrol",
            "items": [t for t, _, _ in w["steps"]] + ["Kodumu/modelimi çalıştırıp hata kontrolü yaptım."],
            "extra": w["challenge"],
        })
        slides.append({
            "kind": "gunluk",
            "question": w["discussion"][-1] if w.get("discussion") else "Bugün en çok ne öğrendin?",
            "closing": f"Sonraki hafta köprüsü: {w['spiral_next']}",
        })

        slinks = [("Blok Sözlüğü & Rehber", "blok-sozlugu.html")]
        if w.get("sb3_file"):
            slinks.insert(0, ("Örnek .sb3 Dosyasını İndir", w["sb3_file"]))
        if "Scratch" in w["tool"]:
            slinks.insert(0, ("Sitede Scratch 3.0 Aç & Portfolyoma Kaydet", f"portfolyo.html?oturum={skey}&sekme=atolye"))
        elif "Tinkercad" in w["tool"]:
            slinks.insert(0, ("Projemi Portfolyoma Kaydet", f"portfolyo.html?oturum={skey}&sekme=atolye"))

        backup_txt = (
            "İnternet yavaşlarsa masaüstündeki Scratch 3 Desktop çevrimdışı sürümü kullanılır; "
            "örnek bloklar bu sayfadaki görsel blok kutusundan ve Blok Sözlüğü'nden takip edilir."
            if term == 1 else
            "İnternet kesilirse öğretmen ekranından devrenin blok ve Arduino C++ kodları incelenir; "
            "bağlantı şeması ve pin haritası kâğıt üzerinde planlanır."
        )

        SESSIONS[skey] = {
            "course": "robotik",
            "no": no,
            "term": term,
            "title": w["title"],
            "aim": w["aim"],
            "tool": w["tool"],
            "tool_name": w["tool"],
            "tool_url": w.get("tool_url"),
            "tool_open": "Scratch 3.0'ı aç" if "Scratch" in w["tool"] else ("Tinkercad'i aç" if "Tinkercad" in w["tool"] else f"{w['tool']} aç"),
            "backup": backup_txt,
            "student_links": slinks,
            "sb3_file": w.get("sb3_file"),
            "assets": WEEK_ASSETS.get(no),
            "sprite_guides": WEEK_GUIDES.get(no),
            "spiral": {
                "prev": w["spiral_prev"],
                "new": w["spiral_new"],
                "next": w["spiral_next"],
            },
            "standards": w["standards"],
            "flow_120": w["flow"],
            "blocks": w.get("blocks"),
            "arduino_code": w.get("arduino_code"),
            "code_note": w.get("code_note"),
            "challenge": w["challenge"],
            "debug_tip": w["debug_tip"],
            "discussion": w["discussion"],
            "notebook": w["notebook"],
            "slides": slides,
            "kahoot": {
                "title": f"Oturum {no} - {w['title']}",
                "count": 10,
            },
        }

        st_steps = []
        for idx, (st_t, st_d, st_stuck) in enumerate(w["steps"], 1):
            st_steps.append({
                "t": st_t,
                "d": st_d,
                "stuck": st_stuck,
                "svg": _svg_step(idx, st_t, st_d, term),
            })
        if w.get("blocks") or w.get("arduino_code"):
            st_steps.append({
                "t": "Kodları İncele ve Karşılaştır",
                "d": w.get("code_note") or "Oturum sayfasındaki renkli kod bloklarını kendi ekranındaki bloklarla satır satır karşılaştır.",
                "stuck": w["debug_tip"],
                "blocks": w.get("blocks"),
                "arduino_code": w.get("arduino_code"),
                "svg": "",
            })
        st_steps.append({
            "t": "Yıldızlı Meydan Okuma",
            "d": w["challenge"],
            "stuck": "Önce ana görevi hatasız bitir, sonra bu yıldızlı görevi dene!",
            "svg": _svg_card("★ MEYDAN OKUMA", "Erken Bitirene Görev", w["challenge"], "#b45309", "#fef3c7", "⭐"),
        })

        STUDENT[skey] = {
            "title": f"Oturum {no} · {w['title']}",
            "intro": f"{w['aim']} Geçen haftadan bağlantı: {w['spiral_prev']}",
            "steps": st_steps,
        }
