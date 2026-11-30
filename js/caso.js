/* =========================================================================
   ACC — Ficha de caso y páginas interiores (también lo usa nosotros.html, sin data-case)
   Datos: js/proyectos-data.js (window.ACC_PROJECTS) para «Siguiente proyecto»
   y «Más proyectos». El caso actual se indica en <body data-case="…">.
   Dependencia opcional: Lenis. Sin js la página se lee entera.
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = s => document.querySelector(s);

  const core = window.accCore;

  /* -----------------------------------------------------------------------
     CABECERA — la marca (tamaño en CSS) alineada a la tinta y con sus letras
     subiendo desde abajo al cargar
     ----------------------------------------------------------------------- */
  const fitEl = $('[data-fit]');
  if (fitEl) {
    const text = fitEl.textContent.trim();
    fitEl.setAttribute('aria-label', text);
    fitEl.innerHTML = `<span class="ch-line" aria-hidden="true">${[...text].map((c, i) =>
      `<span class="ch" style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</span>`;

    // El aire lateral de la primera letra (~4,5% del cuerpo) se compensa con un
    // margen negativo: la tinta queda alineada al margen de la página, como el resto
    const ctx = document.createElement('canvas').getContext('2d');
    // Ancho máximo de la marca: 75% del viewport. Si lo supera, se escala con transform
    // desde su línea base (la caja no cambia: mismo alto que Brutus, mismo suelo)
    const MAX_W = 0.75;
    const fit = () => {
      fitEl.style.marginLeft = '0px';
      fitEl.style.transform = '';
      const cs = getComputedStyle(fitEl);
      const fs = parseFloat(cs.fontSize);
      ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
      const bearing = Math.max(0, -ctx.measureText(text.toLocaleUpperCase('es')).actualBoundingBoxLeft || 0);
      const box = fitEl.getBoundingClientRect();
      const s = Math.min(1, (innerWidth * MAX_W) / Math.max(1, box.width - bearing * fs / 100));
      fitEl.style.marginLeft = (-bearing * fs / 100 * s).toFixed(2) + 'px';
      if (s < 1) {
        // Línea base real de las letras (marcador sin transform dentro de .ch-line)
        const line = fitEl.querySelector('.ch-line') || fitEl;
        const m = document.createElement('span');
        m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        line.appendChild(m);
        const oy = m.getBoundingClientRect().top - fitEl.getBoundingClientRect().top;
        m.remove();
        fitEl.style.transformOrigin = `0 ${oy.toFixed(2)}px`;
        fitEl.style.transform = `scale(${s.toFixed(4)})`;
        fitEl.parentElement.style.overflowX = 'clip';
      } else {
        fitEl.parentElement.style.removeProperty('overflow-x');
      }
    };
    fit();
    addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    if (document.fonts) document.fonts.addEventListener('loadingdone', fit);

    if (!reduced) {
      fitEl.classList.add('is-pre');
      requestAnimationFrame(() => requestAnimationFrame(() => fitEl.classList.remove('is-pre')));
    }
  }

  /* -----------------------------------------------------------------------
     DATOS — siguiente proyecto y más proyectos
     ----------------------------------------------------------------------- */
  const DATA = window.ACC_PROJECTS;
  const currentId = document.body.dataset.case;
  if (DATA && currentId) {
    const CASES = DATA.cases;
    const cur = CASES.find(c => c.id === currentId);
    const mediaHTML = (c, attrs = '') => c.video
      ? `<video src="${c.video}" poster="${c.image}" muted loop playsinline preload="none" ${attrs}></video>`
      : `<img src="${c.image}" alt="" loading="lazy" decoding="async" />`;

    // Siguiente: el próximo caso con ficha publicada, en el orden del catálogo
    const next = $('[data-next]');
    const idx = CASES.indexOf(cur);
    const withUrl = c => c.access === 'public' && c.url && c.id !== currentId;
    const nextCase = CASES.slice(idx + 1).find(withUrl) || CASES.slice(0, Math.max(0, idx)).find(withUrl);
    if (next && nextCase) {
      next.href = nextCase.url;
      next.querySelector('[data-next-client]').textContent = nextCase.client;
      next.querySelector('[data-next-project]').textContent = nextCase.project;
      next.querySelector('[data-next-media]').innerHTML = mediaHTML(nextCase, 'data-lazy-video');
      next.setAttribute('aria-label', `Siguiente proyecto: ${nextCase.client} — ${nextCase.project}`);
      next.hidden = false;
    }

    // Más proyectos: mismo sector y servicio primero; casos con ficha antes; sin repetir cliente
    const related = $('[data-related]');
    if (related && cur) {
      const score = c => (c.sector === cur.sector ? 2 : 0)
        + (c.categories.some(k => cur.categories.includes(k)) ? 1 : 0)
        + (c.url ? 0.5 : 0);
      const pool = CASES
        .filter(c => c.id !== currentId && c.access === 'public' && c.id !== nextCase?.id)
        .map((c, i) => ({ c, s: score(c), i }))
        .sort((a, b) => b.s - a.s || a.i - b.i);
      const picked = [], clients = new Set([cur.client]);
      for (const { c } of pool) {
        if (clients.has(c.client)) continue;
        picked.push(c); clients.add(c.client);
        if (picked.length === 4) break;
      }
      // 4 tarjetas iguales: 3 columnas cada una, imagen en 4:3
      related.innerHTML = picked.map(c => {
        const href = c.url || `./proyectos.html?vista=index#sector-${c.sector}`;
        const label = `${c.client} — ${c.project}`;
        const media = c.video
          ? `<video src="${c.video}" poster="${c.image}" muted loop playsinline preload="none" data-lazy-video aria-label="${esc(label)}"></video>`
          : `<img src="${c.image}" alt="${esc(label)}" loading="lazy" decoding="async" />`;
        return `<a class="card" href="${href}" data-reveal style="--span:3;--ratio:4 / 3">
          <div class="card__media">${media}</div>
          <div class="card__meta">
            <h3 class="card__title">${esc(c.client)}</h3>
            <p class="card__project">${esc(c.project)}</p>
          </div>
        </a>`;
      }).join('');
      core.observeAll(related);
    }
  }

  /* -----------------------------------------------------------------------
     KPIs — la cifra cuenta de 0 a su valor al entrar en pantalla.
     data-count (valor; punto decimal), data-decimals, data-prefix, data-suffix.
     El HTML ya trae el valor final: sin JS o con movimiento reducido no cambia
     ----------------------------------------------------------------------- */
  const fmtNum = (n, dec) => {
    const [int, frac] = n.toFixed(dec).split('.');
    const grouped = int.length > 3 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : int;
    return frac ? `${grouped},${frac}` : grouped;
  };
  const counters = [...document.querySelectorAll('[data-count]')];
  if (counters.length && !reduced) {
    const paint = (el, v) => {
      el.textContent = `${el.dataset.prefix || ''}${fmtNum(v, +el.dataset.decimals || 0)}${el.dataset.suffix || ''}`;
    };
    const countIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        countIO.unobserve(e.target);
        const el = e.target, to = parseFloat(el.dataset.count), dur = 1800, t0 = performance.now();
        const step = now => {
          const p = Math.min((now - t0) / dur, 1);
          paint(el, to * (1 - Math.pow(2, -10 * p)));   // easeOutExpo
          if (p < 1) requestAnimationFrame(step); else paint(el, to);
        };
        requestAnimationFrame(step);
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    counters.forEach(el => { paint(el, 0); countIO.observe(el); });
  }

  /* -----------------------------------------------------------------------
     TINTE — mientras la cita cruza el centro de la pantalla, la página entera
     toma el color claro del sector (como el hover del manifiesto en la home).
     data-tint-until="<selector>": el tramo se alarga hasta que el inicio de ese
     bloque llega al centro (Nosotros: de «Cambiar es…» a Grupo ACC)
     ----------------------------------------------------------------------- */
  const tintEls = [...document.querySelectorAll('[data-tint]')].map(el => ({
    el, until: el.dataset.tintUntil ? document.querySelector(el.dataset.tintUntil) : null
  }));
  const caseColor = getComputedStyle(document.body).getPropertyValue('--case-c').trim();
  let tintOn = null;
  const updateTint = () => {
    const mid = innerHeight * 0.5;
    const on = tintEls.some(({ el, until }) => {
      const top = el.getBoundingClientRect().top;
      const bottom = until ? until.getBoundingClientRect().top : el.getBoundingClientRect().bottom;
      return top < mid && bottom > mid;
    });
    if (on === tintOn) return;
    tintOn = on;
    if (on && caseColor) root.style.setProperty('--page-tint', caseColor);
    // Solo quita el tinte si es el suyo (otro script puede haber puesto otro en este frame)
    else if (root.style.getPropertyValue('--page-tint').trim() === caseColor) root.style.removeProperty('--page-tint');
  };

  /* -----------------------------------------------------------------------
     PARALLAX — cada columna a su velocidad (data-par = amplitud en px)
     ----------------------------------------------------------------------- */
  const par = [...document.querySelectorAll('[data-par]')];
  const updateMotion = () => {
    if (reduced) return;
    const vh = innerHeight;
    const on = innerWidth >= 810;
    par.forEach(el => {
      const a = +el.dataset.par || 0;
      if (!on || !a) { el.style.removeProperty('--py'); return; }
      const r = el.getBoundingClientRect();
      const c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      el.style.setProperty('--py', (c * a).toFixed(1) + 'px');
    });
  };

  /* -----------------------------------------------------------------------
     GALERÍA — carrusel infinito: avanza solo, se arrastra con inercia,
     flechas del teclado, y cursor circular «Arrastra» (velo blanco) que sigue al puntero
     ----------------------------------------------------------------------- */
  // Admite varios carruseles por página. data-reel-dir="-1": avanza hacia la derecha
  const setupReel = reel => {
    const track = reel.querySelector('[data-reel-track]');
    const cursor = reel.querySelector('[data-reel-cursor]');
    const originals = [...track.children];
    let unit = 0, builtFor = 0;
    const measure = () => {
      // Repite el grupo original hasta cubrir el ancho + un grupo (bucle sin costura).
      // Solo se rehace si cambia el ancho del grupo o la ventana crece.
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const u = originals.reduce((s, el) => s + el.getBoundingClientRect().width + gap, 0);
      if (!u || (u === unit && innerWidth <= builtFor)) return;
      [...track.children].slice(originals.length).forEach(n => n.remove());
      unit = u; builtFor = innerWidth;
      let guard = 0;
      while (track.scrollWidth < innerWidth * 2 + unit && guard++ < 10) {
        originals.forEach(el => {
          const c = el.cloneNode(true);
          c.setAttribute('aria-hidden', 'true');
          const cImg = c.querySelector('img');
          if (cImg) cImg.alt = '';
          c.querySelectorAll('video').forEach(v => { v.removeAttribute('aria-label'); v.muted = true; });
          track.appendChild(c);
        });
      }
      // Los vídeos (originales y copias) solo se reproducen en pantalla y sin «reducir movimiento»
      window.accCore?.observeAll(track);
    };
    let measureRaf = 0;
    const measureSoon = () => { cancelAnimationFrame(measureRaf); measureRaf = requestAnimationFrame(measure); };
    measure();
    addEventListener('load', measure);
    addEventListener('resize', measureSoon);
    track.querySelectorAll('img').forEach(img => img.complete || img.addEventListener('load', measure, { once: true }));
    originals.forEach(el => el.querySelectorAll('video').forEach(v => v.readyState >= 1 || v.addEventListener('loadedmetadata', measure, { once: true })));

    const AUTO = reduced ? 0 : 36 * (+reel.dataset.reelDir || 1);  // px/s
    // data-reel-scroll (Nosotros): el scroll de la página empuja la galería; al subir, invierte el sentido
    const scrollLinked = reel.hasAttribute('data-reel-scroll') && !reduced;
    let lastSY = scrollY;
    let x = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, hover = false;
    let cx = 0, cy = 0, tx = 0, ty = 0;

    reel.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0;
      reel.setPointerCapture(e.pointerId);
      reel.classList.add('is-dragging');
    });
    reel.addEventListener('pointermove', e => {
      const r = reel.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      x -= dx;
      vel = -dx / Math.max(1, now - lastT) * 1000;
      lastX = e.clientX; lastT = now;
    });
    const release = () => { dragging = false; reel.classList.remove('is-dragging'); };
    reel.addEventListener('pointerup', release);
    reel.addEventListener('pointercancel', release);
    if (fineHover) {
      reel.addEventListener('pointerenter', e => {
        const r = reel.getBoundingClientRect();
        cx = tx = e.clientX - r.left; cy = ty = e.clientY - r.top;
        hover = true; reel.classList.add('is-hover');
      });
      reel.addEventListener('pointerleave', () => { hover = false; reel.classList.remove('is-hover'); });
    }
    reel.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { vel = 1600; e.preventDefault(); }
      if (e.key === 'ArrowLeft') { vel = -1600; e.preventDefault(); }
    });

    return dt => {
      if (scrollLinked) {
        const sy = scrollY;
        if (!dragging) x += (sy - lastSY) * 0.6;
        lastSY = sy;
      }
      if (!dragging) {
        x += (AUTO + vel) * dt;
        vel *= Math.pow(0.04, dt); // inercia: cae a ~4% en 1 s
        if (Math.abs(vel) < 1) vel = 0;
      }
      if (unit) track.style.transform = `translate3d(${(-(((x % unit) + unit) % unit)).toFixed(2)}px,0,0)`;
      if (hover) {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        cursor.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
      }
    };
  };
  const reelSteps = [...document.querySelectorAll('[data-reel]')].map(setupReel);
  const reelStep = dt => reelSteps.forEach(step => step(dt));

  /* -----------------------------------------------------------------------
     LOOP
     ----------------------------------------------------------------------- */
  core.observeAll();
  core.onTick(dt => {
    reelStep(dt);
    updateMotion();
    updateTint();
  });

  /* Restauración desde bfcache (navegación Atrás / Adelante) */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    root.classList.remove('is-loading', 'intro-free');
    tintOn = null;
    updateTint();
    updateMotion();
  });
})();
