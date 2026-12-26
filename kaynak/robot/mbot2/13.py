import cyberpi
import time

GUC = 30           # düz giderken (yüzde)
YAVAS = 0          # dönerken içte kalan teker


# Tekerlerin gücü: -100 ile 100 arası. Sağ motor ters baktığı için eksi.
def sur(sol, sag):
    cyberpi.mbot2.drive_power(sol, -sag)


# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    sol = cyberpi.quad_rgb_sensor.is_line("L1", 1)
    sag = cyberpi.quad_rgb_sensor.is_line("R1", 1)

    if sol and sag:                 # iki göz de çizgide: düz git
        sur(GUC, GUC)
    elif sol:                       # yalnız sol göz çizgide: sola dön
        sur(YAVAS, GUC)
    elif sag:                       # yalnız sağ göz çizgide: sağa dön
        sur(GUC, YAVAS)
    # ikisi de değilse çizgi kayboldu: son hareketi sürdür, dönerken yine bulur
