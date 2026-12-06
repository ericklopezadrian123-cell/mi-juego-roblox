// Censura estilo Roblox: la palabra mala se cambia por #### (misma longitud).
// Se usa en el servidor (autoridad) y en el cliente.
(function (root, f) { const c = f(); if (typeof module === 'object' && module.exports) module.exports = c; else root.censura = c; })(typeof self !== 'undefined' ? self : this, function () {
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/5|\$/g, 's').replace(/7/g, 't').replace(/8/g, 'b')
    .replace(/[^a-z]/g, '');
  const MALAS = new Set(('puta puto putas putos putazo pvta pvto ptas mierda carajo verga vergas pendejo pendeja pendejos cabron cabrona cabrones chingar chinga chingada chingado coño culo culos joder jodete jodido marica maricon maricones malparido malparida gonorrea hijueputa hijueputas hdp concha conchatumadre boludo boluda pelotudo zorra imbecil cagar cagada cagado mamon mamada mamabicho follar polla pija pinche ctm ptm csm fuck fucking fucker shit shitty bitch bitches asshole dick dicks cunt nigger nigga niggas faggot fag retard retarded whore slut bastard pussy cock porn porno sexo violar violacion nazi hitler suicidate matate').split(' ').map(norm));
  const MALAS_REGEX = /hijo?de?puta|hijadeputa|tuputamadre/;
  function mala(n) {
    if (!n) return false;
    return MALAS.has(n) || MALAS.has(n.replace(/(.)\1+/g, '$1')) || MALAS.has(n.replace(/s$/, '')) || MALAS_REGEX.test(n);
  }
  function tokens(t) {
    const re = /[\p{L}\p{N}@$]+/gu, out = []; let m;
    while ((m = re.exec(t))) out.push({ s: m[0], a: m.index, b: m.index + m[0].length, n: norm(m[0]) });
    return out;
  }
  // devuelve lista de [inicio, fin) a tapar
  function rangos(t) {
    const tk = tokens(t), R = [];
    tk.forEach((x) => { if (mala(x.n)) R.push([x.a, x.b]); });
    // letras sueltas: "p u t a"
    for (let i = 0; i < tk.length; i++) {
      if (tk[i].s.length !== 1) continue;
      let j = i, junto = '';
      while (j < tk.length && tk[j].s.length === 1 && (j === i || /^[\s.\-_,*]{1,3}$/.test(t.slice(tk[j - 1].b, tk[j].a)))) { junto += tk[j].n; j++; }
      if (j - i >= 3 && mala(junto)) R.push([tk[i].a, tk[j - 1].b]);
      i = Math.max(i, j - 1);
    }
    return R;
  }
  function hay(t) { return typeof t === 'string' && rangos(t).length > 0; }
  function censurar(t) {
    if (typeof t !== 'string') return t;
    const R = rangos(t); if (!R.length) return t;
    const a = t.split('');
    R.forEach(([x, y]) => { for (let k = x; k < y; k++) if (!/\s/.test(a[k])) a[k] = '#'; });
    return a.join('');
  }
  return { censurar, hay };
});
