// Лічильник натискань із захистом від брязкоту контактів
const int BUTTON_PIN = 2;
const int DEBOUNCE_MS = 30;    // час, поки контакти «брязкотять», мс
int count = 0;
int lastState = HIGH;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(BUTTON_PIN);
  if (state != lastState) {    // стан змінився — чекаємо, поки вщухне
    delay(DEBOUNCE_MS);
    state = digitalRead(BUTTON_PIN);   // і читаємо ще раз
  }
  if (state == LOW && lastState == HIGH) {
    count++;
    Serial.print("Presses: ");
    Serial.println(count);
  }
  lastState = state;
}
