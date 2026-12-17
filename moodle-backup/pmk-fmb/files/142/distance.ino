// Далекомір HC-SR04: відстань у сантиметрах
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

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  Serial.begin(9600);
}

void loop() {
  float cm = readDistance();
  if (cm < 0) {
    Serial.println("No echo");
  } else {
    Serial.print("Distance: ");
    Serial.print(cm, 1);
    Serial.println(" cm");
  }
  delay(200);
}
