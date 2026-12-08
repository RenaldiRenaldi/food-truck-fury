// Extra visual evidence uses an intercepted copy only for fixed pose/skin fixtures.
// Required title/arena captures use v4-captures.cjs on the untouched served game.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1024,height:576}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const snap=async(name)=>{for(const w of [1024,512]){await p.setViewportSize({width:w,height:w*9/16});await p.screenshot({path:`shots/${name}-${w}-v4.png`});}await p.setViewportSize({width:1024,height:576});};
 await p.goto('http://127.0.0.1:8765');await p.keyboard.press('Enter');await p.waitForTimeout(180);await snap('select');
 await p.keyboard.press('Escape');await p.keyboard.press('s');await p.waitForTimeout(180);await snap('shop-titan');await p.mouse.click(635,158);await snap('shop-ronin');
 const src=fs.readFileSync('game.js','utf8');await p.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace('drawMeters();drawRoundResult();','drawMeters();if(!window.poseOnly)drawRoundResult();').replace('  renderScreen(0);requestAnimationFrame(frame);','  window.visualFixture={game,Crowd,Audio,store};\n  renderScreen(0);requestAnimationFrame(frame);')}));
 await p.reload();await p.keyboard.press('t');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(1700);
 // Static fixture for expressive poses, not a substitute for real-input suite.
 await p.evaluate(()=>{for(const f of visualFixture.game.fighters)f.action={kind:'heavy',age:.26,ageF:15,startup:999,active:1};visualFixture.game.hitstop=999;visualFixture.game.screen='fight';});await snap('attack');
 await p.evaluate(()=>{const {game:g,store:s}=visualFixture;g.hitstop=0;for(const f of g.fighters)f.action=null;s.equipped={titan:'titan-gold',ronin:'ronin-neon'};g.screen='fight';});await snap('skins');
 await p.evaluate(()=>{const {game:g,store:s}=visualFixture;s.equipped={titan:'base',ronin:'base'};g.screen='roundResult';g.lastRoundWinner=0;g.wins=[2,0];});await snap('result-titan-win');await p.evaluate(()=>{visualFixture.game.screen='roundResult';window.poseOnly=true;});await snap('pose-titan-win');await p.evaluate(()=>window.poseOnly=false);
 await p.evaluate(()=>{visualFixture.game.lastRoundWinner=1;visualFixture.game.wins=[0,2];});await snap('result-ronin-win');await p.evaluate(()=>window.poseOnly=true);await snap('pose-ronin-win');await p.evaluate(()=>window.poseOnly=false);
 await p.evaluate(()=>{const g=visualFixture.game;g.screen='fight';g.mode='training';});
 await p.waitForTimeout(100);await p.screenshot({path:'shots/crowd-idle-a-1024-v4.png'});await p.waitForTimeout(220);await p.screenshot({path:'shots/crowd-idle-b-1024-v4.png'});
 await p.evaluate(()=>visualFixture.Crowd.react('super'));await p.waitForTimeout(160);await snap('crowd-super');
 await p.evaluate(()=>visualFixture.Crowd.react('punish'));await p.waitForTimeout(150);await snap('crowd-punish');
 await p.evaluate(()=>visualFixture.Crowd.react('ko'));await p.waitForTimeout(180);await snap('crowd-ko');
 assert.equal(errors.length,0);await b.close();console.log('PASS select/shop/skins/attack/win/loss/crowd fixture captures; no page errors');
})().catch(e=>{console.error(e);process.exit(1)});
