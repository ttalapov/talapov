// Кнопка вмикає звук: tone() — лише в момент зміни стану
const int BUTTON_PIN = 2;
const int BUZZER_PIN = 8;
bool playing = false;          // прапорець: звук уже грає?

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);
  if (pressed && !playing) {   // щойно натиснули — почати звук
    tone(BUZZER_PIN, 1000);
    playing = true;
  }
  if (!pressed && playing) {   // щойно відпустили — зупинити
    noTone(BUZZER_PIN);
    playing = false;
  }
}
