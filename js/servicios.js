/* =========================================================================
   ACC — Servicios
   Va después de caso.js, que ya pone Lenis, nav, franja, parallax (data-par),
   reveal y vídeos perezosos. Aquí gestiona las palabras destacadas ([data-gif],
   protegidas contra doble enlace cuando convive con nosotros.js) y el tinte de
   página mientras algún servicio cruza el centro de la pantalla (data-svc-tint).
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const canHover = matchMedia('(hover: hover)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrap = document.querySelector('[data-svc-tint]');
  const sections = [...document.querySelectorAll('[data-svc]')];
  const svcTint = (wrap && sections.length) ? wrap.dataset.svcTint : null;

  let hoverTint = null, svcOn = false, ours = false;
  const applyTint = () => {
    const want = hoverTint || (svcOn ? svcTint : null);
    if (want) { root.style.setProperty('--page-tint', want); ours = true; }
    else if (ours) { root.style.removeProperty('--page-tint'); ours = false; }
  };

  /* Palabras destacadas de la intro: vídeo o ciclo de imágenes al hover / foco; en táctil, al toque */
  document.querySelectorAll('[data-gif]').forEach(word => {
    if (word.dataset.gifBound) return;
    word.dataset.gifBound = '1';
    const imgs = [...word.querySelectorAll('img')];
    const video = word.querySelector('video');
    let j = 0, timer = null;
    const start = () => {
      hoverTint = word.dataset.bg || null;
      applyTint();
      if (video) {
        if (!reduced) {
          if (video.hasAttribute('data-restart-on-hover') && video.paused) video.currentTime = 0;
          video.playbackRate = Number(video.dataset.playbackRate) || 1;
          video.play().catch(() => {});
        }
        return;
      }
      if (timer || reduced || imgs.length < 2) return;
      timer = setInterval(() => {
        imgs[j].classList.remove('is-active');
        j = (j + 1) % imgs.length;
        imgs[j].classList.add('is-active');
      }, 280);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
      video?.pause();
      hoverTint = null;
      applyTint();
    };
    word.addEventListener('mouseenter', start);
    word.addEventListener('mouseleave', stop);
    word.addEventListener('focus', start);
    word.addEventListener('blur', () => { stop(); word.classList.remove('is-on'); });
    if (!canHover) word.addEventListener('click', () => {
      const on = !word.classList.contains('is-on');
      document.querySelectorAll('[data-gif].is-on').forEach(w => w !== word && w.classList.remove('is-on'));
      word.classList.toggle('is-on', on);
      on ? start() : stop();
    });
  });

  if (!svcTint) {
    addEventListener('pageshow', e => { if (e.persisted) { hoverTint = null; applyTint(); } });
    return;
  }

  const update = () => {
    const mid = innerHeight * 0.5;
    const top = sections[0].getBoundingClientRect().top;
    const bottom = sections[sections.length - 1].getBoundingClientRect().bottom;
    svcOn = top < mid && bottom > mid;
    applyTint();
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    hoverTint = null;
    ours = true;
    requestAnimationFrame(update);
  });
  // caso.js limpia --page-tint en su primer frame: se reaplica después
  requestAnimationFrame(() => requestAnimationFrame(update));
})();

/* =========================================================================
   Acordeón de servicios (servicios.html, [data-svc-acc])
   · Cada fila abre / cierra su panel (varios abiertos a la vez)
   · «Desplegar todo / Plegar todo»
   · Un #ancla a un servicio (al cargar, al pulsar un enlace — menú incluido —
     o al navegar con atrás / adelante) lo abre; Lenis hace el scroll
   ========================================================================= */
(() => {
  'use strict';

  const acc = document.querySelector('[data-svc-acc]');
  if (!acc) return;
  const items = [...acc.querySelectorAll('[data-svc-item]')];
  const allBtn = acc.querySelector('[data-svc-all]');
  const allLabel = allBtn?.querySelector('.svc-acc__all-label');
  const btnOf = item => item.querySelector('.svc-acc__btn');

  // Al cambiar la altura de la página, que Lenis recalcule su límite
  let resizeT = null;
  const relayout = () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => window.accLenis?.resize(), 500);
  };

  const syncAll = () => {
    if (!allBtn) return;
    const allOpen = items.every(i => i.classList.contains('is-open'));
    allBtn.setAttribute('aria-pressed', String(allOpen));
    allLabel.textContent = allOpen ? 'Plegar todo' : 'Desplegar todo';
  };

  const setOpen = (item, open) => {
    item.classList.toggle('is-open', open);
    btnOf(item).setAttribute('aria-expanded', String(open));
    relayout();
  };

  items.forEach(item => {
    btnOf(item).addEventListener('click', () => {
      setOpen(item, !item.classList.contains('is-open'));
      syncAll();
    });
  });

  allBtn?.addEventListener('click', () => {
    const open = !items.every(i => i.classList.contains('is-open'));
    items.forEach(i => setOpen(i, open));
    syncAll();
  });

  const itemFor = hash => {
    if (!hash || hash.length < 2) return null;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    return items.includes(el) ? el : null;
  };
  const openFromHash = (hash, { instant = false } = {}) => {
    const item = itemFor(hash);
    if (!item || item.classList.contains('is-open')) return;
    if (instant) acc.classList.add('is-instant');
    setOpen(item, true);
    syncAll();
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => acc.classList.remove('is-instant')));
  };

  // Al cargar con #servicio (desde el menú o desde otra página)
  openFromHash(location.hash, { instant: true });

  // Enlaces a un servicio de esta misma página (menú incluido). En captura,
  // antes de que Lenis intercepte el clic para hacer el scroll
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname) return;
    openFromHash(url.hash);
  }, true);

  addEventListener('hashchange', () => openFromHash(location.hash));
})();
