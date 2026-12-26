#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeLineFollower cizgi(PORT_2);

const int HIZ = 100;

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
  // 3: iki göz de beyaz görüyor. 0, 1 ya da 2: en az biri siyah görüyor.
  if (cizgi.readSensors() == 3) {
    sur(HIZ, HIZ);
  } else {
    sur(0, 0);
    delay(100);
    sur(-HIZ, -HIZ);          // çizgiden uzaklaş
    delay(500);
    sur(HIZ, -HIZ);           // içeriye dön
    delay(random(500, 900));
  }
}
