import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

// ─── THEMES ─────────────────────────────────────────────────────────────────
const THEMES = {
  'CrudLogin':   { bg:'#0a0a0f',grid:'rgba(79,142,247,0.035)',bricks:['#ef4444','#f97316','#eab308','#22c55e','#4f8ef7','#a855f7'],p1a:'#2a4a8a',p1b:'#4f8ef7',p2a:'#6b1a1a',p2b:'#ef4444',ball:'#4f8ef7',ballGlow:'#4f8ef7',bonus:'#ffdd44',hud:'#4f8ef7',enemy:'#ff6b6b',ebullet:'#ff4444',shield:'#22c55e',gun:'#f97316',overlay:'rgba(10,10,15,0.82)',font:'"DM Mono",monospace' },
  'Tokyo Night': { bg:'#1a1b2e',grid:'rgba(187,154,247,0.04)',bricks:['#f7768e','#ff9e64','#e0af68','#9ece6a','#7dcfff','#bb9af7'],p1a:'#292e42',p1b:'#7aa2f7',p2a:'#2e1a30',p2b:'#bb9af7',ball:'#7aa2f7',ballGlow:'#7dcfff',bonus:'#e0af68',hud:'#7dcfff',enemy:'#f7768e',ebullet:'#ff5555',shield:'#9ece6a',gun:'#ff9e64',overlay:'rgba(26,27,46,0.84)',font:'"DM Mono",monospace' },
  'Dracula':     { bg:'#282a36',grid:'rgba(189,147,249,0.04)',bricks:['#ff5555','#ffb86c','#f1fa8c','#50fa7b','#8be9fd','#bd93f9'],p1a:'#44475a',p1b:'#bd93f9',p2a:'#3a2a44',p2b:'#ff79c6',ball:'#8be9fd',ballGlow:'#bd93f9',bonus:'#f1fa8c',hud:'#ff79c6',enemy:'#ff5555',ebullet:'#ff5555',shield:'#50fa7b',gun:'#ffb86c',overlay:'rgba(40,42,54,0.84)',font:'"DM Mono",monospace' },
  'Matrix':      { bg:'#000300',grid:'rgba(0,255,70,0.06)',bricks:['#00ff46','#00cc38','#009928','#006618','#00ff46','#33ff6e'],p1a:'#001a00',p1b:'#00ff46',p2a:'#001a00',p2b:'#33ff88',ball:'#00ff46',ballGlow:'#00ff46',bonus:'#aaffaa',hud:'#00ff46',enemy:'#00ff46',ebullet:'#ff0000',shield:'#00ff46',gun:'#00ff46',overlay:'rgba(0,3,0,0.9)',font:'"Courier New",monospace' },
  'Synthwave':   { bg:'#0d0221',grid:'rgba(255,42,195,0.05)',bricks:['#ff2ac3','#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff'],p1a:'#1a0533',p1b:'#ff2ac3',p2a:'#0a1533',p2b:'#4d96ff',ball:'#ff2ac3',ballGlow:'#c77dff',bonus:'#ffd93d',hud:'#ffd93d',enemy:'#ff2ac3',ebullet:'#ff6b6b',shield:'#6bcb77',gun:'#ff6b6b',overlay:'rgba(13,2,33,0.87)',font:'"DM Mono",monospace' },
  'Nord':        { bg:'#2e3440',grid:'rgba(136,192,208,0.04)',bricks:['#bf616a','#d08770','#ebcb8b','#a3be8c','#88c0d0','#b48ead'],p1a:'#3b4252',p1b:'#88c0d0',p2a:'#3b3252',p2b:'#b48ead',ball:'#88c0d0',ballGlow:'#81a1c1',bonus:'#ebcb8b',hud:'#88c0d0',enemy:'#bf616a',ebullet:'#bf616a',shield:'#a3be8c',gun:'#d08770',overlay:'rgba(46,52,64,0.84)',font:'"DM Mono",monospace' },
  'Monokai':     { bg:'#272822',grid:'rgba(249,38,114,0.04)',bricks:['#f92672','#fd971f','#e6db74','#a6e22e','#66d9e8','#ae81ff'],p1a:'#3e3d32',p1b:'#a6e22e',p2a:'#2e2d3a',p2b:'#ae81ff',ball:'#66d9e8',ballGlow:'#ae81ff',bonus:'#e6db74',hud:'#f92672',enemy:'#f92672',ebullet:'#f92672',shield:'#a6e22e',gun:'#fd971f',overlay:'rgba(39,40,34,0.84)',font:'"DM Mono",monospace' },
  'Solarized':   { bg:'#002b36',grid:'rgba(38,139,210,0.05)',bricks:['#dc322f','#cb4b16','#b58900','#859900','#268bd2','#6c71c4'],p1a:'#073642',p1b:'#268bd2',p2a:'#073622',p2b:'#2aa198',ball:'#2aa198',ballGlow:'#268bd2',bonus:'#b58900',hud:'#93a1a1',enemy:'#dc322f',ebullet:'#dc322f',shield:'#859900',gun:'#cb4b16',overlay:'rgba(0,43,54,0.87)',font:'"DM Mono",monospace' },
  'Gruvbox':     { bg:'#1d2021',grid:'rgba(250,189,47,0.04)',bricks:['#cc241d','#d65d0e','#d79921','#98971a','#458588','#b16286'],p1a:'#282828',p1b:'#fabd2f',p2a:'#1a2818',p2b:'#b8bb26',ball:'#83a598',ballGlow:'#fabd2f',bonus:'#fabd2f',hud:'#fabd2f',enemy:'#fb4934',ebullet:'#fb4934',shield:'#b8bb26',gun:'#fe8019',overlay:'rgba(29,32,33,0.87)',font:'"DM Mono",monospace' },
  'Cyberpunk':   { bg:'#0a0010',grid:'rgba(255,0,128,0.05)',bricks:['#ff0080','#ff4400','#ffee00','#00ff88','#00ddff','#cc00ff'],p1a:'#1a0030',p1b:'#ff0080',p2a:'#001a30',p2b:'#00ddff',ball:'#00ddff',ballGlow:'#ff0080',bonus:'#ffee00',hud:'#ffee00',enemy:'#ff0080',ebullet:'#ff0000',shield:'#00ff88',gun:'#ff4400',overlay:'rgba(10,0,16,0.9)',font:'"DM Mono",monospace' },
};
const THEME_NAMES = Object.keys(THEMES);

const BW=520,BH=610,PW=76,PH=10,BR=7;
const COLS=10,ROWS=6,BKW=44,BKH=14,BKP=3,BKT=70;
const P1Y=BH-30,P2Y=BH-52;
const REGULAR_PU=['multiball','life','speed','shield','gun','slow'];
const SPECIAL_PU=['joker','revive'];
const PU_LABEL={multiball:'●●●',life:'♥',speed:'▶▶',shield:'▣',gun:'⌖',slow:'❄',joker:'✦',revive:'☆'};
const PU_DESC={multiball:'Multi-Ball',life:'+1 Life',speed:'Speed Up',shield:'Shield',gun:'Gun',slow:'Slow Enemies',joker:'Choose Any!',revive:'Revive Partner'};
const SPEED_STEPS=[0.25,0.5,1.0,1.5,2.0];

function getPuCol(t,type){return{multiball:t.ball,life:'#f43f5e',speed:t.hud,shield:t.shield,gun:t.gun,slow:'#c084fc',joker:'#ffd700',revive:'#ffffff'}[type]||'#fff';}

function makeBricks(){
  const bx=(BW-COLS*(BKW+BKP)+BKP)/2,b=[];
  const guaranteed=[...Array(3).fill('joker'),...Array(2).fill('revive')];
  const positions=new Set();
  while(positions.size<guaranteed.length){positions.add(Math.floor(Math.random()*COLS*ROWS));}
  const posArr=[...positions];
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
    const idx=r*COLS+c,hp=r<2?2:1;
    let pu=null;
    const gi=posArr.indexOf(idx);
    if(gi>=0)pu=guaranteed[gi];
    else if(Math.random()<0.15)pu=REGULAR_PU[Math.floor(Math.random()*REGULAR_PU.length)];
    b.push({x:bx+c*(BKW+BKP),y:BKT+r*(BKH+BKP),alive:true,hp,maxHp:hp,pu,row:r});
  }
  return b;
}
function mkBall(x,y,vx,vy,bonus=false){return{x,y,vx,vy,bonus};}
function mkPaddle(){return{paddleX:BW/2-PW/2,lives:3,dead:false,shield:false,shieldTimer:0,gun:false,gunTimer:0,speed:false,speedTimer:0,score:0};}
function freshState(hi=0){
  return{phase:'idle',p1:mkPaddle(),p2:mkPaddle(),balls:[mkBall(BW/2,BH-100,2.8,-3.4)],bricks:makeBricks(),hiScore:hi,
    powerups:[],bullets:[],enemies:[],enemyBullets:[],slow:false,slowTimer:0,particles:[],
    enemySpawnTimer:200,frame:0,jokerPending:null};
}
function spawnEnemies(s){
  const n=Math.min(2+Math.floor((s.p1.score+s.p2.score)/400),5);s.enemies=[];
  for(let i=0;i<n;i++)s.enemies.push({x:40+i*(BW-80)/n,y:BKT-28,vx:(Math.random()>.5?1:-1)*(0.8+Math.random()*.5),hp:2,fireTimer:70+Math.floor(Math.random()*80)});
}
function addPart(s,x,y,color,n=8){
  for(let i=0;i<n;i++){const a=(Math.PI*2/n)*i+Math.random()*.5,sp=1.5+Math.random()*2.5;s.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,color,r:2+Math.random()*2});}
}
function drawRR(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);
  ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);
  ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);
  ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);ctx.closePath();
}

const JOKER_OPTIONS=REGULAR_PU;
const JCOLS=3,JW=110,JH=56,JPAD=12;
const JTW=JCOLS*(JW+JPAD)-JPAD,JTH=2*(JH+JPAD)-JPAD;
const JSX=(BW-JTW)/2,JSY=(BH-JTH)/2+20;

export default function Game() {
  const navigate=useNavigate();
  const { unlockBoss } = useAuth();
  const canvasRef=useRef(null);
  const g=useRef(freshState());
  const k1=useRef({left:false,right:false,shoot:false});
  const k2=useRef({left:false,right:false,shoot:false});
  const lastKeyTime=useRef(0),lastMouseTime=useRef(0);
  const mouseX=useRef(null);
  const raf=useRef(null);
  const gunCd1=useRef(0),gunCd2=useRef(0);
  const themeRef=useRef('CrudLogin');
  const modeRef=useRef('1p');
  const pausedRef=useRef(false);
  const speedRef=useRef(1.0);
  const frameAcc=useRef(0); // for fractional speed

  // Music
  const audioRef=useRef(null);
  const [musicName,setMusicName]=useState('Bossfight.mp3');
  const [musicPlaying,setMusicPlaying]=useState(false);
  const [musicVol,setMusicVol]=useState(0.5);
  const musicVolRef=useRef(0.5);
  const [musicProgress,setMusicProgress]=useState(0);
  const [musicCurrent,setMusicCurrent]=useState(0);
  const [musicDuration,setMusicDuration]=useState(0);
  const seekingRef=useRef(false);

  const [themeName,setThemeName]=useState('CrudLogin');
  const [mode,setMode]=useState('1p');
  const [paused,setPaused]=useState(false);
  const [showHelp,setShowHelp]=useState(false);
  const [helpPos,setHelpPos]=useState({x:60,y:60});
  const [helpMin,setHelpMin]=useState(false);
  const helpDrag=useRef(null);
  const [speed,setSpeed]=useState(1.0);
  const [canvasSize,setCanvasSize]=useState({w:BW,h:BH});
  const [pos,setPos]=useState({x:0,y:0});
  const dragging=useRef(false),resizing=useRef(false);
  const dragStart=useRef({mx:0,my:0,ox:0,oy:0});
  const resizeStart=useRef({mx:0,my:0,ow:BW,oh:BH});
  const [bossUnlocked,setBossUnlocked]=useState(false);
  const [showBossPrompt,setShowBossPrompt]=useState(false);

  // ── Music setup ──
  useEffect(()=>{
    const audio=new Audio();
    audio.loop=true;audio.volume=0.5;audio.preload='metadata';
    const onTime=()=>{if(!seekingRef.current&&audio.duration>0){setMusicCurrent(audio.currentTime);setMusicProgress(audio.currentTime/audio.duration);}};
    const onMeta=()=>{if(audio.duration>0)setMusicDuration(audio.duration);};
    const onDur=()=>{if(audio.duration>0)setMusicDuration(audio.duration);};
    const onCan=()=>{if(audio.duration>0)setMusicDuration(audio.duration);};
    const onEnded=()=>setMusicPlaying(false);
    audio.addEventListener('timeupdate',onTime);
    audio.addEventListener('loadedmetadata',onMeta);
    audio.addEventListener('durationchange',onDur);
    audio.addEventListener('canplay',onCan);
    audio.addEventListener('ended',onEnded);
    audio.src='/Bossfight.mp3';
    audio.load();
    audioRef.current=audio;
    const tryPlay=()=>{
      audio.play().then(()=>setMusicPlaying(true)).catch(()=>{
        const resume=()=>{audio.play().then(()=>setMusicPlaying(true)).catch(()=>{});window.removeEventListener('click',resume);window.removeEventListener('keydown',resume);};
        window.addEventListener('click',resume,{once:true});
        window.addEventListener('keydown',resume,{once:true});
      });
    };
    tryPlay();
    return()=>{
      audio.removeEventListener('timeupdate',onTime);audio.removeEventListener('loadedmetadata',onMeta);
      audio.removeEventListener('durationchange',onDur);audio.removeEventListener('canplay',onCan);
      audio.removeEventListener('ended',onEnded);audio.pause();audio.src='';
    };
  },[]);

  const toggleMusic=useCallback(()=>{
    const a=audioRef.current;if(!a)return;
    if(a.paused){a.play().then(()=>setMusicPlaying(true)).catch(()=>{});}
    else{a.pause();setMusicPlaying(false);}
  },[]);

  const handleMusicUpload=useCallback(e=>{
    const file=e.target.files[0];if(!file)return;
    const a=audioRef.current;if(!a)return;
    const wasPlaying=!a.paused;a.pause();
    a.src=URL.createObjectURL(file);a.load();
    setMusicName(file.name);setMusicProgress(0);setMusicCurrent(0);setMusicDuration(0);
    if(wasPlaying){a.play().then(()=>setMusicPlaying(true)).catch(()=>{});}
  },[]);

  const handleVolChange=useCallback(v=>{
    musicVolRef.current=v;setMusicVol(v);
    if(audioRef.current)audioRef.current.volume=v;
  },[]);

  const handleSeek=useCallback(v=>{
    const a=audioRef.current;if(!a||!a.duration)return;
    a.currentTime=v*a.duration;
    setMusicProgress(v);setMusicCurrent(a.currentTime);
  },[]);

  const skipBy=useCallback(secs=>{
    const a=audioRef.current;if(!a)return;
    a.currentTime=Math.max(0,Math.min(a.duration||0,a.currentTime+secs));
  },[]);

  const fmtTime=s=>{if(!s||isNaN(s))return'0:00';const m=Math.floor(s/60);const sc=Math.floor(s%60);return`${m}:${sc.toString().padStart(2,'0')}`;}

  const changeTheme=useCallback(n=>{themeRef.current=n;setThemeName(n);},[]);

  const applyRegularPU=useCallback((s,paddle,type,x,y)=>{
    const t=THEMES[themeRef.current];
    addPart(s,x,y,getPuCol(t,type),12);
    if(type==='multiball'){
      const base=s.balls[0]||{x:BW/2,y:BH-100,vx:2,vy:-3};
      for(let i=0;i<2;i++){const a=(Math.random()-.5)*1.2,sp=Math.hypot(base.vx,base.vy);s.balls.push(mkBall(base.x,base.y,Math.cos(a)*sp,-(Math.abs(Math.sin(a)*sp)+2)));}
      for(let i=0;i<2;i++)s.balls.push(mkBall(BW/2+(-30+i*60),BH-120,(Math.random()>.5?2:-2),-2.5,true));
    }
    if(type==='life')  {paddle.lives=Math.min(paddle.lives+1,9);paddle.score+=50;}
    if(type==='speed') {paddle.speed=true;paddle.speedTimer=360;}
    if(type==='shield'){paddle.shield=true;paddle.shieldTimer=600;}
    if(type==='gun')   {paddle.gun=true;paddle.gunTimer=480;}
    if(type==='slow')  {s.slow=true;s.slowTimer=300;}
  },[]);

  const applyPU=useCallback((s,paddle,paddleKey,type,x,y)=>{
    const t=THEMES[themeRef.current];
    if(type==='joker'){addPart(s,x,y,'#ffd700',16);s.jokerPending={owner:paddleKey,hovered:0};s.phase='joker';}
    else if(type==='revive'){
      addPart(s,x,y,'#ffffff',20);
      const is2p=modeRef.current==='2p';
      if(is2p){const partner=paddleKey==='p1'?s.p2:s.p1;if(partner.dead){partner.dead=false;partner.lives=2;partner.paddleX=BW/2-PW/2;addPart(s,BW/2,P2Y,t.hud,24);}else partner.lives=Math.min(partner.lives+1,9);}
      else paddle.lives=Math.min(paddle.lives+1,9);
      paddle.score+=100;
    } else applyRegularPU(s,paddle,type,x,y);
  },[applyRegularPU]);

  const render=useCallback(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const ctx=canvas.getContext('2d');
    const s=g.current,t=THEMES[themeRef.current];
    const is2p=modeRef.current==='2p';
    ctx.save();ctx.scale(canvas.width/BW,canvas.height/BH);

    ctx.fillStyle=t.bg;ctx.fillRect(0,0,BW,BH);
    ctx.strokeStyle=t.grid;ctx.lineWidth=1;
    for(let x=0;x<BW;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,BH);ctx.stroke();}
    for(let y=0;y<BH;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(BW,y);ctx.stroke();}

    s.bricks.forEach(b=>{
      if(!b.alive)return;
      const col=t.bricks[b.row%6];
      ctx.globalAlpha=b.hp<b.maxHp?.5:1;
      ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=5;
      ctx.fillRect(b.x,b.y,BKW,BKH);ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,0.13)';ctx.fillRect(b.x+1,b.y+1,BKW-2,3);
      if(b.pu){const pc=getPuCol(t,b.pu);ctx.globalAlpha=b.pu==='joker'||b.pu==='revive'?.9:.5;ctx.fillStyle=pc;ctx.font='7px monospace';ctx.textAlign='center';ctx.fillText(PU_LABEL[b.pu],b.x+BKW/2,b.y+BKH-2);}
      ctx.globalAlpha=1;
    });

    s.enemies.forEach(e=>{
      if(e.hp<=0)return;
      ctx.fillStyle=t.enemy;ctx.shadowColor=t.enemy;ctx.shadowBlur=10;
      ctx.beginPath();ctx.arc(e.x,e.y,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle=t.bg;ctx.beginPath();ctx.arc(e.x-3,e.y-2,2,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(e.x+3,e.y-2,2,0,Math.PI*2);ctx.fill();
    });
    s.enemyBullets.forEach(b=>{ctx.fillStyle=t.ebullet;ctx.shadowColor=t.ebullet;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(b.x,b.y,3,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});

    s.powerups.forEach(p=>{
      const col=getPuCol(t,p.type);
      const isSp=SPECIAL_PU.includes(p.type);
      if(isSp){ctx.globalAlpha=.7+.3*Math.sin(s.frame*.12);}
      ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=isSp?20:12;
      drawRR(ctx,p.x-14,p.y-9,28,18,4);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
      ctx.fillStyle=isSp?t.bg:'#000a';ctx.font='bold 9px '+t.font;ctx.textAlign='center';ctx.fillText(PU_LABEL[p.type],p.x,p.y+4);
    });

    s.bullets.forEach(b=>{ctx.fillStyle=t.gun;ctx.shadowColor=t.gun;ctx.shadowBlur=10;ctx.fillRect(b.x-2,b.y-6,4,10);ctx.shadowBlur=0;});

    const drawShield=(py,col)=>{const a=.3+.15*Math.sin(s.frame*.1);ctx.strokeStyle=col;ctx.globalAlpha=a;ctx.lineWidth=3;ctx.shadowColor=col;ctx.shadowBlur=15;ctx.beginPath();ctx.moveTo(0,py+PH+4);ctx.lineTo(BW,py+PH+4);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;};
    if(s.p1.shield)drawShield(P1Y,t.shield);
    if(is2p&&s.p2.shield)drawShield(P2Y,t.p2b);

    const drawPaddle=(px,py,ca,cb,sp,gun,label,dead)=>{
      if(dead){ctx.globalAlpha=.22;ctx.fillStyle=cb;drawRR(ctx,px,py,PW,PH,5);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=cb;ctx.font='9px '+t.font;ctx.textAlign='center';ctx.fillText('✝ DEAD',px+PW/2,py-4);return;}
      const pg=ctx.createLinearGradient(px,0,px+PW,0);pg.addColorStop(0,ca);pg.addColorStop(.5,cb);pg.addColorStop(1,ca);
      ctx.fillStyle=pg;ctx.shadowColor=cb;ctx.shadowBlur=14;drawRR(ctx,px,py,PW,PH,5);ctx.fill();ctx.shadowBlur=0;
      if(sp){ctx.fillStyle='rgba(255,255,255,0.2)';ctx.fillRect(px,py,PW,PH);}
      if(gun){ctx.fillStyle=t.gun;ctx.shadowColor=t.gun;ctx.shadowBlur=8;ctx.fillRect(px+8,py-6,4,8);ctx.fillRect(px+PW-12,py-6,4,8);ctx.shadowBlur=0;}
      if(label){ctx.fillStyle=cb;ctx.font='8px '+t.font;ctx.textAlign='center';ctx.fillText(label,px+PW/2,py-3);}
    };
    drawPaddle(s.p1.paddleX,P1Y,t.p1a,t.p1b,s.p1.speed,s.p1.gun,is2p?'P1':null,s.p1.dead);
    if(is2p)drawPaddle(s.p2.paddleX,P2Y,t.p2a,t.p2b,s.p2.speed,s.p2.gun,'P2',s.p2.dead);

    s.balls.forEach(ball=>{
      const bg=ctx.createRadialGradient(ball.x-2,ball.y-2,1,ball.x,ball.y,BR);
      if(ball.bonus){bg.addColorStop(0,'#fff');bg.addColorStop(.4,t.bonus+'cc');bg.addColorStop(1,t.bonus);ctx.shadowColor=t.bonus;}
      else{bg.addColorStop(0,'#fff');bg.addColorStop(.4,t.ball+'bb');bg.addColorStop(1,t.ball);ctx.shadowColor=t.ballGlow;}
      ctx.fillStyle=bg;ctx.shadowBlur=18;ctx.beginPath();ctx.arc(ball.x,ball.y,BR,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    });

    s.particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;

    // HUD
    ctx.font='11px '+t.font;
    if(is2p){
      ctx.textAlign='left';ctx.fillStyle=s.p1.dead?'#555':t.p1b;ctx.fillText(`P1 ${String(s.p1.score).padStart(5,'0')} ${s.p1.dead?'✝':('♥'.repeat(Math.min(s.p1.lives,5)))}`,8,22);
      ctx.textAlign='right';ctx.fillStyle=s.p2.dead?'#555':t.p2b;ctx.fillText(`${s.p2.dead?'✝':('♥'.repeat(Math.min(s.p2.lives,5)))} P2 ${String(s.p2.score).padStart(5,'0')}`,BW-8,22);
      ctx.textAlign='center';ctx.fillStyle=t.hud+'66';ctx.fillText(`HI ${String(s.hiScore).padStart(5,'0')}`,BW/2,22);
    } else {
      ctx.fillStyle=t.hud;
      ctx.textAlign='left';ctx.fillText(`SCORE ${String(s.p1.score).padStart(5,'0')}`,8,22);
      ctx.textAlign='center';ctx.fillText(`HI ${String(s.hiScore).padStart(5,'0')}`,BW/2,22);
      ctx.textAlign='right';ctx.fillText('♥'.repeat(Math.min(s.p1.lives,9)),BW-8,22);
    }

    // Speed indicator top-right corner
    ctx.textAlign='right';ctx.fillStyle=t.hud+'88';ctx.font='9px '+t.font;
    ctx.fillText(`×${speedRef.current.toFixed(2)}`,BW-6,BH-6);

    // Timers
    const drawTimer=(label,timer,max,col,ox)=>{ctx.fillStyle=col;ctx.globalAlpha=.85;drawRR(ctx,ox,BH-20,44,13,3);ctx.fill();ctx.fillStyle=t.bg;ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText(label,ox+22,BH-10);ctx.globalAlpha=.4;ctx.fillStyle=col;ctx.fillRect(ox,BH-5,44*(timer/max),3);ctx.globalAlpha=1;};
    let tx=8;
    if(s.p1.shield){drawTimer('SHIELD',s.p1.shieldTimer,600,t.shield,tx);tx+=50;}
    if(s.p1.gun)   {drawTimer('GUN',s.p1.gunTimer,480,t.gun,tx);tx+=50;}
    if(s.p1.speed) {drawTimer('SPEED',s.p1.speedTimer,360,t.hud,tx);tx+=50;}
    if(s.slow)     {drawTimer('SLOW',s.slowTimer,300,'#c084fc',tx);tx+=50;}
    if(is2p){let tx2=BW-8;if(s.p2.shield){tx2-=50;drawTimer('SHLD',s.p2.shieldTimer,600,t.p2b,tx2);}if(s.p2.gun){tx2-=50;drawTimer('GUN2',s.p2.gunTimer,480,t.gun,tx2);}if(s.p2.speed){tx2-=50;drawTimer('SPD2',s.p2.speedTimer,360,t.p2b,tx2);}}

    // Joker overlay
    if(s.phase==='joker'&&s.jokerPending){
      ctx.fillStyle=t.overlay;ctx.fillRect(0,0,BW,BH);
      const oc=s.jokerPending.owner==='p1'?t.p1b:t.p2b;
      ctx.fillStyle='#ffd700';ctx.shadowColor='#ffd700';ctx.shadowBlur=20;ctx.font='bold 14px '+t.font;ctx.textAlign='center';
      ctx.fillText(`✦ ${s.jokerPending.owner.toUpperCase()} — CHOOSE A POWER`,BW/2,JSY-28);ctx.shadowBlur=0;
      ctx.fillStyle=oc+'88';ctx.font='10px '+t.font;ctx.fillText(s.jokerPending.owner==='p1'?'← → + Space':'A D + Enter',BW/2,JSY-10);
      JOKER_OPTIONS.forEach((opt,i)=>{
        const col=Math.floor(i/JCOLS),row=i%JCOLS; // swap: row=col index, col=row index
        const x=JSX+row*(JW+JPAD),y=JSY+col*(JH+JPAD);
        const pc=getPuCol(t,opt),hov=s.jokerPending.hovered===i;
        ctx.fillStyle=hov?pc+'44':pc+'18';ctx.strokeStyle=hov?pc:pc+'66';ctx.lineWidth=hov?2:1;ctx.shadowColor=hov?pc:'transparent';ctx.shadowBlur=hov?16:0;
        drawRR(ctx,x,y,JW,JH,6);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
        ctx.fillStyle=pc;ctx.font='bold 18px '+t.font;ctx.textAlign='center';ctx.fillText(PU_LABEL[opt],x+JW/2,y+22);
        ctx.fillStyle=hov?'#fff':pc+'cc';ctx.font='9px '+t.font;ctx.fillText(PU_DESC[opt],x+JW/2,y+38);
      });
    }

    // Pause overlay
    if(pausedRef.current&&s.phase==='playing'){
      ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(0,0,BW,BH);
      ctx.fillStyle=t.hud;ctx.font='bold 20px '+t.font;ctx.textAlign='center';ctx.fillText('⏸ PAUSED',BW/2,BH/2-10);
      ctx.fillStyle=t.hud+'88';ctx.font='11px '+t.font;ctx.fillText('P to resume',BW/2,BH/2+14);
    }

    // Phase overlays
    if(s.phase==='idle'||s.phase==='dead'||s.phase==='won'){
      ctx.fillStyle=t.overlay;ctx.fillRect(0,0,BW,BH);ctx.textAlign='center';
      if(s.phase==='idle'){
        ctx.fillStyle=t.hud;ctx.font='bold 13px '+t.font;ctx.fillText('CLICK OR SPACE TO START',BW/2,BH/2-50);
        ctx.fillStyle=t.hud+'aa';ctx.font='10px '+t.font;
        if(modeRef.current==='1p')ctx.fillText('P1: ←→ / AD · Space = shoot · P = pause · Ctrl+9 = help',BW/2,BH/2-24);
        else{ctx.fillText('P1: ←→/AD · Space = shoot  |  P2: AD · Enter/Shift = shoot · P=pause',BW/2,BH/2-24);ctx.fillText('Ctrl+9 = toggle help panel',BW/2,BH/2-8);}
        ctx.fillStyle=t.hud+'55';ctx.font='9px '+t.font;ctx.fillText('✦ joker = choose powerup  ·  ☆ revive = bring partner back',BW/2,BH/2+12);
      } else if(s.phase==='dead'){
        ctx.fillStyle=t.bricks[0];ctx.font='bold 16px '+t.font;
        ctx.fillText(modeRef.current==='2p'&&s.p1.dead&&s.p2.dead?'BOTH DOWN':'GAME OVER',BW/2,BH/2-10);
        ctx.fillStyle=t.hud+'88';ctx.font='11px '+t.font;ctx.fillText('Click or Space to retry',BW/2,BH/2+14);
      } else {
        ctx.fillStyle=t.shield;ctx.font='bold 16px '+t.font;ctx.fillText('YOU WIN! 🏆',BW/2,BH/2-18);
        ctx.fillStyle='#ffd700';ctx.font='bold 12px '+t.font;ctx.fillText('⚡ SECRET BOSS UNLOCKED ⚡',BW/2,BH/2+6);
        ctx.fillStyle=t.hud+'88';ctx.font='11px '+t.font;ctx.fillText('Click/Space to retry · Go to Boss Fight →',BW/2,BH/2+26);
      }
    }
    ctx.restore();
  },[]);

  const startGame=useCallback(()=>{
    g.current=freshState(g.current.hiScore);
    g.current.phase='playing';
    pausedRef.current=false;setPaused(false);
    spawnEnemies(g.current);
  },[]);

  const togglePause=useCallback(()=>{
    if(g.current.phase!=='playing'&&g.current.phase!=='joker')return;
    pausedRef.current=!pausedRef.current;
    setPaused(p=>!p);
  },[]);

  const loop=useCallback(()=>{
    const s=g.current;s.frame++;
    if(gunCd1.current>0)gunCd1.current--;
    if(gunCd2.current>0)gunCd2.current--;
    const is2p=modeRef.current==='2p';

    // Speed-based frame skipping/slowing
    // For speed < 1: accumulate and only simulate when acc >= 1
    // For speed > 1: simulate multiple sub-steps
    const spd=speedRef.current;

    if(!pausedRef.current&&(s.phase==='playing'||s.phase==='joker')){
      const t=THEMES[themeRef.current];
      const bcs=t.bricks;

      if(s.phase==='joker'&&s.jokerPending){
        const jp=s.jokerPending;
        const nav=jp.owner==='p1'?k1.current:k2.current;
        if(nav._jl&&!nav._jlp)jp.hovered=Math.max(0,jp.hovered-1);
        if(nav._jr&&!nav._jrp)jp.hovered=Math.min(JOKER_OPTIONS.length-1,jp.hovered+1);
        if(nav._jc&&!nav._jcp){
          applyRegularPU(s,jp.owner==='p1'?s.p1:s.p2,JOKER_OPTIONS[jp.hovered],jp.owner==='p1'?s.p1.paddleX+PW/2:s.p2.paddleX+PW/2,jp.owner==='p1'?P1Y:P2Y);
          s.phase='playing';s.jokerPending=null;
        }
        nav._jlp=nav._jl;nav._jrp=nav._jr;nav._jcp=nav._jc;
        render();raf.current=requestAnimationFrame(loop);return;
      }

      // Simulate spd steps (handles fractional via accumulator)
      frameAcc.current+=spd;
      const steps=Math.floor(frameAcc.current);
      frameAcc.current-=steps;

      for(let step=0;step<steps;step++){
        const useKeys=lastKeyTime.current>=lastMouseTime.current-50;
        const p1spd=s.p1.speed?7.5:5;
        if(!s.p1.dead){
          if(k1.current.left)s.p1.paddleX=Math.max(0,s.p1.paddleX-p1spd);
          if(k1.current.right)s.p1.paddleX=Math.min(BW-PW,s.p1.paddleX+p1spd);
          if(!is2p){if(k2.current.left)s.p1.paddleX=Math.max(0,s.p1.paddleX-p1spd);if(k2.current.right)s.p1.paddleX=Math.min(BW-PW,s.p1.paddleX+p1spd);}
          if(!useKeys&&mouseX.current!==null)s.p1.paddleX=Math.max(0,Math.min(BW-PW,mouseX.current-PW/2));
        }
        if(is2p&&!s.p2.dead){
          const p2spd=s.p2.speed?7.5:5;
          if(k2.current.left)s.p2.paddleX=Math.max(0,s.p2.paddleX-p2spd);
          if(k2.current.right)s.p2.paddleX=Math.min(BW-PW,s.p2.paddleX+p2spd);
        }
        if(!s.p1.dead&&s.p1.gun&&k1.current.shoot&&gunCd1.current===0){s.bullets.push({x:s.p1.paddleX+10,y:P1Y,owner:1},{x:s.p1.paddleX+PW-10,y:P1Y,owner:1});gunCd1.current=18;}
        if(is2p&&!s.p2.dead&&s.p2.gun&&k2.current.shoot&&gunCd2.current===0){s.bullets.push({x:s.p2.paddleX+10,y:P2Y,owner:2},{x:s.p2.paddleX+PW-10,y:P2Y,owner:2});gunCd2.current=18;}

        if(s.p1.shieldTimer>0)s.p1.shieldTimer--;else s.p1.shield=false;
        if(s.p1.gunTimer>0)s.p1.gunTimer--;else s.p1.gun=false;
        if(s.p1.speedTimer>0)s.p1.speedTimer--;else s.p1.speed=false;
        if(s.p2.shieldTimer>0)s.p2.shieldTimer--;else s.p2.shield=false;
        if(s.p2.gunTimer>0)s.p2.gunTimer--;else s.p2.gun=false;
        if(s.p2.speedTimer>0)s.p2.speedTimer--;else s.p2.speed=false;
        if(s.slowTimer>0)s.slowTimer--;else s.slow=false;

        s.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=.035;p.r*=.97;});
        s.particles=s.particles.filter(p=>p.life>0);

        s.powerups.forEach(p=>{p.y+=1.6;p.x+=Math.sin(s.frame*.04+p.off)*.4;});
        s.powerups=s.powerups.filter(p=>{
          if(p.y>BH)return false;
          if(!s.p1.dead&&p.y+9>=P1Y&&p.y-9<=P1Y+PH&&p.x>=s.p1.paddleX&&p.x<=s.p1.paddleX+PW){applyPU(s,s.p1,'p1',p.type,p.x,p.y);return false;}
          if(is2p&&!s.p2.dead&&p.y+9>=P2Y&&p.y-9<=P2Y+PH&&p.x>=s.p2.paddleX&&p.x<=s.p2.paddleX+PW){applyPU(s,s.p2,'p2',p.type,p.x,p.y);return false;}
          return true;
        });
        if(s.phase==='joker')break; // joker opened mid-step

        s.bullets.forEach(b=>{b.y-=9;});
        s.bullets=s.bullets.filter(b=>{
          if(b.y<0)return false;
          for(const e of s.enemies){if(e.hp>0&&Math.hypot(b.x-e.x,b.y-e.y)<12){e.hp--;addPart(s,e.x,e.y,t.enemy,6);(b.owner===2?s.p2:s.p1).score+=20;if(e.hp<=0)addPart(s,e.x,e.y,t.enemy,16);return false;}}
          for(const br of s.bricks){if(!br.alive)continue;if(b.x>br.x&&b.x<br.x+BKW&&b.y>br.y&&b.y<br.y+BKH){br.hp--;addPart(s,br.x+BKW/2,br.y+BKH/2,bcs[br.row%6],5);if(br.hp<=0){br.alive=false;(b.owner===2?s.p2:s.p1).score+=10;if(br.pu)s.powerups.push({x:br.x+BKW/2,y:br.y,type:br.pu,off:Math.random()*10});}return false;}}
          return true;
        });
        s.enemies=s.enemies.filter(e=>e.hp>0);

        const eSpd=s.slow?.4:1;
        s.enemies.forEach(e=>{
          e.x+=e.vx*eSpd;if(e.x<14||e.x>BW-14)e.vx*=-1;
          e.fireTimer--;
          if(e.fireTimer<=0){
            const targets=[];if(!s.p1.dead)targets.push({x:s.p1.paddleX+PW/2,y:P1Y});if(is2p&&!s.p2.dead)targets.push({x:s.p2.paddleX+PW/2,y:P2Y});
            if(targets.length){const tgt=targets[Math.floor(Math.random()*targets.length)];const dx=tgt.x-e.x,dy=tgt.y-e.y,d=Math.hypot(dx,dy);s.enemyBullets.push({x:e.x,y:e.y,vx:(dx/d)*2.2,vy:(dy/d)*2.2});}
            e.fireTimer=80+Math.floor(Math.random()*60);
          }
        });
        s.enemySpawnTimer--;if(s.enemySpawnTimer<=0&&s.enemies.length===0){spawnEnemies(s);s.enemySpawnTimer=300;}

        s.enemyBullets.forEach(b=>{b.x+=b.vx*eSpd;b.y+=b.vy*eSpd;});
        s.enemyBullets=s.enemyBullets.filter(eb=>{
          if(eb.x<0||eb.x>BW||eb.y<0||eb.y>BH)return false;
          const hitP=(paddle,py)=>{if(paddle.dead)return false;if(eb.y+3>=py&&eb.y-3<=py+PH&&eb.x>=paddle.paddleX&&eb.x<=paddle.paddleX+PW){if(paddle.shield){addPart(s,eb.x,py,t.shield,5);return true;}paddle.lives--;addPart(s,eb.x,py,t.ebullet,10);return true;}return false;};
          if(hitP(s.p1,P1Y))return false;if(is2p&&hitP(s.p2,P2Y))return false;
          return true;
        });

        if(s.p1.lives<=0&&!s.p1.dead){s.p1.dead=true;addPart(s,s.p1.paddleX+PW/2,P1Y,t.p1b,20);}
        if(is2p&&s.p2.lives<=0&&!s.p2.dead){s.p2.dead=true;addPart(s,s.p2.paddleX+PW/2,P2Y,t.p2b,20);}

        s.balls=s.balls.filter(ball=>{
          ball.x+=ball.vx;ball.y+=ball.vy;
          if(ball.x-BR<0){ball.x=BR;ball.vx=Math.abs(ball.vx);}
          if(ball.x+BR>BW){ball.x=BW-BR;ball.vx=-Math.abs(ball.vx);}
          if(ball.y-BR<0){ball.y=BR;ball.vy=Math.abs(ball.vy);}
          const bp=(paddle,py)=>{if(paddle.dead)return;if(ball.vy>0&&ball.y+BR>=py&&ball.y-BR<=py+PH&&ball.x>=paddle.paddleX&&ball.x<=paddle.paddleX+PW){const rel=(ball.x-(paddle.paddleX+PW/2))/(PW/2);const sp=Math.hypot(ball.vx,ball.vy);ball.vx=rel*sp*1.1;ball.vy=-Math.abs(ball.vy);ball.y=py-BR;}};
          bp(s.p1,P1Y);if(is2p)bp(s.p2,P2Y);
          s.enemies.forEach(e=>{if(e.hp>0&&Math.hypot(ball.x-e.x,ball.y-e.y)<BR+9){e.hp--;s.p1.score+=25;addPart(s,e.x,e.y,t.enemy,8);ball.vy*=-1;}});
          s.enemies=s.enemies.filter(e=>e.hp>0);
          for(const b of s.bricks){if(!b.alive)continue;if(ball.x+BR>b.x&&ball.x-BR<b.x+BKW&&ball.y+BR>b.y&&ball.y-BR<b.y+BKH){b.hp--;addPart(s,b.x+BKW/2,b.y+BKH/2,bcs[b.row%6],6);if(b.hp<=0){b.alive=false;s.p1.score+=10;if(b.pu)s.powerups.push({x:b.x+BKW/2,y:b.y,type:b.pu,off:Math.random()*10});}const ox=Math.min(ball.x+BR-b.x,b.x+BKW-(ball.x-BR));const oy=Math.min(ball.y+BR-b.y,b.y+BKH-(ball.y-BR));if(ox<oy)ball.vx*=-1;else ball.vy*=-1;break;}}
          if(ball.y-BR>BH){if(ball.bonus)return false;if(s.p1.shield){addPart(s,ball.x,BH-4,t.shield,6);ball.vy=-Math.abs(ball.vy);ball.y=BH-BR-5;return true;}return false;}
          return true;
        });

        if(!s.balls.some(b=>!b.bonus)){
          const anyAlive=!s.p1.dead||(is2p&&!s.p2.dead);
          if(anyAlive){
            if(!s.p1.dead){s.p1.lives--;if(s.p1.lives<=0){s.p1.dead=true;addPart(s,s.p1.paddleX+PW/2,P1Y,t.p1b,18);}}
            if(is2p&&!s.p2.dead){s.p2.lives--;if(s.p2.lives<=0){s.p2.dead=true;addPart(s,s.p2.paddleX+PW/2,P2Y,t.p2b,18);}}
            if(!s.p1.dead||(is2p&&!s.p2.dead)){s.balls=[mkBall(BW/2,BH-110,2.8*(Math.random()>.5?1:-1),-3.4)];if(!s.p1.dead)s.p1.paddleX=BW/2-PW/2;if(is2p&&!s.p2.dead)s.p2.paddleX=BW/2-PW/2;}
          }
        }
        if(s.p1.dead&&(!is2p||s.p2.dead)){s.phase='dead';s.hiScore=Math.max(s.hiScore,s.p1.score+(is2p?s.p2.score:0));break;}
        if(s.bricks.every(b=>!b.alive)){
          s.phase='won';s.hiScore=Math.max(s.hiScore,s.p1.score+(is2p?s.p2.score:0));
          unlockBoss();setBossUnlocked(true);setShowBossPrompt(true);break;
        }
      }
    }
    render();
    raf.current=requestAnimationFrame(loop);
  },[render,applyRegularPU,applyPU,startGame]);

  useEffect(()=>{raf.current=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf.current);},[loop]);

  useEffect(()=>{
    const down=e=>{
      if(e.ctrlKey&&e.key==='9'){e.preventDefault();setShowHelp(v=>!v);return;}
      if(e.key==='p'||e.key==='P'){togglePause();return;}
      if(e.key==='Shift'){k2.current.shoot=true;}
      if(e.key===' '||e.code==='Space'){e.preventDefault();if(g.current.phase==='idle'||g.current.phase==='dead'||g.current.phase==='won')startGame();else{k1.current.shoot=true;k1.current._jc=true;}}
      if(e.key==='ArrowLeft'){e.preventDefault();lastKeyTime.current=Date.now();k1.current.left=true;k1.current._jl=true;}
      if(e.key==='ArrowRight'){e.preventDefault();lastKeyTime.current=Date.now();k1.current.right=true;k1.current._jr=true;}
      if(e.key==='a'||e.key==='A'){lastKeyTime.current=Date.now();k2.current.left=true;k2.current._jl=true;}
      if(e.key==='d'||e.key==='D'){lastKeyTime.current=Date.now();k2.current.right=true;k2.current._jr=true;}
      if(e.key==='Enter'){k2.current.shoot=true;k2.current._jc=true;}
    };
    const up=e=>{
      if(e.key===' '||e.code==='Space'){k1.current.shoot=false;k1.current._jc=false;}
      if(e.key==='ArrowLeft'){k1.current.left=false;k1.current._jl=false;}
      if(e.key==='ArrowRight'){k1.current.right=false;k1.current._jr=false;}
      if(e.key==='a'||e.key==='A'){k2.current.left=false;k2.current._jl=false;}
      if(e.key==='d'||e.key==='D'){k2.current.right=false;k2.current._jr=false;}
      if(e.key==='Enter'){k2.current.shoot=false;k2.current._jc=false;}
      if(e.key==='Shift'){k2.current.shoot=false;}
    };
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};
  },[startGame,togglePause]);

  const onTitleMD=e=>{dragging.current=true;dragStart.current={mx:e.clientX,my:e.clientY,ox:pos.x,oy:pos.y};e.preventDefault();};
  const onResizeMD=e=>{resizing.current=true;resizeStart.current={mx:e.clientX,my:e.clientY,ow:canvasSize.w,oh:canvasSize.h};e.preventDefault();e.stopPropagation();};
  useEffect(()=>{
    const mv=e=>{
      if(dragging.current)setPos({x:dragStart.current.ox+(e.clientX-dragStart.current.mx),y:dragStart.current.oy+(e.clientY-dragStart.current.my)});
      if(resizing.current)setCanvasSize({w:Math.max(300,resizeStart.current.ow+(e.clientX-resizeStart.current.mx)),h:Math.max(340,resizeStart.current.oh+(e.clientY-resizeStart.current.my))});
    };
    const up=()=>{dragging.current=false;resizing.current=false;};
    window.addEventListener('mousemove',mv);window.addEventListener('mouseup',up);
    return()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);};
  },[]);

  const t=THEMES[themeName];

  const onHelpTitleMD=e=>{if(e.button!==0)return;e.preventDefault();helpDrag.current={mx:e.clientX,my:e.clientY,ox:helpPos.x,oy:helpPos.y};const mv=ev=>setHelpPos({x:helpDrag.current.ox+(ev.clientX-helpDrag.current.mx),y:helpDrag.current.oy+(ev.clientY-helpDrag.current.my)});const up=()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);};window.addEventListener('mousemove',mv);window.addEventListener('mouseup',up);};

  return (
    <div className="app-shell">
      <Sidebar/>
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Arkanoid</h1>
          <p className="page-subtitle">Break bricks · dodge enemies · collect powerups · unlock the boss</p>
        </div>

        {/* Controls row */}
        <div style={{display:'flex',flexWrap:'wrap',gap:10,marginBottom:10,alignItems:'center'}}>
          {/* Themes */}
          <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
            {THEME_NAMES.map(n=>(
              <button key={n} onClick={()=>changeTheme(n)}
                style={{padding:'3px 8px',fontSize:10,borderRadius:4,border:`1px solid ${n===themeName?THEMES[n].hud:'#2a2a3a'}`,background:n===themeName?THEMES[n].p1a:'transparent',color:n===themeName?THEMES[n].hud:'#6b6b80',cursor:'pointer',fontFamily:THEMES[n].font}}>
                {n}
              </button>
            ))}
          </div>
        </div>

        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:12,alignItems:'center'}}>
          {/* Mode */}
          <div style={{display:'flex',gap:6,alignItems:'center'}}>
            <span style={{fontSize:11,color:'#6b6b80'}}>Mode:</span>
            {['1p','2p'].map(m=>(
              <button key={m} onClick={()=>{modeRef.current=m;setMode(m);}}
                style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:`1px solid ${mode===m?t.hud:'#2a2a3a'}`,background:mode===m?t.p1a:'transparent',color:mode===m?t.hud:'#6b6b80',cursor:'pointer'}}>
                {m==='1p'?'1P':'2P'}
              </button>
            ))}
          </div>

          {/* Speed */}
          <div style={{display:'flex',gap:6,alignItems:'center'}}>
            <span style={{fontSize:11,color:'#6b6b80'}}>Speed:</span>
            {SPEED_STEPS.map(s=>(
              <button key={s} onClick={()=>{speedRef.current=s;setSpeed(s);frameAcc.current=0;}}
                style={{padding:'3px 10px',fontSize:11,borderRadius:4,border:`1px solid ${speed===s?t.hud:'#2a2a3a'}`,background:speed===s?t.p1a:'transparent',color:speed===s?t.hud:'#6b6b80',cursor:'pointer'}}>
                {s===1?'1.0×':`${s}×`}
              </button>
            ))}
          </div>

          {/* Pause */}
          <button onClick={togglePause}
            style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:`1px solid ${paused?t.hud:'#2a2a3a'}`,background:paused?t.p1a:'transparent',color:paused?t.hud:'#6b6b80',cursor:'pointer'}}>
            {paused?'▶ Resume':'⏸ Pause'} (P)
          </button>

          {/* Boss fight button */}
          {bossUnlocked&&(
            <button onClick={()=>navigate('/boss')}
              style={{padding:'3px 14px',fontSize:11,borderRadius:4,border:'1px solid #ffd700',background:'#2a1a00',color:'#ffd700',cursor:'pointer',fontWeight:'bold',animation:'pulse 1.5s infinite'}}>
              ⚡ Boss Fight →
            </button>
          )}
        </div>

        {/* Music player */}
        <div style={{marginBottom:14,padding:'10px 14px',background:'#0f0f1a',border:'1px solid #2a2a3a',borderRadius:6}}>
          <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',marginBottom:6}}>
            <span style={{fontSize:11,color:'#6b6b80'}}>♪</span>
            {/* skip back */}
            <button onClick={()=>skipBy(-10)} title="−10s"
              style={{padding:'2px 7px',fontSize:12,borderRadius:4,border:'1px solid #2a2a3a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>⏮ −10</button>
            <button onClick={toggleMusic}
              style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:`1px solid ${musicPlaying?t.hud:'#2a2a3a'}`,background:musicPlaying?t.p1a:'transparent',color:musicPlaying?t.hud:'#6b6b80',cursor:'pointer',minWidth:64}}>
              {musicPlaying?'⏸ Pause':'▶ Play'}
            </button>
            {/* skip forward */}
            <button onClick={()=>skipBy(10)} title="+10s"
              style={{padding:'2px 7px',fontSize:12,borderRadius:4,border:'1px solid #2a2a3a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>+10 ⏭</button>
            <span style={{fontSize:10,color:'#4a4a6a',maxWidth:170,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',flex:1}}>{musicName}</span>
            <label style={{fontSize:11,color:'#6b6b80',cursor:'pointer',padding:'3px 10px',border:'1px solid #2a2a3a',borderRadius:4,whiteSpace:'nowrap'}}>
              📁 Upload
              <input type="file" accept="audio/*" onChange={handleMusicUpload} style={{display:'none'}}/>
            </label>
            <div style={{display:'flex',alignItems:'center',gap:5}}>
              <span style={{fontSize:10,color:'#6b6b80'}}>🔊</span>
              <input type="range" min={0} max={1} step={0.05} value={musicVol}
                onChange={e=>handleVolChange(parseFloat(e.target.value))}
                style={{width:70,accentColor:t.hud}}/>
              <span style={{fontSize:10,color:'#6b6b80',minWidth:28}}>{Math.round(musicVol*100)}%</span>
            </div>
          </div>
          {/* Progress bar row */}
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{fontSize:10,color:'#6b6b80',minWidth:32,textAlign:'right'}}>{fmtTime(musicCurrent)}</span>
            <input type="range" min={0} max={1} step={0.001} value={musicProgress}
              onMouseDown={()=>{seekingRef.current=true;}}
              onMouseUp={e=>{seekingRef.current=false;handleSeek(parseFloat(e.target.value));}}
              onChange={e=>{setMusicProgress(parseFloat(e.target.value));}}
              style={{flex:1,accentColor:t.hud,cursor:'pointer'}}/>
            <span style={{fontSize:10,color:'#6b6b80',minWidth:32}}>{fmtTime(musicDuration)}</span>
          </div>
        </div>

        {/* Boss unlock prompt */}
        {showBossPrompt&&(
          <div style={{marginBottom:14,padding:'10px 16px',background:'#1a1000',border:'1px solid #ffd700',borderRadius:6,display:'flex',gap:12,alignItems:'center'}}>
            <span style={{fontSize:13,color:'#ffd700'}}>⚡ Secret Boss Fight unlocked!</span>
            <button onClick={()=>navigate('/boss')} style={{padding:'4px 14px',fontSize:12,borderRadius:4,border:'1px solid #ffd700',background:'#2a1a00',color:'#ffd700',cursor:'pointer',fontWeight:'bold'}}>Enter Boss Fight →</button>
            <button onClick={()=>setShowBossPrompt(false)} style={{padding:'4px 8px',fontSize:11,borderRadius:4,border:'1px solid #3a3a3a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>✕</button>
          </div>
        )}

        {/* Help panel */}
        {showHelp&&(
          <div style={{position:'fixed',top:helpPos.y,left:helpPos.x,zIndex:9999,minWidth:340,maxWidth:420,background:'#0d0d18',border:`1px solid ${t.hud}55`,borderRadius:8,boxShadow:'0 8px 32px #000a',userSelect:'none',fontFamily:t.font}}>
            <div onMouseDown={onHelpTitleMD} style={{background:t.p1a,borderRadius:'7px 7px 0 0',padding:'6px 10px',display:'flex',alignItems:'center',justifyContent:'space-between',cursor:'grab',borderBottom:`1px solid ${t.hud}33`}}>
              <span style={{fontSize:11,color:t.hud,fontWeight:'bold'}}>❓ ARKANOID — Help  <span style={{fontWeight:'normal',opacity:.6}}>(Ctrl+9 to hide)</span></span>
              <div style={{display:'flex',gap:6}}>
                <button onClick={()=>setHelpMin(v=>!v)} style={{background:'transparent',border:`1px solid ${t.hud}44`,color:t.hud,borderRadius:3,cursor:'pointer',fontSize:11,padding:'0 6px',lineHeight:'18px'}}>{helpMin?'□':'—'}</button>
                <button onClick={()=>setShowHelp(false)} style={{background:'transparent',border:'1px solid #ff444444',color:'#ff4444',borderRadius:3,cursor:'pointer',fontSize:11,padding:'0 6px',lineHeight:'18px'}}>✕</button>
              </div>
            </div>
            {!helpMin&&(
              <div style={{padding:'10px 14px',fontSize:11,color:'#a0a0c0',lineHeight:1.9}}>
                <div style={{marginBottom:8,color:t.hud,fontWeight:'bold',fontSize:12}}>🎮 Controls</div>
                <table style={{width:'100%',borderCollapse:'collapse',marginBottom:10}}>
                  <tbody>
                    {[
                      ['','P1 (Blue)','P2 (Red) — 2P only'],
                      ['Move','← → or A D','A D'],
                      ['Shoot (Gun)','Space','Enter or Shift'],
                      ['Joker pick','← → + Space','A D + Enter'],
                      ['Pause','P','P'],
                      ['Help','Ctrl+9','Ctrl+9'],
                    ].map((r,i)=>(
                      <tr key={i} style={{borderBottom:`1px solid ${t.hud}11`}}>
                        <td style={{padding:'1px 6px 1px 0',color:'#6b6b80',minWidth:80}}>{r[0]}</td>
                        <td style={{padding:'1px 8px',color:'#c0c0e0'}}>{r[1]}</td>
                        <td style={{padding:'1px 8px',color:'#c0c0e0'}}>{r[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{marginBottom:6,color:t.hud,fontWeight:'bold',fontSize:12}}>⚡ Powerups</div>
                {[
                  ['●●●','Multiball','Spawns 2 extra balls + 2 bonus balls'],
                  ['♥','Life','+1 life (max 9) · +50 pts'],
                  ['▶▶','Speed','Paddle speed boost for 360 frames'],
                  ['▣','Shield','Floor shield for 600 frames (blocks ball loss)'],
                  ['⌖','Gun','Shoot bullets for 480 frames · Space/Enter/Shift'],
                  ['❄','Slow','Enemies move at 0.4× speed for 300 frames'],
                  ['✦','Joker','Game pauses — pick ANY powerup from 6 options'],
                  ['☆','Revive','Resurrect dead partner (2P) with 2 lives'],
                ].map(([sym,name,desc])=>(
                  <div key={sym} style={{display:'flex',gap:8,marginBottom:3,alignItems:'flex-start'}}>
                    <span style={{color:t.ball,minWidth:28,fontWeight:'bold',fontSize:13}}>{sym}</span>
                    <span style={{color:t.hud,minWidth:58}}>{name}</span>
                    <span style={{color:'#6b6b80'}}>{desc}</span>
                  </div>
                ))}
                <div style={{marginTop:8,marginBottom:6,color:t.hud,fontWeight:'bold',fontSize:12}}>🧱 Bricks</div>
                <div style={{color:'#6b6b80',lineHeight:1.8}}>Top 2 rows have 2 HP · Rest have 1 HP · Each board guarantees 3 ✦ Joker + 2 ☆ Revive bricks</div>
                <div style={{marginTop:8,marginBottom:6,color:t.hud,fontWeight:'bold',fontSize:12}}>👾 Enemies</div>
                <div style={{color:'#6b6b80',lineHeight:1.8}}>Patrol and aim at living paddles · Speed increases with score · Destroyed by balls (25 pts) or gun bullets (20 pts) · Respawn in waves</div>
                <div style={{marginTop:8,color:'#ffd700',fontSize:10}}>⚡ Clear all bricks to unlock the secret Boss Fight!</div>
              </div>
            )}
          </div>
        )}

        {/* Game window */}
        <div style={{position:'relative',display:'inline-block',transform:`translate(${pos.x}px,${pos.y}px)`,userSelect:'none'}}>
          <div onMouseDown={onTitleMD}
            style={{background:t.p1a,border:`1px solid ${t.hud}33`,borderBottom:'none',borderRadius:'6px 6px 0 0',padding:'5px 10px',display:'flex',alignItems:'center',justifyContent:'space-between',cursor:'grab'}}>
            <span style={{fontSize:11,color:t.hud,fontFamily:t.font}}>⬡ ARKANOID — {themeName} — {mode.toUpperCase()} — {speed}× {paused?'⏸':''}</span>
            <span style={{fontSize:10,color:t.hud+'55',fontFamily:t.font}}>drag · resize ↘</span>
          </div>
          <canvas ref={canvasRef} width={canvasSize.w} height={canvasSize.h}
            onMouseMove={e=>{const r=canvasRef.current.getBoundingClientRect();mouseX.current=(e.clientX-r.left)*(BW/r.width);lastMouseTime.current=Date.now();}}
            onMouseLeave={()=>{mouseX.current=null;}}
            onClick={()=>{const ph=g.current.phase;if(ph==='idle'||ph==='dead'||ph==='won')startGame();}}
            style={{display:'block',border:`1px solid ${t.hud}33`,cursor:'none'}}
          />
          <div onMouseDown={onResizeMD} style={{position:'absolute',bottom:0,right:0,width:18,height:18,cursor:'nwse-resize',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <svg width="10" height="10" viewBox="0 0 10 10"><line x1="2" y1="9" x2="9" y2="2" stroke={t.hud} strokeWidth="1.5" opacity=".5"/><line x1="5" y1="9" x2="9" y2="5" stroke={t.hud} strokeWidth="1.5" opacity=".5"/><line x1="8" y1="9" x2="9" y2="8" stroke={t.hud} strokeWidth="1.5" opacity=".5"/></svg>
          </div>
        </div>

        <style>{`@keyframes pulse{0%,100%{box-shadow:0 0 6px #ffd700}50%{box-shadow:0 0 18px #ffd700}}`}</style>
      </main>
    </div>
  );
}
