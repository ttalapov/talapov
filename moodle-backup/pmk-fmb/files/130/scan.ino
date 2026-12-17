// Для допитливих: сканування матриці без бібліотеки
const int ROWS[4] = {9, 8, 7, 6};
const int COLS[4] = {5, 4, 3, 2};
const char KEYS[4][4] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
char lastKey = 0;

char scanKeys() {
  for (int c = 0; c < 4; c++) {
    pinMode(COLS[c], OUTPUT);          // «опитати» стовпець c:
    digitalWrite(COLS[c], LOW);        // подати на нього LOW
    for (int r = 0; r < 4; r++) {
      if (digitalRead(ROWS[r]) == LOW) {   // рядок r замкнено на стовпець c
        pinMode(COLS[c], INPUT);
        return KEYS[r][c];
      }
    }
    pinMode(COLS[c], INPUT);           // відпустити стовпець
  }
  return 0;                            // нічого не натиснуто
}

void setup() {
  for (int r = 0; r < 4; r++) pinMode(ROWS[r], INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  char key = scanKeys();
  if (key != 0 && key != lastKey) {    // фронт: нова клавіша
    Serial.print("Key: ");
    Serial.println(key);
  }
  lastKey = key;
  delay(20);                           // проти брязкоту
}
