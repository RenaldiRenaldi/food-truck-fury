/* Development QA only: tests instrument a served copy, never the shipped file.
   Run: node qa/browser-check.cjs (local server on port 8765). Set PLAYWRIGHT_PATH
   and CHROME_PATH when the host tools live elsewhere. No npm/build is needed. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
const chrome=process.env.CHROME_PATH||'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome';
const results={date:new Date().toISOString(),checks:[],errors:[],staging:'Fixture tests explicitly expose internals in a network-intercepted test copy only. Timing run and first-input checks use untouched source.'};
function check(name,detail){results.checks.push({name,detail});console.log('PASS',name,JSON.stringify(detail||''));}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:chrome,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1024,height:576}});
 page.on('pageerror',e=>results.errors.push(e.message));
 let start=Date.now();await page.goto('http://127.0.0.1:8765');await page.waitForFunction(()=>window.__ftf);let boot=Date.now()-start;
 await page.screenshot({path:'shots/title-1024.png'});assert(boot<10000);check('cold local boot to ready',boot+'ms');
 await page.keyboard.press('Enter');await page.waitForTimeout(60);await page.screenshot({path:'shots/select-1024.png'});await page.keyboard.press('Enter');await page.waitForTimeout(1600);
 let s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.screen,'fight');assert(s.timer<60&&s.timer>55);check('real menu path and timer',s.timer);
 const x=s.fighters[0].x;await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');s=await page.evaluate(()=>__ftf.snapshot());assert(s.fighters[0].x>x);check('real movement changes fighter position',s.fighters[0].x-x);
 await page.screenshot({path:'shots/arena-1024.png'});
 await page.keyboard.press('Escape');const timer=(await page.evaluate(()=>__ftf.snapshot())).timer;await page.waitForTimeout(250);assert.equal((await page.evaluate(()=>__ftf.snapshot())).timer,timer);await page.keyboard.press('Escape');check('pause freezes timer');
 // Exercise an isolated training dummy through the same keyboard path.
 await page.reload();await page.keyboard.press('t');await page.waitForTimeout(50);await page.keyboard.press('Enter');await page.waitForTimeout(50);await page.keyboard.press('Enter');await page.waitForTimeout(1200);
 s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.mode,'training');assert.equal(s.screen,'fight');const coins=s.coins;
 await page.keyboard.down('d');await page.waitForFunction(()=>{const f=__ftf.snapshot().fighters;return Math.abs(f[0].x-f[1].x)<=210;},null,{timeout:10000});await page.keyboard.up('d');await page.keyboard.press('l');await page.waitForTimeout(950);
 s=await page.evaluate(()=>__ftf.snapshot());assert(s.fighters[1].hp<950);assert.equal(s.coins,coins);check('real left launcher contact + training no rewards',s.fighters[1].hp);
 await page.keyboard.press('u');await page.waitForTimeout(400);await page.screenshot({path:'shots/titan-ultimate-1024.png'});await page.waitForFunction(()=>__ftf.snapshot().currentSuper===null,{},{timeout:15000});assert.equal((await page.evaluate(()=>__ftf.snapshot())).currentSuper,null);check('Titan ultimate finishes through real U');
 // Controlled combat fixtures use a test-only intercepted copy of this exact source.
 const source=fs.readFileSync('game.js','utf8');
 await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:source.replace("  renderScreen(0);requestAnimationFrame(frame);","  window.testFixture={game,store,Audio,startMatch,beginRound,endRound,startAttack,startSuper,resolveHit,simulationStep};\n  renderScreen(0);requestAnimationFrame(frame);")}));
 await page.reload();
 await page.evaluate(()=>{const t=testFixture;t.game.mode='training';t.game.selected='ronin';t.game.opponent='titan';t.startMatch();t.game.roundStart=0;t.game.fighters[0].x=510;t.game.fighters[1].x=650;});
 await page.waitForTimeout(50);await page.keyboard.press('u');await page.waitForTimeout(550);await page.screenshot({path:'shots/ronin-ultimate-1024.png'});await page.waitForFunction(()=>__ftf.snapshot().currentSuper===null,{},{timeout:20000});
 s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.currentSuper,null);assert(s.fighters[1].hp<1100);check('Ronin ultimate hits and finishes',s.fighters[1].hp);
 // Win, loss, best of three, exact reward arithmetic and no double payout.
 await page.evaluate(()=>{const t=testFixture;t.store.coins=0;t.game.mode='arcade';t.game.selected='titan';t.game.opponent='ronin';t.startMatch();t.game.roundPerfect=[false,false];t.endRound(0);t.endRound(0);});
 s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.coins,20);assert.deepEqual(s.wins,[1,0]);check('round reward + no double payment',s.coins);
 await page.waitForTimeout(30);await page.keyboard.press('Enter');s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.round,2);assert.equal(s.screen,'fight');assert.equal(Math.ceil(s.timer),60);check('real Next Round keyboard resets round and timer',s.round);
 await page.evaluate(()=>{testFixture.game.roundPerfect=[false,false];testFixture.endRound(0);});s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.coins,90);assert.deepEqual(s.wins,[2,0]);check('best of three match win +50',s.coins);
 await page.evaluate(()=>{testFixture.startMatch();testFixture.endRound(1);testFixture.game.round++;testFixture.beginRound();testFixture.endRound(1);});s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.coins,100);check('loss only pays +10, CPU wins give player no round rewards',s.coins);
 await page.evaluate(()=>{let t=testFixture;t.startMatch();t.game.roundStart=0;t.game.timer=.01;t.game.fighters[0].hp=100;t.game.fighters[1].hp=200;t.simulationStep(1/60);});s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.screen,'roundResult');assert.equal(s.wins[1],1);check('timer expiry resolves winner');
 // Damage / unblockability / EX / scaling fixtures.
 const hits=await page.evaluate(()=>{const t=testFixture;t.game.mode='training';t.startMatch();const [a,b]=t.game.fighters;b.blocking=true;t.resolveHit(a,b,12,'heavy',false,13,350,null);const blocked=b.hp;t.resolveHit(a,b,6,'throw',true,10,250,null);const thrown=b.hp;return {blocked,thrown};});assert.equal(hits.blocked,950);assert.equal(hits.thrown,902);check('block and unblockable throw',hits);
 await page.evaluate(()=>{const t=testFixture;const a=t.game.fighters[0];a.meter=3;a.stun=0;a.action=null;t.startAttack(a,'special',{dir:'neutral',ex:true});});s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.fighters[0].meter,2);check('EX spends one bar');
 // Earn enough via round/fight rewards, then purchase through the real shop button.
 await page.evaluate(()=>{const t=testFixture;t.store.coins=0;t.store.owned=[];t.store.equipped={titan:'base',ronin:'base'};t.game.mode='arcade';for(let i=0;i<6;i++){t.startMatch();t.game.roundPerfect=[false,false];t.endRound(0);t.game.round++;t.beginRound();t.game.roundPerfect=[false,false];t.endRound(0);}t.game.screen='title';t.game.fighters=[];});
 s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.coins,540);await page.waitForTimeout(60);await page.mouse.click(794,544);await page.waitForTimeout(100);assert.equal((await page.evaluate(()=>__ftf.snapshot())).screen,'shop');await page.screenshot({path:'shots/shop-before-1024.png'});await page.mouse.click(650,385);await page.waitForTimeout(100);
 s=await page.evaluate(()=>__ftf.snapshot());assert.equal(s.coins,40);const persisted=await page.evaluate(()=>({owned:JSON.parse(localStorage.ftf_owned),equipped:JSON.parse(localStorage.ftf_equipped)}));assert(persisted.owned.includes('titan-gold'));assert.equal(persisted.equipped.titan,'titan-gold');await page.screenshot({path:'shots/shop-purchased-1024.png'});check('purchase with gameplay rewards deducts 500 and equips',persisted);
 await page.reload();assert.equal((await page.evaluate(()=>__ftf.snapshot())).coins,40);check('storage survives reload');
 await page.keyboard.press('Enter');await page.waitForTimeout(40);await page.keyboard.press('Enter');await page.waitForTimeout(1200);await page.screenshot({path:'shots/skin-equipped-1024.png'});
 await page.setViewportSize({width:512,height:288});await page.screenshot({path:'shots/arena-512.png'});
 check('requested arena screenshots', ['shots/arena-1024.png','shots/arena-512.png']);
 const touch=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const tp=await touch.newPage();tp.on('pageerror',e=>results.errors.push(e.message));await tp.goto('http://127.0.0.1:8765');await tp.keyboard.press('Enter');await tp.waitForTimeout(50);await tp.keyboard.press('Enter');await tp.waitForTimeout(1200);const touchVisible=await tp.locator('#touch-controls').isVisible();assert(touchVisible);await tp.locator('#touch-actions [data-action="light"]').tap();await tp.waitForTimeout(80);s=await tp.evaluate(()=>__ftf.snapshot());assert(s.soundEvents.some(e=>e.cue==='light'));await tp.screenshot({path:'shots/touch-844.png'});await tp.setViewportSize({width:390,height:844});await tp.waitForTimeout(150);assert(await tp.locator('#rotate').isVisible());check('emulated touch light press and portrait rotation overlay');
 assert.equal(results.errors.length,0);check('zero page errors');
 fs.writeFileSync('qa/results.json',JSON.stringify(results,null,2));await browser.close();
})().catch(e=>{results.failure=e.stack;fs.writeFileSync('qa/results.json',JSON.stringify(results,null,2));console.error(e);process.exit(1);});
