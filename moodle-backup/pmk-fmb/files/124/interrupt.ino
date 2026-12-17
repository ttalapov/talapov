// Для допитливих: лічильник на перериванні attachInterrupt()
const int BUTTON_PIN = 2;      // переривання є лише на виводах 2 і 3
volatile int count = 0;        // volatile: змінюється в перериванні

void onPress() {               // обробник: викликається на кожен фронт
  count++;
}

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BUTTON_PIN), onPress, FALLING);
  Serial.begin(9600);
}

void loop() {
  Serial.print("Count: ");
  Serial.println(count);
  delay(1000);           // програма «зайнята», а натискання не губляться
}
