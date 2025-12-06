import { initInput, getKeys, consumeKeyPress } from './input.js';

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

// Initialize input
initInput();

// Test position
let testX = 80;
let testY = 150;

// Main game loop
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    const keys = getKeys();

    // Test movement
    if (keys.left) testX -= 0.1 * deltaTime;
    if (keys.right) testX += 0.1 * deltaTime;
    if (keys.up) testY -= 0.1 * deltaTime;
    if (keys.down) testY += 0.1 * deltaTime;

    // Clamp to screen
    testX = Math.max(0, Math.min(GAME_WIDTH - 8, testX));
    testY = Math.max(0, Math.min(GAME_HEIGHT - 12, testY));
}

function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw test rectangle (will become player)
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(Math.floor(testX), Math.floor(testY), 8, 12);
}

// Start the game
requestAnimationFrame(gameLoop);
