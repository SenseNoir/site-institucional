var dashboardModel = require("../models/dashboardModel");

// GET /dashboard/vinhedos/:idEmpresa -> seletor de vinhedos da empresa do usuario
function listarVinhedos(req, res) {
    var idEmpresa = req.params.idEmpresa;

    dashboardModel.buscarVinhedosPorEmpresa(idEmpresa)
        .then(function (resultado) {
            // sempre retornar JSON (array), mesmo se vazio, para facilitar consumo no frontend
            if (resultado && resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(200).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar os vinhedos: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// GET /dashboard/resumo/:idVinhedo -> cards do topo da dashboard
function buscarResumo(req, res) {
    var idVinhedo = req.params.idVinhedo;

    dashboardModel.buscarResumoVinhedo(idVinhedo)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar o resumo do vinhedo: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// GET /dashboard/setores/:idVinhedo -> setores monitorados do vinhedo
// Opcionalmente pode filtrar por situacao via query: /dashboard/setores/4?situacao=Atenção
function buscarSetores(req, res) {
    var idVinhedo = req.params.idVinhedo;
    var situacao = req.query.situacao;

    dashboardModel.buscarSetores(idVinhedo, situacao)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar os setores: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// GET /dashboard/medias/:idVinhedo -> medias de temperatura e umidade por hora (grafico)
function buscarMedias(req, res) {
    var idVinhedo = req.params.idVinhedo;

    dashboardModel.buscarMediasPorVinhedo(idVinhedo)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar as médias do vinhedo: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// GET /dashboard/alertas/abertas/:idVinhedo -> selo de alertas abertos
function contarAlertasAbertos(req, res) {
    var idVinhedo = req.params.idVinhedo;

    dashboardModel.contarAlertasAbertos(idVinhedo)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao contar os alertas abertos: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// GET /dashboard/sensor/:idSensor -> valores atuais do sensor (LIMIT 1 na view)
function buscarLeiturasSensor(req, res) {
    var idSensor = req.params.idSensor;

    dashboardModel.buscarLeiturasDoSensor(idSensor, 1)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar a ultima leitura do sensor: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

// GET /dashboard/sensor/:idSensor/historico -> ultimas leituras do sensor (LIMIT N, padrao 4)
function buscarHistoricoSensor(req, res) {
    var idSensor = req.params.idSensor;
    var limite = req.query.limite;

    dashboardModel.buscarLeiturasDoSensor(idSensor, limite)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).json([]);
            }
        })
        .catch(function (erro) {
            console.log(erro);
            console.log("Houve um erro ao buscar o historico do sensor: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    listarVinhedos,
    buscarResumo,
    buscarSetores,
    buscarMedias,
    contarAlertasAbertos,
    buscarLeiturasSensor,
    buscarHistoricoSensor
};
