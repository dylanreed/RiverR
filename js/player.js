import { getKeys, consumeKeyPress } from './input.js';

// Atari-style colors
const COLORS = {
    body: '#C0C0C0',
    nose: '#CC4444',
    wing: '#888888'
};

// Player constants (2x scale)
const MOVE_SPEED = 0.16;
const MIN_SPEED = 0.04;
const MAX_SPEED = 0.2;
const SPEED_CHANGE = 0.0002;

export class Player {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.width = 16;
        this.height = 28;
        this.x = gameWidth / 2 - this.width / 2;
        this.y = gameHeight - 60;
        this.speed = 0.1; // Scroll speed
        this.fuel = 100;
        this.lives = 3;
        this.score = 0;
    }

    reset() {
        this.x = this.gameWidth / 2 - this.width / 2;
        this.y = this.gameHeight - 60;
        this.speed = 0.1;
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

        // Main body (2x scale)
        ctx.fillStyle = COLORS.body;
        ctx.fillRect(x + 4, y + 8, 8, 20);

        // Wings
        ctx.fillStyle = COLORS.wing;
        ctx.fillRect(x, y + 12, 16, 6);

        // Nose
        ctx.fillStyle = COLORS.nose;
        ctx.fillRect(x + 6, y, 4, 10);

        // Tail
        ctx.fillStyle = COLORS.wing;
        ctx.fillRect(x + 4, y + 24, 8, 4);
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
