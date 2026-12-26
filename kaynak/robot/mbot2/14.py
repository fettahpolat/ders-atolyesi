import cyberpi
import time

HIZ = 35

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)



# Dört gözden biri bu rengi görüyor mu?
def renk_mi(renk):
    return cyberpi.quad_rgb_sensor.is_color(renk, "any", 1)


def yaz(metin):
    cyberpi.display.show_label(metin, 32, "center")


dugme_bekle()
yaz("YOL")
cyberpi.mbot2.forward(HIZ)

while True:
    if renk_mi("red"):                  # kırmızı: 2 saniye dur, sonra geç
        cyberpi.mbot2.EM_stop("all")
        yaz("DUR")
        cyberpi.led.on(255, 0, 0)
        time.sleep(2)
        cyberpi.led.off()
        yaz("YOL")
        cyberpi.mbot2.straight(8, HIZ)  # kartın üstünden çık
        cyberpi.mbot2.forward(HIZ)
    elif renk_mi("blue"):               # mavi: sağa dön
        yaz("SAG")
        cyberpi.mbot2.straight(8, HIZ)
        cyberpi.mbot2.turn(90, HIZ)
        yaz("YOL")
        cyberpi.mbot2.forward(HIZ)
    elif renk_mi("green"):              # yeşil: bitiş
        cyberpi.mbot2.EM_stop("all")
        yaz("BITTI")
        cyberpi.led.on(0, 255, 0)
        cyberpi.audio.play_tone(880, 0.5)
        break
    time.sleep(0.01)
