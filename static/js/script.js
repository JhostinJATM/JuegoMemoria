// URL del servidor
const API_URL = 'http://localhost:5000/api';

// Variables del juego
let sessionId = null;
let historyAttempts = [];

// Elementos del DOM
const startBtn = document.getElementById('start-btn');
const guessBtn = document.getElementById('guess-btn');
const restartBtn = document.getElementById('restart-btn');
const gameControls = document.getElementById('game-controls');
const guessInput = document.getElementById('guess-input');
const messageDiv = document.getElementById('message');
const attemptsSpan = document.getElementById('attempts');
const maxAttemptsSpan = document.getElementById('max-attempts');
const historyArea = document.getElementById('history-area');
const historyList = document.getElementById('history-list');

// Event Listeners
startBtn.addEventListener('click', startGame);
guessBtn.addEventListener('click', makeGuess);
restartBtn.addEventListener('click', startGame);
guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        makeGuess();
    }
});

// Iniciar el juego
async function startGame() {
    try {
        const response = await fetch(`${API_URL}/start`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        
        if (response.ok) {
            sessionId = data.session_id;
            historyAttempts = [];
            
            // Actualizar UI
            startBtn.classList.add('hidden');
            gameControls.classList.remove('hidden');
            historyArea.classList.add('hidden');
            historyList.innerHTML = '';
            guessInput.value = '';
            guessInput.focus();
            attemptsSpan.textContent = '0';
            maxAttemptsSpan.textContent = data.max_attempts;
            
            showMessage(data.message, 'info');
        }
    } catch (error) {
        showMessage('Error al conectar con el servidor', 'error');
        console.error('Error:', error);
    }
}

// Hacer una adivinanza
async function makeGuess() {
    const guess = parseInt(guessInput.value);

    // Validaciones
    if (!guess || guess < 1 || guess > 100) {
        showMessage('Por favor, ingresa un número entre 1 y 100', 'warning');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/guess`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                session_id: sessionId,
                guess: guess
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Actualizar intentos
            attemptsSpan.textContent = data.attempts;

            // Agregar al historial
            addToHistory(guess, data.result);

            // Mostrar mensaje según el resultado
            if (data.result === 'win') {
                showMessage(data.message, 'success');
                endGame();
            } else if (data.result === 'lose') {
                showMessage(data.message, 'error');
                endGame();
            } else if (data.result === 'low') {
                showMessage(`${data.message} ⬆️`, 'info');
            } else if (data.result === 'high') {
                showMessage(`${data.message} ⬇️`, 'info');
            }

            // Limpiar input
            guessInput.value = '';
            guessInput.focus();
        } else {
            showMessage(data.error || 'Error al procesar el intento', 'error');
        }
    } catch (error) {
        showMessage('Error al conectar con el servidor', 'error');
        console.error('Error:', error);
    }
}

// Mostrar mensaje
function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
}

// Agregar al historial
function addToHistory(guess, result) {
    historyAttempts.push({ guess, result });
    
    const li = document.createElement('li');
    li.className = result;
    
    let icon = '🔍';
    if (result === 'low') icon = '⬆️';
    if (result === 'high') icon = '⬇️';
    if (result === 'win') icon = '🎉';
    
    li.textContent = `${icon} Intento ${historyAttempts.length}: ${guess}`;
    
    historyList.appendChild(li);
    historyArea.classList.remove('hidden');
    
    // Scroll al último elemento
    li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Finalizar juego
function endGame() {
    gameControls.classList.add('hidden');
    startBtn.textContent = 'Jugar de Nuevo';
    startBtn.classList.remove('hidden');
    sessionId = null;
}
