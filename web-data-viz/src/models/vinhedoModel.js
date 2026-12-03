var database = require("../database/config");

function buscarPorEmpresa(idEmpresa) {

    var instrucaoSql = `
        SELECT id_vinhedo AS id, nome_vinhedo AS nome
        FROM vinhedo
        WHERE fk_empresa = ?;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idEmpresa]);
    return database.executar(instrucaoSql, [idEmpresa]);
}

// Cadastra um vinhedo e seus respectivos setores
function cadastrar(idEmpresa, nomeVinhedo, cidade, uf, qtdSetores) {

    var instrucaoSql = `
        INSERT INTO vinhedo (fk_empresa, nome_vinhedo, cidade, uf, qtd_setores)
        VALUES (?, ?, ?, ?, ?);
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idEmpresa, nomeVinhedo, cidade, uf, qtdSetores]);

    return database.executarTransacao(function (conexao) {
        return new Promise(function (resolve, reject) {
            conexao.query(instrucaoSql, [idEmpresa, nomeVinhedo, cidade, uf, qtdSetores], function (erro, resultado) {
                if (erro) {
                    reject(erro);
                    return;
                }
                var idVinhedo = resultado.insertId;

                function cadastrarSetor(numero) {
                    if (numero > qtdSetores) {
                        resolve({
                            idVinhedo: idVinhedo,
                            mensagem: "Vinhedo e setores cadastrados com sucesso!"
                        });
                        return;
                    }

                    var nomeSetor = "Setor " + String(numero).padStart(2, "0");
                    var instrucaoSetor = `
                        INSERT INTO setor (fk_vinhedo, nome_setor)
                        VALUES (?, ?);
                    `;
                    conexao.query(instrucaoSetor, [idVinhedo, nomeSetor], function (erroSetor) {
                        if (erroSetor) {
                            reject(erroSetor);
                            return;
                        }
                        cadastrarSetor(numero + 1);
                    });
                }
                cadastrarSetor(1);
            });
        });
    });
}

module.exports = {
    buscarPorEmpresa,
    cadastrar
};
