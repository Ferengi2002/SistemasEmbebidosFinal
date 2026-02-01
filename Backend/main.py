"""
Sistema de Control de Acceso y Monitoreo de Temperatura
Backend API REST - FastAPI

Endpoints:
- /api/temp (GET/POST) - Datos de temperatura
- /api/alert (GET/POST) - Estado de alerta del sistema
- /api/access (GET/POST) - Logs de acceso RFID
- /api/stats - Estadísticas de temperatura
- /api/health - Estado del servidor
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import Optional, List
import json
import os

# ============== CONFIGURACIÓN ==============
app = FastAPI(
    title="Sistema de Control de Acceso IoT",
    description="API para monitoreo de temperatura y control de acceso RFID con ESP32",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Rutas de los archivos de datos
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
data_file = os.path.join(DATA_DIR, "data.json")
state_file = os.path.join(DATA_DIR, "state.json")
access_file = os.path.join(DATA_DIR, "access.json")

# CORS - Permitir conexiones desde cualquier origen
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_credentials=True,
    allow_headers=["*"],
)

# ============== MODELOS ==============
class TempRequest(BaseModel):
    value: float

class AlertRequest(BaseModel):
    state: int

class AccessRequest(BaseModel):
    uid: str
    authorized: bool
    action: Optional[str] = "scan"

class AccessLog(BaseModel):
    timestamp: str
    uid: str
    authorized: bool
    action: str

class TempStats(BaseModel):
    count: int
    min: float
    max: float
    avg: float
    last_value: Optional[float]
    last_timestamp: Optional[str]

# ============== UTILIDADES ==============
def ensure_files():
    """Asegurar que los archivos de datos existen"""
    if not os.path.exists(data_file):
        with open(data_file, "w") as f:
            json.dump([], f)
    if not os.path.exists(state_file):
        with open(state_file, "w") as f:
            json.dump({"alert": 0}, f)
    if not os.path.exists(access_file):
        with open(access_file, "w") as f:
            json.dump([], f)

ensure_files()

def read_json_file(path, default):
    """Leer archivo JSON de forma segura"""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        return default

def write_json_file(path, content):
    """Escribir archivo JSON"""
    with open(path, "w", encoding="utf-8") as f:
        json.dump(content, f, indent=2, ensure_ascii=False)

def get_timestamp():
    """Obtener timestamp actual en GMT-5"""
    now = datetime.utcnow() - timedelta(hours=5)
    return now.strftime("%Y-%m-%dT%H:%M:%S")

# ============== ENDPOINTS DE TEMPERATURA ==============
@app.post("/api/temp", tags=["Temperatura"])
async def record_temperature(temp: TempRequest):
    """
    Registrar una nueva lectura de temperatura.
    Enviado por el ESP32 cada 5 segundos.
    """
    entry = {
        "timestamp": get_timestamp(),
        "value": round(temp.value, 2)
    }

    records = read_json_file(data_file, [])
    records.append(entry)
    
    # Mantener solo los últimos 1000 registros para evitar archivos muy grandes
    if len(records) > 1000:
        records = records[-1000:]
    
    write_json_file(data_file, records)

    return {"message": "Temperature recorded", "record": entry}

@app.get("/api/temp", tags=["Temperatura"])
async def get_temperatures(limit: int = 100):
    """
    Obtener las últimas lecturas de temperatura.
    - limit: Número máximo de registros a retornar (default: 100)
    """
    records = read_json_file(data_file, [])
    return records[-limit:]

@app.get("/api/stats", tags=["Temperatura"], response_model=TempStats)
async def get_temperature_stats():
    """
    Obtener estadísticas de temperatura:
    - Mínima, máxima y promedio
    - Último valor registrado
    """
    records = read_json_file(data_file, [])
    
    if not records:
        return TempStats(
            count=0,
            min=0.0,
            max=0.0,
            avg=0.0,
            last_value=None,
            last_timestamp=None
        )
    
    values = [r["value"] for r in records]
    last_record = records[-1]
    
    return TempStats(
        count=len(records),
        min=round(min(values), 2),
        max=round(max(values), 2),
        avg=round(sum(values) / len(values), 2),
        last_value=last_record["value"],
        last_timestamp=last_record["timestamp"]
    )

# ============== ENDPOINTS DE ALERTA ==============
@app.post("/api/alert", tags=["Alerta"])
async def set_alert(alert: AlertRequest):
    """
    Establecer estado de alerta del sistema.
    - state: 0 (desactivado) o 1 (activado)
    """
    if alert.state not in (0, 1):
        raise HTTPException(status_code=400, detail="state must be 0 or 1")
    
    write_json_file(state_file, {"alert": alert.state})
    return {"message": "Alert state updated", "state": alert.state}

@app.get("/api/alert", tags=["Alerta"])
async def get_alert():
    """Obtener estado actual de alerta"""
    current = read_json_file(state_file, {"alert": 0})
    return {"state": current.get("alert", 0)}

# ============== ENDPOINTS DE ACCESO RFID ==============
@app.post("/api/access", tags=["Acceso RFID"])
async def record_access(access: AccessRequest):
    """
    Registrar un intento de acceso con tarjeta RFID.
    - uid: Identificador único de la tarjeta
    - authorized: Si el acceso fue autorizado
    - action: Tipo de acción (scan, entry, exit)
    """
    entry = {
        "timestamp": get_timestamp(),
        "uid": access.uid,
        "authorized": access.authorized,
        "action": access.action
    }

    records = read_json_file(access_file, [])
    records.append(entry)
    
    # Mantener solo los últimos 500 registros
    if len(records) > 500:
        records = records[-500:]
    
    write_json_file(access_file, records)

    return {"message": "Access recorded", "record": entry}

@app.get("/api/access", tags=["Acceso RFID"])
async def get_access_history(limit: int = 50):
    """
    Obtener historial de accesos RFID.
    - limit: Número máximo de registros (default: 50)
    """
    records = read_json_file(access_file, [])
    # Retornar en orden inverso (más reciente primero)
    return list(reversed(records[-limit:]))

@app.get("/api/access/stats", tags=["Acceso RFID"])
async def get_access_stats():
    """
    Obtener estadísticas de acceso:
    - Total de intentos
    - Accesos autorizados vs rechazados
    """
    records = read_json_file(access_file, [])
    
    total = len(records)
    authorized = sum(1 for r in records if r.get("authorized", False))
    rejected = total - authorized
    
    return {
        "total": total,
        "authorized": authorized,
        "rejected": rejected,
        "authorization_rate": round((authorized / total * 100) if total > 0 else 0, 1)
    }

# ============== ENDPOINTS DE SISTEMA ==============
@app.get("/api/health", tags=["Sistema"])
async def health_check():
    """
    Verificar estado del servidor.
    Útil para verificar conectividad desde el ESP32.
    """
    return {
        "status": "healthy",
        "timestamp": get_timestamp(),
        "version": "2.0.0"
    }

@app.get("/", tags=["Sistema"])
async def root():
    """Endpoint raíz - Información básica del API"""
    return {
        "name": "Sistema de Control de Acceso IoT",
        "version": "2.0.0",
        "docs": "/docs",
        "endpoints": [
            "GET/POST /api/temp",
            "GET /api/stats",
            "GET/POST /api/alert",
            "GET/POST /api/access",
            "GET /api/health"
        ]
    }

if __name__ == "__main__":
    import uvicorn
    # Escuchar en todas las interfaces para que el ESP32 pueda conectar
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
