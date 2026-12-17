// Датчик руху PIR: світлодіод і повідомлення про початок і кінець руху
const int PIR_PIN = 2;               // вихід OUT датчика
const int LED_PIN = 13;
int lastState = LOW;

void setup() {
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(PIR_PIN);  // HIGH — є рух
  digitalWrite(LED_PIN, state);
  if (state == HIGH && lastState == LOW) {
    Serial.println("Motion");
  }
  if (state == LOW && lastState == HIGH) {
    Serial.println("Calm");
  }
  lastState = state;
}
