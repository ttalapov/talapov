// Модуль NTC-термістора (Wokwi): формула з документації Wokwi
const int TEMP_PIN = A2;
const float BETA = 3950;             // коефіцієнт термістора (атрибут beta)

void setup() {
  Serial.begin(9600);
}

void loop() {
  int n = analogRead(TEMP_PIN);
  float t = 1 / (log(1 / (1023. / n - 1)) / BETA + 1.0 / 298.15) - 273.15;
  Serial.print("T=");
  Serial.println(t, 1);
  delay(1000);
}
