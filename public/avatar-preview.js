// Visor de avatar de Nova Blox reutilizando el mismo rig y los accesorios del catálogo.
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
let equippedItems={HAT:'hat_none',SHIRT:'shirt_basic',SHOES:'shoes_none',GEAR:'gear_none'};
let customColors={skin:'#fde047',torso:'#00a2ff',legs:'#1e3a8a'};
let activeBodyType='classic';
function baseBuildCosmeticMeshes(avatarGroup){
  return SHOP_ITEMS.find((it) => it.id === id) || SHOP_ITEMS[0];
}

function baseBuildCosmeticMeshes(avatarGroup) {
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
window.buildCosmeticMeshes=baseBuildCosmeticMeshes;
function buildCosmeticMeshes(avatarGroup){window.buildCosmeticMeshes(avatarGroup)}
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
  return group;
}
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

  // Gorro navideño exclusivo: deja de venderse al terminar diciembre de 2026.
  // El artículo permanece registrado para que sus propietarios lo conserven y equipen.
  const FIN_NAVIDAD = new Date(2027, 0, 1, 0, 0, 0, 0);
  SHOP_ITEMS.push({
    id: 'hat_navidad_2026', type: 'HAT', catLabel: 'Sombrero',
    name: 'Gorro Navideño Exclusivo 2026', price: 1500,
    color: '#c91f3a', icon: '🎅', style: 'santa_hat',
    limitedUntil: FIN_NAVIDAD.getTime(), limitedLabel: 'EXCLUSIVO · SOLO DICIEMBRE'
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
    if (hat.style === 'santa_hat') {
      const rojo = new THREE.MeshStandardMaterial({ color: 0xc91f3a, roughness: 0.65 });
      const blanco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
      const copa = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.92, 16), rojo);
      copa.position.set(0.08, 4.48, 0);
      copa.rotation.z = -0.18;
      const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.16, 20), blanco);
      ala.position.set(0, 4.04, 0);
      const pompón = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), blanco);
      pompón.position.set(0.18, 4.96, 0);
      g.add(copa, ala, pompón);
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
})()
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
})()
window.NovaAvatarPreview=function(config,scene){
 const c=config||{};
 equippedItems=Object.assign({HAT:'hat_none',SHIRT:'shirt_basic',SHOES:'shoes_none',GEAR:'gear_none'},c.eq||{});
 customColors=Object.assign({skin:'#fde047',torso:'#00a2ff',legs:'#1e3a8a'},c.colores||{});
 activeBodyType=c.body||'classic';
 const shirt=getItemById(equippedItems.SHIRT);
 const avatar=createAvatar(shirt.style==='basic'?customColors.torso:shirt.color,'');
 avatar.children.filter(x=>x.isSprite).forEach(x=>avatar.remove(x));
 scene.add(avatar);
 return avatar;
};
