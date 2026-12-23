"""Klavye Kütüphanesi metinlerini yerel Ollama'ya yazdırır (docs/MIMARI.md 6.28).

Kullanım (Ollama'nın çalıştığı bilgisayarda, kaynak/ içinde):  python3 klavye_uret.py > ham.json
Çıktı doğrudan yayımlanmaz: okunur, düzeltilir, klavye_metin.json'a yazılır."""
import json
import sys
import urllib.request

MODEL = "qwen4:35b-a3b-nvfp4"


def istem(ders, baslik, fikirler):
    dil = "İngilizce (A1 düzeyi, basit cümleler)" if ders == "ingilizce" else "Türkçe"
    tur = {"kelime": "Her metin önce kelimeyi açıklasın, sonra onu günlük hayattan bir cümlede kullansın.",
           "oyku": "Metinler sırayla tek bir hikâyenin parçalarıdır; geçmiş zamanda anlat, kısa diyalog olabilir."}.get(ders.split("-")[0], "Çocuğa 'sen' diye seslen, günlük hayattan somut örnek ver.")
    return f"""9-11 yaş çocukları klavyede yazarak çalışsın diye {dil} metin yazıyorsun. Bölüm: "{baslik}".
Aşağıdaki her ana fikir için bir metin yaz (toplam {len(fikirler)}). Her metin 2-3 cümle, 100-180 karakter. {tur}
Ana fikrin dışına yeni bilgi, sayı ya da iddia ekleme. Tamamen özgün yaz; marka, bilinen hikâye ya da şarkı kullanma.
Doğal ve dilbilgisi doğru olsun. Yalnız harf, rakam, nokta, virgül, soru işareti ve ünlem kullan; tırnak, iki nokta, tire ve şapkalı harf kullanma.
Ana fikirler:
""" + "\n".join(f"{i}. {f}" for i, f in enumerate(fikirler, 1)) + '\nJSON ver: {"m":["...", "..."]}'


def sor(metin):
    veri = {"model": MODEL, "messages": [{"role": "user", "content": metin}], "stream": False,
            "think": False, "format": "json", "options": {"temperature": 0.5}}
    r = urllib.request.Request("http://localhost:11434/api/chat", json.dumps(veri).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=300) as c:
        return json.loads(json.load(c)["message"]["content"])["m"]


def main(konular):
    sonuc = {}
    for ders, uniteler in konular.items():
        for n, (baslik, fikirler) in enumerate(uniteler, 1):
            for _ in range(3):
                try:
                    m = sor(istem(ders, baslik, fikirler))
                    if len(m) == len(fikirler):
                        break
                except Exception as h:  # bozuk JSON: yeniden dene
                    print(ders, n, h, file=sys.stderr)
            else:
                m = []
            sonuc[f"{ders}-{n}"] = m
            print(json.dumps({f"{ders}-{n}": m}, ensure_ascii=False), flush=True)
    return sonuc


if __name__ == "__main__":
    from klavye_konular import KONULAR
    main(KONULAR)
