/* =========================================================================
   ACC — Noticia (noticia.html?slug=…) · maqueta de serious.business
   Datos: js/noticias-data.js (window.ACC_NEWS). Va ANTES de caso.js, que pone
   Lenis, nav, franja y el reveal ([data-reveal]) sobre lo que se pinta aquí.
   · Sin slug: la noticia más reciente. Slug desconocido: vuelve a Noticias
   · Cabecera: «Temática | fecha | lectura» (la serie, si es de Radar ACC)
     · titular · entradilla en cursiva
   · Imagen ancha (1024:535) · texto en una columna: cuerpo en Scto Grotesk,
     intertítulos en serif, cita opcional y cierre (contacto · Tags · Compartir)
   · Más noticias: 5 tarjetas en la rejilla de la home (.news__grid), con la
     tarjeta de noticias.html (NEWS.thumb · .news-thumb de css/noticias.css),
     primero la misma temática
   ========================================================================= */
(() => {
  'use strict';

  const NEWS = window.ACC_NEWS;
  if (!NEWS) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const items = NEWS.items;
  const slug = new URLSearchParams(location.search).get('slug');
  const idx = slug ? items.findIndex(n => n.slug === slug) : 0;
  if (idx < 0) { location.replace('./noticias.html'); return; }
  const n = items[idx];
  const cat = NEWS.cats[n.cat] || {};
  const series = n.series && NEWS.series ? NEWS.series[n.series] : null;
  // Fecha corta como la referencia: «28.oct.2026»
  const shortDate = x => {
    const d = new Date(`${x.date}T12:00:00`);
    const m = d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
    return `${d.getDate()}.${m}.${d.getFullYear()}`;
  };

  /* SEO básico: título, descripción y datos estructurados ------------------- */
  document.title = `${n.title} — Noticias — ACC`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = n.lead;
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', `${n.title} — ACC`);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', n.lead);
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'NewsArticle',
    headline: n.title, description: n.lead, datePublished: n.date,
    image: new URL(n.image, location.href).href, articleSection: cat.name,
    publisher: { '@type': 'Organization', name: 'ACC' },
  });
  document.head.appendChild(ld);

  /* Cabecera: «Temática | fecha | lectura» · titular · entradilla ----------- */
  const catLink = $('[data-post-cat]');
  catLink.textContent = series ? series.name : (cat.name || 'Noticias');
  catLink.href = n.cat ? `./noticias.html?cat=${encodeURIComponent(n.cat)}` : './noticias.html';
  const time = $('[data-post-date]');
  time.textContent = shortDate(n);
  time.dateTime = n.date;
  $('[data-post-read]').textContent = `${n.read} min de lectura`;
  $('[data-post-lead]').textContent = n.lead;

  /* Entrada del titular — palabra a palabra, en su sitio ---------------------
     Cada palabra va en un <span class="nx-word">; con .is-typing en el h1
     están a opacidad 0 (ocupando ya su hueco) y van apareciendo con un
     fundido, una cada 110 ms (todo el titular en 1,4 s como mucho). Sin
     desplazamiento. Con el titular entero, se suelta el resto de la página
     (html.nx-hold → nx-release, puestos en el <head>). Solo si el <head> ha
     puesto nx-hold: no al volver atrás ni con movimiento reducido */
  const h1 = $('[data-post-title]');
  const words = n.title.trim().split(/\s+/);
  h1.innerHTML = words.map(w => `<span class="nx-word">${esc(w)}</span>`).join(' ');
  const docEl = document.documentElement;
  if (docEl.classList.contains('nx-hold')) {
    h1.classList.add('is-typing');
    const spans = [...h1.querySelectorAll('.nx-word')];
    const step = Math.min(110, 1400 / spans.length);
    spans.forEach((s, i) => setTimeout(() => s.classList.add('is-on'), 250 + i * step));
    // Última palabra ya fundida: el h1 vuelve a ser texto normal y aparece el resto
    setTimeout(() => {
      h1.classList.remove('is-typing');
      docEl.classList.add('nx-release');
      docEl.classList.remove('nx-hold');
      setTimeout(() => docEl.classList.remove('nx-release'), 1000);
    }, 250 + (spans.length - 1) * step + 600);
  }

  /* Imagen: el marcador ancho de la referencia (1024:535, recorta con cover) */
  $('[data-post-media]').innerHTML =
    `<img src="${n.image}" alt="${esc(n.alt || '')}" decoding="async" />`;

  /* Texto: cuerpo, cita y cierre (contacto · Tags · Compartir) -------------- */
  const block = b => {
    if (typeof b === 'string') return `<p data-reveal>${esc(b)}</p>`;
    if (b.h2) return `<h2 data-reveal>${esc(b.h2)}</h2>`;
    if (b.ul) return `<ul data-reveal>${b.ul.map(li => `<li>${esc(li)}</li>`).join('')}</ul>`;
    return '';
  };
  const q = n.quote;
  const quote = q ? `
    <blockquote class="nx-quote" data-reveal>
      <p>${esc(q.text)} <span class="nx-quote__hl">${esc(q.hl)}</span>${esc(q.after || '')}</p>
    </blockquote>` : '';
  const mail = `mailto:acc@acc.com.es?subject=${encodeURIComponent(`Re: ${n.title}`)}`;

  const tags = n.tags && n.tags.length ? `
      <div><dt>Tags</dt><dd>${n.tags.map(t =>
        `<a href="./noticias.html?tag=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</dd></div>` : '';

  $('[data-post-text]').innerHTML = `
    ${n.body.map(block).join('')}
    ${quote}
    <p class="nx-outro" data-reveal>Si quieres saber más sobre esto o crees que podemos ayudarte, <a href="${mail}">escríbenos</a>.</p>
    <dl class="nx-foot" data-reveal>${tags}
      <div><dt>Compartir</dt><dd>
        <a data-share="linkedin" target="_blank" rel="noopener">LinkedIn</a>
        <a data-share="x" target="_blank" rel="noopener">X</a>
        <button type="button" data-share="copy">Copiar enlace</button>
      </dd></div>
    </dl>`;

  const url = encodeURIComponent(location.href);
  const share = k => document.querySelector(`[data-share="${k}"]`);
  share('linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  share('x').href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(n.title)}&url=${url}`;
  share('copy').addEventListener('click', e => {
    const btn = e.currentTarget;
    navigator.clipboard?.writeText(location.href).then(() => {
      btn.textContent = 'Enlace copiado';
      setTimeout(() => { btn.textContent = 'Copiar enlace'; }, 2000);
    });
  });

  /* Más noticias: 5 tarjetas como la home, primero la misma temática ------ */
  const related = $('[data-news-related]');
  if (related) {
    const pool = items.filter(x => x !== n);
    const picked = [...pool.filter(x => x.cat === n.cat), ...pool.filter(x => x.cat !== n.cat)].slice(0, 5);
    /* La misma tarjeta que la rejilla de noticias.html (titular sans, tags) */
    related.innerHTML = picked.map(x => NEWS.thumb(x, 3)).join('');
  }

  /* Como en la home: la página se tiñe de crema mientras la sección ocupa el
     centro de la pantalla. Solo quita el tinte si es el suyo (caso.js pone
     el de la cita) */
  const newsSec = $('.nx-more');
  if (newsSec) {
    const root = document.documentElement;
    const CREAM = 'var(--c-cream)';
    let on = false, raf = 0;
    const update = () => {
      raf = 0;
      const r = newsSec.getBoundingClientRect(), mid = innerHeight * 0.5;
      const now = r.top <= mid && r.bottom > mid;
      if (now === on) return;
      on = now;
      if (on) root.style.setProperty('--page-tint', CREAM);
      else if (root.style.getPropertyValue('--page-tint') === CREAM) root.style.removeProperty('--page-tint');
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    addEventListener('pageshow', e => { if (e.persisted) { on = false; update(); } });
    update();
  }
})();
