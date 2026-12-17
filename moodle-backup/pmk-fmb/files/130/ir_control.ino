// Пульт керує світлом: 1 і 2 — світлодіоди, + і − — яскравість, Power — вимкнути все
#include <IRremote.hpp>

const int IR_PIN = 11;
const int LED1_PIN = 7;
const int LED2_PIN = 8;
const int DIM_PIN = 9;               // ШІМ: 5, 6, 9 або 10 (3 і 11 — ні, розділ 8)
const int STEP = 50;                 // крок яскравості
// коди кнопок пульта Wokwi (адреса 0)
const int BTN_POWER = 162;
const int BTN_PLUS = 2;
const int BTN_MINUS = 152;
const int BTN_1 = 48;
const int BTN_2 = 24;

bool led1 = false;
bool led2 = false;
int level = 0;                       // яскравість 0…255

void setup() {
  pinMode(LED1_PIN, OUTPUT);
  pinMode(LED2_PIN, OUTPUT);
  pinMode(DIM_PIN, OUTPUT);
  Serial.begin(9600);
  IrReceiver.begin(IR_PIN);
}

void loop() {
  if (!IrReceiver.decode()) return;  // нового кадру немає
  int cmd = IrReceiver.decodedIRData.command;
  bool repeat = IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT;
  IrReceiver.resume();
  if (repeat && cmd != BTN_PLUS && cmd != BTN_MINUS) return;  // утримання повторює лише + і −
  switch (cmd) {
    case BTN_1:
      led1 = !led1;
      digitalWrite(LED1_PIN, led1);
      break;
    case BTN_2:
      led2 = !led2;
      digitalWrite(LED2_PIN, led2);
      break;
    case BTN_PLUS:
      level = constrain(level + STEP, 0, 255);
      analogWrite(DIM_PIN, level);
      break;
    case BTN_MINUS:
      level = constrain(level - STEP, 0, 255);
      analogWrite(DIM_PIN, level);
      break;
    case BTN_POWER:
      led1 = false;
      led2 = false;
      level = 0;
      digitalWrite(LED1_PIN, LOW);
      digitalWrite(LED2_PIN, LOW);
      analogWrite(DIM_PIN, 0);
      break;
    default:
      Serial.print("Unknown: ");
      Serial.println(cmd);
      return;
  }
  Serial.print("L1=");
  Serial.print(led1);
  Serial.print(" L2=");
  Serial.print(led2);
  Serial.print(" DIM=");
  Serial.println(level);
}
