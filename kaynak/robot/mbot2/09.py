import cyberpi
import time

while True:
    d = cyberpi.ultrasonic2.get(1)          # santimetre; çok uzaksa 300 yazar
    cyberpi.display.show_label(str(d) + " cm", 32, "center")

    if d < 10:                              # çok yakın: kesintisiz ses
        cyberpi.led.on(255, 0, 0)
        cyberpi.audio.play_tone(1000, 0.2)
    elif d < 40:                            # yaklaştıkça bipler sıklaşır
        cyberpi.led.on(255, 120, 0)
        cyberpi.audio.play_tone(1000, 0.06)
        time.sleep(d * 0.012)
    else:                                   # uzak: sessiz
        cyberpi.led.on(0, 255, 0)
        time.sleep(0.1)
