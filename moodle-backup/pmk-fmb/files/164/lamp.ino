// Настільна лампа зі станами: коротке натискання — OFF → MANUAL → AUTO → SLEEP → OFF, довге — OFF
const int BUTTON_PIN = 2;
const int POT_PIN = A0;              // яскравість у режимі MANUAL
const int LDR_PIN = A1;              // фоторезистор до 5 В, 10 кОм до GND: світліше — більше
const int LED_PIN = 9;               // ШІМ (Timer1; tone() займає Timer2)
const int BUZZER_PIN = 8;
const unsigned long LONG_MS = 1000;  // довге натискання
const unsigned long SLEEP_MS = 10000;  // таймер сну
const unsigned long STEP_MS = 20;    // крок плавної зміни яскравості

enum State { OFF, MANUAL, AUTO, SLEEP };
enum Event { NONE, SHORT_PRESS, LONG_PRESS };
const char* NAMES[] = {"OFF", "MANUAL", "AUTO", "SLEEP"};   // назви станів для журналу
State state = OFF;
int level = 0;                       // поточна яскравість 0…255
int sleepFrom = 0;                   // яскравість на початку сну
unsigned long sleepStart = 0;
unsigned long lastStep = 0;
unsigned long lastReport = 0;
int lastBtn = HIGH;
unsigned long pressedAt = 0;
bool longSent = false;

Event readButton() {                 // та сама функція, що в розділі 5
  unsigned long now = millis();
  int b = digitalRead(BUTTON_PIN);
  Event e = NONE;
  if (b == LOW && lastBtn == HIGH) {
    pressedAt = now;
    longSent = false;
  }
  if (b == LOW && !longSent && now - pressedAt >= LONG_MS) {
    e = LONG_PRESS;
    longSent = true;
  }
  if (b == HIGH && lastBtn == LOW && !longSent && now - pressedAt >= 30) {
    e = SHORT_PRESS;
  }
  lastBtn = b;
  return e;
}

void setState(State s) {             // єдине місце, де змінюється стан
  state = s;
  tone(BUZZER_PIN, s == OFF ? 500 : 1500, 60);
  if (s == SLEEP) {
    sleepStart = millis();
    sleepFrom = level;
  }
  Serial.print("State: ");
  Serial.println(NAMES[s]);
}

int targetLevel() {                  // якою має бути яскравість у поточному стані
  switch (state) {
    case MANUAL:
      return map(analogRead(POT_PIN), 0, 1023, 0, 255);
    case AUTO:
      return map(analogRead(LDR_PIN), 0, 1023, 255, 20);  // темніше — яскравіше
    case SLEEP: {
      unsigned long t = millis() - sleepStart;
      if (t >= SLEEP_MS) {
        setState(OFF);               // сон закінчився
        return 0;
      }
      return sleepFrom - (long)sleepFrom * t / SLEEP_MS;  // рівномірно до нуля
    }
    default:
      return 0;                      // OFF
  }
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("State: OFF");
}

void loop() {
  Event e = readButton();            // задача 1: кнопка → подія
  if (e == LONG_PRESS) {
    setState(OFF);
  }
  if (e == SHORT_PRESS) {            // перехід залежить від стану
    switch (state) {
      case OFF:
        setState(MANUAL);
        break;
      case MANUAL:
        setState(AUTO);
        break;
      case AUTO:
        setState(SLEEP);
        break;
      case SLEEP:
        setState(OFF);
        break;
    }
  }
  unsigned long now = millis();
  if (now - lastStep >= STEP_MS) {   // задача 2: плавно до потрібної яскравості
    lastStep = now;
    int target = targetLevel();
    if (level < target) level = min(level + 5, target);
    if (level > target) level = max(level - 5, target);
    analogWrite(LED_PIN, level);
  }
  if (now - lastReport >= 1000) {    // задача 3: журнал раз на секунду
    lastReport = now;
    Serial.print(NAMES[state]);
    Serial.print(" level=");
    Serial.println(level);
  }
}
