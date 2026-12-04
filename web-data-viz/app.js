    // var ambiente_processo = 'producao';
    var ambiente_processo = 'desenvolvimento';

    var caminho_env = ambiente_processo === 'producao' ? '.env' : '.env.dev';
    // Acima, temos o uso do operador ternário para definir o caminho do arquivo .env
    // A sintaxe do operador ternário é: condição ? valor_se_verdadeiro : valor_se_falso

    require("dotenv").config({ path: caminho_env });

    var express = require("express");
    var cors = require("cors");
    var path = require("path");
    var PORTA_APP = process.env.APP_PORT || 3333;
    var HOST_APP = process.env.APP_HOST || 'localhost';

    var app = express();

    var indexRouter = require("./src/routes/index");
    var usuarioRouter = require("./src/routes/usuarios");
    var medidasRouter = require("./src/routes/medidas");
    var dashboardRouter = require("./src/routes/dashboard");
    var empresasRouter = require("./src/routes/empresas");
    var registroRouter = require("./src/routes/registro");
    var vinhedoRouter = require("./src/routes/vinhedo");


    app.use(express.json());
    // aceitar também dados de formulários (application/x-www-form-urlencoded)
    app.use(express.urlencoded({ extended: true }));
    app.use(express.static(path.join(__dirname, "public")));

    app.use(cors());

    app.use("/", indexRouter);
    app.use("/usuarios", usuarioRouter);
    app.use("/medidas", medidasRouter);
    app.use("/dashboard", dashboardRouter);
    app.use("/empresas", empresasRouter);
    app.use("/registro", registroRouter);
    app.use("/vinhedos", vinhedoRouter);
    // somente habilitar rotas de debug em desenvolvimento



    // Middleware para capturar erros de JSON inválido (body-parser)
    app.use(function (err, req, res, next) {
        if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
            console.error('JSON inválido na requisição:', err);
            return res.status(400).send('JSON inválido no corpo da requisição. Use o formulário de cadastro.');
        }
        next(err);
    });

    // Replicação automática do sensor físico (13) para TODOS os sensores cadastrados no banco
var database = require("./src/database/config");
var ultimoIdSensor13 = null;

setInterval(function () {
    var sqlBusca = `
        SELECT id_leitura, temperatura, umidade
        FROM leitura_sensor
        WHERE fk_sensor = 13
        ORDER BY id_leitura DESC
        LIMIT 1;
    `;

    database.executar(sqlBusca).then(function (resultado) {
        if (resultado.length === 0) return;

        var leituraAtual = resultado[0];

        if (ultimoIdSensor13 === null) {
            ultimoIdSensor13 = leituraAtual.id_leitura;
            return;
        }

        if (leituraAtual.id_leitura > ultimoIdSensor13) {
            ultimoIdSensor13 = leituraAtual.id_leitura;

            var tempBase = Number(leituraAtual.temperatura);
            var umidBase = Number(leituraAtual.umidade);

            database.executar("SELECT id_sensor FROM sensor WHERE id_sensor <> 13;").then(function (sensores) {
                if (sensores.length === 0) return;

                var valores = [];
                for (var i = 0; i < sensores.length; i++) {
                    var idSensor = sensores[i].id_sensor;
                    var varT = (Math.random() * 2.6) - 1.3;
                    var varU = (Math.random() * 14) - 7;

                    var tempSim = Number((tempBase + varT).toFixed(2));
                    var umidSim = Number((umidBase + varU).toFixed(2));

                    if (umidSim < 0) umidSim = 0;
                    if (umidSim > 100) umidSim = 100;

                    valores.push(`(${idSensor}, ${tempSim}, ${umidSim})`);
                }

                var sqlInsert = `
                    INSERT INTO leitura_sensor (fk_sensor, temperatura, umidade)
                    VALUES ${valores.join(", ")};
                `;

                return database.executar(sqlInsert);
            }).catch(function (erro) {
                console.error("Erro ao replicar leituras:", erro);
            });
        }
    }).catch(function (erro) {
        console.error("Erro ao monitorar sensor 13:", erro);
    });
}, 5000);

    app.listen(PORTA_APP, function () {
        console.log(`
        ##   ##  ######   #####             ####       ##     ######     ##              ##  ##    ####    ######  
        ##   ##  ##       ##  ##            ## ##     ####      ##      ####             ##  ##     ##         ##  
        ##   ##  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##        ##   
        ## # ##  ####     #####    ######   ##  ##   ######     ##     ######   ######   ##  ##     ##       ##    
        #######  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##      ##     
        ### ###  ##       ##  ##            ## ##    ##  ##     ##     ##  ##             ####      ##     ##      
        ##   ##  ######   #####             ####     ##  ##     ##     ##  ##              ##      ####    ######  
        \n\n\n                                                                                                 
        Servidor do seu site já está rodando! Acesse o caminho a seguir para visualizar .: http://${HOST_APP}:${PORTA_APP} :. \n\n
        Você está rodando sua aplicação em ambiente de .:${process.env.AMBIENTE_PROCESSO}:. \n\n
        \tSe .:desenvolvimento:. você está se conectando ao banco local. \n
        \tSe .:producao:. você está se conectando ao banco remoto. \n\n
        \t\tPara alterar o ambiente, comente ou descomente as linhas 1 ou 2 no arquivo 'app.js'\n\n`);
    });
