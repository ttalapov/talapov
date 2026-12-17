// Монітор порту: стан кнопки двічі на секунду
const int BUTTON_PIN = 2;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(9600);                 // швидкість обміну — 9600 біт/с
  Serial.println("Start");
}

void loop() {
  int state = digitalRead(BUTTON_PIN);
  Serial.print("Button: ");
  Serial.println(state == LOW ? "pressed" : "released");
  delay(500);
}
