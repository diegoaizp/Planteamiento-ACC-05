/* Cifras de Talento: cuentan desde 0 hasta el valor final al entrar en pantalla */
(function () {
  var els = document.querySelectorAll('.tal-stat__num');
  if (!els.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  var RE = /\d+(?:,\d+)?/g, DUR = 1800;
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  function prep(el) {
    var final = el.textContent, nums = final.match(RE) || [];
    var froms = (el.getAttribute('data-from') || '').match(RE) || [];
    return {
      el: el, final: final,
      parts: nums.map(function (n, i) { return { v: parseFloat(n.replace(',', '.')), f: froms[i] ? parseFloat(froms[i].replace(',', '.')) : 0, d: (n.split(',')[1] || '').length }; })
    };
  }
  function render(c, k) {
    var i = 0;
    c.el.textContent = c.final.replace(RE, function () {
      var p = c.parts[i++];
      return (p.f + (p.v - p.f) * k).toFixed(p.d).replace('.', ',');
    });
  }
  function run(c) {
    var t0 = null;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / DUR, 1);
      render(c, ease(k));
      if (k < 1) requestAnimationFrame(step); else c.el.textContent = c.final;
    })(performance.now());
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      run(e.target._c);
    });
  }, { threshold: 0.6 });

  els.forEach(function (el) {
    var c = prep(el); el._c = c; render(c, 0); io.observe(el);
  });
})();
