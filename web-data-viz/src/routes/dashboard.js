var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

// Dados completos da Visão Geral (KPIs, setores e histórico de alertas fúngicos)
router.get("/dados/:idVinhedo", function (req, res) {
    dashboardController.buscarDadosGerais(req, res);
});

// Lista todos os setores e sensores de um vinhedo (para o seletor do sensor2.html)
router.get("/sensores/:idVinhedo", function (req, res) {
    dashboardController.listarSensoresPorVinhedo(req, res);
});

// Dados atuais e últimas leituras de um sensor específico (sensor2.html)
router.get("/sensor/:idSensor", function (req, res) {
    dashboardController.buscarDadosSensor(req, res);
});

module.exports = router;