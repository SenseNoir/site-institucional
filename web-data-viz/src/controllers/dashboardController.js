var dashboardModel = require("../models/dashboardModel");

function buscarDadosGerais(req, res) {
    var idVinhedo = req.params.idVinhedo;

    if (!idVinhedo) {
        return res.status(400).send("idVinhedo não informado!");
    }

    Promise.all([
        dashboardModel.buscarSetoresComUltimaLeitura(idVinhedo),
        dashboardModel.buscarHistoricoAlertasFungicos(idVinhedo)
    ])
        .then(function ([setores, historico]) {
            var ideais = 0;
            var atencao = 0;
            var criticos = 0;

            setores.forEach(function (s) {
                if (s.condicao === "Ideal") ideais++;
                else if (s.condicao === "Atenção") atencao++;
                else if (s.condicao === "Crítica") criticos++;
            });

            var datas = [];
            var mildioSerie = [];
            var oidioSerie = [];
            var mildioTotal = 0;
            var oidioTotal = 0;

            historico.forEach(function (h) {
                var m = Number(h.mildio) || 0;
                var o = Number(h.oidio) || 0;
                datas.push(h.dia);
                mildioSerie.push(m);
                oidioSerie.push(o);
                mildioTotal += m;
                oidioTotal += o;
            });

            res.status(200).json({
                nomeVinhedo: setores.length > 0 ? setores[0].nomeVinhedo : "",
                kpis: {
                    ideais: ideais,
                    atencao: atencao,
                    criticos: criticos,
                    totalSetores: setores.length,
                    mildioTotal: mildioTotal,
                    oidioTotal: oidioTotal
                },
                setores: setores.map(function (s) {
                    return {
                        idSetor: s.idSetor,
                        idSensor: s.idSensor,
                        nomeSetor: s.nomeSetor,
                        temperatura: s.temperatura !== null ? Number(s.temperatura).toFixed(1) : "--",
                        umidade: s.umidade !== null ? Math.round(Number(s.umidade)) : "--",
                        condicao: s.condicao,
                        risco: s.risco,
                        ultimaLeitura: s.ultimaLeitura || "Sem leitura"
                    };
                }),
                historicoAlertas: {
                    datas: datas,
                    mildio: mildioSerie,
                    oidio: oidioSerie
                },
                distribuicaoAlertas: {
                    mildio: mildioTotal,
                    oidio: oidioTotal
                }
            });
        })
        .catch(function (erro) {
            console.error("Erro ao carregar dashboard geral:", erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function listarSensoresPorVinhedo(req, res) {
    var idVinhedo = req.params.idVinhedo;

    dashboardModel.buscarSetoresComUltimaLeitura(idVinhedo)
        .then(function (lista) {
            res.status(200).json(lista);
        })
        .catch(function (erro) {
            console.error("Erro ao listar sensores:", erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

function buscarDadosSensor(req, res) {
    var idSensor = req.params.idSensor;

    Promise.all([
        dashboardModel.buscarInfoSensor(idSensor),
        dashboardModel.buscarLeiturasSensor(idSensor),
        dashboardModel.contarAlertas24hSensor(idSensor)
    ])
        .then(function ([infoLista, leiturasDesc, alertasRes]) {
            if (!infoLista || infoLista.length === 0) {
                return res.status(404).send("Sensor não encontrado");
            }

            var info = infoLista[0];
            var atual = leiturasDesc.length > 0 ? leiturasDesc[0] : null;
            var historicoCronologico = leiturasDesc.slice().reverse();

            res.status(200).json({
                sensor: info,
                atual: atual ? {
                    temperatura: Number(atual.temperatura),
                    umidade: Number(atual.umidade),
                    horaCurta: atual.horaCurta,
                    dataCompleta: atual.dataCompleta
                } : null,
                alertas24h: alertasRes[0] ? Number(alertasRes[0].total) : 0,
                historico: historicoCronologico.map(function (l) {
                    return {
                        label: [l.dataCurta, l.horaCurta],
                        temperatura: Number(l.temperatura),
                        umidade: Number(l.umidade)
                    };
                })
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar dados do sensor:", erro);
            res.status(500).json(erro.sqlMessage || erro);
        });
}

module.exports = {
    buscarDadosGerais,
    listarSensoresPorVinhedo,
    buscarDadosSensor
};