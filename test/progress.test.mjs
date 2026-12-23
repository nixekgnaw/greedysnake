// Run with: node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadGame } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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
  assert.match(html, /<span class="stat-value">3<\/span> <span class="stat-label">Games<\/span>/);
  assert.match(html, /<span class="stat-value">12<\/span> <span class="stat-label">Foods<\/span>/);
  assert.equal((html.match(/class="stat"/g) || []).length, 6);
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

test('the back button closes the progress screen instead of leaving the app', () => {
  const game = loadGame({ history: true });
  assert.equal(game.historyEntries.length, 1);
  game.api.showProgress();
  // The screen adds one history entry for the back button to use up.
  assert.equal(game.historyEntries.length, 2);
  game.back();
  assert.equal(game.api.getState().phase, 'start');
  assert.equal(game.historyEntries.length, 1);
});

test('the Back button on the progress screen leaves no history entry behind', () => {
  const game = loadGame({ history: true });
  game.api.showProgress();
  game.el('progress-back').dispatch('click');
  assert.equal(game.api.getState().phase, 'start');
  assert.equal(game.historyEntries.length, 1);
  // Escape does the same.
  game.api.showProgress();
  game.key('Escape');
  assert.equal(game.api.getState().phase, 'start');
  assert.equal(game.historyEntries.length, 1);
});

test('the progress screen after a game reuses the history entry of that game', () => {
  const game = loadGame({ history: true });
  game.key(' ');
  game.api.gameOver();
  assert.equal(game.historyEntries.length, 2);
  game.api.showProgress();
  assert.equal(game.historyEntries.length, 2);
});

test('the progress screen is never scaled down to fit', () => {
  const game = loadGame();
  // Content that is far taller than the overlay.
  game.el('overlay-content').offsetHeight = 1200;
  game.el('overlay-content').offsetWidth = 300;
  game.api.showProgress();
  assert.equal(game.el('overlay-content').style.transform, '');
  // The start screen still shrinks to fit.
  game.key('Escape');
  assert.match(game.el('overlay-content').style.transform, /^scale\(0\.\d+\)$/);
});

test('the style sheet gives the progress screen the room under the board on phones', () => {
  const css = readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /@media \(pointer: coarse\) and \(orientation: portrait\) \{\s*\.overlay\[data-screen="progress"\] \{[^}]*height: calc\(100% \+ var\(--below\)/);
  // An inline-flex button drops the space in "Progress: 0 of 13".
  const button = css.match(/#progress-button \{([^}]*)\}/)[1];
  assert.doesNotMatch(button, /flex/);
  // Locked achievements keep the full text color.
  assert.doesNotMatch(css, /li\.locked\s*\{[^}]*opacity/);
});
