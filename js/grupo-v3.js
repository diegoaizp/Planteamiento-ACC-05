/* =========================================================================
   ACC — Grupo ACC (grupo-acc.html; hasta el 27 nov., grupo-acc-v3.html)
   Acordeón de «Nuestras marcas» (como la lista de servicios de basar.studio):
   · Una marca abierta a la vez. Sin hash, todas plegadas.
   · #acc, #acc-ecommerce, #acc-experience, #lurnova, #solidkey abren la suya
     (al cargar, desde el índice del hero y al cambiar el hash).
   · Las cerradas llevan `inert`: el tabulador no entra en su contenido.
   · Sin js (sin la clase .g3-js en <html>), todas abiertas.
   · Tinte de página: la marca desplegada colorea toda la página (ver abajo).
   · Hero: «valor» con fotos que se suceden y tinte de página, como Nosotros.
   ========================================================================= */
(() => {
  'use strict';

  const brands = [...document.querySelectorAll('.g3-brand')];
  if (!brands.length) return;

  const OFFSET = 110;   // hueco para la cabecera
  const panelOf = b => b.querySelector('.g3-brand__panel');

  const set = (brand, open) => {
    brand.classList.toggle('is-open', open);
    brand.querySelector('.g3-brand__head').setAttribute('aria-expanded', String(open));
    panelOf(brand).inert = !open;
  };

  // Dónde quedará la fila cuando acaben los acordeones: a su posición actual se
  // le resta lo que miden los paneles de encima que se van a cerrar. Se mide
  // ANTES de abrir y cerrar (si no, Lenis apunta a una posición que se mueve).
  const finalY = target => {
    let shrink = 0;
    for (const b of brands) {
      if (b === target) break;
      shrink += panelOf(b).getBoundingClientRect().height;
    }
    return scrollY + target.getBoundingClientRect().top - shrink - OFFSET;
  };

  /* ---- Tinte de página ----------------------------------------------------
     Con una marca desplegada y a la vista, toda la página toma su color
     (data-tint → --page-tint en <html>, como el resto del sitio). «A la vista»
     se mide por posición, no por proporción (la ficha puede abrirse por debajo
     de la pantalla y la proporción visible bajaría al crecer):
     · la fila asoma al menos 60 px por abajo (top < alto − 60), y
     · el final de la ficha sigue por debajo del 30 % superior de la pantalla.
     Así se tiñe al desplegar esté donde esté la fila y se apaga al alejarse
     de ella hacia arriba o hacia abajo.
     El estado se vuelve a mirar al hacer scroll y en cada fotograma mientras
     los paneles se abren o cierran (la ficha crece y cambia la medida).
     Con data-ink="light" (azul marino) el texto pasa a blanco
     (html.g3-ink-light) y la cabecera, a su tema oscuro. */
  const PEEK = 60, TOP_ZONE = 0.3;
  const root = document.documentElement;
  const shown = el => {
    const r = el.getBoundingClientRect();
    return r.top < innerHeight - PEEK && r.bottom > innerHeight * TOP_ZONE;
  };
  const themed = [...document.querySelectorAll('.g3 [data-theme], .g3-cta[data-theme]')];
  /* Secciones con data-tint propio («¿Qué significa eso para nuestros
     clientes?»): tiñen la página mientras cruzan el centro de la pantalla,
     como Noticias en la home. La marca desplegada y a la vista manda. */
  const tintSecs = [...document.querySelectorAll('.g3-sec[data-tint]')];
  const atMiddle = el => {
    const r = el.getBoundingClientRect(), mid = innerHeight * 0.5;
    return r.top <= mid && r.bottom > mid;
  };
  let tinted;   // undefined: la primera llamada siempre aplica el estado
  let hoverWord = null;   // palabra subrayada del hero bajo el puntero: manda sobre todo
  const updateTint = () => {
    const open = brands.find(b => b.classList.contains('is-open'));
    const on = hoverWord || (open && shown(open) ? open : null) || tintSecs.find(atMiddle) || null;
    if (on === tinted) return;
    tinted = on;
    const tint = on && (on.dataset.bg || on.dataset.tint);
    if (tint) root.style.setProperty('--page-tint', tint);
    else root.style.removeProperty('--page-tint');
    const light = !!on && on.dataset.ink === 'light';
    root.classList.toggle('g3-ink-light', light);
    themed.forEach(s => { s.dataset.theme = light ? 'dark' : 'light'; });
    window.accCore?.updateNavTheme?.();
  };
  addEventListener('scroll', updateTint, { passive: true });
  addEventListener('resize', updateTint, { passive: true });

  /* ---- Palabra subrayada del hero («valor») ------------------------------
     Como Nosotros (js/nosotros.js): al pasar, sus fotos se suceden cada
     280 ms y toda la página toma su color (data-bg). En táctil, al tocar. */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  document.querySelectorAll('.g3-hero [data-gif]').forEach(word => {
    const imgs = [...word.querySelectorAll('img')];
    let j = 0, timer = null;
    const start = () => {
      hoverWord = word; updateTint();
      if (timer || reduced || imgs.length < 2) return;
      timer = setInterval(() => {
        imgs[j].classList.remove('is-active');
        j = (j + 1) % imgs.length;
        imgs[j].classList.add('is-active');
      }, 280);
    };
    const stop = () => {
      clearInterval(timer); timer = null;
      if (hoverWord === word) { hoverWord = null; updateTint(); }
    };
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

  // Mientras dura el acordeón (--dur-slow, 0,6 s), comprobar en cada fotograma
  let settleUntil = 0;
  const settle = () => {
    const running = settleUntil > performance.now();
    settleUntil = performance.now() + 800;
    if (running) return;
    (function loop() {
      updateTint();
      if (performance.now() < settleUntil) requestAnimationFrame(loop);
    })();
  };

  const openOnly = target => { brands.forEach(b => set(b, b === target)); settle(); };

  // Abre la marca y baja hasta ella
  const openAndGo = target => {
    const y = finalY(target);
    openOnly(target);
    const lenis = window.accLenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else scrollTo({ top: y, behavior: window.accCore?.reduced ? 'auto' : 'smooth' });
  };

  const fromHash = () => brands.find(b => '#' + b.id === location.hash);

  // Estado inicial: todas plegadas, salvo la del hash si lo hay
  openOnly(fromHash() || null);

  // Cabeceras de fila
  brands.forEach(brand => {
    brand.querySelector('.g3-brand__head').addEventListener('click', () => {
      const open = !brand.classList.contains('is-open');
      if (open) openOnly(brand); else { set(brand, false); settle(); }
    });
  });

  // Índice del hero: abre la marca y baja hasta ella
  document.querySelectorAll('.g3-tile[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const brand = document.querySelector(a.getAttribute('href'));
      if (!brand || !brands.includes(brand)) return;
      e.preventDefault();
      e.stopPropagation();   // que Lenis (anchors: true) no haga su propio salto sin margen
      history.replaceState(null, '', a.getAttribute('href'));
      openAndGo(brand);
      brand.querySelector('.g3-brand__head').focus({ preventScroll: true });
    });
  });

  addEventListener('hashchange', () => {
    const brand = fromHash();
    if (brand) openAndGo(brand);
  });

  // Con hash al cargar: la marca ya está abierta; se baja cuando la página está
  // pintada y el panel ha terminado de abrirse
  const initial = fromHash();
  if (initial) addEventListener('load', () => setTimeout(() => openAndGo(initial), 650), { once: true });
})();
