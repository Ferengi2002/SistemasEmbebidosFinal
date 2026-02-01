# 🌡️ Sistema de Control de Acceso y Monitoreo de Temperatura

Sistema embebido completo con **ESP32** para control de acceso RFID y monitoreo de temperatura en tiempo real.

## 📸 Vista Previa

Dashboard web con diseño premium (glassmorphism) que muestra:

- Gráfica de temperatura en tiempo real
- Estadísticas (mínima, máxima, promedio)
- Estado de alerta del sistema
- Historial de accesos RFID

## 🚀 Inicio Rápido

### 1. Backend (Python)

```bash
cd Backend
pip install fastapi uvicorn
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend (Web)

```bash
cd Frontend
npm install
npm run dev
```

### 3. Hardware (Arduino)

1. Abrir `Arduino/Codigo_arduino.ino` en Arduino IDE
2. Configurar WiFi (líneas 11-14)
3. Subir al ESP32

## 🔧 Componentes Hardware

| Componente | Función |
|------------|---------|
| ESP32 | Microcontrolador principal |
| MFRC522 | Lector RFID |
| DHT11 | Sensor de temperatura |
| LCD 16x2 I2C | Display |
| MAX7219 (8x8) | Matriz LED |
| LED RGB | Indicador visual |
| Buzzer | Feedback sonoro |
| Botón | Interrupción manual |

## 📚 Documentación

Ver carpeta [`/Documentacion`](./Documentacion/) para:

- [README.md](./Documentacion/README.md) - Descripción completa
- [INSTALACION.md](./Documentacion/INSTALACION.md) - Guía de instalación
- [CONEXIONES.md](./Documentacion/CONEXIONES.md) - Diagrama de hardware
- [FUNCIONAMIENTO.md](./Documentacion/FUNCIONAMIENTO.md) - Explicación técnica
- [PRUEBAS.md](./Documentacion/PRUEBAS.md) - Guía de testing
- [DIAGRAMAS.md](./Documentacion/DIAGRAMAS.md) - Diagramas del sistema


## 🔌 API Endpoints

| Endpoint | Descripción |
|----------|-------------|
| `GET/POST /api/temp` | Datos de temperatura |
| `GET /api/stats` | Estadísticas |
| `GET/POST /api/alert` | Estado de alerta |
| `GET/POST /api/access` | Logs RFID |
| `GET /api/health` | Estado del servidor |

## 📁 Estructura

```
├── Arduino/           # Firmware ESP32
├── Backend/           # API REST (FastAPI)
├── Frontend/          # Dashboard Web (Vite)
└── Documentacion/     # Documentación técnica
```

---

**Proyecto Final** - Sistemas Embebidos
