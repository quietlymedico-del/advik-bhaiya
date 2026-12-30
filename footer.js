(function () {
  function show() {
    var f = document.querySelector('.pfoot'), name = location.hash.slice(1).split('/')[0];
    if (f) f.style.display = !name || name === 'home' ? '' : 'none';
  }
  addEventListener('hashchange', show);
  show();
})();
