/* Gyanee AI ka gol button: tap = AI khulta hai, pakad ke khiskao = jagah badlo */
(function () {
  var b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', 'Gyanee AI');
  b.innerHTML = '<span style="font-size:22px;line-height:1">✨</span><span style="font-size:11px">AI</span>';
  b.style.cssText = 'position:fixed;right:16px;bottom:90px;width:62px;height:62px;margin:0;padding:0;border-radius:50%;border:2px solid #F5C451;background:#0B1E4B;color:#fff;z-index:6;display:none;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(11,30,75,.4);touch-action:none;user-select:none';
  document.body.append(b);

  // button screen se bahar na jaye
  function place(x, y) {
    x = Math.max(8, Math.min(x, innerWidth - 70));
    y = Math.max(70, Math.min(y, innerHeight - 140));
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.right = b.style.bottom = 'auto';
  }

  function show() {
    var home = !location.hash || location.hash === '#home';
    b.style.display = home && !document.body.classList.contains('locked') ? 'flex' : 'none';
    if (b.style.display === 'none') return;
    try {
      var s = JSON.parse(localStorage.getItem('aiBtn'));
      if (s) place(s.x, s.y);
    } catch (e) {}
  }

  var start = null, moved = false;
  b.addEventListener('pointerdown', function (e) {
    var r = b.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, left: r.left, top: r.top };
    moved = false;
    b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove', function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (moved) place(start.left + dx, start.top + dy);
  });
  function end() {
    if (start && moved) {
      var r = b.getBoundingClientRect();
      try { localStorage.setItem('aiBtn', JSON.stringify({ x: r.left, y: r.top })); } catch (e) {}
    }
    start = null;
  }
  b.addEventListener('pointerup', end);
  b.addEventListener('pointercancel', end);
  b.addEventListener('click', function () {
    if (!moved) location.hash = '#doubt';
    moved = false;
  });

  addEventListener('hashchange', show);
  addEventListener('resize', show);
  new MutationObserver(show).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  show();
})();
