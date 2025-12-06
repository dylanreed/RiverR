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
