import cyberpi
import time

HIZ = 40
YOL = 2.5                # bir yöne yürüme süresi (sn)

durum = "BEKLE"          # robotun dört hâli: BEKLE, DEVRIYE, DONUS, ALARM
giris = 0                # bu hâle ne zaman girdi


def gec(yeni):
    global durum, giris
    durum = yeni
    giris = cyberpi.timer.get()
    cyberpi.display.show_label(yeni, 24, "center")


def dugmeye_basildi():
    if not cyberpi.controller.is_press("a"):
        return False
    while cyberpi.controller.is_press("a"):     # parmak kalksın
        time.sleep(0.02)
    return True


gec("BEKLE")
while True:
    gecen = cyberpi.timer.get() - giris

    if durum == "BEKLE":
        cyberpi.mbot2.EM_stop("all")
        cyberpi.led.on(0, 0, 40)
        if dugmeye_basildi():
            gec("DEVRIYE")

    elif durum == "DEVRIYE":
        cyberpi.mbot2.forward(HIZ)
        cyberpi.led.on(0, 255, 0)
        if cyberpi.ultrasonic2.get(1) < 25:
            gec("ALARM")
        elif gecen > YOL:
            gec("DONUS")
        elif dugmeye_basildi():
            gec("BEKLE")

    elif durum == "DONUS":
        cyberpi.led.on(255, 120, 0)
        cyberpi.mbot2.turn(180, HIZ)            # dönüş bitince devriyeye geç
        gec("DEVRIYE")

    elif durum == "ALARM":
        cyberpi.mbot2.EM_stop("all")
        cyberpi.led.on(255, 0, 0)
        cyberpi.audio.play_tone(900, 0.12)
        cyberpi.led.off()
        cyberpi.audio.play_tone(600, 0.12)
        if gecen > 3 and cyberpi.ultrasonic2.get(1) > 30:
            gec("DEVRIYE")
        elif dugmeye_basildi():
            gec("BEKLE")

    time.sleep(0.02)
