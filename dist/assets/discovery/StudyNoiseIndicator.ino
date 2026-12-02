// Classic 5 V ATmega328P Nano + MAX4466 analog microphone.
// Relative sound indicator; values are ADC counts, not calibrated dB SPL.
#include <EEPROM.h>
#include <math.h>

const byte MIC = A0, GREEN = 2, YELLOW = 3, RED = 4, CAL = 5;
struct Settings { uint32_t magic; float quiet; float noisy; };
Settings cfg;
const uint32_t MAGIC = 0x534E4931;
float level = 0;
byte state = 0;
bool wasPressed = false;
unsigned long pressedAt = 0, lastPrint = 0;

float sampleRms() {
  uint32_t sum = 0, square = 0;
  uint16_t n = 0;
  unsigned long start = micros();
  do {
    uint16_t v = analogRead(MIC);
    sum += v;
    square += (uint32_t)v * v;
    n++;
  } while ((unsigned long)(micros() - start) < 50000UL);
  float mean = (float)sum / n;
  return sqrtf(fmaxf(0, (float)square / n - mean * mean));
}

void show(byte s) {
  digitalWrite(GREEN, s == 0);
  digitalWrite(YELLOW, s == 1);
  digitalWrite(RED, s == 2);
}

void calibrate() {
  // Keep the room at the desired quiet baseline for five seconds.
  float baseline = 0;
  for (byte i = 0; i < 100; i++) {
    show((i / 5) % 3);
    baseline += sampleRms();
  }
  baseline /= 100;
  cfg = {MAGIC, fmaxf(4, baseline * 2), fmaxf(12, baseline * 5)};
  EEPROM.put(0, cfg);
  level = baseline;
  state = 0;
  Serial.println(F("Calibration saved. Validate thresholds in three environments."));
}

void setup() {
  pinMode(GREEN, OUTPUT); pinMode(YELLOW, OUTPUT); pinMode(RED, OUTPUT);
  pinMode(CAL, INPUT_PULLUP);
  Serial.begin(115200);
  EEPROM.get(0, cfg);
  if (cfg.magic != MAGIC || !isfinite(cfg.quiet) || !isfinite(cfg.noisy)
      || cfg.quiet < 1 || cfg.noisy <= cfg.quiet || cfg.noisy > 512) {
    cfg = {MAGIC, 8, 25};
  }
  for (byte s = 0; s < 3; s++) { show(s); delay(250); }
  show(0);
  Serial.println(F("Hold CAL for 2 seconds in a quiet room to calibrate."));
}

void loop() {
  level += 0.2f * (sampleRms() - level);
  // 15% hysteresis prevents flickering around category boundaries.
  if (state == 0 && level > cfg.quiet * 1.15f) state = 1;
  if (state == 1 && level > cfg.noisy * 1.15f) state = 2;
  if (state == 2 && level < cfg.noisy * 0.85f) state = 1;
  if (state == 1 && level < cfg.quiet * 0.85f) state = 0;
  show(state);
  bool pressed = digitalRead(CAL) == LOW;
  if (pressed && !wasPressed) pressedAt = millis();
  if (pressed && (unsigned long)(millis() - pressedAt) >= 2000UL) {
    calibrate();
    while (digitalRead(CAL) == LOW) delay(10);
    pressed = false;
  }
  wasPressed = pressed;
  if ((unsigned long)(millis() - lastPrint) >= 500) {
    lastPrint = millis();
    Serial.print(F("RMS=")); Serial.print(level, 2);
    Serial.print(F(" quiet=")); Serial.print(cfg.quiet, 2);
    Serial.print(F(" noisy=")); Serial.print(cfg.noisy, 2);
    Serial.print(F(" state=")); Serial.println(state);
  }
}
