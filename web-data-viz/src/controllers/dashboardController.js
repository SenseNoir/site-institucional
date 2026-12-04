var dashboardModel = require("../models/dashboardModel");

function classificarRiscoFungico(temperatura, umidade) {
    if (temperatura === null || umidade === null || temperatura === undefined || umidade === undefined) {
        return { risco: "Sem leitura", nivel: "Ideal" };
    }

    var t = Number(temperatura);
    var u = Number(umidade);

    // 1. Risco ativo: temperatura ótima + umidade elevada (molhamento foliar >= 80%)
    if (u >= 80) {
        if (t >= 20 && t <= 22) {
            return { risco: "Risco de Míldio", nivel: "Crítica" };
        }
        if (t >= 19 && t <= 21) {
            return { risco: "Risco de Oídio", nivel: "Crítica" };
        }
        if (t >= 16 && t <= 23) {
            return { risco: "Risco de Botrytis", nivel: "Crítica" };
        }
    }

    // 2. Atenção: temperatura na faixa de proliferação, mas umidade ainda abaixo de 80%
    if (t >= 20 && t <= 22) {
        return { risco: "Atenção · Míldio/Oídio", nivel: "Atenção" };
    }
    if (t >= 16 && t <= 23) {
        return { risco: "Atenção · Botrytis", nivel: "Atenção" };
    }

    // 3. Fora da faixa de proliferação
    return { risco: "Sem risco", nivel: "Ideal" };
}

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

            var setoresFormatados = setores.map(function (s) {
                var status = classificarRiscoFungico(s.temperatura, s.umidade);

                if (status.nivel === "Ideal") ideais++;
                else if (status.nivel === "Atenção") atencao++;
                else if (status.nivel === "Crítica") criticos++;

                return {
                    idSetor: s.idSetor,
                    idSensor: s.idSensor,
                    nomeSetor: s.nomeSetor,
                    temperatura: s.temperatura !== null ? Number(s.temperatura).toFixed(1) : "--",
                    umidade: s.umidade !== null ? Math.round(Number(s.umidade)) : "--",
                    condicao: status.nivel,
                    risco: status.risco,
                    ultimaLeitura: s.ultimaLeitura || "Sem leitura"
                };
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
                setores: setoresFormatados,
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