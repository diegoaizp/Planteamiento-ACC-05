# ACC — Sistema de diseño

Fuente de verdad visual, tipográfica, funcional y de accesibilidad del sitio web de **ACC**. Todos los tokens base residen en `css/tokens.css` y se extienden mediante las hojas modulares de componentes y páginas.

---

## 0. Arquitectura del CSS

Orden de carga en todas las páginas (cada hoja solo usa tokens de la anterior):

1. **`css/tokens.css`** — fuente única: `@font-face`, color, escala tipográfica, espacio, radios, rejilla y movimiento, con sus valores por punto de corte. Ninguna otra hoja declara tokens globales.
2. **`css/typo-serif.css`** — capa serif (familia, peso e interletrado de los titulares display; tamaños en `vw` de los titulares de sección). Todas las páginas llevan `html[data-typo="serif"]`.
3. **`css/style.css`** y **`css/menu.css`** — piezas globales (nav, botones, tarjetas, franja, footer, menú).
4. **Hojas de página / componente** (`caso.css`, `nosotros.css`, `acordeon.css`…).
5. **`css/sistema-05.css`** (la última) — rejilla de 12 columnas, jerarquía serif / sans, líneas de sección y ajustes de la home.

**Puntos de corte del sistema:** móvil `< 810` · tablet `810–1199` · escritorio `1200–1679` · grande `≥ 1680`. (Excepción heredada: el menú y el logo de la cabecera cambian a `1023px`.)

**Reglas:**
- Todo `font-size`, margen, relleno, hueco, color, radio, duración y curva sale de un token. Excepciones: tamaños fluidos en `vw` / `clamp()` de titulares XL, menú y Radar; tamaños de icono (Material Symbols); filetes y ajustes ópticos de 1–2 px; valores iniciales de `@property` (no admiten `var()`).
- Las hojas de página no redefinen tokens por breakpoint: si un tamaño necesita otro valor en móvil, se usa (o se crea) el paso de la escala que ya lo tiene.

---

## 1. Color y accesibilidad cromática

### Base y superficie
- **Negro y blanco:** `--c-black` `#1b1b1c` (negro suavizado; también en filtros de fusión y favicon) y `--c-white` `#ffffff`.
- **Superficie cálida por defecto:** `--c-page` `#ebeae6`. Evita el deslumbramiento del blanco puro manteniendo contraste óptimo con la tinta negra (**17,65:1**).
- **Tinte dinámico de página (`--page-tint`):** propiedad aplicada sobre `<html>` al interactuar con palabras destacadas (`.hl`), sectores o tramos narrativos (`data-tint`, `data-svc`). Las secciones claras leen `background: var(--page-tint, var(--c-page))` con transición `--dur`, sin cortes entre bloques contiguos.

### Paleta ACC (9 colores + superficie oscura)
Paleta plana. Todos los colores llevan tinta negra y superan WCAG AA (≥4,5:1):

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
| Navy (superficie oscura de Grupo ACC, tinta blanca) | `--c-navy` | `#2b3e6e` | blanco 10,4:1 |

### Pares tinte → fondo
Donde un componente necesita dos tonos (gif de la frase de sectores en `js/main.js`, `--case-c-deep` de las fichas), `--c-<color>-deep` apunta a otro color de la paleta y los logotipos van siempre en negro. JS los compone por nombre (`var(--c-${color}-deep)`), así que existen los nueve aunque el CSS no los cite:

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
- `--c-cream` `#fdf5ef`: tinte de la sección Noticias de la home, de `noticias.html` y de Servicios / especialidad de servicio.
- `--c-pink` `#ffc2d2`: tinte de página en Nosotros y Grupo ACC y de la categoría «Dentro de ACC» en Noticias.
- **Velo blanco translúcido** (`--c-veil` + `backdrop-filter: blur(24px)`, texto/icono `--c-veil-ink`; hover de botón oscuro `--c-veil-ink-hover`): controles sobre imagen o vídeo — reel de la home, play de los vídeos de caso y cursor «Arrastra». Hover: blanco sólido.

### Tokens funcionales y cumplimiento WCAG AA
Ninguna hoja de página escribe colores en hex o `rgba()`: todo sale de estos tokens (salvo los valores iniciales de `@property` y el oscurecido propio del menú, `--menu-dim`).

| Token | Valor | Uso |
|---|---|---|
| `--c-meta` | `#666666` | Metadatos, subtítulos de proyecto y cargos sobre claro (AA) |
| `--c-meta-inv` | `#999999` | Metadatos sobre negro (footer) |
| `--c-muted` | `rgba(0,0,0,0.62)` | Ítems inactivos en barras de filtro y listas (**5,45:1** sobre `--c-page`) |
| `--c-fill` | `rgba(0,0,0,0.06)` | Fondo de medios mientras cargan, píldoras de etiqueta |
| `--c-line` | `#CECEC5` al 50 % | Todos los filetes y divisores, sobre cualquier fondo |
| `--c-line-strong` | `rgba(0,0,0,0.56)` | Bordes de campo y contornos de etiqueta (≥3:1, WCAG 1.4.11) |
| `--c-inv-soft` / `--c-inv-fill` | blanco al 72 % / 14 % | Texto secundario y fondos de medios en superficies oscuras (Grupo ACC en navy, Nosotros en negro) |
| `--c-inv-line` / `--c-inv-line-strong` | blanco al 20 % / 50 % | Divisores y bordes de campo sobre negro |
| `--c-scrim` | `rgba(27,27,28,0.35)` | Velo suave sobre imagen (mosaicos de Grupo ACC) |
| `--c-overlay` | `rgba(27,27,28,0.5)` | Velo fuerte: paneles, pies de foto, imágenes de marca del acordeón |
| `--c-veil` / `--c-veil-ink` / `--c-veil-ink-hover` | `rgba(255,255,255,0.55)` / `#181f1f` / `#3a4242` | Velo de controles sobre imagen o vídeo |

- `--focus-ring`: indicador global `:focus-visible` de `2px solid var(--focus-ring)` con `outline-offset: 3px` (≥3:1, WCAG 1.4.11 y 2.4.7). Negro en superficies claras y de color; blanco en las oscuras (`[data-theme="dark"]`, `.footer`, `.lock-dialog`, superficies invertidas de Nosotros y Grupo ACC). Ningún componente suprime el contorno sin un indicador equivalente.

---

## 2. Tipografía

Dos familias, fijas (sin selector de alternativas):

1. **Sans — Scto Grotesk A** (`--font`): interfaz, navegación, cuerpo, tarjetas, etiquetas, titulares de bloque. Local en `assets/fonts/SctoGroteskA-*.otf`: Regular `400`, Medium `500`, Bold `600`–`700` y Black `900`.
2. **Serif — TRJN DaVinci Text** (`--font-display`): solo el nivel display (hero, titulares de página y sección, manifiesto y frases, citas, cifras, titular de noticia y oferta). Local en `assets/fonts/TRJNDaVinciText/` (woff2 + woff), **solo Regular 400** y sin cursiva: cualquier peso se sirve en 400 (declarada `100 900`, sin negrita falsa) y la cursiva la simula el navegador. Licencia: `License.txt` en la carpeta.

Ambas con `font-display: swap`. Las palabras destacadas (`.hl`, `.case-quote__hl`, `em` de Grupo ACC) van en Scto Grotesk A redonda; dentro de un texto serif se escalan a `--hl-sans-scale` (**1.06em**: altura de x DaVinci 0,521 / Scto 0,491) y a `1em` dentro de uno sans.

### Jerarquía serif / sans (criterio de instrument.com)
1. **Display, en serif** (Regular): hero, titulares de página y de sección, manifiesto y frases destacadas, citas, titulares XL de Nosotros y Talento, cifras grandes, titular de noticia y de oferta.
2. **Titular, en sans 500** a `--fs-title` / `--fs-title-l`: titulares de bloque, valores, fases, vacantes, entradillas, claims de tarjeta, acordeón y Radar.
3. **Texto e interfaz, en sans**: cuerpo, tarjetas, etiquetas, píldoras, franja, navegación, pies de foto.

### Escala única (`css/tokens.css`)

| Token | móvil | tablet | escritorio | grande | Uso |
|---|---|---|---|---|---|
| `--fs-mini` | 10 | 11 | 11 | 12 | Píldoras y tags (MAYÚSC. `--track-mini`), índices |
| `--fs-label` | 11 | 12 | 15 | 15 | Etiquetas en MAYÚSCULAS (`.sec-rule`, `.case-block__label`), `--track-caps` |
| `--fs-small` | 14 | 15 | 15 | 15 | Metadatos, ayudas de formulario, cursores, avisos legales |
| `--fs-body` | 16 | 16 | 16 | 16 | Cuerpo de lectura, formularios, footer |
| `--fs-ui` | 16 | 18 | 20 | 20 | Navegación, botones, barras de filtro, enlaces con flecha, franja newsletter |
| `--fs-text` | 17 | 21 | 21 | 26 | Texto, tarjetas, entradillas, cuerpo de fichas y artículos |
| `--fs-lead` | 19 | 24 | 24 | 30 | Tarjetas destacadas (Proyectos de la home, noticias), nombres del equipo, entradilla de noticia |
| `--fs-title` | 29 | 36 | 36 | 45 | Titulares de bloque (sans 500) |
| `--fs-title-l` | 32 | 42 | 48 | 60 | Titulares grandes: cabecera de caso, contacto, noticia destacada, claims del acordeón, Radar |
| `--fs-display` | 36 | 50 | 50 | 66 | Frases display, manifiesto, citas (serif) |
| `--fs-display-l` | 43 | 60 | 60 | 79 | Cifras de Talento, titulares XL (`--fs-display` × 1,2) |
| `--fs-headline` | 36 | 56 | 72 | 72 | Titular de noticia y «Ofertas de empleo activas» |
| `--fs-section` | 38 | 70 | 104 | 104 | Base de los titulares de sección (× `--serif-title` × `--serif-head`) y titular de oferta |

**Titulares serif** (`css/typo-serif.css`, ajustes en tokens.css): `--serif-title` (1,5 × `--fs-section`), `--serif-head` (1,08 extra), `--title-fluid` (titulares de página: 126 px a 1728 px de ancho, proporcional a la ventana desde 810), `--home-title` (0,75 en móvil). En tablet y móvil los titulares de sección pasan a `vw`. «Proyectos» y «Noticias» de la home: 94 px fijos (`sistema-05.css`).

**Interletrado** (el base del sitio es 0):

| Token | Valor | Uso |
|---|---|---|
| `--track-hl` | `-0.05em` | Palabras destacadas `.hl` |
| `--track-serif` | `-0.04em` | Titulares serif grandes |
| `--track-statement` | `-0.03em` (`-0.025em` móvil) | Manifiesto y frases |
| `--track-tight` | `-0.02em` | Titulares sans |
| `--track-ui` | `-0.01em` | Listas y enlaces de interfaz |
| `--track-caps` | `0.02em` | Etiquetas en MAYÚSCULAS |
| `--track-mini` | `0.05em` | Píldoras en MAYÚSCULAS |

**Interlineado:** pasos `0.85` (titulares XL serif) · `0.95` · `1` · `1.1` · `1.15` (titulares sans) · `1.2` (frases display) · `1.3` (texto) · `1.4` · `1.5` (cuerpo).

**Pesos:** `400` y `500` en sans (`--w-list`, `--w-project`: 500; listas a 600 en móvil); la serif siempre `400`.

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

### Escala de espacio (`--sp-*`, px)
`4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 56 · 64 · 80 · 96 · 120 · 160 · 200 · 240`. Todos los márgenes, rellenos y huecos usan estos pasos (`var(--sp-24)`; en negativo, `calc(-1 * var(--sp-24))`). Fuera de la escala solo quedan los filetes y ajustes ópticos de 1–2 px y los espaciados fluidos (`clamp()`) de Grupo ACC, Nosotros y el acordeón.

### Tokens semánticos

| Token | móvil | tablet | escritorio | grande | Uso |
|---|---|---|---|---|---|
| `--pad` | 24 | 24 | 40 | 40 | Margen lateral de cabecera, secciones, menú y footer |
| `--gap` | 8 | 8 | 8 | 8 | Hueco de todas las rejillas de 12 columnas |
| `--head-gap` | 32 | 48 | 48 | 48 | Entre una cabecera (titular, `.sec-rule`) y su contenido |
| `--case-gap-s` | 56 | 96 | 120 | 120 | Entre un bloque y su imagen o subsección |
| `--case-gap` | 120 | 160 | 200 | 200 | Entre bloques y secciones de contenido |
| `--row-gap` | 56 | 120 | 120 | 120 | Entre filas del grid de casos |
| `--nav-top` | 20 | 55 | 55 | 55 | Línea superior de la nav |
| `--radius` / `--radius-pill` | 6 / 999 | | | | Todas las cajas de imagen y vídeo (placeholders) / píldoras y botones |

### Rejilla (referencia instrument.com)
Sin ancho máximo: el contenido ocupa la ventana menos `--pad` a cada lado y se coloca en **12 columnas fluidas** con un solo hueco, `--gap`. Con un gap tan corto, entre dos textos se deja **una columna libre** (titular de bloque 1–5 · cuerpo 7–12; fase 1–7 · texto 9–12).

Anchos por columnas (`--span-4/6/8/10`, medidos sobre `100vw − 2 × --pad`), centrados y con un tope en px (`--w-max`, 1650 px): desde 1680 el cuerpo de letra ya no crece, así que el contenedor llena 10 columnas en portátiles y se queda en 1650 px en pantallas muy grandes:

| Token | Uso | Columnas (móvil · tablet · escritorio · grande) |
|---|---|---|
| `--w-frase` | Manifiesto, frases display, citas | 12 · 10 · 10 (máx. `--w-max`) |
| `--w-ancho` | Textos a dos columnas y listas centradas | 12 · 12 · 10 (máx. `--w-max`) |
| `--w-medium` · `.w-medium` | Contenedor centrado (fichas, ofertas, noticia) | 12 · 10 · 10 (máx. `--w-max`) |
| `--w-large` | Las 12 columnas | ventana − 2 × `--pad` |

### Grid de proyectos (`.work__grid--cases`, home y Proyectos)
El ritmo sale del **formato de imagen** de cada tarjeta (`--ratio`: `3:2`, `1:1`, `3:4`). **Parallax** (`js/main.js`, `js/proyectos.js`): a 2 columnas, una sí y una no (64 px en tablet, 96 en escritorio); móvil y `prefers-reduced-motion`, sin parallax. A partir de la 2.ª fila cada tarjeta entra desde abajo con distinta distancia (`--reveal-y`).

---

## 4. Componentes globales

### Navegación y `bfcache`
- **Entrada de la home sin bloqueo de scroll** (`js/hero-parker.js`): logo, frase, reel y botones de la nav entran escalonados; el scroll queda libre durante toda la secuencia. Se omite con `prefers-reduced-motion` o con `#ancla`.
- **Back/Forward Cache:** se preserva la restauración instantánea (sin `location.reload()` ni `history.scrollRestoration = 'manual'`). En `pageshow` con `event.persisted`, `js/menu.js`, `js/main.js` y `js/caso.js` sanean el estado transitorio: cierran el menú sin robar el foco, quitan cualquier `--page-tint` residual, recalculan Lenis y reanudan los vídeos silenciados en pantalla.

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
- **Contraste WCAG AA verificado:** sobre `#ff5850`, la tinta principal `--menu-ink: #000000` ofrece **6,76:1** y la tinta secundaria `--menu-dim: rgba(0, 0, 0, 0.78)` alcanza **4,67:1** (cumpliendo ≥4,5:1 incluso en cuerpos de `16–18px`), con `--menu-hot: #000000` y filete `--menu-line` = `--c-line` (`#CECEC5` al 50 %).
- **Accesibilidad modal y trampa de foco (`inert` + teclado):**
  - El elemento `<div class="menu" id="menu" data-menu role="dialog" aria-modal="true" aria-label="Menú principal" inert>` utiliza el atributo estándar `inert` siempre que está cerrado o saliendo (`.is-leaving`) —nunca `aria-hidden="true"` sobre descendientes enfocables—.
  - Al abrirse (`setMenu(true)`), retira `inert` de `.menu`, marca como `inert` todos los landmarks y controles externos (`<main>`, `.strip`, `footer.footer`, `.nav__logo`, `.nav__center` —guardando su estado previo— y `.nav__actions > nav`), mueve el foco inicial al primer enlace visible del menú y atrapa `Tab` / `Shift+Tab` en un ciclo cerrado entre `.nav__burger` (botón cerrar) y los enlaces visibles del menú.
  - Al cerrarse (clic en `.nav__burger`, tecla `Escape` o gesto de empuje al final del scroll), vuelve a marcar `menu.inert = true`, restaura el estado `inert` exterior y devuelve el foco a `.nav__burger` (`preventScroll: true`).

### Manifiesto y palabras interactivas (`.hl`)
- `text-wrap: balance` en los párrafos de statement.
- Las palabras clave `.hl[data-gif]` van en Scto Grotesk A redonda subrayada (`--hl-sans-scale`, `1.06em`, dentro de texto serif para igualar la altura de x; lo mismo los `<em>` de Grupo ACC). Al pasar el cursor, enfocar con teclado (`:focus-visible` de alto contraste) o tocar en móvil, despliegan encima una miniatura flotante `.hl__gif` en formato `3:2` (vídeo en bucle o secuencia de imágenes cada `280ms`) y tiñen toda la página mediante `--page-tint` con el tono claro asignado (`data-bg`).

### Tarjetas de proyecto y noticia
- **Tarjeta de proyecto (`.card`):** imagen o vídeo perezoso (`[data-lazy-video]`) con zoom suave en hover (`scale(1.05)`, `0.9s`), seguido de cliente en negro y título de proyecto en `--c-meta` (`#666666`) al mismo cuerpo y peso (`--fs-text`, `--w-project: 500`; `--fs-lead` en la home).
- **Tarjeta de noticia:** misma estructura más etiqueta de categoría en píldora (`--fs-mini`, MAYÚSCULAS, `--track-mini`).

### Botones circulares e imán (`.circle-btn`)
- **Base:** círculo de `220px` (`180px` en móvil) con texto subrayado en Scto Grotesk A (`--fs-text`, 500). Coral (`--c-coral`) en Proyectos, Servicios y Contacto; verde (`--c-green`) en Noticias.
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

### Footer y certificaciones oficiales
- **Estructura (`.footer`, `data-theme="dark"`):** fondo `--c-black` y texto blanco. En la fila superior `.footer__cols` agrupa las columnas con encabezados en píldora contorneada `.footer__pill` (`Links`, `Contacto` en Donostia–San Sebastián y `Social` con Instagram, LinkedIn, Facebook y YouTube) junto al bloque derecho `.footer__group` (solo `grupo-acc-blanco.svg` a `220px`, sin texto + `.footer__certs` en una sola línea justo debajo). Cierra `.footer__bottom` con `.footer__logo` (`180px`) y `.footer__credits` (`©ACC 2026 · ACC Comunicación · Grupo ACC · Donostia – San Sebastián`).
- **Certificaciones y partners oficiales (`.footer__certs`):** asociado a Grupo ACC: vive dentro de `.footer__group`, bajo `grupo-acc-blanco.svg`, en **una sola línea** (`flex-wrap: nowrap`, `gap: 20px`, `margin-top: 8px`; alineado a la derecha en escritorio y a la izquierda en móvil, `gap: 14px`) en las 15 páginas. Muestra las **5 insignias oficiales vigentes en `acc.com.es`**, exportadas en `assets/certifications/` como PNGs RGBA de 8 bits en blanco puro (`#ffffff`) sobre fondo transparente (sin cajas blancas ni necesidad de `filter: invert()` sobre `#000`):
  1. `assets/certifications/aenor-iso-27001.png` (`279×236`) — **AENOR Seguridad de la Información — ISO/IEC 27001**, envuelto en `<a class="footer__cert-link">` hacia el PDF oficial vigente (`https://www.acc.com.es/sites/default/files/2026-01/CertificadoSI-0002-2026_ES_2026-01-09.pdf`, `target="_blank" rel="noopener"`, con anillo `:focus-visible` blanco de `2px`). Usa el modificador neutro `.footer__cert--seal` (`height: 30px`; `25px` en móvil).
  2. `assets/certifications/google-partner.png` (`108×78`) — **Google Partner**. Usa el modificador neutro `.footer__cert--lockup` (`height: 27px`; `22px` en móvil).
  3. `assets/certifications/microsoft-partner.png` (`125×56`) — **Microsoft Partner** (`.footer__cert`, `height: 22px`; `18px` en móvil).
  4. `assets/certifications/prestashop-expert.png` (`291×96`) — **PrestaShop Expert — Partner Agency** (`.footer__cert`, `height: 22px`; `18px` en móvil).
  5. `assets/certifications/bigcommerce-certified-partner.png` (`193×61`) — **BigCommerce Certified Partner** (`.footer__cert`, `height: 22px`; `18px` en móvil).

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

El proyecto consta de **17 páginas HTML**, todas enlazadas desde la navegación: `index`, `proyectos`, las fichas `brutus` y `euskadiko-orkestra-arriaga`, `nosotros`, `grupo-acc`, `servicios`, `servicio-estrategia-de-marca`, `noticias`, `noticia` (plantilla por `?slug=`), `radar`, `talento`, las cuatro `oferta-*` y `contacto`. **24 hojas CSS** y **24 scripts JS**, todos en uso. Los tamaños de este apartado se refieren a los tokens de los apartados 2 y 3.

### 6.1. Home (`index.html`)
Archivos específicos: `css/hero-parker.css` + `js/hero-parker.js` (hero), `css/sectors-phrase.css`, `js/main.js` (tinte de Noticias, gifs del manifiesto, frase de sectores y parallax de Proyectos), `js/logos.js`.
- **Hero «Parker» (`css/hero-parker.css` + `js/hero-parker.js`):**
  - Frase centrada en la serif de `--font-display` (`line-height: 0.85`; `--track-serif`) con el carrusel por palabras del claim: «Cambian / las tecnologías.» → «los canales.» → «los comportamientos.» → «las reglas.» → «¿Por qué seguir / haciendo lo mismo?» (`520ms` `cubic-bezier(.76,0,.24,1)`, `30ms` entre palabras; cada frase se queda `0,9s`, «las reglas.» `1,3s` y la pregunta `3,5s`). 2 líneas en desktop/tablet y 3 en móvil, iguales en todas las frases para que el reel no se mueva. El cuerpo lo ajusta js a la línea más ancha y a que se vea entero el reel en miniatura (`min(470px, 72vw)`, 16:9). Se pausa con el hero tapado, con el reel abierto o en otra pestaña; con `prefers-reduced-motion` solo se muestra la pregunta.
  - El hero es `sticky`: la frase queda fija y el reel sube con el scroll por encima de ella (≥810); después la hoja del manifiesto (`.phero-sheet`, con `--page-tint`) sube y tapa el conjunto, que se oculta y pausa su vídeo.
  - Ratón: la frase se desplaza ±28px y el reel ±12px según la altura del puntero. Cursor «Ver reel» con el velo blanco translúcido.
  - Clic en el reel: el mismo `<video>` se abre a pantalla completa (FLIP, `850ms`, `cubic-bezier(.77,0,.175,1)`) con sonido y botones de sonido y cerrar; Esc o clic fuera lo devuelve a su sitio.
- **Manifiesto:** serif a `--fs-display`, centrado en `--w-frase`, con palabras `.hl[data-gif]` (gif y tinte de página al pasar).
- **Proyectos destacados (`.work`):** línea de sección + titular «Proyectos» (94 px fijos), grid de 6 casos a 2 columnas con parallax alterno (título y proyecto a `--fs-lead`) y «Más proyectos».
- **Sectores en frase (`.sectors-phrase`):** los 9 sectores dentro de un párrafo en la serif a `--fs-display`, centrado en `--w-medium`, como enlaces `.hl.sectors-phrase__word`. En hover o foco, la página toma el tono claro del sector (`--page-tint`), el resto pasa a `--c-muted` y sobre la palabra emerge `.sectors-gif` con los logos del sector en bucle (fondo `-deep` del par, logos en negro). En táctil, el primer toque muestra los logos y el segundo abre `proyectos.html?vista=index#sector-<slug>`.
- **Noticias (`.news`):** 5 noticias recientes y «Todas las noticias»; mientras la sección ocupa el centro de la pantalla, la página se tiñe de `--c-cream`.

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
- **Bloques narrativos (`.case-block`):** píldora negra de `46px` con índice (`01`–`03`) + eyebrow en serif de `--font-display` (`.case-block__label`), título en columnas 1–6 (`--fs-title`) y cuerpo en columnas 7–12 (`--fs-text`, lh `1.4`).
- **Cita con tinte (`.case-quote[data-tint]`):** tiñe temporalmente la página con `--case-c` (par del sector del caso: Alimentación → `yellow`) al cruzar el centro de la pantalla.
- **Retículas y galería digital (`.case-reel`):** pares `6+6` (`4:5` con desfase de `160px` y parallax `data-par`) y tríos `4+4+4` (`3:4`), más carruseles horizontales a sangre según el estándar de **Carruseles de medios** (ver más abajo).
- **Vídeos de caso (`.case-video`, `js/caso-video.js`):** `video[data-autoplay]` se reproduce en silencio y, si hay varios en pantalla, solo el más centrado; `video[data-hover-play]` (escenas) se reproduce en silencio en hover, uno a la vez (en táctil entra en la lógica del más centrado). Botón play centrado sobre el vídeo (`.case-video__play`, píldora `75×50` / `60×40` móvil con velo blanco translúcido): reproduce con sonido desde el inicio y muestra los controles nativos; al salir de pantalla o terminar vuelve a silencio.
- **Cierre:** franja negra `.case-next` hacia el siguiente caso publicado con ficha en `js/proyectos-data.js` y bloque «Más proyectos» con 4 tarjetas `4:3` priorizadas por sector y servicio.

### 6.4. Nosotros (`nosotros.html`)
Archivos: `css/caso.css`, `css/nosotros.css`, `js/caso.js`, `js/nosotros.js`. Activos en `assets/nosotros/` y `assets/team/`.
- **Intro y galería del estudio:** titular «Nosotros» con `.page-head` sticky, statement («Somos una *agencia* de comunicación, estrategia de marca y marketing digital», con «agencia» en `lilac` + secuencia de fotos) e índice de anclas (`Valores · Personas · Clientes`), seguidos del carrusel arrastrable `.about-reel` acelerado e invertido según el sentido del scroll (`data-reel-scroll`).
- **Propósito y evolución (`.about-spread`):** pliego foto + texto. Foto `4:5` (`about-12`, dos personas caminando) en cols 1–5 y, en cols 7–12, la cita «Cambiar es nuestra manera de *avanzar*.» (`--fs-display`, alineada a la izquierda, con vídeo flotante sobre «avanzar») seguida de la entradilla «Seguimos evolucionando…» (`--fs-title`) y «Hoy somos…» (`24/500`). El texto arranca a la altura de la foto y sube con ella hasta que su centro llega al centro del viewport; ahí queda fijo (`sticky`, `top: var(--stick-top)` = (alto del viewport − alto del texto) / 2, mínimo `100px`, calculado en `js/nosotros.js`) mientras la foto sigue subiendo y, cuando su pie alcanza el de la foto, ella lo arrastra (el gesto del grid de casos de antinomy.studio). Este bloque y Grupo ACC toman el ancho del contenedor de Valores (tope `1640px`, centrado). Activa el tinte `--c-pink` y lo mantiene hasta `#valores` (`data-tint-until="#valores"`), donde toma el relevo el `sky` de Valores. Móvil: cita, foto, entradilla y texto apilados.
- **Grupo ACC (`#grupo`, `.about-split`):** titular partido en la serif de titulares («Somos ACC.» a la izquierda, «Y somos Grupo ACC.» a la derecha; `--fs-display-l`, `9vw` tablet, `12.5vw` móvil); debajo, filete y entradilla (`--fs-title`, cols 1–5) frente a texto `24/500` + «Conoce Grupo ACC →» (cols 7–12); cierra una fila de los 5 logos del grupo en negro entre filetes (`.about-logorow`, hover: el resto al 35 %) que enlaza a `grupo-acc.html#<marca>`. La versión anterior (A: entradilla serif escalonada + índice de marcas en celdas) está en `_backup/nosotros-bloques-editorial-A-2026-11-26/`.
- **Valores (`#valores`):** tiñe toda la página en `var(--c-sky)` (`#d6e7fc`) mientras se recorre la lista numerada en columnas 1–8, manteniendo números y títulos en negro `#000000` (en serif de `--font-display` `.about-value__title`) e intercambiando por fundido la fotografía sticky `4:5` en columnas 10–12 según el valor activo.
- **Personas (`#personas`, `.about-team`) y Clientes (`#clientes`):** `#personas` se presenta como una lista tipográfica centrada (`28px/500` nombre en negro + cargo en `#666666`) con subrayado en hover y retrato flotante `.about-peek` (`220px`, `3:4`) que sigue al cursor (`56px`, `1:1` en móvil). `#clientes` abre con el bloque narrativo «Hay una forma bastante sencilla de medir una relación: cuánto dura.» (acompañado del vídeo `planta-analogica`), seguido de `.about-logos` (3 filas marquee en sentidos alternos con logotipos de clientes en negro sobre superficie clara) y el CTA circular coral «¿Hablamos?».

### 6.4b. Grupo ACC (`grupo-acc.html`)
La página repensada **como si la hubiera diseñado basar.studio**, con el lenguaje de la referencia. La enlaza el menú (entre Nosotros y Servicios). Archivos: `css/acordeon.css`, `css/grupo-v3.css` (se carga después de `sistema-05.css`), `js/acordeon.js`, `js/grupo-v3.js` y `js/talento-counters.js`. Cabecera, menú, franja y footer, los globales.
- **Lenguaje de la referencia:** sans en Regular (sin negritas) y la serif para frases; etiquetas pequeñas en MAYÚSCULAS (`--fs-mini`, `--track-mini`); retícula de 12 columnas con `--gap` y la etiqueta en 1/3 frente al contenido en 2/3. Imágenes con `border-radius: var(--radius)`, como el resto del proyecto (las píldoras de Capacidades, `--radius-pill`).
- **Botones:** el CTA final es el `.circle-btn` de Brutus («¿Hablamos?»). El enlace de cada marca («Conoce …») es `.g3-more`, copia del «Ver proyectos de Branding» de Servicios (`.svc__more`): `--fs-ui` / 500 con flecha; en hover se subraya solo el texto y la flecha avanza (→; ↗ en diagonal en las webs externas).
- **Titulares de bloque** («Qué es Grupo ACC», «Nuestras marcas»): la etiqueta de la ficha de caso («El reto»), con las mismas clases `.case-block__head` + `.case-block__label` (estilo en `sistema-05.css`: sans `--fs-label` / 500, MAYÚSCULAS, `--track-caps`).
- **Hero:** titular de página «Grupo ACC» centrado (`.page-head.g3-head` + `.section-title`, como Nosotros) y debajo el índice de las 5 marcas en mosaicos 4:5 con foto y solo el logo, centrado respecto a la foto. Al pasar, la foto se acerca y las demás se apagan (sin tinte). Tablet y móvil: carril horizontal con `scroll-snap`.
- **Qué es (`#que-es`):** etiqueta en 1/3; entradilla serif y definición a 2 columnas en 2/3.
- **Nuestras marcas (`#marcas`):** lista con filetes como los servicios de la referencia: nombre (sans `--fs-title`, rueda al pasar; columnas 1–6), área (columnas 7–11, en la vertical del texto de la ficha) y `+`/`−`; sin numeración. Cada fila abre su ficha sin fondo: foto oscurecida (`--c-overlay`) con el logo de la marca en blanco encima, claim serif, descripción, Capacidades en píldoras y «Conoce …» (`.g3-more`). Una abierta a la vez; al cargar, todas plegadas; `#acc`, `#acc-ecommerce`, `#acc-experience`, `#lurnova`, `#solidkey` (y los mosaicos del hero) abren la suya y bajan hasta ella (la posición final se calcula antes de cerrar la de encima). Cerradas con `inert`. Sin js (`html.g3-js` no está), todas abiertas. Fotos: `acc-4.jpg`, `eco-portatil.webp`, `exp-projekt.webp`, `lur-adopcion.webp`, `sol-enterprise.webp` (las cuatro últimas, 27 nov.; también en los mosaicos).
- **Tinte de página al desplegar una marca:** mientras la marca abierta está a la vista (su fila asoma al menos 60 px por abajo y el final de su ficha sigue por debajo del 30 % superior de la pantalla; se comprueba al hacer scroll y en cada fotograma mientras los acordeones se abren o cierran), toda la página toma su color (`data-tint` → `--page-tint` en `<html>`, el mecanismo de `style.css`): ACC, Ecommerce y Experience → `pink`; Lurnova → `lilac`; SolidKey → azul marino `--c-navy` `#2b3e6e` (blanco sobre él 10,4:1). Con el marino (`data-ink="light"`) el texto pasa a blanco (`html.g3-ink-light`) y las secciones y la cabecera, a `data-theme="dark"`; las tarjetas crema de «Clientes» mantienen la tinta negra.
- **Para los clientes:** pregunta en la serif y respuesta en dos tarjetas crema con imagen (`about-14`, `about-18`); sin numeración ni palabras destacadas.
- **Cifras (`#cifras`):** «Grupo ACC, en resumidas cuentas» en el cuerpo de «¿Qué significa eso…?» (`.g3-display`) y 4 columnas con filete negro, etiqueta y la cifra en la serif, sin numeración; cuentan al entrar.
- **CTA:** `.circle-btn` «¿Hablamos?» (`.g3-cta`), sin tarjeta.

### 6.5. Servicios (`servicios.html`)
Archivos: `css/caso.css`, `css/servicios.css`, `js/caso.js`, `js/nosotros.js`, `js/servicios.js`. Vídeos en `assets/video/servicios-*.mp4`.
- **7 servicios aprobados** (sincronizados en los menús de las 15 páginas del sitio): **01 Branding**, **02 Comunicación**, **03 Experience**, **04 RRSS**, **05 Media**, **06 E-commerce** y **07 Mkt. Digital**.
- **Intro:** titular «Servicios» con `.page-head` y statement con tres palabras interactivas `.hl[data-gif]` («marcas» → `yellow`, «ideas» → `lilac`, «experiencias» → `sky`). Sin índice de anclas: la lista de debajo ya muestra los 7 servicios.
- **Servicios en acordeón (`.svc-acc`, `js/servicios.js`):** los 7 servicios a la vista, uno por fila con filete al 30% (lenguaje de las ofertas de Talento). Cada fila es un botón (`aria-expanded` / `aria-controls`) con píldora `01`–`07`, nombre en serif (`--fs-display`; `9vw` tablet; `11vw` móvil), «N especialidades» en `--c-muted` (oculto en móvil) y «+» que gira a «×» al abrir. En hover / foco, el resto de filas pasa a `--c-muted`.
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
- **Rejilla al estilo de The Brand Identity** (`the-brandidentity.com/features`), pintada desde los datos de la más reciente a la más antigua: 4 columnas (3 en tablet, 2 en móvil), hueco `--gap`.
- **Tarjeta (`.news-thumb`):** imagen `3:2` → **temática** en micro (`--fs-mini`, `400`, MAYÚSCULAS) → **titular** en `--font-display` (`27→19px × --serif-head`, lh `1.2`) → **tags** en micro, separados por comas, los 3 primeros y `(+N)` en `--c-meta`. La tarjeta es flex en columna y los tags van con `margin-top: auto`, así quedan alineados en toda la fila. Hover: la temática pasa a coral y la imagen hace zoom `1.05`. Sin fecha (va en la ficha).
- **Filtro:** línea de micro entre filetes al 30 % con «Todas» y cada temática con su total en superíndice; la activa en negro y subrayada.
- **URLs:** `?cat=<clave>` filtra por temática; `?tag=<tag>` por tag (sin distinguir mayúsculas) y muestra el tag activo con ✕ para quitarlo. Sin resultados: mensaje y «Ver todas».
- **Datos:** cada noticia lleva `tags: [...]` (servicios, sectores, formatos).

### 6.7b. Radar creativo (`radar.html`)
Edición mensual del Radar (hoy, agosto 2026) con la navegación por «colecciones» de sidlee.com adaptada al sistema. **Página independiente pensada para leer de corrido, sin clics:** sin menú, sin índice y sin lector aparte. Archivos: `css/radar.css`, `js/radar-data.js` (contenido de la edición), `js/radar.js`. Imágenes en `assets/radar/<edición>/` (hoy, ilustraciones SVG de marcador).
- **Cabecera:** logo ACC que **arranca en la vertical donde empieza la carta del mes** (`.rdr-intro__text`) y, con el scroll (media pantalla de recorrido, ease-out; js/radar.js `moveLogo`), se desliza hasta su sitio habitual a la izquierda (en móviles estrechos se queda a ≥24px del logo Radar), y logo *Radar Creativo* a la derecha (`.rdr-head__radar`, máscara de `.strip__logo`, `26/20/15px` de alto; vuelve a la portada). Sin `menu.css` / `menu.js`, sin franja de newsletter y sin footer: el cierre lleva una línea legal (aviso legal, protección de datos, cookies). En móvil la cabecera lleva fondo `--c-page`.
- **Recorrido (≥810px):** horizontal. `.rdr` mide lo que ocupa el track y `.rdr__pin` queda sticky a `100svh`: el scroll vertical (Lenis), la rueda o el trackpad horizontal, arrastrar con inercia (ratón, lápiz y tacto, `touch-action: pan-y`) y `←` `→` mueven el track. Sin cursor propio («Arrastra» descartado): `grab` / `grabbing`. **Móvil (<810px):** las mismas piezas en vertical.
- **Portada:** píldora de la edición + titular en `--font-display` **arriba a la izquierda** (cols 1–6) y la carta del mes abajo a la derecha (cols 7–12) a cuerpo de entradilla grande (`min(2.35vw, 3.9svh)`, `500`, *cursivas* serif). Mide `86vw` para que **asome la portada de la primera sección**; en móvil, la portada de sección asoma por abajo.
- **Por sección:** **portada** a color (`50vw`, «Sección N.º X» en vertical, intro y nombre en serif —sin píldora de recuento—; si una palabra del nombre no cabe, js reduce el cuerpo (`fitCoverTitles`); el derrame va con `z-index: -1`, bajo el titular; su color se **derrama** sobre la primera señal y se recoge con el scroll, `--bleed`) y **señales** con el **texto entero**: imagen (fondo neutro; al pasar el ratón, **marco interior de 14px del color de la sección**) + sección · nº (sin punto de color) + titular serif `--fs-title-l` + cuerpo `--fs-text` / 400 (lh 1.5) en columnas de `600px` (`480px` en tablet; separación `64/48px`; titular al ancho exacto de una columna (`--col` en `.rdr-item__text`, `text-wrap: pretty` para que las líneas lleguen al borde); `column-fill: auto`) que crecen hacia la derecha (js fija el ancho al de sus columnas), con hashtags y «Compartir» al final. En móvil, una sola columna.
- **Formatos de imagen** (`data-format` en `.rdr-item__media`; el alto sale del alto útil `--avail` y el ancho de la proporción): `16:9` (0,6), `1:1` (0,72), `4:5` (0,84), `2:3` (0,92) y `9:16` (1). Las imágenes alternan arriba / abajo para dar ritmo.
- **Cierre:** «Bonne rentrée!», CTA circular coral «Suscríbete», «Ediciones anteriores», «Conoce ACC» y línea legal.
- **Enlaces de salida del cuerpo:** `--font-display` regular, sin cursiva ni negrita (aunque el contenido traiga `<em>`/`<strong>` dentro), tinta negra, **resaltados de inicio con el color de la sección** (fondo `--c`, sigue los saltos de línea) y **subrayados en el color del texto** (`1px`, `2px` al pasar el ratón).
- **Firma de quien recomienda** (`.rdr-by`, opcional por señal con `by: { name, role, img }` en `radar-data.js`; se usa en «Compartir es vivir»): pieza propia **entre la imagen de lo recomendado y el texto** (qué → quién → por qué), abajo, a contrapié de la imagen. Píldora «Lo recomienda» + retrato 2:3 de `assets/team/` (alto `min(400px, 60% de --avail)`) con un bloque del color de la sección desplazado `16px` detrás + nombre en `--font-display` a `--fs-title-l` + cargo. En móvil, retrato (`min(42vw, 180px)`) y nombre en fila. Va en la señal, no en la portada, porque cada recomendación puede ser de una persona distinta.
- **Píldoras** (`.rdr-pill`, hashtags y «Compartir»): en `--font-display` (`400`).
- **Color por sección** (paleta ACC, tinta negra): Se habla de → `orange`, Nos ha gustado → `pink`, Se viene → `green`, Compartir es vivir → `lilac`.
- **Barra inferior fija (`.rdr-bar`, 60/56px):** progreso de 2px, pista «Haz scroll o arrastra» (se va al moverse), sección anterior / siguiente y, en el centro, dónde estás (texto no interactivo en `--font-display`, `--fs-lead`, sin fondo ni punto de color: sección + `n/total` en `--c-muted`). Solo se ve mientras el escenario ocupa la pantalla.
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
  - **Cultura y cifras (tinte `lilac`):** bloque a dos columnas «¿Qué debes saber antes de entrar en ACC?» y bloque «Grupo ACC, en resumidas cuentas» con rejilla 2×2 `.tal-stats` (`80%` de ancho, máx. `1120px`), cuyas cifras (`1990`, `50`, `50 / 50`, `5,5 M€`) se componen en **serif de `--font-display`** a gran escala (`--fs-display-l`). Mientras estos tramos cruzan el centro, la página se tiñe en `lilac`.
  - **Ofertas activas (`#ofertas`, `.tal-jobs`) y candidatura espontánea:** filas tipográficas delimitadas por filetes al `30%` con puesto en serif de `--font-display` (`.tal-job__title`), metadatos en `#666666` (Área · Donostia–San Sebastián · Jornada completa) y flecha `arrow_forward`, seguidas del bloque `.tal-split` para perfiles abiertos y CTA circular «Escríbenos».
- **Plantillas de oferta (`oferta-estratega-de-marca.html`, `oferta-especialista-seo-geo.html`, `oferta-disenador-grafico.html`):**
  - Cada vacante cuenta con URL propia y datos estructurados `JobPosting` (JSON-LD) con sede en **Donostia–San Sebastián**.
  - Cabecera centrada `.job-hero` («← Talento» + puesto sticky en `.sub-head__stick`, entradilla y ficha `.job-facts` de 4 columnas: Área, Ubicación, Jornada y Modalidad), 4 bloques narrativos (`01 El puesto`, `02 Qué harás`, `03 Qué buscamos`, `04 Qué ofrecemos`) con listas `.job-list`, cita de cierre, CTA circular «Inscríbete» (`mailto:`) y franja negra `.case-next` («Siguiente oferta»).

### 6.10. Contacto (`contacto.html`)
Archivos: `css/caso.css`, `css/servicios.css`, `css/contacto.css`, `js/caso.js`, `js/nosotros.js`, `js/contacto.js`.
- **Cabecera:** «Contacto» activo en la píldora de la nav (`aria-current="page"`, coral con texto negro subrayado) y en el menú. Titular con `.page-head` y frase de apertura («Podemos ayudarte más de lo que imaginas. *¿Hablamos?*») con pase de fotos del estudio y tinte `--c-coral`.
- **Columna de datos (cols 1–5, sticky a `140px`; estática en móvil):** encabezado «Contacta con nosotros.» (`--fs-title-l`) y lista vertical `.case-facts` con:
  - **Email:** `acc@acc.com.es`
  - **Teléfono:** `+34 943 311 566`
  - **Oficina:** únicamente **Donostia–San Sebastián** (`Portuetxe Kalea 18, 2C · 20018 Donostia–San Sebastián`).
  - **Síguenos:** Instagram, LinkedIn y YouTube, más acceso directo a Talento (`.svc__more`).
- **Formulario accesible (cols 7–12; 6–12 en tablet):** una sola columna con etiquetas (`--fs-small` / 500), campos subrayados (`--fs-text` / 500) con línea animada e indicador de foco accesible (≥3:1), mensajes de validación asociados mediante `aria-invalid` y `aria-describedby` con contraste ≥4,5:1 incluso cuando `--page-tint` es coral, pregunta antispam, casillas cuadradas de `24px`, desplegable legal «Información básica de contacto» (`<details class="ct-privacy">`) y CTA circular coral «Enviar formulario». En maqueta, `js/contacto.js` valida en cliente y muestra la confirmación en pantalla.
