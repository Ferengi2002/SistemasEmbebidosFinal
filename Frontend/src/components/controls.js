// Componente para manejar los controles del dashboard
import { debounce, clamp } from '../utils/helpers.js';
import { getConfig } from '../config/app.js';

export class DashboardControls {
  constructor(elements, options = {}) {
    this.elements = elements;
    
    // Obtener configuración desde archivo de config
    const controlsConfig = getConfig('controls');
    const uiConfig = getConfig('ui');
    
    this.options = {
      minWindow: controlsConfig.window.min,
      maxWindow: controlsConfig.window.max,
      defaultWindow: controlsConfig.window.default,
      zoomFactors: controlsConfig.zoom.factors,
      debounceDelay: uiConfig.debounceDelay,
      pollRate: getConfig('polling.interval'),
      ...options
    };

    this.state = {
      windowMinutes: this.options.defaultWindow,
      scrollMinutes: 0,
      maxScroll: 0,
      isPolling: true
    };

    this.listeners = [];
    this.init();
  }

  init() {
    this.bindEvents();
    this.updateLabels();
    this.updateScrollLimits();
  }

  bindEvents() {
    // Control de ventana de tiempo
    if (this.elements.minutesRange) {
      this.elements.minutesRange.value = this.state.windowMinutes;
      this.elements.minutesRange.min = this.options.minWindow;
      this.elements.minutesRange.max = this.options.maxWindow;
      
      this.elements.minutesRange.addEventListener('input', 
        debounce(() => this.handleWindowChange(), this.options.debounceDelay)
      );
    }

    // Control de scroll
    if (this.elements.scrollRange) {
      this.elements.scrollRange.addEventListener('input', 
        debounce(() => this.handleScrollChange(), this.options.debounceDelay)
      );
    }

    // Botones de zoom
    if (this.elements.zoomIn) {
      this.elements.zoomIn.addEventListener('click', () => this.zoomIn());
    }

    if (this.elements.zoomOut) {
      this.elements.zoomOut.addEventListener('click', () => this.zoomOut());
    }

    if (this.elements.resetZoom) {
      this.elements.resetZoom.addEventListener('click', () => this.resetZoom());
    }

    // Botón de play/pause
    if (this.elements.playPause) {
      this.elements.playPause.addEventListener('click', () => this.togglePolling());
    }
  }

  handleWindowChange() {
    const newWindow = parseInt(this.elements.minutesRange.value, 10);
    this.state.windowMinutes = clamp(newWindow, this.options.minWindow, this.options.maxWindow);
    
    this.updateLabels();
    this.updateScrollLimits();
    this.emit('windowChange', this.state.windowMinutes);
  }

  handleScrollChange() {
    const newScroll = parseInt(this.elements.scrollRange.value, 10);
    this.state.scrollMinutes = clamp(newScroll, 0, this.state.maxScroll);
    
    this.updateLabels();
    this.emit('scrollChange', this.state.scrollMinutes);
  }

  zoomIn() {
    const newWindow = Math.max(this.options.minWindow, Math.floor(this.state.windowMinutes * this.options.zoomFactors.in));
    this.setWindow(newWindow);
  }

  zoomOut() {
    const newWindow = Math.min(this.options.maxWindow, Math.ceil(this.state.windowMinutes * this.options.zoomFactors.out));
    this.setWindow(newWindow);
  }

  resetZoom() {
    this.setWindow(this.options.defaultWindow);
    this.setScroll(0);
    this.emit('resetZoom');
  }

  togglePolling() {
    this.state.isPolling = !this.state.isPolling;
    this.updatePlayPauseButton();
    this.emit('pollingToggle', this.state.isPolling);
  }

  setWindow(minutes) {
    this.state.windowMinutes = clamp(minutes, this.options.minWindow, this.options.maxWindow);
    
    if (this.elements.minutesRange) {
      this.elements.minutesRange.value = this.state.windowMinutes;
    }
    
    this.updateLabels();
    this.updateScrollLimits();
    this.emit('windowChange', this.state.windowMinutes);
  }

  setScroll(minutes) {
    this.state.scrollMinutes = clamp(minutes, 0, this.state.maxScroll);
    
    if (this.elements.scrollRange) {
      this.elements.scrollRange.value = this.state.scrollMinutes;
    }
    
    this.updateLabels();
    this.emit('scrollChange', this.state.scrollMinutes);
  }

  updateScrollLimits(totalSpanMinutes = 0) {
    // Calcular el máximo offset posible
    this.state.maxScroll = Math.max(0, totalSpanMinutes - this.state.windowMinutes);
    
    if (this.elements.scrollRange) {
      this.elements.scrollRange.max = Math.ceil(this.state.maxScroll);
      this.elements.scrollRange.disabled = this.state.maxScroll <= 0;
      
      // Ajustar scroll actual si excede el máximo
      if (this.state.scrollMinutes > this.state.maxScroll) {
        this.setScroll(Math.floor(this.state.maxScroll));
      }
    }
  }

  updateLabels() {
    if (this.elements.windowLabel) {
      this.elements.windowLabel.textContent = this.state.windowMinutes;
    }

    if (this.elements.scrollLabel) {
      this.elements.scrollLabel.textContent = this.state.scrollMinutes;
    }
  }

  updatePlayPauseButton() {
    if (this.elements.playPause) {
      this.elements.playPause.textContent = this.state.isPolling ? 'Pausar' : 'Continuar';
      this.elements.playPause.className = this.state.isPolling ? 'btn' : 'btn btn-primary';
    }
  }

  // Sistema de eventos
  addEventListener(event, callback) {
    this.listeners.push({ event, callback });
  }

  removeEventListener(event, callback) {
    this.listeners = this.listeners.filter(
      listener => !(listener.event === event && listener.callback === callback)
    );
  }

  emit(event, data) {
    this.listeners
      .filter(listener => listener.event === event)
      .forEach(listener => listener.callback(data));
  }

  // Getters para el estado actual
  getWindowMinutes() {
    return this.state.windowMinutes;
  }

  getScrollMinutes() {
    return this.state.scrollMinutes;
  }

  isPollingActive() {
    return this.state.isPolling;
  }

  getState() {
    return { ...this.state };
  }
}
