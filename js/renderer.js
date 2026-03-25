class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = CONFIG.GRID_SIZE;
        this.resize();
        
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const container = this.canvas.parentElement;
        const maxWidth = Math.min(container.clientWidth - 40, CONFIG.CANVAS_WIDTH);
        const maxHeight = Math.min(window.innerHeight * 0.5, CONFIG.CANVAS_HEIGHT);
        
        const size = Math.min(maxWidth, maxHeight);
        
        this.canvas.width = size;
        this.canvas.height = size;
        
        this.gridWidth = Math.floor(this.canvas.width / this.gridSize);
        this.gridHeight = Math.floor(this.canvas.height / this.gridSize);
    }

    setGridSize(gridSize) {
        this.gridSize = gridSize;
        this.resize();
    }

    clear() {
        this.ctx.fillStyle = CONFIG.COLORS.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid() {
        this.ctx.strokeStyle = CONFIG.COLORS.grid;
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    drawSnake(snake) {
        const body = snake.body;
        
        for (let i = body.length - 1; i >= 0; i--) {
            const segment = body[i];
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            
            const progress = i / body.length;
            const color = this.interpolateColor(
                CONFIG.COLORS.snakeTail,
                CONFIG.COLORS.snakeHead,
                progress
            );
            
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = CONFIG.COLORS.snakeHead;
            this.ctx.shadowBlur = i === 0 ? 10 : 5;
            
            const padding = 1;
            const radius = this.gridSize / 4;
            
            this.roundRect(
                x + padding,
                y + padding,
                this.gridSize - padding * 2,
                this.gridSize - padding * 2,
                radius
            );
            
            this.ctx.shadowBlur = 0;
        }
    }

    drawFood(food) {
        const position = food.getPosition();
        if (!position) return;
        
        const x = position.x * this.gridSize;
        const y = position.y * this.gridSize;
        const glowIntensity = food.getGlowIntensity();
        
        this.ctx.shadowColor = CONFIG.COLORS.food;
        this.ctx.shadowBlur = 15 * glowIntensity;
        
        const gradient = this.ctx.createRadialGradient(
            x + this.gridSize / 2,
            y + this.gridSize / 2,
            0,
            x + this.gridSize / 2,
            y + this.gridSize / 2,
            this.gridSize / 2
        );
        gradient.addColorStop(0, '#ff6b7a');
        gradient.addColorStop(1, CONFIG.COLORS.food);
        
        this.ctx.fillStyle = gradient;
        
        this.ctx.beginPath();
        this.ctx.arc(
            x + this.gridSize / 2,
            y + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0;
    }

    roundRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
        this.ctx.fill();
    }

    interpolateColor(color1, color2, progress) {
        const r1 = parseInt(color1.slice(1, 3), 16);
        const g1 = parseInt(color1.slice(3, 5), 16);
        const b1 = parseInt(color1.slice(5, 7), 16);
        
        const r2 = parseInt(color2.slice(1, 3), 16);
        const g2 = parseInt(color2.slice(3, 5), 16);
        const b2 = parseInt(color2.slice(5, 7), 16);
        
        const r = Math.round(r1 + (r2 - r1) * progress);
        const g = Math.round(g1 + (g2 - g1) * progress);
        const b = Math.round(b1 + (b2 - b1) * progress);
        
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    render(snake, food) {
        this.clear();
        this.drawGrid();
        this.drawFood(food);
        this.drawSnake(snake);
    }

    getGridDimensions() {
        return {
            width: this.gridWidth,
            height: this.gridHeight
        };
    }
}
