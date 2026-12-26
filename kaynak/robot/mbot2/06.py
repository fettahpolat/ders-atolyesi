import cyberpi
import time

DO, RE, MI, SOL = 72, 74, 76, 79        # notaların numarası

# A düğmesine basılana kadar bekle.
def dugme_bekle():
    while not cyberpi.controller.is_press("a"):
        time.sleep(0.05)
    time.sleep(0.5)


dugme_bekle()
for i in range(3, 0, -1):               # 3, 2, 1
    cyberpi.display.show_label(str(i), 32, "center")
    cyberpi.led.on(255, 0, 0)
    cyberpi.audio.play_tone(440, 0.2)
    cyberpi.led.off()
    time.sleep(0.8)

cyberpi.display.show_label("KALKIS", 32, "center")
cyberpi.led.on(0, 255, 0)
cyberpi.audio.play_tone(880, 0.6)

cyberpi.mbot2.turn_right(60)            # melodi çalarken kendi çevresinde dön
for nota in [DO, MI, SOL, MI]:
    cyberpi.audio.play_music(nota, 0.25)
cyberpi.mbot2.turn_left(60)             # öbür yöne dön
for nota in [RE, MI]:
    cyberpi.audio.play_music(nota, 0.25)
cyberpi.audio.play_music(DO, 0.5)
cyberpi.mbot2.EM_stop("all")
