from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

# Almacenar el número secreto para cada sesión
game_sessions = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/start', methods=['POST'])
def start_game():
    """Inicia un nuevo juego generando un número aleatorio entre 1 y 100"""
    session_id = str(random.randint(100000, 999999))
    secret_number = random.randint(1, 100)
    
    game_sessions[session_id] = {
        'secret_number': secret_number,
        'attempts': 0,
        'max_attempts': 10
    }
    
    return jsonify({
        'session_id': session_id,
        'message': '¡Juego iniciado! Adivina el número entre 1 y 100',
        'max_attempts': 10
    })

@app.route('/api/guess', methods=['POST'])
def make_guess():
    """Procesa el intento del jugador"""
    data = request.json
    session_id = data.get('session_id')
    guess = data.get('guess')
    
    if session_id not in game_sessions:
        return jsonify({'error': 'Sesión no válida. Inicia un nuevo juego'}), 400
    
    game = game_sessions[session_id]
    game['attempts'] += 1
    secret_number = game['secret_number']
    
    response = {
        'attempts': game['attempts'],
        'max_attempts': game['max_attempts']
    }
    
    if guess == secret_number:
        response['result'] = 'win'
        response['message'] = f'¡Felicidades! Adivinaste el número en {game["attempts"]} intentos'
        response['secret_number'] = secret_number
        del game_sessions[session_id]
    elif game['attempts'] >= game['max_attempts']:
        response['result'] = 'lose'
        response['message'] = f'¡Perdiste! El número era {secret_number}'
        response['secret_number'] = secret_number
        del game_sessions[session_id]
    elif guess < secret_number:
        response['result'] = 'low'
        response['message'] = 'El número es mayor'
    else:
        response['result'] = 'high'
        response['message'] = 'El número es menor'
    
    return jsonify(response)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
