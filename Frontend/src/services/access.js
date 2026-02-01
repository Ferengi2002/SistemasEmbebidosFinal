// Servicio para manejar los logs de acceso
import { apiService } from './api.js';
import { getConfig } from '../config/app.js';

class AccessService {
    constructor() {
        this.logs = [];
        this.stats = null;
        this.listeners = [];
        this.isPolling = false;
        this.pollInterval = null;
        this.pollRate = getConfig('polling.interval') || 1000;
    }

    // Agregar listener para cambios
    addListener(callback) {
        this.listeners.push(callback);
    }

    // Remover listener
    removeListener(callback) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    }

    // Notificar a todos los listeners
    notifyListeners() {
        this.listeners.forEach(callback => callback({ logs: this.logs, stats: this.stats }));
    }

    // Obtener historial de accesos
    async fetchLogs(limit = 50) {
        try {
            // Necesitamos extender apiService para soportar endpoints dinámicos o agregarlo a api.js
            // Pero como api.js es genérico con `request`, podemos usarlo directamente.
            // El problema es que apiService.request obtiene la URL base pero necesitamos pasar el endpoint correcto.
            // apiService.request('/access?limit=' + limit)

            const endpoint = getConfig('api.endpoints.access');
            const data = await apiService.request(`${endpoint}?limit=${limit}`);
            this.logs = data;
            this.notifyListeners();
            return this.logs;
        } catch (error) {
            console.error('Error fetching access logs:', error);
            throw error;
        }
    }

    // Obtener estadísticas
    async fetchStats() {
        try {
            const endpoint = getConfig('api.endpoints.access'); // /access
            const data = await apiService.request(`${endpoint}/stats`);
            this.stats = data;
            this.notifyListeners();
            return this.stats;
        } catch (error) {
            console.error('Error fetching access stats:', error);
            throw error;
        }
    }

    // Fetch all data
    async fetchAll() {
        await Promise.all([this.fetchLogs(), this.fetchStats()]);
    }

    // Start polling
    startPolling(rate = this.pollRate) {
        if (this.isPolling) return;

        this.pollRate = rate;
        this.isPolling = true;

        this.fetchAll();

        this.pollInterval = setInterval(() => {
            this.fetchAll();
        }, this.pollRate);
    }

    // Stop polling
    stopPolling() {
        if (!this.isPolling) return;

        this.isPolling = false;
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
        }
    }
}

const accessService = new AccessService();
export { accessService, AccessService };
