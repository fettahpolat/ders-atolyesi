import cyberpi
import time

HIZ = 50         # dakikadaki tur sayısı (rpm)
MESAFE = 50      # santimetre

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
cyberpi.mbot2.straight(MESAFE, HIZ)     # ileri: mesafe bitene kadar bekler
time.sleep(1)
cyberpi.mbot2.straight(-MESAFE, HIZ)    # eksi mesafe: geri
