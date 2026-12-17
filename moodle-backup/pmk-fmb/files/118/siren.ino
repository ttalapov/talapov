// Сирена зі світлом: власні функції sweep() і beep()
const int BUZZER_PIN = 8;
const int LED_PIN = 13;
const int F_LOW = 600;         // нижня частота, Гц
const int F_HIGH = 1200;       // верхня частота, Гц
const int STEP_HZ = 20;        // крок зміни частоти, Гц
const int STEP_MS = 10;        // тривалість одного кроку, мс

// Плавно змінити частоту від from до to; світлодіод — стан led
void sweep(int from, int to, int led) {
  digitalWrite(LED_PIN, led);
  int step = (to > from) ? STEP_HZ : -STEP_HZ;   // угору чи вниз
  for (int f = from; f != to; f += step) {
    tone(BUZZER_PIN, f);
    delay(STEP_MS);
  }
}

// Короткий сигнал: частота freq, тривалість ms
void beep(int freq, int ms) {
  tone(BUZZER_PIN, freq);
  delay(ms);
  noTone(BUZZER_PIN);
}

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  beep(1500, 100);             // сигнал увімкнення
  delay(300);
}

void loop() {
  sweep(F_LOW, F_HIGH, HIGH);  // угору — світлодіод світить
  sweep(F_HIGH, F_LOW, LOW);   // униз — не світить
}
