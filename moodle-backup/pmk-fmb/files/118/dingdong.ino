// Дверний дзвінок «дінь-дон»: дві ноти й пауза
const int BUZZER_PIN = 8;
const int NOTE_E5 = 659;       // мі другої октави, Гц
const int NOTE_C5 = 523;       // до другої октави, Гц

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  tone(BUZZER_PIN, NOTE_E5, 300);   // «дінь» 300 мс
  delay(350);                       // tone() не чекає — чекаємо самі
  tone(BUZZER_PIN, NOTE_C5, 500);   // «дон» 500 мс
  delay(550);
  delay(2000);                      // тиша до наступного дзвінка
}
