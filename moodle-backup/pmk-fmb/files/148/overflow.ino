// Для допитливих: millis() переповнюється через 49,7 доби — як порівнювати час
const unsigned long INTERVAL = 1000;

void check(unsigned long last, unsigned long now) {
  Serial.print(now - last);                  // скільки минуло, мс
  Serial.print(" ");
  Serial.print(now - last >= INTERVAL);      // правильно
  Serial.print(" ");
  Serial.println(now >= last + INTERVAL);    // неправильно: сума переповнюється
}

void setup() {
  Serial.begin(9600);
  check(4294967000UL, 4294967100UL);         // минуло 100 мс, до переповнення
  check(4294967000UL, 704UL);                // минуло 1000 мс, після переповнення
}

void loop() {
}
