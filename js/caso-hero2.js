/* =========================================================================
   Hero 2 — la imagen principal sale del hueco de la columna derecha y, con
   el scroll, sube por encima del titular y la entradilla hasta ocupar la
   pantalla completa. El hero está fijado (sticky) durante el recorrido.

   Ajustes:
     HOLD  → parte final del recorrido con la imagen ya a pantalla completa
     --hero2-run (css) → cuánto scroll dura la animación
   ========================================================================= */
(() => {
  const hero = document.querySelector('[data-hero2]');
  if (!hero) return;
  const pin = hero.querySelector('.case-hero2__pin');
  const slot = hero.querySelector('.case-hero2__slot');
  const media = hero.querySelector('.case-hero2__media');
  const content = hero.querySelector('.case-hero2__content');
  const facts = hero.querySelector('.case-hero2__facts');
  const img = media.querySelector('img, video');

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('reduce-hero2');
    return;
  }

  const HOLD = 0;   // 0 → el scroll se libera justo cuando la imagen toca el margen izquierdo
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // inOutCubic
  const props = ['left', 'top', 'width', 'height'];

  let from = null;   // rect del hueco relativo al pin (se mide con el pin quieto)
  const measure = () => {
    const pr = pin.getBoundingClientRect();
    const sr = slot.getBoundingClientRect();
    from = { left: sr.left - pr.left, top: sr.top - pr.top, width: sr.width, height: sr.height };
  };

  const update = () => {
    const live = innerWidth >= 810;
    hero.classList.toggle('is-live', live);
    if (!live) {
      props.forEach(p => media.style.removeProperty(p));
      img.style.removeProperty('scale');
      content.style.removeProperty('transform');
      if (facts) { facts.style.removeProperty('transform'); facts.style.removeProperty('opacity'); }
      hero.dataset.theme = 'light';
      return;
    }
    if (!from) { content.style.transform = 'none'; measure(); }

    // La ficha va fijada al pie de la pantalla: nunca entra en la zona del observer de
    // [data-reveal] (core.js, -10% abajo) y se quedaba invisible. Se muestra ya
    if (facts) facts.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => el.classList.add('is-in'));

    const run = hero.offsetHeight - innerHeight;
    const scrolled = clamp(-hero.getBoundingClientRect().top, 0, run);
    const p = ease(clamp(scrolled / run / (1 - HOLD), 0, 1));

    // El contenido sube con el scroll (compensa el sticky del pin)
    content.style.transform = `translate3d(0, ${(-scrolled).toFixed(1)}px, 0)`;

    // La imagen es independiente del contenido: no hace scroll, se queda en su
    // posición de partida (el hueco) y crece desde ahí hasta el alto de pantalla
    // completo, respetando el margen de la imagen (--hero2-edge, el del 04)
    const pad = parseFloat(getComputedStyle(pin).getPropertyValue('--hero2-edge')) || 0;
    const to = { left: pad, top: 0, width: pin.clientWidth - 2 * pad, height: pin.clientHeight };
    props.forEach(k => { media.style[k] = lerp(from[k], to[k], p).toFixed(1) + 'px'; });
    img.style.scale = (1.12 - 0.12 * p).toFixed(4);

    // Ficha (filtros): sticky, no reacciona al scroll (anula el desplazamiento del
    // contenido). Cuando el borde izquierdo de la imagen empieza a pisarla, se
    // desvanece; a opacidad 0 cuando la imagen llega a su borde izquierdo
    if (facts) {
      facts.style.transform = `translate3d(0, ${scrolled.toFixed(1)}px, 0)`;
      // Caja real del texto (las columnas), no la del contenedor a todo el ancho
      const cols = [...facts.querySelectorAll('.case-facts__col')].map(c => c.getBoundingClientRect());
      const fl = Math.min(...cols.map(r => r.left)), fRight = Math.max(...cols.map(r => r.right));
      const ml = parseFloat(media.style.left) + pin.getBoundingClientRect().left;
      const t = clamp((fRight - ml) / Math.max(1, fRight - fl), 0, 1);
      facts.style.opacity = (1 - t).toFixed(3);
      facts.style.pointerEvents = t > 0.5 ? 'none' : '';
    }

    // Nav en blanco solo mientras la imagen cubre su franja (misma línea que js/caso.js)
    const nav = document.querySelector('[data-nav]');
    const navLine = (nav ? parseFloat(getComputedStyle(nav).paddingTop) : 0) + 23;
    const mr = media.getBoundingClientRect();
    const logo = nav && nav.querySelector('.nav__logo');
    const logoX = logo ? logo.getBoundingClientRect().left + 4 : 0;
    hero.dataset.theme = mr.top <= navLine && mr.bottom > navLine && mr.left <= logoX ? 'dark' : 'light';
  };

  // Solo se recalcula cuando algo cambia (scroll, tamaño, fuente o carga): sin esto, el
  // bucle forzaba layout en cada frame aunque la página estuviera quieta
  let dirty = true;
  const remeasure = () => { from = null; dirty = true; };
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  addEventListener('pageshow', remeasure);
  document.fonts && document.fonts.ready.then(remeasure);   // el titular cambia de alto al cargar la fuente
  const tick = () => { if (dirty) { dirty = false; update(); } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();
