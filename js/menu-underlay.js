/* =========================================================================
   ACC — Menú «underlay» (todas las páginas). Sustituye a js/menu.js.
   Réplica de la «Fixed Underlay Navigation» de Osmo (osmo.supply):
   · Un panel fijo a la derecha (30em; 80vw en móvil) espera DEBAJO de la página.
     Al abrir, la página entera se desplaza a la izquierda el ancho del panel y
     lo deja al descubierto, enmarcada con filetes arriba/abajo, esquinas curvas
     y un velo oscuro.
   · Botón «Menú ↔ Cerrar»: el texto rueda en su ventana y las dos líneas
     forman la X con un pequeño rebote.
   · Titulares en cascada desde la derecha; redes y contacto suben desde abajo;
     el filete del pie se dibuja.
   · Una sola timeline GSAP con pausa en medio: la mitad de entrada y la de
     salida son animaciones distintas. Si se cierra a medio abrir, la entrada
     se rebobina con easeReverse (GSAP 3.15).
   · Mantiene lo de antes: titulares centrados en la cabecera que se retiran
     con el scroll, Esc, clic fuera, foco atrapado e inert, bfcache.
   Requiere gsap@3.15 + CustomEase. Debe cargarse antes de js/main.js.
   ========================================================================= */
(() => {
  const root = document.documentElement;
  const nav = document.querySelector('[data-nav]');
  const oldMenu = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-open]');
  const oldStack = oldMenu && oldMenu.querySelector('.menu__stack');
  if (!nav || !oldMenu || !btn || !oldStack) return;

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = el => el.textContent.replace(/\s+/g, ' ').trim();
  const cur = a => a.getAttribute('aria-current') === 'page' ? ' aria-current="page"' : '';

  /* ---- Datos del marcado base del menú ---------------------------------- */
  const titles = [...oldStack.querySelectorAll('.menu__title a')].map(a => ({
    href: a.getAttribute('href'), label: txt(a), current: cur(a),
  }));
  const contact = [...oldStack.querySelectorAll('.menu__big a')].map(a => ({ href: a.getAttribute('href'), label: txt(a) }));
  const socials = [...oldStack.querySelectorAll('.menu__links a')].map(a => ({ href: a.getAttribute('href'), label: txt(a) }));

  /* ---- Cabecera: titulares en el centro (sin Contacto, que va a la derecha) */
  const center = document.createElement('nav');
  center.className = 'nav__center';
  center.setAttribute('aria-label', 'Secciones');
  center.innerHTML = '<ul>' + titles.filter(t => !/contacto/i.test(t.href)).map(t =>
    `<li data-nav-item><a href="${esc(t.href)}"${t.current}>${esc(t.label)}</a></li>`).join('') + '</ul>';
  nav.querySelector('.nav__actions').before(center);

  /* ---- Botón: «Menú / Cerrar» + dos líneas ------------------------------ */
  btn.classList.add('unav-toggle');
  btn.innerHTML = `
    <span class="unav-toggle__text" aria-hidden="true">
      <span class="unav-toggle__label">Menú</span>
      <span class="unav-toggle__label">Cerrar</span>
    </span>
    <span class="unav-toggle__icon" aria-hidden="true">
      <span class="unav-toggle__bar"></span>
      <span class="unav-toggle__bar"></span>
    </span>`;

  /* ---- Panel (debajo de la página) -------------------------------------- */
  const ext = href => /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '';
  const smallList = items => `<ul class="unav__list is--small">${items.map(i =>
    `<li data-reveal-s><a class="unav__link-small" href="${esc(i.href)}"${ext(i.href)} data-menu-link>${esc(i.label)}</a></li>`).join('')}</ul>`;

  const menu = document.createElement('nav');
  menu.className = 'unav';
  menu.id = 'menu';
  menu.setAttribute('aria-label', 'Menú principal');
  menu.setAttribute('data-underlay-nav-menu', '');
  menu.setAttribute('data-lenis-prevent', '');
  menu.innerHTML = `
    <div class="unav__inner">
      <ul class="unav__list">${titles.map(t => `
        <li data-reveal-l><a class="unav__link-large" href="${esc(t.href)}" data-menu-link${t.current}><span class="unav__link-label">${esc(t.label)}</span></a></li>`).join('')}
      </ul>
      <div class="unav__bottom">
        <div class="unav__bottom-col">
          <div data-reveal-s><span class="unav__link-small is--faded">Redes</span></div>
          ${smallList(socials)}
        </div>
        <div class="unav__bottom-col">
          <div data-reveal-s><span class="unav__link-small is--faded">Contacto</span></div>
          ${smallList(contact)}
        </div>
        <div class="unav__bottom-border"></div>
      </div>
    </div>`;

  /* ---- Velo + marco que viajan con la página ---------------------------- */
  const overlay = document.createElement('div');
  overlay.className = 'unav-overlay';
  overlay.setAttribute('data-underlay-nav-overlay', '');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div class="unav-overlay__dark"></div>
    <div class="unav-overlay__borders">
      <div class="unav-overlay__row"><div class="unav-overlay__border"></div><div class="unav-overlay__corner"></div></div>
      <div class="unav-overlay__row"><div class="unav-overlay__corner is--bottom"></div><div class="unav-overlay__border"></div></div>
    </div>`;

  oldMenu.replaceWith(menu);
  menu.after(overlay);

  /* La «página» que se desplaza: los hijos directos del body en flujo
     (main, franja, footer…). Lo fijo/absoluto se queda donde está. */
  const SKIP = 'script, style, template, link, noscript, .nav, .unav, .unav-overlay';
  const mainEls = [...document.body.children].filter(el => {
    if (el.matches(SKIP)) return false;
    const pos = getComputedStyle(el).position;
    return pos !== 'fixed' && pos !== 'absolute';
  });
  mainEls.forEach(el => {
    el.setAttribute('data-main', '');
    /* Sin fondo propio se vería el panel a través: se rellena con el de la página */
    if (getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)') el.setAttribute('data-main-fill', '');
  });

  /* ---- Scroll de cabecera: titulares fuera, botón dentro ---------------- */
  const THRESHOLD = 40;
  let compact = null;
  let isOpen = false;
  const updateHeader = () => {
    const c = scrollY > THRESHOLD;
    if (c !== compact) {
      compact = c;
      nav.classList.toggle('is-compact', c);
    }
    center.toggleAttribute('inert', c || isOpen);
  };
  addEventListener('scroll', updateHeader, { passive: true });
  addEventListener('pageshow', e => { if (e.persisted) { compact = null; updateHeader(); } });
  updateHeader();

  /* ---- Foco, inert y bloqueo de scroll ---------------------------------- */
  menu.inert = true;
  const FOCUSABLE_SEL = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const getMenuFocusables = () => [...menu.querySelectorAll(FOCUSABLE_SEL)];

  const OUTSIDE_SEL = '[data-main], .nav__logo, .nav__center, .nav__actions > nav';
  let savedInert = [];
  const setOutsideInert = lock => {
    if (lock) {
      const els = [...document.querySelectorAll(OUTSIDE_SEL)];
      savedInert = els.map(el => ({ el, wasInert: el.inert }));
      els.forEach(el => { el.inert = true; });
    } else {
      savedInert.forEach(({ el, wasInert }) => {
        el.inert = el.classList.contains('nav__center') ? nav.classList.contains('is-compact') : wasInert;
      });
      savedInert = [];
    }
  };

  /* html.unav-active: de que empieza a abrirse a que termina de cerrarse */
  const setActive = on => {
    root.classList.toggle('unav-active', on);
    if (on) {
      root.style.setProperty('--sbw', `${innerWidth - root.clientWidth}px`);
      root.style.overflow = 'hidden';
      window.accLenis?.stop();
    } else {
      root.style.removeProperty('--sbw');
      root.style.overflow = '';
      window.accLenis?.start();
      window.gsap?.set([...mainEls, overlay], { clearProps: 'transform' });
      window.gsap?.set(btn, { clearProps: 'color,backgroundColor' });
    }
  };

  /* ---- Timeline (Osmo · Fixed Underlay Navigation) ---------------------- */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tl = null;
  let enterEndTime = 0;
  let readClosed = () => {};

  if (window.gsap) {
    if (window.CustomEase) {
      gsap.registerPlugin(CustomEase);
      CustomEase.create('energy', 'M0,0 C0.32,0.72 0,1 1,1');
    }
    const ENERGY = window.CustomEase ? 'energy' : 'expo.out';

    const dark = overlay.querySelector('.unav-overlay__dark');
    const rows = overlay.querySelectorAll('.unav-overlay__row');
    const corners = overlay.querySelectorAll('.unav-overlay__corner');
    const labels = btn.querySelectorAll('.unav-toggle__label');
    const bars = btn.querySelectorAll('.unav-toggle__bar');
    const large = menu.querySelectorAll('[data-reveal-l]');
    const small = menu.querySelectorAll('[data-reveal-s]');
    const border = menu.querySelector('.unav__bottom-border');
    const slide = [...mainEls, overlay];
    const shift = () => -menu.offsetWidth;

    /* Colores del botón: los cerrados se leen al abrir (cambian con la zona) */
    let closedColor = '', closedBg = '';
    readClosed = () => {
      const cs = getComputedStyle(btn);
      closedColor = cs.color; closedBg = cs.backgroundColor;
    };
    readClosed();
    const openColor = getComputedStyle(menu).color;
    const openBg = 'rgba(0, 0, 0, 0)';

    gsap.set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
    gsap.set(dark, { autoAlpha: 0 });
    gsap.set(labels, { yPercent: 0 });
    gsap.set(bars, { y: 0, rotation: 0 });
    gsap.set(border, { scaleX: 0 });
    gsap.set(rows[0], { yPercent: -100 });
    gsap.set(rows[1], { yPercent: 100 });
    gsap.set(corners, { scale: 0 });

    tl = gsap.timeline({
      paused: true,
      defaults: { ease: ENERGY, easeReverse: 'power2.inOut' },
      onComplete: () => setActive(false),          /* fin de la salida */
      onReverseComplete: () => setActive(false),   /* entrada rebobinada */
    });

    /* Entrada */
    tl.set(overlay, { visibility: 'visible', pointerEvents: 'auto' }, 0)
      .to(slide, { x: shift, duration: 0.7 }, 0)
      .to(dark, { autoAlpha: 1, duration: 0.5 }, 0)
      .to(corners, { scale: 1, duration: 0.5 }, 0)
      .to(rows, { yPercent: 0, duration: 0.5 }, 0)
      .to(labels, { yPercent: -100, duration: 0.4 }, 0)
      .to(btn, { color: openColor, backgroundColor: openBg, duration: 0.4 }, 0)
      .to(bars[0], { y: '0.25em', rotation: 45, duration: 0.35, ease: 'back.out(1.4)', easeReverse: 'power3.out' }, 0.05)
      .to(bars[1], { y: '-0.25em', rotation: -45, duration: 0.35, ease: 'back.out(1.4)', easeReverse: 'power3.out' }, 0.05)
      .fromTo(large, { autoAlpha: 0, xPercent: 25 }, { autoAlpha: 1, xPercent: 0, duration: 0.7, stagger: 0.05 }, 0)
      .fromTo(small, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, stagger: 0.03, ease: 'power3.out' }, 0.3)
      .fromTo(border, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, autoAlpha: 1, duration: 0.5 }, '<');

    enterEndTime = tl.duration();
    tl.addPause();

    /* Salida */
    tl.to([...large, ...small, border], { autoAlpha: 0, duration: 0.3 })
      .to(slide, { x: 0, duration: 0.6 }, '<')
      .to(dark, { autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, '<')
      .to(corners, { scale: 0, duration: 0.5 }, '<')
      .to(rows[0], { yPercent: -100, duration: 0.5 }, '<')
      .to(rows[1], { yPercent: 100, duration: 0.5 }, '<')
      .to(btn, { color: () => closedColor, backgroundColor: () => closedBg, duration: 0.25 }, '<+=0.1')
      .to(labels, { yPercent: 0, duration: 0.25, ease: 'power3.in' }, '<')
      .to(bars, { y: 0, rotation: 0, duration: 0.25, ease: 'power3.in' }, '<')
      .set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
  }

  /* ---- Abrir / cerrar --------------------------------------------------- */
  function toggle(open = !isOpen, opts = {}) {
    if (open === isOpen) return;
    isOpen = open;
    /* Colores «cerrado» del botón (cambian con la zona): se leen antes de marcarlo
       abierto. Si aún no había terminado de cerrarse, ya están grabados. */
    if (open && !root.classList.contains('unav-active')) {
      window.gsap?.set(btn, { clearProps: 'color,backgroundColor' });
      readClosed();
    }

    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.setAttribute('data-menu-status', open ? 'open' : '');
    menu.inert = !open;
    setOutsideInert(open);
    center.toggleAttribute('inert', compact || open);

    if (open) setActive(true);

    if (!tl) { if (!open) setActive(false); }
    else if (reduced) {
      tl.invalidate();
      tl.pause(open ? enterEndTime : tl.duration());
      if (!open) setActive(false);
    } else if (open) {
      tl.invalidate();
      if (tl.time() >= enterEndTime) tl.timeScale(1).restart();
      else tl.timeScale(1).play();
    } else {
      if (tl.time() < enterEndTime) tl.timeScale(1).reverse();
      else tl.timeScale(1).play();
    }

    if (open) {
      menu.scrollTop = 0;
      /* Los titulares arrancan ocultos (autoAlpha 0): se enfoca en cuanto aparecen */
      setTimeout(() => { if (isOpen) menu.querySelector('.unav__link-large')?.focus({ preventScroll: true }); }, 80);
    } else if (opts.restoreFocus !== false) {
      const btnHidden = matchMedia('(min-width: 1024px)').matches && !nav.classList.contains('is-compact');
      ((btnHidden && nav.querySelector('.nav__center a, .nav__logo')) || btn).focus({ preventScroll: true });
    }
  }

  btn.addEventListener('click', () => toggle());
  overlay.addEventListener('click', () => { if (isOpen) toggle(false); });
  menu.querySelectorAll('[data-menu-link]').forEach(a => {
    a.addEventListener('click', () => toggle(false, { restoreFocus: false }));
  });

  addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      toggle(false);
      btn.focus({ preventScroll: true });
      return;
    }
    if (e.key === 'Tab') {
      const cycle = [btn, ...getMenuFocusables()];
      const idx = cycle.indexOf(document.activeElement);
      const last = cycle.length - 1;
      e.preventDefault();
      const next = idx === -1 ? (e.shiftKey ? last : 0) : (idx + (e.shiftKey ? -1 : 1) + cycle.length) % cycle.length;
      cycle[next].focus({ preventScroll: true });
    }
  });

  /* Al cambiar el tamaño: el desplazamiento depende del ancho del panel */
  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!tl) return;
      if (isOpen) gsap.set([...mainEls, overlay], { x: -menu.offsetWidth });
      else tl.invalidate();
    }, 150);
  });

  /* Restauración desde bfcache: siempre cerrado */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    if (isOpen) toggle(false, { restoreFocus: false });
    tl?.pause(0);
    setActive(false);
    root.style.removeProperty('--page-tint');
    window.accLenis?.resize();
  });
})();
