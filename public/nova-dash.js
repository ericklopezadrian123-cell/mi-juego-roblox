(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
let W=0,H=0,dpr=1,state='home',levelIndex=0,practice=false,alive=false,muted=false,attempts=0,best=JSON.parse(localStorage.getItem('novaDashBest')||'{}'),unlocked=22;
const levelSpecs=[
['Stereo Madness',5.1,2450,['#071c43','#123d72'],'#ff4d9f',1],
['Back on Track',5.25,2550,['#251047','#5a237d'],'#ffb347',1],
['Polargeist',5.4,2650,['#071b35','#14516b'],'#58f0ff',2],
['Dry Out',5.55,2750,['#40200c','#9a4c16'],'#ffd166',2],
['Base After Base',5.7,2850,['#172b12','#47752a'],'#b8ff65',2],
['Can’t Let Go',5.85,2950,['#35102d','#8c245b'],'#ff73c8',3],
['Jumper',6,3050,['#102d3d','#176b83'],'#67f7ff',3],
['Time Machine',6.1,3150,['#202044','#5942a5'],'#b9a0ff',3],
['Cycles',6.2,3250,['#3a160e','#9b3b1c'],'#ff9b54',3],
['xStep',6.3,3350,['#241329','#702b62'],'#ff72d2',4],
['Clutterfunk',6.4,3450,['#202b12','#657b1b'],'#e6ff54',4],
['Theory of Everything',6.5,3550,['#101b46','#4937a8'],'#a78bfa',4],
['Electroman Adventures',6.6,3650,['#092b36','#087e8b'],'#45f3ff',4],
['Clubstep',6.8,3750,['#300b19','#8b1739'],'#ff4d6d',5],
['Electrodynamix',7,3850,['#101d38','#1764a8'],'#62c5ff',5],
['Hexagon Force',7.1,3950,['#29133d','#7041a6'],'#d69cff',5],
['Blast Processing',7.2,4050,['#30120b','#a4431c'],'#ffad5c',5],
['Theory of Everything 2',7.3,4150,['#0d2540','#175b83'],'#6be7ff',5],
['Geometrical Dominator',7.4,4250,['#251b45','#633d9b'],'#d6a6ff',5],
['Deadlocked',7.65,4400,['#260817','#7d123c'],'#ff315f',6],
['Fingerdash',7.5,4350,['#073a31','#087f68'],'#58ffd0',5],
['Dash',7.8,4500,['#11152f','#40328c'],'#ffdc5e',6]
];
function buildLevel(spec,index){
 const [name,speed,span,color,accent,difficulty]=spec;
 const objects=[];let pos=280;const gapBase=Math.max(118,220-difficulty*12);let n=0;
 while(pos<span-130){const pattern=(n*7+index*3)%13;
  if(pattern===0||pattern===8){objects.push([pos,'block']);pos+=gapBase*.95;}
  else if(pattern===2||pattern===6){objects.push([pos,'spike']);objects.push([pos+36,'spike']);pos+=gapBase*1.18;}
  else if(pattern===3&&difficulty>=2){objects.push([pos,'spike']);objects.push([pos+38,'spike']);objects.push([pos+76,'spike']);pos+=gapBase*1.48;}
  else if(pattern===5&&difficulty>=3){objects.push([pos,'block']);objects.push([pos+52,'spike']);pos+=gapBase*1.32;}
  else if(pattern===10&&difficulty>=4){objects.push([pos,'block']);objects.push([pos+44,'block']);pos+=gapBase*1.55;}
  else {objects.push([pos,'spike']);pos+=gapBase*(pattern===11?1.38:1.04);}n++;}
 const notesBase=[261.63,293.66,329.63,392,440,523.25,587.33,659.25];
 const notes=Array.from({length:8},(_,i)=>notesBase[(i*2+index*3+(i%3))%notesBase.length]);
 return {name,speed,span,color,accent,difficulty,objects,notes};
}
const levels=levelSpecs.map(buildLevel);
let level=levels[0],x=0,y=0,vy=0,rotation=0,ground=0,cube=32,cam=0,particles=[],trail=[],checkpoint=0,worldTime=0,raf=0,last=0,audio=null,osc=null,gain=null;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);ground=H*.78;cube=Math.max(27,Math.min(38,H*.055));}
addEventListener('resize',resize);resize();
function show(which){['home','levelScreen','result'].forEach(id=>$(id).classList.toggle('hidden',id!==which));$('hud').classList.toggle('hidden',which!=='play');}
function start(i=0,p=false){levelIndex=i;level=levels[i];practice=p;attempts++;x=Math.max(72,W*.18);y=ground-cube;vy=0;rotation=0;cam=0;checkpoint=0;particles=[];trail=[];alive=true;state='play';show('play');$('levelName').textContent=level.name+(practice?' · PRÁCTICA':'');$('toast').classList.add('hidden');jumpReady=true;last=performance.now();if(!muted)startMusic();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function stopMusic(){if(audio){try{audio.close()}catch(e){}audio=null;}}
function startMusic(){
 if(muted||audio)return;
 try{
  audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume();
  const master=audio.createGain();master.gain.value=.24;master.connect(audio.destination);
  const compressor=audio.createDynamicsCompressor();compressor.threshold.value=-20;compressor.ratio.value=4;master.connect(compressor);compressor.connect(audio.destination);
  const bpm=138,beat=60/bpm,step=beat/2,root=[130.81,146.83,164.81,174.61,196,220,246.94][levelIndex%7];
  const scale=[1,1.25,1.5,1.78,2,1.5,1.25,1.12,1.5,2,2.38,2];
  let tick=0;
  const tone=(freq,dur,type,vol,when,decay=true)=>{
   const o=audio.createOscillator(),g=audio.createGain(),filter=audio.createBiquadFilter();
   o.type=type;o.frequency.setValueAtTime(freq,when);filter.type='lowpass';filter.frequency.value=type==='sawtooth'?1700:5200;
   g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(vol,when+.012);
   if(decay)g.gain.exponentialRampToValueAtTime(.0001,when+dur);
   o.connect(filter);filter.connect(g);g.connect(master);o.start(when);o.stop(when+dur+.03);
  };
  const kick=(when)=>{const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(125,when);o.frequency.exponentialRampToValueAtTime(42,when+.13);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.75,when+.008);g.gain.exponentialRampToValueAtTime(.0001,when+.17);o.connect(g);g.connect(master);o.start(when);o.stop(when+.18)};
  const hat=(when,vol=.08)=>{const n=audio.createBufferSource(),buf=audio.createBuffer(1,Math.floor(audio.sampleRate*.045),audio.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=buf;const f=audio.createBiquadFilter(),g=audio.createGain();f.type='highpass';f.frequency.value=7500;g.gain.setValueAtTime(vol,when);g.gain.exponentialRampToValueAtTime(.0001,when+.04);n.connect(f);f.connect(g);g.connect(master);n.start(when)};
  const schedule=()=>{
   if(!audio||!['home','levelScreen','play'].includes(state)||muted)return;
   const now=audio.currentTime+.035,bar=tick%16;
   if(bar%4===0)kick(now);
   if(bar%4===2)tone(root*.5,.19,'triangle',.22,now);
   hat(now,bar%2===0?.09:.045);
   const note=scale[(bar+(Math.floor(tick/16)*3))%scale.length];
   if(bar%2===0)tone(root*note,.19,'square',.075,now);
   if(bar%4===0)tone(root*note*2,.12,'triangle',.045,now+.02);
   if(bar%8===4)tone(root*1.5,.24,'sawtooth',.035,now);
   tick++;
  };
  schedule();const timer=setInterval(schedule,step*1000);
  audio.addEventListener('statechange',()=>{if(audio&&audio.state==='closed')clearInterval(timer)});
 }catch(e){console.warn('No se pudo iniciar la música:',e);}
}
function jump(){if(state!=='play'||!alive)return false;if(y>=ground-cube-3){vy=-12.8;for(let i=0;i<7;i++)particles.push({x:x-cam,y:ground-3,vx:(Math.random()-.5)*3.8,vy:-Math.random()*3.6,life:24});return true;}return false;}
let jumpHeld=false,lastJumpAt=0;
function input(e){if(e&&e.cancelable)e.preventDefault();if(state!=='play')return;jumpHeld=true;if(jump())lastJumpAt=performance.now();}
function release(){jumpHeld=false;}
document.addEventListener('pointerdown',e=>{if(state==='home'||state==='levelScreen'){if(!muted)startMusic();return;}if(state!=='play'||e.target.closest('button'))return;input(e);},{passive:false});document.addEventListener('pointerup',release,{passive:true});document.addEventListener('pointercancel',release,{passive:true});
addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){if(!e.repeat)input(e)}if(e.code==='Escape'&&state==='play')pause()});addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))release();});
function pause(){if(state!=='play')return;alive=false;state='paused';stopMusic();$('resultIcon').textContent='Ⅱ';$('resultTitle').textContent='PARTIDA EN PAUSA';$('resultText').textContent='Tu progreso se conserva en esta sesión.';$('next').classList.add('hidden');$('retry').textContent='▶ CONTINUAR';show('result');}
function resume(){if(state!=='paused')return;state='play';alive=true;show('play');last=performance.now();if(!muted)startMusic();raf=requestAnimationFrame(loop);}
$('back').onclick=pause;
function hitSpike(px,py,objX){const sx=objX-cam,base=ground;return px+cube-5>sx+5&&px+5<sx+34&&py+cube-5>base-36&&py+5<base;}
function die(){if(!alive)return;alive=false;state='dead';stopMusic();const pct=Math.min(99,Math.floor(x/level.span*100));if(!practice){best[levelIndex]=Math.max(best[levelIndex]||0,pct);localStorage.setItem('novaDashBest',JSON.stringify(best));}showResult(false,pct);}
function win(){if(!alive)return;alive=false;state='win';stopMusic();if(!practice){best[levelIndex]=100;unlocked=Math.max(unlocked,Math.min(levels.length,levelIndex+2));localStorage.setItem('novaDashBest',JSON.stringify(best));localStorage.setItem('novaDashUnlocked',String(unlocked));}showResult(true,100);}
function showResult(won,pct){$('resultIcon').textContent=won?'★':'↻';$('resultTitle').textContent=won?'¡NIVEL COMPLETADO!':state==='paused'?'PAUSA':'¡INTÉNTALO OTRA VEZ!';$('resultText').textContent=won?'Has llegado al 100%. ¡Excelente!':state==='paused'?'Pausa':'Progreso: '+pct+'% · Sigue practicando.';$('resultBest').textContent=(best[levelIndex]||0)+'%';$('attempts').textContent=attempts;$('retry').textContent=state==='paused'?'▶ CONTINUAR':'↻ REINTENTAR';$('next').classList.toggle('hidden',!won||levelIndex>=levels.length-1);show('result');}
function obstacleAt(o){return o[0]>cam-80&&o[0]<cam+W+100}
function loop(t){if(state!=='play'||!alive)return;const dt=Math.min(2,(t-last)/16.667||1);last=t;worldTime+=dt;x+=level.speed*dt;cam=Math.max(0,x-W*.5);vy+=.72*dt;y+=vy*dt;if(y>ground-cube){y=ground-cube;vy=0;rotation=Math.round(rotation/(Math.PI/2))*(Math.PI/2)}else rotation+=.105*dt;
if(jumpHeld&&y>=ground-cube-2&&performance.now()-lastJumpAt>90){if(jump())lastJumpAt=performance.now();}
const px=x-cam;for(const o of level.objects){if(!obstacleAt(o))continue;const sx=o[0]-cam;if(o[1]==='spike'&&hitSpike(px,y,o[0])){die();return;}if(o[1]==='block'&&px+cube-4>sx&&px+4<sx+36&&y+cube>ground-38&&y<ground){die();return;}}
if(x>=level.span){win();return;}
trail.push({x:px+cube/2,y:y+cube/2,life:14});if(trail.length>12)trail.shift();
for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
const pct=Math.min(99,Math.floor(x/level.span*100));$('progress').style.width=pct+'%';$('percent').textContent=pct+'%';draw();raf=requestAnimationFrame(loop);}
function draw(){const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,level.color[0]);grad.addColorStop(1,level.color[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
for(let i=0;i<70;i++){let sx=((i*173-cam*.18)%(W+80)+W+80)%(W+80),sy=(i*97)%Math.max(1,ground-60);ctx.fillStyle='rgba(160,230,255,'+(.12+(i%4)*.07)+')';ctx.fillRect(sx,sy,2+(i%3),2+(i%3));}
ctx.save();ctx.translate(0,ground+16);ctx.fillStyle='#071027';ctx.fillRect(0,0,W,H-ground);ctx.restore();
ctx.fillStyle='#142b56';ctx.fillRect(0,ground,W,H-ground);ctx.fillStyle='#48eaff';ctx.fillRect(0,ground,W,4);
for(let xx=-((cam*1.05)%48);xx<W;xx+=48){ctx.fillStyle='#6cecff33';ctx.fillRect(xx,ground+13,3,H-ground);ctx.fillStyle='#9af7ff22';ctx.fillRect(xx+18,ground+35,1,H-ground);}
for(let xx=-((cam*.34)%150);xx<W;xx+=150){ctx.fillStyle='#172e62';ctx.beginPath();ctx.moveTo(xx,ground);ctx.lineTo(xx+48,ground-48);ctx.lineTo(xx+104,ground);ctx.fill();}
for(const o of level.objects){if(!obstacleAt(o))continue;const sx=o[0]-cam;if(o[1]==='spike'){ctx.beginPath();ctx.moveTo(sx,ground);ctx.lineTo(sx+18,ground-38);ctx.lineTo(sx+36,ground);ctx.closePath();ctx.fillStyle='#ff4d9f';ctx.shadowColor='#ff4d9f';ctx.shadowBlur=14;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffd0e8';ctx.lineWidth=2;ctx.stroke();}else{ctx.shadowColor='#45eaff';ctx.shadowBlur=14;ctx.fillStyle='#267cff';ctx.fillRect(sx,ground-38,38,38);ctx.shadowBlur=0;ctx.strokeStyle='#a8f7ff';ctx.lineWidth=2;ctx.strokeRect(sx+1,ground-37,36,36);}}
for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/22);ctx.fillStyle='#8cfaff';ctx.fillRect(p.x,p.y,4,4);}ctx.globalAlpha=1;
const cx=x-cam+cube/2,cy=y+cube/2;for(const tr of trail){ctx.globalAlpha=tr.life/22;ctx.fillStyle='#43eaff';ctx.fillRect(tr.x-cube/2,tr.y-cube/2,cube,cube);tr.life--;}ctx.globalAlpha=1;
ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation);ctx.shadowColor='#44efff';ctx.shadowBlur=20;const cg=ctx.createLinearGradient(-cube/2,-cube/2,cube/2,cube/2);cg.addColorStop(0,'#f7fdff');cg.addColorStop(.45,'#51eaff');cg.addColorStop(1,'#6573ff');ctx.fillStyle=cg;ctx.fillRect(-cube/2,-cube/2,cube,cube);ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.strokeRect(-cube/2+1,-cube/2+1,cube-2,cube-2);ctx.fillStyle='#10245b';ctx.fillRect(-cube*.22,-cube*.12,5,6);ctx.fillRect(cube*.08,-cube*.12,5,6);ctx.restore();
}
function updateLevels(){ $('bestHome').textContent=Math.max(0,...Object.values(best).map(Number))+'%';$('unlocked').textContent=unlocked+'/'+levels.length;$('levelList').innerHTML='';levels.forEach((l,i)=>{const b=document.createElement('button');b.className='level';b.disabled=false;b.style.opacity=1;b.innerHTML='<span> '+(i+1)+'. '+l.name+' <small style="opacity:.75">· '+['','Fácil','Normal','Difícil','Muy difícil','Experto','Demoníaco'][l.difficulty]+'</small></span><span>'+(best[i]||0)+'% ▶</span>';b.onclick=()=>start(i,false);$('levelList').appendChild(b);});}
$('play').onclick=()=>start(0,false);$('practice').onclick=()=>start(0,true);$('select').onclick=()=>{updateLevels();show('levelScreen')};$('levelBack').onclick=()=>show('home');$('resultHome').onclick=()=>{stopMusic();state='home';updateLevels();show('home')};$('retry').onclick=()=>state==='paused'?resume():start(levelIndex,practice);$('next').onclick=()=>start(Math.min(levelIndex+1,levels.length-1),false);
$('sound').onclick=()=>{muted=!muted;$('sound').textContent='♫ MÚSICA: '+(muted?'OFF':'ON');if(muted)stopMusic();else if(['home','levelScreen','play'].includes(state))startMusic();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
unlocked=levels.length;localStorage.setItem('novaDashUnlocked',String(levels.length));updateLevels();show('home');draw();
})();