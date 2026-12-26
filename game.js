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
    POWERUP_SPAWN_CHANCE: 0.22,
    POWERUP_DESPAWN_MIN: 5000,
    POWERUP_DESPAWN_MAX: 8000,
    POWERUP_EFFECT_MS: 8000,
    PARTICLE_MAX: 100,
    INITIAL_LENGTH: 3,
    // Combo: eating the next food within the combo window raises the combo.
    // The window is the shortest path to the new food plus this many ticks.
    COMBO_SLACK_TICKS: 6,
    // Extra points per food at combo 2, 3 and 4 or more.
    COMBO_MAX_BONUS: 3,
    // Rocks: a rock appears every ROCK_EVERY foods, starting at ROCK_START foods.
    ROCK_START: 8,
    ROCK_EVERY: 4,
    ROCK_MAX: 14,
    // Rocks never appear closer than this many cells to the head.
    ROCK_SAFE_DISTANCE: 4,
    // The slow power-up multiplies the tick interval by this factor.
    SLOW_FACTOR: 1.6,
    // Each power-up type has its own color, timer label and spawn weight. An
    // instant power-up acts once when it is picked up and has no timer.
    POWERUPS: {
      double: { color: '#F0C674', label: 'x2', weight: 0.16 },
      slow: { color: '#8FB8DE', label: 'SLOW', weight: 0.1 },
      ghost: { color: '#B8A9C9', label: 'GHOST', weight: 0.1 },
      magnet: { color: '#E07A7A', label: 'MAGNET', weight: 0.13 },
      freeze: { color: '#7FC4D8', label: 'FREEZE', weight: 0.11 },
      // Crusher: until the timer runs out, the snake eats rocks for points.
      crusher: { color: '#A0785A', label: 'CRUSH', weight: 0.14 },
      blast: { color: '#6B5B73', label: 'BLAST', weight: 0.09, instant: true },
      basket: { color: '#C97BB0', label: 'BERRIES', weight: 0.11, instant: true },
      trim: { color: '#8DBF7F', label: 'TRIM', weight: 0.06, instant: true },
    },
    // Points for each rock eaten with the crusher.
    CRUSH_POINTS: 2,
    // The crusher is offered only when at least this many rocks are on the board.
    CRUSH_MIN_ROCKS: 3,
    // Food kinds. Each new food picks one by weight. Most kinds are worth 1
    // point. The rare golden apple is worth 3.
    FOODS: {
      apple: { color: '#E57373', weight: 0.15 },
      cherry: { color: '#D9506A', weight: 0.13 },
      grape: { color: '#9C7BC4', weight: 0.12 },
      melon: { color: '#7FBF7F', weight: 0.11 },
      orange: { color: '#F0A35A', weight: 0.12 },
      strawberry: { color: '#E5677A', weight: 0.11 },
      donut: { color: '#E8A0C0', weight: 0.1 },
      cupcake: { color: '#F2B8C6', weight: 0.1 },
      golden: { color: '#F0C674', weight: 0.06, points: 3 },
    },
    // Magnet: food and berries within this many cells slide toward the head.
    MAGNET_RANGE: 6,
    // Blast: rocks and monsters within this many cells of the head break.
    BLAST_RANGE: 4,
    BERRY_COUNT: 5,
    TRIM_SEGMENTS: 4,
    // Monsters appear after MONSTER_START foods. At most MONSTER_MAX are on the
    // board at once, and fewer early in a game.
    MONSTER_START: 4,
    MONSTER_MAX: 4,
    MONSTER_SPAWN_CHANCE: 0.45,
    // Monsters move on a shared clock. Each kind moves once every "every" steps.
    MONSTER_STEP_MS: 150,
    // Monsters never appear closer than this many cells to the head.
    MONSTER_SAFE_DISTANCE: 7,
    // Every monster can be eaten, and it is worth more than food because it
    // moves. Prey runs from the snake or ignores it. Hunters come toward the
    // snake or bounce around, and they are worth the most.
    MONSTERS: {
      jelly: { name: 'Jelly', color: '#8CC9A0', every: 3, prey: true, points: 5, life: 20000, weight: 0.3 },
      nibbler: { name: 'Nibbler', color: '#D9B77E', every: 2, prey: true, points: 8, life: 18000, weight: 0.25 },
      spiker: { name: 'Spiker', color: '#E58C8A', every: 2, prey: false, points: 10, life: 22000, weight: 0.25 },
      watcher: { name: 'Watcher', color: '#A38CC9', every: 3, prey: false, points: 12, life: 15000, weight: 0.2 },
    },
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
      rock: '#A99A9C',
      rockShade: '#8E7F82',
      rockLight: '#C7BBBC',
      combo: '#E39A7B',
      shield: '#7FB7A4',
      crumb: '#E0B66C',
      berry: '#C97BB0',
      ice: 'rgba(168, 216, 234, 0.55)',
      boost: '#E39A7B',
      wall: '#B7A6A2',
      wallShade: '#9E8D89',
      wallLight: '#CDBFBB',
      // Each portal pair gets the next color in this list.
      portals: ['#9C8AA8', '#E0A86C', '#7FB7A4'],
      perk: '#9C8AA8',
    },
    // localStorage keys for the best score of each mode. The normal mode keeps
    // the original key so that existing high scores are preserved.
    HIGH_SCORE_KEYS: { normal: 'snakeHighScore', endless: 'snakeHighScoreEndless' },
    // Berries from the berry power-up. Each is worth 1 point and fades after a while.
    CRUMB_MAX: 6,
    CRUMB_LIFE_MS: 7000,
    // Boost: trading one segment gives BOOST_TICKS moves at twice the speed.
    BOOST_TICKS: 8,
    BOOST_SPEED_FACTOR: 0.5,
    // Endless mode offers a choice of perks after every PERK_EVERY foods.
    PERK_EVERY: 10,
    // Taps and keys are ignored for this long after the perk screen opens, so a
    // swipe or key press that was already under way does not pick a perk.
    PERK_INPUT_DELAY_MS: 450,
    // Each perk has a name, a short label for the badge row, a description and
    // the highest level it can reach. A perk at its highest level is not offered.
    PERKS: {
      shield: { name: 'Shield', badge: 'SHIELD', max: 3,
        desc: 'Ignore the next bite or rock crash. Stacks up to 3.' },
      longPower: { name: 'Long Charge', badge: 'CHARGE', max: 3,
        desc: 'Power-ups last 50% longer.' },
      rockBreaker: { name: 'Rock Breaker', badge: 'BREAKER', max: 2,
        desc: 'Break 4 rocks now. New rocks come half as often.' },
      longFuse: { name: 'Long Fuse', badge: 'FUSE', max: 3,
        desc: 'The combo window is 4 moves longer.' },
      lucky: { name: 'Lucky Charm', badge: 'LUCKY', max: 2,
        desc: 'Power-ups appear twice as often.' },
      sweetTooth: { name: 'Sweet Tooth', badge: 'SWEET', max: 2,
        desc: 'Every food gives 1 more point.' },
      easyPace: { name: 'Easy Pace', badge: 'PACE', max: 2,
        desc: 'The snake moves 10% slower.' },
    },
  };

  // ============================================================
  // Levels
  // ============================================================
  // Each hand-made level is a 20 by 20 map. "#" is a wall. A matching upper and
  // lower case letter, such as "A" and "a", form a portal pair. The player
  // starts on row 10 moving right, so that row stays free in every map.
  const LEVELS = [
    { id: 'open', name: 'Open', map: null },
    {
      id: 'twin', name: 'Twin Walls',
      map: [
        '....................',
        '....................',
        '......#......#......',
        '......#......#......',
        '......#......#.....A',
        '......#......#......',
        'B.....#......#......',
        '......#......#......',
        '......#......#......',
        '....................',
        '....................',
        '......#......#......',
        '......#......#......',
        '......#......#.....b',
        '......#......#......',
        'a.....#......#......',
        '......#......#......',
        '......#......#......',
        '....................',
        '....................',
      ],
    },
    {
      id: 'ring', name: 'Ring',
      map: [
        '....................',
        '....................',
        '.................a..',
        '....................',
        '....................',
        '.....####..####.....',
        '.....#........#.....',
        '.....#......B.#.....',
        '.....#........#.....',
        '....................',
        '....................',
        '.....#........#.....',
        '.....#..A.....#.....',
        '.....#........#.....',
        '.....####..####.....',
        '....................',
        '....................',
        '..b.................',
        '....................',
        '....................',
      ],
    },
    {
      id: 'fortress', name: 'Fortress',
      map: [
        '##########B#########',
        '#..................#',
        '#..................#',
        '#..................#',
        '#..................#',
        '#...##........##...#',
        '#...##........##...#',
        '#..................#',
        '#..................#',
        '#..................#',
        'A..................a',
        '#..................#',
        '#..................#',
        '#...##........##...#',
        '#...##........##...#',
        '#..................#',
        '#..................#',
        '#..................#',
        '#..................#',
        '##########b#########',
      ],
    },
    {
      // Three portal pairs, so that all three portal symbols appear.
      id: 'cross', name: 'Crossroads',
      map: [
        '....................',
        '.........C..........',
        '..A..............B..',
        '....................',
        '....................',
        '.....###....###.....',
        '.....#........#.....',
        '.....#........#.....',
        '....................',
        '....................',
        '....................',
        '....................',
        '.....#........#.....',
        '.....#........#.....',
        '.....###....###.....',
        '....................',
        '....................',
        '..b..............a..',
        '..........c.........',
        '....................',
      ],
    },
  ];

  // The symbols drawn in the middle of each portal pair, in pair order.
  const PORTAL_SYMBOLS = ['dot', 'triangle', 'square'];

  // Turns a level map into a set of wall cells and a list of portal pairs.
  function parseLevel(level) {
    const walls = new Set();
    const wallCells = [];
    const ends = {};
    if (level.map) {
      level.map.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const ch = row[x];
          if (ch === '#') {
            walls.add(x + ',' + y);
            wallCells.push({ x: x, y: y });
          } else if (/[A-Za-z]/.test(ch)) {
            const id = ch.toUpperCase();
            ends[id] = ends[id] || {};
            ends[id][ch === id ? 'a' : 'b'] = { x: x, y: y };
          }
        }
      });
    }
    const portals = [];
    // Maps the key of each portal cell to the cell at the other end.
    const portalAt = new Map();
    Object.keys(ends).sort().forEach((id, index) => {
      const pair = ends[id];
      if (!pair.a || !pair.b) return;
      // Each pair also gets its own symbol, so that players who cannot tell
      // the colors apart can still match the two ends of a pair.
      portals.push({
        a: pair.a,
        b: pair.b,
        color: Config.COLORS.portals[index % Config.COLORS.portals.length],
        symbol: PORTAL_SYMBOLS[index % PORTAL_SYMBOLS.length],
      });
      portalAt.set(pair.a.x + ',' + pair.a.y, pair.b);
      portalAt.set(pair.b.x + ',' + pair.b.y, pair.a);
    });
    return { id: level.id, name: level.name, walls: walls, wallCells: wallCells, portals: portals, portalAt: portalAt };
  }

  // The selected level is remembered between visits.
  let selectedLevel = Math.max(0, LEVELS.findIndex(l => l.id === localStorage.getItem('snakeLevel')));

  // The selected game mode. "normal" ends the game when the snake bites itself.
  // "endless" cuts the snake at the bite point instead. The choice is remembered.
  // "daily" is the Daily Challenge: Normal rules on a board, food and power-up
  // sequence that are the same for everyone on the same day.
  const MODES = ['normal', 'endless', 'daily'];
  let selectedMode = MODES.includes(localStorage.getItem('snakeMode'))
    ? localStorage.getItem('snakeMode') : 'normal';
  // The rival snake was removed in 1.3.0. Forget its old on or off setting.
  localStorage.removeItem('snakeRival');
  // Whether monsters appear. They are on unless the player turned them off.
  let monstersEnabled = localStorage.getItem('snakeMonsters') !== 'off';

  // ============================================================
  // Daily Challenge
  // ============================================================
  // The local calendar day as YYYY-MM-DD. A new challenge starts at midnight.
  function dayKey(date) {
    const d = date || new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  // The day before the given YYYY-MM-DD day, in the same format.
  function previousDayKey(key) {
    const parts = key.split('-').map(Number);
    return dayKey(new Date(parts[0], parts[1] - 1, parts[2] - 1));
  }

  // Turns a string into a 32-bit seed (FNV-1a hash).
  function hashString(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // A small seeded random number generator (mulberry32). It returns numbers in
  // [0, 1) like Math.random, and the same seed always gives the same sequence.
  function seededRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The random source for gameplay: food, power-ups, rocks, monsters
  // and perks. Effects such as particles keep using Math.random, so that they
  // do not change the gameplay sequence. A Daily Challenge game replaces it
  // with a generator seeded by the day.
  let rng = Math.random;

  // The board of the Daily Challenge changes every day.
  function dailyLevelIndex(key) {
    return hashString('board:' + key) % LEVELS.length;
  }

  // The best Daily Challenge score counts only for the day it was set.
  function loadDailyBest(key) {
    if (localStorage.getItem('snakeDailyBestDay') !== key) return 0;
    return parseInt(localStorage.getItem('snakeDailyBest') || '0', 10);
  }

  // The number of days in a row with at least one finished Daily Challenge.
  // A streak that missed yesterday has ended, so it reads as 0.
  function loadDailyStreak(today) {
    const last = localStorage.getItem('snakeDailyLast');
    const streak = parseInt(localStorage.getItem('snakeDailyStreak') || '0', 10);
    if (last === today || last === previousDayKey(today)) return streak;
    return 0;
  }

  // Records a finished Daily Challenge for the streak and returns the streak.
  function recordDailyPlayed(key) {
    const last = localStorage.getItem('snakeDailyLast');
    let streak = parseInt(localStorage.getItem('snakeDailyStreak') || '0', 10);
    if (last === key) return streak;
    streak = last === previousDayKey(key) ? streak + 1 : 1;
    localStorage.setItem('snakeDailyStreak', String(streak));
    localStorage.setItem('snakeDailyLast', key);
    const best = parseInt(localStorage.getItem('snakeDailyBestStreak') || '0', 10);
    if (streak > best) localStorage.setItem('snakeDailyBestStreak', String(streak));
    return streak;
  }

  function loadHighScore(mode) {
    if (mode === 'daily') return loadDailyBest(dayKey());
    return parseInt(localStorage.getItem(Config.HIGH_SCORE_KEYS[mode]) || '0', 10);
  }

  // Saves the best score of the current game's mode.
  function saveHighScore() {
    if (state.mode === 'daily') {
      localStorage.setItem('snakeDailyBestDay', state.dailyKey);
      localStorage.setItem('snakeDailyBest', String(state.highScore));
      return;
    }
    localStorage.setItem(Config.HIGH_SCORE_KEYS[state.mode], String(state.highScore));
  }

  // ============================================================
  // State
  // ============================================================
  function createInitialState() {
    const cx = Math.floor(Config.GRID_COLS / 2);
    const cy = Math.floor(Config.GRID_ROWS / 2);
    const daily = selectedMode === 'daily';
    const today = dayKey();
    return {
      phase: 'start',
      mode: selectedMode,
      // The day of a Daily Challenge game. It stays fixed if the game runs past midnight.
      dailyKey: daily ? today : null,
      // The Daily Challenge always has the monsters, so that every player faces
      // the same game.
      monstersOn: daily || monstersEnabled,
      score: 0,
      highScore: loadHighScore(selectedMode),
      // The best score when this game started. It is used to announce a new record.
      startBest: loadHighScore(selectedMode),
      snake: {
        segments: [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }],
        direction: { x: 1, y: 0 },
        prevSegments: [],
        interpolation: 0,
        // Segments still to be added, one per move, after eating a monster.
        growPending: 0,
      },
      food: { position: null, kind: 'apple' },
      powerUp: {
        position: null,
        // The type of the power-up on the board: "double", "slow" or "ghost".
        type: 'double',
        despawnTimer: 0,
        active: false,
        // The type of the power-up whose effect is running.
        activeType: null,
        effectTimer: 0,
      },
      rocks: [],
      // The walls and portals of the selected level.
      level: parseLevel(LEVELS[daily ? dailyLevelIndex(today) : selectedLevel]),
      // Berries from the berry power-up. Each one has the kind "berry".
      crumbs: [],
      monsters: [],
      monsterAccumulator: 0,
      monstersEaten: 0,
      rocksCrushed: 0,
      // Screen shake strength. It fades out after a blast.
      shake: 0,
      // Moves left in the current boost.
      boostTicks: 0,
      foodsEaten: 0,
      combo: {
        count: 0,
        best: 0,
        // Ticks left to eat the current food and keep the combo going.
        ticksLeft: 0,
        window: 0,
        // Size boost for the combo label right after the combo goes up.
        pop: 0,
      },
      // The level of each perk taken in this game. The shield value is the
      // number of shield charges that are left.
      perks: {},
      // The three perks on the perk screen, and when the screen opened.
      perkChoices: [],
      perkOpenedAt: 0,
      floatTexts: [],
      // The first-time tip on show, and the tips waiting behind it.
      tip: null,
      tipQueue: [],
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
  const overlayContent = document.getElementById('overlay-content');
  const feedbackLink = document.getElementById('feedback-link');
  const progressButton = document.getElementById('progress-button');
  const progressBack = document.getElementById('progress-back');
  const pauseActions = document.getElementById('pause-actions');
  const muteButton = document.getElementById('mute-button');
  const dpad = document.getElementById('dpad');
  const scoreDisplay = document.getElementById('score-display');
  const highScoreDisplay = document.getElementById('high-score-display');
  const pauseButton = document.getElementById('pause-button');
  // A second pause button in the corner of the arrow pad, within reach of the
  // thumbs on a phone. CSS shows it only where the arrow pad shows.
  const padPause = document.getElementById('pad-pause');
  const modeSelect = document.getElementById('mode-select');
  const modeButtons = Array.from(document.querySelectorAll('.mode-button'));
  const perkSelect = document.getElementById('perk-select');
  const monsterToggle = document.getElementById('monster-toggle');
  const boostButton = document.getElementById('boost-button');
  const levelButton = document.getElementById('level-button');
  const boardPicker = document.getElementById('board-picker');
  const optionRow = document.getElementById('option-row');
  const dailyInfo = document.getElementById('daily-info');

  // Touch devices get "Tap" wording in the pause message instead of keyboard hints.
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  // Players who ask their system for less motion get no screen shake, fewer
  // particles and portals that do not spin.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      // During a game, a swipe anywhere on the page also steers, so that the
      // empty space around the board on a tall phone is useful too. Touches on
      // the board, buttons, links and the overlay keep their own handlers.
      const outsideControls = (e) => {
        const t = e.target;
        return t !== canvas && !(t && t.closest && t.closest('button, a, #overlay'));
      };
      document.addEventListener('touchstart', (e) => {
        if (state.phase !== 'playing' || !outsideControls(e)) return;
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
      }, { passive: true });
      document.addEventListener('touchend', (e) => {
        if (!outsideControls(e)) return;
        this.handleTouchEnd(e);
      }, { passive: false });
      // The arrow pad turns the snake as soon as a button is touched.
      const dirs = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
      for (const btn of document.querySelectorAll('.dpad-button')) {
        const press = (e) => {
          e.preventDefault();
          e.stopPropagation();
          SoundFX.resume();
          btn.classList.add('pressed');
          if (state.phase === 'playing') this.queueDirection(dirs[btn.dataset.dir]);
        };
        const release = (e) => {
          e.preventDefault();
          btn.classList.remove('pressed');
        };
        btn.addEventListener('touchstart', press, { passive: false });
        btn.addEventListener('touchend', release, { passive: false });
        btn.addEventListener('touchcancel', release);
        btn.addEventListener('mousedown', press);
        btn.addEventListener('mouseup', release);
        btn.addEventListener('mouseleave', release);
      }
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

      // The progress screen closes with Escape, Enter, Space or Backspace.
      if (state.phase === 'progress') {
        if (key === 'Escape' || key === 'Enter' || key === ' ' || key === 'Backspace') {
          e.preventDefault();
          leaveToMenu();
        }
        return;
      }

      // On the perk screen, 1, 2 and 3 pick a perk directly. The arrow keys move
      // the highlight, and Space or Enter picks the highlighted perk.
      if (state.phase === 'perk') {
        e.preventDefault();
        const buttons = Array.from(perkSelect.querySelectorAll('.perk-button'));
        const current = buttons.indexOf(document.activeElement);
        if (key === '1' || key === '2' || key === '3') {
          choosePerk(parseInt(key, 10) - 1);
        } else if (key === ' ' || key === 'Enter') {
          choosePerk(current === -1 ? 0 : current);
        } else if (['ArrowUp', 'ArrowLeft', 'w', 'W', 'a', 'A'].includes(key)) {
          buttons[(current - 1 + buttons.length) % buttons.length].focus();
        } else if (['ArrowDown', 'ArrowRight', 's', 'S', 'd', 'D'].includes(key)) {
          buttons[(current + 1) % buttons.length].focus();
        }
        return;
      }

      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        if (state.phase === 'start' || state.phase === 'gameover') {
          startGame();
          return;
        }
      }

      // Space, Shift or B starts a boost while the game is running.
      if ((key === ' ' || key === 'Shift' || key === 'b' || key === 'B') && state.phase === 'playing') {
        e.preventDefault();
        startBoost();
        return;
      }

      // Up and Down choose the level on the start and game over screens.
      // The Daily Challenge has fixed settings, so these keys do nothing there.
      const canChangeOptions = (state.phase === 'start' || state.phase === 'gameover') &&
        selectedMode !== 'daily';
      if (canChangeOptions) {
        if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S', 'l', 'L'].includes(key)) {
          e.preventDefault();
          const step = (key === 'ArrowUp' || key === 'w' || key === 'W') ? -1 : 1;
          selectLevel((selectedLevel + step + LEVELS.length) % LEVELS.length);
          closeBoardPicker();
          return;
        }
      }

      // K turns the monsters on or off on the start and game over screens.
      if ((key === 'k' || key === 'K') && canChangeOptions) {
        setMonstersEnabled(!monstersEnabled);
        return;
      }

      if (key === 'Escape' || key === 'p' || key === 'P') {
        if (state.phase === 'playing' || state.phase === 'paused') {
          togglePause();
          return;
        }
      }

      // On the start and game over screens, the left and right keys step through the modes.
      if (state.phase === 'start' || state.phase === 'gameover') {
        const backKeys = ['ArrowLeft', 'a', 'A'];
        const nextKeys = ['ArrowRight', 'd', 'D'];
        if (backKeys.includes(key) || nextKeys.includes(key)) {
          e.preventDefault();
          const step = backKeys.includes(key) ? -1 : 1;
          const index = MODES.indexOf(selectedMode);
          selectMode(MODES[(index + step + MODES.length) % MODES.length]);
          return;
        }
      }

      if (key === 'm' || key === 'M') {
        toggleMute();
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
        case 'combo': this._combo(t); break;
        case 'rock': this._rock(t); break;
        case 'perk': this._perk(t); break;
        case 'shield': this._shield(t); break;
        case 'boost': this._boost(t); break;
        case 'gulp': this._gulp(t); break;
        case 'crunch': this._crunch(t); break;
        case 'blast': this._blast(t); break;
        case 'freeze': this._freeze(t); break;
        case 'stolen': this._stolen(t); break;
        case 'monster': this._monster(t); break;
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

    // Combo: a short note whose pitch rises with the combo count.
    _combo(t) {
      const step = Math.min(state.combo.count, 8);
      const f = 520 * Math.pow(2, step / 12 * 2);
      this._osc('triangle', f, f * 1.5, 0.08, 0.12, t + 0.04);
    },

    // Rock crash in endless mode: a low thud.
    _rock(t) {
      this._osc('sine', 160, 50, 0.25, 0.25, t);
      this._osc('square', 90, 40, 0.05, 0.2, t);
    },

    // The perk screen opens with a soft rising arpeggio.
    _perk(t) {
      [587, 740, 880, 1175].forEach((f, i) => {
        this._osc('triangle', f, f, 0.07, 0.18, t + i * 0.07);
      });
    },

    // A shield charge is used: a bright ring.
    _shield(t) {
      this._osc('sine', 1320, 990, 0.1, 0.25, t);
      this._osc('triangle', 660, 880, 0.06, 0.2, t);
    },

    // Boost: a quick upward sweep.
    _boost(t) {
      this._osc('sawtooth', 220, 660, 0.05, 0.18, t);
    },

    // A monster is eaten: a quick low-to-high gulp.
    _gulp(t) {
      this._osc('sine', 180, 520, 0.16, 0.12, t);
      this._osc('triangle', 520, 780, 0.06, 0.08, t + 0.1);
    },

    // Crunch: a rough grinding noise over a low thud, for a crushed rock.
    _crunch(t) {
      const len = this.ctx.sampleRate * 0.18;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      // Noise in short bursts sounds like breaking stone.
      for (let i = 0; i < len; i++) {
        const grain = Math.floor(i / (this.ctx.sampleRate * 0.012)) % 2 === 0 ? 1 : 0.35;
        data[i] = (Math.random() * 2 - 1) * grain * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.frequency.exponentialRampToValueAtTime(400, t + 0.18);
      src.buffer = buf;
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      src.connect(filter).connect(g).connect(this.ctx.destination);
      src.start(t);
      this._osc('sine', 140, 45, 0.25, 0.2, t);
      this._osc('square', 70, 35, 0.06, 0.15, t);
    },

    // Blast: a noise burst with a deep drop.
    _blast(t) {
      this._death(t);
      this._osc('sine', 120, 30, 0.3, 0.4, t);
    },

    // Freeze: a high glassy shimmer.
    _freeze(t) {
      [1568, 2093, 1760, 2349].forEach((f, i) => {
        this._osc('sine', f, f * 0.98, 0.05, 0.2, t + i * 0.05);
      });
    },

    // A Nibbler stole the food: a cheeky falling squeak.
    _stolen(t) {
      this._osc('square', 1200, 700, 0.04, 0.1, t);
      this._osc('square', 900, 500, 0.04, 0.1, t + 0.09);
    },

    // A hunter monster appears: a low warble that warns the player.
    _monster(t) {
      this._osc('triangle', 200, 260, 0.08, 0.12, t);
      this._osc('triangle', 260, 180, 0.08, 0.16, t + 0.1);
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
    if (reducedMotion) count = Math.ceil(count / 3);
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

  // Floating text, such as "+3", rises from a cell and fades out.
  function spawnFloatText(cell, text, color) {
    state.floatTexts.push({
      x: cell.x * cellSize + cellSize / 2,
      y: cell.y * cellSize + cellSize / 2,
      text: text,
      color: color,
      life: 1,
    });
  }

  function updateFloatTexts() {
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const f = state.floatTexts[i];
      f.y -= 0.6;
      f.life -= 0.018;
      if (f.life <= 0) state.floatTexts.splice(i, 1);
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
        // A ghost snake is see-through.
        if (isEffect('ghost')) ctx.globalAlpha *= 0.45;

        // Power-up glow in the color of the active power-up
        if (state.powerUp.active && i % 2 === 0) {
          ctx.shadowColor = Config.POWERUPS[state.powerUp.activeType].color;
          ctx.shadowBlur = 6 + Math.sin(state.time * 6) * 3;
        }

        const pad = 1;
        const radius = cellSize * 0.15;
        this.roundRect(pos.x + pad, pos.y + pad, cellSize - pad * 2, cellSize - pad * 2, radius);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;

      // With the crusher, the head shows two stone teeth in front.
      if (isEffect('crusher') && state.phase !== 'start') {
        const hp = this.getInterpolatedPos(segments[0], prevSegments[0], t);
        const d = state.snake.direction;
        const hx = hp.x + cellSize / 2 + d.x * cellSize * 0.36;
        const hy = hp.y + cellSize / 2 + d.y * cellSize * 0.36;
        const side = cellSize * 0.2;
        const tooth = cellSize * 0.3;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = Config.POWERUPS.crusher.color;
        ctx.lineWidth = 1;
        for (const sgn of [-1, 1]) {
          const bx = hx - d.y * side * sgn;
          const by = hy + d.x * side * sgn;
          ctx.beginPath();
          ctx.moveTo(bx - d.y * tooth * 0.5, by + d.x * tooth * 0.5);
          ctx.lineTo(bx + d.y * tooth * 0.5, by - d.x * tooth * 0.5);
          ctx.lineTo(bx + d.x * tooth, by + d.y * tooth);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // A ring around the head shows that a shield charge is ready.
      if (perkLevel('shield') > 0 && state.phase !== 'start') {
        const headPos = this.getInterpolatedPos(segments[0], prevSegments[0], t);
        ctx.save();
        ctx.strokeStyle = Config.COLORS.shield;
        ctx.globalAlpha = 0.55 + Math.sin(state.time * 4) * 0.2;
        ctx.lineWidth = Math.max(1.5, cellSize * 0.08);
        ctx.beginPath();
        ctx.arc(headPos.x + cellSize / 2, headPos.y + cellSize / 2, cellSize * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },

    drawCrumbs() {
      for (const crumb of state.crumbs) {
        // A crumb blinks during its last 1.5 seconds.
        if (crumb.life < 1500 && Math.floor(state.time * 8) % 2 === 0) continue;
        const cx = crumb.x * cellSize + cellSize / 2;
        const cy = crumb.y * cellSize + cellSize / 2;
        if (crumb.kind === 'berry') {
          // A berry is a small cluster of three round fruits with a leaf.
          ctx.fillStyle = Config.COLORS.berry;
          ctx.shadowColor = Config.COLORS.berry;
          ctx.shadowBlur = 5;
          const r = cellSize * 0.13;
          ctx.beginPath();
          ctx.arc(cx - r, cy + r * 0.5, r, 0, Math.PI * 2);
          ctx.arc(cx + r, cy + r * 0.5, r, 0, Math.PI * 2);
          ctx.arc(cx, cy - r * 0.7, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#8DBF7F';
          ctx.beginPath();
          ctx.ellipse(cx + r * 0.9, cy - r * 1.6, r * 0.7, r * 0.35, -0.6, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.fillStyle = Config.COLORS.crumb;
        ctx.shadowColor = Config.COLORS.crumb;
        ctx.shadowBlur = 6;
        this.drawStar(cx, cy, cellSize * 0.1, cellSize * 0.24, 4);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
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
      const kind = state.food.kind || 'apple';
      // A new food pops in, and then it bobs gently.
      const pop = Math.min(1, (state.time - (state.food.born || 0)) / 0.35);
      const scale = pop < 1 ? pop * (1.25 - 0.25 * pop) : 1 + Math.sin(state.time * 4) * 0.05;
      const r = cellSize * 0.4 * scale;
      const bob = Math.sin(state.time * 3) * cellSize * 0.04;
      ctx.save();
      ctx.translate(cx, cy + bob);
      // Soft glow in the food's own color
      ctx.shadowColor = Config.FOODS[kind].color;
      ctx.shadowBlur = kind === 'golden' ? 14 + Math.sin(state.time * 6) * 4 : 6;
      this.drawFoodKind(kind, r);
      ctx.restore();
      ctx.shadowBlur = 0;
    },

    // Draws one food kind centered on the current origin with radius r.
    drawFoodKind(kind, r) {
      const leaf = (x, y, angle) => {
        ctx.fillStyle = '#7FB069';
        ctx.beginPath();
        ctx.ellipse(x, y, r * 0.28, r * 0.13, angle, 0, Math.PI * 2);
        ctx.fill();
      };
      const shine = (x, y, w, h) => {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(x, y, w, h, -0.6, 0, Math.PI * 2);
        ctx.fill();
      };
      ctx.lineCap = 'round';
      if (kind === 'apple' || kind === 'golden') {
        // A round apple with a dip at the top, a stem and a leaf.
        ctx.fillStyle = Config.FOODS[kind].color;
        ctx.beginPath();
        ctx.arc(-r * 0.3, r * 0.08, r * 0.62, 0, Math.PI * 2);
        ctx.arc(r * 0.3, r * 0.08, r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#7A5C45';
        ctx.lineWidth = Math.max(1.2, r * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.45);
        ctx.lineTo(r * 0.08, -r * 0.85);
        ctx.stroke();
        leaf(r * 0.32, -r * 0.72, -0.5);
        shine(-r * 0.4, -r * 0.15, r * 0.16, r * 0.1);
        if (kind === 'golden') {
          // Sparkles around the golden apple.
          ctx.fillStyle = '#FFFFFF';
          const a = state.time * 2;
          for (let k = 0; k < 3; k++) {
            const t = a + (k * Math.PI * 2) / 3;
            this.drawStar(Math.cos(t) * r * 1.05, Math.sin(t) * r * 1.05, r * 0.04, r * 0.16, 4);
            ctx.fill();
          }
        }
      } else if (kind === 'cherry') {
        // Two cherries joined by their stems.
        ctx.strokeStyle = '#7FB069';
        ctx.lineWidth = Math.max(1.2, r * 0.1);
        ctx.beginPath();
        ctx.moveTo(-r * 0.4, r * 0.2);
        ctx.quadraticCurveTo(-r * 0.2, -r * 0.5, r * 0.15, -r * 0.85);
        ctx.moveTo(r * 0.4, r * 0.3);
        ctx.quadraticCurveTo(r * 0.3, -r * 0.4, r * 0.15, -r * 0.85);
        ctx.stroke();
        ctx.fillStyle = Config.FOODS.cherry.color;
        ctx.beginPath();
        ctx.arc(-r * 0.4, r * 0.38, r * 0.4, 0, Math.PI * 2);
        ctx.arc(r * 0.42, r * 0.48, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
        shine(-r * 0.52, r * 0.25, r * 0.1, r * 0.06);
        shine(r * 0.3, r * 0.35, r * 0.1, r * 0.06);
      } else if (kind === 'grape') {
        // A bunch of grapes in three rows with a leaf on top.
        ctx.fillStyle = Config.FOODS.grape.color;
        const g = r * 0.26;
        const spots = [[-2, -1], [0, -1], [2, -1], [-1, 0.7], [1, 0.7], [0, 2.4]];
        ctx.beginPath();
        for (const [gx, gy] of spots) {
          ctx.moveTo(gx * g * 0.95 + g, gy * g * 0.9 - g * 0.2);
          ctx.arc(gx * g * 0.95, gy * g * 0.9 - g * 0.2, g, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.shadowBlur = 0;
        leaf(r * 0.15, -r * 0.75, 0.3);
        shine(-r * 0.55, -r * 0.5, r * 0.08, r * 0.05);
      } else if (kind === 'melon') {
        // A watermelon slice: green rind, red flesh and black seeds.
        ctx.fillStyle = Config.FOODS.melon.color;
        ctx.beginPath();
        ctx.arc(0, -r * 0.3, r * 0.95, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#F2F0D8';
        ctx.beginPath();
        ctx.arc(0, -r * 0.3, r * 0.82, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#EC6F73';
        ctx.beginPath();
        ctx.arc(0, -r * 0.3, r * 0.72, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3F3A3A';
        for (const [sx, sy] of [[-0.35, 0], [0, 0.18], [0.35, 0], [-0.12, -0.12], [0.18, -0.12]]) {
          ctx.beginPath();
          ctx.ellipse(sx * r, sy * r, r * 0.05, r * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'orange') {
        // An orange with a dimpled skin and a small leaf.
        ctx.fillStyle = Config.FOODS.orange.color;
        ctx.beginPath();
        ctx.arc(0, r * 0.08, r * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(180, 100, 40, 0.35)';
        for (const [dx, dy] of [[-0.3, 0.3], [0.25, 0.4], [0.35, -0.05], [-0.05, 0.55], [-0.4, -0.1]]) {
          ctx.beginPath();
          ctx.arc(dx * r, dy * r, r * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
        leaf(r * 0.2, -r * 0.72, -0.4);
        shine(-r * 0.32, -r * 0.2, r * 0.16, r * 0.09);
      } else if (kind === 'strawberry') {
        // A strawberry: a rounded heart shape, seeds and a green cap.
        ctx.fillStyle = Config.FOODS.strawberry.color;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.9);
        ctx.bezierCurveTo(-r * 0.95, r * 0.2, -r * 0.8, -r * 0.6, 0, -r * 0.45);
        ctx.bezierCurveTo(r * 0.8, -r * 0.6, r * 0.95, r * 0.2, 0, r * 0.9);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FBE7A1';
        for (const [dx, dy] of [[-0.3, -0.1], [0.3, -0.1], [0, 0.1], [-0.2, 0.35], [0.2, 0.35], [0, 0.6]]) {
          ctx.beginPath();
          ctx.ellipse(dx * r, dy * r, r * 0.04, r * 0.06, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#7FB069';
        this.drawStar(0, -r * 0.5, r * 0.12, r * 0.38, 5);
        ctx.fill();
      } else if (kind === 'donut') {
        // A donut with pink icing and sprinkles.
        ctx.fillStyle = '#D9A066';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2, true);
        ctx.fill('evenodd');
        ctx.shadowBlur = 0;
        ctx.fillStyle = Config.FOODS.donut.color;
        ctx.beginPath();
        for (let k = 0; k <= 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          const rr = r * (0.72 + Math.sin(k * 2.3) * 0.05);
          if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.moveTo(r * 0.36, 0);
        ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2, true);
        ctx.fill('evenodd');
        const sprinkle = ['#7FC4D8', '#F0C674', '#FFFFFF', '#8DBF7F'];
        ctx.lineWidth = Math.max(1, r * 0.08);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + 0.3;
          const sx = Math.cos(a) * r * 0.55;
          const sy = Math.sin(a) * r * 0.55;
          ctx.strokeStyle = sprinkle[k % sprinkle.length];
          ctx.beginPath();
          ctx.moveTo(sx - Math.cos(a + 1.2) * r * 0.08, sy - Math.sin(a + 1.2) * r * 0.08);
          ctx.lineTo(sx + Math.cos(a + 1.2) * r * 0.08, sy + Math.sin(a + 1.2) * r * 0.08);
          ctx.stroke();
        }
      } else if (kind === 'cupcake') {
        // A cupcake: a striped paper cup, swirled frosting and a cherry on top.
        ctx.fillStyle = '#C9A27E';
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, 0);
        ctx.lineTo(r * 0.6, 0);
        ctx.lineTo(r * 0.42, r * 0.85);
        ctx.lineTo(-r * 0.42, r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = Math.max(1, r * 0.07);
        ctx.beginPath();
        for (const x of [-0.3, 0, 0.3]) {
          ctx.moveTo(x * r * 1.1, r * 0.05);
          ctx.lineTo(x * r * 0.85, r * 0.8);
        }
        ctx.stroke();
        ctx.fillStyle = Config.FOODS.cupcake.color;
        ctx.beginPath();
        ctx.arc(-r * 0.35, -r * 0.05, r * 0.35, 0, Math.PI * 2);
        ctx.arc(r * 0.35, -r * 0.05, r * 0.35, 0, Math.PI * 2);
        ctx.arc(0, -r * 0.35, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D9506A';
        ctx.beginPath();
        ctx.arc(0, -r * 0.82, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
        shine(-r * 0.15, -r * 0.5, r * 0.12, r * 0.07);
      }
    },

    drawPowerUp() {
      const pu = state.powerUp;
      if (!pu.position) return;
      const { x, y } = pu.position;
      const cx = x * cellSize + cellSize / 2;
      const cy = y * cellSize + cellSize / 2;
      const pulse = 1 + Math.sin(state.time * 5) * 0.15;
      const r = cellSize * 0.38 * pulse;
      const color = Config.POWERUPS[pu.type].color;

      // The power-up blinks during its last 1.5 seconds on the board.
      if (pu.despawnTimer < 1500 && Math.floor(state.time * 8) % 2 === 0) return;

      // Glow
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;

      if (pu.type === 'double') {
        // Star shape
        this.drawStar(cx, cy, r * 0.5, r, 5);
        ctx.fill();
      } else if (pu.type === 'slow') {
        // Clock face with two hands
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.5, cellSize * 0.08);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy - r * 0.55);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + r * 0.4, cy);
        ctx.stroke();
      } else if (pu.type === 'ghost') {
        // Ghost: a rounded top, a wavy bottom and two eyes
        const w = r * 0.8;
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.1, w, Math.PI, 0);
        ctx.lineTo(cx + w, cy + r * 0.75);
        for (let k = 0; k < 3; k++) {
          const x0 = cx + w - (k * 2 * w) / 3;
          ctx.quadraticCurveTo(x0 - w / 3, cy + r * 0.35, x0 - (2 * w) / 3, cy + r * 0.75);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx - w * 0.38, cy - r * 0.15, r * 0.15, 0, Math.PI * 2);
        ctx.arc(cx + w * 0.38, cy - r * 0.15, r * 0.15, 0, Math.PI * 2);
        ctx.fill();
      } else {
        this.drawPowerUpIcon(pu.type, cx, cy, r, color);
      }
      ctx.shadowBlur = 0;
    },

    // Icons for the power-ups added after the first three.
    drawPowerUpIcon(type, cx, cy, r, color) {
      ctx.lineCap = 'round';
      if (type === 'magnet') {
        // A horseshoe magnet with light tips.
        ctx.strokeStyle = color;
        ctx.lineWidth = r * 0.42;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.5, Math.PI, 0, true);
        ctx.moveTo(cx - r * 0.5, cy);
        ctx.lineTo(cx - r * 0.5, cy - r * 0.55);
        ctx.moveTo(cx + r * 0.5, cy);
        ctx.lineTo(cx + r * 0.5, cy - r * 0.55);
        ctx.lineCap = 'butt';
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#F5F0EB';
        ctx.fillRect(cx - r * 0.71, cy - r * 0.85, r * 0.42, r * 0.28);
        ctx.fillRect(cx + r * 0.29, cy - r * 0.85, r * 0.42, r * 0.28);
      } else if (type === 'freeze') {
        // A snowflake with six arms.
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, r * 0.18);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + state.time * 0.8;
          const ex = cx + Math.cos(a) * r * 0.85;
          const ey = cy + Math.sin(a) * r * 0.85;
          ctx.moveTo(cx, cy);
          ctx.lineTo(ex, ey);
          const bx = cx + Math.cos(a) * r * 0.5;
          const by = cy + Math.sin(a) * r * 0.5;
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a + 0.8) * r * 0.25, by + Math.sin(a + 0.8) * r * 0.25);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a - 0.8) * r * 0.25, by + Math.sin(a - 0.8) * r * 0.25);
        }
        ctx.stroke();
      } else if (type === 'blast') {
        // A round bomb with a sparking fuse.
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.12, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#C9B3AE';
        ctx.lineWidth = Math.max(1.5, r * 0.14);
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.3, cy - r * 0.4);
        ctx.quadraticCurveTo(cx + r * 0.6, cy - r * 0.95, cx + r * 0.85, cy - r * 0.75);
        ctx.stroke();
        ctx.fillStyle = Math.floor(state.time * 10) % 2 === 0 ? '#F0C674' : '#E39A7B';
        this.drawStar(cx + r * 0.85, cy - r * 0.78, r * 0.1, r * 0.28, 5);
        ctx.fill();
      } else if (type === 'basket') {
        // Three berries.
        const b = r * 0.32;
        ctx.beginPath();
        ctx.arc(cx - b, cy + b * 0.6, b, 0, Math.PI * 2);
        ctx.arc(cx + b, cy + b * 0.6, b, 0, Math.PI * 2);
        ctx.arc(cx, cy - b * 0.9, b, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx - b * 1.3, cy + b * 0.2, b * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'crusher') {
        // A stone hammer: a brown handle and a gray head.
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.6 + Math.sin(state.time * 5) * 0.15);
        ctx.fillStyle = '#7A5C45';
        ctx.fillRect(-r * 0.14, -r * 0.3, r * 0.28, r * 1.35);
        ctx.fillStyle = color;
        this.roundRect(-r * 0.8, -r * 0.85, r * 1.6, r * 0.7, r * 0.16);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(-r * 0.68, -r * 0.78, r * 1.36, r * 0.14);
        ctx.restore();
      } else if (type === 'trim') {
        // Scissors: two crossed blades with round handles.
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, r * 0.18);
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.25, cy + r * 0.15);
        ctx.lineTo(cx + r * 0.7, cy - r * 0.75);
        ctx.moveTo(cx + r * 0.25, cy + r * 0.15);
        ctx.lineTo(cx - r * 0.7, cy - r * 0.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx - r * 0.4, cy + r * 0.45, r * 0.25, 0, Math.PI * 2);
        ctx.moveTo(cx + r * 0.65, cy + r * 0.45);
        ctx.arc(cx + r * 0.4, cy + r * 0.45, r * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
    },

    // Each monster kind has its own shape. A new monster pops into place, and a
    // monster that is about to leave blinks.
    drawMonsters() {
      const frozen = isEffect('freeze');
      for (const m of state.monsters) {
        const info = Config.MONSTERS[m.type];
        const remaining = m.life;
        if (remaining < 2000 && Math.floor(state.time * 8) % 2 === 0) continue;
        const moveMs = info.every * Config.MONSTER_STEP_MS;
        const t = frozen ? 1 : Math.min(1, (state.time - m.movedAt) * 1000 / moveMs);
        const pos = this.getInterpolatedPos(m, m.prev, t);
        const cx = pos.x + cellSize / 2;
        const cy = pos.y + cellSize / 2;
        const grow = Math.min(1, (state.time - m.born) / 0.6);
        const r = cellSize * 0.42 * (grow < 1 ? grow * (1.2 - 0.2 * grow) : 1);
        ctx.save();
        ctx.translate(cx, cy);
        if (m.type === 'jelly') this.drawJelly(r, m);
        else if (m.type === 'nibbler') this.drawNibbler(r, m);
        else if (m.type === 'spiker') this.drawSpiker(r, m);
        else this.drawWatcher(r, m);
        ctx.restore();
        if (frozen) {
          // A frozen monster sits inside a block of ice.
          ctx.fillStyle = Config.COLORS.ice;
          this.roundRect(pos.x + 1, pos.y + 1, cellSize - 2, cellSize - 2, cellSize * 0.2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    },

    // Jelly: a soft green dome that squashes as it hops.
    drawJelly(r, m) {
      const squash = 1 + Math.sin(state.time * 6 + m.seed) * 0.08;
      ctx.scale(1 / squash, squash);
      ctx.fillStyle = Config.MONSTERS.jelly.color;
      ctx.beginPath();
      ctx.arc(0, r * 0.15, r * 0.85, Math.PI, 0);
      ctx.lineTo(r * 0.85, r * 0.55);
      ctx.quadraticCurveTo(0, r * 0.8, -r * 0.85, r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, -r * 0.3, r * 0.18, r * 0.1, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3F5A4A';
      ctx.beginPath();
      ctx.arc(-r * 0.25, r * 0.1, r * 0.1, 0, Math.PI * 2);
      ctx.arc(r * 0.25, r * 0.1, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    },

    // Nibbler: a small round critter with big ears and a thin tail.
    drawNibbler(r, m) {
      const c = Config.MONSTERS.nibbler.color;
      const d = m.dir || { x: 1, y: 0 };
      ctx.strokeStyle = c;
      ctx.lineWidth = Math.max(1, r * 0.1);
      ctx.beginPath();
      ctx.moveTo(-d.x * r * 0.6, -d.y * r * 0.6);
      ctx.quadraticCurveTo(-d.x * r * 1.1 + d.y * r * 0.4, -d.y * r * 1.1 + d.x * r * 0.4,
        -d.x * r * 1.2, -d.y * r * 1.2);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-r * 0.4, -r * 0.45, r * 0.3, 0, Math.PI * 2);
      ctx.arc(r * 0.4, -r * 0.45, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.1, r * 0.65, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8C4C4';
      ctx.beginPath();
      ctx.arc(-r * 0.4, -r * 0.45, r * 0.15, 0, Math.PI * 2);
      ctx.arc(r * 0.4, -r * 0.45, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4A3B2A';
      ctx.beginPath();
      ctx.arc(-r * 0.2, r * 0.05, r * 0.08, 0, Math.PI * 2);
      ctx.arc(r * 0.2, r * 0.05, r * 0.08, 0, Math.PI * 2);
      ctx.arc(0, r * 0.28, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    },

    // Spiker: a turning coral ball with spikes and angry eyes.
    drawSpiker(r, m) {
      ctx.save();
      ctx.rotate(state.time * 2 + m.seed);
      ctx.fillStyle = '#C96F6D';
      this.drawStar(0, 0, r * 0.6, r * 1.0, 8);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = Config.MONSTERS.spiker.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.05, r * 0.16, 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.05, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5A2F2E';
      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.02, r * 0.08, 0, Math.PI * 2);
      ctx.arc(r * 0.2, -r * 0.02, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      // Slanted brows make it look angry.
      ctx.strokeStyle = '#5A2F2E';
      ctx.lineWidth = Math.max(1, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.32);
      ctx.lineTo(-r * 0.08, -r * 0.2);
      ctx.moveTo(r * 0.4, -r * 0.32);
      ctx.lineTo(r * 0.08, -r * 0.2);
      ctx.stroke();
    },

    // Watcher: a floating violet eye whose pupil follows the snake's head.
    drawWatcher(r, m) {
      const bob = Math.sin(state.time * 3 + m.seed) * r * 0.12;
      ctx.translate(0, bob);
      const c = Config.MONSTERS.watcher.color;
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.75, r * 0.5, r * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowColor = c;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
      const head = state.snake.segments[0];
      const dx = head.x - m.x;
      const dy = head.y - m.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      ctx.fillStyle = '#3B2F4A';
      ctx.beginPath();
      ctx.arc((dx / len) * r * 0.22, (dy / len) * r * 0.22, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    },

    // Walls are flat blocks. Neighboring wall cells join into one shape.
    drawWalls() {
      const level = state.level;
      for (const w of level.wallCells) {
        const x = w.x * cellSize;
        const y = w.y * cellSize;
        ctx.fillStyle = Config.COLORS.wallShade;
        ctx.fillRect(x, y + cellSize * 0.12, cellSize, cellSize * 0.88);
        ctx.fillStyle = Config.COLORS.wall;
        ctx.fillRect(x, y, cellSize, cellSize * 0.8);
        // A light top edge where no wall sits above.
        if (!level.walls.has(w.x + ',' + (w.y - 1))) {
          ctx.fillStyle = Config.COLORS.wallLight;
          ctx.fillRect(x, y, cellSize, cellSize * 0.14);
        }
      }
    },

    // A portal is a glowing ring with a slowly turning dashed inner ring. Both
    // ends of a pair share one color.
    // The symbol in the middle of a portal: a dot, a triangle or a square.
    drawPortalSymbol(symbol, cx, cy, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      if (symbol === 'triangle') {
        ctx.moveTo(cx, cy - r * 1.15);
        ctx.lineTo(cx + r * 1.05, cy + r * 0.75);
        ctx.lineTo(cx - r * 1.05, cy + r * 0.75);
        ctx.closePath();
      } else if (symbol === 'square') {
        ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
      } else {
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      ctx.fill();
    },

    drawPortals() {
      for (const portal of state.level.portals) {
        for (const end of [portal.a, portal.b]) {
          const cx = end.x * cellSize + cellSize / 2;
          const cy = end.y * cellSize + cellSize / 2;
          ctx.save();
          ctx.fillStyle = Config.COLORS.background;
          ctx.fillRect(end.x * cellSize, end.y * cellSize, cellSize, cellSize);
          ctx.strokeStyle = portal.color;
          ctx.shadowColor = portal.color;
          ctx.shadowBlur = 8;
          ctx.lineWidth = Math.max(2, cellSize * 0.12);
          ctx.beginPath();
          ctx.arc(cx, cy, cellSize * 0.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.lineWidth = Math.max(1, cellSize * 0.06);
          ctx.setLineDash([cellSize * 0.1, cellSize * 0.09]);
          ctx.lineDashOffset = reducedMotion ? 0 : state.time * cellSize * 0.6;
          ctx.beginPath();
          ctx.arc(cx, cy, cellSize * 0.28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          // The symbol is dark and fills the inner ring, so that it can be read
          // on a phone, where a cell is about 17 pixels wide.
          this.drawPortalSymbol(portal.symbol, cx, cy, cellSize * 0.19, Config.COLORS.text);
          ctx.restore();
        }
      }
    },

    // Rocks are rounded stones with a darker base and a light highlight.
    drawRocks() {
      for (const rock of state.rocks) {
        const x = rock.x * cellSize;
        const y = rock.y * cellSize;
        // A new rock grows into place over its first half second.
        const grow = Math.min(1, (state.time - rock.born) / 0.5);
        const s = cellSize * (0.5 + 0.5 * grow);
        const ox = x + (cellSize - s) / 2;
        const oy = y + (cellSize - s) / 2;
        ctx.fillStyle = Config.COLORS.rockShade;
        this.roundRect(ox + 1, oy + 2, s - 2, s - 2, s * 0.35);
        ctx.fill();
        ctx.fillStyle = Config.COLORS.rock;
        this.roundRect(ox + 1, oy + 1, s - 2, s - 4, s * 0.35);
        ctx.fill();
        ctx.fillStyle = Config.COLORS.rockLight;
        ctx.beginPath();
        ctx.ellipse(ox + s * 0.36, oy + s * 0.32, s * 0.14, s * 0.09, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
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
      const remaining = state.powerUp.effectTimer / powerUpDuration();
      const barW = canvasLogicalSize * 0.3;
      const barH = 4;
      const bx = (canvasLogicalSize - barW) / 2;
      const by = 8;

      ctx.fillStyle = 'rgba(200, 190, 180, 0.3)';
      ctx.fillRect(bx, by, barW, barH);
      const info = Config.POWERUPS[state.powerUp.activeType];
      ctx.fillStyle = info.color;
      ctx.fillRect(bx, by, barW * remaining, barH);

      ctx.fillStyle = Config.COLORS.text;
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(info.label, canvasLogicalSize / 2, by + barH + 14);
    },

    // The combo label and a bar that shows how much of the combo window is left.
    drawCombo() {
      const combo = state.combo;
      if (state.phase === 'start' || combo.count < 2 || combo.ticksLeft <= 0) return;
      const cx = canvasLogicalSize / 2;
      const by = canvasLogicalSize - 12;
      const barW = canvasLogicalSize * 0.22;
      const remaining = combo.ticksLeft / combo.window;
      ctx.fillStyle = 'rgba(200, 190, 180, 0.3)';
      ctx.fillRect(cx - barW / 2, by, barW, 3);
      ctx.fillStyle = Config.COLORS.combo;
      ctx.fillRect(cx - barW / 2, by, barW * remaining, 3);
      const pop = 1 + Math.max(0, combo.pop) * 0.4;
      ctx.font = 'bold ' + Math.round(13 * pop) + 'px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMBO x' + combo.count, cx, by - 5);
    },

    // The first-time tip: a rounded panel near the top of the board, with the
    // text wrapped to fit. It fades in and out.
    drawTip() {
      const tip = state.tip;
      // The pause screen covers the board, so the tip waits until the game resumes.
      if (!tip || state.phase !== 'playing') return;
      const fadeIn = Math.min(1, (TIP_MS - tip.timeLeft) / 200);
      const fadeOut = Math.min(1, tip.timeLeft / 300);
      const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
      const fontSize = Math.max(13, Math.round(canvasLogicalSize * 0.036));
      ctx.font = '600 ' + fontSize + 'px "Segoe UI", sans-serif';
      const maxWidth = canvasLogicalSize * 0.84;
      const lines = [];
      let line = '';
      for (const word of tip.text.split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (line && ctx.measureText(next).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = next;
        }
      }
      if (line) lines.push(line);
      const lineHeight = fontSize * 1.3;
      const padX = fontSize * 0.9;
      const padY = fontSize * 0.6;
      const textWidth = Math.max(...lines.map(l => ctx.measureText(l).width));
      const w = textWidth + padX * 2;
      const h = lines.length * lineHeight + padY * 2;
      const x = (canvasLogicalSize - w) / 2;
      // The panel sits in the half of the board away from the head, so it never
      // hides what is right in front of the snake. At the top it sits below the
      // power-up timer, and at the bottom above the combo bar.
      const headInTop = state.snake.segments[0].y < Config.GRID_ROWS / 2;
      const y = headInTop ? canvasLogicalSize - h - 34 : 34;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.strokeStyle = 'rgba(107, 91, 115, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, 10); else ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = Config.COLORS.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((l, i) => {
        ctx.fillText(l, canvasLogicalSize / 2, y + padY + lineHeight * (i + 0.5));
      });
      ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = 1;
    },

    drawFloatTexts() {
      ctx.textAlign = 'center';
      ctx.font = 'bold 15px "Segoe UI", sans-serif';
      for (const f of state.floatTexts) {
        ctx.globalAlpha = Math.min(1, f.life * 1.5);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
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

    // Small badges in the top left corner list the perks taken in this game.
    drawPerkBadges() {
      if (state.phase === 'start') return;
      const keys = Object.keys(state.perks).filter(k => state.perks[k] > 0);
      if (keys.length === 0) return;
      ctx.save();
      ctx.font = '600 9px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      let x = 8;
      let y = 10;
      for (const key of keys) {
        const level = state.perks[key];
        const text = Config.PERKS[key].badge + (level > 1 ? ' ' + level : '');
        const w = ctx.measureText(text).width + 10;
        if (x + w > canvasLogicalSize * 0.34) {
          x = 8;
          y += 16;
        }
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = key === 'shield' ? Config.COLORS.shield : Config.COLORS.perk;
        this.roundRect(x, y - 6, w, 13, 6);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(text, x + 5, y + 0.5);
        x += w + 4;
      }
      ctx.restore();
    },

    drawModeIndicator() {
      if (state.mode !== 'endless' || state.phase === 'start') return;
      ctx.fillStyle = Config.COLORS.text;
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('ENDLESS', 8, canvasLogicalSize - 8);
    },

    // The HUD sound button shows the mute state, so the board draws nothing.
    drawMuteIndicator() {},

    drawHUD() {
      scoreDisplay.textContent = 'Score: ' + state.score;
      highScoreDisplay.textContent = 'Best: ' + state.highScore;
    },

    render() {
      // A blast shakes the whole board for a moment.
      ctx.save();
      if (state.shake > 0 && !reducedMotion) {
        const amount = state.shake * cellSize * 0.35;
        ctx.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
      }
      this.drawBackground();
      this.drawGrid();
      // The perk badges are drawn under the game pieces so that they never hide
      // food or a power-up in the corner.
      this.drawPerkBadges();
      this.drawWalls();
      this.drawPortals();
      this.drawRocks();
      this.drawFood();
      this.drawPowerUp();
      this.drawCrumbs();
      this.drawMonsters();
      this.drawSnake();
      this.drawParticles();
      this.drawBorder();
      this.drawPowerUpTimer();
      this.drawCombo();
      this.drawFloatTexts();
      this.drawTip();
      this.drawModeIndicator();
      this.drawMuteIndicator();
      ctx.restore();
      this.drawHUD();
    },
  };

  function lerp(a, b, t) { return a + (b - a) * t; }

  // ============================================================
  // Game Logic
  // ============================================================
  function cellKey(c) { return c.x + ',' + c.y; }

  // Every cell that holds the snake, the food, a power-up or a rock.
  function occupiedCells() {
    const occupied = new Set(state.snake.segments.map(cellKey));
    if (state.food.position) occupied.add(cellKey(state.food.position));
    if (state.powerUp.position) occupied.add(cellKey(state.powerUp.position));
    for (const rock of state.rocks) occupied.add(cellKey(rock));
    for (const key of state.level.walls) occupied.add(key);
    for (const key of state.level.portalAt.keys()) occupied.add(key);
    for (const crumb of state.crumbs) occupied.add(cellKey(crumb));
    for (const m of state.monsters) occupied.add(cellKey(m));
    return occupied;
  }

  // Returns a random free cell that passes the optional filter, or null.
  function randomFreeCell(filter) {
    const occupied = occupiedCells();
    const free = [];
    for (let y = 0; y < Config.GRID_ROWS; y++) {
      for (let x = 0; x < Config.GRID_COLS; x++) {
        const c = { x: x, y: y };
        if (!occupied.has(cellKey(c)) && (!filter || filter(c))) free.push(c);
      }
    }
    if (free.length === 0) return null;
    return free[Math.floor(rng() * free.length)];
  }

  // The number of moves between two cells on a board whose edges wrap.
  function wrapDistance(a, b) {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    return Math.min(dx, Config.GRID_COLS - dx) + Math.min(dy, Config.GRID_ROWS - dy);
  }

  function perkLevel(key) {
    return state.perks[key] || 0;
  }

  // How long a power-up effect lasts, including the Long Charge perk.
  function powerUpDuration() {
    return Config.POWERUP_EFFECT_MS * (1 + 0.5 * perkLevel('longPower'));
  }

  function isEffect(type) {
    return state.powerUp.active && state.powerUp.activeType === type;
  }

  function pickFoodKind() {
    let roll = rng();
    for (const kind of Object.keys(Config.FOODS)) {
      roll -= Config.FOODS[kind].weight;
      if (roll <= 0) return kind;
    }
    return 'apple';
  }

  function spawnFood() {
    state.food.position = randomFreeCell();
    state.food.kind = pickFoodKind();
    state.food.born = state.time;
    // Start a new combo window. It is long enough to reach the food along the
    // shortest path, plus a few extra ticks.
    if (state.food.position) {
      const head = state.snake.segments[0];
      state.combo.window = wrapDistance(head, state.food.position) +
        Config.COMBO_SLACK_TICKS + 4 * perkLevel('longFuse');
      state.combo.ticksLeft = state.combo.window;
    }
  }

  function pickPowerUpType() {
    let roll = rng();
    for (const type of Object.keys(Config.POWERUPS)) {
      roll -= Config.POWERUPS[type].weight;
      if (roll <= 0) {
        // The crusher is useless without rocks, so it gives way to the star.
        if (type === 'crusher' && state.rocks.length < Config.CRUSH_MIN_ROCKS) return 'double';
        return type;
      }
    }
    return 'double';
  }

  function maybeSpawnPowerUp() {
    // A new power-up can appear while another one's effect is running.
    if (state.powerUp.position) return;
    // The Lucky Charm perk raises the spawn chance.
    if (rng() > Config.POWERUP_SPAWN_CHANCE * (1 + perkLevel('lucky'))) return;
    const pos = randomFreeCell();
    if (!pos) return;
    state.powerUp.position = pos;
    state.powerUp.type = pickPowerUpType();
    showTip('powerup:' + state.powerUp.type);
    state.powerUp.despawnTimer = Config.POWERUP_DESPAWN_MIN +
      rng() * (Config.POWERUP_DESPAWN_MAX - Config.POWERUP_DESPAWN_MIN);
  }

  // Adds a rock away from the head and out of the snake's straight path, so a
  // new rock never appears right in front of the player.
  function maybeSpawnRock() {
    const n = state.foodsEaten;
    // Each Rock Breaker level adds the base interval again, so rocks come half
    // as often at level 1 and a third as often at level 2.
    const every = Config.ROCK_EVERY * (1 + perkLevel('rockBreaker'));
    if (n < Config.ROCK_START || (n - Config.ROCK_START) % every !== 0) return;
    if (state.rocks.length >= Config.ROCK_MAX) return;
    const head = state.snake.segments[0];
    const dir = state.snake.direction;
    const pos = randomFreeCell((c) => {
      if (wrapDistance(c, head) < Config.ROCK_SAFE_DISTANCE) return false;
      // A rock never blocks the cell in front of a portal.
      for (const portal of state.level.portals) {
        if (wrapDistance(c, portal.a) <= 1 || wrapDistance(c, portal.b) <= 1) return false;
      }
      const inRow = dir.x !== 0 && c.y === head.y;
      const inCol = dir.y !== 0 && c.x === head.x;
      return !inRow && !inCol;
    });
    if (!pos) return;
    state.rocks.push({ x: pos.x, y: pos.y, born: state.time });
    showTip('rock');
  }

  // Called after each food. A food eaten inside the combo window raises the
  // combo, and a higher combo gives more extra points.
  function registerCombo() {
    const combo = state.combo;
    combo.count = combo.ticksLeft > 0 ? combo.count + 1 : 1;
    combo.best = Math.max(combo.best, combo.count);
    if (combo.count >= 2) recordStats({});
    if (combo.count >= 2) {
      combo.pop = 1;
      SoundFX.play('combo');
      showTip('combo');
    }
    return Math.min(combo.count - 1, Config.COMBO_MAX_BONUS);
  }

  function resetCombo() {
    state.combo.count = 0;
    state.combo.ticksLeft = 0;
  }

  const DIRECTIONS = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

  function wrapStep(cell, dir) {
    return {
      x: (cell.x + dir.x + Config.GRID_COLS) % Config.GRID_COLS,
      y: (cell.y + dir.y + Config.GRID_ROWS) % Config.GRID_ROWS,
    };
  }

  // The cell one move away in the given direction. The board edges wrap. A
  // snake that moves onto a portal comes out of the other end of the pair and
  // lands on the next cell in the same direction.
  function stepCell(cell, dir) {
    const next = wrapStep(cell, dir);
    const partner = state.level.portalAt.get(cellKey(next));
    return partner ? wrapStep(partner, dir) : next;
  }

  function updateCrumbs(dt) {
    for (let i = state.crumbs.length - 1; i >= 0; i--) {
      state.crumbs[i].life -= dt;
      if (state.crumbs[i].life <= 0) state.crumbs.splice(i, 1);
    }
  }

  // The board picker takes the place of the option row and shows every board
  // as its own button, so a board is one tap away instead of up to four.
  function openBoardPicker() {
    if (!boardPicker) return;
    boardPicker.innerHTML = '';
    LEVELS.forEach((level, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-button board-choice';
      btn.dataset.index = String(index);
      btn.textContent = level.name;
      btn.setAttribute('aria-pressed', String(index === selectedLevel));
      // A choice must not also start a game, so its events stop here.
      const choose = (e) => {
        e.preventDefault();
        e.stopPropagation();
        chooseBoard(index);
      };
      btn.addEventListener('click', choose);
      btn.addEventListener('touchend', choose, { passive: false });
      boardPicker.appendChild(btn);
    });
    optionRow.classList.add('hidden');
    boardPicker.classList.remove('hidden');
  }

  function closeBoardPicker() {
    if (!boardPicker || boardPicker.classList.contains('hidden')) return;
    boardPicker.classList.add('hidden');
    optionRow.classList.remove('hidden');
  }

  function chooseBoard(index) {
    selectLevel(index);
    closeBoardPicker();
  }

  function selectLevel(index) {
    selectedLevel = index;
    localStorage.setItem('snakeLevel', LEVELS[index].id);
    levelButton.querySelector('.level-name').textContent = LEVELS[index].name;
    // The start screen shows the level behind the overlay, so update it at once.
    if (state.phase === 'start' || state.phase === 'gameover') {
      state.level = parseLevel(LEVELS[index]);
    }
  }

  // ============================================================
  // Points
  // ============================================================
  // Adds points with the double power-up applied, shows them over a cell and
  // saves a new best score at once.
  function addPoints(base, cell, color) {
    const points = base * (isEffect('double') ? 2 : 1);
    state.score += points;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      saveHighScore();
    }
    spawnFloatText(cell, '+' + points, color);
    return points;
  }

  function burstAt(cell, color, count, speed) {
    spawnParticles(cell.x * cellSize + cellSize / 2, cell.y * cellSize + cellSize / 2, color, count, speed);
  }

  // ============================================================
  // Power-ups that act at once
  // ============================================================
  function applyInstantPowerUp(type) {
    const head = state.snake.segments[0];
    if (type === 'blast') {
      // Break every rock and monster near the head. Each monster is worth 2 points.
      state.shake = 1;
      SoundFX.play('blast');
      burstAt(head, '#E39A7B', 30, 3);
      for (let i = state.rocks.length - 1; i >= 0; i--) {
        if (wrapDistance(state.rocks[i], head) <= Config.BLAST_RANGE) {
          burstAt(state.rocks[i], Config.COLORS.rock, 10, 1.6);
          state.rocks.splice(i, 1);
        }
      }
      for (let i = state.monsters.length - 1; i >= 0; i--) {
        const m = state.monsters[i];
        if (wrapDistance(m, head) <= Config.BLAST_RANGE) {
          burstAt(m, Config.MONSTERS[m.type].color, 12, 1.8);
          addPoints(2, m, Config.COLORS.combo);
          state.monsters.splice(i, 1);
        }
      }
    } else if (type === 'basket') {
      // Scatter berries over free cells. Each berry is worth 1 point.
      for (let i = 0; i < Config.BERRY_COUNT; i++) {
        const cell = randomFreeCell((c) => wrapDistance(c, head) > 1);
        if (!cell) break;
        state.crumbs.push({ x: cell.x, y: cell.y, life: Config.CRUMB_LIFE_MS + 2000, kind: 'berry' });
        burstAt(cell, Config.COLORS.berry, 6, 0.8);
      }
    } else if (type === 'trim') {
      // Drop a few tail segments to make room. The snake never gets shorter
      // than its starting length, and the score does not change.
      const segs = state.snake.segments;
      const count = Math.min(Config.TRIM_SEGMENTS, segs.length - Config.INITIAL_LENGTH);
      for (let i = 0; i < count; i++) {
        burstAt(segs.pop(), Config.POWERUPS.trim.color, 5, 1);
        state.snake.prevSegments.pop();
      }
      state.snake.growPending = 0;
    }
  }

  // Crusher: the head grinds a rock to gravel. The rock is gone for good and
  // gives points, with a crunch, flying stone chips and a small shake.
  function eatRock(rockIndex) {
    const rock = state.rocks.splice(rockIndex, 1)[0];
    addPoints(Config.CRUSH_POINTS, rock, Config.POWERUPS.crusher.color);
    burstAt(rock, Config.COLORS.rockShade, 10, 2);
    burstAt(rock, Config.COLORS.rockLight, 8, 1.4);
    state.shake = Math.max(state.shake, 0.35);
    state.rocksCrushed++;
    recordStats({ rocks: 1 });
    SoundFX.play('crunch');
  }

  // Magnet: food and berries near the head slide one cell toward it on each
  // move, if the cell they slide into is free.
  function pullTowardHead() {
    const head = state.snake.segments[0];
    const occupied = occupiedCells();
    const pull = (item) => {
      const d = wrapDistance(item, head);
      if (d <= 1 || d > Config.MAGNET_RANGE) return null;
      let best = null;
      for (const dir of DIRECTIONS) {
        const next = wrapStep(item, dir);
        if (occupied.has(cellKey(next))) continue;
        if (wrapDistance(next, head) < d && (!best || rng() < 0.5)) best = next;
      }
      if (!best) return null;
      occupied.delete(cellKey(item));
      occupied.add(cellKey(best));
      return best;
    };
    if (state.food.position) {
      const next = pull(state.food.position);
      if (next) state.food.position = next;
    }
    for (const crumb of state.crumbs) {
      const next = pull(crumb);
      if (next) {
        crumb.x = next.x;
        crumb.y = next.y;
      }
    }
  }

  // ============================================================
  // Monsters
  // ============================================================
  function pickMonsterType() {
    let roll = rng();
    for (const type of Object.keys(Config.MONSTERS)) {
      roll -= Config.MONSTERS[type].weight;
      if (roll <= 0) return type;
    }
    return 'jelly';
  }

  // Called after each food. More monsters may be on the board as the game goes on.
  function maybeSpawnMonster() {
    if (!state.monstersOn) return;
    const n = state.foodsEaten;
    if (n < Config.MONSTER_START) return;
    const cap = Math.min(Config.MONSTER_MAX, 1 + Math.floor((n - Config.MONSTER_START) / 8));
    if (state.monsters.length >= cap) return;
    if (rng() > Config.MONSTER_SPAWN_CHANCE) return;
    const head = state.snake.segments[0];
    const cell = randomFreeCell((c) => wrapDistance(c, head) >= Config.MONSTER_SAFE_DISTANCE);
    if (!cell) return;
    const type = pickMonsterType();
    const info = Config.MONSTERS[type];
    state.monsters.push({
      type: type,
      x: cell.x,
      y: cell.y,
      prev: null,
      // A Spiker moves diagonally. The other kinds pick a direction each move.
      dir: type === 'spiker'
        ? { x: rng() < 0.5 ? 1 : -1, y: rng() < 0.5 ? 1 : -1 }
        : { x: 1, y: 0 },
      steps: 0,
      life: info.life,
      born: state.time,
      movedAt: state.time,
      seed: rng() * 10,
    });
    burstAt(cell, info.color, 10, 1);
    spawnFloatText(cell, info.name, info.color);
    showTip('monster:' + type);
    if (!info.prey) SoundFX.play('monster');
  }

  // Cells a monster cannot enter. The snake's head is handled separately,
  // because a hunter attacks it and prey runs from it.
  function monsterBlockedCells(self) {
    const blocked = new Set();
    state.snake.segments.forEach((seg, i) => { if (i > 0) blocked.add(cellKey(seg)); });
    for (const rock of state.rocks) blocked.add(cellKey(rock));
    for (const key of state.level.walls) blocked.add(key);
    for (const key of state.level.portalAt.keys()) blocked.add(key);
    for (const m of state.monsters) if (m !== self) blocked.add(cellKey(m));
    for (const crumb of state.crumbs) blocked.add(cellKey(crumb));
    if (state.powerUp.position) blocked.add(cellKey(state.powerUp.position));
    // Only a Nibbler may step onto the food, because it steals it.
    if (state.food.position && self.type !== 'nibbler') blocked.add(cellKey(state.food.position));
    return blocked;
  }

  // Chooses the next cell for a monster, or null to stay in place.
  function chooseMonsterMove(m) {
    const head = state.snake.segments[0];
    const headKey = cellKey(head);
    const blocked = monsterBlockedCells(m);
    const free = (c) => !blocked.has(cellKey(c));

    if (m.type === 'spiker') {
      // Bounce: try the same diagonal, then flip one or both parts of it.
      const d = m.dir;
      const options = [d, { x: -d.x, y: d.y }, { x: d.x, y: -d.y }, { x: -d.x, y: -d.y }];
      for (const o of options) {
        const next = wrapStep(m, o);
        if (cellKey(next) === headKey || free(next)) {
          m.dir = o;
          return next;
        }
      }
      return null;
    }

    if (m.type === 'watcher') {
      // Drift one cell closer to the head, around anything in the way.
      const options = DIRECTIONS.map(dir => ({ dir: dir, cell: wrapStep(m, dir) }))
        .filter(o => cellKey(o.cell) === headKey || free(o.cell))
        .sort((a, b) => wrapDistance(a.cell, head) - wrapDistance(b.cell, head));
      if (options.length === 0 || wrapDistance(options[0].cell, head) >= wrapDistance(m, head)) return null;
      m.dir = options[0].dir;
      return options[0].cell;
    }

    // Prey never steps onto the head.
    const options = DIRECTIONS.map(dir => ({ dir: dir, cell: wrapStep(m, dir) }))
      .filter(o => cellKey(o.cell) !== headKey && free(o.cell));
    if (options.length === 0) return null;

    if (m.type === 'nibbler') {
      // Run from a nearby head, otherwise head for the food.
      const near = wrapDistance(m, head) <= 3;
      const target = state.food.position;
      options.sort((a, b) => near
        ? wrapDistance(b.cell, head) - wrapDistance(a.cell, head)
        : (target ? wrapDistance(a.cell, target) - wrapDistance(b.cell, target) : 0));
      if (!near && rng() < 0.15) {
        const o = options[Math.floor(rng() * options.length)];
        m.dir = o.dir;
        return o.cell;
      }
      m.dir = options[0].dir;
      return options[0].cell;
    }

    // Jelly: wander, and sometimes sit still.
    if (rng() < 0.3) return null;
    const o = options[Math.floor(rng() * options.length)];
    m.dir = o.dir;
    return o.cell;
  }

  function removeMonster(m) {
    const index = state.monsters.indexOf(m);
    if (index !== -1) state.monsters.splice(index, 1);
  }

  // The snake's head and a monster meet. The snake always eats the monster,
  // whichever of them moved. The snake grows by one segment. Returns true so
  // that the caller can go on with the move.
  function meetMonster(m) {
    const info = Config.MONSTERS[m.type];
    removeMonster(m);
    addPoints(info.points, m, info.prey ? info.color : Config.COLORS.combo);
    state.snake.growPending += 1;
    state.monstersEaten++;
    recordStats({ monsters: 1 });
    burstAt(m, info.color, info.prey ? 14 : 22, info.prey ? 1.3 : 1.8);
    if (!info.prey) {
      // Eating a hunter is a big moment, so the board shakes a little.
      state.shake = Math.max(state.shake, 0.4);
      burstAt(m, '#FFFFFF', 8, 1.4);
    }
    SoundFX.play('gulp');
    return true;
  }

  function monsterStep() {
    const head = state.snake.segments[0];
    for (const m of state.monsters.slice()) {
      if (state.phase !== 'playing') return;
      // A monster stays still while it pops into place.
      if (state.time - m.born < 0.7) continue;
      m.steps++;
      if (m.steps % Config.MONSTERS[m.type].every !== 0) continue;
      const next = chooseMonsterMove(m);
      if (!next) continue;
      if (next.x === head.x && next.y === head.y) {
        // A hunter moved onto the head, and the snake eats it.
        meetMonster(m);
        continue;
      }
      m.prev = { x: m.x, y: m.y };
      m.x = next.x;
      m.y = next.y;
      m.movedAt = state.time;
      const food = state.food.position;
      if (m.type === 'nibbler' && food && food.x === m.x && food.y === m.y) {
        // The Nibbler steals the food and runs off with it.
        spawnFloatText(food, 'Stolen!', Config.MONSTERS.nibbler.color);
        burstAt(food, Config.COLORS.food, 10, 1.2);
        removeMonster(m);
        resetCombo();
        SoundFX.play('stolen');
        spawnFood();
      }
    }
  }

  function updateMonsters(dt) {
    for (let i = state.monsters.length - 1; i >= 0; i--) {
      const m = state.monsters[i];
      m.life -= dt;
      if (m.life <= 0) {
        burstAt(m, Config.MONSTERS[m.type].color, 8, 0.8);
        state.monsters.splice(i, 1);
      }
    }
    // Frozen monsters do not move.
    if (isEffect('freeze')) return;
    state.monsterAccumulator += dt;
    while (state.monsterAccumulator >= Config.MONSTER_STEP_MS && state.phase === 'playing') {
      state.monsterAccumulator -= Config.MONSTER_STEP_MS;
      monsterStep();
    }
  }

  function setMonstersEnabled(enabled) {
    monstersEnabled = enabled;
    localStorage.setItem('snakeMonsters', enabled ? 'on' : 'off');
    monsterToggle.setAttribute('aria-pressed', String(enabled));
    monsterToggle.querySelector('.monster-state').textContent = enabled ? 'On' : 'Off';
  }

  // ============================================================
  // Boost
  // ============================================================
  // The snake gives up its last segment for a short burst of speed. A snake at
  // its starting length cannot boost, and a boost cannot start during another.
  function canBoost() {
    return state.phase === 'playing' && state.boostTicks === 0 &&
      state.snake.segments.length > Config.INITIAL_LENGTH;
  }

  function startBoost() {
    if (!canBoost()) return;
    const tail = state.snake.segments.pop();
    state.snake.prevSegments.pop();
    spawnParticles(tail.x * cellSize + cellSize / 2, tail.y * cellSize + cellSize / 2,
      Config.COLORS.boost, 8, 1.2);
    state.boostTicks = Config.BOOST_TICKS;
    SoundFX.play('boost');
  }

  function updateBoostButton() {
    const inGame = state.phase === 'playing' || state.phase === 'paused';
    // The arrow pad is dimmed when there is no game to steer.
    if (dpad) dpad.classList.toggle('idle', state.phase !== 'playing');
    boostButton.classList.toggle('hidden', !inGame);
    boostButton.disabled = !canBoost();
    boostButton.classList.toggle('active', state.boostTicks > 0);
  }

  // ============================================================
  // Perks (Endless mode)
  // ============================================================
  // Picks up to three different perks that have not reached their highest level.
  function rollPerkChoices() {
    const pool = Object.keys(Config.PERKS).filter(k => perkLevel(k) < Config.PERKS[k].max);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3);
  }

  function offerPerks() {
    const choices = rollPerkChoices();
    if (choices.length === 0) return;
    state.phase = 'perk';
    state.perkChoices = choices;
    state.perkOpenedAt = performance.now();
    Input.directionQueue = [];
    updatePauseButton();
    perkSelect.innerHTML = '';
    choices.forEach((key, index) => {
      const info = Config.PERKS[key];
      const next = perkLevel(key) + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'perk-button';
      btn.innerHTML =
        '<span class="perk-key">' + (index + 1) + '</span>' +
        '<span class="perk-text"><span class="perk-name">' + info.name +
        (info.max > 1 ? ' <span class="perk-level">' + next + '/' + info.max + '</span>' : '') +
        '</span><span class="perk-desc">' + info.desc + '</span></span>';
      const pick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        choosePerk(index);
      };
      btn.addEventListener('click', pick);
      btn.addEventListener('touchend', pick, { passive: false });
      perkSelect.appendChild(btn);
    });
    const message = isTouchDevice ? 'Tap a perk to keep it for this game' : 'Press 1, 2 or 3, or click a perk';
    showOverlay(state.foodsEaten + ' foods eaten', message, false);
    overlayTitle.classList.add('perk-title');
    perkSelect.classList.remove('hidden');
    SoundFX.play('perk');
  }

  function choosePerk(index) {
    if (state.phase !== 'perk') return;
    if (performance.now() - state.perkOpenedAt < Config.PERK_INPUT_DELAY_MS) return;
    const key = state.perkChoices[index];
    if (!key) return;
    state.perks[key] = perkLevel(key) + 1;
    applyPerk(key);
    perkSelect.classList.add('hidden');
    overlayTitle.classList.remove('perk-title');
    if (document.activeElement) document.activeElement.blur();
    const head = state.snake.segments[0];
    spawnFloatText(head, Config.PERKS[key].name, Config.COLORS.perk);
    spawnParticles(head.x * cellSize + cellSize / 2, head.y * cellSize + cellSize / 2,
      Config.COLORS.perk, 16, 1.4);
    state.phase = 'playing';
    hideOverlay();
    updatePauseButton();
    SoundFX.play('powerup');
  }

  // Applies the part of a perk that takes effect at once. The other perks are
  // read where they matter, through perkLevel().
  function applyPerk(key) {
    if (key === 'rockBreaker') {
      // Break the four rocks that are closest to the head.
      const head = state.snake.segments[0];
      state.rocks.sort((a, b) => wrapDistance(a, head) - wrapDistance(b, head));
      for (const rock of state.rocks.splice(0, 4)) {
        spawnParticles(rock.x * cellSize + cellSize / 2, rock.y * cellSize + cellSize / 2,
          Config.COLORS.rock, 10, 1.4);
      }
    } else if (key === 'easyPace') {
      updateSpeed();
    } else if (key === 'longPower' && state.powerUp.active) {
      // A running power-up gets the extra time as well.
      state.powerUp.effectTimer += Config.POWERUP_EFFECT_MS * 0.5;
    }
  }

  // Uses one shield charge, if there is one. Returns true when the crash is ignored.
  function useShield() {
    if (perkLevel('shield') <= 0) return false;
    state.perks.shield--;
    const head = state.snake.segments[0];
    spawnParticles(head.x * cellSize + cellSize / 2, head.y * cellSize + cellSize / 2,
      Config.COLORS.shield, 18, 1.6);
    spawnFloatText(head, 'SHIELD', Config.COLORS.shield);
    SoundFX.play('shield');
    return true;
  }

  // Sets the tick interval from the points earned since the last speed reset.
  // The Easy Pace perk makes every tick longer.
  function updateSpeed() {
    const speedLevel = Math.floor(state.speedScore / Config.SPEED_INCREASE_INTERVAL);
    const base = Math.max(
      Config.MIN_TICK_MS,
      Config.BASE_TICK_MS - speedLevel * Config.SPEED_INCREASE_MS
    );
    state.tickInterval = base * (1 + 0.1 * perkLevel('easyPace'));
  }

  function startGame() {
    // A Daily Challenge game uses the generator for its day. Seed it before the
    // first food is placed.
    rng = selectedMode === 'daily' ? seededRandom(hashString('daily:' + dayKey())) : Math.random;
    state = createInitialState();
    spawnFood();
    state.phase = 'playing';
    recordStats({ games: 1 });
    showTip('start');
    // Announce achievements that were earned but never reached the screen,
    // for example when the game ended right after they were earned.
    for (const a of loadUnlocked()) showTip('achievement:' + a);
    if (state.level.walls.size > 0) showTip('walls');
    // One history entry per game, so that the back button pauses instead of
    // leaving the app. A restart reuses the entry that is already there.
    pushHistoryEntry();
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
    // The pause screen has a title and three buttons. On a computer the message
    // line reminds the player of the key; on a phone it stays empty.
    showOverlay('Paused', isTouchDevice ? '' : 'Esc or P resumes', false, 'paused');
    updatePauseButton();
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    state.phase = 'playing';
    hideOverlay();
    updatePauseButton();
  }

  // Adds the history entry that the back button uses up, unless it is already
  // there. A game and the progress screen each need one, so that the back
  // button returns to the start screen instead of leaving the app.
  function pushHistoryEntry() {
    if (window.history && history.pushState && !(history.state && history.state.greedySnake)) {
      history.pushState({ greedySnake: 'game' }, '');
    }
  }

  // Returns to the start screen from a button or a key, and drops the history
  // entry, so that the next back leaves as usual.
  function leaveToMenu() {
    goToMenu();
    if (window.history && history.state && history.state.greedySnake) history.back();
  }

  // Leaves the current game and returns to the start screen. The run is not
  // scored, the same as quitting.
  function goToMenu() {
    // Keep the best score and length of the game that is being left.
    if (state.phase === 'paused' || state.phase === 'playing') recordStats({});
    state = createInitialState();
    selectMode(selectedMode);
    showOverlay('Greedy Snake', startMessage(), true, 'start');
    updatePauseButton();
  }

  function toggleMute() {
    state.muted = !state.muted;
    localStorage.setItem('snakeMuted', String(state.muted));
    updateMuteButton();
  }

  function updateMuteButton() {
    if (!muteButton) return;
    muteButton.dataset.state = state.muted ? 'muted' : 'sound';
    muteButton.setAttribute('aria-pressed', String(!state.muted));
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
    if (padPause) {
      padPause.classList.toggle('hidden', !inGame);
      padPause.dataset.state = pauseButton.dataset.state;
      padPause.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
    }
  }

  function gameOver() {
    state.phase = 'gameover';
    updatePauseButton();
    // The best score is saved as soon as it is reached, so compare against the
    // best score from before this game to know whether this game set a record.
    const newRecord = state.score > state.startBest;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      saveHighScore();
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

    // A finished Daily Challenge counts toward the streak.
    const streak = state.mode === 'daily' ? recordDailyPlayed(state.dailyKey) : 0;
    recordStats({});

    SoundFX.play('death');
    showOverlay('Game Over', playAgainMessage(), true, 'gameover');
    overlayScore.classList.remove('hidden');
    // Each part is one line on the game over screen.
    overlayScore.innerHTML = [
      newRecord ? '<span class="new-record">New best!</span>' : '',
      // The best score is already on the score line above the board.
      '<span class="score-line">Score: ' + state.score + '</span>',
      state.mode === 'daily'
        ? '<span class="stat-line">Daily streak: ' + dayCount(streak) + '</span>'
        : '',
      // Statistics that are zero say nothing, so they are left out, and the
      // line is left out when no statistic is left.
      statsLine([
        state.combo.best >= 2 ? 'Longest combo: x' + state.combo.best : null,
        state.monstersEaten > 0 ? 'Monsters eaten: ' + state.monstersEaten : null,
        state.rocksCrushed > 0 ? 'Rocks crushed: ' + state.rocksCrushed : null,
      ]),
    ].filter(Boolean).join('<br>');
    fitOverlay();
  }

  // Endless mode: the head bit segment `index`. That segment and every segment
  // behind it are removed, and the game continues with the shorter snake.
  // The score drops to match the new length, and the speed returns to the
  // starting speed.
  function cutSnake(index, sound) {
    const removed = state.snake.segments.splice(index);
    // After this tick the head moves forward and the last segment is dropped,
    // so the snake will be `index` segments long.
    state.score = Math.max(0, index - Config.INITIAL_LENGTH);
    state.speedScore = 0;
    updateSpeed();
    resetCombo();
    for (const seg of removed) {
      const px = seg.x * cellSize + cellSize / 2;
      const py = seg.y * cellSize + cellSize / 2;
      spawnParticles(px, py, Config.COLORS.snake.body, 3, 1.2);
    }
    SoundFX.play(sound || 'cut');
  }

  // Endless mode: the head crashed into a rock. The rock breaks, and the snake
  // loses its back half with the same score and speed rules as a bite.
  function crashIntoRock(rockIndex) {
    const rock = state.rocks.splice(rockIndex, 1)[0];
    spawnParticles(rock.x * cellSize + cellSize / 2, rock.y * cellSize + cellSize / 2,
      Config.COLORS.rock, 14, 1.6);
    const len = state.snake.segments.length;
    cutSnake(Math.max(Config.INITIAL_LENGTH, Math.floor(len / 2)), 'rock');
  }

  // The snake reverses so that its tail becomes its head. It then moves in the
  // free direction closest to the reverse of its old direction.
  function turnAround() {
    const snake = state.snake;
    snake.segments.reverse();
    snake.prevSegments = snake.segments.map(s => ({ x: s.x, y: s.y }));
    Input.directionQueue = [];
    const head = snake.segments[0];
    const body = new Set(snake.segments.map(cellKey));
    // The "0 - value" form avoids a negative zero in the direction.
    const reverse = { x: 0 - snake.direction.x, y: 0 - snake.direction.y };
    const options = [reverse].concat(DIRECTIONS.filter(d => !(d.x === reverse.x && d.y === reverse.y)));
    const free = options.find(d => {
      const key = cellKey(stepCell(head, d));
      return !state.level.walls.has(key) && !body.has(key);
    });
    snake.direction = free || reverse;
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
    const newHead = stepCell(head, snake.direction);

    // A boost lasts a fixed number of moves and leaves a short trail.
    if (state.boostTicks > 0) {
      state.boostTicks--;
      spawnParticles(head.x * cellSize + cellSize / 2, head.y * cellSize + cellSize / 2,
        Config.COLORS.boost, 2, 0.5);
    }

    // The combo window counts down one tick per move.
    if (state.combo.ticksLeft > 0) {
      state.combo.ticksLeft--;
      if (state.combo.ticksLeft === 0) state.combo.count = 0;
    }

    // A ghost snake passes through rocks and through its own body.
    const ghost = isEffect('ghost');

    // Wall collision. Walls never break, and a ghost cannot pass them either.
    // Normal mode ends. In Endless mode the snake loses its back half and turns
    // around. A shield turns the snake around without the cut.
    if (state.level.walls.has(cellKey(newHead))) {
      if (useShield()) {
        turnAround();
      } else if (state.mode !== 'endless') {
        gameOver();
        return;
      } else {
        cutSnake(Math.max(Config.INITIAL_LENGTH, Math.floor(snake.segments.length / 2)), 'rock');
        turnAround();
      }
      snake.interpolation = 0;
      return;
    }

    // Rock collision. With the crusher, the snake eats the rock for points.
    const crusher = isEffect('crusher');
    const rockIndex = (ghost && !crusher) ? -1 : state.rocks.findIndex(r => r.x === newHead.x && r.y === newHead.y);
    if (rockIndex !== -1) {
      if (crusher) {
        eatRock(rockIndex);
      } else if (useShield()) {
        // The shield breaks the rock and the snake keeps its full length.
        const rock = state.rocks.splice(rockIndex, 1)[0];
        spawnParticles(rock.x * cellSize + cellSize / 2, rock.y * cellSize + cellSize / 2,
          Config.COLORS.rock, 14, 1.6);
      } else if (state.mode !== 'endless') {
        gameOver();
        return;
      } else {
        crashIntoRock(rockIndex);
      }
    }

    // Monster collision. Prey is eaten, and a hunter hurts the snake.
    const monster = state.monsters.find(m => m.x === newHead.x && m.y === newHead.y);
    if (monster && !meetMonster(monster)) return;

    // Self-collision check.
    // The tail moves away on this tick unless the snake eats, so the cell the
    // tail is leaving is free. Only include the tail when the snake will grow.
    const willGrow = state.food.position !== null &&
      newHead.x === state.food.position.x && newHead.y === state.food.position.y;
    const tailStays = willGrow || snake.growPending > 0;
    const checkLength = ghost ? 0 : (tailStays ? snake.segments.length : snake.segments.length - 1);
    for (let i = 0; i < checkLength; i++) {
      if (snake.segments[i].x === newHead.x && snake.segments[i].y === newHead.y) {
        // A shield lets the head pass over the body once.
        if (useShield()) break;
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
      // The double power-up doubles the base point and the combo bonus.
      // The speed follows the base points only, so a long combo does not make
      // the snake faster.
      const multiplier = isEffect('double') ? 2 : 1;
      const bonus = registerCombo();
      const base = Config.FOODS[state.food.kind].points || 1;
      const points = (base + bonus + perkLevel('sweetTooth')) * multiplier;
      state.score += points;
      state.speedScore += multiplier;
      state.foodsEaten++;
      recordStats({ foods: 1 });
      spawnFloatText(state.food.position, '+' + points,
        bonus > 0 ? Config.COLORS.combo : Config.COLORS.text);
      // Save a new best score at once. An endless game never reaches the game
      // over screen, and a later bite can lower the score again.
      if (state.score > state.highScore) {
        state.highScore = state.score;
        saveHighScore();
      }

      // Eat particles
      const fx = state.food.position.x * cellSize + cellSize / 2;
      const fy = state.food.position.y * cellSize + cellSize / 2;
      const foodColor = Config.FOODS[state.food.kind].color;
      spawnParticles(fx, fy, foodColor, state.food.kind === 'golden' ? 22 : 10, 1);

      SoundFX.play('eat');
      maybeSpawnRock();
      spawnFood();
      maybeSpawnPowerUp();
      maybeSpawnMonster();

      // Speed progression
      updateSpeed();
    } else if (snake.growPending > 0) {
      // The snake grows by one segment after eating a monster.
      snake.growPending--;
    } else {
      snake.segments.pop();
    }

    // Crumb and berry collision: each is worth 1 point, or 2 with the double power-up.
    const crumbIndex = state.crumbs.findIndex(c => c.x === newHead.x && c.y === newHead.y);
    if (crumbIndex !== -1) {
      const crumb = state.crumbs.splice(crumbIndex, 1)[0];
      const color = crumb.kind === 'berry' ? Config.COLORS.berry : Config.COLORS.crumb;
      addPoints(1, crumb, color);
      burstAt(crumb, color, 6, 0.8);
      SoundFX.play('eat');
    }

    // Power-up collision
    if (state.powerUp.position && newHead.x === state.powerUp.position.x && newHead.y === state.powerUp.position.y) {
      const px = state.powerUp.position.x * cellSize + cellSize / 2;
      const py = state.powerUp.position.y * cellSize + cellSize / 2;
      spawnParticles(px, py, Config.POWERUPS[state.powerUp.type].color, 15, 1.2);
      spawnFloatText(state.powerUp.position, Config.POWERUPS[state.powerUp.type].label,
        Config.COLORS.text);
      state.powerUp.position = null;
      if (Config.POWERUPS[state.powerUp.type].instant) {
        SoundFX.play('powerup');
        applyInstantPowerUp(state.powerUp.type);
      } else {
        // A timed power-up replaces the effect that is running.
        state.powerUp.active = true;
        state.powerUp.activeType = state.powerUp.type;
        state.powerUp.effectTimer = powerUpDuration();
        SoundFX.play(state.powerUp.type === 'freeze' ? 'freeze' : 'powerup');
      }
    }

    // The magnet pulls nearby food and berries toward the head.
    if (isEffect('magnet')) pullTowardHead();

    // Reset interpolation
    snake.interpolation = 0;

    // Endless mode offers a perk after every PERK_EVERY foods.
    if (willGrow && state.mode === 'endless' && state.foodsEaten > 0 &&
        state.foodsEaten % Config.PERK_EVERY === 0) {
      offerPerks();
    }
  }

  // ============================================================
  // Overlay Helpers
  // ============================================================
  // The mode buttons are shown only on the start and game over screens.
  // Shrinks the overlay text and buttons when they are taller or wider than the
  // board, which happens on small phones on the game over screen. A CSS scale
  // keeps every line visible and leaves the layout itself unchanged.
  function fitOverlay() {
    const content = overlayContent;
    if (!content || !overlay.clientHeight) return;
    content.style.transform = '';
    // The progress screen fills the overlay and scrolls its list, so its text
    // is never scaled down.
    if (overlay.dataset.screen === 'progress') return;
    const room = overlay.clientHeight - 12;
    const wide = overlay.clientWidth - 8;
    const scale = Math.min(1, room / content.offsetHeight, wide / content.offsetWidth);
    if (scale < 1) content.style.transform = 'scale(' + scale.toFixed(3) + ')';
  }

  // `screen` names the screen ("start", "paused", "gameover" or "perk"). The
  // style sheet uses it to leave out text that a screen does not need.
  function showOverlay(title, message, showModes, screen) {
    overlay.dataset.screen = screen || (showModes ? 'start' : 'perk');
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    pauseActions.classList.toggle('hidden', screen !== 'paused');
    overlayScore.classList.add('hidden');
    modeSelect.classList.toggle('hidden', !showModes);
    // The feedback link shows with the mode buttons, on the start and game over screens.
    if (feedbackLink) feedbackLink.classList.toggle('hidden', !showModes);
    if (progressButton) {
      progressButton.classList.toggle('hidden', !showModes);
      updateProgressButton();
    }
    if (progressBack) progressBack.classList.toggle('hidden', screen !== 'progress');
    updateModeOptions(showModes);
    perkSelect.classList.add('hidden');
    overlay.classList.remove('faded');
    fitOverlay();
  }

  function startMessage() {
    return isTouchDevice ? 'Tap a mode to start' : 'Arrow keys choose a mode, Space starts';
  }

  // The game over screen says how to play again, because the mode buttons
  // below it are what start the next game.
  function playAgainMessage() {
    return isTouchDevice ? 'Tap a mode to play again' : 'Space plays again';
  }

  // "1 day" or "5 days". The no-break space keeps the number and the word on
  // one line, so a wrapped line never leaves "day" alone.
  function dayCount(n) {
    return n + '\u00A0' + (n === 1 ? 'day' : 'days');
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
    // The board behind the overlay shows the board of the selected mode.
    if (state.phase === 'start' || state.phase === 'gameover') {
      state.level = parseLevel(LEVELS[mode === 'daily' ? dailyLevelIndex(dayKey()) : selectedLevel]);
      updateModeOptions(true);
    }
  }

  // On the start and game over screens, Normal and Endless show the option
  // buttons. The Daily Challenge shows today's board and the streak instead.
  // The run statistics share one line, which wraps on narrow screens.
  function statsLine(items) {
    const shown = items.filter(Boolean);
    return shown.length ? '<span class="stat-line">' + shown.join(' · ') + '</span>' : '';
  }

  function updateModeOptions(showModes) {
    const daily = selectedMode === 'daily';
    // A screen or mode change closes the board picker.
    if (boardPicker) boardPicker.classList.add('hidden');
    // Right after a Daily Challenge, the game over screen already shows the
    // streak, and the player has just seen today's board, so the line is hidden.
    const justPlayedDaily = state.phase === 'gameover' && state.mode === 'daily';
    optionRow.classList.toggle('hidden', !showModes || daily);
    dailyInfo.classList.toggle('hidden', !showModes || !daily || justPlayedDaily);
    if (daily) {
      const today = dayKey();
      const streak = loadDailyStreak(today);
      dailyInfo.textContent = "Today's board: " + LEVELS[dailyLevelIndex(today)].name +
        (streak > 0 ? ' · Streak: ' + dayCount(streak) : '');
    }
  }

  function hideOverlay() {
    overlay.classList.add('faded');
  }

  // ============================================================
  // First-time tips
  // ============================================================
  // A short line at the top of the board explains each thing the first time
  // the player meets it. The game keeps running while a tip shows. Each tip
  // shows once per device, and the seen tips are saved in localStorage.
  const TIP_MS = 4000;
  const TIP_STORAGE_KEY = 'snakeTipsSeen';

  // The text of a tip can depend on the mode, because a crash ends a Normal or
  // Daily game but only cuts the snake in Endless mode.
  const TIPS = {
    start: () => isTouchDevice
      ? 'Swipe or use the arrows to steer. Eat food to grow.'
      : 'Arrow keys or WASD steer. Eat food to grow.',
    walls: () => state.mode === 'endless'
      ? 'Hitting a wall cuts your tail. Portals take you to the portal of the same color.'
      : 'Walls end the game. Portals take you to the portal of the same color.',
    rock: () => state.mode === 'endless'
      ? 'Rock! Hitting it cuts your tail in half.'
      : 'Rock! Hitting it ends the game.',
    combo: () => 'Combo! Eat the next food before the bar runs out for bonus points.',
    boost: () => isTouchDevice
      ? 'Tap BOOST to trade one tail segment for a burst of speed.'
      : 'Press Space to trade one tail segment for a burst of speed.',
    'powerup:double': () => 'Gold star: double points for a while.',
    'powerup:slow': () => 'Blue clock: the snake slows down for a while.',
    'powerup:ghost': () => 'Ghost: pass through rocks and your own body for a while.',
    'powerup:magnet': () => 'Magnet: pulls nearby food toward you.',
    'powerup:freeze': () => 'Snowflake: freezes every monster for a while.',
    'powerup:crusher': () => 'Hammer: eat rocks for 2 points each for a while.',
    'powerup:blast': () => 'Bomb: breaks the rocks and monsters near your head.',
    'powerup:basket': () => 'Berries: scatters 5 bonus berries to eat.',
    'powerup:trim': () => 'Scissors: trims up to 4 segments off your tail.',
    'monster:jelly': () => 'Jelly: slow and easy to catch. Eat it for 5 points.',
    'monster:nibbler': () => 'Nibbler: steals your food and runs away. Eat it for 8 points.',
    'monster:spiker': () => 'Spiker: bounces around the board. Eat it for 10 points.',
    'monster:watcher': () => 'Watcher: drifts toward you. Eat it for 12 points.',
  };

  function loadTipsSeen() {
    try {
      const list = JSON.parse(localStorage.getItem(TIP_STORAGE_KEY) || '[]');
      return new Set(Array.isArray(list) ? list : []);
    } catch (e) {
      return new Set();
    }
  }

  const tipsSeen = loadTipsSeen();

  // Queues the tip with this id if the player has not seen it yet. A tip counts
  // as seen only once it is on the screen, so a tip that was still waiting when
  // the game ended comes back in a later game.
  function showTip(id) {
    if (!TIPS[id] || tipsSeen.has(id) || state.tipQueue.includes(id)) return;
    if (state.tip && state.tip.id === id) return;
    state.tipQueue.push(id);
  }

  // ============================================================
  // Lifetime statistics and achievements
  // ============================================================
  // Statistics add up over every game on this device. Achievements unlock
  // from them, are announced once with a tip, and are listed on the
  // progress screen.
  const STATS_KEY = 'snakeStats';
  const UNLOCKED_KEY = 'snakeAchievements';

  const ACHIEVEMENTS = [
    { id: 'firstBite', name: 'First Bite', desc: 'Eat your first food.', test: (s) => s.foods >= 1 },
    { id: 'hungry', name: 'Hungry', desc: 'Eat 100 foods in all.', test: (s) => s.foods >= 100 },
    { id: 'glutton', name: 'Glutton', desc: 'Eat 1,000 foods in all.', test: (s) => s.foods >= 1000 },
    { id: 'monsterSnack', name: 'Monster Snack', desc: 'Eat a monster.', test: (s) => s.monsters >= 1 },
    { id: 'monsterHunter', name: 'Monster Hunter', desc: 'Eat 50 monsters in all.', test: (s) => s.monsters >= 50 },
    { id: 'rockCrusher', name: 'Rock Crusher', desc: 'Crush 10 rocks with the hammer.', test: (s) => s.rocks >= 10 },
    { id: 'comboFive', name: 'Combo Five', desc: 'Reach a combo of x5.', test: (s) => s.bestCombo >= 5 },
    { id: 'longSnake', name: 'Long Snake', desc: 'Grow to 20 segments.', test: (s) => s.longest >= 20 },
    { id: 'giantSnake', name: 'Giant Snake', desc: 'Grow to 40 segments.', test: (s) => s.longest >= 40 },
    { id: 'fiftyPoints', name: 'Fifty Points', desc: 'Score 50 points in one game.', test: (s) => s.bestScore >= 50 },
    { id: 'regular', name: 'Regular', desc: 'Play 25 games.', test: (s) => s.games >= 25 },
    { id: 'streakThree', name: 'Three in a Row', desc: 'Finish the Daily Challenge 3 days in a row.', test: (s) => s.dailyStreak >= 3 },
    { id: 'streakSeven', name: 'Full Week', desc: 'Finish the Daily Challenge 7 days in a row.', test: (s) => s.dailyStreak >= 7 },
  ];

  // Each achievement has a tip that announces it the first time.
  for (const a of ACHIEVEMENTS) {
    TIPS['achievement:' + a.id] = () => 'Achievement: ' + a.name + '. ' + a.desc;
  }

  function readJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return value && typeof value === 'object' ? value : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function loadStats() {
    const saved = readJson(STATS_KEY, {});
    const stats = { games: 0, foods: 0, monsters: 0, rocks: 0, bestCombo: 0, longest: 0, bestScore: 0 };
    for (const key of Object.keys(stats)) {
      if (Number.isFinite(saved[key])) stats[key] = saved[key];
    }
    // The longest daily streak is kept by the Daily Challenge itself.
    stats.dailyStreak = parseInt(localStorage.getItem('snakeDailyBestStreak') || '0', 10);
    return stats;
  }

  function loadUnlocked() {
    const list = readJson(UNLOCKED_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  // Adds the given counts to the lifetime statistics, takes the best combo,
  // length and score of the current game, saves them, and unlocks any
  // achievement that the new numbers reach.
  function recordStats(add) {
    const stats = loadStats();
    for (const key of Object.keys(add)) stats[key] += add[key];
    if (state.phase !== 'start') {
      stats.bestCombo = Math.max(stats.bestCombo, state.combo.best);
      stats.longest = Math.max(stats.longest, state.snake.segments.length + state.snake.growPending);
      stats.bestScore = Math.max(stats.bestScore, state.score);
    }
    const saved = Object.assign({}, stats);
    delete saved.dailyStreak;
    localStorage.setItem(STATS_KEY, JSON.stringify(saved));

    const unlocked = loadUnlocked();
    let changed = false;
    for (const a of ACHIEVEMENTS) {
      if (!unlocked.includes(a.id) && a.test(stats)) {
        unlocked.push(a.id);
        changed = true;
        showTip('achievement:' + a.id);
      }
    }
    if (changed) localStorage.setItem(UNLOCKED_KEY, JSON.stringify(unlocked));
    return stats;
  }

  function updateProgressButton() {
    if (!progressButton) return;
    const count = progressButton.querySelector('.progress-count');
    if (count) count.textContent = loadUnlocked().length + ' of ' + ACHIEVEMENTS.length;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // The progress screen: lifetime statistics, then every achievement with a
  // mark that shows whether it is unlocked.
  function showProgress() {
    if (state.phase !== 'start' && state.phase !== 'gameover') return;
    state = createInitialState();
    state.phase = 'progress';
    const stats = loadStats();
    const unlocked = loadUnlocked();
    showOverlay('Progress', unlocked.length + ' of ' + ACHIEVEMENTS.length + ' achievements', false, 'progress');
    // The statistics are a small table: each number sits above its label.
    const statItems = [
      ['Games', stats.games],
      ['Foods', stats.foods],
      ['Monsters', stats.monsters],
      ['Best score', stats.bestScore],
      ['Longest snake', stats.longest],
      ['Best combo', 'x' + stats.bestCombo],
    ].map(([label, value]) => '<span class="stat"><span class="stat-value">' + value +
      '</span> <span class="stat-label">' + label + '</span></span>').join('');
    const items = ACHIEVEMENTS.map((a) => {
      const done = unlocked.includes(a.id);
      return '<li class="' + (done ? 'unlocked' : 'locked') + '">' +
        '<span class="achievement-mark" aria-hidden="true">' + (done ? '★' : '☆') + '</span>' +
        '<span class="achievement-text"><strong>' + escapeHtml(a.name) + '</strong> ' +
        escapeHtml(a.desc) + ' <span class="visually-hidden">(' + (done ? 'unlocked' : 'locked') + ')</span></span></li>';
    }).join('');
    overlayScore.classList.remove('hidden');
    overlayScore.innerHTML = '<span class="stat-grid">' + statItems + '</span>' +
      '<ul class="achievement-list">' + items + '</ul>';
    // The back button on the phone closes this screen instead of the app.
    pushHistoryEntry();
    fitOverlay();
  }

  // Counts down the tip on show and brings in the next one.
  function updateTips(dt) {
    // Boost needs a segment to spare, so its tip comes once the snake has grown.
    if (canBoost()) showTip('boost');
    if (state.tip) {
      state.tip.timeLeft -= dt;
      if (state.tip.timeLeft <= 0) state.tip = null;
    }
    if (!state.tip && state.tipQueue.length > 0) {
      const id = state.tipQueue.shift();
      state.tip = { id: id, text: TIPS[id](), timeLeft: TIP_MS };
      tipsSeen.add(id);
      localStorage.setItem(TIP_STORAGE_KEY, JSON.stringify(Array.from(tipsSeen)));
    }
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
      // The slow power-up stretches every tick.
      const interval = () => state.tickInterval * (isEffect('slow') ? Config.SLOW_FACTOR : 1) *
        (state.boostTicks > 0 ? Config.BOOST_SPEED_FACTOR : 1);
      while (state.tickAccumulator >= interval()) {
        state.tickAccumulator -= interval();
        gameTick();
        if (state.phase !== 'playing') break;
      }
      state.snake.interpolation = Math.min(1, state.tickAccumulator / interval());
      if (state.phase === 'playing') {
        updateCrumbs(dt);
        updateMonsters(dt);
        updateTips(dt);
      }
      state.shake = Math.max(0, state.shake - dt / 400);
      state.combo.pop = Math.max(0, state.combo.pop - dt / 250);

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
          state.powerUp.activeType = null;
          state.powerUp.effectTimer = 0;
        }
      }
    }

    updateParticles();
    updateFloatTexts();
    updateBoostButton();
    Renderer.render();
  }

  // ============================================================
  // Init
  // ============================================================
  function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('resize', fitOverlay);
    // Mode changes, perk cards and the daily line change the overlay height, so
    // the overlay is fitted again whenever its content changes size.
    if (typeof ResizeObserver !== 'undefined' && overlayContent) {
      new ResizeObserver(() => fitOverlay()).observe(overlayContent);
    }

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

    const toggleMonsters = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setMonstersEnabled(!monstersEnabled);
      monsterToggle.blur();
    };
    monsterToggle.addEventListener('click', toggleMonsters);
    monsterToggle.addEventListener('touchend', toggleMonsters, { passive: false });
    setMonstersEnabled(monstersEnabled);

    // The board button opens the board picker. The Up and Down keys still step
    // through the boards one at a time.
    const pickLevel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openBoardPicker();
      levelButton.blur();
    };
    levelButton.addEventListener('click', pickLevel);
    levelButton.addEventListener('touchend', pickLevel, { passive: false });
    selectLevel(selectedLevel);

    // The boost button reacts on touchstart so that a boost starts at once.
    boostButton.addEventListener('touchstart', (e) => {
      e.preventDefault();
      startBoost();
    }, { passive: false });
    boostButton.addEventListener('click', () => {
      startBoost();
      boostButton.blur();
    });

    // The feedback link opens the GitHub issue form in a new tab. Its taps stop
    // here so that they do not also start a game. The form is told whether the
    // player uses the Android app, an installed web app or a browser.
    if (feedbackLink) {
      // The Android app adds GreedySnakeApp to the user agent. The older web-based
      // Android build showed up as an android-app:// referrer instead.
      const inNativeApp = typeof navigator !== 'undefined' && /GreedySnakeApp\//.test(navigator.userAgent || '');
      const fromAndroidApp = inNativeApp || String(document.referrer || '').startsWith('android-app://');
      // In the app, the link opens in the same view so the app can hand it to the browser.
      if (inNativeApp) feedbackLink.removeAttribute('target');
      const installed = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
      const platform = fromAndroidApp ? 'Android app' : installed ? 'Installed web app' : 'Web browser';
      if (feedbackLink.href) feedbackLink.href += '&platform=' + encodeURIComponent(platform);
      const keep = (e) => e.stopPropagation();
      feedbackLink.addEventListener('click', keep);
      feedbackLink.addEventListener('touchend', keep);
    }

    // The progress button and its Back button stop their taps here, so that a
    // tap does not also start a game.
    if (progressButton) {
      const open = (e) => {
        e.preventDefault();
        e.stopPropagation();
        showProgress();
        progressButton.blur();
      };
      progressButton.addEventListener('click', open);
      progressButton.addEventListener('touchend', open, { passive: false });
    }
    if (progressBack) {
      const back = (e) => {
        e.preventDefault();
        e.stopPropagation();
        leaveToMenu();
        progressBack.blur();
      };
      progressBack.addEventListener('click', back);
      progressBack.addEventListener('touchend', back, { passive: false });
    }

    canvas.addEventListener('click', handleStartTap);
    overlay.addEventListener('click', handleStartTap);
    overlay.addEventListener('touchend', (e) => {
      // Prevent the browser from also firing a synthetic click after the touch.
      e.preventDefault();
      handleStartTap();
    }, { passive: false });

    // Pause screen buttons. Their taps stop here, so the overlay's own
    // "tap to resume" handler does not also run.
    for (const btn of pauseActions.querySelectorAll ? pauseActions.querySelectorAll('.pause-action') : []) {
      const act = (e) => {
        e.preventDefault();
        e.stopPropagation();
        SoundFX.resume();
        const action = btn.dataset.action;
        if (action === 'resume') resumeGame();
        else if (action === 'restart') startGame();
        else leaveToMenu();
        btn.blur();
      };
      btn.addEventListener('click', act);
      btn.addEventListener('touchend', act, { passive: false });
    }

    if (muteButton) {
      const mute = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleMute();
        muteButton.blur();
      };
      muteButton.addEventListener('click', mute);
      muteButton.addEventListener('touchend', mute, { passive: false });
      updateMuteButton();
    }

    // The Android back button (and the browser back button) must not leave the
    // app in the middle of a game. A game adds one history entry. Back during a
    // game pauses it and adds the entry again; back on the pause screen returns
    // to the menu. Back on the menu leaves as usual.
    if (window.history && history.pushState) {
      window.addEventListener('popstate', () => {
        if (state.phase === 'playing') {
          pauseGame();
          history.pushState({ greedySnake: 'game' }, '');
        } else if (state.phase === 'perk') {
          // A perk must be picked first, so back does nothing here.
          history.pushState({ greedySnake: 'game' }, '');
        } else if (state.phase === 'paused' || state.phase === 'gameover' || state.phase === 'progress') {
          goToMenu();
        }
      });
    }

    pauseButton.addEventListener('click', () => {
      togglePause();
      // Remove focus so that Space or Enter does not press the button again.
      pauseButton.blur();
    });

    // The arrow pad's pause button reacts on touchstart, like the arrows, and
    // its touch does not also count as a click or a swipe.
    if (padPause) {
      padPause.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        togglePause();
      }, { passive: false });
      padPause.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePause();
        padPause.blur();
      });
    }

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

  // The automated tests set this flag before loading the game. The hook lets
  // them read the state without changing how the game plays. The page never
  // sets the flag, so players never get the hook.
  if (window.__SNAKE_TEST__) {
    window.__snakeTestApi = {
      getState: () => state,
      startGame,
      selectMode,
      gameOver,
      updateTips,
      togglePause,
      openBoardPicker,
      recordStats,
      showProgress,
      dayKey,
    };
  }
})();
