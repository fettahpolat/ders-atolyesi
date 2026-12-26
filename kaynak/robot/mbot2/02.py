import cyberpi
import time

cyberpi.led.on(0, 255, 0)
cyberpi.display.show_label("Merhaba!", 24, "center")
cyberpi.audio.play_tone(700, 0.3)
time.sleep(1)
cyberpi.led.off()
