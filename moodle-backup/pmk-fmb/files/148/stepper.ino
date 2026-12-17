// Кроковий двигун через драйвер A4988 (Wokwi): оберт уперед, пів оберту назад
const int DIR_PIN = 2;               // напрямок
const int STEP_PIN = 3;              // імпульс — один крок (1,8°)
const int STEPS_PER_REV = 200;

void steps(int count, int us) {      // count кроків, us — мкс на пів кроку
  for (int i = 0; i < count; i++) {
    digitalWrite(STEP_PIN, HIGH);
    delayMicroseconds(us);
    digitalWrite(STEP_PIN, LOW);
    delayMicroseconds(us);
  }
}

void setup() {
  pinMode(DIR_PIN, OUTPUT);
  pinMode(STEP_PIN, OUTPUT);
}

void loop() {
  digitalWrite(DIR_PIN, HIGH);       // за годинниковою стрілкою
  steps(STEPS_PER_REV, 1000);        // оберт за 0,4 с
  delay(500);
  digitalWrite(DIR_PIN, LOW);        // проти
  steps(STEPS_PER_REV / 2, 2000);    // пів оберту повільніше
  delay(500);
}
