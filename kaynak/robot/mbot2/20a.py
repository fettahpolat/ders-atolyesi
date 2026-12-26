import cyberpi
import time

HEDEF = 20           # önündekiyle arasında kalsın istediğim uzaklık (cm)
KP = 5               # düzeltme katsayısı: hata 1 cm büyürse hız 5 rpm artar
EN_COK = 100

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
while True:
    d = cyberpi.ultrasonic2.get(1)
    hata = d - HEDEF                    # artı: uzak kaldı, eksi: çok yaklaştı

    if d > 80 or abs(hata) < 1:         # kimse yok ya da tam yerinde
        cyberpi.mbot2.EM_stop("all")
    else:
        hiz = int(hata * KP)
        hiz = max(-EN_COK, min(EN_COK, hiz))
        cyberpi.mbot2.forward(hiz)      # eksi hız: geri gider
    time.sleep(0.03)
