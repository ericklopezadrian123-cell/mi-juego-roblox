// codigos.js: "Obtener código" de Nova Plus cumpliendo 5 requisitos.
(function () {
  'use strict';
  async function pedir(ruta, datos) {
    const r = await fetch('/api/' + ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ token: window.cuenta.token() }, datos))
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
    return d;
  }

  // cada misión completada se anota en la cuenta
  const completarAntes = window.completeQuestIfReady;
  window.completeQuestIfReady = function (avance) {
    const antes = questDone;
    completarAntes(avance);
    if (!antes && questDone && window.cuenta) pedir('mision').catch(() => {});
  };

  // puntos ganados en el juego donde estás: se mandan cada 15 s y al salir
  let juego = null, anterior = 0;
  const pendientes = {};
  function contar() {
    if (juego && scoreCount > anterior) pendientes[juego] = (pendientes[juego] || 0) + scoreCount - anterior;
    anterior = scoreCount;
  }
  async function enviarPuntos() {
    contar();
    if (!window.cuenta) return;
    for (const id of Object.keys(pendientes)) {
      const puntos = Math.min(5000, pendientes[id]);
      pendientes[id] -= puntos;
      if (!pendientes[id]) delete pendientes[id];
      try { await pedir('puntos', { juego: id, puntos }); } catch (e) { pendientes[id] = (pendientes[id] || 0) + puntos; }
    }
  }
  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    contar();
    cargarAntes(id);
    juego = id;
    anterior = scoreCount;
  };
  setInterval(contar, 1000);
  setInterval(enviarPuntos, 15000);
  document.getElementById('leaveGameBtn').addEventListener('click', () => { enviarPuntos(); juego = null; });

  const estilo = document.createElement('style');
  estilo.textContent = `
    #obtenerCodigo{border:0;border-radius:10px;padding:12px 18px;font-weight:900;cursor:pointer;color:#fff;background:#0ea5e9}
    #codFondo{position:fixed;inset:0;z-index:64;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.75);padding:14px}
    #codCaja{background:#111827;color:#fff;border:1px solid #334155;border-radius:16px;padding:18px;max-width:380px;width:100%;max-height:100%;overflow-y:auto;touch-action:pan-y;text-align:center}
    #codLista{list-style:none;padding:0;margin:12px 0;text-align:left}
    #codLista li{padding:8px 10px;border-radius:10px;background:#1f2937;margin:6px 0}
    #codCaja button{border:0;border-radius:10px;padding:11px 16px;font-weight:900;cursor:pointer;color:#fff;background:#16a34a;margin:4px}
    #codCaja button:disabled{background:#475569;cursor:default}
    #codRespuesta{width:90px;padding:10px;border-radius:10px;border:0;font-size:1rem;user-select:text;touch-action:auto}
    #codValor{font:900 1.6rem monospace;color:#fde047;letter-spacing:2px;user-select:text;margin:8px 0}
  `;
  document.head.appendChild(estilo);

  const lado = document.createElement('div');
  lado.className = 'plus-lado';
  lado.innerHTML = '<b>🎁 Gánalo gratis</b><button type="button" id="obtenerCodigo">Obtener código</button>';
  document.getElementById('plusFormas').appendChild(lado);

  const fondo = document.createElement('div');
  fondo.id = 'codFondo';
  fondo.innerHTML = `<div id="codCaja"><b>🎁 Obtener código de Nova Plus</b>
    <ul id="codLista"></ul>
    <div id="codRobot" style="display:none"><p id="codPregunta"></p><input id="codRespuesta" inputmode="numeric" maxlength="3"> <button type="button" id="codResponder">Responder</button></div>
    <div id="codListo" style="display:none"><p>Tu código:</p><div id="codValor"></div><p id="codVence"></p><button type="button" id="codUsar">Canjear ahora</button></div>
    <p id="codAviso"></p>
    <button type="button" id="codCrear">Crear código</button><button type="button" id="codCerrar">Cerrar</button></div>`;
  document.body.appendChild(fondo);
  const $ = (id) => document.getElementById(id);
  $('codRespuesta').addEventListener('keydown', (e) => e.stopPropagation());

  const decir = (t) => ($('codAviso').textContent = t);
  const fallo = (e) => decir('⚠️ ' + e.message);

  const TEXTOS = {
    puntos: (r) => 'Juntar ' + conComas(r.pide) + ' puntos en un mismo juego · tu mejor: ' + conComas(r.tienes),
    misiones: (r) => 'Completar ' + r.pide + ' misiones · llevas ' + Math.min(r.tienes, r.pide),
    robot: () => 'Probar que no eres un robot',
    amigos: (r) => 'Tener al menos ' + r.pide + ' amigo',
    dias: (r) => 'Tu cuenta debe tener al menos ' + r.pide + ' día de creada'
  };

  function mostrarCodigo(c) {
    $('codListo').style.display = c ? 'block' : 'none';
    $('codCrear').style.display = c ? 'none' : '';
    if (!c) return;
    $('codValor').textContent = c.codigo;
    $('codVence').textContent = '⏳ Vence el ' + new Date(c.vence).toLocaleString('es', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }) + '. Solo sirve para tu cuenta.';
  }

  async function pintar() {
    const estado = (await enviarPuntos(), await pedir('requisitos'));
    const lista = $('codLista');
    lista.textContent = '';
    Object.keys(TEXTOS).forEach((k) => {
      const r = estado.lista[k], listo = r.tienes >= r.pide;
      const li = document.createElement('li');
      li.textContent = (listo ? '✅ ' : '❌ ') + TEXTOS[k](r);
      if (k === 'robot' && !listo && !estado.codigo) {
        const b = document.createElement('button');
        b.type = 'button';
        b.id = 'codVerificar';
        b.textContent = 'Verificar';
        b.onclick = async () => {
          try {
            $('codPregunta').textContent = (await pedir('robot')).pregunta;
            $('codRespuesta').value = '';
            $('codRobot').style.display = 'block';
            decir('');
          } catch (e) { fallo(e); }
        };
        li.appendChild(b);
      }
      lista.appendChild(li);
    });
    $('codCrear').disabled = !estado.completos;
    mostrarCodigo(estado.codigo);
  }

  $('obtenerCodigo').onclick = async () => {
    if (!window.cuenta) return;
    decir('Revisando...');
    $('codLista').textContent = '';
    $('codRobot').style.display = 'none';
    mostrarCodigo(null);
    $('codCrear').disabled = true;
    fondo.style.display = 'flex';
    try { await pintar(); decir(''); } catch (e) { fallo(e); }
  };
  $('codResponder').onclick = async () => {
    try {
      await pedir('robot', { respuesta: $('codRespuesta').value.trim() });
      $('codRobot').style.display = 'none';
      decir('✅ Verificado');
      await pintar();
    } catch (e) {
      $('codRobot').style.display = 'none';
      fallo(e);
    }
  };
  $('codCrear').onclick = async () => {
    $('codCrear').disabled = true;
    try {
      mostrarCodigo(await pedir('crearcodigo'));
      decir('');
    } catch (e) { fallo(e); }
  };
  $('codUsar').onclick = () => {
    $('codigoPlus').value = $('codValor').textContent;
    fondo.style.display = 'none';
    $('plusForm').requestSubmit();
  };
  $('codCerrar').onclick = () => (fondo.style.display = 'none');
})();
