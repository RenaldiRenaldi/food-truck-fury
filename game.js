(() => {
  'use strict';

  const W = 1280, H = 720, FLOOR = 574, MIN_X = 205, MAX_X = 1075;
  const canvas = document.getElementById('game');
  let ctx = canvas.getContext('2d', { alpha: false });
  const shell = document.getElementById('game-shell');
  const announcer = document.getElementById('announcer');
  const actionButtons = [...document.querySelectorAll('#touch-actions button')];
  const stick = document.getElementById('stick');
  const stickNub = stick.querySelector('span');
  const secondTouch=document.createElement('div');secondTouch.id='touch-controls2';secondTouch.innerHTML='<div id="stick2" class="stick" aria-label="Player two movement joystick"><span></span></div><div class="touch-actions2" aria-label="Player two attacks"></div>';shell.appendChild(secondTouch);
  const secondActions=secondTouch.querySelector('.touch-actions2');for(const original of actionButtons){const clone=original.cloneNode(true);clone.setAttribute('aria-label','Player two '+original.getAttribute('aria-label'));secondActions.appendChild(clone);}
  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);

  const FIGHTERS = {
    titan: { id:'titan', name:'TACO TITAN', short:'TITAN', title:'THE PAN PUNISHER', color:'#FF9F1C', dark:'#9a391c', light:'#ffd166', hp:1100, speed:3.2, scale:1.12, ult:'EL GRANDE FEAST', weapon:'WOK OF DOOM', style:'GRAPPLER · HEAVY HITS', portrait:'▲', skins:[{id:'titan-gold',name:'EL DORADO',cost:500,primary:'#ffd43b',secondary:'#b77913',accent:'#fff2a1',detail:'sun-crown'}] },
    ronin: { id:'ronin', name:'RAMEN RONIN', short:'RONIN', title:'THE NOODLE STORM', color:'#E63946', dark:'#671d49', light:'#ff856b', hp:950, speed:4.2, scale:.96, ult:'INFERNO RAMEN', weapon:'TWIN CHOPSTICKS', style:'RUSHDOWN · FAST STRINGS', portrait:'✦', skins:[{id:'ronin-neon',name:'NEON RAMEN',cost:500,primary:'#12d8d2',secondary:'#20366e',accent:'#bafffb',detail:'neon-headband'}] }
  };
  const STORE_KEYS = { coins:'ftf_coins', owned:'ftf_owned', equipped:'ftf_equipped', best:'ftf_best', unlocks:'ftf_unlocks' };
  const store = {
    coins:0, owned:[], equipped:{ titan:'base', ronin:'base' }, best:{}, unlocks:[], available:true
  };
  function loadStore() {
    try {
      const get = (key, fallback) => { const raw = localStorage.getItem(key); return raw == null ? fallback : JSON.parse(raw); };
      store.coins = Math.max(0, Number(get(STORE_KEYS.coins, 0)) || 0);
      const owned = get(STORE_KEYS.owned, []);
      store.owned = Array.isArray(owned) ? owned : [];
      store.equipped = { ...store.equipped, ...(get(STORE_KEYS.equipped, {}) || {}) };
      for(const id of ['titan','ronin'])if(!store.owned.includes(store.equipped[id]))store.equipped[id]='base';
      store.best = get(STORE_KEYS.best, {}) || {};
      store.unlocks = get(STORE_KEYS.unlocks, []) || [];
    } catch (_) { store.available = false; }
  }
  function saveStore() {
    try {
      localStorage.setItem(STORE_KEYS.coins, JSON.stringify(store.coins));
      localStorage.setItem(STORE_KEYS.owned, JSON.stringify(store.owned));
      localStorage.setItem(STORE_KEYS.equipped, JSON.stringify(store.equipped));
      localStorage.setItem(STORE_KEYS.best, JSON.stringify(store.best));
      localStorage.setItem(STORE_KEYS.unlocks, JSON.stringify(store.unlocks));
    } catch (_) { store.available = false; }
  }
  loadStore();
  const I18n=window.FTFI18n;
  const settings={language:'en',music:.7,sfx:.8,muted:false,quality:'auto',calm:false};
  try{const saved=JSON.parse(localStorage.getItem('ftf_settings')||'{}');for(const k of ['music','sfx'])if(Number.isFinite(saved[k]))settings[k]=clamp(saved[k],0,1);for(const k of ['muted','calm'])if(typeof saved[k]==='boolean')settings[k]=saved[k];if(I18n.languages.some(([id])=>id===saved.language))settings.language=saved.language;if(['auto','high','low'].includes(saved.quality))settings.quality=saved.quality;}catch(_){}
  I18n.setLanguage(settings.language);
  function saveSettings(){I18n.setLanguage(settings.language);try{localStorage.setItem('ftf_settings',JSON.stringify(settings));}catch(_){store.available=false;}Audio.applySettings();game.quality=settings.quality==='low'?.5:1;}


  const Audio = {
    ctx:null, master:null, music:null, sfx:null, crowd:null, muted:settings.muted, timer:0, nextStep:0, step:0,
    bpm:148, intensity:0, events:[], refused:0,
    ensure() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { this.refused++; }); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC({ latencyHint:'interactive' });
        this.master = this.ctx.createGain(); this.master.gain.value = this.muted?0:.82;
        this.music = this.ctx.createGain(); this.music.gain.value = .62*settings.music;
        this.sfx = this.ctx.createGain(); this.sfx.gain.value = .56*settings.sfx;
        this.crowd=this.ctx.createGain();this.crowd.gain.value=.28*settings.sfx;this.crowd.connect(this.master);
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.threshold.value = -10; limiter.knee.value = 12; limiter.ratio.value = 5; limiter.attack.value = .003; limiter.release.value = .15;
        this.music.connect(this.master); this.sfx.connect(this.master); this.master.connect(limiter); limiter.connect(this.ctx.destination);
        this.ctx.resume().catch(() => { this.refused++; });
        this.nextStep = this.ctx.currentTime + .04;
        this.timer = window.setInterval(() => this.scheduleMusic(), 24);
      } catch (_) { this.ctx = null; }
    },
    applySettings(){this.muted=settings.muted;if(this.ctx){this.master.gain.cancelScheduledValues(this.ctx.currentTime);this.master.gain.setValueAtTime(this.muted?0:.82,this.ctx.currentTime);this.music.gain.setTargetAtTime((.62+this.intensity*.2)*settings.music,this.ctx.currentTime,.025);this.sfx.gain.setTargetAtTime(.56*settings.sfx,this.ctx.currentTime,.025);this.crowd.gain.setTargetAtTime(.28*settings.sfx,this.ctx.currentTime,.025);}},
    setMuted(value) { this.muted = value;settings.muted=value;try{localStorage.setItem('ftf_settings',JSON.stringify(settings));}catch(_){} this.ensure(); if (this.master) {this.master.gain.cancelScheduledValues(this.ctx.currentTime);this.master.gain.setValueAtTime(value ? 0 : .82, this.ctx.currentTime);} },
    setIntensity(value) { this.intensity = clamp(value, 0, 1); if (this.music) this.music.gain.setTargetAtTime((.62 + this.intensity * .20)*settings.music, this.ctx.currentTime, .12); },
    crowdMood(shocked=false){if(!this.ctx||!this.crowd)return;const t=this.ctx.currentTime,g=this.crowd.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(shocked?0:.28*settings.sfx,t+.025);if(shocked){g.setValueAtTime(0,t+.85);g.linearRampToValueAtTime(.28*settings.sfx,t+.98);}},
    oscillator(freq, when, dur, wave='triangle', gain=.12, dest=this.sfx, endFreq=null) {
      if (!this.ctx || !dest) return;
      const osc = this.ctx.createOscillator(), amp = this.ctx.createGain();
      osc.type = wave; osc.frequency.setValueAtTime(Math.max(20, freq), when);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), when + dur);
      amp.gain.setValueAtTime(.0001, when); amp.gain.exponentialRampToValueAtTime(Math.max(.0002, gain), when + Math.min(.012, dur * .25));
      amp.gain.exponentialRampToValueAtTime(.0001, when + dur);
      osc.connect(amp); amp.connect(dest); osc.start(when); osc.stop(when + dur + .015);
    },
    noise(when, dur, gain=.08, filter=1800, dest=this.sfx) {
      if (!this.ctx || !dest) return;
      const n = Math.max(1, Math.ceil(this.ctx.sampleRate * dur));
      const buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.8;
      const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), amp = this.ctx.createGain();
      src.buffer = buffer; f.type = 'lowpass'; f.frequency.value = filter; amp.gain.setValueAtTime(gain, when); amp.gain.exponentialRampToValueAtTime(.0001, when + dur);
      src.connect(f); f.connect(amp); amp.connect(dest); src.start(when); src.stop(when + dur + .01);
    },
    note(freq, when, dest=this.music, velocity=.045, dur=.15) {
      this.oscillator(freq, when, dur, 'square', velocity, dest);
      this.oscillator(freq * 2, when, dur * .55, 'triangle', velocity * .28, dest);
    },
    scheduleMusic() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if(this.nextStep<this.ctx.currentTime-.15)this.nextStep=this.ctx.currentTime+.02;
      const beat = 60 / this.bpm, stepDur = beat / 4;
      const lead = [587.33, 739.99, 880, 1108.73, 880, 739.99, 659.25, 739.99, 587.33, 739.99, 880, 1174.66, 1108.73, 880, 739.99, 659.25];
      const bass = [146.83, 0, 146.83, 0, 196, 0, 196, 0, 220, 0, 220, 0, 196, 0, 164.81, 0];
      while (this.nextStep < this.ctx.currentTime + .11) {
        const i = this.step & 15, t = this.nextStep, phrase=(this.step>>4)&3;
        this.note(lead[(i+(phrase===2?4:0))%16]*(phrase===3&&i>11?2:1), t, this.music, .057 + this.intensity * .012, .11);
        if (bass[i]) this.oscillator(bass[i], t, .22, 'triangle', .115 + this.intensity * .018, this.music, bass[i] * .96);
        if (i % 4 === 0) { this.oscillator(84, t, .11, 'sine', .18 + this.intensity * .04, this.music, 38); this.noise(t, .035, .055, 950, this.music); }
        if (i % 4 === 2) { this.noise(t, .065, .05 + this.intensity * .018, 2800, this.music); this.oscillator(185, t, .075, 'triangle', .052, this.music, 110); }
        if (i % 2 === 1) this.noise(t, .022, .035, 8500, this.music);
        if (this.intensity>.4&&i%4===1)this.noise(t,.032,.03,6200,this.music);
        if(phrase%2&&i%4===0)this.note([587.33,739.99,880][(i/4)%3],t,this.music,.021,.25);
        if (i % 8 === 4) this.oscillator(1318, t, .12, 'sine', .04, this.music, 988);
        this.events.push({ at:t, cue:'festival-step', index:i });
        this.step++; this.nextStep += stepDur;
      }
      if (this.events.length > 400) this.events.splice(0, 100);
    },
    cue(name, fighter='titan', variant=0) {
      this.ensure(); if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime + .002;
      const character = FIGHTERS[fighter] || FIGHTERS.titan;
      const pitch = (fighter === 'ronin' ? 1.42 : .78)*(['connect','throw'].includes(name)?Math.pow(1.055,variant):1);
      const audience=this.crowd||this.sfx;
      const chirp = (f, d=.1, g=.12, wave='square', end=null) => this.oscillator(f * pitch, t, d, wave, g, this.sfx, end && end * pitch);
      switch (name) {
        case 'crowd-cheer':
          // Soft, staggered vowel voices and filtered breath, below action cues.
          for(let i=0;i<7;i++){const at=t+i*.047,f=245+i*31;this.oscillator(f,at,.65,'sine',.009,audience,f*1.22);this.oscillator(f*2,at,.52,'sine',.003,audience,f*2.35);this.noise(at,.48,.012,1100,audience);}break;
        case 'crowd-clap':
          for(let i=0;i<18;i++)this.noise(t+.28+i*.067,.045,.019,2300,audience);break;
        case 'ui': chirp(980,.045,.055,'square',720); break;
        case 'step': this.noise(t,.045,.047,620,this.sfx); chirp(105,.035,.04,'sine',82); break;
        case 'jump': chirp(310,.15,.11,'triangle',570); break;
        case 'land': chirp(95,.12,.16,'sine',46); this.noise(t,.07,.07,520,this.sfx); break;
        case 'dash': this.noise(t,.21,.12,2400,this.sfx); chirp(480,.17,.07,'sawtooth',140); break;
        case 'block': chirp(840,.12,.14,'triangle',490); chirp(1680,.07,.045,'square',2100); break;
        case 'hurt': chirp(155,.2,.2,'sawtooth',65); this.noise(t,.16,.1,950,this.sfx); break;
        case 'knockback': chirp(245,.18,.12,'triangle',90); break;
        case 'light': chirp(fighter==='ronin'?2450:2700,.09,.11,'square',1200); this.noise(t,.045,.055,4200,this.sfx); break;
        case 'heavy': chirp(fighter==='titan'?74:118,.25,.22,'sine',38); this.noise(t,.13,.12,750,this.sfx); chirp(930,.07,.055,'square',290); break;
        case 'taco': this.noise(t,.18,.095,1200,this.sfx); chirp(690,.13,.12,'triangle',1040); chirp(1120,.06,.055,'square',700); break;
        case 'suplex': chirp(98,.32,.22,'sine',42); this.noise(t,.23,.15,600,this.sfx); chirp(180,.21,.12,'sawtooth',54); break;
        case 'spicy': this.noise(t,.24,.11,4800,this.sfx); chirp(520,.24,.11,'sawtooth',1640); break;
        case 'lasso': chirp(1280,.22,.10,'triangle',520); chirp(1680,.17,.055,'sine',750); this.noise(t,.16,.04,3100,this.sfx); break;
        case 'throw': chirp(115,.2,.22,'sine',45); this.noise(t,.15,.12,740,this.sfx); chirp(430,.08,.06,'square',180); break;
        case 'connect': this.noise(t,.065,.19,700);chirp(fighter==='ronin'?340:230,.09,.15,'triangle',95);chirp(350,.065,.06,'sawtooth',160); break;
        case 'guard': chirp(540,.1,.1,'triangle',330); break;
        case 'punish': this.noise(t,.22,.12,7200,this.sfx); chirp(2900,.12,.09,'square',560); chirp(420,.2,.1,'sawtooth',130); break;
        case 'super-titan': [523,659,784,1047].forEach((f,i)=>this.oscillator(f,t+i*.075,.28,'triangle',.085,this.sfx)); this.noise(t+.27,.48,.19,1100,this.sfx); chirp(62,.58,.24,'sine',28); break;
        case 'super-ronin': [880,1175,1568,2093,1760].forEach((f,i)=>this.oscillator(f,t+i*.045,.22,'sawtooth',.05,this.sfx,f*.72)); this.noise(t+.1,.55,.15,5100,this.sfx); break;
        case 'super-impact': this.oscillator(65,t,.48,'sine',.2,this.sfx,25);this.oscillator(190*pitch,t,.28,'sawtooth',.065,this.sfx,85*pitch);this.oscillator(380*pitch,t,.22,'triangle',.045,this.sfx,170*pitch);chirp(fighter==='ronin'?1600:76,.44,.25,'sine',fighter==='ronin'?80:26); this.noise(t,.33,.23,fighter==='ronin'?5200:1000,this.sfx); chirp(2450,.17,.1,'square',680); break;
        case 'fight': [440,554,659,880].forEach((f,i)=>this.oscillator(f,t+i*.075,.2,'triangle',.075,this.sfx)); break;
        case 'ko': this.noise(t,.4,.2,1700,this.sfx); [587,784,1175].forEach((f,i)=>this.oscillator(f,t+.1+i*.12,.35,'sine',.1,this.sfx,f*.8)); break;
        case 'win': [659,784,988,1319].forEach((f,i)=>this.oscillator(f,t+i*.1,.22,'triangle',.09,this.sfx)); break;
        case 'coin': chirp(1318,.13,.09,'sine',1976); chirp(1760,.14,.07,'triangle',2350); break;
        case 'purchase': [523,659,784,1047].forEach((f,i)=>this.oscillator(f,t+i*.06,.18,'triangle',.085,this.sfx)); this.noise(t+.24,.18,.1,1700,this.sfx); break;
        default: chirp(420 + variant * 70,.09,.08,'triangle',720);
      }
      this.events.push({ at:t, cue:name, fighter, variant });
    }
  };

  const game = {
    screen:'title', mode:'arcade', difficulty:'easy', selected:'titan', opponent:'ronin',
    fighters:[], timer:99, round:1, wins:[0,0], coinsEarned:0, matchWins:0, matchDamage:0,
    roundStart:0, banner:'', bannerSub:'', bannerAt:0, hitstop:0, slowmo:0, shake:0,
    zoom:1, flash:0, impact:0, impactKind:'', burst:0, ultimateName:'', superFreeze:0,
    particles:[], projectiles:[], floating:[], lanternSway:0, crowdCheer:0, steamPhase:0,
    combo:[0,0], comboTimer:[0,0], maxCombo:0, comboReward5:false, comboReward10:false,
    spam:{ last:'', count:0 }, blockHeld:0, aiClock:0, aiBlock:0, aiNext:0, aiActionCount:0,
    lastTime:0, accumulator:0, simTime:0, timeScale:1, pausedFrom:'fight',
    shopFilter:'titan', shopNotice:'', shopNoticeAt:0, selectedDifficulty:'easy', dummyMode:'idle',
    pointer:{x:0,y:0,inside:false}, buttons:[], focusIndex:0,
    observations:[], keys:new Set(), touch:new Set(), touchAxis:0, touchJump:false, lastTap:{},
    lastStep:[0,0], lastHp:[0,0], firstHit:false, quality:settings.quality==='low'?.5:1, lowFpsFor:0, highFpsFor:0,
    storageMessage:'', roundPerfect:[true,true], fightEnded:false
  };

  function speak(text) { announcer.textContent = ''; window.setTimeout(() => { announcer.textContent = I18n.t(text); }, 20); }
  function text(str, x, y, size=24, color='#fff0ce', align='center', weight=900, stroke='#1b1027', width=4,maxTextWidth) {
    const screenScale=canvas.clientWidth/W;if(screenScale<.55&&ctx!==stageContext){if(game.screen==='fight'&&(str.includes('THE PAN')||str.includes('THE NOODLE')||str==='SUPER METER'))return;size=Math.max(size,27.5);if(!maxTextWidth)maxTextWidth=align==='center'?Math.min(x*2,(W-x)*2)-24:align==='left'?W-x-20:x-20;}
    str=I18n.t(str);
    ctx.save(); ctx.font = `${weight} ${size}px Trebuchet MS, Arial, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    if(!maxTextWidth&&ctx!==stageContext){maxTextWidth=align==='center'?Math.min(x*2,(W-x)*2)-28:align==='left'?W-x-20:x-20;if(['settings','howto','records','modes'].includes(game.screen)&&x===640)maxTextWidth=1000;}
    if(maxTextWidth&&ctx.measureText(str).width>maxTextWidth){size*=maxTextWidth/ctx.measureText(str).width;ctx.font=`${weight} ${size}px Trebuchet MS, Arial, sans-serif`;}
    ctx.lineJoin='round'; ctx.lineWidth=width; ctx.strokeStyle=stroke; if(maxTextWidth){ctx.strokeText(str,x,y,maxTextWidth);ctx.fillStyle=color;ctx.fillText(str,x,y,maxTextWidth);}else{ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y);} ctx.restore();
  }
  function roundRect(x,y,w,h,r,fill,stroke='#fff0c8',line=2) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle=fill; ctx.fill();
    if (stroke) { ctx.lineWidth=line; ctx.strokeStyle=stroke; ctx.stroke(); }
  }
  function button(id,label,x,y,w,h,action,opts={}) {
    label=I18n.t(label);
    const active = !opts.disabled;
    const hovered = game.pointer.inside && game.pointer.x >= x && game.pointer.x <= x+w && game.pointer.y >= y && game.pointer.y <= y+h;
    const focused = game.buttons.length === game.focusIndex;
    game.buttons.push({id,label:I18n.t(label),x,y,w,h,action,active});
    const fill = opts.fill || (hovered || focused ? '#ff9f1c' : '#241632');
    roundRect(x,y,w,h,opts.radius || 14, active ? fill : '#292536', active ? (hovered || focused ? '#fff0a5' : '#ffcf75') : '#62566a', active ? (hovered||focused ? 4 : 2) : 1);
    if (opts.tag) text(opts.tag,x+w/2,y+19,12,opts.tagColor || '#ffe9a9','center',900,'#1b1027',2,w-16);
    text(label,x+w/2,y+h/2+(opts.tag?6:0),canvas.clientWidth<=700?Math.max(27.5,opts.size||25):opts.size || 25,active ? '#fff0d0' : '#8d8794','center',1000,'#190f26',3,w-16);
    if (opts.sub&&canvas.clientWidth>700) text(opts.sub,x+w/2,y+h-16,12,'#e6cbaa','center',700,'#190f26',2);
  }
  function addButton(id,label,x,y,w,h,action,opts={}) { button(id,label,x,y,w,h,action,opts); }
  function sayBanner(title,sub='',seconds=1.05) { game.banner=title; game.bannerSub=sub; game.bannerAt=game.simTime + seconds; speak(`${title}. ${sub}`); }
  function callButton(action) { Audio.cue('ui'); Audio.ensure(); action(); }
  function setScreen(screen) { game.screen=screen; game.buttons=[]; game.focusIndex=0; canvas.focus({preventScroll:true}); }
  function openMode(mode) { game.mode=mode; game.selected='titan'; game.opponent='ronin'; game.difficulty='easy'; setScreen('select'); }

  window.__ftf = {
    snapshot: () => ({ screen:game.screen, mode:game.mode, timer:game.timer, round:game.round, wins:[...game.wins],
      fighters:game.fighters.map(f=>({id:f.id,x:f.x,hp:f.hp,maxHp:f.maxHp,meter:f.meter,blocking:f.blocking,y:f.y,stun:f.stun,action:f.action?.kind||'idle',ageF:f.action?.ageF||0,confirmed:!!f.action?.confirmed,chain:f.comboChain,crouch:!!f.crouch,launched:!!f.launched,vy:f.vy,down:f.down||0,level:f.action?.level,limb:f.action?.limb,blocked:!!f.action?.blocked})),
      combo:[...game.combo],comboTimer:[...game.comboTimer],frameNumber:game.frameNumber||0,coins:store.coins, coinsEarned:game.coinsEarned, muted:Audio.muted, audioReady:!!Audio.ctx, audioRefused:Audio.refused,
      soundEvents:Audio.events.slice(-80), lastBanner:game.banner, particles:game.particles.length,
      currentSuper:game.fighters.find(f=>f.superMove)?.id || null, simTime:game.simTime, controls:{keyboard:true,touch:matchMedia('(pointer: coarse)').matches} })
  };

  // Crowd reactions are presentation only, timed independently of hitstop/AI.
  const Crowd = {
    until:0, shockedUntil:0, started:0,
    react(kind) {
      stagePaintAt=-Infinity;
      const now=performance.now()/1000;
      if(kind==='punish'){this.shockedUntil=now+.85;this.until=0;Audio.crowdMood(true);return;}
      this.shockedUntil=0;this.started=now;this.until=Math.max(this.until,now+(kind==='heavy'?1.15:2.8));Audio.crowdMood();
      if(kind==='super'||kind==='ko')Audio.cue('crowd-cheer');
      if(kind==='ko')Audio.cue('crowd-clap');
    },
    draw(t) {
      const now=performance.now()/1000,shock=now<this.shockedUntil;
      const excited=!shock&&now<this.until;
      const oval=(x,y,rx,ry,fill,stroke=null,lw=1)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}};
      const line=(x,y,xx,yy,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();};
      const ink='#28283b',faces=['#e7a979','#f8c594','#ad725c','#f1c8aa'];
      for(let row=0;row<2;row++)for(let i=0;i<(row?23:16);i++){
        const phase=t*(3.8+i%4*.33)+i*2.39+row*1.7;
        const jump=shock?0:Math.max(0,Math.sin(phase))*(excited?22:5+i%3*2);
        const x=(row?19:41)+i*(row?57:80)+(shock?0:Math.sin(phase*.7)*3);
        const y=(row?541:514)-jump,skin=faces[(i+row)%4];
        ctx.save();if(!row)ctx.globalAlpha=.85;
        // Shoulders, neck, hair, eyes and bent elbows remain legible at 512px.
        roundRect(x-12,y-24,25,39,6,['#327f89','#cf6b77','#6a608d','#d8a057','#608469'][(i+row)%5],ink,2);
        const hands=shock?y-29:y-42-(excited?12:0)-Math.sin(phase+1)*7;
        for(const side of [-1,1]){
          const ex=x+side*(shock?14:23),ey=shock?y-14:y-26-Math.cos(phase)*4;
          const hx=x+side*(shock?11:26),hy=hands+(side===1?Math.sin(phase)*9:0);
          ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+side*10,y-18);ctx.lineTo(ex,ey);ctx.lineTo(hx,hy);ctx.stroke();
          ctx.strokeStyle=skin;ctx.lineWidth=4;ctx.stroke();oval(hx,hy,3,4,skin,ink,1);
        }
        oval(x,y-35,10,12,skin,ink,2);oval(x-1,y-45,10,4,'#332b44',null);
        line(x-4,y-36,x-3,y-36,ink,2);line(x+4,y-36,x+5,y-36,ink,2);
        if(shock)oval(x,y-29,3,4,'#48283b',null);else {line(x-3,y-29,x+3,y-29,'#fff1cf',2);}
        ctx.restore();
      }
      if(excited)for(let i=0;i<28;i++){
        const age=(now-this.started+i*.063)%1.5,x=(i*179+37)%1280;
        ctx.save();ctx.translate(x+Math.sin(age*5+i)*14,445-age*65+age*age*32);ctx.rotate(t*4+i);
        ctx.fillStyle=['#ffd166','#fb6c86','#6de4d5'][i%3];ctx.fillRect(-2,-3,4,6);ctx.restore();
      }
    }
  };

  const stageCanvas=document.createElement('canvas');stageCanvas.width=W;stageCanvas.height=H;
  const stageContext=stageCanvas.getContext('2d',{alpha:false});let stagePaintAt=-Infinity,stageQuality=0;
  const crowdCanvas=document.createElement('canvas');crowdCanvas.width=W;crowdCanvas.height=H;
  const crowdContext=crowdCanvas.getContext('2d');let stageKey='';
  function drawStage(t) {
    // Rasterize the detailed market only on an actual scene/locale/tier change.
    // Keep all 39 animated spectators on a separate transparent surface.
    const key=[game.screen==='title',I18n.language,game.quality].join(':');
    if(key!==stageKey){const screenContext=ctx;ctx=stageContext;paintStage(t);ctx=screenContext;stageKey=key;}
    if(t-stagePaintAt>=1/(game.quality<1?12:24)||t<stagePaintAt||stageQuality!==game.quality){
      const screenContext=ctx;ctx=crowdContext;ctx.clearRect(0,0,W,H);Crowd.draw(t);ctx=screenContext;stagePaintAt=t;stageQuality=game.quality;
    }
    ctx.drawImage(stageCanvas,0,0);ctx.drawImage(crowdCanvas,0,0);
  }
  function paintStage(t) {
    const ink='#20233d';
    const poly=(points,fill,stroke=ink,lw=3)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}};
    const line=(x,y,xx,yy,c=ink,w=3)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();};
    const oval=(x,y,rx,ry,fill,stroke=ink,lw=2)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}};
    const sky=ctx.createLinearGradient(0,0,0,580);sky.addColorStop(0,'#102744');sky.addColorStop(.65,'#264d6c');sky.addColorStop(1,'#9a7984');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    // Distant alley: cool blue silhouettes and warm occupied windows.
    ctx.save();ctx.translate(Math.sin(t*.12)*3,0);
    for(let i=0;i<13;i++){const x=70+i*93,h=90+(i*43)%145,top=130+(i*37)%95;poly([[x,top],[x+73,top+15],[x+73,510],[x,510]],i%2?'#3b6585':'#466b98',null);ctx.fillStyle='#2a4b70';ctx.fillRect(x+4,top,72,8);for(let r=0;r<8;r++)for(let c=0;c<3;c++){ctx.fillStyle=(i+r+c)%4===0?'#ffe5a0':'#6db1ba';ctx.globalAlpha=.45;ctx.fillRect(x+9+c*21,top+28+r*32,10,15);}ctx.globalAlpha=1;}
    // Receding architecture frames the playable street rather than filling it with boxes.
    poly([[0,0],[375,118],[430,521],[0,569]],'#9d6557');poly([[1280,0],[947,122],[864,527],[1280,565]],'#39727c');
    poly([[0,0],[359,86],[375,122],[0,39]],'#6d4148');poly([[1280,0],[956,91],[947,124],[1280,43]],'#2c748e');
    for(let side=0;side<2;side++){ctx.save();if(side){ctx.translate(1280,0);ctx.scale(-1,1);}for(let row=0;row<3;row++){const yy=72+row*93;for(let col=0;col<4;col++){const x=14+col*83,y=yy+col*19;poly([[x,y],[x+54,y+11],[x+54,y+66],[x,y+55]],row%2?'#ffe5a1':'#346079');poly([[x+5,y+5],[x+26,y+9],[x+26,y+30],[x+5,y+26]],'#ffd37a',null);line(x+29,y+7,x+29,y+59,'#714b52',3);line(x+3,y+32,x+51,y+43,'#714b52',3);}}for(let j=0;j<5;j++)line(4,92+j*92,354,165+j*66,'#934d53',2);ctx.restore();}
    ctx.restore();
    // A real distant skewer stall replaces the empty triangular road prop.
    roundRect(520,356,221,164,4,'#315568',ink,3);
    roundRect(530,366,201,88,3,'#f6c476',ink,3);
    for(let i=0;i<6;i++){line(548+i*31,392,548+i*31,443,'#f1dfaa',3);for(let j=0;j<3;j++)oval(548+i*31,400+j*13,8,5,j%2?'#81a548':'#bc583c',ink,1);}
    poly([[510,353],[750,353],[766,378],[495,378]],'#d74955');
    for(let i=0;i<8;i++)poly([[515+i*30,354],[529+i*30,354],[530+i*30,378],[509+i*30,378]],'#ffd28a',null);

    roundRect(519,465,222,18,2,'#d39358',ink,3);
    for(let i=0;i<4;i++)roundRect(532+i*52,490,38,26,2,'#936447',ink,2);roundRect(548,480,170,39,4,'#30283b','#e9b65f',3);text('BBQ SKEWERS',633,494,18,'#ffc052','center',1000,ink,2);text('SATAY 15 · GRILL 25',633,510,10,'#ffdc98','center',800,ink,0);
    for(let side=0;side<2;side++){ctx.save();if(side){ctx.translate(W,0);ctx.scale(-1,1);}for(let j=0;j<3;j++){const x=366+j*32,y=286+j*27;poly([[x,y],[x+20,y+7],[x+23,y+92],[x+3,y+85]],j%2?'#e95e7a':'#ffd285',ink,2);line(x+8,y+17,x+12,y+69,j%2?'#ffe4b8':'#a85c5c',3);}ctx.restore();}
    roundRect(511,156,258,45,6,'#273d5b','#fdd176',3);text('NIGHT MARKET',640,180,24,'#ffe9a7','center',1000,'#27334c',2);
    // Shop signs sit high at the street edges, clear of heads and menu labels.
    const sign=(x,y,w,label,sub,color,angle)=>{ctx.save();ctx.translate(x,y);ctx.rotate(angle);roundRect(0,0,w,83,8,'#242c49',ink,5);roundRect(5,5,w-10,73,5,'#272640',color,2);ctx.shadowColor=color;ctx.shadowBlur=game.quality<1?0:14;text(label,w/2,31,34,color,'center',1000,'#1b2338',3);if(label==='RAMEN'){oval(w-23,27,12,4,'#fff0ae','#64fff0',1);poly([[w-35,27],[w-29,40],[w-17,40],[w-11,27]],'#ca4b4e','#72fff0',1);for(let j=0;j<3;j++)line(w-29+j*5,26,w-24+j*5,13,'#fff0a0',1.5);}ctx.shadowBlur=0;text(sub,w/2,64,15,'#ffefb2','center',900,'#1e253b',2);ctx.restore();};
    sign(12,game.screen==='title'?43:196,258,'TACOS','— EXTRA SPICY!','#ff78c1',-.045);sign(1020,game.screen==='title'?99:196,246,'RAMEN','— 24H NOODLES','#80fff0',.045);
    // Stalls: painted timber, striped awnings, utensil rails and warm preparation areas.
    for(let side=0;side<2;side++){ctx.save();if(side){ctx.translate(W,0);ctx.scale(-1,1);}poly([[0,296],[356,332],[394,545],[0,560]],side?'#ba6c70':'#c78b59');poly([[0,307],[346,337],[364,453],[0,457]],'#ffe0a0');
      for(let j=0;j<11;j++)line(j*34,338+j*2,j*34+4,470,'#dba66c',2);
      poly([[0,278],[339,310],[374,348],[0,315]],side?'#f5c566':'#f28b58');for(let k=0;k<9;k++){const x=k*42;poly([[x,281+x*.093],[x+21,283+x*.093],[x+33,348],[x+10,346]],side?'#e54c65':'#f8df9b',null);}
      line(0,316,374,350,ink,5);line(11,320,11,546,ink,8);line(352,349,377,547,ink,8);
      // Hanging peppers and tools.
      for(let j=0;j<5;j++){const x=30+j*66,y=345+j*2;line(x,y-16,x,y+6,'#665348',2);ctx.save();ctx.translate(x,y+15+Math.sin(t*1.9+j)*2);ctx.rotate(.14*Math.sin(t+j));poly([[-7,-10],[9,-7],[8,14],[-2,28],[-10,9]],j%3===0?'#ed4a4f':j%3===1?'#f5bd45':'#65b75d');line(-1,-13,3,-20,'#3f774e',4);ctx.restore();}
      poly([[0,467],[381,465],[392,493],[0,500]],'#ffc478');poly([[0,500],[392,493],[390,552],[0,568]],side?'#307d85':'#b9574a');for(let j=0;j<10;j++)line(j*42,502,j*42,562,side?'#225565':'#873e43',2);
      // Produce, tacos and plates fill counters.
      for(let k=0;k<12;k++){const x=14+k*29;oval(x,477+Math.sin(k)*4,15,10,['#f6c951','#f28746','#85bd4f','#e75d52'][k%4]);line(x-9,473,x+5,475,'#ffe6a0',2);}
      for(let k=0;k<3;k++){const x=52+k*106;oval(x,450,35,8,'#dfe2c6');oval(x,439,27,10,'#eff1cf');poly([[x-25,439],[x-16,457],[x+19,457],[x+28,439]],k%2?'#e64c54':'#2b9ba4');line(x+9,433,x+22,401,'#f6e1a7',3);line(x+16,433,x+31,404,'#f6e1a7',3);}
      for(let j=0;j<3;j++){ctx.strokeStyle='#fff7d2';ctx.lineWidth=4;ctx.globalAlpha=.4;const x=71+j*108,y=423;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+17,y-22,x-19,y-39,x+Math.sin(t*2+j)*10,y-69);ctx.stroke();ctx.globalAlpha=1;}
      ctx.restore();}
    // Rear truck, with a real serving window, taco drawings, and a priced menu board.
    ctx.save();ctx.translate(777,371);poly([[0,29],[239,29],[273,63],[303,63],[326,106],[326,180],[0,180]],'#23aaa0',ink,5);poly([[245,66],[285,69],[307,107],[245,107]],'#b2ece1',ink,4);poly([[250,75],[277,76],[292,98],[250,98]],'#6caab2',null);roundRect(8,47,214,82,8,'#194c5b',ink,4);ctx.fillStyle='#ffdd88';ctx.fillRect(19,57,191,62);for(let j=0;j<3;j++){oval(47+j*62,85,24,15,'#d99238');oval(47+j*62,78,22,7,'#6fb650');oval(43+j*62,78,6,4,'#eb5147',null);}ctx.fillStyle='#e64b63';ctx.fillRect(7,130,228,15);line(19,151,217,151,'#b6e8c2',4);

    for(const x of [54,275]){oval(x,178,27,27,'#263142',ink,4);oval(x,178,13,13,'#a5c5bd',ink,2);oval(x-3,175,4,4,'#f7ecd0',null);}
    roundRect(106,63,105,58,3,'#fff0bd','#b75e42',2);text('MENU',158,73,12,'#a53a38','center',1000,'#fff1b9',0);text('TACO   20',158,90,12,'#3c4050','center',900,'#fff1b9',0);text('SALSA   5',158,108,12,'#3c4050','center',900,'#fff1b9',0);ctx.restore();
    // Hanging tacos, chili garlands, neon cups and paper lanterns, as in ref-00.
    for(let side=0;side<2;side++){ctx.save();if(side){ctx.translate(W,0);ctx.scale(-1,1);}
      for(let j=0;j<4;j++){const x=23+j*72,y=359;line(x,y-31,x,y,'#372c38',2);ctx.save();ctx.translate(x,y+10);ctx.rotate((j-1)*.15);
        if(!side){oval(0,0,18,22,'#6dba52',ink,2);ctx.beginPath();ctx.arc(0,3,22,Math.PI,TAU);ctx.lineTo(22,10);ctx.quadraticCurveTo(0,21,-22,10);ctx.closePath();ctx.fillStyle='#ffd56b';ctx.fill();ctx.stroke();for(let n=0;n<5;n++)oval(-13+n*6,-4-Math.sin(n)*6,3,3,n%2?'#ef5746':'#87c84f',null);}
        else{for(let k=0;k<5;k++)line(-10+k*5,15,-16+k*7,-29-k%2*8,'#469e60',4);line(-10,15,11,15,'#fff0ad',5);}
        ctx.restore();}
      ctx.save();if(side){ctx.translate(134,0);ctx.scale(-1,1);}roundRect(17,400,101,49,3,'#463246','#d29d65',2);text('BBQ',67,414,17,'#ffbe55','center',1000,ink,1);text('SKEWERS 15',67,435,12,'#ffda8d','center',900,ink,1);ctx.restore();
      // Woven produce crates below the counters; cucumbers, tomatoes, limes and cabbage.
      for(let j=0;j<2;j++){const x=15+j*122;roundRect(x,504,112,46,2,'#b9814f',ink,3);for(let k=0;k<4;k++)line(x+4,512+k*9,x+106,512+k*9,'#714b38',2);for(let k=0;k<6;k++){oval(x+12+k*17,502-(k%2)*7,12,10,j?'#dc5044':'#87ba44',ink,1);line(x+10+k*17,498-(k%2)*7,x+15+k*17,490-(k%2)*7,'#527d32',2);}}
      for(let j=0;j<4;j++){ctx.save();ctx.translate(53+j*22,519-j%2*6);ctx.rotate(-.7);oval(0,0,6,21,'#45865a',ink,1);line(-2,-15,-2,15,'#9bc86b',2);ctx.restore();}
      oval(235,499,19,15,'#a7c269',ink,2);for(let j=0;j<4;j++){ctx.strokeStyle='#dce2a0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(221+j*6,510);ctx.quadraticCurveTo(214+j*9,479,249,500+j*3);ctx.stroke();}
      ctx.restore();}
    const cup=(x,y)=>{ctx.save();ctx.translate(x,y);roundRect(-26,-43,52,84,6,'#30253e','#ff7bc4',3);poly([[-14,-11],[15,-11],[11,27],[-9,27]],'#f0baaa','#ff8cd4',2);line(0,-10,10,-32,'#8bfff2',3);for(let j=0;j<6;j++)oval(-6+j%3*7,13+Math.floor(j/3)*7,2,2,'#422e50',null);line(-15,-15,16,-15,'#ffabdd',3);ctx.restore();};
    cup(808,325);cup(1187,491);roundRect(1073,454,192,37,3,'#302a43','#ff70bd',2);text('BUBBLE TEA',1169,473,20,'#ff83ce','center',1000,ink,2);
    for(const [x,y,col] of [[289,287,'#ffd76c'],[981,284,'#ef5263'],[1237,317,'#fff3cf']]){line(x,y-31,x,y-8,ink,3);oval(x,y+21,19,33,col,ink,3);for(let k=-2;k<=2;k++)line(x-14,y+21+k*10,x+14,y+21+k*10,'#ffe4a96a',2);line(x-9,y-12,x+9,y-12,ink,4);line(x-9,y+55,x+9,y+55,ink,4);if(x===289){ctx.strokeStyle='#d34d5f';ctx.lineWidth=3;ctx.beginPath();for(let j=0;j<36;j++){const a=j*.28,r=j*.33;ctx.lineTo(x+Math.cos(a)*r,y+21+Math.sin(a)*r);}ctx.stroke();}else text('ら',x,y+20,23,'#244376','center',900,'#ffe4aa',1);}
    // Warm bulbs and ribbed paper lanterns: the brightest rhythm in the composition.
    ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,152);ctx.quadraticCurveTo(640,285+game.lanternSway*.3,1280,148);ctx.stroke();
    for(let i=0;i<15;i++){const x=18+i*89,y=151+Math.sin(x/W*Math.PI)*66+Math.sin(t*2+i)*2+game.lanternSway*.35*Math.sin(i);line(x,y,x,y+12,ink,2);const c=['#ffad55','#ff5c87','#56e4d5'][i%3];ctx.shadowColor=c;ctx.shadowBlur=game.quality<1?0:20;oval(x,y+29,13,20,c,ink,2);ctx.shadowBlur=0;for(let j=-1;j<=1;j++)line(x-10,y+29+j*8,x+10,y+29+j*8,'#fff0b5',1);oval(x-3,y+25,3,11,'#fff0b5',null);}
    ctx.strokeStyle='#242535';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,192);ctx.quadraticCurveTo(640,345,1280,191);ctx.stroke();
    for(let i=0;i<19;i++){const x=32+i*68,y=192+Math.sin(x/W*Math.PI)*75;line(x,y-1,x,y+12,ink,2);ctx.shadowColor='#ffbe57';ctx.shadowBlur=game.quality<1?0:13;oval(x,y+16,5,8,'#fff1ad','#e6b260',1);ctx.shadowBlur=0;}
    // Nameboard sits in the negative space between fighters, above pan and noodle arcs.
    if(game.screen!=='title'){roundRect(515,210,250,30,4,'#204f39','#c6cf66',3);text('EL TACO TRUCK',640,225,20,'#efff89','center',1000,'#254b35',2);}
    // Warm cobblestones and puddles catch neon, with perspective converging into the alley.
    const floor=ctx.createLinearGradient(0,558,0,H);floor.addColorStop(0,'#d49983');floor.addColorStop(.4,'#b88078');floor.addColorStop(1,'#705d79');ctx.fillStyle=floor;ctx.fillRect(0,558,W,162);line(0,561,W,561,'#f9c999',4);
    for(let row=0;row<7;row++){const yy=562+row*18,h=12+row*1.3,step=45+row*8;for(let x=-step;x<W+step;x+=step){const xx=x+(row%2?step/2:0);roundRect(xx+Math.sin(row*9+x)*1.5,yy+Math.sin(x*.07+row)*2,step-6+Math.cos(x)*2,h-1,4+Math.sin(x*.3),['#817b78','#968979','#777981','#a3937b'][(Math.floor(x/step)+row+40)%4],'#695b6a',1);line(xx+7,yy+2,xx+step-13,yy+2,'#c3ad8b',1);}}
    for(let i=0;i<24;i++){const x=14+(i*137)%1250,y=573+(i*37)%128;ctx.save();ctx.translate(x,y);ctx.rotate(i*.7);if(i%3===0){ctx.beginPath();ctx.moveTo(-12,-3);ctx.bezierCurveTo(-6,11,15,7,16,-6);ctx.quadraticCurveTo(5,1,-12,-3);ctx.fillStyle='#df3f38';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.stroke();line(-12,-3,-15,-8,'#579348',3);}else if(i%3===1){poly([[-9,0],[-2,-6],[9,-3],[13,3],[3,5],[-3,2]],'#c4d27a',ink,1);line(-4,1,8,-1,'#718b4b',1);}else poly([[-7,0],[0,-3],[8,1],[2,4]],'#e6b26f',ink,1);ctx.restore();}
    for(const x of [19,1263]){oval(x,704,47,34,'#9eb555',ink,3);for(let j=0;j<5;j++){ctx.strokeStyle=j%2?'#e4e4a7':'#5b783e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-33+j*9,715);ctx.quadraticCurveTo(x-35+j*14,664,x+30,697+j*4);ctx.stroke();}}
    ctx.save();for(let i=0;i<8;i++){const x=991+i*39,y=552-Math.sin(t*.8+i)*12;ctx.globalAlpha=.14;oval(x,y,30+i%3*8,13+i%2*9,'#fff0d5',null);oval(x-9,y-15,15,19,'#fff0d5',null);}ctx.restore();
    ctx.save();ctx.globalAlpha=.4;ctx.strokeStyle='#fff4da';ctx.lineWidth=9;ctx.lineCap='round';for(let i=0;i<7;i++){const x=20+i*210,y=593+(i%3)*30;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+39,y-17,x-35,y-30,x+Math.sin(t*1.6+i)*18,y-67);ctx.stroke();}ctx.restore();

  }

  function skinPalette(id) {
    const f=FIGHTERS[id], skin=f.skins.find(s=>s.id===store.equipped[id]);
    return skin ? { main:skin.primary, dark:skin.secondary, light:skin.accent, skin } : {main:id==='ronin'?'#267bb0':f.color,dark:id==='ronin'?'#184569':f.dark,light:id==='ronin'?'#73c3dd':f.light,skin:null};
  }
  const idleArt=new Map();
  function drawCharacter(f,idx,t,mini=false) {
    const idle=!mini&&!f.action&&!f.superMove&&!f.stun&&!f.y&&!f.moving&&!f.crouch&&!f.blocking&&!(f.guardBlend>0)&&!(f.crouchBlend>0)&&!f.down&&!f.jumpPrep&&!f.landing&&game.screen!=='roundResult';
    if(!idle){paintCharacter(f,idx,t,mini);return;}
    const key=[f.id,f.facing,idx,f.meter>=3,store.equipped[f.id],game.quality,!!f.showcase].join(':');
    let frame=idleArt.get(key);if(!frame){const surface=document.createElement('canvas');surface.width=800;surface.height=720;frame={surface,context:surface.getContext('2d'),at:-Infinity};idleArt.set(key,frame);}
    if(t-frame.at>=1/12||t<frame.at){const screenContext=ctx;ctx=frame.context;ctx.clearRect(0,0,800,720);paintCharacter({...f,x:350},idx,t,false);ctx=screenContext;frame.at=t;}
    ctx.drawImage(frame.surface,f.x-350,0);
  }
  const characterPaths=new Map();
  // Fixed-length two-bone limbs: reach is capped before solving the elbow/knee.
  function jointChain(root,target,upper,lower,bend=1) {
    let dx=target[0]-root[0],dy=target[1]-root[1],d=Math.hypot(dx,dy)||.001;
    const reach=clamp(d,Math.abs(upper-lower)+1,upper+lower-5);
    dx/=d;dy/=d;const end=[root[0]+dx*reach,root[1]+dy*reach];
    const along=(upper*upper-lower*lower+reach*reach)/(2*reach),h=Math.sqrt(Math.max(0,upper*upper-along*along));
    return [root,[root[0]+dx*along-dy*h*bend,root[1]+dy*along+dx*h*bend],end];
  }
  const easePose=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  // V11 anatomical silhouette rig. All points are in facing-local floor coordinates; the
  // controller alone owns world translation. Hip yaw and chest yaw are separate
  // channels, with three curved spine segments between them.
  function fighterPose(f) {
    const a=f.action,af=a?.ageF||0,t=game.simTime||0,titan=f.id==='titan';
    const roundhouse=!!(a?.kind==='special'&&a.ender&&a.limb===4);
    const wind=a?easePose(af/Math.max(1,a.startup))*(af<a.startup+a.active?1:1-easePose((af-a.startup-a.active)/Math.max(1,a.recovery))):0;
    const hold=a&&a.limb!==1?2:0;
    const ext=a?(af<a.startup?(roundhouse?easePose((af-a.startup+2)/2):0):af<a.startup+a.active+hold?(roundhouse?1:easePose((af-a.startup+1)/2)):1-easePose((af-a.startup-a.active-hold)/Math.max(1,a.recovery-hold))):0;
    const crouch=f.crouchBlend??(f.crouch?1:0),guard=f.guardBlend??(f.blocking?1:0);
    const phase=f.walkPhase||0,gait=f.moving?Math.sin(phase):0;
    const breath=Math.sin(t*TAU/2.4+(f.index||0)*.9);
    const pose={bodyY:(titan?7:5)+crouch*43+(f.jumpPrep?18:0)+(f.landing||0)/.12*15,
      lean:titan?.25:.22,hipYaw:-.40,chestYaw:.64,curve:-.04,headTurn:0,rotation:0,
      shift:0,ext,wind,breath,hands:titan?[[64,-232],[-9,-231]]:[[61,-234],[-10,-233]],
      feet:titan?[[76,-8],[-58,-8]]:[[70,-8],[-53,-8]],chamber:0};
    // A low, staggered guard keeps both knees loaded. Breathing is visible in
    // the chest and fists over a complete idle loop without lifting planted feet.
    pose.bodyY+=breath*2.8;pose.headTurn=breath*.035;
    pose.hands=pose.hands.map(([x,y],i)=>[x+breath*(i?2:3),y+breath*3.2]);
    pose.bodyY+=guard*9;pose.lean-=guard*.08;pose.shift-=guard*5;
    pose.hands=pose.hands.map(([x,y],i)=>[x-guard*(i?-2:8),y-guard*(i?2:6)]);
    if(f.moving){
      // Opposite half-cycles: the lead foot goes first, the rear follows. Each
      // support half moves backwards relative to the root, each swing lifts.
      pose.feet=pose.feet.map(([x,y],i)=>{const q=phase+i*Math.PI;return [x+Math.sin(q)*24,y-Math.max(0,Math.cos(q))*17];});
      pose.bodyY+=5*Math.cos(phase*2);pose.shift+=gait*9;
      pose.lean+=.08;pose.hipYaw+=gait*.16;pose.chestYaw-=gait*.13;
    }
    if(f.y>0){pose.feet=[[48,-58],[-26,-72]];pose.bodyY+=8;}
    if(a){
      const load=wind*(1-ext),turn=(a.limb===2||a.limb===4?1:-1);
      const guardHands=titan?[[64,-232],[-9,-231]]:[[61,-234],[-10,-233]];
      pose.hands=pose.hands.map((pt,i)=>pt.map((n,j)=>mix(n,guardHands[i][j]+(j===0?(i?0:breath*2):breath*2),ext)));
      // The pelvis begins loading before the chest; extension follows on the
      // existing contact frames, so the combat simulation is unchanged.
      pose.hipYaw+=turn*(.64*load-.82*ext);pose.chestYaw-=turn*(.52*load-.88*ext);
      pose.shift+=17*ext-12*load;pose.lean+=.17*ext-.08*load;pose.curve-=.12*load;
      if(roundhouse){
        // Chamber the rear knee close, then pivot through the hip and extend
        // along a nearly level line. The torso follows the kick and the hands
        // stay fixed at the face instead of counterbalancing like loose arms.
        const chamber=easePose(af/Math.max(1,a.startup*.65))*(af<a.startup+a.active?1:1-easePose((af-a.startup-a.active)/Math.max(1,a.recovery)));
        pose.feet[1]=[mix(mix(pose.feet[1][0],48,chamber),174,ext),mix(mix(-8,-116,chamber),-145,ext)];
        pose.feet[0]=[mix(pose.feet[0][0],42,ext),-8];
        pose.bodyY+=5*load+21*ext;
        pose.hipYaw=-.40-.32*load+1.08*ext;
        pose.chestYaw=.64-.12*load+.36*ext;
        pose.lean+=.08*load+.16*ext;
        pose.curve=-.04-.04*load;
        pose.shift+=10*ext-4*load;
        pose.hands=guardHands.map(([x,y],i)=>[x+(i?0:breath*2),y+breath*2]);
      }
      if(a.kind==='throw'||a.kind==='command'||a.kind==='lasso'){
        pose.hands=[[mix(83,133,ext),mix(-276,-249,ext)],[mix(32,113,ext),mix(-292,-263,ext)]];pose.bodyY+=12*load;
      }
      if(a.limb===1)pose.hands[0]=[mix(35,145,ext),mix(-243,-273,ext)];
      if(a.limb===2){
        const hook=a.chain===3||a.hook;
        pose.hands[1]=a.uppercut?[mix(18,17,load)+65*ext,mix(-292,-214,load)-118*ext]:hook?[mix(32,126,ext),mix(-292,-267,ext)]:[mix(-38,145,ext),mix(-245,-267,ext)];
        if(a.uppercut){pose.bodyY+=32*load-8*ext;pose.curve=.13*load-.09*ext;}
      }
      if(a.limb===3||a.limb===4){
        const i=a.limb===3?0:1,base=pose.feet[i],ch=easePose(af/Math.max(1,a.startup*.65))*(af<a.startup+a.active?1:1-easePose((af-a.startup-a.active)/Math.max(1,a.recovery)));
        pose.chamber=ch*(1-ext);pose.bodyY+=9*load;pose.shift-=10*ext;
        const folded=a.low?[26,-65]:a.knee?[46,-127]:roundhouse?[48,-116]:[32,-137];
        const strike=a.knee?[64,-137]:a.low?[155,-28]:a.limb===3?[95,-275]:[164,-210];
        if(!roundhouse)pose.feet[i]=[mix(mix(base[0],folded[0],ch),strike[0],ext),mix(mix(base[1],folded[1],ch),strike[1],ext)];
        // The supporting leg loads under the pelvis, never locks upright.
        if(!roundhouse)pose.feet[1-i]=[mix(pose.feet[1-i][0],-25,ext),-8];
        if(!roundhouse){pose.lean-=.30*ext;pose.curve=-.10*ext;}
        if(a.launcher){
          // Launcher preparation sinks under the hips; its active follow-through
          // drives upward with an open back-arc and counterbalancing arms.
          pose.bodyY+=29*load+20*ext;pose.lean-=.28*ext;pose.curve-=.63*ext;
          pose.hipYaw-=.22*ext;pose.chestYaw+=.34*ext;
          pose.hands[0]=[mix(58,104,ext),mix(-254,-326,ext)];
          pose.hands[1]=[mix(4,-82,ext),mix(-267,-222,ext)];
        }
      }
      if(a.kind==='dash'){
        const q=af/14*Math.PI*2,back=(a.direction||1)<0;
        pose.bodyY+=12+10*Math.cos(q);pose.shift+=(back?-8:14);pose.lean+=back?-.13:.20;
        pose.feet=[[50+Math.sin(q)*20,-8-Math.max(0,Math.sin(q))*19],[-46-Math.sin(q)*16,-8-Math.max(0,-Math.sin(q))*15]];
        pose.hipYaw-=Math.sin(q)*.12;pose.chestYaw+=Math.sin(q)*.10;
      }
      if(af>=a.startup+a.active){const recovery=easePose((af-a.startup-a.active)/Math.max(1,a.recovery));const guardHands=titan?[[64,-232],[-9,-231]]:[[61,-234],[-10,-233]];pose.hands=pose.hands.map((pt,i)=>pt.map((n,j)=>mix(n,guardHands[i][j]+(j===0?(i?0:breath*2):breath*2),recovery)));}
      if(a.fromPose&&af<2){const w=easePose(af/2);for(const k of ['hands','feet'])pose[k]=pose[k].map((pt,i)=>pt.map((n,j)=>mix(a.fromPose[k][i][j],n,w)));for(const k of ['bodyY','lean','hipYaw','chestYaw','curve','shift'])if(Number.isFinite(a.fromPose[k]))pose[k]=mix(a.fromPose[k],pose[k],w);}
    }
    if(f.superMove){
      const m=f.superMove,q=m.age,last=m.next.filter(at=>at<=q).at(-1)??-.5,next=m.next.find(at=>at>q)??m.duration;
      const hit=Math.max(0,1-(q-last)/.22),load=Math.max(0,1-(next-q)/.20);
      pose.bodyY+=24*load;pose.shift+=16*hit;pose.lean+=.15*hit-.13*load;
      pose.hipYaw=-.40+.75*hit;pose.chestYaw=.52-.72*hit;pose.curve=.18*load;
      pose.hands=[[mix(98,157,hit),-277+22*load],[2-12*load,-294+15*load]];
      // Intro and every impact use the same loaded, staggered base as combat.
      pose.feet=[[52,-8],[-49,-10]];
    }
    if(f.stun>0&&!f.launched&&!f.down){
      const age=Math.max(0,t-(f.hurtAt??t)),r=Math.max(0,1-age/(f.hurtHeavy?.28:.18));
      pose.lean=-.22*r;pose.curve=-.42*r;pose.headTurn=-.25*r;pose.shift=-8*r;
      pose.hands=[[90,-259],[3,-271]];pose.bodyY+=8*r;
    }
    if(f.crumpleUntil>t&&!f.launched&&!f.down){const c=Math.sin(clamp((t-(f.hurtAt||t))/.37,0,1)*Math.PI);pose.bodyY+=36*c;pose.lean=.32*c;pose.curve=.44*c;pose.headTurn=.30*c;pose.hands=[[83,-235],[27,-252]];}
    if(f.launched){
      pose.rotation=-1.2-Math.min(4,f.juggleHits||0)*.22;pose.bodyY=10;pose.lean=-.27;pose.curve=-.86;pose.headTurn=-.68;
      pose.feet=[[66,-41],[-36,-18]];pose.hands=[[105,-170],[-94,-205]];
    }
    if(f.down){pose.rotation=-Math.PI/2;pose.bodyY=10;pose.lean=.18;pose.curve=-.58;pose.headTurn=-.32;pose.feet=[[28,43],[-19,39]];pose.hands=[[-25,-143],[-57,-136]];}
    if(game.screen==='roundResult'&&!f.down&&!f.launched){
      if(f.index===game.lastRoundWinner){pose.hands=[[69,-347],[17,-310]];pose.chestYaw=.37;}
      else {pose.bodyY+=27;pose.curve=.30;pose.headTurn=.20;pose.hands=[[73,-267],[25,-279]];}
    }
    return solveFighterRig(f,pose);
  }
  function solveFighterRig(f,pose){
    const titan=f.id==='titan',hip=[pose.shift,-132+pose.bodyY],yaw=pose.hipYaw;
    const hips=[[hip[0]+13*Math.cos(yaw),hip[1]+2*Math.sin(yaw)],[hip[0]-13*Math.cos(yaw),hip[1]-2*Math.sin(yaw)]];
    const spine=[hip];let angle=pose.lean;
    for(const length of [39,42,31]){angle+=pose.curve/3;const last=spine.at(-1);spine.push([last[0]+Math.sin(angle)*length,last[1]-Math.cos(angle)*length]);}
    const chest=spine[2],neck=spine[3],spread=(titan?32:27)*Math.cos(pose.chestYaw);
    const shoulders=[[neck[0]+spread,neck[1]+10+8*Math.sin(pose.chestYaw)],[neck[0]-spread*.72,neck[1]+7-8*Math.sin(pose.chestYaw)]];
    const legs=[],arms=[];
    for(let i=0;i<2;i++){
      // Both knees share the facing-forward pole. The old rig used opposite
      // poles and projected a frontal V. Here the pelvis is staggered in depth.
      const roundhouse=f.action?.kind==='special'&&f.action?.ender&&f.action?.limb===4;
      const rawFoot=pose.feet[i],foot=roundhouse&&i===1?[mix(rawFoot[0],hips[i][0]+168,pose.ext),mix(rawFoot[1],hips[i][1],pose.ext)]:rawFoot,dx=foot[0]-hips[i][0],dy=foot[1]-hips[i][1],d=Math.hypot(dx,dy)||1,reach=clamp(d,2,168),along=(86*86-85*85+reach*reach)/(2*reach),h=Math.sqrt(Math.max(0,86*86-along*along)),ux=dx/d,uy=dy/d;
      const kneePole=f.down?-1:1;
      const chain=[hips[i],[hips[i][0]+ux*along+uy*h*kneePole,hips[i][1]+uy*along-ux*h*kneePole],[hips[i][0]+ux*reach,hips[i][1]+uy*reach]];legs.push(chain);
      if(f.action?.knee&&i===0){const w=Math.max(.58,pose.wind*.85,pose.ext),r=hips[i],k=[r[0]+mix(30,60,w),r[1]-Math.sqrt(86*86-mix(30,60,w)**2)];legs[i]=[r,k,[k[0]-18,k[1]+Math.sqrt(85*85-18*18)]];}
      let target=[pose.hands[i][0]+pose.shift,pose.hands[i][1]+pose.bodyY];
      const punch=f.action&&((f.action.limb===1&&i===0)||(f.action.limb===2&&i===1&&!f.action.uppercut&&!f.action.hook&&f.action.chain!==3));
      if(punch){const w=pose.ext;shoulders[i][0]+=12*w;shoulders[i][1]-=8*w;target=[mix(target[0],shoulders[i][0]+97,w),mix(target[1],shoulders[i][1]-8,w)];}
      const chainArm=jointChain(shoulders[i],target,53,49,f.down?1:(i===0?1:-1));arms.push(chainArm);
    }
    const head=[neck[0]+Math.sin(angle+pose.headTurn)*23,neck[1]-Math.cos(angle+pose.headTurn)*23];
    return {...pose,hips,spine,shoulders,legs,arms,head,headAngle:angle+pose.headTurn,hands:arms.map(c=>c[2]),feet:legs.map(c=>c[2]),rigVersion:11};
  }
  // Draw from the solved skeleton, in depth order. Clothing follows the curved
  // spine instead of rotating a single frontal cutout about its waist.
  function paintCharacter(f,idx,t,mini=false) {
    const titan=f.id==='titan',spec=FIGHTERS[f.id],pal=f.palette||skinPalette(f.id),s=(mini?.48:1)*spec.scale;
    const pose=fighterPose(f),a=f.action,kind=f.superMove?'super':f.stun?'hurt':a?.kind||'idle',roundhouse=!!(a?.kind==='special'&&a.ender&&a.limb===4);
    const ink='#22243a',skin=titan?'#efb07e':'#efb485',shade=titan?'#ce805e':'#ce8566',light='#ffe0ac';
    const poly=(pts,fill,stroke=ink,lw=3)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}};
    const line=(x,y,xx,yy,c=ink,w=3)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();};
    const oval=(x,y,rx,ry,fill,stroke=ink,lw=3)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}};
    const shape=(d,fill,stroke=ink,lw=3)=>{const path=characterPaths.get(d)||new Path2D(d);if(characterPaths.size<600)characterPaths.set(d,path);ctx.fillStyle=fill;ctx.fill(path);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke(path);}};
    const taco=(x,y,k)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);poly([[-14,0],[-9,-12],[0,-17],[11,-11],[16,0]],'#ffd361',ink,2);poly([[-12,-1],[-8,-7],[-3,-4],[2,-9],[7,-5],[12,-2]],'#65ab52',null);oval(-5,-4,3,2,'#ed5f49',null);oval(5,-3,3,2,'#ed5f49',null);ctx.restore();};
    const bowl=(x,y,k)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(0,0,12,4,'#f6d792',ink,1);shape('M-12 0 Q-9 14 0 14 Q10 12 12 0Z','#f8e3b4',ink,1);line(-8,6,8,6,'#dd5749',2);for(let j=0;j<3;j++)line(-5+j*4,-1,-2+j*4,-10,'#ffe29a',1);ctx.restore();};
    // Curved muscle envelopes overlap at the articulation. No circular joints:
    // a deltoid/quadriceps belly tapers into an angular elbow or patellar ridge.
    const segment=(u,v,w0,w1,color,bulge=1)=>{
      const dx=v[0]-u[0],dy=v[1]-u[1],d=Math.hypot(dx,dy)||1;
      ctx.save();ctx.translate(...u);ctx.rotate(Math.atan2(dy,dx));
      shape(`M-3 ${-w0*.8} C${d*.17} ${-w0*1.18*bulge} ${d*.48} ${-w0*1.1*bulge} ${d*.72} ${-w1*1.18} Q${d*.94} ${-w1*.82} ${d+3} ${-w1*.65} L${d+4} ${w1*.6} Q${d*.83} ${w1*1.14} ${d*.64} ${w1*.93} C${d*.4} ${w0*.85} ${d*.14} ${w0} -3 ${w0*.65}Z`,color,ink,2.5);
      shape(`M4 ${w0*.38} Q${d*.36} ${w0*.66} ${d*.68} ${w1*.5} L${d} ${w1*.55} L${d} ${w1*.9} Q${d*.45} ${w0*1.08} 4 ${w0*.7}Z`,color===skin?shade:titan?'#bfb39e':pal.dark,null);
      ctx.beginPath();ctx.moveTo(d*.16,-w0*.55);ctx.quadraticCurveTo(d*.36,-w0*.85,d*.67,-w1*.6);ctx.strokeStyle=color===skin?light:titan?'#fff8e6':pal.light;ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
    };
    const trouser=titan?'#e9ddc4':'#30495e',coat=titan?(pal.skin?pal.main:'#fff0d5'):pal.main;
    ctx.save();ctx.translate(f.x,FLOOR-(f.y||0));ctx.scale(f.facing*s,s);ctx.lineJoin='round';ctx.lineCap='round';
    if(!mini){ctx.save();ctx.globalAlpha=.24;oval(0,(f.y||0)/s+5,titan?69:60,10,'#241e3a',null);ctx.restore();}
    if(f.superMove||game.simTime<(f.heatUntil||0))drawAura(f,t,spec);
    if(f.down){ctx.translate(0,-75);ctx.rotate(pose.rotation);ctx.translate(0,143);}
    else if(f.launched){ctx.translate(0,-155);ctx.rotate(pose.rotation);ctx.translate(0,155);}
    function leg(i){const c=pose.legs[i];
      segment(c[0],c[1],titan?25:20,13,trouser,1.05);
      segment(c[1],c[2],14,8,trouser,1.12);
      // Creases follow the flexion; the knee is the overlapping tapered volume.
      const k=c[1];line(k[0]-9,k[1]-4,k[0]+7,k[1]+2,titan?'#a29784':pal.dark,2);
      const foot=c[2];ctx.save();ctx.translate(...foot);
      if(a?.limb===4&&i===1)ctx.rotate(-pose.ext*.3);
      if(a?.launcher&&i===0)ctx.rotate(-pose.ext*.65);
      if((roundhouse&&i===0)||(!a&&f.moving&&i===1))ctx.rotate(-.16*(pose.ext||.5));
      const boot=titan?'#80513d':'#435d76';
      shape('M-11-19 Q-2-22 7-16 L10-7 Q29-7 31 1 L30 7 Q9 11-14 7 L-14-3Z',boot,ink,2.5);
      shape('M9-6 Q25-5 29 1 Q19 4 7 2Z',titan?'#ad7550':'#7593ac',null);
      line(-13,7,30,7,'#ead8bb',3);line(-5,-12,7,-8,'#dfc4a1',1.5);line(-4,-7,8,-4,'#dfc4a1',1.5);ctx.restore();
    }
    function arm(i){const c=pose.arms[i];
      segment(c[0],c[1],titan?21:17,11,coat,1.08);
      segment(c[1],c[2],titan?13:11,6.5,skin,1.12);
      const elbow=c[1];line(elbow[0]-4,elbow[1]+3,elbow[0]+5,elbow[1]+1,shade,1.8);
      ctx.save();ctx.translate(...c[2]);ctx.rotate(Math.atan2(c[2][1]-c[1][1],c[2][0]-c[1][0]));
      // Closed fist: wrist, squared metacarpal block, four knuckle facets and
      // folded thumb across the fingers. Its outline never becomes a ball.
      shape('M-9-6 L-2-9 Q1-13 6-12 L13-10 Q17-9 17-5 L18 5 Q17 10 12 10 L2 9 L-5 6 L-10 5Z',skin,ink,2.2);
      shape('M-2 3 Q2-2 7-1 L13 2 Q15 5 11 7 L4 5 L0 7Z',shade,ink,1.2);
      for(let j=0;j<3;j++)line(6+j*3.4,-9,7+j*3.4,-4,shade,1);
      line(3,-9,12,-8,light,1.8);ctx.restore();
    }
    if(roundhouse){leg(0);leg(1);}else{leg(1);leg(0);}arm(1);
    const spine=pose.spine,turn=Math.sin(pose.chestYaw),widths=titan?[31,34,43,32]:[25,28,35,27],left=[],right=[];
    for(let i=0;i<spine.length;i++){
      const prev=spine[Math.max(0,i-1)],next=spine[Math.min(3,i+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],d=Math.hypot(dx,dy)||1;
      const w=widths[i]*(i>1?1-.20*Math.abs(turn):1),slant=i>1?turn*9:Math.sin(pose.hipYaw)*4;
      left.push([spine[i][0]+dy/d*w,spine[i][1]-dx/d*w-slant]);right.push([spine[i][0]-dy/d*w*.88,spine[i][1]+dx/d*w*.88+slant]);
    }
    const [l0,l1,l2,l3]=left,[r0,r1,r2,r3]=right;
    shape(`M${l0} Q${l1} ${l2} Q${l3[0]-5} ${l3[1]-6} ${l3} Q${spine[3][0]} ${spine[3][1]-8} ${r3} Q${r2[0]+8} ${r2[1]-3} ${r2} Q${r1} ${r0} Q${spine[0][0]} ${spine[0][1]+12} ${l0}Z`,coat,ink,3);
    // A projected side plane and moving sternum make yaw visible as mass.
    const seam=spine.map((pt,i)=>[pt[0]+(i>1?turn*23:Math.sin(pose.hipYaw)*14),pt[1]]);
    shape(`M${r0} Q${r1} ${r2} L${r3} L${seam[3]} Q${seam[2]} ${seam[1]} L${seam[0]}Z`,titan?'#bdb09a':pal.dark,null);
    const chest=spine[2],hip=spine[0],sternum=seam[2];
    shape(`M${l2[0]+4} ${l2[1]+4} Q${chest[0]-15} ${chest[1]+17} ${sternum[0]} ${sternum[1]+13} Q${r2[0]-5} ${r2[1]+10} ${r2} L${seam[3]} L${l3}Z`,titan?'#fff8e7':pal.main,null);
    line(l2[0]+7,l2[1]+16,sternum[0]-3,sternum[1]+23,titan?'#baab96':pal.dark,2);
    line(sternum[0]+3,sternum[1]+23,r2[0]-4,r2[1]+18,titan?'#9e958b':pal.light,1.6);
    // Cloth folds and lapel bend through the spine, rather than a frontal badge.
    for(const q of [.25,.55]){const yy=mix(l1[1],l2[1],q);line(mix(l1[0],l2[0],q)+4,yy,seam[1][0]-3,yy+8,titan?'#c2b6a0':pal.dark,1.6);}
    ctx.save();ctx.translate(...hip);ctx.rotate(pose.hipYaw*.30);
    shape('M-30-12 Q-1-18 27-10 L30 22 Q-3 30-30 23Z',titan?'#c63b32':'#183344',ink,2.5);
    line(-25,-7,23,-5,titan?'#ffac6c':'#6aa1af',2);if(titan)taco(0,14,.65);else bowl(0,12,.65);ctx.restore();
    ctx.save();ctx.translate(...chest);ctx.rotate(pose.lean+pose.curve*.6);
    ctx.translate(turn*16,0);ctx.scale(.9-.25*Math.abs(turn),1);
    poly([[-20,-14],[3,4],[20,-16],[12,11],[-1,19],[-23,0]],titan?'#efdaba':'#223248',ink,2);
    if(titan){for(const x of [-10,14])for(const y of [29,46])oval(x,y,2.2,2.2,'#444052',null);}else {line(-14,16,-16,48,'#e6c9a0',2);bowl(0,36,.75);}ctx.restore();
    arm(1); // Rear guard is visible over the turned chest, below the face.
    // Head and neck are independently oriented at the final spine joint.
    ctx.save();ctx.translate(...pose.head);ctx.rotate(pose.headAngle);ctx.scale(.62,.62);ctx.translate(8,250);
    // Thick neck, chili scarf, and a face with a real jaw and fighting expression.
    poly([[-18,-235],[20,-234],[25,-209],[-19,-208]],shade,ink,3);
    const faceW=titan?35:28;
    shape(titan?'M-31-283 Q-43-266-36-242 Q-32-221-9-216 Q15-215 32-235 Q41-252 33-280Z':'M-25-282 Q-36-269-28-244 Q-20-224 3-220 Q23-223 29-244 Q36-265 25-281Z',skin,ink,5);
    poly([[17,-274],[faceW+2,-261],[faceW-1,-237],[9,-223],[-5,-223],[16,-245]],shade,null);
    oval(-faceW-3,-250,7,10,skin,ink,3);line(-faceW-5,-253,-faceW-1,-246,'#a56353',2);
    shape('M-27-266 Q-17-270-5-264 L-9-252 Q-22-249-27-266Z','#fff6dc',ink,2);shape('M5-263 Q18-271 29-267 Q27-254 8-252Z','#fff6dc',ink,2);
    oval(-12,-258,3,5,'#232536',null);line(-24,-247,-17,-245,'#d98065',2);oval(17,-259,3,5,'#232536',null);
    line(-28,-274,-6,-268,ink,5);line(7,-269,28,-276,ink,5);poly([[0,-261],[9,-245],[-2,-243]],'#cc7c5c',null);line(1,-243,9,-244,'#a66651',2);line(20,-246,26,-249,'#ab6557',2);
    if(titan||kind==='hurt'||kind==='heavy'||kind==='super'){shape(titan?'M-16-238 Q0-246 17-240 L19-222 Q-1-216-14-222Z':'M-13-236 L13-239 L16-226 L-7-225Z','#4b2230',ink,2);shape('M-12-237 L14-239 L14-233 L-10-230Z','#fff4dc',null);if(titan){shape('M-8-223 Q6-230 14-223 L13-220 L-7-220Z','#ee8279',null);line(-9,-220,12,-220,'#ffe0c5',2);}}else {line(-12,-233,13,-235,'#743f43',3);line(-9,-229,7,-230,'#ffc894',2);}
    if(titan){poly([[-24,-245],[-10,-248],[0,-243],[12,-248],[28,-247],[21,-238],[8,-237],[0,-240],[-12,-237]],'#674133',null);
      shape('M-30-243 Q-27-224-10-218 Q11-214 29-236 L23-223 Q8-209-13-215 Q-32-221-34-241Z','#49392f',null);for(let j=0;j<7;j++)line(-27+j*8,-226+Math.sin(j)*4,-26+j*8,-220+Math.sin(j)*4,'#9a7052',1);
      shape('M-17-239 Q-2-249 17-240 L20-220 Q4-210-17-220Z','#371c25',ink,2);
      shape('M-13-238 Q0-243 15-238 L14-232 Q0-231-12-230Z','#fff6da',null);
      shape('M-12-221 Q0-230 14-223 L15-218 Q0-214-12-221Z','#df7169',null);
      line(-10,-219,12,-218,'#fff0d5',3);line(-21,-246,-27,-238,'#a65d49',2);line(24,-247,30,-238,'#9c5746',2);
      line(-1,-282,-3,-272,'#92513f',2);line(6,-283,5,-274,'#92513f',2);line(-31,-261,-27,-257,'#b46750',2);
      // Chef toque: pleated volume, asymmetric shade, taco badge.
      ctx.save();ctx.translate(0,-283);ctx.scale(.86,.37);ctx.translate(0,283);
      poly([[-35,-283],[-37,-325],[33,-327],[36,-284]],'#fff6d5',ink,4);poly([[19,-311],[33,-312],[34,-285],[22,-285]],'#c5c4b5',null);for(let j=0;j<4;j++)line(-25+j*14,-323,-23+j*14,-287,'#c4b9aa',2);
      ctx.fillStyle='#fff6d5';ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-36,-325);ctx.bezierCurveTo(-64,-331,-55,-359,-30,-358);ctx.bezierCurveTo(-28,-381,-6,-386,9,-371);ctx.bezierCurveTo(31,-385,58,-367,50,-349);ctx.bezierCurveTo(75,-333,56,-320,34,-325);ctx.closePath();ctx.fill();ctx.stroke();poly([[-21,-335],[-1,-343],[26,-334],[40,-325],[30,-316],[-28,-316]],'#e7dfc7',null);taco(0,-296,.63);
      ctx.restore();
      shape('M-28-225 Q-5-204 27-225 L19-198 L-4-171 L-31-203Z','#d93632',ink,3);shape('M-29-218 Q-53-240-65-227 Q-58-209-31-210Z','#e34435',ink,3);for(const [cx,cy] of [[-18,-211],[5,-209],[-5,-190]]){shape(`M${cx-4} ${cy} q0 9 8 3 q-5 1-4-3Z`,'#ff6650','#381f2e',1);line(cx-4,cy,cx-3,cy-3,'#67aa4d',2);}
    }else{
      poly([[-30,-272],[-36,-284],[-25,-286],[-29,-300],[-11,-292],[0,-307],[8,-295],[27,-299],[24,-286],[38,-287],[30,-266],[20,-275],[2,-279],[-15,-274]],'#263246',ink,4);
      poly([[-32,-281],[-7,-286],[28,-281],[32,-269],[4,-274],[-31,-268]],pal.main,ink,3);poly([[-30,-279],[-57,-286],[-73,-265],[-49,-270],[-59,-252],[-31,-269]],pal.main,ink,3);for(const x of [-18,5,23])bowl(x,-279,.43);line(-30,-276,28,-276,'#ffdba1',2);oval(3,-278,4,3,'#fff1b9',null);
    }
    if(pal.skin&&titan){poly([[-27,-305],[-32,-322],[-14,-314],[-1,-329],[10,-314],[31,-323],[26,-302]],'#ffe16a','#97632b',3);}
    if(pal.skin&&!titan){line(-30,-280,-58,-293,'#91fff1',4);line(-58,-293,-77,-275,'#91fff1',4);}
    // Sweating, focused faces have a highlight rather than a blank cheek.
    shape('M-28-252 Q-35-239-29-237 Q-23-237-28-252Z','#d5f9f2','#40778b',1);line(-28,-245,-29,-240,'#ffffff',1);

    ctx.restore();
    arm(0);
    // The utensils are costume props, not extensions of either guard hand.
    // Keeping them out of combat restores a readable fist silhouette.
    if(f.superMove){const hand=pose.arms[a?.limb===2?1:0][2];ctx.save();ctx.translate(hand[0]+3,hand[1]-3);ctx.scale(.28,.28);ctx.rotate(-.65-pose.ext*.55);
      if(titan){poly([[0,-5],[52,-6],[53,6],[0,5]],'#744b38');oval(82,0,34,25,'#302a2d',ink,5);oval(82,-2,26,17,'#574840',ink,2);line(66,-13,94,-10,'#ad9571',3);for(let j=0;j<4;j++){const x=66+j*12;shape(`M${x-5} -14 Q${x-12} -29 ${x+1} -45 Q${x+3} -27 ${x+9} -15Z`,'#ffb442',null);}}
      else {line(0,-4,95,-10,'#ffe1a6',5);line(0,7,92,4,'#e1b777',5);}ctx.restore();}
    ctx.restore();
  }

  function drawWeaponTrail(f,kind,age,t,pal) {
    const p=kind==='super' ? clamp((f.superMove?.age||0)/(f.superMove?.duration||1),0,1) : clamp(age/(kind==='heavy'?.75:kind==='light'?.25:.65),0,1);
    const alpha=Math.sin(p*Math.PI);
    if(alpha<.05) return;
    ctx.save(); ctx.translate(facingX(f),-136); ctx.globalAlpha=alpha*.8; ctx.lineCap='round';
    if(f.id==='titan') {
      ctx.strokeStyle='#fff3b0'; ctx.lineWidth=13; ctx.beginPath(); ctx.arc(0,0,103,-1.3,.55); ctx.stroke();
      ctx.strokeStyle=pal.main; ctx.lineWidth=25; ctx.beginPath(); ctx.arc(0,0,93,-1.1,.3); ctx.stroke();
      ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,116,-1.1,.48); ctx.stroke();
    } else {
      ctx.strokeStyle='#fff6b7'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(-8,44); ctx.bezierCurveTo(30,12,85,-41,145,-62); ctx.stroke();
      ctx.strokeStyle=pal.main; ctx.lineWidth=20; ctx.beginPath(); ctx.moveTo(-16,47); ctx.bezierCurveTo(29,17,82,-28,133,-51); ctx.stroke();
      ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,35); ctx.lineTo(151,-74); ctx.stroke();
    }
    ctx.restore();
  }
  function facingX(f) { return f.facing > 0 ? 56 : -56; }
  function drawAura(f,t,spec) {
    const r=128 + Math.sin(t*13)*18;
    ctx.save(); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=.3+.12*Math.sin(t*8);
    if(f.id==='titan') {
      ctx.fillStyle='#ff9f1c'; ctx.beginPath(); ctx.moveTo(-68,-28); ctx.quadraticCurveTo(-122,-137,-31,-258); ctx.quadraticCurveTo(-15,-178,17,-161); ctx.quadraticCurveTo(35,-245,100,-271); ctx.quadraticCurveTo(76,-162,90,-102); ctx.quadraticCurveTo(144,-49,70,-23); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='#fff0a1'; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(0,-128,r,-2.6,-.4); ctx.stroke();
    } else {
      ctx.strokeStyle='#ff532d'; ctx.lineWidth=24; ctx.beginPath(); ctx.ellipse(0,-130,r*.68,r*1.02,Math.sin(t*3)*.22,0,TAU); ctx.stroke();
      ctx.strokeStyle='#ffd166'; ctx.lineWidth=7; for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(0,-130,r*(.35+i*.15),r*(.55+i*.12),t*2+i*.7,0,Math.PI*1.55);ctx.stroke();}
    }
    for(let i=0;i<10;i++) { const a=t*4+i*TAU/10, rr=66+25*Math.sin(t*9+i); ctx.fillStyle=i%2?'#fff4ae':spec.color; ctx.beginPath(); ctx.arc(Math.cos(a)*rr,-130+Math.sin(a)*rr,6+5*Math.sin(t*7+i),0,TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawUltimateFX(t) {
    const star=game.fighters.find(f=>f.superMove);
    if(star?.superMove.critical){
      const m=star.superMove,q=m.age,target=game.fighters[1-star.index];
      const impact=m.next.some(at=>q>=at&&q-at<.32),cx=target.x,cy=FLOOR-225;
      ctx.save();ctx.globalCompositeOperation='screen';
      // Broad, layered fire volume at contact, individual flame tongues and noodle ribbons.
      const radius=impact?245:150,glow=ctx.createRadialGradient(cx,cy,15,cx,cy,radius*1.3);
      glow.addColorStop(0,'#fff9cfc0');glow.addColorStop(.3,'#ffc34b90');glow.addColorStop(.7,'#ff541d60');glow.addColorStop(1,'#ff321000');
      ctx.fillStyle=glow;ctx.fillRect(cx-radius*1.3,cy-radius*1.3,radius*2.6,radius*2.6);
      for(let j=0;j<18;j++){
        const x=mix(star.x,cx,j/17),base=FLOOR-45-Math.sin(j*.4+t*4)*35;
        const h=(impact?185:105)+55*Math.sin(j*2.3+t*15),w=impact?31:19;
        ctx.fillStyle=j%2?'#ff5b2580':'#ffb335a0';ctx.beginPath();ctx.moveTo(x-w,base);ctx.bezierCurveTo(x-w*2,base-h*.4,x+w,base-h*.7,x-w*.3,base-h);ctx.bezierCurveTo(x+w*2,base-h*.55,x+w,base-h*.2,x+w,base);ctx.fill();
        ctx.fillStyle='#fff0acb0';ctx.beginPath();ctx.moveTo(x-w*.3,base);ctx.quadraticCurveTo(x-w,base-h*.4,x,base-h*.65);ctx.quadraticCurveTo(x+w,base-h*.25,x+w*.3,base);ctx.fill();
      }
      if(star.id==='ronin')for(let j=0;j<7;j++){ctx.lineWidth=j%2?5:8;ctx.strokeStyle=j%2?'#fff4bd':'#ffbb4b';ctx.beginPath();ctx.ellipse(cx,cy,135+j*15,60+j*17,t*5+j*.23,0,Math.PI*1.8);ctx.stroke();}
      if(impact){ctx.lineWidth=7;ctx.strokeStyle='#fff6bc';ctx.beginPath();ctx.ellipse(cx,cy,210,180,0,0,TAU);ctx.stroke();}
      ctx.restore();
      // A short cinematic title at centre, then a legible header through the impact sequence.
      ctx.save();const titleY=q<.65?300:240;ctx.fillStyle='#230d1999';ctx.fillRect(0,titleY-58,W,108);
      text('ULTIMATE · CRITICAL ART',640,titleY-28,24,'#fff3c0','center',1000,'#46132a',5);
      text(FIGHTERS[star.id].ult,640,titleY+17,star.id==='titan'?62:68,star.id==='titan'?'#ffd166':'#ffb15c','center',1000,'#45162a',8);ctx.restore();
    }
    if(star&&!star.superMove.critical){const m=star.superMove;ctx.save();ctx.globalAlpha=.65;
      if(star.id==='titan'){
        const angle=m.age*5;const px=640+Math.cos(angle)*310,py=340+Math.sin(angle)*125;
        ctx.translate(px,py);ctx.rotate(angle);ctx.fillStyle='#ffe386';ctx.strokeStyle='#45203b';ctx.lineWidth=12;ctx.fillRect(-340,-16,240,32);ctx.strokeRect(-340,-16,240,32);ctx.beginPath();ctx.ellipse(0,0,195,122,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#ff9824';ctx.beginPath();ctx.ellipse(0,0,151,88,0,0,TAU);ctx.fill();ctx.restore();ctx.save();
        for(let i=0;i<12;i++){const a=i*TAU/12+m.age*.8;const x=640+Math.cos(a)*570,y=350+Math.sin(a)*240;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=i%2?'#ffbb3e':'#ff7b2e';ctx.strokeStyle='#401533';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,26,Math.PI,TAU);ctx.lineTo(26,10);ctx.quadraticCurveTo(0,31,-26,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#4ec66f';ctx.fillRect(-17,-2,34,6);ctx.restore();}
      } else {
        ctx.globalAlpha=.58;for(let i=0;i<14;i++){ctx.strokeStyle=i%3===0?'#fff3b6':i%3===1?'#ffc14c':'#ff3c44';ctx.lineWidth=i%3===0?5:13;ctx.beginPath();ctx.ellipse(640+Math.sin(m.age*8+i)*30,350,255+i*26,55+i*16,m.age*2+i*.27,0,Math.PI*1.7);ctx.stroke();}
        ctx.fillStyle='#e5374c';ctx.strokeStyle='#ffe3a7';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(450,510);ctx.quadraticCurveTo(640,735,830,510);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#fff0af';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(555,530);ctx.lineTo(742,235);ctx.moveTo(600,528);ctx.lineTo(797,260);ctx.stroke();
      }ctx.restore();
    }
    if(game.burst>0&&!star?.superMove?.critical) {
      const c=game.impactKind==='ronin'?'#f14043':'#ffad24', q=clamp(game.burst/.56,0,1);
      ctx.save(); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=.14*q;
      const g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,850); g.addColorStop(0,game.impactKind==='ronin'?'#fff0bd':'#fff8bd'); g.addColorStop(.23,c); g.addColorStop(1,'#35105500'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ctx.globalAlpha=.30*q; ctx.fillStyle=c;
      for(let i=0;i<13;i++) { const a=i*TAU/13+t*.5, r=210+80*Math.sin(t*11+i); ctx.beginPath(); ctx.moveTo(W/2+Math.cos(a)*70,H/2+Math.sin(a)*48); ctx.lineTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r*.72); ctx.lineTo(W/2+Math.cos(a+.1)*r*.78,H/2+Math.sin(a+.1)*r*.78); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    if(game.flash>0&&!settings.calm) { ctx.save(); ctx.globalAlpha=Math.min(star?.superMove?.critical?.5:.18,game.flash*.55); ctx.fillStyle=game.impactKind==='ronin'?'#ff4364':'#ffd84b'; ctx.fillRect(0,0,W,H); ctx.restore(); }
    if(game.impact>0&&!settings.calm&&!star?.superMove?.critical) {
      ctx.save(); ctx.globalAlpha=.88; ctx.fillStyle='#171225'; ctx.beginPath(); ctx.moveTo(0,158); ctx.lineTo(346,258); ctx.lineTo(0,332); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(W,365); ctx.lineTo(936,301); ctx.lineTo(W,240); ctx.closePath(); ctx.fill();
      ctx.globalAlpha=.85; ctx.strokeStyle=game.impactKind==='ronin'?'#ff594b':'#ffd54b'; ctx.lineWidth=12;
      for(let i=0;i<13;i++) { const y=150+i*36; ctx.beginPath(); ctx.moveTo(i%2?0:W,y); ctx.lineTo(640+(i-6)*56,360+(i-6)*8); ctx.stroke(); }
      ctx.fillStyle='#fff1b0'; ctx.globalAlpha=.95; ctx.beginPath(); ctx.moveTo(640,255); ctx.lineTo(671,322); ctx.lineTo(742,309); ctx.lineTo(689,359); ctx.lineTo(714,432); ctx.lineTo(647,389); ctx.lineTo(584,439); ctx.lineTo(604,367); ctx.lineTo(544,321); ctx.lineTo(618,323); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if(game.ultimateName && game.simTime<game.ultimateNameUntil&&!star?.superMove?.critical) {
      const frac=clamp((game.ultimateNameUntil-game.simTime)/3.2,0,1);
      ctx.save(); ctx.globalAlpha=Math.min(1,frac*2.8); ctx.fillStyle='#120d24a8'; ctx.fillRect(0,88,W,125);
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`1000 ${game.ultimateName.length>28?39:54}px Trebuchet MS,Arial`; ctx.lineJoin='round'; ctx.lineWidth=14; ctx.strokeStyle='#1a0e23'; ctx.strokeText(game.ultimateName,W/2,143);
      ctx.fillStyle=game.impactKind==='ronin'?'#ff6852':'#ffd166'; ctx.fillText(game.ultimateName,W/2,143);
      ctx.font='1000 17px Trebuchet MS'; ctx.fillStyle='#fff0c3'; ctx.fillText(I18n.t(game.impactKind==='ronin'?'12-HIT NOODLE TEMPEST':'THREE-COURSE PAN COMBO'),W/2,186,1000); ctx.restore();
    }
  }
  function drawParticles(dt) {
    const scale=game.quality;
    for(let i=game.particles.length-1;i>=0;i--) {
      const p=game.particles[i]; p.life-=dt; if(p.life<=0){game.particles.splice(i,1);continue;}
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.gravity*dt; p.vx*=Math.pow(.986,dt*60);
      const a=clamp(p.life/p.maxLife,0,1); ctx.globalAlpha=a;
      ctx.fillStyle=p.color;
      if(p.shape==='line') { ctx.strokeStyle=p.color;ctx.lineWidth=p.size*a;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.02,p.y-p.vy*.02);ctx.stroke(); }
      else if(p.shape==='star') { ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot+p.age);ctx.beginPath();for(let k=0;k<8;k++){const rr=(k%2?p.size*.38:p.size)*a;ctx.lineTo(Math.cos(k*Math.PI/4)*rr,Math.sin(k*Math.PI/4)*rr);}ctx.closePath();ctx.fill();ctx.restore(); }
      else { ctx.beginPath();ctx.arc(p.x,p.y,p.size*a,0,TAU);ctx.fill(); }
      p.age=(p.age||0)+dt;
    }
    ctx.globalAlpha=1;
  }
  function addBurst(x,y,count,colors,force=500,shape='dot') {
    const amount=Math.round(count*game.quality);
    for(let i=0;i<amount;i++) { const a=Math.random()*TAU, s=rand(force*.22,force); game.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-rand(0,120),gravity:rand(180,720),life:rand(.22,.62),maxLife:.62,size:rand(3,12),color:colors[i%colors.length],shape:Math.random()<.24?'star':shape,rot:Math.random()*TAU,age:0}); }
    if(game.particles.length>550) game.particles.splice(0,game.particles.length-550);
  }
  function drawProjectiles(dt) {
    for(let i=game.projectiles.length-1;i>=0;i--) {
      const p=game.projectiles[i]; p.x+=p.vx*dt; p.y+=Math.sin((game.simTime+p.phase)*9)*18*dt; p.life-=dt;
      if(p.life<=0||p.x<130||p.x>1150) { game.projectiles.splice(i,1); continue; }
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(game.simTime*8*p.dir);
      if(p.kind==='taco') { ctx.fillStyle='#e8a347';ctx.strokeStyle='#512339';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,31,17,-.12,Math.PI,TAU);ctx.lineTo(31,0);ctx.quadraticCurveTo(0,37,-31,0);ctx.fill();ctx.stroke();ctx.fillStyle='#58bf59';ctx.fillRect(-17,-3,34,6);ctx.fillStyle='#ed4957';ctx.fillRect(-10,2,23,5); }
      else { ctx.shadowColor='#ff6841';ctx.shadowBlur=25;ctx.fillStyle='#ffbd39';ctx.beginPath();ctx.moveTo(31,0);ctx.lineTo(-20,-13);ctx.lineTo(-8,0);ctx.lineTo(-20,12);ctx.closePath();ctx.fill();ctx.fillStyle='#fff4a4';ctx.beginPath();ctx.arc(0,0,8,0,TAU);ctx.fill(); }
      ctx.restore();
      for(const target of game.fighters) if(dt>0&&game.screen==='fight'&&target!==p.owner && !p.hit && Math.abs(target.x-p.x)<55 && Math.abs((FLOOR-target.y-120)-p.y)<95) { p.hit=true; resolveHit(p.owner,target,p.damage,'special',false,0,0,p.move); addBurst(p.x,p.y,21,[p.color,'#fff3bc','#ff6b69'],360); game.projectiles.splice(i,1); break; }
    }
  }

  function drawWorld(dt) {
    const t=game.fxTime??game.simTime;
    ctx.save();
    let zoom=game.zoom;
    if(game.superFreeze>0) zoom=Math.max(zoom,1.045+Math.sin(game.superFreeze*22)*.018);
    const shake=settings.calm?0:game.shake;if(settings.calm)zoom=1;
    const sx=shake?Math.sin(game.simTime*65)*shake:0, sy=shake?Math.cos(game.simTime*83)*shake*.6:0;
    const star=game.fighters.find(f=>f.superMove),critical=star?.superMove?.critical;
    const intro=critical?1-easePose(star.superMove.age/.65):0;
    if(critical)zoom=Math.max(zoom,1.08+intro*.36);
    const focusX=critical?mix(640,star.x,intro*.65):640,focusY=critical?mix(360,FLOOR-230,intro):360;
    ctx.translate(W/2+sx,H/2+sy);ctx.scale(zoom,zoom);ctx.translate(-focusX,-focusY);
    drawStage(t);
    // Responsive character spacing camera keeps the duel near the center.
    if(game.fighters.length && ['fight','pause','roundResult'].includes(game.screen)) {
      game.fighters.forEach((f,i)=>drawCharacter(f,i,t,false));
      drawProjectiles(game.screen==='fight'&&!isPortrait()?dt:0);
      for(const pop of game.floating) { const p=clamp(pop.life/0.8,0,1);
        text(pop.label,pop.x,pop.y-(.8-pop.life)*62, pop.size*(.8+.2*p),pop.color,'center',1000,'#221226',4); pop.life-=dt; }
      game.floating=game.floating.filter(p=>p.life>0);
    } else {
      // Title/select showcase actors are frozen in a grounded guard; they
      // never inherit a walk phase or a combat pose.
      const demo=[
        {...FIGHTERS.titan,x:202,facing:1,index:0,action:null,superMove:null,meter:0,y:0,stun:0,moving:false,walkPhase:0,crouch:false,crouchBlend:0,blocking:false,guardBlend:0,jumpPrep:false,landing:0,down:0,launched:false,showcase:true},
        {...FIGHTERS.ronin,x:1088,facing:-1,index:1,action:null,superMove:null,meter:0,y:0,stun:0,moving:false,walkPhase:0,crouch:false,crouchBlend:0,blocking:false,guardBlend:0,jumpPrep:false,landing:0,down:0,launched:false,showcase:true}
      ];
      demo.forEach((f,i)=>drawCharacter(f,i,t,false));
      for(let i=0;i<5;i++) { ctx.globalAlpha=.5;ctx.strokeStyle='#fff1b5';ctx.lineWidth=4;ctx.beginPath();ctx.arc(645,417,50+i*14,t*1.3+i*.4,t*1.3+i*.4+1.2);ctx.stroke();ctx.globalAlpha=1; }
    }
    drawParticles(game.fxDelta??dt);
    ctx.restore();
    drawUltimateFX(t);
  }

  function drawMeters() {
    const left=game.fighters[0], right=game.fighters[1];
    if(!left||!right) return;
    // P1 plate and health.
    drawPortrait(left,48,47,62); text(left.id==='titan'?'TACO CHEF':'RAMEN CHEF',120,35,30,left.id==='titan'?'#ffda54':'#7bfff0','left',1000,'#1a1027',4);
    text((game.mode==='local'?'P1 · ':'P1 · ')+FIGHTERS[left.id].title,120,63,12,FIGHTERS[left.id].color,'left',800,'#171022',3);
    drawHealth(120,78,478,28,left,0,false);
    text(Math.ceil(left.hp/left.maxHp*100)+'%',120,122,25,'#ffe56b','left',1000,'#171b2b',3);drawPips(300,119,game.wins[0]); drawMeter(378,120,180,left);text('HEAT',553,140,12,'#ffe775','right',1000,'#171b2b',2);
    // P2 plate mirrors the first.
    drawPortrait(right,1225,47,62); text(right.id==='titan'?'TACO CHEF':'RAMEN CHEF',1160,35,30,right.id==='titan'?'#ffda54':'#7bfff0','right',1000,'#1a1027',4);
    text(game.mode==='training'?'DUMMY - TRAINING':game.mode==='local'?'P2 · LOCAL DUEL':'CPU · '+game.difficulty.toUpperCase(),1160,63,12,FIGHTERS[right.id].color,'right',800,'#171022',3);
    drawHealth(682,78,478,28,right,1,true);
    text(Math.ceil(right.hp/right.maxHp*100)+'%',1160,122,25,'#ffe56b','right',1000,'#171b2b',3);drawPips(980,119,game.wins[1],true); drawMeter(722,120,180,right);text('HEAT',725,140,12,'#7cfff2','left',1000,'#171b2b',2);
    // Food emblems match the concept in addition to full illustrated face portraits.
    for(const [id,x] of [[left.id,canvas.clientWidth<700?363:365],[right.id,canvas.clientWidth<700?915:914]]){ctx.save();ctx.translate(x,34);ctx.strokeStyle='#17202c';ctx.lineWidth=2;if(id==='titan'){ctx.fillStyle='#79b951';ctx.beginPath();ctx.ellipse(0,0,19,12,-.4,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd159';ctx.beginPath();ctx.arc(1,4,20,Math.PI,TAU);ctx.closePath();ctx.fill();ctx.stroke();for(let i=0;i<4;i++){ctx.fillStyle='#e8553f';ctx.fillRect(-12+i*7,-5,4,3);}}else{ctx.fillStyle='#f5d798';ctx.beginPath();ctx.ellipse(0,0,22,6,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#c8493e';ctx.beginPath();ctx.moveTo(-22,0);ctx.quadraticCurveTo(-15,24,0,22);ctx.quadraticCurveTo(15,24,22,0);ctx.fill();ctx.stroke();ctx.strokeStyle='#ffe0a0';for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(-7+j*4,0);ctx.quadraticCurveTo(-14+j*4,-10,-3+j*4,-18);ctx.stroke();}}ctx.restore();}
    // Center timer and round plate.
    roundRect(604,23,72,52,15,'#171129dd','#ffc963',3);
    text(game.mode==='training'?'∞':String(Math.ceil(game.timer)).padStart(2,'0'),640,49,30,game.timer<=10?'#ff6a66':'#ffe28d','center',1000,'#24132e',6);
    for(const x of [605,675])for(const y of [24,74]){ctx.strokeStyle='#ce9e52';ctx.lineWidth=2;ctx.strokeRect(x-5,y-5,10,10);}
    text(`ROUND ${game.round}`,640,151,14,'#fff2d5','center',1000,'#21142b',3);
    // Mute/pause affordances stay well away from status bars.
    addButton('mute',Audio.muted?'🔇 SOUND OFF':'🔊 SOUND ON',20,163,230,38,()=>{Audio.setMuted(!Audio.muted);}, {size:18, radius:8, fill:'#23182f', tag:null});
    addButton('pause','Ⅱ PAUSE',1136,163,125,30,()=>pauseGame(),{size:18,radius:8,fill:'#23182f'});
    // Top meter is mirrored in the large lower-corner super meter.
    const touchHUD=matchMedia('(pointer:coarse)').matches;
    if(!touchHUD){drawSuperPips(56,648,174,left);
    drawSuperPips(1050,648,174,right);
    text(`${Math.floor(left.meter*100)/100}/3`,238,642,14,'#ffe2a4','left',900,'#25172c',3);
    text(`${Math.floor(right.meter*100)/100}/3`,1040,642,14,'#ffe2a4','right',900,'#25172c',3);
    }
    for(const [f,x] of [[left,touchHUD?120:294],[right,touchHUD?970:797]])if(f.meter>=3){
      const pulse=.5+.5*Math.sin(game.simTime*8),y=touchHUD?137:635,h=touchHUD?23:41;
      roundRect(x,y,190,h,touchHUD?7:13,`rgba(255,209,102,${.55+.35*pulse})`,'#fff2a6',touchHUD?2:3);
      text(canvas.clientWidth<=700?'ULT READY!':'ULTIMATE READY!',x+95,y+h/2,touchHUD?15:17,'#372113','center',1000,'#fff2a6',2);
    }
    // Combo counters live beside each fighter, not over the timer.
    game.combo.forEach((n,i)=>{ const f=game.fighters[i];n=n||((f.comboDisplayUntil||0)>game.simTime?f.displayCombo:0);if(n>1&&!game.fighters.some(f=>f.superMove)) text(`${n} Hit Combo · ${Math.ceil(game.fighters[i].comboDamage||0)} Damage`,game.fighters[i].x,game.fighters[i].y?FLOOR-game.fighters[i].y-320:FLOOR-353,24+i*0,'#fff078','center',1000,'#25132a',5); });
    if(game.banner && game.simTime<game.bannerAt) {
      const remaining=game.bannerAt-game.simTime, a=Math.min(1,remaining*3);
      ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#120d28a8';ctx.fillRect(0,255,W,145);
      text(game.banner,640,309,54,['COUNTER','PUNISH COUNTER!'].includes(game.banner)?'#ff7167':'#fff1ba','center',1000,'#33162a',8);
      if(game.bannerSub) text(game.bannerSub,640,360,18,'#ffe5b1','center',900,'#29152d',4);ctx.restore();
    }
    const readyButton=actionButtons.find(b=>b.dataset.action==='super');
    if(readyButton) readyButton.classList.toggle('ready',left.meter>=3 && game.screen==='fight');
  }
  function drawHealth(x,y,w,h,f,idx,reverse) {
    roundRect(x,y,w,h,9,'#17101f','#f8e6cb',3);
    const pct=clamp(f.hp/f.maxHp,0,1), fillW=(w-8)*pct;
    const c=ctx.createLinearGradient(x,y,x+w,y); c.addColorStop(0,f.id==='titan'?'#e62e26':'#71ffdf'); c.addColorStop(.55,f.id==='titan'?'#ffae2e':'#20cbe0'); c.addColorStop(1,f.id==='titan'?'#f6f456':'#126cbd');
    ctx.fillStyle=c; ctx.beginPath(); const fx=reverse?x+w-4-fillW:x+4; ctx.roundRect(fx,y+4,fillW,h-8,6); ctx.fill();
    // Clear lost-health space, plus readable numeric values.
    ctx.fillStyle='#fff4d5'; ctx.font=`900 ${canvas.clientWidth<700?27.5:15}px Trebuchet MS`; ctx.textAlign=reverse?'left':'right'; ctx.textBaseline='middle';
    ctx.lineWidth=3;ctx.strokeStyle='#29132b';ctx.strokeText(`${Math.ceil(f.hp)} / ${f.maxHp}`,reverse?x+10:x+w-10,y+h/2+1);ctx.fillText(`${Math.ceil(f.hp)} / ${f.maxHp}`,reverse?x+10:x+w-10,y+h/2+1);
    if(pct<.3) { ctx.strokeStyle='#ff694e'; ctx.globalAlpha=.8; ctx.lineWidth=3; ctx.strokeRect(x-3,y-3,w+6,h+6);ctx.globalAlpha=1; }
  }
  const portraitArt=new Map();
  function drawPortrait(f,x,y,size) {
    const key=[f.id,store.equipped[f.id],size].join(':');
    let art=portraitArt.get(key);
    if(!art){art=document.createElement('canvas');art.width=art.height=Math.ceil(size+8);const saved=ctx;ctx=art.getContext('2d');paintPortrait(f,art.width/2,art.height/2,size);ctx=saved;portraitArt.set(key,art);}
    ctx.drawImage(art,x-art.width/2,y-art.height/2);
  }
  function paintPortrait(f,x,y,size) {
    const color=FIGHTERS[f.id].color; ctx.save(); ctx.fillStyle='#21142d';ctx.strokeStyle=color;ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(x,y,size/2,0,TAU);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,size/2-2,0,TAU);ctx.clip();ctx.translate(x,y+(f.id==='titan'?108:87));ctx.scale(.35,.35);ctx.translate(0,-FLOOR);drawCharacter({...f,x:0,y:0,facing:1,action:null,superMove:null,moving:false,crouch:false,stun:0,meter:0},0,0,false);ctx.restore();
  }
  function drawPips(x,y,count,reverse=false) {
    for(let i=0;i<2;i++) { const xx=reverse?x-i*23:x+i*23; ctx.fillStyle=i<count?'#ffd166':'#35243e';ctx.strokeStyle='#ffebba';ctx.lineWidth=2;ctx.beginPath();ctx.arc(xx,y,7,0,TAU);ctx.fill();ctx.stroke(); }
  }
  function drawMeter(x,y,w,f) {
    roundRect(x,y,w,10,5,'#191123','#c4a8ba',1);
    const pct=clamp(f.meter/3,0,1), gradient=ctx.createLinearGradient(x,y,x+w,y);gradient.addColorStop(0,f.id==='titan'?'#ff9f1c':'#1686ba');gradient.addColorStop(.5,f.id==='titan'?'#ffd166':'#21d9e0');gradient.addColorStop(1,f.id==='titan'?'#fff2aa':'#9affed');
    ctx.fillStyle=gradient;ctx.beginPath();ctx.roundRect(x+2,y+2,(w-4)*pct,6,4);ctx.fill();
    for(let i=1;i<=2;i++) {ctx.fillStyle='#170e22';ctx.fillRect(x+w*pct*i/3,y,3,10);}
  }
  function drawSuperPips(x,y,w,f) {
    text('SUPER METER',x,y-8,12,'#ffe5af','left',900,'#20142c',3);
    roundRect(x,y,w,24,9,'#171021dd','#ffda79',2);
    for(let i=0;i<3;i++) {
      const xx=x+7+i*(w-14)/3, ww=(w-22)/3;
      const amount=clamp(f.meter-i,0,1);
      const g=ctx.createLinearGradient(xx,y,xx,y+24);g.addColorStop(0,amount?(f.id==='titan'?'#ffe888':'#9bfff1'):'#403147');g.addColorStop(1,amount?(f.id==='titan'?'#ffac26':'#18a9cf'):'#251a30');
      roundRect(xx,y+4,ww,16,5,g,'#f7dd9e55',1);
      if(i===2 && amount>=1 && Math.sin(game.simTime*9)>.15) {ctx.strokeStyle='#fff7b0';ctx.lineWidth=2;ctx.strokeRect(xx-2,y+2,ww+4,20);}
    }
  }

  function translucentPanel(x,y,w,h) {
    ctx.save();ctx.fillStyle='#130d27e8';ctx.beginPath();ctx.roundRect(x,y,w,h,22);ctx.fill();ctx.strokeStyle='#ffcf72';ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  function drawTitle() {
    // The fighters live outside the central menu column: no menu hides their poses.
    ctx.fillStyle='#25163045';ctx.fillRect(372,75,536,610);
    drawTopCoin();
    text('FOOD-TRUCK',640,135,66,'#fff1b4','center',1000,'#43223b',10);
    text('FURY!',640,211,96,'#ff527e','center',1000,'#442139',12);
    text(canvas.clientWidth<=700?'NEON NIGHT MARKET':'NEON NIGHT MARKET · COOK-OFF DUEL',640,276,canvas.clientWidth<=700?28:22,'#fff2c9','center',900,'#36203a',5);
    button('fight','FIGHT!',440,307,400,80,()=>openMode('arcade'),{fill:'#e8553e',size:53,radius:18});
    button('one-player','1 PLAYER',440,399,194,53,()=>openMode('arcade'),{fill:'#a55329',size:24,radius:12});
    button('two-player','2 PLAYERS',646,399,194,53,()=>openMode('local'),{fill:'#a73361',size:24,radius:12});
    button('characters','SELECT CHARACTER',440,465,400,48,()=>openMode(game.mode),{fill:'#294c71',size:23,radius:12});
    button('modes','SELECT MODE',440,525,194,48,()=>setScreen('modes'),{fill:'#316b64',size:22,radius:12});
    button('settings','SETTINGS',646,525,194,48,()=>setScreen('settings'),{fill:'#55517a',size:21,radius:12});
    button('howto','HOW TO PLAY',440,585,194,48,()=>setScreen('howto'),{fill:'#5b365e',size:22,radius:12});
    button('records','RECORDS',646,585,194,48,()=>setScreen('records'),{fill:'#6c464b',size:24,radius:12});
    button('shop','SHOP',908,657,170,48,()=>{game.shopFilter='titan';game.shopNotice='';setScreen('shop');},{fill:'#b86325',size:28,radius:13});
    text('TACO TITAN',202,623,28,'#ffd166','center',1000,'#23122c',5);
    button('title-mute',(Audio.muted?'🔇 SOUND OFF':'🔊 SOUND ON'),24,24,310,52,()=>Audio.setMuted(!Audio.muted),{size:23,radius:12,fill:'#23182f'});
    text('RAMEN RONIN',1088,623,28,'#89f5ef','center',1000,'#23122c',5);
    text(canvas.clientWidth<=700?'ENTER / TAP FIGHT':'ENTER: FIGHT · J LIGHT · K HEAVY · L SPECIAL',640,682,canvas.clientWidth<=700?28:17,'#fff0bd','center',900,'#25142d',4);
  }
  function drawTopCoin() {
    roundRect(1041,22,208,48,14,'#24162fdd','#ffdb7c',2);
    ctx.fillStyle='#ffcf48';ctx.strokeStyle='#fff2ac';ctx.lineWidth=2;ctx.beginPath();ctx.arc(1069,46,14,0,TAU);ctx.fill();ctx.stroke();
    text('✦',1069,47,14,'#8b5418','center',1000,'#fff4a8',1);
    text(`${store.coins} COINS`,1093,47,canvas.clientWidth<=700?28:18,'#ffe9a6','left',1000,'#2c1426',3);
  }

  function drawSelect() {
    drawMenuScrim(); drawTopCoin();
    text(game.mode==='arcade'?'CHOOSE YOUR CHALLENGER':game.mode==='training'?'TRAINING · CHOOSE FIGHTER':game.mode==='local'?'LOCAL 2P · P1 CHOOSES FIRST':'VS CPU · CHOOSE FIGHTER',640,106,38,'#fff0cf','center',1000,'#28122c',6);
    text(game.mode==='arcade'?'ONE ARCADE RUNG · BEST OF THREE':game.mode==='local'?'P2 TAKES THE RIVAL · SHARED KEYBOARD · BASE STATS':'TACO TITAN VS RAMEN RONIN',640,148,18,'#ffd77e','center',900,'#25132c',3);
    drawSelectCard('titan',252,205,347,320);
    drawSelectCard('ronin',681,205,347,320);
    button('choose','LOCK IN · '+FIGHTERS[game.selected].name,385,550,510,66,()=>{
      if(game.mode==='training'){ game.opponent=game.selected==='titan'?'ronin':'titan';setScreen('trainingSetup'); }
      else if(game.mode==='vs'){game.opponent=game.selected==='titan'?'ronin':'titan';setScreen('difficulty');}
      else {game.opponent=game.selected==='titan'?'ronin':'titan';game.difficulty='easy';startMatch();}
    },{fill:'#ef6a44',size:24,tag:'SPACE / ENTER'});
    button('back','BACK',45,638,135,43,()=>setScreen('title'),{size:18,radius:10});
    text('← / → OR CLICK TO PREVIEW · ENTER TO CONTINUE',640,652,14,'#ffdda1','center',800,'#28132e',3);
  }
  function drawMenuScrim() { const g=ctx.createLinearGradient(0,80,0,690);g.addColorStop(0,'#110b23a8');g.addColorStop(.5,'#110b23c9');g.addColorStop(1,'#110b23e6');ctx.fillStyle=g;ctx.fillRect(0,80,W,640); }
  function drawSelectCard(id,x,y,w,h) {
    const f=FIGHTERS[id], chosen=game.selected===id;
    roundRect(x,y,w,h,20,chosen?'#21142ff2':'#171226e9',chosen?f.color:'#a77c86',chosen?5:2);
    ctx.save();ctx.translate(x+w/2,y+h-101);ctx.scale(.36,.36);ctx.translate(0,-FLOOR);drawCharacter({id,x:0,y:0,action:null,stun:0,meter:0,hp:f.hp,maxHp:f.hp,facing:id==='titan'?1:-1,superMove:null},0,game.simTime,false);ctx.restore();
    text(f.name,x+w/2,y+31,24,'#fff0ca','center',1000,'#24122e',4);
    text(f.title,x+w/2,y+62,13,f.color,'center',900,'#21122b',3);
    text(f.style,x+w/2,y+h-83,15,'#ffe3a7','center',900,'#24142f',3);
    text(`${f.hp} HP  ·  ${f.speed.toFixed(1)} SPEED`,x+w/2,y+h-68,14,'#fff2cf','center',800,'#26152c',3);
    text('1 JAB · 2 CROSS · 3 LAUNCH · 4 KICK',x+w/2,y+h-43,12,'#e9d7ce','center',800,'#26152c',2);
    button(`select-${id}`,chosen?'SELECTED':'CHOOSE',x+85,y+h-8,177,42,()=>{game.selected=id;Audio.cue('ui');},{fill:chosen?f.color:'#30203b',size:16,radius:11});
  }
  function drawDifficulty() {
    drawMenuScrim(); drawTopCoin();
    text('SET THE SPICE',640,150,42,'#fff0ca','center',1000,'#27132e',6);
    text(`${FIGHTERS[game.selected].name}  VS  ${FIGHTERS[game.opponent].name}`,640,204,20,'#ffd87f','center',900,'#24152d',4);
    translucentPanel(320,250,640,260);
    button('easy','EASY',382,294,230,93,()=>{game.difficulty='easy';startMatch();},{fill:'#2c745c',size:31,tag:'24F REACTION · 22% BLOCK',sub:'ROOM TO LEARN'});
    button('normal','NORMAL',666,294,230,93,()=>{game.difficulty='normal';startMatch();},{fill:'#a34542',size:31,tag:'15F REACTION · 50% BLOCK',sub:'A SHARPER RIVAL'});
    text('CPU uses delayed reactions and occasional mistakes. It never reads your inputs.',640,473,16,'#e8d9c9','center',700,'#23152c',3);
    button('back','BACK',45,638,135,43,()=>setScreen('select'),{size:18,radius:10});
  }
  function drawTrainingSetup() {
    drawMenuScrim();drawTopCoin();text('SET UP TRAINING',640,147,40,'#fff0ca','center',1000,'#24132d',6);
    text(`PLAYER: ${FIGHTERS[game.selected].name}   ·   DUMMY: ${FIGHTERS[game.opponent].name}`,640,206,21,'#ffd77b','center',900,'#22122d',4);
    const modes=[['idle','IDLE'],['crouch','CROUCH'],['jump','JUMP'],['block','BLOCK']];
    modes.forEach((m,i)=>button(`dummy-${m[0]}`,m[1],178+i*235,300,210,82,()=>{game.dummyMode=m[0];startMatch();},{fill:game.dummyMode===m[0]?'#28645f':'#281a38',size:19,tag:'DUMMY BEHAVIOR'}));
    text('Training has infinite time, a resettable dummy, and no coin rewards.',640,454,18,'#f2dfbf','center',800,'#24152e',3);
    text('Choose an action to change the dummy behavior during practice.',640,486,15,'#ffe1a0','center',800,'#25142c',3);
    button('back','BACK',45,638,135,43,()=>setScreen('select'),{size:18,radius:10});
  }

  function drawShop() {
    drawMenuScrim();drawTopCoin();
    text('NIGHT MARKET SHOP',640,96,40,'#fff0ce','center',1000,'#28142f',6);
    text('Pick a look. Every price is clear; each skin changes the outfit, never the damage.',640,139,16,'#f3ddbc','center',750,'#25142d',3);
    button('filter-titan','TACO TITAN',374,174,230,48,()=>{game.shopFilter='titan';Audio.cue('ui');},{fill:game.shopFilter==='titan'?'#a95126':'#21162e',size:20,radius:12});
    button('filter-ronin','RAMEN RONIN',676,174,230,48,()=>{game.shopFilter='ronin';Audio.cue('ui');},{fill:game.shopFilter==='ronin'?'#a63352':'#21162e',size:20,radius:12});
    const fighter=FIGHTERS[game.shopFilter];
    roundRect(155,246,970,310,24,'#160f27ed','#8f566a',2);
    ctx.save();ctx.translate(345,543);ctx.scale(.49,.49);ctx.translate(0,-FLOOR);drawCharacter({id:fighter.id,x:0,y:0,action:null,stun:0,meter:0,hp:fighter.hp,maxHp:fighter.hp,facing:1},0,game.simTime,false);ctx.restore();
    text(fighter.name,357,281,22,'#fff1d0','center',1000,'#24132d',4);
    text(store.equipped[fighter.id]==='base'?'BASE LOOK':'EQUIPPED LOOK',357,312,13,'#eacbaa','center',900,'#24132d',3);
    const skin=fighter.skins[0], owned=store.owned.includes(skin.id), equipped=store.equipped[fighter.id]===skin.id;
    roundRect(570,273,489,229,19,'#211630','#ffc963',3);
    // A clear rendered outfit chip; no external image dependency.
    ctx.fillStyle=skin.primary;ctx.strokeStyle='#fff0bb';ctx.lineWidth=3;ctx.beginPath();ctx.arc(625,330,28,0,TAU);ctx.fill();ctx.stroke();
    text('✦',625,331,25,skin.accent,'center',1000,'#5c2b22',2);
    text(skin.name,827,314,27,'#fff1ca','center',1000,'#2c1730',4);
    text('A new market-festival outfit and accessory trim.',814,362,16,'#f1dcc1','center',750,'#27152d',3);
    text('COSMETIC ONLY · NO GAMEPLAY BONUS',814,395,14,'#8ff0d2','center',900,'#21152c',3);
    text(`${skin.cost} COINS`,814,435,21,store.coins>=skin.cost?'#ffe381':'#ff7372','center',1000,'#2c1730',4);
    const label=equipped?'EQUIPPED':owned?'EQUIP':'BUY · 500';
    button('base-look','BASE LOOK',260,576,190,42,()=>{store.equipped[fighter.id]='base';saveStore();Audio.cue('purchase');},{size:17,radius:10,fill:'#38576b'});
    button('buy-skin',label,709,456,211,52,()=>{
      if(owned) {store.equipped[fighter.id]=skin.id;game.shopNotice=`${skin.name} equipped for the next fight.`;game.shopNoticeAt=game.simTime+3;saveStore();Audio.cue('purchase');}
      else if(store.coins>=skin.cost) {store.coins-=skin.cost;store.owned.push(skin.id);store.equipped[fighter.id]=skin.id;game.shopNotice=`${skin.name} purchased and equipped.`;game.shopNoticeAt=game.simTime+3;saveStore();Audio.cue('purchase');}
      else {game.shopNotice=`Need ${skin.cost-store.coins} more coins. Win rounds and fights to earn them.`;game.shopNoticeAt=game.simTime+3;Audio.cue('guard');}
    },{fill:equipped?'#28645f':owned?'#385c55':store.coins>=skin.cost?'#d75448':'#34303b',size:19,radius:13});
    if(game.shopNotice && game.simTime<game.shopNoticeAt) text(game.shopNotice,750,539,17,'#fff0bd','center',900,'#22132b',3);
    text('Coins come only from play — no real-money purchases.',640,617,17,'#ffe5aa','center',900,'#25142c',3);
    text('Arcade + Vs CPU rewards only · Training pays 0 · Browser data stores this progress.',640,643,14,'#e6d3bb','center',750,'#25142c',3);
    if(!store.available) text('Browser storage is unavailable: progress will reset after closing this page.',640,668,13,'#ffaaa1','center',800,'#29132c',3);
    button('shop-back','BACK TO FIGHT',40,654,170,42,()=>setScreen('title'),{size:14,radius:10});
  }
  function drawPause() {
    ctx.fillStyle='#0b081acb';ctx.fillRect(0,0,W,H);translucentPanel(340,188,600,354);
    text('PAUSED',640,245,48,'#fff0ca','center',1000,'#25122f',6);
    text('THE MARKET KEEPS HUMMING. YOUR FIGHT IS ON HOLD.',640,291,15,'#f2d9b7','center',800,'#24142f',3);
    button('resume','RESUME',430,333,420,64,()=>{game.screen='fight';game.fighters.forEach(f=>f.keys=new Set());Audio.cue('ui');},{fill:'#28645f',size:26});
    button('pause-mute',Audio.muted?'SOUND OFF':'SOUND ON',435,418,190,52,()=>Audio.setMuted(!Audio.muted),{size:17});
    button('pause-menu','QUIT TO MENU',655,418,195,52,()=>{setScreen('title');game.fighters=[];game.projectiles=[];game.particles=[];},{fill:'#8b3949',size:16});
    text('ESC TO RESUME',640,510,13,'#ffe2a0','center',900,'#20142b',3);
  }
  function drawRoundResult() {
    ctx.fillStyle='#090716b8';ctx.fillRect(0,0,W,H);translucentPanel(298,171,684,376);
    const final=game.matchWins>=2 || game.wins[1]>=2 || game.round>=3;
    const playerWon=game.matchWins>=2;
    text(final?(game.mode==='local'?(playerWon?'P1 WINS!':'P2 WINS!'):playerWon?'MARKET CHAMPION!':'FIGHT LOST'):(game.lastRoundWinner===0?'ROUND YOURS!':'ROUND LOST'),640,228,43,playerWon?'#ffe18a':'#fff0c8','center',1000,'#26152c',6);
    text(`${FIGHTERS[game.selected].name}  ${game.wins[0]}  —  ${game.wins[1]}  ${FIGHTERS[game.opponent].name}`,640,280,19,'#fff0cb','center',900,'#25152c',3);
    text(final?(game.mode==='local'?'LOCAL COOK-OFF':playerWon?'FIRST WIN!':'RUN IT BACK!'):'BEST OF THREE · NEXT ROUND',640,321,21,playerWon?'#ffdc75':'#f8c5ad','center',1000,'#28152b',4);
    text(game.mode==='local'?'LOCAL 2P · BASE STATS':`COINS +${game.coinsEarned}`,640,374,25,'#ffdf81','center',1000,'#24142c',5);
    text(`SCORE ${Math.round(1000+game.matchDamage+50*game.maxCombo+500*(game.perfectRounds||0))}  ·  BEST COMBO ${game.maxCombo} HITS`,640,416,15,'#e8d7c7','center',800,'#24142c',3);
    text(`BALANCE  ${store.coins}`,640,447,17,'#ffe5a5','center',900,'#24142c',3);
    if(final) {
      button('rematch','REMATCH',395,482,224,54,()=>startMatch(),{fill:'#e05c48',size:21});
      button('result-menu','MAIN MENU',659,482,224,54,()=>{game.fighters=[];setScreen('title');},{fill:'#2c2440',size:19});
    } else {
      button('next-round','NEXT ROUND',450,482,380,54,()=>{game.round++;beginRound();},{fill:'#e05c48',size:22,tag:'ENTER'});
    }

    text(`◉ ${store.coins}`,1158,45,19,'#ffe7a5','center',1000,'#26152c',3);
  }

  const FRAME = 1/60;
  function isPortrait(){return window.innerWidth<=760&&window.innerHeight>window.innerWidth;}

  function makeFighter(id,index) {
    const d=FIGHTERS[id];
    return { id,index,x:index===0?414:866,y:0,vy:0,facing:index===0?1:-1,hp:d.hp,maxHp:d.hp,meter:0,
      action:null,stun:0,knock:0,blocking:false,blockTime:0,slow:0,keys:new Set(),buffer:null,
      stepAt:0,aiAt:0,aiBlockTime:0,dummyAt:0,superMove:null,wasGround:true,attackSerial:0,comboCount:0,lastAction:'',lastMeterAt:0,comboChain:0,
      score:0,skin:store.equipped[id]||'base' };
  }
  function startMatch() {
    game.fighters=[makeFighter(game.selected,0),makeFighter(game.opponent,1)];
    game.matchElapsed=0;game.perfectRounds=0;game.matchStartedAt=game.simTime;game.timer=game.mode==='training'?Infinity:99; game.round=1;game.wins=[0,0];game.coinsEarned=0;game.matchWins=0;game.matchDamage=0;
    game.combo=[0,0];game.comboTimer=[0,0];game.maxCombo=0;game.comboReward5=false;game.comboReward10=false;game.spam={last:'',count:0};game.blockHeld=0;
    game.projectiles=[];game.particles=[];game.floating=[];game.hitstop=0;game.slowmo=0;game.fightEnded=false;game.roundPerfect=[true,true];
    setScreen('fight');beginRound();
  }
  function beginRound() {
    clearTouchState();
    game.screen='fight';game.keys.clear();game.buttons=[];game.focusIndex=0;Audio.setIntensity(0);
    game.fighters.forEach((f,i)=>{const d=FIGHTERS[f.id];f.hp=d.hp;f.maxHp=d.hp;f.x=i===0?385:895;f.y=0;f.vy=0;f.facing=i===0?1:-1;f.action=null;f.heatUntil=0;f.crumpleUntil=0;f.launched=false;f.down=0;f.jumpPrep=0;f.landing=0;f.crouch=false;f.comboDamage=0;f.displayCombo=0;f.comboDisplayUntil=0;f.stun=0;f.knock=0;f.blocking=false;f.blockTime=0;f.meter=game.mode==='training'?3:0;f.buffer=null;f.superMove=null;f.aiAt=0;f.comboChain=0;f.lastLightAt=-Infinity;f.escapeUntil=0;f.keys.clear();});
    game.combo=[0,0];game.comboTimer=[0,0];game.observations=[];game.projectiles=[];game.roundPerfect=[true,true];game.timer=game.mode==='training'?Infinity:99;game.roundStart=game.simTime+1.05;game.fightEnded=false;game.hitstop=0;game.slowmo=0;
    game.impact=0;game.flash=0;game.currentSuper=null;game.ultimateName='';game.ultimateNameUntil=0;game.zoom=1;game.timeScale=1;game.burst=0;game.particles=[];game.floating=[];game.roundAnnounced=false;game.banner='ROUND '+game.round;game.bannerSub=game.mode==='training'?`TRAINING · ${game.dummyMode.toUpperCase()}`:'READY';game.bannerAt=game.simTime+1;
    if(game.mode==='training')Audio.cue('fight');
  }
  function pauseGame() { if(game.screen==='fight') {game.pausedFrom='fight';game.screen='pause';clearTouchState();game.keys.clear();game.touch.clear();game.touchJump=false;game.fighters.forEach(f=>{f.keys.clear();f.blocking=false;});Audio.cue('ui');} }
  function gainMeter(f,amount) {
    const wasReady=f.meter>=3;f.meter=clamp(f.meter+amount,0,3);
    if(!wasReady && f.meter>=3) { sayBanner('ULTIMATE READY!',FIGHTERS[f.id].ult,1.5);Audio.cue('coin',f.id); }
  }
  function updateSpam(move,f) {
    if(!f||f.index!==0)return;
    if(game.spam.last===move) game.spam.count++; else {game.spam.last=move;game.spam.count=1;}
  }
  function attackData(f,kind,ex=false) {
    if(kind==='knee')return {startup:5,active:3,recovery:9,damage:5,reach:185,hitstop:6,knockback:160,sound:'heavy',level:'mid',limb:3,knee:true};
    if(kind==='uppercut')return {startup:7,active:4,recovery:11,damage:7,reach:192,hitstop:7,knockback:210,sound:'heavy',level:'mid',limb:2,uppercut:true,launcher:true,lightLaunch:true};
    if(kind==='light'&&f.crouch) return {startup:5,active:2,recovery:8,damage:f.id==='titan'?4:3,reach:200,hitstop:4,knockback:150,sound:'light',level:'low',limb:3,low:true};
    if(kind==='light') return {startup:3,active:2,recovery:f.id==='titan'?7:5,damage:f.id==='titan'?4:3,reach:f.id==='titan'?192:188,hitstop:3,knockback:150,sound:'light',level:'high',limb:1};
    if(kind==='heavy') return {startup:5,active:3,recovery:f.id==='titan'?8:6,damage:f.id==='titan'?12:8,reach:f.id==='titan'?222:218,hitstop:6,knockback:f.id==='titan'?350:245,sound:'heavy',level:'mid',limb:2};
    if(kind==='throw') return {startup:8,active:2,recovery:12,damage:6,reach:192,hitstop:7,knockback:250,sound:'throw',unblockable:true};
    if(kind==='special') return {startup:ex?7:8,active:4,recovery:ex?11:f.id==='titan'?14:12,damage:f.id==='titan'?(ex?11:8):(ex?13:10),reach:ex?245:220,hitstop:ex?6:7,knockback:ex?420:310,sound:ex?'heavy':'spicy',level:'mid',limb:ex?4:3,launcher:!ex,ender:ex};
    if(kind==='command') return {startup:10,active:2,recovery:17,damage:16,reach:202,hitstop:16,knockback:430,sound:'suplex',unblockable:true,kind:'suplex'};
    if(kind==='lasso') return {startup:15,active:5,recovery:18,damage:7,reach:250,hitstop:16,knockback:60,sound:'lasso',kind:'lasso'};
    return null;
  }
  function canCancel(f,kind) {
    const a=f.action;if(!a||a.kind==='dash'||a.ageF<a.startup+a.active)return false;
    if(kind==='heavy'&&a.kind==='light'&&!a.low&&a.ageF<=a.startup+a.active+6)return true;
    if(!a.confirmed)return false;
    if(a.launcher||a.ender||game.simTime<(f.heatUntil||0))return true;
    if(kind==='light')return a.kind==='light'&&a.chain<3;
    if(kind==='heavy')return a.kind==='light';
    if(kind==='special')return a.kind==='light'||a.kind==='heavy';
    if(a.launcher||a.ender||game.simTime<(f.heatUntil||0))return true;
    if(kind==='super')return ['light','heavy','special','lasso','command'].includes(a.kind);
    return false;
  }
  function startAttack(f,kind,opts={}) {
    if(!f || f.hp<=0 || f.stun>0 || f.superMove||game.fighters.some(x=>x.superMove)) return false;
    if(opts.ex&&f.meter<1)return false;
    const fromPose=fighterPose(f);
    // Solved fists include the pelvis translation; transition targets are local.
    fromPose.hands=fromPose.hands.map(([x,y])=>[x-fromPose.shift,y-fromPose.bodyY]);
    if(f.action&&canCancel(f,kind)){f.action=null;f.buffer=null;}
    if(f.action) {
      const total=f.action.startup+f.action.active+f.action.recovery;
      if(!f.buffer) f.buffer={kind,opts,expires:game.simTime+.22};
      return false;
    }
    f.blocking=false;
    const def=attackData(f,kind,!!opts.ex); if(!def) return false;
    const airString=game.fighters[1-f.index]?.launched;
    f.action={...def,...(airString&&['light','heavy','special'].includes(kind)?{startup:3,active:2,recovery:6}:{}),kind,airString,fromPose,age:0,ageF:0,hit:false,opts};f.attackSerial++;
    f.lastAction=kind; updateSpam(kind,f);
    Audio.cue(def.sound,f.id,opts.ex?1:0);
    if(kind==='light'){f.comboChain=(game.simTime-(f.lastLightAt||0)<.75)?(f.comboChain%3)+1:1;f.lastLightAt=game.simTime;f.action.chain=f.comboChain;}
    if(opts.ex){f.meter=clamp(f.meter-1,0,3);f.heatUntil=game.simTime+1.2;}
    return true;
  }
  function startSuper(f) {
    if(f&&(canCancel(f,'super')||f.action?.confirmed)&&f.meter>=3){f.action=null;f.buffer=null;}
    if(!f || f.meter<3 || f.stun>0 || f.action || f.superMove || game.fighters.some(x=>x.superMove) || game.screen!=='fight') return;
    const opponent=game.fighters[1-f.index];f.meter=0;f.action=null;f.blocking=false;f.keys.clear();f.facing=opponent.x>=f.x?1:-1;
    f.x=clamp(opponent.x-f.facing*(f.id==='titan'?168:152),MIN_X,MAX_X);
    if(Math.abs(opponent.x-f.x)<115) opponent.x=clamp(opponent.x+f.facing*45,MIN_X,MAX_X);
    const critical=f.hp/f.maxHp<.30, duration=f.id==='titan'?2.95:3.55;
    f.superMove={age:0,duration,critical,hitIndex:0,totalHits:f.id==='titan'?3:12,
      next:f.id==='titan'?[.72,1.43,2.18]:Array.from({length:12},(_,i)=>.47+i*.235),lastAt:f.id==='titan'?2.18:3.055};
    if(opponent.stun>0&&game.comboTimer[f.index]>0&&game.simTime>=(opponent.escapeUntil||0)){f.superMove.captured=true;opponent.stun=duration+FRAME;opponent.blocking=false;opponent.knock=0;}
    game.hitstop=Math.max(game.hitstop,20/60);game.superFreeze=.34;game.zoom=critical?1.44:1.13;game.flash=critical?1:.66;game.impact=3/60;
    game.impactKind=f.id;game.ultimateName=FIGHTERS[f.id].ult+(critical?' · CRITICAL ART':'')+'!';game.ultimateNameUntil=game.simTime+3.6;
    Crowd.react('super');game.burst=.72;game.shake=15;game.crowdCheer=1.5;game.lanternSway=22;
    Audio.setIntensity(1);Audio.cue(f.id==='titan'?'super-titan':'super-ronin',f.id);
    game.banner='';speak(FIGHTERS[f.id].ult+(critical?' Critical Art':''));
    const colors=f.id==='titan'?['#ff981d','#ffcf45','#fff2a7','#ff5b36']:['#ed354d','#ff7b44','#ffd166','#fff1b0'];
    addBurst(f.x,FLOOR-145,105,colors,1500,'star');
    for(let i=0;i<85*game.quality;i++) { game.particles.push({x:rand(0,W),y:Math.random()<.5?rand(0,110):rand(580,H),vx:rand(-120,120),vy:rand(-140,80),gravity:-20,life:rand(.4,1),maxLife:1,size:rand(3,10),color:colors[i%colors.length],shape:'star',rot:rand(0,TAU),age:0}); }
  }
  function dealSpecialEffect(attacker,target,move) {
    if(move.sound==='taco') {
      game.projectiles.push({owner:attacker,x:attacker.x+attacker.facing*78,y:FLOOR-175,vx:attacker.facing*(attacker.id==='titan'?330:390),life:2.5,damage:move.damage,color:FIGHTERS[attacker.id].color,kind:'taco',move,dir:attacker.facing,phase:Math.random()});
      return true;
    }
    return false;
  }
  function updateAttack(f,dt) {
    if(f.superMove) { updateSuper(f,dt); return; }
    if(f.stun>0) return;
    if(f.superMove) { updateSuper(f,dt); return; }
    if(!f.action) { if(f.buffer) { const b=f.buffer;f.buffer=null;if(game.simTime<=b.expires)startAttack(f,b.kind,b.opts); } return; }
    if(f.buffer&&game.simTime>f.buffer.expires)f.buffer=null;
    if(f.buffer&&canCancel(f,f.buffer.kind)){const b=f.buffer;f.buffer=null;startAttack(f,b.kind,b.opts);}
    if(f.action.kind==='dash'){const a=f.action;if(a.ageF>=a.startup&&a.ageF<a.startup+a.active)f.x=clamp(f.x+f.facing*(a.direction||1)*150/(a.active/60)*dt,MIN_X,MAX_X);}
    const a=f.action, prev=a.ageF; a.age+=dt;a.ageF+=dt*60;
    if(a.kind==='special' && a.projectile && prev<a.startup && a.ageF>=a.startup) { dealSpecialEffect(f,game.fighters[1-f.index],a);a.hit=true; }
    const activeStart=a.startup, activeEnd=a.startup+a.active;
    if(!a.hit && a.ageF>=activeStart && a.ageF<activeEnd+1) {
      const target=game.fighters[1-f.index], dx=target.x-f.x, inFront=dx*f.facing>-28, close=Math.abs(dx)<=a.reach, sameLane=(target.launched?target.y<510:Math.abs(f.y-target.y)<112);
      if(inFront&&close&&sameLane) {
        a.hit=true;const type=a.kind==='light'?'light':a.kind==='heavy'?'heavy':a.kind==='throw'?'throw':a.kind==='command'?'command':a.kind==='lasso'?'special':'special';
        resolveHit(f,target,a.damage,type,!!a.unblockable,a.hitstop,a.knockback,a);
        if(a.sound==='lasso') {target.x=clamp(f.x+f.facing*112,MIN_X,MAX_X);target.knock=0;}
        if(a.kind==='command') {target.x=clamp(f.x+f.facing*80,MIN_X,MAX_X);target.y=0;target.vy=0;game.shake=Math.max(game.shake,9);}
      }
    }
    if(a.ageF>=a.startup+a.active+a.recovery) { f.action=null;if(f.buffer) {const b=f.buffer;f.buffer=null;if(game.simTime<=b.expires)startAttack(f,b.kind,b.opts);} }
  }
  function updateSuper(f,dt) {
    const m=f.superMove;if(!m)return;
    const old=m.age;m.age+=dt;
    while(m.hitIndex<m.next.length && old<m.next[m.hitIndex] && m.age>=m.next[m.hitIndex]) {
      const final=m.hitIndex===m.totalHits-1,target=game.fighters[1-f.index];
      let dmg=(f.id==='titan'?10:28/12)*(m.critical?1.25:1);
      resolveHit(f,target,dmg,'super',false,24,final?590:(f.id==='titan'?270:65),null);m.hitIndex++;
      if(m.critical){game.burst=.8;game.flash=.9;game.shake=20;game.slowmo=.14;game.timeScale=.28;Audio.cue('super-impact',f.id);}
      if(final) {
        game.slowmo=.30;game.timeScale=.30;game.burst=.76;game.zoom=1.16;game.flash=.72;game.impact=3/60;game.shake=17;
        game.impactKind=f.id;Audio.cue('super-impact',f.id);if(m.critical){game.zoom=1.25;game.shake=22;game.hitstop=Math.max(game.hitstop,28*FRAME);game.slowmo=.42;game.timeScale=.22;}game.crowdCheer=2;
        const colors=f.id==='titan'?['#ff9f1c','#ffdd45','#ff704b','#fff0a5']:['#ea3851','#ff4c38','#ffca59','#fff0c3'];
        addBurst(640,365,110,colors,1800,'star');
        for(let i=0;i<75*game.quality;i++){const left=i%2===0;game.particles.push({x:left?rand(-30,220):rand(1060,1310),y:rand(120,610),vx:left?rand(700,1500):rand(-1500,-700),vy:rand(-330,330),gravity:0,life:rand(.32,.8),maxLife:.8,size:rand(8,24),color:colors[i%colors.length],shape:'line',rot:0,age:0});}
      }
    }
    if(m.age>m.duration) { f.superMove=null;f.heatUntil=game.simTime+2;Audio.setIntensity(0);game.timeScale=1;game.zoom=1.02; }
  }
  function resolveHit(attacker,target,baseDamage,type,unblockable,hitstopFrames,knockback,move) {
    if(!attacker || !target || attacker.hp<=0 || target.hp<=0 || (target.superMove&&type!=='super')) return;
    if(move?.level==='high'&&target.crouch&&!target.launched)return;
    if(game.mode==='training'&&target.index===1&&game.dummyMode==='block')target.blocking=true;
    if(type!=='super'&&game.simTime<(target.escapeUntil||0))return;
    const blocked=target.blocking&&!target.launched&&(move?.level==='low'?target.crouch:!target.crouch)&&!unblockable&&!(type==='super'&&attacker.superMove?.captured);
    if(blocked) { Audio.cue('block',target.id);Audio.cue('guard',target.id);gainMeter(target,.15);gainMeter(attacker,.08);target.stun=Math.max(target.stun,3*FRAME);
      if(move&&['heavy','special'].includes(move.kind)){move.recovery+=18;move.confirmed=false;move.blocked=true;attacker.punishUntil=game.simTime+(move.startup+move.active+move.recovery-move.ageF)*FRAME;}
      target.knock=75*attacker.facing;game.hitstop=Math.max(game.hitstop,3*FRAME);game.shake=Math.max(game.shake,type==='heavy'?4:1.7);
      addBurst((attacker.x+target.x)/2,FLOOR-142,14,['#fff2ab','#7fd9e2','#fff'],290,'star');game.lanternSway=Math.max(game.lanternSway,type==='heavy'?12:2);if(move)move.hit=true;return; }
    if(type==='super'&&attacker.superMove)attacker.superMove.captured=true;
    if(type!=='super'&&move&&attacker.action===move)move.confirmed=true;
    const counter=!!target.action&&target.action.ageF<=target.action.startup;
    const wasLaunched=!!target.launched;
    const targetRecovery=target.action&&target.action.ageF>(target.action.startup+target.action.active),punish=!!targetRecovery&&type!=='super';
    const comboCount=game.combo[attacker.index]+1;let damage=baseDamage*8*(comboCount>=5?.9:1)*(punish?1.2:1);
    target.hp=Math.max(0,target.hp-damage);if(attacker.index===0)game.matchDamage+=damage;game.combo[attacker.index]=comboCount;game.comboTimer[attacker.index]=1.1;if(attacker.index===0)game.maxCombo=Math.max(game.maxCombo,comboCount);
    target.blocking=false;target.crouch=false;target.action=null;target.buffer=null;target.knock=(['light','heavy','special'].includes(type)&&comboCount<6?8:knockback)*(attacker.facing||1);target.stun=(type==='super'?Math.max(10,((attacker.superMove?.duration||0)-(attacker.superMove?.age||0))*60+1):type==='heavy'||type==='command'?40:type==='special'?34:24)*FRAME;
    attacker.comboDamage=(comboCount===1?0:attacker.comboDamage||0)+damage;attacker.displayCombo=comboCount;attacker.comboDisplayUntil=game.simTime+1.6;
    if(type==='throw'||type==='command'){target.launched=true;target.launchOwner=attacker.index;target.y=30;target.vy=700;target.juggleHits=2;target.wasGround=false;target.knock=250*attacker.facing;}
    if(move?.chain===3&&type==='light'&&!wasLaunched){target.y=3;target.vy=200;target.wasGround=false;}
    target.hurtAt=game.simTime;target.hurtHeavy=type!=='light'||counter;
    if(type!=='super'&&(move?.launcher||wasLaunched)){
      target.launched=true;target.juggleHits=wasLaunched?(target.juggleHits||1)+1:1;target.launchOwner=attacker.index;
      target.y=Math.max(target.y,12);target.wasGround=false;target.vy=wasLaunched?Math.max(300,1000-target.y*1.5):move?.lightLaunch?1250:1700;
      target.knock=wasLaunched?35*attacker.facing:45*attacker.facing;target.stun=.8;
      if(wasLaunched&&(move?.ender||type==='heavy'||target.juggleHits>=5)){target.vy=-700;target.knock=420*attacker.facing;target.juggleEnd=true;}
      if(move?.launcher){game.zoom=1.055;game.hitstop=Math.max(game.hitstop,7*FRAME);}
    }
    if(counter&&!punish){if(!target.launched){target.crumpleUntil=game.simTime+22*FRAME;target.stun=Math.max(target.stun,22*FRAME);}sayBanner('COUNTER','',.45);game.hitstop=Math.max(game.hitstop,7*FRAME);}
    if(type!=='super'&&comboCount>=6){target.stun=0;target.knock=650*attacker.facing;target.escapeUntil=game.simTime+.6;}
    if(type!=='super')gainMeter(attacker,.35+Math.min(5,comboCount-1)*.08);gainMeter(target,.25);game.roundPerfect[target.index]=false;
    if(attacker.index===0&&comboCount>=5&&!game.comboReward5&&game.mode!=='training'){game.comboReward5=true;rewardCoins(10,'5-hit combo');}
    if(attacker.index===0&&comboCount>=10&&!game.comboReward10&&game.mode!=='training'){game.comboReward10=true;rewardCoins(25,'10-hit combo');}
    Audio.cue('hurt',target.id);Audio.cue(type==='throw'||type==='command'?'throw':'connect',attacker.id,Math.min(12,comboCount-1));
    if(punish){Crowd.react('punish');Audio.cue('punish',attacker.id);sayBanner('PUNISH COUNTER!','+20% DAMAGE',1.05);game.flash=Math.max(game.flash,.38);game.impactKind=attacker.id;game.hitstop=Math.max(game.hitstop,7*FRAME);}
    else game.hitstop=Math.max(game.hitstop,(hitstopFrames||5)*FRAME);
    if(!punish&&(type==='heavy'||type==='command'||type==='super'))Crowd.react('heavy');
    game.shake=Math.max(game.shake,type==='super'?15:type==='heavy'||type==='command'?3:type==='special'?5:0);
    game.lanternSway=Math.max(game.lanternSway,type==='heavy'||type==='command'||type==='super'?16:4);
    const x=target.x-attacker.facing*38,y=wasLaunched?FLOOR-140-target.y:FLOOR-(move?.level==='low'?34:move?.level==='high'?300:move?.launcher?260:245)-target.y;
    const colors=attacker.id==='titan'?['#ff9f1c','#ffd166','#fff5ba','#f75a43']:['#e63946','#ff895e','#fff3bf','#ffc94f'];
    game.particles.push({x,y,vx:0,vy:0,gravity:0,life:8*FRAME,maxLife:8*FRAME,size:type==='light'?21:34,color:type==='light'?'#fff8dc':'#ffd166',shape:'star',rot:0,age:0});
    const contactParticleStart=game.particles.length;
    addBurst(x,y,type==='super'?22:type==='heavy'||type==='command'?48:type==='special'?35:22,colors,type==='super'?1350:type==='heavy'?780:520,type==='light'?'star':'dot');
    if(type!=='super')for(let i=contactParticleStart;i<game.particles.length;i++){const p=game.particles[i];p.life=p.maxLife=rand(6,10)*FRAME;}
    game.floating.push({x:target.x,y:FLOOR-242-target.y,label:`-${Math.ceil(damage)}`,size:type==='super'?38:type==='heavy'?29:22,color:punish?'#ff726a':type==='super'?'#fff287':'#fff3d0',life:.8});
    Audio.cue('knockback',target.id);
    if(type==='light'&&!game.firstHit){game.firstHit=true;sayBanner('FIRST HIT!','PUNCHED THROUGH THE NIGHT MARKET',.9);}
    if(target.hp<=0&&game.mode!=='training') endRound(attacker.index);else if(targetRecovery&&game.slowmo<=0) {game.slowmo=8/60;game.timeScale=.5;}
  }
  function rewardCoins(amount,reason) {
    if(game.mode==='training'||game.mode==='local') return;
    store.coins+=amount;game.coinsEarned+=amount;saveStore();Audio.cue('coin');game.shopNotice=`+${amount} Koin Pasar · ${reason}`;game.shopNoticeAt=game.simTime+1.3;
  }
  function endRound(winner) {
    if(game.fightEnded)return;
    if(winner==null)winner=game.fighters[0].hp/game.fighters[0].maxHp>=game.fighters[1].hp/game.fighters[1].maxHp?0:1;
    Crowd.react('ko');
    game.fightEnded=true;if(winner===0&&game.roundPerfect[0])game.perfectRounds++;game.wins[winner]++;game.lastRoundWinner=winner;
    if(game.mode!=='training'&&winner===0){rewardCoins(20,'round win');if(game.roundPerfect[0])rewardCoins(30,'perfect round');}
    const defeated=game.fighters[1-winner];if(defeated.hp<=0){defeated.launched=true;defeated.down=0;defeated.y=Math.max(12,defeated.y);defeated.vy=440;defeated.koTail=true;defeated.koVx=-defeated.facing*220;}
    game.matchWins=game.wins[0];game.roundStart=Infinity;game.fighters.forEach(f=>{f.action=null;f.superMove=null;f.blocking=false;});
    const completed=game.wins[0]>=2||game.wins[1]>=2||game.round>=3;
    if(completed) {
      const matchWinner=game.wins[0]===game.wins[1]?(game.fighters[0].hp>=game.fighters[1].hp?0:1):game.wins[0]>game.wins[1]?0:1;
      game.matchWins=matchWinner===0?2:0;
      if(game.mode!=='training'){if(matchWinner===0)rewardCoins(50,'fight win');else rewardCoins(10,'fight loss');}
      if(matchWinner===0){Audio.cue('win');sayBanner('FIRST WIN!','MARKET CHAMPION',1.5);const score=Math.round(1000+game.matchDamage+50*game.maxCombo+500*(game.perfectRounds||0));const prev=store.best[game.selected];if(game.mode!=='local'){const time=Math.round(game.matchElapsed*10)/10;store.best[game.selected]={score:Math.max(score,typeof prev==='number'?prev:prev?.score||0),time:Math.min(time,prev?.time||Infinity)};}if(!store.unlocks.includes(game.selected))store.unlocks.push(game.selected);saveStore();}
      else {Audio.cue('ko');sayBanner('K.O.','RUN IT BACK',1.4);}
    } else {Audio.cue('ko');sayBanner(game.roundPerfect[winner]?'PERFECT!':'K.O.!',`ROUND ${game.round} COMPLETE`,1.1);}
    Audio.setIntensity(.8);game.koMusicUntil=game.simTime+2;game.screen='roundResult';
  }

  function doPlayerAction(key) {
    if(game.screen==='title') {if(key==='enter'&&game.focusIndex>0&&game.buttons[game.focusIndex]){callButton(game.buttons[game.focusIndex].action);return;}if(key==='enter'||key==='space'||key==='j')callButton(()=>openMode('arcade'));else if(key==='s')callButton(()=>{game.shopFilter='titan';setScreen('shop');});else if(key==='v')callButton(()=>openMode('vs'));else if(key==='t')callButton(()=>openMode('training'));return;}
    if(game.screen==='select') {
      if(key==='left'||key==='a')game.selected='titan';if(key==='right'||key==='d')game.selected='ronin';
      if(key==='enter'||key==='space'||key==='j')callButton(()=>game.buttons.find(b=>b.id==='choose')?.action());if(key==='escape')setScreen('title');return;
    }
    if(['settings','howto','records','modes'].includes(game.screen)){if(key==='escape')setScreen('title');if(key==='enter'&&game.buttons[game.focusIndex])callButton(game.buttons[game.focusIndex].action);return;}
    if(game.screen==='difficulty'){if(key==='left'||key==='a')game.difficulty='easy';if(key==='right'||key==='d')game.difficulty='normal';if(key==='enter')startMatch();if(key==='escape')setScreen('select');return;}
    if(game.screen==='trainingSetup'){if(key==='enter')startMatch();if(key==='escape')setScreen('select');return;}
    if(game.screen==='shop'){if(key==='escape')setScreen('title');if(key==='left'||key==='a')game.shopFilter='titan';if(key==='right'||key==='d')game.shopFilter='ronin';if(key==='enter')game.buttons.find(b=>b.id==='buy-skin')?.action();return;}
    if(game.screen==='pause'){if(key==='escape'){game.screen='fight';Audio.cue('ui');}else if(key==='enter'&&game.buttons[game.focusIndex])callButton(game.buttons[game.focusIndex].action);return;}
    if(game.screen==='roundResult'){if(key==='enter'||key==='space'){if(game.wins[0]<2&&game.wins[1]<2&&game.round<3){game.round++;beginRound();}else startMatch();}if(key==='escape')setScreen('title');return;}
    if(game.screen!=='fight'||game.fightEnded)return;
    const f=game.fighters[0];if(key==='escape'){pauseGame();return;}
    if(key==='j')startAttack(f,'light');if(key==='k')startAttack(f,'heavy');if(key==='h')startAttack(f,'throw');
    if(key==='l'){const back=(f.keys.has('a')&&f.facing>0)||(f.keys.has('d')&&f.facing<0),forward=(f.keys.has('d')&&f.facing>0)||(f.keys.has('a')&&f.facing<0);startAttack(f,'special',{dir:back?'back':forward?'forward':'neutral',ex:f.keys.has('shift')&&f.meter>=1});}
    if(key==='u')startSuper(f);if(key==='space')dash(f);
  }
  function dash(f,direction=1) {
    if(game.screen!=='fight'||f.stun>0||f.action||f.superMove)return;
    f.blocking=false;f.knock=0;f.action={kind:'dash',direction,age:0,ageF:0,startup:3,active:direction===-1?10:8,recovery:3,hit:false};
    Audio.cue('dash',f.id);game.shake=Math.max(game.shake,1.8);addBurst(f.x-f.facing*30,FLOOR-8,13,['#ffd166','#fff1bb',FIGHTERS[f.id].color],260,'line');
  }


  function handleP2(e,down){
    if(game.mode!=='local'||game.screen!=='fight')return false;
    const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Numpad1:'light',Numpad2:'heavy',Numpad3:'special',Numpad0:'dash',Enter:'super',NumpadEnter:'super',Numpad5:'throw',Numpad7:'ex'};
    const a=map[e.code];if(!a)return false;e.preventDefault();Audio.ensure();const f=game.fighters[1];const tag='p2:'+a;
    if(!down){game.keys.delete(tag);f.keys.delete(a);if(a==='down'){f.crouch=false;f.blocking=false;f.blockTime=0;}return true;}
    if(game.keys.has(tag))return true;game.keys.add(tag);f.keys.add(a);
    if(a==='up')jump(f);else if(a==='down'){f.crouch=true;f.blocking=!f.stun&&!f.action&&!f.superMove;}
    else if(a==='light'||a==='heavy'||a==='throw')startAttack(f,a);
    else if(a==='special'||a==='ex'){const directed=f.keys.has('left')||f.keys.has('right');startAttack(f,'special',{dir:directed?'forward':'neutral',ex:a==='ex'&&f.meter>=1});}
    else if(a==='dash')dash(f);else if(a==='super')startSuper(f);
    if(a==='left'||a==='right'){const now=performance.now();if(now-(game.lastTap[tag]||0)<240)dash(f,(a==='right'?1:-1)*f.facing);game.lastTap[tag]=now;}
    return true;
  }

  function mapKey(key) {
    const k=key.toLowerCase();
    return ({' ':'space','arrowleft':'left','arrowright':'right','arrowup':'up','arrowdown':'down','escape':'escape','enter':'enter','numpad1':'j','numpad2':'k','numpad3':'l','numpad0':'space','shift':'shift'})[k]||k;
  }
  function movementKey(k) { return ['a','d','w','s','left','right','up','down'].includes(k); }
  function onKeyDown(e) {
    if(handleP2(e,true))return;
    const k=mapKey(e.key);
    if(['space','left','right','up','down'].includes(k)) e.preventDefault();
    Audio.ensure();
    if(!game.keys.has(k)) {
      game.keys.add(k);
      if(game.screen==='fight') {
        const f=game.fighters[0];if(k==='shift')f.keys.add('shift');
        if(k==='a'||k==='d') {
          const now=performance.now(), last=game.lastTap[k]||0;
          if(now-last<240) dash(f,(k==='d'?1:-1)*f.facing);
          game.lastTap[k]=now;
        }
        if(k==='o')startAttack(f,'uppercut');
        if(k==='i')startAttack(f,'knee');
        if(k==='w'&&!f.stun&&!f.superMove&&!f.y) jump(f);
        if(k==='left'&&!f.stun&&!f.superMove) { /* P1 remains A/D; arrows are menu only. */ }
      }
      if(game.screen!=='fight'||!movementKey(k)) doPlayerAction(k);
      if(game.screen==='fight'&&['a','d','s','shift'].includes(k)) { const f=game.fighters[0]; if(f) f.keys.add(k); if(k==='s'&&f){f.crouch=true;f.blocking=!f.stun&&!f.action&&!f.superMove;} }
    }
  }
  function onKeyUp(e) {
    if(handleP2(e,false))return;
    const k=mapKey(e.key);game.keys.delete(k);
    if(movementKey(k)||k==='shift') {
      const f=game.fighters[0]; if(f) {f.keys.delete(k);if(k==='s'){f.blocking=false;f.blockTime=0;}}
    }
  }
  function jump(f) {
    if(f.y>0||f.stun>0||f.superMove||game.screen!=='fight')return;
    f.jumpPrep=3*FRAME;f.wasGround=false;Audio.cue('jump',f.id);game.combo[f.index]=0;
  }
  window.addEventListener('keydown',onKeyDown,{passive:false});
  window.addEventListener('keyup',onKeyUp);
  window.addEventListener('blur',()=>{clearTouchState();game.keys.clear();game.touch.clear();game.touchJump=false;game.fighters.forEach(f=>{f.keys.clear();f.blocking=false;});});

  function coords(e) {
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
  }
  canvas.addEventListener('pointermove',e=>{const p=coords(e);game.pointer.x=p.x;game.pointer.y=p.y;game.pointer.inside=true;});
  canvas.addEventListener('pointerleave',()=>{game.pointer.inside=false;});
  canvas.addEventListener('pointerdown',e=>{
    if(e.target!==canvas)return;
    Audio.ensure();const p=coords(e);game.pointer.x=p.x;game.pointer.y=p.y;game.pointer.inside=true;
    const hit=game.buttons.find(b=>b.active&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
    if(hit) callButton(hit.action); else if(game.screen==='fight') canvas.focus({preventScroll:true});
  });
  canvas.addEventListener('keydown',e=>{if(e.key==='Tab') {e.preventDefault();game.focusIndex=(game.focusIndex+1)%Math.max(1,game.buttons.length);Audio.cue('ui');}});
  function touchAction(action,down) {
    const f=game.fighters[0];Audio.ensure();
    if(!f||game.screen!=='fight') { if(down) return; }
    if(!down) {
      game.touch.delete(action);if(action==='block'&&f){f.blocking=false;f.blockTime=0;}return;
    }
    if(game.touch.has(action))return;
    game.touch.add(action);
    if(!f)return;
    if(action==='light')startAttack(f,'light');
    if(action==='heavy')startAttack(f,game.touch.has('block')?'uppercut':'heavy');
    if(action==='throw')startAttack(f,'throw');
    if(action==='jump')jump(f);
    if(action==='ex'&&f.meter>=1)startAttack(f,'special',{dir:Math.abs(game.touchAxis)>.35?'forward':'neutral',ex:true});
    if(action==='special'&&game.touch.has('block'))startAttack(f,'knee');
    else if(action==='special') startAttack(f,'special',{dir:game.touchAxis < -.35?'back':game.touchAxis>.35?'forward':'neutral',ex:false});
    if(action==='block'&&f.stun<=0){f.blocking=true;if(!f.blockTime)Audio.cue('block',f.id);}
    if(action==='dash')dash(f);
    if(action==='super')startSuper(f);
  }
  actionButtons.forEach(btn=>{
    const action=btn.dataset.action;
    btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();btn.setPointerCapture(e.pointerId);btn.classList.add('pressed');touchAction(action,true);});
    btn.addEventListener('pointerup',e=>{e.preventDefault();btn.classList.remove('pressed');touchAction(action,false);});
    btn.addEventListener('pointercancel',()=>{btn.classList.remove('pressed');touchAction(action,false);});
    btn.addEventListener('lostpointercapture',()=>{btn.classList.remove('pressed');touchAction(action,false);});
  });
  const p2Held=new Set();
  function p2TouchAction(action,down){const f=game.fighters[1];if(!f)return;if(!down){p2Held.delete(action);if(action==='block'){f.keys.delete('block');f.blocking=false;}return;}if(game.screen!=='fight'||p2Held.has(action))return;p2Held.add(action);Audio.ensure();if(['light','heavy','throw'].includes(action))startAttack(f,action);if(action==='jump')jump(f);if(action==='ex'&&f.meter>=1)startAttack(f,'special',{dir:f.keys.has('left')||f.keys.has('right')?'forward':'neutral',ex:true});if(action==='special')startAttack(f,'special',{dir:f.keys.has('left')||f.keys.has('right')?'forward':'neutral'});if(action==='block'){f.keys.add('block');f.blocking=!f.stun&&!f.action;}if(action==='dash')dash(f);if(action==='super')startSuper(f);}
  secondActions.querySelectorAll('button').forEach(btn=>{btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);p2TouchAction(btn.dataset.action,true);});for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,e=>{e.preventDefault();p2TouchAction(btn.dataset.action,false);});});
  const stick2=document.getElementById('stick2'),nub2=stick2.querySelector('span');let pointer2=null;
  function updateStick2(e){const f=game.fighters[1];if(!f||game.screen!=='fight')return;const r=stick2.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=r.width*.39,scale=Math.min(1,max/Math.max(1,Math.hypot(dx,dy)));nub2.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;for(const key of ['left','right'])f.keys.delete(key);if(Math.abs(dx)>max*.2)f.keys.add(dx<0?'left':'right');if(dy<-max*.36)jump(f);if(dy>max*.4)f.keys.add('crouch');else f.keys.delete('crouch');f.crouch=f.keys.has('crouch');}
  stick2.addEventListener('pointerdown',e=>{e.preventDefault();pointer2=e.pointerId;stick2.setPointerCapture(e.pointerId);updateStick2(e);});stick2.addEventListener('pointermove',e=>{if(e.pointerId===pointer2)updateStick2(e);});for(const event of ['pointerup','pointercancel','lostpointercapture'])stick2.addEventListener(event,()=>{pointer2=null;nub2.style.transform='';const f=game.fighters[1];if(f){f.keys.delete('left');f.keys.delete('right');f.keys.delete('crouch');f.crouch=false;}});
  let stickPointer=null;
  function updateStick(e) {
    const r=stick.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
    const dx=e.clientX-cx,dy=e.clientY-cy,dist=Math.hypot(dx,dy),max=r.width*.39,scale=dist>max?max/dist:1;
    stickNub.style.transform=`translate(${dx*scale}px, ${dy*scale}px)`;
    game.touchAxis=clamp(dx/max,-1,1);
    if(Math.abs(dx)>max*.2){game.touch.add(dx<0?'left':'right');game.touch.delete(dx<0?'right':'left');} else {game.touch.delete('left');game.touch.delete('right');}
    if(dy<-max*.36&&!game.touchJump){game.touchJump=true;jump(game.fighters[0]);}
    if(dy>-max*.15)game.touchJump=false;
    if(dy>max*.4)game.touch.add('crouch');else game.touch.delete('crouch');
  }
  stick.addEventListener('pointerdown',e=>{e.preventDefault();Audio.ensure();stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);updateStick(e);});
  stick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e);});
  const releaseStick=()=>{stickPointer=null;stickNub.style.transform='';game.touchAxis=0;game.touch.delete('left');game.touch.delete('right');game.touch.delete('crouch');game.touchJump=false;};
  stick.addEventListener('pointerup',releaseStick);stick.addEventListener('pointercancel',releaseStick);stick.addEventListener('lostpointercapture',releaseStick);
  function clearTouchState(){game.touch.clear();game.touchAxis=0;game.touchJump=false;p2Held.clear();releaseStick();pointer2=null;nub2.style.transform='';}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTouchState();game.keys.clear();game.touch.clear();game.touchJump=false;game.fighters.forEach(f=>{f.keys.clear();f.blocking=false;});}else Audio.ensure();});

  function runAI(f,currentPlayer,dt) {
    const reactionFrames=game.difficulty==='easy'?24:15;
    const observed=game.observations[Math.max(0,game.observations.length-1-reactionFrames)];
    const player=observed||{x:414,y:0,blocking:false,blockTime:0,action:null};
    if(game.mode==='training') {
      f.blocking=game.dummyMode==='block';
      if(game.dummyMode==='jump'&&game.simTime>=f.dummyAt){jump(f);f.dummyAt=game.simTime+1.5;}
      if(game.dummyMode==='crouch') f.crouch=true; else f.crouch=false;
      return;
    }
    if(f.stun>0||f.superMove||f.hp<=0)return;
    if(f.action?.blocked)return;
    if(!f.action&&currentPlayer.action?.blocked&&Math.abs(currentPlayer.x-f.x)<192){f.blocking=false;f.crouch=false;startAttack(f,'light');f.aiAt=game.simTime+.4;return;}

    if(!f.action&&f.attackSerial>=(f.aiRetreatAfter||3)&&Math.abs(player.x-f.x)<240){f.aiRetreatAfter=f.attackSerial+3;dash(f,-1);f.aiAt=game.simTime+.35;return;}
    if(!f.action&&!f.blocking&&Math.abs(player.x-f.x)>181){f.x=clamp(f.x+Math.sign(player.x-f.x)*FIGHTERS[f.id].speed*83*dt,MIN_X,MAX_X);if(game.simTime>=f.stepAt){Audio.cue('step',f.id);f.stepAt=game.simTime+.32;}}
    if(f.action?.hit&&f.action.kind==='light'&&game.combo[f.index]<3){startAttack(f,f.comboChain<3?'light':'heavy');return;}
    if(game.simTime<f.aiAt)return;
    const isEasy=game.difficulty==='easy';
    const reaction=isEasy?.4:.25;
    const blockChance=isEasy?.22:.5;
    const sloppy=isEasy?.30:.12;
    const decisionGap=isEasy?.5:.36;
    const aggression=isEasy?.35:.55;
    const dx=player.x-f.x, dist=Math.abs(dx), front=dx*f.facing>0;
    const cheese=!!player.action&&player.action.kind===f.lastObservedKind;f.lastObservedKind=player.action?.kind;
    const turtling=player.blocking&&player.blockTime>(isEasy?1.35:.85);
    const telegraph=!!player.action&&!player.action.hit&&player.action.ageF>=player.action.startup*.55;
    if(telegraph&&front&&dist<player.action.reach+40&&Math.random()<Math.min(.93,blockChance+(cheese?.24:0))) {
      f.crouch=player.action.level==='low';f.blocking=true;f.blockTime+=decisionGap;f.aiAt=game.simTime+Math.max(.1,reaction*.5);if(!f.blockTime)Audio.cue('block',f.id);return;
    }
    f.blocking=false;
    if(turtling&&dist<185) { startAttack(f,f.id==='titan'?'special':'throw',{dir:'back'});f.aiAt=game.simTime+decisionGap;return; }
    if(cheese&&Math.random()<.38) { f.blocking=true;f.blockTime=.3;f.aiAt=game.simTime+reaction;return; }
    if(f.meter>=3 && Math.random()<(isEasy?.09:.20) && dist<350) { startSuper(f);f.aiAt=game.simTime+1.3;return; }
    const close=(dist<210), mid=(dist<390);
    if(Math.random()<sloppy){f.aiAt=game.simTime+decisionGap;return;}
    if(player.y>40&&dist<185&&Math.random()<(isEasy?.2:.5)){startAttack(f,'heavy');f.aiAt=game.simTime+reaction;return;}
    if(player.action&&player.action.ageF>player.action.startup+player.action.active&&dist<190&&Math.random()<(isEasy?.25:.55)){startAttack(f,'light');f.aiAt=game.simTime+reaction;return;}
    if(close) {
      const roll=Math.random();
      if(f.id==='titan'&&roll<.28)startAttack(f,'special',{dir:'back'});
      else if(f.id==='ronin'&&roll<.30)startAttack(f,'special',{dir:'back'});
      else if(roll<aggression) startAttack(f,roll<aggression*.55?'light':'heavy');
      else if(roll<aggression+.14)startAttack(f,'throw');
      else f.blocking=Math.random()<blockChance;
    } else if(mid && Math.random()<aggression*.52) {
      if(f.id==='titan'&&dist>260)startAttack(f,'special',{dir:'neutral'});
      else if(f.id==='ronin'&&dist>235)startAttack(f,'special',{dir:'forward'});
      else {f.x+=Math.sign(dx)*FIGHTERS[f.id].speed*83*dt;}
    } else if(!mid || Math.random()<.22) f.x+=Math.sign(dx)*FIGHTERS[f.id].speed*83*dt;
    f.x=clamp(f.x,MIN_X,MAX_X);f.aiAt=game.simTime+decisionGap*(1+Math.random()*.45);
  }
  function updateMovement(f,dt) {
    const oldX=f.x;
    f.crouchBlend=clamp((f.crouchBlend||0)+(f.crouch?1:-1)*dt*60/4,0,1);
    f.guardBlend=clamp((f.guardBlend||0)+(f.blocking?1:-1)*dt*60/2,0,1);
    f.landing=Math.max(0,(f.landing||0)-dt);
    if(f.jumpPrep>0){f.jumpPrep-=dt;if(f.jumpPrep<=0)f.vy=1600;}
    if(f.down>0){f.down=Math.max(0,f.down-dt);f.stun=Math.max(f.stun,f.down);}
    if((f.index===0&&(f.keys.has('s')||game.touch.has('block')))||(game.mode==='local'&&f.index===1&&(f.keys.has('down')||f.keys.has('block'))))f.blocking=!f.stun&&!f.action&&!f.superMove;
    if(f.index===0&&!f.action&&!f.stun)f.blocking=f.keys.has('s')||game.touch.has('block');
    if(f.index===1&&game.mode==='local'&&!f.action&&!f.stun)f.blocking=f.keys.has('down')||f.keys.has('block');
    if(f.index===0)f.crouch=f.keys.has('s')||game.touch.has('crouch');else if(game.mode==='local')f.crouch=f.keys.has('down')||f.keys.has('crouch');
    if(!f.action&&!f.stun&&!f.superMove&&((f.facing===1&&(f.keys.has('a')||f.keys.has('left')))||(f.facing===-1&&(f.keys.has('d')||f.keys.has('right'))))&&!f.crouch&&game.fighters[1-f.index].action)f.blocking=true;
    if(f.blocking) {f.blockTime+=dt;if(!f.lastBlockCue){Audio.cue('block',f.id);f.lastBlockCue=true;} }
    else {f.blockTime=0;f.lastBlockCue=false;}
    if(f.stun>0) f.stun=Math.max(0,f.stun-dt);
    if(f.knock) { f.x=clamp(f.x+f.knock*dt*.72,MIN_X,MAX_X);f.knock*=Math.pow(.055,dt);if(Math.abs(f.knock)<4)f.knock=0; }
    if(f.index===0||game.mode==='local') {
      if(f.keys.has('left')&&!f.stun&&!f.action&&!f.blocking&&!f.superMove)f.x-=FIGHTERS[f.id].speed*83*dt;
      if(f.keys.has('right')&&!f.stun&&!f.action&&!f.blocking&&!f.superMove)f.x+=FIGHTERS[f.id].speed*83*dt;
      if(f.index===0&&!f.stun&&!f.action&&!f.blocking&&!f.superMove&&game.touch.has('left'))f.x-=FIGHTERS[f.id].speed*83*dt;
      if(f.index===0&&!f.stun&&!f.action&&!f.blocking&&!f.superMove&&game.touch.has('right'))f.x+=FIGHTERS[f.id].speed*83*dt;
      if(!f.stun&&!f.action&&!f.blocking&&!f.superMove&&f.keys.has('a'))f.x-=FIGHTERS[f.id].speed*83*dt;
      if(!f.stun&&!f.action&&!f.blocking&&!f.superMove&&f.keys.has('d'))f.x+=FIGHTERS[f.id].speed*83*dt;
      const moving=(game.touch.has('left')||game.touch.has('right')||f.keys.has('a')||f.keys.has('d')||f.keys.has('left')||f.keys.has('right'))&&!f.blocking&&!f.action&&!f.stun;
      if(moving && game.simTime>=f.stepAt) {Audio.cue('step',f.id);f.stepAt=game.simTime+.30;}
    } else runAI(f,game.fighters[0],dt);
    if(f.y>0||f.vy>0) {
      f.y+=f.vy*dt;f.vy-=4830*dt;
      if(f.y<=0) {f.y=0;f.vy=0;if(!f.wasGround){Audio.cue('land',f.id);f.landing=.12;addBurst(f.x,FLOOR,12,['#ecd2ab','#fff0c8'],180);}
        if(f.launched){f.launched=false;f.down=.30;f.stun=.30;f.landAt=game.simTime;game.fighters[f.launchOwner].comboDisplayUntil=game.simTime+.5;game.comboTimer[f.launchOwner]=0;game.combo[f.launchOwner]=0;}
        f.wasGround=true;}
    }
    f.x=clamp(f.x,MIN_X,MAX_X);f.moving=Math.abs(oldX-f.x)>.1&&!f.action&&!f.stun;f.walkPhase=(f.walkPhase||0)+Math.abs(f.x-oldX)*.052;if(f.moving&&Math.floor(f.walkPhase/Math.PI)!==f.lastFoot){f.lastFoot=Math.floor(f.walkPhase/Math.PI);addBurst(f.x,FLOOR,4,['#dac19b'],80);}
    if(f.index===0 && f.blocking && f.blockTime>0 && game.simTime-f.lastMeterAt>.7) {gainMeter(f,.01);f.lastMeterAt=game.simTime;}
  }
  function simulationStep(dt) {
    if(game.screen==='pause'||(game.screen==='fight'&&isPortrait()))return;
    game.simTime+=dt;if(game.koMusicUntil&&game.simTime>game.koMusicUntil){Audio.setIntensity(0);game.koMusicUntil=0;}
    game.shake=Math.max(0,game.shake-dt*28);game.flash=Math.max(0,game.flash-dt*2.7);
    game.burst=Math.max(0,game.burst-dt);game.zoom=mix(game.zoom,1,1-Math.exp(-dt*4.2));game.lanternSway*=Math.pow(.07,dt);game.superFreeze=Math.max(0,game.superFreeze-dt);
    game.slowmo=Math.max(0,game.slowmo-dt);if(game.slowmo<=0)game.timeScale=1;
    game.comboTimer=game.comboTimer.map((v,i)=>{const n=Math.max(0,v-dt);if(!n)game.combo[i]=0;return n;});
    if(game.screen==='fight'&&!game.fightEnded&&!isPortrait()&&game.simTime>=game.roundStart) {
      if(!game.roundAnnounced&&game.mode!=='training'){game.roundAnnounced=true;sayBanner('FIGHT','',.5);Audio.cue('fight');}
      if(game.simTime>=game.roundStart && game.mode!=='training') {game.matchElapsed+=dt;game.timer=Math.max(0,game.timer-dt);if(game.timer<=0)endRound(null);}
      const visible=game.fighters[0];game.observations.push({x:visible.x,y:visible.y,blocking:visible.blocking,blockTime:visible.blockTime,action:visible.action?{kind:visible.action.kind,ageF:visible.action.ageF,startup:visible.action.startup,active:visible.action.active,reach:visible.action.reach,level:visible.action.level,hit:visible.action.hit}:null});if(game.observations.length>90)game.observations.shift();
      for(const f of game.fighters) {
        f.facing=(game.fighters[1-f.index].x>=f.x)?1:-1;
        updateMovement(f,dt);
        updateAttack(f,dt);
        if(game.screen!=='fight'||game.fightEnded)break;
      }
      // Solids gently separate while preserving facing and corner boundaries.
      const a=game.fighters[0],b=game.fighters[1];
      if(a&&b&&Math.abs(a.x-b.x)<180&&Math.abs(a.y-b.y)<92) {const push=(180-Math.abs(a.x-b.x))*.5;a.x=clamp(a.x-Math.sign(b.x-a.x)*push,MIN_X,MAX_X);b.x=clamp(b.x+Math.sign(b.x-a.x)*push,MIN_X,MAX_X);}
    }
    if(game.screen==='roundResult')for(const f of game.fighters)if(f.koTail&&f.launched){f.vy-=2100*dt;f.y+=f.vy*dt;f.x=clamp(f.x+f.koVx*dt,MIN_X,MAX_X);if(f.y<=0){f.y=0;f.vy=0;f.launched=false;f.down=1;f.landAt=game.simTime;addBurst(f.x,FLOOR,14,['#d9b78c'],180);}}
    if(game.mode==='training'&&game.screen==='fight'){game.timer=Infinity;const dummy=game.fighters[1];if(dummy&&dummy.hp<=0){dummy.hp=dummy.maxHp;dummy.stun=0;} }
    if(game.screen==='fight'&&game.mode!=='training') {
      if(game.simTime>game.roundStart&&game.timer<60&&game.roundPerfect[0]&&game.roundPerfect[1]) { /* perfect state remains latched until round ends */ }
    }
  }

  function renderScreen(dt) {
    game.buttons=[];
    const wideLocal=game.mode==='local'&&innerWidth>=1100&&matchMedia('(pointer: coarse)').matches;
    shell.classList.toggle('local-touch',wideLocal);shell.classList.toggle('touch-fight',game.screen==='fight');document.getElementById('touch-controls').style.visibility=game.screen==='fight'&&(game.mode!=='local'||wideLocal)?'visible':'hidden';
    secondTouch.style.visibility=game.screen==='fight'&&wideLocal?'visible':'hidden';
    secondTouch.querySelector('[data-action="super"]').classList.toggle('ready',!!game.fighters[1]&&game.fighters[1].meter>=3);
    if(game.screen==='fight') {drawWorld(dt);drawMeters();if(game.mode==='local'&&!wideLocal&&matchMedia('(pointer: coarse)').matches)text('2P needs a wider screen or keyboard',640,605,26,'#fff0bd','center',1000,'#21122b',5);}
    else {
      drawWorld(dt);
      if(game.screen==='title')drawTitle();
      else if(game.screen==='select')drawSelect();
      else if(game.screen==='difficulty')drawDifficulty();
      else if(game.screen==='trainingSetup')drawTrainingSetup();
      else if(game.screen==='shop')drawShop();
      else if(game.screen==='pause') {drawMeters();drawPause();}
      else if(game.screen==='roundResult') {drawMeters();drawRoundResult();}
      else if(['settings','howto','records','modes'].includes(game.screen))window.FTFMenus.draw(game.screen,{ctx,game,store,settings,FIGHTERS,Audio,text,button,roundRect,translucentPanel,drawTopCoin,drawMenuScrim,setScreen,openMode,saveSettings,I18n});
    }
    if(game.screen==='fight'&&game.mode==='training'){
      const dummyModes=['idle','crouch','jump','block'];
      button('dummy-mode','DUMMY: '+game.dummyMode.toUpperCase(),280,163,205,30,()=>{game.dummyMode=dummyModes[(dummyModes.indexOf(game.dummyMode)+1)%4];Audio.cue('ui');},{size:16,radius:6,fill:'#28645f'});
      button('train-reset','RESET',500,163,110,30,()=>beginRound(),{size:16,radius:6,fill:'#21142f'});
    }
    if(game.screen==='fight') {
      // Accessible mode labels live in the canvas and the live region.
    }
  }
  function frame(now) {
    game.frameNumber=(game.frameNumber||0)+1;
    if(!game.lastTime)game.lastTime=now;
    const raw=Math.min(.05,(now-game.lastTime)/1000);game.lastTime=now;game.fxDelta=raw;game.fxTime=(game.fxTime??game.simTime)+raw;
    game.impact=Math.max(0,game.impact-raw);
    game.smoothedFrame=(game.smoothedFrame||1/60)+(raw-(game.smoothedFrame||1/60))*.08;
    const fps=game.smoothedFrame>0?1/game.smoothedFrame:60;
    if(fps<45) {game.lowFpsFor+=raw;game.highFpsFor=0;if(game.lowFpsFor>=3&&settings.quality==='auto')game.quality=.5;}
    else if(fps>=50) {game.highFpsFor+=raw;game.lowFpsFor=0;if(game.highFpsFor>=12&&settings.quality==='auto')game.quality=1;}
    // Hitstop uses wall time, so a 24-frame impact actually releases itself.
    let remaining=raw;
    if(game.hitstop>0) {const freeze=Math.min(game.hitstop,remaining);game.hitstop-=freeze;remaining-=freeze;}
    if(remaining>0) {
      const slow=game.screen==='fight'?game.timeScale:1;
      game.accumulator+=remaining*slow;
      let guard=0;
      while(game.accumulator>=FRAME&&guard++<5) {simulationStep(FRAME);game.accumulator-=FRAME;}
      if(guard===5)game.accumulator=Math.min(game.accumulator,FRAME);
      renderScreen(remaining*slow);
    } else renderScreen(0);
    requestAnimationFrame(frame);
  }

  function fitCanvas() {
    const w=window.innerWidth,h=window.innerHeight;
    const ratio=16/9;
    if(matchMedia('(pointer: coarse)').matches&&w>h&&game.mode!=='local'){shell.style.width=w+'px';shell.style.height=h+'px';return;}
    shell.style.width=`${Math.min(w,h*ratio)}px`;
    shell.style.height=`${Math.min(h,w/ratio)}px`;
  }
  window.addEventListener('resize',fitCanvas);fitCanvas();
  renderScreen(0);requestAnimationFrame(frame);
})();
