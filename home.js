(function () {
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function to(href, cls, text) {
    var a = make('a', cls, text);
    a.href = href;
    if (/^https:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  var ICONS = {'play': '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M10 8l5 2.5-5 2.5zM8 21h8"/>', 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', 'help': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>', 'file': '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>', 'star': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', 'cap': '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>', 'chat': '<path d="M4 5h16v11H9l-5 4z"/>', 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>', 'book': '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zv14"/>', 'pen': '<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>', 'store': '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6"/>', 'menu': '<path d="M4 7h16M4 12h10M4 17h13"/>', 'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'};
  function icon(n, color) {
    var i = make('i');
    i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[n] + '</svg>';
    if (color) i.style.color = color;
    return i;
  }
  function tile(t) {
    var a = to(t[2]);
    a.append(icon(t[0], t[3]), make('span', '', t[1]));
    return a;
  }
  function toggle(box, cls) {
    var b = make('button', 'more', 'Show more ⌄');
    b.onclick = function () {
      var open = box.classList.toggle(cls);
      b.textContent = open ? 'Show less ⌃' : 'Show more ⌄';
    };
    return b;
  }
  function row(title, list) {
    var box = make('div', 'row');
    list.forEach(function (i) {
      var c = make('div', 'prod');
      var buy = make('div', 'buy');
      buy.append(window.priceTag ? window.priceTag(i) : make('b', '', i.price ? '₹' + i.price : 'Free'), to('#item/' + i.id, 'dark', i.price ? 'Buy Now' : 'View'));
      c.append(window.cover ? window.cover(i) : make('div', 'cover', i.title), make('h3', '', i.title), make('p', '', i.desc), buy);
      box.append(c);
    });
    return [make('h2', '', title), box];
  }

  function contactForm(C) {
    var box = make('div', 'card'), name = make('input'), phone = make('input'), msg = make('textarea'), send = make('button', '', 'Send message');
    name.placeholder = 'Aapka naam';
    phone.placeholder = 'Mobile number';
    phone.type = 'tel';
    phone.maxLength = 15;
    msg.placeholder = 'Apna message likho';
    msg.rows = 4;
    msg.maxLength = 500;
    [name, phone, msg].forEach(function (f) { f.setAttribute('aria-label', f.placeholder); f.style.cssText = 'width:100%;box-sizing:border-box;margin-bottom:10px'; });
    send.type = 'button';
    send.style.width = '100%';
    send.onclick = function () {
      var n = name.value.trim(), m = msg.value.trim(), ph = phone.value.trim();
      if (!n || !m || ph.replace(/\D/g, '').length < 10) return alert('Naam, 10 digit mobile number aur message likho');
      var text = '[Contact] ' + n + ' (' + ph + '): ' + m;
      if (!window.saveContact) return alert('Thodi der baad try karo');
      send.disabled = true;
      window.saveContact(text).then(function () { msg.value = ''; }).catch(function (e) { alert(e.code || e.message); }).then(function () { send.disabled = false; });
    };
    box.append(name, phone, msg, send);
    return box;
  }

  window.homeView = function (notices, items, C, mine) {
    var batch = make('div', 'batch');
    var courses = items.filter(function (i) { return i.type === 'course'; });
    var approved = {};
    ((mine && mine.orders) || []).forEach(function (o) { if (o.status === 'approved') approved[o.itemId] = true; });
    var got = (mine && mine.free) || [];
    var paid = courses.filter(function (i) { return approved[i.id] || (!i.price && got.indexOf(i.id) > -1); });
    paid.sort(function (a, b) { return !!b.price - !!a.price; });
    // student ki class wale batch; jis batch par class set nahi hai wo sabko dikhta hai
    var myCls = (mine && mine.cls) || '';
    var t0 = new Date();
    var forMe = courses.filter(function (i) {
      var fits = !i.cls || !myCls || i.cls.split(',').indexOf(myCls) > -1;
      var over = i.end && new Date(i.end + 'T23:59:59') < t0;
      return fits && !over && !(i.price && approved[i.id]);
    });
    var saved = '';
    try { saved = localStorage.getItem('batch') || ''; } catch (e) {}
    var current = paid.filter(function (i) { return i.id === saved; })[0] || paid[0];
    var menu = make('div', 'batches');
    if (current) {
      var pick = make('button', 'pick');
      pick.setAttribute('aria-expanded', 'false');
      pick.append(make('b', '', current.title), make('span', '', '▾'));
      paid.forEach(function (i) {
        var a = to('#item/' + i.id);
        a.append(make('span', '', i.title));
        a.onclick = function () { try { localStorage.setItem('batch', i.id); } catch (e) {} };
        menu.append(a);
      });
      pick.onclick = function () { pick.setAttribute('aria-expanded', menu.classList.toggle('open')); };
      batch.append(make('small', '', 'YOUR BATCH'), pick);
    } else {
      var buy = to('#courses', 'pick'); buy.style.cssText = 'display:flex;color:#fff;text-decoration:none'; buy.append(make('b', '', 'Buy a batch to learn'), make('span', '', '›')); batch.append(make('small', '', 'YOUR BATCH'), buy);
    }
    var freeForMe = forMe.filter(function (i) { return !i.price; })[0];

    var free = items.filter(function (i) { return !i.price; });
    var help = C.whatsapp ? 'https://wa.me/' + C.whatsapp : '#doubt';
    var demo = free.length ? '#item/' + free[0].id : '#courses';
    var grid = make('div', 'grid');
    [['play', 'All Classes', current || freeForMe ? '#item/' + (current || freeForMe).id : '#courses', '#E8544A'], ['clock', 'All Tests', '#test', '#D9467A'],
     ['help', 'My Doubts', '#doubt', '#2F6FE4'], ['file', 'Notes', '#notes', '#5B5FEF'],
     ['star', 'Free Demo', demo, '#B7791F'], ['cap', 'My Batch', '#my', '#2F855A'],
     ['chat', 'Help', help, '#C05621'], ['user', 'Account', '#me', '#4A5568']].forEach(function (t) { grid.append(tile(t)); });

    var now = new Date();
    var today = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    var classes = [], updates = [];
    notices.forEach(function (n) {
      var parts = n.text.split('|').map(function (x) { return x.trim(); });
      var d = parts[0].match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);
      var t = (parts[1] || '').match(/^(\d{1,2}):(\d{2})$/);
      if (!d || !t || !parts[2]) return updates.push(n);
      var day = d[3] * 10000 + d[2] * 100 + +d[1];
      if (day >= today) classes.push({ day: day, min: t[1] * 60 + +t[2], date: parts[0], name: parts[2], link: parts[3] });
    });
    classes.sort(function (x, y) { return x.day - y.day || x.min - y.min; });

    function event(c) {
      var ok = /^https:\/\//.test(c.link || '');
      var a = ok ? to(c.link, 'event') : make('div', 'event');
      var h = Math.floor(c.min / 60), m = c.min % 60;
      var time = (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM');
      var text = make('div');
      text.append(make('small', '', (c.day === today ? '' : c.date + ', ') + time), make('b', '', c.name));
      a.append(make('i', '', '▶'), text, make('span', '', ok ? '›' : ''));
      return a;
    }

    // batch nahi khareeda to upar wala batch section nahi dikhta
    var out = current ? [batch, menu] : [batch];
    out.push(grid, toggle(grid, 'open'));

    var todays = classes.filter(function (c) { return c.day === today; });
    out.push(make('h2', '', 'Today\'s Classes (' + todays.length + ')'));
    if (!todays.length) out.push(make('div', 'event empty', 'No class scheduled for today'));
    todays.forEach(function (c) { out.push(event(c)); });

    var week = make('div', 'week');
    var later = classes.filter(function (c) { return c.day > today; });
    later.forEach(function (c) { week.append(event(c)); });
    if (!later.length) week.append(make('div', 'event empty', 'Upcoming classes will appear soon'));
    var wb = make('button', 'outline', 'View Weekly Schedule');
    wb.onclick = function () { week.classList.toggle('open'); };
    out.push(wb, week);

    var zone = make('div', 'zone');
    [['cap', 'My Batches', '#my'], ['book', 'Library', '#notes'], ['pen', 'Practice', '#test'],
     ['help', 'My Doubts', '#doubt'], ['play', 'Demo Class', demo], ['chat', 'Help', help]
    ].forEach(function (z) { zone.append(tile(z)); });
    out.push(make('h2', '', 'My Study Zone'), zone, toggle(zone, 'open'));

    var banner = to('#courses', 'banner');
    banner.append(make('small', '', 'ADVIK BHAIYA 2.0'), make('b', '', 'Start your NEET preparation'), make('span', '', 'View batches →'));
    out.push(banner);

    var notes = items.filter(function (i) { return i.type === 'notes'; });
    if (notes.length) out.push.apply(out, row('Notes Store', notes));
    if (current && forMe.length) out.push.apply(out, row('More batches for you', forMe));

    // Updates tabhi dikhenge jab admin ne koi notice bheja ho
    var up = make('h2', '', 'Updates (' + updates.length + ')');
    up.id = 'updates';
    if (updates.length) out.push(up);
    updates.forEach(function (n) { out.push(make('div', 'card', n.text)); });

    var about = make('section', 'fcard');
    var photo = make('img');
    photo.src = 'founder.jpg';
    photo.alt = C.founder || 'Founder';
    var name = (C.founder || 'Advik Bhaiya').split('(')[0].trim();
    about.append(make('small', '', 'MEET OUR FOUNDER'), photo, make('h3', '', name),
      make('div', 'frole', 'Founder & Teacher · Advik Bhaiya 2.0'), make('div', 'frole', 'Qualification: B.Sc. Graduate'), make('p', '', C.about));
    out.push(about, make('div', 'slogan', 'Roz thoda padho, manzil paas aayegi.'));
    return out;
  };

  function mark() {
    var here = location.hash.split('/')[0] || '#home';
    document.querySelectorAll('nav a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === here);
    });
  }
  addEventListener('hashchange', mark);
  mark();

  var bell = document.getElementById('bell');
  if (bell) bell.onclick = function () {
    var u = document.getElementById('updates');
    if (u) u.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else location.hash = '#home';
  };
})();
