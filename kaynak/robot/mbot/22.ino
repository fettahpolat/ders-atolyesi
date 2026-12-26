#include <MeMCore.h>

// ---------- 1. Parçalar ----------
MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeUltrasonicSensor uzaklik(PORT_3);
MeLineFollower cizgi(PORT_2);

// ---------- 2. Ayarlar (hepsi burada dursun) ----------
const int HIZ = 110;
const int ESIK = 20;
const unsigned long GOREV_SURESI = 60000;     // 60 saniye

bool calisiyor = false;
unsigned long basladi = 0;

// ---------- 3. Küçük işler ----------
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

bool basildi() {
  return analogRead(A7) < 10;
}

void baslat() {
  delay(500);
  basladi = millis();
  calisiyor = true;
}

void durdur() {
  sur(0, 0);
  isik(0, 0, 40);
  ses.tone(440, 200);
  calisiyor = false;
  delay(500);
}

// ---------- 4. Görev: kendi projeni buraya yaz ----------
void gorev() {
  if (uzaklik.distanceCm() < ESIK) {
    sur(0, 0);
    isik(100, 0, 0);
  } else {
    sur(HIZ, HIZ);
    isik(0, 60, 0);
  }
}

// ---------- 5. Ana akış (değiştirmen gerekmez) ----------
void setup() {
  pinMode(A7, INPUT);
  isik(0, 0, 40);
}

void loop() {
  if (!calisiyor) {
    if (basildi()) baslat();
  } else if (basildi() || millis() - basladi > GOREV_SURESI) {
    durdur();
  } else {
    gorev();
  }
}
