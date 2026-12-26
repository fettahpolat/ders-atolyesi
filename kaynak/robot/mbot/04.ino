#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);

const int HIZ = 120;
const int KENAR = 1500;   // kenar için ileri gitme süresi (ms)
const int DONUS = 480;    // 90 derece dönüş süresi (ms): kendi robotuna göre ayarla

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

  for (int i = 0; i < 4; i++) {
    sur(HIZ, HIZ);      // kenar
    delay(KENAR);
    sur(0, 0);
    delay(300);
    sur(HIZ, -HIZ);     // sağa dön
    delay(DONUS);
    sur(0, 0);
    delay(300);
  }
}

void loop() {
}
