#include <MeMCore.h>

MeRGBLed led(PORT_7, 2);
MeBuzzer ses;
MeUltrasonicSensor uzaklik(PORT_3);

// İki LED birden: kırmızı, yeşil, mavi (0 kapalı, 255 en parlak).
void isik(int k, int y, int m) {
  led.setColor(0, k, y, m);
  led.show();
}

void setup() {
  Serial.begin(115200);
}

void loop() {
  float d = uzaklik.distanceCm();   // santimetre; yankı gelmezse 400 yazar
  Serial.println(d);

  if (d < 10) {                     // çok yakın: kesintisiz ses
    isik(100, 0, 0);
    ses.tone(1000, 200);
  } else if (d < 40) {              // yaklaştıkça bipler sıklaşır
    isik(100, 50, 0);
    ses.tone(1000, 60);
    delay(d * 12);
  } else {                          // uzak: sessiz
    isik(0, 80, 0);
    delay(100);
  }
}
