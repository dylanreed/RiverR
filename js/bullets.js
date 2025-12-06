// 2x scale
const BULLET_SPEED = 0.6;
const BULLET_WIDTH = 4;
const BULLET_HEIGHT = 12;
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
