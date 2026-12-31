/* Gol button + Gyanee AI / Teacher / Support window */
(function () {
  var API = 'https://gyanee-ai.quietlymedico.workers.dev';
  var x, panel, off = null, chat = [], owner = '';
  var base = window.extendPages;
  window.extendPages = function (pages, ctx) { if (base) base(pages, ctx); x = ctx; };

  var css = document.createElement('style');
  css.textContent = [
    '#gy{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:#fff;color:#2A1A10}',
    '#gy .top{display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px;background:#C2410C}',
    '#gy button{margin:0;padding:10px 12px;border:0;border-radius:30px;background:#C2410C;color:#fff;font:600 14px system-ui,sans-serif;box-shadow:none}',
    '#gy .top button{flex:1;background:rgba(255,255,255,.14)}',
    '#gy .top button.on{background:#FFE3C2;color:#C2410C}',
    '#gy .top button.x{flex:none}',
    '#gy .body{flex:1;overflow-y:auto;padding:14px}',
    '#gy .msg{max-width:85%;margin:0 auto 10px 0;padding:11px 14px;border-radius:16px;background:#FFEFE5;white-space:pre-wrap;overflow-wrap:anywhere}',
    '#gy .me{margin:0 0 10px auto;background:#C2410C;color:#fff}',
    '#gy .bar{display:flex;gap:8px;align-items:flex-end;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #ddd}',
    '#gy textarea{flex:1;margin:0;padding:11px;resize:none;border:1px solid #DBCEC5;border-radius:14px;font:15px system-ui,sans-serif;background:#fff;color:#2A1A10}',
    '#gy small{display:block;margin-bottom:12px;opacity:.7}',
    '[data-theme=dark] #gy{background:#17120F;color:#FFE8D9}',
    '[data-theme=dark] #gy .msg{background:#2F2620}',
    '[data-theme=dark] #gy .me{background:#D9530B}',
    '[data-theme=dark] #gy textarea{background:#241D18;color:#FFE8D9;border-color:#3D332C}'
  ].join('');
  css.textContent += [
    '#gy{background:#FFF9F4}',
    '#gy .top{flex-wrap:wrap;background:linear-gradient(135deg,#FF8A1F,#E8590C);border-radius:0 0 22px 22px;box-shadow:0 6px 18px rgba(232,89,12,.3)}',
    '#gy .gy-head{display:flex;width:100%;align-items:center;justify-content:space-between;color:#fff;font:800 19px system-ui,sans-serif;padding:0 4px 4px}',
    '#gy .top .gy-head button{flex:none;font-size:13px;padding:8px 14px;background:#fff;color:#C2410C}',
    '#gy .top button{background:rgba(255,255,255,.2);color:#fff}',
    '#gy .top button.on{background:#fff;color:#C2410C}',
    '#gy .body .msg{background:#fff;border:1px solid #FFE0C7;border-radius:18px 18px 18px 4px;box-shadow:0 3px 10px rgba(232,89,12,.08)}',
    '#gy .body .msg.me{background:linear-gradient(135deg,#FF8A1F,#E8590C);color:#fff;border:0;border-radius:18px 18px 4px 18px}',
    '#gy .bar{background:#fff;border-top:1px solid #FFE0C7}',
    '#gy .bar textarea{border:1.5px solid #FFC999;border-radius:22px}',
    '#gy .bar button{background:linear-gradient(135deg,#FF8A1F,#E8590C);padding:13px 18px}',
    '[data-theme=dark] #gy{background:#14100D}',
    '[data-theme=dark] #gy .body .msg{background:#241C16;border-color:#4A2E1B}',
    '[data-theme=dark] #gy .body .msg.me{background:#C2410C}',
    '[data-theme=dark] #gy .bar{background:#1B1511;border-color:#4A2E1B}'
  ].join('');
  css.textContent += [
    '#gy{font-family:Montserrat,system-ui,sans-serif;background:radial-gradient(120% 60% at 50% 0,#FFF1E6,#fff 70%)}',
    '#gy .top{background:linear-gradient(135deg,#C2410C,#EA580C 60%,#FF8A1F);padding-bottom:14px;border-radius:0 0 28px 28px;border-bottom:3px solid #FFE3C2;box-shadow:0 14px 32px rgba(194,65,12,.3)}',
    '#gy .gy-head{font-size:21px;letter-spacing:-.3px;padding-bottom:8px}',
    '#gy .top button{border:1px solid rgba(255,255,255,.35);font-weight:700;font-size:13px}',
    '#gy .body{padding:18px 14px}',
    '#gy .body small{text-align:center;font-size:11px;color:#9A3412}',
    '#gy .body .msg{line-height:1.6;font-size:14.5px;padding:13px 16px;border-radius:22px 22px 22px 6px;box-shadow:0 8px 22px rgba(194,65,12,.1)}',
    '#gy .body .msg.me{background:linear-gradient(135deg,#C2410C,#EA580C);border-radius:22px 22px 6px 22px;box-shadow:0 8px 20px rgba(194,65,12,.28)}',
    '#gy .bar{margin:0 10px calc(10px + env(safe-area-inset-bottom,0px));padding:8px;align-items:center;border:1px solid #FFE0C7;border-radius:30px;box-shadow:0 10px 30px rgba(194,65,12,.16)}',
    '#gy .bar textarea{border:0;background:transparent}',
    '#gy .bar textarea:focus{outline:2px solid #FF8A1F}',
    '#gy .bar button{background:linear-gradient(135deg,#C2410C,#EA580C);font-weight:800;box-shadow:0 6px 16px rgba(194,65,12,.35)}',
    '[data-theme=dark] #gy{background:#14100D}',
    '[data-theme=dark] #gy .body small{color:#FDBA74}'
  ].join('');
  // white premium, orange accent, black text (dark mode me bhi white)
  css.textContent += [
    '#gy,[data-theme=dark] #gy{background:#fff;color:#111;color-scheme:light}',
    '#gy .top,[data-theme=dark] #gy .top{background:#fff;border-bottom:1px solid #FFE0C7;border-radius:0 0 26px 26px;box-shadow:0 10px 30px rgba(234,88,12,.14)}',
    '#gy .gy-head{color:#111}',
    '#gy .top .gy-head button{background:#FFF3E9;color:#C2410C;border:1px solid #FFD1A1}',
    '#gy .gy-switch{display:flex;width:100%;gap:4px;padding:4px;border-radius:32px;background:#FFF3E9;border:1px solid #FFE0C7}',
    '#gy .top .gy-switch button{flex:1;padding:11px 4px;background:transparent;border:0;color:#7C2D12}',
    '#gy .top .gy-switch button.on{background:linear-gradient(135deg,#C2410C,#EA580C);color:#fff;box-shadow:0 6px 16px rgba(234,88,12,.35)}',
    '#gy .body small,[data-theme=dark] #gy .body small{color:#9A3412;opacity:1}',
    '#gy .body .msg,[data-theme=dark] #gy .body .msg{background:#fff;color:#111;border:1px solid #FFE0C7;box-shadow:0 8px 22px rgba(234,88,12,.1)}',
    '#gy .body .msg.me,[data-theme=dark] #gy .body .msg.me{background:linear-gradient(135deg,#C2410C,#EA580C);color:#fff;border:0}',
    '#gy .bar,[data-theme=dark] #gy .bar{background:#fff;border:1px solid #FFD1A1;box-shadow:0 10px 30px rgba(234,88,12,.16)}',
    '#gy .bar textarea,[data-theme=dark] #gy textarea{background:transparent;color:#111}',
    '#gy .bar button{background:linear-gradient(135deg,#C2410C,#EA580C);color:#fff}'
  ].join('');
  css.textContent += '#gy .gy-switch button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px}#gy .gy-pic{width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid #FFD1A1}';
  css.textContent += '#gy .body .msg .gy-edit{margin-top:8px;padding:5px 12px;font-size:12px;background:#fff;color:#C2410C}';
  css.textContent += '#gy .gy-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 12px 8px;font-size:12px}#gy .gy-tools[hidden]{display:none}#gy .gy-tools button{background:#FFF3E9;color:#C2410C;border:1px solid #FFD1A1;padding:8px 12px;font-size:12px}';
  document.head.append(css);

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function close() { if (off) { off(); off = null; } if (panel) panel.remove(); panel = null; }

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
    var pic = make('img', 'gy-pic');
    pic.src = 'founder.jpg';
    pic.alt = '';
    top.lastChild.prepend(pic);
    var aiPic = make('img', 'gy-pic'); aiPic.src = 'ai-mascot.png'; aiPic.alt = ''; top.children[top.children.length - 2].prepend(aiPic);
    var cross = make('button', 'x', '✕');
    cross.setAttribute('aria-label', 'Band karo');
    cross.onclick = close;
    top.append(cross);
    var head = make('div', 'gy-head');
    head.append(make('span', '', tab === 'ai' ? '✨ Gyanee AI' : '🎓 Teacher'));
    if (tab === 'ai') {
      var clear = make('button', '', '🗑 Clear chat');
      clear.onclick = function () {
        if (chat.length && confirm('Poori chat mita dein?')) { chat = []; open('ai'); }
      };
      head.append(clear);
    }
    var sw = make('div', 'gy-switch');
    sw.append(...Array.from(top.children).filter(function (b) { return b !== cross; }));
    head.append(cross);
    top.replaceChildren(head, sw);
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
    function editable(node, item) {
      var b = make('button', 'gy-edit', '✏️ Edit');
      b.onclick = function () {
        var i = chat.indexOf(item);
        if (send.disabled || i < 0) return;
        chat.splice(i);
        while (node.nextSibling) node.nextSibling.remove();
        node.remove();
        box.value = item.text; box.focus();
      };
      node.append(document.createElement('br'), b);
    }
    chat.forEach(function (c) { var n = bubble(c.text, c.me); if (c.me) editable(n, c); });
    send.onclick = async function () {
      var text = box.value.trim();
      if (!text || send.disabled) return;
      var history = chat;
      var mineMsg = { text: text, me: true };
      history.push(mineMsg);
      editable(bubble(text, true), mineMsg);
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

  window.attachView = function (d) {
    var u = String(d.fileData || '');
    if (u.indexOf('data:') !== 0) return document.createTextNode('');
    var link = make('a');
    link.href = u; link.download = d.fileName || 'file';
    link.style.display = 'block';
    if (u.indexOf('data:image/') === 0) {
      var img = make('img'); img.src = u; img.alt = 'Photo';
      img.style.cssText = 'display:block;max-width:100%;border-radius:12px;margin-top:6px';
      link.append(img);
    } else link.textContent = '📄 ' + link.download;
    return link;
  };
  function dataUrl(file) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(r.result); }; r.onerror = no;
      r.readAsDataURL(file);
    });
  }
  async function readPick(file) {
    if (file.type.indexOf('image/') === 0) {
      var img = new Image();
      img.src = await dataUrl(file);
      await img.decode();
      var k = Math.min(1, 1280 / Math.max(img.width, img.height));
      var c = make('canvas'); c.width = img.width * k; c.height = img.height * k;
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var out = c.toDataURL('image/jpeg', 0.7);
      if (out.length > 700000) out = c.toDataURL('image/jpeg', 0.45);
      if (out.length > 700000) throw new Error('Photo bahut badi hai');
      return { fileData: out, fileName: 'photo.jpg' };
    }
    if (file.size > 500000) throw new Error('File 500 KB se chhoti honi chahiye');
    return { fileData: await dataUrl(file), fileName: file.name.slice(0, 100) };
  }

  async function teacher(body, box, send, bubble) {
    box.placeholder = 'Teacher ke liye doubt likho';
    send.textContent = 'Bhejo';
    var uid = x.user.uid, editing = null, list = [];
    var picked = null;
    var tools = make('div', 'gy-tools'), note = make('span');
    [['📷 Camera', 'image/*', true], ['🖼 Photo', 'image/*'], ['📄 File', '.pdf,.doc,.docx,.txt']].forEach(function (t) {
      var input = make('input'), b = make('button', '', t[0]);
      input.type = 'file'; input.accept = t[1]; input.hidden = true;
      if (t[2]) input.setAttribute('capture', 'environment');
      b.onclick = function () { input.click(); };
      input.onchange = async function () {
        var f = input.files[0];
        input.value = '';
        if (!f) return;
        try { picked = await readPick(f); note.textContent = '✔ ' + picked.fileName; }
        catch (e) { picked = null; note.textContent = ''; alert(e.message || 'File nahi khuli'); }
      };
      tools.append(b, input);
    });
    tools.append(note);
    panel.insertBefore(tools, body.nextSibling);
    function reset() { editing = null; picked = null; note.textContent = ''; tools.hidden = false; box.value = ''; send.textContent = 'Bhejo'; }
    var clear = make('button', '', '🗑 Clear chat');
    clear.onclick = async function () {
      if (!list.length || !confirm('Saare doubts aur jawab hamesha ke liye mit jayenge. Teacher ko bhi nahi dikhenge. Mitayein?')) return;
      clear.disabled = true;
      try {
        await Promise.all(list.map(function (d) { return x.F.deleteDoc(x.F.doc(x.db, 'doubts', d.id)); }));
        reset();
      } catch (e) { alert('Clear nahi hua: ' + (e.code || e.message)); }
      await load();
      clear.disabled = false;
    };
    var head = panel.querySelector('.gy-head');
    head.insertBefore(clear, head.lastChild);
    async function load() {
      try {
        list = await x.mine('doubts');
        body.replaceChildren(make('small', '', 'Teacher ka jawab yahin aayega.'));
        list.forEach(function (d) {
          var q = bubble(d.text, true);
          q.append(window.attachView(d));
          if (!d.answer) {
            var edit = make('button', 'gy-edit', '✏️ Edit');
            edit.onclick = function () { reset(); editing = d.id; tools.hidden = true; box.value = d.text; send.textContent = 'Save'; box.focus(); };
            q.append(document.createElement('br'), edit);
          }
          bubble(d.answer || 'Jawab abhi baaki hai');
        });
      } catch (e) { body.replaceChildren(make('small', '', 'Doubt load nahi hue. Net check karo.')); }
    }
    send.onclick = async function () {
      var text = box.value.trim();
      if (!text && picked) text = 'Photo / file wala doubt';
      if (!text || send.disabled) return;
      send.disabled = true;
      try {
        if (editing) await x.F.updateDoc(x.F.doc(x.db, 'doubts', editing), { text: text });
        else await x.F.addDoc(x.F.collection(x.db, 'doubts'), Object.assign({ uid: uid, email: x.user.email, text: text, answer: '' }, picked));
        reset();
        await load();
      } catch (e) { alert('Nahi hua: ' + (e.code || e.message)); }
      send.disabled = false;
    };
    await load();
  }

  // gol button
  var fab = make('button');
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Gyanee AI');
  fab.innerHTML = '<img src="ai-mascot.png" alt="" draggable="false" style="width:100%;height:100%;border-radius:50%;pointer-events:none">';
  fab.style.cssText = 'position:fixed;right:16px;bottom:90px;width:62px;height:62px;margin:0;padding:0;border-radius:50%;border:2px solid #fff;background:#000;color:#fff;z-index:6;display:none;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(0,0,0,.4);touch-action:none;user-select:none';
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
