#include <MeMCore.h>

MeRGBLed led(PORT_7, 2);
MeBuzzer ses;

// İki LED birden: kırmızı, yeşil, mavi (0 kapalı, 255 en parlak).
void isik(int k, int y, int m) {
  led.setColor(0, k, y, m);
  led.show();
}

void setup() {
  isik(0, 60, 0);
  ses.tone(700, 300);
  delay(1000);
  isik(0, 0, 0);
}

void loop() {
}
