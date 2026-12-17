// Гральний кубик: кнопка — «обертання» і випадкове число 1…6
const int SEG[7] = {2, 3, 4, 5, 6, 7, 8};  // виводи сегментів a, b, c, d, e, f, g
const int ON = LOW;                  // спільний анод: сегмент світить від LOW
const byte DIGITS[10] = {            // біт 0 — сегмент a, …, біт 6 — сегмент g
  0b00111111,  // 0
  0b00000110,  // 1
  0b01011011,  // 2
  0b01001111,  // 3
  0b01100110,  // 4
  0b01101101,  // 5
  0b01111101,  // 6
  0b00000111,  // 7
  0b01111111,  // 8
  0b01101111   // 9
};

void showDigit(int n) {              // показати цифру n (0…9)
  for (int i = 0; i < 7; i++) {
    bool lit = bitRead(DIGITS[n], i);   // чи світить сегмент i
    digitalWrite(SEG[i], lit ? ON : !ON);
  }
}
const int BUTTON_PIN = 9;

void setup() {
  for (int i = 0; i < 7; i++) {
    pinMode(SEG[i], OUTPUT);
  }
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  randomSeed(analogRead(A0));        // A0 нікуди не під’єднано — «шум» для початку послідовності
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(BUTTON_PIN) == LOW) {
    for (int i = 0; i < 10; i++) {   // «обертання»: 10 випадкових цифр
      showDigit(random(1, 7));
      delay(50);
    }
    int value = random(1, 7);        // 1…6: верхня межа не входить
    showDigit(value);
    Serial.println(value);
    while (digitalRead(BUTTON_PIN) == LOW) {
    }                                // чекати, поки кнопку відпустять
  }
}
