// cuentas.js (navegador): cuenta con usuario y contraseña, y guardado automático.
// Sin cuenta, el progreso se guarda solo en este dispositivo.
(function () {
  'use strict';
  const K_TOKEN = 'sb_token', K_INVITADO = 'sb_invitado';
  const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const escribir = (k, v) => {
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ }
  };

  let token = null;      // solo se usa para guardar después de cargar la cuenta
  let ultimo = '';
  let guardando = false;
  let entro = false;

  const foto = () => ({
    rotbux: robuxCount, puntos: scoreCount,
    items: ownedItemIds, eq: equippedItems, colores: customColors
  });

  function aplicar(p) {
    if (!p) return;
    robuxCount = p.rotbux;
    scoreCount = p.puntos;
    const existe = (id) => SHOP_ITEMS.some((i) => i.id === id);
    ownedItemIds = [...new Set(['hat_none', 'shirt_basic', 'shoes_none', 'gear_none', ...p.items.filter((id) => existe(id) || /^(pase|auto)_/.test(id))])];
    Object.keys(equippedItems).forEach((k) => { if (ownedItemIds.includes(p.eq[k])) equippedItems[k] = p.eq[k]; });
    Object.assign(customColors, p.colores);
    document.getElementById('playerColor').value = customColors.torso;
  }

  function refrescar() {
    updateHudStats();
    applyAvatarCustomization();
    renderShopCatalog();
    renderCustomizeControls();
  }

  // ---------- Pantalla inicial ----------
  const caja = document.querySelector('.login-box');
  const jugar = document.getElementById('playBtn');
  const nombre = document.getElementById('playerName');
  const zona = document.createElement('div');
  zona.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  zona.innerHTML = `
    <input type="password" id="clave" placeholder="Contraseña (mínimo 6)" maxlength="64"
      style="padding:12px 14px;border-radius:10px;border:1px solid #2a3346;background:#0d1117;color:#fff;font-size:1rem">
    <div style="display:flex;gap:8px">
      <button type="button" id="btnEntrar" class="btn-primary" style="flex:1">Iniciar sesión</button>
      <button type="button" id="btnCrear" class="btn-primary" style="flex:1;background:#16a34a">Crear cuenta</button>
    </div>
    <p id="avisoCuenta">Con cuenta no pierdes tu progreso. No uses la contraseña de tu correo.</p>
    <button type="button" id="btnSeguir" class="btn-primary" style="display:none;background:#0891b2"></button>`;
  caja.insertBefore(zona, jugar);
  jugar.textContent = 'Jugar sin cuenta';
  jugar.style.background = '#475569';
  nombre.placeholder = 'Usuario...';

  const aviso = (t) => { document.getElementById('avisoCuenta').textContent = t; };

  async function pedir(ruta, cuerpo) {
    const r = await fetch('/api/' + ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo)
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error(data.error || 'No se pudo conectar con el servidor');
      e.codigo = r.status;
      throw e;
    }
    return data;
  }

  const jugarAntes = jugar.onclick;
  function entrar(usuario) {
    entro = true;
    nombre.value = usuario;
    jugarAntes();
    refrescar();
  }

  function conCuenta(data, nuevoToken) {
    aplicar(data.progreso);
    token = nuevoToken;
    escribir(K_TOKEN, nuevoToken);
    ultimo = JSON.stringify(foto());
    entrar(data.usuario);
  }

  let ocupado = false;
  async function intentar(fn) {
    if (ocupado || entro) return;
    ocupado = true;
    aviso('Conectando... (puede tardar si el servidor estaba dormido)');
    try { await fn(); } catch (e) { aviso('⚠️ ' + e.message); }
    ocupado = false;
  }

  const formulario = () => ({ usuario: nombre.value.trim(), clave: document.getElementById('clave').value });

  document.getElementById('btnCrear').onclick = () => intentar(async () => {
    // la cuenta nueva se queda con lo que ya tenías como invitado
    const d = await pedir('registro', { ...formulario(), progreso: foto() });
    escribir(K_INVITADO, null);
    conCuenta(d, d.token);
  });
  document.getElementById('btnEntrar').onclick = () => intentar(async () => {
    const d = await pedir('entrar', formulario());
    conCuenta(d, d.token);
  });

  jugar.onclick = () => { if (!ocupado) entrar(nombre.value.trim() || 'Jugador'); };

  // Invitado: recupera lo guardado en este dispositivo
  let invitado = null;
  try { invitado = JSON.parse(leer(K_INVITADO)); aplicar(invitado); } catch (e) { /* guardado dañado */ }

  // Sesión recordada
  const recordado = leer(K_TOKEN);
  if (recordado) {
    const seguir = document.getElementById('btnSeguir');
    seguir.textContent = 'Continuar con mi cuenta';
    seguir.style.display = 'block';
    // "Jugar sin cuenta" no debe mezclarse con la cuenta recordada
    seguir.onclick = () => intentar(async () => {
      try {
        conCuenta(await pedir('sesion', { token: recordado }), recordado);
      } catch (e) {
        if (e.codigo === 401) { escribir(K_TOKEN, null); seguir.style.display = 'none'; }
        throw e;
      }
    });
  }

  // ---------- Guardado automático ----------
  const estado = document.createElement('div');
  estado.style.cssText = 'position:fixed;left:8px;bottom:4px;z-index:50;font:700 11px sans-serif;color:#ef4444;background:#fff;padding:3px 8px;border-radius:8px;display:none';
  document.body.appendChild(estado);

  async function guardar() {
    if (!entro) return;
    const actual = JSON.stringify(foto());
    if (!token) { escribir(K_INVITADO, actual); return; }
    if (actual === ultimo || guardando) return;
    guardando = true;
    try {
      await pedir('guardar', { token, progreso: JSON.parse(actual) });
      ultimo = actual;
      estado.style.display = 'none';
    } catch (e) {
      estado.textContent = '⚠️ Sin guardar: ' + e.message;
      estado.style.display = 'block';
    }
    guardando = false;
  }
  setInterval(guardar, 4000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || !entro) return;
    const actual = JSON.stringify(foto());
    if (!token) escribir(K_INVITADO, actual);
    else if (actual !== ultimo) {
      fetch('/api/guardar', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, progreso: JSON.parse(actual) })
      }).then((r) => { if (r.ok) ultimo = actual; }).catch(() => {});
    }
  });
})();
