// controles.js: joystick redondo para moverse y botones grandes (celular y tablet).
(function () {
  'use strict';
  const estilo = document.createElement('style');
  estilo.textContent = `
    #mobileControls .dpad{display:none}
    #joystick{width:150px;height:150px;border-radius:50%;position:relative;flex:none;pointer-events:auto;touch-action:none;
      background:rgba(15,23,42,.35);border:3px solid rgba(255,255,255,.4)}
    #joyPalanca{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px 0 0 -33px;border-radius:50%;pointer-events:none;
      background:rgba(255,255,255,.75);box-shadow:0 3px 10px rgba(0,0,0,.4)}
    #mobileControls .action-pad{gap:12px}
    #mobileControls .action-row{gap:12px}
    #mobileControls .btn-jump{width:108px;height:108px;font-size:1rem;touch-action:none}
    #mobileControls .btn-act{height:66px;min-width:98px;border-radius:33px;font-size:.95rem;touch-action:none}
    #mobileControls #peleaBtns button{width:82px;height:82px;border-radius:50%;font-size:.8rem}
    #mobileControls #cocheBtns button{height:88px;min-width:100px;border-radius:44px;font-size:.85rem}
    #mobileControls button:active{filter:brightness(1.35);transform:scale(.94)}
    /* los textos van arriba para que no tapen los botones */
    body #vidaBox{top:140px;bottom:auto}
    body #hudMission{top:170px;bottom:auto;pointer-events:none}
    @media (max-height:450px){
      body #vidaBox{top:80px}
      body #hudMission{top:110px;max-width:28vw;font-size:.7rem}
      #mobileControls .action-pad, #mobileControls .action-row{gap:7px}
      #mobileControls .btn-jump{width:84px;height:84px}
      #mobileControls .btn-act{height:48px}
      #mobileControls #peleaBtns{gap:7px}
      #mobileControls #peleaBtns button{width:64px;height:64px;font-size:.65rem;padding:0}
      #joystick{width:130px;height:130px}
    }
    @media (max-width:480px){
      body #cocheHud{top:140px!important;font-size:.75rem!important}
      #joystick{width:124px;height:124px}
      #joyPalanca{width:56px;height:56px;margin:-28px 0 0 -28px}
      #mobileControls .btn-jump{width:90px;height:90px}
      #mobileControls .btn-act{height:56px;min-width:84px;font-size:.82rem}
      #mobileControls #peleaBtns, #mobileControls .action-pad .action-row{gap:7px}
      #mobileControls #peleaBtns button{width:62px;height:62px;font-size:.62rem;padding:0}
      #mobileControls #cocheBtns button{height:70px;min-width:0;font-size:.7rem}
    }
  `;
  document.head.appendChild(estilo);

  const base = document.createElement('div');
  base.id = 'joystick';
  base.innerHTML = '<div id="joyPalanca"></div>';
  document.getElementById('mobileControls').prepend(base);
  const palanca = base.firstChild;

  // x: -1 izquierda .. 1 derecha, y: -1 atrás .. 1 adelante
  const joy = (window.joy = { x: 0, y: 0, fuerza: 0 });
  let dedo = null;

  function teclas() {
    keys.KeyW = joy.y > 0.35;
    keys.KeyS = joy.y < -0.45;
    keys.KeyA = joy.x < -0.35;
    keys.KeyD = joy.x > 0.35;
  }

  function mover(e) {
    const r = base.getBoundingClientRect();
    const radio = r.width / 2;
    let dx = (e.clientX - r.left - radio) / (radio * 0.75);
    let dy = (e.clientY - r.top - radio) / (radio * 0.75);
    const largo = Math.hypot(dx, dy);
    if (largo > 1) { dx /= largo; dy /= largo; }
    palanca.style.transform = `translate(${dx * radio * 0.6}px, ${dy * radio * 0.6}px)`;
    const activo = largo > 0.15 && !isPaused; // zona muerta en el centro
    joy.x = activo ? dx : 0;
    joy.y = activo ? -dy : 0;
    joy.fuerza = activo ? Math.min(1, largo * 1.25) : 0;
    teclas();
  }

  function soltar() {
    if (dedo === null) return;
    dedo = null;
    joy.x = joy.y = joy.fuerza = 0;
    palanca.style.transform = '';
    teclas();
  }

  base.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (dedo !== null || isPaused) return;
    dedo = e.pointerId;
    try { base.setPointerCapture(dedo); } catch (err) { /* navegador antiguo */ }
    mover(e);
  });
  base.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) mover(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) =>
    base.addEventListener(n, (e) => { if (e.pointerId === dedo) soltar(); }));
  base.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', soltar);

  const pausaAntes = window.setPauseModal;
  window.setPauseModal = function (abrir) {
    if (abrir) soltar();
    pausaAntes(abrir);
  };
})();
