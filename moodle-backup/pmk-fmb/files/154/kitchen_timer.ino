// Кухонний таймер: +10 с, старт/пауза, відлік ММ:СС, сигнал наприкінці
#include <TM1637Display.h>

const int CLK_PIN = 2;
const int DIO_PIN = 3;
const int ADD_PIN = 4;               // кнопка «+10 с»
const int START_PIN = 5;             // кнопка «старт / пауза»
const int BUZZER_PIN = 8;
TM1637Display display(CLK_PIN, DIO_PIN);
int seconds = 0;                     // скільки лишилося
bool running = false;
unsigned long lastTick = 0;
int lastAdd = HIGH;
int lastStart = HIGH;

void show(int s) {                   // ММ:СС на індикаторі
  display.showNumberDecEx((s / 60) * 100 + s % 60, 0b01000000, true);
}

void setup() {
  pinMode(ADD_PIN, INPUT_PULLUP);
  pinMode(START_PIN, INPUT_PULLUP);
  display.setBrightness(5);
  show(seconds);
}

void loop() {
  int add = digitalRead(ADD_PIN);
  int start = digitalRead(START_PIN);
  if (add == LOW && lastAdd == HIGH && !running) {     // фронт натискання (Тема #04)
    seconds = min(seconds + 10, 5999);
    show(seconds);
  }
  if (start == LOW && lastStart == HIGH && seconds > 0) {
    running = !running;
    lastTick = millis();
  }
  lastAdd = add;
  lastStart = start;
  if (running && millis() - lastTick >= 1000) {        // ще одна секунда (Тема #08)
    lastTick += 1000;
    seconds--;
    show(seconds);
    if (seconds == 0) {
      running = false;
      for (int i = 0; i < 3; i++) {                    // три сигнали
        tone(BUZZER_PIN, 2000, 200);
        delay(400);
      }
    }
  }
  delay(20);                                           // проти брязкоту
}
