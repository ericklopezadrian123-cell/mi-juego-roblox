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

function limpiarProgreso(p) {
  p = p && typeof p === 'object' ? p : {};
  const eq = p.eq && typeof p.eq === 'object' ? p.eq : {};
  const c = p.colores && typeof p.colores === 'object' ? p.colores : {};
  return {
    rotbux: num(p.rotbux, 1e9),
    puntos: num(p.puntos, 1e9),
    items: Array.isArray(p.items) ? [...new Set(p.items.filter(idOk))].slice(0, 1000) : [],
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

module.exports = function montarCuentas(app, express, db = crearBase()) {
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
      progreso: limpiarProgreso(b.progreso)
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
    res.json({ token: await nuevaSesion(d.id), usuario: cuenta.usuario, progreso: cuenta.progreso });
  });

  ruta('sesion', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    res.json({ usuario: s.cuenta.usuario, progreso: s.cuenta.progreso });
  });

  ruta('guardar', async (b, req, res, error) => {
    const s = await sesion(b.token);
    if (!s) return error(401, 'Tu sesión venció. Inicia sesión otra vez');
    s.cuenta.progreso = limpiarProgreso(b.progreso);
    await db('SET', 'usuario:' + s.clave, JSON.stringify(s.cuenta));
    res.json({ ok: true });
  });
};
