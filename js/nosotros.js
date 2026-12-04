/* =========================================================================
   ACC — Nosotros
   Va después de caso.js, que ya pone Lenis, nav, menú, franjas, galería
   «Arrastra», tinte de la cita, reveal y vídeos perezosos. Aquí solo:
   1. Palabras subrayadas de la intro (gif + tinte de página, como el manifiesto)
      y fondo negro mientras Grupo ACC cruza el centro de la pantalla
   2. Valores: el que cruza el centro de la pantalla queda activo y cambia la foto
   3. Personas: foto flotante que sigue al cursor sobre la lista
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  /* -----------------------------------------------------------------------
     1. PALABRAS — hover: aparece su gif (ciclo de 280 ms) y toda la página
     toma el color claro (--page-tint). En táctil se activa al tocar.
     Mismo comportamiento que el manifiesto de la home (main.js)
     ----------------------------------------------------------------------- */
  // Tinte de página: el hover (palabras / empresas del grupo) manda sobre el azul de Valores,
  // así si Valores ya está en pantalla también cambia de color
  const VALORES_TINT = 'var(--c-sky)';
  // Grupo ACC: mientras la sección cruza el centro de la pantalla, la página
  // pasa a negro (relevo del rosa de «Cambiar», que acaba justo ahí), la tinta
  // a blanco (html.about-ink-light) y la cabecera, a su tema oscuro
  const GRUPO_TINT = 'var(--c-black)';
  const grupo = document.getElementById('grupo');
  const themed = [...document.querySelectorAll('.about [data-theme]')]
    .map(el => ({ el, theme: el.dataset.theme }));
  let hoverTint = null, valoresOn = false, grupoOn = false, ours = false, inkLight = false;
  const applyTint = () => {
    const want = hoverTint || (grupoOn ? GRUPO_TINT : null) || (valoresOn ? VALORES_TINT : null);
    if (want) { root.style.setProperty('--page-tint', want); ours = want; }
    // Solo quita el tinte si sigue siendo el suyo (caso.js pone el rosa en este mismo tramo)
    else if (ours) {
      if (root.style.getPropertyValue('--page-tint').trim() === ours) root.style.removeProperty('--page-tint');
      ours = false;
    }
    const light = want === GRUPO_TINT;
    if (light === inkLight) return;
    inkLight = light;
    root.classList.toggle('about-ink-light', light);
    themed.forEach(({ el, theme }) => { el.dataset.theme = light ? 'dark' : theme; });
    window.accCore?.updateNavTheme?.();
  };
  if (grupo) {
    const updateGrupo = () => {
      const r = grupo.getBoundingClientRect(), mid = innerHeight * 0.5;
      const on = r.top < mid && r.bottom > mid;
      if (on === grupoOn) return;
      grupoOn = on;
      applyTint();
    };
    addEventListener('scroll', updateGrupo, { passive: true });
    addEventListener('resize', updateGrupo, { passive: true });
    updateGrupo();
  }
  const setTint = bg => { hoverTint = bg || null; applyTint(); };
  document.querySelectorAll('[data-gif]').forEach(word => {
    if (word.dataset.gifBound) return;
    word.dataset.gifBound = '1';
    const imgs = [...word.querySelectorAll('img')];
    const video = word.querySelector('video');
    let j = 0, timer = null;
    const start = () => {
      setTint(word.dataset.bg);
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
    const stop = () => { clearInterval(timer); timer = null; video?.pause(); setTint(null); };
    word.addEventListener('mouseenter', start);
    word.addEventListener('mouseleave', stop);
    word.addEventListener('focus', start);
    word.addEventListener('blur', () => { stop(); word.classList.remove('is-on'); });
    if (!canHover) {
      word.addEventListener('click', () => {
        const on = !word.classList.contains('is-on');
        document.querySelectorAll('[data-gif].is-on').forEach(w => w !== word && w.classList.remove('is-on'));
        word.classList.toggle('is-on', on);
        on ? start() : stop();
      });
    }
  });

  /* -----------------------------------------------------------------------
     2. VALORES — activo: el último cuyo inicio ha pasado el centro de la
     pantalla. Mientras la lista ocupa el centro, el resto va al 50%
     ----------------------------------------------------------------------- */
  const values = document.querySelector('[data-values]');
  if (values) {
    const items = [...values.querySelectorAll('[data-value]')];
    const photos = [...values.querySelectorAll('[data-values-media] img')];
    const bg = values.closest('.about-valores-bg');
    let current = -1;
    const update = () => {
      const mid = innerHeight * 0.5;
      const list = values.getBoundingClientRect();
      values.classList.toggle('is-active', list.top < mid && list.bottom > mid);
      if (bg) {
        const r = bg.getBoundingClientRect();
        // El azul empieza en cuanto Grupo ACC deja el centro por arriba (relevo
        // directo del negro, sin tramo blanco entre ambos), no al llegar Valores
        const start = grupo ? grupo.getBoundingClientRect().bottom : r.top;
        const on = start <= mid && r.bottom > mid;
        if (on !== valoresOn) valoresOn = on;
        applyTint();
      }
      let idx = 0;
      items.forEach((li, i) => { if (li.getBoundingClientRect().top < mid) idx = i; });
      if (idx === current) return;
      current = idx;
      items.forEach((li, i) => li.classList.toggle('is-active', i === idx));
      photos.forEach((img, i) => img.classList.toggle('is-active', i === idx));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();

    /* Foto pequeña de cada valor: baja con el scroll desde la cabecera de la
       foto grande (su sitio en el CSS) hasta su pie (bases alineadas).
       Empieza cuando el díptico asoma por abajo y llega cuando su pie
       sube al 25% superior de la pantalla */
    const rises = reduced ? [] : [...values.querySelectorAll('.about-value__media')].map(m => ({
      m,
      s: m.querySelector('.about-value__img--s'),
      l: m.querySelector('.about-value__img--l'),
    })).filter(r => r.s && r.l);
    if (rises.length) {
      const ease = t => 1 - Math.pow(1 - t, 2);
      const rise = () => {
        const vh = innerHeight;
        for (const { m, s, l } of rises) {
          const r = m.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) continue;
          const span = vh * 0.75 + r.height;                 // de top = vh a bottom = 25% de la pantalla
          const p = Math.min(1, Math.max(0, (vh - r.top) / span));
          const dist = Math.max(0, l.offsetHeight - s.offsetHeight);
          s.style.transform = `translate3d(0, ${(dist * ease(p)).toFixed(1)}px, 0)`;
        }
      };
      if (window.accCore?.onTick) window.accCore.onTick(rise);
      else { addEventListener('scroll', rise, { passive: true }); addEventListener('resize', rise); }
      rise();
    }
  }
  /* -----------------------------------------------------------------------
     3. PERSONAS (prueba) — foto flotante que sigue al cursor sobre la lista
     ----------------------------------------------------------------------- */
  const team = document.querySelector('.about-team');
  /* html[data-team="grid"] (nosotros.html): grid clásico con fotos, sin foto flotante */
  const isGrid = document.documentElement.getAttribute('data-team') === 'grid';
  if (team && !isGrid && matchMedia('(hover: hover)').matches) {
    const peek = document.createElement('div');
    peek.className = 'about-peek';
    peek.setAttribute('aria-hidden', 'true');
    const pimg = document.createElement('img');
    pimg.alt = '';
    peek.appendChild(pimg);
    document.body.appendChild(peek);
    const W = 220, H = 293;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, shown = false;
    /* Versión B: centrada en el viewport, sin salirse de la lista del equipo */
    const placeB = () => {
      if (document.documentElement.getAttribute('data-team-peek') !== 'b') { peek.style.top = ''; return; }
      const r = team.getBoundingClientRect();
      const h = peek.offsetHeight;
      const ideal = (innerHeight - h) / 2;
      const top = Math.max(r.top, Math.min(ideal, r.bottom - h));
      peek.style.top = top + 'px';
    };
    addEventListener('scroll', placeB, { passive: true });
    addEventListener('resize', placeB);
    const tick = () => {
      x += (tx - x) * (reduced ? 1 : 0.18);
      y += (ty - y) * (reduced ? 1 : 0.18);
      peek.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const target = (e) => {
      tx = Math.min(e.clientX + 28, innerWidth - W - 16);
      ty = Math.max(16, Math.min(e.clientY - H / 2, innerHeight - H - 16));
      if (!shown) { x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    team.querySelectorAll('.about-member').forEach((li) => {
      const src = li.querySelector('img')?.getAttribute('src');
      li.addEventListener('mouseenter', (e) => {
        if (src) pimg.src = src;
        li.classList.add('is-active');
        team.classList.add('is-hovering');
        target(e);
        placeB();
        shown = true;
        peek.classList.add('is-on');
      });
      li.addEventListener('mousemove', target);
      li.addEventListener('mouseleave', () => {
        li.classList.remove('is-active');
        team.classList.remove('is-hovering');
        peek.classList.remove('is-on');
        shown = false;
      });
    });
  }

  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    // menu.js ya limpia --page-tint al volver desde bfcache: no lo reclamamos,
    // para no borrar el tinte que servicios.js reaplica en este mismo frame
    hoverTint = null;
    ours = false;
    inkLight = null;   // fuerza a reaplicar tinta y tema de la cabecera
    requestAnimationFrame(applyTint);
  });
})();
