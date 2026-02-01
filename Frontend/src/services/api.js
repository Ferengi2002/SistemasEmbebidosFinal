// Configuración de la API
import { getConfig } from '../config/app.js';

// Clase para manejar las llamadas a la API
class ApiService {
  constructor() {
    this.config = getConfig('api');
  }

  async request(endpoint, options = {}) {
    const url = `${this.config.baseURL}${endpoint}`;
    console.log('ApiService - Haciendo petición a:', url);
    
    const defaultOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(this.config.timeout)
    };

    try {
      const response = await fetch(url, { ...defaultOptions, ...options });
      console.log('ApiService - Response status:', response.status);
      console.log('ApiService - Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const text = await response.text();
      console.log('ApiService - Response text:', text);
      
      try {
        const json = JSON.parse(text);
        console.log('ApiService - Parsed JSON:', json);
        return json;
      } catch (parseError) {
        console.error('ApiService - Error parsing JSON:', parseError);
        throw new Error(`Respuesta no es JSON válido: ${text}`);
      }
    } catch (error) {
      console.error('ApiService - Error en petición:', error);
      if (error.name === 'AbortError') {
        throw new Error('Timeout: La petición tardó demasiado');
      }
      throw error;
    }
  }

  async getTemperatureData() {
    return this.request(this.config.endpoints.temperature);
  }

  async getAlertState() {
    return this.request(this.config.endpoints.alert);
  }
}

// Instancia singleton de la API
const apiService = new ApiService();

export { apiService, ApiService };
