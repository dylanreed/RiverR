const COLORS = {
    helicopter: '#AA44AA',
    helicopterBlade: '#CC66CC',
    jet: '#AAAAAA',
    jetNose: '#AA4444',
    ship: '#666666',
    shipDeck: '#888888',
    tank: '#668844',
    tankTurret: '#556633',
    fuelDepot: '#CC4444',
    fuelLabel: '#FFFFFF'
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
            case 'fuel':
                this.width = 16;
                this.height = 10;
                this.speed = 0;
                this.points = -200; // Negative - lose points for destroying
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

        // Spawn new enemies (faster over time)
        this.spawnTimer += deltaTime;
        const adjustedInterval = Math.max(500, this.spawnInterval - gameTime * 0.01);
        if (this.spawnTimer >= adjustedInterval) {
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
