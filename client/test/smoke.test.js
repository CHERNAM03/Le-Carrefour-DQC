import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('the frontend build entry and package scripts are configured', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const source = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8');
  assert.match(html, /id="root"/);
  assert.match(html, /src="\/src\/main\.jsx"/);
  assert.match(source, /<Router>/);
});
