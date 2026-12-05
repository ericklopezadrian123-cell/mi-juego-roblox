// chat.js: botón junto al menú para mostrar u ocultar el chat.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const estilo = document.createElement('style');
  estilo.textContent = `
    #btnChat{display:none;position:fixed;top:10px;left:58px;z-index:15;width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.88);color:#fff;font-size:1.1rem;cursor:pointer}
    #btnChat.nuevo::after{content:'';position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:#ef4444}
    #chatBox{top:56px!important;left:10px!important}
    #gameHudBar{max-width:calc(100vw - 116px)}
    @media (max-width:520px){#chatBox{top:98px!important}}
    #chatBox.cerrado{display:none!important}
  `;
  document.head.appendChild(estilo);
  const boton = document.createElement('button');
  boton.id = 'btnChat';
  boton.type = 'button';
  boton.title = 'Chat';
  boton.textContent = '💬';
  document.body.appendChild(boton);

  // empieza oculto para que no estorbe; se recuerda lo que elijas
  let abierto = false;
  try { abierto = localStorage.getItem('sb_chat') === 'si'; } catch (e) { /* sin almacenamiento */ }
  function pintar() {
    $('chatBox').classList.toggle('cerrado', !abierto);
    boton.setAttribute('aria-pressed', abierto);
    if (abierto) {
      boton.classList.remove('nuevo');
      $('messages').scrollTop = $('messages').scrollHeight;
    } else {
      $('chatInput').blur();
    }
  }
  boton.onclick = () => {
    abierto = !abierto;
    try { localStorage.setItem('sb_chat', abierto ? 'si' : 'no'); } catch (e) { /* sin almacenamiento */ }
    pintar();
  };
  // punto rojo cuando llega un mensaje con el chat cerrado
  new MutationObserver(() => { if (!abierto) boton.classList.add('nuevo'); }).observe($('messages'), { childList: true });

  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    cargarAntes(id);
    boton.style.display = 'block';
    boton.classList.remove('nuevo');
    pintar();
  };
  $('leaveGameBtn').addEventListener('click', () => (boton.style.display = 'none'));
  pintar();
})();
