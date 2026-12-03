var express = require("express");
var router = express.Router();

var vinhedoController = require("../controllers/vinhedoController");

router.get("/buscarPorEmpresa/:idEmpresa", function (req, res) {
    vinhedoController.buscarPorEmpresa(req, res);
});

router.post("/cadastrar", function (req, res) {
    vinhedoController.cadastrar(req, res);
});

module.exports = router;
