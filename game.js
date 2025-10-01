document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');
    const finalScoreElement = document.getElementById('final-score');
    const gameOverScreen = document.getElementById('gameOver');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const playAgainBtn = document.getElementById('play-again');

    // Game settings
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    let snakeSpeed = 150;

    // Game state
    let snake = [];
    let food = {};
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    let direction = '';
    let nextDirection = '';
    let gameLoopId = null;
    let isGameOver = false;
    let isPaused = false;

    // Initialize high score display
    highScoreElement.textContent = highScore;

    // Create initial snake
    function initSnake() {
        snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        direction = 'right';
        nextDirection = 'right';
    }

    // Generate random food position
    function createFood() {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        // Ensure food doesn't spawn on snake
        const onSnake = snake.some(segment => segment.x === food.x && segment.y === food.y);
        if (onSnake) {
            createFood();
        }
    }

    // Draw everything on canvas
    function draw() {
        // Clear canvas
        ctx.fillStyle = '#f9f9f9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw snake
        snake.forEach((segment, index) => {
            // Head color different from body
            ctx.fillStyle = index === 0 ? '#4CAF50' : '#8BC34A';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 1, gridSize - 1);
        });

        // Draw food
        ctx.fillStyle = '#FF5252';
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize / 2,
            food.y * gridSize + gridSize / 2,
            gridSize / 2 - 1,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    // Update game state
    function update() {
        if (isPaused || isGameOver) return;

        // Update direction
        direction = nextDirection;

        // Get snake head
        const head = { x: snake[0].x, y: snake[0].y };

        // Move head in current direction
        switch (direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }

        // Check wall collision
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            gameOver();
            return;
        }

        // Check self collision
        if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            gameOver();
            return;
        }

        // Add new head
        snake.unshift(head);

        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreElement.textContent = score;
            createFood();

            // Increase speed every 50 points
            if (score % 50 === 0 && snakeSpeed > 50) {
                snakeSpeed -= 10;
                restartGameLoop();
            }
        } else {
            // Remove tail if no food eaten
            snake.pop();
        }

        draw();
    }

    // Handle game over
    function gameOver() {
        isGameOver = true;
        clearInterval(gameLoopId);
        gameOverScreen.style.display = 'block';
        finalScoreElement.textContent = score;

        // Update high score
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            highScoreElement.textContent = highScore;
        }

        pauseBtn.disabled = true;
        startBtn.disabled = false;
    }

    // Start game
    function startGame() {
        if (isGameOver) {
            resetGame();
        }

        isPaused = false;
        isGameOver = false;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        gameOverScreen.style.display = 'none';

        if (!gameLoopId) {
            gameLoopId = setInterval(update, snakeSpeed);
        }
    }

    // Pause game
    function pauseGame() {
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    }

    // Reset game
    function resetGame() {
        clearInterval(gameLoopId);
        gameLoopId = null;
        score = 0;
        scoreElement.textContent = score;
        initSnake();
        createFood();
        draw();
        pauseBtn.textContent = 'Pause';
        pauseBtn.disabled = true;
        startBtn.disabled = false;
    }

    // Restart game loop with new speed
    function restartGameLoop() {
        clearInterval(gameLoopId);
        gameLoopId = setInterval(update, snakeSpeed);
    }

    // Handle keyboard controls
    function handleKeyPress(e) {
        const key = e.key;

        // Prevent reversing direction
        if ((key === 'ArrowUp' && direction !== 'down') ||
            (key === 'ArrowDown' && direction !== 'up') ||
            (key === 'ArrowLeft' && direction !== 'right') ||
            (key === 'ArrowRight' && direction !== 'left')) {

            switch (key) {
                case 'ArrowUp':
                    nextDirection = 'up';
                    break;
                case 'ArrowDown':
                    nextDirection = 'down';
                    break;
                case 'ArrowLeft':
                    nextDirection = 'left';
                    break;
                case 'ArrowRight':
                    nextDirection = 'right';
                    break;
                case ' ': // Space to pause
                    pauseGame();
                    break;
            }
        }
    }

    // Event listeners
    document.addEventListener('keydown', handleKeyPress);
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    resetBtn.addEventListener('click', resetGame);
    playAgainBtn.addEventListener('click', startGame);

    // Initialize game
    initSnake();
    createFood();
    draw();
});