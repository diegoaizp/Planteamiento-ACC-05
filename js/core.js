/* =========================================================================
   ACC — Runtime compartido (todas las páginas)
   · Lenis (window.accLenis)
   · Tema de la barra de navegación según la sección bajo ella (updateNavTheme)
   · Marquesinas continuas ([data-marquee])
   · Entrada progresiva ([data-reveal]) y vídeos perezosos ([data-lazy-video])
   · Bucle rAF unificado con registro de callbacks de página (accCore.onTick)
   ========================================================================= */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lenis = (!reduced && window.Lenis)
    ? new window.Lenis({ lerp: 0.16, anchors: true })
    : null;
  window.accLenis = lenis; // js/menu.js lo para mientras el menú está abierto

  /* ---- Nav theme -------------------------------------------------------- */
  const nav = document.querySelector('[data-nav]');
  const themed = [...document.querySelectorAll('[data-theme]:not([data-nav])')];
  const updateNavTheme = () => {
    if (!nav) return;
    const y = parseFloat(getComputedStyle(nav).paddingTop) + 23;
    for (const s of themed) {
      if (s.hidden) continue;
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        nav.dataset.theme = s.dataset.theme;
        break;
      }
    }
  };

  /* ---- Marquees --------------------------------------------------------- */
  const marquees = [];
  document.querySelectorAll('[data-marquee]').forEach(track => {
    const group = track.firstElementChild;
    if (!group) return;
    const fill = () => {
      if (!group.offsetWidth) return;
      let guard = 0;
      while (track.scrollWidth < innerWidth * 2 + group.offsetWidth && guard++ < 12) {
        track.appendChild(group.cloneNode(true));
      }
    };
    fill();
    addEventListener('load', fill);
    addEventListener('resize', fill);   // al ensanchar la ventana no debe quedar hueco
    marquees.push({ track, speed: +track.dataset.speed || 50, x: 0, unit: () => group.offsetWidth });
  });

  /* ---- Observers: reveal + lazy video ----------------------------------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        revealIO.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  const videoIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduced) {
        if (v.preload === 'none') v.preload = 'auto';
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, { rootMargin: '200px 0px' });

  const observeAll = (scope = document) => {
    scope.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => revealIO.observe(el));
    scope.querySelectorAll('[data-lazy-video]').forEach(v => videoIO.observe(v));
  };
  observeAll();

  /* ---- Bucle rAF unificado ---------------------------------------------- */
  const tickCbs = [];
  const onTick = fn => { if (typeof fn === 'function') tickCbs.push(fn); };

  let last = performance.now();
  const tick = now => {
    if (lenis) lenis.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduced) {
      for (const m of marquees) {
        const u = m.unit();
        if (!u) continue;
        m.x = ((m.x + m.speed * dt) % u + u) % u;
        m.track.style.transform = `translate3d(${-m.x}px,0,0)`;
      }
    }
    for (const cb of tickCbs) cb(dt, now);
    updateNavTheme();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  /* ---- Restauración desde bfcache --------------------------------------- */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    updateNavTheme();
    if (lenis) lenis.resize();
    if (!reduced) {
      document.querySelectorAll('[data-lazy-video]').forEach(v => {
        if (!v.muted) return;
        const r = v.getBoundingClientRect();
        if (r.bottom > -200 && r.top < innerHeight + 200) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        }
      });
    }
  });

  /* ---- CTA circular: el círculo crece al entrar en su zona ----------------
     Zona = desde el final del bloque que tiene encima (el grid, la lista…)
     hasta el final de su sección, a todo el ancho de la sección. Sobre el
     grid no aparece; en el hueco entre el grid y la sección siguiente, sí.
     Sin bloque encima (p. ej. el envío de contacto), la zona arranca en su
     contenedor. Solo con ratón y sin «reducir movimiento» (style.css). */
  const circleMq = matchMedia('(hover: hover) and (pointer: fine)');
  if (!reduced && circleMq.matches) {
    const btns = [...document.querySelectorAll('.circle-btn')];
    if (btns.length) {
      document.documentElement.classList.add('has-circle-zone');
      let px = -1, py = -1;
      addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
      document.addEventListener('mouseout', e => { if (!e.relatedTarget) px = py = -1; });
      const above = btn => {
        let el = btn.previousElementSibling;
        while (el && (el.hidden || el.tagName === 'NOSCRIPT' || !el.getClientRects().length)) el = el.previousElementSibling;
        return el;
      };
      onTick(() => {
        for (const btn of btns) {
          const sec = btn.closest('section') || btn.parentElement;
          let on = false;
          if (px >= 0 && sec) {
            const s = sec.getBoundingClientRect();
            const prev = above(btn);
            const top = prev ? prev.getBoundingClientRect().bottom : btn.parentElement.getBoundingClientRect().top;
            on = px >= s.left && px <= s.right && py >= top && py <= s.bottom;
          }
          btn.classList.toggle('is-near', on);
        }
      });
    }
  }

  window.accCore = { lenis, reduced, updateNavTheme, onTick, observeAll };
})();
