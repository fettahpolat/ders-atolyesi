import cyberpi
import time

HIZ = 50
KARE = 20            # her "ileri" 20 cm

rota = []            # komutların listesi, başta boş


def ekle(komut):
    rota.append(komut)
    cyberpi.audio.play_tone(700, 0.08)
    goster()


def goster():
    cyberpi.display.show_label(str(len(rota)) + " adim", 32, "center")


# Kol bırakılana kadar bekle; yoksa bir itiş on komut sayılır.
def birakilsin():
    while cyberpi.controller.is_press("any"):
        time.sleep(0.02)


def calistir():
    birakilsin()
    time.sleep(1)
    for komut in rota:
        if komut == "ileri":
            cyberpi.mbot2.straight(KARE, HIZ)
        elif komut == "geri":
            cyberpi.mbot2.straight(-KARE, HIZ)
        elif komut == "sag":
            cyberpi.mbot2.turn(90, HIZ)
        elif komut == "sol":
            cyberpi.mbot2.turn(-90, HIZ)


goster()
while True:
    if cyberpi.controller.is_press("up"):
        ekle("ileri")
        birakilsin()
    elif cyberpi.controller.is_press("down"):
        ekle("geri")
        birakilsin()
    elif cyberpi.controller.is_press("right"):
        ekle("sag")
        birakilsin()
    elif cyberpi.controller.is_press("left"):
        ekle("sol")
        birakilsin()
    elif cyberpi.controller.is_press("a"):      # A: rotayı çalıştır
        calistir()
    elif cyberpi.controller.is_press("b"):      # B: listeyi sil
        rota = []
        goster()
        birakilsin()
    time.sleep(0.02)
