// worlds.js: 200+ experiencias generadas, colisiones sólidas y controles táctiles grandes.
// Se carga DESPUÉS de game.js y ANTES de Lobby.js. No modifica game.js.
(function () {
  'use strict';

  // ---------- utilidades ----------
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const matCache = {};
  function M(c, e) {
    const k = c + '_' + (e || 0);
    return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, emissive: e || 0x000000 }));
  }
  function bx(w, h, d, c, x, y, z, e) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, e));
    m.position.set(x, y, z);
    return m;
  }
  function dim(c) { return ((((c >> 16) & 255) >> 2) << 16) | ((((c >> 8) & 255) >> 2) << 8) | ((c & 255) >> 2); }

  // ---------- temas ----------
  const THEMES = {
    pradera:  { of: 'de la Pradera', d: 'una pradera con colinas, flores y árboles', sky: 0x7dd3fc, ground: '#4ade80', wall: 0x334155, tree: 'round', clouds: true, cols: [0xef4444, 0xf59e0b, 0x3b82f6, 0x22c55e, 0xec4899], c1: '#0284c7', c2: '#16a34a', acc: '#facc15', accent: 0xfacc15, rock: 0x94a3b8 },
    nieve:    { of: 'de la Nieve', d: 'un paisaje nevado con pinos y hielo', sky: 0xe0f2fe, ground: '#f8fafc', wall: 0x94a3b8, tree: 'pine', clouds: true, road: 0x64748b, cols: [0x38bdf8, 0x60a5fa, 0xe2e8f0, 0xef4444, 0x1d4ed8], c1: '#38bdf8', c2: '#94a3b8', acc: '#ffffff', accent: 0x38bdf8, rock: 0xcbd5e1 },
    desierto: { of: 'del Desierto', d: 'un desierto con dunas, cactus y rocas', sky: 0xfde68a, ground: '#facc15', wall: 0xb45309, tree: 'cactus', clouds: true, cols: [0xea580c, 0xa16207, 0xfbbf24, 0xdc2626, 0x92400e], c1: '#ea580c', c2: '#a16207', acc: '#fef08a', accent: 0xf59e0b, rock: 0xb45309 },
    selva:    { of: 'de la Selva', d: 'una selva espesa con palmeras y ruinas', sky: 0x86efac, ground: '#22c55e', wall: 0x14532d, tree: 'palm', clouds: true, cols: [0x15803d, 0xfacc15, 0xdc2626, 0x0ea5e9, 0xa16207], c1: '#15803d', c2: '#14532d', acc: '#facc15', accent: 0x16a34a, rock: 0x57534e },
    espacio:  { of: 'del Espacio', d: 'una galaxia lejana con cristales y luz de estrellas', sky: 0x090d16, ground: '#1e1b4b', wall: 0x312e81, tree: 'crystal', clouds: false, cols: [0xa855f7, 0x38bdf8, 0xe879f9, 0x22d3ee, 0xf472b6], c1: '#090d16', c2: '#581c87', acc: '#e879f9', accent: 0xe879f9, rock: 0x4c1d95 },
    neon:     { of: 'de Neón', d: 'una noche eterna llena de luces de neón', sky: 0x0f172a, ground: '#1e293b', wall: 0x0f172a, tree: 'neon', clouds: false, cols: [0x22d3ee, 0xf472b6, 0xa3e635, 0xfacc15, 0xa855f7], c1: '#312e81', c2: '#0f172a', acc: '#22d3ee', accent: 0x22d3ee, rock: 0x334155 },
    volcan:   { of: 'del Volcán', d: 'un volcán con rocas negras y fuego', sky: 0x451a1a, ground: '#44403c', wall: 0x7f1d1d, tree: 'dead', clouds: false, cols: [0xf97316, 0xef4444, 0xfacc15, 0x78350f, 0x7f1d1d], c1: '#7f1d1d', c2: '#c2410c', acc: '#fde047', accent: 0xf97316, rock: 0x292524 },
    dulces:   { of: 'de los Dulces', d: 'un mundo de caramelos y colores pastel', sky: 0xfbcfe8, ground: '#f9a8d4', wall: 0xdb2777, tree: 'candy', clouds: true, cols: [0xec4899, 0xfacc15, 0x22d3ee, 0xa855f7, 0x4ade80], c1: '#ec4899', c2: '#f43f5e', acc: '#fef08a', accent: 0xec4899, rock: 0xf472b6 },
    pirata:   { of: 'de los Piratas', d: 'una isla pirata con arena, palmeras y cofres', sky: 0x7dd3fc, ground: '#fde047', wall: 0x78350f, tree: 'palm', clouds: true, cols: [0x78350f, 0xdc2626, 0x0369a1, 0xfacc15, 0x1f2937], c1: '#0369a1', c2: '#0f766e', acc: '#fde68a', accent: 0xb45309, rock: 0x78716c },
    castillo: { of: 'del Castillo', d: 'un reino medieval con piedra, banderas y torres', sky: 0x93c5fd, ground: '#86efac', wall: 0x6b7280, tree: 'round', clouds: true, cols: [0x9ca3af, 0xdc2626, 0x2563eb, 0xfbbf24, 0x78350f], c1: '#78350f', c2: '#374151', acc: '#fbbf24', accent: 0xfbbf24, rock: 0x6b7280 },
    cristal:  { of: 'de Cristal', d: 'cuevas brillantes llenas de cristales', sky: 0xbae6fd, ground: '#93c5fd', wall: 0x0e7490, tree: 'crystal', clouds: true, cols: [0x67e8f9, 0x818cf8, 0xa5b4fc, 0x22d3ee, 0xc4b5fd], c1: '#0e7490', c2: '#6366f1', acc: '#67e8f9', accent: 0x67e8f9, rock: 0x7dd3fc },
    nubes:    { of: 'de las Nubes', d: 'el cielo, con nubes y torres altas', sky: 0x38bdf8, ground: '#e0f2fe', wall: 0x6366f1, tree: 'cloud', clouds: true, cols: [0xffffff, 0xfde047, 0xf9a8d4, 0x93c5fd, 0xa5b4fc], c1: '#6366f1', c2: '#ec4899', acc: '#67e8f9', accent: 0xfde047, rock: 0xe0f2fe }
  };
  const THEME_KEYS = Object.keys(THEMES);
  THEME_KEYS.forEach((k) => { THEMES[k].k = k; });

  const TYPES = [
    { k: 'city',  mode: 'city',  cat: 'ROLEPLAY',  base: 'ciudad_central_rp', pats: ['Ciudad {of}', 'Pueblo {of} RP', 'Bulevar {of}'], blurb: 'Recorre una gran ciudad con edificios, calles, plazas y autos que puedes manejar (tecla E).' },
    { k: 'obby',  mode: 'obby',  cat: 'OBBY',      base: 'mega_obby_1',       pats: ['Obby {of}', 'Torre {of}', 'Parkour {of}'], blurb: 'Sube una torre de más de 40 etapas con plataformas móviles, trampas rojas y checkpoints.' },
    { k: 'egg',   mode: 'egg',   cat: 'HUEVO',     base: 'roba_huevo_1',      pats: ['Roba un Huevo {of}', 'Huevo Supremo {of}', 'Asalto al Huevo {of}'], blurb: 'Roba el Huevo dorado de la base roja y llévalo a la base verde esquivando bunkers y obstáculos.' },
    { k: 'lava',  mode: 'lava',  cat: 'ARENA',     base: 'lava_floor',        pats: ['Piso es Lava {of}', 'Escape de Lava {of}', 'Lava Extrema {of}'], blurb: '¡El suelo es lava! Salta por anillos de plataformas cada vez más altas hasta la meta dorada.' },
    { k: 'arena', mode: 'arena', cat: 'ARENA',     base: 'torres_guerra',     pats: ['Islas {of}', 'Fortaleza {of}', 'Arena {of}'], blurb: 'Escala torres con plataformas en espiral y junta monedas en las alturas.' },
    { k: 'maze',  mode: 'arena', cat: 'LABERINTO', base: 'torres_guerra',     pats: ['Laberinto {of}', 'Laberinto Gigante {of}', 'Laberinto Secreto {of}'], blurb: 'Encuentra la salida dorada de un laberinto gigante con paredes sólidas y monedas en los callejones.' }
  ];
  const SCALES = [1, 1.15, 1.3];
  const MISSION = {
    city: '🏙️ Explora la ciudad, maneja autos (E) y junta monedas',
    obby: '🏃 Sube la torre: evita las plataformas ROJAS y busca los checkpoints verdes',
    egg: '🥚 Roba el Huevo en la base ROJA (-150) y llévalo a la base VERDE (+100)',
    lava: '🔥 ¡El suelo es lava! Sube por los anillos hasta la meta dorada',
    arena: '⚔️ Sube a las torres por las plataformas en espiral y junta monedas',
    maze: '🧩 Encuentra la salida del laberinto (la luz dorada) y junta monedas'
  };

  // ---------- catálogo de 216 experiencias ----------
  const ORIGINALS = GAMES_CATALOG.slice();
  const list = [];
  for (let v = 0; v < 3; v++) {
    for (let ti = 0; ti < THEME_KEYS.length; ti++) {
      for (let j = 0; j < TYPES.length; j++) {
        const T = TYPES[j];
        const th = THEMES[THEME_KEYS[(ti + j) % THEME_KEYS.length]];
        const id = T.k + '_' + th.k + '_' + (v + 1);
        const seed = hash(id);
        list.push({
          id, title: T.pats[v].replace('{of}', th.of), cat: T.cat, mode: T.mode, type: T.k, theme: th.k,
          scale: SCALES[v], gen: true, baseId: T.base, c1: th.c1, c2: th.c2, acc: th.acc, sky: th.sky, ground: th.ground,
          seed, rating: (88 + (seed % 11)) + '% · ' + T.cat,
          desc: T.blurb + ' Ambientado en ' + th.d + '.'
        });
      }
    }
  }
  // ---------- 20 temas más ----------
  // [clave, "de ...", descripción, cielo, suelo, muros, árbol, nubes, colores, color1, color2, acento]
  [
    ['oceano', 'del Océano', 'un fondo marino con corales', 0x0369a1, '#fde68a', 0x164e63, 'crystal', false, [0x06b6d4, 0xfb7185, 0xfbbf24, 0x34d399, 0xa78bfa], '#0369a1', '#083344', '#67e8f9'],
    ['otono', 'del Otoño', 'un bosque de hojas naranjas', 0xfed7aa, '#d97706', 0x7c2d12, 'round', true, [0xea580c, 0xb45309, 0xdc2626, 0xfacc15, 0x78350f], '#c2410c', '#7c2d12', '#fde047'],
    ['cerezo', 'del Cerezo', 'jardines rosados con cerezos en flor', 0xfce7f3, '#86efac', 0x9d174d, 'candy', true, [0xf9a8d4, 0xf472b6, 0xffffff, 0xfb7185, 0xc084fc], '#f472b6', '#9d174d', '#ffffff'],
    ['pantano', 'del Pantano', 'un pantano misterioso', 0x65a30d, '#3f6212', 0x1a2e05, 'dead', false, [0x4d7c0f, 0x84cc16, 0x713f12, 0x365314, 0xa3e635], '#4d7c0f', '#1a2e05', '#d9f99d'],
    ['luna', 'de la Luna', 'la superficie de la luna', 0x020617, '#9ca3af', 0x475569, 'crystal', false, [0xe2e8f0, 0x94a3b8, 0x38bdf8, 0xfacc15, 0x64748b], '#475569', '#020617', '#e2e8f0'],
    ['marte', 'de Marte', 'el planeta rojo', 0xfca5a5, '#b45309', 0x7c2d12, 'cactus', false, [0xdc2626, 0xf97316, 0x92400e, 0xfbbf24, 0xe2e8f0], '#b91c1c', '#431407', '#fdba74'],
    ['juguetes', 'de los Juguetes', 'un cuarto de juguetes gigantes', 0xbfdbfe, '#fbbf24', 0x2563eb, 'candy', true, [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xf97316], '#2563eb', '#dc2626', '#facc15'],
    ['chocolate', 'del Chocolate', 'un reino de chocolate', 0xfde7c7, '#78350f', 0x451a03, 'candy', true, [0x92400e, 0xfde68a, 0x451a03, 0xf9a8d4, 0xffffff], '#92400e', '#451a03', '#fde68a'],
    ['esmeralda', 'de Esmeralda', 'tierras de piedra verde brillante', 0xa7f3d0, '#10b981', 0x065f46, 'crystal', true, [0x34d399, 0x059669, 0xa7f3d0, 0xfacc15, 0x047857], '#059669', '#022c22', '#a7f3d0'],
    ['rubi', 'de Rubí', 'tierras de cristal rojo', 0xfecdd3, '#9f1239', 0x4c0519, 'crystal', false, [0xe11d48, 0xfb7185, 0xbe123c, 0xfbbf24, 0xffffff], '#e11d48', '#4c0519', '#fecdd3'],
    ['oro', 'de Oro', 'una tierra bañada en oro', 0xfef3c7, '#eab308', 0xa16207, 'palm', true, [0xfacc15, 0xca8a04, 0xfef08a, 0xffffff, 0xf59e0b], '#ca8a04', '#713f12', '#fef9c3'],
    ['medianoche', 'de Medianoche', 'una noche azul y tranquila', 0x172554, '#1e3a8a', 0x1e1b4b, 'pine', false, [0x3b82f6, 0x818cf8, 0xfacc15, 0x22d3ee, 0x6366f1], '#1d4ed8', '#0b1120', '#93c5fd'],
    ['arcoiris', 'del Arcoíris', 'un mundo de siete colores', 0x7dd3fc, '#a3e635', 0x7c3aed, 'candy', true, [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7], '#ef4444', '#7c3aed', '#facc15'],
    ['hongos', 'de los Hongos', 'un bosque de hongos gigantes', 0xc4b5fd, '#65a30d', 0x5b21b6, 'candy', true, [0xdc2626, 0xffffff, 0xa855f7, 0xf59e0b, 0x84cc16], '#7c3aed', '#365314', '#fef08a'],
    ['egipto', 'de Egipto', 'ruinas antiguas entre dunas', 0xfde68a, '#eab308', 0x92400e, 'palm', true, [0xd97706, 0x0e7490, 0xfde047, 0xb45309, 0x1e3a8a], '#d97706', '#78350f', '#fef08a'],
    ['jurasico', 'Jurásico', 'una isla prehistórica', 0xbbf7d0, '#4d7c0f', 0x3f6212, 'palm', true, [0x65a30d, 0x92400e, 0xea580c, 0x166534, 0xfacc15], '#4d7c0f', '#422006', '#fde047'],
    ['fantasma', 'Fantasma', 'un lugar encantado con niebla', 0x334155, '#475569', 0x0f172a, 'dead', false, [0xe2e8f0, 0xa855f7, 0x4ade80, 0x64748b, 0xf97316], '#475569', '#0f172a', '#a7f3d0'],
    ['atardecer', 'del Atardecer', 'un cielo naranja al caer el sol', 0xfdba74, '#fb923c', 0x9a3412, 'palm', true, [0xf97316, 0xec4899, 0x8b5cf6, 0xfacc15, 0xef4444], '#f97316', '#7e22ce', '#fef08a'],
    ['aurora', 'de la Aurora', 'hielo bajo la aurora boreal', 0x064e3b, '#e2e8f0', 0x134e4a, 'pine', false, [0x34d399, 0x22d3ee, 0xa78bfa, 0xf472b6, 0xffffff], '#0f766e', '#312e81', '#6ee7b7'],
    ['robot', 'de los Robots', 'una fábrica de robots', 0x94a3b8, '#64748b', 0x1f2937, 'neon', false, [0x94a3b8, 0xfacc15, 0xef4444, 0x38bdf8, 0x334155], '#475569', '#111827', '#facc15']
  ].forEach(([k, of, d, sky, ground, wall, tree, clouds, cols, c1, c2, acc]) => {
    THEMES[k] = { k, of, d, sky, ground, wall, tree, clouds, cols, c1, c2, acc, accent: parseInt(acc.slice(1), 16), rock: wall };
  });

  // ---------- experiencias nuevas: tipo de juego + tema + desafío ----------
  // [clave, nombre, icono, explicación]
  const MODS = [
    ['tramp', 'Trampolines', '🦘', 'Pisa los trampolines rosados para salir volando.'],
    ['turbo', 'Súper Turbo', '⚡', 'Las pistas amarillas te lanzan a toda velocidad.'],
    ['giga', 'Edición Colosal', '🗿', 'Un mapa mucho más grande con cubos gigantes girando.'],
    ['tesoro', 'Gran Tesoro', '💰', 'Busca los cofres repletos de monedas.'],
    ['portal', 'Portales', '🌀', 'Entra en un portal para aparecer en su pareja.'],
    ['lluvia', 'Lluvia de Monedas', '🌧️', 'Caen monedas del cielo cerca de ti.'],
    ['lunar', 'Gravedad Lunar', '🌙', 'Saltas altísimo y caes despacio.']
  ];
  const NOMBRES = { city: 'Metrópolis', obby: 'Escalada', egg: 'Robo del Huevo', lava: 'Suelo Ardiente', arena: 'Reino de Torres', maze: 'Dédalo' };
  const nuevas = [];
  TYPES.forEach((T) => Object.keys(THEMES).forEach((k) => MODS.forEach(([m, nombre, icono, que]) => {
    // en un laberinto los saltos altos harían trampa
    if (T.k === 'maze' && (m === 'tramp' || m === 'lunar')) return;
    const th = THEMES[k], id = 'n_' + T.k + '_' + k + '_' + m, seed = hash(id);
    nuevas.push({
      id, title: NOMBRES[T.k] + ' ' + th.of + ': ' + nombre, cat: T.cat, mode: T.mode, type: T.k, theme: k, mod: m, icono,
      scale: m === 'giga' ? 1.6 : 1.3 + (seed % 3) * 0.07, gen: true, baseId: T.base, c1: th.c1, c2: th.c2, acc: th.acc,
      sky: th.sky, ground: th.ground, seed, rating: 'NUEVO · ' + (88 + (seed % 11)) + '% · ' + T.cat,
      desc: T.blurb + ' Ambientado en ' + th.d + '. ' + que
    });
  })));
  nuevas.sort((a, b) => hash(a.title) - hash(b.title));
  list.push(...nuevas.slice(0, 1238));
  const MOD_TEXTO = {};
  MODS.forEach(([m, nombre, icono, que]) => (MOD_TEXTO[m] = icono + ' ' + que));

  GAMES_CATALOG.length = 0;
  list.forEach((g) => GAMES_CATALOG.push(g));

  // ---------- estado del mundo ----------
  const extra = [];        // colisiones de objetos (árboles, casas, etc.)
  const occ = [];          // zonas ocupadas, para no encimar objetos
  const animated = [];
  const checkpoints = [];
  const world = { active: false, killY: -1e9 };

  function addCollider(x, y, z, w, h, d) {
    extra.push({ minX: x - w / 2, maxX: x + w / 2, minY: y, maxY: y + h, minZ: z - d / 2, maxZ: z + d / 2 });
  }
  function addProp(group, x, y, z, col) {
    group.position.set(x, y, z);
    scene.add(group);
    propsObjects.push(group);
    if (col) addCollider(x, y, z, col.w, col.h, col.d);
  }
  function arch(x, y, z, c) {
    createArchway(x, y, z, c);
    addCollider(x - 7, y, z, 1.8, 12, 1.8);
    addCollider(x + 7, y, z, 1.8, 12, 1.8);
  }
  function freeSpot(x, z, r) {
    for (let i = 0; i < occ.length; i++) if (Math.hypot(x - occ[i].x, z - occ[i].z) < r + occ[i].r) return false;
    return true;
  }

  // ---------- árboles y objetos ----------
  function treeRound(C) {
    const g = new THREE.Group(), lc = C.pick([0x16a34a, 0x22c55e, 0x15803d]);
    g.add(bx(1.4, 4.5, 1.4, 0x78350f, 0, 2.25, 0), bx(5, 3.6, 5, lc, 0, 6, 0), bx(3.4, 2.8, 3.4, 0x4ade80, 0, 8.6, 0));
    return [g, 1.6];
  }
  function treePine(C) {
    const g = new THREE.Group(), snow = C.th.k === 'nieve';
    g.add(bx(1.2, 3, 1.2, 0x78350f, 0, 1.5, 0));
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(4.2 - i * 1.1, 4, 8), M(snow && i === 2 ? 0xf1f5f9 : 0x166534));
      c.position.y = 5 + i * 2.6;
      g.add(c);
    }
    return [g, 1.6];
  }
  function treeCactus() {
    const g = new THREE.Group(), c = 0x16a34a;
    g.add(bx(1.8, 7, 1.8, c, 0, 3.5, 0), bx(2.4, 0.9, 0.9, c, 1.6, 4, 0), bx(0.9, 2.4, 0.9, c, 2.6, 5.1, 0), bx(2.4, 0.9, 0.9, c, -1.6, 3, 0), bx(0.9, 2.2, 0.9, c, -2.6, 4, 0));
    return [g, 1.8];
  }
  function treePalm() {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 9, 8), M(0x92400e));
    t.position.y = 4.5;
    g.add(t);
    for (let i = 0; i < 6; i++) {
      const l = bx(6, 0.25, 1.6, 0x16a34a, Math.cos(i * 1.047) * 2.6, 9.3, Math.sin(i * 1.047) * 2.6);
      l.rotation.y = -i * 1.047;
      g.add(l);
    }
    return [g, 1.4];
  }
  function treeCrystal(C) {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const col = C.pick(C.th.cols), h = 4 + C.R() * 7;
      const c = new THREE.Mesh(new THREE.ConeGeometry(1 + C.R() * 1.2, h, 5), M(col, dim(col)));
      c.position.set((i - 1) * 1.8, h / 2, C.rnd(-1, 1));
      g.add(c);
    }
    return [g, 4.6];
  }
  function treeNeon(C) {
    const g = new THREE.Group(), col = C.pick(C.th.cols);
    g.add(bx(0.6, 9, 0.6, 0x111827, 0, 4.5, 0), bx(2.4, 1, 2.4, col, 0, 9.3, 0, col), bx(1.4, 0.4, 1.4, col, 0, 5, 0, col));
    return [g, 1.2];
  }
  function treeDead() {
    const g = new THREE.Group();
    g.add(bx(1.2, 7, 1.2, 0x292524, 0, 3.5, 0), bx(3, 0.7, 0.7, 0x292524, 1.5, 5.5, 0), bx(0.7, 2, 0.7, 0x292524, 2.8, 6.4, 0), bx(0.8, 0.8, 0.8, 0xf97316, 0, 7.2, 0, 0xc2410c));
    return [g, 1.4];
  }
  function treeCandy(C) {
    const g = new THREE.Group(), col = C.pick(C.th.cols);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 6, 8), M(0xffffff));
    s.position.y = 3;
    const top = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), M(col));
    top.position.y = 7.4;
    g.add(s, top);
    return [g, 1.2];
  }
  function treeCloud() {
    const g = new THREE.Group();
    g.add(bx(2, 6, 2, 0xe0f2fe, 0, 3, 0), bx(7, 2.2, 4.5, 0xffffff, 0, 7, 0), bx(4.5, 1.8, 3, 0xffffff, 1, 8.8, 0));
    return [g, 2.2];
  }
  const TREES = { round: treeRound, pine: treePine, cactus: treeCactus, palm: treePalm, crystal: treeCrystal, neon: treeNeon, dead: treeDead, candy: treeCandy, cloud: treeCloud };

  function rock(C, x, z) {
    const s = C.rnd(1.6, 4.2), g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s), M(C.th.rock));
    m.scale.y = 0.7; m.position.y = s * 0.55;
    g.add(m);
    addProp(g, x, 0, z, { w: s * 1.6, h: s * 1.1, d: s * 1.6 });
  }
  function flowers(C, x, z) {
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) g.add(bx(0.7, 0.9, 0.7, C.pick(C.th.cols), C.rnd(-2.5, 2.5), 0.45, C.rnd(-2.5, 2.5)));
    addProp(g, x, 0, z, null);
  }
  function lamp(C, x, z) {
    const g = new THREE.Group();
    g.add(bx(0.5, 8, 0.5, 0x1e293b, 0, 4, 0), bx(1.3, 0.9, 1.3, 0xfef08a, 0, 8.3, 0, 0xca8a04));
    addProp(g, x, 0, z, { w: 0.9, h: 8, d: 0.9 });
  }
  function flag(C, x, y, z) {
    const g = new THREE.Group();
    g.add(bx(0.4, 7, 0.4, 0xe2e8f0, 0, 3.5, 0), bx(3.2, 2, 0.3, C.th.accent, 1.7, 6, 0, dim(C.th.accent)));
    addProp(g, x, y, z, null);
  }
  const wallCache = {};
  function wallMat(color, floors) {
    const key = color + '_' + floors;
    if (wallCache[key]) return wallCache[key];
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const x = cv.getContext('2d');
    x.fillStyle = '#' + color.toString(16).padStart(6, '0');
    x.fillRect(0, 0, 128, 128);
    const rows = Math.max(1, floors), cols = 4, cw = 128 / cols, rh = 128 / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      x.fillStyle = (r * 7 + c * 3) % 5 === 0 ? '#334155' : '#fde68a';
      x.fillRect(c * cw + cw * 0.25, r * rh + rh * 0.25, cw * 0.5, rh * 0.45);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    return (wallCache[key] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  }
  function building(C, x, z, w, d, floors, color) {
    const H = floors * 6.2, g = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wallMat(color, floors));
    walls.position.y = H / 2;
    g.add(walls);
    if (C.th.k === 'desierto' || floors >= 3) {
      g.add(bx(w + 1, 0.8, d + 1, 0x1f2937, 0, H + 0.4, 0), bx(2, 3, 2, 0x64748b, w / 4, H + 2.3, 0));
    } else {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 5, 4), M(C.pick(C.th.cols)));
      cone.position.y = H + 2.5; cone.rotation.y = Math.PI / 4;
      g.add(cone);
    }
    g.add(bx(3, 4.2, 0.4, 0x78350f, 0, 2.1, d / 2 + 0.1));
    addProp(g, x, 0, z, { w, h: H, d });
    occ.push({ x, z, r: Math.max(w, d) / 2 + 2 });
  }
  function stairs(x, z, dir, steps, w, color) {
    for (let k = 0; k < steps; k++) {
      const dist = (steps - k) * 2 - 1, top = (k + 1) * 0.3;
      createBlock(x, top / 2, z + dir * dist, w, top, 2, color);
    }
  }
  function scatter(C, count, half, avoid) {
    let placed = 0, tries = 0;
    while (placed < count && tries < count * 8) {
      tries++;
      const x = C.rnd(-half, half), z = C.rnd(-half, half);
      if (Math.hypot(x, z) < 30) continue;
      if (avoid && avoid(x, z)) continue;
      if (!freeSpot(x, z, 5)) continue;
      const roll = C.R();
      if (roll < 0.62) { const r = TREES[C.th.tree](C); addProp(r[0], x, 0, z, { w: r[1], h: 10, d: r[1] }); }
      else if (roll < 0.85) rock(C, x, z);
      else flowers(C, x, z);
      occ.push({ x, z, r: 5 });
      placed++;
    }
  }
  function skyDecor(C) {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), new THREE.MeshBasicMaterial({ color: C.th.accent, fog: false }));
    sun.position.set(-520, 260, -520);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(18, 14, 10), new THREE.MeshBasicMaterial({ color: C.th.cols[1], fog: false }));
    moon.position.set(480, 200, -420);
    scene.add(sun, moon);
    propsObjects.push(sun, moon);
  }
  function ground(C, S, lava) {
    createBlock(0, -0.5, 0, S, 1, S, 0x4ade80, true, lava ? '#ef4444' : C.th.ground, !!lava);
    createPerimeterWalls(S, lava ? 0x7f1d1d : C.th.wall);
    if (C.th.clouds) createClouds();
    skyDecor(C);
  }

  // ---------- tipos de mundo ----------
  function bCity(C) {
    const { th, g } = C;
    const S = Math.round(560 * g.scale), half = S / 2 - 18, sp = 120;
    ground(C, S, false);
    const rc = [-240, -120, 0, 120, 240], road = th.road || 0x1e293b;
    rc.forEach((p) => {
      createBlock(p, 0.05, 0, 20, 0.14, S - 8, road);
      createBlock(0, 0.08, p, S - 8, 0.14, 20, road);
    });
    for (let a = 0; a < rc.length - 1; a++) for (let b = 0; b < rc.length - 1; b++) {
      const cx = (rc[a] + rc[a + 1]) / 2, cz = (rc[b] + rc[b + 1]) / 2;
      if (a === 2 && b === 2) { createFountain(cx, cz); addCollider(cx, 0, cz, 16, 1.4, 16); occ.push({ x: cx, z: cz, r: 14 }); continue; }
      for (const ox of [-30, 30]) for (const oz of [-30, 30]) {
        if (C.R() < 0.12) continue;
        const floors = C.pick([1, 2, 2, 3, 4, 6]);
        building(C, cx + ox + C.rnd(-4, 4), cz + oz + C.rnd(-4, 4), C.rnd(18, 28), C.rnd(18, 28), floors, C.pick(th.cols));
      }
    }
    const nearRoad = (t) => rc.some((q) => Math.abs(t - q) < 16);
    rc.forEach((p) => {
      for (let t = -half; t <= half; t += 36) {
        if (nearRoad(t)) continue;
        const r1 = TREES[th.tree](C); addProp(r1[0], p + 13, 0, t, { w: r1[1], h: 10, d: r1[1] });
        const r2 = TREES[th.tree](C); addProp(r2[0], t + 18, 0, p - 13, { w: r2[1], h: 10, d: r2[1] });
      }
      for (let t = -half; t <= half; t += 60) {
        if (nearRoad(t)) continue;
        lamp(C, p - 12, t); lamp(C, t, p + 12);
      }
    });
    for (let i = 0; i < 10; i++) {
      const axis = C.R() < 0.5, p = C.pick(rc), t = C.rnd(-half + 20, half - 20);
      const x = axis ? p : t, z = axis ? t : p;
      if (Math.hypot(x, z) < 18) continue;
      createCar(x, z, C.pick(th.cols));
    }
    for (const p of [0, -120, 120]) for (let t = -half; t <= half; t += 22) { createCoin(p, 1.5, t); if (p !== 0) createCoin(t, 1.5, p); }
    scatter(C, 40, half, (x, z) => rc.some((q) => Math.abs(x - q) < 20 || Math.abs(z - q) < 20));
  }

  function bObby(C) {
    const { th, g } = C;
    const n = 44 + Math.round((g.scale - 1) * 20), zEnd = -16 - n * 7.4;
    const S = Math.round((Math.abs(zEnd) + 70) * 2), off = g.seed % 7;
    ground(C, S, false);
    world.killY = 1;
    createBlock(0, 1, 0, 22, 2, 22, th.accent);
    arch(0, 2, -9, th.accent);
    for (let i = 0; i < n; i++) {
      const x = Math.sin((i + off) * 0.62) * 22, y = 1.4 + i * 0.9, z = -16 - i * 7.4;
      const col = th.cols[i % th.cols.length];
      if (i % 10 === 9) {
        createBlock(x, y, z, 16, 1.4, 16, 0x10b981);
        flag(C, x - 5, y + 0.7, z - 5);
        checkpoints.push({ x, y: y + 1.2, z, hit: false });
        createCoin(x, y + 2.2, z);
      } else if (i % 5 === 3) {
        const safe = Math.floor(C.R() * 3);
        for (let j = 0; j < 3; j++) {
          const px = x + (j - 1) * 6.5;
          if (j === safe) createBlock(px, y, z, 5.5, 1.2, 5.5, col);
          else createBlock(px, y, z, 5.5, 1.2, 5.5, 0xdc2626, false, '#4ade80', true);
        }
        createCoin(x + (safe - 1) * 6.5, y + 1.8, z);
      } else {
        const s = C.rnd(6.5, 9), plat = createBlock(x, y, z, s, 1.2, s, col);
        if (i % 3 === 1) movingPlatforms.push({ plat, baseX: x, range: C.rnd(8, 12), speed: 0.03 + (i % 3) * 0.007, phase: i });
        if (i % 2 === 0) createCoin(x, y + 1.8, z);
      }
      if (i % 4 === 0) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.7, 8, 20), M(col, dim(col)));
        ring.position.set(x + (i % 8 === 0 ? 28 : -28), y + 3, z);
        scene.add(ring); propsObjects.push(ring);
        animated.push({ o: ring, type: 'spin', s: 0.02 });
      }
    }
    const ex = Math.sin((n + off) * 0.62) * 22, ey = 1.4 + n * 0.9 + 0.5;
    createBlock(ex, ey, zEnd, 30, 2, 30, 0xfbbf24);
    arch(ex, ey + 1, zEnd + 10, 0xf59e0b);
    for (let k = 0; k < 5; k++) createCoin(ex + (k - 2) * 5, ey + 2.6, zEnd);
    scatter(C, 60, S / 2 - 20, (x, z) => Math.abs(x) < 55 && z < 30 && z > zEnd - 40);
  }

  function bEgg(C) {
    const { th, g } = C;
    const S = Math.round(520 * g.scale), half = S / 2 - 20;
    ground(C, S, false);
    createBlock(0, 0.25, 100, 32, 0.6, 32, 0x22c55e); arch(0, 0.5, 82, 0x22c55e);
    eggBaseZone = { x: 0, z: 100, radius: 14 };
    createBlock(0, 0.25, -150, 34, 0.6, 34, 0xef4444); arch(0, 0.5, -132, 0xef4444);
    occ.push({ x: 0, z: 100, r: 26 }, { x: 0, z: -150, r: 28 }, { x: 0, z: 0, r: 22 });
    for (let i = 0, t = 0; i < 22 && t < 300; t++) {
      const x = C.rnd(-half, half), z = C.rnd(-125, 75), w = C.rnd(9, 26), d = C.rnd(7, 16), h = C.rnd(4, 9), r = Math.max(w, d) / 2 + 4;
      if (!freeSpot(x, z, r)) continue;
      createBlock(x, h / 2, z, w, h, d, C.pick(th.cols));
      occ.push({ x, z, r }); i++;
    }
    for (let i = 0, t = 0; i < 4 && t < 200; t++) {
      const x = C.rnd(-half + 20, half - 20), z = C.rnd(-110, 60), h = C.rnd(5, 8);
      if (!freeSpot(x, z, 22)) continue;
      createBlock(x, h / 2, z, 14, h, 14, th.accent);
      stairs(x, z + 7, 1, Math.floor(h / 0.3), 6, 0x94a3b8);
      createCoin(x, h + 1.8, z);
      occ.push({ x, z: z + 14, r: 22 }); i++;
    }
    for (let i = 0, t = 0; i < 5 && t < 100; t++) {
      const x = C.rnd(-half, half), z = C.rnd(-110, 80);
      if (!freeSpot(x, z, 8)) continue;
      createCar(x, z, C.pick(th.cols)); occ.push({ x, z, r: 8 }); i++;
    }
    for (let z = -125; z <= 75; z += 14) createCoin(Math.sin(z * 0.08) * 26, 1.5, z);
    eggObj = new THREE.Mesh(new THREE.SphereGeometry(1.4, 18, 18), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, metalness: 0.5, roughness: 0.2 }));
    eggObj.scale.set(0.85, 1.25, 0.85);
    eggObj.position.set(0, 2.2, -150);
    scene.add(eggObj);
    hasEgg = false;
    scatter(C, 70, half, (x, z) => Math.abs(x) < 24 && z > -170 && z < 120);
  }

  function bLava(C) {
    const { th, g } = C;
    const S = Math.round(460 * g.scale);
    ground(C, S, true);
    createBlock(0, 1, 0, 22, 2, 22, th.accent);
    const rings = 6;
    for (let i = 0; i < rings; i++) {
      const rad = 24 + i * 16, top = 2 + (i + 1) * 1.6, s = Math.max(6.5, 10 - i * 0.6);
      for (let j = 0; j < 8; j++) {
        const ang = j * Math.PI / 4 + Math.sin(i * 0.9 + j) * 0.12, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
        createBlock(x, top - 0.6, z, s, 1.2, s, i === rings - 1 ? 0xfbbf24 : th.cols[(i + j) % th.cols.length]);
        createCoin(x, top + 1.8, z);
        if (i === rings - 1 && j === 0) { arch(x, top, z - 9, 0xf59e0b); createCoin(x, top + 4.5, z); }
      }
    }
    for (let i = 0, t = 0; i < 40 && t < 200; t++) {
      const x = C.rnd(-S / 2 + 12, S / 2 - 12), z = C.rnd(-S / 2 + 12, S / 2 - 12);
      if (Math.hypot(x, z) < 124) continue;
      const h = C.rnd(8, 22);
      createBlock(x, h / 2, z, 4, h, 4, th.rock);
      i++;
    }
  }

  function tower(C, x, z, H) {
    const th = C.th;
    createBlock(x, H / 2, z, 10, H, 10, C.pick(th.cols));
    for (const sx of [-4, 4]) for (const sz of [-4, 4]) {
      const m = bx(2, 2, 2, th.accent, x + sx, H + 1, z + sz);
      scene.add(m); propsObjects.push(m);
    }
    const steps = Math.floor(H / 1.6);
    for (let k = 1; k <= steps; k++) {
      const ang = k * 0.9;
      createBlock(x + Math.cos(ang) * 9.5, 1.6 * k - 0.5, z + Math.sin(ang) * 9.5, 6, 1, 6, C.pick(th.cols));
    }
    createCoin(x, H + 1.8, z);
  }
  function bArena(C) {
    const { th, g } = C;
    const S = Math.round(560 * g.scale), half = S / 2 - 30;
    ground(C, S, false);
    createBlock(0, 1, 0, 22, 2, 22, th.accent);
    occ.push({ x: 0, z: 0, r: 26 });
    const nT = 10 + Math.round((g.scale - 1) * 20);
    for (let i = 0, t = 0; i < nT && t < 300; t++) {
      const x = C.rnd(-half, half), z = C.rnd(-half, half);
      if (!freeSpot(x, z, 24)) continue;
      tower(C, x, z, C.rnd(8, 18));
      occ.push({ x, z, r: 24 }); i++;
    }
    for (let i = 0, t = 0; i < 6 && t < 100; t++) {
      const x = C.rnd(-half, half), z = C.rnd(-half, half), w = C.rnd(14, 24);
      if (!freeSpot(x, z, 16)) continue;
      createBlock(x, 3, z, w, 6, 2.4, th.wall);
      occ.push({ x, z, r: 16 }); i++;
    }
    for (let i = 0, t = 0; i < 16 && t < 200; t++) {
      const x = C.rnd(-half, half), z = C.rnd(-half, half);
      if (!freeSpot(x, z, 6)) continue;
      createCoin(x, 1.5, z); occ.push({ x, z, r: 4 }); i++;
    }
    scatter(C, 55, half);
  }

  function bMaze(C) {
    const { th, g } = C;
    const N = 13 + Math.round((g.scale - 1) / 0.15) * 2, cs = 18, wallH = 8, wt = 2.2;
    const S = (N * cs + 60) * 2;
    ground(C, S, false);
    const E = [], Sd = [], vis = [];
    for (let y = 0; y < N; y++) { E.push(Array(N).fill(true)); Sd.push(Array(N).fill(true)); vis.push(Array(N).fill(false)); }
    const stack = [[0, 0]]; vis[0][0] = true;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1], nb = [];
      if (x > 0 && !vis[y][x - 1]) nb.push([x - 1, y, 'W']);
      if (x < N - 1 && !vis[y][x + 1]) nb.push([x + 1, y, 'E']);
      if (y > 0 && !vis[y - 1][x]) nb.push([x, y - 1, 'N']);
      if (y < N - 1 && !vis[y + 1][x]) nb.push([x, y + 1, 'S']);
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny, dir] = nb[Math.floor(C.R() * nb.length)];
      if (dir === 'E') E[y][x] = false; else if (dir === 'W') E[ny][nx] = false;
      else if (dir === 'S') Sd[y][x] = false; else Sd[ny][nx] = false;
      vis[ny][nx] = true; stack.push([nx, ny]);
    }
    for (let k = 0; k <= N; k++) {
      let st = -1;
      for (let x = 0; x <= N; x++) {
        const present = x < N && (k === 0 || k === N || Sd[k - 1][x]);
        if (present && st < 0) st = x;
        if (!present && st >= 0) {
          createBlock(((st + x - 1) / 2) * cs, wallH / 2, (k - 0.5) * cs, (x - st) * cs + wt, wallH, wt, th.wall);
          st = -1;
        }
      }
      st = -1;
      for (let y = 0; y <= N; y++) {
        const present = y < N && (k === 0 || k === N || E[y][k - 1]);
        if (present && st < 0) st = y;
        if (!present && st >= 0) {
          createBlock((k - 0.5) * cs, wallH / 2, ((st + y - 1) / 2) * cs, wt, wallH, (y - st) * cs + wt, th.wall);
          st = -1;
        }
      }
    }
    const open = (x, y) => {
      const r = [];
      if (x < N - 1 && !E[y][x]) r.push([x + 1, y]);
      if (x > 0 && !E[y][x - 1]) r.push([x - 1, y]);
      if (y < N - 1 && !Sd[y][x]) r.push([x, y + 1]);
      if (y > 0 && !Sd[y - 1][x]) r.push([x, y - 1]);
      return r;
    };
    const dist = {}, q = [[0, 0]]; dist['0,0'] = 0;
    let far = [0, 0];
    while (q.length) {
      const [x, y] = q.shift();
      if (dist[x + ',' + y] > dist[far[0] + ',' + far[1]]) far = [x, y];
      open(x, y).forEach(([nx, ny]) => { if (dist[nx + ',' + ny] === undefined) { dist[nx + ',' + ny] = dist[x + ',' + y] + 1; q.push([nx, ny]); } });
    }
    const gx = far[0] * cs, gz = far[1] * cs;
    createBlock(gx, 0.15, gz, 12, 0.3, 12, 0xfbbf24);
    const beacon = bx(1.2, 40, 1.2, 0xfbbf24, gx, 20, gz, 0xb45309);
    scene.add(beacon); propsObjects.push(beacon);
    for (let k = 0; k < 4; k++) createCoin(gx + (k < 2 ? -3 : 3), 1.5, gz + (k % 2 ? -3 : 3));
    let coins = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if ((x || y) && open(x, y).length === 1) { createCoin(x * cs, 1.5, y * cs); coins++; }
    }
    for (let t = 0; coins < 20 && t < 200; t++) { createCoin(Math.floor(C.R() * N) * cs, 1.5, Math.floor(C.R() * N) * cs); coins++; }
    scatter(C, 50, S / 2 - 20, (x, z) => x > -cs && x < N * cs + 10 && z > -cs && z < N * cs + 10);
  }

  const BUILDERS = { city: bCity, obby: bObby, egg: bEgg, lava: bLava, arena: bArena, maze: bMaze };

  // ---------- desafíos de las experiencias nuevas ----------
  const pads = [];   // { tipo, x, y, z, r, destino }
  const efecto = { mod: null, turbo: 0, espera: 0, lluvia: 0, caidas: 0 };

  // sitios donde poner cosas: encima de plataformas o en el suelo libre
  function sitios(C, cuantos) {
    const tipo = C.g.type, out = [];
    if (tipo === 'obby' || tipo === 'lava') {
      const moviles = new Set(movingPlatforms.map((m) => m.plat));
      const firmes = platforms.filter((p) => {
        const w = p.maxX - p.minX, h = p.maxY - p.minY;
        return !p.isLava && !moviles.has(p) && h < 2.5 && w >= 5 && w <= 17 && p.maxY > 1.5;
      });
      const salto = Math.max(1, Math.floor(firmes.length / cuantos));
      for (let i = 2; i < firmes.length && out.length < cuantos; i += salto) {
        const p = firmes[i];
        out.push({ x: (p.minX + p.maxX) / 2, y: p.maxY, z: (p.minZ + p.maxZ) / 2 });
      }
      return out;
    }
    if (tipo === 'maze') {
      const N = 13 + Math.round((C.g.scale - 1) / 0.15) * 2;
      for (let i = 0; out.length < cuantos && i < 60; i++) {
        const x = Math.floor(C.R() * N) * 18, z = Math.floor(C.R() * N) * 18;
        if (x + z > 20) out.push({ x, y: 0, z });
      }
      return out;
    }
    for (let i = 0; out.length < cuantos && i < 400; i++) {
      const x = C.rnd(-120, 120), z = C.rnd(-120, 120);
      if (Math.hypot(x, z) < 18 || !freeSpot(x, z, 5)) continue;
      out.push({ x, y: 0, z });
      occ.push({ x, z, r: 5 });
    }
    return out;
  }

  function disco(x, y, z, color, radio) {
    const g = new THREE.Group();
    g.add(bx(radio * 2, 0.3, radio * 2, 0x111827, 0, 0.15, 0), bx(radio * 1.6, 0.4, radio * 1.6, color, 0, 0.25, 0, dim(color)));
    addProp(g, x, y, z, null);
    return g;
  }

  function desafio(C) {
    const m = C.g.mod;
    efecto.mod = m;
    efecto.turbo = efecto.espera = efecto.lluvia = efecto.caidas = 0;
    if (m === 'tramp') {
      sitios(C, 14).forEach((p) => { disco(p.x, p.y, p.z, 0xec4899, 2.2); pads.push({ tipo: 'tramp', x: p.x, y: p.y, z: p.z, r: 2.4 }); });
    } else if (m === 'turbo') {
      sitios(C, 16).forEach((p) => {
        const g = disco(p.x, p.y, p.z, 0xfacc15, 2.2);
        [-1, 0, 1].forEach((i) => g.add(bx(2.6, 0.1, 0.4, 0x111827, 0, 0.5, i * 1.1)));
        pads.push({ tipo: 'turbo', x: p.x, y: p.y, z: p.z, r: 2.4 });
      });
    } else if (m === 'tesoro') {
      sitios(C, 8).forEach((p) => {
        const g = new THREE.Group();
        g.add(bx(2.6, 1.4, 1.8, 0x92400e, 0, 0.7, 0), bx(2.8, 0.5, 2, 0xfacc15, 0, 1.6, 0, 0xb45309), bx(0.5, 0.6, 0.2, 0xfde047, 0, 1.1, 1));
        addProp(g, p.x, p.y, p.z, null);
        for (let k = 0; k < 6; k++) createCoin(p.x + Math.cos(k * 1.047) * 2.4, p.y + 1.5, p.z + Math.sin(k * 1.047) * 2.4);
      });
    } else if (m === 'portal') {
      const s = sitios(C, 8);
      for (let i = 0; i + 1 < s.length; i += 2) {
        const color = [0x22d3ee, 0xf472b6, 0xa3e635, 0xfacc15][(i / 2) % 4];
        [[s[i], s[i + 1]], [s[i + 1], s[i]]].forEach(([a, b]) => {
          const aro = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.35, 8, 24), M(color, color));
          aro.position.set(a.x, a.y + 2.4, a.z);
          scene.add(aro); propsObjects.push(aro);
          animated.push({ o: aro, type: 'spin', s: 0.04 });
          pads.push({ tipo: 'portal', x: a.x, y: a.y, z: a.z, r: 1.8, destino: b });
        });
      }
    } else if (m === 'giga') {
      for (let i = 0; i < 18; i++) {
        const t = C.rnd(6, 16), a = i * 0.7, r = C.rnd(60, 190);
        const cubo = bx(t, t, t, C.pick(C.th.cols), Math.cos(a) * r, C.rnd(30, 75), Math.sin(a) * r);
        scene.add(cubo); propsObjects.push(cubo);
        animated.push({ o: cubo, type: 'spin', s: C.rnd(0.004, 0.02) });
      }
    }
  }

  let antesDesafio = performance.now();
  (function mover() {
    requestAnimationFrame(mover);
    const ahora = performance.now();
    const pasos = Math.min(4, (ahora - antesDesafio) / (1000 / 60));
    antesDesafio = ahora;
    if (!world.active || !inActiveGame || isPaused || activeCar || !efecto.mod) return;
    if (efecto.mod === 'lunar' && !myData.onGround) myData.vy += 0.007 * pasos;
    // sin pasar de esta velocidad de caída no se atraviesan las plataformas
    if (myData.vy < -0.55) myData.vy = -0.55;
    efecto.espera -= pasos;
    for (const p of pads) {
      if (Math.abs(myData.y - p.y) > 1.2 || Math.hypot(myData.x - p.x, myData.z - p.z) > p.r) continue;
      if (p.tipo === 'tramp' && myData.vy <= 0.05) {
        myData.vy = 0.7; myData.onGround = false;
        if (window.sonar) window.sonar('salto');
      } else if (p.tipo === 'turbo') {
        if (efecto.turbo <= 0 && window.sonar) window.sonar('dash');
        efecto.turbo = 75;
      } else if (p.tipo === 'portal' && efecto.espera <= 0) {
        efecto.espera = 120;
        myData.x = p.destino.x + 2.2; myData.z = p.destino.z; myData.y = p.destino.y + 0.5; myData.vy = 0;
        if (window.sonar) window.sonar('compra');
        break;
      }
    }
    if (efecto.turbo > 0) {
      efecto.turbo -= pasos;
      myData.x += Math.sin(myData.ry) * 0.28 * pasos;
      myData.z += Math.cos(myData.ry) * 0.28 * pasos;
    }
    if (efecto.mod === 'lluvia') {
      efecto.lluvia += pasos;
      if (efecto.lluvia > 100 && efecto.caidas < 60) {
        efecto.lluvia = 0;
        efecto.caidas++;
        createCoin(myData.x + Math.sin(efecto.caidas * 2.4) * 7, myData.y + 1.5, myData.z + Math.cos(efecto.caidas * 2.4) * 7);
      }
    }
  })();

  // ---------- cargar una experiencia ----------
  const origLoad = window.loadGameMap;
  function loadBase(base) {
    GAMES_CATALOG.push(base);
    try { origLoad(base.id); } finally { GAMES_CATALOG.pop(); }
  }
  window.loadGameMap = function (id) {
    const g = GAMES_CATALOG.find((x) => x.id === id);
    pads.length = 0;
    efecto.mod = null;
    if (!g || !g.gen) return origLoad(id);
    const base = ORIGINALS.find((o) => o.id === g.baseId);
    loadBase(base);            // prepara HUD, misión, personaje, etc.
    world.active = false;
    try {
      clearMapObjects();
      extra.length = 0; occ.length = 0; animated.length = 0; checkpoints.length = 0;
      world.killY = -1e9;
      const th = THEMES[g.theme], R = mulberry(g.seed);
      const C = { R, th, g, pick: (a) => a[Math.floor(R() * a.length)], rnd: (a, b) => a + R() * (b - a) };
      scene.background = new THREE.Color(th.sky);
      fog.color = new THREE.Color(th.sky);
      fog.near = 180; fog.far = 820;
      BUILDERS[g.type](C);
      if (g.mod) desafio(C);
      checkpointPos = { x: 0, y: 2, z: 0 };
      coinsCount = 0;
      respawnPlayer();
      camYaw = g.type === 'maze' ? -Math.PI * 0.75 : 0;
      camPitch = g.type === 'maze' ? 0.75 : 0.35;
      if (g.type === 'maze') camDistance = 10;
      document.getElementById('pauseGameTitle').textContent = g.title;
      document.getElementById('hudMission').textContent = MISSION[g.type] + (g.mod ? ' · ' + MOD_TEXTO[g.mod] : '');
      updateHudStats();
      world.active = true;
    } catch (e) {
      console.error('worlds.js: error al crear el mapa', e);
      loadBase(base);
      document.getElementById('hudMission').textContent = '⚠️ Hubo un problema con este mapa; se cargó el mapa base';
    }
  };

  document.getElementById('leaveGameBtn').addEventListener('click', () => { world.active = false; efecto.mod = null; });

  // ---------- colisiones: ya no se atraviesan paredes, casas ni árboles ----------
  function fixCollisions() {
    const r = 0.55, h = 3.0, y = myData.y, ox = myData.x, oz = myData.z;
    let x = ox, z = oz;
    for (let pass = 0; pass < 2; pass++) {
      for (const lst of [platforms, extra]) {
        for (let i = 0; i < lst.length; i++) {
          const b = lst[i];
          if (b.isLava) continue;
          if (y >= b.maxY - 0.35 || y + h <= b.minY + 0.05) continue;
          if (x < b.minX - r || x > b.maxX + r || z < b.minZ - r || z > b.maxZ + r) continue;
          const dl = x + r - b.minX, dr = b.maxX - (x - r), df = z + r - b.minZ, db = b.maxZ - (z - r);
          const m = Math.min(dl, dr, df, db);
          if (m === dl) x -= dl; else if (m === dr) x += dr; else if (m === df) z -= df; else z += db;
        }
      }
    }
    if (x !== ox || z !== oz) {
      myData.x = x; myData.z = z;
      myAvatar.position.x = x; myAvatar.position.z = z;
      camera.position.x += x - ox; camera.position.z += z - oz;
      camera.lookAt(x, y + 1.8, z);
    }
  }
  const origRender = renderer.render.bind(renderer);
  renderer.render = function (s, c) {
    if (inActiveGame && !isPaused && !activeCar && myAvatar && world.active) {
      try { fixCollisions(); } catch (e) { /* si algo falla, el juego sigue */ }
    }
    origRender(s, c);
  };

  // ---------- animaciones, checkpoints y caídas ----------
  let tickN = 0;
  let antesTick = performance.now();
  (function tick() {
    requestAnimationFrame(tick);
    const ahora = performance.now();
    const pasos = Math.min(4, (ahora - antesTick) / (1000 / 60));
    antesTick = ahora;
    tickN++;
    for (const a of animated) {
      if (a.type === 'spin') a.o.rotation.y += a.s * pasos;
    }
    if (!world.active || !inActiveGame || isPaused) return;
    if (myData.y < world.killY) { respawnPlayer(); return; }
    for (const cp of checkpoints) {
      if (!cp.hit && Math.hypot(myData.x - cp.x, myData.z - cp.z) < 9 && Math.abs(myData.y - cp.y) < 4) {
        cp.hit = true;
        checkpointPos = { x: cp.x, y: cp.y, z: cp.z };
        document.getElementById('hudMission').textContent = '✅ ¡Checkpoint guardado!';
      }
    }
  })();

  // ---------- lobby: contadores y categoría nueva ----------
  const total = GAMES_CATALOG.length;
  const navHome = document.getElementById('navHome');
  if (navHome) navHome.textContent = 'Experiencias (' + total + ')';
  const search = document.getElementById('gameSearch');
  if (search) search.placeholder = 'Buscar entre ' + total + ' experiencias...';
  const pills = document.getElementById('categoryPills');
  if (pills) {
    const p = document.createElement('button');
    p.className = 'pill';
    p.dataset.cat = 'LABERINTO';
    p.textContent = 'Laberinto';
    p.onclick = () => {
      document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
      p.classList.add('active');
      selectedCategory = 'LABERINTO';
      renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
    };
    pills.appendChild(p);
    const n = p.cloneNode();
    n.dataset.cat = 'NUEVAS';
    n.className = 'pill';
    n.textContent = '✨ Nuevas';
    n.onclick = () => {
      document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
      n.classList.add('active');
      selectedCategory = 'NUEVAS';
      renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
    };
    pills.insertBefore(n, pills.children[1]);
  }

  // ---------- controles táctiles más grandes ----------
  const st = document.createElement('style');
  st.textContent = `
    #mobileControls{bottom:22px;left:22px;right:22px}
    .dpad{grid-template-columns:repeat(3,78px);gap:8px}
    .btn-touch{width:78px;height:78px;border-radius:18px;font-size:1.7rem;touch-action:none}
    .action-pad{gap:12px}
    .action-row{gap:12px}
    .btn-act{height:66px;padding:0 22px;border-radius:16px;font-size:1rem;touch-action:none}
    .btn-jump{width:108px;height:108px;font-size:1.05rem;touch-action:none}
    @media (max-width:700px){
      .dpad{grid-template-columns:repeat(3,66px)}
      .btn-touch{width:66px;height:66px}
      .btn-act{height:56px;padding:0 16px}
      .btn-jump{width:92px;height:92px}
      #hudMission{bottom:230px}
    }`;
  document.head.appendChild(st);

  if (window.__WORLDS_TEST__) window.__WORLDS_TEST__.api = { extra, world, checkpoints, THEMES, pads };
})();
