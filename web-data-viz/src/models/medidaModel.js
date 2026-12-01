
/*
Substituí este model pelo model certo do script do banco, já o relacionando com o do meu pprojeto

Ele usa o as para apelido, e traz selects com base no meu  banco de dados da sprint

*/

var database = require("../database/config");
 
function buscarUltimasMedidas(idAquario, limite_linhas) {

    // Garantir que o limite passado é um inteiro seguro
    var limite = parseInt(limite_linhas);
    if (isNaN(limite) || limite <= 0) {
        limite = 7;
    }

    var instrucaoSql = `SELECT
            id_leitura,
            id_sensor,
            numero_serie,
            id_vinhedo,
            nome_vinhedo,
            id_setor,
            nome_setor,
            temperatura,
            umidade,
            status,
            dt_registro AS momento,
            DATE_FORMAT(dt_registro, '%H:%i:%s') AS momento_grafico
        FROM vw_leituras
        WHERE id_vinhedo = ?
        ORDER BY dt_registro DESC LIMIT ${limite}`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idAquario]);
    return database.executar(instrucaoSql, [idAquario]);
}
 
function buscarMedidasEmTempoReal(idAquario) {

    var instrucaoSql = `SELECT
            id_leitura,
            id_sensor,
            numero_serie,
            id_vinhedo,
            nome_vinhedo,
            id_setor,
            nome_setor,
            temperatura,
            umidade,
            status,
            dt_registro AS momento,
            DATE_FORMAT(dt_registro, '%H:%i:%s') AS momento_grafico
        FROM vw_leituras
        WHERE id_vinhedo = ?
        ORDER BY dt_registro DESC LIMIT 1`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idAquario]);
    return database.executar(instrucaoSql, [idAquario]);
}
 
module.exports = {
    buscarUltimasMedidas,
    buscarMedidasEmTempoReal
}
