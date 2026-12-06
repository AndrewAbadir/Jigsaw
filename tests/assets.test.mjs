import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('assets/list.json','utf8'));
assert.equal(manifest.count,manifest.images.length);
for(let n=1;n<=141;n++)assert(manifest.images.some(x=>x.id==="puzzle-"+String(n).padStart(3,"0")),"Legacy photo ID removed");
const ids=new Set(), digests=new Set();
assert.equal(manifest.activeCount,manifest.images.filter(x=>x.status==="ready"&&x.qualityStatus!=="retired").length);
for(const img of manifest.images.filter(x=>x.status==='ready')){
 assert.match(img.file,/^assets\/images\/puzzle-\d+\.webp$/);
 assert(!ids.has(img.id)); ids.add(img.id);
 if(img.qualityStatus!=="retired"){assert(!digests.has(img.sha256),"Duplicate active image: "+img.id);digests.add(img.sha256);}
 if(img.sourceId.startsWith("commons-")){assert(img.sourceUrl&&img.license&&img.author);}
 const bytes=fs.readFileSync(img.file);
 assert.equal(bytes.length,img.bytes);
 assert(bytes.length<=200*1024);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),img.sha256);
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(img.width,1024);assert.equal(img.height,1024);
}
console.log('PASS: verified '+ids.size+' ready image files, sizes and SHA-256');
