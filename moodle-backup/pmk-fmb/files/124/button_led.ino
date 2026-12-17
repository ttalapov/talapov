// Кнопка керує світлодіодом: натиснута — світить, відпущена — ні
const int BUTTON_PIN = 2;      // кнопка: один вивід — D2, другий — GND
const int LED_PIN = 13;        // вбудований світлодіод L

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);   // вхід із підтягуванням до 5 В
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON_PIN) == LOW) {   // LOW — кнопку натиснуто
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
}
