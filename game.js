(function () {
  'use strict';

  // ============================================================
  // Config
  // ============================================================
  const Config = {
    GRID_COLS: 20,
    GRID_ROWS: 20,
    BASE_TICK_MS: 150,
    MIN_TICK_MS: 80,
    SPEED_INCREASE_INTERVAL: 5,
    SPEED_INCREASE_MS: 5,
    POWERUP_SPAWN_CHANCE: 0.15,
    POWERUP_DESPAWN_MIN: 5000,
    POWERUP_DESPAWN_MAX: 8000,
    POWERUP_EFFECT_MS: 8000,
    COLORS: {
      background: '#F5F0EB',
      snake: { head: '#D4A0A0', body: '#E8C4C4', glow: '#FFD700' },
      food: '#7EC8C8',
      powerUp: '#F0C674',
      particles: '#B8A9C9',
      text: '#6B5B73',
      overlay: 'rgba(245, 240, 235, 0.85)',
      grid: 'rgba(200, 190, 180, 0.15)',
    },
  };

  // ============================================================
  // State
  // ============================================================
  function createInitialState() {
    const cx = Math.floor(Config.GRID_COLS / 2);
    const cy = Math.floor(Config.GRID_ROWS / 2);
    return {
      phase: 'start', // start | playing | paused | gameover
      score: 0,
      highScore: parseInt(localStorage.getItem('snakeHighScore') || '0', 10),
      snake: {
        segments: [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }],
        direction: { x: 1, y: 0 },
        nextDirection: { x: 1, y: 0 },
        prevSegments: [],
        interpolation: 0,
      },
      food: { position: null, eaten: false },
      powerUp: {
        position: null,
        spawnTimer: 0,
        active: false,
        effectTimer: 0,
      },
      particles: [],
      tickInterval: Config.BASE_TICK_MS,
      tickAccumulator: 0,
      muted: localStorage.getItem('snakeMuted') === 'true',
    };
  }

  let state = createInitialState();

  // ============================================================
  // DOM References
  // ============================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMessage = document.getElementById('overlay-message');
  const overlayScore = document.getElementById('overlay-score');
  const scoreDisplay = document.getElementById('score-display');
  const highScoreDisplay = document.getElementById('high-score-display');

  let cellSize = 0;

  function resizeCanvas() {
    const container = document.getElementById('game-container');
    const size = container.clientWidth;
    canvas.width = size * window.devicePixelRatio;
    canvas.height = size * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    cellSize = size / Config.GRID_COLS;
  }

  // ============================================================
  // Input
  // ============================================================
  const Input = {
    directionQueue: [],

    init() {
      document.addEventListener('keydown', (e) => this.handleKey(e));
    },

    handleKey(e) {
      const key = e.key;

      // Start / restart
      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        if (state.phase === 'start' || state.phase === 'gameover') {
          startGame();
          return;
        }
      }

      // Pause
      if (key === 'Escape' || key === 'p' || key === 'P') {
        if (state.phase === 'playing') {
          state.phase = 'paused';
          showOverlay('Paused', 'Press Esc or P to Resume');
          return;
        } else if (state.phase === 'paused') {
          state.phase = 'playing';
          hideOverlay();
          return;
        }
      }

      // Direction
      if (state.phase !== 'playing') return;
      const dirMap = {
        ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 },
      };
      const dir = dirMap[key];
      if (!dir) return;
      e.preventDefault();

      // Get the last queued direction (or current direction)
      const last = this.directionQueue.length > 0
        ? this.directionQueue[this.directionQueue.length - 1]
        : state.snake.direction;

      // Prevent reverse
      if (dir.x + last.x === 0 && dir.y + last.y === 0) return;
      // Prevent duplicate
      if (dir.x === last.x && dir.y === last.y) return;

      if (this.directionQueue.length < 3) {
        this.directionQueue.push(dir);
      }
    },
  };

  // ============================================================
  // Audio (placeholder — implemented in Task 7)
  // ============================================================
  const Audio = {
    init() {},
    play() {},
  };

  // ============================================================
  // Renderer
  // ============================================================
  const Renderer = {
    drawBackground() {
      ctx.fillStyle = Config.COLORS.background;
      ctx.fillRect(0, 0, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
    },

    drawGrid() {
      ctx.strokeStyle = Config.COLORS.grid;
      ctx.lineWidth = 0.5;
      const w = canvas.width / window.devicePixelRatio;
      for (let i = 1; i < Config.GRID_COLS; i++) {
        const pos = i * cellSize;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, w);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(w, pos);
        ctx.stroke();
      }
    },

    drawSnake() {
      const { segments } = state.snake;
      for (let i = segments.length - 1; i >= 0; i--) {
        const seg = segments[i];
        const t = i / Math.max(segments.length - 1, 1);
        ctx.fillStyle = i === 0 ? Config.COLORS.snake.head : Config.COLORS.snake.body;
        ctx.globalAlpha = 1 - t * 0.3;
        const padding = 1;
        ctx.fillRect(
          seg.x * cellSize + padding,
          seg.y * cellSize + padding,
          cellSize - padding * 2,
          cellSize - padding * 2
        );
      }
      ctx.globalAlpha = 1;
    },

    drawFood() {
      if (!state.food.position) return;
      const { x, y } = state.food.position;
      ctx.fillStyle = Config.COLORS.food;
      const cx = x * cellSize + cellSize / 2;
      const cy = y * cellSize + cellSize / 2;
      const r = cellSize * 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    },

    drawHUD() {
      scoreDisplay.textContent = 'Score: ' + state.score;
      highScoreDisplay.textContent = 'Best: ' + state.highScore;
    },

    render() {
      this.drawBackground();
      this.drawGrid();
      this.drawFood();
      this.drawSnake();
      this.drawHUD();
    },
  };

  // ============================================================
  // Game
  // ============================================================
  function spawnFood() {
    const occupied = new Set(state.snake.segments.map(s => s.x + ',' + s.y));
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * Config.GRID_COLS),
        y: Math.floor(Math.random() * Config.GRID_ROWS),
      };
    } while (occupied.has(pos.x + ',' + pos.y));
    state.food.position = pos;
    state.food.eaten = false;
  }

  function startGame() {
    state = createInitialState();
    spawnFood();
    state.phase = 'playing';
    hideOverlay();
  }

  function gameOver() {
    state.phase = 'gameover';
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem('snakeHighScore', String(state.highScore));
    }
    showOverlay('Game Over', 'Press Space or Tap to Restart');
    overlayScore.classList.remove('hidden');
    overlayScore.innerHTML =
      '<span class="score-line">Score: ' + state.score + '</span><br>' +
      '<span class="score-line">Best: ' + state.highScore + '</span>';
  }

  function gameTick() {
    const snake = state.snake;

    // Apply next direction from queue
    if (Input.directionQueue.length > 0) {
      const next = Input.directionQueue.shift();
      // Double-check reverse prevention
      if (!(next.x + snake.direction.x === 0 && next.y + snake.direction.y === 0)) {
        snake.direction = next;
      }
    }

    // Save previous positions for interpolation
    snake.prevSegments = snake.segments.map(s => ({ x: s.x, y: s.y }));

    // Move head
    const head = snake.segments[0];
    const newHead = {
      x: (head.x + snake.direction.x + Config.GRID_COLS) % Config.GRID_COLS,
      y: (head.y + snake.direction.y + Config.GRID_ROWS) % Config.GRID_ROWS,
    };

    // Self-collision check
    for (let i = 0; i < snake.segments.length; i++) {
      if (snake.segments[i].x === newHead.x && snake.segments[i].y === newHead.y) {
        gameOver();
        return;
      }
    }

    snake.segments.unshift(newHead);

    // Food collision
    if (state.food.position && newHead.x === state.food.position.x && newHead.y === state.food.position.y) {
      state.score += 1;
      spawnFood();
    } else {
      snake.segments.pop();
    }

    // Reset interpolation
    snake.interpolation = 0;
  }

  // ============================================================
  // Overlay Helpers
  // ============================================================
  function showOverlay(title, message) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    overlayScore.classList.add('hidden');
    overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  // ============================================================
  // Main Loop
  // ============================================================
  let lastTime = 0;

  function loop(timestamp) {
    requestAnimationFrame(loop);
    if (!lastTime) { lastTime = timestamp; return; }
    const dt = timestamp - lastTime;
    lastTime = timestamp;

    if (state.phase === 'playing') {
      state.tickAccumulator += dt;
      while (state.tickAccumulator >= state.tickInterval) {
        state.tickAccumulator -= state.tickInterval;
        gameTick();
        if (state.phase !== 'playing') break;
      }
      // Update interpolation for smooth rendering
      state.snake.interpolation = state.tickAccumulator / state.tickInterval;
    }

    Renderer.render();
  }

  // ============================================================
  // Init
  // ============================================================
  function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Touch / click to start
    canvas.addEventListener('click', () => {
      if (state.phase === 'start' || state.phase === 'gameover') {
        startGame();
      }
    });

    Input.init();
    Audio.init();

    // Show initial overlay
    showOverlay('Greedy Snake', 'Press Space or Tap to Start');
    highScoreDisplay.textContent = 'Best: ' + state.highScore;

    requestAnimationFrame(loop);
  }

  init();
})();
