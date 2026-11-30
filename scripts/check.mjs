import fs from 'node:fs/promises';
const html=await fs.readFile('dist/index.html','utf8');
if(html.includes('chatgpt.site'))throw new Error('Old host remains in website');
if((html.match(/class="archive-item"/g)||[]).length!==21)throw new Error('Expected 21 archive materials');
for(let n=1;n<=77;n++)await fs.access('dist/media/preview-full/'+String(n).padStart(2,'0')+'.webp');
for(const folder of ['presentation','short-hd','walkthrough-hd']){const m=JSON.parse(await fs.readFile('dist/media/downloads/'+folder+'/manifest.json','utf8'));for(const part of m.parts)await fs.access('dist/media/downloads/'+folder+'/'+part.path);}
await fs.access('dist/files/presentation-editable/manifest.json');
console.log('PASS: 77 preview pages, 21 materials, both 1080p downloads, original PPTX and no old-host URLs.');
