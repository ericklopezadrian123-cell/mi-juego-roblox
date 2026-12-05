// accesorios.js: más de 200 accesorios nuevos para el catálogo del avatar.
(function () {
  'use strict';
  const COLORES = [
    ['rojo', 'Rojo', '#ef4444'], ['naranja', 'Naranja', '#f97316'], ['amarillo', 'Amarillo', '#facc15'],
    ['lima', 'Lima', '#84cc16'], ['verde', 'Verde', '#16a34a'], ['turquesa', 'Turquesa', '#14b8a6'],
    ['celeste', 'Celeste', '#38bdf8'], ['azul', 'Azul', '#2563eb'], ['morado', 'Morado', '#8b5cf6'],
    ['rosa', 'Rosa', '#ec4899'], ['blanco', 'Blanco', '#f8fafc'], ['negro', 'Negro', '#111827'],
    ['cafe', 'Café', '#78350f'], ['gris', 'Gris', '#64748b']
  ];
  // [tipo, estilo, clave, nombre, ícono, precio]
  const MODELOS = [
    ['HAT', 'cap', 'gorra', 'Gorra', '🧢', 300],
    ['HAT', 'crown', 'corona', 'Corona', '👑', 800],
    ['HAT', 'tophat', 'copa', 'Sombrero de Copa', '🎩', 550],
    ['HAT', 'horns', 'cuernos', 'Cuernos', '😈', 650],
    ['HAT', 'halo', 'halo', 'Halo', '😇', 750],
    ['HAT', 'helmet', 'casco', 'Casco', '⛑️', 700],
    ['HAT', 'ears', 'orejas', 'Orejas de Gato', '🐱', 600],
    ['HAT', 'phones', 'audifonos', 'Audífonos', '🎧', 675],
    ['SHIRT', 'hoodie', 'sudadera', 'Sudadera', '🧥', 475],
    ['SHIRT', 'striped', 'rayas', 'Camiseta de Rayas', '🎽', 500],
    ['SHOES', 'sneakers', 'tenis', 'Tenis', '👟', 375],
    ['SHOES', 'boots', 'botas', 'Botas', '🥾', 500],
    ['GEAR', 'backpack', 'mochila', 'Mochila', '🎒', 400],
    ['GEAR', 'wings', 'alas', 'Alas', '🪽', 950],
    ['GEAR', 'cape', 'capa', 'Capa', '🦸', 850],
    ['GEAR', 'shield', 'escudo', 'Escudo', '🛡️', 775]
  ];
  const CATEGORIA = { HAT: 'Sombrero', SHIRT: 'Ropa', SHOES: 'Zapatos', GEAR: 'Accesorio' };
  MODELOS.forEach(([type, style, clave, nombre, icon, price]) => {
    COLORES.forEach(([c, color, hex]) => {
      SHOP_ITEMS.push({
        id: type.toLowerCase() + '_' + clave + '_' + c, type, catLabel: CATEGORIA[type],
        name: nombre + ' · ' + color, price, color: hex, icon, style
      });
    });
  });

  // Formas de los estilos nuevos
  const armarAntes = window.buildCosmeticMeshes;
  window.buildCosmeticMeshes = function (avatar) {
    armarAntes(avatar);
    const g = avatar.userData.cosmeticsGroup;
    const hat = getItemById(equippedItems.HAT), gear = getItemById(equippedItems.GEAR);
    function caja(w, h, d, color, x, y, z) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    }
    if (hat.style === 'helmet') {
      caja(1.02, 0.4, 1.02, hat.color, 0, 3.12, 0);
      caja(0.12, 0.6, 1.02, hat.color, -0.48, 2.7, 0);
      caja(0.12, 0.6, 1.02, hat.color, 0.48, 2.7, 0);
    } else if (hat.style === 'ears') {
      caja(0.25, 0.35, 0.18, hat.color, -0.27, 3.2, 0);
      caja(0.25, 0.35, 0.18, hat.color, 0.27, 3.2, 0);
    } else if (hat.style === 'phones') {
      caja(1.05, 0.1, 0.22, hat.color, 0, 3.1, 0);
      caja(0.18, 0.45, 0.45, hat.color, -0.52, 2.68, 0);
      caja(0.18, 0.45, 0.45, hat.color, 0.52, 2.68, 0);
    }
    if (gear.style === 'cape') {
      caja(1.35, 1.8, 0.1, gear.color, 0, 1.2, -0.48).rotation.x = 0.18;
    }
  };
})();
