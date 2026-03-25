class Food {
    constructor(gridWidth, gridHeight) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.position = null;
        this.glowAnimation = 0;
    }

    spawn(snake) {
        let newPosition;
        let attempts = 0;
        const maxAttempts = 100;
        
        do {
            newPosition = {
                x: Math.floor(Math.random() * this.gridWidth),
                y: Math.floor(Math.random() * this.gridHeight)
            };
            attempts++;
        } while (snake.occupiesPosition(newPosition.x, newPosition.y) && attempts < maxAttempts);
        
        this.position = newPosition;
        this.glowAnimation = 0;
    }

    update() {
        this.glowAnimation = (this.glowAnimation + 0.1) % (Math.PI * 2);
    }

    getPosition() {
        return this.position;
    }

    isAtPosition(x, y) {
        return this.position && this.position.x === x && this.position.y === y;
    }

    getGlowIntensity() {
        return 0.5 + Math.sin(this.glowAnimation) * 0.5;
    }
}
