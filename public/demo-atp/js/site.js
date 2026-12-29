/* Origen: menú de productos y menú móvil de las páginas internas del prototipo ATP · ALIVE · dic 2026 */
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
