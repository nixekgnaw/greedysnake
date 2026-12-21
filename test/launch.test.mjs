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
  assert.match(html, /Longest combo: x\d+ · Rivals trapped: \d+ · Monsters eaten: \d+/);
});
