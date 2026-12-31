/* Naya version aate hi app khud reload hoti hai */
(function () {
  var meta = document.querySelector('meta[name="app-version"]');
  var mine = meta ? meta.content : '';

  // student test, video ya likhne ke beech me ho to reload nahi
  function busy() {
    if (/^#(item|test)/.test(location.hash)) return true;
    if (document.querySelector('iframe, video')) return true;
    return Array.prototype.some.call(document.querySelectorAll('textarea, input'), function (i) {
      return i.type !== 'file' && i.value.trim() !== '';
    });
  }

  function check(fresh) {
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.v || Number(d.v) <= Number(mine)) return;
        if (!fresh && busy()) return;
        // ek version ke liye ek hi baar, taaki reload ka chakkar na bane
        try {
          if (sessionStorage.getItem('updatedTo') === String(d.v)) return;
          sessionStorage.setItem('updatedTo', String(d.v));
        } catch (e) { return; }
        location.replace(location.pathname + '?v=' + d.v + location.hash);
      })
      .catch(function () {});
  }

  check(true);
  setInterval(function () { if (!document.hidden) check(false); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(false); });
})();
