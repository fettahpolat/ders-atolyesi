import cyberpi
import time

cyberpi.led.on(255, 0, 0)
time.sleep(0.7)
cyberpi.led.on(0, 255, 0)
time.sleep(0.7)
cyberpi.led.on(0, 0, 255)
time.sleep(0.7)

cyberpi.audio.play_tone(523, 0.2)
cyberpi.audio.play_tone(784, 0.3)

cyberpi.mbot2.drive_power(40, 0)      # yalnız sol teker
time.sleep(0.5)
cyberpi.mbot2.EM_stop("all")
time.sleep(0.5)
cyberpi.mbot2.drive_power(0, -40)     # yalnız sağ teker
time.sleep(0.5)
cyberpi.mbot2.EM_stop("all")

while True:
    d = cyberpi.ultrasonic2.get(1)
    cyberpi.display.show_label(str(d) + " cm", 24, "center")
    if d < 15:
        cyberpi.led.on(255, 0, 0)     # önünde bir şey var
    else:
        cyberpi.led.on(0, 255, 0)     # önü boş
    time.sleep(0.1)
