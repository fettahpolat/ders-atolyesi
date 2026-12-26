#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeUltrasonicSensor uzaklik(PORT_3);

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

void setup() {
  isik(60, 0, 0);
  delay(700);
  isik(0, 60, 0);
  delay(700);
  isik(0, 0, 60);
  delay(700);

  ses.tone(523, 200);
  ses.tone(784, 300);

  sur(100, 0);      // yalnız sol teker
  delay(500);
  sur(0, 0);
  delay(500);
  sur(0, 100);      // yalnız sağ teker
  delay(500);
  sur(0, 0);
}

void loop() {
  if (uzaklik.distanceCm() < 15) {
    isik(60, 0, 0);   // önünde bir şey var
  } else {
    isik(0, 60, 0);   // önü boş
  }
  delay(100);
}
