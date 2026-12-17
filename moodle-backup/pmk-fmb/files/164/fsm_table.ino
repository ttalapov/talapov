// Для допитливих: переходи автомата — у масиві, а не в switch
const int BUTTON_PIN = 2;
enum State { OFF, MANUAL, AUTO, SLEEP };
const State NEXT[] = {MANUAL, AUTO, SLEEP, OFF};   // NEXT[стан] — наступний стан
const char* NAMES[] = {"OFF", "MANUAL", "AUTO", "SLEEP"};
State state = OFF;
int lastBtn = HIGH;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println(NAMES[state]);
}

void loop() {
  int b = digitalRead(BUTTON_PIN);
  if (b == LOW && lastBtn == HIGH) {
    state = NEXT[state];             // увесь switch — один рядок
    Serial.println(NAMES[state]);
  }
  lastBtn = b;
  delay(20);
}
