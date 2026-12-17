// Клавіші-команди: switch вибирає дію за символом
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
const int LED_A = 10;
const int LED_B = 11;
bool aOn = false;
bool bOn = false;

void setup() {
  pinMode(LED_A, OUTPUT);
  pinMode(LED_B, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  char key = keypad.getKey();
  if (key == NO_KEY) return;         // нічого не натиснуто — вийти з loop()
  switch (key) {
    case 'A':                        // символ — в одинарних лапках
      aOn = !aOn;
      digitalWrite(LED_A, aOn);
      break;                         // без break виконається й наступна гілка
    case 'B':
      bOn = !bOn;
      digitalWrite(LED_B, bOn);
      break;
    case '*':                        // вимкнути обидва
      aOn = false;
      bOn = false;
      digitalWrite(LED_A, LOW);
      digitalWrite(LED_B, LOW);
      break;
    default:                         // усі інші клавіші
      Serial.print("No action: ");
      Serial.println(key);
  }
}
