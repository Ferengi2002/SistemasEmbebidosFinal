// Servicio para manejar los datos de temperatura
import { apiService } from './api.js';
import { getConfig } from '../config/app.js';

class TemperatureService {
  constructor() {
    this.data = [];
    this.listeners = [];
    this.isPolling = false;
    this.pollInterval = null;
    this.pollRate = getConfig('polling.interval');
  }

  // Agregar listener para cambios en los datos
  addListener(callback) {
    this.listeners.push(callback);
  }

  // Remover listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Notificar a todos los listeners
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.data));
  }

  // Obtener datos y procesarlos
  async fetchData() {
    try {
      const rawData = await apiService.getTemperatureData();
      
      // Procesar y ordenar los datos
      this.data = rawData
        .map(item => ({
          timestamp: new Date(item.timestamp),
          value: parseFloat(item.value),
          x: new Date(item.timestamp),
          y: parseFloat(item.value)
        }))
        .sort((a, b) => a.timestamp - b.timestamp);

      this.notifyListeners();
      return this.data;
    } catch (error) {
      console.error('Error al obtener datos de temperatura:', error);
      throw error;
    }
  }

  // Filtrar datos por ventana de tiempo
  getDataInWindow(windowMinutes, offsetMinutes = 0) {
    if (this.data.length === 0) return [];

    const latestTime = this.data[this.data.length - 1].timestamp;
    const windowEnd = new Date(latestTime.getTime() - offsetMinutes * 60000);
    const windowStart = new Date(windowEnd.getTime() - windowMinutes * 60000);

    return this.data.filter(point => 
      point.timestamp >= windowStart && point.timestamp <= windowEnd
    );
  }

  // Obtener información de tiempo disponible
  getTimeSpanInfo() {
    if (this.data.length === 0) {
      return { totalMinutes: 0, earliestTime: null, latestTime: null };
    }

    const earliestTime = this.data[0].timestamp;
    const latestTime = this.data[this.data.length - 1].timestamp;
    const totalMinutes = (latestTime - earliestTime) / 60000;

    return { totalMinutes, earliestTime, latestTime };
  }

  // Iniciar polling automático
  startPolling(rate = this.pollRate) {
    if (this.isPolling) return;
    
    this.pollRate = rate;
    this.isPolling = true;
    
    // Fetch inicial
    this.fetchData();
    
    // Configurar intervalo
    this.pollInterval = setInterval(() => {
      this.fetchData();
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

  // Obtener datos actuales
  getCurrentData() {
    return this.data;
  }

  // Limpiar datos
  clearData() {
    this.data = [];
    this.notifyListeners();
  }
}

// Instancia singleton del servicio
const temperatureService = new TemperatureService();

export { temperatureService, TemperatureService };
