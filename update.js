/* Naya version ho to app tab tak band, jab tak Update na dabaye */
(function () {
  var meta = document.querySelector('meta[name="app-version"]');
  var mine = meta ? meta.content : '';
  var cover = document.createElement('div');
  cover.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#0B1E4B;color:#fff;font:600 16px system-ui,sans-serif';
  var text = document.createElement('div');
  var btn = document.createElement('button');
  btn.textContent = 'Update';
  btn.style.cssText = 'margin:0;padding:9px 22px;font-size:14px;border-radius:30px';
  cover.append(text, btn);
  var locked = false;

  text.textContent = 'Loading...';
  btn.hidden = true;
  document.body.append(cover);
  // net slow ya band ho to app na atke
  var timer = setTimeout(open, 4000);

  function open() { if (!locked) cover.remove(); }
  function check() {
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(timer);
        if (!d.v || Number(d.v) <= Number(mine)) { locked = false; return open(); }
        locked = true;
        text.textContent = 'Naya update aaya hai. App use karne ke liye update karo.';
        btn.hidden = false;
        btn.onclick = function () { location.replace(location.pathname + '?v=' + d.v + location.hash); };
        document.body.append(cover);
      })
      .catch(function () { clearTimeout(timer); open(); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(check, 5 * 60 * 1000);
  check();
})();
