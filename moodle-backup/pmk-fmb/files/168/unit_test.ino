// Модульні тести: функції лампи перевіряють без компонентів, лише монітор порту
const unsigned long SLEEP_MS = 10000;
int passed = 0;
int failed = 0;

int autoLevel(int ldr) {             // яскравість у режимі AUTO
  return map(ldr, 0, 1023, 255, 20);
}

int sleepLevel(int from, unsigned long t) {   // яскравість через t мс сну
  if (t >= SLEEP_MS) return 0;
  return from - (long)from * t / SLEEP_MS;
}

void check(const char* name, long got, long expected) {
  if (got == expected) {
    passed++;
    return;
  }
  failed++;
  Serial.print("FAIL ");
  Serial.print(name);
  Serial.print(": got ");
  Serial.print(got);
  Serial.print(", expected ");
  Serial.println(expected);
}

void setup() {
  Serial.begin(9600);
  check("autoLevel(0)", autoLevel(0), 255);
  check("autoLevel(1023)", autoLevel(1023), 20);
  check("sleepLevel(200, 0)", sleepLevel(200, 0), 200);
  check("sleepLevel(200, 5000)", sleepLevel(200, 5000), 100);
  check("sleepLevel(200, 10000)", sleepLevel(200, 10000), 0);
  Serial.print("passed=");
  Serial.print(passed);
  Serial.print(" failed=");
  Serial.println(failed);
}

void loop() {
}
