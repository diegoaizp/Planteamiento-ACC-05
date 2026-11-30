/* =========================================================================
   ACC — Home interactions
   Dependencia opcional: Lenis (smooth scroll). Sin Lenis todo sigue funcionando.
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // 05: --pad puede ser un calc() (contenedor de 1600 px, css/sistema-05.css): si el valor
  // no es un número en px, se resuelve midiendo una sonda. Se guarda hasta el siguiente resize.
  const pxProbe = document.createElement('div');
  pxProbe.style.cssText = 'position:absolute;left:0;top:0;height:0;visibility:hidden;pointer-events:none';
  const pxCache = new Map();
  addEventListener('resize', () => pxCache.clear());
  const cssPx = name => {
    if (pxCache.has(name)) return pxCache.get(name);
    const raw = getComputedStyle(root).getPropertyValue(name).trim();
    let v = parseFloat(raw);
    if (!/^-?[\d.]+(px)?$/.test(raw)) {
      pxProbe.style.width = `var(${name})`;
      (document.body || root).appendChild(pxProbe);
      v = pxProbe.getBoundingClientRect().width;
      pxProbe.remove();
    }
    v = v || 0;
    pxCache.set(name, v);
    return v;
  };

  // cubic-bezier(x1,y1,x2,y2) → función de easing t∈[0,1]
  const bezier = (x1, y1, x2, y2) => {
    const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = a => 3 * a;
    const calc = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
    const slope = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
    return x => {
      if (x <= 0 || x >= 1) return clamp(x, 0, 1);
      let t = x;
      for (let i = 0; i < 8; i++) { const s = slope(t, x1, x2); if (!s) break; t -= (calc(t, x1, x2) - x) / s; }
      return calc(t, y1, y2);
    };
  };

  const core = window.accCore;

  /* -----------------------------------------------------------------------
     REFERENCIAS
     ----------------------------------------------------------------------- */
  const nav = document.querySelector('[data-nav]');
  const navLogo = nav.querySelector('.nav__logo');
  const navItems = [...document.querySelectorAll('[data-nav-item]')];
  const stage = document.querySelector('[data-stage]');
  const heroSection = document.querySelector('[data-hero]');
  const heroVideo = document.querySelector('[data-hero-video]');
  // Reel: 16:9 en desktop / tablet, 4:5 en móvil (se elige antes de que empiece a descargar)
  if (heroVideo && heroVideo.dataset.srcDesktop) {
    heroVideo.src = matchMedia('(max-width: 809px)').matches ? heroVideo.dataset.srcMobile : heroVideo.dataset.srcDesktop;
  }
  const claim = document.querySelector('[data-claim]');
  const statementText = document.querySelector('[data-statement-text]');
  // Modo reel (index-2.html): el reel asoma por abajo sobre fondo gris y se abre con el scroll
  const reel = document.querySelector('[data-reel]');
  const stageSticky = stage && stage.querySelector('.stage__sticky');

  /* -----------------------------------------------------------------------
     LOGO — en el hero: alineado a la izquierda y centrado
     en vertical con la frase; con el scroll se reduce hasta la nav.
     introX = desplazamiento lateral del loader.
     ----------------------------------------------------------------------- */
  // Modo reel ≥1200: la página se divide en dos. La mitad izquierda (logo + reel) va del margen
  // hasta donde empieza la frase; el logo queda centrado en ese ancho
  const REEL_GAP = 48;   // margen entre el reel que asoma y la frase
  const reelColW = () => {
    const pad = cssPx('--pad');
    const left = claim ? parseFloat(claim.style.getPropertyValue('--claim-left')) : NaN;
    return (isNaN(left) ? innerWidth / 2 : left) - pad - REEL_GAP;   // deja un margen antes de la frase
  };
  /* El logo se maqueta a su tamaño GRANDE (el del hero) y se reduce con scale ≤ 1 hasta
     el de la nav. Al revés (114px ampliado ×4) el navegador rasteriza la capa a 114px y
     la estira: con la máscara + backdrop-filter del logo (menu-b.css) se veía pixelado.
     Los márgenes negativos mantienen en la nav la huella de 114 / 74 / 64px (ancho y alto),
     así los botones no se mueven. */
  let logoBase = null;
  let introX = 0;
  const measureLogo = () => {
    navLogo.style.transform = 'none';
    navLogo.style.removeProperty('width');
    navLogo.style.removeProperty('margin-right');
    navLogo.style.removeProperty('margin-bottom');
    navLogo.style.removeProperty('--logo-inv');
    const r = navLogo.getBoundingClientRect();
    logoBase = { left: r.left, top: r.top, w: r.width, h: r.height };
    if (!stage) return;   // sin escenario: el logo se queda en la nav, a su tamaño
    const vw = innerWidth;
    logoBase.bigW = vw < 768 ? clamp(vw * 0.44, 140, 228) : clamp(vw * 0.245, 260, 455);
    navLogo.style.width = logoBase.bigW + 'px';
    navLogo.style.marginRight = (r.width - logoBase.bigW) + 'px';
    navLogo.style.marginBottom = (r.height - r.height * logoBase.bigW / r.width) + 'px';
  };
  const updateLogo = () => {
    if (!logoBase || !stage) return;   // sin escenario: el logo se queda en la nav
    const vw = innerWidth, vh = innerHeight;
    const { bigW } = logoBase;
    const small = logoBase.w / bigW;   // escala en la nav
    const bigH = logoBase.h / small;
    const pad = cssPx('--pad');
    // ≥1200: logo y frase en la misma fila, centrados en vertical. <1200: logo encima de la frase
    const targetTop = vw >= 1200 ? (vh - bigH) / 2 : vh / 2 - bigH - 16;
    const colLeft = reel && vw >= 1200 ? pad + (reelColW() - bigW) / 2 : pad;
    const dx = colLeft - logoBase.left;
    const dy = targetTop - logoBase.top;
    const p = clamp(scrollY / (vh * 0.75), 0, 1);
    const e = 1 - p;
    const sc = small + (1 - small) * e;
    navLogo.style.transform =
      `translate(${((dx + introX) * e).toFixed(2)}px, ${(dy * e).toFixed(2)}px) scale(${sc.toFixed(4)})`;
    // El desenfoque del backdrop-filter se mide en el espacio del logo: se compensa la escala
    navLogo.style.setProperty('--logo-inv', (1 / sc).toFixed(3));
  };
  measureLogo();
  updateLogo();
  addEventListener('resize', () => { measureLogo(); updateLogo(); });

  /* NOTICIAS — el verde tiñe TODA la página (--page-tint) mientras la sección
     ocupa el centro de la pantalla, para que no se note el corte con las vecinas */
  const newsSec = document.querySelector('.news');
  let newsOn = false;
  const updateNewsTint = () => {
    if (!newsSec) return;
    const r = newsSec.getBoundingClientRect(), mid = innerHeight * 0.5;
    const on = r.top <= mid && r.bottom > mid;
    if (on === newsOn) return;
    newsOn = on;
    if (on) root.style.setProperty('--page-tint', 'var(--c-cream)');
    else if (root.style.getPropertyValue('--page-tint') === 'var(--c-cream)') root.style.removeProperty('--page-tint');
  };

  /* -----------------------------------------------------------------------
     CLAIM — carrusel vertical por palabras. Entra desde abajo (sin desenfoque);
     al cambiar, la frase sube y desaparece y la nueva sube desde abajo.
     ----------------------------------------------------------------------- */
  const CLAIMS = [
    ['Cambian', 'las tecnologías.'],
    ['Cambian', 'los canales.'],
    ['Cambian', 'los comportamientos.'],
    ['Cambian', 'las reglas.'],
    ['¿Por qué seguir', 'haciendo lo mismo?'],
  ];
  /* Cuerpo del claim (desktop): el mayor con el que la frase más larga del carrusel
     («Cambian los comportamientos.») cabe en la mitad derecha, de 50vw al margen. A partir
     de ahí, la frase de cierre salta a dos líneas (CSS). Se mide con la fuente real. */
  const fitClaim = () => {
    if (!claim) return;
    if (innerWidth < 1200) {
      ['--claim-fs', '--claim-left', '--claim-w'].forEach(p => claim.style.removeProperty(p));
      return;
    }
    const cs = getComputedStyle(claim);
    const ctx = document.createElement('canvas').getContext('2d');
    const serif = document.documentElement.getAttribute('data-typo') === 'serif';
    const track = serif ? 4 : 1;   // letter-spacing en px a 100px de cuerpo (−0.04em serif, --serif-track · −0.01em Scto)
    const measure = (font, t) => { ctx.font = font; return ctx.measureText(t).width - t.length * track; };
    // Serif: la fuente sale de --font-display (tokens.css), así sigue valiendo si se cambia
    const display = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim();
    const font = serif ? `300 100px ${display}` : `${cs.fontWeight} 100px ${cs.fontFamily}`;
    const w100 = Math.max(...CLAIMS.slice(0, -1).map(p => measure(font, p.join(' '))));
    const avail = innerWidth / 2 - cssPx('--pad');
    const max = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t-claim')) || 60;
    const CLAIM_SCALE = serif ? 0.92 : 0.85;   // frase del hero algo más pequeña que el máximo que cabe (serif: 0.85 × 1.08, --serif-head)
    const fs = Math.min(max, avail / w100 * 100 * (serif ? 0.9 : 0.985)) * CLAIM_SCALE;
    claim.style.setProperty('--claim-fs', fs.toFixed(2) + 'px');
    // Modo reel (index-2.html): la frase se desplaza a la izquierda lo justo para que el
    // cierre («¿Por qué seguir haciendo lo mismo?») quepa en una línea con el mismo cuerpo
    if (reel) {
      const pad = cssPx('--pad');
      // Se mide en el DOM con la misma estructura (líneas + palabras) y los estilos reales:
      // el canvas no recoge el interletrado de cada palabra ni el aire de las máscaras
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
      probe.innerHTML = CLAIMS[CLAIMS.length - 1].map(t =>
        `<span class="claim__line"><span class="claim__slot">${t.split(' ').map(w => `<span class="claim__w">${w}</span>`).join(' ')}</span></span>`
      ).join(' ');
      claim.appendChild(probe);
      const wClose = probe.getBoundingClientRect().width * 1.02 + 4;
      probe.remove();
      const w = Math.max(avail, wClose);
      claim.style.setProperty('--claim-w', w.toFixed(1) + 'px');
      claim.style.setProperty('--claim-left', (innerWidth - pad - w).toFixed(1) + 'px');
      updateLogo();   // el logo se centra en la mitad izquierda, que depende de --claim-left
    }
  };
  fitClaim();
  addEventListener('resize', fitClaim);
  if (document.fonts) {
    document.fonts.ready.then(fitClaim);
    document.fonts.addEventListener('loadingdone', fitClaim);
  }

  const WORD_STAGGER = 30;   // desfase entre palabras
  const SWAP_MS = 520;       // duración de cada cambio (debe coincidir con --claim-dur)
  const HOLD = 260;               // pausa mínima al llegar: casi continuo
  const HOLD_BEFORE_CLOSE = 600;  // pausa en «Cambian las reglas.»: solo algo más que las demás
  const CLOSE_GAP = 60;           // respiro mínimo entre la salida completa y la entrada del cierre
  const HOLD_CLOSE = 3500;        // la pregunta final se queda en pantalla para digerirla
  const lines = [...document.querySelectorAll('[data-claim-line]')];
  const makeSlot = (text, cls = '') => {
    const s = document.createElement('span');
    s.className = 'claim__slot ' + cls;
    s.dataset.text = text;
    s.innerHTML = text.split(' ').map(w => `<span class="claim__w">${w}</span>`).join(' ');
    return s;
  };
  const stagger = (slot, offset = 0) => [...slot.children].forEach((w, i) => { w.style.transitionDelay = offset + i * WORD_STAGGER + 'ms'; });
  const setH = line => line.style.setProperty('--h', line.offsetHeight + 'px');

  const swapLine = (line, text) => new Promise(resolve => {
    const old = line.lastElementChild;
    if (old && old.dataset.text === text) return resolve();
    const next = makeSlot(text, 'is-below');
    line.appendChild(next);
    setH(line);
    stagger(old); stagger(next);
    next.offsetWidth; // reflow: fija el estado inicial antes de animar
    old.classList.add('is-above');
    next.classList.remove('is-below');
    const n = Math.max(old.children.length, next.children.length);
    setTimeout(() => { old.remove(); resolve(); }, SWAP_MS + n * WORD_STAGGER);
  });

  // Cambio secuencial (entrada y salida de la frase de cierre): primero sale por completo la
  // frase actual, respiro, y después entra la nueva. La saliente se retira del DOM justo antes
  // de añadir la entrante (en el mismo frame, cuando ya es invisible): así el ancho de cada
  // línea se ajusta sin que se vea un salto horizontal.
  const sequentialSwap = async texts => {
    const olds = lines.map(l => l.lastElementChild);
    olds.forEach(o => { stagger(o); o.classList.add('is-above'); });
    const nOut = Math.max(...olds.map(o => o.children.length));
    await wait(SWAP_MS + nOut * WORD_STAGGER + CLOSE_GAP);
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

  let claimIdx = 0;
  const CLOSE_IDX = CLAIMS.length - 1;
  const rotateClaim = async () => {
    // En pausa con la pestaña oculta o con el escenario fuera de pantalla (sin reflows de más)
    if (document.hidden || (stage && stage.getBoundingClientRect().bottom < 0)) { setTimeout(rotateClaim, 400); return; }
    const next = (claimIdx + 1) % CLAIMS.length;
    // Hacia el cierre y de vuelta al principio la primera línea cambia de ancho
    // («Cambian» ↔ «¿Por qué seguir»): salida completa y luego entrada, sin cruce
    if (next === CLOSE_IDX || claimIdx === CLOSE_IDX) await sequentialSwap(CLAIMS[next]);
    else await Promise.all(lines.map((l, i) => swapLine(l, CLAIMS[next][i])));
    claimIdx = next;
    const hold = claimIdx === CLOSE_IDX ? HOLD_CLOSE
      : claimIdx === CLOSE_IDX - 1 ? HOLD_BEFORE_CLOSE
      : HOLD;
    setTimeout(rotateClaim, hold);
  };
  // Estado inicial: palabras abajo (ocultas) hasta que se revela la frase
  lines.forEach((l, i) => l.appendChild(makeSlot(CLAIMS[0][i], 'is-below')));
  const revealClaim = () => {
    if (!claim) return;   // sin carrusel
    // «Reducir movimiento»: solo la pregunta de cierre, fija (como js/hero-parker.js)
    if (reduced) { lines.forEach((l, i) => { l.replaceChildren(makeSlot(CLAIMS[CLOSE_IDX][i])); setH(l); }); return; }
    lines.forEach((l, li) => {
      setH(l);
      const slot = l.lastElementChild;
      stagger(slot, li * 2 * WORD_STAGGER);
      slot.offsetWidth;
      slot.classList.remove('is-below');
    });
    setTimeout(rotateClaim, SWAP_MS + 900);
  };

  /* -----------------------------------------------------------------------
     LOADER (no bloqueante):
     1) trazos A–C–C dibujando el logo (desplazado a la derecha)
     2) al terminar el dibujo, el logo se desliza a su sitio y, a la vez,
        el reel entra y la frase sube desde abajo; los botones entran escalonados.
     El scroll permanece siempre libre sin bloquearse ni reiniciarse.
     ----------------------------------------------------------------------- */
  const endLoader = () => {
    clearTimeout(window.accLoaderSafety);
    root.classList.remove('is-loading', 'intro-free');
  };

  const runIntro = async () => {
    const shape = navLogo.querySelector('.logo-shape');
    const strokes = [...navLogo.querySelectorAll('.logo-stroke')];

    if (!root.classList.contains('is-loading') || reduced || !strokes.length) {
      endLoader();
      if (heroVideo && !reduced) heroVideo.play().catch(() => {});
      revealClaim();
      return;
    }

    strokes.forEach(el => { const len = el.getTotalLength(); el.style.strokeDasharray = len; el.style.strokeDashoffset = len; });
    shape.style.opacity = '1';
    const shiftX = clamp(innerWidth * 0.1, 40, 200);
    introX = shiftX;

    await wait(250); // un instante de negro
    await Promise.all(strokes.map((el, i) => {
      const len = el.getTotalLength();
      const a = el.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: 760, delay: i * 120, easing: 'cubic-bezier(.33,0,.1,1)', fill: 'forwards' });
      return a.finished.then(() => { el.style.strokeDashoffset = '0'; a.cancel(); });
    }));
    shape.style.mask = 'none';

    // El reel necesita imagen antes de revelarse (máx. 1,2 s)
    if (heroVideo && heroVideo.readyState < 2) {
      await Promise.race([new Promise(r => heroVideo.addEventListener('loadeddata', r, { once: true })), wait(1200)]);
    }
    if (heroVideo) heroVideo.play().catch(() => {});

    const SETTLE_MS = 1500, FOCUS_MS = 2300;
    // Logo: desplazamiento lateral → 0
    const settleEase = bezier(0.65, 0, 0.15, 1);
    const t0 = performance.now();
    const settle = new Promise(res => {
      const step = now => {
        const t = clamp((now - t0) / SETTLE_MS, 0, 1);
        introX = shiftX * (1 - settleEase(t));
        if (t < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });

    const anims = [];
    if (reel) {
      // Modo reel: sube desde fuera de pantalla hasta asomar, mientras el logo se coloca
      const off = reelPeek(stageSticky.clientHeight) + 60;
      anims.push(reel.animate([{ translate: `0 ${off}px` }, { translate: '0 0' }],
        { duration: 1500, delay: 250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }));
      // Fondo: del coral del loader al gris, a la vez que el logo viaja a su sitio
      const bg = stage.querySelector('.stage__bg');
      if (bg) {
        const cs = getComputedStyle(stage);
        anims.push(bg.animate(
          [{ backgroundColor: cs.getPropertyValue('--reel-intro-bg').trim() || '#ff5850' },
           { backgroundColor: cs.getPropertyValue('--reel-bg').trim() || '#d6d6d6' }],
          { duration: SETTLE_MS, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', fill: 'both' }));
      }
    } else if (heroVideo) {
      anims.push(
        heroVideo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1100, easing: 'cubic-bezier(0.33, 0, 0.2, 1)', fill: 'forwards' }),
        heroVideo.animate(
          [{ filter: 'blur(48px) brightness(0.55)', scale: '1.14' }, { filter: 'blur(0px) brightness(0.82)', scale: '1' }],
          { duration: FOCUS_MS, easing: 'cubic-bezier(0.5, 0, 0.15, 1)', fill: 'forwards' }
        )
      );
    }
    navItems.forEach((el, i) => {
      anims.push(el.animate(
        [{ opacity: 0, transform: 'translateY(14px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
        { duration: 1100, delay: 450 + i * 80, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      ));
    });
    // La frase sube mientras el logo viaja a su sitio y el reel se enfoca
    setTimeout(revealClaim, 350);

    await Promise.all([settle, ...anims.map(a => a.finished)]);
    endLoader();
    anims.forEach(a => a.cancel());
    shape.style.removeProperty('opacity');
    shape.style.removeProperty('mask');
  };

  /* -----------------------------------------------------------------------
     ESCENARIO — el reel y la frase se quedan fijos: el desenfoque crece con el
     scroll y, cuando el manifiesto entra (55% del viewport), el vídeo se apaga
     ----------------------------------------------------------------------- */
  const FADE_AT = 0.55;

  /* REEL (index-2.html) — sobre el fondo gris, el reel asoma por abajo en la
     columna del logo (en <1200, a todo el ancho). Con el scroll sube y se abre
     hasta llenar la pantalla con los márgenes (--pad); se aguanta un tramo y,
     después, el manifiesto entra por encima con el mismo efecto que la versión a pantalla completa.
     La caja tiene ya el tamaño final: se baja con transform y se recorta por la
     derecha con clip-path; el vídeo se recentra en la parte visible. */
  const REEL_GROW = 0.75;   // tramo de scroll (× alto de pantalla) en el que el reel se abre
  const REEL_HOLD = 0.25;   // tramo a pantalla completa antes de que empiece el manifiesto
  const REEL_FADE_AT = 0.72; // el vídeo se apaga antes que en la versión a pantalla completa (texto al 72% del alto)
  const REEL_OUT_AT = 0.45;  // el vídeo se apaga cuando el texto del manifiesto sube a este punto (× alto de pantalla)
  const reelEase = bezier(0.45, 0, 0.2, 1);
  const reelPeek = h => clamp(h * 0.15, 90, 170);   // lo que asoma al cargar
  let reelCoversLogo = false;
  const updateReel = (y, blurP) => {
    const w = stageSticky.clientWidth, h = stageSticky.clientHeight, pad = cssPx('--pad');
    const w0 = innerWidth >= 1200 ? reelColW() : w - 2 * pad;   // mitad izquierda: del margen hasta la frase
    const e = reelEase(clamp(y / (h * REEL_GROW), 0, 1));
    stage.style.setProperty('--reel-peek', reelPeek(h).toFixed(0) + 'px');
    stage.style.setProperty('--cue-o', clamp(1 - e * 5, 0, 1).toFixed(3));   // la invitación se apaga con los primeros píxeles de scroll
    // Parte visible: de [pad, pad + w0] asomando por abajo → todo el viewport
    const top0 = h - reelPeek(h);
    const top = top0 * (1 - e);
    const cutL = pad * (1 - e);
    const cutR = (w - pad - w0) * (1 - e);
    reel.style.transform = `translate3d(0, ${top.toFixed(2)}px, 0)`;
    reel.style.clipPath = `inset(0 ${cutR.toFixed(2)}px 0 ${cutL.toFixed(2)}px)`;
    // El vídeo se recentra en la parte visible
    if (heroVideo) heroVideo.style.transform =
      `translate3d(${((cutL - cutR) / 2).toFixed(2)}px, 0, 0) scale(${(1 + blurP * 0.08).toFixed(4)})`;
    // La frase queda tapada por el reel: se apaga al final de la apertura para que no
    // reaparezca por detrás cuando el vídeo se desvanece al entrar el manifiesto
    if (claim) claim.style.setProperty('--claim-o', clamp((1 - e) / 0.2, 0, 1).toFixed(3));
    // El logo pasa a blanco cuando el borde del reel sube por encima de su centro
    const lr = navLogo.getBoundingClientRect();
    reelCoversLogo = top <= lr.top + lr.height / 2;
  };

  /* Controles del reel: reproducir/pausar y sonido. El reel arranca en silencio
     (autoplay); el sonido se activa con el clic. Cuando el vídeo se apaga al
     entrar el manifiesto, se silencia y recupera el sonido al volver. */
  const playBtn = reel && reel.querySelector('[data-reel-play]');
  const soundBtn = reel && reel.querySelector('[data-reel-sound]');
  let soundOn = false, reelFaded = false, reelAtTop = true, userPausedHero = false;
  const restartBtn = reel && reel.querySelector('[data-reel-restart]');
  const applySound = () => { if (heroVideo) heroVideo.muted = !soundOn || reelFaded; };
  // Al desaparecer el vídeo, o al volver arriba del todo, el sonido se silencia y hay que reactivarlo
  const muteReel = () => { if (soundOn) { soundOn = false; applySound(); syncCtrls(); } };
  const syncCtrls = () => {
    if (playBtn) {
      const playing = heroVideo && !heroVideo.paused;
      playBtn.dataset.state = playing ? 'on' : 'off';
      playBtn.setAttribute('aria-label', playing ? 'Pausar el reel' : 'Reproducir el reel');
    }
    if (soundBtn) {
      soundBtn.dataset.state = soundOn ? 'on' : 'off';
      soundBtn.setAttribute('aria-label', soundOn ? 'Silenciar el reel' : 'Activar el sonido');
    }
  };
  if (heroVideo && playBtn) {
    playBtn.addEventListener('click', () => {
      if (heroVideo.paused) { userPausedHero = false; heroVideo.play().catch(() => {}); }
      else { userPausedHero = true; heroVideo.pause(); }
    });
    heroVideo.addEventListener('play', syncCtrls);
    heroVideo.addEventListener('pause', syncCtrls);
  }
  if (heroVideo && restartBtn) {
    restartBtn.addEventListener('click', () => { userPausedHero = false; heroVideo.currentTime = 0; heroVideo.play().catch(() => {}); });
  }
  if (heroVideo && soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      applySound();
      if (soundOn && heroVideo.paused) { userPausedHero = false; heroVideo.play().catch(() => {}); }
      syncCtrls();
    });
  }
  syncCtrls();

  const updateStage = () => {
    if (!stage || !statementText) return;
    const vh = innerHeight, y = scrollY;
    const textTop = statementText.getBoundingClientRect().top;
    // En modo reel el desenfoque no empieza hasta que el reel se ha abierto y aguantado
    const from = reel ? vh * (REEL_GROW + REEL_HOLD) : 0;
    const fadeAt = reel ? REEL_FADE_AT : FADE_AT;
    const range = Math.max(1, textTop + y - vh * fadeAt - from);
    const blurP = reduced ? 0 : clamp((y - from) / range, 0, 1);
    if (reel) {
      // El manifiesto asoma por abajo sobre el reel: éste se desenfoca y se oscurece con el
      // scroll para que el texto se lea (enter: textTop de 100% a 65% del alto).
      // Cuando el texto sube hasta REEL_OUT_AT (45% del alto), la salida es automática y rápida:
      // .is-out dispara la transición de --reel-out (css/home-reel.css), que termina de
      // desenfocar el vídeo, lo apaga y pasa el texto a negro sin depender del scroll.
      const enter = reduced ? (textTop < vh ? 1 : 0) : clamp((vh - textTop) / (vh * 0.35), 0, 1);
      const fade = textTop <= vh * REEL_OUT_AT ? 1 : 0;
      updateReel(y, blurP);
      if (y < 8 && !reelAtTop) muteReel();   // al volver arriba del todo (no mientras se está arriba)
      reelAtTop = y < 8;
      stage.style.setProperty('--reel-dim', Math.max(blurP * 0.5, enter).toFixed(3));
      stage.style.setProperty('--hero-blur', (reduced ? 0 : enter * 46).toFixed(2) + 'px');
      if (!!fade !== reelFaded) {
        reelFaded = !!fade;
        if (reelFaded) muteReel();
        stage.classList.toggle('is-out', reelFaded);
        stage.classList.toggle('is-faded', reelFaded);
        applySound();
      }
      if (heroSection) heroSection.dataset.theme = !fade && reelCoversLogo ? 'dark' : 'light';
      // Zona «reel»: botones blancos como en el hero, pero el logo del menú B se adapta
      // al fondo (negro sobre gris, blanco sobre el vídeo) en vez de quedarse en blanco
      nav.dataset.zone = fade ? 'page' : 'reel';
      return;
    }
    const fade = textTop <= vh * fadeAt ? 1 : 0;
    stage.style.setProperty('--hero-blur', (blurP * 28).toFixed(2) + 'px');
    stage.style.setProperty('--fade', String(fade));
    if (claim) {
      claim.style.setProperty('--claim-blur', (blurP * 12).toFixed(2) + 'px');
      claim.style.setProperty('--claim-o', (1 - blurP * 0.6).toFixed(3));
    }
    if (heroVideo && !reduced) heroVideo.style.transform = `scale(${(1 + clamp(y / vh, 0, 1) * 0.2).toFixed(4)})`;
    if (heroSection) heroSection.dataset.theme = fade ? 'light' : 'dark';
    // Botones del header: blancos mientras se ve el hero (vídeo encendido), negros al salir
    nav.dataset.zone = fade ? 'page' : 'hero';
  };

  /* -----------------------------------------------------------------------
     MANIFIESTO — hover sobre la palabra subrayada: aparece su gif encima
     (vídeo en bucle, o imágenes en ciclo rápido de 280 ms). En táctil se
     activa al tocar.
     ----------------------------------------------------------------------- */
  // El color se aplica a toda la página (--page-tint en <html>): body y secciones blancas
  const setStatementBg = bg => {
    if (bg) root.style.setProperty('--page-tint', bg);
    else root.style.removeProperty('--page-tint');
  };
  document.querySelectorAll('[data-gif]').forEach(word => {
    if (word.dataset.gifBound) return;
    word.dataset.gifBound = '1';
    const imgs = [...word.querySelectorAll('img')];
    const video = word.querySelector('video');
    let j = 0, timer = null;
    const start = () => {
      setStatementBg(word.dataset.bg);
      if (video) { if (!reduced) video.play().catch(() => {}); return; }
      if (timer || reduced || imgs.length < 2) return;
      timer = setInterval(() => {
        imgs[j].classList.remove('is-active');
        j = (j + 1) % imgs.length;
        imgs[j].classList.add('is-active');
      }, 280);
    };
    const stop = () => { clearInterval(timer); timer = null; video?.pause(); setStatementBg(null); };
    word.addEventListener('mouseenter', start);
    word.addEventListener('mouseleave', stop);
    word.addEventListener('focus', start);
    word.addEventListener('blur', () => { stop(); word.classList.remove('is-on'); });
    if (!canHover) {
      word.addEventListener('click', () => {
        const on = !word.classList.contains('is-on');
        document.querySelectorAll('[data-gif].is-on').forEach(w => w !== word && w.classList.remove('is-on'));
        word.classList.toggle('is-on', on);
        on ? start() : stop();
      });
    }
  });

  /* -----------------------------------------------------------------------
     SECTORES · FRASE — mismo gesto que el manifiesto: hover / foco en un
     sector y su gif aparece encima de la palabra (.hl__gif, css/style.css).
     El gif son los logos del sector: fondo en el tono profundo del par y
     logos en negro, con corte seco cada
     PEEK_STEP ms. La página toma el tono claro y el resto de sectores pasa al
     50%; al saltar de un sector a otro hay 140 ms de margen para que el tinte
     no parpadee. Táctil: el primer toque muestra el gif, el segundo abre el
     listado del sector.
     ----------------------------------------------------------------------- */
  const PEEK_STEP = 360;   // ms entre logos del gif
  const phrase = document.querySelector('[data-sectors-phrase]');
  if (phrase) {
    const words = [...phrase.querySelectorAll('[data-sector]')];
    // logos.js los trae embebidos (data URI) para que la máscara funcione también en file://
    const logoUrl = n => (window.ACC_LOGOS && window.ACC_LOGOS[n])
      || new URL(`assets/clients/${n}.svg`, document.baseURI).href;
    // Par de la paleta: página (claro) · fondo del gif (profundo) · logos (claro).
    // La paleta no tiene tonos profundos: logos siempre en negro.
    // data-tint="40": la página toma el color a baja opacidad (40% sobre --c-page)
    // data-card="yellow": la tarjeta (gif) usa ese color en vez del profundo del par
    const pair = (c, t, card) => ({
      tint: t ? `color-mix(in srgb, var(--c-${c}) ${t}%, var(--c-page))` : `var(--c-${c})`,
      bg: card ? `var(--c-${card})` : `var(--c-${c}-deep)`,
      ink: 'var(--c-black)'
    });

    // Gif de cada sector dentro de su palabra, como los del manifiesto
    const gifs = words.map(w => {
      const p = pair(w.dataset.color, w.dataset.tint, w.dataset.card);
      const g = document.createElement('span');
      g.className = 'hl__gif sectors-gif';
      g.setAttribute('aria-hidden', 'true');
      g.style.setProperty('--gif-bg', p.bg);
      g.style.setProperty('--gif-ink', p.ink);
      g.innerHTML = w.dataset.logos.split(',').map((n, i) =>
        `<span class="sectors-gif__logo${i ? '' : ' is-on'}" style="--logo:url('${logoUrl(n.trim())}')"></span>`).join('');
      w.appendChild(g);
      return g;
    });

    // Corte seco entre los logos del gif activo (con movimiento reducido, solo el primero)
    let gifT = 0;
    const play = g => {
      clearInterval(gifT);
      const logos = [...g.children];
      let j = 0;
      logos.forEach((l, i) => l.classList.toggle('is-on', i === 0));
      if (reduced || logos.length < 2) return;
      gifT = setInterval(() => {
        logos[j].classList.remove('is-on');
        j = (j + 1) % logos.length;
        logos[j].classList.add('is-on');
      }, PEEK_STEP);
    };

    let active = -1, leaveT = 0;
    const set = k => {
      clearTimeout(leaveT);
      if (k === active) return;
      active = k;
      words.forEach((w, i) => w.classList.toggle('is-active', i === k));
      phrase.classList.toggle('is-active', k >= 0);
      if (k < 0) {
        clearInterval(gifT);
        words.forEach(w => w.classList.remove('is-on'));
        root.style.removeProperty('--page-tint');
        return;
      }
      root.style.setProperty('--page-tint', pair(words[k].dataset.color, words[k].dataset.tint).tint);
      play(gifs[k]);
    };
    const release = () => { clearTimeout(leaveT); leaveT = setTimeout(() => set(-1), 140); };

    words.forEach((w, k) => {
      if (canHover) {
        w.addEventListener('mouseenter', () => set(k));
        w.addEventListener('mouseleave', release);
      }
      w.addEventListener('focus', () => set(k));
      w.addEventListener('blur', release);
    });
    if (!canHover) {
      // Primer toque: muestra el gif (.is-on, como el manifiesto); segundo: sigue el enlace
      words.forEach((w, k) => w.addEventListener('click', e => {
        if (active === k && w.classList.contains('is-on')) return;
        e.preventDefault();
        words.forEach(x => x.classList.toggle('is-on', x === w));
        set(k);
      }));
      document.addEventListener('click', e => {
        if (active >= 0 && !e.target.closest('[data-sector]')) set(-1);
      });
      new IntersectionObserver(([e]) => { if (!e.isIntersecting) set(-1); }, { rootMargin: '-20% 0px' }).observe(phrase);
    }
  }

  /* -----------------------------------------------------------------------
     PROYECTOS — parallax del grid de casos (mismo criterio que Proyectos):
     cada tarjeta se desplaza a su velocidad mientras el grid cruza la pantalla
     (desde que entra un 25 % hasta que sale por arriba).
     Escritorio 0 / 92 / 46 · −68 / 128 / −32 px; tablet 0 / 64 alternos; móvil sin
     parallax. La 2.ª fila entra desde abajo con distinta distancia (--reveal-y).
     ----------------------------------------------------------------------- */
  const workGrid = document.querySelector('[data-cases-grid]');
  const workCards = workGrid ? [...workGrid.querySelectorAll('.card')] : [];
  const WORK_OFFSETS = [0, 92, 46, -68, 128, -32];
  const WORK_REVEAL = [0, 0, 0, 68, 92, 76];
  workCards.forEach((c, i) => { if (WORK_REVEAL[i]) c.style.setProperty('--reveal-y', WORK_REVEAL[i] + 'px'); });
  const updateWorkParallax = () => {
    if (reduced || !workGrid || innerWidth < 810) return;
    const r = workGrid.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    const start = vh - 0.25 * Math.min(r.height, vh);
    const p = clamp((start - r.top) / (start + r.height), 0, 1);
    // 05: el grid va a 2 columnas también en escritorio (css/sistema-05.css) → patrón alterno
    const twoCols = getComputedStyle(workGrid).gridTemplateColumns.split(' ').length < 3;
    const alt = innerWidth < 1200 ? 64 : 96;
    workCards.forEach((c, i) => {
      const off = twoCols ? (i % 2 ? alt : 0) : WORK_OFFSETS[i % WORK_OFFSETS.length];
      c.style.setProperty('--py', (off * p).toFixed(2) + 'px');
    });
  };

  /* -----------------------------------------------------------------------
     LOOP
     ----------------------------------------------------------------------- */
  core.onTick(() => {
    updateStage();
    updateLogo();
    updateNewsTint();
    updateWorkParallax();
  });

  /* Restauración desde bfcache (navegación Atrás / Adelante) */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    endLoader();
    introX = 0;
    const shape = navLogo && navLogo.querySelector('.logo-shape');
    if (shape) { shape.style.removeProperty('opacity'); shape.style.removeProperty('mask'); }
    newsOn = false;
    measureLogo();
    fitClaim();
    updateStage();
    updateLogo();
    core.updateNavTheme();
    updateNewsTint();
    if (!reduced && heroVideo && !userPausedHero && heroVideo.muted && (!stage || stage.getBoundingClientRect().bottom > 0)) {
      heroVideo.play().catch(() => {});
    }
    syncCtrls();
  });

  /* -----------------------------------------------------------------------
     SINCE 1990 — parte de opacidad 0 y aparece cuando el texto ha cubierto el
     20 % inferior del viewport (cruza el 80 % de la altura); al seguir bajando
     desaparece cuando entra en el 20 % superior. Reversible al volver a subir.
     Se observa el texto (.since__txt), no el <p>, para no contar su padding.
     ----------------------------------------------------------------------- */
  const since = document.querySelector('.since');
  const sinceTxt = since && since.querySelector('.since__txt');
  if (since && sinceTxt && !reduced && 'IntersectionObserver' in window) {
    since.classList.add('since--fx');
    new IntersectionObserver(([e]) => {
      since.classList.toggle('is-in', e.isIntersecting);
    }, { rootMargin: '-20% 0px -20% 0px' }).observe(sinceTxt);
  }

  runIntro();
})();
