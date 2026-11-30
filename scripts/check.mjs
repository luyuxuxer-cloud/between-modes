import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const html = await fs.readFile('dist/index.html', 'utf8');
const readJSON = async file => JSON.parse(await fs.readFile(path.join('dist', file), 'utf8'));
const archive = await readJSON('media/downloads/catalog.json');
const films = await readJSON('media/downloads/films.json');
const ids = [
  'presentation', 'presentation-editable', 'project-introduction', 'design-process',
  'drawing-set', 'building-cad', 'detail-cad', 'sketchup-model',
];
assert.deepEqual(archive.map(item => item.id), ids);
assert.deepEqual([...html.matchAll(/class="archive-item" id="file-([^"]+)"/g)].map(match => match[1]), ids);
assert.equal(films.length, 2);
assert.ok(!html.includes('chatgpt.site'));
assert.ok(html.includes('<div class="shell-qr">'));
assert.ok(html.includes('href="https://between-modes-luyuxuan.vercel.app/"'));
await fs.access('dist/media/project-qr.png');

const allowed = new Set(['catalog.json', 'films.json']);
for (const item of [...archive, ...films]) {
  const file = item.href ?? item.manifest;
  assert.ok(html.includes('href="' + file), item.id);
  await fs.access(path.join('dist', file));
  if (file.startsWith('media/downloads/')) allowed.add(file.split('/')[2]);
  if (file.endsWith('/manifest.json')) {
    const manifest = await readJSON(file);
    assert.equal(manifest.sha256, item.sha256);
    assert.equal(manifest.filename, item.filename);
    for (const part of manifest.parts) {
      await fs.access(path.join('dist', path.dirname(file), part.path));
    }
  }
}
assert.deepEqual((await fs.readdir('dist/media/downloads')).sort(), [...allowed].sort());
for (let n = 1; n <= 77; n++) {
  await fs.access('dist/media/preview-full/' + String(n).padStart(2, '0') + '.webp');
}
console.log('Verified eight archive downloads, two films, all 77 previews and the website QR link.');
