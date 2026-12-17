// Для допитливих: індикатор через регістр зсуву 74HC595 — три виводи замість семи
const int DATA_PIN = 11;             // DS
const int CLOCK_PIN = 12;            // SH_CP
const int LATCH_PIN = 8;             // ST_CP
const byte DIGITS[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};

void showDigit(int n) {              // Q0 — сегмент a, …, Q6 — сегмент g; спільний катод
  digitalWrite(LATCH_PIN, LOW);
  shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, DIGITS[n]);
  digitalWrite(LATCH_PIN, HIGH);     // переписати біти на виходи разом
}

void setup() {
  pinMode(DATA_PIN, OUTPUT);
  pinMode(CLOCK_PIN, OUTPUT);
  pinMode(LATCH_PIN, OUTPUT);
}

void loop() {
  for (int n = 0; n <= 9; n++) {
    showDigit(n);
    delay(300);
  }
}
