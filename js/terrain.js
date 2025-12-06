// Original River Raid color scheme - brown/tan banks, blue river
const COLORS = {
    river: '#6688FF',      // Bright blue water
    riverDark: '#4466DD',  // Slightly darker blue for variety
    bank: '#8B4513',       // Saddle brown (tan/brown earth)
    bankDark: '#6B3510'    // Darker brown for texture
};

const BRIDGE_COLOR = '#888888';
const BRIDGE_DETAIL = '#666666';

// Terrain segment
class TerrainSegment {
    constructor(y, leftBank, rightBank) {
        this.y = y;
        this.leftBank = leftBank;
        this.rightBank = rightBank;
    }
}

// Bridge class (2x scale)
class Bridge {
    constructor(y, leftX, rightX) {
        this.y = y;
        this.leftX = leftX;
        this.rightX = rightX;
        this.height = 16;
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

        // Details (2x scale)
        ctx.fillStyle = BRIDGE_DETAIL;
        ctx.fillRect(x, y + 4, width, 2);
        ctx.fillRect(x, y + 10, width, 2);

        // Supports
        ctx.fillRect(x + 4, y, 4, this.height);
        ctx.fillRect(x + width - 8, y, 4, this.height);
    }
}

export class Terrain {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.segments = [];
        this.bridges = [];
        this.segmentHeight = 4; // 2x scale

        // River parameters (2x scale)
        this.riverCenter = gameWidth / 2;
        this.riverWidth = 180;  // Start wider
        this.targetCenter = gameWidth / 2;
        this.targetWidth = 180;

        // Distance traveled
        this.distance = 0;
        this.lastBridgeDistance = 0;
        this.bridgeInterval = 500; // Bridges more frequent

        // Difficulty tracking
        this.difficultyDistance = 0;

        // Initialize terrain
        this.initialize();
    }

    initialize() {
        this.segments = [];
        this.bridges = [];
        this.riverCenter = this.gameWidth / 2;
        this.riverWidth = 180;
        this.targetCenter = this.gameWidth / 2;
        this.targetWidth = 180;
        this.distance = 0;
        this.lastBridgeDistance = 0;
        this.difficultyDistance = 0;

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

        // Difficulty increases with distance - river gets narrower, more erratic
        const difficultyFactor = Math.min(this.difficultyDistance / 50000, 1);

        // River changes direction more frequently at higher difficulty
        const changeChance = 0.02 + (difficultyFactor * 0.03); // 2% to 5%

        if (Math.random() < changeChance) {
            // River center moves more aggressively at higher difficulty
            const margin = 80 + (difficultyFactor * 40); // Narrower margins
            this.targetCenter = margin + Math.random() * (this.gameWidth - margin * 2);
        }

        if (Math.random() < changeChance) {
            // River gets NARROWER as difficulty increases
            // Starts at 120-200, shrinks to 70-130 at max difficulty
            const minWidth = 120 - (difficultyFactor * 50);  // 120 -> 70
            const maxWidth = 200 - (difficultyFactor * 70);  // 200 -> 130
            this.targetWidth = minWidth + Math.random() * (maxWidth - minWidth);
        }
    }

    update(deltaTime, scrollSpeed) {
        const scrollAmount = scrollSpeed * deltaTime;
        this.distance += scrollAmount;
        this.difficultyDistance += scrollAmount; // Track total distance for difficulty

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

        // Bridges appear more frequently as difficulty increases
        const difficultyFactor = Math.min(this.difficultyDistance / 50000, 1);
        const currentBridgeInterval = this.bridgeInterval * (1 - difficultyFactor * 0.5); // 500 -> 250

        // Spawn bridges at intervals
        if (this.distance - this.lastBridgeDistance >= currentBridgeInterval) {
            this.lastBridgeDistance = this.distance;
            const topSegment = this.segments[0];
            if (topSegment) {
                this.bridges.push(new Bridge(
                    -20,
                    topSegment.leftBank,
                    topSegment.rightBank
                ));
            }
        }
    }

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

    // Check if a point is on land (for collision)
    isOnLand(x, y) {
        for (const segment of this.segments) {
            if (y >= segment.y && y < segment.y + this.segmentHeight) {
                return x < segment.leftBank || x > segment.rightBank;
            }
        }
        return false;
    }

    // Check if bounds overlap with land (2x scale collision margin)
    checkCollision(bounds) {
        const points = [
            { x: bounds.x + 4, y: bounds.y + 4 },
            { x: bounds.x + bounds.width - 4, y: bounds.y + 4 },
            { x: bounds.x + 4, y: bounds.y + bounds.height - 4 },
            { x: bounds.x + bounds.width - 4, y: bounds.y + bounds.height - 4 }
        ];

        for (const point of points) {
            if (this.isOnLand(point.x, point.y)) {
                return true;
            }
        }
        return false;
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
}
