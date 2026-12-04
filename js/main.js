/* =========================================================================
   ACC — Home (index.html) · interacciones de contenido
   El hero (reel, frase y entrada) vive en js/hero-parker.js. Aquí:
   · Noticias: tinte de página mientras la sección ocupa el centro
   · Manifiesto: gif sobre la palabra subrayada ([data-gif])
   · Sectores: gif de logos sobre cada sector ([data-sectors-phrase])
   · Proyectos: parallax del grid de casos ([data-cases-grid])
   Usa el bucle de js/core.js (accCore.onTick).
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const core = window.accCore;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* NOTICIAS — el crema tiñe TODA la página (--page-tint) mientras la sección
     ocupa el centro de la pantalla, para que no se note el corte con las vecinas */
  const newsSec = document.querySelector('.news');
  let newsOn = false;
  const updateNewsTint = () => {
    if (!newsSec) return;
    const r = newsSec.getBoundingClientRect(), mid = innerHeight * 0.5;
    const on = r.top <= mid && r.bottom > mid;
    if (on === newsOn) return;
    newsOn = on;
    if (on) root.style.setProperty('--page-tint', 'var(--c-cream)');
    else if (root.style.getPropertyValue('--page-tint') === 'var(--c-cream)') root.style.removeProperty('--page-tint');
  };

  /* -----------------------------------------------------------------------
     MANIFIESTO — hover sobre la palabra subrayada: aparece su gif encima
     (vídeo en bucle, o imágenes en ciclo rápido de 280 ms). En táctil se
     activa al tocar.
     ----------------------------------------------------------------------- */
  // El color se aplica a toda la página (--page-tint en <html>): body y secciones blancas
  const setStatementBg = bg => {
    if (bg) root.style.setProperty('--page-tint', bg);
    else root.style.removeProperty('--page-tint');
  };
  document.querySelectorAll('[data-gif]').forEach(word => {
    if (word.dataset.gifBound) return;
    word.dataset.gifBound = '1';
    const imgs = [...word.querySelectorAll('img')];
    const video = word.querySelector('video');
    let j = 0, timer = null;
    const start = () => {
      setStatementBg(word.dataset.bg);
      if (video) { if (!reduced) video.play().catch(() => {}); return; }
      if (timer || reduced || imgs.length < 2) return;
      timer = setInterval(() => {
        imgs[j].classList.remove('is-active');
        j = (j + 1) % imgs.length;
        imgs[j].classList.add('is-active');
      }, 280);
    };
    const stop = () => { clearInterval(timer); timer = null; video?.pause(); setStatementBg(null); };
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
     SECTORES · FRASE — mismo gesto que el manifiesto: hover / foco en un
     sector y su gif aparece encima de la palabra (.hl__gif, css/style.css).
     El gif son los logos del sector: fondo en el tono «-deep» del par y
     logos en negro, con corte seco cada PEEK_STEP ms. La página toma el tono
     claro y el resto de sectores pasa al 50%; al saltar de un sector a otro
     hay 140 ms de margen para que el tinte no parpadee. Táctil: el primer
     toque muestra el gif, el segundo abre el listado del sector.
     ----------------------------------------------------------------------- */
  const PEEK_STEP = 360;   // ms entre logos del gif
  const phrase = document.querySelector('[data-sectors-phrase]');
  if (phrase) {
    const words = [...phrase.querySelectorAll('[data-sector]')];
    // logos.js los trae embebidos (data URI) para que la máscara funcione también en file://
    const logoUrl = n => (window.ACC_LOGOS && window.ACC_LOGOS[n])
      || new URL(`assets/clients/${n}.svg`, document.baseURI).href;
    // Par de la paleta (tokens.css): página (claro) · fondo del gif (--c-*-deep) · logos (negro).
    // data-tint="40": la página toma el color a baja opacidad (40% sobre --c-page)
    // data-card="yellow": la tarjeta (gif) usa ese color en vez del profundo del par
    const pair = (c, t, card) => ({
      tint: t ? `color-mix(in srgb, var(--c-${c}) ${t}%, var(--c-page))` : `var(--c-${c})`,
      bg: card ? `var(--c-${card})` : `var(--c-${c}-deep)`,
      ink: 'var(--c-black)'
    });

    // Gif de cada sector dentro de su palabra, como los del manifiesto
    const gifs = words.map(w => {
      const p = pair(w.dataset.color, w.dataset.tint, w.dataset.card);
      const g = document.createElement('span');
      g.className = 'hl__gif sectors-gif';
      g.setAttribute('aria-hidden', 'true');
      g.style.setProperty('--gif-bg', p.bg);
      g.style.setProperty('--gif-ink', p.ink);
      g.innerHTML = w.dataset.logos.split(',').map((n, i) =>
        `<span class="sectors-gif__logo${i ? '' : ' is-on'}" style="--logo:url('${logoUrl(n.trim())}')"></span>`).join('');
      w.appendChild(g);
      return g;
    });

    // Corte seco entre los logos del gif activo (con movimiento reducido, solo el primero)
    let gifT = 0;
    const play = g => {
      clearInterval(gifT);
      const logos = [...g.children];
      let j = 0;
      logos.forEach((l, i) => l.classList.toggle('is-on', i === 0));
      if (reduced || logos.length < 2) return;
      gifT = setInterval(() => {
        logos[j].classList.remove('is-on');
        j = (j + 1) % logos.length;
        logos[j].classList.add('is-on');
      }, PEEK_STEP);
    };

    let active = -1, leaveT = 0;
    const set = k => {
      clearTimeout(leaveT);
      if (k === active) return;
      active = k;
      words.forEach((w, i) => w.classList.toggle('is-active', i === k));
      phrase.classList.toggle('is-active', k >= 0);
      if (k < 0) {
        clearInterval(gifT);
        words.forEach(w => w.classList.remove('is-on'));
        root.style.removeProperty('--page-tint');
        return;
      }
      root.style.setProperty('--page-tint', pair(words[k].dataset.color, words[k].dataset.tint).tint);
      play(gifs[k]);
    };
    const release = () => { clearTimeout(leaveT); leaveT = setTimeout(() => set(-1), 140); };

    words.forEach((w, k) => {
      if (canHover) {
        w.addEventListener('mouseenter', () => set(k));
        w.addEventListener('mouseleave', release);
      }
      w.addEventListener('focus', () => set(k));
      w.addEventListener('blur', release);
    });
    if (!canHover) {
      // Primer toque: muestra el gif (.is-on, como el manifiesto); segundo: sigue el enlace
      words.forEach((w, k) => w.addEventListener('click', e => {
        if (active === k && w.classList.contains('is-on')) return;
        e.preventDefault();
        words.forEach(x => x.classList.toggle('is-on', x === w));
        set(k);
      }));
      document.addEventListener('click', e => {
        if (active >= 0 && !e.target.closest('[data-sector]')) set(-1);
      });
      new IntersectionObserver(([e]) => { if (!e.isIntersecting) set(-1); }, { rootMargin: '-20% 0px' }).observe(phrase);
    }
  }

  /* -----------------------------------------------------------------------
     PROYECTOS — parallax del grid de casos (mismo criterio que Proyectos):
     cada tarjeta se desplaza a su velocidad mientras el grid cruza la pantalla
     (desde que entra un 25 % hasta que sale por arriba). Grid a 2 columnas:
     una sí, una no, 64 px en tablet y 96 en escritorio; móvil sin parallax.
     La 2.ª fila entra desde abajo con distinta distancia (--reveal-y).
     ----------------------------------------------------------------------- */
  const workGrid = document.querySelector('[data-cases-grid]');
  const workCards = workGrid ? [...workGrid.querySelectorAll('.card')] : [];
  const WORK_OFFSETS = [0, 92, 46, -68, 128, -32];   // por si el grid vuelve a 3 columnas
  const WORK_REVEAL = [0, 0, 0, 68, 92, 76];
  workCards.forEach((c, i) => { if (WORK_REVEAL[i]) c.style.setProperty('--reveal-y', WORK_REVEAL[i] + 'px'); });
  const updateWorkParallax = () => {
    if (reduced || !workGrid || innerWidth < 810) return;
    const r = workGrid.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    const start = vh - 0.25 * Math.min(r.height, vh);
    const p = clamp((start - r.top) / (start + r.height), 0, 1);
    const twoCols = getComputedStyle(workGrid).gridTemplateColumns.split(' ').length < 3;
    const alt = innerWidth < 1200 ? 64 : 96;
    workCards.forEach((c, i) => {
      const off = twoCols ? (i % 2 ? alt : 0) : WORK_OFFSETS[i % WORK_OFFSETS.length];
      c.style.setProperty('--py', (off * p).toFixed(2) + 'px');
    });
  };

  /* ---- Bucle -------------------------------------------------------------- */
  core.onTick(() => {
    updateNewsTint();
    updateWorkParallax();
  });

  /* Restauración desde bfcache (navegación Atrás / Adelante) */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    newsOn = false;
    core.updateNavTheme();
    updateNewsTint();
  });
})();
