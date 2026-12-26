#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;

int mod = 0;    // 0: uykulu, 1: neşeli, 2: kızgın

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
  pinMode(A7, INPUT);
}

void loop() {
  if (analogRead(A7) < 10) {      // düğmeye basıldı
    mod = mod + 1;
    if (mod > 2) {
      mod = 0;
    }
    ses.tone(600, 100);
    while (analogRead(A7) < 10) { // parmak kalkana kadar bekle
    }
    delay(50);
  }

  if (mod == 0) {                 // uykulu: sönük mavi, kıpırdamaz
    isik(0, 0, 10);
    sur(0, 0);
  } else if (mod == 1) {          // neşeli: yeşil, sağa sola sallanır
    isik(0, 80, 0);
    sur(110, -110);
    delay(150);
    sur(-110, 110);
    delay(150);
  } else {                        // kızgın: kırmızı, ileri geri titrer
    isik(100, 0, 0);
    sur(130, 130);
    delay(100);
    sur(-130, -130);
    delay(100);
  }
}
