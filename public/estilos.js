// estilos.js: 30 estilos de juego distintos (cada uno con su mapa, reglas, objetivo y miniatura).
// Se carga DESPUÉS de worlds.js y ANTES de Lobby.js.
(function () {
  'use strict';
  const THEMES = window.mundos.THEMES;
  const PI = Math.PI, S = Math.sin, C = Math.cos, hyp = Math.hypot, abs = Math.abs;
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function azarDe(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- herramientas para construir ----------
  let J = null; // la partida actual
  const mats = {};
  const mat = (c, brillo) => mats[c + '_' + !!brillo] || (mats[c + '_' + !!brillo] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: brillo ? c : 0x000000, emissiveIntensity: brillo ? 0.45 : 1 }));
  function poner(obj) { scene.add(obj); propsObjects.push(obj); return obj; }
  function caja(x, y, z, w, h, d, c, brillo) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, brillo));
    m.position.set(x, y, z);
    return poner(m);
  }
  function bola(x, y, z, r, c, brillo) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(c, brillo));
    m.position.set(x, y, z);
    return poner(m);
  }
  function aro(x, y, z, r, c) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.4, 8, 28), mat(c, true));
    m.position.set(x, y, z);
    return poner(m);
  }
  // piso en el que te puedes parar (y = altura de arriba)
  const piso = (x, y, z, w, d, c, grosor) => createBlock(x, y - (grosor || 1) / 2, z, w, grosor || 1, d, c);
  function quitarPiso(p) { const i = platforms.indexOf(p); if (i >= 0) platforms.splice(i, 1); p.mesh.visible = false; }
  function volverPiso(p) { if (platforms.indexOf(p) < 0) platforms.push(p); p.mesh.visible = true; }
  const encima = (p) => myData.onGround && abs(myData.y - p.maxY) < 0.1 && myData.x > p.minX - 0.4 && myData.x < p.maxX + 0.4 && myData.z > p.minZ - 0.4 && myData.z < p.maxZ + 0.4;
  const cerca = (x, z, r, y) => hyp(myData.x - x, myData.z - z) < r && (y === undefined || abs(myData.y - y) < 4);
  const sonar = (n) => { if (window.sonar) window.sonar(n); };
  // pared que sí frena
  function chocar(x, z, w, d, alto) {
    const r = 0.55;
    if (myData.y > alto || myData.x < x - w / 2 - r || myData.x > x + w / 2 + r || myData.z < z - d / 2 - r || myData.z > z + d / 2 + r) return false;
    const lados = [myData.x - (x - w / 2 - r), x + w / 2 + r - myData.x, myData.z - (z - d / 2 - r), z + d / 2 + r - myData.z];
    const m = Math.min(...lados);
    if (m === lados[0]) myData.x -= m; else if (m === lados[1]) myData.x += m; else if (m === lados[2]) myData.z -= m; else myData.z += m;
    return true;
  }
  function ir(x, y, z) { myData.x = x; myData.y = y; myData.z = z; myData.vy = 0; }
  function perder(texto) {
    sonar('caer');
    J.aviso = texto || '💥 ¡Otra vez!';
    J.avisoHasta = J.t + 100;
    respawnPlayer();
    if (J.alPerder) J.alPerder();
  }
  function marca(texto) { J.texto = texto; }
  function ganar() {
    if (J.ganado) return;
    J.ganado = true;
    scoreCount += 100;
    completeQuestIfReady(1);
    updateHudStats();
    sonar('mision');
    cartel.textContent = '🏆 ¡GANASTE!';
    cartel.style.display = 'block';
    const mio = J;
    setTimeout(() => { if (J === mio) cartel.style.display = 'none'; }, 3500);
    for (let i = 0; i < 14; i++) createCoin(myData.x + S(i * 0.45) * 5, myData.y + 1.5, myData.z + C(i * 0.45) * 5);
  }
  function suelo(c, tam) { piso(0, 0, 0, tam, tam, c); createPerimeterWalls(tam, J.th.wall); }
  function meta(x, y, z) {
    piso(x, y, z, 14, 14, 0xfbbf24);
    caja(x - 6, y + 5, z, 1, 10, 1, 0xf59e0b);
    caja(x + 6, y + 5, z, 1, 10, 1, 0xf59e0b);
    caja(x, y + 10, z, 14, 2, 1, 0x22c55e, true);
    J.meta = { x, y: y + 1, z };
    return () => { if (cerca(x, z, 6.5, y)) ganar(); };
  }
  const color = (i) => J.th.cols[((i % J.th.cols.length) + J.th.cols.length) % J.th.cols.length];
  const ent = (a, b) => a + Math.floor(J.R() * (b - a + 1));
  const real = (a, b) => a + J.R() * (b - a);
  const seg = (f) => Math.max(0, Math.ceil(f / 60));
  // algo que sobrevivir durante "total" segundos
  function aguantar(total, texto) {
    let van = 0;
    return {
      avanzar(dt) {
        van += dt;
        marca(`⏱️ ${texto}: aguanta ${seg(total * 60 - van)} s`);
        if (van >= total * 60) ganar();
      },
      reiniciar() { if (!J.ganado) van = 0; }
    };
  }
  // cosas para recoger tocándolas
  function recoger(lista, texto, alTerminar) {
    let n = 0;
    const total = lista.length;
    return () => {
      lista.forEach((o) => {
        if (o.visible && cerca(o.position.x, o.position.z, 2.4, o.position.y - 1.5)) { o.visible = false; n++; sonar('moneda'); }
        o.rotation.y += 0.04;
      });
      marca(`${texto}: ${n}/${total}`);
      if (n >= total) (alTerminar || ganar)();
    };
  }
  function personaje(c, x, y, z) {
    const g = new THREE.Group();
    const parte = (w, h, d, col, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col)); m.position.set(px, py, pz); g.add(m); };
    parte(1.2, 1.4, 0.7, c, 0, 1.4, 0); parte(0.9, 0.9, 0.9, c, 0, 2.6, 0); parte(0.5, 0.8, 0.5, 0x111827, -0.3, 0.4, 0); parte(0.5, 0.8, 0.5, 0x111827, 0.3, 0.4, 0);
    parte(0.2, 0.2, 0.1, 0xffffff, -0.2, 2.7, 0.48); parte(0.2, 0.2, 0.1, 0xffffff, 0.2, 2.7, 0.48);
    g.position.set(x, y, z);
    return poner(g);
  }

  // ====================== LOS 30 ESTILOS ======================
  // [clave, nombre, icono, categoría, descripción, objetivo, constructor]
  const ESTILOS = [
    ['cristal', 'Puente de Cristal', '🪟', 'OBBY', 'Cada paso hay dos vidrios y solo uno aguanta. Memoriza cuál es.', 'Cruza el puente', () => {
      piso(0, 10, 4, 12, 12, 0x475569); checkpointPos = { x: 0, y: 11, z: 4 };
      const n = 9 + J.nivel * 4, pares = [];
      for (let i = 0; i < n; i++) {
        const buena = ent(0, 1);
        [-1, 1].forEach((l, k) => {
          const p = piso(l * 3.2, 10, -6 - i * 6.2, 4.6, 4.2, 0x7dd3fc, 0.5);
          pares.push({ p, falsa: k !== buena, i });
        });
      }
      const fin = meta(0, 10, -6 - n * 6.2 - 6);
      J.alPerder = () => pares.forEach((q) => { if (q.falsa) volverPiso(q.p); });
      return () => {
        let paso = 0;
        pares.forEach((q) => { if (encima(q.p)) { if (q.falsa) { quitarPiso(q.p); sonar('golpe'); } else paso = q.i + 1; } });
        if (paso) J.paso = paso;
        marca(`🪟 Vidrio ${J.paso || 0}/${n}`);
        if (myData.y < 2) perder('💥 ¡Ese vidrio se rompió!');
        fin();
      };
    }],
    ['hunde', 'Suelo que se Hunde', '🕳️', 'ARENA', 'Cada bloque que pisas se cae. No dejes de moverte.', 'Aguanta sin caer', () => {
      const lado = 11, bloques = [];
      for (let x = 0; x < lado; x++) for (let z = 0; z < lado; z++) bloques.push({ p: piso((x - 5) * 4.2, 12, (z - 5) * 4.2, 3.9, 3.9, color(x + z)), t: 0 });
      checkpointPos = { x: 0, y: 13, z: 0 };
      const reto = aguantar(30 + J.nivel * 15, 'Suelo que se hunde');
      J.alPerder = () => { bloques.forEach((b) => { volverPiso(b.p); b.t = 0; }); reto.reiniciar(); };
      return (dt) => {
        bloques.forEach((b) => {
          if (!b.t && encima(b.p) && !J.ganado) b.t = 0.001;
          if (b.t) { b.t += dt; if (b.t > 28 - J.nivel * 8) quitarPiso(b.p); }
        });
        if (myData.y < 4) perder('🕳️ ¡Te caíste!');
        reto.avanzar(dt);
      };
    }],
    ['color', 'Color Correcto', '🎨', 'MINIJUEGOS', 'Corre al color que se pida antes de que los demás desaparezcan.', 'Supera las rondas', () => {
      const cols = [['ROJO', 0xef4444], ['AZUL', 0x2563eb], ['VERDE', 0x22c55e], ['AMARILLO', 0xfacc15]];
      const losas = [];
      for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) {
        const c = (x + z * (1 + ent(0, 1)) + ent(0, 3)) % 4;
        losas.push({ p: piso((x - 2.5) * 6, 10, (z - 2.5) * 6, 5.8, 5.8, cols[c][1]), c });
      }
      checkpointPos = { x: 0, y: 11, z: 0 };
      const total = 6 + J.nivel * 3;
      let ronda = 0, t = 0, pide = ent(0, 3);
      J.alPerder = () => { ronda = 0; t = 0; losas.forEach((l) => volverPiso(l.p)); };
      return (dt) => {
        if (J.ganado) return;
        t += dt;
        const limite = Math.max(110, 240 - ronda * 15 - J.nivel * 30);
        if (t > limite && t - dt <= limite) { losas.forEach((l) => { if (l.c !== pide) quitarPiso(l.p); }); sonar('golpe'); }
        if (t > limite + 130) {
          t = 0; ronda++; pide = ent(0, 3);
          losas.forEach((l) => volverPiso(l.p));
          sonar('punto');
          if (ronda >= total) ganar();
        }
        marca(`🎨 Ronda ${ronda + 1}/${total}: ¡ve al ${cols[pide][0]}! ${t < limite ? seg(limite - t) : ''}`);
        if (myData.y < 3) perder('🎨 Color equivocado');
      };
    }],
    ['meteoros', 'Lluvia de Meteoritos', '☄️', 'ARENA', 'Caen meteoritos del cielo. La sombra roja avisa dónde.', 'Sobrevive', () => {
      suelo(J.th.cols[4], 80);
      const rocas = [];
      for (let i = 0; i < 9 + J.nivel * 5; i++) rocas.push({ r: bola(0, -20, 0, 2.2, 0x7c2d12, true), s: caja(0, -20, 0, 4.4, 0.1, 4.4, 0xef4444, true), t: -i * 17 });
      const reto = aguantar(35 + J.nivel * 10, 'Meteoritos');
      J.alPerder = () => reto.reiniciar();
      return (dt) => {
        rocas.forEach((m, i) => {
          m.t += dt;
          if (m.t < 0) return;
          if (m.t === dt || m.t > 100) {
            m.t = dt + 0.001;
            const sigue = i % 3 === 0;
            const x = sigue ? myData.x : real(-36, 36), z = sigue ? myData.z : real(-36, 36);
            m.s.position.set(x, 0.1, z);
            m.x = x; m.z = z;
          }
          if (m.x === undefined) return;
          const y = 45 - m.t * 0.55;
          m.r.position.set(m.x, Math.max(1, y), m.z);
          m.r.rotation.x += 0.1;
          if (!J.ganado && y < 3 && y > -6 && cerca(m.x, m.z, 2.8, 0)) { m.t = 101; perder('☄️ ¡Te cayó un meteorito!'); }
        });
        reto.avanzar(dt);
      };
    }],
    ['barra', 'Barra Giratoria', '🌀', 'ARENA', 'Una barra gigante da vueltas cada vez más rápido. Salta sobre ella.', 'Sobrevive saltando', () => {
      piso(0, 8, 0, 34, 34, color(1));
      checkpointPos = { x: 0, y: 9, z: 12 };
      caja(0, 10, 0, 3, 4, 3, 0x111827);
      const barra = caja(0, 9, 0, 32, 1.1, 1.2, 0xef4444, true);
      const reto = aguantar(30 + J.nivel * 10, 'Salta la barra');
      let a = 0, v = 0.018 + J.nivel * 0.006, gracia = 90;
      J.alPerder = () => { reto.reiniciar(); v = 0.018 + J.nivel * 0.006; a = 0; gracia = 90; };
      return (dt) => {
        v += 0.000006 * dt; a += v * dt; gracia -= dt;
        barra.rotation.y = -a;
        const r = hyp(myData.x, myData.z);
        const dist = abs(S(Math.atan2(myData.z, myData.x) - a)) * r;
        if (!J.ganado && gracia < 0 && r > 2 && r < 16 && dist < 1 && myData.y < 9.5) perder('🌀 ¡La barra te pegó!');
        chocar(0, 0, 3, 3, 13);
        if (myData.y < 2) perder();
        reto.avanzar(dt);
      };
    }],
    ['marea', 'Lava Creciente', '🌋', 'OBBY', 'La lava sube sin parar. Trepa la torre en espiral antes de que te alcance.', 'Llega a la cima', () => {
      suelo(J.th.cols[3], 70);
      checkpointPos = { x: 14, y: 1, z: 0 };
      const n = 34 + J.nivel * 10, giro = J.R() < 0.5 ? 0.42 : -0.42;
      for (let i = 0; i < n; i++) piso(C(i * giro) * 14, 1.6 + i * 1.35, S(i * giro) * 14, 6.2, 6.2, color(i));
      const alto = 1.6 + n * 1.35;
      const fin = meta(0, alto, 0);
      piso(C((n - 1) * giro) * 8, alto, S((n - 1) * giro) * 8, 7, 7, 0xfbbf24);
      const lava = caja(0, -6, 0, 66, 1, 66, 0xf97316, true);
      let y = -5;
      J.alPerder = () => { y = -5; };
      ir(14, 1, 0);
      return (dt) => {
        if (!J.ganado) y += (0.017 + J.nivel * 0.006) * dt;
        lava.position.y = y;
        marca(`🌋 Altura ${Math.max(0, Math.round(myData.y))}/${Math.round(alto)}`);
        if (myData.y < y + 0.4 && !J.ganado) perder('🌋 ¡La lava te alcanzó!');
        fin();
      };
    }],
    ['aros', 'Vuelo de Aros', '⭕', 'MINIJUEGOS', 'Atraviesa los aros en orden usando super saltos.', 'Pasa todos los aros', () => {
      suelo(J.th.cols[2], 140);
      const n = 10 + J.nivel * 5, lista = [];
      for (let i = 0; i < n; i++) lista.push(aro(real(-55, 55), i % 3 === 2 ? 7 : 2.8, real(-55, 55), 2.8, 0x64748b));
      let toca = 0, t = 0;
      const guia = caja(0, 30, 0, 0.5, 60, 0.5, 0xfde047, true);
      return (dt) => {
        t += dt;
        const a = lista[toca];
        if (a && !J.ganado) {
          a.material = mat(0xfde047, true);
          a.rotation.y += 0.03;
          guia.position.set(a.position.x, a.position.y + 33, a.position.z);
          if (cerca(a.position.x, a.position.z, 2.6) && abs(myData.y + 1.5 - a.position.y) < 3.2) { a.visible = false; toca++; sonar('punto'); }
        }
        // en los aros altos, salta más
        if (a && a.position.y > 4 && cerca(a.position.x, a.position.z, 9) && myData.vy > 0 && myData.vy < 0.29) myData.vy += 0.008 * dt;
        marca(`⭕ Aro ${toca}/${n} · ${Math.floor(t / 60)} s`);
        if (toca >= n) { guia.visible = false; ganar(); }
      };
    }],
    ['estrellas', 'Caza de Estrellas', '🌟', 'MINIJUEGOS', 'Junta todas las estrellas antes de que se acabe el tiempo.', 'Junta las estrellas a tiempo', () => {
      suelo(J.th.cols[1], 120);
      for (let i = 0; i < 24; i++) caja(real(-52, 52), 1.2, real(-52, 52), real(2, 7), 2.4, real(2, 7), color(i));
      let lista = [], tiempo, junta;
      const nueva = () => {
        lista.forEach((o) => (o.visible = false));
        lista = [];
        for (let i = 0; i < 12 + J.nivel * 6; i++) {
          const o = new THREE.Mesh(new THREE.OctahedronGeometry(1), mat(0xfde047, true));
          o.position.set(real(-50, 50), 4, real(-50, 50));
          lista.push(poner(o));
        }
        junta = recoger(lista, '🌟 Estrellas');
        tiempo = (95 - J.nivel * 5) * 60;
      };
      nueva();
      J.alPerder = nueva;
      return (dt) => {
        if (J.ganado) return;
        tiempo -= dt;
        lista.forEach((o) => { if (o.visible && hyp(myData.x - o.position.x, myData.z - o.position.z) < 2.6) o.position.y = myData.y + 1.5; });
        junta();
        J.texto += ` · quedan ${seg(tiempo)} s`;
        if (tiempo <= 0) perder('⌛ ¡Se acabó el tiempo!');
      };
    }],
    ['monstruo', 'Escapa del Monstruo', '👹', 'ARENA', 'Un monstruo te persigue. Consigue todas las llaves sin que te atrape.', 'Consigue las llaves', () => {
      suelo(0x1f2937, 100);
      for (let i = 0; i < 30; i++) caja(real(-45, 45), 3, real(-45, 45), 3, 6, 3, J.th.wall);
      const llaves = [];
      for (let i = 0; i < 6 + J.nivel * 2; i++) llaves.push(caja(real(-42, 42), 1.5, real(-42, 42), 0.5, 1.8, 0.5, 0xfacc15, true));
      const m = personaje(0x991b1b, 40, 0, -40);
      m.scale.set(2, 2, 2);
      const junta = recoger(llaves, '🔑 Llaves', ganar);
      let espera = 150;
      J.alPerder = () => { m.position.set(40, 0, -40); espera = 120; };
      return (dt) => {
        junta();
        espera -= dt;
        if (J.ganado || espera > 0) return;
        const dx = myData.x - m.position.x, dz = myData.z - m.position.z, d = hyp(dx, dz) || 1;
        const v = (0.1 + J.nivel * 0.035) * dt;
        m.position.x += dx / d * v; m.position.z += dz / d * v;
        m.rotation.y = Math.atan2(dx, dz);
        m.position.y = abs(S(J.t * 0.2)) * 0.6;
        if (d < 2.2 && myData.y < 5) perder('👹 ¡Te atrapó!');
      };
    }],
    ['luz', 'Luz Roja Luz Verde', '🚦', 'MINIJUEGOS', 'Avanza con luz verde. Con luz roja, ¡quieto!', 'Llega a la meta', () => {
      piso(0, 0, -60, 36, 160, J.th.cols[2]);
      const fin = meta(0, 0.1, -130);
      const poste = caja(0, 6, -142, 1.5, 12, 1.5, 0x111827);
      const luz = bola(0, 14, -142, 3.4, 0x22c55e, true);
      let verde = true, t = 150, antes = null;
      J.alPerder = () => { verde = true; t = 150; antes = null; };
      return (dt) => {
        poste.rotation.y += verde ? 0 : 0.01;
        if (J.ganado) return;
        t -= dt;
        if (t <= 0) {
          verde = !verde;
          t = verde ? real(110, 240 - J.nivel * 60) : real(90, 180);
          luz.material = mat(verde ? 0x22c55e : 0xef4444, true);
          sonar(verde ? 'punto' : 'aviso');
          antes = null;
        }
        if (!verde) {
          const gracia = antes === null ? 28 - J.nivel * 8 : 0;
          if (antes === null) antes = { espera: gracia, x: null };
          antes.espera -= dt;
          if (antes.espera <= 0) {
            if (antes.x === null) antes = { espera: 0, x: myData.x, z: myData.z };
            else if (hyp(myData.x - antes.x, myData.z - antes.z) > 0.4) return perder('🔴 ¡Te moviste!');
          }
        }
        marca(verde ? '🟢 LUZ VERDE: ¡avanza!' : '🔴 LUZ ROJA: ¡no te muevas!');
        fin();
      };
    }],
    ['pintar', 'Pinta el Piso', '🖌️', 'MINIJUEGOS', 'Cada losa que pisas se pinta. Píntalas todas.', 'Pinta todo el piso', () => {
      const lado = 6 + J.nivel * 2, losas = [];
      suelo(0x334155, lado * 7 + 12);
      for (let x = 0; x < lado; x++) for (let z = 0; z < lado; z++) {
        const px = (x - (lado - 1) / 2) * 7, pz = (z - (lado - 1) / 2) * 7;
        losas.push({ m: caja(px, 0.1, pz, 6.4, 0.2, 6.4, 0xe5e7eb), x: px, z: pz, ya: false });
      }
      const pintura = color(ent(0, 4));
      let n = 0;
      return () => {
        losas.forEach((l) => {
          if (!l.ya && myData.y < 0.8 && abs(myData.x - l.x) < 3.2 && abs(myData.z - l.z) < 3.2) { l.ya = true; l.m.material = mat(pintura, true); n++; sonar('boton'); }
        });
        marca(`🖌️ Pintadas ${n}/${losas.length}`);
        if (n >= losas.length) ganar();
      };
    }],
    ['memoria', 'Secuencia de Memoria', '🧠', 'MINIJUEGOS', 'Mira qué pilares se encienden y písalos en el mismo orden.', 'Repite las secuencias', () => {
      suelo(0x1e293b, 60);
      const cols = [0xef4444, 0x2563eb, 0x22c55e, 0xfacc15, 0xa855f7];
      const bases = cols.map((c, i) => {
        const a = i / cols.length * 2 * PI, x = S(a) * 15, z = C(a) * 15;
        caja(x, 5, z - 0, 0.8, 10, 0.8, c);
        return { m: caja(x, 0.15, z, 7, 0.3, 7, 0x475569), x, z, c };
      });
      const total = 4 + J.nivel * 2;
      let sec = [ent(0, 4)], fase = 'mira', t = -60, voy = 0, dentro = -1;
      J.alPerder = () => { fase = 'mira'; t = -60; voy = 0; };
      const encender = (i) => bases.forEach((b, k) => (b.m.material = mat(k === i ? b.c : 0x475569, k === i)));
      return (dt) => {
        if (J.ganado) return;
        let pisando = -1;
        bases.forEach((b, k) => { if (cerca(b.x, b.z, 3.5, 0)) pisando = k; });
        if (fase === 'mira') {
          t += dt;
          const i = Math.floor(t / 55);
          encender(t >= 0 && t % 55 < 38 && i < sec.length ? sec[i] : -1);
          marca(`🧠 Mira bien… (${sec.length}/${total})`);
          if (i >= sec.length) { fase = 'repite'; voy = 0; dentro = pisando; }
        } else {
          marca(`🧠 Tu turno: ${voy}/${sec.length}`);
          encender(pisando);
          if (pisando !== dentro && pisando >= 0) {
            if (pisando !== sec[voy]) return perder('❌ Ese no era');
            voy++; sonar('moneda');
            if (voy >= sec.length) {
              if (sec.length >= total) return ganar();
              sec.push(ent(0, 4)); fase = 'mira'; t = -60;
            }
          }
          dentro = pisando;
        }
      };
    }],
    ['parejas', 'Parejas Gigantes', '🃏', 'MINIJUEGOS', 'Un juego de memoria del tamaño de una plaza: pisa dos cartas iguales.', 'Encuentra las parejas', () => {
      const n = 6 + J.nivel * 2;
      const cols = [0xef4444, 0x2563eb, 0x22c55e, 0xfacc15, 0xa855f7, 0xec4899, 0x06b6d4, 0xf97316, 0x84cc16, 0xffffff];
      const mazo = [];
      for (let i = 0; i < n; i++) mazo.push(i, i);
      mazo.sort(() => J.R() - 0.5);
      suelo(0x334155, 70);
      const cartas = mazo.map((v, i) => {
        const x = (i % 4 - 1.5) * 9, z = (Math.floor(i / 4) - (Math.ceil(n / 2) - 1) / 2) * 9 - 8;
        return { m: caja(x, 0.2, z, 7, 0.4, 7, 0x0f766e), x, z, v, hecha: false };
      });
      checkpointPos = { x: 0, y: 1, z: 30 }; ir(0, 1, 30);
      let abiertas = [], t = 0, dentro = null, pares = 0;
      return (dt) => {
        let en = null;
        cartas.forEach((c) => { if (abs(myData.x - c.x) < 3.4 && abs(myData.z - c.z) < 3.4 && myData.y < 1.2) en = c; });
        if (t > 0) {
          t -= dt;
          if (t <= 0) { abiertas.forEach((c) => (c.m.material = mat(0x0f766e))); abiertas = []; }
        } else if (en && en !== dentro && !en.hecha && abiertas.indexOf(en) < 0) {
          en.m.material = mat(cols[en.v], true);
          abiertas.push(en);
          sonar('boton');
          if (abiertas.length === 2) {
            if (abiertas[0].v === abiertas[1].v) { abiertas.forEach((c) => (c.hecha = true)); abiertas = []; pares++; sonar('moneda'); }
            else t = 55;
          }
        }
        dentro = en;
        marca(`🃏 Parejas ${pares}/${n}`);
        if (pares >= n) ganar();
      };
    }],
    ['futbol', 'Fútbol con Balón Gigante', '⚽', 'MINIJUEGOS', 'Empuja el balón gigante hasta la portería. El portero intentará pararlo.', 'Mete los goles', () => {
      suelo(0x16a34a, 90);
      caja(0, 0.05, 0, 88, 0.1, 0.8, 0xffffff);
      [-7, 7].forEach((x) => caja(x, 4, -42, 1, 8, 1, 0xffffff));
      caja(0, 8, -42, 15, 1, 1, 0xffffff);
      const balon = bola(0, 2.5, 0, 2.5, 0xf8fafc);
      const portero = personaje(color(0), 0, 0, -39);
      const total = 3 + J.nivel * 2;
      let vx = 0, vz = 0, goles = 0;
      checkpointPos = { x: 0, y: 1, z: 14 }; ir(0, 1, 14);
      return (dt) => {
        portero.position.x = S(J.t * (0.02 + J.nivel * 0.012)) * 5.5;
        const p = balon.position;
        const dx = p.x - myData.x, dz = p.z - myData.z, d = hyp(dx, dz) || 1;
        if (d < 3.4 && myData.y < 4) { vx = dx / d * 0.42; vz = dz / d * 0.42; if (J.t % 10 < 1) sonar('golpe'); }
        p.x += vx * dt; p.z += vz * dt;
        vx *= Math.pow(0.975, dt); vz *= Math.pow(0.975, dt);
        if (abs(p.x) > 41) { p.x = Math.sign(p.x) * 41; vx = -vx; }
        if (p.z > 41) { p.z = 41; vz = -vz; }
        balon.rotation.x += vz * 0.4; balon.rotation.z -= vx * 0.4;
        if (hyp(p.x - portero.position.x, p.z + 39) < 3.2) { vz = abs(vz) + 0.15; p.z = -35.5; }
        if (p.z < -40) {
          if (abs(p.x) < 7) { goles++; sonar('punto'); p.set(0, 2.5, 0); vx = vz = 0; if (goles >= total) ganar(); }
          else { p.z = -40; vz = -vz; }
        }
        marca(`⚽ Goles ${goles}/${total}`);
      };
    }],
    ['martillos', 'Pasillo de Martillos', '🔨', 'OBBY', 'Martillos gigantes se balancean sobre un puente angosto.', 'Cruza sin que te peguen', () => {
      const n = 7 + J.nivel * 4, largo = n * 12 + 16;
      piso(0, 10, -largo / 2 + 6, 7, largo, color(2));
      checkpointPos = { x: 0, y: 11, z: 6 };
      const lista = [];
      for (let i = 0; i < n; i++) {
        caja(0, 24, -10 - i * 12, 20, 1, 1, 0x1f2937);
        lista.push({ cabeza: caja(0, 12, -10 - i * 12, 4, 4, 3, 0xef4444), mango: caja(0, 18, -10 - i * 12, 0.5, 10, 0.5, 0x78350f), fase: real(0, 6), v: real(0.025, 0.04) + J.nivel * 0.01, z: -10 - i * 12 });
      }
      const fin = meta(0, 10, -largo + 2);
      return () => {
        lista.forEach((h) => {
          const x = S(J.t * h.v + h.fase) * 9;
          h.cabeza.position.set(x, 12.2, h.z);
          h.mango.position.set(x / 2, 18, h.z);
          h.mango.rotation.z = Math.atan2(x, 12);
          if (!J.ganado && abs(myData.z - h.z) < 2 && abs(myData.x - x) < 2.6 && myData.y < 14 && myData.y > 8) perder('🔨 ¡Martillazo!');
        });
        marca(`🔨 Avance ${Math.min(100, Math.max(0, Math.round(-myData.z / (largo - 2) * 100)))}%`);
        if (myData.y < 3) perder();
        fin();
      };
    }],
    ['rocas', 'Rampa de Rocas', '🪨', 'OBBY', 'Sube la montaña mientras ruedan rocas hacia ti.', 'Llega arriba', () => {
      const escalones = 40 + J.nivel * 15;
      suelo(J.th.cols[1], 60);
      for (let i = 0; i < escalones; i++) piso(0, (i + 1) * 0.3, -i * 3, 24, 3.2, i % 2 ? color(3) : color(4), 1.2);
      const alto = escalones * 0.3;
      const fin = meta(0, alto, -escalones * 3 - 6);
      checkpointPos = { x: 0, y: 1, z: 12 }; ir(0, 1, 12);
      const rocas = [];
      for (let i = 0; i < 5 + J.nivel * 3; i++) rocas.push({ m: bola(0, -20, 0, 2, 0x78716c), z: -escalones * 3 + i * escalones * 3 / (5 + J.nivel * 3), x: real(-10, 10) });
      return (dt) => {
        rocas.forEach((r) => {
          r.z += (0.28 + J.nivel * 0.08) * dt;
          if (r.z > 8) { r.z = -(escalones - 1) * 3; r.x = real(-10, 10); }
          const y = Math.max(0, -r.z / 3 * 0.3) + 2;
          r.m.position.set(r.x, y, r.z);
          r.m.rotation.x += 0.12 * dt;
          if (!J.ganado && hyp(myData.x - r.x, myData.z - r.z) < 2.4 && myData.y < y + 0.5) perder('🪨 ¡Te arrolló una roca!');
        });
        marca(`🪨 Altura ${Math.max(0, Math.round(myData.y))}/${Math.round(alto)}`);
        fin();
      };
    }],
    ['cintas', 'Fábrica de Cintas', '🏭', 'OBBY', 'Cintas transportadoras te empujan hacia los lados y hacia atrás.', 'Atraviesa la fábrica', () => {
      piso(0, 10, 0, 14, 14, 0x475569);
      checkpointPos = { x: 0, y: 11, z: 0 };
      const cintas = [];
      let z = -7;
      for (let i = 0; i < 9 + J.nivel * 4; i++) {
        const largo = 11, tipo = ent(0, 2);
        z -= largo / 2 + real(1.5, 3.5);
        const x = real(-4, 4);
        const p = piso(x, 10, z, 8, largo, tipo === 2 ? 0xf59e0b : 0x1f2937);
        const dir = tipo === 2 ? [0, 0.1] : [(tipo ? 1 : -1) * 0.1, 0];
        const rayas = [0, 1, 2].map((k) => caja(x, 10.06, z, tipo === 2 ? 6 : 0.7, 0.1, tipo === 2 ? 0.7 : largo - 1, 0xfde047, true));
        cintas.push({ p, dir, x, z, rayas });
        z -= largo / 2;
      }
      const fin = meta(0, 10, z - 10);
      return (dt) => {
        cintas.forEach((c) => {
          c.rayas.forEach((r, k) => {
            const f = ((J.t * 0.1 + k * 3.6) % 10) - 5;
            if (c.dir[0]) r.position.x = c.x + (c.dir[0] > 0 ? f : -f) * 0.7;
            else r.position.z = c.z + f;
          });
          if (encima(c.p)) { myData.x += c.dir[0] * dt; myData.z += c.dir[1] * (1 + J.nivel * 0.3) * dt; }
        });
        marca(`🏭 Metros ${Math.max(0, Math.round(-myData.z))}/${Math.round(-z + 10)}`);
        if (myData.y < 3) perder('🏭 ¡Caíste de la cinta!');
        fin();
      };
    }],
    ['parpadeo', 'Plataformas Fantasma', '👻', 'OBBY', 'Las plataformas aparecen y desaparecen con ritmo.', 'Llega a la meta', () => {
      piso(0, 10, 0, 12, 12, 0x475569);
      checkpointPos = { x: 0, y: 11, z: 0 };
      const lista = [];
      let x = 0, y = 10, z = -6;
      const n = 14 + J.nivel * 7;
      for (let i = 0; i < n; i++) {
        z -= 6.4; x = Math.max(-14, Math.min(14, x + real(-4, 4))); y += real(-0.3, 1);
        if (i % 7 === 6) { piso(x, y, z, 8, 5, 0x22c55e); continue; }
        lista.push({ p: piso(x, y, z, 5, 5, color(i % 2), 0.6), fase: (i % 2) * 100 });
      }
      const fin = meta(x, y, z - 11);
      return () => {
        lista.forEach((q) => {
          const t = (J.t + q.fase) % 200;
          q.p.mesh.scale.x = q.p.mesh.scale.z = t > 105 && t < 130 && t % 10 < 5 ? 0.7 : 1;
          if (t < 130 + (1 - J.nivel) * 20) volverPiso(q.p); else quitarPiso(q.p);
        });
        marca(`👻 Altura ${Math.round(myData.y)} · mira el ritmo`);
        if (myData.y < 1) perder();
        fin();
      };
    }],
    ['muros', 'Muros que Avanzan', '🧱', 'ARENA', 'Vienen muros enormes con un solo hueco. Encuéntralo.', 'Sobrevive', () => {
      piso(0, 8, 0, 32, 44, color(4));
      checkpointPos = { x: 0, y: 9, z: 12 };
      let z = -22, hueco = 0, partes = [caja(0, 11, 0, 1, 6, 1.5, 0xdc2626, true), caja(0, 11, 0, 1, 6, 1.5, 0xdc2626, true)];
      const reto = aguantar(35 + J.nivel * 10, 'Muros');
      const nuevo = () => {
        z = -22; hueco = real(-11, 11);
        const izq = hueco - 3 + 16, der = 16 - (hueco + 3);
        partes[0].scale.x = Math.max(0.1, izq); partes[0].position.x = -16 + izq / 2;
        partes[1].scale.x = Math.max(0.1, der); partes[1].position.x = 16 - der / 2;
      };
      nuevo();
      J.alPerder = () => { nuevo(); z = -40; reto.reiniciar(); };
      return (dt) => {
        if (!J.ganado) z += (0.16 + J.nivel * 0.07) * dt;
        partes.forEach((p) => (p.position.z = z));
        if (z > 22) { nuevo(); sonar('dash'); }
        if (!J.ganado && abs(myData.z - z) < 1.2 && abs(myData.x - hueco) > 2.6 && myData.y < 14) perder('🧱 ¡El muro te dio!');
        if (myData.y < 2) perder();
        reto.avanzar(dt);
      };
    }],
    ['colina', 'Rey de la Zona', '👑', 'ARENA', 'Quédate dentro del círculo dorado mientras se mueve. Los robots te empujan.', 'Suma tiempo en la zona', () => {
      suelo(J.th.cols[0], 80);
      const zona = caja(0, 0.15, 0, 11, 0.3, 11, 0xfacc15, true);
      const bots = [0, 1, 2].slice(0, 2 + J.nivel).map((i) => personaje(color(i + 1), real(-30, 30), 0, real(-30, 30)));
      const total = 30 + J.nivel * 15;
      let llevo = 0, cambio = 0, tx = 0, tz = 0;
      J.alPerder = () => { llevo = 0; };
      return (dt) => {
        cambio -= dt;
        if (cambio <= 0) { cambio = 330; tx = real(-28, 28); tz = real(-28, 28); }
        zona.position.x += Math.sign(tx - zona.position.x) * Math.min(abs(tx - zona.position.x), 0.08 * dt);
        zona.position.z += Math.sign(tz - zona.position.z) * Math.min(abs(tz - zona.position.z), 0.08 * dt);
        bots.forEach((b, i) => {
          const dx = myData.x - b.position.x, dz = myData.z - b.position.z, d = hyp(dx, dz) || 1;
          b.position.x += dx / d * (0.07 + i * 0.015) * dt; b.position.z += dz / d * (0.07 + i * 0.015) * dt;
          b.rotation.y = Math.atan2(dx, dz);
          if (d < 2 && myData.y < 2) { myData.x += dx / d * 5; myData.z += dz / d * 5; b.position.x -= dx / d * 8; b.position.z -= dz / d * 8; sonar('impacto'); }
        });
        if (!J.ganado && abs(myData.x - zona.position.x) < 5.5 && abs(myData.z - zona.position.z) < 5.5) llevo += dt;
        marca(`👑 En la zona: ${Math.floor(llevo / 60)}/${total} s`);
        if (llevo >= total * 60) ganar();
      };
    }],
    ['reparto', 'Repartidor Veloz', '📦', 'MINIJUEGOS', 'Recoge cada paquete y llévalo a la casa que brilla.', 'Entrega los paquetes', () => {
      suelo(J.th.cols[2], 140);
      [-35, 0, 35].forEach((p) => { caja(p, 0.05, 0, 9, 0.1, 138, 0x1f2937); caja(0, 0.07, p, 138, 0.1, 9, 0x1f2937); });
      const casas = [];
      [-52, -17, 17, 52].forEach((x) => [-52, -17, 17, 52].forEach((z) => {
        const c = color(casas.length);
        caja(x, 3, z, 10, 6, 10, c); caja(x, 7, z, 11, 2, 11, 0x7f1d1d);
        casas.push({ x, z: z + 7.5 });
      }));
      const paquete = caja(0, 1.2, 8, 2, 2, 2, 0xb45309), faro = caja(0, 30, 8, 0.7, 46, 0.7, 0xfde047, true);
      const total = 5 + J.nivel * 3;
      let n = 0, llevo = false, destino = casas[0], tiempo = 0;
      return (dt) => {
        if (J.ganado) return;
        tiempo += dt;
        if (!llevo) {
          faro.position.set(paquete.position.x, 28, paquete.position.z);
          if (cerca(paquete.position.x, paquete.position.z, 2.6, 0)) { llevo = true; destino = casas[ent(0, casas.length - 1)]; sonar('aviso'); }
        } else {
          paquete.position.set(myData.x, myData.y + 4.6, myData.z);
          faro.position.set(destino.x, 28, destino.z);
          if (cerca(destino.x, destino.z, 4, 0)) {
            llevo = false; n++; sonar('punto');
            paquete.position.set([-35, 0, 35][ent(0, 2)], 1.2, real(-55, 55));
            if (n >= total) { paquete.visible = faro.visible = false; ganar(); }
          }
        }
        marca(`📦 Entregas ${n}/${total} · ${Math.floor(tiempo / 60)} s`);
        casas.forEach((c) => chocar(c.x, c.z - 7.5, 10, 10, 8));
      };
    }],
    ['pollitos', 'Atrapa los Pollitos', '🐤', 'MINIJUEGOS', 'Los pollitos se escaparon y huyen de ti. Atrápalos a todos.', 'Atrapa los pollitos', () => {
      suelo(0x65a30d, 70);
      const lista = [];
      for (let i = 0; i < 8 + J.nivel * 4; i++) {
        const g = new THREE.Group();
        const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), mat(0xfde047)); cuerpo.position.y = 0.9;
        const pico = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.6), mat(0xf97316)); pico.position.set(0, 1.1, 1);
        g.add(cuerpo, pico);
        g.position.set(real(-30, 30), 0, real(-30, 30));
        lista.push({ g: poner(g), a: real(0, 6) });
      }
      for (let i = 0; i < 14; i++) caja(real(-30, 30), 1, real(-30, 30), 5, 2, 2, 0x92400e);
      let n = 0;
      return (dt) => {
        lista.forEach((p) => {
          if (!p.g.visible) return;
          const q = p.g.position, dx = q.x - myData.x, dz = q.z - myData.z, d = hyp(dx, dz) || 1;
          if (d < 2.2 && myData.y < 3) { p.g.visible = false; n++; sonar('moneda'); return; }
          if (d < 13) p.a = Math.atan2(dx, dz) + S(J.t * 0.05 + p.a) * 0.7;
          else if (J.R() < 0.02) p.a += real(-1.5, 1.5);
          const v = (d < 13 ? 0.13 + J.nivel * 0.04 : 0.04) * dt;
          q.x += S(p.a) * v; q.z += C(p.a) * v;
          if (abs(q.x) > 33 || abs(q.z) > 33) { q.x = Math.max(-33, Math.min(33, q.x)); q.z = Math.max(-33, Math.min(33, q.z)); p.a += PI * 0.7; }
          p.g.rotation.y = p.a;
          q.y = abs(S(J.t * 0.3 + p.a)) * 0.4;
        });
        marca(`🐤 Atrapados ${n}/${lista.length}`);
        if (n >= lista.length) ganar();
      };
    }],
    ['minas', 'Campo Minado', '💣', 'MINIJUEGOS', 'Hay minas escondidas. Las losas cercanas a una se ponen naranjas.', 'Cruza el campo', () => {
      const ancho = 7, largo = 12 + J.nivel * 5, losas = [];
      piso(0, 0, 8, ancho * 5 + 4, 14, 0x475569);
      piso(0, 0, -largo * 5 / 2 + 1, ancho * 5 + 4, largo * 5 + 2, 0x334155);
      let camino = 3;
      for (let z = 0; z < largo; z++) {
        const antes = camino;
        camino = Math.max(0, Math.min(ancho - 1, camino + ent(-1, 1)));
        for (let x = 0; x < ancho; x++) {
          const seguro = x >= Math.min(antes, camino) && x <= Math.max(antes, camino);
          losas.push({ m: caja((x - 3) * 5, 0.1, -z * 5 - 2, 4.6, 0.2, 4.6, 0x9ca3af), x: (x - 3) * 5, z: -z * 5 - 2, mina: !seguro && J.R() < 0.35 + J.nivel * 0.12, i: x, k: z, vista: false });
        }
      }
      const fin = meta(0, 0.1, -largo * 5 - 6);
      piso(0, 0, -largo * 5 - 6, ancho * 5 + 4, 14, 0x475569);
      checkpointPos = { x: 0, y: 1, z: 8 }; ir(0, 1, 8);
      return () => {
        losas.forEach((l) => {
          if (J.ganado || abs(myData.x - l.x) > 2.4 || abs(myData.z - l.z) > 2.4 || myData.y > 0.6) return;
          if (l.mina) { l.m.material = mat(0xef4444, true); sonar('nuke'); return perder('💥 ¡Pisaste una mina!'); }
          if (l.vista) return;
          l.vista = true;
          const junto = losas.some((o) => o.mina && abs(o.i - l.i) <= 1 && abs(o.k - l.k) <= 1);
          l.m.material = mat(junto ? 0xf97316 : 0x22c55e);
        });
        marca(`💣 Avance ${Math.min(largo, Math.max(0, Math.round(-myData.z / 5)))}/${largo} · naranja = mina cerca`);
        fin();
      };
    }],
    ['trampolines', 'Torre de Trampolines', '🦘', 'OBBY', 'Rebota de trampolín en trampolín hasta las nubes.', 'Llega arriba', () => {
      suelo(J.th.cols[0], 60);
      const lista = [];
      let x = 0, z = -8, y = 0.5, a = real(0, 6);
      const n = 12 + J.nivel * 6;
      for (let i = 0; i < n; i++) {
        lista.push({ p: piso(x, y, z, 7, 7, i % 4 === 3 ? 0x22c55e : 0xec4899, 0.8), rebota: i % 4 !== 3 });
        a += real(0.5, 1.2);
        x = C(a) * 11; z = S(a) * 11; y += i % 4 === 3 ? 1.8 : 6;
      }
      piso(x, y, z, 8, 8, 0xfbbf24);
      const fin = meta(x, y, z);
      return () => {
        lista.forEach((q) => { if (q.rebota && encima(q.p)) { myData.vy = 0.5; myData.y += 0.1; myData.onGround = false; sonar('salto'); } });
        if (myData.vy < -0.5) myData.vy = -0.5;
        marca(`🦘 Altura ${Math.max(0, Math.round(myData.y))}/${Math.round(y)}`);
        fin();
      };
    }],
    ['atrapa', 'Lluvia de Regalos', '🎁', 'MINIJUEGOS', 'Atrapa los regalos que caen y evita las bombas negras.', 'Atrapa los regalos', () => {
      suelo(J.th.cols[3], 50);
      const cosas = [];
      for (let i = 0; i < 8; i++) cosas.push({ m: caja(0, -10, 0, 2, 2, 2, 0xef4444), t: -i * 28, bomba: false });
      const total = 15 + J.nivel * 8;
      let n = 0;
      J.alPerder = () => { n = 0; };
      return (dt) => {
        cosas.forEach((c) => {
          c.t -= -dt;
          if (c.t < 0) return;
          if (!c.cae) {
            c.cae = true;
            c.bomba = J.R() < 0.28 + J.nivel * 0.1;
            c.m.material = mat(c.bomba ? 0x111827 : color(ent(0, 4)), !c.bomba);
            c.m.position.set(real(-20, 20), 30, real(-20, 20));
            c.m.visible = true;
          }
          c.m.position.y -= (0.14 + J.nivel * 0.04) * dt;
          c.m.rotation.y += 0.03 * dt;
          const q = c.m.position;
          if (c.m.visible && cerca(q.x, q.z, 2.4) && q.y < myData.y + 4 && q.y > myData.y - 1) {
            c.m.visible = false;
            if (c.bomba) { if (!J.ganado) perder('💣 ¡Era una bomba!'); } else { n++; sonar('moneda'); }
          }
          if (q.y < -1) { c.cae = false; c.t = 0; }
        });
        marca(`🎁 Regalos ${Math.min(n, total)}/${total}`);
        if (n >= total) ganar();
      };
    }],
    ['invisible', 'Laberinto Invisible', '🫥', 'LABERINTO', 'Las paredes solo se ven cuando estás muy cerca.', 'Encuentra la salida', () => {
      const N = 6 + J.nivel * 3, c = 10, base = -(N - 1) * c / 2;
      suelo(0x1e293b, N * c + 24);
      const visto = {}, abiertos = {};
      const pila = [[0, 0]];
      visto['0,0'] = true;
      while (pila.length) {
        const [x, z] = pila[pila.length - 1];
        const libres = [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !visto[a + ',' + b]);
        if (!libres.length) { pila.pop(); continue; }
        const [a, b] = libres[ent(0, libres.length - 1)];
        visto[a + ',' + b] = true;
        abiertos[(x + a) + ':' + (z + b)] = true;
        pila.push([a, b]);
      }
      const muros = [];
      const muro = (x, z, w, d) => muros.push({ x, z, w, d, m: caja(x, 3, z, w, 6, d, J.th.cols[1], true) });
      for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
        if (x < N - 1 && !abiertos[(2 * x + 1) + ':' + 2 * z]) muro(base + x * c + c / 2, base + z * c, 0.8, c);
        if (z < N - 1 && !abiertos[2 * x + ':' + (2 * z + 1)]) muro(base + x * c, base + z * c + c / 2, c, 0.8);
      }
      [-1, 1].forEach((s) => { muro(s * N * c / 2, 0, 0.8, N * c); muro(0, s * N * c / 2, N * c, 0.8); });
      checkpointPos = { x: base, y: 1, z: base }; ir(base, 1, base);
      const fin = meta(-base, 0.1, -base);
      return () => {
        muros.forEach((w) => {
          w.m.visible = hyp(myData.x - w.x, myData.z - w.z) < 11;
          chocar(w.x, w.z, w.w, w.d, 6);
        });
        marca(`🫥 La salida está a ${Math.round(hyp(myData.x + base, myData.z + base))} pasos`);
        fin();
      };
    }],
    ['bolos', 'Boliche Gigante', '🎳', 'MINIJUEGOS', 'Empuja la bola enorme y derriba todos los pinos.', 'Derriba los pinos', () => {
      piso(0, 0, -25, 26, 90, 0xd97706);
      [-14, 14].forEach((x) => caja(x, 1.5, -25, 2, 3, 90, J.th.wall));
      const pinos = [], filas = 4 + J.nivel;
      for (let f = 0; f < filas; f++) for (let i = 0; i <= f; i++) pinos.push({ m: caja((i - f / 2) * 3.2, 2, -48 - f * 3.4, 1.2, 4, 1.2, 0xf8fafc), cae: 0 });
      const b = bola(0, 2.6, 0, 2.6, color(ent(0, 4)));
      checkpointPos = { x: 0, y: 1, z: 12 }; ir(0, 1, 12);
      let vx = 0, vz = 0, n = 0, tiros = 0;
      return (dt) => {
        const p = b.position;
        const dx = p.x - myData.x, dz = p.z - myData.z, d = hyp(dx, dz) || 1;
        if (d < 3.5 && myData.y < 4) { vx = dx / d * 0.55; vz = dz / d * 0.55; }
        p.x += vx * dt; p.z += vz * dt;
        vx *= Math.pow(0.99, dt); vz *= Math.pow(0.99, dt);
        if (abs(p.x) > 10.4) { p.x = Math.sign(p.x) * 10.4; vx = -vx * 0.7; }
        b.rotation.x += vz * 0.4;
        pinos.forEach((q) => {
          if (!q.cae && hyp(p.x - q.m.position.x, p.z - q.m.position.z) < 3.3) { q.cae = 1; n++; sonar('golpe'); }
          if (q.cae && q.cae < 40) { q.cae += dt; q.m.rotation.x = -Math.min(1.5, q.cae / 20); q.m.position.y = Math.max(0.6, 2 - q.cae / 25); }
        });
        if (p.z < -66 || p.z > 17 || (tiros && abs(vx) + abs(vz) < 0.02 && p.z < -8)) { p.set(0, 2.6, 0); vx = vz = 0; tiros = 0; }
        if (abs(vz) > 0.1) tiros = 1;
        marca(`🎳 Pinos ${n}/${pinos.length}`);
        if (n >= pinos.length) ganar();
      };
    }],
    ['rival', 'Carrera contra el Fantasma', '🏁', 'MINIJUEGOS', 'Da las vueltas antes que tu rival fantasma. Usa correr.', 'Gánale al fantasma', () => {
      suelo(J.th.cols[1], 120);
      const rx = real(32, 45), rz = real(24, 45), puntos = 40;
      const en = (k) => { const a = k / puntos * 2 * PI; return [C(a) * rx, S(a) * rz]; };
      for (let k = 0; k < puntos; k++) { const [x, z] = en(k); caja(x, 0.06, z, 11, 0.12, 11, 0x1f2937); }
      for (let k = 0; k < puntos; k += 5) { const [x, z] = en(k); caja(x * 1.28, 2, z * 1.28, 2, 4, 2, color(k)); }
      caja(rx, 0.15, 0, 11, 0.2, 1.4, 0xffffff, true);
      const rival = personaje(0xa855f7, rx, 0, -3);
      const guia = caja(0, 20, 0, 0.5, 34, 0.5, 0xfde047, true);
      const vueltas = 2 + J.nivel;
      let mio = 0, suyo = 0, salida = 180;
      checkpointPos = { x: rx, y: 1, z: -1 }; ir(rx, 1, -1);
      J.alPerder = () => { mio = 0; suyo = 0; salida = 180; rival.position.set(rx, 0, -3); };
      return (dt) => {
        if (J.ganado) return;
        if (salida > 0) { salida -= dt; return marca(`🏁 Salida en ${seg(salida)}…`); }
        const [gx, gz] = en((mio + 4) % puntos);
        guia.position.set(gx, 19, gz);
        if (cerca(gx, gz, 8)) mio += 4;
        suyo += (0.17 + J.nivel * 0.045) * dt / (2 * PI * (rx + rz) / 2) * puntos;
        const [x, z] = en(suyo % puntos), [x2, z2] = en((suyo + 1) % puntos);
        rival.position.set(x, abs(S(J.t * 0.3)) * 0.3, z);
        rival.rotation.y = Math.atan2(x2 - x, z2 - z);
        marca(`🏁 Tú ${Math.floor(mio / puntos)}/${vueltas} · fantasma ${Math.floor(suyo / puntos)}/${vueltas}`);
        if (mio >= vueltas * puntos) { guia.visible = false; ganar(); }
        else if (suyo >= vueltas * puntos) perder('👻 El fantasma ganó');
      };
    }],
    ['sillas', 'Puestos Musicales', '🪑', 'MINIJUEGOS', 'Cuando suene el aviso, corre al puesto libre. Cada ronda hay menos tiempo.', 'Supera las rondas', () => {
      suelo(J.th.cols[4], 90);
      const puesto = caja(0, 0.2, 0, 6, 0.4, 6, 0x22c55e, true), faro = caja(0, 20, 0, 0.6, 36, 0.6, 0x22c55e, true);
      const total = 7 + J.nivel * 3;
      let ronda = 0, fase = 'baila', t = 150;
      puesto.visible = faro.visible = false;
      J.alPerder = () => { ronda = 0; fase = 'baila'; t = 150; puesto.visible = faro.visible = false; };
      return (dt) => {
        if (J.ganado) return;
        t -= dt;
        if (fase === 'baila') {
          marca(`🪑 Ronda ${ronda + 1}/${total}: muévete…`);
          if (t <= 0) {
            fase = 'corre';
            t = Math.max(140, 330 - ronda * 20 - J.nivel * 40);
            puesto.position.set(real(-35, 35), 0.2, real(-35, 35));
            faro.position.set(puesto.position.x, 18, puesto.position.z);
            puesto.visible = faro.visible = true;
            sonar('aviso');
          }
        } else {
          marca(`🏃 ¡Al puesto verde! ${seg(t)}`);
          if (t <= 0) {
            if (!cerca(puesto.position.x, puesto.position.z, 4.2)) return perder('🪑 No llegaste');
            ronda++; sonar('punto');
            puesto.visible = faro.visible = false;
            fase = 'baila'; t = real(90, 200);
            if (ronda >= total) ganar();
          }
        }
      };
    }],
    ['luces', 'Reactor en Peligro', '🔌', 'MINIJUEGOS', 'Enciende todos los interruptores antes de que los primeros se apaguen.', 'Enciende todo a la vez', () => {
      suelo(0x111827, 90);
      const nucleo = bola(0, 6, 0, 4, 0xef4444, true);
      caja(0, 1.5, 0, 4, 3, 4, 0x475569);
      const n = 5 + J.nivel * 2, lista = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * 2 * PI + real(-0.2, 0.2), r = real(18, 38);
        lista.push({ m: caja(S(a) * r, 1, C(a) * r, 3, 2, 3, 0xef4444, true), t: 0 });
        caja(S(a) * r / 2, 0.06, C(a) * r / 2, 0.8, 0.1, 0.8, 0x38bdf8, true);
      }
      checkpointPos = { x: 0, y: 1, z: 10 }; ir(0, 1, 10);
      return (dt) => {
        let on = 0;
        lista.forEach((s) => {
          const q = s.m.position;
          if (hyp(myData.x - q.x, myData.z - q.z) < 3.2 && myData.y < 3) { if (s.t <= 0) sonar('moneda'); s.t = (22 - J.nivel * 2) * 60; }
          if (s.t > 0) { if (!J.ganado) s.t -= dt; on++; }
          s.m.material = mat(s.t <= 0 ? 0xef4444 : s.t < 240 && J.t % 20 < 10 ? 0xfacc15 : 0x22c55e, true);
        });
        nucleo.rotation.y += 0.02 * (1 + on);
        if (on >= n) { nucleo.material = mat(0x22c55e, true); ganar(); }
        chocar(0, 0, 4, 4, 9);
        marca(`🔌 Encendidos ${on}/${n}`);
      };
    }]
  ];

  // ---------- catálogo: 1,238 nuevas + las que antes se repetían ----------
  const KEYS = Object.keys(THEMES);
  // un dibujo distinto para cada experiencia
  function portada(g, e) {
    const r = azarDe(g.seed);
    const th = THEMES[g.theme];
    const hex = (n) => '#' + n.toString(16).padStart(6, '0');
    let arte = '';
    const forma = Math.floor(r() * 4);
    for (let i = 0; i < 16; i++) {
      const x = Math.floor(r() * 400), y = Math.floor(r() * 180), s = 10 + Math.floor(r() * 44), c = hex(th.cols[Math.floor(r() * th.cols.length)]);
      if (forma === 0) arte += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="6" fill="${c}" opacity=".55" transform="rotate(${Math.floor(r() * 90)} ${x} ${y})"/>`;
      else if (forma === 1) arte += `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="${c}" opacity=".55"/>`;
      else if (forma === 2) arte += `<polygon points="${x},${y - s / 2} ${x + s / 2},${y + s / 2} ${x - s / 2},${y + s / 2}" fill="${c}" opacity=".55"/>`;
      else arte += `<rect x="${i * 26}" y="${220 - s * 3}" width="22" height="${s * 3}" fill="${c}" opacity=".5"/>`;
    }
    const letra = Math.min(20, Math.floor(620 / g.title.length));
    const t = g.title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const cx = 130 + Math.floor(r() * 140);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220"><defs><linearGradient id="g" gradientTransform="rotate(${Math.floor(r() * 90)})"><stop offset="0%" stop-color="${g.c1}"/><stop offset="100%" stop-color="${g.c2}"/></linearGradient></defs>
      <rect width="400" height="220" fill="url(#g)"/>${arte}<circle cx="${cx}" cy="100" r="62" fill="#000" opacity=".35"/>
      <text x="${cx}" y="127" font-size="76" text-anchor="middle">${e[2]}</text>
      <rect y="180" width="400" height="40" fill="#000" opacity=".6"/><text x="12" y="207" fill="#fff" font-family="sans-serif" font-size="${letra}" font-weight="900">${t}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // todas las combinaciones de estilo + tema + nivel, repartidas para que no salgan juntas las parecidas
  const combos = [];
  [0, 1].forEach((nivel) => KEYS.forEach((theme, t) => ESTILOS.forEach((e, k) => {
    combos.push({ k, theme: KEYS[(t + k) % KEYS.length], nivel });
  })));

  function hacer(c, id) {
    const e = ESTILOS[c.k], th = THEMES[c.theme];
    const title = e[1] + ' ' + th.of + (c.nivel ? ' Extremo' : '');
    const g = {
      id, title, estilo: e[0], k: c.k, nivel: c.nivel, theme: c.theme, cat: e[3], mode: 'arena',
      c1: th.c1, c2: th.c2, acc: th.acc, sky: th.sky, ground: th.ground, seed: hash(id),
      rating: 'NUEVO · ' + (88 + (hash(title) % 11)) + '% · ' + e[3],
      desc: e[4] + ' Ambientado en ' + th.d + (c.nivel ? '. Versión difícil.' : '.'),
      goal: e[5] + ' → +2 Rotbux'
    };
    g.portada = () => portada(g, e);
    return g;
  }

  // las versiones 2 y 3 antiguas eran el mismo mapa: ahora cada una es otro estilo
  let i = 0;
  GAMES_CATALOG.forEach((g, n) => {
    if (!g.gen || !/_[23]$/.test(g.id)) return;
    const c = combos[i++];
    GAMES_CATALOG[n] = hacer(c, g.id);
  });
  for (let n = 0; n < 1238; n++) {
    const c = combos[i++];
    GAMES_CATALOG.push(hacer(c, 'e_' + c.k + '_' + c.theme + '_' + c.nivel));
  }

  // ---------- jugar ----------
  const cartel = document.createElement('div');
  cartel.style.cssText = 'display:none;position:fixed;left:50%;top:32%;transform:translateX(-50%);z-index:20;white-space:nowrap;pointer-events:none;font:900 clamp(2rem,9vw,4rem) sans-serif;color:#fde047;text-shadow:0 4px 0 #7c2d12,0 0 24px #000';
  document.body.appendChild(cartel);

  function terminar() { J = null; cartel.style.display = 'none'; }
  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    terminar();
    cargarAntes(id);
    const g = GAMES_CATALOG.find((x) => x.id === id);
    if (!g || !g.estilo) return;
    clearMapObjects();
    const th = THEMES[g.theme], e = ESTILOS[g.k];
    scene.background = new THREE.Color(th.sky);
    fog.color = new THREE.Color(th.sky);
    fog.near = 180; fog.far = 820;
    createClouds();
    gModeCurrent = 'estilo';
    questLabel = e[5]; questTarget = 1; questReward = 2; questDone = false;
    coinsCount = 0;
    checkpointPos = { x: 0, y: 1, z: 0 };
    J = { g, th, nivel: g.nivel, R: azarDe(g.seed), t: 0, texto: '', aviso: '', avisoHasta: 0, ganado: false };
    respawnPlayer();
    J.paso1 = e[6]();
    camYaw = 0; camPitch = 0.45;
    document.getElementById('pauseGameTitle').textContent = g.title;
    document.getElementById('hudMission').textContent = e[2] + ' ' + e[4];
    J.avisoHasta = 240;
    J.aviso = e[2] + ' ' + e[4];
    updateHudStats();
  };
  document.getElementById('leaveGameBtn').addEventListener('click', terminar);

  function avanzar(dt) {
    J.t += dt;
    J.paso1(dt);
    if (J.t >= J.avisoHasta) J.aviso = '';
    const texto = J.aviso || J.texto;
    const m = document.getElementById('hudMission');
    if (texto && m.textContent !== texto) m.textContent = texto;
  }
  let antes = performance.now();
  (function ciclo() {
    requestAnimationFrame(ciclo);
    const ahora = performance.now();
    const dt = Math.min(4, (ahora - antes) / (1000 / 60));
    antes = ahora;
    if (J && inActiveGame && !isPaused && J.paso1) avanzar(dt);
  })();

  // ---------- categoría nueva ----------
  const pills = document.getElementById('categoryPills');
  const filtro = (cat, texto, pos) => {
    const p = document.createElement('button');
    p.type = 'button';
    p.className = 'pill';
    p.dataset.cat = cat;
    p.textContent = texto;
    p.onclick = () => {
      document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
      p.classList.add('active');
      selectedCategory = cat;
      renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
    };
    pills.insertBefore(p, pills.children[pos]);
  };
  filtro('NUEVAS', '✨ Nuevas', 1);
  filtro('MINIJUEGOS', '🎲 Minijuegos', 2);
  const total = GAMES_CATALOG.length;
  document.getElementById('navHome').textContent = 'Experiencias (' + total + ')';
  document.getElementById('gameSearch').placeholder = 'Buscar entre ' + total + ' experiencias...';
  window.estilos = { ESTILOS, partida: () => J, avanzar };
})();
