// Utilidades generales del proyecto

// Formatear fecha/hora
export const formatTime = (date, format = 'HH:mm:ss') => {
  if (!(date instanceof Date)) return '--';
  
  const pad = (num) => num.toString().padStart(2, '0');
  
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  
  switch (format) {
    case 'HH:mm':
      return `${hours}:${minutes}`;
    case 'HH:mm:ss':
      return `${hours}:${minutes}:${seconds}`;
    default:
      return date.toLocaleTimeString();
  }
};

// Formatear fecha completa
export const formatDate = (date) => {
  if (!(date instanceof Date)) return '--';
  return date.toLocaleDateString();
};

// Debounce function para optimizar eventos
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function para limitar frecuencia de eventos
export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Validar si un número está en un rango
export const clamp = (value, min, max) => {
  return Math.min(Math.max(value, min), max);
};

// Generar ID único simple
export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};

// Clase para manejo de eventos
export class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  off(event, callback) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }

  emit(event, data) {
    if (!this.events[event]) return;
    this.events[event].forEach(callback => callback(data));
  }
}

// Clase para manejo de estado simple
export class StateManager extends EventEmitter {
  constructor(initialState = {}) {
    super();
    this.state = { ...initialState };
  }

  getState() {
    return { ...this.state };
  }

  setState(updates) {
    const prevState = { ...this.state };
    this.state = { ...this.state, ...updates };
    this.emit('stateChange', { prevState, newState: this.state });
  }

  getProperty(key) {
    return this.state[key];
  }

  setProperty(key, value) {
    this.setState({ [key]: value });
  }
}
