// Servicio para manejar el estado de alerta del datacenter
import { apiService } from './api.js';
import { getConfig } from '../config/app.js';

class AlertService {
  constructor() {
    this.currentState = null;
    this.listeners = [];
    this.isPolling = false;
    this.pollInterval = null;
    this.pollRate = getConfig('polling.interval');
  }

  // Agregar listener para cambios en el estado
  addListener(callback) {
    this.listeners.push(callback);
  }

  // Remover listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Notificar a todos los listeners
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.currentState));
  }

  // Obtener estado actual de la alerta
  async fetchAlertState() {
    try {
      console.log('AlertService - Obteniendo estado de alerta desde:', `${apiService.config.baseURL}${apiService.config.endpoints.alert}`);
      const response = await apiService.getAlertState();
      console.log('AlertService - Respuesta RAW recibida:', response);
      console.log('AlertService - Tipo de response:', typeof response);
      console.log('AlertService - Claves disponibles:', Object.keys(response || {}));
      
      // Validar que la respuesta tenga la estructura esperada
      if (!response || typeof response !== 'object') {
        throw new Error('Respuesta inválida del servidor');
      }

      // Intentar encontrar el campo de estado - ahora usando "state" como campo principal
      let alertValue;
      if (response.hasOwnProperty('state')) {
        alertValue = response.state;
        console.log('AlertService - Usando campo "state":', alertValue);
      } else if (response.hasOwnProperty('alert')) {
        alertValue = response.alert;
        console.log('AlertService - Usando campo "alert":', alertValue);
      } else if (response.hasOwnProperty('status')) {
        alertValue = response.status;
        console.log('AlertService - Usando campo "status":', alertValue);
      } else {
        console.warn('AlertService - Campos disponibles en la respuesta:', Object.keys(response));
        console.warn('AlertService - Respuesta completa:', JSON.stringify(response, null, 2));
        throw new Error(`Campo de estado no encontrado. Campos disponibles: ${Object.keys(response).join(', ')}`);
      }

      // Convertir a número de forma más robusta
      const numericAlert = Number(alertValue);
      if (isNaN(numericAlert)) {
        console.error('AlertService - Valor de state no es numérico:', alertValue, 'tipo:', typeof alertValue);
        throw new Error(`Valor de state inválido: ${alertValue} (tipo: ${typeof alertValue})`);
      }
      
      const newState = {
        state: numericAlert,  // Cambiado de 'alert' a 'state' para ser consistente
        isOpen: numericAlert === 1,
        timestamp: new Date(),
        status: numericAlert === 1 ? 'Abierto' : 'Cerrado'
      };

      console.log('AlertService - Nuevo estado procesado:', newState);

      // Solo notificar si el estado cambió
      if (!this.currentState || this.currentState.state !== newState.state) {
        console.log('AlertService - Estado cambió, notificando listeners');
        this.currentState = newState;
        this.notifyListeners();
      } else {
        // Actualizar timestamp aunque el estado no haya cambiado
        console.log('AlertService - Estado sin cambios, actualizando timestamp');
        this.currentState.timestamp = newState.timestamp;
        this.notifyListeners(); // Notificar para actualizar timestamp en UI
      }

      return this.currentState;
    } catch (error) {
      console.error('Error al obtener estado de alerta:', error);
      
      // En caso de error, mantener el último estado conocido pero marcar como error
      if (this.currentState) {
        this.currentState.error = true;
        this.currentState.timestamp = new Date();
        this.notifyListeners();
      } else {
        // Si no hay estado previo, crear uno de error
        this.currentState = {
          state: null,  // Cambiado de 'alert' a 'state'
          isOpen: false,
          error: true,
          timestamp: new Date(),
          status: 'Error de conexión'
        };
        this.notifyListeners();
      }
      
      throw error;
    }
  }

  // Iniciar polling automático
  startPolling(rate = this.pollRate) {
    if (this.isPolling) return;
    
    this.pollRate = rate;
    this.isPolling = true;
    
    // Fetch inicial
    this.fetchAlertState();
    
    // Configurar intervalo
    this.pollInterval = setInterval(() => {
      this.fetchAlertState();
    }, this.pollRate);
  }

  // Detener polling
  stopPolling() {
    if (!this.isPolling) return;
    
    this.isPolling = false;
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  // Obtener estado actual
  getCurrentState() {
    return this.currentState;
  }

  // Verificar si está polling
  isPollingActive() {
    return this.isPolling;
  }
}

// Instancia singleton del servicio
const alertService = new AlertService();

export { alertService, AlertService };

// Función de prueba para debugging (solo en desarrollo)
if (getConfig('dev.enableLogging')) {
  window.testAlertService = async () => {
    console.log('🧪 Probando AlertService...');
    console.log('🔗 URL completa:', `${apiService.config.baseURL}${apiService.config.endpoints.alert}`);
    
    try {
      // Probar conectividad básica con fetch directo
      console.log('📡 Probando conectividad directa...');
      const directResponse = await fetch(`${apiService.config.baseURL}${apiService.config.endpoints.alert}`);
      console.log('📡 Direct Status:', directResponse.status);
      console.log('📡 Direct Headers:', Object.fromEntries(directResponse.headers.entries()));
      
      const directText = await directResponse.text();
      console.log('📡 Direct Response text:', directText);
      
      // Intentar parsear JSON del fetch directo
      let directJsonData;
      try {
        directJsonData = JSON.parse(directText);
        console.log('📡 Direct Parsed JSON:', directJsonData);
        console.log('📡 Direct JSON keys:', Object.keys(directJsonData || {}));
        console.log('📡 Campo "state":', directJsonData.state);
        console.log('📡 Tipo de "state":', typeof directJsonData.state);
      } catch (e) {
        console.error('📡 Error parsing direct JSON:', e);
        return { error: 'JSON inválido', raw: directText };
      }
      
      // Probar el servicio completo
      console.log('⚡ Probando AlertService completo...');
      const result = await alertService.fetchAlertState();
      console.log('✅ Resultado final:', result);
      return result;
    } catch (error) {
      console.log('❌ Error:', error);
      return { error: error.message };
    }
  };

  // Función para verificar la estructura de la respuesta
  window.inspectAlertResponse = async () => {
    try {
      const response = await fetch(`${apiService.config.baseURL}${apiService.config.endpoints.alert}`);
      const text = await response.text();
      const json = JSON.parse(text);
      
      console.log('🔍 Análisis de la respuesta:');
      console.log('📄 Texto crudo:', text);
      console.log('🧬 Estructura JSON:', json);
      console.log('🏷️ Tipo:', typeof json);
      console.log('🔑 Claves:', Object.keys(json || {}));
      console.log('📊 Valores:', Object.values(json || {}));
      console.log('🎯 Campo "state":', json.state, 'tipo:', typeof json.state);
      
      return json;
    } catch (error) {
      console.error('❌ Error inspeccionando respuesta:', error);
      return null;
    }
  };
}