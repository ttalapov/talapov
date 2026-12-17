// Те саме через регістри порту B (D13 — біт 5)
void setup() {
  DDRB |= (1 << DDB5);       // біт 5 регістра DDRB = 1: вивід D13 — вихід
}

void loop() {
  PORTB |= (1 << PORTB5);    // D13 = HIGH
  PORTB &= ~(1 << PORTB5);   // D13 = LOW
}
