"""Karanlık mod (docs/MIMARI.md 6.81): aydınlık biçimlerden css/koyu.css üretir.

Kaynak css'lerde renk elle ikinci kez yazılmaz. Renk içeren her kural okunur, rengin işine (zemin, yazı, kenar) göre koyu karşılığı
hesaplanır ve başına html.koyu eklenir. Bütün renk kuralları yazılır ki kuralların kendi aralarındaki öncelik değişmesin.
Hesabın tutmadığı yerler kaynak/koyu_ek.css'te elle düzeltilir. Dosya yalnız karanlık modda ve ekranda yüklenir; aydınlık sayfa ve baskı etkilenmez."""
import colorsys, re

RENK = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b|var\(--[\w-]+(?:,[^()]*(?:\([^)]*\))?[^()]*)?\)")
YAZI = {"color", "caret-color", "text-decoration-color", "-webkit-text-fill-color"}
KENAR = re.compile(r"^(border|outline|column-rule|text-decoration)")
ZEMIN = {"background", "background-color", "background-image"}
# Kök değişkenlerin koyu hâli: satır içi biçimler (style="color:var(--mut)") de bunlarla döner
KOK = {"--paper": "#0d1520", "--card": "#162130", "--ink": "#e8eef6", "--ink2": "#c6d1df", "--mut": "#9fb0c4", "--muted": "#9fb0c4", "--line": "#2a394b", "--line2": "#3c4e64",
       "--acs": "#1b3048", "--yan": "#0a1a2d", "--koyu-zemin": "#31445b", "--marka-y": "#8cc0f5"}

def _hsl(r):
    r = r.lower()
    if r in ("white", "black"): r = "#fff" if r == "white" else "#000"
    if r[0] == "#":
        h = r[1:]
        if len(h) in (3, 4): h = "".join(c * 2 for c in h)
        v = [int(h[i:i + 2], 16) for i in range(0, len(h), 2)]; a = v[3] / 255 if len(v) > 3 else 1
    else:
        s = [x for x in re.split(r"[\s,/]+", r[r.index("(") + 1:-1].strip()) if x]
        if len(s) < 3 or "var" in r: return None
        v = [float(x) for x in s[:3]]; a = float(s[3].rstrip("%")) / (100 if s[3].endswith("%") else 1) if len(s) > 3 else 1
    H, L, S = colorsys.rgb_to_hls(*[x / 255 for x in v[:3]])
    return H, S, L, a

def _yaz(H, S, L, a):
    r = [round(x * 255) for x in colorsys.hls_to_rgb(H, L, S)]
    return "#%02x%02x%02x" % tuple(r) if a >= .999 else "rgba(%d,%d,%d,%s)" % (*r, ("%.3f" % a).rstrip("0").rstrip("."))

def acik_mi(r):
    """Zemin rengi koyuya çevrilecek kadar açık mı"""
    if r.startswith("var("): return bool(re.match(r"var\(--(paper|card|line2?|acs)\b", r))
    h = _hsl(r); return bool(h and h[2] >= .8)

def zemin(r):
    if r.startswith("var("):
        if re.match(r"var\(--ink2?\b", r): return "var(--koyu-zemin)"
        if r.startswith("var(--acs"): return "color-mix(in srgb,var(--ac) 24%,#162130)"  # --acs sayfada satır içi verilir, kökten değişmez
        return r
    h = _hsl(r)
    if not h or h[2] < .8 or h[3] < .6: return r   # koyu/canlı düğme zemini ve saydam parıltı kalır
    H, S, L, a = h
    if S < .08 or L > .995: return _yaz(212 / 360, .37, .137 + (1 - L) * .55, a)
    return _yaz(H, min(S, .42), .15 + (1 - L) * .55, a)

def yazi(r):
    if r.startswith("var("):
        m = re.match(r"var\(--(marka2?|ac)\b", r)
        if m: return "var(--marka-y)" if m.group(1) != "ac" else "color-mix(in srgb,var(--ac) 45%,#fff)"
        return "#7d91a9" if r.startswith("var(--line") else r
    h = _hsl(r)
    if not h or h[2] >= .72: return r
    H, S, L, a = h
    return _yaz(H, min(S, .75), max(.74, .92 - L * .45) if S > .15 else .93 - L * .45, max(a, .7) if a < 1 else 1)

def kenar(r):
    if r.startswith("var("): return "var(--marka-y)" if re.match(r"var\(--marka2?\b", r) else "var(--line2)" if re.match(r"var\(--ink2?\b", r) else r
    h = _hsl(r)
    if not h: return r
    H, S, L, a = h
    if L >= .7: return _yaz(H if S > .1 else 212 / 360, min(S, .4) if S > .1 else .28, .24 + (1 - L) * .6, a)
    return _yaz(H, min(S, .7), max(L, .55), a)

def bildirimler(g):
    """Noktalı virgülle ayrılmış bildirimler; url() ve tırnak içi bölünmez"""
    c, d, t, b = [], 0, "", ""
    for x in g:
        if t:
            b += x
            if x == t: t = ""
            continue
        if x in "\"'": t = x
        elif x == "(": d += 1
        elif x == ")": d -= 1
        if x == ";" and d == 0: c.append(b); b = ""
        else: b += x
    return c + [b]

def govde(g):
    B = []
    for x in bildirimler(g):
        if ":" not in x: continue
        a, v = x.split(":", 1); B.append((a.strip(), v.strip()))
    # Kuralın kendi zemini canlı ya da koyu kalıyorsa yazısı da kalır (sarı düğmede koyu yazı)
    zem = [v for a, v in B if a in ZEMIN and "url(" not in v]
    renk = [r for v in zem for r in RENK.findall(v)]
    kalir = bool(renk) and not acik_mi(renk[0]) and not re.match(r"var\(--ink", renk[0]) and (_hsl(renk[0]) or (0, 0, 0, 1))[3] >= .6
    S = []
    for a, v in B:
        if a in ZEMIN:
            if "url(" in v: continue
            f = zemin
        elif a in YAZI: f = (lambda r: r) if kalir else yazi
        elif KENAR.match(a): f = kenar
        elif a in ("fill", "stroke") and "var(" not in v: continue
        elif a.startswith("--") and a not in KOK and RENK.search(v) and not v.startswith("url"): f = zemin if (_hsl(v) or (0, 0, 0))[2] >= .8 else (lambda r: r)
        else: continue
        if not RENK.search(v) and not re.search(r"\b(none|transparent|inherit|currentColor|0)\b", v): continue
        y = RENK.sub(lambda m: f(m.group(0)), v)
        S.append(f"{a}:{y}")
    return ";".join(S)

def secici(s):
    c, d, b = [], 0, ""
    for x in s:
        if x in "([": d += 1
        elif x in ")]": d -= 1
        if x == "," and d == 0: c.append(b); b = ""
        else: b += x
    o = []
    for x in c + [b]:
        x = " ".join(x.split())
        if not x: continue
        if x.startswith(":root"): x = "html" + x[5:]
        if re.match(r"html(?![\w-])", x): o.append("html.koyu" + x[4:])
        else: o.append("html.koyu " + x)
    return ",".join(o)

def cevir(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    cik, i, n = [], 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0: break
        bas = css[i:j].strip().split(";")[-1].strip()
        d, k, t = 1, j + 1, ""
        while k < n and d:
            x = css[k]
            if t: t = "" if x == t else t
            elif x in "\"'": t = x
            elif x == "{": d += 1
            elif x == "}": d -= 1
            k += 1
        ic = css[j + 1:k - 1]; i = k
        if bas.startswith("@"):
            if re.match(r"@media(?!.*\bprint\b)|@supports|@container", bas):
                y = cevir(ic)
                if y: cik.append(f"{bas}{{{y}}}")
            continue   # @media print, @keyframes, @font-face, @page
        y = govde(ic)
        if y: cik.append(f"{secici(bas)}{{{y}}}")
    return "\n".join(cik)

def uret(parcalar, ek):
    kok = "html.koyu{color-scheme:dark;" + ";".join(f"{a}:{v}" for a, v in KOK.items()) + "}"
    # Kök kuralı en sonda: site.css'in :root'undan gelen satırları geçer
    return "/* kaynak/koyu.py üretir; elle değiştirme. Düzeltme: kaynak/koyu_ek.css */\n" + "\n".join(cevir(p) for p in parcalar) + "\n" + kok + "\n" + ek.strip() + "\n"
