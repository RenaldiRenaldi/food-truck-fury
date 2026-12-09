const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=user-gesture-required']}),rows=[],errors=[];
 try {
 for(const [width,height,touch] of [[1024,576,false],[512,288,false],[390,219,false],[844,390,true]]){
  const context=await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});const p=await context.newPage(),failed=[];
  p.on('pageerror',e=>errors.push({width,message:e.message}));p.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
  const cdp=await context.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.clearBrowserCache');
  const loaded=[];p.on('response',async r=>{if(new URL(r.url()).pathname==='/game.js')loaded.push(hash(await r.body()));});
  const started=Date.now();await p.goto('http://127.0.0.1:8765',{waitUntil:'networkidle'});assert.equal(await p.evaluate(()=>__ftf.snapshot().screen),'title');
  await p.keyboard.press('t');await p.waitForTimeout(100);await p.keyboard.press('Enter');await p.waitForTimeout(100);const playAt=Date.now();await p.keyboard.press('Enter');await p.waitForTimeout(1200);
  const before=await p.evaluate(()=>__ftf.snapshot());assert.equal(before.screen,'fight');assert(before.fighters.every(f=>f.hp>0));assert.equal(before.mode,'training');
  await p.screenshot({path:`shots/live-${width}-v10fix.png`});
  await p.keyboard.down('d');await p.waitForTimeout(400);await p.keyboard.up('d');await p.keyboard.press('j');await p.waitForTimeout(150);
  const after=await p.evaluate(()=>__ftf.snapshot());assert(after.fighters[0].x>before.fighters[0].x+20,'real movement');assert(after.soundEvents.some(e=>e.cue==='light'),'real jab cue');assert(after.frameNumber>before.frameNumber,'engine rendered frames');
  if(touch){await p.locator('#touch-actions [data-action="heavy"]').tap();await p.waitForTimeout(100);assert((await p.evaluate(()=>__ftf.snapshot())).soundEvents.some(e=>e.cue==='heavy'));}
  assert.deepEqual(failed,[]);assert.equal(loaded.length,1);assert.equal(loaded[0],hash(fs.readFileSync('game.js')),'served source hash matches current disk');
  rows.push({width,height,touch,screen:after.screen,mode:after.mode,sourceHash:loaded[0],coldToFightMs:playAt-started+1200,playToCaptureMs:1200,xBefore:before.fighters[0].x,xAfter:after.fighters[0].x,gameFrames:after.frameNumber-before.frameNumber,failedRequests:failed});await context.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync('qa/v10fix-live-results.json',JSON.stringify({kind:'cold unmodified production source, real menu and inputs; viewport smoke, not a physical phone test',rows,errors},null,2));console.log('PASS cold real-menu + actual movement/jab at 1024/512/390/844; 0 page errors; served hashes match disk');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
