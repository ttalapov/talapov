// Кодовий замок: набрати код і підтвердити клавішею #
#include <Keypad.h>

const byte ROWS = 4;                 // рядків
const byte COLS = 4;                 // стовпців
char keys[ROWS][COLS] = {            // символи на клавішах
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};   // виводи рядків R1–R4
byte colPins[COLS] = {5, 4, 3, 2};   // виводи стовпців C1–C4

Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);
const String CODE = "2580";          // правильний код
const int GREEN_PIN = 10;            // «відчинено»
const int RED_PIN = 11;              // «помилка»
const int BUZZER_PIN = 12;
const int OPEN_MS = 3000;            // скільки триває «відчинено»
String entered = "";                 // набрані символи

void setup() {
  pinMode(GREEN_PIN, OUTPUT);
  pinMode(RED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  char key = keypad.getKey();
  if (key == NO_KEY) return;
  tone(BUZZER_PIN, 2000, 20);        // клік клавіші
  if (key == '*') {                  // скинути набране
    entered = "";
    Serial.println("Cleared");
  } else if (key == '#') {           // перевірити код
    if (entered == CODE) {
      Serial.println("OPEN");
      digitalWrite(GREEN_PIN, HIGH);
      delay(OPEN_MS);
      digitalWrite(GREEN_PIN, LOW);
    } else {
      Serial.println("WRONG");
      digitalWrite(RED_PIN, HIGH);
      tone(BUZZER_PIN, 200, 500);    // низький довгий сигнал
      delay(1000);
      digitalWrite(RED_PIN, LOW);
    }
    entered = "";                    // після перевірки — набирати заново
  } else {
    entered += key;                  // додати символ у кінець рядка
    Serial.print("Entered: ");
    Serial.println(entered.length());
  }
}
