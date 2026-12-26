#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeUltrasonicSensor uzaklik(PORT_3);
MeLineFollower cizgi(PORT_2);

const int ARAMA = 100;      // rakip ararken dönüş hızı
const int ITIS = 220;       // rakibi iterken
const int GORUS = 35;       // rakip bu kadar cm içindeyse saldır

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
  for (int i = 3; i > 0; i--) {       // kural: 3 saniye bekle
    isik(100, 0, 0);
    ses.tone(500, 200);
    isik(0, 0, 0);
    delay(800);
  }
  ses.tone(1000, 200);
}

void loop() {
  if (cizgi.readSensors() != 3) {               // önce ringde kal
    isik(100, 60, 0);
    sur(-ITIS, -ITIS);
    delay(350);
    sur(ARAMA, -ARAMA);
    delay(500);
  } else if (uzaklik.distanceCm() < GORUS) {    // rakibi gördü: it
    isik(100, 0, 0);
    sur(ITIS, ITIS);
  } else {                                      // görmedi: dönerek ara
    isik(0, 0, 60);
    sur(ARAMA, -ARAMA);
  }
}
