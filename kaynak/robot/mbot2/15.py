import cyberpi
import time

GUC = 30
ESIK = 10            # kutuya bu kadar cm kala dur
SON_DURAK = 3        # kaçıncı durakta bitsin

durak = 0
yon = "duz"


def sur(sol, sag):
    cyberpi.mbot2.drive_power(sol, -sag)


def yaz(metin):
    cyberpi.display.show_label(metin, 24, "center")


# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


def cizgi_izle():
    global yon
    sol = cyberpi.quad_rgb_sensor.is_line("L1", 1)
    sag = cyberpi.quad_rgb_sensor.is_line("R1", 1)
    if sol and sag:
        yon = "duz"
    elif sol:
        yon = "sol"
    elif sag:
        yon = "sag"
    # hiçbiri değilse çizgi kayboldu: son yön geçerli
    if yon == "duz":
        sur(GUC, GUC)
    elif yon == "sol":
        sur(0, GUC)
    else:
        sur(GUC, 0)


# Yolu enine kesen şerit: en dıştaki iki göz aynı anda çizgi görür.
def durakta_mi():
    return (cyberpi.quad_rgb_sensor.is_line("L2", 1)
            and cyberpi.quad_rgb_sensor.is_line("R2", 1))


dugme_bekle()
cyberpi.led.on(0, 255, 0)
yaz("Yola ciktim")

while durak < SON_DURAK:
    if cyberpi.ultrasonic2.get(1) < ESIK:       # yolda kutu var: kalkmasını bekle
        sur(0, 0)
        cyberpi.led.on(255, 120, 0)
        yaz("Yol kapali")
        while cyberpi.ultrasonic2.get(1) < ESIK + 5:
            time.sleep(0.05)
        time.sleep(1)
        cyberpi.led.on(0, 255, 0)
    elif durakta_mi():
        durak = durak + 1
        sur(0, 0)
        yaz("Durak " + str(durak))
        cyberpi.audio.play_tone(660, 0.3)
        time.sleep(2)
        if durak < SON_DURAK:
            cyberpi.mbot2.straight(5, 30)       # şeridin üstünden geç
    else:
        cizgi_izle()

yaz("Teslim edildi")
cyberpi.led.on(0, 0, 255)
for nota in [72, 76, 79]:
    cyberpi.audio.play_music(nota, 0.25)
