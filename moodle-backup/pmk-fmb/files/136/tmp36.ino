// Датчик температури TMP36 (Tinkercad): 0,5 В при 0 °C, 10 мВ на градус
const int TEMP_PIN = A2;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int n = analogRead(TEMP_PIN);
  float u = n * 5.0 / 1023.0;        // напруга, В
  float t = (u - 0.5) * 100.0;       // температура, °C
  Serial.print("T=");
  Serial.println(t, 1);
  delay(1000);
}
