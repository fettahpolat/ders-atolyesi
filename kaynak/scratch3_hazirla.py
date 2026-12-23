#!/usr/bin/env python3
"""Ders Atölyesi · Gerçek Scratch düzenleyicisi (deneme) hazırlayıcı.

Kaynak: Scratch Vakfı'nın kendi yayınladığı derlenmiş düzenleyici
  https://github.com/scratchfoundation/scratch-editor  (gh-pages dalı, develop/scratch-gui klasörü)
Lisans: Scratch Vakfı düzenleyici kodunu GNU AGPL-3.0 lisansına taşıdı
  (https://scratchfoundation.org/open-source-license). Değişikliklerimiz bu dosyada ve
  scratch3/index.html'de, ikisi de herkese açık depoda.

Marka: "Scratch" adı, logosu, Scratch Kedisi, Gobo, Pico, Nano, Tera ve Giga MIT'nin markasıdır;
izinsiz kullanılamaz. Bu yüzden:
  * varsayılan projedeki kedi kılıkları bizim Robi kılıklarımızla değiştirilir,
  * kukla ve kılık kütüphanesinden bu karakterler çıkarılır,
  * menü logosu ve sekme simgesi scratch3/index.html'de bizimkiyle değiştirilir.
Ek: portfolyoya kaydetmek için düzenleyicinin sanal makinesi window.daScratchVM, oynatıcı görünümü için Redux deposu
window.daScratchStore olarak açılır.

Kullanım:
  git clone --depth 1 --branch gh-pages --filter=blob:none --no-checkout \\
      https://github.com/scratchfoundation/scratch-editor.git /tmp/sg/ed
  (sparse checkout: /develop/scratch-gui/*, .map dosyaları hariç)
  python3 kaynak/scratch3_hazirla.py /tmp/sg/ed/develop/scratch-gui
Çıktı: depo kökünde scratch3/ (index.html hariç; o elle yazılmış dosyadır).
"""
import hashlib, json, os, re, shutil, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEDEF = os.path.join(KOK, 'scratch3')

YASAK_KUKLA = re.compile(r'^(cat|cat 2|cat flying|gobo|pico|pico walking|nano|tera|giga|giga walking)$', re.I)
YASAK_KILIK = re.compile(r'^(cat|cat 2|cat flying|gobo|pico|pico walking|nano|tera|giga|giga walking)(\s*-\s*[a-z0-9]+|\s+[a-z0-9]+)?$', re.I)


def nesne_sonu(s, i):
    """s[i] == '{' olan JSON nesnesinin bittiği konum (dahil). Dize içindeki parantezleri sayma."""
    derin, dizede, kac = 0, False, False
    j = i
    while j < len(s):
        c = s[j]
        if dizede:
            if kac:
                kac = False
            elif c == '\\':
                kac = True
            elif c == '"':
                dizede = False
        else:
            if c == '"':
                dizede = True
            elif c == '{':
                derin += 1
            elif c == '}':
                derin -= 1
                if derin == 0:
                    return j
        j += 1
    raise ValueError('nesne sonu bulunamadı')


def yol_duzelt(gui):
    """Site alt klasörde (/ders-atolyesi/scratch3/) çalıştığı için kök ("/") yolları göreli yap.
    scratch-storage'ın varlık indirme işçisi (fetch-worker) publicPath "/" ile kurulmuştu: işçi
    /chunks/... adresinden (sitenin kökünden) yüklenmeye çalışıyor, 404 alıyor ve indirme sözleri hiç
    bitmiyordu -> kütüphaneden kukla/dekor/ses/kılık eklenmiyordu. Ayrıca işçi yüklenemezse bekleyen işleri
    reddedip ana iş parçacığındaki fetch'e düşsün diye hata dinleyicisi eklenir."""
    n = len(re.findall(r'(__nested_webpack_require_\d+__)\.p="/"', gui))
    assert n >= 1, 'fetch-worker publicPath bulunamadı'
    gui = re.sub(r'(__nested_webpack_require_\d+__)\.p="/"', r'\1.p=""', gui)
    k = 'e.addEventListener("message",({data:e})=>{if(e.support)this._workerSupport=e.support;'
    assert gui.count(k) == 1, 'fetch-worker dinleyicisi bulunamadı'
    gui = gui.replace(k, 'e.addEventListener("error",t=>{this._supportError=new Error("fetch-worker yüklenemedi");this.worker=null;'
                         'for(const o of Object.keys(this.jobs)){this.jobs[o].reject(this._supportError);delete this.jobs[o]}}),' + k)
    k = 'solutionPath:"/chunks/mediapipe/face_detection"'
    if k in gui:
        gui = gui.replace(k, 'solutionPath:"chunks/mediapipe/face_detection"')
    return gui


# Hiçbir dilde çevirisi olmayan (Scratch'in yeni eklediği) yazılar: Türkçe varsayılan
TR_EKSIK = {
    'gui.sharedMessages.loadFromComputerTitle': 'Bilgisayarından yükle',
    'gui.sharedMessages.replaceProjectWarning': 'Şu anki projenin yerine bu dosya açılsın mı?',
    'gui.aria.clearButton': 'Temizle',
    'gui.aria.startProjectButton': 'Projeyi başlat',
    'gui.aria.stopProjectButton': 'Projeyi durdur',
    'gui.aria.aboutMenu': 'Hakkında menüsü',
    'gui.aria.accountMenu': 'Hesap menüsü',
    'gui.aria.editMenu': 'Düzenle menüsü',
    'gui.aria.fileMenu': 'Dosya menüsü',
    'gui.aria.languageMenu': 'Dil menüsü',
    'gui.aria.modeMenu': 'Kip menüsü',
    'gui.aria.settingsMenu': 'Ayarlar menüsü',
}


def turkce_eksik(gui):
    n = 0
    for k, tr in TR_EKSIK.items():
        m = re.search(r'id:"%s",defaultMessage:"[^"]*"' % re.escape(k), gui)
        if m:
            gui = gui[:m.start()] + 'id:"%s",defaultMessage:%s' % (k, json.dumps(tr, ensure_ascii=False)) + gui[m.end():]
            n += 1
    return gui, n


def kutuphaneden_cikar(s):
    """JSON.parse('[...]') kütüphanelerinden markalı kukla ve kılıkları çıkarır."""
    sil = []
    for m in re.finditer(r'\{"name":"([^"\\]{1,60})"', s):
        ad = m.group(1)
        if YASAK_KUKLA.match(ad) or YASAK_KILIK.match(ad):
            bas = m.start()
            son = nesne_sonu(s, bas)
            sil.append((bas, son, ad))
    # iç içe olanlardan yalnız dıştakini tut
    sil.sort()
    dis = []
    for b, e, ad in sil:
        if dis and b <= dis[-1][1]:
            continue
        dis.append((b, e, ad))
    for b, e, ad in reversed(dis):
        if s[e + 1] == ',':
            s = s[:b] + s[e + 2:]
        elif s[b - 1] == ',':
            s = s[:b - 1] + s[e + 1:]
        else:
            s = s[:b] + s[e + 1:]
    return s, [d[2] for d in dis]


def main(kaynak):
    gui = open(os.path.join(kaynak, 'gui.js'), encoding='utf8').read()
    robi = json.load(open(os.path.join(KOK, 'kaynak', 'scratch3_robi.json'), encoding='utf8'))

    # 1) Varsayılan proje: kedi kılıkları -> Robi (yalnız varsayılan proje modülünde)
    i = gui.find('id:"bcf454acf82e4504149f7ffe07081dbc",assetType:"ImageVector"')
    assert i > 0, 'varsayılan proje bulunamadı'
    a, b = i - 6000, i + 6000
    bolge = gui[a:b]
    md5 = [hashlib.md5(x.encode('utf8')).hexdigest() for x in robi]
    for eski, yeni, svg, harf in (('bcf454acf82e4504149f7ffe07081dbc', md5[0], robi[0], 's'),
                                   ('0fb9be3e8397c983338cb71dc84d0b25', md5[1], robi[1], 'A')):
        k = 'data:o.encode(%s.default)}' % harf
        hedef_ifade = 'id:"%s",assetType:"ImageVector",dataFormat:"SVG",%s' % (eski, k)
        assert hedef_ifade in bolge, 'kılık verisi bulunamadı: ' + eski
        bolge = bolge.replace(hedef_ifade, 'id:"%s",assetType:"ImageVector",dataFormat:"SVG",data:o.encode(%s)}' % (yeni, json.dumps(svg)))
        assert bolge.count(eski) >= 2, 'proje JSON kimliği bulunamadı: ' + eski
        bolge = bolge.replace(eski, yeni)
    n = 0
    for eski in ('rotationCenterX:48,rotationCenterY:50', 'rotationCenterX:46,rotationCenterY:53'):
        n += bolge.count(eski)
        bolge = bolge.replace(eski, 'rotationCenterX:48,rotationCenterY:58')
    gui = gui[:a] + bolge + gui[b:]
    # Varsayılan kuklanın adı (Türkçede çevirisi yok, "Sprite1" görünüyordu): Robi
    k = 'name:t(n.sprite,{index:1})'
    assert gui.count(k) == 1, 'varsayılan kukla adı bulunamadı'
    gui = gui.replace(k, 'name:"Robi"')
    print('varsayılan proje: Robi kılıkları,', n, 'döndürme merkezi')

    # 2) Kütüphaneden markalı karakterler
    gui, cikan = kutuphaneden_cikar(gui)
    print('kütüphaneden çıkarılan:', len(cikan), sorted(set(cikan)))

    # 3) Sanal makine portfolyo kaydı için dışa açılır
    k = 'this.props.onVmInit(this.props.vm)'
    assert gui.count(k) == 1
    gui = gui.replace(k, 'this.props.onVmInit(window.daScratchVM=this.props.vm)')
    # 3b) Redux deposu da açılır: öğretmen oynatıcısı (oynat=1) sahne/kod görünümünü buradan değiştirir
    k = 'this.store=(0,s.createStore)(d,i,o)}'
    assert gui.count(k) == 1
    gui = gui.replace(k, 'this.store=window.daScratchStore=(0,s.createStore)(d,i,o)}')

    # 3c) Kök yolları göreli (fetch-worker, mediapipe) + işçi yüklenemezse fetch'e düş
    gui = yol_duzelt(gui)
    print('yol düzeltmesi: fetch-worker ve mediapipe göreli')
    # 3d) Çevirisi olmayan yazılar Türkçe
    gui, n = turkce_eksik(gui)
    print('Türkçe eksik yazı:', n)
    # 3e) Sırt Çantası Scratch hesabı ister, bizde çalışmaz: gizle
    k = 'canEditTitle:!0,backpackVisible:!0,'
    assert gui.count(k) == 1, 'sırt çantası ayarı bulunamadı'
    gui = gui.replace(k, 'canEditTitle:!0,backpackVisible:!1,')

    # 4) Logoya tıklayınca scratch.mit.edu yerine hiçbir yere gitmesin (index.html de yakalar)
    if os.path.isdir(HEDEF):
        for ad in os.listdir(HEDEF):
            if ad != 'index.html' and ad != 'OKU.md':
                yol = os.path.join(HEDEF, ad)
                shutil.rmtree(yol) if os.path.isdir(yol) else os.remove(yol)
    os.makedirs(HEDEF, exist_ok=True)
    open(os.path.join(HEDEF, 'gui.js'), 'w', encoding='utf8').write(gui)
    shutil.copy(os.path.join(kaynak, 'gui.js.LICENSE.txt'), os.path.join(HEDEF, 'gui.js.LICENSE.txt'))

    # 5) Parçalar: dil adımlarından yalnız Türkçe ve İngilizce
    os.makedirs(os.path.join(HEDEF, 'chunks'), exist_ok=True)
    for ad in os.listdir(os.path.join(kaynak, 'chunks')):
        yol = os.path.join(kaynak, 'chunks', ad)
        if re.match(r'^[a-z]{2}(_[A-Za-z]+)?-steps\.', ad) and not re.match(r'^(tr|en)-steps\.', ad):
            continue
        if ad.endswith('.map'):
            continue
        if os.path.isdir(yol):
            shutil.copytree(yol, os.path.join(HEDEF, 'chunks', ad), ignore=shutil.ignore_patterns('*.map'))
        else:
            shutil.copy(yol, os.path.join(HEDEF, 'chunks', ad))

    # 6) static: blok görselleri, uzantılar, eğitim resimlerinden yalnız dilsiz + Türkçe + İngilizce
    st = os.path.join(kaynak, 'static')
    for ad in ('blocks-media', 'extensions', 'microbit'):
        if os.path.isdir(os.path.join(st, ad)):
            shutil.copytree(os.path.join(st, ad), os.path.join(HEDEF, 'static', ad))
    os.makedirs(os.path.join(HEDEF, 'static', 'assets'), exist_ok=True)
    say = 0
    for ad in os.listdir(os.path.join(st, 'assets')):
        m = re.match(r'.*\.([a-z]{2}(-[a-z]+)?)\.[0-9a-f]{20}\.(gif|png|jpg)$', ad)
        if m and m.group(1) not in ('en', 'tr'):
            continue
        if ad.endswith('.map'):
            continue
        shutil.copy(os.path.join(st, 'assets', ad), os.path.join(HEDEF, 'static', 'assets', ad))
        say += 1
    for ad in os.listdir(kaynak):
        if ad.endswith('.hex'):
            shutil.copy(os.path.join(kaynak, ad), os.path.join(HEDEF, ad))
    if os.path.exists(os.path.join(kaynak, 'extension-worker.js')):
        shutil.copy(os.path.join(kaynak, 'extension-worker.js'), os.path.join(HEDEF, 'extension-worker.js'))
    print('static/assets:', say, 'dosya')


if __name__ == '__main__':
    main(sys.argv[1])
