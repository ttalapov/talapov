// DHT22 (Wokwi): температура й вологість через бібліотеку
#include <DHT.h>

const int DHT_PIN = 7;               // вивід SDA датчика
DHT dht(DHT_PIN, DHT22);             // об’єкт: вивід і тип датчика

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);                       // DHT22 оновлює дані не частіше ніж раз на 2 с
  float h = dht.readHumidity();      // відносна вологість, %
  float t = dht.readTemperature();   // температура, °C
  if (isnan(h) || isnan(t)) {        // NAN — «не число»: прочитати не вдалося
    Serial.println("Sensor error");
    return;
  }
  Serial.print("T=");
  Serial.print(t, 1);
  Serial.print(" H=");
  Serial.println(h, 1);
}
