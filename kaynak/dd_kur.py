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
# Fettah'ın Kahoot hesabındaki hazır Kahoot'lar (oturum no: kimlik). Boş oturumda "Kahoot'u başlat" bağlantısız kalır.
KAHOOT_ADRES = "https://create.kahoot.it/creator/"
KAHOOT = {
    1: "03bf8029-5a78-4598-afad-a261155ed4b4",
    2: "65ddd0ee-b5bd-42a7-9a83-205028c027f6",
    3: "a45759e7-3025-4d29-a63e-874522e8b00d",
    4: "c8cc61b8-c56e-43ff-8d81-eca703a736bc",
    5: "5d9385c6-156d-4565-9333-961bc682875c",
    6: "e8d75475-5f51-48ed-b0b6-8df98c703a66",
    7: "3f3a1b49-47b5-430d-8710-e8dfe4759b7f",
    8: "338d6b19-7292-47b4-a86a-9b094edb4b04",
    9: "04aac383-e647-4f80-876c-9f873e023f77",
    17: "a0e433e1-8bfa-4976-849d-da2280065177",
    18: "b52d5b89-41c4-423b-b501-462fdef2b2dc",
    19: "893e1303-bd8b-4bdc-a629-0f06326077a6",
    20: "6e12788f-4d02-44ab-b206-6b165e87e656",
    21: "be2bbc24-eafb-49f9-b7b9-83457f8fb4f5",
    22: "3bbe0342-ba17-4f98-ace9-077e9a356c19",
    23: "a97e1f8b-a387-46ed-b34e-7cb3ddaa9bfd",
    24: "e08ffed5-f3d7-41b0-8c11-7843108804ab",
    25: "30853924-f542-4b38-bcfb-e6ea3102622b",
    26: "270e1827-b6c7-49a2-bd87-9bf47a5dea37",
    27: "f80c5b5a-6007-4362-bada-9257394cf605",
    28: "d1dc4988-9fe2-4880-8bdb-58b9285cc036",
    29: "8aad5260-db04-44ea-b190-8e7293180646",
    30: "418a112e-5a12-4c26-80e6-4ee0673eafeb",
    31: "06a68233-8ef8-49ea-a0ce-11b6583f1462",
    32: "fe8f43a0-c5e9-4d94-8db7-a775325976e6",
    33: "869b18a8-a01a-4a40-bcf7-e13749bc0b20",
    34: "b58c289e-e44f-4627-9316-74d52a8f1787",
}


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
    if no in KAHOOT:
        s["kahoot"]["url"] = KAHOOT_ADRES + KAHOOT[no]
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
