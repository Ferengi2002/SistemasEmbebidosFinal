# 🌡️ Sistema de Control de Acceso y Monitoreo de Temperatura

## Descripción del Proyecto

Sistema embebido completo desarrollado con **ESP32** que integra múltiples componentes para crear un sistema de control de acceso inteligente con monitoreo ambiental en tiempo real.

### Características Principales

| Componente | Función |
|------------|---------|
| 🔐 **RFID MFRC522** | Control de acceso con tarjetas NFC |
| 🌡️ **DHT11** | Sensor de temperatura y humedad |
| 💻 **LCD 16x2 I2C** | Display de información en tiempo real |
| 🔴 **LED RGB** | Indicador visual de temperatura |
| 🔊 **Buzzer** | Feedback auditivo |
| 🎛️ **Matriz LED 8x8** | Visualización de íconos (✅/❌) |
| 🔘 **Botón con Interrupción** | Reset manual del sistema |

### Arquitectura del Sistema

```
┌──────────────┐     WiFi      ┌──────────────┐     HTTP      ┌──────────────┐
│   ESP32      │◄─────────────►│   Backend    │◄─────────────►│   Frontend   │
│  (Hardware)  │               │  (FastAPI)   │               │   (Web UI)   │
└──────────────┘               └──────────────┘               └──────────────┘
       │                              │                              │
       ▼                              ▼                              ▼
  • Sensores                    • API REST                    • Dashboard
  • Actuadores                  • Almacenamiento              • Gráficas
  • Interrupciones              • Estadísticas                • Logs
```

## Estructura del Proyecto

```
Sistemas-Embebidos/
├── 📁 Arduino/
│   └── Codigo_arduino.ino      # Firmware del ESP32
│
├── 📁 Backend/
│   ├── main.py                 # API REST con FastAPI
│   ├── data.json               # Datos de temperatura
│   ├── state.json              # Estado de alerta
│   └── access.json             # Logs de acceso RFID
│
├── 📁 Frontend/
│   ├── index.html              # Página principal
│   └── src/
│       ├── app.js              # Punto de entrada
│       ├── components/         # Componentes JS
│       ├── services/           # Servicios API
│       └── styles/             # CSS (Glassmorphism)
│
├── 📁 Documentacion/
│   ├── README.md               # Este archivo
│   ├── INSTALACION.md          # Guía de instalación
│   ├── CONEXIONES.md           # Diagrama de hardware
│   ├── FUNCIONAMIENTO.md       # Explicación técnica
│   └── PRUEBAS.md              # Guía de testing
│
└── README.md
```

## Requisitos Académicos Cubiertos

### ✅ Interrupción Hardware

- Implementada con botón en GPIO 33
- ISR (Interrupt Service Routine) con `IRAM_ATTR`
- Debounce por software
- Acción: Reset manual del sistema

### ✅ Matriz LED 8x8 (MAX7219)

- Control mediante librería LedControl
- Íconos personalizados:
  - ✅ Check (acceso autorizado)
  - ❌ Cruz (acceso denegado)
  - ⚠️ Alerta (estado de espera)

### ✅ Comunicación WiFi

- Conexión HTTP con backend
- Envío de datos de temperatura cada 5 segundos
- Sincronización de estado de alerta

### ✅ Control de Acceso RFID

- Lectura de tarjetas NFC/RFID
- Validación de UID autorizado
- Toggle de estado con tarjeta válida

## Inicio Rápido

```bash
# 1. Backend
cd Backend
pip install fastapi uvicorn
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# 2. Frontend
cd Frontend
npm install
npm run dev

# 3. Arduino
# Abrir Codigo_arduino.ino en Arduino IDE
# Configurar SSID/PASSWORD y IP del backend
# Subir al ESP32
```

## API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/temp` | Obtener lecturas de temperatura |
| POST | `/api/temp` | Registrar nueva temperatura |
| GET | `/api/stats` | Estadísticas (min/max/avg) |
| GET/POST | `/api/alert` | Estado de alerta del sistema |
| GET/POST | `/api/access` | Logs de acceso RFID |
| GET | `/api/health` | Estado del servidor |

## Tecnologías Utilizadas

- **Hardware**: ESP32, MFRC522, DHT11, LCD I2C, MAX7219
- **Backend**: Python 3.x, FastAPI, Uvicorn
- **Frontend**: JavaScript ES6+, Vite, Chart.js
- **Comunicación**: HTTP REST, WiFi

## Autor

Proyecto final para la materia de Sistemas Embebidos.

---

📖 Ver documentación completa en la carpeta `/Documentacion`
