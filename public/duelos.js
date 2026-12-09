// Duelos: Sheriff vs Murderer · salas 1v1 a 5v5 y votación de mapas.
(function () {
  'use strict';
  const ID = 'duelos_sheriff';
  const GAME = {
    id: ID, title: 'Duelos: Sheriff vs Murderer', cat: 'PELEA', mode: 'arena',
    seed: 912, c1: '#0f172a', c2: '#7f1d1d', acc: '#fbbf24',
    sky: 0x93c5fd, ground: '#64748b', rating: '1 VS 1 · HASTA 5 VS 5',
    desc: 'Elige equipos, reúne jugadores y vota por el mapa antes de comenzar.',
    goal: 'Gana 3 rondas para llevarte la partida'
  };
  GAME.cover = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220"><defs><linearGradient id="g"><stop stop-color="#0f172a"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient></defs><rect width="400" height="220" fill="url(#g)"/><circle cx="105" cy="92" r="45" fill="#2563eb"/><circle cx="295" cy="92" r="45" fill="#dc2626"/><path d="M60 170h280" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/><text x="200" y="205" text-anchor="middle" font-size="22" font-weight="bold" fill="white">SHERIFF VS MURDERER</text></svg>');
  GAMES_CATALOG.unshift(GAME);

  let active = false, socket = null, role = null, selectedSize = 1, chosenMap = null;
  let actionReady = { gun: true, knife: true }, lobbyStarted = false;
  const css = document.createElement('style');
  css.textContent = `
    #duelPanel{position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:16;display:none;min-width:230px;max-width:92vw;padding:10px 16px;border:1px solid #ffffff55;border-radius:14px;background:#0f172add;color:#fff;text-align:center;font:800 14px/1.4 system-ui;pointer-events:none}
    #duelRole{font-size:18px;color:#fbbf24}#duelAction{display:none}\n    #duelTools{position:fixed;right:16px;bottom:calc(22px + env(safe-area-inset-bottom));z-index:10030;display:none;gap:12px;align-items:end}\n    .duel-tool{width:76px;height:72px;border:2px solid #ffffff88;border-radius:16px;background:linear-gradient(145deg,#334155,#0f172a);color:#fff;font:900 12px/1.25 system-ui;box-shadow:0 5px 18px #0008;touch-action:manipulation}\n    .duel-tool span{display:block;font-size:27px;margin-bottom:2px}.duel-tool:disabled{opacity:.55}\n    #duelGun{border-color:#60a5fa}#duelKnife{border-color:#fbbf24}
    /* Mantener accesibles el menú y el chat por encima del lobby/votación. */
    #robloxMenuBtn{position:fixed!important;top:12px!important;left:12px!important;z-index:10050!important;pointer-events:auto!important}
    #chatBox{position:fixed!important;z-index:10040!important;pointer-events:auto!important}
    #chatBox #messages{pointer-events:auto}
    #chatBox #chatForm,#chatBox #chatInput{pointer-events:auto}
    #duelLobby,#duelVoteScreen{position:fixed;inset:0;z-index:42;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.88);backdrop-filter:blur(8px);color:#fff;font-family:system-ui}
    .duel-card{width:min(560px,96vw);max-height:90vh;overflow:auto;background:#111827;border:1px solid #475569;border-radius:20px;padding:20px;box-shadow:0 18px 55px #0009}
    .duel-card h2{margin:0 0 6px;font-size:24px}.duel-muted{color:#cbd5e1;font-size:13px;margin:0 0 16px}
    .duel-sizes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin:14px 0}
    .duel-size,.duel-primary,.duel-map{border:1px solid #64748b;border-radius:11px;background:#1e293b;color:white;font-weight:800;padding:11px 5px;cursor:pointer}
    .duel-size.active{background:#1d4ed8;border-color:#93c5fd}.duel-primary{width:100%;background:#2563eb;border:0;padding:13px;margin-top:12px}
    .duel-primary:disabled{opacity:.4;cursor:not-allowed}.duel-player-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
    .duel-player{padding:10px;border-radius:10px;background:#1e293b;border:1px solid #475569;font-weight:700;overflow-wrap:anywhere}
    .duel-votes{font-size:12px;color:#cbd5e1;margin-top:8px}.duel-maps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .duel-map{padding:0;overflow:hidden;text-align:left}.duel-map img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover}.duel-map strong{display:block;padding:9px 8px 2px}.duel-map small{display:block;padding:0 8px 9px;color:#cbd5e1}
    .duel-map:disabled{opacity:.45}.duel-close{background:transparent;color:#cbd5e1;border:0;padding:8px;cursor:pointer}
    @media(max-width:460px){.duel-card{padding:15px}.duel-sizes{gap:4px}.duel-size{font-size:12px;padding:10px 2px}.duel-maps{grid-template-columns:1fr}.duel-map{display:grid;grid-template-columns:112px 1fr;align-items:center}.duel-map img{height:76px;aspect-ratio:auto}.duel-map strong,.duel-map small{grid-column:2}}
  `;
  document.head.appendChild(css);
  const panel = document.createElement('div');
  panel.id = 'duelPanel';
  panel.innerHTML = '<div id="duelRole">DUELOS</div><div id="duelInfo">Preparando partida...</div><div id="duelScore"></div>';
  document.body.appendChild(panel);
  const action = document.createElement('button');
  action.id = 'duelAction'; action.textContent = 'ACCIÓN';
  const toolsWrap=document.createElement('div'); toolsWrap.id='duelTools';
  toolsWrap.innerHTML='<button id="duelKnife" class="duel-tool"><span>🔪</span>CUCHILLO</button><button id="duelGun" class="duel-tool"><span>🔫</span>ARMA</button>';
  document.body.appendChild(toolsWrap);
  const knifeButton=toolsWrap.querySelector('#duelKnife'), gunButton=toolsWrap.querySelector('#duelGun');
  action.style.display='none';

  const lobby = document.createElement('div');
  lobby.id = 'duelLobby';
  lobby.innerHTML = `<div class="duel-card"><h2>⚔️ Duelos: Murderer vs Sheriff</h2><p class="duel-muted">Elige el tamaño de los equipos y reúne a los jugadores.</p><div class="duel-sizes" id="duelSizes"></div><div id="duelLobbyStatus" class="duel-muted">Selecciona una modalidad para jugar.</div><div id="duelPlayers" class="duel-player-list"></div><button id="duelJoinBtn" class="duel-primary">Jugar</button><button id="duelStartBtn" class="duel-primary" style="display:none">Comenzar</button><button id="duelLobbyClose" class="duel-close">Volver</button></div>`;
  document.body.appendChild(lobby);
  const voteScreen = document.createElement('div');
  voteScreen.id = 'duelVoteScreen';
  voteScreen.innerHTML = `<div class="duel-card"><h2>🗳️ Votación de mapas</h2><p class="duel-muted">Cada partida muestra 3 mapas aleatorios de un catálogo de 5. ¡El más votado será elegido!</p><div class="duel-maps" id="duelMapChoices"></div><div id="duelVoteStatus" class="duel-votes">Esperando votos...</div></div>`;
  document.body.appendChild(voteScreen);

  const sizeWrap = lobby.querySelector('#duelSizes');
  for (let n=1;n<=5;n++) {
    const b=document.createElement('button');
    b.className='duel-size'+(n===1?' active':''); b.textContent=n+' vs '+n;
    b.addEventListener('click',()=>{selectedSize=n;sizeWrap.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));});
    sizeWrap.appendChild(b);
  }
  function say(t) {
    document.getElementById('duelInfo').textContent=t;
    const hud=document.getElementById('hudMission'); if(hud) hud.textContent=t;
  }
  function scoreText(scores) {
    if(!scores) return '';
    return 'Sheriff '+(scores.sheriff||0)+' - '+(scores.murderer||0)+' Murderer';
  }
  function openLobby() {
    active=true; lobbyStarted=false; selectedSize=1; chosenMap=null;
    sizeWrap.querySelectorAll('button').forEach((x,i)=>x.classList.toggle('active',i===0));
    lobby.style.display='flex'; voteScreen.style.display='none'; panel.style.display='none'; action.style.display='none';
    lobby.querySelector('#duelJoinBtn').style.display='block';
    lobby.querySelector('#duelStartBtn').style.display='none';
    lobby.querySelector('#duelLobbyStatus').textContent='Selecciona 1 vs 1 hasta 5 vs 5 y pulsa Jugar.';
    lobby.querySelector('#duelPlayers').innerHTML='';
  }
  function renderLobby(data) {
    if(!active||!data) return;
    lobby.style.display='flex';
    lobby.querySelector('#duelJoinBtn').style.display='none';
    lobby.querySelector('#duelStartBtn').style.display=data.hostId===socket.id?'block':'none';
    const count=data.players.length;
    lobby.querySelector('#duelLobbyStatus').textContent='Modalidad '+data.teamSize+' vs '+data.teamSize+' · '+count+'/'+data.max+' jugadores';
    const list=lobby.querySelector('#duelPlayers'); list.innerHTML='';
    data.players.forEach((p,i)=>{
      const item=document.createElement('div'); item.className='duel-player';
      item.textContent=(i<data.teamSize?'🔵 ':'🔴 ')+p.name+(p.id===data.hostId?' 👑':'');
      list.appendChild(item);
    });
    if(count<data.max) {
      for(let i=count;i<data.max;i++){const slot=document.createElement('div');slot.className='duel-player';slot.style.opacity='.42';slot.textContent='Esperando jugador...';list.appendChild(slot);}
    }
    const start=lobby.querySelector('#duelStartBtn');
    start.disabled=count!==data.max;
    start.textContent=count===data.max?'Comenzar partida':'Esperando '+(data.max-count)+' jugador(es)';
  }
  function svgThumb(kind) {
    const art={
      forest:'<rect width="400" height="230" fill="#14532d"/><path d="M0 190L150 65l90 165H0M190 230L310 35l90 195" fill="#166534"/><path d="M0 165Q200 100 400 170" stroke="#d6b88a" stroke-width="24" fill="none"/><circle cx="65" cy="50" r="28" fill="#86efac"/><circle cx="340" cy="65" r="34" fill="#4ade80"/>',
      city:'<rect width="400" height="230" fill="#172554"/><path d="M0 175h400" stroke="#334155" stroke-width="70"/><g fill="#475569"><rect x="30" y="45" width="65" height="125"/><rect x="115" y="20" width="75" height="150"/><rect x="220" y="55" width="58" height="115"/><rect x="300" y="32" width="70" height="138"/></g><g fill="#fbbf24"><path d="M45 60h12v15H45zm30 0h12v15H75zM135 40h14v16h-14zm30 0h14v16h-14zM235 75h12v15h-12zM320 52h14v16h-14z"/></g>',
      mansion:'<rect width="400" height="230" fill="#334155"/><path d="M55 185V80l70-48 70 48v105z" fill="#e2e8f0"/><path d="M40 85l85-58 85 58" fill="#7f1d1d"/><rect x="102" y="115" width="42" height="70" fill="#78350f"/><g fill="#93c5fd"><rect x="72" y="100" width="28" height="30"/><rect x="150" y="100" width="28" height="30"/></g><path d="M0 200h400" stroke="#16a34a" stroke-width="38"/>',
      desert:'<rect width="400" height="230" fill="#f59e0b"/><path d="M0 175Q90 100 190 170T400 150V230H0" fill="#d97706"/><path d="M0 205Q120 130 250 195T400 175V230H0" fill="#fcd34d"/><path d="M65 175V92h85v83M55 92l52-40 53 40" fill="#92400e"/><path d="M250 175V75h65v100M238 75l45-38 45 38" fill="#b45309"/><circle cx="330" cy="42" r="22" fill="#fff7ae"/>',
      snow:'<rect width="400" height="230" fill="#7dd3fc"/><path d="M0 180L90 45l72 105 75-115 163 145v50H0" fill="#e0f2fe"/><path d="M40 180L90 45l32 48-30-12-28 40zM190 180l47-145 44 65-40-20-25 32z" fill="#94a3b8"/><path d="M0 190Q120 160 220 190T400 180V230H0" fill="#f8fafc"/><g fill="#166534"><path d="M60 190l22-55 22 55zM285 195l25-70 25 70z"/></g>'
    };
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 230">'+art[kind]+'</svg>');
  }
  function showVoting(data) {
    lobby.style.display='none'; voteScreen.style.display='flex';
    const names={forest:'Bosque Esmeralda',city:'Ciudad Nocturna',mansion:'Mansión Real',desert:'Desierto Dorado',snow:'Montaña Nevada'};
    const wrap=voteScreen.querySelector('#duelMapChoices'); wrap.innerHTML='';
    data.maps.forEach(m=>{
      const b=document.createElement('button'); b.className='duel-map';
      b.innerHTML='<img alt="" src="'+svgThumb(m.id)+'"><strong>'+names[m.id]+'</strong><small>Votar por este mapa</small>';
      b.addEventListener('click',()=>{
        if(!socket||!socket.connected)return;
        socket.emit('duelVote',m.id);
        wrap.querySelectorAll('button').forEach(x=>x.disabled=true);
        voteScreen.querySelector('#duelVoteStatus').textContent='Voto enviado. Esperando a los demás...';
      });
      wrap.appendChild(b);
    });
  }

  window.duelSolidColliders = window.duelSolidColliders || [];
  function colliderOnly(x,y,z,w,h,d) {
    platforms.push({minX:x-w/2,maxX:x+w/2,minY:y,maxY:y+h,minZ:z-d/2,maxZ:z+d/2,isLava:false});
    window.duelSolidColliders.push({minX:x-w/2,maxX:x+w/2,minY:y,maxY:y+h,minZ:z-d/2,maxZ:z+d/2});
  }
  function addTree(x,z,scale=1,variant=0) {
    const g=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.55*scale,.85*scale,7*scale,8),new THREE.MeshStandardMaterial({color:0x704326,roughness:1}));
    trunk.position.y=3.5*scale; g.add(trunk);
    const colors=[0x166534,0x15803d,0x2f855a];
    for(let i=0;i<3;i++){
      const crown=new THREE.Mesh(new THREE.ConeGeometry((4.5-i*.65)*scale,5.8*scale,8),new THREE.MeshStandardMaterial({color:colors[(variant+i)%colors.length],roughness:.95}));
      crown.position.y=(6+i*3.1)*scale; g.add(crown);
    }
    g.position.set(x,0,z); g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}}); scene.add(g); propsObjects.push(g);
    colliderOnly(x,0,z,8*scale,14*scale,8*scale);
  }
  function addRock(x,z,s=1) {
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(2.1*s,0),new THREE.MeshStandardMaterial({color:0x64748b,roughness:1}));
    rock.position.set(x,1.2*s,z); rock.scale.set(1.4,0.75,1); rock.castShadow=true; rock.receiveShadow=true; scene.add(rock); propsObjects.push(rock);
    colliderOnly(x,0,z,5*s,3*s,4*s);
  }
  function addLamp(x,z) {
    const g=new THREE.Group(), metal=new THREE.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.45});
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.16,.23,7,8),metal); pole.position.y=3.5;
    const head=new THREE.Mesh(new THREE.SphereGeometry(.8,10,8),new THREE.MeshStandardMaterial({color:0xfde68a,emissive:0xf59e0b,emissiveIntensity:.35}));
    head.position.y=7.2; g.add(pole,head); g.position.set(x,0,z); scene.add(g); propsObjects.push(g);
    colliderOnly(x,0,z,.8,8,.8);
  }
  function addBench(x,z) {
    const g=new THREE.Group(), wood=new THREE.MeshStandardMaterial({color:0x92400e,roughness:.9}), iron=new THREE.MeshStandardMaterial({color:0x334155,metalness:.4});
    const seat=new THREE.Mesh(new THREE.BoxGeometry(5,.45,1.5),wood); seat.position.y=1.5;
    const back=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,.35),wood); back.position.set(0,2.4,-.6);
    const legs=new THREE.Mesh(new THREE.BoxGeometry(.35,1.5,.35),iron); legs.position.set(-1.8,.75,0);
    const leg2=legs.clone(); leg2.position.x=1.8; g.add(seat,back,legs,leg2); g.position.set(x,0,z); scene.add(g); propsObjects.push(g);
    colliderOnly(x,0,z,5,3,1.8);
  }
  function addFlowerPatch(x,z) {
    const colors=[0xf472b6,0xfacc15,0xa78bfa];
    for(let i=0;i<7;i++){
      const f=new THREE.Mesh(new THREE.SphereGeometry(.22,7,6),new THREE.MeshStandardMaterial({color:colors[i%3]}));
      f.position.set(x+Math.sin(i*2.4)*2,.35,z+Math.cos(i*2.4)*2); scene.add(f); propsObjects.push(f);
    }
  }
  function addHouse(x,z,color=0xf1f5f9) {
    const wall=new THREE.MeshStandardMaterial({color,roughness:.85}), roofMat=new THREE.MeshStandardMaterial({color:0x7f1d1d,roughness:.9});
    const body=new THREE.Mesh(new THREE.BoxGeometry(20,12,18),wall); body.position.set(x,6,z); body.castShadow=true; body.receiveShadow=true; scene.add(body); propsObjects.push(body);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(15,7,4),roofMat); roof.position.set(x,15.5,z); roof.rotation.y=Math.PI/4; roof.castShadow=true; scene.add(roof); propsObjects.push(roof);
    const door=new THREE.Mesh(new THREE.BoxGeometry(3,6,.3),new THREE.MeshStandardMaterial({color:0x78350f})); door.position.set(x,3,z+9.2); scene.add(door); propsObjects.push(door);
    colliderOnly(x,0,z,20,19,18);
  }
  // Construcciones propias para que el escenario coincida con su miniatura.
  function addCityTower(x,z,w,h,d,color,seed=0) {
    const g=new THREE.Group();
    const mat=new THREE.MeshStandardMaterial({color,roughness:.72,metalness:.18});
    const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); body.position.y=h/2; body.castShadow=true; body.receiveShadow=true; g.add(body);
    const glass=new THREE.MeshStandardMaterial({color:0x93c5fd,emissive:0x1e3a8a,emissiveIntensity:.22,metalness:.35,roughness:.25});
    for(let y=4;y<h-2;y+=5) for(let side of [-1,1]) {
      const win=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1,w*.16),2,.18),glass); win.position.set(side*w*.27,y,d/2+.11); g.add(win);
    }
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.42,.8,d*.42),new THREE.MeshStandardMaterial({color:0x334155,metalness:.4})); roof.position.y=h+.4; g.add(roof);
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g); colliderOnly(x,0,z,w,h+1,d);
  }
  function addPalace(x,z) {
    const g=new THREE.Group();
    const stone=new THREE.MeshStandardMaterial({color:0xf1f5f9,roughness:.8});
    const trim=new THREE.MeshStandardMaterial({color:0xd4a84f,metalness:.35,roughness:.4});
    const roofMat=new THREE.MeshStandardMaterial({color:0x7f1d1d,roughness:.8});
    const body=new THREE.Mesh(new THREE.BoxGeometry(38,17,25),stone); body.position.y=8.5; body.castShadow=true; body.receiveShadow=true; g.add(body);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(22,9,4),roofMat); roof.position.set(0,21,0); roof.rotation.y=Math.PI/4; g.add(roof);
    for(const sx of [-16,16]) for(const sz of [-9,9]) {
      const tower=new THREE.Mesh(new THREE.BoxGeometry(8,24,8),stone); tower.position.set(sx,12,sz); tower.castShadow=true; g.add(tower);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(6,8,4),trim); cap.position.set(sx,28,sz); cap.rotation.y=Math.PI/4; g.add(cap);
    }
    const door=new THREE.Mesh(new THREE.BoxGeometry(5,9,.35),new THREE.MeshStandardMaterial({color:0x5b341b})); door.position.set(0,4.5,12.7); g.add(door);
    for(const xw of [-10,-5,5,10]) {const win=new THREE.Mesh(new THREE.BoxGeometry(2.2,4,.25),new THREE.MeshStandardMaterial({color:0x7dd3fc,emissive:0x2563eb,emissiveIntensity:.15}));win.position.set(xw,10,12.7);g.add(win);}
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g); colliderOnly(x,0,z,39,30,26);
  }
  function addPyramid(x,z,size,color=0xc18a45) {
    const mesh=new THREE.Mesh(new THREE.ConeGeometry(size*.72,size,4),new THREE.MeshStandardMaterial({color,roughness:1}));
    mesh.position.set(x,size/2,z); mesh.rotation.y=Math.PI/4; mesh.scale.z=1.18; mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh); propsObjects.push(mesh);
    colliderOnly(x,0,z,size*1.15,size,size*1.15);
  }
  function addSnowPeak(x,z,size) {
    const g=new THREE.Group();
    const rock=new THREE.Mesh(new THREE.ConeGeometry(size*.72,size,5),new THREE.MeshStandardMaterial({color:0x64748b,roughness:1})); rock.position.y=size/2; rock.castShadow=true; rock.receiveShadow=true; g.add(rock);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(size*.39,size*.55,5),new THREE.MeshStandardMaterial({color:0xf8fafc,roughness:1})); cap.position.y=size*.79; cap.castShadow=true; g.add(cap);
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g); colliderOnly(x,0,z,size*.95,size,size*.95);
  }
  function addCabin(x,z) {
    const g=new THREE.Group(); const wood=new THREE.MeshStandardMaterial({color:0x854d2b,roughness:1});
    const body=new THREE.Mesh(new THREE.BoxGeometry(17,10,15),wood); body.position.y=5; body.castShadow=true; g.add(body);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(13,7,4),new THREE.MeshStandardMaterial({color:0x334155,roughness:1})); roof.position.y=13; roof.rotation.y=Math.PI/4; roof.castShadow=true; g.add(roof);
    const door=new THREE.Mesh(new THREE.BoxGeometry(3,6,.25),new THREE.MeshStandardMaterial({color:0x3f2417}));door.position.set(0,3,7.6);g.add(door);
    g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,17,17,15);
  }
  // Decoración orgánica de bajo coste: geometrías compartidas y pocos polígonos
  // para conservar el rendimiento en tabletas.
  const sceneryMaterials = {};
  function sceneryMat(color, roughness=0.9, metalness=0, extra={}) {
    const key=[color,roughness,metalness,JSON.stringify(extra)].join(':');
    if(!sceneryMaterials[key]) sceneryMaterials[key]=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
    return sceneryMaterials[key];
  }
  function sceneryMesh(geometry, material, x,y,z, sx=1,sy=1,sz=1, cast=true) {
    const m=new THREE.Mesh(geometry,material);
    m.position.set(x,y,z); m.scale.set(sx,sy,sz);
    m.castShadow=cast; m.receiveShadow=true; scene.add(m); propsObjects.push(m);
    return m;
  }
  function organicHill(x,z,sx,sy,sz,color) {
    return sceneryMesh(new THREE.SphereGeometry(1,12,8),sceneryMat(color),x,sy*.38,z,sx,sy,sz);
  }
  function addRoundTree(x,z,s=1,kind=0) {
    const g=new THREE.Group();
    const trunk=sceneryMesh(new THREE.CylinderGeometry(.38*s,.62*s,6*s,7),sceneryMat(0x68452d),0,3*s,0);
    g.add(trunk); scene.remove(trunk); propsObjects.pop();
    const greens=[0x1f6b3b,0x287a43,0x39864b];
    for(let i=0;i<4;i++){
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.5*s-i*.22,1),sceneryMat(greens[(kind+i)%3]));
      crown.position.set((i%2?1:-1)*.8*s,(5.3+i*.75)*s,(i>1?.55:-.55)*s);
      crown.scale.set(1.15,1,.95); crown.castShadow=true; crown.receiveShadow=true; g.add(crown);
    }
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g);
    colliderOnly(x,0,z,4.5*s,13*s,4.5*s);
  }
  function addPalm(x,z,s=1) {
    const g=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35*s,.72*s,8*s,8),sceneryMat(0x91613a));
    trunk.position.y=4*s; trunk.rotation.z=-.09; trunk.castShadow=true; g.add(trunk);
    const crownMat=sceneryMat(0x2f855a);
    for(let i=0;i<7;i++){
      const leaf=new THREE.Mesh(new THREE.ConeGeometry(.75*s,7*s,5),crownMat);
      leaf.position.set(Math.cos(i*Math.PI*2/7)*2.6*s,8.3*s,Math.sin(i*Math.PI*2/7)*2.6*s);
      leaf.rotation.z=Math.PI/2-Math.cos(i*Math.PI*2/7)*.55;
      leaf.rotation.x=Math.sin(i*Math.PI*2/7)*.55; leaf.castShadow=true; g.add(leaf);
    }
    const coconuts=new THREE.Mesh(new THREE.SphereGeometry(.65*s,8,6),sceneryMat(0x704326));
    coconuts.position.y=8*s; g.add(coconuts);
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g); colliderOnly(x,0,z,2.2*s,9*s,2.2*s);
  }
  function addPine(x,z,s=1) {
    const g=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25*s,.42*s,4*s,7),sceneryMat(0x765034)); trunk.position.y=2*s; g.add(trunk);
    for(let i=0;i<4;i++){
      const tier=new THREE.Mesh(new THREE.ConeGeometry((3.1-i*.48)*s,4.2*s,7),sceneryMat(i%2?0x1e6240:0x28784a));
      tier.position.y=(3.1+i*2.0)*s; tier.castShadow=true; tier.receiveShadow=true; g.add(tier);
    }
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g); colliderOnly(x,0,z,4.8*s,13*s,4.8*s);
  }
  function addBridge(x,z,length=30,width=7,vertical=false) {
    const g=new THREE.Group(), wood=sceneryMat(0x8b5a35), dark=sceneryMat(0x51351f), rope=sceneryMat(0xb98a55);
    const deck=new THREE.Mesh(new THREE.BoxGeometry(vertical?width:length,.8,vertical?length:width),wood); deck.position.y=1.1; deck.castShadow=true; g.add(deck);
    const plankCount=Math.max(5,Math.floor(length/3));
    for(let i=0;i<=plankCount;i++){
      const p=new THREE.Mesh(new THREE.BoxGeometry(vertical?.5:.7,.95,vertical?.7:.5),dark);
      p.position.set(vertical?0:-length/2+i*length/plankCount,1.12,vertical?-length/2+i*length/plankCount:0); g.add(p);
    }
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,length,7),rope);
      rail.rotation.z=vertical?0:Math.PI/2; rail.position.set(vertical?side*(width/2):0,2.7,vertical?0:side*(width/2)); g.add(rail);
      for(let i=0;i<=plankCount;i++){
        const post=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,2.4,6),dark);
        post.position.set(vertical?side*(width/2): -length/2+i*length/plankCount,2.1,vertical?-length/2+i*length/plankCount:side*(width/2)); g.add(post);
      }
    }
    g.position.set(x,0,z); scene.add(g); propsObjects.push(g); colliderOnly(x,0,z,vertical?width+1:length+1,3,vertical?length+1:width+1);
  }
  function addWater(x,z,w,d,color=0x38a3c5) {
    const water=sceneryMesh(new THREE.PlaneGeometry(w,d),sceneryMat(color,.22,.12,{transparent:true,opacity:.82}),x,.18,z);
    water.rotation.x=-Math.PI/2;
    const rim=sceneryMesh(new THREE.PlaneGeometry(w+2,d+2),sceneryMat(0x8bba9a),x,.08,z);
    rim.rotation.x=-Math.PI/2; rim.position.y=.07;
    return water;
  }
  function addWaterfall(x,z,height=16,width=9) {
    const fall=sceneryMesh(new THREE.PlaneGeometry(width,height),sceneryMat(0x7dd3fc,.18,.1,{transparent:true,opacity:.78}),x,height/2,z);
    fall.rotation.y=Math.PI/2;
    for(let i=0;i<4;i++){
      const foam=sceneryMesh(new THREE.SphereGeometry(.8,7,5),sceneryMat(0xe0f7ff),x+(i-1.5)*1.7,.4,z);
      foam.scale.set(1.5,.35,.55);
    }
  }
  function addFlowerBeds(x,z,count=12) {
    const colors=[0xf472b6,0xfacc15,0xa78bfa,0xffffff];
    for(let i=0;i<count;i++){
      const a=i*2.399, r=1.5+(i%4)*.65;
      sceneryMesh(new THREE.SphereGeometry(.28,7,5),sceneryMat(colors[i%colors.length]),x+Math.cos(a)*r,.35,z+Math.sin(a)*r,.9,1.15,.9,false);
      sceneryMesh(new THREE.CylinderGeometry(.045,.07,.45,5),sceneryMat(0x2f855a),x+Math.cos(a)*r,.18,z+Math.sin(a)*r,1,1,1,false);
    }
  }
  function addStoneArch(x,z,scale=1) {
    const g=new THREE.Group(), stone=sceneryMat(0xb6a995), dark=sceneryMat(0x766b5c);
    for(const side of [-1,1]){
      const pillar=new THREE.Mesh(new THREE.CylinderGeometry(1.15*scale,1.35*scale,9*scale,8),stone);
      pillar.position.set(side*4*scale,4.5*scale,0); pillar.castShadow=true; g.add(pillar);
      const base=new THREE.Mesh(new THREE.CylinderGeometry(1.8*scale,1.8*scale,.8*scale,8),dark); base.position.set(side*4*scale,.4*scale,0);g.add(base);
    }
    const arch=new THREE.Mesh(new THREE.TorusGeometry(4*scale,1.1*scale,6,14,Math.PI),stone);
    arch.position.y=8.5*scale; arch.rotation.z=Math.PI; arch.castShadow=true; g.add(arch);
    g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,11*scale,10*scale,3*scale);
  }
  function addFountain(x,z,s=1) {
    const g=new THREE.Group(), stone=sceneryMat(0xd6d3d1), water=sceneryMat(0x60c5df,.2,.1,{transparent:true,opacity:.8});
    const basin=new THREE.Mesh(new THREE.CylinderGeometry(6*s,6.5*s,1.1*s,16),stone);basin.position.y=.55*s;g.add(basin);
    const pool=new THREE.Mesh(new THREE.CylinderGeometry(5.5*s,5.5*s,.15*s,16),water);pool.position.y=1.13*s;g.add(pool);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.7*s,1.1*s,4*s,9),stone);stem.position.y=2.8*s;g.add(stem);
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(2.6*s,1.5*s,.8*s,12),stone);bowl.position.y=4.8*s;g.add(bowl);
    const jet=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.25*s,3*s,7),water);jet.position.y=6.4*s;g.add(jet);
    g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,13*s,7*s,13*s);
  }
  function addCityBlock(x,z,w,h,d,color) {
    const g=new THREE.Group(), wall=sceneryMat(color,.72,.18), glass=sceneryMat(0x9bd8f5,.2,.25,{emissive:0x244b73,emissiveIntensity:.32}), trim=sceneryMat(0x263548,.55,.35);
    const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wall);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
    for(let y=4;y<h-2;y+=5){
      for(let side=-1;side<=1;side+=2) for(let col=-1;col<=1;col+=2){
        const win=new THREE.Mesh(new THREE.BoxGeometry(w*.22,2.5,.16),glass);win.position.set(side*w*.27,y,col*d*.5);g.add(win);
        const frame=new THREE.Mesh(new THREE.BoxGeometry(w*.25,2.85,.12),trim);frame.position.set(side*w*.27,y,col*d*.5+.1);frame.scale.set(1,1,.15);g.add(frame);
      }
    }
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.9,1,d*.9),trim);roof.position.y=h+.5;g.add(roof);
    for(const side of [-1,1]){
      const balcony=new THREE.Mesh(new THREE.BoxGeometry(w*.3,.25,1.5),trim);balcony.position.set(side*w*.27,3,d/2+.8);g.add(balcony);
    }
    g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,w,h+1,d);
  }
  function addStreetLamp(x,z) {
    const g=new THREE.Group(), metal=sceneryMat(0x27364a,.4,.65), glow=sceneryMat(0xffdf91,.25,.1,{emissive:0xffa928,emissiveIntensity:.75});
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,8,8),metal);pole.position.y=4;g.add(pole);
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,2.2,7),metal);arm.rotation.z=Math.PI/2;arm.position.set(.9,7.6,0);g.add(arm);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),glow);lamp.position.set(1.8,7.3,0);g.add(lamp);
    g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,.8,8,.8);
  }
  function addRuinedColumn(x,z,h=8) {
    const g=new THREE.Group(), stone=sceneryMat(0xc6a77b), shadow=sceneryMat(0x987b56);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.8,2,.8,9),shadow);base.position.y=.4;g.add(base);
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.35,h,9),stone);shaft.position.y=h/2+.8;g.add(shaft);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.2,.8,9),shadow);cap.position.y=h+1.2;g.add(cap);
    g.rotation.z=(x%2?.08:-.06);g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,3.8,h+2,3.8);
  }
  function addDetailedCabin(x,z) {
    const g=new THREE.Group(), wood=sceneryMat(0x89532f), log=sceneryMat(0x5d3824), roof=sceneryMat(0x35465a), snow=sceneryMat(0xf8fafc), glass=sceneryMat(0xffd98a,.25,.1,{emissive:0xd97706,emissiveIntensity:.3});
    const body=new THREE.Mesh(new THREE.BoxGeometry(18,10,15),wood);body.position.y=5;body.castShadow=true;g.add(body);
    for(let y=2;y<10;y+=2.3){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,18.5,7),log);beam.rotation.z=Math.PI/2;beam.position.set(0,y,7.55);g.add(beam);}
    const roofA=new THREE.Mesh(new THREE.BoxGeometry(11,1.1,18),roof);roofA.position.set(-4,12.5,0);roofA.rotation.z=-.55;roofA.castShadow=true;g.add(roofA);
    const roofB=roofA.clone();roofB.position.x=4;roofB.rotation.z=.55;g.add(roofB);
    for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(3.2,3.2,.25),glass);win.position.set(side*5,6,7.7);g.add(win);const cross=new THREE.Mesh(new THREE.BoxGeometry(3.5,.18,.3),log);cross.position.set(side*5,6,7.9);g.add(cross);}
    const door=new THREE.Mesh(new THREE.BoxGeometry(3.2,6,.3),log);door.position.set(0,3,7.7);g.add(door);
    const chimney=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,5,7),log);chimney.position.set(5,14,-3);g.add(chimney);
    const snowCap=new THREE.Mesh(new THREE.BoxGeometry(12,.55,18),snow);snowCap.position.set(0,13.1,0);snowCap.rotation.z=.02;g.add(snowCap);
    g.position.set(x,0,z);scene.add(g);propsObjects.push(g);colliderOnly(x,0,z,19,17,16);
  }
  function addMountainRidge(axis, side, baseColor, peakColor, seed=0) {
    const g=new THREE.Group(), rock=sceneryMat(baseColor,1), peak=sceneryMat(peakColor,.96);
    for(let i=0;i<9;i++){
      const along=-142+i*35,height=38+((i*17+seed*13)%5)*11,width=25+((i*7+seed)%4)*6,depth=30+((i*11+seed)%3)*8;
      const px=axis==='x'?along:side*145,pz=axis==='x'?side*145:along;
      const mountain=new THREE.Mesh(new THREE.ConeGeometry(width,height,7),rock);
      mountain.position.set(px,height*.48,pz);mountain.rotation.y=(i%3)*.28;mountain.castShadow=true;mountain.receiveShadow=true;g.add(mountain);
      const shoulder=new THREE.Mesh(new THREE.ConeGeometry(width*.58,height*.48,7),peak);
      shoulder.position.set(px,height*.78,pz);shoulder.rotation.y=(i%3)*.28;shoulder.castShadow=true;g.add(shoulder);
      const foothill=new THREE.Mesh(new THREE.SphereGeometry(1,9,6),rock);
      foothill.position.set(px,7,pz);foothill.scale.set(axis==='x'?width*1.3:depth,12,axis==='x'?depth:width*1.3);foothill.castShadow=true;g.add(foothill);
    }
    scene.add(g);propsObjects.push(g);
  }
  function addOutdoorDetails(mapId) {
    // Cordilleras altas alrededor del horizonte.
    const palette=mapId==='snow'?[0x64748b,0xf8fafc]:mapId==='desert'?[0x9a6539,0xe8bd78]:[0x365b45,0x8a9b83];
    if(mapId==='city'){
      // Skyline lejano en vez de cordillera para conservar la identidad urbana.
      [[-145,-118,26,75,24,0x334155],[-105,-145,22,96,22,0x475569],[-55,-146,28,68,24,0x3b4c63],[8,-146,24,88,22,0x475569],[65,-145,30,72,25,0x334155],[118,-120,26,100,24,0x475569],[-145,105,24,84,23,0x475569],[-85,145,30,74,25,0x334155],[-20,146,22,105,22,0x475569],[48,145,28,78,25,0x334155],[112,120,26,92,23,0x475569]].forEach(a=>addCityBlock(...a));
    }else{
      for(const axis of ['x','z'])for(const side of [-1,1])addMountainRidge(axis,side,palette[0],palette[1],axis==='x'?1:2);
    }
    if(mapId==='forest'){
      for(let i=0;i<18;i++){const x=-132+(i*31)%264,z=-126+(i*53)%252;if(Math.abs(x)<58&&Math.abs(z)<58)continue;organicHill(x,z,10+(i%4)*4,5+(i%3)*3,9+(i%5)*2,[0x477a45,0x356b40,0x5c8b50][i%3]);}
      for(const [x,z] of [[-108,-70],[-105,72],[105,-78],[108,65],[-72,112],[75,-112]]){addRock(x,z,1.8);addRoundTree(x+8,z+6,1.3,1);}
      for(let i=0;i<12;i++){const x=-95+(i*37)%190,z=-92+(i*61)%184;if(Math.abs(x)<25&&Math.abs(z)<25)continue;sceneryMesh(new THREE.CylinderGeometry(.55,.72,9,7),sceneryMat(0x70452a),x,1.1,z);organicHill(x+5,z+4,4,2.2,3,0x2f6b3b);}
      addWater(-118,0,8,72,0x299dbd);addWaterfall(-118,0,23,12);
    }else if(mapId==='desert'){
      for(let i=0;i<20;i++){const x=-132+(i*43)%264,z=-126+(i*67)%252;if(Math.abs(x)<55&&Math.abs(z)<55)continue;organicHill(x,z,14+(i%4)*5,4+(i%3)*2,10+(i%5)*3,[0xe7b965,0xc99145,0xf0c777][i%3]);}
      for(const [x,z] of [[-115,-90],[112,-85],[-112,92],[115,88],[-72,120],[70,-120]]){addPyramid(x,z,15,0xb7793d);addPalm(x+9,z+5,1.2);}
      addWater(90,-105,22,18,0x38a3c5);addPalm(78,-105,1.4);addPalm(102,-105,1.25);
      for(let i=0;i<14;i++)addRuinedColumn(-115+(i*37)%230,-110+(i*59)%220,5+(i%4)*2);
    }else if(mapId==='snow'){
      for(let i=0;i<16;i++){const x=-132+(i*41)%264,z=-128+(i*73)%256;if(Math.abs(x)<58&&Math.abs(z)<58)continue;addSnowPeak(x,z,34+(i%4)*12);organicHill(x+7,z+8,12,6,10,0xf8fafc);}
      for(let i=0;i<22;i++){const x=-130+(i*29)%260,z=-125+(i*47)%250;if(Math.abs(x)<55&&Math.abs(z)<55)continue;addPine(x,z,.75+(i%4)*.12);}
      addWater(-105,105,32,22,0x9be5f5);for(const [x,z] of [[-118,-25],[118,25],[-95,112],[95,-112]])addRock(x,z,1.9);
    }else if(mapId==='mansion'){
      for(let i=0;i<18;i++){const x=-132+(i*37)%264,z=-125+(i*59)%250;if(Math.abs(x)<52&&Math.abs(z)<52)continue;addRoundTree(x,z,1.05+(i%3)*.18,i%3);organicHill(x+5,z+4,5,2.2,4,0x3b7045);}
      for(const [x,z] of [[-112,-105],[112,-105],[-112,105],[112,105]]){addFountain(x,z,.65);addFlowerBeds(x+12,z,14);}
    }
  }
  function buildArena(mapId) {
    if(window.mundos&&window.mundos.world) window.mundos.world.active=false;
    clearMapObjects();
    const themes={
      forest:{sky:0x8ecfe5,ground:'#477a45',floor:0x477a45,wall:0x36533c},
      city:{sky:0x111d38,ground:'#475569',floor:0x303b4b,wall:0x1e293b},
      mansion:{sky:0x9caec0,ground:'#52734d',floor:0x52734d,wall:0x334155},
      desert:{sky:0xf7c76b,ground:'#d6a34a',floor:0xd6a34a,wall:0x92400e},
      snow:{sky:0x9bdcf5,ground:'#e2e8f0',floor:0xe2e8f0,wall:0x64748b}
    };
    const t=themes[mapId]||themes.forest;
    scene.background=new THREE.Color(t.sky); fog.color=new THREE.Color(t.sky); fog.near=145; fog.far=520;
    window.duelSolidColliders = [];
    createBlock(0,-.5,0,320,1,320,t.floor,true,t.ground);
    createPerimeterWalls(320,t.wall);
    const edge=159, wallThickness=3;
    window.duelSolidColliders.push(
      {minX:-edge,maxX:edge,minY:0,maxY:7,minZ:-edge-wallThickness/2,maxZ:-edge+wallThickness/2},
      {minX:-edge,maxX:edge,minY:0,maxY:7,minZ:edge-wallThickness/2,maxZ:edge+wallThickness/2},
      {minX:-edge-wallThickness/2,maxX:-edge+wallThickness/2,minY:0,maxY:7,minZ:-edge,maxZ:edge},
      {minX:edge-wallThickness/2,maxX:edge+wallThickness/2,minY:0,maxY:7,minZ:-edge,maxZ:edge}
    );
    if(mapId==='forest'){
      // Bosque: sendero de tierra, río, cascada, puentes, rocas y vegetación variada.
      createBlock(0,.04,0,13,.08,178,0xc8ad7f);
      createBlock(0,.06,0,178,.08,11,0xc8ad7f);
      addWater(-49,0,13,178,0x299dbd); addWaterfall(-49,0,17,11);
      addBridge(-28,0,30,7,true); addBridge(-28,0,-35,7,true);
      for(let x=-82;x<=82;x+=20) for(let z=-82;z<=82;z+=22) if(Math.hypot(x,z)>34 && Math.abs(x+49)>13) addRoundTree(x,z,.82+((Math.abs(x*3+z)%4)*.09),(Math.abs(x+z)%3));
      [[-28,-64,8,5,7],[22,-62,12,6,9],[63,-18,10,5,8],[-68,48,13,7,9],[48,62,11,6,8]].forEach(a=>organicHill(...a,0x3d7848));
      [[-18,-22],[18,-25],[-22,27],[28,24],[0,-72],[0,72]].forEach(([x,z],i)=>addRock(x,z,.9+(i%3)*.22));
      addFlowerBeds(-15,13,15);addFlowerBeds(18,-15,14);addFlowerBeds(30,38,12);
      addBench(-12,12);addBench(14,-12);
      addRoundTree(32,-38,1.1,1);addRoundTree(-15,56,1.05,2);
    } else if(mapId==='city'){
      // Ciudad nocturna: avenidas, edificios con ventanas, balcones, letreros y luces cálidas.
      createBlock(0,.04,0,23,.08,190,0x1e293b);
      createBlock(0,.06,0,190,.08,19,0x1e293b);
      for(let i=-3;i<=3;i+=2){createBlock(i*3,.13,0,.22,.12,190,0xfbbf24);createBlock(0,.13,i*3,190,.12,.22,0xfbbf24);}
      [[-58,-58,26,52,23,0x46566d],[-19,-62,23,70,22,0x34445d],[22,-58,29,46,23,0x53637a],[59,-58,24,60,22,0x3b4c63],[-58,56,27,62,23,0x34445d],[-19,58,24,47,22,0x53637a],[20,57,29,74,23,0x46566d],[59,55,23,52,22,0x34445d]].forEach(a=>addCityBlock(...a));
      for(let x=-78;x<=78;x+=26){addStreetLamp(x,-13);addStreetLamp(x,13);}
      for(let z=-78;z<=78;z+=26){addStreetLamp(-13,z);addStreetLamp(13,z);}
      addBench(-11,31);addBench(11,-31);
      // Señales y marquesinas curvas en esquinas
      for(const [x,z] of [[-32,-28],[32,28],[-32,28],[32,-28]]){
        const pole=sceneryMesh(new THREE.CylinderGeometry(.12,.16,5,7),sceneryMat(0x64748b),x,2.5,z);
        sceneryMesh(new THREE.BoxGeometry(5,1.5,.22),sceneryMat(0x0f766e),x,5.2,z);
        sceneryMesh(new THREE.BoxGeometry(3.7,.22,.24),sceneryMat(0xfde68a),x,5.2,z+.14);
      }
      for(const [x,z] of [[-45,0],[45,0],[0,-45],[0,45]]) sceneryMesh(new THREE.CylinderGeometry(1.5,1.5,.25,12),sceneryMat(0x64748b,.5,.5),x,.18,z);
    } else if(mapId==='mansion'){
      // Mansión: palacio, entrada monumental, balcones, fuentes, columnas y jardines.
      createBlock(0,.05,0,18,.1,175,0xcbd5e1);createBlock(0,.06,0,175,.1,16,0xcbd5e1);
      addPalace(0,-47);
      addStoneArch(0,-12,1.25);
      addFountain(0,24,1.15);
      for(const x of [-58,58]) for(const z of [-55,40]) addHouse(x,z,0xfef3c7);
      for(let x=-78;x<=78;x+=26){addRoundTree(x,-80,.82);addRoundTree(x,80,.82);}
      for(let z=-55;z<=55;z+=22){addStreetLamp(-24,z);addStreetLamp(24,z);}
      for(let x=-65;x<=65;x+=22){addFlowerBeds(x,8,10);addFlowerBeds(x,-5,8);}
      for(const [x,z] of [[-43,-12],[43,-12],[-43,15],[43,15]]) addRuinedColumn(x,z,10);
      addBench(-14,39);addBench(14,39);
      // Setos recortados y caminos laterales
      for(const x of [-70,-54,54,70]) for(const z of [-18,8,34]) organicHill(x,z,5,2.1,2.5,0x347044);
    } else if(mapId==='desert'){
      // Desierto: dunas suaves, pirámides escalonadas, ruinas, palmeras y oasis.
      createBlock(0,.04,0,18,.08,180,0xfbbf24);createBlock(0,.06,0,180,.08,14,0xf59e0b);
      for(const [x,z,sx,sy,sz,c] of [[-78,-65,28,8,18,0xe4b65f],[75,-58,30,10,22,0xc99145],[-76,58,32,9,20,0xf0c777],[72,62,28,8,18,0xd5a052],[-35,-82,22,6,13,0xe9bd70],[38,82,25,7,15,0xe9bd70]]) organicHill(x,z,sx,sy,sz,c);
      addPyramid(-53,-48,34,0xc18a45);addPyramid(53,45,28,0xd6a35b);addPyramid(0,69,22,0xb7793d);
      addHouse(-55,48,0xfde68a);addHouse(55,-48,0xfcd34d);
      addWater(0,-23,20,15,0x38a3c5);addPalm(-10,-23,1.25);addPalm(11,-24,1.1);
      for(const [x,z] of [[-28,-8],[28,8],[-68,0],[68,0]]) addPalm(x,z,.95);
      for(const [x,z] of [[-28,32],[28,-32],[-75,-20],[75,20]]) addRuinedColumn(x,z,7);
      addStoneArch(0,48,.8);
      for(let x=-70;x<=70;x+=35){addLamp(x,-18);addLamp(x,18);}
      addBench(-15,22);addBench(15,-22);
      for(let i=0;i<12;i++) sceneryMesh(new THREE.DodecahedronGeometry(1.2+(i%3)*.35,0),sceneryMat(0x9b7650),-78+(i*17)%150,.7, -70+((i*29)%140),1.4,.8,1.1);
    } else if(mapId==='snow'){
      // Montaña nevada: cumbres con laderas, pinos, cabañas, puente y lago helado.
      createBlock(0,.04,0,18,.08,180,0xf8fafc);createBlock(0,.06,0,180,.08,14,0xe2e8f0);
      [[-78,-72,54],[-43,-80,45],[5,-84,64],[49,-78,49],[80,-34,55],[-80,30,50],[-48,78,54],[42,80,60],[80,55,44]].forEach(([x,z,h],i)=>{
        addSnowPeak(x,z,h);
        organicHill(x+(i%2?8:-8),z+12,15,5,13,0xe2e8f0);
      });
      for(let x=-72;x<=72;x+=24) for(let z=-72;z<=72;z+=25) if(Math.hypot(x,z)>43) addPine(x,z,.82+((x-z+180)%3)*.08);
      addDetailedCabin(-47,-43);addDetailedCabin(47,43);
      addWater(0,-26,25,18,0x9be5f5);
      addBridge(0,-26,23,5,false);
      [[-25,-22],[25,-22],[-25,24],[25,24],[0,-65],[0,65]].forEach(([x,z],i)=>addRock(x,z,.9+(i%2)*.2));
      for(let x=-70;x<=70;x+=35){addStreetLamp(x,-18);addStreetLamp(x,18);}
      addBench(-14,22);addBench(14,-22);
      // Rocas cubiertas de nieve y pequeños bloques de hielo decorativos
      for(let i=0;i<15;i++){
        const x=-78+(i*31)%156,z=-75+(i*47)%150;
        sceneryMesh(new THREE.IcosahedronGeometry(1.25+(i%3)*.4,0),sceneryMat(i%2?0xf8fafc:0xb9d7e8),x,.9,z,1.4,.8,1.1);
      }
    }
    addOutdoorDetails(mapId);
    // Sectores exteriores con cobertura para que el mapa amplio también tenga rutas y escondites.
    if(mapId==='forest'){
      [[-100,-88],[100,-88],[-100,88],[100,88]].forEach(([x,z],i)=>addRoundTree(x,z,1.15,i));
      [[-92,-48],[92,48],[-92,48],[92,-48]].forEach(([x,z])=>addRock(x,z,1.25));
    } else if(mapId==='city'){
      [[-94,-92,18,34,18,0x475569],[94,-92,18,42,18,0x334155],[-94,92,18,38,18,0x53637a],[94,92,18,32,18,0x3b4c63]].forEach(a=>addCityBlock(...a));
    } else if(mapId==='mansion'){
      [[-96,-90],[96,-90],[-96,90],[96,90]].forEach(([x,z],i)=>addHouse(x,z,[0xfef3c7,0xe2e8f0,0xf1f5f9,0xfde68a][i]));
    } else if(mapId==='desert'){
      addPyramid(-96,-92,25,0xc18a45);addPyramid(96,92,25,0xd6a35b);addPalm(-98,70,1.15);addPalm(98,-70,1.15);
    } else if(mapId==='snow'){
      addDetailedCabin(-96,-90);addDetailedCabin(96,90);addPine(-98,80,1.2);addPine(98,-80,1.2);
    }
    checkpointPos={x:0,y:2,z:0};camDistance=12;camPitch=.38;
    respawnPlayer();
    if(window.mundos&&window.mundos.world){window.mundos.world.active=true;window.mundos.world.killY=-20;}
    scene.traverse(o=>{if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true;}});
  }
  function doAction(tool) {
    if(!active||!socket||!socket.connected||!role||!actionReady[tool]||isPaused||myAvatar.visible===false)return;
    const wait=tool==='gun'?3000:700;
    actionReady[tool]=false;
    const btn=tool==='gun'?gunButton:knifeButton;
    btn.disabled=true;
    const label=tool==='gun'?'ARMA':'CUCHILLO';
    let remaining=Math.ceil(wait/1000);
    btn.innerHTML='<span>'+(tool==='gun'?'🔫':'🔪')+'</span>'+label+' '+(tool==='gun'?'3.0s':'');
    const tick=setInterval(()=>{remaining=Math.max(0,remaining-1);if(tool==='gun'&&remaining>0)btn.innerHTML='<span>🔫</span>ARMA '+remaining+'.0s';},1000);
    setTimeout(()=>{clearInterval(tick);actionReady[tool]=true;btn.disabled=false;btn.innerHTML='<span>'+(tool==='gun'?'🔫':'🔪')+'</span>'+label;},wait);
    socket.emit('duelAction',{tool,ry:myData.ry});
  }
  knifeButton.addEventListener('pointerdown',e=>{e.preventDefault();doAction('knife');});
  gunButton.addEventListener('pointerdown',e=>{e.preventDefault();doAction('gun');});
  window.addEventListener('keydown',e=>{if(e.repeat||document.activeElement===document.getElementById('chatInput'))return;if(e.code==='KeyQ')doAction('knife');if(e.code==='KeyE')doAction('gun');});
  function drawDuelTracer(data){
    if(!data)return;
    const points=[new THREE.Vector3(data.from.x,data.from.y,data.from.z),new THREE.Vector3(data.to.x,data.to.y,data.to.z)];
    const geometry=new THREE.BufferGeometry().setFromPoints(points);
    const material=new THREE.LineBasicMaterial({color:0xffe08a,transparent:true,opacity:.95,depthTest:false});
    const beam=new THREE.Line(geometry,material);beam.renderOrder=999;scene.add(beam);
    setTimeout(()=>{scene.remove(beam);geometry.dispose();material.dispose();},500);
  }

  window.addEventListener('mp-socket',ev=>{
    socket=ev.detail;
    socket.on('duelWaiting',()=>{if(active)say('Buscando una sala...');});
    socket.on('duelLobbyUpdate',renderLobby);
    socket.on('duelVoting',showVoting);
    socket.on('duelVoteUpdate',data=>{
      const el=voteScreen.querySelector('#duelVoteStatus');
      if(el)el.textContent='Votos: '+Object.entries(data.votes).map(([id,n])=>({forest:'Bosque',city:'Ciudad',mansion:'Mansión',desert:'Desierto',snow:'Nieve'}[id]+' '+n)).join(' · ')+' ('+data.voted+'/'+data.total+')';
    });
    socket.on('duelMapChosen',data=>{
      chosenMap=data.mapId; voteScreen.style.display='none'; buildArena(chosenMap);
      panel.style.display='block'; document.getElementById('duelRole').textContent='MAPA ELEGIDO';
      say('Mapa seleccionado. Preparando equipos...');
    });
    socket.on('duelMatchStart',data=>{
      if(!active)return;
      data.players.forEach(p=>{
        const o=window.mpOthers&&window.mpOthers[p.id];
        if(o){o.duelTeam=p.team;o.av.visible=true;o.av.position.set(p.x,p.y,p.z);o.av.rotation.y=p.ry;o.tx=p.x;o.ty=p.y;o.tz=p.z;o.tr=p.ry;}
      });
      document.getElementById('duelScore').textContent=scoreText(data.scores);
    });
    socket.on('duelStart',data=>{
      if(!active)return;
      role=data.role; lobby.style.display='none'; voteScreen.style.display='none'; panel.style.display='block';
      action.style.display='none'; toolsWrap.style.display='flex';
      actionReady={gun:true,knife:true};gunButton.disabled=false;knifeButton.disabled=false;
      gunButton.innerHTML='<span>🔫</span>ARMA';knifeButton.innerHTML='<span>🔪</span>CUCHILLO';
      document.getElementById('duelRole').textContent=role==='sheriff'?'🔵 EQUIPO SHERIFF':'🔴 EQUIPO MURDERER';
      document.getElementById('duelRole').style.color=role==='sheriff'?'#60a5fa':'#f87171';
      document.getElementById('duelScore').textContent=scoreText(data.scores);
      myData.x=data.spawn.x;myData.y=data.spawn.y;myData.z=data.spawn.z;myData.ry=data.spawn.ry;myData.vy=0;myData.onGround=false;
      if(myAvatar)myAvatar.visible=true;
      isPaused=false;
      say('Ronda '+data.round+' · '+data.team.toUpperCase());
      actionReady={gun:true,knife:true};
    });
    socket.on('duelTracer',drawDuelTracer);
    socket.on('duelEliminated',data=>{
      if(data.id===socket.id){if(myAvatar)myAvatar.visible=false;role=null;isPaused=true;action.style.display='none';toolsWrap.style.display='none';say('Has sido eliminado. Espera a la siguiente ronda.');}
      else {const o=window.mpOthers&&window.mpOthers[data.id];if(o)o.av.visible=false;}
    });
    socket.on('duelRound',data=>{
      action.style.display='none';toolsWrap.style.display='none';role=null;document.getElementById('duelScore').textContent=scoreText(data.scores);
      say(data.winnerTeam==='sheriff'?'🏆 Punto para el equipo Sheriff':'🏆 Punto para el equipo Murderer');
    });
    socket.on('duelFinished',data=>{
      action.style.display='none';toolsWrap.style.display='none';role=null;document.getElementById('duelRole').textContent=data.winnerTeam==='sheriff'?'🏆 ¡GANA SHERIFF!':'🏆 ¡GANA MURDERER!';
      document.getElementById('duelScore').textContent=scoreText(data.scores);say('Partida terminada. Pulsa salir para volver al menú.');
    });
    socket.on('duelOpponentLeft',()=>{if(!active)return;role=null;action.style.display='none';toolsWrap.style.display='none';say('Un jugador salió. La partida terminó.');});
  });

  const oldLoad=window.loadGameMap;
  window.loadGameMap=function(id){
    if(active)leaveMode();
    if(id!==ID)return oldLoad(id);
    openLobby();
  };
  function joinSelectedMode(){
    if(lobbyStarted)return;
    lobbyStarted=true;window.duelTeamSize=selectedSize;
    oldLoad(ID);
    lobby.querySelector('#duelJoinBtn').disabled=true;
    lobby.querySelector('#duelLobbyStatus').textContent='Conectando y buscando jugadores...';
  }
  lobby.querySelector('#duelJoinBtn').addEventListener('click',joinSelectedMode);
  lobby.querySelector('#duelStartBtn').addEventListener('click',()=>{if(socket&&socket.connected)socket.emit('duelStartRequest');});
  lobby.querySelector('#duelLobbyClose').addEventListener('click',()=>{
    if(lobbyStarted) document.getElementById('leaveGameBtn').click();
    else leaveMode();
    document.getElementById('hubMenu').style.display='grid';
    document.getElementById('gamesView').style.display='block';
    document.getElementById('inGameModal').style.display='none';
  });
  function leaveMode(){
    active=false;role=null;lobbyStarted=false;panel.style.display='none';lobby.style.display='none';voteScreen.style.display='none';action.style.display='none';toolsWrap.style.display='none';window.duelSolidColliders=[];
    if(window.mundos&&window.mundos.world)window.mundos.world.active=false;
  }
  document.getElementById('leaveGameBtn').addEventListener('click',leaveMode);
  const total=GAMES_CATALOG.length;
  document.getElementById('navHome').textContent='Experiencias ('+total+')';
  document.getElementById('gameSearch').placeholder='Buscar entre '+total+' experiencias...';
  const pill=document.createElement('button');pill.className='pill';pill.dataset.cat='PELEA';pill.textContent='Duelos';
  pill.onclick=()=>{document.querySelectorAll('#categoryPills .pill').forEach(x=>x.classList.remove('active'));pill.classList.add('active');selectedCategory='PELEA';renderGamesList(document.getElementById('gameSearch').value,selectedCategory);};
  document.getElementById('categoryPills').appendChild(pill);
})();