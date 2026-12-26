#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeUltrasonicSensor uzaklik(PORT_3);

const int HIZ = 120;
const int ESIK = 20;      // bu kadar cm kala engel sayılır

// Tekerlerin hızı: -255 ile 255 arası. Sol motor ters takılı, o yüzden eksi.
void sur(int sol, int sag) {
  solMotor.run(-sol);
  sagMotor.run(sag);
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
  if (uzaklik.distanceCm() < ESIK) {
    sur(0, 0);
    delay(200);
    sur(-HIZ, -HIZ);            // biraz geri çekil
    delay(400);
    if (random(2) == 0) {       // yazı tura: sağa mı sola mı?
      sur(HIZ, -HIZ);
    } else {
      sur(-HIZ, HIZ);
    }
    delay(random(350, 650));    // rastgele bir açı dön
    sur(0, 0);
    delay(100);
  } else {
    sur(HIZ, HIZ);
  }
  delay(30);
}
