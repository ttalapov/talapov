// Двигун постійного струму через L293D (Tinkercad): напрямок і швидкість
const int EN_PIN = 5;                // ENABLE 1,2 — ШІМ, швидкість
const int IN1_PIN = 7;               // INPUT 1 і INPUT 2 — напрямок
const int IN2_PIN = 8;

void motor(int speed) {              // −255…255: знак — напрямок, модуль — швидкість
  digitalWrite(IN1_PIN, speed > 0);
  digitalWrite(IN2_PIN, speed < 0);
  analogWrite(EN_PIN, abs(speed));
}

void setup() {
  pinMode(EN_PIN, OUTPUT);
  pinMode(IN1_PIN, OUTPUT);
  pinMode(IN2_PIN, OUTPUT);
}

void loop() {
  motor(150);                        // уперед, ~60% швидкості
  delay(2000);
  motor(0);                          // стоп
  delay(1000);
  motor(-255);                       // назад, повна швидкість
  delay(2000);
  motor(0);
  delay(1000);
}
