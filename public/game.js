const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
const fog = new THREE.Fog(0x7dd3fc, 110, 440);
scene.fog = fog;

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.92);
dirLight.position.set(100, 150, 100);
dirLight.castShadow = true;
scene.add(dirLight);

function makeCoverImage(title, tag, c1, c2, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#g)"/>
      <circle cx="330" cy="48" r="52" fill="${accent}" opacity="0.28"/>
      <polygon points="30,175 105,90 180,175" fill="${accent}" opacity="0.45"/>
      <rect x="215" y="108" width="65" height="67" rx="10" fill="#ffffff" opacity="0.18"/>
      <rect x="295" y="126" width="48" height="49" rx="8" fill="#ffffff" opacity="0.25"/>
      <rect x="16" y="15" width="126" height="26" rx="13" fill="rgba(0,0,0,0.48)"/>
      <text x="79" y="33" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">${tag}</text>
      <text x="18" y="202" fill="#ffffff" font-family="sans-serif" font-size="21" font-weight="900">${title}</text>
    </svg>
  `.trim();
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function createStudTexture(baseHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.arc(36, 36, 14, 0, Math.PI * 2);
  ctx.arc(92, 36, 14, 0, Math.PI * 2);
  ctx.arc(36, 92, 14, 0, Math.PI * 2);
  ctx.arc(92, 92, 14, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const RAW_GAMES = [
  { id: 'nova_hill_racing', title: 'Nova Hill Racing 2', cat: 'ROLEPLAY', mode: 'hill', c1: '#3f8c45', c2: '#183b39', acc: '#d9ff9c', sky: 0x8ed7ef, ground: '#6ca94a' },
  { id: 'nova_dash', title: 'NOVA DASH: Ritmo y Saltos', cat: 'OBBY', mode: 'dash', c1: '#06b6d4', c2: '#312e81', acc: '#a5f3fc', sky: 0x0b1026, ground: '#172554' },
  { id: 'ciudad_central_rp', title: 'Ciudad Central RP', cat: 'ROLEPLAY', mode: 'city', c1: '#0284c7', c2: '#16a34a', acc: '#facc15', sky: 0x7dd3fc, ground: '#4ade80' },
  { id: 'roba_huevo_1', title: 'Roba un Huevo: Arena Gigante', cat: 'HUEVO', mode: 'egg', c1: '#d97706', c2: '#7c2d12', acc: '#fde047', sky: 0x93c5fd, ground: '#86efac' },
  { id: 'mega_obby_1', title: 'Mega Obby Arcoíris Extremo', cat: 'OBBY', mode: 'obby', c1: '#16a34a', c2: '#0284c7', acc: '#facc15', sky: 0x7dd3fc, ground: '#4ade80' },
  { id: 'autopista_turbo', title: 'Autopista y Rampas Turbo', cat: 'ROLEPLAY', mode: 'city', c1: '#dc2626', c2: '#1e293b', acc: '#38bdf8', sky: 0xbae6fd, ground: '#64748b' },
  { id: 'roba_huevo_neon', title: 'Roba un Huevo: Neón Cyber', cat: 'HUEVO', mode: 'egg', c1: '#4f46e5', c2: '#090d16', acc: '#22d3ee', sky: 0x1e1b4b, ground: '#312e81' },
  { id: 'lava_floor', title: 'El Piso es Lava: Torres Altas', cat: 'ARENA', mode: 'lava', c1: '#b91c1c', c2: '#450a0a', acc: '#fb923c', sky: 0x451a1a, ground: '#ef4444' },
  { id: 'ciudad_millonarios', title: 'Mansiones y Bulevar RP', cat: 'ROLEPLAY', mode: 'city', c1: '#059669', c2: '#065f46', acc: '#fde047', sky: 0x7dd3fc, ground: '#34d399' },
  { id: 'roba_huevo_pirata', title: 'Roba un Huevo del Corsario', cat: 'HUEVO', mode: 'egg', c1: '#0369a1', c2: '#0f766e', acc: '#fde68a', sky: 0x7dd3fc, ground: '#fde047' },
  { id: 'parkour_cielo', title: 'Parkour en las Nubes 2', cat: 'OBBY', mode: 'obby', c1: '#6366f1', c2: '#ec4899', acc: '#67e8f9', sky: 0x38bdf8, ground: '#e0f2fe' },
  { id: 'torres_guerra', title: 'Fortaleza de 12 Torres', cat: 'ARENA', mode: 'arena', c1: '#ea580c', c2: '#991b1b', acc: '#fde047', sky: 0xfdba74, ground: '#94a3b8' },
  { id: 'costa_paseo_rp', title: 'Costa y Paseo RP', cat: 'ROLEPLAY', mode: 'city', c1: '#0ea5e9', c2: '#eab308', acc: '#ffffff', sky: 0x7dd3fc, ground: '#fef08a' },
  { id: 'roba_huevo_lava', title: 'Roba un Huevo del Volcán', cat: 'HUEVO', mode: 'egg', c1: '#991b1b', c2: '#1f2937', acc: '#f97316', sky: 0x7f1d1d, ground: '#475569' },
  { id: 'obby_galaxia', title: 'Obby Espacial Galaxia', cat: 'OBBY', mode: 'obby', c1: '#090d16', c2: '#581c87', acc: '#e879f9', sky: 0x090d16, ground: '#1e1b4b' },
  { id: 'circuito_f1', title: 'Gran Circuito de Velocidad', cat: 'ROLEPLAY', mode: 'city', c1: '#1d4ed8', c2: '#111827', acc: '#facc15', sky: 0x93c5fd, ground: '#4ade80' },
  { id: 'obby_dulces', title: 'Obby Mundo de Dulces', cat: 'OBBY', mode: 'obby', c1: '#ec4899', c2: '#f43f5e', acc: '#fef08a', sky: 0xfbcfe8, ground: '#f9a8d4' },
  { id: 'roba_huevo_castillo', title: 'Roba un Huevo Medieval', cat: 'HUEVO', mode: 'egg', c1: '#78350f', c2: '#374151', acc: '#fbbf24', sky: 0x93c5fd, ground: '#86efac' },
  { id: 'supervivencia_tsunami', title: 'Escape de Lava Rápida', cat: 'ARENA', mode: 'lava', c1: '#dc2626', c2: '#ea580c', acc: '#fef08a', sky: 0xfca5a5, ground: '#ef4444' },
  { id: 'ciudad_nocturna', title: 'Ciudad Neón Nocturna RP', cat: 'ROLEPLAY', mode: 'city', c1: '#312e81', c2: '#0f172a', acc: '#22d3ee', sky: 0x0f172a, ground: '#1e293b' },
  { id: 'obby_ninja', title: 'Entrenamiento Ninja Obby', cat: 'OBBY', mode: 'obby', c1: '#1f2937', c2: '#b91c1c', acc: '#facc15', sky: 0xd1d5db, ground: '#9ca3af' },
  { id: 'arena_coliseo', title: 'Coliseo Gigante de Saltos', cat: 'ARENA', mode: 'arena', c1: '#d97706', c2: '#78350f', acc: '#fef08a', sky: 0xfde68a, ground: '#eab308' },
  { id: 'pueblo_nevado', title: 'Pueblo Nevado RP', cat: 'ROLEPLAY', mode: 'city', c1: '#38bdf8', c2: '#94a3b8', acc: '#ffffff', sky: 0xe0f2fe, ground: '#f8fafc' },
  { id: 'roba_huevo_selva', title: 'Roba un Huevo Selva', cat: 'HUEVO', mode: 'egg', c1: '#15803d', c2: '#14532d', acc: '#facc15', sky: 0x86efac, ground: '#22c55e' },
  { id: 'obby_imposible', title: 'Torre del Infierno Obby', cat: 'OBBY', mode: 'obby', c1: '#7f1d1d', c2: '#312e81', acc: '#f43f5e', sky: 0x1e1b4b, ground: '#334155' },
  { id: 'carrera_desierto', title: 'Rally del Desierto', cat: 'ROLEPLAY', mode: 'city', c1: '#ea580c', c2: '#a16207', acc: '#fef08a', sky: 0xfde68a, ground: '#facc15' },
  { id: 'obby_agua', title: 'Parque Acuático Obby', cat: 'OBBY', mode: 'obby', c1: '#0284c7', c2: '#06b6d4', acc: '#fef08a', sky: 0x7dd3fc, ground: '#38bdf8' },
  { id: 'arena_isla', title: 'Islas Flotantes Arena', cat: 'ARENA', mode: 'arena', c1: '#0d9488', c2: '#1d4ed8', acc: '#a7f3d0', sky: 0xbae6fd, ground: '#4ade80' },
  { id: 'distrito_escolar', title: 'Distrito Escolar y Ciudad', cat: 'ROLEPLAY', mode: 'city', c1: '#2563eb', c2: '#f59e0b', acc: '#ffffff', sky: 0x7dd3fc, ground: '#4ade80' },
  { id: 'roba_huevo_futuro', title: 'Roba un Huevo Cyber', cat: 'HUEVO', mode: 'egg', c1: '#0891b2', c2: '#1e1b4b', acc: '#f472b6', sky: 0x0f172a, ground: '#334155' },
  { id: 'obby_bloques', title: 'Parkour Bloques 3D', cat: 'OBBY', mode: 'obby', c1: '#16a34a', c2: '#78350f', acc: '#4ade80', sky: 0x7dd3fc, ground: '#22c55e' },
  { id: 'arena_fortaleza', title: 'Asalto a la Fortaleza', cat: 'ARENA', mode: 'arena', c1: '#4b5563', c2: '#1f2937', acc: '#fbbf24', sky: 0x93c5fd, ground: '#86efac' },
  { id: 'obby_arcoiris_2', title: 'Super Obby Mega Salto', cat: 'OBBY', mode: 'obby', c1: '#8b5cf6', c2: '#ec4899', acc: '#facc15', sky: 0x7dd3fc, ground: '#4ade80' },
  { id: 'mundo_libre', title: 'Mundo Libre Gigante', cat: 'ROLEPLAY', mode: 'city', c1: '#10b981', c2: '#3b82f6', acc: '#fde047', sky: 0x7dd3fc, ground: '#4ade80' },
  { id: 'ciudad_policia', title: 'Comisaría y Autos RP', cat: 'ROLEPLAY', mode: 'city', c1: '#1e3a8a', c2: '#0284c7', acc: '#facc15', sky: 0x7dd3fc, ground: '#4ade80' },
  { id: 'roba_huevo_glaciar', title: 'Roba un Huevo Glaciar', cat: 'HUEVO', mode: 'egg', c1: '#0284c7', c2: '#cbd5e1', acc: '#fef08a', sky: 0xe0f2fe, ground: '#f8fafc' },
  { id: 'obby_selva_2', title: 'Templo de la Selva Obby', cat: 'OBBY', mode: 'obby', c1: '#15803d', c2: '#a16207', acc: '#fde047', sky: 0x86efac, ground: '#22c55e' },
  { id: 'lava_volcan_2', title: 'Volcán en Erupción', cat: 'ARENA', mode: 'lava', c1: '#7f1d1d', c2: '#c2410c', acc: '#fde047', sky: 0x451a1a, ground: '#ef4444' },
  { id: 'ciudad_resort', title: 'Resort y Pistas RP', cat: 'ROLEPLAY', mode: 'city', c1: '#06b6d4', c2: '#f59e0b', acc: '#ffffff', sky: 0x7dd3fc, ground: '#fde047' },
  { id: 'roba_huevo_espacio', title: 'Roba un Huevo Lunar', cat: 'HUEVO', mode: 'egg', c1: '#1e1b4b', c2: '#090d16', acc: '#38bdf8', sky: 0x090d16, ground: '#334155' },
  { id: 'obby_cristal', title: 'Cueva de Cristal Obby', cat: 'OBBY', mode: 'obby', c1: '#0e7490', c2: '#6366f1', acc: '#67e8f9', sky: 0xbae6fd, ground: '#93c5fd' },
  { id: 'arena_titanes', title: 'Arena de Titanes', cat: 'ARENA', mode: 'arena', c1: '#991b1b', c2: '#1e293b', acc: '#facc15', sky: 0xfdba74, ground: '#94a3b8' },
  { id: 'ciudad_metro', title: 'Metrópolis Central RP', cat: 'ROLEPLAY', mode: 'city', c1: '#334155', c2: '#0284c7', acc: '#22d3ee', sky: 0xbae6fd, ground: '#64748b' },
  { id: 'roba_huevo_final', title: 'Roba un Huevo Supremo', cat: 'HUEVO', mode: 'egg', c1: '#b45309', c2: '#4c1d95', acc: '#fde047', sky: 0x312e81, ground: '#4ade80' },
];

const GAMES_CATALOG = RAW_GAMES.map((g, idx) => ({
  ...g,
  seed: idx + 1,
  rating: `${91 + (idx % 8)}% · ${g.cat}`,
  cover: makeCoverImage(g.title, g.cat, g.c1, g.c2, g.acc)
}));

const SHOP_ITEMS = [
  { id: 'hat_none', type: 'HAT', catLabel: 'Sombrero', name: 'Sin Sombrero', price: 0, color: '#cbd5e1', icon: '🙂', style: 'none' },
  { id: 'hat_cap_red', type: 'HAT', catLabel: 'Sombrero', name: 'Gorra Deportiva Roja', price: 350, color: '#ef4444', icon: '🧢', style: 'cap' },
  { id: 'hat_cap_blue', type: 'HAT', catLabel: 'Sombrero', name: 'Gorra Azul Pro', price: 425, color: '#2563eb', icon: '🧢', style: 'cap' },
  { id: 'hat_crown', type: 'HAT', catLabel: 'Sombrero', name: 'Corona Real Dorada', price: 750, color: '#facc15', icon: '👑', style: 'crown' },
  { id: 'hat_tophat', type: 'HAT', catLabel: 'Sombrero', name: 'Sombrero Elegante', price: 550, color: '#1e293b', icon: '🎩', style: 'tophat' },
  { id: 'hat_horns', type: 'HAT', catLabel: 'Sombrero', name: 'Cuernos Neón', price: 700, color: '#ec4899', icon: '😈', style: 'horns' },
  { id: 'hat_halo', type: 'HAT', catLabel: 'Sombrero', name: 'Halo Luminoso', price: 825, color: '#fef08a', icon: '😇', style: 'halo' },

  { id: 'shirt_basic', type: 'SHIRT', catLabel: 'Ropa', name: 'Camiseta Clásica', price: 0, color: '#00a2ff', icon: '👕', style: 'basic' },
  { id: 'shirt_hoodie', type: 'SHIRT', catLabel: 'Ropa', name: 'Sudadera Urbana', price: 475, color: '#10b981', icon: '🧥', style: 'hoodie' },
  { id: 'shirt_jacket', type: 'SHIRT', catLabel: 'Ropa', name: 'Chaqueta Turbo', price: 650, color: '#f97316', icon: '🏎️', style: 'jacket' },
  { id: 'shirt_cyber', type: 'SHIRT', catLabel: 'Ropa', name: 'Armadura Cyber', price: 850, color: '#8b5cf6', icon: '⚡', style: 'cyber' },
  { id: 'shirt_striped', type: 'SHIRT', catLabel: 'Ropa', name: 'Camiseta Deportiva', price: 575, color: '#ef4444', icon: '🎽', style: 'striped' },

  { id: 'shoes_none', type: 'SHOES', catLabel: 'Zapatos', name: 'Pies Descalzos', price: 0, color: '#fde047', icon: '🦶', style: 'none' },
  { id: 'shoes_sneakers', type: 'SHOES', catLabel: 'Zapatos', name: 'Tenis Blancos Pro', price: 375, color: '#ffffff', icon: '👟', style: 'sneakers' },
  { id: 'shoes_boots', type: 'SHOES', catLabel: 'Zapatos', name: 'Botas de Aventura', price: 525, color: '#78350f', icon: '🥾', style: 'boots' },
  { id: 'shoes_neon', type: 'SHOES', catLabel: 'Zapatos', name: 'Tenis Neón Turbo', price: 725, color: '#22d3ee', icon: '🔥', style: 'neon' },
  { id: 'shoes_gold', type: 'SHOES', catLabel: 'Zapatos', name: 'Botas Doradas', price: 800, color: '#eab308', icon: '✨', style: 'boots' },

  { id: 'gear_none', type: 'GEAR', catLabel: 'Accesorio', name: 'Sin Accesorio', price: 0, color: '#cbd5e1', icon: '🎒', style: 'none' },
  { id: 'gear_backpack', type: 'GEAR', catLabel: 'Accesorio', name: 'Mochila Escolar', price: 400, color: '#2563eb', icon: '🎒', style: 'backpack' },
  { id: 'gear_wings', type: 'GEAR', catLabel: 'Accesorio', name: 'Alas Celestiales', price: 950, color: '#f8fafc', icon: '🪽', style: 'wings' },
  { id: 'gear_jetpack', type: 'GEAR', catLabel: 'Accesorio', name: 'Jetpack Propulsor', price: 1050, color: '#ef4444', icon: '🚀', style: 'jetpack' },
  { id: 'gear_shield', type: 'GEAR', catLabel: 'Accesorio', name: 'Escudo de Arena', price: 775, color: '#f59e0b', icon: '🛡️', style: 'shield' }
];

let robuxCount = Number(localStorage.getItem('novaBloxRotbuxBridge') || 0);
// 1000 -> 1,000 (solo para mostrar; las cuentas se siguen haciendo con el número)
const conComas = (n) => Number(n).toLocaleString('en-US');
let questTarget = 10;
let questReward = 1;
let questDone = false;
let questLabel = '';
let gModeCurrent = 'city';

let ownedItemIds = ['hat_none', 'shirt_basic', 'shoes_none', 'gear_none'];
let equippedItems = { HAT: 'hat_none', SHIRT: 'shirt_basic', SHOES: 'shoes_none', GEAR: 'gear_none' };
let customColors = { skin: '#fde047', torso: '#00a2ff', legs: '#1e3a8a' };
let selectedShopType = 'ALL';
let activeBodyType = 'classic';
const ownedAvatarBundles = [];
const AVATAR_BUNDLES = [
  { id: 'bundle_bacon', name: 'Bacon Clásico', price: 4800, icon: '🥓', description: 'Avatar Bacon con cabello castaño y ropa clásica.', body: 'bacon', colors: { skin: '#f3c9a5', torso: '#7cc8f2', legs: '#2454a4' }, items: { HAT: 'hat_none', SHIRT: 'shirt_basic', SHOES: 'shoes_sneakers', GEAR: 'gear_none' } },
  { id: 'bundle_royal', name: 'Realeza Dorada', price: 7200, icon: '👑', description: 'Conjunto real con corona y detalles dorados.', body: 'classic', colors: { skin: '#f5d0a9', torso: '#7c3aed', legs: '#312e81' }, items: { HAT: 'hat_crown', SHIRT: 'shirt_jacket', SHOES: 'shoes_gold', GEAR: 'gear_wings' } },
  { id: 'bundle_cyber', name: 'Explorador Cyber', price: 9500, icon: '🤖', description: 'Estilo futurista con armadura y propulsor.', body: 'classic', colors: { skin: '#b8d8e8', torso: '#6d28d9', legs: '#172554' }, items: { HAT: 'hat_halo', SHIRT: 'shirt_cyber', SHOES: 'shoes_neon', GEAR: 'gear_jetpack' } },
  { id: 'bundle_hazem', name: 'Hazem — Edición Creator', price: 25000, icon: '🐈‍⬛', description: 'Inspirado en el avatar público de @haz3mn: gorro morado, gato negro, gafas doradas y compañero de hombro.', body: 'hazem', colors: { skin: '#d9aa8a', torso: '#5420a8', legs: '#143b82' }, items: { HAT: 'hat_none', SHIRT: 'shirt_basic', SHOES: 'shoes_sneakers', GEAR: 'gear_none' } },
  { id: 'bundle_neon_racer', name: 'Piloto Neón', price: 8200, icon: '🏁', description: 'Ropa deportiva, tenis brillantes y propulsor.', body: 'classic', colors: { skin: '#e8b98e', torso: '#dc2626', legs: '#172554' }, items: { HAT: 'hat_cap_red', SHIRT: 'shirt_striped', SHOES: 'shoes_neon', GEAR: 'gear_jetpack' } },
  { id: 'bundle_shadow', name: 'Sombra Urbana', price: 8800, icon: '🌑', description: 'Sudadera oscura, cuernos y escudo.', body: 'classic', colors: { skin: '#c99c7a', torso: '#334155', legs: '#0f172a' }, items: { HAT: 'hat_horns', SHIRT: 'shirt_hoodie', SHOES: 'shoes_boots', GEAR: 'gear_shield' } },
  { id: 'bundle_sky', name: 'Guardián Celestial', price: 9900, icon: '☁️', description: 'Halo brillante, alas y atuendo claro.', body: 'classic', colors: { skin: '#f1c9a5', torso: '#e0e7ff', legs: '#64748b' }, items: { HAT: 'hat_halo', SHIRT: 'shirt_hoodie', SHOES: 'shoes_sneakers', GEAR: 'gear_wings' } },
  { id: 'bundle_explorer', name: 'Aventurero del Desierto', price: 10500, icon: '🧭', description: 'Sombrero elegante, botas y mochila de exploración.', body: 'classic', colors: { skin: '#d6a77c', torso: '#a16207', legs: '#713f12' }, items: { HAT: 'hat_tophat', SHIRT: 'shirt_jacket', SHOES: 'shoes_boots', GEAR: 'gear_backpack' } },
  { id: 'bundle_street', name: 'Leyenda de la Calle', price: 11200, icon: '🧢', description: 'Estilo urbano con gorra azul y sudadera.', body: 'classic', colors: { skin: '#e2b48f', torso: '#0f766e', legs: '#1e3a8a' }, items: { HAT: 'hat_cap_blue', SHIRT: 'shirt_hoodie', SHOES: 'shoes_sneakers', GEAR: 'gear_backpack' } },
  { id: 'bundle_lava', name: 'Titán de Lava', price: 13800, icon: '🌋', description: 'Armadura cyber, cuernos y botas de combate.', body: 'classic', colors: { skin: '#b77959', torso: '#7f1d1d', legs: '#292524' }, items: { HAT: 'hat_horns', SHIRT: 'shirt_cyber', SHOES: 'shoes_gold', GEAR: 'gear_jetpack' } }
];
const BODY_TYPES = [
  { id: 'classic', name: 'Clásico', icon: '🧍', desc: 'Proporciones cuadradas originales.' },
  { id: 'bacon', name: 'Bacon', icon: '🥓', desc: 'Cabello castaño estilo Bacon de Roblox.' },
  { id: 'compact', name: 'Compacto', icon: '🧒', desc: 'Cuerpo un poco más pequeño.' },
  { id: 'tall', name: 'Alto', icon: '🧍‍♂️', desc: 'Silueta un poco más alta.' }
];


const platforms = [];
const propsObjects = [];
const movingPlatforms = [];
const coinsList = [];
const carsList = [];
let eggObj = null;
let eggBaseZone = null;
let checkpointPos = { x: 0, y: 2, z: 0 };

let coinsCount = 0;
let scoreCount = 0;
let activeCar = null;
let hasEgg = false;

let inActiveGame = false;
let isPaused = false;

function updateHudStats() {
  localStorage.setItem('novaBloxRotbuxBridge', String(robuxCount));
  document.getElementById('hubRobux').textContent = `💎 ${conComas(robuxCount)} Rotbux`;
  document.getElementById('hudRobux').textContent = `💎 ${conComas(robuxCount)} Rotbux`;
  document.getElementById('hudCoins').textContent = `🪙 ${coinsCount}`;
  document.getElementById('hudScore').textContent = `🏆 ${scoreCount} pts`;

  const questEl = document.getElementById('hudQuest');
  if (!questEl) return;
  if (questDone) {
    questEl.textContent = `✅ Misión completada (+${questReward} Rotbux)`;
    questEl.style.background = 'rgba(37, 99, 235, 0.92)';
  } else {
    questEl.textContent = `🎯 ${questLabel} → +${questReward} Rotbux`;
    questEl.style.background = 'rgba(16, 185, 129, 0.92)';
  }
}

function completeQuestIfReady(currentProgress) {
  if (!questDone && currentProgress >= questTarget) {
    questDone = true;
    robuxCount += questReward * (window.multPremio || 1);
    updateHudStats();
  }
}

function getItemById(id) {
  return SHOP_ITEMS.find((it) => it.id === id) || SHOP_ITEMS[0];
}

function buildCosmeticMeshes(avatarGroup) {
  const oldCosmetics = avatarGroup.userData.cosmeticsGroup;
  if (oldCosmetics) avatarGroup.remove(oldCosmetics);
  // El calzado sigue el pivote de cada pierna durante caminatas, saltos y emotes.
  (avatarGroup.userData.shoeParts || []).forEach((part) => { if (part.parent) part.parent.remove(part); });
  avatarGroup.userData.shoeParts = [];
  const cGroup = new THREE.Group();
  // Mantiene sombreros y accesorios alineados con la cabeza tras bajar el pivote.
  cGroup.position.y = -0.20;

  const hat = getItemById(equippedItems.HAT);
  // Todas las piezas del sombrero se apoyan SOBRE la cara superior de la cabeza.
  // La cabeza termina en Y=3.63 en coordenadas del avatar; cGroup compensa -0.20.
  const hatY = 0.28;
  if (hat.style === 'cap') {
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.9), new THREE.MeshStandardMaterial({ color: hat.color }));
    crown.position.set(0, 4.02 + hatY, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.45), new THREE.MeshStandardMaterial({ color: hat.color }));
    visor.position.set(0, 3.91 + hatY, 0.52);
    cGroup.add(crown, visor);
  } else if (hat.style === 'crown') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.35, 8), new THREE.MeshStandardMaterial({ color: hat.color, metalness: 0.6, roughness: 0.2 }));
    base.position.set(0, 4.02 + hatY, 0);
    cGroup.add(base);
  } else if (hat.style === 'tophat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 16), new THREE.MeshStandardMaterial({ color: hat.color }));
    brim.position.set(0, 3.91 + hatY, 0);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.65, 16), new THREE.MeshStandardMaterial({ color: hat.color }));
    top.position.set(0, 4.25 + hatY, 0);
    cGroup.add(brim, top);
  } else if (hat.style === 'horns') {
    const lHorn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 8), new THREE.MeshStandardMaterial({ color: hat.color }));
    lHorn.position.set(-0.32, 4.03 + hatY, 0);
    lHorn.rotation.z = 0.25;
    const rHorn = lHorn.clone();
    rHorn.position.x = 0.32;
    rHorn.rotation.z = -0.25;
    cGroup.add(lHorn, rHorn);
  } else if (hat.style === 'halo') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 10, 24), new THREE.MeshStandardMaterial({ color: hat.color, emissive: hat.color }));
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 4.12 + hatY, 0);
    cGroup.add(halo);
  }

  // Accesorios colocados directamente por encima de la cabeza clásica.
  const shirt = getItemById(equippedItems.SHIRT);
  if (shirt.style === 'hoodie') {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.26, 0.7), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    stripe.position.set(0, 1.85, 0);
    cGroup.add(stripe);
  } else if (shirt.style === 'jacket') {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.35, 0.72), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    lapel.position.set(0, 1.45, 0);
    cGroup.add(lapel);
  } else if (shirt.style === 'cyber') {
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.74), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4 }));
    core.position.set(0, 1.55, 0);
    cGroup.add(core);
  } else if (shirt.style === 'striped') {
    const band1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.7), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    band1.position.set(0, 1.72, 0);
    const band2 = band1.clone();
    band2.position.y = 1.25;
    cGroup.add(band1, band2);
  }

  const shoes = getItemById(equippedItems.SHOES);
  if (shoes.style !== 'none' && shoes.style !== 'lujo_alados') {
    const shoeMat = new THREE.MeshStandardMaterial({ color: shoes.color, emissive: shoes.style === 'neon' ? 0x0891b2 : 0x000000 });
    const makeShoe = (leg) => {
      // Anclaje en la base de cada pierna: el zapato acompaña su rotación.
      const foot = new THREE.Group();
      // La suela queda justo bajo el bloque de la pierna; todo el calzado
      // es hijo del pivote de la pierna y sigue cada paso, salto y emote.
      foot.position.set(0, -1.16, 0.14);
      leg.add(foot);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.88), shoeMat);
      shoe.position.set(0, -0.11, 0.13);
      shoe.castShadow = true;
      shoe.receiveShadow = true;
      foot.add(shoe);

      // Si el catálogo equipa un calzado alado, las alas también quedan
      // ancladas al mismo pie y nunca flotan como accesorio independiente.
      if (shoes.style === 'winged' || shoes.winged === true) {
        const wingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide, roughness: 0.72 });
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.quadraticCurveTo(-0.18, 0.12, -0.34, 0.02);
        wingShape.quadraticCurveTo(-0.20, -0.02, -0.25, -0.16);
        wingShape.quadraticCurveTo(-0.08, -0.10, 0, -0.20);
        wingShape.lineTo(0, 0);
        const wingGeo = new THREE.ShapeGeometry(wingShape);
        const leftWing = new THREE.Mesh(wingGeo, wingMat);
        leftWing.position.set(-0.31, 0.08, -0.03);
        leftWing.rotation.y = -Math.PI / 2;
        const rightWing = leftWing.clone();
        rightWing.position.x = 0.31;
        rightWing.rotation.y = Math.PI / 2;
        foot.add(leftWing, rightWing);
      }
      avatarGroup.userData.shoeParts.push(foot);
    };
    if (avatarGroup.userData.leftLeg && avatarGroup.userData.rightLeg) {
      makeShoe(avatarGroup.userData.leftLeg);
      makeShoe(avatarGroup.userData.rightLeg);
    }
  }

  if (activeBodyType === 'hazem') {
    // Hazem creator-inspired set: compact purple cap, dark hair, small gold glasses,
    // and a black cat companion perched beside the shoulder.
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x101018, roughness: 0.9 });
    const purpleMat = new THREE.MeshStandardMaterial({ color: 0x5120a8, roughness: 0.62 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a52e, metalness: 0.58, roughness: 0.32 });
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x34265f, roughness: 0.38 });

    // Dark hair sits behind the cap instead of forming a huge block above it.
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.30, 0.78), blackMat);
    hairBack.position.set(0, 3.98, -0.13);
    cGroup.add(hairBack);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.16, 0.82), purpleMat);
    cap.position.set(0, 4.14, -0.055);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.075, 0.34), purpleMat);
    brim.position.set(0, 4.09, 0.37);
    cGroup.add(cap, brim);

    // Small round glasses aligned with the face center and spaced to each eye.
    const glassesY = 3.34;
    const glassesZ = 0.485;
    const glassesL = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 8, 20), goldMat);
    glassesL.position.set(-0.155, glassesY, glassesZ);
    const glassesR = glassesL.clone();
    glassesR.position.x = 0.155;
    const lensL = new THREE.Mesh(new THREE.CircleGeometry(0.105, 20), lensMat);
    lensL.position.set(-0.155, glassesY, glassesZ - 0.012);
    const lensR = lensL.clone();
    lensR.position.x = 0.155;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 0.025), goldMat);
    bridge.position.set(0, glassesY, glassesZ + 0.006);
    const templeL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.025, 0.035), goldMat);
    templeL.position.set(-0.34, glassesY, 0.37);
    const templeR = templeL.clone();
    templeR.position.x = 0.34;
    cGroup.add(glassesL, glassesR, lensL, lensR, bridge, templeL, templeR);

    // Shoulder companion: a compact black cat with visible ears and a purple collar.
    const companion = new THREE.Group();
    companion.position.set(0.73, 2.82, -0.02);
    const catBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.26), blackMat);
    catBody.position.y = 0.02;
    const catHead = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.23, 0.24), blackMat);
    catHead.position.set(0, 0.24, 0.015);
    const earGeo = new THREE.ConeGeometry(0.055, 0.14, 4);
    const earL = new THREE.Mesh(earGeo, blackMat);
    earL.position.set(-0.085, 0.42, 0.015);
    const earR = earL.clone();
    earR.position.x = 0.085;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.055, 0.28), purpleMat);
    collar.position.set(0, -0.07, 0.01);
    companion.add(catBody, catHead, earL, earR, collar);
    cGroup.add(companion);
  }

  const gear = getItemById(equippedItems.GEAR);
  if (gear.style === 'backpack') {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.42), new THREE.MeshStandardMaterial({ color: gear.color }));
    pack.position.set(0, 1.52, -0.52);
    cGroup.add(pack);
  } else if (gear.style === 'wings') {
    const wingMat = new THREE.MeshStandardMaterial({ color: gear.color });
    const lWing = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.16), wingMat);
    lWing.position.set(-0.95, 1.85, -0.45);
    lWing.rotation.z = 0.25;
    const rWing = lWing.clone();
    rWing.position.x = 0.95;
    rWing.rotation.z = -0.25;
    cGroup.add(lWing, rWing);
  } else if (gear.style === 'jetpack') {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.05, 12), new THREE.MeshStandardMaterial({ color: gear.color }));
    tank.position.set(-0.26, 1.5, -0.5);
    const tank2 = tank.clone();
    tank2.position.x = 0.26;
    cGroup.add(tank, tank2);
  } else if (gear.style === 'shield') {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.22), new THREE.MeshStandardMaterial({ color: gear.color, metalness: 0.4, roughness: 0.3 }));
    shield.position.set(0, 1.5, -0.46);
    cGroup.add(shield);
  }

  avatarGroup.add(cGroup);
  avatarGroup.userData.cosmeticsGroup = cGroup;
}

function applyAvatarCustomization() {
  const shirt = getItemById(equippedItems.SHIRT);
  const activeTorsoColor = shirt.style === 'basic' ? customColors.torso : shirt.color;
  playerProfile.color = activeTorsoColor;
  document.getElementById('hudColorDot').style.background = activeTorsoColor;

  if (myAvatar && myAvatar.userData) {
    myAvatar.userData.torsoMat.color.set(activeTorsoColor);
    myAvatar.userData.skinMat.color.set(customColors.skin);
    myAvatar.userData.legsMat.color.set(customColors.legs);
    buildCosmeticMeshes(myAvatar);
  }
}

function renderShopCatalog() {
  const grid = document.getElementById('shopGrid');
  grid.innerHTML = '';

  const ahora = Date.now();
  const list = SHOP_ITEMS.filter((it) =>
    (selectedShopType === 'ALL' || it.type === selectedShopType) &&
    (!it.limitedUntil || ahora < it.limitedUntil || ownedItemIds.includes(it.id))
  );
  list.forEach((item) => {
    const owned = ownedItemIds.includes(item.id);
    const equipped = equippedItems[item.type] === item.id;

    let btnClass = 'btn-buy';
    let btnText = `Comprar (${conComas(item.price)} Rotbux)`;
    if (equipped) {
      btnClass = 'btn-equipped';
      btnText = 'Equipado';
    } else if (owned) {
      btnClass = 'btn-equip';
      btnText = 'Equipar';
    }

    const card = document.createElement('div');
    card.className = 'shop-card';
    card.innerHTML = `
      <div class="item-cat-tag">${item.catLabel}${item.limitedLabel ? " · " + item.limitedLabel : ""}</div>
      <div class="item-swatch" style="background:${item.color}">${item.icon}</div>
      <div class="item-title">${item.name}</div>
      <div class="item-price">${item.price === 0 ? 'Gratis' : `💎 ${conComas(item.price)} Rotbux`}</div>
      <button class="item-btn ${btnClass}">${btnText}</button>
    `;

    card.querySelector('.item-btn').onclick = () => {
      if (equipped) return;
      if (owned) {
        equippedItems[item.type] = item.id;
        applyAvatarCustomization();
        renderShopCatalog();
        renderCustomizeControls();
        return;
      }
      if (robuxCount >= item.price) {
        robuxCount -= item.price;
        ownedItemIds.push(item.id);
        equippedItems[item.type] = item.id;
        updateHudStats();
        applyAvatarCustomization();
        renderShopCatalog();
        renderCustomizeControls();
      } else {
        alert('¡No tienes suficientes Rotbux! Completa misiones en las experiencias para ganar más.');
      }
    };

    grid.appendChild(card);
  });
}


function renderAvatarCollections() {
  const bundleGrid = document.getElementById('avatarBundleGrid');
  const bodyGrid = document.getElementById('bodyTypeGrid');
  if (!bundleGrid || !bodyGrid) return;
  bundleGrid.innerHTML = '';
  AVATAR_BUNDLES.forEach((bundle) => {
    const owned = ownedAvatarBundles.includes(bundle.id);
    const card = document.createElement('article');
    card.className = 'shop-card';
    card.innerHTML = `<div class="item-swatch" style="background:#ede9fe">${bundle.icon}</div>
      <div class="item-title">${bundle.name}</div><div class="collection-note">${bundle.description}</div>
      <div class="item-price">💎 ${bundle.price.toLocaleString('en-US')} Rotbux</div>
      <button class="item-btn ${owned ? 'btn-equip' : 'btn-buy'}">${owned ? 'Equipar conjunto' : 'Comprar conjunto'}</button>`;
    card.querySelector('button').onclick = () => {
      if (!owned) {
        if (robuxCount < bundle.price) { alert('Necesitas más Rotbux. Puedes conseguirlos completando misiones.'); return; }
        robuxCount -= bundle.price;
        ownedAvatarBundles.push(bundle.id);
      }
      activeBodyType = bundle.body;
      customColors = { ...bundle.colors };
      equippedItems = { ...bundle.items };
      if (myAvatar) {
        scene.remove(myAvatar);
        myAvatar = createAvatar(playerProfile.color, playerProfile.name);
        myAvatar.position.set(myData.x, myData.y, myData.z);
      }
      Object.values(bundle.items).forEach((id) => { if (!ownedItemIds.includes(id)) ownedItemIds.push(id); });
      applyAvatarCustomization();
      updateHudStats();
      renderShopCatalog();
      renderCustomizeControls();
      renderAvatarCollections();
    };
    bundleGrid.appendChild(card);
  });
  bodyGrid.innerHTML = '';
  BODY_TYPES.forEach((body) => {
    const card = document.createElement('article');
    card.className = 'body-type-card';
    const active = activeBodyType === body.id;
    card.innerHTML = `<div class="body-type-icon">${body.icon}</div><div class="body-type-name">${body.name}</div>
      <div class="body-type-desc">${body.desc}</div><button class="body-type-btn ${active ? 'active' : ''}">${active ? 'Seleccionado' : 'Usar cuerpo'}</button>`;
    card.querySelector('button').onclick = () => {
      activeBodyType = body.id;
      if (myAvatar) {
        scene.remove(myAvatar);
        myAvatar = createAvatar(playerProfile.color, playerProfile.name);
        myAvatar.position.set(myData.x, myData.y, myData.z);
      }
      renderAvatarCollections();
    };
    bodyGrid.appendChild(card);
  });
}

function fillSelectWithOwned(selectEl, type, currentVal) {
  selectEl.innerHTML = '';
  const items = SHOP_ITEMS.filter((it) => it.type === type && ownedItemIds.includes(it.id));
  items.forEach((it) => {
    const opt = document.createElement('option');
    opt.value = it.id;
    opt.textContent = it.name;
    if (it.id === currentVal) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function renderCustomizeControls() {
  document.getElementById('customSkinColor').value = customColors.skin;
  document.getElementById('customTorsoColor').value = customColors.torso;
  document.getElementById('customLegsColor').value = customColors.legs;

  fillSelectWithOwned(document.getElementById('equipHatSelect'), 'HAT', equippedItems.HAT);
  fillSelectWithOwned(document.getElementById('equipShirtSelect'), 'SHIRT', equippedItems.SHIRT);
  fillSelectWithOwned(document.getElementById('equipShoesSelect'), 'SHOES', equippedItems.SHOES);
  fillSelectWithOwned(document.getElementById('equipGearSelect'), 'GEAR', equippedItems.GEAR);
}

document.getElementById('modeBuyBtn').onclick = () => {
  document.getElementById('modeBuyBtn').classList.add('active');
  document.getElementById('modeCustomBtn').classList.remove('active');
  document.getElementById('buySubView').style.display = 'block';
  document.getElementById('customSubView').style.display = 'none';
  document.getElementById('questsSubView').style.display = 'none';
  renderShopCatalog();
};

document.getElementById('modeCustomBtn').onclick = () => {
  document.getElementById('modeCustomBtn').classList.add('active');
  document.getElementById('modeBuyBtn').classList.remove('active');
  document.getElementById('buySubView').style.display = 'none';
  document.getElementById('customSubView').style.display = 'flex';
  document.getElementById('questsSubView').style.display = 'none';
  renderCustomizeControls();
};

document.getElementById('openQuestsBtn').onclick = () => {
  const qBox = document.getElementById('questsSubView');
  const isOpen = qBox.style.display === 'flex';
  qBox.style.display = isOpen ? 'none' : 'flex';
};

document.querySelectorAll('#itemTypePills .pill').forEach((pill) => {
  pill.onclick = () => {
    document.querySelectorAll('#itemTypePills .pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    selectedShopType = pill.dataset.type;
    renderShopCatalog();
  };
});

document.getElementById('customSkinColor').addEventListener('input', (e) => {
  customColors.skin = e.target.value;
  applyAvatarCustomization();
});
document.getElementById('customTorsoColor').addEventListener('input', (e) => {
  customColors.torso = e.target.value;
  applyAvatarCustomization();
});
document.getElementById('customLegsColor').addEventListener('input', (e) => {
  customColors.legs = e.target.value;
  applyAvatarCustomization();
});
document.getElementById('equipHatSelect').addEventListener('change', (e) => {
  equippedItems.HAT = e.target.value;
  applyAvatarCustomization();
});
document.getElementById('equipShirtSelect').addEventListener('change', (e) => {
  equippedItems.SHIRT = e.target.value;
  applyAvatarCustomization();
});
document.getElementById('equipShoesSelect').addEventListener('change', (e) => {
  equippedItems.SHOES = e.target.value;
  applyAvatarCustomization();
});
document.getElementById('equipGearSelect').addEventListener('change', (e) => {
  equippedItems.GEAR = e.target.value;
  applyAvatarCustomization();
});

function clearMapObjects() {
  for (const plat of platforms) scene.remove(plat.mesh);
  platforms.length = 0;
  for (const obj of propsObjects) scene.remove(obj);
  propsObjects.length = 0;
  movingPlatforms.length = 0;
  coinsList.length = 0;
  carsList.length = 0;
  if (eggObj) { scene.remove(eggObj); eggObj = null; }
  eggBaseZone = null;
  activeCar = null;
  hasEgg = false;
}

function createBlock(x, y, z, w, h, d, color, isGround = false, groundHex = '#4ade80', isLava = false) {
  const geo = new THREE.BoxGeometry(w, h, d);
  let mat;
  if (isGround) {
    const tex = createStudTexture(groundHex);
    tex.repeat.set(w / 6, d / 6);
    mat = new THREE.MeshStandardMaterial({ map: tex });
  } else {
    mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  scene.add(mesh);

  const plat = {
    mesh, isLava,
    minX: x - w / 2, maxX: x + w / 2,
    minY: y - h / 2, maxY: y + h / 2,
    minZ: z - d / 2, maxZ: z + d / 2
  };
  platforms.push(plat);
  return plat;
}

function createCoin(x, y, z) {
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, metalness: 0.6, roughness: 0.2 })
  );
  coin.rotation.x = Math.PI / 2;
  coin.position.set(x, y, z);
  scene.add(coin);
  propsObjects.push(coin);
  coinsList.push({ mesh: coin, collected: false });
}

function createHouse(x, z, wallColor, roofColor, floors = 2) {
  const house = new THREE.Group();
  for (let f = 0; f < floors; f++) {
    const h = 7;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(16, h, 16), new THREE.MeshStandardMaterial({ color: wallColor }));
    walls.position.y = f * h + h / 2;
    walls.castShadow = true;
    house.add(walls);

    const winMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.25 });
    [[-4.5, f * h + 3.8, 8.05], [4.5, f * h + 3.8, 8.05], [-4.5, f * h + 3.8, -8.05], [4.5, f * h + 3.8, -8.05]].forEach(([wx, wy, wz]) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.3, 0.2), winMat);
      win.position.set(wx, wy, wz);
      house.add(win);
    });
  }

  const topY = floors * 7;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12.5, 5.5, 4), new THREE.MeshStandardMaterial({ color: roofColor }));
  roof.position.y = topY + 2.75;
  roof.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.4, 0.4), new THREE.MeshStandardMaterial({ color: 0x78350f }));
  door.position.set(0, 2.2, 8.08);
  house.add(roof, door);

  house.position.set(x, 0, z);
  scene.add(house);
  propsObjects.push(house);
}

function createFountain(x, z) {
  const f = new THREE.Group();
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(8, 8.6, 1.4, 20), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
  basin.position.y = 0.7;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(7.1, 7.1, 1.15, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 }));
  water.position.y = 0.85;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 5.5, 14), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
  spire.position.y = 3.2;
  f.add(basin, water, spire);
  f.position.set(x, 0, z);
  scene.add(f);
  propsObjects.push(f);
}

function createLampPost(x, z) {
  const lamp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 8, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  pole.position.y = 4;
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 1.2), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.8 }));
  bulb.position.y = 8.2;
  lamp.add(pole, bulb);
  lamp.position.set(x, 0, z);
  scene.add(lamp);
  propsObjects.push(lamp);
}

function createArchway(x, y, z, colorHex = 0xfacc15) {
  const arch = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({ color: colorHex });
  const leftP = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12, 1.8), pillarMat);
  leftP.position.set(-7, 6, 0);
  const rightP = leftP.clone();
  rightP.position.x = 7;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(16, 2, 2.4), pillarMat);
  topBar.position.set(0, 12.2, 0);
  arch.add(leftP, rightP, topBar);
  arch.position.set(x, y, z);
  scene.add(arch);
  propsObjects.push(arch);
}

function createCar(x, z, colorHex) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.15, 5.2), new THREE.MeshStandardMaterial({ color: colorHex }));
  body.position.y = 0.92;
  body.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 2.5), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  cabin.position.set(0, 1.82, -0.2);

  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827 });
  [[-1.52, 0.55, 1.55], [1.52, 0.55, 1.55], [-1.52, 0.55, -1.55], [1.52, 0.55, -1.55]].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    car.add(w);
  });

  car.add(body, cabin);
  car.position.set(x, 0, z);
  scene.add(car);
  propsObjects.push(car);
  carsList.push({ mesh: car, ry: 0, speed: 0 });
}

function createTree(x, y, z) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.8, 1.5), new THREE.MeshStandardMaterial({ color: 0x78350f }));
  trunk.position.y = 2.4;
  const leaves1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.0, 5.2), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
  leaves1.position.y = 5.8;
  const leaves2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 3.6), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
  leaves2.position.y = 8.4;
  tree.add(trunk, leaves1, leaves2);
  tree.position.set(x, y, z);
  scene.add(tree);
  propsObjects.push(tree);
}

function createClouds() {
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  [
    [-90, 44, -95], [90, 46, -85], [0, 48, -155], [-125, 42, 35], [120, 44, 45],
    [-65, 50, 125], [75, 45, 130], [0, 54, 10]
  ].forEach(([x, y, z]) => {
    const cloud = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(20, 3.6, 10), cloudMat);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(12, 4.8, 7), cloudMat);
    c2.position.set(2.5, 1.6, 0);
    cloud.add(c1, c2);
    cloud.position.set(x, y, z);
    scene.add(cloud);
    propsObjects.push(cloud);
  });
}

function createPerimeterWalls(size, colorHex) {
  const half = size / 2;
  createBlock(0, 2.5, -half, size, 5, 2.5, colorHex);
  createBlock(0, 2.5, half, size, 5, 2.5, colorHex);
  createBlock(-half, 2.5, 0, 2.5, 5, size, colorHex);
  createBlock(half, 2.5, 0, 2.5, 5, size, colorHex);
}

function interactAction() {
  if (!inActiveGame || isPaused) return;

  if (activeCar) {
    myData.x = activeCar.mesh.position.x + 3.2;
    myData.y = 1.5;
    myData.z = activeCar.mesh.position.z;
    activeCar = null;
    document.getElementById('hudMission').textContent = 'Saliste del auto · Acércate y pulsa AUTO / E para volver a subir';
    return;
  }

  for (const car of carsList) {
    const dist = Math.hypot(myData.x - car.mesh.position.x, myData.z - car.mesh.position.z);
    if (dist < 5.2) {
      activeCar = car;
      document.getElementById('hudMission').textContent = '¡Manejando auto! WASD o flechas para conducir · E para bajar';
      return;
    }
  }

  if (eggObj && !hasEgg) {
    const distEgg = Math.hypot(myData.x - eggObj.position.x, myData.z - eggObj.position.z);
    if (distEgg < 5.0) {
      hasEgg = true;
      document.getElementById('hudMission').textContent = '🥚 ¡Robaste el Huevo! Cruza hasta la base VERDE para anotar';
    }
  }
}

function loadGameMap(gameId) {
  const g = GAMES_CATALOG.find((item) => item.id === gameId) || GAMES_CATALOG[0];
  clearMapObjects();

  gModeCurrent = g.mode;
  questDone = false;
  if (g.mode === 'city') {
    questLabel = 'Junta 10 monedas';
    questTarget = 10;
    questReward = 1;
  } else if (g.mode === 'egg') {
    questLabel = 'Anota 1 punto con el Huevo';
    questTarget = 1;
    questReward = 1;
  } else if (g.mode === 'obby') {
    questLabel = 'Llega a la cima alta';
    questTarget = 28;
    questReward = 2;
  } else {
    questLabel = 'Junta 8 monedas';
    questTarget = 8;
    questReward = 1;
  }
  updateHudStats();

  scene.background = new THREE.Color(g.sky);
  fog.color = new THREE.Color(g.sky);
  checkpointPos = { x: 0, y: 2, z: 0 };

  const mapSize = 440;
  const isLavaGround = g.mode === 'lava';
  createBlock(0, -0.5, 0, mapSize, 1, mapSize, 0x4ade80, true, g.ground, isLavaGround);
  createPerimeterWalls(mapSize, isLavaGround ? 0x7f1d1d : 0x334155);
  createClouds();

  const treeCoords = [
    [-80, -70], [80, -70], [-95, 70], [95, 70], [-145, -25], [145, -25],
    [-130, 125], [130, 125], [0, -145], [0, 145], [-165, -110], [165, 110],
    [-55, -155], [55, -155], [-55, 155], [55, 155], [-175, 20], [175, -20]
  ];
  treeCoords.forEach(([tx, tz]) => createTree(tx, 0, tz));

  if (g.mode === 'city') {
    createBlock(0, 0.05, 0, 24, 0.18, 400, 0x1e293b);
    createBlock(0, 0.05, 0, 400, 0.18, 24, 0x1e293b);
    createBlock(0, 0.05, -115, 400, 0.18, 18, 0x334155);
    createBlock(0, 0.05, 115, 400, 0.18, 18, 0x334155);
    createBlock(-115, 0.05, 0, 18, 0.18, 400, 0x334155);
    createBlock(115, 0.05, 0, 18, 0.18, 400, 0x334155);

    createFountain(26, 26);
    createArchway(0, 0, -34, 0x38bdf8);

    createBlock(0, 1.6, -54, 18, 3.2, 18, 0xf59e0b);
    createBlock(0, 3.6, -74, 18, 7.2, 16, 0xfacc15);
    createBlock(0, 5.2, -94, 22, 1.5, 18, 0x22c55e);

    const houses = [
      [-48, -48, 0xfef3c7, 0xdc2626, 2],
      [48, -48, 0xe0f2fe, 0x2563eb, 3],
      [-48, 48, 0xfce7f3, 0xdb2777, 2],
      [48, 48, 0xdcfce7, 0x16a34a, 3],
      [-48, -160, 0xfde68a, 0xb45309, 2],
      [48, -160, 0xddd6fe, 0x6d28d9, 3],
      [-48, 160, 0xffedd5, 0xea580c, 2],
      [48, 160, 0xcffafe, 0x0891b2, 3],
      [-160, -48, 0xfecdd3, 0xe11d48, 2],
      [160, -48, 0xbef264, 0x65a30d, 3],
      [-160, 48, 0xfde047, 0xca8a04, 2],
      [160, 48, 0xa5f3fc, 0x0284c7, 3]
    ];
    houses.forEach(([hx, hz, wc, rc, fl]) => createHouse(hx, hz, wc, rc, fl));

    [[-16, -30], [16, -30], [-16, 30], [16, 30], [-16, -115], [16, -115], [-16, 115], [16, 115], [-115, -35], [115, 35]].forEach(([lx, lz]) => {
      createLampPost(lx, lz);
    });

    createCar(6, -16, 0xef4444);
    createCar(-6, 18, 0x3b82f6);
    createCar(28, 6, 0xfacc15);
    createCar(-32, -115, 0x22c55e);
    createCar(36, 115, 0xec4899);
    createCar(-115, -28, 0x06b6d4);
    createCar(115, 32, 0xf97316);
    createCar(18, -115, 0x8b5cf6);
    createCar(-24, 115, 0xf43f5e);
    createCar(115, -42, 0x10b981);

    for (let i = -160; i <= 160; i += 20) {
      if (i !== 0) {
        createCoin(0, 1.5, i);
        createCoin(i, 1.5, 0);
      }
    }
    createCoin(0, 6.8, -94);
    document.getElementById('hudMission').textContent = '🏙️ Ciudad Grande: 10 autos, rampas de salto, plaza con fuente y monedas';
  } else if (g.mode === 'egg') {
    createBlock(0, 0.25, 100, 32, 0.6, 32, 0x22c55e);
    createArchway(0, 0.5, 82, 0x22c55e);
    eggBaseZone = { x: 0, z: 100, radius: 14 };

    createBlock(0, 0.25, -150, 34, 0.6, 34, 0xef4444);
    createArchway(0, 0.5, -132, 0xef4444);

    createBlock(-38, 3.0, -25, 24, 6, 9, 0x64748b);
    createBlock(38, 3.0, -25, 24, 6, 9, 0x64748b);
    createBlock(0, 2.5, -65, 26, 5, 9, 0xf59e0b);
    createBlock(-58, 3.5, 28, 22, 7, 9, 0x3b82f6);
    createBlock(58, 3.5, 28, 22, 7, 9, 0x8b5cf6);
    createBlock(0, 4.5, -108, 24, 9, 9, 0xec4899);
    createBlock(0, 3.2, 55, 24, 6.4, 9, 0x06b6d4);

    createCar(12, 62, 0x38bdf8);
    createCar(-14, -95, 0xf97316);
    createCar(24, -15, 0x22c55e);
    createCar(-24, 15, 0xfacc15);

    eggObj = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, metalness: 0.5, roughness: 0.2 })
    );
    eggObj.scale.set(0.85, 1.25, 0.85);
    eggObj.position.set(0, 2.2, -150);
    scene.add(eggObj);

    for (let z = -125; z <= 75; z += 15) {
      createCoin(Math.sin(z * 0.08) * 26, 1.5, z);
    }
    document.getElementById('hudMission').textContent = '🥚 Roba un Huevo: ve a la base ROJA (-150) y llévalo a la base VERDE (+100)';
  } else if (g.mode === 'obby') {
    const colors = [0xfacc15, 0xf97316, 0xef4444, 0xec4899, 0xa855f7, 0x38bdf8, 0x22c55e];
    createArchway(0, 0, -8, 0xfacc15);
    for (let i = 0; i < 46; i++) {
      const x = Math.sin((i + g.seed) * 0.65) * 28;
      const y = 1.4 + i * 0.75;
      const z = -16 - i * 7.2;
      const isRest = i % 10 === 9;
      const plat = createBlock(x, y, z, isRest ? 15 : 7.0, 1.2, isRest ? 15 : 7.0, isRest ? 0x10b981 : colors[i % colors.length]);
      if (!isRest && i % 3 === 1) {
        movingPlatforms.push({ plat, baseX: x, range: 11, speed: 0.03 + (i % 3) * 0.007, phase: i });
      }
      if (i % 2 === 0) createCoin(x, y + 1.6, z);
      if (i === 22) createArchway(x, y + 0.5, z, 0x38bdf8);
    }
    const endY = 1.8 + 46 * 0.75;
    const endZ = -16 - 46 * 7.2;
    createBlock(0, endY, endZ, 32, 2.0, 32, 0xfbbf24);
    createArchway(0, endY + 0.8, endZ + 10, 0xf59e0b);
    createCoin(0, endY + 2.2, endZ);
    document.getElementById('hudMission').textContent = '🏃 Mega Obby de 46 etapas: plataformas móviles y meta dorada';
  } else {
    createBlock(0, 1.5, 0, 28, 3, 28, 0x334155);
    createArchway(0, 3, 0, 0xfacc15);

    const islands = [
      [-45, 3.5, -40, 20, 7, 20, 0xf59e0b],
      [45, 4.5, -40, 20, 9, 20, 0x3b82f6],
      [-45, 3.5, 42, 20, 7, 20, 0x10b981],
      [45, 4.5, 42, 20, 9, 20, 0x8b5cf6],
      [0, 7.0, -92, 26, 14, 26, 0xfacc15],
      [0, 5.5, 92, 24, 11, 24, 0xec4899],
      [-100, 5.0, 0, 22, 10, 22, 0x06b6d4],
      [100, 5.0, 0, 22, 10, 22, 0xf97316],
      [-95, 6.5, -95, 22, 13, 22, 0x22c55e],
      [95, 6.5, -95, 22, 13, 22, 0xef4444],
      [-95, 6.5, 95, 22, 13, 22, 0x38bdf8],
      [95, 6.5, 95, 22, 13, 22, 0xa855f7]
    ];
    islands.forEach(([ix, iy, iz, iw, ih, id, ic]) => {
      createBlock(ix, iy, iz, iw, ih, id, ic);
      createCoin(ix, iy + ih / 2 + 1.5, iz);
    });

    document.getElementById('hudMission').textContent = isLavaGround
      ? '🔥 ¡El suelo es lava! Salta entre las 12 torres altas y junta monedas'
      : '⚔️ Mega Arena: explora las 12 torres en un mapa enorme';
  }

  respawnPlayer();
  camYaw = 0;
  camPitch = 0.35;
  inActiveGame = true;
  setPauseModal(false);

  document.getElementById('pauseGameTitle').textContent = g.title;
  document.getElementById('hubMenu').style.display = 'none';
  document.getElementById('robloxMenuBtn').style.display = 'flex';
  document.getElementById('gameHudBar').style.display = 'flex';
  document.getElementById('hudQuest').style.display = 'block';
  document.getElementById('hudMission').style.display = 'block';
  document.getElementById('chatBox').style.display = 'flex';
  document.getElementById('mobileControls').style.display = 'flex';

  if (!myAvatar) {
    myAvatar = createAvatar(playerProfile.color, playerProfile.name);
  } else {
    applyAvatarCustomization();
  }
}

function renderGamesList(filterText = '', category = 'TODOS') {
  const grid = document.getElementById('gamesGrid');
  grid.innerHTML = '';
  const cleanFilter = filterText.trim().toLowerCase();
  const filtered = GAMES_CATALOG.filter((g) => {
    const matchText = g.title.toLowerCase().includes(cleanFilter) || g.cat.toLowerCase().includes(cleanFilter);
    const matchCat = category === 'TODOS' || g.cat === category;
    return matchText && matchCat;
  });

  filtered.forEach((game) => {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.innerHTML = `
      <div class="game-thumb">
        <img src="${game.cover}" alt="${game.title}" />
      </div>
      <div class="game-body">
        <div>
          <div class="game-name">${game.title}</div>
          <div class="game-meta">${game.rating}</div>
        </div>
        <button class="play-game-btn">Jugar</button>
      </div>
    `;
    card.querySelector('.play-game-btn').onclick = () => {
      if (game.id === 'nova_dash') { window.location.href = '/nova-dash.html'; return; }
      if (game.id === 'nova_hill_racing') { localStorage.setItem('novaBloxRotbuxBridge', String(robuxCount)); try { localStorage.setItem('novaCraftAvatar', JSON.stringify({ eq: { ...equippedItems }, colores: { ...customColors }, body: activeBodyType, name: playerProfile && playerProfile.name ? playerProfile.name : 'Jugador' })); } catch (e) { console.warn('No se pudo sincronizar el piloto:', e); } window.location.href = '/nova-hill-racing.html'; return; }
      loadGameMap(game.id);
    };
    grid.appendChild(card);
  });
}

function createFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(44, 52, 7, 0, Math.PI * 2);
  ctx.arc(84, 52, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(64, 67, 26, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  return new THREE.CanvasTexture(canvas);
}

function createAvatar(colorHex, name) {
  const group = new THREE.Group();
  const mat = (color, roughness = 0.82) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.01 });
  const torsoMat = mat(colorHex);
  const skinMat = mat(customColors.skin);
  const legsMat = mat(customColors.legs);
  const shoeMat = mat(0x263449);
  const box = (parent, w, h, d, material, x=0, y=0, z=0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // NOVA R6: seis piezas principales, con proporciones cuadradas como
  // el avatar clásico de la referencia. No hay codos, rodillas ni cilindros.
  const torso = new THREE.Group();
  torso.position.set(0, 2.02, 0);
  group.add(torso);
  box(torso, 1.25, 1.25, 0.66, torsoMat);

  const head = new THREE.Group();
  head.position.set(0, 3.14, 0); // Cabeza a ras del torso, con unión clásica R6.
  group.add(head);
  box(head, 0.98, 0.98, 0.94, skinMat);

  // Cara clásica inspirada en el avatar R6: dos ojos negros y sonrisa sencilla,
  // todos colocados en la cara frontal (+Z) y unidos al pivote de la cabeza.
  const faceMat = new THREE.MeshBasicMaterial({ color: 0x171717 });
  const eyeGeo = new THREE.SphereGeometry(0.052, 12, 10);
  const eyeL = new THREE.Mesh(eyeGeo, faceMat);
  eyeL.position.set(-0.22, 0.10, 0.478);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.22;
  head.add(eyeL, eyeR);
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.16, -0.12, 0.479),
    new THREE.Vector3(0, -0.30, 0.50),
    new THREE.Vector3(0.16, -0.12, 0.479)
  );
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 12, 0.018, 6, false),
    faceMat
  );
  head.add(smile);

  function crearBrazo(x) {
    const arm = new THREE.Group();
    arm.position.set(x, 2.60, 0);
    box(arm, 0.56, 1.30, 0.66, skinMat, 0, -0.65, 0);
    group.add(arm);
    return arm;
  }
  const leftArm = crearBrazo(-0.905);
  const rightArm = crearBrazo(0.905);

  function crearPierna(x) {
    const leg = new THREE.Group();
    leg.position.set(x, 1.34, 0);
    box(leg, 0.61, 1.38, 0.66, legsMat, 0, -0.69, 0);
    group.add(leg);
    return leg;
  }
  const leftLeg = crearPierna(-0.32);
  const rightLeg = crearPierna(0.32);

  // El Bacon conserva su peinado como accesorio sobre la cabeza cúbica.
  if (activeBodyType === 'bacon') {
    const hairMat = mat(0x7a3e1d, 0.9);
    box(head, 0.92, 0.18, 0.88, hairMat, 0, 0.53, -0.035);
    for (let i=0;i<7;i++) {
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.38,0.2),hairMat);
      strand.position.set(-0.36+i*0.12,0.65+(i%2)*0.035,0.12);
      strand.rotation.z=(i-3)*-0.13;
      head.add(strand);
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0,10,256,44);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name,128,42);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),transparent:true}));
  sprite.position.y = 4.25;
  sprite.scale.set(3,0.75,1);
  group.add(sprite);

  group.userData = {
    leftArm,rightArm,leftLeg,rightLeg,
    head,torso,torsoMat,skinMat,legsMat,shoeMat,
    cosmeticsGroup:null,walkPhase:0,jointedRig:true,rigType:'NOVA_R6_CLASSIC'
  };
  if (activeBodyType === 'compact') group.scale.set(0.9,0.9,0.9);
  if (activeBodyType === 'tall') group.scale.set(0.96,1.1,0.96);
  buildCosmeticMeshes(group);
  group.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    materials.forEach((m) => {
      if (m && m.isMeshStandardMaterial) m.roughness = Math.max(0.55,m.roughness == null ? 0.75 : m.roughness);
    });
    obj.castShadow = true;
    obj.receiveShadow = true;
  });
  scene.add(group);
  return group;
}
function respawnPlayer() {
  activeCar = null;
  myData.x = checkpointPos.x;
  myData.y = checkpointPos.y;
  myData.z = checkpointPos.z;
  myData.vy = 0;
  myData.onGround = false;
}

function setPauseModal(open) {
  isPaused = open;
  document.getElementById('inGameModal').style.display = open ? 'flex' : 'none';
  if (open) {
    isDraggingCam = false;
    camTouchId = null;
    Object.keys(keys).forEach((k) => (keys[k] = false));
  }
}

let playerProfile = { name: 'Jugador', color: '#00a2ff' };
let selectedCategory = 'TODOS';
const moveSpeed = 0.22;
let invertCameraVertical = false;
let camSensitivity = 0.008;
let camYaw = 0;
let camPitch = 0.35;
let camDistance = 12;
let shiftLockOn = false;
let isDraggingCam = false;
let lastMouseX = 0;
let lastMouseY = 0;
let camTouchId = null;
let lastTouchX = 0;
let lastTouchY = 0;
let pinchStartDistance = 0;
let pinchStartCamDistance = 0;
let isPinchingCamera = false;
const MIN_CAMERA_DISTANCE = 0.35;
const MAX_CAMERA_DISTANCE = 34;
function getTouchGap(touches) {
  if (!touches || touches.length < 2) return 0;
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

let myAvatar = null;
let myData = { x: 0, y: 2, z: 0, ry: 0, vy: 0, onGround: false };
const keys = {};

document.getElementById('playBtn').onclick = () => {
  const name = document.getElementById('playerName').value.trim() || 'Jugador';
  const color = document.getElementById('playerColor').value;
  customColors.torso = color;
  playerProfile = { name, color };
  document.getElementById('hudPlayerName').textContent = name;
  document.getElementById('hudColorDot').style.background = color;
  document.getElementById('introScreen').style.display = 'none';
  document.getElementById('hubMenu').style.display = 'grid';
  updateHudStats();
  renderGamesList();
  renderShopCatalog();
  renderCustomizeControls();
  renderAvatarCollections();
};

const navHome = document.getElementById('navHome');
const navAvatars = document.getElementById('navAvatars');
const navSettings = document.getElementById('navSettings');
const gamesView = document.getElementById('gamesView');
const avatarsPanel = document.getElementById('avatarsPanel');
const settingsPanel = document.getElementById('settingsPanel');

function setActiveNav(btn) {
  [navHome, navAvatars, navSettings].forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
}

function showHubTab(tabName) {
  gamesView.style.display = tabName === 'games' ? 'block' : 'none';
  avatarsPanel.style.display = tabName === 'avatars' ? 'block' : 'none';
  settingsPanel.style.display = tabName === 'settings' ? 'block' : 'none';
}

navHome.onclick = () => { setActiveNav(navHome); showHubTab('games'); };
navAvatars.onclick = () => { setActiveNav(navAvatars); renderShopCatalog(); renderCustomizeControls(); renderAvatarCollections(); showHubTab('avatars'); };
navSettings.onclick = () => { setActiveNav(navSettings); showHubTab('settings'); };

document.querySelectorAll('#categoryPills .pill').forEach((pill) => {
  pill.onclick = () => {
    document.querySelectorAll('#categoryPills .pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    selectedCategory = pill.dataset.cat;
    renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
  };
});

document.getElementById('gameSearch').addEventListener('input', (e) => {
  setActiveNav(navHome);
  showHubTab('games');
  renderGamesList(e.target.value, selectedCategory);
});

document.getElementById('fogToggle').addEventListener('change', (e) => (scene.fog = e.target.checked ? fog : null));
document.getElementById('sensRange').addEventListener('input', (e) => (camSensitivity = Number(e.target.value) / 1000));
document.getElementById('cameraDistanceRange').addEventListener('input', (e) => {
  camDistance = Math.max(MIN_CAMERA_DISTANCE, Math.min(MAX_CAMERA_DISTANCE, Number(e.target.value)));
});
document.getElementById('graphicsQuality').addEventListener('change', (e) => {
  const quality = e.target.value;
  const ratio = quality === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : quality === 'medium' ? Math.min(window.devicePixelRatio || 1, 1.15) : 0.85;
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = quality !== 'low' && document.getElementById('shadowsToggle').checked;
});
document.getElementById('shadowsToggle').addEventListener('change', (e) => {
  renderer.shadowMap.enabled = e.target.checked && document.getElementById('graphicsQuality').value !== 'low';
});
document.getElementById('invertCameraToggle').addEventListener('change', (e) => {
  invertCameraVertical = e.target.checked;
});

const shiftLockReticle = document.getElementById('shiftLockReticle');
const shiftLockTouch = document.getElementById('shiftLockTouch');
function setShiftLock(enabled) {
  shiftLockOn = Boolean(enabled);
  if (shiftLockOn) camYaw = myData.ry - Math.PI;
  shiftLockReticle.style.display = shiftLockOn && inActiveGame && !isPaused ? 'block' : 'none';
  shiftLockTouch.classList.toggle('active', shiftLockOn);
  shiftLockTouch.setAttribute('aria-pressed', String(shiftLockOn));
}
shiftLockTouch.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (inActiveGame && !isPaused) setShiftLock(!shiftLockOn);
});
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('mousedown', (e) => {
  if (!inActiveGame || isPaused) return;
  isDraggingCam = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});
window.addEventListener('mouseup', () => (isDraggingCam = false));
window.addEventListener('mousemove', (e) => {
  if (!isDraggingCam || !inActiveGame || isPaused) return;
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  camYaw -= dx * camSensitivity;
  camPitch = Math.max(0.08, Math.min(1.25, camPitch + dy * camSensitivity * (invertCameraVertical ? -1 : 1)));
  if (shiftLockOn || camDistance <= 1.05) myData.ry = camYaw + Math.PI;
});
renderer.domElement.addEventListener('wheel', (e) => {
  if (!inActiveGame || isPaused) return;
  camDistance = Math.max(MIN_CAMERA_DISTANCE, Math.min(MAX_CAMERA_DISTANCE, camDistance + e.deltaY * 0.01));
});

// Cámara táctil global: permite mover el personaje con un dedo y girar
// la cámara con otro, aunque el dedo de movimiento esté sobre los controles.
function getCameraTouches(touches) {
  return Array.from(touches || []).filter((t) => {
    const target = t.target;
    return !(target && target.closest && target.closest('#mobileControls'));
  });
}
window.addEventListener('touchstart', (e) => {
  if (!inActiveGame || isPaused) return;
  const cameraTouches = getCameraTouches(e.touches);
  if (cameraTouches.length >= 2) {
    e.preventDefault();
    isPinchingCamera = true;
    camTouchId = null;
    pinchStartDistance = getTouchGap(cameraTouches);
    pinchStartCamDistance = camDistance;
    return;
  }
  if (!isPinchingCamera && camTouchId === null && e.changedTouches.length) {
    const t = Array.from(e.changedTouches).find((touch) => {
      const target = touch.target;
      return !(target && target.closest && target.closest('#mobileControls'));
    });
    if (t) {
      camTouchId = t.identifier;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
    }
  }
}, { passive: false, capture: true });

window.addEventListener('touchmove', (e) => {
  if (!inActiveGame || isPaused) return;
  const cameraTouches = getCameraTouches(e.touches);
  if (cameraTouches.length >= 2 && isPinchingCamera) {
    e.preventDefault();
    const gap = getTouchGap(cameraTouches);
    if (pinchStartDistance > 0 && gap > 0) {
      camDistance = Math.max(MIN_CAMERA_DISTANCE, Math.min(MAX_CAMERA_DISTANCE, pinchStartCamDistance * (pinchStartDistance / gap)));
    }
    return;
  }
  if (camTouchId === null) return;
  const t = Array.from(e.changedTouches).find((touch) => touch.identifier === camTouchId);
  if (!t) return;
  const target = t.target;
  if (target && target.closest && target.closest('#mobileControls')) return;
  e.preventDefault();
  const dx = t.clientX - lastTouchX;
  const dy = t.clientY - lastTouchY;
  lastTouchX = t.clientX;
  lastTouchY = t.clientY;
  camYaw -= dx * (camSensitivity * 1.35);
  camPitch = Math.max(0.08, Math.min(1.25, camPitch + dy * (camSensitivity * 1.35) * (invertCameraVertical ? -1 : 1)));
  if (shiftLockOn || camDistance <= 1.05) myData.ry = camYaw + Math.PI;
}, { passive: false, capture: true });

window.addEventListener('touchend', (e) => {
  if (e.touches.length < 2) {
    isPinchingCamera = false;
    pinchStartDistance = 0;
  }
  const stillActive = Array.from(e.touches).some((t) => t.identifier === camTouchId);
  if (!stillActive) camTouchId = null;
  if (camTouchId === null && e.touches.length) {
    const next = getCameraTouches(e.touches)[0];
    if (next) {
      camTouchId = next.identifier;
      lastTouchX = next.clientX;
      lastTouchY = next.clientY;
    }
  }
}, { passive: true, capture: true });

window.addEventListener('touchcancel', () => {
  isPinchingCamera = false;
  pinchStartDistance = 0;
  camTouchId = null;
}, { passive: true, capture: true });

document.getElementById('robloxMenuBtn').onclick = () => setPauseModal(!isPaused);
document.getElementById('resumeBtn').onclick = () => setPauseModal(false);
document.getElementById('resetCharBtn').onclick = () => { respawnPlayer(); setPauseModal(false); };
document.getElementById('leaveGameBtn').onclick = () => {
  inActiveGame = false;
  setPauseModal(false);
  updateHudStats();
  document.getElementById('robloxMenuBtn').style.display = 'none';
  document.getElementById('gameHudBar').style.display = 'none';
  document.getElementById('hudQuest').style.display = 'none';
  document.getElementById('hudMission').style.display = 'none';
  document.getElementById('chatBox').style.display = 'none';
  document.getElementById('mobileControls').style.display = 'none';
  setShiftLock(false);
  document.getElementById('hubMenu').style.display = 'grid';
};

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && inActiveGame) { setPauseModal(!isPaused); return; }
  if (e.code === 'CapsLock' && inActiveGame && document.activeElement !== document.getElementById('chatInput')) { e.preventDefault(); setShiftLock(!shiftLockOn); return; }
  if (isPaused || document.activeElement === document.getElementById('chatInput')) return;
  if (e.code === 'KeyE') interactAction();
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function bindHoldControl(btn,down,up){
 btn.style.touchAction='none';btn.style.userSelect='none';btn.style.webkitUserSelect='none';btn.style.webkitTouchCallout='none';btn.setAttribute('draggable','false');
 ['contextmenu','selectstart','dragstart'].forEach(type=>btn.addEventListener(type,e=>e.preventDefault()));
 btn.addEventListener('pointerdown',e=>{e.preventDefault();if(btn.setPointerCapture)btn.setPointerCapture(e.pointerId);down();});
 ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(type=>btn.addEventListener(type,e=>{if(e.cancelable)e.preventDefault();up&&up();}));
}
document.querySelectorAll('.btn-touch').forEach(btn=>bindHoldControl(btn,()=>{if(!isPaused)keys[btn.dataset.key]=true;},()=>{keys[btn.dataset.key]=false;}));
bindHoldControl(document.getElementById('jumpTouch'),()=>{if(!isPaused&&myData.onGround&&!activeCar){myData.vy=0.29*(window.multSalto||1);myData.onGround=false;}});
document.getElementById('actionTouch').addEventListener('pointerdown',e=>{e.preventDefault();interactAction();});
document.getElementById('actionTouch').addEventListener('contextmenu',e=>e.preventDefault());
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const messagesDiv = document.getElementById('messages');
chatForm.onsubmit = (e) => {
  e.preventDefault();
  const txt = window.censura.censurar(chatInput.value.trim());
  chatInput.value = txt;
  if (txt) {
    const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const line = document.createElement('div');
    line.innerHTML = `<strong style="color:${playerProfile.color}">${esc(window.censura.censurar(playerProfile.name))}:</strong> ${esc(txt)}`;
    messagesDiv.appendChild(line);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    chatInput.value = '';
    chatInput.blur();
  }
};

function animateLimbs(avatar, isMoving, onGround) {
  const u = avatar.userData;
  if (!u || u.posando) return;
  const t = performance.now() * 0.001;
  if (!onGround) {
    u.leftArm.rotation.x = 2.15;
    u.rightArm.rotation.x = 2.15;
    u.leftLeg.rotation.x = 0.38;
    u.rightLeg.rotation.x = -0.38;
    if (u.leftElbow) u.leftElbow.rotation.x = -0.18;
    if (u.rightElbow) u.rightElbow.rotation.x = -0.18;
    if (u.leftKnee) u.leftKnee.rotation.x = 0.28;
    if (u.rightKnee) u.rightKnee.rotation.x = 0.28;
  } else if (isMoving) {
    u.walkPhase += 0.24;
    const swing = Math.sin(u.walkPhase) * 0.62;
    const kneeL = Math.max(0, Math.sin(u.walkPhase + Math.PI)) * 0.48;
    const kneeR = Math.max(0, Math.sin(u.walkPhase)) * 0.48;
    u.leftArm.rotation.x = swing;
    u.rightArm.rotation.x = -swing;
    u.leftLeg.rotation.x = -swing;
    u.rightLeg.rotation.x = swing;
    if (u.leftElbow) u.leftElbow.rotation.x = 0.12 + Math.max(0, swing) * 0.18;
    if (u.rightElbow) u.rightElbow.rotation.x = 0.12 + Math.max(0, -swing) * 0.18;
    if (u.leftKnee) u.leftKnee.rotation.x = kneeL;
    if (u.rightKnee) u.rightKnee.rotation.x = kneeR;
    if (u.head) u.head.rotation.x = Math.sin(u.walkPhase * 2) * 0.025;
  } else {
    const breath = Math.sin(t * 2.1) * 0.025;
    u.leftArm.rotation.x = breath;
    u.rightArm.rotation.x = -breath;
    u.leftLeg.rotation.x = 0;
    u.rightLeg.rotation.x = 0;
    if (u.leftElbow) u.leftElbow.rotation.x = 0;
    if (u.rightElbow) u.rightElbow.rotation.x = 0;
    if (u.leftKnee) u.leftKnee.rotation.x = 0;
    if (u.rightKnee) u.rightKnee.rotation.x = 0;
    if (u.head) { u.head.rotation.x = Math.sin(t * 1.1) * 0.018; u.head.rotation.y = Math.sin(t * 0.7) * 0.025; }
  }
}

let clockTick = 0;

// El juego avanza 60 pasos por segundo en cualquier pantalla (60, 90, 120 Hz...).
// Antes daba un paso por imagen y en pantallas rápidas todo iba acelerado.
const PASO_MS = 1000 / 60;
let ultimoCuadro = performance.now();
let acumulado = 0;

function animate() {
  requestAnimationFrame(animate);
  const ahora = performance.now();
  acumulado += Math.min(100, ahora - ultimoCuadro); // si se traba, no da un salto enorme
  ultimoCuadro = ahora;
  const pasos = Math.floor((acumulado + 3) / PASO_MS); // +3: margen para el vaivén de la pantalla
  if (pasos < 1) return;
  acumulado -= pasos * PASO_MS;
  for (let i = 0; i < pasos; i++) avanzar();
  renderer.render(scene, camera);
}

function avanzar() {
  clockTick += 1;

  for (const mp of movingPlatforms) {
    const newX = mp.baseX + Math.sin(clockTick * mp.speed + mp.phase) * mp.range;
    const deltaX = newX - mp.plat.mesh.position.x;
    mp.plat.mesh.position.x = newX;
    mp.plat.minX += deltaX;
    mp.plat.maxX += deltaX;
  }
  for (const c of coinsList) {
    if (!c.collected) c.mesh.rotation.z += 0.05;
  }

  if (myAvatar) {
    let moved = false;

    if (!isPaused && window.conducir) {
      window.conducir(); // simulador de coches (coches.js)
    } else if (!isPaused && activeCar) {
      const accel = (keys['KeyW'] || keys['ArrowUp']) ? 0.52 : (keys['KeyS'] || keys['ArrowDown']) ? -0.34 : 0;
      if (accel !== 0) {
        if (keys['KeyA'] || keys['ArrowLeft']) activeCar.ry += 0.045;
        if (keys['KeyD'] || keys['ArrowRight']) activeCar.ry -= 0.045;
        activeCar.mesh.position.x += Math.sin(activeCar.ry) * accel;
        activeCar.mesh.position.z += Math.cos(activeCar.ry) * accel;
        activeCar.mesh.rotation.y = activeCar.ry;
        moved = true;
      }
      myData.x = activeCar.mesh.position.x;
      myData.y = activeCar.mesh.position.y + 1.1;
      myData.z = activeCar.mesh.position.z;
      myData.ry = activeCar.ry;
      myData.onGround = true;
    } else if (!isPaused) {
      const forwardX = -Math.sin(camYaw);
      const forwardZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      let moveX = 0;
      let moveZ = 0;
      if (keys['KeyW'] || keys['ArrowUp']) { moveX += forwardX; moveZ += forwardZ; }
      if (keys['KeyS'] || keys['ArrowDown']) { moveX -= forwardX; moveZ -= forwardZ; }
      if (keys['KeyA'] || keys['ArrowLeft']) { moveX -= rightX; moveZ -= rightZ; }
      if (keys['KeyD'] || keys['ArrowRight']) { moveX += rightX; moveZ += rightZ; }

      const joy = window.joy && window.joy.fuerza ? window.joy : null; // joystick (controles.js)
      if (joy) {
        moveX = forwardX * joy.y + rightX * joy.x;
        moveZ = forwardZ * joy.y + rightZ * joy.x;
      }

      const len = Math.hypot(moveX, moveZ);
      const curSpeed = moveSpeed * (window.multVelocidad || 1) * (joy ? joy.fuerza : 1);
      if (len > 0) {
        moveX = (moveX / len) * curSpeed;
        moveZ = (moveZ / len) * curSpeed;
        const nextX=myData.x+moveX, nextZ=myData.z+moveZ;
        const solids=window.duelSolidColliders||[];
        const blocked=(x,z)=>solids.some(box=>myData.y<box.maxY+1.2 && myData.y+3.2>box.minY && x>box.minX-0.8 && x<box.maxX+0.8 && z>box.minZ-0.8 && z<box.maxZ+0.8);
        if(!blocked(nextX,myData.z))myData.x=nextX;
        if(!blocked(myData.x,nextZ))myData.z=nextZ;
        myData.ry = (shiftLockOn || camDistance <= 1.05) ? camYaw + Math.PI : Math.atan2(moveX, moveZ);
        moved = true;
      } else if (shiftLockOn || camDistance <= 1.05) {
        myData.ry = camYaw + Math.PI;
      }

      if (keys['Space'] && myData.onGround) {
        myData.vy = 0.29 * (window.multSalto || 1);
        myData.onGround = false;
      }

      myData.vy -= 0.015;
      myData.y += myData.vy;
      myData.onGround = false;

      for (const plat of platforms) {
        if (
          myData.x > plat.minX - 0.5 && myData.x < plat.maxX + 0.5 &&
          myData.z > plat.minZ - 0.5 && myData.z < plat.maxZ + 0.5 &&
          myData.y >= plat.maxY - 0.35 && myData.y <= plat.maxY + 0.25 &&
          myData.vy <= 0
        ) {
          if (plat.isLava) {
            respawnPlayer();
            break;
          }
          myData.y = plat.maxY;
          myData.vy = 0;
          myData.onGround = true;
        }
      }
    }

    if (myData.y < -15) respawnPlayer();

    for (const c of coinsList) {
      if (!c.collected) {
        const d = Math.hypot(myData.x - c.mesh.position.x, myData.z - c.mesh.position.z);
        if (d < (window.radioMoneda || 1.9) && Math.abs(myData.y - c.mesh.position.y) < 2.6) {
          c.collected = true;
          c.mesh.visible = false;
          coinsCount += 1;
          scoreCount += 10;
          updateHudStats();
          if (gModeCurrent === 'city' || gModeCurrent === 'arena' || gModeCurrent === 'lava') {
            completeQuestIfReady(coinsCount);
          }
        }
      }
    }

    if (gModeCurrent === 'obby' && myData.y >= 28) {
      completeQuestIfReady(myData.y);
    }

    if (eggObj && hasEgg) {
      eggObj.position.set(myData.x, myData.y + 4.3, myData.z);
      if (eggBaseZone && Math.hypot(myData.x - eggBaseZone.x, myData.z - eggBaseZone.z) < eggBaseZone.radius) {
        hasEgg = false;
        scoreCount += 100;
        coinsCount += 10;
        updateHudStats();
        completeQuestIfReady(1);
        eggObj.position.set(0, 2.2, -150);
        document.getElementById('hudMission').textContent = '🎉 ¡Punto anotado (+100 pts, +10 monedas)! El Huevo volvió a la base roja';
      }
    }

    myAvatar.position.set(myData.x, myData.y, myData.z);
    myAvatar.rotation.y = myData.ry;
    animateLimbs(myAvatar, moved, myData.onGround);

    const firstPerson = camDistance <= 1.05;
    // El objetivo de la cámara es la cabeza, no el centro del torso.
    const headWorld = myAvatar.userData && myAvatar.userData.head
      ? myAvatar.userData.head.getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3(myData.x, myData.y + 3.14, myData.z);
    const headTargetY = headWorld.y + 0.08;
    const effectiveDistance = shiftLockOn ? Math.min(camDistance, 9) : camDistance;
    const horizDist = Math.cos(camPitch) * effectiveDistance;
    const vertDist = Math.sin(camPitch) * effectiveDistance;
    const sideOffset = shiftLockOn && !firstPerson ? 2.25 : 0;
    if (firstPerson) {
      // Punto de vista a la altura de los ojos, ligeramente delante de la cara.
      // La cabeza propia se oculta para evitar que la cámara quede dentro del bloque.
      const faceForwardX = Math.sin(myData.ry);
      const faceForwardZ = Math.cos(myData.ry);
      camera.position.set(
        headWorld.x + faceForwardX * 0.43,
        headTargetY,
        headWorld.z + faceForwardZ * 0.43
      );
      camera.lookAt(
        camera.position.x - Math.sin(camYaw) * 10 * Math.cos(camPitch),
        camera.position.y - Math.sin(camPitch) * 10,
        camera.position.z - Math.cos(camYaw) * 10 * Math.cos(camPitch)
      );
      if (myAvatar.userData.head) myAvatar.userData.head.visible = false;
    } else {
      if (myAvatar.userData.head) myAvatar.userData.head.visible = true;
      camera.position.set(
        headWorld.x + Math.sin(camYaw) * horizDist + Math.cos(camYaw) * sideOffset,
        headTargetY + vertDist,
        headWorld.z + Math.cos(camYaw) * horizDist - Math.sin(camYaw) * sideOffset
      );
      camera.lookAt(headWorld.x, headTargetY, headWorld.z);
    }
    if (shiftLockReticle) {
      const showReticle = shiftLockOn && inActiveGame && !isPaused;
      shiftLockReticle.style.display = showReticle ? 'block' : 'none';
      if (showReticle) {
        // Punto fijo en el centro de la vista: no vibra ni se desplaza
        // cuando el avatar camina, salta o gira.
        shiftLockReticle.style.left = '50%';
        shiftLockReticle.style.top = '50%';
      }
    }
  }
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();