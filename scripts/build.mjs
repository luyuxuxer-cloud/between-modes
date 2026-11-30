import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {createWriteStream} from 'node:fs';
import {execFileSync} from 'node:child_process';
const root=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const here=decodeURIComponent(root), cache=path.join(here,'assets-cache'), out=path.join(here,'dist');
const manifest=JSON.parse(await fs.readFile(path.join(here,'asset-manifest.json'),'utf8'));
const digest=async p=>{const h=createHash('sha256');for await(const chunk of (await import('node:fs')).createReadStream(p))h.update(chunk);return h.digest('hex');};
await fs.mkdir(cache,{recursive:true});
const archive=path.join(cache,manifest.archive);
let valid=false;try{valid=await digest(archive)===manifest.sha256;}catch{}
if(!valid){
 const results=new Array(manifest.parts.length);let cursor=0;
 await Promise.all(Array.from({length:4},async()=>{while(cursor<manifest.parts.length){const i=cursor++,part=manifest.parts[i],dest=path.join(cache,part.name);let cached=false;try{cached=await digest(dest)===part.sha256;}catch{}
 if(!cached){const url='https://github.com/luyuxuxer-cloud/between-modes/releases/download/'+manifest.release+'/'+part.name;const response=await fetch(url,{headers:{'User-Agent':'BetweenModesBuild/1.0'}});if(!response.ok)throw new Error('Asset download failed: '+part.name+' '+response.status);await pipeline(Readable.fromWeb(response.body),createWriteStream(dest));if(await digest(dest)!==part.sha256)throw new Error('Asset checksum mismatch: '+part.name);}
 results[i]=dest;}}));
 const handle=await fs.open(archive,'w');try{for(const p of results){for await(const chunk of (await import('node:fs')).createReadStream(p))await handle.write(chunk);}}finally{await handle.close();}
 if(await digest(archive)!==manifest.sha256)throw new Error('Combined asset checksum mismatch');
}
await fs.rm(out,{recursive:true,force:true});await fs.cp(path.join(here,'web'),out,{recursive:true});
const names=execFileSync('tar',['-tzf',archive],{encoding:'utf8',maxBuffer:10*1024*1024}).trim().split('\n');
for(const name of names){if(!Object.hasOwn(manifest.files,name)||name.startsWith('/')||name.split('/').includes('..'))throw new Error('Unexpected archive path: '+name);}
execFileSync('tar',['-xzf',archive,'-C',out]);
for(const [name,expected] of Object.entries(manifest.files)){const file=path.join(out,name);if((await fs.stat(file)).size!==expected.size||await digest(file)!==expected.sha256)throw new Error('Output checksum mismatch: '+name);}
console.log('Built complete website with '+Object.keys(manifest.files).length+' verified archive assets.');
