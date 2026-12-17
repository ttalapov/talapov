// Переривання: швидкі імпульси датчика рахують і опитуванням, і перериванням
const int SENSOR_PIN = 2;            // D2 — переривання INT0 (є ще D3 — INT1)
volatile unsigned long isrCount = 0; // volatile: змінюється в обробнику переривання
unsigned long pollCount = 0;
int last = HIGH;

void onPulse() {                     // обробник: коротко, без delay() і Serial
  isrCount++;
}

void setup() {
  pinMode(SENSOR_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(SENSOR_PIN), onPulse, FALLING);
  Serial.begin(9600);
}

void loop() {
  int s = digitalRead(SENSOR_PIN);   // опитування: бачить лише те, що застав
  if (s == LOW && last == HIGH) pollCount++;
  last = s;
  delay(50);                         // «повільна» робота, наприклад оновлення дисплея
  if (millis() >= 2000) {
    noInterrupts();                  // прочитати багатобайтову змінну без перешкод
    unsigned long c = isrCount;
    interrupts();
    Serial.print("poll=");
    Serial.print(pollCount);
    Serial.print(" isr=");
    Serial.println(c);
    while (true) {
    }                                // зупинитися після звіту
  }
}
