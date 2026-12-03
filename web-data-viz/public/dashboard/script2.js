document.addEventListener('DOMContentLoaded', () => {
  const ctx = document.getElementById('chartHistorico');

  if (!ctx) return;

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: [['01/08', '08:00'], ['01/08', '14:00']],
      datasets: [
        {
          label: 'Temperatura (°C)',
          data: [21.9, 22.2],
          borderColor: '#34d399',
          backgroundColor: '#34d399',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#34d399',
          tension: 0.1
        },
        {
          label: 'Umidade (%)',
          data: [91, 96],
          borderColor: '#ec4899',
          backgroundColor: '#ec4899',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#ec4899',
          tension: 0.1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: '#151310',
          titleColor: '#e6dfd5',
          bodyColor: '#e6dfd5',
          borderColor: '#27221d',
          borderWidth: 1,
          padding: 10
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          },
          ticks: {
            color: '#958c82',
            font: {
              family: 'Manrope',
              size: 11
            }
          }
        },
        y: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 20,
            color: '#958c82',
            font: {
              family: 'Manrope',
              size: 11
            }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          }
        }
      }
    }
  });
});