// Configuración centralizada de la aplicación
export const config = {
  // Configuración de la API
  api: {
    baseURL: 'http://127.0.0.1:8000/api',
    endpoints: {
      temperature: '/temp',
      alert: '/alert',
      access: '/access',
      stats: '/stats',
      health: '/health'
    },
    timeout: 5000,
    retryAttempts: 3,
    retryDelay: 1000
  },

  // Configuración del polling
  polling: {
    interval: 1000, // 1 segundo
    enabled: true
  },

  // Configuración del gráfico
  chart: {
    temperature: {
      min: 0,
      max: 40,
      step: 5,
      timeZone: 'GMT-5'
    },
    colors: {
      primary: 'rgba(239, 147, 10, 1)',
      primaryLight: 'rgba(37, 99, 235, 0.1)',
      grid: 'rgba(0, 0, 0, 0.1)'
    },
    animation: {
      enabled: false
    }
  },

  // Configuración de los controles
  controls: {
    window: {
      min: 1,
      max: 120,
      default: 5
    },
    zoom: {
      factors: {
        in: 0.7,
        out: 1.4
      }
    }
  },

  // Configuración de la UI
  ui: {
    debounceDelay: 100,
    throttleDelay: 250,
    timeFormat: 'HH:mm:ss'
  },

  // Configuración de desarrollo
  dev: {
    enableLogging: true,
    enableGlobalDebugger: true
  }
};

// Función para obtener configuración por path
export const getConfig = (path) => {
  return path.split('.').reduce((obj, key) => obj?.[key], config);
};

// Función para actualizar configuración
export const updateConfig = (path, value) => {
  const keys = path.split('.');
  const lastKey = keys.pop();
  const target = keys.reduce((obj, key) => obj[key], config);
  
  if (target && lastKey) {
    target[lastKey] = value;
  }
};
