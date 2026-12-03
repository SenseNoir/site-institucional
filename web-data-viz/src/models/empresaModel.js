var database = require("../database/config");

function cadastrar(nome, cnpj) {

    nome = (nome || "").trim();
    cnpj = formatCnpj(cnpj);

    var instrucaoSql = `
        INSERT INTO empresa (nome_empresa, cnpj_empresa)
        VALUES (?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [nome, cnpj]);
    return database.executar(instrucaoSql, [nome, cnpj])
        .then(function (resultado) {
            return { idEmpresa: resultado.insertId };
        });
}

// Formata o CNPJ aceitando pontuação ou apenas dígitos
function formatCnpj(input) {
    if (!input && input !== 0) return null;

    var s = String(input).trim();
    var digits = s.replace(/\D/g, "");

    if (digits.length === 14) {
        return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
    }

    if (s.length <= 18) return s;
    return s.substring(0, 18);
}

function removerPorId(idEmpresa) {
    var instrucaoSql = `
        DELETE FROM empresa
        WHERE id_empresa = ?;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idEmpresa]);
    return database.executar(instrucaoSql, [idEmpresa]);
}

module.exports = {
    cadastrar,
    removerPorId
};
