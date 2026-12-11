(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
let W=0,H=0,dpr=1,state='home',levelIndex=0,practice=false,alive=false,muted=false,attempts=0,best=JSON.parse(localStorage.getItem('novaDashBest')||'{}'),unlocked=22;
const levelSpecs=[
['Stereo Madness',4,5600,['#071c43','#123d72'],'#ff4d9f',1],
['Back on Track',4.1,5800,['#251047','#5a237d'],'#ffb347',1],
['Polargeist',4.2,6000,['#071b35','#14516b'],'#58f0ff',2],
['Dry Out',4.3,6200,['#40200c','#9a4c16'],'#ffd166',2],
['Base After Base',4.4,6400,['#172b12','#47752a'],'#b8ff65',2],
['Can’t Let Go',4.5,6600,['#35102d','#8c245b'],'#ff73c8',3],
['Jumper',4.6,6800,['#102d3d','#176b83'],'#67f7ff',3],
['Time Machine',4.7,7000,['#202044','#5942a5'],'#b9a0ff',3],
['Cycles',4.8,7200,['#3a160e','#9b3b1c'],'#ff9b54',3],
['xStep',4.9,7400,['#241329','#702b62'],'#ff72d2',4],
['Clutterfunk',5,7600,['#202b12','#657b1b'],'#e6ff54',4],
['Theory of Everything',5.1,7800,['#101b46','#4937a8'],'#a78bfa',4],
['Electroman Adventures',5.2,8000,['#092b36','#087e8b'],'#45f3ff',4],
['Clubstep',5.35,8200,['#300b19','#8b1739'],'#ff4d6d',5],
['Electrodynamix',5.45,8400,['#101d38','#1764a8'],'#62c5ff',5],
['Hexagon Force',5.5,8600,['#29133d','#7041a6'],'#d69cff',5],
['Blast Processing',5.6,8800,['#30120b','#a4431c'],'#ffad5c',5],
['Theory of Everything 2',5.7,9000,['#0d2540','#175b83'],'#6be7ff',5],
['Geometrical Dominator',5.8,9200,['#251b45','#633d9b'],'#d6a6ff',5],
['Deadlocked',5.9,9400,['#260817','#7d123c'],'#ff315f',6],
['Fingerdash',5.85,9300,['#073a31','#087f68'],'#58ffd0',5],
['Dash',6,9600,['#11152f','#40328c'],'#ffdc5e',6],
 ['Grief',6.8,12000,['#180509','#5b102b'],'#ff3158',7]
];
const MODE_DATA=[
 ['Cubo','🟦'],['Nave','🚀'],['Bola','⚽'],['UFO','🛸'],['Wave','〰️'],['Robot','🤖'],['Araña','🕷️'],['Swing','🪁']
];
const LEVEL_FACES=['😎','😄','😈','🤖','👾','😤','🦊','🥶','😵','👻','🤯','😼','⚡','💀','🚀','🌀','🔥','👽','🧠','☠️','🦾','👑','🤬'];
const LEVEL_STARS=[1,2,2,3,3,3,4,4,4,5,5,5,6,7,7,8,8,8,9,10,9,10,10];
const LEVEL_MODES=[
 [0,1,0],[0,2,0],[0,3,0],[0,4,0],[0,5,0],[0,6,0],[0,7,0],[0,1,2,0],
 [0,3,4,0],[0,2,5,0],[0,6,1,0],[0,4,3,0],[0,7,5,0],[0,1,6,4,0],
 [0,2,3,1,0],[0,5,4,6,0],[0,7,1,3,0],[0,4,2,5,0],[0,6,7,1,0],[0,1,4,6,7,0],
 [0,3,5,2,4,0],[0,1,2,3,4,5,6,7,0],[0,1,4,6,2,5,3,7,0]
];
const THEMES=[
 {name:'NEON SKYLINE',top:'#07152f',bottom:'#203c88',glow:'#35eaff',accent:'#ff4fc8',deco:'city'},
 {name:'SUNSET CIRCUIT',top:'#301044',bottom:'#a13f63',glow:'#ffbd59',accent:'#ff5d9e',deco:'sunset'},
 {name:'POLAR PULSE',top:'#031d3a',bottom:'#12677f',glow:'#73f4ff',accent:'#d7ffff',deco:'ice'},
 {name:'DESERT OVERDRIVE',top:'#3b190d',bottom:'#a95a25',glow:'#ffd166',accent:'#ff784f',deco:'desert'},
 {name:'JUNGLE BEAT',top:'#082b20',bottom:'#23704b',glow:'#8dff80',accent:'#f3ff70',deco:'jungle'},
 {name:'CRIMSON NIGHT',top:'#260c2a',bottom:'#751d58',glow:'#ff66bf',accent:'#ffb1dc',deco:'night'},
 {name:'AQUA GRID',top:'#052d45',bottom:'#087f9d',glow:'#54f4ff',accent:'#8dffec',deco:'ocean'},
 {name:'TIME FRACTURE',top:'#17133d',bottom:'#5940a0',glow:'#b7a1ff',accent:'#f6a6ff',deco:'fracture'},
 {name:'MAGMA RUSH',top:'#310d0a',bottom:'#9e3219',glow:'#ff9b42',accent:'#ffe66d',deco:'volcano'},
 {name:'CYBER CITY',top:'#170c31',bottom:'#6b277f',glow:'#ff72e1',accent:'#64f5ff',deco:'city'},
 {name:'TOXIC FACTORY',top:'#17250b',bottom:'#5c791b',glow:'#e6ff54',accent:'#a4ff5e',deco:'factory'},
 {name:'COSMIC DREAM',top:'#101b46',bottom:'#4937a8',glow:'#a78bfa',accent:'#62e8ff',deco:'space'},
 {name:'ELECTRO STORM',top:'#052d3a',bottom:'#087e8b',glow:'#45f3ff',accent:'#d5ffff',deco:'storm'},
 {name:'DEMON CORE',top:'#300719',bottom:'#8b1739',glow:'#ff4d6d',accent:'#ffb2c3',deco:'hell'},
 {name:'HYPER DRIVE',top:'#071a37',bottom:'#1764a8',glow:'#62c5ff',accent:'#f8fcff',deco:'space'},
 {name:'HEXAGON LAB',top:'#21113c',bottom:'#7041a6',glow:'#d69cff',accent:'#78eaff',deco:'hex'},
 {name:'LASER CARNIVAL',top:'#30120b',bottom:'#a4431c',glow:'#ffad5c',accent:'#ffef87',deco:'carnival'},
 {name:'DEEP SPACE',top:'#082039',bottom:'#175b83',glow:'#6be7ff',accent:'#b7aaff',deco:'space'},
 {name:'DREAM MACHINE',top:'#251b45',bottom:'#633d9b',glow:'#d6a6ff',accent:'#8ffaff',deco:'dream'},
 {name:'DEADLOCK',top:'#260817',bottom:'#7d123c',glow:'#ff315f',accent:'#ffb2cc',deco:'hell'},
 {name:'TROPICAL BASS',top:'#073a31',bottom:'#087f68',glow:'#58ffd0',accent:'#faff8a',deco:'jungle'},
 {name:'FINAL DIMENSION',top:'#11152f',bottom:'#40328c',glow:'#ffdc5e',accent:'#61f4ff',deco:'space'},
 {name:'GRIEF // EXTREME DEMON',top:'#12040d',bottom:'#4b0b2a',glow:'#ff174f',accent:'#ff9d35',deco:'hell'}
];
function buildLevel(spec,index){
 const [name,speed,span,color,accent,difficulty]=spec;
 const theme=THEMES[index], sequence=LEVEL_MODES[index], objects=[],decor=[];
 const gapBase=Math.max(142,242-difficulty*13);
 let pos=230,n=0,modeSlot=1;
 while(pos<span-160){
  const pattern=(n*7+index*5)%17;
  if(sequence.length>2 && modeSlot<sequence.length-1 && pos>span*modeSlot/(sequence.length-1)){
   objects.push({x:pos,type:'portal',mode:sequence[modeSlot]});modeSlot++;pos+=105;
  } else if(pattern===1||pattern===9||pattern===13){
   objects.push({x:pos,type:'orb',color:['#ffcf48','#57f5ff','#d77bff'][(n+index)%3]});
   if(difficulty>=3)objects.push({x:pos+92,type:'spike'});
   pos+=gapBase*.78;
  } else if(pattern===2||pattern===7){
   objects.push({x:pos,type:'spike'});objects.push({x:pos+37,type:'spike'});
   if(difficulty>=4)objects.push({x:pos+74,type:'spike'});
   pos+=gapBase*1.12;
  } else if(pattern===4&&difficulty>=3){
   objects.push({x:pos,type:'saw'});
   if(difficulty>=5)objects.push({x:pos+88,type:'airSpike',heightOffset:145,w:36,h:38});
   pos+=gapBase*1.24;
  } else if(pattern===5||pattern===12){
   objects.push({x:pos,type:'block'});objects.push({x:pos+44,type:'spike'});pos+=gapBase*1.35;
  } else if(pattern===8){
   objects.push({x:pos,type:'pad',color:themeAccent(index)});
   if(difficulty>=3)objects.push({x:pos+118,type:'airSpike',heightOffset:140,w:36,h:38});
   pos+=gapBase*1.12;
  } else if(pattern===10&&difficulty>=5){
   objects.push({x:pos,type:'spike'});objects.push({x:pos+38,type:'spike'});objects.push({x:pos+76,type:'spike'});
   objects.push({x:pos+114,type:'floatingBlock',heightOffset:155,w:40,h:40});pos+=gapBase*1.48;
  } else if(pattern===14&&difficulty>=4){
   objects.push({x:pos,type:'laser'});pos+=gapBase*1.28;
  } else {objects.push({x:pos,type:'spike'});pos+=gapBase*(pattern===15?1.42:1.02);}
  n++;
 }
 // Obstáculos aéreos: se incorporan poco a poco para que los primeros niveles enseñen y los avanzados exijan dominar la altura.
 if(difficulty>=2){
  const airStep=Math.max(340,650-difficulty*42);
  for(let ax=760+index*17;ax<span-300;ax+=airStep){
   const pick=(Math.floor(ax/airStep)+index)%4, rise=145+((Math.floor(ax/airStep)*37+index*19)%115);
   if(pick===0)objects.push({x:ax,type:'airSpike',heightOffset:rise,w:38,h:40});
   else if(pick===1)objects.push({x:ax,type:'floatingBlock',heightOffset:rise,w:42,h:42});
   else if(pick===2)objects.push({x:ax,type:'airSaw',heightOffset:rise,w:46,h:46});
   else objects.push({x:ax,type:'ceilingSpike',topY:92+(index%3)*18,w:38,h:40});
   if(difficulty>=3&&pick!==3&&ax+92<span-180)objects.push({x:ax+92,type:'airSpike',heightOffset:Math.max(92,rise-74),w:34,h:36});
   if(difficulty>=5&&pick===1&&ax+158<span-180)objects.push({x:ax+158,type:'airSaw',heightOffset:Math.max(105,rise-25),w:42,h:42});
  }
 }
 const notesBase=[261.63,293.66,329.63,392,440,523.25,587.33,659.25];
 const notes=Array.from({length:8},(_,i)=>notesBase[(i*2+index*3+(i%3))%notesBase.length]);
 for(let i=0;i<76;i++)decor.push({x:i*105+((i*37+index*23)%70),kind:i%8});
 return {name,speed,span,color,accent,difficulty,objects,notes,theme,decor,sequence,face:LEVEL_FACES[index],stars:LEVEL_STARS[index]};
}
const levels=levelSpecs.map(buildLevel);
let level=levels[0],x=0,y=0,vy=0,rotation=0,ground=0,cube=32,cam=0,particles=[],trail=[],checkpoint=0,worldTime=0,raf=0,last=0,audio=null,osc=null,gain=null,musicTimer=null,musicTrack='',masterGain=null,mode=0,gravityDir=1,orbCooldown=0;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);ground=H*.78;cube=Math.max(40,Math.min(50,H*.072));}
addEventListener('resize',resize);resize();
function show(which){['home','levelScreen','result','editorScreen'].forEach(id=>$(id).classList.toggle('hidden',id!==which));$('hud').classList.toggle('hidden',which!=='play');}
function start(i=0,p=false){stopMusic();levelIndex=i;level=levels[i];practice=p;attempts++;x=90;y=ground-cube;vy=0;rotation=0;cam=0;mode=0;gravityDir=1;orbCooldown=0;checkpoint=0;particles=[];trail=[];alive=true;state='play';show('play');$('levelName').textContent=level.name+' '+MODE_DATA[0][1];$('toast').classList.add('hidden');jumpHeld=false;jumpBuffer=0;coyote=0;last=performance.now();if(!muted)startMusic('game');cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function stopMusic(){
 if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
 if(audio){try{audio.close()}catch(e){}}
 audio=null;masterGain=null;musicTrack='';
}
function startMusic(track='menu'){
 if(muted)return;
 if(audio&&musicTrack===track&&audio.state!=='closed')return;
 stopMusic();
 try{
  audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume();
  musicTrack=track;
  const ctx=audio,master=ctx.createGain();master.gain.value=.24;masterGain=master;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.18;
  master.connect(comp);comp.connect(ctx.destination);
  const bpm=track==='menu'?136:160,beat=60/bpm,step=beat/4;
  const roots=track==='menu'?[123.47,146.83,110,164.81]:[130.81,155.56,116.54,174.61];
  const chordSets=track==='menu'?[[1,1.25,1.5],[.89,1.12,1.33],[1,1.2,1.5],[1.12,1.4,1.68]]:[[1,1.25,1.5],[.89,1.12,1.33],[1.12,1.4,1.68],[1,1.25,1.5]];
  const scale=[1,1.122,1.26,1.498,1.682,2,2.244,2.52];
  const tone=(freq,dur,type,vol,when,filterHz=9000,detune=0)=>{
   const o=ctx.createOscillator(),o2=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(freq,when);o2.type=type;o2.frequency.setValueAtTime(freq,when);o2.detune.value=detune;
   f.type='lowpass';f.frequency.setValueAtTime(filterHz,when);f.Q.value=.7;
   g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(vol,when+.008);g.gain.exponentialRampToValueAtTime(.0001,when+dur);
   o.connect(f);o2.connect(f);f.connect(g);g.connect(master);o.start(when);o2.start(when);o.stop(when+dur+.02);o2.stop(when+dur+.02);
  };
  const kick=when=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(145,when);o.frequency.exponentialRampToValueAtTime(38,when+.16);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.95,when+.006);g.gain.exponentialRampToValueAtTime(.0001,when+.2);o.connect(g);g.connect(master);o.start(when);o.stop(when+.21)};
  const noise=(when,dur,vol,cut)=>{const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=b;f.type='highpass';f.frequency.value=cut;g.gain.setValueAtTime(vol,when);g.gain.exponentialRampToValueAtTime(.0001,when+dur);src.connect(f);f.connect(g);g.connect(master);src.start(when)};
  let tick=0;
  const schedule=()=>{
   if(!audio||audio.state==='closed'||muted)return;
   const now=ctx.currentTime+.045,step16=tick%16,bar=Math.floor(tick/16)%4,root=roots[bar];
   if(step16===0||step16===8)kick(now);
   if(step16===4||step16===12){noise(now,.19,.26,1200);tone(root*1.5,.09,'triangle',.025,now,4200); }
   if(step16%2===0)noise(now,.055,step16%4===0?.085:.05,7200);
   const bass=[1,1,1.5,1,1.26,1,1.5,1][step16%8];
   tone(root*.5*bass,.16,'sawtooth',.16,now,1100,12);
   if(step16%2===0){
    const note=scale[(step16/2+bar*2+(track==='menu'?1:3))%scale.length];
    tone(root*note,.19,'square',track==='menu'?.032:.052,now,track==='menu'?5200:7600,track==='menu'?9:14);
    if(step16===0||step16===6)tone(root*note*2,.14,'triangle',.052,now,11000,5);
   }
   if(step16===0||step16===4||step16===8||step16===12){
    const chord=chordSets[bar];chord.forEach((v,i)=>tone(root*v*2,.42,'sawtooth',track==='menu'?.022:.028,now,1800+i*900,i===1?-7:7));
   }
   tick++;
  };
  schedule();musicTimer=setInterval(schedule,step*1000);
 }catch(e){console.warn('No se pudo iniciar la música:',e);stopMusic();}
}
function jump(){
 if(state!=='play'||!alive)return false;
 if(mode===1){jumpHeld=true;return true;}
 if(mode===2){gravityDir*=-1;vy=gravityDir===1?Math.min(vy,2):Math.max(vy,-2);return true;}
 if(mode===3){vy=-9.2;return true;}
 if(mode===4){jumpHeld=true;return true;}
 if(mode===5){if((gravityDir===1&&y>=ground-cube-4)||(gravityDir===-1&&y<=82)){vy=-14.2*gravityDir;return true;}return false;}
 if(mode===6){gravityDir*=-1;y=gravityDir===1?ground-cube:82;vy=0;return true;}
 if(mode===7){gravityDir*=-1;vy=gravityDir*5.8;return true;}
 if(mode===0&&(y>=ground-cube-3||coyote>0)){vy=-13.1;coyote=0;jumpBuffer=0;for(let i=0;i<7;i++)particles.push({x:x-cam,y:ground-3,vx:(Math.random()-.5)*3.8,vy:-Math.random()*3.6,life:24});return true;}
 return false;
}
let jumpHeld=false,lastJumpAt=0,jumpBuffer=0,coyote=0;
function activateOrb(){
 const px=x;
 const orb=level.objects.find(o=>o.type==='orb'&&!o.used&&Math.abs(o.x-px)<cube*1.9);
 if(!orb||orbCooldown>0)return false;
 orb.used=true;orbCooldown=16;
 if(mode===2||mode===6){gravityDir*=-1;vy=0;}
 else if(mode===1)vy=-5.2;
 else if(mode===4)vy=-6.8;
 else if(mode===3)vy=-10.2;
 else if(mode===7){gravityDir*=-1;vy=-gravityDir*5.5;}
 else vy=-12.5;
 for(let i=0;i<14;i++)particles.push({x:x-cam,y:y+cube/2,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,life:28});
 return true;
}
function input(e){
 if(e&&e.cancelable)e.preventDefault();if(state!=='play'||!alive)return;
 if(activateOrb())return;if(jump())lastJumpAt=performance.now();else if(mode===0){jumpBuffer=8;lastJumpAt=performance.now();}
}
function release(){jumpHeld=false;}
document.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(state==='home'||state==='levelScreen'){if(!muted)startMusic('menu');return;}if(state!=='play')return;input(e);},{passive:false});
document.addEventListener('pointerup',release,{passive:true});document.addEventListener('pointercancel',release,{passive:true});
addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){if(!e.repeat)input(e)}if(e.code==='Escape'&&state==='play')pause()});
addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))release()});
function pause(){if(state!=='play')return;alive=false;state='paused';stopMusic();$('resultIcon').textContent='Ⅱ';$('resultTitle').textContent='PARTIDA EN PAUSA';$('resultText').textContent='Tu progreso se conserva en esta sesión.';$('next').classList.add('hidden');$('retry').textContent='▶ CONTINUAR';show('result');}
function resume(){if(state!=='paused')return;state='play';alive=true;show('play');last=performance.now();if(!muted)startMusic('game');raf=requestAnimationFrame(loop);}
$('back').onclick=pause;
function hitSpike(px,py,objX){const sx=objX-cam,base=ground;return px+cube-10>sx+10&&px+10<sx+29&&py+cube-9>base-31&&py+9<base;}
function die(){if(!alive)return;alive=false;state='dead';stopMusic();const pct=Math.min(99,Math.floor(x/level.span*100));if(!practice){best[levelIndex]=Math.max(best[levelIndex]||0,pct);localStorage.setItem('novaDashBest',JSON.stringify(best));}showResult(false,pct);}
function win(){if(!alive)return;alive=false;state='win';stopMusic();if(!practice){best[levelIndex]=100;unlocked=Math.max(unlocked,Math.min(levels.length,levelIndex+2));localStorage.setItem('novaDashBest',JSON.stringify(best));localStorage.setItem('novaDashUnlocked',String(unlocked));}showResult(true,100);}
function showResult(won,pct){$('resultIcon').textContent=won?'★':'↻';$('resultTitle').textContent=won?'¡NIVEL COMPLETADO!':state==='paused'?'PAUSA':'¡INTÉNTALO OTRA VEZ!';$('resultText').textContent=won?'Has llegado al 100%. ¡Excelente!':state==='paused'?'Pausa':'Progreso: '+pct+'% · Sigue practicando.';$('resultBest').textContent=(best[levelIndex]||0)+'%';$('attempts').textContent=attempts;$('retry').textContent=state==='paused'?'▶ CONTINUAR':'↻ REINTENTAR';$('next').classList.toggle('hidden',!won||levelIndex>=levels.length-1);show('result');}
function obstacleAt(o){return o.x>cam-100&&o.x<cam+W+120}
function loop(t){
 if(state!=='play'||!alive)return;
 const dt=Math.min(2,(t-last)/16.667||1);last=t;worldTime+=dt;
 const oldX=x;x+=level.speed*1.12*dt;
 cam=Math.max(0,x-W*.32);
 const screenX=x-cam;
 if(mode===0||mode===5){vy+=.62*gravityDir*dt;}
 else if(mode===1){vy+=(jumpHeld?-.72:.36)*dt;vy=Math.max(-7.2,Math.min(7.2,vy));}
 else if(mode===2){vy+=.62*gravityDir*dt;}
 else if(mode===3){vy+=.62*gravityDir*dt;}
 else if(mode===4){vy=(jumpHeld?-6.6:6.6);}
 else if(mode===6){vy+=.72*gravityDir*dt;}
 else if(mode===7){vy+=.34*gravityDir*dt;vy=Math.max(-6.2,Math.min(6.2,vy));}
 y+=vy*dt;
 if(y>ground-cube){y=ground-cube;if(mode===0||mode===3||mode===5){vy=0;gravityDir=1;coyote=7;}else{vy=0;if(mode===1&&jumpHeld)vy=-3.8;}}
 if(y<78){y=78;if(mode===2||mode===6){vy=0;gravityDir=-1;}else{vy=0;if(mode===1&&jumpHeld)vy=3.8;}}
 if(mode===0||mode===5){if((gravityDir===1&&y>=ground-cube-1&&vy===0)||(gravityDir===-1&&y<=79&&vy===0))rotation=Math.round(rotation/(Math.PI/2))*(Math.PI/2);else rotation+=.105*dt;}
 if(mode===2)rotation+=.12*dt;
 if(mode===4)rotation=Math.atan2(vy,Math.max(1,level.speed));
 if(orbCooldown>0)orbCooldown-=dt;
 if(coyote>0)coyote=Math.max(0,coyote-dt);
 if(jumpBuffer>0){jumpBuffer=Math.max(0,jumpBuffer-dt);if(mode===0&&y>=ground-cube-2){jump();}}
 for(const o of level.objects){
  if(o.x<oldX-90||o.x>x+cube+65)continue;
  if(o.type==='portal'&&oldX<o.x&&x>=o.x){mode=o.mode;gravityDir=1;vy=0;$('levelName').textContent=level.name+' '+MODE_DATA[mode][1];continue;}
  if(o.type==='orb'||o.type==='portal')continue;
  const sx=o.x-cam;
  if(o.type==='pad'&&!o.used&&screenX+cube>sx&&screenX<sx+38&&y+cube>=ground-32&&y<ground){
   o.used=true;vy=-15.8;gravityDir=1;
   for(let k=0;k<12;k++)particles.push({x:screenX+cube/2,y:ground-12,vx:(Math.random()-.5)*5,vy:-Math.random()*5,life:28});
   continue;
  }
  if(o.type==='spike'&&hitSpike(screenX,y,o.x)){die();return;}
  if(o.type==='block'&&screenX+cube-4>sx&&screenX+4<sx+36&&y+cube>ground-38&&y<ground){die();return;}
  if(o.type==='saw'&&Math.abs(screenX+cube/2-(sx+18))<25&&Math.abs(y+cube/2-(ground-28))<26){die();return;}
  if(o.type==='laser'&&screenX+cube>sx&&screenX<sx+42&&y+cube>ground-90&&y<ground-18){die();return;}
  if(['airSpike','floatingBlock','airSaw','ceilingSpike'].includes(o.type)){
   const oy=o.topY??(ground-(o.heightOffset||130)),ow=o.w||38,oh=o.h||40;
   if(screenX+cube-5>sx+4&&screenX+5<sx+ow-4&&y+cube-5>oy+4&&y+5<oy+oh-4){die();return;}
  }
 }
 if(x>=level.span){win();return;}
 /* Sin rastro detrás del icono: movimiento limpio, como en Geometry Dash. */
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
 const pct=Math.min(99,Math.floor(x/level.span*100));$('progress').style.width=pct+'%';$('percent').textContent=pct+'%';
 draw();raf=requestAnimationFrame(loop);
}
function draw(){
 const zoom=1.5,focusX=x-cam+cube/2,focusY=y+cube/2;ctx.save();ctx.translate(-focusX*(zoom-1),-focusY*(zoom-1));ctx.scale(zoom,zoom);
 const theme=level.theme;
 if(theme.deco==='hell'){ctx.save();const pulse=.5+Math.sin(worldTime*.018)*.18;for(let i=0;i<9;i++){const yy=H*(.12+i*.085),xx=((i*197-cam*.09)%(W+240)+W+240)%(W+240)-120;ctx.globalAlpha=.08+pulse*.05;ctx.fillStyle=i%2?'#a5002b':'#ff123d';ctx.beginPath();ctx.ellipse(xx,yy,130+i*18,24+i*5,Math.sin(i)*.1,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=.5;for(let i=0;i<42;i++){const ex=((i*137-cam*.28)%(W+40)+W+40)%(W+40),ey=(i*83+worldTime*(.35+i%3))%(ground-30);ctx.fillStyle=i%3?'#ff244b':'#ff9d35';ctx.fillRect(ex,ey,2+(i%3),2+(i%3));}ctx.restore();}
 const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,theme.top);grad.addColorStop(1,theme.bottom);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // Nebula bands, distant parallax skyline and stars.
 for(let i=0;i<7;i++){const yy=H*(.10+i*.085),off=(cam*.12+i*87)%(W+260);ctx.fillStyle=theme.glow;ctx.globalAlpha=.035;ctx.beginPath();ctx.ellipse(W*.5,yy,W*.72,22+i*3,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
 for(let i=0;i<95;i++){const sx=((i*173-cam*.16)%(W+80)+W+80)%(W+80),sy=(i*97+indexSeed(levelIndex))%Math.max(1,ground-75);ctx.globalAlpha=.22+(i%4)*.12;ctx.fillStyle=i%5===0?theme.accent:'#ffffff';ctx.beginPath();ctx.arc(sx,sy,1+(i%3)*.55,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 // Theme-specific skyline, crystals, arches and machinery.
 for(const d of level.decor){const sx=d.x-cam*.38;if(sx<-180||sx>W+180)continue;ctx.save();ctx.translate(sx,0);ctx.globalAlpha=.22;
  if(theme.deco==='city'||theme.deco==='factory'){const bh=65+(d.kind*31)%120;ctx.fillStyle='#071024';ctx.fillRect(-20,ground-bh,58,bh);ctx.fillStyle=theme.glow;for(let wy=ground-bh+14;wy<ground-12;wy+=19)for(let wx=-10;wx<30;wx+=18)ctx.fillRect(wx,wy,6,8);}
  else if(theme.deco==='ice'||theme.deco==='desert'||theme.deco==='volcano'){ctx.fillStyle=theme.accent;ctx.beginPath();ctx.moveTo(-35,ground);ctx.lineTo(0,ground-70-d.kind*8);ctx.lineTo(48,ground);ctx.fill();ctx.strokeStyle=theme.glow;ctx.lineWidth=3;ctx.stroke();}
  else if(theme.deco==='jungle'){ctx.strokeStyle=theme.glow;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(0,ground);ctx.quadraticCurveTo(-25,ground-80,22,ground-150);ctx.stroke();ctx.fillStyle=theme.accent;ctx.beginPath();ctx.ellipse(4,ground-110,30,12,-.5,0,Math.PI*2);ctx.fill();}
  else if(theme.deco==='space'||theme.deco==='dream'||theme.deco==='fracture'){ctx.strokeStyle=theme.glow;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,ground-100,30+d.kind*7,0,Math.PI*2);ctx.stroke();ctx.fillStyle=theme.accent;ctx.fillRect(-4,ground-104,8,8);}
  else if(theme.deco==='hell'){const ht=100+(d.kind%4)*28;ctx.fillStyle='#10030a';ctx.beginPath();ctx.moveTo(-55,ground);ctx.lineTo(-42,ground-ht*.68);ctx.lineTo(-20,ground-ht*.68);ctx.lineTo(0,ground-ht);ctx.lineTo(18,ground-ht*.7);ctx.lineTo(43,ground-ht*.7);ctx.lineTo(58,ground);ctx.closePath();ctx.fill();ctx.strokeStyle='#ff183f';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#ff183f';ctx.globalAlpha=.55;for(let k=0;k<4;k++)ctx.fillRect(-25+k*15,ground-ht*.55,5,ht*.38);ctx.globalAlpha=.22;ctx.strokeStyle='#ff536b';ctx.beginPath();ctx.arc(0,ground-ht-22,24+d.kind*3,0,Math.PI*2);ctx.stroke();}
  else if(theme.deco==='ocean'||theme.deco==='storm'){ctx.strokeStyle=theme.glow;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-45,ground-35);ctx.bezierCurveTo(-10,ground-85,20,ground+5,60,ground-45);ctx.stroke();}
  else {ctx.strokeStyle=theme.glow;ctx.lineWidth=4;ctx.strokeRect(-30,ground-120,60,90);ctx.strokeRect(-18,ground-108,36,66);}
  ctx.restore();
 }
 // Decoración de primer plano: arquitectura, engranajes, cadenas, marcos y señales con contraste propio.
 for(let i=0;i<28;i++){
  const wx=i*330+145,sx=wx-cam*.96,kind=(i+levelIndex)%5,cy=ground-150-((i*43+levelIndex*17)%155);
  if(sx<-150||sx>W+150)continue;
  ctx.save();ctx.globalAlpha=.82;ctx.shadowColor=theme.glow;ctx.shadowBlur=18;ctx.strokeStyle=theme.glow;ctx.fillStyle='#08142c';ctx.lineWidth=4;
  if(theme.deco==='hell'){
   if(kind===0){ctx.fillStyle='#10030a';ctx.beginPath();ctx.moveTo(sx-74,ground);ctx.lineTo(sx-62,cy-20);ctx.lineTo(sx-35,cy-20);ctx.lineTo(sx,cy-126);ctx.lineTo(sx+35,cy-20);ctx.lineTo(sx+62,cy-20);ctx.lineTo(sx+74,ground);ctx.closePath();ctx.fill();ctx.strokeStyle='#ff183f';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#6b1028';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(sx-48,ground);ctx.lineTo(sx-42,cy+15);ctx.lineTo(sx+42,cy+15);ctx.lineTo(sx+48,ground);ctx.stroke();}
   else if(kind===1){ctx.translate(sx,cy);ctx.rotate(worldTime*.006);ctx.strokeStyle='#ff183f';ctx.lineWidth=7;ctx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?54:78;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();ctx.fillStyle='#16030b';ctx.beginPath();ctx.ellipse(0,0,45,24,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ff526b';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#ff1b42';ctx.shadowColor='#ff173e';ctx.shadowBlur=22;ctx.beginPath();ctx.ellipse(0,0,10,20,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
   else if(kind===2){ctx.strokeStyle='#8e1734';ctx.lineWidth=5;for(let k=0;k<6;k++){const xx=sx-55+k*22;ctx.beginPath();ctx.moveTo(xx,cy-130);ctx.lineTo(xx+((k%2)*16),cy+105);ctx.stroke();ctx.beginPath();ctx.arc(xx+8,cy-8,8,0,Math.PI*2);ctx.stroke();}}
   else if(kind===3){ctx.strokeStyle='#ff183f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(sx-62,cy+65);ctx.lineTo(sx-22,cy-60);ctx.lineTo(sx+20,cy+65);ctx.lineTo(sx+62,cy-60);ctx.stroke();ctx.fillStyle='#ff9d35';ctx.shadowColor='#ff183f';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(sx,cy,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
   else{ctx.fillStyle='#14040b';ctx.fillRect(sx-58,cy-35,116,70);ctx.strokeStyle='#ff183f';ctx.lineWidth=4;ctx.strokeRect(sx-58,cy-35,116,70);ctx.fillStyle='#ff3158';ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillText('GRIEF',sx,cy+6);}
  }else if(kind===0){
   ctx.fillRect(sx-34,cy-70,68,142);ctx.strokeRect(sx-34,cy-70,68,142);ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.strokeRect(sx-24,cy-59,48,120);
   for(let k=0;k<4;k++){ctx.fillStyle=theme.accent;ctx.fillRect(sx-20,cy-42+k*25,40,5);}
  }else if(kind===1){
   ctx.translate(sx,cy);ctx.rotate(worldTime*.012*(i%2?1:-1));ctx.beginPath();for(let k=0;k<32;k++){const a=k*Math.PI/16,r=k%4<2?42:32;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.stroke();ctx.fillStyle=theme.accent;ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();
  }else if(kind===2){
   ctx.beginPath();ctx.moveTo(sx-48,cy-90);ctx.lineTo(sx-48,cy+68);ctx.moveTo(sx+48,cy-90);ctx.lineTo(sx+48,cy+68);ctx.stroke();for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(sx-48,cy-78+k*30);ctx.lineTo(sx+48,cy-78+k*30);ctx.stroke();}ctx.fillStyle=theme.accent;ctx.beginPath();ctx.moveTo(sx,cy-110);ctx.lineTo(sx+18,cy-82);ctx.lineTo(sx,cy-54);ctx.lineTo(sx-18,cy-82);ctx.closePath();ctx.fill();
  }else if(kind===3){
   ctx.beginPath();ctx.moveTo(sx-58,cy+48);ctx.lineTo(sx,cy-58);ctx.lineTo(sx+58,cy+48);ctx.stroke();ctx.beginPath();ctx.arc(sx,cy,25,0,Math.PI*2);ctx.stroke();ctx.fillStyle=theme.accent;ctx.fillRect(sx-5,cy-5,10,10);
  }else{
   ctx.fillRect(sx-52,cy-28,104,56);ctx.strokeRect(sx-52,cy-28,104,56);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(sx-42,cy-18,84,36);ctx.fillStyle=theme.accent;ctx.font='bold 15px Arial';ctx.textAlign='center';ctx.fillText('NOVA // '+String(i+1).padStart(2,'0'),sx,cy+5);
  }
  ctx.restore();
 }
 // Bloques decorativos flotantes y paneles luminosos dentro del área visible.
 for(let i=0;i<24;i++){
  const wx=i*205+85, sx=wx-cam*.82, yy=ground-118-((i*41)%105), sz=18+(i%3)*7;
  if(sx<-70||sx>W+70)continue;
  ctx.save();ctx.globalAlpha=.48;ctx.shadowColor=theme.glow;ctx.shadowBlur=12;
  ctx.fillStyle='#0c1b43';ctx.fillRect(sx,yy,sz,sz);
  ctx.strokeStyle=theme.glow;ctx.lineWidth=2;ctx.strokeRect(sx,yy,sz,sz);
  ctx.fillStyle=theme.accent;ctx.globalAlpha=.24;ctx.fillRect(sx+5,yy+5,sz-10,sz-10);
  ctx.restore();
  if(i%3===0){ctx.save();ctx.globalAlpha=.25;ctx.strokeStyle=theme.accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx-24,yy+sz+12);ctx.lineTo(sx+sz+24,yy+sz+12);ctx.stroke();ctx.restore();}
 }
 // Animated energy rails and patterned floor.
 ctx.fillStyle='#071027';ctx.fillRect(0,ground,W,H-ground);
 ctx.fillStyle=theme.glow;ctx.shadowColor=theme.glow;ctx.shadowBlur=18;ctx.fillRect(0,ground,W,4);ctx.shadowBlur=0;
 for(let xx=-((cam*1.1)%52);xx<W;xx+=52){ctx.globalAlpha=.28;ctx.fillStyle=theme.accent;ctx.fillRect(xx,ground+13,3,H-ground);ctx.fillRect(xx+22,ground+34,2,H-ground);}ctx.globalAlpha=1;
 for(let xx=-((cam*.52)%180);xx<W;xx+=180){ctx.fillStyle=theme.accent+'30';ctx.beginPath();ctx.moveTo(xx,ground);ctx.lineTo(xx+55,ground-48);ctx.lineTo(xx+110,ground);ctx.fill();}
 // Obstacles, glowing orbs, mode portals, saws and laser gates.
 for(const o of level.objects){if(!obstacleAt(o))continue;const sx=o.x-cam;
  if(o.type==='airSpike'||o.type==='ceilingSpike'){
   const oy=o.topY??(ground-(o.heightOffset||130)),down=o.type==='ceilingSpike';ctx.beginPath();
   if(down){ctx.moveTo(sx,oy);ctx.lineTo(sx+19,oy+40);ctx.lineTo(sx+38,oy);}else{ctx.moveTo(sx,oy+40);ctx.lineTo(sx+19,oy);ctx.lineTo(sx+38,oy+40);}
   ctx.closePath();ctx.fillStyle=theme.accent;ctx.shadowColor=theme.accent;ctx.shadowBlur=20;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke();
   ctx.strokeStyle=theme.glow;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx+19,down?oy+7:oy+33);ctx.lineTo(sx+19,down?oy+29:oy+11);ctx.stroke();
  }
  else if(o.type==='floatingBlock'){
   const oy=o.topY??(ground-(o.heightOffset||130));ctx.save();ctx.shadowColor=theme.glow;ctx.shadowBlur=20;ctx.fillStyle='#111b3b';ctx.fillRect(sx,oy,42,42);ctx.shadowBlur=0;ctx.lineWidth=4;ctx.strokeStyle=theme.glow;ctx.strokeRect(sx+2,oy+2,38,38);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.strokeRect(sx+9,oy+9,24,24);ctx.fillStyle=theme.accent;ctx.fillRect(sx+16,oy+16,10,10);ctx.restore();
  }
  else if(o.type==='airSaw'){
   const oy=o.topY??(ground-(o.heightOffset||130));ctx.save();ctx.translate(sx+23,oy+23);ctx.rotate(worldTime*.09);ctx.shadowColor=theme.accent;ctx.shadowBlur=20;ctx.fillStyle=theme.accent;ctx.beginPath();for(let k=0;k<24;k++){const a=k*Math.PI/12,r=k%2?13:23;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#101936';ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  else if(o.type==='pad'){ctx.save();ctx.shadowColor=o.color;ctx.shadowBlur=18;ctx.fillStyle=o.color;ctx.beginPath();ctx.moveTo(sx,ground-5);ctx.lineTo(sx+7,ground-24);ctx.lineTo(sx+31,ground-24);ctx.lineTo(sx+38,ground-5);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(sx+13,ground-19,12,4);ctx.restore();}
  else if(o.type==='spike'){ctx.beginPath();ctx.moveTo(sx,ground);ctx.lineTo(sx+18,ground-39);ctx.lineTo(sx+36,ground);ctx.closePath();ctx.fillStyle=theme.accent;ctx.shadowColor=theme.accent;ctx.shadowBlur=16;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.stroke();}
  else if(o.type==='block'){ctx.shadowColor=theme.glow;ctx.shadowBlur=16;ctx.fillStyle=theme.glow;ctx.fillRect(sx,ground-40,40,40);ctx.shadowBlur=0;ctx.fillStyle='#10254c';ctx.fillRect(sx+5,ground-35,30,30);ctx.strokeStyle='#fff';ctx.strokeRect(sx+2,ground-38,36,36);}
  else if(o.type==='saw'){ctx.save();ctx.translate(sx+20,ground-31);ctx.rotate(worldTime*.08);ctx.fillStyle=theme.accent;ctx.shadowColor=theme.accent;ctx.shadowBlur=16;ctx.beginPath();for(let k=0;k<24;k++){const a=k*Math.PI/12,r=k%2?13:24;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.restore();}
  else if(o.type==='laser'){ctx.shadowColor=theme.accent;ctx.shadowBlur=18;ctx.fillStyle=theme.accent;ctx.fillRect(sx,ground-93,42,5);ctx.fillRect(sx,ground-18,42,5);ctx.fillStyle='#fff';ctx.fillRect(sx+18,ground-88,6,70);ctx.shadowBlur=0;}
  else if(o.type==='orb'){ctx.beginPath();ctx.arc(sx+17,ground-92,13,0,Math.PI*2);ctx.fillStyle=o.color;ctx.shadowColor=o.color;ctx.shadowBlur=20;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(sx+17,ground-92,5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();}
  else if(o.type==='portal'){ctx.save();ctx.translate(sx+18,ground-73);ctx.strokeStyle=['#62ff9b','#ffad55','#ff596e','#ff9d47','#48eaff','#d0d7ff','#c78bff','#ffe66d'][o.mode];ctx.lineWidth=5;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=20;ctx.beginPath();ctx.ellipse(0,0,17,45,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff';ctx.font='18px Arial';ctx.textAlign='center';ctx.fillText(MODE_DATA[o.mode][1],0,6);ctx.restore();}
 }
 const cx=x-cam+cube/2,cy=y+cube/2;ctx.save();ctx.translate(cx,cy);ctx.shadowColor=theme.glow;ctx.shadowBlur=22;
 if(mode===0||mode===5){ctx.rotate(rotation);const cg=ctx.createLinearGradient(-cube/2,-cube/2,cube/2,cube/2);cg.addColorStop(0,'#fff');cg.addColorStop(.42,theme.glow);cg.addColorStop(1,theme.accent);ctx.fillStyle=cg;ctx.fillRect(-cube/2,-cube/2,cube,cube);ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.strokeRect(-cube/2+1,-cube/2+1,cube-2,cube-2);ctx.fillStyle='#101b43';ctx.fillRect(-cube*.22,-cube*.12,5,6);ctx.fillRect(cube*.08,-cube*.12,5,6);}
 else if(mode===1){ctx.rotate(Math.atan2(vy,level.speed)*.45);ctx.fillStyle=theme.glow;ctx.beginPath();ctx.moveTo(cube*.65,0);ctx.lineTo(-cube*.55,-cube*.4);ctx.lineTo(-cube*.28,0);ctx.lineTo(-cube*.55,cube*.4);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cube*.15,0,4,0,Math.PI*2);ctx.fill();}
 else if(mode===2){ctx.rotate(rotation);ctx.fillStyle=theme.glow;ctx.beginPath();ctx.arc(0,0,cube*.48,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#16214b';ctx.fillRect(-5,-5,4,4);ctx.fillRect(5,-5,4,4);}
 else if(mode===3){ctx.fillStyle=theme.glow;ctx.beginPath();ctx.ellipse(0,0,cube*.46,cube*.38,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#16214b';ctx.fillRect(-8,-3,4,5);ctx.fillRect(4,-3,4,5);}
 else if(mode===4){
  // Wave: flecha geométrica compacta; el zigzag lo produce el movimiento vertical, no una nave ni una estela.
  ctx.rotate(vy<0?-Math.PI/4:Math.PI/4);
  ctx.fillStyle='#52f4ff';ctx.beginPath();ctx.moveTo(cube*.58,0);ctx.lineTo(-cube*.42,-cube*.39);ctx.lineTo(-cube*.20,0);ctx.lineTo(-cube*.42,cube*.39);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#13234b';ctx.fillRect(-cube*.13,-cube*.09,cube*.18,cube*.18);
 }
 else if(mode===6){ctx.fillStyle=theme.glow;ctx.fillRect(-cube*.38,-cube*.48,cube*.76,cube*.96);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(-cube*.38,-cube*.48,cube*.76,cube*.96);ctx.fillStyle='#16214b';ctx.fillRect(-7,-6,4,5);ctx.fillRect(4,-6,4,5);}
 else {ctx.rotate(Math.sin(worldTime*.1)*.3);ctx.fillStyle=theme.glow;ctx.beginPath();ctx.moveTo(0,-cube*.55);ctx.lineTo(cube*.52,0);ctx.lineTo(0,cube*.55);ctx.lineTo(-cube*.52,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
 ctx.restore();
 for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/28);ctx.fillStyle=theme.glow;ctx.fillRect(p.x,p.y,4,4);}ctx.globalAlpha=1;ctx.restore();
}
function themeAccent(i){return THEMES[i].accent;}
function indexSeed(i){return i*19;}
function updateLevels(){ $('bestHome').textContent=Math.max(0,...Object.values(best).map(Number))+'%';$('unlocked').textContent=unlocked+'/'+levels.length;$('levelList').innerHTML='';levels.forEach((l,i)=>{const b=document.createElement('button');b.className='level';b.disabled=false;b.style.opacity=1;b.innerHTML='<span class="level-main"><b class="level-face">'+l.face+'</b><span><strong>'+(i+1)+'. '+l.name+'</strong><small class="level-meta">'+['','Fácil','Normal','Difícil','Muy difícil','Experto','Demoníaco','EXTREME DEMON'][l.difficulty]+' · '+l.sequence.map(m=>MODE_DATA[m][0]).join(' → ')+'</small><small class="level-stars">'+'★'.repeat(l.stars)+'☆'.repeat(10-l.stars)+'</small></span></span><span class="level-best">'+(best[i]||0)+'% ▶</span>';b.onclick=()=>start(i,false);$('levelList').appendChild(b);});}
$('play').onclick=()=>start(0,false);$('practice').onclick=()=>start(0,true);$('select').onclick=()=>{updateLevels();show('levelScreen');if(!muted)startMusic('menu')};$('levelBack').onclick=()=>{show('home');if(!muted)startMusic('menu')};$('resultHome').onclick=()=>{stopMusic();state='home';updateLevels();show('home');if(!muted)startMusic('menu')};$('retry').onclick=()=>state==='paused'?resume():start(levelIndex,practice);$('next').onclick=()=>start(Math.min(levelIndex+1,levels.length-1),false);
$('sound').onclick=()=>{
 muted=!muted;$('sound').textContent='♫ MÚSICA: '+(muted?'OFF':'ON');
 if(masterGain&&audio&&audio.state!=='closed'){const now=audio.currentTime;masterGain.gain.cancelScheduledValues(now);masterGain.gain.setTargetAtTime(muted?0:.24,now,.035);}
 else if(!muted){if(state==='play')startMusic('game');else if(state==='home'||state==='levelScreen')startMusic('menu');}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
unlocked=levels.length;localStorage.setItem('novaDashUnlocked',String(levels.length));updateLevels();show('home');draw();

/* NOVA DASH LEVEL CREATOR */
const EDITOR_COLS=20,EDITOR_ROWS=8;
let editorCells=Array(EDITOR_COLS*EDITOR_ROWS).fill(null);
let customLevels=[];
function editorIcon(obj){
 if(!obj)return '';
 return ({spike:'▲',block:'▣',saw:'✹',orb:'●',pad:'⌃',airSpike:'△',floatingBlock:'▧',airSaw:'✹',laser:'━',portal:'◉'})[obj.type]||'';
}
function renderEditor(){
 const grid=$('editorGrid');if(!grid)return;
 grid.innerHTML='';
 for(let r=EDITOR_ROWS-1;r>=0;r--)for(let c=0;c<EDITOR_COLS;c++){
  const idx=r*EDITOR_COLS+c,obj=editorCells[idx],b=document.createElement('button');
  b.type='button';b.className='editor-cell'+(r===0?' ground':'');b.textContent=editorIcon(obj);
  b.title=obj?obj.type:'Vacío';b.setAttribute('aria-label','Fila '+(r+1)+', columna '+(c+1));
  b.onclick=()=>{const tool=$('editorTool').value;if(tool==='erase')editorCells[idx]=null;else editorCells[idx]={type:tool,mode:Number($('editorMode').value)};renderEditor();};
  grid.appendChild(b);
 }
}
function loadCustomLevels(){
 try{customLevels=JSON.parse(localStorage.getItem('novaDashCustomLevels')||'[]');if(!Array.isArray(customLevels))customLevels=[];}catch(e){customLevels=[];}
 customLevels.forEach(data=>{if(!data||!Array.isArray(data.cells))return;const l=buildLevel([data.name||'Nivel creado',4.8,1500,['#101b46','#4937a8'],'#57edff',3],0);
  l.name=data.name||'Nivel creado';l.span=1500;l.sequence=[0,1,2,3,4,5,6,7,0];l.face='✎';l.stars=1;
  l.objects=data.cells.filter(Boolean).map((o,i)=>{const r=Math.floor(i/EDITOR_COLS),c=i%EDITOR_COLS;return {...o,x:210+c*58,heightOffset:Math.max(65,r*43),w:40,h:40};});
  l.objects.sort((a,b)=>a.x-b.x);levels.push(l);
 });
}
function openEditor(){state='editor';stopMusic();show('editorScreen');renderEditor();renderSavedLevels();}
function renderSavedLevels(){
 const el=$('savedLevels');if(!el)return;
 el.innerHTML='';
 const heading=document.createElement('p');heading.textContent=customLevels.length?'NIVELES GUARDADOS — toca uno para editarlo':'Todavía no has guardado niveles.';el.appendChild(heading);
 customLevels.forEach((data,index)=>{
  const b=document.createElement('button');b.type='button';b.className='secondary';b.style.margin='4px';b.style.padding='9px 12px';b.textContent='✎ '+data.name;
  b.onclick=()=>{editorCells=Array.from({length:EDITOR_COLS*EDITOR_ROWS},(_,i)=>data.cells[i]?{...data.cells[i]}:null);$('editorName').value=data.name;renderEditor();};
  el.appendChild(b);
 });
}
function saveEditorLevel(){
 const name=($('editorName').value||'Mi nivel').trim().slice(0,28)||'Mi nivel';
 const data={name,cells:editorCells.map(v=>v?{type:v.type,mode:v.mode}:null)};
 const old=customLevels.findIndex(v=>v.name===name);if(old>=0)customLevels[old]=data;else customLevels.push(data);
 try{localStorage.setItem('novaDashCustomLevels',JSON.stringify(customLevels));}catch(e){$('savedLevels').textContent='No se pudo guardar: el almacenamiento del dispositivo está lleno.';return;}
 $('savedLevels').textContent='✓ «'+name+'» guardado en este dispositivo.'; 
}
function testEditorLevel(){
 const name=($('editorName').value||'Mi nivel').trim().slice(0,28)||'Mi nivel';
 const l=buildLevel([name,4.8,1500,['#101b46','#4937a8'],'#57edff',3],0);
 l.name=name;l.span=1500;l.sequence=[0,1,2,3,4,5,6,7,0];l.face='✎';l.stars=1;
 l.objects=editorCells.map((o,i)=>{if(!o)return null;const r=Math.floor(i/EDITOR_COLS),c=i%EDITOR_COLS;
  const obj={...o,x:210+c*58,heightOffset:Math.max(65,r*43),w:40,h:40};
  if(o.type==='portal')obj.mode=Number(o.mode)||0;
  return obj;
 }).filter(Boolean).sort((a,b)=>a.x-b.x);
 levels.push(l);const idx=levels.length-1;state='home';start(idx,false);
}
$('editorOpen').onclick=openEditor;
$('editorBack').onclick=()=>{state='home';show('home');updateLevels();if(!muted)startMusic('menu');};
$('editorClear').onclick=()=>{editorCells=Array(EDITOR_COLS*EDITOR_ROWS).fill(null);renderEditor();};
$('editorSave').onclick=saveEditorLevel;
$('editorTest').onclick=testEditorLevel;
loadCustomLevels();
renderEditor();

})();