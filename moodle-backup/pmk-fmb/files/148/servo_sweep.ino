// Сервопривід: три положення по черзі
#include <Servo.h>

const int SERVO_PIN = 9;
Servo servo;                         // об’єкт сервоприводу

void setup() {
  servo.attach(SERVO_PIN);           // сигнал керування — на вивід 9
}

void loop() {
  servo.write(0);                    // кут, градуси
  delay(1000);
  servo.write(90);
  delay(1000);
  servo.write(180);
  delay(1000);
}
