// Componente para monitorear el estado del datacenter
import { formatTime } from '../utils/helpers.js';

export class StatusMonitor {
  constructor(containerElement) {
    this.container = containerElement;
    this.currentState = null;
    this.init();
  }

  init() {
    this.createHTML();
    this.showLoading(); // Mostrar estado de carga inicial
  }

  createHTML() {
    this.container.innerHTML = `
      <div class="status-monitor">
        <div class="status-header">
          <h3 class="status-title">Estado del Datacenter</h3>
        </div>
        
        <div class="status-content">
          <div class="status-indicator" id="statusIndicator">
            <div class="status-icon" id="statusIcon"></div>
            <div class="status-info">
              <div class="status-label" id="statusLabel">Desconocido</div>
              <div class="status-timestamp" id="statusTimestamp">--</div>
            </div>
          </div>
          
          <div class="status-details">
            <div class="status-detail">
              <span class="detail-label">Estado:</span>
              <span class="detail-value" id="detailStatus">--</span>
            </div>
            <div class="status-detail">
              <span class="detail-label">Última verificación:</span>
              <span class="detail-value" id="detailLastCheck">--</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Obtener referencias a elementos
    this.elements = {
      indicator: this.container.querySelector('#statusIndicator'),
      icon: this.container.querySelector('#statusIcon'),
      label: this.container.querySelector('#statusLabel'),
      timestamp: this.container.querySelector('#statusTimestamp'),
      detailStatus: this.container.querySelector('#detailStatus'),
      detailLastCheck: this.container.querySelector('#detailLastCheck')
    };
  }

  updateState(state) {
    console.log('StatusMonitor - Actualizando estado:', state);
    
    if (!state) {
      this.showError();
      return;
    }

    this.currentState = state;
    
    // Actualizar indicador visual
    const isOpen = state.isOpen;
    const hasError = state.error;
    
    console.log('StatusMonitor - isOpen:', isOpen, 'hasError:', hasError, 'state value:', state.state);
    
    // Limpiar clases previas
    this.elements.indicator.className = 'status-indicator';
    
    if (hasError) {
      this.elements.indicator.classList.add('status-error');
      this.elements.label.textContent = 'Error de conexión';
      this.elements.icon.innerHTML = '⚠️';
    } else if (isOpen) {
      this.elements.indicator.classList.add('status-open');
      this.elements.label.textContent = 'Abierto';
      this.elements.icon.innerHTML = '🔓';
    } else {
      this.elements.indicator.classList.add('status-closed');
      this.elements.label.textContent = 'Cerrado';
      this.elements.icon.innerHTML = '🔒';
    }

    // Actualizar timestamp
    if (state.timestamp) {
      this.elements.timestamp.textContent = formatTime(state.timestamp);
      this.elements.detailLastCheck.textContent = formatTime(state.timestamp);
    }

    // Actualizar detalles - mostrar el valor del state
    this.elements.detailStatus.textContent = hasError ? 'Error' : 
      `${state.status} (${state.state !== null ? state.state : 'N/A'})`;
  }

  showError() {
    this.elements.indicator.className = 'status-indicator status-error';
    this.elements.label.textContent = 'Error de conexión';
    this.elements.icon.innerHTML = '❌';
    this.elements.timestamp.textContent = '--';
    this.elements.detailStatus.textContent = 'Error';
    this.elements.detailLastCheck.textContent = '--';
  }

  showLoading() {
    this.elements.indicator.className = 'status-indicator status-loading';
    this.elements.label.textContent = 'Verificando...';
    this.elements.icon.innerHTML = '⏳';
    this.elements.timestamp.textContent = '--';
    this.elements.detailStatus.textContent = 'Verificando';
    this.elements.detailLastCheck.textContent = '--';
  }

  getCurrentState() {
    return this.currentState;
  }
}