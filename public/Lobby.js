// lobby.js: miniaturas únicas + ventana de detalle de cada experiencia.
// Se carga DESPUÉS de game.js y reemplaza solo la lista de juegos del lobby.
(function () {
  const MODE_LABEL = { city: 'Ciudad', egg: 'Roba un Huevo', obby: 'Obby', lava: 'Piso es Lava', arena: 'Arena', hill: 'Carreras de colinas' };
  const DESC = {
    hill: 'conduces vehículos con físicas, recorres praderas, desiertos, nieve y volcanes, recoges monedas, mejoras motores y neumáticos y compites en copas contra rivales del juego.',
    city: 'recorres una ciudad enorme con casas, fuente, rampas de salto y 10 autos para manejar. Junta monedas por las calles y gana Rotbux.',
    egg: 'tu objetivo es robar el Huevo dorado de la base roja y llevarlo a la base verde sin soltarlo. Usa los autos para escapar rápido.',
    obby: 'saltas por 46 etapas de plataformas de colores, con plataformas móviles y puntos de descanso, hasta llegar a la meta dorada.',
    lava: '¡El suelo es lava! Salta entre torres altas y junta monedas sin caerte.',
    arena: 'exploras un mapa enorme con 12 torres e islas altas. Salta, explora y junta monedas.'
  };
  const GOAL = {
    hill: 'Alcanza 1,500 m en una aventura → recompensa diaria de Nova Hill Racing 2',
    city: 'Junta 10 monedas → +1 Rotbux',
    egg: 'Anota 1 punto con el Huevo → +1 Rotbux',
    obby: 'Llega a la cima alta → +2 Rotbux',
    lava: 'Junta 8 monedas → +1 Rotbux',
    arena: 'Junta 8 monedas → +1 Rotbux'
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function rng(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- Miniaturas ----------
  function makeCover(g) {
    const r = rng(g.seed * 7919);
    let art = '';

    if (g.mode === 'city') {
      art += `<circle cx="330" cy="52" r="32" fill="${g.acc}" opacity="0.4"/>`;
      let x = 8;
      while (x < 392) {
        const w = 24 + Math.floor(r() * 26);
        const h = 50 + Math.floor(r() * 85);
        const y = 172 - h;
        art += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0f172a" opacity="0.55"/>`;
        for (let wy = y + 8; wy < 164; wy += 14) {
          for (let wx = x + 5; wx < x + w - 6; wx += 9) {
            if (r() > 0.45) art += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="${g.acc}" opacity="0.9"/>`;
          }
        }
        x += w + 4;
      }
      art += `<rect x="0" y="172" width="400" height="48" fill="#0f172a" opacity="0.6"/>`;
      art += `<rect x="0" y="176" width="400" height="3" fill="#ffffff" opacity="0.3"/>`;
    } else if (g.mode === 'egg') {
      art += `<circle cx="70" cy="48" r="30" fill="#ffffff" opacity="0.15"/>`;
      art += `<ellipse cx="200" cy="102" rx="46" ry="62" fill="${g.acc}"/>`;
      art += `<ellipse cx="184" cy="80" rx="11" ry="20" fill="#ffffff" opacity="0.55"/>`;
      art += `<rect x="0" y="170" width="400" height="50" fill="#0f172a" opacity="0.5"/>`;
      art += `<rect x="24" y="150" width="90" height="24" rx="6" fill="#ef4444" opacity="0.9"/>`;
      art += `<rect x="286" y="150" width="90" height="24" rx="6" fill="#22c55e" opacity="0.95"/>`;
    } else if (g.mode === 'obby') {
      const cols = ['#facc15', '#f97316', '#ef4444', '#ec4899', '#a855f7', '#38bdf8', '#22c55e'];
      for (let i = 0; i < 7; i++) {
        art += `<rect x="${18 + i * 52}" y="${160 - i * 17}" width="42" height="9" rx="3" fill="${cols[(i + g.seed) % 7]}"/>`;
      }
      art += `<circle cx="353" cy="40" r="16" fill="#fde047"/>`;
      art += `<rect x="0" y="176" width="400" height="44" fill="#0f172a" opacity="0.5"/>`;
    } else if (g.mode === 'lava') {
      for (let i = 0; i < 4; i++) {
        const h = 50 + Math.floor(r() * 60);
        art += `<rect x="${34 + i * 92}" y="${170 - h}" width="38" height="${h}" fill="#1f2937" opacity="0.9"/>`;
        art += `<rect x="${34 + i * 92}" y="${170 - h}" width="38" height="6" fill="${g.acc}"/>`;
      }
      art += `<rect x="0" y="166" width="400" height="54" fill="#f97316" opacity="0.9"/>`;
      for (let i = 0; i < 9; i++) {
        art += `<circle cx="${Math.floor(r() * 400)}" cy="${170 + Math.floor(r() * 12)}" r="${4 + Math.floor(r() * 6)}" fill="#fde047" opacity="0.8"/>`;
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const tx = 40 + i * 120;
        const th = 70 + (i === 1 ? 35 : 0);
        art += `<rect x="${tx}" y="${172 - th}" width="76" height="${th}" fill="#0f172a" opacity="0.55"/>`;
        for (let c = 0; c < 3; c++) {
          art += `<rect x="${tx + 4 + c * 26}" y="${172 - th - 10}" width="16" height="10" fill="#0f172a" opacity="0.55"/>`;
        }
        art += `<rect x="${tx + 30}" y="${172 - 28}" width="16" height="28" rx="8" fill="${g.acc}" opacity="0.85"/>`;
      }
      art += `<rect x="0" y="172" width="400" height="48" fill="#0f172a" opacity="0.5"/>`;
    }

    const title = esc(g.title);
    const letra = Math.min(20, Math.floor(620 / g.title.length)); // los nombres largos van más pequeños
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
      <defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${g.c1}"/><stop offset="100%" stop-color="${g.c2}"/>
      </linearGradient></defs>
      <rect width="400" height="220" fill="url(#g)"/>
      ${art}
      <rect x="14" y="14" width="104" height="24" rx="12" fill="rgba(0,0,0,0.5)"/>
      ${g.icono ? `<text x="372" y="40" font-size="28" text-anchor="middle">${g.icono}</text>` : ''}
      <text x="66" y="31" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">${esc(g.cat)}</text>
      <text x="17" y="205" fill="#000000" opacity="0.6" font-family="sans-serif" font-size="${letra}" font-weight="900">${title}</text>
      <text x="16" y="204" fill="#ffffff" font-family="sans-serif" font-size="${letra}" font-weight="900">${title}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // la miniatura se dibuja la primera vez que se necesita (son más de mil juegos)
  GAMES_CATALOG.forEach((g) => {
    let hecha = null;
    Object.defineProperty(g, 'cover', { configurable: true, enumerable: true, get: () => hecha || (hecha = g.portada ? g.portada() : makeCover(g)), set: (v) => (hecha = v) });
  });

  // ---------- Ventana de detalle ----------
  const style = document.createElement('style');
  style.textContent = `
    #gameDetail{position:fixed;inset:0;z-index:45;background:rgba(9,13,22,.72);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:14px;touch-action:auto}
    .gd-card{width:100%;max-width:520px;max-height:92vh;overflow-y:auto;background:#fff;color:#111827;border-radius:16px;position:relative;-webkit-overflow-scrolling:touch;touch-action:auto}
    .gd-cover img{width:100%;display:block;border-radius:16px 16px 0 0}
    .gd-close{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:none;background:rgba(0,0,0,.65);color:#fff;font-size:17px;font-weight:800;cursor:pointer}
    .gd-body{padding:14px 16px 18px;display:flex;flex-direction:column;gap:12px}
    .gd-title{font-size:1.2rem;font-weight:900}
    .gd-meta{font-size:.85rem;color:#6b7280;margin-top:2px}
    .gd-play{width:100%;padding:13px;border:none;border-radius:12px;background:#16a34a;color:#fff;font-size:1.05rem;font-weight:900;cursor:pointer}
    .gd-play:hover{background:#15803d}
    .gd-sec{background:#f3f4f6;border-radius:10px;padding:10px 12px}
    .gd-sec h4{font-size:.85rem;font-weight:900;margin-bottom:4px;color:#111827}
    .gd-sec p{font-size:.86rem;color:#374151;line-height:1.4}
    .game-card{cursor:pointer}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'gameDetail';
  overlay.innerHTML = '<div class="gd-card" id="gdCard"></div>';
  document.body.appendChild(overlay);
  const card = overlay.querySelector('#gdCard');

  function launchNovaHillRacing() {
    try {
      localStorage.setItem('novaCraftAvatar', JSON.stringify({
        eq: { ...equippedItems },
        colores: { ...customColors },
        body: activeBodyType,
        name: playerProfile && playerProfile.name ? playerProfile.name : 'Jugador'
      }));
    } catch (e) { console.warn('No se pudo sincronizar el piloto:', e); }
    location.href = '/nova-hill-racing.html';
  }

  function closeDetail() { overlay.style.display = 'none'; }
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeDetail(); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && overlay.style.display === 'flex') closeDetail();
  });

  function openDetail(g) {
    card.innerHTML = `
      <div class="gd-cover"><img src="${g.cover}" alt="" /></div>
      <button class="gd-close">✕</button>
      <div class="gd-body">
        <div>
          <div class="gd-title">${esc(g.title)}</div>
          <div class="gd-meta">👍 ${esc(g.rating)}</div>
        </div>
        <button class="gd-play">▶ Jugar</button>
        <div class="gd-sec"><h4>Descripción</h4><p>${g.desc ? esc(g.desc) : 'En «' + esc(g.title) + '» ' + (DESC[g.mode] || '')}</p></div>
        <div class="gd-sec"><h4>🎯 Misión</h4><p>${g.goal || GOAL[g.mode] || ''}</p></div>
        <div class="gd-sec"><h4>🌐 Servidores</h4><p>Próximamente: aquí verás las salas y cuántos jugadores hay en cada una.</p></div>
      </div>`;
    card.querySelector('.gd-close').onclick = closeDetail;
    card.querySelector('.gd-play').onclick = () => { closeDetail(); if (g.id === 'nova_hill_racing') { launchNovaHillRacing(); return; } loadGameMap(g.id); };
    card.scrollTop = 0;
    overlay.style.display = 'flex';
  }

  // ---------- Lista del lobby (reemplaza la de game.js) ----------
  window.renderGamesList = function (filterText = '', category = 'TODOS') {
    const grid = document.getElementById('gamesGrid');
    grid.innerHTML = '';
    const f = filterText.trim().toLowerCase();
    // NHR2 se presenta como experiencia destacada fija, independiente del filtro.
    const nhr2 = GAMES_CATALOG.find((g) => g.id === 'nova_hill_racing');
    if (nhr2) {
      const featured = document.createElement('div');
      featured.className = 'game-card nhr2-featured';
      featured.style.cssText = 'grid-column:1/-1;max-width:760px;width:100%;margin:0 auto 16px;border:2px solid #f5c95c;box-shadow:0 8px 28px #d99b2440;overflow:hidden';
      const art = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#62c5ed"/><stop offset="1" stop-color="#d8f6c0"/></linearGradient><linearGradient id="hill" x2="0" y2="1"><stop stop-color="#78c94e"/><stop offset="1" stop-color="#245c36"/></linearGradient></defs><rect width="900" height="300" fill="url(#sky)"/><circle cx="730" cy="68" r="42" fill="#ffe68a"/><path d="M0 220 Q130 90 260 210 T520 190 T900 205 V300 H0" fill="#70a95a"/><path d="M0 250 Q160 140 330 245 T650 230 T900 225 V300 H0" fill="url(#hill)"/><path d="M0 280 Q180 205 350 270 T690 255 T900 255" fill="none" stroke="#f3d27a" stroke-width="7"/><g transform="translate(330 190)"><circle cx="48" cy="63" r="28" fill="#172b32"/><circle cx="48" cy="63" r="13" fill="#d9e6e8"/><circle cx="190" cy="63" r="28" fill="#172b32"/><circle cx="190" cy="63" r="13" fill="#d9e6e8"/><path d="M22 45 L35 5 Q42 -4 75 0 L145 7 Q165 10 180 43 L207 48 L215 68 L16 68Z" fill="#e94f36" stroke="#fff0bf" stroke-width="5"/><path d="M70 5 L135 10 L158 40 L58 40Z" fill="#9de3ef" stroke="#193e4b" stroke-width="5"/><path d="M7 47 H215" stroke="#f9d66b" stroke-width="8"/></g><text x="34" y="70" font-family="Arial,sans-serif" font-size="54" font-weight="900" fill="#123d2c">NOVA HILL RACING 2</text><text x="38" y="108" font-family="Arial,sans-serif" font-size="23" font-weight="700" fill="#164a34">¡DOMINA LAS COLINAS!</text><path d="M0 0H900V300H0Z" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="8"/></svg>';
      const cover = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art);
      featured.innerHTML = '<div class="game-thumb"><img src="' + cover + '" alt="Miniatura de Nova Hill Racing 2" loading="eager" style="width:100%;display:block;aspect-ratio:3/1;object-fit:cover"></div><div class="game-body"><div><div class="game-name">🏁 NOVA HILL RACING 2</div><div class="game-meta">Carreras de colinas · Aventura · Garaje · Copas</div></div><button class="play-game-btn">▶ JUGAR NHR2</button></div>';
      featured.addEventListener('click', (e) => { if (e.target.closest('.play-game-btn')) return; openDetail(nhr2); });
      featured.querySelector('.play-game-btn').onclick = (e) => { e.stopPropagation(); launchNovaHillRacing(); };
      grid.appendChild(featured);
    }

    const filtered = GAMES_CATALOG.filter((g) => {
      if (g.id === 'nova_hill_racing') return false;
      // NOVA DASH se muestra como experiencia destacada fija al principio del lobby.
      if (g.id === 'nova_dash') return false;
      const okText = g.title.toLowerCase().includes(f) || g.cat.toLowerCase().includes(f);
      const okCat = category === 'TODOS' || (category === 'NUEVAS' ? !!g.estilo : g.cat === category);
      return okText && okCat;
    }).sort((a, b) => (a.id === 'nova_hill_racing' ? -1 : b.id === 'nova_hill_racing' ? 1 : 0));

    const hd = document.getElementById('gamesHeading');
    if (hd) hd.textContent = 'Experiencias Destacadas (' + filtered.length + ')';

    // se muestran de 60 en 60 para que no se trabe
    let mas = document.getElementById('masJuegos');
    if (!mas) {
      mas = document.createElement('button');
      mas.type = 'button';
      mas.id = 'masJuegos';
      mas.style.cssText = 'display:block;margin:18px auto;border:0;border-radius:12px;padding:13px 26px;font-weight:900;color:#fff;background:#2563eb;cursor:pointer';
      grid.after(mas);
    }
    let puestos = 0;
    const poner = () => {
    filtered.slice(puestos, puestos + 60).forEach((game) => {
      const c = document.createElement('div');
      c.className = 'game-card';
      c.innerHTML = `
        <div class="game-thumb"><img src="${game.cover}" alt="${esc(game.title)}" loading="lazy" /></div>
        <div class="game-body">
          <div>
            <div class="game-name">${esc(game.title)}</div>
            <div class="game-meta">${esc(game.rating)}</div>
          </div>
          <button class="play-game-btn">Jugar</button>
        </div>`;
      c.addEventListener('click', (e) => {
        if (e.target.closest('.play-game-btn')) return;
        openDetail(game);
      });
      c.querySelector('.play-game-btn').onclick = () => { if (game.id === 'nova_hill_racing') { launchNovaHillRacing(); return; } loadGameMap(game.id); };
      grid.appendChild(c);
    });
    puestos += 60;
    mas.style.display = filtered.length > puestos ? 'block' : 'none';
    mas.textContent = 'Ver más experiencias (' + (filtered.length - puestos) + ')';
    };
    mas.onclick = poner;
    poner();

    // NOVA DASH y Minecraft Bedrock son experiencias destacadas fijas al inicio.
    const mostrarDestacadas = category === 'TODOS';
    if (mostrarDestacadas && (!f || 'nova dash ritmo y saltos'.includes(f) || 'nova dash'.includes(f))) {
      const dash = document.createElement('div');
      dash.className = 'game-card';
      dash.innerHTML = `
        <div class="game-thumb">
          <svg viewBox="0 0 400 220" width="100%" height="100%" role="img" aria-label="Miniatura de Nova Dash, juego de ritmo y plataformas" preserveAspectRatio="xMidYMid slice" style="display:block">
            <defs>
              <linearGradient id="ndSky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#07153f"/><stop offset=".55" stop-color="#2636a0"/><stop offset="1" stop-color="#7a1d93"/></linearGradient>
              <linearGradient id="ndFloor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#21e9ff"/><stop offset="1" stop-color="#1649bd"/></linearGradient>
              <linearGradient id="ndCube" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#56f4ff"/><stop offset="1" stop-color="#3970ff"/></linearGradient>
              <filter id="ndGlow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <rect width="400" height="220" fill="url(#ndSky)"/>
            <g stroke="#75eaff" stroke-width="1" opacity=".16"><path d="M0 45H400M0 85H400M0 125H400M0 165H400"/><path d="M40 0V220M100 0V220M160 0V220M220 0V220M280 0V220M340 0V220"/></g>
            <g fill="#8cefff" opacity=".75"><circle cx="32" cy="49" r="2"/><circle cx="95" cy="28" r="2"/><circle cx="350" cy="37" r="2"/><circle cx="300" cy="83" r="2"/><circle cx="54" cy="112" r="2"/><circle cx="246" cy="32" r="2"/></g>
            <path d="M0 173 38 137l30 28 46-72 42 80 48-48 43 48 48-88 40 72 42-45 23 22v86H0z" fill="#15245f" opacity=".9"/><path d="M0 150 35 122l26 28 42-55 34 55 46-34 38 34 45-63 35 63 45-30 54 30" fill="none" stroke="#5a8dff" stroke-width="5" opacity=".65"/>
            <path d="M0 185H400" stroke="#48f5ff" stroke-width="4" filter="url(#ndGlow)"/>
            <path d="M0 190H400V220H0z" fill="url(#ndFloor)" opacity=".65"/>
            <g fill="none" stroke="#8af8ff" stroke-width="2" opacity=".6"><path d="M0 207 400 207M20 190 0 220M90 190 70 220M160 190 140 220M230 190 210 220M300 190 280 220M370 190 350 220"/></g>
            <g filter="url(#ndGlow)"><path d="M48 184 67 146 86 184zM86 184 105 146 124 184zM285 184 304 146 323 184zM323 184 342 146 361 184z" fill="#ff4fc2" stroke="#ffd6f4" stroke-width="2"/></g>
            <g transform="translate(177 91) rotate(12 27 27)" filter="url(#ndGlow)">
              <rect width="54" height="54" rx="3" fill="url(#ndCube)" stroke="#fff" stroke-width="4"/>
              <path d="M13 18h8v10h-8zM33 18h8v10h-8z" fill="#12265d"/>
              <path d="M17 39q10 8 20 0" fill="none" stroke="#12265d" stroke-width="4"/>
              <path d="M5 5h12M5 5v12M49 5H37M49 5v12" stroke="#fff" stroke-width="2" opacity=".8"/>
            </g>
            <path d="M134 117 155 102M246 117 266 100M142 137 160 126" stroke="#56efff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
            <g transform="translate(16 15)"><rect width="116" height="27" rx="7" fill="#07112f" stroke="#6df4ff" stroke-width="1.5"/><text x="58" y="19" text-anchor="middle" font-size="13" font-weight="900" letter-spacing="2" fill="#fff" font-family="Arial">NOVA BLOX</text></g>
            <text x="200" y="68" text-anchor="middle" font-size="31" font-weight="1000" letter-spacing="3" fill="#fff" stroke="#162c79" stroke-width="5" paint-order="stroke" font-family="Arial">NOVA DASH</text>
            <text x="200" y="82" text-anchor="middle" font-size="9" font-weight="900" letter-spacing="3" fill="#7cf7ff" font-family="Arial">RHYTHM • JUMP • REPEAT</text>
            <g transform="translate(336 16)" fill="#ffe65b" filter="url(#ndGlow)"><path d="M16 0 0 22h13l-5 18 25-27H19z"/></g>
          </svg>
        </div>
        <div class="game-body"><div><div class="game-name">NOVA DASH: Ritmo y Saltos</div><div class="game-meta">⚡ OBBY · RITMO Y PLATAFORMAS</div></div><button class="play-game-btn">Jugar</button></div>`;
      dash.onclick = (e) => { if (e.target.closest('.play-game-btn')) return; window.location.href = '/nova-dash.html'; };
      dash.querySelector('.play-game-btn').onclick = () => { window.location.href = '/nova-dash.html'; };
      grid.insertBefore(dash, grid.firstChild);
    }

    if (mostrarDestacadas && (!f || 'minecraft bedrock'.includes(f) || 'minecraft'.includes(f) || 'bedrock'.includes(f))) {
      const craft = document.createElement('div');
      craft.className = 'game-card';
      craft.innerHTML = `
        <div class="game-thumb">
          <svg viewBox="0 0 400 220" width="100%" height="100%" role="img" aria-label="Paisaje de bloques de Minecraft Bedrock" preserveAspectRatio="xMidYMid slice" style="display:block;image-rendering:pixelated">
            <defs>
              <linearGradient id="craftSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55b9f5"/><stop offset="1" stop-color="#c5edff"/></linearGradient>
              <linearGradient id="craftGlow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff7a8"/><stop offset="1" stop-color="#ffb52e"/></linearGradient>
              <linearGradient id="craftWater" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#42c8ed"/><stop offset="1" stop-color="#1675bd"/></linearGradient>
            </defs>
            <rect width="400" height="220" fill="url(#craftSky)"/>
            <circle cx="326" cy="48" r="27" fill="url(#craftGlow)"/>
            <g fill="#fff" opacity=".92"><path d="M35 55h55v13H35zM48 42h30v13H48zM78 50h26v13H78z"/><path d="M215 33h46v12h-46zM228 21h24v12h-24zM250 33h25v12h-25z"/></g>
            <path d="M0 132 65 76l38 35 47-58 62 77 49-48 64 57 37-36 38 32v85H0z" fill="#6f9eaa"/>
            <path d="m45 94 20-18 18 18-11-3-8 8-7-8zM130 75l20-22 23 29-13-7-10 9-8-8zM237 98l24-25 24 25-15-7-9 9-8-8z" fill="#f1fbff"/>
            <path d="M0 145 52 116l45 22 55-35 58 41 57-34 55 30 43-27 35 20v87H0z" fill="#4f8d42"/>
            <g>
              <rect x="36" y="105" width="18" height="49" fill="#754321"/><rect x="22" y="92" width="46" height="27" fill="#2f8d3e"/><rect x="29" y="79" width="32" height="20" fill="#43ad4b"/><rect x="16" y="106" width="22" height="16" fill="#369743"/>
              <rect x="308" y="112" width="18" height="44" fill="#754321"/><rect x="292" y="96" width="48" height="29" fill="#2f8d3e"/><rect x="300" y="80" width="32" height="22" fill="#43ad4b"/><rect x="284" y="108" width="24" height="17" fill="#369743"/>
            </g>
            <path d="M0 155h400v65H0z" fill="#5c9d3e"/>
            <path d="M0 173h400v47H0z" fill="#80512f"/>
            <g fill="#4f8c35"><rect x="0" y="153" width="400" height="9"/><rect x="12" y="164" width="24" height="8"/><rect x="85" y="158" width="18" height="7"/><rect x="175" y="160" width="30" height="7"/><rect x="270" y="157" width="22" height="8"/></g>
            <g fill="#a87543"><rect x="24" y="184" width="42" height="12"/><rect x="112" y="199" width="50" height="12"/><rect x="218" y="181" width="36" height="13"/><rect x="327" y="199" width="48" height="12"/></g>
            <path d="M146 220 190 174h35l48 46z" fill="url(#craftWater)"/>
            <path d="M177 199h61M189 210h65" stroke="#9beaff" stroke-width="4" opacity=".8"/>
            <g transform="translate(184 116)">
              <rect x="0" y="0" width="27" height="27" fill="#8d5a35"/><rect x="0" y="0" width="27" height="7" fill="#5da83f"/><rect x="5" y="9" width="17" height="14" fill="#b77b45"/><rect x="8" y="11" width="4" height="4" fill="#e1b879"/>
            </g>
            <g transform="translate(18 16)"><rect width="142" height="27" rx="7" fill="#102b43" opacity=".82"/><text x="12" y="19" fill="#fff" font-size="13" font-weight="900" font-family="Arial,sans-serif" letter-spacing="1">MUNDO DE BLOQUES</text></g>
            <rect x="0" y="214" width="400" height="6" fill="#fff" opacity=".25"/>
          </svg>
        </div>
        <div class="game-body"><div><div class="game-name">Minecraft Bedrock</div><div class="game-meta">SANDBOX · MUNDOS Y BLOQUES</div></div><button class="play-game-btn">Jugar</button></div>`;
      craft.onclick = (e) => { if (e.target.closest('.play-game-btn')) return; try { const snapshot = { eq: { ...equippedItems }, colores: { ...customColors }, body: activeBodyType, name: playerProfile && playerProfile.name ? playerProfile.name : 'Jugador' }; localStorage.setItem('novaCraftAvatar', JSON.stringify(snapshot)); } catch (e) { console.warn('No se pudo sincronizar el avatar con Nova Craft:', e); } window.location.href = '/minecraft.html'; };
      craft.querySelector('.play-game-btn').onclick = () => { try { const snapshot = { eq: { ...equippedItems }, colores: { ...customColors }, body: activeBodyType, name: playerProfile && playerProfile.name ? playerProfile.name : 'Jugador' }; localStorage.setItem('novaCraftAvatar', JSON.stringify(snapshot)); } catch (e) { console.warn('No se pudo sincronizar el avatar con Nova Craft:', e); } window.location.href = '/minecraft.html'; };
      grid.insertBefore(craft, grid.children[1] || null);
    }
    if (hd) hd.textContent = 'Experiencias Destacadas (' + (filtered.length + (mostrarDestacadas ? 2 : 0)) + ')';
  };

  // game.js dibuja el catálogo antes de cargar este archivo. Volvemos a
  // renderizar ahora que el lobby ya tiene sus tarjetas destacadas instaladas.
  try {
    const search = document.getElementById('gameSearch');
    window.renderGamesList(search ? search.value : '', 'TODOS');
  } catch (error) {
    console.error('No se pudo actualizar el catálogo de Nova Blox:', error);
  }
})();
