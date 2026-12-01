var database = require("../database/config");

// Retorna os vinhedos da empresa informada -> usado no seletor da dashboard
function buscarVinhedosPorEmpresa(idEmpresa) {
    var instrucaoSql = `
        SELECT id_vinhedo AS id, nome_vinhedo AS nome
        FROM vinhedo
        WHERE fk_empresa = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idEmpresa]);
    return database.executar(instrucaoSql, [idEmpresa]);
}

// Cards do topo da dashboard -> visao por vinhedo (vw_resumo_vinhedo)
function buscarResumoVinhedo(idVinhedo) {
    var instrucaoSql = `
        SELECT *
        FROM vw_resumo_vinhedo
        WHERE id_vinhedo = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idVinhedo]);
    return database.executar(instrucaoSql, [idVinhedo]);
}

// Setores monitorados do vinhedo -> com situacao (Ideal / Atenção / Crítico / Sem leitura)
// O filtro opcional por situacao pode ser passado via query (?situacao=)
function buscarSetores(idVinhedo, situacao) {
    var instrucaoSql = `
        SELECT
            id_empresa,
            id_vinhedo,
            nome_vinhedo,
            id_setor,
            nome_setor,
            total_sensores,
            sensores_enviando,
            temperatura_media,
            umidade_media,
            ultima_leitura,
            situacao
        FROM vw_setores
        WHERE id_vinhedo = ?`;
    var params = [idVinhedo];

    if (situacao) {
        instrucaoSql += " AND situacao = ? COLLATE utf8mb4_unicode_ci";
        params.push(situacao);
    }

    instrucaoSql += `
        ORDER BY FIELD(situacao, 'Crítico', 'Atenção', 'Ideal', 'Sem leitura');`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", params);
    return database.executar(instrucaoSql, params);
}

// Medias de temperatura e umidade por hora (ultimas 24h) -> grafico da dashboard (vw_media_hora)
function buscarMediasPorVinhedo(idVinhedo) {
    var instrucaoSql = `
        SELECT
            id_vinhedo,
            hora_completa,
            hora,
            temperatura_media,
            umidade_media
        FROM vw_media_hora
        WHERE id_vinhedo = ?
        ORDER BY hora_completa;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idVinhedo]);
    return database.executar(instrucaoSql, [idVinhedo]);
}

// Selo de alertas abertos da dashboard (vw_alertas)
function contarAlertasAbertos(idVinhedo) {
    var instrucaoSql = `
        SELECT COUNT(*) AS alertas_abertos
        FROM vw_alertas
        WHERE id_vinhedo = ? AND resolvido = 0;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idVinhedo]);
    return database.executar(instrucaoSql, [idVinhedo]);
}

// Leituras de um sensor com status -> LIMIT 1 retorna a leitura atual (valores atuais),
// LIMIT N retorna o historico (N últimas leituras)
function buscarLeiturasDoSensor(idSensor, limite) {
    var valorLimite = parseInt(limite);
    if (isNaN(valorLimite) || valorLimite <= 0) {
        valorLimite = 4;
    }

    var instrucaoSql = `
        SELECT
            id_sensor,
            numero_serie,
            nome_setor,
            nome_vinhedo,
            temperatura,
            umidade,
            status,
            dt_registro
        FROM vw_leituras
        WHERE id_sensor = ?
        ORDER BY dt_registro DESC
        LIMIT ${valorLimite};`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql + "\nParams: ", [idSensor]);
    return database.executar(instrucaoSql, [idSensor]);
}

module.exports = {
    buscarVinhedosPorEmpresa,
    buscarResumoVinhedo,
    buscarSetores,
    buscarMediasPorVinhedo,
    contarAlertasAbertos,
    buscarLeiturasDoSensor
};
