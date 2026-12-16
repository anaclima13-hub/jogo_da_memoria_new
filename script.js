const tabuleiroEl = document.getElementById('tabuleiro');
const tentativasEl = document.getElementById('contador-tentativas');
const paresEl = document.getElementById('contador-pares');
const cronometroEl = document.getElementById('cronometro');
const btnReiniciar = document.getElementById('btn-reiniciar');
const modalFimJogo = document.getElementById('modal-fim-jogo');
const tituloResultadoEl = document.getElementById('titulo-resultado');
const mensagemResultadoEl = document.getElementById('mensagem-resultado');
const btnJogarNovamente = document.getElementById('btn-jogar-novamente');

const SIMBOLOS_BASE = ['🚀', '🛸', '🪐', '☄️', '🌟', '👾', '🔭', '🛰️'];
const TEMPO_INICIAL = 120;

let cartasSelecionadas = [];
let bloqueioTabuleiro = false;
let tentativas = 0;
let paresEncontrados = 0;
let tempoRestante = TEMPO_INICIAL;
let intervaloCronometro = null;
let timeoutDesvirar = null;
let jogoAtivo = false;

function embaralharCartas(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

function iniciarPartida() {
    clearInterval(intervaloCronometro);
    clearTimeout(timeoutDesvirar);

    cartasSelecionadas = [];
    bloqueioTabuleiro = false;
    tentativas = 0;
    paresEncontrados = 0;
    tempoRestante = TEMPO_INICIAL;
    jogoAtivo = true;

    modalFimJogo.classList.add('oculto');
    atualizarPainel();
    renderizarTabuleiro();
    iniciarCronometro();
}

function renderizarTabuleiro() {
    tabuleiroEl.innerHTML = '';
    const baralhoCompleto = embaralharCartas([...SIMBOLOS_BASE, ...SIMBOLOS_BASE]);

    baralhoCompleto.forEach((simbolo) => {
        const carta = document.createElement('div');
        carta.classList.add('carta');
        carta.dataset.simbolo = simbolo;

        carta.innerHTML = `
            <div class="face face-verso">?</div>
            <div class="face face-frente">${simbolo}</div>
        `;

        carta.addEventListener('click', () => selecionarCarta(carta));
        tabuleiroEl.appendChild(carta);
    });
}

function selecionarCarta(carta) {
    if (!jogoAtivo || bloqueioTabuleiro) return;
    if (carta.classList.contains('virada') || carta.classList.contains('encontrada')) return;

    carta.classList.add('virada');
    cartasSelecionadas.push(carta);

    if (cartasSelecionadas.length === 2) {
        tentativas++;
        atualizarPainel();
        verificarPar();
    }
}

function verificarPar() {
    bloqueioTabuleiro = true;
    const [primeiraCarta, segundaCarta] = cartasSelecionadas;
    const ehPar = primeiraCarta.dataset.simbolo === segundaCarta.dataset.simbolo;

    if (ehPar) {
        primeiraCarta.classList.add('encontrada');
        segundaCarta.classList.add('encontrada');
        paresEncontrados++;
        atualizarPainel();
        resetarSelecao();

        if (paresEncontrados === SIMBOLOS_BASE.length) {
            encerrarPartida(true);
        }
    } else {
        timeoutDesvirar = setTimeout(() => {
            primeiraCarta.classList.remove('virada');
            segundaCarta.classList.remove('virada');
            resetarSelecao();
        }, 900);
    }
}

function resetarSelecao() {
    cartasSelecionadas = [];
    bloqueioTabuleiro = false;
}

function iniciarCronometro() {
    intervaloCronometro = setInterval(() => {
        tempoRestante--;
        atualizarPainel();

        if (tempoRestante <= 0) {
            encerrarPartida(false);
        }
    }, 1000);
}

function atualizarPainel() {
    tentativasEl.textContent = tentativas;
    paresEl.textContent = `${paresEncontrados} / ${SIMBOLOS_BASE.length}`;
    cronometroEl.textContent = `${tempoRestante}s`;
}

function encerrarPartida(vitoria) {
    jogoAtivo = false;
    clearInterval(intervaloCronometro);
    clearTimeout(timeoutDesvirar);

    if (vitoria) {
        tituloResultadoEl.textContent = 'Vitória!';
        const tempoGasto = TEMPO_INICIAL - tempoRestante;
        mensagemResultadoEl.textContent = `Você encontrou todos os 8 pares em ${tentativas} tentativas e ${tempoGasto} segundos!`;
    } else {
        tituloResultadoEl.textContent = 'Tempo Esgotado!';
        mensagemResultadoEl.textContent = `Você encontrou ${paresEncontrados} de 8 pares. Tente novamente!`;
    }

    modalFimJogo.classList.remove('oculto');
}

btnReiniciar.addEventListener('click', iniciarPartida);
btnJogarNovamente.addEventListener('click', iniciarPartida);

iniciarPartida();