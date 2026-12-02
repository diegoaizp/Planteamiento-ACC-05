/* =========================================================================
   ACC — Servicios
   Va después de caso.js, que ya pone Lenis, nav, franja, parallax (data-par),
   reveal y vídeos perezosos. Aquí gestiona las palabras destacadas ([data-gif],
   protegidas contra doble enlace cuando convive con nosotros.js) y el tinte de
   página mientras algún servicio cruza el centro de la pantalla (data-svc-tint).
   El acordeón de servicios va en js/acordeon.js (componente compartido).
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

