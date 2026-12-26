import cyberpi
import time

toplam = 0
for i in range(10):                     # açılışta odanın ışığını 10 kez ölç
    toplam = toplam + cyberpi.get_bri()
    time.sleep(0.05)
esik = (toplam / 10) * 0.6              # ortalamanın %60'ı: altı "karanlık"

while True:
    deger = cyberpi.get_bri()           # 0 ile 100 arası
    cyberpi.display.show_label("isik: " + str(deger), 24, "center")
    if deger < esik:
        cyberpi.led.on(255, 255, 255)   # karanlık: farı yak
    else:
        cyberpi.led.off()
    time.sleep(0.1)
