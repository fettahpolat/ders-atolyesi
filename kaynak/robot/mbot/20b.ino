#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeLineFollower cizgi(PORT_2);

const int HIZ = 130;
const int HAFIF = 70;               // çizgiden yeni kaydıysa içteki teker
const unsigned long SABIR = 120;    // bu kadar ms düzelmezse sert dön

int yon = 0;                        // -1: sola düzelt, 1: sağa düzelt, 0: düz
unsigned long basladi = 0;          // düzeltmeye ne zaman başladı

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

void yonDegistir(int yeni) {
  if (yeni != yon) {
    yon = yeni;
    basladi = millis();
  }
}

void setup() {
  pinMode(A7, INPUT);
  dugmeBekle();
}

void loop() {
  int durum = cizgi.readSensors();
  if (durum == 0) {
    yonDegistir(0);
  } else if (durum == 1) {
    yonDegistir(-1);
  } else if (durum == 2) {
    yonDegistir(1);
  }                                  // 3: yon aynı kalır, robot son yönü hatırlar

  int ic = HAFIF;                    // önce hafif, uzun sürerse sert
  if (millis() - basladi > SABIR) {
    ic = -40;
  }

  if (yon == 0) {
    sur(HIZ, HIZ);
  } else if (yon < 0) {
    sur(ic, HIZ);
  } else {
    sur(HIZ, ic);
  }
}
