// Сигнал SOS азбукою Морзе: · · ·  — — —  · · ·
const int LED_PIN = 8;            // світлодіод — на виводі D8
const int UNIT = 200;             // одиниця часу, мс
const int DOT = UNIT;             // крапка — 1 одиниця
const int DASH = 3 * UNIT;        // тире — 3 одиниці
const int GAP = UNIT;             // пауза між знаками літери — 1
const int LETTER_GAP = 3 * UNIT;  // пауза між літерами — 3
const int WORD_GAP = 7 * UNIT;    // пауза між словами — 7

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  // Літера S: три крапки
  digitalWrite(LED_PIN, HIGH); delay(DOT);
  digitalWrite(LED_PIN, LOW);  delay(GAP);
  digitalWrite(LED_PIN, HIGH); delay(DOT);
  digitalWrite(LED_PIN, LOW);  delay(GAP);
  digitalWrite(LED_PIN, HIGH); delay(DOT);
  digitalWrite(LED_PIN, LOW);  delay(LETTER_GAP);
  // Літера O: три тире
  digitalWrite(LED_PIN, HIGH); delay(DASH);
  digitalWrite(LED_PIN, LOW);  delay(GAP);
  digitalWrite(LED_PIN, HIGH); delay(DASH);
  digitalWrite(LED_PIN, LOW);  delay(GAP);
  digitalWrite(LED_PIN, HIGH); delay(DASH);
  digitalWrite(LED_PIN, LOW);  delay(LETTER_GAP);
  // Літера S: три крапки
  digitalWrite(LED_PIN, HIGH); delay(DOT);
  digitalWrite(LED_PIN, LOW);  delay(GAP);
  digitalWrite(LED_PIN, HIGH); delay(DOT);
  digitalWrite(LED_PIN, LOW);  delay(GAP);
  digitalWrite(LED_PIN, HIGH); delay(DOT);
  digitalWrite(LED_PIN, LOW);  delay(WORD_GAP);  // кінець слова
}
