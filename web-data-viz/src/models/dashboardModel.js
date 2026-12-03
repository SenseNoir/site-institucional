var database = require("../database/config");

function buscarSetoresComUltimaLeitura(idVinhedo) {
    var instrucaoSql = `
        SELECT
            v.id_vinhedo AS idVinhedo,
            v.nome_vinhedo AS nomeVinhedo,
            st.id_setor AS idSetor,
            st.nome_setor AS nomeSetor,
            s.id_sensor AS idSensor,
            s.numero_serie AS numeroSerie,
            s.ativo AS sensorAtivo,
            l.temperatura,
            l.umidade,
            DATE_FORMAT(l.dt_registro, '%d/%m · %H:%i') AS ultimaLeitura,
            CASE
                WHEN l.id_leitura IS NULL THEN 'Sem leitura'
                WHEN l.temperatura < 10 OR l.temperatura > 30 OR l.umidade < 50 OR l.umidade > 90 THEN 'Crítica'
                WHEN l.temperatura NOT BETWEEN 15 AND 25 OR l.umidade NOT BETWEEN 60 AND 80 THEN 'Atenção'
                ELSE 'Ideal'
            END AS condicao,
            CASE
                WHEN l.id_leitura IS NULL THEN 'Sem risco'
                WHEN l.temperatura BETWEEN 18 AND 25 AND l.umidade >= 90 THEN 'Risco de Míldio'
                WHEN l.temperatura > 25 AND l.umidade < 60 THEN 'Risco de Oídio'
                ELSE 'Sem risco'
            END AS risco
        FROM setor st
        JOIN vinhedo v ON v.id_vinhedo = st.fk_vinhedo
        LEFT JOIN sensor s ON s.fk_setor = st.id_setor
        LEFT JOIN leitura_sensor l ON l.id_leitura = (
            SELECT MAX(l2.id_leitura)
            FROM leitura_sensor l2
            WHERE l2.fk_sensor = s.id_sensor
        )
        WHERE v.id_vinhedo = ?
        ORDER BY FIELD(condicao, 'Crítica', 'Atenção', 'Ideal', 'Sem leitura'), st.id_setor;
    `;
    return database.executar(instrucaoSql, [idVinhedo]);
}

function buscarHistoricoAlertasFungicos(idVinhedo) {
    var instrucaoSql = `
        SELECT
            DATE_FORMAT(dt_registro, '%d/%m') AS dia,
            SUM(CASE WHEN temperatura BETWEEN 18 AND 25 AND umidade >= 90 THEN 1 ELSE 0 END) AS mildio,
            SUM(CASE WHEN temperatura > 25 AND umidade < 60 THEN 1 ELSE 0 END) AS oidio
        FROM vw_leituras
        WHERE id_vinhedo = ?
        GROUP BY DATE(dt_registro), DATE_FORMAT(dt_registro, '%d/%m')
        ORDER BY DATE(dt_registro) ASC
        LIMIT 7;
    `;
    return database.executar(instrucaoSql, [idVinhedo]);
}

function buscarInfoSensor(idSensor) {
    var instrucaoSql = `
        SELECT
            v.id_vinhedo AS idVinhedo,
            v.nome_vinhedo AS nomeVinhedo,
            st.id_setor AS idSetor,
            st.nome_setor AS nomeSetor,
            s.id_sensor AS idSensor,
            s.numero_serie AS numeroSerie,
            s.ativo AS ativo
        FROM sensor s
        JOIN setor st ON st.id_setor = s.fk_setor
        JOIN vinhedo v ON v.id_vinhedo = st.fk_vinhedo
        WHERE s.id_sensor = ?;
    `;
    return database.executar(instrucaoSql, [idSensor]);
}

function buscarLeiturasSensor(idSensor) {
    var instrucaoSql = `
        SELECT
            id_leitura AS idLeitura,
            temperatura,
            umidade,
            DATE_FORMAT(dt_registro, '%d/%m') AS dataCurta,
            DATE_FORMAT(dt_registro, '%H:%i') AS horaCurta,
            DATE_FORMAT(dt_registro, '%d/%m/%Y às %H:%i') AS dataCompleta
        FROM leitura_sensor
        WHERE fk_sensor = ?
        ORDER BY dt_registro DESC
        LIMIT 10;
    `;
    return database.executar(instrucaoSql, [idSensor]);
}

function contarAlertas24hSensor(idSensor) {
    var instrucaoSql = `
        SELECT COUNT(*) AS total
        FROM leitura_sensor
        WHERE fk_sensor = ?
          AND dt_registro >= NOW() - INTERVAL 24 HOUR
          AND (
              (temperatura BETWEEN 18 AND 25 AND umidade >= 90)
              OR (temperatura > 25 AND umidade < 60)
              OR temperatura < 10 OR temperatura > 30
              OR umidade < 50 OR umidade > 90
          );
    `;
    return database.executar(instrucaoSql, [idSensor]);
}

module.exports = {
    buscarSetoresComUltimaLeitura,
    buscarHistoricoAlertasFungicos,
    buscarInfoSensor,
    buscarLeiturasSensor,
    contarAlertas24hSensor
};