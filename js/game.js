class Game {
    constructor() {
        this.renderer = new Renderer('gameCanvas');
        this.audio = new AudioManager();
        this.snake = null;
        this.food = null;
        
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.difficulty = 'normal';
        this.isRunning = false;
        this.isPaused = false;
        this.isGameOver = false;
        
        this.lastUpdateTime = 0;
        this.gameSpeed = CONFIG.DIFFICULTIES[this.difficulty].speed;
        
        this.initElements();
        this.initEventListeners();
        this.updateUI();
        this.showStartScreen();
    }

    initElements() {
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.currentDifficultyElement = document.getElementById('currentDifficulty');
        this.overlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.soundToggle = document.getElementById('soundToggle');
        this.difficultyButtons = document.querySelectorAll('.btn-difficulty');
        this.mobileControls = document.getElementById('mobileControls');
    }

    initEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.restartBtn.addEventListener('click', () => this.restart());
        
        this.soundToggle.addEventListener('click', () => this.toggleSound());
        
        this.difficultyButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!this.isRunning) {
                    this.setDifficulty(btn.dataset.difficulty);
                }
            });
        });
        
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const direction = btn.dataset.direction;
                this.handleDirectionChange(direction);
            });
            
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const direction = btn.dataset.direction;
                this.handleDirectionChange(direction);
            });
        });
        
        this.overlay.addEventListener('click', () => {
            if (!this.isRunning) {
                this.start();
            }
        });
    }

    handleKeyDown(e) {
        const keyMap = {
            'ArrowUp': 'UP',
            'ArrowDown': 'DOWN',
            'ArrowLeft': 'LEFT',
            'ArrowRight': 'RIGHT',
            'KeyW': 'UP',
            'KeyS': 'DOWN',
            'KeyA': 'LEFT',
            'KeyD': 'RIGHT'
        };
        
        if (keyMap[e.code]) {
            e.preventDefault();
            this.handleDirectionChange(keyMap[e.code]);
        }
        
        if (e.code === 'Space') {
            e.preventDefault();
            if (!this.isRunning) {
                this.start();
            } else {
                this.togglePause();
            }
        }
    }

    handleDirectionChange(direction) {
        if (!this.isRunning || this.isPaused || this.isGameOver) return;
        
        const directionMap = {
            'UP': CONFIG.DIRECTIONS.UP,
            'DOWN': CONFIG.DIRECTIONS.DOWN,
            'LEFT': CONFIG.DIRECTIONS.LEFT,
            'RIGHT': CONFIG.DIRECTIONS.RIGHT
        };
        
        if (directionMap[direction]) {
            this.snake.setDirection(directionMap[direction]);
        }
    }

    start() {
        this.audio.init();
        
        const gridDimensions = this.renderer.getGridDimensions();
        this.snake = new Snake(gridDimensions.width, gridDimensions.height);
        this.food = new Food(gridDimensions.width, gridDimensions.height);
        this.food.spawn(this.snake);
        
        this.score = 0;
        this.isRunning = true;
        this.isPaused = false;
        this.isGameOver = false;
        this.gameSpeed = CONFIG.DIFFICULTIES[this.difficulty].speed;
        
        this.updateUI();
        this.hideOverlay();
        this.audio.playStart();
        
        this.lastUpdateTime = performance.now();
        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
    }

    togglePause() {
        if (!this.isRunning || this.isGameOver) return;
        
        this.isPaused = !this.isPaused;
        this.pauseBtn.textContent = this.isPaused ? '继续' : '暂停';
        
        if (!this.isPaused) {
            this.lastUpdateTime = performance.now();
            requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
        }
    }

    restart() {
        this.isRunning = false;
        this.isPaused = false;
        this.isGameOver = false;
        this.start();
    }

    gameLoop(timestamp) {
        if (!this.isRunning || this.isPaused) return;
        
        const deltaTime = timestamp - this.lastUpdateTime;
        
        if (deltaTime >= this.gameSpeed) {
            this.update();
            this.lastUpdateTime = timestamp;
        }
        
        this.render();
        
        if (!this.isGameOver) {
            requestAnimationFrame((t) => this.gameLoop(t));
        }
    }

    update() {
        const newHead = this.snake.move();
        
        if (this.checkCollision()) {
            this.gameOver();
            return;
        }
        
        if (this.snake.getHead().x === this.food.position.x && 
            this.snake.getHead().y === this.food.position.y) {
            this.eatFood();
        }
        
        this.food.update();
    }

    checkCollision() {
        return this.snake.checkWallCollision() || this.snake.checkSelfCollision();
    }

    eatFood() {
        this.snake.grow();
        this.food.spawn(this.snake);
        
        const multiplier = CONFIG.DIFFICULTIES[this.difficulty].scoreMultiplier;
        this.score += Math.round(CONFIG.BASE_SCORE * multiplier);
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
        
        this.updateUI();
        this.audio.playEat();
    }

    gameOver() {
        this.isGameOver = true;
        this.isRunning = false;
        
        this.audio.playGameOver();
        this.showGameOverScreen();
        this.updateUI();
    }

    render() {
        this.renderer.render(this.snake, this.food);
    }

    setDifficulty(difficulty) {
        if (CONFIG.DIFFICULTIES[difficulty]) {
            this.difficulty = difficulty;
            const gridSize = CONFIG.DIFFICULTIES[difficulty].gridSize;
            this.renderer.setGridSize(gridSize);
            this.updateDifficultyButtons();
            this.updateUI();
        }
    }

    toggleSound() {
        const enabled = this.audio.toggle();
        this.soundToggle.textContent = enabled ? '开' : '关';
        this.soundToggle.classList.toggle('active', enabled);
    }

    updateUI() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
        this.currentDifficultyElement.textContent = CONFIG.DIFFICULTIES[this.difficulty].name;
        
        this.startBtn.disabled = this.isRunning && !this.isGameOver;
        this.pauseBtn.disabled = !this.isRunning || this.isGameOver;
        this.restartBtn.disabled = !this.isRunning && !this.isGameOver;
    }

    updateDifficultyButtons() {
        this.difficultyButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.difficulty === this.difficulty);
        });
    }

    showStartScreen() {
        this.overlayTitle.textContent = '贪吃蛇';
        this.overlayMessage.textContent = '按空格键或点击开始按钮开始游戏';
        this.overlay.classList.remove('hidden');
    }

    showGameOverScreen() {
        this.overlayTitle.textContent = '游戏结束';
        this.overlayMessage.textContent = `最终得分: ${this.score} 分`;
        this.overlay.classList.remove('hidden');
    }

    hideOverlay() {
        this.overlay.classList.add('hidden');
    }

    loadHighScore() {
        try {
            return parseInt(localStorage.getItem(CONFIG.STORAGE_KEYS.HIGH_SCORE)) || 0;
        } catch (e) {
            return 0;
        }
    }

    saveHighScore() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.HIGH_SCORE, this.highScore.toString());
        } catch (e) {
            console.warn('Failed to save high score');
        }
    }
}

const game = new Game();
