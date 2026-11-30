/* =========================================================================
   ACC — Fusión de contornos bajo el puntero en un titular
   El mismo efecto que la frase del hero de la home (js/hero-parker.js · 3):
   las letras engordan y se funden dentro de un círculo que sigue al ratón
   con algo de inercia. Uso: atributo data-title-fusion en el titular.
   · El filtro SVG se crea aquí (uno por titular).
   · El radio del círculo es proporcional al cuerpo del titular, con la misma
     relación que en el hero (radio ≈ 0,72 × font-size).
   · Los titulares .page-head llevan pointer-events: none (para no tapar lo que
     pasa por debajo), así que el puntero se detecta por geometría.
   · Solo ratón / lápiz; en táctil no hace nada.
   ========================================================================= */
(() => {
  'use strict';

  const titles = [...document.querySelectorAll('[data-title-fusion]')];
  if (!titles.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const core = window.accCore || null;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const NS = 'http://www.w3.org/2000/svg';

  // Mismos valores que el hero
  const RADIUS_PER_EM = .72;    // radio del círculo / font-size
  const STRENGTH = .48;         // (antes .68) cuánto engordan las letras (máx. ~0,9)

  // Mancha radial (la misma imagen que #phero-fusion en index.html)
  const SPOT = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%202%202%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22r%22%3E%3Cstop%20stop-color%3D%22white%22%2F%3E%3Cstop%20offset%3D%22.25%22%20stop-color%3D%22white%22%20stop-opacity%3D%22.5625%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22white%22%20stop-opacity%3D%22.25%22%2F%3E%3Cstop%20offset%3D%22.75%22%20stop-color%3D%22white%22%20stop-opacity%3D%22.0625%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22white%22%20stop-opacity%3D%220%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%222%22%20height%3D%222%22%20fill%3D%22url%28%23r%29%22%2F%3E%3C%2Fsvg%3E';

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  const defs = document.createElementNS(NS, 'defs');
  svg.appendChild(defs);
  document.body.appendChild(svg);

  const items = titles.map((title, i) => {
    const id = `title-fusion-${i}`;
    defs.insertAdjacentHTML('beforeend', `
      <filter xmlns="${NS}" id="${id}" x="-15%" y="-40%" width="130%" height="180%" color-interpolation-filters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="2"/>
        <feGaussianBlur stdDeviation="2" result="rounded"/>
        <feImage x="0" y="0" width="1" height="1" result="spot" href="${SPOT}" data-spot/>
        <feComponentTransfer in="spot" result="influence"><feFuncA type="linear" slope="1.15879"/></feComponentTransfer>
        <feComposite in="rounded" in2="influence" operator="arithmetic" k2="1" k3="0" k4="-1" data-mix/>
        <feComponentTransfer result="shaped"><feFuncA type="linear" slope="12" intercept="0"/></feComponentTransfer>
        <feFlood flood-color="#1b1b1c"/><feComposite in2="shaped" operator="in"/>
        <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>`);
    const filter = defs.lastElementChild;

    // El filtro va en un span interior (como .phero__shift), no en el h1 sticky
    const shift = document.createElement('span');
    shift.className = 'title-fusion__shift';
    while (title.firstChild) shift.appendChild(title.firstChild);
    title.appendChild(shift);

    return {
      title, shift, filter: `url(#${id})`,
      spot: filter.querySelector('[data-spot]'),
      mix: filter.querySelector('[data-mix]'),
      hover: null, engagement: 0, x: 0, y: 0,
      pos: { x: NaN, y: NaN, r: 0 },
    };
  });

  // Puntero por geometría (el titular no recibe eventos)
  let pointer = null;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') { pointer = null; return; }
    pointer = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  const release = () => { pointer = null; };
  document.addEventListener('pointerleave', release);
  addEventListener('blur', release);

  // «Opciones» del pie → html[data-fusion="off"]: sin fusión/desenfoque bajo el puntero
  const fusionOff = () => document.documentElement.getAttribute('data-fusion') === 'off';

  const tick = dt => {
    dt = dt || 1 / 60;
    const off = fusionOff();
    for (const it of items) {
      const box = it.shift.getBoundingClientRect();
      const inside = !off && !!pointer &&
        pointer.x >= box.left && pointer.x <= box.right &&
        pointer.y >= box.top && pointer.y <= box.bottom;

      if (inside) {
        if (!it.engagement) { it.x = pointer.x - box.left; it.y = pointer.y - box.top; }
        const step = reduced ? 1 : 1 - Math.exp(-dt / .109);
        it.x += (pointer.x - box.left - it.x) * step;
        it.y += (pointer.y - box.top - it.y) * step;
        const r = parseFloat(getComputedStyle(it.title).fontSize) * RADIUS_PER_EM;
        // Solo se toca el filtro si la mancha se mueve (cada cambio lo recalcula entero)
        if (Math.abs(it.x - it.pos.x) > .1 || Math.abs(it.y - it.pos.y) > .1 || r !== it.pos.r) {
          it.pos.x = it.x; it.pos.y = it.y; it.pos.r = r;
          it.spot.setAttribute('width', 2 * r);
          it.spot.setAttribute('height', 2 * r);
          it.spot.setAttribute('x', (it.x - r).toFixed(1));
          it.spot.setAttribute('y', (it.y - r).toFixed(1));
        }
      }
      if (inside || it.engagement > 0) {
        it.engagement = reduced ? Number(inside) :
          clamp(it.engagement + (inside ? dt / .12 : -dt / .32), 0, 1);
        const eased = it.engagement * it.engagement * (3 - 2 * it.engagement);
        it.mix.setAttribute('k3', (STRENGTH * eased).toFixed(4));
        it.shift.style.filter = it.engagement > 0 ? it.filter : '';
      }
    }
  };

  if (core && core.onTick) core.onTick(tick);
  else {
    let last = performance.now();
    const loop = now => { tick(Math.min(.05, (now - last) / 1000)); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
