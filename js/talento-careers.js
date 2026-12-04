/* =========================================================================
   ACC — Talento (layout instrument.com/careers · css/talento-careers.css)
   Carrusel de fotos: scroll nativo con snap, flechas, contador y arrastre
   con ratón
   ========================================================================= */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = n => String(n).padStart(2, '0');

  /* ---- 1. CARRUSEL ------------------------------------------------------- */
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const track = root.querySelector('[data-carousel-track]');
    const slides = [...track.children];
    const cur = root.querySelector('[data-carousel-current]');
    const total = root.querySelector('[data-carousel-total]');
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    if (total) total.textContent = pad2(slides.length);

    const step = () => {
      if (slides.length < 2) return track.clientWidth;
      return slides[1].offsetLeft - slides[0].offsetLeft;
    };
    const maxScroll = () => track.scrollWidth - track.clientWidth;
    const update = () => {
      const x = track.scrollLeft;
      const atEnd = x >= maxScroll() - 2;
      const i = atEnd ? slides.length - 1 : Math.round(x / step());
      if (cur) cur.textContent = pad2(Math.min(slides.length, i + 1));
      if (prev) prev.disabled = x <= 2;
      if (next) next.disabled = atEnd;
    };
    const go = dir => track.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });

    prev?.addEventListener('click', () => go(-1));
    next?.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    addEventListener('resize', update);
    update();

    // Arrastre con ratón (en táctil manda el scroll nativo)
    let down = null, moved = false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = { x: e.clientX, left: track.scrollLeft };
      moved = false;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!moved && Math.abs(dx) > 4) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = down.left - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = null;
      if (!moved) return;
      // Al soltar, que el snap recoloque en la foto más cercana
      const target = Math.round(track.scrollLeft / step()) * step();
      track.classList.remove('is-dragging');
      track.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' });
    });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  });
})();
