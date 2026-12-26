"""Derslerdeki blok programlarını sanal robotta çalıştırır (deneme.py, BLOK=1).

Blok yazısı mbot_data.py'deki gibi okunur, blok blok yorumlanır. Tanınmayan bir blok görülürse hata verir.
Gerçek mBlock'un yerini tutmaz: blokların sırasını, sayılarını ve koşullarını denetler."""
import math, os, re, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
import mbot_data as M
from dunya import Bitti

DOSYA = {}
for _n, _o in M.O.items():
    for _k in _o["kod"]:
        DOSYA["mbot", _k[1][:-4]], DOSYA["mbot2", _k[2][:-3]] = _k[3], _k[4]
RENK = {"kırmızı": "255,0,0", "yeşil": "0,255,0", "mavi": "0,0,255", "sarı": "255,255,0", "turuncu": "255,120,0", "beyaz": "255,255,255",
        "mor": "150,0,150", "koyu mavi": "0,0,20", "siyah: kapalı": "0,0,0"}
NOTA = {"C5": 523, "D5": 587, "E5": 659, "F5": 698, "G5": 784, "A5": 880}
YAN = {"L2": 2.2, "L1": 0.75, "R1": -0.75, "R2": -2.2}


class Dur(Exception): pass


def bol(s, ayrac):
    """Metni, parantez ve <> dışındaki ilk ayraçtan ikiye böler."""
    d = 0
    for i, c in enumerate(s):
        if d == 0 and s.startswith(ayrac, i): return s[:i], s[i + len(ayrac):]
        if c == "(" or (c == "<" and s[i + 1:i + 2] != " "): d += 1
        elif c == ")" or (c == ">" and s[i - 1:i] != " "): d -= 1
    return None


def soy(s, a="(", k=")"):
    s = s.strip()
    while s.startswith(a) and s.endswith(k):
        d = 0
        for i, c in enumerate(s):
            if c == a and not (a == "<" and s[i + 1:i + 2] == " "): d += 1
            elif c == k and not (k == ">" and s[i - 1:i] == " "): d -= 1
            if d == 0: break
        if i < len(s) - 1: break
        s = s[1:-1].strip()
    return s


def agac(satirlar):
    kok = []; yigin = [(-1, kok)]
    for tur, m, g in satirlar:
        while yigin[-1][0] >= g: yigin.pop()
        if m == "değilse": yeni = yigin[-1][1][-1][3]
        else:
            d = (tur, m, [], []); yigin[-1][1].append(d); yeni = d[2]
        yigin.append((g, yeni))
    return kok


class Kos:
    def __init__(s, robot, metin, D, ag):
        s.r, s.D, s.ag, s.v, s.bas, s.rota = robot, D, ag if ag is not None else {}, {}, 0.0, []
        s.betik, s.tanim = [], {}
        son = None
        for d in agac(M.blok(metin)):
            if d[0] in ("events", "myblocks"):
                son = []
                if d[0] == "events": s.betik.append((d[1], son))
                else: s.tanim[d[1].split(":", 1)[1].strip()] = son
            else: son.append(d)

    # ---- değerler
    def deger(s, m):
        m = soy(m); D = s.D
        if re.fullmatch(r"-?\d+(\.\d+)?", m): return float(m)
        for a, f in ((" + ", lambda x, y: x + y), (" - ", lambda x, y: x - y)):
            b = bol(m, a)
            if b: return f(s.deger(b[0]), s.deger(b[1]))
        if bol(m, " / ") or bol(m, " * "):
            p = re.split(r" ([*/]) (?![^(]*\))", m); x = s.deger(p[0])
            for i in range(1, len(p), 2): x = x * s.deger(p[i + 1]) if p[i] == "*" else x / s.deger(p[i + 1])
            return x
        k = re.fullmatch(r"\((.+)\) ile \((.+)\) arasında rastgele sayı", m)
        if k:
            a, b = k.groups(); f = "." in a + b
            return D.zar.uniform(float(a), float(b)) if f else float(D.zar.randint(int(a), int(b)))
        if m.endswith(" mutlak değeri"): return abs(s.deger(m[:-14]))
        if m.startswith("uzaklık"): D.ilerle(0.006); return float(D.uzaklik(400 if s.r == "mbot" else 300))
        if m == "çizgi sensörü port 2 değeri": D.ilerle(0.0004); return float((0 if D.goz_siyah(D.goz) else 2) + (0 if D.goz_siyah(-D.goz) else 1))
        if m == "çizgiden sapma, -100 ile 100": return float(D.sapma())
        if m == "ışık sensörü": D.ilerle(0.0004); return float(int(D.isik(D.t) * 10))
        if m == "ortam ışığı": D.ilerle(0.004); return float(int(D.isik(D.t)))
        if m == "zamanlayıcı": return D.t - s.bas
        if m == "rota uzunluğu": return float(len(s.rota))
        if m == "rotanın sira. öğesi": return s.rota[int(s.v["sira"]) - 1]
        if m == "hareket mesajının değeri": return s.ag["hareket"]
        if m == "gelen kızılötesi mesaj": D.ilerle(0.002); return "DANS" if D.dugme("mesaj") else ""
        return s.v.get(m, m)

    def kosul(s, m):
        m = soy(m, "<", ">"); D = s.D
        for a, f in ((" veya ", any), (" ve ", all)):
            b = bol(m, a)
            if b and b[0].startswith("<"): return f([s.kosul(b[0]), s.kosul(b[1])])
        if m.endswith(" değil"): return not s.kosul(m[:-6])
        for a, f in ((" = ", lambda x, y: x == y), (" < ", lambda x, y: x < y), (" > ", lambda x, y: x > y)):
            b = bol(m, a)
            if b: return f(s.deger(b[0]), s.deger(b[1]))
        D.ilerle(0.002)
        if m == "kart düğmesine basıldı mı?": return D.dugme("dugme")
        if m == "(A) düğmesi basılı mı?": return D.dugme("a")
        k = re.fullmatch(r"kumandada \((.)\) basılı mı\?", m)
        if k: return D.dugme({"↑": "up", "↓": "down", "←": "left", "→": "right"}[k[1]])
        k = re.fullmatch(r"kol \((\w+)\) itili mi\?", m)
        if k: return D.dugme({"yukarı": "up", "aşağı": "down", "sağa": "right", "sola": "left"}[k[1]])
        k = re.fullmatch(r"L1 ve R1 \(çizgi\) durumu \((\d\d)\) m[iı]\?", m)
        if k: return (D.goz_siyah(YAN["L1"]), D.goz_siyah(YAN["R1"])) == (k[1][0] == "1", k[1][1] == "1")
        if m == "L2 ve R2 aynı anda (çizgi) gördü mü?": return D.goz_siyah(YAN["L2"]) and D.goz_siyah(YAN["R2"])
        k = re.fullmatch(r"dört renkli sensör 1: \(herhangi\) göz \((\S+)\) gördü mü\?", m)
        if k:
            if k[1] == "çizgi": return any(D.goz_siyah(y) for y in YAN.values())
            return any(D.goz_renk(y) == {"kırmızı": "red", "mavi": "blue", "yeşil": "green"}[k[1]] for y in YAN.values())
        raise ValueError("koşul tanınmadı: " + m)

    # ---- bloklar
    def dizi(s, l):
        for d in l: s.yap(d)

    def isik(s, r):
        if getattr(s.D, "_isik", None) != r: s.D._isik = r; s.D.yaz("ışık: " + r)

    def yap(s, d):
        tur, m, ic, dg = d; D = s.D; D.ilerle(0.0005); e = lambda p: re.fullmatch(p, m); V = s.deger
        if tur == "cagir": return s.dizi(s.tanim[m])
        if tur == "control":
            if m == "sürekli tekrarla":
                while True: s.dizi(ic); D.ilerle(0.001)
            if m == "durdur (bu betiği)": raise Dur
            k = e(r"(.+) defa tekrarla")
            if k:
                for _ in range(int(V(k[1]))): s.dizi(ic)
                return
            k = e(r"(<.+>) olana kadar tekrarla")
            if k:
                while not s.kosul(k[1]): s.dizi(ic); D.ilerle(0.001)
                return
            k = e(r"(<.+>) olana kadar bekle")
            if k:
                while not s.kosul(k[1]): D.ilerle(0.005)
                return
            k = e(r"eğer (<.+>) ise")
            if k: return s.dizi(ic if s.kosul(k[1]) else dg)
            k = e(r"(\(.+\)) saniye bekle")
            if k: return D.ilerle(V(k[1]))
        if tur == "motion":
            if m in ("dur", "encoder motorları durdur (hepsi)"): D.sol = D.sag = 0; return
            P = lambda x: D.pwm(max(-255, min(255, x * 2.55)))
            k = e(r"(ileri git|geri git|sağa dön|sola dön), güç %(\(.+?\))(?:, süre (\(.+?\)) saniye)?")
            if k:
                a, b = {"ileri git": (1, 1), "geri git": (-1, -1), "sağa dön": (1, -1), "sola dön": (-1, 1)}[k[1]]; g = V(k[2])
                D.sol, D.sag = P(a * g), P(b * g)
                if k[3]: D.ilerle(V(k[3])); D.sol = D.sag = 0
                return
            k = e(r"sol teker %(\(.+?\)), sağ teker %(\(.+?\)) güçle dönsün")
            if k: D.sol, D.sag = P(V(k[1])), P(V(k[2])); return
            k = e(r"encoder motor EM1 %(\(.+?\)), EM2 %(\(.+?\)) güçle dönsün")
            if k: D.sol, D.sag = D.yuzde(V(k[1])), D.yuzde(-V(k[2])); return
            YON = {"ileri": (1, 1), "geri": (-1, -1), "sağa": (1, -1), "sola": (-1, 1)}
            k = e(r"\((\w+)\) (\(.+?\)) rpm hızla (?:(\(.+?\)) saniye )?(?:git|dön)")
            if k:
                g = D.rpm(V(k[2])); a, b = YON[k[1]]; D.sol, D.sag = a * g, b * g
                if k[3]: D.ilerle(V(k[3])); D.sol = D.sag = 0
                return
            g = D.rpm(50)
            k = e(r"\((\w+)\) (\(.+?\)) cm git, bitene kadar bekle")
            if k: a = YON[k[1]][0]; D.sol = D.sag = a * g; f, D.fark = D.fark, 0.0; D.ilerle(V(k[2]) / g); D.fark = f; D.sol = D.sag = 0; return
            k = e(r"\((\w+)\) (\(.+\))° dön, bitene kadar bekle")
            if k:
                a, b = YON[k[1]]; f, D.fark = D.fark, 0.0; D.sol, D.sag = a * g, b * g
                D.ilerle(math.radians(V(k[2])) / (g / D.iz_araligi)); D.fark = f; D.sol = D.sag = 0; return
        if tur == "looks":
            k = e(r"LED \(hepsi\) rengi \[(.+)\] olsun")
            if k: return s.isik(RENK[k[1]])
            if m == "LED'leri söndür (hepsi)": return s.isik("0,0,0")
            k = e(r"ekranın ortasına (\(.+\)) yaz")
            if k:
                y = V(k[1]); y = f"{y:.0f}" if isinstance(y, float) else y
                if getattr(D, "_ekran", None) != y: D._ekran = y; D.yaz("ekran: " + y)
                return
        if tur == "sound":
            k = e(r"(\(.+?\)) Hz sesi (\(.+?\)) saniye çal")
            if k: D.yaz(f"ses: {V(k[1]):.0f} Hz"); return D.ilerle(V(k[2]))
            k = e(r"\((\w+)\) notasını (\(.+?\)) vuruş çal")
            if k: D.yaz(f"ses: {NOTA[k[1]]} Hz" if k[1] in NOTA else f"nota: {k[1]}"); return D.ilerle(V(k[2]))
        if tur == "sensing":
            if m == "zamanlayıcıyı sıfırla": s.bas = D.t; return
            if m == "(DANS) mesajını kızılötesiyle gönder": return D.yaz("IR gönderdi")
            if m == "(hareket) mesajını (komut) değeriyle yerel ağda yayınla": s.ag["hareket"] = s.v["komut"]; return D.yaz(f"gönderdi: hareket={s.v['komut']}")
        if tur == "variables":
            k = e(r"\((\w+)\) öğesini rota listesine ekle")
            if k: return s.rota.append(k[1])
            if m == "rota listesini boşalt": return s.rota.clear()
            k = e(r"(\w+), (\(.+\)) (yap|değiştir|kadar değiştir)")
            if k: x = V(k[2]); s.v[k[1]] = x if k[3] == "yap" else s.v[k[1]] + x; return
        raise ValueError("blok tanınmadı: " + m)

    # ---- olaylar
    def calis(s):
        D = s.D
        def tek(l):
            try: s.dizi(l)
            except Dur: pass
        for ad, l in s.betik:
            if ad.endswith("başlayınca"): tek(l)
        OLAY = {"(A) düğmesine basılınca": "a", "(B) düğmesine basılınca": "b", "kol (yukarı) itilince": "up", "kol (aşağı) itilince": "down", "kol (sağa) itilince": "right", "kol (sola) itilince": "left"}
        l = [(OLAY[a], b) for a, b in s.betik if a in OLAY]
        while l:
            for tus, b in l:
                if D.dugme(tus):
                    while D.dugme(tus) and tus != "a": D.ilerle(0.01)
                    if tus == "a": D.ilerle(0.4)
                    tek(b)
            D.ilerle(0.01)


def calistir(robot, dosya, D, ag=None):
    k = Kos(robot, DOSYA[robot, dosya], D, ag)
    if any(a.startswith("yerel ağda") for a, _ in k.betik): return k       # olayı deneme.py tetikler
    try: k.calis(); D.yaz("program bitti")
    except Bitti: pass
    return k


def var(robot, dosya): return bool(DOSYA.get((robot, dosya)))
