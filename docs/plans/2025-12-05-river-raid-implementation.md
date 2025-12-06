# River Raid Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a faithful recreation of the Atari 2600 River Raid game using vanilla JavaScript and Canvas.

**Architecture:** Single-page app with modular JS files. Internal 160x192 canvas scaled up with CSS pixelation. Game loop at 60fps using requestAnimationFrame. All graphics drawn with fillRect() calls.

**Tech Stack:** Vanilla JavaScript, HTML5 Canvas, Web Audio API, CSS

---

## Task 1: Project Scaffolding

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `js/game.js`

**Step 1: Create the HTML structure**

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>River Raid</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div id="game-container">
        <canvas id="game-canvas"></canvas>
    </div>
    <script type="module" src="js/game.js"></script>
</body>
</html>
```

**Step 2: Create the CSS styling**

Create `css/style.css`:

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    background-color: #000;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    overflow: hidden;
}

#game-container {
    display: flex;
    justify-content: center;
    align-items: center;
}

#game-canvas {
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    max-width: 100vw;
    max-height: 100vh;
    width: auto;
    height: 90vh;
}
```

**Step 3: Create the basic game loop**

Create `js/game.js`:

```javascript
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
```

**Step 4: Test in browser**

Open `index.html` in a browser. You should see:
- Black background filling the viewport
- Blue rectangle centered on screen
- Canvas scaled up with pixelated edges

**Step 5: Commit**

```bash
git init
git add .
git commit -m "feat: project scaffolding with game loop"
```

---

## Task 2: Input Handling

**Files:**
- Create: `js/input.js`
- Modify: `js/game.js`

**Step 1: Create input module**

Create `js/input.js`:

```javascript
// Track which keys are currently pressed
const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    space: false,
    pause: false,
    mute: false
};

// Track single-press keys (for actions that shouldn't repeat)
const keysPressed = {
    space: false,
    pause: false,
    mute: false
};

function handleKeyDown(e) {
    switch (e.code) {
        case 'ArrowLeft':
            keys.left = true;
            break;
        case 'ArrowRight':
            keys.right = true;
            break;
        case 'ArrowUp':
            keys.up = true;
            break;
        case 'ArrowDown':
            keys.down = true;
            break;
        case 'Space':
            if (!keys.space) {
                keysPressed.space = true;
            }
            keys.space = true;
            e.preventDefault();
            break;
        case 'KeyP':
            if (!keys.pause) {
                keysPressed.pause = true;
            }
            keys.pause = true;
            break;
        case 'KeyM':
            if (!keys.mute) {
                keysPressed.mute = true;
            }
            keys.mute = true;
            break;
    }
}

function handleKeyUp(e) {
    switch (e.code) {
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case 'ArrowUp':
            keys.up = false;
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case 'Space':
            keys.space = false;
            break;
        case 'KeyP':
            keys.pause = false;
            break;
        case 'KeyM':
            keys.mute = false;
            break;
    }
}

export function initInput() {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
}

export function getKeys() {
    return keys;
}

export function consumeKeyPress(key) {
    const wasPressed = keysPressed[key];
    keysPressed[key] = false;
    return wasPressed;
}
```

**Step 2: Integrate input into game.js**

Modify `js/game.js` - add import at top:

```javascript
import { initInput, getKeys, consumeKeyPress } from './input.js';
```

Add after canvas setup, before game loop:

```javascript
// Initialize input
initInput();

// Test position
let testX = 80;
let testY = 150;
```

Replace the update function:

```javascript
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
```

Replace the render function:

```javascript
function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw test rectangle (will become player)
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(Math.floor(testX), Math.floor(testY), 8, 12);
}
```

**Step 3: Test in browser**

Open `index.html`. You should be able to:
- Move the gray rectangle with arrow keys
- Rectangle stays within screen bounds

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add keyboard input handling"
```

---

## Task 3: Player Module

**Files:**
- Create: `js/player.js`
- Modify: `js/game.js`

**Step 1: Create player module**

Create `js/player.js`:

```javascript
import { getKeys, consumeKeyPress } from './input.js';

// Atari-style colors
const COLORS = {
    body: '#C0C0C0',
    nose: '#CC4444',
    wing: '#888888'
};

// Player constants
const MOVE_SPEED = 0.08;
const MIN_SPEED = 0.02;
const MAX_SPEED = 0.1;
const SPEED_CHANGE = 0.0001;

export class Player {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.width = 8;
        this.height = 14;
        this.x = gameWidth / 2 - this.width / 2;
        this.y = gameHeight - 30;
        this.speed = 0.05; // Scroll speed
        this.fuel = 100;
        this.lives = 3;
        this.score = 0;
    }

    reset() {
        this.x = this.gameWidth / 2 - this.width / 2;
        this.y = this.gameHeight - 30;
        this.speed = 0.05;
        this.fuel = 100;
    }

    update(deltaTime) {
        const keys = getKeys();

        // Horizontal movement
        if (keys.left) {
            this.x -= MOVE_SPEED * deltaTime;
        }
        if (keys.right) {
            this.x += MOVE_SPEED * deltaTime;
        }

        // Speed control
        if (keys.up) {
            this.speed = Math.min(MAX_SPEED, this.speed + SPEED_CHANGE * deltaTime);
        }
        if (keys.down) {
            this.speed = Math.max(MIN_SPEED, this.speed - SPEED_CHANGE * deltaTime);
        }

        // Clamp horizontal position
        this.x = Math.max(0, Math.min(this.gameWidth - this.width, this.x));

        // Fuel consumption (faster = more fuel)
        this.fuel -= this.speed * deltaTime * 0.01;
        this.fuel = Math.max(0, this.fuel);
    }

    render(ctx) {
        const x = Math.floor(this.x);
        const y = Math.floor(this.y);

        // Main body
        ctx.fillStyle = COLORS.body;
        ctx.fillRect(x + 2, y + 4, 4, 10);

        // Wings
        ctx.fillStyle = COLORS.wing;
        ctx.fillRect(x, y + 6, 8, 3);

        // Nose
        ctx.fillStyle = COLORS.nose;
        ctx.fillRect(x + 3, y, 2, 5);

        // Tail
        ctx.fillStyle = COLORS.wing;
        ctx.fillRect(x + 2, y + 12, 4, 2);
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}
```

**Step 2: Update game.js to use Player**

Replace the contents of `js/game.js`:

```javascript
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
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- Blue river background strip
- Player jet with body, wings, nose, tail
- Fuel bar at bottom that slowly depletes
- Arrow keys move player, up/down changes scroll speed (fuel depletes faster when going fast)

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add player with movement and fuel"
```

---

## Task 4: Terrain Generation

**Files:**
- Create: `js/terrain.js`
- Modify: `js/game.js`

**Step 1: Create terrain module**

Create `js/terrain.js`:

```javascript
// Atari-style colors
const COLORS = {
    river: '#4444AA',
    bank: '#228822',
    bankDark: '#116611'
};

// Terrain segment
class TerrainSegment {
    constructor(y, leftBank, rightBank) {
        this.y = y;
        this.leftBank = leftBank;
        this.rightBank = rightBank;
    }
}

export class Terrain {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.segments = [];
        this.segmentHeight = 2;

        // River parameters
        this.riverCenter = gameWidth / 2;
        this.riverWidth = 80;
        this.targetCenter = gameWidth / 2;
        this.targetWidth = 80;

        // Distance traveled
        this.distance = 0;

        // Initialize terrain
        this.initialize();
    }

    initialize() {
        this.segments = [];
        this.riverCenter = this.gameWidth / 2;
        this.riverWidth = 80;
        this.targetCenter = this.gameWidth / 2;
        this.targetWidth = 80;
        this.distance = 0;

        // Fill screen with initial segments
        for (let y = this.gameHeight; y >= -this.segmentHeight; y -= this.segmentHeight) {
            this.addSegment(y);
        }
    }

    addSegment(y) {
        // Smoothly move toward target
        this.riverCenter += (this.targetCenter - this.riverCenter) * 0.02;
        this.riverWidth += (this.targetWidth - this.riverWidth) * 0.02;

        // Calculate bank positions
        const halfWidth = this.riverWidth / 2;
        const leftBank = this.riverCenter - halfWidth;
        const rightBank = this.riverCenter + halfWidth;

        this.segments.unshift(new TerrainSegment(y, leftBank, rightBank));

        // Occasionally change target
        if (Math.random() < 0.02) {
            this.targetCenter = 40 + Math.random() * (this.gameWidth - 80);
        }
        if (Math.random() < 0.02) {
            this.targetWidth = 50 + Math.random() * 60; // 50-110 width
        }
    }

    update(deltaTime, scrollSpeed) {
        const scrollAmount = scrollSpeed * deltaTime;
        this.distance += scrollAmount;

        // Move all segments down
        for (const segment of this.segments) {
            segment.y += scrollAmount;
        }

        // Remove segments that are off-screen
        while (this.segments.length > 0 &&
               this.segments[this.segments.length - 1].y > this.gameHeight + this.segmentHeight) {
            this.segments.pop();
        }

        // Add new segments at the top
        while (this.segments.length === 0 || this.segments[0].y > -this.segmentHeight) {
            const topY = this.segments.length > 0 ? this.segments[0].y - this.segmentHeight : 0;
            this.addSegment(topY);
        }
    }

    render(ctx) {
        // Draw each segment
        for (const segment of this.segments) {
            const y = Math.floor(segment.y);

            // Left bank
            ctx.fillStyle = COLORS.bank;
            ctx.fillRect(0, y, Math.floor(segment.leftBank), this.segmentHeight);

            // River
            ctx.fillStyle = COLORS.river;
            ctx.fillRect(
                Math.floor(segment.leftBank),
                y,
                Math.floor(segment.rightBank - segment.leftBank),
                this.segmentHeight
            );

            // Right bank
            ctx.fillStyle = COLORS.bank;
            ctx.fillRect(
                Math.floor(segment.rightBank),
                y,
                this.gameWidth - Math.floor(segment.rightBank),
                this.segmentHeight
            );
        }
    }

    // Check if a point is on land (for collision)
    isOnLand(x, y) {
        for (const segment of this.segments) {
            if (y >= segment.y && y < segment.y + this.segmentHeight) {
                return x < segment.leftBank || x > segment.rightBank;
            }
        }
        return false;
    }

    // Check if bounds overlap with land
    checkCollision(bounds) {
        const points = [
            { x: bounds.x + 2, y: bounds.y + 2 },
            { x: bounds.x + bounds.width - 2, y: bounds.y + 2 },
            { x: bounds.x + 2, y: bounds.y + bounds.height - 2 },
            { x: bounds.x + bounds.width - 2, y: bounds.y + bounds.height - 2 }
        ];

        for (const point of points) {
            if (this.isOnLand(point.x, point.y)) {
                return true;
            }
        }
        return false;
    }
}
```

**Step 2: Update game.js to use Terrain**

Add import at top of `js/game.js`:

```javascript
import { Terrain } from './terrain.js';
```

Add after player creation:

```javascript
const terrain = new Terrain(GAME_WIDTH, GAME_HEIGHT);
```

Update the update function:

```javascript
function update(deltaTime) {
    if (currentState === GameState.PLAYING) {
        player.update(deltaTime);
        terrain.update(deltaTime, player.speed);
    }
}
```

Update the render function:

```javascript
function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw terrain (river and banks)
    terrain.render(ctx);

    // Draw player
    player.render(ctx);

    // Draw fuel bar
    const fuelWidth = Math.floor(player.fuel * 0.6);
    ctx.fillStyle = player.fuel > 30 ? '#44AA44' : '#AA4444';
    ctx.fillRect(50, GAME_HEIGHT - 8, fuelWidth, 4);
}
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- River that scrolls when player moves
- River width and direction varies smoothly
- Green banks on either side
- Scrolling speed changes with up/down arrows

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add procedural terrain generation"
```

---

## Task 5: Collision Detection

**Files:**
- Create: `js/collision.js`
- Modify: `js/game.js`

**Step 1: Create collision module**

Create `js/collision.js`:

```javascript
// Axis-Aligned Bounding Box collision
export function checkAABB(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// Check if point is inside bounds
export function pointInBounds(x, y, bounds) {
    return (
        x >= bounds.x &&
        x <= bounds.x + bounds.width &&
        y >= bounds.y &&
        y <= bounds.y + bounds.height
    );
}
```

**Step 2: Add collision checking to game.js**

Add import:

```javascript
import { checkAABB } from './collision.js';
```

Add game state tracking after player/terrain creation:

```javascript
let isPlayerDead = false;
let deathTimer = 0;
const DEATH_DELAY = 1500; // ms before respawn
```

Update the update function:

```javascript
function update(deltaTime) {
    if (currentState === GameState.PLAYING) {
        if (isPlayerDead) {
            deathTimer -= deltaTime;
            if (deathTimer <= 0) {
                isPlayerDead = false;
                player.lives--;
                if (player.lives <= 0) {
                    currentState = GameState.GAME_OVER;
                } else {
                    player.reset();
                    terrain.initialize();
                }
            }
            return;
        }

        player.update(deltaTime);
        terrain.update(deltaTime, player.speed);

        // Check terrain collision
        if (terrain.checkCollision(player.getBounds())) {
            isPlayerDead = true;
            deathTimer = DEATH_DELAY;
        }

        // Check fuel
        if (player.fuel <= 0) {
            isPlayerDead = true;
            deathTimer = DEATH_DELAY;
        }
    }
}
```

Update render to show death state:

```javascript
function render() {
    // Clear screen with black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw terrain (river and banks)
    terrain.render(ctx);

    // Draw player (flash when dead)
    if (!isPlayerDead || Math.floor(deathTimer / 100) % 2 === 0) {
        player.render(ctx);
    }

    // Draw HUD
    renderHUD();
}

function renderHUD() {
    // Fuel bar background
    ctx.fillStyle = '#333333';
    ctx.fillRect(10, GAME_HEIGHT - 10, 62, 6);

    // Fuel bar
    const fuelWidth = Math.floor(player.fuel * 0.6);
    if (player.fuel > 50) {
        ctx.fillStyle = '#44AA44';
    } else if (player.fuel > 25) {
        ctx.fillStyle = '#AAAA44';
    } else {
        ctx.fillStyle = '#AA4444';
    }
    ctx.fillRect(11, GAME_HEIGHT - 9, fuelWidth, 4);

    // Score
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '8px monospace';
    ctx.fillText(String(Math.floor(player.score)).padStart(6, '0'), 5, 10);

    // Lives
    for (let i = 0; i < player.lives; i++) {
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(GAME_WIDTH - 12 - (i * 10), 4, 4, 6);
        ctx.fillRect(GAME_WIDTH - 14 - (i * 10), 6, 8, 2);
    }
}
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- Player flashes and respawns when hitting banks
- Lives counter decreases on death
- Fuel bar changes color as it depletes
- Game continues after death with lives remaining

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add collision detection and death handling"
```

---

## Task 6: Bullets and Shooting

**Files:**
- Create: `js/bullets.js`
- Modify: `js/game.js`

**Step 1: Create bullets module**

Create `js/bullets.js`:

```javascript
const BULLET_SPEED = 0.3;
const BULLET_WIDTH = 2;
const BULLET_HEIGHT = 6;
const FIRE_COOLDOWN = 150; // ms between shots

export class BulletManager {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.bullets = [];
        this.lastFireTime = 0;
    }

    fire(x, y, currentTime) {
        if (currentTime - this.lastFireTime < FIRE_COOLDOWN) {
            return false;
        }

        this.bullets.push({
            x: x - BULLET_WIDTH / 2,
            y: y,
            width: BULLET_WIDTH,
            height: BULLET_HEIGHT
        });

        this.lastFireTime = currentTime;
        return true;
    }

    update(deltaTime, scrollSpeed) {
        // Move bullets up (and account for scroll)
        for (const bullet of this.bullets) {
            bullet.y -= BULLET_SPEED * deltaTime;
            bullet.y += scrollSpeed * deltaTime; // Counter scroll
        }

        // Remove off-screen bullets
        this.bullets = this.bullets.filter(b => b.y + b.height > 0);
    }

    render(ctx) {
        ctx.fillStyle = '#FFFFFF';
        for (const bullet of this.bullets) {
            ctx.fillRect(
                Math.floor(bullet.x),
                Math.floor(bullet.y),
                BULLET_WIDTH,
                BULLET_HEIGHT
            );
        }
    }

    getBullets() {
        return this.bullets;
    }

    removeBullet(bullet) {
        const index = this.bullets.indexOf(bullet);
        if (index > -1) {
            this.bullets.splice(index, 1);
        }
    }

    clear() {
        this.bullets = [];
    }
}
```

**Step 2: Integrate bullets into game.js**

Add import:

```javascript
import { BulletManager } from './bullets.js';
```

Add after terrain creation:

```javascript
const bullets = new BulletManager(GAME_WIDTH, GAME_HEIGHT);
let gameTime = 0;
```

Update the update function - add after player.update():

```javascript
        // Handle shooting
        if (consumeKeyPress('space')) {
            const playerBounds = player.getBounds();
            bullets.fire(
                playerBounds.x + playerBounds.width / 2,
                playerBounds.y,
                gameTime
            );
        }

        bullets.update(deltaTime, player.speed);
        gameTime += deltaTime;
```

Also add bullets.clear() after player.reset() in the death handling:

```javascript
                    player.reset();
                    terrain.initialize();
                    bullets.clear();
```

Update render - add after terrain.render():

```javascript
    // Draw bullets
    bullets.render(ctx);
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- Spacebar fires white bullets upward
- Bullets have a cooldown between shots
- Bullets are removed when off-screen
- Bullets cleared on player death

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add shooting mechanics"
```

---

## Task 7: Enemies

**Files:**
- Create: `js/enemies.js`
- Modify: `js/game.js`

**Step 1: Create enemies module**

Create `js/enemies.js`:

```javascript
const COLORS = {
    helicopter: '#AA44AA',
    helicopterBlade: '#CC66CC',
    jet: '#AAAAAA',
    jetNose: '#AA4444',
    ship: '#666666',
    shipDeck: '#888888',
    tank: '#668844',
    tankTurret: '#556633'
};

class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.dead = false;

        switch (type) {
            case 'helicopter':
                this.width = 12;
                this.height = 8;
                this.speed = 0.02;
                this.points = 60;
                this.wobblePhase = Math.random() * Math.PI * 2;
                break;
            case 'jet':
                this.width = 8;
                this.height = 12;
                this.speed = 0.08;
                this.points = 100;
                break;
            case 'ship':
                this.width = 16;
                this.height = 8;
                this.speed = 0.01;
                this.points = 30;
                this.direction = Math.random() > 0.5 ? 1 : -1;
                break;
            case 'tank':
                this.width = 10;
                this.height = 8;
                this.speed = 0;
                this.points = 50;
                break;
        }
    }

    update(deltaTime, gameTime) {
        switch (this.type) {
            case 'helicopter':
                // Wobble side to side
                this.wobblePhase += 0.003 * deltaTime;
                this.x += Math.sin(this.wobblePhase) * 0.02 * deltaTime;
                break;
            case 'ship':
                this.x += this.direction * this.speed * deltaTime;
                break;
        }
    }

    render(ctx, gameTime) {
        const x = Math.floor(this.x);
        const y = Math.floor(this.y);

        switch (this.type) {
            case 'helicopter':
                // Body
                ctx.fillStyle = COLORS.helicopter;
                ctx.fillRect(x + 2, y + 2, 8, 5);
                // Blade (animated)
                ctx.fillStyle = COLORS.helicopterBlade;
                if (Math.floor(gameTime / 100) % 2 === 0) {
                    ctx.fillRect(x, y, 12, 2);
                } else {
                    ctx.fillRect(x + 4, y, 4, 2);
                }
                // Tail
                ctx.fillRect(x + 9, y + 3, 3, 2);
                break;

            case 'jet':
                // Body
                ctx.fillStyle = COLORS.jet;
                ctx.fillRect(x + 2, y + 4, 4, 8);
                // Wings
                ctx.fillRect(x, y + 6, 8, 3);
                // Nose
                ctx.fillStyle = COLORS.jetNose;
                ctx.fillRect(x + 3, y, 2, 5);
                break;

            case 'ship':
                // Hull
                ctx.fillStyle = COLORS.ship;
                ctx.fillRect(x + 2, y + 3, 12, 5);
                // Deck
                ctx.fillStyle = COLORS.shipDeck;
                ctx.fillRect(x + 4, y + 1, 8, 3);
                // Bow
                ctx.fillRect(x, y + 4, 3, 3);
                ctx.fillRect(x + 13, y + 4, 3, 3);
                break;

            case 'tank':
                // Body
                ctx.fillStyle = COLORS.tank;
                ctx.fillRect(x, y + 3, 10, 5);
                // Turret
                ctx.fillStyle = COLORS.tankTurret;
                ctx.fillRect(x + 3, y + 1, 4, 4);
                // Barrel
                ctx.fillRect(x + 4, y - 1, 2, 3);
                break;
        }
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

export class EnemyManager {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.enemies = [];
        this.spawnTimer = 0;
        this.spawnInterval = 2000; // ms between spawns
    }

    update(deltaTime, scrollSpeed, gameTime, terrain) {
        // Move enemies with scroll
        for (const enemy of this.enemies) {
            enemy.y += scrollSpeed * deltaTime;
            enemy.update(deltaTime, gameTime);
        }

        // Remove off-screen enemies
        this.enemies = this.enemies.filter(e =>
            e.y < this.gameHeight + 20 && e.y > -20 && !e.dead
        );

        // Spawn new enemies
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnEnemy(terrain);
        }
    }

    spawnEnemy(terrain) {
        // Find a segment near the top to know river bounds
        const topSegment = terrain.segments.find(s => s.y < 20 && s.y > -10);
        if (!topSegment) return;

        const riverLeft = topSegment.leftBank;
        const riverRight = topSegment.rightBank;
        const riverCenter = (riverLeft + riverRight) / 2;
        const riverWidth = riverRight - riverLeft;

        // Random enemy type
        const rand = Math.random();
        let type, x;

        if (rand < 0.3) {
            // Helicopter - over river
            type = 'helicopter';
            x = riverLeft + 10 + Math.random() * (riverWidth - 30);
        } else if (rand < 0.5) {
            // Jet - over river
            type = 'jet';
            x = riverLeft + 10 + Math.random() * (riverWidth - 20);
        } else if (rand < 0.7) {
            // Ship - in river
            type = 'ship';
            x = riverLeft + 5 + Math.random() * (riverWidth - 25);
        } else {
            // Tank - on bank
            type = 'tank';
            if (Math.random() > 0.5) {
                x = riverLeft - 15;
            } else {
                x = riverRight + 5;
            }
        }

        this.enemies.push(new Enemy(x, -15, type));
    }

    render(ctx, gameTime) {
        for (const enemy of this.enemies) {
            enemy.render(ctx, gameTime);
        }
    }

    getEnemies() {
        return this.enemies;
    }

    removeEnemy(enemy) {
        enemy.dead = true;
    }

    clear() {
        this.enemies = [];
        this.spawnTimer = 0;
    }
}
```

**Step 2: Integrate enemies into game.js**

Add import:

```javascript
import { EnemyManager } from './enemies.js';
```

Add after bullets creation:

```javascript
const enemies = new EnemyManager(GAME_WIDTH, GAME_HEIGHT);
```

Update the update function - add after bullets.update():

```javascript
        // Update enemies
        enemies.update(deltaTime, player.speed, gameTime, terrain);

        // Check bullet-enemy collisions
        for (const bullet of bullets.getBullets()) {
            for (const enemy of enemies.getEnemies()) {
                if (checkAABB(bullet, enemy.getBounds())) {
                    bullets.removeBullet(bullet);
                    enemies.removeEnemy(enemy);
                    player.score += enemy.points;
                    break;
                }
            }
        }

        // Check player-enemy collisions
        const playerBounds = player.getBounds();
        for (const enemy of enemies.getEnemies()) {
            if (checkAABB(playerBounds, enemy.getBounds())) {
                isPlayerDead = true;
                deathTimer = DEATH_DELAY;
                break;
            }
        }
```

Add enemies.clear() after bullets.clear() in death handling.

Update render - add after bullets.render():

```javascript
    // Draw enemies
    enemies.render(ctx, gameTime);
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- Enemies spawning and scrolling down
- Helicopters wobble, ships move sideways
- Shooting enemies destroys them and adds score
- Hitting enemies kills player

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add enemies with different types"
```

---

## Task 8: Fuel Depots

**Files:**
- Modify: `js/enemies.js`
- Modify: `js/game.js`

**Step 1: Add fuel depot to enemies.js**

Add to COLORS object:

```javascript
    fuelDepot: '#CC4444',
    fuelLabel: '#FFFFFF'
```

Add new case in Enemy constructor:

```javascript
            case 'fuel':
                this.width = 16;
                this.height = 10;
                this.speed = 0;
                this.points = -200; // Negative - lose points for destroying
                break;
```

Add render case for fuel depot:

```javascript
            case 'fuel':
                // Base
                ctx.fillStyle = COLORS.fuelDepot;
                ctx.fillRect(x, y + 2, 16, 8);
                // Top
                ctx.fillRect(x + 2, y, 12, 3);
                // F label
                ctx.fillStyle = COLORS.fuelLabel;
                ctx.fillRect(x + 6, y + 3, 1, 5);
                ctx.fillRect(x + 7, y + 3, 3, 1);
                ctx.fillRect(x + 7, y + 5, 2, 1);
                break;
```

Modify spawnEnemy in EnemyManager - add fuel depot spawning:

```javascript
    spawnEnemy(terrain) {
        // Find a segment near the top to know river bounds
        const topSegment = terrain.segments.find(s => s.y < 20 && s.y > -10);
        if (!topSegment) return;

        const riverLeft = topSegment.leftBank;
        const riverRight = topSegment.rightBank;
        const riverWidth = riverRight - riverLeft;

        // Random enemy type (including fuel depot)
        const rand = Math.random();
        let type, x;

        if (rand < 0.15) {
            // Fuel depot - in river
            type = 'fuel';
            x = riverLeft + 10 + Math.random() * (riverWidth - 36);
        } else if (rand < 0.35) {
            // Helicopter - over river
            type = 'helicopter';
            x = riverLeft + 10 + Math.random() * (riverWidth - 30);
        } else if (rand < 0.5) {
            // Jet - over river
            type = 'jet';
            x = riverLeft + 10 + Math.random() * (riverWidth - 20);
        } else if (rand < 0.7) {
            // Ship - in river
            type = 'ship';
            x = riverLeft + 5 + Math.random() * (riverWidth - 25);
        } else {
            // Tank - on bank
            type = 'tank';
            if (Math.random() > 0.5) {
                x = riverLeft - 15;
            } else {
                x = riverRight + 5;
            }
        }

        this.enemies.push(new Enemy(x, -15, type));
    }
```

**Step 2: Handle fuel pickup in game.js**

Modify the player-enemy collision check:

```javascript
        // Check player-enemy collisions
        const playerBounds = player.getBounds();
        for (const enemy of enemies.getEnemies()) {
            if (checkAABB(playerBounds, enemy.getBounds())) {
                if (enemy.type === 'fuel') {
                    // Collect fuel
                    player.fuel = Math.min(100, player.fuel + 30);
                    player.score += 80; // Bonus for not shooting it
                    enemies.removeEnemy(enemy);
                } else {
                    // Hit by enemy
                    isPlayerDead = true;
                    deathTimer = DEATH_DELAY;
                    break;
                }
            }
        }
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- Red fuel depots spawn in the river
- Flying over them refills fuel and gives bonus points
- Shooting them destroys them but costs points

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add fuel depots"
```

---

## Task 9: Bridges

**Files:**
- Modify: `js/terrain.js`
- Modify: `js/game.js`

**Step 1: Add bridges to terrain.js**

Add to top of terrain.js:

```javascript
const BRIDGE_COLOR = '#888888';
const BRIDGE_DETAIL = '#666666';

class Bridge {
    constructor(y, leftX, rightX) {
        this.y = y;
        this.leftX = leftX;
        this.rightX = rightX;
        this.height = 8;
        this.destroyed = false;
        this.health = 3; // Takes 3 hits to destroy
    }

    getBounds() {
        return {
            x: this.leftX,
            y: this.y,
            width: this.rightX - this.leftX,
            height: this.height
        };
    }

    render(ctx) {
        if (this.destroyed) return;

        const x = Math.floor(this.leftX);
        const y = Math.floor(this.y);
        const width = Math.floor(this.rightX - this.leftX);

        // Main bridge
        ctx.fillStyle = BRIDGE_COLOR;
        ctx.fillRect(x, y, width, this.height);

        // Details
        ctx.fillStyle = BRIDGE_DETAIL;
        ctx.fillRect(x, y + 2, width, 1);
        ctx.fillRect(x, y + 5, width, 1);

        // Supports
        ctx.fillRect(x + 2, y, 2, this.height);
        ctx.fillRect(x + width - 4, y, 2, this.height);
    }
}
```

Add bridge management to Terrain class:

```javascript
export class Terrain {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.segments = [];
        this.bridges = [];
        this.segmentHeight = 2;

        // River parameters
        this.riverCenter = gameWidth / 2;
        this.riverWidth = 80;
        this.targetCenter = gameWidth / 2;
        this.targetWidth = 80;

        // Distance traveled
        this.distance = 0;
        this.lastBridgeDistance = 0;
        this.bridgeInterval = 300; // Distance between bridges

        // Initialize terrain
        this.initialize();
    }

    initialize() {
        this.segments = [];
        this.bridges = [];
        this.riverCenter = this.gameWidth / 2;
        this.riverWidth = 80;
        this.targetCenter = this.gameWidth / 2;
        this.targetWidth = 80;
        this.distance = 0;
        this.lastBridgeDistance = 0;

        // Fill screen with initial segments
        for (let y = this.gameHeight; y >= -this.segmentHeight; y -= this.segmentHeight) {
            this.addSegment(y);
        }
    }
```

Update the update method to handle bridges:

```javascript
    update(deltaTime, scrollSpeed) {
        const scrollAmount = scrollSpeed * deltaTime;
        this.distance += scrollAmount;

        // Move all segments down
        for (const segment of this.segments) {
            segment.y += scrollAmount;
        }

        // Move bridges down
        for (const bridge of this.bridges) {
            bridge.y += scrollAmount;
        }

        // Remove segments that are off-screen
        while (this.segments.length > 0 &&
               this.segments[this.segments.length - 1].y > this.gameHeight + this.segmentHeight) {
            this.segments.pop();
        }

        // Remove bridges that are off-screen
        this.bridges = this.bridges.filter(b => b.y < this.gameHeight + 20);

        // Add new segments at the top
        while (this.segments.length === 0 || this.segments[0].y > -this.segmentHeight) {
            const topY = this.segments.length > 0 ? this.segments[0].y - this.segmentHeight : 0;
            this.addSegment(topY);
        }

        // Spawn bridges
        if (this.distance - this.lastBridgeDistance >= this.bridgeInterval) {
            this.lastBridgeDistance = this.distance;
            const topSegment = this.segments[0];
            if (topSegment) {
                this.bridges.push(new Bridge(
                    -10,
                    topSegment.leftBank,
                    topSegment.rightBank
                ));
            }
        }
    }
```

Add bridge rendering and collision:

```javascript
    render(ctx) {
        // Draw each segment
        for (const segment of this.segments) {
            const y = Math.floor(segment.y);

            // Left bank
            ctx.fillStyle = COLORS.bank;
            ctx.fillRect(0, y, Math.floor(segment.leftBank), this.segmentHeight);

            // River
            ctx.fillStyle = COLORS.river;
            ctx.fillRect(
                Math.floor(segment.leftBank),
                y,
                Math.floor(segment.rightBank - segment.leftBank),
                this.segmentHeight
            );

            // Right bank
            ctx.fillStyle = COLORS.bank;
            ctx.fillRect(
                Math.floor(segment.rightBank),
                y,
                this.gameWidth - Math.floor(segment.rightBank),
                this.segmentHeight
            );
        }

        // Draw bridges
        for (const bridge of this.bridges) {
            bridge.render(ctx);
        }
    }

    getBridges() {
        return this.bridges;
    }

    damageBridge(bridge) {
        bridge.health--;
        if (bridge.health <= 0) {
            bridge.destroyed = true;
        }
    }
```

**Step 2: Add bridge collision in game.js**

Add after bullet-enemy collision check:

```javascript
        // Check bullet-bridge collisions
        for (const bullet of bullets.getBullets()) {
            for (const bridge of terrain.getBridges()) {
                if (!bridge.destroyed && checkAABB(bullet, bridge.getBounds())) {
                    bullets.removeBullet(bullet);
                    terrain.damageBridge(bridge);
                    if (bridge.destroyed) {
                        player.score += 500;
                    }
                    break;
                }
            }
        }

        // Check player-bridge collisions
        for (const bridge of terrain.getBridges()) {
            if (!bridge.destroyed && checkAABB(playerBounds, bridge.getBounds())) {
                isPlayerDead = true;
                deathTimer = DEATH_DELAY;
                break;
            }
        }
```

**Step 3: Test in browser**

Open `index.html`. You should see:
- Bridges spanning the river at regular intervals
- Bridges take 3 hits to destroy
- Hitting an undestroyed bridge kills the player
- Destroying bridges gives 500 points

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add destructible bridges"
```

---

## Task 10: Audio System

**Files:**
- Create: `js/audio.js`
- Modify: `js/game.js`

**Step 1: Create audio module**

Create `js/audio.js`:

```javascript
let audioContext = null;
let isMuted = false;

export function initAudio() {
    // Create audio context on first user interaction
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
}

export function toggleMute() {
    isMuted = !isMuted;
    return isMuted;
}

export function isSoundMuted() {
    return isMuted;
}

function playTone(frequency, duration, type = 'square', volume = 0.3) {
    if (!audioContext || isMuted) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playNoise(duration, volume = 0.3) {
    if (!audioContext || isMuted) return;

    const bufferSize = audioContext.sampleRate * duration;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = audioContext.createBufferSource();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    noise.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, audioContext.currentTime);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);

    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    noise.start(audioContext.currentTime);
    noise.stop(audioContext.currentTime + duration);
}

export function playShoot() {
    if (!audioContext) initAudio();
    playNoise(0.05, 0.2);
    playTone(800, 0.05, 'square', 0.1);
}

export function playExplosion() {
    if (!audioContext) initAudio();
    playNoise(0.2, 0.4);
    playTone(100, 0.15, 'sawtooth', 0.2);
}

export function playFuelPickup() {
    if (!audioContext) initAudio();
    // Rising tone
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.type = 'square';
    osc.frequency.setValueAtTime(400, audioContext.currentTime);
    osc.frequency.linearRampToValueAtTime(800, audioContext.currentTime + 0.15);

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.2);
}

export function playDeath() {
    if (!audioContext) initAudio();
    // Descending tone
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, audioContext.currentTime);
    osc.frequency.linearRampToValueAtTime(100, audioContext.currentTime + 0.4);

    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.5);

    // Add noise
    playNoise(0.3, 0.3);
}
```

**Step 2: Integrate audio into game.js**

Add import:

```javascript
import { initAudio, toggleMute, isSoundMuted, playShoot, playExplosion, playFuelPickup, playDeath } from './audio.js';
```

Add sound effects throughout the update function:

After shooting (when bullets.fire returns true):

```javascript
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
```

After destroying enemy:

```javascript
                if (checkAABB(bullet, enemy.getBounds())) {
                    bullets.removeBullet(bullet);
                    enemies.removeEnemy(enemy);
                    player.score += enemy.points;
                    playExplosion();
                    break;
                }
```

After destroying bridge:

```javascript
                    if (bridge.destroyed) {
                        player.score += 500;
                        playExplosion();
                    }
```

After collecting fuel:

```javascript
                if (enemy.type === 'fuel') {
                    player.fuel = Math.min(100, player.fuel + 30);
                    player.score += 80;
                    enemies.removeEnemy(enemy);
                    playFuelPickup();
                }
```

When player dies:

```javascript
                    isPlayerDead = true;
                    deathTimer = DEATH_DELAY;
                    playDeath();
```

Add mute toggle handling:

```javascript
        // Handle mute toggle
        if (consumeKeyPress('mute')) {
            toggleMute();
        }
```

Add mute indicator to HUD:

```javascript
    // Mute indicator
    if (isSoundMuted()) {
        ctx.fillStyle = '#666666';
        ctx.fillRect(GAME_WIDTH - 10, GAME_HEIGHT - 10, 6, 6);
    }
```

**Step 3: Test in browser**

Open `index.html`. You should hear:
- Short noise when shooting
- Explosion when destroying enemies/bridges
- Rising tone when collecting fuel
- Descending tone + noise on death
- M key toggles mute

**Step 4: Commit**

```bash
git add .
git commit -m "feat: add synthesized sound effects"
```

---

## Task 11: Game States and Title Screen

**Files:**
- Modify: `js/game.js`

**Step 1: Add title screen and game state handling**

Add high score tracking after game state variables:

```javascript
let highScore = 0;
```

Add pause toggle in update function (at the start, before other state checks):

```javascript
function update(deltaTime) {
    // Handle pause toggle
    if (consumeKeyPress('pause') && currentState === GameState.PLAYING) {
        currentState = GameState.PAUSED;
        return;
    }
    if (consumeKeyPress('pause') && currentState === GameState.PAUSED) {
        currentState = GameState.PLAYING;
        return;
    }

    // Handle start game
    if (consumeKeyPress('space') && currentState === GameState.TITLE) {
        initAudio();
        currentState = GameState.PLAYING;
        resetGame();
        return;
    }

    // Handle restart
    if (consumeKeyPress('space') && currentState === GameState.GAME_OVER) {
        currentState = GameState.PLAYING;
        resetGame();
        return;
    }

    if (currentState !== GameState.PLAYING) {
        return;
    }

    // ... rest of update logic
```

Add resetGame function:

```javascript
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
```

Update the death handling to set game over and update high score:

```javascript
                if (player.lives <= 0) {
                    currentState = GameState.GAME_OVER;
                    if (player.score > highScore) {
                        highScore = player.score;
                    }
                }
```

Update render to show different screens:

```javascript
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

    // Draw pause overlay
    if (currentState === GameState.PAUSED) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '8px monospace';
        ctx.fillText('PAUSED', 60, 96);
    }
}

function renderTitleScreen() {
    // Draw sample river background
    ctx.fillStyle = '#228822';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = '#4444AA';
    ctx.fillRect(40, 0, 80, GAME_HEIGHT);

    // Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('RIVER RAID', 40, 60);

    // Instructions
    ctx.font = '6px monospace';
    ctx.fillText('ARROWS: MOVE', 45, 100);
    ctx.fillText('SPACE: FIRE', 48, 112);
    ctx.fillText('P: PAUSE  M: MUTE', 35, 124);

    // Start prompt (blinking)
    if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillText('PRESS SPACE', 48, 150);
    }

    // High score
    if (highScore > 0) {
        ctx.fillText('HIGH: ' + highScore, 55, 175);
    }
}

function renderGameOverScreen() {
    // Draw darkened game background
    terrain.render(ctx);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Game over text
    ctx.fillStyle = '#FF4444';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('GAME OVER', 45, 70);

    // Score
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '8px monospace';
    ctx.fillText('SCORE: ' + player.score, 50, 95);

    // High score
    if (player.score >= highScore) {
        ctx.fillStyle = '#FFFF44';
        ctx.fillText('NEW HIGH SCORE!', 35, 115);
    } else {
        ctx.fillText('HIGH: ' + highScore, 55, 115);
    }

    // Restart prompt
    if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('PRESS SPACE', 48, 145);
    }
}
```

Set initial state to TITLE:

```javascript
let currentState = GameState.TITLE;
```

**Step 2: Test in browser**

Open `index.html`. You should see:
- Title screen with instructions
- Press space to start game
- P pauses the game
- Game over screen when all lives lost
- High score tracking
- Press space to restart

**Step 3: Commit**

```bash
git add .
git commit -m "feat: add title screen, pause, and game over states"
```

---

## Task 12: Polish and Final Touches

**Files:**
- Modify: `js/game.js`
- Modify: `js/terrain.js`

**Step 1: Add score incrementing based on distance**

In game.js update function, add after terrain.update():

```javascript
        // Add score based on distance traveled
        player.score += player.speed * deltaTime * 0.5;
```

**Step 2: Increase difficulty over time**

In enemies.js, modify EnemyManager update to decrease spawn interval:

```javascript
    update(deltaTime, scrollSpeed, gameTime, terrain) {
        // Move enemies with scroll
        for (const enemy of this.enemies) {
            enemy.y += scrollSpeed * deltaTime;
            enemy.update(deltaTime, gameTime);
        }

        // Remove off-screen enemies
        this.enemies = this.enemies.filter(e =>
            e.y < this.gameHeight + 20 && e.y > -20 && !e.dead
        );

        // Spawn new enemies (faster over time)
        this.spawnTimer += deltaTime;
        const adjustedInterval = Math.max(500, this.spawnInterval - gameTime * 0.01);
        if (this.spawnTimer >= adjustedInterval) {
            this.spawnTimer = 0;
            this.spawnEnemy(terrain);
        }
    }
```

**Step 3: Add more visual polish to terrain**

In terrain.js, add slight color variation to banks:

```javascript
    render(ctx) {
        // Draw each segment
        for (let i = 0; i < this.segments.length; i++) {
            const segment = this.segments[i];
            const y = Math.floor(segment.y);

            // Alternate bank colors slightly for texture
            const bankColor = i % 4 < 2 ? COLORS.bank : COLORS.bankDark;

            // Left bank
            ctx.fillStyle = bankColor;
            ctx.fillRect(0, y, Math.floor(segment.leftBank), this.segmentHeight);

            // River
            ctx.fillStyle = COLORS.river;
            ctx.fillRect(
                Math.floor(segment.leftBank),
                y,
                Math.floor(segment.rightBank - segment.leftBank),
                this.segmentHeight
            );

            // Right bank
            ctx.fillStyle = bankColor;
            ctx.fillRect(
                Math.floor(segment.rightBank),
                y,
                this.gameWidth - Math.floor(segment.rightBank),
                this.segmentHeight
            );
        }

        // Draw bridges
        for (const bridge of this.bridges) {
            bridge.render(ctx);
        }
    }
```

**Step 4: Test everything**

Open `index.html` and verify:
- Score increases while flying
- Enemies spawn more frequently over time
- Banks have subtle texture
- All game mechanics work together

**Step 5: Final commit**

```bash
git add .
git commit -m "feat: add polish - scoring, difficulty scaling, visual improvements"
```

---

## Summary

The River Raid recreation is complete with:

- Faithful Atari 2600 visual style (160x192, rectangles only)
- Responsive scaling with pixelated rendering
- Procedurally generated river terrain
- Player jet with fuel management
- Multiple enemy types (helicopter, jet, ship, tank)
- Destructible bridges
- Fuel depots for refueling
- Synthesized retro sound effects
- Title screen, pause, and game over states
- Score and high score tracking
- Progressive difficulty

Ready to deploy to dylan.blog!
