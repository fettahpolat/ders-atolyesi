import cyberpi
import random
import time

HIZ = 50
ESIK = 20          # bu kadar cm kala engel sayılır

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    if cyberpi.ultrasonic2.get(1) < ESIK:
        cyberpi.mbot2.EM_stop("all")
        time.sleep(0.2)
        cyberpi.mbot2.straight(-8, HIZ)         # 8 cm geri çekil
        aci = random.randint(60, 120)           # rastgele bir açı seç
        if random.randint(0, 1) == 0:           # yazı tura: sağa mı sola mı?
            aci = -aci
        cyberpi.mbot2.turn(aci, HIZ)
    else:
        cyberpi.mbot2.forward(HIZ)
    time.sleep(0.03)
