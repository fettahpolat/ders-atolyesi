import cyberpi
import time

komut = "dur"
cyberpi.display.show_label("KUMANDA", 24, "center")

while True:
    if cyberpi.controller.is_press("up"):
        yeni = "ileri"
    elif cyberpi.controller.is_press("down"):
        yeni = "geri"
    elif cyberpi.controller.is_press("left"):
        yeni = "sol"
    elif cyberpi.controller.is_press("right"):
        yeni = "sag"
    else:
        yeni = "dur"

    if yeni != komut:                   # yalnız değişince gönder
        komut = yeni
        cyberpi.wifi_broadcast.set("hareket", komut)
        cyberpi.display.show_label(komut, 32, "center")
    time.sleep(0.05)
