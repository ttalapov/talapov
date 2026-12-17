// Блимання: світлодіод на виводі D13 вмикається й вимикається
const int LED_PIN = 13;        // вивід, до якого підключено світлодіод

void setup() {
  pinMode(LED_PIN, OUTPUT);    // вивід D13 працює як вихід
}

void loop() {
  digitalWrite(LED_PIN, HIGH); // увімкнути: на виводі 5 В
  delay(500);                  // чекати 500 мс
  digitalWrite(LED_PIN, LOW);  // вимкнути: на виводі 0 В
  delay(500);                  // чекати 500 мс
}
