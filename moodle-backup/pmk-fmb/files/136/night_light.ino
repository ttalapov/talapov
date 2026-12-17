// Нічник: один поріг — світлодіод мерехтить у сутінках
const int LDR_PIN = A1;              // дільник: фоторезистор до 5 В, 10 кОм до GND
const int LED_PIN = 13;
const int DARK = 300;                // темніше — менше число

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int light = analogRead(LDR_PIN);
  if (light < DARK) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  delay(50);
}
