// Для допитливих: сканер шини I²C — які адреси відповідають
#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {   // 0 — пристрій відповів
      Serial.print("Found 0x");
      Serial.println(addr, HEX);
    }
  }
  Serial.println("Done");
}

void loop() {
}
