/* Origen (versión en inglés, generada por build.py): menú de productos y menú móvil de las páginas internas del prototipo ATP · ALIVE · dic 2026 */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var megaBtn = $('#mega-btn'), mega = $('#mega'), drawer = $('#drawer'), menuBtn = $('#menu-btn');
  function closeMega(f) { if (mega.hidden) return; mega.hidden = true; megaBtn.setAttribute('aria-expanded', 'false'); if (f) megaBtn.focus(); }
  megaBtn.addEventListener('click', function () { var o = mega.hidden; mega.hidden = !o; megaBtn.setAttribute('aria-expanded', String(o)); });
  document.addEventListener('click', function (e) { if (!mega.hidden && !mega.contains(e.target) && !megaBtn.contains(e.target)) closeMega(); });
  function openDrawer() { drawer.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('#drawer-close').focus(); }
  function closeDrawer(f) { if (drawer.hidden) return; drawer.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; if (f) menuBtn.focus(); }
  menuBtn.addEventListener('click', openDrawer);
  $('#drawer-close').addEventListener('click', function () { closeDrawer(true); });
  drawer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = drawer.querySelectorAll('a, button'); var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!drawer.hidden) closeDrawer(true); else closeMega(true); } });
})();
/* v3: cabecera, apariciones al bajar y movimiento reducido */
(function () {
  var root = document.documentElement, motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js'); if (motion) root.classList.add('motion');
  var h = document.querySelector('.site-header');
  var onS = function () { h.classList.toggle('scrolled', scrollY > 8); }; addEventListener('scroll', onS, { passive: true }); onS();
  var els = [].slice.call(document.querySelectorAll('.section-head, .fcard, .sgroup, .tcard, .crit li, .serie, .faq, .spec, .lfam, .need, .svc2, .steps4 li, .backing, .ab-card, .office, .rv'));
  els.forEach(function (el, i) { el.classList.add('rv'); });
  if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: .06 });
  els.forEach(function (el) { io.observe(el); });
  /* Mapa de oficinas (Nosotros) */
  var pins = [].slice.call(document.querySelectorAll('[data-office]')), list = [].slice.call(document.querySelectorAll('.office'));
  function on(k) { pins.forEach(function (p) { p.classList.toggle('on', p.dataset.office === k); }); list.forEach(function (l) { l.classList.toggle('on', l.dataset.o === k); }); }
  list.forEach(function (l) { ['pointerenter', 'focusin'].forEach(function (t) { l.addEventListener(t, function () { on(l.dataset.o); }); }); });
})();
