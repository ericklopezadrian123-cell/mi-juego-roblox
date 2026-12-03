// graficos.js: sombras suaves, cielo degradado, mejor luz. En Ajustes se puede bajar.
(function () {
  'use strict';
  let altos = true;
  try { altos = localStorage.getItem('sb_graficos') !== 'bajos'; } catch (e) { /* sin almacenamiento */ }

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x57534e, 0.45);
  scene.add(hemi);
  scene.add(dirLight.target);

  const lienzo = document.createElement('canvas');
  lienzo.width = 4; lienzo.height = 256;
  const textura = new THREE.CanvasTexture(lienzo);
  const cielo = new THREE.Mesh(
    new THREE.SphereGeometry(900, 24, 16),
    new THREE.MeshBasicMaterial({ map: textura, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })
  );
  scene.add(cielo);

  function pintarCielo() {
    const base = scene.background && scene.background.getStyle ? scene.background.getStyle() : '#7dd3fc';
    const c = lienzo.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#1e3a8a');
    g.addColorStop(0.5, base);
    g.addColorStop(1, base);
    // de noche (fondo oscuro) no usamos el azul de arriba
    const hsl = {};
    if (scene.background && scene.background.getHSL) scene.background.getHSL(hsl);
    if (hsl.l < 0.25) { g.addColorStop(0, '#020617'); }
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 256);
    textura.needsUpdate = true;
  }

  function aplicar() {
    renderer.setPixelRatio(altos ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = altos;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = altos ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.1;
    ambientLight.intensity = altos ? 0.45 : 0.8;
    hemi.visible = cielo.visible = altos;
    dirLight.castShadow = altos;
    scene.traverse((o) => {
      if (!o.material) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => (m.needsUpdate = true));
    });
  }

  const s = dirLight.shadow;
  s.mapSize.set(2048, 2048);
  s.camera.left = s.camera.bottom = -70;
  s.camera.right = s.camera.top = 70;
  s.camera.near = 20;
  s.camera.far = 400;
  s.bias = -0.0005;
  s.camera.updateProjectionMatrix();

  const dibujar = renderer.render.bind(renderer);
  renderer.render = function (sc, cam) {
    cielo.position.copy(cam.position);
    // las sombras siguen al jugador
    dirLight.position.set(myData.x + 60, myData.y + 110, myData.z + 45);
    dirLight.target.position.set(myData.x, myData.y, myData.z);
    dibujar(sc, cam);
  };

  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    cargarAntes(id);
    pintarCielo();
    scene.traverse((o) => {
      if (o.isMesh && o !== cielo && o.material && !o.material.isMeshBasicMaterial) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  };

  const fila = document.createElement('div');
  fila.className = 'setting-item';
  fila.innerHTML = '<label>Gráficos (si se traba, usa Bajos)</label><select id="selGraficos"><option value="altos">Altos</option><option value="bajos">Bajos</option></select>';
  document.getElementById('settingsPanel').appendChild(fila);
  const sel = document.getElementById('selGraficos');
  sel.value = altos ? 'altos' : 'bajos';
  sel.onchange = () => {
    altos = sel.value === 'altos';
    try { localStorage.setItem('sb_graficos', sel.value); } catch (e) { /* sin almacenamiento */ }
    aplicar();
  };

  pintarCielo();
  aplicar();
})();
