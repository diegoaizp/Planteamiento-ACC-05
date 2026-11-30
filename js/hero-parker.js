/* =========================================================================
   ACC — Hero «Parker» (index.html)
   Estilos en css/hero-parker.css. Usa el bucle de js/core.js (accCore.onTick)
   y para Lenis mientras el reel está abierto.
   1) Frase: carrusel por palabras del claim («Cambian las tecnologías.» → …
      → «¿Por qué seguir haciendo lo mismo?»), en la serif de --font-display (Nib Pro por defecto). Se
      ajusta al mayor cuerpo con el que la línea más ancha de todas cabe y
      el reel en miniatura se ve entero en el primer pantallazo.
   2) Scroll (≥810): el hero está fijo (sticky); el reel sube al ritmo de la
      página por encima de la frase. La hoja del manifiesto lo tapa después.
   3) Ratón: la frase se queda quieta y funde sus contornos bajo el puntero
      (filtro #phero-fusion); el reel se desplaza ±12px según la altura del puntero.
   5) Reel: clic → se abre a pantalla completa (FLIP) con sonido. Esc, clic
      fuera o hacer scroll hacia abajo lo devuelve a su sitio.
   6) Intro: logo, frase (las palabras suben en su máscara), reel (sube desde fuera de pantalla) y
      botones de la nav (bajan), escalonados. Sin bloquear el scroll.
   ========================================================================= */
(() => {
  'use strict';

  const hero = document.querySelector('[data-phero]');
  if (!hero) return;

  const root = document.documentElement;
  const core = window.accCore || null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const isMobile = () => innerWidth < 810;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // 05: admite valores calc() (--pad del contenedor de 1600 px): se resuelven con una sonda
  const cssPx = (el, name) => {
    const raw = getComputedStyle(el).getPropertyValue(name).trim();
    if (/^-?[\d.]+(px)?$/.test(raw)) return parseFloat(raw) || 0;
    const probe = document.createElement('div');
    probe.style.cssText = `position:absolute;left:0;top:0;height:0;visibility:hidden;width:var(${name})`;
    document.body.appendChild(probe);
    const v = probe.getBoundingClientRect().width;
    probe.remove();
    return v || 0;
  };
  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const EASE_LB = 'cubic-bezier(0.77, 0, 0.175, 1)';   // la misma curva que usa Parker en su apertura

  const wrap = hero.parentElement;
  const copy = hero.querySelector('[data-phero-copy]');
  const shift = hero.querySelector('[data-phero-shift]');
  const scrollEl = hero.querySelector('[data-phero-scroll]');
  const par = hero.querySelector('[data-phero-par]');
  const media = hero.querySelector('[data-phero-media]');
  const video = media.querySelector('video');
  const cursor = media.querySelector('[data-phero-cursor]');
  const sheet = document.querySelector('[data-phero-sheet]');
  const cueEl = hero.querySelector('[data-phero-cue]');
  const CUE_ROOM = 104;   // alto mínimo de la franja bajo el reel para la invitación a hacer scroll (≥810)
  const CUE_FADE = 80;    // px de scroll en los que se apaga

  // Reel: 16:9 en desktop / tablet, 4:5 en móvil (se elige antes de que empiece a descargar)
  video.src = isMobile() ? video.dataset.srcMobile : video.dataset.srcDesktop;
  if (!reduced) video.play().catch(() => {});

  /* -----------------------------------------------------------------------
     1 · FRASE — carrusel por palabras (mismo juego que el hero de index-2.html).
     «Cambian» se queda y cambia el final; hacia el cierre («¿Por qué seguir
     haciendo lo mismo?») y de vuelta, sale toda la frase y luego entra la nueva.
     Desktop / tablet: 2 líneas. Móvil: 3 líneas (cuerpo mayor). Todas las frases
     de un tamaño tienen las mismas líneas: el reel de debajo nunca se mueve.
     ----------------------------------------------------------------------- */
  const CLAIMS = {
    desk: [
      ['Cambian', 'las tecnologías.'],
      ['Cambian', 'los canales.'],
      ['Cambian', 'los comportamientos.'],
      ['Cambian', 'las reglas.'],
      ['¿Por qué seguir', 'haciendo lo mismo?'],
    ],
    mob: [
      ['Cambian', 'las', 'tecnologías.'],
      ['Cambian', 'los', 'canales.'],
      ['Cambian', 'los', 'comportamientos.'],
      ['Cambian', 'las', 'reglas.'],
      ['¿Por qué', 'seguir haciendo', 'lo mismo?'],
    ],
  };
  const claimSet = () => (isMobile() ? CLAIMS.mob : CLAIMS.desk);
  const CLOSE_IDX = CLAIMS.desk.length - 1;
  const WORD_STAGGER = 30;        // desfase entre palabras
  const SWAP_MS = 520;            // duración de cada cambio (= --phero-swap en css)
  const HOLD = 900;               // cada frase («las tecnologías.», «los canales.»…) se queda un momento
  const HOLD_BEFORE_CLOSE = 1300; // pausa algo mayor en «Cambian las reglas.», antes de la pregunta
  const CLOSE_GAP = 60;           // respiro entre la salida completa y la entrada del cierre
  const HOLD_CLOSE = 3500;        // la pregunta final se queda para digerirla
  const wait = ms => new Promise(r => setTimeout(r, ms));

  let claimIdx = reduced ? CLOSE_IDX : 0;   // con «reducir movimiento»: solo la pregunta, fija
  let lines = [];
  let bp = isMobile();

  const makeSlot = (text, cls = '') => {
    const s = document.createElement('span');
    s.className = 'phero__slot ' + cls;
    s.dataset.text = text;
    text.split(' ').forEach((w, i) => {
      if (i) s.append(' ');
      const el = document.createElement('span');
      el.className = 'phero__w';
      el.textContent = w;
      s.append(el);
    });
    return s;
  };
  const stagger = (slot, offset = 0) => [...slot.children].forEach((w, i) => { w.style.transitionDelay = offset + i * WORD_STAGGER + 'ms'; });
  const setH = line => line.style.setProperty('--h', line.offsetHeight + 'px');
  const buildLines = hidden => {
    const texts = claimSet()[claimIdx];
    lines = texts.map(t => {
      const l = document.createElement('span');
      l.className = 'phero__line';
      l.setAttribute('aria-hidden', 'true');
      l.appendChild(makeSlot(t, hidden ? 'is-below' : ''));
      return l;
    });
    shift.replaceChildren(...lines);
    lines.forEach(setH);
  };

  const swapLine = (line, text) => new Promise(resolve => {
    const old = line.lastElementChild;
    if (old && old.dataset.text === text) return resolve();
    const next = makeSlot(text, 'is-below');
    line.appendChild(next);
    setH(line);
    stagger(old); stagger(next);
    next.offsetWidth;   // reflow: fija el estado inicial antes de animar
    old.classList.add('is-above');
    next.classList.remove('is-below');
    const n = Math.max(old.children.length, next.children.length);
    setTimeout(() => { old.remove(); resolve(); }, SWAP_MS + n * WORD_STAGGER);
  });
  const sequentialSwap = async texts => {
    const olds = lines.map(l => l.lastElementChild);
    olds.forEach(o => { stagger(o); o.classList.add('is-above'); });
    await wait(SWAP_MS + Math.max(...olds.map(o => o.children.length)) * WORD_STAGGER + CLOSE_GAP);
    let longest = 0;
    lines.forEach((l, li) => {
      olds[li].remove();
      const s = makeSlot(texts[li], 'is-below');
      l.appendChild(s);
      setH(l);
      const offset = li * 2 * WORD_STAGGER;
      stagger(s, offset);
      s.offsetWidth;
      s.classList.remove('is-below');
      longest = Math.max(longest, offset + s.children.length * WORD_STAGGER);
    });
    await wait(SWAP_MS + longest);
  };

  // El carrusel se para mientras el hero está tapado, con el reel abierto o en otra pestaña
  let claimPaused = () => false;
  let claimTimer = null;
  let claimGen = 0;   // sube al rehacer las líneas: un cambio en curso sobre las viejas no sigue
  const rotateClaim = async () => {
    if (claimPaused()) { claimTimer = setTimeout(rotateClaim, 400); return; }
    const gen = claimGen;
    const next = (claimIdx + 1) % CLAIMS.desk.length;
    const texts = claimSet()[next];
    if (next === CLOSE_IDX || claimIdx === CLOSE_IDX) await sequentialSwap(texts);
    else await Promise.all(lines.map((l, i) => swapLine(l, texts[i])));
    if (gen !== claimGen) return;
    claimIdx = next;
    const hold = claimIdx === CLOSE_IDX ? HOLD_CLOSE : claimIdx === CLOSE_IDX - 1 ? HOLD_BEFORE_CLOSE : HOLD;
    claimTimer = setTimeout(rotateClaim, hold);
  };
  const revealClaim = () => {
    lines.forEach((l, li) => {
      setH(l);
      const slot = l.lastElementChild;
      stagger(slot, li * 2 * WORD_STAGGER);
      slot.offsetWidth;
      slot.classList.remove('is-below');
    });
    if (!reduced) claimTimer = setTimeout(rotateClaim, SWAP_MS + 900);
  };
  // Invitación a hacer scroll: entra con el reel en la intro (runIntro) y se queda
  function showCue() { if (cueEl) hero.classList.add('is-cue'); }

  /* AJUSTE — el mayor cuerpo con el que la línea más ancha de TODAS las frases
     cabe a lo ancho y el reel en miniatura se ve entero en el primer pantallazo */
  const fit = () => {
    hero.style.setProperty('--phero-fs', '100px');
    const probe = document.createElement('span');
    probe.className = 'phero__probe';
    copy.appendChild(probe);
    const maxW = Math.max(...claimSet().flat().map(t => { probe.textContent = t; return probe.getBoundingClientRect().width; }));
    probe.remove();
    const pad = parseFloat(getComputedStyle(hero).paddingLeft);
    const byWidth = (innerWidth - 2 * pad) * 0.96 / maxW * 100;
    // Alto: frase + hueco + reel deben caber bajo la nav (24px de aire abajo;
    // en ≥810, la franja de la invitación a hacer scroll)
    const padTop = parseFloat(getComputedStyle(hero).paddingTop);
    const gap = parseFloat(getComputedStyle(scrollEl).marginTop);
    const bottomRoom = cueEl && !isMobile() ? CUE_ROOM : 24;
    const availH = hero.clientHeight - padTop - gap - media.offsetHeight - bottomRoom;
    const byHeight = availH / copy.getBoundingClientRect().height * 100;
    const fs = Math.max(1, Math.min(innerWidth * .09, byWidth, byHeight > 0 ? byHeight : Infinity));
    const sigma = fs * .028;
    hero.querySelector('[data-claim-grow]').setAttribute('radius', fs * .042);
    hero.querySelector('[data-claim-blur]').setAttribute('stdDeviation', sigma);
    // Borde de la mancha: pendiente proporcional al desenfoque. Con σ × 2,6 la
    // rampa era tan suave que las zonas «a medio fundir» salían grises (sombra
    // junto a las letras); σ × 5 deja el borde casi binario con algo de antialias
    // (con 255 el corte era duro y se dentaba)
    hero.querySelector('[data-claim-edge]').setAttribute('slope', Math.max(12, sigma * 5).toFixed(2));
    hero.style.setProperty('--phero-fs', fs.toFixed(2) + 'px');
    lines.forEach(setH);
    // Franja libre bajo el reel, donde se centra la invitación a hacer scroll
    if (cueEl) hero.style.setProperty('--cue-room', Math.max(CUE_ROOM, hero.clientHeight - scrollEl.offsetTop - scrollEl.offsetHeight).toFixed(0) + 'px');
  };
  const intro = root.classList.contains('phero-intro');
  buildLines(intro);   // con intro, las palabras esperan abajo (ocultas) hasta revelarse
  fit();
  addEventListener('resize', () => {
    // Cambio de móvil ↔ desktop: otras líneas. Se rehace la frase actual, ya visible
    if (isMobile() !== bp) {
      bp = isMobile();
      clearTimeout(claimTimer);
      claimGen++;
      buildLines(false);
      if (!reduced) claimTimer = setTimeout(rotateClaim, HOLD_CLOSE);
    }
    fit();
  });
  if (document.fonts) {
    document.fonts.ready.then(fit);
    document.fonts.addEventListener('loadingdone', fit);
  }

  /* -----------------------------------------------------------------------
     3 · PARALLAX DE RATÓN (valores objetivo; se suavizan en el bucle)
     ----------------------------------------------------------------------- */
  let ptrT = 0;
  const cur = { media: 0 };
  const spot = hero.querySelector('[data-claim-spot]');
  const mix = hero.querySelector('[data-claim-mix]');
  let engagement = 0;
  let hoverPoint = null, localX = 0, localY = 0;
  const spotPos = { x: NaN, y: NaN, r: 0 };
  // Tamaño e intensidad del hover: radio del círculo (fracción del ancho de
  // ventana) y cuánto engordan las letras dentro de él (máx. ~0,9)
  const FUSE_RADIUS = .065;     // antes .09
  const FUSE_STRENGTH = .48;    // antes .68 (y antes .82)
  copy.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    if (!engagement) {
      const box = shift.getBoundingClientRect();
      localX = e.clientX - box.left;
      localY = e.clientY - box.top;
    }
    hoverPoint = {x:e.clientX, y:e.clientY};
  });
  function releaseClaim() {
    hoverPoint = null;
  }
  copy.addEventListener('pointerleave', releaseClaim);
  copy.addEventListener('pointercancel', releaseClaim);
  window.addEventListener('blur', releaseClaim);
  if (!reduced) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !finePointer.matches) return;
      ptrT = e.clientY / innerHeight * 2 - 1;
    });
    hero.addEventListener('pointerleave', () => { ptrT = 0; });
  }

  /* Cursor «Ver reel» dentro de la miniatura */
  media.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') media.classList.add('is-hover'); });
  media.addEventListener('pointerleave', () => media.classList.remove('is-hover'));
  media.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = media.getBoundingClientRect();
    cursor.style.setProperty('--cx', (e.clientX - r.left).toFixed(1) + 'px');
    cursor.style.setProperty('--cy', (e.clientY - r.top).toFixed(1) + 'px');
  });

  /* -----------------------------------------------------------------------
     5 · REEL ABIERTO (FLIP). El mismo <video> pasa de la miniatura a la caja
     del lightbox (sin cortes ni recargas) y vuelve al cerrar.
     ----------------------------------------------------------------------- */
  const lb = document.createElement('div');
  lb.className = 'phero-lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Reel de ACC');
  lb.setAttribute('aria-hidden', 'true');
  lb.innerHTML = `
    <div class="phero-lb__backdrop" data-lb-close></div>
    <div class="phero-lb__box" data-lb-close></div>
    <div class="phero-lb__ctrl">
      <button class="phero-lb__btn" type="button" data-lb-sound aria-label="Silenciar el reel" data-state="on">
        <svg class="is-on" viewBox="0 0 40 40" aria-hidden="true"><path d="M1 14.75h9.75L20.25 7v26l-9.5-7.75H1zM28 9.25a10.75 10.75 0 0 1 0 21.5M28 15.25a4.75 4.75 0 0 1 0 9.5" /></svg>
        <svg class="is-off" viewBox="0 0 40 40" aria-hidden="true"><path d="M1 14.75h9.75L20.25 7v26l-9.5-7.75H1zM27.5 14.5l11 11M38.5 14.5l-11 11" /></svg>
      </button>
      <button class="phero-lb__btn" type="button" data-lb-x aria-label="Cerrar el reel">
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 11l18 18M29 11L11 29" /></svg>
      </button>
    </div>`;
  document.body.appendChild(lb);
  const backdrop = lb.querySelector('.phero-lb__backdrop');
  const box = lb.querySelector('.phero-lb__box');
  const soundBtn = lb.querySelector('[data-lb-sound]');
  const closeBtn = lb.querySelector('[data-lb-x]');

  let lbOpen = false, lbBusy = false;
  const rectOf = r => ({ top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px' });
  const setBox = r => Object.assign(box.style, rectOf(r));
  const lbTarget = () => {
    const ar = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 16 / 9;
    const pad = cssPx(root, '--pad');
    // Deja libre la franja de la nav (botones de cerrar / sonido) arriba y abajo
    const vReserve = isMobile() ? 72 : cssPx(root, '--nav-top') + 50 + 20;
    const maxW = innerWidth - 2 * pad, maxH = innerHeight - 2 * vReserve;
    let w = maxW, h = w / ar;
    if (h > maxH) { h = maxH; w = h * ar; }
    return { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2, width: w, height: h };
  };
  const setSound = on => {
    video.muted = !on;
    soundBtn.dataset.state = on ? 'on' : 'off';
    soundBtn.setAttribute('aria-label', on ? 'Silenciar el reel' : 'Activar el sonido');
  };
  const lockScroll = on => {
    if (core && core.lenis) on ? core.lenis.stop() : core.lenis.start();
    else root.style.overflow = on ? 'hidden' : '';
  };

  const openReel = () => {
    if (lbOpen || lbBusy) return;
    lbOpen = lbBusy = true;
    const from = media.getBoundingClientRect();
    setBox(from);
    box.appendChild(video);              // mismo vídeo, sin cortes
    media.dataset.open = '';
    media.setAttribute('aria-expanded', 'true');
    lb.dataset.open = '';
    lb.removeAttribute('aria-hidden');
    hero.classList.add('is-lb');
    lockScroll(true);
    setSound(true);                      // el clic es un gesto del usuario: se puede activar el sonido
    video.play().catch(() => { setSound(false); video.play().catch(() => {}); });
    const to = lbTarget();
    const dur = reduced ? 0 : 850;
    const a1 = box.animate([rectOf(from), rectOf(to)], { duration: dur, easing: EASE_LB, fill: 'forwards' });
    backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: EASE_LB, fill: 'forwards' });
    a1.finished.then(() => {
      setBox(lbTarget());
      a1.cancel();
      lb.dataset.ready = '';
      lbBusy = false;
      closeBtn.focus({ preventScroll: true });
    });
  };

  const closeReel = () => {
    if (!lbOpen || lbBusy) return;
    lbBusy = true;
    delete lb.dataset.ready;
    setSound(false);
    hero.classList.remove('is-lb');
    const from = box.getBoundingClientRect();
    const to = media.getBoundingClientRect();
    const dur = reduced ? 0 : 750;
    backdrop.getAnimations().forEach(a => a.cancel());
    backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: EASE_LB, fill: 'forwards' });
    const a1 = box.animate([rectOf(from), rectOf(to)], { duration: dur, easing: EASE_LB, fill: 'forwards' });
    a1.finished.then(() => {
      media.insertBefore(video, cursor);
      video.play().catch(() => {});
      a1.cancel();
      backdrop.getAnimations().forEach(a => a.cancel());
      delete media.dataset.open;
      media.setAttribute('aria-expanded', 'false');
      delete lb.dataset.open;
      lb.setAttribute('aria-hidden', 'true');
      lockScroll(false);
      lbOpen = lbBusy = false;
      media.focus({ preventScroll: true });
    });
  };

  media.addEventListener('click', openReel);
  lb.querySelectorAll('[data-lb-close]').forEach(el => el.addEventListener('click', closeReel));
  closeBtn.addEventListener('click', closeReel);
  soundBtn.addEventListener('click', () => setSound(video.muted));
  addEventListener('keydown', e => {
    if (!lbOpen) return;
    if (e.key === 'Escape') closeReel();
    // Foco atrapado entre los dos botones mientras el reel está abierto
    if (e.key === 'Tab') {
      e.preventDefault();
      (document.activeElement === closeBtn ? soundBtn : closeBtn).focus();
    }
  });
  addEventListener('resize', () => { if (lbOpen && !lbBusy) setBox(lbTarget()); });

  // Scroll hacia abajo (rueda / trackpad, deslizar el dedo hacia arriba o
  // ↓ / AvPág / Fin) con el reel abierto → se cierra y vuelve a su sitio
  const canScrollClose = () => lbOpen && !lbBusy && 'ready' in lb.dataset;
  let wheelAcc = 0, wheelT = 0;
  addEventListener('wheel', e => {
    if (!canScrollClose() || e.ctrlKey) return;   // ctrl + rueda = zoom del navegador
    const now = performance.now();
    if (now - wheelT > 200) wheelAcc = 0;
    wheelT = now;
    wheelAcc = Math.max(0, wheelAcc + e.deltaY * (e.deltaMode === 1 ? 16 : 1));
    if (wheelAcc > 24) { wheelAcc = 0; closeReel(); }
  }, { passive: true });
  let touchY = null;
  addEventListener('touchstart', e => {
    touchY = canScrollClose() && e.touches.length === 1 ? e.touches[0].clientY : null;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (touchY === null || !canScrollClose()) return;
    if (touchY - e.touches[0].clientY > 40) { touchY = null; closeReel(); }
  }, { passive: true });
  addEventListener('keydown', e => {
    if (canScrollClose() && ['ArrowDown', 'PageDown', 'End'].includes(e.key)) closeReel();
  });

  /* -----------------------------------------------------------------------
     BUCLE — scroll del reel, parallax y estado «tapado»
     ----------------------------------------------------------------------- */
  let covered = false;
  claimPaused = () => covered || lbOpen || document.hidden;
  // «Opciones» del pie → html[data-fusion="off"]: sin fusión/desenfoque bajo el puntero
  const fusionOff = () => root.getAttribute('data-fusion') === 'off';
  const tick = dt => {
    dt = dt || 1 / 60;
    // 2 · El reel sube con la página mientras la frase se queda fija
    const y = Math.max(0, scrollY - wrap.offsetTop);
    if (!lbOpen) {
      scrollEl.style.transform = !isMobile() && !reduced ? `translate3d(0, ${(-y).toFixed(2)}px, 0)` : '';
      if (cueEl) hero.style.setProperty('--cue-o', clamp(1 - y / CUE_FADE, 0, 1).toFixed(3));
      if (hoverPoint && !covered && !fusionOff()) {
        const box = shift.getBoundingClientRect();
        const step = reduced ? 1 : 1 - Math.exp(-dt / .109);
        localX += (hoverPoint.x - box.left - localX) * step;
        localY += (hoverPoint.y - box.top - localY) * step;
        const radius = innerWidth * FUSE_RADIUS;
        // Solo se toca el filtro si la mancha se mueve: cada cambio obliga a
        // recalcular dilatación + desenfoque sobre toda la frase
        if (Math.abs(localX - spotPos.x) > .1 || Math.abs(localY - spotPos.y) > .1 || radius !== spotPos.r) {
          spotPos.x = localX; spotPos.y = localY; spotPos.r = radius;
          spot.setAttribute('width', 2 * radius);
          spot.setAttribute('height', 2 * radius);
          spot.setAttribute('x', (localX - radius).toFixed(1));
          spot.setAttribute('y', (localY - radius).toFixed(1));
        }
      }
      if (hoverPoint || engagement > 0) {
        const active = hoverPoint && !covered && !fusionOff();
        engagement = reduced ? Number(Boolean(active)) :
          clamp(engagement + (active ? dt / .12 : -dt / .32), 0, 1);
        const eased = engagement * engagement * (3 - 2 * engagement);
        mix.setAttribute('k3', (FUSE_STRENGTH * eased).toFixed(4));
        shift.classList.toggle('is-fusing', engagement > 0);
      }
      const kMedia = 1 - Math.exp(-dt / .24);
      cur.media += (12 * ptrT - cur.media) * kMedia;
      par.style.transform = `translate3d(0, ${cur.media.toFixed(2)}px, 0)`;
    }
    // Hero tapado por la hoja: se oculta y se pausa el vídeo
    const isCovered = !!sheet && sheet.getBoundingClientRect().top <= 0;
    if (isCovered !== covered) {
      covered = isCovered;
      hero.classList.toggle('is-covered', covered);
      if (covered) { if (!lbOpen) video.pause(); }
      else if (!reduced) video.play().catch(() => {});
    }
  };
  if (core) core.onTick(tick);
  else {
    let last = performance.now();
    const loop = now => { tick(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* -----------------------------------------------------------------------
     6 · INTRO — html.phero-intro la pone el <head> (no con «reducir
     movimiento» ni con #ancla). El scroll no se bloquea en ningún momento.
     ----------------------------------------------------------------------- */
  const runIntro = async () => {
    if (!intro) { revealClaim(); showCue(); return; }
    // La frase se ajusta con la fuente real antes de aparecer (máx. 700 ms)
    if (document.fonts) await Promise.race([document.fonts.ready, wait(700)]);
    fit();
    const navLogo = document.querySelector('.nav__logo');
    const navItems = [...document.querySelectorAll('[data-nav-item]')];
    const anims = [];
    const anim = (el, from, opts) => el && anims.push(el.animate(
      [{ opacity: 0, translate: from }, { opacity: 1, translate: '0 0' }],
      { easing: EASE_OUT, fill: 'both', ...opts }
    ));
    const off = Math.max(140, innerHeight - scrollEl.getBoundingClientRect().top + 40);
    anim(navLogo, '0 24px', { duration: 600 });
    // La frase entra con su propio juego: las palabras suben desde debajo de cada línea
    setTimeout(revealClaim, 150);
    const REEL_DELAY = 320, REEL_DUR = 1200;
    anim(scrollEl, `0 ${off.toFixed(0)}px`, { duration: REEL_DUR, delay: REEL_DELAY });
    setTimeout(showCue, REEL_DELAY + REEL_DUR);   // «Haz scroll» entra justo cuando el reel llega a su sitio
    navItems.forEach((el, i) => anim(el, '0 -24px', { duration: 700, delay: 900 + i * 60 }));
    root.classList.remove('phero-intro');   // los fill: 'both' mantienen el estado inicial durante el delay
    clearTimeout(window.pheroIntroSafety);
    await Promise.all(anims.map(a => a.finished));
    anims.forEach(a => a.cancel());
  };
  runIntro();

  /* Restauración desde bfcache (Atrás / Adelante) */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    root.classList.remove('phero-intro');
    if (lbOpen) { lbBusy = false; closeReel(); }
    fit();
    if (!reduced && !covered) video.play().catch(() => {});
  });
})();
