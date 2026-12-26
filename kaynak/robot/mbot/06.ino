#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;

const int DO = 523, RE = 587, MI = 659, SOL = 784;   // notaların frekansı (Hz)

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

  for (int i = 3; i > 0; i--) {   // 3, 2, 1
    isik(80, 0, 0);
    ses.tone(440, 200);
    isik(0, 0, 0);
    delay(800);
  }
  isik(0, 80, 0);
  ses.tone(880, 600);             // kalkış!

  sur(130, -130);                 // melodi çalarken kendi çevresinde dön
  ses.tone(DO, 250);
  ses.tone(MI, 250);
  ses.tone(SOL, 250);
  ses.tone(MI, 250);
  sur(-130, 130);                 // öbür yöne dön
  ses.tone(RE, 250);
  ses.tone(MI, 250);
  ses.tone(DO, 500);
  sur(0, 0);
}

void loop() {
}
