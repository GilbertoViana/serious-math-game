// ======================================================
// SERVIDOR LOCAL
// Serve as páginas do jogo e grava o progresso
// dos utilizadores no utilizadores.json
// ======================================================

const express = require("express"); 
const fs = require("fs"); 
const path = require("path"); 

const app = express(); 
const PORTA = 3000;

// Permite ler JSON enviado pelo browser (fetch com body)
app.use(express.json());

// Serve todos os ficheiros da pasta atual
// (index.html, jogo.html, style.css, script.js, assets, utilizadores.json...)
app.use(express.static(__dirname));

const CAMINHO_JSON = path.join(__dirname, "utilizadores.json");


// ------------------------------------------------------
// Guarda o progresso de um utilizador
// ------------------------------------------------------
app.post("/guardar-progresso", (req, res) => {

    const { nome, nivel, streak, failStreak } = req.body;

    fs.readFile(CAMINHO_JSON, "utf8", (erro, dados) => {

        if (erro) {
            return res.status(500).json({ erro: "Não foi possível ler utilizadores.json" });
        }

        let utilizadores = JSON.parse(dados);

        if (!utilizadores.hasOwnProperty(nome)) {
            return res.status(404).json({ erro: "Utilizador não encontrado" });
        }

        utilizadores[nome] = { nivel, streak, failStreak };

        fs.writeFile(CAMINHO_JSON, JSON.stringify(utilizadores, null, 4), erro => {

            if (erro) {
                return res.status(500).json({ erro: "Não foi possível gravar progresso" });
            }

            res.json({ sucesso: true });
        });
    });
});


app.listen(PORTA, () => {
    console.log(`Servidor a correr em http://localhost:${PORTA}`);
});