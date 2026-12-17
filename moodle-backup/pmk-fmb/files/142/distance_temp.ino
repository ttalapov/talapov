// Для допитливих: поправка на температуру повітря (HC-SR04 + DHT22)
#include <DHT.h>

const int TRIG_PIN = 3;
const int ECHO_PIN = 2;
DHT dht(7, DHT22);

long echoTime() {                    // тривалість відлуння, мкс
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  return pulseIn(ECHO_PIN, HIGH, 30000);
}

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);
  float t = dht.readTemperature();
  long us = echoTime();
  float v = 331.3 + 0.606 * t;       // швидкість звуку, м/с
  Serial.print("T=");
  Serial.print(t, 1);
  Serial.print(" fixed=");
  Serial.print(us * 0.0343 / 2, 1);  // як при 20 °C
  Serial.print(" corrected=");
  Serial.println(us * v / 20000, 1); // v / 10000 — см/мкс, ділимо на 2
}
