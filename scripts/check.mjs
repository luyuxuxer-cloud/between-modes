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
const filmVideos = [...html.matchAll(/<video\b([^>]*)><\/video>/g)].map(match => match[1]);
assert.equal(filmVideos.length, 2);
assert.equal((html.match(/class="film-play"/g) || []).length, 2);
for (const attrs of filmVideos) {
  assert.ok(attrs.includes('preload="none"') && !/\s(?:src|poster)=/.test(attrs), 'Wait for the viewer before loading film media');
  for (const key of ['poster', 'mp4', 'playlist']) {
    const asset = attrs.match(new RegExp('data-' + key + '="([^"]+)"'))[1];
    await fs.access(path.join('dist', asset));
  }
}
const walkthrough = films.find(film => film.id === 'walkthrough-hd');
assert.equal(walkthrough.sha256, '695c45d7e75f6362613f464c407b512f7ad9a2b99cd0b31d9629567178d50b2e', 'Use the approved English-narrated exhibition master');
const filmCard = [...html.matchAll(/<article>([\s\S]*?)<\/article>/g)]
  .map(match => match[1]).find(card => card.includes(walkthrough.manifest));
assert.ok(filmCard.includes('<time datetime="PT4M41S">04:41</time>'));
const playlistPath = filmCard.match(/data-playlist="([^"]+)"/)[1];
const playlist = await fs.readFile(path.join('dist', playlistPath), 'utf8');
const seconds = [...playlist.matchAll(/^#EXTINF:([\d.]+),/gm)]
  .reduce((total, match) => total + Number(match[1]), 0);
assert.ok(Math.abs(seconds - 281.125) < 0.1, 'The streamed cut must match the 4:41 download');
assert.ok(filmCard.includes('data-mp4-first'));
const playbackMP4 = filmCard.match(/data-mp4="([^"]+)"/)[1];
assert.equal(playbackMP4, 'media/exhibit-en-20261129.mp4');
assert.equal((await fs.stat(path.join('dist', playbackMP4))).size, 31939230);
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
