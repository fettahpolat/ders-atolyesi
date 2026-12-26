import cyberpi
import random
import time

# Her adım: sol güç, sağ güç, süre (sn). Adım eklemek için bir satır yaz.
DANS = [
    (40, 40, 0.5),       # ileri
    (50, -50, 0.4),      # sağa dön
    (-50, 50, 0.4),      # sola dön
    (-40, -40, 0.5),     # geri
    (60, -60, 0.9),      # hızlı dönüş
]


def sur(sol, sag):
    cyberpi.mbot2.drive_power(sol, -sag)


# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


while True:
    dugme_bekle()
    for sol, sag, sure in DANS:
        cyberpi.led.on(random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
        sur(sol, sag)
        time.sleep(sure)
    sur(0, 0)
    cyberpi.led.off()
