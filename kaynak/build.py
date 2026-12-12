# -*- coding: utf-8 -*-
import os, re, html, base64, json, shutil, unicodedata
import data
from data import SITE, COURSES, STATUS, SESSIONS, STUDENT

OUT = "out"

def esc(s): return html.escape(str(s), quote=False)

def search_meta(text):
    return f'<meta name="claude:search" content="{html.escape(text)}">'

def slug(s):
    s = s.lower()
    for a, b in zip("çğıöşü", "cgiosu"): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

# ------------------------------------------------------------------ SAYFA KABI

def page(title, body, css_depth=0, extra_head="", cls="", script=""):
    p = "../" * css_depth
    token = xor_pack("OK", SITE["teacher_pin"])
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} · {esc(SITE['title'])}</title>
<link rel="stylesheet" href="{p}css/site.css">
{extra_head}
</head>
<body class="{cls}" data-tk="{token}">
{body}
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
    {f'<img class="hlogo" src="{p}{SITE["logo_mark"]}" alt="{esc(SITE["logo_alt"])}">' if SITE.get("logo_mark") else '<span class="mark">DA</span>'}
    <span class="bname">{esc(SITE['title'])}</span>
  </a>
  {trail}
  <div class="tctl">
    <span class="tbadge" hidden>Öğretmen modu</span>
    <button id="tbtn" class="tlink" type="button">Öğretmen</button>
    <form id="tform" class="tpop" hidden autocomplete="off">
      <label for="pin">Öğretmen şifresi</label>
      <div class="trow">
        <input type="password" id="pin" placeholder="Şifre">
        <button class="btn primary" type="submit">Aç</button>
      </div>
      <p id="gerr" class="gerr" hidden>Şifre yanlış.</p>
    </form>
  </div>
</header>"""

def foot(depth=0):
    p = "../" * depth
    logo = (f'<img class="flogo" src="{p}{SITE["logo"]}" alt="{esc(SITE["logo_alt"])}">'
            if SITE.get("logo") else "")
    return f"""<footer class="foot">
  {logo}
  <span class="fname">{esc(SITE['mayor'])}</span>
  <span class="ftitle">{esc(SITE['mayor_title'])}</span>
  <span class="fsub">{esc(SITE['subtitle'])}</span>
</footer>"""

FOOT = foot(0)

# ------------------------------------------------------------------ ANA SAYFA

def this_week(key):
    """Dersin materyali hazir olan en son oturumu (Bu hafta kisayolu)."""
    c = COURSES[key]
    last = None
    for _, ss in c["modules"]:
        for no, title, tool, st in ss:
            if st == "hazir" and f"{key}-{no}" in SESSIONS:
                last = f"{key}-{no}"
    return last

def week_cards():
    out = []
    for key, c in COURSES.items():
        skey = this_week(key)
        if not skey:
            continue
        d = SESSIONS[skey]
        out.append(f"""      <div class="wcard" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
        <span class="cgrade">{esc(c['grade'])} · {esc(c['title'])} · Oturum {d['no']}</span>
        <h3>{esc(d['title'])}</h3>
        <p>{esc(d['aim'])}</p>
        <div class="wbtns"><a class="btn primary" href="tahta-{skey}.html">Tahta sunumu</a>
        <a class="btn" href="{skey}.html">Oturum sayfası</a></div>
      </div>""")
    if not out:
        return ""
    return """  <section class="week">
    <h2>Bu hafta</h2>
    <div class="wgrid">
""" + "\n".join(out) + """
    </div>
  </section>
"""

def build_index():
    cards = []
    for key, c in COURSES.items():
        total = sum(len(s) for _, s in c["modules"])
        ready = sum(1 for _, ss in c["modules"] for s in ss if s[3] == "hazir")
        taught = sum(1 for _, ss in c["modules"] for s in ss if s[3] in ("hazir", "anlatildi"))
        cards.append(f"""<a class="ccard" href="{key}.html" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <span class="cgrade">{esc(c['grade'])}</span>
  <h2>{esc(c['title'])}</h2>
  <p>{esc(c['intro'])}</p>
  <span class="cmeta">{total} oturum · {taught} işlendi · {ready} materyal hazır</span>
</a>""")
    body = f"""{header(0)}
<main class="wrap">
  <section class="hero">
    <h1>Ders Atölyesi</h1>
    <p>Haftalık oturumların tahta sunumu, sınıf defteri metinleri ve bilgisayar
    görevleri burada toplanıyor. Derste akıllı tahtada bu sayfalar açılır.</p>
  </section>
{week_cards()}  <section class="cards">{''.join(cards)}</section>
  <section class="howto">
    <h3>Nasıl kullanılır</h3>
    <ol>
      <li>Dersi seç, haftanın oturumuna gir.</li>
      <li><b>Tahta sunumunu aç</b> düğmesine bas, tam ekran yap.</li>
      <li>Oklarla ilerle. Her sayfa tek fikir, arka sıradan okunacak boyutta.</li>
      <li>Kazanım ve etkinlik metnini oturum sayfasından kopyala, sınıf defterine yaz.
        Biriken oturumlar için <a href="defter.html">toplu sınıf defteri sayfası</a> var.</li>
      <li>Tahtada üst çubuktaki Süre, Kura ve Kalem düğmeleriyle geri sayım başlatır, rastgele numara çeker, sunumun üstüne çizersin.</li>
    </ol>
  </section>
</main>
{FOOT}"""
    return page("Ana sayfa", body, extra_head=search_meta(
        "Haftalık ders oturumlarının toplandığı okul sitesi: akıllı tahta sunumları, sınıf defteri "
        "metinleri ve öğrenci görevleri. Öğretmen bu haftanın oturumunu tek dokunuşla açar, tahtada "
        "süre sayacı, kura ve kalem kullanır. Sade, açık renkli bir ders portalı."))

# ------------------------------------------------------------------ DERS SAYFASI

def week_banner(key):
    skey = this_week(key)
    if not skey:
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
    body = f"""{header(0, [(c['title'], None)])}
<main class="wrap" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="chead">
    <span class="cgrade">{esc(c['grade'])}</span>
    <h1>{esc(c['title'])}</h1>
    <p>{esc(c['intro'])}</p>
  </section>
  {extra}
  {week_banner(key)}{''.join(mods)}
</main>
{FOOT}"""
    return page(c["title"], body)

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
  <p class="hand"><b>Parmak kaldır:</b> {esc(s['ask'])}</p>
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
  <p class="hand"><b>Parmak kaldır:</b> {esc(s['ask'])}</p>
</div>"""
    if s["kind"] == "gunluk":
        return f"""<div class="sl sl-gunluk">
  <span class="kno">Tasarım Günlüğü</span>
  <p class="qbig">{esc(s['question'])}</p>
  <p class="note">{esc(s['closing'])}</p>
</div>"""
    return ""

def build_board(skey):
    d = SESSIONS[skey]
    c = COURSES[d["course"]]
    for s in d["slides"]:
        if s["kind"] == "video" and d.get("video"):
            s["_src"] = d["video"]
    slides = "".join(f'<section class="slide" data-i="{i}">{slide_html(s)}</section>'
                     for i, s in enumerate(d["slides"]))
    n = len(d["slides"])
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
    return page(f"Tahta · Oturum {d['no']}", body, cls="boardpage",
                script='<script>initBoard();initLinks();</script>')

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
        steps.append({"k": "tvideo", "t": "Tinkercad videosunu göster",
                      "s": "43 saniye, sesli ve altyazılı — önce bunu izlet",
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

def student_corner(skey, d):
    links = []
    if skey in STUDENT:
        links.append(("Adım adım öğrenci sayfası", f"ogrenci-{skey}.html", False))
    if d.get("tool_url"):
        short = re.sub(r"\s*\(.*?\)", "", d.get("tool") or "Araç").strip()
        links.append((d.get("tool_open") or f"{short}'i aç", d["tool_url"], True))
    for label, href in d.get("student_links", []):
        links.append((label, href, href.startswith("http")))
    if not links:
        return ""
    btns = " ".join(
        f'<a class="btn{" primary" if i == 0 else ""}" href="{esc(h)}"'
        + (' target="_blank" rel="noopener"' if ext else "") + f">{esc(t)}</a>"
        for i, (t, h, ext) in enumerate(links))
    return f"""<section class="panel spanel">
    <h3>Öğrenci köşesi</h3>
    <div class="sbtns">{btns}</div>
    <p class="note">Takılırsan parmak kaldır. Gerçek adını hiçbir siteye yazma.</p>
  </section>

  """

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

def build_session(skey):
    d = SESSIONS[skey]
    c = COURSES[d["course"]]
    sl = "".join(
        f'<li><span class="sn">{i+1}</span>{esc(slide_label(s))}</li>'
        for i, s in enumerate(d["slides"]))
    body = f"""{header(0, [(c['title'], d['course'] + '.html'), (f"Oturum {d['no']}", None)])}
<main class="wrap" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="shead">
    <span class="cgrade">{esc(c['grade'])} · Oturum {d['no']}</span>
    <h1>{esc(d['title'])}</h1>
    <p class="aim">{esc(d['aim'])}</p>
    <div class="actions">
      <a class="btn primary" href="tahta-{skey}.html">Tahta sunumunu aç</a>
      <a class="btn tonly" href="ogretmen.html?o={skey}" hidden>Öğretmen notu</a>
      <span class="slinks tonly" hidden></span>
    </div>
  </section>

  {flow_html(skey, d)}

  {student_corner(skey, d)}<section class="panel" id="defter">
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
    <p><b>Araç:</b> {esc(d['tool'])}</p>
    <p><b>Çalışmazsa:</b> {backup_html(d)}</p>
  </section>

</main>
{FOOT}"""
    return page(f"Oturum {d['no']} · {d['title']}", body,
                script='<script>initLinks();initFlow();</script>')

def slide_label(s):
    k = s["kind"]
    if k == "acilis": return "Açılış: " + s["title"]
    if k == "kavram": return f"Kavram {s['no']}: {s['name']}"
    if k == "gorev": return f"Görev {s['no']}: {s['title']}"
    if k == "video": return "Video: " + s["title"]
    if k == "kontrol": return "Kontrol listesi"
    if k == "gunluk": return "Tasarım günlüğü"
    return k

# ------------------------------------------------------------------ OGRENCI ADIM ADIM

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
  <button class="say" type="button" data-a="assets/ses/{skey}-00.mp3">
    <span class="sayi">▶</span> Dinle</button>
  {vid}
</section>"""]
    for i, s in enumerate(st["steps"], 1):
        cards.append(f"""<section class="sstep" data-i="{i}">
  <span class="sno">Adım {i} / {len(st['steps'])}</span>
  <h2>{esc(s['t'])}</h2>
  <p class="slead">{esc(s['d'])}</p>
  <button class="say" type="button" data-a="assets/ses/{skey}-{i:02d}.mp3">
    <span class="sayi">▶</span> Dinle</button>
  <div class="sart">{s['svg']}</div>
  <p class="sstuck"><b>Takılırsan:</b> {esc(s['stuck'])}</p>
</section>""")
    n = len(st["steps"]) + 1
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
    return page(f"Öğrenci · {st['title']}", body, cls="boardpage",
                script='<script>initSteps();</script>')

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
    pin = SITE["teacher_pin"]
    payload = {k: xor_pack(teacher_note_html(k), pin) for k in SESSIONS}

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
        kartlar.append(f"""<section class="pcourse" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <h3><span class="cgrade">{esc(c['grade'])}</span>{esc(c['title'])}</h3>
  <ul class="plist">{lis}</ul>
</section>""")

    body = f"""{header(0, [("Öğretmen paneli", None)])}
<main class="wrap">
  <section id="gate" class="gate">
    <h1>Öğretmen paneli</h1>
    <p>Dersin akışını, bağlantılarını ve öğretmen notunu buradan düzenlersin.
    Yukarıdaki <b>Öğretmen</b> düğmesinden şifreyi gir.</p>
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
<script id="tdata" type="application/json">{json.dumps(payload)}</script>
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
                rows.append(f"""  <section class="panel" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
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
.mbtns button.go{background:var(--ink);color:#fff}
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

# ------------------------------------------------------------------ URET

def main():
    os.makedirs(OUT, exist_ok=True)
    files = {"index.html": build_index()}
    for key in COURSES:
        files[f"{key}.html"] = build_course(key)
    for skey in SESSIONS:
        files[f"{skey}.html"] = build_session(skey)
        files[f"tahta-{skey}.html"] = build_board(skey)
        if skey in STUDENT:
            files[f"ogrenci-{skey}.html"] = build_student(skey)
    files["ogretmen.html"] = build_teacher()
    files["defter.html"] = build_defter()
    files["makineye-ogret.html"] = build_makine()
    files["cizimi-tahmin.html"] = build_cizim()
    for name, content in files.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            f.write(content)
    print(f"{len(files)} sayfa uretildi:")
    for n in sorted(files):
        print(f"  {n:28s} {len(files[n]):>7,} byte")

if __name__ == "__main__":
    main()
