// RGB-світлодіод зі спільним катодом: кольори з таблиці по черзі
const int R_PIN = 9;           // червоний канал
const int G_PIN = 10;          // зелений канал
const int B_PIN = 11;          // синій канал
const int HOLD_MS = 1000;      // скільки світить кожен колір, мс

// Таблиця кольорів: стовпчик i — один колір (червоний, жовтий,
// блакитний, пурпуровий)
const int RED[]   = {255, 255,   0, 160};
const int GREEN[] = {  0, 180, 200,   0};
const int BLUE[]  = {  0,   0, 255, 255};
const int N = sizeof(RED) / sizeof(RED[0]);   // кількість кольорів

void setup() {
  pinMode(R_PIN, OUTPUT);
  pinMode(G_PIN, OUTPUT);
  pinMode(B_PIN, OUTPUT);
}

void loop() {
  for (int i = 0; i < N; i++) {
    analogWrite(R_PIN, RED[i]);
    analogWrite(G_PIN, GREEN[i]);
    analogWrite(B_PIN, BLUE[i]);
    delay(HOLD_MS);
  }
}
