# -*- coding: utf-8 -*-
"""Gerçek mBlock'tan alınan ham blok görüntülerini sade SVG dosyalarına çevirir (uret.sh çağırır; docs/MIMARI.md 6.53).

Çıktı: mblock/blok/<robot>-<no>.svg ve robot/mblock/<robot>.json (yazının özeti, blok sayısı, ölçü, mBlock'un ürettiği kod)."""
import base64, json, os, re, sys
import xml.etree.ElementTree as ET

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SVG, XL = "{http://www.w3.org/2000/svg}", "{http://www.w3.org/1999/xlink}"
ARA, EN = 36, 1150  # betikler arası boşluk, yan yana dizme sınırı
TUT = {"d", "fill", "stroke", "transform", "x", "y", "width", "height", "rx", "ry", "textLength", "x1", "x2", "y1", "y2", "stroke-linecap"}
YAZI = "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif"


def say(m):
    return re.sub(r"-?\d+\.\d{2,}", lambda k: f"{float(k[0]):.1f}".removesuffix(".0"), m)


def yaz(e, simge):
    ad = e.tag.replace(SVG, "")
    if "visibility: hidden" in e.get("style", "") or e.get("d") == "": return ""
    if ad == "image":
        no = simge.setdefault(e.get(XL + "href"), len(simge))
        return f'<use href="#s{no}" width="{e.get("width").removesuffix("px")}" height="{e.get("height").removesuffix("px")}"' + (f' transform="{say(e.get("transform"))}"' if e.get("transform") else "") + "/>"
    if ad not in ("g", "path", "text", "rect", "line"): raise SystemExit("tanınmayan parça: " + ad)
    oz = "".join(f' {k}="{say(v)}"' for k, v in e.attrib.items() if k in TUT and v and not (ad == "text" and k == "fill" and v == "rgb(255, 255, 255)"))
    if ad == "text":
        if not (e.text or "").strip(): return ""
        return f'<text{oz}{" lengthAdjust=" + chr(34) + "spacingAndGlyphs" + chr(34) if e.get("textLength") else ""}>{e.text.replace("&", "&amp;").replace("<", "&lt;")}</text>'
    ic = "".join(yaz(c, simge) for c in e)
    if ad == "g": return f"<g{oz}>{ic}</g>" if ic else ""
    return f"<{ad}{oz}/>"


def sembol(no, metin):
    veri = base64.b64encode(re.sub(r"<!--.*?-->|<\?xml.*?\?>", "", metin, flags=re.S).strip().encode()).decode()
    return f'<symbol id="s{no}" viewBox="0 0 10 10" preserveAspectRatio="none"><image width="10" height="10" href="data:image/svg+xml;base64,{veri}"/></symbol>'


def sayfa(betik, simgeler):
    simge, x, y, satir, en, ic = {}, 0, 0, 0, 0, ""
    for b in betik:
        bx, by, w, h = b["bb"]
        if x and x + w > EN: x, y, satir = 0, y + satir + ARA, 0
        g = ET.fromstring(b["s"]); g.attrib.pop("transform", None)
        ic += f'<g transform="translate({x - bx + 2:.0f},{y - by + 2:.0f})">{yaz(g, simge)}</g>'
        satir = max(satir, h); x += w + ARA; en = max(en, x - ARA)
    en, boy = round(en + 4), round(y + satir + 4)
    return en, boy, (f'<svg xmlns="http://www.w3.org/2000/svg" width="{en}" height="{boy}" viewBox="0 0 {en} {boy}" fill="#fff">'
                     f'<style>text{{font:500 17.33px {YAZI};text-anchor:middle;dominant-baseline:middle}}</style>'
                     f'<defs>{"".join(sembol(n, simgeler[u]) for u, n in simge.items())}</defs>{ic}</svg>')


if __name__ == "__main__":
    os.makedirs(os.path.join(KOK, "mblock", "blok"), exist_ok=True)
    for robot in ("mbot", "mbot2"):
        with open(f"{sys.argv[1]}.{robot}", encoding="utf-8") as f: ham = json.load(f)
        out = {}
        for no, p in ham["program"].items():
            en, boy, s = sayfa(p["svg"], ham["simge"])
            with open(os.path.join(KOK, "mblock", "blok", f"{robot}-{no}.svg"), "w", encoding="utf-8") as f: f.write(s)
            out[no] = {"ozet": p["ozet"], "n": p["n"], "en": en, "boy": boy, "kod": p["kod"]}
        with open(os.path.join(KOK, "kaynak", "robot", "mblock", robot + ".json"), "w", encoding="utf-8") as f: json.dump(out, f, ensure_ascii=False, indent=0)
        print(robot, len(out), "görüntü")
