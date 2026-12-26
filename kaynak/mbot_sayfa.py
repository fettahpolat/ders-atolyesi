# -*- coding: utf-8 -*-
"""mBot dersi: katalog kaydı ve ekran parçaları (docs/MIMARI.md 6.49).

register_mbot  : COURSES / SESSIONS / STUDENT kayıtları (data.py çağırır)
anlama_mbot    : konu kontrolü (anlama_data.py çağırır)
oturum_html    : oturum sayfasındaki robot panelleri, slayt_html: tahtadaki kod sayfası, rehber_html: mbot-rehber.html
İki robotun kodu ayrıdır: .rb-mbot ve .rb-mbot2 parçalarından seçilen robotunki görünür (js/robot.js, css/robot.css)."""
import html
import json
import os
import re

import mblock_cevir
import mbot_data as M
from mbot_cizim import PROJE
from mbot_ders import D
from mbot_kontrol import KONTROL

ROBOT = [("mbot", "mBot", 1, 3, "ino", "Arduino C++ · mBot"), ("mbot2", "mBot2", 2, 4, "py", "Python · mBot2")]
DERS = "mbot"
METIN_BASI = 18  # bu oturumdan sonra metin kodu önce açılır
MB = {}  # gerçek mBlock görüntülerinin ölçüsü ve özeti (6.52)
for _r in ("mbot", "mbot2"):
    with open(os.path.join(M.KOK, "mblock", _r + ".json"), encoding="utf-8") as _f:
        MB[_r] = json.load(_f)
B = {}  # build.py'nin işlevleri (kur ile gelir)


def kur(b):
    B.update(b)


def esc(s):
    return html.escape(str(s), quote=False)


# ------------------------------------------------------------------ KAYIT

def register_mbot(COURSES, SESSIONS, STUDENT):
    O = M.O
    COURSES[DERS] = {
        "group": "Robotik Dersleri", "kurum": "", "hafta": False, "sinav": False,
        "title": "mBot ve mBot2: Sıfırdan Zirveye Robotik",
        "grade": "5. sınıf ve üzeri",
        "accent": "#0f766e", "accent_soft": "#ccfbf1",
        "intro": "24 oturumda 24 robot projesi: ilk hareketten çizgi izleyen kuryeye, güvenlik robotundan mini sumoya. "
                 "Bloklar mBlock'taki görünümüyle. Her projenin mBlock dosyası ve metin kodu iki robot için de iner.",
        "extra_links": [("mBlock atölyesi: programı aç, projeleri indir", "mblock.html"), ("Robot rehberi: kurulum, bağlantılar, blok adları", "mbot-rehber.html")],
        "modules": [(ad, [(n, O[n]["baslik"], arac(n), "hazir") for n in range(a, b + 1)]) for ad, a, b in M.MODUL],
    }
    for n, o in O.items():
        skey = f"{DERS}-{n}"
        slides = [{"kind": "acilis", "title": o["baslik"], "lead": o["hikaye"], "question": o["soru"], "svg": PROJE[n]}]
        for i, (ad, tanim, ornek, sor, svg) in enumerate(o["kavram"], 1):
            slides.append({"kind": "kavram", "no": i, "name": ad, "definition": tanim, "examples": ornek, "ask": sor, "svg": svg})
        slides.append({"kind": "gorev", "no": 1, "title": "Sırayla yapalım", "steps": [f"{t}: {d}" for t, d, _ in o["adim"]],
                       "svg": None, "note": o["guvenlik"]})
        for i, k in enumerate(o["kod"]):
            slides.append({"kind": "robotkod", "title": k[0], "oturum": n, "sira": i})
        slides.append({"kind": "kontrol", "items": o["dene"] + ["Hatayı bul: " + D[n]["hata"][0]], "extra": o["yildiz"]})
        slides.append({"kind": "gunluk", "ad": "Robot günlüğü", "question": o["gunluk"], "closing": "Bugünkü ölçümünü ve değiştirdiğin sayıyı günlüğüne yaz."})
        SESSIONS[skey] = {
            "course": DERS, "no": n, "title": o["baslik"], "aim": o["amac"], "tool": arac(n), "tool_name": "mBlock",
            "tool_url": f"mblock.html?oturum={n}", "tool_open": "mBlock'u aç",
            "backup": "İnternet yoksa bilgisayarda kurulu mBlock 5 kullanılır. Robot azsa takımlar sırayla dener, bekleyen takım kodu kâğıtta parmakla izler.",
            "student_links": [("Robot rehberi", "mbot-rehber.html")],
            "plan60": plan60(o), "flow_120": plan120(o),
            "notebook": {"kazanim": o["defter"][0], "etkinlik": o["defter"][1]},
            "slides": slides, "kahoot": {"title": o["baslik"], "count": 0},
        }
        k1, k2 = o["kavram"]
        adimlar = [
            {"t": "Bugünkü proje", "d": o["hikaye"], "stuck": o["soru"], "stuck_ad": "Düşün:", "svg": PROJE[n]},
            {"t": k1[0], "d": k1[1], "stuck": k1[3], "stuck_ad": "Sence?", "svg": k1[4]},
            {"t": k2[0], "d": k2[1], "stuck": k2[3], "stuck_ad": "Sence?", "svg": k2[4]},
            {"t": "Hazırlan", "d": o["parkur"], "stuck": o["guvenlik"], "stuck_ad": "Güvenlik:", "liste": o["malzeme"]},
        ] + [{"t": t, "d": d, "stuck": s, "liste": None} for t, d, s in o["adim"]]
        d = D[n]
        adimlar += [{"t": "Tahmin et", "d": d["tahmin"], "stuck": "Yanlış tahmin sorun değil. Yaz, çalıştırınca karşılaştır.", "stuck_ad": "İpucu:"}]
        adimlar += [{"t": f"Kod: {k[0]}", "d": "Robotunu seç, kodu incele. Dosyayı indirip mBlock'ta açabilirsin.", "robotkod": (n, i),
                     "stuck": "Kodun ne yaptığı ve ayarlar oturum sayfasında yazıyor."} for i, k in enumerate(o["kod"])]
        adimlar += [{"t": "Dene ve ölç", "d": "Kodu yükle, robotu yere koy, cevapları günlüğüne yaz.", "liste": o["dene"],
                     "stuck": f"{o['takil'][0][0]}: {o['takil'][0][1]}"},
                    {"t": "Hatayı bul", "d": d["hata"][0], "stuck": d["hata"][1], "stuck_ad": "Cevap:"},
                    {"t": "Sıra sende", "d": o["gorev"], "stuck": o["yildiz"], "stuck_ad": "Bitirdiysen:", "liste": None}]
        STUDENT[skey] = {"title": o["baslik"], "intro": "Adım adım ilerle. Her adımda önce oku, sonra robotunda yap.", "steps": adimlar}


def arac(n):
    return "mBlock 5" if n < METIN_BASI else "Arduino IDE ya da mBlock-Python Editor"


def plan60(o):
    return [("0-10 dk · Hatırla ve merak et", f"Geçen oturumdan bir soru. {o['soru']} Projeyi tahtada göster."),
            ("10-20 dk · Fikir ve tahmin", f"{o['kavram'][0][0]}. {o['kavram'][1][0]}. Kod çalışmadan önce herkes tahminini yazar."),
            ("20-48 dk · Çalıştır, incele, değiştir", "Takımlar 2-3 kişi. Biri kod yazar, biri robotu tutar, biri ölçer; görevler değişir. Hatayı bul sorusunu takımca çözerler."),
            ("48-60 dk · Dene ve paylaş", "Her takım bir ölçümünü söyler. Defter, toparlama, robotları şarja koyma.")]


def plan120(o):
    return [("1. ders · Tahmin et", f"Hatırla sorusu, iki kavram, parkur. Kod okunur, herkes ne olacağını yazar. {o['soru']}"),
            ("2. ders · Çalıştır ve incele", "Hazır program yüklenir, tahminle karşılaştırılır. Hatayı bul sorusu ve ayar tablosu."),
            ("3. ders · Değiştir ve kendin yap", f"Takım programı kendine göre değiştirir: {o['gorev']}")]


def anlama_mbot(ANLAMA):
    for n, parcalar in KONTROL.items():
        liste = []
        for i, (ek, basit, soru, sik, r, neden) in enumerate(parcalar):
            ad, tanim, ornek = M.O[n]["kavram"][i][:3]
            kay = (r - (n * 2 + i)) % 3  # doğru şık hep aynı yerde durmasın
            sik = sik[kay:] + sik[:kay]
            liste.append({"b": ad, "s": f"“{ad}” kısmını anladın mı?", "a": f"{tanim} {ek}", "o": " ".join(ornek), "k": basit,
                          "d": {"q": soru, "c": sik, "r": (r - kay) % 3, "n": neden}, "adim": [i + 2]})
        ANLAMA[f"{DERS}-{n}"] = liste


# ------------------------------------------------------------------ EKRAN

SECICI = """<div class="rb-sec" role="group" aria-label="Robotunu seç"><span>Robotun:</span>
      <button type="button" data-rb="mbot">mBot</button><button type="button" data-rb="mbot2">mBot2</button></div>"""


def okunus(metin):
    """Blokların düz Türkçe okunuşu: ekran okuyucu ve İngilizce kalan mBot2 blokları için."""
    sat = []
    for x in metin.strip("\n").replace("mBot (mCore)", "mBot").split("\n"):
        g = len(x) - len(x.lstrip())
        y = re.sub(r"[()\[\]]|<(?! )|(?<! )>(?! \()", "", x[g + 2:])
        sat.append(f'<li style="--g:{g // 2}">{esc(y)}</li>')
    return f'<details class="rk-oku"><summary>Bu bloklar ne diyor? Türkçe oku</summary><ul>{"".join(sat)}</ul></details>'


def blok_html(robot, dosya, metin, ad):
    m = MB[robot].get(dosya)
    if not m or m["ozet"] != mblock_cevir.ozet(metin):
        raise SystemExit(f"{robot} {dosya}: blok yazısı değişmiş, görüntüsü eski. Çalıştır: bash kaynak/robot/mblock/uret.sh")
    yol = f"mblock/blok/{robot}-{dosya}.svg"
    return (f'<div class="rk-resim" tabindex="0" role="region" aria-label="{esc(ad)} blokları"><img src="{yol}" width="{m["en"]}" height="{m["boy"]}" style="--en:{round(m["en"] * .8)}px" loading="lazy" '
            f'alt="{esc(ad)} için mBlock blokları. Türkçe okunuşu altındadır."></div>'
            f'<div class="rk-dugme"><a class="btn primary" href="mblock/proje/{robot}-{dosya}.mblock" download="{robot}-oturum-{dosya}.mblock">mBlock dosyasını indir</a>'
            f'<a class="btn" href="mblock.html?p={robot}-{dosya}">mBlock\'ta aç</a></div>{okunus(metin)}')


def kod_paneli(n, i, kimlik, slayt=False):
    """Bir programın iki robottaki blokları ve metni. data-gor: blok | metin | iki."""
    k = M.O[n]["kod"][i]
    gor = "iki" if n == METIN_BASI else "metin" if n > METIN_BASI else "blok"  # ilk metin oturumunda ikisi yan yana
    sekme = ('<div class="ctabs rk-sekme" role="group" aria-label="Kod görünümü"><button type="button" data-gor="blok">Bloklar</button>'
             '<button type="button" data-gor="metin">Metin</button><button type="button" data-gor="iki">Yan yana</button></div>')
    parca = ""
    for kod, robot, d, bl, uz, ad in ROBOT:
        blok = f'<div class="rk-blok">{blok_html(kod, k[d].rsplit(".", 1)[0], k[bl], robot)}</div>'
        cid = f"{kimlik}-{kod}-{i}"
        metin = B["render_arduino"](M.kod(kod, k[d]), cid, ad).replace(
            '<button class="cbtn"', f'<button class="cbtn rk-indir" type="button" data-kaynak="{cid}" data-dosya="oturum-{k[d]}">Dosya indir</button><button class="cbtn"', 1)
        parca += f'<div class="rb-{kod} rk-iki">{blok}<div class="rk-metin">{metin}</div></div>'
    return f'<div class="rk" data-gor="{gor}"><div class="rk-ust">{SECICI if slayt else ""}{sekme}</div>{parca}</div>'


def slayt_html(s):
    return f"""<div class="sl sl-kod sl-robot">
  <span class="kno">Kod</span>
  <h2>{esc(s['title'])}</h2>
  {kod_paneli(s['oturum'], s['sira'], 'ts', True)}
</div>"""


def adim_sanat(s, i):
    """Öğrenci adımındaki görsel: çizim, liste ya da kod."""
    if s.get("robotkod"):
        n, j = s["robotkod"]
        return f'<div class="sart-code sart-robot">{kod_paneli(n, j, f"st{i}", True)}</div>'
    if s.get("liste"):
        return '<ul class="rb-liste">' + "".join(f"<li>{esc(x)}</li>" for x in s["liste"]) + "</ul>"
    return f'<div class="sart">{s["svg"]}</div>' if s.get("svg") else ""


def iki(ort, mbot, mbot2, sar):
    """Ortak satırlar + yalnız seçili robotun satırları."""
    return sar(ort, "") + sar(mbot, ' class="rb-mbot"') + sar(mbot2, ' class="rb-mbot2"')


def oturum_html(skey):
    n = int(skey.rsplit("-", 1)[1])
    o = M.O[n]
    li = lambda l: "".join(f"<li>{esc(x)}</li>" for x in l)
    adim = "".join(f"<li><b>{esc(t)}</b><p>{esc(d)}</p><p class=\"rb-takil\"><b>Takılırsan:</b> {esc(s)}</p></li>" for t, d, s in o["adim"])
    kodlar = ""
    for i, k in enumerate(o["kod"]):
        kodlar += (f"<h4>{esc(k[0])}</h4>" if len(o["kod"]) > 1 else "") + kod_paneli(n, i, "ot")
    a = o["anlat"]
    anlat = iki(a["ort"], a["mbot"], a["mbot2"], lambda l, c: "".join(f"<tr{c}><th scope=\"row\"><code>{esc(p)}</code></th><td>{esc(t)}</td></tr>" for p, t in l))
    ayar = iki([], o["ayar"]["mbot"], o["ayar"]["mbot2"], lambda l, c: "".join(f"<tr{c}><th scope=\"row\"><code>{esc(p)}</code></th><td>{esc(t)}</td><td>{esc(z)}</td></tr>" for p, t, z in l))
    takil = "".join(f"<tr><th scope=\"row\">{esc(b)}</th><td>{esc(c)}</td></tr>" for b, c in o["takil"])
    notu = f'<p class="code-note rb-mbot">{esc(o["not_"]["mbot"])}</p>' if o.get("not_") else ""
    d = D[n]
    acilir = lambda ad, soru, cevap: f'<div class="rb-soru"><h4>{ad}</h4><p>{esc(soru)}</p><details><summary>Cevabı göster</summary><p>{esc(cevap)}</p></details></div>'
    yukle = ('<p class="note rb-mbot"><b>Yükleme:</b> mBlock dosyasını indir, mBlock\'ta <b>Dosya → Bilgisayarınızdan açın</b> ile aç, robotu bağla, yükle. Blokları kendin de dizebilirsin. Metin kodu için Arduino IDE\'de kartı Arduino Uno seç, Makeblock kütüphanesi kurulu olsun.</p>'
             '<p class="note rb-mbot2"><b>Yükleme:</b> mBlock dosyasını indir, mBlock\'ta <b>Dosya → Bilgisayarınızdan açın</b> ile aç, CyberPi\'yi bağla, yükle. mBlock bu robotun bazı bloklarını İngilizce gösterir; Türkçesi blokların altındadır. Metin kodu için mBlock-Python Editor\'ü aç, yükleme kipini seç.</p>')
    return f"""<section class="panel rb-proje" id="proje">
    <h3>Bugünkü proje</h3>
    <div class="rb-ozet"><div class="rb-resim">{PROJE[n]}</div>
    <div><p>{esc(o['hikaye'])}</p><h4>Malzeme</h4><ul>{li(o['malzeme'])}</ul></div></div>
    <p><b>Parkur:</b> {esc(o['parkur'])}</p>
    <p class="rb-guven"><b>Güvenlik:</b> {esc(o['guvenlik'])}</p>
  </section>

  <section class="panel" id="adimlar">
    <h3>Adımlar</h3>
    <ol class="rb-adim">{adim}</ol>
  </section>

  <section class="panel" id="basla"><div class="rb-sorular">{acilir("Hatırla", *d["hatirla"])}
    <div class="rb-soru"><h4>Tahmin et</h4><p>{esc(d["tahmin"])}</p><p class="note">Kodu çalıştırmadan önce yaz, sonra karşılaştır.</p></div></div></section>

  <section class="panel" id="kodlar">
    <div class="rb-bas"><h3>Kod</h3>{SECICI}</div>
    {kodlar}{notu}{yukle}
    <h4>Kod ne yapıyor?</h4>
    <div class="rb-tablo"><table class="brtable"><tbody>{anlat}</tbody></table></div>
    <h4>Ayarlar</h4>
    <p class="note">Her robot, pil ve zemin farklıdır. Robotun tam olmadıysa bir sayıyı değiştir, yeniden dene.</p>
    <div class="rb-tablo"><table class="brtable"><thead><tr><th>Koddaki sayı</th><th>Ne işe yarar</th><th>Dene</th></tr></thead><tbody>{ayar}</tbody></table></div>
    <p class="note tonly" hidden><b>Öğretmene:</b> Metin kodlarını ve mBlock dosyalarını sanal robotta denedim. Gerçek robotta henüz denenmedi; dersten önce kendi robotunda bir kez çalıştır.</p>
  </section>

  <section class="panel" id="dene">
    <h3>Dene ve düzelt</h3>
    <ul class="rb-dene">{li(o['dene'])}</ul>
    <div class="rb-tablo"><table class="brtable"><thead><tr><th>Ne oldu?</th><th>Ne yapmalı?</th></tr></thead><tbody>{takil}</tbody></table></div>
    {acilir("Hatayı bul", *d["hata"])}
  </section>
  <section class="panel tonly" id="olcut" hidden><h3>Değerlendirme</h3>
    <p class="note">Not için değil, sonraki derste kime ne vereceğini görmek için. Takıma bakıp işaretle.</p>
    {tablo(["Düzey", "Ne görürsün?"], [("Başlıyor", "Hazır programı yükler, çalıştırır, yardımla ne yaptığını söyler."), ("Yapıyor", o["defter"][0]), ("İleride", "Yardımsız başarır: " + o["gorev"])])}
  </section>

  <div class="ext-grid"><div class="debug-box"><h4>Küçük görev</h4><p>{esc(o['gorev'])}</p></div>
  <div class="challenge-box"><h4>★ Erken bitirene</h4><p>{esc(o['yildiz'])}</p></div></div>
"""


# ------------------------------------------------------------------ REHBER

FARK = [("Kart", "mCore (Arduino Uno uyumlu)", "CyberPi ve mBot2 kalkanı"),
        ("Metin dili", "Arduino C++", "Python"),
        ("Ekran", "Yok", "Renkli ekran"),
        ("Işık", "2 LED", "5 LED"),
        ("Motor", "2 DC motor: güç ve süre", "2 encoder motor: santimetre ve derece"),
        ("Çizgi sensörü", "2 göz, siyah ve beyaz", "4 göz, renk de tanır"),
        ("Uzaklık sensörü", "Santimetre ölçer", "Santimetre ölçer, kendi ışıkları var"),
        ("Haberleşme", "Kızılötesi ve kumanda", "Kablosuz yerel ağ"),
        ("Şarj", "Pil kutusu ya da şarjlı pil", "CyberPi'nin USB-C girişinden")]
PORT = [("Sol motor", "M1", "EM1"), ("Sağ motor", "M2", "EM2"), ("Uzaklık sensörü", "3 numaralı port", "Sıralı bağlantı kablosu (mBuild)"),
        ("Çizgi sensörü", "2 numaralı port", "Sıralı bağlantı kablosu (mBuild)"), ("Işık sensörü", "Kartın üstünde", "CyberPi'nin içinde"),
        ("Düğme", "Kartın üstünde", "A, B ve kol")]
SOZLUK = [("başlayınca", "mBot(mcore) başladığında", "CyberPi başladığında"),
          ("ileri git", "ileri git ( ) % güçte", "moves forward at ( ) RPM"),
          ("50 cm git / 90° dön", "Yok, süreyle yapılır", "moves forward ( ) cm until done / turns right ( )° until done"),
          ("sol ve sağ teker ayrı", "sol tekerlek ( ) % güçte, sağ tekerlek ( ) % güçte", "encoder motor EM1 rotates at ( ) % power, encoder motor EM2 rotates at ( ) % power"),
          ("dur", "hareketi durdur", "stop encoder motor (hepsi)"),
          ("ışığın rengi", "LED (hepsi) renk göster ( )", "LED (hepsi) displays ( )"),
          ("ses", "( ) Hz frekansında ses çal ( ) saniye", "play sound at ( ) Hz for ( ) secs"),
          ("düğme", "(basıldı) yerleşik düğme basıldığında?", "when button (A) pressed"),
          ("uzaklık sensörü", "mesafe algılayıcı (giriş3) mesafe(cm)", "ultrasonik sensör 2 (1) bir nesneye uzaklık (cm)"),
          ("çizgi sensörü", "çizgi algılayıcı (giriş2) değer", "quad rgb sensor (1) L1, R1's (çizgi) in status ( ) ?"),
          ("herhangi göz renk gördü mü", "Yok", "quad rgb sensor (1) probe (rastgele) detects ( ) ?"),
          ("ekrana yaz", "Yok", "show label (1) ( ) at center of screen by (büyük) pixel"),
          ("zamanlayıcı", "zamanlayıcı / zamanlayıcıyı sıfırla", "zamanlayıcı(lar) / süre ölçeri sıfırla")]
KAYNAK = [("CyberPi Python komutları", "https://education.makeblock.com/?p=62988"), ("mBot2 hareket komutları (Python)", "https://education.makeblock.com/?p=63773"),
          ("Sensör komutları (Python)", "https://education.makeblock.com/?p=63819"), ("mBot2 hareket blokları", "https://education.makeblock.com/?p=84147"),
          ("Dört gözlü renk sensörü blokları", "https://education.makeblock.com/?p=92356"), ("Uzaklık sensörü 2 blokları", "https://education.makeblock.com/?p=92176"),
          ("Yerel ağ blokları", "https://education.makeblock.com/?p=84975"), ("mBot ile mBot2 karşılaştırması", "https://education.makeblock.com/?p=78267"),
          ("mBot'u mBlock 5 ile programlama", "https://support.makeblock.com/hc/en-us/articles/1500003954802"),
          ("mBot'u Arduino IDE ile programlama", "https://support.makeblock.com/hc/en-us/articles/4419572961943"),
          ("Makeblock Arduino kütüphanesi", "https://github.com/Makeblock-official/Makeblock-Libraries")]


def tablo(bas, satir):
    return ('<div class="rb-tablo"><table class="brtable"><thead><tr>' + "".join(f"<th>{esc(b)}</th>" for b in bas) + "</tr></thead><tbody>"
            + "".join("<tr>" + f'<th scope="row">{esc(s[0])}</th>' + "".join(f"<td>{esc(x)}</td>" for x in s[1:]) + "</tr>" for s in satir) + "</tbody></table></div>")


def rehber_html(baslik_html, foot):
    c = B["COURSES"][DERS]
    kay = "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{esc(a)}</a></li>' for a, u in KAYNAK)
    return f"""{baslik_html}
<main class="wrap" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="shead"><span class="cgrade">mBot ve mBot2</span><h1>Robot rehberi</h1>
    <p class="aim">Kurulum, bağlantılar ve blok adları. İlk derse girmeden buraya bak.</p></section>
  <section class="panel"><h3>Hangi robot bende?</h3><p>Ekranı varsa mBot2'dir. İki robotun kodu birbirinde çalışmaz.</p>{tablo(["", "mBot", "mBot2"], FARK)}</section>
  <section class="panel"><h3>Kablolar nereye takılı olmalı?</h3><p>Derslerdeki kodlar bu yerleşime göre yazıldı. Robotun farklıysa önce kabloyu düzelt.</p>{tablo(["Parça", "mBot", "mBot2"], PORT)}</section>
  <section class="panel"><h3>Kurulum</h3>
    <h4>Bloklarla (iki robot)</h4>
    <ol><li><a href="mblock.html">mBlock atölyesini aç</a> ya da mBlock 5'i bilgisayara kur. Tarayıcı olarak Chrome ya da Edge kullan. Tarayıcı robotu görmezse mBlock'un mLink programını da kur.</li>
      <li>Hazır projeyi indir, mBlock'ta <b>Dosya → Bilgisayarınızdan açın</b> ile aç. Baştan yazacaksan aşağıdaki iki adımla başla.</li>
      <li>Cihaz ekle: mBot için mBot, mBot2 için CyberPi.</li>
      <li>mBot2'de eklentilerden mBot2, Ultrasonic Sensor 2 ve Quad RGB Sensor'u ekle.</li>
      <li>Kabloyu tak, robotu aç, bağlan. Yükleme kipini seç, blokları diz, yükle.</li></ol>
    <h4>mBot'ta metin (Arduino)</h4>
    <ol><li>Arduino IDE'ye Makeblock kütüphanesini ekle.</li><li>Kart olarak Arduino Uno'yu, sonra robotun bağlantı noktasını seç.</li>
      <li>Bağlantı noktası görünmüyorsa CH340 sürücüsü eksiktir.</li><li>Kodu oturum sayfasından kopyala, yapıştır, yükle.</li></ol>
    <p class="note">Kendi programını yükleyince fabrika programı silinir. Geri getirmek için mBlock'taki cihaz ayarlarından fabrika yazılımını yükle.</p>
    <h4>mBot2'de metin (Python)</h4>
    <ol><li>mBlock'ta Python sekmesine geç ya da <a href="https://python.mblock.cc" target="_blank" rel="noopener">mBlock-Python Editor</a>'ü aç.</li>
      <li>CyberPi'yi bağla, yükleme kipini seç.</li><li>Kodu kopyala, yapıştır, yükle.</li></ol></section>
  <section class="panel"><h3>Bloklar mBlock'ta ne diye geçiyor?</h3>
    <p>Derslerdeki bloklar mBlock'un Türkçe hâlindeki görünümüyle durur. mBot2 bloklarının bir kısmını mBlock Türkçeye çevirmemiş; karşılığı burada.</p>{tablo(["Ne yapar?", "mBot'ta", "mBot2'de"], SOZLUK)}</section>
  <section class="panel"><h3>Her derste</h3><ul class="rb-dene"><li>Robotlar şarjlı mı?</li><li>Bir önceki kodu silmeden önce sakladık mı?</li>
    <li>Robot yerde mi, masada mı? Tekerler dönecekse yere koy.</li><li>Aynı anda yalnız bir sayıyı değiştir.</li></ul></section>
  <section class="panel"><h3>Kaynaklar</h3><p>Komut adlarını, sınırları ve bağlantıları üreticinin belgelerinden kontrol ettim. Projeler, çizimler ve anlatım bu ders için hazırlandı.</p><ul>{kay}</ul></section>
</main>
{foot}"""


# ------------------------------------------------------------------ mBLOCK ATÖLYESİ (6.52)

def mblock_html(baslik_html, foot):
    sec = ""
    for kod, robot, d, *_ in ROBOT:
        sec += f'<optgroup label="{robot}">' + "".join(
            f'<option value="{kod}-{k[d].rsplit(".", 1)[0]}" data-o="{n}">{robot} · {n}. {esc(k[0])}</option>' for n, o in M.O.items() for k in o["kod"]) + "</optgroup>"
    c = B["COURSES"][DERS]
    return f"""{baslik_html}
<main class="wrap mb-sayfa" style="--ac:{c['accent']};--acs:{c['accent_soft']}">
  <section class="panel">
    <h1>mBlock atölyesi</h1>
    <div class="mb-ust"><label for="mb-proje">Hazır proje</label><select id="mb-proje">{sec}</select>
      <a class="btn primary" id="mb-indir" href="mblock/proje/mbot-01.mblock" download>Projeyi indir</a>
      <a class="btn" id="mb-oturum" href="mbot-1.html">Oturuma git</a></div>
    <ol class="mb-adim"><li>Projeyi indir.</li><li>Aşağıdaki mBlock'ta <b>Dosya → Bilgisayarınızdan açın</b> de, indirdiğin dosyayı seç.</li>
      <li>Robotu kabloyla tak, <b>Serial</b> ile bağlan, <b>Yükle</b>'ye bas.</li></ol>
  </section>
  <div id="mb-wrap" class="tw-wrap">
    <div class="tw-fullbar"><b>mBlock</b><button class="btn" type="button" id="mb-tam2">Tam ekrandan çık</button></div>
    <iframe id="mb-frame" class="tw-frame blok-frame" title="mBlock blok kodlama programı" allow="serial; bluetooth; usb; hid; fullscreen; clipboard-read; clipboard-write; microphone; camera"></iframe>
    <p id="mb-yok" class="mb-yok" hidden>mBlock internetten açılır, şu an bağlantı yok. Projeyi yine indirebilir, bilgisayarda kurulu mBlock 5 ile açabilirsin.</p>
  </div>
  <div class="mb-ust mb-alt"><button class="btn" type="button" id="mb-tam">Tam ekran</button>
    <a class="btn" href="https://ide.mblock.cc" target="_blank" rel="noopener">Yeni sekmede aç ↗</a>
    <a class="btn" href="mbot-rehber.html">Robot rehberi</a></div>
  <p class="note">Robot burada bağlanmazsa mBlock'u yeni sekmede aç. İşini bitirince mBlock'ta <b>Dosya → Bilgisayarınıza kaydedin</b> ile sakla; bu sayfa çalışmanı saklamaz.</p>
  <p class="note">mBlock, Makeblock firmasının programıdır ve kendi sitesinden açılır. <a href="lisanslar.html#mblock">Kaynak bilgisi</a></p>
</main>
{foot}"""
