// Потенціометр: число з АЦП і напруга — у монітор порту
const int POT_PIN = A0;              // середній вивід потенціометра

void setup() {
  Serial.begin(9600);                // pinMode для analogRead() не потрібен
}

void loop() {
  int n = analogRead(POT_PIN);       // 0…1023
  float u = n * 5.0 / 1023.0;        // 5.0 — дробове число, ділення дробове
  Serial.print("N=");
  Serial.print(n);
  Serial.print(" U=");
  Serial.println(u, 2);              // 2 знаки після крапки
  delay(500);
}
