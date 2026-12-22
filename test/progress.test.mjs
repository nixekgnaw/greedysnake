// Run with: node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const stats = (game) => JSON.parse(game.store.get('snakeStats'));
const unlocked = (game) => JSON.parse(game.store.get('snakeAchievements') || '[]');

test('starting a game counts it in the lifetime statistics', () => {
  const game = loadGame();
  game.key(' ');
  assert.equal(stats(game).games, 1);
  game.api.gameOver();
  game.key(' ');
  assert.equal(stats(game).games, 2);
});

test('statistics add up across page loads', () => {
  const first = loadGame({ storage: { snakeStats: JSON.stringify({ games: 4, foods: 99, monsters: 0 }) } });
  first.key(' ');
  first.api.recordStats({ foods: 1 });
  assert.equal(stats(first).foods, 100);
  assert.equal(stats(first).games, 5);
  assert.ok(unlocked(first).includes('hungry'));
  assert.ok(unlocked(first).includes('firstBite'));
});

test('a new achievement is announced with a tip once', () => {
  const game = loadGame({ storage: { snakeTipsSeen: '["start"]' } });
  game.key(' ');
  game.api.recordStats({ monsters: 1 });
  const s = game.api.getState();
  const queued = [s.tip && s.tip.id, ...s.tipQueue];
  assert.ok(queued.includes('achievement:monsterSnack'));
  game.api.updateTips(5000);
  game.api.updateTips(5000);
  assert.match(game.store.get('snakeTipsSeen'), /achievement:monsterSnack/);
});

test('an achievement earned at game over is announced in the next game', () => {
  const game = loadGame({
    storage: {
      snakeMode: 'daily', snakeTipsSeen: '["start"]',
      snakeDailyLast: '2026-12-19', snakeDailyStreak: '2', snakeDailyBestStreak: '2',
    },
    now: new Date('2026-12-20T09:00:00'),
  });
  game.key(' ');
  game.api.gameOver();
  assert.ok(unlocked(game).includes('streakThree'));
  game.key(' ');
  game.advance(50);
  const s = game.api.getState();
  assert.ok([s.tip && s.tip.id, ...s.tipQueue].includes('achievement:streakThree'));
});

test('the best score, combo and length of a game are kept', () => {
  const game = loadGame();
  game.key(' ');
  const s = game.api.getState();
  s.score = 57;
  s.combo.best = 6;
  game.api.gameOver();
  const saved = stats(game);
  assert.equal(saved.bestScore, 57);
  assert.equal(saved.bestCombo, 6);
  assert.equal(saved.longest, 3);
  assert.ok(unlocked(game).includes('fiftyPoints'));
  assert.ok(unlocked(game).includes('comboFive'));
});

test('the progress screen lists the statistics and every achievement', () => {
  const game = loadGame({ storage: { snakeStats: JSON.stringify({ games: 3, foods: 12 }), snakeAchievements: '["firstBite"]' } });
  game.api.showProgress();
  assert.equal(game.api.getState().phase, 'progress');
  assert.equal(game.el('overlay-title').textContent, 'Progress');
  assert.equal(game.el('overlay-message').textContent, '1 of 13 achievements');
  const html = game.el('overlay-score').innerHTML;
  assert.match(html, /Games: 3 · Foods: 12/);
  assert.equal((html.match(/<li /g) || []).length, 13);
  assert.equal((html.match(/class="unlocked"/g) || []).length, 1);
  assert.equal(game.el('progress-back').classList.contains('hidden'), false);
  assert.equal(game.el('progress-button').classList.contains('hidden'), true);
});

test('Escape leaves the progress screen without starting a game', () => {
  const game = loadGame();
  game.api.showProgress();
  game.key(' ');
  assert.equal(game.api.getState().phase, 'start');
  assert.equal(game.el('progress-back').classList.contains('hidden'), true);
  assert.equal(game.el('progress-button').querySelector('.progress-count').textContent, '0 of 13');
});

test('a damaged statistics record is replaced, not trusted', () => {
  const game = loadGame({ storage: { snakeStats: '{not json', snakeAchievements: '"x"' } });
  game.key(' ');
  assert.equal(stats(game).games, 1);
  game.api.gameOver();
  assert.equal(game.el('progress-button').querySelector('.progress-count').textContent, '0 of 13');
});
