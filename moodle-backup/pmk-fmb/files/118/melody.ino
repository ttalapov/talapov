// Мелодія з масивів: перша фраза «Оди до радості» (Л. ван Бетховен)
const int BUZZER_PIN = 8;
const int NOTE_C4 = 262, NOTE_D4 = 294, NOTE_E4 = 330;
const int NOTE_F4 = 349, NOTE_G4 = 392;

// ноти й тривалості — два масиви однакової довжини
const int NOTES[] = {NOTE_E4, NOTE_E4, NOTE_F4, NOTE_G4,
                     NOTE_G4, NOTE_F4, NOTE_E4, NOTE_D4,
                     NOTE_C4, NOTE_C4, NOTE_D4, NOTE_E4,
                     NOTE_E4, NOTE_D4, NOTE_D4};
const int DURS[]  = {300, 300, 300, 300, 300, 300, 300, 300,
                     300, 300, 300, 300, 450, 150, 600};
const int N = sizeof(NOTES) / sizeof(NOTES[0]);
const int GAP_MS = 50;         // коротка тиша між нотами

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  for (int i = 0; i < N; i++) {
    tone(BUZZER_PIN, NOTES[i], DURS[i]);
    delay(DURS[i] + GAP_MS);
  }
  delay(1500);                 // пауза перед повтором
}
