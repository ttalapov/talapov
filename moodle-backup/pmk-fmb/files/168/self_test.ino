// Самоперевірка лампи: якщо під час ввімкнення кнопку натиснуто — перевірити компоненти
const int BUTTON_PIN = 2;
const int POT_PIN = A0;
const int LDR_PIN = A1;
const int LED_PIN = 9;
const int BUZZER_PIN = 8;

bool inRange(int v) {                // 0 чи 1023 — обрив або замикання дільника
  return v > 5 && v < 1018;
}

void selfTest() {
  Serial.println("SELF TEST");
  for (int i = 0; i <= 255; i += 51) {   // світлодіод: яскравість від 0 до 255
    analogWrite(LED_PIN, i);
    delay(200);
  }
  analogWrite(LED_PIN, 0);
  tone(BUZZER_PIN, 1000, 300);       // звук
  delay(400);
  int ldr = analogRead(LDR_PIN);
  Serial.print("LDR=");
  Serial.print(ldr);
  Serial.println(inRange(ldr) ? " ok" : " FAIL");
  Serial.print("POT=");
  Serial.println(analogRead(POT_PIN));   // будь-яке значення допустиме
  Serial.println("Release button");
  while (digitalRead(BUTTON_PIN) == LOW) {   // чекати відпускання, щоб не було події
  }
  Serial.println("BTN ok");
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  if (digitalRead(BUTTON_PIN) == LOW) {  // кнопку натиснуто під час ввімкнення
    selfTest();
  }
  Serial.println("Ready");
}

void loop() {
  // основна програма лампи (Тема #11)
}
