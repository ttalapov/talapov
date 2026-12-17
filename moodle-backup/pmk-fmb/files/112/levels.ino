// Рівні ШІМ: на виводах 9 і 5 по черзі значення 0, 64, 128, 191, 255
const int PIN_A = 9;           // ШІМ ≈ 490 Гц
const int PIN_B = 5;           // ШІМ ≈ 980 Гц
const int LEVELS[] = {0, 64, 128, 191, 255};
const int N = sizeof(LEVELS) / sizeof(LEVELS[0]);

void setup() {
  pinMode(PIN_A, OUTPUT);
  pinMode(PIN_B, OUTPUT);
}

void loop() {
  for (int i = 0; i < N; i++) {
    analogWrite(PIN_A, LEVELS[i]);
    analogWrite(PIN_B, LEVELS[i]);
    delay(200);
  }
}
