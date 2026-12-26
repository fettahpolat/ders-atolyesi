#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeUltrasonicSensor uzaklik(PORT_3);

enum Durum { BEKLE, DEVRIYE, DONUS, ALARM };   // robotun dört hâli
Durum durum = BEKLE;
unsigned long giris = 0;                       // bu hâle ne zaman girdi

const int HIZ = 100;
const unsigned long YOL = 2500;                // bir yöne yürüme süresi (ms)
const unsigned long YARIM_TUR = 1150;          // 180 derece dönüş süresi (ms)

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

void gec(Durum yeni) {
  durum = yeni;
  giris = millis();
}

bool dugmeyeBasildi() {
  if (analogRead(A7) > 10) {
    return false;
  }
  while (analogRead(A7) < 10) {                // parmak kalksın
  }
  delay(50);
  return true;
}

void setup() {
  pinMode(A7, INPUT);
}

void loop() {
  unsigned long gecen = millis() - giris;

  switch (durum) {
    case BEKLE:
      sur(0, 0);
      isik(0, 0, 20);
      if (dugmeyeBasildi()) gec(DEVRIYE);
      break;

    case DEVRIYE:
      sur(HIZ, HIZ);
      isik(0, 60, 0);
      if (uzaklik.distanceCm() < 25) gec(ALARM);
      else if (gecen > YOL) gec(DONUS);
      else if (dugmeyeBasildi()) gec(BEKLE);
      break;

    case DONUS:
      sur(HIZ, -HIZ);
      isik(60, 30, 0);
      if (gecen > YARIM_TUR) gec(DEVRIYE);
      break;

    case ALARM:
      sur(0, 0);
      isik(120, 0, 0);
      ses.tone(900, 120);
      isik(0, 0, 0);
      ses.tone(600, 120);
      if (gecen > 3000 && uzaklik.distanceCm() > 30) gec(DEVRIYE);
      else if (dugmeyeBasildi()) gec(BEKLE);
      break;
  }
}
