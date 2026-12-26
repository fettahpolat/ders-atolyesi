#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);

const int HIZ = 120;      // 0 ile 255 arası
const int SURE = 2000;    // milisaniye: 2000 = 2 saniye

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

  sur(HIZ, HIZ);        // ileri
  delay(SURE);
  sur(0, 0);            // dur
  delay(1000);
  sur(-HIZ, -HIZ);      // geri
  delay(SURE);
  sur(0, 0);
}

void loop() {
}
