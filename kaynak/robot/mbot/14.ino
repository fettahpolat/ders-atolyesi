#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeLineFollower cizgi(PORT_2);

const int HIZ = 90;
const int DONUS = 640;              // bu hızda 90 derece dönüş süresi (ms)
const unsigned long BITTI = 1500;   // bu kadar ms yeni şerit çıkmazsa sayma biter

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

// Şeritleri sayarak ilerler, kaç şerit geçtiğini söyler.
int seritSay() {
  int sayi = 0;
  bool siyahta = false;
  unsigned long sonSerit = millis();

  sur(HIZ, HIZ);
  while (sayi == 0 || millis() - sonSerit < BITTI) {
    bool siyah = (cizgi.readSensors() == 0);
    if (siyah && !siyahta) {        // beyazdan siyaha yeni geçti
      sayi = sayi + 1;
      sonSerit = millis();
    }
    siyahta = siyah;
    delay(5);
  }
  sur(0, 0);
  return sayi;
}

void setup() {
  pinMode(A7, INPUT);
}

void loop() {
  dugmeBekle();
  int kod = seritSay();

  for (int i = 0; i < kod; i++) {   // kaç şerit saydıysa o kadar bip
    ses.tone(700, 150);
    delay(150);
  }

  if (kod == 1) {                   // 1 şerit: sağa dön
    sur(HIZ, -HIZ);
    delay(DONUS);
  } else if (kod == 2) {            // 2 şerit: sola dön
    sur(-HIZ, HIZ);
    delay(DONUS);
  } else {                          // 3 ve fazlası: yeşil ışık yak
    isik(0, 100, 0);
    delay(1000);
    isik(0, 0, 0);
  }
  sur(0, 0);
}
