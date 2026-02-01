# 🧪 Guía de Pruebas

Este documento describe cómo probar cada componente del sistema para verificar que funciona correctamente.

## Índice de Pruebas

1. [Pruebas del Backend](#1-pruebas-del-backend)
2. [Pruebas del Frontend](#2-pruebas-del-frontend)
3. [Pruebas del Hardware](#3-pruebas-del-hardware)
4. [Pruebas de Integración](#4-pruebas-de-integración)

---

## 1. Pruebas del Backend

### Requisito Previo

El backend debe estar corriendo:

```bash
cd Backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Test 1.1: Verificar que el servidor está activo

```bash
curl http://localhost:8000/api/health
```

**Resultado esperado:**

```json
{"status": "healthy", "timestamp": "...", "version": "2.0.0"}
```

### Test 1.2: Registrar temperatura

```bash
curl -X POST http://localhost:8000/api/temp -H "Content-Type: application/json" -d "{\"value\": 25.5}"
```

**Resultado esperado:**

```json
{"message": "Temperature recorded", "record": {"timestamp": "...", "value": 25.5}}
```

### Test 1.3: Obtener temperaturas

```bash
curl http://localhost:8000/api/temp
```

**Resultado esperado:**

```json
[{"timestamp": "...", "value": 25.5}, ...]
```

### Test 1.4: Obtener estadísticas

```bash
curl http://localhost:8000/api/stats
```

**Resultado esperado:**

```json
{"count": 1, "min": 25.5, "max": 25.5, "avg": 25.5, "last_value": 25.5, "last_timestamp": "..."}
```

### Test 1.5: Cambiar estado de alerta

```bash
# Activar alerta
curl -X POST http://localhost:8000/api/alert -H "Content-Type: application/json" -d "{\"state\": 1}"

# Verificar estado
curl http://localhost:8000/api/alert
```

**Resultado esperado:**

```json
{"state": 1}
```

### Test 1.6: Registrar acceso RFID

```bash
curl -X POST http://localhost:8000/api/access -H "Content-Type: application/json" -d "{\"uid\": \"20:EA:EF:1B\", \"authorized\": true, \"action\": \"scan\"}"
```

**Resultado esperado:**

```json
{"message": "Access recorded", "record": {...}}
```

### Test 1.7: Documentación interactiva

1. Abrir <http://localhost:8000/docs>
2. Verificar que aparece Swagger UI
3. Probar endpoints desde la interfaz

---

## 2. Pruebas del Frontend

### Requisito Previo

```bash
cd Frontend
npm run dev
```

### Test 2.1: Cargar dashboard

1. Abrir <http://localhost:5173>
2. **Verificar:**
   - [ ] Aparece el título "Sistema de Control IoT"
   - [ ] Se cargan las 4 tarjetas de estadísticas
   - [ ] La gráfica se renderiza
   - [ ] El indicador de conexión muestra "Conectado"

### Test 2.2: Actualización en tiempo real

1. Con el dashboard abierto, enviar temperatura desde terminal:

   ```bash
   curl -X POST http://localhost:8000/api/temp -H "Content-Type: application/json" -d "{\"value\": 30.0}"
   ```

2. **Verificar:**
   - [ ] La gráfica muestra el nuevo punto
   - [ ] La temperatura actual se actualiza a 30.0°C
   - [ ] El contador de puntos incrementa

### Test 2.3: Controles de zoom

1. Mover el slider de "Ventana de tiempo"
2. **Verificar:**
   - [ ] La gráfica cambia el rango visible
   - [ ] El label muestra el nuevo valor

3. Click en botones de zoom (+/-)
4. **Verificar:**
   - [ ] La ventana se ajusta
   - [ ] El slider refleja el cambio

### Test 2.4: Estado de alerta

1. Cambiar estado desde terminal:

   ```bash
   curl -X POST http://localhost:8000/api/alert -H "Content-Type: application/json" -d "{\"state\": 1}"
   ```

2. **Verificar:**
   - [ ] El panel de estado cambia a verde/activo
   - [ ] Muestra la hora de última actualización

### Test 2.5: Historial de accesos

1. Agregar acceso de prueba:

   ```bash
   curl -X POST http://localhost:8000/api/access -H "Content-Type: application/json" -d "{\"uid\": \"AA:BB:CC:DD\", \"authorized\": true}"
   ```

2. Click en botón de refrescar (🔄) en panel de accesos
3. **Verificar:**
   - [ ] Aparece el nuevo registro
   - [ ] Muestra UID, tiempo y badge "OK"

### Test 2.6: Modo oscuro

1. El dashboard usa tema oscuro por defecto
2. **Verificar:**
   - [ ] Fondo oscuro (#0f172a)
   - [ ] Texto claro
   - [ ] Efectos de glassmorphism visibles

---

## 3. Pruebas del Hardware

### Requisito Previo

- ESP32 programado y conectado a WiFi
- Monitor Serial abierto (115200 baud)

### Test 3.1: Conexión WiFi

**Verificar en Serial Monitor:**

```
Conectando a WiFi: TU_RED
.....
WiFi conectado!
IP: 192.168.X.X
```

**En LCD:**

```
WiFi OK
192.168.X.X
```

**En Matriz LED:**

- Debe mostrar ✅ brevemente

### Test 3.2: Lectura de temperatura

**Verificar en Serial Monitor (cada 5 segundos):**

```
Temp enviada (HTTP 200): 25.5°C
```

**En LCD:**

```
Temp: 25.5C
Esperando TAG...
```

**LED RGB:**

- Azul: < 20°C
- Verde: 20-25°C
- Amarillo: 25-29°C
- Rojo: > 29°C

### Test 3.3: Tarjeta RFID autorizada

1. Acercar tarjeta con UID configurado (0x20, 0xEA, 0xEF, 0x1B)

**Verificar:**

- [ ] Serial: "✓ TARJETA AUTORIZADA"
- [ ] LCD: "ACCESO CONCEDIDO"
- [ ] Matriz: Muestra ✅
- [ ] Buzzer: Doble beep corto
- [ ] Estado de alerta cambia (toggle)

### Test 3.4: Tarjeta RFID no autorizada

1. Acercar cualquier otra tarjeta

**Verificar:**

- [ ] Serial: "✗ TARJETA NO AUTORIZADA"
- [ ] LCD: "ACCESO DENEGADO"
- [ ] Matriz: Muestra ❌
- [ ] Buzzer: Beep largo
- [ ] LED RGB: Parpadea rojo 3 veces

### Test 3.5: Botón de interrupción

1. Presionar el botón conectado a GPIO 33

**Verificar:**

- [ ] Serial: ">>> INTERRUPCION DETECTADA: Boton presionado <<<"
- [ ] LCD: "Manual Reset" → "Sistema Listo"
- [ ] Matriz: Se limpia
- [ ] Buzzer: Beep corto

### Test 3.6: Debounce del botón

1. Presionar el botón repetidamente muy rápido (< 300ms)

**Verificar:**

- [ ] Solo se registra una activación cada 300ms mínimo

---

## 4. Pruebas de Integración

### Test 4.1: Flujo completo de temperatura

```
1. ESP32 lee temperatura ─────────────────▶│
2. ESP32 envía POST /api/temp ─────────────▶│ Backend
3. Backend guarda en data.json            │
4. Frontend hace polling cada 1s ◀─────────│
5. Dashboard actualiza gráfica             │
```

**Verificación:**

1. Ver temperatura en LCD del ESP32
2. Ver misma temperatura en dashboard web
3. Verificar que coinciden dentro de ±1 segundo

### Test 4.2: Flujo completo de acceso RFID

```
1. Tarjeta se acerca al lector ─────────────▶│
2. ESP32 valida UID                         │
3. ESP32 hace POST /api/alert ──────────────▶│ Backend
4. Backend actualiza state.json             │
5. Frontend detecta cambio ◀────────────────│
6. Dashboard actualiza indicador            │
```

**Verificación:**

1. Estado inicial: Alerta = 0 (inactivo)
2. Pasar tarjeta autorizada
3. Verificar en dashboard que estado cambia a "Activo"
4. Pasar tarjeta nuevamente
5. Verificar que estado cambia a "Inactivo"

### Test 4.3: Desconexión de red

1. Desconectar el ESP32 del WiFi (apagar router o salir de rango)

**Verificar:**

- [ ] ESP32 muestra "WiFi ERROR" en LCD
- [ ] Matriz muestra ❌
- [ ] ESP32 intenta reconectar automáticamente

1. Restaurar conexión WiFi

**Verificar:**

- [ ] ESP32 se reconecta
- [ ] Reanuda envío de datos
- [ ] Dashboard vuelve a mostrar "Conectado"

### Test 4.4: Backend offline

1. Detener el servidor backend (Ctrl+C)

**Verificar en ESP32:**

- [ ] Serial: "Error POST temp: connection refused"
- [ ] Sistema sigue funcionando localmente
- [ ] LCD sigue mostrando temperatura

**Verificar en Frontend:**

- [ ] Indicador cambia a "Desconectado"
- [ ] Gráfica deja de actualizarse

1. Reiniciar backend

**Verificar:**

- [ ] Frontend se reconecta automáticamente
- [ ] Datos fluyen nuevamente

---

## Checklist Final de Pruebas

### Backend ✅

- [ ] Servidor inicia sin errores
- [ ] Endpoint /api/health responde
- [ ] CRUD de temperatura funciona
- [ ] CRUD de alertas funciona
- [ ] CRUD de accesos funciona
- [ ] Estadísticas calculan correctamente

### Frontend ✅

- [ ] Dashboard carga correctamente
- [ ] Gráfica renderiza datos
- [ ] Controles de zoom funcionan
- [ ] Estadísticas se muestran
- [ ] Estado de alerta se actualiza
- [ ] Historial de accesos se muestra
- [ ] Diseño responsive funciona

### Hardware ✅

- [ ] ESP32 conecta a WiFi
- [ ] DHT11 lee temperatura
- [ ] MFRC522 detecta tarjetas
- [ ] LCD muestra información
- [ ] Matriz LED muestra íconos
- [ ] LED RGB cambia según temperatura
- [ ] Buzzer produce sonidos
- [ ] Botón dispara interrupción

### Integración ✅

- [ ] Datos fluyen ESP32 → Backend → Frontend
- [ ] Toggle de alerta funciona end-to-end
- [ ] Sistema se recupera de desconexiones

---

## Registro de Pruebas

| Fecha | Prueba | Resultado | Notas |
|-------|--------|-----------|-------|
| | | | |
| | | | |
| | | | |

---

## Comandos Útiles

### Limpiar datos de prueba

```bash
# En la carpeta Backend
echo "[]" > data.json
echo "[]" > access.json
echo "{\"alert\": 0}" > state.json
```

### Ver logs del backend

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000 --log-level debug
```

### Simular múltiples lecturas de temperatura

```bash
for i in {20..30}; do
  curl -X POST http://localhost:8000/api/temp \
    -H "Content-Type: application/json" \
    -d "{\"value\": $i.$((RANDOM % 10))}"
  sleep 1
done
```
