// animaciones.js: 600 emotes y 600 packs de animación (sin música).
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const S = Math.sin, C = Math.cos, A = Math.abs, PI = Math.PI;

  // ---------- Movimientos ----------
  // Una postura: bi/bd = brazos (adelante), bix/bdx = brazos (hacia los lados), pi/pd = piernas,
  // y = altura, gx = voltereta, gy = giro, gz = inclinación
  const BAILES = [
    ['Baile Fiesta', '💃', (t) => ({ bi: 2.2 + S(t * 9) * 0.8, bd: 2.2 - S(t * 9) * 0.8, pi: S(t * 9) * 0.4, pd: -S(t * 9) * 0.4, y: A(S(t * 9)) * 0.2, gy: S(t * 4.5) * 0.5 })],
    ['Saludo', '👋', (t) => ({ bdx: 2.6 + S(t * 11) * 0.35, gy: S(t * 2) * 0.12 })],
    ['Celebración', '🎉', (t) => ({ bix: -2.5 - S(t * 12) * 0.2, bdx: 2.5 + S(t * 12) * 0.2, y: A(S(t * 6)) * 1.1 })],
    ['Aplausos', '👏', (t) => ({ bi: 1.5, bd: 1.5, bix: 0.35 + A(S(t * 10)) * 0.45, bdx: -0.35 - A(S(t * 10)) * 0.45, y: A(S(t * 5)) * 0.08 })],
    ['Robot', '🤖', (t) => { const k = Math.floor(t * 4) % 4; return { bi: [1.6, 1.6, 0, 3.1][k], bd: [0, 3.1, 1.6, 1.6][k], gy: [0.6, 0, -0.6, 0][k] }; }],
    ['Ola', '🌊', (t) => ({ bix: -1.6 - S(t * 6) * 0.7, bdx: 1.6 - S(t * 6) * 0.7, gz: S(t * 6) * 0.14 })],
    ['Rockero', '🎸', (t) => ({ bi: 1.2, bix: 0.5, bd: 0.8 + S(t * 18) * 0.5, gx: 0.12 + A(S(t * 7)) * 0.28, pi: 0.3, pd: -0.3 })],
    ['Pasos Cruzados', '🕺', (t) => ({ pi: S(t * 8) * 0.7, pd: -S(t * 8) * 0.7, bix: -0.8 - S(t * 8) * 0.5, bdx: 0.8 - S(t * 8) * 0.5, gz: S(t * 8) * 0.1 })],
    ['Trompo', '🌀', (t) => ({ gy: t * 8, bix: -1.5, bdx: 1.5, y: 0.1 })],
    ['Voltereta', '🤸', (t) => { const f = (t % 1.4) / 1.4, s = Math.min(1, f / 0.7); return { gx: -s * PI * 2, y: S(s * PI) * 2.4, bi: s < 1 ? 2.8 : 0, bd: s < 1 ? 2.8 : 0 }; }],
    ['Patada Ninja', '🥋', (t) => { const k = S(t * 5); return { pd: Math.max(0, k) * 1.6, pi: Math.max(0, -k) * 1.6, bi: 1.2, bd: -0.5, y: A(k) * 0.35, gy: k * 0.4 }; }],
    ['Boxeo', '🥊', (t) => ({ bi: 1.55 * Math.max(0, S(t * 12)) + 0.3, bd: 1.55 * Math.max(0, -S(t * 12)) + 0.3, pi: 0.25, pd: -0.25, y: A(S(t * 6)) * 0.12 })],
    ['Salto Estrella', '⭐', (t) => { const k = A(S(t * 5)); return { bix: -k * 2.6, bdx: k * 2.6, pi: k * 0.3, pd: -k * 0.3, y: k * 1.2 }; }],
    ['Victoria', '🏆', (t) => ({ bd: 3.0, bdx: 0.2 + S(t * 8) * 0.15, bi: 0.2, y: A(S(t * 4)) * 0.3 })],
    ['Reverencia', '🙇', (t) => ({ gx: A(S(t * 2)) * 0.7, bix: -0.5, bdx: 0.5 })],
    ['Zombi', '🧟', (t) => ({ bi: 1.6 + S(t * 3) * 0.2, bd: 1.6 - S(t * 3) * 0.2, gz: S(t * 2.5) * 0.18, pi: S(t * 3) * 0.2, pd: -S(t * 3) * 0.2 })],
    ['Vuelo', '🦅', (t) => ({ bix: -1.6 - S(t * 7) * 0.9, bdx: 1.6 + S(t * 7) * 0.9, y: 1 + S(t * 3.5) * 0.4, pi: 0.25, pd: 0.25 })],
    ['Meditación', '🧘', (t) => ({ pi: 1.45, pd: 1.45, bi: 0.7, bd: 0.7, bix: -0.4, bdx: 0.4, y: 0.35 + S(t * 2) * 0.25 })],
    ['Marcha', '🥁', (t) => ({ pi: Math.max(0, S(t * 8)) * 1.1, pd: Math.max(0, -S(t * 8)) * 1.1, bi: -S(t * 8), bd: S(t * 8) })],
    ['Hélice', '🚁', (t) => ({ bix: -t * 12, bdx: t * 12, y: A(S(t * 3)) * 0.6 })],
    ['Señalar', '👉', (t) => { const k = Math.floor(t * 3) % 2; return { bdx: k ? 2.5 : -0.4, bd: k ? 0.2 : 0.9, bix: -0.5, gy: k ? 0.25 : -0.25, y: A(S(t * 9)) * 0.1 }; }],
    ['Risa', '😂', (t) => ({ gx: -0.25 + S(t * 16) * 0.08, bi: 0.9, bd: 0.9, bix: 0.3, bdx: -0.3, y: A(S(t * 16)) * 0.1 })],
    ['Llanto Dramático', '😭', (t) => ({ gx: 0.35, bi: 2.4, bd: 2.4, bix: 0.3, bdx: -0.3, gy: S(t * 7) * 0.15 })],
    ['Rana Saltarina', '🐸', (t) => { const k = A(S(t * 6)); return { pi: 1 - k, pd: 1 - k, bi: 1 - k, bd: 1 - k, y: k * 1.5, gx: (1 - k) * 0.3 }; }],
    ['Patinador', '⛸️', (t) => ({ gz: S(t * 4) * 0.3, pi: -Math.max(0, S(t * 4)) * 0.9, pd: -Math.max(0, -S(t * 4)) * 0.9, bix: -1 - S(t * 4) * 0.6, bdx: 1 - S(t * 4) * 0.6 })],
    ['Superhéroe', '🦸', (t) => ({ bd: 3.1, bix: -0.7, y: 0.6 + S(t * 4) * 0.5, gx: 0.2, pi: 0.15 })],
    ['Rey del Break', '🔥', (t) => ({ gz: PI * 0.5 * Math.min(1, t * 2), gy: t * 9, pi: 0.9, pd: -0.9, y: 0.7 })],
    ['Péndulo', '⏰', (t) => ({ gz: S(t * 5) * 0.45, bix: -0.3, bdx: 0.3, pi: S(t * 5) * 0.2, pd: S(t * 5) * 0.2 })],
    ['Cabeceo', '🎧', (t) => ({ gx: A(S(t * 8)) * 0.3, bi: 0.5 + S(t * 8) * 0.3, bd: 0.5 - S(t * 8) * 0.3, y: A(S(t * 8)) * 0.05 })],
    ['Campeón', '💪', (t) => ({ bix: -1.7, bdx: 1.7, bi: 0.4 + S(t * 6) * 0.4, bd: 0.4 + S(t * 6) * 0.4, gy: S(t * 3) * 0.7 })],
    ['Baile Disco', '🪩', (t) => ({ bi: 1.1 + S(t * 5) * 0.35, bd: 2.2, bix: -1.1, bdx: 1.2 + S(t * 7) * 0.4, pi: S(t * 6) * 0.55, pd: -S(t * 6) * 0.55, ki: 0.18 + A(S(t * 6)) * 0.2, kd: 0.12, gy: S(t * 3) * 0.55 })],
    ['Baile Groove', '🎶', (t) => ({ bi: 1.4 + S(t * 8) * 0.35, bd: 1.4 - S(t * 8) * 0.35, bix: -0.8, bdx: 0.8, pi: S(t * 4) * 0.6, pd: -S(t * 4) * 0.6, gx: S(t * 4) * 0.08, gz: S(t * 2) * 0.12 })],
    ['Dab', '😎', (t) => ({ bi: 2.8, bd: 0.2, bix: -2.5, bdx: 0.25, gx: -0.22, gy: S(t * 2) * 0.06, ki: 0.18 })],
    ['Dormir', '😴', (t) => ({ bi: 1.1, bd: 1.1, bix: 0.45, bdx: -0.45, gx: 0.42 + S(t * 1.8) * 0.035, y: -0.12 + S(t * 1.8) * 0.035 })],
    ['Desfile', '🚶', (t) => ({ bi: -0.25, bd: -0.25, pi: S(t * 5) * 0.72, pd: -S(t * 5) * 0.72, ki: Math.max(0, S(t * 5)) * 0.32, kd: Math.max(0, -S(t * 5)) * 0.32, gy: S(t * 2.5) * 0.08 })],
    ['Manos Arriba', '🙌', (t) => ({ bix: -2.7, bdx: 2.7, bi: 0.15, bd: 0.15, y: A(S(t * 4)) * 0.18 })],
    ['Corazón', '🫶', (t) => ({ bi: 1.7, bd: 1.7, bix: 0.4, bdx: -0.4, gx: 0.08 + S(t * 2) * 0.025, y: A(S(t * 3)) * 0.06 })],
    ['Paso Lateral', '👟', (t) => ({ pi: S(t * 6) * 0.45, pd: -S(t * 6) * 0.45, ki: A(S(t * 6)) * 0.22, kd: A(S(t * 6 + Math.PI)) * 0.22, bix: -0.9, bdx: 0.9, x: S(t * 3) * 0.16 })]
  ];
  // 20 estilos para cada movimiento: [nombre, velocidad, fuerza, extra(postura, t)]
  const ESTILOS = [
    ['Clásico', 1, 1], ['Turbo', 1.7, 1], ['Lento', 0.55, 1], ['Exagerado', 1, 1.4], ['Suave', 0.9, 0.6],
    ['Giratorio', 1, 1, (p, t) => (p.gy = (p.gy || 0) + t * 3.5)],
    ['Saltarín', 1, 1, (p, t) => (p.y = (p.y || 0) + A(S(t * 7)) * 0.8)],
    ['Flotante', 0.8, 1, (p, t) => (p.y = (p.y || 0) + 0.9 + S(t * 2.5) * 0.3)],
    ['Espejo', 1, 1, (p) => { [p.bi, p.bd] = [p.bd, p.bi]; [p.bix, p.bdx] = [-(p.bdx || 0), -(p.bix || 0)]; [p.pi, p.pd] = [p.pd, p.pi]; p.gy = -(p.gy || 0); p.gz = -(p.gz || 0); }],
    ['Inclinado', 1, 1, (p, t) => (p.gz = (p.gz || 0) + S(t * 3) * 0.3)],
    ['de Lado a Lado', 1, 1, (p, t) => (p.x = S(t * 3) * 1.1)],
    ['en Círculo', 1, 1, (p, t) => { p.x = S(t * 2.5) * 1.2; p.z = C(t * 2.5) * 1.2; p.gy = (p.gy || 0) + t * 2.5; }],
    ['Agachado', 1, 1, (p) => { p.y = (p.y || 0) - 0.25; p.gx = (p.gx || 0) + 0.3; p.pi = (p.pi || 0) + 0.35; p.pd = (p.pd || 0) - 0.35; }],
    ['Brazos Arriba', 1, 1, (p, t) => { p.bix = -2.7 - S(t * 8) * 0.25; p.bdx = 2.7 - S(t * 8) * 0.25; }],
    ['Con Patadas', 1, 1, (p, t) => { p.pi = Math.max(0, S(t * 7)) * 1.3; p.pd = Math.max(0, -S(t * 7)) * 1.3; }],
    ['a Pausas', 1, 1, null, (t) => Math.floor(t * 6) / 6],
    ['Acelerando', 1, 1, null, (t) => t * (0.5 + t * 0.22)],
    ['Doble Giro', 1.2, 1, (p, t) => (p.gy = (p.gy || 0) + S(t * 4) * PI)],
    ['Gelatina', 1, 1, (p, t) => { p.gz = (p.gz || 0) + S(t * 13) * 0.12; p.gx = (p.gx || 0) + C(t * 11) * 0.1; }],
    ['Legendario', 1.3, 1.2, (p, t) => { p.gy = (p.gy || 0) + t * 2; p.y = (p.y || 0) + 0.6 + A(S(t * 4)) * 0.7; }]
  ];
  const EMOTES = [];
  ESTILOS.forEach((e, j) => BAILES.forEach((b, i) => EMOTES.push({
    id: `emo_${i}_${j}`, nombre: b[0] + (j ? ' ' + e[0] : ''), icono: b[1], i, j,
    precio: !j && i < 3 ? 0 : 500
  })));

  function posturaEmote(em, t) {
    const e = ESTILOS[em.j];
    const tt = (e[4] ? e[4](t) : t) * e[1];
    const p = BAILES[em.i][2](tt);
    if (e[2] !== 1) ['bi', 'bd', 'bix', 'bdx', 'pi', 'pd', 'gz'].forEach((k) => { if (p[k]) p[k] *= e[2]; });
    if (e[3]) e[3](p, tt);
    return p;
  }

  // Packs = una forma de estar quieto + una de caminar + una de saltar (12 × 10 × 6 = 720)
  const CAMINAR = [
    ['Ninja', (f) => ({ gx: 0.45, bi: -1.2, bd: -1.2, pi: S(f) * 0.9, pd: -S(f) * 0.9 })],
    ['Robot', (f) => { const k = Math.sign(S(f)) * 0.55; return { bi: k, bd: -k, pi: -k, pd: k }; }],
    ['Zombi', (f) => ({ bi: 1.6, bd: 1.6, gz: S(f * 0.5) * 0.16, pi: -S(f) * 0.35, pd: S(f) * 0.35 })],
    ['Superhéroe', (f) => ({ gx: 0.55, bd: 3.0, bi: -0.6, pi: S(f) * 0.8, pd: -S(f) * 0.8, y: A(S(f)) * 0.2 })],
    ['Elegante', (f) => ({ bix: -0.35, bdx: 0.35, bi: S(f) * 0.2, bd: -S(f) * 0.2, pi: -S(f) * 0.45, pd: S(f) * 0.45, gz: S(f) * 0.05, gy: S(f) * 0.1 })],
    ['Saltitos', (f) => ({ y: A(S(f * 0.5)) * 0.7, bi: 0.6, bd: 0.6, bix: -0.6, bdx: 0.6 })],
    ['Pingüino', (f) => ({ gz: S(f) * 0.25, bix: -0.5, bdx: 0.5, pi: S(f) * 0.2, pd: -S(f) * 0.2 })],
    ['Atleta', (f) => ({ gx: 0.25, bi: S(f) * 1.5, bd: -S(f) * 1.5, pi: -S(f) * 1.1, pd: S(f) * 1.1, y: A(S(f)) * 0.25 })],
    ['Avión', (f) => ({ bix: -1.55, bdx: 1.55, gz: S(f * 0.3) * 0.2, pi: -S(f) * 0.7, pd: S(f) * 0.7 })],
    ['Fantasma', (f) => ({ y: 0.55 + S(f * 0.4) * 0.2, bi: 1.1 + S(f * 0.4) * 0.3, bd: 1.1 - S(f * 0.4) * 0.3, gx: 0.2 })],
    ['Corredor', (f) => ({ bi: -S(f) * 1.25, bd: S(f) * 1.25, pi: S(f) * 1.05, pd: -S(f) * 1.05, ei: 0.28 + Math.max(0, S(f)) * 0.3, ed: 0.28 + Math.max(0, -S(f)) * 0.3, ki: Math.max(0, -S(f)) * 0.5, kd: Math.max(0, S(f)) * 0.5, y: A(S(f * 2)) * 0.08 })],
    ['Caminata Suave', (f) => ({ bi: -S(f) * 0.42, bd: S(f) * 0.42, pi: S(f) * 0.58, pd: -S(f) * 0.58, ei: 0.12, ed: 0.12, gy: S(f) * 0.035, gz: S(f * 0.5) * 0.025 })]
  ];
  const QUIETO = [
    ['Zen', (t) => ({ y: 0.25 + S(t * 2) * 0.12, bix: -0.5, bdx: 0.5 })],
    ['Guardián', (t) => ({ bi: 1.3, bd: 1.3, bix: 0.9, bdx: -0.9, y: S(t * 2) * 0.03 })],
    ['Rapero', (t) => ({ gx: A(S(t * 5)) * 0.1, bd: 0.8 + S(t * 5) * 0.4, bix: -0.4, y: A(S(t * 5)) * 0.06 })],
    ['Curioso', (t) => ({ gy: S(t * 0.9) * 0.7, bix: -0.15, bdx: 0.15 })],
    ['Guerrero', (t) => ({ pi: 0.3, pd: -0.3, bd: 0.9, bdx: 0.5, bi: -0.3, y: S(t * 3) * 0.05 })],
    ['Relajado', (t) => ({ gz: S(t * 1.2) * 0.09, bi: S(t * 1.2) * 0.1, bd: -S(t * 1.2) * 0.1 })],
    ['Nervioso', (t) => ({ gy: S(t * 14) * 0.06, bi: 0.4 + S(t * 16) * 0.2, bd: 0.4 - S(t * 16) * 0.2 })],
    ['Campeón', (t) => ({ bix: -1.2, bdx: 1.2, bi: 0.3, bd: 0.3, y: A(S(t * 2.5)) * 0.08 })],
    ['Mago', (t) => ({ bd: 2.4 + S(t * 3) * 0.3, bdx: 0.4 + C(t * 3) * 0.3, y: 0.1 + S(t * 1.5) * 0.08 })],
    ['Bailarín', (t) => ({ gy: S(t * 3) * 0.25, pi: Math.max(0, S(t * 6)) * 0.3, bix: -0.7 - S(t * 3) * 0.3, bdx: 0.7 - S(t * 3) * 0.3 })]
  ];
  const SALTAR = [
    // En el rig R6 de Nova, los valores negativos rotan los brazos hacia el frente (-Z).
    ['Clásico', () => ({ bi: -2.7, bd: -2.7, pi: 0.25, pd: -0.25 })],
    ['Voltereta', (t) => ({ gx: -Math.min(1, t / 0.55) * PI * 2, bi: -2.8, bd: -2.8, pi: 0.9, pd: 0.9 })],
    ['Giro', (t) => ({ gy: Math.min(1, t / 0.55) * PI * 2, bix: -1.5, bdx: 1.5 })],
    ['Superman', () => ({ gx: 1.2, bi: -3.1, bd: -3.1 })],
    ['Estrella', () => ({ bix: -2.4, bdx: 2.4, pi: 0.7, pd: -0.7 })],
    ['Bomba', () => ({ pi: 1.5, pd: 1.5, bi: -1.2, bd: -1.2, gx: 0.3 })]
  ];
  const PACKS = [];
  CAMINAR.forEach((w, i) => QUIETO.forEach((q, j) => SALTAR.forEach((s, k) => PACKS.push({
    id: `anim_${i}_${j}_${k}`, nombre: `${w[0]} · ${q[0]} · ${s[0]}`, icono: ['🥷', '🤖', '🧟', '🦸', '🎩', '🐰', '🐧', '🏃', '✈️', '👻'][i], i, j, k, precio: 1500
  }))));
  const porId = new Map([...EMOTES, ...PACKS].map((x) => [x.id, x]));
  const tiene = (x) => x.precio === 0 || ownedItemIds.includes(x.id);
  equippedItems.ANIM = equippedItems.ANIM || 'anim_none';

  // ---------- Aplicar una postura a un muñeco ----------
  function posar(av, p, base) {
    const u = av.userData;
    if (!u || !u.leftArm) return;
    u.leftArm.rotation.x = -(p.bi || 0);
    u.rightArm.rotation.x = -(p.bd || 0);
    u.leftArm.rotation.z = p.bix || 0;
    u.rightArm.rotation.z = p.bdx || 0;
    if (u.leftElbow) u.leftElbow.rotation.x = p.ei || 0;
    if (u.rightElbow) u.rightElbow.rotation.x = p.ed || 0;
    if (u.leftKnee) u.leftKnee.rotation.x = p.ki || 0;
    if (u.rightKnee) u.rightKnee.rotation.x = p.kd || 0;
    if (u.head) { u.head.rotation.x = p.hx || 0; u.head.rotation.y = p.hy || 0; }
    // los brazos levantados se separan para que no se metan en el cuerpo
    if (u.rigType === 'NOVA_R6_CLASSIC') {
      u.leftArm.position.x = -0.905 - A(S((p.bix || 0) / 2)) * 0.08;
      u.rightArm.position.x = 0.905 + A(S((p.bdx || 0) / 2)) * 0.08;
      u.leftArm.position.y = u.rightArm.position.y = 2.60;
    } else {
      u.leftArm.position.x = -0.68 - A(S((p.bix || 0) / 2)) * 0.12;
      u.rightArm.position.x = 0.68 + A(S((p.bdx || 0) / 2)) * 0.12;
      u.leftArm.position.y = u.rightArm.position.y = 2.0;
    }
    u.leftLeg.rotation.x = -(p.pi || 0);
    u.rightLeg.rotation.x = -(p.pd || 0);
    const gx = p.gx || 0, gz = p.gz || 0;
    u.posando = true; // para que otros archivos no enderecen el muñeco
    av.rotation.set(gx, base.ry + (p.gy || 0), gz);
    // el giro es desde los pies: se compensa para que parezca desde la cintura
    av.position.set(base.x + (p.x || 0) + S(gz) * 1.4, base.y + (p.y || 0) + (1 - C(gx) * C(gz)) * 1.4, base.z + (p.z || 0) - S(gx) * 1.4);
  }
  function soltar(av, ry) {
    const u = av.userData;
    if (!u || !u.leftArm) return;
    u.posando = false;
    const arms = u.rigType === 'NOVA_R6_CLASSIC'
      ? [['leftArm', -0.905], ['rightArm', 0.905]]
      : [['leftArm', -0.68], ['rightArm', 0.68]];
    arms.forEach(([n, x]) => { u[n].rotation.set(0, 0, 0); u[n].position.x = x; u[n].position.y = u.rigType === 'NOVA_R6_CLASSIC' ? 2.60 : 2.0; });
    ['leftElbow','rightElbow','leftKnee','rightKnee'].forEach((n) => { if (u[n]) u[n].rotation.set(0,0,0); });
    if (u.head) u.head.rotation.set(0,0,0);
    av.rotation.set(0, ry, 0);
  }

  // ---------- En el juego ----------
  let juego = null, socket = null;
  const activos = {}; // 'yo' o socketId -> { emote, desde }
  const equipo = {};  // socketId -> id del pack
  const estados = {}; // para saber si cada muñeco camina o salta

  function mover(clave, av, base, aire, packId, ahora) {
    const e = estados[clave] || (estados[clave] = { x: base.x, z: base.z, fase: 0, mueve: 0, salto: 0, t: ahora, usado: false });
    const dist = Math.hypot(base.x - e.x, base.z - e.z);
    const dt = Math.min(0.1, (ahora - e.t) / 1000);
    e.x = base.x; e.z = base.z; e.t = ahora;
    if (dist > 0.01) { e.mueve = ahora; e.fase += Math.min(dist, 1) * 1.7; }
    e.salto = aire ? e.salto + dt : 0;
    const camina = ahora - e.mueve < 160;
    const activo = activos[clave];
    let postura = null;
    if (activo) {
      if (camina && ahora - activo.desde > 500 || ahora - activo.desde > 12000) delete activos[clave];
      else postura = posturaEmote(activo.emote, (ahora - activo.desde) / 1000);
    }
    if (!postura) {
      const pack = porId.get(packId);
      if (pack && pack.id.startsWith('anim_')) {
        postura = aire ? SALTAR[pack.k][1](e.salto) : camina ? CAMINAR[pack.i][1](e.fase) : QUIETO[pack.j][1](ahora / 1000);
      } else if (clave !== 'yo') {
        // Los demás jugadores también reciben locomoción e idle aunque no lleven un pack comprado.
        postura = aire ? SALTAR[0][1](e.salto) : camina ? CAMINAR[11][1](e.fase) : QUIETO[0][1](ahora / 1000);
      }
    }
    if (postura) {
      posar(av, postura, base);
      e.usado = true;
    } else if (e.usado) {
      soltar(av, base.ry);
      av.position.set(base.x, base.y, base.z);
      e.usado = false;
    }
  }

  function bailar(id) {
    const emote = porId.get(id);
    if (!emote || !juego || activeCar) return;
    activos.yo = { emote, desde: performance.now() };
    if (socket && socket.connected) socket.emit('emote', id);
    rueda.style.display = 'none';
  }

  const dibujar = renderer.render.bind(renderer);
  renderer.render = function (sc, cam) {
    if (juego && inActiveGame && sc === scene) {
      const ahora = performance.now();
      if (!activeCar && juego !== 'sim_coches') {
        mover('yo', myAvatar, { x: myData.x, y: myData.y, z: myData.z, ry: myData.ry }, !myData.onGround, equippedItems.ANIM, ahora);
        const otros = window.mpOthers || {};
        Object.keys(otros).forEach((id) => {
          if (!activos[id] && !porId.has(equipo[id]) && !(estados[id] && estados[id].usado)) return;
          const o = otros[id];
          mover(id, o.av, { x: o.tx, y: o.ty, z: o.tz, ry: o.tr }, A(o.ty - (estados[id] ? estados[id].y0 : o.ty)) > 0.05, equipo[id], ahora);
          if (estados[id]) estados[id].y0 = o.ty;
        });
      }
    }
    dibujar(sc, cam);
  };

  // en el catálogo: el muñeco muestra tu pack, o el emote/pack que tocaste
  let vistaPrevia = null; // { item, desde }
  window.animarMuneco = function (av, a) {
    if (!a.catalogo) return;
    const ahora = performance.now() / 1000;
    const base = { x: 0, y: 0, z: 0, ry: av.rotation.y };
    const item = vistaPrevia ? vistaPrevia.item : porId.get(equippedItems.ANIM);
    if (!item) { soltar(av, base.ry); av.position.set(0, 0, 0); posar(av, {}, base); return; }
    if (item.id.startsWith('emo_')) return posar(av, posturaEmote(item, ahora - vistaPrevia.desde), base);
    // un pack se muestra quieto, caminando y saltando, por turnos
    const c = ahora % 6;
    const p = c < 2 ? QUIETO[item.j][1](ahora) : c < 4.6 ? CAMINAR[item.i][1](ahora * 7) : SALTAR[item.k][1](c - 4.6);
    if (c >= 4.6) p.y = (p.y || 0) + Math.max(0, S((c - 4.6) / 1.4 * PI)) * 1.2;
    posar(av, p, base);
  };

  // ---------- Interfaz ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #btnEmotes{display:none;position:fixed;left:8px;top:40%;z-index:15;width:48px;height:48px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(15,23,42,.85);font-size:1.4rem;cursor:pointer}
    @media (max-height:450px){#btnEmotes{top:26%}}
    #rueda{display:none;position:fixed;left:64px;top:22%;z-index:30;width:min(270px,calc(100vw - 80px));max-height:48vh;overflow-y:auto;touch-action:pan-y;background:rgba(15,23,42,.95);border-radius:14px;padding:8px;grid-template-columns:1fr 1fr 1fr;gap:6px}
    #rueda button{border:0;border-radius:10px;background:#1f2937;color:#fff;padding:8px 2px;font-size:.66rem;font-weight:800;cursor:pointer}
    #rueda span{display:block;font-size:1.4rem}
    #seccionAnim{display:none}
    .an-tabs{display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap}
    .an-tabs button,.an-mas,.an-boton{border:0;border-radius:999px;padding:9px 14px;font-weight:900;cursor:pointer;background:#e5e7eb;color:#111827}
    .an-tabs button.activa{background:#7c3aed;color:#fff}
    .an-buscar{width:100%;padding:11px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:1rem;margin-bottom:10px;user-select:text;touch-action:auto}
    .an-rejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
    .an-carta{border:2px solid #e5e7eb;border-radius:12px;background:#fff;color:#111827;padding:8px;text-align:center;font-size:.75rem;font-weight:800;cursor:pointer;display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:space-between}
    .an-carta.puesto{border-color:#16a34a;background:#dcfce7}
    .an-carta.probando{outline:3px solid #f59e0b}
    .an-carta span{font-size:1.6rem}
    .an-carta .an-boton{background:#2563eb;color:#fff;padding:6px 10px;font-size:.72rem}
    .an-mas{margin:12px auto;display:block}
    #misAnim h4{margin:14px 0 8px;color:#0f172a}
    #misAnim{width:100%}
  `;
  document.head.appendChild(estilo);
  const el = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (tag === 'button') e.type = 'button';
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };

  // botón de emotes en el juego
  const boton = el('button', '', '😄');
  boton.id = 'btnEmotes';
  boton.title = 'Emotes (B)';
  const rueda = el('div');
  rueda.id = 'rueda';
  document.body.append(boton, rueda);
  function abrirRueda() {
    if (rueda.style.display === 'grid') { rueda.style.display = 'none'; return; }
    rueda.textContent = '';
    EMOTES.filter(tiene).forEach((x) => {
      const b = el('button');
      b.append(el('span', '', x.icono), x.nombre);
      b.onclick = () => bailar(x.id);
      rueda.appendChild(b);
    });
    rueda.style.display = 'grid';
  }
  boton.onclick = abrirRueda;
  window.addEventListener('keydown', (e) => { if (juego && e.code === 'KeyB' && e.target.tagName !== 'INPUT') abrirRueda(); });

  function poner(x) {
    equippedItems.ANIM = equippedItems.ANIM === x.id ? 'anim_none' : x.id;
    vistaPrevia = null;
    pintarTienda();
    pintarMios();
  }
  function comprar(x, b) {
    if (robuxCount < x.precio) { b.textContent = 'Te faltan ' + conComas(x.precio - robuxCount); return; }
    robuxCount -= x.precio;
    ownedItemIds.push(x.id);
    updateHudStats();
    if (x.id.startsWith('anim_')) equippedItems.ANIM = x.id;
    pintarTienda();
    pintarMios();
  }

  function carta(x) {
    const c = el('div', 'an-carta' + (equippedItems.ANIM === x.id ? ' puesto' : '') + (vistaPrevia && vistaPrevia.item === x ? ' probando' : ''));
    c.dataset.id = x.id;
    const esPack = x.id.startsWith('anim_');
    const b = el('button', 'an-boton', !tiene(x) ? '💎 ' + conComas(x.precio) : !esPack ? '▶ Probar' : equippedItems.ANIM === x.id ? 'Quitar' : 'Poner');
    b.onclick = (ev) => {
      ev.stopPropagation();
      if (!tiene(x)) comprar(x, b);
      else if (esPack) poner(x);
      else previa(x);
    };
    c.onclick = () => previa(x);
    c.append(el('span', '', x.icono), el('div', '', x.nombre), b);
    return c;
  }
  function previa(x) {
    vistaPrevia = { item: x, desde: performance.now() / 1000 };
    document.querySelectorAll('.an-carta').forEach((c) => c.classList.toggle('probando', c.dataset.id === x.id));
  }

  // catálogo: dos mini secciones
  const seccion = el('div');
  seccion.id = 'seccionAnim';
  const tabs = el('div', 'an-tabs');
  const tabPacks = el('button', 'activa', '🚶 Packs de movimiento (720)');
  const tabEmotes = el('button', '', '💃 Emotes y gestos (760)');
  tabs.append(tabPacks, tabEmotes);
  const buscar = el('input', 'an-buscar');
  buscar.type = 'search';
  buscar.placeholder = '🔍 Buscar (ej: ninja, robot, turbo)';
  buscar.addEventListener('keydown', (e) => e.stopPropagation());
  const rejilla = el('div', 'an-rejilla');
  const mas = el('button', 'an-mas', 'Ver más');
  seccion.append(tabs, buscar, rejilla, mas);
  $('buySubView').appendChild(seccion);
  let tipo = 'packs', cuantos = 40;
  const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  function pintarTienda() {
    const palabras = limpio(buscar.value).split(/\s+/).filter(Boolean);
    const lista = (tipo === 'packs' ? PACKS : EMOTES).filter((x) => palabras.every((p) => limpio(x.nombre).includes(p)));
    rejilla.textContent = '';
    lista.slice(0, cuantos).forEach((x) => rejilla.appendChild(carta(x)));
    mas.style.display = lista.length > cuantos ? 'block' : 'none';
    mas.textContent = 'Ver más (' + (lista.length - cuantos) + ')';
  }
  const elegir = (t) => {
    tipo = t; cuantos = 40;
    tabPacks.classList.toggle('activa', t === 'packs');
    tabEmotes.classList.toggle('activa', t === 'emotes');
    pintarTienda();
  };
  tabPacks.onclick = () => elegir('packs');
  tabEmotes.onclick = () => elegir('emotes');
  buscar.oninput = () => { cuantos = 40; pintarTienda(); };
  mas.onclick = () => { cuantos += 40; pintarTienda(); };

  const pill = el('button', 'pill', 'Animaciones y emotes');
  pill.dataset.type = 'ANIM';
  $('itemTypePills').appendChild(pill);
  function mostrarSeccion(si) {
    seccion.style.display = si ? 'block' : 'none';
    $('shopGrid').style.display = si ? 'none' : '';
    const otroBuscar = $('buscarItem');
    if (otroBuscar) otroBuscar.style.display = si ? 'none' : '';
    if (si) pintarTienda();
    else vistaPrevia = null;
  }
  document.querySelectorAll('#itemTypePills .pill').forEach((p) => {
    p.addEventListener('click', () => {
      if (p === pill) {
        document.querySelectorAll('#itemTypePills .pill').forEach((q) => q.classList.toggle('active', q === pill));
        selectedShopType = 'ANIM';
        renderShopCatalog();
      }
      mostrarSeccion(p === pill);
    });
  });
  const catalogoAntes = window.renderShopCatalog;
  window.renderShopCatalog = function () {
    catalogoAntes();
    if (selectedShopType === 'ANIM') {
      [...$('shopGrid').parentNode.children].forEach((h) => { if (h.tagName === 'P') h.style.display = 'none'; });
    }
  };

  // personalizar: lo que ya tienes, para ponerlo o quitarlo
  const mios = el('div');
  mios.id = 'misAnim';
  $('customSubView').appendChild(mios);
  function pintarMios() {
    mios.textContent = '';
    [['🚶 Mis packs de animación', PACKS], ['💃 Mis emotes', EMOTES]].forEach(([titulo, todos]) => {
      const lista = todos.filter(tiene);
      const g = el('div', 'an-rejilla');
      lista.forEach((x) => g.appendChild(carta(x)));
      mios.append(el('h4', '', titulo), g);
      if (!lista.length) g.textContent = 'Todavía no tienes. Consíguelos en el Catálogo Avatar.';
    });
  }
  const controlesAntes = window.renderCustomizeControls;
  window.renderCustomizeControls = function () {
    controlesAntes();
    pintarMios();
  };
  $('modeCustomBtn').addEventListener('click', pintarMios);

  // ---------- Entrar, salir y multijugador ----------
  const limpiar = () => Object.keys(estados).forEach((k) => delete estados[k]);
  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    if (estados.yo && estados.yo.usado) soltar(myAvatar, 0);
    limpiar();
    delete activos.yo;
    cargarAntes(id);
    juego = id;
    boton.style.display = id === 'sim_coches' ? 'none' : 'block';
    rueda.style.display = 'none';
  };
  $('leaveGameBtn').addEventListener('click', () => {
    juego = null;
    if (estados.yo && estados.yo.usado) soltar(myAvatar, 0);
    limpiar();
    delete activos.yo;
    boton.style.display = rueda.style.display = 'none';
  });
  window.addEventListener('mp-socket', (ev) => {
    socket = ev.detail;
    const anotar = (p) => { equipo[p.id] = p.eq && p.eq.ANIM; };
    socket.on('currentPlayers', (all) => Object.values(all).forEach(anotar));
    socket.on('newPlayer', anotar);
    socket.on('playerDisconnected', (id) => { delete equipo[id]; delete activos[id]; delete estados[id]; });
    socket.on('emote', (d) => {
      const emote = porId.get(d.emote);
      if (emote) activos[d.id] = { emote, desde: performance.now() };
    });
  });
  window.animaciones = { EMOTES, PACKS, posturaEmote };
})();
