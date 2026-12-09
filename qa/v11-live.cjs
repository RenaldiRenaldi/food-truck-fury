const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const {chromium}=require('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{const b=await chromium.launch({headless:true,executablePath:'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.FTF_DIRECT?['--no-proxy-server']:[])]}),errors=[],rows=[];
// Conditions are checked on rendered browser frames; no sleeps or timeout waits.
const frames=(p,n)=>p.evaluate(n=>new Promise(resolve=>{let i=0;function tick(){if(++i>=n)resolve(__ftf.snapshot());else requestAnimationFrame(tick);}requestAnimationFrame(tick);}),n);
const screen=async(p,wanted)=>{for(let n=0;n<300;n++){const s=await frames(p,1);if(s.screen===wanted)return s;}throw Error('screen never reached '+wanted);};
try{for(const [width,height,touch] of [[1024,576,false],[512,288,false],[844,390,true],[720,1600,true]]){
const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch}),failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>failed.push(r.url()));
await p.goto(process.env.FTF_URL||'http://127.0.0.1:8765');assert.equal((await screen(p,'title')).screen,'title');
const response=await p.request.get(new URL('game.js',process.env.FTF_URL||'http://127.0.0.1:8765').href);assert.equal(hash(await response.body()),hash(fs.readFileSync('game.js')));
await p.screenshot({path:`shots/live-title-${width}x${height}-v11.png`});
if(height>width){rows.push({width,height,touch,portraitLayout:true,sourceHash:hash(await response.body())});await p.close();continue;}
await p.keyboard.press('t');await screen(p,'select');await p.keyboard.press('Enter');await frames(p,4);await p.keyboard.press('Enter');await screen(p,'fight');await frames(p,100);
const before=await p.evaluate(()=>__ftf.snapshot());assert.equal(before.mode,'training');assert(before.fighters.every(f=>f.hp>0));
await p.screenshot({path:`shots/live-guard-${width}x${height}-v11.png`});
await p.keyboard.down('d');const moved=await frames(p,24);await p.keyboard.up('d');assert(moved.fighters[0].x>before.fighters[0].x+20);
// Move into range through the real keyboard path, then observe damage.
await p.keyboard.down('d');for(let i=0;i<100;i++){const s=await frames(p,1);if(s.fighters[1].x-s.fighters[0].x<175)break;}await p.keyboard.up('d');
const hp=(await p.evaluate(()=>__ftf.snapshot())).fighters[1].hp;await p.keyboard.press('j');await frames(p,25);const hit=await p.evaluate(()=>__ftf.snapshot());assert(hit.fighters[1].hp<hp,'keyboard jab must deal damage');
let touchDamage=null;if(touch){const hp2=hit.fighters[1].hp;await p.locator('#touch-actions [data-action="heavy"]').tap();await frames(p,35);const h=await p.evaluate(()=>__ftf.snapshot());assert(h.soundEvents.some(e=>e.cue==='heavy'));assert(h.fighters[1].hp<hp2,'touch cross deals damage');touchDamage=hp2-h.fighters[1].hp;}
await p.screenshot({path:`shots/live-play-${width}x${height}-v11.png`});assert.deepEqual(failed,[]);rows.push({width,height,touch,sourceHash:hash(await response.body()),screen:hit.screen,mode:hit.mode,xBefore:before.fighters[0].x,xAfter:moved.fighters[0].x,jabDamage:hp-hit.fighters[1].hp,touchDamage,failedRequests:failed});await p.close();}
assert.deepEqual(errors,[]);fs.writeFileSync(process.env.FTF_URL?'qa/v11-pages-live-results.json':'qa/v11-live-results.json',JSON.stringify({kind:'unmodified production source; real menu, keyboard and touch events; phone sizes emulated on desktop Chromium',rows,errors},null,2));console.log('PASS production live keyboard/touch, hashes, 0 page errors',JSON.stringify(rows));}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
