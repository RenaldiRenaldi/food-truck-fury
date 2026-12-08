/* Canvas menu pages. The game owns state, input dispatch and persistence. */
(() => {
  'use strict';

  const C = { ink:'#24152e', cream:'#fff0ce', yellow:'#ffd166', pink:'#ff4b88', teal:'#2ec4b6', blue:'#304e78' };
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));

  function heading(a,title,subtitle) {
    const {ctx,text,roundRect,drawTopCoin} = a;
    ctx.fillStyle='#17102788';ctx.fillRect(0,0,1280,720);
    roundRect(100,92,1080,552,26,'#f9dfae',C.ink,7);
    roundRect(112,104,1056,92,20,C.ink,'#ffcb70',3);
    text(title,640,141,39,C.cream,'center',1000,C.ink,3);
    if(subtitle) text(subtitle,640,181,23,C.yellow,'center',800,C.ink,2);
    drawTopCoin();
  }
  function back(a) {
    a.button('extra-back','KEMBALI',100,658,204,48,()=>a.setScreen('title'),{fill:'#542341',size:24,radius:12});
  }
  function label(a,str,x,y,size=28,color=C.ink,align='left') {
    a.text(str,x,y,size,color,align,900,'#fff0ce',1);
  }
  function commitSettings(a) {
    a.settings.music=clamp(Number(a.settings.music)||0,0,1);
    a.settings.sfx=clamp(Number(a.settings.sfx)||0,0,1);
    a.saveSettings();
    a.Audio.applySettings();
  }
  function drawVolume(a,key,title,y,color) {
    const value=clamp(Number(a.settings[key])||0,0,1);
    label(a,title,160,y,29);
    a.roundRect(448,y-11,370,22,11,'#644058',C.ink,2);
    if(value>0) a.roundRect(451,y-8,364*value,16,8,color,null,0);
    label(a,Math.round(value*100)+'%',860,y,29,C.ink,'center');
    a.button(key+'-minus','−',924,y-26,66,52,()=>{a.settings[key]=Math.round((value-.1)*10)/10;commitSettings(a);},{fill:'#574064',size:34,radius:12});
    a.button(key+'-plus','+',1005,y-26,66,52,()=>{a.settings[key]=Math.round((value+.1)*10)/10;commitSettings(a);},{fill:'#a74e37',size:32,radius:12});
  }
  function settings(a) {
    heading(a,'PENGATURAN','Tune the festival. Changes apply immediately.');
    drawVolume(a,'music','MUSIK',254,'#ff5688');
    drawVolume(a,'sfx','EFEK SUARA',329,'#20bbb1');
    label(a,'SUARA',160,403,29);
    a.button('settings-mute',a.settings.muted?'MUTED':'SOUND ON',449,377,275,52,()=>{a.settings.muted=!a.settings.muted;commitSettings(a);},{fill:a.settings.muted?'#7c3b52':'#236c62',size:25,radius:12});
    label(a,'GRAFIS',160,477,29);
    [['auto','AUTO'],['high','HIGH'],['low','LOW']].forEach(([value,title],i)=>{
      a.button('quality-'+value,title,449+i*204,451,187,52,()=>{a.settings.quality=value;commitSettings(a);},{fill:a.settings.quality===value?'#a94c33':'#3c3959',size:25,radius:12});
    });
    label(a,'EFEK TENANG',160,550,27);
    a.button('settings-calm',a.settings.calm?'CALM ON':'CALM OFF',449,524,275,52,()=>{a.settings.calm=!a.settings.calm;commitSettings(a);},{fill:a.settings.calm?'#236c62':'#674167',size:25,radius:12});
    label(a,'No shake, zoom or flash.',754,550,24);
    label(a,a.store.available?'Tersimpan otomatis di browser.':'Storage unavailable: settings last for this visit.',640,610,25,a.store.available?'#426450':'#9a344b','center');
    back(a);
  }
  function helpTabs(a) {
    const pages=[['keys','KEYBOARD'],['touch','SENTUH'],['titan','TITAN'],['ronin','RONIN']];
    const current=a.game.helpPage||'keys';
    pages.forEach(([id,title],i)=>a.button('help-'+id,title,142+i*254,213,235,48,()=>{a.game.helpPage=id;},{fill:current===id?'#a34933':'#403855',size:24,radius:12}));
    return current;
  }
  function keyboardHelp(a) {
    a.roundRect(141,282,476,295,18,'#fff3d5','#b46f60',3);
    a.roundRect(663,282,476,295,18,'#fff3d5','#b46f60',3);
    label(a,'P1',379,310,31,'#bd4a31','center');
    label(a,'P2 · LOCAL',901,310,31,'#a73d60','center');
    const p1=['A / D  gerak · W  lompat','S  tahan block · Space  dash','J  Light · K  Heavy · L  Special','U  Super · H  Throw','Shift + L  EX Special'];
    const p2=['← / →  gerak · ↑  lompat','↓  tahan block · Num0  dash','Num1  Light · Num2  Heavy','Num3  Special · Enter  Super','Num5  Throw · Num7  EX'];
    p1.forEach((s,i)=>label(a,s,163,355+i*43,26));
    p2.forEach((s,i)=>label(a,s,685,355+i*43,26));
    label(a,'Esc: pause · A/D + L: Special 2 · Double-tap A/D: dash',640,611,27,C.ink,'center');
  }
  function touchHelp(a) {
    const {ctx}=a;
    a.roundRect(141,283,998,293,18,'#fff3d5','#b46f60',3);
    ctx.save();ctx.translate(283,419);
    ctx.fillStyle='#553c61';ctx.strokeStyle='#c96e6d';ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(0,0,69,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(0,0,28,0,Math.PI*2);ctx.fill();
    a.text('↑',0,-49,34,C.cream,'center',1000,C.ink,2);
    a.text('←',-48,0,28,C.cream,'center',1000,C.ink,2);
    a.text('→',48,0,28,C.cream,'center',1000,C.ink,2);
    ctx.restore();
    label(a,'JOYSTICK KIRI',283,525,27,C.ink,'center');
    const rows=['Landscape: putar HP kamu.','Joystick kiri: gerak; dorong atas: lompat.','Tombol kanan: Light / Heavy / Special.','Tahan Block; Dash untuk mendekat.','SUPER muncul saat 3 bar penuh.'];
    rows.forEach((s,i)=>label(a,s,425,325+i*45,27));
    label(a,'Local 2P: gunakan keyboard bila layar tidak cukup lebar.',640,611,27,C.ink,'center');
  }
  function movesHelp(a,id) {
    const isTitan=id==='titan';
    const name=isTitan?'TACO TITAN':'RAMEN RONIN';
    const color=isTitan?'#b8581f':'#b1324c';
    a.roundRect(141,282,998,294,18,'#fff3d5','#b46f60',3);
    label(a,name,168,314,31,color);
    label(a,isTitan?'1100 HP · GRAPPLER':'950 HP · RUSHDOWN',1108,314,27,C.ink,'right');
    const rows=isTitan?
      [['J','Wajan Slap','4 dmg'],['K','Wajan Slam','12 dmg'],['L','Taco Toss','8 dmg'],['A/D + L','Salsa Suplex · grab','16 dmg'],['U · 3 BAR','EL GRANDE FEAST','3 hits · 30 dmg']]:
      [['J','Noodle Whip','3 dmg'],['K','Chopstick Strike','8 dmg'],['L','Spicy Dash','10 dmg'],['A/D + L','Noodle Lasso','pull target'],['U · 3 BAR','INFERNO RAMEN','12 hits · 28 dmg']];
    rows.forEach(([key,title,damage],i)=>{
      const y=357+i*43;
      if(i%2===0) a.roundRect(156,y-18,968,36,7,'#ecd1a4',null,0);
      label(a,key,172,y,26,color);label(a,title,405,y,28);label(a,damage,1105,y,26,C.ink,'right');
    });
    label(a,'J × 3: auto-combo · HP <30%: Critical Art · EX costs 1 bar',640,611,27,C.ink,'center');
  }
  function howto(a) {
    heading(a,'CARA MAIN','Win two rounds. Mix attacks, blocks, throws and meter.');
    const page=helpTabs(a);
    if(page==='keys') keyboardHelp(a);
    else if(page==='touch') touchHelp(a);
    else movesHelp(a,page);
    back(a);
  }
  function formatTime(value) {
    const n=Number(value);
    if(!Number.isFinite(n)||n<=0)return 'Belum ada clear time';
    const minutes=Math.floor(n/60),seconds=Math.floor(n%60);
    return `${minutes}:${String(seconds).padStart(2,'0')}.${Math.floor(n*10)%10}`;
  }
  function recordCard(a,id,x) {
    const f=a.FIGHTERS[id],raw=a.store.best[id],record=raw&&typeof raw==='object'?raw:{score:Number(raw)||0};
    const score=Math.max(0,Number(record.score)||0);
    a.roundRect(x,225,472,306,21,'#fff3d5',f.color,5);
    a.roundRect(x+12,237,448,65,15,id==='titan'?'#954a28':'#8f3557',null,0);
    a.text(f.name,x+236,270,31,C.cream,'center',1000,C.ink,3);
    label(a,score?'SKOR TERBAIK':'BELUM ADA REKOR',x+236,340,27,C.ink,'center');
    label(a,score?score.toLocaleString('en-US'):'—',x+236,393,52,id==='titan'?'#c47a16':'#b23a62','center');
    label(a,'CLEAR TIME',x+236,449,25,C.ink,'center');
    label(a,formatTime(record.time),x+236,487,26,C.ink,'center');
  }
  function records(a) {
    heading(a,'REKOR PASAR','Your real scores, clear times and outfit collection.');
    recordCard(a,'titan',142);recordCard(a,'ronin',666);
    const validSkins=Object.values(a.FIGHTERS).flatMap(f=>f.skins.map(s=>s.id));
    const owned=validSkins.filter(id=>a.store.owned.includes(id)).length;
    label(a,`KOLEKSI TOKO  ${owned} / ${validSkins.length} SKIN`,640,574,31,C.ink,'center');
    label(a,'Hapus data browser = progres hilang.',640,615,25,'#674051','center');
    back(a);
  }
  function modes(a) {
    heading(a,'PILIH MODE','One bright market. Four ways to cook up a rivalry.');
    const options=[
      ['arcade','ARCADE','1 PEMAIN · ONE RUNG','#b55731'],
      ['vs','VS CPU','1 PEMAIN · EASY / NORMAL','#385c7b'],
      ['local','LOCAL 2P','2 PEMAIN · SHARED KEYBOARD','#a43c62'],
      ['training','TRAINING','DUMMY PRACTICE · NO COINS','#24776b']
    ];
    options.forEach(([id,title,sub,fill],i)=>{
      const x=160+(i%2)*500,y=226+Math.floor(i/2)*176;
      a.button('mode-'+id,title,x,y,460,139,()=>a.openMode(id),{fill,size:35,radius:20});
      a.text(sub,x+230,y+106,23,C.yellow,'center',900,C.ink,3);
    });
    label(a,'60 seconds per round · Best of three · Neon Night Market',640,610,27,C.ink,'center');
    back(a);
  }

  window.FTFMenus={
    draw(screen,api) {
      if(screen==='settings')settings(api);
      else if(screen==='howto')howto(api);
      else if(screen==='records')records(api);
      else if(screen==='modes')modes(api);
      else return false;
      return true;
    }
  };
})();
