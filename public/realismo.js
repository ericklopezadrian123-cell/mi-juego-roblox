// realismo.js: capa visual global para personajes, animaciones, materiales y catálogo.
// Se carga al final para mejorar las experiencias existentes sin sustituir sus sistemas.
(function () {
  'use strict';

  const estilo = document.createElement('style');
  estilo.textContent = `
    #avatarsPanel .shop-card {
      position: relative; overflow: hidden; border-radius: 16px;
      border: 1px solid #dbe3ef; background: linear-gradient(160deg,#fff 0%,#f1f5f9 100%);
      box-shadow: 0 8px 22px rgba(15,23,42,.08); transition: transform .18s ease,box-shadow .18s ease;
      min-height: 208px;
    }
    #avatarsPanel .shop-card:before {
      content:""; position:absolute; inset:0 0 auto; height:4px;
      background:linear-gradient(90deg,#38bdf8,#6366f1,#c084fc);
    }
    #avatarsPanel .shop-card:hover { transform:translateY(-3px); box-shadow:0 14px 28px rgba(15,23,42,.14); }
    #avatarsPanel .item-swatch {
      width:88px;height:88px;border-radius:22px;font-size:2.25rem;
      border:1px solid rgba(15,23,42,.12); box-shadow:inset 0 2px 8px rgba(255,255,255,.45),0 8px 16px rgba(15,23,42,.12);
      background-image:linear-gradient(145deg,rgba(255,255,255,.28),rgba(15,23,42,.12));
    }
    #avatarsPanel .item-title { min-height:2.3em; display:flex;align-items:center;justify-content:center; }
    #avatarsPanel .item-btn { border-radius:11px; padding:10px; box-shadow:0 3px 0 rgba(15,23,42,.12); }
    #catalogoRealistaSearch {
      width:100%;padding:12px 15px;margin:0 0 12px;border:1px solid #cbd5e1;border-radius:12px;
      background:#fff;color:#0f172a;font-weight:650;outline:none;
    }
    #catalogoRealistaSearch:focus { border-color:#3b82f6;box-shadow:0 0 0 3px rgba(59,130,246,.14); }
    #catalogoRealistaEstado { color:#64748b;font-size:.78rem;font-weight:700;margin:0 0 10px; }
    @media(max-width:480px) {
      #avatarsPanel .shop-card { padding:10px 8px; min-height:198px; }
      #avatarsPanel .item-swatch { width:72px;height:72px; }
    }
  `;
  document.head.appendChild(estilo);

  // Más detalle en los avatares clásicos: articulaciones, manos, cuello, calzado y rostro.
  const crearAvatarOriginal = window.createAvatar;
  if (typeof crearAvatarOriginal === 'function') {
    window.createAvatar = function (colorHex, name) {
      const avatar = crearAvatarOriginal(colorHex, name);
      if (!avatar || avatar.userData.realismoAplicado) return avatar;
      const u = avatar.userData;
      if (u.jointedRig) {
        u.realismoAplicado = true;
        avatar.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && m.isMeshStandardMaterial) { m.roughness = Math.max(0.45, m.roughness == null ? 0.7 : m.roughness); m.needsUpdate = true; }
          });
          obj.castShadow = true;
        });
        return avatar;
      }
      const mat = (color, roughness, metalness) => new THREE.MeshStandardMaterial({
        color, roughness: roughness == null ? 0.72 : roughness, metalness: metalness || 0
      });
      const esfera = (parent, x, y, z, sx, sy, sz, material, segments) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, segments || 12, segments || 10), material);
        m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow = true; parent.add(m); return m;
      };
      const cilindro = (parent, x, y, z, rt, rb, h, material) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),material);
        m.position.set(x,y,z); m.castShadow = true; parent.add(m); return m;
      };

      // Cuello y unión de hombros, manteniendo el estilo de bloques de STUDIO BLOX.
      cilindro(avatar,0,2.16,0,0.23,0.25,0.34,mat(customColors.skin));
      esfera(avatar,-0.64,2.02,0,0.27,0.27,0.27,mat(customColors.skin));
      esfera(avatar,0.64,2.02,0,0.27,0.27,0.27,mat(customColors.skin));

      // Manos y puños como hijos de los brazos para acompañar cada animación.
      [u.leftArm,u.rightArm].forEach((arm) => {
        if (!arm) return;
        esfera(arm,0,-0.69,0.015,0.235,0.22,0.245,mat(customColors.skin));
        const puño = new THREE.Mesh(new THREE.BoxGeometry(0.47,0.16,0.51),mat(colorHex,0.8));
        puño.position.y = -0.43; arm.add(puño);
        esfera(arm,0,0.48,0,0.24,0.22,0.25,mat(customColors.skin));
      });

      // Rodilleras y tenis unidos a las piernas.
      [u.leftLeg,u.rightLeg].forEach((leg) => {
        if (!leg) return;
        esfera(leg,0,0.12,0.015,0.255,0.22,0.275,mat(customColors.legs));
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.57,0.24,0.76),mat(0x1f2937,0.48));
        shoe.position.set(0,-0.34,0.12); shoe.castShadow = true; leg.add(shoe);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.58,0.07,0.77),mat(0xe5e7eb,0.85));
        sole.position.set(0,-0.45,0.12); leg.add(sole);
      });

      // Rasgos faciales discretos con brillo para dar volumen a la cara original.
      const eyeMat = mat(0x111827,0.25);
      const shineMat = mat(0xffffff,0.2);
      [-0.19,0.19].forEach((x) => {
        esfera(avatar,x,2.69,0.438,0.055,0.075,0.025,eyeMat,10);
        esfera(avatar,x-0.012,2.72,0.461,0.018,0.022,0.012,shineMat,8);
      });
      esfera(avatar,0,2.51,0.445,0.045,0.035,0.025,mat(0x9a5b42),8);

      // Costuras decorativas del torso y un emblema frontal.
      const ribete = new THREE.Mesh(new THREE.BoxGeometry(1.22,0.07,0.67),mat(0xffffff,0.8));
      ribete.position.set(0,0.92,0); ribete.material.transparent = true; ribete.material.opacity = 0.22; avatar.add(ribete);
      const emblema = new THREE.Mesh(new THREE.CircleGeometry(0.13,12),mat(0xf8fafc,0.6));
      emblema.position.set(0,1.55,0.333); avatar.add(emblema);

      // Sombra suave individual que ayuda a leer la posición del personaje.
      const sombra = new THREE.Mesh(
        new THREE.CircleGeometry(0.78,20),
        new THREE.MeshBasicMaterial({color:0x0f172a,transparent:true,opacity:0.16,depthWrite:false})
      );
      sombra.rotation.x = -Math.PI/2; sombra.position.y = 0.025; avatar.add(sombra);
      u.realismoAplicado = true;
      u.sombraRealista = sombra;
      avatar.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.isMeshStandardMaterial) {
            m.roughness = Math.max(0.38, m.roughness == null ? 0.7 : m.roughness);
            m.needsUpdate = true;
          }
          obj.castShadow = true;
        });
      });
      return avatar;
    };
  }

  // Suaviza las transiciones de caminar/saltar sin cambiar las poses de los emotes.
  const animarOriginal = window.animateLimbs;
  if (typeof animarOriginal === 'function') {
    window.animateLimbs = function (avatar, moving, grounded) {
      if (!avatar || !avatar.userData) return animarOriginal(avatar,moving,grounded);
      const u = avatar.userData;
      const partes = [u.leftArm,u.rightArm,u.leftLeg,u.rightLeg].filter(Boolean);
      const antes = partes.map((p) => p.rotation.x);
      animarOriginal(avatar,moving,grounded);
      const objetivos = partes.map((p) => p.rotation.x);
      const factor = moving || !grounded ? 0.42 : 0.32;
      partes.forEach((p,i) => { p.rotation.x = antes[i] + (objetivos[i]-antes[i])*factor; });
      if (u.sombraRealista) {
        const escala = grounded ? 1 : Math.max(0.58,1-Math.min(0.42,Math.abs(avatar.position.y)*0.025));
        u.sombraRealista.scale.set(escala,escala,1);
      }
    };
  }

  // Buscador instantáneo y contador en el catálogo ya existente.
  function instalarBuscador() {
    const grid = document.getElementById('shopGrid');
    if (!grid || document.getElementById('catalogoRealistaSearch')) return;
    const search = document.createElement('input');
    search.id = 'catalogoRealistaSearch';
    search.type = 'search';
    search.placeholder = '🔎 Buscar accesorios, ropa, sombreros y colores...';
    search.setAttribute('aria-label','Buscar accesorios del catálogo');
    const estado = document.createElement('div');
    estado.id = 'catalogoRealistaEstado';
    grid.parentNode.insertBefore(search,grid);
    grid.parentNode.insertBefore(estado,grid);
    const filtrar = () => {
      const q = search.value.trim().toLocaleLowerCase('es');
      let visibles = 0;
      grid.querySelectorAll('.shop-card').forEach((card) => {
        const coincide = !q || card.textContent.toLocaleLowerCase('es').includes(q);
        card.style.display = coincide ? '' : 'none';
        if (coincide) visibles++;
      });
      estado.textContent = visibles + (visibles === 1 ? ' accesorio visible' : ' accesorios visibles');
    };
    search.addEventListener('input',filtrar);
    const renderOriginal = window.renderShopCatalog;
    if (typeof renderOriginal === 'function') {
      window.renderShopCatalog = function () {
        renderOriginal();
        filtrar();
      };
    }
    const renderActual = window.renderShopCatalog;
    if (typeof renderActual === 'function') {
      const observer = new MutationObserver(filtrar);
      observer.observe(grid,{childList:true});
    }
    filtrar();
  }

  // Ajustes visuales moderados para que el dispositivo móvil no tenga que dibujar de más.
  function pulirMateriales() {
    if (typeof scene === 'undefined') return;
    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m || !m.isMeshStandardMaterial) return;
        if (m.roughness == null) m.roughness = 0.72;
        if (m.metalness == null) m.metalness = 0.04;
        m.needsUpdate = true;
      });
    });
  }

  const cargarMapaOriginal = window.loadGameMap;
  if (typeof cargarMapaOriginal === 'function') {
    window.loadGameMap = function (id) {
      cargarMapaOriginal(id);
      pulirMateriales();
    };
  }

  instalarBuscador();
  // Si el catálogo se abre después del inicio, conserva el buscador instalado.
  document.addEventListener('DOMContentLoaded',instalarBuscador,{once:true});
})();
