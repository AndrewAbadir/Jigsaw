
(()=>{
const $=id=>document.getElementById(id);
const bgMusic=$("bgMusic");
const qaMode=location.hostname==="127.0.0.1"||location.hostname==="localhost";
const testing=qaMode&&new URLSearchParams(location.search).has("e2e");
const SAVE_KEY="snapville.progress.v1", JOURNEY_KEY="snapville.journey.v1", SETTINGS_KEY="snapville.settings.v1";
const TUTORIAL_KEY="snapville.tutorial.v1";
function readStored(key){try{return JSON.parse(localStorage.getItem(key)||"null");}catch{return null;}}
function writeStored(key,value){if(testing||(key==="snapville.album.v1"&&saveSuspended))return;try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
const preferences=readStored(SETTINGS_KEY)||{};
let language=preferences.language==="ar"?"ar":"en",theme=["forest","sunset","winter"].includes(preferences.theme)?preferences.theme:"classic",volume=Number.isFinite(preferences.volume)?Math.max(0,Math.min(1,preferences.volume)):.24,reducedMotion=preferences.reducedMotion===true,zen=preferences.zen===true;
const ar={"POWER-UPS":"وسائل المساعدة","One free use per level · optional ads for extra uses":"استخدام مجاني لكل وسيلة في كل مرحلة · الاستخدامات الإضافية بالعملات","SMART MOVE":"حركة ذكية","PICTURE RESCUE":"إنقاذ صورة","REWIND ×3":"تراجع ×٣","FREE ×1":"مجانية ×١","No useful move is available right now":"لا توجد حركة مفيدة متاحة الآن","Smart move activated":"تم تنفيذ الحركة الذكية","Picture rescued":"تم إنقاذ الصورة","Rewound recent moves":"تم التراجع عن الحركات الأخيرة","Music style":"نمط الموسيقى","Shuffle mix":"تشغيل عشوائي","Existing soundtrack":"الموسيقى الحالية","Harbor piano":"بيانو الميناء","Forest bells":"أجراس الغابة","Winter night":"ليلة شتوية","Island marimba":"ماريمبا الجزيرة","Starlight dreams":"أحلام النجوم","Festival parade":"موكب المهرجان","Now playing: ":"يُعزف الآن: ","Selected: ":"المختار: ","Music off":"الموسيقى متوقفة","One free use per level · extra uses cost coins":"استخدام مجاني واحد لكل وسيلة في المرحلة · الاستخدامات الإضافية بالعملات","Earn more coins to use this power-up.":"اجمع عملات إضافية لاستخدام وسيلة المساعدة.","WELCOME BACK":"أهلاً بعودتك","Choose your adventure":"اختر مغامرتك","Pick a mode and jump into the fun.":"اختر طريقة اللعب وابدأ المتعة.","YOUR JOURNEY":"رحلتك","Continue journey":"متابعة الرحلة","PLAY NOW ↗":"العب الآن ↗","DAILY":"يومي","Daily photo challenge":"تحدي صورة اليوم","A fresh 3 × 3 puzzle every day":"لغز جديد ٣ × ٣ كل يوم","LIMITED EVENT":"فعالية محدودة","Weekly postcard":"بطاقة الأسبوع","Play for special rewards":"العب واربح مكافآت مميزة","CHRISTMAS EVENT":"فعالية الكريسماس","WEEKLY EVENT":"فعالية الأسبوع","3 × 3 · Best ":"٣ × ٣ · أفضل نتيجة ","No result yet · 3 × 3":"لا توجد نتيجة بعد · ٣ × ٣","Normal level":"مستوى عادي","Hard level":"مستوى صعب","NORMAL LEVEL":"مستوى عادي","HARD LEVEL":"مستوى صعب","LEVEL ":"المرحلة ","NORMAL · 4 × 4":"عادي · ٤ × ٤","HARD · 6 × 6":"صعب · ٦ × ٦","10 pictures":"١٠ صور","12 pictures":"١٢ صورة","21 pictures":"٢١ صورة","DAILY LOGIN GIFT":"هدية الدخول اليومية","Collect":"استلم","COLLECT":"استلم","COLLECTED":"تم الاستلام","PROGRESS":"التقدم","HOME":"الرئيسية","⌂ HOME":"⌂ الرئيسية","ALBUM":"الألبوم","▧ ALBUM":"▧ الألبوم","SETTINGS":"الإعدادات","⚙ SETTINGS":"⚙ الإعدادات","DAILY":"يومي","PLAY ↗":"العب ↗","EXPLORE ↗":"اكتشف ↗","📷 MY PHOTOS":"📷 صوري","PHOTOS IN YOUR LIBRARY":"صورة في مكتبتك","Your progress is saved on this device.":"تقدمك محفوظ على هذا الجهاز.","Winter":"شتوية","Snowfall":"تساقط الثلوج","Your next gift is ready":"هدية اليوم في انتظارك","Collect your daily gift":"استلم هدية دخولك اليومية","Daily gift claimed":"تم استلام هدية اليوم","Weekly postcard contest":"مسابقة البطاقات الأسبوعية","Christmas postcard event":"فعالية بطاقات الكريسماس","Starts December 15":"تبدأ ١٥ ديسمبر","Play this week’s postcard":"العب تحدي هذا الأسبوع","Complete the photo to win coins and a seasonal theme":"أكمل الصورة واربح عملات وخلفية موسمية","Share result":"مشاركة النتيجة","Your best":"أفضل نتيجة","Event reward":"جائزة الفعالية","Score":"النقاط","Pictures":"الصور","Moves":"الحركات","Coins":"العملات","Incoming cards":"البطاقات القادمة","Each column refills from its own stack":"كل عمود يتجدد من مخزونه","✦ HINT":"✦ تلميح","⟳ SHUFFLE":"⟳ خلط","↗ UNWELD":"↗ فصل","↻ RESTART":"↻ إعادة","✦ JOURNEY":"✦ الرحلة","▧ ALBUM":"▧ الألبوم","⚙ SETTINGS":"⚙ الإعدادات","TIME":"الوقت","MOVES":"الحركات","BEST COMBO":"أفضل سلسلة","REWARD":"المكافأة","Completed pictures":"الصور المكتملة","NEXT LEVEL":"المرحلة التالية","Level":"المرحلة","HARD":"صعبة","MIXED":"متنوعة","pictures":"صور","coins":"عملات","4 × 4 NORMAL BOARD":"لوحة عادية ٤ × ٤","6 × 6 HARD BOARD":"لوحة صعبة ٦ × ٦","PICTURE COMPLETE!":"اكتملت الصورة!","EXCELLENT!":"ممتاز!","AMAZING!":"رائع!","UNBELIEVABLE!":"مذهل!","SWAPPED":"تم التبديل","BOARD SHUFFLED":"تم خلط اللوحة","PIECE UNWELDED":"تم فصل القطعة","AUTO UNWELD + SWAP":"فصل وتبديل تلقائي","A PICTURE IS READY!":"الصورة جاهزة!","WELD MATCHING CORNERS TOGETHER":"اجمع الأجزاء المتوافقة","SELECTED WELDED GROUP":"تم اختيار المجموعة","SELECT A WELDED PIECE FIRST":"اختر قطعة ملتحمة أولاً","Turn music off":"إيقاف الموسيقى","Turn music on":"تشغيل الموسيقى","Turn sound effects off":"إيقاف المؤثرات","Turn sound effects on":"تشغيل المؤثرات","Turn vibration off":"إيقاف الاهتزاز","Turn vibration on":"تشغيل الاهتزاز","Picture tile":"قطعة صورة","Empty space":"مكان فارغ","Continue playing":"متابعة اللعب","Settings":"الإعدادات","Journey":"الرحلة","Album":"الألبوم","Music":"الموسيقى","Sound effects":"المؤثرات الصوتية","Vibration":"الاهتزاز","Volume":"مستوى الصوت","Reduced motion":"تقليل الحركة","Language":"اللغة","Theme":"الخلفية","Classic":"كلاسيكية","Forest":"الغابة","Sunset":"الغروب","Your reconstructed photos":"صورك المكتملة","Complete levels to collect photos.":"أكمل المراحل لجمع الصور.","Your next destination":"وجهتك التالية","Explore a new chapter every five levels.":"اكتشف فصلاً جديداً كل خمس مراحل.","Restart this level? Current level moves and pictures will be lost, but your completed levels and coins will be kept.":"إعادة المرحلة الحالية؟ ستُحذف حركاتها وصورها مع الاحتفاظ بالمراحل السابقة والعملات."};
const tr=x=>language==="ar"?(ar[x]||x):x;
const albumStored=readStored("snapville.album.v1");
let album=new Set(Array.isArray(albumStored)?albumStored.filter(x=>typeof x==="string"):[]);
function updateLook(){if(!document.documentElement)return;document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";document.body.classList.toggle("theme-forest",theme==="forest");document.body.classList.toggle("theme-sunset",theme==="sunset");document.body.classList.toggle("theme-winter",theme==="winter");document.body.classList.toggle("reduce-motion",reducedMotion);document.body.classList.toggle("zen-mode",zen);$("lensBtn").textContent=language==="ar"?"◉ عدسة":"◉ LENS";$( "guideBtn").textContent=language==="ar"?"؟ طريقة اللعب":"? HOW TO PLAY";$("undoBtn").textContent=language==="ar"?"↶ تراجع":"↶ UNDO";for(const el of document.querySelectorAll(".stat span,.decks-title b,.decks-title span,.nav button,.result-stats small,.gallery-title,#hintBtn,#shuffleBtn,#restartBtn")){el.dataset.original||=el.textContent;el.textContent=tr(el.dataset.original);}const tip=document.querySelector(".tip");if(tip){tip.dataset.original||=tip.textContent;tip.textContent=language==="ar"?"اجمع أرباع الصور المتوافقة. اسحب قطعة أو مجموعة ملتحمة، أو انقر على موضعين للتبديل. أكمل الصور لتجديد الأعمدة وإنهاء المرحلة.":tip.dataset.original;}}

let musicEnabled=preferences.music!==false,soundEnabled=preferences.sound!==false,vibrationEnabled=preferences.vibration!==false,audioReady=false,audioCtx=null;
let musicTrack=["classic","harbor","forest","winter","island","starlight","festival","mix"].includes(preferences.musicTrack)?preferences.musicTrack:"mix";
let musicTrackChosen=preferences.musicTrackChosen===true;
if(musicTrack==="classic"&&!musicTrackChosen)musicTrack="mix";
let currentMusicTrack="",musicTimer=null,musicTrackTimer=null,musicStep=0,musicQueue=[];
function saveSettings(){writeStored(SETTINGS_KEY,{music:musicEnabled,sound:soundEnabled,vibration:vibrationEnabled,language,theme,volume,reducedMotion,zen,musicTrack,musicTrackChosen});}
if(bgMusic){bgMusic.volume=volume;bgMusic.loop=true;}
const MUSIC_TRACKS=Object.freeze({
 harbor:{root:196,scale:[0,2,4,7,9,12,14],pattern:[0,2,4,5,4,2,1,3,0,2,5,4,6,5,3,2,0,3,5,4,2,4,6,5,1,3,4,2,5,4,2,0],chords:[[0,4,7],[5,9,12],[3,7,10],[4,7,11]],beat:420,wave:"triangle",padWave:"sine",duration:.62,peak:.024,attack:.045},
 forest:{root:220,scale:[0,2,4,7,9,12,14],pattern:[0,3,4,6,4,2,1,3,0,2,4,5,6,4,3,1,0,3,5,4,2,4,6,5,1,2,4,6,5,3,2,0],chords:[[0,4,7],[2,5,9],[5,9,12],[0,4,7]],beat:520,wave:"sine",padWave:"sine",duration:1.02,peak:.017,attack:.12,sparkle:true},
 winter:{root:196,scale:[0,2,3,5,7,8,10,12],pattern:[0,2,5,4,3,1,2,4,0,2,6,5,4,2,1,3,0,3,5,7,5,3,2,4,0,2,5,4,6,5,3,1],chords:[[0,3,7],[5,8,12],[3,7,10],[0,3,7]],beat:610,wave:"sine",padWave:"triangle",duration:1.35,peak:.014,attack:.18},
 island:{root:261.63,scale:[0,2,4,7,9,12,14],pattern:[0,4,2,5,4,2,6,4,0,2,4,6,5,4,2,1,0,4,5,2,6,4,2,5,1,3,5,4,2,4,6,0],chords:[[0,4,7],[5,9,12],[3,7,10],[4,7,11]],beat:330,wave:"triangle",padWave:"sine",duration:.34,peak:.025,attack:.012,pulse:true},
 starlight:{root:174.61,scale:[0,3,5,7,10,12,15],pattern:[0,2,4,5,3,2,1,4,0,3,5,6,4,2,3,1,0,2,5,4,6,5,3,2,1,4,6,5,3,2,4,0],chords:[[0,3,7],[5,8,12],[3,7,10],[0,3,7]],beat:560,wave:"sine",padWave:"sine",duration:1.42,peak:.013,attack:.2,sparkle:true},
 festival:{root:246.94,scale:[0,2,4,7,9,12,14],pattern:[0,2,4,2,5,4,6,4,0,3,5,3,6,5,4,2,1,3,5,4,6,4,2,5,0,2,4,6,5,3,2,0],chords:[[0,4,7],[5,9,12],[3,7,10],[4,7,11]],beat:290,wave:"triangle",padWave:"triangle",duration:.25,peak:.022,attack:.009,pulse:true}
});
function stopMusic(){if(musicTimer!==null){clearInterval(musicTimer);musicTimer=null;}if(musicTrackTimer!==null){clearTimeout(musicTrackTimer);musicTrackTimer=null;}if(bgMusic)bgMusic.pause();}
function playMusicNote(freq,at,duration,peak,type="sine",attack=.04,detune=0){
 if(!audioCtx)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.detune.setValueAtTime(detune,at);gain.gain.setValueAtTime(.0001,at);
 gain.gain.exponentialRampToValueAtTime(Math.max(.0001,peak*volume/.24),at+Math.min(attack,duration*.45));
 gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(gain);gain.connect(audioCtx.destination);osc.start(at);osc.stop(at+duration+.025);
}
function musicTrackName(id){
 const names={classic:"Existing soundtrack",harbor:"Harbor piano",forest:"Forest bells",winter:"Winter night",island:"Island marimba",starlight:"Starlight dreams",festival:"Festival parade"};
 return id==="mix"?tr("Shuffle mix"):tr(names[id]||"Shuffle mix");
}
function updateMusicNow(){
 const el=$("lobbyMusicNow");if(el)el.textContent=musicEnabled?bi("♫ Now playing: ","♫ يُعزف الآن: ")+musicTrackName(currentMusicTrack||musicTrack):tr("Music off");
}
function startMusic(){
 if(!audioReady||!musicEnabled||!audioCtx)return;
 stopMusic();
 if(musicTrack==="classic"){currentMusicTrack="classic";updateMusicNow();if(bgMusic){bgMusic.volume=volume;bgMusic.play().catch(()=>{});}return;}
 const choices=Object.keys(MUSIC_TRACKS);
 if(musicTrack==="mix"){
  if(!musicQueue.length)musicQueue=choices.filter(id=>id!==currentMusicTrack).sort(()=>Math.random()-.5);
  currentMusicTrack=musicQueue.shift()||choices[0];
 }else currentMusicTrack=MUSIC_TRACKS[musicTrack]?musicTrack:"harbor";
 const track=MUSIC_TRACKS[currentMusicTrack],frequency=semitone=>track.root*Math.pow(2,semitone/12);
 const tick=()=>{
  if(!audioCtx||!musicEnabled)return;
  const step=musicStep++%track.pattern.length,at=audioCtx.currentTime+.035;
  const note=track.scale[track.pattern[step]%track.scale.length],octave=step%8===0?12:(step%8===4?12:0);
  playMusicNote(frequency(note+octave),at,track.duration,track.peak,track.wave,track.attack);
  if(step%8===0){
   const chord=track.chords[Math.floor(step/8)%track.chords.length];
   chord.forEach((semitone,index)=>playMusicNote(frequency(semitone-12),at+index*.022,track.beat/1000*7.4,track.peak*.23,track.padWave,.14));
   playMusicNote(frequency(chord[0]-24),at,track.beat/1000*6.5,track.peak*.58,"sine",.05);
  }
  if(step%4===2)playMusicNote(frequency(track.scale[(track.pattern[(step+3)%track.pattern.length]+2)%track.scale.length]+12),at+.035,track.duration*.7,track.peak*.48,"sine",.025);
  if(track.sparkle&&step%8===4)playMusicNote(frequency(note+24),at+.12,track.duration*.9,track.peak*.3,"sine",.025);
  if(track.pulse&&step%4===0)playMusicNote(track.root*.5,at,.12,track.peak*.34,"sine",.008);
 };
 musicStep=0;tick();musicTimer=setInterval(tick,track.beat);
 if(musicTrack==="mix")musicTrackTimer=setTimeout(()=>{if(musicEnabled&&musicTrack==="mix")startMusic();},Math.max(12000,track.beat*track.pattern.length*2));
 updateMusicNow();
}
function ensureAudio(){
 if(!audioCtx){const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx)audioCtx=new Ctx();}
 const begin=()=>{audioReady=true;if(musicEnabled&&musicTimer===null)startMusic();};
 if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume().then(begin).catch(()=>{});
 else begin();
}
function setToggle(id,enabled,offLabel,onLabel){
 const el=$(id);if(!el)return;el.classList.toggle("active",enabled);el.setAttribute("aria-label",tr(enabled?offLabel:onLabel));el.setAttribute("aria-pressed",String(enabled));
}
function playMergeSound(){
 if(!soundEnabled)return;ensureAudio();if(!audioCtx)return;
 const now=audioCtx.currentTime,notes=[659.25,783.99,987.77,1318.51];
 notes.forEach((freq,i)=>{
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
  osc.type=i===3?"sine":"triangle";osc.frequency.setValueAtTime(freq,now+i*.055);
  gain.gain.setValueAtTime(.0001,now+i*.055);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,(i===3?.12:.075)*volume/.24),now+i*.055+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.055+.23);
  osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now+i*.055);osc.stop(now+i*.055+.25);
 });
}
function playInvalidSound(){
 if(!soundEnabled)return;ensureAudio();if(!audioCtx)return;
 const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
 osc.type="sine";osc.frequency.setValueAtTime(185,now);osc.frequency.linearRampToValueAtTime(120,now+.09);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,.025*volume/.24),now+.008);gain.gain.exponentialRampToValueAtTime(.0001,now+.13);
 osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now);osc.stop(now+.14);
}
function rejectMoveFeedback(){
 playInvalidSound();const boardEl=$("board");if(!boardEl)return;boardEl.classList.remove("invalid-move");void boardEl.offsetWidth;boardEl.classList.add("invalid-move");clearTimeout(rejectMoveFeedback.timer);rejectMoveFeedback.timer=setTimeout(()=>boardEl.classList.remove("invalid-move"),260);
}
function playMoveSound(){
 if(!soundEnabled)return;ensureAudio();if(!audioCtx)return;
 const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
 osc.type="sine";osc.frequency.setValueAtTime(235,now);osc.frequency.exponentialRampToValueAtTime(150,now+.075);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,.035*volume/.24),now+.008);gain.gain.exponentialRampToValueAtTime(.0001,now+.105);
 osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now);osc.stop(now+.12);
}
function celebrateMerge(){
 playMergeSound();
 if(vibrationEnabled&&navigator.vibrate){try{navigator.vibrate([28,22,42]);}catch{}}
}
function initAudioControls(){
 const music=$("musicToggle"),sound=$("soundToggle"),vibe=$("vibrationToggle");
 if(music)music.onclick=()=>{musicEnabled=!musicEnabled;if(musicEnabled){ensureAudio();startMusic();}else stopMusic();setToggle("musicToggle",musicEnabled,"Turn music off","Turn music on");updateMusicNow();};
 if(sound)sound.onclick=()=>{soundEnabled=!soundEnabled;setToggle("soundToggle",soundEnabled,"Turn sound effects off","Turn sound effects on");if(soundEnabled)ensureAudio();};
 if(vibe)vibe.onclick=()=>{vibrationEnabled=!vibrationEnabled;setToggle("vibrationToggle",vibrationEnabled,"Turn vibration off","Turn vibration on");if(vibrationEnabled&&navigator.vibrate)try{navigator.vibrate(18);}catch{}};
 for(const [id,value,off,on] of [["musicToggle",musicEnabled,"Turn music off","Turn music on"],["soundToggle",soundEnabled,"Turn sound effects off","Turn sound effects on"],["vibrationToggle",vibrationEnabled,"Turn vibration off","Turn vibration on"]])setToggle(id,value,off,on);
 for(const el of [music,sound,vibe])if(el)el.addEventListener("click",saveSettings);
 document.addEventListener("pointerdown",ensureAudio,{once:true,passive:true});
 document.addEventListener("keydown",ensureAudio,{once:true});
}
initAudioControls();updateLook();
const names=["First Look","Sunny Shores","Little Wonders","Island Life","Picture Perfect"];
const openingLevelNames=["نظرة أولى","شواطئ مشمسة","عجائب صغيرة","حياة الجزيرة","الصورة المثالية"];
function openingLevelGuide(levelNumber){
 if(levelNumber===1)return bi("Match the four corners of one photo.","اجمع الأركان الأربعة للصورة نفسها.");
 if(levelNumber===2)return bi("Move a connected group together.","حرّك مجموعة القطع المتصلة معًا.");
 if(levelNumber===3)return bi("Clear a photo, then use the new space.","أكمل صورة ثم استغل المساحة الجديدة.");
 return "";
}
// Future Android applicationId: com.andrewabadir.snapville
// EASY-TO-EDIT LEVEL SETTINGS
// Normal: 4x4 board + 8 cards per column = 12 pictures total.
// Hard:   6x6 board + 8 cards per column = 21 pictures total.
const LEVEL_CONFIG = Object.freeze({
 normal: { boardSize: 4, pictures: 12, cardsPerColumn: 8, reward: 50 },
 hard:   { boardSize: 6, pictures: 21, cardsPerColumn: 8, reward: 100 }
});
const AVAILABLE_PUZZLES = 100;
let PUZZLE_ATLAS = "";
let PUZZLE_LIBRARY = [];
let LEGACY_LIBRARY = Array.from({length:19},(_,i)=>({
 id:"legacy-"+(i+1),index:i+1,title:"Legacy picture "+(i+1),
 file:"",family:"legacy-"+(i+1),palette:"legacy"
}));
let legacyMode = true;
let targetPictures = LEVEL_CONFIG.normal.pictures;
let levelScenes = [];
let rows=4,cols=4,board=[],stacks=[],selectedAnchor=-1,selectedCells=[],score=0,totalClears=0,coins=0,moves=0,combo=0,bestCombo=0,level=1,levelClears=0,locked=false,dragFrom=-1,dragPointer=null,dragState=null,suppressClick=false,gallery=[],pictureUid=0,pieceUid=0,levelStartedAt=Date.now(),currentReward=50,levelMode="mixed",levelTopic="",lastThemedFamily="";
const releasedWelds=new Set();
let cascadeTimer=null,levelGeneration=0,levelCompleted=false,booted=false,levelStartScore=0,levelStartClears=0,finishedElapsed=0;
let saveSuspended=false,undoState=null,undoHistory=[];
let boosterState=null,boosterBusy=false,initialScrambleQuality={weldEdges:0,nearWindows:0,matches:0};
const BOOSTER_KEY="snapville.boosters.v1";
let daily={date:"",clears:0,claimed:false},unlockedThemes=theme==="classic"?["classic"]:["classic",theme],claimedMilestones=new Set();
let dailyPhotoTimer=null,currentScreen="lobby";
function stopDailyPhotoTimer(){if(dailyPhotoTimer!==null){clearInterval(dailyPhotoTimer);dailyPhotoTimer=null;}}
function formatDailyPhotoTime(seconds){const value=Math.max(0,Math.floor(Number(seconds)||0));return String(Math.floor(value/60)).padStart(2,"0")+":"+String(value%60).padStart(2,"0");}
function dateKey(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
const LOGIN_GIFT_KEY="snapville.loginGift.v1",WEEKLY_EVENT_KEY="snapville.weeklyEvent.v1";
function dateBefore(key){const [y,m,d]=key.split("-").map(Number),x=new Date(y,m-1,d-1);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");}
function loginGiftState(){const saved=readStored(LOGIN_GIFT_KEY)||{},today=dateKey();return {lastClaim:typeof saved.lastClaim==="string"?saved.lastClaim:"",streak:Number.isSafeInteger(saved.streak)&&saved.streak>0?saved.streak:0,claimed:saved.lastClaim===today};}
function claimLoginGift(){
 const state=loginGiftState();if(state.claimed)return false;
 const today=dateKey(),streak=state.lastClaim===dateBefore(today)?state.streak%7+1:1,rewards=[10,10,15,15,20,25,40];
 writeStored(LOGIN_GIFT_KEY,{lastClaim:today,streak});
 coins+=rewards[streak-1];saveProgress();updateStats();return {streak,coins:rewards[streak-1]};
}
function eventInfo(){
 const now=new Date(),month=now.getMonth(),day=now.getDate(),year=now.getFullYear();
 if((month===11&&day>=15)||(month===0&&day<=5)){const seasonYear=month===11?year:year-1;return {id:"christmas-"+seasonYear,title:bi("Christmas postcard event","فعالية بطاقات الكريسماس"),seasonal:true,reward:75};}
 const monday=new Date(year,month,day-((now.getDay()+6)%7));
 const mondayKey=monday.getFullYear()+"-"+String(monday.getMonth()+1).padStart(2,"0")+"-"+String(monday.getDate()).padStart(2,"0");
 return {id:"week-"+mondayKey,title:bi("Weekly postcard contest","مسابقة البطاقات الأسبوعية"),seasonal:false,reward:40};
}
function weeklyEventRecord(id){const root=readStored(WEEKLY_EVENT_KEY)||{},records=root.records&&typeof root.records==="object"?root.records:{};return records[id]&&typeof records[id]==="object"?records[id]:{};}
function saveWeeklyEventRecord(id,record){const root=readStored(WEEKLY_EVENT_KEY)||{},records=root.records&&typeof root.records==="object"?root.records:{};records[id]=record;writeStored(WEEKLY_EVENT_KEY,{records});}
function refreshDaily(){if(daily.date!==dateKey())daily={date:dateKey(),clears:0,claimed:false};}
function claimDaily(){refreshDaily();if(daily.clears<8||daily.claimed)return false;daily.claimed=true;coins+=25;saveProgress();updateStats();return true;}
function unlockTheme(id){if(!["forest","sunset","winter"].includes(id)||unlockedThemes.includes(id)||coins<(id==="winter"?150:100))return false;coins-=id==="winter"?150:100;unlockedThemes.push(id);saveProgress();updateStats();return true;}
const MILESTONE_REWARDS=Object.freeze([{id:"chapter",metric:"levels",goal:5,reward:30},{id:"collector",metric:"photos",goal:25,reward:50},{id:"explorer",metric:"families",goal:10,reward:75},{id:"master",metric:"levels",goal:25,reward:150}]);
function milestoneProgress(){const families=new Set(PUZZLE_LIBRARY.filter(x=>album.has(x.id)).map(x=>x.family));return {levels:Math.max(0,level-1),photos:album.size,families:families.size};}
function claimMilestoneReward(id){const milestone=MILESTONE_REWARDS.find(x=>x.id===id);if(!milestone||claimedMilestones.has(id)||milestoneProgress()[milestone.metric]<milestone.goal)return false;claimedMilestones.add(id);coins+=milestone.reward;saveProgress();updateStats();return true;}
const BOOSTER_DEFINITIONS=[
 {id:"smartMove",button:"smartMoveBtn",meta:"smartMoveMeta",label:"SMART MOVE",price:15},
 {id:"pictureRescue",button:"pictureRescueBtn",meta:"pictureRescueMeta",label:"PICTURE RESCUE",price:25},
 {id:"rewind",button:"rewindBtn",meta:"rewindMeta",label:"REWIND ×3",price:20}
];
function ensureBoosterState(){
 const saved=readStored(BOOSTER_KEY);
 if(saved&&saved.level===level&&saved.charges&&typeof saved.charges==="object"){
  boosterState={level,charges:{smartMove:0,pictureRescue:0,rewind:0}};
  for(const id of Object.keys(boosterState.charges)){const n=saved.charges[id];boosterState.charges[id]=Number.isSafeInteger(n)?Math.max(0,Math.min(9,n)):0;}
 }else{boosterState={level,charges:{smartMove:1,pictureRescue:1,rewind:1}};saveBoosterState();}
}
function saveBoosterState(){if(boosterState)writeStored(BOOSTER_KEY,boosterState);}
function smartMoveCandidates(best=findBestNear()){
 if(!best)return [];
 const moves=[];
 for(let q=0;q<4;q++){
  const target=best.cells[q];
  if(board[target]?.id===best.id&&board[target]?.q===q)continue;
  const source=board.findIndex(p=>p?.id===best.id&&p.q===q);
  if(source>=0&&source!==target&&getComponent(source).length===1)moves.push({source,target});
 }
 return moves;
}
function canUseBooster(id){
 if(locked||!boosterState)return false;
 if(id==="smartMove")return smartMoveCandidates().length>0;
 if(id==="pictureRescue"){const best=findBestNear();return Boolean(best&&best.count>=3&&smartMoveCandidates(best).length);}
 if(id==="rewind")return undoHistory.length>0;
 return false;
}
function updateBoosterUI(){
 for(const item of BOOSTER_DEFINITIONS){
  const button=$(item.button),meta=$(item.meta);if(!button||!meta)continue;
  const free=Boolean(boosterState&&boosterState.charges[item.id]>0),affordable=free||coins>=item.price;
  const name=button.querySelector?.(".booster-name");
  if(name)name.textContent=bi(item.label,item.id==="smartMove"?"حركة ذكية":item.id==="pictureRescue"?"إنقاذ صورة":"تراجع ×٣");
  meta.textContent=free?bi("FREE ×1","مجانية ×١"):item.price+" 🪙";
  button.disabled=boosterBusy||!canUseBooster(item.id)||!affordable;
  button.title=free?bi("One free use available","استخدام مجاني متاح"):bi("Use for "+item.price+" coins","استخدم مقابل "+item.price+" عملة");
  button.classList.toggle("coin-ready",!free&&affordable);
  button.setAttribute("aria-label",free
   ?bi(item.label+" · one free use",item.id==="smartMove"?"حركة ذكية · استخدام مجاني":item.id==="pictureRescue"?"إنقاذ صورة · استخدام مجاني":"تراجع ثلاث حركات · استخدام مجاني")
   :bi(item.label+" · "+item.price+" coins",item.id==="smartMove"?"حركة ذكية · "+item.price+" عملة":item.id==="pictureRescue"?"إنقاذ صورة · "+item.price+" عملة":"تراجع ثلاث حركات · "+item.price+" عملة"));
 }
 const title=$("boostersTitle"),note=$("boostersNote");
 if(title)title.textContent=bi("POWER-UPS","وسائل المساعدة");
 if(note)note.textContent=tr("One free use per level · extra uses cost coins");
}
async function useBooster(id){
 if(boosterBusy||!canUseBooster(id))return false;
 ensureBoosterState();
 const item=BOOSTER_DEFINITIONS.find(entry=>entry.id===id);
 if(!item)return false;
 const hasFree=boosterState.charges[id]>0;
 if(!hasFree&&coins<item.price){
  toast(bi("Earn more coins to use this power-up.","اجمع عملات إضافية لاستخدام وسيلة المساعدة."));
  updateBoosterUI();return false;
 }
 if(hasFree){boosterState.charges[id]--;saveBoosterState();}
 else{coins-=item.price;saveProgress();updateStats();}
 const applied=performBooster(id);
 if(!applied){
  if(hasFree)boosterState.charges[id]++;
  else coins+=item.price;
  saveBoosterState();saveProgress();updateStats();
  toast(bi("No useful move is available right now","لا توجد حركة مفيدة متاحة الآن"));
  return false;
 }
 saveBoosterState();saveProgress();updateStats();
 toast(bi(id==="smartMove"?"Smart move activated":id==="pictureRescue"?"Picture rescued":"Rewound recent moves",id==="smartMove"?"تم تنفيذ الحركة الذكية":id==="pictureRescue"?"تم إنقاذ الصورة":"تم التراجع عن الحركات"),true);
 return true;
}
function performBooster(id){
 if(!canUseBooster(id))return false;
 if(id==="smartMove"||id==="pictureRescue"){
  const best=findBestNear();if(!best||(id==="pictureRescue"&&best.count<3))return false;
  for(const move of smartMoveCandidates(best))if(translateGroup(move.source,move.target))return true;
  return false;
 }
 if(id==="rewind")return rewindRecentMoves(3);
 return false;
}
function rewindRecentMoves(limit=3){
 if(locked||!undoHistory.length)return false;
 const count=Math.min(limit,undoHistory.length),previous=undoHistory[undoHistory.length-count];
 undoHistory.length-=count;undoState=null;
 board=previous.board.slice();stacks=previous.stacks.map(column=>column.slice());moves=previous.moves;combo=previous.combo;
 releasedWelds.clear();previous.released.forEach(key=>releasedWelds.add(key));
 selectedAnchor=-1;selectedCells=[];hintCells=[];render();
 toast(bi("Rewound "+count+" moves","تم التراجع عن "+count+" حركات"));
 return true;
}

function cancelCascade(){clearTimeout(cascadeTimer);cascadeTimer=null;levelGeneration++;}
function saveJourneyProgress(){
 if(testing)return;
 writeStored(JOURNEY_KEY,{version:1,level,score,totalClears,coins});
}
function restoreJourneyProgress(){
 const d=testing?null:readStored(JOURNEY_KEY);
 if(!d||d.version!==1||!["level","score","totalClears","coins"].every(k=>Number.isSafeInteger(d[k])&&d[k]>=0)||d.level<1)return false;
 level=d.level;score=d.score;totalClears=d.totalClears;coins=d.coins;
 return true;
}
function saveProgress(){
 saveJourneyProgress();
 if(saveSuspended||!booted||testing||legacyMode||!levelScenes.length||levelScenes.some(x=>x.id.startsWith("fallback-")))return;
 const encode=p=>p?{uid:p.uid,id:p.id,q:p.q,scene:p.scene}:null;
 writeStored(SAVE_KEY,{version:1,level,score,totalClears,coins,moves,combo,bestCombo,levelClears,rows,cols,targetPictures,currentReward,levelMode,levelTopic,lastThemedFamily,levelStartScore,levelStartClears,elapsed:levelCompleted?finishedElapsed:Date.now()-levelStartedAt,daily,unlockedThemes,claimedMilestones:[...claimedMilestones],completed:levelCompleted,pending:locked&&!levelCompleted,scenes:levelScenes.map(x=>x.id),board:board.map(encode),stacks:stacks.map(a=>a.map(encode)),gallery,released:[...releasedWelds],pictureUid,pieceUid});
}
function restoreProgress(){
 const d=testing?null:readStored(SAVE_KEY);if(!d||d.version!==1||legacyMode)return false;
 try{
  const num=n=>Number.isSafeInteger(n)&&n>=0;
  const keys=["level","score","totalClears","coins","moves","combo","bestCombo","levelClears","levelStartScore","levelStartClears","elapsed","pictureUid","pieceUid"];
  if(!keys.every(k=>num(d[k]))||d.level<1)return false;
  const cfg=isHardLevel(d.level)?LEVEL_CONFIG.hard:LEVEL_CONFIG.normal;
  const legacyPictures=isHardLevel(d.level)?[18]:[10,8];
   const acceptedPictures=new Set([cfg.pictures,...legacyPictures]);
   const savedCardsPerColumn=isHardLevel(d.level)&&d.targetPictures===18?6:d.targetPictures===8?4:d.targetPictures===10?6:cfg.cardsPerColumn;
   if(d.rows!==cfg.boardSize||d.cols!==cfg.boardSize||!acceptedPictures.has(d.targetPictures)||d.levelClears>d.targetPictures||d.currentReward!==cfg.reward||d.score<d.levelStartScore||d.totalClears<d.levelStartClears)return false;
   const library=new Map(PUZZLE_LIBRARY.map(x=>[x.id,x]));
  if(!Array.isArray(d.scenes)||d.scenes.length!==d.targetPictures)return false;
  if(!d.scenes.every(id=>library.has(id))){saveSuspended=true;return false;}
  if(!Array.isArray(d.board)||d.board.length!==d.rows*d.cols||!Array.isArray(d.stacks)||d.stacks.length!==d.cols||!d.stacks.every(a=>Array.isArray(a)&&a.length<=savedCardsPerColumn))return false;
  if(!Array.isArray(d.gallery)||d.gallery.length!==d.levelClears||!d.gallery.every(id=>library.has(id)))return false;
  const seen=new Set(),corners=new Set(),ids=new Map();
  const decode=p=>{if(p===null)return null;if(!p||!num(p.uid)||p.uid<1||p.uid>d.pieceUid||!num(p.id)||p.id<1||p.id>d.pictureUid||!num(p.q)||p.q>3||!library.has(p.scene)||!d.scenes.includes(p.scene)||seen.has(p.uid)||corners.has(p.id+":"+p.q)|| (ids.has(p.id)&&ids.get(p.id)!==p.scene))throw Error("Invalid saved piece");seen.add(p.uid);corners.add(p.id+":"+p.q);ids.set(p.id,p.scene);const image=library.get(p.scene);return {...p,image,family:image.family,art:"url("+image.file+")"};};
  const nextBoard=d.board.map(decode),nextStacks=d.stacks.map(a=>a.map(decode));
  if(nextStacks.some(a=>a.some(p=>!p))||seen.size!==(d.targetPictures-d.levelClears)*4||[...ids.keys()].some(id=>[0,1,2,3].some(q=>!corners.has(id+":"+q)))||(d.completed&&!(d.levelClears===cfg.pictures&&seen.size===0))||(!d.completed&&!d.pending&&seen.size===0))return false;
  ({level,score,totalClears,coins,moves,combo,bestCombo,levelClears,rows,cols,targetPictures,currentReward,levelMode,levelTopic,lastThemedFamily,levelStartScore,levelStartClears,pictureUid,pieceUid}=d);claimedMilestones=new Set(Array.isArray(d.claimedMilestones)?d.claimedMilestones.filter(id=>MILESTONE_REWARDS.some(x=>x.id===id)):[]);undoHistory=[];undoState=null;ensureBoosterState();
  board=nextBoard;stacks=nextStacks;levelScenes=d.scenes.map(id=>library.get(id));gallery=d.gallery.slice();levelStartedAt=Date.now()-d.elapsed;finishedElapsed=d.elapsed;
  if(d.daily&&typeof d.daily.date==="string"&&num(d.daily.clears))daily={date:d.daily.date,clears:d.daily.clears,claimed:d.daily.claimed===true};if(Array.isArray(d.unlockedThemes))unlockedThemes=["classic",...d.unlockedThemes.filter(x=>["forest","sunset","winter"].includes(x))];
  levelCompleted=Boolean(d.completed);locked=levelCompleted;releasedWelds.clear();if(Array.isArray(d.released))d.released.filter(k=>typeof k==="string"&&/^\d+:\d+$/.test(k)).forEach(k=>releasedWelds.add(k));pruneReleasedWelds();
  if(levelCompleted){for(const id of gallery)album.add(id);writeStored("snapville.album.v1",[...album]);finishLevel();return true;}
  if(!levelCompleted){const prior=board.slice();settleAndRefill();const m=(d.pending||board.some((p,i)=>p!==prior[i]))?findMatches():[];if(m.length)resolveMatches(m);else if(levelClears===targetPictures&&board.every(p=>!p)&&stacks.every(a=>!a.length))finishLevel();}
  render();return true;
 }catch{return false;}
}
// Warm only the next queued card in each column, after the visible board renders.
const warmedPhotos=new Set();
let warmTimer;
function warmUpcomingPhotos(){
 if(testing||typeof Image==="undefined"||navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType||""))return;
 clearTimeout(warmTimer);
 warmTimer=setTimeout(()=>{
  const visible=new Set(board.filter(Boolean).map(p=>p.image.file));
  for(const pile of stacks){
   const file=pile.at(-1)?.image.file;
   if(!file||visible.has(file)||warmedPhotos.has(file))continue;
   warmedPhotos.add(file);
   if(warmedPhotos.size>80)warmedPhotos.delete(warmedPhotos.values().next().value);
   const img=new Image();img.fetchPriority="low";img.onerror=()=>warmedPhotos.delete(file);img.src=file;
  }
 },700);
}
let hintCells=[];
function makeEmergencyImageLibrary(count){
 const library=[];
 for(let i=0;i<count;i++){
  const hue=(i*137.508)%360;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl('+hue+',72%,78%)"/><stop offset="1" stop-color="hsl('+((hue+55)%360)+',65%,43%)"/></linearGradient></defs><rect width="1024" height="1024" rx="90" fill="url(#g)"/><circle cx="512" cy="512" r="'+(180+(i%4)*38)+'" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="34"/><path d="M180 720 Q512 '+(120+i*13)+' 844 720" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="30" stroke-linecap="round"/><circle cx="'+(310+(i%5)*75)+'" cy="'+(280+(i%3)*95)+'" r="54" fill="#fff" fill-opacity=".7"/></svg>';
  library.push({id:"fallback-"+(i+1),index:i+1,title:"Picture "+(i+1),family:"fallback-"+String.fromCharCode(65+i),file:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)});
 }
 return library;
}
function makePiece(id,q,scene){
 const url=legacyMode?PUZZLE_ATLAS:scene.file;
 return {uid:++pieceUid,id,q,scene:scene.id,image:scene,family:scene.family,art:"url("+url+")"};
}
function activePhotos(){return PUZZLE_LIBRARY.filter(image=>image.qualityStatus!=="retired");}
function makeSet(scene=null){
 if(!scene){
  const pool=legacyMode?LEGACY_LIBRARY:activePhotos();
  scene=pool[Math.floor(Math.random()*pool.length)];
 }
 const id=++pictureUid;
 return [0,1,2,3].map(q=>makePiece(id,q,scene));
}
function tileBackgroundPosition(scene,q){
 if(legacyMode){
  const index=scene.index-1,col=index%5,row=Math.floor(index/5);
  const x=col*2+(q%2),y=row*2+Math.floor(q/2);
  return (x/9*100)+"% "+(y/7*100)+"%";
 }
 return (q%2===0?"0%":"100%")+" "+(q<2?"0%":"100%");
}
function galleryBackgroundPosition(scene){
 const index=scene.index-1,col=index%5,row=Math.floor(index/5);
 return (col/4*100)+"% "+(row/3*100)+"%";
}
function familyGroupKey(family){
 // Numbered folders such as dogs1 and dogs2 remain separate themed topics,
 // but are grouped under "dogs" for mixed and hard levels.
 return String(family||"").replace(/\d+$/,"").toLowerCase();
}
function pickLevelImages(count,levelNumber){
 const fullPool=legacyMode?LEGACY_LIBRARY:activePhotos();
 const recent=new Set(levelScenes.map(image=>image.id));
 const fresh=fullPool.filter(image=>!recent.has(image.id));
 const pool=fresh.length>=count?fresh:fullPool;
 if(!pool.length)throw new Error("No puzzle images are available.");
 const hard=isHardLevel(levelNumber);
 // The legacy atlas has no real folder-family metadata, so keep its preview levels mixed.
 if(legacyMode)return {images:shuffleArray(pool.slice()).slice(0,count),mode:hard?"hard":"mixed",topic:"",family:""};
 const byFolder=new Map();
 fullPool.forEach(image=>{
  if(!byFolder.has(image.family))byFolder.set(image.family,[]);
  byFolder.get(image.family).push(image);
 });
 let mode=hard?"hard":(normalLevelNumber(levelNumber)%3===0?"mixed":"themed");
 if(mode==="themed"){
  // Only enable themed levels when at least two eligible folders exist.
  const eligible=[...byFolder.entries()].filter(([,images])=>images.length>=count);
  const alternatives=eligible.filter(([family])=>family!==lastThemedFamily);
  if(alternatives.length){
   const ranked=shuffleArray(alternatives).sort((a,b)=>Math.min(count,b[1].filter(x=>!recent.has(x.id)).length)-Math.min(count,a[1].filter(x=>!recent.has(x.id)).length));
   const [family,choices]=ranked[0];
   const selected=shuffleArray(choices.filter(x=>!recent.has(x.id))).concat(shuffleArray(choices.filter(x=>recent.has(x.id)))).slice(0,count);
   return {images:selected,mode:"themed",topic:family,family};
  }
  // Not enough topic folders (or no alternative to the previous topic):
  // gracefully turn this normal level into a mixed level.
  mode="mixed";
 }
 // Mixed and hard levels merge folders that share the same base name.
 const byMixedFamily=new Map();
 fullPool.forEach(image=>{
  const key=familyGroupKey(image.family);
  if(!byMixedFamily.has(key))byMixedFamily.set(key,[]);
  byMixedFamily.get(key).push(image);
 });
 // First take one distinct image from as many different families as possible.
 const familyKeys=shuffleArray([...byMixedFamily.keys()]).sort((a,b)=>Number(byMixedFamily.get(b).some(x=>!recent.has(x.id)))-Number(byMixedFamily.get(a).some(x=>!recent.has(x.id))));
 const images=[];
 const usedIds=new Set();
 familyKeys.slice(0,count).forEach(family=>{
  const choices=shuffleArray(byMixedFamily.get(family).filter(image=>!usedIds.has(image.id))).sort((a,b)=>Number(recent.has(a.id))-Number(recent.has(b.id)));
  if(choices.length){
   const picked=choices[0];
   images.push(picked);
   usedIds.add(picked.id);
  }
 });
 // Then fill remaining slots with unused images, allowing family repeats.
 const extras=shuffleArray(fullPool.filter(image=>!usedIds.has(image.id))).sort((a,b)=>Number(recent.has(b.id))-Number(recent.has(a.id)));
 while(images.length<count&&extras.length){
  const picked=extras.pop();
  images.push(picked);
  usedIds.add(picked.id);
 }
 // If there are fewer source images than slots, reuse images only as a last resort.
 const reusable=shuffleArray(pool.slice());
 while(images.length<count)images.push(reusable[images.length%reusable.length]);
 return {images:shuffleArray(images),mode,topic:"",family:""};
}
function shuffleArray(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
function measureScramble(candidate){
 const previous=board;board=candidate;
 let weldEdges=0,nearWindows=0;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const i=r*cols+c;
  if(c<cols-1&&canWeld(board[i],board[i+1],"right"))weldEdges++;
  if(r<rows-1&&canWeld(board[i],board[i+cols],"down"))weldEdges++;
 }
 for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
  const cells=[r*cols+c,r*cols+c+1,(r+1)*cols+c,(r+1)*cols+c+1],pieces=cells.map(i=>board[i]);
  let best=0;
  for(const piece of pieces.filter(Boolean))best=Math.max(best,pieces.filter((other,q)=>other&&other.id===piece.id&&other.q===q).length);
  if(best>=3)nearWindows++;
 }
 const matches=findMatches().length;board=previous;
 return {weldEdges,nearWindows,matches};
}
function scrambleNormalBoard(pieces){
 let best=pieces.slice(),bestQuality={weldEdges:Infinity,nearWindows:Infinity,matches:Infinity},bestScore=Infinity;
 for(let attempt=0;attempt<48;attempt++){
  const candidate=shuffleArray(pieces.slice()),quality=measureScramble(candidate);
  const score=quality.weldEdges*20+quality.nearWindows*8+quality.matches*100;
  if(score<bestScore){best=candidate;bestQuality=quality;bestScore=score;}
  if(quality.weldEdges===0&&quality.nearWindows===0&&quality.matches===0)break;
 }
 initialScrambleQuality=bestQuality;
 return best;
}
function isHardLevel(n){return n%5===0;}
function normalLevelNumber(n){return n-Math.floor(n/5);}
function formatFamilyTitle(family){
 if(language==="ar"){
  const match=String(family||"").match(/^([a-z_]+)(\d*)$/i),dict={autumn:"الخريف",beach:"الشاطئ",birds:"الطيور",cats:"القطط",dogs:"الكلاب",flowers:"الزهور",forest:"الغابة",castles:"القلاع",cottages:"الأكواخ",old_streets:"الشوارع القديمة",city_night:"المدينة ليلاً",fruits:"الفواكه",fish_ocean:"الحياة البحرية",horses:"الخيول",snow:"الثلوج",food:"الطعام",mountains:"الجبال",nature:"الطبيعة",sea:"البحر",cars:"السيارات",city:"المدينة",winter:"الشتاء",animals:"الحيوانات",travel:"السفر",landscape:"المناظر الطبيعية",boats:"القوارب",bridges:"الجسور",buildings:"المباني",butterflies:"الفراشات",desert:"الصحراء",farm_animals:"حيوانات المزرعة",fields:"الحقول",girls:"الفتيات",kids:"الأطفال",lakes:"البحيرات",lighthouses:"المنارات",love:"الحب",seals:"الفقمات",sports:"الرياضة",sunset:"الغروب",waterfalls:"الشلالات",wild_animals:"الحيوانات البرية"};
  if(match&&dict[match[1].toLowerCase()])return dict[match[1].toLowerCase()]+(match[2]?" "+match[2]:"");
 }
 return String(family||"").replace(/([a-z])([0-9]+)$/i,"$1 $2").replace(/[_-]+/g," ").trim().split(/\s+/).filter(Boolean).map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(" ");
}
function formatTime(ms){const t=Math.floor(ms/1000),m=Math.floor(t/60),s=t%60;return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");}
function weldKey(a,b){return [a.uid,b.uid].sort((x,y)=>x-y).join(":");}
function canWeld(a,b,dir){
 if(!a||!b||a.id!==b.id||releasedWelds.has(weldKey(a,b)))return false;
 if(dir==="right")return (a.q===0&&b.q===1)||(a.q===2&&b.q===3);
 if(dir==="left")return (a.q===1&&b.q===0)||(a.q===3&&b.q===2);
 if(dir==="down")return (a.q===0&&b.q===2)||(a.q===1&&b.q===3);
 if(dir==="up")return (a.q===2&&b.q===0)||(a.q===3&&b.q===1);
 return false;
}
function cellNeighbors(i){
 const r=Math.floor(i/cols),c=i%cols,p=board[i],out=[];
 if(c>0&&canWeld(p,board[i-1],"left"))out.push(i-1);
 if(c<cols-1&&canWeld(p,board[i+1],"right"))out.push(i+1);
 if(r>0&&canWeld(p,board[i-cols],"up"))out.push(i-cols);
 if(r<rows-1&&canWeld(p,board[i+cols],"down"))out.push(i+cols);
 return out;
}
function getComponent(start){
 if(start<0||!board[start])return [];
 const seen=new Set([start]),queue=[start];
 while(queue.length){const cur=queue.shift();cellNeighbors(cur).forEach(n=>{if(!seen.has(n)){seen.add(n);queue.push(n);}});}
 return [...seen];
}
function getAllComponents(){
 const seen=new Set(),groups=[];
 for(let i=0;i<board.length;i++)if(board[i]&&!seen.has(i)){
  const group=getComponent(i);group.forEach(cell=>seen.add(cell));groups.push(group);
 }
 return groups;
}
function pruneReleasedWelds(){
 const adjacent=new Set();
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const i=r*cols+c;if(!board[i])continue;
  if(c<cols-1&&board[i+1])adjacent.add(weldKey(board[i],board[i+1]));
  if(r<rows-1&&board[i+cols])adjacent.add(weldKey(board[i],board[i+cols]));
 }
 for(const key of releasedWelds)if(!adjacent.has(key))releasedWelds.delete(key);
}
function unweldSelectedGroup(){
 undoState=null;undoHistory=[];
 if(locked||selectedAnchor<0||!board[selectedAnchor])return false;
 const group=getComponent(selectedAnchor),neighbors=cellNeighbors(selectedAnchor),seams=[];
 if(group.length<2||!neighbors.length){toast("SELECT A WELDED PIECE FIRST");return false;}
 // Unlink only the selected piece; every other weld in the same component stays intact.
 neighbors.forEach(n=>seams.push(weldKey(board[selectedAnchor],board[n])));
 seams.forEach(key=>releasedWelds.add(key));selectedAnchor=-1;selectedCells=[];const oldRects=captureTileRects();settleAndRefill();const matches=findMatches();if(matches.length)resolveMatches(matches);else{render();animateBoardFrom(oldRects);toast("PIECE UNWELDED");}return true;
}
function getWeldFlags(){
 const flags=Array.from({length:board.length},()=>({left:false,right:false,top:false,bottom:false}));
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const i=r*cols+c,p=board[i];if(!p)continue;
  if(c>0&&canWeld(p,board[i-1],"left"))flags[i].left=true;
  if(c<cols-1&&canWeld(p,board[i+1],"right"))flags[i].right=true;
  if(r>0&&canWeld(p,board[i-cols],"up"))flags[i].top=true;
  if(r<rows-1&&canWeld(p,board[i+cols],"down"))flags[i].bottom=true;
 }
 return flags;
}
function findMatches(){
 const out=[];
 for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
  const cells=[r*cols+c,r*cols+c+1,(r+1)*cols+c,(r+1)*cols+c+1],ps=cells.map(i=>board[i]);
  if(ps.every(Boolean)){const id=ps[0].id;if(ps.every((p,k)=>p.id===id&&p.q===k))out.push(cells);}
 }
 return out;
}
function findBestNear(){
 let best=null;
 for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
  const cells=[r*cols+c,r*cols+c+1,(r+1)*cols+c,(r+1)*cols+c+1],ps=cells.map(i=>board[i]);
  for(const p of ps.filter(Boolean)){const count=ps.filter((x,k)=>x&&x.id===p.id&&x.q===k).length;if(count>(best?.count||0))best={cells,count,id:p.id};}
 }
 return best;
}
function renderDecks(){
 const host=$("decks");host.innerHTML="";host.style.setProperty("--cols",cols);
 stacks.forEach((pile,i)=>{const d=document.createElement("div");d.className="deck"+(pile.length?"":" empty");d.setAttribute("aria-label",language==="ar"?"العمود "+(i+1)+"، "+pile.length+" بطاقة":"Column "+(i+1)+", "+pile.length+" cards remaining");const n=document.createElement("span");n.className="deck-count";n.textContent=pile.length;d.appendChild(n);host.appendChild(d);});
}
function renderBoard(){
 const el=$("board");const focusIndex=document.activeElement?.dataset?.index;el.innerHTML="";el.style.setProperty("--cols",cols);el.setAttribute("aria-label",language==="ar"?"لوحة "+rows+" × "+cols:rows+" by "+cols+" game board");
 const flags=getWeldFlags();
 board.forEach((p,i)=>{
  const b=document.createElement("button"),f=flags[i],cl=["tile"];
  if(!p)cl.push("empty");
  if(f.left)cl.push("weld-left");if(f.right)cl.push("weld-right");if(f.top)cl.push("weld-top");if(f.bottom)cl.push("weld-bottom");
  if(selectedCells.includes(i))cl.push("group-selected","selected");if(i===selectedAnchor)cl.push("anchor-selected");if(hintCells.includes(i))cl.push("target");
  b.className=cl.join(" ");b.dataset.index=i;b.setAttribute("aria-label",tr(p?"Picture tile":"Empty space")+" "+(Math.floor(i/cols)+1)+", "+(i%cols+1));b.setAttribute("aria-pressed",String(selectedCells.includes(i)));
  if(p){b.dataset.picture=p.id;b.dataset.corner=p.q;b.dataset.uid=p.uid;const art=document.createElement("span");art.className="art";art.style.backgroundImage=p.art;art.style.backgroundSize=legacyMode?"1000% 800%":"200% 200%";art.style.backgroundPosition=tileBackgroundPosition(p.image,p.q);b.appendChild(art);const shine=document.createElement("span");shine.className="shine";b.appendChild(shine);}
  b.addEventListener("pointerdown",e=>pointerDown(e,i));b.addEventListener("click",()=>tap(i));el.appendChild(b);
 });
 // Draw one quiet outer frame around each welded component; internal seams stay hidden.
 const cellWidth=el.clientWidth/cols,cellHeight=el.clientHeight/rows;
 getAllComponents().filter(group=>group.length>1).forEach(group=>{
  const rs=group.map(i=>Math.floor(i/cols)),cs=group.map(i=>i%cols);
  const frame=document.createElement("span");frame.className="weld-frame"+(group.some(i=>selectedCells.includes(i))?" active":"");frame.dataset.uids=group.map(i=>board[i].uid).sort((a,b)=>a-b).join(",");
  frame.style.left=(Math.min(...cs)*cellWidth)+"px";frame.style.top=(Math.min(...rs)*cellHeight)+"px";
  frame.style.width=((Math.max(...cs)-Math.min(...cs)+1)*cellWidth)+"px";
  frame.style.height=((Math.max(...rs)-Math.min(...rs)+1)*cellHeight)+"px";el.appendChild(frame);
 });
 if(focusIndex!==undefined)el.querySelector?.("[data-index=\""+focusIndex+"\"]")?.focus({preventScroll:true});renderDecks();updateStats();
}
function render(){renderBoard();saveProgress();warmUpcomingPhotos();}
function captureTileRects(){
 const rects=new Map();document.querySelectorAll("#board .tile[data-uid]").forEach(el=>{const r=el.getBoundingClientRect();rects.set(el.dataset.uid,{left:r.left,top:r.top});});return rects;
}
function animateBoardFrom(oldRects){
 if(reducedMotion||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||!oldRects||!oldRects.size)return;const moved=[];
 document.querySelectorAll("#board .tile[data-uid]").forEach(el=>{const old=oldRects.get(el.dataset.uid);if(!old)return;const r=el.getBoundingClientRect(),dx=old.left-r.left,dy=old.top-r.top;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;el.style.transition="none";el.style.transform="translate3d("+dx+"px,"+dy+"px,0)";el.style.willChange="transform";moved.push(el);});
 if(!moved.length)return;
 requestAnimationFrame(()=>requestAnimationFrame(()=>moved.forEach(el=>{el.style.transition="transform 270ms cubic-bezier(.2,.85,.25,1)";el.style.transform="translate3d(0,0,0)";const clean=()=>{el.style.transition="";el.style.transform="";el.style.willChange="";el.removeEventListener("transitionend",clean);};el.addEventListener("transitionend",clean);setTimeout(clean,340);})));
}
function animateDragBack(state){
 if(!state)return;[...state.elements,state.frame].filter(Boolean).forEach(el=>{el.style.transition=reducedMotion?"none":"transform 220ms cubic-bezier(.2,.85,.25,1),filter 220ms ease";el.style.transform="translate3d(0,0,0)";el.style.filter="";el.classList.remove("dragging");const clean=()=>{el.style.transition="";el.style.transform="";el.style.filter="";el.style.willChange="";el.style.zIndex="";el.removeEventListener("transitionend",clean);};el.addEventListener("transitionend",clean);setTimeout(clean,290);});
}
function setupLevel(){
 cancelCascade();undoState=null;undoHistory=[];levelCompleted=false;finishedElapsed=0;levelStartScore=score;levelStartClears=totalClears;
 const cfg=isHardLevel(level)?LEVEL_CONFIG.hard:LEVEL_CONFIG.normal;
 releasedWelds.clear();dragState=null;dragFrom=-1;dragPointer=null;
 rows=cols=cfg.boardSize;
 targetPictures=cfg.pictures;
 board=Array(rows*cols).fill(null);
 stacks=Array.from({length:cols},()=>[]);
 selectedAnchor=-1;selectedCells=[];hintCells=[];locked=false;dragFrom=-1;dragPointer=null;
 moves=0;combo=0;bestCombo=0;levelClears=0;gallery=[];pictureUid=0;pieceUid=0;levelStartedAt=Date.now();ensureBoosterState();
 // Pick without replacement: a picture can appear only once in this level.
 const selection=pickLevelImages(targetPictures,level); levelScenes=selection.images;levelMode=selection.mode;levelTopic=selection.topic; if(levelMode==="themed")lastThemedFamily=selection.family;
 const sets=levelScenes.map(scene=>makeSet(scene));
 const initialPictures=(rows*cols)/4;
 const initialPieces=sets.slice(0,initialPictures).flat();
  board=cfg.boardSize===4?scrambleNormalBoard(initialPieces):shuffleArray(initialPieces);
 // Distribute queued cards evenly, with exactly cfg.cardsPerColumn in every stack.
 const capacity=Array(cols).fill(cfg.cardsPerColumn);
 shuffleArray(sets.slice(initialPictures)).forEach(set=>{
  const columns=shuffleArray(Array.from({length:cols},(_,i)=>i))
   .filter(c=>capacity[c]>0)
   .sort((a,b)=>capacity[b]-capacity[a])
   .slice(0,4);
  if(columns.length!==4)throw new Error("Unable to balance column card stacks");
  set.forEach((piece,i)=>{stacks[columns[i]].push(piece);capacity[columns[i]]--;});
 });
 if(capacity.some(n=>n!==0))throw new Error("Column stacks do not match the configured level length");
 if(cfg.boardSize!==4){let tries=0;while(findMatches().length&&tries++<100)shuffleArray(board);initialScrambleQuality=measureScramble(board);}
 currentReward=cfg.reward;
 render();
}
function translateGroup(anchor,target,applyGravity=true){
 if(locked||!board[anchor]||target<0||target>=board.length)return false;
 const oldRects=captureTileRects();
 let autoUnweldCount=0;
 const group=getComponent(anchor);if(!group.length)return false;
 const dr=Math.floor(target/cols)-Math.floor(anchor/cols),dc=target%cols-anchor%cols;
 if(!dr&&!dc)return false;
 const dest=group.map(i=>{const r=Math.floor(i/cols)+dr,c=i%cols+dc;return r<0||r>=rows||c<0||c>=cols?-1:r*cols+c;});
 if(dest.some(i=>i<0))return false;
 const srcSet=new Set(group),dstSet=new Set(dest),srcOnly=group.filter(i=>!dstSet.has(i)),dstOnly=dest.filter(i=>!srcSet.has(i));
 if(srcOnly.length!==dstOnly.length)return false;
 // Never displace only part of a welded destination group. A second group may
 // be exchanged only when its complete shape exactly matches this translation.
 const destinationGroups=new Map();
 for(const cell of dstOnly){
  if(!board[cell])continue;
  const component=getComponent(cell);
  if(component.length>1)destinationGroups.set(component.join(","),component);
 }
 const snapshot={board:board.slice(),stacks:stacks.map(a=>a.slice()),released:[...releasedWelds],moves,combo};undoHistory.push(snapshot);if(undoHistory.length>8)undoHistory.shift();
 const sourceShape=group.slice().sort((a,b)=>a-b).join(",");
 for(const component of destinationGroups.values()){
  const displaced=component.filter(cell=>dstOnly.includes(cell));
  if(!displaced.length)continue;
  const displacedSet=new Set(displaced),fullyDisplaced=displaced.length===component.length;
  const translatedBack=component.map(cell=>cell-dr*cols-dc).sort((a,b)=>a-b).join(",");
  const sameRigidShape=fullyDisplaced&&component.length===group.length&&translatedBack===sourceShape;
  if(sameRigidShape)continue;
  // Partial drops cut only the boundary. Full drops into a different shape
  // release internal seams rather than rejecting the player's move.
  displaced.forEach(cell=>cellNeighbors(cell).forEach(neighbor=>{
   if(component.includes(neighbor)&&(!displacedSet.has(neighbor)||fullyDisplaced)){
    const key=weldKey(board[cell],board[neighbor]);if(!releasedWelds.has(key)){releasedWelds.add(key);autoUnweldCount++;}
   }
  }));
 }
 const proj=i=>Math.floor(i/cols)*dr+(i%cols)*dc,perp=i=>Math.floor(i/cols)*dc-(i%cols)*dr;
 const order=(a,b)=>proj(a)-proj(b)||perp(a)-perp(b);
 srcOnly.sort(order);dstOnly.sort(order);
 const old=board.slice();
 group.forEach((src,k)=>{board[dest[k]]=old[src];});
 srcOnly.forEach((src,k)=>{board[src]=old[dstOnly[k]];});
 pruneReleasedWelds();
 moves++;combo=0;selectedAnchor=-1;selectedCells=[];hintCells=[];playMoveSound();
 // Unsupported pieces fall after each player move; welded groups stay rigid.
 if(applyGravity)settleAndRefill();
 const matches=findMatches();
 if(matches.length){undoState=null;resolveMatches(matches);}else{undoState=snapshot;render();animateBoardFrom(oldRects);toast(autoUnweldCount?"AUTO UNWELD + SWAP":"SWAPPED");}
 return true;
}
function pointerDown(e,i){
 if(locked||(e.button!==0&&e.pointerType!=="touch"))return;suppressClick=false;if(!board[i])return;e.preventDefault();
 const group=getComponent(i),boardRect=$("board").getBoundingClientRect(),tileRect=document.querySelector('[data-index="'+i+'"]').getBoundingClientRect();
 const uids=group.map(cell=>board[cell].uid).sort((a,b)=>a-b).join(","),frame=[...document.querySelectorAll("#board .weld-frame")].find(el=>el.dataset.uids===uids)||null;
 const elements=group.map(cell=>document.querySelector('[data-index="'+cell+'"]'));
 dragFrom=i;dragPointer=e.pointerId;dragState={anchor:i,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,grabX:e.clientX-tileRect.left,grabY:e.clientY-tileRect.top,boardRect,cellW:boardRect.width/cols,cellH:boardRect.height/rows,elements,frame,moved:false};
}
document.addEventListener("pointermove",e=>{
 const state=dragState;if(!state||e.pointerId!==state.pointerId)return;const dx=e.clientX-state.startX,dy=e.clientY-state.startY;
 if(!state.moved&&Math.hypot(dx,dy)<4)return;state.moved=true;
 state.elements.forEach(el=>{el.classList.add("dragging");el.style.transition="none";el.style.transform="translate3d("+dx+"px,"+dy+"px,0)";el.style.willChange="transform";el.style.zIndex="8";});
 if(state.frame){state.frame.style.transition="none";state.frame.style.transform="translate3d("+dx+"px,"+dy+"px,0)";state.frame.style.willChange="transform";}
});
document.addEventListener("pointerup",e=>{
 const state=dragState;if(!state||e.pointerId!==state.pointerId)return;dragFrom=-1;dragPointer=null;dragState=null;
 if(!state.moved)return;suppressClick=true;setTimeout(()=>{suppressClick=false;},250);
 const centerX=e.clientX+state.cellW/2-state.grabX,centerY=e.clientY+state.cellH/2-state.grabY;
 const col=Math.floor((centerX-state.boardRect.left)/state.cellW),row=Math.floor((centerY-state.boardRect.top)/state.cellH);
 const target=row>=0&&row<rows&&col>=0&&col<cols?row*cols+col:-1;
 if(target<0||target===state.anchor){rejectMoveFeedback();animateDragBack(state);}else if(!translateGroup(state.anchor,target)){rejectMoveFeedback();animateDragBack(state);}
});
document.addEventListener("pointercancel",e=>{if(dragState&&e.pointerId===dragState.pointerId){const state=dragState;dragState=null;dragFrom=-1;dragPointer=null;animateDragBack(state);}});
function tap(i){
 if(suppressClick||locked)return;
 if(selectedAnchor<0){if(!board[i])return;selectedAnchor=i;selectedCells=getComponent(i);render();return;}
 if(i===selectedAnchor){selectedAnchor=-1;selectedCells=[];render();return;}
 const from=selectedAnchor;
 if(!translateGroup(from,i)){
  selectedAnchor=-1;selectedCells=[];
  if(board[i]){selectedAnchor=i;selectedCells=getComponent(i);}
  render();if(selectedAnchor>=0)toast("SELECTED WELDED GROUP");else rejectMoveFeedback();
 }
}
function settleAndRefill(){
 // Each pass either moves a rigid component downward or consumes queued cards.
 // Recompute welds after every drop: newly adjacent quarters may join mid-fall.
 while(true){
  const groups=getAllComponents().sort((a,b)=>Math.max(...b)-Math.max(...a));
  const falling=groups.find(group=>{const own=new Set(group);return group.every(cell=>{
   const below=cell+cols;
   return below<board.length&&(!board[below]||own.has(below));
  });});
  if(falling){
   const old=board.slice();falling.forEach(cell=>board[cell]=null);falling.forEach(cell=>board[cell+cols]=old[cell]);
   continue;
  }
  // A short deck must fill the lowest available cell, not leave a card
  // suspended at the top. Recheck gravity and welds after each refill wave.
  let refilled=false;
  for(let c=0;c<cols;c++)for(let r=rows-1;r>=0;r--){
   const cell=r*cols+c;
   if(!board[cell]&&stacks[c].length){board[cell]=stacks[c].pop();refilled=true;break;}
  }
  if(!refilled){pruneReleasedWelds();return;}
 }
}
function comboMessage(){return combo>=4?"UNBELIEVABLE!":combo===3?"AMAZING!":combo===2?"EXCELLENT!":"PICTURE COMPLETE!";}
function toast(s,comboStyle){
 const t=$("toast");if(zen&&!comboStyle&&s==="SWAPPED")return;t.textContent=tr(s);t.classList.toggle("combo-toast",!!comboStyle);t.classList.add("show");
 clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show","combo-toast"),1250);
}
function showChainEffect(count){
 const effect=$("chainEffect");if(!effect)return;
 effect.textContent=count>1?(language==="ar"?"سلسلة ×":"CHAIN ×")+count:(language==="ar"?"اكتملت الصورة!":"PHOTO COMPLETE!");
 effect.classList.remove("burst");void effect.offsetWidth;effect.classList.add("burst");
 clearTimeout(showChainEffect.timer);showChainEffect.timer=setTimeout(()=>effect.classList.remove("burst"),900);
}
function resolveMatches(matches){
 if(locked)return;undoState=null;undoHistory=[];
 const cells=new Set();matches.forEach(g=>g.forEach(i=>cells.add(i)));if(!cells.size)return;
 locked=true;combo+=matches.length;bestCombo=Math.max(bestCombo,combo);levelClears+=matches.length;totalClears+=matches.length;refreshDaily();daily.clears+=matches.length;
 score+=matches.length*100+(combo>1?combo*50:0);
 matches.forEach(g=>{const p=board[g[0]];if(p)gallery.push(p.scene);});
 cells.forEach(i=>board[i]=null);selectedAnchor=-1;selectedCells=[];hintCells=[];
 celebrateMerge();
 showChainEffect(combo);
 toast(comboMessage(),combo>=2);
 render();
 const generation=levelGeneration;
 cascadeTimer=setTimeout(()=>{
  if(generation!==levelGeneration)return;cascadeTimer=null;
  const oldRects=captureTileRects();settleAndRefill();locked=false;
  const cascade=findMatches();
  if(cascade.length)resolveMatches(cascade);
  else if(levelClears>=targetPictures&&board.every(p=>!p)&&stacks.every(x=>x.length===0)){renderBoard();finishLevel();}
  else{render();animateBoardFrom(oldRects);}
 },260);
}
function formatGallery(){
 const host=$("gallery");host.innerHTML="";
 gallery.forEach((sceneId,i)=>{
  const scene=(legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY).find(image=>image.id===sceneId);
  if(!scene)return;
  const item=document.createElement("div");item.className="gallery-item";
  item.style.backgroundImage="url("+(legacyMode?PUZZLE_ATLAS:scene.file)+")";
  item.style.backgroundSize=legacyMode?"500% 400%":"cover";
  item.style.backgroundPosition=legacyMode?galleryBackgroundPosition(scene):"center";
  item.title=scene.title||("Completed picture "+(i+1));host.appendChild(item);
 });
}
function finishLevel(){
 locked=true;if(!levelCompleted){coins+=currentReward;for(const id of gallery)album.add(id);writeStored("snapville.album.v1",[...album]);finishedElapsed=Date.now()-levelStartedAt;levelCompleted=true;}const elapsed=finishedElapsed;
 $("modalEmoji").textContent=isHardLevel(level)?"🏆":"🎉";$("modalTitle").textContent=language==="ar"?"اكتملت المرحلة "+level+"!":(isHardLevel(level)?"HARD ":"")+"LEVEL "+level+" COMPLETE!";
 $("modalText").textContent=language==="ar"?"أكملت "+targetPictures+" صور وأفرغت اللوحة.":"The board is clear. You completed all "+targetPictures+" pictures.";
 $("resultTime").textContent=formatTime(elapsed);$("resultMoves").textContent=String(moves);$("resultCombo").textContent=bestCombo+"×";$("resultReward").textContent=currentReward+" 🪙";
 formatGallery();$("modalBtn").textContent=tr("NEXT LEVEL");$("modalBtn").onclick=()=>{$("overlay").classList.remove("show");level++;setupLevel();};
 updateStats();$("overlay").classList.add("show");saveProgress();
}
function updateStats(){
 $("score").textContent=score.toLocaleString();$("clears").textContent=totalClears;$("moves").textContent=moves;$("coins").textContent=coins.toLocaleString();updateBoosterUI();
 const undo=$("undoBtn");if(undo)undo.disabled=locked||!undoState;
 const unweld=$("unweldBtn");if(unweld){const group=selectedAnchor>=0?getComponent(selectedAnchor):[];unweld.disabled=locked||group.length<2;unweld.textContent=group.length>1?tr("↗ UNWELD")+" ("+group.length+")":tr("↗ UNWELD");}
 const chapter=level<=names.length?bi(names[level-1],openingLevelNames[level-1]):(levelMode==="themed"?formatFamilyTitle(levelTopic):tr(isHardLevel(level)?"HARD":"MIXED"));
 $("levelTitle").textContent=tr("Level")+" "+level+" · "+chapter;
 const guide=openingLevelGuide(level);
 $("levelSub").textContent=tr(isHardLevel(level)?"6 × 6 HARD BOARD":"4 × 4 NORMAL BOARD")+" · "+levelClears+"/"+targetPictures+" "+tr("pictures")+" · "+currentReward+" "+tr("coins")+(guide?" · "+guide:"");
 $("progress").style.width=Math.min(100,levelClears/targetPictures*100)+"%";$("progressText").textContent=levelClears+" / "+targetPictures;
}
function resetGame(){score=0;totalClears=0;coins=0;level=1;lastThemedFamily="";setupLevel();$("overlay").classList.remove("show");}
$("restartBtn").onclick=()=>{
 if(!booted||locked)return;
 if(!window.confirm(tr("Restart this level? Current level moves and pictures will be lost, but your completed levels and coins will be kept.")))return;
 score=levelStartScore;totalClears=levelStartClears;setupLevel();
};
window.addEventListener("pagehide",saveProgress);
$("unweldBtn").onclick=unweldSelectedGroup;
$("shuffleBtn").onclick=()=>{
 if(locked)return;
 undoState=null;undoHistory=[];
 // Shuffle only singleton pieces; welded components remain intact in place.
 const fixed=new Set(getAllComponents().filter(group=>group.length>1).flat());
 const slots=board.map((p,i)=>p&&!fixed.has(i)?i:-1).filter(i=>i>=0);
 const pieces=shuffleArray(slots.map(i=>board[i]));slots.forEach((cell,i)=>board[cell]=pieces[i]);
 pruneReleasedWelds();moves++;combo=0;selectedAnchor=-1;selectedCells=[];hintCells=[];
 const oldRects=captureTileRects();settleAndRefill();const m=findMatches();if(m.length)resolveMatches(m);else{render();animateBoardFrom(oldRects);toast("BOARD SHUFFLED");}
};
function showHint(){
 if(locked)return;const matches=findMatches();
 if(matches.length){hintCells=matches[0];render();toast("A PICTURE IS READY!");return;}
 const best=findBestNear();if(best){
  const move=smartMoveCandidates(best)[0];
  hintCells=move?[move.source,move.target]:best.cells;render();
  toast(move?(language==="ar"?"بدّل القطعتين المحددتين":"SWAP THE TWO HIGHLIGHTED TILES"):(language==="ar"?"اقتربت من اكتمال الصورة":"CLOSE! "+best.count+" OF 4 CORNERS"));
 }else toast("WELD MATCHING CORNERS TOGETHER");
}
$("hintBtn").onclick=showHint;
for(const [id,button] of [["smartMove","smartMoveBtn"],["pictureRescue","pictureRescueBtn"],["rewind","rewindBtn"]])$(button).onclick=()=>useBooster(id);

let panelOpener=null;
let previewScene=null;
const bi=(en,ar)=>language==="ar"?ar:en;
function showLens(){
 if(!booted||locked)return;
 const scene=(selectedAnchor>=0?board[selectedAnchor]:board.find(Boolean))?.image;
 if(!scene)return;
 panelOpener=$("lensBtn");previewScene=scene;openPanel("Lens");
}
function showGuide(){panelOpener=$("guideBtn");openPanel("Guide");}
$("undoBtn").onclick=()=>{
 if(locked||!undoState)return;
 const previous=undoState;undoState=null;if(undoHistory.at(-1)===previous)undoHistory.pop();
 board=previous.board.slice();stacks=previous.stacks.map(column=>column.slice());moves=previous.moves;combo=previous.combo;
 releasedWelds.clear();previous.released.forEach(k=>releasedWelds.add(k));
 selectedAnchor=-1;selectedCells=[];hintCells=[];render();toast(bi("Move undone","تم التراجع عن الحركة"));
};
$("lensBtn").onclick=showLens;$("guideBtn").onclick=showGuide;

function openPanel(kind){
 if(!booted)return;
 stopDailyPhotoTimer();
 const host=$("panelContent");host.innerHTML="";$("productPanel").dir=language==="ar"?"rtl":"ltr";$("panelTitle").textContent=tr(kind);$("panelClose").textContent=tr("Continue playing");
 const add=(tag,text,parent=host)=>{const el=document.createElement(tag);if(text)el.textContent=text;parent.appendChild(el);return el;};
 if(kind==="Lens"){
  $("panelTitle").textContent=bi("Photo Lens","عدسة الصور");
  add("p",bi("Study the original photo, then return to match its four corners.","تأمل الصورة الأصلية ثم عد لتجميع أركانها الأربعة."));
  if(previewScene){const img=add("img");img.className="lens-photo";img.src=previewScene.file;img.alt=previewScene.title||bi("Reference photo","الصورة المرجعية");if(previewScene.author){add("p",previewScene.author+" · "+previewScene.license);for(const [label,url] of [[bi("Photo source","مصدر الصورة"),previewScene.sourceUrl],[bi("License","الترخيص"),previewScene.licenseUrl]]){if(/^https:\/\//.test(url||"")){const link=add("a",label);link.href=url;link.target="_blank";link.rel="noopener noreferrer";}}add("p",bi("Square crop, resized and WebP encoded","قص مربع وتغيير الحجم وضغط WebP"));}}
 }else if(kind==="DailyPhoto"){
  $("panelTitle").textContent=bi("Daily photo challenge","تحدي صورة اليوم");
  const date=dateKey(),pool=activePhotos().filter(x=>x.id.startsWith("puzzle-")).slice().sort((a,b)=>a.id.localeCompare(b.id));
  if(!pool.length){add("p",bi("Photos are currently unavailable.","الصور غير متاحة حالياً."));return;}
  let seed=Number(date.replaceAll("-",""))>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const photo=pool[Math.floor(random()*pool.length)],order=Array.from({length:9},(_,i)=>i);
  for(let i=8;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(order.every((q,i)=>q===i))[order[0],order[1]]=[order[1],order[0]];
  let selected=-1,attempts=0,done=false,startedAt=0,completedAt=0;
  const stored=readStored("snapville.dailyPhoto.v1");
  const best=stored?.date===date?stored:null;
  let bestMoves=Number.isSafeInteger(best?.moves)&&best.moves>=0?best.moves:null;
  let bestSeconds=Number.isSafeInteger(best?.seconds)&&best.seconds>=0?best.seconds:null;
  const counter=add("p");counter.setAttribute("role","status");
  const clock=add("p");clock.className="daily-photo-clock";clock.setAttribute("role","timer");clock.setAttribute("aria-label",bi("Challenge time","وقت التحدي"));
  const preview=add("img");preview.className="daily-reference";preview.src=photo.file;preview.alt=bi("Today's reference photo","الصورة المرجعية لليوم");
  add("p",bi("Swap tiles to reconstruct this 3 × 3 photo. Time starts with your first swap. This challenge never changes your journey progress.","بدّل القطع لإكمال صورة ٣ × ٣. يبدأ الوقت مع أول تبديل، والتحدي لا يغيّر تقدم رحلتك."));
  const grid=add("div");grid.className="daily-photo-board";
  const elapsedSeconds=()=>startedAt?Math.ceil(Math.max(0,((done?completedAt:Date.now())-startedAt))/1000):0;
  const drawClock=()=>{
   clock.textContent=bi("Time: ","الوقت: ")+formatDailyPhotoTime(elapsedSeconds());
   if(bestSeconds!==null)clock.textContent+=" · "+bi("Best time: ","أفضل وقت: ")+formatDailyPhotoTime(bestSeconds);
  };
  const draw=()=>{grid.innerHTML="";counter.textContent=bi("Moves: ","الحركات: ")+attempts+(bestMoves!==null?" · "+bi("Best: ","الأفضل: ")+bestMoves:"");
   if(done)counter.textContent+=" · "+bi("Completed!","تم الإكمال!");
   drawClock();
   order.forEach((q,i)=>{const el=add("button","",grid);el.type="button";el.className="daily-photo-tile"+(selected===i?" picked":"");el.style.backgroundImage="url("+photo.file+")";el.style.backgroundPosition=(q%3*50)+"% "+(Math.floor(q/3)*50)+"%";el.setAttribute("aria-label",bi("Photo piece ","قطعة صورة ")+(q+1));el.setAttribute("aria-pressed",String(selected===i));el.disabled=done;
   el.onclick=()=>{if(done)return;if(selected<0)selected=i;else{if(selected!==i){if(!startedAt){startedAt=Date.now();dailyPhotoTimer=setInterval(drawClock,1000);} [order[selected],order[i]]=[order[i],order[selected]];attempts++;}selected=-1;done=order.every((v,k)=>v===k);if(done){completedAt=Date.now();stopDailyPhotoTimer();const seconds=elapsedSeconds();bestMoves=bestMoves===null?attempts:Math.min(bestMoves,attempts);bestSeconds=bestSeconds===null?seconds:Math.min(bestSeconds,seconds);writeStored("snapville.dailyPhoto.v1",{date,moves:bestMoves,seconds:bestSeconds});}}draw();if(!done)grid.children[i].focus();};});
  };draw();
 }else if(kind==="WeeklyEvent"){
  const event=eventInfo();$("panelTitle").textContent=event.title;
  const pool=activePhotos().filter(x=>x.id.startsWith("puzzle-")).slice().sort((a,b)=>a.id.localeCompare(b.id));
  if(!pool.length){add("p",bi("Photos are currently unavailable.","الصور غير متاحة حالياً."));return;}
  const record=weeklyEventRecord(event.id),seedText=event.id;let seed=0;for(const ch of seedText)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const photo=pool[Math.floor(random()*pool.length)],order=Array.from({length:9},(_,i)=>i);
  for(let i=8;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(order.every((q,i)=>q===i))[order[0],order[1]]=[order[1],order[0]];
  let selected=-1,attempts=0,done=false,startedAt=0,completedAt=0;
  const counter=add("p");counter.setAttribute("role","status");
  const clock=add("p");clock.className="daily-photo-clock";clock.setAttribute("role","timer");
  const badge=add("div",event.seasonal?"🎄 ✨":"✉️ 🌟");badge.className="event-badge"+(event.seasonal?" christmas":"");
  add("p",event.seasonal?bi("Complete the Christmas postcard to earn 75 coins and unlock the Winter theme.","أكمل بطاقة الكريسماس واربح ٧٥ عملة وافتح الخلفية الشتوية."):bi("Swap tiles to complete this week's postcard. Your best moves and time are saved on this device.","بدّل القطع لإكمال بطاقة الأسبوع. تُحفظ أفضل الحركات والوقت على هذا الجهاز."));
  const preview=add("img");preview.className="daily-reference";preview.src=photo.file;preview.alt=bi("Event reference photo","الصورة المرجعية للفعالية");
  const grid=add("div");grid.className="daily-photo-board";
  const elapsed=()=>startedAt?Math.ceil(Math.max(0,((done?completedAt:Date.now())-startedAt))/1000):0;
  const draw=()=>{grid.innerHTML="";counter.textContent=bi("Moves: ","الحركات: ")+attempts+(Number.isSafeInteger(record.moves)? " · "+bi("Your best: ","أفضل نتيجة: ")+record.moves:"");clock.textContent=bi("Time: ","الوقت: ")+formatDailyPhotoTime(elapsed())+(Number.isSafeInteger(record.seconds)?" · "+bi("Best: ","الأفضل: ")+formatDailyPhotoTime(record.seconds):"");if(done)counter.textContent+=" · "+bi("Completed!","تم الإكمال!");
   order.forEach((q,i)=>{const tile=add("button","",grid);tile.type="button";tile.className="daily-photo-tile";tile.style.backgroundImage="url("+photo.file+")";tile.style.backgroundPosition=(q%3*50)+"% "+(Math.floor(q/3)*50)+"%";tile.setAttribute("aria-label",bi("Photo piece ","قطعة صورة ")+(q+1));tile.disabled=done;tile.onclick=()=>{if(done)return;if(selected<0)selected=i;else{if(selected!==i){if(!startedAt){startedAt=Date.now();dailyPhotoTimer=setInterval(draw,1000);}[order[selected],order[i]]=[order[i],order[selected]];attempts++;}selected=-1;done=order.every((v,k)=>v===k);if(done){completedAt=Date.now();stopDailyPhotoTimer();const seconds=elapsed();record.moves=Number.isSafeInteger(record.moves)?Math.min(record.moves,attempts):attempts;record.seconds=Number.isSafeInteger(record.seconds)?Math.min(record.seconds,seconds):seconds;if(!record.claimed){record.claimed=true;coins+=event.reward;if(event.seasonal&&!unlockedThemes.includes("winter"))unlockedThemes.push("winter");saveWeeklyEventRecord(event.id,record);saveProgress();updateStats();}else saveWeeklyEventRecord(event.id,record);}}draw();if(!done)grid.children[i].focus();};});
  };
  const reward=add("p",bi("Event reward: ","جائزة الفعالية: ")+event.reward+" "+bi("coins","عملات")+(event.seasonal?" · "+bi("Winter theme","الخلفية الشتوية"):""));reward.className="event-reward";
  const share=add("button",bi("Share result","مشاركة النتيجة"));share.className="wide";share.onclick=()=>{const text=event.title+" — "+attempts+" moves, "+formatDailyPhotoTime(elapsed());if(navigator.share)navigator.share({title:event.title,text}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast(bi("Result copied","تم نسخ النتيجة"))).catch(()=>{});};
  draw();
 }else if(kind==="Guide"){
  $("panelTitle").textContent=bi("How to play","طريقة اللعب");
  const steps=[[bi("1. Find four corners","١. ابحث عن أربعة أركان"),bi("Match pieces from the same photo in a 2 × 2 square.","اجمع أجزاء الصورة نفسها في مربع ٢ × ٢.")],[bi("2. Snap and move","٢. اجمع وحرك"),bi("Tap two locations or drag. Correct neighboring pieces weld and move together.","انقر موضعين أو اسحب. الأجزاء المتوافقة تلتحم وتتحرك معاً.")],[bi("3. Clear and refill","٣. أكمل وجدد"),bi("Complete photos to reveal new cards from each column. Clear the entire board to finish.","أكمل الصور لتظهر بطاقات جديدة في الأعمدة. أفرغ اللوحة لإنهاء المرحلة.")]];
  for(const [title,desc] of steps){add("h3",title);add("p",desc);}
  add("h3",bi("Power-ups","وسائل المساعدة"));
  const boosterHelp=[
   [bi("Smart Move","الحركة الذكية"),bi("Automatically moves one tile into its best matching corner.","تنقل قطعة واحدة تلقائيًا إلى الركن الأنسب للصورة.")],
   [bi("Picture Rescue","إنقاذ الصورة"),bi("Completes a photo when three of its four corners are already correct.","تكمل الصورة عندما تكون ثلاثة أركان من أصل أربعة في أماكنها الصحيحة.")],
   [bi("Rewind ×3","تراجع ×٣"),bi("Undo up to three recent moves since the last picture clear.","تراجع عن آخر ثلاث حركات بحد أقصى منذ آخر صورة مكتملة.")]
  ];
  for(const [title,desc] of boosterHelp){add("h3",title);add("p",desc);}
  add("p",bi("Each power-up has one free use per level. Extra uses cost coins earned by playing; no ads or real-money purchases are needed.","لكل وسيلة استخدام مجاني واحد في المرحلة. الاستخدامات الإضافية بالعملات التي تجمعها من اللعب فقط، دون إعلانات أو مدفوعات حقيقية."));
  add("h3",bi("Try it yourself","جرّب بنفسك"));
  const demo=add("div");demo.className="tutorial-board";demo.setAttribute("aria-label",bi("Practice puzzle","لغز تدريبي"));
  const feedback=add("p",bi("Swap the two misplaced corners.","بدّل الركنين في المكان الخطأ."));feedback.setAttribute("role","status");
  const practice=[0,3,2,1];let selected=-1;
  const photo=activePhotos().find(x=>x.id.startsWith("puzzle-"))?.file;
  const draw=()=>{demo.innerHTML="";practice.forEach((q,i)=>{const btn=add("button","",demo);btn.type="button";btn.className="practice-tile"+(selected===i?" picked":"");btn.setAttribute("aria-label",bi("Corner ","ركن ")+(q+1));btn.setAttribute("aria-pressed",String(selected===i));if(photo){btn.style.backgroundImage="url("+photo+")";btn.style.backgroundPosition=(q%2*100)+"% "+(Math.floor(q/2)*100)+"%";}else btn.textContent=q+1;
  btn.onclick=()=>{if(selected<0){selected=i;draw();demo.children[i].focus();return;}if(selected!==i)[practice[selected],practice[i]]=[practice[i],practice[selected]];selected=-1;draw();demo.children[i].focus();feedback.textContent=practice.every((x,j)=>x===j)?bi("Perfect snap! You completed the photo.","رائع! أكملت الصورة."):bi("Keep trying to match the corners.","حاول مرة أخرى لتجميع الأركان.");};});};
  draw();
 }else if(kind==="Settings"){
  const check=(name,value,change)=>{const label=add("label",tr(name));const input=add("input","",label);input.type="checkbox";input.checked=value;input.onchange=()=>{change(input.checked);saveSettings();};};
  check("Music",musicEnabled,v=>{if(v!==musicEnabled)$("musicToggle").onclick();});
  check("Sound effects",soundEnabled,v=>{if(v!==soundEnabled)$("soundToggle").onclick();});
  check("Vibration",vibrationEnabled,v=>{if(v!==vibrationEnabled)$("vibrationToggle").onclick();});
  check("Reduced motion",reducedMotion,v=>{reducedMotion=v;updateLook();});
  check(bi("Zen mode","وضع الاسترخاء"),zen,v=>{zen=v;updateLook();});
  add("p",bi("Zen hides score and move counters without changing progress or rewards.","وضع الاسترخاء يخفي النقاط والحركات دون تغيير التقدم أو المكافآت."));
  const label=add("label",tr("Volume")),range=add("input","",label);range.type="range";range.min="0";range.max="1";range.step=".05";range.value=volume;range.oninput=()=>{volume=Number(range.value);bgMusic.volume=volume;saveSettings();};
  const select=(name,options,value,change)=>{const label=add("label",tr(name)),el=add("select","",label);for(const [v,title] of options){const option=add("option",tr(title),el);option.value=v;}el.value=value;el.onchange=()=>{change(el.value);saveSettings();updateLook();render();openPanel("Settings");};};
  select("Language",[["en","English"],["ar","العربية"]],language,v=>language=v);
  select("Music style",[["mix","Shuffle mix"],["classic","Existing soundtrack"],["harbor","Harbor piano"],["forest","Forest bells"],["winter","Winter night"],["island","Island marimba"],["starlight","Starlight dreams"],["festival","Festival parade"]],musicTrack,v=>{musicTrack=v;musicTrackChosen=true;if(musicEnabled)startMusic();});
  select("Theme",[["classic","Classic"],["forest","Forest"],["sunset","Sunset"],["winter","Winter"]].filter(([v])=>unlockedThemes.includes(v)),theme,v=>theme=v);
   add("h3",language==="ar"?"متجر الخلفيات":"Theme shop");
  for(const [id,name,cost] of [["forest","Forest",100],["sunset","Sunset",100],["winter","Winter",150]])if(!unlockedThemes.includes(id)){const btn=add("button",tr(name)+" · "+cost+" "+tr("coins"));btn.disabled=coins<cost;btn.onclick=()=>{if(unlockTheme(id)){openPanel("Settings");}};}
  add("p",language==="ar"?"العملات تُكتسب من اللعب فقط. لا توجد مدفوعات حقيقية.":"Coins are earned through play only. No real payments.");
 }else if(kind==="Album"){
  add("p",tr("Your reconstructed photos")+" · "+album.size+" / "+PUZZLE_LIBRARY.length);
  const collected=PUZZLE_LIBRARY.filter(x=>album.has(x.id));
  const filter=add("select");filter.setAttribute("aria-label",bi("Photo collection","مجموعة الصور"));
  for(const family of ["",...[...new Set(collected.map(x=>x.family))].sort((a,b)=>formatFamilyTitle(a).localeCompare(formatFamilyTitle(b),language))]){const opt=add("option",family?formatFamilyTitle(family):bi("All collections","كل المجموعات"),filter);opt.value=family;}
  const grid=add("div");grid.className="album-grid";
  let visible=24;
  const more=add("button",bi("Load more photos","عرض صور إضافية"));more.type="button";more.className="wide";
  const draw=()=>{grid.innerHTML="";const matches=collected.filter(x=>!filter.value||x.family===filter.value);
   for(const image of matches.slice(0,visible)){const btn=add("button","",grid);btn.className="album-photo";btn.setAttribute("aria-label",image.title);const img=add("img","",btn);img.src=image.file;img.alt=image.title;img.loading="lazy";img.decoding="async";img.width=256;img.height=256;btn.onclick=()=>{previewScene=image;openPanel("Lens");const back=add("button",bi("Back to album","العودة للألبوم"));back.onclick=()=>openPanel("Album");};}
   more.hidden=matches.length<=visible;
  };
  more.onclick=()=>{visible+=24;draw();};filter.onchange=()=>{visible=24;draw();};draw();
  if(!album.size)add("p",tr("Complete levels to collect photos."));
 }else{
  add("h3",tr("Your next destination"));add("p",tr("Explore a new chapter every five levels."));
  const world=add("div");world.className="world-card";
  const chapter=Math.floor((level-1)/5);
  const cover=levelScenes[0];if(cover&&!legacyMode){const hero=add("img","",world);hero.className="world-cover";hero.src=cover.file;hero.alt="";hero.loading="lazy";}
  const palettes=["🌅","🌿","🏔️","🌊","🌌"];add("div",palettes[chapter%5],world).className="world-icon";add("h3",bi("Chapter ","الفصل ")+(chapter+1),world);add("p",bi("Collect photos and unlock the next destination.","اجمع الصور وافتح الوجهة التالية."),world);
  const route=add("div");route.className="route";const start=Math.floor((level-1)/5)*5+1;
  for(let i=start;i<start+5;i++){const node=add("span",i<level?"✓ "+i:String(i),route);node.className=i<level?"done":i===level?"current":"";}
  add("p",tr("Level")+" "+level+" · "+coins+" "+tr("coins")+" · "+album.size+" "+tr("pictures"));
  const photoChallenge=add("button",bi("Play today's photo challenge","العب تحدي صورة اليوم"));photoChallenge.className="daily-launch daily-photo-entry";photoChallenge.disabled=!activePhotos().some(x=>x.id.startsWith("puzzle-"));photoChallenge.onclick=()=>openPanel("DailyPhoto");
  const gift=loginGiftState(),giftBtn=add("button",gift.claimed?bi("Daily gift claimed","تم استلام هدية اليوم"):bi("Collect your daily gift","استلم هدية دخولك اليومية"));giftBtn.className="daily-launch gift-launch";giftBtn.disabled=gift.claimed;giftBtn.onclick=()=>{const reward=claimLoginGift();if(reward){toast(bi("Day ","اليوم ")+reward.streak+" · +"+reward.coins+" "+bi("coins","عملات"));openPanel("Journey");}};
  add("p",gift.claimed?bi("Come back tomorrow for the next gift.","ارجع غداً لاستلام الهدية التالية."):bi("Your next gift is ready","هدية اليوم في انتظارك")+" · "+bi("Day ","اليوم ")+(gift.streak%7+1));
  const event=eventInfo(),eventCard=add("div","");eventCard.className="weekly-event-card"+(event.seasonal?" christmas":"");add("h3",event.title,eventCard);add("p",event.seasonal?bi("Complete the Christmas postcard to unlock the Winter theme.","أكمل بطاقة الكريسماس لفتح الخلفية الشتوية."):bi("Complete this week's postcard and share your best result.","أكمل بطاقة الأسبوع وشارك أفضل نتيجة."),eventCard);const eventBtn=add("button",event.seasonal?bi("Play Christmas postcard","العب بطاقة الكريسماس"):bi("Play this week’s postcard","العب بطاقة هذا الأسبوع"),eventCard);eventBtn.className="daily-launch";eventBtn.onclick=()=>openPanel("WeeklyEvent");
  refreshDaily();add("h3",language==="ar"?"تحدي اليوم":"Daily challenge");add("p",(language==="ar"?"أكمل ٨ صور اليوم":"Complete 8 pictures today")+" · "+Math.min(daily.clears,8)+"/8");
  const claim=add("button",daily.claimed?(language==="ar"?"تم الاستلام":"Claimed"):(language==="ar"?"استلم ٢٥ عملة":"Claim 25 coins"));claim.disabled=daily.claimed||daily.clears<8;claim.onclick=()=>{if(claimDaily())openPanel("Journey");};
  add("h3",language==="ar"?"جواز الصور":"SnapPassport");
  const families=new Set(PUZZLE_LIBRARY.filter(x=>album.has(x.id)).map(x=>x.family));add("p",(language==="ar"?"تصنيفات مكتشفة":"Discovered collections")+" · "+families.size+"/"+new Set(PUZZLE_LIBRARY.map(x=>x.family)).size);
  for(const family of [...families].sort())add("p","✓ "+formatFamilyTitle(family));
  add("h3",bi("Milestones","الإنجازات"));
  const badges=add("div");badges.className="milestones";
  const definitions=[
   {id:"chapter",icon:"★",title:bi("First chapter","الفصل الأول"),value:level-1,goal:5,reward:30},
   {id:"collector",icon:"▧",title:bi("Collector","جامع الصور"),value:album.size,goal:25,reward:50},
   {id:"explorer",icon:"✦",title:bi("Explorer","المستكشف"),value:families.size,goal:10,reward:75},
   {id:"master",icon:"◆",title:bi("Puzzle master","خبير الألغاز"),value:level-1,goal:25,reward:150}
  ];
  for(const milestone of definitions){
   const {id,icon,title,value,goal,reward}=milestone,claimed=claimedMilestones.has(id),earned=value>=goal;
   const card=add("div","",badges);card.className="milestone"+(earned?" earned":"")+(claimed?" claimed":"");
   add("b",icon+" "+title,card);add("span",Math.min(value,goal)+"/"+goal,card);
   const bar=add("progress","",card);bar.max=goal;bar.value=Math.min(value,goal);
   const rewardLine=add("span",bi("Reward: ","المكافأة: ")+reward+" "+bi("coins","عملات"),card);rewardLine.className="milestone-reward";
   const claim=add("button",claimed?bi("Claimed","تم الاستلام"):bi("Claim reward","استلم المكافأة"),card);claim.type="button";claim.className="milestone-claim";claim.disabled=!earned||claimed;
   claim.onclick=()=>{if(claimMilestoneReward(id)){toast(bi("Milestone reward collected: +","استلمت مكافأة الإنجاز: +")+reward+" "+bi("coins","عملات"));openPanel("Journey");}};
  }
 }
 $("productOverlay").classList.add("show");if($("panelClose").focus)$("panelClose").focus();
}
function setLobbyImage(id,scene){const image=$(id);if(!image)return;image.src=scene?.file||"";image.alt=scene?.title||"";}
function updateLobby(){
 if(!booted)return;
 const photos=activePhotos(),journey=levelScenes[0]||photos[0],dailyPhoto=photos.length?photos[(level*13+3)%photos.length]:journey,eventPhoto=photos.length?photos[(level*19+7)%photos.length]:journey;
 const hard=isHardLevel(level),event=eventInfo(),gift=loginGiftState(),dailyRecord=readStored("snapville.dailyPhoto.v1"),dailyDone=dailyRecord?.date===dateKey();
 $("lobbyKicker").textContent=tr("WELCOME BACK");$("lobbyTitle").textContent=tr("Choose your adventure");$("lobbySubtitle").textContent=tr("Pick a mode and jump into the fun.");
 $("lobbyJourneyType").textContent=tr(hard?"HARD LEVEL":"NORMAL LEVEL");
 $("lobbyJourneyName").textContent=tr("Continue journey");
 $("lobbyJourneyMeta").textContent=tr("LEVEL ")+level+" · "+tr(hard?"HARD · 6 × 6":"NORMAL · 4 × 4")+" · "+tr(hard?"21 pictures":"12 pictures");
 $("lobbyJourneyAction").textContent=tr("PLAY NOW ↗");
 $("lobbyDailyKicker").textContent=tr("DAILY");$("lobbyDailyAction").textContent=tr("PLAY ↗");
 $("lobbyDailyTitle").textContent=tr("Daily photo challenge");
 $("lobbyDailyMeta").textContent=dailyDone?tr("3 × 3 · Best ")+formatDailyPhotoTime(dailyRecord.seconds):tr("No result yet · 3 × 3");
 $("lobbyEventKicker").textContent=tr(event.seasonal?"CHRISTMAS EVENT":"WEEKLY EVENT");$("lobbyEventAction").textContent=tr("EXPLORE ↗");
 $("lobbyEventTitle").textContent=event.title;
 $("lobbyEventMeta").textContent=event.seasonal?bi("75 coins + Winter theme","٧٥ عملة + الخلفية الشتوية"):bi("40 coins · New postcard every week","٤٠ عملة · بطاقة جديدة كل أسبوع");
 $("lobbyJourneyInfoBtn").textContent=tr("PROGRESS");$("lobbyAlbumBtn").textContent=tr("ALBUM");$("lobbySettingsBtn").textContent=tr("SETTINGS");$("lobbyMyPhotosBtn").textContent=tr("📷 MY PHOTOS");
 $("lobbyGiftTitle").textContent=tr("DAILY LOGIN GIFT");
 $("lobbyGiftMeta").textContent=gift.claimed?tr("Daily gift claimed"):tr("Your next gift is ready")+" · "+bi("Day ","اليوم ")+(gift.streak%7+1);
 $("lobbyGiftBtn").textContent=gift.claimed?tr("COLLECTED"):tr("COLLECT");
 $("lobbyGiftBtn").disabled=gift.claimed;
 $("lobbyLibraryInfo").textContent=photos.length+" "+tr("PHOTOS IN YOUR LIBRARY")+" · "+tr("Your progress is saved on this device.");
 $("lobbyMusicNow").textContent=musicEnabled?bi("♫ Selected: ","♫ المختار: ")+musicTrackName(currentMusicTrack||musicTrack):tr("Music off");
 setLobbyImage("lobbyJourneyImage",journey);setLobbyImage("lobbyDailyImage",dailyPhoto);setLobbyImage("lobbyEventImage",eventPhoto);
}
function showLobby(){
 if(!booted)return;
 currentScreen="lobby";stopDailyPhotoTimer();
 document.body?.classList.remove("playing");
 if(levelCompleted)$("overlay").classList.remove("show");
 $("lobby").hidden=false;$("gameShell").hidden=true;updateLobby();
}
function startJourney(){
 ensureAudio();
 if(!booted)return;
 currentScreen="journey";document.body?.classList.add("playing");$("lobby").hidden=true;$("gameShell").hidden=false;
 if(levelCompleted){$("overlay").classList.add("show");return;}
 render();
 if(level===1&&!readStored(TUTORIAL_KEY)&&typeof document!=="undefined"&&document.getElementById("productOverlay")){
  setTimeout(()=>{showGuide();writeStored(TUTORIAL_KEY,true);},180);
 }
}
function launchLobbyPanel(kind,id){ensureAudio();panelOpener=$(id);openPanel(kind);}
$("homeBtn").onclick=showLobby;
$("lobbyJourneyBtn").onclick=startJourney;
$("lobbyDailyBtn").onclick=()=>launchLobbyPanel("DailyPhoto","lobbyDailyBtn");
$("lobbyEventBtn").onclick=()=>launchLobbyPanel("WeeklyEvent","lobbyEventBtn");
$("lobbyJourneyInfoBtn").onclick=()=>launchLobbyPanel("Journey","lobbyJourneyInfoBtn");
$("lobbyAlbumBtn").onclick=()=>launchLobbyPanel("Album","lobbyAlbumBtn");
$("lobbySettingsBtn").onclick=()=>launchLobbyPanel("Settings","lobbySettingsBtn");
$("lobbyGiftBtn").onclick=()=>{const reward=claimLoginGift();if(reward){toast(bi("Day ","اليوم ")+reward.streak+" · +"+reward.coins+" "+bi("coins","عملات"),true);updateLobby();}else updateLobby();};
$("lobbyMyPhotosBtn")?.addEventListener("click",()=>{startJourney();$("myPhotosBtn").click();});
for(const [id,kind] of [["albumBtn","Album"],["settingsBtn","Settings"]])$(id).onclick=()=>{panelOpener=$(id);openPanel(kind);};
function closePanel(){stopDailyPhotoTimer();$("productOverlay").classList.remove("show");if(currentScreen==="lobby")updateLobby();if(panelOpener?.focus)panelOpener.focus();}
$("panelClose").onclick=closePanel;
document.addEventListener("keydown",e=>{
 const overlay=$("productOverlay");if(!overlay.classList.contains("show"))return;
 if(e.key==="Escape"){e.preventDefault();closePanel();}
 if(e.key==="Tab"){const items=[...$("productPanel").querySelectorAll("button:not(:disabled),input,select")];const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
});
$("productOverlay").addEventListener("click",e=>{if(e.target===$("productOverlay"))closePanel();});
function installE2EHooks(){
 if(!testing)return;
 window.__pictureDropTest={
  comboMessageForTest:n=>{combo=n;return comboMessage();},
  state:()=>({rows,cols,board:board.map(p=>p?{id:p.id,q:p.q,scene:p.scene,family:p.family}:null),weldGroups:getAllComponents().filter(group=>group.length>1).map(group=>group.slice().sort((a,b)=>a-b)),releasedWeldCount:releasedWelds.size,stacks:stacks.map(x=>x.length),level,levelClears,targetPictures,legacyMode,levelScenes:levelScenes.map(x=>x.id),levelFamilies:levelScenes.map(x=>x.family),levelMode,levelTopic,lastThemedFamily,moves,combo,bestCombo}),
  setLevel:n=>{level=n;setupLevel();},
  configureTestLibrary:spec=>{
   legacyMode=false;PUZZLE_LIBRARY=spec.flatMap(({family,count})=>Array.from({length:count},(_,i)=>({id:family+"-"+(i+1),index:i+1,title:family+" "+(i+1),file:"/synthetic/"+family+"-"+(i+1)+".webp",family})));
   lastThemedFamily="";
   return PUZZLE_LIBRARY.length;
  },
  seedWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const moving=makeSet(legacyMode?LEGACY_LIBRARY[0]:PUZZLE_LIBRARY[0]),target=makeSet(legacyMode?LEGACY_LIBRARY[1]:PUZZLE_LIBRARY[1]);
   board[0]=moving[0];board[1]=moving[1];board[4]=target[0];board[5]=target[1];
   // Keep exchanged pairs supported so this test isolates rigid-group swapping from gravity.
   const supportSets=[2,3,4,5].map(index=>makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[index]));
   board[8]=supportSets[0][0];board[9]=supportSets[1][0];board[12]=supportSets[2][0];board[13]=supportSets[3][0];
   render();return {movingId:moving[0].id,targetId:target[0].id};
  },
  seedEmptyMoveCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const moving=makeSet(legacyMode?LEGACY_LIBRARY[2]:PUZZLE_LIBRARY[2]);board[0]=moving[0];board[1]=moving[1];
   // Support destination columns through the bottom row so gravity cannot move the test pieces.
   const supports=[0,1,2,3].map(index=>makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[index]));
   board[8]=supports[0][0];board[9]=supports[1][0];board[12]=supports[2][0];board[13]=supports[3][0];
   render();return {movingId:moving[0].id};
  },
  seedHorizontalWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const set=makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[0]);board[5]=set[0];board[6]=set[1];render();
   return {id:set[0].id,group:getComponent(5).slice().sort((a,b)=>a-b)};
  },
  seedVerticalWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const set=makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[0]);board[5]=set[0];board[9]=set[2];render();
   return {id:set[0].id,group:getComponent(5).slice().sort((a,b)=>a-b)};
  },
  seedTripleWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   // Each fixture starts from an isolated selection and weld state.
   selectedAnchor=-1;selectedCells=[];releasedWelds.clear();locked=false;dragState=null;dragFrom=-1;dragPointer=null;
   const set=makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[0]);board[0]=set[0];board[1]=set[1];board[5]=set[3];
   // Support the remaining pair at 12/13 and the released tile at 14.
   // This lets the pair settle at 8/9 while the released tile stays at 10,
   // leaving the correct L-shaped re-weld destination at cell 13.
   const supports=[1,2,3].map(index=>makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[index]));
   board[12]=supports[0][0];board[13]=supports[1][0];board[14]=supports[2][0];
   render();
   return {id:set[0].id,group:getComponent(5).slice().sort((a,b)=>a-b)};
  },
  seedRigidConflictCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const group=makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[0]),single=makeSet((legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY)[1]);
   board[0]=group[0];board[1]=group[1];board[8]=single[0];
   const moved=translateGroup(8,0,false);render();return {moved,remaining:getComponent(1).slice().sort((a,b)=>a-b),placed:board[0]?.id===single[0].id,displaced:board[8]?.id===group[0].id,id:group[0].id};
  },
  autoBreakWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);releasedWelds.clear();
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY,merged=makeSet(pool[0]),single=makeSet(pool[1]);
   board[0]=merged[0];board[1]=merged[1];board[5]=merged[3];board[9]=single[0];
   const moved=translateGroup(9,5,false);render();
   return {moved,sourceId:single[0].id,oldTileId:merged[3].id,remaining:getAllComponents().filter(g=>g.length>1).map(g=>g.slice().sort((a,b)=>a-b)),board:board.map(p=>p?{id:p.id,q:p.q}:null),releasedWeldCount:releasedWelds.size};
  },
  moveGroupOntoSinglesCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);releasedWelds.clear();
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY,source=makeSet(pool[0]),first=makeSet(pool[1]),second=makeSet(pool[2]);
   board[0]=source[0];board[1]=source[1];board[4]=first[0];board[5]=second[0];
   const moved=translateGroup(0,4,false);render();
   return {moved,sourceId:source[0].id,firstId:first[0].id,secondId:second[0].id,board:board.map(p=>p?.id||null),weldGroups:getAllComponents().filter(g=>g.length>1).map(g=>g.slice().sort((a,b)=>a-b))};
  },
  gravityWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY,set=makeSet(pool[0]),a=set[0],b=set[2];
   board[0]=a;board[8]=b;settleAndRefill();render();
   return {a:a.id,b:b.id,group:getComponent(8).slice().sort((x,y)=>x-y),cells:[board[8]?.id,board[12]?.id]};
  },
  refillWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY,incoming=makeSet(pool[0]);
   for(let i=2;i<16;i++)board[i]=makeSet(pool[(i-1)%pool.length])[i%4];
   stacks[0].push(incoming[0]);stacks[1].push(incoming[1]);settleAndRefill();render();
   return {id:incoming[0].id,group:getComponent(0).slice().sort((a,b)=>a-b),cells:[board[0]?.id,board[1]?.id]};
  },
  unweldSelectedGroup,
  seedShuffleWeldCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY,pair=makeSet(pool[0]),singleA=makeSet(pool[1]),singleB=makeSet(pool[2]);
   board[0]=pair[0];board[1]=pair[1];board[5]=singleA[0];board[7]=singleA[2];board[9]=singleB[0];board[12]=singleB[2];
   render();return {id:pair[0].id,group:getComponent(0).slice().sort((a,b)=>a-b)};
  },
  gravityAfterMoveCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);releasedWelds.clear();
   // Isolate this scenario from selection, drag, and lock state left by earlier E2E cases.
   locked=false;selectedAnchor=-1;selectedCells=[];hintCells=[];dragState=null;dragFrom=-1;dragPointer=null;
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY;
   const falling=makeSet(pool[2])[0],moving=makeSet(pool[3])[1],stopper=makeSet(pool[4])[2];
   // Keep the three test pieces in separate components before the swap.
   // The falling tile is in column 2 and is stopped at row 2 by the blocker;
   // the moved tile enters column 1 and settles at the bottom.
   board[2]=falling;board[4]=moving;board[14]=stopper;
   const moved=translateGroup(4,9);render();
   return {moved,falling:falling.id,moving:moving.id,stopper:stopper.id,cells:[board[10]?.id,board[4]?.id,board[14]?.id,board[13]?.id]};
  },
  gravityCase:()=>{
   rows=cols=4;board=Array(16).fill(null);stacks=Array.from({length:4},()=>[]);
   const pool=legacyMode?LEGACY_LIBRARY:PUZZLE_LIBRARY;
    const a=makeSet(pool[2])[0],b=makeSet(pool[3])[1],c=makeSet(pool[4])[2],d=makeSet(pool[5])[3];
   board[0]=a;board[8]=b;board[12]=c;stacks[0].push(d);
   settleAndRefill();render();
   return {top:board[0]?.id,afterGravity:[board[4]?.id,board[8]?.id,board[12]?.id],deck:stacks[0].length,expected:{a:a.id,b:b.id,c:c.id,d:d.id}};
  },
  forceFinish:()=>{
   board=Array(rows*cols).fill(null);stacks=Array.from({length:cols},()=>[]);
   levelClears=targetPictures;moves=12;bestCombo=4;gallery=levelScenes.map(image=>image.id);
   finishLevel();
  }
 };
}
installE2EHooks();
async function loadLegacyAtlas(){
 const parts=await Promise.all(Array.from({length:6},(_,i)=>
  fetch("assets/atlas-part-"+i+".b64",{cache:"force-cache"}).then(response=>{
   if(!response.ok)throw new Error("Legacy atlas chunk "+i+" returned "+response.status);
   return response.text();
  })
 ));
 const base64=parts.join("").replace(/\s/g,"");
 if(!base64.startsWith("UklGR"))throw new Error("Legacy atlas data is incomplete");
 const imageUrl="data:image/webp;base64,"+base64;
 const probe=new Image();probe.src=imageUrl;await probe.decode();
 if(probe.width!==360||probe.height!==288)throw new Error("Unexpected legacy atlas dimensions");
 PUZZLE_ATLAS=imageUrl;
}
async function bootGame(){
 const bootStarted=performance.now();let manifest=null;
 try{
  const response=await fetch("assets/list.json",{cache:"no-cache"});
  if(!response.ok)throw new Error("assets/list.json is not available");
  manifest=await response.json();
  if(!Array.isArray(manifest.images))throw new Error("Image manifest must contain an images array");
  const candidates=manifest.images.filter(image=>image&&image.status==="ready");
  const ids=new Set();
  for(const image of candidates){
   if(typeof image.id!=="string"||!/^puzzle-\d+$/.test(image.id)||ids.has(image.id)||typeof image.title!=="string"||typeof image.family!=="string"||image.file!=="assets/images/"+image.id+".webp")throw new Error("Invalid image manifest entry");
   ids.add(image.id);
  }
  // The packaged manifest is validated by asset tests; do not issue a HEAD
  // request for every photo on startup. The browser loads only visible images.
  const readyImages=candidates.filter(image=>image.width===1024&&image.height===1024&&Number.isInteger(image.bytes)&&image.bytes>0&&image.bytes<=200*1024);
  // Image quantity/family shortages are not fatal. The level picker adapts:
  // normal levels become mixed, while hard levels reuse families when necessary.
  for(const image of readyImages)if(/^[a-f0-9]{64}$/.test(image.sha256||""))image.file+="?v="+image.sha256;
  PUZZLE_LIBRARY=readyImages.some(x=>x.qualityStatus!=="retired")?readyImages:[...readyImages,...makeEmergencyImageLibrary(18)];
  if(!readyImages.length)console.warn("No valid library photos were found; using built-in fallback pictures.");
  legacyMode=false;
 }catch(error){
  if(!manifest||manifest.legacyAtlasRemoved){
   console.warn("The real library could not be read; using built-in fallback pictures.",error.message);
   PUZZLE_LIBRARY=makeEmergencyImageLibrary(18);
   legacyMode=false;
  }else{
   console.warn("SnapVille is using the temporary legacy preview set.",error.message);
   await loadLegacyAtlas();
   PUZZLE_LIBRARY=LEGACY_LIBRARY;
   legacyMode=true;
  }
 }
 booted=true;if(!restoreProgress()){if(!restoreJourneyProgress())resetGame();else setupLevel();}
 if("serviceWorker" in navigator && !testing && (location.protocol==="https:"||location.hostname==="127.0.0.1"||location.hostname==="localhost") && !window.Capacitor?.isNativePlatform?.())navigator.serviceWorker.register("./sw.js").catch(()=>{});
 performance.measure("snapville-ready",{start:bootStarted,end:performance.now()});
 if(saveSuspended){$("saveWarning").hidden=false;$("saveWarning").textContent=language==="ar"?"بعض الصور المحفوظة غير متاحة. تقدمك السابق محمي؛ أعد التحميل لاستعادته.":"Some saved photos are unavailable. Your previous progress is protected; reload to recover it.";}
}

// ---- Claude suggestions: weld snap feedback, deal animation, "My Photos" levels ----
let lastWeldEdges=-1,customMode=false,customScenes=[];
function countWeldEdges(){
 let n=0;
 for(let i=0;i<board.length;i++){const p=board[i];if(!p)continue;
  if(i%cols<cols-1&&canWeld(p,board[i+1],"right"))n++;
  if(i+cols<board.length&&canWeld(p,board[i+cols],"down"))n++;}
 return n;
}
function playSnap(){
 if(vibrationEnabled&&navigator.vibrate){try{navigator.vibrate(14);}catch{}}
 if(!soundEnabled)return;ensureAudio();if(!audioCtx)return;
 const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
 osc.type="sine";osc.frequency.setValueAtTime(880,now);osc.frequency.exponentialRampToValueAtTime(660,now+.11);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,.045*volume/.24),now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.14);
 osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now);osc.stop(now+.1);
}
function detectNewWelds(){
 const n=countWeldEdges();
 if(lastWeldEdges>=0&&n>lastWeldEdges&&!levelCompleted)playSnap();
 lastWeldEdges=n;
}
function dealAnimation(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const el=$("board");el.classList.remove("dealing");void el.offsetWidth;el.classList.add("dealing");
 setTimeout(()=>el.classList.remove("dealing"),1400);
}
render=function(){renderBoard();detectNewWelds();saveProgress();warmUpcomingPhotos();};
const baseSaveProgress=saveProgress;
saveProgress=function(){if(customMode)return;return baseSaveProgress();};
const basePickLevelImages=pickLevelImages;
pickLevelImages=function(count,levelNumber){
 if(!customMode||!customScenes.length)return basePickLevelImages(count,levelNumber);
 const mine=shuffleArray(customScenes.slice()).slice(0,count);
 const extra=shuffleArray(activePhotos().slice()).slice(0,Math.max(0,count-mine.length));
 return {images:shuffleArray([...mine,...extra]),mode:"themed",topic:"my_photos",family:lastThemedFamily};
};
const baseSetupLevel=setupLevel;
setupLevel=function(){lastWeldEdges=-1;const r=baseSetupLevel.apply(this,arguments);lastWeldEdges=countWeldEdges();dealAnimation();if(audioReady&&musicEnabled&&musicTimer===null)startMusic();if(currentScreen==="lobby")updateLobby();return r;};
function exitCustomMode(){
 customMode=false;
 PUZZLE_LIBRARY=PUZZLE_LIBRARY.filter(x=>!String(x.id).startsWith("mine-"));
 let changed=false;for(const id of [...album])if(String(id).startsWith("mine-")){album.delete(id);changed=true;}
 if(changed)writeStored("snapville.album.v1",[...album]);
 customScenes=[];updateMyPhotosButton();
 $("overlay").classList.remove("show");
 if(!restoreProgress())setupLevel();
}
const baseFinishLevel=finishLevel;
finishLevel=function(){
 const r=baseFinishLevel.apply(this,arguments);
 if(customMode){$("modalBtn").textContent=bi("BACK TO JOURNEY","العودة للرحلة");$("modalBtn").onclick=exitCustomMode;}
 return r;
};
function updateMyPhotosButton(){
 const b=$("myPhotosBtn");if(!b)return;
 b.textContent=customMode?bi("↩ BACK","↩ رجوع"):bi("📷 MY PHOTOS","📷 صوري");
}
function squarePhoto(file){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{try{
   const side=Math.min(img.naturalWidth,img.naturalHeight),size=Math.min(1024,side),c=document.createElement("canvas");
   c.width=c.height=size;c.getContext("2d").drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size);
   URL.revokeObjectURL(url);resolve(c.toDataURL("image/jpeg",.86));
  }catch(e){URL.revokeObjectURL(url);reject(e);}};
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Unreadable image"));};
  img.src=url;
 });
}
async function startMyPhotos(files){
 const picked=[...files].filter(f=>/^image\//.test(f.type)).slice(0,18);
 if(!picked.length)return;
 toast(bi("Preparing your photos…","جاري تجهيز صورك…"));
 const scenes=[];let k=0;
 for(const f of picked){try{const file=await squarePhoto(f);k++;
  scenes.push({id:"mine-"+Date.now()+"-"+k,title:bi("My photo","صورتي")+" "+k,family:"my_photos",file,width:1024,height:1024,qualityStatus:"retired"});}catch{}}
 if(!scenes.length){toast(bi("Those photos could not be opened.","مش قادر أفتح الصور دي."));return;}
 if(!customMode)saveProgress();
 PUZZLE_LIBRARY=PUZZLE_LIBRARY.filter(x=>!String(x.id).startsWith("mine-")).concat(scenes);
 customScenes=scenes;customMode=true;updateMyPhotosButton();
 setupLevel();
 toast(scenes.length<8?bi("Your photos are mixed with library pictures.","صورك متلخبطة مع صور من المكتبة."):bi("Your photo puzzle is ready!","بازل صورك جاهز!"),true);
}
(function initMyPhotos(){
 const b=$("myPhotosBtn"),input=$("myPhotosInput");if(!b||!input)return;
 updateMyPhotosButton();
 b.onclick=()=>{
  if(!booted||locked)return;
  if(customMode){if(window.confirm(bi("Leave your photo puzzle and return to the journey?","تخرج من بازل صورك وترجع للرحلة؟")))exitCustomMode();return;}
  input.value="";input.click();
 };
 input.onchange=()=>startMyPhotos(input.files).catch(e=>console.warn(e));
})();
bootGame().then(()=>{showLobby();}).catch(error=>{
 console.error("SnapVille could not initialize:",error);
 $("board").innerHTML="<p style='grid-column:1/-1;text-align:center;color:#704f32;padding:24px 12px'>Could not load the puzzle pictures. Please reload the game.</p>";
});
})();
