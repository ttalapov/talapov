// Шлагбаум: кнопка відкриває, через OPEN_MS закривається; рух плавний, без delay()
#include <Servo.h>

const int BUTTON_PIN = 2;
const int SERVO_PIN = 9;
const int LED_PIN = 12;              // червоний: шлагбаум не закритий
const int CLOSED = 0;                // кути, градуси
const int OPENED = 90;
const unsigned long OPEN_MS = 3000;  // скільки тримати відкритим
const unsigned long STEP_MS = 10;    // 1° кожні 10 мс
const unsigned long BLINK_MS = 250;
Servo servo;
int angle = CLOSED;                  // поточний кут
int target = CLOSED;                 // куди рухаємося
unsigned long pressedAt = 0;
unsigned long lastStep = 0;
unsigned long lastBlink = 0;
bool ledOn = false;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  servo.attach(SERVO_PIN);
  servo.write(angle);
}

void loop() {
  unsigned long now = millis();
  if (digitalRead(BUTTON_PIN) == LOW) {   // кнопку натиснуто — відкрити
    target = OPENED;
    pressedAt = now;                      // відлік OPEN_MS — від останнього натискання
  }
  if (target == OPENED && now - pressedAt >= OPEN_MS) {
    target = CLOSED;                      // час минув — закрити
  }
  if (angle != target && now - lastStep >= STEP_MS) {
    lastStep = now;                       // плавний рух: один градус за крок
    if (target > angle) {
      angle++;
    } else {
      angle--;
    }
    servo.write(angle);
  }
  if (angle != CLOSED) {                  // не закрито — блимати
    if (now - lastBlink >= BLINK_MS) {
      lastBlink = now;
      ledOn = !ledOn;
      digitalWrite(LED_PIN, ledOn);
    }
  } else {
    ledOn = false;
    digitalWrite(LED_PIN, LOW);
  }
}
