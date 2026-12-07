// novasaber.js: cultura general básica de Nova IA (todo escrito a mano, sin internet).
(function () {
  'use strict';
  const num = (n) => (typeof conComas === 'function' ? conComas(n) : String(n));
  const CAPITALES = {
    honduras: 'Tegucigalpa', mexico: 'Ciudad de México', guatemala: 'Ciudad de Guatemala', 'el salvador': 'San Salvador', nicaragua: 'Managua', 'costa rica': 'San José', panama: 'Ciudad de Panamá',
    belice: 'Belmopán', cuba: 'La Habana', 'republica dominicana': 'Santo Domingo', 'puerto rico': 'San Juan', colombia: 'Bogotá', venezuela: 'Caracas', ecuador: 'Quito', peru: 'Lima', bolivia: 'Sucre (sede de gobierno: La Paz)',
    chile: 'Santiago', argentina: 'Buenos Aires', uruguay: 'Montevideo', paraguay: 'Asunción', brasil: 'Brasilia', 'estados unidos': 'Washington D. C.', canada: 'Ottawa', espana: 'Madrid', francia: 'París', italia: 'Roma',
    alemania: 'Berlín', portugal: 'Lisboa', 'reino unido': 'Londres', inglaterra: 'Londres', irlanda: 'Dublín', holanda: 'Ámsterdam', belgica: 'Bruselas', suiza: 'Berna', austria: 'Viena', grecia: 'Atenas', rusia: 'Moscú',
    ucrania: 'Kiev', polonia: 'Varsovia', suecia: 'Estocolmo', noruega: 'Oslo', finlandia: 'Helsinki', dinamarca: 'Copenhague', turquia: 'Ankara', egipto: 'El Cairo', marruecos: 'Rabat', 'sudafrica': 'Pretoria', nigeria: 'Abuya',
    kenia: 'Nairobi', china: 'Pekín', japon: 'Tokio', 'corea del sur': 'Seúl', india: 'Nueva Delhi', tailandia: 'Bangkok', vietnam: 'Hanói', indonesia: 'Yakarta', filipinas: 'Manila', australia: 'Canberra', 'nueva zelanda': 'Wellington',
    'arabia saudita': 'Riad', israel: 'Jerusalén', iran: 'Teherán', irak: 'Bagdad', pakistan: 'Islamabad'
  };
  const MONEDAS = { honduras: 'lempira', mexico: 'peso mexicano', guatemala: 'quetzal', nicaragua: 'córdoba', 'costa rica': 'colón', panama: 'balboa y dólar', 'el salvador': 'dólar estadounidense', colombia: 'peso colombiano', argentina: 'peso argentino', brasil: 'real', peru: 'sol', chile: 'peso chileno', espana: 'euro', francia: 'euro', alemania: 'euro', italia: 'euro', japon: 'yen', china: 'yuan', 'estados unidos': 'dólar', 'reino unido': 'libra esterlina', rusia: 'rublo', india: 'rupia', canada: 'dólar canadiense' };
  const PLANETAS = ['Mercurio', 'Venus', 'Tierra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno'];
  const MESES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const NOMBRES_MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // [palabras que la activan (todas deben estar), respuesta]
  const HECHOS = [
    [['cuantos', 'planetas'], 'El sistema solar tiene 8 planetas: ' + PLANETAS.join(', ') + '. 🪐'],
    [['planeta', 'mas grande'], 'Júpiter es el planeta más grande. 🪐'],
    [['planeta', 'mas cercano', 'sol'], 'Mercurio es el planeta más cercano al Sol.'],
    [['planeta', 'rojo'], 'Marte es el planeta rojo. 🔴'],
    [['cuantos', 'continentes'], 'Hay 6 o 7 según el modelo: África, América, Antártida, Asia, Europa y Oceanía (y América se separa en Norte y Sur en el modelo de 7).'],
    [['oceano', 'mas grande'], 'El océano Pacífico es el más grande. 🌊'],
    [['rio', 'mas largo'], 'El Nilo y el Amazonas se disputan el título; el Nilo se cita con más frecuencia (unos 6,650 km).'],
    [['montana', 'mas alta'], 'El monte Everest, con 8,849 metros. 🏔️'],
    [['animal', 'mas rapido'], 'En tierra, el guepardo (hasta unos 110 km/h). En el aire, el halcón peregrino pasa de 300 km/h. 🐆'],
    [['animal', 'mas grande'], 'La ballena azul es el animal más grande que ha existido. 🐋'],
    [['idioma', 'mas hablado'], 'Como lengua materna, el chino mandarín; en total de hablantes, el inglés. El español es de los más hablados del mundo. 🗣️'],
    [['cuantos', 'huesos'], 'Un adulto tiene 206 huesos. 🦴'],
    [['cuantos', 'dientes'], 'Un adulto tiene 32 dientes (con las muelas del juicio). 🦷'],
    [['formula', 'agua'], 'La fórmula del agua es H₂O: dos de hidrógeno y uno de oxígeno. 💧'],
    [['hierve', 'agua'], 'El agua hierve a 100 °C al nivel del mar y se congela a 0 °C.'],
    [['velocidad', 'luz'], 'La luz viaja a unos 300,000 km por segundo. ⚡'],
    [['gravedad'], 'La gravedad es la fuerza que atrae los objetos entre sí. En la Tierra es de unos 9.8 m/s². 🍎'],
    [['quien', 'descubrio', 'america'], 'Cristóbal Colón llegó a América en 1492 (aunque ya vivían pueblos originarios y antes llegaron los vikingos).'],
    [['quien', 'pinto', 'mona lisa'], 'Leonardo da Vinci pintó la Mona Lisa. 🎨'],
    [['quien', 'escribio', 'quijote'], 'Miguel de Cervantes escribió Don Quijote de la Mancha. 📖'],
    [['quien', 'invento', 'bombilla'], 'Thomas Edison perfeccionó la bombilla eléctrica (1879). 💡'],
    [['quien', 'invento', 'telefono'], 'Alexander Graham Bell patentó el teléfono en 1876. ☎️'],
    [['hombre', 'luna'], 'El ser humano pisó la Luna por primera vez el 20 de julio de 1969 (Apolo 11, Neil Armstrong). 🌕'],
    [['independencia', 'honduras'], 'Honduras celebra su independencia el 15 de septiembre (de 1821). 🇭🇳'],
    [['bandera', 'honduras'], 'La bandera de Honduras tiene tres franjas (azul, blanca, azul) y cinco estrellas azules al centro. 🇭🇳'],
    [['idioma', 'honduras'], 'En Honduras se habla español.'],
    [['capital', 'mundial'], 'No hay una sola. Dime un país: "capital de Francia".'],
    [['cuantos', 'segundos', 'minuto'], 'Un minuto tiene 60 segundos.'],
    [['cuantos', 'minutos', 'hora'], 'Una hora tiene 60 minutos.'],
    [['cuantas', 'horas', 'dia'], 'Un día tiene 24 horas.'],
    [['cuantos', 'dias', 'semana'], 'Una semana tiene 7 días.'],
    [['cuantos', 'dias', 'ano'], 'Un año tiene 365 días (366 si es bisiesto).'],
    [['cuantos', 'meses'], 'Un año tiene 12 meses.'],
    [['cuantos', 'colores', 'arcoiris'], 'El arcoíris tiene 7 colores: rojo, naranja, amarillo, verde, azul, añil y violeta. 🌈'],
    [['colores', 'primarios'], 'Los colores primarios son rojo, azul y amarillo (en pintura); en luz son rojo, verde y azul.'],
    [['azul', 'amarillo'], 'Azul + amarillo = verde. 🟢'],
    [['rojo', 'amarillo'], 'Rojo + amarillo = naranja. 🟠'],
    [['rojo', 'azul'], 'Rojo + azul = morado. 🟣'],
    [['cuantos', 'lados', 'triangulo'], 'Un triángulo tiene 3 lados.'],
    [['cuantos', 'lados', 'hexagono'], 'Un hexágono tiene 6 lados.'],
    [['cuantos', 'lados', 'cuadrado'], 'Un cuadrado tiene 4 lados iguales.'],
    [['numero', 'pi'], 'Pi (π) es aproximadamente 3.14159. Es la relación entre la circunferencia y el diámetro.'],
    [['que', 'es', 'atomo'], 'El átomo es la partícula básica de la materia: tiene protones, neutrones y electrones. ⚛️'],
    [['que', 'es', 'fotosintesis'], 'Es el proceso con el que las plantas usan luz, agua y CO₂ para hacer su alimento y liberar oxígeno. 🌱'],
    [['que', 'es', 'volcan'], 'Un volcán es una abertura de la Tierra por donde sale magma, ceniza y gases. 🌋'],
    [['que', 'es', 'estrella'], 'Una estrella es una enorme bola de gas que produce luz y calor, como el Sol. ⭐'],
    [['que', 'es', 'internet'], 'Internet es la red mundial que conecta millones de computadoras y celulares. 🌐'],
    [['que', 'es', 'computadora'], 'Una computadora es una máquina que procesa información siguiendo instrucciones (programas). 💻'],
    [['que', 'es', 'robot'], 'Un robot es una máquina que puede hacer tareas de forma automática. ¡Como yo! 🤖'],
    [['que', 'es', 'inteligencia artificial'], 'Es cuando una máquina hace tareas que parecen inteligentes, como entender frases. Yo soy una versión muy sencilla. 🧠'],
    [['que', 'es', 'adn'], 'El ADN es la molécula que guarda la información genética de los seres vivos. 🧬'],
    [['que', 'es', 'ecosistema'], 'Es el conjunto de seres vivos y su entorno que se relacionan entre sí.'],
    [['que', 'es', 'democracia'], 'Es una forma de gobierno donde el pueblo elige a sus gobernantes con el voto.'],
    [['que', 'es', 'sustantivo'], 'Un sustantivo es la palabra que nombra personas, animales, cosas o ideas (casa, perro, Ana).'],
    [['que', 'es', 'verbo'], 'El verbo expresa acciones, estados o procesos (correr, ser, llover).'],
    [['que', 'es', 'adjetivo'], 'El adjetivo dice cómo es un sustantivo (grande, rojo, rápido).'],
    [['que', 'es', 'rotbux'], 'Los Rotbux 💎 son la moneda de este juego. Solo sirven dentro de Nova Blox.'],
    [['que', 'es', 'obby'], 'Un obby es un juego de obstáculos: saltas plataformas hasta llegar a la meta.'],
    [['que', 'es', 'nova blox'], 'Nova Blox es este mundo de experiencias en 3D, con juegos, avatares, amigos y donaciones. 🧱'],
    [['cuantos', 'jugadores', 'futbol'], 'Un equipo de fútbol juega con 11 jugadores.'],
    [['cada', 'cuantos', 'anos', 'mundial'], 'El Mundial de fútbol se juega cada 4 años. ⚽'],
    [['cuantos', 'anos', 'siglo'], 'Un siglo tiene 100 años.'],
    [['cuantos', 'gramos', 'kilo'], 'Un kilo tiene 1,000 gramos.'],
    [['cuantos', 'metros', 'kilometro'], 'Un kilómetro tiene 1,000 metros.'],
    [['cuantos', 'centimetros', 'metro'], 'Un metro tiene 100 centímetros.'],
    [['cuantos', 'litros', 'galon'], 'Un galón estadounidense tiene unos 3.785 litros.'],
    [['de', 'que', 'esta', 'hecho', 'sol'], 'El Sol es una bola de gas formada sobre todo por hidrógeno y helio. ☀️'],
    [['por', 'que', 'cielo', 'azul'], 'El cielo se ve azul porque la atmósfera dispersa más la luz azul del Sol que las otras. 🌤️'],
    [['por', 'que', 'noche'], 'Hay noche porque la Tierra gira sobre sí misma: la mitad que no mira al Sol queda a oscuras. 🌙'],
    [['por', 'que', 'llueve'], 'Llueve cuando el vapor de agua de las nubes se enfría, se junta en gotas pesadas y cae. 🌧️'],
    [['que', 'comen', 'vacas'], 'Las vacas comen pasto y otras plantas (son herbívoras). 🐄'],
    [['donde', 'viven', 'pinguinos'], 'Los pingüinos viven sobre todo en el hemisferio sur, como en la Antártida. 🐧'],
    [['cuantas', 'patas', 'arana'], 'Las arañas tienen 8 patas. 🕷️'],
    [['cuantas', 'patas', 'insecto'], 'Los insectos tienen 6 patas.'],
    [['cuantos', 'corazones', 'pulpo'], 'Los pulpos tienen 3 corazones. 🐙'],
    [['cuantos', 'jugadores', 'baloncesto'], 'En baloncesto juegan 5 jugadores por equipo en la cancha. 🏀'],
    [['cuantos', 'estados', 'unidos'], 'Estados Unidos tiene 50 estados.'],
    [['cuantos', 'paises', 'mundo'], 'Hay 195 países reconocidos (193 en la ONU más 2 observadores).'],
    [['quien', 'eres', 'tu', 'creador'], 'Me construyó el creador de Nova Blox con código y herramientas de programación. 🤖']
  ];
  const INGLES = { hola: 'hello', adios: 'goodbye', gracias: 'thank you', 'por favor': 'please', casa: 'house', perro: 'dog', gato: 'cat', agua: 'water', comida: 'food', amigo: 'friend', escuela: 'school', libro: 'book', rojo: 'red', azul: 'blue', verde: 'green', amarillo: 'yellow', uno: 'one', dos: 'two', tres: 'three', manzana: 'apple', sol: 'sun', luna: 'moon', jugar: 'to play', correr: 'to run', saltar: 'to jump', ganar: 'to win', moneda: 'coin', juego: 'game', 'buenos dias': 'good morning', 'buenas noches': 'good night', 'como estas': 'how are you', 'te quiero': 'i love you' };

  const palabras = (t) => t.split(' ');
  const tiene = (t, frag) => (' ' + t + ' ').includes(' ' + frag + ' ') || t.includes(frag);
  const n2 = (v) => (Number.isInteger(v) ? num(v) : String(Math.round(v * 10000) / 10000));

  window.novaSaber = function (t) {
    let m;
    // países
    if ((m = t.match(/\bcapital (?:de |del )?(?:la |el |los )?([a-z ]+)/))) {
      const p = m[1].trim();
      for (const k in CAPITALES) if (p === k || p.startsWith(k + ' ')) return 'La capital de ' + k.replace(/\b\w/g, (c) => c.toUpperCase()) + ' es ' + CAPITALES[k] + '. 🏛️';
    }
    if ((m = t.match(/\b(?:moneda|dinero) (?:de |del )?(?:la |el )?([a-z ]+)/))) {
      const p = m[1].trim();
      for (const k in MONEDAS) if (p === k || p.startsWith(k + ' ')) return 'La moneda de ' + k.replace(/\b\w/g, (c) => c.toUpperCase()) + ' es el/la ' + MONEDAS[k] + '. 💰';
    }
    // matemáticas básicas
    if ((m = t.match(/raiz cuadrada de (\d+(?:\.\d+)?)/))) return '√' + m[1] + ' = ' + n2(Math.sqrt(+m[1]));
    if ((m = t.match(/(\d+(?:\.\d+)?) al cuadrado/))) return m[1] + '² = ' + n2(m[1] * m[1]);
    if ((m = t.match(/(\d+(?:\.\d+)?) al cubo/))) return m[1] + '³ = ' + n2(m[1] * m[1] * m[1]);
    if ((m = t.match(/(\d+(?:\.\d+)?) ?% de (\d+(?:\.\d+)?)/)) || (m = t.match(/(\d+(?:\.\d+)?) por ciento de (\d+(?:\.\d+)?)/))) return m[1] + '% de ' + m[2] + ' = ' + n2(m[1] * m[2] / 100);
    if ((m = t.match(/\bdoble de (\d+(?:\.\d+)?)/))) return 'El doble de ' + m[1] + ' es ' + n2(m[1] * 2);
    if ((m = t.match(/\bmitad de (\d+(?:\.\d+)?)/))) return 'La mitad de ' + m[1] + ' es ' + n2(m[1] / 2);
    if ((m = t.match(/\btriple de (\d+(?:\.\d+)?)/))) return 'El triple de ' + m[1] + ' es ' + n2(m[1] * 3);
    if ((m = t.match(/\btabla (?:del|de) (\d{1,3})\b/))) { const n = +m[1]; return 'Tabla del ' + n + ': ' + Array.from({ length: 10 }, (_, i) => n + 'x' + (i + 1) + '=' + n * (i + 1)).join(', '); }
    if ((m = t.match(/\bes (\d+) (par|impar)\b/))) return m[1] + ' es ' + (m[1] % 2 ? 'impar' : 'par') + '. ' + ((m[1] % 2 ? 'impar' : 'par') === m[2] ? '✅ Sí.' : '❌ No.');
    if ((m = t.match(/\bes (\d+) (?:un )?(?:numero )?primo\b/))) { const n = +m[1]; let p = n > 1; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } return n + (p ? ' sí es primo. ✅' : ' no es primo. ❌'); }
    // meses
    if ((m = t.match(/cuantos dias tiene (?:el mes de )?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/))) { const i = NOMBRES_MES.indexOf(m[1]); return m[1][0].toUpperCase() + m[1].slice(1) + ' tiene ' + MESES[i] + ' días' + (i === 1 ? ' (29 en año bisiesto)' : '') + '. 📅'; }
    // planetas por orden
    if ((m = t.match(/\bplaneta numero (\d)\b/)) && +m[1] >= 1 && +m[1] <= 8) return 'El planeta número ' + m[1] + ' desde el Sol es ' + PLANETAS[m[1] - 1] + '.';
    // traducción
    if ((m = t.match(/\b(?:como se dice|traduce|que significa|traduccion de) (.+?)(?: en ingles)?$/))) {
      const w = m[1].trim();
      if (INGLES[w]) return '"' + w + '" en inglés es "' + INGLES[w] + '". 🇺🇸';
      for (const k in INGLES) if (INGLES[k] === w) return '"' + w + '" en español es "' + k + '". 🇪🇸';
    }
    // hechos
    let mejor = null, punt = 0;
    HECHOS.forEach(([claves, r]) => {
      if (claves.every((c) => tiene(t, c))) { const p = claves.join(' ').length; if (p > punt) { punt = p; mejor = r; } }
    });
    return mejor;
  };
})();
