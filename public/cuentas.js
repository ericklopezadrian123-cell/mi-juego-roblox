// cuentas.js (navegador): cuenta con usuario y contraseña, y guardado automático.
// Para jugar hay que tener cuenta.
(function () {
  'use strict';
  const K_TOKEN = 'sb_token';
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
    window.suscripciones = p.susc ? { plus: p.susc.plus || 0, ia: p.susc.ia || 0 } : null;   // null = servidor viejo: sin vencimiento
    ownedItemIds = [...new Set(['hat_none', 'shirt_basic', 'shoes_none', 'gear_none', ...p.items.filter((id) => existe(id) || /^(pase|auto|stand|emo|anim)_/.test(id) || id === 'nova_ia')])];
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
  jugar.style.display = 'none'; // ya no se puede jugar sin cuenta
  escribir('sb_invitado', null); // borra el progreso de invitado antiguo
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
      if (data.baneado) mostrarBaneo();
      throw e;
    }
    return data;
  }

  // pantalla de cuenta baneada
  function mostrarBaneo() {
    token = null; // ya no se guarda nada
    if (document.getElementById('baneo')) return;
    const d = document.createElement('div');
    d.id = 'baneo';
    d.style.cssText = 'position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#450a0a;color:#fff;text-align:center;padding:24px;font-family:sans-serif';
    d.innerHTML = '<div style="font-size:3rem">⛔</div><h2>Cuenta baneada</h2><p>El anti-trampas detectó cambios no válidos en esta cuenta.</p>';
    document.body.appendChild(d);
  }
  window.addEventListener('mp-socket', (ev) => ev.detail.on('baneado', mostrarBaneo));

  let vida = null, numero = 0; // identifican esta pantalla y el orden de sus guardados
  const envio = (actual) => ({ token, vida, n: ++numero, progreso: JSON.parse(actual) });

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
    vida = data.vida;
    escribir(K_TOKEN, nuevoToken);
    ultimo = JSON.stringify(foto());
    entrar(data.usuario);
    window.cuenta = { usuario: data.usuario, token: () => token, foto };
    window.dispatchEvent(new CustomEvent('sb-cuenta'));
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
    // la cuenta nueva empieza desde cero
    const d = await pedir('registro', { ...formulario(), progreso: foto() });
    conCuenta(d, d.token);
  });
  document.getElementById('btnEntrar').onclick = () => intentar(async () => {
    const d = await pedir('entrar', formulario());
    conCuenta(d, d.token);
  });

  // Sesión recordada
  const recordado = leer(K_TOKEN);
  if (recordado) {
    const seguir = document.getElementById('btnSeguir');
    seguir.textContent = 'Continuar con mi cuenta';
    seguir.style.display = 'block';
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
    if (!token) return;
    const actual = JSON.stringify(foto());
    if (actual === ultimo || guardando) return;
    guardando = true;
    try {
      await pedir('guardar', envio(actual));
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
    if (document.visibilityState !== 'hidden' || !token) return;
    const actual = JSON.stringify(foto());
    if (actual !== ultimo) {
      fetch('/api/guardar', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(envio(actual))
      }).then((r) => { if (r.ok) ultimo = actual; }).catch(() => {});
    }
  });
})();
