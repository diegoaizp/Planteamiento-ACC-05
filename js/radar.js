/* =========================================================================
   ACC — Radar creativo · lectura continua por colecciones (radar.html)
   Adaptación del showcase de sidlee.com al sistema ACC, pensada para leer
   la edición de corrido, sin clics:
   · Pinta la edición desde window.RADAR_EDITION (js/radar-data.js). Cada
     señal lleva su texto entero, en columnas que crecen hacia la derecha.
   · ≥810px: recorrido horizontal mapeado al scroll vertical (sección alta +
     escenario sticky). Rueda horizontal, arrastre con inercia y ← → mueven
     el track. <810px: todo en vertical.
   · Barra inferior: progreso, «Haz scroll o arrastra», dónde estás y
     sección anterior / siguiente.
   · URL sincronizada: ?seccion=<slug>&senal=<slug> (como ?collection=…&item=…
     en Sid Lee). Al cargar, salta a ese punto.
   Necesita js/core.js (window.accCore / window.accLenis).
   ========================================================================= */
(() => {
  'use strict';

  const E = window.RADAR_EDITION;
  const root = document.querySelector('[data-rdr]');
  if (!E || !root) return;
  document.documentElement.classList.remove('no-js');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqH = matchMedia('(min-width: 810px)');
  const lenis = () => window.accLenis || null;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const color = c => `var(--c-${c})`;
  const edition = `${E.month} ${E.year}`;
  const page = location.pathname.split('/').pop() || './';
  const qs = (sec, item) => {
    const p = new URLSearchParams();
    if (sec) p.set('seccion', sec);
    if (item) p.set('senal', item);
    const s = p.toString();
    return s ? `?${s}` : page;
  };

  /* =======================================================================
     MARCADO
     ======================================================================= */
  const intro = `
    <article class="rdr-intro rdr-slide" data-slide data-sec="" aria-labelledby="rdr-title">
      <div class="rdr-intro__head">
        <span class="rdr-pill" data-rdr-in>${esc(edition)}</span>
        <h1 class="rdr-intro__title" id="rdr-title" data-rdr-in="2">${E.title.map(t => `<span>${esc(t)}</span>`).join('')}</h1>
      </div>
      <div class="rdr-intro__text" data-rdr-in="3"><p>${E.intro}</p><p>${E.intro2}</p></div>
    </article>`;

  const item = (sec, it, ii) => `
    <article class="rdr-item rdr-slide" data-slide data-sec="${sec.slug}" data-item="${it.slug}" aria-labelledby="rdr-t-${it.slug}">
      <figure class="rdr-item__media" data-format="${esc(it.format || '16:9')}" data-rdr-in>
        <a href="${esc(it.imgSource)}" target="_blank" rel="noopener" aria-label="Ver fuente de la imagen: ${esc(it.imgAlt)}">
          <img src="${esc(it.img)}" alt="${esc(it.imgAlt)}" loading="lazy" decoding="async" draggable="false" />
        </a>
      </figure>
      ${it.by ? `
      <aside class="rdr-by" aria-label="Lo recomienda ${esc(it.by.name)}" data-rdr-in="2">
        <span class="rdr-pill">Lo recomienda</span>
        <figure class="rdr-by__photo"><img src="${esc(it.by.img)}" alt="${esc(it.by.name)}" width="800" height="1200" loading="lazy" decoding="async" draggable="false" /></figure>
        <p class="rdr-by__text">
          <span class="rdr-by__name">${esc(it.by.name)}</span>
          <span class="rdr-by__role">${esc(it.by.role)}</span>
        </p>
      </aside>` : ''}
      <div class="rdr-item__text">
        <header class="rdr-item__head" data-rdr-in="2">
          <p class="rdr-item__meta">${esc(sec.name)} · ${pad(ii + 1)}/${pad(sec.items.length)}</p>
          <h3 class="rdr-item__title" id="rdr-t-${it.slug}">${esc(it.title)}</h3>
        </header>
        <div class="rdr-item__body" data-rdr-in="3">
          ${it.body}
          <div class="rdr-item__foot">
            <ul class="rdr-tags" aria-label="Etiquetas">${it.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
            <button class="rdr-share" type="button" data-share="${sec.slug}/${it.slug}">Compartir</button>
          </div>
        </div>
      </div>
    </article>`;

  const section = (sec, si) => `
    <section class="rdr-sec" id="${sec.slug}" style="--c:${color(sec.color)}" aria-labelledby="rdr-sec-${sec.slug}">
      <header class="rdr-cover rdr-slide" data-slide data-sec="${sec.slug}" data-cover>
        <p class="rdr-cover__sur">Sección N.º ${si + 1}</p>
        <div class="rdr-cover__top" data-rdr-in>
          ${sec.intro ? `<p class="rdr-cover__intro">${esc(sec.intro)}</p>` : ''}
        </div>
        <h2 class="rdr-cover__title" id="rdr-sec-${sec.slug}" data-rdr-in="2">${esc(sec.name)}</h2>
        <div class="rdr-cover__bleed" aria-hidden="true"></div>
      </header>
      ${sec.items.map((it, ii) => item(sec, it, ii)).join('')}
    </section>`;

  const end = `
    <section class="rdr-end rdr-slide" data-slide data-sec="fin" aria-labelledby="rdr-end-title">
      <span class="rdr-pill" data-rdr-in>Fin de la edición · ${esc(edition)}</span>
      <h2 class="rdr-end__title" id="rdr-end-title" data-rdr-in="2">Bonne rentrée!</h2>
      <div class="rdr-end__row" data-rdr-in="3">
        <p class="rdr-end__text">Cada mes, lo que se ha hablado, lo que nos ha gustado y lo que se viene. ¿Te lo mandamos?</p>
        <a class="rdr-circle" href="https://radarcreativo.acc.com.es/es" target="_blank" rel="noopener"><span>Suscríbete</span></a>
      </div>
      <div class="rdr-end__links" data-rdr-in="3">
        <a class="rdr-btn" href="https://radarcreativo.acc.com.es/es" target="_blank" rel="noopener">Ediciones anteriores <span class="msi" aria-hidden="true">arrow_outward</span></a>
        <a class="rdr-btn" href="./index.html">Conoce ACC <span class="msi" aria-hidden="true">arrow_forward</span></a>
      </div>
      <p class="rdr-legal" data-rdr-in="3">
        <span>©ACC 2026 · Donostia – San Sebastián</span>
        <a href="https://www.acc.com.es/es/aviso-legal" target="_blank" rel="noopener">Aviso legal</a>
        <a href="https://www.acc.com.es/es/proteccion-datos" target="_blank" rel="noopener">Protección de datos</a>
        <a href="https://www.acc.com.es/es/politica-cookies" target="_blank" rel="noopener">Cookies</a>
      </p>
    </section>`;

  const track = root.querySelector('[data-rdr-track]');
  const pin = root.querySelector('[data-rdr-pin]');
  track.innerHTML = intro + E.sections.map(section).join('') + end;
  track.querySelectorAll('.rdr-item__body a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

  const slides = [...track.querySelectorAll('[data-slide]')];
  const covers = [...track.querySelectorAll('[data-cover]')];
  const bodies = [...track.querySelectorAll('.rdr-item__body')];
  const bar = document.querySelector('[data-rdr-bar]');
  const barP = bar.querySelector('[data-rdr-progress]');
  const hint = bar.querySelector('[data-rdr-hint]');
  const btnPrev = bar.querySelector('[data-dir="prev"]');
  const btnNext = bar.querySelector('[data-dir="next"]');
  const nLabel = bar.querySelector('[data-label]');
  const nCount = bar.querySelector('[data-count]');
  const toast = document.querySelector('[data-rdr-toast]');
  if (window.accCore) window.accCore.observeAll(track);

  /* =======================================================================
     GEOMETRÍA Y SCROLL
     ======================================================================= */
  let H = false, maxX = 0, top0 = 0, x = 0, vw = innerWidth, vh = innerHeight;
  let slideX = [];

  /* Logo ACC: arranca en la vertical donde empieza el texto de la portada
     («Es así. En francés…») y, con el scroll, se desliza hasta su sitio a la
     izquierda (recorrido: media pantalla de scroll) */
  const logo = document.querySelector('.nav__logo');
  const introText = track.querySelector('.rdr-intro__text');
  let logoDx = 0, logoLast = -1;
  const measureLogo = () => {
    if (!logo) return;
    const t = logo.style.transform;
    logo.style.transform = 'none';
    const r = logo.getBoundingClientRect();
    logo.style.transform = t;
    // offsetLeft (relativo al track, que arranca en x = 0) no cuenta el translate
    // de entrada del texto; sin acercarse a menos de 24px del logo Radar
    const startX = introText ? introText.offsetLeft : r.left;
    const radar = document.querySelector('.rdr-head__radar');
    const room = radar ? radar.getBoundingClientRect().left - 24 - r.right : Infinity;
    logoDx = Math.max(0, Math.min(startX - r.left, room));
    logoLast = -1;
  };
  const moveLogo = () => {
    if (!logo) return;
    const dist = H ? vw * 0.5 : vh * 0.4;
    const p = clamp((scrollY - top0) / dist, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);   // ease-out: arranca rápido y se posa
    const tx = Math.round(logoDx * (1 - e) * 10) / 10;
    if (tx === logoLast) return;
    logoLast = tx;
    logo.style.transform = tx ? `translate3d(${tx}px,0,0)` : '';
  };

  // Titulares de portada: si una palabra no cabe en el ancho de la portada
  // (p. ej. «Compartir»), se reduce el cuerpo hasta que quepa entera
  const coverTitles = [...track.querySelectorAll('.rdr-cover__title')];
  const fitCoverTitles = () => {
    coverTitles.forEach(t => {
      t.style.fontSize = '';
      let fs = parseFloat(getComputedStyle(t).fontSize);
      while (t.scrollWidth > t.clientWidth + 1 && fs > 24) {
        fs *= 0.96;
        t.style.fontSize = `${fs}px`;
      }
    });
  };

  // Texto en columnas: el ancho de cada cuerpo es el de todas sus columnas
  const fitColumns = () => {
    bodies.forEach(b => { b.style.width = ''; });
    if (!H) return;
    bodies.forEach(b => { b.style.width = `${Math.ceil(b.scrollWidth)}px`; });
  };

  const layout = () => {
    H = mqH.matches;
    root.classList.toggle('is-h', H);
    vw = innerWidth; vh = innerHeight;
    fitCoverTitles();
    fitColumns();
    if (H) {
      maxX = Math.max(0, track.scrollWidth - vw);
      root.style.height = `${maxX + pin.offsetHeight}px`;
    } else {
      root.style.height = '';
      track.style.transform = '';
    }
    top0 = root.getBoundingClientRect().top + scrollY;
    slideX = slides.map(s => s.offsetLeft);
    measureLogo();
    moveLogo();
    if (lenis()) lenis().resize();
  };

  const curY = () => (lenis() ? lenis().targetScroll : scrollY);
  const scrollToY = (y, immediate) => {
    const L = lenis();
    if (L) L.scrollTo(y, { immediate: immediate || reduced, force: true });
    else scrollTo({ top: y, behavior: immediate || reduced ? 'auto' : 'smooth' });
  };

  /* Destino de cada pieza: portada, portadas de sección y cierre alineados a la
     izquierda; las señales, centradas (o desde su imagen si no caben) */
  const targetY = el => {
    if (!H) return el.getBoundingClientRect().top + scrollY - (el.matches('.rdr-item') ? 64 : 0);
    let tx = slideX[slides.indexOf(el)];
    const m = el.querySelector('.rdr-item__media'), t = el.querySelector('.rdr-item__text');
    if (m && t) {
      const l = m.offsetLeft, w = t.offsetLeft + t.offsetWidth - l;
      tx = w > vw * 0.9 ? l - vw * 0.05 : l - (vw - w) / 2;
    }
    return top0 + clamp(tx, 0, maxX);
  };
  const goTo = (el, immediate) => { if (el) scrollToY(targetY(el), immediate); };
  const coverOf = slug => covers.find(c => c.dataset.sec === slug);
  const slideOf = (s, i) => slides.find(el => el.dataset.sec === s && el.dataset.item === i);

  /* =======================================================================
     ESTADO ACTIVO · barra · URL
     ======================================================================= */
  let active = -1, urlTimer = 0;
  const secIndex = slug => E.sections.findIndex(s => s.slug === slug);

  const setActive = i => {
    if (i === active) return;
    active = i;
    const el = slides[i];
    const slug = el.dataset.sec;
    const si = secIndex(slug);
    const sec = si >= 0 ? E.sections[si] : null;

    if (sec) {
      const ii = el.dataset.item ? sec.items.findIndex(t => t.slug === el.dataset.item) : -1;
      nLabel.textContent = sec.name;
      nCount.textContent = ii >= 0 ? `${ii + 1}/${sec.items.length}` : '';
    } else {
      nLabel.textContent = slug === 'fin' ? 'Fin de la edición' : edition;
      nCount.textContent = '';
    }
    const pos = slug === 'fin' ? E.sections.length : si; // -1 = portada
    btnPrev.disabled = pos < 0;
    btnNext.disabled = pos >= E.sections.length;
    btnPrev.querySelector('[data-t]').textContent = pos <= 0 ? 'Portada' : E.sections[pos - 1].name;
    btnNext.querySelector('[data-t]').textContent = pos + 1 < E.sections.length ? E.sections[pos + 1].name : 'Cierre';

    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      const s = slug && slug !== 'fin' ? slug : '';
      history.replaceState(history.state, '', qs(s, el.dataset.item || ''));
    }, 250);
  };

  let barShown = null, moved = false;
  const tick = () => {
    const r = root.getBoundingClientRect();
    let progress;
    if (H) {
      x = clamp(-r.top, 0, maxX);
      track.style.transform = `translate3d(${-x}px,0,0)`;
      progress = maxX ? x / maxX : 0;
      for (const c of covers) {
        const sx = slideX[slides.indexOf(c)] - x;
        c.style.setProperty('--bleed', clamp(1 - sx / vw, 0, 1).toFixed(4));
      }
      let a = 0;
      for (let i = 0; i < slides.length; i++) if (slideX[i] < x + vw * 0.5) a = i;
      setActive(a);
      for (let i = 0; i < slides.length; i++) {
        const sx = slideX[i] - x;
        if (sx < vw * 0.92 && sx + slides[i].offsetWidth > 0) slides[i].classList.add('is-in');
      }
    } else {
      progress = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      let a = 0;
      slides.forEach((s, i) => {
        const t = s.getBoundingClientRect().top;
        if (t <= vh * 0.5) a = i;
        if (t < vh * 0.9) s.classList.add('is-in');
      });
      setActive(a);
    }
    moveLogo();
    barP.style.setProperty('--p', progress.toFixed(4));
    if (!moved && progress > 0.004) { moved = true; hint.setAttribute('data-off', ''); }

    const show = r.top < vh * 0.5 && r.bottom > vh - 2;
    if (show !== barShown) {
      barShown = show;
      bar.toggleAttribute('data-hidden', !show);
      bar.inert = !show;
    }
  };

  /* =======================================================================
     INTERACCIÓN
     ======================================================================= */
  const goSection = dir => {
    const el = slides[active];
    const slug = el ? el.dataset.sec : '';
    const to = (slug === 'fin' ? E.sections.length : secIndex(slug)) + dir;
    if (to < 0) return goTo(slides[0]);
    if (to >= E.sections.length) return goTo(track.querySelector('.rdr-end'));
    goTo(coverOf(E.sections[to].slug));
  };
  btnPrev.addEventListener('click', () => goSection(-1));
  btnNext.addEventListener('click', () => goSection(1));

  // Logo Radar creativo: vuelve a la portada de la edición
  document.querySelector('[data-go-top]').addEventListener('click', e => { e.preventDefault(); goTo(slides[0]); });

  // Teclado: ← → entre piezas
  addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || !barShown) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(slides[clamp(active + (e.key === 'ArrowRight' ? 1 : -1), 0, slides.length - 1)]);
    }
  });

  // Tabulador: el navegador desplazaría el escenario (overflow hidden) para enseñar
  // el foco; se anula y se lleva el recorrido a la pieza enfocada
  pin.addEventListener('scroll', () => { pin.scrollLeft = 0; pin.scrollTop = 0; });
  track.addEventListener('focusin', e => {
    if (!H || drag) return;
    const r = e.target.getBoundingClientRect();
    if (r.left < 0 || r.right > vw) goTo(e.target.closest('[data-slide]'));
  });

  // Rueda / trackpad horizontal
  pin.addEventListener('wheel', e => {
    if (!H || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const L = lenis();
    if (L) L.scrollTo(L.targetScroll + e.deltaX, { force: true });
    else scrollBy(0, e.deltaX);
  }, { passive: false });

  // Arrastre con inercia (ratón, lápiz y tacto horizontal: touch-action pan-y)
  let drag = null, blockClick = false;
  pin.addEventListener('pointerdown', e => {
    if (!H || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.target.closest('button')) return;
    drag = { id: e.pointerId, x0: e.clientX, last: e.clientX, t: performance.now(), v: 0, on: false };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.abs(e.clientX - drag.x0) < 6) return;
      drag.on = true;
      root.classList.add('is-dragging');
      try { pin.setPointerCapture(e.pointerId); } catch (_) { /* nada */ }
    }
    const t = performance.now();
    const dx = e.clientX - drag.last;
    drag.v = 0.8 * (dx / Math.max(1, t - drag.t)) + 0.2 * drag.v;
    drag.t = t; drag.last = e.clientX;
    scrollToY(curY() - dx, true);
  });
  const endDrag = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (drag.on) {
      blockClick = true;
      setTimeout(() => { blockClick = false; }, 0);
      root.classList.remove('is-dragging');
      if (!reduced && performance.now() - drag.t < 80) scrollToY(curY() - drag.v * 380, false);
    }
    drag = null;
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  pin.addEventListener('click', e => { if (blockClick) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* ---- Compartir una señal ---------------------------------------------- */
  let toastT = 0;
  const say = msg => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  track.addEventListener('click', async e => {
    const b = e.target.closest('[data-share]');
    if (!b) return;
    const [s, i] = b.dataset.share.split('/');
    const url = new URL(qs(s, i), location.href).href;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: b.closest('.rdr-item').querySelector('h3').textContent, url }); return; } catch (_) { /* cancelado */ }
    }
    try { await navigator.clipboard.writeText(url); say('Enlace copiado'); } catch (_) { say(url); }
  });

  /* =======================================================================
     ARRANQUE
     ======================================================================= */
  layout();
  const start = () => {
    const p = new URLSearchParams(location.search);
    const s = p.get('seccion'), i = p.get('senal');
    const target = s && i ? slideOf(s, i) : s ? coverOf(s) : null;
    if (target) goTo(target, true);
  };
  // Espera a la tipografía para medir columnas y anchos reales antes de saltar
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { layout(); start(); });

  let rz = 0;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      const keep = slides[active];
      layout();
      if (keep && active > 0) goTo(keep, true);
    }, 120);
  });
  mqH.addEventListener('change', layout);
  addEventListener('load', layout);
  addEventListener('pageshow', e => { if (e.persisted) layout(); });

  if (window.accCore) window.accCore.onTick(tick);
  else { const loop = () => { tick(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
})();
