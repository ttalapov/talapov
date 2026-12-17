// LCD 16×2 з I²C у Tinkercad: інша бібліотека, той самий print()
#include <Adafruit_LiquidCrystal.h>

Adafruit_LiquidCrystal lcd(0);       // модуль I²C Tinkercad: адреса 0x20 (номер 0)

void setup() {
  lcd.begin(16, 2);                  // замість init()
  lcd.setBacklight(1);               // замість backlight()
  lcd.setCursor(0, 0);
  lcd.print("Hello, PMK!");
  lcd.setCursor(0, 1);
  lcd.print("Uptime:");
}

void loop() {
  lcd.setCursor(8, 1);
  lcd.print(millis() / 1000);
  lcd.print(" s");
  delay(500);
}
