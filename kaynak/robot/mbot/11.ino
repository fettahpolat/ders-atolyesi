#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeUltrasonicSensor uzaklik(PORT_3);

const int HIZ = 110;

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

// Kartın üstündeki düğmeye basılana kadar bekle.
void dugmeBekle() {
  while (analogRead(A7) > 10) {
  }
  delay(500);
}

void setup() {
  pinMode(A7, INPUT);
  dugmeBekle();
}

void loop() {
  float d = uzaklik.distanceCm();

  if (d < 12) {             // çok yakın: geri çekil
    isik(100, 0, 0);
    sur(-HIZ, -HIZ);
  } else if (d < 20) {      // tam yerinde: dur
    isik(0, 80, 0);
    sur(0, 0);
  } else if (d < 50) {      // uzaklaştı: peşinden git
    isik(0, 0, 100);
    sur(HIZ, HIZ);
  } else {                  // kimse yok: bekle
    isik(0, 0, 0);
    sur(0, 0);
  }
  delay(30);
}
