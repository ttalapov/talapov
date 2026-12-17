// Скінченний автомат: кнопка перемикає стани лампи по колу
const int BUTTON_PIN = 2;
enum State { OFF, MANUAL, AUTO, SLEEP };   // перелік станів
State state = OFF;                   // поточний стан
int lastBtn = HIGH;

void printState() {
  switch (state) {
    case OFF:
      Serial.println("OFF");
      break;
    case MANUAL:
      Serial.println("MANUAL");
      break;
    case AUTO:
      Serial.println("AUTO");
      break;
    case SLEEP:
      Serial.println("SLEEP");
      break;
  }
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(9600);
  printState();
}

void loop() {
  int b = digitalRead(BUTTON_PIN);
  if (b == LOW && lastBtn == HIGH) { // подія «натиснули»
    switch (state) {                 // перехід залежить від поточного стану
      case OFF:
        state = MANUAL;
        break;
      case MANUAL:
        state = AUTO;
        break;
      case AUTO:
        state = SLEEP;
        break;
      case SLEEP:
        state = OFF;
        break;
    }
    printState();
  }
  lastBtn = b;
  delay(20);
}
