import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
const sw = readFileSync('sw.js', 'utf8');

test('иконки из манифеста существуют, пути относительные', () => {
  assert.equal(manifest.start_url, './');
  for (const i of manifest.icons) assert.ok(existsSync(i.src), i.src);
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512'));
});

test('все файлы из списка кэша service worker существуют', () => {
  const list = sw.match(/const FILES = \[([\s\S]*?)\];/)[1].match(/'([^']+)'/g).map((s) => s.slice(1, -1));
  for (const f of list) if (f !== './') assert.ok(existsSync(f), f);
});

test('index.html подключает манифест', () => {
  assert.match(readFileSync('index.html', 'utf8'), /rel="manifest"/);
});
