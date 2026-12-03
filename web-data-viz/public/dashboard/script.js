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
          backgroundColor: '#34d399',
          borderRadius: 3
        },
        {
          label: 'Oídio',
          data: [],
          backgroundColor: '#ec4899',
          borderRadius: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          stacked: true,
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#958c82', font: { size: 10 } }
        },
        y: {
          stacked: true,
          min: 0,
          ticks: { stepSize: 1, color: '#958c82', font: { size: 10 } },
          grid: { color: 'rgba(255, 255, 255, 0.05)' }
        }
      },
      plugins: {
        legend: {
          labels: { color: '#e6dfd5', usePointStyle: true, boxWidth: 6, font: { size: 11 } }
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
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'right',
          labels: { color: '#e6dfd5', usePointStyle: true, padding: 12, font: { size: 11 } }
        }
      }
    },
    plugins: [{
      id: 'centerText',
      beforeDraw: function (chart) {
        let width = chart.width;
        let height = chart.height;
        let ctx = chart.ctx;

        ctx.restore();
        ctx.font = '600 18px Manrope, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';

        let total = chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
        let text = total.toString();
        let textX = Math.round((width - ctx.measureText(text).width) / 2 - 30);
        let textY = height / 2 - 6;
        ctx.fillText(text, textX, textY);

        ctx.font = '400 10px Manrope, sans-serif';
        ctx.fillStyle = '#958c82';
        let subText = 'registros';
        let subX = Math.round((width - ctx.measureText(subText).width) / 2 - 30);
        let subY = height / 2 + 10;
        ctx.fillText(subText, subX, subY);
        ctx.save();
      }
    }]
  });
}

function carregarDadosDashboard() {
  const idVinhedo = obterIdVinhedoSessao();

  if (!idVinhedo) {
    idLastUpdate.innerHTML = `⚠️ Nenhum vinhedo vinculado a esta empresa`;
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
      idLastUpdate.innerHTML = `🕒 Última atualização: ${dataAtual}`;
    })
    .catch(err => {
      console.error('Erro ao buscar dados do banco de dados:', err);
    });
}

function atualizarKPIs(kpis) {
  let totalSetores = kpis.totalSetores || (kpis.ideais + kpis.atencao + kpis.criticos);

  idSectorsCount.innerHTML = `📊 ${totalSetores} setores monitorados`;

  kpiIdeais.innerHTML = kpis.ideais;
  subIdeais.innerHTML = `${Math.round((kpis.ideais / totalSetores) * 100 || 0)}% do total`;

  kpiAtencao.innerHTML = kpis.atencao;
  subAtencao.innerHTML = `${Math.round((kpis.atencao / totalSetores) * 100 || 0)}% do total`;

  kpiCriticos.innerHTML = kpis.criticos;
  subCriticos.innerHTML = `${Math.round((kpis.criticos / totalSetores) * 100 || 0)}% do total`;

  kpiAlertasTotal.innerHTML = kpis.mildioTotal + kpis.oidioTotal;
  subAlertasTipos.innerHTML = `${kpis.mildioTotal} Míldio • ${kpis.oidioTotal} Oídio`;
}

function atualizarTabela(setores) {
  let html = '';
  let exibidos = mostrandoTodosSetores ? setores : setores.slice(0, 5);

  exibidos.forEach(item => {
    let classeCondicao = item.condicao === 'Crítica'
      ? 'badge-critica'
      : (item.condicao === 'Atenção' ? 'badge-atencao' : 'badge-ideal');

    let classeRisco = item.risco === 'Risco de Oídio'
      ? 'badge-oidio'
      : (item.risco === 'Risco de Míldio' ? 'badge-tag tag-mildio' : 'badge-sem-risco');

    let linkSensor = item.idSensor ? `onclick="window.location.href='sensor2.html?idSensor=${item.idSensor}'" style="cursor:pointer;"` : '';

    html += `
      <tr ${linkSensor} title="Clique para ver detalhes do sensor">
        <td><strong>${item.nomeSetor}</strong></td>
        <td>${item.temperatura}</td>
        <td>${item.umidade}${item.umidade !== '--' ? '%' : ''}</td>
        <td><span class="badge ${classeCondicao}">${item.condicao}</span></td>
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
  let total = distribuicao.mildio + distribuicao.oidio;
  let pctMildio = total > 0 ? Math.round((distribuicao.mildio / total) * 100) : 0;
  let pctOidio = total > 0 ? Math.round((distribuicao.oidio / total) * 100) : 0;

  chartDonut.data.labels = [`Míldio ${distribuicao.mildio} (${pctMildio}%)`, `Oídio ${distribuicao.oidio} (${pctOidio}%)`];
  chartDonut.data.datasets[0].data = [distribuicao.mildio, distribuicao.oidio];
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