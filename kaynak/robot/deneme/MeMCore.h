// mBot kütüphanesinin sanal karşılığı (yalnız deneme için; gerçek kütüphanenin yerine geçmez).
// Sınıf ve işlev adları Makeblock-Libraries başlık dosyalarındaki gibidir. Komutlar dunya.py'ye gider.
#pragma once
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <string>
#include <type_traits>
typedef uint8_t byte;
#define PORT_1 0x01
#define PORT_2 0x02
#define PORT_3 0x03
#define PORT_4 0x04
#define PORT_6 0x06
#define PORT_7 0x07
#define M1 0x09
#define M2 0x0a
#define A7 21
#define INPUT 0
#define OUTPUT 1
#define constrain(a, b, c) ((a) < (b) ? (b) : ((a) > (c) ? (c) : (a)))
static double sor(const std::string &s) {
  printf("%s\n", s.c_str()); fflush(stdout);
  char b[128]; if (!fgets(b, sizeof b, stdin) || b[0] == 'X') exit(0);
  return atof(b);
}
static std::string S(double v) { char b[40]; snprintf(b, sizeof b, "%g", v); return b; }
inline void delay(unsigned long ms) { sor("delay " + S(ms)); }
inline unsigned long millis() { return (unsigned long)sor("millis"); }
inline void pinMode(uint8_t, uint8_t) {}
inline int analogRead(uint8_t p) { return (int)sor("analog " + S(p)); }
inline long random(long a) { return a > 0 ? rand() % a : 0; }
inline long random(long a, long b) { return a + random(b - a); }
struct String { std::string s; String(const char *c = "") : s(c) {} bool operator==(const char *c) const { return s == c; } };
struct Seri { void begin(long) {} template <class T> void print(T) {} template <class T> void println(T) {} };
__attribute__((unused)) static Seri Serial;
class MeDCMotor { uint8_t p; public: MeDCMotor(uint8_t port) : p(port) {}
  void run(int16_t h) { if (h < -255 || h > 255) { fprintf(stderr, "hız aralık dışı %d\n", h); exit(3); } sor("motor " + S(p) + " " + S(h)); }
  void stop() { run(0); } };
class MeRGBLed { public: MeRGBLed(uint8_t port, uint8_t adet) { if (port != PORT_7 || adet != 2) exit(4); }
  int k = 0, y = 0, m = 0;
  bool setColor(uint8_t, uint8_t r, uint8_t g, uint8_t b) { k = r; y = g; m = b; return true; }
  void fillPixelsBak(uint8_t, uint8_t, uint8_t) {}
  void show() { sor("isik " + S(k) + " " + S(y) + " " + S(m)); } };
class MeBuzzer { public: void tone(uint16_t f, uint32_t sure = 0) { if (!sure) exit(5); sor("ses " + S(f) + " " + S(sure)); } void noTone() {} };
class MeUltrasonicSensor { public: MeUltrasonicSensor(uint8_t p) { if (p != PORT_3) exit(6); } double distanceCm(uint16_t = 400) { return sor("uzaklik"); } };
class MeLineFollower { public: MeLineFollower(uint8_t p) { if (p != PORT_2) exit(7); } uint8_t readSensors() { return (uint8_t)sor("cizgi"); } };
class MeLightSensor { public: MeLightSensor(uint8_t p) { if (p != PORT_6) exit(8); } int16_t read() { return (int16_t)sor("isiksensor"); } };
#define IR_BUTTON_UP 0x40
#define IR_BUTTON_DOWN 0x19
#define IR_BUTTON_LEFT 0x07
#define IR_BUTTON_RIGHT 0x09
#define IR_BUTTON_A 0x45
class MeIR { public: void begin() {} void loop() { sor("irloop"); }
  bool keyPressed(unsigned char r) { return sor("irtus " + S(r)) != 0; }
  void sendString(String v) { sor("irgonder"); (void)v; }
  String getString() { return sor("iral") != 0 ? String("DANS") : String(""); } };
