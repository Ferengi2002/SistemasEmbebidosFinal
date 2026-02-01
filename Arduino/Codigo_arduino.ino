/*
 * SISTEMA DE CONTROL DE ACCESO IOT - ESP32 30 PINS
 * MODO: IDENTIFICAR UID POR SERIAL
 */

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <LedControl.h> 

// ================= CONFIGURACIÓN DE RED =================
const char* SSID = "Redmi Note 10 Pro"; 
const char* PASSWORD = "sasusaku"; 
const char* BACKEND_URL = "http://10.232.179.215:8000/api/temp";
const char* ACCESS_URL  = "http://10.232.179.215:8000/api/access";

// ================= DEFINICIÓN DE PINES =================
const int redPin = 21, greenPin = 22, bluePin = 23, buzzerPin = 4;
#define DHTPIN 32
#define DHTTYPE DHT11
const int BUTTON_PIN = 33; 
const int SDA_PIN = 16, SCL_PIN = 17;
const int SPI_SCLK = 14, SPI_MISO = 12, SPI_MOSI = 13, SPI_SS = 26, SPI_RST = 27;
const int MATRIX_DIN = 25, MATRIX_CS = 5, MATRIX_CLK = 18; 

// ================= OBJETOS =================
DHT dht(DHTPIN, DHTTYPE);
MFRC522 mfrc522(SPI_SS, SPI_RST);
LiquidCrystal_I2C lcd(0x27, 16, 2);
LedControl lc = LedControl(MATRIX_DIN, MATRIX_CLK, MATRIX_CS, 1);

// *** REEMPLAZA ESTOS VALORES CON LOS QUE SALGAN EN TU SERIAL ***
const byte AUTHORIZED_UID[] = {0xD1, 0xBF, 0x1C, 0x2F}; 

unsigned long lastSend = 0;
volatile bool buttonPressedFlag = false;

void IRAM_ATTR onButtonISR() { buttonPressedFlag = true; }

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("--- MONITOR SERIE ACTIVO ---");
  Serial.println("Acerque una tarjeta para ver su codigo...");

  ledcAttach(redPin, 5000, 8);
  ledcAttach(greenPin, 5000, 8);
  ledcAttach(bluePin, 5000, 8);
  ledcAttach(buzzerPin, 2000, 8);

  Wire.begin(SDA_PIN, SCL_PIN);
  lcd.init();
  lcd.backlight();
  lcd.print("Iniciando...");

  lc.shutdown(0, false);
  lc.setIntensity(0, 5);
  lc.clearDisplay(0);

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BUTTON_PIN), onButtonISR, FALLING);

  dht.begin();
  connectWiFi();

  SPI.begin(SPI_SCLK, SPI_MISO, SPI_MOSI); 
  mfrc522.PCD_Init();
  
  lcd.clear();
  lcd.print("Listo!");
}

void loop() {
  if (buttonPressedFlag) { 
    lcd.clear(); lcd.print("RESET..."); 
    buttonPressedFlag = false; 
    delay(1000); 
  }
  
  if (WiFi.status() != WL_CONNECTED) connectWiFi();
  
  handleRFID();
  readAndSendTemperature();
  delay(50);
}

void handleRFID() {
  if (!mfrc522.PICC_IsNewCardPresent() || !mfrc522.PICC_ReadCardSerial()) return;
  
  // --- ESTA PARTE IMPRIME EN EL SERIAL ---
  Serial.print("\n[NUEVA LECTURA] UID detectado: ");
  String uidStr = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
     // Imprime en formato HEX para que lo copies al código
     Serial.print("0x");
     if(mfrc522.uid.uidByte[i] < 0x10) Serial.print("0");
     Serial.print(mfrc522.uid.uidByte[i], HEX);
     if (i < mfrc522.uid.size - 1) Serial.print(", ");
     
     // Construye el string para el Backend
     if(mfrc522.uid.uidByte[i] < 0x10) uidStr += "0";
     uidStr += String(mfrc522.uid.uidByte[i], HEX);
  }
  Serial.println(); 
  uidStr.toUpperCase();

  // Verificación
  bool authorized = true;
  for (byte i = 0; i < 4; i++) {
    if (mfrc522.uid.uidByte[i] != AUTHORIZED_UID[i]) authorized = false;
  }

  lcd.clear();
  if (authorized) {
    Serial.println("Resultado: ACCESO AUTORIZADO");
    lcd.print("ACCESO OK");
    ledcWrite(buzzerPin, 128); delay(100); ledcWrite(buzzerPin, 0);
  } else {
    Serial.println("Resultado: ACCESO DENEGADO");
    lcd.print("DENEGADO");
    // LED Rojo (Ánodo Común logic)
    ledcWrite(redPin, 0); ledcWrite(greenPin, 255); ledcWrite(bluePin, 255);
    delay(500);
    ledcWrite(redPin, 255);
  }
  
  sendAccessLog(authorized, uidStr);
  mfrc522.PICC_HaltA();
  delay(1500);
  lcd.clear();
}

void readAndSendTemperature() {
  if (millis() - lastSend < 5000) return;
  float t = dht.readTemperature();
  if (isnan(t)) return;

  lcd.setCursor(0, 0);
  lcd.print("Temp: " + String(t, 1) + " C");
  
  HTTPClient http;
  http.begin(BACKEND_URL);
  http.addHeader("Content-Type", "application/json");
  http.POST("{\"value\": " + String(t) + "}");
  http.end();
  lastSend = millis();
}

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;
  WiFi.begin(SSID, PASSWORD);
  int r = 0;
  while (WiFi.status() != WL_CONNECTED && r < 10) { delay(500); r++; }
}

void sendAccessLog(bool auth, String uid) {
  HTTPClient http;
  http.begin(ACCESS_URL);
  http.addHeader("Content-Type", "application/json");
  http.POST("{\"uid\": \"" + uid + "\", \"authorized\": " + (auth ? "true" : "false") + "}");
  http.end();
}