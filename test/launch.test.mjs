// Checks for the launch: the feedback link and the compact game over screen.
// Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadGame } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the start screen links to the feedback form on GitHub', () => {
  const html = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="feedback-link" href="https:\/\/github\.com\/nixekgnaw\/greedysnake\/issues\/new\?template=feedback\.yml"/);
  const form = path.join(root, '.github/ISSUE_TEMPLATE/feedback.yml');
  assert.ok(existsSync(form), 'the feedback issue form is missing');
  // The game fills in the "platform" field through the link, so the form must keep that id.
  assert.match(readFileSync(form, 'utf8'), /id: platform/);
});

test('the feedback link shows on the start and game over screens only', () => {
  const game = loadGame();
  const link = game.el('feedback-link');
  assert.equal(link.classList.contains('hidden'), false, 'visible on the start screen');
  game.api.startGame();
  game.key('Escape');
  assert.equal(link.classList.contains('hidden'), true, 'hidden on the pause screen');
  game.key('Escape');
  game.api.gameOver();
  assert.equal(link.classList.contains('hidden'), false, 'visible on the game over screen');
});

test('the game over statistics share one line', () => {
  const game = loadGame();
  game.api.startGame();
  const s = game.api.getState();
  s.combo.best = 3;
  s.monstersEaten = 2;
  game.api.gameOver();
  const html = game.el('overlay-score').innerHTML;
  const statLines = html.match(/class="stat-line"/g) || [];
  assert.equal(statLines.length, 1);
  assert.match(html, /Longest combo: x3 · Monsters eaten: 2/);
});

test('statistics that are zero are left out of the game over screen', () => {
  const game = loadGame();
  game.api.startGame();
  game.api.gameOver();
  const html = game.el('overlay-score').innerHTML;
  assert.doesNotMatch(html, /Longest combo|Monsters eaten|Rocks crushed|stat-line/);
  assert.doesNotMatch(html, /<br>$/);
  assert.match(html, /Score: 0<\/span>/);
  // The best score is on the score line above the board, so it is not repeated.
  assert.doesNotMatch(html, /Best/);
});

test('after a Daily Challenge the streak shows once, not twice', () => {
  const game = loadGame({ storage: { snakeMode: 'daily' } });
  game.api.startGame();
  game.api.gameOver();
  assert.match(game.el('overlay-score').innerHTML, /Daily streak: 1\u00A0day<\/span>/);
  assert.equal(game.el('overlay-title').textContent, 'Game Over');
  assert.ok(game.el('daily-info').classList.contains('hidden'), "today's board line is hidden");
});

test('the rival snake is gone, and its old setting is cleared', () => {
  const html = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /rival/i);
  const game = loadGame({ storage: { snakeRival: 'on' } });
  assert.equal(game.store.has('snakeRival'), false);
  game.api.startGame();
  assert.equal(game.api.getState().rival, undefined);
});

test('the page has the phone controls: arrow pad, sound button and pause buttons', () => {
  const html = readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const dir of ['up', 'down', 'left', 'right']) assert.match(html, new RegExp(`class="dpad-button"[^>]*data-dir="${dir}"`));
  for (const action of ['resume', 'restart', 'menu']) assert.match(html, new RegExp(`data-action="${action}"`));
  assert.match(html, /id="mute-button"/);
});

test('the pause screen shows only its buttons, and the game over screen hides them', () => {
  const game = loadGame();
  const actions = game.el('pause-actions');
  game.api.startGame();
  game.key('Escape');
  assert.equal(game.api.getState().phase, 'paused');
  assert.equal(actions.classList.contains('hidden'), false);
  assert.equal(game.el('overlay-title').textContent, 'Paused');
  game.key('Escape');
  game.api.gameOver();
  assert.equal(actions.classList.contains('hidden'), true);
  assert.equal(game.el('overlay-message').textContent, 'Space plays again');
});

test('the M key mutes and the choice is saved', () => {
  const game = loadGame();
  game.key('m');
  assert.equal(game.api.getState().muted, true);
  assert.equal(game.store.get('snakeMuted'), 'true');
});

test('the board and monster settings come before the mode buttons', () => {
  const html = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.indexOf('id="option-row"') < html.indexOf('id="mode-select"'));
  assert.ok(html.indexOf('id="daily-info"') < html.indexOf('id="mode-select"'));
});

test('touch targets on the start screen are at least 44 pixels high on phones', () => {
  const css = readFileSync(path.join(root, 'style.css'), 'utf8');
  const touch = css.slice(css.lastIndexOf('@media (pointer: coarse) {'));
  assert.match(touch, /\.option-button \{\s*min-height: 44px;/);
  assert.match(touch, /#feedback-link \{[^}]*min-height: 44px;/);
});

test('the daily line keeps the streak number and its word together', () => {
  const game = loadGame({
    storage: { snakeMode: 'daily', snakeDailyLast: '2026-12-19', snakeDailyStreak: '3' },
    now: new Date('2026-12-20T09:00:00'),
  });
  const text = game.el('daily-info').textContent;
  assert.match(text, /^Today's board: [A-Za-z ]+ · Streak: 3\u00A0days$/);
});

test('the board button opens a picker with every board, and a choice closes it', () => {
  const game = loadGame();
  const picker = game.el('board-picker');
  const row = game.el('option-row');
  game.el('level-button').dispatch('click');
  assert.equal(picker.classList.contains('hidden'), false);
  assert.equal(row.classList.contains('hidden'), true);
  const names = picker.children.map(b => b.textContent);
  assert.equal(names.join(), 'Open,Twin Walls,Ring,Fortress,Crossroads');
  assert.equal(picker.children[0].getAttribute('aria-pressed'), 'true');
  picker.children[4].dispatch('click');
  assert.equal(game.store.get('snakeLevel'), 'cross');
  assert.equal(game.api.getState().level.name, 'Crossroads');
  assert.equal(game.api.getState().phase, 'start', 'choosing a board does not start a game');
  assert.equal(picker.classList.contains('hidden'), true);
  assert.equal(row.classList.contains('hidden'), false);
  assert.equal(game.el('level-button').querySelector('.level-name').textContent, 'Crossroads');
});

test('switching the mode closes the board picker', () => {
  const game = loadGame();
  game.api.openBoardPicker();
  game.key('ArrowRight');
  assert.equal(game.el('board-picker').classList.contains('hidden'), true);
});

test('the arrow pad pause button pauses and resumes, and hides outside a game', () => {
  const game = loadGame();
  const pad = game.el('pad-pause');
  game.api.startGame();
  assert.equal(pad.classList.contains('hidden'), false);
  assert.equal(pad.getAttribute('aria-label'), 'Pause');
  pad.dispatch('touchstart');
  assert.equal(game.api.getState().phase, 'paused');
  assert.equal(pad.dataset.state, 'paused');
  assert.equal(pad.getAttribute('aria-label'), 'Resume');
  pad.dispatch('click');
  assert.equal(game.api.getState().phase, 'playing');
  game.api.gameOver();
  assert.equal(pad.classList.contains('hidden'), true);
});

test('on phones the pad pause button sits in a corner cell of the arrow pad', () => {
  const css = readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /#pad-pause \{\s*grid-column: 1;\s*grid-row: 3;/);
  assert.match(css, /#hud #pause-button \{\s*display: none;/);
});
