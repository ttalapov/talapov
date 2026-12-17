// Дихання: світлодіод на виводі 9 плавно вмикається й вимикається
const int LED_PIN = 9;         // вивід із ШІМ (позначка ~ на платі)
const int STEP_MS = 8;         // пауза на одному рівні яскравості, мс

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  for (int b = 0; b <= 255; b++) {     // яскравість росте 0 → 255
    analogWrite(LED_PIN, b);
    delay(STEP_MS);
  }
  for (int b = 255; b >= 0; b--) {     // і спадає 255 → 0
    analogWrite(LED_PIN, b);
    delay(STEP_MS);
  }
}
