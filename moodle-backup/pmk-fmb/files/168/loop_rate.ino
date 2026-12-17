// Скільки разів за секунду виконується loop() — без журналу і з журналом у кожному проході
const bool LOG_EVERY_PASS = false;   // true — друкувати рівень у кожному проході
const long BAUD = 9600;              // швидкість монітора порту
unsigned long passes = 0;            // проходи loop() за поточну секунду
unsigned long lastReport = 0;
int level = 0;

void setup() {
  Serial.begin(BAUD);
}

void loop() {
  passes++;
  level = analogRead(A0) / 4;        // корисна робота: прочитати й обчислити
  if (LOG_EVERY_PASS) {
    Serial.print("level=");
    Serial.println(level);
  }
  if (millis() - lastReport >= 1000) {
    lastReport = millis();
    Serial.print("passes/s=");
    Serial.println(passes);
    passes = 0;
  }
}
