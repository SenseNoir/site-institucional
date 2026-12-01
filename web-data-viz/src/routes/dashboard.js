var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

// Endpoints de leitura da dashboard (visao geral, graficos, alertas e sensores)
router.get("/vinhedos/:idEmpresa", function (req, res) {
    dashboardController.listarVinhedos(req, res);
});

router.get("/resumo/:idVinhedo", function (req, res) {
    dashboardController.buscarResumo(req, res);
});

router.get("/setores/:idVinhedo", function (req, res) {
    dashboardController.buscarSetores(req, res);
});

router.get("/medias/:idVinhedo", function (req, res) {
    dashboardController.buscarMedias(req, res);
});

router.get("/alertas/abertas/:idVinhedo", function (req, res) {
    dashboardController.contarAlertasAbertos(req, res);
});

router.get("/sensor/:idSensor", function (req, res) {
    dashboardController.buscarLeiturasSensor(req, res);
});

router.get("/sensor/:idSensor/historico", function (req, res) {
    dashboardController.buscarHistoricoSensor(req, res);
});

module.exports = router;
