// Тон 440 Гц (нота «ля» першої октави) на виводі 8: 1 с звучить, 1 с тиша
const int BUZZER_PIN = 8;    // п’єзовипромінювач: «+» — D8, «−» — GND

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  tone(BUZZER_PIN, 440);       // почати звук 440 Гц
  delay(1000);
  noTone(BUZZER_PIN);          // зупинити звук
  delay(1000);
}
