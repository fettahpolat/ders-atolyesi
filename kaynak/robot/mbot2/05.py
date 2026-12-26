import cyberpi
import time

HIZ = 40

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    cyberpi.led.on(255, 0, 0)           # kırmızı: dur
    cyberpi.display.show_label("DUR", 32, "center")
    cyberpi.mbot2.EM_stop("all")
    time.sleep(3)

    cyberpi.led.on(255, 120, 0)         # sarı: hazırlan
    cyberpi.display.show_label("HAZIR", 32, "center")
    time.sleep(1)

    cyberpi.led.on(0, 255, 0)           # yeşil: geç
    cyberpi.display.show_label("GEC", 32, "center")
    cyberpi.mbot2.forward(HIZ)
    time.sleep(2)
