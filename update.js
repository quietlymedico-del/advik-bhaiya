/* Naya version aane par "Update" button dikhata hai */
(function () {
  var meta = document.querySelector('meta[name="app-version"]');
  var mine = meta ? meta.content : '';
  var bar = null;
  function check() {
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (bar || !d.v || Number(d.v) <= Number(mine)) return;
        bar = document.createElement('button');
        bar.textContent = '🔄 Naya update aaya hai. Update karo';
        bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:150px;z-index:20;margin:0;padding:15px;box-shadow:0 8px 24px rgba(0,0,0,.35)';
        bar.onclick = function () { location.replace(location.pathname + '?v=' + d.v + location.hash); };
        document.body.append(bar);
      })
      .catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(check, 5 * 60 * 1000);
  check();
})();
