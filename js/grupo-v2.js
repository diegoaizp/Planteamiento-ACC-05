/* =========================================================================
   ACC — Grupo ACC · v2 (grupo-acc-v2.html)
   Va después de core.js y caso.js (Lenis, nav, menú, franja, reveal, tinte
   de la sección Clientes). Aquí solo:
   1. Palabra subrayada del claim («valor»): fotos del estudio que se suceden
      + tinte de página, el mismo gesto que Nosotros.
   2. Índice de marcas del hero: lleva a cada tarjeta con Lenis (offset de la
      tarjeta apilada).
   3. Tarjetas apiladas: --cover (0→1) en la tarjeta que va quedando tapada
      por la siguiente (la CSS la encoge y apaga su contenido).
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- 1. Palabra subrayada ----------------------------------------------- */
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

  /* ---- 2. Índice → tarjeta -------------------------------------------------- */
  document.querySelectorAll('.g2-eco__link').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      const lenis = window.accLenis;
      if (!target || !lenis) return;
      e.preventDefault();
      const off = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      lenis.scrollTo(target, { offset: -off, duration: reduced ? 0 : 1.2 });
      history.replaceState(null, '', a.getAttribute('href'));
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---- 3. Tarjetas apiladas ------------------------------------------------- */
  const cards = [...document.querySelectorAll('.g2-card')];
  if (cards.length && !reduced) {
    const last = new Array(cards.length).fill(-1);
    const update = () => {
      for (let i = 0; i < cards.length; i++) {
        const next = cards[i + 1];
        let cover = 0;
        if (next && getComputedStyle(cards[i]).position === 'sticky') {
          const a = cards[i].getBoundingClientRect();
          const b = next.getBoundingClientRect();
          // 0 cuando la siguiente está a una altura de tarjeta; 1 cuando la tapa
          cover = clamp(1 - (b.top - a.top) / Math.max(1, a.height), 0, 1);
        }
        const v = Math.round(cover * 1000) / 1000;
        if (v !== last[i]) { last[i] = v; cards[i].style.setProperty('--cover', v); }
      }
    };
    const core = window.accCore;
    if (core && core.onTick) core.onTick(update);
    else {
      addEventListener('scroll', update, { passive: true });
      addEventListener('resize', update);
    }
    update();
  }
})();
