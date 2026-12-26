#include <MeMCore.h>

MeRGBLed led(PORT_7, 2);
MeIR kizilotesi;

// İki LED birden: kırmızı, yeşil, mavi (0 kapalı, 255 en parlak).
void isik(int k, int y, int m) {
  led.setColor(0, k, y, m);
  led.show();
}

void setup() {
  pinMode(A7, INPUT);
  kizilotesi.begin();
}

void loop() {
  if (analogRead(A7) < 10) {          // düğmeye basınca gönder
    isik(0, 0, 100);
    kizilotesi.sendString("DANS");
    delay(500);
    isik(0, 0, 0);
  }
}
