# -*- coding: utf-8 -*-
"""Konu sınavı soru bankasını veritabanına yükleyen SQL'i üretir (SQL 28, js/sinav.js).

Sorular ve cevap anahtarı herkese açık depoya GİRMEZ. Bu betik yalnız biçimi bilir; içerik gizli klasörden okunur:
  * ogretmen_verisi.py  -> NOTLAR[kod]["kahoot"]["questions"]: [soru, [şıklar], doğru sıra, açıklama] (20'şer soru)
  * sinav_ek/<kod>.json -> {"kod": ..., "sorular": [[soru, [4 şık], doğru sıra, açıklama], ...]} (Kahoot'u olmayan konular)
Bir konuda ikisi de varsa öğretmen notundaki Kahoot soruları kullanılır.
Sitedeki herkese açık konu kontrolü sorusuyla (anlama_data.py, cevabı sitede açık) neredeyse aynı olan soru atlanır;
kalan sorular 1'den sırayla numaralanır.

Kullanım:
  python3 sinav_sql.py <gizli klasör> <çıktı.sql>
Çıktı gizli kalır (depoya konmaz). Tekrar çalıştırılabilir: (oturum, sıra) üstüne yazar, fazla kalan eski soruları
pasif yapar, hiçbir satırı silmez (öğrencilerin eski cevapları soruya bağlı kalır).
"""
import difflib
import importlib.util
import json
import os
import sys


def kontrol(kod, i, q):
    soru, siklar, dogru, aciklama = q[0], q[1], q[2], (q[3] if len(q) > 3 else "")
    if not (isinstance(soru, str) and 3 <= len(soru) <= 300):
        raise ValueError(f"{kod} soru {i}: soru metni 3-300 karakter olmalı")
    if not (isinstance(siklar, list) and 2 <= len(siklar) <= 4 and all(isinstance(s, str) and s for s in siklar)):
        raise ValueError(f"{kod} soru {i}: 2-4 şık olmalı")
    if not (isinstance(dogru, int) and 0 <= dogru < len(siklar)):
        raise ValueError(f"{kod} soru {i}: doğru şık sırası geçersiz")
    if len(aciklama) > 400:
        raise ValueError(f"{kod} soru {i}: açıklama çok uzun")
    return soru, siklar, dogru, aciklama


def banka(gizli):
    out = {}
    ek = os.path.join(gizli, "sinav_ek")
    if os.path.isdir(ek):
        for f in sorted(os.listdir(ek)):
            if f.endswith(".json"):
                d = json.load(open(os.path.join(ek, f), encoding="utf-8"))
                out[d["kod"]] = ("ek", d["sorular"])
    ov = os.path.join(gizli, "ogretmen_verisi.py")
    if os.path.exists(ov):
        spec = importlib.util.spec_from_file_location("ogretmen_verisi_gizli", ov)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        for kod, n in m.NOTLAR.items():
            q = (n.get("kahoot") or {}).get("questions") or []
            if q:
                out[kod] = ("kahoot", q)
    return out


def acik_sorular():
    """Konu kontrolünün herkese açık soruları: {kod: [soru, ...]}."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from anlama_data import ANLAMA
    return {k: [p["d"]["q"] for p in v if p.get("d")] for k, v in ANLAMA.items()}


def tekrar_mi(soru, aciklar):
    return any(difflib.SequenceMatcher(None, soru, a).ratio() > 0.8 for a in aciklar)


def dq(s, etiket="q"):
    t = "$" + etiket + "$"
    while t in s:
        etiket += "x"
        t = "$" + etiket + "$"
    return t + s + t


def uret(gizli):
    b = banka(gizli)
    acik = acik_sorular()
    atlanan = 0
    satirlar = ["-- Ders Atölyesi · konu sınavı soru bankası (GİZLİ: herkese açık depoya konmaz). kaynak/sinav_sql.py üretir.",
                "begin;"]
    toplam = 0
    for kod in sorted(b):
        kaynak, ham = b[kod]
        sorular = []
        for i, q in enumerate(ham, 1):
            kontrol(kod, i, q)
            if tekrar_mi(q[0], acik.get(kod, [])):
                atlanan += 1
                continue
            sorular.append(q)
        # 101-200 öğretmen sorularına ayrılmıştır (SQL 30); banka bir konuda en çok 100 soru olur.
        assert len(sorular) <= 100, f'{kod}: 100\'den çok soru'
        for i, q in enumerate(sorular, 1):
            soru, siklar, dogru, aciklama = kontrol(kod, i, q)
            satirlar.append(
                "insert into public.sinav_sorulari (oturum_id, sira, soru, siklar, dogru, aciklama, kaynak, aktif)\n"
                f"select o.id, {i}, {dq(soru)}, {dq(json.dumps(siklar, ensure_ascii=False))}::jsonb, {dogru}, {dq(aciklama)}, '{kaynak}', true\n"
                f"  from public.oturumlar o where o.kod = {dq(kod)}\n"
                "on conflict (oturum_id, sira) do update set soru = excluded.soru, siklar = excluded.siklar, dogru = excluded.dogru,\n"
                "  aciklama = excluded.aciklama, kaynak = excluded.kaynak, aktif = true, guncellendi = now();")
            toplam += 1
        satirlar.append(
            f"update public.sinav_sorulari set aktif = false, guncellendi = now()\n"
            f" where sira > {len(sorular)} and sira <= 100 and kaynak <> 'ogretmen' and aktif and oturum_id = (select id from public.oturumlar where kod = {dq(kod)});")
    satirlar.append("commit;")
    return "\n".join(satirlar) + "\n", len(b), toplam, atlanan


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    sql, konu, soru, atlanan = uret(sys.argv[1])
    open(sys.argv[2], "w", encoding="utf-8").write(sql)
    print(f"{konu} konu, {soru} soru (konu kontrolüyle aynı {atlanan} soru atlandı) -> {sys.argv[2]}")
