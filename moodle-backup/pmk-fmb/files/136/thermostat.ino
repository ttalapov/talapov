// Термостат із гістерезисом: TMP36, нагрівач (поки що світлодіод)
const int TEMP_PIN = A2;
const int HEATER_PIN = 8;
const float T_ON = 20.0;             // нижче — увімкнути нагрівач
const float T_OFF = 22.0;            // вище — вимкнути
bool heating = false;

float readTemp() {                   // власна функція: температура, °C
  int n = analogRead(TEMP_PIN);
  return (n * 5.0 / 1023.0 - 0.5) * 100.0;
}

void setup() {
  pinMode(HEATER_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float t = readTemp();
  if (!heating && t < T_ON) {
    heating = true;
  }
  if (heating && t > T_OFF) {
    heating = false;
  }
  digitalWrite(HEATER_PIN, heating);
  Serial.print("T=");
  Serial.print(t, 1);
  Serial.print(" heater=");
  Serial.println(heating);
  delay(500);
}
