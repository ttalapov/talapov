// Скільки разів випала кожна грань за 6000 кидків
int counts[7];                       // counts[1]…counts[6]

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 6000; i++) {
    counts[random(1, 7)]++;
  }
  for (int f = 1; f <= 6; f++) {
    Serial.print(f);
    Serial.print(": ");
    Serial.println(counts[f]);
  }
}

void loop() {
}
