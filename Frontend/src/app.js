// Punto de entrada principal de la aplicación
import './styles/base.css';
import './styles/components.css';
import { TemperatureDashboard } from './components/dashboard.js';

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Crear instancia del dashboard
    const dashboard = new TemperatureDashboard('app');
    
    // Exponer dashboard globalmente para debugging (opcional)
    if (import.meta.env.DEV) {
      window.dashboard = dashboard;
    }

    console.log('Dashboard de temperatura inicializado correctamente');
  } catch (error) {
    console.error('Error al inicializar el dashboard:', error);
    
    // Mostrar mensaje de error al usuario
    const appElement = document.getElementById('app');
    if (appElement) {
      appElement.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: #ef4444;">
          <h2>Error al cargar el dashboard</h2>
          <p>${error.message}</p>
          <button onclick="location.reload()" style="padding: 0.5rem 1rem; margin-top: 1rem;">
            Recargar página
          </button>
        </div>
      `;
    }
  }
});

// Manejo de errores globales
window.addEventListener('error', (event) => {
  console.error('Error global:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Promise rechazada:', event.reason);
});
