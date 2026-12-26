"""Bir .ino dosyasını sahte başlıkla bilgisayarda derler (g++) ve sanal robotta çalıştırır."""
import os, re, subprocess, tempfile
from dunya import Bitti

KOK = os.path.dirname(os.path.abspath(__file__))
TUS = {0x40: "up", 0x19: "down", 0x07: "left", 0x09: "right", 0x45: "a"}


def derle(yol, uyari=True):
    cik = os.path.join(tempfile.gettempdir(), "ino_" + os.path.basename(yol) + ".bin")
    kod = open(yol, encoding="utf-8").read()
    with open(cik + ".cpp", "w", encoding="utf-8") as f:
        f.write(kod + "\nint main() { setup(); for (;;) { loop(); sor(\"tur\"); } }\n")
    r = subprocess.run(["g++", "-std=c++11", "-Wall", "-Wextra", "-Wno-unused-function", "-Wno-parentheses", "-I", KOK, "-o", cik, cik + ".cpp"], capture_output=True, text=True)
    if r.returncode or (uyari and "warning" in r.stderr): raise SystemExit(f"{yol} derlenmedi:\n{r.stderr}")
    return cik


def calistir(yol, D, uyari=True):
    p = subprocess.Popen([derle(yol, uyari)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    try:
        for satir in p.stdout:
            k = satir.split(); c, y = k[0], 1
            if c == "delay": D.ilerle(float(k[1]) / 1000)
            elif c == "millis": D.ilerle(0.0002); y = int(D.t * 1000)
            elif c == "tur": D.ilerle(0.0004)
            elif c == "analog": D.ilerle(0.0004); y = 0 if D.dugme("dugme") else 970
            elif c == "motor":
                v = D.pwm(float(k[2]))
                if k[1] == "9": D.sol = -v          # M1 ters takılı
                else: D.sag = v
            elif c == "isik":
                r = ",".join(k[1:])
                if getattr(D, "_isik", None) != r: D._isik = r; D.yaz("ışık: " + r)
            elif c == "ses": D.yaz(f"ses: {k[1]} Hz"); D.ilerle(float(k[2]) / 1000)
            elif c == "uzaklik": D.ilerle(0.006); y = round(D.uzaklik(400), 2)
            elif c == "cizgi": D.ilerle(0.0004); y = (0 if D.goz_siyah(D.goz) else 2) + (0 if D.goz_siyah(-D.goz) else 1)
            elif c == "isiksensor": D.ilerle(0.0004); y = int(D.isik(D.t) * 10)
            elif c == "irloop": D.ilerle(0.002)
            elif c == "irtus": y = int(D.dugme(TUS[int(float(k[1]))]))
            elif c == "irgonder": D.yaz("IR gönderdi")
            elif c == "iral": D.ilerle(0.001); y = int(D.dugme("mesaj"))
            else: raise ValueError(satir)
            p.stdin.write(f"{y}\n"); p.stdin.flush()
    except Bitti:
        try: p.stdin.write("X\n"); p.stdin.flush()
        except BrokenPipeError: pass
    finally:
        try: p.stdin.close()
        except BrokenPipeError: pass
        p.wait(timeout=5)
    if p.returncode: raise SystemExit(f"{yol}: çıkış kodu {p.returncode}")
