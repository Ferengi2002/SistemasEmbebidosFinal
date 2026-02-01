// Componente para manejar el gráfico de temperatura
import { Chart, registerables } from 'chart.js';
import 'chartjs-adapter-date-fns';
import zoomPlugin from 'chartjs-plugin-zoom';
import { formatTime } from '../utils/helpers.js';
import { getConfig } from '../config/app.js';

Chart.register(...registerables, zoomPlugin);

export class TemperatureChart {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.chart = null;
    this.data = [];

    // Configuración desde archivo de config
    const chartConfig = getConfig('chart.temperature');
    const colorsConfig = getConfig('chart.colors');

    this.defaultOptions = {
      minTemp: chartConfig.min,
      maxTemp: chartConfig.max,
      stepSize: chartConfig.step,
      timeZone: chartConfig.timeZone,
      colors: colorsConfig,
      ...options
    };

    this.initChart();
  }

  initChart() {
    const config = {
      type: 'line',
      data: {
        datasets: [{
          label: 'Temperatura (°C)',
          data: [],
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 6,
          borderWidth: 3,
          borderColor: '#d946ef', // Neon Purple
          backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(217, 70, 239, 0.5)');
            gradient.addColorStop(1, 'rgba(217, 70, 239, 0)');
            return gradient;
          },
          pointBackgroundColor: '#fff',
          pointBorderColor: '#d946ef',
          pointBorderWidth: 2,
          pointHoverBackgroundColor: '#d946ef',
          pointHoverBorderColor: '#fff',
          data: [],
        }],
      },
      options: {
        animation: false,
        parsing: false,
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: 'time',
            time: {
              unit: 'minute',
              displayFormats: {
                minute: 'HH:mm',
                second: 'HH:mm:ss',
              },
              tooltipFormat: 'HH:mm:ss',
            },
            ticks: {
              autoSkip: true,
              maxRotation: 45,
              minRotation: 0,
              maxTicksLimit: 10,
            },
            title: {
              display: true,
              text: `Hora (${this.defaultOptions.timeZone})`,
            },
            grid: {
              color: this.defaultOptions.colors.grid,
            }
          },
          y: {
            title: {
              display: true,
              text: 'Temperatura (°C)'
            },
            min: this.defaultOptions.minTemp,
            max: this.defaultOptions.maxTemp,
            ticks: {
              stepSize: this.defaultOptions.stepSize
            },
            grid: {
              color: this.defaultOptions.colors.grid,
            }
          },
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          tooltip: {
            mode: 'nearest',
            intersect: false,
            callbacks: {
              title: (context) => {
                return formatTime(new Date(context[0].parsed.x));
              },
              label: (context) => {
                return `Temperatura: ${context.parsed.y.toFixed(1)}°C`;
              }
            }
          },
          zoom: {
            zoom: {
              wheel: { enabled: false },
              pinch: { enabled: true },
              mode: 'x',
            },
            pan: {
              enabled: true,
              mode: 'x',
              modifierKey: 'ctrl',
            },
            limits: {
              x: { minRange: 1000 * 60 }, // mínimo 1 minuto
              y: {
                min: this.defaultOptions.minTemp,
                max: this.defaultOptions.maxTemp
              },
            },
          },
        },
        interaction: {
          intersect: false,
          mode: 'nearest',
        },
      },
    };

    this.chart = new Chart(this.ctx, config);
  }

  // Actualizar datos del gráfico
  updateData(data, windowStart = null, windowEnd = null) {
    if (!this.chart) return;

    this.data = data;
    this.chart.data.datasets[0].data = data;

    // Configurar límites de tiempo si se proporcionan
    if (windowStart && windowEnd) {
      this.chart.options.scales.x.min = windowStart;
      this.chart.options.scales.x.max = windowEnd;
    }

    this.chart.update('none');
  }

  // Resetear zoom
  resetZoom() {
    if (this.chart && this.chart.resetZoom) {
      this.chart.resetZoom();
    }
  }

  // Hacer zoom programático
  zoom(factor) {
    if (this.chart && this.chart.zoom) {
      this.chart.zoom(factor);
    }
  }

  // Actualizar configuración de escalas
  updateScales(options = {}) {
    if (!this.chart) return;

    const { minTemp, maxTemp, stepSize } = { ...this.defaultOptions, ...options };

    this.chart.options.scales.y.min = minTemp;
    this.chart.options.scales.y.max = maxTemp;
    this.chart.options.scales.y.ticks.stepSize = stepSize;

    this.chart.update();
  }

  // Destruir el gráfico
  destroy() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  // Obtener instancia del gráfico
  getChart() {
    return this.chart;
  }
}
