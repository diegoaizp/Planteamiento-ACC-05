# ACC — Sistema de diseño

Fuente de verdad visual, tipográfica, funcional y de accesibilidad del sitio web de **ACC**. Todos los tokens base residen en `css/tokens.css` y se extienden mediante las hojas modulares de componentes y páginas.

---

## 0. Planteamiento 05 · escala y contenedores (referencia basar.studio/services)

Copia del planteamiento 04 con el mismo contenido. De la referencia se toman **solo** la escala tipográfica, el ancho máximo del contenido y los márgenes. Del 04 se mantienen la cabecera y los botones del menú, los titulares de sección (serif centrada, fija hasta que el contenido la arrastra, con la fusión bajo el puntero), el puntero «Ver reel» y el footer.

- **Tipografías** (`css/tokens.css`): `--font` = **Scto Grotesk A** · `--font-display` = **PP Editorial New** (`assets/fonts/PPEditorialNew/`: Ultralight 200, Regular 400, Ultrabold 800 con cursivas; sin Light 300). Licencia Pangram Pangram «Free For Personal Use»: hace falta la comercial para publicar.
- **Negro:** `--c-black` = `#1b1b1c` (antes `#000000`), también en los filtros de fusión y el favicon.
- **Sistema 05** (`css/sistema-05.css`): se carga la última en todas las páginas.
  - **Contenedor de 1600 px:** `--pad` es el margen y a la vez el borde del contenedor: 70 px (20 en móvil) y, a partir de 1740 px de ventana, `calc(50vw - 800px)`. Toda sección con `padding: … var(--pad)` queda en 1600. `js/main.js` y `js/hero-parker.js` resuelven ese `calc()` midiendo.
  - **Escala** (`--fs-*`) y tokens del 04 redirigidos a ella:

| Breakpoint | móvil < 810 | tablet 810–1199 | escritorio 1200–1679 | grande ≥ 1680 |
|---|---|---|---|---|
| `--fs-display` serif 1.2 → `--t-statement`, `--t-case-head`, `--t-case-title` | 36 | 50 | 50 | 66 |
| `--fs-title` sans 1.3 → `--t-list`, `--t-value`, `--t-subtitle` | 29 | 36 | 36 | 45 |
| `--fs-text` sans 1.3 → `--t-case-body`, `--t-h3`, `--t-lead`, tarjetas | 17 | 21 | 21 | 26 |
| `--fs-label` → `--t-label` | 11 (14) | 12 | 15 | 15 |
| `--fs-mini` MAYÚSC. +0.05em → `--t-micro`, etiquetas en píldora | 10 | 11 | 11 | 12 |
| `--fs-cta` · `--fs-caps` | 24 · 26 | 29 · 30 | 29 · 30 | 36 · 44 |

  - Se quedan como en el 04: `--t-section` (titulares), `--t-claim`, `--t-ui` (cabecera), `--t-body`, `--t-small`, `--t-marquee`.
  - `.statement__text` en PP Editorial New Regular; palabras `.hl` en Scto Grotesk A redonda a `1.08em` (misma altura de x que Editorial New). Interletrado base 0.
- **Cabecera:** la del 04, de lado a lado del viewport (no se ciñe al contenedor): `--pad-header` 70 px (20 en móvil). El menú abierto usa el mismo margen.
- **Home:** hero con 100 px entre la cabecera y el titular (80 en móvil). Manifiesto en PP Editorial New a `--fs-display` (50 / 66 / 36), centrado y a todo el ancho del contenedor de 1600, con el espacio del 04 respecto al hero: hoja de 80vh de alto mínimo, párrafo centrado en vertical y 120 px arriba y abajo (móvil: sin alto mínimo, 48 / 96 px). La frase de sectores, igual. Proyectos y Noticias como en el 04 (centrados, fijos hasta que el grid los arrastra, con `data-title-fusion`) pero a **94 px fijos** (en móvil, lo que quepa a lo ancho) y en PP Editorial New **Regular 400**, y con los grids a todo el ancho de la página: mismo margen que la cabecera (`--pad-header`).
- **Nosotros · Grupo ACC en órbita** (`#grupo`, `css/orbit.css` + `js/orbit.js`), como el bloque «location» de basar.studio/studio: titular serif, entradilla y píldora centrados; cinco imágenes (`assets/grupo/*-1.jpg`) que aparecen y giran en elipse al entrar el ratón en la franja y se recogen y desaparecen al salir. En táctil se encienden con la sección a media pantalla; con «reducir movimiento», sin giro.

---|---|---|---|---|
| `--fs-display` serif 1.2 (manifiesto, sectores) | 36 | 50 | 50 | 66 |
| `--fs-title` sans 1.3 (titulares de sección) | 29 | 36 | 36 | 45 |
| `--fs-caps` sans MAYÚSC. 1.2 | 26 | 30 | 30 | 44 |
| `--fs-cta` (botón circular) | 24 | 29 | 29 | 36 |
| `--fs-text` sans 1.3 (texto, tarjetas) | 17 | 21 | 21 | 26 |
| `--fs-label` MAYÚSC. +0.02em | 11 | 12 | 15 | 15 |
| `--fs-mini` MAYÚSC. +0.05em (nav, píldoras) | 10 | 11 | 11 | 12 |
| `--pad` margen de sección | 20 | 70 | 70 | 70 |
| `--pad-statement` frases serif | 20 | 40 | 40 | 40 |
| `--sec-top` / `--sec-bottom` | 50 / 90 | 120 / 140 | 120 / 140 | 120 / 140 |

- **Contenedor:** `--container` 1600 px centrado (`.wrap`); `--edge` = el margen o lo que sobra a los lados (nav, hero, menú y frases se alinean con él). Nav a 20 px del borde, píldoras de 34 px.
- **Layout `.split`:** titular sans (`.split__title`, fijo a 120 px) en 1/3 + contenido (`.split__body`) en 2/3, hueco 20 px. Por debajo de 1200 se apila (los grids de imágenes necesitan el ancho).
- **Home:** Proyectos → casos a 2 columnas en la columna de 2/3 (parallax alterno, `js/main.js`). Noticias → 5 tarjetas + «Todas las noticias» como sexta celda (3 columnas; móvil 2 + CTA). Manifiesto y frase de sectores → Editorial New Regular a `--fs-display`, alineados a la izquierda, palabras destacadas en Scto Grotesk A redonda. Título y descripción de los casos de Proyectos un paso por encima de `--fs-text` (`--fs-card`: 24 px; 30 en grande, 19 en móvil).

---

## 1. Color y accesibilidad cromática

### Base y superficie
- **Negro y blanco:** `--c-black` `#000000` y `--c-white` `#ffffff`.
- **Superficie cálida por defecto:** `--c-page` `#ebeae6` (`css/tokens.css`). Evita el deslumbramiento del blanco puro manteniendo contraste óptimo con la tinta negra (**17,65:1**).
- **Tinte dinámico de página (`--page-tint`):** propiedad personalizada aplicada sobre `<html>` al interactuar con palabras destacadas (`.hl`), sectores o tramos narrativos (`data-tint`, `data-svc`). Todas las secciones claras leen `background: var(--page-tint, var(--c-page))` con transición de `0.45s`, evitando cortes entre bloques contiguos.

### Paleta ACC (9 colores)
Paleta plana sin tonos profundos. Todos los colores llevan tinta negra (`#000000`) y superan WCAG AA (≥4,5:1):

| Color | Token | Hex | Contraste con negro |
|---|---|---|---|
| Coral (marca) | `--c-coral` | `#ff5850` | 6,76:1 |
| Orange | `--c-orange` | `#fe5e0c` | 6,82:1 |
| Yellow | `--c-yellow` | `#ffd650` | 14,99:1 |
| Green | `--c-green` | `#64bf97` | 9,44:1 |
| Blue | `--c-blue` | `#4aaac7` | 7,87:1 |
| Sky | `--c-sky` | `#d6e7fc` | 16,70:1 |
| Lilac | `--c-lilac` | `#ca9df1` | 9,60:1 |
| Pink | `--c-pink` | `#ffc2d2` | 13,90:1 |
| Cream | `--c-cream` | `#fdf5ef` | 19,48:1 |

### Pares tinte → fondo
Donde un componente necesita dos tonos (tarjeta de Sectores, panel del listado de sectores, gif de la frase de sectores, `--case-c-deep`), `--c-<color>-deep` apunta a otro color de la paleta y los logotipos van siempre en negro:

| Tinte | Fondo (`-deep`) |
|---|---|
| `coral` | `orange` |
| `orange` | `yellow` |
| `yellow` | `orange` |
| `green` | `blue` |
| `blue` | `sky` |
| `sky` | `blue` |
| `lilac` | `pink` |
| `pink` | `coral` |
| `cream` | `pink` |

### Usos de marca
- `--c-coral` `#ff5850`: CTA «Más proyectos», menú modal a pantalla completa, píldora de página activa en la cabecera y franja marquee de la newsletter (prefooter).
- `--c-green` `#64bf97`: CTA «Todas las noticias».
- `--c-cream` `#fdf5ef`: fondo de `noticias.html` y tinte de Servicios / especialidad de servicio.
- `--c-pink` `#ffc2d2`: tinte de página en Nosotros y Grupo ACC (cita «Cambiar es nuestra manera de avanzar» y pasos de ACC en Ecosistema) y tinte de la categoría «Dentro de ACC» en Noticias.
- **Velo blanco translúcido** (`--c-veil` + `backdrop-filter: blur(24px)`, texto/icono `--c-veil-ink`; hover de botón oscuro `--c-veil-ink-hover`): superficie común de los controles sobre imagen o vídeo — controles del reel de la home, botón play de los vídeos de caso y cursor «Arrastra» de los carruseles. Hover: blanco sólido.
- Colores ajenos a la paleta que se conservan por ser marca de terceros: Lurnova `#9c54e8` y SolidKey `#161D6D` (Ecosistema).

### Tokens funcionales y cumplimiento WCAG AA
Ninguna hoja de página escribe colores en hex o `rgba()`: todo sale de estos tokens (salvo los valores iniciales de `@property`, que no admiten `var()`, y el gris de «Since 1990», ver nota).

| Token | Valor | Uso |
|---|---|---|
| `--c-fill` | `rgba(0,0,0,0.06)` | Fondo de imágenes y vídeos mientras cargan, píldoras de etiqueta. Funciona sobre cualquier tinte |
| `--c-line` | `rgba(0,0,0,0.3)` | Filetes y divisores (listas, acordeones, menú, Grupo) |
| `--c-line-soft` | `rgba(0,0,0,0.12)` | Divisores internos (desplegables de formulario) |
| `--c-line-strong` | `rgba(0,0,0,0.56)` | Bordes de campo de formulario y contornos de etiqueta (≥3:1, WCAG 1.4.11) |
| `--c-inv-line` / `--c-inv-line-strong` | `rgba(255,255,255,0.2)` / `0.5` | Divisores y bordes de campo sobre negro o capas oscuras |
| `--c-scrim` | `rgba(0,0,0,0.3)` | Oscurecido sobre vídeo |
| `--c-overlay` | `rgba(0,0,0,0.5)` | Paneles sobre contenido y degradados de pie de foto |
| `--c-veil` / `--c-veil-ink` / `--c-veil-ink-hover` | `rgba(255,255,255,0.55)` / `#181f1f` / `#3a4242` | Velo de controles sobre imagen o vídeo |

> **Nota de accesibilidad pendiente:** «Since 1990» (`css/since.css`) usa `#a4a4a4` sobre `--c-page` (≈2,2:1), por debajo de AA incluso para texto grande (3:1). Se ha mantenido por ser una decisión de diseño; `--c-meta` (`#666666`) cumpliría.

- `--c-meta` `#666666`: metadatos, subtítulos de proyecto y cargos sobre superficies claras.
- `--c-meta-inv` `#999999`: metadatos secundarios sobre superficies oscuras.
- `--c-muted` `rgba(0, 0, 0, 0.62)`: ítems inactivos o secundarios en barras de filtro, listas y etiquetas de capacidades. Alcanza **5,45:1** sobre `#ebeae6`, superando el umbral WCAG AA (≥4,5:1) para texto normal.
- `--focus-ring`: indicador global `:focus-visible` de `2px solid var(--focus-ring)` con `outline-offset: 3px`, garantizando contraste **≥3:1** (WCAG 1.4.11 y 2.4.7) en cualquier superficie:
  - Superficies claras y coloreadas: `--c-black` (`#000000`, **17,65:1** sobre `#ebeae6` y **6,76:1** sobre `#ff5850`).
  - Superficies oscuras (`[data-theme="dark"]`, `.footer`, `.case-next`, `.lock-dialog`): `--c-white` (`#ffffff`, **21:1** sobre `#000000`).
  - Ningún componente interactivo suprime el contorno nativo (`outline: none`) sin proporcionar un indicador equivalente con contraste ≥3:1.

---

## 2. Tipografía

El sistema combina una sans y una serif, activas en todo el sitio (`html[data-typo="serif"]`). La combinación principal es **PP Editorial New + Scto Grotesk A**. Desde «Opciones» del pie (`js/opciones.js`, tokens en `css/tokens.css`) se elige cada una por separado, en dos selectores independientes:

| Selector | Opción | Atributo | Token |
|---|---|---|---|
| Serif | **Editorial New** (por defecto) | — | `--font-display: "PP Editorial New"` |
| Serif | Editorial Old | `data-serif="old"` | `--font-display: "PP Editorial Old"` |
| Serif | Nib Pro | `data-serif="nib"` | `--font-display: "Nib Pro"` |
| Serif | DaVinci | `data-serif="davinci"` | `--font-display: "TRJN DaVinci Text"` |
| Sans | **Scto Grotesk** (por defecto) | — | `--font: "Scto Grotesk A"` |
| Sans | DM Sans | `data-sans="dm"` | `--font: "DM Sans"` |
| Sans | General Sans | `data-sans="general"` | `--font: "General Sans"` |

Con Nib Pro, las palabras destacadas (`.hl`, franja del radar, `em` de Radar y Grupo v2) van en redonda; con el resto de serifs, en cursiva. Dentro de un texto en serif, la sans de las `.hl` se escala para igualar la altura de x (`--hl-sans-scale`: Scto `1.08em`, DM Sans `1.05em`, General Sans `1em`). Donde este documento diga «Scto Grotesk A» para texto de interfaz, se refiere a `--font`. **DM Sans**: local en `assets/fonts/DMSans/` (variable `100`–`1000`, woff2 latin + latin-ext, con cursiva); licencia SIL Open Font License (`OFL.txt`).

1. **Sans (`--font`):** para interfaz, navegación de cabecera, cuerpo de lectura, fichas técnicas, etiquetas, metadatos y botones magnéticos. **General Sans** (principal): local en `assets/fonts/GeneralSans/` (woff2 + woff), Extralight `200` a Bold `700` con cursivas; licencia ITF Free Font License de Fontshare (`FFL.txt`). **Scto Grotesk A** (resto de combinaciones): local en `assets/fonts/SctoGroteskA-*.otf`, pesos `400`, `500`, `600`/`700` (Bold) y `900`. Ambas con `font-display: swap`. Con `data-typo="serif"` se aplica un tracking base de `-0.02em` de especificidad cero (`:where(...)`) únicamente donde el componente no declara el suyo.
2. **Serif (`--font-display`):** la gobierna `css/typo-serif.css`. **Nib Pro** (principal y Nib Pro + Scto): local en `assets/fonts/NibPro/` (woff2 + ttf), cursivas reales, servida un peso por encima del que pide cada regla (`300` → Regular, `400` → SemiBold, `600` → Bold, `700`–`900` → Black); licencia web por confirmar. **TRJN DaVinci Text**: local en `assets/fonts/TRJNDaVinciText/`, solo Regular `400` sin cursiva (la simula el navegador). **PP Editorial Old**: local en `assets/fonts/PPEditorialOld/`, Regular `400` y Ultrabold `800` con cursivas (Ultralight sin declarar: titulares a `300` y hero a `200` se ven en `400`); licencia EULA de Pangram Pangram «Free For Personal Use», para publicar hace falta la comercial. Se reserva para piezas expresivas y titulares en tipo frase (sin mayúsculas forzadas):
   - Titulares de sección (`.section-title`, escala `×1.5` en desktop; `17vw` en tablet y `25vw` en móvil).
   - Claim del hero (`.hero__claim`, tope `--t-claim: 130px` en desktop ajustado dinámicamente al ancho disponible por `js/main.js`; `12vw` en tablet y `13.5vw` en móvil).
   - Palabras interactivas subrayadas (`.hl`): **no** van en serif sino en Scto Grotesk A redonda, a `--hl-sans-scale` (`1.08em`) dentro de un texto serif y a `1em` dentro de uno sans.
   - Nombre de cliente en cabecera de caso (`.case-hero__client`) y eyebrows de bloque narrativo (`.case-block__label`).
   - Nombres de servicio (`.svc__name`), valores (`.about-value__title`), fases de subservicio (`.sub-step__title`), títulos de vacantes (`.tal-job__title`), cifras clave de Talento (`.tal-stat__num`), titulares del menú a pantalla completa (`.mb__title`), CTAs circulares en reposo (`.circle-btn`) y franja de newsletter (`.strip__item`).

### Escala tipográfica base (`css/tokens.css` + `css/typo-serif.css`)

| Rol | Token | Desktop (≥1200) | Tablet (810–1199) | Móvil (<810) | Familia activa / Peso | Interlineado |
|---|---|---|---|---|---|---|
| Título de sección | `--t-section` | `104px` (`156px` serif) | `70px` (`17vw` serif) | `38px` (`25vw` serif) | serif de `--font-display` `400` | `0.95` (`0.9` móvil) |
| Statement / manifiesto | `--t-statement` | `62px` | `62px` | `35px` | Scto Grotesk A `500` · `--track-statement` (`-0.032em`; `-0.025em` móvil) (`.hl` en Serif cursiva) | `1.2` (`1.3` móvil) |
| Claim del hero | `--t-claim` | hasta `130px` (auto-fit) | `12vw` | `13.5vw` | serif de `--font-display` `400` | `1.05` (`1.02` móvil) |
| Lista (sectores / índices) | `--t-list` | `50px` | `40px` | `23px` | Scto Grotesk A `500` (`600` móvil) | `1.2` |
| Subtítulo | `--t-subtitle` | `37px` | `37px` | `19px` | Scto Grotesk A `500` | `1.2` |
| Tarjeta / H3 / etiquetas | `--t-h3` | `23px` | `19px` | `16px` | Scto Grotesk A `500` (`--w-project`) | `1.2` |
| Botón | `--t-button` | `18px` | `18px` | `18px` | Scto Grotesk A `500` · `-0.02em` | `1.6` |
| Interfaz (nav, filtros, índices, enlaces de lista) | `--t-ui` | `20px` | `18px` | `16px` | `--font` `500` · `--track-ui` / `--track-tight` | `1.2`–`1.4` |
| Etiqueta / control | `--t-label` | `16px` | `16px` | `16px` | `--font` `500` | `1.4` |
| Cuerpo y tags | `--t-body` / `--t-tag` | `16px` | `16px` | `14px` (tags) / `16px` | Scto Grotesk A `400` | `1.6` |
| Descripción / entradilla corta | `--t-lead` | `22px` | `20px` | `17px` | `--font` `500` | `1.35` |
| Interfaz secundaria (áreas, cifras, capítulos) | `--t-ui-sm` | `18px` | `16px` | `15px` | `--font` `500` | `1.2`–`1.3` |
| Pequeño (listas compactas, notas, pie en móvil) | `--t-small` | `15px` | `15px` | `14px` | `--font` `500` | `1.35` |
| Micro (versalitas, avisos, Opciones del pie) | `--t-micro` | `13px` | `13px` | `12px` | `--font` · `--track-caps` | `1.35` |
| Franja newsletter | `--t-marquee` | `20px` (`26px` serif) | `20px` (`26px` serif) | `17px` (`26px` serif) | serif de `--font-display` `400` | `1` |

**Regla:** cada `font-size` del sitio sale de esta escala; las variantes por breakpoint se redefinen solo en `css/tokens.css`, nunca en las hojas de página. Excepciones documentadas: tamaños de icono (Material Symbols, ligados al glifo), titulares serif en `vw` de `css/typo-serif.css`, la escala editorial propia de `radar.css` (newsletter independiente) y el ajuste óptico del claim del pie (`22.9px`/`18.75px`, mide lo mismo que el logo de Grupo ACC).

**Interletrado:** `--track-tight` (`-0.02em`, también el base del sitio), `--track-ui` (`-0.01em`, listas y enlaces de interfaz), `--track-caps` (`0.02em`, versalitas), `--track-statement` (manifiesto), `--serif-track` (`-0.04em`, titulares serif) y `--hl-track` (`-0.05em`, palabras destacadas `.hl` en Scto; css/typo-serif.css).

**Breakpoints del sistema:** escritorio `≥1200px` (cabecera expandida desde `≥1024px`), tablet `810–1199px`, móvil `<810px`. Todas las hojas usan estos cortes (`noticia.css` incluida).

### Capa serif (`css/typo-serif.css`)
Una sola capa de reglas, sin sobrescrituras posteriores: variables de ajuste arriba (`--serif-title`, `--serif-big`, `--serif-head`, `--serif-title-weight: 300`, `--serif-track`, `--title-fluid`), después familia, peso e interletrado finales de cada pieza y, al final, los tamaños por breakpoint. Titulares grandes en Light (`--serif-title-weight`) y `--serif-track`; botón circular, franja y palabras `.hl` en Regular `400`.

---

## 2b. Movimiento

Cuatro duraciones y tres curvas para todo el sitio (`css/tokens.css`). Los bucles ambientales (marquees, giro de la estrella, rebote del aviso de scroll) y el zoom lento de imágenes (`1s`–`1.2s`) llevan su propio tiempo.

| Token | Valor | Uso |
|---|---|---|
| `--dur-fast` | `0.25s` | Fundidos, color, microinteracciones |
| `--dur` | `0.45s` | Cambios de estado, escalas, acordeones, tintes de página |
| `--dur-slow` | `0.6s` | Desplazamientos, telón del menú, círculos de CTA |
| `--dur-slower` | `0.9s` | Entradas al hacer scroll (`[data-reveal]`), zoom de tarjeta |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entradas, hovers, desplazamientos |
| `--ease-io` | `cubic-bezier(0.65, 0, 0.35, 1)` | Cambios de estado, acordeones, telones |
| `--ease-quart` | `cubic-bezier(0.76, 0, 0.24, 1)` | Carruseles de palabras del claim (deben coincidir con `SWAP_MS` en JS: `520ms`) |

Excepciones intencionadas: la coreografía de la hamburguesa (`0.2s`/`0.22s`/`0.26s`/`0.32s` con retardos de `0.16s`) y los `520ms` del carrusel del claim. Con `prefers-reduced-motion: reduce` todas las transiciones se anulan (`css/style.css`), el claim queda fijo en la pregunta de cierre y los vídeos perezosos no se reproducen.

---

## 3. Espacio y retícula

- **Margen lateral (`--pad`):** `40px` en escritorio y tablet; `16px` en móvil.
- **Ritmo vertical:** `200px` de padding vertical en las secciones principales (`120px` en móvil) y separación `--page-head-gap` controlada entre cada titular `.page-head` sticky y su contenido.
- **Retícula de 12 columnas:** gap horizontal de `40px` y `--row-gap` de `120px` entre filas (`56px` en móvil).
- **Grid de proyectos (`.work__grid--cases`, home y Proyectos):** 3 columnas iguales (2 en tablet, 1 en móvil) con gap `40px` / `--row-gap`. El ritmo no sale del ancho sino del **formato de imagen** de cada tarjeta (`--ratio`): horizontal `3:2`, cuadrado `1:1` y vertical `3:4`.
  - Fila 1: horizontal · vertical · cuadrado. Fila 2: cuadrado · horizontal · vertical. En Proyectos, `js/proyectos.js` sigue con más combinaciones (`ROWS`) sobre las tarjetas visibles.
  - **Parallax:** cada tarjeta se desplaza a su velocidad (`translate` con `--py`). 1.ª fila `0 / 92 / 46px` (en Proyectos arranca alineada y se separa durante el primer `105%` de pantalla de scroll); filas siguientes con velocidades contrastadas (`−68 / 128 / −32px`, …) desde que entran un 25 % hasta que salen por arriba. Tablet: `0 / 64px` alternos. Móvil y `prefers-reduced-motion`: sin parallax.
  - **Entrada:** a partir de la 2.ª fila cada tarjeta entra desde abajo con distinta distancia (`--reveal-y`: `64–96px`).

---

## 4. Componentes globales

### Loader no bloqueante y navegación (`bfcache`)
- **Intro visual sin bloqueo de scroll:** En la home anterior (`index-2.html`), los trazos A–C–C dibujan el logotipo mediante máscara (`760ms` por trazo, `120ms` de desfase) y después el logo se desliza a su posición (`1500ms`, `cubic-bezier(.65,0,.15,1)`) mientras entran escalonados los elementos de cabecera, el claim y el reel. Durante toda la secuencia **el scroll permanece 100 % libre**: no se aplica `overflow: hidden` sobre `<html>`/`<body>`, no se detiene Lenis ni se fuerza `scrollTo(0, 0)`. Si el usuario tiene `prefers-reduced-motion: reduce` o accede a una URL con `#ancla`, la intro se omite directamente.
- **Compatibilidad con Back/Forward Cache (`bfcache`):** Se preserva la restauración instantánea del navegador al volver atrás o adelante (sin `location.reload()` ni `history.scrollRestoration = 'manual'`). Al dispararse `pageshow` con `event.persisted === true`, `js/menu.js`, `js/main.js` y `js/caso.js` sanean el estado transitorio: cierran el menú si estuviera abierto sin robar el foco, eliminan `.is-loading` y cualquier `--page-tint` residual, recalculan y reactivan `window.accLenis`, y reanudan los vídeos silenciados en pantalla (`[data-hero-video]`, `[data-lazy-video]`) que el navegador hubiera pausado en `pagehide`.

### Cabecera editorial (`Nav`)
Activa en todas las páginas (`css/style.css` + `css/menu.css`, `js/menu.js`):
- **Estado inicial en escritorio (`≥1024px`, `scrollY ≤ 40px`):** muestra el **logotipo ACC** a la izquierda, la barra central `.nav__center` con los **5 titulares de sección** en Scto Grotesk A (`20px/500`: Proyectos, Nosotros, Servicios, Noticias, Talento; subrayado en hover, foco o `aria-current="page"`) y la píldora **Contacto** a la derecha.
- **Estado compacto al hacer scroll (`.nav.is-compact`, `scrollY > 40px`) y en `<1024px`:** `.nav__center` se retira hacia arriba en cascada inversa y recibe el atributo `inert`, mientras a la derecha de Contacto se despliega suavemente el botón circular de **hamburguesa** (`.nav__burger`).
- **Logotipo adaptativo:** fuera de la intro y fuera del hero con vídeo encendido (`nav[data-zone="hero"]`, donde permanece blanco fijo), `.nav__logo` invierte en tiempo real el fondo que tiene detrás mediante `backdrop-filter: blur(40px) grayscale(1) invert(1) contrast(100)` recortado con la máscara vectorial del logo en data URI, asegurando blanco puro sobre fondos oscuros y negro puro sobre fondos claros o fotografía.
- **Píldora de página actual (`.nav .shape-btn[aria-current="page"]`):** fondo coral `#ff5850` con texto negro `#000000` (contraste **6,76:1**, WCAG AA) acompañado de subrayado (`text-decoration: underline; text-underline-offset: 0.18em`) para no indicar la página activa solo mediante color.
- **Apertura del menú:** `.nav__burger` se mantiene en su coordenada exacta y muta de círculo a cuadrado negro (`border-radius: 50% → 0`), cruzando los iconos `menu` y `close` con giro de 90°.

### Menú modal a pantalla completa
`css/menu.css` + `js/menu.js` (`.menu.menu--b`). La segunda mitad de `css/menu.css` (reglas con prefijo `:root`) es la versión vigente del menú —telón coral, titulares en una línea, hamburguesa de dos trazos— y se impone a la primera por especificidad:
- **Composición visual:** overlay fijo a pantalla completa sin scroll interno sobre fondo **coral ACC (`#ff5850`)**. En el cuerpo central (`.mb__list`), los 7 titulares principales (Proyectos, Nosotros, Grupo ACC, Servicios, Noticias, Talento, Contacto) se componen centrados en **serif de `--font-display`** (`--fs: min(12vw, 12svh, 220px)` en desktop, `min(14vw, 12svh, 170px)` en tablet, `min(18vw, 11.5svh, 100px)` en móvil), subrayando la página actual y atenuando el resto al `56%` en hover (≥3:1 WCAG AA sobre `#ff5850`).
- **Submenú tipográfico de Servicios (`.mb__svcs-wrap`):** bajo «Servicios» se despliegan en acordeón (`grid-template-rows: 0fr → 1fr`, con retardo intencional de `0.35s` en hover, apertura inmediata en `:focus-within` y siempre desplegado en pantallas táctiles `hover: none`) los **7 servicios aprobados** en Scto Grotesk A (`clamp(18px, 1.75vw, 28px)`).
- **Pie del menú (`.mb__foot`):** precedido por una línea divisoria que se dibuja de izquierda a derecha (`scaleX`), organiza en 12 columnas el email y teléfono (`.mb__contact`), la dirección de la oficina en Donostia–San Sebastián (`.mb__addr`) y los enlaces a Instagram, LinkedIn y YouTube (`.mb__social`).
- **Contraste WCAG AA verificado:** sobre `#ff5850`, la tinta principal `--menu-ink: #000000` ofrece **6,76:1** y la tinta secundaria `--menu-dim: rgba(0, 0, 0, 0.78)` alcanza **4,67:1** (cumpliendo ≥4,5:1 incluso en cuerpos de `16–18px`), con `--menu-hot: #000000` y filete `--menu-line: rgba(0, 0, 0, 0.32)`.
- **Accesibilidad modal y trampa de foco (`inert` + teclado):**
  - El elemento `<div class="menu" id="menu" data-menu role="dialog" aria-modal="true" aria-label="Menú principal" inert>` utiliza el atributo estándar `inert` siempre que está cerrado o saliendo (`.is-leaving`) —nunca `aria-hidden="true"` sobre descendientes enfocables—.
  - Al abrirse (`setMenu(true)`), retira `inert` de `.menu`, marca como `inert` todos los landmarks y controles externos (`<main>`, `.strip`, `footer.footer`, `.nav__logo`, `.nav__center` —guardando su estado previo— y `.nav__actions > nav`), mueve el foco inicial al primer enlace visible del menú y atrapa `Tab` / `Shift+Tab` en un ciclo cerrado entre `.nav__burger` (botón cerrar) y los enlaces visibles del menú.
  - Al cerrarse (clic en `.nav__burger`, tecla `Escape` o gesto de empuje al final del scroll), vuelve a marcar `menu.inert = true`, restaura el estado `inert` exterior y devuelve el foco a `.nav__burger` (`preventScroll: true`).

### Manifiesto y palabras interactivas (`.hl`)
- `text-wrap: balance` en los párrafos de statement.
- Las palabras clave `.hl[data-gif]` van en Scto Grotesk A redonda subrayada (`1.08em` dentro de texto serif para igualar la altura de x; lo mismo la franja «Radar creativo» y los `<em>` de Grupo v2/v3). Al pasar el cursor, enfocar con teclado (`:focus-visible` de alto contraste) o tocar en móvil, despliegan encima una miniatura flotante `.hl__gif` en formato `3:2` (vídeo en bucle o secuencia de imágenes cada `280ms`) y tiñen toda la página mediante `--page-tint` con el tono claro asignado (`data-bg`).

### Tarjetas de proyecto y noticia
- **Tarjeta de proyecto (`.card`):** imagen o vídeo perezoso (`[data-lazy-video]`) con zoom suave en hover (`scale(1.05)`, `0.9s`), seguido de cliente en negro y título de proyecto en `--c-meta` (`#666666`) al mismo cuerpo y peso (`--t-h3`, `--w-project: 500`).
- **Tarjeta de noticia:** misma estructura más etiqueta superior o inferior de categoría en `--t-tag` (`16px/400`, `14px` en móvil).

### Botones circulares e imán (`.circle-btn`)
- **Base:** círculo de `220px` (`180px` en móvil) con texto subrayado en serif de `--font-display` (`calc(var(--t-h3) * 1.8)`). Coral (`--c-coral`) en Proyectos, Servicios y Contacto; verde (`--c-green`) en Noticias.
- **Círculo por zona (`js/core.js`, `.has-circle-zone`):** con puntero fino y sin `prefers-reduced-motion`, el círculo nace (`scale(0 → 1)`, `--dur-slow`) cuando el ratón entra en la franja que va del final del bloque superior al final de la sección, y crece a `1.08` en hover. Sin JS, en táctil o con «reducir movimiento» queda siempre visible.

### Carruseles de medios (estándar del proyecto)
Toda galería horizontal de imágenes y/o vídeos del proyecto usa **`.case-reel`** (`css/caso.css` + `js/caso.js`); no se crean marquees de medios propios.
- **Estructura:** `section.case-reel` › `.case-reel__head` (aviso «Arrastra →») › `.case-reel__viewport[data-reel]` › `.case-reel__track[data-reel-track]` con `figure.case-reel__item` + `span.case-reel__cursor[data-reel-cursor]`.
- **Comportamiento:** a sangre, avance continuo (`36px/s`), bucle infinito sin costura, arrastre con inercia y flechas de teclado. Varios carruseles por página. `data-reel-dir="-1"` invierte el sentido (alternar sentidos entre carruseles consecutivos); `data-reel-scroll` lo acelera/invierte con el scroll (Nosotros).
- **Medios:** imágenes y vídeos mezclados, todos a la altura del carrusel (`clamp(220px, 40vw, 640px)`), ancho según su proporción (`width`/`height` obligatorios). Los vídeos van `autoplay muted loop playsinline` (las copias del bucle también).
- **Cursor «Arrastra»:** círculo de `120px` con velo blanco translúcido y desenfoque, texto Scto Grotesk A `16px/500` en `#181f1f`; sigue al puntero, se comprime a `0.82` al arrastrar y se oculta en táctil.
- `.case-reel--near` lo pega al medio anterior (`--case-gap-s`) en vez de la separación de bloque.

### Franjas marquee
Franjas tipográficas o de logotipos en flujo continuo (no son galerías de medios: no se arrastran).
- **Logos de clientes (`.about-logos`):** tres filas marquee en sentidos alternos con los logotipos de clientes en negro sobre superficie clara, integradas en la sección Clientes de Nosotros.
- **Newsletter (prefooter, `.strip`):** enlaza a `radar.html` en todas las páginas. Banda coral `--c-coral` de `48px` (`42px` en móvil) con texto negro en flujo continuo («Inscríbete a nuestra newsletter —» + logo de *Radar Creativo* en `.strip__logo`, máscara de `assets/brand/radar-creativo.svg` a alto de mayúscula, 0.72em) separado por una estrella negra de 8 rayos (icono «Eight Ray Star» de Mol Media, Noun Project) en rotación continua (`.strip__dot`, detenido con `prefers-reduced-motion`).

### Footer, certificaciones oficiales y opciones
- **Estructura (`.footer`, `data-theme="dark"`):** fondo negro `#000000` y texto blanco `#ffffff`. En la fila superior `.footer__cols` agrupa las columnas con encabezados en píldora contorneada `.footer__pill` (`Links`, `Contacto` en Donostia–San Sebastián y `Social` con Instagram, LinkedIn, Facebook y YouTube) junto al bloque derecho `.footer__group` (solo `grupo-acc-blanco.svg` a `220px`, sin texto + `.footer__certs` en una sola línea justo debajo). Cierra `.footer__bottom` con `.footer__logo` (`180px`) y `.footer__credits` (`©ACC 2026 · ACC Comunicación · Grupo ACC · Donostia – San Sebastián`).
- **Certificaciones y partners oficiales (`.footer__certs`):** asociado a Grupo ACC: vive dentro de `.footer__group`, bajo `grupo-acc-blanco.svg`, en **una sola línea** (`flex-wrap: nowrap`, `gap: 20px`, `margin-top: 8px`; alineado a la derecha en escritorio y a la izquierda en móvil, `gap: 14px`) en las 15 páginas. Muestra las **5 insignias oficiales vigentes en `acc.com.es`**, exportadas en `assets/certifications/` como PNGs RGBA de 8 bits en blanco puro (`#ffffff`) sobre fondo transparente (sin cajas blancas ni necesidad de `filter: invert()` sobre `#000`):
  1. `assets/certifications/aenor-iso-27001.png` (`279×236`) — **AENOR Seguridad de la Información — ISO/IEC 27001**, envuelto en `<a class="footer__cert-link">` hacia el PDF oficial vigente (`https://www.acc.com.es/sites/default/files/2026-01/CertificadoSI-0002-2026_ES_2026-01-09.pdf`, `target="_blank" rel="noopener"`, con anillo `:focus-visible` blanco de `2px`). Usa el modificador neutro `.footer__cert--seal` (`height: 30px`; `25px` en móvil).
  2. `assets/certifications/google-partner.png` (`108×78`) — **Google Partner**. Usa el modificador neutro `.footer__cert--lockup` (`height: 27px`; `22px` en móvil).
  3. `assets/certifications/microsoft-partner.png` (`125×56`) — **Microsoft Partner** (`.footer__cert`, `height: 22px`; `18px` en móvil).
  4. `assets/certifications/prestashop-expert.png` (`291×96`) — **PrestaShop Expert — Partner Agency** (`.footer__cert`, `height: 22px`; `18px` en móvil).
  5. `assets/certifications/bigcommerce-certified-partner.png` (`193×61`) — **BigCommerce Certified Partner** (`.footer__cert`, `height: 22px`; `18px` en móvil).
- **Opciones de previsualización (`.footer__options`, `js/opciones.js`):** discreto panel plegable inyectado al final de `.footer` (botón `Opciones` en `rgba(255, 255, 255, 0.68)` con contraste ≥4,5:1 sobre negro). `js/opciones.js` se carga en el `<head>` tras `css/tokens.css` para aplicar las preferencias (guardadas en `localStorage`, válidas en todas las páginas) antes del primer pintado. Conmutadores:
  1. `Serif` — **Editorial New** (por defecto, sin atributo), **Editorial Old** (`html[data-serif="old"]`), **Nib Pro** (`html[data-serif="nib"]`) y **DaVinci** (`html[data-serif="davinci"]`). Guarda `acc-serif` (el antiguo valor `nib-scto` se migra a `nib`) y reajusta los titulares que se miden al ancho.
  2. `Sans` — **Scto Grotesk** (por defecto, sin atributo), **DM Sans** (`html[data-sans="dm"]`) y **General Sans** (`html[data-sans="general"]`). Guarda `acc-sans` y reajusta igual.
  3. `Titulares sin desenfoque en hover` — activado por defecto; guarda `acc-fusion` y conmuta `html[data-fusion="off"]`: `js/hero-parker.js` (frase del hero) y `js/title-fusion.js` (titulares con `data-title-fusion`) dejan de aplicar el filtro de fusión bajo el puntero.

### Iconos y scroll suave
- **Iconografía:** siempre **Material Symbols Outlined** cargados desde Google Fonts únicamente con los glifos requeridos por cada página (`&icon_names=` en orden alfabético) y renderizados mediante `<span class="msi" aria-hidden="true">…</span>` (`FILL 0`, `wght 400`, `opsz 48`). En uso habitual: `arrow_back`, `arrow_forward`, `arrow_outward`, `add`, `check`, `close`, `lock`, `menu`.
- **Scroll suave:** Lenis (`lerp: 0.16`, instancia global `window.accLenis`) activo en todo el sitio salvo con `prefers-reduced-motion: reduce`.

---

## 5. Sectores · paleta y logos de clientes

Los logotipos vectoriales residen en `assets/clients/` y están precompilados como data URIs en `js/logos.js` para que las máscaras CSS (`mask-image`) funcionen también abriendo los archivos directamente en local (`file://`). **Si se añade o sustituye un logotipo en `assets/clients/`, debe regenerarse `js/logos.js`.**

| Sector | Gama cromática | Clientes representados |
|---|---|---|
| Alimentación | `yellow` | San Miguel, Palacios, Pernod Ricard, Revolu Green |
| Retail | `lilac` | San Martín Merkatua, BM |
| Deporte | `sky` | SD Eibar, Athletic Club |
| Educación | `green` | Elaienea, UPV/EHU |
| Cultura | `orange` | Euskadiko Orkestra |
| Moda | `pink` | Tuc Tuc |
| Industria | `blue` | GH Cranes, Timac |
| Turismo | `yellow` | Donostia San Sebastián |
| Ciencia y tecnología | `lilac` | Ikerbasque |

*(Los logotipos de sector van siempre en negro sobre el fondo `-deep` del par).*

---

## 6. Páginas y plantillas activas

El proyecto consta de **18 páginas HTML** (17 vistas + `index-2.html`, home anterior sin enlazar), 2 páginas de prueba (`logo-mezcla.html`, `tipografia-mezcla.html`), **23 hojas CSS** y **26 scripts JS**. Los archivos retirados en la revisión del 23-11-2026 (`ecosistema.css/js`, `sectors-list.css`) están en `_backup/revision-completa-2026-11-23/retirados/`.

### 6.1. Home (`index.html` e `index-2.html`)
Archivos específicos: `css/hero-parker.css` + `js/hero-parker.js` (`index.html`), `css/home-reel.css` (`index-2.html`), `css/sectors-phrase.css`, `css/since.css`, `js/main.js`, `js/logos.js`, `js/metalogo.js`.
- **Escenario con reel emergente (`.stage--reel`, `index-2.html` · home anterior):**
  - El escenario arranca sobre fondo gris `#d6d6d6` (con transición desde coral `--c-coral` durante el dibujo no bloqueante del logo). El logotipo ACC queda alineado a la izquierda y el carrusel por palabras del **claim** se sitúa en la mitad derecha en negro e serif de `--font-display` («Cambian las tecnologías / los canales / los comportamientos / las reglas» → «¿Por qué seguir haciendo lo mismo?»). En escritorio (`≥1200px`) le acompaña debajo el indicador `.reel-cue` («Haz scroll», en `#4a4a4a` / negro accesible).
  - El vídeo (`assets/video/acc-reel-16x9.mp4` en escritorio y `assets/video/acc-reel-4x5.mp4` en móvil) asoma inicialmente en la base de la columna izquierda y, al hacer scroll (`160svh` desktop / `190svh` móvil), asciende y abre su `clip-path` hasta llenar el viewport.
  - **Controles del reel (`.reel-ctrl`):** tres botones en píldora de velo blanco translúcido (`rgba(255,255,255,0.55)` + `backdrop-filter: blur(24px)`, blanco sólido en hover y `#181f1f` con icono blanco, contorno `#181f1f` de `2px` y halo blanco de `3px` en `:focus-visible`) en la esquina inferior derecha del vídeo para **pausar/reproducir** (`[data-reel-play]`), **volver a empezar** (`[data-reel-restart]`) y **activar/silenciar sonido** (`[data-reel-sound]`).
  - Cuando el texto del manifiesto rebasa la mitad de la pantalla, `.stage--reel.is-out` desenfoca y apaga automáticamente el reel en `420ms` mientras el manifiesto pasa de blanco a negro.
  - *(La versión previa, con el vídeo `assets/video/acc-hero-background-v3.mp4` a pantalla completa desde el inicio, ya no está en el proyecto).*
- **Hero «Parker» (`index.html` · home actual, `css/hero-parker.css` + `js/hero-parker.js`):**
  - Frase centrada en la serif de `--font-display` (**Nib Pro** por defecto; pide `200`, que con Nib se sirve en Regular) (`line-height: 0.8`, `0.84` en móvil; `letter-spacing: -0.04em`) con el carrusel por palabras del claim: «Cambian / las tecnologías.» → «los canales.» → «los comportamientos.» → «las reglas.» → «¿Por qué seguir / haciendo lo mismo?» (mismos tiempos y curva que el claim de `index.html`: `520ms` `cubic-bezier(.76,0,.24,1)`, `30ms` entre palabras; cada frase se queda `0,9s`, «las reglas.» `1,3s` y la pregunta `3,5s`). 2 líneas en desktop/tablet y 3 en móvil, iguales en todas las frases para que el reel no se mueva. El cuerpo lo ajusta js a la línea más ancha de todas las frases y a que se vea entero el reel en miniatura (`min(470px, 72vw)`, 16:9) que va debajo. Se pausa con el hero tapado, con el reel abierto o en otra pestaña; con `prefers-reduced-motion` solo se muestra la pregunta.
  - El hero es `sticky`: la frase queda fija y el reel sube con el scroll por encima de ella (≥810); después la hoja blanca del manifiesto (`.phero-sheet`, con `--page-tint`) sube y tapa el conjunto, que se oculta y pausa su vídeo.
  - Ratón: la frase se desplaza ±28px y el reel ±12px según la altura del puntero, con inercias distintas. Cursor «Ver reel» con el velo blanco translúcido.
  - *(El componente de notas `data-notes` se retiró en la revisión del 23-11-2026: no lo usaba ninguna página.)*
  - Clic en el reel: el mismo `<video>` se abre a pantalla completa (FLIP, `850ms`, `cubic-bezier(.77,0,.175,1)`) sobre `--c-page`, con sonido y botones de sonido y cerrar; Esc o clic fuera lo devuelve a su sitio.
  - Intro sin bloquear el scroll: logo, frase (las palabras suben en su máscara), reel (sube desde fuera de pantalla) y botones de la nav (bajan), escalonados. Se omite con `prefers-reduced-motion` o con `#ancla`.
- **Proyectos destacados (`.work`):** titular sticky `.page-head`, grid asimétrico de 6 casos (los casos aún sin ficha individual enlazan a `./proyectos.html` y Brutus a `./brutus.html`) y CTA circular coral «Más proyectos».
- **Sectores en frase por defecto (`.sectors-phrase`):** los 9 sectores integrados dentro de un párrafo centrado a cuerpo de statement (`62px/500`; cols 2–11 entre `1200` y `1999px`, cols 3–10 desde `2000px`, todo el ancho por debajo de `1200px`) mediante enlaces `.hl.sectors-phrase__word`. Al hacer hover o foco en un sector, toda la página toma su tono claro (`--page-tint`), el resto de sectores pasa a `--c-muted` y sobre la palabra emerge `.sectors-gif` mostrando en bucle los logos del sector (fondo profundo + tinta clara). En táctil, el primer toque muestra los logos y el segundo abre `proyectos.html?vista=index#sector-<slug>`.
  - *(La vista de lista alternativa `.sectors-list` se retiró en la revisión del 23-11-2026: «Opciones» ya no la activaba y estaba siempre oculta.)*
- **Noticias (`.news`):** carrusel/rejilla de 5 noticias recientes y CTA circular verde «Todas las noticias».

### 6.2. Proyectos (`proyectos.html`)
Archivos: `css/proyectos.css`, `js/proyectos-data.js`, `js/proyectos.js`.
- **Titular y barra de filtros:** «Proyectos» con `.page-head` sticky arrastrado por `.projects-bar`, que agrupa filtros por categoría a la izquierda y conmutador «Cuadrícula / Listado» a la derecha (`20/18/16px`, peso `500`; inactivos en `--c-muted` `rgba(0,0,0,.62)` y activo en negro subrayado). Sincroniza estado en la URL (`?categoria=branding&vista=index#sector-cultura`).
- **Cuadrícula:** repite el vocabulario `5·4·3` de la home con parallax suave por columna (máx. `40px`).
- **Listado por sectores:** agrupa todos los trabajos bajo los 9 sectores. En hover o foco sobre una fila (`.idx-row`, con `:focus-visible` explícito), la página se tiñe con el color claro del sector, el resto se atenúa a `--c-muted` y en escritorio emerge una previsualización `4:5` en las columnas 10–12 que sigue verticalmente al cursor.
- **Casos protegidos (`<dialog class="lock-dialog">`):** modal nativo oscuro con campo de contraseña subrayado y botón coral. Bloquea el rebote de fondo mediante CSS progresivo (`overscroll-behavior: contain` en `.lock-dialog:modal` y `overflow: hidden; overscroll-behavior: contain` en `.lock-dialog::backdrop`) sin alterar `overflow` en `<html>`/`<body>`.

### 6.3. Ficha de caso (`brutus.html`)
Archivos: `css/caso.css`, `css/caso-hero2.css`, `js/caso.js`, `js/caso-hero2.js`. Activos en `assets/case-<cliente>/`.
- **Cabecera interactiva Hero 2 (`[data-hero2]`, `.case-hero2`):**
  - En escritorio y tablet (`≥810px`, recorrido `--hero2-run: 120vh`), `.case-hero2__pin` fija el viewport (`100vh` sticky). Arriba muestra el nombre del cliente a gran escala en serif de `--font-display` ajustado ópticamente al margen (`data-fit`); debajo divide la fila entre titular descriptivo + ficha `.case-facts` (Servicios y Sector, cols 1–5) y el hueco inicial de la imagen (`.case-hero2__slot`, cols 7–12).
  - Con el scroll, el bloque de texto sube al ritmo de la página, la ficha permanece quieta hasta desvanecerse cuando la fotografía la alcanza, y `.case-hero2__media` crece (`inOutCubic`, `scale` `1.12 → 1`) por encima del encabezado hasta ocupar el alto completo del viewport entre márgenes laterales, cambiando `data-theme` a `dark` cuando cubre la franja de la nav.
  - En móvil (`<810px`) o con `prefers-reduced-motion: reduce` (`.reduce-hero2`), el hero no se fija y la imagen se muestra en el flujo normal (`4:5` en móvil, `16:9` en movimiento reducido).
- **Bloques narrativos (`.case-block`):** píldora negra de `46px` con índice (`01`–`03`) + eyebrow en serif de `--font-display` (`.case-block__label`), título en columnas 1–6 (`52/42/28px`) y cuerpo en columnas 7–12 (`24/22/18px`, lh `1.4`).
- **Cita con tinte (`.case-quote[data-tint]`):** tiñe temporalmente la página con `--case-c` (par del sector del caso: Alimentación → `yellow`) al cruzar el centro de la pantalla.
- **Retículas y galería digital (`.case-reel`):** pares `6+6` (`4:5` con desfase de `160px` y parallax `data-par`) y tríos `4+4+4` (`3:4`), más carruseles horizontales a sangre según el estándar de **Carruseles de medios** (ver más abajo).
- **Vídeos de caso (`.case-video`, `js/caso-video.js`):** `video[data-autoplay]` se reproduce en silencio y, si hay varios en pantalla, solo el más centrado; `video[data-hover-play]` (escenas) se reproduce en silencio en hover, uno a la vez (en táctil entra en la lógica del más centrado). Botón play centrado sobre el vídeo (`.case-video__play`, píldora `75×50` / `60×40` móvil con velo blanco translúcido): reproduce con sonido desde el inicio y muestra los controles nativos; al salir de pantalla o terminar vuelve a silencio.
- **Cierre:** franja negra `.case-next` hacia el siguiente caso publicado con ficha en `js/proyectos-data.js` y bloque «Más proyectos» con 4 tarjetas `4:3` priorizadas por sector y servicio.

### 6.4. Nosotros (`nosotros.html`)
Archivos: `css/caso.css`, `css/nosotros.css`, `js/caso.js`, `js/nosotros.js`. Activos en `assets/nosotros/` y `assets/team/`.
- **Intro y galería del estudio:** titular «Nosotros» con `.page-head` sticky, statement («Somos una *agencia* de comunicación, estrategia de marca y marketing digital», con «agencia» en `lilac` + secuencia de fotos) e índice de anclas (`Valores · Personas · Clientes`), seguidos del carrusel arrastrable `.about-reel` acelerado e invertido según el sentido del scroll (`data-reel-scroll`).
- **Propósito y evolución (`.about-spread`):** pliego foto + texto. Foto `4:5` (`about-12`, dos personas caminando) en cols 1–5 y, en cols 7–12, la cita «Cambiar es nuestra manera de *avanzar*.» (`--t-statement`, alineada a la izquierda, con vídeo flotante sobre «avanzar») seguida de la entradilla «Seguimos evolucionando…» (`--t-value`) y «Hoy somos…» (`24/500`). El texto arranca a la altura de la foto y sube con ella hasta que su centro llega al centro del viewport; ahí queda fijo (`sticky`, `top: var(--stick-top)` = (alto del viewport − alto del texto) / 2, mínimo `100px`, calculado en `js/nosotros.js`) mientras la foto sigue subiendo y, cuando su pie alcanza el de la foto, ella lo arrastra (el gesto del grid de casos de antinomy.studio). Este bloque y Grupo ACC toman el ancho del contenedor de Valores (tope `1640px`, centrado). Activa el tinte `--c-pink` y lo mantiene hasta `#valores` (`data-tint-until="#valores"`), donde toma el relevo el `sky` de Valores. Móvil: cita, foto, entradilla y texto apilados.
- **Grupo ACC (`#grupo`, `.about-split`):** titular partido en la serif de titulares («Somos ACC.» a la izquierda, «Y somos Grupo ACC.» a la derecha; `--t-case-head × 1.6`, `9vw` tablet, `12.5vw` móvil); debajo, filete y entradilla (`--t-value`, cols 1–5) frente a texto `24/500` + «Conoce Grupo ACC →» (cols 7–12); cierra una fila de los 5 logos del grupo en negro entre filetes (`.about-logorow`, hover: el resto al 35 %) que enlaza a `grupo-acc.html#<marca>`. La versión anterior (A: entradilla serif escalonada + índice de marcas en celdas) está en `_backup/nosotros-bloques-editorial-A-2026-11-26/`.
- **Valores (`#valores`):** tiñe toda la página en `var(--c-sky)` (`#d6e7fc`) mientras se recorre la lista numerada en columnas 1–8, manteniendo números y títulos en negro `#000000` (en serif de `--font-display` `.about-value__title`) e intercambiando por fundido la fotografía sticky `4:5` en columnas 10–12 según el valor activo.
- **Personas (`#personas`, `.about-team`) y Clientes (`#clientes`):** `#personas` se presenta como una lista tipográfica centrada (`28px/500` nombre en negro + cargo en `#666666`) con subrayado en hover y retrato flotante `.about-peek` (`220px`, `3:4`) que sigue al cursor (`56px`, `1:1` en móvil). `#clientes` abre con el bloque narrativo «Hay una forma bastante sencilla de medir una relación: cuánto dura.» (acompañado del vídeo `planta-analogica`), seguido de `.about-logos` (3 filas marquee en sentidos alternos con logotipos de clientes en negro sobre superficie clara) y el CTA circular coral «¿Hablamos?».

### 6.4b. Grupo ACC · versión anterior (`grupo-acc-v3.html`)
**Sustituida el 27 nov. 2026 por la v3 (6.4d), que pasa a ser `grupo-acc.html`;** esta versión queda en `grupo-acc-v3.html` (no enlazada). Era la página propia, al mismo nivel que Nosotros en el menú (entre Nosotros y Servicios). **Versión sencilla (20 nov. 2026): todos los textos salen de la documentación** («Textos web grupo ACC V2.docx», «Doc.2. Nosotros V2.docx» y «Doc. 6 Talento.docx»); no se añade texto que no esté ahí. Archivos: `css/caso.css`, `css/nosotros.css`, `css/talento.css`, `css/grupo.css`, `js/caso.js`, `js/talento-counters.js`, `js/grupo.js`. Activos en `assets/brand/group/`. Versiones anteriores: la completa (mapa, ejemplo, preguntas) en `_backup/grupo-acc-completa-2026-11-20/` y la del ecosistema en canvas en `_backup/grupo-acc-2026-11-19.html`.
- **Intro:** titular «Grupo ACC» con `.page-head` sticky y el claim «Transformamos ideas en *valor*.» (`.hl[data-gif]` con fotos del estudio y tinte `pink`, `js/grupo.js`).
- **Qué es (`#que-es`):** `.about-cols` con «Ser especialistas es importante. Poder sumar otros especialistas cuando se necesitan, también.» como entradilla y, a la derecha, la definición de Doc. 2 y «Creemos en la especialización…» de Textos V2.
- **Nuestras marcas (`#marcas`, `.grp-sel`):** selector + panel, en el orden del documento (ACC, ACC Ecommerce, ACC Experience, Lurnova, SolidKey). Escritorio (≥810px): a la izquierda (cols 1–5) las cinco pestañas con filete (número · logo en negro · capacidad; inactivas con el logo al 40 %); al pasar o pulsar una, a la derecha (cols 6–12) su panel tintado con el tono de la marca: claim en la serif de titulares (`.grp-sel__claim`), descripción (24/500), etiquetas de Capacidades (`.eco__tag`, en negro sobre el tono) y enlace «Conoce …» (`.eco__link`). Todos los paneles comparten celda, así que la altura no salta. Móvil: acordeón (`+` que gira a `×`, `grid-template-rows 0fr → 1fr`). Sin js: todas abiertas. Teclado: ↑ ↓ Inicio Fin entre pestañas; `#acc`, `#acc-ecommerce`, `#acc-experience`, `#lurnova`, `#solidkey` abren su marca. Tonos: ACC, Ecommerce y Experience → `pink`, Lurnova → `lilac`, SolidKey → `sky`. ACC Experience sigue con «Falta definición» en el documento: se usa su frase provisional y la descripción de «Experiencias de marca».
- **Para los clientes:** titular «¿Qué significa eso para nuestros clientes?» y respuesta centrada en la serif grande (`.grp-answer`).
- **Cifras (`#cifras`):** «Grupo ACC, en resumidas cuentas», el mismo bloque `.tal-stats` de Talento (1990 · 50 profesionales · 50 / 50 · 5,5 M€).
- **Datos estructurados:** JSON-LD `Organization` con `subOrganization` (claims de cada marca).
- **Cierre:** CTA circular coral «¿Hablamos?» (`.about-cta`).

### 6.4c. Grupo ACC · v2 (`grupo-acc-v2.html`, en prueba)
Página nueva desde cero con **el mismo contenido** que `grupo-acc.html` (sin textos nuevos), otra arquitectura. No enlazada desde el menú todavía. Archivos: `css/grupo-v2.css`, `js/grupo-v2.js`, `js/title-fusion.js` (+ `js/caso.js` para el tinte y `js/talento-counters.js` para las cifras).
- **Hero:** titular «Grupo ACC» sticky (`.page-head`, con la fusión de contornos del hero de la home), claim «Transformamos ideas en *valor*.» e **índice de las 5 marcas** (`.g2-eco`: número, logo y área; hover/foco en el tono de la marca; lleva a su tarjeta). En móvil, una marca por fila.
- **Qué es (`#que-es`):** entradilla en la serif (cols 1–8) y definición escalonada (cols 7–12).
- **Nuestras marcas (`#marcas`):** **tarjetas apiladas** (`.g2-card`, sticky a `120px` + `14px` por tarjeta, de modo que asoma el borde de las anteriores). La tapada se encoge (`scale` hasta `0.95`) y apaga su contenido (`--cover`, `js/grupo-v2.js`). Todo el contenido visible: área, logo, claim (serif), descripción, «Capacidades» en píldoras y enlace. Solo apila con ≥810px de ancho y ≥640px de alto; si no, una tras otra. Tonos: ACC → `coral`, Ecommerce → `pink`, Experience → `yellow`, Lurnova → `lilac`, SolidKey → `sky` (variable `--tint` por `data-brand`).
- **Para los clientes:** pregunta y respuesta partida en dos mitades con filete («…*profundidad*.» / «…*llegar más lejos*.»); tiñe la página de `pink` al cruzar el centro (`data-tint`).
- **Cifras (`#cifras`):** fila de 4 con filetes (2×2 en tablet y móvil); `<dt>` antes que `<dd>` y la cifra arriba con `column-reverse`.
- **Cierre:** CTA circular coral «¿Hablamos?».

### 6.4d. Grupo ACC (`grupo-acc.html`) · la v3, oficial desde el 27 nov. 2026
La página repensada **como si la hubiera diseñado basar.studio**: mismo contenido que la versión anterior y la v2 (sin textos nuevos), con el lenguaje de la referencia. Es la página que enlaza el menú (entre Nosotros y Servicios); la versión anterior está en `grupo-acc-v3.html` (6.4b). Archivos: `css/grupo-v3.css` (se carga después de `sistema-05.css` y usa su escala `--fs-*` y `--pad`), `js/grupo-v3.js`, `js/title-fusion.js` y `js/talento-counters.js`. Cabecera, menú, franja y footer, los globales.
- **Lenguaje de la referencia:** sans en Regular (sin negritas) y la serif para frases; etiquetas pequeñas en MAYÚSCULAS (+0.06em); retícula de 12 columnas con hueco de 20 px y la etiqueta en 1/3 frente al contenido en 2/3. **Sin border-radius** en imágenes y tarjetas, como el resto del proyecto (solo las píldoras de Capacidades son redondas).
- **Botones:** el CTA final es el `.circle-btn` de Brutus («¿Hablamos?»). El enlace de cada marca («Conoce …») es `.g3-more`, copia del «Ver proyectos de Branding» de Servicios (`.svc__more`): 20 / 500 con flecha; en hover se subraya solo el texto y la flecha avanza (→; ↗ en diagonal en las webs externas).
- **Titulares de bloque** («Qué es Grupo ACC», «Nuestras marcas»): la etiqueta de la ficha de caso («El reto»), con las mismas clases `.case-block__head` + `.case-block__label` (estilo en `sistema-05.css`: sans 15 / 500, MAYÚSCULAS, +0.02em).
- **Hero:** titular de página «Grupo ACC» centrado (`.page-head.g3-head` + `.section-title` con `data-title-fusion`, como Nosotros y `grupo-acc.html`; hueco 160 / 120 / 80 px) y debajo el índice de las 5 marcas en mosaicos 4:5 con foto y solo el logo, centrado respecto a la foto. Al pasar, la foto se acerca y las demás se apagan (sin tinte). Tablet y móvil: carril horizontal con `scroll-snap`.
- **Qué es (`#que-es`):** etiqueta en 1/3; entradilla serif y definición a 2 columnas en 2/3.
- **Nuestras marcas (`#marcas`):** lista con filetes como los servicios de la referencia: nombre (sans `--fs-title`, rueda al pasar; columnas 1–6), área (columnas 7–11, en la vertical del texto de la ficha) y `+`/`−`; sin numeración. Cada fila abre su ficha sin fondo: foto oscurecida (velo negro al 50 %) con el logo de la marca en blanco encima, claim serif, descripción, Capacidades en píldoras y «Conoce …» (`.g3-more`). Una abierta a la vez; al cargar, todas plegadas; `#acc`, `#acc-ecommerce`, `#acc-experience`, `#lurnova`, `#solidkey` (y los mosaicos del hero) abren la suya y bajan hasta ella (la posición final se calcula antes de cerrar la de encima). Cerradas con `inert`. Sin js (`html.g3-js` no está), todas abiertas. Fotos: `acc-4.jpg`, `eco-portatil.webp`, `exp-projekt.webp`, `lur-adopcion.webp`, `sol-enterprise.webp` (las cuatro últimas, 27 nov.; también en los mosaicos).
- **Tinte de página al desplegar una marca:** mientras la marca abierta está a la vista (su fila asoma al menos 60 px por abajo y el final de su ficha sigue por debajo del 30 % superior de la pantalla; se comprueba al hacer scroll y en cada fotograma mientras los acordeones se abren o cierran), toda la página toma su color (`data-tint` → `--page-tint` en `<html>`, el mecanismo de `style.css`): ACC, Ecommerce y Experience → `pink`; Lurnova → `lilac`; SolidKey → azul marino `--g3-navy` `#2b3e6e` (fuera de la paleta; el 27 nov. se aclaró desde `#1d2b4f`; blanco sobre él 10,4:1). Con el marino (`data-ink="light"`) el texto pasa a blanco (`html.g3-ink-light`) y las secciones y la cabecera, a `data-theme="dark"`; las tarjetas crema de «Clientes» mantienen la tinta negra.
- **Para los clientes:** pregunta en la serif y respuesta en dos tarjetas crema con imagen (`about-14`, `about-18`); sin numeración ni palabras destacadas.
- **Cifras (`#cifras`):** «Grupo ACC, en resumidas cuentas» en el cuerpo de «¿Qué significa eso…?» (`.g3-display`) y 4 columnas con filete negro, etiqueta y la cifra en la serif, sin numeración; cuentan al entrar.
- **CTA:** `.circle-btn` «¿Hablamos?» (`.g3-cta`), sin tarjeta.

### 6.5. Servicios (`servicios.html`)
Archivos: `css/caso.css`, `css/servicios.css`, `js/caso.js`, `js/nosotros.js`, `js/servicios.js`. Vídeos en `assets/video/servicios-*.mp4`.
- **7 servicios aprobados** (sincronizados en los menús de las 15 páginas del sitio): **01 Branding**, **02 Comunicación**, **03 Experience**, **04 RRSS**, **05 Media**, **06 E-commerce** y **07 Mkt. Digital**.
- **Intro:** titular «Servicios» con `.page-head` y statement con tres palabras interactivas `.hl[data-gif]` («marcas» → `yellow`, «ideas» → `lilac`, «experiencias» → `sky`). Sin índice de anclas: la lista de debajo ya muestra los 7 servicios.
- **Servicios en acordeón (`.svc-acc`, `js/servicios.js`):** los 7 servicios a la vista, uno por fila con filete al 30% (lenguaje de las ofertas de Talento). Cada fila es un botón (`aria-expanded` / `aria-controls`) con píldora `01`–`07`, nombre en serif (`--t-statement × 1.35`; `9vw` tablet; `11vw` móvil), «N especialidades» en `--c-muted` (oculto en móvil) y «+» que gira a «×» al abrir. En hover / foco, el resto de filas pasa a `--c-muted`.
  - Apertura con `grid-template-rows: 0fr → 1fr` (`--dur`, `--ease-io`); cerrado, el panel queda en `visibility: hidden` (fuera del tabulador y del árbol accesible). Se pueden abrir varios a la vez; «Desplegar todo / Plegar todo» (`aria-pressed`) los abre o cierra todos.
  - Panel abierto: especialidades (`24/500`) y «Ver proyectos de…» (`./proyectos.html?categoria=<slug>`) en cols 2–7, alineados con el nombre, y vídeo `4:5` en cols 9–11 (8–11 en tablet, debajo en móvil). Las especialidades entran en cascada (40 ms). Solo «Estrategia de marca» enlaza (a `./servicio-estrategia-de-marca.html`, subrayada con flecha); el resto son texto.
  - Anclas: `servicios.html#<servicio>` (menú, otras páginas, atrás/adelante) abre ese servicio; al cargar, sin animación.
  - Tinte: mientras la lista cruza el centro del viewport, la página toma `cream` (`data-svc-tint="var(--c-cream)"`).
- **Cierre:** sin cita; la lista deja `--case-gap` hasta el CTA circular coral «¿Hablamos?».
- Los bloques `.svc` (`.svc__head`, `.svc__more`, `.svc-quote`, `.svc-cta`) siguen en `servicios.css` porque los usan Talento, Contacto y la plantilla de especialidad.

### 6.6. Especialidad de servicio (`servicio-estrategia-de-marca.html`)
Plantilla para páginas de tercer nivel (`Servicios → Branding → Estrategia de marca`). Carga `caso.css`/`caso.js`, `servicios.css`/`servicios.js`, `nosotros.js` y `css/subservicio.css`.
- **Cabecera sticky (`.sub-head__stick`):** agrupa la miga del servicio padre (`01 Branding` → `./servicios.html#branding`) y el titular «Estrategia de marca» en serif de `--font-display` hasta que la frase de apertura (con «tu marca» subrayado y tinte `yellow`) los arrastra.
- **Fases («Cómo lo hacemos»):** 4 bloques contiguos (`01`–`04`) en las columnas centrales (píldora + título `.sub-step__title` en serif de `--font-display` en cols 3–6 y explicación `24/500` en cols 7–10) con tinte de tramo `cream`.
- **Cierre:** cita centrada, CTA circular coral «¿Hablamos?», franja negra «Siguiente especialidad» (hacia `./servicios.html#branding`) y bloque de 4 proyectos de Branding con CTA hacia `./proyectos.html?categoria=branding`.

### 6.7. Noticias (`noticias.html`)
Archivos: `css/noticias.css`, `js/caso.js`, `js/noticias-data.js`, `js/noticias.js`.
- **Superficie:** fondo crema `--c-cream` (`#fdf5ef`).
- **Rejilla al estilo de The Brand Identity** (`the-brandidentity.com/features`), pintada desde los datos de la más reciente a la más antigua: 4 columnas (3 en tablet, 2 en móvil), hueco `40px` (`16px` en móvil).
- **Tarjeta (`.news-thumb`):** imagen `3:2` → **temática** en micro (`--t-micro` `13→12px`, `400`, MAYÚSCULAS) → **titular** en `--font-display` (`27→19px × --serif-head`, lh `1.2`) → **tags** en micro, separados por comas, los 3 primeros y `(+N)` en `--c-meta`. La tarjeta es flex en columna y los tags van con `margin-top: auto`, así quedan alineados en toda la fila. Hover: la temática pasa a coral y la imagen hace zoom `1.05`. Sin fecha (va en la ficha).
- **Filtro:** línea de micro entre filetes al 30 % con «Todas» y cada temática con su total en superíndice; la activa en negro y subrayada.
- **URLs:** `?cat=<clave>` filtra por temática; `?tag=<tag>` por tag (sin distinguir mayúsculas) y muestra el tag activo con ✕ para quitarlo. Sin resultados: mensaje y «Ver todas».
- **Datos:** cada noticia lleva `tags: [...]` (servicios, sectores, formatos).

### 6.7b. Radar creativo (`radar.html`)
Edición mensual del Radar (hoy, agosto 2026) con la navegación por «colecciones» de sidlee.com adaptada al sistema. **Página independiente pensada para leer de corrido, sin clics:** sin menú, sin índice y sin lector aparte. Archivos: `css/radar.css`, `js/radar-data.js` (contenido de la edición), `js/radar.js`. Imágenes en `assets/radar/<edición>/` (hoy, ilustraciones SVG de marcador).
- **Cabecera:** logo ACC que **arranca en la vertical donde empieza la carta del mes** (`.rdr-intro__text`) y, con el scroll (media pantalla de recorrido, ease-out; js/radar.js `moveLogo`), se desliza hasta su sitio habitual a la izquierda (en móviles estrechos se queda a ≥24px del logo Radar), y logo *Radar Creativo* a la derecha (`.rdr-head__radar`, máscara de `.strip__logo`, `26/20/15px` de alto; vuelve a la portada). Sin `menu.css` / `menu.js`, sin franja de newsletter y sin footer: el cierre lleva una línea legal (aviso legal, protección de datos, cookies). En móvil la cabecera lleva fondo `--c-page`.
- **Recorrido (≥810px):** horizontal. `.rdr` mide lo que ocupa el track y `.rdr__pin` queda sticky a `100svh`: el scroll vertical (Lenis), la rueda o el trackpad horizontal, arrastrar con inercia (ratón, lápiz y tacto, `touch-action: pan-y`) y `←` `→` mueven el track. Sin cursor propio («Arrastra» descartado): `grab` / `grabbing`. **Móvil (<810px):** las mismas piezas en vertical.
- **Portada:** píldora de la edición + titular en `--font-display` **arriba a la izquierda** (cols 1–6) y la carta del mes abajo a la derecha (cols 7–12) a cuerpo de entradilla grande (`min(2.35vw, 3.9svh)`, `500`, *cursivas* serif). Mide `86vw` para que **asome la portada de la primera sección**; en móvil, la portada de sección asoma por abajo.
- **Por sección:** **portada** a color (`50vw`, «Sección N.º X» en vertical, intro y nombre en serif —sin píldora de recuento—; si una palabra del nombre no cabe, js reduce el cuerpo (`fitCoverTitles`); el derrame va con `z-index: -1`, bajo el titular; su color se **derrama** sobre la primera señal y se recoge con el scroll, `--bleed`) y **señales** con el **texto entero**: imagen (fondo neutro; al pasar el ratón, **marco interior de 14px del color de la sección**) + sección · nº (sin punto de color) + titular serif `48px` (`42px` tablet, `36px` móvil) + cuerpo `21/400` (lh 1.5; `19px` en tablet y móvil) en columnas de `600px` (`480px` en tablet; separación `64/48px`; titular al ancho exacto de una columna (`--col` en `.rdr-item__text`, `text-wrap: pretty` para que las líneas lleguen al borde); `column-fill: auto`) que crecen hacia la derecha (js fija el ancho al de sus columnas), con hashtags y «Compartir» al final. En móvil, una sola columna.
- **Formatos de imagen** (`data-format` en `.rdr-item__media`; el alto sale del alto útil `--avail` y el ancho de la proporción): `16:9` (0,6), `1:1` (0,72), `4:5` (0,84), `2:3` (0,92) y `9:16` (1). Las imágenes alternan arriba / abajo para dar ritmo.
- **Cierre:** «Bonne rentrée!», CTA circular coral «Suscríbete», «Ediciones anteriores», «Conoce ACC» y línea legal.
- **Enlaces de salida del cuerpo:** `--font-display` regular, sin cursiva ni negrita (aunque el contenido traiga `<em>`/`<strong>` dentro), tinta negra, **resaltados de inicio con el color de la sección** (fondo `--c`, sigue los saltos de línea) y **subrayados en el color del texto** (`1px`, `2px` al pasar el ratón).
- **Firma de quien recomienda** (`.rdr-by`, opcional por señal con `by: { name, role, img }` en `radar-data.js`; se usa en «Compartir es vivir»): pieza propia **entre la imagen de lo recomendado y el texto** (qué → quién → por qué), abajo, a contrapié de la imagen. Píldora «Lo recomienda» + retrato 2:3 de `assets/team/` (alto `min(400px, 60% de --avail)`) con un bloque del color de la sección desplazado `16px` detrás + nombre en `--font-display` a tamaño de titular (`48/42/36px`) + cargo. En móvil, retrato (`min(42vw, 180px)`) y nombre en fila. Va en la señal, no en la portada, porque cada recomendación puede ser de una persona distinta.
- **Píldoras** (`.rdr-pill`, hashtags y «Compartir»): en `--font-display` (`400`).
- **Color por sección** (paleta ACC, tinta negra): Se habla de → `orange`, Nos ha gustado → `pink`, Se viene → `green`, Compartir es vivir → `lilac`.
- **Barra inferior fija (`.rdr-bar`, 60/56px):** progreso de 2px, pista «Haz scroll o arrastra» (se va al moverse), sección anterior / siguiente y, en el centro, dónde estás (texto no interactivo en `--font-display`, 26/22px, sin fondo ni punto de color: sección + `n/total` en `--c-muted`). Solo se ve mientras el escenario ocupa la pantalla.
- **URL:** `?seccion=<slug>&senal=<slug>` se actualiza sin crear historial; un enlace con esos parámetros entra directo a ese punto.
- **Notas:** con el tabulador, el foco lleva el recorrido a la pieza enfocada. Con `prefers-reduced-motion` no hay entradas animadas ni inercia. Para una edición nueva basta con sustituir `js/radar-data.js` (cada señal: `format`, `img`, `body` en HTML…) y sus imágenes.

### 6.8. Ficha de noticia (`noticia.html?slug=…`)
Plantilla dinámica alimentada por `js/noticias-data.js` y `js/noticia.js` (con metadatos y JSON-LD `NewsArticle`). Carga `caso.css`/`caso.js` y `noticias.css`.
- **Cabecera (header--b de The Brand Identity, sin imagen a sangre):** «← Noticias», filete al 30 % y retícula de 12: **detalles** en cols 1–2 (Fecha, Temática enlazada a `?cat=`, minutos de lectura y Compartir: LinkedIn, X, Copiar enlace; etiquetas en micro y valores en `--font-display`), **titular** en cols 3–10 en Scto (`clamp(32px, 3.9vw, 76px)`, `500`, lh `1.07`) y **tags** en cols 11–12 (todos, separados por comas, cada uno enlaza a `noticias.html?tag=`). En tablet y móvil el titular pasa arriba a todo el ancho y detalles y tags quedan debajo, en dos mitades.
- **Cuerpo:** entradilla en `--font-display` (`54→26px`) en cols 2–11; **una sola imagen** centrada en cols 4–9 (3–10 si es apaisada); texto en `--font-display` (`28→19px`, lh `1.38`) en cols 4–9 con el primer párrafo sangrado; subtítulos en Scto `500` y listas con raya.
- **Cita con tinte por categoría:** mientras la cita opcional cruza el centro de la pantalla, la página adopta el color asociado a su temática (`Dentro de ACC` → `pink`, `Experience & Eventos` → `green`, `Equipo & Formación` → `lilac`, `Tendencias & Cultura` → `orange`, `IA & Tecnología` → `sky`, `Marcas & Proyectos` → `yellow`). Cierra con «Siguiente noticia» y 4 noticias relacionadas con la tarjeta de la rejilla.

### 6.9. Talento y ofertas de empleo (`talento.html` y `oferta-*.html`)
Archivos: `css/caso.css`, `css/nosotros.css`, `css/servicios.css`, `css/subservicio.css`, `css/talento.css`, `js/caso.js`, `js/nosotros.js`, `js/servicios.js`.
- **Página de Talento (`talento.html`):**
  - **Intro y panorámica:** titular «Talento» con `.page-head`, frase de apertura con «mentes afines» subrayada (`data-gif` con fotos del equipo y tinte `lilac`) y banda fotográfica `.tal-banner` (`16:7`, ancho `78%` en desktop).
  - **Cultura y cifras (tinte `lilac`):** bloque a dos columnas «¿Qué debes saber antes de entrar en ACC?» y bloque «Grupo ACC, en resumidas cuentas» con rejilla 2×2 `.tal-stats` (`80%` de ancho, máx. `1120px`), cuyas cifras (`1990`, `50`, `50 / 50`, `5,5 M€`) se componen en **serif de `--font-display`** a gran escala (`calc(var(--t-section) * 1.4)`). Mientras estos tramos cruzan el centro, la página se tiñe en `lilac`.
  - **Ofertas activas (`#ofertas`, `.tal-jobs`) y candidatura espontánea:** filas tipográficas delimitadas por filetes al `30%` con puesto en serif de `--font-display` (`.tal-job__title`), metadatos en `#666666` (Área · Donostia–San Sebastián · Jornada completa) y flecha `arrow_forward`, seguidas del bloque `.tal-split` para perfiles abiertos y CTA circular «Escríbenos».
- **Plantillas de oferta (`oferta-estratega-de-marca.html`, `oferta-especialista-seo-geo.html`, `oferta-disenador-grafico.html`):**
  - Cada vacante cuenta con URL propia y datos estructurados `JobPosting` (JSON-LD) con sede en **Donostia–San Sebastián**.
  - Cabecera centrada `.job-hero` («← Talento» + puesto sticky en `.sub-head__stick`, entradilla y ficha `.job-facts` de 4 columnas: Área, Ubicación, Jornada y Modalidad), 4 bloques narrativos (`01 El puesto`, `02 Qué harás`, `03 Qué buscamos`, `04 Qué ofrecemos`) con listas `.job-list`, cita de cierre, CTA circular «Inscríbete» (`mailto:`) y franja negra `.case-next` («Siguiente oferta»).

### 6.10. Contacto (`contacto.html`)
Archivos: `css/caso.css`, `css/servicios.css`, `css/contacto.css`, `js/caso.js`, `js/nosotros.js`, `js/contacto.js`.
- **Cabecera:** «Contacto» activo en la píldora de la nav (`aria-current="page"`, coral con texto negro subrayado) y en el menú. Titular con `.page-head` y frase de apertura («Podemos ayudarte más de lo que imaginas. *¿Hablamos?*») con pase de fotos del estudio y tinte `--c-coral`.
- **Columna de datos (cols 1–5, sticky a `140px`; estática en móvil):** encabezado «Contacta con nosotros.» (`52/42/28px`) y lista vertical `.case-facts` con:
  - **Email:** `acc@acc.com.es`
  - **Teléfono:** `+34 943 311 566`
  - **Oficina:** únicamente **Donostia–San Sebastián** (`Portuetxe Kalea 18, 2C · 20018 Donostia–San Sebastián`).
  - **Síguenos:** Instagram, LinkedIn y YouTube, más acceso directo a Talento (`.svc__more`).
- **Formulario accesible (cols 7–12; 6–12 en tablet):** una sola columna con etiquetas en mayúsculas (`16/500`), campos subrayados (`24/500`) con línea animada e indicador de foco accesible (≥3:1), mensajes de validación asociados mediante `aria-invalid` y `aria-describedby` con contraste ≥4,5:1 incluso cuando `--page-tint` es coral, pregunta antispam, casillas cuadradas de `24px`, desplegable legal «Información básica de contacto» (`<details class="ct-privacy">`) y CTA circular coral «Enviar formulario». En maqueta, `js/contacto.js` valida en cliente y muestra la confirmación en pantalla.
