// Run with: node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadGame } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REDUCE = '(prefers-reduced-motion: reduce)';

test('each portal pair on a board has its own symbol', () => {
  for (const level of ['twin', 'ring', 'fortress']) {
    const game = loadGame({ storage: { snakeLevel: level } });
    game.key(' ');
    const portals = game.api.getState().level.portals;
    assert.ok(portals.length >= 2, level + ' has portal pairs');
    const symbols = portals.map(p => p.symbol);
    assert.equal(new Set(symbols).size, symbols.length, level + ' pairs have different symbols');
    for (const s of symbols) assert.ok(['dot', 'triangle', 'square'].includes(s));
  }
});

test('reduced motion spawns fewer particles', () => {
  const count = (media) => {
    const game = loadGame({ media, storage: { snakeTipsSeen: '["start"]' } });
    game.key(' ');
    game.api.gameOver();
    return game.api.getState().particles.length;
  };
  const full = count({});
  const reduced = count({ [REDUCE]: true });
  assert.ok(full > 0);
  assert.ok(reduced < full, `reduced ${reduced} should be below full ${full}`);
});

test('the game still plays with reduced motion on', () => {
  const game = loadGame({ media: { [REDUCE]: true }, storage: { snakeLevel: 'fortress' } });
  game.key(' ');
  game.advance(3000);
  assert.ok(['playing', 'gameover'].includes(game.api.getState().phase));
});

test('the style sheet turns off animations for reduced motion', () => {
  const css = readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation-duration: 0\.01ms !important/);
});
