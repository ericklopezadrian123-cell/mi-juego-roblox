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

// ---------- El glitch se come todo el fondo del menú (menos el Catálogo Avatar) ----------
(function () {
  'use strict';
  const menu = document.getElementById('hubMenu');
  const catalogo = document.getElementById('avatarsPanel');
  if (!menu || !catalogo) return;
  const azar = (n) => Math.floor(Math.random() * n);
  const G = 'body.ev-todo';

  const estilo = document.createElement('style');
  estilo.textContent = `
    ${G} #hubMenu{background:#020b05;color:#d9ffe3;isolation:isolate}
    #evFondo{display:none;position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}
    ${G} #evFondo{display:block}
    #evFondo canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.5}
    #evFondo .rejilla{position:absolute;inset:0;background:linear-gradient(rgba(34,255,102,.13) 1px,transparent 1px) 0 0/100% 34px,linear-gradient(90deg,rgba(34,255,102,.13) 1px,transparent 1px) 0 0/34px 100%}
    #evFondo i{position:absolute;display:block;border:1px solid #3dff7f;background:rgba(34,255,102,.12);box-shadow:0 0 10px #22ff66;animation:evFlota 5s ease-in-out infinite}
    #evFondo s{position:absolute;display:block;height:3px;background:#22ff66;opacity:0;animation:evBarra 3.4s infinite steps(1)}
    ${G} .topbar,${G} .sidebar{background:rgba(2,22,9,.88);border-color:#22ff66;box-shadow:0 0 14px rgba(34,255,102,.45)}
    ${G} .brand,${G} .section-title,${G} .user-badge,${G} #hubMenu h3,${G} #hubMenu h4{color:#eafff0;text-shadow:2px 0 #00c9a7,-2px 0 #4d7c0f,0 0 10px #22ff66}
    ${G} .brand{animation:evRoto 2.6s infinite steps(1)}
    ${G} .search-wrap input,${G} #hubMenu select{background:#031c0a;border-color:#22ff66;color:#d9ffe3}
    ${G} .nav-btn{color:#a9ffc2;border:1px dashed rgba(34,255,102,.4);font-family:'Courier New',monospace}
    ${G} .nav-btn:hover{background:#063016}
    ${G} .nav-btn.active{background:#22ff66;color:#012b0c;box-shadow:0 0 14px #22ff66}
    ${G} .pill{background:#031c0a;border-color:#1a8f3d;color:#b9ffcd}
    ${G} .pill.active{background:#22ff66;border-color:#22ff66;color:#012b0c}
    ${G} .game-card{background:#04170a;border-color:#22ff66;box-shadow:0 0 10px rgba(34,255,102,.35);position:relative}
    ${G} .game-card::before,${G} .game-card::after{content:'';position:absolute;width:12px;height:12px;border:3px solid #7dffa4;z-index:2;pointer-events:none}
    ${G} .game-card::before{top:0;left:0;border-right:0;border-bottom:0}
    ${G} .game-card::after{bottom:0;right:0;border-left:0;border-top:0}
    ${G} .game-name,${G} .setting-item label{color:#eafff0}
    ${G} .game-meta{color:#6dff98}
    ${G} #settingsPanel{background:rgba(4,23,10,.92);border-color:#22ff66;box-shadow:0 0 14px rgba(34,255,102,.35)}
    ${G} .setting-item{border-color:#0f5a28}
    ${G} #friendsPanel h2,${G} #friendsPanel p{color:#d9ffe3}
    ${G} .am-fila,${G} #buscarAmigo input{background:#04170a;border:1px solid #1a8f3d;color:#d9ffe3}
    ${G} #plusCaja{background:linear-gradient(135deg,#022c11,#065f26);border:2px solid #22ff66;box-shadow:0 0 18px rgba(34,255,102,.45)}
    ${G} #codigoPlus{background:#031c0a;color:#d9ffe3}
    ${G} .gd-card{background:#04170a;color:#d9ffe3;border:2px solid #22ff66;box-shadow:0 0 26px rgba(34,255,102,.6)}
    ${G} .gd-sec{background:#062611}
    ${G} .gd-sec h4,${G} .gd-sec p,${G} .gd-meta{color:#d9ffe3}
  `;
  document.head.appendChild(estilo);

  const fondo = document.createElement('div');
  fondo.id = 'evFondo';
  fondo.innerHTML = '<canvas></canvas><div class="rejilla"></div>';
  for (let i = 0; i < 24; i++) {
    const c = document.createElement('i');
    const lado = 6 + azar(22);
    c.style.cssText = `width:${lado}px;height:${lado}px;left:${azar(97)}%;top:${azar(95)}%;animation-delay:-${azar(50) / 10}s`;
    fondo.appendChild(c);
  }
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('s');
    b.style.cssText = `width:${30 + azar(140)}px;left:${azar(90)}%;top:${azar(98)}%;animation-delay:-${azar(34) / 10}s`;
    fondo.appendChild(b);
  }
  menu.appendChild(fondo);

  const revisar = () => document.body.classList.toggle('ev-todo', catalogo.style.display !== 'block');
  new MutationObserver(revisar).observe(catalogo, { attributes: true, attributeFilter: ['style'] });
  revisar();

  const lienzo = fondo.querySelector('canvas');
  const ctx = lienzo.getContext('2d');
  let gotas = [];
  setInterval(() => {
    if (!fondo.offsetParent || document.hidden) return;
    const w = fondo.clientWidth, h = fondo.clientHeight;
    if (lienzo.width !== w || lienzo.height !== h) {
      lienzo.width = w; lienzo.height = h;
      gotas = Array.from({ length: Math.ceil(w / 22) }, () => azar(h / 16));
    }
    ctx.fillStyle = 'rgba(2,11,5,.2)';
    ctx.fillRect(0, 0, w, h);
    ctx.font = 'bold 14px monospace';
    gotas.forEach((y, i) => {
      ctx.fillStyle = azar(14) ? '#16a34a' : '#c8ffd8';
      ctx.fillText('01X#<>ΞΔ'[azar(8)], i * 22, y * 16);
      gotas[i] = y * 16 > h && !azar(12) ? 0 : y + 1;
    });
  }, 110);
})();
