// Original River Raid color scheme
const COLORS = {
    helicopter: '#00AA00',     // Green helicopter
    helicopterBlade: '#00DD00',
    jet: '#FFFF00',            // Yellow enemy jet
    jetNose: '#FF8800',
    ship: '#8888FF',           // Blue/purple ship
    shipDeck: '#AAAAFF',
    tank: '#00AA00',           // Green tank
    tankTurret: '#008800',
    fuelDepot: '#FF4444',      // Red/orange fuel depot
    fuelLabel: '#FFFFFF'
};

// 2x scale enemy class
class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.dead = false;

        switch (type) {
            case 'helicopter':
                this.width = 24;
                this.height = 16;
                this.speed = 0.04;
                this.points = 60;
                this.wobblePhase = Math.random() * Math.PI * 2;
                break;
            case 'jet':
                this.width = 16;
                this.height = 24;
                this.speed = 0.16;
                this.points = 100;
                break;
            case 'ship':
                this.width = 32;
                this.height = 16;
                this.speed = 0.02;
                this.points = 30;
                this.direction = Math.random() > 0.5 ? 1 : -1;
                break;
            case 'tank':
                this.width = 20;
                this.height = 16;
                this.speed = 0;
                this.points = 50;
                break;
            case 'fuel':
                this.width = 32;
                this.height = 20;
                this.speed = 0;
                this.points = -200;
                break;
        }
    }

    update(deltaTime, gameTime) {
        switch (this.type) {
            case 'helicopter':
                this.wobblePhase += 0.003 * deltaTime;
                this.x += Math.sin(this.wobblePhase) * 0.04 * deltaTime;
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
                // Body (2x)
                ctx.fillStyle = COLORS.helicopter;
                ctx.fillRect(x + 4, y + 4, 16, 10);
                // Blade (animated)
                ctx.fillStyle = COLORS.helicopterBlade;
                if (Math.floor(gameTime / 100) % 2 === 0) {
                    ctx.fillRect(x, y, 24, 4);
                } else {
                    ctx.fillRect(x + 8, y, 8, 4);
                }
                // Tail
                ctx.fillRect(x + 18, y + 6, 6, 4);
                break;

            case 'jet':
                // Body (2x)
                ctx.fillStyle = COLORS.jet;
                ctx.fillRect(x + 4, y + 8, 8, 16);
                // Wings
                ctx.fillRect(x, y + 12, 16, 6);
                // Nose
                ctx.fillStyle = COLORS.jetNose;
                ctx.fillRect(x + 6, y, 4, 10);
                break;

            case 'ship':
                // Hull (2x)
                ctx.fillStyle = COLORS.ship;
                ctx.fillRect(x + 4, y + 6, 24, 10);
                // Deck
                ctx.fillStyle = COLORS.shipDeck;
                ctx.fillRect(x + 8, y + 2, 16, 6);
                // Bow
                ctx.fillRect(x, y + 8, 6, 6);
                ctx.fillRect(x + 26, y + 8, 6, 6);
                break;

            case 'tank':
                // Body (2x)
                ctx.fillStyle = COLORS.tank;
                ctx.fillRect(x, y + 6, 20, 10);
                // Turret
                ctx.fillStyle = COLORS.tankTurret;
                ctx.fillRect(x + 6, y + 2, 8, 8);
                // Barrel
                ctx.fillRect(x + 8, y - 2, 4, 6);
                break;

            case 'fuel':
                // Base (2x)
                ctx.fillStyle = COLORS.fuelDepot;
                ctx.fillRect(x, y + 4, 32, 16);
                // Top
                ctx.fillRect(x + 4, y, 24, 6);
                // F label (2x)
                ctx.fillStyle = COLORS.fuelLabel;
                ctx.fillRect(x + 12, y + 6, 2, 10);
                ctx.fillRect(x + 14, y + 6, 6, 2);
                ctx.fillRect(x + 14, y + 10, 4, 2);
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
        this.spawnInterval = 1500; // Start spawning faster
    }

    update(deltaTime, scrollSpeed, gameTime, terrain) {
        // Move enemies with scroll
        for (const enemy of this.enemies) {
            enemy.y += scrollSpeed * deltaTime;
            enemy.update(deltaTime, gameTime);
        }

        // Remove off-screen enemies (expanded bounds for 2x scale)
        this.enemies = this.enemies.filter(e =>
            e.y < this.gameHeight + 40 && e.y > -60 && !e.dead
        );

        // Spawn new enemies - gets MUCH faster over time
        // Starts at 1500ms, drops to 300ms minimum
        this.spawnTimer += deltaTime;
        const difficultyFactor = Math.min(gameTime / 30000, 1); // Ramps up over 30 seconds
        const adjustedInterval = Math.max(300, this.spawnInterval * (1 - difficultyFactor * 0.8));

        if (this.spawnTimer >= adjustedInterval) {
            this.spawnTimer = 0;
            this.spawnEnemy(terrain, difficultyFactor);
        }
    }

    spawnEnemy(terrain, difficultyFactor = 0) {
        // Find a segment near the top to know river bounds
        let riverLeft, riverRight;

        const topSegment = terrain.segments.find(s => s.y >= 0 && s.y < 50);
        if (topSegment) {
            riverLeft = topSegment.leftBank;
            riverRight = topSegment.rightBank;
        } else if (terrain.segments.length > 0) {
            // Fallback: use first segment
            riverLeft = terrain.segments[0].leftBank;
            riverRight = terrain.segments[0].rightBank;
        } else {
            return; // No terrain yet
        }

        const riverWidth = riverRight - riverLeft;
        if (riverWidth < 60) return; // River too narrow

        // Random enemy type - fuel depots get RARER as difficulty increases
        const rand = Math.random();
        let type, x;

        // Fuel chance decreases from 15% to 5% as difficulty increases
        const fuelChance = 0.15 - (difficultyFactor * 0.10);

        if (rand < fuelChance) {
            // Fuel depot - in river (rarer over time!)
            type = 'fuel';
            x = riverLeft + 20 + Math.random() * Math.max(10, riverWidth - 72);
        } else if (rand < fuelChance + 0.25) {
            // Helicopter - over river
            type = 'helicopter';
            x = riverLeft + 20 + Math.random() * Math.max(10, riverWidth - 60);
        } else if (rand < fuelChance + 0.45) {
            // Jet - over river (more jets at higher difficulty)
            type = 'jet';
            x = riverLeft + 20 + Math.random() * Math.max(10, riverWidth - 40);
        } else if (rand < fuelChance + 0.65) {
            // Ship - in river
            type = 'ship';
            x = riverLeft + 10 + Math.random() * Math.max(10, riverWidth - 50);
        } else {
            // Tank - on bank
            type = 'tank';
            if (Math.random() > 0.5) {
                x = riverLeft - 30;
            } else {
                x = riverRight + 10;
            }
        }

        this.enemies.push(new Enemy(x, -40, type));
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
