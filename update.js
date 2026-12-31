/* Naya version ho to app tab tak band, jab tak Update na dabaye */
(function () {
  var meta = document.querySelector('meta[name="app-version"]');
  var mine = meta ? meta.content : '';
  var css = document.createElement('style');
  css.textContent = [
    '.upd{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:32px;text-align:center;background:#fff;color:#111;font:600 16px/1.6 system-ui,sans-serif}',
    '.upd img{width:150px;height:150px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 0 0 4px #EA580C,0 18px 40px rgba(234,88,12,.3)}',
    '.upd div{max-width:270px}',
    '.upd button{position:relative;overflow:hidden;margin:0;padding:15px 52px;border:2px solid #FFD1A1;border-radius:40px;background:linear-gradient(135deg,#C2410C,#EA580C);color:#fff;font:800 16px system-ui,sans-serif;box-shadow:0 0 0 5px #FFF3E9,0 14px 30px rgba(234,88,12,.35)}',
    '.upd button::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent);animation:updshine 2.2s infinite}',
    '.upd button:active{transform:scale(.96)}',
    '.upd button[hidden]{display:none}',
    '@keyframes updshine{60%,100%{left:130%}}'
  ].join('');
  document.head.append(css);
  var cover = document.createElement('div');
  cover.className = 'upd';
  var logo = document.createElement('img');
  logo.src = 'founder.jpg';
  logo.alt = '';
  logo.onerror = function () { logo.onerror = null; logo.src = 'icon-round-192.png'; };
  var text = document.createElement('div');
  var btn = document.createElement('button');
  btn.textContent = '✨ Update';
  cover.append(logo, text, btn);
  var locked = false;
  // is phone ne aakhri baar kaunsa version update kiya
  function seen(v) {
    try { if (v) localStorage.setItem('appVer', v); return localStorage.getItem('appVer'); } catch (e) { return null; }
  }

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
        var last = seen();
        if (!d.v || (Number(d.v) <= Number(mine) && (!last || Number(d.v) <= Number(last)))) {
          if (d.v) seen(d.v);
          locked = false; return open();
        }
        locked = true;
        text.textContent = 'Naya update aaya hai. App use karne ke liye update karo.';
        btn.hidden = false;
        btn.onclick = function () { seen(d.v); location.replace(location.pathname + '?v=' + d.v + location.hash); };
        document.body.append(cover);
      })
      .catch(function () { clearTimeout(timer); open(); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(check, 60 * 1000);
  check();
})();
