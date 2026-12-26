#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeUltrasonicSensor uzaklik(PORT_3);

const float HEDEF = 20;    // önündekiyle arasında kalsın istediğim uzaklık (cm)
const float KP = 9;        // düzeltme katsayısı: hata 1 cm büyürse hız 9 artar
const int EN_AZ = 60;      // bunun altında motor dönmüyor
const int EN_COK = 180;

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
  float d = uzaklik.distanceCm();
  float hata = d - HEDEF;           // artı: uzak kaldı, eksi: çok yaklaştı

  if (d > 80 || abs(hata) < 1.5) {  // kimse yok ya da tam yerinde
    sur(0, 0);
  } else {
    int hiz = hata * KP;
    if (hiz > 0) {
      hiz = constrain(hiz, EN_AZ, EN_COK);
    } else {
      hiz = constrain(hiz, -EN_COK, -EN_AZ);
    }
    sur(hiz, hiz);
  }
  delay(30);
}
