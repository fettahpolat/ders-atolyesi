#include <MeMCore.h>

MeRGBLed led(PORT_7, 2);
MeLightSensor isikSensoru(PORT_6);

int esik;     // bu sayının altı "karanlık"

// İki LED birden: kırmızı, yeşil, mavi (0 kapalı, 255 en parlak).
void isik(int k, int y, int m) {
  led.setColor(0, k, y, m);
  led.show();
}

void setup() {
  long toplam = 0;
  for (int i = 0; i < 10; i++) {        // açılışta odanın ışığını 10 kez ölç
    toplam = toplam + isikSensoru.read();
    delay(50);
  }
  esik = (toplam / 10) * 6 / 10;        // ortalamanın %60'ı
  Serial.begin(115200);
  Serial.print("Esik: ");
  Serial.println(esik);
}

void loop() {
  int deger = isikSensoru.read();       // 0 ile 1023 arası
  Serial.println(deger);
  if (deger < esik) {
    isik(150, 150, 150);                // karanlık: farı yak
  } else {
    isik(0, 0, 0);
  }
  delay(100);
}
