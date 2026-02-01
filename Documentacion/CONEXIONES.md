# ⚡ Diagrama de Conexiones

Esta guía detalla cómo conectar todos los componentes al ESP32 en el protoboard.

## Pinout del ESP32 DevKit V1

```
                     ┌─────────────────┐
                     │     ESP32       │
                     │    DevKit V1    │
                     │                 │
              3V3 ───┤ 3V3         VIN ├─── 5V
              GND ───┤ GND         GND ├─── GND
         (Touch) ───┤ GPIO15    GPIO13├─── SPI MOSI (RFID)
               ───┤ GPIO2     GPIO12├─── SPI MISO (RFID)
               ───┤ GPIO4     GPIO14├─── SPI CLK (RFID)
    Buzzer ────────┤ GPIO4     GPIO27├─── RFID RST
           (ADC) ───┤ GPIO32    GPIO26├─── RFID SDA/SS
       DHT11 ───────┤ GPIO32    GPIO25├─── Matrix DIN
    Button ─────────┤ GPIO33    GPIO33├─── (mismo pin)
               ───┤ GPIO34    GPIO32├─── DHT11
               ───┤ GPIO35    GPIO35├───
               ───┤ GPIO36    GPIO34├───
               ───┤ GPIO39    GPIO39├───
                     │                 │
      LCD SDA ──────┤ GPIO16    GPIO23├─── LED Blue
      LCD SCL ──────┤ GPIO17    GPIO22├─── LED Green
    Matrix CLK ─────┤ GPIO18    GPIO21├─── LED Red
    Matrix CS ──────┤ GPIO5     GPIO19├───
                     │                 │
                     └─────────────────┘
```

---

## Tabla de Conexiones

### 1. Módulo RFID MFRC522

| Pin MFRC522 | Pin ESP32 | Color Sugerido |
|-------------|-----------|----------------|
| VCC | 3.3V | Rojo |
| GND | GND | Negro |
| RST | GPIO 27 | Blanco |
| SDA (SS) | GPIO 26 | Amarillo |
| MOSI | GPIO 13 | Verde |
| MISO | GPIO 12 | Azul |
| SCK | GPIO 14 | Naranja |

> ⚠️ **Importante**: El MFRC522 trabaja a 3.3V. NO conectar a 5V.

### 2. Sensor DHT11

| Pin DHT11 | Pin ESP32 | Notas |
|-----------|-----------|-------|
| VCC | 3.3V o 5V | Rojo |
| GND | GND | Negro |
| DATA | GPIO 32 | Con resistencia pull-up 10kΩ |

```
DHT11
┌─────┐
│ VCC │──── 3.3V
│ DATA│──┬─ GPIO32
│     │  └─ 10kΩ ── 3.3V (pull-up)
│ GND │──── GND
└─────┘
```

### 3. LCD 16x2 con I2C

| Pin I2C | Pin ESP32 |
|---------|-----------|
| VCC | 5V (VIN) |
| GND | GND |
| SDA | GPIO 16 |
| SCL | GPIO 17 |

> **Nota**: El módulo I2C del LCD tiene dirección 0x27. Si no funciona, probar 0x3F.

### 4. Matriz LED 8x8 (MAX7219)

| Pin MAX7219 | Pin ESP32 |
|-------------|-----------|
| VCC | 5V (VIN) |
| GND | GND |
| DIN | GPIO 25 |
| CS | GPIO 5 |
| CLK | GPIO 18 |

### 5. LED RGB (Ánodo Común)

| Pin LED | Conexión |
|---------|----------|
| Ánodo (+) | 3.3V |
| R (Cátodo) | GPIO 21 → 220Ω → Pin R |
| G (Cátodo) | GPIO 22 → 220Ω → Pin G |
| B (Cátodo) | GPIO 23 → 220Ω → Pin B |

```
         3.3V
           │
     ┌─────┴─────┐
     │  ÁNODO   │
     │    (+)    │
     ├───┬───┬───┤
     │ R │ G │ B │
     └───┴───┴───┘
       │   │   │
      220Ω 220Ω 220Ω
       │   │   │
      G21 G22 G23
```

> **Ánodo común**: El LED se enciende cuando el GPIO está en **LOW** (lógica invertida).

### 6. Buzzer Pasivo

| Pin Buzzer | Pin ESP32 |
|------------|-----------|
| + | GPIO 4 |
| - | GND |

> Se controla mediante PWM para generar diferentes tonos.

### 7. Botón de Interrupción

| Conexión | Pin |
|----------|-----|
| Terminal 1 | GPIO 33 |
| Terminal 2 | GND |

> El GPIO 33 usa resistencia pull-up interna (`INPUT_PULLUP`).

```
        GPIO33
           │
     ┌─────┴─────┐
     │  BOTÓN   │
     └─────┬─────┘
           │
          GND
```

---

## Diagrama Visual del Protoboard

```
┌────────────────────────────────────────────────────────────────────┐
│                         PROTOBOARD                                 │
│                                                                    │
│  [5V Rail ──────────────────────────────────────────────────────] │
│  [GND Rail ─────────────────────────────────────────────────────] │
│                                                                    │
│        ┌───────────┐                                               │
│   ESP32│           │                                               │
│        │  DevKit   │                                               │
│        │    V1     │                                               │
│        └───────────┘                                               │
│                                                                    │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐              │
│   │ MFRC522 │  │  DHT11  │  │LCD 16x2 │  │ MAX7219 │              │
│   │  RFID   │  │         │  │  I2C    │  │ Matrix  │              │
│   └─────────┘  └─────────┘  └─────────┘  └─────────┘              │
│                                                                    │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐                           │
│   │ LED RGB │  │ Buzzer  │  │ Botón   │                           │
│   └─────────┘  └─────────┘  └─────────┘                           │
│                                                                    │
│  [3.3V Rail ────────────────────────────────────────────────────] │
│  [GND Rail ─────────────────────────────────────────────────────] │
└────────────────────────────────────────────────────────────────────┘
```

---

## Resumen de Pines Utilizados

| GPIO | Función | Módulo |
|------|---------|--------|
| 4 | PWM | Buzzer |
| 5 | CS | Matrix LED |
| 12 | MISO | RFID |
| 13 | MOSI | RFID |
| 14 | SCK | RFID |
| 16 | SDA | LCD I2C |
| 17 | SCL | LCD I2C |
| 18 | CLK | Matrix LED |
| 21 | PWM | LED Red |
| 22 | PWM | LED Green |
| 23 | PWM | LED Blue |
| 25 | DIN | Matrix LED |
| 26 | SS | RFID |
| 27 | RST | RFID |
| 32 | Digital | DHT11 |
| 33 | Interrupt | Botón |

---

## Notas Importantes

### ⚠️ Alimentación

- El ESP32, DHT11 y MFRC522 funcionan a **3.3V**
- El LCD I2C y MAX7219 necesitan **5V** (usar VIN del ESP32)
- No mezclar voltajes o dañarás los componentes

### ⚠️ Cables I2C

- SDA y SCL necesitan resistencias pull-up de 4.7kΩ a 10kΩ
- Muchos módulos I2C ya las incluyen

### ⚠️ SPI (RFID)

- El MFRC522 usa los pines HSPI del ESP32
- No confundir con VSPI (pines estándar)

### ⚠️ Interferencia

- Mantener cables del RFID cortos
- Alejar la antena RFID de la matriz LED

---

## Lista de Materiales (BOM)

| Cantidad | Componente | Especificaciones |
|----------|------------|------------------|
| 1 | ESP32 DevKit V1 | 30 pines |
| 1 | MFRC522 | Módulo RFID |
| 1 | DHT11 | Sensor temp/humedad |
| 1 | LCD 16x2 | Con módulo I2C |
| 1 | MAX7219 | Matriz LED 8x8 |
| 1 | LED RGB | Ánodo común, 5mm |
| 1 | Buzzer | Pasivo |
| 1 | Pulsador | Push button |
| 3 | Resistencia | 220Ω |
| 1 | Resistencia | 10kΩ (pull-up DHT) |
| 1 | Protoboard | 830 puntos |
| ~30 | Cables jumper | M-M, M-F |
