/* Menú semanal casero (Liviana 28): arma el menú y suma la lista de compras.
   Corre entero en el navegador: no guarda ni envía nada. También lo usa armar-sitio.js (Node)
   para escribir el menú de ejemplo de la guía. La suma de la lista sale de contenido/lib.js. */
(function (raiz) {
  'use strict';

  var UNIDADES = ['kg', 'g', 'ml', 'l', 'cda', 'cdta', 'taza', 'diente', 'rama', 'atado', 'lata', 'planta', 'sobre', 'rodaja', 'filete'];
  var UNIDAD_PL = { taza: 'tazas', diente: 'dientes', rama: 'ramas', atado: 'atados', lata: 'latas', planta: 'plantas', sobre: 'sobres', rodaja: 'rodajas', filete: 'filetes', cda: 'cdas', cdta: 'cdtas' };
  var PLURAL = {
    'limón': 'limones', 'morrón rojo': 'morrones rojos', 'huevo': 'huevos', 'huevo duro': 'huevos duros', 'cebolla': 'cebollas',
    'cebolla morada': 'cebollas moradas', 'cebolla de verdeo': 'cebollas de verdeo', 'zanahoria': 'zanahorias', 'zapallito': 'zapallitos',
    'tomate': 'tomates', 'berenjena': 'berenjenas', 'papa': 'papas', 'batata': 'batatas', 'pepino': 'pepinos',
    'manzana': 'manzanas', 'banana': 'bananas', 'pera': 'peras', 'naranja': 'naranjas', 'durazno': 'duraznos', 'fruta de estación': 'frutas de estación',
    'repollo blanco': 'repollos blancos', 'melón': 'melones', 'remolacha': 'remolachas'
  };
  // Siempre van a «De la despensa», aunque la receta diga cantidad.
  var DESPENSA = { 'mostaza': 1, 'salsa de soja': 1, 'cacao amargo': 1, 'polvo de hornear': 1, 'esencia de vainilla': 1, 'vinagre': 1, 'alcaparras': 1 };
  // Cucharadas a gramos o mililitros, para poder sumar.
  var CUCHARA_G = { 'yogur natural': 15, 'avena arrollada': 10, 'semillas de girasol': 10, 'semillas de sésamo': 10, 'semillas de chía': 12, 'pasas de uva': 10, 'pasta de maní sin azúcar': 16, 'queso rallado': 8, 'coco rallado': 6, 'leche': 15 };
  var UNIDAD_G = { papa: 150, batata: 250, tomate: 160, zanahoria: 100 };
  var PREFIERE_UNIDAD = { tomate: 1, zanahoria: 1 };
  var SECTORES = [
    ['Verdulería', ['calabaza', 'zanahoria', 'cebolla', 'morrón', 'zapallito', 'limón', 'ajo', 'tomate', 'papa', 'batata', 'berenjena', 'acelga', 'espinaca', 'lechuga', 'rúcula', 'repollo', 'pepino', 'apio', 'puerro', 'perejil', 'albahaca', 'menta', 'chauchas', 'brócoli', 'remolacha', 'manzana', 'banana', 'pera', 'naranja', 'durazno', 'frutilla', 'melón', 'sandía', 'fruta de estación']],
    ['Carnicería y pescadería', ['pechuga', 'pata y muslo', 'carne picada', 'peceto', 'nalga', 'merluza']],
    ['Lácteos y huevos', ['huevo', 'yogur', 'leche', 'queso', 'ricota']],
    ['Almacén', []]
  ];
  // Bases simples del libro: lo cocido se convierte a lo que se compra crudo, con el rinde que da cada receta base.
  //   Arroz integral: 350 g rinden unas 6 tazas · Lentejas: 500 g, unas 7 tazas · Garbanzos y porotos: 400 g, unas 6 tazas.
  var BASES = {
    'arroz integral cocido': { crudo: 'arroz integral', gTaza: 350 / 6, base: 'b04' },
    'lentejas cocidas': { crudo: 'lentejas secas', gTaza: 500 / 7, base: 'b03' },
    'garbanzos cocidos': { crudo: 'garbanzos secos', gTaza: 400 / 6, base: 'b07' },
    'porotos negros cocidos': { crudo: 'porotos negros secos', gTaza: 400 / 6, base: 'b13' },
    'huevo duro': { crudo: 'huevo', base: 'b06' }
  };
  var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function leer(linea) {
    var base = false, s = linea.trim();
    if (s.charAt(0) === '~') { base = true; s = s.slice(1).trim(); }
    var m = s.match(/^([\d.]+)\s+(.+)$/);
    if (!m) return { base: base, cant: null, unidad: null, item: s, nota: '' };
    var cant = parseFloat(m[1]), resto = m[2], unidad = null;
    var u = resto.match(/^(\S+)\s+(.+)$/);
    if (u && UNIDADES.indexOf(u[1]) >= 0) { unidad = u[1]; resto = u[2]; }
    var i = resto.indexOf(', ');
    return { base: base, cant: cant, unidad: unidad, item: i >= 0 ? resto.slice(0, i) : resto, nota: i >= 0 ? resto.slice(i + 2) : '' };
  }

  function num(q) {
    var entero = Math.floor(q), frac = +(q - entero).toFixed(2);
    var F = { 0.5: '½', 0.25: '¼', 0.75: '¾' };
    if (F[frac]) return (entero ? entero : '') + F[frac];
    return String(+q.toFixed(2)).replace('.', ',');
  }

  function plural(item) {
    if (PLURAL[item]) return PLURAL[item];
    var partes = item.split(' '), primera = partes[0];
    if (/s$/.test(primera)) return item;
    partes[0] = /[aeiouáéíóú]$/.test(primera) ? primera + 's' : primera + 'es';
    return partes.join(' ');
  }

  // Redondeos para mostrar una receta ajustada a N personas sin números raros.
  function redondear(q, unidad, item) {
    if (unidad === 'g' || unidad === 'ml') {
      var paso = q >= 100 ? 10 : 5;
      return Math.max(paso, Math.round(q / paso) * paso);
    }
    if (unidad === 'kg' || unidad === 'l') return Math.round(q * 20) / 20;
    if (unidad === 'cda' || unidad === 'cdta' || unidad === 'taza') return Math.max(0.25, Math.round(q * 4) / 4);
    if (item === 'huevo' || item === 'huevo duro') return Math.max(1, Math.ceil(q - 0.01));
    if (q <= 1) return Math.max(0.25, Math.ceil(q * 4 - 0.01) / 4);
    return Math.ceil(q * 2 - 0.01) / 2;
  }

  // La aclaración («rallada», «bien maduras») sigue al número cuando la cantidad cambia de una a varias.
  function concordar(nota, eraPlural, esPlural) {
    if (eraPlural === esPlural || /^(en|sin|de|con|al) /.test(nota)) return nota;
    return nota.split(' ').map(function (w) {
      if (['bien', 'muy', 'y', 'o'].indexOf(w) >= 0) return w;
      if (esPlural) return /[aeo]$/.test(w) ? w + 's' : w;
      return /[aeo]s$/.test(w) ? w.slice(0, -1) : w;
    }).join(' ');
  }

  // Un ingrediente de la receta, en castellano y multiplicado.
  function mostrar(linea, mult) {
    var p = leer(linea);
    if (p.cant === null) return mayus(p.item);
    var q = p.cant * (mult || 1), unidad = p.unidad, item = p.item, texto;
    var porPeso = ['g', 'kg', 'ml', 'l'].indexOf(unidad) >= 0;
    if (unidad === 'kg') { q *= 1000; unidad = 'g'; }
    if (unidad === 'l') { q *= 1000; unidad = 'ml'; }
    q = redondear(q, unidad, item);
    if (unidad === 'g' && q >= 1000) { q = q / 1000; unidad = 'kg'; }
    if (unidad === 'ml' && q >= 1000) { q = q / 1000; unidad = 'l'; }
    var de = item.indexOf('de ') === 0 ? ' ' : ' de ';
    if (!unidad) texto = num(q) + ' ' + (q > 1 ? plural(item) : item);
    else if (['g', 'kg', 'ml', 'l'].indexOf(unidad) >= 0) texto = num(q) + ' ' + unidad + de + item;
    else texto = num(q) + ' ' + (q > 1 ? (UNIDAD_PL[unidad] || unidad) : unidad) + de + item;
    if (p.nota) texto += ', ' + (porPeso ? p.nota : concordar(p.nota, p.cant > 1, q > 1));
    return texto;
  }

  function sectorDe(item) {
    if (['puré de tomate', 'harina de garbanzos', 'pasta de maní', 'coco rallado', 'pasas de uva'].some(function (k) { return item.indexOf(k) >= 0; })) return 'Almacén';
    for (var i = 0; i < SECTORES.length; i++) {
      if (SECTORES[i][1].some(function (k) { return item.indexOf(k) >= 0; })) return SECTORES[i][0];
    }
    return 'Almacén';
  }

  // Suma la lista de compras. entradas: [{ing: 'línea de la receta', mult: número}].
  // personas: para no pedir un atado de perejil por plato (un atado rinde para varios).
  function lista(entradas, personas) {
    var topeHierbas = Math.max(2, Math.ceil((personas || 2) / 2));
    var acum = {}, despensa = {}, tazas = {};
    entradas.forEach(function (e) {
      var p = leer(e.ing);
      if (p.cant === null) { p.item.split(' y ').forEach(function (x) { despensa[x.trim()] = 1; }); return; }
      var q = p.cant * e.mult, unidad = p.unidad, item = p.item;
      if (p.base) {
        var b = BASES[item];
        if (!b) return; // el generador no usa platos con otras bases
        if (b.gTaza) { tazas[item] = (tazas[item] || 0) + q; q = q * b.gTaza; unidad = 'g'; }
        else { tazas[item] = (tazas[item] || 0) + q; unidad = null; }
        item = b.crudo;
      }
      if (DESPENSA[item]) { despensa[item] = 1; return; }
      if (unidad === 'kg') { q *= 1000; unidad = 'g'; }
      if (unidad === 'l') { q *= 1000; unidad = 'ml'; }
      if (unidad === 'cda' || unidad === 'cdta') {
        var g = CUCHARA_G[item];
        if (!g) { despensa[item] = 1; return; }
        q = q * g * (unidad === 'cdta' ? 0.4 : 1); unidad = item === 'leche' ? 'ml' : 'g';
      }
      if (UNIDAD_G[item]) {
        if (PREFIERE_UNIDAD[item] && unidad === 'g') { q = q / UNIDAD_G[item]; unidad = null; }
        if (!PREFIERE_UNIDAD[item] && !unidad) { q = q * UNIDAD_G[item]; unidad = 'g'; }
      }
      var clave = item + '|' + (unidad || 'u');
      if (!acum[clave]) acum[clave] = { item: item, unidad: unidad, q: 0 };
      acum[clave].q += q;
    });
    var porSector = {};
    Object.keys(acum).forEach(function (k) {
      var item = acum[k].item, unidad = acum[k].unidad, q = +acum[k].q.toFixed(3), texto, c;
      if (unidad === 'g') { q = Math.ceil(q / 50) * 50; texto = q >= 1000 ? num(q / 1000) + ' kg de ' + item : q + ' g de ' + item; }
      else if (unidad === 'ml') { q = Math.ceil(q / 50) * 50; texto = q >= 1000 ? num(q / 1000) + ' l de ' + item : q + ' ml de ' + item; }
      else if (unidad === 'diente') { c = Math.ceil(q / 10); texto = c + (c > 1 ? ' cabezas' : ' cabeza') + ' de ajo'; }
      else if (unidad === 'rama') texto = '1 atado de apio';
      else if (unidad === 'atado' && ['perejil', 'albahaca', 'menta'].indexOf(item) >= 0) { c = Math.min(topeHierbas, Math.ceil(q)); texto = c + (c > 1 ? ' atados' : ' atado') + ' de ' + item; }
      else if (unidad) { q = Math.ceil(q); texto = q + ' ' + (q > 1 ? (UNIDAD_PL[unidad] || unidad) : unidad) + ' de ' + item; }
      else { q = Math.ceil(q); texto = q + ' ' + (q > 1 ? plural(item) : item); }
      var s = sectorDe(item);
      (porSector[s] = porSector[s] || []).push({ item: item, texto: mayus(texto) });
    });
    var sectores = [];
    SECTORES.forEach(function (s) {
      if (!porSector[s[0]]) return;
      porSector[s[0]].sort(function (a, b) { return a.item.localeCompare(b.item, 'es'); });
      sectores.push([s[0], porSector[s[0]].map(function (x) { return x.texto; })]);
    });
    var antes = [];
    Object.keys(BASES).forEach(function (cocido) {
      if (!tazas[cocido]) return;
      var b = BASES[cocido], t = tazas[cocido];
      antes.push({ base: b.base, cocido: cocido, crudo: b.crudo, tazas: t, gramos: b.gTaza ? Math.ceil(t * b.gTaza / 50) * 50 : null, unidades: b.gTaza ? null : Math.ceil(t) });
    });
    return {
      sectores: sectores,
      despensa: Object.keys(despensa).sort(function (a, b) { return a.localeCompare(b, 'es'); }).map(mayus),
      antes: antes
    };
  }

  // Qué decir al lado de cada cosa que se deja cocida. a: un renglón de lista().antes; tip: el dato de la receta base.
  function notaBase(a, tip) {
    if (!a.gramos) return tip;
    var t = 'Los pasos son los de la receta entera del libro: cociná solo los ' + a.gramos + ' g y ajustá el agua en proporción. ';
    if (a.base === 'b07' || a.base === 'b13') {
      // el libro dice que 3 latas reemplazan la receta entera (unas 6 tazas): cada lata, unas 2 tazas
      var latas = Math.ceil(a.tazas / 2 - 0.01), que = a.base === 'b07' ? 'garbanzos' : 'porotos';
      return t + 'Si no llegaste a remojar, ' + latas + (latas > 1 ? ' latas' : ' lata') + ' de ' + que + ', escurridos y enjuagados, ' + (latas > 1 ? 'reemplazan' : 'reemplaza') + ' esta cantidad.';
    }
    return t + tip;
  }

  // Números al azar con semilla, para poder repetir un menú.
  function azar(semilla) {
    var a = semilla >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function mezclar(lista0, rnd) {
    var a = lista0.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function crear(datos) {
    var porId = {};
    datos.recetas.forEach(function (r) { porId[r.id] = r; });
    var comidas = datos.recetas.filter(function (r) { return r.c === 'plato' || r.c === 'verano'; });
    var desayunos = datos.recetas.filter(function (r) { return r.c === 'desayuno'; });
    var meriendas = datos.recetas.filter(function (r) { return r.c === 'merienda'; });

    function sirve(r, o, momento) {
      if (o.veg && !r.v) return false;
      if (o.rapido && r.t > 20) return false;
      if (momento === 'almuerzo' && r.t > 25) return false;
      return true;
    }

    // Elige un plato para un momento: sin repetir, y que no sea del mismo tipo que los de «evitar».
    function elegir(orden, usados, o, momento, evitar, cuenta) {
      var pasadas = [
        function (r) { return !usados[r.id] && sirve(r, o, momento) && evitar.indexOf(r.k) < 0; },
        function (r) { return !usados[r.id] && sirve(r, o, momento); },
        function (r) { return !usados[r.id] && sirve(r, o, 'cena'); },
        function (r) { return sirve(r, o, momento) && evitar.indexOf(r.k) < 0; },
        function (r) { return sirve(r, o, 'cena'); }
      ];
      for (var i = 0; i < pasadas.length; i++) {
        var hallados = orden.filter(pasadas[i]);
        // entre los que sirven, primero el tipo que menos salió (pollo, carne, pescado, legumbre, huevo, verdura)
        if (cuenta) hallados.sort(function (a, b) { return (cuenta[a.k] || 0) - (cuenta[b.k] || 0); });
        if (hallados.length) return hallados[0];
      }
      return orden[0];
    }

    // o: {dias, personas, comidas: 'ac' | 'c' | 'todo', veg, rapido}
    function armar(o, semilla) {
      var rnd = azar(semilla), orden = mezclar(comidas, rnd), usados = {}, dias = [], anterior = '', cuenta = {};
      var d = mezclar(desayunos, rnd), m = mezclar(meriendas, rnd)[0];
      for (var i = 0; i < o.dias; i++) {
        var dia = { nombre: DIAS[i], platos: [] };
        var cena = elegir(orden, usados, o, 'cena', [anterior], cuenta);
        usados[cena.id] = 1; cuenta[cena.k] = (cuenta[cena.k] || 0) + 1;
        if (o.comidas === 'todo') {
          var des = d[i < 3 ? 0 : i < 5 ? 1 : 2];
          dia.platos.push({ momento: 'Desayuno', id: des.id });
        }
        if (o.comidas !== 'c') {
          var alm = elegir(orden, usados, o, 'almuerzo', [cena.k], cuenta);
          usados[alm.id] = 1; cuenta[alm.k] = (cuenta[alm.k] || 0) + 1;
          dia.platos.push({ momento: 'Almuerzo', id: alm.id });
        }
        if (o.comidas === 'todo') {
          dia.platos.push(i % 2 === 0 ? { momento: 'Merienda', id: m.id } : { momento: 'Merienda', fruta: true });
        }
        dia.platos.push({ momento: 'Cena', id: cena.id });
        anterior = cena.k;
        dias.push(dia);
      }
      return dias;
    }

    // Otro plato para ese lugar del menú, distinto de todos los que ya están.
    function cambiar(dias, iDia, iPlato, o, rnd) {
      var actual = dias[iDia].platos[iPlato], usados = {};
      dias.forEach(function (dd) { dd.platos.forEach(function (p) { if (p.id) usados[p.id] = 1; }); });
      var grupo = actual.momento === 'Desayuno' ? desayunos : actual.momento === 'Merienda' ? meriendas : comidas;
      var orden = mezclar(grupo, rnd), nuevo;
      if (grupo === comidas) {
        var evitar = dias[iDia].platos.filter(function (p, j) { return j !== iPlato && p.id && porId[p.id].k; }).map(function (p) { return porId[p.id].k; });
        nuevo = elegir(orden, usados, o, actual.momento === 'Almuerzo' ? 'almuerzo' : 'cena', evitar);
      } else {
        nuevo = orden.filter(function (r) { return r.id !== actual.id; })[0];
      }
      if (!nuevo || nuevo.id === actual.id) return false;
      if (actual.momento === 'Desayuno' || actual.momento === 'Merienda') {
        // el desayuno y la merienda se repiten en la semana: se cambian todos los iguales
        dias.forEach(function (dd) { dd.platos.forEach(function (p) { if (p.id === actual.id && p.momento === actual.momento) p.id = nuevo.id; }); });
      } else actual.id = nuevo.id;
      return true;
    }

    // Cuántas veces la receta hay que cocinar cada plato, para N personas.
    function cocinar(dias, personas) {
      var veces = {}, orden = [], frutas = 0, extras = [];
      dias.forEach(function (dd) {
        dd.platos.forEach(function (p) {
          if (p.fruta) { frutas++; return; }
          if (!veces[p.id]) { veces[p.id] = 0; orden.push(p.id); }
          veces[p.id] += personas; // porciones que hacen falta
        });
      });
      var entradas = [], porciones = {};
      orden.forEach(function (id) {
        var r = porId[id], mult = veces[id] / r.p;
        if (r.c === 'merienda') mult = Math.ceil(veces[id] / r.p); // budines y galletitas: la receta entera
        porciones[id] = { mult: mult, hacenFalta: veces[id], salen: Math.round(mult * r.p) };
        r.ing.forEach(function (l) { entradas.push({ ing: l, mult: mult }); });
      });
      if (frutas) {
        // «Fruta y un puñado de maní»: una fruta y unos 30 g de maní por persona.
        entradas.push({ ing: (frutas * personas) + ' fruta de estación', mult: 1 });
        entradas.push({ ing: (frutas * personas * 30) + ' g maní sin sal', mult: 1 });
      }
      return { entradas: entradas, porciones: porciones };
    }

    return { porId: porId, comidas: comidas, armar: armar, cambiar: cambiar, cocinar: cocinar };
  }

  var api = { crear: crear, lista: lista, notaBase: notaBase, mostrar: mostrar, leer: leer, azar: azar, DIAS: DIAS, mayus: mayus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.L28Menu = api;
})(typeof window !== 'undefined' ? window : this);
