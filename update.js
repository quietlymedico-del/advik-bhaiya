/* Naya version ho to app tab tak band, jab tak Update na dabaye */
(function () {
  var meta = document.querySelector('meta[name="app-version"]');
  var mine = meta ? meta.content : '';
  var css = document.createElement('style');
  css.textContent = [
    '.upd{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:32px;text-align:center;background:radial-gradient(circle at 50% 30%,#1E3A8A,#0B1E4B 55%,#050D24);color:#fff;font:600 16px/1.5 system-ui,sans-serif}',
    '.upd img{width:104px;height:104px;border-radius:50%;box-shadow:0 0 0 3px #F5C451,0 0 34px rgba(245,196,81,.45)}',
    '.upd div{max-width:260px;opacity:.9}',
    '.upd button{position:relative;overflow:hidden;margin:4px 0 0;padding:12px 34px;border:0;border-radius:40px;background:linear-gradient(135deg,#FFE29A,#F5C451 45%,#D9A441);color:#0B1E4B;font:800 15px system-ui,sans-serif;letter-spacing:.6px;box-shadow:0 10px 26px rgba(217,164,65,.45)}',
    '.upd button::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);animation:updshine 2.2s infinite}',
    '.upd button:active{transform:scale(.96)}',
    '.upd button[hidden]{display:none}',
    '@keyframes updshine{60%,100%{left:130%}}'
  ].join('');
  document.head.append(css);
  var cover = document.createElement('div');
  cover.className = 'upd';
  var logo = document.createElement('img');
  logo.src = 'icon-round-192.png';
  logo.alt = '';
  logo.onerror = function () { logo.onerror = null; logo.src = 'icon-192.png'; };
  var text = document.createElement('div');
  var btn = document.createElement('button');
  btn.textContent = '✨ Update';
  cover.append(logo, text, btn);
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
