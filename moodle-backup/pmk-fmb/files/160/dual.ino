// Два пристрої на одній шині I²C: LCD (0x27) і OLED (0x3C)
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("LCD at 0x27");
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(2);
  oled.setCursor(0, 0);
  oled.print("OLED 0x3C");
  oled.display();
}

void loop() {
}
