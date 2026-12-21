// Writes the Google Play release notes for one version from CHANGELOG.md.
// Usage: node .github/scripts/release-notes.mjs <versionName> <outputFile>
// Google Play allows at most 500 characters per language, so the notes keep
// whole bullet points from the start of the version's section until that limit.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const [version, outFile] = process.argv.slice(2);
if (!version || !outFile) {
  console.error('Usage: release-notes.mjs <versionName> <outputFile>');
  process.exit(2);
}

const LIMIT = 500;
const lines = readFileSync('CHANGELOG.md', 'utf8').split('\n');
const start = lines.findIndex((l) => l.startsWith(`## ${version} `) || l.trim() === `## ${version}`);
const bullets = [];
if (start >= 0) {
  for (let i = start + 1; i < lines.length && !lines[i].startsWith('## '); i++) {
    if (!lines[i].startsWith('- ')) continue;
    const text = lines[i].slice(2).trim();
    // Players don't need to read about tests or checks, only about the game.
    if (/^(added\b.*\btests?\b|checked\b|tested\b)/i.test(text)) continue;
    bullets.push(text);
  }
}

let notes = `Version ${version}.`;
for (const b of bullets) {
  // Keep only the first sentence of each bullet, so more changes fit.
  const first = b.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? b;
  const next = `${notes}\n• ${first}`;
  if (next.length > LIMIT) break;
  notes = next;
}
if (bullets.length === 0) notes = `Version ${version}: improvements and fixes.`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, notes + '\n');
console.log(notes);
