/* Menú semanal casero: la pantalla del generador. Todo queda en la memoria de la pestaña:
   no usa cookies, no guarda en el teléfono y no envía nada a ningún servidor. */
(function () {
  'use strict';
  var M = window.L28Menu, D = window.L28_DATOS;
  if (!M || !D) return;
  var motor = M.crear(D);
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var TIENDA = 'https://liviana28.impultienda.ar/?utm_source=menu-semanal&utm_medium=organico';
  var SITIO = (document.querySelector('link[rel=canonical]') || {}).href || location.href.split('#')[0];
  var estado = null; // {o, dias}
  var rnd = M.azar(Date.now() % 2147483647);

  function tiempo(m) { return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }
  function gente(n) { return n === 1 ? '1 persona' : n + ' personas'; }

  function opciones() {
    var dias = +document.querySelector('input[name=dias]:checked').value;
    var personas = Math.min(10, Math.max(1, parseInt($('personas').value, 10) || 2));
    $('personas').value = personas;
    return {
      dias: dias, personas: personas,
      comidas: document.querySelector('input[name=comidas]:checked').value,
      veg: $('veg').checked, rapido: $('rapido').checked
    };
  }

  function pintarMenu() {
    var o = estado.o, plan = motor.cocinar(estado.dias, o.personas), h = '';
    estado.dias.forEach(function (d, i) {
      h += '<section class="dia"><h3>' + d.nombre + '</h3>';
      d.platos.forEach(function (p, j) {
        h += '<div class="plato"><span class="mom">' + p.momento + '</span>';
        if (p.fruta) { h += '<strong>Fruta y un puñado de maní</strong></div>'; return; }
        var r = motor.porId[p.id], q = plan.porciones[p.id];
        var mult = r.c === 'merienda' ? q.mult : o.personas / r.p;
        var chips = [tiempo(r.t)];
        if (r.v) chips.push('Vegetariana');
        if (r.f) chips.push('Va al freezer');
        h += '<strong>' + esc(r.n) + (r.c === 'merienda' ? ' y una infusión' : '') + '</strong>';
        h += '<span class="meta">' + chips.join(' · ') + '</span>';
        var nota = '';
        if (r.c === 'merienda') nota = 'Se hace una vez para toda la semana: ' + (q.mult > 1 ? q.mult + ' recetas, ' : 'la receta entera, ') + q.salen + ' porciones. Usás ' + q.hacenFalta + (q.salen > q.hacenFalta ? '; el resto ' + (r.f ? 'va al freezer.' : 'queda para otro día.') : '.');
        else if (r.c === 'desayuno') nota = 'Cantidades para un desayuno de ' + gente(o.personas) + '.';
        else if (r.p !== o.personas) nota = 'La receta del libro es para ' + r.p + '. Acá va ajustada a ' + gente(o.personas) + '.';
        h += '<details><summary>Ingredientes' + (r.c === 'merienda' ? '' : ' para ' + o.personas) + '</summary><ul>' +
          r.ing.map(function (l) { return '<li>' + esc(M.mostrar(l, mult)) + '</li>'; }).join('') + '</ul>' +
          (nota ? '<p class="chico">' + nota + '</p>' : '') + '</details>';
        h += '<button type="button" class="cambiar" data-d="' + i + '" data-p="' + j + '" aria-label="Cambiar ' + esc(r.n) + ' por otro plato">Cambiar</button></div>';
      });
      h += '</section>';
    });
    $('menu').innerHTML = h;

    var L = M.lista(plan.entradas, o.personas);
    estado.lista = L;
    // lo que conviene dejar cocido
    var a = '';
    if (L.antes.length) {
      a = '<h2>Para dejar cocido antes</h2><p>Algunos platos usan arroz, legumbres o huevos ya cocidos. Hacelos una vez y te sirven para toda la semana.</p>';
      L.antes.forEach(function (x) {
        var b = D.bases[x.base];
        var cuanto = x.gramos ? x.gramos + ' g de ' + x.crudo : x.unidades + (x.unidades > 1 ? ' huevos' : ' huevo');
        a += '<details class="antes"><summary><strong>' + esc(b.n) + ':</strong> ' + esc(cuanto) + '</summary><ol>' +
          b.pasos.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
          '<p class="chico">' + esc(M.notaBase(x, b.tip)) + '</p></details>';
      });
    }
    $('antes').innerHTML = a;
    // lista de compras
    var l = '', n = 0;
    L.sectores.forEach(function (s) {
      l += '<h3>' + s[0] + '</h3><ul class="compras">' + s[1].map(function (x) { n++; return '<li><label><input type="checkbox"> <span>' + esc(x) + '</span></label></li>'; }).join('') + '</ul>';
    });
    l += '<h3>De la despensa</h3><p class="chico">Fijate si te falta algo: ' + esc(L.despensa.join(' · ')) + '.</p>';
    $('lista').innerHTML = l;
    var comidas = { ac: 'almuerzo y cena', c: 'cenas', todo: 'las 4 comidas' }[o.comidas];
    $('titulo-menu').textContent = 'Tu menú de ' + (o.dias === 1 ? '1 día' : o.dias + ' días') + ' para ' + gente(o.personas);
    $('sub-menu').textContent = 'Con ' + comidas + (o.veg ? ', vegetariano' : '') + (o.rapido ? ', platos de 20 minutos o menos' : '') + '. Si un plato no te convence, tocá «Cambiar».';
    $('sub-lista').textContent = n + ' cosas para comprar, ya sumadas para ' + gente(o.personas) + ' y ordenadas por sector. Tildá lo que ya tenés.';
  }

  function armar() {
    var o = opciones();
    estado = { o: o, dias: motor.armar(o, Math.floor(rnd() * 2147483647)) };
    pintarMenu();
    $('resultado').classList.remove('oculto');
    $('titulo-menu').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function textoMenu() {
    var t = 'MENÚ · ' + estado.o.dias + (estado.o.dias === 1 ? ' día' : ' días') + ' para ' + gente(estado.o.personas) + '\n';
    estado.dias.forEach(function (d) {
      t += '\n' + d.nombre.toUpperCase() + '\n';
      d.platos.forEach(function (p) { t += p.momento + ': ' + (p.fruta ? 'Fruta y un puñado de maní' : motor.porId[p.id].n) + '\n'; });
    });
    return t;
  }
  function textoLista() {
    var L = estado.lista, t = 'LISTA DE COMPRAS · ' + estado.o.dias + (estado.o.dias === 1 ? ' día' : ' días') + ' para ' + gente(estado.o.personas) + '\n';
    L.sectores.forEach(function (s) { t += '\n' + s[0].toUpperCase() + '\n' + s[1].map(function (x) { return '- ' + x; }).join('\n') + '\n'; });
    t += '\nDE LA DESPENSA (fijate si te falta): ' + L.despensa.join(', ') + '\n';
    return t;
  }
  var FIRMA = '\nArmado gratis en ' + SITIO;

  function copiar(texto, aviso) {
    function listo() { aviso.textContent = '¡Copiado!'; setTimeout(function () { aviso.textContent = ''; }, 2500); }
    function aMano() {
      var ta = document.createElement('textarea');
      ta.value = texto; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); listo(); } catch (e) { aviso.textContent = 'No se pudo copiar: seleccioná el texto a mano.'; }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(listo, aMano); else aMano();
  }

  $('armar').addEventListener('click', armar);
  $('otro').addEventListener('click', armar);
  $('mas').addEventListener('click', function () { $('personas').value = Math.min(10, (parseInt($('personas').value, 10) || 2) + 1); });
  $('menos').addEventListener('click', function () { $('personas').value = Math.max(1, (parseInt($('personas').value, 10) || 2) - 1); });
  $('menu').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.cambiar') : null;
    if (!b) return;
    if (motor.cambiar(estado.dias, +b.getAttribute('data-d'), +b.getAttribute('data-p'), estado.o, rnd)) pintarMenu();
  });
  $('copiar-lista').addEventListener('click', function () { copiar(textoLista() + FIRMA, $('copiado')); });
  $('copiar-todo').addEventListener('click', function () { copiar(textoMenu() + '\n' + textoLista() + FIRMA, $('copiado')); });
  $('wa-lista').addEventListener('click', function () { window.open('https://wa.me/?text=' + encodeURIComponent(textoLista() + FIRMA), '_blank', 'noopener'); });
  $('imprimir').addEventListener('click', function () {
    var abiertos = document.querySelectorAll('#menu details');
    for (var i = 0; i < abiertos.length; i++) abiertos[i].open = true;
    window.print();
  });
  var compartir = document.querySelectorAll('.compartir');
  for (var i = 0; i < compartir.length; i++) compartir[i].addEventListener('click', function () {
    window.open('https://wa.me/?text=' + encodeURIComponent('Te paso esto que arma el menú de la semana con la lista de compras ya sumada, gratis: ' + SITIO), '_blank', 'noopener');
  });
  var tienda = document.querySelectorAll('a[data-tienda]');
  for (var k = 0; k < tienda.length; k++) tienda[k].href = TIENDA + '&utm_campaign=' + tienda[k].getAttribute('data-tienda');
})();
