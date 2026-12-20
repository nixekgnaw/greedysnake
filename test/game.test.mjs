// Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const COLS = 20;
const ROWS = 20;
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const key = (x, y) => x + ',' + y;
const wrap = (x, y) => [((x % COLS) + COLS) % COLS, ((y % ROWS) + ROWS) % ROWS];

// Cells the autopilot avoids: walls, rocks, both snakes and hunting monsters.
function blockedCells(s) {
  const blocked = new Set(s.level.walls);
  for (const r of s.rocks) blocked.add(key(r.x, r.y));
  for (const seg of s.snake.segments.slice(0, -1)) blocked.add(key(seg.x, seg.y));
  if (s.rival && s.rival.alive) for (const seg of s.rival.segments) blocked.add(key(seg.x, seg.y));
  return blocked;
}

// Breadth-first distance from a cell to the food on the wrapping board.
// Portals are ignored, which only makes the autopilot a little less clever.
function distanceToFood(s, start, blocked) {
  const goal = s.food.position;
  if (!goal) return 0;
  const seen = new Set([key(...start)]);
  let frontier = [start];
  for (let d = 0; frontier.length && d < COLS * ROWS; d++) {
    const next = [];
    for (const [x, y] of frontier) {
      if (x === goal.x && y === goal.y) return d;
      for (const [dx, dy] of Object.values(DIRS)) {
        const [nx, ny] = wrap(x + dx, y + dy);
        const k = key(nx, ny);
        if (seen.has(k) || blocked.has(k)) continue;
        seen.add(k);
        next.push([nx, ny]);
      }
    }
    frontier = next;
  }
  return Infinity;
}

// Steers toward the food along a safe path, or into any free cell.
function autopilot(game) {
  const s = game.api.getState();
  if (s.phase !== 'playing') return;
  const head = s.snake.segments[0];
  const blocked = blockedCells(s);
  let best = null;
  for (const [name, [dx, dy]] of Object.entries(DIRS)) {
    if (dx + s.snake.direction.x === 0 && dy + s.snake.direction.y === 0) continue;
    const cell = wrap(head.x + dx, head.y + dy);
    if (blocked.has(key(...cell))) continue;
    const d = distanceToFood(s, cell, blocked);
    if (!best || d < best.d) best = { name, d };
  }
  if (best) game.key(best.name);
}

// Plays for `ms` milliseconds of game time, restarting after a game over and
// picking the first perk whenever Endless mode offers perks.
function play(game, ms) {
  let games = 1;
  let bestScore = 0;
  for (let t = 0; t < ms; t += 50) {
    const s = game.api.getState();
    bestScore = Math.max(bestScore, s.score);
    if (s.phase === 'perk') game.key('1');
    if (s.phase === 'gameover') { game.key(' '); games++; }
    autopilot(game);
    game.advance(50, 10);
  }
  return { games, bestScore };
}

test('the start screen offers Normal, Endless and Daily', () => {
  const game = loadGame();
  assert.equal(game.modeButtons.map(b => b.dataset.mode).join(), "normal,endless,daily");
  assert.equal(game.api.getState().phase, 'start');
});

test('the left and right keys step through the three modes', () => {
  const game = loadGame();
  assert.equal(game.api.getState().mode, 'normal');
  game.key('ArrowRight');
  assert.equal(game.store.get('snakeMode'), 'endless');
  game.key('ArrowRight');
  assert.equal(game.store.get('snakeMode'), 'daily');
  game.key('ArrowRight');
  assert.equal(game.store.get('snakeMode'), 'normal');
  game.key('ArrowLeft');
  assert.equal(game.store.get('snakeMode'), 'daily');
});

for (const mode of ['normal', 'endless', 'daily']) {
  for (const level of ['open', 'twin', 'ring', 'fortress']) {
    test(`${mode} mode on the ${level} board runs for two minutes without errors`, () => {
      const game = loadGame({ storage: { snakeMode: mode, snakeLevel: level } });
      game.key(' ');
      const { bestScore } = play(game, 120000);
      assert.ok(bestScore > 0, 'the autopilot should score at least one point');
    });
  }
}

test('the Daily Challenge gives the same board and food to everyone on the same day', () => {
  const day = new Date('2026-12-20T09:00:00');
  const a = loadGame({ storage: { snakeMode: 'daily', snakeLevel: 'open' }, now: day });
  const b = loadGame({ storage: { snakeMode: 'daily', snakeLevel: 'fortress', snakeRival: 'off', snakeMonsters: 'off' }, now: day });
  a.key(' ');
  b.key(' ');
  const sa = a.api.getState();
  const sb = b.api.getState();
  assert.equal(sa.level.id, sb.level.id);
  assert.equal(JSON.stringify(sa.food), JSON.stringify(sb.food));
  // The daily settings ignore the player's rival and monster switches.
  assert.ok(sb.rival);
  assert.equal(sb.monstersOn, true);
});

test('the Daily Challenge changes from day to day', () => {
  const firstFoods = new Set();
  for (let d = 1; d <= 5; d++) {
    const game = loadGame({ storage: { snakeMode: 'daily' }, now: new Date(2026, 11, d, 12) });
    game.key(' ');
    const s = game.api.getState();
    firstFoods.add(s.level.id + key(s.food.position.x, s.food.position.y));
  }
  assert.ok(firstFoods.size > 1);
});

test('Normal mode does not use the daily sequence', () => {
  const day = new Date('2026-12-20T09:00:00');
  const foods = new Set();
  for (let i = 0; i < 6; i++) {
    const game = loadGame({ storage: { snakeMode: 'normal' }, now: day });
    game.key(' ');
    const f = game.api.getState().food.position;
    foods.add(key(f.x, f.y));
  }
  assert.ok(foods.size > 1);
});

test('the daily streak grows on consecutive days and restarts after a gap', () => {
  const now = new Date('2026-12-20T09:00:00');
  const finish = (storage) => {
    const game = loadGame({ storage: { snakeMode: 'daily', ...storage }, now });
    game.key(' ');
    game.api.gameOver();
    return game;
  };

  let game = finish({ snakeDailyLast: '2026-12-19', snakeDailyStreak: '4' });
  assert.equal(game.store.get('snakeDailyStreak'), '5');
  assert.equal(game.store.get('snakeDailyLast'), '2026-12-20');
  assert.match(game.el('overlay-score').innerHTML, /Daily streak: 5 days/);

  game = finish({ snakeDailyLast: '2026-12-17', snakeDailyStreak: '9' });
  assert.equal(game.store.get('snakeDailyStreak'), '1');

  game = finish({ snakeDailyLast: '2026-12-20', snakeDailyStreak: '3' });
  assert.equal(game.store.get('snakeDailyStreak'), '3');
});

test('the streak crosses a month boundary', () => {
  const game = loadGame({
    storage: { snakeMode: 'daily', snakeDailyLast: '2026-11-30', snakeDailyStreak: '2' },
    now: new Date(2026, 11, 1, 8),
  });
  game.key(' ');
  game.api.gameOver();
  assert.equal(game.store.get('snakeDailyStreak'), '3');
});

test('the daily best score counts only for its own day', () => {
  const now = new Date('2026-12-20T09:00:00');
  const old = loadGame({ storage: { snakeMode: 'daily', snakeDailyBestDay: '2026-12-19', snakeDailyBest: '99' }, now });
  assert.equal(old.api.getState().highScore, 0);
  const today = loadGame({ storage: { snakeMode: 'daily', snakeDailyBestDay: '2026-12-20', snakeDailyBest: '42' }, now });
  assert.equal(today.api.getState().highScore, 42);
});

test('Normal and Endless keep their existing best scores', () => {
  const game = loadGame({ storage: { snakeHighScore: '31', snakeHighScoreEndless: '57' } });
  assert.equal(game.api.getState().highScore, 31);
  game.key('ArrowRight');
  assert.equal(game.api.getState().highScore, 57);
});

test('the start screen shows the daily board instead of the option buttons', () => {
  const game = loadGame({ storage: { snakeMode: 'daily' } });
  assert.ok(game.el('option-row').classList.contains('hidden'));
  assert.ok(!game.el('daily-info').classList.contains('hidden'));
  assert.match(game.el('daily-info').textContent, /^Today's board: /);
  game.key('ArrowRight');
  assert.ok(!game.el('option-row').classList.contains('hidden'));
  assert.ok(game.el('daily-info').classList.contains('hidden'));
});
