// Біжучий вогонь: світлодіоди на виводах із масиву вмикаються по черзі
const int LEDS[] = {2, 3, 4, 5, 6, 7};             // виводи лінійки
const int N = sizeof(LEDS) / sizeof(LEDS[0]);      // скільки їх
const int STEP_MS = 150;                           // крок вогника, мс

void setup() {
  for (int i = 0; i < N; i++) {
    pinMode(LEDS[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < N; i++) {
    digitalWrite(LEDS[i], HIGH);     // увімкнути поточний
    delay(STEP_MS);
    digitalWrite(LEDS[i], LOW);      // вимкнути й перейти далі
  }
}
