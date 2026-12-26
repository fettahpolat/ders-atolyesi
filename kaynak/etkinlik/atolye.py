"""İşlem ve Algoritma Atölyesi (2. ve 3. sınıf): etkinlik kitapçığının bilgisayarda yapılan hâli. atolye_uret.py okur.
e(kod, ad, simge, görev...) bir etkinlik; görev türleri ve alanları js/ekran-motor.js ile js/ekran.js başında anlatılır.
Kart yazısı "🪥 Dişleri fırçala": ilk parça resim, kalanı yazı. Yönerge en çok 110 harf: öğrenci 7-9 yaşında."""
E = []
def e(kod, ad, simge, *g, rozet=None): E.append(dict(k=kod, o=int(kod.split('-')[0]), ad=ad, s=simge, g=list(g), **({'rozet': rozet} if rozet else {})))
def _g(t, y, k): return dict(t=t, y=y, **{a: b for a, b in k.items() if a == 'kay' or b not in (None, '', 0)})
def kart(s): return dict(p.split('=', 1) for p in s.split('|'))
OK = kart('r=➡️ Sağ|l=⬅️ Sol|u=⬆️ Yukarı|d=⬇️ Aşağı')
def yer(y, satir, kartlar, tepsi=None, **k):
    """satir: (etiket, 'a b _c _a/b _') ; _ boş yer, _c doğru kart, tek _ her kart olur. tepsi verilmezse her karttan sınırsız vardır."""
    r = []
    for s in satir:
        h = [({'c': x[1:].split('/')} if len(x) > 1 else {'c': 0}) if x[0] == '_' else x for x in s[1].split()]
        r.append(dict(b=s[0], h=h, **(s[2] if len(s) > 2 else {})))
    return _g('yer', y, dict(k=kart(kartlar) if isinstance(kartlar, str) else kartlar, r=r, tepsi=tepsi.split() if tepsi else None, **k))
def sirala_kart(y, kartlar, sira=None, fazla='', **k):
    """Adımları sıraya koy: kartlar doğru sırada yazılır, tepside karışır. sira: esnek yerler için '_a/b' dizisi."""
    d = kart(kartlar); a = [x for x in d if x not in fazla.split()]; s = sira or ' '.join('_' + x for x in a)
    return yer(y, [('', s)], d, ' '.join(karis(list(d))), bic='adim', **k)
def karis(l):  # hep aynı, ama doğru sıra olmayan bir karışım
    n = len(l); return [l[i] for i in sorted(range(n), key=lambda i: ((i * 7 + 3) % 11, i))]
def izgara(y, m, p, **k): return _g('izgara', y, dict(m=m, p=p.split(), **k))
def izle(y, m, yol, **k): return _g('izle', y, dict(m=m, yol=[[int(c) for c in a.split(',')] for a in yol.split()], **k))
def sec(y, *q, **k):
    """q: (soru, 'seçenek|*doğru seçenek|...')"""
    r = []
    for s in q:
        o = s[1].split('|'); d = [i for i, x in enumerate(o) if x[0] == '*']; assert len(d) == 1, s
        r.append(dict(m=s[0], o=[x.lstrip('*') for x in o], d=d[0], **({'r': s[2]} if len(s) > 2 else {})))
    return _g('sec', y, dict(q=r, **k))
def esle(y, *c, **k): return _g('esle', y, dict(a=[x[0] for x in c], b=[x[1] for x in c], **k))
def piksel(y, *kod, **k): return _g('piksel', y, dict(kod=list(kod), boy=k.pop('boy', len(kod)), **k))
def ciz(y, **k): return _g('ciz', y, k)
def form(y, *l, **k): return _g('form', y, dict(l=list(l), **k))
def yaz(ad, en=40, ornek='', bos=0): return {q: v for q, v in dict(ad=ad, en=en, or_=ornek, bos=bos).items() if v}
def secim(ad, s): return dict(ad=ad, o=s.split('|'))
def zincir(y, *z, **k): return _g('sayi', y, dict(z=[dict(ad=a, b=b, i=i.split(), bos=bos) for a, b, i, bos in z], **k))
def hesap(y, bas, *l, **k): return _g('sayi', y, dict(bas=bas, l=[dict(m=a, d=list(d)) for a, *d in l], **k))
def kabarcik(y, *l, **k): return _g('sirala', y, dict(l=[dict(s=a, a=b, d=d) for a, b, d in l], **k))
def agac(y, a, *kk, **k): return _g('agac', y, dict(a=a, k=[dict(a=x, y=c) for x, c in kk], **k))
def zar(y, tur, **k): return _g('zar', y, dict(tur=tur, **k))
def harita(y, en, boy, du, od, enaz, **k): return _g('harita', y, dict(en=en, boy=boy, du=du, od=od, enaz=enaz, **k))
TAS = {'#': '🧱'}; Y4 = 'r d l u'

# ------------------------------------------------------------------ 1. dönem
DIS = '1=🚰 Fırçayı ıslat|2=🧴 Macun sür|3=🪥 Dişlerini fırçala|4=💧 Ağzını çalkala|5=✨ Fırçayı temizle'
e('1-1', 'Günlük Yaşam Algoritmaları', '🪥',
  sirala_kart('Diş fırçalama adımlarını doğru sıraya koy.', DIS, '_1/2 _1/2 _3 _4 _5', ip='Fırça ağzına girmeden önce ne hazırlanır?', s='Bu bir algoritma: işi bitiren sıralı adımlar.'),
  sirala_kart('Sandviç yapma adımlarını doğru sıraya koy.', '1=🍞 Ekmeği dilimle|2=🧈 Tereyağı sür|3=🧀 Malzemeyi ekle|4=🥪 Ekmeği kapat|5=😋 Afiyetle ye', ip='Ekmek kapanınca içine bir şey koyamazsın.'),
  sec('Sıra bozulursa ne olur? Düşün ve seç.',
      ('🥪 Önce ekmeği kapatırsan ne olur?', '*🧀 Malzeme dışarıda kalır|😋 Sandviç daha hızlı olur|🍞 Hiçbir şey değişmez'),
      ('🧴 Macun sürmeden fırçalarsan ne olur?', '✨ Dişler daha temiz olur|*🦷 Dişler tam temizlenmez|💧 Fırça ıslanır'),
      ('📋 Algoritma nedir?', '🤖 Bir robotun adı|*👣 Bir işin sıralı adımları|🎮 Bir oyun'), s='Adımlar kadar sıraları da önemli.'))
e('1-2', 'İnsan Robot', '🤖',
  sirala_kart('Robot tahtaya çizgi çekecek. Komutlarını sıraya koy.', '1=🤖 Robotu başlat|2=🎒 Çantaya yürü ve dur|3=🦾 Kolunu çantaya uzat|4=✏️ Çantayı aç, kalemi al|5=🔓 Kalemin kapağını aç|6=🚶 Tahtaya yürü|7=🖍️ Düz çizgi çek',
              '_1 _2 _3 _4 _5/6 _5/6 _7', ip='Önce robot çalışmalı. Kalem çantanın içinde.', s='Robot yalnız söyleneni yapar. Hepsini söyledin!'),
  sec('Bir komutu unuttuk. Robot ne yapar?',
      ('🔓 “Kapağı aç” demeyi unuttuk.', '✏️ Robot kapağı kendisi açar|*🖍️ Kapalı kalemle çizmeye çalışır|🎒 Çantaya geri döner'),
      ('🚶 “Tahtaya yürü” demeyi unuttuk.', '*🎒 Çantanın yanında havaya çizer|🖍️ Yine de tahtaya çizer|🤖 Bize sorar'),
      ('🤖 Robot neden kendisi düzeltmedi?', '😴 Uykusu vardı|*📋 Yalnız söylenen adımı yapar|😡 Bize kızdı')),
  ciz('Robot bir komutu unutunca oluşan komik hatayı çiz.', yaz='Robot neyi unuttu?'))

M_SARJ = ['S..#', '##..', '..#.', '#..G']
e('2-1', 'Robotu Şarja Götür', '🔋',
  sec('Robot belirsiz sözü anlamaz. Net olan komutu seç.',
      ('Robot sağa gitsin.', 'Git|*2 adım sağa git|Biraz ilerle'), ('Robot dönsün.', 'Dön|Öbür tarafa bak|*Sola dön'),
      ('Robot kapıya varsın. Kapı 3 adım ileride.', '*3 adım ileri git|Kapıya kadar yürü işte|Hızlıca yürü'), s='Net komutta yön ve sayı vardır.'),
  izgara('Robotu şarj aletine götür. Kartları sıraya diz, sonra çalıştır.', M_SARJ, '2r r d 2d 3l', b='🤖', h='🔋', enc=6, ip='Önce sağa git. Duvara çarpmadan aşağı in.', s='Bip-Bop şarj oluyor!'),
  izgara('Şarj aleti yer değiştirdi. Yeni yolu bul.', ['S.#.G', '#..#.', '.#...', '...#.'], '2r r d 2d 2u u', b='🤖', h='🔋', enc=8, ip='Aşağı, sağa, aşağı in. Sonra sağdan yukarı çık.'),
  sec('Hatalı komutu düzelt.', ('“İlerle” komutunda ne eksik?', '🎨 Renk|*🔢 Kaç adım olduğu|🎵 Ses'), ('“Dön” komutunda ne eksik?', '*🧭 Hangi yöne olduğu|⏰ Saat kaç olduğu|🔋 Pil')))
DON = 'F L R'
e('2-2', 'Parkurda Robotlar', '🪑',
  esle('Sınıf oyununun dokunma komutlarını eşleştir.', ('👉 Sağ omuza dokun', '↪️ Sağa dön'), ('👈 Sol omuza dokun', '↩️ Sola dön'), ('✋ Sırta dokun', '👣 1 adım ileri git'), ('🙌 İki omuza dokun', '🛑 Dur')),
  izgara('Robot okun gösterdiği yere bakar. Sandalyeye götür.', ['..G', '.#.', 'S..'], DON, yon='u', b='🤖', h='🪑', enc=8, ip='İki kez ileri git. Köşede sağa dön.', s='Dönmek yer değiştirmez, yalnız yönü değiştirir.'),
  izgara('Bu kez sola dönmen gerekecek.', ['G..', '#.#', '..S'], DON, yon='l', b='🤖', h='🪑', enc=9, du={'#': '📦'}, ip='Robot sola bakıyor. 1 adım gidince sağa dön.'),
  izgara('Büyük parkur! Engellere çarpmadan sandalyeye ulaş.', ['.#.G.', '..#..', '#...#', '.#...', 'S..#.'], DON, yon='r', b='🤖', h='🪑', enc=14, du={'#': '📦'}, ip='İki adım ileri git, sola dön, yine iki adım.', s='Harika programcı!'))

e('3-1', 'Yön Kartları ile Harita', '🥕',
  esle('Oku yön adıyla eşleştir.', ('⬆️', 'Yukarı'), ('⬇️', 'Aşağı'), ('➡️', 'Sağa'), ('⬅️', 'Sola')),
  izgara('Tavşanı havuca götür. Her ok 1 kare.', ['S..', '#..', '..G'], Y4, b='🐰', h='🥕', enc=8, ip='Önce sağa git.'),
  izgara('Kayalar yolu kapattı. Tavşana yol bul.', M_SARJ, Y4, b='🐰', h='🥕', enc=10, du={'#': '🪨'}, ip='Sağ, sağ, aşağı diye başla.', s='6 adımda havuca ulaştın!'),
  izgara('Tavşan eve dönüyor. Bu kez sola ve yukarı da gerekir.', ['G..#', '#.#.', '....', '.#.S'], Y4, b='🐰', h='🏡', enc=10, du={'#': '🪨'}, ip='Önce yukarı çık, sonra sola git.'))
e('3-2', 'Ok Dansı', '💃',
  esle('Her ok bir dans hareketi. Eşleştir.', ('⬆️', '👟 Öne 1 büyük adım'), ('⬇️', '🔙 Geriye 1 adım'), ('➡️', '🔄 Sağa 1 tur dön'), ('⬅️', '👈 Sola 1 yan adım')),
  yer('Okları dansa çevir. Her okun altına hareketini koy.', [('Oklar', 'u u r d l'), ('Dans', '_a _a _c _b _e')], dict(OK, **kart('a=👟 Öne adım|b=🔙 Geriye adım|c=🔄 Tur dön|e=👈 Yan adım')), cal=1, ip='⬆️ öne adım demekti.'),
  yer('Şimdi tersi: dansı oklara çevir.', [('Dans', 'e e c a b a'), ('Oklar', '_l _l _r _u _d _u')], dict(OK, **kart('a=👟 Öne adım|b=🔙 Geriye adım|c=🔄 Tur dön|e=👈 Yan adım')), cal=1),
  ciz('“İki elini kaldır ve zıpla” hareketi için kendi simgeni çiz.', yaz='Simgenin adı'))

DK = {'#': '📦', 'k': '🐕'}
e('4-1', 'Kedi ve Mama', '🐱',
  izle('Kodu sırayla oku. Kedinin geçtiği karelere dokun.', ['....k', '.#.G.', '...#.', '..#k.', 'S#...'], '3,0 2,0 2,1 2,2 1,2 1,3', kod='u u r r u r'.split(), b='🐱', h='🥣', du=DK, ip='Her ok tam 1 kare.', s='Kodu bilgisayar gibi okudun.'),
  izle('Bu kod daha uzun. Dikkatle izle.', ['....k', '.#.G.', '...#.', '...k.', 'S#..#'], '3,0 2,0 2,1 3,1 3,2 2,2 1,2 1,3', kod='u u r d r u u r'.split(), b='🐱', h='🥣', du=DK),
  sec('Yolculuğu düşün.', ('Son kodda kaç ok vardı?', '6|*8|10'), ('Bir ok kaç kare götürür?', '*1 kare|2 kare|İstediği kadar'), ('Kedi hiç engele çarptı mı?', 'Evet|*Hayır')),
  izgara('Şimdi kodu sen yaz. Köpeklerden kaç, mamaya ulaş.', ['..k.G', '.#...', '...k.', '#.#..', 'S..k.'], Y4, b='🐱', h='🥣', du=DK, enc=12, ip='Sağa bir adım at, sonra yukarı çık.'))
e('4-2', 'Labirent Yolculuğu', '🧭',
  izgara('Kolay: Kediyi mamaya en az okla ulaştır.', ['S.#.', '#..#', '.#..', '..#G'], Y4, b='🐱', h='🥣', enc=12, iyi=6, ip='Sağ, aşağı, sağ, aşağı… Bir kural görüyor musun?'),
  izgara('Orta: Roketi gezegene en az okla ulaştır.', ['S.#..', '#..#.', '.#...', '...#.', '##..G'], Y4, b='🚀', h='🪐', enc=14, iyi=8, ip='Ortadaki boş kareye kadar basamak basamak in.'),
  izgara('Zor: Robotu şarj aletine en az okla ulaştır.', ['S.#...', '#.###.', '......', '.##.#.', '#..#..', '..#..G'], Y4, b='🤖', h='⚡', enc=16, iyi=10, ip='Önce üçüncü satıra in, sonra sağa git.', s='Üç labirenti de en kısa yoldan geçtin!'))

e('5-1', 'En Kısa Yol Arayışı', '🏁',
  izgara('Roketi hedefe götür. Hangi yoldan gidersen git.', ['S...', '##..', '....', '...G'], Y4, b='🚀', h='🎯', enc=14, du={'#': '🚧'}),
  izgara('Aynı yer. Bu kez en az okla git.', ['S...', '##..', '....', '...G'], Y4, b='🚀', h='🎯', enc=14, iyi=6, du={'#': '🚧'}, ip='Geri dönmeden git: yalnız sağ ve aşağı.', s='En az komutlu kod, en verimli koddur.'),
  izgara('Bu kodda gereksiz oklar var. Fazlaları sil, 6 ok kalsın.', ['S...', '.##.', '....', '...G'], Y4, b='🚀', h='🎯', enc=14, iyi=6, hz='r r l r r d u d d d'.split(), du={'#': '🚧'}, ip='Yan yana ➡️⬅️ ya da ⬇️⬆️ birbirini boşa çıkarır.'),
  sec('En iyi derleyici kim?', ('Ada 8 ok, Efe 6 ok kullandı. İkisi de vardı.', 'Ada’nın kodu daha verimli|*Efe’nin kodu daha verimli|İkisi aynı'), ('Verimli kod ne demek?', 'Hızlı koşan kod|*Aynı işi az komutla yapan kod|Uzun kod'), ('Hangi ikili boşa gider?', '➡️ ➡️|*⬆️ ⬇️|➡️ ⬇️')))
e('5-2', 'Hatalı Yönleri Düzelt', '🩹',
  izgara('Hazine sağda ama 2 ok yanlış. Yanlış karta dokun, doğrusunu seç.', ['S....G'], Y4, b='🧒', h='💎', hz='r d r u r'.split(), kilit=1, ip='Karakter hep aynı yöne gitmeli.'),
  izgara('Burada 1 ok yanlış. Bul ve düzelt.', ['S.#', '#.#', '#.G'], Y4, b='🧒', h='💎', hz='r d d l'.split(), kilit=1, ip='Çalıştır’a bas, nerede çarptığına bak.'),
  izgara('Burada 2 ok yanlış.', ['S..#', '.#..', '...#', '#..G'], Y4, b='🧒', h='💎', hz='d d r r u l'.split(), kilit=1, ip='Son iki karta bak.', s='Önce doğru çalışsın, sonra kısalsın.'))

DED = ['S...', '.##.', '....', '...G']
e('6-1', 'Dedektif ve Bozuk Robot', '🔍',
  izgara('Robotun kodunda 1 hata var. Çalıştır, izle, yanlış kartı değiştir.', DED, Y4, b='🤖', h='🎯', hz='r r d d d d'.split(), kilit=1, du={'#': '🚧'}, ip='Robot 3. adımda engele çarpıyor.', s='Hatayı bulup düzeltmeye hata ayıklama (debugging) denir.'),
  sec('Dedektif raporunu doldur.', ('Robot hangi adımda hata yaptı?', '1. adım|*3. adım|6. adım'), ('3. adımda aşağı inince ne oldu?', '🎯 Hedefe vardı|*🚧 Engele çarptı|🤖 Durup bekledi'), ('Doğru komut neydi?', '*➡️ Sağ|⬅️ Sol|⬆️ Yukarı'), ('Koddaki hataya ne denir?', '*🐛 Bug|🎈 Balon|🔋 Pil')),
  izgara('Yeni dosya! Bu kodda da 1 hata var.', ['..#G', '.#..', '...#', 'S#..'], Y4, b='🤖', h='🎯', hz='u r r u u u'.split(), kilit=1, du={'#': '🚧'}, ip='Çarptığı yerde yön değişmeli.'))
e('6-2', 'Kırmızı Kalem', '🖍️',
  izgara('Kodu çalıştır. Yanlış oku bul ve değiştir.', ['S.#G', '#...', '..#.'], Y4, b='🐞', h='🌸', hz='r d r l u'.split(), kilit=1, ip='4. karta bak.'),
  izgara('Bu kodda 2 hata var.', ['..#..', 'S..#G', '#....', '..#..'], Y4, b='🐞', h='🌸', hz='r d d r l u'.split(), kilit=1, du={'#': '🪨'}, ip='İlk hata başlarda. 2. karta bak.'),
  sec('Hata yapınca ne yaparız?', ('Program çalışmadı. İlk iş ne?', '😢 Vazgeçerim|*🔍 Adım adım izlerim|🗑️ Hepsini silerim'), ('Hata aramak neye benzer?', '*🧩 Bulmaca çözmeye|😴 Uyumaya|🍽️ Yemek yemeye'), ('Hata yapmak…', '⛔ yasaktır|*🌱 öğrenmenin parçasıdır|😡 ayıptır')))

e('7-1', 'Gizli Roket Resmi', '🚀',
  piksel('Kodu oku, kareleri boya. 1B: 1 beyaz, 3S: 3 siyah.', '5B', '1B3S1B', '1B1S1B1S1B', '1B3S1B', '5B', en=5, renk='BS', ip='Soldan sağa git. Beyazları boş bırak.'),
  piksel('Büyük resim! Satır satır boya. K: kırmızı.', '4B2S4B', '3B4S3B', '2B6S2B', '2B6S2B', '2B6S2B', '1B8S1B', '1S2B4S2B1S', '1S8B1S', '3B4K3B', '4B2K4B', en=10, renk='BSK', ip='Her satır tam 10 kare. Basılı tutup sürükleyerek de boyarsın.', s='Gizli resim bir roketti!'),
  sec('Kodda küçük bir hata olsa ne olur?', ('3. satırda 6S yerine 5S yazılsa?', '*Resim o satırda bozulur|Hiçbir şey olmaz|Resim renklenir'), ('Piksel nedir?', '*Ekrandaki küçük renkli kare|Bir oyun adı|Fırça türü')))
e('7-2', 'Canlı Piksel Tablosu', '🖼️',
  piksel('6x6 tabloyu koda göre boya.', '1B1S2B1S1B', '2S2B2S', '6S', '1B4S1B', '2B2S2B', '6B', en=6, renk='BS'),
  sec('Tabloya bak ve cevapla.', ('Hangi resim çıktı?', '⭐ Yıldız|*❤️ Kalp|🏠 Ev'), ('Kaç siyah kare boyadın?', '12|*18|36'), ('Resim daha düzgün görünsün diye ne yaparız?', '*Daha çok, daha küçük kare kullanırız|Kareleri büyütürüz|Ekranı kapatırız')),
  piksel('Kendi piksel resmini yap. Kodu yanında kendiliğinden yazılır.', en=8, boy=8, renk='BSKMYT', serbest=10, s='Resmin bir koda dönüştü.'))

HAZ = ['S~P~A', '~h~v~', 'k~T~N', '~t~U~', 'c~~~G']; HE = {'~': '🌊', 'P': '🦜', 'A': '🏝️', 'h': '🗿', 'v': '🌋', 'k': '📜', 'T': '🌴', 'N': '🗝️', 't': '🪨', 'U': '🧭', 'c': '⛺'}
e('8-1', 'Kodla ve Hazineyi Bul', '🏴‍☠️',
  izle('Korsanı izle. Her komuttan sonra vardığı kareye dokun.', HAZ, '0,2 2,2 2,4 3,3 4,4', kod=['2 ➡️', '2 ⬇️', '2 ➡️', '1 ⬇️ 1 ⬅️', '1 ➡️ 1 ⬇️'], du={}, e=HE, b='🏴‍☠️', h='💎', koor=1, ip='İlk komut: 2 kare sağa. Hangi resme geldin?', s='Hazine bulundu!'),
  yer('Yolda bulduğun resimleri sırayla diz.', [('', '_a _b _c _d _e')], 'a=🦜 Papağan|b=🌴 Palmiye|c=🗝️ Anahtar|d=🧭 Pusula|e=💎 Hazine|f=🌋 Yanardağ', 'c f a e b d'),
  izgara('Kendi rotanı yaz. Yanardağ ve kayalardan kaç.', ['S..#.', '.#..#', '...#.', '#....', '.#..G'], Y4, b='🏴‍☠️', h='💎', enc=14, iyi=8, du={'#': '🌋'}, ip='Başlangıçtan aşağı inmeyi dene.'),
  sec('Neler öğrendik?', ('En verimli kod hangisi?', '*En az komutla varan|En uzun olan|En renkli olan'), ('🐛 Bug ne demek?', '*Koddaki hata|Hızlı kod|Ok işareti'), ('Izgarada 1 ok kaç kare?', '*1|3|5'), s='Kodlama rozetini hak ettin!'), rozet='Kodlama Rozeti')
e('8-2', 'Algoritma Şenliği', '🚩',
  harita('Kendi parkurunu kur. En az 3 engel koy.', 4, 4, {'#': '🚧', 'x': '🧱'}, {}, [3, 0], b='🤖', h='🏆', ip='Önce resmi seç, sonra kareye dokun.'),
  izgara('Parkurunu en az okla çöz.', None, Y4, kay=0, b='🤖', h='🏆', enc=14),
  sec('Şenlik bitti. Parkurunu bir arkadaşına çözdür.', ('Arkadaşın engele çarparsa ne yapar?', '*Hatalı oku bulup değiştirir|Engeli yok sayar|Oyunu bırakır'), ('İki çözüm de doğruysa hangisi verimli?', '*Az oklu olan|Çok oklu olan|Mavi olan')))

SEK = 'r=🔴|b=🔵|k=🟩|u=🔺|y=⭐|yu=⬆️|sa=➡️|as=⬇️|so=⬅️|g=☀️|n=🌙|i=🌸|z=❄️'
def orn(*k): d = kart(SEK); return {q: d[q] for q in k}
e('9-1', 'Eksik Diziyi Tamamla', '🧩',
  yer('Örüntüye bak, boş yerleri tamamla.', [('1', 'r b r b _r b r _b'), ('2', 'k u k _u k u _k u')], orn('r', 'b', 'k', 'u'), ip='Baştan sesli söyle: kırmızı, mavi, kırmızı, mavi…'),
  yer('Bunlar biraz daha zor.', [('3', 'y r k y _r k y _r _k'), ('4', 'yu sa as _so yu _sa as so')], orn('y', 'r', 'k', 'yu', 'sa', 'as', 'so'), ip='Tekrar eden parça 3 ya da 4 resim.'),
  yer('Doğada da örüntü var.', [('Gün', 'g n g _n _g n'), ('Çiçek', 'i i z i _i _z i i _z')], orn('g', 'n', 'i', 'z')),
  sec('Tekrar eden parça hangisi?', ('🔴 🔵 🔴 🔵 🔴 🔵', '*🔴 🔵|🔴 🔵 🔴|🔵 🔵'), ('⭐ 🔴 🟩 ⭐ 🔴 🟩', '⭐ 🔴|*⭐ 🔴 🟩|🟩 ⭐'), ('👏 👏 🦶 👏 👏 🦶', '👏 🦶|👏 👏|*👏 👏 🦶'), s='Kuralı bulan, dizinin devamını bilir.'))
RIT = 'a=👏 Alkış|v=🦶 Ayak vur|d=🖐️ Dize vur|s=🫰 Parmak şıklat'
e('9-2', 'Ses ve Hareket Deseni', '🎵',
  yer('Öğretmenin ritmini tamamla: alkış, alkış, ayak.', [('1. tekrar', 'a a v'), ('2. tekrar', 'a _a _v'), ('3. tekrar', '_a _a _v')], RIT, cal=1, ip='Her satır birinci satırın aynısı.', s='Dinle’ye bas ve sınıfça çal!'),
  yer('Kendi ikili desenini yap. İlk iki kart hep tekrar etsin.', [('', '_ _ _ _ _ _', {'per': 2})], RIT, cal=1, ip='3. kart 1. kartla, 4. kart 2. kartla aynı olur.'),
  yer('Şimdi üçlü desen: üç kart tekrar etsin.', [('', '_ _ _ _ _ _', {'per': 3})], RIT, cal=1, ip='4. kart 1. kartla aynı olur.'))

DON1 = 'a=🔄 5x ➡️|b=🔄 3x ⬆️|c=🔄 3x (➡️⬆️)|d=🔄 2x (⬆️➡️⬇️)|e=🔄 4x (➡️➡️)|f=🔄 4x ➡️|g=🔄 2x (➡️⬆️)|h=🔄 3x ⬇️'
e('10-1', 'Döngü Sıkıştırma', '🗜️',
  esle('Uzun kodu kısa koduyla eşleştir.', ('➡️ ➡️ ➡️ ➡️', '🔄 4x ➡️'), ('⬆️ ⬆️ ⬆️', '🔄 3x ⬆️'), ('➡️ ➡️ ➡️ ➡️ ➡️', '🔄 5x ➡️'), ('⬇️ ⬇️', '🔄 2x ⬇️'), ip='Okları say. Kaç tane varsa o kadar x.', s='4x: dört kez tekrar et demek.'),
  esle('Burada grup tekrar ediyor.', ('➡️⬆️ ➡️⬆️ ➡️⬆️', '🔄 3x (➡️⬆️)'), ('⬆️➡️⬇️ ⬆️➡️⬇️', '🔄 2x (⬆️➡️⬇️)'), ('➡️➡️ ➡️➡️ ➡️➡️ ➡️➡️', '🔄 4x (➡️➡️)'), ('➡️⬆️ ➡️⬆️', '🔄 2x (➡️⬆️)'), ip='Önce tekrar eden grubu bul, sonra say.'),
  izgara('Hedefe yalnız 2 kartla ulaş.', ['S.....', '#####.', '.....G'], '5r 2d 3r r d', b='🤖', h='🎯', enc=8, iyi=2, ip='Sağa 5 kare var.', s='7 ok yerine 2 kart!'),
  izgara('Merdiven çık! Tek kart yeter.', ['##.G', '#..#', '..#.', 'S#..'], '3(ru) 3(ur) r u 2(ur)', b='🧒', h='🚩', enc=6, iyi=1, ip='İlk adım yukarı. Hangi grup yukarı ile başlıyor?'))
HAR = 'z=🦘 Zıpla|a=👏 Alkışla|d=🌀 Dön|v=🦶 Ayak vur'
e('10-2', 'Döngü Çemberi', '🔁',
  yer('Döngüyü aç: hareketi söylenen sayı kadar koy.', [('3x 🦘', 'z _z _z'), ('2x 👏', '_a _a'), ('4x 🌀', '_d _d _d _d')], HAR, cal=1),
  yer('Döngüde iki hareket olunca ikisi birlikte tekrar eder.', [('2x (🦘👏)', '_z _a _z _a'), ('3x (👏🦶)', '_a _v _a _v _a _v')], HAR, cal=1, ip='Önce parantezin içini yap, sonra başa dön.'),
  sec('Döngü ne işe yarar?', ('“3x Zıpla” yazınca kaç kez zıplarsın?', '1|*3|6'), ('Döngü kartı kod yazmayı…', '*✅ kolaylaştırır|❌ zorlaştırır'), ('2x (🦘👏👏) kaç hareket eder?', '3|5|*6')))

DANS = 'a=👏 El çırp|v=🦶 Ayak vur|k=🙋 Eller yukarı|d=🔄 Etrafında dön|z=🤸 Zıpla|l=👈 Sola adım|r=👉 Sağa adım|o=🙆 Omuz salla'
e('11-1', 'Kendi Dans Kodum', '🕺',
  yer('4 hareket seç. Dansın 3 kez tekrar edecek.', [('3x', '_ _ _ _')], DANS, cal=3, s='Dansını oynat ve arkadaşlarına göster.'),
  yer('Kare dansı: döngüyü aç.', [('2x (👏👏🦶)', '_a _a _v _a _a _v'), ('2x (👉👈🙆)', '_r _l _o _r _l _o')], DANS, cal=1),
  sec('Dans kodunu hesapla.', ('3x (👏 🦶 🙋 🔄) toplam kaç hareket?', '4|7|*12'), ('Dansın kodunu kısaltan nedir?', '*Döngü|Alkış|Müzik')),
  form('Dansına bir ad ver.', yaz('Dansımın adı', 30, 'Zıpzıp Dansı'), secim('En sevdiğim hareket', '👏 El çırp|🦶 Ayak vur|🤸 Zıpla|🔄 Dön')))
RD = 'r=👉 Sağa adım|l=👈 Sola adım|a=👏 Alkış|e=🙇 Eğil|z=🚀 Zıpla|d=🔄 Dön'
e('11-2', 'Robot Dansı', '🤖',
  yer('Kod: 2x (Sağa, Sola), 3x Alkış, 1x Eğil. Kartları sırayla diz.', [('', '_r _l _r _l _a _a _a _e')], RD, cal=1, ip='Önce sağa, sola. Sonra yine sağa, sola.', s='Oynat’a bas, robotla birlikte dans et!'),
  sec('Robot kodlayıcı soruları.', ('Kaç kez alkış yaptın?', '1|2|*3'), ('Dansta toplam kaç hareket var?', '6|*8|10'), ('Eğilme kaç kez tekrar etti?', '*1|2|3')),
  esle('Dansı koduyla eşleştir.', ('👏 👏 👏 🙇', '3x 👏, 1x 🙇'), ('👉 👈 👉 👈', '2x (👉👈)'), ('🚀 🚀 🔄 🔄', '2x 🚀, 2x 🔄'), ('👏 🙇 👏 🙇', '2x (👏🙇)')))

e('12-1', 'Labirentten Çıkış Kodu', '🧀',
  izgara('Fareyi 3 döngü kartıyla peynire ulaştır.', ['S.....', '#####.', '#G....'], '5r 4r 2d 4l 3l', b='🐭', h='🧀', enc=6, iyi=3, ip='Kareleri say: sağa 5, aşağı 2.'),
  izgara('Bu labirentte 4 kart yeter.', ['S...#.', '###.#.', 'G##...', '.....#'], '3r 3d 3l u d r', b='🐭', h='🧀', enc=9, iyi=4, ip='Sona doğru bir kez yukarı çıkman gerekir.'),
  izgara('Zikzak yol. 2 kartla ulaşabilir misin?', ['S.###', '#..##', '##..#', '###.G'], '4(rd) 3(rd) 3(dr) r d', b='🐭', h='🧀', enc=8, iyi=2, ip='3 basamaktan sonra bir adım daha var.', s='Döngü, uzun yolu iki karta sığdırdı.'))
e('12-2', 'Döngü Matı', '🟦',
  izgara('Hedef 5 kare yukarıda. Tek kart kullan.', ['.G.', '...', '...', '...', '...', '.S.'], '5u 3u u 5r', b='🧒', h='🏁', enc=6, iyi=1),
  izgara('Köşeli mat: önce sağa, sonra aşağı.', ['S...', '##..', '...G'], '3r 2d 4l 2r d', b='🧒', h='🏁', enc=6, iyi=2),
  sec('Say ve karşılaştır.', ('5x ⬆️ yerine tek ok kullansan kaç kart gerekir?', '1|3|*5'), ('Döngü bize ne kazandırır?', '*Daha az kart ve zaman|Daha uzun kod|Daha çok hata'), ('3x ➡️ ve 2x ⬇️ toplam kaç adım?', '*5|6|2')))

SAYR = '1r 2r 3r 4r 5r'
e('13-1', 'Hatalı Döngüyü Düzelt', '🛠️',
  izgara('Tavşan yolda kaldı. Döngünün sayısını düzelt.', ['S...G'], SAYR, b='🐰', h='🥕', hz=['2r'], kilit=1, ip='Tavşandan havuca kadar kareleri say.'),
  izgara('Arı çiçeği geçip duvara çarptı. Sayıyı düzelt.', ['S#', '.#', 'G#', '.#', '##'], '1d 2d 3d 4d', b='🐝', h='🌸', hz=['4d'], kilit=1),
  izgara('Robot şarja varamadı. İki döngüden biri yanlış.', ['S..#', '##.#', '##G#'], '1r 2r 3r 1d 2d 3d', b='🤖', h='🔋', hz=['2r', '1d'], kilit=1),
  izgara('Dört döngü var, birinin sayısı yanlış.', ['S..##.', '##.##G', '##....'], '1r 2r 3r 4r 1d 2d 1u 2u', b='🤖', h='🔋', hz=['2r', '1d', '3r', '1u'], kilit=1, ip='Robot nerede çarptı? Ondan önceki karta bak.'))
e('13-2', 'Taşma Oyunu', '💥',
  izgara('Hedef 3 kare ötede ama kod 4 adım. Düzelt.', ['S..G#'], '1r 2r 3r 5r 4l', b='🤖', h='🎯', hz=['4r'], kilit=1),
  izgara('Robot hedefte duramadı. Düzelt.', ['S.G.#'], '1r 2r 3r 5r 2d', b='🤖', h='🎯', hz=['4r'], kilit=1, s='Hedefi geçmeye taşma hatası denir.'),
  sec('Robot tamircisi soruları.', ('4x ➡️ kodunu 3x yaptık. Kaç adım azalttık?', '*1|3|4'), ('Hataları bulup düzeltmeye ne denir?', 'Döngü|*Hata ayıklama|Piksel'), ('🔄 “Hep tekrar et: Zıpla” dersek ne olur?', '1 kez zıplar|10 kez zıplar|*Hiç durmaz'), ('Hiç bitmeyen döngünün adı nedir?', '*Sonsuz döngü|Kısa döngü|Boş döngü')))

e('14-1', 'Çizgiye Kadar Git', '🚗',
  esle('Kuralı doğru yolculukla eşleştir.', ('🚗 Kırmızı çizgiye kadar ➡️', 'Araba sağa gider, 🔴 görünce durur'), ('🚀 Mavi çizgiye kadar ⬇️', 'Roket iner, 🔵 görünce durur'), ('🐱 Balığa kadar ⬆️', 'Kedi çıkar, 🐟 görünce durur')),
  izgara('Araba kırmızı çizgide dursun. Tek kart kullan.', ['S....G..'], '~Gr 3r 7r r', b='🚗', h='🔴', enc=4, iyi=1, ad={'~Gr': '🔴 görene kadar ➡️'}, ip='Kareleri saymana gerek yok.', s='Sayı bilmesen de olur: koşul gerçekleşince durur.'),
  izgara('Kedi yeşile kadar sağa, sonra balığa kadar yukarı gitsin.', ['....G', '.....', '.....', 'S...K'], '~Kr ~Gu ~Gr 2u', b='🐱', h='🐟', e={'K': '🟢'}, enc=5, iyi=2, ad={'~Kr': '🟢 görene kadar ➡️', '~Gu': '🐟 görene kadar ⬆️', '~Gr': '🐟 görene kadar ➡️'}),
  sec('Kaç kez olduğunu biliyor muyuz?', ('🍎 “Kutu dolana kadar elma koy”', '5 kez|*Bilmiyoruz, kutu dolunca durur|Hiç'), ('👏 “4 kez alkışla”', '*Sayısı belli|Sayısı belli değil'), ('🌙 “Uykun gelene kadar oku”', 'Sayısı belli|*Uyku gelince biter')))
e('14-2', 'Duvar Görünce Dur', '🛑',
  izgara('Aynı program iki koridorda da çalışmalı. Tek kart seç.', [['S..G#'], ['S.....G#']], '!r 3r 6r r', b='🤖', h='🛑', enc=4, iyi=1, ad={'!r': '🧱 görene kadar ➡️'}, ip='Sayılı kart yalnız bir koridorda doğru olur.', s='Sensörlü robot her koridorda durur.'),
  izgara('Robot duvara kadar git, sonra dön. İki odada da çalışsın.', [['S..#', '##.#', '##G#', '####'], ['S....#', '####.#', '####G#', '######']], '!r !d 2r 2d', b='🤖', h='🛑', enc=5, iyi=2, ad={'!r': '🧱 görene kadar ➡️', '!d': '🧱 görene kadar ⬇️'}),
  sec('Akıllı robot soruları.', ('Robot engeli hangi parçasıyla anlar?', '🔋 Pil|*📡 Mesafe sensörü|🛞 Tekerlek'), ('Gözün kapalıyken duvarı neyle anlarsın?', '*✋ Elimle|👃 Burnumla|👂 Saçımla'), ('“Duvara kadar yürü” hangi döngü?', 'Sayılı döngü|*Koşullu döngü')))

MUZ = 'a=👏 Alkış|m=🖐️ Masaya vur|s=🤏 Şıklat|v=🦶 Ayak vur'
e('15-1', 'Ritim Döngüleri', '🥁',
  yer('Döngüyü aç, sonra çal.', [('2x (🖐️👏)', '_m _a _m _a')], MUZ, cal=1),
  yer('Üç vuruşlu ritim.', [('2x (🦶🖐️👏)', '_v _m _a _v _m _a')], MUZ, cal=1),
  yer('Dört vuruşlu ritim.', [('2x (🖐️🤏👏🤏)', '_m _s _a _s _m _s _a _s')], MUZ, cal=1),
  yer('Kendi ritmini yaz. Çal deyince 2 kez çalar.', [('2x', '_ _ _ _')], MUZ, cal=2, s='Ritmini bir arkadaşına çözdür.'))
KUT = 'a=👏 El çırp|s=🖐️ Sıraya vur|m=👊 Masaya vur|x=🤫 Sessiz'
e('15-2', 'Müzik Kutusu', '🎶',
  yer('Orkestranı kur: 4 hareket seç, 2 kez çalsın.', [('2x', '_ _ _ _')], KUT, cal=2),
  yer('Hızlı ritim: 3 hareket seç, 4 kez çalsın.', [('4x', '_ _ _')], KUT, cal=4),
  sec('Müzik kutusu soruları.', ('3x (👏👊) kaç ses çıkarır?', '3|5|*6'), ('4x (👏👊🤫) içinde kaç sessizlik var?', '1|*4|12'), ('Tekrar eden komuta ne denir?', '*Döngü|Hata|Piksel')))

HAY = 'k=🐶 Köpek|c=🐱 Kedi|t=🐰 Tavşan|e=🍎 Elma|m=🍌 Muz|y=⭐ Yıldız|b=🎈 Balon'
e('16-1', 'Karmaşık Döngü Bulmacası', '🧠',
  yer('Kod: 2x (🐶🐱) + 1x 🐰', [('', '_k _c _k _c _t')], HAY, ip='Önce köpek kedi iki kez, en sonda bir tavşan.'),
  yer('Kod: 3x 🍎 + 2x 🍌', [('', '_e _e _e _m _m')], HAY),
  yer('Kod: 2x (⭐🎈⭐)', [('', '_y _b _y _y _b _y')], HAY, ip='Grubun sonu ve başı yıldız: iki yıldız yan yana gelir.'),
  yer('Bu kez kodu sen bul.', [('🐶🐱🐶🐱', '_p'), ('🍎🍎🍎🍌', '_q'), ('⭐🎈⭐🎈⭐🎈', '_r')], 'p=2x (🐶🐱)|q=3x 🍎 + 1x 🍌|r=3x (⭐🎈)|s=2x (⭐🎈)|t=4x 🍎', gen=1))
e('16-2', 'Bardak Kule', '🥤',
  yer('Kule için her kata bir döngü kartı koy. En altta 4 bardak var.', [('🥤', '_a'), ('🥤🥤', '_b'), ('🥤🥤🥤', '_c'), ('🥤🥤🥤🥤', '_d')], 'a=1x 🥤|b=2x 🥤|c=3x 🥤|d=4x 🥤|f=5x 🥤', gen=1),
  sirala_kart('Kule yapma algoritmasını sırala.', '1=🥤 4x: alta yan yana bardak koy|2=⬆️ 3x: ikinci kata bardak koy|3=🥤 2x: üçüncü kata bardak koy|4=⭐ 1x: en üste bardak koy', ip='Kule aşağıdan yukarı yapılır.'),
  sec('Dönem sonu soruları.', ('Kulede toplam kaç bardak var?', '4|8|*10'), ('“Bardak bitene kadar diz” hangi döngü?', 'Sayılı|*Koşullu'), ('3x (🥤⭐) açılımı hangisi?', '🥤🥤🥤⭐|*🥤⭐🥤⭐🥤⭐|⭐⭐⭐🥤'), s='Döngü rozeti senin!'), rozet='Döngü Rozeti')

# ------------------------------------------------------------------ 2. dönem
e('17-1', 'Durumu Eşleştir', '🔀',
  esle('Durumu doğru kararla eşleştir.', ('❄️ Hava çok soğuksa', '🧥 Montunu giy, değilse tişörtle çık'), ('🍕 Karnın acıktıysa', '🍎 Yemek ye, değilse su iç'), ('🌧️ Hava yağmurluysa', '☂️ Şemsiye al, değilse gözlük tak')),
  esle('Devam et.', ('🔋 Tabletin şarjı bittiyse', '🔌 Şarja tak, değilse oynamaya devam et'), ('📚 Yarın sınavın varsa', '📝 Ders çalış, değilse oyun oyna'), ('🚦 Kırmızı ışık yanıyorsa', '🛑 Dur ve bekle, değilse geç')),
  form('Kendi koşulunu kur: Dışarısı karanlık olduysa…', yaz('EĞER karanlıksa', 50, 'lambayı açarım'), yaz('DEĞİLSE', 50, 'perdeyi açarım'), s='EĞER ile DEĞİLSE: bilgisayar böyle karar verir.'))
EY = 'z=🦘 Zıpla|a=👏 El çırp|k=🙆 Kollar yukarı|t=👂 Kulağını tut|c=🧘 Çök|v=🦶 Ayak vur|s=🤫 Sessiz ol'
e('17-2', 'EĞER / DEĞİLSE Oyunu', '🎭',
  sec('Kural: EĞER kart 🔵 ise zıpla, DEĞİLSE el çırp.', ('🔵', '*🦘 Zıpla|👏 El çırp'), ('🟡', '🦘 Zıpla|*👏 El çırp'), ('🔴', '🦘 Zıpla|*👏 El çırp'), ('🔵', '*🦘 Zıpla|👏 El çırp'), ('🟢', '🦘 Zıpla|*👏 El çırp'), bic='kart', ip='Mavi değilse, hangi renk olursa olsun el çırp.'),
  sec('Yeni kural: EĞER kart ⭐ ise kollar yukarı, DEĞİLSE kulağını tut.', ('🌙', '🙆 Kollar yukarı|*👂 Kulağını tut'), ('⭐', '*🙆 Kollar yukarı|👂 Kulağını tut'), ('❤️', '🙆 Kollar yukarı|*👂 Kulağını tut'), ('⭐', '*🙆 Kollar yukarı|👂 Kulağını tut'), bic='kart'),
  yer('Kendi kurallarını kur. Sonra sınıfa oynat.', [('EĞER 🟥 ise', '_'), ('DEĞİLSE', '_'), ('EĞER 🔺 ise', '_'), ('DEĞİLSE', '_')], EY, gen=1))

GIY = 'm=🧥 Kalın mont|t=👕 Tişört|p=👖 Pantolon|s=🩳 Şort|g=🧢 Şapka|a=🧣 Atkı|b=🥾 Kışlık bot|k=👟 Spor ayakkabı'
e('18-1', 'Karakteri Giydir', '🧥',
  yer('Hava ❄️ karlı ise Kaan ne giyer? DEĞİLSE ☀️ ne giyer?', [('EĞER ❄️', '_m _p _a _b'), ('DEĞİLSE ☀️', '_t _s _g _k')], GIY, 'k m s a t b g p', ust='Üst|Alt|Aksesuar|Ayak', ip='Önce ❄️ satırını bitir: sıcak tutan şeyler.'),
  sec('Bugün havaya bak, karar ver.', ('❄️ Hava karlı. Kaan ne giyer?', '*🧥 Mont|👕 Tişört'), ('☀️ Hava güneşli. Ayağına ne giyer?', '🥾 Bot|*👟 Spor ayakkabı'), ('🌧️ Kural: EĞER yağmur varsa şemsiye al. Yağmur yok.', '☂️ Şemsiye alır|*🚶 Şemsiyesiz çıkar'), bic='kart'),
  form('Kendi giyinme kuralını yaz.', yaz('EĞER hava', 30, 'rüzgârlıysa'), yaz('şunu giyerim', 30, 'yelek'), yaz('DEĞİLSE', 30, 'gömlek')))
e('18-2', 'Trafik Işıkları', '🚦',
  yer('Her ışığa doğru eylemi koy.', [('EĞER 🟢', '_y'), ('EĞER 🔴', '_d'), ('EĞER 🟡', '_h')], 'y=🚶 Yürü|d=🛑 Dur|h=🧍 Hazırlan|z=🦘 Zıpla|a=👏 El çırp', gen=1),
  sec('Işık değişiyor, hızlı karar ver!', ('🟢', '*🚶 Yürü|🛑 Dur|🧍 Hazırlan'), ('🔴', '🚶 Yürü|*🛑 Dur|🧍 Hazırlan'), ('🟡', '🚶 Yürü|🛑 Dur|*🧍 Hazırlan'), ('🔴', '🚶 Yürü|*🛑 Dur|🧍 Hazırlan'), ('🟢', '*🚶 Yürü|🛑 Dur|🧍 Hazırlan'), bic='kart'),
  sec('Düdük kuralı: EĞER düdük çalarsa zıpla, DEĞİLSE arkanı dön.', ('🔔 Düdük çaldı.', '*🦘 Zıpla|↩️ Arkanı dön'), ('🤫 Düdük çalmadı.', '🦘 Zıpla|*↩️ Arkanı dön'), ('🔔 Yine çaldı.', '*🦘 Zıpla|↩️ Arkanı dön'), bic='kart', ip='Koşul olmadıysa DEĞİLSE bölümü çalışır.'))

DC = {'#': '🪨', 'o': '🕳️'}
e('19-1', 'Şartlı Ok Haritası', '🗺️',
  izle('Kurala uyarak yürü. Sıradaki kareye dokun.', ['S.#.o', '#..o.', 'o#...', '.o.#.', '....G'], '0,1 1,1 1,2 2,2 2,3 2,4 3,4 4,4', kural='EĞER sağda engel ya da duvar varsa ⬇️, DEĞİLSE ➡️', b='🤖', h='🏆', du=DC, koor=1, ip='Önce sağdaki kareye bak: boş mu, dolu mu?', s='Tek kural, bütün yolu yürüttü.'),
  izle('Yeni harita, yeni kural.', ['S#...', '..#o.', '#....', '..#..', '#...G'], '1,0 1,1 2,1 3,1 4,1 4,2 4,3 4,4', kural='EĞER aşağıda engel ya da duvar varsa ➡️, DEĞİLSE ⬇️', b='🤖', h='🏆', du=DC, koor=1, ip='Bu kez önce aşağıya bak.'),
  sec('Karar ver.', ('Kural: EĞER önün 🪨 ise sağa dön, DEĞİLSE düz git. Önün boş.', '↪️ Sağa dön|*⬆️ Düz git'), ('Şimdi önünde 🪨 var.', '*↪️ Sağa dön|⬆️ Düz git'), bic='kart'))
e('19-2', 'Engel Avcısı', '🐉',
  yer('Kahramanın kuralını kur.', [('EĞER önünde 🐉 varsa', '_s'), ('DEĞİLSE', '_d')], 's=↪️ Sağa dön|d=⬆️ Düz git|b=🛑 Bekle', gen=1),
  izgara('Kural kartını kaç kez tekrar etmeliyiz?', ['S..k', '...k', '..G.'], '3(E) 5(E) 9(E)', yon='r', b='🏃', h='💎', du={'k': '🐉'}, enc=2, iyi=1, ad={'3(E)': '3x Kural', '5(E)': '5x Kural', '9(E)': '9x Kural'}, kural='Kural: EĞER önünde 🐉 ya da duvar varsa sağa dön, DEĞİLSE düz git', ip='Dönmek de bir tekrar sayılır.'),
  izgara('Ejderha yer değiştirdi. Yine tek kart yeter.', ['..k', 'S..', '.G.'], '2(E) 4(E) 6(E) 8(E)', yon='u', b='🏃', h='💎', du={'k': '🐉'}, enc=2, iyi=1, ad={'2(E)': '2x Kural', '4(E)': '4x Kural', '6(E)': '6x Kural', '8(E)': '8x Kural'}, kural='Kural: EĞER önünde 🐉 ya da duvar varsa sağa dön, DEĞİLSE düz git'),
  sec('Hızlı karar.', ('Önünde ejderha yok.', '↪️ Sağa dön|*⬆️ Düz git'), ('Önünde ejderha var.', '*↪️ Sağa dön|⬆️ Düz git'), bic='kart'))

AG = ['Uçabiliyor mu?', ['Geceleri mi avlanır?', 'Gece uçanlar', 'Gündüz uçanlar'], ['Suda mı yaşar?', 'Suda yaşayanlar', 'Karada yaşayanlar']]
e('20-1', 'Hayvanı Tahmin Et', '🦁',
  agac('Her hayvan için soruları cevapla. Kutusunu bulsun.', AG, ('🦉 Baykuş', 'EE'), ('🐬 Yunus', 'HE'), ('🦁 Aslan', 'HH'), ('🐝 Arı', 'EH'), ('🦇 Yarasa', 'EE'), ('🐟 Balık', 'HE'), ('🦅 Kartal', 'EH'), ('🐘 Fil', 'HH'), s='İki soruda her hayvanın kutusunu buldun.'),
  sec('Aklımdan bir hayvan tuttum.', ('Uçamaz. Suda yaşar.', '🦅 Kartal|*🐬 Yunus|🦁 Aslan'), ('Uçar. Geceleri avlanır.', '*🦉 Baykuş|🐝 Arı|🐘 Fil'), ('Uçamaz. Karada yaşar.', '🐟 Balık|🦇 Yarasa|*🐱 Kedi'), bic='kart'))
e('20-2', 'Doğru Soruyu Seç', '🌳',
  agac('Meyveleri kutularına götür.', ['Kabuğu soyulur mu?', ['Uzun mu?', 'Soyulan uzun', 'Soyulan yuvarlak'], ['Küçücük mü?', 'Küçük meyve', 'Büyük meyve']], ('🍌 Muz', 'EE'), ('🍊 Portakal', 'EH'), ('🍓 Çilek', 'HE'), ('🍐 Armut', 'HH'), ('🍒 Kiraz', 'HE')),
  sec('En iyi soru, resimleri ikiye bölen sorudur.', ('🐬 🐟 🦁 🐱 → İki suda, iki karada', '*Suda mı yaşar?|Adı ne?|Güzel mi?'), ('🚗 🚲 ✈️ 🚁 → İki yerde, iki havada', 'Rengi ne?|*Uçar mı?|Kaç yaşında?'), ('🍎 🍓 🍌 🍋 → İki kırmızı, iki sarı', '*Kırmızı mı?|Yenir mi?|Tatlı mı?')),
  form('Kendi karar ağacını kur.', yaz('Sorum', 40, 'Tekerleği var mı?'), yaz('EVET ise', 30, 'Bisiklet'), yaz('HAYIR ise', 30, 'Kayık'), s='Sorunu bir arkadaşına sor.'))

e('21-1', 'Karşılaştır ve Sırala', '📊',
  kabarcik('Yan yana iki sayıyı karşılaştır. Büyük olan sağa geçsin.', ('🎈', '42', 42), ('🎁', '18', 18), ('🚀', '35', 35), ('⭐', '27', 27), s='Bilgisayar da ikişer ikişer karşılaştırır.'),
  kabarcik('Meyveleri hafiften ağıra sırala.', ('🍏', '150 gram', 150), ('🍉', '500 gram', 500), ('🍓', '30 gram', 30), ('🍊', '200 gram', 200)),
  sec('Düşün.', ('Birinci geçişin sonunda en sağda hangisi durur?', 'En küçük|*En büyük|Ortadaki'), ('Sıralama nerede işimize yarar?', '*📚 Kütüphanede kitap bulurken|😴 Uyurken|🍽️ Yemek yerken')))
e('21-2', 'İnsan Terazisi', '⚖️',
  kabarcik('Kısadan uzuna sırala. Kural: Yanındakinden uzunsan sağa geç.', ('👧', 'Ela 110 cm', 110), ('👦', 'Efe 125 cm', 125), ('👧', 'Ayşe 115 cm', 115), ('👦', 'Can 130 cm', 130), ('👧', 'Zeynep 120 cm', 120)),
  sec('Kuralı uygula: Soldaki uzunsa yer değiştirirler.', ('Ali 120 cm, Burak 110 cm', '*Yer değiştirirler|Yerinde kalırlar'), ('Ece 105 cm, Mert 118 cm', 'Yer değiştirirler|*Yerinde kalırlar'), ('Deniz 122 cm, Su 121 cm', '*Yer değiştirirler|Yerinde kalırlar')),
  yer('Bu kez kendin sırala: en kısadan en uzuna.', [('', '_a _b _c _d _e')], 'a=🐭 Fare 5 cm|b=🐱 Kedi 25 cm|c=🐶 Köpek 60 cm|d=🐴 At 160 cm|e=🦒 Zürafa 500 cm', 'd a e c b'))

e('22-1', 'Karakterini Yarat', '🎲',
  zar('Zar at. EĞER kuralını oku, doğru parçayı seç.', [
      dict(ad='Gövde', o=[dict(m='EĞER zar 1, 2 ya da 3 ise', n=[1, 2, 3], a='Kare gövde', p='gk'), dict(m='DEĞİLSE', n=[4, 5, 6], a='Yuvarlak gövde', p='gy')]),
      dict(ad='Göz', o=[dict(m='EĞER zar 1 ya da 2 ise', n=[1, 2], a='Tek büyük göz', p='z1'), dict(m='EĞER zar 3 ya da 4 ise', n=[3, 4], a='İki göz', p='z2'), dict(m='DEĞİLSE', n=[5, 6], a='Üç uzaylı gözü', p='z3')]),
      dict(ad='Aksesuar', o=[dict(m='EĞER zar 5’ten küçükse', n=[1, 2, 3, 4], a='Kral tacı', p='tac'), dict(m='DEĞİLSE', n=[5, 6], a='Kahraman pelerini', p='pel')])],
      s='Aynı kurallar, farklı zarlar, farklı karakterler!'),
  form('Karakterini tanıt.', yaz('Karakterimin adı', 24, 'Zıpır'), secim('Süper gücü', '🚀 Uçmak|💡 Bilmek|⚡ Hız|🎵 Müzik')),
  sec('Kuralları düşün.', ('Zar 6 geldi. Kural: EĞER zar 1, 2, 3 ise kare, DEĞİLSE yuvarlak.', 'Kare gövde|*Yuvarlak gövde'), ('Arkadaşının karakteri neden farklı?', '*Zarı farklı geldi|Kural farklıydı|Bilgisayar bozuldu')))
RB = [dict(m=f'Zar {i} ise', n=[i], a=a, p=p) for i, a, p in ((1, 'Sihirbaz şapkası', 'sap'), (2, 'Havalı gözlük', 'goz'), (3, 'Papyon', 'pap'), (4, 'Komik bıyık', 'biy'), (5, 'Kulaklık', 'kul'), (6, 'Kral tacı', 'tac'))]
e('22-2', 'Robo-Dost’u Süsle', '🎩',
  zar('Zarı at, kuralı oku, Robo-Dost’a parçayı tak.', [dict(ad=f'{i}. zar', o=RB) for i in (1, 2, 3)], taban='robo', ip='Zardaki noktaları say, tabloda o sayıyı bul.'),
  esle('Kuralı ezberledin mi?', ('🎲 Zar 1', '🎩 Şapka'), ('🎲 Zar 2', '🕶️ Gözlük'), ('🎲 Zar 5', '🎧 Kulaklık'), ('🎲 Zar 6', '👑 Taç')))

e('23-1', 'Mantık Dedektifi', '🕵️',
  yer('Kartlar yanlış yerdeydi, hepsini söktük. Doğru yerlerine tak.', [('🌧️ EĞER yağmur varsa', '_s'), ('DEĞİLSE', '_g'), ('🔴 EĞER ışık kırmızıysa', '_d'), ('DEĞİLSE', '_y')], 's=☂️ Şemsiye aç|g=🕶️ Güneş gözlüğü tak|d=🛑 Dur ve bekle|y=🚶 Karşıya geç', 'g d y s', gen=1),
  yer('Devam et dedektif.', [('🔔 EĞER teneffüs zili çalarsa', '_b'), ('DEĞİLSE', '_c'), ('❄️ EĞER kar yağıyorsa', '_m'), ('DEĞİLSE', '_t')], 'b=⚽ Bahçede oyna|c=📖 Derste çalış|m=🧥 Mont giy|t=👕 Tişört giy', 't b m c', gen=1),
  sec('Hatalı kodu bul.', ('Hangisinde mantık hatası var?', '🍎 EĞER acıktıysan yemek ye|*😴 EĞER acıktıysan uyu|💧 EĞER susadıysan su iç'), ('Hangisinde mantık hatası var?', '*🪥 EĞER dişin kirliyse şeker ye|🧼 EĞER elin kirliyse yıka|💡 EĞER karanlıksa ışığı aç'), s='Kodun çalışması yetmez, doğru çalışması gerekir.'))
e('23-2', 'Komik Mantık Hataları', '🤪',
  esle('Komik hatayı doğru koduyla eşleştir.', ('😴 Acıktıysan uyu', '🍽️ Acıktıysan yemek ye'), ('🕶️ Yağmur varsa gözlük tak', '☂️ Yağmur varsa şemsiye aç'), ('🏃 Ders zili çaldıysa bahçeye koş', '🏫 Ders zili çaldıysa sınıfa gir'), ('🚲 Uyku vaktinde bisiklet sür', '🛌 Uyku vaktinde dişini fırçala ve uyu')),
  sec('Doğru mu, hatalı mı?', ('EĞER bitki susuzsa sula, DEĞİLSE bekle.', '*✅ Doğru|🐛 Hatalı'), ('EĞER üşüdüysen dondurma ye, DEĞİLSE mont giy.', '✅ Doğru|*🐛 Hatalı'), ('EĞER çöp varsa çöpe at, DEĞİLSE oyna.', '*✅ Doğru|🐛 Hatalı'), ('EĞER oyun bittiyse oyuncakları dağıt, DEĞİLSE topla.', '✅ Doğru|*🐛 Hatalı'), bic='kart'),
  form('Sen de komik bir hata yaz. Arkadaşın düzeltsin.', yaz('EĞER', 40, 'uykum geldiyse'), yaz('Komik hatam', 40, 'davul çalarım'), yaz('Doğrusu', 40, 'yatağıma giderim')))

e('24-1', 'Koşul Bulmacası', '🎯',
  yer('Koşul doğruysa ne olur? Sonucu koy.', [('🔥 Hava çok sıcaksa', '_d'), ('🥱 Uykun geldiyse', '_u'), ('🖐️ Ellerin kirliyse', '_s'), ('🍽️ Karnın acıktıysa', '_e'), ('🌙 Karanlık olduysa', '_l')], 'd=🍦 Dondurma ye|u=🛌 Yatağa git|s=🧼 Sabunla yıka|e=🍎 Elma ye|l=💡 Lambayı aç', 'l s d e u', gen=1),
  sec('Bu kez koşul doğru değil. DEĞİLSE ne olur?', ('EĞER hava sıcaksa 🍦, DEĞİLSE 🍲. Hava soğuk.', '🍦 Dondurma|*🍲 Sıcak çorba'), ('EĞER uykun geldiyse 🛌, DEĞİLSE 📚. Uykun yok.', '🛌 Uyu|*📚 Kitap oku'), ('EĞER karanlıksa 💡, DEĞİLSE 🪟. Dışarısı aydınlık.', '💡 Lambayı aç|*🪟 Perdeyi aç'), bic='kart'),
  sec('Genel tekrar.', ('Karar ağacında sorunun cevabı nedir?', '*Evet ya da Hayır|Bir sayı|Bir renk'), ('Kabarcık sıralamada neyi karşılaştırırız?', '*Yan yana iki şeyi|Hepsini birden|Hiçbirini'), ('Koşul doğru değilse hangi bölüm çalışır?', 'EĞER|*DEĞİLSE'), s='Koşul rozeti senin!'), rozet='Koşul Rozeti')
e('24-2', 'Koşullu Labirent Turnuvası', '🍌',
  izgara('Robot Bip’i muza ulaştır.', ['S.#.', 'o..G'], Y4, b='🤖', h='🍌', du=DC, enc=8, ip='Sağında ne var? Taş varsa aşağı in.'),
  yer('Bip’in kuralını yaz.', [('EĞER sağda 🪨 varsa', '_a'), ('DEĞİLSE', '_s')], 'a=⬇️ Aşağı git|s=➡️ Sağa git|y=⬆️ Yukarı git', gen=1),
  harita('Turnuva! Rakibine zor bir labirent hazırla. En az 4 engel koy.', 5, 4, {'#': '🪨', 'o': '🕳️'}, {}, [4, 0], b='🤖', h='🍌'),
  izgara('Rakibin çözsün: en az okla muza ulaş.', None, Y4, kay=2, b='🤖', h='🍌', enc=16))

e('25-1', 'Değişken Kutuları', '📦',
  zincir('Kutudaki sayıyı sırayla değiştir. Boş kutuları doldur.', ('🟥', 12, '+5 -3 +6', [2, 3]), ('🟦', 25, '-10 +8 -5', [2, 3]), ip='Bir önceki kutudaki sayıyla işlem yap.'),
  zincir('Bu kez bütün kutular boş.', ('🟩', 8, '+12 -4 +9', [1, 2, 3]), ('🟨', 30, '-15 +20 -7', [1, 2, 3]), s='Kutu aynı kaldı, içindeki sayı değişti.'),
  sec('Değişken nedir?', ('Değişken neye benzer?', '*📦 İçindeki değişen etiketli kutuya|🧱 Taşa|✏️ Kaleme'), ('Oyunda hangisi değişkendir?', '*❤️ Can sayısı|🎮 Oyunun adı|📺 Ekran'), ('SKOR 7 idi, 3 arttı. Kutuda ne var?', '3|7|*10')))
e('25-2', 'Canlı Skor Kutuları', '🏀',
  yer('Oyunun kurallarını kodla.', [('Oyun başında can', '_c'), ('Oyun başında skor', '_s'), ('EĞER 🏀 sepete girerse', '_a'), ('DEĞİLSE ❌', '_b')], 'c=❤️ CAN = 3|s=⭐ SKOR = 0|a=⭐ SKOR + 1|b=❤️ CAN - 1', 'b s a c', gen=1),
  hesap('Atışları izle, kutulardaki sayıları yaz.', ['❤️ CAN', '⭐ SKOR'], ('Başlangıç', None, None), ('🏀 İsabet', 3, 1), ('❌ Karavana', 2, 1), ('🏀 İsabet', 2, 2), ('🏀 İsabet', 2, 3), ilk=[3, 0], ip='İsabette yalnız skor değişir.'),
  hesap('Yeni oyuncu geldi. Kutular baştan başlar.', ['❤️ CAN', '⭐ SKOR'], ('Başlangıç', None, None), ('❌ Karavana', 2, 0), ('🏀 İsabet', 2, 1), ('❌ Karavana', 1, 1), ('❌ Karavana', 0, 1), ilk=[3, 0], s='Can 0 olunca oyun biter. Bu da bir koşul!'))

e('26-1', 'Oyun Pisti: Puan Takibi', '🎲',
  hesap('Pistte ilerle, PUAN kutusunu güncelle.', ['PUAN'], ('Başlangıç', None), ('3. kare 🎁 +10', 20), ('5. kare ⭐ +8', 28), ('7. kare 🏆 +15', 43), ilk=[10], pist='🚀 🍎 🍌 🎁 👾 ⭐ 🌩️ 🏆', ip='Başlangıç 10. 10 + 10 kaç eder?'),
  hesap('Oyun sürüyor. Puan kaldığı yerden devam eder.', ['PUAN'], ('Kaldığın yer', None), ('5 geri: 2. kare 🍌 -3', 40), ('2 ileri: 4. kare 👾 -4', 36), ('3 ileri: 7. kare 🏆 +15', 51), ilk=[43], pist='🚀 🍎 🍌 🎁 👾 ⭐ 🌩️ 🏆', s='Oyunu 51 puanla bitirdin!'),
  sec('PUAN = PUAN + 5 ne demek?', ('PUAN 10 iken çalışırsa ne olur?', 'PUAN 5 olur|*PUAN 15 olur|PUAN 10 kalır'), ('İki kez çalışırsa? (Başta 10)', '15|*20|25'), ('🌩️ Fırtına: PUAN = PUAN - 6. Puan 20 iken?', '*14|26|6')))
e('26-2', 'Hedef Yakalama', '🏃',
  yer('Oyunun kuralını kodla.', [('Oyun başında', '_s'), ('EĞER ebe yakalarsa', '_a'), ('DEĞİLSE (kaçarsa)', '_d')], 's=🔢 YAKALAMA = 0|a=➕ YAKALAMA + 1|d=🟰 Değişmez', 'a d s', gen=1),
  hesap('Ebeyi izle, sayacı güncelle.', ['YAKALAMA'], ('Başlangıç', None), ('🤝 Yakaladı', 1), ('💨 Kaçtı', 1), ('🤝 Yakaladı', 2), ('🤝 Yakaladı', 3), ('💨 Kaçtı', 3), ilk=[0]),
  hesap('Bu sayaç ikişer artar.', ['SAYAÇ'], ('Başlangıç', None), ('👏 +2', 2), ('👏 +2', 4), ('🤫 Değişmez', 4), ('👏 +2', 6), ilk=[0], s='Sayaç, her olayda artan bir değişkendir.'))

EV = 'd=🟨 duvarÇiz()|c=🔺 çatıÇiz()|k=🚪 kapıÇiz()|p=🪟 pencereÇiz()'
e('27-1', 'Fonksiyonlarla Ev Yap', '🏠',
  esle('Her fonksiyon bir parça çizer. Eşleştir.', ('duvarÇiz()', '🟨 Sarı kare gövde'), ('çatıÇiz()', '🔺 Kırmızı üçgen'), ('kapıÇiz()', '🚪 Kahverengi kapı'), ('pencereÇiz()', '🪟 Mavi pencere')),
  yer('Evi yapmak için fonksiyonları sırayla çağır.', [('', '_d _c/k/p _c/k/p _c/k/p')], EV, 'p c d k', bic='adim', res='ev', ip='Duvar olmadan kapı nereye takılır?', s='Dört çağrıyla bir ev!'),
  sec('Bütün adımları evÇiz() adlı pakete koyduk.', ('3 ev çizmek için ne yaparım?', '12 adım yazarım|*evÇiz() paketini 3 kez çağırırım|Baştan başlarım'), ('Fonksiyon nedir?', '*Adı olan komut paketi|Bir ev türü|Bir hata')))
e('27-2', 'Sihirli Butonlar', '🔴',
  yer('Zıplama Dansı paketini doldur: 3 zıpla, 2 alkış.', [('Zıplama Dansı', '_z _z _z _a _a')], 'z=🦘 Zıpla|a=👏 Alkış|e=🙆 Eğil|d=💃 Dön', cal=1),
  sec('Butona basınca paketteki her şey çalışır.', ('🔴 Zıplama Dansı butonuna 1 kez bastın. Kaç hareket yapılır?', '1|3|*5'), ('🔴 🔴 iki kez bastın. Kaç alkış olur?', '2|*4|10'), ('Hareketleri tek tek yazmaya gerek var mı?', 'Evet|*Hayır, adını söylemek yeter')),
  yer('Kendi butonunu yap: Neşeli Dans.', [('Neşeli Dans', '_ _ _ _')], 'z=🦘 Zıpla|a=👏 Alkış|e=🙆 Eğil|d=💃 Dön', cal=1, s='Butonunun adını arkadaşına söyle, dansı yapsın.'))

KODE = {c: c for c in 'KODXÇELMBARS'}
e('28-1', 'Hazine Avı', '🗝️',
  esle('Fonksiyonu yaptığı işle eşleştir.', ('sağaGit()', '➡️'), ('aşağıGit()', '⬇️'), ('L_Hamlesi()', '➡️ ➡️ ⬇️')),
  izle('Ana kodu izle. Geçtiğin karelere sırayla dokun, harfleri topla.', ['SKODX', 'Ç#ELM', 'B#.AG', '.RS..'], '0,1 0,2 0,3 1,3 2,3 2,4', kod=['sağaGit()', 'L_Hamlesi()', 'aşağıGit()', 'sağaGit()'], e=KODE, b='🤖', h='🏆', du=TAS, ip='L_Hamlesi: 2 sağ, 1 aşağı.', harf=1),
  yer('Topladığın harflerle gizli sözcüğü yaz.', [('', '_K _O _D _L _A')], 'K=K|O=O|D=D|L=L|A=A|M=M|R=R', 'L M A K R D O', harf=1, s='Gizli sözcük: KODLA!'),
  izgara('Şimdi sen çağır: hazineye 4 kartla ulaş.', ['S..#...', '##...#.', '#.##..G'], '$L r d', f={'L': ['r', 'r', 'd']}, ad={'$L': 'L_Hamlesi()'}, b='🤖', h='🏆', enc=6, iyi=4, ip='Aynı fonksiyonu birden çok kez çağırabilirsin.'))
e('28-2', 'Yıldız Çizme Oyunu', '⭐',
  yer('yıldızÇiz() paketini doldur: önce yıldız çiz, sonra sağa geç.', [('yıldızÇiz()', '_y _s')], 'y=⭐ Yıldız çiz|s=➡️ 1 sağa|a=⬇️ 1 aşağı', gen=1),
  izgara('Paketi çağırarak 3 yıldızlı deseni çiz.', ['O**.', '....'], '$Y * r d', f={'Y': ['*', 'r']}, ad={'$Y': 'yıldızÇiz()', '*': '⭐ Yıldız çiz'}, b='✏️', enc=8, iyi=3, desen=1),
  izgara('Bu desende bir satır da aşağıda.', ['O**.', '...*'], '$Y * r d l', f={'Y': ['*', 'r']}, ad={'$Y': 'yıldızÇiz()', '*': '⭐ Yıldız çiz'}, b='✏️', enc=9, iyi=5, desen=1, ip='Üç yıldızdan sonra kalem 4. sütunda. Aşağı in.'),
  sec('Modüler düşün.', ('Aynı işi 5 yerde yapacaksın. Ne yaparsın?', '5 kez baştan yazarım|*Fonksiyon yapıp 5 kez çağırırım'), ('yıldızÇiz() 4 kez çağrıldı. Kaç yıldız olur?', '1|2|*4')))

DUNYA = '🚀 Uzay|🏰 Büyülü şato|🌴 Hazine adası|🌊 Denizaltı|🌲 Orman|🏎️ Yarış pisti'
KAHRAMAN = '🤖 Robot|🐱 Kedi|🧙 Büyücü|🐉 Ejderha|🐰 Tavşan|👽 Uzaylı'
e('29-1', 'Proje Planlama', '🎮',
  form('Oyununun dünyasını kur.', yaz('Oyunumuzun adı', 30, 'Kayıp Roket'), secim('Nerede geçiyor?', DUNYA)),
  form('Karakterlerini seç.', secim('Kahraman', KAHRAMAN), yaz('Kahramanın adı', 20, 'Bip'), secim('Engelleyen', '👾 Canavar|🐲 Dev ejderha|🌪️ Fırtına|🦈 Köpek balığı')),
  form('Temel kuralları yaz.', yaz('Oyunun amacı', 80, 'Hazineye ilk ulaşmak'), yaz('Kim kazanır?', 80, 'Bitişe ilk gelen')))
e('29-2', 'Fikir Fırtınası', '💡',
  form('Takımını tanıt.', yaz('Takımımızın adı', 30, 'Mavi Roketler'), dict(ad='Takımda kaç kişisiniz?', o=['2 kişi', '3 kişi', '4 kişi'])),
  form('Üç fikir yaz, sonra birini seçin.', yaz('1. fikir', 60, 'Engelde 2 geri gitmek'), yaz('2. fikir', 60), yaz('3. fikir', 60)),
  ciz('Oyun sahneni çiz: kahraman, engeller ve hedef.', yaz='Sahnende neler var?'))
ENG = {'#': '🪨', 'x': '🧱', 'b': '🚧', 'k': '🌵'}
e('30-1', 'Kendi Algoritma Haritam', '🗺️',
  harita('Haritanı tasarla: en az 4 engel ve 2 ödül koy.', 5, 5, ENG, {'e': '💎', 'y': '⭐'}, [4, 2], b='🤖', h='🏆', ip='Engeller yolu tamamen kapatmasın.'),
  izgara('Haritanın algoritmasını yaz: piyonu kupaya ulaştır.', None, Y4, kay=0, b='🤖', h='🏆', enc=20),
  sec('Haritanı denetle.', ('Başlangıç ve bitiş belli mi?', '*Evet|Hayır'), ('Bitişe giden bir yol var mı?', '*Evet, çalıştırıp gördüm|Bilmiyorum')))
OZEL = {'c': '👾', 'y': '⭐', 'i': '🌀', 'z': '🎲', 'b': '🕳️'}
e('30-2', 'Oyun Tahtamız', '🎲',
  _g('tahta', 'Oyun tahtana özel kareler koy. En az 6 tane.', dict(oz=OZEL, enaz=6, ip='Özel kareleri tahtaya dağıt, yan yana koyma.', s='Bu tahtada 32. haftada gerçekten oynayacaksınız.')),
  sec('Tahtanı denetle.', ('Bir kare hep geri götürürse oyun nasıl olur?', '*Zorlaşır|Kolaylaşır|Biter'), ('Tahtada hem engel hem ödül neden olmalı?', '*Oyun heyecanlı olsun diye|Renkli olsun diye|Gerek yok')))
def kart_yap(y, tur, resim, ne, puan): return form(y, yaz('Kartın adı', 24), secim('Resmi', resim), secim('Ne yaptırır?', ne), secim(puan, '1|2|3'), kart=tur)
e('31-1', 'Oyun Destemi Tasarla', '🎴',
  kart_yap('Hareket kartını tasarla.', 'mavi', '⬆️|➡️|🏃|🛼', '2 adım ileri|3x ileri git|Köşeye git', 'Gücü ⭐'),
  kart_yap('Engel kartını tasarla.', 'kirmizi', '🌋|🪨|🕳️|👾', '1 adım geri|1 tur bekle|Başa dön', 'Kaybettirdiği 🛑'),
  kart_yap('Ödül kartını tasarla.', 'sari', '🧪|🔑|💎|🎁', 'Bir daha zar at|2 adım ileri|Engeli atla', 'Kazandırdığı 🏆'),
  kart_yap('Karakter kartını tasarla.', 'mor', '🤖|🐱|🧙|🐰', 'Hızlı koşar|Engelden atlar|Geleceği görür', 'Canı ❤️'))
e('31-2', 'Komut Kartları', '🃏',
  sec('Hangi tür kart?', ('“3x İleri Git”', '*🔁 Döngü kartı|❓ Koşul kartı'), ('“EĞER canavara rastlarsan 2 adım geri git”', '🔁 Döngü kartı|*❓ Koşul kartı'), ('“2x Zıpla”', '*🔁 Döngü kartı|❓ Koşul kartı')),
  _g('form', 'Tahtandaki özel karelerin kurallarını seç.', dict(kural=OZEL, l=[
      dict(ad='EĞER 👾 karesine gelirsen', o=['g1', 'g2', 'g3', 'basa'], z='c'), dict(ad='EĞER ⭐ karesine gelirsen', o=['puan', 'i1', 'i2'], z='y'),
      dict(ad='EĞER 🌀 karesine gelirsen', o=['i2', 'i3', 'g2'], z='i'), dict(ad='EĞER 🎲 karesine gelirsen', o=['zar', 'i1'], z='z'), dict(ad='EĞER 🕳️ karesine gelirsen', o=['bekle', 'can', 'g1'], z='b')], s='Kuralların oyunda kendiliğinden çalışacak.')),
  _g('oyna', 'Oyununu dene. Kurallar istediğin gibi çalışıyor mu?', dict(oz=OZEL, dene=1, ip='Zar düğmesine sırayla basın.')))
e('32-1', 'Oyun Şenliği', '🎪',
  _g('oyna', 'Bir arkadaşını davet et. Senin oyununu oynayın.', dict(oz=OZEL, s='Eline sağlık oyun tasarımcısı!')),
  form('Ziyaretçi günlüğü: gezdiğin bir oyunu yaz.', yaz('Oynadığım oyun', 40), secim('Verdiğim rozet', '🌟 Süper algoritma|🎨 Harika tasarım|🧩 Zorlu engel'), secim('Hedefe ulaştım mı?', '✅ Evet|❌ Hayır')),
  form('Şenliği değerlendir.', yaz('En çok neyi beğendim?', 80), yaz('Yıl boyunca en sevdiğim etkinlik', 60)))
e('32-2', 'Algoritma Uzmanı Sertifikası', '🎓',
  esle('Yılın sözcüklerini eşleştir.', ('👣 Algoritma', 'Sıralı adımlar'), ('🔁 Döngü', 'Tekrar et'), ('🔀 Koşul', 'EĞER / DEĞİLSE'), ('📦 Değişken', 'İçi değişen kutu'), ('🔴 Fonksiyon', 'Adı olan paket')),
  sec('Son sorular!', ('🐛 Bug ne demek?', '*Koddaki hata|Hızlı kod|Kural'), ('En verimli kod hangisi?', '*Az komutla aynı işi yapan|En uzun olan|En renkli olan'), ('“Duvara kadar git” hangisidir?', '*Koşullu döngü|Değişken|Piksel')),
  _g('sertifika', 'Tebrikler! Sertifikan hazır.', {}))
