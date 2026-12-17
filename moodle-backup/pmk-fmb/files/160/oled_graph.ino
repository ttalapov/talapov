// OLED 128×64 (Wokwi): напруга числом і графік за останні 128 вимірів
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);  // ширина, висота, шина, вивід скидання
byte hist[128];                      // історія: висота стовпчика 0…47
int pos = 0;

void setup() {
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    for (;;) {
    }                                // не вистачило пам’яті або немає дисплея
  }
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  int n = analogRead(A0);
  hist[pos] = map(n, 0, 1023, 0, 47);
  pos = (pos + 1) % 128;
  display.clearDisplay();            // малюємо в пам’яті плати…
  display.setTextSize(2);
  display.setCursor(0, 0);
  display.print(n * 5.0 / 1023.0, 2);
  display.print(" V");
  for (int x = 0; x < 128; x++) {
    int y = hist[(pos + x) % 128];
    display.drawPixel(x, 63 - y, SSD1306_WHITE);
  }
  display.display();                 // …і лише тепер передаємо кадр на дисплей
  delay(50);
}
