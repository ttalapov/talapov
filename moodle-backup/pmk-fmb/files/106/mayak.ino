// Маячок: короткий спалах і довга пауза
const int LED_PIN = 8;         // світлодіод — на виводі D8
const int ON_MS = 200;         // тривалість спалаху, мс
const int OFF_MS = 1300;       // пауза між спалахами, мс

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH); // спалах
  delay(ON_MS);
  digitalWrite(LED_PIN, LOW);  // пауза
  delay(OFF_MS);
}
