# 🔌 Guía Paso a Paso de Conexiones

## Guía Detallada para el Ensamblaje del Hardware

Esta guía está diseñada para que cualquier persona pueda realizar las conexiones correctamente, paso a paso.

---

## 📦 Materiales Necesarios

Antes de comenzar, verifica que tienes todos los componentes:

| # | Componente | Cantidad | Verificado |
|---|------------|----------|------------|
| 1 | ESP32 DevKit V1 (30 pines) | 1 | ☐ |
| 2 | Módulo RFID MFRC522 | 1 | ☐ |
| 3 | Sensor DHT11 | 1 | ☐ |
| 4 | LCD 16x2 con módulo I2C | 1 | ☐ |
| 5 | Matriz LED 8x8 con MAX7219 | 1 | ☐ |
| 6 | LED RGB (ánodo común) | 1 | ☐ |
| 7 | Buzzer pasivo | 1 | ☐ |
| 8 | Pulsador (push button) | 1 | ☐ |
| 9 | Resistencia 220Ω | 3 | ☐ |
| 10 | Resistencia 10kΩ | 1 | ☐ |
| 11 | Protoboard (830 puntos) | 1 | ☐ |
| 12 | Cables jumper M-M | ~15 | ☐ |
| 13 | Cables jumper M-F | ~15 | ☐ |
| 14 | Cable USB micro/tipo-C | 1 | ☐ |

---

## 🛠️ Herramientas Recomendadas

- Multímetro (para verificar conexiones)
- Pinzas de punta fina
- Destornillador pequeño (para ajustar potenciómetro del LCD)

---

## ⚠️ ADVERTENCIAS IMPORTANTES

> **¡LEE ESTO ANTES DE CONECTAR CUALQUIER CABLE!**

1. **NUNCA** conectes el ESP32 a USB mientras haces conexiones
2. **NUNCA** conectes componentes de 3.3V a 5V (puedes dañarlos)
3. **SIEMPRE** verifica dos veces antes de encender
4. El **MFRC522 trabaja a 3.3V** - NO conectar a 5V
5. El módulo **I2C del LCD necesita 5V** (VIN del ESP32)

---

## 📍 PASO 1: Preparar el Protoboard

### 1.1 Colocar el ESP32

1. Toma el ESP32 DevKit V1
2. Colócalo en el **centro** del protoboard
3. Debe quedar montado sobre la **ranura central** (división del protoboard)
4. Asegúrate de que quede **firme** y todos los pines entren

```
    Protoboard
    ┌─────────────────────────────────────┐
    │  + + + + + + + + + + + + + + + + +  │ ← Riel de voltaje (+)
    │  - - - - - - - - - - - - - - - - -  │ ← Riel de tierra (-)
    │                                     │
    │  a b c d e   f g h i j              │
    │  ○ ○ ○ ○ ○   ○ ○ ○ ○ ○   Fila 1    │
    │  ○ ○ ○ ○ ○   ○ ○ ○ ○ ○   Fila 2    │
    │  ┌─────────────────────┐            │
    │  │       ESP32         │            │
    │  │      DevKit V1      │            │
    │  └─────────────────────┘            │
    │  ○ ○ ○ ○ ○   ○ ○ ○ ○ ○              │
    │                                     │
    │  - - - - - - - - - - - - - - - - -  │
    │  + + + + + + + + + + + + + + + + +  │
    └─────────────────────────────────────┘
```

### 1.2 Conectar Rieles de Alimentación

1. **Cable ROJO**: Del pin **3V3** del ESP32 → Riel **+** superior
2. **Cable NEGRO**: Del pin **GND** del ESP32 → Riel **-** superior
3. **Cable ROJO**: Del pin **VIN** del ESP32 → Riel **+** inferior (5V)
4. **Cable NEGRO**: De otro pin **GND** → Riel **-** inferior

**Verificación**:

- [ ] Riel superior tiene 3.3V
- [ ] Riel inferior tiene 5V
- [ ] Ambos rieles negativos están conectados a GND

---

## 📍 PASO 2: Conectar el Sensor DHT11

### Identificación de Pines del DHT11

```
    Vista frontal del DHT11
    ┌─────────────────┐
    │                 │
    │  (cuadrícula)   │
    │                 │
    └──┬───┬───┬───┬──┘
       │   │   │   │
      VCC DATA NC GND
       1   2   3   4
```

> **Nota**: El pin 3 (NC) no se usa

### Conexiones Paso a Paso

| Paso | Acción | Desde | Hacia |
|------|--------|-------|-------|
| 2.1 | Cable ROJO | Pin 1 (VCC) del DHT11 | Riel + (3.3V) |
| 2.2 | Cable NEGRO | Pin 4 (GND) del DHT11 | Riel - (GND) |
| 2.3 | Cable VERDE | Pin 2 (DATA) del DHT11 | **GPIO 32** del ESP32 |
| 2.4 | Resistencia 10kΩ | Pin 2 (DATA) del DHT11 | Riel + (3.3V) |

```
                    10kΩ
    3.3V ──────────/\/\/\──────┐
                               │
    DHT11                      │
    ┌─────┐                    │
    │ VCC │──── 3.3V           │
    │ DATA│────────────────────┴──── GPIO32
    │ NC  │ (no conectar)
    │ GND │──── GND
    └─────┘
```

**Verificación**:

- [ ] VCC conectado a 3.3V (NO a 5V)
- [ ] GND conectado a tierra
- [ ] DATA conectado a GPIO 32
- [ ] Resistencia de 10kΩ entre DATA y 3.3V (pull-up)

---

## 📍 PASO 3: Conectar el Módulo RFID MFRC522

### Identificación de Pines

```
    MFRC522 (vista superior)
    ┌────────────────────────┐
    │   SDA SCK MOSI MISO IRQ│
    │    □   □   □    □   □  │
    │   GND RST  3.3V        │
    │    □   □    □          │
    └────────────────────────┘
```

### Conexiones Paso a Paso

| Paso | Acción | Pin MFRC522 | Pin ESP32 | Color Sugerido |
|------|--------|-------------|-----------|----------------|
| 3.1 | Cable | **SDA** (SS) | **GPIO 26** | Amarillo |
| 3.2 | Cable | **SCK** | **GPIO 14** | Naranja |
| 3.3 | Cable | **MOSI** | **GPIO 13** | Verde |
| 3.4 | Cable | **MISO** | **GPIO 12** | Azul |
| 3.5 | No conectar | **IRQ** | - | - |
| 3.6 | Cable | **GND** | **GND** (riel -) | Negro |
| 3.7 | Cable | **RST** | **GPIO 27** | Blanco |
| 3.8 | Cable | **3.3V** | **3.3V** (riel +) | Rojo |

```
    ESP32                          MFRC522
    ┌─────┐                        ┌─────┐
    │ G26 │◄───── Amarillo ───────►│ SDA │
    │ G14 │◄───── Naranja ────────►│ SCK │
    │ G13 │◄───── Verde ──────────►│MOSI │
    │ G12 │◄───── Azul ───────────►│MISO │
    │ G27 │◄───── Blanco ─────────►│ RST │
    │ GND │◄───── Negro ──────────►│ GND │
    │3.3V │◄───── Rojo ───────────►│3.3V │
    └─────┘                        └─────┘
```

> ⚠️ **IMPORTANTE**: El MFRC522 es de 3.3V. Conectar a 5V lo dañará permanentemente.

**Verificación**:

- [ ] Todos los cables conectados según la tabla
- [ ] Alimentación a 3.3V (NO 5V)
- [ ] IRQ SIN conectar

---

## 📍 PASO 4: Conectar el LCD 16x2 con I2C

### Identificación de Pines del Módulo I2C

```
    Módulo I2C (detrás del LCD)
    ┌────────────────────┐
    │  GND VCC SDA SCL   │
    │   □   □   □   □    │
    │  [Potenciómetro]   │ ← Para ajustar contraste
    └────────────────────┘
```

### Conexiones Paso a Paso

| Paso | Acción | Pin I2C | Pin ESP32 |
|------|--------|---------|-----------|
| 4.1 | Cable ROJO | **VCC** | **VIN** (5V) o riel + inferior |
| 4.2 | Cable NEGRO | **GND** | **GND** (riel -) |
| 4.3 | Cable AZUL | **SDA** | **GPIO 16** |
| 4.4 | Cable AMARILLO | **SCL** | **GPIO 17** |

```
    ESP32                          LCD I2C
    ┌─────┐                        ┌─────┐
    │ VIN │◄───── Rojo (5V) ──────►│ VCC │
    │ GND │◄───── Negro ──────────►│ GND │
    │ G16 │◄───── Azul ───────────►│ SDA │
    │ G17 │◄───── Amarillo ───────►│ SCL │
    └─────┘                        └─────┘
```

> **Nota**: Si el LCD no muestra texto, ajusta el potenciómetro azul con un destornillador pequeño.

**Verificación**:

- [ ] VCC conectado a 5V (VIN)
- [ ] GND conectado
- [ ] SDA a GPIO 16
- [ ] SCL a GPIO 17

---

## 📍 PASO 5: Conectar la Matriz LED 8x8 (MAX7219)

### Identificación de Pines

```
    Módulo MAX7219
    ┌────────────────────────┐
    │  VCC GND DIN CS  CLK   │
    │   □   □   □  □   □     │
    │  ┌──────────────────┐  │
    │  │    Matriz 8x8    │  │
    │  │       LEDs       │  │
    │  └──────────────────┘  │
    └────────────────────────┘
```

### Conexiones Paso a Paso

| Paso | Acción | Pin MAX7219 | Pin ESP32 |
|------|--------|-------------|-----------|
| 5.1 | Cable ROJO | **VCC** | **VIN** (5V) |
| 5.2 | Cable NEGRO | **GND** | **GND** |
| 5.3 | Cable VERDE | **DIN** | **GPIO 25** |
| 5.4 | Cable AZUL | **CS** | **GPIO 5** |
| 5.5 | Cable NARANJA | **CLK** | **GPIO 18** |

```
    ESP32                          MAX7219
    ┌─────┐                        ┌─────┐
    │ VIN │◄───── Rojo (5V) ──────►│ VCC │
    │ GND │◄───── Negro ──────────►│ GND │
    │ G25 │◄───── Verde ──────────►│ DIN │
    │  G5 │◄───── Azul ───────────►│ CS  │
    │ G18 │◄───── Naranja ────────►│ CLK │
    └─────┘                        └─────┘
```

**Verificación**:

- [ ] Alimentación a 5V
- [ ] DIN a GPIO 25
- [ ] CS a GPIO 5
- [ ] CLK a GPIO 18

---

## 📍 PASO 6: Conectar el LED RGB

### Identificación de Pines (Ánodo Común)

```
    LED RGB (ánodo común)
         ┌───┐
         │ ○ │  ← Parte redondeada
         │   │
    ┌────┴───┴────┐
    │ R  A  G  B  │
    └─┬──┬──┬──┬──┘
      │  │  │  │
      │  │  │  └─ Pin más corto o más largo (identificar)
      │  │  └─ Verde
      │  └─ Ánodo (el más largo, va a 3.3V)
      └─ Rojo
```

> **Identificar el ánodo**: Es el pin MÁS LARGO. En un LED RGB de 4 pines, generalmente es el segundo pin.

### Conexiones Paso a Paso

| Paso | Acción | Desde | Hacia |
|------|--------|-------|-------|
| 6.1 | Resistencia 220Ω | Pin ROJO del LED | Fila del protoboard |
| 6.2 | Cable | Esa fila | **GPIO 21** |
| 6.3 | Resistencia 220Ω | Pin VERDE del LED | Otra fila |
| 6.4 | Cable | Esa fila | **GPIO 22** |
| 6.5 | Resistencia 220Ω | Pin AZUL del LED | Otra fila |
| 6.6 | Cable | Esa fila | **GPIO 23** |
| 6.7 | Cable | Pin ÁNODO (+) del LED | Riel + (3.3V) |

```
                         3.3V
                           │
                      ┌────┴────┐
                      │  ÁNODO  │
                  ┌───┴────┴────┴───┐
                  │ R      G      B │
                  └─┬──────┬──────┬─┘
                    │      │      │
                   220Ω   220Ω   220Ω
                    │      │      │
                  GPIO21 GPIO22 GPIO23
```

**Verificación**:

- [ ] Ánodo conectado a 3.3V
- [ ] Cada color tiene su resistencia de 220Ω
- [ ] Rojo → GPIO 21
- [ ] Verde → GPIO 22
- [ ] Azul → GPIO 23

---

## 📍 PASO 7: Conectar el Buzzer

### Identificación

```
    Buzzer pasivo
    ┌─────────┐
    │    +    │ ← Marcado con + o cable más largo
    │  (○○○)  │
    │    -    │
    └────┬────┘
         │
```

### Conexiones

| Paso | Acción | Pin Buzzer | Destino |
|------|--------|------------|---------|
| 7.1 | Cable | **+** (positivo) | **GPIO 4** |
| 7.2 | Cable | **-** (negativo) | **GND** (riel -) |

```
    GPIO4 ───────────┐
                     │
                 ┌───┴───┐
                 │   +   │
                 │ BUZZER│
                 │   -   │
                 └───┬───┘
                     │
    GND ─────────────┘
```

**Verificación**:

- [ ] Pin positivo a GPIO 4
- [ ] Pin negativo a GND

---

## 📍 PASO 8: Conectar el Botón de Interrupción

### Funcionamiento del Pulsador

```
    Pulsador (4 pines)
    ┌─────────────────┐
    │    ┌─────┐      │
    │    │BOTÓN│      │
    │    └──┬──┘      │
    ├───┬───┴───┬─────┤
    │   │       │     │
    1   2       3     4
    
    Pines 1-2 están conectados entre sí
    Pines 3-4 están conectados entre sí
    Al presionar, se conectan 1-2 con 3-4
```

### Conexiones

| Paso | Acción | Desde | Hacia |
|------|--------|-------|-------|
| 8.1 | Colocar | Botón en el protoboard | Sobre la ranura central |
| 8.2 | Cable | Un pin del botón | **GPIO 33** |
| 8.3 | Cable | Pin opuesto del botón | **GND** (riel -) |

```
    GPIO33 ─────────┐
                    │
               ┌────┴────┐
               │ [BOTÓN] │
               └────┬────┘
                    │
    GND ────────────┘
```

> **Nota**: No necesitas resistencia externa. El ESP32 usa la resistencia pull-up interna (configurada en el código).

**Verificación**:

- [ ] Un lado del botón a GPIO 33
- [ ] Otro lado a GND
- [ ] El botón cruza la ranura central del protoboard

---

## 📍 PASO 9: Verificación Final

### Lista de Verificación Completa

#### Alimentación

- [ ] 3.3V disponible en riel superior
- [ ] 5V disponible en riel inferior
- [ ] GND conectado a ambos rieles negativos

#### DHT11

- [ ] VCC → 3.3V
- [ ] DATA → GPIO 32 (con pull-up 10kΩ)
- [ ] GND → GND

#### MFRC522

- [ ] 3.3V (NO 5V)
- [ ] SDA → GPIO 26
- [ ] SCK → GPIO 14
- [ ] MOSI → GPIO 13
- [ ] MISO → GPIO 12
- [ ] RST → GPIO 27

#### LCD I2C

- [ ] VCC → 5V (VIN)
- [ ] SDA → GPIO 16
- [ ] SCL → GPIO 17

#### Matriz MAX7219

- [ ] VCC → 5V
- [ ] DIN → GPIO 25
- [ ] CS → GPIO 5
- [ ] CLK → GPIO 18

#### LED RGB

- [ ] Ánodo → 3.3V
- [ ] R → GPIO 21 (con 220Ω)
- [ ] G → GPIO 22 (con 220Ω)
- [ ] B → GPIO 23 (con 220Ω)

#### Buzzer

- [ ] + → GPIO 4
- [ ] - → GND

#### Botón

- [ ] Pin 1 → GPIO 33
- [ ] Pin 2 → GND

---

## 📍 PASO 10: Primer Encendido

### Antes de conectar USB

1. **Revisar TODAS las conexiones** con la lista anterior
2. **Verificar polaridades** (especialmente VCC y GND)
3. **Buscar cortocircuitos** (cables que se tocan donde no deberían)

### Conectar y probar

1. Conecta el cable USB al ESP32
2. Abre el **Monitor Serial** en Arduino IDE (115200 baud)
3. Presiona el botón **EN** (reset) en el ESP32

### Qué deberías ver

```
Iniciando Sys...
Conectando a WiFi: TU_RED
.....
WiFi conectado!
IP: 192.168.X.X
Sistema Listo
```

### Solución de Problemas Comunes

| Problema | Posible causa | Solución |
|----------|--------------|----------|
| LCD no enciende | Voltaje incorrecto | Verificar 5V en VCC |
| LCD enciende pero no muestra texto | Contraste mal ajustado | Girar potenciómetro azul |
| RFID no detecta tarjetas | Voltaje incorrecto | Debe ser 3.3V, NO 5V |
| DHT11 da error | Falta pull-up | Agregar resistencia 10kΩ |
| LED RGB no enciende | Ánodo mal conectado | Verificar que es ánodo común |
| Buzzer no suena | Polaridad invertida | Invertir cables |
| Botón no responde | Pines incorrectos | Verificar que cruza la ranura |

---

## ✅ Conexiones Completadas

Una vez verificado todo, el sistema está listo para:

1. Subir el código desde Arduino IDE
2. Probar cada componente según la guía de PRUEBAS.md
