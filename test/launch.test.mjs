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
  game.api.gameOver();
  const html = game.el('overlay-score').innerHTML;
  const statLines = html.match(/class="stat-line"/g) || [];
  assert.equal(statLines.length, 1);
  assert.match(html, /Longest combo: x\d+ · Monsters eaten: \d+/);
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
  assert.equal(game.el('overlay-message').textContent, 'Play again');
});

test('the M key mutes and the choice is saved', () => {
  const game = loadGame();
  game.key('m');
  assert.equal(game.api.getState().muted, true);
  assert.equal(game.store.get('snakeMuted'), 'true');
});
