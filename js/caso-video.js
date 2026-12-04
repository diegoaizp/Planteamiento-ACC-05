/* =========================================================================
   ACC — Vídeos de la ficha de caso (euskadiko-orkestra-arriaga.html)

   - video[data-autoplay]   → autoplay en silencio. Si hay varios en pantalla,
                              solo se reproduce el más centrado.
   - video[data-hover-play] → (escenas) en hover se reproducen en silencio;
                              al empezar uno se paran los demás. En pantallas
                              táctiles (sin hover) entran en la lógica del más
                              centrado.
   - [data-chapters]        → (escenas) un reproductor + selector de capítulos;
                              ver «Capítulos» más abajo.
   - [data-video-sound]     → capa con el puntero «Play video»: reproduce con sonido desde el
                              principio y muestra los controles nativos. Tiene
                              prioridad: mientras suena, el resto se paran. Al
                              salir de pantalla o terminar, vuelve a silencio.
   ========================================================================= */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const autoVids = [...document.querySelectorAll('video[data-autoplay]')];
  const hoverVids = [...document.querySelectorAll('video[data-hover-play]')];
  const all = autoVids.concat(hoverVids);
  const centered = canHover ? autoVids : all;   // los que compiten por «el más centrado»

  let engaged = null;   // el que suena con sonido
  let hovered = null;   // el que está bajo el puntero

  const play = v => {
    if (v.preload !== 'auto') v.preload = 'auto';
    const p = v.play();
    if (p) p.catch(() => {});
  };
  const pauseOthers = keep => all.forEach(v => { if (v !== keep && !v.paused) v.pause(); });
  const inView = r => r.width > 0 && r.bottom > 0 && r.top < innerHeight;

  const pickCentered = () => {
    const cx = innerWidth / 2, cy = innerHeight / 2;
    let best = null, bd = Infinity;
    for (const v of centered) {
      const r = v.getBoundingClientRect();
      if (!inView(r)) continue;
      const visible = (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height;
      if (visible < 0.35) continue;
      const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  };

  const box = v => v.closest('.case-video');

  const disengage = v => {
    v.pause();
    v.muted = true; v.controls = false; v.loop = true;
    box(v)?.classList.remove('is-engaged');
    if (engaged === v) engaged = null;
  };

  const engage = v => {
    if (engaged && engaged !== v) disengage(engaged);
    engaged = v; hovered = null;
    pauseOthers(v);
    v.muted = false; v.controls = true; v.loop = false;
    box(v)?.classList.add('is-engaged');
    try { v.currentTime = 0; } catch (e) { /* sin metadatos aún */ }
    play(v);
    v.focus({ preventScroll: true });
  };

  const update = () => {
    if (engaged) {
      if (inView(engaged.getBoundingClientRect())) return;   // sigue sonando: manda él
      disengage(engaged);
    }
    if (hovered || reduced) return;
    const next = pickCentered();
    pauseOthers(next);
    if (next && next.paused) play(next);
  };

  // Botones «con sonido»
  document.querySelectorAll('[data-video-sound]').forEach(btn => {
    const v = btn.parentElement.querySelector('video');
    if (!v) return;
    btn.addEventListener('click', () => engage(v));
    // Puntero «Play video»: con ratón sigue al cursor dentro del vídeo (como el del hero de la home)
    const cursor = btn.querySelector('.case-video__cursor');
    if (!cursor) return;
    btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') btn.classList.add('is-hover'); });
    btn.addEventListener('pointerleave', () => btn.classList.remove('is-hover'));
    btn.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      cursor.style.setProperty('--cx', (e.clientX - r.left).toFixed(1) + 'px');
      cursor.style.setProperty('--cy', (e.clientY - r.top).toFixed(1) + 'px');
      btn.classList.add('is-hover');
    });
  });
  /* Capítulos ([data-chapters]): un reproductor que carga cada escena.
     - Elegir capítulo → carga su vídeo y lo reproduce con sonido desde el principio.
     - Si el reproductor no se ve entero, la página lo trae a pantalla (centrado).
     - Con sonido, al terminar pasa solo al siguiente (el último vuelve a silencio). */
  const chapterNext = new Map();   // vídeo → función que avanza al siguiente (o null)
  document.querySelectorAll('[data-chapters]').forEach(wrap => {
    const v = wrap.querySelector('video[data-chapter-video]');
    const tabs = [...wrap.querySelectorAll('[data-chapter]')];
    const list = wrap.querySelector('.case-chapters__list');
    if (!v || !tabs.length || !list) return;
    let current = Math.max(0, tabs.findIndex(t => t.classList.contains('is-active')));

    const label = t => `${t.querySelector('.case-chapter__num')?.textContent.trim()} — ${t.querySelector('.case-chapter__title')?.textContent.trim()}`;

    const select = (i, withSound) => {
      const t = tabs[i];
      if (!t) return;
      tabs.forEach((b, j) => {
        b.classList.toggle('is-active', j === i);
        if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      current = i;
      if (v.getAttribute('src') !== t.dataset.src) {
        v.pause();
        v.poster = t.dataset.poster;
        v.src = t.dataset.src;
        v.setAttribute('aria-label', label(t));
        v.load();
      }
      if (withSound) engage(v);
      else schedule();
      // Móvil: el capítulo elegido entra en la fila deslizable (solo en horizontal; la página no se mueve)
      if (list.scrollWidth > list.clientWidth) {
        const dx = t.parentElement.getBoundingClientRect().left - list.getBoundingClientRect().left;
        list.scrollTo({ left: list.scrollLeft + dx - parseFloat(getComputedStyle(list).paddingLeft), behavior: reduced ? 'auto' : 'smooth' });
      }
    };

    // Trae el reproductor a pantalla si no se ve entero (con Lenis si está activo)
    const frame = box(v);
    const reveal = () => {
      const r = frame.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= innerHeight) return;
      const offset = r.height < innerHeight ? -(innerHeight - r.height) / 2 : 0;
      if (window.accLenis) window.accLenis.scrollTo(frame, { offset });
      else scrollTo({ top: r.top + scrollY + offset, behavior: reduced ? 'auto' : 'smooth' });
    };

    tabs.forEach((t, i) => t.addEventListener('click', () => { select(i, true); reveal(); }));
    chapterNext.set(v, () => (current < tabs.length - 1 ? (select(current + 1, true), true) : false));
  });

  all.forEach(v => v.addEventListener('ended', () => {
    if (engaged !== v) return;
    const next = chapterNext.get(v);
    if (next && next()) return;   // capítulo siguiente, sigue con sonido
    disengage(v);
    update();
  }));

  // Escenas: reproducción en hover (en silencio)
  if (canHover) {
    hoverVids.forEach(v => {
      const b = box(v);
      if (!b) return;
      b.addEventListener('pointerenter', () => {
        if (engaged) return;            // si algo suena con sonido, no se interrumpe
        hovered = v;
        pauseOthers(v);
        v.muted = true;
        play(v);
      });
      b.addEventListener('pointerleave', () => {
        if (hovered !== v) return;
        hovered = null;
        v.pause();
        update();
      });
    });
  }

  // Comprobación ligada al scroll (Lenis mueve el scroll nativo, así que también dispara)
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  schedule();
})();
