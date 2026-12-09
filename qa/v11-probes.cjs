// Real solved chains at the renderer boundary; fixture never ships in game.js.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright');
(async()=>{const b=await chromium.launch({headless:true,executablePath:'/home/hatch/.cache/ms-playwright/chromium-1169/chrome-linux/chrome',args:['--no-sandbox','--disable-dev-shm-usage']}),p=await b.newPage({viewport:{width:1024,height:576}}),errors=[];
try{p.on('pageerror',e=>errors.push(e.message));let source=fs.readFileSync('game.js','utf8');
const marker='const pose=fighterPose(f),a=f.action,kind=';assert(source.includes(marker),'renderer probe marker exists');
source=source.replace(marker,'const pose=fighterPose(f);(window.__renderedRig??=[]).push(pose);const a=f.action,kind=');
const tail='  renderScreen(0);requestAnimationFrame(frame);';assert(source.includes(tail));source=source.replace(tail,'  window.fixture={game,startMatch,startAttack,startSuper,simulationStep,renderScreen,fighterPose,dash};renderScreen(0);');
await p.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source}));await p.goto('http://127.0.0.1:8765');
const result=await p.evaluate(negative=>{const T=fixture,g=T.game,rows=[],stats={poses:0,bones:0,minKneeFlex:180,maxKneeFlex:0,renderedFrames:0};
const check=(ok,label,data={})=>{if(!ok)throw Error(label+' '+JSON.stringify(data));rows.push({label,...data});};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function flex(c){const u=[c[0][0]-c[1][0],c[0][1]-c[1][1]],v=[c[2][0]-c[1][0],c[2][1]-c[1][1]];return 180-Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))))*180/Math.PI;}
function pole(c){const e=[c[2][0]-c[0][0],c[2][1]-c[0][1]],k=[c[1][0]-c[0][0],c[1][1]-c[0][1]];return e[0]*k[1]-e[1]*k[0];}
function reset(id){g.mode='local';g.selected=id;g.opponent=id==='titan'?'ronin':'titan';T.startMatch();g.roundStart=0;g.simTime=4;g.hitstop=0;g.shake=0;g.banner='';g.bannerAt=0;const [a,d]=g.fighters;a.x=480;d.x=655;a.meter=3;d.meter=3;return a;}
function validate(p,label){check(p.rigVersion===11,label+' version');check(p.legs.length===2&&p.arms.length===2&&p.spine.length===4,label+' topology');for(const [part,chains,lens]of [['leg',p.legs,[86,85]],['arm',p.arms,[53,49]]])for(const c of chains){check(c.flat().every(Number.isFinite),label+' finite '+part);for(let i=0;i<2;i++)check(Math.abs(dist(c[i],c[i+1])-lens[i])<1e-5,label+' fixed bone '+part);stats.bones+=2;if(part==='leg'){const f=flex(c);stats.minKneeFlex=Math.min(stats.minKneeFlex,f);stats.maxKneeFlex=Math.max(stats.maxKneeFlex,f);check(f>=20&&f<=171,label+' bent natural knee',{flex:f});check((label.includes('KO')?pole(c)>1:pole(c)<-1),label+' anatomical knee pole',{pole:pole(c)});}}stats.poses++;}
if(negative){const a=reset('titan'),r=T.fighterPose(a),c=r.legs[0];c[1]=[(c[0][0]+c[2][0])/2,(c[0][1]+c[2][1])/2];try{validate(r,'deliberate straight knee');}catch(e){throw Error('V11 planted straight knee rejected: '+e.message);}throw Error('negative control failed to detect planted straight knee');}
for(const id of ['titan','ronin'])for(const facing of [-1,1]){
let a=reset(id);a.facing=facing;let stance=T.fighterPose(a);validate(stance,id+' stance');check(stance.hipYaw*stance.chestYaw<0,id+' counter rotated stance');check(Math.abs(stance.chestYaw)>.25,id+' three quarter chest');check(Math.abs(stance.feet[0][0]-stance.feet[1][0])>30,id+' staggered support',{feet:stance.feet,hips:stance.hips});
for(let i=0;i<2;i++)check(Math.abs(stance.feet[i][1]+8)<.001,id+' idle foot planted '+i);
for(let i=0;i<2;i++)check(dist(stance.arms[i][2],stance.head)<95&&stance.arms[i][2][1]<stance.spine[2][1]+12,id+' active guard '+i);
const idle=[];for(let n=0;n<25;n++){g.simTime=4+n*.1;idle.push(T.fighterPose(a));}check(Math.max(...idle.map(p=>p.spine[0][1]))-Math.min(...idle.map(p=>p.spine[0][1]))>2,id+' idle breath pelvis');check(dist(idle[0].hands[0],idle[6].hands[0])>1,id+' guard breathing');
a.moving=true;const gait=[];g.simTime=4;for(let n=0;n<32;n++){a.walkPhase=n*Math.PI/16;gait.push(T.fighterPose(a));}check(Math.max(...gait.map(p=>p.spine[0][1]))-Math.min(...gait.map(p=>p.spine[0][1]))>6,id+' walk bob');check(gait.some(p=>p.feet[0][1]<-18)&&gait.some(p=>p.feet[1][1]<-18),id+' alternate feet lift');for(const p of gait)validate(p,id+' walk');a.moving=false;
for(const name of ['jab','cross','hook','uppercut','launcher','roundhouse','low','knee','throw','command','lasso','dash','backdash','block','crouch','hurt','crumple','juggle','KO','jump','win','lose','ultimate']){
a=reset(id);a.facing=facing;g.screen=['win','lose'].includes(name)?'roundResult':'fight';g.lastRoundWinner=name==='win'?0:1;
if(['jab','cross','hook','uppercut','launcher','roundhouse','low','knee','throw','command','lasso'].includes(name)){if(name==='low'){a.crouch=true;a.crouchBlend=1;}T.startAttack(a,['jab','low'].includes(name)?'light':['cross','hook'].includes(name)?'heavy':['launcher','roundhouse'].includes(name)?'special':name,{ex:name==='roundhouse'});check(!!a.action,id+' intended action '+name);if(name==='hook')a.action.hook=true;}
if(['dash','backdash'].includes(name)){T.dash(a);a.action.direction=name==='backdash'?-1:1;}
if(['block','crouch'].includes(name)){a.blocking=true;a.guardBlend=1;if(name==='crouch'){a.crouch=true;a.crouchBlend=1;}}
if(['hurt','crumple'].includes(name)){a.stun=.3;a.hurtAt=g.simTime-.03;a.hurtHeavy=true;if(name==='crumple')a.crumpleUntil=g.simTime+.3;}
if(name==='juggle'){a.launched=true;a.y=110;a.juggleHits=3;}
if(name==='KO'){a.down=.3;a.landAt=g.simTime-.1;}
if(name==='jump'){a.y=100;a.vy=300;}
if(name==='ultimate'){a.hp=a.maxHp*.2;T.startSuper(a);check(!!a.superMove?.critical,id+' critical starts');}
const total=a.action?a.action.startup+a.action.active+a.action.recovery:a.superMove?Math.ceil(a.superMove.duration*60):1,poses=[];
for(let frame=0;frame<=total;frame++){
if(a.action){a.action.ageF=frame;a.action.age=frame/60;}if(a.superMove)a.superMove.age=frame/60;
const rig=T.fighterPose(a);validate(rig,id+' '+name+' f'+frame);poses.push(rig);
window.__renderedRig=[];T.renderScreen(0);check(window.__renderedRig.length>=1,id+' rendered rig actually observed '+name);for(const rendered of window.__renderedRig)validate(rendered,id+' rendered '+name);stats.renderedFrames++;
if(name==='roundhouse'&&frame>=a.action.startup&&frame<a.action.startup+a.action.active){check(flex(rig.legs[1])<24,id+' roundhouse active knee nearly straight',{flex:flex(rig.legs[1])});check(Math.abs(rig.feet[1][1]-rig.hips[1][1])<.001,id+' roundhouse active horizontal');check(rig.lean>0,id+' roundhouse follows kick');for(const hand of rig.hands)check(dist(hand,rig.head)<110,id+' roundhouse guard retained');}
if(a.action?.limb&&![3,4].includes(a.action.limb)){const other=a.action.limb===1?1:0;check(dist(rig.hands[other],rig.head)<110,id+' nonstriking guard '+name+' f'+frame);}
}
if(['launcher','roundhouse','low','knee'].includes(name)){const kick=a.action.limb===3?0:1;const prep=poses.slice(1,a.action.startup);check(prep.some(p=>p.chamber>.35&&flex(p.legs[kick])>65),id+' kick folded before contact '+name,{startup:a.action.startup,maxPrepFlex:Math.max(...prep.map(p=>flex(p.legs[kick])))});}
if(['hurt','crumple','juggle','KO'].includes(name)){const p=poses[0],s=p.spine,cross=(s[1][0]-s[0][0])*(s[2][1]-s[1][1])-(s[1][1]-s[0][1])*(s[2][0]-s[1][0]);check(Math.abs(cross)>20,id+' curved spine '+name,{cross});check(Math.abs(p.headAngle-p.lean)>.15,id+' head reacts '+name);}
if(['juggle','KO'].includes(name))check(Math.abs(poses[0].rotation)>1,id+' horizontal body '+name);
if(['jab','cross','hook','uppercut','launcher','roundhouse'].includes(name)){check(Math.abs(poses[1].hipYaw-poses[0].hipYaw)>.005,id+' pelvis loads '+name);check(dist(poses[0].hands[0],poses.at(-1).hands[0])<24&&dist(poses[0].hands[1],poses.at(-1).hands[1])<8,id+' recovers guard '+name,{start:poses[0].hands,end:poses.at(-1).hands});}
rows.push({label:id+' '+name+' sweep',facing,frames:poses.length});
}
}
return {summary:stats,rows:rows.filter(r=>r.label.endsWith('sweep')),assertions:rows.length};},!!process.env.FTF_V10_NEGATIVE);
assert.deepEqual(errors,[]);fs.writeFileSync('qa/v11-probe-results.json',JSON.stringify({sourceHash:crypto.createHash('sha256').update(fs.readFileSync('game.js')).digest('hex'),...result,errors,limits:'Numerical anatomy checks plus renderer-boundary observation; visual comparisons still required for naturalness and self-overlap.'},null,2));console.log('PASS v10 actual rendered rig sweep',JSON.stringify(result.summary),result.assertions,'assertions, 0 page errors');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
