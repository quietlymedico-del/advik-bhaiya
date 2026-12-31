/* Gol button + Gyanee AI / Teacher / Support window */
(function () {
  var API = 'https://gyanee-ai.quietlymedico.workers.dev';
  var x, panel, chat = [], owner = '';
  var base = window.extendPages;
  window.extendPages = function (pages, ctx) { if (base) base(pages, ctx); x = ctx; };

  var css = document.createElement('style');
  css.textContent = [
    '#gy{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:#fff;color:#14213D}',
    '#gy .top{display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px;background:#0B1E4B}',
    '#gy button{margin:0;padding:10px 12px;border:0;border-radius:30px;background:#0B1E4B;color:#fff;font:600 14px system-ui,sans-serif;box-shadow:none}',
    '#gy .top button{flex:1;background:rgba(255,255,255,.14)}',
    '#gy .top button.on{background:#F5C451;color:#0B1E4B}',
    '#gy .top button.x{flex:none}',
    '#gy .body{flex:1;overflow-y:auto;padding:14px}',
    '#gy .msg{max-width:85%;margin:0 auto 10px 0;padding:11px 14px;border-radius:16px;background:#EEF0F6;white-space:pre-wrap;overflow-wrap:anywhere}',
    '#gy .me{margin:0 0 10px auto;background:#0B1E4B;color:#fff}',
    '#gy .bar{display:flex;gap:8px;align-items:flex-end;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #ddd}',
    '#gy textarea{flex:1;margin:0;padding:11px;resize:none;border:1px solid #C5CADB;border-radius:14px;font:15px system-ui,sans-serif;background:#fff;color:#14213D}',
    '#gy small{display:block;margin-bottom:12px;opacity:.7}',
    '[data-theme=dark] #gy{background:#0F1117;color:#E8EAF0}',
    '[data-theme=dark] #gy .msg{background:#20242F}',
    '[data-theme=dark] #gy .me{background:#2B4590}',
    '[data-theme=dark] #gy textarea{background:#181B24;color:#E8EAF0;border-color:#2C303D}'
  ].join('');
  document.head.append(css);

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function close() { if (panel) panel.remove(); panel = null; }

  function open(tab) {
    close();
    if (!x || !x.user) { location.hash = '#me'; return; }
    if (owner !== x.user.uid) { owner = x.user.uid; chat = []; }
    panel = make('div');
    panel.id = 'gy';
    var top = make('div', 'top'), body = make('div', 'body'), bar = make('div', 'bar');
    var box = make('textarea'), send = make('button', '', 'Bhejo');
    box.rows = 2;
    box.maxLength = 1000;
    bar.append(box, send);

    function tabBtn(id, label, fn) {
      var b = make('button', id === tab ? 'on' : '', label);
      b.onclick = fn;
      top.append(b);
    }
    tabBtn('ai', 'Gyanee AI', function () { open('ai'); });
    tabBtn('teacher', 'Teacher', function () { open('teacher'); });
    tabBtn('support', 'Support Team', function () { close(); location.hash = x.isAdmin ? '#admin' : '#chat'; });
    var cross = make('button', 'x', '✕');
    cross.setAttribute('aria-label', 'Band karo');
    cross.onclick = close;
    top.append(cross);
    panel.append(top, body, bar);
    document.body.append(panel);

    function bubble(text, me) {
      var m = make('div', me ? 'msg me' : 'msg', text);
      body.append(m);
      body.scrollTop = body.scrollHeight;
      return m;
    }
    if (tab === 'ai') ai(body, box, send, bubble);
    else teacher(body, box, send, bubble);
  }

  async function myName() {
    var list = ['users', 'students'];
    for (var i = 0; i < list.length; i++) {
      try {
        var d = (await x.F.getDoc(x.F.doc(x.db, list[i], x.user.uid))).data();
        if (d && d.name) return d.name;
      } catch (e) {}
    }
    return x.user.displayName || '';
  }

  function ai(body, box, send, bubble) {
    box.placeholder = 'Gyanee AI se pucho';
    body.append(make('small', '', 'Ye AI hai, galat ho sakta hai. NCERT ya teacher se check karo.'));
    chat.forEach(function (c) { bubble(c.text, c.me); });
    send.onclick = async function () {
      var text = box.value.trim();
      if (!text || send.disabled) return;
      var history = chat;
      history.push({ text: text, me: true });
      bubble(text, true);
      box.value = '';
      send.disabled = true;
      var wait = bubble('Soch raha hoon...');
      var name = await myName();
      if (/^(h+y+|h+i+|hii*|hello+|hey+|namaste)[\s!.]*$/i.test(text)) {
        var hi = 'Hyy' + (name ? ' ' + name : '') + '! Kaisi chal rahi hai study?';
        history.push({ text: hi });
        wait.textContent = hi;
        send.disabled = false;
        return;
      }
      var item = { text: '' };
      try {
        var token = await x.user.getIdToken();
        var r = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ question: text, history: history.slice(-7, -1), name: name })
        });
        var d = await r.json();
        item.text = d.answer || d.error || 'Kuch gadbad hui';
      } catch (e) {
        item.text = 'AI se jud nahi paya. Thodi der me dobara try karo.';
      }
      history.push(item);
      wait.textContent = item.text; body.scrollTop = body.scrollHeight;
      send.disabled = false;
    };
  }

  async function teacher(body, box, send, bubble) {
    box.placeholder = 'Teacher ke liye doubt likho';
    var uid = x.user.uid;
    async function load() {
      try {
        var old = await x.mine('doubts');
        body.replaceChildren(make('small', '', 'Teacher ka jawab yahin aayega.'));
        old.forEach(function (d) {
          bubble(d.text, true);
          bubble(d.answer || 'Jawab abhi baaki hai');
        });
      } catch (e) { body.replaceChildren(make('small', '', 'Doubt load nahi hue. Net check karo.')); }
    }
    send.onclick = async function () {
      var text = box.value.trim();
      if (!text || send.disabled) return;
      send.disabled = true;
      try {
        await x.F.addDoc(x.F.collection(x.db, 'doubts'), { uid: uid, email: x.user.email, text: text, answer: '' });
        box.value = '';
        await load();
      } catch (e) { alert('Doubt nahi gaya, dobara try karo'); }
      send.disabled = false;
    };
    await load();
  }

  // gol button
  var fab = make('button');
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Gyanee AI');
  fab.innerHTML = '<span style="font-size:22px;line-height:1">✨</span><span style="font-size:11px">AI</span>';
  fab.style.cssText = 'position:fixed;right:16px;bottom:90px;width:62px;height:62px;margin:0;padding:0;border-radius:50%;border:2px solid #F5C451;background:#0B1E4B;color:#fff;z-index:6;display:none;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(11,30,75,.4);touch-action:none;user-select:none';
  document.body.append(fab);

  function place(px, py) {
    fab.style.left = Math.max(8, Math.min(px, innerWidth - 70)) + 'px';
    fab.style.top = Math.max(70, Math.min(py, innerHeight - 140)) + 'px';
    fab.style.right = fab.style.bottom = 'auto';
  }
  function show() {
    var home = !location.hash || location.hash === '#home';
    var on = home && !document.body.classList.contains('locked');
    fab.style.display = on ? 'flex' : 'none';
    if (!on) return;
    try { var s = JSON.parse(localStorage.getItem('aiBtn')); if (s) place(s.x, s.y); } catch (e) {}
  }
  var start = null, moved = false;
  fab.addEventListener('pointerdown', function (e) {
    var r = fab.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, left: r.left, top: r.top };
    moved = false;
    fab.setPointerCapture(e.pointerId);
  });
  fab.addEventListener('pointermove', function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (moved) place(start.left + dx, start.top + dy);
  });
  function end() {
    if (start && moved) {
      var r = fab.getBoundingClientRect();
      try { localStorage.setItem('aiBtn', JSON.stringify({ x: r.left, y: r.top })); } catch (e) {}
    }
    start = null;
  }
  fab.addEventListener('pointerup', end);
  fab.addEventListener('pointercancel', end);
  fab.addEventListener('click', function () { if (!moved) open('ai'); moved = false; });

  // Doubt wale saare link isi window me khulte hain
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#doubt"]');
    if (!a || document.body.classList.contains('locked')) return;
    e.preventDefault();
    var shade = document.querySelector('.shade');
    if (shade) shade.remove();
    open('teacher');
  }, true);

  addEventListener('hashchange', function () { close(); show(); });
  addEventListener('resize', show);
  new MutationObserver(function () {
    if (document.body.classList.contains('locked')) close();
    show();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  show();
})();
