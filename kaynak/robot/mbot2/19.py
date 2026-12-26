import cyberpi
import time

HIZ = 45
ESIK = 25

son_cakma = 0            # ışık en son ne zaman değişti
kirmizi_mi = False
donus_bitis = 0          # bu ana kadar dönmeyi sürdür

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


# İş 1: çeyrek saniyede bir rengi değiştir. Beklemez, bakıp geçer.
def cakar():
    global son_cakma, kirmizi_mi
    simdi = cyberpi.timer.get()
    if simdi - son_cakma >= 0.25:
        son_cakma = simdi
        kirmizi_mi = not kirmizi_mi
        if kirmizi_mi:
            cyberpi.led.on(255, 0, 0)
        else:
            cyberpi.led.on(0, 0, 255)


# İş 2: engel yoksa ileri, engel varsa yarım saniye dön.
def devriye():
    global donus_bitis
    simdi = cyberpi.timer.get()
    if simdi < donus_bitis:
        cyberpi.mbot2.turn_right(HIZ)
    elif cyberpi.ultrasonic2.get(1) < ESIK:
        donus_bitis = simdi + 0.5
    else:
        cyberpi.mbot2.forward(HIZ)


dugme_bekle()
cyberpi.timer.reset()
while True:              # iki iş sırayla, çok hızlı döner; aynı anda gibi görünür
    cakar()
    devriye()
    time.sleep(0.02)
