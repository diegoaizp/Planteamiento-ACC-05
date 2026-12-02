/* =========================================================================
   ACC — Acordeón (componente compartido, css/acordeon.css)
   El de «Nuestras marcas» de Grupo ACC (js/grupo-v3.js) sin el tinte de
   página, para cualquier lista [data-acordeon] (Nosotros, Servicios):
   · Una fila abierta a la vez. Sin hash, todas plegadas.
   · Un #ancla a una fila (al cargar, al pulsar un enlace de esta misma
     página — menú incluido — o al cambiar el hash) la abre y baja hasta ella.
   · Las cerradas llevan `inert`: el tabulador no entra en su contenido.
   · Sin js (sin la clase .g3-js en <html>), todas abiertas.
   ========================================================================= */
(() => {
  'use strict';

  const OFFSET = 110;   // hueco para la cabecera

  /* ---- Segundo nivel (Servicios: subservicios, .g3-subs[data-subs]) -------
     Cada subservicio despliega su texto; uno abierto a la vez por servicio.
     Todos plegados al cargar; sin js, todos abiertos. */
  const setSub = (sub, open) => {
    sub.classList.toggle('is-open', open);
    sub.querySelector('.g3-sub__head').setAttribute('aria-expanded', String(open));
    sub.querySelector('.g3-sub__panel').inert = !open;
  };
  document.querySelectorAll('[data-subs]').forEach(list => {
    const subs = [...list.querySelectorAll('.g3-sub')];
    subs.forEach(sub => {
      setSub(sub, false);
      sub.querySelector('.g3-sub__head').addEventListener('click', () => {
        const open = !sub.classList.contains('is-open');
        subs.forEach(s => setSub(s, open && s === sub));
        clearTimeout(list._t);
        list._t = setTimeout(() => window.accLenis?.resize?.(), 500);
      });
    });
  });

  document.querySelectorAll('[data-acordeon]').forEach(list => {
    const items = [...list.querySelectorAll('.g3-brand')];
    if (!items.length) return;

    const panelOf = it => it.querySelector('.g3-brand__panel');
    const headOf = it => it.querySelector('.g3-brand__head');

    // Al cambiar la altura de la página, que Lenis recalcule su límite
    let resizeT = null;
    const relayout = () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => window.accLenis?.resize?.(), 700);
    };

    const set = (it, open) => {
      it.classList.toggle('is-open', open);
      headOf(it).setAttribute('aria-expanded', String(open));
      panelOf(it).inert = !open;
      // Al plegar un servicio se pliegan también sus subservicios
      if (!open) it.querySelectorAll('.g3-sub').forEach(sub => setSub(sub, false));
    };
    const openOnly = target => { items.forEach(it => set(it, it === target)); relayout(); };

    // Dónde quedará la fila cuando acaben los acordeones: a su posición actual
    // se le resta lo que miden los paneles de encima que se van a cerrar. Se
    // mide ANTES de abrir y cerrar (si no, Lenis apunta a una posición que se mueve)
    const finalY = target => {
      let shrink = 0;
      for (const it of items) {
        if (it === target) break;
        shrink += panelOf(it).getBoundingClientRect().height;
      }
      return scrollY + target.getBoundingClientRect().top - shrink - OFFSET;
    };
    const openAndGo = target => {
      const y = finalY(target);
      openOnly(target);
      const lenis = window.accLenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else scrollTo({ top: y, behavior: window.accCore?.reduced ? 'auto' : 'smooth' });
    };

    const itemFor = hash => {
      if (!hash || hash.length < 2) return null;
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      return items.includes(el) ? el : null;
    };

    // Estado inicial: todas plegadas, salvo la del hash (abierta sin animación)
    const initial = itemFor(location.hash);
    list.classList.add('is-instant');
    openOnly(initial);
    requestAnimationFrame(() => requestAnimationFrame(() => list.classList.remove('is-instant')));
    if (initial) addEventListener('load', () => setTimeout(() => openAndGo(initial), 300), { once: true });

    // Cabeceras de fila
    items.forEach(it => {
      headOf(it).addEventListener('click', () => {
        if (it.classList.contains('is-open')) { set(it, false); relayout(); }
        else openOnly(it);
      });
    });

    // Enlaces a una fila de esta misma página (menú incluido). En document y en
    // burbuja: el enlace ya ha avisado a menu.js (que cierra el menú) y se corta
    // antes de llegar a window, donde Lenis (anchors: true) haría su propio salto
    document.addEventListener('click', e => {
      if (e.defaultPrevented) return;
      const a = e.target.closest?.('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname) return;
      const it = itemFor(url.hash);
      if (!it) return;
      e.preventDefault();
      e.stopPropagation();
      history.replaceState(null, '', url.hash);
      // Si el menú está abierto, se cierra primero (menu.js escucha [data-menu-link])
      setTimeout(() => openAndGo(it), a.closest('[data-menu]') ? 450 : 0);
    });

    addEventListener('hashchange', () => {
      const it = itemFor(location.hash);
      if (it) openAndGo(it);
    });
  });
})();
