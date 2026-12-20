# -*- coding: utf-8 -*-
"""Sessiz, altyazılı kısa ders videosu üretici (Tasarım 13 ve sonrası).

Her sahne: üstte 1280x560 çizim alanı (SVG parçaları), altta koyu altyazı
şeridi. Parçalar sahne içinde verilen saniyede belirir. Kare kare çizmek
yerine her "durum" bir kez çizilir, ffmpeg süreleriyle birleştirir.

Gerekenler: cairosvg (pip), ffmpeg. Kullanım:
    from video_uret import uret, tx, kutu, cizgi, ok
    uret([ (7.5, [(0, parca), (2, parca2)], "Altyazı satırı 1\\nSatır 2"), ... ],
         "../assets/tasarim-13-video.mp4")
"""
import os, subprocess, tempfile, html

W, H, CIZIM = 1280, 720, 560
ZEMIN = "#fbfaf5"
FONT = "DejaVu Sans"


def tx(x, y, s, size=30, col="#111", b=False, anchor="middle"):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" fill="{col}"'
            f'{" font-weight=\"700\"" if b else ""} text-anchor="{anchor}">{html.escape(str(s))}</text>')


def kutu(x, y, w, h, col="#111", lw=6, fill="none", dash=None, rx=0):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" '
            f'stroke="{col}" stroke-width="{lw}"{d}/>')


def cizgi(x1, y1, x2, y2, col="#111", lw=6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{lw}"{d}/>'


def daire(cx, cy, r, col="#111", lw=6, fill="none"):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{col}" stroke-width="{lw}"/>'


def ok(x1, y1, x2, y2, col="#16a34a", lw=7):
    """Ucu üçgen olan düz ok."""
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    L = 18
    p1 = (x2 - L * math.cos(a) + 9 * math.sin(a), y2 - L * math.sin(a) - 9 * math.cos(a))
    p2 = (x2 - L * math.cos(a) - 9 * math.sin(a), y2 - L * math.sin(a) + 9 * math.cos(a))
    bx, by = x2 - L * 0.8 * math.cos(a), y2 - L * 0.8 * math.sin(a)
    return (cizgi(x1, y1, bx, by, col, lw) +
            f'<path d="M {x2} {y2} L {p1[0]:.1f} {p1[1]:.1f} L {p2[0]:.1f} {p2[1]:.1f} Z" fill="{col}"/>')


def kareli(x, y, w, h, adim=25, col="#d9d2c4"):
    s = [kutu(x, y, w, h, col, 2)]
    s += [cizgi(x + i, y, x + i, y + h, col, 2) for i in range(adim, w, adim)]
    s += [cizgi(x, y + j, x + w, y + j, col, 2) for j in range(adim, h, adim)]
    return "".join(s)


def baslik(ust, ana, alt="", col="#b45309"):
    s = tx(640, 210, ust, 34, "#7d746a") + tx(640, 285, ana, 58, "#111", True)
    if alt:
        s += tx(640, 350, alt, 30, "#16a34a", True)
    return s


def _svg(parcalar, altyazi):
    satir = [l for l in altyazi.split("\n") if l.strip()]
    y0 = CIZIM + 80 - (len(satir) - 1) * 21
    alt = "".join(tx(640, y0 + i * 44 + 11, l, 30, "#ffffff", True) for i, l in enumerate(satir))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<rect width="{W}" height="{H}" fill="{ZEMIN}"/>{"".join(parcalar)}'
            f'<rect x="0" y="{CIZIM}" width="{W}" height="{H - CIZIM}" fill="#1f1f1c"/>{alt}</svg>')


def uret(sahneler, cikti, onizleme=None):
    """sahneler: [(sure_sn, [(belirme_sn, svg_parcasi), ...], altyazi), ...]"""
    import cairosvg
    tmp = tempfile.mkdtemp(prefix="vid_")
    liste, n = [], 0
    for sure, parcalar, altyazi in sahneler:
        anlar = sorted({0.0} | {float(t) for t, _ in parcalar if t < sure})
        for i, t in enumerate(anlar):
            son = anlar[i + 1] if i + 1 < len(anlar) else sure
            gorunen = [p for tt, p in parcalar if tt <= t]
            png = os.path.join(tmp, f"k{n:04d}.png")
            cairosvg.svg2png(bytestring=_svg(gorunen, altyazi).encode("utf-8"), write_to=png)
            liste.append((png, son - t))
            n += 1
    with open(os.path.join(tmp, "liste.txt"), "w") as f:
        for png, d in liste:
            f.write(f"file '{png}'\nduration {d:.3f}\n")
        f.write(f"file '{liste[-1][0]}'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i",
                    os.path.join(tmp, "liste.txt"), "-vf", "fps=30,format=yuv420p",
                    "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-movflags", "+faststart",
                    cikti], check=True)
    if onizleme:
        # her sahnenin son durumundan bir kare: kontrol için
        os.makedirs(onizleme, exist_ok=True)
        k = 0
        for sure, parcalar, altyazi in sahneler:
            cairosvg.svg2png(bytestring=_svg([p for _, p in parcalar], altyazi).encode("utf-8"),
                             write_to=os.path.join(onizleme, f"sahne{k + 1}.png"))
            k += 1
    return cikti
