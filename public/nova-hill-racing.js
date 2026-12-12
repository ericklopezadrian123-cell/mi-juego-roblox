(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d');
let W=0,H=0,dpr=1,screen='home',running=false,last=0,raf=0,gas=false,brake=false;
const key='novaHillRacingSave',walletKey='novaBloxRotbuxBridge';
const vehicles=[
{id:'starter',name:'Todoterreno Nova',emoji:'🚙',price:0,mass:1,torque:1,grip:1},
{id:'rally',name:'Rally Sprint',emoji:'🏎️',price:900,mass:.86,torque:1.28,grip:1.1},
{id:'monster',name:'Monster Trail',emoji:'🚚',price:1800,mass:1.35,torque:1.5,grip:.92},
{id:'moto',name:'Moto Cross',emoji:'🏍️',price:1350,mass:.62,torque:1.18,grip:.88},
{id:'sport',name:'Nova GT',emoji:'🚗',price:2600,mass:.8,torque:1.65,grip:1.25},
{id:'tractor',name:'Tractor Campo',emoji:'🚜',price:2100,mass:1.6,torque:1.18,grip:1.4},
{id:'superdiesel',name:'Diesel Montañero',emoji:'🚐',price:3200,mass:1.25,torque:1.42,grip:1.18},
{id:'formula',name:'Nova Fórmula',emoji:'🏎️',price:4200,mass:.72,torque:1.8,grip:1.42},
{id:'scooter',name:'Moto Ligera',emoji:'🛵',price:1700,mass:.55,torque:1.05,grip:.9},
{id:'tank',name:'Oruga Pesada',emoji:'🚜',price:5200,mass:1.85,torque:1.62,grip:1.5},
{id:'snowmobile',name:'Moto Nieve',emoji:'🛷',price:3900,mass:.82,torque:1.3,grip:1.3},
{id:'van',name:'Furgón Nova',emoji:'🚐',price:2900,mass:1.15,torque:1.12,grip:1.08}
];
const maps=[
{id:'green',name:'Praderas',sky:'#8ed7ef',ground:'#6ca94a',accent:'#d9c57b'},
{id:'desert',name:'Desierto',sky:'#f4c78b',ground:'#bd7a3d',accent:'#f4d58b'},
{id:'snow',name:'Nieve',sky:'#b9e7fa',ground:'#dcecf1',accent:'#80b6d0'},
{id:'volcano',name:'Volcán',sky:'#4b3441',ground:'#554044',accent:'#f27b36'},
{id:'forest',name:'Bosque',sky:'#9bc9b1',ground:'#456b3b',accent:'#a5c98b'},
{id:'canyon',name:'Gran Cañón',sky:'#f2ad77',ground:'#a85b43',accent:'#e8b36d'},
{id:'moon',name:'Luna Nova',sky:'#18213d',ground:'#777b8b',accent:'#c6d0e8'},
{id:'coast',name:'Costa',sky:'#76d4e9',ground:'#d1b875',accent:'#4bb5b1'}
];
let save={rotbux:0,coins:0,owned:['starter'],car:'starter',upgrades:{starter:{engine:0,tires:0,susp:0}},passes:{vip:false,premium:false},best:0,map:'green',daily:0,customTrack:{length:8000,hill:55},dailyKey:'',dailyClaimed:false,weeklyKey:'',weeklyDistance:0,weeklyClaimed:false,
cosmetics:{paint:'#398c59',tire:'classic',suit:'#2b73b9',helmet:'#f4d35e',ownedPaints:['#398c59'],ownedTires:['classic'],ownedSuits:['#2b73b9'],ownedHelmets:['#f4d35e']},
tuning:{magnet:0,airControl:0,coinBoost:0,shock:0}};
try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old)save={...save,...old,upgrades:old.upgrades||save.upgrades,passes:old.passes||save.passes,cosmetics:{...save.cosmetics,...(old.cosmetics||{})},tuning:{...save.tuning,...(old.tuning||{})}};}catch(e){}
save.customTrack=save.customTrack||{length:8000,hill:55};
save.cosmetics=save.cosmetics||{paint:'#398c59',tire:'classic',suit:'#2b73b9',helmet:'#f4d35e',ownedPaints:['#398c59'],ownedTires:['classic'],ownedSuits:['#2b73b9'],ownedHelmets:['#f4d35e']};
save.tuning={magnet:0,airControl:0,coinBoost:0,shock:0,...(save.tuning||{})};
const bridgeRaw=localStorage.getItem(walletKey),bridge=Number(bridgeRaw);if(bridgeRaw!==null&&Number.isFinite(bridge)&&bridge>=0)save.rotbux=bridge;
function persist(){localStorage.setItem(key,JSON.stringify(save));localStorage.setItem(walletKey,String(save.rotbux));}
let carX=80,carY=0,vx=0,vy=0,angle=0,angular=0,camera=0,dist=0,runCoins=0,runRotbux=0,worldTime=0,flipReward=0,cupMode=false,customRun=false,terrain=[],coinItems=[],map=maps[0],wheels=[],rivals=[];
function dayKey(){return new Date().toISOString().slice(0,10)}
function weekKey(){const d=new Date();const first=new Date(Date.UTC(d.getUTCFullYear(),0,1));return d.getUTCFullYear()+'-W'+Math.ceil((((d-first)/86400000)+first.getUTCDay()+1)/7)}
function resetChallenges(){if(save.dailyKey!==dayKey()){save.dailyKey=dayKey();save.dailyClaimed=false;}if(save.weeklyKey!==weekKey()){save.weeklyKey=weekKey();save.weeklyDistance=0;save.weeklyClaimed=false;}}
resetChallenges();
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}addEventListener('resize',resize);resize();
function show(name){['home','garageScreen','shopScreen','mapScreen','customizationScreen','editorScreen','resultScreen'].forEach(id=>$(id).classList.toggle('hidden',id!==name));screen=name;$('controls').style.display=name==='race'?'flex':'none';}
function notify(t){const el=$('toast');el.textContent=t;el.style.display='block';clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.style.display='none',1900);}
function selected(){return vehicles.find(v=>v.id===save.car)||vehicles[0];}
function upgrade(){return save.upgrades[save.car]||(save.upgrades[save.car]={engine:0,tires:0,susp:0});}
function priceUpgrade(k){return 180+upgrade()[k]*190;}
function refresh(){resetChallenges();const balance='💎 '+save.rotbux.toLocaleString('en-US')+' Rotbux';$('balance').textContent=balance;$('walletHome').textContent=balance;$('coinsHud').textContent='🪙 '+save.coins.toLocaleString('en-US');$('bestHome').textContent='🏆 Récord: '+save.best+' m';$('carHome').textContent=selected().emoji+' '+selected().name;$('passStatus').textContent='Pases: '+(save.passes.vip?'👑 VIP ':'')+(save.passes.premium?'⭐ PREMIUM':'')||'Pases: ninguno';$('upgradeInfo').textContent='Motor '+upgrade().engine+'/10 · Neumáticos '+upgrade().tires+'/10 · Suspensión '+upgrade().susp+'/10';const daily=$('dailyText');if(daily)daily.textContent=save.dailyClaimed?'¡Completado hoy! Vuelve mañana.':'Alcanza 1,500 m en una aventura · +5 Rotbux';const weekly=$('weeklyText');if(weekly)weekly.textContent=save.weeklyClaimed?'¡Evento semanal completado!':Math.min(10000,save.weeklyDistance)+' / 10,000 m · premio 20 Rotbux';}
function vehicleArt(v){
 const shapes={
 starter:{body:'M25 66 L36 39 Q41 29 58 28 L112 28 Q126 29 139 48 L151 55 L151 72 L22 72Z',glass:'M52 34 L83 34 L83 53 L43 53Z M91 34 L111 35 L130 53 L91 53Z',wheels:[48,128],r:17},
 rally:{body:'M22 67 L36 49 L53 43 L66 27 L119 27 L139 46 L158 54 L158 70 L20 70Z',glass:'M68 32 L91 32 L91 47 L56 47Z M99 32 L116 33 L132 49 L99 47Z',wheels:[48,132],r:15},
 monster:{body:'M20 60 L34 42 L55 37 L69 24 L118 24 L142 43 L163 48 L166 68 L18 68Z',glass:'M70 29 L91 29 L91 45 L58 45Z M100 29 L117 30 L138 47 L100 45Z',wheels:[45,137],r:23},
 moto:{body:'M38 58 L58 47 L79 43 L101 49 L123 57 L112 64 L52 64Z',glass:'M74 39 L91 39 L99 47 L72 47Z',wheels:[48,116],r:13},
 sport:{body:'M20 67 L39 49 L66 43 L82 31 L119 33 L139 49 L157 56 L157 70 L19 70Z',glass:'M84 36 L111 37 L132 52 L77 51Z',wheels:[47,133],r:14},
 tractor:{body:'M20 60 L44 60 L51 32 L83 32 L88 59 L128 59 L142 45 L153 46 L158 70 L20 70Z',glass:'M57 37 L78 37 L78 55 L53 55Z',wheels:[47,132],r:22},
 superdiesel:{body:'M20 36 Q20 28 31 28 L119 28 Q137 28 146 46 L158 54 L158 70 L20 70Z',glass:'M35 34 L76 34 L76 53 L35 53Z M85 34 L116 34 L134 52 L85 52Z',wheels:[45,133],r:17},
 formula:{body:'M12 60 L40 52 L56 43 L73 42 L83 32 L111 32 L123 43 L145 50 L171 55 L171 63 L12 63Z',glass:'M84 35 L108 35 L117 46 L77 46Z',wheels:[48,137],r:12},
 scooter:{body:'M42 56 L58 53 L75 42 L94 42 L111 53 L122 57 L116 63 L49 63Z',glass:'M79 38 L90 38 L98 46 L77 46Z',wheels:[48,112],r:12},
 tank:{body:'M19 48 L147 48 L160 62 L157 70 L18 70Z',glass:'M55 36 L115 36 L129 48 L48 48Z',wheels:[40,138],r:17},
 snowmobile:{body:'M30 56 L52 43 L88 40 L122 50 L141 59 L130 64 L39 64Z',glass:'M75 35 L98 35 L108 46 L70 46Z',wheels:[53,117],r:12},
 van:{body:'M20 33 Q20 27 30 27 L119 27 Q135 27 144 46 L158 54 L158 70 L20 70Z',glass:'M34 33 L74 33 L74 52 L34 52Z M83 33 L115 33 L133 52 L83 52Z',wheels:[46,132],r:16}
 };
 const s=shapes[v.id]||shapes.starter,paint=v.id==='starter'?'#398c59':(v.previewColor||'#e65b3e');
 const wheels=s.wheels.map(x=>'<circle cx="'+x+'" cy="70" r="'+s.r+'" fill="#182326" stroke="#52635d" stroke-width="3"/><circle cx="'+x+'" cy="70" r="'+Math.max(5,s.r*.42)+'" fill="#c7d3cd" stroke="#52635d" stroke-width="2"/>').join('');
 return '<svg class="vehicle-art" viewBox="0 0 190 105" role="img" aria-label="Ilustración de '+v.name+'"><defs><linearGradient id="body-'+v.id+'" x2="0" y2="1"><stop stop-color="'+paint+'"/><stop offset="1" stop-color="#172d2a"/></linearGradient></defs><rect width="190" height="105" rx="10" fill="#a9d9e7"/><circle cx="158" cy="20" r="10" fill="#fff1a6"/><path d="M0 81 Q45 63 88 78 T190 72 V105 H0Z" fill="#719a4c"/><path d="M0 90 Q60 74 112 89 T190 83 V105 H0Z" fill="#47713d"/>'+wheels+'<path d="'+s.body+'" fill="url(#body-'+v.id+')" stroke="#172b2a" stroke-width="3" stroke-linejoin="round"/><path d="'+s.glass+'" fill="#aee8f3" stroke="#25474c" stroke-width="3"/><path d="M25 58 L15 58 L12 64 L24 66Z" fill="#fff2ad"/><path d="M145 55 L156 58 L156 64 L145 63Z" fill="#ffe08a"/><path d="M34 73 L145 73" stroke="#f4d66a" stroke-width="3" stroke-linecap="round"/></svg>';
}
function drawGarage(){
 const el=$('garageList');el.innerHTML='';
 const chosen=selected(),up=upgrade(),hero=document.createElement('div');hero.className='tile';hero.style.cssText='grid-column:1/-1;text-align:center;padding:14px;background:linear-gradient(145deg,#244b3c,#102a31)';
 hero.innerHTML=vehicleArt(chosen)+'<strong style="font-size:1.2rem">'+chosen.name+'</strong><small>VEHÍCULO ACTUAL · Motor '+Math.round(chosen.torque*100)+' · Agarre '+Math.round(chosen.grip*100)+' · Peso '+chosen.mass.toFixed(2)+'</small><div class="vehicle-stats">Motor '+up.engine+'/10 · Neumáticos '+up.tires+'/10 · Suspensión '+up.susp+'/10</div>';
 const art=hero.querySelector('.vehicle-art');if(art)art.style.height='clamp(190px,38vw,270px)';
 el.appendChild(hero);
 vehicles.forEach(v=>{
  const owned=save.owned.includes(v.id),d=document.createElement('div');d.className='tile garage-card';
  d.innerHTML=vehicleArt(v)+'<div class="vehicle-row"><div><div class="vehicle-name">'+v.emoji+' '+v.name+'</div><small>'+(owned?(save.car===v.id?'✓ SELECCIONADO':'EN TU GARAJE'):'🔒 '+v.price.toLocaleString('en-US')+' Rotbux')+'</small><div class="vehicle-stats">Potencia '+Math.round(v.torque*100)+' · Tracción '+Math.round(v.grip*100)+' · Masa '+v.mass.toFixed(2)+'</div></div><button>'+(owned?'ELEGIR':'COMPRAR')+'</button></div>';
  const art=d.querySelector('.vehicle-art');if(art)art.style.height='clamp(145px,24vw,190px)';
  d.querySelector('button').onclick=()=>{if(owned){save.car=v.id;refresh();drawGarage();}else buyCar(v);};el.appendChild(d);
 });refresh();
}
function buyCar(v){if(save.owned.includes(v.id))return;if(save.rotbux<v.price){notify('Te faltan Rotbux.');return;}save.rotbux-=v.price;save.owned.push(v.id);save.car=v.id;save.upgrades[v.id]={engine:0,tires:0,susp:0};persist();drawGarage();drawShop();refresh();notify('¡Vehículo desbloqueado!');}
function drawShop(){const el=$('shopList');el.innerHTML='';vehicles.filter(v=>v.price>0).forEach(v=>{const owned=save.owned.includes(v.id),d=document.createElement('div');d.className='tile';d.innerHTML=vehicleArt(v)+'<strong>'+v.emoji+' '+v.name+'</strong><small>Vista previa del vehículo · '+v.price.toLocaleString('en-US')+' Rotbux · Potencia '+Math.round(v.torque*100)+' · Tracción '+Math.round(v.grip*100)+'</small><button>'+(owned?'YA EN TU GARAJE':'COMPRAR')+'</button>';const art=d.querySelector('.vehicle-art');if(art)art.style.height='clamp(155px,26vw,205px)';d.querySelector('button').disabled=owned;d.querySelector('button').onclick=()=>buyCar(v);el.appendChild(d);});
[{id:'vip',name:'👑 Pase VIP',price:1200,desc:'Insignia VIP, recompensa de monedas +20% y vehículo dorado.'},{id:'premium',name:'⭐ Nova Premium',price:2200,desc:'Recompensas +35%, color especial y acceso a desafíos Premium.'}].forEach(p=>{const d=document.createElement('div');d.className='tile';d.innerHTML='<strong>'+p.name+'</strong><small>'+p.desc+'</small><small>'+p.price.toLocaleString('en-US')+' Rotbux · Permanente</small><button>'+(save.passes[p.id]?'ACTIVADO':'COMPRAR')+'</button>';d.querySelector('button').disabled=save.passes[p.id];d.querySelector('button').onclick=()=>{if(save.rotbux<p.price){notify('No tienes suficientes Rotbux.');return;}save.rotbux-=p.price;save.passes[p.id]=true;persist();drawShop();refresh();notify('¡Pase '+p.id.toUpperCase()+' activado!');};el.appendChild(d);});}
function drawMaps(){const el=$('mapList');el.innerHTML='';maps.forEach(m=>{const d=document.createElement('div');d.className='tile';d.innerHTML='<strong>🗺️ '+m.name+'</strong><small>'+(save.map===m.id?'Mapa seleccionado':'Terreno: '+(m.id==='moon'?'gravedad ligera':m.id==='snow'?'superficie resbaladiza':m.id==='canyon'?'colinas rocosas':'colinas variables'))+'</small><button>'+(save.map===m.id?'SELECCIONADO':'ELEGIR')+'</button>';d.querySelector('button').onclick=()=>{save.map=m.id;persist();drawMaps();};el.appendChild(d);});}
const paintOptions=[{v:'#398c59',n:'Verde Nova',p:0},{v:'#e84b3c',n:'Rojo Turbo',p:180},{v:'#2689d8',n:'Azul Cielo',p:180},{v:'#f2c94c',n:'Amarillo Rally',p:220},{v:'#a855f7',n:'Violeta Neón',p:300},{v:'#f3f4f6',n:'Blanco Perla',p:260},{v:'#20242b',n:'Negro Mate',p:260},{v:'#e879b7',n:'Rosa Pop',p:300}];
const tireOptions=[{v:'classic',n:'Clásicas',p:0},{v:'mud',n:'Todoterreno',p:220},{v:'sport',n:'Deportivas',p:280},{v:'snow',n:'Nieve',p:240},{v:'neon',n:'Neón',p:350}];
const suitOptions=[{v:'#2b73b9',n:'Piloto Nova',p:0},{v:'#d64b3c',n:'Mono Rojo',p:180},{v:'#e7b93d',n:'Mono Dorado',p:300},{v:'#7d55b8',n:'Mono Violeta',p:250},{v:'#e8e8e8',n:'Mono Blanco',p:220}];
const helmetOptions=[{v:'#f4d35e',n:'Casco Clásico',p:0},{v:'#e84b3c',n:'Casco Rojo',p:140},{v:'#41b6a6',n:'Casco Turquesa',p:180},{v:'#242936',n:'Casco Grafito',p:200}];
function buyCosmetic(kind,value,price){const ownedKey='owned'+kind[0].toUpperCase()+kind.slice(1)+'s';if(save.cosmetics[ownedKey].includes(value)){save.cosmetics[kind]=value;persist();drawCustomization();return;}if(save.rotbux<price){notify('Te faltan Rotbux.');return;}save.rotbux-=price;save.cosmetics[ownedKey].push(value);save.cosmetics[kind]=value;persist();drawCustomization();refresh();notify('¡Personalización desbloqueada!');}
function drawCustomization(){const el=$('customList');if(!el)return;el.innerHTML='';const groups=[['paint','Pintura del vehículo',paintOptions],['tire','Diseño de llantas',tireOptions],['suit','Traje del piloto',suitOptions],['helmet','Casco del piloto',helmetOptions]];groups.forEach(([kind,title,opts])=>{const box=document.createElement('div');box.className='tile';box.innerHTML='<strong>'+title+'</strong>';opts.forEach(o=>{const owned=save.cosmetics['owned'+kind[0].toUpperCase()+kind.slice(1)+'s'].includes(o.v),active=save.cosmetics[kind]===o.v,b=document.createElement('button');b.className=active?'gold':'alt';b.style.margin='5px 4px';b.style.width='auto';b.textContent=(active?'✓ ':'')+o.n+(owned?'':' · '+o.p+' R');b.onclick=()=>buyCosmetic(kind,o.v,o.p);box.appendChild(b);});el.appendChild(box);});
const tune=document.createElement('div');tune.className='tile';tune.innerHTML='<strong>🧰 Piezas de ajuste</strong><small>Instala piezas para cambiar el comportamiento del vehículo. Se pagan con monedas.</small>';const parts=[['magnet','Imán de monedas','Atrae monedas cercanas'],['airControl','Control aéreo','Mejor control al estar en el aire'],['coinBoost','Bonus de monedas','Más monedas por recogida'],['shock','Amortiguadores','Absorbe mejor los baches']];parts.forEach(([id,name,desc])=>{const level=save.tuning[id],b=document.createElement('button');b.className='alt';b.style.margin='5px';b.textContent=name+' '+level+'/5 · '+(level>=5?'MAX':(350+level*240)+' 🪙');b.onclick=()=>{const price=350+level*240;if(level>=5){notify('Pieza al máximo.');return;}if(save.coins<price){notify('Necesitas '+price+' monedas.');return;}save.coins-=price;save.tuning[id]++;persist();drawCustomization();refresh();notify('¡Pieza instalada!');};tune.appendChild(b);const p=document.createElement('small');p.textContent=desc;tune.appendChild(p);});el.appendChild(tune);
const driver=document.createElement('div');driver.className='tile';let avatar={name:'Piloto Nova',body:'classic',colors:{torso:save.cosmetics.suit}};try{const a=JSON.parse(localStorage.getItem('novaCraftAvatar')||'null');if(a)avatar={...avatar,name:a.name||avatar.name,body:a.body||avatar.body,colors:a.colores||avatar.colors};}catch(e){}driver.innerHTML='<strong>🧑‍🚀 Conductor de Nova Blox</strong><small>Personaje: '+String(avatar.name).replace(/[<>&]/g,'')+' · Cuerpo: '+String(avatar.body).replace(/[<>&]/g,'')+'</small><small>El traje y casco elegidos se muestran en el vehículo durante la carrera.</small>';el.appendChild(driver);
}
function groundAt(x){const amp=customRun?Number(save.customTrack.hill)||55:55;const style=map.id;const rough=style==='moon'?1.55:style==='canyon'?1.28:style==='snow'?.78:1;const a=(Math.sin(x*.006)*amp+Math.sin(x*.014+1.4)*amp*.4+Math.sin(x*.0023)*amp*1.4+Math.sin(x*.027)*amp*.12)*rough;return H*.72-a;}
function makeCoins(){coinItems=[];const limit=customRun?Number(save.customTrack.length)||8000:26000;for(let x=360;x<limit;x+=250+Math.random()*160){coinItems.push({x,y:groundAt(x)-75-Math.random()*75,taken:false});}}
function start(cups=false,custom=false){customRun=custom;cupMode=cups;screen='race';running=true;gas=false;brake=false;$('top').style.display='flex';carX=80;carY=groundAt(carX)-42;vx=0;vy=0;angle=0;angular=0;camera=0;dist=0;runCoins=0;runRotbux=0;worldTime=0;flipReward=0;rivals=cups?[{x:70,speed:8.9,color:'#e95b45'},{x:70,speed:9.5,color:'#438ce0'},{x:70,speed:8.4,color:'#e9c34a'}]:[];map=maps.find(m=>m.id===save.map)||maps[0];makeCoins();$('controls').style.display='flex';['home','garageScreen','shopScreen','mapScreen','editorScreen','resultScreen'].forEach(id=>$(id).classList.add('hidden'));$('top').style.display='flex';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function endRun(){if(!running)return;running=false;cancelAnimationFrame(raf);resetChallenges();let reward=Math.floor(runCoins/35)+(save.passes.vip?1:0)+(save.passes.premium?1:0);let bonusText='';if(!cupMode&&!save.dailyClaimed&&dist>=1500){save.dailyClaimed=true;reward+=5;bonusText+=' · Desafío diario +5 Rotbux';}if(!cupMode){save.weeklyDistance=(save.weeklyDistance||0)+Math.floor(dist);if(!save.weeklyClaimed&&save.weeklyDistance>=10000){save.weeklyClaimed=true;reward+=20;bonusText+=' · Evento semanal +20 Rotbux';}}save.coins+=runCoins;save.rotbux+=reward;runRotbux=reward;save.best=Math.max(save.best,Math.floor(dist));persist();refresh();$('resultTitle').textContent=cupMode?'🏁 ¡COPA TERMINADA!':'🏞️ FIN DE AVENTURA';$('resultDistance').textContent=Math.floor(dist)+' m';$('resultCoins').textContent=runCoins+' monedas';$('resultRotbux').textContent='+'+reward+' Rotbux';$('resultMessage').textContent=(cupMode?'Terminaste tu carrera. Mejora el vehículo y vuelve a competir.':'¡Buen recorrido! Cada 35 monedas consigues 1 Rotbux de misión.')+bonusText;show('resultScreen');}
function loop(t){
 if(!running)return;
 const dt=Math.min(1.5,Math.max(.5,(t-last)/16.667||1));last=t;worldTime+=dt;
 const v=selected(),up=upgrade(),bike=['moto','scooter','snowmobile'].includes(v.id),heavy=['monster','tank','tractor'].includes(v.id);
 const wheelBase=bike?38:(heavy?70:58),wheelR=v.id==='monster'?22:(v.id==='tank'||v.id==='tractor'?19:(bike?12:15));
 const mass=v.mass*(1+up.susp*.018),inertia=Math.max(900,mass*wheelBase*wheelBase*.42);
 const surfaceGrip=map.id==='snow'?.62:map.id==='moon'?.82:map.id==='desert'?.91:1;
 const traction=Math.max(.3,v.grip*(1+up.tires*.075)*surfaceGrip),power=v.torque*(1+up.engine*.09),gravity=map.id==='moon'?.22:.48;
 const c=Math.cos(angle),sn=Math.sin(angle);
 const wheels=[-1,1].map(side=>{
  const lx=side*wheelBase*.5,wx=carX+c*lx-sn*3,wy=carY+sn*lx+c*3,floor=groundAt(wx),penetration=wy+wheelR-floor;
  const pointVelocity=vy+angular*lx,spring=Math.max(0,penetration)*.235,damping=pointVelocity*.19;
  return {side,lx,wx,penetration,normalForce:Math.max(0,Math.min(3.8,spring+damping))};
 });
 const front=wheels[1],rear=wheels[0],normalTotal=front.normalForce+rear.normalForce;
 const slope=Math.atan2(groundAt(carX+wheelBase*.5)-groundAt(carX-wheelBase*.5),wheelBase),onGround=normalTotal>.12;
 const slopeAcceleration=onGround?Math.sin(slope)*gravity*.72:0;
 let drive=gas&&onGround?(.055+power*.052)*traction*Math.max(.22,1-Math.abs(vx)/(bike?13.5:heavy?11:15)):0;
 if(brake)drive-=Math.sign(vx||1)*(.19+(onGround?.08:0));
 const resistance=(onGround?.012:.002)*Math.sign(vx),airDrag=.0018*vx*Math.abs(vx),gripForce=onGround?Math.min(Math.abs(vx)*.035,traction*.12):0;
 vx+=(drive-slopeAcceleration-resistance-airDrag-gripForce*Math.sign(vx))*dt;
 vx*=Math.pow(onGround?.997:.999,dt);
 const maxSpeed=(v.id==='formula'?17:v.id==='sport'?15.2:heavy?11.5:13.8)+up.engine*.2;
 vx=Math.max(-4.2,Math.min(maxSpeed,vx));carX+=vx*dt*2.05;dist=Math.max(0,carX/10);
 vy+=(gravity-normalTotal/mass)*dt;carY+=vy*dt;
 const suspensionTorque=(rear.normalForce-front.normalForce)*(wheelBase*.5),driveTorque=onGround?(gas?-vx*.0012:0):0;
 const airControl=!onGround?(gas?.0042:brake?-.0042:0)*(1+save.tuning.airControl*.14):0;
 angular+=(suspensionTorque/inertia*.8+driveTorque+airControl)*dt;angular*=Math.pow(onGround?.88:.993,dt);angle+=angular*dt;
 if(onGround&&Math.abs(slope-angle)<.018&&Math.abs(angular)<.002){angle+=(slope-angle)*.16;angular*=.72;}
 if(carY>H+200){endRun();return;}
 camera=Math.max(0,carX-W*.28);rivals.forEach(r=>r.x+=r.speed*dt*2.2);
 coinItems.forEach(c=>{const reach=48+save.tuning.magnet*22;if(!c.taken&&Math.hypot(c.x-carX,c.y-carY)<reach){c.taken=true;const got=10+save.tuning.coinBoost*3;runCoins+=got;notify('+'+got+' monedas');}});
 if(Math.abs(angle)>Math.PI*1.85&&Math.abs(vx)>1.2){flipReward+=dt;if(flipReward>35){runCoins+=25;flipReward=0;notify('¡Giro completo! +25 monedas');}}else if(Math.abs(angle)<Math.PI*.7)flipReward=0;
 if(carX>(customRun?Number(save.customTrack.length)*10:24000)||(cupMode&&(carX>6500||rivals.some(r=>r.x>6500)))){endRun();return;}
 $('coinsHud').textContent='🪙 '+(save.coins+runCoins);$('distanceHud').textContent='📍 '+Math.floor(dist)+' m';draw();raf=requestAnimationFrame(loop);
}
function draw(){ctx.clearRect(0,0,W,H);const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,map.sky);grad.addColorStop(1,'#e7f4d4');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // distant hills
 ctx.fillStyle=map.accent;ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(0,H*.69);for(let x=0;x<=W+20;x+=20)ctx.lineTo(x,H*.57+Math.sin((x+camera*.25)*.008)*30);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();ctx.globalAlpha=1;
 ctx.beginPath();ctx.moveTo(0,H);for(let sx=0;sx<=W+15;sx+=8)ctx.lineTo(sx,groundAt(sx+camera));ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=map.ground;ctx.fill();ctx.strokeStyle='#d9ef9a';ctx.lineWidth=5;ctx.stroke();
 coinItems.forEach(c=>{if(c.taken||c.x<camera-40||c.x>camera+W+40)return;ctx.save();ctx.translate(c.x-camera,c.y);ctx.fillStyle='#ffe36b';ctx.strokeStyle='#fff4ae';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#9b6a19';ctx.font='bold 15px Arial';ctx.textAlign='center';ctx.fillText('$',0,5);ctx.restore();});
 // vehicle with suspension wheels
 const v=selected(),x=carX-camera,y=carY,wheelBase=v.id==='moto'?35:54; if(cupMode)rivals.forEach((r,i)=>{const rx=r.x-camera;if(rx>-90&&rx<W+90){ctx.save();ctx.translate(rx,groundAt(r.x)-22);ctx.fillStyle=r.color;ctx.fillRect(-26,-22,52,18);ctx.fillStyle='#1b2524';[-18,18].forEach(wx=>{ctx.beginPath();ctx.arc(wx,2,11,0,Math.PI*2);ctx.fill();});ctx.restore();}});ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 const bodyColor=save.passes.vip?'#f5d66d':save.cosmetics.paint, wheelR=v.id==='monster'?22:v.id==='tank'?19:(v.id==='moto'||v.id==='scooter'||v.id==='snowmobile'?12:15);
 const base=v.id==='moto'||v.id==='scooter'||v.id==='snowmobile'?38:v.id==='monster'||v.id==='tank'?70:58;
 ctx.fillStyle='#172326';ctx.strokeStyle='#0c1718';ctx.lineWidth=3;
 if(v.id==='moto'){
   ctx.fillStyle='#252d31';ctx.beginPath();ctx.moveTo(-base*.55,-5);ctx.lineTo(-base*.3,-17);ctx.lineTo(base*.12,-21);ctx.lineTo(base*.52,-7);ctx.lineTo(base*.38,0);ctx.lineTo(-base*.45,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='#dce8e9';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-5,-18);ctx.lineTo(8,-32);ctx.lineTo(19,-30);ctx.stroke();
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-9,-19);ctx.lineTo(8,-25);ctx.lineTo(20,-17);ctx.lineTo(3,-12);ctx.closePath();ctx.fill();
 } else if(v.id==='scooter'){
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-base*.45,-5);ctx.lineTo(-base*.2,-10);ctx.lineTo(-2,-12);ctx.lineTo(7,-30);ctx.lineTo(14,-30);ctx.lineTo(9,-10);ctx.lineTo(base*.5,-5);ctx.lineTo(base*.42,0);ctx.lineTo(-base*.45,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='#dce8e9';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(8,-28);ctx.lineTo(16,-35);ctx.stroke();
 } else if(v.id==='snowmobile'){
   ctx.fillStyle='#26343b';ctx.beginPath();ctx.moveTo(-base*.6,1);ctx.lineTo(-base*.48,-5);ctx.lineTo(base*.48,-5);ctx.lineTo(base*.62,1);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-base*.55,-7);ctx.lineTo(-base*.25,-21);ctx.lineTo(base*.22,-22);ctx.lineTo(base*.55,-7);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.fillRect(-4,-19,17,8);ctx.strokeStyle='#dce8e9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(base*.45,-6);ctx.lineTo(base*.7,1);ctx.stroke();
 } else if(v.id==='tractor'){
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-39,-4);ctx.lineTo(-34,-21);ctx.lineTo(-12,-21);ctx.lineTo(-8,-43);ctx.lineTo(18,-43);ctx.lineTo(24,-22);ctx.lineTo(38,-13);ctx.lineTo(40,0);ctx.lineTo(-39,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.fillRect(-3,-38,17,14);ctx.strokeStyle='#e4e9df';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,-44);ctx.lineTo(21,-44);ctx.stroke();
 } else if(v.id==='tank'){
   ctx.fillStyle='#263c32';ctx.fillRect(-39,-9,78,16);ctx.fillStyle=bodyColor;ctx.fillRect(-33,-27,66,19);ctx.fillRect(-13,-37,31,12);ctx.strokeRect(-33,-27,66,19);ctx.fillStyle='#b4d3d0';ctx.fillRect(-7,-34,18,7);
 } else if(v.id==='monster'){
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-43,-7);ctx.lineTo(-36,-29);ctx.lineTo(-17,-38);ctx.lineTo(24,-38);ctx.lineTo(42,-17);ctx.lineTo(45,-5);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.fillRect(-11,-32,20,15);ctx.fillStyle='#f5d36b';ctx.fillRect(26,-15,12,5);
 } else if(v.id==='formula'){
   ctx.fillStyle='#222c31';ctx.fillRect(-45,-5,90,6);ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-45,-7);ctx.lineTo(-29,-15);ctx.lineTo(-15,-15);ctx.lineTo(-5,-28);ctx.lineTo(20,-28);ctx.lineTo(30,-15);ctx.lineTo(45,-8);ctx.lineTo(45,0);ctx.lineTo(-45,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.fillRect(-1,-25,16,10);ctx.fillStyle='#f3d56b';ctx.fillRect(-42,-8,12,3);
 } else if(v.id==='rally'){
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-39,-5);ctx.lineTo(-33,-24);ctx.lineTo(-19,-32);ctx.lineTo(15,-32);ctx.lineTo(29,-22);ctx.lineTo(40,-7);ctx.lineTo(40,0);ctx.lineTo(-39,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.beginPath();ctx.moveTo(-15,-28);ctx.lineTo(12,-28);ctx.lineTo(25,-13);ctx.lineTo(-20,-13);ctx.closePath();ctx.fill();ctx.fillStyle='#202a30';ctx.fillRect(-37,-34,13,4);ctx.fillRect(24,-34,13,4);
   ctx.fillStyle='#f4d66a';ctx.fillRect(-34,-8,9,3);ctx.fillRect(28,-8,8,3);
 } else if(v.id==='sport'){
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-43,-5);ctx.lineTo(-31,-17);ctx.lineTo(-14,-21);ctx.lineTo(2,-31);ctx.lineTo(25,-28);ctx.lineTo(38,-12);ctx.lineTo(46,-6);ctx.lineTo(46,0);ctx.lineTo(-43,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.beginPath();ctx.moveTo(1,-27);ctx.lineTo(23,-25);ctx.lineTo(34,-12);ctx.lineTo(-9,-12);ctx.closePath();ctx.fill();ctx.fillStyle='#f6df8a';ctx.fillRect(34,-8,9,3);
 } else if(v.id==='superdiesel'||v.id==='van'){
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-39,-5);ctx.lineTo(-39,-35);ctx.quadraticCurveTo(-39,-40,-31,-40);ctx.lineTo(20,-40);ctx.quadraticCurveTo(34,-40,39,-20);ctx.lineTo(44,-8);ctx.lineTo(44,0);ctx.lineTo(-39,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.fillRect(-31,-34,23,17);ctx.fillRect(-3,-34,24,17);ctx.fillStyle='#f5d36b';ctx.fillRect(34,-10,8,4);
   if(v.id==='van'){ctx.fillStyle='#e9f0e9';ctx.fillRect(-1,-6,23,3);}
 } else {
   ctx.fillStyle=bodyColor;ctx.beginPath();ctx.moveTo(-39,-5);ctx.lineTo(-34,-23);ctx.lineTo(-19,-33);ctx.lineTo(19,-33);ctx.lineTo(33,-21);ctx.lineTo(42,-7);ctx.lineTo(42,0);ctx.lineTo(-39,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#aee8f3';ctx.beginPath();ctx.moveTo(-14,-29);ctx.lineTo(13,-29);ctx.lineTo(26,-13);ctx.lineTo(-19,-13);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#273b39';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-22,-33);ctx.lineTo(-15,-43);ctx.lineTo(20,-43);ctx.lineTo(27,-31);ctx.stroke();
 } if(!['moto','scooter','snowmobile'].includes(v.id)){ctx.fillStyle=save.cosmetics.suit;ctx.fillRect(-2,-43,14,17);ctx.fillStyle=save.cosmetics.helmet;ctx.beginPath();ctx.arc(6,-46,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#243b42';ctx.fillRect(9,-48,6,3);}
 for(const wx of [-base/2,base/2]){ctx.beginPath();ctx.arc(wx,3,wheelR,0,Math.PI*2);ctx.fillStyle='#182326';ctx.fill();ctx.save();ctx.rotate(worldTime*vx*.07);ctx.beginPath();ctx.arc(wx,3,wheelR*.48,0,Math.PI*2);ctx.fillStyle=save.cosmetics.tire==='neon'?'#74f7ef':save.cosmetics.tire==='mud'?'#8b6746':save.cosmetics.tire==='snow'?'#d8f4ff':save.cosmetics.tire==='sport'?'#e4e7eb':'#c4d1bd';ctx.fill();ctx.strokeStyle='#52685c';ctx.lineWidth=2;ctx.stroke();ctx.restore();}
 ctx.restore();
 ctx.fillStyle='#fff';ctx.font='bold 14px Arial';ctx.fillText((cupMode?'COPA':'AVENTURA')+' · '+Math.floor(dist)+' m',16,Math.max(95,H*.16));
}
function backHome(){running=false;cancelAnimationFrame(raf);$('controls').style.display='none';$('top').style.display='none';show('home');refresh();draw();}
function upgradePart(k){const p=priceUpgrade(k);if(upgrade()[k]>=10){notify('Mejora al máximo.');return;}if(save.coins<p){notify('Necesitas '+p+' monedas.');return;}save.coins-=p;upgrade()[k]++;persist();refresh();notify('¡Mejora instalada!');}
$('adventure').onclick=()=>start(false);$('cups').onclick=()=>start(true);$('garage').onclick=()=>{drawGarage();show('garageScreen')};$('shop').onclick=()=>{drawShop();show('shopScreen')};$('maps').onclick=()=>{drawMaps();show('mapScreen')};$('garageBack').onclick=backHome;$('shopBack').onclick=backHome;$('mapBack').onclick=backHome;$('resultHome').onclick=backHome;$('retry').onclick=()=>start(cupMode);
$('customize').onclick=()=>{drawCustomization();show('customizationScreen');};$('customBack').onclick=backHome;
$('upgradeEngine').onclick=()=>upgradePart('engine');$('upgradeTires').onclick=()=>upgradePart('tires');$('upgradeSusp').onclick=()=>upgradePart('susp');
$('daily').onclick=()=>{resetChallenges();notify(save.dailyClaimed?'Desafío diario completado.':'Alcanza 1,500 m en una aventura para ganar 5 Rotbux.');};$('weeklyInfo').onclick=()=>notify(save.weeklyClaimed?'Evento semanal completado.':('Llevas '+save.weeklyDistance+' de 10,000 m. Premio: 20 Rotbux.'));$('trackEditor').onclick=()=>{const t=save.customTrack||{length:8000,hill:55};$('trackLength').value=t.length;$('trackHill').value=t.hill;$('trackLengthLabel').textContent=t.length.toLocaleString('en-US')+' m';$('trackHillLabel').textContent=t.hill>80?'Difícil':t.hill>50?'Media':'Suave';show('editorScreen');};$('trackLength').oninput=()=>{$('trackLengthLabel').textContent=Number($('trackLength').value).toLocaleString('en-US')+' m';};$('trackHill').oninput=()=>{$('trackHillLabel').textContent=Number($('trackHill').value)>80?'Difícil':Number($('trackHill').value)>50?'Media':'Suave';};$('saveTrack').onclick=()=>{save.customTrack={length:Number($('trackLength').value),hill:Number($('trackHill').value)};persist();notify('¡Pista guardada!');};$('testTrack').onclick=()=>{save.customTrack={length:Number($('trackLength').value),hill:Number($('trackHill').value)};persist();start(false,true);};$('editorBack').onclick=backHome;$('returnHub').onclick=()=>{persist();location.href='/';};
function hold(el,on,off){
 el.style.touchAction='none';el.style.userSelect='none';el.style.webkitUserSelect='none';el.style.webkitTouchCallout='none';el.setAttribute('draggable','false');
 ['contextmenu','selectstart','dragstart','dblclick'].forEach(ev=>el.addEventListener(ev,e=>e.preventDefault()));
 el.addEventListener('pointerdown',e=>{e.preventDefault();if(el.setPointerCapture)el.setPointerCapture(e.pointerId);on();});
 ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(ev=>el.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault();off();}));
}
hold($('gas'),()=>gas=true,()=>gas=false);hold($('brake'),()=>brake=true,()=>brake=false);
addEventListener('keydown',e=>{if(e.code==='ArrowRight'||e.code==='KeyD')gas=true;if(e.code==='ArrowLeft'||e.code==='KeyA')brake=true;if(e.code==='Escape'&&running)endRun();});
addEventListener('keyup',e=>{if(e.code==='ArrowRight'||e.code==='KeyD')gas=false;if(e.code==='ArrowLeft'||e.code==='KeyA')brake=false;});
$('top').style.display='none';refresh();draw();
})();