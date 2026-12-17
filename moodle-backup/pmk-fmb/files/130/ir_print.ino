// ІЧ-пульт: код натиснутої кнопки — у монітор порту
#include <IRremote.hpp>

const int IR_PIN = 11;               // вихід DAT ІЧ-приймача

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(IR_PIN);          // запустити приймач
}

void loop() {
  if (IrReceiver.decode()) {         // кадр прийнято й розібрано
    Serial.print("Command: ");
    Serial.println(IrReceiver.decodedIRData.command);
    IrReceiver.resume();             // готовий приймати наступний кадр
  }
}
