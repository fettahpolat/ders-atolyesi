import cyberpi
import random
import time

HIZ = 40

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    # dört gözden herhangi biri çizgi gördü mü?
    if cyberpi.quad_rgb_sensor.is_line("any", 1):
        cyberpi.mbot2.EM_stop("all")
        time.sleep(0.1)
        cyberpi.mbot2.straight(-10, HIZ)                    # çizgiden uzaklaş
        cyberpi.mbot2.turn(random.randint(110, 180), HIZ)   # içeriye dön
    else:
        cyberpi.mbot2.forward(HIZ)
