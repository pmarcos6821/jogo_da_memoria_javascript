const PREVIEW_TIME = 3000; // 3 segundos
const MAX_TENTATIVAS = 40;
const TEMPO_LIMITE = 600000; // 10 minutos em milissegundos

let imagens = {};
let pares = [];
let revelados = [];
let acertos = new Set();
let tentativas = 0;
let inicio = null;
let jogoEncerrado = false;
let bloqueado = false;

const info = document.getElementById("info");
const tabuleiro = document.getElementById("tabuleiro");

// Lista dos nomes das imagens (sem extensão)
const nomes = ["urso", "pato", "gato", "leao", "elefante", "macaco", "cachorro", "tigre"];

function carregarImagens() {
  nomes.forEach(nome => {
    imagens[nome] = `assets/imagens/${nome}.png`;
  });
  imagens["tampa"] = `assets/imagens/tampa.png`;
}

function gerarPares() {
  const selecionados = nomes.slice(0, 8); // usa os 8 primeiros
  pares = [...selecionados, ...selecionados];
  pares.sort(() => Math.random() - 0.5);
}

function criarTabuleiro(preview = false) {
  tabuleiro.innerHTML = "";
  pares.forEach((nome, idx) => {
    const img = document.createElement("img");
    img.src = preview ? imagens[nome] : imagens["tampa"];
    img.dataset.idx = idx;
    img.dataset.nome = nome;
    img.addEventListener("click", () => revelar(idx));
    tabuleiro.appendChild(img);
  });
}

function iniciarJogo() {
  info.textContent = "Encontre os pares!";
  document.querySelectorAll("img").forEach(img => img.src = imagens["tampa"]);
  inicio = Date.now();
  verificarTempoLimite();
}

function verificarTempoLimite() {
  if (jogoEncerrado) return;
  if (Date.now() - inicio >= TEMPO_LIMITE) {
    jogoEncerrado = true;
    info.textContent = "⏰ Tempo esgotado!";
  } else {
    setTimeout(verificarTempoLimite, 1000);
  }
}

function revelar(idx) {
  if (jogoEncerrado || bloqueado || acertos.has(idx) || revelados.includes(idx)) return;

  const img = tabuleiro.children[idx];
  img.src = imagens[pares[idx]];
  revelados.push(idx);

  if (revelados.length === 2) {
    bloqueado = true;
    setTimeout(verificarPar, 1000);
  }
}

function verificarPar() {
  const [idx1, idx2] = revelados;
  if (pares[idx1] === pares[idx2] && idx1 !== idx2) {
    acertos.add(idx1);
    acertos.add(idx2);
  } else {
    [idx1, idx2].forEach(idx => {
      tabuleiro.children[idx].src = imagens["tampa"];
    });
  }
  revelados = [];
  tentativas++;
  bloqueado = false;
  verificarFim();
}

function verificarFim() {
  if (acertos.size === 16) {
    jogoEncerrado = true;
    const tempoTotal = Math.floor((Date.now() - inicio) / 1000);
    const minutos = Math.floor(tempoTotal / 60);
    const segundos = tempoTotal % 60;
    info.textContent = `🎉 Você venceu em ${minutos}m ${segundos}s!`;
  } else if (tentativas >= MAX_TENTATIVAS) {
    jogoEncerrado = true;
    info.textContent = "💥 Game Over! Excedeu o número de tentativas.";
  }
}

// Inicialização
carregarImagens();
gerarPares();
criarTabuleiro(true);
setTimeout(iniciarJogo, PREVIEW_TIME);