// Клавіатура 4×4: натиснута клавіша — у монітор порту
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

void setup() {
  Serial.begin(9600);
}

void loop() {
  char key = keypad.getKey();        // NO_KEY, якщо нічого не натиснуто
  if (key != NO_KEY) {
    Serial.print("Key: ");
    Serial.println(key);
  }
}
