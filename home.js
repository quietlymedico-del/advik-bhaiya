(function () {
  var css = document.createElement('style');
  css.textContent = '.batch{background:#0B1E4B;color:#fff;margin:-14px -14px 0;padding:16px 18px 34px}.batch small{opacity:.7;letter-spacing:1px}.batch b{display:block;font-size:21px;margin-top:4px}'
    + '.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;background:#fff;margin:-18px -14px 14px;padding:18px 10px;border-radius:18px}'
    + '.grid a{text-align:center;text-decoration:none;color:#0B1E4B;font-size:12px;font-weight:600}.grid i{display:flex;align-items:center;justify-content:center;width:58px;height:58px;margin:0 auto 6px;border-radius:18px;font-style:normal;font-size:27px}'
    + 'nav a{padding:8px 0}nav a::before{display:block;font-size:20px}nav a[href="#home"]::before{content:"📖"}nav a[href="#courses"]::before{content:"🎓"}nav a[href="#notes"]::before{content:"📝"}nav a[href="#test"]::before{content:"⏱️"}nav a[href="#me"]::before{content:"👤"}';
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
      ['❓', 'Doubts', '#doubt', '#DDEEFF'],
      ['📚', 'Mere Course', '#me', '#E3F6E3']
    ];
    if (C.whatsapp) tiles.push(['💬', 'Help', 'https://wa.me/' + C.whatsapp, '#DCF7EA']);
    var grid = make('div', 'grid');
    tiles.forEach(function (t) {
      var a = make('a');
      a.href = t[2];
      var icon = make('i', '', t[0]);
      icon.style.background = t[3];
      a.append(icon, t[1]);
      grid.append(a);
    });

    var out = [batch, grid];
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
    out.push(make('h2', '', 'Updates (' + notices.length + ')'));
    if (!notices.length) out.push(card('Abhi koi update nahi', []));
    notices.forEach(function (n) { out.push(card('Notice', [n.text])); });
    out.push(card('Hamare Founder', [C.founder, C.about]));
    return out;
  };
})();
