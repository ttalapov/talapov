// Паркувальний датчик: що ближче перешкода, то частіше сигнал
const int TRIG_PIN = 3;
const int ECHO_PIN = 2;

float readDistance() {               // відстань, см; −1 — відлуння немає
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);      // імпульс запуску 10 мкс
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long us = pulseIn(ECHO_PIN, HIGH, 30000);  // тривалість відлуння, мкс
  if (us == 0) return -1;            // за 30 мс відлуння не прийшло
  return us * 0.0343 / 2;            // 0,0343 см/мкс; туди й назад — ділимо на 2
}
const int BUZZER_PIN = 8;
const int NEAR = 10;                 // ближче — безперервний сигнал
const int FAR = 100;                 // далі — тиша

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  float cm = readDistance();
  if (cm < 0 || cm > FAR) {          // далеко або перешкоди немає
    noTone(BUZZER_PIN);
    delay(100);
  } else if (cm < NEAR) {            // зовсім близько
    tone(BUZZER_PIN, 1000);
    delay(100);
  } else {                           // пауза пропорційна відстані
    int pause = map(cm, NEAR, FAR, 50, 600);
    tone(BUZZER_PIN, 1000, 50);
    delay(50 + pause);
  }
}
