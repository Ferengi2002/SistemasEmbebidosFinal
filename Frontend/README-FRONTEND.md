# Dashboard de Temperatura - Frontend

Dashboard web en tiempo real para monitoreo de temperatura desarrollado con JavaScript vanilla y una arquitectura modular.

## 🚀 Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── chart.js        # Componente del gráfico (Chart.js)
│   ├── controls.js     # Controles del dashboard
│   └── dashboard.js    # Componente principal
├── services/           # Servicios para API y datos
│   ├── api.js         # Cliente HTTP para la API
│   └── temperature.js # Servicio de datos de temperatura
├── styles/            # Hojas de estilo modulares
│   ├── base.css      # Estilos base y variables CSS
│   └── components.css # Estilos de componentes
├── utils/             # Utilidades y helpers
│   └── helpers.js    # Funciones auxiliares
├── config/           # Configuración de la aplicación
│   └── app.js       # Configuración centralizada
└── main-new.js      # Punto de entrada principal
```

## 🏗️ Arquitectura

### Separación de Responsabilidades

- **Componentes**: Lógica de UI y interacciones
- **Servicios**: Comunicación con APIs y manejo de datos
- **Estilos**: Presentación visual modularizada
- **Utilidades**: Funciones auxiliares reutilizables
- **Configuración**: Settings centralizados

### Principios de Diseño

1. **Modularidad**: Cada archivo tiene una responsabilidad específica
2. **Configuración Centralizada**: Todos los settings en un solo lugar
3. **Separation of Concerns**: UI, lógica de negocio y estilos separados
4. **Event-Driven**: Comunicación entre componentes via eventos
5. **Singleton Services**: Instancias únicas para servicios globales

## 📋 Funcionalidades

### Dashboard Principal
- Gráfico en tiempo real de temperatura
- Controles para ventana de tiempo
- Navegación temporal (scroll)
- Zoom in/out
- Play/Pause del polling

### Servicios
- **TemperatureService**: Polling automático y gestión de datos
- **ApiService**: Cliente HTTP con manejo de errores y timeouts

### Componentes
- **TemperatureChart**: Wrapper de Chart.js con configuración específica
- **DashboardControls**: Manejo de todos los controles de usuario
- **TemperatureDashboard**: Orquestador principal

## ⚙️ Configuración

Toda la configuración está centralizada en `src/config/app.js`:

```javascript
export const config = {
  api: {
    baseURL: 'http://localhost:8000/api',
    timeout: 5000
  },
  polling: {
    interval: 1000
  },
  chart: {
    temperature: { min: 0, max: 40, step: 5 }
  },
  controls: {
    window: { min: 1, max: 120, default: 5 }
  }
};
```

## 🎨 Estilos

### Variables CSS Personalizadas
- Colores del tema
- Espaciado consistente
- Tipografía
- Sombras y bordes

### Responsive Design
- Grid layout adaptativo
- Controles responsivos
- Gráfico escalable

## 🔧 Uso

### Inicialización
```javascript
import { TemperatureDashboard } from './components/dashboard.js';

const dashboard = new TemperatureDashboard('app');
```

### API Personalizada
```javascript
import { updateConfig } from './config/app.js';

updateConfig('api.baseURL', 'https://mi-api.com');
```

### Control Programático
```javascript
// Pausar/reanudar
dashboard.pause();
dashboard.resume();

// Cambiar ventana de tiempo
dashboard.setWindow(10); // 10 minutos
```

## 📦 Dependencias

- **Chart.js**: Gráficos interactivos
- **chartjs-adapter-date-fns**: Adaptador de fechas
- **chartjs-plugin-zoom**: Plugin de zoom/pan

## 🛠️ Desarrollo

### Agregar Nueva Funcionalidad

1. **Nuevo Componente**: Crear en `src/components/`
2. **Nuevo Servicio**: Crear en `src/services/`
3. **Nuevos Estilos**: Agregar a `src/styles/components.css`
4. **Nueva Configuración**: Agregar a `src/config/app.js`

### Debugging

En modo desarrollo, el dashboard está disponible globalmente:
```javascript
window.dashboard // Acceso a la instancia principal
```

## 🎯 Próximas Mejoras

- [ ] Tests unitarios
- [ ] TypeScript migration
- [ ] PWA capabilities
- [ ] Múltiples sensores
- [ ] Alertas y notificaciones
- [ ] Exportación de datos
- [ ] Temas personalizables
