// Стрічка NeoPixel (WS2812) на виводі 6: 8 світлодіодів, веселка
#include <Adafruit_NeoPixel.h>

const int STRIP_PIN = 6;
const int COUNT = 8;
Adafruit_NeoPixel strip(COUNT, STRIP_PIN, NEO_GRB + NEO_KHZ800);

void setup() {
  strip.begin();               // підготувати вивід
  strip.setBrightness(60);     // загальна яскравість 0…255
}

void loop() {
  for (int i = 0; i < COUNT; i++) {
    // відтінок 0…65535 розподілено по стрічці
    strip.setPixelColor(i, strip.ColorHSV(i * 65536L / COUNT));
  }
  strip.show();                // передати кольори на стрічку
  delay(50);
}
