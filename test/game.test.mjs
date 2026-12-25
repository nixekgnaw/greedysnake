// Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const COLS = 20;
const ROWS = 20;
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const key = (x, y) => x + ',' + y;
const wrap = (x, y) => [((x % COLS) + COLS) % COLS, ((y % ROWS) + ROWS) % ROWS];

// Cells the autopilot avoids: walls, rocks, its own body and hunting monsters.
function blockedCells(s) {
  const blocked = new Set(s.level.walls);
  // The autopilot plans without portals, so it steps around them. Otherwise it
  // can loop forever: a portal on its path moves it, it turns back, and it
  // meets the same portal again. This happened on the Crossroads board.
  for (const key of s.level.portalAt.keys()) blocked.add(key);
  for (const r of s.rocks) blocked.add(key(r.x, r.y));
  for (const seg of s.snake.segments.slice(0, -1)) blocked.add(key(seg.x, seg.y));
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
  for (const level of ['open', 'twin', 'ring', 'fortress', 'cross']) {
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
  const b = loadGame({ storage: { snakeMode: 'daily', snakeLevel: 'fortress', snakeMonsters: 'off' }, now: day });
  a.key(' ');
  b.key(' ');
  const sa = a.api.getState();
  const sb = b.api.getState();
  assert.equal(sa.level.id, sb.level.id);
  assert.equal(JSON.stringify(sa.food), JSON.stringify(sb.food));
  // The daily settings ignore the player's monster switch.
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
  assert.match(game.el('overlay-score').innerHTML, /Daily streak: 5\u00A0days/);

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

test('the first game shows a steering tip, and later games do not', () => {
  const first = loadGame();
  first.key(' ');
  first.advance(100);
  const tip = first.api.getState().tip;
  assert.ok(tip, 'a tip should show at the start of the first game');
  assert.equal(tip.id, 'start');
  assert.match(tip.text, /steer/);
  assert.match(first.store.get('snakeTipsSeen'), /"start"/);

  const later = loadGame({ storage: { snakeTipsSeen: first.store.get('snakeTipsSeen') } });
  later.key(' ');
  later.advance(100);
  assert.equal(later.api.getState().tip, null);
});

test('tips queue up and each one shows for a few seconds', () => {
  const game = loadGame({ storage: { snakeLevel: 'twin' } });
  game.key(' ');
  game.advance(100);
  const s = game.api.getState();
  assert.equal(s.tip.id, 'start');
  assert.equal(s.tipQueue.join(), 'walls');
  // Feed the tip timer directly so the snake does not have to survive.
  game.api.updateTips(4000);
  assert.equal(game.api.getState().tip.id, 'walls');
  assert.match(game.api.getState().tip.text, /Walls end the game/);
  game.api.updateTips(4000);
  assert.equal(game.api.getState().tip, null);
});

test('a tip that never reached the screen comes back in the next game', () => {
  const game = loadGame({ storage: { snakeLevel: 'twin' } });
  game.key(' ');
  game.advance(100);
  game.api.gameOver();
  assert.doesNotMatch(game.store.get('snakeTipsSeen'), /walls/);
  game.key(' ');
  game.advance(100);
  assert.equal(game.api.getState().tip.id, 'walls');
});

test('Endless mode words the wall tip for its rules', () => {
  const game = loadGame({ storage: { snakeLevel: 'twin', snakeMode: 'endless', snakeTipsSeen: '["start"]' } });
  game.key(' ');
  game.advance(100);
  assert.match(game.api.getState().tip.text, /cuts your tail/);
});

test('long play meets power-ups, rocks and monsters and explains each one once', () => {
  const game = loadGame({ storage: { snakeMode: 'endless' } });
  game.key(' ');
  play(game, 180000);
  const seen = JSON.parse(game.store.get('snakeTipsSeen'));
  assert.ok(seen.includes('start'));
  assert.ok(seen.includes('rock'));
  assert.ok(seen.some(id => id.startsWith('powerup:')));
  assert.ok(seen.some(id => id.startsWith('monster:')));
  assert.equal(new Set(seen).size, seen.length);
});

test('a boost tip shows once the snake is long enough to boost', () => {
  const game = loadGame({ storage: { snakeTipsSeen: '["start"]' } });
  game.key(' ');
  game.advance(50);
  assert.ok(!game.api.getState().tipQueue.includes('boost'));
  const s = game.api.getState();
  const tail = s.snake.segments[s.snake.segments.length - 1];
  s.snake.segments.push({ x: tail.x - 1, y: tail.y });
  game.api.updateTips(10);
  const st = game.api.getState();
  assert.ok(st.tip.id === 'boost' || st.tipQueue.includes('boost'));
  assert.match(game.api.getState().tip.text, /burst of speed/);
});

test('a tip waits while the game is paused', () => {
  const game = loadGame();
  game.key(' ');
  game.advance(100);
  const left = game.api.getState().tip.timeLeft;
  game.key('Escape');
  game.advance(2000);
  assert.equal(game.api.getState().phase, 'paused');
  assert.equal(game.api.getState().tip.timeLeft, left);
});
