# -*- coding: utf-8 -*-
"""Dijital Dünya 1-9 ve 17-34 kısa hikâye videoları: sessiz, altyazılı.

Sahneler dijital_*_data.py içindeki `video` alanının dördüncü öğesidir:
[(çizim, "altyazı"), ...]. Çizim: 0 = açılış resmi, 1-4 = kavram resmi,
yazı = dd_cizim simgesi (Ela'nın yanında büyük gösterilir) ya da hazır SVG.
Gerekenler: cairosvg (pip), ffmpeg.

    python3 dd_video.py            # hepsi
    python3 dd_video.py 1 5 /tmp/k # 1 ve 5; kareler /tmp/k içine de yazılır
"""
import os
import re
import sys
import textwrap

from dd_cizim import S, ikon
from dd_kur import DD
from video_uret import FONT, daire, kutu, tx, uret

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
RENK = ["#cffafe", "#fef3c7", "#dcfce7", "#fce7f3", "#e0e7ff"]


def _parcalar(svg):
    """Yan yana çizimi parça parça, soldan sağa belirecek gruplara ayırır."""
    x, y, w, h = map(float, re.search(r'viewBox="([^"]+)"', svg).group(1).split())
    o = min(1120 / w, 500 / h)
    sar = (f'<g font-family="{FONT}" transform="translate({640 - w * o / 2:.1f} {285 - h * o / 2:.1f}) scale({o:.3f})">', "</g>")
    ic = re.sub(r"^<svg[^>]*>|</svg>$", "", svg)
    p = ic.split('<g class="p">')[1:] if '<g class="p">' in ic else [ic]
    return [(i * 1.1, sar[0] + ('<g>' + s if '<g class="p">' in ic else s) + sar[1]) for i, s in enumerate(p)]


def sahne(d, cizim, i, yazi=""):
    renk = RENK[i % len(RENK)]
    zemin = kutu(40, 30, 1200, 500, "#e7dfd2", 3, "#ffffff", rx=24)
    if isinstance(cizim, str) and not cizim.startswith("<"):
        kim = re.search(r"\b(Ela|Can)\b", yazi)  # figürün adı: cümlede ilk geçen çocuk
        if cizim == "kisi":
            return [(0, zemin), (0, daire(640, 280, 205, "none", 0, renk)), (0, ikon("kisi", 500, 140, 280))]
        return [(0, zemin), (0, ikon("kisi", 190, 170, 240)), (0, tx(310, 470, kim.group(1) if kim else "", 32, "#7d746a", True)),
                (0.9, daire(840, 280, 205, "none", 0, renk)), (0.9, ikon(cizim, 700, 140, 280))]
    svg = d["acilis"][4] if cizim == 0 else d["kavram"][cizim - 1][4] if isinstance(cizim, int) else cizim
    return [(0, zemin)] + _parcalar(svg)


def sahneler(no):
    d = DD[no]
    v = d["video"]
    out = [(4.0, [(0, daire(640, 270, 190, "none", 0, RENK[no % 5])), (0, tx(640, 200, f"Dijital Dünya 101 · Oturum {no}", 32, "#7d746a")),
                  (0, tx(640, 292, v[0], 58 if len(v[0]) < 28 else 46, "#111", True))], v[1].replace("İzlerken bakın: ", "İzlerken bakın:\n"))]
    for i, (c, yazi) in enumerate(v[3]):
        out.append((max(7.0, len(yazi) / 11.5), sahne(d, c, i, yazi), "\n".join(textwrap.wrap(yazi, 56))))
    out.append((5.0, [(0, daire(640, 270, 190, "none", 0, RENK[(no + 2) % 5])), (0, ikon("soru", 570, 90, 140)),
                      (0, tx(640, 330, "Şimdi konuşalım", 52, "#111", True))], "\n".join(textwrap.wrap(v[2], 56))))
    return out


if __name__ == "__main__":
    nolar = [int(a) for a in sys.argv[1:] if a.isdigit()] or sorted(DD)
    oniz = next((a for a in sys.argv[1:] if not a.isdigit()), None)
    for no in nolar:
        for c, _ in DD[no]["video"][3]:
            if isinstance(c, str) and not c.startswith("<") and c not in S:
                raise SystemExit(f"{no}: bilinmeyen simge {c}")
        uret(sahneler(no), os.path.join(A, f"dijital-{no}-video.mp4"), oniz and os.path.join(oniz, str(no)))
        print("tamam", no, flush=True)
