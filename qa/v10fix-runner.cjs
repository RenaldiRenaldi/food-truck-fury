const {spawnSync}=require('node:child_process'),fs=require('node:fs'),crypto=require('node:crypto');
const report='qa/v10fix-checks.txt',statusFile='qa/v10fix-run-status.json',env={...process.env,FTF_QA_REPORT:report};
const status={started:new Date().toISOString(),base:'137967b',sourceHash:crypto.createHash('sha256').update(fs.readFileSync('game.js')).digest('hex'),steps:[],complete:false};
const save=()=>fs.writeFileSync(statusFile,JSON.stringify(status,null,2));
function run(label,args,negativePattern,extraEnv={}){status.current=label;save();const r=spawnSync(args[0],args.slice(1),{encoding:'utf8',timeout:1800000,env:{...env,...extraEnv},maxBuffer:20*1024*1024});const ok=negativePattern?r.status!==0&&negativePattern.test((r.stderr||'')+(r.stdout||'')):r.status===0;fs.appendFileSync(report,`\n=== ${label}: ${ok?'PASS':'FAIL'} ===\n${r.stdout||''}${r.stderr||''}${r.error||''}\n`);status.steps.push({label,ok,exit:r.status,at:new Date().toISOString()});save();console.log(label,ok?'PASS':'FAIL');if(!ok)throw Error(label+' failed');}
try{
fs.writeFileSync(report,`V10 acceptance ${status.started}\nSource sha256 ${status.sourceHash}\n`);
for(const f of ['game.js','menu-extras.js','qa/v10fix-probes.cjs','qa/v10fix-captures.cjs','qa/v10fix-live.cjs','qa/v10fix-performance.cjs','qa/v10fix-runner.cjs'])run('syntax '+f,[process.execPath,'--check',f]);
// v7-suite truncates its configured report; give it a separate report then append it here.
run('v7 suites (17)',[process.execPath,'qa/v7-suite.cjs'],null,{FTF_QA_REPORT:'qa/v10fix-v7-checks.txt'});fs.appendFileSync(report,fs.readFileSync('qa/v10fix-v7-checks.txt'));
run('v8 negative timing gate',[process.execPath,'qa/v8-tekken.cjs'],/jab frame target/,{FTF_NEGATIVE_TIMING:'1'});
run('v8 combat (78 probes)',[process.execPath,'qa/v8-tekken.cjs']);
run('v9 regression (41 probes)',[process.execPath,'qa/v9-probes.cjs']);
run('v10fix rig negative control',[process.execPath,'qa/v10fix-probes.cjs'],/V10 planted straight knee rejected/,{FTF_V10_NEGATIVE:'1'});
run('v10fix rig probes',[process.execPath,'qa/v10fix-probes.cjs']);
run('v10fix cold real input live',[process.execPath,'qa/v10fix-live.cjs']);
run('v10fix bare FPS',[process.execPath,'qa/v10fix-performance.cjs']);
if(process.env.FTF_V10_CAPTURE==='1'){
 run('v10fix captures',[process.execPath,'qa/v10fix-captures.cjs']);
 run('v10fix image gate',['python3','qa/v10fix-images.py']);
}
if(status.sourceHash!==crypto.createHash('sha256').update(fs.readFileSync('game.js')).digest('hex'))throw Error('source changed during acceptance run');
status.complete=true;status.current=null;status.finished=new Date().toISOString();save();
}catch(e){status.failure=e.message;save();process.exitCode=1;}
