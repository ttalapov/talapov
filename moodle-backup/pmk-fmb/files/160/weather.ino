// Метеостанція: DHT22 + LCD; кнопка перемикає екрани «зараз» і «мін / макс»
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

const int BUTTON_PIN = 2;
LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(7, DHT22);
float tMin = 1000;                   // свідомо «неможливі» початкові значення
float tMax = -1000;
float t = NAN;
float h = NAN;
int screen = 0;                      // 0 — зараз, 1 — мін / макс
int lastState = HIGH;
unsigned long lastRead = 0;

void draw() {                        // перемалювати екран
  lcd.clear();
  if (isnan(t)) {
    lcd.print("Sensor error");
    return;
  }
  if (screen == 0) {
    lcd.print("T=");
    lcd.print(t, 1);
    lcd.print((char)223);            // знак градуса з таблиці символів дисплея
    lcd.print("C");
    lcd.setCursor(0, 1);
    lcd.print("H=");
    lcd.print(h, 1);
    lcd.print("%");
  } else {
    lcd.print("Tmin=");
    lcd.print(tMin, 1);
    lcd.setCursor(0, 1);
    lcd.print("Tmax=");
    lcd.print(tMax, 1);
  }
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  lcd.init();
  lcd.backlight();
  dht.begin();
  lcd.print("Starting...");
}

void loop() {
  if (millis() - lastRead >= 2000) { // DHT22 — не частіше ніж раз на 2 с
    lastRead = millis();
    t = dht.readTemperature();
    h = dht.readHumidity();
    if (!isnan(t)) {
      tMin = min(tMin, t);
      tMax = max(tMax, t);
    }
    draw();
  }
  int state = digitalRead(BUTTON_PIN);
  if (state == LOW && lastState == HIGH) {
    screen = 1 - screen;             // 0 → 1 → 0
    draw();
  }
  lastState = state;
  delay(20);
}
