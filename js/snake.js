class Snake {
    constructor(gridWidth, gridHeight, initialLength = CONFIG.INITIAL_SNAKE_LENGTH) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.initialLength = initialLength;
        this.reset();
    }

    reset() {
        const startX = Math.floor(this.gridWidth / 2);
        const startY = Math.floor(this.gridHeight / 2);
        
        this.body = [];
        for (let i = 0; i < this.initialLength; i++) {
            this.body.push({ x: startX - i, y: startY });
        }
        
        this.direction = CONFIG.DIRECTIONS.RIGHT;
        this.nextDirection = CONFIG.DIRECTIONS.RIGHT;
        this.growing = false;
    }

    setDirection(newDirection) {
        const oppositeDirections = {
            'UP': 'DOWN',
            'DOWN': 'UP',
            'LEFT': 'RIGHT',
            'RIGHT': 'LEFT'
        };
        
        const currentDirName = this.getDirectionName(this.direction);
        const newDirName = this.getDirectionName(newDirection);
        
        if (oppositeDirections[currentDirName] !== newDirName) {
            this.nextDirection = newDirection;
        }
    }

    getDirectionName(direction) {
        if (direction.x === 0 && direction.y === -1) return 'UP';
        if (direction.x === 0 && direction.y === 1) return 'DOWN';
        if (direction.x === -1 && direction.y === 0) return 'LEFT';
        if (direction.x === 1 && direction.y === 0) return 'RIGHT';
        return 'UNKNOWN';
    }

    move() {
        this.direction = this.nextDirection;
        
        const head = this.getHead();
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        
        this.body.unshift(newHead);
        
        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }
        
        return newHead;
    }

    grow() {
        this.growing = true;
    }

    getHead() {
        return this.body[0];
    }

    getTail() {
        return this.body[this.body.length - 1];
    }

    checkWallCollision() {
        const head = this.getHead();
        return head.x < 0 || head.x >= this.gridWidth || 
               head.y < 0 || head.y >= this.gridHeight;
    }

    checkSelfCollision() {
        const head = this.getHead();
        for (let i = 1; i < this.body.length; i++) {
            if (this.body[i].x === head.x && this.body[i].y === head.y) {
                return true;
            }
        }
        return false;
    }

    occupiesPosition(x, y) {
        return this.body.some(segment => segment.x === x && segment.y === y);
    }

    getLength() {
        return this.body.length;
    }
}
