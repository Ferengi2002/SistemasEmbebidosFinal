# 🔧 Guía de Instalación

Esta guía te llevará paso a paso para configurar y ejecutar el sistema completo.

## Requisitos Previos

### Software Necesario

| Software | Versión | Descarga |
|----------|---------|----------|
| Python | 3.8+ | [python.org](https://python.org) |
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| Arduino IDE | 2.x | [arduino.cc](https://www.arduino.cc/en/software) |
| Driver CP210x | - | [Silicon Labs](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers) |

### Hardware Necesario

- ESP32 DevKit v1 (30 pines)
- Módulo RFID MFRC522
- Sensor DHT11
- LCD 16x2 con módulo I2C
- Matriz LED 8x8 con MAX7219
- LED RGB (ánodo común)
- Buzzer pasivo
- Pulsador (botón)
- Resistencias 220Ω (3x para RGB)
- Cables jumper
- Protoboard

---

## 1. Instalación del Backend

### Paso 1: Navegar a la carpeta

```bash
cd Backend
```

### Paso 2: Crear entorno virtual (recomendado)

```bash
python -m venv venv

# Windows
.\venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

### Paso 3: Instalar dependencias

```bash
pip install fastapi uvicorn
```

### Paso 4: Ejecutar el servidor

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

> **Nota**: El flag `--host 0.0.0.0` es **crítico** para que el ESP32 pueda conectarse desde la red local.

### Verificar instalación

Abre en tu navegador:

- <http://localhost:8000> → Debe mostrar info del API
- <http://localhost:8000/docs> → Documentación interactiva

---

## 2. Instalación del Frontend

### Paso 1: Navegar a la carpeta

```bash
cd Frontend
```

### Paso 2: Instalar dependencias

```bash
npm install
```

### Paso 3: Ejecutar servidor de desarrollo

```bash
npm run dev
```

### Verificar instalación

Abre en tu navegador:

- <http://localhost:5173> → Dashboard del sistema

---

## 3. Configuración del Arduino (ESP32)

### Paso 1: Configurar Arduino IDE para ESP32

1. Abrir Arduino IDE
2. Ir a **Archivo → Preferencias**
3. En "Gestor de URLs Adicionales de Tarjetas", agregar:

   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```

4. Ir a **Herramientas → Placa → Gestor de tarjetas**
5. Buscar "esp32" e instalar **esp32 by Espressif Systems**

### Paso 2: Instalar Librerías Requeridas

Ir a **Sketch → Incluir librería → Administrar bibliotecas** e instalar:

| Librería | Autor | Uso |
|----------|-------|-----|
| DHT sensor library | Adafruit | Sensor de temperatura |
| MFRC522 | GithubCommunity | Lector RFID |
| LiquidCrystal_I2C | Frank de Brabander | Pantalla LCD |
| LedControl | Eberhard Fahle | Matriz LED 8x8 |

### Paso 3: Configurar credenciales

Abrir `Arduino/Codigo_arduino.ino` y editar las líneas 10-14:

```cpp
const char* SSID = "TU_RED_WIFI";           // Nombre de tu WiFi
const char* PASSWORD = "TU_PASSWORD";        // Contraseña
const char* BACKEND_URL = "http://TU_IP:8000/api/temp";
const char* ALERT_URL = "http://TU_IP:8000/api/alert";
```

### Cómo obtener tu IP local

```bash
# Windows
ipconfig

# Buscar "IPv4 Address" en tu adaptador de red
# Ejemplo: 192.168.1.100
```

### Paso 4: Seleccionar placa y puerto

1. **Herramientas → Placa** → ESP32 Dev Module
2. **Herramientas → Puerto** → COM# (donde está conectado el ESP32)

### Paso 5: Subir el código

1. Conectar ESP32 por USB
2. Presionar botón BOOT en el ESP32 al iniciar la carga
3. Click en **Subir** (→)
4. Esperar a que termine la carga

---

## 4. Verificar Todo el Sistema

### Checklist de verificación

- [ ] Backend corriendo en <http://localhost:8000>
- [ ] Frontend corriendo en <http://localhost:5173>
- [ ] ESP32 conectado al WiFi (ver Serial Monitor)
- [ ] LCD muestra "Sistema Listo"
- [ ] Dashboard muestra datos de temperatura

### Monitor Serial

Para ver los logs del ESP32:

1. **Herramientas → Monitor Serial**
2. Configurar a **115200 baud**

Deberías ver:

```
Conectando a WiFi: TU_RED
.....
WiFi conectado!
IP: 192.168.1.XXX
Temp enviada (HTTP 200): 25.5°C
```

---

## Solución de Problemas

### El ESP32 no se conecta al WiFi

- Verificar que SSID y PASSWORD son correctos
- Asegurar que el router está en 2.4GHz (no 5GHz)
- El ESP32 debe estar cerca del router

### No se envían datos al backend

- Verificar que la IP del backend es correcta
- El backend debe correr con `--host 0.0.0.0`
- Verificar que no hay firewall bloqueando el puerto 8000

### El frontend no muestra datos

- Abrir consola del navegador (F12) y revisar errores
- Verificar que el backend está corriendo
- Verificar conexión a <http://localhost:8000/api/temp>

### Error al subir código al ESP32

- Instalar driver CP210x
- Mantener presionado el botón BOOT durante la carga
- Probar con otro cable USB (algunos solo cargan, no transmiten datos)

---

## Próximos Pasos

Una vez instalado todo, revisa:

- [CONEXIONES.md](./CONEXIONES.md) - Diagrama de cableado
- [FUNCIONAMIENTO.md](./FUNCIONAMIENTO.md) - Explicación técnica
- [PRUEBAS.md](./PRUEBAS.md) - Cómo probar el sistema
