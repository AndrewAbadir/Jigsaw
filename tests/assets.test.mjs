import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('assets/list.json','utf8'));
assert.equal(manifest.count,manifest.images.length);
for(let n=1;n<=384;n++)assert(manifest.images.some(x=>x.id==="puzzle-"+String(n).padStart(3,"0")),"Legacy photo ID removed");
const ids=new Set(), digests=new Set(), sources=new Set();
assert(manifest.activeCount>=500,"Expected at least 500 active photos");
assert.equal(manifest.activeCount,manifest.images.filter(x=>x.status==="ready"&&x.qualityStatus!=="retired").length);
for(const img of manifest.images.filter(x=>x.status==='ready')){
 assert.match(img.file,/^assets\/images\/puzzle-\d+\.webp$/);
 assert(!ids.has(img.id)); ids.add(img.id);
 if(img.qualityStatus!=="retired"){assert(!digests.has(img.sha256),"Duplicate active image: "+img.id);digests.add(img.sha256);}
 assert(!sources.has(img.sourceId),"Duplicate source: "+img.sourceId);sources.add(img.sourceId);
 if(img.sourceId.startsWith("commons-")){assert(img.sourceUrl&&img.license&&img.author);}
 if(Number(img.id.split("-")[1])>543){
  assert(["wikimedia_commons","pixabay","pexels","unsplash"].includes(img.sourceProvider),img.id+" has an unsupported provider");
  for(const field of ["sourceProvider","sourceId","sourceUrl","author","license","licenseUrl","family","acquiredAt","modifications","sha256","deliveryMode","faceScan"])assert(img[field],img.id+" missing "+field);
  const sourcePrefix={wikimedia_commons:"commons-",pixabay:"pixabay-",pexels:"pexels-",unsplash:"unsplash-"}[img.sourceProvider];
  assert.match(img.sourceId,new RegExp("^"+sourcePrefix));
  assert.equal(img.deliveryMode,"bundled-local");
 }
 if(Number(img.id.split("-")[1])>384){assert(img.sourceUrl&&img.license&&img.author&&img.modifications);assert(img.webpQuality>=60);}
 const bytes=fs.readFileSync(img.file);
 assert.equal(bytes.length,img.bytes);
 assert(bytes.length<=200*1024);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),img.sha256);
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(img.width,1024);assert.equal(img.height,1024);
}
console.log('PASS: verified '+ids.size+' ready image files, sizes and SHA-256');
