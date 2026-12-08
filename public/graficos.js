// Tres niveles de gráficos: Bajo, Medio y Alto.
(function () {
  'use strict';
  let nivel = 'bajo';
  try {
    const guardado = localStorage.getItem('sb_graficos');
    if (['bajo','medio','alto'].includes(guardado)) nivel = guardado;
  } catch (e) {}

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x57534e, 0.55);
  scene.add(hemi);
  scene.add(dirLight.target);
  const lienzo = document.createElement('canvas');
  lienzo.width=4; lienzo.height=256;
  const textura = new THREE.CanvasTexture(lienzo);
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(900,24,16),
    new THREE.MeshBasicMaterial({map:textura,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));
  scene.add(cielo);

  function pintarCielo(){
    const base=scene.background&&scene.background.getStyle?scene.background.getStyle():'#7dd3fc';
    const c=lienzo.getContext('2d'),g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#1e3a8a');g.addColorStop(.5,base);g.addColorStop(1,base);
    const hsl={};if(scene.background&&scene.background.getHSL)scene.background.getHSL(hsl);
    if(hsl.l<.25)g.addColorStop(0,'#020617');
    c.fillStyle=g;c.fillRect(0,0,4,256);textura.needsUpdate=true;
  }
  function aplicar(){
    const bajo=nivel==='bajo',alto=nivel==='alto';
    renderer.setPixelRatio(bajo?1:Math.min(window.devicePixelRatio||1,alto?1.5:1.25));
    renderer.setSize(window.innerWidth,window.innerHeight);
    renderer.shadowMap.enabled=alto;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.toneMapping=bajo?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.08;
    ambientLight.intensity = bajo ? 0.8 : (alto ? 0.48 : 0.66);
    hemi.visible=!bajo;cielo.visible=!bajo;
    dirLight.castShadow=alto;
    dirLight.shadow.mapSize.set(alto?1024:512,alto?1024:512);
    scene.traverse(o=>{
      if(!o.isMesh||!o.material)return;
      o.castShadow=alto;
      o.receiveShadow=alto;
      (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m)m.needsUpdate=true;});
    });
  }
  const s=dirLight.shadow;
  s.camera.left=s.camera.bottom=-90;s.camera.right=s.camera.top=90;
  s.camera.near=1;s.camera.far=320;s.bias=-.0005;s.camera.updateProjectionMatrix();
  const renderOriginal=renderer.render.bind(renderer);
  renderer.render=function(sc,cam){
    if(cielo.visible)cielo.position.copy(cam.position);
    if(nivel==='alto'){
      dirLight.position.set(myData.x+60,myData.y+110,myData.z+45);
      dirLight.target.position.set(myData.x,myData.y,myData.z);
    }
    renderOriginal(sc,cam);
  };
  const loadOriginal=window.loadGameMap;
  window.loadGameMap=function(id){loadOriginal(id);pintarCielo();aplicar();};
  const fila=document.createElement('div');fila.className='setting-item';
  fila.innerHTML='<label for="selGraficos">Calidad gráfica</label><select id="selGraficos"><option value="bajo">Bajo · Rendimiento</option><option value="medio">Medio · Luz nítida</option><option value="alto">Alto · Sombras y realismo</option></select>';
  document.getElementById('settingsPanel').appendChild(fila);
  const nota=document.createElement('p');nota.style.cssText='font-size:.8rem;color:#64748b;margin:4px 0 12px';nota.textContent='Alto usa sombras dinámicas y puede reducir los FPS en tabletas.';fila.after(nota);
  const sel=document.getElementById('selGraficos');sel.value=nivel;
  sel.addEventListener('change',()=>{nivel=sel.value;try{localStorage.setItem('sb_graficos',nivel);}catch(e){}aplicar();});
  window.addEventListener('resize',aplicar);
  pintarCielo();aplicar();
})();