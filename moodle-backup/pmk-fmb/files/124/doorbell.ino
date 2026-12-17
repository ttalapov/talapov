// Дзвінок із лічильником гостей і тихим режимом
const int BUTTON_PIN = 2;      // кнопка дзвінка
const int SILENT_PIN = 4;      // перемикач «тихий режим»: замкнено — тихо
const int BUZZER_PIN = 8;
const int LED_PIN = 13;
const int DEBOUNCE_MS = 30;
int guests = 0;
int lastState = HIGH;
bool silent = false;           // прапорець: тихий режим увімкнено?

// Сигнал гостю: звук або (у тихому режимі) три спалахи
void ring() {
  if (!silent) {
    tone(BUZZER_PIN, 659, 300);
    delay(350);
    tone(BUZZER_PIN, 523, 500);
    delay(550);
  } else {
    for (int i = 0; i < 3; i++) {
      digitalWrite(LED_PIN, HIGH);
      delay(150);
      digitalWrite(LED_PIN, LOW);
      delay(150);
    }
  }
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(SILENT_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  silent = (digitalRead(SILENT_PIN) == LOW);
  int state = digitalRead(BUTTON_PIN);
  if (state != lastState) {
    delay(DEBOUNCE_MS);
    state = digitalRead(BUTTON_PIN);
  }
  if (state == LOW && lastState == HIGH) {
    guests++;
    Serial.print("Guests: ");
    Serial.print(guests);
    Serial.println(silent ? " (silent)" : "");
    ring();
    if (guests % 5 == 0 && !silent) {   // кожен п’ятий — довгий сигнал
      tone(BUZZER_PIN, 880, 1000);
      delay(1000);
    }
  }
  lastState = state;
}
