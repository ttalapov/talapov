// Вольтметр: напруга числом і шкалою з власного символу
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
byte block[8] = {                    // власний символ 5×8: заповнена клітинка
  0b11111,
  0b11111,
  0b11111,
  0b11111,
  0b11111,
  0b11111,
  0b11111,
  0b11111
};

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.createChar(0, block);          // символ із кодом 0
}

void loop() {
  float u = analogRead(A0) * 5.0 / 1023.0;
  lcd.setCursor(0, 0);
  lcd.print("U = ");
  lcd.print(u, 2);                   // 2 знаки після крапки
  lcd.print(" V  ");                 // пробіли стирають залишки довшого числа
  int cells = round(u / 5.0 * 16);   // 0…16 клітинок шкали
  lcd.setCursor(0, 1);
  for (int i = 0; i < 16; i++) {
    if (i < cells) {
      lcd.write(0);                  // власний символ — write(), не print()
    } else {
      lcd.print(' ');
    }
  }
  delay(200);
}
