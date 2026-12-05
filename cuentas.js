// cuentas.js (servidor): crear cuenta, iniciar sesión y guardar el progreso.
// Los datos van a una base Upstash Redis, porque el disco de Render gratis se borra.
// Necesita las variables UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN.
const crypto = require('crypto');

const DIAS_SESION = 90;

function crearBase() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return async (...cmd) => {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: JSON.stringify(cmd),
      signal: AbortSignal.timeout(8000)
    });
    const data = await r.json();
    if (!r.ok || data.error) throw new Error(data.error || 'HTTP ' + r.status);
    return data.result;
  };
}

const scrypt = (clave, sal) =>
  new Promise((ok, mal) => crypto.scrypt(clave, sal, 64, (e, h) => (e ? mal(e) : ok(h))));
const huella = (t) => crypto.createHash('sha256').update(t).digest('hex');

const num = (v, max) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const idOk = (v) => typeof v === 'string' && /^[a-z0-9_]{1,32}$/.test(v);
const colorOk = (v, def) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : def);

// Nova Plus solo lo da el servidor (con código); el navegador no puede guardárselo
const PLUS_ITEMS = ['pase_plus', 'hat_plus_corona', 'hat_plus_halo', 'shirt_plus_galaxia', 'shoes_plus_fuego', 'gear_plus_alas'];
const limpiarCodigo = (t) => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// Solo hay un código. Aquí va su huella (no el código), para que no se pueda leer en GitHub
const HUELLA_PLUS = '6e01732a030ea7fc9a9cc07cca55480257e8443b27ad36b36d293a88a645b0a23af56fa7c28d9c90896288566d4877b9d3e6c84bfdae0db23c57392a3f0bd282';
const PRECIO_PLUS = 500000; // en Rotbux
// Códigos personales: se ganan cumpliendo requisitos, sirven una vez, solo para esa cuenta, y vencen
const REQ = { puntos: 50000, misiones: 5, amigos: 1, dias: 1 };
const HORAS_CODIGO = 24;
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0, O, 1 ni I para no confundirse
const NUMEROS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];

function limpiarProgreso(p) {
  p = p && typeof p === 'object' ? p : {};
  const eq = p.eq && typeof p.eq === 'object' ? p.eq : {};
  const c = p.colores && typeof p.colores === 'object' ? p.colores : {};
  return {
    rotbux: num(p.rotbux, 1e9),
    puntos: num(p.puntos, 1e9),
    items: Array.isArray(p.items) ? [...new Set(p.items.filter((i) => idOk(i) && !PLUS_ITEMS.includes(i)))].slice(0, 1000) : [],
    eq: {
      HAT: idOk(eq.HAT) ? eq.HAT : 'hat_none',
      SHIRT: idOk(eq.SHIRT) ? eq.SHIRT : 'shirt_basic',
      SHOES: idOk(eq.SHOES) ? eq.SHOES : 'shoes_none',
      GEAR: idOk(eq.GEAR) ? eq.GEAR : 'gear_none'
    },
    colores: {
      skin: colorOk(c.skin, '#fde047'),
      torso: colorOk(c.torso, '#00a2ff'),
      legs: colorOk(c.legs, '#1e3a8a')
    }
  };
}

// Máximo de intentos por IP o por usuario cada 10 minutos
const intentos = new Map();
function demasiados(clave, max) {
  const ahora = Date.now();
  let r = intentos.get(clave);
  if (!r || ahora > r.hasta) intentos.set(clave, (r = { n: 0, hasta: ahora + 600000 }));
  return ++r.n > max;
}
setInterval(() => {
  const ahora = Date.now();
  for (const [k, r] of intentos) if (ahora > r.hasta) intentos.delete(k);
}, 600000).unref();

const MAX_AMIGOS = 200;
const MAX_SOLICITUDES = 100;

// presencia: { enJuego(id) -> gameId | null | undefined, avisar(id) } la pone server.js
module.exports = function montarCuentas(app, express, db = crearBase(), presencia = {}) {
  const visto = new Map(); // última vez que cada cuenta habló con el servidor
  app.set('trust proxy', 1);
  const json = express.json({ limit: '40kb' });

  function ruta(nombre, fn) {
    app.post('/api/' + nombre, json, async (req, res) => {
      const error = (codigo, texto) => res.status(codigo).json({ error: texto });
      if (!db) return error(503, 'Las cuentas todavía no están configuradas en el servidor');
      try {
        await fn(req.body || {}, req, res, error);
      } catch (e) {
        console.error('cuentas:', e.message);
        error(500, 'No se pudo conectar con la base de datos. Intenta de nuevo');
      }
    });
  }

  async function nuevaSesion(usuario) {
    const token = crypto.randomBytes(32).toString('hex');
    await db('SET', 'sesion:' + huella(token), usuario, 'EX', DIAS_SESION * 86400);
    return token;
  }

  async function sesion(token) {
    if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return null;
    const usuario = await db('GET', 'sesion:' + huella(token));
    if (!usuario) return null;
    const guardado = await db('GET', 'usuario:' + usuario);
    return guardado ? { clave: usuario, cuenta: JSON.parse(guardado) } : null;
  }

  const esPlus = async (id) => !!(await db('GET', 'plus:' + id));
  // Regalo del dueño del juego: se entrega una sola vez, al entrar a su cuenta.
  // Solo cuenta si la cuenta ya existía (si se borra y otro toma el nombre, no lo recibe).
  const REGALOS = { jordin: { rotbux: 145000000, vez: 2, antesDe: Date.parse('2026-12-05T04:00:00Z') } };
  async function darRegalo(id, cuenta) {
    const r = Object.prototype.hasOwnProperty.call(REGALOS, id) ? REGALOS[id] : null;
    if (!r || cuenta.creado > r.antesDe) return;
    if (!(await db('SET', 'regalo:' + id + ':' + r.rotbux + ':' + r.vez, '1', 'NX'))) return;
    cuenta.progreso.rotbux = Math.min(1e9, cuenta.progreso.rotbux + r.rotbux);
    await db('SET', 'usuario:' + id, JSON.stringify(cuenta));
  }
  async function conPlus(id, progreso) {
    if (!(await esPlus(id))) return progreso;
    return Object.assign({}, progreso, { items: [...new Set([...progreso.items, ...PLUS_ITEMS])] });
  }

  function datos(b, error) {
    const { usuario, clave } = b;
    if (typeof usuario !== 'string' || !/^[A-Za-z0-9_]{3,15}$/.test(usuario)) {
      return error(400, 'El usuario lleva de 3 a 15 letras, números o _'), null;
    }
    if (typeof clave !== 'string' || clave.length < 6 || clave.length > 64) {
      return error(400, 'La contraseña lleva mínimo 6 caracteres'), null;
    }
    return { usuario, clave, id: usuario.toLowerCase() };
  }

  ruta('registro', async (b, req, res, error) => {
    const d = datos(b, error);
    if (!d) return;
    if (demasiados('reg:' + req.ip, 10)) return error(429, 'Demasiados intentos. Espera unos minutos');
    const sal = crypto.randomBytes(16).toString('hex');
    const cuenta = {
      usuario: d.usuario, sal,
      hash: (await scrypt(d.clave, sal)).toString('hex'),
      progreso: limpiarProgreso(b.progreso),
      creado: Date.now()
    };
    // NX: solo la crea si nadie tiene ese nombre
    const ok = await db('SET', 'usuario:' + d.id, JSON.stringify(cuenta), 'NX');
    if (!ok) return error(409, 'Ese usuario ya existe');
    res.json({ token: await nuevaSesion(d.id), usuario: cuenta.usuario, progreso: cuenta.progreso });
  });

  ruta('entrar', async (b, req, res, error) => {
    const d = datos(b, error);
    if (!d) return;
    if (demasiados('ip:' + req.ip, 30) || demasiados('u:' + d.id, 10)) {
      return error(429, 'Demasiados intentos. Espera unos minutos');
    }
    const guardado = await db('GET', 'usuario:' + d.id);
    const cuenta = guardado && JSON.parse(guardado);
    const bien = cuenta && crypto.timingSafeEqual(await scrypt(d.clave, cuenta.sal), Buffer.from(cuenta.hash, 'hex'));
    if (!bien) return error(401, 'Usuario o contraseña incorrectos');
    await darRegalo(d.id, cuenta);
    res.json({ token: await nuevaSesion(d.id), usuario: cuenta.usuario, progreso: await conPlus(d.id, cuenta.progreso) });
  });

  ruta('sesion', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    await darRegalo(s.clave, s.cuenta);
    res.json({ usuario: s.cuenta.usuario, progreso: await conPlus(s.clave, s.cuenta.progreso) });
  });

  ruta('guardar', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    s.cuenta.progreso = limpiarProgreso(b.progreso);
    await db('SET', 'usuario:' + s.clave, JSON.stringify(s.cuenta));
    res.json({ ok: true });
  });

  ruta('canjear', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    if (demasiados('cod:' + s.clave, 8) || demasiados('codip:' + req.ip, 20)) {
      return error(429, 'Demasiados intentos. Espera unos minutos');
    }
    if (await esPlus(s.clave)) return res.json({ ok: true, items: PLUS_ITEMS });
    const codigo = limpiarCodigo(b.codigo);
    if (/^NP[A-Z2-9]{8}$/.test(codigo)) {
      const guardado = await db('GET', 'codigo:' + codigo);
      const c = guardado && JSON.parse(guardado);
      if (!c) return error(400, 'Ese código no es válido o ya venció');
      if (c.id !== s.clave) return error(400, 'Ese código es de otra cuenta');
      if (Date.now() > c.vence) return error(400, 'Ese código ya venció. Crea otro');
      await db('SET', 'plus:' + s.clave, '1');
      await db('DEL', 'codigo:' + codigo);
      await db('DEL', 'micodigo:' + s.clave);
      return res.json({ ok: true, items: PLUS_ITEMS });
    }
    const prueba = codigo.length === 8 ? (await scrypt(codigo, 'nova-plus')).toString('hex') : '';
    if (prueba !== HUELLA_PLUS) return error(400, 'Ese código no es válido');
    await db('SET', 'plus:' + s.clave, '1');
    res.json({ ok: true, items: PLUS_ITEMS });
  });

  ruta('comprarplus', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    if (await esPlus(s.clave)) return res.json({ ok: true, items: PLUS_ITEMS, cobrado: 0 });
    const progreso = limpiarProgreso(b.progreso);
    if (progreso.rotbux < PRECIO_PLUS) return error(400, 'No te alcanzan los Rotbux');
    progreso.rotbux -= PRECIO_PLUS;
    await db('SET', 'usuario:' + s.clave, JSON.stringify(Object.assign({}, s.cuenta, { progreso })));
    await db('SET', 'plus:' + s.clave, '1');
    res.json({ ok: true, items: PLUS_ITEMS, cobrado: PRECIO_PLUS });
  });

  // ---------- Crear códigos de Nova Plus ----------
  const ultimaMision = new Map();
  const preguntas = new Map(); // verificación "no soy un robot"

  ruta('mision', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    // como mucho una cada 20 segundos
    if (Date.now() - (ultimaMision.get(s.clave) || 0) < 20000) return res.json({ ok: false });
    ultimaMision.set(s.clave, Date.now());
    await db('INCRBY', 'misiones:' + s.clave, 1);
    res.json({ ok: true });
  });

  // puntos ganados en cada juego (se van sumando aunque salgas y vuelvas)
  const puntosPorJuego = async (id) => JSON.parse((await db('GET', 'puntosjuego:' + id)) || '{}');

  ruta('puntos', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    if (!idOk(b.juego) || !Number.isInteger(b.puntos) || b.puntos < 1) return error(400, 'Datos no válidos');
    if (demasiados('pts:' + s.clave, 120)) return error(429, 'Espera unos minutos');
    const todos = await puntosPorJuego(s.clave);
    if (!(b.juego in todos) && Object.keys(todos).length >= 40) return error(400, 'Datos no válidos');
    todos[b.juego] = Math.min(1e9, (todos[b.juego] || 0) + Math.min(5000, b.puntos));
    await db('SET', 'puntosjuego:' + s.clave, JSON.stringify(todos));
    res.json({ ok: true });
  });

  async function requisitos(s) {
    const puntos = Math.max(0, ...Object.values(await puntosPorJuego(s.clave)));
    const guardado = await db('GET', 'micodigo:' + s.clave);
    const mio = guardado && JSON.parse(guardado);
    const lista = {
      puntos: { tienes: puntos, pide: REQ.puntos },
      misiones: { tienes: Number(await db('GET', 'misiones:' + s.clave)) || 0, pide: REQ.misiones },
      robot: { tienes: (await db('GET', 'humano:' + s.clave)) ? 1 : 0, pide: 1 },
      amigos: { tienes: Number(await db('SCARD', 'amigos:' + s.clave)) || 0, pide: REQ.amigos },
      dias: { tienes: s.cuenta.creado ? Math.floor((Date.now() - s.cuenta.creado) / 86400000) : REQ.dias, pide: REQ.dias }
    };
    return {
      lista,
      completos: Object.values(lista).every((r) => r.tienes >= r.pide),
      codigo: mio && Date.now() < mio.vence ? mio : null
    };
  }

  ruta('requisitos', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    res.json(await requisitos(s));
  });

  ruta('robot', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    if (demasiados('rob:' + s.clave, 20)) return error(429, 'Demasiados intentos. Espera unos minutos');
    if (b.respuesta === undefined) {
      const x = crypto.randomInt(2, 10), y = crypto.randomInt(1, 10);
      preguntas.set(s.clave, { r: x + y, hasta: Date.now() + 300000 });
      return res.json({ pregunta: '¿Cuánto es ' + NUMEROS[x] + ' más ' + NUMEROS[y] + '? (responde con números)' });
    }
    const p = preguntas.get(s.clave);
    preguntas.delete(s.clave); // un solo intento por pregunta
    if (!p || Date.now() > p.hasta || Number(b.respuesta) !== p.r) return error(400, 'Respuesta incorrecta. Intenta otra vez');
    await db('SET', 'humano:' + s.clave, '1', 'EX', 1800);
    res.json({ ok: true });
  });

  ruta('crearcodigo', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    if (await esPlus(s.clave)) return error(400, 'Ya tienes Nova Plus');
    const estado = await requisitos(s);
    if (estado.codigo) return res.json(estado.codigo);
    if (!estado.completos) return error(400, 'Todavía te faltan requisitos');
    let codigo = 'NP';
    for (let i = 0; i < 8; i++) codigo += LETRAS[crypto.randomInt(LETRAS.length)];
    const vence = Date.now() + HORAS_CODIGO * 3600000;
    await db('SET', 'codigo:' + codigo, JSON.stringify({ id: s.clave, vence }), 'EX', HORAS_CODIGO * 3600);
    await db('SET', 'micodigo:' + s.clave, JSON.stringify({ codigo, vence }), 'EX', HORAS_CODIGO * 3600);
    res.json({ codigo, vence });
  });

  // ---------- Donaciones (Pls Donate) ----------
  const estadisticas = async (id) => ({
    donado: Number(await db('GET', 'donado:' + id)) || 0,
    recibido: Number(await db('GET', 'recibido:' + id)) || 0
  });
  let fila = Promise.resolve(); // las donaciones van de una en una, para no perder ni duplicar
  const enFila = (f) => {
    const r = fila.then(f);
    fila = r.catch(() => {});
    return r;
  };

  ruta('donar', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    const para = typeof b.para === 'string' ? b.para.toLowerCase() : '';
    const cantidad = b.cantidad;
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 1e9) return error(400, 'Cantidad no válida');
    if (!/^[a-z0-9_]{3,15}$/.test(para) || para === s.clave) return error(400, 'No puedes donar a ese jugador');
    if (demasiados('don:' + s.clave, 60)) return error(429, 'Demasiadas donaciones. Espera unos minutos');
    await enFila(async () => {
      if (!presencia.puedeDonar || !presencia.puedeDonar(s.clave, para)) return error(400, 'Ese jugador ya no está en tu sala');
      const guardado = await db('GET', 'usuario:' + para);
      if (!guardado) return error(404, 'Ese usuario no existe');
      const otro = JSON.parse(guardado);
      const mio = limpiarProgreso(b.progreso);
      if (mio.rotbux < cantidad) return error(400, 'No te alcanzan los Rotbux');
      if (otro.progreso.rotbux + cantidad > 1e9) return error(400, 'Ese jugador ya no puede recibir más Rotbux');
      mio.rotbux -= cantidad;
      otro.progreso.rotbux += cantidad;
      const yo = JSON.parse(await db('GET', 'usuario:' + s.clave));
      await db('SET', 'usuario:' + s.clave, JSON.stringify(Object.assign({}, yo, { progreso: mio })));
      await db('SET', 'usuario:' + para, JSON.stringify(otro));
      await db('INCRBY', 'donado:' + s.clave, cantidad);
      await db('INCRBY', 'recibido:' + para, cantidad);
      presencia.donacion({
        deId: s.clave, paraId: para, de: yo.usuario, para: otro.usuario, cantidad,
        statsDe: await estadisticas(s.clave), statsPara: await estadisticas(para)
      });
      res.json({ ok: true, cantidad });
    });
  });

  // ---------- Amistades ----------
  // amigos:<id>, pide:<id> (solicitudes que me llegan), enviado:<id> (las que mandé)
  async function nombres(ids) {
    if (!ids.length) return [];
    const [filas, plus] = await Promise.all([
      db('MGET', ...ids.map((i) => 'usuario:' + i)), db('MGET', ...ids.map((i) => 'plus:' + i))
    ]);
    return filas.map((f, n) => ({ id: ids[n], usuario: f ? JSON.parse(f).usuario : null, plus: !!plus[n] }))
      .filter((x) => x.usuario);
  }

  async function conSesion(b, error) {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez'), null;
    visto.set(s.clave, Date.now());
    return s.clave;
  }

  ruta('amigos', async (b, req, res, error) => {
    const yo = await conSesion(b, error);
    if (!yo) return;
    const [a, p, e] = await Promise.all(['amigos:', 'pide:', 'enviado:'].map((k) => db('SMEMBERS', k + yo)));
    const amigos = (await nombres(a)).map((x) => {
      const juego = presencia.enJuego ? presencia.enJuego(x.id) : undefined;
      const enLinea = juego !== undefined || Date.now() - (visto.get(x.id) || 0) < 150000;
      return { usuario: x.usuario, enLinea, juego: juego || null, plus: x.plus };
    });
    amigos.sort((x, y) => y.enLinea - x.enLinea || x.usuario.localeCompare(y.usuario));
    res.json({
      amigos,
      solicitudes: (await nombres(p)).map((x) => x.usuario),
      enviadas: (await nombres(e)).map((x) => x.usuario)
    });
  });

  ruta('buscar', async (b, req, res, error) => {
    const yo = await conSesion(b, error);
    if (!yo) return;
    const texto = typeof b.texto === 'string' ? b.texto.trim().toLowerCase() : '';
    if (!/^[a-z0-9_]{3,15}$/.test(texto)) return error(400, 'Escribe al menos 3 letras del nombre');
    if (demasiados('b:' + yo, 40)) return error(429, 'Demasiadas búsquedas. Espera unos minutos');
    const ids = new Set();
    if (texto !== yo && (await db('GET', 'usuario:' + texto))) ids.add(texto);
    let cursor = '0';
    for (let i = 0; i < 20 && ids.size < 10; i++) {
      const [sig, claves] = await db('SCAN', cursor, 'MATCH', 'usuario:' + texto + '*', 'COUNT', 500);
      claves.forEach((k) => { const id = k.slice(8); if (id !== yo && ids.size < 10) ids.add(id); });
      cursor = String(sig);
      if (cursor === '0') break;
    }
    res.json({ usuarios: (await nombres([...ids])).map((x) => x.usuario) });
  });

  ruta('amistad', async (b, req, res, error) => {
    const yo = await conSesion(b, error);
    if (!yo) return;
    const otro = typeof b.usuario === 'string' ? b.usuario.toLowerCase() : '';
    if (!/^[a-z0-9_]{3,15}$/.test(otro) || !(await db('GET', 'usuario:' + otro))) {
      return error(404, 'Ese usuario no existe');
    }
    if (otro === yo) return error(400, 'No puedes agregarte a ti mismo');
    if (demasiados('am:' + yo, 60)) return error(429, 'Demasiados intentos. Espera unos minutos');

    const quitarSolicitudes = () => Promise.all([
      db('SREM', 'pide:' + yo, otro), db('SREM', 'enviado:' + yo, otro),
      db('SREM', 'pide:' + otro, yo), db('SREM', 'enviado:' + otro, yo)
    ]);
    async function hacerAmigos() {
      if ((await db('SCARD', 'amigos:' + yo)) >= MAX_AMIGOS || (await db('SCARD', 'amigos:' + otro)) >= MAX_AMIGOS) {
        return error(400, 'La lista de amigos está llena'), false;
      }
      await Promise.all([db('SADD', 'amigos:' + yo, otro), db('SADD', 'amigos:' + otro, yo), quitarSolicitudes()]);
      return true;
    }

    const meLaPidio = await db('SISMEMBER', 'pide:' + yo, otro);
    if (b.accion === 'pedir') {
      if (await db('SISMEMBER', 'amigos:' + yo, otro)) return res.json({ estado: 'amigos' });
      if (meLaPidio) {
        if (!(await hacerAmigos())) return;
      } else {
        if ((await db('SCARD', 'pide:' + otro)) >= MAX_SOLICITUDES) return error(400, 'Tiene demasiadas solicitudes pendientes');
        await Promise.all([db('SADD', 'pide:' + otro, yo), db('SADD', 'enviado:' + yo, otro)]);
      }
    } else if (b.accion === 'aceptar') {
      // solo se puede aceptar si la otra persona de verdad la envió
      if (!meLaPidio) return error(400, 'Esa solicitud ya no está');
      if (!(await hacerAmigos())) return;
    } else if (b.accion === 'rechazar' || b.accion === 'cancelar') {
      await quitarSolicitudes();
    } else if (b.accion === 'quitar') {
      await Promise.all([db('SREM', 'amigos:' + yo, otro), db('SREM', 'amigos:' + otro, yo), quitarSolicitudes()]);
    } else {
      return error(400, 'Acción desconocida');
    }
    if (presencia.avisar) presencia.avisar(otro);
    res.json({ estado: b.accion === 'pedir' && meLaPidio ? 'amigos' : 'ok' });
  });

  // ---------- Perfiles y seguidores ----------
  const nombreOk = (t) => typeof t === 'string' && /^[A-Za-z0-9_]{3,15}$/.test(t);

  // Inventario de un jugador: lo que tiene y sus Rotbux (hay que haber iniciado sesión)
  ruta('inventario', async (b, req, res, error) => {
    const yo = await conSesion(b, error);
    if (!yo) return;
    if (demasiados('inv:' + yo, 200)) return error(429, 'Demasiados intentos. Espera unos minutos');
    const id = nombreOk(b.usuario) ? b.usuario.toLowerCase() : yo;
    const guardado = await db('GET', 'usuario:' + id);
    if (!guardado) return error(404, 'Ese usuario no existe');
    const cuenta = JSON.parse(guardado);
    const progreso = await conPlus(id, limpiarProgreso(cuenta.progreso));
    res.json({ usuario: cuenta.usuario, rotbux: progreso.rotbux, items: progreso.items, eq: progreso.eq });
  });

  ruta('perfil', async (b, req, res, error) => {
    const yo = await conSesion(b, error);
    if (!yo) return;
    if (demasiados('pf:' + yo, 200)) return error(429, 'Demasiados intentos. Espera unos minutos');
    const id = nombreOk(b.usuario) ? b.usuario.toLowerCase() : yo;
    const guardado = await db('GET', 'usuario:' + id);
    if (!guardado) return error(404, 'Ese usuario no existe');
    const cuenta = JSON.parse(guardado);
    const [plus, ids, seguidores, siguiendo] = await Promise.all([
      esPlus(id), db('SMEMBERS', 'amigos:' + id), db('SCARD', 'seguidores:' + id), db('SCARD', 'siguiendo:' + id)
    ]);
    // solo se manda cómo se ve: ni Rotbux, ni contraseña, ni sesiones
    const progreso = limpiarProgreso(cuenta.progreso);
    const eq = progreso.eq;
    if (!plus) {
      const base = { HAT: 'hat_none', SHIRT: 'shirt_basic', SHOES: 'shoes_none', GEAR: 'gear_none' };
      Object.keys(base).forEach((k) => { if (PLUS_ITEMS.includes(eq[k])) eq[k] = base[k]; });
    }
    const out = {
      usuario: cuenta.usuario, plus, yo: id === yo, creado: cuenta.creado || null,
      avatar: { eq, colores: progreso.colores },
      amigos: (await nombres(ids)).map((x) => ({ usuario: x.usuario, plus: x.plus })),
      seguidores, siguiendo, relacion: 'nada', loSigo: false
    };
    if (!out.yo) {
      const [amigo, recibida, enviada, sigo] = await Promise.all([
        db('SISMEMBER', 'amigos:' + yo, id), db('SISMEMBER', 'pide:' + yo, id),
        db('SISMEMBER', 'enviado:' + yo, id), db('SISMEMBER', 'siguiendo:' + yo, id)
      ]);
      out.relacion = amigo ? 'amigos' : recibida ? 'recibida' : enviada ? 'enviada' : 'nada';
      out.loSigo = !!sigo;
      if (amigo) { // el estado en línea solo lo ven los amigos
        const juego = presencia.enJuego ? presencia.enJuego(id) : undefined;
        out.enLinea = juego !== undefined || Date.now() - (visto.get(id) || 0) < 150000;
        out.juego = juego || null;
      }
    }
    res.json(out);
  });

  ruta('seguir', async (b, req, res, error) => {
    const yo = await conSesion(b, error);
    if (!yo) return;
    const otro = nombreOk(b.usuario) ? b.usuario.toLowerCase() : '';
    if (!otro || !(await db('GET', 'usuario:' + otro))) return error(404, 'Ese usuario no existe');
    if (otro === yo) return error(400, 'No puedes seguirte a ti mismo');
    if (demasiados('sg:' + yo, 60)) return error(429, 'Demasiados intentos. Espera unos minutos');
    if (b.seguir === true) {
      if ((await db('SCARD', 'siguiendo:' + yo)) >= 500) return error(400, 'Ya sigues a demasiadas personas');
      await Promise.all([db('SADD', 'siguiendo:' + yo, otro), db('SADD', 'seguidores:' + otro, yo)]);
    } else {
      await Promise.all([db('SREM', 'siguiendo:' + yo, otro), db('SREM', 'seguidores:' + otro, yo)]);
    }
    res.json({ ok: true });
  });

  // Para el multijugador: saber de quién es una sesión
  return {
    async quien(token) {
      const s = db && (await sesion(token));
      if (!s) return null;
      return Object.assign({ id: s.clave, usuario: s.cuenta.usuario, plus: await esPlus(s.clave) }, await estadisticas(s.clave));
    }
  };
};
