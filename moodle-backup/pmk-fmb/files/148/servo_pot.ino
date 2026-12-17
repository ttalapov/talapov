// Потенціометр задає кут сервоприводу
#include <Servo.h>

const int POT_PIN = A0;
const int SERVO_PIN = 9;
Servo servo;

void setup() {
  servo.attach(SERVO_PIN);
}

void loop() {
  int n = analogRead(POT_PIN);
  int angle = map(n, 0, 1023, 0, 180);
  servo.write(angle);
  delay(15);                         // сервоприводу треба час, щоб повернутися
}
