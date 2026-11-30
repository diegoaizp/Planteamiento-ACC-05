/* =========================================================================
   ACC — Opciones de previsualización (pie de página)
   Se carga en el <head>, justo después de css/tokens.css (sin defer): aplica
   las preferencias guardadas antes del primer pintado y, cuando el DOM está
   listo, inyecta el botón «Opciones» al final de .footer (estilos en
   css/style.css · .footer__options).
   · Serif (--font-display, tokens.css): Editorial New (por defecto, sin
     atributo) · Editorial Old → html[data-serif="old"] · Nib Pro →
     html[data-serif="nib"] · DaVinci → html[data-serif="davinci"].
   · Sans (--font, tokens.css): Scto Grotesk A (por defecto, sin atributo) ·
     DM Sans → html[data-sans="dm"] · General Sans → html[data-sans="general"].
   · Titulares sin desenfoque en hover → html[data-fusion="off"]
     (js/hero-parker.js y js/title-fusion.js no aplican el filtro de fusión).
     Activada por defecto: solo se desactiva si se desmarca (se guarda 'on').
   Se guardan en localStorage, así que valen para todas las páginas.
   ========================================================================= */
(() => {
  'use strict';

  const root = document.documentElement;

  // Selectores de una opción entre varias ('' = por defecto, sin atributo)
  const CHOICES = [
    {
      key: 'acc-serif', attr: 'data-serif', label: 'Serif',
      values: [
        { value: '',        label: 'Editorial New' },
        { value: 'old',     label: 'Editorial Old' },
        { value: 'nib',     label: 'Nib Pro' },
        { value: 'davinci', label: 'DaVinci' },
      ],
    },
    {
      key: 'acc-sans', attr: 'data-sans', label: 'Sans',
      values: [
        { value: '',        label: 'Scto Grotesk' },
        { value: 'dm',      label: 'DM Sans' },
        { value: 'general', label: 'General Sans' },
      ],
    },
  ];
  // Casillas sí / no (def: marcada si no hay nada guardado; se guarda on / off)
  const TOGGLES = [
    { key: 'acc-fusion', attr: 'data-fusion', on: 'off', off: 'on', def: true, label: 'Titulares sin desenfoque en hover' },
  ];
  const isOn = o => { const v = read(o.key); return v === null ? !!o.def : v === o.on; };

  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const write = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const setAttr = (attr, v) => v ? root.setAttribute(attr, v) : root.removeAttribute(attr);

  // Nib Pro se guardaba como 'nib-scto' (cuando la serif iba emparejada con la sans)
  if (read('acc-serif') === 'nib-scto') write('acc-serif', 'nib');

  // 1 · Antes del primer pintado (valores guardados que ya no existen se ignoran)
  CHOICES.forEach(c => {
    const saved = read(c.key);
    setAttr(c.attr, c.values.some(o => o.value && o.value === saved) ? saved : '');
  });
  TOGGLES.forEach(o => setAttr(o.attr, isOn(o) ? o.on : ''));

  // Los titulares que se ajustan al ancho (hero, etc.) se recalculan con la nueva fuente
  const refit = () => {
    dispatchEvent(new Event('resize'));
    if (document.fonts) document.fonts.ready.then(() => dispatchEvent(new Event('resize')));
  };

  // 2 · Panel en el pie
  const mount = () => {
    const footer = document.querySelector('.footer');
    if (!footer || footer.querySelector('.footer__options')) return;

    const box = document.createElement('div');
    box.className = 'footer__options';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'footer__options-btn';
    btn.textContent = 'Opciones';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'footer-options-panel');

    const panel = document.createElement('div');
    panel.className = 'footer__options-panel';
    panel.id = 'footer-options-panel';
    panel.hidden = true;

    // Fuentes: un grupo de radios por selector
    CHOICES.forEach(c => {
      const group = document.createElement('fieldset');
      group.className = 'footer__options-group';
      const legend = document.createElement('legend');
      legend.textContent = c.label;
      group.appendChild(legend);
      const current = root.getAttribute(c.attr) || '';
      c.values.forEach(o => {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = c.key;
        input.value = o.value;
        input.checked = o.value === current;
        input.addEventListener('change', () => {
          if (!input.checked) return;
          setAttr(c.attr, o.value);
          write(c.key, o.value);
          refit();
        });
        label.append(input, document.createTextNode(o.label));
        group.appendChild(label);
      });
      panel.appendChild(group);
    });

    // Casillas
    TOGGLES.forEach(o => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = root.getAttribute(o.attr) === o.on;
      input.addEventListener('change', () => {
        setAttr(o.attr, input.checked ? o.on : '');
        write(o.key, input.checked ? o.on : o.off);
      });
      label.append(input, document.createTextNode(o.label));
      panel.appendChild(label);
    });

    btn.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    });

    box.append(btn, panel);
    footer.appendChild(box);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
