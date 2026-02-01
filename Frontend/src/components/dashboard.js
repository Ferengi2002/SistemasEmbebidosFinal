// Componente principal del dashboard - REDISEÑADO
import { TemperatureChart } from './chart.js';
import { DashboardControls } from './controls.js';
import { temperatureService } from '../services/temperature.js';
import { formatTime } from '../utils/helpers.js';
import { getConfig } from '../config/app.js';
import { alertService } from '../services/alert.js';
import { accessService } from '../services/access.js';

export class TemperatureDashboard {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }

    this.chart = null;
    this.controls = null;
    this.elements = {};
    this.stats = { min: 0, max: 0, avg: 0, current: 0, count: 0 };
    this.accessLogs = [];

    this.init();
  }

  init() {
    this.createHTML();
    this.initializeComponents();
    this.bindEvents();
    this.startDataService();
  }

  createHTML() {
    this.container.innerHTML = `
      <!-- Header -->
      <div class="dashboard-header">
        <div>
          <h1 class="dashboard-title">🌡️ Sistema de Control IoT</h1>
          <p class="dashboard-subtitle">Monitoreo de Temperatura y Control de Acceso RFID</p>
        </div>
        <div class="connection-status">
          <span class="status-dot" id="connectionDot"></span>
          <span id="connectionStatus">Conectado</span>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🌡️</div>
          <div class="stat-value temp-value" id="currentTemp">--</div>
          <div class="stat-label">Temperatura Actual</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📉</div>
          <div class="stat-value" id="minTemp">--</div>
          <div class="stat-label">Mínima</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-value" id="maxTemp">--</div>
          <div class="stat-label">Máxima</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-value" id="avgTemp">--</div>
          <div class="stat-label">Promedio</div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="dashboard-main">
        <!-- Chart Section -->
        <div class="dashboard-chart-section">
          <!-- Controls -->
          <div class="controls-panel">
            <div class="controls-grid">
              <div class="control-group">
                <label class="control-label">
                  Ventana de tiempo
                  <span class="control-value"><span id="windowLabel">5</span> min</span>
                </label>
                <input type="range" id="minutesRange" class="range-input" min="1" max="30" value="5" />
              </div>

              <div class="control-group">
                <label class="control-label">
                  Desplazamiento
                  <span class="control-value"><span id="scrollLabel">0</span> min</span>
                </label>
                <input type="range" id="scrollRange" class="range-input" min="0" value="0" />
              </div>

              <div class="control-group">
                <label class="control-label">Zoom</label>
                <div class="btn-group">
                  <button id="zoomIn" class="btn">➕</button>
                  <button id="zoomOut" class="btn">➖</button>
                  <button id="resetZoom" class="btn">🔄</button>
                </div>
              </div>

              <div class="control-group">
                <label class="control-label">Estado</label>
                <div class="btn-group">
                  <button id="playPause" class="btn btn-primary">⏸️ Pausar</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Chart -->
          <div class="chart-container">
            <div class="chart-wrapper">
              <canvas id="tempChart"></canvas>
            </div>
            <div class="chart-footer">
              <span id="dataCount">Puntos de datos: 0</span>
              <span id="lastUpdate">Última actualización: --</span>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="dashboard-sidebar">
          <!-- Access Log -->
          <div class="access-log">
            <div class="access-header">
              <h3 class="access-title">🔐 Accesos RFID</h3>
              <button id="refreshAccess" class="btn">🔄</button>
            </div>
            <div class="access-list" id="accessList">
              <div class="access-empty">Sin registros de acceso</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Obtener referencias a los elementos
    this.elements = {
      canvas: this.container.querySelector('#tempChart'),
      minutesRange: this.container.querySelector('#minutesRange'),
      scrollRange: this.container.querySelector('#scrollRange'),
      windowLabel: this.container.querySelector('#windowLabel'),
      scrollLabel: this.container.querySelector('#scrollLabel'),
      zoomIn: this.container.querySelector('#zoomIn'),
      zoomOut: this.container.querySelector('#zoomOut'),
      resetZoom: this.container.querySelector('#resetZoom'),
      playPause: this.container.querySelector('#playPause'),
      lastUpdate: this.container.querySelector('#lastUpdate'),
      dataCount: this.container.querySelector('#dataCount'),
      currentTemp: this.container.querySelector('#currentTemp'),
      minTemp: this.container.querySelector('#minTemp'),
      maxTemp: this.container.querySelector('#maxTemp'),
      avgTemp: this.container.querySelector('#avgTemp'),
      accessList: this.container.querySelector('#accessList'),
      refreshAccess: this.container.querySelector('#refreshAccess'),
      connectionDot: this.container.querySelector('#connectionDot'),
      connectionStatus: this.container.querySelector('#connectionStatus')
    };
  }

  initializeComponents() {
    const chartConfig = getConfig('chart.temperature');
    const controlsConfig = getConfig('controls');

    // Inicializar gráfico
    this.chart = new TemperatureChart(this.elements.canvas, {
      minTemp: chartConfig.min,
      maxTemp: chartConfig.max,
      stepSize: chartConfig.step
    });

    // Inicializar controles
    this.controls = new DashboardControls(this.elements, {
      minWindow: controlsConfig.window.min,
      maxWindow: controlsConfig.window.max,
      defaultWindow: controlsConfig.window.default
    });

  }

  bindEvents() {
    // Eventos de los controles
    this.controls.addEventListener('windowChange', () => this.updateChart());
    this.controls.addEventListener('scrollChange', () => this.updateChart());
    this.controls.addEventListener('resetZoom', () => this.chart.resetZoom());

    this.controls.addEventListener('pollingToggle', (isPolling) => {
      if (isPolling) {
        temperatureService.startPolling();
        alertService.startPolling();
        accessService.startPolling();
      } else {
        temperatureService.stopPolling();
        alertService.stopPolling();
        accessService.stopPolling();
      }
    });

    // Eventos del servicio de temperatura
    temperatureService.addListener((data) => this.onDataUpdate(data));

    // Eventos del servicio de alertas
    alertService.addListener((state) => this.onAlertUpdate(state));

    // Eventos del servicio de acceso
    accessService.addListener(({ logs }) => {
      this.accessLogs = logs;
      this.renderAccessLogs();
    });

    // Botón de refrescar accesos
    this.elements.refreshAccess.addEventListener('click', () => accessService.fetchLogs());
  }

  startDataService() {
    const pollingInterval = getConfig('polling.interval');
    temperatureService.startPolling(pollingInterval);
    alertService.startPolling(pollingInterval);
    accessService.startPolling(pollingInterval);

    // Cargar estadísticas iniciales
    this.loadStats();
    setInterval(() => this.loadStats(), 5000);
  }

  async loadStats() {
    try {
      const baseURL = getConfig('api.baseURL');
      const response = await fetch(`${baseURL}${getConfig('api.endpoints.stats')}`);
      if (response.ok) {
        const stats = await response.json();
        this.updateStatsDisplay(stats);
        this.setConnectionStatus(true);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      this.setConnectionStatus(false);
    }
  }


  updateStatsDisplay(stats) {
    if (stats.last_value !== null) {
      this.elements.currentTemp.textContent = `${stats.last_value.toFixed(1)}°C`;
    }
    if (stats.min !== undefined) {
      this.elements.minTemp.textContent = `${stats.min.toFixed(1)}°C`;
    }
    if (stats.max !== undefined) {
      this.elements.maxTemp.textContent = `${stats.max.toFixed(1)}°C`;
    }
    if (stats.avg !== undefined) {
      this.elements.avgTemp.textContent = `${stats.avg.toFixed(1)}°C`;
    }
  }

  renderAccessLogs() {
    if (this.accessLogs.length === 0) {
      this.elements.accessList.innerHTML = '<div class="access-empty">Sin registros de acceso</div>';
      return;
    }

    const html = this.accessLogs.map((log, index) => `
      <div class="access-item" style="animation-delay: ${index * 0.05}s">
        <div class="access-icon ${log.authorized ? 'authorized' : 'rejected'}">
          ${log.authorized ? '✅' : '❌'}
        </div>
        <div class="access-details">
          <div class="access-uid">${log.uid}</div>
          <div class="access-time">${this.formatAccessTime(log.timestamp)}</div>
        </div>
        <span class="access-badge ${log.authorized ? 'authorized' : 'rejected'}">
          ${log.authorized ? 'OK' : 'DENY'}
        </span>
      </div>
    `).join('');

    this.elements.accessList.innerHTML = html;
  }

  formatAccessTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Hace un momento';
    if (diff < 3600000) return `Hace ${Math.floor(diff / 60000)} min`;
    if (diff < 86400000) return `Hace ${Math.floor(diff / 3600000)} h`;
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  setConnectionStatus(connected) {
    if (connected) {
      this.elements.connectionDot.classList.remove('offline');
      this.elements.connectionStatus.textContent = 'Conectado';
    } else {
      this.elements.connectionDot.classList.add('offline');
      this.elements.connectionStatus.textContent = 'Desconectado';
    }
  }

  onDataUpdate(data) {
    const timeInfo = temperatureService.getTimeSpanInfo();
    this.controls.updateScrollLimits(timeInfo.totalMinutes);
    this.updateChart();
    this.updateStatus(data.length, new Date());
  }

  // if (this.statusMonitor) {
  //   this.statusMonitor.updateState(state);
  // }

  updateChart() {
    const windowMinutes = this.controls.getWindowMinutes();
    const scrollMinutes = this.controls.getScrollMinutes();

    const filteredData = temperatureService.getDataInWindow(windowMinutes, scrollMinutes);

    let windowStart = null;
    let windowEnd = null;

    if (filteredData.length > 0) {
      const timeInfo = temperatureService.getTimeSpanInfo();
      if (timeInfo.latestTime) {
        windowEnd = new Date(timeInfo.latestTime.getTime() - scrollMinutes * 60000);
        windowStart = new Date(windowEnd.getTime() - windowMinutes * 60000);
      }
    }

    this.chart.updateData(filteredData, windowStart, windowEnd);
  }

  updateStatus(dataCount, lastUpdate) {
    if (this.elements.dataCount) {
      this.elements.dataCount.textContent = `Puntos de datos: ${dataCount}`;
    }

    if (this.elements.lastUpdate) {
      this.elements.lastUpdate.textContent = `Última actualización: ${formatTime(lastUpdate)}`;
    }
  }

  destroy() {
    if (this.chart) {
      this.chart.destroy();
    }

    temperatureService.stopPolling();
    alertService.stopPolling();

    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
