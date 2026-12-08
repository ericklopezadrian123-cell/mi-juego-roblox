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
  let actionReady = true, lobbyStarted = false;
  const css = document.createElement('style');
  css.textContent = `
    #duelPanel{position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:16;display:none;min-width:230px;max-width:92vw;padding:10px 16px;border:1px solid #ffffff55;border-radius:14px;background:#0f172add;color:#fff;text-align:center;font:800 14px/1.4 system-ui;pointer-events:none}
    #duelRole{font-size:18px;color:#fbbf24}#duelAction{display:none;min-width:92px;height:58px;padding:0 14px;border:2px solid #ffffff66;border-radius:15px;background:#2563eb;color:white;font-weight:900;touch-action:none}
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
  document.querySelector('.action-pad').prepend(action);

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

  function colliderOnly(x,y,z,w,h,d) {
    platforms.push({minX:x-w/2,maxX:x+w/2,minY:y,maxY:y+h,minZ:z-d/2,maxZ:z+d/2,isLava:false});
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
  function buildArena(mapId) {
    if(window.mundos&&window.mundos.world) window.mundos.world.active=false;
    clearMapObjects();
    const themes={
      forest:{sky:0x9bd7ee,ground:'#477a45',floor:0x477a45,wall:0x36533c},
      city:{sky:0x64748b,ground:'#475569',floor:0x475569,wall:0x1e293b},
      mansion:{sky:0x9ca3af,ground:'#52734d',floor:0x52734d,wall:0x334155},
      desert:{sky:0xfbbf24,ground:'#d6a34a',floor:0xd6a34a,wall:0x92400e},
      snow:{sky:0x7dd3fc,ground:'#e2e8f0',floor:0xe2e8f0,wall:0x64748b}
    };
    const t=themes[mapId]||themes.forest;
    scene.background=new THREE.Color(t.sky); fog.color=new THREE.Color(t.sky); fog.near=130; fog.far=620;
    createBlock(0,-.5,0,190,1,190,t.floor,true,t.ground);
    createPerimeterWalls(190,t.wall);
    if(mapId==='forest'){
      // senderos, arroyo y claro central
      createBlock(0,.04,0,15,.08,170,0xc8ad7f);
      createBlock(0,.06,0,170,.08,12,0xc8ad7f);
      createBlock(-44,.08,0,7,.1,170,0x38a3c5);
      for(let x=-78;x<=78;x+=26) for(let z=-78;z<=78;z+=26) if(Math.hypot(x,z)>36) addTree(x,z,1+(Math.abs(x+z)%3)*.12,(x+z+200)%3);
      [[-23,-22],[24,-25],[-26,28],[29,25],[0,-62],[0,63]].forEach(([x,z],i)=>addRock(x,z,.8+(i%3)*.18));
      addBench(-12,12); addBench(14,-12);
      for(let x=-65;x<=65;x+=22) for(let z=-65;z<=65;z+=28) addFlowerPatch(x,z);
    } else if(mapId==='city'){
      // Avenidas cruzadas, rascacielos y calles iluminadas como la miniatura nocturna.
      createBlock(0,.04,0,24,.08,190,0x1e293b);
      createBlock(0,.06,0,190,.08,20,0x1e293b);
      createBlock(-7,.12,0,1,.12,190,0xfbbf24); createBlock(7,.12,0,1,.12,190,0xfbbf24);
      createBlock(0,.12,-7,190,.12,1,0xfbbf24); createBlock(0,.12,7,190,.12,1,0xfbbf24);
      [[-55,-58,25,48,22,0x475569],[-18,-62,22,66,20,0x334155],[22,-58,27,42,22,0x64748b],[58,-58,23,57,20,0x475569],[-58,55,26,60,22,0x334155],[-20,58,23,43,20,0x64748b],[20,58,28,70,22,0x475569],[58,55,22,48,20,0x334155]].forEach(a=>addCityTower(...a));
      for(let x=-75;x<=75;x+=25){addLamp(x,-13);addLamp(x,13);}
      addBench(-12,30); addBench(12,-30);
    } else if(mapId==='mansion') {
      // Palacio central, torres, jardines simétricos y camino de entrada.
      createBlock(0,.05,0,20,.1,160,0xcbd5e1); createBlock(0,.06,0,160,.1,18,0xcbd5e1);
      addPalace(0,-43);
      for(let x of [-55,55]) for(let z of [-55,35]) addHouse(x,z,0xfef3c7);
      for(let x=-78;x<=78;x+=26){addTree(x,-78,.9);addTree(x,78,.9);}
      for(let z=-52;z<=52;z+=26){addLamp(-22,z);addLamp(22,z);}
      for(let x=-65;x<=65;x+=22){addFlowerPatch(x,5);}
      addBench(-13,28);addBench(13,28);
    } else if(mapId==='desert') {
      // Dunas, pirámides y ruinas de piedra bajo el sol.
      createBlock(0,.04,0,18,.08,180,0xfbbf24); createBlock(0,.06,0,180,.08,14,0xf59e0b);
      for(let x=-75;x<=75;x+=30) for(let z=-75;z<=75;z+=30) if(Math.hypot(x,z)>40) addRock(x,z,1.25);
      addPyramid(-53,-48,34,0xc18a45); addPyramid(53,45,28,0xd6a35b); addPyramid(0,67,20,0xb7793d);
      addHouse(-55,48,0xfde68a); addHouse(55,-48,0xfcd34d);
      for(let x=-70;x<=70;x+=35){addLamp(x,-18);addLamp(x,18);}
      addBench(-15,22);addBench(15,-22);
    } else if(mapId==='snow') {
      // Cumbres nevadas alrededor de una pista central, pinos y cabañas alpinas.
      createBlock(0,.04,0,18,.08,180,0xf8fafc); createBlock(0,.06,0,180,.08,14,0xe2e8f0);
      [[-75,-72,54],[-42,-78,42],[5,-82,62],[48,-76,48],[78,-35,55],[-78,30,48],[-48,76,52],[42,78,58],[78,55,42]].forEach(a=>addSnowPeak(...a));
      for(let x=-70;x<=70;x+=28) for(let z=-70;z<=70;z+=28) if(Math.hypot(x,z)>45) addTree(x,z,.85);
      addCabin(-45,-42); addCabin(45,42);
      [[-25,-22],[25,-22],[-25,24],[25,24],[0,-65],[0,65]].forEach(([x,z],i)=>addRock(x,z,.9+(i%2)*.2));
      for(let x=-70;x<=70;x+=35){addLamp(x,-18);addLamp(x,18);}
      addBench(-14,22);addBench(14,-22);
    }
    checkpointPos={x:0,y:2,z:0}; camDistance=12; camPitch=.38;
    respawnPlayer();
    if(window.mundos&&window.mundos.world){window.mundos.world.active=true;window.mundos.world.killY=-20;}
    scene.traverse(o=>{if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true;}});
  }
  function doAction() {
    if(!active||!socket||!socket.connected||!role||!actionReady||isPaused||myAvatar.visible===false)return;
    const others=window.mpOthers||{};let target=null,best=Infinity;
    for(const id in others){const o=others[id];if(!o.av.visible||o.duelTeam===role)continue;const p=o.av.position,d=Math.hypot(p.x-myData.x,p.z-myData.z);if(d<best){best=d;target=p;}}
    if(target)myData.ry=Math.atan2(target.x-myData.x,target.z-myData.z);
    socket.emit('duelAction',{ry:myData.ry});
    actionReady=false; setTimeout(()=>{actionReady=true;},750);
  }
  action.addEventListener('pointerdown',e=>{e.preventDefault();doAction();});
  window.addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&document.activeElement!==document.getElementById('chatInput'))doAction();});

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
      action.style.display='block'; action.textContent=role==='sheriff'?'⭐ SHERIFF · ACCIÓN':'🔴 MURDERER · ACCIÓN';
      document.getElementById('duelRole').textContent=role==='sheriff'?'🔵 EQUIPO SHERIFF':'🔴 EQUIPO MURDERER';
      document.getElementById('duelRole').style.color=role==='sheriff'?'#60a5fa':'#f87171';
      document.getElementById('duelScore').textContent=scoreText(data.scores);
      myData.x=data.spawn.x;myData.y=data.spawn.y;myData.z=data.spawn.z;myData.ry=data.spawn.ry;myData.vy=0;myData.onGround=false;
      if(myAvatar)myAvatar.visible=true;
      isPaused=false;
      say('Ronda '+data.round+' · '+data.team.toUpperCase());
      actionReady=true;
    });
    socket.on('duelEliminated',data=>{
      if(data.id===socket.id){if(myAvatar)myAvatar.visible=false;role=null;isPaused=true;action.style.display='none';say('Has sido eliminado. Espera a la siguiente ronda.');}
      else {const o=window.mpOthers&&window.mpOthers[data.id];if(o)o.av.visible=false;}
    });
    socket.on('duelRound',data=>{
      action.style.display='none';role=null;document.getElementById('duelScore').textContent=scoreText(data.scores);
      say(data.winnerTeam==='sheriff'?'🏆 Punto para el equipo Sheriff':'🏆 Punto para el equipo Murderer');
    });
    socket.on('duelFinished',data=>{
      action.style.display='none';role=null;document.getElementById('duelRole').textContent=data.winnerTeam==='sheriff'?'🏆 ¡GANA SHERIFF!':'🏆 ¡GANA MURDERER!';
      document.getElementById('duelScore').textContent=scoreText(data.scores);say('Partida terminada. Pulsa salir para volver al menú.');
    });
    socket.on('duelOpponentLeft',()=>{if(!active)return;role=null;action.style.display='none';say('Un jugador salió. La partida terminó.');});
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
    active=false;role=null;lobbyStarted=false;panel.style.display='none';lobby.style.display='none';voteScreen.style.display='none';action.style.display='none';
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