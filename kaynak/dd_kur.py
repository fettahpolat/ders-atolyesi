# -*- coding: utf-8 -*-
"""Dijital Dünya 101 oturum kurucusu (1-9 ve 17-34).

İçerik üç dosyadadır: dijital_temel_data.py (1-9), dijital_uretim_data.py (17-25),
dijital_vatandas_data.py (26-34). Burada kısa tarif, build.py'nin beklediği
SESSIONS / STUDENT / ANLAMA biçimine çevrilir. Her oturumun sitede çalışan bir
atölyesi vardır: atolye-dijital-<no>.html (js/dd-atolye.js); hesap ve internet
gerekmez, yazılan hiçbir şey kaydedilmez ya da gönderilmez.

Öğretmen notları ve Kahoot soruları burada DEĞİL, gizli ogretmen_verisi.py dosyasındadır.
"""
from dijital_temel_data import D as _D1
from dijital_uretim_data import D as _D2
from dijital_vatandas_data import D as _D3
from dijital_tartisma_data import TARTISMA

DD = {**_D1, **_D2, **_D3}
KAHOOT_SAYI = 10


def plan60(d):
    """Müfredatın dört aşamalı 60 dakikalık düzeni."""
    a, g1, g2 = d["acilis"], d["gorev"][0], d["gorev"][1]
    return [("Dijital Gündem · 10 dk", f"“{a[2]}” sorusu tartışılır; geçen haftayla bağ kurulur."),
            ("Dijital Atölye · 15 dk", "Kavramlar tahtadan işlenir: " + ", ".join(k[0] for k in d["kavram"]) + ". Kısa video izlenir."),
            ("Bilgisayar Laboratuvarı · 30 dk", f"{g1[0]}, ardından {g2[0]}. Kalan sürede Kahoot oynanır."),
            ("Dijital Günlük · 5 dk", f"“{d['gunluk'][0]}” sorusu deftere yazılır.")]


def kur_oturum(no, d, baslik):
    a = d["acilis"]
    slides = [{"kind": "acilis", "title": a[0], "lead": a[1], "question": a[2], "link": a[3], "svg": a[4]}]
    for i, (ad, tanim, ornek, sor, svg) in enumerate(d["kavram"], 1):
        slides.append({"kind": "kavram", "no": i, "name": ad, "definition": tanim, "examples": ornek, "ask": sor, "svg": svg})
    v = d["video"]
    slides.append({"kind": "video", "title": v[0], "note": v[1], "ask": v[2]})
    for i, (ad, adim, notu) in enumerate(d["gorev"], 1):
        slides.append({"kind": "gorev", "no": i, "title": ad, "steps": adim, "svg": None, "note": notu})
    slides.append({"kind": "kontrol", "items": d["kontrol"], "extra": d["erken"]})
    slides.append({"kind": "gunluk", "ad": "Dijital Günlük", "question": d["gunluk"][0], "closing": d["gunluk"][1]})
    s = {"course": "dijital", "no": no, "title": baslik, "aim": d["amac"],
         "tool": d["arac"], "tool_name": d["atolye"], "tool_open": "Atölyeyi aç: " + d["atolye"],
         "tool_url": f"atolye-dijital-{no}.html", "backup": d["yedek"],
         "notebook": {"kazanim": d["kazanim"], "etkinlik": d["etkinlik"]},
         "slides": slides,
         "kahoot": {"title": f"Oturum {no} - {baslik}", "count": KAHOOT_SAYI},
         "video": f"assets/dijital-{no}-video.mp4",
         "video_note": "Sessiz, altyazılı. Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
         "yol": d["yol"], "plan60": plan60(d)}
    if d.get("uyarlama"):
        s["uyarlama"] = d["uyarlama"]
    if d.get("baglanti"):
        s["student_links"] = d["baglanti"]
    return s


def register_dijital(SESSIONS, STUDENT, COURSES):
    basliklar = {no: t for _, ss in COURSES["dijital"]["modules"] for no, t, _, _ in ss}
    for no, d in DD.items():
        SESSIONS[f"dijital-{no}"] = kur_oturum(no, d, basliklar[no])
        t, giris, adimlar = d["ogrenci"]
        STUDENT[f"dijital-{no}"] = {"title": t, "intro": giris, "steps": [
            {"t": b, "d": m, "stuck": k, "svg": svg} for b, m, k, svg in adimlar]}
    # müfredat tablosunda araç sütunu: sitedeki atölyenin adı (durumlara dokunulmaz)
    COURSES["dijital"]["modules"] = [
        (m, [(no, t, f"{DD[no]['atolye']} (sitede)" if no in DD else arac, durum) for no, t, arac, durum in ss])
        for m, ss in COURSES["dijital"]["modules"]]
    for no, sorular in TARTISMA.items():
        SESSIONS[f"dijital-{no}"]["discussion"] = sorular
    # dersin oturumları sayfalarda ve defterde sırayla dursun
    sirali = {k: SESSIONS.pop(k) for k in sorted((k for k in list(SESSIONS) if k.startswith("dijital-")),
                                                 key=lambda k: int(k.split("-")[1]))}
    SESSIONS.update(sirali)


def anlama_ekle(ANLAMA):
    for no, d in DD.items():
        ANLAMA[f"dijital-{no}"] = [
            {"b": b, "s": s, "a": a, "o": o, "k": k, "d": {"q": q[0], "c": q[1], "r": q[2], "n": q[3]}, "adim": adim}
            for b, s, a, o, k, q, adim in d["anlama"]]


# Oyun Atölyesi (MIMARI 6.27): oyunu olmayan oturumlara atölye kartlarından bir oyun,
# modüllere de kavram ve anlamından bir eşleştirme. Buradaki kartlar zaten herkese açık atölyededir.
_SOZLUK = [("dd-guvenlik-sozlugu", "Güvenlik ve teyit sözlüğü", (5, 6, 7, 8, 9)),
           ("dd-yz-ve-ben", "Yapay zekâ ile öğrenmek ve üretmek", (17, 18, 19, 20)),
           ("dd-uretim-sozlugu", "Dijital üretim sözlüğü", (21, 22, 23, 24, 25)),
           ("dd-vatandas-sozlugu", "Dijital vatandaş sözlüğü", (26, 27, 28, 29)),
           ("dd-proje-sozlugu", "Proje sözlüğü", (30, 31, 32, 33, 34))]

_OYUN_AD = {9: "Haber güvenilir mi, şüpheli mi?", 17: "Öğrenir miyim, kopya mı olur?", 18: "Yapay zekâ mı, insan mı?",
            19: "Etik trafik lambası", 20: "Resim ile yazı uyumlu mu?", 21: "Slayt için en kısa anlatım",
            22: "Afişe hangi renk uyar?", 23: "Kitabın sayfa sırası", 24: "Sahneye hangi müzik uyar?",
            25: "Açık soru mu, kapalı soru mu?", 26: "İzinli mi, önce izin mi?", 27: "Hangi ekran tuzağı?",
            30: "Proje dört haftada biter mi?", 31: "Projeye hangi araç uyar?", 32: "Ajansta bu kimin işi?",
            33: "Geri bildirim yardım eder mi?", 34: "Dijital Dünya yıl yarışması"}


def oyun_paketleri():
    out = []
    for kod, baslik, nolar in _SOZLUK:
        m = [{"a": k[0], "b": k[1]} for no in nolar for k in DD[no]["kavram"] if len(k[1]) <= 160]
        out.append((kod, baslik, ["dijital"], [f"dijital-{no}" for no in nolar], ("cift", {"maddeler": m})))
    for no in [7, 8, 9] + list(range(17, 35)):
        b = next(x for t in ("sinifla", "sec", "sirala") for x in DD[no]["oyun"] if x["t"] == t)
        if b["t"] == "sinifla":
            ic = ("grup", {"gruplar": [g.split(": ")[-1].capitalize() if ": " in g else g for g in b["sepet"]], "maddeler": [{"m": k[0], "g": k[1]} for k in b["kart"]]})
        elif b["t"] == "sec":
            ic = ("soru", {"maddeler": [{"s": k[0], "c": list(k[1]), "d": k[2]} for k in b["kart"]]})
        else:
            ic = ("sira", {"maddeler": [{"m": x} for x in b["adim"]]})
        out.append((f"dd-{no}", _OYUN_AD.get(no, b["b"]), ["dijital"], [f"dijital-{no}"], ic))
    return out
