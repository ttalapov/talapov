// Регулятор яскравості: потенціометр → map() → ШІМ
const int POT_PIN = A0;
const int LED_PIN = 6;               // вивід ШІМ

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int n = analogRead(POT_PIN);                // 0…1023
  int level = map(n, 0, 1023, 0, 255);        // перерахувати в 0…255
  analogWrite(LED_PIN, level);
}
