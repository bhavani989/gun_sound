#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

#define SOUND_SENSOR 34
#define GAS_SENSOR   35
#define BUZZER       26

LiquidCrystal_I2C lcd(0x27, 16, 2);

// ====== WiFi Config ======
const char* ssid = "Raatledaa";
const char* password = "@durga123";
const char* serverURL = "http://10.160.103.130:5000/data"; // Change to your Flask PC IP

void setup() {
  Serial.begin(115200);
  lcd.begin(16,2);
  lcd.backlight();
  pinMode(BUZZER, OUTPUT);

  lcd.setCursor(0, 0);
  lcd.print("WiFi Connecting");
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  lcd.clear();
  lcd.print("WiFi Connected");
  Serial.println("\nConnected to WiFi!");
  delay(1500);
  lcd.clear();
}

void loop() {
  int soundValue = analogRead(SOUND_SENSOR);
  delay(100);
  int gasValue = analogRead(GAS_SENSOR);
  Serial.println(gasValue);

  int soundScaled = map(soundValue, 0, 4095, 0, 100);
  int gasScaled   = gasValue;

  // LCD Display
  lcd.setCursor(0, 0);
  lcd.print("S:");
  lcd.print(soundScaled);
  lcd.print(" G:");
  lcd.print(gasScaled);
  lcd.print("  ");

  // Buzzer alert
  if (soundScaled > 70 || gasScaled > 70) {
    digitalWrite(BUZZER, HIGH);
  } else {
    digitalWrite(BUZZER, LOW);
  }

  // Send data to Flask server
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverURL);
    http.addHeader("Content-Type", "application/json");

    String json = "{\"sound\":" + String(soundScaled) + ",\"gas\":" + String(gasScaled) + "}";
    int httpResponseCode = http.POST(json);

    if (httpResponseCode > 0) {
      Serial.printf("Data sent: %s | Code: %d\n", json.c_str(), httpResponseCode);
    } else {
      Serial.printf("Error sending data: %s\n", http.errorToString(httpResponseCode).c_str());
    }
    http.end();
  }

  delay(1000); // send every 1 second
}
