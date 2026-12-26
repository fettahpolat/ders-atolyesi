#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeLineFollower cizgi(PORT_2);

const int HIZ = 90;         // düz giderken
const int YAVAS = 0;        // dönerken içte kalan teker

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
  int durum = cizgi.readSensors();

  if (durum == 0) {           // iki göz de siyahta: düz git
    sur(HIZ, HIZ);
  } else if (durum == 1) {    // yalnız sol göz siyahta: sola dön
    sur(YAVAS, HIZ);
  } else if (durum == 2) {    // yalnız sağ göz siyahta: sağa dön
    sur(HIZ, YAVAS);
  }
  // durum 3 ise çizgi kayboldu: son hareketi sürdür, dönerken çizgiyi yine bulur
}
