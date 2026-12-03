var database = require("../database/config");

function autenticar(email, senha) {
    console.log("ACESSEI O USUARIO MODEL - autenticar", email);

    var instrucaoSql = `
        SELECT
            id_usuario AS id,
            nome_usuario AS nome,
            email,
            fk_empresa AS empresaId
        FROM usuario
        WHERE email = ? AND senha = ? AND ativo = 1;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [email, senha]);

    return database.executar(instrucaoSql, [email, senha]);
}

function cadastrar(nome, email, senha, cpf, idEmpresa) {
    var instrucaoSql = `
        INSERT INTO usuario (fk_empresa, nome_usuario, email, senha, cpf)
        VALUES (?, ?, ?, ?, ?);
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idEmpresa, nome, email, senha, cpf]);

    return database.executar(instrucaoSql, [idEmpresa, nome, email, senha, cpf]);
}

module.exports = {
    autenticar,
    cadastrar
};
