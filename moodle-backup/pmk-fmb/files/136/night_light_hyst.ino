// Нічник із гістерезисом: увімкнути нижче DARK, вимкнути вище BRIGHT
const int LDR_PIN = A1;
const int LED_PIN = 13;
const int DARK = 300;                // нижче — увімкнути
const int BRIGHT = 340;              // вище — вимкнути
bool on = false;                     // стан нічника

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int light = analogRead(LDR_PIN);
  if (!on && light < DARK) {         // було вимкнено, стало темно
    on = true;
  }
  if (on && light > BRIGHT) {        // було увімкнено, стало світло
    on = false;
  }
  digitalWrite(LED_PIN, on);         // між порогами стан не змінюється
  delay(50);
}
