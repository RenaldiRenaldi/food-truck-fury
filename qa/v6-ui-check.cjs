const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1024,height:576}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const click=async(x,y)=>{await page.mouse.click(x*.8,y*.8);await page.waitForTimeout(100);};
 await page.goto('http://127.0.0.1:8765');await page.waitForTimeout(300);
 for(const [id,index] of [['en',0],['id',1],['es',2],['pt',3],['ja',4],['zh',5]]){
   await page.evaluate(id=>{localStorage.setItem('ftf_settings',JSON.stringify({language:id,muted:false}));},id);await page.reload();await page.waitForTimeout(250);
   if(id==='en')await click(743,549);
   if(id==='en'){
    assert.equal(await page.evaluate(()=>__ftf.snapshot().screen),'settings');
    await click(220+168*index,218);assert.equal(await page.evaluate(()=>FTFI18n.language),id);assert.equal(JSON.parse(await page.evaluate(()=>localStorage.ftf_settings)).language,id);
    await page.keyboard.press('Escape');await page.waitForTimeout(100);
   }
   await page.screenshot({path:`shots/lang-${id}-1024.png`});
   const language=await page.evaluate(()=>FTFI18n.language);assert.equal(language,id);
   if(id==='en'||id==='es'){await page.setViewportSize({width:512,height:288});await page.waitForTimeout(150);await page.screenshot({path:`shots/lang-${id}-512.png`});await page.setViewportSize({width:1024,height:576});await page.waitForTimeout(100);}
 }
 // English title: visible speaker control changes and its saved state survives a reload.
 await page.evaluate(()=>localStorage.setItem('ftf_settings',JSON.stringify({language:'en',muted:false})));await page.reload();await page.waitForTimeout(250);
 assert.equal(await page.evaluate(()=>__ftf.snapshot().muted),false);await page.screenshot({path:'shots/sound-on-title-1024.png'});
 await click(100,48);assert.equal(await page.evaluate(()=>__ftf.snapshot().muted),true);await page.screenshot({path:'shots/sound-off-title-1024.png'});
 await page.reload();await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>__ftf.snapshot().muted),true);
 // Title mute responds through the canvas keyboard menu path too.
 await click(1190,300);for(let i=0;i<9;i++)await page.keyboard.press('Tab');await page.keyboard.press('Enter');await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>__ftf.snapshot().muted),false);
 await click(640,347);await page.waitForTimeout(150);await page.keyboard.press('Enter');await page.waitForTimeout(1650);assert.equal(await page.evaluate(()=>__ftf.snapshot().screen),'fight');
 await page.screenshot({path:'shots/sound-on-arena-1024.png'});await click(150,182);assert.equal(await page.evaluate(()=>__ftf.snapshot().muted),true);await page.screenshot({path:'shots/sound-off-arena-1024.png'});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.ftf_settings).muted),true);
 // Touch device can toggle the title control before starting a match.
 const touch=await browser.newPage({viewport:{width:1024,height:576},hasTouch:true,isMobile:true});await touch.goto('http://127.0.0.1:8765');await touch.waitForTimeout(250);await touch.locator('#game').tap({position:{x:100,y:48}});await touch.waitForTimeout(120);assert.equal(await touch.evaluate(()=>__ftf.snapshot().muted),true);await touch.close();
 assert.deepEqual(errors,[]);const result={languages:['en','id','es','pt','ja','zh'],settingsSelection:true,localeStorageSelection:true,titleMutePointer:true,titleMuteKeyboard:true,titleMuteTouch:true,mutePersistsReload:true,arenaMutePointer:true,errors};fs.writeFileSync('qa/v6-ui-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
