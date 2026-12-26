import cyberpi
import time

ADLAR = ["uykulu", "neseli", "kizgin"]
mod = 0

while True:
    if cyberpi.controller.is_press("a"):    # düğmeye basıldı
        mod = mod + 1
        if mod > 2:
            mod = 0
        cyberpi.audio.play_tone(600, 0.1)
        while cyberpi.controller.is_press("a"):
            time.sleep(0.02)                # parmak kalkana kadar bekle

    cyberpi.display.show_label(ADLAR[mod], 32, "center")

    if mod == 0:                            # uykulu: sönük mavi, kıpırdamaz
        cyberpi.led.on(0, 0, 20)
        cyberpi.mbot2.EM_stop("all")
        time.sleep(0.05)
    elif mod == 1:                          # neşeli: yeşil, sağa sola sallanır
        cyberpi.led.on(0, 255, 0)
        cyberpi.mbot2.turn_right(50, 0.15)
        cyberpi.mbot2.turn_left(50, 0.15)
    else:                                   # kızgın: kırmızı, ileri geri titrer
        cyberpi.led.on(255, 0, 0)
        cyberpi.mbot2.forward(60, 0.1)
        cyberpi.mbot2.backward(60, 0.1)
