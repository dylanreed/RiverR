import { getKeys, consumeKeyPress } from './input.js';

// Original River Raid player jet - yellow/gold color scheme
const COLORS = {
    body: '#FFDD00',       // Bright yellow main body
    nose: '#FFFFFF',       // White nose cone
    wing: '#DDAA00',       // Slightly darker gold wings
    outline: '#AA8800'     // Dark gold for depth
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

        // Fuel consumption - burns faster at higher speeds!
        // Base consumption + speed bonus makes fuel management critical
        const baseBurn = 0.008;
        const speedBurn = this.speed * 0.015;
        this.fuel -= (baseBurn + speedBurn) * deltaTime;
        this.fuel = Math.max(0, this.fuel);
    }

    render(ctx) {
        const x = Math.floor(this.x);
        const y = Math.floor(this.y);

        // River Raid style jet - triangular/arrow shape
        // Main fuselage (center body)
        ctx.fillStyle = COLORS.body;
        ctx.fillRect(x + 6, y + 4, 4, 20);

        // Wings - swept back style
        ctx.fillStyle = COLORS.wing;
        ctx.fillRect(x, y + 14, 16, 4);
        ctx.fillRect(x + 2, y + 12, 12, 2);

        // Nose cone - pointed
        ctx.fillStyle = COLORS.nose;
        ctx.fillRect(x + 6, y, 4, 6);
        ctx.fillRect(x + 7, y - 2, 2, 4);

        // Tail fins
        ctx.fillStyle = COLORS.wing;
        ctx.fillRect(x + 4, y + 22, 2, 4);
        ctx.fillRect(x + 10, y + 22, 2, 4);

        // Engine/exhaust
        ctx.fillStyle = COLORS.outline;
        ctx.fillRect(x + 6, y + 24, 4, 4);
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
