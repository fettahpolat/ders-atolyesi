#include <MeMCore.h>

MeDCMotor solMotor(M1);
MeDCMotor sagMotor(M2);
MeBuzzer ses;
MeIR kumanda;

const int HIZ = 140;

// Tekerlerin hızı: -255 ile 255 arası. Sol motor ters takılı, o yüzden eksi.
void sur(int sol, int sag) {
  solMotor.run(-sol);
  sagMotor.run(sag);
}

void setup() {
  kumanda.begin();
}

void loop() {
  kumanda.loop();       // kumandadan gelen sinyali oku

  if (kumanda.keyPressed(IR_BUTTON_UP)) {
    sur(HIZ, HIZ);
  } else if (kumanda.keyPressed(IR_BUTTON_DOWN)) {
    sur(-HIZ, -HIZ);
  } else if (kumanda.keyPressed(IR_BUTTON_LEFT)) {
    sur(-HIZ, HIZ);
  } else if (kumanda.keyPressed(IR_BUTTON_RIGHT)) {
    sur(HIZ, -HIZ);
  } else if (kumanda.keyPressed(IR_BUTTON_A)) {
    sur(0, 0);
    ses.tone(600, 200);         // korna
  } else {
    sur(0, 0);                  // tuş bırakıldı: dur
  }
}
