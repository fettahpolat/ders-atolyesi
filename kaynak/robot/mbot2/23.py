import cyberpi
import random
import time

HIZ = 45
ESIK = 12                # eşyaya bu kadar cm kala dön
GOREV_SURESI = 60        # saniye

donus_sayisi = 0


def yaz(metin):
    cyberpi.display.show_label(metin, 24, "center")


# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


def kac():                                      # geri çekil, rastgele bir yöne dön
    global donus_sayisi
    cyberpi.mbot2.EM_stop("all")
    cyberpi.mbot2.straight(-8, HIZ)
    aci = random.randint(80, 170)
    if random.randint(0, 1) == 0:
        aci = -aci
    cyberpi.mbot2.turn(aci, HIZ)
    donus_sayisi = donus_sayisi + 1


yaz("Hazir: A")
while True:
    dugme_bekle()
    donus_sayisi = 0
    yaz("Temizlik")
    cyberpi.led.on(0, 255, 0)
    cyberpi.timer.reset()

    while cyberpi.timer.get() < GOREV_SURESI:
        if cyberpi.quad_rgb_sensor.is_line("any", 1):       # alanın sınırı
            kac()
        elif cyberpi.ultrasonic2.get(1) < ESIK:             # eşya
            kac()
        else:
            cyberpi.mbot2.forward(HIZ)

    cyberpi.mbot2.EM_stop("all")
    cyberpi.led.on(0, 0, 255)
    yaz(str(donus_sayisi) + " donus")
    for nota in [72, 76, 79]:
        cyberpi.audio.play_music(nota, 0.25)
