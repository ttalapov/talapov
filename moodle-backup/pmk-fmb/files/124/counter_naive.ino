// Лічильник натискань: фронт HIGH → LOW, без захисту від брязкоту
const int BUTTON_PIN = 2;
int count = 0;                 // скільки разів натиснули
int lastState = HIGH;          // стан кнопки на попередньому проході

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(BUTTON_PIN);
  if (state == LOW && lastState == HIGH) {   // щойно натиснули
    count++;
    Serial.print("Presses: ");
    Serial.println(count);
  }
  lastState = state;           // запам’ятати для наступного проходу
}
