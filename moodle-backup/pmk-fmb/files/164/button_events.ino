// Дві задачі без delay(): кнопка (коротке й довге натискання) і блимання
const int BUTTON_PIN = 2;
const int LED_PIN = 13;
const unsigned long LONG_MS = 1000;  // з якої тривалості натискання — довге
enum Event { NONE, SHORT_PRESS, LONG_PRESS };
int lastBtn = HIGH;
unsigned long pressedAt = 0;
bool longSent = false;
unsigned long lastBlink = 0;
bool ledOn = false;

Event readButton() {                 // задача «кнопка»: повертає подію
  unsigned long now = millis();
  int b = digitalRead(BUTTON_PIN);
  Event e = NONE;
  if (b == LOW && lastBtn == HIGH) { // натиснули — запам’ятати час
    pressedAt = now;
    longSent = false;
  }
  if (b == LOW && !longSent && now - pressedAt >= LONG_MS) {
    e = LONG_PRESS;                  // тримають довго — подія ще до відпускання
    longSent = true;
  }
  if (b == HIGH && lastBtn == LOW && !longSent && now - pressedAt >= 30) {
    e = SHORT_PRESS;                 // відпустили швидко (30 мс — проти брязкоту)
  }
  lastBtn = b;
  return e;
}

void blinkTask() {                   // задача «блимання»: 250 мс світить, 250 ні
  if (millis() - lastBlink >= 250) {
    lastBlink = millis();
    ledOn = !ledOn;
    digitalWrite(LED_PIN, ledOn);
  }
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Event e = readButton();
  if (e == SHORT_PRESS) Serial.println("SHORT");
  if (e == LONG_PRESS) Serial.println("LONG");
  blinkTask();
}
