import cyberpi
import time

HIZ = 50
KENAR = 30       # santimetre

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
for i in range(4):
    cyberpi.mbot2.straight(KENAR, HIZ)
    time.sleep(0.3)
    cyberpi.mbot2.turn(90, HIZ)         # artı: sağa, eksi: sola
    time.sleep(0.3)
