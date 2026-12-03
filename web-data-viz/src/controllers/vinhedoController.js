var vinhedoModel = require("../models/vinhedoModel");
function buscarPorEmpresa(req, res) {
    var idEmpresa = req.params.idEmpresa;
    if (idEmpresa == undefined) {
        res.status(400).send("O ID da empresa está indefinido!");
    } else {
        vinhedoModel.buscarPorEmpresa(idEmpresa)
            .then(function (resultado) {
                res.json(resultado);
            })
            .catch(function (erro) {
                console.log(erro);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

function cadastrar(req, res) {

    var idEmpresa = req.body.idEmpresaServer;
    var nomeVinhedo = req.body.nomeVinhedoServer;
    var cidade = req.body.cidadeServer;
    var uf = req.body.ufServer;
    var qtdSetores = req.body.qtdSetoresServer;

    if (idEmpresa == undefined || nomeVinhedo == undefined || cidade == undefined || uf == undefined || qtdSetores == undefined) {
        res.status(400).send("Faltam dados para cadastrar o vinhedo!");
    } else if (nomeVinhedo.trim() == "" || cidade.trim() == "") {
        res.status(400).send("O nome do vinhedo e a cidade são obrigatórios!");
    } else if (uf.length != 2) {
        res.status(400).send("Informe uma UF com duas letras!");
    } else if (!Number.isInteger(qtdSetores) || qtdSetores < 1) {
        res.status(400).send("A quantidade de setores precisa ser um número inteiro maior que zero!");
    } else {

        vinhedoModel.cadastrar(idEmpresa, nomeVinhedo, cidade, uf, qtdSetores)
            .then(function (resultado) {
                res.json(resultado);
            })
            .catch(function (erro) {
                console.log(erro);
                res.status(500).json(erro.sqlMessage || erro.message || erro);
            });

    }
}

module.exports = {
    buscarPorEmpresa,
    cadastrar
};
