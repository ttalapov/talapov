// Два світлодіоди з різними періодами — без delay()
const int LED1_PIN = 12;
const int LED2_PIN = 13;
const unsigned long PERIOD1 = 500;   // мс між перемиканнями
const unsigned long PERIOD2 = 130;
unsigned long last1 = 0;             // коли востаннє перемикали
unsigned long last2 = 0;
bool on1 = false;
bool on2 = false;

void setup() {
  pinMode(LED1_PIN, OUTPUT);
  pinMode(LED2_PIN, OUTPUT);
}

void loop() {
  unsigned long now = millis();      // мс від запуску програми
  if (now - last1 >= PERIOD1) {      // минуло PERIOD1 — час перемкнути
    last1 = now;
    on1 = !on1;
    digitalWrite(LED1_PIN, on1);
  }
  if (now - last2 >= PERIOD2) {      // другий «таймер» незалежний від першого
    last2 = now;
    on2 = !on2;
    digitalWrite(LED2_PIN, on2);
  }
}
