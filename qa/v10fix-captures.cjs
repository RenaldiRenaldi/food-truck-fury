// Pose atlas and deterministic 60 Hz render-surface take. Fixture hooks are
// injected only in this local browser response, never into the shipped bundle.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict'),{spawnSync}=require('child_process');
const {chromium}=require('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
const source=fs.readFileSync('game.js','utf8'),sourceHash=crypto.createHash('sha256').update(source).digest('hex');
const poses=['stance','idle','walk','jab','cross','hook','uppercut','launcher','roundhouse','low','knee','block','hurt','juggle','down','ko','win','lose','throw','ultimate','ultimate-intro'];
const filmDir='/home/hatch/workspace/ftf-v10fix-film';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[],captures=[];
async function page(width,height,touch=false){const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{let s=10010;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};});
 const marker='  renderScreen(0);requestAnimationFrame(frame);';assert(source.includes(marker),'fixture injection point');
 await p.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace(marker,'  window.fixture={game,startMatch,beginRound,startAttack,updateAttack,updateMovement,simulationStep,renderScreen,settings,startSuper,fighterPose,jointChain,jump,dash,drawWorld,drawMeters};renderScreen(0);')}));await p.goto('http://127.0.0.1:8765');return p;}
async function pose(p,id,kind){return p.evaluate(({id,kind})=>{const T=fixture,g=T.game;g.mode='training';g.dummyMode='idle';g.selected=id;g.opponent=id==='titan'?'ronin':'titan';T.startMatch();g.roundStart=0;g.banner='';g.bannerAt=0;g.simTime=kind==='idle'?4.6:4;g.fighters[0].x=460;g.fighters[1].x=850;g.fighters.forEach(f=>f.meter=3);const [a,d]=g.fighters;
 if(kind==='walk'){a.moving=true;a.walkPhase=.7;}
 else if(kind==='hurt'){a.stun=.3;a.hurtAt=g.simTime;a.hurtHeavy=true;}
 else if(kind==='down'||kind==='ko'){a.down=.3;a.landAt=g.simTime-.1;}
 else if(kind==='win'||kind==='lose'){g.screen='roundResult';g.lastRoundWinner=kind==='win'?0:1;}
 else if(kind==='block'){a.blocking=true;a.guardBlend=1;}
 else if(kind==='launcher'){T.startAttack(a,'special');a.action.ageF=a.action.startup+1;a.action.age=a.action.ageF/60;d.launched=true;d.launchOwner=a.index;d.juggleHits=1;d.y=120;d.vy=700;}
 else if(kind==='juggle'){d.x=640;T.startAttack(d,'special');for(let i=0;i<d.action.startup+1;i++)T.updateAttack(d,1/60);for(let i=0;i<8;i++){T.updateMovement(a,1/60);g.simTime+=1/60;}if(!a.launched)throw Error('named fighter not launched: '+id);d.action=null;a.y=Math.min(a.y,70);}
 else if(kind==='ultimate'||kind==='ultimate-intro'){a.hp=a.maxHp*.2;T.startSuper(a);if(!a.superMove?.critical)throw Error('critical intro absent');for(let i=0;i<(kind==='ultimate-intro'?10:49);i++)T.simulationStep(1/60);g.hitstop=0;}
 else if(!['stance','idle'].includes(kind)){if(kind==='low'){a.crouch=true;a.crouchBlend=1;}const attack=kind==='jab'||kind==='low'?'light':['cross','hook'].includes(kind)?'heavy':kind==='knee'?'knee':kind==='uppercut'?'uppercut':kind==='throw'?'throw':'special';T.startAttack(a,attack,{ex:kind==='roundhouse'||kind==='roundhouse-chamber'});if(!a.action)throw Error('missing action '+kind);if(kind==='hook')a.action.hook=true;a.action.ageF=kind==='roundhouse-chamber'?Math.max(1,a.action.startup-2):a.action.startup+1;a.action.age=a.action.ageF/60;}
 g.hitstop=0;g.shake=0;g.zoom=1;g.banner='';g.bannerAt=0;g.fxTime=g.simTime;T.renderScreen(0);if(kind==='win'||kind==='lose'){T.drawWorld(0);T.drawMeters();}
 const rig=T.fighterPose(a);if(rig.rigVersion!==10)throw Error('not rig v10');return {id,kind,screen:g.screen,x:a.x,y:a.y,hp:a.hp,action:a.action?.kind,hook:!!a.action?.hook,launched:!!a.launched,down:!!a.down,critical:!!a.superMove?.critical,rigVersion:rig.rigVersion,hip:rig.spine[0],head:rig.head,feet:rig.feet,hands:rig.hands,rotation:rig.rotation};},{id,kind});}
async function capture(p,file,meta){await p.screenshot({path:file});captures.push({file,sourceHash,...meta});}
if(process.env.FTF_V10_PREVIEW){const p=await page(1024,576);for(const id of ['titan','ronin'])for(const kind of ['stance','walk','jab','cross','launcher','roundhouse-chamber','roundhouse','hurt','juggle','ko','ultimate-intro']){const meta=await pose(p,id,kind);await capture(p,`shots/${id}-${kind}-1024-v10fix.png`,meta);}await browser.close();assert.deepEqual(errors,[]);console.log('PASS preview captures');return;}
if(!process.env.FTF_V10_FILM_ONLY){for(const width of [1024,512,390]){const p=await page(width,Math.round(width*9/16));
 await p.evaluate(()=>{const T=fixture,g=T.game;g.fighters=[];g.screen='title';g.simTime=1.3;T.renderScreen(0);});
 const titlePose=await p.evaluate(()=>{const T=fixture,g=T.game;return ['titan','ronin'].map((id,i)=>{const f={id,index:i,x:i?1088:202,facing:i?-1:1,action:null,superMove:null,stun:0,y:0,moving:false,crouch:false,blocking:false,guardBlend:0,crouchBlend:0,down:0};const r=T.fighterPose(f);return {id,feet:r.feet,bodyY:r.bodyY,head:r.head,hands:r.hands};});});
 await capture(p,`shots/title-${width}-v10fix.png`,{width,screen:'title',titlePose});
 await p.evaluate(()=>{const T=fixture,g=T.game;g.screen='select';g.mode='training';T.renderScreen(0);});
 await capture(p,`shots/select-${width}-v10fix.png`,{width,screen:'select',titlePose});
 for(const id of ['titan','ronin'])for(const kind of [...poses,'roundhouse-chamber']){const meta=await pose(p,id,kind);await capture(p,`shots/${id}-${kind}-${width}-v10fix.png`,{width,...meta});}const meta=await pose(p,'titan','stance');await capture(p,`shots/arena-${width}-v10fix.png`,{width,...meta});await p.close();}
 for(const width of [390,512,1024]){const p=await page(width,Math.round(width*9/16),true);const meta=await pose(p,'titan','stance');await capture(p,`shots/touch-${width}-v10fix.png`,{width,touch:true,...meta});await p.close();}
 fs.writeFileSync('qa/v10fix-capture-results.json',JSON.stringify({sourceHash,errors,captures,poses,kind:'staged pose atlas rendered by actual v10fix rig; not human play'},null,2));
}
if(process.env.FTF_V10_STILLS_ONLY){await browser.close();assert.deepEqual(errors,[]);console.log('PASS',captures.length,'pose/arena/touch stills, 0 page errors');return;}
fs.mkdirSync(filmDir,{recursive:true});const p=await page(1280,720);await pose(p,'titan','stance');
await p.evaluate(()=>{const g=fixture.game;g.mode='local';g.timer=99;g.roundAnnounced=true;const [a,d]=g.fighters;a.x=480;d.x=660;a.hp=a.maxHp*.2;a.meter=3;d.hp=650;g.take={route:['light','heavy','special','light','light','heavy'],routeIndex:0,criticalStarted:false,criticalFinished:false,koAttack:false};});
const filmEvidence=[];const frames=900;
for(let frame=0;frame<frames;frame++){
 const data=await p.evaluate(({frame})=>{const T=fixture,g=T.game,a=g.fighters[0],d=g.fighters[1],take=g.take;
  if(g.screen==='fight'){
   if(take.routeIndex<take.route.length){const n=take.routeIndex,canPress=n===0||g.combo[0]>=n&&(!a.action||a.action.ageF>=a.action.startup+a.action.active);if(canPress&&T.startAttack(a,take.route[n]))take.routeIndex++;}
   if(frame>220&&take.routeIndex===take.route.length&&!take.criticalStarted&&!a.action&&!a.stun&&!d.launched&&!d.down){a.meter=3;T.startSuper(a);take.criticalStarted=!!a.superMove;take.criticalAt=frame;}
   if(take.criticalStarted&&!a.superMove)take.criticalFinished=true;
   if(take.criticalFinished&&frame>take.criticalAt+360&&!take.koAttack){a.meter=3;T.startSuper(a);take.koAttack=!!a.superMove;}
  }
  const raw=1/60;g.fxDelta=raw;g.fxTime=(g.fxTime??g.simTime)+raw;g.impact=Math.max(0,g.impact-raw);
  let remaining=raw;if(g.hitstop>0){const freeze=Math.min(g.hitstop,remaining);g.hitstop-=freeze;remaining-=freeze;}
  if(remaining>0){g.captureAccumulator=(g.captureAccumulator||0)+remaining*(g.screen==='fight'?g.timeScale:1);while(g.captureAccumulator>=raw){T.simulationStep(raw);g.captureAccumulator-=raw;}}
  // Keep transient combat callouts from covering the staged film take. This
  // does not pause the simulation or suppress hit effects in the actual fight.
  g.banner='';g.bannerAt=0;
  T.renderScreen(remaining*(g.screen==='fight'?g.timeScale:1));g.captureFrame=frame;
  return {png:document.getElementById('game').toDataURL('image/png').split(',')[1],state:{frame,simTime:g.simTime,screen:g.screen,combo:g.combo[0],routeIndex:take.routeIndex,launched:!!d.launched,down:!!d.down,hp:d.hp,aHp:a.hp,critical:!!a.superMove?.critical,criticalAge:a.superMove?.age||null,ko:g.fightEnded&&d.hp<=0,rigVersion:T.fighterPose(a).rigVersion}};
 },{frame});
 fs.writeFileSync(path.join(filmDir,String(frame).padStart(4,'0')+'.png'),Buffer.from(data.png,'base64'));filmEvidence.push(data.state);
 if(frame%180===0)console.log('film',frame,data.state);
}
await p.close();await browser.close();assert.deepEqual(errors,[]);assert(filmEvidence.some(f=>f.combo>=3),'film string');assert(filmEvidence.some(f=>f.launched),'film launcher/juggle');assert(filmEvidence.some(f=>f.critical),'film Critical Art');assert(filmEvidence.some(f=>f.ko),'film actual KO');
const result=spawnSync('ffmpeg',['-y','-framerate','60','-i',filmDir+'/%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','shots/fight-v10fix.mp4','-loglevel','error'],{encoding:'utf8',timeout:180000});assert.equal(result.status,0,result.stderr);
for(const [name,frame]of [['string',filmEvidence.find(f=>f.combo>=3).frame],['juggle',filmEvidence.find(f=>f.launched).frame],['critical',filmEvidence.find(f=>f.criticalAge>.70).frame],['ko',filmEvidence.find(f=>f.ko).frame]])fs.copyFileSync(path.join(filmDir,String(frame).padStart(4,'0')+'.png'),`shots/fight-${name}-v10fix.png`);
fs.writeFileSync('qa/v10fix-film-results.json',JSON.stringify({sourceHash,errors,frames,renderSize:[1280,720],fps:60,clock:'one fixed 1/60s output step, actual hitstop and timescale; canvas render-surface readback',staging:'local two-player simulation; P1 initially 20% HP, P2 initially 650 HP, meter replenished before critical; actual combat functions apply all damage and KO; no real-time human-play or audio claim',filmEvidence},null,2));
console.log('PASS',frames,'render-surface frames; string + launch/juggle + Critical Art + fatal damage/KO; 0 page errors');
})().catch(e=>{console.error(e);process.exit(1)});
