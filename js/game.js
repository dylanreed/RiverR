import { initInput, getKeys, consumeKeyPress } from './input.js';
import { Player } from './player.js';
import { Terrain } from './terrain.js';
import { checkAABB } from './collision.js';
import { BulletManager } from './bullets.js';
import { EnemyManager } from './enemies.js';
import { initAudio, toggleMute, isSoundMuted, playShoot, playExplosion, playFuelPickup, playDeath } from './audio.js';

// Canvas setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Higher resolution for sharper graphics (2x original Atari 2600)
const GAME_WIDTH = 320;
const GAME_HEIGHT = 384;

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
let highScore = 0;

// Initialize systems
initInput();

// Game objects
const player = new Player(GAME_WIDTH, GAME_HEIGHT);
const terrain = new Terrain(GAME_WIDTH, GAME_HEIGHT);
const bullets = new BulletManager(GAME_WIDTH, GAME_HEIGHT);
const enemies = new EnemyManager(GAME_WIDTH, GAME_HEIGHT);

// Game time tracking
let gameTime = 0;

// Death tracking
let isPlayerDead = false;
let deathTimer = 0;
const DEATH_DELAY = 1500; // ms before respawn

// Main game loop
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    // Handle pause toggle
    if (consumeKeyPress('pause')) {
        if (currentState === GameState.PLAYING) {
            currentState = GameState.PAUSED;
            return;
        } else if (currentState === GameState.PAUSED) {
            currentState = GameState.PLAYING;
            return;
        }
    }

    // Handle start game from title
    if (currentState === GameState.TITLE) {
        if (consumeKeyPress('space')) {
            initAudio();
            currentState = GameState.PLAYING;
            resetGame();
        }
        return;
    }

    // Handle restart from game over
    if (currentState === GameState.GAME_OVER) {
        if (consumeKeyPress('space')) {
            currentState = GameState.PLAYING;
            resetGame();
        }
        return;
    }

    if (currentState !== GameState.PLAYING) {
        return;
    }

    if (currentState === GameState.PLAYING) {
        if (isPlayerDead) {
            deathTimer -= deltaTime;
            if (deathTimer <= 0) {
                isPlayerDead = false;
                player.lives--;
                if (player.lives <= 0) {
                    currentState = GameState.GAME_OVER;
                    if (player.score > highScore) {
                        highScore = player.score;
                    }
                } else {
                    player.reset();
                    terrain.initialize();
                    bullets.clear();
                    enemies.clear();
                }
            }
            return;
        }

        player.update(deltaTime);
        terrain.update(deltaTime, player.speed);

        // Add score based on distance traveled
        player.score += player.speed * deltaTime * 0.5;

        // Handle mute toggle
        if (consumeKeyPress('mute')) {
            toggleMute();
        }

        // Handle shooting
        if (consumeKeyPress('space')) {
            const playerBounds = player.getBounds();
            if (bullets.fire(
                playerBounds.x + playerBounds.width / 2,
                playerBounds.y,
                gameTime
            )) {
                playShoot();
            }
        }

        bullets.update(deltaTime, player.speed);
        gameTime += deltaTime;

        // Update enemies
        enemies.update(deltaTime, player.speed, gameTime, terrain);

        // Check bullet-enemy collisions
        for (const bullet of bullets.getBullets()) {
            for (const enemy of enemies.getEnemies()) {
                if (checkAABB(bullet, enemy.getBounds())) {
                    // Fuel depots are indestructible - bullets pass through
                    if (enemy.type === 'fuel') continue;

                    bullets.removeBullet(bullet);
                    enemies.removeEnemy(enemy);
                    player.score += enemy.points;
                    playExplosion();
                    break;
                }
            }
        }

        // Check bullet-bridge collisions
        for (const bullet of bullets.getBullets()) {
            for (const bridge of terrain.getBridges()) {
                if (!bridge.destroyed && checkAABB(bullet, bridge.getBounds())) {
                    bullets.removeBullet(bullet);
                    terrain.damageBridge(bridge);
                    if (bridge.destroyed) {
                        player.score += 500;
                        playExplosion();
                    }
                    break;
                }
            }
        }

        // Check player-enemy collisions
        const playerBounds = player.getBounds();
        for (const enemy of enemies.getEnemies()) {
            if (checkAABB(playerBounds, enemy.getBounds())) {
                if (enemy.type === 'fuel') {
                    // Collect fuel
                    player.fuel = Math.min(100, player.fuel + 30);
                    player.score += 80; // Bonus for not shooting it
                    enemies.removeEnemy(enemy);
                    playFuelPickup();
                } else {
                    // Hit by enemy
                    isPlayerDead = true;
                    deathTimer = DEATH_DELAY;
                    playDeath();
                    break;
                }
            }
        }

        // Check player-bridge collisions
        for (const bridge of terrain.getBridges()) {
            if (!bridge.destroyed && checkAABB(playerBounds, bridge.getBounds())) {
                isPlayerDead = true;
                deathTimer = DEATH_DELAY;
                playDeath();
                break;
            }
        }

        // Check terrain collision
        if (terrain.checkCollision(player.getBounds())) {
            isPlayerDead = true;
            deathTimer = DEATH_DELAY;
            playDeath();
        }

        // Check fuel
        if (player.fuel <= 0) {
            isPlayerDead = true;
            deathTimer = DEATH_DELAY;
            playDeath();
        }
    }
}

function resetGame() {
    player.lives = 3;
    player.score = 0;
    player.reset();
    terrain.initialize();
    bullets.clear();
    enemies.clear();
    isPlayerDead = false;
    deathTimer = 0;
    gameTime = 0;
}

function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (currentState === GameState.TITLE) {
        renderTitleScreen();
        return;
    }

    if (currentState === GameState.GAME_OVER) {
        renderGameOverScreen();
        return;
    }

    // Draw terrain (river and banks)
    terrain.render(ctx);

    // Draw bullets
    bullets.render(ctx);

    // Draw enemies
    enemies.render(ctx, gameTime);

    // Draw player (flash when dead)
    if (!isPlayerDead || Math.floor(deathTimer / 100) % 2 === 0) {
        player.render(ctx);
    }

    // Draw HUD
    renderHUD();

    // Draw pause overlay (2x scale)
    if (currentState === GameState.PAUSED) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '16px monospace';
        ctx.fillText('PAUSED', 120, 192);
    }
}

function renderHUD() {
    // Fuel bar background (2x scale)
    ctx.fillStyle = '#333333';
    ctx.fillRect(20, GAME_HEIGHT - 20, 124, 12);

    // Fuel bar
    const fuelWidth = Math.floor(player.fuel * 1.2);
    if (player.fuel > 50) {
        ctx.fillStyle = '#44AA44';
    } else if (player.fuel > 25) {
        ctx.fillStyle = '#AAAA44';
    } else {
        ctx.fillStyle = '#AA4444';
    }
    ctx.fillRect(22, GAME_HEIGHT - 18, fuelWidth, 8);

    // Score (2x scale)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px monospace';
    ctx.fillText(String(Math.floor(player.score)).padStart(6, '0'), 10, 20);

    // Lives (2x scale)
    for (let i = 0; i < player.lives; i++) {
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(GAME_WIDTH - 24 - (i * 20), 8, 8, 12);
        ctx.fillRect(GAME_WIDTH - 28 - (i * 20), 12, 16, 4);
    }

    // Mute indicator (2x scale)
    if (isSoundMuted()) {
        ctx.fillStyle = '#666666';
        ctx.fillRect(GAME_WIDTH - 20, GAME_HEIGHT - 20, 12, 12);
    }
}

function renderTitleScreen() {
    // Draw sample river background - brown banks, blue river
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = '#6688FF';
    ctx.fillRect(80, 0, 160, GAME_HEIGHT);

    // Title (2x scale)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('RIVER RAID', 80, 120);

    // Instructions (2x scale)
    ctx.font = '12px monospace';
    ctx.fillText('ARROWS: MOVE', 90, 200);
    ctx.fillText('SPACE: FIRE', 96, 224);
    ctx.fillText('P: PAUSE  M: MUTE', 70, 248);

    // Start prompt (blinking)
    if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillText('PRESS SPACE', 96, 300);
    }

    // High score
    if (highScore > 0) {
        ctx.fillText('HIGH: ' + Math.floor(highScore), 110, 350);
    }
}

function renderGameOverScreen() {
    // Draw darkened game background
    terrain.render(ctx);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Game over text (2x scale)
    ctx.fillStyle = '#FF4444';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('GAME OVER', 90, 140);

    // Score
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px monospace';
    ctx.fillText('SCORE: ' + Math.floor(player.score), 100, 190);

    // High score
    if (player.score >= highScore) {
        ctx.fillStyle = '#FFFF44';
        ctx.fillText('NEW HIGH SCORE!', 70, 230);
    } else {
        ctx.fillText('HIGH: ' + Math.floor(highScore), 110, 230);
    }

    // Restart prompt
    if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('PRESS SPACE', 96, 290);
    }
}

// Start the game
requestAnimationFrame(gameLoop);
