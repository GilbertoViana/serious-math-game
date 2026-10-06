// ======================================================
// ROBÔ MATEMÁTICO
// Script principal do jogo
// ======================================================

let nomeJogador = localStorage.getItem("jogador"); //Nome do jogador guardado no localStorage

//Se não existir, volta para a página inicial
if (!nomeJogador) {
    window.location.href = "index.html";
}

// Tamanho do tabuleiro (7x7)
const size = 7;

// Posição inicial do robô
let robot = { x: 3, y: 3 };

// Matriz que representa o tabuleiro
let board = [];

// Resposta correta da operação atual
let correctAnswer = 0;

// Nível atual (1 a 3)
let level = 1;

// Número de acertos consecutivos
let streak = 0;

// Número de erros consecutivos
let failStreak = 0;

// Impede que o jogador mova o robô enquanto o
// tabuleiro está a ser reiniciado
let esperando = false;

// ------------------------------------------------------
// Gera um número aleatório entre "min" e "max"
// (inclusive)
// ------------------------------------------------------
function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ------------------------------------------------------
// Devolve o resultado máximo permitido para cada nível
// ------------------------------------------------------
function getMaxResult() {

    if (level === 1) return 10;

    if (level === 2) return 20;

    return 30;
}

// ------------------------------------------------------
// Gera uma nova pergunta matemática
// ------------------------------------------------------
function generateQuestion() {

    let max = getMaxResult();

    let a;
    let b;

    // Níveis 1 e 2 apenas têm adições
    if (level < 3) {

        do {

            a = rand(0, max);
            b = rand(0, max);

            correctAnswer = a + b;

        } while (correctAnswer > max);

        document.getElementById("question").innerText =
            a + " + " + b + " = ?";

    }

    // Nível 3 pode ter adições ou subtrações
    else {

        if (Math.random() < 0.5) {

            do {

                a = rand(0, max);
                b = rand(0, max);

                correctAnswer = a + b;

            } while (correctAnswer > max);

            document.getElementById("question").innerText =
                a + " + " + b + " = ?";

        }

        else {

            a = rand(0, max);

            // Garante que nunca existem resultados negativos
            b = rand(0, a);

            correctAnswer = a - b;

            document.getElementById("question").innerText =
                a + " - " + b + " = ?";
        }
    }
}

// ------------------------------------------------------
// Cria um novo tabuleiro
// ------------------------------------------------------
function generateBoard() {

    board = [];

    // Cria uma matriz 7x7 preenchida com "null"
    for (let y = 0; y < size; y++) {

        board[y] = [];

        for (let x = 0; x < size; x++) {

            board[y][x] = null;
        }
    }

    // Coloca o robô novamente no centro
    robot = { x: 3, y: 3 };

    // Gera uma nova operação
    generateQuestion();

    // Conjunto de números a colocar no tabuleiro
    let numbers = new Set();

    // A resposta correta tem de existir sempre
    numbers.add(correctAnswer);

    // Gera números aleatórios até existirem 10 números
    while (numbers.size < 10) {

        let n = rand(0, getMaxResult());

        if (n === correctAnswer)
            continue;

        numbers.add(n);
    }

    // Converte o Set para Array
    let arr = Array.from(numbers);

    // Coloca os números em posições aleatórias
    for (let i = 0; i < arr.length; i++) {

        let placed = false;

        while (!placed) {

            let x = rand(0, 6);
            let y = rand(0, 6);

            if (
                board[y][x] == null &&
                !(x === robot.x && y === robot.y)
            ) {

                board[y][x] = arr[i];

                placed = true;
            }
        }
    }

    // Desenha o tabuleiro
    draw();
}

// ------------------------------------------------------
// Desenha o tabuleiro no ecrã
// ------------------------------------------------------
function draw() {

    const game = document.getElementById("game");

    // Limpa o tabuleiro anterior
    game.innerHTML = "";


    // Percorre todas as linhas e colunas
    for (let y = 0; y < size; y++) {

        for (let x = 0; x < size; x++) {


            // Cria uma célula HTML
            let cell = document.createElement("div");

            cell.className = "cell";

            // Guarda a posição da célula
            cell.dataset.x = x;
            cell.dataset.y = y;


            // Se a posição for a do robô
            // mostra o emoji 🤖
            if (robot.x === x && robot.y === y) {

                cell.classList.add("current");

                let img = document.createElement("img");
                img.src = "assets/robo.png";
                img.classList.add("robot-img");

                cell.appendChild(img);
            }


            // Caso contrário, mostra o número existente
            else if (board[y][x] !== null) {

                cell.innerText = board[y][x];
            }


            // Adiciona a célula ao tabuleiro
            game.appendChild(cell);
        }
    }


    // Atualiza informação do jogador
    document.getElementById("info").innerText =
        "Use as setas para mover; Enter/Espaço para confirmar. " +
        "Nível: " + level +
        " | ✔ " + streak + "/5" +
        " | ❌ " + failStreak + "/5";
}


// ------------------------------------------------------
// Controlos do teclado
// ------------------------------------------------------
document.addEventListener("keydown", function (e) {


    // Enquanto o jogo está a reiniciar
    // ignoramos comandos
    if (esperando)
        return;

    let moved = false;


    // Movimento para cima
    if (e.key === "ArrowUp" && robot.y > 0) {

        robot.y--;

        moved = true;
    }


    // Movimento para baixo
    else if (e.key === "ArrowDown" && robot.y < 6) {

        robot.y++;

        moved = true;
    }


    // Movimento para a esquerda
    else if (e.key === "ArrowLeft" && robot.x > 0) {

        robot.x--;

        moved = true;
    }


    // Movimento para a direita
    else if (e.key === "ArrowRight" && robot.x < 6) {

        robot.x++;

        moved = true;
    }


    // Enter ou Espaço confirma a resposta
    else if (e.key === "Enter" || e.key === " ") {

        selectNumber();

        return;
    }


    // Se houve movimento,
    // atualiza o desenho
    if (moved) {

        draw();
    }

});

// ------------------------------------------------------
// Envia o progresso atual para o servidor gravar no .json
// ------------------------------------------------------
function guardarProgresso() {

    fetch("/guardar-progresso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nome: nomeJogador,
            nivel: level,
            streak: streak,
            failStreak: failStreak
        })
    }).catch(erro => {
        console.error("Erro ao guardar progresso:", erro);
    });
}

// ------------------------------------------------------
// Verifica o número escolhido pelo jogador
// ------------------------------------------------------
function selectNumber() {


    // Obtém o número da posição atual do robô
    let value = board[robot.y][robot.x];


    // Só verifica se existe um número nessa casa
    if (value !== null) {


        // Resposta correta
        if (value === correctAnswer) {


            document.getElementById("feedback").innerText =
                "✔ Acertaste!";


            streak++;

            failStreak = 0;


            // 5 acertos seguidos sobe de nível
            if (streak === 5) {

                level = Math.min(3, level + 1);

                streak = 0;
            }

        }


        // Resposta errada
        else {


            document.getElementById("feedback").innerText =
                "❌ Erraste!";


            failStreak++;

            streak = 0;


            // 5 erros seguidos baixa de nível
            if (failStreak === 5) {

                level = Math.max(1, level - 1);

                failStreak = 0;
            }

        }

        guardarProgresso();

        // Bloqueia movimentos temporariamente
        esperando = true;


        // Depois de 2 segundos cria novo tabuleiro
        setTimeout(function () {


            generateBoard();


            document.getElementById("feedback").innerText = "";


            esperando = false;


        }, 2000);
    }
}


// ------------------------------------------------------
// Início do jogo — carrega primeiro o progresso do
// utilizador antes de gerar o tabuleiro
// ------------------------------------------------------
fetch("utilizadores.json")
    .then(resposta => resposta.json())
    .then(dados => {

        let progresso = dados[nomeJogador];

        level = progresso.nivel;
        streak = progresso.streak;
        failStreak = progresso.failStreak;

        generateBoard();
    })
    .catch(erro => {
        console.error("Erro ao carregar progresso:", erro);
        generateBoard();
    });