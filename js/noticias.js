/* =========================================================================
   ACC — Noticias (noticias.html) · rejilla al estilo de The Brand Identity
   (the-brandidentity.com/features)
   Datos: js/noticias-data.js (window.ACC_NEWS). Va ANTES de caso.js, que pone
   Lenis, nav, franja y el reveal ([data-reveal]) sobre lo que se pinta aquí.

   · Filtro: «Todas» + una entrada por temática, como la barra de Proyectos
     (gris → negro subrayado al activarse; pulsar la activa la desactiva),
     centrado. Filtra sin recargar, con el mismo fundido corto
   · Rejilla: todas las noticias, de la más reciente a la más antigua, en
     4 columnas (3 en tablet, 2 en móvil). Cada tarjeta:
       imagen 1:1 → TEMÁTICA → titular (serif) → TAGS, (+N)
     Los tags se alinean abajo: la fila de tags queda a la misma altura en
     toda la fila de tarjetas
   · noticias.html?cat=<clave>  solo esa temática
   · noticias.html?tag=<tag>    solo las noticias con ese tag
   ========================================================================= */
(() => {
  'use strict';

  const NEWS = window.ACC_NEWS;
  const root = document.querySelector('[data-news-root]');
  if (!NEWS || !root) return;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const norm = s => String(s).toLocaleLowerCase('es');

  /* Tarjeta: imagen · temática · titular · tags (NEWS.thumb, js/noticias-data.js) */
  const thumb = n => NEWS.thumb(n);

  /* Estado inicial desde la URL (?cat= · ?tag=) ----------------------------- */
  const params = new URLSearchParams(location.search);
  const catKey = params.get('cat');
  let state = {
    cat: catKey && NEWS.cats[catKey] ? catKey : 'todas',
    tag: params.get('tag') || null,
  };
  const tagName = t => t && (NEWS.items.flatMap(n => n.tags || []).find(x => norm(x) === norm(t)) || t);

  /* Barra: «Todas» + temáticas con noticias, como la de Proyectos ---------- */
  const cats = Object.entries(NEWS.cats).filter(([k]) => NEWS.items.some(n => n.cat === k));
  root.innerHTML = `
    <div class="news-bar" data-news-bar data-reveal>
      <ul class="news-bar__cats" aria-label="Filtrar por temática">
        <li><button type="button" class="news-bar__btn" data-news-cat="todas">Todas</button></li>
        ${cats.map(([k, c]) => `<li><button type="button" class="news-bar__btn" data-news-cat="${k}">${esc(c.name)}</button></li>`).join('')}
      </ul>
      <p class="news-bar__tag" data-news-tag hidden></p>
    </div>
    <div class="news-stage" data-news-stage aria-live="polite"></div>`;

  const stage = root.querySelector('[data-news-stage]');
  const tagBox = root.querySelector('[data-news-tag]');
  const core = window.accCore || {};

  /* Pinta la rejilla según el estado y deja la URL al día ------------------- */
  const apply = () => {
    const { cat, tag } = state;
    let items = NEWS.items;
    if (cat !== 'todas') items = items.filter(n => n.cat === cat);
    if (tag) items = items.filter(n => (n.tags || []).some(t => norm(t) === norm(tag)));

    root.querySelectorAll('[data-news-cat]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.newsCat === cat)));

    tagBox.hidden = !tag;
    tagBox.innerHTML = tag ? `<span>Tag</span>
      <button type="button" class="news-bar__btn" aria-pressed="true" data-news-untag aria-label="Quitar el tag ${esc(tagName(tag))}">${esc(tagName(tag))}<span class="material-symbols-outlined" aria-hidden="true">close</span></button>` : '';

    stage.innerHTML = items.length
      ? `<div class="news-grid">${items.map(thumb).join('')}</div>`
      : `<p class="news-empty">No hay noticias con este filtro. <button type="button" class="news-bar__btn" data-news-cat="todas" data-news-untag>Ver todas</button></p>`;
    core.observeAll?.(stage);

    const label = [tag && tagName(tag), cat !== 'todas' && NEWS.cats[cat].name].filter(Boolean).join(' · ');
    document.title = label ? `${label} — Noticias — ACC` : 'Noticias — ACC';

    const p = new URLSearchParams(location.search);
    cat === 'todas' ? p.delete('cat') : p.set('cat', cat);
    tag ? p.set('tag', tag) : p.delete('tag');
    const q = p.toString();
    history.replaceState(null, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
    if (core.lenis) requestAnimationFrame(() => core.lenis.resize());
  };

  /* Cambio: fundido corto, se recompone y, si la barra no se ve, vuelve arriba */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  const change = next => {
    const s = { ...state, ...next };
    if (busy || (s.cat === state.cat && s.tag === state.tag)) return;
    busy = true;
    stage.classList.add('is-swapping');
    setTimeout(() => {
      state = s;
      apply();
      const bar = root.querySelector('[data-news-bar]');
      if (bar.getBoundingClientRect().top < 0) {
        const y = bar.getBoundingClientRect().top + scrollY - 160;
        core.lenis ? core.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
      }
      requestAnimationFrame(() => { stage.classList.remove('is-swapping'); busy = false; });
    }, reduced ? 0 : 230);
  };

  root.addEventListener('click', e => {
    const untag = e.target.closest('[data-news-untag]');
    const catBtn = e.target.closest('[data-news-cat]');
    if (catBtn) {
      const key = catBtn.dataset.newsCat;
      // Pulsar la temática activa la desactiva (como en Proyectos)
      change({ cat: key === state.cat ? 'todas' : key, ...(untag ? { tag: null } : {}) });
    } else if (untag) {
      change({ tag: null });
    }
  });

  apply();
})();
