/* Admin panel: tile wala aasan menu */
(function () {
  // [heading ka shuru, icon, naam, group]
  var MAP = [['Live Chat', '💬', 'Live Chat with Students', 0], ['Pending payments', '💳', 'Payments', 0], ['Doubts', '🙋', 'Doubts', 0], ['Notice', '📢', 'Notice bhejo', 0], ['Students', '🎓', 'Students', 0],
    ['New course', '➕', 'Naya batch', 1], ['Add video', '🎬', 'Lecture / PDF jodo', 1], ['Test question', '❓', 'Test sawaal jodo', 1],
    ['Batch:', '✏️', 'Batch badlo', 2], ['Lectures /', '🗂️', 'Lecture badlo', 2], ['Notices:', '📝', 'Notice badlo', 2], ['Test questions:', '🧾', 'Sawaal badlo', 2]];
  // Lambe naam pehle milao, taaki "Notice" aur "Notices:" na takraye
  var ORDER = MAP.slice().sort(function (a, b) { return b[0].length - a[0].length; });
  var open = '';

  var base = window.extendPages;
  window.extendPages = function (pages, x) {
    if (base) base(pages, x);
    var el = x.el, old = pages.admin;
    pages.admin = async function () {
      var out = (await old.call(pages)).filter(Boolean);
      if (!x.isAdmin) return out;
      var cards = [], rest = [];
      out.forEach(function (n) {
        var h = n.querySelector && n.querySelector(':scope > h3');
        var m = h && ORDER.find(function (r) { return h.textContent.indexOf(r[0]) === 0; });
        if (m) { cards.push({ node: n, h: h, m: m }); n.classList.remove('adm', 'shut'); h.onclick = null; h.removeAttribute('tabindex'); }
        else rest.push(n);
      });
      var menu = el('div', { className: 'ap-menu' });
      var back = el('button', { type: 'button', className: 'ap-back', textContent: '‹ Admin menu', onclick: function () { show(''); } });
      function show(key) {
        open = key;
        menu.hidden = !!key; back.hidden = !key;
        rest.forEach(function (n) { n.hidden = !!key; });
        cards.forEach(function (c) { c.node.hidden = c.m[0] !== key; });
        scrollTo(0, 0);
      }
      ['Roz ka kaam', 'Naya jodo', 'Badlo ya hatao'].forEach(function (title, g) {
        var grid = el('div', { className: 'ap-grid' });
        MAP.filter(function (r) { return r[3] === g; }).forEach(function (r) {
          var c = cards.find(function (k) { return k.m === r; });
          if (!c) return;
          var badge = el('em', {});
          function count() {
            var n = 0;
            if (r[0] === 'Live Chat') n = +((c.h.textContent.match(/\((\d+)/) || [])[1] || 0);
            if (r[0] === 'Pending payments' || r[0] === 'Doubts') n = c.node.querySelectorAll(':scope > div').length;
            badge.textContent = n || ''; badge.hidden = !n;
          }
          count();
          new MutationObserver(count).observe(c.h, { childList: true, characterData: true, subtree: true });
          grid.append(el('button', { type: 'button', onclick: function () { show(r[0]); } }, el('i', { textContent: r[1] }), el('span', { textContent: r[2] }), badge));
        });
        if (grid.children.length) menu.append(el('h4', { textContent: title }), grid);
      });
      var result = rest.concat(menu, back, cards.map(function (c) { return c.node; }));
      show(open);
      return result;
    };
  };
})();
