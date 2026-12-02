/* =========================================================================
   ACC — Noticias (noticias.html) · rejilla al estilo de The Brand Identity
   (the-brandidentity.com/features)
   Datos: js/noticias-data.js (window.ACC_NEWS). Va ANTES de caso.js, que pone
   Lenis, nav, franja y el reveal ([data-reveal]) sobre lo que se pinta aquí.

   · Filtro: «Todas» + una entrada por temática, como la barra de Proyectos
     (gris → negro subrayado al activarse; pulsar la activa la desactiva),
     centrado. Filtra sin recargar, con el mismo fundido corto
   · Página 1: una DESTACADA (la que lleve featured: true o, si no, la más
     reciente del filtro): imagen grande + temática, titular, entradilla,
     fecha y tags. Debajo, 6 tarjetas
   · Páginas siguientes: 6 tarjetas por página
   · Rejilla de 3 columnas (2 en móvil). Cada tarjeta:
       imagen 1:1 → TEMÁTICA → titular → TAGS, (+N)
   · Paginador: ← Anterior · 1 2 3 · Siguiente →  (con la tipografía de los
     filtros). Cambiar de filtro vuelve a la página 1
   · noticias.html?cat=<clave>  solo esa temática
   · noticias.html?tag=<tag>    solo las noticias con ese tag
   · noticias.html?page=<n>     página n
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
  const PER_PAGE = 6;

  /* Destacada: imagen grande · temática · titular · entradilla · fecha · tags */
  const feature = n => {
    const tags = n.tags || [];
    return `
    <a class="news-feature" href="${NEWS.href(n)}" data-reveal>
      <figure class="news-feature__media"><img src="${n.image}" alt="" decoding="async" /></figure>
      <div class="news-feature__body">
        <p class="news-thumb__cat news-feature__cat">${esc(NEWS.catName(n))}</p>
        <h2 class="news-feature__title">${esc(n.title)}</h2>
        ${n.lead ? `<p class="news-feature__lead">${esc(n.lead)}</p>` : ''}
        <p class="news-feature__meta">
          <time datetime="${n.date}">${esc(NEWS.dateLabel(n))}</time>${n.read ? ` · ${n.read} min` : ''}
        </p>
        ${tags.length ? `<p class="news-tags news-thumb__tags news-feature__tags">${tags.map(t => `<span class="news-tag">${esc(t)}</span>`).join('')}</p>` : ''}
        <span class="news-feature__cta">Leer noticia<span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></span>
      </div>
    </a>`;
  };

  /* Paginador: ← Anterior · números · Siguiente → */
  const pager = (page, pages) => {
    if (pages < 2) return '';
    const nums = Array.from({ length: pages }, (_, i) => i + 1).map(i =>
      `<li><button type="button" class="news-bar__btn news-pager__num" data-news-page="${i}"${i === page ? ' aria-current="page" aria-pressed="true"' : ''} aria-label="Página ${i}">${i}</button></li>`).join('');
    return `
    <nav class="news-pager" aria-label="Páginas de noticias">
      <button type="button" class="news-bar__btn news-pager__step" data-news-page="${page - 1}"${page === 1 ? ' disabled' : ''}>
        <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>Anterior</button>
      <ul class="news-pager__nums">${nums}</ul>
      <button type="button" class="news-bar__btn news-pager__step" data-news-page="${page + 1}"${page === pages ? ' disabled' : ''}>
        Siguiente<span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></button>
    </nav>`;
  };

  /* Estado inicial desde la URL (?cat= · ?tag=) ----------------------------- */
  const params = new URLSearchParams(location.search);
  const catKey = params.get('cat');
  let state = {
    cat: catKey && NEWS.cats[catKey] ? catKey : 'todas',
    tag: params.get('tag') || null,
    page: Math.max(1, parseInt(params.get('page'), 10) || 1),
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

    // Destacada (solo en la página 1) y el resto, de 6 en 6
    const lead = items.find(n => n.featured) || items[0];
    const rest = items.filter(n => n !== lead);
    const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE));
    const page = state.page = Math.min(state.page, pages);
    const cards = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    root.querySelectorAll('[data-news-cat]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.newsCat === cat)));

    tagBox.hidden = !tag;
    tagBox.innerHTML = tag ? `<span>Tag</span>
      <button type="button" class="news-bar__btn" aria-pressed="true" data-news-untag aria-label="Quitar el tag ${esc(tagName(tag))}">${esc(tagName(tag))}<span class="material-symbols-outlined" aria-hidden="true">close</span></button>` : '';

    stage.innerHTML = items.length
      ? `${page === 1 ? feature(lead) : ''}
         ${cards.length ? `<div class="news-grid">${cards.map(thumb).join('')}</div>` : ''}
         ${pager(page, pages)}`
      : `<p class="news-empty">No hay noticias con este filtro. <button type="button" class="news-bar__btn" data-news-cat="todas" data-news-untag>Ver todas</button></p>`;
    core.observeAll?.(stage);

    const label = [tag && tagName(tag), cat !== 'todas' && NEWS.cats[cat].name].filter(Boolean).join(' · ');
    const pageLabel = page > 1 ? ` · Página ${page}` : '';
    document.title = label ? `${label}${pageLabel} — Noticias — ACC` : `Noticias${pageLabel} — ACC`;

    const p = new URLSearchParams(location.search);
    cat === 'todas' ? p.delete('cat') : p.set('cat', cat);
    tag ? p.set('tag', tag) : p.delete('tag');
    page > 1 ? p.set('page', page) : p.delete('page');
    const q = p.toString();
    history.replaceState(null, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
    if (core.lenis) requestAnimationFrame(() => core.lenis.resize());
  };

  /* Cambio: fundido corto, se recompone y, si la barra no se ve, vuelve arriba */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  const change = next => {
    const s = { ...state, ...next };
    if (busy || (s.cat === state.cat && s.tag === state.tag && s.page === state.page)) return;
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
    const pageBtn = e.target.closest('[data-news-page]');
    if (pageBtn) {
      if (!pageBtn.disabled) change({ page: +pageBtn.dataset.newsPage });
    } else if (catBtn) {
      const key = catBtn.dataset.newsCat;
      // Pulsar la temática activa la desactiva (como en Proyectos). Filtro nuevo → página 1
      change({ cat: key === state.cat ? 'todas' : key, page: 1, ...(untag ? { tag: null } : {}) });
    } else if (untag) {
      change({ tag: null, page: 1 });
    }
  });

  apply();
})();
