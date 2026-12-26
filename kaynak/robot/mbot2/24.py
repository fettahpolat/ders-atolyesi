import cyberpi
import time

ARAMA = 40           # rakip ararken dönüş gücü
ITIS = 90            # rakibi iterken
GORUS = 35           # rakip bu kadar cm içindeyse saldır


def sur(sol, sag):
    cyberpi.mbot2.drive_power(sol, -sag)


# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
for i in range(3, 0, -1):                       # kural: 3 saniye bekle
    cyberpi.display.show_label(str(i), 32, "center")
    cyberpi.audio.play_tone(500, 0.2)
    time.sleep(0.8)
cyberpi.display.show_label("SUMO", 32, "center")
cyberpi.audio.play_tone(1000, 0.2)

while True:
    if cyberpi.quad_rgb_sensor.is_line("any", 1):       # önce ringde kal
        cyberpi.led.on(255, 120, 0)
        sur(-ITIS, -ITIS)
        time.sleep(0.35)
        sur(ARAMA, -ARAMA)
        time.sleep(0.5)
    elif cyberpi.ultrasonic2.get(1) < GORUS:            # rakibi gördü: it
        cyberpi.led.on(255, 0, 0)
        sur(ITIS, ITIS)
    else:                                               # görmedi: dönerek ara
        cyberpi.led.on(0, 0, 80)
        sur(ARAMA, -ARAMA)
