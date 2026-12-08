// Deterministic combat probes use the real functions; real event checks below use the shipped keyboard path.
const fs=require('fs'),assert=require('assert/strict'),{chromium}=require('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1024,height:576}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 let source=fs.readFileSync('game.js','utf8');if(process.env.FTF_NEGATIVE_TIMING)source=source.replace('startup:3,active:2,recovery:', 'startup:1,active:2,recovery:');
 await p.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('  renderScreen(0);requestAnimationFrame(frame);','  window.fixture={game,settings,startMatch,beginRound,simulationStep,startAttack,resolveHit,attackData,updateAttack,updateMovement,renderScreen,runAI,dash,jump};renderScreen(0);')}));
 await p.goto('http://127.0.0.1:8765');
 const results=await p.evaluate(()=>{
  const T=fixture,g=T.game,rows=[];
  function check(ok,label,data){if(!ok)throw Error(label+' '+JSON.stringify(data));rows.push({label,...data});}
  function reset(id='titan'){g.mode='local';g.selected=id;g.opponent=id==='titan'?'ronin':'titan';T.startMatch();g.roundStart=0;g.hitstop=0;g.shake=0;g.banner='';g.fighters[0].x=500;g.fighters[1].x=675;g.fighters.forEach(f=>f.meter=3);return g.fighters;}
  for(const id of ['titan','ronin']){
   let [a,d]=reset(id),jab=T.attackData(a,'light'),cross=T.attackData(a,'heavy');
   check(jab.startup+jab.active+jab.recovery>=10&&jab.startup+jab.active+jab.recovery<=12,'jab frame target '+id,{frames:jab.startup+jab.active+jab.recovery});
   check(cross.startup+cross.active+cross.recovery>=14&&cross.startup+cross.active+cross.recovery<=16,'cross frame target '+id,{frames:cross.startup+cross.active+cross.recovery});
   for(const [kind,ex,min,max] of [['special',false,22,26],['special',true,20,24]]){const m=T.attackData(a,kind,ex),frames=m.startup+m.active+m.recovery;check(frames>=min&&frames<=max,'2D kick timing '+id,{ex,frames});check(m.hitstop>=6&&m.hitstop<=8,'heavy stop '+id,{frames:m.hitstop});}
   a.crouch=true;let low=T.attackData(a,'light');check(low.startup+low.active+low.recovery>=14&&low.startup+low.active+low.recovery<=16,'low timing '+id,{});a.crouch=false;
   for(const level of ['high','mid','low'])for(const crouch of [false,true])for(const guard of [false,true]){
    [a,d]=reset(id);d.crouch=crouch;d.blocking=guard;const hp=d.hp;T.startAttack(a,level==='mid'?'heavy':'light');const m=a.action;m.level=level;m.ageF=m.startup;T.resolveHit(a,d,m.damage,m.kind,false,m.hitstop,m.knockback,m);
    const duck=level==='high'&&crouch,block=guard&&(level==='low'?crouch:!crouch);
    check((d.hp===hp)===(duck||block),'hit level '+id,{level,crouch,guard,damage:hp-d.hp});
   }
   [a,d]=reset(id);a.crouch=true;T.startAttack(a,'light');check(a.action.low&&a.action.limb===3,'crouch + 1 low kick '+id,{});
   [a,d]=reset(id);T.startAttack(a,'light');T.startAttack(a,'heavy');for(let i=0;i<8;i++)T.updateAttack(a,1/60);check(a.action?.kind==='heavy','buffer 1,2 '+id,{kind:a.action?.kind});
   [a,d]=reset(id);d.blocking=true;T.startAttack(a,'heavy');for(let i=0;i<9;i++)T.updateAttack(a,1/60);check(a.action?.blocked&&a.action.recovery===cross.recovery+18,'blocked heavy unsafe '+id,{recovery:a.action?.recovery});
   d.stun=0;g.mode='vs';g.difficulty='normal';T.runAI(d,a,1/60);check(d.action?.kind==='light','AI jab punish '+id,{});g.mode='local';
   T.resolveHit(d,a,3,'light',false,3,150,d.action);check(g.banner==='PUNISH COUNTER!','punish banner '+id,{});
   [a,d]=reset(id);T.startAttack(a,'special');for(let i=0;i<14;i++)T.updateAttack(a,1/60);
   check(d.launched&&d.vy>0,'launcher immediate '+id,{vy:d.vy,hitstop:g.hitstop});check(g.hitstop>=6/60&&g.hitstop<=8/60,'launcher hitstop '+id,{frames:g.hitstop*60});
   a.action=null;T.startAttack(a,'light');check(a.action.startup+a.action.active+a.action.recovery>=10&&a.action.startup+a.action.active+a.action.recovery<=12,'juggle hit timing '+id,{});a.action=null;
   let seconds=0,peak=0;while(d.launched&&seconds<2){T.updateMovement(d,1/60);g.simTime+=1/60;peak=Math.max(peak,d.y);seconds+=1/60;}
   check(seconds>=.5&&seconds<=.75,'base launch float '+id,{seconds,peak});check(d.down>=.29&&g.combo[0]===0,'landing ends combo + down '+id,{});
   // Published routes: hit-confirm at last active frame, then real cancel/recovery frames. No direct resolveHit here.
   for(const route of [id==='titan'?['light','heavy','special','light','light','heavy']:['light','light','heavy','special','ex']]){
    [a,d]=reset(id);let count=0;const log=[];
    for(const name of route){const wanted=count+1;T.startAttack(a,name==='ex'?'special':name,{ex:name==='ex'});let limit=0;while(g.combo[0]<wanted&&limit++<80){T.simulationStep(1/60);}
     check(g.combo[0]>=wanted,'route hit '+id,{name,wanted,combo:g.combo[0],y:d.y,dx:d.x-a.x});
     log.push({name,hit:g.combo[0],y:d.y,vy:d.vy});count++;
     // Advance through active so the next press can enter the timing window.
     while(a.action&&a.action.ageF<a.action.startup+a.action.active)T.simulationStep(1/60);
    }
    if(count>=6)check(d.escapeUntil>g.simTime,'hit six escape '+id,{until:d.escapeUntil-g.simTime});rows.push({label:'published route '+id,log});
   }
   [a,d]=reset(id);T.startAttack(a,'light');T.resolveHit(a,d,3,'light',false,3,150,a.action);check(g.hitstop===3/60,'jab hitstop '+id,{frames:g.hitstop*60});check(g.shake===0,'jab no camera shake '+id,{});check(g.particles.some(p=>p.shape==='star'&&p.maxLife>=6/60&&p.maxLife<=10/60),'contact star 6-10f '+id,{});
  }
  reset();T.renderScreen(0);return rows;
 });
 // Real keyboard path and double tap direction; P2 low and stand guard parity.
 await p.evaluate(()=>{fixture.beginRound();fixture.game.roundStart=0;fixture.game.fighters[0].x=500;fixture.game.fighters[1].x=680;});
 await p.keyboard.down('ArrowDown');await p.keyboard.press('Numpad1');assert(await p.evaluate(()=>fixture.game.fighters[1].action.low));await p.keyboard.up('ArrowDown');
 await p.evaluate(()=>{fixture.beginRound();fixture.game.roundStart=0;fixture.game.fighters[0].x=500;fixture.game.fighters[1].x=680;fixture.startAttack(fixture.game.fighters[0],'heavy');});await p.keyboard.down('ArrowRight');await p.evaluate(()=>fixture.updateMovement(fixture.game.fighters[1],1/60));assert(await p.evaluate(()=>fixture.game.fighters[1].blocking&&!fixture.game.fighters[1].crouch));await p.keyboard.up('ArrowRight');await p.evaluate(()=>fixture.updateMovement(fixture.game.fighters[1],1/60));assert.equal(await p.evaluate(()=>fixture.game.fighters[1].blocking),false,'P2 back guard releases');
 await p.evaluate(()=>{fixture.beginRound();fixture.game.roundStart=0;});
 await p.keyboard.down('s');await p.keyboard.press('j');assert(await p.evaluate(()=>fixture.game.fighters[0].action.low));await p.keyboard.up('s');
 await p.evaluate(()=>{fixture.beginRound();fixture.game.roundStart=0;});await p.keyboard.press('d');await p.keyboard.press('d');assert.equal(await p.evaluate(()=>fixture.game.fighters[0].action.direction),1);
 await p.evaluate(()=>{fixture.beginRound();fixture.game.roundStart=0;});await p.keyboard.press('a');await p.keyboard.press('a');assert.equal(await p.evaluate(()=>fixture.game.fighters[0].action.direction),-1);
 assert.deepEqual(errors,[]);fs.writeFileSync('qa/v8-tekken-results.json',JSON.stringify({results,errors},null,2));console.log('PASS',results.length,'combat checks; keyboard low / dash / backdash; 0 page errors');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
