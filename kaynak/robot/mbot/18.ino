#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);

// Her adım: sol hız, sağ hız, süre (ms). Adım eklemek için bir satır yaz.
const int DANS[][3] = {
  { 120,  120, 500},    // ileri
  { 140, -140, 400},    // sağa dön
  {-140,  140, 400},    // sola dön
  {-120, -120, 500},    // geri
  { 160, -160, 900},    // hızlı dönüş
};
const int ADIM = sizeof(DANS) / sizeof(DANS[0]);   // kaç satır var?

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
}

void loop() {
  dugmeBekle();
  for (int i = 0; i < ADIM; i++) {
    isik(random(100), random(100), random(100));
    sur(DANS[i][0], DANS[i][1]);
    delay(DANS[i][2]);
  }
  sur(0, 0);
  isik(0, 0, 0);
}
