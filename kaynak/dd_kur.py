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
