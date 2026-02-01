# 🧪 Guía de Pruebas Paso a Paso

## Guía para Probar el Sistema Completo

Esta guía te llevará paso a paso para verificar que todo funciona correctamente después de conectar el hardware.

---

## 📋 Requisitos Previos

Antes de comenzar las pruebas, asegúrate de tener:

- [ ] Hardware conectado según `GUIA_ENSAMBLAJE.md`
- [ ] Arduino IDE instalado con librerías
- [ ] Código cargado en el ESP32
- [ ] Backend corriendo (`uvicorn main:app --reload --host 0.0.0.0 --port 8000`)
- [ ] Frontend corriendo (`npm run dev`)
- [ ] Una tarjeta RFID/NFC para probar

---

## 🔄 FASE 1: Verificación Inicial del ESP32

### Paso 1.1: Abrir Monitor Serial

1. Conecta el ESP32 por USB
2. Abre **Arduino IDE**
3. Ve a **Herramientas → Monitor Serial**
4. Configura a **115200 baud**
5. Presiona el botón **EN** (reset) en el ESP32

### Paso 1.2: Verificar Inicio del Sistema

**Deberías ver en el Monitor Serial:**

```
Iniciando Sys...
Conectando a WiFi: [TU_RED]
.....
WiFi conectado!
IP: 192.168.X.X
RFID FW: 0x92
Sistema Listo
```

**Checklist de inicio:**

- [ ] Mensaje "Iniciando Sys..." aparece
- [ ] WiFi se conecta (no queda en puntos infinitos)
- [ ] Muestra la IP asignada
- [ ] RFID FW muestra versión (0x91 o 0x92)

**Si algo falla:**

| Problema | Causa probable | Solución |
|----------|----------------|----------|
| Puntos infinitos (...) | WiFi incorrecto | Verificar SSID y PASSWORD en código |
| RFID FW: 0x00 o 0xFF | RFID mal conectado | Revisar cables del MFRC522 |
| Error I2C | LCD mal conectado | Verificar SDA/SCL |

---

## 🌡️ FASE 2: Probar Sensor de Temperatura (DHT11)

### Paso 2.1: Verificar Lectura en Serial

1. Espera 5 segundos después del inicio
2. Observa el Monitor Serial

**Deberías ver:**

```
Temp enviada (HTTP 200): 25.5°C
Temp enviada (HTTP 200): 25.6°C
...
```

### Paso 2.2: Verificar en LCD

El LCD debe mostrar:

```
┌────────────────┐
│Temp: 25.5C     │
│Esperando TAG...│
└────────────────┘
```

### Paso 2.3: Verificar LED RGB

| Temperatura | Color esperado |
|-------------|----------------|
| < 20°C | Azul |
| 20-25°C | Verde → Transición |
| 25-29°C | Amarillo/Naranja |
| > 29°C | Rojo |

**Prueba:** Calienta el sensor con tus dedos y observa el cambio de color.

### Paso 2.4: Verificar en Dashboard Web

1. Abre <http://localhost:5173> en tu navegador
2. Espera 5-10 segundos

**Deberías ver:**

- [ ] Gráfica con puntos de temperatura
- [ ] Temperatura actual en la tarjeta superior
- [ ] Indicador "Conectado" (punto verde)

**Checklist DHT11:**

- [ ] Serial muestra temperaturas
- [ ] LCD muestra temperatura
- [ ] LED cambia de color según temperatura
- [ ] Dashboard web muestra datos

---

## 🔐 FASE 3: Probar Lector RFID

### Paso 3.1: Probar Tarjeta Autorizada

1. Acerca la tarjeta **autorizada** al lector RFID
2. Mantén la tarjeta cerca ~1 segundo

**Deberías ver:**

En **Serial Monitor:**

```
✓ TARJETA AUTORIZADA
Toggle alert: 0 -> 1 (HTTP 200)
```

En **LCD:**

```
┌────────────────┐
│ACCESO          │
│CONCEDIDO       │
└────────────────┘
```

En **Matriz LED:**

- Muestra ícono ✅ (check) durante ~1 segundo

En **Buzzer:**

- Dos beeps cortos

### Paso 3.2: Probar Tarjeta NO Autorizada

1. Acerca **cualquier otra tarjeta** al lector
2. Mantén la tarjeta cerca ~1 segundo

**Deberías ver:**

En **Serial Monitor:**

```
✗ TARJETA NO AUTORIZADA
UID rechazado: XX:XX:XX:XX
```

En **LCD:**

```
┌────────────────┐
│ACCESO          │
│DENEGADO        │
└────────────────┘
```

En **Matriz LED:**

- Muestra ícono ❌ (cruz) durante ~1 segundo

En **LED RGB:**

- Parpadea en rojo 3 veces

En **Buzzer:**

- Un beep largo

### Paso 3.3: Verificar Toggle de Estado

1. Abre el Dashboard web
2. Observa el panel "Estado del Sistema"
3. Pasa la tarjeta autorizada

**Deberías ver:**

- Estado cambia de "Inactivo" a "Activo" (o viceversa)
- El color del indicador cambia

**Checklist RFID:**

- [ ] Tarjeta autorizada muestra "ACCESO CONCEDIDO"
- [ ] Tarjeta no autorizada muestra "ACCESO DENEGADO"
- [ ] Matriz LED muestra íconos correctos
- [ ] Buzzer suena diferente para cada caso
- [ ] LED parpadea rojo en acceso denegado
- [ ] Dashboard refleja cambio de estado

---

## 🔘 FASE 4: Probar Botón de Interrupción

### Paso 4.1: Presionar el Botón

1. Localiza el botón conectado a GPIO 33
2. Presiónalo una vez

**Deberías ver:**

En **Serial Monitor:**

```
>>> INTERRUPCION DETECTADA: Boton presionado <<<
```

En **LCD:**

```
┌────────────────┐
│Manual Reset    │
│                │
└────────────────┘
```

(Después de 1 segundo vuelve a "Sistema Listo")

En **Matriz LED:**

- Se limpia/apaga

En **Buzzer:**

- Un beep corto

### Paso 4.2: Probar Debounce

1. Presiona el botón muy rápido varias veces (< 300ms entre pulsaciones)
2. Observa el Serial Monitor

**Resultado esperado:**

- Solo se registra UNA interrupción cada 300ms mínimo
- No se disparan múltiples eventos por rebote

**Checklist Botón:**

- [ ] Serial muestra mensaje de interrupción
- [ ] LCD muestra "Manual Reset"
- [ ] Matriz se limpia
- [ ] Buzzer suena
- [ ] Debounce funciona (no múltiples disparos)

---

## 💻 FASE 5: Probar Backend API

### Paso 5.1: Verificar Endpoints con Curl

Abre una terminal (CMD o PowerShell) y ejecuta:

**Verificar salud del servidor:**

```bash
curl http://localhost:8000/api/health
```

Esperado: `{"status":"healthy",...}`

**Ver temperaturas registradas:**

```bash
curl http://localhost:8000/api/temp
```

Esperado: Array con registros `[{"timestamp":...,"value":...},...]`

**Ver estadísticas:**

```bash
curl http://localhost:8000/api/stats
```

Esperado: `{"count":X,"min":X,"max":X,"avg":X,...}`

**Ver estado de alerta:**

```bash
curl http://localhost:8000/api/alert
```

Esperado: `{"state":0}` o `{"state":1}`

### Paso 5.2: Probar Documentación Interactiva

1. Abre <http://localhost:8000/docs>
2. Deberías ver la interfaz Swagger UI
3. Prueba ejecutar endpoints desde la interfaz

**Checklist Backend:**

- [ ] /api/health responde
- [ ] /api/temp tiene datos
- [ ] /api/stats calcula correctamente
- [ ] /api/alert refleja estado actual
- [ ] Swagger UI funciona

---

## 🌐 FASE 6: Probar Dashboard Web

### Paso 6.1: Verificar Componentes Visuales

1. Abre <http://localhost:5173>
2. Verifica cada sección:

| Sección | Qué verificar |
|---------|---------------|
| Header | Título "Sistema de Control IoT" visible |
| Conexión | Punto verde + "Conectado" |
| Stats | 4 tarjetas con temperatura actual, mín, máx, promedio |
| Gráfica | Línea con puntos de temperatura |
| Controles | Sliders funcionan, botones responden |
| Estado | Panel muestra "Activo" o "Inactivo" |
| Accesos | Lista de accesos RFID (puede estar vacía) |

### Paso 6.2: Probar Interactividad

**Controles de tiempo:**

1. Mueve el slider "Ventana de tiempo"
2. La gráfica debe ajustar el rango visible

**Controles de zoom:**

1. Click en botón ➕ (zoom in)
2. Click en botón ➖ (zoom out)
3. Click en 🔄 (reset)

**Botón Pausar:**

1. Click en "⏸️ Pausar"
2. La gráfica deja de actualizarse
3. Click de nuevo para reanudar

### Paso 6.3: Probar Actualización en Tiempo Real

1. Observa la gráfica
2. Cada segundo debe agregar un nuevo punto
3. La hora de "Última actualización" debe cambiar

**Checklist Frontend:**

- [ ] Página carga sin errores
- [ ] Indicador de conexión muestra "Conectado"
- [ ] Estadísticas muestran valores
- [ ] Gráfica tiene datos
- [ ] Controles funcionan
- [ ] Se actualiza en tiempo real

---

## 🔗 FASE 7: Prueba de Integración Completa

### Escenario de Prueba Completo

Realiza esta secuencia y verifica cada paso:

| # | Acción | Verificar en ESP32 | Verificar en Web |
|---|--------|-------------------|------------------|
| 1 | Esperar 10 segundos | Serial muestra temperaturas | Gráfica tiene puntos |
| 2 | Pasar tarjeta autorizada | LCD: "ACCESO CONCEDIDO" | Estado cambia |
| 3 | Esperar 5 segundos | - | Historial muestra acceso |
| 4 | Pasar tarjeta NO autorizada | LCD: "ACCESO DENEGADO" | Historial muestra rechazo |
| 5 | Presionar botón | LCD: "Manual Reset" | - |
| 6 | Pasar tarjeta autorizada | LCD: "ACCESO CONCEDIDO" | Estado cambia de nuevo |

### Registro de Pruebas

Usa esta tabla para documentar los resultados:

| Prueba | Resultado | Notas |
|--------|-----------|-------|
| WiFi conecta | ☐ Pasa / ☐ Falla | |
| DHT11 lee temperatura | ☐ Pasa / ☐ Falla | |
| LED RGB cambia color | ☐ Pasa / ☐ Falla | |
| RFID autorizado | ☐ Pasa / ☐ Falla | |
| RFID rechazado | ☐ Pasa / ☐ Falla | |
| Matriz muestra íconos | ☐ Pasa / ☐ Falla | |
| Buzzer suena | ☐ Pasa / ☐ Falla | |
| Botón interrupción | ☐ Pasa / ☐ Falla | |
| Backend responde | ☐ Pasa / ☐ Falla | |
| Dashboard muestra datos | ☐ Pasa / ☐ Falla | |
| Toggle estado funciona | ☐ Pasa / ☐ Falla | |

---

## ❌ Solución de Problemas Comunes

### ESP32 no se conecta a WiFi

1. Verificar SSID exacto (mayúsculas/minúsculas)
2. Verificar PASSWORD
3. Router debe ser 2.4GHz (no 5GHz)
4. ESP32 cerca del router

### No se envían datos al backend

1. Verificar IP correcta en código Arduino
2. Backend debe correr con `--host 0.0.0.0`
3. Firewall puede bloquear puerto 8000
4. ESP32 y PC deben estar en misma red

### LCD no muestra nada

1. Ajustar potenciómetro de contraste
2. Verificar conexión I2C (SDA/SCL)
3. Verificar alimentación 5V

### RFID no detecta tarjetas

1. Verificar conexiones SPI
2. Tarjeta debe estar a < 3cm del lector
3. Verificar alimentación 3.3V (NO 5V)

### Dashboard no carga datos

1. Abrir consola del navegador (F12)
2. Verificar errores de red
3. Verificar que backend está corriendo
4. Verificar CORS habilitado en backend

---

## ✅ Pruebas Completadas

Una vez todas las pruebas pasen, el sistema está listo para uso en producción.

**Firma del responsable de pruebas:**

Nombre: _______________________

Fecha: _______________________

Resultado: ☐ APROBADO / ☐ REQUIERE AJUSTES
