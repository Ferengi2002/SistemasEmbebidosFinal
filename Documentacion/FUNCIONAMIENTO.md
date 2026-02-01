# ⚙️ Funcionamiento del Sistema

Este documento explica en detalle cómo funciona cada parte del sistema y cómo interactúan entre sí.

## Arquitectura General

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CAPA DE HARDWARE                            │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │ DHT11   │ │ RFID    │ │ LCD     │ │ Matrix  │ │ Botón   │       │
│  │ Sensor  │ │ MFRC522 │ │ 16x2    │ │ 8x8     │ │ GPIO33  │       │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘       │
│       │           │           │           │           │             │
│       └───────────┴───────────┴─────┬─────┴───────────┘             │
│                                     │                               │
│                            ┌────────┴────────┐                      │
│                            │      ESP32      │                      │
│                            │   Firmware C++  │                      │
│                            └────────┬────────┘                      │
└─────────────────────────────────────┼───────────────────────────────┘
                                      │ WiFi HTTP
┌─────────────────────────────────────┼───────────────────────────────┐
│                          CAPA DE SOFTWARE                           │
│                                     │                               │
│            ┌────────────────────────┴────────────────────┐          │
│            │              BACKEND (FastAPI)              │          │
│            │                                             │          │
│            │  /api/temp    → Datos de temperatura        │          │
│            │  /api/alert   → Estado de alerta            │          │
│            │  /api/access  → Logs de acceso RFID         │          │
│            │  /api/stats   → Estadísticas                │          │
│            └────────────────────────┬────────────────────┘          │
│                                     │ HTTP                          │
│            ┌────────────────────────┴────────────────────┐          │
│            │             FRONTEND (Dashboard)            │          │
│            │                                             │          │
│            │  • Gráfica de temperatura en tiempo real    │          │
│            │  • Indicadores de estado                    │          │
│            │  • Historial de accesos RFID                │          │
│            │  • Estadísticas (min/max/promedio)          │          │
│            └─────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 1. Firmware ESP32 (Código Arduino)

### Ciclo Principal (loop)

El firmware ejecuta un ciclo continuo que realiza las siguientes tareas:

```cpp
void loop() {
  // 1. Verificar si el botón fue presionado (interrupción)
  if (buttonPressedFlag) {
    handleButtonPress();
    buttonPressedFlag = false;
  }

  // 2. Mantener conexión WiFi
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  // 3. Actualizar pantalla LCD
  updateLcdDisplay();

  // 4. Leer y enviar temperatura (cada 5 segundos)
  readAndSendTemperature();

  // 5. Detectar tarjetas RFID
  handleRFID();

  delay(50); // Estabilidad
}
```

### Manejo de Interrupciones

El sistema implementa una **interrupción por hardware** para el botón de reset:

```cpp
// Declaración de la ISR (Interrupt Service Routine)
void IRAM_ATTR onButtonISR() {
  buttonPressedFlag = true;  // Solo activa una bandera
}

// En setup():
pinMode(BUTTON_PIN, INPUT_PULLUP);
attachInterrupt(digitalPinToInterrupt(BUTTON_PIN), onButtonISR, FALLING);
```

**Características clave**:

- `IRAM_ATTR`: Coloca la función en RAM para acceso rápido
- `volatile`: Indica al compilador que la variable puede cambiar de forma asíncrona
- **Debounce por software**: Evita múltiples activaciones por rebote mecánico
- **ISR mínima**: Solo cambia una bandera, la lógica pesada va en el loop

### Control de la Matriz LED 8x8

La matriz LED muestra diferentes íconos según el estado:

```cpp
// Íconos definidos como bitmaps
const byte ICON_CHECK[] = {
  B00000000,
  B00000001,
  B00000011,
  B00010110,
  B10011100,
  B01111000,
  B00110000,
  B00000000
};

// Función para dibujar un ícono
void drawIcon(const byte* icon) {
  for (int i = 0; i < 8; i++) {
    lc.setRow(0, i, icon[i]);
  }
}
```

| Ícono | Cuándo se muestra |
|-------|-------------------|
| ✅ Check | Tarjeta autorizada, WiFi conectado |
| ❌ Cruz | Tarjeta rechazada, error de hardware |
| ⚠️ Alerta | Esperando conexión WiFi |

### Flujo de Acceso RFID

```
┌─────────────────┐
│ Detectar tarjeta│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Leer UID       │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│ ¿UID == AUTHORIZED_UID?    │
└────────┬──────────┬─────────┘
         │          │
    ✅ SÍ          ❌ NO
         │          │
         ▼          ▼
┌──────────────┐  ┌──────────────┐
│ Matrix: ✅   │  │ Matrix: ❌   │
│ LCD: ACCESO  │  │ LCD: DENEGADO│
│ Beep: OK     │  │ Beep: Error  │
│ Toggle Alert │  │ LED: Parpadeo│
└──────────────┘  └──────────────┘
```

---

## 2. Backend API (FastAPI)

### Estructura de Endpoints

```python
# Temperatura
POST /api/temp     → Registrar lectura {"value": 25.5}
GET  /api/temp     → Obtener registros [{timestamp, value}, ...]

# Estadísticas
GET  /api/stats    → {count, min, max, avg, last_value}

# Estado de Alerta
POST /api/alert    → Cambiar estado {"state": 0|1}
GET  /api/alert    → Obtener estado {"state": 0|1}

# Accesos RFID
POST /api/access   → Registrar acceso {"uid": "XX:XX", authorized: true}
GET  /api/access   → Historial de accesos

# Sistema
GET  /api/health   → Estado del servidor
```

### Almacenamiento de Datos

Los datos se almacenan en archivos JSON simples:

```
Backend/
├── data.json    # Lecturas de temperatura
├── state.json   # Estado de alerta
└── access.json  # Logs de acceso RFID
```

**Ejemplo de data.json**:

```json
[
  {"timestamp": "2024-01-25T10:30:00", "value": 24.5},
  {"timestamp": "2024-01-25T10:30:05", "value": 24.7},
  {"timestamp": "2024-01-25T10:30:10", "value": 25.0}
]
```

### Limitación de Registros

Para evitar que los archivos crezcan indefinidamente:

- `data.json`: Máximo 1000 registros
- `access.json`: Máximo 500 registros

---

## 3. Frontend Dashboard

### Componentes Principales

| Componente | Archivo | Función |
|------------|---------|---------|
| Dashboard | `dashboard.js` | Orquestador principal |
| Chart | `chart.js` | Gráfica de temperatura |
| Controls | `controls.js` | Controles de zoom/tiempo |
| Status Monitor | `status-monitor.js` | Estado de alerta |

### Flujo de Datos

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                         │
│                                                     │
│  ┌─────────────┐     ┌─────────────────────────┐   │
│  │ Temperature │────▶│     Dashboard.js        │   │
│  │  Service    │     │                         │   │
│  └─────────────┘     │  • Actualiza gráfica    │   │
│        │             │  • Muestra estadísticas │   │
│    Polling           │  • Lista accesos        │   │
│    1000ms            │                         │   │
│        │             └─────────────────────────┘   │
│        ▼                                           │
│  ┌─────────────┐                                   │
│  │   Backend   │                                   │
│  │   /api/*    │                                   │
│  └─────────────┘                                   │
└─────────────────────────────────────────────────────┘
```

### Características del Dashboard

1. **Gráfica en Tiempo Real**
   - Chart.js con zoom y pan
   - Actualización cada segundo
   - Ventana de tiempo configurable (1-30 min)

2. **Estadísticas**
   - Temperatura actual
   - Mínima, máxima, promedio

3. **Estado del Sistema**
   - Indicador de conexión
   - Estado de alerta (activo/inactivo)

4. **Historial de Accesos**
   - Últimos 10 accesos RFID
   - Muestra UID, tiempo y resultado

---

## 4. Flujo Completo del Sistema

### Escenario: Lectura de Temperatura

```
[ESP32]                    [Backend]                 [Frontend]
   │                          │                          │
   │ POST /api/temp           │                          │
   │ {"value": 25.5} ────────▶│                          │
   │                          │                          │
   │                          │ Guardar en data.json     │
   │                          │                          │
   │◀───── {"message": "ok"} ─┤                          │
   │                          │                          │
   │                          │     GET /api/temp        │
   │                          │◀─────────────────────────│
   │                          │                          │
   │                          │────────────────────────▶ │
   │                          │    [array de datos]      │
   │                          │                          │
   │                          │                   Actualizar gráfica
```

### Escenario: Acceso RFID Autorizado

```
1. Usuario acerca tarjeta al lector RFID

2. ESP32:
   - Lee UID de la tarjeta
   - Compara con AUTHORIZED_UID
   - ✅ Coincide → handleAuthorizedAccess()

3. Feedback inmediato:
   - Matriz LED: Muestra ✅
   - LCD: "ACCESO CONCEDIDO"
   - Buzzer: Doble beep

4. Toggle de alerta:
   - GET /api/alert → Obtener estado actual (ej: 0)
   - POST /api/alert {"state": 1} → Cambiar a 1

5. Frontend:
   - Polling detecta nuevo estado
   - Actualiza indicador visual
```

---

## 5. Conceptos Técnicos Importantes

### Interrupción vs Polling

| Método | Descripción | Uso en el proyecto |
|--------|-------------|-------------------|
| **Interrupción** | El hardware notifica cuando ocurre un evento | Botón de reset |
| **Polling** | El software pregunta periódicamente | Lectura RFID, temperatura |

### PWM (Pulse Width Modulation)

El ESP32 usa PWM para controlar:

- **LED RGB**: Variando el duty cycle se controla el brillo de cada color
- **Buzzer**: La frecuencia del PWM determina el tono

```cpp
ledcAttach(pin, frecuencia, resolucion);
ledcWrite(pin, valor);  // valor: 0-255 para 8 bits
```

### Comunicación I2C

El LCD usa protocolo I2C:

- **SDA (GPIO 16)**: Línea de datos
- **SCL (GPIO 17)**: Línea de reloj
- **Dirección**: 0x27 (configurable)

### Comunicación SPI

El módulo RFID MFRC522 usa protocolo SPI:

- **MOSI (GPIO 13)**: Master Out, Slave In
- **MISO (GPIO 12)**: Master In, Slave Out
- **SCK (GPIO 14)**: Señal de reloj
- **SS (GPIO 26)**: Selector de esclavo

---

## 6. Consideraciones de Diseño

### Clean Code Aplicado

1. **Funciones pequeñas y específicas**:
   - `handleRFID()` solo detecta tarjetas
   - `handleAuthorizedAccess()` solo maneja acceso válido
   - `handleUnauthorizedAccess()` solo maneja rechazo

2. **Separación de responsabilidades**:
   - Frontend: Presentación
   - Backend: Lógica de negocio y persistencia
   - Firmware: Interacción con hardware

3. **Nombres descriptivos**:
   - `showLcdMessage()` vs `disp()`
   - `checkAuthorizedCard()` vs `check()`

### Escalabilidad

El sistema está diseñado para ser extensible:

- Agregar más UIDs autorizados
- Conectar múltiples ESP32
- Almacenar en base de datos real
- Agregar autenticación al API
