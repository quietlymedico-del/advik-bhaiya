window.extendPages = function (pages, x) {
  var el = x.el, card = x.card, p = x.p, h2 = x.h2, input = x.input, btn = x.btn, C = x.C;
  var css = el('style', { textContent: '.tb{display:flex;gap:8px;overflow-x:auto;margin:14px 0}.tb button{background:none;color:#7A8090;border:1px solid #C5CADB;border-radius:30px;padding:9px 16px;margin:0;white-space:nowrap}.tb button.on{background:#4F46E5;border-color:#4F46E5;color:#fff}.bc .cover{font-size:24px}.bc s{color:#7A8090;margin:0 8px}.bc .off{color:#15803D;font-weight:700}.bc .btn{display:block;text-align:center;margin:10px 0 0}.bad{color:#C81E1E;font-weight:700}.shade{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9}.drawer{position:absolute;top:0;bottom:0;left:0;width:78%;max-width:320px;overflow:auto;padding:24px 18px;background:#fff;color:#14213D}.drawer a,.drawer button{display:block;width:100%;text-align:left;padding:14px 0;margin:0;background:none;color:inherit;text-decoration:none;font:600 15px system-ui,sans-serif}[data-theme=dark] .drawer{background:#181B24;color:#E8EAF0}[data-theme=dark] .drawer a{color:#E8EAF0}' });
  document.head.append(css);
  var day = function (s) { return s ? new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  var left = function (i) { return i.end ? (new Date(i.end + 'T23:59:59') - new Date()) / 864e5 : Infinity; };

  function tabs(names, draw) {
    var bar = el('div', { className: 'tb' }), body = el('div');
    function show(n) {
      Array.from(bar.children).forEach(function (b) { b.classList.toggle('on', b.textContent === n); });
      body.replaceChildren();
      draw(n, body);
      if (!body.children.length) body.append(card(p('Nothing here yet')));
    }
    names.forEach(function (n) { bar.append(el('button', { textContent: n, onclick: function () { show(n); } })); });
    show(names[0]);
    return el('div', {}, bar, body);
  }
  function batchCard(i, action) {
    var dates = [i.start ? 'Starts ' + day(i.start) : '', i.end ? 'Ends ' + day(i.end) : ''].filter(Boolean).join(' • ');
    var price = el('p', {}, el('b', { textContent: i.price ? '₹' + i.price : 'Free' }));
    if (i.price && i.mrp > i.price) price.append(el('s', { textContent: '₹' + i.mrp }), el('span', { className: 'off', textContent: Math.round((1 - i.price / i.mrp) * 100) + '% OFF' }));
    var c = card(el('div', { className: 'cover', textContent: i.title }), el('h3', { textContent: i.title }), dates ? p(dates) : null, price,
      left(i) < 0 ? el('p', { className: 'bad', textContent: 'Batch expired' }) : null,
      el('a', { className: 'btn', textContent: action, href: '#item/' + i.id }));
    c.classList.add('bc');
    return c;
  }
  var courses = async function () { return (await x.list('items')).filter(function (i) { return i.type === 'course'; }); };

  pages.courses = async function () {
    var all = await courses();
    return [h2('Batches'), tabs(['Online', 'Test Series'], function (n, body) {
      if (n === 'Test Series') return body.append(card(p('Practice tests'), el('a', { className: 'btn', textContent: 'Start test', href: '#test' })));
      all.filter(function (i) { return left(i) >= 0; }).forEach(function (i) { body.append(batchCard(i, i.price ? 'Buy Now' : 'View')); });
    })];
  };

  pages.my = async function () {
    var all = await courses(), ok = {};
    if (x.user && !x.isAdmin) (await x.mine('orders')).forEach(function (o) { if (o.status === 'approved') ok[o.itemId] = true; });
    return [h2('My Batches'), tabs(['Paid', 'Free'], function (kind, body) {
      var mineList = all.filter(function (i) { return kind === 'Free' ? !i.price : i.price && (x.isAdmin || ok[i.id]); });
      body.append(tabs(['All', 'Expired', 'Expiring soon'], function (f, inner) {
        mineList.filter(function (i) { return f === 'All' || (f === 'Expired' ? left(i) < 0 : left(i) >= 0 && left(i) <= 30); })
          .forEach(function (i) { inner.append(batchCard(i, "Let's Study")); });
      }));
    })];
  };

  pages.profile = async function () {
    if (!x.user) return [card(p('Log in to see your profile'), el('a', { className: 'btn', textContent: 'Login', href: '#me' }))];
    var ref = x.F.doc(x.db, 'users', x.user.uid), snap = await x.F.getDoc(ref), v = snap.exists() ? snap.data() : {};
    var names = [['name', 'Name'], ['cls', 'Class (11, 12 or Dropper)'], ['board', 'Board'], ['city', 'City / Village'], ['state', 'State']];
    var boxes = names.map(function (n) { var b = input(n[1]); b.value = v[n[0]] || ''; return b; });
    return [h2('My Profile'), card.apply(null, [p(x.user.email)].concat(boxes, btn('Save', async function () {
      var data = {};
      names.forEach(function (n, k) { data[n[0]] = boxes[k].value.trim(); });
      await x.F.setDoc(ref, data);
      alert('Saved');
    })))];
  };

  var oldAdmin = pages.admin;
  pages.admin = async function () {
    var out = await oldAdmin();
    if (!x.isAdmin) return out;
    var all = await courses();
    var sel = el('select', { ariaLabel: 'Batch' }, ...all.map(function (i) { return el('option', { value: i.id, textContent: i.title }); }));
    var mrp = input('Old price / MRP (optional)', 'number'), start = input('Start date', 'date'), end = input('End date', 'date');
    function fill() { var i = all.find(function (a) { return a.id === sel.value; }) || {}; mrp.value = i.mrp || ''; start.value = i.start || ''; end.value = i.end || ''; }
    sel.onchange = fill; fill();
    out.splice(1, 0, card(el('h3', { textContent: 'Batch MRP and dates' }), sel, mrp, el('small', { textContent: 'Start date' }), start, el('small', { textContent: 'End date' }), end, btn('Save', async function () {
      if (!sel.value) return;
      await x.F.updateDoc(x.F.doc(x.db, 'items', sel.value), { mrp: +mrp.value || 0, start: start.value, end: end.value });
      alert('Saved');
      x.render();
    })));
    return out;
  };

  var menu = document.querySelector('header a');
  if (menu) menu.onclick = function (e) {
    e.preventDefault();
    var shade = el('div', { className: 'shade' }), side = el('div', { className: 'drawer' });
    var close = function () { shade.remove(); };
    var go = function (t, href) { return el('a', { textContent: t, href: href, onclick: close }); };
    var dark = function () { return document.documentElement.dataset.theme === 'dark'; };
    var mode = el('button', { textContent: dark() ? '☀ Light Mode' : '🌙 Dark Mode', onclick: function () { window.setTheme(dark() ? 'light' : 'dark'); close(); } });
    side.append(el('h2', { textContent: x.user ? 'Hi, ' + (x.user.displayName || x.user.email.split('@')[0]) : 'Hi, Student' }),
      go('👤 View profile', '#profile'), go('💼 My Batches', '#my'), mode, go('📝 Test Series', '#test'), go('🛒 Notes Store', '#notes'), go('❓ My Doubts', '#doubt'), go('⚙ Account', '#me'));
    if (C.whatsapp) side.append(el('a', { textContent: '💬 Help', href: 'https://wa.me/' + C.whatsapp, target: '_blank', rel: 'noopener', onclick: close }));
    shade.onclick = function (ev) { if (ev.target === shade) close(); };
    shade.append(side);
    document.body.append(shade);
  };
};
