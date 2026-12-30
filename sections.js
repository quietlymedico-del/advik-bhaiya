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
    var c = card(window.cover ? window.cover(i) : el('div', { className: 'cover', textContent: i.title }), el('h3', { textContent: i.title }), dates ? p(dates) : null, price,
      left(i) < 0 ? el('p', { className: 'bad', textContent: 'Batch expired' }) : null,
      el('a', { className: 'btn', textContent: action, href: '#item/' + i.id }));
    c.classList.add('bc');
    return c;
  }
  var courses = async function () { return (await x.list('items')).filter(function (i) { return i.type === 'course'; }); };

  pages.courses = async function () {
    var all = await courses(), cls = x.isAdmin ? '' : await x.myClass();
    return [h2('Batches'), tabs(['Online', 'Test Series'], function (n, body) {
      if (n === 'Test Series') return body.append(card(p('Practice tests'), el('a', { className: 'btn', textContent: 'Start test', href: '#test' })));
      all.filter(function (i) { return left(i) >= 0 && (!i.cls || !cls || i.cls.split(',').indexOf(cls) > -1); }).forEach(function (i) { body.append(batchCard(i, i.price ? 'Buy Now' : 'View')); });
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

  function face(box, photo, name) {
    if (photo && /^data:image\//.test(photo)) box.replaceChildren(el('img', { src: photo, alt: 'Profile photo', style: 'width:100%;height:100%;border-radius:50%;object-fit:cover' }));
    else box.replaceChildren(name.charAt(0).toUpperCase());
  }
  function shrink(file) {
    return new Promise(function (done, fail) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var c = document.createElement('canvas'), m = Math.min(img.width, img.height);
        c.width = c.height = 256;
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 256, 256);
        URL.revokeObjectURL(url);
        done(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); fail(new Error('Ye photo nahi khul payi')); };
      img.src = url;
    });
  }
  function choose(label, blank, list, saved) {
    var all = saved && list.indexOf(saved) < 0 ? list.concat(saved) : list;
    var s = el('select', { ariaLabel: label }, el('option', { value: '', textContent: blank }), ...all.map(function (o) { return el('option', { value: o, textContent: o }); }));
    s.value = saved || '';
    return s;
  }
  function lab(text, box) { return el('div', {}, el('label', { className: 'lab', textContent: text }), box); }

  pages.profile = async function () {
    if (!x.user) return [card(p('Log in to see your profile'), el('a', { className: 'btn', textContent: 'Login', href: '#me' }))];
    var ref = x.F.doc(x.db, 'users', x.user.uid), snap = await x.F.getDoc(ref), v = snap.exists() ? snap.data() : {};
    var photo = v.photo || '', who = v.name || x.user.displayName || x.user.email;
    var av = el('div', { className: 'av big' });
    face(av, photo, who);
    var file = el('input', { type: 'file', accept: 'image/*', hidden: true });
    async function keep(data) {
      await x.F.setDoc(ref, { photo: data }, { merge: true });
      photo = data;
      face(av, photo, who);
    }
    var fail = function (e) { alert('Error: ' + (e.code || e.message)); };
    var sheet = el('div', { className: 'pmenu', hidden: true });
    var cam = el('button', { type: 'button', className: 'cam', ariaLabel: 'Change photo', onclick: function () { sheet.hidden = !sheet.hidden; } });
    cam.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>';
    sheet.append(el('button', { type: 'button', textContent: 'Update photo', onclick: function () { sheet.hidden = true; file.value = ''; file.click(); } }),
      el('button', { type: 'button', textContent: 'Remove photo', onclick: function () { sheet.hidden = true; keep('').catch(fail); } }));
    file.onchange = function () {
      if (!file.files[0]) return;
      shrink(file.files[0]).then(keep).catch(fail);
    };
    var name = input('Name'); name.value = v.name || '';
    var oldCls = /^drop/i.test(v.cls || '') ? 'Dropper' : (String(v.cls || '').match(/[0-9]+/) || [''])[0];
    var cls = choose('Class', 'Select class', ['6', '7', '8', '9', '10', '11', '12', 'Dropper'], oldCls);
    var board = choose('Board', 'Select board', ['CBSE', 'ICSE / ISC', 'UP Board', 'Bihar Board', 'MP Board', 'Rajasthan Board', 'Jharkhand Board', 'Maharashtra Board', 'West Bengal Board', 'NIOS', 'Other State Board'], v.board);
    var medium = choose('Medium', 'Select medium', ['Hindi', 'English'], v.medium);
    var boardBox = lab('Board', board), mediumBox = lab('Medium', medium);
    cls.options[cls.options.length - 1].textContent = 'NEET Dropper';
    function swap() { boardBox.hidden = cls.value === 'Dropper'; }
    cls.onchange = swap; swap();
    var place = window.placeFields(v);
    return [h2('My Profile'),
      el('div', { className: 'phead' }, el('div', { className: 'pwrap' }, av, cam), sheet, el('b', { textContent: v.name || 'Student' }), file),
      card(lab('Name', name), lab('Class', cls), boardBox, mediumBox, lab('State', place.state), lab('City / District', place.city), btn('Save', async function () {
        var drop = cls.value === 'Dropper';
        await x.F.setDoc(ref, { name: name.value.trim(), cls: cls.value, board: drop ? '' : board.value, medium: medium.value, state: place.state.value, city: place.city.value.trim(), photo: photo }, { merge: true });
        alert('Saved');
        x.render();
      }))];
  };

  window.contactForm = function () {
    var name = input('Aapka naam'), phone = input('Mobile number', 'tel');
    var msg = el('textarea', { placeholder: 'Apna message likho', ariaLabel: 'Message', rows: 4 });
    if (x.user) name.value = x.user.displayName || '';
    function text() {
      var n = name.value.trim(), m = phone.value.replace(/\D/g, ''), t = msg.value.trim();
      if (!n || m.length < 10 || !t) { alert('Naam, 10 digit mobile number aur message bharo'); return ''; }
      return 'Contact form\nNaam: ' + n + '\nMobile: ' + m + '\nMessage: ' + t;
    }
    var buttons = [];
    if (x.user) buttons.push(btn('Message bhejo', async function () {
      var t = text();
      if (!t) return;
      await x.F.addDoc(x.F.collection(x.db, 'doubts'), { uid: x.user.uid, email: x.user.email, text: t, answer: '' });
      msg.value = '';
      alert('Message mil gaya. Jawab My Doubts me aayega.');
    }));
    buttons.push(btn('WhatsApp par bhejo', function () {
      var t = text();
      if (t) window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
    }));
    var box = card.apply(null, [el('h3', { textContent: 'Contact Us' }), name, phone, msg].concat(buttons));
    box.id = 'updates';
    return box;
  };

  // login wale user ka message Admin panel ke Doubts me bhi jata hai
  window.saveContact = function (text) {
    if (!x.user) return Promise.resolve();
    return x.F.addDoc(x.F.collection(x.db, 'doubts'), { uid: x.user.uid, email: x.user.email, text: text, answer: '' });
  };

  var oldItem = pages.item;
  pages.item = async function (id) {
    var snap = await x.F.getDoc(x.F.doc(x.db, 'items', id));
    window.teachers = (snap.exists() && snap.data().teachers) || {};
    return oldItem.call(pages, id);
  };

  function teacherCard(all) {
    var batch = choose('Batch', 'Select batch', [], '');
    all.forEach(function (i) { batch.append(el('option', { value: i.id, textContent: i.title })); });
    var subject = el('select', { ariaLabel: 'Subject' });
    var file = el('input', { type: 'file', accept: 'image/*' });
    async function fill() {
      var lessons = batch.value ? await x.list('items', batch.value, 'lessons') : [];
      var names = Array.from(new Set(lessons.map(function (l) { return l.subject; }).filter(Boolean)));
      subject.replaceChildren(el('option', { value: '', textContent: names.length ? 'Select subject' : 'Pehle subject wale lecture jodo' }),
        ...names.map(function (n) { return el('option', { value: n, textContent: n }); }));
    }
    batch.onchange = fill; fill();
    async function store(photo) {
      var ref = x.F.doc(x.db, 'items', batch.value), snap = await x.F.getDoc(ref);
      var map = Object.assign({}, snap.data().teachers);
      if (photo) map[subject.value] = photo; else delete map[subject.value];
      await x.F.updateDoc(ref, { teachers: map });
      alert('Saved');
    }
    return card(el('h3', { textContent: 'Teacher photo (subject ke hisaab se)' }), batch, subject, file,
      btn('Save photo', async function () {
        if (!subject.value || !file.files[0]) return alert('Batch, subject aur photo chuno');
        await store(await shrink(file.files[0]));
      }),
      btn('Photo hatao', async function () {
        if (!subject.value) return alert('Batch aur subject chuno');
        await store('');
      }, 'alt'));
  }

  var oldAdmin = pages.admin;
  pages.admin = async function () {
    var out = await oldAdmin();
    if (!x.isAdmin) return out;
    var all = await courses();
    var sel = el('select', { ariaLabel: 'Batch' }, ...all.map(function (i) { return el('option', { value: i.id, textContent: i.title }); }));
    var mrp = input('Old price / MRP (optional)', 'number'), start = input('Start date', 'date'), end = input('End date', 'date');
    function fill() { var i = all.find(function (a) { return a.id === sel.value; }) || {}; mrp.value = i.mrp || ''; start.value = i.start || ''; end.value = i.end || ''; }
    sel.onchange = fill; fill();
    out.splice(2, 0, teacherCard(all));
    out.splice(1, 0, card(el('h3', { textContent: 'Batch MRP and dates' }), sel, mrp, el('small', { textContent: 'Start date' }), start, el('small', { textContent: 'End date' }), end, btn('Save', async function () {
      if (!sel.value) return;
      await x.F.updateDoc(x.F.doc(x.db, 'items', sel.value), { mrp: +mrp.value || 0, start: start.value, end: end.value });
      alert('Saved');
      x.render();
    })));
    return out;
  };

  var menu = document.querySelector('header a');
  var P = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    bag: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5h6v2"/>',
    moon: '<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
    test: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    store: '<path d="M4 9l2-5h12l2 5zM5 9v11h14V9M9 20v-6h6v6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.500 2.300c-.7.4-1 1-1 1.7M12 17h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'
  };
  if (menu) menu.onclick = function (e) {
    e.preventDefault();
    var shade = el('div', { className: 'shade' }), side = el('div', { className: 'drawer' });
    var close = function () { shade.remove(); };
    var item = function (tag, icon, text, props) {
      var ico = el('span', { className: 'ico' });
      ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + P[icon] + '</svg>';
      var n = el(tag, Object.assign({ className: 'item' }, props), ico, el('span', { textContent: text }), el('span', { textContent: '›' }));
      side.append(n);
      return n;
    };
    var go = function (icon, text, href) { item('a', icon, text, { href: href, onclick: close }); };
    var name = x.user ? (x.user.displayName || x.user.email.split('@')[0]) : 'Student';
    var mini = el('div', { className: 'av', textContent: name.charAt(0).toUpperCase() });
    if (x.user) x.F.getDoc(x.F.doc(x.db, 'users', x.user.uid)).then(function (d) { if (d.exists()) { var n = d.data().name || name; face(mini, d.data().photo, n); side.querySelector('.phead b').textContent = 'Hi, ' + n; } }).catch(function () {});
    side.append(el('div', { className: 'phead' }, mini,
      el('b', { textContent: 'Hi, ' + name }), el('small', { textContent: x.user ? '' : 'Log in to continue' })));
    var dark = document.documentElement.dataset.theme === 'dark';
    go('user', 'View Profile', '#profile');
    go('bag', 'My Batches', '#my');
    go('test', 'Test Series', '#test');
    go('store', 'Notes Store', '#notes');
    go('help', 'My Doubts', '#doubt');
    go('chat', x.isAdmin ? 'Live Chat with Students' : 'Live Support', x.isAdmin ? '#admin' : '#chat');
    item('button', 'moon', dark ? 'Light Mode' : 'Dark Mode', { onclick: function () { window.setTheme(dark ? 'light' : 'dark'); close(); } });
    go('gear', 'Account', '#me');
    if (C.whatsapp) item('a', 'chat', 'Help', { href: 'https://wa.me/' + C.whatsapp, target: '_blank', rel: 'noopener', onclick: close });
    if (x.user) {
      item('button', 'out', 'Logout', { onclick: function () {
        if (!confirm('Logout karna hai?')) return;
        close();
        x.logout().then(function () { location.hash = '#me'; }).catch(function (err) { alert('Error: ' + (err.code || err.message)); });
      } }).classList.add('out');
    }
    shade.onclick = function (ev) { if (ev.target === shade) close(); };
    shade.append(side);
    document.body.append(shade);
  };
};
