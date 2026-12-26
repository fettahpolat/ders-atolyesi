#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeUltrasonicSensor uzaklik(PORT_3);
MeLineFollower cizgi(PORT_2);

const int HIZ = 110;
const int ESIK = 12;                          // eşyaya bu kadar cm kala dön
const unsigned long GOREV_SURESI = 60000;     // 60 saniye temizlik

unsigned long basladi;
int donusSayisi;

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

void kac() {                     // geri çekil, rastgele bir yöne dön
  sur(0, 0);
  delay(80);
  sur(-HIZ, -HIZ);
  delay(450);
  if (random(2) == 0) {
    sur(HIZ, -HIZ);
  } else {
    sur(-HIZ, HIZ);
  }
  delay(random(450, 950));
  donusSayisi = donusSayisi + 1;
}

void bitir() {
  sur(0, 0);
  isik(0, 0, 100);
  ses.tone(523, 200);
  ses.tone(659, 200);
  ses.tone(784, 400);
  Serial.print("Donus sayisi: ");
  Serial.println(donusSayisi);
}

void setup() {
  pinMode(A7, INPUT);
  Serial.begin(115200);
}

void loop() {
  dugmeBekle();
  basladi = millis();
  donusSayisi = 0;
  isik(0, 60, 0);

  while (millis() - basladi < GOREV_SURESI) {
    if (cizgi.readSensors() != 3) {               // alanın sınırı
      kac();
    } else if (uzaklik.distanceCm() < ESIK) {     // eşya
      kac();
    } else {
      sur(HIZ, HIZ);
    }
  }
  bitir();
}
