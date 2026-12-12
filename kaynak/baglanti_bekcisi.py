"""Bağlantı bekçisi: derslerdeki dış bağlantıları (Kahoot, Code.org, Tinkercad...) dener.

GitHub Actions her hafta çalıştırır (.github/workflows/yayin.yml); elle de çalışır:
    cd kaynak && python3 baglanti_bekcisi.py
Sonuç ../durum/baglantilar.json dosyasına yazılır; panel bu dosyayı okuyup açılmayanları gösterir.
Not: Bu deneme internetten yapılır; belediyenin okul ağında bir sitenin engelli olup olmadığını bilemez.
"""
import json, os, re, sys, urllib.request, urllib.error, ssl
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CIKTI = os.path.join(KOK, "durum", "baglantilar.json")
URL_RE = re.compile(r"https?://[^\s\"'<>)\\]+")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def topla():
    """url -> oturum kodları"""
    bul = {}
    def gez(deger, kod):
        if isinstance(deger, dict):
            for v in deger.values():
                gez(v, kod)
        elif isinstance(deger, (list, tuple)):
            for v in deger:
                gez(v, kod)
        elif isinstance(deger, str):
            for u in URL_RE.findall(deger):
                u = u.rstrip(".,;")
                bul.setdefault(u, set()).add(kod)
    for kod, oturum in data.SESSIONS.items():
        gez(oturum, kod)
    for kod, oturum in getattr(data, "STUDENT", {}).items():
        gez(oturum, kod)
    return {u: sorted(k) for u, k in sorted(bul.items())}


def dene(url):
    istek = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,*/*;q=0.8",
                                                 "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8"})
    try:
        with urllib.request.urlopen(istek, timeout=20, context=ssl.create_default_context()) as r:
            r.read(2048)
            return r.status, None
    except urllib.error.HTTPError as e:
        return e.code, None
    except Exception as e:  # zaman aşımı, DNS, sertifika...
        return None, f"{type(e).__name__}: {e}"[:160]


def sinifla(kod):
    if kod is not None and kod < 400:
        return "ok"
    if kod in (401, 403, 405, 429):
        return "engelli"  # site otomatik denemeyi reddetti; elle bakılmalı
    return "acilmiyor"


def main():
    eski = {}
    try:
        with open(CIKTI, encoding="utf-8") as f:
            eski = {b["url"]: b for b in json.load(f).get("hepsi", [])}
    except (OSError, ValueError):
        pass
    simdi = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    hepsi = []
    for url, oturumlar in topla().items():
        kod, hata = dene(url)
        durum = sinifla(kod)
        son = simdi if durum == "ok" else eski.get(url, {}).get("son_basarili")
        hepsi.append({"url": url, "oturumlar": oturumlar, "durum": durum, "kod": kod, "hata": hata, "son_basarili": son})
        print(f"{durum:10s} {kod or '-':>4} {url}")
    sorunlu = [b for b in hepsi if b["durum"] != "ok"]
    os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
    with open(CIKTI, "w", encoding="utf-8") as f:
        json.dump({"zaman": simdi, "toplam": len(hepsi), "sorunlu": len(sorunlu), "hepsi": hepsi}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"{len(hepsi)} bağlantı, {len(sorunlu)} sorunlu -> durum/baglantilar.json")


if __name__ == "__main__":
    main()
