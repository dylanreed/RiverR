// Canvas setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Atari 2600 resolution
const GAME_WIDTH = 160;
const GAME_HEIGHT = 192;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Game state
const GameState = {
    TITLE: 'title',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'gameover'
};

let currentState = GameState.TITLE;
let lastTime = 0;

// Main game loop
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    // Update logic will go here
}

function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Temporary: draw a test rectangle
    ctx.fillStyle = '#4444FF';
    ctx.fillRect(60, 80, 40, 32);
}

// Start the game
requestAnimationFrame(gameLoop);
