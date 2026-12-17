// Прототип: перевірка кожного компонента лампи окремо
const int BUTTON_PIN = 2;
const int POT_PIN = A0;
const int LDR_PIN = A1;
const int LED_PIN = 9;
const int BUZZER_PIN = 8;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("LED test");        // виходи — по черзі
  for (int l = 0; l <= 255; l += 85) {
    analogWrite(LED_PIN, l);
    delay(200);
  }
  analogWrite(LED_PIN, 0);
  Serial.println("Buzzer test");
  tone(BUZZER_PIN, 1000, 200);
  delay(300);
}

void loop() {                        // входи — числами в монітор порту
  Serial.print("pot=");
  Serial.print(analogRead(POT_PIN));
  Serial.print(" ldr=");
  Serial.print(analogRead(LDR_PIN));
  Serial.print(" btn=");
  Serial.println(digitalRead(BUTTON_PIN));
  delay(500);
}
