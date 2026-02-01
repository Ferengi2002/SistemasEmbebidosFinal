# 📐 Diagramas del Sistema

Este documento contiene los diagramas técnicos del proyecto.

---

## 1. Vista de Protoboard

Esta imagen muestra cómo se ve el proyecto montado en un simulador de protoboard con todos los componentes y cableado. Ademas de que puede observarse su simulacion en el siguiente enlace: https://wokwi.com/projects/454161830310810625 

![Vista de Protoboard](https://github.com/ArielSutntasig/Sistemas-Embebidos/blob/765450b1ade806951b5933c54a4f15e5d8a45895/Documentacion/protoboard_view.png)

### Componentes visibles

- **ESP32 DevKit V1** - Microcontrolador central
- **MFRC522** - Módulo RFID
- **LCD 16x2 I2C** - Pantalla con backpack I2C
- **DHT11** - Sensor de temperatura
- **MAX7219** - Matriz LED 8x8
- **LED RGB** - Con resistencias de 220Ω
- **Buzzer** - Pasivo
- **Botón** - Pulsador táctil

### Código de colores de cables

| Color | Función |
|-------|---------|
| Rojo | VCC (3.3V o 5V) |
| Negro | GND |
| Amarillo | Señales SPI SS/SDA |
| Naranja | Señales SPI CLK |
| Verde | Señales SPI MOSI/DIN |
| Azul | Señales SPI MISO/I2C SDA |
| Blanco | Señales RST |

---

## 2. Diagrama Esquemático (Ingeniería)

Diagrama formal con símbolos electrónicos estándar para documentación de ingeniería.

![Diagrama Esquemático](https://github.com/ArielSutntasig/Sistemas-Embebidos/blob/3b04c23bd6fb88065ccb6288e89ebce63986c973/Documentacion/schematic_diagram.png)

### Simbología utilizada

| Símbolo | Componente |
|---------|------------|
| Rectángulo con pines | IC/Módulo |
| Zig-zag | Resistencia |
| Triángulo con barra | LED |
| Círculo con ondas | Buzzer |
| Interruptor NO | Botón |
| Línea con 3 rayas | GND |

### Conexiones por protocolo

#### SPI (RFID MFRC522)

```
ESP32          MFRC522
GPIO14 ───────► SCK
GPIO12 ◄────── MISO
GPIO13 ───────► MOSI
GPIO26 ───────► SDA (SS)
GPIO27 ───────► RST
3.3V ─────────► VCC
GND ──────────► GND
```

#### I2C (LCD 16x2)

```
ESP32          LCD I2C
GPIO16 ◄─────► SDA
GPIO17 ───────► SCL
5V (VIN) ─────► VCC
GND ──────────► GND
```

#### SPI-like (Matriz MAX7219)

```
ESP32          MAX7219
GPIO25 ───────► DIN
GPIO18 ───────► CLK
GPIO5 ────────► CS
5V (VIN) ─────► VCC
GND ──────────► GND
```

#### PWM (LED RGB - Ánodo Común)

```
3.3V ─────────► Ánodo (+)
GPIO21 ──220Ω──► Rojo (-)
GPIO22 ──220Ω──► Verde (-)
GPIO23 ──220Ω──► Azul (-)
```

#### Digital

```
ESP32          Componente
GPIO32 ──10kΩ─► DHT11 DATA
GPIO4 ─────────► Buzzer (+)
GPIO33 ─────────► Botón (con pull-up interno)
```

---

## 3. Tabla Resumen de Pines

| GPIO | Función | Componente | Voltaje |
|------|---------|------------|---------|
| 4 | PWM | Buzzer | 3.3V |
| 5 | CS | Matrix LED | 5V |
| 12 | MISO | RFID | 3.3V |
| 13 | MOSI | RFID | 3.3V |
| 14 | SCK | RFID | 3.3V |
| 16 | SDA | LCD I2C | 5V |
| 17 | SCL | LCD I2C | 5V |
| 18 | CLK | Matrix LED | 5V |
| 21 | PWM-R | LED RGB | 3.3V |
| 22 | PWM-G | LED RGB | 3.3V |
| 23 | PWM-B | LED RGB | 3.3V |
| 25 | DIN | Matrix LED | 5V |
| 26 | SS | RFID | 3.3V |
| 27 | RST | RFID | 3.3V |
| 32 | DATA | DHT11 | 3.3V |
| 33 | INPUT | Botón | 3.3V |

---

## Notas Importantes

> ⚠️ **Voltajes críticos:**
>
> - RFID MFRC522: Solo 3.3V (5V lo daña)
> - LCD y Matrix: Requieren 5V para funcionar correctamente
> - LED RGB: Resistencias obligatorias para proteger los LEDs
