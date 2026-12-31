(function () {
  var css = document.createElement('style');
  css.textContent = '.batch{background:#0B1E4B;color:#fff;margin:-14px -14px 0;padding:16px 18px 34px}.batch small{opacity:.7;letter-spacing:1px}.batch b{display:block;font-size:21px;margin-top:4px}'
    + '.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;background:#fff;margin:-18px -14px 14px;padding:18px 10px;border-radius:18px}'
    + '.grid a{text-align:center;text-decoration:none;color:#0B1E4B;font-size:12px;font-weight:600}.grid i{display:flex;align-items:center;justify-content:center;width:58px;height:58px;margin:0 auto 6px;border-radius:18px;font-style:normal;font-size:27px}'
    + 'nav a{padding:8px 0}nav a::before{display:block;font-size:20px}nav a[href="#home"]::before{content:"📖"}nav a[href="#courses"]::before{content:"🎓"}nav a[href="#notes"]::before{content:"📝"}nav a[href="#test"]::before{content:"⏱️"}nav a[href="#me"]::before{content:"👤"}';
  css.textContent += '.zone{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}.zone a{background:#fff;border:1px solid #E4E7F0;border-radius:14px;padding:16px 4px;text-align:center;text-decoration:none;color:#0B1E4B;font-size:13px;font-weight:600}.zone i{display:block;font-style:normal;font-size:28px;margin-bottom:8px}';
  document.head.append(css);

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function card(title, lines) {
    var c = make('div', 'card');
    c.append(make('h3', '', title));
    lines.forEach(function (t) { if (t) c.append(make('p', '', t)); });
    return c;
  }

  window.homeView = function (notices, items, C) {
    var batch = make('div', 'batch');
    batch.append(make('small', '', 'AAPKA BATCH'), make('b', '', 'NEET Class 11 aur 12'));

    var tiles = [
      ['▶️', 'Classes', '#courses', '#FFE4DC'],
      ['📝', 'Notes', '#notes', '#E4E8FF'],
      ['⏱️', 'Tests', '#test', '#FFE1EC'],
      ['❓', 'Doubts', '#doubt', '#DDEEFF']
    ];
    var grid = make('div', 'grid');
    tiles.forEach(function (t) {
      var a = make('a');
      a.href = t[2];
      var icon = make('i', '', t[0]);
      icon.style.background = t[3];
      a.append(icon, t[1]);
      grid.append(a);
    });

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

    function clock(min) {
      var h = Math.floor(min / 60), m = min % 60;
      return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM');
    }
    function classCard(c) {
      var box = card((c.day === today ? '' : c.date + ', ') + clock(c.min), [c.name]);
      if (/^https:\/\//.test(c.link || '')) {
        var a = make('a', 'btn', 'Join / Dekhein');
        a.href = c.link;
        a.target = '_blank';
        a.rel = 'noopener';
        box.append(a);
      }
      return box;
    }

    var out = [batch, grid];
    var todays = classes.filter(function (c) { return c.day === today; });
    var later = classes.filter(function (c) { return c.day > today; });
    out.push(make('h2', '', 'Aaj ki Classes (' + todays.length + ')'));
    if (!todays.length) out.push(card('Aaj koi class schedule nahi hai', []));
    todays.forEach(function (c) { out.push(classCard(c)); });
    if (later.length) {
      out.push(make('h2', '', 'Aane wali Classes'));
      later.forEach(function (c) { out.push(classCard(c)); });
    }

    var zone = [['📚', 'Mere Batch', '#me'], ['📂', 'Library', '#notes']];
    if (C.whatsapp) zone.push(['💬', 'Help', 'https://wa.me/' + C.whatsapp]);
    var boxes = make('div', 'zone');
    zone.forEach(function (z) {
      var a = make('a');
      a.href = z[2];
      a.append(make('i', '', z[0]), z[1]);
      boxes.append(a);
    });
    out.push(make('h2', '', 'My Study Zone'), boxes);
    var free = items.filter(function (i) { return !i.price; });
    if (free.length) {
      out.push(make('h2', '', 'Free classes'));
      free.forEach(function (i) {
        var c = card(i.title, [i.desc]);
        var a = make('a', 'btn', 'Dekhein');
        a.href = '#item/' + i.id;
        c.append(a);
        out.push(c);
      });
    }
    out.push(make('h2', '', 'Updates (' + updates.length + ')'));
    if (!updates.length) out.push(card('Abhi koi update nahi', []));
    updates.forEach(function (n) { out.push(card('Notice', [n.text])); });
    out.push(card('Hamare Founder', [C.founder, C.about]));
    return out;
  };
})();
