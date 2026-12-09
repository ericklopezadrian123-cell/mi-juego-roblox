// Evento navideño de Nova Blox: reemplaza por completo el tema visual del antiguo evento 1x1x1x1.
(function () {
  'use strict';
  const vista = document.getElementById('gamesView');
  const menu = document.getElementById('hubMenu');
  if (!vista || !menu) return;

  const style = document.createElement('style');
  style.id = 'nova-christmas-event-style';
  style.textContent = `
    #evNavidad{position:relative;isolation:isolate;overflow:hidden;height:285px;margin:0 0 18px;border-radius:18px;
      color:#fff;background:linear-gradient(125deg,#071d35 0%,#123c5c 48%,#0b293d 100%);
      border:2px solid #d6efff;box-shadow:0 8px 30px rgba(5,30,55,.35),inset 0 0 55px rgba(120,200,255,.15)}
    #evNavidad *{box-sizing:border-box}
    #evNavidad canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
    #evNavidad:before{content:"";position:absolute;inset:0;z-index:0;opacity:.55;
      background:radial-gradient(circle at 12% 25%,#d8f4ff 0 2px,transparent 3px),radial-gradient(circle at 82% 20%,#fff 0 2px,transparent 3px),
      radial-gradient(circle at 70% 70%,#bdeaff 0 2px,transparent 3px),linear-gradient(180deg,transparent 55%,rgba(3,17,31,.5))}
    #evNavidad .ev-montanas{position:absolute;left:0;right:0;bottom:0;height:44%;z-index:1;
      background:linear-gradient(145deg,transparent 0 20%,#d9efff 20.3% 21%,#527b9a 21.3% 100%);
      clip-path:polygon(0 75%,14% 22%,25% 68%,43% 5%,60% 72%,77% 18%,100% 78%,100% 100%,0 100%);opacity:.65}
    #evNavidad .ev-arbol{position:absolute;bottom:22px;z-index:2;width:0;height:0;border-left:23px solid transparent;border-right:23px solid transparent;border-bottom:70px solid #0e694c;filter:drop-shadow(0 4px 3px #071c24)}
    #evNavidad .ev-arbol:before{content:"";position:absolute;left:-18px;top:22px;border-left:18px solid transparent;border-right:18px solid transparent;border-bottom:52px solid #16835b}
    #evNavidad .ev-arbol:after{content:"";position:absolute;left:-4px;top:65px;width:8px;height:15px;background:#75452f}
    #evNavidad .ev-regalo{position:absolute;z-index:2;width:30px;height:25px;border-radius:3px;background:#b51f36;box-shadow:inset 0 0 0 5px rgba(255,255,255,.12)}
    #evNavidad .ev-regalo:after{content:"";position:absolute;left:12px;top:0;width:6px;height:100%;background:#f6d36b}
    #evNavidad .ev-contenido{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 16px}
    #evNavidad .ev-etiqueta{font-size:.72rem;font-weight:900;letter-spacing:.19em;color:#102d43;background:#e9f7ff;border-radius:999px;padding:6px 13px;box-shadow:0 2px 12px #9bdcff}
    #evNavidad .ev-titulo{font-size:clamp(2rem,7vw,3.7rem);font-weight:1000;line-height:1.04;margin:9px 0 7px;color:#fff;text-shadow:0 3px 0 #9b1e34,0 7px 20px rgba(0,0,0,.45)}
    #evNavidad .ev-desc{max-width:560px;font-size:.9rem;font-weight:650;color:#f0f9ff;text-shadow:0 2px 4px #09253a}
    #evNavidad .ev-chips{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-top:12px}
    #evNavidad .ev-chips span{padding:5px 10px;border:1px solid rgba(255,255,255,.55);border-radius:999px;background:rgba(5,31,48,.65);font-size:.7rem;font-weight:850}
    #evNavidad .ev-luces{position:absolute;left:8%;right:8%;top:22px;height:2px;z-index:3;background:linear-gradient(90deg,#f6d36b,#e8f7ff,#d94a59,#f6d36b);box-shadow:0 0 10px #fff}
    #evNavidad .ev-luces:before{content:"";position:absolute;inset:-5px 0;background:radial-gradient(circle,#ffe69a 0 4px,transparent 5px) 0 0/42px 12px}
    @media(max-width:520px){#evNavidad{height:300px}#evNavidad .ev-desc{font-size:.82rem}}
    body.ev-navidad #hubMenu{background:#eaf4fb;color:#102d43}
    body.ev-navidad .topbar,body.ev-navidad .sidebar{background:#f8fcff;border-color:#b8d8eb;box-shadow:0 2px 12px rgba(24,75,105,.12)}
    body.ev-navidad .brand,body.ev-navidad .section-title,body.ev-navidad #hubMenu h2,body.ev-navidad #hubMenu h3,body.ev-navidad #hubMenu h4{color:#153c59;text-shadow:none}
    body.ev-navidad .nav-btn{color:#244b65}
    body.ev-navidad .nav-btn:hover,body.ev-navidad .nav-btn.active{background:#b51f36;color:#fff}
    body.ev-navidad .pill{background:#fff;border-color:#b8d8eb;color:#244b65}
    body.ev-navidad .pill.active{background:#176b50;border-color:#176b50;color:#fff}
    body.ev-navidad .game-card{border-color:#c6ddeb;box-shadow:0 4px 13px rgba(20,65,90,.12)}
    body.ev-navidad .play-game-btn{background:#176b50}
    body.ev-navidad #settingsPanel{background:#f8fcff;border-color:#c6ddeb}
    body.ev-navidad .setting-item{border-color:#d4e5ef}
    body.ev-navidad .robux-pill{background:#fff7df;border-color:#e6c56c;color:#8a5b13}
    #evFondoNavidad{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;display:none}
    body.ev-navidad #evFondoNavidad{display:block}
    #evFondoNavidad canvas{width:100%;height:100%;opacity:.65}
    body.ev-navidad #hubMenu>.topbar,body.ev-navidad #hubMenu>.sidebar,body.ev-navidad #hubMenu>.main-content{position:relative;z-index:1}
  `;
  document.head.appendChild(style);

  const hero = document.createElement('section');
  hero.id = 'evNavidad';
  hero.setAttribute('aria-label','Evento navideño de Nova Blox');
  hero.innerHTML = `
    <canvas aria-hidden="true"></canvas><div class="ev-montanas"></div><div class="ev-luces"></div>
    <div class="ev-contenido">
      <div class="ev-etiqueta">❄ EVENTO ESPECIAL DE TEMPORADA ❄</div>
      <div class="ev-titulo">¡NAVIDAD EN NOVA BLOX!</div>
      <div class="ev-desc">La temporada más mágica llegó. Disfruta el ambiente invernal, descubre sorpresas y celebra con toda la comunidad.</div>
      <div class="ev-chips"><span>🎄 Espíritu navideño</span><span>❄ Mundo invernal</span><span>🎁 Sorpresas especiales</span></div>
    </div>`;
  for (let i=0;i<9;i++){const t=document.createElement('i');t.className='ev-arbol';t.style.left=(2+i*12)+'%';t.style.transform='scale('+(0.55+(i%3)*0.2)+')';hero.appendChild(t);}
  for (let i=0;i<5;i++){const g=document.createElement('i');g.className='ev-regalo';g.style.left=(12+i*17)+'%';g.style.bottom=(12+(i%2)*12)+'px';g.style.background=i%2?'#176b50':'#b51f36';hero.appendChild(g);}
  vista.insertBefore(hero,vista.firstChild);

  const bg=document.createElement('div');bg.id='evFondoNavidad';bg.innerHTML='<canvas></canvas>';menu.prepend(bg);
  document.body.classList.add('ev-navidad');

  function snow(canvas, density){
    const ctx=canvas.getContext('2d');let w=0,h=0,flakes=[];
    function resize(){const r=canvas.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,1.5);w=Math.max(1,r.width);h=Math.max(1,r.height);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);flakes=Array.from({length:density},()=>({x:Math.random()*w,y:Math.random()*h,r:1+Math.random()*2.5,v:.5+Math.random()*1.3,dr:(Math.random()-.5)*.55}));}
    resize();const observer=new ResizeObserver(resize);observer.observe(canvas);
    let frame=0;
    function draw(){if(!canvas.isConnected){observer.disconnect();return;}if(!document.hidden&&canvas.getBoundingClientRect().width){ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(239,249,255,.88)';flakes.forEach(f=>{ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y+=f.v;f.x+=f.dr;if(f.y>h+4){f.y=-4;f.x=Math.random()*w;}if(f.x<0)f.x=w;if(f.x>w)f.x=0;});}frame=requestAnimationFrame(draw);}
    frame=requestAnimationFrame(draw);
  }
  snow(hero.querySelector('canvas'),75);
  snow(bg.querySelector('canvas'),100);
})();
