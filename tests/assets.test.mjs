import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('assets/list.json','utf8'));
assert.equal(manifest.count,manifest.images.length);
const ids=new Set();
for(const img of manifest.images.filter(x=>x.status==='ready')){
 assert.match(img.file,/^assets\/images\/puzzle-\d+\.webp$/);
 assert(!ids.has(img.id)); ids.add(img.id);
 const bytes=fs.readFileSync(img.file);
 assert.equal(bytes.length,img.bytes);
 assert(bytes.length<=200*1024);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),img.sha256);
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(img.width,1024);assert.equal(img.height,1024);
}
console.log('PASS: verified '+ids.size+' ready image files, sizes and SHA-256');
