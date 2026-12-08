// lujo.js: tres accesorios carísimos y animados.
(function () {
  'use strict';
  const LUJO = [
    { id: 'hat_lujo_morado', type: 'HAT', catLabel: 'Sombrero', name: 'Sombrero Morado Supremo 💎', price: 10000000, color: '#7e22ce', icon: '🎩', style: 'lujo_morado' },
    { id: 'shoes_lujo_alados', type: 'SHOES', catLabel: 'Zapatos', name: 'Zapatos Alados Reales 💎', price: 20000000, color: '#f8fafc', icon: '👟', style: 'lujo_alados' },
    { id: 'gear_lujo_dragon', type: 'GEAR', catLabel: 'Accesorio', name: 'Dragón Esmeralda 💎', price: 30000000, color: '#10b981', icon: '🐉', style: 'lujo_dragon' }
  ];
  SHOP_ITEMS.splice(1, 0, ...LUJO); // arriba en el catálogo (el primero sigue siendo "Sin Sombrero")

  const armarAntes = window.buildCosmeticMeshes;
  window.buildCosmeticMeshes = function (avatar) {
    armarAntes(avatar);
    const g = avatar.userData.cosmeticsGroup;
    const material = (color, brillo, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, emissive: brillo || 0x000000, metalness: 0.6, roughness: 0.25 }, extra));
    function pieza(padre, geo, mat, x, y, z) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      padre.add(m);
      return m;
    }
    const caja = (padre, w, h, d, mat, x, y, z) => pieza(padre, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
    function grupo(padre, x, y, z) {
      const n = new THREE.Group();
      n.position.set(x, y, z);
      padre.add(n);
      return n;
    }
    // la animación corre cada vez que se dibuja la pieza (en el juego y en el probador)
    const animar = (malla, f) => (malla.onBeforeRender = () => f(performance.now() / 1000));
    const oro = material(0xfacc15, 0x713f12);

    if (getItemById(equippedItems.HAT).style === 'lujo_morado') {
      const sombrero = grupo(g, 0, 0.83, 0); // eleva todo el sombrero hasta apoyarlo sobre la cabeza R6.
      const morado = material(0x7e22ce, 0x3b0764);
      pieza(sombrero, new THREE.CylinderGeometry(0.8, 0.8, 0.09, 24), morado, 0, 3.09, 0);
      pieza(sombrero, new THREE.CylinderGeometry(0.46, 0.5, 0.75, 24), morado, 0, 3.5, 0);
      pieza(sombrero, new THREE.CylinderGeometry(0.52, 0.52, 0.16, 24), oro, 0, 3.24, 0);
      pieza(sombrero, new THREE.TorusGeometry(0.8, 0.035, 8, 32), oro, 0, 3.09, 0).rotation.x = Math.PI / 2;
      pieza(sombrero, new THREE.OctahedronGeometry(0.15), material(0xe9d5ff, 0xa855f7), 0, 3.24, 0.55);
      const chispas = grupo(sombrero, 0, 3.55, 0);
      const luz = material(0xf5d0fe, 0xd946ef);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        const c = pieza(chispas, new THREE.OctahedronGeometry(0.09), luz, Math.sin(a) * 0.9, Math.sin(i * 2) * 0.25, Math.cos(a) * 0.9);
        animar(c, (t) => (chispas.rotation.y = t * 1.8));
      }
    }

    if (getItemById(equippedItems.SHOES).style === 'lujo_alados') {
      const blanco = material(0xf8fafc), azul = material(0x38bdf8, 0x0369a1), pluma = material(0xffffff, 0x64748b);
      // Un zapato independiente por pierna: sigue su pivote en cada paso y salto.
      const crearZapatoAlado = (pierna, lado) => {
        const pie = grupo(pierna, 0, -1.16, 0.14);
        caja(pie, 0.62, 0.30, 0.82, blanco, 0, -0.11, 0.13);
        caja(pie, 0.60, 0.18, 0.30, blanco, 0, -0.13, 0.58);
        caja(pie, 0.66, 0.10, 0.94, oro, 0, -0.23, 0.16);
        caja(pie, 0.64, 0.07, 0.82, oro, 0, 0.045, 0.13);
        [0.20, 0.35, 0.50].forEach((z) => caja(pie, 0.34, 0.045, 0.055, azul, 0, z > 0.45 ? -0.015 : 0.015, z));
        pieza(pie, new THREE.OctahedronGeometry(0.10), azul, 0, -0.08, 0.75);

        const ala = grupo(pie, lado * 0.34, -0.015, -0.02);
        [0, 1, 2, 3].forEach((i) => {
          const plumaMalla = caja(ala, 0.62 - i * 0.10, 0.10, 0.07, i ? pluma : oro,
            lado * (0.30 - i * 0.05), 0.22 - i * 0.10, -0.08 - i * 0.07);
          plumaMalla.rotation.z = lado * (0.55 - i * 0.17);
        });
        // El aleteo se aplica al grupo unido al mismo pie.
        ala.onBeforeRender = () => {
          const t = performance.now() / 1000;
          ala.rotation.z = lado * Math.sin(t * 9) * 0.35;
          ala.rotation.y = lado * (0.25 + Math.sin(t * 9) * 0.3);
        };
      };
      if (avatar.userData.leftLeg && avatar.userData.rightLeg) {
        crearZapatoAlado(avatar.userData.leftLeg, -1);
        crearZapatoAlado(avatar.userData.rightLeg, 1);
      }
    }

    if (getItemById(equippedItems.GEAR).style === 'lujo_dragon') {
      const verde = material(0x10b981, 0x064e3b), panza = material(0xfde68a), ojo = material(0xef4444, 0xef4444);
      const orbita = grupo(g, 0, 2.5, 0);
      const dragon = grupo(orbita, 1.9, 0, 0); // mira hacia donde vuela (-z)
      const cuerpo = caja(dragon, 0.42, 0.36, 0.75, verde, 0, 0, 0);
      caja(dragon, 0.3, 0.1, 0.6, panza, 0, -0.2, 0);
      caja(dragon, 0.38, 0.32, 0.36, verde, 0, 0.18, -0.52); // cabeza
      caja(dragon, 0.26, 0.16, 0.22, verde, 0, 0.12, -0.78); // hocico
      [-1, 1].forEach((l) => {
        caja(dragon, 0.07, 0.07, 0.05, ojo, l * 0.12, 0.25, -0.72);
        pieza(dragon, new THREE.ConeGeometry(0.06, 0.24, 6), oro, l * 0.13, 0.44, -0.46);
      });
      [0, 1, 2].forEach((i) => caja(dragon, 0.24 - i * 0.06, 0.2 - i * 0.05, 0.26, verde, 0, -0.02, 0.48 + i * 0.24)); // cola
      pieza(dragon, new THREE.OctahedronGeometry(0.14), oro, 0, -0.02, 1.18);
      const alas = [-1, 1].map((l) => {
        const ala = grupo(dragon, l * 0.2, 0.12, 0);
        caja(ala, 0.75, 0.05, 0.4, panza, l * 0.38, 0, 0.05);
        caja(ala, 0.8, 0.08, 0.1, verde, l * 0.4, 0.01, -0.18);
        return [ala, l];
      });
      animar(cuerpo, (t) => {
        orbita.rotation.y = t * 1.1;
        dragon.position.y = Math.sin(t * 3) * 0.25;
        alas.forEach(([ala, l]) => (ala.rotation.z = l * Math.sin(t * 8) * 0.6));
      });
    }
  };
})();
