import cyberpi
import time

# ---------- 1. Ayarlar (hepsi burada dursun) ----------
HIZ = 45
ESIK = 20
GOREV_SURESI = 60        # saniye

calisiyor = False
basladi = 0


# ---------- 2. Küçük işler ----------
def yaz(metin):
    cyberpi.display.show_label(metin, 24, "center")


def basildi():
    return cyberpi.controller.is_press("a")


def baslat():
    global calisiyor, basladi
    time.sleep(0.5)
    yaz("Gorevde")
    basladi = cyberpi.timer.get()
    calisiyor = True


def durdur():
    global calisiyor
    cyberpi.mbot2.EM_stop("all")
    cyberpi.led.on(0, 0, 80)
    yaz("Hazir: A")
    cyberpi.audio.play_tone(440, 0.2)
    calisiyor = False
    time.sleep(0.5)


# ---------- 3. Görev: kendi projeni buraya yaz ----------
def gorev():
    if cyberpi.ultrasonic2.get(1) < ESIK:
        cyberpi.mbot2.EM_stop("all")
        cyberpi.led.on(255, 0, 0)
    else:
        cyberpi.mbot2.forward(HIZ)
        cyberpi.led.on(0, 255, 0)


# ---------- 4. Ana akış (değiştirmen gerekmez) ----------
durdur()
while True:
    if not calisiyor:
        if basildi():
            baslat()
    elif basildi() or cyberpi.timer.get() - basladi > GOREV_SURESI:
        durdur()
    else:
        gorev()
    time.sleep(0.02)
