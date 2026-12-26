"""CyberPi'nin belgelenmiş Python işlevlerinin sanal karşılığı. Belgede olmayan bir ad kullanılırsa hata verir.

İşlev adları ve değer aralıkları Makeblock'un yayımladığı belgelerden: CyberPi, mBot2 ve mBuild Python sayfaları."""
import math, sys, types


def _aralik(ad, v, a, b):
    if not (isinstance(v, (int, float)) and a <= v <= b): raise ValueError(f"{ad}: {v!r} aralık dışı ({a}..{b})")


def kur(D, ag=None):
    cy = types.ModuleType("cyberpi")
    ns = types.SimpleNamespace
    GECIKME = 0.004

    def isle(sn=GECIKME): D.ilerle(sn)

    # ---- mBot2 şasi
    def sur(sol, sag): D.sol, D.sag = sol, sag
    def rpmsur(a, b, t):
        sur(D.rpm(a), D.rpm(b)); isle()
        if t not in ("null", None):
            assert t >= 0; isle(t); sur(0, 0)
    def forward(speed=50, t="null"): _aralik("hız", speed, -200, 200); rpmsur(speed, speed, t)
    def backward(speed=50, t="null"): _aralik("hız", speed, -200, 200); rpmsur(-speed, -speed, t)
    def turn_left(speed=50, t="null"): _aralik("hız", speed, -200, 200); rpmsur(-speed, speed, t)
    def turn_right(speed=50, t="null"): _aralik("hız", speed, -200, 200); rpmsur(speed, -speed, t)
    def straight(distance, speed=50):
        _aralik("hız", speed, 0, 200); v = math.copysign(D.rpm(speed), distance)
        f, D.fark = D.fark, 0.0; sur(v, v); isle(abs(distance / v)); sur(0, 0); D.fark = f
    def turn(angle, speed=50):
        _aralik("hız", speed, -200, 200); v = D.rpm(abs(speed)); w = v / D.iz_araligi; s = 1 if angle > 0 else -1
        f, D.fark = D.fark, 0.0; sur(s * v, -s * v); isle(abs(math.radians(angle)) / w * 1.0); sur(0, 0); D.fark = f
    def drive_power(a, b): _aralik("güç", a, -100, 100); _aralik("güç", b, -100, 100); sur(D.yuzde(a), D.yuzde(-b)); isle()
    def EM_stop(port="all"): assert port in ("all", "em1", "em2", "EM1", "EM2", 1, 2); sur(0, 0); isle()
    cy.mbot2 = ns(forward=forward, backward=backward, turn_left=turn_left, turn_right=turn_right, straight=straight, turn=turn,
                  drive_power=drive_power, EM_stop=EM_stop)

    # ---- sensörler
    def get(index=1): isle(); return round(D.uzaklik(300), 1)
    cy.ultrasonic2 = ns(get=get)
    YAN = {"L2": 2.2, "L1": 0.75, "R1": -0.75, "R2": -2.2}
    def _ch(ch): return list(YAN) if ch == "any" else [{1: "R2", 2: "R1", 3: "L1", 4: "L2"}.get(ch) or str(ch).upper()]
    def is_line(ch, index=1): isle(0.002); return any(D.goz_siyah(YAN[c]) for c in _ch(ch))
    def is_color(color="white", ch="any", index=1):
        assert color in ("red", "yellow", "green", "cyan", "blue", "purple", "white", "black"); isle(0.002)
        return any(D.goz_renk(YAN[c]) == color for c in _ch(ch))
    D.son_sapma = 0
    def get_offset_track(index=1):
        """Artı: sensör çizginin sağında (belge: -100 çizginin solunda)."""
        isle(0.002); top = n = 0
        for i in range(-30, 31):
            yan = i / 10
            if D.siyah(*D.nokta(yan)): top += yan; n += 1
        if n: D.son_sapma = max(-100, min(100, top / n / 3 * 100))
        else: D.son_sapma = 100 if D.son_sapma > 0 else -100
        return int(D.son_sapma)
    cy.quad_rgb_sensor = ns(is_line=is_line, is_color=is_color, get_offset_track=get_offset_track)
    cy.get_bri = lambda: int(D.isik(D.t))

    # ---- ekran, ışık, ses
    def label(message, size, x, y=None):
        assert isinstance(message, str), "ekrana yalnız metin yazılır"; assert size in (16, 24, 32)
        assert x in ("top_mid", "top_left", "top_right", "center", "mid_left", "mid_right", "bottom_mid", "bottom_left", "bottom_right")
        assert all(ord(k) < 128 for k in message), "ekran yazısında Türkçe harf"
        if getattr(D, "_ekran", None) != message: D._ekran = message; D.yaz("ekran: " + message)
        isle(0.002)
    cy.display = ns(show_label=label, clear=lambda: None)
    def on(r, g=0, b=0, id="all"):
        for v in (r, g, b): _aralik("ışık", v, 0, 255)
        if getattr(D, "_isik", None) != (r, g, b): D._isik = (r, g, b); D.yaz(f"ışık: {r},{g},{b}")
    cy.led = ns(on=on, off=lambda id="all": on(0, 0, 0))
    def play_tone(freq, t): _aralik("frekans", freq, 20, 5000); assert t >= 0; D.yaz(f"ses: {freq} Hz"); isle(t)
    def play_music(note, beat, type="piano"): _aralik("nota", note, 0, 132); assert beat > 0; D.yaz(f"nota: {note}"); isle(beat)
    cy.audio = ns(play_tone=play_tone, play_music=play_music)

    # ---- düğmeler, süre
    AD = ("a", "b", "up", "down", "left", "right", "middle", "any_direction", "any_button", "any")
    def is_press(ad):
        assert ad in AD; isle(0.002)
        if ad == "any": return any(D.dugme(k) for k in AD[:7])
        return D.dugme(ad)
    cy.controller = ns(is_press=is_press)
    bas = [0.0]
    def treset(): bas[0] = D.t
    cy.timer = ns(get=lambda: D.t - bas[0], reset=treset)

    # ---- yerel ağ yayını ve olaylar
    olay = {}
    ag = ag if ag is not None else {}
    def wset(message, val): assert isinstance(val, str); ag[message] = val; D.yaz(f"gönderdi: {message}={val}")
    cy.wifi_broadcast = ns(set=wset, get=lambda m: ag.get(m, ""))
    def start(f): olay["start"] = f; return f
    def wb(m):
        def sar(f): olay[m] = f; return f
        return sar
    cy.event = ns(start=start, wifi_broadcast=wb)
    cy._olay, cy._ag = olay, ag
    zaman = types.ModuleType("time"); zaman.sleep = lambda s: isle(s)
    return cy, zaman


def calistir(yol, D, ag=None):
    import random
    from dunya import Bitti
    cy, zaman = kur(D, ag)
    eski = {k: sys.modules.get(k) for k in ("cyberpi", "time")}
    random.seed(D.zar.random())
    sys.modules["cyberpi"], sys.modules["time"] = cy, zaman
    try:
        exec(compile(open(yol, encoding="utf-8").read(), yol, "exec"), {"__name__": "__main__"})
        D.yaz("program bitti")
    except Bitti: pass
    finally:
        for k, v in eski.items():
            if v is None: sys.modules.pop(k, None)
            else: sys.modules[k] = v
    return cy
