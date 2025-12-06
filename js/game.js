import { initInput, getKeys, consumeKeyPress } from './input.js';
import { Player } from './player.js';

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

let currentState = GameState.PLAYING; // Start in playing for now
let lastTime = 0;

// Initialize systems
initInput();

// Game objects
const player = new Player(GAME_WIDTH, GAME_HEIGHT);

// Main game loop
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    if (currentState === GameState.PLAYING) {
        player.update(deltaTime);
    }
}

function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw a test river background
    ctx.fillStyle = '#4444AA';
    ctx.fillRect(30, 0, 100, GAME_HEIGHT);

    // Draw player
    player.render(ctx);

    // Draw fuel bar (temporary HUD test)
    const fuelWidth = Math.floor(player.fuel * 0.6);
    ctx.fillStyle = player.fuel > 30 ? '#44AA44' : '#AA4444';
    ctx.fillRect(50, GAME_HEIGHT - 8, fuelWidth, 4);
}

// Start the game
requestAnimationFrame(gameLoop);
