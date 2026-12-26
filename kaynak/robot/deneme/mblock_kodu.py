"""Gerçek mBlock 5'in ders bloklarından ürettiği kodu sanal robotta çalıştırır (deneme.py, BLOK=2).

Kod robot/mblock/<robot>.json dosyasındadır; uret.js onu .mblock dosyasıyla aynı anda mBlock'un içinden alır. Böylece indirilen
dosyanın robota yüklenince ne yapacağı denenmiş olur."""
import json, os, re, sys, tempfile, types

import cyberpi_sahte, mbot_calistir
from dunya import Bitti

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mblock")
KOD = {}
for _r in ("mbot", "mbot2"):
    with open(os.path.join(KOK, _r + ".json"), encoding="utf-8") as _f: KOD[_r] = json.load(_f)


class Dur(Exception): pass


def _mbot(dosya, D):
    kod = re.sub(r"#include <(Arduino|Wire|SoftwareSerial)\.h>\n", "", KOD["mbot"][dosya]["kod"])
    ilk = re.findall(r"^((?:void|double|float|int) \w+\([^)]*\)) ?\{", kod, re.M)      # Arduino'nun kendi eklediği ön bildirimler
    kod = kod.replace("#include <MeMCore.h>", "#define MBLOCK_KODU\n#include <MeMCore.h>\n" + "".join(x + ";\n" for x in ilk), 1)
    yol = os.path.join(tempfile.gettempdir(), f"mblock_{dosya}.ino")
    with open(yol, "w", encoding="utf-8") as f: f.write(kod)
    mbot_calistir.calistir(yol, D, uyari=False)


def _mbot2(dosya, D, ag):
    cy, zaman = cyberpi_sahte.kur(D, ag)
    olay = []
    def ekle(ad):
        def sar(f): olay.append((ad, f)); return f
        return sar
    ev = types.ModuleType("event"); ev.start = ekle("start"); ev.is_press = ekle
    mb = types.ModuleType("mbuild"); mb.ultrasonic2 = cy.ultrasonic2; q = cy.quad_rgb_sensor
    def sta(yer, index=1): assert yer == "middle"; return 2 * q.is_line("L1") + q.is_line("R1")
    mb.quad_rgb_sensor = types.SimpleNamespace(is_line=q.is_line, is_color=q.is_color, get_offset_track=q.get_offset_track, get_line_sta=sta)
    m2 = types.ModuleType("mbot2"); m2.__dict__.update(cy.mbot2.__dict__); m2.EM_stop = lambda p="ALL": cy.mbot2.EM_stop(p.lower())
    asil = cy.display.show_label
    cy.display.show_label = lambda m, size, x, index=0: asil(f"{m:.0f}" if isinstance(m, float) else str(m), 16 if size == 12 else size, x)
    on = cy.led.on; cy.led.on = lambda r, g, b, id="all": on(r, g, b)
    def dur(): raise Dur
    cy.stop_this = dur
    cy.mesh_broadcast = cy.wifi_broadcast; cy.event.mesh_broadcast = ekle
    eski = {k: sys.modules.get(k) for k in ("cyberpi", "time", "event", "mbuild", "mbot2")}
    import random; random.seed(D.zar.random())
    sys.modules.update(cyberpi=cy, time=zaman, event=ev, mbuild=mb, mbot2=m2)
    def tek(f):
        try: f()
        except Dur: pass
    try:
        exec(compile(KOD["mbot2"][dosya]["kod"], dosya, "exec"), {"__name__": "__main__"})
        if any(a == "hareket" for a, _ in olay): cy._gelen = dict(olay)["hareket"]; return cy
        for a, f in olay:
            if a == "start": tek(f)
        tuslar = [(a, f) for a, f in olay if a != "start"]
        while tuslar:
            for a, f in tuslar:
                if D.dugme(a):
                    while a != "a" and D.dugme(a): D.ilerle(0.01)
                    if a == "a": D.ilerle(0.4)
                    tek(f)
            D.ilerle(0.01)
        D.yaz("program bitti")
    except Bitti: pass
    finally:
        for k, v in eski.items():
            if v is None: sys.modules.pop(k, None)
            else: sys.modules[k] = v
    return cy


def calistir(robot, dosya, D, ag=None):
    return _mbot(dosya, D) if robot == "mbot" else _mbot2(dosya, D, ag)
