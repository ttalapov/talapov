// Світло на сходах: кнопка вмикає реле на LIGHT_MS від останнього натискання
const int BUTTON_PIN = 2;
const int RELAY_PIN = 7;             // вхід IN модуля реле
const unsigned long LIGHT_MS = 5000;
unsigned long pressedAt = 0;
bool lightOn = false;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(RELAY_PIN, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON_PIN) == LOW) {
    pressedAt = millis();
    lightOn = true;
  }
  if (lightOn && millis() - pressedAt >= LIGHT_MS) {
    lightOn = false;
  }
  digitalWrite(RELAY_PIN, lightOn);  // HIGH — реле замикає COM і NO
}
