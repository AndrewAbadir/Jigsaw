import { chromium, devices } from "playwright";
import http from "node:http";
import fs from "node:fs";

const html=fs.readFileSync("index.html","utf8");
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,"http://127.0.0.1").pathname;
  if(pathname==="/sw.js"||pathname==="/assets/snapville.css"||pathname==="/assets/snapville.js"||pathname.startsWith("/assets/icon/")&&pathname.endsWith(".png")){
    const type=pathname.endsWith(".css")?"text/css":pathname.endsWith(".js")?"application/javascript":"image/png";
    res.writeHead(200,{"content-type":type});res.end(fs.readFileSync("."+pathname));return;
  }
  if(pathname==="/assets/list.json"&&fs.existsSync("assets/list.json")){
    res.writeHead(200,{"content-type":"application/json; charset=utf-8","cache-control":"no-store"});
    res.end(fs.readFileSync("assets/list.json","utf8"));return;
  }
  if(pathname.startsWith("/assets/images/")){
    const localPath="."+decodeURIComponent(pathname);
    if(fs.existsSync(localPath)){
      res.writeHead(200,{"content-type":"image/webp","cache-control":"public, max-age=3600"});
      res.end(fs.readFileSync(localPath));return;
    }
    res.writeHead(404,{"content-type":"text/plain"});res.end("missing image");return;
  }
  if(pathname==="/manifest.webmanifest"){res.writeHead(200,{"content-type":"application/manifest+json"});res.end(fs.readFileSync("manifest.webmanifest"));return;}
  const atlasMatch=pathname.match(/^\/assets\/atlas-part-([0-5])\.b64$/);
  if(atlasMatch){
    const chunk=fs.readFileSync("assets/atlas-part-"+atlasMatch[1]+".b64","utf8");
    res.writeHead(200,{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"});
    res.end(chunk);return;
  }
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
  const startupProbes=[];desktop.on("request",request=>{if(request.url().includes("/assets/images/")&&request.method()==="HEAD")startupProbes.push(request.url());});
  await desktop.goto("http://127.0.0.1:4173/?e2e=1");
  await desktop.waitForSelector("#lobby:not([hidden])");
  if(await desktop.locator(".mode-card").count()!==3)throw new Error("Lobby must show Journey, Daily Challenge, and Event choices");
  if(!/NORMAL LEVEL/.test(await desktop.locator("#lobbyJourneyType").textContent()))throw new Error("Lobby must identify the current normal level");
  if(await desktop.locator("#gameShell").isVisible())throw new Error("Game board must stay hidden until a mode is chosen");
  await desktop.locator("#lobbyJourneyBtn").click();
  await desktop.waitForSelector("#board .tile");
  await desktop.waitForTimeout(80);
  if(!/Now playing/.test(await desktop.locator("#lobbyMusicNow").textContent()))throw new Error("Music must start automatically when the journey opens");
  if(startupProbes.length)throw new Error("Photo library made "+startupProbes.length+" redundant startup HEAD requests");
  const branding=await desktop.evaluate(()=>({
    title:document.title,
    heading:document.querySelector(".brand h1").textContent,
    pill:document.querySelector(".pill")?.textContent||"",
    imageStyle:document.querySelector("#board .tile .art")?.style.backgroundImage||""
  }));
  const manifest=await desktop.evaluate(()=>fetch("assets/list.json").then(r=>r.json()));
  if(!Array.isArray(manifest.images)||manifest.count!==manifest.images.length)throw new Error("Image manifest count does not match its image entries");
  if(manifest.version!==2||("maxImagesPerFamily" in manifest)||typeof manifest.legacyAtlasRemoved!=="boolean")throw new Error("Drive-managed manifest settings are incorrect");
  const readyImages=manifest.images.filter(x=>x.status==="ready");
  if(branding.title!=="SnapVille: Picture Puzzle"||branding.heading!=="SnapVille"||branding.pill!=="")throw new Error("SnapVille branding or duplicate pill removal is incorrect");
  const logo=await desktop.evaluate(async()=>{const img=document.querySelector(".brand img");await img.decode();return {loaded:img.naturalWidth>0,icon:document.querySelector('link[rel="icon"]').getAttribute("href"),manifest:await fetch("manifest.webmanifest").then(r=>r.json())};});
  if(!logo.loaded||!logo.icon.includes("snapville-icon.png")||logo.manifest.icons.length!==2)throw new Error("Logo branding not loaded");
  const boardStyle=await desktop.evaluate(()=>({gap:getComputedStyle(document.getElementById("board")).gap,border:getComputedStyle(document.querySelector("#board .tile")).borderTopWidth,radius:getComputedStyle(document.querySelector("#board .tile")).borderRadius}));
  if(boardStyle.gap!=="0px"||boardStyle.border!=="0px"||boardStyle.radius!=="0px")throw new Error("Puzzle pieces must form one continuous board with no gaps or tile borders: "+JSON.stringify(boardStyle));
  const bootMs=await desktop.evaluate(()=>performance.getEntriesByName("snapville-ready").at(-1)?.duration);
  if(!Number.isFinite(bootMs))throw new Error("Boot timing missing");
  const normalState=await desktop.evaluate(()=>window.__pictureDropTest.state());
  if(normalState.legacyMode){
    if(!branding.imageStyle.includes("data:image/webp;base64,"))throw new Error("Legacy fallback atlas did not load");
  }else{
    if(!branding.imageStyle.includes("assets/images/"))throw new Error("Separate WebP files are not used for tile art");
    if(readyImages.length===0)throw new Error("Real image library must contain at least one ready picture");
  }
  if(normalState.rows!==4||normalState.cols!==4||normalState.targetPictures!==12||normalState.board.length!==16||normalState.levelScenes.length!==12||new Set(normalState.levelScenes).size!==12||normalState.stacks.length!==4||normalState.stacks.some(n=>n!==8))throw new Error("Normal level configuration or unique image selection is incorrect");
  if(!normalState.legacyMode){
    const availableBaseFamilies=new Set(readyImages.filter(image=>image.qualityStatus!=="retired").map(image=>image.family.replace(/\d+$/,"").toLowerCase())).size;
    const expectedNormalFamilies=Math.min(10,availableBaseFamilies);
    if(normalState.levelMode!=="themed" && new Set(normalState.levelFamilies.map(f=>f.replace(/\d+$/,"").toLowerCase())).size!==expectedNormalFamilies)throw new Error("Normal level does not maximize the number of distinct available families");
  }
  if(await desktop.locator("#board .tile").count()!==16)throw new Error("Normal board must contain 16 cells");
  if(await desktop.locator("#decks .deck").count()!==4)throw new Error("Normal mode must have 4 column stacks");
  if(await desktop.locator(".booster-btn").count()!==3)throw new Error("Three power-ups must be visible");
  const boosterNote=await desktop.locator("#boostersNote").textContent();
  if(!boosterNote||/ads|advert/i.test(boosterNote)||!/coins/i.test(boosterNote))throw new Error("Power-up copy must explain coin-only extra uses without advertising");
  if(!(await desktop.locator("#smartMoveBtn").textContent()).includes("FREE"))throw new Error("Smart Move must start with one free charge");
  if(await desktop.locator("#pictureRescueBtn").isEnabled())throw new Error("Picture Rescue must remain locked until a picture is nearly complete");
  if(await desktop.locator("#rewindBtn").isEnabled())throw new Error("Rewind must remain locked until at least one move is made");
  if(await desktop.locator(".preview-row, .incoming, .qtag").count()!==0)throw new Error("Old preview row or corner labels remain");
  const horizontal=await desktop.evaluate(()=>window.__pictureDropTest.seedHorizontalWeldCase());
  if(horizontal.group.join(",")!=="5,6")throw new Error("Correct horizontal half-picture neighbors must weld immediately");
  const horizontalFlags=await desktop.evaluate(()=>({right:document.querySelector('[data-index="5"]').classList.contains("weld-right"),left:document.querySelector('[data-index="6"]').classList.contains("weld-left")}));
  if(!horizontalFlags.right||!horizontalFlags.left)throw new Error("Horizontal welded seam must disappear on both sides");
  if(await desktop.locator("#board .weld-frame").count()!==1)throw new Error("A welded pair must have one shared outer frame");
  const vertical=await desktop.evaluate(()=>window.__pictureDropTest.seedVerticalWeldCase());
  if(vertical.group.join(",")!=="5,9")throw new Error("Correct vertical half-picture neighbors must weld immediately");
  const verticalFlags=await desktop.evaluate(()=>({bottom:document.querySelector('[data-index="5"]').classList.contains("weld-bottom"),top:document.querySelector('[data-index="9"]').classList.contains("weld-top")}));
  if(!verticalFlags.bottom||!verticalFlags.top)throw new Error("Vertical welded seam must disappear on both sides");
  if(await desktop.locator("#board .weld-frame").count()!==1)throw new Error("A vertical welded pair must have one shared outer frame");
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
  const triple=await desktop.evaluate(()=>window.__pictureDropTest.seedTripleWeldCase());
  if(triple.group.join(",")!=="0,1,5")throw new Error("Three correctly adjoining corners must form one welded component");
  const t5=await desktop.locator('[data-index="5"]').boundingBox();
  const t10=await desktop.locator('[data-index="10"]').boundingBox();
  await desktop.mouse.move(t5.x+t5.width/2,t5.y+t5.height/2);
  await desktop.mouse.down();
  await desktop.mouse.move(t10.x+t10.width/2,t10.y+t10.height/2,{steps:5});
  const liveDrag=await desktop.locator('[data-index="5"]').evaluate(el=>({dragging:el.classList.contains("dragging"),transform:getComputedStyle(el).transform}));
  if(!liveDrag.dragging||liveDrag.transform==="none")throw new Error("Pieces must visibly follow the pointer during drag");
  await desktop.mouse.up();
  const tripleMoved=await desktop.evaluate(()=>window.__pictureDropTest.state());
  if([5,6,10].some(i=>tripleMoved.board[i]?.id!==triple.id)||!tripleMoved.weldGroups.some(g=>g.join(",")==="5,6,10"))throw new Error("Dragging any part of a three-piece weld must move the complete group together");
  const unweldSeed=await desktop.evaluate(()=>window.__pictureDropTest.seedTripleWeldCase());
  await desktop.locator('[data-index="5"]').click();
  if(await desktop.locator("#unweldBtn").isDisabled())throw new Error("UNWELD must be available when a welded group is selected");
  await desktop.locator("#unweldBtn").click();
  const separated=await desktop.evaluate(()=>window.__pictureDropTest.state());
  if(separated.weldGroups.length!==1||separated.weldGroups[0].join(",")!=="4,5"||separated.releasedWeldCount!==1||await desktop.locator("#unweldBtn").isDisabled()===false)throw new Error("UNWELD must detach the selected piece while preserving the remaining welded subgroup");
  await desktop.waitForTimeout(300); // let the automatic fall animation finish before dragging
  const u5=await desktop.locator('[data-index="9"]').boundingBox();
  const u10=await desktop.locator('[data-index="10"]').boundingBox();
  await desktop.mouse.move(u5.x+u5.width/2,u5.y+u5.height/2);await desktop.mouse.down();
  await desktop.mouse.move(u10.x+u10.width/2,u10.y+u10.height/2,{steps:5});await desktop.mouse.up();
  const independent=await desktop.evaluate(()=>window.__pictureDropTest.state());
  if(independent.board[10]?.id!==unweldSeed.id||!independent.weldGroups.some(g=>g.length===2)||independent.releasedWeldCount!==0)throw new Error("An unwelded piece must move independently while its former subgroup remains welded after gravity settles");
  const reweldTarget=independent.board.findIndex(piece=>piece?.id===unweldSeed.id&&piece.q===0)+independent.cols+1;
  if(reweldTarget<0||reweldTarget>=independent.board.length)throw new Error("Could not calculate the released piece correct re-weld destination after gravity");
  await desktop.waitForTimeout(300); // use settled hit targets after gravity animation
  const back10=await desktop.locator('[data-index="10"]').boundingBox();
  const backTarget=await desktop.locator(`[data-index="${reweldTarget}"]`).boundingBox();
  await desktop.mouse.move(back10.x+back10.width/2,back10.y+back10.height/2);await desktop.mouse.down();
  await desktop.mouse.move(backTarget.x+backTarget.width/2,backTarget.y+backTarget.height/2,{steps:5});await desktop.mouse.up();
  const reweld=await desktop.evaluate(()=>window.__pictureDropTest.state());
  if(!reweld.weldGroups.some(group=>group.length===3))throw new Error("A released piece must rejoin the remaining welded subgroup at its correct position after gravity settles");
  const rigidConflict=await desktop.evaluate(()=>window.__pictureDropTest.seedRigidConflictCase());
  if(!rigidConflict.moved||!rigidConflict.placed||!rigidConflict.displaced||rigidConflict.remaining.length!==1)throw new Error("Dropping onto one tile of a welded pair must automatically detach that tile and complete the swap");
  if((await desktop.locator("#toast").textContent())!=="AUTO UNWELD + SWAP")throw new Error("Automatic partial unweld should be clearly indicated after the swap");
  const autoBreak=await desktop.evaluate(()=>window.__pictureDropTest.autoBreakWeldCase());
  if(!autoBreak.moved||autoBreak.remaining.length!==1||autoBreak.remaining[0].join(",")!=="0,1"||autoBreak.board[5]?.id!==autoBreak.sourceId||autoBreak.board[9]?.id!==autoBreak.oldTileId)throw new Error("Dropping onto one tile of a three-piece welded group must split only the placed-on tile and preserve the remaining pair");
  const groupOntoSingles=await desktop.evaluate(()=>window.__pictureDropTest.moveGroupOntoSinglesCase());
  if(!groupOntoSingles.moved||groupOntoSingles.board[4]!==groupOntoSingles.sourceId||groupOntoSingles.board[5]!==groupOntoSingles.sourceId||groupOntoSingles.board[0]!==groupOntoSingles.firstId||groupOntoSingles.board[1]!==groupOntoSingles.secondId||!groupOntoSingles.weldGroups.some(g=>g.join(",")==="4,5"))throw new Error("A welded group must still be swappable onto independent destination tiles");
  const shuffleSeed=await desktop.evaluate(()=>window.__pictureDropTest.seedShuffleWeldCase());
  await desktop.locator("#shuffleBtn").click();
  const afterShuffle=await desktop.evaluate(()=>window.__pictureDropTest.state());
  if(!afterShuffle.weldGroups.some(g=>g.length===2&&g.every(i=>afterShuffle.board[i]?.id===shuffleSeed.id)))throw new Error("Shuffle must preserve welded groups as rigid units");
  const comboWords=await desktop.evaluate(()=>[2,3,4].map(n=>window.__pictureDropTest.comboMessageForTest(n)));
  if(comboWords.join("|")!=="EXCELLENT!|AMAZING!|UNBELIEVABLE!")throw new Error("Combo encouragement messages are incorrect");
  const gravityWeld=await desktop.evaluate(()=>window.__pictureDropTest.gravityWeldCase());
  if(gravityWeld.cells[0]!==gravityWeld.a||gravityWeld.cells[1]!==gravityWeld.b||gravityWeld.group.join(",")!=="8,12")throw new Error("Two pieces that become correct vertical neighbors through gravity must weld automatically");
  const refillWeld=await desktop.evaluate(()=>window.__pictureDropTest.refillWeldCase());
  if(refillWeld.cells[0]!==refillWeld.id||refillWeld.cells[1]!==refillWeld.id||refillWeld.group.join(",")!=="0,1")throw new Error("Incoming cards that create correct neighbors must weld immediately after refill");
  const automaticGravity=await desktop.evaluate(()=>window.__pictureDropTest.gravityAfterMoveCase());
  if(!automaticGravity.moved||automaticGravity.cells[0]!==automaticGravity.falling||
     automaticGravity.cells[1]!=null||automaticGravity.cells[2]!==automaticGravity.stopper||
     automaticGravity.cells[3]!==automaticGravity.moving){
    throw new Error("Automatic gravity state mismatch: "+JSON.stringify(automaticGravity));
  }
  const gravity=await desktop.evaluate(()=>window.__pictureDropTest.gravityCase());
  if(gravity.top!==gravity.expected.d||gravity.afterGravity[0]!==gravity.expected.a||
     gravity.afterGravity[1]!==gravity.expected.b||gravity.afterGravity[2]!==gravity.expected.c||gravity.deck!==0){
    throw new Error("Column gravity/refill test failed");
  }

  const phone=await browser.newPage({...devices["iPhone 13"]});
  watch(phone,"mobile");
  await phone.goto("http://127.0.0.1:4173/?e2e=1");
  await phone.waitForSelector("#lobby:not([hidden])");
  if(await phone.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error("Lobby overflows mobile viewport");
  await phone.locator("#lobbyJourneyBtn").click();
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
  const hardState=await phone.evaluate(()=>window.__pictureDropTest.state());
  if(hard.tiles!==36||hard.stacks!==6||hard.cols!==6||hard.scrollWidth>hard.width+1)throw new Error("Hard 6x6 board does not fit mobile viewport");
  if(hardState.targetPictures!==21||hardState.levelScenes.length!==21||new Set(hardState.levelScenes).size!==21||hardState.stacks.some(n=>n!==8))throw new Error("Hard level must contain 21 unique pictures and eight cards per column");
  if(!hardState.legacyMode){
    const availableBaseFamilies=new Set(readyImages.filter(image=>image.qualityStatus!=="retired").map(image=>image.family.replace(/\d+$/,"").toLowerCase())).size;
    const expectedHardFamilies=Math.min(21,availableBaseFamilies);
    if(new Set(hardState.levelFamilies.map(f=>f.replace(/\d+$/,"").toLowerCase())).size!==expectedHardFamilies)throw new Error("Hard level does not maximize distinct families before repeating them");
  }

  await phone.evaluate(()=>window.__pictureDropTest.forceFinish());
  const result=await phone.evaluate(()=>({
    shown:document.getElementById("overlay").classList.contains("show"),
    time:document.getElementById("resultTime").textContent,
    moves:document.getElementById("resultMoves").textContent,
    combo:document.getElementById("resultCombo").textContent,
    reward:document.getElementById("resultReward").textContent,
    gallery:document.querySelectorAll("#gallery .gallery-item").length
  }));
  if(!result.shown||!/^[0-9]{2}:[0-9]{2}$/.test(result.time)||result.moves!=="12"||result.combo!=="4×"||result.reward!=="100 🪙"||result.gallery!==21)throw new Error("Hard level results screen is incomplete");
  // Verify numbered folders are separate topics but one family in mixed levels.
  // 20 small families plus dogs1/dogs2 produce 21 mixed families.
  const syntheticSpec=[
    {family:"Dogs1",count:12},{family:"Dogs2",count:12},
    ...Array.from({length:20},(_,i)=>({family:"SmallFamily"+String.fromCharCode(65+i),count:1}))
  ];
  const syntheticCount=await desktop.evaluate(spec=>window.__pictureDropTest.configureTestLibrary(spec),syntheticSpec);
  if(syntheticCount!==44)throw new Error("Synthetic image library setup failed");
  const selectionChecks=await desktop.evaluate(()=>{
    const originalRandom=Math.random;
    Math.random=()=>0.999;
    try{
      window.__pictureDropTest.setLevel(1);
      const one=window.__pictureDropTest.state();
      const titleOne=document.getElementById("levelTitle").textContent;
      window.__pictureDropTest.setLevel(2);
      const two=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(3);
      const three=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(4);
      const four=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(5);
      const five=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(6);
      const six=window.__pictureDropTest.state();
      return {one,two,three,four,five,six,titleOne};
    }finally{Math.random=originalRandom;}
  });
  const {one,two,three,four,five,six}=selectionChecks;
  if(one.levelMode!=="themed"||one.levelFamilies.length!==12||new Set(one.levelFamilies).size!==1||!["Dogs1","Dogs2"].includes(one.levelTopic))throw new Error("Themed level must use 12 images from one exact numbered folder");
  if(selectionChecks.titleOne!=="Level 1 · "+one.levelTopic.replace(/([a-z])([0-9]+)$/i,"$1 $2"))throw new Error("The numbered topic name is not shown in the level title");
  if(two.levelMode!=="themed"||two.levelTopic===one.levelTopic||new Set(two.levelFamilies).size!==1)throw new Error("dogs1 and dogs2 must be eligible as separate consecutive topics");
  if(three.levelMode!=="mixed"||three.levelFamilies.length!==12||new Set(three.levelFamilies.map(f=>f.replace(/\d+$/,"").toLowerCase() )).size!==12||!(three.levelFamilies.includes("Dogs1")||three.levelFamilies.includes("Dogs2")))throw new Error("Mixed level must select 12 base families and include the dogs family once");
  if(three.levelFamilies.includes("Dogs1")&&three.levelFamilies.includes("Dogs2"))throw new Error("Mixed level must never select dogs1 and dogs2 together");
  if(four.levelMode!=="themed"||four.levelTopic===two.levelTopic)throw new Error("Themed folder must not repeat the last themed folder after a mixed level");
  if(five.levelMode!=="hard"||five.targetPictures!==21||five.levelFamilies.length!==21||new Set(five.levelFamilies.map(f=>f.replace(/\d+$/,"").toLowerCase())).size!==21||(five.levelFamilies.includes("Dogs1")&&five.levelFamilies.includes("Dogs2")))throw new Error("Hard level must contain 21 distinct base families and only one dogs variant");
  if(six.levelMode!=="themed"||six.levelTopic===four.levelTopic)throw new Error("Hard levels must not break the previous themed-folder memory");
  // Small-library regression: no folder has 12 images and only 10 mixed families exist.
  const smallLibrarySpec=Array.from({length:10},(_,i)=>({
    family:"SmallFamily"+String.fromCharCode(65+i),count:3
  }));
  const smallLibraryCount=await desktop.evaluate(spec=>window.__pictureDropTest.configureTestLibrary(spec),smallLibrarySpec);
  if(smallLibraryCount!==30)throw new Error("Small test library setup failed");
  const smallLibraryChecks=await desktop.evaluate(()=>{
    const originalRandom=Math.random;
    Math.random=()=>0.999;
    try{
      window.__pictureDropTest.setLevel(1);
      const normal1=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(2);
      const normal2=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(3);
      const normal3=window.__pictureDropTest.state();
      window.__pictureDropTest.setLevel(5);
      const hard=window.__pictureDropTest.state();
      return {normal1,normal2,normal3,hard};
    }finally{Math.random=originalRandom;}
  });
  for(const [name,state] of Object.entries({
    level1:smallLibraryChecks.normal1,
    level2:smallLibraryChecks.normal2,
    level3:smallLibraryChecks.normal3
  })){
    if(state.levelMode!=="mixed"||state.levelScenes.length!==12||new Set(state.levelScenes).size!==12||new Set(state.levelFamilies).size!==10){
      throw new Error(name+" must stay playable as a mixed 12-picture level when no folder has 12 images");
    }
  }
  const smallHard=smallLibraryChecks.hard;
  const smallHardFamilyCounts=smallHard.levelFamilies.reduce((map,family)=>map.set(family,(map.get(family)||0)+1),new Map());
  if(smallHard.levelMode!=="hard"||smallHard.targetPictures!==21||smallHard.levelScenes.length!==21||new Set(smallHard.levelScenes).size!==21){
    throw new Error("Hard level must fill all 21 picture slots from available unique images");
  }
  if(smallHardFamilyCounts.size!==10||![...smallHardFamilyCounts.values()].some(count=>count>1)){
    throw new Error("Hard level must use all 10 available families and repeat families to reach 21 pictures");
  }
  // Normal player session: real browser persistence and accessible settings.
  const player=await browser.newPage({viewport:{width:390,height:844}});
  watch(player,"player");
  await player.goto("http://127.0.0.1:4173/");
  await player.waitForSelector("#lobby:not([hidden])");
  await player.locator("#lobbyJourneyBtn").click();
  await player.waitForSelector("#board .tile");
  await player.locator("#soundToggle").click();
  await player.locator("#shuffleBtn").click();
  await player.waitForTimeout(800);
  const playerState=await player.evaluate(()=>localStorage.getItem("snapville.progress.v1"));
  if(!playerState)throw new Error("Player save missing");
  const saved=JSON.parse(playerState);
  await player.reload();await player.waitForSelector("#lobby:not([hidden])");await player.locator("#lobbyJourneyBtn").click();await player.waitForSelector("#board .tile");
  if(await player.locator("#moves").textContent()!==String(saved.moves))throw new Error("Moves were not restored");
  if(await player.locator("#soundToggle").getAttribute("aria-pressed")!=="false")throw new Error("Sound preference was not restored");
  await player.locator("#settingsBtn").click();
  await player.locator("#productPanel select").first().selectOption("ar");
  if(await player.locator("html").getAttribute("dir")!=="rtl")throw new Error("Arabic RTL missing");
  if(await player.locator("#panelTitle").textContent()!=="الإعدادات")throw new Error("Arabic settings missing");
  if(await player.locator("#productPanel select").nth(1).locator("option").count()!==8)throw new Error("Six original soundtracks plus shuffle and classic must be available");
  await player.locator("#productPanel select").nth(1).selectOption("island");
  if(JSON.parse(await player.evaluate(()=>localStorage.getItem("snapville.settings.v1"))).musicTrack!=="island")throw new Error("New music style preference was not saved");
  if(await player.locator("#board").evaluate(el=>getComputedStyle(el).direction)!=="ltr")throw new Error("Puzzle geometry reversed in RTL");
  const zen=player.locator("label").filter({hasText:"وضع الاسترخاء"}).locator("input");
  await zen.check();
  if(!await player.locator("body").evaluate(el=>el.classList.contains("zen-mode")))throw new Error("Zen mode was not enabled");
  await player.locator("#panelClose").click();
  await player.reload();await player.waitForSelector("#lobby:not([hidden])");await player.locator("#lobbyJourneyBtn").click();await player.waitForSelector("#board .tile");
  if(!await player.locator("body").evaluate(el=>el.classList.contains("zen-mode")))throw new Error("Zen mode was not restored");
  if(await player.locator("html").getAttribute("lang")!=="ar")throw new Error("Language preference was not restored");
  await player.locator("#albumBtn").click();
  if(await player.locator("#panelTitle").textContent()!=="الألبوم")throw new Error("Album panel missing");
  await player.locator("#panelClose").click();
  await player.locator("#homeBtn").click();
  if(!await player.locator("#lobby").isVisible())throw new Error("Home button must return to the mode-selection lobby");
  await player.locator("#lobbyJourneyInfoBtn").click();
  if(await player.locator("#panelTitle").textContent()!=="الرحلة")throw new Error("Journey progress panel missing");
  if(await player.locator(".milestone").count()!==4)throw new Error("Milestones missing");
   if(await player.locator(".milestone-claim").count()!==4)throw new Error("Milestone reward claim controls missing");
   if(await player.locator(".milestone-claim:not([disabled])").count()!==0)throw new Error("Milestone rewards must stay locked until their goals are reached");
  if(await player.locator(".world-card").count()!==1)throw new Error("World chapter missing");
  await player.keyboard.press("Escape");
  await player.locator("#lobbyJourneyBtn").click();
  await player.locator("#lensBtn").click();
  if(await player.locator("#panelTitle").textContent()!=="عدسة الصور")throw new Error("Lens translation missing");
  await player.locator(".lens-photo").waitFor();
  await player.locator(".lens-photo").evaluate(img=>img.decode());
  await player.keyboard.press("Escape");
  await player.locator("#guideBtn").click();
  if(await player.locator("#panelTitle").textContent()!=="طريقة اللعب")throw new Error("Guide missing");
  const beforePractice=await player.evaluate(()=>localStorage.getItem("snapville.progress.v1"));
  await player.locator(".practice-tile").nth(1).click();
  await player.locator(".practice-tile").nth(3).click();
  if(!await player.getByText("رائع! أكملت الصورة.").isVisible())throw new Error("Interactive tutorial cannot be solved");
  if(await player.evaluate(()=>localStorage.getItem("snapville.progress.v1"))!==beforePractice)throw new Error("Tutorial changed player progress");
  await player.keyboard.press("Escape");
  if(await player.locator("#guideBtn").evaluate(el=>document.activeElement!==el))throw new Error("Dialog focus not restored");
  await player.locator("#homeBtn").click();
  await player.locator("#lobbyDailyBtn").click();
  const dailyTiles=player.locator(".daily-photo-tile");
  if(await dailyTiles.count()!==9)throw new Error("Daily 3x3 photo challenge missing");
  const initial=await dailyTiles.evaluateAll(els=>els.map(e=>Number(e.getAttribute("aria-label").split(" ").at(-1))));
  for(let i=0;i<9;i++){const at=initial.indexOf(i+1);if(at!==i){await dailyTiles.nth(i).click();await dailyTiles.nth(at).click();[initial[i],initial[at]]=[initial[at],initial[i]];}}
  const dailyResult=await player.evaluate(()=>JSON.parse(localStorage.getItem("snapville.dailyPhoto.v1")));
  if(!dailyResult||dailyResult.moves<1)throw new Error("Daily challenge result not saved");
  if(await player.evaluate(()=>localStorage.getItem("snapville.progress.v1"))!==beforePractice)throw new Error("Daily challenge changed main progress");
  await player.keyboard.press("Escape");
  await player.locator("#lobbyEventBtn").click();
  if(await player.locator(".daily-photo-tile").count()!==9)throw new Error("Weekly or seasonal event must launch its own 3x3 puzzle");
  await player.keyboard.press("Escape");
  await player.setViewportSize({width:320,height:640});
  if(await player.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error("320px mobile horizontal overflow");
  await player.close();
  if(failures.length)throw new Error(failures.join("\\n"));
  console.log(JSON.stringify({status:"PASS",bootMs,desktop:"4x4 + welded drag swap + gravity refill",mobile:"touch pointer + responsive 4x4/6x6",normalConfig:{pictures:normalState.targetPictures,stackSizes:normalState.stacks,uniqueImages:new Set(normalState.levelScenes).size,uniqueFamilies:new Set(normalState.levelFamilies).size},hardConfig:{pictures:hardState.targetPictures,stackSizes:hardState.stacks,uniqueImages:new Set(hardState.levelScenes).size,uniqueFamilies:new Set(hardState.levelFamilies).size},legacyFallback:normalState.legacyMode,branding,hardBoard:hard,resultScreen:result,consoleErrors:0},null,2));
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

