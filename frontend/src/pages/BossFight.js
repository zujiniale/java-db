import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const BW=580,BH=660;
const SPEED_STEPS=[0.25,0.5,1.0,1.5,2.0];
const BOSS_HP_MAX=800;
const SHIP_RADIUS=18;

// ── Bricks ───────────────────────────────────────────────────────────────────
const BRICK_COLS=8,BRICK_ROWS=3,BKW=48,BKH=14,BKP=4,BKT=210;
const PU_TYPES=['rapidfire','multishot','shield','life','bomb','speed'];
const PU_LABEL={rapidfire:'▶▶',multishot:'◈◈◈',shield:'▣',life:'♥',bomb:'💥',speed:'⚡',revive:'☆'};
const PU_COL={rapidfire:'#ffd700',multishot:'#00ddff',shield:'#22c55e',life:'#f43f5e',bomb:'#ff6600',speed:'#c084fc',revive:'#ffffff'};

function makeBricks(){
  const bx=(BW-BRICK_COLS*(BKW+BKP)+BKP)/2,b=[];
  const revIdx=Math.floor(Math.random()*BRICK_COLS*BRICK_ROWS);
  for(let r=0;r<BRICK_ROWS;r++) for(let c=0;c<BRICK_COLS;c++){
    const idx=r*BRICK_COLS+c,hp=r===0?2:1;
    let pu=null;
    if(idx===revIdx)pu='revive';
    else if(Math.random()<0.25)pu=PU_TYPES[Math.floor(Math.random()*PU_TYPES.length)];
    b.push({x:bx+c*(BKW+BKP),y:BKT+r*(BKH+BKP),alive:true,hp,maxHp:hp,pu,row:r});
  }
  return b;
}
function mkShip(x,y,col,acc){
  return{x,y,col,acc,lives:5,dead:false,invincible:0,score:0,
    shield:false,shieldTimer:0,rapidfire:false,rapidTimer:0,
    multishot:false,multishotTimer:0,speed:false,speedTimer:0,
    gunCd:0,bullets:[]};
}
function mkBoss(){
  return{x:BW/2,y:110,hp:BOSS_HP_MAX,phase:0,enraged:false,
    vx:1.0,bullets:[],fireTimer:80,sweepAngle:0,
    shieldActive:false,shieldHp:100,shieldAngle:0,
    drones:[],droneTimer:240,dead:false};
}
function addPart(arr,x,y,color,n=8,spd=2){
  for(let i=0;i<n;i++){const a=(Math.PI*2/n)*i+Math.random()*.6,s=spd*(.5+Math.random());arr.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,color,r:2+Math.random()*3});}
}
function drawRR(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);ctx.closePath();
}
function drawShip(ctx,x,y,col,acc,sh,shT,inv,frame,dead,label){
  if(dead)return;
  if(inv>0&&Math.floor(frame/4)%2===0)return;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle=col;ctx.shadowColor=acc;ctx.shadowBlur=14;
  ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(15,12);ctx.lineTo(9,7);ctx.lineTo(0,16);ctx.lineTo(-9,7);ctx.lineTo(-15,12);ctx.closePath();ctx.fill();
  ctx.fillStyle=acc;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(0,-7,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=col+'99';ctx.shadowBlur=0;
  ctx.beginPath();ctx.moveTo(-15,12);ctx.lineTo(-24,20);ctx.lineTo(-11,14);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(15,12);ctx.lineTo(24,20);ctx.lineTo(11,14);ctx.closePath();ctx.fill();
  const eg=.6+.4*Math.sin(frame*.18);ctx.fillStyle=acc;ctx.globalAlpha=eg*.8;
  ctx.beginPath();ctx.ellipse(0,18,5,8+eg*3,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  if(sh){ctx.strokeStyle='#22c55e';ctx.globalAlpha=.25+.2*Math.sin(shT*.05);ctx.lineWidth=2.5;ctx.shadowColor='#22c55e';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(0,0,30,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;}
  if(label){ctx.fillStyle=acc;ctx.font='8px "DM Mono",monospace';ctx.textAlign='center';ctx.fillText(label,0,-32);}
  ctx.restore();
}
function drawBoss(ctx,boss,frame){
  if(boss.dead)return;
  const{x,y,enraged,phase,shieldActive,shieldAngle}=boss;
  const pc=enraged?'#ff2200':'#cc0044',ac=enraged?'#ff8800':'#ff4488';
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#150012';ctx.strokeStyle=pc;ctx.lineWidth=2.5;ctx.shadowColor=pc;ctx.shadowBlur=20;
  ctx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;ctx.lineTo(Math.cos(a)*56,Math.sin(a)*56);}ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  ctx.strokeStyle=ac;ctx.lineWidth=1.5;ctx.globalAlpha=.55;
  ctx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;ctx.lineTo(Math.cos(a)*40,Math.sin(a)*40);}ctx.closePath();ctx.stroke();ctx.globalAlpha=1;
  const ep=.7+.3*Math.sin(frame*.09);
  ctx.fillStyle=ac;ctx.shadowColor=ac;ctx.shadowBlur=22*ep;ctx.beginPath();ctx.arc(0,0,17*ep,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#000';ctx.shadowBlur=0;ctx.beginPath();ctx.arc(3,-3,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=pc;ctx.beginPath();ctx.arc(4,-4,3.5,0,Math.PI*2);ctx.fill();
  const cpts=[[-48,0],[48,0],[0,-48],[0,48],[-34,-34],[34,-34],[-34,34],[34,34]];
  cpts.slice(0,phase>=1?8:4).forEach(([cx,cy])=>{ctx.fillStyle=pc;ctx.shadowColor=pc;ctx.shadowBlur=7;ctx.beginPath();ctx.arc(cx,cy,7,0,Math.PI*2);ctx.fill();ctx.fillStyle=ac;ctx.beginPath();ctx.arc(cx,cy,3.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
  if(shieldActive){ctx.strokeStyle='#00ffff';ctx.globalAlpha=.45+.3*Math.sin(frame*.1);ctx.lineWidth=4.5;ctx.shadowColor='#00ffff';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(0,0,76,shieldAngle,shieldAngle+Math.PI*1.5);ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;}
  const hf=boss.hp/BOSS_HP_MAX,bw=110;
  ctx.fillStyle='#2a0010';drawRR(ctx,-bw/2,68,bw,8,4);ctx.fill();
  const hc=hf>.5?pc:hf>.25?'#ff8800':'#ff2200';ctx.fillStyle=hc;ctx.shadowColor=hc;ctx.shadowBlur=6;drawRR(ctx,-bw/2,68,bw*hf,8,4);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle=ac;ctx.font='bold 9px "DM Mono",monospace';ctx.textAlign='center';
  ctx.fillText(enraged?'☠ ENRAGED':phase===0?'PHASE I':phase===1?'PHASE II':'PHASE III',0,88);
  ctx.restore();
}
function freshState(){
  return{phase:'intro',frame:0,
    ship1:mkShip(BW/2-50,BH-90,'#4f8ef7','#a0d4ff'),
    ship2:mkShip(BW/2+50,BH-90,'#ef4444','#ffaaaa'),
    boss:mkBoss(),bricks:makeBricks(),particles:[],powerups:[],
    stars:Array.from({length:100},()=>({x:Math.random()*BW,y:Math.random()*BH,spd:.2+Math.random()*.9,r:.4+Math.random()*1.6})),
    introClock:0,_brickRespawnTimer:0};
}

const TRACKS=[{src:'/epicvania.mp3',name:'epicvania.mp3'},{src:'/Bossfight.mp3',name:'Bossfight.mp3'}];

export default function BossFight() {
  const navigate=useNavigate();
  const canvasRef=useRef(null);
  const g=useRef(freshState());
  const k1=useRef({left:false,right:false,up:false,down:false,shoot:false});
  const k2=useRef({left:false,right:false,up:false,down:false,shoot:false});
  const raf=useRef(null);
  const modeRef=useRef('1p');
  const pausedRef=useRef(false);
  const speedRef=useRef(1.0);
  const frameAcc=useRef(0);

  const audioRef=useRef(null);
  const trackIdxRef=useRef(0);
  const [musicName,setMusicName]=useState('epicvania.mp3');
  const [musicPlaying,setMusicPlaying]=useState(false);
  const [musicVol,setMusicVol]=useState(0.7);
  const [musicProgress,setMusicProgress]=useState(0);
  const [musicCurrent,setMusicCurrent]=useState(0);
  const [musicDuration,setMusicDuration]=useState(0);
  const seekingRef=useRef(false);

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

  useEffect(()=>{
    const audio=new Audio();
    audio.loop=true;audio.volume=0.7;audio.preload='metadata';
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
    audio.src=TRACKS[0].src;
    audio.load();
    audioRef.current=audio;
    const tryPlay=()=>{audio.play().then(()=>setMusicPlaying(true)).catch(()=>{const resume=()=>{audio.play().then(()=>setMusicPlaying(true)).catch(()=>{});window.removeEventListener('click',resume);window.removeEventListener('keydown',resume);};window.addEventListener('click',resume,{once:true});window.addEventListener('keydown',resume,{once:true});});};
    tryPlay();
    return()=>{
      audio.removeEventListener('timeupdate',onTime);audio.removeEventListener('loadedmetadata',onMeta);
      audio.removeEventListener('durationchange',onDur);audio.removeEventListener('canplay',onCan);
      audio.removeEventListener('ended',onEnded);audio.pause();audio.src='';
    };
  },[]);

  const loadTrack=useCallback((src,name,autoplay)=>{
    const a=audioRef.current;if(!a)return;
    a.pause();a.src=src;a.load();
    // persistent listeners (durationchange/canplay) will update duration after src change
    setMusicName(name);setMusicProgress(0);setMusicCurrent(0);setMusicDuration(0);
    if(autoplay){a.play().then(()=>setMusicPlaying(true)).catch(()=>{});}else setMusicPlaying(false);
  },[]);


  const switchTrack=useCallback(dir=>{
    const ni=(trackIdxRef.current+dir+TRACKS.length)%TRACKS.length;
    trackIdxRef.current=ni;
    loadTrack(TRACKS[ni].src,TRACKS[ni].name,audioRef.current&&!audioRef.current.paused);
  },[loadTrack]);

  const toggleMusic=useCallback(()=>{const a=audioRef.current;if(!a)return;if(a.paused){a.play().then(()=>setMusicPlaying(true)).catch(()=>{});}else{a.pause();setMusicPlaying(false);};},[]);
  const handleMusicUpload=useCallback(e=>{const f=e.target.files[0];if(!f)return;loadTrack(URL.createObjectURL(f),f.name,audioRef.current&&!audioRef.current.paused);},[loadTrack]);
  const handleSeek=useCallback(v=>{const a=audioRef.current;if(!a||!a.duration)return;a.currentTime=v*a.duration;setMusicProgress(v);setMusicCurrent(a.currentTime);},[]);
  const skipBy=useCallback(s=>{const a=audioRef.current;if(!a)return;a.currentTime=Math.max(0,Math.min(a.duration||0,a.currentTime+s));},[]);
  const fmtTime=s=>{if(!s||isNaN(s))return'0:00';return`${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,'0')}`;};

  const applyPU=useCallback((sh,type,x,y,s,is2p)=>{
    addPart(s.particles,x,y,PU_COL[type]||'#fff',10);
    if(type==='shield'){sh.shield=true;sh.shieldTimer=480;}
    if(type==='life')sh.lives=Math.min(sh.lives+1,9);
    if(type==='rapidfire'){sh.rapidfire=true;sh.rapidTimer=420;}
    if(type==='multishot'){sh.multishot=true;sh.multishotTimer=360;}
    if(type==='speed'){sh.speed=true;sh.speedTimer=300;}
    if(type==='bomb'){s.boss.bullets=[];if(!s.boss.dead){s.boss.hp=Math.max(0,s.boss.hp-80);addPart(s.particles,s.boss.x,s.boss.y,'#ff6600',28,5);}}
    if(type==='revive'&&is2p){const partner=sh===s.ship1?s.ship2:s.ship1;if(partner.dead){partner.dead=false;partner.lives=2;partner.invincible=120;partner.x=BW/2+(sh===s.ship1?50:-50);partner.y=BH-90;addPart(s.particles,partner.x,partner.y,'#ffffff',20);}else partner.lives=Math.min(partner.lives+1,9);}
  },[]);

  const render=useCallback(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const ctx=canvas.getContext('2d');
    const s=g.current,is2p=modeRef.current==='2p';
    ctx.save();ctx.scale(canvas.width/BW,canvas.height/BH);
    ctx.fillStyle='#05000a';ctx.fillRect(0,0,BW,BH);
    s.stars.forEach(st=>{ctx.fillStyle=`rgba(255,255,255,${.25+st.r*.25})`;ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,Math.PI*2);ctx.fill();});

    // Bricks
    s.bricks.forEach(b=>{
      if(!b.alive)return;
      const col=['#cc0044','#ff6622','#ffd700'][b.row%3];
      ctx.globalAlpha=b.hp<b.maxHp?.45:1;
      ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=5;ctx.fillRect(b.x,b.y,BKW,BKH);ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,0.11)';ctx.fillRect(b.x+1,b.y+1,BKW-2,3);
      if(b.pu){ctx.globalAlpha=.65;ctx.fillStyle=PU_COL[b.pu]||'#fff';ctx.font='7px monospace';ctx.textAlign='center';ctx.fillText(PU_LABEL[b.pu]||'?',b.x+BKW/2,b.y+BKH-2);}
      ctx.globalAlpha=1;
    });

    // Powerups
    s.powerups.forEach(p=>{const col=PU_COL[p.type]||'#fff';ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=14;drawRR(ctx,p.x-15,p.y-10,30,20,4);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#000c';ctx.font='bold 9px "DM Mono",monospace';ctx.textAlign='center';ctx.fillText(PU_LABEL[p.type]||'?',p.x,p.y+4);});

    if(!s.boss.dead)drawBoss(ctx,s.boss,s.frame);
    s.boss.bullets.forEach(b=>{ctx.fillStyle=b.color||'#ff4444';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(b.x,b.y,b.r||4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
    s.boss.drones.forEach(d=>{ctx.fillStyle='#881133';ctx.shadowColor='#ff4488';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(d.x,d.y,10,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ff4488';ctx.beginPath();ctx.arc(d.x-3,d.y-2,2.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(d.x+3,d.y-2,2.5,0,Math.PI*2);ctx.fill();});

    [s.ship1,s.ship2].forEach(sh=>{
      const bc=sh.multishot?'#00ddff':sh.acc;
      sh.bullets.forEach(b=>{ctx.fillStyle=bc;ctx.shadowColor=bc;ctx.shadowBlur=10;ctx.fillRect(b.x-2,b.y-8,4,12);ctx.shadowBlur=0;});
    });

    drawShip(ctx,s.ship1.x,s.ship1.y,s.ship1.col,s.ship1.acc,s.ship1.shield,s.ship1.shieldTimer,s.ship1.invincible,s.frame,s.ship1.dead,is2p?'P1':null);
    if(is2p)drawShip(ctx,s.ship2.x,s.ship2.y,s.ship2.col,s.ship2.acc,s.ship2.shield,s.ship2.shieldTimer,s.ship2.invincible,s.frame,s.ship2.dead,'P2');

    s.particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;

    // HUD
    ctx.font='11px "DM Mono",monospace';
    ctx.fillStyle=s.ship1.dead?'#444':'#4f8ef7';ctx.textAlign='left';ctx.fillText(`P1 ${s.ship1.dead?'✝':('♥'.repeat(Math.min(s.ship1.lives,9)))}  ${String(s.ship1.score).padStart(6,'0')}`,10,20);
    if(is2p){ctx.fillStyle=s.ship2.dead?'#444':'#ef4444';ctx.textAlign='right';ctx.fillText(`${String(s.ship2.score).padStart(6,'0')}  ${s.ship2.dead?'✝':('♥'.repeat(Math.min(s.ship2.lives,9)))} P2`,BW-10,20);}
    if(!s.boss.dead){ctx.fillStyle='#ff4488';ctx.textAlign='center';ctx.fillText(`BOSS HP ${Math.max(0,s.boss.hp)}/${BOSS_HP_MAX}`,BW/2,20);}
    ctx.fillStyle='#ffffff22';ctx.textAlign='right';ctx.font='9px monospace';ctx.fillText(`×${speedRef.current}`,BW-6,BH-6);

    // PU timers
    const drawTimer=(label,timer,max,col,ox)=>{ctx.fillStyle=col;ctx.globalAlpha=.8;drawRR(ctx,ox,BH-20,46,13,3);ctx.fill();ctx.fillStyle='#000';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText(label,ox+23,BH-10);ctx.globalAlpha=.35;ctx.fillStyle=col;ctx.fillRect(ox,BH-5,46*(timer/max),3);ctx.globalAlpha=1;};
    let tx=6;
    if(s.ship1.rapidfire){drawTimer('RAPID',s.ship1.rapidTimer,420,PU_COL.rapidfire,tx);tx+=52;}
    if(s.ship1.multishot){drawTimer('MULTI',s.ship1.multishotTimer,360,PU_COL.multishot,tx);tx+=52;}
    if(s.ship1.shield){drawTimer('SHLD',s.ship1.shieldTimer,480,PU_COL.shield,tx);tx+=52;}
    if(s.ship1.speed){drawTimer('SPD',s.ship1.speedTimer,300,PU_COL.speed,tx);}

    if(pausedRef.current&&s.phase==='playing'){ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(0,0,BW,BH);ctx.fillStyle='#ff4488';ctx.font='bold 20px "DM Mono",monospace';ctx.textAlign='center';ctx.fillText('⏸ PAUSED',BW/2,BH/2);ctx.fillStyle='#ffffff66';ctx.font='11px "DM Mono",monospace';ctx.fillText('P to resume',BW/2,BH/2+22);}

    if(s.phase==='intro'){
      const a=Math.min(1,s.introClock/60);ctx.fillStyle=`rgba(5,0,10,${.88*a})`;ctx.fillRect(0,0,BW,BH);ctx.globalAlpha=a;
      ctx.fillStyle='#ff4488';ctx.shadowColor='#ff4488';ctx.shadowBlur=30;ctx.font='bold 24px "DM Mono",monospace';ctx.textAlign='center';ctx.fillText('⚡ BOSS FIGHT',BW/2,BH/2-44);ctx.shadowBlur=0;
      ctx.fillStyle='#ff88aa';ctx.font='12px "DM Mono",monospace';ctx.fillText('The Robotic Overlord awakens',BW/2,BH/2-14);
      ctx.fillStyle='#ffffff99';ctx.font='10px "DM Mono",monospace';
      if(modeRef.current==='1p')ctx.fillText('WASD or ←↑↓→ = move  ·  Space = shoot',BW/2,BH/2+12);
      else{ctx.fillText('P1: WASD + Space  ·  P2: ←↑↓→ + Enter',BW/2,BH/2+12);}
      ctx.fillStyle='#ffffff55';ctx.font='9px "DM Mono",monospace';ctx.fillText('Shoot bricks for powerups  ·  💥 bomb clears bullets  ·  ☆ revive partner',BW/2,BH/2+30);
      ctx.fillStyle='#ff4488aa';ctx.font='11px "DM Mono",monospace';ctx.fillText('Click or Space to begin',BW/2,BH/2+52);
      ctx.globalAlpha=1;
    }
    if(s.phase==='dead'){ctx.fillStyle='rgba(5,0,10,0.88)';ctx.fillRect(0,0,BW,BH);ctx.fillStyle='#ef4444';ctx.font='bold 18px "DM Mono",monospace';ctx.textAlign='center';ctx.fillText('DEFEATED',BW/2,BH/2-14);ctx.fillStyle='#ffffff66';ctx.font='11px "DM Mono",monospace';ctx.fillText('Click or Space to retry',BW/2,BH/2+10);}
    if(s.phase==='won'){ctx.fillStyle='rgba(5,0,10,0.88)';ctx.fillRect(0,0,BW,BH);ctx.fillStyle='#ffd700';ctx.shadowColor='#ffd700';ctx.shadowBlur=30;ctx.font='bold 20px "DM Mono",monospace';ctx.textAlign='center';ctx.fillText('⭐ BOSS DEFEATED ⭐',BW/2,BH/2-20);ctx.shadowBlur=0;ctx.fillStyle='#22c55e';ctx.font='12px "DM Mono",monospace';ctx.fillText(`Score: ${s.ship1.score+(modeRef.current==='2p'?s.ship2.score:0)}`,BW/2,BH/2+8);ctx.fillStyle='#ffffff66';ctx.font='11px "DM Mono",monospace';ctx.fillText('Click/Space retry · ← Back to Arkanoid',BW/2,BH/2+28);}
    ctx.restore();
  },[]);

  const startGame=useCallback(()=>{const old=g.current;g.current=freshState();g.current.phase='playing';g.current.stars=old.stars;pausedRef.current=false;setPaused(false);},[]);
  const togglePause=useCallback(()=>{if(g.current.phase!=='playing')return;pausedRef.current=!pausedRef.current;setPaused(p=>!p);},[]);

  const simulate=useCallback(s=>{
    const is2p=modeRef.current==='2p';
    const boss=s.boss;
    s.frame++;
    s.stars.forEach(st=>{st.y+=st.spd;if(st.y>BH)st.y=0;});

    // Ships — full free roam, entire canvas
    const moveShip=(sh,keys)=>{
      if(sh.dead)return;
      const spd=sh.speed?6.5:4.5;
      if(keys.left) sh.x=Math.max(20,sh.x-spd);
      if(keys.right)sh.x=Math.min(BW-20,sh.x+spd);
      if(keys.up)   sh.y=Math.max(20,sh.y-spd);
      if(keys.down) sh.y=Math.min(BH-20,sh.y+spd);
      if(sh.invincible>0)sh.invincible--;
      if(sh.shieldTimer>0)sh.shieldTimer--;else sh.shield=false;
      if(sh.rapidTimer>0)sh.rapidTimer--;else sh.rapidfire=false;
      if(sh.multishotTimer>0)sh.multishotTimer--;else sh.multishot=false;
      if(sh.speedTimer>0)sh.speedTimer--;else sh.speed=false;
      if(sh.gunCd>0)sh.gunCd--;
      if(keys.shoot&&sh.gunCd===0){
        if(sh.multishot)sh.bullets.push({x:sh.x-11,y:sh.y-20,vx:-1.2,vy:-11},{x:sh.x,y:sh.y-22,vx:0,vy:-12},{x:sh.x+11,y:sh.y-20,vx:1.2,vy:-11});
        else sh.bullets.push({x:sh.x,y:sh.y-22,vx:0,vy:-12});
        sh.gunCd=sh.rapidfire?5:14;
      }
    };
    moveShip(s.ship1,k1.current);
    if(is2p)moveShip(s.ship2,k2.current);

    // Ship bullets
    [s.ship1,s.ship2].forEach(sh=>{
      sh.bullets=sh.bullets.filter(b=>{
        b.x+=(b.vx||0);b.y+=(b.vy||-12);
        if(b.y<-10||b.x<-10||b.x>BW+10)return false;
        for(const br of s.bricks){if(!br.alive)continue;if(b.x>br.x&&b.x<br.x+BKW&&b.y>br.y&&b.y<br.y+BKH){br.hp--;addPart(s.particles,br.x+BKW/2,br.y+BKH/2,'#ff6622',5);if(br.hp<=0){br.alive=false;sh.score+=20;if(br.pu)s.powerups.push({x:br.x+BKW/2,y:br.y,vy:1.2,off:Math.random()*10,type:br.pu});}return false;}}
        if(boss.shieldActive&&!boss.dead&&Math.hypot(b.x-boss.x,b.y-boss.y)<82){boss.shieldHp-=2;addPart(s.particles,b.x,b.y,'#00ffff',4);if(boss.shieldHp<=0)boss.shieldActive=false;return false;}
        if(!boss.dead&&Math.hypot(b.x-boss.x,b.y-boss.y)<56){boss.hp-=4;sh.score+=4;addPart(s.particles,b.x,b.y,'#ff4488',6);return false;}
        for(const d of boss.drones){if(Math.hypot(b.x-d.x,b.y-d.y)<14){d.hp--;sh.score+=20;addPart(s.particles,d.x,d.y,'#ff4488',5);return false;}}
        return true;
      });
    });
    boss.drones=boss.drones.filter(d=>d.hp>0);

    // Boss AI
    if(!boss.dead){
      const hf=boss.hp/BOSS_HP_MAX;
      boss.enraged=hf<0.3;
      boss.phase=hf>0.66?0:hf>0.33?1:2;
      const bspd=(1.0+boss.phase*.5)*(boss.enraged?1.7:1);
      boss.x+=boss.vx*bspd;if(boss.x<80||boss.x>BW-80)boss.vx*=-1;
      boss.y=100+Math.sin(s.frame*.016)*35;
      boss.shieldAngle+=.025;
      if(!boss.shieldActive&&!boss.enraged&&s.frame%500===0){boss.shieldActive=true;boss.shieldHp=100;}
      boss.droneTimer--;
      if(boss.droneTimer<=0&&boss.drones.length<(boss.phase+1)*2){boss.drones.push({x:boss.x+(Math.random()-.5)*70,y:boss.y+70,vx:(Math.random()-.5)*2.2,hp:4});boss.droneTimer=200-boss.phase*40;}
      boss.drones.forEach(d=>{d.x+=d.vx;if(d.x<14||d.x>BW-14)d.vx*=-1;if(d.y<boss.y+60)d.y+=0.4;});

      boss.fireTimer--;
      if(boss.fireTimer<=0){
        const rate=Math.max(28,80-boss.phase*18)*(boss.enraged?.55:1);boss.fireTimer=rate;
        const targets=[s.ship1,is2p?s.ship2:null].filter(sh=>sh&&!sh.dead);
        if(targets.length){
          // aimed
          targets.forEach(tgt=>{const dx=tgt.x-boss.x,dy=tgt.y-boss.y,d=Math.hypot(dx,dy)||1;boss.bullets.push({x:boss.x,y:boss.y+58,vx:dx/d*3,vy:dy/d*3,r:4,color:'#ff4444'});});
          if(boss.phase>=1){for(let i=-2;i<=2;i++)boss.bullets.push({x:boss.x,y:boss.y+58,vx:i*.9,vy:3.5,r:4,color:'#ff6622'});}
          if(boss.phase>=2){boss.sweepAngle+=.35;for(let i=0;i<4;i++){const a=boss.sweepAngle+i*Math.PI*.5;boss.bullets.push({x:boss.x,y:boss.y+58,vx:Math.cos(a)*3,vy:Math.sin(a)*3+.5,r:5,color:'#ff0066'});}}
          if(boss.enraged&&Math.random()<.28){for(let i=0;i<10;i++){const a=(Math.PI*2/10)*i;boss.bullets.push({x:boss.x,y:boss.y,vx:Math.cos(a)*2.8,vy:Math.sin(a)*2.8,r:3,color:'#ff0000'});}}
          boss.drones.forEach(d=>{targets.forEach(tgt=>{const dx=tgt.x-d.x,dy=tgt.y-d.y,dist=Math.hypot(dx,dy)||1;boss.bullets.push({x:d.x,y:d.y,vx:dx/dist*2.8,vy:dy/dist*2.8,r:3,color:'#ff44aa'});});});
        }
      }

      boss.bullets=boss.bullets.filter(b=>{
        b.x+=b.vx;b.y+=b.vy;
        if(b.x<-10||b.x>BW+10||b.y>BH+20||b.y<-30)return false;
        // bricks block boss bullets
        for(const br of s.bricks){if(br.alive&&b.x>br.x&&b.x<br.x+BKW&&b.y>br.y&&b.y<br.y+BKH)return false;}
        const ships=[s.ship1,is2p?s.ship2:null].filter(sh=>sh&&!sh.dead&&sh.invincible===0);
        for(const sh of ships){if(Math.hypot(b.x-sh.x,b.y-sh.y)<SHIP_RADIUS){if(sh.shield){addPart(s.particles,b.x,b.y,'#22c55e',5);sh.shield=false;sh.shieldTimer=0;return false;}sh.lives--;sh.invincible=100;addPart(s.particles,sh.x,sh.y,'#ff4444',14);if(sh.lives<=0)sh.dead=true;return false;}}
        return true;
      });

      if(boss.hp<=0&&!boss.dead){
        boss.dead=true;
        for(let i=0;i<5;i++)addPart(s.particles,boss.x+(Math.random()-.5)*80,boss.y+(Math.random()-.5)*40,'#ff4488',20,4+Math.random()*3);
        addPart(s.particles,boss.x,boss.y,'#ffd700',40,5);
        s.ship1.score+=1500;if(is2p)s.ship2.score+=1500;
        setTimeout(()=>{if(g.current===s)s.phase='won';},2200);
      }
    }

    // Periodic powerup drops
    if(s.frame%280===0&&!boss.dead){const t=PU_TYPES[Math.floor(Math.random()*PU_TYPES.length)];s.powerups.push({x:boss.x+(Math.random()-.5)*110,y:boss.y+65,vy:1.0,off:Math.random()*10,type:t});}
    s.powerups=s.powerups.filter(p=>{
      p.y+=p.vy;p.x+=Math.sin(s.frame*.04+(p.off||0))*.4;if(p.y>BH)return false;
      const ships=[s.ship1,is2p?s.ship2:null].filter(sh=>sh&&!sh.dead);
      for(const sh of ships){if(Math.hypot(p.x-sh.x,p.y-sh.y)<26){applyPU(sh,p.type,p.x,p.y,s,is2p);return false;}}
      return true;
    });

    s.particles=s.particles.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=.026;p.r*=.96;return p.life>0;});

    // Brick respawn when all destroyed
    if(!boss.dead&&s.bricks.every(b=>!b.alive)){
      s._brickRespawnTimer++;
      if(s._brickRespawnTimer>=300){s.bricks=makeBricks();s._brickRespawnTimer=0;}
    } else s._brickRespawnTimer=0;

    const anyAlive=[s.ship1,is2p?s.ship2:null].filter(Boolean).some(sh=>!sh.dead);
    if(!anyAlive&&s.phase==='playing')s.phase='dead';
  },[applyPU]);

  const loop=useCallback(()=>{
    const s=g.current;
    if(s.phase==='intro'){s.frame++;s.introClock++;s.stars.forEach(st=>{st.y+=st.spd;if(st.y>BH)st.y=0;});}
    if(!pausedRef.current&&s.phase==='playing'){frameAcc.current+=speedRef.current;const steps=Math.floor(frameAcc.current);frameAcc.current-=steps;for(let i=0;i<steps;i++){simulate(s);if(s.phase!=='playing')break;}}
    render();raf.current=requestAnimationFrame(loop);
  },[render,simulate]);

  useEffect(()=>{raf.current=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf.current);},[loop]);

  useEffect(()=>{
    const down=e=>{
      if(e.ctrlKey&&e.key==='9'){e.preventDefault();setShowHelp(v=>!v);return;}
      if(e.key==='p'||e.key==='P'){togglePause();return;}
      if(e.key==='Shift'){k2.current.shoot=true;}
      const ph=g.current.phase;
      if(e.key===' '||e.code==='Space'){e.preventDefault();if(ph==='intro'||ph==='dead'||ph==='won')startGame();else k1.current.shoot=true;}
      if(e.key==='Enter'){if(ph==='intro'||ph==='dead'||ph==='won')startGame();else k2.current.shoot=true;}
      if(e.key==='Shift'){k2.current.shoot=false;}
      if(e.key==='a'||e.key==='A')k1.current.left=true;if(e.key==='d'||e.key==='D')k1.current.right=true;
      if(e.key==='w'||e.key==='W')k1.current.up=true;if(e.key==='s'||e.key==='S')k1.current.down=true;
      if(e.key==='ArrowLeft'){e.preventDefault();if(modeRef.current==='2p')k2.current.left=true;else k1.current.left=true;}
      if(e.key==='ArrowRight'){e.preventDefault();if(modeRef.current==='2p')k2.current.right=true;else k1.current.right=true;}
      if(e.key==='ArrowUp'){e.preventDefault();if(modeRef.current==='2p')k2.current.up=true;else k1.current.up=true;}
      if(e.key==='ArrowDown'){e.preventDefault();if(modeRef.current==='2p')k2.current.down=true;else k1.current.down=true;}
    };
    const up=e=>{
      if(e.key===' '||e.code==='Space')k1.current.shoot=false;if(e.key==='Enter')k2.current.shoot=false;
      if(e.key==='a'||e.key==='A')k1.current.left=false;if(e.key==='d'||e.key==='D')k1.current.right=false;
      if(e.key==='w'||e.key==='W')k1.current.up=false;if(e.key==='s'||e.key==='S')k1.current.down=false;
      if(e.key==='ArrowLeft'){if(modeRef.current==='2p')k2.current.left=false;else k1.current.left=false;}
      if(e.key==='ArrowRight'){if(modeRef.current==='2p')k2.current.right=false;else k1.current.right=false;}
      if(e.key==='ArrowUp'){if(modeRef.current==='2p')k2.current.up=false;else k1.current.up=false;}
      if(e.key==='ArrowDown'){if(modeRef.current==='2p')k2.current.down=false;else k1.current.down=false;}
    };
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};
  },[startGame,togglePause]);

  const onTitleMD=e=>{dragging.current=true;dragStart.current={mx:e.clientX,my:e.clientY,ox:pos.x,oy:pos.y};e.preventDefault();};
  const onResizeMD=e=>{resizing.current=true;resizeStart.current={mx:e.clientX,my:e.clientY,ow:canvasSize.w,oh:canvasSize.h};e.preventDefault();e.stopPropagation();};
  useEffect(()=>{
    const mv=e=>{if(dragging.current)setPos({x:dragStart.current.ox+(e.clientX-dragStart.current.mx),y:dragStart.current.oy+(e.clientY-dragStart.current.my)});if(resizing.current)setCanvasSize({w:Math.max(320,resizeStart.current.ow+(e.clientX-resizeStart.current.mx)),h:Math.max(360,resizeStart.current.oh+(e.clientY-resizeStart.current.my))});};
    const up=()=>{dragging.current=false;resizing.current=false;};
    window.addEventListener('mousemove',mv);window.addEventListener('mouseup',up);
    return()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);};
  },[]);

  const onHelpTitleMD=e=>{if(e.button!==0)return;e.preventDefault();helpDrag.current={mx:e.clientX,my:e.clientY,ox:helpPos.x,oy:helpPos.y};const mv=ev=>setHelpPos({x:helpDrag.current.ox+(ev.clientX-helpDrag.current.mx),y:helpDrag.current.oy+(ev.clientY-helpDrag.current.my)});const up=()=>{window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);};window.addEventListener('mousemove',mv);window.addEventListener('mouseup',up);};

  return (
    <div className="app-shell">
      <Sidebar/>
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title" style={{color:'#ff4488'}}>⚡ Boss Fight</h1>
          <p className="page-subtitle">Secret unlocked — destroy the Robotic Overlord</p>
        </div>

        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:10,alignItems:'center'}}>
          <button onClick={()=>navigate('/game')} style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:'1px solid #3a3a5a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>← Arkanoid</button>
          {['1p','2p'].map(m=>(
            <button key={m} onClick={()=>{modeRef.current=m;setMode(m);}}
              style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:`1px solid ${mode===m?'#ff4488':'#2a2a3a'}`,background:mode===m?'#2a001a':'transparent',color:mode===m?'#ff4488':'#6b6b80',cursor:'pointer'}}>
              {m==='1p'?'1 Player':'2 Players'}
            </button>
          ))}
          <div style={{display:'flex',gap:5,alignItems:'center'}}>
            <span style={{fontSize:11,color:'#6b6b80'}}>Speed:</span>
            {SPEED_STEPS.map(s=>(
              <button key={s} onClick={()=>{speedRef.current=s;setSpeed(s);frameAcc.current=0;}}
                style={{padding:'3px 8px',fontSize:10,borderRadius:4,border:`1px solid ${speed===s?'#ff4488':'#2a2a3a'}`,background:speed===s?'#2a001a':'transparent',color:speed===s?'#ff4488':'#6b6b80',cursor:'pointer'}}>
                {s}×
              </button>
            ))}
          </div>
          <button onClick={togglePause} style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:`1px solid ${paused?'#ff4488':'#2a2a3a'}`,background:paused?'#2a001a':'transparent',color:paused?'#ff4488':'#6b6b80',cursor:'pointer'}}>
            {paused?'▶ Resume':'⏸ Pause'} (P)
          </button>
        </div>

        {/* Music player */}
        <div style={{marginBottom:12,padding:'10px 14px',background:'#080012',border:'1px solid #2a002a',borderRadius:6}}>
          <div style={{display:'flex',gap:7,alignItems:'center',flexWrap:'wrap',marginBottom:6}}>
            <span style={{fontSize:11,color:'#6b6b80'}}>♪</span>
            <button onClick={()=>switchTrack(-1)} title="Previous track" style={{padding:'2px 9px',fontSize:12,borderRadius:4,border:'1px solid #2a002a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>⏮</button>
            <button onClick={()=>skipBy(-10)} style={{padding:'2px 7px',fontSize:11,borderRadius:4,border:'1px solid #2a002a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>−10s</button>
            <button onClick={toggleMusic} style={{padding:'3px 12px',fontSize:11,borderRadius:4,border:`1px solid ${musicPlaying?'#ff4488':'#2a2a3a'}`,background:musicPlaying?'#2a001a':'transparent',color:musicPlaying?'#ff4488':'#6b6b80',cursor:'pointer',minWidth:70}}>
              {musicPlaying?'⏸ Pause':'▶ Play'}
            </button>
            <button onClick={()=>skipBy(10)} style={{padding:'2px 7px',fontSize:11,borderRadius:4,border:'1px solid #2a002a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>+10s</button>
            <button onClick={()=>switchTrack(1)} title="Next track" style={{padding:'2px 9px',fontSize:12,borderRadius:4,border:'1px solid #2a002a',background:'transparent',color:'#6b6b80',cursor:'pointer'}}>⏭</button>
            <span style={{fontSize:10,color:'#5a1040',maxWidth:150,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',flex:1}}>{musicName}</span>
            <label style={{fontSize:11,color:'#6b6b80',cursor:'pointer',padding:'3px 10px',border:'1px solid #2a2a3a',borderRadius:4,whiteSpace:'nowrap'}}>
              📁 Upload<input type="file" accept="audio/*" onChange={handleMusicUpload} style={{display:'none'}}/>
            </label>
            <span style={{fontSize:10,color:'#6b6b80'}}>🔊</span>
            <input type="range" min={0} max={1} step={0.05} value={musicVol} onChange={e=>{const v=parseFloat(e.target.value);setMusicVol(v);if(audioRef.current)audioRef.current.volume=v;}} style={{width:70,accentColor:'#ff4488'}}/>
            <span style={{fontSize:10,color:'#6b6b80',minWidth:28}}>{Math.round(musicVol*100)}%</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{fontSize:10,color:'#6b6b80',minWidth:32,textAlign:'right'}}>{fmtTime(musicCurrent)}</span>
            <input type="range" min={0} max={1} step={0.001} value={musicProgress}
              onMouseDown={()=>{seekingRef.current=true;}}
              onMouseUp={e=>{seekingRef.current=false;handleSeek(parseFloat(e.target.value));}}
              onChange={e=>setMusicProgress(parseFloat(e.target.value))}
              style={{flex:1,accentColor:'#ff4488',cursor:'pointer'}}/>
            <span style={{fontSize:10,color:'#6b6b80',minWidth:32}}>{fmtTime(musicDuration)}</span>
          </div>
        </div>

        <div style={{fontSize:10,color:'#3a3a5a',marginBottom:10}}>
          {mode==='1p'?'P1: WASD or ←↑↓→ · Space = shoot · P = pause · Ctrl+9 = help':'P1: WASD · Space = shoot  |  P2: ←↑↓→ · Enter/Shift = shoot · P = pause · Ctrl+9 = help'}
        </div>

        {/* Help panel */}
        {showHelp&&(
          <div style={{position:'fixed',top:helpPos.y,left:helpPos.x,zIndex:9999,minWidth:340,maxWidth:430,background:'#0d000f',border:'1px solid #ff448855',borderRadius:8,boxShadow:'0 8px 32px #000a',userSelect:'none',fontFamily:'"DM Mono",monospace'}}>
            <div onMouseDown={onHelpTitleMD} style={{background:'#150010',borderRadius:'7px 7px 0 0',padding:'6px 10px',display:'flex',alignItems:'center',justifyContent:'space-between',cursor:'grab',borderBottom:'1px solid #ff448833'}}>
              <span style={{fontSize:11,color:'#ff4488',fontWeight:'bold'}}>❓ BOSS FIGHT — Help  <span style={{fontWeight:'normal',opacity:.6}}>(Ctrl+9 to hide)</span></span>
              <div style={{display:'flex',gap:6}}>
                <button onClick={()=>setHelpMin(v=>!v)} style={{background:'transparent',border:'1px solid #ff448844',color:'#ff4488',borderRadius:3,cursor:'pointer',fontSize:11,padding:'0 6px',lineHeight:'18px'}}>{helpMin?'□':'—'}</button>
                <button onClick={()=>setShowHelp(false)} style={{background:'transparent',border:'1px solid #ff444444',color:'#ff4444',borderRadius:3,cursor:'pointer',fontSize:11,padding:'0 6px',lineHeight:'18px'}}>✕</button>
              </div>
            </div>
            {!helpMin&&(
              <div style={{padding:'10px 14px',fontSize:11,color:'#c0a0b0',lineHeight:1.9}}>
                <div style={{marginBottom:8,color:'#ff4488',fontWeight:'bold',fontSize:12}}>🎮 Controls</div>
                <table style={{width:'100%',borderCollapse:'collapse',marginBottom:10}}>
                  <tbody>
                    {[
                      ['','P1 (Blue Ship)','P2 (Red Ship) — 2P only'],
                      ['Move','WASD or ←↑↓→','←↑↓→ (2P only)'],
                      ['Shoot','Space','Enter or Shift'],
                      ['Pause','P','P'],
                      ['Help','Ctrl+9','Ctrl+9'],
                    ].map((r,i)=>(
                      <tr key={i} style={{borderBottom:'1px solid #ff44881a'}}>
                        <td style={{padding:'1px 6px 1px 0',color:'#6b6b80',minWidth:80}}>{r[0]}</td>
                        <td style={{padding:'1px 8px',color:'#e0c0d0'}}>{r[1]}</td>
                        <td style={{padding:'1px 8px',color:'#e0c0d0'}}>{r[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{marginBottom:6,color:'#ff4488',fontWeight:'bold',fontSize:12}}>⚡ Powerups — from bricks &amp; boss drops</div>
                {[
                  ['▶▶','Rapidfire','Fire every 5 frames (vs 14) for 420 frames'],
                  ['◈◈◈','Multishot','3-way spread shot for 360 frames'],
                  ['▣','Shield','Absorbs one hit then breaks'],
                  ['♥','Life','+1 life (max 9)'],
                  ['💥','Bomb','Clears ALL boss bullets + deals 80 damage to boss'],
                  ['⚡','Speed','Movement 6.5× (vs 4.5) for 300 frames'],
                  ['☆','Revive','Revives dead partner (2P) with 2 lives'],
                ].map(([sym,name,desc])=>(
                  <div key={sym} style={{display:'flex',gap:8,marginBottom:3,alignItems:'flex-start'}}>
                    <span style={{color:'#ff4488',minWidth:32,fontWeight:'bold',fontSize:13}}>{sym}</span>
                    <span style={{color:'#ffaacc',minWidth:72}}>{name}</span>
                    <span style={{color:'#6b6b80'}}>{desc}</span>
                  </div>
                ))}
                <div style={{marginTop:8,marginBottom:6,color:'#ff4488',fontWeight:'bold',fontSize:12}}>👾 Boss — The Robotic Overlord (800 HP)</div>
                {[
                  ['Phase I','>66% HP','Aimed shots at players'],
                  ['Phase II','>33% HP','+ 5-way spread fan'],
                  ['Phase III','<33% HP','+ sweep spiral (4 rotating directions)'],
                  ['Enraged','<30% HP','+ ring burst · 1.7× speed · shields recharge stops'],
                ].map(([ph,hp,desc])=>(
                  <div key={ph} style={{display:'flex',gap:8,marginBottom:3,fontSize:10}}>
                    <span style={{color:'#ff4488',minWidth:62,fontWeight:'bold'}}>{ph}</span>
                    <span style={{color:'#ffaacc',minWidth:58}}>{hp}</span>
                    <span style={{color:'#6b6b80'}}>{desc}</span>
                  </div>
                ))}
                <div style={{marginTop:6,color:'#6b6b80',fontSize:10,lineHeight:1.8}}>
                  <div>🛡 Rotating arc shield (100 HP) — destroy it before damaging boss body</div>
                  <div>🤖 Drones: Phase I=2 · Phase II=4 · Phase III=6 · Hit for 20 pts each</div>
                  <div>🧱 Bricks at mid-arena block boss bullets — use them as cover!</div>
                  <div>🔄 Bricks respawn 300 frames after cleared · Boss drops powerup every 280 frames</div>
                </div>
                <div style={{marginTop:8,color:'#ffd700',fontSize:10}}>🏆 Defeat the boss for +1500 pts bonus per player!</div>
              </div>
            )}
          </div>
        )}

        <div style={{position:'relative',display:'inline-block',transform:`translate(${pos.x}px,${pos.y}px)`,userSelect:'none'}}>
          <div onMouseDown={onTitleMD} style={{background:'#150010',border:'1px solid #ff448833',borderBottom:'none',borderRadius:'6px 6px 0 0',padding:'5px 10px',display:'flex',alignItems:'center',justifyContent:'space-between',cursor:'grab'}}>
            <span style={{fontSize:11,color:'#ff4488',fontFamily:'"DM Mono",monospace'}}>⚡ BOSS FIGHT — {mode.toUpperCase()} — {speed}× {paused?'⏸':''}</span>
            <span style={{fontSize:10,color:'#ff448855'}}>drag · resize ↘</span>
          </div>
          <canvas ref={canvasRef} width={canvasSize.w} height={canvasSize.h}
            onClick={()=>{const ph=g.current.phase;if(ph==='intro'||ph==='dead'||ph==='won')startGame();}}
            style={{display:'block',border:'1px solid #ff448833',cursor:'crosshair'}}/>
          <div onMouseDown={onResizeMD} style={{position:'absolute',bottom:0,right:0,width:18,height:18,cursor:'nwse-resize',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <svg width="10" height="10" viewBox="0 0 10 10"><line x1="2" y1="9" x2="9" y2="2" stroke="#ff4488" strokeWidth="1.5" opacity=".5"/><line x1="5" y1="9" x2="9" y2="5" stroke="#ff4488" strokeWidth="1.5" opacity=".5"/><line x1="8" y1="9" x2="9" y2="8" stroke="#ff4488" strokeWidth="1.5" opacity=".5"/></svg>
          </div>
        </div>

        <div style={{fontSize:10,color:'#3a3a5a',marginTop:10}}>Press <strong style={{color:'#ff4488'}}>Ctrl+9</strong> to toggle the help panel — controls, powerups &amp; boss phases</div>
      </main>
    </div>
  );
}
