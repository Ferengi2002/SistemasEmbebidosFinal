import { Chart, registerables } from 'chart.js';
import 'chartjs-adapter-date-fns';
import zoomPlugin from 'chartjs-plugin-zoom';

Chart.register(...registerables, zoomPlugin);

const ctx = document.getElementById('tempChart').getContext('2d');
const lastUpdateEl = document.getElementById('last-update');
const minutesRangeInput = document.getElementById('minutesRange');
const windowLabel = document.getElementById('windowLabel');
const zoomInBtn = document.getElementById('zoomIn');
const zoomOutBtn = document.getElementById('zoomOut');
const resetZoomBtn = document.getElementById('resetZoom');
const scrollRangeInput = document.getElementById('scrollRange');
const scrollLabel = document.getElementById('scrollLabel');

let windowMinutes = parseInt(minutesRangeInput.value, 10);
let scrollMinutes = 0; // cuántos minutos atrás desde el final

windowLabel.textContent = windowMinutes;
scrollLabel.textContent = scrollMinutes;

let fullPoints = []; // guarda todos los datos recientes

const config = {
  type: 'line',
  data: {
    datasets: [
      {
        label: 'Temperatura (°C)',
        data: [], // {x: Date, y: number}
        fill: false,
        tension: 0.3,
        pointRadius: 5,
        pointHoverRadius: 8,
        borderWidth: 2,
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        pointBackgroundColor: 'rgba(75, 192, 192, 1)',
        pointBorderColor: '#fff',
        spanGaps: true,
      },
    ],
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
          minRotation: 30,
        },
        title: {
          display: true,
          text: 'Hora (GMT-5)',
        },
      },
      y: {
        title: { display: true, text: '°C' },
        min: 0,
        max: 40,
        ticks: { stepSize: 5 },
      },
    },
    plugins: {
      legend: { display: true },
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
          x: { minRange: 1000 * 10 },
          y: { min: 0, max: 40 },
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'nearest',
    },
  },
};

const tempChart = new Chart(ctx, config);

function updateScrollLimits() {
  if (fullPoints.length === 0) {
    scrollRangeInput.disabled = true;
    scrollLabel.textContent = "0";
    scrollMinutes = 0;
    return;
  }

  scrollRangeInput.disabled = false;
  const now = new Date();
  const latestTime = fullPoints[fullPoints.length - 1].x;
  const earliestTime = fullPoints[0].x;

  // Rango total disponible en minutos
  const totalSpanMin = (latestTime - earliestTime) / 60000;
  // Offset máximo para que la ventana no pase del inicio
  const maxOffset = Math.max(0, totalSpanMin - windowMinutes);
  scrollRangeInput.max = Math.ceil(maxOffset);
  if (scrollMinutes > maxOffset) {
    scrollMinutes = Math.max(0, Math.floor(maxOffset));
    scrollRangeInput.value = scrollMinutes;
  }
  scrollLabel.textContent = scrollMinutes;
}

async function fetchTemps() {
  try {
    const res = await fetch('http://localhost:8000/api/temp');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // Convertir y ordenar
    const points = data
      .map(e => ({ x: new Date(e.timestamp), y: e.value }))
      .sort((a, b) => a.x - b.x);

    fullPoints = points;

    const now = new Date();
    updateScrollLimits();

    // Calcular ventana en base a scrollMinutes y windowMinutes
    // scrollMinutes = 0 → ventana termina en latestTime
    const latestTime = fullPoints.length
      ? fullPoints[fullPoints.length - 1].x
      : now;
    const windowEnd = new Date(latestTime.getTime() - scrollMinutes * 60000);
    const windowStart = new Date(windowEnd.getTime() - windowMinutes * 60000);

    const visible = fullPoints.filter(p => p.x >= windowStart && p.x <= windowEnd);

    tempChart.data.datasets[0].data = visible;
    tempChart.options.scales.x.min = windowStart;
    tempChart.options.scales.x.max = windowEnd;
    tempChart.update('none');

    lastUpdateEl.textContent = `Última actualización: ${now.toLocaleTimeString()}`;
  } catch (err) {
    console.error('Error al obtener temperaturas:', err);
  }
}

// Eventos
minutesRangeInput.addEventListener('input', () => {
  windowMinutes = parseInt(minutesRangeInput.value, 10);
  windowLabel.textContent = windowMinutes;
  // ajustar scroll si es necesario
  updateScrollLimits();
  fetchTemps();
});

scrollRangeInput.addEventListener('input', () => {
  scrollMinutes = parseInt(scrollRangeInput.value, 10);
  scrollLabel.textContent = scrollMinutes;
  fetchTemps();
});

zoomInBtn.addEventListener('click', () => {
  windowMinutes = Math.max(1, Math.floor(windowMinutes * 0.8));
  minutesRangeInput.value = windowMinutes;
  windowLabel.textContent = windowMinutes;
  updateScrollLimits();
  fetchTemps();
});
zoomOutBtn.addEventListener('click', () => {
  windowMinutes = Math.min(120, Math.ceil(windowMinutes * 1.25));
  minutesRangeInput.value = windowMinutes;
  windowLabel.textContent = windowMinutes;
  updateScrollLimits();
  fetchTemps();
});
resetZoomBtn.addEventListener('click', () => {
  tempChart.resetZoom();
  // restablecer ventana y scroll
  scrollMinutes = 0;
  scrollRangeInput.value = 0;
  windowMinutes = parseInt(minutesRangeInput.value, 10);
  windowLabel.textContent = windowMinutes;
  updateScrollLimits();
  fetchTemps();
});

// Polling
setInterval(fetchTemps, 1000);
fetchTemps();
