#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeIR kizilotesi;

// Tekerlerin hızı: -255 ile 255 arası. Sol motor ters takılı, o yüzden eksi.
void sur(int sol, int sag) {
  solMotor.run(-sol);
  sagMotor.run(sag);
}

// İki LED birden: kırmızı, yeşil, mavi (0 kapalı, 255 en parlak).
void isik(int k, int y, int m) {
  led.setColor(0, k, y, m);
  led.show();
}

void dans() {
  isik(100, 0, 100);
  for (int i = 0; i < 3; i++) {
    sur(130, -130);
    delay(300);
    sur(-130, 130);
    delay(300);
  }
  sur(0, 0);
  isik(0, 0, 0);
}

void setup() {
  kizilotesi.begin();
}

void loop() {
  kizilotesi.loop();
  if (kizilotesi.getString() == "DANS") {   // tam bu mesaj geldiyse
    dans();
  }
}
