/* =========================================================================
   ACC — Contacto (contacto.html)
   MAQUETA: el formulario no se envía a ningún sitio. Se valida en el
   navegador (obligatorios, formato de email, anti spam y consentimiento) y
   se muestra la confirmación. En producción, el envío y el CAPTCHA los
   gestiona el servidor (webform de acc.com.es).
   ========================================================================= */
(() => {
  'use strict';

  const form = document.querySelector('[data-ct-form]');
  const done = document.querySelector('[data-ct-done]');
  if (!form) return;

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const norm = s => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const fields = [...form.querySelectorAll('[required]')];

  // Mensaje de error de un campo (vacío si es válido)
  const check = input => {
    if (input.type === 'checkbox') return input.checked ? '' : input.dataset.error;
    const v = input.value.trim();
    if (!v) return input.dataset.error;
    if (input.type === 'email' && !EMAIL.test(v)) return input.dataset.errorFormat;
    if (input.dataset.captcha && norm(v) !== input.dataset.captcha) return input.dataset.errorFormat;
    return '';
  };

  const show = (input, msg) => {
    const field = input.closest('.ct-field');
    const out = field && field.querySelector('.ct-field__error');
    if (!field || !out) return;
    field.classList.toggle('is-invalid', !!msg);
    out.textContent = msg || '';
    out.hidden = !msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', out.id);
    else input.removeAttribute('aria-describedby');
  };

  // Tras el primer intento, cada campo se revalida al salir de él / al cambiar
  let tried = false;
  fields.forEach(input => {
    const ev = input.type === 'checkbox' ? 'change' : 'blur';
    input.addEventListener(ev, () => { if (tried) show(input, check(input)); });
    input.addEventListener('input', () => {
      if (input.closest('.is-invalid') && !check(input)) show(input, '');
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    tried = true;
    let first = null;
    fields.forEach(input => {
      const msg = check(input);
      show(input, msg);
      if (msg && !first) first = input;
    });
    if (first) {
      const y = first.closest('.ct-field').getBoundingClientRect().top + scrollY - 160;
      window.accLenis ? window.accLenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
      first.focus({ preventScroll: true });
      return;
    }

    // Maqueta: confirmación en lugar del formulario
    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    setTimeout(() => {
      form.hidden = true;
      if (done) {
        done.hidden = false;
        const y = done.getBoundingClientRect().top + scrollY - 200;
        window.accLenis ? window.accLenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
        done.focus({ preventScroll: true });
      }
    }, 400);
  });
})();
