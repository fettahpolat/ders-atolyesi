import cyberpi
import time

TABAN = 35           # düz giderken iki tekerin gücü (yüzde)
KP = 0.4             # düzeltme katsayısı

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    # -100 ile 100 arası. Artı: robot çizginin sağında kaldı.
    sapma = cyberpi.quad_rgb_sensor.get_offset_track(1)
    duzeltme = KP * sapma
    sol = TABAN - duzeltme              # sağda kaldıysa sol teker yavaşlar
    sag = TABAN + duzeltme
    cyberpi.mbot2.drive_power(int(sol), -int(sag))
