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
{id:'tractor',name:'Tractor Campo',emoji:'🚜',price:2100,mass:1.6,torque:1.18,grip:1.4}
];
const maps=[{id:'green',name:'Praderas',sky:'#8ed7ef',ground:'#6ca94a',accent:'#d9c57b'},{id:'desert',name:'Desierto',sky:'#f4c78b',ground:'#bd7a3d',accent:'#f4d58b'},{id:'snow',name:'Nieve',sky:'#b9e7fa',ground:'#dcecf1',accent:'#80b6d0'},{id:'volcano',name:'Volcán',sky:'#4b3441',ground:'#554044',accent:'#f27b36'}];
let save={rotbux:0,coins:0,owned:['starter'],car:'starter',upgrades:{starter:{engine:0,tires:0,susp:0}},passes:{vip:false,premium:false},best:0,map:'green',daily:0};
try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old)save={...save,...old,upgrades:old.upgrades||save.upgrades,passes:old.passes||save.passes};}catch(e){}
const bridgeRaw=localStorage.getItem(walletKey),bridge=Number(bridgeRaw);if(bridgeRaw!==null&&Number.isFinite(bridge)&&bridge>=0)save.rotbux=bridge;
function persist(){localStorage.setItem(key,JSON.stringify(save));localStorage.setItem(walletKey,String(save.rotbux));}
let carX=80,carY=0,vx=0,vy=0,angle=0,angular=0,camera=0,dist=0,runCoins=0,runRotbux=0,worldTime=0,flipReward=0,cupMode=false,terrain=[],coinItems=[],map=maps[0],wheels=[],rivals=[];
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}addEventListener('resize',resize);resize();
function show(name){['home','garageScreen','shopScreen','mapScreen','resultScreen'].forEach(id=>$(id).classList.toggle('hidden',id!==name));screen=name;$('controls').style.display=name==='race'?'flex':'none';}
function notify(t){const el=$('toast');el.textContent=t;el.style.display='block';clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.style.display='none',1900);}
function selected(){return vehicles.find(v=>v.id===save.car)||vehicles[0];}
function upgrade(){return save.upgrades[save.car]||(save.upgrades[save.car]={engine:0,tires:0,susp:0});}
function priceUpgrade(k){return 180+upgrade()[k]*190;}
function refresh(){const balance='💎 '+save.rotbux.toLocaleString('en-US')+' Rotbux';$('balance').textContent=balance;$('walletHome').textContent=balance;$('coinsHud').textContent='🪙 '+save.coins.toLocaleString('en-US');$('bestHome').textContent='🏆 Récord: '+save.best+' m';$('carHome').textContent=selected().emoji+' '+selected().name;$('passStatus').textContent='Pases: '+(save.passes.vip?'👑 VIP ':'')+(save.passes.premium?'⭐ PREMIUM':'')||'Pases: ninguno';$('upgradeInfo').textContent='Motor '+upgrade().engine+'/10 · Neumáticos '+upgrade().tires+'/10 · Suspensión '+upgrade().susp+'/10';}
function drawGarage(){const el=$('garageList');el.innerHTML='';vehicles.forEach(v=>{const owned=save.owned.includes(v.id),d=document.createElement('div');d.className='tile garage-card';d.innerHTML='<span class="emoji">'+v.emoji+'</span><div><strong>'+v.name+'</strong><small>'+(owned?(save.car===v.id?'Seleccionado':'Disponible'):'🔒 '+v.price+' Rotbux')+'</small></div><button>'+(owned?'ELEGIR':'COMPRAR')+'</button>';d.querySelector('button').onclick=()=>{if(owned){save.car=v.id;refresh();drawGarage();}else buyCar(v);};el.appendChild(d);});refresh();}
function buyCar(v){if(save.owned.includes(v.id))return;if(save.rotbux<v.price){notify('Te faltan Rotbux.');return;}save.rotbux-=v.price;save.owned.push(v.id);save.car=v.id;save.upgrades[v.id]={engine:0,tires:0,susp:0};persist();drawGarage();drawShop();refresh();notify('¡Vehículo desbloqueado!');}
function drawShop(){const el=$('shopList');el.innerHTML='';vehicles.filter(v=>v.price>0).forEach(v=>{const owned=save.owned.includes(v.id),d=document.createElement('div');d.className='tile';d.innerHTML='<strong>'+v.emoji+' '+v.name+'</strong><small>'+v.price.toLocaleString('en-US')+' Rotbux</small><button>'+(owned?'YA EN TU GARAJE':'COMPRAR')+'</button>';d.querySelector('button').disabled=owned;d.querySelector('button').onclick=()=>buyCar(v);el.appendChild(d);});
[{id:'vip',name:'👑 Pase VIP',price:1200,desc:'Insignia VIP, recompensa de monedas +20% y vehículo dorado.'},{id:'premium',name:'⭐ Nova Premium',price:2200,desc:'Recompensas +35%, color especial y acceso a desafíos Premium.'}].forEach(p=>{const d=document.createElement('div');d.className='tile';d.innerHTML='<strong>'+p.name+'</strong><small>'+p.desc+'</small><small>'+p.price.toLocaleString('en-US')+' Rotbux · Permanente</small><button>'+(save.passes[p.id]?'ACTIVADO':'COMPRAR')+'</button>';d.querySelector('button').disabled=save.passes[p.id];d.querySelector('button').onclick=()=>{if(save.rotbux<p.price){notify('No tienes suficientes Rotbux.');return;}save.rotbux-=p.price;save.passes[p.id]=true;persist();drawShop();refresh();notify('¡Pase '+p.id.toUpperCase()+' activado!');};el.appendChild(d);});}
function drawMaps(){const el=$('mapList');el.innerHTML='';maps.forEach(m=>{const d=document.createElement('div');d.className='tile';d.innerHTML='<strong>🗺️ '+m.name+'</strong><small>'+(save.map===m.id?'Mapa seleccionado':'Paisaje y terreno distinto')+'</small><button>'+(save.map===m.id?'SELECCIONADO':'ELEGIR')+'</button>';d.querySelector('button').onclick=()=>{save.map=m.id;persist();drawMaps();};el.appendChild(d);});}
function groundAt(x){const a=Math.sin(x*.006)*55+Math.sin(x*.014+1.4)*22+Math.sin(x*.0023)*78;return H*.72-a;}
function makeCoins(){coinItems=[];for(let x=360;x<26000;x+=250+Math.random()*160){coinItems.push({x,y:groundAt(x)-75-Math.random()*75,taken:false});}}
function start(cups=false){cupMode=cups;screen='race';running=true;gas=false;brake=false;$('top').style.display='flex';carX=80;carY=groundAt(carX)-42;vx=0;vy=0;angle=0;angular=0;camera=0;dist=0;runCoins=0;runRotbux=0;worldTime=0;flipReward=0;rivals=cups?[{x:70,speed:8.9,color:'#e95b45'},{x:70,speed:9.5,color:'#438ce0'},{x:70,speed:8.4,color:'#e9c34a'}]:[];map=maps.find(m=>m.id===save.map)||maps[0];makeCoins();$('controls').style.display='flex';['home','garageScreen','shopScreen','mapScreen','resultScreen'].forEach(id=>$(id).classList.add('hidden'));$('top').style.display='flex';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function endRun(){if(!running)return;running=false;cancelAnimationFrame(raf);const reward=Math.floor(runCoins/35)+(save.passes.vip?1:0)+(save.passes.premium?1:0);save.coins+=runCoins;save.rotbux+=reward;runRotbux=reward;save.best=Math.max(save.best,Math.floor(dist));persist();refresh();$('resultTitle').textContent=cupMode?'🏁 ¡COPA TERMINADA!':'🏞️ FIN DE AVENTURA';$('resultDistance').textContent=Math.floor(dist)+' m';$('resultCoins').textContent=runCoins+' monedas';$('resultRotbux').textContent='+'+reward+' Rotbux';$('resultMessage').textContent=cupMode?'Terminaste tu carrera. Mejora el vehículo y vuelve a competir.':'¡Buen recorrido! Cada 35 monedas consigues 1 Rotbux de misión.';show('resultScreen');}
function loop(t){if(!running)return;const dt=Math.min(2,(t-last)/16.67||1);last=t;worldTime+=dt;const v=selected(),up=upgrade(),power=(1+up.engine*.12)*v.torque;
 if(gas)vx+=.105*power*dt;if(brake)vx-=.16*dt;vx*=Math.pow(.992,dt);vx=Math.max(-2.8,Math.min(12.5,vx));carX+=vx*dt*2.2;dist=Math.max(0,carX/10);
 const g=groundAt(carX),wheelBase=v.id==='moto'?35:54,frontY=groundAt(carX+wheelBase/2),backY=groundAt(carX-wheelBase/2),targetY=(frontY+backY)/2-20-(up.susp*1.5);
 vy+=(.38*v.mass)*dt;carY+=vy*dt;
 if(carY>=targetY){carY=targetY;vy=0;const slope=Math.atan2(frontY-backY,wheelBase);angular+=(slope-angle)*.14*dt;angular*=Math.pow(.84,dt);angle+=angular*dt;if(Math.abs(slope-angle)<.06)angle=slope;}
 else {angular+=(gas?.0015:-.001)*dt;angle+=angular*dt;}
 if(carY>H+200){endRun();return;}
 camera=Math.max(0,carX-W*.28);rivals.forEach(r=>r.x+=r.speed*dt*2.2);
 coinItems.forEach(c=>{if(!c.taken&&Math.hypot(c.x-carX,c.y-carY)<55){c.taken=true;runCoins+=10;notify('+10 monedas');}});
 if(Math.abs(angle)>Math.PI*1.85&&Math.abs(vx)>1.2){flipReward+=dt;if(flipReward>35){runCoins+=25;flipReward=0;notify('¡Giro completo! +25 monedas');}}else if(Math.abs(angle)<Math.PI*.7)flipReward=0;
 if(carX>24000|| (cupMode&&(carX>6500||rivals.some(r=>r.x>6500)))){endRun();return;}
 $('coinsHud').textContent='🪙 '+(save.coins+runCoins);$('distanceHud').textContent='📍 '+Math.floor(dist)+' m';
 draw();raf=requestAnimationFrame(loop);
}
function draw(){ctx.clearRect(0,0,W,H);const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,map.sky);grad.addColorStop(1,'#e7f4d4');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // distant hills
 ctx.fillStyle=map.accent;ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(0,H*.69);for(let x=0;x<=W+20;x+=20)ctx.lineTo(x,H*.57+Math.sin((x+camera*.25)*.008)*30);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();ctx.globalAlpha=1;
 ctx.beginPath();ctx.moveTo(0,H);for(let sx=0;sx<=W+15;sx+=8)ctx.lineTo(sx,groundAt(sx+camera));ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=map.ground;ctx.fill();ctx.strokeStyle='#d9ef9a';ctx.lineWidth=5;ctx.stroke();
 coinItems.forEach(c=>{if(c.taken||c.x<camera-40||c.x>camera+W+40)return;ctx.save();ctx.translate(c.x-camera,c.y);ctx.fillStyle='#ffe36b';ctx.strokeStyle='#fff4ae';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#9b6a19';ctx.font='bold 15px Arial';ctx.textAlign='center';ctx.fillText('$',0,5);ctx.restore();});
 // vehicle with suspension wheels
 const v=selected(),x=carX-camera,y=carY,wheelBase=v.id==='moto'?35:54; if(cupMode)rivals.forEach((r,i)=>{const rx=r.x-camera;if(rx>-90&&rx<W+90){ctx.save();ctx.translate(rx,groundAt(r.x)-22);ctx.fillStyle=r.color;ctx.fillRect(-26,-22,52,18);ctx.fillStyle='#1b2524';[-18,18].forEach(wx=>{ctx.beginPath();ctx.arc(wx,2,11,0,Math.PI*2);ctx.fill();});ctx.restore();}});ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.fillStyle='#182a28';ctx.fillRect(-35,-12,70,24);ctx.fillStyle=save.passes.vip?'#f5d66d':(v.id==='monster'?'#e76f36':v.id==='rally'?'#e9f1f4':v.id==='sport'?'#48b7e8':'#398c59');ctx.fillRect(-31,-26,62,21);ctx.fillStyle='#bceaff';ctx.fillRect(-13,-23,20,12);ctx.fillStyle='#233b37';ctx.fillRect(12,-22,12,10);ctx.fillStyle='#f7f1cf';ctx.fillRect(27,-20,6,6);
 for(const wx of [-wheelBase/2,wheelBase/2]){ctx.beginPath();ctx.arc(wx,5,15,0,Math.PI*2);ctx.fillStyle='#182326';ctx.fill();ctx.beginPath();ctx.arc(wx,5,7,0,Math.PI*2);ctx.fillStyle='#c4d1bd';ctx.fill();ctx.strokeStyle='#56685c';ctx.lineWidth=2;ctx.stroke();}
 ctx.restore();
 ctx.fillStyle='#fff';ctx.font='bold 14px Arial';ctx.fillText((cupMode?'COPA':'AVENTURA')+' · '+Math.floor(dist)+' m',16,Math.max(95,H*.16));
}
function backHome(){running=false;cancelAnimationFrame(raf);$('controls').style.display='none';$('top').style.display='none';show('home');refresh();draw();}
function upgradePart(k){const p=priceUpgrade(k);if(upgrade()[k]>=10){notify('Mejora al máximo.');return;}if(save.coins<p){notify('Necesitas '+p+' monedas.');return;}save.coins-=p;upgrade()[k]++;persist();refresh();notify('¡Mejora instalada!');}
$('adventure').onclick=()=>start(false);$('cups').onclick=()=>start(true);$('garage').onclick=()=>{drawGarage();show('garageScreen')};$('shop').onclick=()=>{drawShop();show('shopScreen')};$('maps').onclick=()=>{drawMaps();show('mapScreen')};$('garageBack').onclick=backHome;$('shopBack').onclick=backHome;$('mapBack').onclick=backHome;$('resultHome').onclick=backHome;$('retry').onclick=()=>start(cupMode);
$('upgradeEngine').onclick=()=>upgradePart('engine');$('upgradeTires').onclick=()=>upgradePart('tires');$('upgradeSusp').onclick=()=>upgradePart('susp');
$('daily').onclick=()=>notify('Reto: alcanza 1,500 m en una sola aventura.');$('returnHub').onclick=()=>{persist();location.href='/';};
function hold(el,on,off){el.addEventListener('pointerdown',e=>{e.preventDefault();on();});['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,off));}
hold($('gas'),()=>gas=true,()=>gas=false);hold($('brake'),()=>brake=true,()=>brake=false);
addEventListener('keydown',e=>{if(e.code==='ArrowRight'||e.code==='KeyD')gas=true;if(e.code==='ArrowLeft'||e.code==='KeyA')brake=true;if(e.code==='Escape'&&running)endRun();});addEventListener('keyup',e=>{if(e.code==='ArrowRight'||e.code==='KeyD')gas=false;if(e.code==='ArrowLeft'||e.code==='KeyA')brake=false;});
$('top').style.display='none';refresh();draw();
})();