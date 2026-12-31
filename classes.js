(function () {
  var tabs = {}, noteClosed = false, css = document.createElement('style');
  css.textContent = [
    '.cv .hd{display:flex;align-items:center;gap:14px;margin:4px 0 14px}.cv .hd a{font-size:32px;line-height:1;color:inherit;text-decoration:none;padding:0 6px 4px 0}.cv .hd b{font-size:19px}',
    '.cv .sr{margin:0 0 6px;padding:14px}',
    '.cv .tb{display:flex;gap:28px;overflow-x:auto;margin:0 -14px 14px;padding:0 14px;border-bottom:1px solid #FFE3D0}.cv .tb button{background:none;color:#90837A;border:0;border-bottom:3px solid transparent;border-radius:0;padding:14px 0 11px;margin:0;white-space:nowrap}.cv .tb button.on{background:none;color:#C2410C;border-bottom-color:#C2410C}',
    '.cv .note{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#FFF6E5;color:#333;margin:-14px -14px 14px;padding:4px 14px;font-size:13px}.cv .note button{background:none;color:#333;margin:0;font-size:20px}',
    '.cv a.go{display:flex;gap:14px;align-items:center;color:inherit;text-decoration:none}.cv a.go div{flex:1;min-width:0}.cv a.go small{display:block;margin-top:8px;color:#90837A}',
    '.cv .ic{background:#FFF5EE;color:#C2410C;border-radius:12px;padding:18px 0;width:56px;flex:none;text-align:center;font-weight:800}',
    '.cv .no{display:inline-block;background:#FFF4ED;color:#C2410C;font-weight:800;font-size:12px;border-radius:6px;padding:4px 9px;margin-bottom:10px}.cv a.go div b{display:block}',
    '.cv .pc{width:52px;text-align:center;font-size:12px;color:#555}.cv .pc i{display:block;height:6px;border-radius:6px;margin-top:4px;background:#FFE6D5;overflow:hidden}.cv .pc i i{margin:0;background:#3CC47C}',
    '[data-theme=dark] .cv .note{background:#2A2413;color:#FFE8D9}[data-theme=dark] .cv .note button{color:#FFE8D9}[data-theme=dark] .cv a{color:#FFE8D9}[data-theme=dark] .cv a.btn{color:#fff}[data-theme=dark] .cv .tb{border-color:#3D332C}'
  ].join('') + [
    '.cv .chips .tb{border:0;gap:10px}.cv .chips .tb button{border:1px solid #DBCEC5;border-radius:30px;padding:10px 18px;color:#555}.cv .chips .tb button.on{background:#453A33;border-color:#453A33;color:#fff}',
    '.cv .lt{display:flex;gap:12px;align-items:flex-start}.cv .lt .tx{flex:1;min-width:0}.cv .lt small{color:#90837A}.cv .lt h3{margin:6px 0;line-height:1.4}',
    '.cv .th{position:relative;flex:none;width:92px;height:92px;border-radius:12px;background:#D6F5E0;display:flex;align-items:center;justify-content:center;font-size:32px;color:#24561B}.cv .th img{width:100%;height:100%;object-fit:cover;border-radius:12px}.cv .th i{position:absolute;right:-6px;bottom:-6px;width:26px;height:26px;border-radius:50%;background:#E8382F;color:#fff;font-style:normal;font-size:11px;display:flex;align-items:center;justify-content:center;border:2px solid #fff}',
    '.cv .tick{flex:none;width:30px;height:30px;padding:0;margin:0;border-radius:50%;background:none;color:#90837A;border:2px solid #90837A}.cv .tick.on{background:#15803D;border-color:#15803D;color:#fff}',
    '.cv .acts{display:flex;gap:10px;margin-top:14px}.cv .acts button{flex:1;margin:0;background:#FFF5EE;color:#2A1A10;padding:13px 6px}.cv iframe{display:block;width:100%;border:0;border-radius:10px;margin-top:12px}.cv .more{margin-top:10px}',
    '[data-theme=dark] .cv .acts button{background:#2F2620;color:#FFE8D9}[data-theme=dark] .cv .chips .tb button{color:#FFE8D9;border-color:#3D332C}'
  ].join('');
  document.head.append(css);
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function doneList() { try { return JSON.parse(localStorage.getItem('done')) || {}; } catch (e) { return {}; } }
  function group(list, key) {
    var m = new Map();
    list.forEach(function (l) {
      var k = l[key] || 'Other';
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(l);
    });
    return m;
  }
  function count(list) {
    var n = {};
    list.forEach(function (l) { var k = l.kind || 'lecture'; n[k] = (n[k] || 0) + 1; });
    var names = { lecture: 'Lectures', notes: 'Notes', dpp: 'DPPs', material: 'Files', book: 'Books' };
    return Object.keys(n).map(function (k) { return n[k] + ' ' + (n[k] > 1 ? names[k] : names[k].slice(0, -1)); }).join(' • ');
  }
  function folder(box, href, title, list, badge, code) {
    var c = make('div', 'card'), a = make('a', 'go'), t = make('div');
    a.href = href;
    if (badge) {
      var d = doneList(), pct = Math.round(list.filter(function (l) { return d[l.id]; }).length * 100 / list.length);
      var pc = make('span', 'pc', pct + '%'), bar = make('i'), fill = make('i');
      fill.style.cssText = 'height:100%;width:' + pct + '%';
      bar.append(fill);
      pc.append(bar);
      t.append(make('b', '', title));
      a.append(make('span', 'ic', title.slice(0, 2)), t, pc);
    } else {
      if (code) t.append(make('span', 'no', code + ' - ' + String(box.children.length + 1).padStart(2, '0')));
      t.append(make('b', '', title), make('small', '', count(list)));
      a.append(t);
    }
    a.append(make('span', '', '›'));
    c.append(a);
    box.append(c);
  }
  function open(url) { window.open(url, '_blank', 'noopener'); }
  function lesson(box, l, all) {
    var c = make('div', 'card'), kind = l.kind || 'lecture', video = kind === 'lecture';
    var ok = /^https:\/\//.test(l.url), src = ok && window.embedUrl ? window.embedUrl(l.url) : null;
    var yt = src && src.match(/youtube\.com\/embed\/([\w-]{11})/);
    var top = make('div', 'lt'), th = make('div', 'th', video ? '▶' : '📄'), tx = make('div', 'tx');
    if (video) {
      var teacher = (window.teachers || {})[l.subject], own = /^data:image\//.test(teacher || '');
      var img = make('img');
      img.src = own ? teacher : 'founder-thumb.png';
      img.alt = own ? 'Teacher' : 'Founder';
      th.style.background = '#E3DDD9';
      if (!own) img.style.cssText = 'object-fit:cover;padding:6px;border-radius:50%';
      th.replaceChildren(img, make('i', '', '▶'));
    }
    var names = { lecture: 'Lecture', notes: 'Notes', dpp: 'DPP', material: 'Study Material', book: 'Digital Book' };
    var date = new Date(l.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    tx.append(make('small', '', names[kind] + ' • ' + date), make('h3', '', l.title));
    if (l.duration) tx.append(make('small', '', l.duration));
    var tick = make('button', 'tick', '✓');
    function paint() { var on = !!doneList()[l.id]; tick.classList.toggle('on', on); tick.setAttribute('aria-pressed', on); }
    tick.setAttribute('aria-label', 'Mark done');
    tick.onclick = function () {
      var d = doneList();
      if (d[l.id]) delete d[l.id]; else d[l.id] = 1;
      try { localStorage.setItem('done', JSON.stringify(d)); } catch (e) {}
      paint();
    };
    paint();
    top.append(th, tx, tick);
    c.append(top);
    var acts = make('div', 'acts'), player = make('div'), extra = make('div', 'more');
    if (video) {
      var more = make('button', '', 'Notes, DPP & more'), watch = make('button', '', '▶ Watch');
      var play = function () {
        if (!ok) return;
        if (!src) return open(l.url);
        if (player.firstChild) return player.replaceChildren();
        var f = make('iframe');
        f.src = src;
        f.title = l.title;
        f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        f.allowFullscreen = true;
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        if (yt) f.style.aspectRatio = '16/9'; else f.style.height = '70vh';
        player.append(f);
      };
      watch.onclick = play;
      th.onclick = play;
      more.onclick = function () {
        if (extra.firstChild) return extra.replaceChildren();
        (all || []).filter(function (n) { return n.subject === l.subject && n.chapter === l.chapter && (n.kind === 'notes' || n.kind === 'dpp'); })
          .forEach(function (n) { lesson(extra, n); });
        if (!extra.firstChild) extra.append(make('small', '', 'No notes or DPP added yet'));
      };
      acts.append(more, watch);
    } else {
      var view = make('button', '', kind === 'dpp' ? '👁 View DPP' : kind === 'book' ? '👁 View Book' : '👁 View Note');
      view.onclick = function () { if (ok) open(l.url); };
      acts.append(view);
    }
    c.append(acts, player, extra);
    box.append(c);
  }
  function tabbed(box, key, names, draw, first) {
    var bar = make('div', 'tb'), body = make('div');
    function show(n) {
      tabs[key] = n;
      Array.from(bar.children).forEach(function (b) { b.classList.toggle('on', b.textContent === n); });
      body.replaceChildren();
      draw(n, body);
      if (!body.children.length) body.append(make('div', 'card', 'Coming soon'));
    }
    names.forEach(function (n) {
      var b = make('button', '', n);
      b.onclick = function () { show(n); };
      bar.append(b);
    });
    box.append(bar, body);
    show(tabs[key] || first || names[0]);
  }

  window.classesView = function (id, lessons) {
    var path = location.hash.split('/').slice(2).map(decodeURIComponent);
    var type = path[0], name = path[1], chapter = path[2];
    var base = '#item/' + id, box = make('div', 'cv'), enc = encodeURIComponent;
    var head = make('div', 'hd'), back = make('a', '', '‹');
    back.href = !type ? '#home' : chapter ? base + '/s/' + enc(name) : base;
    back.setAttribute('aria-label', 'Back');
    head.append(back, make('b', '', chapter || name || 'All Classes'));
    var search = make('input', 'sr');
    search.placeholder = 'Search lectures, notes, DPPs';
    search.setAttribute('aria-label', 'Search');
    var main = make('div'), found = make('div');
    search.oninput = function () {
      var q = search.value.trim().toLowerCase();
      main.hidden = !!q;
      found.replaceChildren();
      if (!q) return;
      lessons.forEach(function (l) { if ([l.title, l.subject, l.chapter].join(' ').toLowerCase().indexOf(q) > -1) lesson(found, l, lessons); });
      if (!found.children.length) found.append(make('div', 'card', 'No results'));
    };
    box.append(head, search, main, found);
    var inSubject = lessons.filter(function (l) { return l.subject; });
    var res = lessons.filter(function (l) { return !l.subject; });
    function files(l) { return l.kind === 'material' || l.kind === 'book'; }

    if (type === 'r') {
      (group(res, 'chapter').get(name) || []).forEach(function (l) { lesson(main, l, lessons); });
    } else if (type === 's') {
      var sub = inSubject.filter(function (l) { return l.subject === name; });
      var here = base + '/s/' + enc(name);
      if (chapter && path[3] === 'm') {
                sub.forEach(function (l) { if (l.kind === 'material' && (l.chapter || 'Other') === chapter) lesson(main, l, lessons); });
      } else if (chapter) {
        var inCh = sub.filter(function (l) { return (l.chapter || 'Other') === chapter && !files(l); });
                main.className = 'chips';
        tabbed(main, here + chapter, ['All', 'Lectures', 'Notes', 'DPPs'], function (t, body) {
          var want = { Lectures: 'lecture', Notes: 'notes', DPPs: 'dpp' }[t];
          inCh.forEach(function (l) { if (!want || (l.kind || 'lecture') === want) lesson(body, l, lessons); });
        });
      } else {
                tabbed(main, here, ['Chapters', 'Study Material', 'Digital Books'], function (t, body) {
          if (t === 'Digital Books') return sub.forEach(function (l) { if (l.kind === 'book') lesson(body, l, lessons); });
          if (t === 'Study Material') return group(sub.filter(function (l) { return l.kind === 'material'; }), 'chapter').forEach(function (v, k) { folder(body, here + '/' + enc(k) + '/m', k, v, false, 'SM'); });
          group(sub.filter(function (l) { return !files(l); }), 'chapter').forEach(function (v, k) { folder(body, here + '/' + enc(k), k, v, false, 'CH'); });
        });
      }
    } else {
      tabbed(main, base, ['Subjects', 'Resources'], function (t, body) {
        if (t === 'Subjects') {
          if (inSubject.length && !noteClosed) {
            var note = make('div', 'note'), x = make('button', '', '×');
            x.setAttribute('aria-label', 'Close');
            x.onclick = function () { noteClosed = true; note.remove(); };
            note.append(make('span', '', 'Completion % depends on the items you mark done.'), x);
            body.append(note);
          }
          group(inSubject, 'subject').forEach(function (v, k) { folder(body, base + '/s/' + enc(k), k, v, true); });
        }
        else group(res, 'chapter').forEach(function (v, k) { folder(body, base + '/r/' + enc(k), k, v, false, 'RE'); });
      }, inSubject.length || !res.length ? 'Subjects' : 'Resources');
    }
    return box;
  };
})();
