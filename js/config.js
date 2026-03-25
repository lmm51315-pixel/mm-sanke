const CONFIG = {
    CANVAS_WIDTH: 600,
    CANVAS_HEIGHT: 600,
    
    GRID_SIZE: 20,
    
    INITIAL_SNAKE_LENGTH: 3,
    
    BASE_SCORE: 10,
    
    DIFFICULTIES: {
        easy: {
            name: '简单',
            speed: 150,
            gridSize: 25,
            scoreMultiplier: 1
        },
        normal: {
            name: '普通',
            speed: 100,
            gridSize: 20,
            scoreMultiplier: 1.5
        },
        hard: {
            name: '困难',
            speed: 60,
            gridSize: 15,
            scoreMultiplier: 2
        }
    },
    
    COLORS: {
        background: '#0a0a15',
        grid: 'rgba(255, 255, 255, 0.05)',
        snakeHead: '#00ff88',
        snakeBody: '#00cc6a',
        snakeTail: '#009950',
        food: '#ff4757',
        foodGlow: 'rgba(255, 71, 87, 0.3)'
    },
    
    DIRECTIONS: {
        UP: { x: 0, y: -1 },
        DOWN: { x: 0, y: 1 },
        LEFT: { x: -1, y: 0 },
        RIGHT: { x: 1, y: 0 }
    },
    
    STORAGE_KEYS: {
        HIGH_SCORE: 'snake_high_score',
        SETTINGS: 'snake_settings'
    },
    
    ANIMATION: {
        GLOW_DURATION: 300,
        FADE_DURATION: 200
    }
};

Object.freeze(CONFIG);
Object.freeze(CONFIG.DIFFICULTIES);
Object.freeze(CONFIG.DIRECTIONS);
Object.freeze(CONFIG.COLORS);
Object.freeze(CONFIG.STORAGE_KEYS);
Object.freeze(CONFIG.ANIMATION);
