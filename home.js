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
  function tile(t) {
    var a = to(t[2]);
    var i = make('i', '', t[0]);
    if (t[3]) i.style.color = t[3];
    a.append(i, make('span', '', t[1]));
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
      buy.append(make('b', '', i.price ? '₹' + i.price : 'Free'), to('#item/' + i.id, 'dark', i.price ? 'Buy Now' : 'Dekhein'));
      c.append(make('div', 'cover', i.title), make('h3', '', i.title), make('p', '', i.desc), buy);
      box.append(c);
    });
    return [make('h2', '', title), box];
  }

  window.homeView = function (notices, items, C) {
    var batch = make('div', 'batch');
    batch.append(make('small', '', 'AAPKA BATCH'), make('b', '', 'NEET Class 11 aur 12'));

    var free = items.filter(function (i) { return !i.price; });
    var help = C.whatsapp ? 'https://wa.me/' + C.whatsapp : '#doubt';
    var demo = free.length ? '#item/' + free[0].id : '#courses';
    var grid = make('div', 'grid');
    [['▶', 'All Classes', '#courses', '#E8544A'], ['⏱️', 'All Tests', '#test', '#E86A8E'],
     ['?', 'My Doubts', '#doubt', '#2F6FE4'], ['▤', 'Notes', '#notes', '#5B5FEF'],
     ['★', 'Free Demo', demo, '#D69E2E'], ['🎓', 'Mera Batch', '#me'],
     ['💬', 'Help', help], ['👤', 'Account', '#me']].forEach(function (t) { grid.append(tile(t)); });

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

    var out = [batch, grid, toggle(grid, 'open')];

    var todays = classes.filter(function (c) { return c.day === today; });
    out.push(make('h2', '', 'Aaj ki Classes (' + todays.length + ')'));
    if (!todays.length) out.push(make('div', 'event empty', 'Aaj koi class schedule nahi hai'));
    todays.forEach(function (c) { out.push(event(c)); });

    var week = make('div', 'week');
    var later = classes.filter(function (c) { return c.day > today; });
    later.forEach(function (c) { week.append(event(c)); });
    if (!later.length) week.append(make('div', 'event empty', 'Aage ki class jald aayegi'));
    var wb = make('button', 'outline', 'View Weekly Schedule');
    wb.onclick = function () { week.classList.toggle('open'); };
    out.push(wb, week);

    var zone = make('div', 'zone');
    [['🎓', 'My Batches', '#me'], ['📚', 'Library', '#notes'], ['📝', 'Practice', '#test'],
     ['❓', 'My Doubts', '#doubt'], ['▶️', 'Demo Class', demo], ['💬', 'Help', help]
    ].forEach(function (z) { zone.append(tile(z)); });
    out.push(make('h2', '', 'My Study Zone'), zone, toggle(zone, 'open'));

    var banner = to('#courses', 'banner');
    banner.append(make('small', '', 'ADVIK BHAIYA 2.0'), make('b', '', 'NEET ki taiyari shuru karein'), make('span', '', 'Batches dekhein →'));
    out.push(banner);

    var notes = items.filter(function (i) { return i.type === 'notes'; });
    var courses = items.filter(function (i) { return i.type === 'course'; });
    if (notes.length) out.push.apply(out, row('Notes Store', notes));
    if (courses.length) out.push.apply(out, row('Batches aapke liye', courses));

    var up = make('h2', '', 'Updates (' + updates.length + ')');
    up.id = 'updates';
    out.push(up);
    if (!updates.length) out.push(make('div', 'card', 'Abhi koi update nahi'));
    updates.forEach(function (n) { out.push(make('div', 'card', n.text)); });

    var about = make('div', 'card');
    about.append(make('h3', '', 'Hamare Founder'), make('p', '', C.founder), make('p', '', C.about));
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
