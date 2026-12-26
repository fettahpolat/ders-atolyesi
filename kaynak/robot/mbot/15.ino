#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeLineFollower cizgi(PORT_2);
MeUltrasonicSensor uzaklik(PORT_3);

const int HIZ = 90;
const int ESIK = 10;                 // kutuya bu kadar cm kala dur
const unsigned long KAYIP = 1500;    // çizgi bu kadar ms yoksa yol bitti

unsigned long sonGorme;              // çizgiyi en son ne zaman gördü
int yon = 0;                         // 0: düz, 1: sola dön, 2: sağa dön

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

void cizgiIzle() {
  int durum = cizgi.readSensors();
  if (durum != 3) {                  // çizgiyi görüyorsa yönü yenile
    yon = durum;
    sonGorme = millis();
  }
  if (yon == 0) {                    // çizgi kaybolduysa son yön geçerli
    sur(HIZ, HIZ);
  } else if (yon == 1) {
    sur(0, HIZ);
  } else {
    sur(HIZ, 0);
  }
}

void paketBekle() {
  sur(0, 0);
  isik(100, 50, 0);
  ses.tone(880, 150);
  ses.tone(660, 150);
  while (uzaklik.distanceCm() < ESIK + 5) {   // kutu kalkana kadar bekle
    delay(50);
  }
  delay(1000);                                // elini çekmen için
  isik(0, 60, 0);
  sonGorme = millis();
}

void setup() {
  pinMode(A7, INPUT);
  dugmeBekle();
  isik(0, 60, 0);
  sonGorme = millis();
}

void loop() {
  if (uzaklik.distanceCm() < ESIK) {
    paketBekle();
  } else if (millis() - sonGorme > KAYIP) {   // yol bitti: teslimat tamam
    sur(0, 0);
    isik(0, 0, 100);
    ses.tone(523, 200);
    ses.tone(659, 200);
    ses.tone(784, 400);
    dugmeBekle();                             // yeni tur için düğme
    isik(0, 60, 0);
    sonGorme = millis();
  } else {
    cizgiIzle();
  }
}
