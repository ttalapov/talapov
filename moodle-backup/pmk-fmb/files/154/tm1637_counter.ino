// Чотирирозрядний індикатор TM1637 (Wokwi): лічильник і час
#include <TM1637Display.h>

const int CLK_PIN = 2;
const int DIO_PIN = 3;
TM1637Display display(CLK_PIN, DIO_PIN);   // об’єкт: виводи CLK і DIO

void setup() {
  display.setBrightness(5);          // яскравість 0…7
}

void loop() {
  for (int n = 7; n <= 12; n++) {    // число без нулів попереду
    display.showNumberDec(n);
    delay(300);
  }
  display.showNumberDecEx(905, 0b01000000, true);  // 09:05 — двокрапка й нулі попереду
  delay(1000);
}
