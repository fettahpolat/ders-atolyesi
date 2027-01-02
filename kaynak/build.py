# -*- coding: utf-8 -*-
import os, re, hashlib, html, base64, json, shutil, unicodedata
import koyu
import data
import klavye_data
import oyun_data
import robotik_akademi_data as rad
from data import SITE, COURSES, STATUS, SESSIONS, STUDENT
from anlama_data import ANLAMA
from dd_kur import DD
import okuldan_data as okl
import mbot_sayfa as mbt
from etkinlik import algoritma_tahta as alt_tahta

OUT = "out"
# Ogretmen notlarinin SQL dosyasi buraya yazilir (herkese acik depoya girmez).
OUT_GIZLI = os.environ.get("DA_GIZLI", "/mnt/project-files/ders-atolyesi-gizli")

# Ogretmen notlari ayri, gizli dosyadan gelir; yoksa notsuz derlenir.
try:
    from ogretmen_verisi import NOTLAR
except ImportError:
    NOTLAR = {}
for _k, _e in NOTLAR.items():
    if _k in SESSIONS:
        for _f in ("teacher", "mistakes", "stuck"):
            if _f in _e:
                SESSIONS[_k][_f] = _e[_f]
        if "kahoot" in _e:
            SESSIONS[_k].setdefault("kahoot", {}).update(_e["kahoot"])

SUPA = bool(SITE.get("supabase_url") and SITE.get("supabase_key"))

def esc(s): return html.escape(str(s), quote=False)

def search_meta(text):
    return f'<meta name="claude:search" content="{html.escape(text)}">'

SITE_KOK = "https://atolye.fettahpolat.dev/"

def standart_adres(ad, icerik):
    """Google'a sayfanin asil adresini bildirir (canonical). noindex sayfalara eklenmez."""
    if '<meta name="robots" content="noindex' in icerik:
        return icerik
    adres = SITE_KOK + ("" if ad == "index.html" else ad)
    return icerik.replace("</title>", f'</title>\n<link rel="canonical" href="{adres}">', 1)

def _ders_araclari():
    """js/site.js DA_DERS_ARAC: adından dersi anlaşılmayan ders sayfaları. Liste tek yerde durur."""
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "site.js"), encoding="utf-8") as f:
        blok = re.search(r"var DA_DERS_ARAC = \{(.*?)\};", f.read(), re.S).group(1)
    return re.findall(r"'([a-z-]+)': '", blok)

# Ders sayfası girişsiz açılırsa içerik bir an bile görünmesin (6.69). Kutuyu js/site.js daDersKilidi çizer.
GIRIS_BETIK = ("<script>(function(){if(window.DA_YEREL)return;try{for(var i=0;i<localStorage.length;i++)"
               "if(/^(da_ogr_token|sb-.*-auth-token)$/.test(localStorage.key(i)))return}catch(e){}"
               "document.documentElement.classList.add('giris-bekle')})()</script>")

# Karanlık mod (6.81): sunum, oyun, düzenleyici ve basılan etkinlik sayfaları aydınlık kalır
KOYU_SAYFA = {"index", "panel", "profil", "sinif", "subeler", "mesajlar", "ekip", "odevler", "sinav", "rapor", "takip", "talepler", "isler", "toplanti", "zumre-takibi",
              "ogretmen", "ogretmenler", "ogrenciler", "giris", "ders", "dersplan", "program", "mufredat", "portfolyo", "veli", "istek", "lisanslar", "egitimler", "okuldan",
              "yarismalar", "yarismalarim", "yarisma-takvimi", "yarisma-tanitim", "takimlar", "uygunluk", "defter"}
KOYU_CSS = ("css/site.css", "css/ek.css", "css/canli.css", "css/ders-zili.css", "css/kalem.css")

def koyu_mod(ad, icerik, css):
    """Sayfaya karanlık modu açar: seçim bu cihazda durur (da_tema), css yalnız koyu seçiliyse yüklenir. Düğmeyi js/site.js daTema çizer."""
    k = ad[:-5]
    if 'class="boardpage' in icerik or not (k in KOYU_SAYFA or k in COURSES or re.fullmatch(r"([a-z]+)-\d+", k) and k.split("-")[0] in COURSES):
        return icerik
    betik = ("<script>(function(d){try{if(localStorage.getItem('da_tema')!=='koyu')return;d.documentElement.classList.add('koyu');"
             "document.write('<link id=\"koyu-css\" rel=\"stylesheet\" media=\"screen\" href=\"'+d.documentElement.dataset.koyu+'\">')}catch(e){}})(document)</script>")
    # HESAP_CSS taşımayan sayfada onun koyu hâli de yüklenmez (.pkart gibi ortak adlar boyanmasın)
    yol = "css/koyu-hesap.css" if "\n.hkart,.pkart{" in icerik else "css/koyu.css"
    return icerik.replace('<html lang="tr"', f'<html lang="tr" data-koyu="{yol}?v={hashlib.sha1(css[yol].encode("utf-8")).hexdigest()[:8]}"', 1).replace("</head>", betik + "\n</head>", 1)

def giris_kapisi(ad, icerik, araclar):
    m = re.match(r"(?:ogrenci-|tahta-|atolye-|ek-)?([a-z]+)-\d+\.html$", ad)
    if not (ad[:-5] in araclar or (m and (m.group(1) in COURSES or ad.startswith("ek-")))):
        return icerik
    return icerik.replace('<html lang="tr">', '<html lang="tr" data-giris="1">', 1).replace("</head>", GIRIS_BETIK + "\n</head>", 1)

def slug(s):
    s = s.lower()
    for a, b in zip("çğıöşü", "cgiosu"): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

# ------------------------------------------------------------------ SAYFA KABI

def simge(p=""):
    """Sekme ve ana ekran simgesi (docs/MIMARI.md 6.24)."""
    y = f"{p}assets/logo/ders-atolyesi"
    return (f'<link rel="icon" type="image/svg+xml" href="{y}-karo.svg">\n'
            f'<link rel="icon" type="image/png" sizes="32x32" href="{y}-32.png">\n'
            f'<link rel="apple-touch-icon" href="{y}-180.png">')

def page(title, body, css_depth=0, extra_head="", cls="", script=""):
    p = "../" * css_depth
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} · {esc(SITE['title'])}</title>
{simge(p)}
<link rel="stylesheet" href="{p}css/site.css">
{extra_head}
</head>
<body class="{cls}">
{body}
<script src="{p}js/ayarlar.js"></script>
<script src="{p}js/site.js"></script>
<script>initTeacherBar();</script>
{script}
</body>
</html>
"""

def header(depth=0, crumbs=None):
    p = "../" * depth
    trail = ""
    if crumbs:
        parts = []
        for label, href in crumbs:
            parts.append(f'<a href="{p}{href}">{esc(label)}</a>' if href else f"<span>{esc(label)}</span>")
        trail = '<nav class="crumbs">' + '<i>/</i>'.join(parts) + '</nav>'
    return f"""<header class="top">
  <a class="brand" href="{p}index.html">
    {f'<img class="hlogo" src="{p}{SITE["logo_mark"]}" data-koyu="{p}{SITE["logo_koyu"]}" alt="{esc(SITE["logo_alt"])}">' if SITE.get("logo_mark") else '<span class="mark">DA</span>'}
    <span class="bname">{esc(SITE['title'])}</span>
  </a>
  <span class="tgezin" aria-label="Sayfa geçmişi">
    <button type="button" class="tgez" data-gez="-1" title="Geri" aria-label="Geri git"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button type="button" class="tgez" data-gez="1" title="İleri" aria-label="İleri git"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  </span>
  {trail}
  <nav id="da-dersler" hidden>{''.join(f'<a href="{p}{k}.html" data-ders="{k}">{esc(c["title"])}</a>' for k, c in COURSES.items())}</nav>
  <div class="tctl">
    <a id="obtn" class="olink" href="{p}portfolyo.html">Öğrenci</a>
    <a class="tlink tsc tonly" href="{p}scratch.html" hidden title="Öğrenci girişi gerekmeden Scratch atölyesini açar">Scratch</a>
    <a id="ibtn" class="tlink istekbtn" href="{p}istek.html" title="İstek, öneri ya da sorun bildir">İstek ve öneri</a>
  </div>
</header>"""

def foot(depth=0):
    """Altbilgi: logo yok, yalnız hazır yazı. Yazılım geliştirici panelden değiştirince
    js/site.js daAltbilgi içeriği yerinde yeniler (docs/MIMARI.md 6.23)."""
    return f"""<footer class="foot">
  <span class="fsub">{esc(SITE['subtitle'])} · <a href="{'../' * depth}lisanslar.html">Lisanslar</a></span>
</footer>"""

FOOT = foot(0)

def YUK(eid, metin="Yükleniyor…"):
    """Yükleniyor ekranı: Ders Atölyesi logosu etrafında dönen halkalar ve parıltı (css .da-yuk).
    JS hata yazınca (textContent) logo kalkar ve kutu düz yazıya döner (.da-yuk:not(:has(.da-yuk-y)))."""
    return (f'<div id="{eid}" class="note da-yuk" role="status" aria-live="polite"><span class="da-yuk-logo" aria-hidden="true">'
            f'<i class="da-yuk-h1"></i><i class="da-yuk-h2"></i><i class="da-yuk-n"></i><img src="{SITE["logo_mark"]}" alt=""></span>'
            f'<span class="da-yuk-y">{esc(metin)}</span></div>')

# ------------------------------------------------------------------ ANA SAYFA

def this_week(key):
    """Dersin materyali hazir olan aktif oturumu (Bu hafta kisayolu)."""
    c = COURSES[key]
    hazir = [f"{key}-{no}" for _, ss in c["modules"]
             for no, _, _, st in ss if st == "hazir" and f"{key}-{no}" in SESSIONS]
    if not hazir:
        return None
    has_taught = any(st == "anlatildi" for _, ss in c["modules"] for _, _, _, st in ss)
    return hazir[-1] if has_taught else hazir[0]

def week_cards():
    out = []
    for key, c in COURSES.items():
        skey = this_week(key)
        if not skey or c.get("hafta") is False:
            continue
        d = SESSIONS[skey]
        out.append(f"""      <div class="wcard" data-ders="{key}" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
        <span class="cgrade">{esc(c['grade'])} · {esc(c['title'])} · Oturum {d['no']}</span>
        <h3>{esc(d['title'])}</h3>
        <p>{esc(d['aim'])}</p>
        <div class="wbtns"><a class="btn primary" href="tahta-{skey}.html">Tahta sunumu</a>
        <a class="btn" href="{skey}.html">Oturum sayfası</a></div>
      </div>""")
    if not out:
        return '  <section class="week" hidden></section>\n'
    return """  <section class="week">
    <h2>Bu hafta</h2>
    <div class="wgrid">
""" + "\n".join(out) + """
    </div>
  </section>
"""

def build_index():
    groups = {}
    group_order = []
    gkurum = {}
    for key, c in COURSES.items():
        g = c.get("group") or "Dersler"
        if g not in groups:
            groups[g] = []
            group_order.append(g)
            gkurum[g] = kurum_of(key)
        total = sum(len(s) for _, s in c["modules"])
        ready = sum(1 for _, ss in c["modules"] for s in ss if s[3] == "hazir")
        taught = sum(1 for _, ss in c["modules"] for s in ss if s[3] in ("hazir", "anlatildi"))
        groups[g].append(f"""<a class="ccard" data-ders="{key}" href="{key}.html" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <span class="cgrade">{esc(c['grade'])}</span>
  <h2>{esc(c['title'])}</h2>
  <p>{esc(c['intro'])}</p>
  <span class="cmeta">{total} oturum · {ready} materyal hazır</span>
</a>""")
    sections = []
    for g in group_order:
        count = len(groups[g])
        extra_btn = ""
        if "Bilgi Evleri" in g:
            extra_btn = (
                '<span class="cgbtns">'
                '<a class="btn primary" href="portfolyo.html" style="font-size:14px;padding:7px 14px">Öğrenci Girişi &amp; Portfolyo</a> '
                '<a class="btn" href="blok-sozlugu.html" style="font-size:14px;padding:7px 14px">Scratch 3.0 &amp; Arduino Blok Sözlüğü</a> '
                '<a class="btn" href="kitap.html" style="font-size:14px;padding:7px 14px">Kitap: Sıfırdan Zirveye</a>'
                '</span>'
            )
        sections.append(f"""  <section class="cgroup" data-kurum="{gkurum[g]}">
    <div class="cghead"><h2>{esc(g)}</h2><span>{count} ders</span>{extra_btn}</div>
    <div class="cards">{''.join(groups[g])}</div>
  </section>""")
    body = f"""{header(0)}
<main class="wrap">
  <div id="ana-tanitim" class="tn-sayfa" hidden></div>
  <section class="hero">
    <h1>Ders Atölyesi</h1>
    <p>Haftalık oturumların tahta sunumu, sınıf defteri metinleri, görsel kod blokları
    ve bilgisayar görevleri burada toplanıyor. Çocuklar ve öğretmenler tüm derslere tek yerden ulaşır.</p>
  </section>
  <section class="pkart akapi" id="ana-kapi">
    <h2 id="ana-kapi-b">Derslere girmek için giriş yap</h2>
    <p class="note" id="ana-kapi-m">Öğrenciysen sınıf kodun ve PIN'inle, öğretmensen e-postanla giriş yap. Giriş yapınca kendi kurumunun derslerini görürsün.</p>
    <div class="ad-duzen" id="ana-kapi-d">
      <a class="btn primary" href="portfolyo.html">Öğrenci girişi</a>
      <a class="btn" href="giris.html?geri=index.html">Öğretmen girişi</a>
    </div>
  </section>
  <div id="ana-icerik" hidden>
{week_cards()}{chr(10).join(sections)}
  <section class="howto tonly-ana">
    <h3>Nasıl kullanılır</h3>
    <ol>
      <li>Kurum ve dersi seç, haftanın oturumuna gir.</li>
      <li><b>Tahta sunumunu aç</b> düğmesine bas, tam ekran yap.</li>
      <li>Oklarla ilerle. Her sayfa tek fikir, arka sıradan okunacak boyutta.</li>
      <li>Çocuklar oturum sayfasındaki <b>Renkli Kod Blokları</b>, <b>Arduino Kodu</b> ve <b>Adım Adım Öğrenci Sayfası</b> ile kendi bilgisayarlarından takip eder.</li>
      <li>Kazanım ve etkinlik metnini oturum sayfasından kopyala, sınıf defterine yaz.
        Biriken oturumlar için <a href="defter.html">toplu sınıf defteri sayfası</a> var.</li>
    </ol>
  </section>
  </div>
</main>
{FOOT}"""
    tn_dersler = []
    for key, c in COURSES.items():
        tn_dersler.append({"kod": key, "ad": c["title"], "sinif": c.get("grade", ""), "grup": c.get("group") or "Dersler",
                           "tanitim": c.get("intro", ""), "renk": c["accent"], "acik": c["accent_soft"],
                           "oturum": sum(len(s) for _, s in c["modules"])})
    tn_json = json.dumps(tn_dersler, ensure_ascii=False).replace("</", "<\\/")
    return page("Ana sayfa", body, script=f"<script>window.DA_TANITIM_DERSLER={tn_json};</script><script src=\"js/tanitim.js\"></script><script src=\"js/ara.js\"></script><script>daMufredatKapisi('ana');daTanitimAnasayfa();</script>", extra_head=search_meta(
        "Haftalık ders oturumlarının toplandığı okul ve bilgi evi sitesi: akıllı tahta sunumları, sınıf defteri "
        "metinleri, Scratch 3.0 kod blokları, Arduino kodları ve öğrenci görevleri."))

# ------------------------------------------------------------------ DERS SAYFASI

def week_banner(key):
    skey = this_week(key)
    if not skey or COURSES[key].get("hafta") is False:
        return ""
    d = SESSIONS[skey]
    return f"""<div class="wbanner"><span><b>Bu hafta:</b> Oturum {d['no']} · {esc(d['title'])}</span>
    <span class="wbtns"><a class="btn primary" href="tahta-{skey}.html">Tahta sunumu</a> <a class="btn" href="{skey}.html">Oturum sayfası</a></span></div>
  """

def build_course(key):
    c = COURSES[key]
    mods = []
    for mi, (mname, sessions) in enumerate(c["modules"], 1):
        rows = []
        for no, title, tool, st in sessions:
            label, kind = STATUS[st]
            skey = f"{key}-{no}"
            link = f"{skey}.html" if skey in SESSIONS else None
            name = f'<a href="{link}">{esc(title)}</a>' if link else esc(title)
            rows.append(f"""<tr class="st-{kind}">
  <td class="num">{no}</td>
  <td class="tt">{name}</td>
  <td class="tool">{esc(tool)}</td>
  <td><span class="pill {kind}">{esc(label)}</span></td>
</tr>""")
        mods.append(f"""<section class="module">
  <h2><span class="mi">Modül {mi}</span>{esc(mname)}</h2>
  <table class="slist"><tbody>{''.join(rows)}</tbody></table>
</section>""")
    extra = ""
    if any(s[3] == "eksik" for _, ss in c["modules"] for s in ss):
        extra = """<p class="warn">Bu dersin yıllık planının tamamı elimde yok.
        Eksik oturumların başlıklarını verirsen listeyi tamamlarım.</p>"""
    elinks = ""
    if c.get("extra_links"):
        btns = " ".join(f'<a class="btn primary" href="{esc(h)}">{esc(t)}</a>' for t, h in c["extra_links"])
        elinks = f'<div class="cextra">{btns}</div>'
    body = f"""{header(0, [(c['title'], None)])}
<main class="wrap" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="chead">
    <span class="cgrade">{esc(c['grade'])}</span>
    <h1>{esc(c['title'])}</h1>
    <p>{esc(c['intro'])}</p>
  </section>
  <section class="pkart akapi" id="ana-kapi">
    <h2 id="ana-kapi-b">Bu dersin müfredatını görmek için giriş yap</h2>
    <p class="note" id="ana-kapi-m">Öğrenciysen sınıf kodun ve PIN'inle, öğretmensen e-postanla giriş yap.</p>
    <div class="ad-duzen" id="ana-kapi-d">
      <a class="btn primary" href="portfolyo.html?geri={key}.html">Öğrenci girişi</a>
      <a class="btn" href="giris.html?geri={key}.html">Öğretmen girişi</a>
    </div>
  </section>
  <div id="ana-icerik" data-ders="{key}" data-kurum="{kurum_of(key)}" hidden>
  {elinks}{extra}
  {week_banner(key)}<div class="whaftam" data-ders="{key}" hidden></div>{''.join(mods)}
  </div>
</main>
{FOOT}"""
    return page(c["title"], body, script=f"<script>daMufredatKapisi('ders');</script>")

# ------------------------------------------------------------------ SLAYTLAR

def slide_html(s):
    if s["kind"] == "acilis":
        return f"""<div class="sl sl-acilis">
  <h2>{esc(s['title'])}</h2>
  <p class="lead">{esc(s['lead'])}</p>
  <div class="art">{s['svg'] or ''}</div>
  <p class="qbig">{esc(s['question'])}</p>
</div>"""
    if s["kind"] == "kavram":
        ex = "".join(f"<li>{esc(e)}</li>" for e in s["examples"])
        return f"""<div class="sl sl-kavram">
  <span class="kno">Kavram {s['no']}</span>
  <h2>{esc(s['name'])}</h2>
  <p class="lead">{esc(s['definition'])}</p>
  <div class="krow">
    <div class="art">{s['svg'] or ''}</div>
    <ul class="ex">{ex}</ul>
  </div>
  <p class="hand"><b>Kura sorusu:</b> {esc(s['ask'])}</p>
</div>"""
    if s["kind"] == "gorev":
        st = "".join(f"<li>{esc(x)}</li>" for x in s["steps"])
        art = f'<div class="art">{s["svg"]}</div>' if s.get("svg") else ""
        note = f'<p class="note">{esc(s["note"])}</p>' if s.get("note") else ""
        one = "" if s.get("svg") else " one"
        return f"""<div class="sl sl-gorev">
  <span class="kno">Görev {s['no']}</span>
  <h2>{esc(s['title'])}</h2>
  <div class="krow{one}">
    <ol class="steps">{st}</ol>
    {art}
  </div>
  {note}
</div>"""
    if s["kind"] == "kontrol":
        it = "".join(f'<li><span class="box"></span>{esc(x)}</li>' for x in s["items"])
        return f"""<div class="sl sl-kontrol">
  <h2>Kontrol Listesi</h2>
  <ul class="check">{it}</ul>
  <p class="note"><b>Erken bitirene:</b> {esc(s['extra'])}</p>
</div>"""
    if s["kind"] == "video":
        src = s.get("_src")
        player = (f'<video class="vid" src="{src}" controls preload="metadata" playsinline></video>'
                  if src else '')
        note = f'<p class="note">{esc(s["note"])}</p>' if s.get("note") else ""
        return f"""<div class="sl sl-video">
  <span class="kno">Video</span>
  <h2>{esc(s['title'])}</h2>
  {player}
  {note}
  <p class="hand"><b>Kura sorusu:</b> {esc(s['ask'])}</p>
</div>"""
    if s["kind"] == "kod":
        has_b = bool(s.get("blocks"))
        has_a = bool(s.get("arduino_code"))
        two = " two" if (has_b and has_a) else ""
        parts = []
        if has_b:
            parts.append(render_blocks(s["blocks"]))
        if has_a:
            parts.append(render_arduino(s["arduino_code"], "ard-sl"))
        note = f'<p class="note">{esc(s["note"])}</p>' if s.get("note") else ""
        return f"""<div class="sl sl-kod">
  <span class="kno">Kod İnceleme</span>
  <h2>{esc(s['title'])}</h2>
  <div class="kod-grid{two}">{''.join(parts)}</div>
  {note}
</div>"""
    if s["kind"] == "robotkod":
        return mbt.slayt_html(s)
    if s["kind"] == "tartisma":
        so = "".join(f"<li>{esc(q)}</li>" for q in s["sorular"])
        return f"""<div class="sl sl-tartis">
  <span class="kno">Birlikte konuşalım</span>
  <h2>Tartışma soruları</h2>
  <ul class="ex">{so}</ul>
  <p class="note">Kura çek, çıkan kişi önce kendi düşüncesini söylesin.</p>
</div>"""
    if s["kind"] == "ek":
        return f"""<div class="sl sl-ek">
  <span class="kno">Ek etkinlik · {s['sure']} dakika</span>
  <h2>{esc(s['ad'])}</h2>
  <p class="lead">{esc(s['amac'])}</p>
  <p class="note">Gerekenler: {esc(s['mlz'])}. Zaman kalırsa, Kahoot yerine ya da erken bitirenlerle yapılır.</p>
  <p class="penler"><a class="pendug" data-pen="{esc(s['ad'])}" href="{s['adres']}">Etkinliği aç</a></p>
</div>"""
    if s["kind"] == "son":
        return f"""<div class="sl sl-son">
  <span class="kno">Dersi pekiştir</span>
  <h2>Sıra sende</h2>
  <div class="penkart">{s['kartlar']}</div>
</div>"""
    if s["kind"] == "gunluk":
        return f"""<div class="sl sl-gunluk">
  <span class="kno">{esc(s.get("ad", "Tasarım Günlüğü"))}</span>
  <p class="qbig">{esc(s['question'])}</p>
  <p class="note">{esc(s['closing'])}</p>
</div>"""
    return ""

_SB_SWATCHES = {
    "siyah": "#111827", "lacivert": "#1e3a8a", "kırmızı": "#ef4444", "kirmizi": "#ef4444",
    "kahverengi": "#663b00", "yeşil": "#16a34a", "yesil": "#16a34a", "mavi": "#2563eb",
    "sarı": "#eab308", "sari": "#eab308", "turuncu": "#f97316", "mor": "#9333ea",
    "pembe": "#ec4899", "turkuaz": "#06b6d4", "beyaz": "#ffffff",
}
_SB_VAR_NAMES = {
    "puan", "kalan can", "kalan süre", "süre", "hız", "mavi", "yeşil", "can",
    "toplanan balon", "toplanan elma", "düşen elma", "kalan benzin", "zar", "zar2", "atış",
    "atisYapiliyor", "atisyapiliyor", "tozadedi", "bolge", "bölge", "skor", "seviye",
    "puan1", "puan2", "sayac", "sayaç", "değişkenim", "mesafe", "sicaklik", "sıcaklık",
}
_SB_EK = {"degisken": set(), "algi": ()}  # derse özel değişken ve algılayıcı adları (mbot_sayfa.py doldurur, boşaltır)
_SB_SENSING_REPORTERS = {"y konumu", "x konumu", "farenin x'i", "farenin y'si", "zamanlayıcı", "kostüm numarası", "dekor adı"}

def _sb_swatch_color(label):
    low = label.lower()
    for k, col in _SB_SWATCHES.items():
        if k in low:
            return col
    return "#334155"

def _fmt_inline_tokens(raw, parent_cat=""):
    """Ham Scratch blok metnini gercek Scratch 3.0 kapsul, altigen kosul, degisken, operator ve renk kutularina cevirir."""
    out = []
    i = 0
    n = len(raw)
    while i < n:
        ch = raw[i]
        # 1) Renk kutusu: [Siyah Duvar], [Kahverengi Zemin] (ama sadece [Kukla] etiketleri degil)
        if ch == "[":
            end = raw.find("]", i + 1)
            if end > i + 1:
                inner = raw[i + 1:end]
                low = inner.lower()
                if any(k in low for k in _SB_SWATCHES) and ("rengi" in raw[end:end + 12].lower() or "duvar" in low or "zemin" in low or "çıkış" in low or "çizgi" in low):
                    col = _sb_swatch_color(inner)
                    out.append(f'<span class="sb-swatch" title="{esc(inner)}"><i style="background:{col}"></i>{esc(inner)}</span>')
                else:
                    out.append(f'<span class="sb-tag">{esc(inner)}</span>')
                i = end + 1
                continue
        # 2) Altigen boolean kosul: <...> (icinde < veya > olabilir; eslesen kapanisi bul)
        if ch == "<":
            # Scratch ifadelerinde '<' kosul acilisi: sagda en az 3 karakter + eslesen '>' (operator '<' bosluklu ' < ' olur)
            is_op_lt = (i > 0 and raw[i - 1] == " " and i + 1 < n and raw[i + 1] == " ")
            if not is_op_lt:
                # Parantez derinligine dikkat ederek kapanan '>' bul
                pdepth = 0
                j = i + 1
                ic_ac = 0  # içteki <...> koşulları
                found = -1
                while j < n:
                    c2 = raw[j]
                    if c2 == "(":
                        pdepth += 1
                    elif c2 == ")":
                        pdepth = max(0, pdepth - 1)
                    elif c2 == "<" and pdepth == 0 and not (raw[j - 1] == " " and j + 1 < n and raw[j + 1] == " "):
                        ic_ac += 1
                    elif c2 == ">" and pdepth == 0:
                        # ' > ' operatoru degilse kapat
                        if not (j > i + 1 and raw[j - 1] == " " and j + 1 < n and raw[j + 1] == " "):
                            if ic_ac:
                                ic_ac -= 1
                            else:
                                found = j
                                break
                    j += 1
                if found > i + 1:
                    inner = raw[i + 1:found]
                    ilow = inner.lower()
                    bcls = "sb-b-op" if (any(op in inner for op in (" = ", " < ", " > ", " ve ", " veya ")) or "değil" in ilow) else "sb-b-sens"
                    out.append(f'<span class="sb-bool {bcls}">{_fmt_inline_tokens(inner, "bool")}</span>')
                    i = found + 1
                    continue
        # 3) Yuvarlak girdi / raporlayici / acilir menu: (...)
        if ch == "(":
            pdepth = 1
            j = i + 1
            while j < n and pdepth > 0:
                if raw[j] == "(":
                    pdepth += 1
                elif raw[j] == ")":
                    pdepth -= 1
                j += 1
            if pdepth == 0:
                inner = raw[i + 1:j - 1]
                ilow = inner.strip().lower()
                if "(" in inner or "rastgele sayı" in ilow or " + " in inner or " - " in inner or " * " in inner or " / " in inner:
                    out.append(f'<span class="sb-rep sb-rep-op">{_fmt_inline_tokens(inner, "op")}</span>')
                elif _SB_EK["algi"] and ilow.startswith(_SB_EK["algi"]):
                    out.append(f'<span class="sb-rep sb-rep-sens">{esc(inner)}</span>')
                elif ilow in _SB_EK["degisken"]:
                    out.append(f'<span class="sb-rep sb-rep-var">{esc(inner)}</span>')
                elif ilow in _SB_SENSING_REPORTERS:
                    rcls = "sb-rep-mot" if "konumu" in ilow else ("sb-rep-looks" if "kostüm" in ilow or "dekor" in ilow else "sb-rep-sens")
                    out.append(f'<span class="sb-rep {rcls}">{esc(inner)}</span>')
                elif ilow in _SB_VAR_NAMES and parent_cat != "variables":
                    out.append(f'<span class="sb-rep sb-rep-var">{esc(inner)}</span>')
                elif re.match(r"^-?\d+(?:[.,]\d+)?$", inner.strip()) or len(inner) > 18 or "!" in inner or "?" in inner or ":" in inner:
                    out.append(f'<span class="sb-val">{esc(inner)}</span>')
                else:
                    # Acilir menu secenegi (sol-sag, oyun, sag ok, tumu, Shark, Puan...)
                    out.append(f'<span class="sb-drop">{esc(inner)} <em>▾</em></span>')
                i = j
                continue
        out.append(esc(ch))
        i += 1
    return "".join(out)

def _fmt_block_text(text, cat=""):
    """Scratch blok metnindeki (deger), <kosul> ve [renk] parcalarini bicimler."""
    return _fmt_inline_tokens(text, cat)

def _sb_is_hat(cat, txt):
    low = txt.strip().lower()
    if cat in ("events", "myblocks"):
        return True
    if low.startswith(("⚑", "ikiz olarak", "tanımla", "void setup", "void loop", "başladığında")):
        return True
    return False

def _sb_is_c_open(cat, txt):
    low = txt.strip().lower()
    if cat == "end" or low in ("son", "değilse"):
        return False
    if any(k in low for k in ("sürekli tekrarla", "defa tekrarla", "olana kadar tekrarla")):
        return True
    if low.startswith("eğer ") and low.endswith("ise"):
        return True
    return False

def _sb_is_loop(txt):
    low = txt.strip().lower()
    return any(k in low for k in ("sürekli tekrarla", "defa tekrarla", "olana kadar tekrarla"))

def _sb_is_cap(cat, txt):
    low = txt.strip().lower()
    return low.startswith(("sürekli tekrarla", "durdur (", "bu ikizi sil"))

def render_blocks(blocks, asama=None, kart_asama=1):
    """asama(cat, txt) -> blogun eklenecegi ders adimi (1, 2, 3). Kartin adimindan
    sonraki adima ait bloklar soluk ve "N. adımda" etiketiyle cizilir.
    Blokta 4. deger True ise yanina "YENİ KOD BLOĞU" yazilir (6.9.2)."""
    if not blocks:
        return ""
    # Duz (cat, txt, ind) listesini gercek ic ice Scratch 3.0 C-blok agacina cevir
    root = []
    # Stack elemanlari: (node_dict, indent_level, active_branch_list)
    stack = []

    def cur_list():
        return stack[-1][2] if stack else root

    for cat, txt, ind, *ek in blocks:
        low = txt.strip().lower()
        # Kapanis ("end" / "son")
        if cat == "end" or low == "son":
            while stack and stack[-1][1] >= ind:
                stack.pop()
            continue
        # "değilse" (if-else orta agzi)
        if low == "değilse" and stack:
            while len(stack) > 1 and stack[-1][1] > ind:
                stack.pop()
            if stack and stack[-1][0]["type"] == "c":
                stack[-1][0]["else_body"] = []
                stack[-1] = (stack[-1][0], stack[-1][1], stack[-1][0]["else_body"])
                continue
        # Girinti geri cekildiyse acik C-bloklari otomatik kapat
        while stack and ind <= stack[-1][1]:
            stack.pop()

        if _sb_is_c_open(cat, txt):
            node = {"type": "c", "cat": cat, "txt": txt, "body": [], "else_body": None, "yeni": bool(ek and ek[0])}
            cur_list().append(node)
            stack.append((node, ind, node["body"]))
        else:
            node = {"type": "blk", "cat": cat, "txt": txt, "yeni": bool(ek and ek[0])}
            cur_list().append(node)

    # Adim isaretleme: kartin adimindan sonraki bloklar "sonra" olur
    def isaretle(nodes, ust=0):
        for nd in nodes:
            a = max(ust, asama(nd["cat"], nd["txt"]) if asama else 1)
            nd["sonra"] = a if a > kart_asama else 0
            if nd["type"] == "c":
                isaretle(nd["body"], a if a > kart_asama else 0)
                if nd["else_body"] is not None:
                    isaretle(nd["else_body"], a if a > kart_asama else 0)

    def anlamli(nd):
        if nd.get("sonra"):
            return False
        low = nd["txt"].strip().lower()
        if nd["type"] == "blk":
            return not (_sb_is_hat(nd["cat"], nd["txt"]) or (nd["cat"] == "control" and "bekle" in low))
        return any(anlamli(c) for c in nd["body"] + (nd["else_body"] or []))

    def en_buyuk(nodes):
        m = 0
        for nd in nodes:
            m = max(m, nd.get("sonra", 0))
            if nd["type"] == "c":
                m = max(m, en_buyuk(nd["body"] + (nd["else_body"] or [])))
        return m

    def hepsini(nodes, a):
        for nd in nodes:
            nd["sonra"] = a
            if nd["type"] == "c":
                hepsini(nd["body"] + (nd["else_body"] or []), a)

    if asama:
        isaretle(root)
        # Bir betik (sapka blogundan bir sonrakine) sonraki adimlar cikarilinca bos kaliyorsa tamami sonraya
        betikler, cur = [], []
        for nd in root:
            if nd["type"] == "blk" and _sb_is_hat(nd["cat"], nd["txt"]) and cur:
                betikler.append(cur); cur = []
            cur.append(nd)
        if cur:
            betikler.append(cur)
        for b in betikler:
            m = en_buyuk(b)
            if m and not any(anlamli(nd) for nd in b):
                hepsini(b, m)

    def sonra_html(nd):
        return f'<span class="sb-sonra-et">{nd["sonra"]}. adımda</span>' if nd.get("sonra") else ""

    def emit(nodes, ust_sonra=0):
        parts = []
        for idx, nd in enumerate(nodes):
            cat = esc(nd["cat"])
            txt = nd["txt"]
            sn = nd.get("sonra", 0)
            scls = " sb-sonra" if (sn and sn != ust_sonra) else ""
            set_ = sonra_html(nd) if (sn and sn != ust_sonra) else ""
            if nd.get("yeni"):
                scls += " sb-yeni"
                set_ += '<span class="sb-yeni-et">Yeni kod bloğu</span>'
            if nd["type"] == "c":
                loop_cls = " sb-loop" if _sb_is_loop(txt) else ""
                cap_cls = " sb-cap" if _sb_is_cap(nd["cat"], txt) else ""
                inner_html = emit(nd["body"], sn) or '<div class="sb-c-slot"></div>'
                else_html = ""
                if nd["else_body"] is not None:
                    e_inner = emit(nd["else_body"], sn) or '<div class="sb-c-slot"></div>'
                    else_html = f'<div class="sb-c-mid">değilse</div><div class="sb-c-body">{e_inner}</div>'
                arrow = '<span class="sb-loop-ico" aria-hidden="true">↺</span>' if _sb_is_loop(txt) else ""
                parts.append(
                    f'<div class="sb-c sb-{cat}{loop_cls}{cap_cls}{scls}">'
                    f'<div class="sb-c-head">{_fmt_block_text(txt, nd["cat"])}{set_}</div>'
                    f'<div class="sb-c-body">{inner_html}</div>'
                    f'{else_html}'
                    f'<div class="sb-c-foot">{arrow}</div>'
                    f'</div>'
                )
            else:
                hat = _sb_is_hat(nd["cat"], txt)
                cap = _sb_is_cap(nd["cat"], txt)
                cls = f'sb-blk sb-{cat}' + (' sb-hat' if hat else '') + (' sb-cap' if cap else '') + (' sb-newscript' if hat and idx > 0 else '') + scls
                parts.append(f'<div class="{cls}">{_fmt_block_text(txt, nd["cat"])}{set_}</div>')
        return "".join(parts)

    return f'<div class="sb-stack" aria-label="Scratch 3.0 kod blokları">{emit(root)}</div>'

def render_arduino(code, cid="ardcode", ad="Arduino C++ · Tinkercad Circuits"):
    if not code:
        return ""
    return f"""<div class="ard-box">
  <div class="ard-head"><span>{esc(ad)}</span><button class="cbtn" type="button" data-t="{esc(cid)}">Kodu kopyala</button></div>
  <pre class="ard-pre" id="{esc(cid)}">{esc(code.strip())}</pre>
</div>"""

# Öğrenci köşesindeki her şeyi tahtada bulunan dersler: köşe öğretmende gizlenir (6.94). Robotik ve mBot köşesinde örnek dosya da var, orada kalır.
KOSESI_TAHTADA = ("dijital", "tasarim")

def arac_adi(d):
    """Görev slaytında aranacak kısa araç adı: 'Atölyeyi aç: Dosya Doktoru' -> 'Dosya Doktoru'"""
    m = re.match(r"Atölyeyi aç: (.+)$", d.get("tool_open") or "")
    return m.group(1) if m else d.get("tool_name") or re.split(r" \(| ve |,", d.get("tool") or "")[0]

def arac_slaytlari(d):
    """Aracın kullanıldığı görev slaytlarının sırası. Slaytta adı geçmiyorsa bütün görevlerde durur."""
    gorev = [i for i, s in enumerate(d["slides"]) if s["kind"] == "gorev"]
    ad = arac_adi(d).split(" ")[0].lower()
    gecen = [i for i in gorev for s in [d["slides"][i]] if ad in " ".join([s["title"], *s["steps"], s.get("note") or ""]).lower()]
    return gecen or gorev

def pen_dugme(metin, adres, ana=True, ad=None):
    """Tahtadan açılan sayfa: bu sitedeki araç tahtanın üstünde pencerede, başka site yeni sekmede açılır (çoğu site çerçevede açılmaz)."""
    sinif = "pendug" if ana else "pendug iki"
    if adres.startswith("http"):
        return f'<a class="{sinif}" href="{esc(adres)}" target="_blank" rel="noopener">{esc(metin)}</a>'
    return f'<a class="{sinif}" data-pen="{esc(ad or metin)}" data-kalsin href="{esc(adres)}">{esc(metin)}</a>'

def arac_dugmeleri(d):
    if d["course"] not in KOSESI_TAHTADA or not d.get("tool_url"):
        return ""
    short = re.sub(r"\s*\(.*?\)", "", d.get("tool") or "Araç").strip()
    l = [pen_dugme(d.get("tool_open") or f"{short}'i aç", d["tool_url"], ad=arac_adi(d))]
    l += [pen_dugme(t, h, False) for t, h in d.get("student_links", []) if not h.endswith((".sb3", ".sb2"))]
    return f'<p class="penler">{" ".join(l)}</p>'

def tahta_slaytlari(skey):
    """Tahtada gösterilen sayfalar: dersin slaytları, kapanıştan önce tartışma ve ek etkinlik, en sonda pekiştirme (6.94).
    d["slides"] değişmez: katalog ve ders akışı onu okur."""
    d = SESSIONS[skey]
    sl = list(d["slides"])
    ara = []
    if d.get("discussion"):
        ara.append({"kind": "tartisma", "sorular": d["discussion"]})
    e = okl.EK.get(skey)
    if e:
        ara.append({"kind": "ek", "ad": e["ad"], "amac": e["amac"], "sure": e["sure"], "mlz": e["mlz"], "adres": f"ek-{skey}.html"})
    yer = len(sl) - 1 if sl[-1]["kind"] == "gunluk" else len(sl)
    sl[yer:yer] = ara
    k = []
    def kart(ad, alt, adres, ek):
        k.append(f'<a class="penk" {ek} href="{esc(adres)}"><b>{esc(ad)}</b><span>{esc(alt)}</span></a>')
    if skey in STUDENT:
        kart("Adım adım öğrenci sayfası", "Konuyu kendi hızında bir daha yap", f"ogrenci-{skey}.html", 'data-pen="Adım adım öğrenci sayfası"')
    if skey in ANLAMA:
        kart("Konuyu anladın mı?", "Her kısım için “Anladım” ya da “Anlamadım” de", anlama_url(skey), 'data-pen="Konuyu anladın mı?"')
    if d["kahoot"].get("url"):
        kart("Kahoot'u başlat", f"{d['kahoot']['count']} soru, yeni sekmede açılır", d["kahoot"]["url"], 'data-kahoot target="_blank" rel="noopener" hidden')
    if k:
        sl.append({"kind": "son", "kartlar": "".join(k)})
    return sl

def build_board(skey):
    d = SESSIONS[skey]
    c = COURSES[d["course"]]
    for s in d["slides"]:
        if s["kind"] == "video" and d.get("video"):
            s["_src"] = d["video"]
    liste, arac = tahta_slaytlari(skey), arac_dugmeleri(d)
    aracli = set(arac_slaytlari(d)) if arac else set()
    def icerik(i, s):
        h = slide_html(s)
        if i in aracli:  # görev slaytı kapanıştan öncedir: sırası d["slides"] ile aynı
            h = h[:h.rindex("</div>")] + arac + "\n</div>"
        return h
    slides = "".join(f'<section class="slide" data-i="{i}">{icerik(i, s)}</section>'
                     for i, s in enumerate(liste))
    n = len(liste)
    body = f"""<div class="board" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <div class="bbar">
    <a class="bx" href="{d['course']}-{d['no']}.html">&larr; Oturum sayfası</a>
    <span class="btitle">Oturum {d['no']} · {esc(d['title'])}</span>
    <span class="blinks tonly" data-sk="{d['course']}-{d['no']}" hidden></span>
    <span class="bnav">
      <span id="cnt">1 / {n}</span>
      <button id="fs" title="Tam ekran (F)" aria-label="Tam ekran">⛶</button>
      <button id="pr" title="Yazdır / PDF" aria-label="Yazdır">⎙</button>
    </span>
  </div>
  <div class="stage">{slides}</div>
  <button class="edge prev" id="eprev" type="button" aria-label="Önceki sayfa">
    <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
      <path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="2.6"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <button class="edge next" id="enext" type="button" aria-label="Sonraki sayfa">
    <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
      <path d="M9 4 L17 12 L9 20" fill="none" stroke="currentColor" stroke-width="2.6"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <div class="prog"><span id="pbar"></span></div>
</div>"""
    return page(f"Tahta · Oturum {d['no']}", body, cls="boardpage", extra_head=robot_css(d),
                script='<script>initBoard();initLinks();</script>' + (ROBOT_JS if d["course"] == mbt.DERS else ""))

# ------------------------------------------------------------------ OTURUM SAYFASI

def flow_steps(skey, d):
    """Ders islenis sirasina gore adimlar. Her adim bir dugme olur."""
    steps = []
    steps.append({"k": "tahta", "t": "Tahta sunumunu aç",
                  "s": "Akıllı tahtada tam ekran, oklarla ilerle",
                  "href": f"tahta-{skey}.html", "blank": False})
    vi = next((i for i, s in enumerate(d["slides"]) if s["kind"] == "video"), None)
    if vi is not None:
        steps.append({"k": "video", "t": "Videoyu göster",
                      "s": "Sessiz, altyazılı — altyazıları sesli okut",
                      "href": f"tahta-{skey}.html#{vi + 1}", "blank": False})
    if skey in STUDENT and STUDENT[skey].get("video"):
        vt, vs = STUDENT[skey].get("video_step", ("Tinkercad videosunu göster",
                                                    "43 saniye, sesli ve altyazılı — önce bunu izlet"))
        steps.append({"k": "tvideo", "t": vt,
                      "s": vs,
                      "href": f"ogrenci-{skey}.html#1", "blank": False})
    if skey in STUDENT:
        steps.append({"k": "ogrenci", "t": "Öğrenci adım adım sayfasını aç",
                      "s": "Öğrenciler kendi bilgisayarından takip eder, sesli dinleyebilir",
                      "href": f"ogrenci-{skey}.html", "blank": False})
    gorevler = [s for s in d["slides"] if s["kind"] == "gorev"]
    if gorevler:
        tname = d.get("tool_name") or d.get("tool") or ""
        steps.append({"k": "arac", "t": f"{tname} görevini aç" if tname and tname != "—"
                      else "Bilgisayar görevini aç",
                      "s": "Önce sen göster, sonra öğrenciler yapsın"
                           + (f" · açılmazsa {' ya da '.join(t for t, _ in backup_links(d))}" if backup_links(d) else ""),
                      "href": d.get("tool_url"), "blank": True, "need": "arac"})
    if d["kahoot"]["count"]:
        steps.append({"k": "kahoot", "t": "Kahoot'u başlat",
                      "s": f"{d['kahoot']['count']} soru · öğrenciler PIN ve takma adla katılır",
                      "href": d["kahoot"].get("url"), "blank": True, "need": "kahoot"})
    steps.append({"k": "defter", "t": "Sınıf defterine yaz",
                  "s": "Kazanım ve etkinlik metnini kopyala",
                  "href": "#defter", "blank": False})
    return steps

def flow_html(skey, d):
    out = []
    for i, s in enumerate(flow_steps(skey, d), 1):
        need = s.get("need", "")
        href = s.get("href") or ""
        blank = ' target="_blank" rel="noopener"' if s.get("blank") and href else ""
        out.append(f"""<li class="fstep" data-k="{s['k']}" data-need="{need}">
  <span class="fno">{i}</span>
  <span class="ftxt"><b>{esc(s['t'])}</b><i>{esc(s['s'])}</i></span>
  <a class="fgo" href="{esc(href)}"{blank} data-href="{esc(href)}">Aç</a>
  <button class="fdone" type="button" aria-label="Bitti olarak işaretle">✓</button>
</li>""")
    return f"""<section class="panel flow" data-sk="{skey}">
  <h3>Ders akışı</h3>
  <p class="note">Sırayla ilerle. Her adımı bitirince sağdaki tiki işaretle; sıradaki adım öne çıkar.</p>
  <ol class="flist">{''.join(out)}</ol>
  <div class="factions">
    <a class="btn fedit" href="ogretmen.html?o={skey}">Öğretmen panelinde düzenle</a>
    <button class="btn freset" type="button">Akışı sıfırla</button>
  </div>
</section>"""

# ------------------------------------------------------------------ ÖRNEK SCRATCH DOSYALARI (SQL 36, js/ornek.js)
ORNEK_KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

def ornek_btn(yol, metin, konu="", sinif="btn"):
    """Örnek .sb2/.sb3 indirme düğmesi. Dosya depoda duruyorsa düz bağlantıdır; depodan kaldırılınca (dosyalar
    veritabanında, SQL 36) adres sayfaya hiç yazılmaz. Öğrenci izin ister, öğretmen verir; js/ornek.js (6.25)."""
    ad = os.path.basename(yol)
    ortak = f'class="{sinif}" data-ornek="{esc(ad)}" data-konu="{esc(konu)}"'
    if os.path.exists(os.path.join(ORNEK_KOK, yol)):
        return f'<a {ortak} href="{esc(yol)}" download>{metin}</a>'
    return f'<button type="button" {ortak}>{metin}</button>'

def ornek_panel(skey, d):
    """Öğrencinin izin durumu; boş ve gizli gelir, js/ornek.js yalnız girişli öğrenciye doldurur."""
    return f'<section class="panel ornek-durum" id="ornek-durum" data-konu="{skey}" aria-live="polite" hidden></section>' if d.get("sb3_file") else ""

ORNEK_JS = '<script src="js/ornek.js"></script><script>daOrnek();</script>'

def student_corner(skey, d):
    links = []
    if skey in STUDENT:
        links.append(("Adım adım öğrenci sayfası", f"ogrenci-{skey}.html", False, False))
    if d.get("tool_url"):
        short = re.sub(r"\s*\(.*?\)", "", d.get("tool") or "Araç").strip()
        links.append((d.get("tool_open") or f"{short}'i aç", d["tool_url"], True, False))
    for label, href in d.get("student_links", []):
        dl = href.endswith((".sb3", ".sb2"))
        links.append((label, href, href.startswith("http"), dl))
    if not links:
        return ""
    btns = " ".join(
        ornek_btn(h, esc(t), skey) if dl else
        f'<a class="btn{" primary" if i == 0 else ""}" href="{esc(h)}"'
        + (' target="_blank" rel="noopener"' if ext else "")
        + f">{esc(t)}</a>"
        for i, (t, h, ext, dl) in enumerate(links))
    # Öğretmende gizli: hepsi tahta sunumunun içinde (6.94). Öğrencide durur, adım adım sayfasına buradan girer.
    return f"""<section class="panel spanel{' yalniz-ogr' if d['course'] in KOSESI_TAHTADA else ''}">
    <h3>Öğrenci köşesi</h3>
    <div class="sbtns">{btns}</div>
    <p class="note">Takılırsan parmak kaldır. Gerçek adını hiçbir siteye yazma.</p>
  </section>

  """

def yol_html(d):
    """Cocuk Universitesi 4 yillik yolunda bu oturumun yeri (data.COCUK_UNI_YOL)."""
    if not d.get("yol"):
        return ""
    ders = COURSES[d["course"]]["title"]
    adim = "".join(
        f'<li class="{"now" if baslik == ders else ""}"><b>{esc(yil)} · {esc(sinif)}</b>'
        f'<span>{esc(baslik)}</span><i>{esc(ne)}</i></li>'
        for yil, sinif, baslik, ne in data.COCUK_UNI_YOL)
    return f"""<section class="panel yol4">
    <h3>4 yıllık yolda bu ders</h3>
    <ol class="yol-list">{adim}</ol>
    <p class="yol-bu"><b>Bu oturum neyi hazırlıyor?</b> {esc(d["yol"])}</p>
  </section>

  """

def spiral_html(d):
    sp = d.get("spiral")
    if not sp:
        return ""
    std = f'<p class="std-tag"><b>Müfredat Referansı:</b> {esc(d["standards"])}</p>' if d.get("standards") else ""
    return f"""<section class="panel">
    <h3>Sarmal bağlantı haritası</h3>
    <div class="spiral-grid">
      <div class="sp-card prev"><b>⏮ Önceki haftalardan</b><p>{esc(sp['prev'])}</p></div>
      <div class="sp-card now"><b>Bu hafta yeni</b><p>{esc(sp['new'])}</p></div>
      <div class="sp-card next"><b>⏭ Sonraki haftaya köprü</b><p>{esc(sp['next'])}</p></div>
    </div>
    {std}
  </section>
"""

def assets_pack_html(skey, d):
    assets = d.get("assets")
    if not assets:
        return ""
    cards = []
    for a in assets:
        tur = a["tur"]
        cls = "dekor" if tur == "Dekor" else "kukla"
        fname = a.get("indir") or os.path.basename(a["dosya"])
        ext = os.path.splitext(fname)[1].lower() or ".svg"
        cards.append(f"""<article class="acard ac-{cls}">
      <div class="athumb"><img src="{esc(a['dosya'])}" alt="{esc(a['ad'])}" loading="lazy"></div>
      <div class="ainfo">
        <span class="apill {cls}">{esc(tur)}</span>
        <h4>{esc(a['ad'])}</h4>
        <p>{esc(a['ipucu'])}</p>
        <a class="btn" href="{esc(a['dosya'])}" download="{esc(fname)}">{esc(tur)} İndir ({esc(ext)})</a>
      </div>
    </article>""")
    if d.get("assets_not"):  # adları koda uyan paket: kütüphaneden seçmek adı bozar (6.9.2)
        return f"""<section class="panel" id="varliklar">
    <h3>Dekor ve Kukla Paketi (İndir ve Scratch’e Yükle)</h3>
    <p class="note">Hepsini şimdi indir. Hangisini nereye yükleyeceğin aşağıdaki kartlarda yazıyor.</p>
    <p class="note"><b>Dikkat:</b> {esc(d["assets_not"])}</p>
    <div class="agrid">{''.join(cards)}</div>
  </section>
"""
    return f"""<section class="panel" id="varliklar">
    <h3>Dekor ve Kukla Paketi (İndir ve Scratch’e Yükle)</h3>
    <p class="note"><b>Nasıl yüklenir?</b> 1) Aşağıdaki dekor ve kuklaları Scratch kütüphanesinden seçebilir ya da tek tıkla bilgisayarına indirip yükleyebilirsin.
    2) Scratch’te sağ alttaki <b>Dekor Yükle</b> (sahne resmi) veya <b>Kukla Yükle</b> (kedi simgesi) düğmesine bas.
    3) İndirdiğin dosyayı seç!</p>
    <div class="agrid">{''.join(cards)}</div>
  </section>
"""

def _why_html(nedenler, baslik="Neden Bu Komutları Ekledik?"):
    if not nedenler:
        return ""
    lis = "".join(f'<li><b>{esc(k)}{"" if k.endswith("?") else ":"}</b> {esc(v)}</li>' for k, v in nedenler)
    return f'<div class="sg-why"><h5>{esc(baslik)}</h5><ul>{lis}</ul></div>'

def _scenario_html(sc, sb_file, skey):
    if not sc:
        return ""
    ext = os.path.splitext(sb_file or "")[1].lower() or ".sb2"
    dl_btn = ornek_btn(sb_file, f"Hazır Örnek Projeyi İndir ({esc(ext)})", skey) if sb_file else ""
    bonus_html = ""
    if sc.get("bonus"):
        brows = "".join(
            f'<div class="sc-bonus-row"><div><b>{esc(bt)}</b><p>{esc(bd)}</p></div>'
            + ornek_btn(bh, f"İndir ({esc(os.path.splitext(bh)[1].lower())})", skey) + '</div>'
            for bt, bh, bd in sc["bonus"]
        )
        bonus_html = f'<div class="sc-bonus"><h4>Ek / İleri Örnek Projeler (Aynı Hafta Arşivi)</h4>{brows}</div>'
    return f"""<div class="sc-box">
      <div class="sc-head">
        <div><span class="apill dekor">Oyunun Kodlama Senaryosu</span><h4>{esc(sc['ad'])}</h4></div>
        {dl_btn}
      </div>
      <p class="sc-story">{esc(sc['hikaye'])}</p>
      <div class="sc-rules">
        <div class="sc-rule"><b>Nasıl Oynanır?</b><p>{esc(sc['kontroller'])}</p></div>
        <div class="sc-rule ok"><b>Kazanma Kuralı</b><p>{esc(sc['kazanma'])}</p></div>
        <div class="sc-rule bad"><b>Kaybetme / Bitiş</b><p>{esc(sc['kaybetme'])}</p></div>
      </div>
      {bonus_html}
    </div>"""

def _amac_html(am):
    """Projenin amacı: neden yapıyoruz, ne katacak, bitince ne olacak (6.9.2)."""
    if not am:
        return ""
    kz = "".join(f"<li><b>{esc(k)}.</b> {esc(v)}</li>" for k, v in am["kazan"])
    pr = "".join(f"<span>{esc(x)}</span>" for x in am["parcalar"])
    return f"""<section class="panel pj-amac" id="amac">
    <h3>Bu projeyi neden yapıyoruz?</h3>
    <p>{esc(am["neden"])}</p>
    <div class="pj-iki"><div><h4>Sana ne katacak?</h4><ul>{kz}</ul></div>
    <div><h4>Bitince elinde ne olacak?</h4><p>{esc(am["sonuc"])}</p><h4>Oyunun parçaları</h4><div class="sp-specs">{pr}</div></div></div>
  </section>
"""

def _yap_html(g, sinif="yapli"):
    return f'<ol class="{sinif}">{"".join(f"<li>{esc(x)}</li>" for x in g["yap"])}</ol>' if g.get("yap") else ""

def _dene_html(g):
    return f'<p class="sdene"><b>▶ Dene:</b> {esc(g["dene"])}</p>' if g.get("dene") else ""

def _gorsel_html(g, d):
    """Kartta kullanılacak resimler; dosya kartın içinden, koda uyan adıyla iner."""
    ad = {os.path.basename(a["dosya"]): a for a in d.get("assets") or []}
    return ('<div class="sgor">' + "".join(
        f'<figure><img src="{esc(ad[f]["dosya"])}" alt="{esc(a)}" loading="lazy"><figcaption>{esc(a)}</figcaption>'
        f'<a class="btn" href="{esc(ad[f]["dosya"])}" download="{esc(ad[f]["indir"])}" aria-label="{esc(a)} dosyasını indir">İndir</a></figure>'
        for f, a in g["gorsel"]) + "</div>") if g.get("gorsel") else ""

def _tablo_html(g):
    if g.get("degiskenler"):
        bas, sat = ["Değişken", "Başlangıç", "Görevi"], [[v["ad"], v["baslangic"], v["gorev"]] for v in g["degiskenler"]]
    elif g.get("tablo"):
        bas, sat = g["tablo"]
    else:
        return ""
    return ('<div class="vr-kay"><table class="vr-tab"><tr>' + "".join(f"<th>{esc(b)}</th>" for b in bas) + "</tr>"
            + "".join("<tr>" + "".join(f"<td>{'<b>' + esc(h) + '</b>' if i == 0 else esc(h)}</td>" for i, h in enumerate(r)) + "</tr>" for r in sat)
            + "</table></div>")

def _betik_html(g):
    """Akışlı oturumda betikler: yeni betik mi, var olana ekleme mi, başlıkta yazar."""
    out = ""
    for ad, blk in g.get("scripts") or []:
        ekle = any(len(b) > 3 and b[3] for b in blk)
        et = ('<span class="sb-yeni-et">Yeni kod bloğu</span> yazanları ekle, öbürleri zaten var' if ekle else "Yeni betik: hepsini sıfırdan diz")
        out += f'<div class="sg-script ak-kod"><div class="sg-stitle">{esc(ad)}<span class="sg-durum">{et}</span></div>{render_blocks(blk)}</div>'
    return out

def akis_html(skey, d):
    """Akışını kendi veren oturum (guide'larda "asama"): kartlar yazıldığı sırayla dizilir (6.9.2)."""
    guides, kart = d["sprite_guides"], []
    for i, g in enumerate(guides, 1):
        if g.get("asama"):
            a = g["asama"]
            kart.append(f'<div class="sg-asama a{(a["no"] - 1) % 3 + 1}"><span class="sg-asama-no">{a["no"]}. ADIM</span><b>{esc(a["baslik"])}</b><p>{esc(a["metin"])}</p></div>')
        ay = g.get("ayarlar")
        ayar = f'<div class="sp-specs"><span><b>Büyüklük:</b> {esc(ay["boyut"])}</span><span><b>Yeri:</b> {esc(ay["konum"])}</span></div>' if ay else ""
        kart.append(f"""<article class="sgcard sg-{esc(g['kind'])}">
      <div class="sghead"><span class="sgno">{i}</span><div><h4>{esc(g['adim'])}</h4><span class="sgtarget">{esc(g['hedef'])}</span></div></div>
      <p class="sgdesc">{esc(g['aciklama'])}</p>{_yap_html(g)}{_gorsel_html(g, d)}{ayar}{_tablo_html(g)}{_betik_html(g)}{_dene_html(g)}{_why_html(g.get("nedenler"), "Neden böyle yaptık?")}
    </article>""")
    son = {}  # her betiğin son hâli: çocuk kendi kodunu bununla karşılaştırır
    for g in guides:
        for ad, blk in g.get("scripts") or []:
            son[ad] = [b[:3] for b in blk]
    tum = "".join(f'<div class="sg-script ak-kod"><div class="sg-stitle">{esc(ad)}</div>{render_blocks(b)}</div>' for ad, b in son.items())
    basliklar = "".join(f'<li><b>{esc(g["asama"]["baslik"])}</b></li>' for g in guides if g.get("asama"))
    ornek = (" " + ornek_btn(d["sb3_file"], "Hazır Örnek İndir", skey)) if d.get("sb3_file") else ""
    onot = f'<p class="note">{esc(d["ornek_notu"])}</p>' if d.get("ornek_notu") else ""
    return f"""<section class="panel" id="adim-kod">
    <h3>Oyunu adım adım kur</h3>
    <p class="note">Yukarıdan aşağı sırayla git. Her karttan sonra <b>▶ Dene</b> satırına bak; orada yazanı görmeden sonrakine geçme. Yanında <span class="sb-yeni-et">Yeni kod bloğu</span> yazan bloğu o kartta sen ekleyeceksin.</p>
    {_scenario_html(d.get("game_scenario"), d.get("sb3_file"), skey)}{onot}
    <ol class="ak-yol">{basliklar}</ol>
    <div class="sglist">{''.join(kart)}</div>
    <details class="k-ozet" id="tum-kod"><summary>Bütün kodların son hâli (kendi kodunla karşılaştır)</summary><p class="note">Muz2 ve Muz3 aynı kodu kullanır; yalnız -2 yerine -5 ve -7 yazar.</p>{tum}</details>
    <div class="sgfoot">
      <b>Bitirdin mi?</b> Projeni kaydet. Haftaya kaldığın yerden devam edeceksin.
      <div class="sgbtns">
        <a class="btn primary" href="portfolyo.html?oturum={esc(skey)}&amp;sekme=atolye">Sitede Scratch Aç &amp; Portfolyoma Kaydet</a>{ornek}
        <a class="btn" href="blok-sozlugu.html">Blok Sözlüğü</a>
      </div>
    </div>
  </section>
"""

def sprite_guides_html(skey, d):
    guides = d.get("sprite_guides")
    if not guides:
        return ""
    if any(g.get("asama") for g in guides):
        return akis_html(skey, d)
    sc_html = _scenario_html(d.get("game_scenario"), d.get("sb3_file"), skey)
    # Adim adim ders akisi: 1) kuklalar hareket etsin 2) dekor + sahne 3) degiskenler
    degiskenler = [v["ad"] for g in guides for v in (g.get("degiskenler") or [])]
    def asama(cat, txt):
        if cat == "variables" or any(f"({v})" in txt for v in degiskenler):
            return 3 if degiskenler else 2
        low = txt.lower()
        if "dekoruna geç" in low or "rengine değiyor mu" in low or "sonraki dekor" in low:
            return 2
        return 1
    KART_ASAMA = {"kukla": 1, "dekor": 2, "sahne_kod": 2, "degisken": 3}
    def kart_asamasi(g):
        return KART_ASAMA.get(g.get("kind"), 1) if g.get("kind") != "degisken" or degiskenler else 0
    def g_bloklar(g):
        out = []
        for _, b in (g.get("scripts") or []):
            out += b
        return out + (g.get("blocks") or [])
    sirali = sorted([g for g in guides if kart_asamasi(g)], key=kart_asamasi)
    ASAMA_METIN = {
        1: ("Kuklaları ekle ve hareket ettir",
            "Önce kuklanı sahneye koy ve tuşlarla oynat. Soluk ve kesik çizgili bloklar sonraki adımların işi; şimdilik onları atla. ▶ Yeşil bayrağa basıp dene!"),
        2: ("Sahneyi ve dekorları kur",
            "Dekorları ekle ve adlarını ver. Sonra kuklalarda <b>“2. adımda”</b> yazan blokları ekle: duvara değince kaybet, çıkışa varınca kazan. ▶ Tekrar dene!"),
        3: ("Değişkenleri ekle (puan, süre, can)",
            "Oyunun çalışıyor! Şimdi değişkenleri oluştur ve <b>“3. adımda”</b> yazan blokları yerlerine ekle. ▶ Son kez dene ve kaydet!"),
    }
    items = []
    son_asama = 0
    for idx, g in enumerate(sirali, 1):
        ka = kart_asamasi(g)
        if ka != son_asama:
            son_asama = ka
            baslik, metin = ASAMA_METIN[ka]
            yerler = [x["adim"] for x in sirali if kart_asamasi(x) < ka
                      and any(asama(c, t) == ka for c, t, _ in g_bloklar(x))]
            yer = (f'<p class="sg-asama-yer">Bu adımda eklenecek bloklar: {", ".join(esc(y) for y in yerler)}</p>' if yerler else "")
            items.append(f'<div class="sg-asama a{ka}"><span class="sg-asama-no">{ka}. ADIM</span>'
                         f'<b>{baslik}</b><p>{metin}</p>{yer}</div>')
        kind = g.get("kind", "genel")
        extra = ""
        if g.get("yok_mesaji"):
            extra += f'<div class="sg-empty">ℹ️ {esc(g["yok_mesaji"])}</div>'
        if g.get("dekorlar"):
            dks = "".join(
                f'<div class="dk-card"><div class="dk-top"><span class="apill dekor">Dekor Adı</span><code>{esc(dk["ad"])}</code></div>'
                f'<p><b>Nasıl eklenir?</b> {esc(dk["kaynak"])}</p>'
                f'<p><b>Üzerine ne yazılır?</b> {esc(dk["yazi"])}</p>'
                f'<small>{esc(dk["not"])}</small></div>'
                for dk in g["dekorlar"]
            )
            extra += f'<div class="dk-grid">{dks}</div>'
        if g.get("degiskenler"):
            vrs = "".join(
                f'<tr><td><code>{esc(v["ad"])}</code></td><td><b>{esc(v["baslangic"])}</b></td><td>{esc(v["gorev"])}</td></tr>'
                for v in g["degiskenler"]
            )
            extra += f'<div style="overflow-x:auto"><table class="vr-tab"><tr><th>Değişken Adı</th><th>Başlangıç</th><th>Oyundaki Görevi</th></tr>{vrs}</table></div>'
        if g.get("ayarlar"):
            ay = g["ayarlar"]
            chips = [
                f'<span><b>Kaynak:</b> {esc(ay["kaynak"])}</span>',
                f'<span><b>Boyut:</b> %{esc(ay["boyut"])}</span>',
                f'<span><b>Konum:</b> {esc(ay["konum"])}</span>',
                f'<span><b>Yön:</b> {esc(ay["yon"])}</span>',
                f'<span><b>Dönüş:</b> {esc(ay["donus"])}</span>',
            ]
            extra += f'<div class="sp-specs">{"".join(chips)}</div>'
        if g.get("scripts"):
            for stitle, sblocks in g["scripts"]:
                extra += f'<div class="sg-script"><div class="sg-stitle">{esc(stitle)}</div>{render_blocks(sblocks, asama, ka)}</div>'
        elif g.get("blocks"):
            extra += render_blocks(g["blocks"], asama, ka)
        extra += _why_html(g.get("nedenler"))
        desc = f'<p class="sgdesc">{esc(g["aciklama"])}</p>' if g.get("aciklama") else ""
        items.append(f"""<article class="sgcard sg-{esc(kind)}">
      <div class="sghead"><span class="sgno">{idx}</span><div><h4>{esc(g['adim'])}</h4><span class="sgtarget">{esc(g['hedef'])}</span></div></div>
      {desc}{extra}
    </article>""")
    sb_ext = os.path.splitext(d.get("sb3_file") or "")[1].lower() or ".sb3"
    sb3_btn = " " + ornek_btn(d["sb3_file"], f"Hazır Örnek ({esc(sb_ext)}) İndir", skey) if d.get("sb3_file") else ""
    return f"""<section class="panel" id="adim-kod">
    <h3>Oyunun Senaryosu ve Adım Adım Scratch 3.0 Kodlama Rehberi</h3>
    <p class="note">Önce senaryoyu oku. Sonra oyunu <b>adım adım</b> büyüt: <b>1)</b> kuklaları ekle ve hareket ettir, <b>2)</b> sahneyi ve dekorları kur{", <b>3)</b> değişkenleri ekle" if degiskenler else ""}. Her adımın sonunda yeşil bayrağa basıp dene. Her bloğun altında neden eklendiğini bulabilirsin!</p>
    {sc_html}
    <div class="sglist">{''.join(items)}</div>
    <div class="sgfoot">
      <b>Bitirdin mi?</b> Projeni sitedeki Scratch atölyesinde blokları sürükleyerek yapabilir ve tek tıkla öğrenci portfolyona kaydedebilirsin! (Hazır <code>.sb2</code>/<code>.sb3</code> örnek dosyaları Scratch sitesinde açılır.)
      <div class="sgbtns">
        <a class="btn primary" href="portfolyo.html?oturum={esc(skey)}&amp;sekme=atolye">Sitede Scratch Aç &amp; Portfolyoma Kaydet</a>{sb3_btn}
        <a class="btn" href="blok-sozlugu.html">Blok Sözlüğü</a>
      </div>
    </div>
  </section>
"""

def code_panel_html(skey, d):
    has_b = bool(d.get("blocks"))
    has_a = bool(d.get("arduino_code"))
    if not has_b and not has_a and not d.get("code_note"):
        return ""
    if d.get("amac"):  # akışlı oturumda bütün kodlar zaten "son hâli" kutusunda (6.9.2)
        return ""
    if d.get("sprite_guides") and has_b and not has_a:
        note = f'<p class="code-note">{esc(d["code_note"])}</p>' if d.get("code_note") else ""
        return f"""<section class="panel" id="kodlar">
    <h3>Dersin Ana Kod Özeti ve Mühendislik Notu</h3>
    {note}
    <details class="k-ozet"><summary>Tüm temel blok özetini tek yerde göster</summary><div style="margin-top:10px">{render_blocks(d["blocks"])}</div></details>
  </section>
"""
    cid = f"ard-{skey.replace('-', '')}"
    tabs = ""
    if has_b and has_a:
        tabs = """<div class="ctabs" role="tablist">
      <button type="button" class="on" data-cv="both">Yan Yana (Blok + Metin)</button>
      <button type="button" data-cv="blk">Sadece Bloklar</button>
      <button type="button" data-cv="ard">Sadece Arduino C++</button>
    </div>"""
        inner = f'<div class="cv-wrap" data-mode="both"><div class="cv-blk">{render_blocks(d["blocks"])}</div><div class="cv-ard" style="margin-top:12px">{render_arduino(d["arduino_code"], cid)}</div></div>'
    elif has_b:
        inner = render_blocks(d["blocks"])
    elif has_a:
        inner = render_arduino(d["arduino_code"], cid)
    else:
        inner = ""
    note = f'<p class="code-note">{esc(d["code_note"])}</p>' if d.get("code_note") else ""
    sb3 = ""
    if d.get("sb3_file"):
        sb3 = f'<p style="margin-top:12px"><a class="btn primary" href="portfolyo.html?oturum={esc(skey)}&amp;sekme=atolye">Sitede Scratch Aç &amp; Portfolyoma Kaydet</a> {ornek_btn(d["sb3_file"], "Örnek (.sb3) İndir", skey)} <a class="btn" href="blok-sozlugu.html">Blok Sözlüğü</a></p>'
    elif d.get("course") == "robotik" and ("Scratch" in (d.get("tool") or "") or "Tinkercad" in (d.get("tool") or "")):
        sb3 = f'<p style="margin-top:12px"><a class="btn primary" href="portfolyo.html?oturum={esc(skey)}&amp;sekme=atolye">Projemi Öğrenci Portfolyoma Kaydet</a> <a class="btn" href="blok-sozlugu.html">Blok Sözlüğü</a></p>'
    title = "Örnek Kod Blokları ve Arduino C++ Karşılığı" if (has_b and has_a) else ("Örnek Scratch 3.0 Kod Blokları" if has_b else "Atölye Kod Notu")
    return f"""<section class="panel" id="kodlar">
    <h3>{title}</h3>
    {tabs}{inner}{note}{sb3}
  </section>
"""

def flow120_html(d):
    fl = d.get("flow_120")
    if not fl:
        return ""
    cards = "".join(f'<div class="f120-card"><b>{esc(st)}</b><p>{esc(ds)}</p></div>' for st, ds in fl)
    return f"""<section class="panel">
    <h3>120 Dakikalık (3 × 40 dk) Ders Planı</h3>
    <div class="flow120">{cards}</div>
  </section>
"""

def plan60_html(d):
    """Dijital Dünya: müfredatın dört aşamalı 60 dakikalık düzeni (dd_kur.plan60)."""
    if not d.get("plan60"):
        return ""
    cards = "".join(f'<div class="f120-card"><b>{esc(st)}</b><p>{esc(ds)}</p></div>' for st, ds in d["plan60"])
    return f"""<section class="panel">
    <h3>60 dakikalık ders planı</h3>
    <div class="flow120 dort">{cards}</div>
  </section>
"""

def extra_boxes_html(d):
    out = ""
    if d.get("challenge") or d.get("debug_tip"):
        ch = f'<div class="challenge-box"><h4>★ Yıldızlı Meydan Okuma (Erken Bitirene)</h4><p>{esc(d["challenge"])}</p></div>' if d.get("challenge") else ""
        db = f'<div class="debug-box"><h4>Hata Avı (Debug Dedektifi)</h4><p>{esc(d["debug_tip"])}</p></div>' if d.get("debug_tip") else ""
        out += f'<div class="ext-grid">{ch}{db}</div>'
    if d.get("discussion"):
        qs = "".join(f"<li>{esc(q)}</li>" for q in d["discussion"])
        out += f'<section class="panel"><h3>Tartışma soruları</h3><ul class="disc-list">{qs}</ul></section>'
    return out

# ------------------------------------------------------------------ EK ETKİNLİK (6.46, okuldan_data.py)

EK_CSS = '<link rel="stylesheet" href="css/ek.css">'

def ek_dugme(skey):
    return f'<a class="btn" href="ek-{skey}.html">Ek etkinlik</a>\n      ' if skey in okl.EK else ""

def ek_panel(skey):
    e = okl.EK.get(skey)
    if not e:
        return ""
    return f"""<section class="panel" id="ek-etkinlik">
    <h3>Ek etkinlik: {esc(e['ad'])}</h3>
    <p>{esc(e['amac'])}</p>
    <p class="note">Süre: {e['sure']} dakika. Gerekenler: {esc(e['mlz'])}. Dersin planı aynı kalır; ısınmada, Kahoot yerine ya da erken bitirenlerle yapılabilir.</p>
    <div class="ad-duzen"><a class="btn primary" href="ek-{skey}.html">Etkinliği aç</a></div>
  </section>

  """

def ek_kaynak(e):
    """Lisansın istediği atıf: her etkinlik sayfasında durur, kaldırılmaz."""
    dis = ' target="_blank" rel="noopener"'
    l = "; ".join(f'<a href="{okl.modul_adres(m)}"{dis}>{esc(okl.MODUL[m][1])}</a>, {n}. ders “{esc(okl.MODUL[m][2][n - 1])}”' for m, n in e["kaynak"])
    return f"""<p class="ek-atif"><b>Kaynak:</b> “Yapay Zekâyı Okuldan Öğrendim”: {l}. Özgün içeriğin hakları Massachusetts Institute of Technology'ye aittir.
    Bu etkinlik oradan esinlenip 4 ve 5. sınıf için sadeleştirilerek yeniden yazıldı ve aynı lisansla paylaşılıyor:
    <a href="{okl.CC}"{dis}>CC BY-NC-SA 4.0</a>. Program sahipleri bu siteyi onaylamış ya da desteklemiş değildir.</p>"""

def build_ek(skey):
    """Tek etkinlik: tahtadan okunur adımlar, resim, sorular, öğretmene ipucu ve ekranda oyun (js/dd-atolye.js). Hiçbir şey kaydedilmez."""
    e = okl.EK[skey]
    ders, no = okl.ders_no(skey)
    if ders in COURSES:
        c = COURSES[ders]
        ac, acs, geri, dgeri = c["accent"], c["accent_soft"], f"{skey}.html", f"{ders}.html"
        konu = next(t for _, ss in c["modules"] for n, t, *_ in ss if n == no)
    else:
        ac, acs, geri, dgeri, konu = "#0b4f8c", "#e8f0f9", f"ders.html?k={skey}", f"ders.html?k={ders}", okl.ALGO_KONU[no]
    tablo = ""
    if e.get("tablo"):
        b, *g = e["tablo"]
        tablo = ('<div class="ek-tablo"><table><thead><tr>' + "".join(f"<th>{esc(x)}</th>" for x in b) + "</tr></thead><tbody>"
                 + "".join("<tr>" + "".join(f"<td>{esc(x)}</td>" for x in s) + "</tr>" for s in g) + "</tbody></table></div>")
    # _sahne resimlerinin altındaki boşluğu kırp: yükseklik son yazı satırına göre
    boy = max([float(y) for y in re.findall(r'<text x="[^"]+" y="([\d.]+)"', e["r"])] or [208]) + 12
    resim = re.sub(r'viewBox="0 0 470 \d+"', f'viewBox="0 0 470 {boy:.0f}"', e["r"], count=1)
    adim = "".join(f"<li>{esc(a)}</li>" for a in e["adim"])
    soru = "".join(f"<li>{esc(a)}</li>" for a in e["soru"])
    veri = json.dumps(e["oyun"], ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    body = f"""{header(0, [(okl.DERS[ders], dgeri), (f"Oturum {no}", geri), ("Ek etkinlik", None)])}
<main class="wrap mo ek" style="--ac:{ac};--acs:{acs}">
  <div class="ek-ders">
    <span class="cgrade">Oturum {no} · {esc(konu)}</span>
    <h1>{esc(e['ad'])}</h1>
    <p class="lead">{esc(e['amac'])}</p>
    <ul class="ek-bilgi"><li><b>Süre</b> {e['sure']} dakika</li><li><b>Gerekenler</b> {esc(e['mlz'])}</li></ul>
    <div class="ek-ust"><a class="btn primary" href="#dd">Ekranda dene</a> <button type="button" class="btn" id="ek-yazdir">Adımları yazdır</button> <a class="btn" href="{geri}">Oturuma dön</a></div>
    <figure class="ek-resim">{resim}</figure>
    {tablo}
    <h2>Nasıl yapıyoruz?</h2>
    <ol class="ek-adim">{adim}</ol>
    <h2>Birlikte konuşalım</h2>
    <ul class="ek-soru">{soru}</ul>
    <aside class="ek-ipucu tonly" hidden><b>Öğretmene ipucu:</b> {esc(e['ipucu'])}</aside>
  </div>
  <h2 class="ek-dene">Ekranda dene</h2>
  <div id="dd"></div>
  <script type="application/json" id="dd-veri">{veri}</script>
  {ek_kaynak(e)}
</main>
{FOOT}"""
    js = """<script src="js/dd-atolye.js"></script><script>document.getElementById('ek-yazdir').onclick=function(){document.body.classList.add('ek-yaz');window.print();document.body.classList.remove('ek-yaz');};
document.getElementById('dd').addEventListener('click',function(e){if(e.target.closest('[data-a=yazdir]')){document.body.classList.add('ek-kart');setTimeout(function(){document.body.classList.remove('ek-kart');},0);}},true);</script>"""
    return page(f"{e['ad']} · Ek etkinlik", body, extra_head=search_meta(f"{okl.DERS[ders]} {no}. oturum ek etkinliği: {e['ad']}. {e['amac']}")
                + "\n" + MAKINE_CSS + "\n" + OYUN12_CSS + YZ_CSS + DD_CSS + EK_CSS, script=js)

def build_okuldan():
    """Ek etkinliklerin listesi: derse göre ve kaynak modüle göre. Personel sayfasıdır; öğretmen kendi kurumunun derslerini görür."""
    dis = ' target="_blank" rel="noopener"'
    def ad(k):
        d, n = okl.ders_no(k)
        return next(t for _, ss in COURSES[d]["modules"] for m, t, *_ in ss if m == n) if d in COURSES else okl.ALGO_KONU[n]
    ders = "".join(f"""<section class="pkart ok-ders" id="{d}" data-ders="{d}"><h2>{esc(okl.DERS[d])}</h2><ul class="ok-liste">""" + "".join(
        f'<li><a href="ek-{k}.html"><span>{okl.ders_no(k)[1]}. oturum · {esc(ad(k))}</span><b>{esc(e["ad"])}</b><small>{e["sure"]} dakika</small></a></li>'
        for k, e in okl.EK.items() if okl.ders_no(k)[0] == d) + "</ul></section>" for d in okl.DERS)
    mod = ""
    for m, (_, mad, dersler) in okl.MODUL.items():
        sat = ""
        for n, dad in enumerate(dersler, 1):
            yer = "".join(f'<a class="ok-yer" data-ders="{okl.ders_no(k)[0]}" href="ek-{k}.html">{esc(okl.DERS[okl.ders_no(k)[0]])} {okl.ders_no(k)[1]}</a>'
                          for k, e in okl.EK.items() if (m, n) in e["kaynak"])
            nt = okl.ALINMAYAN.get((m, n))
            sat += f'<li><b>{n}. {esc(dad)}</b><span class="ok-yerler">{yer}</span>' + (f'<small>{esc(nt)}</small>' if nt else "") + "</li>"
        mod += f'<details class="ok-mod"><summary>{esc(mad)}<small>{len(dersler)} ders</small></summary><ul>{sat}</ul><p><a href="{okl.modul_adres(m)}"{dis}>Modülü kaynağında aç</a></p></details>'
    n_ders = sum(len(v[2]) for v in okl.MODUL.values())
    body = f"""{header(0, [("Ek etkinlikler", None)])}
<main class="wrap hesap ok">
  <section class="pkart"><h1>Ek etkinlikler</h1>
    <div id="ok-kapi"><p class="note" id="ok-yazi">Bu liste öğretmenler içindir.</p><div class="ad-duzen"><a class="btn primary" href="giris.html?geri=okuldan.html">Öğretmen girişi</a> <a class="btn" href="index.html">Ana sayfa</a></div></div>
    <p id="ok-ozet" hidden>“Yapay Zekâyı Okuldan Öğrendim” programının {len(okl.MODUL)} modülündeki {n_ders} dersin hepsi incelendi ve konusu uyan oturumlarımıza {len(okl.EK)} etkinlik olarak yerleştirildi.
      Dersin planı değişmedi; bunlar ısınmada, erken bitirenlerle ya da istediğin yerde kullanacağın eklerdir.</p>
  </section>
  <div id="ok-icerik" hidden>{ders}
  <section class="pkart"><h2>Hangi modül nereye yerleşti?</h2>{mod}
    <p class="ek-atif"><b>Lisans:</b> Özgün içeriğin hakları Massachusetts Institute of Technology'ye aittir ve <a href="{okl.CC}"{dis}>CC BY-NC-SA 4.0</a> ile sunulur.
      Etkinlikler oradan esinlenip sadeleştirilerek yeniden yazıldı ve aynı lisansla paylaşılıyor. Fotoğraf, logo ve çalışma kâğıtları alınmadı.
      Program sahipleri bu siteyi onaylamış ya da desteklemiş değildir. <a href="{okl.SITE}"{dis}>okuldanogrendim.com.tr</a></p></section></div>
</main>
{FOOT}"""
    js = """<script>document.addEventListener('dahazir',function(){if(!DA.ben)return;document.getElementById('ok-kapi').hidden=true;document.getElementById('ok-ozet').hidden=false;document.getElementById('ok-icerik').hidden=false;daDersleriSuz('#ok-icerik [data-ders]');});</script>"""
    return page("Ek etkinlikler", body, extra_head=HESAP_CSS + EK_CSS, script=js)

def session_nav_html(d):
    course = d["course"]
    no = d["no"]
    prev_k = f"{course}-{no - 1}"
    next_k = f"{course}-{no + 1}"
    pbtn = f'<a href="{prev_k}.html">&larr; Oturum {no - 1}: {esc(SESSIONS[prev_k]["title"])}</a>' if prev_k in SESSIONS else '<span></span>'
    nbtn = f'<a href="{next_k}.html">Oturum {no + 1}: {esc(SESSIONS[next_k]["title"])} &rarr;</a>' if next_k in SESSIONS else '<span></span>'
    if prev_k not in SESSIONS and next_k not in SESSIONS:
        return ""
    return f'<nav class="snav" aria-label="Oturumlar arası geçiş">{pbtn}{nbtn}</nav>'

def backup_links(d):
    bl = d.get("backup_link")
    if not bl:
        return []
    return [bl] if isinstance(bl, tuple) else list(bl)

def backup_html(d):
    txt = esc(d["backup"])
    for t, h in backup_links(d):
        txt = txt.replace(esc(t), f'<a href="{esc(h)}">{esc(t)}</a>', 1)
    return txt

CODE_TABS_JS = """<script>
document.querySelectorAll('.ctabs button').forEach(function(b){
  b.addEventListener('click',function(){
    var p=b.closest('.panel'), w=p.querySelector('.cv-wrap'), m=b.dataset.cv;
    p.querySelectorAll('.ctabs button').forEach(function(x){x.classList.toggle('on',x===b);});
    var blk=w.querySelector('.cv-blk'), ard=w.querySelector('.cv-ard');
    if(blk) blk.hidden=(m==='ard');
    if(ard) ard.hidden=(m==='blk');
  });
});
</script>"""

# ------------------------------------------------------------------ KONU KONTROLÜ (SQL 25, js/anlama.js)

def anlama_url(skey):
    """Öğrencinin konu kontrolünü yaptığı yer: adım adım sayfasının son kartı ya da oturum sayfası."""
    if skey in STUDENT:
        return f"ogrenci-{skey}.html#{len(STUDENT[skey]['steps']) + 2}"
    return f"{skey}.html#konu-kontrol"

def anlama_veri_json(skey):
    d = SESSIONS[skey]
    veri = {"kod": skey, "baslik": d["title"], "parcalar": ANLAMA.get(skey, [])}
    return json.dumps(veri, ensure_ascii=False).replace("</", "<\\/")

def anlama_kutu(skey):
    return (f'<div class="anl" data-kod="{skey}"><p class="note">Konu kontrolü yükleniyor…</p></div>'
            f'<script type="application/json" id="anlama-veri">{anlama_veri_json(skey)}</script>')

ANLAMA_JS = '<script src="js/anlama.js"></script><script>daAnlamaKur();</script>'

# ------------------------------------------------------------------ KONU KAYNAKLARI (SQL 33, js/kaynak.js)

def kaynak_panel(skey):
    """Öğretmenin Müfredat'ta bu konuya eklediği kaynaklar. Boş ve gizli gelir; js/kaynak.js yalnız giriş yapmış
    öğrenciye (kendi şubesinin öğretmeninin kaynakları) ya da öğrenci görünümündeki personele doldurup açar."""
    return f'<section class="panel konu-kaynak" id="konu-kaynak" data-konu="{skey}" hidden></section>'

KAYNAK_JS = '<script src="js/kaynak.js"></script><script>daKonuKaynak();</script>'
# Bu konunun isleri: Excel, yoklama, degerlendirme, islendi (js/konu-is.js, 6.83). Yalniz ogretmen rolunde cizilir.
KONU_IS_JS = '<script src="js/konu-is.js"></script><script>daKonuIsSayfa();</script>'

# ------------------------------------------------------------------ KONU SINAVI (SQL 28, js/sinav.js)

def sinav_kutu(skey):
    """Konu kontrolünün altında: Kahoot gibi konu sınavına giriş. Sorular ve cevap anahtarı sayfada yoktur (veritabanında).
    Dersin sınav soruları henüz yazılmadıysa (COURSES "sinav": False) kutu çizilmez."""
    if COURSES[SESSIONS[skey]["course"]].get("sinav") is False:
        return ""
    return f"""<div class="ks-giris">
    <div><b>Konu sınavı</b><span>Kahoot gibi süreli bir sınavla konuyu ne kadar anladığını gör. Konu derste işlendikten sonra açılır; sonucunu öğretmenin görür.</span></div>
    <a class="btn primary" href="sinav.html?k={skey}">Sınava gir</a>
  </div>"""

def build_sinav():
    """Konu sınavı sayfası (js/sinav.js): öğrenci jetonla girer; girişli öğretmen soruları dener, tahtada oynatır."""
    body = f"""{header(0, [("Konu sınavı", None)])}
<main class="wrap ks-sayfa">
  <div id="sinav-kok"></div>
</main>
{FOOT}"""
    return page("Konu sınavı", body, script='<script src="js/sinav.js"></script><script>daSinavSayfa();</script>')

def anlama_panel(skey):
    """Oturum sayfasında öğrenciye konu kontrolü: adım adım sayfası varsa oraya götürür, yoksa burada açar."""
    if skey not in ANLAMA:
        return ""
    if skey in STUDENT:
        return f"""<section class="panel anl-panel" id="konu-kontrol">
    <h3>Konuyu anladın mı?</h3>
    <p class="note">Konuyu inceledikten sonra her kısım için “Anladım” ya da “Anlamadım” de. Anlamadığın kısmı sana ayrıntılı anlatırız.</p>
    <div class="sbtns"><a class="btn primary" href="{anlama_url(skey)}">Konu kontrolünü aç</a></div>
    {sinav_kutu(skey)}
  </section>

  """
    return f"""<section class="panel anl-panel" id="konu-kontrol">
    {anlama_kutu(skey)}
    {sinav_kutu(skey)}
  </section>

  """

def build_arama_json():
    """Ana sayfadaki arama (js/ara.js, 6.94): [konu kodu, başlık, [konunun içinde geçenler]]. Sınav cevabı ve öğretmen notu girmez."""
    out = []
    for skey, d in SESSIONS.items():
        ic = [slide_label(s) for s in tahta_slaytlari(skey) if s["kind"] not in ("son", "kontrol", "gunluk", "tartisma")]
        ic += [s["definition"] for s in d["slides"] if s["kind"] == "kavram"]
        ic += [d["aim"]] + ([f"Araç: {d['tool']}"] if d.get("tool") else []) + list(d.get("discussion") or [])
        out.append([skey, d["title"], ic])
    return json.dumps({"dersler": {k: c["title"] for k, c in COURSES.items()}, "konular": out}, ensure_ascii=False, separators=(",", ":"))

def build_anlama_json():
    out = {}
    for skey, parcalar in ANLAMA.items():
        if skey not in SESSIONS:
            continue
        out[skey] = {"baslik": SESSIONS[skey]["title"], "no": SESSIONS[skey]["no"],
                     "url": anlama_url(skey), "parcalar": parcalar}
    return json.dumps(out, ensure_ascii=False, separators=(",", ":"))

def build_session(skey):
    d = SESSIONS[skey]
    c = COURSES[d["course"]]
    sl = "".join(
        f'<li><span class="sn">{i+1}</span>{esc(slide_label(s))}</li>'
        for i, s in enumerate(tahta_slaytlari(skey)))
    body = f"""{header(0, [(c['title'], d['course'] + '.html'), (f"Oturum {d['no']}", None)])}
<main class="wrap" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="shead">
    <span class="cgrade">{esc(c['grade'])} · Oturum {d['no']}</span>
    <h1>{esc(d['title'])}</h1>
    <p class="aim">{esc(d['aim'])}</p>
    <div class="actions">
      <a class="btn primary" href="tahta-{skey}.html">Tahta sunumunu aç</a>
      {ek_dugme(skey)}<a class="btn tonly" href="ogretmen.html?o={skey}" hidden>Öğretmen notu</a>
      <span class="slinks tonly" hidden></span>
    </div>
  </section>

  {flow_html(skey, d)}

  {student_corner(skey, d)}{mbt.oturum_html(skey) if d["course"] == mbt.DERS else ""}{ornek_panel(skey, d)}{kaynak_panel(skey)}{anlama_panel(skey)}{yol_html(d)}{spiral_html(d)}{_amac_html(d.get("amac"))}{assets_pack_html(skey, d)}{sprite_guides_html(skey, d)}{code_panel_html(skey, d)}{flow120_html(d)}{plan60_html(d)}{ek_panel(skey)}{extra_boxes_html(d)}<section class="panel" id="defter">
    <h3>Sınıf defteri</h3>
    <div class="copyrow">
      <label>Kazanım</label>
      <div class="cbox"><p id="kz">{esc(d['notebook']['kazanim'])}</p>
      <button class="cbtn" data-t="kz">Kopyala</button></div>
    </div>
    <div class="copyrow">
      <label>Etkinlik</label>
      <div class="cbox"><p id="et">{esc(d['notebook']['etkinlik'])}</p>
      <button class="cbtn" data-t="et">Kopyala</button></div>
    </div>
    <div class="bothrow"><a class="dall" href="defter.html">Tüm oturumların defter metinleri</a><button class="cbtn both" data-both="kz|et">İkisini birden kopyala</button></div>
  </section>

  <section class="panel">
    <h3>Tahta sunumu sayfaları</h3>
    <ol class="slidelist">{sl}</ol>
  </section>

  <section class="panel">
    <h3>Bilgisayar görevi</h3>
    <p><b>Araç:</b> {esc(d['tool'])}</p>{f"""
    <p><b>Uyarlama:</b> {esc(d['uyarlama'])}</p>""" if d.get('uyarlama') else ""}
    <p><b>Çalışmazsa:</b> {backup_html(d)}</p>
  </section>

  <section class="panel kni" id="konu-is" data-konu="{skey}" hidden></section>

  {session_nav_html(d)}
</main>
{FOOT}"""
    extra_js = CODE_TABS_JS if (d.get("blocks") and d.get("arduino_code")) else ""
    if skey in ANLAMA and skey not in STUDENT:
        extra_js += ANLAMA_JS
    if d["course"] == mbt.DERS:
        extra_js += ROBOT_JS
    return page(f"Oturum {d['no']} · {d['title']}", body, extra_head=robot_css(d),
                script='<script>initLinks();initFlow();</script>' + KAYNAK_JS + KONU_IS_JS + (ORNEK_JS if d.get("sb3_file") else "") + extra_js)

ROBOT_JS = '<script src="js/robot.js"></script>'

def robot_css(d):
    return '<link rel="stylesheet" href="css/robot.css">' if d["course"] == mbt.DERS else ""

def slide_label(s):
    k = s["kind"]
    if k == "acilis": return "Açılış: " + s["title"]
    if k == "kavram": return f"Kavram {s['no']}: {s['name']}"
    if k == "kod": return "Kod İnceleme: " + s["title"]
    if k == "robotkod": return "Kod: " + s["title"]
    if k == "gorev": return f"Görev {s['no']}: {s['title']}"
    if k == "video": return "Video: " + s["title"]
    if k == "kontrol": return "Kontrol listesi"
    if k == "gunluk": return s.get("ad", "Tasarım günlüğü")
    if k == "tartisma": return "Tartışma soruları"
    if k == "ek": return "Ek etkinlik: " + s["ad"]
    if k == "son": return "Sıra sende: adım adım sayfa, konu kontrolü" + (", Kahoot" if "data-kahoot" in s["kartlar"] else "")
    return k

# ------------------------------------------------------------------ OGRENCI ADIM ADIM

def ses_attr(skey, i):
    """Hazir ses dosyasi varsa onu calar; yoksa tarayici kendi Turkce sesiyle okur."""
    f = f"assets/ses/{skey}-{i:02d}.mp3"
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", f)):
        return f'data-a="{f}"'
    return 'data-tts="1"'

def akis_adimi(skey, d, s, i, n):
    """Akışlı oturumun öğrenci adımı: solda anlatım, sağda resim ve kod; ekrana sığmazsa kaydırılır (6.9.2)."""
    g = s["akis"]
    sag = _gorsel_html(g, d) + _tablo_html(g) + _betik_html(g)
    ay = g.get("ayarlar")
    ayar = f'<div class="sp-specs"><span><b>Büyüklük:</b> {esc(ay["boyut"])}</span><span><b>Yeri:</b> {esc(ay["konum"])}</span></div>' if ay else ""
    neden = "".join(f'<p class="sstuck"><b>{esc(k)}{"" if k.endswith("?") else ":"}</b> {esc(v)}</p>' for k, v in g.get("nedenler") or [])
    return f"""<section class="sstep sakis" data-i="{i}">
  <span class="sno">Adım {i} / {n}{' · ' + esc(s['asama']) if s.get('asama') else ''}</span>
  <div class="sa-bas"><h2>{esc(s['t'])}</h2>
  <button class="say" type="button" {ses_attr(skey, i)}>
    <span class="sayi">▶</span> Dinle</button></div>
  <div class="sa-iki{'' if sag else ' tek'}"><div class="sa-sol"><p class="slead">{esc(s['d'])}</p>{_yap_html(g)}{ayar}{_dene_html(g)}{neden}</div>{f'<div class="sa-sag">{sag}</div>' if sag else ''}</div>
</section>"""

def build_student(skey):
    st = STUDENT[skey]
    d = SESSIONS[skey]
    c = COURSES[d["course"]]
    vid = (f'<details class="vwrap"><summary>Anlatım videosunu aç</summary>'
           f'<video class="vid" src="{st["video"]}" controls preload="none" playsinline>'
           f'</video></details>') if st.get("video") else ""
    cards = [f"""<section class="sstep on" data-i="0">
  <span class="sno">Başlamadan</span>
  <h2>{esc(st['title'])}</h2>
  <p class="slead">{esc(st['intro'])}</p>
  <button class="say" type="button" {ses_attr(skey, 0)}>
    <span class="sayi">▶</span> Dinle</button>
  {vid}
</section>"""]
    for i, s in enumerate(st["steps"], 1):
        if s.get("blocks") or s.get("arduino_code"):
            art_html = '<div class="sart-code">' + render_blocks(s.get("blocks")) + (
                '<div style="margin-top:10px">' + render_arduino(s.get("arduino_code"), f"stard-{i}") + '</div>'
                if s.get("arduino_code") else ""
            ) + '</div>'
        elif d["course"] == mbt.DERS:
            art_html = mbt.adim_sanat(s, i)
        else:
            art_html = f'<div class="sart">{s["svg"]}</div>'
        if s.get("akis"):
            cards.append(akis_adimi(skey, d, s, i, len(st["steps"])))
            continue
        cards.append(f"""<section class="sstep" data-i="{i}">
  <span class="sno">Adım {i} / {len(st['steps'])}</span>
  <h2>{esc(s['t'])}</h2>
  <p class="slead">{esc(s['d'])}</p>
  <button class="say" type="button" {ses_attr(skey, i)}>
    <span class="sayi">▶</span> Dinle</button>
  {art_html}
  <p class="sstuck"><b>{esc(s.get('stuck_ad', 'Takılırsan:'))}</b> {esc(s['stuck'])}</p>
</section>""")
    if skey in ANLAMA:
        cards.append(f"""<section class="sstep anl-kart" data-i="{len(st['steps']) + 1}">
  <span class="sno">Son · Konu kontrolü</span>
  {anlama_kutu(skey)}
  {sinav_kutu(skey)}
</section>""")
    n = len(cards)
    body = f"""<div class="board student" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <div class="bbar">
    <a class="bx" href="{d['course']}-{d['no']}.html">&larr; Oturum sayfası</a>
    <span class="btitle">{esc(st['title'])}</span>
    <span class="bnav">
      <span id="cnt">1 / {n}</span>
      <button id="fs" title="Tam ekran (F)" aria-label="Tam ekran">⛶</button>
      <button id="pr" title="Yazdır / PDF" aria-label="Yazdır">⎙</button>
    </span>
  </div>
  <div class="stage">{''.join(cards)}</div>
  <button class="edge prev" id="eprev" type="button" aria-label="Önceki adım">
    <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
      <path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="2.6"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <button class="edge next" id="enext" type="button" aria-label="Sonraki adım">
    <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
      <path d="M9 4 L17 12 L9 20" fill="none" stroke="currentColor" stroke-width="2.6"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <div class="prog"><span id="pbar"></span></div>
</div>"""
    return page(f"Öğrenci · {st['title']}", body, cls="boardpage", extra_head=robot_css(d),
                script='<script>initSteps();</script>' + (ANLAMA_JS if skey in ANLAMA else "") + (ROBOT_JS if d["course"] == mbt.DERS else ""))

# ------------------------------------------------------------------ OGRETMEN NOTU

def shuffle_q(opts, correct, seed):
    """Dogru cevap hep ayni yerde olmasin: soru metnine bagli sabit kaydirma."""
    n = len(opts)
    k = seed % n
    new = opts[k:] + opts[:k]
    return new, (correct - k) % n

def strip_no(s):
    return re.sub(r"^\d+[.)]\s*", "", str(s))

def norm_pin(p):
    return unicodedata.normalize("NFC", str(p).strip().lower())

def xor_pack(text, pin):
    raw = ("TDO1" + text).encode("utf-8")
    k = norm_pin(pin).encode("utf-8")
    out = bytes(b ^ k[i % len(k)] for i, b in enumerate(raw))
    return base64.b64encode(out).decode("ascii")

def kahoot_questions_html(kh):
    qs = kh.get("questions")
    if not qs:
        return ""
    rows = []
    for i, (q, opts, correct, why) in enumerate(qs, 1):
        o, c = shuffle_q(list(opts), correct, sum(ord(ch) for ch in q))
        lis = "".join(
            f'<li class="{"cor" if j == c else ""}">{esc(x)}</li>' for j, x in enumerate(o))
        rows.append(f"""<li class="kq">
  <p class="kqt"><b>{i}.</b> {esc(q)}</p>
  <ol class="kopt">{lis}</ol>
  <p class="kwhy">{esc(why)}</p>
</li>""")
    return f"""<article class="tn">
  <h4>Kahoot soruları ({len(qs)} soru)</h4>
  <p class="note">Doğru cevap yeşil işaretli. Kahoot'a bu sırayla girebilirsin.</p>
  <ol class="klist">{''.join(rows)}</ol>
</article>"""

def teacher_note_html(skey):
    d = SESSIONS[skey]
    c = COURSES[d["course"]]
    blocks = []
    for i, (s, t) in enumerate(zip(d["slides"], d["teacher"]), 1):
        say = "".join(f"<p>{esc(x)}</p>" for x in t["say"])
        wr = "".join(f"<li>{esc(x)}</li>" for x in t["write"])
        dr = "".join(f"<li>{esc(strip_no(x))}</li>" for x in t["draw"])
        ex = "".join(f"<li>{esc(x)}</li>" for x in t["expect"])
        blocks.append(f"""<article class="tn">
  <h4><span class="pg">Sayfa {i}</span>{esc(slide_label(s))}</h4>
  <div class="tnrow"><b>Söyle</b><div class="say">{say}</div></div>
  <div class="tnrow"><b>Tahtaya yaz</b><ul class="wr">{wr}</ul></div>
  <div class="tnrow"><b>Tahtaya çiz</b><ol class="dr">{dr}</ol></div>
  <div class="tnrow"><b>Beklenen cevaplar</b><ul class="ex">{ex}</ul></div>
</article>""")
    mis = "".join(f"<li>{esc(x)}</li>" for x in d["mistakes"])
    stk = "".join(f"<li>{esc(x)}</li>" for x in d["stuck"])
    kh = d["kahoot"]
    khn = "".join(f"<li>{esc(x)}</li>" for x in kh["notes"])
    return f"""<div class="tnote" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <div class="tnhead">
    <span class="cgrade">{esc(c['grade'])} · Oturum {d['no']}</span>
    <h2>{esc(d['title'])}</h2>
    <p>{esc(d['aim'])}</p>
    <a class="btn primary" href="tahta-{skey}.html">Tahta sunumunu aç</a>
  </div>
  {''.join(blocks)}
  <article class="tn warnbox">
    <h4>Sık yapılan üç yanlış</h4><ul>{mis}</ul>
    <h4>Bilgisayar görevinde takılınan yerler</h4><ul>{stk}</ul>
  </article>
  {kahoot_questions_html(kh)}
  <article class="tn">
    <h4>Kahoot</h4>
    <p><b>{esc(kh['title'])}</b> · {kh['count']} soru
</p>
    <ul>{khn}</ul>
  </article>
</div>"""

def build_teacher():
    payload = {}  # notlar artik sayfada degil, veritabanindan gelir

    meta = {}
    for k, d in SESSIONS.items():
        c = COURSES[d["course"]]
        meta[k] = {
            "ders": c["title"], "sinif": c["grade"], "no": d["no"], "baslik": d["title"],
            "renk": c["accent"], "renks": c["accent_soft"],
            "adimlar": [{"k": s["k"], "t": s["t"], "s": s["s"]} for s in flow_steps(k, d)],
            "def": {"kahoot": d["kahoot"].get("url") or "", "arac": d.get("tool_url") or ""},
        }

    kartlar = []
    for key, c in COURSES.items():
        oturumlar = sorted([k for k in SESSIONS if SESSIONS[k]["course"] == key],
                           key=lambda k: SESSIONS[k]["no"])
        if not oturumlar:
            continue
        lis = "".join(
            f'<li><button class="pick" type="button" data-o="{k}">'
            f'<span class="pno">{SESSIONS[k]["no"]}</span>'
            f'<span class="ptt">{esc(SESSIONS[k]["title"])}</span></button></li>'
            for k in oturumlar)
        kartlar.append(f"""<section class="pcourse" data-ders="{key}" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <h3><span class="cgrade">{esc(c['grade'])}</span>{esc(c['title'])}</h3>
  <ul class="plist">{lis}</ul>
</section>""")

    body = f"""{header(0, [("Öğretmen paneli", None)])}
<main class="wrap">
  <section id="gate" class="gate">
    <h1>Öğretmen paneli</h1>
    <p>Dersin akışını, bağlantılarını ve öğretmen notunu buradan düzenlersin.
    Yukarıdaki <b>Öğretmen</b> düğmesinden kendi hesabınla giriş yap.</p>
    <p><a class="btn primary" href="giris.html?geri=ogretmen.html">Giriş yap</a></p>
  </section>

  <section id="vault" hidden>
    <section class="phead">
      <h1>Öğretmen paneli</h1>
      <p class="note">Bir oturum seç, ders akışını kendine göre ayarla. Yaptığın
      değişiklikler bu tarayıcıda saklanır, derste oturum sayfası onları kullanır.</p>
    </section>
    <div class="pcourses">{''.join(kartlar)}</div>

    <div id="pwork" hidden>
      <section class="panel pselhead">
        <span class="cgrade" id="p-grade"></span>
        <h2 id="p-title"></h2>
        <div class="actions">
          <a class="btn primary" id="p-open" href="#">Oturum sayfasını aç</a>
          <button class="btn" id="p-close" type="button">Başka oturum seç</button>
        </div>
      </section>

      <section class="panel">
        <h3>Ders akışı adımları</h3>
        <p class="note">Bu derste kullanmayacağın adımın tikini kaldır; oturum
        sayfasındaki akıştan çıkar. Sıralama ders işleyişine göre sabittir.</p>
        <ul class="ptoggles" id="p-steps"></ul>
        <div class="lactions">
          <button class="btn" id="p-allon" type="button">Hepsini aç</button>
          <button class="btn" id="p-reset" type="button">Varsayılana dön</button>
          <span id="p-smsg" class="lmsg"></span>
        </div>
      </section>

      <section class="panel" id="p-links">
        <h3>Bağlantılar</h3>
        <p class="note">Buraya yazdığın adres, hazır gelenin yerine geçer. Boş
        bırakırsan hazır olan kullanılır.</p>
        <div class="lfield"><label for="l-kahoot">Kahoot</label>
          <input type="url" id="l-kahoot" data-k="kahoot" placeholder="https://create.kahoot.it/..."></div>
        <div class="lfield"><label for="l-video">Video</label>
          <input type="url" id="l-video" data-k="video" placeholder="https://..."></div>
        <div class="lfield"><label for="l-arac">Araç</label>
          <input type="url" id="l-arac" data-k="arac" placeholder="Tinkercad, AI for Oceans vb. adresi"></div>
        <div class="lfield"><label for="l-ek">Ek bağlantı</label>
          <input type="url" id="l-ek" data-k="ek" placeholder="https://..."></div>
        <div class="lactions">
          <button class="btn primary" id="lsave" type="button">Kaydet</button>
          <button class="btn" id="lexport" type="button">Dışa aktar</button>
          <span id="lmsg" class="lmsg"></span>
        </div>
        <textarea id="lout" class="lout" hidden readonly rows="4"></textarea>
      </section>

      <div id="tncontent"></div>
    </div>
  </section>
</main>
{FOOT}
<script id="fdata" type="application/json">{json.dumps(meta, ensure_ascii=False)}</script>"""
    return page("Öğretmen paneli", body, script='<script>initPanel();</script>')

# ------------------------------------------------------------------ TOPLU DEFTER

def build_defter():
    rows = []
    for key, c in COURSES.items():
        for _, ss in c["modules"]:
            for no, title, tool, st in ss:
                skey = f"{key}-{no}"
                if skey not in SESSIONS:
                    continue
                d = SESSIONS[skey]
                k = skey.replace("-", "")
                rows.append(f"""  <section class="panel" data-ders="{key}" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
    <div class="dhead"><h3><span class="cgrade">{esc(c['grade'])} · {esc(c['title'])} · Oturum {d['no']}</span><br>{esc(d['title'])}</h3><a href="{skey}.html">Oturum sayfası</a></div>
    <div class="copyrow"><label>Kazanım</label>
      <div class="cbox"><p id="kz-{k}">{esc(d['notebook']['kazanim'])}</p><button class="cbtn" data-t="kz-{k}">Kopyala</button></div></div>
    <div class="copyrow"><label>Etkinlik</label>
      <div class="cbox"><p id="et-{k}">{esc(d['notebook']['etkinlik'])}</p><button class="cbtn" data-t="et-{k}">Kopyala</button></div></div>
    <div class="bothrow"><button class="cbtn both" data-both="kz-{k}|et-{k}">İkisini birden kopyala</button></div>
  </section>""")
    body = f"""{header(0, [("Sınıf defteri", None)])}
<main class="wrap dlist">
  <section class="chead">
    <h1>Sınıf defteri</h1>
    <p>Materyali hazır oturumların kazanım ve etkinlik metinleri bir arada. Biriken defteri tek oturuşta doldurmak için her satırı kopyala, ya da ikisini birden al.</p>
  </section>
{chr(10).join(rows)}
</main>
{FOOT}"""
    return page("Sınıf defteri", body, extra_head=search_meta(
        "Oturumların kazanım ve etkinlik metinlerinin bir arada durduğu sınıf defteri sayfası. "
        "Öğretmen her metni tek tuşla kopyalar ya da ikisini birden alır. Sade kartlar halinde bir kopyalama listesi."))

MAKINE_CSS = """<style>
.mo{max-width:760px;margin:0 auto}
.mo h1{font-family:var(--serif);font-size:clamp(30px,4.5vw,42px);margin:6px 0 8px;letter-spacing:-.5px}
.mo .lead{font-size:19px;color:var(--ink2);margin:0 0 22px}
.mstage{background:var(--card);border:2px solid var(--ac);border-radius:18px;padding:26px;text-align:center}
.mstep{font-size:14px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--ac)}
.memo{font-size:min(26vh,150px);line-height:1.1;margin:8px 0 2px}
.mname{font-size:24px;font-weight:700;margin-bottom:18px}
.mq{font-size:20px;margin:0 0 16px}
.mbtns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.mbtns button{font:inherit;font-size:21px;font-weight:700;padding:14px 26px;border-radius:14px;border:2px solid var(--ink);background:#fff;cursor:pointer;min-width:190px}
.mbtns button.yes{background:#dcfce7;border-color:#16a34a}
.mbtns button.no{background:#fee2e2;border-color:#dc2626}
.mbtns button.go{background:var(--marka);border-color:var(--marka);color:#fff}
.mguess{display:inline-block;font-size:24px;font-weight:800;padding:10px 20px;border-radius:12px;background:var(--acs);margin:0 0 16px}
.mbar{height:10px;background:var(--line);border-radius:6px;overflow:hidden;margin:18px 0 0}
.mbar span{display:block;height:100%;background:var(--ac);width:0;transition:width .2s}
.mcols{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px;text-align:left}
.mcol{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 14px;min-height:62px}
.mcol b{display:block;font-size:14px;color:var(--mut);margin-bottom:4px}
.mcol div{font-size:30px;letter-spacing:4px}
.mscore{font-size:min(14vh,84px);font-weight:800;color:var(--ac);line-height:1;margin:6px 0}
.mtip{font-size:18px;color:var(--ink2);margin:14px auto 20px;max-width:560px}
</style>"""

def build_makine():
    c = COURSES["dijital"]
    body = f"""{header(0, [(c['title'], 'dijital.html'), ("Oturum 11", 'dijital-11.html'), ("Makineye Öğret", None)])}
<main class="wrap mo" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <span class="cgrade">{esc(c['grade'])} · Oturum 11 · Yedek oyun</span>
  <h1>Makineye Öğret</h1>
  <p class="lead">Bu makine meyveleri tanımıyor. Ona örnek göstererek sen öğreteceksin. Sonra yeni resimlerde ne kadar doğru tahmin ettiğine bakacağız.</p>
  <div class="mstage" id="ms"></div>
</main>
{FOOT}"""
    return page("Makineye Öğret", body, extra_head=search_meta(
        "Çocuklar için makine öğrenmesi oyunu: öğrenci makineye meyve ve meyve olmayan resim örnekleri "
        "gösterir, sonra makine yeni resimleri tahmin eder ve puan çıkar. Büyük resimli, iri düğmeli bir sınıf etkinliği.")
        + "\n" + MAKINE_CSS, script='<script src="js/makine.js"></script>')

CIZIM_CSS = """<style>
.czcall{font-size:clamp(22px,3vw,30px);font-weight:800;margin:6px 0 12px}
.czwrap{position:relative;max-width:640px;margin:0 auto 14px}
#czcv{display:block;width:100%;aspect-ratio:640/440;background:#fff;border:3px dashed var(--ac);border-radius:16px;touch-action:none;cursor:crosshair}
.czhint{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;color:var(--mut);font-size:19px;pointer-events:none}
.mbtns button:disabled{opacity:.4;cursor:default}
.czraf{margin-top:20px;text-align:left;display:grid;gap:8px}
.czrow{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:8px 12px}
.czrow b{display:block;font-size:15px;margin-bottom:4px}
.czrow b i{font-style:normal;color:var(--mut);font-weight:600}
.czth{display:flex;flex-wrap:wrap;gap:6px;min-height:44px}
.czth canvas{background:#fff;border:1px solid var(--line);border-radius:6px;width:64px;height:44px}
.czbar{display:grid;grid-template-columns:110px 1fr 52px;gap:10px;align-items:center;max-width:460px;margin:6px auto;text-align:left;font-size:17px}
.czbar .mbar{margin:0}
.czbar b{text-align:right}
.czalt{margin-top:18px}
.czalt button{font-size:16px;min-width:0;padding:10px 16px}
</style>"""

def build_cizim():
    c = COURSES["dijital"]
    body = f"""{header(0, [(c['title'], 'dijital.html'), ("Oturum 11", 'dijital-11.html'), ("Çizimi Tahmin Et", None)])}
<main class="wrap mo" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <span class="cgrade">{esc(c['grade'])} · Oturum 11 · Çizim oyunu</span>
  <h1>Çizimi Tahmin Et</h1>
  <p class="lead">Bu makine hiçbir çizimi tanımıyor. Önce ona güneş, ev ve balık çizerek öğret. Sonra yeni bir çizim yap, bakalım ne olduğunu bilecek mi?</p>
  <div class="mstage" id="cz"></div>
</main>
{FOOT}"""
    return page("Çizimi Tahmin Et", body, extra_head=search_meta(
        "Çocuklar için çizim tanıma oyunu: öğrenci makineye güneş, ev ve balık çizimleri öğretir, "
        "sonra yeni bir çizim yapar ve makine ne olduğunu tahmin eder. Büyük çizim alanı, iri düğmeler, "
        "akıllı tahtada parmakla çizilebilen bir sınıf etkinliği.")
        + "\n" + MAKINE_CSS + "\n" + CIZIM_CSS, script='<script src="js/cizim.js"></script>')


OYUN12_CSS = """<style>
.ovgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:14px 0 4px}
.ov{font:inherit;text-align:left;background:#fff;border:2px solid var(--line2);border-radius:14px;padding:0;cursor:pointer;overflow:hidden;position:relative}
.ov .ok{display:block;font-size:46px;line-height:1;text-align:center;padding:18px 0 12px;background:var(--paper)}
.ov .ot{display:block;font-size:15px;font-weight:700;padding:8px 10px 10px;line-height:1.25;color:var(--ink)}
.ov.izl{border-color:var(--ac);background:var(--acs)}
.ov.izl::after{content:"izledin";position:absolute;top:6px;right:6px;background:var(--ac);color:#fff;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px}
.ov.oner{border-color:#16a34a;border-width:3px}
.ov:disabled{cursor:default;opacity:.55}
.ovcount{font-size:20px;font-weight:700;margin:4px 0 0}
.ovwhy{background:var(--acs);border-radius:14px;padding:14px 16px;font-size:19px;margin:14px 0 6px;text-align:left}
.ovbars{max-width:460px;margin:14px auto 0;text-align:left}
.ovbar{display:grid;grid-template-columns:120px 1fr 28px;gap:10px;align-items:center;font-size:17px;margin:6px 0}
.ovbar .mbar{margin:0}
.ovbar b{text-align:right}
.ovnote{font-size:18px;color:#b45309;font-weight:700;margin:12px 0 0}
.avfb{border-radius:14px;padding:14px 16px;font-size:19px;margin:6px auto 16px;max-width:560px;text-align:left}
.avfb.d{background:#dcfce7}
.avfb.y{background:#fee2e2}
.avlist{text-align:left;max-width:560px;margin:16px auto 0;font-size:18px}
.avlist li{margin:4px 0}
.avpaper{border:2px dashed var(--ac);border-radius:14px;padding:12px 16px;max-width:560px;margin:18px auto 0;text-align:left;font-size:18px}
</style>"""

def build_oyun12(dosya, ad, etiket, lead, stage, js, meta, oturum=12, css=""):
    c = COURSES["dijital"]
    body = f"""{header(0, [(c['title'], 'dijital.html'), (f"Oturum {oturum}", f'dijital-{oturum}.html'), (ad, None)])}
<main class="wrap mo" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <span class="cgrade">{esc(c['grade'])} · Oturum {oturum} · {esc(etiket)}</span>
  <h1>{esc(ad)}</h1>
  <p class="lead">{esc(lead)}</p>
  <div class="mstage" id="{stage}"></div>
</main>
{FOOT}"""
    return page(ad, body, extra_head=search_meta(meta) + "\n" + MAKINE_CSS + "\n" + OYUN12_CSS + css,
                script=f'<script src="js/{js}"></script>')

def build_oneri():
    return build_oyun12("oneri-makinesi.html", "Öneri Makinesi", "Bilgisayar görevi",
        "Bu makine sana video önerecek. Önce izlemek istediğin 5 videoya tıkla. "
        "Makine seçtiklerine bakıp seni tanımaya çalışacak.", "om", "oneri.js",
        "Çocuklar için öneri sistemi oyunu: öğrenci video kapaklarından beğendiklerini seçer, "
        "makine seçimlere bakıp yeni videolar önerir ve nedenini açıklar. İri kartlı, renkli bir sınıf etkinliği.")

def build_avi():
    return build_oyun12("yz-avi.html", "Yapay Zekâ Avı", "Kart oyunu",
        "Her kartta günlük hayattan bir şey var. İçinde yapay zekâ var mı, yok mu? "
        "İpucu: öğreniyor ve tahmin ediyorsa yapay zekâ vardır.", "av", "avi.js",
        "Çocuklar için kart oyunu: öğrenci günlük hayattaki aletlerde yapay zekâ olup olmadığını seçer, "
        "her kartın açıklamasını okur, sonunda puanını görür. İri düğmeli bir sınıf etkinliği.")


# --- Oturum 13-16: Yapay Zeka ile Tanisiyorum oyunlari (hepsi sitede, internetsiz) ---
YZ_CSS = """
<style>
.rrow{display:grid;grid-template-columns:130px 1fr;gap:10px;align-items:center;text-align:left;margin:8px 0}
.rrow>b{font-size:15px;color:var(--ac);letter-spacing:.4px}
.rchips{display:flex;flex-wrap:wrap;gap:8px}
.rchip{font:inherit;font-size:18px;font-weight:700;padding:9px 16px;border-radius:12px;border:2px solid var(--line2);background:#fff;cursor:pointer}
.rchip.on{border-color:var(--ac);background:var(--acs)}
.rnote{font-size:16px;color:var(--mut);margin:10px 0}
.rtarif{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 14px;font-size:19px;text-align:left;margin:8px 0 12px}
.rtarif .rtl{font-size:14px;color:var(--mut);font-weight:700}
.rtarif .s{font-weight:700}
.rtarif .m{font-weight:700;color:#c2410c}
.rtarif small{font-size:15px;color:var(--mut)}
.rcanvas svg{display:block;width:100%;height:auto;border:3px solid var(--ink);border-radius:14px;background:#fff}
.hstory{text-align:left;font-size:21px;line-height:1.7;background:#fff;border:2px solid var(--line2);border-radius:14px;padding:16px 18px;margin:6px 0 14px}
.hs{cursor:pointer;border-radius:6px;padding:1px 2px}
.hs:hover,.hs:focus{background:var(--acs);outline:none}
.hs.bad{background:#fee2e2;text-decoration:line-through;text-decoration-color:#dc2626}
.hs.fixed{background:#dcfce7}
.hlab{display:block;text-align:left;font-weight:700;font-size:17px;margin:12px 0 6px}
.mstage textarea,.mstage input[type=text]{width:100%;box-sizing:border-box;font:inherit;font-size:19px;padding:10px 12px;border:2px solid var(--line2);border-radius:12px}
.hfinal{text-align:left;background:#fff;border:2px solid var(--ac);border-radius:14px;padding:18px 20px;font-size:20px;line-height:1.7}
.hfinal h2{font-family:var(--serif);margin:0 0 8px}
.hnot{font-size:16px;color:var(--mut);font-style:italic}
.kistek{background:var(--acs);border-radius:14px;padding:14px 16px;font-size:21px;font-weight:700;margin:6px 0 12px}
.kopts{display:grid;gap:10px}
.kopt{font:inherit;font-size:19px;text-align:left;padding:14px 16px;border-radius:14px;border:2px solid var(--line2);background:#fff;cursor:pointer}
.kopt:hover{border-color:var(--ac)}
.kans{text-align:left;border:2px solid var(--line2);border-radius:14px;padding:12px 14px;margin:10px 0;background:#fff}
.kans.iyi{border-color:#16a34a;background:#f0fdf4}
.kans.sen{box-shadow:0 0 0 3px var(--acs)}
.kans b{font-size:18px}
.kcev{font-size:18px;margin:6px 0;color:var(--ink2)}
.knot{font-size:16px;margin:4px 0 0;color:var(--mut)}
.ketk{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.ketk span{background:#fff;border:2px solid #16a34a;border-radius:999px;padding:3px 10px;font-size:15px}
.ketk i{font-style:normal;font-weight:800;color:#16a34a}
.kyildiz{font-size:46px;color:#f59e0b;letter-spacing:6px;margin:12px 0 4px}
.kkomut{font-size:21px;font-weight:700;background:#fff;border:2px dashed var(--ac);border-radius:14px;padding:14px 16px;margin:8px 0}
.dsoru{font-size:20px;font-weight:700;margin:6px 0 12px}
.dsoru span{display:block;font-size:13px;letter-spacing:.6px;text-transform:uppercase;color:var(--mut)}
.dbalon{display:flex;gap:14px;align-items:flex-start;text-align:left;background:#fff;border:2px solid var(--ink);border-radius:18px;padding:14px 16px;margin:0 auto 14px;max-width:600px}
.dbot{font-size:46px;line-height:1}
.dbalon small{font-size:13px;font-weight:700;color:var(--mut)}
.dbalon p{font-size:21px;margin:2px 0 0}
.dkaynak{background:var(--acs);border-radius:14px;padding:12px 16px;font-size:18px;text-align:left;margin:0 auto 16px;max-width:600px}
@media (max-width:560px){.rrow{grid-template-columns:1fr}}
@media print{header,footer,.mbtns,.avpaper,.cgrade,.lead,.mo h1{display:none!important}.mstage{border:0}}
</style>"""

def build_resim():
    return build_oyun12("resim-makinesi.html", "Resim Makinesi", "Bilgisayar görevi",
        "Makineye tarif ver, o da sana resim yapsın. Önce kısa bir tarif dene, sonra ayrıntılı bir tarif. "
        "Söylemediğin yerleri makine kendisi seçecek.", "rm", "resim.js",
        "Çocuklar için resim üreten yapay zekâ oyunu: öğrenci ne, nerede, ne zaman ve nasıl seçerek "
        "tarif verir, makine resmi çizer; seçilmeyen parçaları makine kendisi seçer. İnternetsiz çalışır.",
        oturum=13, css=YZ_CSS)

def build_hikaye():
    return build_oyun12("hikaye-makinesi.html", "Hikâye Makinesi", "Bilgisayar görevi",
        "Kahramanı, yeri, sorunu ve sonu sen seç; makine hikâyenin taslağını yazsın. "
        "Ama dikkat: makine bir yerde şaşıracak. Hatayı bul, düzelt ve hikâyeni kendin bitir.", "hm", "hikaye.js",
        "Çocuklar için hikâye yazan yapay zekâ oyunu: öğrenci hikâyenin parçalarını seçer, makine taslak yazar, "
        "öğrenci taslaktaki hatayı bulup düzeltir ve kendi cümlesini ekler. İnternetsiz, kayıt tutmaz.",
        oturum=14, css=YZ_CSS)

def build_komut():
    return build_oyun12("komut-ustasi.html", "Komut Ustası", "Bilgisayar görevi",
        "Makine ancak açık söylersen istediğini yapar. Her turda en açık komutu seç, "
        "sonra Komut Kurucu ile kendi komutunu kur.", "ku", "komut.js",
        "Çocuklar için yapay zekâya doğru soru sorma oyunu: öğrenci belirsiz ve açık komutları karşılaştırır, "
        "ne, konu, kimin için ve nasıl parçalarıyla kendi komutunu kurar. İnternetsiz çalışır.",
        oturum=15, css=YZ_CSS)

def build_dogru():
    return build_oyun12("dogru-mu.html", "Doğru mu, Uydurma mı?", "Bilgisayar görevi",
        "Bu asistan her soruya çok emin cevap veriyor. Ama hepsi doğru mu? "
        "Her cevaba karar ver, sonra kaynağın ne dediğine bak.", "dm", "dogru.js",
        "Çocuklar için doğru bilgi oyunu: öğrenci bir asistanın emin görünen cevaplarının doğru mu "
        "uydurma mı olduğuna karar verir ve ders kitabı gibi kaynaklarla karşılaştırır. İnternetsiz çalışır.",
        oturum=16, css=YZ_CSS)


# ------------------------------------------------------------------ GIRIS VE PANEL

def build_giris():
    body = f"""{header(0, [("Öğretmen girişi", None)])}
<main class="wrap hesap">
  <section class="hkart" id="h-kapali" hidden>
    <h1>Öğretmen girişi</h1>
    <p>Öğretmen girişi henüz kurulmadı.</p>
  </section>
  <section class="hkart" id="h-kutu" hidden>
    <div class="hsekme" role="tablist">
      <button type="button" data-s="giris" class="on">Giriş yap</button>
      <button type="button" data-s="kayit">Hesap aç</button>
    </div>
    <form id="f-giris" class="hform">
      <h1>Giriş yap</h1>
      <label>E-posta<input type="email" name="eposta" required autocomplete="username"></label>
      <label>Şifre<input type="password" name="sifre" required autocomplete="current-password"></label>
      <button class="btn primary" type="submit">Giriş yap</button>
      <button class="hlink" type="button" data-s="unuttum">Şifremi unuttum</button>
    </form>
    <form id="f-kayit" class="hform" hidden>
      <h1>Hesap aç</h1>
      <p class="note">Hesabın açıldıktan ve onaylandıktan sonra derslerini seçebilirsin.</p>
      <label>Ad soyad<input type="text" name="ad" required autocomplete="name"></label>
      <label>E-posta<input type="email" name="eposta" required autocomplete="username"></label>
      <label>Şifre <small>(en az 8 karakter)</small><input type="password" name="sifre" minlength="8" required autocomplete="new-password"></label>
      <button class="btn primary" type="submit">Hesap aç</button>
    </form>
    <form id="f-unuttum" class="hform" hidden>
      <h1>Şifremi unuttum</h1>
      <p class="note">E-postana şifre yenileme bağlantısı gönderilir.</p>
      <label>E-posta<input type="email" name="eposta" required autocomplete="username"></label>
      <button class="btn primary" type="submit">Bağlantı gönder</button>
      <button class="hlink" type="button" data-s="giris">Girişe dön</button>
    </form>
    <form id="f-yeni" class="hform" hidden>
      <h1>Yeni şifre</h1>
      <label>Yeni şifre <small>(en az 8 karakter)</small><input type="password" name="sifre" minlength="8" required autocomplete="new-password"></label>
      <button class="btn primary" type="submit">Şifreyi kaydet</button>
    </form>
    <p id="h-msg" class="hmsg" hidden></p>
    <p class="note hogr">Öğrenci misin? <a href="portfolyo.html">Sınıf kodun ve PIN'inle öğrenci girişi</a></p>
  </section>
</main>
{FOOT}"""
    return page("Öğretmen girişi", body, extra_head=HESAP_CSS,
                script='<script src="js/hesap.js"></script><script>initGiris();</script>')

def build_panel():
    body = f"""{header(0, [("Panel", None)])}
<main class="wrap hesap">
  {YUK('pn-yuk')}
  <div id="pn" hidden></div>
</main>
{FOOT}"""
    return page("Panel", body, extra_head=HESAP_CSS,
                script='<script src="js/yakin-tatil.js"></script><script src="js/hesap.js"></script><script src="js/tanitim.js"></script><script src="js/altbilgi.js"></script><script src="js/excel.js"></script><script src="js/idari.js"></script><script>initHesapPanel();</script>')

def build_profil():
    """Profilim: kisi bilgileri, sifre, kirpilabilir fotograf (js/profil.js)."""
    body = f"""{header(0, [("Panel", "panel.html"), ("Profilim", None)])}
<main class="wrap hesap">
  {YUK('pf-yuk')}
  <div id="pf" hidden></div>
</main>
{FOOT}"""
    return page("Profilim", body, extra_head=HESAP_CSS,
                script='<script src="js/kirp.js"></script><script src="js/profil.js"></script><script>initProfil();</script>')

def build_sinif():
    body = f"""{header(0, [("Panel", "panel.html"), ("Sınıflarım", None)])}
<main class="wrap hesap">
  {YUK('sn-yuk')}
  <div id="sn" hidden></div>
  <p id="sn-msg" class="kaydedildi" hidden>Kaydedildi</p>
</main>
{FOOT}"""
    return page("Sınıflarım", body, extra_head=HESAP_CSS,
                script='<script src="js/hesap.js"></script><script src="js/sunum.js"></script><script src="js/excel.js"></script><script src="js/anlama.js"></script><script src="js/sinav.js"></script><script src="js/sube-is.js"></script><script src="js/sertifika.js"></script><script src="js/sinif.js"></script><script src="js/sc-degerlendir.js"></script><script src="js/sc-oynat.js"></script><script>initSinif();</script>')

def build_ogrenciler():
    """Öğrenci listesi: yaşa, okul sınıfına ya da şubeye göre (js/yarisma.js, SQL 51, 6.36)."""
    return _hesap_sayfa("Öğrenci listesi", [("Panel", "panel.html"), ("Öğrenci listesi", None)], "ol", "yarisma.js", "initOgrenciler", ek_js='<script src="js/excel.js"></script>')

def build_yarismalar():
    """Yarışmalar: yarışma ekle, öğrencilerin katılma istekleri (js/yarisma.js, SQL 51, 6.36)."""
    return _hesap_sayfa("Yarışmalar", [("Panel", "panel.html"), ("Yarışmalar", None)], "yr", "yarisma.js", "initYarismalar", ek_js='<script src="js/tanitim-pdf.js"></script><script src="js/excel.js"></script><script src="js/yarisma-katalog.js"></script>')

def build_takimlar():
    """Takımlar: yarışma takımı kur, öğrenci ekle, davet et (js/yarisma.js, SQL 72, 6.66)."""
    return _hesap_sayfa("Takımlar", [("Panel", "panel.html"), ("Takımlar", None)], "yr", "yarisma.js", "initTakimlar", ek_js='<script src="js/tanitim-pdf.js"></script><script src="js/excel.js"></script><script src="js/yarisma-katalog.js"></script>')

def build_yarismalarim():
    """Öğrencinin yarışmaları: yaşına ve sınıfına uyanlar, katılma isteği (js/yarismalarim.js, SQL 61, 6.52)."""
    return _hesap_sayfa("Yarışmalar", [("Yarışmalar", None)], "yc", "yarismalarim.js", "initYarismalarim", ek_js='<script src="js/yarisma-katalog.js"></script><script src="js/yarisma-cocuk.js"></script>')

def build_uygunluk():
    """Kim hangi yarışmaya uygun: öğrencinin girişteki cevapları, yaşı ve sınıfı (js/uygunluk.js, SQL 93, 6.86)."""
    return _hesap_sayfa("Kim hangi yarışmaya uygun", [("Panel", "panel.html"), ("Kim hangi yarışmaya uygun", None)], "ugn", "uygunluk.js", "initUygunluk", ek_js='<script src="js/yarisma.js"></script><script src="js/yarisma-katalog.js"></script><script src="js/tanima.js"></script>')

def build_program():
    """Ders programı: gün, kurum, saat, şube; yönetimde ekibin programı (js/program.js, SQL 56, 6.41)."""
    return _hesap_sayfa("Ders programı", [("Panel", "panel.html"), ("Ders programı", None)], "dpr", "program.js", "initProgram", not_html='<div id="dpr-zil"></div><div id="dpr-son"></div>')

def build_toplanti():
    """Toplantı akışı: şef, koordinatör, eğitim danışmanı ve zümre toplantılarının gündemi, verisi, kararları (js/toplanti.js, SQL 58, 6.45)."""
    return _hesap_sayfa("Toplantı akışı", [("Panel", "panel.html"), ("Toplantı akışı", None)], "tpl", "toplanti.js", "initToplanti",
                        ek_js='<script src="js/yakin-tatil.js"></script><script src="js/excel.js"></script><script src="js/idari.js"></script><script src="js/yarisma-katalog.js"></script>')

def build_zumre_takibi():
    """Zümre takibi: bilgi evleri, haftalık dağılım, malzeme, yıl sonu etkinliği, ilkeler (js/zumre-takibi.js, SQL 86, 6.78)."""
    return _hesap_sayfa("Zümre takibi", [("Panel", "panel.html"), ("Zümre takibi", None)], "zt", "zumre-takibi.js", "initZumreTakibi", ek_js='<script src="js/yarisma.js"></script><script src="js/yarisma-katalog.js"></script><script src="js/yakin-tatil.js"></script>')

def build_isler():
    """İş takibi: kendi listem, bana gelenler, taleplerim, verdiğim işler (js/isler.js, SQL 82, 6.75)."""
    return _hesap_sayfa("İş takibi", [("Panel", "panel.html"), ("İş takibi", None)], "itk", "isler.js", "initIsler", ek_js='<script src="js/yarisma.js"></script>')

def build_egitimler():
    """Ücretsiz eğitimler: öğretmenlerin ortak listesi (js/egitim.js, SQL 57, 6.42)."""
    return _hesap_sayfa("Ücretsiz eğitimler", [("Panel", "panel.html"), ("Ücretsiz eğitimler", None)], "eg", "egitim.js", "initEgitimler", ek_js='<script src="js/yarisma.js"></script>')

def build_yarisma_takvimi():
    """Yarışma takvimi: yaklaşanlar, ay görünümü, bütün yarışmalar (js/yarisma-takvim.js, js/yarisma-katalog.js, SQL 52, 6.37)."""
    return _hesap_sayfa("Yarışma takvimi", [("Panel", "panel.html"), ("Yarışma takvimi", None)], "yt", "yarisma-takvim.js", "initYarismaTakvimi",
                        ek_js='<script src="js/excel.js"></script><script src="js/yarisma-katalog.js"></script><script src="js/yarisma.js"></script>')

def build_subeler():
    """Kurum şubeleri (js/subeler.js): kurum seç, şube aç, öğrenci listesi ekle, ders + öğretmen ata."""
    body = f"""{header(0, [("Panel", "panel.html"), ("Şubeler", None)])}
<main class="wrap hesap">
  {YUK('sb-yuk')}
  <div id="sb" hidden></div>
  <p id="sb-msg" class="kaydedildi" hidden>Kaydedildi</p>
</main>
{FOOT}"""
    return page("Şubeler", body, extra_head=HESAP_CSS,
                script='<script src="js/hesap.js"></script><script src="js/excel.js"></script><script src="js/subeler.js"></script><script>initSubeler();</script>')

def build_mesajlar():
    """Ogretmen icin yalniz mesajlasma ekrani (js/mesaj.js): sube sec, ogrenci sec, yazis."""
    body = f"""{header(0, [("Panel", "panel.html"), ("Öğrenci mesajları", None)])}
<main class="wrap hesap">
  {YUK('ms-yuk')}
  <div id="ms" hidden></div>
</main>
{FOOT}"""
    return page("Öğrenci mesajları", body, extra_head=HESAP_CSS,
                script='<script src="js/hesap.js"></script><script src="js/ses.js"></script><script src="js/mesaj.js"></script><script>initMesajlar();</script>')

def build_talepler():
    """Öğretmenin yanıtlayacağı öğrenci talepleri (js/talep.js, 6.54): arkadaşla yapılan proje, ortak projeyi silme, örnek dosya indirme."""
    kutu = "".join(f'\n  <section class="pkart ornek-istek" id="{k}-istek" aria-live="polite" hidden></section>' for k in ("ortak", "silme", "ornek"))
    return _hesap_sayfa("Öğrenci talepleri", [("Panel", "panel.html"), ("Öğrenci talepleri", None)], "tl", "talep.js", "initTalepler", kutu,
                        '<script src="js/ornek.js"></script><script src="js/ortak.js"></script>')

def build_polatcraft():
    """PolatCraft: sınıfça oynanan blok dünyası (js/pc-dunya.js üretim, js/pc-motor.js çizim, js/polatcraft.js oyun; SQL 65, 6.58)."""
    return _hesap_sayfa("PolatCraft", [("Oyunlar", "oyunlar.html"), ("PolatCraft", None)], "pc", "polatcraft.js", "initPolatcraft", kayit=[f"da_pc_yerel_{i}" for i in range(6)] + ["da_pc_mac_y", "da_pc_grv_y", "da_pc_grv_x"],
                        ek_js='<script src="js/pc-dunya.js"></script><script src="js/pc-motor.js"></script><script src="js/pc-macera.js"></script><script src="js/pc-yasam.js"></script><script src="js/pc-guc.js"></script><script src="js/pc-carsi.js"></script><script src="js/pc-tus.js"></script><script src="js/hafta-konu.js"></script><script src="js/hafta-dizin.js"></script><script src="js/pc-gorev.js"></script>').replace("</head>", '<link rel="stylesheet" href="css/polatcraft.css">\n</head>', 1)

def _hesap_sayfa(baslik, crumbs, kid, js, init, not_html="", ek_js="", kayit=()):
    body = f"""{header(0, crumbs)}
<main class="wrap hesap">
  {YUK(kid + '-yuk')}
  <div id="{kid}" hidden></div>{not_html}
</main>
{FOOT}"""
    return page(baslik, body, extra_head=HESAP_CSS,
                script=f'<script src="js/hesap.js"></script>{ek_js}<script src="js/{js}"></script>' + (f'<script src="js/ilerleme.js"></script><script>daIlerleme({json.dumps(list(kayit))},{init});</script>' if kayit else f'<script>{init}();</script>'))

def build_lisanslar():
    """Lisanslar (6.34): kendi hak notumuz ve hazır parçaların listesi. Girişsiz açılır. Yeni hazır parça eklenince buraya da yazılır."""
    G = "https://github.com/fettahpolat/ders-atolyesi/blob/main/"
    P = [  # ad, ne işe yarar, lisans adı, lisans metni, kaynak
        ("Scratch düzenleyicisi (değiştirilmiş)", "Scratch atölyesi", "GNU AGPL-3.0", "scratch3/LICENSE", "https://github.com/scratchfoundation/scratch-editor"),
        ("MediaPipe Face Detection", "Scratch'in yüz algılama eklentisi", "Apache-2.0", "js/blockly/LICENSE", "https://github.com/google-ai-edge/mediapipe"),
        ("Blockly 12.5.1", "Görev Sahası'nın, Yağmur Ormanı'nın ve eski blok projelerinin blokları", "Apache-2.0", "js/blockly/LICENSE", "https://github.com/google/blockly"),
        ("PDF.js 3.11.174", "PDF sunumları gösterir", "Apache-2.0", "js/pdfjs/LICENSE", "https://github.com/mozilla/pdf.js"),
        ("pdf-lib 1.17.1", "Yarışma tanıtım PDF'ini hazırlar", "MIT", "js/pdflib/pdf-lib-LICENSE.md", "https://github.com/Hopding/pdf-lib"),
        ("@pdf-lib/fontkit 1.1.1", "PDF'e Türkçe harfli yazı tipini gömer", "MIT", "js/pdflib/fontkit-LICENSE", "https://github.com/Hopding/fontkit"),
        ("DejaVu Sans 2.37", "Yarışma tanıtım PDF'inin yazı tipi", "Bitstream Vera / DejaVu", "js/pdflib/DejaVu-LICENSE", "https://github.com/dejavu-fonts/dejavu-fonts"),
        ("Noto Color Emoji", "Bilgisayarda yapılan etkinliklerin küçük resimleri", "SIL OFL 1.1", "assets/etkinlik/simge-LICENSE.txt", "https://github.com/googlefonts/noto-emoji"),
        ("three.js 0.188.0", "3 boyutlu satranç tahtası", "MIT", "js/three/LICENSE", "https://github.com/mrdoob/three.js"),
        ("supabase-js 2.120.0", "Giriş ve veri bağlantısı", "MIT", "js/supabase.LICENSE.txt", "https://github.com/supabase/supabase-js"),
        ("scratchblocks 3.7.2", "Kitaptaki blok resimleri", "MIT", G + "kaynak/kitap/lib/scratchblocks-LICENSE", "https://github.com/scratchblocks/scratchblocks"),
        ("Nunito", "Kitabın yazı tipi", "SIL OFL 1.1", G + "kaynak/kitap/lib/nunito-OFL.txt", "https://github.com/googlefonts/nunito"),
        ("Baloo 2", "Kitabın yazı tipi", "SIL OFL 1.1", G + "kaynak/kitap/lib/baloo-2-OFL.txt", "https://github.com/EkType/Baloo2"),
    ]
    dis = ' target="_blank" rel="noopener"'
    sat = "".join(f'<tr><td><b>{esc(a)}</b></td><td>{esc(n)}</td><td><a href="{m}"{dis}>{esc(l)}</a></td><td><a href="{k}"{dis}>Kaynak kodu</a></td></tr>' for a, n, l, m, k in P)
    body = f"""{header(0, [("Lisanslar", None)])}
<main class="wrap hesap lisans">
  <section class="pkart">
    <h1>Lisanslar</h1>
    <h2>Ders Atölyesi içerikleri</h2>
    <p>© 2026 Ders Atölyesi. Tüm hakları saklıdır. Siteyi kullanabilir, derste gösterebilir, sayfalara bağlantı verebilirsin.
      Kopyalamak, başka yerde yayımlamak ya da satmak için yazılı izin gerekir. <a href="{G}LICENSE"{dis}>Hak notunun tamamı</a></p>
  </section>
  <section class="pkart" id="mblock">
    <h2>mBlock blokları</h2>
    <p>mBot dersindeki blok görüntüleri ve <code>.mblock</code> proje dosyaları, Makeblock'un mBlock 5 programında hazırlandı. Blok tasarımı, simgeler, mBlock ve mBot adları
      Makeblock'a aittir; Ders Atölyesi'nin Makeblock ile bağlantısı yoktur. Programın kendisi <a href="https://ide.mblock.cc"{dis}>Makeblock'un sitesinden</a> açılır.</p>
  </section>
  <section class="pkart" id="ek-etkinlik">
    <h2>Ek etkinlikler</h2>
    <p>Oturumlardaki “Ek etkinlik” sayfaları, <a href="{okl.SITE}"{dis}>“Yapay Zekâyı Okuldan Öğrendim”</a> programından esinlenip 4 ve 5. sınıf için sadeleştirilerek yeniden yazıldı.
      Özgün içeriğin hakları Massachusetts Institute of Technology'ye aittir. Kaynak <a href="{okl.CC}"{dis}>CC BY-NC-SA 4.0</a> ile sunulduğu için bu etkinliklerin metni ve soruları da aynı lisansla paylaşılır:
      kaynağı yazarak, para kazanmadan ve aynı lisansla kopyalayıp değiştirebilirsin. Yukarıdaki “tüm hakları saklıdır” notu bu sayfaları kapsamaz.</p>
    <p class="note">Program sahipleri bu siteyi onaylamış ya da desteklemiş değildir. Fotoğraf, logo ve çalışma kâğıtları alınmadı.</p>
  </section>
  <section class="pkart" id="scratch">
    <h2>Scratch düzenleyicisi</h2>
    <p>Atölyedeki düzenleyici, Scratch Vakfı'nın açık kaynak düzenleyicisinin değiştirilmiş hâlidir ve GNU AGPL-3.0 ile sunulur.
      Kodunu alabilir, aynı lisansla kullanabilir, değiştirebilir ve paylaşabilirsin.</p>
    <div class="ad-duzen"><a class="btn" href="https://github.com/scratchfoundation/scratch-editor"{dis}>Asıl kaynak kodu</a>
      <a class="btn" href="https://github.com/fettahpolat/ders-atolyesi/tree/main/scratch3"{dis}>Değiştirilmiş hâli</a>
      <a class="btn" href="{G}scratch3/OKU.md"{dis}>Neleri değiştirdik</a>
      <a class="btn" href="{G}kaynak/scratch3_hazirla.py"{dis}>Değiştiren betik</a>
      <a class="btn" href="scratch3/LICENSE"{dis}>Lisans metni</a></div>
    <p class="note">Scratch adı, logosu ve karakterleri sahiplerinin markasıdır. Bu site Scratch Vakfı tarafından onaylanmış ya da desteklenmiş değildir.
      Hazır kukla, dekor ve sesler Scratch'in kendi sunucusundan gelir ve onun koşullarına bağlıdır.</p>
  </section>
  <section class="pkart">
    <h2>Kullandığımız hazır parçalar</h2>
    <div class="tablo-kap"><table class="tablo"><thead><tr><th>Parça</th><th>Ne işe yarar</th><th>Lisans</th><th>Kaynak</th></tr></thead><tbody>{sat}</tbody></table></div>
    <p class="note">Tinkercad, Arduino, micro:bit ve sitede adı geçen diğer ürünlerin adları, kurum logoları ve başka kişilerin hazırladığı görseller sahiplerinindir.</p>
  </section>
</main>
{FOOT}"""
    return page("Lisanslar", body, extra_head=HESAP_CSS)

def build_istek():
    """İstek ve öneri: personel ve öğrenci gönderir, oneri_yonet yanıtlar (js/istek.js, SQL 21)."""
    return _hesap_sayfa("İstek ve öneri", [("İstek ve öneri", None)], "is", "istek.js", "initIstek")

def build_ekip():
    """Ekip mesajları: öğretmen ↔ öğretmen / yönetici, toplu gönderme (js/ekip.js, SQL 21)."""
    return _hesap_sayfa("Ekip mesajları", [("Panel", "panel.html"), ("Ekip mesajları", None)], "ek", "ekip.js", "initEkip")

def build_odevler():
    """Öğretmenin ödevleri ve sınavları: şubeye ödev ver, teslimleri değerlendir; sınav aç, puan gir (js/odev.js, SQL 21, 23)."""
    return _hesap_sayfa("Ödev ve sınav", [("Panel", "panel.html"), ("Ödev ve sınav", None)], "od", "odev.js", "initOdevler")

def build_ogretmenler():
    """Zümre başkanı / yönetici denetimi: kurum → öğretmen → şube → öğrenci (js/denetim.js, SQL 21)."""
    return _hesap_sayfa("Öğretmenler", [("Yönetim paneli", "panel.html"), ("Öğretmenler", None)], "dn", "denetim.js", "initDenetim")

def build_takip():
    """Yönetici ders takibi: kurumun şubeleri, konu ilerlemesi, devamsızlık, kontenjan, yedek, ödev, sınav (js/takip.js, SQL 23)."""
    return _hesap_sayfa("Ders takibi", [("Yönetim paneli", "panel.html"), ("Ders takibi", None)], "tk", "takip.js", "initTakip",
        ek_js='<script src="js/anlama.js"></script><script src="js/sinav.js"></script>')

def build_mufredat():
    """Müfredat modülü: kurum seç → ders → haftalık kurum müfredatı; ekle, sil, değiştir, sırala, aç/kapat (js/mufredat.js, SQL 26)."""
    return _hesap_sayfa("Müfredat", [("Panel", "panel.html"), ("Müfredat", None)], "mf", "mufredat.js", "initMufredat")

def build_ders():
    """Panelden eklenen dersin sayfası: ders, konu ve tahta; veritabanından çizilir (js/ders.js, SQL 48, 6.18.2)."""
    return _hesap_sayfa("Ders", [("Ders", None)], "dr", "ders.js", "initDers", ek_js='<link rel="stylesheet" href="css/etkinlik.css"><link rel="stylesheet" href="css/ekran.css"><link rel="stylesheet" href="css/sunum-ders.css"><script src="js/sunum-ders.js"></script><script src="js/kaynak.js"></script><script src="js/konu-is.js"></script><script src="js/etkinlik-dizin.js"></script>'
        + "<script>var DA_EK=" + json.dumps({k: [e["ad"], e["sure"], e["amac"]] for k, e in okl.EK.items() if okl.ders_no(k)[0] not in COURSES}, ensure_ascii=False) + ";var DA_SUNUM=" + json.dumps(alt_tahta.tanit(), ensure_ascii=False) + ";</script>")

def build_etkinlik():
    """Ekranda yapılan çalışma kâğıdı: kes, yapıştır, çiz, yaz, kontrol et (js/etkinlik.js, SQL 54, 6.39)."""
    return _hesap_sayfa("Çalışma kâğıdı", [("Çalışma kâğıdı", None)], "et", "etkinlik.js", "initEtkinlik",
        ek_js='<link rel="stylesheet" href="css/etkinlik.css"><script src="js/etkinlik-dizin.js"></script><script src="js/etkinlik-ciz.js"></script>')

def build_ekran():
    """Bilgisayarda yapılan etkinlik: küçük görevler, kendi kendini kontrol eder (js/ekran.js, js/ekran-motor.js, kayıt SQL 54, 6.61)."""
    return _hesap_sayfa("Etkinlik", [("Etkinlik", None)], "ekr", "ekran.js", "initEkran",
        ek_js='<link rel="stylesheet" href="css/ekran.css"><script src="js/etkinlik-dizin.js"></script><script src="js/ekran-motor.js"></script>')

def build_klavye():
    """Klavye Kütüphanesi: kurslar, dersler ve oyunlar (js/klavye.js, klavye.json, 6.28; SQL 21 sonuç kaydı)."""
    return _hesap_sayfa("Klavye Kütüphanesi", [("Klavye Kütüphanesi", None)], "kl", "klavye.js", "initKlavye",
        '\n  <p class="note kl-dokun">Dersler ve oyunlar bilgisayar klavyesiyle yazılır.</p>')

def build_kitap():
    """“Sıfırdan Zirveye” kitabı: bölümler oku.html'de ilgili sayfayı açar; sunum yalnız öğretmene görünür (6.29)."""
    pdf = "assets/kitap/sifirdan-zirveye.pdf"
    bolumler = [
        (4, "#2563eb", "Bilgisayarı Tanıyalım", "Donanım, yazılım, RAM ile disk farkı, 0 ve 1."),
        (16, "#059669", "Algoritma ve Akış Şeması", "Adım adım düşünme; sıralı, kararlı ve döngülü akış."),
        (24, "#ea580c", "Kodlamanın Temel Fikirleri", "Değişken, döngü, koşul, fonksiyon ve parametre."),
        (33, "#7c4dcc", "Scratch'in Bütün Komutları", "Her blok ne işe yarar, onunla neler yapılır?"),
        (51, "#db2777", "Projeler: Zirveye Tırmanış", "Robi'yle tanışmadan kendi oyununa altı proje."),
        (62, "#0b4f8c", "Cevap Anahtarı", "Önce kendin dene, sonra bak."),
    ]
    kart = "".join(f'''<a class="ccard" href="oku.html?d=kitap#{n}" style="--ac:{r};--acs:#f1f5f9">
  <span class="cgrade">Sayfa {n}</span><h2>{esc(a)}</h2><p>{esc(m)}</p></a>''' for n, r, a, m in bolumler)
    body = f"""{header(0, [("Sıfırdan Zirveye", None)])}
<main class="wrap">
  <section class="kitap-ust">
    <a href="oku.html?d=kitap"><img src="assets/kitap/kapak.jpg" width="620" height="877" alt="Sıfırdan Zirveye kitabının kapağı"></a>
    <div>
      <h1>Sıfırdan Zirveye</h1>
      <p>Bilgisayarın içinden kendi oyununa: bilgisayar, algoritma ve Scratch, resimlerle ve örneklerle. 63 sayfa.</p>
      <p class="kitap-dug"><a class="btn primary" href="oku.html?d=kitap#1">Kitabı oku</a>
      <a class="btn" id="kitap-devam" href="oku.html?d=kitap" hidden>Devam et</a>
      <a class="btn" href="{pdf}" download>Kitabı indir (PDF)</a>
      <a class="btn tonly" href="oku.html?d=sunum" hidden>Sınıf sunumunu aç</a></p>
    </div>
  </section>
  <section class="cgroup"><div class="cghead"><h2>Bölümler</h2></div><div class="cards">{kart}</div></section>
</main>
{FOOT}"""
    return page("Sıfırdan Zirveye", body, script='<script src="js/sunum.js"></script><script>initKitap();</script>')

def build_oyunlar():
    """Oyun atölyesi: hazır oyunlar herkese, öğretmenin oyunları ve sonuçlar SQL 38 ile (js/oyun.js, js/oyun-motor.js, 6.27)."""
    return _hesap_sayfa("Oyun atölyesi", [("Oyunlar", None)], "oy", "oyun.js", "initOyunlar",
        ek_js='<script src="js/oyun-motor.js"></script>').replace("</head>", '<link rel="stylesheet" href="css/oyun.css">\n</head>', 1)

def build_satranc():
    """Satranç: aynı sınıftan iki öğrenci iki ekranda, ya da aynı ekranda iki kişi (js/satranc.js, SQL 49, 6.44)."""
    return _hesap_sayfa("Satranç", [("Oyunlar", "oyunlar.html"), ("Satranç", None)], "st", "satranc.js", "initSatranc").replace(
        "</head>", '<link rel="stylesheet" href="css/satranc.css">\n<script defer src="js/three/three.min.js"></script>\n<script defer src="js/satranc3b.js"></script>\n</head>', 1).replace(
        '<script src="js/satranc.js">', '<script src="js/satranc-bulmaca-veri.js"></script><script src="js/satranc-bulmaca.js"></script><script src="js/satranc.js">', 1)

def build_saha():
    """Görev Sahası: robot yarışması görevlerine sanal sahada hazırlık (js/saha.js, js/saha-motor.js, 6.56). Girişsiz de açılır."""
    return _hesap_sayfa("Görev Sahası", [("Oyunlar", "oyunlar.html"), ("Görev Sahası", None)], "sa", "saha.js", "initSaha", kayit=("da_saha", "da_saha_ders"),
        ek_js='<script src="js/blockly/blockly_compressed.js"></script><script src="js/blockly/tr.js"></script><script src="js/saha-motor.js"></script><script src="js/saha-ders.js"></script>').replace(
        "</head>", '<link rel="stylesheet" href="css/saha.css">\n</head>', 1)

def build_orman():
    """Yağmur Ormanı: dört rollü robot takımı için sanal saha, kod, sınıflandırma atölyesi ve rehber (js/orman*.js, 6.59). Girişsiz de açılır."""
    return _hesap_sayfa("Yağmur Ormanı", [("Oyunlar", "oyunlar.html"), ("Yağmur Ormanı", None)], "or", "orman.js", "initOrman", kayit=("da_orman",),
        ek_js='<script src="js/blockly/blockly_compressed.js"></script><script src="js/blockly/tr.js"></script><script src="js/orman-motor.js"></script><script src="js/orman-dil.js"></script><script src="js/orman-rehber.js"></script>').replace(
        "</head>", '<link rel="stylesheet" href="css/saha.css">\n<link rel="stylesheet" href="css/orman.css">\n</head>', 1)

def build_tuval():
    """Kod Tuvali: sanal araba, motor, renk sensörü ve kumandayı blokla çalıştıran serbest tuval, 12 proje ve haftanın görevi (js/tuval*.js, js/hafta-*.js, 6.62, 6.64). Girişsiz de açılır."""
    return _hesap_sayfa("Kod Tuvali", [("Oyunlar", "oyunlar.html"), ("Kod Tuvali", None)], "tv", "tuval.js", "initTuval", kayit=("da_tuval",),
        ek_js='<script src="js/blockly/blockly_compressed.js"></script><script src="js/blockly/tr.js"></script><script src="js/orman-motor.js"></script><script src="js/orman-dil.js"></script><script src="js/tuval-motor.js"></script><script src="js/tuval-proje.js"></script><script src="js/hafta-konu.js"></script><script src="js/hafta-dizin.js"></script><script src="js/tuval-hafta.js"></script>').replace(
        "</head>", '<link rel="stylesheet" href="css/saha.css">\n<link rel="stylesheet" href="css/orman.css">\n<link rel="stylesheet" href="css/tuval.css">\n</head>', 1)

def build_turnuva():
    """Sıfırdan Turnuvaya: robot yarışmasını hiç bilmeyeni adım adım turnuvaya hazırlar (js/turnuva-yolu.js, js/turnuva-adim.js, 6.60). Girişsiz de açılır."""
    return _hesap_sayfa("Sıfırdan Turnuvaya", [("Oyunlar", "oyunlar.html"), ("Sıfırdan Turnuvaya", None)], "ty", "turnuva-yolu.js", "initTurnuva", kayit=("da_turnuva", "da_saha_ders"),
        ek_js='<script src="js/saha-motor.js"></script><script src="js/saha-ders.js"></script><script src="js/turnuva-adim.js"></script>').replace(
        "</head>", '<link rel="stylesheet" href="css/turnuva.css">\n</head>', 1)

def build_dersplan():
    """Ogretmenin dersi: akademik takvime gore onceki, bu ve gelecek hafta, donem takvimi (js/plan.js)."""
    body = f"""{header(0, [("Derslerim", "dersplan.html"), ("Ders planı", None)])}
<main class="wrap hesap">
  {YUK('dp-yuk')}
  <div id="dp" hidden></div>
</main>
{FOOT}"""
    return page("Ders planı", body, extra_head=HESAP_CSS,
                script='<script src="js/konu-is.js"></script><script src="js/sube-is.js"></script><script src="js/plan.js"></script><script>initDersPlan();</script>')

def _pdf_ekrani(baslik, geri, geri_ad, kur):
    """PDF ekranı: sunum.html ve oku.html (js/sunum.js, 6.4)."""
    body = """<div class="board" style="--ac:#2f6fdf;--acs:#e6eefc">
  <div class="bbar">
    <a class="bx" href="GERI">&larr; GAD</a>
    <span class="btitle">BASLIK</span>
    <span class="bnav">
      <span id="cnt"></span>
      <button id="fs" title="Tam ekran (F)" aria-label="Tam ekran">⛶</button>
      <button id="pr" title="Yazdır" aria-label="Yazdır">⎙</button>
    </span>
  </div>
  <div class="stage"></div>
  <button class="edge prev" id="eprev" type="button" aria-label="Önceki sayfa">
    <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
      <path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="2.6"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <button class="edge next" id="enext" type="button" aria-label="Sonraki sayfa">
    <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
      <path d="M9 4 L17 12 L9 20" fill="none" stroke="currentColor" stroke-width="2.6"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <div class="prog"><span id="pbar"></span></div>
</div>""".replace("GERI", geri).replace("GAD", geri_ad).replace("BASLIK", baslik)
    return page(baslik, body, cls="boardpage pdfekran",
                script='<script src="js/sunum.js"></script><script>' + kur + '();</script>')

def build_sunum():
    """Öğretmenin yüklediği PDF'i tahta sunumu olarak gösterir."""
    return _pdf_ekrani("Sunum", "sinif.html", "Sınıflarım", "initSunum")

def build_oku():
    """Sitenin kitabı ve sınıf sunumu: oku.html?d=kitap#16, oku.html?d=sunum."""
    return _pdf_ekrani("Sıfırdan Zirveye", "kitap.html", "Kitap", "initOku")

def build_rapor():
    body = f"""{header(0, [("Panel", "panel.html"), ("Raporlar", None)])}
<main class="wrap hesap">
  {YUK('rp-yuk')}
  <div id="rp" hidden></div>
</main>
{FOOT}"""
    return page("Raporlar", body, extra_head=HESAP_CSS,
                script='<script src="js/hesap.js"></script><script src="js/sinif.js"></script><script>initRapor();</script>')

def build_portfolyo():
    body = f"""{header(0, [("Öğrenci Portfolyosu", None)])}
<main class="wrap hesap portf">
  {YUK('og-yuk')}
  <div id="og" hidden></div>
</main>
{FOOT}"""
    return page("Öğrenci Profili & Scratch Portfolyosu", body, extra_head=HESAP_CSS,
                script='<script src="js/hesap.js"></script><script src="js/anlama.js"></script><script src="js/sinav.js"></script><script src="js/ortak.js"></script><script src="js/kirp.js"></script><script src="js/ses.js"></script><script src="js/grup.js"></script><link rel="stylesheet" href="css/kagit-portfolyo.css"><script src="js/etkinlik-dizin.js"></script><script src="js/etkinlik-ciz.js"></script><script src="js/kagit-portfolyo.js"></script><script src="js/sertifika.js"></script><script src="js/ogrenci.js"></script><script src="js/sc-degerlendir.js"></script><script>initOgrenci();</script>')

def build_veli():
    """Velinin kendi koduyla girip bilgilendirmeyi okuduğu ve izinlerini verdiği sayfa (docs/MIMARI.md 6.74)."""
    body = f"""{header(0, [("Veli", None)])}
<main class="wrap hesap veli" id="veli">
  {YUK('vl-yuk')}
</main>
{FOOT}"""
    return page("Veli sayfası", body, extra_head=EK_CSS + HESAP_CSS + '<meta name="robots" content="noindex">',
                script='<script src="js/veli.js"></script><script>initVeli();</script>')

def build_yarisma_tanitim():
    """Velinin davet mesajındaki bağlantıyla girişsiz açtığı yarışma tanıtımı (docs/MIMARI.md 6.82)."""
    body = f"""{header(0, [("Yarışma tanıtımı", None)])}
<main class="wrap hesap ytn" id="ytn">
  {YUK('ytn-yuk')}
</main>
{FOOT}"""
    return page("Yarışma tanıtımı", body, extra_head=EK_CSS + HESAP_CSS + '<meta name="robots" content="noindex">',
                script='<script src="js/tanitim-pdf.js"></script><script src="js/yarisma-tanitim.js"></script><script>initYarismaTanitim();</script>')

def build_scratch():
    """Ogretmenin ogrenciden bagimsiz Scratch atolyesi (js/site.js initScratchOgretmen).
    Icine Scratch'in kendi duzenleyicisi scratch3/ gomulur (2026-12-22'den beri; blok.html yalniz eski .blok projeleri icin)."""
    body = f"""{header(0, [("Panel", "panel.html"), ("Scratch", None)])}
<main class="wrap hesap">
  <section id="sc-kapi" class="pkart">
    <h1 style="margin:0 0 6px">Öğretmen Scratch Atölyesi</h1>
    <p id="sc-kapi-m" class="note">Yükleniyor…</p>
    <p id="sc-kapi-b" hidden><a class="btn primary" href="giris.html?geri=scratch.html">Öğretmen Girişi Yap</a></p>
  </section>
  <div id="sc-ic" hidden>
    <section class="sc-ekran" data-ekrana-sigdir>
      <div class="sc-cubuk">
        <h2 class="sc-cubuk-ad">Scratch · Öğretmen</h2>
        <div class="ad-duzen">
          <a id="sc-geri" class="btn" href="#" hidden>&larr; Oturuma dön</a>
          <button class="btn" type="button" id="sc-tam">Tam Ekran</button>
          <a class="btn" id="sc-yeni" href="scratch3/index.html" target="_blank" rel="noopener">Yeni Sekmede Aç ↗</a>
        </div>
      </div>
      <div id="sc-wrap" class="tw-wrap">
        <div class="tw-fullbar"><b>Scratch · Öğretmen</b><button class="btn" type="button" id="sc-tam2">Tam Ekrandan Çık (ESC)</button></div>
        <iframe id="sc-frame" class="tw-frame blok-frame" title="Scratch blok kodlama atölyesi" allow="fullscreen; microphone; camera"></iframe>
      </div>
    </section>
    <section class="pkart">
      <p class="note" style="margin:0">Öğrenci girişi gerekmez; tahtada örnek göstermek ya da kendi projeni hazırlamak için. Scratch'in kendi düzenleyicisi (kedi ve logo çıkarıldı); ilk açılış biraz sürebilir. Buradaki çalışman kendiliğinden saklanmaz: <b>Dosya → Bilgisayarına kaydet</b> ile <code>.sb3</code> olarak indir.</p>
      <p class="note" style="margin:8px 0 0">Düzenleyici, Scratch Vakfı'nın açık kaynak kodunun değiştirilmiş hâlidir (AGPL-3.0). <a href="lisanslar.html#scratch" target="_blank" rel="noopener">Kaynak kodu ve lisans</a></p>
    </section>
    <section class="pkart">
      <h2 style="margin:0 0 6px">Kendi scratch.mit.edu hesabım</h2>
      <p class="note">Hazır <code>.sb3</code> dosyalarını açmak ya da Scratch topluluğunda paylaşmak için. Kullanıcı adını yaz, düğmeye bas: Scratch yeni sekmede profilinle açılır, kullanıcı adın kopyalanır. Scratch başka bir siteden otomatik girişe izin vermez; açılan sayfada <b>Giriş Yap</b> deyip yapıştırman yeterli. Şifren burada saklanmaz; yalnızca kullanıcı adın bu bilgisayarda hatırlanır.</p>
      <div class="ad-duzen" style="align-items:center">
        <input type="text" id="sc-ad" maxlength="40" placeholder="Scratch kullanıcı adın" aria-label="Scratch kullanıcı adın" style="min-width:220px">
        <button class="btn primary" type="button" id="sc-ac">scratch.mit.edu hesabımı aç ↗</button>
      </div>
      <p id="sc-msg" class="note" role="status"></p>
    </section>
  </div>
</main>
{FOOT}"""
    return page("Öğretmen Scratch", body, extra_head=HESAP_CSS,
                script='<script>initScratchOgretmen();</script>')

def build_blok():
    """Kendi blok kodlama uygulamamiz (Scratch benzeri). Kendi kabugu var; scratch.html ve
    portfolyo Atolye sekmesine ayni kokenden iframe ile gomulur. Blockly depoda (js/blockly/)."""
    return """<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Scratch · Blok Atölyesi</title>
<link rel="stylesheet" href="css/blok.css">
</head>
<body>
<div class="ba" id="ba">
  <header class="ba-ust">
    <span class="ba-logo"><i>▣</i>Blok Atölyesi</span>
    <span class="ba-ayrac"></span>
    <button type="button" class="ba-dug" data-a="yeni" title="Boş proje">Yeni</button>
    <button type="button" class="ba-dug" data-a="ac" title=".blok dosyası aç">Aç</button>
    <button type="button" class="ba-dug" data-a="indir" title="Projeyi .blok dosyası olarak indir">Bilgisayara Kaydet</button>
    <input id="ba-ad" type="text" maxlength="80" aria-label="Proje adı" title="Proje adı">
    <button type="button" class="ba-dug ana" id="ba-portfolyo" data-a="portfolyo" hidden>💾 Portfolyoma Kaydet</button>
    <span class="ba-bosluk"></span>
    <span class="ba-durum" id="ba-durum" role="status"></span>
    <input id="ba-dosya" type="file" accept=".blok,.json,application/json" hidden>
    <input id="ba-ses-dosya" type="file" accept="audio/*" hidden>
    <input id="ba-resim" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" hidden>
  </header>
  <div class="ba-govde">
    <div class="ba-sol">
      <div class="ba-sekmeler" role="tablist">
        <button type="button" class="on" role="tab" data-a="sekme" data-s="kod"><span class="ba-sk-ikon">⌨</span>Kod</button>
        <button type="button" role="tab" data-a="sekme" data-s="kilik" id="ba-sekme-kilik"><span class="ba-sk-ikon">🖌</span><span id="ba-sekme-kilik-ad">Kılıklar</span></button>
        <button type="button" role="tab" data-a="sekme" data-s="ses"><span class="ba-sk-ikon">🔊</span>Sesler</button>
      </div>
      <div class="ba-kod"><div class="ba-kat" id="ba-kat" role="tablist" aria-label="Blok kategorileri"></div><div id="ba-blockly"></div><div class="ba-kilik-alan" id="ba-kilikler" hidden></div><div class="ba-kilik-alan" id="ba-sesler" hidden></div></div>
    </div>
    <aside class="ba-sag">
      <div class="ba-sahne-ust">
        <div class="ba-oynat">
          <button type="button" class="ba-ikon basla" id="ba-basla" data-a="basla" title="Yeşil bayrak: başlat" aria-label="Başlat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v18" stroke="#3d7a2a" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M6 4c3-1.6 5.5 1.4 8.5 0 1.3-.6 2.6-.9 3.9-.5v9.4c-1.3-.4-2.6-.1-3.9.5-3 1.4-5.5-1.6-8.5 0z" fill="#4cbf56" stroke="#3d7a2a" stroke-width="1.2" stroke-linejoin="round"/></svg></button>
          <button type="button" class="ba-ikon dur" data-a="dur" title="Durdur" aria-label="Durdur"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z" fill="#ec5959" stroke="#b84848" stroke-width="1.2" stroke-linejoin="round"/></svg></button>
        </div>
        <span class="ba-bosluk"></span>
        <button type="button" class="ba-ikon kucuk" data-a="buyuk" title="Büyük sahne (ESC ile çık)" aria-label="Büyük sahne"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="#575e75" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>
      </div>
      <div class="ba-sahne-kutu">
        <canvas id="ba-sahne" tabindex="0" aria-label="Sahne"></canvas>
        <div class="ba-sor" id="ba-sor" hidden>
          <p id="ba-sor-metin"></p>
          <form id="ba-sor-form"><input id="ba-sor-girdi" type="text" maxlength="200" autocomplete="off" aria-label="Cevap"><button type="submit">✓</button></form>
        </div>
      </div>
      <div class="ba-hedef-alan">
        <div class="ba-kukla-panel">
          <div class="ba-bilgi" id="ba-bilgi"></div>
          <div class="ba-izgara" id="ba-kuklalar"></div>
        </div>
        <div class="ba-sahne-sec" id="ba-sahne-sec"></div>
      </div>
    </aside>
  </div>
  <div class="ba-modal" id="ba-modal" hidden>
    <div class="ba-modal-kutu" role="dialog" aria-modal="true" aria-labelledby="ba-modal-baslik">
      <div class="ba-modal-bas"><span id="ba-modal-baslik">Seç</span><button type="button" data-a="modal-kapat" aria-label="Kapat">×</button></div>
      <div class="ba-modal-ic" id="ba-modal-ic"></div>
    </div>
  </div>
</div>
<script src="js/blockly/blockly_compressed.js"></script>
<script src="js/blockly/tr.js"></script>
<script src="js/blok-varlik.js"></script>
<script src="js/blok-boya.js"></script>
<script src="js/ilerleme.js"></script>
<script src="js/blok.js"></script>
</body>
</html>
"""

HESAP_CSS = """<style>
.hesap{max-width:1280px}
.hkart,.pkart{background:var(--card,#fff);border:1px solid var(--line,#ddd);border-radius:10px;padding:20px 24px;margin:16px 0;box-shadow:0 1px 2px rgba(15,27,45,.04)}
.hkart{max-width:460px;margin:30px auto}
.hsekme{display:flex;gap:6px;margin-bottom:14px}
.hsekme button{flex:1;padding:9px;border:1px solid var(--line,#ddd);background:#fff;border-radius:6px;font:inherit;font-weight:700;cursor:pointer}
.hsekme button.on{background:#0b4f8c;color:#fff;border-color:#0b4f8c}
.hform{display:grid;gap:12px}
.hform h1{font-size:24px;margin:0}
.hform label{display:grid;gap:5px;font-weight:600}
.hform input,.pkart select,.pkart input[type=text]{font:inherit;padding:9px 12px;border:1px solid var(--line2,#cbd5e1);border-radius:6px;background:#fff}
.hlink{background:none;border:0;color:#0b4f8c;font:inherit;text-decoration:underline;cursor:pointer;justify-self:start;padding:0}
.hmsg{margin:14px 0 0;padding:10px 12px;border-radius:10px;background:#e8f0fa}
.hmsg.hata{background:#fdecea;color:#b42318}
.pbas{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}
.pbas h1{margin:0;font-size:26px}
.rozet{display:inline-block;padding:3px 10px;border-radius:99px;background:#e8f0fa;color:#0b4f8c;font-weight:700;font-size:13px}
.rozet.ok{background:#e6f5ee;color:#0f7b4f}.rozet.bek{background:#fff4e0;color:#a15c00}.rozet.red{background:#fdecea;color:#b42318}
.pkart h2{margin:0 0 4px;font-size:19px}
.pkart .note{margin:0 0 12px}
.ptab{width:100%;border-collapse:collapse;font-size:15px}
.ptab th{text-align:left;font-size:13px;color:var(--mut,#667);padding:6px 8px;border-bottom:2px solid var(--line,#ddd)}
.ptab td{padding:8px;border-bottom:1px solid var(--line,#eee);vertical-align:middle}
.ptab td.act{white-space:nowrap;text-align:right}
.ptab .btn{padding:6px 12px;font-size:14px}
.psay{display:flex;flex-wrap:wrap;gap:12px;margin:6px 0 4px}
.psay div{flex:1;min-width:140px;background:#f6f8fb;border-radius:12px;padding:12px 14px}
.psay b{display:block;font-size:26px;color:#0b4f8c}
.tk-kart{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:12px;padding:10px 14px;border:1px solid #d5e3f3;border-radius:12px;background:#f8fbff}
.tk-kart .tk-bas{color:#0f172a}
.tk-kart .tk-alan{display:inline-flex;align-items:center;gap:6px;font-size:14px}
.tk-kart code{font-size:15px;font-weight:700;letter-spacing:.04em}
.tk-kart .tk-not{flex-basis:100%;color:var(--mut,#667)}
.pbos{color:var(--mut,#667);font-style:italic}
.dsec{display:flex;flex-wrap:wrap;gap:10px}
.dsec .dk{flex:1;min-width:220px;border:1px solid var(--line,#ddd);border-left:6px solid var(--ac,#0b4f8c);border-radius:12px;padding:12px 14px;display:grid;gap:8px}
.dsec .dk b{font-size:16px}
.ad-duzen{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pkart input[type=date],.pkart input[type=number],.pkart textarea{font:inherit;padding:9px 11px;border:1px solid var(--line,#ccc);border-radius:10px}
.pkart.oniz{background:#fff4e0;border-color:#e0a84a;position:sticky;top:8px;z-index:5}
.pkart.gelistirici{border-style:dashed}
.ilerleme{margin:8px 0 14px;padding:12px 14px;border-radius:12px;background:#f0f6fd}
.kvkk{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#f6f8fb;font-size:14px}
.ptab tr.on td{background:#f0f6fd}
.ptab tr.grup td{background:#f6f8fb;border-bottom:2px solid var(--line,#ddd);padding-top:12px}
.pmodul{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}
.ykutu{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px 14px;margin:8px 0}
.ptab tr.pasif td{opacity:.6}
.ptab td.dusuk{color:#a15c00;font-weight:700}
.yr{display:inline-flex;align-items:center;gap:4px;margin-right:10px;white-space:nowrap;font-size:14px}
.ekle-kutu{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:4px 0 14px;padding:12px 14px;border:1px solid var(--line,#ddd);border-radius:12px}
.gbform{display:grid;gap:8px;max-width:640px}
.gbyanit{margin-top:6px;padding:6px 10px;border-radius:8px;background:#e6f5ee;font-size:14px}
.gbacik{margin-top:6px;font-size:14px;white-space:pre-wrap}
.psekme{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;position:sticky;top:58px;z-index:4;background:var(--paper,#f4f6f9);padding:6px 0}
.psekme button{flex:1;min-width:150px;padding:9px 12px;border:1px solid var(--line,#ddd);background:#fff;border-radius:6px;font:inherit;font-size:14.5px;font-weight:600;cursor:pointer;color:#0b4f8c}
.psekme button.on{background:#0b4f8c;color:#fff;border-color:#0b4f8c}
.psayfa[hidden]{display:none}
/* panelin kendi bölüm menüsü: üstte yatay çubuk (sol menü her sayfada aynı kalır) */
.pduzen{display:block}
.pmenu{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;background:#fff;border:1px solid var(--line,#e2e8f0);border-radius:10px;padding:0 12px;margin:16px 0 0}
.prol{display:flex;align-items:center;gap:8px;padding-right:16px;border-right:1px solid var(--line,#e2e8f0)}
.prol span{font-size:11.5px;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.prol select{padding:6px 8px;border-radius:6px;border:1px solid #cbd5e1;font:inherit;font-size:14px;background:#fff}
.prol b{font-size:14px}
.pkatlar{flex:1;min-width:0}
/* üst sıra: ana başlıklar, seçili olanın altı çizili; alt sıra: yalnız o başlığın bölümleri */
.psira,.palt{display:flex;flex-wrap:wrap;gap:2px}
.psira button,.palt button{background:none;border:0;font:inherit;cursor:pointer;color:#334155}
.psira button{padding:13px 12px 11px;font-size:15px;font-weight:600;border-bottom:3px solid transparent}
.psira button:hover{color:#0b4f8c}
.psira button.on{color:#0b4f8c;border-bottom-color:#0b4f8c}
.psira .phepsi{margin-left:auto;font-weight:500;color:#64748b}
.palt{gap:6px;padding:10px 0;border-top:1px solid var(--line,#e2e8f0)}
.palt button{padding:7px 13px;font-size:14px;border-radius:7px;background:#f1f5f9}
.palt button:hover{background:#e2ebf5}
.palt button.on{background:#0b4f8c;color:#fff}
.pkatlar button:focus-visible{outline:2px solid #0b4f8c;outline-offset:-2px}
.picerik{min-width:0}
.pbolum[hidden],.pkatlar[hidden],.palt[hidden]{display:none}
/* telefon: ana başlıklar iki sütun, bölümler sarılır; yana kayma yok */
@media (max-width:820px){.pmenu{flex-direction:column;align-items:stretch;gap:8px;padding:8px}.prol{border-right:0;padding-right:0}
.prol select{flex:1;min-width:0}
.psira{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.psira:empty{display:none}
.psira button{border:1px solid #dbe3ee;border-radius:8px;padding:9px 10px;font-size:14px;text-align:left;line-height:1.25}
.psira button.on{background:#e8f0f9;border-color:#0b4f8c}
.psira .phepsi{margin-left:0}
.palt{margin-top:8px;padding:8px 0 2px}
.palt button{padding:8px 11px}
.psekme{top:58px}}
.kisiyetki{border:1px solid var(--line,#ddd);border-radius:12px;padding:10px 14px;margin:8px 0}
.kisiyetki summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.kisiyetki[open]{background:#fafcff}
.kisiyetki .ad-duzen{margin:10px 0}
.kisiyetki select,.kisiyetki input[type=text]{font:inherit;padding:7px 9px;border:1px solid var(--line,#ccc);border-radius:9px}
.ykutu{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0 12px}
.ykutu fieldset{border:1px solid var(--line,#ddd);border-radius:10px;padding:8px 12px;margin:0}
.ykutu legend{font-weight:700;font-size:14px;color:#0b4f8c;padding:0 4px}
.ykutu label{display:flex;gap:6px;align-items:center;font-size:14px;padding:3px 0}
.grafik{width:100%;max-width:680px;height:auto;display:block}
.grafik .sv{font-size:11px;font-weight:700;fill:#333}.grafik .sl{font-size:10px;fill:#667}
.yatay{display:grid;gap:8px}
.ysat{display:grid;grid-template-columns:minmax(140px,1.4fr) 2fr auto;gap:10px;align-items:center;font-size:14px}
.ybar{display:flex;height:16px;border-radius:8px;overflow:hidden;background:#eee}
.ysay{white-space:nowrap;color:var(--mut,#667)}
.lj{display:inline-block;width:11px;height:11px;border-radius:3px;margin:0 4px 0 10px;vertical-align:middle}
.hsekme{flex-wrap:wrap}.hsekme button{min-width:110px}
.uyarikutu{border-left:6px solid #c9822b}.uyarikutu.bos{border-left-color:#0f7b4f;padding:12px 18px;font-size:15px}
.uyari{list-style:none;margin:8px 0 6px;padding:0;display:grid;gap:6px}
.uyari li{padding:8px 12px;border-radius:10px;font-size:15px;background:#eef4fb;border-left:4px solid #0b4f8c}
.uyari li.kirmizi{background:#fdecea;border-left-color:#b42318}.uyari li.turuncu{background:#fff4e0;border-left-color:#c9822b}
.uyari .git{margin-left:6px;font-weight:700;white-space:nowrap}
.dfbas{margin:20px 0 6px;font-size:16px}
.dfkutu{display:grid;gap:8px}
.dfsat{display:grid;grid-template-columns:90px 1fr auto;gap:10px;align-items:start;padding:8px 10px;border:1px solid var(--line,#e2e2e2);border-radius:10px;background:#fbfbfa}
.dfsat p{margin:0;font-size:15px}.dfsat .btn{padding:5px 10px;font-size:13px}
.dfgun{margin:12px 0;padding:12px 14px;border:1px solid var(--line,#ddd);border-radius:12px}
.dfgun .dfust{margin-bottom:8px}
.dfgun.eksik{background:#fff4e0;border-color:#e0a84a;font-size:15px}
@media(max-width:640px){.dfsat{grid-template-columns:minmax(0,1fr)}}
.kaydedildi{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#0f7b4f;color:#fff;padding:8px 18px;border-radius:99px;font-weight:700}
@media(max-width:640px){.ysat{grid-template-columns:minmax(0,1fr)}.ptab{font-size:14px}}
</style>"""

def kurum_of(key):
    """Dersin hangi kurum türüne ait olduğu (grup adından). Ana sayfa ve ders listesi kapısı bunu kullanır.
    COURSES'ta "kurum" yazıyorsa o geçerlidir; boş yazı: ders bütün kurumlara açıktır (6.49)."""
    if "kurum" in COURSES[key]:
        return COURSES[key]["kurum"]
    g = (COURSES[key].get("group") or "")
    if "Bilgi Ev" in g:
        return "bilgi_evi"
    if "Çocuk Üniversitesi" in g:
        return "cocuk_universitesi"
    return "diger"

def build_ayarlar():
    return ("/* build.py uretir. Yalnizca herkese acik Supabase adresi ve anahtari. */\n"
            "window.DA_AYAR = " + json.dumps({"url": SITE.get("supabase_url", ""),
                                              "key": SITE.get("supabase_key", ""),
                                              "kurye": SITE.get("dosya_kuryesi", "")}) + ";\n"
            "window.DA_HAZIR = " + json.dumps(sorted(SESSIONS.keys())) + ";\n"
            "window.DA_DERS_KURUM = " + json.dumps({k: kurum_of(k) for k in COURSES}, ensure_ascii=False) + ";\n")

# ------------------------------------------------------------------ SUPABASE SQL

def sql_lit(text):
    text = str(text)
    n = 0
    while True:
        tag = f"$d{n}$"
        if tag not in text:
            return f"{tag}{text}{tag}"
        n += 1

def public_session(d):
    return {k: v for k, v in d.items() if k not in ("teacher", "mistakes", "stuck")} | {
        "kahoot": {k: v for k, v in d.get("kahoot", {}).items() if k not in ("notes", "questions")}}

def build_katalog_sql():
    out = ["-- Ders Atölyesi · ders kataloğu (build.py üretir; tekrar çalıştırmak güvenlidir)",
           "begin;"]
    for sira, (key, c) in enumerate(COURSES.items(), 1):
        out.append(f"""insert into public.dersler (kod, zumre_id, ad, sinif, renk, renk_acik, tanitim, sira)
select {sql_lit(key)}, z.id, {sql_lit(c['title'])}, {sql_lit(c['grade'])}, {sql_lit(c['accent'])}, {sql_lit(c['accent_soft'])}, {sql_lit(c.get('intro',''))}, {sira}
from public.zumreler z where z.ad = 'Bilişim'
on conflict (kod) do update set ad = excluded.ad, sinif = excluded.sinif, renk = excluded.renk,
  renk_acik = excluded.renk_acik, tanitim = excluded.tanitim, sira = excluded.sira;""")
        for msira, (mad, ss) in enumerate(c["modules"], 1):
            out.append(f"""insert into public.moduller (ders_id, sira, ad)
select d.id, {msira}, {sql_lit(mad)} from public.dersler d where d.kod = {sql_lit(key)}
on conflict (ders_id, sira) do update set ad = excluded.ad;""")
            for no, title, tool, st in ss:
                skey = f"{key}-{no}"
                icerik = (sql_lit(json.dumps(public_session(SESSIONS[skey]), ensure_ascii=False)) + "::jsonb"
                          if skey in SESSIONS else "null::jsonb")
                out.append(f"""insert into public.oturumlar (kod, ders_id, modul_id, no, baslik, arac, durum, icerik)
select {sql_lit(skey)}, d.id, m.id, {int(no)}, {sql_lit(title)}, {sql_lit(tool)}, {sql_lit(st)}, {icerik}
from public.dersler d join public.moduller m on m.ders_id = d.id and m.sira = {msira} where d.kod = {sql_lit(key)}
on conflict (kod) do update set modul_id = excluded.modul_id, no = excluded.no, baslik = excluded.baslik,
  arac = excluded.arac, durum = excluded.durum, icerik = excluded.icerik, guncelleme = now();""")
    out.append("commit;")
    return "\n".join(out) + "\n"

def build_katalog_json():
    """Panelin veritabanına yazdığı katalog (06_otomasyon.sql: katalog_esitle)."""
    dersler = []
    for sira, (key, c) in enumerate(COURSES.items(), 1):
        mods = []
        for msira, (mad, ss) in enumerate(c["modules"], 1):
            ots = []
            for no, title, tool, st in ss:
                skey = f"{key}-{no}"
                ots.append({"kod": skey, "no": int(no), "baslik": title, "arac": tool, "durum": st,
                            "icerik": public_session(SESSIONS[skey]) if skey in SESSIONS else None})
            mods.append({"sira": msira, "ad": mad, "oturumlar": ots})
        dersler.append({"kod": key, "zumre": "Bilişim", "ad": c["title"], "sinif": c["grade"], "renk": c["accent"],
                        "renk_acik": c["accent_soft"], "tanitim": c.get("intro", ""), "sira": sira, "moduller": mods})
    govde = json.dumps({"dersler": dersler}, ensure_ascii=False, sort_keys=True)
    surum = hashlib.sha1(govde.encode("utf-8")).hexdigest()[:12]
    return json.dumps({"surum": surum, "dersler": dersler}, ensure_ascii=False, sort_keys=True) + "\n"

def build_notlar_sql():
    out = ["-- Ders Atölyesi · öğretmen notları (GİZLİ: herkese açık depoya konmaz)", "begin;"]
    for skey, d in SESSIONS.items():
        if "teacher" not in d:
            continue
        ic = {k: d[k] for k in ("teacher", "mistakes", "stuck") if k in d}
        ic["kahoot"] = {k: v for k, v in d.get("kahoot", {}).items() if k in ("notes", "questions")}
        out.append(f"""insert into public.ogretmen_notlari (oturum_id, html, icerik)
select o.id, {sql_lit(teacher_note_html(skey))}, {sql_lit(json.dumps(ic, ensure_ascii=False))}::jsonb
from public.oturumlar o where o.kod = {sql_lit(skey)}
on conflict (oturum_id) do update set html = excluded.html, icerik = excluded.icerik, guncelleme = now();""")
    out.append("commit;")
    return "\n".join(out) + "\n"

# ------------------------------------------------------------------ BLOK SOZLUGU

def build_blok_sozlugu():
    c = COURSES["robotik"]
    cats = [
        ("events", "Olaylar (Sarı)", "#FFBF00", "Kodun NE ZAMAN başlayacağını belirleyen şapka bloklarıdır.",
         [("events", "⚑ yeşil bayrak tıklandığında", 0), ("events", "bu kuklaya tıklandığında", 0), ("events", "(seviye_2) haberini sal", 0)], "Oturum 5, 7, 12"),
        ("motion", "Hareket (Mavi)", "#4C97FF", "Kuklayı X–Y koordinatlarında taşır, döndürür ve kenardan sektirir.",
         [("motion", "x: (-180) y: (-120) konumuna git", 0), ("motion", "(1) saniyede x: (0) y: (100) konumuna git", 0), ("motion", "kenara geldiyse sektir", 0)], "Oturum 5, 6, 8, 9"),
        ("looks", "Görünüm (Mor)", "#9966FF", "Konuşma balonları, kılık (kostüm) değişimi, dekor ve göster/gizle blokları.",
         [("looks", "(Merhaba!) diye (2) saniye konuş", 0), ("looks", "sonraki kılık", 0), ("looks", "(Space) dekoruna geç", 0)], "Oturum 5, 6, 7"),
        ("sound", "Ses (Pembe)", "#CF63CF", "Kuklalara ve oyun olaylarına müzik veya efekt sesi ekler.",
         [("sound", "(Pop) sesini başlat", 0), ("sound", "(Meow) sesini bitene kadar çal", 0)], "Oturum 5, 6, 9, 16"),
        ("control", "Kontrol (Turuncu)", "#FFAB19", "Döngüler, bekleme, 'eğer/değilse' kararları ve ikiz (klon) blokları.",
         [("control", "sürekli tekrarla", 0), ("control", "eğer <(Puan) = (10)> ise", 1), ("control", "(kendimin) ikizini yarat", 2), ("end", "son", 1), ("end", "son", 0)], "Oturum 6, 8, 11"),
        ("sensing", "Algılama (Açık Mavi)", "#5CB1D6", "Kuklanın çevresini, tuşları, fareyi ve renkleri hissetmesini sağlar.",
         [("sensing", "<(sağ ok) tuşuna basıldı mı?>", 0), ("sensing", "<(Raket) değiyor mu?>", 0), ("sensing", "(farenin x'i)", 0)], "Oturum 8, 9, 13"),
        ("operators", "Operatörler (Yeşil)", "#59C059", "Toplama, karşılaştırma (<, >, =), rastgele sayı ve mantık (ve/veya).",
         [("operators", "((160) ile (200) arasında rastgele sayı seç)", 0), ("operators", "<(Puan1) > (Puan2)>", 0)], "Oturum 9, 10, 13"),
        ("variables", "Değişkenler (Koyu Turuncu)", "#FF8C1A", "Puan, Can, Süre, Hız ve Mesafe gibi değişen bilgileri bellekte saklar.",
         [("variables", "(Puan) değişkenini (0) yap", 0), ("variables", "(Puan) değişkenini (1) kadar değiştir", 0)], "Oturum 10, 11, 12, 30"),
        ("myblocks", "Bloklarım (Kırmızı-Pembe)", "#FF6680", "Tekrar eden kodları tek bir özel blok (fonksiyon) altında toplar.",
         [("myblocks", "tanımla [HasarAl]", 0), ("myblocks", "HasarAl", 0)], "Oturum 12, 15, 30"),
    ]
    fbtns = '<button type="button" class="on" data-cat="all">Tümü (9 Kategori)</button>' + "".join(
        f'<button type="button" data-cat="{cid}">{esc(name.split(" (")[0])}</button>' for cid, name, _, _, _, _ in cats)
    cards = []
    for cid, name, col, desc, blks, weeks in cats:
        cards.append(f"""<article class="bdict-card" data-cat="{cid}" style="--bc:{col}">
  <h3>{esc(name)}</h3>
  <p>{esc(desc)}</p>
  {render_blocks(blks)}
  <p class="note" style="margin-top:10px"><b>Kullanılan haftalar:</b> {esc(weeks)}</p>
</article>""")
    bridge = [
        ("⚑ Yeşil bayrak (hazırlık)", "void setup() { pinMode(8, OUTPUT); }", "Başlangıçta 1 kez çalışır (pin ayarı / sıfırlama)."),
        ("sürekli tekrarla", "void loop() { ... }", "Elektrik kesilene kadar durmadan tekrarlar."),
        ("(1) saniye bekle", "delay(1000);", "1 saniye = 1000 milisaniye bekler."),
        ("eğer <şart> ise / değilse", "if (sart) { ... } else { ... }", "Koşula göre iki farklı yoldan birini seçer."),
        ("(Puan) = 0", "long mesafe = 0;", "Bellekte sayısal veri (değişken) tutar."),
        ("tuşa basıldı mı? / değiyor mu?", "digitalRead(5) == 1", "Buton veya sensörden giriş (INPUT) okur."),
        ("Görünüm / Ses ver", "digitalWrite(8, HIGH); / tone(4, 1000);", "LED, Buzzer veya Motor çıkışı (OUTPUT) verir."),
        ("Bloklarım: HasarAl", "long mesafeOkuCm() { ... }", "Tekrar eden kodu fonksiyon olarak tanımlar."),
    ]
    brows = "".join(f"<tr><td><b>{esc(a)}</b></td><td><code>{esc(b)}</code></td><td>{esc(d)}</td></tr>" for a, b, d in bridge)
    body = f"""{header(0, [(c['title'], 'robotik.html'), ("Blok Sözlüğü", None)])}
<main class="wrap" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="chead">
    <span class="cgrade">Bilgi Evleri · Öğrenci Başvuru Rehberi</span>
    <h1>Scratch 3.0 &amp; Arduino Blok Sözlüğü</h1>
    <p>Kod yazarken hangi rengin ne işe yaradığını unuttuğunda buraya bak! Altta 1. dönem Scratch bloklarının 2. dönem Arduino C++ karşılıklarını da bulabilirsin.</p>
  </section>

  <div class="bfilter" id="bfilter">{fbtns}</div>
  <section class="bdict-grid" id="bdict">{''.join(cards)}</section>

  <section class="panel">
    <h3>1. Dönem Scratch 3.0 ↔ 2. Dönem Arduino C++ Köprü Tablosu</h3>
    <p class="note">1. dönemde öğrendiğin tüm blok mantığı 2. dönemde Tinkercad Arduino kodlarına birebir dönüşür:</p>
    <div style="overflow-x:auto"><table class="brtable">
      <thead><tr><th>Scratch 3.0 Bloğu</th><th>Arduino C++ Karşılığı</th><th>Ne İşe Yarar?</th></tr></thead>
      <tbody>{brows}</tbody>
    </table></div>
  </section>

  <p><a class="btn primary" href="robotik.html">&larr; 34 Haftalık Müfredata Dön</a></p>
</main>
{FOOT}"""
    fjs = """<script>
document.querySelectorAll('#bfilter button').forEach(function(b){
  b.addEventListener('click',function(){
    var c=b.dataset.cat;
    document.querySelectorAll('#bfilter button').forEach(function(x){x.classList.toggle('on',x===b);});
    document.querySelectorAll('#bdict .bdict-card').forEach(function(k){k.hidden=(c!=='all' && k.dataset.cat!==c);});
  });
});
</script>"""
    return page("Scratch 3.0 & Arduino Blok Sözlüğü", body, script=fjs)

# ------------------------------------------------------------------ OGRETMEN-OZEL YENI TASLAK MUFREDAT (V2)

TEACHER_GATE_JS = """<script>
(function(){
  function ac(){
    var ok = !!(window.DA && DA.ben && typeof daYeniMufGorur === 'function' && daYeniMufGorur());
    var g = document.getElementById('ygate'), ic = document.getElementById('yicerik');
    if (g) g.hidden = ok;
    if (ic) ic.hidden = !ok;
  }
  if (window.DA && DA.hazir) ac();
  document.addEventListener('dahazir', ac);
})();
</script>"""

YENI_CSS = """<style>
.ya-basamak{display:grid;gap:14px;grid-template-columns:repeat(3,1fr);margin:0 0 36px}
.ya-bas{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;background:var(--card);
  border:1px solid var(--line);border-top:6px solid var(--r);border-radius:14px;padding:20px}
.ya-bas:nth-child(1){margin-top:56px}.ya-bas:nth-child(2){margin-top:28px}
.ya-bas:hover{border-color:var(--r)}
.ya-bas i{font-style:normal;font-weight:700;color:var(--r)}
.ya-bas b{font-family:var(--serif);font-size:21px;line-height:1.25}
.ya-bas span{color:var(--ink2);font-size:15px;line-height:1.5}
.ya-bas small{color:var(--mut);font-size:14px}
.ya-kay{overflow-x:auto}
.ya-tab{width:100%;border-collapse:collapse;font-size:15px;line-height:1.45}
.ya-tab th,.ya-tab td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.ya-tab th{font-size:14px;color:var(--ink)}
.ya-tab td{color:var(--ink2)}
.ya-tab td:first-child{font-weight:700;color:var(--ink)}
.ya-genis{min-width:680px}
.ya-iki{display:grid;gap:14px;grid-template-columns:1fr 1fr}
.ya-kart{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.ya-kart b{display:block;margin-bottom:4px;color:var(--ink)}
.ya-kart p{margin:0;font-size:15px;line-height:1.5;color:var(--ink2)}
.ya-liste{margin:0;padding-left:20px;color:var(--ink2);line-height:1.6}
.ya-akis{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}
.ya-mod{margin:0 0 14px;color:var(--ink2);line-height:1.55}
.ya-mod b{color:var(--ink)}
.ya-kod{color:var(--mut);font-size:13px}
.ya-uyari{border-left:4px solid #dc2626}
@media(max-width:760px){.ya-basamak,.ya-iki{grid-template-columns:1fr}
  .ya-bas:nth-child(n){margin-top:0}}
@media print{.top,.foot,.cextra,.snav,.actions,.cbtn,#ygate,.da-yan{display:none!important}
  .ya-kart,.ya-bas,.sp-card,tr{break-inside:avoid}h2,h3,.ya-mod{break-after:avoid}.ya-tab{font-size:12px}
  .ya-basamak{grid-template-columns:repeat(3,1fr);margin-bottom:18px}.ya-iki{grid-template-columns:1fr 1fr}
  .ya-basamak .ya-bas{margin-top:0}.panel{padding:14px;margin-bottom:14px}.slist td{padding:6px 8px}.module{margin-bottom:18px}.ya-kay{overflow:visible}.ya-genis{min-width:0}
  .ya-plan{break-before:page}}
</style>"""

def _yeni_kart(b, a, sinif=""):
    return f'<div class="ya-kart {sinif}"><b>{esc(b)}</b><p>{esc(a)}</p></div>'

def _yeni_liste(maddeler):
    return '<ul class="ya-liste">' + "".join(f"<li>{esc(m)}</li>" for m in maddeler) + "</ul>"

def _yeni_tablo(bas, satirlar):
    h = "".join(f'<th scope="col">{esc(x)}</th>' for x in bas)
    r = "".join("<tr>" + "".join(f"<td>{esc(str(x))}</td>" for x in st) + "</tr>" for st in satirlar)
    return f'<div class="ya-kay"><table class="ya-tab ya-genis"><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table></div>'

def _yeni_adres(sv, no=None):
    """1. Seviye hafta adresleri eskisi gibi kalır: robotik-yeni-5.html; diğerleri robotik-yeni-s2-5.html."""
    if no is None:
        return f"robotik-yeni-s{sv['k']}.html"
    return f"robotik-yeni-{sv['ek']}{no}.html"

def _yeni_sayfa(sayfa, baslik, iz, icerik, renk="#7c3aed", acik="#f3e8ff", script=""):
    """Taslak sayfa iskeleti: içerik yalnız zümre başkanına açılır (TEACHER_GATE_JS → daYeniMufGorur)."""
    body = f"""{header(0, iz)}
<main class="wrap" style="--ac:{renk};--acs:{acik}">
  <section id="ygate" class="gate">
    <span class="cgrade">Yalnız zümre başkanı · Taslak</span>
    <h1>Yeni Robotik Müfredatı</h1>
    <p>Bu sayfa hazırlanmakta olan üç seviyeli müfredat taslağıdır. Yalnız zümre başkanı görür. Rolün birden çoksa menüdeki <b>Rolüm</b> bölümünden zümre başkanı rolüne geç.</p>
    <p><a class="btn primary" href="giris.html?geri={esc(sayfa)}">Giriş yap</a> <a class="btn" href="robotik.html">Şu anki müfredata dön</a></p>
  </section>
  <div id="yicerik" hidden>
{icerik}
  </div>
</main>
{FOOT}"""
    return page(f"{baslik}", body, extra_head='<meta name="robots" content="noindex">' + YENI_CSS, script=TEACHER_GATE_JS + script)

YENI_YAZDIR = '<button class="btn" type="button" onclick="window.print()">Yazdır / PDF</button>'

def build_robotik_yeni():
    """Akademi ana sayfası: üç seviyenin çatısı, sarmal harita, ilkeler, değerlendirme."""
    bas = "".join(f"""<a class="ya-bas" style="--r:{s['renk']}" href="{_yeni_adres(s)}">
      <i>{esc(s['kisa'])}</i><b>{esc(s['ad'])}</b><span>{esc(s['ozet'])}</span><small>{esc(s['yas'])} · {esc(s['sure'])}</small></a>""" for s in rad.SEVIYELER)
    kay = "".join(f'<li><a href="{esc(u)}" target="_blank" rel="noopener">{esc(a)}</a></li>' for a, u in rad.KAYNAKLAR)
    ic = f"""    <section class="chead">
      <span class="cgrade">Yalnız zümre başkanı · Taslak</span>
      <h1>Robotik Akademisi: üç yıl, tek yol</h1>
      <p>Çocuk birinci yıl keşfeder, ikinci yıl yapar, üçüncü yıl geliştirir. Her seviye bir öncekinin üstüne kurulur ve bir sonrakine hazırlar.</p>
    </section>
    <div class="ya-basamak">{bas}</div>
    <div class="cextra">{YENI_YAZDIR} <a class="btn" href="robotik.html">Şu anki müfredat</a></div>
    <section class="panel"><h3>Sarmal harita: aynı fikir her yıl derinleşir</h3>
      {_yeni_tablo(["Öğrenme yolu", "1. Seviye", "2. Seviye", "3. Seviye"], rad.SARMAL)}</section>
    <section class="panel"><h3>Üç somut örnek</h3>
      {_yeni_tablo(["Fikir", "1. Seviye", "2. Seviye", "3. Seviye"], rad.YOLCULUK)}</section>
    <section class="panel"><h3>Dersleri nasıl kurdum?</h3>
      <div class="ya-akis">{''.join(_yeni_kart(*x) for x in rad.ILKELER)}</div></section>
    <section class="panel"><h3>Bir dersin akışı (3 × 40 dakika)</h3>
      <div class="ya-akis">{''.join(_yeni_kart(*x) for x in rad.DERS_RITMI)}</div>
      <p class="ya-mod" style="margin-top:14px">3. Seviyede dördüncü ders üretime ve teste eklenir.</p></section>
    <section class="panel"><h3>Değerlendirme: not yerine gelişim</h3>
      <p class="ya-mod">Her modülün sonunda aynı tablo kullanılır. Öğrenci, arkadaşı ve öğretmen ayrı işaretler; fark birlikte konuşulur.</p>
      {_yeni_tablo(["Ölçüt", "Başlıyor", "Gelişiyor", "Yeterli", "İleri"], rad.RUBRIK)}</section>
    <section class="panel"><h3>Maarif Modeli ile bağı</h3>
      <p class="ya-mod">Üç seviyede de bilgi, beceri, değer ve eğilim birlikte işlenir. Her modül kısa bir ön değerlendirmeyle başlar; her haftada destekleme ve zenginleştirme seçeneği vardır.</p>
      {_yeni_tablo(["Program", "Bizde", "Nasıl kullanıldı"], rad.MAARIF)}
      <p class="ya-mod" style="margin:14px 0 4px"><b>Kaynaklar</b></p><ul class="ya-liste">{kay}</ul></section>
    <section class="panel"><h3>Önceki kitapçıklara göre ne değişti?</h3>
      <div class="ya-akis">{''.join(_yeni_kart(*x) for x in rad.ESKIYE_GORE)}</div></section>
    <div class="ya-iki">
      <section class="panel"><h3>Malzeme</h3>{''.join(f'<p class="ya-mod"><b>{esc(a)}:</b> {esc(m)}</p>' for a, m in rad.MALZEME)}</section>
      <section class="panel ya-uyari"><h3>Güvenliğin altın kuralları</h3>{_yeni_liste(rad.ALTIN_KURALLAR)}</section>
    </div>"""
    return _yeni_sayfa("robotik-yeni.html", "Robotik Akademisi taslağı", [("Robotik Akademisi", None)], ic)

def build_robotik_yeni_seviye(sv):
    by_no = {w["no"]: w for w in sv["weeks"]}
    mods = []
    for m in sv["modules"]:
        rows = "".join(f"""<tr class="st-hazir"><td class="num">{n}</td>
  <td class="tt"><a href="{_yeni_adres(sv, n)}">{esc(by_no[n]['title'])}</a><br><span class="ya-kod">{esc(by_no[n]['kod'])}</span></td>
  <td class="tool">{esc(by_no[n]['tool'])}</td></tr>""" for n in m["hafta"])
        mods.append(f"""<section class="module">
      <h2>{esc(m['ad'])}</h2>
      <p class="ya-mod">{esc(m['fikir'])}</p>
      <p class="ya-mod"><b>Başlarken:</b> {esc(m['tani'])}<br><b>Modül görevi:</b> {esc(m['gorev'])}<br>
      <b>Beceri:</b> {esc(m['beceri'])}<br><b>Eğilim, değer ve okuryazarlık:</b> {esc(m['egilim'])}</p>
      <table class="slist"><tbody>{rows}</tbody></table>
    </section>""")
    plan = _yeni_tablo(["Hafta", "Konu", "Öğrenme hedefi", "Kanıt", "Evde"],
                       [(w["no"], w["title"], w["aim"], w["kanit"], w["odev"]) for w in sv["weeks"]])
    diger = " ".join(f'<a class="btn" href="{_yeni_adres(o)}">{o["k"]}. Seviye</a>' for o in rad.SEVIYELER if o is not sv)
    ic = f"""    <section class="chead">
      <span class="cgrade">Taslak · {esc(sv['yas'])} · {esc(sv['sure'])}</span>
      <h1>{esc(sv['ad'])}</h1><p>{esc(sv['ozet'])}</p></section>
    <div class="cextra"><a class="btn" href="robotik-yeni.html">&larr; Akademi haritası</a> {diger} {YENI_YAZDIR}</div>
    <div class="ya-iki">
      <section class="panel"><h3>Başlamak için</h3>{_yeni_liste(sv['giris'])}</section>
      <section class="panel"><h3>Yıl sonunda yapabilir</h3>{_yeni_liste(sv['cikis'])}</section>
    </div>
    {''.join(mods)}
    <section class="panel ya-plan"><h3>Yıllık plan</h3>{plan}</section>"""
    return _yeni_sayfa(_yeni_adres(sv), sv["ad"] + " taslağı", [("Robotik Akademisi", "robotik-yeni.html"), (f"{sv['k']}. Seviye", None)], ic, sv["renk"], sv["acik"])

def build_robotik_yeni_session(sv, w):
    no, n_son = w["no"], len(sv["weeks"])
    sayfa = _yeni_adres(sv, no)
    kod_h = ""
    if w.get("sprite_guides"):
        kartlar = "".join(f"""<article class="sgcard">
      <div class="sghead"><span class="sgno">{i}</span><div><h4>{esc(g['adim'])}</h4><span class="sgtarget">{esc(g['hedef'])}</span></div></div>
      <p class="sgdesc">{esc(g['aciklama'])}</p>{render_blocks(g['blocks']) if g.get('blocks') else ''}</article>""" for i, g in enumerate(w["sprite_guides"], 1))
        kod_h = f'<section class="panel"><h3>Adım adım bloklar</h3><div class="sglist">{kartlar}</div></section>'
    else:
        ic = ""
        if w.get("blocks"):
            ic += render_blocks(w["blocks"])
            if sv["k"] > 1:
                ic += '<p class="code-note">Bu bloklar mantığı gösterir. mBlock içindeki adları sürüme göre biraz değişebilir.</p>'
        if w.get("arduino_code"):
            ad = "Arduino C++ · ESP32" if w.get("kart") else ("Arduino C++ · Tinkercad Circuits" if sv["k"] == 1 else "Arduino C++ · UNO")
            ic += render_arduino(w["arduino_code"], f"yard{no}", ad)
        if w.get("python_code"):
            ic += render_arduino(w["python_code"], f"ypy{no}", "Python 3")
        if ic:
            kod_h = f'<section class="panel"><h3>Örnek kod</h3>{ic}</section>'
    if w.get("sb3_file"):
        kod_h += f'<section class="panel"><h3>Örnek proje</h3><p>{ornek_btn(w["sb3_file"], "Örnek .sb3 dosyasını indir", sinif="btn primary")}</p></section>'
    note_h = f'<p class="code-note">{esc(w["code_note"])}</p>' if w.get("code_note") else ""
    akis = "".join(f'<div class="f120-card"><b>{esc(a)}</b><p>{esc(t)}</p></div>' for a, t in w["flow_120"])
    pbtn = f'<a href="{_yeni_adres(sv, no - 1)}">&larr; {no - 1}. hafta</a>' if no > 1 else '<span></span>'
    nbtn = f'<a href="{_yeni_adres(sv, no + 1)}">{no + 1}. hafta &rarr;</a>' if no < n_son else '<span></span>'
    eski = f' <a class="btn" href="robotik-{no}.html">Şu anki {no}. oturum</a>' if sv["k"] == 1 else ""
    malz = f'<p class="ya-mod"><b>Malzeme:</b> {esc(w["malzeme"])}</p>' if w.get("malzeme") else ""
    ic = f"""    <section class="shead">
      <span class="cgrade">Taslak · {sv['k']}. Seviye · {no}. hafta · {w['term']}. dönem</span>
      <h1>{esc(w['title'])}</h1><p class="aim">{esc(w['aim'])}</p>
      <p class="ya-kod">{esc(w['tool'])} · {esc(w['kod'])}</p>
      <div class="actions"><a class="btn" href="{_yeni_adres(sv)}">&larr; {sv['k']}. Seviye</a>{eski} {YENI_YAZDIR}</div></section>
    <section class="panel"><h3>Sarmal bağ</h3><div class="spiral-grid">
      <div class="sp-card prev"><b>Nereden geliyor?</b><p>{esc(w['once'])}</p></div>
      <div class="sp-card now"><b>Bu hafta</b><p>{esc(w['title'])}</p></div>
      <div class="sp-card next"><b>Neye hazırlıyor?</b><p>{esc(w['sonra'])}</p></div></div></section>
    <section class="panel"><h3>Ders akışı ({len(w['flow_120'])} × 40 dakika)</h3>{malz}<div class="ya-akis">{akis}</div></section>
    {assets_pack_html(sayfa[:-5], w)}{kod_h}{note_h}
    <section class="panel"><h3>Herkes için bir yol</h3><div class="ya-iki">
      {_yeni_kart("Destekleme", w['destek'])}{_yeni_kart("Zenginleştirme", w['zengin'])}</div></section>
    <section class="panel"><h3>Öğrendiğini nasıl anlarım?</h3><div class="ya-iki">
      {_yeni_kart("Kanıt", w['kanit'])}{_yeni_kart("Evde", w['odev'])}</div></section>
    <section class="panel ya-uyari"><h3>Güvenlik ve özen</h3><p>{esc(w['guvenlik'])}</p></section>
    <section class="panel"><h3>Sınıf defteri</h3>
      <div class="copyrow"><label>Kazanım</label><div class="cbox"><p id="ykz">{esc(w['notebook']['kazanim'])}</p><button class="cbtn" data-t="ykz">Kopyala</button></div></div>
      <div class="copyrow"><label>Etkinlik</label><div class="cbox"><p id="yet">{esc(w['notebook']['etkinlik'])}</p><button class="cbtn" data-t="yet">Kopyala</button></div></div></section>
    <nav class="snav">{pbtn}{nbtn}</nav>"""
    iz = [("Robotik Akademisi", "robotik-yeni.html"), (f"{sv['k']}. Seviye", _yeni_adres(sv)), (f"{no}. hafta", None)]
    return _yeni_sayfa(sayfa, f"{sv['k']}. Seviye {no}. hafta · {w['title']}", iz, ic, sv["renk"], sv["acik"], ORNEK_JS if w.get("sb3_file") else "")

# ------------------------------------------------------------------ URET

# --- Dijital Dünya 1-9 ve 17-34 atölyeleri: tek motor (js/dd-atolye.js), içerik dijital_*_data.py "oyun" ---
DD_CSS = """
<style>
.dd-sek{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.dd-sek button{font:inherit;font-size:17px;font-weight:700;padding:10px 16px 10px 10px;border-radius:999px;border:2px solid var(--line2);background:#fff;color:var(--ink);cursor:pointer;display:flex;align-items:center;gap:8px}
.dd-sek i{font-style:normal;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--paper);font-size:15px}
.dd-sek .on{border-color:var(--ac);background:var(--acs)}
.dd-sek .ok i{background:#16a34a;color:#fff}
.dd-soru{font-size:21px;font-weight:700;margin:0 0 16px}
.dd-kart{background:#fff;border:3px solid var(--ink);border-radius:16px;padding:22px 18px;font-size:24px;font-weight:700;line-height:1.35;margin:0 auto 18px;max-width:600px}
.dd-raf{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:18px;text-align:left}
.dd-raf>div{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.dd-raf b{display:block;font-size:14px;color:var(--mut);margin-bottom:4px}
.dd-et{display:inline-block;background:#fff;border:1px solid var(--line2);border-radius:8px;padding:2px 8px;margin:2px;font-size:14px}
.dd-sira{text-align:left;max-width:560px;margin:0 auto 14px;padding-left:28px;font-size:19px}
.dd-sira li{background:#dcfce7;border-radius:10px;padding:8px 12px;margin:6px 0}
.dd-d{color:#16a34a;font-weight:700}.dd-y{color:#dc2626;font-weight:700}
.dd-yaz{margin:16px 0 6px}
.dd-yaz p{margin:4px 0;overflow-wrap:anywhere}
.dd-dolu{background:var(--acs);border-radius:6px;padding:0 6px;font-weight:700}
.dd-bos{color:var(--mut)}
.dd-liste{list-style:none;padding:0;margin:0 auto 12px;max-width:600px;text-align:left}
.dd-liste label{display:flex;gap:12px;align-items:center;font-size:19px;background:#fff;border:2px solid var(--line2);border-radius:12px;padding:11px 14px;margin:8px 0;cursor:pointer}
.dd-liste input{width:24px;height:24px;flex:none;accent-color:#16a34a}
.dd-lab{display:grid;max-width:620px;margin:0 auto;border:3px solid var(--ink);border-radius:10px;overflow:hidden;touch-action:none;user-select:none;cursor:crosshair}
.dd-lab i{aspect-ratio:1;display:grid;place-items:center;font-style:normal;font-size:22px;background:#fff}
.dd-lab .d{background:#334155}.dd-lab .s{background:#16a34a}.dd-lab .e{background:#fecaca}.dd-lab .g{background:#bbf7d0}
.dd-lab.acik .s{box-shadow:inset 0 0 0 4px #fff}
.dd-gok{position:relative;height:340px;background:linear-gradient(#e0f2fe,#fff);border:3px solid var(--ink);border-radius:14px;overflow:hidden;margin:10px 0 16px}
.dd-harf{position:absolute;font-size:44px;line-height:1;background:#fff;border:3px solid var(--ink);border-radius:12px;padding:6px 14px}
.dd-harf.yan{border-color:#dc2626;color:#dc2626}
.dd-orta{text-align:center}
.dd-olc{list-style:none;padding:0;margin:12px auto;max-width:600px;text-align:left;font-size:18px}
.dd-olc li{padding:7px 12px;border-radius:10px;margin:6px 0;background:#f3f4f6}
.dd-olc .v{background:#dcfce7}.dd-olc .yk{background:#fee2e2}
.dd-say>div{display:flex;align-items:center;gap:10px;font-size:19px;background:#f0fdf4;border-radius:12px;padding:8px 12px;margin:6px 0;text-align:left}
.dd-say>.ek{background:#eef2ff}
.dd-say span{flex:1}.dd-say b{width:76px;text-align:center}
.dd-say button{font:inherit;font-size:24px;font-weight:800;line-height:1;width:46px;height:46px;border-radius:12px;border:2px solid var(--ink);background:#fff;cursor:pointer}
.dd-iki{display:flex;height:42px;border-radius:12px;overflow:hidden;margin:14px 0;font-weight:700;font-size:16px;line-height:42px;border:2px solid var(--ink)}
.dd-iki span{background:#c7d2fe;overflow:hidden;white-space:nowrap}.dd-iki i{background:#bbf7d0;font-style:normal;overflow:hidden;white-space:nowrap}
.dd-tah{width:100%;max-width:600px}
.dd-tas{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
.dd-tas .rrow{grid-template-columns:1fr;gap:4px;margin:0 0 10px}
.dd-tas .rchip{font-size:16px;padding:6px 11px}
.dd-onz{border:4px solid var(--ink);border-radius:8px;aspect-ratio:16/10;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;overflow:hidden;box-sizing:border-box;width:100%}
.dd-onz.af{aspect-ratio:3/4}
.dd-kit{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;margin-bottom:16px}
.dd-syf{position:relative;border:3px solid var(--ink);border-radius:6px 14px 14px 6px;aspect-ratio:3/4;padding:14px 12px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;overflow:hidden}
.dd-syf .r{font-size:64px;line-height:1.1}
.dd-syf p{margin:0;font-size:16px;line-height:1.35;overflow-wrap:anywhere}
.dd-syf .kp{font-size:21px;font-weight:800;font-family:var(--serif)}
.dd-syf small{position:absolute;bottom:6px;font-size:13px;opacity:.7}
.dd-tek{max-width:250px;margin:0 auto 14px}
.dd-emo .rchip{font-size:24px;padding:4px 10px}
.dd-renk{width:46px;height:40px}
.dd-per{background:#111;color:#fff;border-radius:14px;padding:24px 12px;margin-bottom:14px;min-height:150px}
.dd-per span{font-size:72px;line-height:1.1}.dd-per p{margin:8px 0 0;font-size:20px}
.dd-zc{display:flex;gap:4px;overflow-x:auto;padding-bottom:6px}
.dd-zc button{font:inherit;min-width:86px;border:2px solid var(--ink);border-radius:8px;background:#e0f2fe;padding:8px 4px;cursor:pointer}
.dd-zc span{font-size:28px;display:block}.dd-zc small{font-size:13px;line-height:1.25;display:block}
.dd-zc .kes{background:#fee2e2;border-style:dashed;opacity:.6;text-decoration:line-through}
.dd-son{text-align:center}
.mstage a.btn{align-self:center}
@media (max-width:640px){.dd-tas{grid-template-columns:1fr}.mstage{padding:18px 14px}.dd-kart{font-size:20px}}
@media print{.dd-sek,.dd-soru,.rrow,.rnote,textarea,.mstage input{display:none!important}}
</style>"""

def build_dd_atolye(no):
    """Dijital Dünya oturum atölyesi. Bölümler #dd-veri JSON'undan çizilir; sunucuya bir şey gitmez."""
    c = COURSES["dijital"]
    d = DD[no]
    ad = d["atolye"]
    veri = json.dumps(d["oyun"], ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    body = f"""{header(0, [(c['title'], 'dijital.html'), (f"Oturum {no}", f'dijital-{no}.html'), (ad, None)])}
<main class="wrap mo" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <span class="cgrade">{esc(c['grade'])} · Oturum {no} · Atölye</span>
  <h1>{esc(ad)}</h1>
  <p class="lead">{esc(d['ogrenci'][1])}</p>
  <div id="dd"></div>
  <script type="application/json" id="dd-veri">{veri}</script>
</main>
{FOOT}"""
    return page(ad, body, extra_head=search_meta(
        f"4. sınıf Dijital Dünya {no}. oturum atölyesi: " + ", ".join(b["b"] for b in d["oyun"]) +
        ". Tarayıcıda çalışır, ayrı hesap gerekmez, yazılanlar kaydedilmez.")
        + "\n" + MAKINE_CSS + "\n" + OYUN12_CSS + YZ_CSS + DD_CSS, script='<script src="js/dd-atolye.js"></script>')

def main():
    os.makedirs(OUT, exist_ok=True)
    mbt.kur(globals())
    araclar = _ders_araclari()
    files = {"index.html": build_index()}
    for key in COURSES:
        files[f"{key}.html"] = build_course(key)
    for skey in SESSIONS:
        files[f"{skey}.html"] = build_session(skey)
        files[f"tahta-{skey}.html"] = build_board(skey)
        if skey in STUDENT:
            files[f"ogrenci-{skey}.html"] = build_student(skey)
    files["mbot-rehber.html"] = page("Robot rehberi", mbt.rehber_html(header(0, [(COURSES["mbot"]["title"], "mbot.html"), ("Robot rehberi", None)]), FOOT))
    files["mblock.html"] = page("mBlock atölyesi", mbt.mblock_html(header(0, [(COURSES["mbot"]["title"], "mbot.html"), ("mBlock atölyesi", None)]), FOOT),
                                extra_head='<link rel="stylesheet" href="css/robot.css">', script=ROBOT_JS)
    files["robotik-yeni.html"] = build_robotik_yeni()
    for sv in rad.SEVIYELER:
        files[_yeni_adres(sv)] = build_robotik_yeni_seviye(sv)
        for yw in sv["weeks"]:
            files[_yeni_adres(sv, yw["no"])] = build_robotik_yeni_session(sv, yw)
    files["ogretmen.html"] = build_teacher()
    files["defter.html"] = build_defter()
    files["blok-sozlugu.html"] = build_blok_sozlugu()
    files["makineye-ogret.html"] = build_makine()
    files["cizimi-tahmin.html"] = build_cizim()
    files["oneri-makinesi.html"] = build_oneri()
    files["resim-makinesi.html"] = build_resim()
    files["hikaye-makinesi.html"] = build_hikaye()
    files["komut-ustasi.html"] = build_komut()
    files["dogru-mu.html"] = build_dogru()
    files["yz-avi.html"] = build_avi()
    for no in DD:
        files[f"atolye-dijital-{no}.html"] = build_dd_atolye(no)
    for skey in okl.EK:
        files[f"ek-{skey}.html"] = build_ek(skey)
    files["okuldan.html"] = build_okuldan()
    files["giris.html"] = build_giris()
    files["panel.html"] = build_panel()
    files["sinif.html"] = build_sinif()
    files["profil.html"] = build_profil()
    files["mesajlar.html"] = build_mesajlar()
    files["talepler.html"] = build_talepler()
    files["istek.html"] = build_istek()
    files["lisanslar.html"] = build_lisanslar()
    files["ekip.html"] = build_ekip()
    files["odevler.html"] = build_odevler()
    files["ogretmenler.html"] = build_ogretmenler()
    files["takip.html"] = build_takip()
    files["sinav.html"] = build_sinav()
    files["mufredat.html"] = build_mufredat()
    files["ders.html"] = build_ders()
    files["etkinlik.html"] = build_etkinlik()
    files["js/etkinlik/algoritma-tahta.json"] = json.dumps(alt_tahta.uret(slide_html), ensure_ascii=False, separators=(",", ":"))
    files["ekran.html"] = build_ekran()
    files["klavye.html"] = build_klavye()
    files["kitap.html"] = build_kitap()
    files["klavye.json"] = json.dumps(klavye_data.kutuphane(), ensure_ascii=False, separators=(",", ":"))
    files["oyunlar.html"] = build_oyunlar()
    files["satranc.html"] = build_satranc()
    files["polatcraft.html"] = build_polatcraft()
    files["gorev-sahasi.html"] = build_saha()
    files["yagmur-ormani.html"] = build_orman()
    files["sifirdan-turnuvaya.html"] = build_turnuva()
    files["kod-tuvali.html"] = build_tuval()
    files["oyunlar.json"] = json.dumps(oyun_data.oyunlar(), ensure_ascii=False, separators=(",", ":"))
    files["subeler.html"] = build_subeler()
    files["ogrenciler.html"] = build_ogrenciler()
    files["yarismalar.html"] = build_yarismalar()
    files["takimlar.html"] = build_takimlar()
    files["yarismalarim.html"] = build_yarismalarim()
    files["yarisma-takvimi.html"] = build_yarisma_takvimi()
    files["uygunluk.html"] = build_uygunluk()
    files["egitimler.html"] = build_egitimler()
    files["dersplan.html"] = build_dersplan()
    files["program.html"] = build_program()
    files["toplanti.html"] = build_toplanti()
    files["isler.html"] = build_isler()
    files["zumre-takibi.html"] = build_zumre_takibi()
    files["rapor.html"] = build_rapor()
    files["portfolyo.html"] = build_portfolyo()
    files["veli.html"] = build_veli()
    files["yarisma-tanitim.html"] = build_yarisma_tanitim()
    files["sunum.html"] = build_sunum()
    files["oku.html"] = build_oku()
    files["scratch.html"] = build_scratch()
    files["blok.html"] = build_blok()
    files["js/ayarlar.js"] = build_ayarlar()
    files["supabase/02_katalog.sql"] = build_katalog_sql()
    files["katalog.json"] = build_katalog_json()
    files["anlama.json"] = build_anlama_json()
    files["arama.json"] = build_arama_json()
    # tarayici onbellegi eski dosyayi vermesin: css/js adreslerine surum ekle
    kok = os.path.dirname(os.path.abspath(__file__)) + "/.."
    def surum(yol):
        if yol in files:
            veri = files[yol].encode("utf-8")
        else:
            with open(os.path.join(kok, yol), "rb") as f:
                veri = f.read()
        if yol == "js/site.js":  # kalem, canli ders ve ders zili dosyalarini site.js kendi ?v= ekiyle yukler (6.4.2, 6.47, 6.65)
            for ek in ("js/kalem.js", "css/kalem.css", "js/canli.js", "css/canli.css", "js/ders-zili.js", "css/ders-zili.css", "js/dosya.js", "js/tanima.js"):
                with open(os.path.join(kok, ek), "rb") as f:
                    veri += f.read()
        return hashlib.sha1(veri).hexdigest()[:8]
    varliklar = ["js/ara.js", "js/konu-is.js", "js/sube-is.js", "js/hafta-konu.js", "js/hafta-dizin.js", "js/tuval-hafta.js", "css/tuval.css", "js/tuval-motor.js", "js/tuval-proje.js", "js/tuval.js", "css/site.css", "css/ek.css", "js/egitim.js", "js/program.js", "js/toplanti.js", "js/isler.js", "js/zumre-takibi.js", "js/ilerleme.js", "js/yarisma.js", "js/yarisma-katalog.js", "js/yarisma-cocuk.js", "js/yarismalarim.js", "js/yarisma-takvim.js", "js/tanima.js", "js/uygunluk.js", "css/satranc.css", "css/polatcraft.css", "js/pc-dunya.js", "js/pc-motor.js", "js/pc-macera.js", "js/pc-yasam.js", "js/pc-guc.js", "js/pc-carsi.js", "js/pc-tus.js", "js/pc-gorev.js", "js/polatcraft.js", "js/satranc.js", "js/satranc-bulmaca-veri.js", "js/satranc-bulmaca.js", "css/saha.css", "js/saha.js", "js/saha-ders.js", "js/turnuva-adim.js", "js/turnuva-yolu.js", "css/turnuva.css", "js/saha-motor.js", "css/orman.css", "js/orman.js", "js/orman-motor.js", "js/orman-dil.js", "js/orman-rehber.js", "js/satranc3b.js", "js/three/three.min.js", "js/ayarlar.js", "js/site.js", "js/hesap.js", "js/yakin-tatil.js", "js/excel.js", "js/sertifika.js", "js/sinif.js", "js/mesaj.js", "js/subeler.js", "js/ogrenci.js", "js/sunum.js", "js/makine.js", "js/cizim.js", "js/oneri.js", "js/avi.js", "js/dd-atolye.js", "js/resim.js", "js/hikaye.js", "js/komut.js", "js/dogru.js", "js/profil.js", "js/kirp.js", "js/ses.js", "js/grup.js", "js/plan.js", "js/tanitim.js", "js/altbilgi.js", "js/idari.js", "js/istek.js", "js/ekip.js", "js/odev.js", "js/denetim.js", "js/takip.js", "js/mufredat.js", "js/ders.js", "js/etkinlik.js", "js/etkinlik-dizin.js", "js/etkinlik-ciz.js", "js/kagit-portfolyo.js", "css/kagit-portfolyo.css", "js/sunum-ders.js", "css/sunum-ders.css", "css/etkinlik.css", "css/ekran.css", "js/ekran.js", "js/ekran-motor.js", "js/kaynak.js", "js/veli.js", "js/tanitim-pdf.js", "js/yarisma-tanitim.js", "js/ornek.js", "js/ortak.js", "js/talep.js", "js/klavye.js", "css/oyun.css", "js/oyun-motor.js", "js/oyun.js", "js/anlama.js", "js/sinav.js", "css/robot.css", "js/robot.js", "css/blok.css", "js/blok.js", "js/blok-varlik.js", "js/blok-boya.js", "js/sc-degerlendir.js", "js/sc-oynat.js"]
    def oku(yol):
        with open(os.path.join(kok, yol), encoding="utf-8") as f: return f.read()
    ortak = [oku(y) for y in KOYU_CSS]
    files["css/koyu.css"] = koyu.uret(ortak, oku("kaynak/koyu_ek.css"))
    files["css/koyu-hesap.css"] = koyu.uret(ortak + [re.sub(r"</?style>", "", HESAP_CSS)], oku("kaynak/koyu_ek.css"))
    for name in list(files):
        if not name.endswith(".html"):
            continue
        c = files[name]
        for v in varliklar:
            c = re.sub(r'((?:href|src)="(?:\.\./)*' + re.escape(v) + r')"', lambda m: m.group(1) + "?v=" + surum(v) + '"', c)
        files[name] = koyu_mod(name, giris_kapisi(name, standart_adres(name, c), araclar), files)
    for name, content in files.items():
        os.makedirs(os.path.dirname(os.path.join(OUT, name)), exist_ok=True)
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            f.write(content)
    if NOTLAR and os.path.isdir(OUT_GIZLI):
        with open(os.path.join(OUT_GIZLI, "03_ogretmen_notlari.sql"), "w", encoding="utf-8") as f:
            f.write(build_notlar_sql())
        print(f"Gizli not dosyasi: {OUT_GIZLI}/03_ogretmen_notlari.sql")
    print(f"{len(files)} sayfa uretildi:")
    for n in sorted(files):
        print(f"  {n:28s} {len(files[n]):>7,} byte")

if __name__ == "__main__":
    main()
