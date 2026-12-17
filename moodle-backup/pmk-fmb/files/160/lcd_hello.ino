// LCD 16×2 з I²C (Wokwi): текст і секунди від запуску
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);  // об’єкт: адреса I²C, стовпці, рядки

void setup() {
  lcd.init();                        // запуск дисплея (близько 1 с)
  lcd.backlight();                   // увімкнути підсвітку
  lcd.setCursor(0, 0);               // стовпець 0, рядок 0
  lcd.print("Hello, PMK!");
  lcd.setCursor(0, 1);
  lcd.print("Uptime:");
}

void loop() {
  lcd.setCursor(8, 1);
  lcd.print(millis() / 1000);        // print() уміє й числа
  lcd.print(" s");
  delay(500);
}
