import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8');
const source=fs.readFileSync('assets/snapville.js','utf8');
const manifest=JSON.parse(fs.readFileSync('assets/list.json','utf8'));
function harness(storage=new Map()){
 const elements=new Map(),timers=new Map();let timer=0;
 function element(){return {play:()=>Promise.resolve(),pause(){},style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},appendChild(){},dataset:{},clientWidth:400,clientHeight:400,innerHTML:'',textContent:''};}
 const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,addEventListener(){},querySelectorAll(){return[]}};
 const ctx=vm.createContext({document,window:{addEventListener(){},confirm:()=>true},location:{hostname:'test.example',search:''},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},URLSearchParams,console,Date,Math,Set,Map,Array,setTimeout(fn){timers.set(++timer,fn);return timer},clearTimeout(id){timers.delete(id)},requestAnimationFrame(){},navigator:{}});
 const instrumented=source.replace('bootGame().catch(error=>{','globalThis.audit={start(pool){PUZZLE_LIBRARY=pool;legacyMode=false;booted=true;return restoreProgress()|| (resetGame(),false)},setupLevel,resetGame,restoreProgress,saveProgress,finishLevel,resolveMatches,settleAndRefill,getAllComponents,gravityFixture(size){rows=cols=size;board=Array(size*size).fill(null);stacks=Array.from({length:size},()=>[]);releasedWelds.clear();const p=makeSet(PUZZLE_LIBRARY[0]),q=makeSet(PUZZLE_LIBRARY[1]);stacks[0].push(p[0]);board[1]=q[0];board[2]=q[1];return {queued:p[0].uid,pair:[q[0].uid,q[1].uid]}},claimDaily,unlockTheme,claimMilestoneReward,get daily(){return daily},get unlockedThemes(){return unlockedThemes},get claimedMilestones(){return [...claimedMilestones]},get album(){return [...album]},pickLevelImages,findMatches,translateGroup,setLevel(n){level=n;setupLevel()},get state(){return {level,score,totalClears,coins,moves,board,stacks,levelClears,levelCompleted,locked}},complete(){board=Array(rows*cols).fill(null);stacks=Array.from({length:cols},()=>[]);gallery=levelScenes.map(x=>x.id);levelClears=targetPictures;finishLevel()}};Promise.resolve().catch(error=>{');
 vm.runInContext(instrumented,ctx);
 return {a:ctx.audit,storage,timers,elements};
}
const h=harness();h.a.start(manifest.images);
for(let n=1;n<=100;n++){h.a.setLevel(n);const {board,stacks}=h.a.state;assert.equal(board.length+stacks.flat().length,n%5===0?84:40)}
for(let n=1;n<=18;n++){const t=harness();t.a.start(manifest.images.slice(0,n));assert.equal(t.a.pickLevelImages(18,5).images.filter(Boolean).length,18)}
h.a.setLevel(5);
let undoTested=false;
for(let i=1;i<36;i++){h.a.setLevel(5);const undoBefore=JSON.stringify(h.a.state);if(h.a.translateGroup(0,i)&&!h.a.state.locked){h.elements.get('undoBtn').onclick();assert.equal(JSON.stringify(h.a.state),undoBefore);undoTested=true;break;}}
assert.ok(undoTested);
h.a.setLevel(5);h.a.translateGroup(0,1);h.a.saveProgress();
const before=JSON.stringify(h.a.state);const reload=harness(h.storage);assert.equal(reload.a.start(manifest.images),true);assert.equal(JSON.stringify(reload.a.state),before);
reload.a.complete();const coins=reload.a.state.coins;const result=harness(h.storage);assert.equal(result.a.start(manifest.images),true);assert.equal(result.a.state.coins,coins);assert.equal(result.a.state.levelCompleted,true);
result.elements.get('modalBtn').onclick();assert.equal(result.a.state.level,6);assert.equal(result.a.state.coins,coins);
result.elements.get('restartBtn').onclick();assert.equal(result.a.state.level,6);assert.equal(result.a.state.coins,coins);
const unavailable=harness(h.storage);const original=h.storage.get("snapville.progress.v1");assert.equal(unavailable.a.start(manifest.images.filter(x=>!JSON.parse(original).scenes.includes(x.id))),false);assert.equal(h.storage.get("snapville.progress.v1"),original);
const corrupt=harness(new Map([['snapville.progress.v1','{"version":1}']]));assert.equal(corrupt.a.start(manifest.images),false);assert.equal(corrupt.a.state.level,1);
const rewards=harness();rewards.a.start(manifest.images);rewards.a.daily.date=[new Date().getFullYear(),String(new Date().getMonth()+1).padStart(2,'0'),String(new Date().getDate()).padStart(2,'0')].join('-');rewards.a.daily.clears=8;
assert.equal(rewards.a.claimDaily(),true);assert.equal(rewards.a.claimDaily(),false);assert.equal(rewards.a.state.coins,25);
rewards.a.setLevel(5);rewards.a.complete();assert.equal(rewards.a.unlockTheme('forest'),true);assert.equal(rewards.a.unlockTheme('forest'),false);assert.equal(rewards.a.state.coins,25);
const rewardReload=harness(rewards.storage);assert.equal(rewardReload.a.start(manifest.images),true);assert.equal(rewardReload.a.claimDaily(),false);assert.equal(rewardReload.a.unlockTheme('forest'),false);assert.equal(rewardReload.a.state.coins,25);
console.log('PASS: 100 level setups, scarce images, reload, reward idempotence, next level, safe restart, corrupt save');
const curated=harness();curated.a.start(manifest.images);
for(let n=1;n<=100;n++)assert.ok(curated.a.pickLevelImages(n%5===0?21:10,n).images.every(x=>x.qualityStatus!=='retired'));
const legacySave=harness();legacySave.a.start(manifest.images.map(x=>({...x,qualityStatus:undefined})));
legacySave.a.saveProgress();assert.equal(harness(legacySave.storage).a.start(manifest.images),true);
console.log('PASS: retired images excluded from new levels while old saves restore');

const varied=harness();varied.a.start(manifest.images);
for(let n=2;n<=30;n++){
 const previous=new Set([...varied.a.state.board,...varied.a.state.stacks.flat()].filter(Boolean).map(x=>x.scene));
 varied.a.setLevel(n);
 const next=[...varied.a.state.board,...varied.a.state.stacks.flat()].filter(Boolean).map(x=>x.scene);
 assert(next.every(id=>!previous.has(id)), "Consecutive level reused a photo");
}
console.log("PASS: no photo repeats across 29 consecutive level transitions");

for(const size of [4,6]){
 const t=harness();t.a.start(manifest.images);
 const f=t.a.gravityFixture(size);t.a.settleAndRefill();
 const {board,stacks}=t.a.state, bottom=(size-1)*size;
 assert.equal(board[bottom].uid,f.queued,"Short deck card must descend to lowest available cell");
 assert.equal(board[bottom+1].uid,f.pair[0]);assert.equal(board[bottom+2].uid,f.pair[1]);
 assert.equal(board.filter(Boolean).length,3);assert.equal(stacks.flat().length,0);
 const before=JSON.stringify(t.a.state);t.a.settleAndRefill();assert.equal(JSON.stringify(t.a.state),before);
}
console.log("PASS: short decks settle at bottom; welded pair falls intact on 4x4 and 6x6; gravity is idempotent");


const milestoneRun=harness();
milestoneRun.a.start(manifest.images);
assert.equal(milestoneRun.a.claimMilestoneReward("chapter"),false);
assert.equal(milestoneRun.a.claimMilestoneReward("unknown"),false);
for(let n=1;n<=25;n++){
 milestoneRun.a.complete();
 milestoneRun.elements.get("modalBtn").onclick();
}
assert.equal(milestoneRun.a.state.level,26);
const milestoneCoins=milestoneRun.a.state.coins;
for(const [id,reward] of [["chapter",30],["collector",50],["explorer",75],["master",150]]){
 assert.equal(milestoneRun.a.claimMilestoneReward(id),true);
 assert.equal(milestoneRun.a.claimMilestoneReward(id),false);
}
assert.equal(milestoneRun.a.state.coins,milestoneCoins+305);
assert.deepEqual([...milestoneRun.a.claimedMilestones].sort(),["chapter","collector","explorer","master"]);
const milestoneReload=harness(milestoneRun.storage);
assert.equal(milestoneReload.a.start(manifest.images),true);
for(const id of ["chapter","collector","explorer","master"])assert.equal(milestoneReload.a.claimMilestoneReward(id),false);
assert.equal(milestoneReload.a.state.coins,milestoneCoins+305);
const oldMilestoneSave=JSON.parse(milestoneRun.storage.get("snapville.progress.v1"));
delete oldMilestoneSave.claimedMilestones;
milestoneRun.storage.set("snapville.progress.v1",JSON.stringify(oldMilestoneSave));
const oldMilestoneReload=harness(milestoneRun.storage);
assert.equal(oldMilestoneReload.a.start(manifest.images),true);
assert.deepEqual([...oldMilestoneReload.a.claimedMilestones],[]);
console.log("PASS: milestone rewards unlock at progress goals, award once, persist, and migrate old saves");
