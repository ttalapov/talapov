// Для допитливих: середнє з 16 вимірів зменшує шум
const int TEMP_PIN = A2;
const int SAMPLES = 16;

float readTemp() {
  return (analogRead(TEMP_PIN) * 5.0 / 1023.0 - 0.5) * 100.0;
}

float readTempAvg() {
  float sum = 0;
  for (int i = 0; i < SAMPLES; i++) {
    sum += readTemp();
  }
  return sum / SAMPLES;
}

void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.print(readTemp(), 1);       // один вимір
  Serial.print(" ");
  Serial.println(readTempAvg(), 1);  // середнє з 16
  delay(100);
}
