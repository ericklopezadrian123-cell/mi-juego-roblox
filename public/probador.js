// probador.js: buscador del catálogo y vista 3D del personaje (también la usa perfil.js).
(function () {
  'use strict';
  const estilo = document.createElement('style');
  estilo.textContent = `
    #avCols{display:flex;gap:14px;align-items:flex-start}
    #avIzq{flex:1;min-width:0}
    #probador{position:sticky;top:0;width:clamp(210px,28vw,320px);flex:none;background:#111827;color:#fff;border-radius:14px;padding:10px;text-align:center;z-index:5}
    #probadorVista{height:340px;border-radius:10px;overflow:hidden;touch-action:none;cursor:grab;background:linear-gradient(#60a5fa,#dbeafe 70%,#94a3b8 70%,#64748b);color:#0f172a}
    #probadorVista canvas{display:block}
    #probadorTexto{font-size:.8rem;margin:8px 0;min-height:2.4em}
    #probador button{border:0;border-radius:8px;padding:8px 12px;margin:2px;font-weight:800;color:#fff;background:#2563eb;cursor:pointer}
    #buscarItem{width:100%;padding:12px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:1rem;margin-bottom:10px;user-select:text;touch-action:auto}
    .shop-card{cursor:pointer}
    .shop-card.probando{outline:3px solid #f59e0b}
    @media (max-width:640px){
      #avCols{flex-direction:column;align-items:stretch}
      #probador{order:-1;width:100%;top:-18px;padding:8px}
      #probadorVista{height:165px}
      #probadorTexto{min-height:0;margin:4px 0;font-size:.72rem}
      #probador button{padding:5px 12px}
    }
  `;
  document.head.appendChild(estilo);

  // ---------- Armar las dos columnas ----------
  const panel = document.getElementById('avatarsPanel');
  const cols = document.createElement('div');
  cols.id = 'avCols';
  const izq = document.createElement('div');
  izq.id = 'avIzq';
  ['questsSubView', 'buySubView', 'customSubView'].forEach((id) => izq.appendChild(document.getElementById(id)));
  const caja = document.createElement('div');
  caja.id = 'probador';
  caja.innerHTML = `<div id="probadorVista"></div><div id="probadorTexto"></div>
    <button type="button" data-giro="-1">⟲</button><button type="button" id="probadorReset">De frente</button><button type="button" data-giro="1">⟳</button>`;
  cols.append(izq, caja);
  panel.appendChild(cols);

  // ---------- Buscador ----------
  const buscar = document.createElement('input');
  buscar.id = 'buscarItem';
  buscar.type = 'search';
  buscar.placeholder = '🔍 Buscar accesorio (ej: gorra azul)';
  buscar.autocomplete = 'off';
  document.getElementById('buySubView').prepend(buscar);
  const nada = document.createElement('p');
  nada.textContent = 'No encontré nada con ese nombre.';
  nada.style.display = 'none';
  document.getElementById('shopGrid').after(nada);

  let probando = null; // artículo que te estás probando sin comprar
  const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  function filtrar() {
    const palabras = limpio(buscar.value).split(/\s+/).filter(Boolean);
    const lista = SHOP_ITEMS.filter((it) => selectedShopType === 'ALL' || it.type === selectedShopType);
    const cartas = document.getElementById('shopGrid').children;
    let visibles = 0;
    lista.forEach((item, i) => {
      const carta = cartas[i];
      if (!carta) return;
      const texto = limpio(item.name + ' ' + item.catLabel);
      const si = palabras.every((p) => texto.includes(p));
      carta.style.display = si ? '' : 'none';
      carta.classList.toggle('probando', probando === item);
      if (si) visibles++;
      carta.onclick = (e) => {
        if (e.target.closest('.item-btn')) { probando = null; return; }
        probando = item;
        filtrar();
      };
    });
    nada.style.display = visibles ? 'none' : 'block';
  }
  const pintarAntes = window.renderShopCatalog;
  window.renderShopCatalog = function () {
    pintarAntes();
    filtrar();
  };
  buscar.addEventListener('input', filtrar);
  buscar.addEventListener('keydown', (e) => e.stopPropagation());

  // ---------- Personalizar: tus accesorios ----------
  const mios = document.createElement('div');
  mios.id = 'misCosas';
  document.getElementById('customSubView').appendChild(mios);
  // las listas desplegables ya no hacen falta
  ['Hat', 'Shirt', 'Shoes', 'Gear'].forEach((t) => (document.getElementById('equip' + t + 'Select').closest('.custom-field').style.display = 'none'));
  estilo.textContent += `
    #misCosas h4{margin:14px 0 8px;color:#0f172a}
    .mc-grupo{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
    .mc-item{border:2px solid #e5e7eb;border-radius:12px;background:#fff;color:#111827;padding:8px 4px;font-size:.72rem;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}
    .mc-item span{font-size:1.5rem;border-radius:8px;width:44px;height:44px;display:flex;align-items:center;justify-content:center}
    .mc-item.puesto{border-color:#16a34a;background:#dcfce7}
    .mc-item.bloqueado{opacity:.55}
  `;
  const GRUPOS = [['HAT', 'Sombreros', 'hat_none'], ['SHIRT', 'Ropa', 'shirt_basic'], ['SHOES', 'Zapatos', 'shoes_none'], ['GEAR', 'Accesorios', 'gear_none']];

  function ficha(item) {
    const tiene = ownedItemIds.includes(item.id);
    const puesto = equippedItems[item.type] === item.id;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mc-item' + (puesto ? ' puesto' : '') + (tiene ? '' : ' bloqueado');
    b.dataset.id = item.id;
    const dibujo = document.createElement('span');
    dibujo.style.background = item.color;
    dibujo.textContent = item.icon;
    const nombre = document.createElement('div');
    nombre.textContent = item.name;
    const estado = document.createElement('small');
    estado.textContent = !tiene ? '🔒 Nova Plus' : puesto ? '✅ Puesto' : 'Poner';
    b.append(dibujo, nombre, estado);
    b.onclick = () => {
      if (!tiene) { document.getElementById('navPlus').click(); return; }
      equippedItems[item.type] = item.id;
      applyAvatarCustomization();
      window.renderShopCatalog();
      window.renderCustomizeControls();
    };
    return b;
  }

  function pintarMios() {
    mios.textContent = '';
    GRUPOS.forEach(([tipo, titulo, base]) => {
      const h = document.createElement('h4');
      h.textContent = titulo;
      const grupo = document.createElement('div');
      grupo.className = 'mc-grupo';
      // lo que ya tienes, más los de Nova Plus (con candado si no lo tienes)
      const lista = SHOP_ITEMS.filter((it) => it.type === tipo && (it.plus || ownedItemIds.includes(it.id)));
      lista.sort((x, y) => (y.id === base) - (x.id === base) || !!y.plus - !!x.plus);
      grupo.append(...lista.map(ficha));
      mios.append(h, grupo);
    });
  }
  const controlesAntes = window.renderCustomizeControls;
  window.renderCustomizeControls = function () {
    controlesAntes();
    pintarMios();
  };
  document.getElementById('modeCustomBtn').addEventListener('click', pintarMios);

  // ---------- Vista 3D ----------
  // crea un cuadro 3D dentro de "vista"; aspecto() dice qué ropa y colores mostrar
  window.crearVisor = function (vista, aspecto) {
    let motor = null, escena, camara, muneco = null, firma = '', ancho = 0, alto = 0, falló = false;
    let giro = 0.35, inclinacion = 0.05, dedo = null, x0 = 0, y0 = 0;

    vista.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dedo = e.pointerId; x0 = e.clientX; y0 = e.clientY;
      try { vista.setPointerCapture(dedo); } catch (err) { /* navegador antiguo */ }
    });
    vista.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dedo) return;
      giro += (e.clientX - x0) * 0.012;
      inclinacion = Math.max(-0.5, Math.min(1.1, inclinacion + (e.clientY - y0) * 0.008));
      x0 = e.clientX; y0 = e.clientY;
    });
    ['pointerup', 'pointercancel'].forEach((n) => vista.addEventListener(n, () => (dedo = null)));

    function iniciar() {
      motor = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      motor.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      vista.appendChild(motor.domElement);
      escena = new THREE.Scene();
      escena.add(new THREE.AmbientLight(0xffffff, 0.75));
      const sol = new THREE.DirectionalLight(0xffffff, 0.7);
      sol.position.set(4, 8, 6);
      escena.add(sol);
      camara = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    }

    function liberar(grupo) {
      grupo.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
    }

    function vestir(a) {
      const nueva = JSON.stringify(a);
      if (nueva === firma) return;
      firma = nueva;
      if (muneco) { escena.remove(muneco); liberar(muneco); }
      const antes = equippedItems, coloresAntes = customColors;
      try {
        equippedItems = a.eq; // solo mientras se arma el muñeco de la vista
        customColors = a.colores;
        const camisa = getItemById(a.eq.SHIRT);
        muneco = createAvatar(camisa.style === 'basic' ? a.colores.torso : camisa.color, '');
      } finally {
        equippedItems = antes;
        customColors = coloresAntes;
      }
      muneco.children.filter((h) => h.isSprite).forEach((h) => muneco.remove(h));
      escena.add(muneco); // lo saca del mundo y lo pone solo en la vista
    }

    function cuadro() {
      requestAnimationFrame(cuadro);
      if (falló || inActiveGame && !vista.closest('#perfilFondo') || !vista.offsetParent) return;
      const a = aspecto();
      if (!a) return;
      try {
        if (!motor) iniciar();
        if (vista.clientWidth !== ancho || vista.clientHeight !== alto) {
          ancho = vista.clientWidth; alto = vista.clientHeight;
          motor.setSize(ancho, alto);
          camara.aspect = ancho / alto;
          camara.updateProjectionMatrix();
        }
        vestir(a);
        muneco.rotation.y = giro;
        if (window.animarMuneco) window.animarMuneco(muneco, a);
        const d = 7.2;
        camara.position.set(0, 1.85 + Math.sin(inclinacion) * d, Math.cos(inclinacion) * d);
        camara.lookAt(0, 1.85, 0);
        motor.render(escena, camara);
      } catch (e) {
        falló = true;
        console.error('visor:', e);
        vista.textContent = 'La vista 3D no se pudo abrir en este dispositivo.';
      }
    }
    cuadro();
    return {
      girar: (n) => (giro += n * Math.PI / 4),
      frente: () => { giro = 0; inclinacion = 0.05; }
    };
  };

  // el probador del catálogo
  const vista = document.getElementById('probadorVista');
  const texto = document.getElementById('probadorTexto');
  const visor = window.crearVisor(vista, () => {
    const puesto = Object.assign({}, equippedItems);
    if (probando) puesto[probando.type] = probando.id;
    texto.textContent = probando
      ? 'Probando: ' + probando.name + (ownedItemIds.includes(probando.id) ? '' : probando.plus ? ' (⭐ exclusivo de Nova Plus)' : ' (' + conComas(probando.price) + ' Rotbux)')
      : 'Desliza para girar. Toca un artículo para probártelo.';
    return { eq: puesto, colores: customColors, catalogo: true };
  });
  caja.querySelectorAll('[data-giro]').forEach((b) => (b.onclick = () => visor.girar(Number(b.dataset.giro))));
  document.getElementById('probadorReset').onclick = visor.frente;
  // al salir del catálogo se quita lo que te estabas probando
  setInterval(() => { if (!vista.offsetParent) probando = null; }, 500);
})();
