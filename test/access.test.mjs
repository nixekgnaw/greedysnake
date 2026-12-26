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
  for (const level of ['twin', 'ring', 'fortress', 'cross']) {
    const game = loadGame({ storage: { snakeLevel: level } });
    game.key(' ');
    const portals = game.api.getState().level.portals;
    assert.ok(portals.length >= 2, level + ' has portal pairs');
    const symbols = portals.map(p => p.symbol);
    assert.equal(new Set(symbols).size, symbols.length, level + ' pairs have different symbols');
    for (const s of symbols) assert.ok(['dot', 'triangle', 'square'].includes(s));
  }
});

test('the Crossroads board uses all three portal symbols', () => {
  const game = loadGame({ storage: { snakeLevel: 'cross' } });
  game.key(' ');
  const s = game.api.getState();
  assert.equal(s.level.name, 'Crossroads');
  assert.equal(s.level.portals.map(p => p.symbol).sort().join(), 'dot,square,triangle');
  // The start row stays free, so the snake never starts next to a wall.
  for (let x = 0; x < 20; x++) assert.ok(!s.level.walls.has(x + ',10'));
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

test('a portal symbol is dark and fills the inner ring', () => {
  const game = loadGame({ storage: { snakeLevel: 'twin', snakeTipsSeen: '["start","walls"]' } });
  const ctx = game.el('game-canvas').getContext('2d');
  const arcs = [];
  ctx.arc = (x, y, r) => { arcs.push({ x, y, r, fill: ctx.fillStyle }); };
  game.key(' ');
  game.advance(64);
  // The first pair has the dot. Its outer ring gives the size of a cell.
  const end = game.api.getState().level.portals[0].a;
  const atEnd = (cell) => arcs.filter(a => Math.abs(a.x - (end.x + 0.5) * cell) < 0.01 && Math.abs(a.y - (end.y + 0.5) * cell) < 0.01);
  const cell = [10, 12, 15, 16, 17.4, 20, 24, 25, 30].find(c => atEnd(c).length >= 3);
  assert.ok(cell, 'the portal is drawn');
  const dot = atEnd(cell).reduce((small, a) => (a.r < small.r ? a : small));
  assert.ok(dot.r >= cell * 0.18, 'the symbol is at least 0.18 of a cell in radius, got ' + dot.r / cell);
  assert.ok(dot.r < cell * 0.25, 'the symbol stays inside the dashed ring');
  assert.equal(dot.fill, '#6B5B73');
});
