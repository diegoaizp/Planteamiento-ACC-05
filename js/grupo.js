/* =========================================================================
   ACC — Grupo ACC (grupo-acc.html)
   Va después de core.js y caso.js (Lenis, nav, menú, franja, reveal, cifras).
   Aquí solo:
   1. Palabra subrayada de la intro («valor»): fotos del estudio que se
      suceden + tinte de página, el mismo gesto que Nosotros.
   2. Nuestras marcas: bandas a sangre que se apilan al bajar (cada una se fija
      arriba y la siguiente la tapa cuando ya se ha leído).
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  // Solo quita el tinte si lo ha puesto esta palabra (caso.js también tiñe)
  let ours = false;
  const setTint = (bg) => {
    if (bg) { root.style.setProperty('--page-tint', bg); ours = true; }
    else if (ours) { root.style.removeProperty('--page-tint'); ours = false; }
  };

  document.querySelectorAll('[data-gif]').forEach((word) => {
    const imgs = [...word.querySelectorAll('img')];
    let j = 0, timer = null;
    const start = () => {
      setTint(word.dataset.bg);
      if (timer || reduced || imgs.length < 2) return;
      timer = setInterval(() => {
        imgs[j].classList.remove('is-active');
        j = (j + 1) % imgs.length;
        imgs[j].classList.add('is-active');
      }, 280);
    };
    const stop = () => { clearInterval(timer); timer = null; setTint(null); };
    word.addEventListener('mouseenter', start);
    word.addEventListener('mouseleave', stop);
    word.addEventListener('focus', start);
    word.addEventListener('blur', () => { stop(); word.classList.remove('is-on'); });
    if (!canHover) {
      word.addEventListener('click', () => {
        const on = !word.classList.contains('is-on');
        word.classList.toggle('is-on', on);
        on ? start() : stop();
      });
    }
  });

  /* ---- 2. Nuestras marcas: bandas que se apilan ----------------------
     Con .is-stack (≥810px, sin movimiento reducido) las bandas siguen en el
     flujo normal, una debajo de otra, y cada una se queda fija (como sticky)
     al llegar a su hueco: bajo la nav y bajo las franjas de las anteriores
     (S[i] = navEnd + i·paso). La siguiente sube a la velocidad del scroll y
     la tapa solo cuando ya se ha leído entera.
     El paso se ajusta para que cada banda quepa entera en pantalla bajo las
     franjas; si una banda es más alta que el hueco, se fija cuando su borde
     inferior llega al pie de la pantalla.
     Cuando la última llega a su hueco, todo el bloque plegado sigue subiendo
     con la página (no se queda fijo).
       y[i] = max(natural[i], S[i] − exceso)
       exceso = cuánto ha pasado la última de su hueco (≥ 0) */
  const svc = document.querySelector('[data-grp-svc]');
  if (svc) {
    const items = [...svc.querySelectorAll('.grp-svc__item')];
    const n = items.length;
    const desk = matchMedia('(min-width: 810px)');
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const GAP = 16;   // aire mínimo entre la banda fija y el pie de la pantalla
    let on = false, U = [], H = [], S = [], last = [];

    const update = () => {
      if (!on) return;
      const base = svc.getBoundingClientRect().top;   // la lista no se mueve; solo sus bandas
      const excess = Math.max(0, S[n - 1] - (base + U[n - 1]));
      const end = base + U[n - 1] + H[n - 1];          // pie de la lista: ninguna banda asoma por debajo
      items.forEach((it, i) => {
        const nat = base + U[i];
        const T = Math.max(0, Math.min(S[i] - excess, end - H[i]) - nat);
        const t = Math.round(T * 10) / 10;
        if (t !== last[i]) { last[i] = t; it.style.transform = t ? `translate3d(0, ${t}px, 0)` : ''; }
      });
    };

    const measure = () => {
      items.forEach((it) => { it.style.transform = ''; });
      last = items.map(() => null);
      on = desk.matches && !reduced && n > 1;
      svc.classList.toggle('is-stack', on);
      if (!on) return;
      const nav = document.querySelector('[data-nav]');
      const navEnd = nav ? clamp(nav.getBoundingClientRect().bottom, 0, 160) : 0;
      const vh = innerHeight;
      H = items.map((it) => it.offsetHeight);
      const head = items[0].querySelector('.grp-svc__head');
      const strip = head.offsetTop + head.offsetHeight + parseFloat(getComputedStyle(items[0]).paddingTop);
      const room = vh - GAP - navEnd - Math.max(...H);   // sitio para las franjas
      const step = clamp(room / (n - 1), 0, strip);
      U = items.map((it) => it.offsetTop);
      S = items.map((it, i) => Math.min(navEnd + i * step, vh - GAP - H[i]));
      update();
    };

    // Re-medir si cambia el alto de alguna banda (fuentes, imágenes, ancho) o la ventana
    let queued = 0;
    const remeasure = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; measure(); }); };
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(remeasure);
      items.forEach((it) => ro.observe(it));
    }
    addEventListener('resize', remeasure);
    desk.addEventListener('change', remeasure);

    const core = window.accCore;
    if (core && core.onTick) core.onTick(update);
    else addEventListener('scroll', update, { passive: true });
    measure();
  }
})();
