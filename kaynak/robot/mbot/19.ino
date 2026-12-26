#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeUltrasonicSensor uzaklik(PORT_3);

const int HIZ = 110;
const int ESIK = 25;

unsigned long sonCakma = 0;     // ışık en son ne zaman değişti
bool kirmiziMi = false;

unsigned long donusBitis = 0;   // bu ana kadar dönmeyi sürdür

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

// İş 1: çeyrek saniyede bir rengi değiştir. Beklemez, bakıp geçer.
void cakar() {
  if (millis() - sonCakma >= 250) {
    sonCakma = millis();
    kirmiziMi = !kirmiziMi;
    if (kirmiziMi) {
      isik(120, 0, 0);
    } else {
      isik(0, 0, 120);
    }
  }
}

// İş 2: engel yoksa ileri, engel varsa yarım saniye dön.
void devriye() {
  if (millis() < donusBitis) {
    sur(HIZ, -HIZ);
  } else if (uzaklik.distanceCm() < ESIK) {
    donusBitis = millis() + 500;
  } else {
    sur(HIZ, HIZ);
  }
}

void setup() {
  pinMode(A7, INPUT);
  dugmeBekle();
}

void loop() {       // iki iş sırayla, çok hızlı döner; aynı anda gibi görünür
  cakar();
  devriye();
}
