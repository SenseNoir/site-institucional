let chartBar = null;
let chartDonut = null;
let mostrandoTodosSetores = false;
let listaSetoresAtual = [];

function obterIdVinhedoSessao() {
  try {
    const vinhedos = JSON.parse(sessionStorage.AQUARIOS || "[]");
    if (vinhedos.length > 0) {
      return vinhedos[0].id;
    }
  } catch (e) {
    console.error("Erro ao ler vinhedos da sessão:", e);
  }
  return null;
}

function inicializarGraficos() {
  let ctxBar = barChart.getContext('2d');
  chartBar = new Chart(ctxBar, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Míldio',
          data: [],
          backgroundColor: 'rgba(52, 211, 153, 0.85)',
          hoverBackgroundColor: '#34d399',
          borderColor: '#34d399',
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 46,
          barPercentage: 0.55,
          categoryPercentage: 0.65
        },
        {
          label: 'Oídio',
          data: [],
          backgroundColor: 'rgba(236, 72, 153, 0.85)',
          hoverBackgroundColor: '#ec4899',
          borderColor: '#ec4899',
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 46,
          barPercentage: 0.55,
          categoryPercentage: 0.65
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      scales: {
        x: {
          stacked: true,
          grid: {
            display: false
          },
          border: {
            color: '#27221d'
          },
          ticks: {
            color: '#958c82',
            font: { family: 'Manrope', size: 11, weight: '500' }
          }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grace: '15%',
          border: {
            display: false
          },
          ticks: {
            stepSize: 1,
            precision: 0,
            color: '#958c82',
            font: { family: 'Manrope', size: 11 }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          }
        }
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: '#e6dfd5',
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 7,
            boxHeight: 7,
            padding: 14,
            font: { family: 'Manrope', size: 11, weight: '500' }
          }
        },
        tooltip: {
          backgroundColor: '#151310',
          titleColor: '#f3efe6',
          bodyColor: '#e6dfd5',
          borderColor: '#2e2822',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8,
          usePointStyle: true
        }
      }
    }
  });

  let ctxDonut = donutChart.getContext('2d');
  chartDonut = new Chart(ctxDonut, {
    type: 'doughnut',
    data: {
      labels: ['Míldio', 'Oídio'],
      datasets: [{
        data: [0, 0],
        backgroundColor: ['#34d399', '#ec4899'],
        hoverBackgroundColor: ['#4ade80', '#f472b6'],
        borderWidth: 0,
        borderRadius: 6,
        spacing: 4,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '74%',
      layout: {
        padding: {
          top: 6,
          bottom: 6,
          left: 6,
          right: 10
        }
      },
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: '#e6dfd5',
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            padding: 16,
            font: { family: 'Manrope', size: 11.5, weight: '500' }
          }
        },
        tooltip: {
          backgroundColor: '#151310',
          titleColor: '#f3efe6',
          bodyColor: '#e6dfd5',
          borderColor: '#2e2822',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8,
          usePointStyle: true,
          filter: function (tooltipItem) {
            return tooltipItem.label !== 'Sem registros';
          }
        }
      }
    },
    plugins: [{
      id: 'centerText',
      afterDraw: function (chart) {
        const { ctx, chartArea } = chart;
        if (!chartArea) return;

        const centerX = (chartArea.left + chartArea.right) / 2;
        const centerY = (chartArea.top + chartArea.bottom) / 2;

        const dataset = chart.data.datasets[0];
        const total = chart.data.labels[0] === 'Sem registros'
          ? 0
          : dataset.data.reduce((a, b) => a + Number(b || 0), 0);

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = '700 22px Manrope, sans-serif';
        ctx.fillStyle = '#f5f0e6';
        ctx.fillText(total.toString(), centerX, centerY - 8);

        ctx.font = '500 11px Manrope, sans-serif';
        ctx.fillStyle = '#958c82';
        ctx.fillText(total === 1 ? 'registro' : 'registros', centerX, centerY + 12);
        ctx.restore();
      }
    }]
  });
}

function carregarDadosDashboard() {
  const idVinhedo = obterIdVinhedoSessao();

  if (!idVinhedo) {
    idLastUpdate.innerHTML = `Nenhum vinhedo vinculado a esta empresa`;
    return;
  }

  fetch(`/dashboard/dados/${idVinhedo}`)
    .then(response => {
      if (!response.ok) throw new Error('Falha ao buscar dados da dashboard');
      return response.json();
    })
    .then(dados => {
      if (dados.nomeVinhedo) {
        document.querySelector('.breadcrumbs').innerHTML = `${dados.nomeVinhedo} • Dados em tempo real de temperatura e umidade`;
      }

      atualizarKPIs(dados.kpis);
      listaSetoresAtual = dados.setores || [];
      atualizarTabela(listaSetoresAtual);
      atualizarGraficoBarras(dados.historicoAlertas);
      atualizarGraficoDonut(dados.distribuicaoAlertas);

      let dataAtual = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      idLastUpdate.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        Última atualização: ${dataAtual}
      `;
    })
    .catch(err => {
      console.error('Erro ao buscar dados do banco de dados:', err);
    });
}

function atualizarKPIs(kpis) {
  let totalSetores = kpis.totalSetores || (kpis.ideais + kpis.atencao + kpis.criticos);

  idSectorsCount.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 21c-4.97-4.68-8-8.18-8-11.5a8 8 0 1 1 16 0c0 3.32-3.03 6.82-8 11.5z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
    ${totalSetores} setores monitorados
  `;

  kpiIdeais.innerHTML = kpis.ideais;
  subIdeais.innerHTML = `${Math.round((kpis.ideais / totalSetores) * 100 || 0)}% do total`;

  kpiAtencao.innerHTML = kpis.atencao;
  subAtencao.innerHTML = `${Math.round((kpis.atencao / totalSetores) * 100 || 0)}% do total`;

  kpiCriticos.innerHTML = kpis.criticos;
  subCriticos.innerHTML = `${Math.round((kpis.criticos / totalSetores) * 100 || 0)}% do total`;

  kpiAlertasTotal.innerHTML = kpis.mildioTotal + kpis.oidioTotal;
  subAlertasTipos.innerHTML = `${kpis.mildioTotal} Míldio • ${kpis.oidioTotal} Oídio`;
}

function alternarTodosSetores() {
  mostrandoTodosSetores = !mostrandoTodosSetores;
  atualizarTabela(listaSetoresAtual);
  const btn = document.getElementById('btnVerTodosSetores');
  if (btn) {
    btn.textContent = mostrandoTodosSetores ? 'Mostrar menos ↑' : 'Ver todos os setores →';
  }
}

function atualizarTabela(setores) {
  let html = '';
  let exibidos = mostrandoTodosSetores ? setores : setores.slice(0, 5);

  exibidos.forEach(item => {
    let classeRisco = 'badge-sem-risco';

    if (item.risco === 'Risco de Oídio') {
      classeRisco = 'badge-oidio';
    } else if (item.risco === 'Risco de Míldio') {
      classeRisco = 'badge-tag tag-mildio';
    } else if (item.risco === 'Risco de Botrytis') {
      classeRisco = 'badge-critica';
    } else if (item.risco.startsWith('Atenção')) {
      classeRisco = 'badge-atencao';
    }

    let linkSensor = item.idSensor ? `onclick="window.location.href='sensor2.html?idSensor=${item.idSensor}'" style="cursor:pointer;"` : '';

    html += `
      <tr ${linkSensor} title="Clique para ver detalhes do sensor">
        <td><strong>${item.nomeSetor}</strong></td>
        <td>${item.temperatura}</td>
        <td>${item.umidade}${item.umidade !== '--' ? '%' : ''}</td>
        <td><span class="badge ${classeRisco}">${item.risco}</span></td>
        <td>${item.ultimaLeitura}</td>
      </tr>
    `;
  });

  idTbodySetores.innerHTML = html;
  idTableCount.innerHTML = `Mostrando ${exibidos.length} de ${setores.length} setores`;
}

function atualizarGraficoBarras(historico) {
  chartBar.data.labels = historico.datas;
  chartBar.data.datasets[0].data = historico.mildio;
  chartBar.data.datasets[1].data = historico.oidio;
  chartBar.update();
}

function atualizarGraficoDonut(distribuicao) {
  let mildio = Number(distribuicao.mildio || 0);
  let oidio = Number(distribuicao.oidio || 0);
  let total = mildio + oidio;

  if (total === 0) {
    chartDonut.data.labels = ['Sem registros'];
    chartDonut.data.datasets[0].data = [1];
    chartDonut.data.datasets[0].backgroundColor = ['rgba(255, 255, 255, 0.06)'];
    chartDonut.data.datasets[0].hoverBackgroundColor = ['rgba(255, 255, 255, 0.06)'];
    chartDonut.data.datasets[0].spacing = 0;
  } else {
    let pctMildio = Math.round((mildio / total) * 100);
    let pctOidio = Math.round((oidio / total) * 100);

    chartDonut.data.labels = [`Míldio ${mildio} (${pctMildio}%)`, `Oídio ${oidio} (${pctOidio}%)`];
    chartDonut.data.datasets[0].data = [mildio, oidio];
    chartDonut.data.datasets[0].backgroundColor = ['#34d399', '#ec4899'];
    chartDonut.data.datasets[0].hoverBackgroundColor = ['#4ade80', '#f472b6'];
    chartDonut.data.datasets[0].spacing = 4;
  }

  chartDonut.update();
}

window.onload = function () {
  if (!sessionStorage.ID_USUARIO) {
    window.location.href = '../login.html';
    return;
  }
  inicializarGraficos();
  carregarDadosDashboard();
  setInterval(carregarDadosDashboard, 5000);
};