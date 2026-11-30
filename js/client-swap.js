/* Rejilla de clientes con cambio de logos (ref. instrument.com): cada pocos
   cientos de ms una celda al azar desliza su logo hacia arriba y entra otro
   desde abajo, tomado del resto del grupo (nunca repetido en pantalla). */
(function () {
  var list = document.querySelector('[data-client-swap]');
  if (!list) return;
  var logos = Array.prototype.map.call(list.querySelectorAll('img'), function (i) {
    return { src: i.getAttribute('src'), f: i.style.getPropertyValue('--f') || '1', alt: i.alt };
  });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cells = [], shown = [], pool = [], timer = null, last = -1, busy = {};

  function cols() { return parseInt(getComputedStyle(list).getPropertyValue('--cols'), 10) || 4; }
  function make(l) {
    var im = document.createElement('img');
    im.src = l.src; im.alt = l.alt; im.style.setProperty('--f', l.f);
    return im;
  }
  function build() {
    var n = Math.min(cols(), logos.length);
    list.innerHTML = ''; cells = []; shown = []; busy = {};
    var order = logos.slice();
    pool = order.splice(n);
    order.forEach(function (l, i) {
      var c = document.createElement('li');
      c.className = 'client-swap__cell';
      c.appendChild(make(l));
      list.appendChild(c); cells.push(c); shown.push(l);
    });
    list.classList.add('is-ready');
  }
  var STAGGER = 130, DUR = 700, EVERY = 2100;
  function swapCell(i) {
    var cell = cells[i], old = cell.querySelector('img');
    var next = pool.shift(); pool.push(shown[i]); shown[i] = next;
    var inc = make(next); inc.style.opacity = '0'; cell.appendChild(inc);
    var h = cell.clientHeight * 0.5, ease = 'cubic-bezier(.65,0,.35,1)', o = { duration: DUR, easing: ease, fill: 'forwards', delay: i * STAGGER };
    old.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-' + h + 'px)', opacity: 0 }], o);
    inc.animate([{ transform: 'translateY(' + h + 'px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], o)
      .onfinish = function () { old.remove(); inc.style.opacity = ''; };
  }
  /* toda la fila cambia a la vez, con un pequeño retardo entre un logo y el siguiente */
  function swap() {
    if (pool.length < cells.length) return;
    for (var i = 0; i < cells.length; i++) swapCell(i);
  }
  function start() { if (!timer && !reduce) timer = setInterval(swap, EVERY); }
  function stop() { clearInterval(timer); timer = null; }

  build();
  var rb = cols();
  window.addEventListener('resize', function () {
    if (cols() !== rb) { rb = cols(); build(); }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(list);
  } else start();
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
})();
