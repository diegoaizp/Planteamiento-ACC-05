/* =========================================================================
   ACC — Nosotros 2 · juego de la palabra «Cambiar»
   Va después de nosotros.js (que ya lleva gifs, tinte de Valores y equipo).

   Solo «Cambiar» y solo al pasar el cursor por sus letras: cada letra
   tocada cambia un momento de la sans a la serif y vuelve. Nada automático
   ni ligado al scroll. En táctil, lo mismo al pasar el dedo por la palabra.
   Movimiento reducido: la palabra no se toca.
   ========================================================================= */
(() => {
  'use strict';

  const word = document.querySelector('[data-change-word]');
  if (!word || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---- Partir la palabra en letras (el lector de pantalla lee el titular) */
  const text = word.textContent;
  word.textContent = '';
  const letters = [...text].map(ch => {
    const l = document.createElement('span');
    l.className = 'n2-l';
    l.textContent = ch;
    l.setAttribute('aria-hidden', 'true');
    word.appendChild(l);
    return l;
  });
  // Texto accesible: la palabra entera, oculta a la vista
  const sr = document.createElement('span');
  sr.textContent = text;
  sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  word.appendChild(sr);

  /* ---- Cambiar una letra un momento ------------------------------------- */
  const timers = new Map();
  const set = (l, serif) => {
    if (l.classList.contains('is-serif') === serif) return;
    l.classList.toggle('is-serif', serif);
    l.animate(
      [{ transform: 'translateY(0.08em) scale(0.92)', opacity: 0.35 }, { transform: 'none', opacity: 1 }],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  };
  const flip = l => {
    set(l, true);
    clearTimeout(timers.get(l));
    timers.set(l, setTimeout(() => set(l, false), 900 + Math.random() * 700));
  };

  word.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const l = e.target.closest('.n2-l');
    if (l) flip(l);
  });

  // Táctil: el dedo «pinta» las letras por las que pasa (sin bloquear el scroll)
  let last = null;
  const touchFlip = e => {
    const t = e.touches[0];
    if (!t) return;
    const l = document.elementFromPoint(t.clientX, t.clientY)?.closest('.n2-l');
    if (l && l !== last && letters.includes(l)) flip(l);
    last = l;
  };
  word.addEventListener('touchstart', touchFlip, { passive: true });
  word.addEventListener('touchmove', touchFlip, { passive: true });
  word.addEventListener('touchend', () => { last = null; }, { passive: true });
})();
