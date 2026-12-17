// Матриця 8×8 на MAX7219 (Wokwi): усмішка й серце по черзі
#include <LedControl.h>

LedControl lc(11, 13, 10, 1);        // DIN, CLK, CS, кількість модулів
const byte SMILE[8] = {
  0b00111100,
  0b01000010,
  0b10100101,
  0b10000001,
  0b10100101,
  0b10011001,
  0b01000010,
  0b00111100
};
const byte HEART[8] = {
  0b00000000,
  0b01100110,
  0b11111111,
  0b11111111,
  0b01111110,
  0b00111100,
  0b00011000,
  0b00000000
};

void showImage(const byte img[8]) {  // масив байтів — рядки зображення
  for (int row = 0; row < 8; row++) {
    lc.setRow(0, row, img[row]);
  }
}

void setup() {
  lc.shutdown(0, false);             // MAX7219 стартує вимкненим — увімкнути
  lc.setIntensity(0, 8);             // яскравість 0…15
  lc.clearDisplay(0);
}

void loop() {
  showImage(SMILE);
  delay(1000);
  showImage(HEART);
  delay(1000);
}
