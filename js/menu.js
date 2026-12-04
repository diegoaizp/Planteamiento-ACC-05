/* =========================================================================
   ACC — Menú editorial a pantalla completa (todas las páginas)
   · Monta los titulares centrados en la cabecera (.nav__center) y el overlay
     editorial (.menu__stack.mb) a partir del marcado base del menú.
   · Al hacer scroll los titulares de la cabecera se retiran y entra la hamburguesa.
   · Abrir / cerrar con la hamburguesa ([data-menu-open]), Esc o cualquier enlace
     del menú. Bloquea el scroll de fondo (window.accLenis), marca el resto de
     la página como inert y cicla Tab / Shift+Tab dentro del modal.
   · Scroll suavizado propio (Lenis sobre el overlay) y cierre al forzar scroll.
   Debe cargarse antes de js/main.js (la intro de la home anima [data-nav-item]).
   ========================================================================= */
(() => {
  const root = document.documentElement;
  const nav = document.querySelector('[data-nav]');
  const menu = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-open]');
  const oldStack = menu && menu.querySelector('.menu__stack');
  if (!nav || !menu || !btn || !oldStack) return;

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = el => el.textContent.replace(/\s+/g, ' ').trim();
  const cur = a => a.getAttribute('aria-current') === 'page' ? ' aria-current="page"' : '';

  /* ---- Datos del menú base ---------------------------------------------- */
  /* Páginas ocultas del menú (cabecera y overlay) sin tocar el marcado de cada
     página. 2 dic. 2026: Grupo ACC fuera de momento; su contenido (las marcas
     en acordeón) pasa a Nosotros. Para recuperarla, vaciar la lista. */
  const HIDDEN = [/grupo-acc/];
  const titles = [...oldStack.querySelectorAll('.menu__title a')]
    .filter(a => !HIDDEN.some(re => re.test(a.getAttribute('href'))))
    .map(a => ({ href: a.getAttribute('href'), label: txt(a), current: cur(a) }));
  const services = [...oldStack.querySelectorAll('.menu__services .menu-svc__name a')].map(a => ({
    href: a.getAttribute('href'), label: txt(a),
  }));
  const contact = [...oldStack.querySelectorAll('.menu__big a')].map(a => a.outerHTML);
  const address = [...oldStack.querySelectorAll('.menu__text .menu__mask')].map(txt);
  const socials = [...oldStack.querySelectorAll('.menu__links a')].map(a => a.outerHTML);

  /* ---- Cabecera: titulares en el centro (sin Contacto, que va a la derecha) */
  const center = document.createElement('nav');
  center.className = 'nav__center';
  center.setAttribute('aria-label', 'Secciones');
  center.innerHTML = '<ul>' + titles.filter(t => !/contacto/i.test(t.href)).map(t =>
    `<li data-nav-item><a href="${esc(t.href)}"${t.current}>${esc(t.label)}</a></li>`).join('') + '</ul>';
  nav.querySelector('.nav__actions').before(center);

  /* ---- Overlay editorial ------------------------------------------------ */
  const m = (inner, tag = 'span') => `<span class="menu__mask"><${tag}>${inner}</${tag}></span>`;
  /* Sin Contacto: los datos de contacto ya están en el pie del menú.
     Dos niveles de peso: Proyectos · Nosotros · Servicios al tamaño grande y,
     debajo y más pequeños, Grupo ACC · Talento · Noticias (y cualquier otro). */
  const MAIN = [/proyectos\.html/, /nosotros\.html/, /servicios\.html/];
  const SUB = [/grupo-acc/, /talento\.html/, /noticias\.html/];
  const rank = (t, set) => set.findIndex(re => re.test(t.href));
  const pool = titles.filter(t => !/contacto/i.test(t.href));
  const main = pool.filter(t => rank(t, MAIN) > -1).sort((a, b) => rank(a, MAIN) - rank(b, MAIN));
  const sub = pool.filter(t => rank(t, MAIN) === -1)
    .sort((a, b) => (rank(a, SUB) + 1 || 99) - (rank(b, SUB) + 1 || 99));
  const item = (t, sm) => {
    const isSvc = /servicios\.html/.test(t.href);
    const svc = isSvc && services.length
      ? `<div class="mb__svcs-wrap"><ul class="mb__svcs">${services.map(s =>
          `<li><span class="menu__mask"><a href="${esc(s.href)}" data-menu-link>${esc(s.label)}</a></span></li>`).join('')}</ul></div>`
      : '';
    return `<li class="mb__item${isSvc ? ' mb__item--svc' : ''}${sm ? ' mb__item--sm' : ''}">
      <a class="mb__title" href="${esc(t.href)}" data-menu-link${t.current}>${m(esc(t.label))}</a>${svc}</li>`;
  };
  const list = main.map(t => item(t, false)).join('')
    + (sub.length ? '<li class="mb__break" role="presentation" aria-hidden="true"></li>' : '')
    + sub.map(t => item(t, true)).join('');

  const stack = document.createElement('nav');
  stack.className = 'menu__stack mb';
  stack.setAttribute('aria-label', 'Menú');
  stack.innerHTML = `
    <ol class="mb__list">${list}</ol>
    <div class="mb__foot">
      <div class="mb__contact">${contact.map(h => `<span class="menu__mask">${h}</span>`).join('')}</div>
      <p class="mb__addr">${address.map(a => m(esc(a))).join('')}</p>
      <div class="mb__social">${socials.map(h => `<span class="menu__mask">${h}</span>`).join('')}</div>
    </div>`;
  oldStack.replaceWith(stack);
  menu.classList.add('menu--b');

  /* Retardos de entrada: titulares en cascada, servicios y pie detrás */
  stack.querySelectorAll('.mb__title .menu__mask > *').forEach((el, i) => el.style.setProperty('--d', `${60 + i * 55}ms`));
  stack.querySelectorAll('.mb__svcs .menu__mask > *').forEach((el, i) => el.style.setProperty('--d', `${260 + i * 30}ms`));
  stack.querySelectorAll('.mb__foot .menu__mask > *').forEach((el, i) => el.style.setProperty('--d', `${420 + i * 35}ms`));
  stack.querySelector('.mb__foot').style.setProperty('--d', '360ms');

  /* ---- Scroll de cabecera: titulares fuera, hamburguesa dentro ---------- */
  const THRESHOLD = 40;
  let compact = null;
  const updateHeader = () => {
    const c = scrollY > THRESHOLD;
    const menuOpen = menu.classList.contains('is-open');
    if (c !== compact) {
      compact = c;
      nav.classList.toggle('is-compact', c);
    }
    center.toggleAttribute('inert', c || menuOpen);
  };
  addEventListener('scroll', updateHeader, { passive: true });
  addEventListener('pageshow', e => { if (e.persisted) { compact = null; updateHeader(); } });
  updateHeader();

  /* ---- Semántica modal accesible ---------------------------------------- */
  const isOpen = () => menu.classList.contains('is-open');
  menu.removeAttribute('aria-hidden');
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-modal', 'true');
  if (!menu.getAttribute('aria-label')) menu.setAttribute('aria-label', 'Menú principal');
  menu.inert = !isOpen();

  const FOCUSABLE_SEL = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const isVisible = el => {
    if (!el || el.inert || el.closest('[inert], [hidden]')) return false;
    let curEl = el;
    while (curEl && curEl !== document.body) {
      const cs = getComputedStyle(curEl);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      curEl = curEl.parentElement;
    }
    return true;
  };
  const getMenuFocusables = () => [...menu.querySelectorAll(FOCUSABLE_SEL)].filter(isVisible);

  const OUTSIDE_SEL = 'main, .strip, footer.footer, .nav__logo, .nav__center, .nav__actions > nav';
  let savedInert = [];
  const setOutsideInert = lock => {
    if (lock) {
      const els = [...document.querySelectorAll(OUTSIDE_SEL)];
      savedInert = els.map(el => ({ el, wasInert: el.inert }));
      els.forEach(el => { el.inert = true; });
    } else {
      savedInert.forEach(({ el, wasInert }) => {
        if (el.classList.contains('nav__center')) {
          el.inert = nav.classList.contains('is-compact');
        } else {
          el.inert = wasInert;
        }
      });
      savedInert = [];
    }
  };

  /* Scroll suavizado propio del menú: Lenis sobre el overlay, sutil (lerp 0.2) */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menuLenis = (!reduced && window.Lenis)
    ? new window.Lenis({ wrapper: menu, content: stack, lerp: 0.2, autoRaf: true })
    : null;

  /* ---- Cerrar forzando el scroll en el tope ----------------------------- */
  const WHEEL_CLOSE = 260;
  const TOUCH_CLOSE = 140;
  const atEnd = () => menu.scrollTop >= menu.scrollHeight - menu.clientHeight - 2;
  let pull = 0, armed = false, lastWheel = 0, relax = 0, touchY = null, leaveTimer = 0;

  const setPull = v => {
    pull = Math.max(0, v);
    const k = Math.min(pull / WHEEL_CLOSE, 1);
    stack.style.translate = k ? `0 ${(-k * 60).toFixed(1)}px` : '';
    stack.style.opacity = k ? String(1 - k * 0.4) : '';
  };

  const LEAVE_MS = 650;
  const closeMenu = () => {
    armed = false;
    if (reduced) { setPull(0); setMenu(false); return; }
    menu.classList.add('is-leaving');
    menu.removeAttribute('data-lenis-prevent');
    menuLenis?.stop();
    setMenu(false);
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      menu.setAttribute('data-lenis-prevent', '');
      menuLenis?.start();
      menu.style.transition = 'none';
      menu.classList.remove('is-leaving');
      stack.style.transition = 'none'; setPull(0);
      void menu.offsetHeight;
      menu.style.transition = ''; stack.style.transition = '';
    }, LEAVE_MS + 50);
  };

  menu.addEventListener('wheel', e => {
    if (!isOpen()) return;
    const now = performance.now();
    const gap = now - lastWheel;
    lastWheel = now;
    if (!atEnd() || e.deltaY <= 0) { armed = false; setPull(0); return; }
    if (!armed && gap > 180) armed = true;
    if (!armed) return;
    setPull(pull + e.deltaY * (e.deltaMode === 1 ? 16 : 1));
    if (pull >= WHEEL_CLOSE) { closeMenu(); return; }
    clearTimeout(relax);
    relax = setTimeout(() => setPull(0), 220);
  }, { passive: true });

  menu.addEventListener('touchstart', e => { touchY = atEnd() ? e.touches[0].clientY : null; }, { passive: true });
  menu.addEventListener('touchmove', e => {
    const y = e.touches[0].clientY;
    if (touchY === null) { if (atEnd()) touchY = y; return; }
    setPull((touchY - y) * WHEEL_CLOSE / TOUCH_CLOSE);
  }, { passive: true });
  const touchEnd = () => {
    if (touchY !== null && pull >= WHEEL_CLOSE) closeMenu(); else setPull(0);
    touchY = null;
  };
  menu.addEventListener('touchend', touchEnd);
  menu.addEventListener('touchcancel', touchEnd);

  /* ---- Abrir / cerrar + foco e inert ------------------------------------ */
  function setMenu(open, opts = {}) {
    const restoreFocus = opts.restoreFocus !== false;
    if (open === isOpen()) return;
    if (open) {
      clearTimeout(leaveTimer);
      menu.classList.remove('is-leaving');
      menu.setAttribute('data-lenis-prevent', '');
      root.style.setProperty('--sbw', `${innerWidth - root.clientWidth}px`);
    } else {
      root.style.removeProperty('--sbw');
    }

    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    setOutsideInert(open);

    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    root.style.overflow = open ? 'hidden' : '';

    const lenis = window.accLenis;
    if (lenis) open ? lenis.stop() : lenis.start();

    if (open) {
      if (menuLenis) { menuLenis.start(); menuLenis.resize(); menuLenis.scrollTo(0, { immediate: true, force: true }); }
      else menu.scrollTop = 0;
      const firstLink = menu.querySelector('.mb__title');
      const target = (firstLink && isVisible(firstLink)) ? firstLink : getMenuFocusables()[0];
      if (target) target.focus({ preventScroll: true });
    } else if (restoreFocus) {
      const burgerHiddenAtTop = matchMedia('(min-width: 1024px)').matches && !nav.classList.contains('is-compact');
      const fallback = burgerHiddenAtTop && nav.querySelector('.nav__center a, .nav__logo');
      (fallback || btn).focus({ preventScroll: true });
    }

    armed = false; clearTimeout(relax); setPull(0);
  }

  btn.addEventListener('click', () => setMenu(!isOpen()));
  menu.querySelectorAll('[data-menu-link]').forEach(a => {
    a.addEventListener('click', () => setMenu(false, { restoreFocus: false }));
  });

  addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setMenu(false, { restoreFocus: true });
      return;
    }
    if (e.key === 'Tab') {
      const links = getMenuFocusables();
      const cycle = isVisible(btn) ? [btn, ...links] : links;
      if (!cycle.length) { e.preventDefault(); return; }
      const active = document.activeElement;
      const idx = cycle.indexOf(active);
      const first = cycle[0];
      const second = cycle[1] || first;
      const last = cycle[cycle.length - 1];

      if (idx === -1) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus({ preventScroll: true });
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && active === btn) {
        e.preventDefault();
        second.focus({ preventScroll: true });
      } else if (e.shiftKey && cycle[0] === btn && active === second) {
        e.preventDefault();
        btn.focus({ preventScroll: true });
      }
    }
  });

  /* Restauración desde bfcache */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    clearTimeout(leaveTimer);
    if (isOpen()) {
      setMenu(false, { restoreFocus: false });
    } else {
      menu.classList.remove('is-leaving');
      menu.inert = true;
      setOutsideInert(false);
    }
    root.style.overflow = '';
    root.style.removeProperty('--sbw');
    root.style.removeProperty('--page-tint');
    if (window.accLenis) {
      window.accLenis.start();
      window.accLenis.resize();
    }
  });
})();
