// baneos.js: lista de cuentas baneadas, solo la ve el dueño del juego.
(function () {
  'use strict';
  window.addEventListener('sb-cuenta', () => {
    if (window.cuenta.usuario.toLowerCase() !== 'jordin' || document.getElementById('filaBaneos')) return;
    const fila = document.createElement('div');
    fila.id = 'filaBaneos';
    fila.className = 'setting-item';
    fila.innerHTML = '<label>🛡️ Anti-trampas (solo tú)</label><button type="button" class="btn-primary" id="verBaneos">Ver baneados</button><div id="listaBaneos"></div>';
    document.getElementById('settingsPanel').appendChild(fila);
    const lista = document.getElementById('listaBaneos');
    async function pintar(quitar) {
      lista.textContent = 'Cargando...';
      try {
        const r = await fetch('/api/baneados', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: window.cuenta.token(), quitar })
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        lista.textContent = d.lista.length ? '' : 'No hay nadie baneado.';
        d.lista.forEach((x) => {
          const p = document.createElement('p');
          p.textContent = '⛔ ' + x.usuario + ' · ' + x.motivo + ' · ' + new Date(x.fecha).toLocaleDateString('es') + ' ';
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = 'Quitar baneo';
          b.onclick = () => pintar(x.id);
          p.appendChild(b);
          lista.appendChild(p);
        });
      } catch (e) {
        lista.textContent = '⚠️ ' + e.message;
      }
    }
    document.getElementById('verBaneos').onclick = () => pintar();
  });
})();
