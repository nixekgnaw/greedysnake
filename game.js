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
    PARTICLE_MAX: 100,
    INITIAL_LENGTH: 3,
    COLORS: {
      background: '#F5F0EB',
      snake: { head: '#D4A0A0', body: '#E8C4C4', glow: '#FFD700' },
      food: '#7EC8C8',
      powerUp: '#F0C674',
      particles: '#B8A9C9',
      text: '#6B5B73',
      overlay: 'rgba(245, 240, 235, 0.85)',
      grid: 'rgba(200, 190, 180, 0.15)',
      border: '#C9B3AE',
    },
    // localStorage keys for the best score of each mode. The normal mode keeps
    // the original key so that existing high scores are preserved.
    HIGH_SCORE_KEYS: { normal: 'snakeHighScore', endless: 'snakeHighScoreEndless' },
  };

  // The selected game mode. "normal" ends the game when the snake bites itself.
  // "endless" cuts the snake at the bite point instead. The choice is remembered.
  let selectedMode = localStorage.getItem('snakeMode') === 'endless' ? 'endless' : 'normal';

  function loadHighScore(mode) {
    return parseInt(localStorage.getItem(Config.HIGH_SCORE_KEYS[mode]) || '0', 10);
  }

  // ============================================================
  // State
  // ============================================================
  function createInitialState() {
    const cx = Math.floor(Config.GRID_COLS / 2);
    const cy = Math.floor(Config.GRID_ROWS / 2);
    return {
      phase: 'start',
      mode: selectedMode,
      score: 0,
      highScore: loadHighScore(selectedMode),
      snake: {
        segments: [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }],
        direction: { x: 1, y: 0 },
        prevSegments: [],
        interpolation: 0,
      },
      food: { position: null },
      powerUp: {
        position: null,
        despawnTimer: 0,
        active: false,
        effectTimer: 0,
      },
      particles: [],
      tickInterval: Config.BASE_TICK_MS,
      // Points earned since the speed was last reset. The speed is derived from
      // this value. It equals the score except after a bite in endless mode.
      speedScore: 0,
      tickAccumulator: 0,
      muted: localStorage.getItem('snakeMuted') === 'true',
      time: 0,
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
  const pauseButton = document.getElementById('pause-button');
  const modeSelect = document.getElementById('mode-select');
  const modeButtons = Array.from(document.querySelectorAll('.mode-button'));

  // Touch devices get "Tap" wording in the pause message instead of keyboard hints.
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  let cellSize = 0;
  let canvasLogicalSize = 0;

  function resizeCanvas() {
    const container = document.getElementById('game-container');
    const size = container.clientWidth;
    canvasLogicalSize = size;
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
    touchStartX: 0,
    touchStartY: 0,

    init() {
      document.addEventListener('keydown', (e) => this.handleKey(e));
      canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
      canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
    },

    handleTouchStart(e) {
      e.preventDefault();
      if (state.phase === 'start' || state.phase === 'gameover') {
        startGame();
        return;
      }
      const touch = e.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    },

    handleTouchEnd(e) {
      e.preventDefault();
      if (state.phase !== 'playing') return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - this.touchStartX;
      const dy = touch.clientY - this.touchStartY;
      const threshold = 20;
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

      let dir;
      if (Math.abs(dx) > Math.abs(dy)) {
        dir = dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 };
      } else {
        dir = dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 };
      }
      this.queueDirection(dir);
    },

    handleKey(e) {
      const key = e.key;

      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        if (state.phase === 'start' || state.phase === 'gameover') {
          startGame();
          return;
        }
      }

      if (key === 'Escape' || key === 'p' || key === 'P') {
        if (state.phase === 'playing' || state.phase === 'paused') {
          togglePause();
          return;
        }
      }

      // On the start and game over screens, the left and right keys switch the mode.
      if (state.phase === 'start' || state.phase === 'gameover') {
        const switchKeys = ['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'];
        if (switchKeys.includes(key)) {
          e.preventDefault();
          selectMode(selectedMode === 'normal' ? 'endless' : 'normal');
          return;
        }
      }

      if (key === 'm' || key === 'M') {
        state.muted = !state.muted;
        localStorage.setItem('snakeMuted', String(state.muted));
        return;
      }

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
      this.queueDirection(dir);
    },

    queueDirection(dir) {
      const last = this.directionQueue.length > 0
        ? this.directionQueue[this.directionQueue.length - 1]
        : state.snake.direction;
      if (dir.x + last.x === 0 && dir.y + last.y === 0) return;
      if (dir.x === last.x && dir.y === last.y) return;
      if (this.directionQueue.length < 3) {
        this.directionQueue.push(dir);
      }
    },
  };

  // ============================================================
  // SoundFX — Web Audio API
  // ============================================================
  const SoundFX = {
    ctx: null,

    init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    },

    resume() {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },

    play(name) {
      if (state.muted || !this.ctx) return;
      this.resume();
      const t = this.ctx.currentTime;
      switch (name) {
        case 'eat': this._eat(t); break;
        case 'powerup': this._powerup(t); break;
        case 'death': this._death(t); break;
        case 'cut': this._cut(t); break;
        case 'tick': this._tick(t); break;
        case 'start': this._start(t); break;
      }
    },

    _osc(type, freq, freqEnd, gainVal, dur, startTime) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, startTime);
      if (freqEnd !== freq) o.frequency.linearRampToValueAtTime(freqEnd, startTime + dur);
      g.gain.setValueAtTime(gainVal, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(startTime);
      o.stop(startTime + dur);
    },

    _eat(t) {
      this._osc('sine', 400, 800, 0.15, 0.08, t);
    },

    _powerup(t) {
      this._osc('sine', 500, 900, 0.12, 0.15, t);
      this._osc('triangle', 700, 1100, 0.08, 0.2, t);
    },

    _death(t) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.3, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      src.connect(g).connect(this.ctx.destination);
      src.start(t);
    },

    // Self-bite in endless mode: two short falling square-wave notes.
    // It is clearly different from the noise burst used for death.
    _cut(t) {
      this._osc('square', 880, 440, 0.07, 0.09, t);
      this._osc('square', 660, 220, 0.07, 0.14, t + 0.08);
    },

    _tick(t) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.015, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.3;
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
      src.connect(g).connect(this.ctx.destination);
      src.start(t);
    },

    _start(t) {
      const notes = [523, 659, 784]; // C5 E5 G5
      notes.forEach((f, i) => {
        this._osc('sine', f, f, 0.1, 0.2, t + i * 0.12);
      });
      // params: type, freq, freqEnd, gainVal, dur, startTime
    },
  };

  // ============================================================
  // Particles
  // ============================================================
  function spawnParticles(px, py, color, count, speedMul) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.5 + Math.random() * 1.5) * (speedMul || 1);
      state.particles.push({
        x: px, y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.015 + Math.random() * 0.02,
        color: color,
        size: 2 + Math.random() * 3,
      });
    }
    if (state.particles.length > Config.PARTICLE_MAX) {
      state.particles.splice(0, state.particles.length - Config.PARTICLE_MAX);
    }
  }

  function updateParticles() {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.life -= p.decay;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  // ============================================================
  // Renderer
  // ============================================================
  const Renderer = {
    drawBackground() {
      ctx.fillStyle = Config.COLORS.background;
      ctx.fillRect(0, 0, canvasLogicalSize, canvasLogicalSize);
    },

    drawGrid() {
      ctx.strokeStyle = Config.COLORS.grid;
      ctx.lineWidth = 0.5;
      for (let i = 1; i < Config.GRID_COLS; i++) {
        const pos = i * cellSize;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, canvasLogicalSize);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(canvasLogicalSize, pos);
        ctx.stroke();
      }
    },

    getInterpolatedPos(curr, prev, t) {
      if (!prev) return { x: curr.x * cellSize, y: curr.y * cellSize };
      let dx = curr.x - prev.x;
      let dy = curr.y - prev.y;
      // Handle wrapping — if jump > 1 cell, don't interpolate
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        return { x: curr.x * cellSize, y: curr.y * cellSize };
      }
      return {
        x: (prev.x + dx * t) * cellSize,
        y: (prev.y + dy * t) * cellSize,
      };
    },

    drawSnake() {
      const { segments, prevSegments, interpolation } = state.snake;
      const t = state.phase === 'playing' ? interpolation : 1;
      const len = segments.length;

      for (let i = len - 1; i >= 0; i--) {
        const prev = prevSegments[i];
        const pos = this.getInterpolatedPos(segments[i], prev, t);
        const ratio = i / Math.max(len - 1, 1);

        // Gradient from head to tail
        const r = lerp(212, 232, ratio);
        const g = lerp(160, 196, ratio);
        const b = lerp(160, 196, ratio);
        ctx.fillStyle = 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
        ctx.globalAlpha = 1 - ratio * 0.25;

        // Power-up glow
        if (state.powerUp.active && i % 2 === 0) {
          ctx.shadowColor = Config.COLORS.snake.glow;
          ctx.shadowBlur = 6 + Math.sin(state.time * 6) * 3;
        }

        const pad = 1;
        const radius = cellSize * 0.15;
        this.roundRect(pos.x + pad, pos.y + pad, cellSize - pad * 2, cellSize - pad * 2, radius);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    },

    roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    },

    drawFood() {
      if (!state.food.position) return;
      const { x, y } = state.food.position;
      const cx = x * cellSize + cellSize / 2;
      const cy = y * cellSize + cellSize / 2;
      const pulse = 1 + Math.sin(state.time * 4) * 0.08;
      const r = cellSize * 0.35 * pulse;

      // Soft glow
      ctx.shadowColor = Config.COLORS.food;
      ctx.shadowBlur = 8;
      ctx.fillStyle = Config.COLORS.food;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    },

    drawPowerUp() {
      const pu = state.powerUp;
      if (!pu.position) return;
      const { x, y } = pu.position;
      const cx = x * cellSize + cellSize / 2;
      const cy = y * cellSize + cellSize / 2;
      const pulse = 1 + Math.sin(state.time * 5) * 0.15;
      const r = cellSize * 0.38 * pulse;

      // Glow
      ctx.shadowColor = Config.COLORS.powerUp;
      ctx.shadowBlur = 12;
      ctx.fillStyle = Config.COLORS.powerUp;

      // Star shape
      this.drawStar(cx, cy, r * 0.5, r, 5);
      ctx.fill();
      ctx.shadowBlur = 0;
    },

    drawStar(cx, cy, innerR, outerR, points) {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    },

    drawParticles() {
      for (const p of state.particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },

    drawPowerUpTimer() {
      if (!state.powerUp.active) return;
      const remaining = state.powerUp.effectTimer / Config.POWERUP_EFFECT_MS;
      const barW = canvasLogicalSize * 0.3;
      const barH = 4;
      const bx = (canvasLogicalSize - barW) / 2;
      const by = 8;

      ctx.fillStyle = 'rgba(200, 190, 180, 0.3)';
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = Config.COLORS.powerUp;
      ctx.fillRect(bx, by, barW * remaining, barH);

      ctx.fillStyle = Config.COLORS.text;
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('x2', canvasLogicalSize / 2, by + barH + 14);
    },

    // The snake wraps through the edges, but the edges are still drawn so that
    // the player can see where the board ends. A dashed line marks an edge
    // that can be crossed.
    drawBorder() {
      const w = 3;
      const inset = w / 2;
      ctx.save();
      ctx.strokeStyle = Config.COLORS.border;
      ctx.lineWidth = w;
      ctx.setLineDash([cellSize * 0.6, cellSize * 0.4]);
      ctx.lineDashOffset = -cellSize * 0.2;
      this.roundRect(inset, inset, canvasLogicalSize - w, canvasLogicalSize - w, 8);
      ctx.stroke();
      ctx.restore();
    },

    drawModeIndicator() {
      if (state.mode !== 'endless' || state.phase === 'start') return;
      ctx.fillStyle = Config.COLORS.text;
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('ENDLESS', 8, canvasLogicalSize - 8);
    },

    drawMuteIndicator() {
      if (!state.muted) return;
      ctx.fillStyle = Config.COLORS.text;
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('MUTE', canvasLogicalSize - 8, canvasLogicalSize - 8);
    },

    drawHUD() {
      scoreDisplay.textContent = 'Score: ' + state.score;
      highScoreDisplay.textContent = 'Best: ' + state.highScore;
    },

    render() {
      this.drawBackground();
      this.drawGrid();
      this.drawFood();
      this.drawPowerUp();
      this.drawSnake();
      this.drawParticles();
      this.drawBorder();
      this.drawPowerUpTimer();
      this.drawModeIndicator();
      this.drawMuteIndicator();
      this.drawHUD();
    },
  };

  function lerp(a, b, t) { return a + (b - a) * t; }

  // ============================================================
  // Game Logic
  // ============================================================
  function spawnFood() {
    const occupied = new Set(state.snake.segments.map(s => s.x + ',' + s.y));
    if (state.powerUp.position) occupied.add(state.powerUp.position.x + ',' + state.powerUp.position.y);
    const totalCells = Config.GRID_COLS * Config.GRID_ROWS;
    if (occupied.size >= totalCells) return; // Grid is full
    let pos;
    let tries = 0;
    do {
      pos = {
        x: Math.floor(Math.random() * Config.GRID_COLS),
        y: Math.floor(Math.random() * Config.GRID_ROWS),
      };
      tries++;
    } while (occupied.has(pos.x + ',' + pos.y) && tries < 100);
    if (tries >= 100) return;
    state.food.position = pos;
  }

  function maybeSpawnPowerUp() {
    if (state.powerUp.position || state.powerUp.active) return;
    if (Math.random() > Config.POWERUP_SPAWN_CHANCE) return;
    const occupied = new Set(state.snake.segments.map(s => s.x + ',' + s.y));
    if (state.food.position) occupied.add(state.food.position.x + ',' + state.food.position.y);
    let pos;
    let tries = 0;
    do {
      pos = {
        x: Math.floor(Math.random() * Config.GRID_COLS),
        y: Math.floor(Math.random() * Config.GRID_ROWS),
      };
      tries++;
    } while (occupied.has(pos.x + ',' + pos.y) && tries < 50);
    if (tries >= 50) return;
    state.powerUp.position = pos;
    state.powerUp.despawnTimer = Config.POWERUP_DESPAWN_MIN +
      Math.random() * (Config.POWERUP_DESPAWN_MAX - Config.POWERUP_DESPAWN_MIN);
  }

  function startGame() {
    state = createInitialState();
    spawnFood();
    state.phase = 'playing';
    hideOverlay();
    updatePauseButton();
    SoundFX.play('start');
  }

  // ============================================================
  // Pause
  // ============================================================
  function pauseGame() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    const message = isTouchDevice ? 'Tap to Resume' : 'Press Esc or P to Resume';
    showOverlay('Paused', message);
    updatePauseButton();
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    state.phase = 'playing';
    hideOverlay();
    updatePauseButton();
  }

  function togglePause() {
    if (state.phase === 'playing') {
      pauseGame();
    } else if (state.phase === 'paused') {
      resumeGame();
    }
  }

  // The pause button is shown only while a game is running or paused.
  function updatePauseButton() {
    const inGame = state.phase === 'playing' || state.phase === 'paused';
    pauseButton.classList.toggle('hidden', !inGame);
    const paused = state.phase === 'paused';
    pauseButton.dataset.state = paused ? 'paused' : 'playing';
    pauseButton.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
  }

  function gameOver() {
    state.phase = 'gameover';
    updatePauseButton();
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(Config.HIGH_SCORE_KEYS[state.mode], String(state.highScore));
    }

    // Death particles — scatter each segment
    const segs = state.snake.segments;
    for (let i = 0; i < segs.length; i++) {
      const px = segs[i].x * cellSize + cellSize / 2;
      const py = segs[i].y * cellSize + cellSize / 2;
      const ratio = i / Math.max(segs.length - 1, 1);
      const r = Math.round(lerp(212, 232, ratio));
      const g = Math.round(lerp(160, 196, ratio));
      const b = Math.round(lerp(160, 196, ratio));
      spawnParticles(px, py, 'rgb(' + r + ',' + g + ',' + b + ')', 4, 1.5);
    }

    SoundFX.play('death');
    showOverlay('Game Over', startMessage(), true);
    overlayScore.classList.remove('hidden');
    overlayScore.innerHTML =
      '<span class="score-line">Score: ' + state.score + '</span><br>' +
      '<span class="score-line">Best: ' + state.highScore + '</span>';
  }

  // Endless mode: the head bit segment `index`. That segment and every segment
  // behind it are removed, and the game continues with the shorter snake.
  // The score drops to match the new length, and the speed returns to the
  // starting speed.
  function cutSnake(index) {
    const removed = state.snake.segments.splice(index);
    // After this tick the head moves forward and the last segment is dropped,
    // so the snake will be `index` segments long.
    state.score = Math.max(0, index - Config.INITIAL_LENGTH);
    state.speedScore = 0;
    state.tickInterval = Config.BASE_TICK_MS;
    for (const seg of removed) {
      const px = seg.x * cellSize + cellSize / 2;
      const py = seg.y * cellSize + cellSize / 2;
      spawnParticles(px, py, Config.COLORS.snake.body, 3, 1.2);
    }
    SoundFX.play('cut');
  }

  function gameTick() {
    const snake = state.snake;

    // Apply next direction from queue
    if (Input.directionQueue.length > 0) {
      const next = Input.directionQueue.shift();
      if (!(next.x + snake.direction.x === 0 && next.y + snake.direction.y === 0)) {
        snake.direction = next;
        SoundFX.play('tick');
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

    // Self-collision check.
    // The tail moves away on this tick unless the snake eats, so the cell the
    // tail is leaving is free. Only include the tail when the snake will grow.
    const willGrow = state.food.position !== null &&
      newHead.x === state.food.position.x && newHead.y === state.food.position.y;
    const checkLength = willGrow ? snake.segments.length : snake.segments.length - 1;
    for (let i = 0; i < checkLength; i++) {
      if (snake.segments[i].x === newHead.x && snake.segments[i].y === newHead.y) {
        if (state.mode === 'endless') {
          cutSnake(i);
          break;
        }
        gameOver();
        return;
      }
    }

    snake.segments.unshift(newHead);

    // Food collision
    if (state.food.position && newHead.x === state.food.position.x && newHead.y === state.food.position.y) {
      const points = state.powerUp.active ? 2 : 1;
      state.score += points;
      state.speedScore += points;
      // Save a new best score at once. An endless game never reaches the game
      // over screen, and a later bite can lower the score again.
      if (state.score > state.highScore) {
        state.highScore = state.score;
        localStorage.setItem(Config.HIGH_SCORE_KEYS[state.mode], String(state.highScore));
      }

      // Eat particles
      const fx = state.food.position.x * cellSize + cellSize / 2;
      const fy = state.food.position.y * cellSize + cellSize / 2;
      spawnParticles(fx, fy, Config.COLORS.food, 10, 1);

      SoundFX.play('eat');
      spawnFood();
      maybeSpawnPowerUp();

      // Speed progression
      const speedLevel = Math.floor(state.speedScore / Config.SPEED_INCREASE_INTERVAL);
      state.tickInterval = Math.max(
        Config.MIN_TICK_MS,
        Config.BASE_TICK_MS - speedLevel * Config.SPEED_INCREASE_MS
      );
    } else {
      snake.segments.pop();
    }

    // Power-up collision
    if (state.powerUp.position && newHead.x === state.powerUp.position.x && newHead.y === state.powerUp.position.y) {
      const px = state.powerUp.position.x * cellSize + cellSize / 2;
      const py = state.powerUp.position.y * cellSize + cellSize / 2;
      spawnParticles(px, py, Config.COLORS.powerUp, 15, 1.2);
      state.powerUp.position = null;
      state.powerUp.active = true;
      state.powerUp.effectTimer = Config.POWERUP_EFFECT_MS;
      SoundFX.play('powerup');
    }

    // Reset interpolation
    snake.interpolation = 0;
  }

  // ============================================================
  // Overlay Helpers
  // ============================================================
  // The mode buttons are shown only on the start and game over screens.
  function showOverlay(title, message, showModes) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    overlayScore.classList.add('hidden');
    modeSelect.classList.toggle('hidden', !showModes);
    overlay.classList.remove('faded');
  }

  function startMessage() {
    return isTouchDevice ? 'Tap a mode to start' : 'Arrow keys choose a mode, Space starts';
  }

  function selectMode(mode) {
    selectedMode = mode;
    localStorage.setItem('snakeMode', mode);
    for (const btn of modeButtons) {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    // Show the best score of the selected mode before the game starts.
    if (state.phase === 'start') {
      state.highScore = loadHighScore(mode);
      highScoreDisplay.textContent = 'Best: ' + state.highScore;
    }
  }

  function hideOverlay() {
    overlay.classList.add('faded');
  }

  // ============================================================
  // Main Loop
  // ============================================================
  let lastTime = 0;

  function loop(timestamp) {
    requestAnimationFrame(loop);
    if (!lastTime) { lastTime = timestamp; return; }
    const dt = Math.min(timestamp - lastTime, 100); // Cap delta to prevent spiral
    lastTime = timestamp;
    state.time += dt / 1000;

    if (state.phase === 'playing') {
      state.tickAccumulator += dt;
      while (state.tickAccumulator >= state.tickInterval) {
        state.tickAccumulator -= state.tickInterval;
        gameTick();
        if (state.phase !== 'playing') break;
      }
      state.snake.interpolation = state.tickAccumulator / state.tickInterval;

      // Power-up despawn timer
      if (state.powerUp.position) {
        state.powerUp.despawnTimer -= dt;
        if (state.powerUp.despawnTimer <= 0) {
          state.powerUp.position = null;
        }
      }

      // Power-up effect timer
      if (state.powerUp.active) {
        state.powerUp.effectTimer -= dt;
        if (state.powerUp.effectTimer <= 0) {
          state.powerUp.active = false;
          state.powerUp.effectTimer = 0;
        }
      }
    }

    updateParticles();
    Renderer.render();
  }

  // ============================================================
  // Init
  // ============================================================
  function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // The overlay covers the canvas on the start and game over screens, so it
    // receives the taps and clicks there. Listen on the overlay as well as the
    // canvas so that a tap or click always starts or restarts the game.
    const handleStartTap = () => {
      SoundFX.resume();
      if (state.phase === 'start' || state.phase === 'gameover') {
        startGame();
      }
    };
    // A mode button selects its mode. The event then bubbles up to the overlay,
    // whose handler starts the game in that mode.
    for (const btn of modeButtons) {
      const choose = () => {
        selectMode(btn.dataset.mode);
        // Remove focus so that a later Space or Enter does not press the button.
        btn.blur();
      };
      btn.addEventListener('click', choose);
      btn.addEventListener('touchend', choose);
    }

    canvas.addEventListener('click', handleStartTap);
    overlay.addEventListener('click', handleStartTap);
    overlay.addEventListener('touchend', (e) => {
      // Prevent the browser from also firing a synthetic click after the touch.
      e.preventDefault();
      handleStartTap();
    }, { passive: false });

    pauseButton.addEventListener('click', () => {
      togglePause();
      // Remove focus so that Space or Enter does not press the button again.
      pauseButton.blur();
    });

    // While the game is paused, tapping or clicking the overlay resumes it.
    // touchend handles phone taps directly and calls preventDefault() so the
    // follow-up synthetic click does not fire a second time.
    function handleOverlayTap(e) {
      if (state.phase !== 'paused') return;
      if (e.type === 'touchend') e.preventDefault();
      resumeGame();
    }
    overlay.addEventListener('click', handleOverlayTap);
    overlay.addEventListener('touchend', handleOverlayTap, { passive: false });

    // Pause automatically when the tab is hidden or the window loses focus,
    // so the snake does not keep moving while the player is away.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseGame();
    });
    window.addEventListener('blur', pauseGame);

    Input.init();
    SoundFX.init();

    selectMode(selectedMode);
    showOverlay('Greedy Snake', startMessage(), true);
    highScoreDisplay.textContent = 'Best: ' + state.highScore;
    requestAnimationFrame(loop);
  }

  init();
})();
