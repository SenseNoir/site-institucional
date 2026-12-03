var empresaModel = require("../models/empresaModel");

function cadastrar(req, res) {
    var nome = req.body.nomeServer;
    var cnpj = req.body.cnpjServer;

    if (!nome || !cnpj) {
        res.status(400).send("Faltam nome ou CNPJ da empresa!");
    } else {
        empresaModel.cadastrar(nome, cnpj)
            .then(function (resultado) {
                res.json(resultado);
            })
            .catch(function (erro) {
                console.log(erro);

                if (erro.code == "ER_DUP_ENTRY") {
                    res.status(409).send("Esse CNPJ já está cadastrado");
                } else {
                    res.status(500).json(erro.sqlMessage);
                }
            });
    }
}

module.exports = { cadastrar };
