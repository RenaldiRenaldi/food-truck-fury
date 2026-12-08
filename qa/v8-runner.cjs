// Sequential acceptance run: keep captures out of bare timing measurements.
const {spawnSync}=require('node:child_process'),fs=require('node:fs');
const report='qa/v8-checks.txt',env={...process.env,FTF_QA_REPORT:report};
const status={started:new Date().toISOString(),steps:[]};
function save(){fs.writeFileSync('qa/v8-run-status.json',JSON.stringify(status,null,2));}
function run(label,args,{negative=false}={}){status.current=label;save();const r=spawnSync(args[0],args.slice(1),{encoding:'utf8',timeout:1800000,env:negative?{...env,FTF_NEGATIVE_TIMING:'1'}:env,maxBuffer:16*1024*1024});const ok=negative?r.status!==0&&/jab frame target/.test(r.stderr):r.status===0;fs.appendFileSync(report,`\n=== ${label}: ${ok?'PASS':'FAIL'} ===\n${r.stdout||''}${r.stderr||''}${r.error||''}\n`);status.steps.push({label,ok,exit:r.status});save();if(!ok)throw Error(label+' failed');}
try {
 const syntax=['game.js','menu-extras.js','i18n.js','strings.js','qa/browser-check.cjs','qa/local-match.cjs','qa/v7-gameplay.cjs','qa/v7-suite.cjs','qa/v7-performance.cjs','qa/v8-tekken.cjs','qa/v8-captures.cjs','qa/v8-runner.cjs'];
 fs.writeFileSync(report,`V8 acceptance ${status.started}\n`);for(const file of syntax)run('syntax '+file,[process.execPath,'--check',file]);
 // Suite owns the initial report header. Preserve syntax receipts in the status JSON.
 run('v7-suite',[process.execPath,'qa/v7-suite.cjs']);
 run('v7-performance',[process.execPath,'qa/v7-performance.cjs']);
 run('v8-negative timing control',[process.execPath,'qa/v8-tekken.cjs'],{negative:true});
 run('v8-tekken',[process.execPath,'qa/v8-tekken.cjs']);
 run('v8-captures',[process.execPath,'qa/v8-captures.cjs']);
 run('fight video',['ffmpeg','-y','-framerate','60','-i','/tmp/ftf-v8-film/%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','shots/fight-v8.mp4','-loglevel','error']);
 status.complete=true;status.current=null;save();
} catch(e){status.failure=e.message;save();process.exitCode=1;}
