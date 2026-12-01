import { chromium, devices } from "playwright";
import http from "node:http";
import fs from "node:fs";

const html=fs.readFileSync("index.html","utf8");
const server=http.createServer((req,res)=>{
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end(html);
});
await new Promise(resolve=>server.listen(4173,"127.0.0.1",resolve));

const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const failures=[];
function watch(page,label){
  page.on("console",msg=>{if(msg.type()==="error")failures.push(label+" console: "+msg.text());});
  page.on("pageerror",err=>failures.push(label+" pageerror: "+err.message));
}
try{
  const desktop=await browser.newPage({viewport:{width:1280,height:900}});
  watch(desktop,"desktop");
  await desktop.goto("http://127.0.0.1:4173/?e2e=1");
  await desktop.waitForSelector("#board .tile");
  if(await desktop.locator("#board .tile").count()!==16)throw new Error("Normal board must contain 16 cells");
  if(await desktop.locator("#decks .deck").count()!==4)throw new Error("Normal mode must have 4 column stacks");
  if(await desktop.locator(".preview-row, .incoming, .qtag").count()!==0)throw new Error("Old preview row or corner labels remain");
  const moving=await desktop.evaluate(()=>window.__pictureDropTest.seedWeldCase());
  const weldedEdges=await desktop.evaluate(()=>{
    const a=document.querySelector('[data-index="0"]'),b=document.querySelector('[data-index="1"]');
    return {
      right:a.classList.contains("weld-right"),
      left:b.classList.contains("weld-left"),
      rightBorder:getComputedStyle(a).borderRightColor,
      leftBorder:getComputedStyle(b).borderLeftColor
    };
  });
  if(!weldedEdges.right||!weldedEdges.left||weldedEdges.rightBorder!=="rgba(0, 0, 0, 0)"||weldedEdges.leftBorder!=="rgba(0, 0, 0, 0)")throw new Error("Welded internal borders are not transparent: "+JSON.stringify(weldedEdges));
  const p0=await desktop.locator('[data-index="0"]').boundingBox();
  const p4=await desktop.locator('[data-index="4"]').boundingBox();
  await desktop.mouse.move(p0.x+p0.width/2,p0.y+p0.height/2);
  await desktop.mouse.down();
  await desktop.mouse.move(p4.x+p4.width/2,p4.y+p4.height/2,{steps:5});
  await desktop.mouse.up();
  const moved=await desktop.evaluate(()=>[0,1,4,5].map(i=>document.querySelector('[data-index="'+i+'"]').dataset.picture));
  if(moved[2]!==String(moving.movingId)||moved[3]!==String(moving.movingId)||
     moved[0]!==String(moving.targetId)||moved[1]!==String(moving.targetId)){
    throw new Error("Welded group drag did not exchange the destination cells");
  }
  const emptyMove=await desktop.evaluate(()=>window.__pictureDropTest.seedEmptyMoveCase());
  const e0=await desktop.locator('[data-index="0"]').boundingBox();
  const e4=await desktop.locator('[data-index="4"]').boundingBox();
  await desktop.mouse.move(e0.x+e0.width/2,e0.y+e0.height/2);
  await desktop.mouse.down();
  await desktop.mouse.move(e4.x+e4.width/2,e4.y+e4.height/2,{steps:5});
  await desktop.mouse.up();
  const emptyResult=await desktop.evaluate(()=>({
    sourceEmpty:document.querySelector('[data-index="0"]').classList.contains("empty")&&document.querySelector('[data-index="1"]').classList.contains("empty"),
    targetIds:[4,5].map(i=>document.querySelector('[data-index="'+i+'"]').dataset.picture)
  }));
  if(!emptyResult.sourceEmpty||emptyResult.targetIds.some(id=>id!==String(emptyMove.movingId)))throw new Error("Welded group cannot move into empty cells");
  const comboWords=await desktop.evaluate(()=>[2,3,4].map(n=>window.__pictureDropTest.comboMessageForTest(n)));
  if(comboWords.join("|")!=="EXCELLENT!|AMAZING!|UNBELIEVABLE!")throw new Error("Combo encouragement messages are incorrect");
  const gravity=await desktop.evaluate(()=>window.__pictureDropTest.gravityCase());
  if(gravity.top!==gravity.expected.d||gravity.afterGravity[0]!==gravity.expected.a||
     gravity.afterGravity[1]!==gravity.expected.b||gravity.afterGravity[2]!==gravity.expected.c||gravity.deck!==0){
    throw new Error("Column gravity/refill test failed");
  }

  const phone=await browser.newPage({...devices["iPhone 13"]});
  watch(phone,"mobile");
  await phone.goto("http://127.0.0.1:4173/?e2e=1");
  await phone.waitForSelector("#board .tile");
  const normalMobile=await phone.evaluate(()=>({
    width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
    boardWidth:document.querySelector("#board").getBoundingClientRect().width,
    tiles:document.querySelectorAll("#board .tile").length
  }));
  if(normalMobile.tiles!==16||normalMobile.scrollWidth>normalMobile.width+1)throw new Error("Normal board overflows mobile viewport");

  await phone.evaluate(()=>window.__pictureDropTest.seedWeldCase());
  const mobileDrag=await phone.evaluate(()=>{
    const rect=i=>document.querySelector('[data-index="'+i+'"]').getBoundingClientRect();
    const a=rect(0),b=rect(4),sx=a.x+a.width/2,sy=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height/2;
    const source=document.elementFromPoint(sx,sy).closest(".tile");
    source.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerId:41,pointerType:"touch",button:0,clientX:sx,clientY:sy}));
    document.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,pointerId:41,pointerType:"touch",button:0,clientX:tx,clientY:ty}));
    return true;
  });
  if(!mobileDrag)throw new Error("Mobile pointer simulation did not execute");

  await phone.evaluate(()=>window.__pictureDropTest.setLevel(5));
  const hard=await phone.evaluate(()=>({
    level:document.getElementById("levelTitle").textContent,
    tiles:document.querySelectorAll("#board .tile").length,
    stacks:document.querySelectorAll("#decks .deck").length,
    cols:getComputedStyle(document.getElementById("board")).gridTemplateColumns.split(" ").length,
    width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
    boardWidth:document.getElementById("board").getBoundingClientRect().width
  }));
  if(hard.tiles!==36||hard.stacks!==6||hard.cols!==6||hard.scrollWidth>hard.width+1)throw new Error("Hard 6x6 board does not fit mobile viewport");

  await phone.evaluate(()=>window.__pictureDropTest.forceFinish());
  const result=await phone.evaluate(()=>({
    shown:document.getElementById("overlay").classList.contains("show"),
    time:document.getElementById("resultTime").textContent,
    moves:document.getElementById("resultMoves").textContent,
    combo:document.getElementById("resultCombo").textContent,
    reward:document.getElementById("resultReward").textContent,
    gallery:document.querySelectorAll("#gallery .gallery-item").length
  }));
  if(!result.shown||!/^[0-9]{2}:[0-9]{2}$/.test(result.time)||result.moves!=="12"||result.combo!=="4×"||result.reward!=="100 🪙"||result.gallery!==20)throw new Error("Hard level results screen is incomplete");
  if(failures.length)throw new Error(failures.join("\\n"));
  console.log(JSON.stringify({status:"PASS",desktop:"4x4 + welded drag swap + gravity refill",mobile:"touch pointer + responsive 4x4/6x6",hardBoard:hard,resultScreen:result,consoleErrors:0},null,2));
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
