"""Bütün robot kodlarını sanal robotta çalıştırır ve beklenen davranışı denetler.

Kullanım: python3 deneme.py [oturum no], blok programları için BLOK=1 python3 deneme.py,
indirilen .mblock dosyalarının ürettiği kod için BLOK=2 python3 deneme.py      (g++ gerekir; sonuç satır satır yazılır, hata varsa çıkış kodu 1)
Gerçek robotta denemenin yerini tutmaz: mantık, yazım ve işlev adlarını denetler."""
import math, os, sys
from dunya import Dunya
import cyberpi_sahte, mbot_calistir

BLOK = int(os.environ.get("BLOK") or 0)     # 1: derslerdeki blok programları (bloklar.py), 2: gerçek mBlock'un o bloklardan ürettiği kod (mblock_kodu.py)
if BLOK == 1: import bloklar
if BLOK == 2: import mblock_kodu

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SONUC, IZLER = [], {}


def kos(robot, dosya, **k):
    bas = k.pop("basili", None)
    ag = k.pop("ag", None)
    D = Dunya(robot, **k)
    D.basili = bas or {"dugme" if robot == "mbot" else "a": [(0.5, 0.8)]}
    if BLOK == 2: D.cy = mblock_kodu.calistir(robot, dosya, D, ag)
    elif BLOK and bloklar.var(robot, dosya): D.blok = bloklar.calistir(robot, dosya, D, ag)
    elif robot == "mbot": mbot_calistir.calistir(os.path.join(KOK, "mbot", dosya + ".ino"), D)
    else: D.cy = cyberpi_sahte.calistir(os.path.join(KOK, "mbot2", dosya + ".py"), D, ag)
    IZLER[robot, dosya] = D
    return D


def olmali(ad, kosul, bilgi=""):
    SONUC.append((bool(kosul), ad, bilgi)); print(("TAMAM " if kosul else "KALDI ") + ad + (f"  [{bilgi}]" if bilgi else ""), flush=True)


def var(D, *ler):
    """Kayıtta bu olaylar bu sırayla geçiyor mu?"""
    i = 0
    for _, ne in D.kayit:
        if i < len(ler) and ne.startswith(ler[i]): i += 1
    return i == len(ler)


uz = lambda a, b: math.hypot(a[1] - b[1], a[2] - b[2])
derece = lambda D: math.degrees(D.aci)


# ---------------------------------------------------------------- pistler
def halka(x, y):                                  # yuvarlatılmış dikdörtgen çizgi yolu, 2 cm kalın
    a, b, r = 60, 35, 20
    qx, qy = abs(x) - (a - r), abs(y) - (b - r)
    d = math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r
    return abs(d) < 1.05


def halka_ilerleme(D):
    top, son = 0, None
    for _, x, y, _ in D.iz:
        a = math.atan2(y, x)
        if son is not None:
            f = (a - son + math.pi) % (2 * math.pi) - math.pi
            top += f
        son = a
    return abs(top) / (2 * math.pi)


def yol(x, y):                                    # kıvrımlı yol: x 0'dan 220'ye
    return 0 <= x <= 220 and abs(y - 14 * math.sin(x / 26)) < 1.15


def halka_durak(x, y):                            # halkanın düz kenarlarında, yolu dik kesen üç durak şeridi
    return halka(x, y) or (abs(x - 30) < 1 and abs(y + 35) < 5) or (abs(x - 60) < 5 and abs(y) < 1) or (abs(x + 20) < 1 and abs(y - 35) < 5)


def cember(r, kal=2.5):                           # siyah sınır çizgisi
    return lambda x, y: r - kal < math.hypot(x, y) < r


def cerceve(a, b, kal=2.5):
    return lambda x, y: (abs(x) < a and abs(y) < b) and not (abs(x) < a - kal and abs(y) < b - kal)


# ---------------------------------------------------------------- denemeler
def d01():
    for r in ("mbot", "mbot2"):
        D = kos(r, "01", sure=12, basili={"x": []}, engeller=[], olay=lambda d: d.engeller.__setitem__(slice(None), [(d.x + 14, d.y, 3)] if 7 < d.t < 9 else []))
        k = [ne for _, ne in D.kayit if ne.startswith("ışık")]
        olmali(f"01 {r}: üç renk, iki ses, el yaklaşınca renk değişir", len(k) >= 5 and var(D, "ses: 523", "ses: 784"), " ".join(k[:6]))


def d02():
    for r in ("mbot", "mbot2"):
        D = kos(r, "02", sure=4)
        olmali(f"02 {r}: yeşil, ses, söner", var(D, "ışık: 0", "ses: 700", "ışık: 0,0,0"))


def d03():
    for r in ("mbot", "mbot2"):
        D = kos(r, "03", sure=12, fark=0)
        en = max(i[1] for i in D.iz)
        olmali(f"03 {r}: ileri gider, başa döner", 25 < en < 55 and abs(D.x) < 1.5, f"en ileri {en:.0f} cm, bitiş {D.x:.1f} cm")


def d04():
    for r in ("mbot", "mbot2"):
        D = kos(r, "04", sure=30, fark=0)
        olmali(f"04 {r}: kare çizip başa döner", math.hypot(D.x, D.y) < 6 and abs(abs(derece(D)) - 360) < 15, f"sapma {math.hypot(D.x, D.y):.1f} cm, dönüş {derece(D):.0f}°")


def d05():
    for r in ("mbot", "mbot2"):
        D = kos(r, "05", sure=14)
        dur = [i for i in D.iz if 1.2 < i[0] < 3.8]
        olmali(f"05 {r}: kırmızıda durur, yeşilde gider", uz(dur[0], dur[-1]) < 0.1 and D.x > 15, f"{D.x:.0f} cm")


def d06():
    for r in ("mbot", "mbot2"):
        D = kos(r, "06", sure=12)
        olmali(f"06 {r}: geri sayar, çalar, sonda durur", D.sol == 0 and D.sag == 0 and var(D, *["ses: 440"] * 3, "ses: 880"), f"{len([1 for _, n in D.kayit if n[:4] in ('ses:', 'nota')])} ses")


def d07():
    for r in ("mbot", "mbot2"):
        D = kos(r, "07", sure=9, isik=lambda t: 20 if 3 < t < 6 else 70)
        ac = [t for t, n in D.kayit if n.startswith("ışık") and "0,0,0" not in n]
        olmali(f"07 {r}: karanlıkta yanar, aydınlıkta söner", len(ac) == 1 and 3 <= ac[0] < 3.3 and var(D, "ışık: 150" if r == "mbot" and not BLOK else "ışık: 255", "ışık: 0,0,0"))


def d08():
    for r in ("mbot", "mbot2"):
        d = "dugme" if r == "mbot" else "a"
        D = kos(r, "08", sure=12, basili={d: [(2, 2.4), (5, 5.4), (8, 8.4)]})
        s = [n for _, n in D.kayit if n.startswith("ışık")]
        olmali(f"08 {r}: her basışta bir mod, sonra başa", len(s) >= 4 and s[0] == s[-1], " > ".join(dict.fromkeys(s)))


def d09():
    for r in ("mbot", "mbot2"):
        D = kos(r, "09", sure=12, olay=lambda d: d.engeller.__setitem__(slice(None), [(10 + max(5, 60 - 5 * d.t) + 3, 0, 3)]))
        bip = [t for t, n in D.kayit if n == "ses: 1000 Hz"]
        olmali(f"09 {r}: yaklaştıkça bip sıklaşır", bip and bip[1] - bip[0] > 0.35 and bip[-1] - bip[-2] < 0.3, f"ilk ara {bip[1] - bip[0]:.2f} sn, son ara {bip[-1] - bip[-2]:.2f} sn")


ODA = dict(duvar=(-100, -75, 100, 75), engeller=[(45, 30, 9), (-50, -30, 9), (10, -45, 9)])


def _gezer(no, ad=None, sure=90, **k):
    for r in ("mbot", "mbot2"):
        top = yan = 0; kap = set()
        for t in range(4):
            D = kos(r, no, sure=sure, tohum=t, **{**ODA, **k})
            top += D.carpma; yan += D.surtme; kap |= {(int(x // 25), int(y // 25)) for _, x, y, _ in D.iz}
        olmali(f"{no} {r}: {ad}", top <= 2 and len(kap) > 12, f"4 × {sure} sn, önden {top} çarpma, yandan {yan} sürtme, {len(kap)} bölge gezdi")


def d10(): _gezer("10", "engelden kaçarak gezer")


def d11():
    for r in ("mbot", "mbot2"):
        def el(d): d.engeller[:] = [(26 + 4 * d.t if d.t < 6 else 50 - 5 * (d.t - 6) if d.t < 10 else 30, 0, 4)]
        D = kos(r, "11", sure=14, olay=el, engeller=[(26, 0, 4)])
        son = 30 - 4 - D.x - 7
        olmali(f"11 {r}: uzaklaşanı izler, yaklaşınca kaçar", D.carpma == 0 and 9 < son < 22 and max(i[1] for i in D.iz) > 8, f"son uzaklık {son:.0f} cm")


def _sinir(no, s, r, D, a, b): return max(max(abs(i[1]) - a for i in D.iz), max(abs(i[2]) - b for i in D.iz))


def d12():
    for r in ("mbot", "mbot2"):
        en = -99
        for t in range(4):
            D = kos(r, "12", sure=60, siyah=cerceve(60, 45), tohum=t, aci=0.4 * t); en = max(en, _sinir("12", 0, r, D, 60, 45))
        olmali(f"12 {r}: çizginin içinde kalır", en < 0, f"4 × 60 sn, robotun ortası çizgiye en çok {-en:.0f} cm yaklaştı")


def d13():
    for no, kat in (("13", 1), ("20b", 1)):
        for r in ("mbot", "mbot2"):
            D = kos(r, no, sure=60, siyah=halka, x=0, y=-34, aci=0.05)
            tur = halka_ilerleme(D)
            sap = max(abs(_halka_uz(x + 7 * math.cos(a), y + 7 * math.sin(a))) for _, x, y, a in D.iz)
            olmali(f"{no} {r}: çizgiyi izler", tur > 1.5 and sap < 9, f"60 sn'de {tur:.1f} tur, en çok {sap:.1f} cm saptı")


def _halka_uz(x, y):
    a, b, r = 60, 35, 20
    qx, qy = abs(x) - (a - r), abs(y) - (b - r)
    return math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r


def d14():
    for adet, don in ((1, -90), (2, 90), (3, 0)):
        D = kos("mbot", "14", sure=12, siyah=lambda x, y: any(20 + 5 * i < x < 22 + 5 * i for i in range(adet)), fark=0)
        bip = len([1 for _, n in D.kayit if n == "ses: 700 Hz"])
        olmali(f"14 mbot: {adet} şerit", bip == adet and abs(derece(D) - don) < 12, f"{bip} bip, {derece(D):.0f}° döndü")
    renk = lambda x, y: "red" if 25 < x < 31 and abs(y) < 4 else "blue" if 50 < x < 56 and abs(y) < 4 else "green" if y < -30 else "white"
    D = kos("mbot2", "14", sure=30, renk=renk, fark=0)
    olmali("14 mbot2: kırmızı, mavi, yeşil", var(D, "ekran: DUR", *([] if BLOK else ["ekran: YOL", "ekran: SAG"]), "ekran: BITTI") and D.y < -18, f"{D.t:.0f} sn")


def d15():
    def kutu(d): d.engeller[:] = [(100, 14 * math.sin(100 / 26), 4)] if d.t < 25 else []
    D = kos("mbot", "15", sure=60, siyah=yol, x=2, aci=0.4, olay=kutu, engeller=[(1, 1, 1)][:0])
    olmali("15 mbot: kutuda bekler, yol bitince teslim eder", var(D, "ses: 880", "ses: 523", "ses: 784") and D.x > 205 and D.carpma == 0, f"{D.x:.0f} cm")
    D = kos("mbot2", "15", sure=80, siyah=halka_durak, y=-34, aci=0.05, olay=lambda q: q.engeller.__setitem__(slice(None), [(15, 35, 4)] if q.t < 35 else []))
    olmali("15 mbot2: kutuda bekler, üç durakta durur", var(D, *[f"ekran: {'' if BLOK else 'Durak '}{n}" if n < 4 else "ekran: Yol kapali" for n in (1, 2, 4, 3)], "ekran: Teslim") and D.carpma == 0, " > ".join(n[7:] for _, n in D.kayit if n.startswith("ekran")))


def d16():
    D = kos("mbot", "16", sure=8, basili={"up": [(1, 3)], "right": [(3.5, 3.9)], "a": [(5, 5.3)]}, fark=0)
    olmali("16 mbot: tuşla gider, bırakınca durur", D.x > 30 and derece(D) < -40 and (BLOK or var(D, "ses: 600")) and D.sol == 0, f"{D.x:.0f} cm, {derece(D):.0f}°")
    D = kos("mbot2", "16", sure=25, basili={"up": [(1, 1.4), (2, 2.4)], "right": [(3, 3.4)], "down": [(4, 4.4)], "a": [(5, 5.3)]}, fark=0)
    olmali("16 mbot2: rotayı kaydeder ve yürütür", abs(D.x - 40) < 2 and abs(D.y - 20) < 2 and var(D, "ekran: 4" if BLOK else "ekran: 4 adim"), f"x {D.x:.0f}, y {D.y:.0f}")


def d17():
    D = kos("mbot", "17a", sure=3); olmali("17 mbot verici: düğmede mesaj gider", var(D, "IR gönderdi"))
    D = kos("mbot", "17b", sure=6, basili={"mesaj": [(1, 1.004)]})
    olmali("17 mbot alıcı: mesaj gelince dans eder, durur", len(D.iz) > 5 and D.sol == 0 and var(D, "ışık: 150,0,150" if BLOK else "ışık: 100,0,100", "ışık: 0,0,0"))
    ag = {}
    D = kos("mbot2", "17a", sure=5, ag=ag, basili={"up": [(1, 2)], "right": [(3, 3.5)]})
    g = [n.split("=")[1] for _, n in D.kayit if n.startswith("gönderdi")]
    olmali("17 mbot2 kumanda: komut yalnız değişince gider", g == ["ileri", "dur", "sag", "dur"], str(g))
    D = kos("mbot2", "17b", sure=30, ag=ag)
    if BLOK == 2: gelen = D.cy._gelen
    elif BLOK: gelen = lambda: D.blok.dizi(D.blok.betik[0][1])
    else: D.cy._olay["start"](); gelen = D.cy._olay["hareket"]
    for k, s in (("ileri", 1), ("dur", .2), ("sag", .5), ("dur", .2)): ag["hareket"] = k; gelen(); D.ilerle(s)
    olmali("17 mbot2 robot: gelen komutu yapar", D.x > 12 and derece(D) < -30 and D.sol == 0, f"{D.x:.0f} cm, {derece(D):.0f}°")


def d18():
    for r in ("mbot", "mbot2"):
        D = kos(r, "18", sure=6)
        if BLOK:
            olmali(f"18 {r}: dans eder, sonra durur", D.sol == 0 and max(i[1] for i in D.iz) > 5 and len({round(i[3], 1) for i in D.iz}) > 10); continue
        s = [n for _, n in D.kayit if n.startswith("ışık")]
        olmali(f"18 {r}: beş adım, sonra durur", len(s) == 6 and s[-1].endswith("0,0,0") and D.sol == 0, f"{len(s) - 1} adım")


def d19():
    _gezer("19", "devriye gezer")
    for r in ("mbot", "mbot2"):
        t = [a for a, n in IZLER[r, "19"].kayit if n.startswith("ışık")]; f = [b - a for a, b in zip(t, t[1:])]
        olmali(f"19 {r}: ışık gecikmeden yanıp söner", max(f) < 0.35, f"en uzun ara {max(f):.2f} sn")


def d20():
    for r in ("mbot", "mbot2"):
        uzk = []
        def el(d):
            d.engeller[:] = [(40 + 25 * math.sin(d.t / 2.5), 0, 4)]
            if d.t > 4: uzk.append(d.engeller[0][0] - 4 - d.x - 7)
        D = kos(r, "20a", sure=25, olay=el, engeller=[(40, 0, 4)])
        olmali(f"20a {r}: aradaki 20 cm'yi korur", D.carpma == 0 and min(uzk) > 12 and max(uzk) < 30, f"uzaklık {min(uzk):.0f}-{max(uzk):.0f} cm arasında kaldı")


def d21():
    for r in ("mbot", "mbot2"):
        d = "dugme" if r == "mbot" else "a"
        D = kos(r, "21", sure=30, basili={d: [(1, 1.3), (26, 27.6 if BLOK else 26.4)]}, olay=lambda q: q.engeller.__setitem__(slice(None), [(q.x + 25 * math.cos(q.aci), q.y + 25 * math.sin(q.aci), 4)] if 12 < q.t < 14 else q.engeller[:] if 14 <= q.t < 16 else []))
        olmali(f"21 {r}: bekler, gezer, alarm verir, gezmeye döner, durur", var(D, "ışık: 0", ("ışık: 255,120" if BLOK else "ışık: 60,30") if r == "mbot" else "ekran: DONUS", "ses: 900") and D.sol == 0 and max(i[0] for i in D.iz if i[1] != D.x) > 16 and D.carpma == 0, f"{len([1 for _, n in D.kayit if n == 'ses: 900 Hz'])} alarm sesi")


def d22():
    for r in ("mbot", "mbot2"):
        D = kos(r, "22", sure=14, engeller=[(80, 0, 5)], fark=0)
        ara = 75 - D.x - 7
        olmali(f"22 {r}: başlar, engelde durur", D.carpma == 0 and 12 < ara < 21, f"engele {ara:.0f} cm")
        d = "dugme" if r == "mbot" else "a"
        D = kos(r, "22", sure=8, basili={d: [(1, 1.3), (4, 4.3)]})
        olmali(f"22 {r}: ikinci basışta durur", D.sol == 0 and D.iz[-1][1] < 60 and D.x > 10)


def d23():
    for r in ("mbot", "mbot2"):
        en, kap, carp, yan = -99, set(), 0, 0
        for t in range(4):
            D = kos(r, "23", sure=66, siyah=cerceve(75, 55, 4), engeller=[(30, 20, 6), (-35, -20, 6)], tohum=t)
            en = max(en, _sinir("23", 0, r, D, 75, 55)); carp += D.carpma; yan += D.surtme
            kap |= {(int(x // 15), int(y // 15)) for _, x, y, _ in D.iz}
        olmali(f"23 {r}: alanda kalır, eşyaya çarpmaz, sürede biter", en < 0 and carp <= 2 and len(kap) > 25 and D.sol == 0, f"4 deneme, önden {carp} çarpma, yandan {yan} sürtme, alanın {len(kap)} karesini gezdi")


def d24():
    for r in ("mbot", "mbot2"):
        en, it = -99, 0
        for t in range(4):
            a = 1.5 * t
            D = kos(r, "24", sure=30, siyah=cember(50, 3), rakip=[25 * math.cos(a), 25 * math.sin(a), 6], tohum=t)
            en = max(en, max(math.hypot(i[1], i[2]) for i in D.iz) - 50); it += math.hypot(*D.rakip[:2]) > 46
        olmali(f"24 {r}: ringde kalır, rakibi iter", en < 3 and it >= 3, f"4 maçın {it} tanesinde rakibi sınıra itti; robotun ortası çizgiyi {en:.0f} cm geçti")


if __name__ == "__main__":
    ist = sys.argv[1:] or [f"{i:02d}" for i in range(1, 25)]
    for i in ist:
        try: globals()["d" + i]()
        except Exception as e: olmali(f"{i} çalıştı", False, f"{type(e).__name__}: {e}")
    kaldi = [s for s in SONUC if not s[0]]
    print(f"\n{len(SONUC)} denetim, {len(kaldi)} kaldı")
    sys.exit(1 if kaldi else 0)
