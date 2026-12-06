// evento.js: portada del evento glitch en el inicio de Nova Blox (solo decoración, sin música).
(function () {
  'use strict';
  const vista = document.getElementById('gamesView');
  if (!vista) return;
  const azar = (n) => Math.floor(Math.random() * n);

  const estilo = document.createElement('style');
  estilo.textContent = `
    #evGlitch{position:relative;overflow:hidden;border-radius:16px;margin-bottom:18px;height:270px;background:#010a03;border:2px solid #22ff66;
      box-shadow:0 0 0 4px #052e12,0 0 28px rgba(34,255,102,.65),inset 0 0 60px rgba(34,255,102,.25);font-family:'Courier New',monospace;color:#d9ffe3;isolation:isolate;animation:evTemblor 5s infinite steps(1)}
    #evGlitch *{box-sizing:border-box;pointer-events:none}
    #evGlitch canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0}
    .ev-rejilla{position:absolute;left:-50%;right:-50%;bottom:0;height:46%;z-index:1;transform:perspective(220px) rotateX(58deg);transform-origin:bottom;
      background:linear-gradient(#22ff66 2px,transparent 2px) 0 0/100% 26px,linear-gradient(90deg,#22ff66 1px,transparent 1px) 0 0/40px 100%;opacity:.35;animation:evPiso 1.2s linear infinite}
    .ev-portal{position:absolute;left:50%;top:50%;width:250px;height:250px;margin:-125px;border-radius:50%;z-index:1;
      background:repeating-conic-gradient(rgba(34,255,102,.5) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(transparent 52%,#000 54%,#000 68%,transparent 70%);mask:radial-gradient(transparent 52%,#000 54%,#000 68%,transparent 70%);animation:evGira 14s linear infinite}
    .ev-portal.b{width:340px;height:340px;margin:-170px;animation-direction:reverse;animation-duration:22s;opacity:.55}
    .ev-cubo{position:absolute;z-index:2;border:2px solid #7dffa4;background:rgba(34,255,102,.18);box-shadow:0 0 12px #22ff66,6px -6px 0 -2px rgba(34,255,102,.35);animation:evFlota 4s ease-in-out infinite}
    .ev-bloque{position:absolute;z-index:4;height:6px;background:#22ff66;mix-blend-mode:screen;opacity:0;animation:evBarra 3s infinite steps(1)}
    .ev-centro{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 14px}
    .ev-aviso{font-size:.75rem;font-weight:900;letter-spacing:.3em;background:#22ff66;color:#012b0c;padding:3px 12px;border-radius:3px}
    .ev-titulo{position:relative;font-size:clamp(1.9rem,7vw,3.6rem);font-weight:900;line-height:1.05;margin:10px 0 6px;color:#f2fff5;text-shadow:0 0 8px #22ff66,0 0 22px #22ff66,3px 3px 0 #04561d}
    .ev-titulo::before,.ev-titulo::after{content:attr(data-t);position:absolute;inset:0}
    .ev-titulo::before{color:#00ffd0;clip-path:inset(0 0 62% 0);animation:evRoto 2.2s infinite steps(1)}
    .ev-titulo::after{color:#b6ff00;clip-path:inset(60% 0 0 0);animation:evRoto 1.7s infinite reverse steps(1)}
    .ev-sub{font-size:.86rem;font-weight:700;background:rgba(1,10,3,.85);border:1px solid #1a8f3d;border-radius:6px;padding:6px 10px;max-width:520px}
    .ev-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:9px;font-size:.7rem;font-weight:900}
    .ev-chips span{border:1px dashed #22ff66;border-radius:999px;padding:3px 10px;background:#031c0a}
    .ev-cinta{position:absolute;left:0;right:0;z-index:5;height:20px;overflow:hidden;white-space:nowrap;font-size:.7rem;font-weight:900;line-height:20px;background:repeating-linear-gradient(45deg,#22ff66 0 14px,#0c6b27 14px 28px);color:#011a06}
    .ev-cinta.arriba{top:0}.ev-cinta.abajo{bottom:0}
    .ev-cinta div{display:inline-block;animation:evPasa 22s linear infinite;background:rgba(190,255,205,.82)}
    .ev-cinta.abajo div{animation-direction:reverse}
    .ev-esquina{position:absolute;z-index:4;font-size:.65rem;line-height:1.35;color:#6dff98;white-space:pre;text-shadow:0 0 6px #22ff66}
    .ev-lineas{position:absolute;inset:0;z-index:6;background:repeating-linear-gradient(rgba(0,0,0,0) 0 3px,rgba(0,0,0,.28) 3px 4px)}
    .ev-barrido{position:absolute;left:0;right:0;height:40px;z-index:6;background:linear-gradient(transparent,rgba(150,255,180,.22),transparent);animation:evBaja 3.6s linear infinite}
    @keyframes evGira{to{transform:rotate(360deg)}}
    @keyframes evPiso{to{background-position:0 26px,0 0}}
    @keyframes evFlota{50%{transform:translateY(-14px) rotate(45deg)}}
    @keyframes evPasa{to{transform:translateX(-50%)}}
    @keyframes evBaja{from{top:-40px}to{top:100%}}
    @keyframes evRoto{0%,100%{transform:none}20%{transform:translate(-5px,1px)}24%{transform:translate(5px,-1px)}28%{transform:none}70%{transform:translate(3px,0) skewX(14deg)}74%{transform:none}}
    @keyframes evBarra{0%,100%{opacity:0}40%{opacity:.8;transform:translateX(30px)}46%{opacity:0}75%{opacity:.6;transform:translateX(-40px)}79%{opacity:0}}
    @keyframes evTemblor{0%,100%{transform:none}47%{transform:translateX(-3px)}49%{transform:translateX(3px)}51%{transform:none}}
    @media (max-width:520px){#evGlitch{height:300px}.ev-esquina{display:none}}
    @media (max-height:450px){#evGlitch{height:230px}}
  `;
  document.head.appendChild(estilo);

  const caja = document.createElement('div');
  caja.id = 'evGlitch';
  const cinta = '⚠ ERROR 1x1 ⚠ EL SISTEMA ESTÁ FALLANDO ⚠ 01001110 01001111 01010110 01000001 ⚠ NO APAGUES TU PANTALLA ⚠ ';
  caja.innerHTML = `
    <canvas></canvas>
    <div class="ev-portal b"></div><div class="ev-portal"></div><div class="ev-rejilla"></div>
    <div class="ev-esquina" style="left:10px;top:28px">&gt; sistema.nova
&gt; estado: CORRUPTO
&gt; firewall: ████░░ 63%
&gt; x1 x1 x1 x1</div>
    <div class="ev-esquina" style="right:10px;top:28px;text-align:right">[ ACCESO NO AUTORIZADO ]
0x1 :: 0x1 :: 0x1
reconectando▮</div>
    <div class="ev-centro">
      <div class="ev-aviso">☣ EVENTO EN VIVO ☣</div>
      <div class="ev-titulo" data-t="GLITCH 1x1x1x1">GLITCH 1x1x1x1</div>
      <div class="ev-sub">Nova Blox se está rompiendo… el código verde se apoderó del inicio.</div>
      <div class="ev-chips"><span>▓ SERVIDORES INESTABLES</span><span>▓ CÓDIGO CORRUPTO</span><span>▓ SEÑAL PERDIDA</span></div>
    </div>
    <div class="ev-cinta arriba"><div>${cinta.repeat(4)}</div></div>
    <div class="ev-cinta abajo"><div>${cinta.repeat(4)}</div></div>
    <div class="ev-barrido"></div><div class="ev-lineas"></div>`;
  for (let i = 0; i < 18; i++) {
    const c = document.createElement('div');
    c.className = 'ev-cubo';
    const lado = 7 + azar(20);
    // a los lados, para no tapar el título
    const x = i % 2 ? 2 + azar(18) : 78 + azar(18);
    c.style.cssText = `width:${lado}px;height:${lado}px;left:${x}%;top:${10 + azar(74)}%;animation-delay:-${azar(40) / 10}s;animation-duration:${3 + azar(30) / 10}s`;
    caja.appendChild(c);
  }
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('div');
    b.className = 'ev-bloque';
    b.style.cssText = `width:${20 + azar(90)}px;height:${2 + azar(8)}px;left:${azar(90)}%;top:${azar(95)}%;animation-delay:-${azar(30) / 10}s`;
    caja.appendChild(b);
  }
  vista.insertBefore(caja, vista.firstChild);

  // lluvia de código verde, solo mientras se ve el inicio
  const lienzo = caja.querySelector('canvas');
  const ctx = lienzo.getContext('2d');
  const LETRAS = '01X#$%&<>[]{}ΞΔЖ';
  let gotas = [];
  setInterval(() => {
    if (!caja.offsetParent || document.hidden) return;
    const w = caja.clientWidth, h = caja.clientHeight;
    if (lienzo.width !== w || lienzo.height !== h) {
      lienzo.width = w; lienzo.height = h;
      gotas = Array.from({ length: Math.ceil(w / 13) }, () => azar(h / 14));
    }
    ctx.fillStyle = 'rgba(1,10,3,.18)';
    ctx.fillRect(0, 0, w, h);
    ctx.font = 'bold 13px monospace';
    gotas.forEach((y, i) => {
      ctx.fillStyle = azar(12) ? '#17c24a' : '#d9ffe3';
      ctx.fillText(LETRAS[azar(LETRAS.length)], i * 13, y * 14);
      gotas[i] = y * 14 > h && !azar(14) ? 0 : y + 1;
    });
  }, 70);
})();
