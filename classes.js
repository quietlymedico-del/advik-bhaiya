(function () {
  var tabs = {}, css = document.createElement('style');
  css.textContent = '.tb{display:flex;gap:8px;overflow-x:auto;margin:14px 0}.tb button{background:none;color:#7A8090;border:1px solid #C5CADB;border-radius:30px;padding:9px 16px;margin:0;white-space:nowrap}.tb button.on{background:#4F46E5;border-color:#4F46E5;color:#fff}.cv a.go{display:flex;gap:12px;align-items:center;color:inherit;text-decoration:none}.cv a.go div{flex:1;min-width:0}.cv a.go small{display:block;margin-top:6px;color:#7A8090}.cv .ic{background:#EEF4FF;color:#1D4ED8;border-radius:12px;padding:14px;font-weight:800}';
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
    return Object.keys(n).map(function (k) { return names[k] + ': ' + n[k]; }).join(' • ');
  }
  function folder(box, href, title, list, badge) {
    var c = make('div', 'card'), a = make('a', 'go'), t = make('div');
    a.href = href;
    t.append(make('b', '', title), make('small', '', count(list)));
    if (badge) a.append(make('span', 'ic', title.slice(0, 2)));
    a.append(t);
    if (badge) {
      var d = doneList(), n = list.filter(function (l) { return d[l.id]; }).length;
      a.append(make('small', '', Math.round(n * 100 / list.length) + '%'));
    }
    a.append(make('span', '', '›'));
    c.append(a);
    box.append(c);
  }
  function lesson(box, l) {
    var c = make('div', 'card'), kind = l.kind || 'lecture';
    c.append(make('small', '', kind.toUpperCase() + ' • ' + new Date(l.at).toLocaleDateString('en-IN')), make('h3', '', l.title));
    if (/^https:\/\//.test(l.url)) {
      var a = make('a', 'btn', kind === 'lecture' ? '▶ Watch' : 'View');
      a.href = l.url; a.target = '_blank'; a.rel = 'noopener';
      c.append(a);
    }
    var tick = make('button', 'alt', doneList()[l.id] ? '✓ Done' : 'Mark done');
    tick.onclick = function () {
      var d = doneList();
      if (d[l.id]) delete d[l.id]; else d[l.id] = 1;
      try { localStorage.setItem('done', JSON.stringify(d)); } catch (e) {}
      tick.textContent = d[l.id] ? '✓ Done' : 'Mark done';
    };
    c.append(tick);
    box.append(c);
  }
  function tabbed(box, key, names, draw) {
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
    show(tabs[key] || names[0]);
  }

  window.classesView = function (id, lessons) {
    var path = location.hash.split('/').slice(2).map(decodeURIComponent);
    var type = path[0], name = path[1], chapter = path[2];
    var base = '#item/' + id, box = make('div', 'cv'), enc = encodeURIComponent;
    var inSubject = lessons.filter(function (l) { return l.subject; });
    var res = lessons.filter(function (l) { return !l.subject; });
    function files(l) { return l.kind === 'material' || l.kind === 'book'; }

    if (type === 'r') {
      box.append(make('h2', '', name));
      (group(res, 'chapter').get(name) || []).forEach(function (l) { lesson(box, l); });
    } else if (type === 's') {
      var sub = inSubject.filter(function (l) { return l.subject === name; });
      var here = base + '/s/' + enc(name);
      if (chapter && path[3] === 'm') {
        box.append(make('h2', '', chapter));
        sub.forEach(function (l) { if (l.kind === 'material' && (l.chapter || 'Other') === chapter) lesson(box, l); });
      } else if (chapter) {
        var inCh = sub.filter(function (l) { return (l.chapter || 'Other') === chapter && !files(l); });
        box.append(make('h2', '', chapter));
        tabbed(box, here + chapter, ['All', 'Lectures', 'Notes', 'DPPs'], function (t, body) {
          var want = { Lectures: 'lecture', Notes: 'notes', DPPs: 'dpp' }[t];
          inCh.forEach(function (l) { if (!want || (l.kind || 'lecture') === want) lesson(body, l); });
        });
      } else {
        box.append(make('h2', '', name));
        tabbed(box, here, ['Chapters', 'Study Material', 'Digital Books'], function (t, body) {
          if (t === 'Digital Books') return sub.forEach(function (l) { if (l.kind === 'book') lesson(body, l); });
          if (t === 'Study Material') return group(sub.filter(function (l) { return l.kind === 'material'; }), 'chapter').forEach(function (v, k) { folder(body, here + '/' + enc(k) + '/m', k, v); });
          group(sub.filter(function (l) { return !files(l); }), 'chapter').forEach(function (v, k) { folder(body, here + '/' + enc(k), k, v); });
        });
      }
    } else {
      tabbed(box, base, inSubject.length || !res.length ? ['Subjects', 'Resources'] : ['Resources', 'Subjects'], function (t, body) {
        if (t === 'Subjects') group(inSubject, 'subject').forEach(function (v, k) { folder(body, base + '/s/' + enc(k), k, v, true); });
        else group(res, 'chapter').forEach(function (v, k) { folder(body, base + '/r/' + enc(k), k, v); });
      });
    }
    return box;
  };
})();
