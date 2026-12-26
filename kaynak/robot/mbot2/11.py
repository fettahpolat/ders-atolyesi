import cyberpi
import time

HIZ = 45

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    d = cyberpi.ultrasonic2.get(1)

    if d < 12:                          # çok yakın: geri çekil
        cyberpi.led.on(255, 0, 0)
        cyberpi.mbot2.backward(HIZ)
    elif d < 20:                        # tam yerinde: dur
        cyberpi.led.on(0, 255, 0)
        cyberpi.mbot2.EM_stop("all")
    elif d < 50:                        # uzaklaştı: peşinden git
        cyberpi.led.on(0, 0, 255)
        cyberpi.mbot2.forward(HIZ)
    else:                               # kimse yok: bekle
        cyberpi.led.off()
        cyberpi.mbot2.EM_stop("all")
    time.sleep(0.03)
