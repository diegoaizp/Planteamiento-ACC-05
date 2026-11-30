/* =========================================================================
   NOSOTROS · GRUPO ACC en órbita (css/orbit.css)
   Las imágenes giran en una elipse alrededor del contenido centrado.
   «Presencia» (0 → 1) se suaviza en cada fotograma:
     · escala 0 → 1 desde el centro de cada imagen, siempre sobre su
       posición en la elipse (el radio no cambia: crecen y se recogen in situ)
   Entrada: puntero dentro de la sección (ratón) o sección a media pantalla
   (táctil). Salida: puntero fuera de la sección / sección fuera de pantalla.
   El bucle se para cuando no hay nada visible.
   ========================================================================= */
(() => {
  'use strict';
  const sec = document.querySelector('[data-orbit]');
  if (!sec) return;
  const stage = sec.querySelector('.orbit__stage');
  const items = [...sec.querySelectorAll('.orbit__item')];
  if (!stage || !items.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const TURN_MS = 46000;              // una vuelta completa
  const EASE_IN = 0.075, EASE_OUT = 0.09;   // suavizado de la presencia (entrar / salir)
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  // Reparto de partida: como en la referencia, no del todo regular
  const phase = items.map((_, i) => (i / items.length) * Math.PI * 2 + [0.15, -0.1, 0.2, -0.05, 0.1][i % 5]);

  let target = 0, presence = 0, angle = -Math.PI / 2, last = 0, raf = 0;
  let geo = null;

  const measure = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    // Las imágenes miden lo que en la referencia a 1325 px de ancho (con tope abajo)
    const k = Math.max(0.48, Math.min(1.1, w / 1325));
    stage.style.setProperty('--k', k.toFixed(3));
    const sizes = items.map(it => ({ w: it.offsetWidth, h: it.offsetHeight }));
    const maxW = Math.max(...sizes.map(s => s.w)), maxH = Math.max(...sizes.map(s => s.h));
    // Elipse más abierta hacia los lados que en la referencia (≈ 1240 px de ancho a 1325,
    // antes 860); el tope w/2 − maxW/2 evita que las imágenes se salgan del escenario
    geo = { rx: Math.max(60, Math.min(w / 2 - maxW / 2, 620 * k)), ry: Math.max(60, h / 2 - maxH / 2) };
  };

  const render = () => {
    const p = easeOut(Math.min(1, Math.max(0, presence)));
    const s = p;
    items.forEach((it, i) => {
      const a = angle + phase[i];
      const x = Math.cos(a) * geo.rx, y = Math.sin(a) * geo.ry;
      it.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      it.style.opacity = p > 0 ? '1' : '0';
    });
  };

  const tick = now => {
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    presence += (target - presence) * (target > presence ? EASE_IN : EASE_OUT) * (dt / 16.7);
    if (Math.abs(target - presence) < 0.002) presence = target;
    if (!reduced) angle += (dt / TURN_MS) * Math.PI * 2;
    render();
    if (presence === 0 && target === 0) { raf = 0; last = 0; return; }
    raf = requestAnimationFrame(tick);
  };
  const set = on => {
    target = on ? 1 : 0;
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  };

  measure();
  render();
  addEventListener('resize', () => { measure(); render(); });

  // Ratón: entrar / salir de la franja
  sec.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') set(true); });
  sec.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') set(false); });

  // Al hacer scroll con el ratón quieto el navegador no siempre avisa de que el puntero
  // ha salido: se comprueba con la última posición conocida
  let px = -1, py = -1;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; } }, { passive: true });
  addEventListener('scroll', () => {
    if (!fine.matches || px < 0) return;
    const r = sec.getBoundingClientRect();
    const inside = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
    if (inside !== (target === 1)) set(inside);
  }, { passive: true });

  // Táctil (o sin ratón): por visibilidad
  const io = new IntersectionObserver(([en]) => {
    if (fine.matches) { if (!en.isIntersecting) set(false); return; }   // con ratón solo apaga al salir de pantalla
    set(en.intersectionRatio >= 0.5);
  }, { threshold: [0, 0.5] });
  io.observe(sec);
})();
