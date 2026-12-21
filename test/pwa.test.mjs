// Checks the installable web app files and the Android app settings.
// Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

// Reads the width and height from a PNG file header.
function pngSize(file) {
  const buf = readFileSync(path.join(root, file));
  assert.equal(buf.toString('ascii', 1, 4), 'PNG', `${file} should be a PNG`);
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

test('the web app manifest is valid and its icons have the stated sizes', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'), 'a maskable icon is needed for Android');
  for (const icon of manifest.icons) {
    const [w, h] = pngSize(icon.src);
    assert.equal(`${w}x${h}`, icon.sizes, `${icon.src} size`);
  }
});

test('the page links the manifest and registers the service worker', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(html, /serviceWorker\.register\('sw\.js'\)/);
});

test('every file the service worker caches exists', () => {
  const sw = read('sw.js');
  const list = sw.match(/CORE_FILES = \[([\s\S]*?)\]/)[1];
  const files = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
  assert.ok(files.length > 0);
  for (const f of files) assert.ok(existsSync(path.join(root, f)), `${f} is missing`);
});

test('the Android app settings match the web app', () => {
  const twa = JSON.parse(read('android/twa-manifest.json'));
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(twa.host, 'nixekgnaw.github.io');
  assert.equal(twa.startUrl, '/greedysnake/');
  assert.equal(twa.name, manifest.name);
  assert.equal(twa.packageId, 'io.github.nixekgnaw.greedysnake');
  assert.equal(twa.iconUrl, 'https://nixekgnaw.github.io/greedysnake/' + manifest.icons.find((i) => i.sizes === '512x512' && i.purpose === 'any').src);
  // The signing key must stay out of the repository.
  assert.ok(!existsSync(path.join(root, 'android', twa.signingKey.path)), 'the signing key must not be committed');
});

test('the store graphics have the sizes Google Play requires', () => {
  assert.deepEqual(pngSize('store/graphics/play-icon-512.png'), [512, 512]);
  for (const lang of ['en', 'zh-CN']) {
    assert.deepEqual(pngSize(`store/graphics/feature-graphic-${lang}.png`), [1024, 500]);
    for (const n of ['1-modes', '2-phone', '3-monsters', '4-daily', '5-perks']) {
      assert.deepEqual(pngSize(`store/screenshots/${lang}/${n}.png`), [1080, 1920]);
    }
  }
});

test('the Android app version matches the latest release in the changelog', () => {
  const changelog = read('CHANGELOG.md');
  const latest = changelog.match(/^## (\d+\.\d+\.\d+) \(released/m)[1];
  const twa = JSON.parse(read('android/twa-manifest.json'));
  assert.equal(twa.appVersionName, latest, 'set appVersionName in android/twa-manifest.json at each release');
  assert.equal(twa.appVersion, latest, 'set appVersion in android/twa-manifest.json at each release');
});
