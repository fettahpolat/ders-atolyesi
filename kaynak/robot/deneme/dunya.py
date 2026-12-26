"""Sanal robot: iki tekerli robotun düz zemindeki basit benzetimi (kaynak/robot/deneme).

Robot kodlarını gerçek robot olmadan çalıştırıp mantığını denemek içindir. Hızlar yaklaşık değerlerdir; gerçek robotun yerini
tutmaz (pil, zemin, kayma ve ses gecikmesi yoktur). Uzunluklar cm, zaman saniye, açı radyan (saat yönünün tersi artı)."""
import math, random

ADIM = 0.004


class Bitti(BaseException):
    """Deneme süresi doldu ya da deneme kodu durdurdu."""


class Dunya:
    def __init__(self, tur="mbot", sure=60, x=0, y=0, aci=0, engeller=(), siyah=None, renk=None, duvar=None, rakip=None,
                 olay=None, isik=None, tohum=1, fark=0.03):
        self.tur, self.sure, self.x, self.y, self.aci = tur, sure, x, y, aci
        self.t = 0.0
        self.sol = self.sag = 0.0          # teker hızı cm/sn
        self.engeller = list(engeller)      # (x, y, yarıçap)
        self.siyah = siyah or (lambda x, y: False)
        self.renk = renk or (lambda x, y: "white")
        self.duvar = duvar                  # (x0, y0, x1, y1) iç alan
        self.rakip = rakip
        self.olay = olay
        self.isik = isik or (lambda t: 70)
        self.basili = {}                    # düğme adı -> [(başla, bitir)]
        self.iz = [(0, x, y, aci)]
        self.carpma = self.surtme = 0        # önden çarpma, yandan sürtme
        self.kayit = []                     # (t, olay)
        self.fark = fark                    # sağ teker biraz yavaş: gerçek robot da tam eş değildir
        self.R = 6.5
        self.on = 7.0                       # sensörlerin tekerlere uzaklığı
        self.goz = 0.75 if tur == "mbot" else 0.75
        self.iz_araligi = 5.6 if tur == "mbot" else 5.7   # iki tekerin yarı aralığı
        self.zar = random.Random(tohum)

    def yaz(self, ne):
        self.kayit.append((round(self.t, 2), ne))

    def pwm(self, p):                      # mBot: -255..255 -> cm/sn; küçük değerde motor dönmez
        if abs(p) < 45: return 0.0
        return math.copysign(min(abs(p), 255) / 255 * 38, p)

    def yuzde(self, p):                    # mBot2: güç yüzdesi -> cm/sn
        if abs(p) < 6: return 0.0
        return math.copysign(min(abs(p), 100) / 100 * 60, p)

    def rpm(self, r):
        return max(-200, min(200, r)) / 60 * 20.4

    def ilerle(self, sn):
        bit = self.t + sn
        while self.t < bit - 1e-9:
            dt = min(ADIM, bit - self.t)
            v1, v2 = self.sol, self.sag * (1 - self.fark)
            v, w = (v1 + v2) / 2, (v2 - v1) / (2 * self.iz_araligi)
            nx, ny = self.x + v * math.cos(self.aci) * dt, self.y + v * math.sin(self.aci) * dt
            self.aci += w * dt
            e = self._carpar(nx, ny)
            if e:
                if self.t - getattr(self, "_son_temas", -9) > 0.5:          # yeni temas: önden mi, yandan sürtme mi?
                    on = (e[0] * math.cos(self.aci) + e[1] * math.sin(self.aci)) * (1 if v >= 0 else -1) > 0.75
                    self.carpma += on; self.surtme += not on; self.yaz("çarpma" if on else "sürtme")
                self._son_temas = self.t
                if e[2] is not None and e[2] is self.rakip:                                      # rakibi iter, yavaşlar
                    self.rakip[0] += e[0] * abs(v) * dt * 0.6; self.rakip[1] += e[1] * abs(v) * dt * 0.6
                    self.x += (nx - self.x) * 0.6; self.y += (ny - self.y) * 0.6
                else:                                                        # cisme dik gidemez, yanından kayar
                    i = max(0, (nx - self.x) * e[0] + (ny - self.y) * e[1])
                    self.x, self.y = nx - i * e[0], ny - i * e[1]
            else:
                self.x, self.y = nx, ny
            self.t += dt
            if self.t - self.iz[-1][0] >= 0.05: self.iz.append((self.t, self.x, self.y, self.aci))
            if self.olay: self.olay(self)
            if self.t >= self.sure: raise Bitti("süre")

    def _carpar(self, x, y):
        """Değdiği cismin yönü (birim) ve kendisi; değmiyorsa None."""
        for c in self.engeller + ([self.rakip] if self.rakip else []):
            u = math.hypot(c[0] - x, c[1] - y)
            if u < c[2] + self.R: return ((c[0] - x) / (u or 1), (c[1] - y) / (u or 1), c)
        if self.duvar:
            a, b, c, d = self.duvar
            if x < a + self.R: return (-1, 0, None)
            if x > c - self.R: return (1, 0, None)
            if y < b + self.R: return (0, -1, None)
            if y > d - self.R: return (0, 1, None)
        return None

    def uzaklik(self, yok):
        """Önündeki en yakın cisim; dar bir koni içinde üç ışın."""
        en = 1e9
        ox, oy = self.x + self.on * math.cos(self.aci), self.y + self.on * math.sin(self.aci)
        for s in (-0.22, -0.11, 0, 0.11, 0.22):
            a = self.aci + s; dx, dy = math.cos(a), math.sin(a)
            for ex, ey, er in self.engeller + ([tuple(self.rakip)] if self.rakip else []):
                fx, fy = ex - ox, ey - oy
                b = fx * dx + fy * dy; c = fx * fx + fy * fy - er * er; k = b * b - c
                if k >= 0:
                    u = b - math.sqrt(k)
                    if u > 0: en = min(en, u)
                    elif c < 0: en = 0
            if self.duvar and s in (-0.11, 0, 0.11):
                x0, y0, x1, y1 = self.duvar
                if dx: en = min(en, *(u for u in ((x0 - ox) / dx, (x1 - ox) / dx) if u > 0))
                if dy: en = min(en, *(u for u in ((y0 - oy) / dy, (y1 - oy) / dy) if u > 0))
        if en > yok: return yok
        return max(3.0, en + self.zar.uniform(-0.3, 0.3))

    def nokta(self, yan):
        """Sensör gözünün yeri: yan artı ise solda."""
        c, s = math.cos(self.aci), math.sin(self.aci)
        return self.x + self.on * c - yan * s, self.y + self.on * s + yan * c

    def goz_siyah(self, yan): return bool(self.siyah(*self.nokta(yan)))
    def goz_renk(self, yan): return self.renk(*self.nokta(yan))

    def sapma(self):
        """mBot2'nin çizgiden sapma değeri. Artı: sensör çizginin sağında (belge: -100 çizginin solunda)."""
        self.ilerle(0.002); top = n = 0
        for i in range(-30, 31):
            if self.siyah(*self.nokta(i / 10)): top += i / 10; n += 1
        if n: self._sapma = max(-100, min(100, top / n / 3 * 100))
        else: self._sapma = 100 if getattr(self, "_sapma", 0) > 0 else -100
        return int(self._sapma)

    def dugme(self, ad):
        return any(a <= self.t < b for a, b in self.basili.get(ad, ()))
