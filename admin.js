(function () {
  var base = window.extendPages;
  var isImg = function (s) { return /^data:image\//.test(s || ''); };

  window.cover = function (i) {
    var d = document.createElement('div');
    d.className = 'cover';
    if (isImg(i.thumb)) {
      var img = document.createElement('img');
      img.src = i.thumb; img.alt = i.title;
      d.classList.add('pic'); d.append(img);
    } else d.textContent = i.title;
    return d;
  };
  window.priceTag = function (i) {
    var box = document.createElement('span');
    var add = function (tag, cls, text) { var n = document.createElement(tag); n.className = cls; n.textContent = text; box.append(n); };
    add('b', '', i.price ? '₹' + i.price : 'Free');
    if (i.price && i.mrp > i.price) { add('s', '', '₹' + i.mrp); add('span', 'off', Math.round((1 - i.price / i.mrp) * 100) + '% OFF'); }
    return box;
  };
  function shrinkWide(file) {
    return new Promise(function (done, bad) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var c = document.createElement('canvas'), w = 640, h = 360, r = Math.max(w / img.width, h / img.height);
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, (w - img.width * r) / 2, (h - img.height * r) / 2, img.width * r, img.height * r);
        URL.revokeObjectURL(url);
        done(c.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = function () { bad(new Error('Ye photo nahi khul payi')); };
      img.src = url;
    });
  }

  window.extendPages = function (pages, x) {
    if (base) base(pages, x);
    var el = x.el, seen = '';
    var F = function () { return x.F; };
    var ref = function () { return F().doc.apply(null, [x.db].concat([].slice.call(arguments))); };
    var say = function (e) { alert('Error: ' + (e.code || e.message)); };
    var button = function (text, fn, cls) {
      var b = x.btn(text, async function () { b.disabled = true; try { await fn(); } catch (e) { say(e); } b.disabled = false; }, cls);
      return b;
    };
    var field = function (label, node) { return el('div', {}, el('label', { className: 'lab', textContent: label }), node); };
    var pick = function (label, list, text) {
      return el('select', { ariaLabel: label }, el('option', { value: '', textContent: label }), ...list.map(function (i) { return el('option', { value: i.id, textContent: text(i) }); }));
    };

    // login karne wale har student ka record, taaki admin list dekh sake
    function record() {
      if (!x.user || seen === x.user.uid) return;
      seen = x.user.uid;
      F().setDoc(ref('students', x.user.uid), { email: x.user.email, name: x.user.displayName || '', at: Date.now() }, { merge: true }).catch(function () { seen = ''; });
    }
    ['home', 'me', 'my', 'item', 'profile', 'chat', 'notes', 'batches'].forEach(function (n) {
      var old = pages[n];
      if (old) pages[n] = async function (id) { record(); return old.call(pages, id); };
    });

    var oldItem = pages.item;
    pages.item = async function (id) {
      var out = await oldItem.call(pages, id);
      var snap = await F().getDoc(ref('items', id));
      if (snap.exists()) {
        var it = snap.data();
        if (isImg(it.thumb)) out.splice(1, 0, window.cover(it));
      }
      return out;
    };

    function batchCard(items) {
      var sel = pick('Batch / notes chuno', items, function (i) { return i.title; });
      var title = x.input('Name'), desc = x.input('Details'), mrp = x.input('Old price / MRP', 'number'), off = x.input('Discount %', 'number'), price = x.input('Selling price', 'number'), start = x.input('Start date', 'date'), end = x.input('End date', 'date');
      var file = el('input', { type: 'file', accept: 'image/*' }), view = el('div'), thumb = '';
      var forCls = el('select', { ariaLabel: 'Class' }, ...[['', 'All classes'], ['11', 'Class 11'], ['12', 'Class 12'], ['11,12', 'Class 11 & 12'], ['Dropper', 'NEET Dropper'], ['6', 'Class 6'], ['7', 'Class 7'], ['8', 'Class 8'], ['9', 'Class 9'], ['10', 'Class 10']].map(function (o) { return el('option', { value: o[0], textContent: o[1] }); }));
      var show = function () { view.replaceChildren(...(thumb ? [window.cover({ thumb: thumb, title: title.value })] : [])); };
      sel.onchange = function () {
        var i = items.find(function (a) { return a.id === sel.value; }) || {};
        forCls.value = i.cls || ''; title.value = i.title || ''; desc.value = i.desc || ''; price.value = i.price >= 0 ? i.price : ''; mrp.value = i.mrp || ''; start.value = i.start || ''; end.value = i.end || '';
        off.value = i.mrp > i.price ? Math.round((1 - i.price / i.mrp) * 100) : '';
        thumb = i.thumb || ''; file.value = ''; show();
      };
      off.oninput = mrp.oninput = function () { if (+mrp.value > 0 && off.value !== '' && +off.value >= 0 && +off.value <= 100) price.value = Math.round(mrp.value * (1 - off.value / 100)); };
      price.oninput = function () { off.value = +mrp.value > +price.value ? Math.round((1 - price.value / mrp.value) * 100) : ''; };
      file.onchange = function () { if (file.files[0]) shrinkWide(file.files[0]).then(function (d) { thumb = d; show(); }).catch(say); };
      return x.card(el('h3', { textContent: 'Batch: edit, price, discount, thumbnail' }), sel, field('Name', title), field('Details', desc), field('Kis class ke liye', forCls), field('MRP ₹', mrp), field('Discount %', off), field('Selling price ₹ (0 = free)', price), field('Start date', start), field('End date', end), field('Thumbnail (16:9)', file), view,
        button('Thumbnail hatao', async function () { thumb = ''; file.value = ''; show(); }, 'alt'),
        button('Save', async function () {
          if (!sel.value || !title.value.trim() || price.value === '' || +price.value < 0) return alert('Batch, name aur price bharo');
          await F().updateDoc(ref('items', sel.value), { title: title.value.trim(), desc: desc.value.trim(), cls: forCls.value, price: +price.value, mrp: +mrp.value || 0, start: start.value, end: end.value, thumb: thumb });
          alert('Saved'); x.render();
        }),
        button('Batch delete', async function () {
          if (!sel.value || !confirm(title.value + ' aur uske saare lectures delete karein?')) return;
          var ls = await x.list('items', sel.value, 'lessons');
          for (var l of ls) await F().deleteDoc(ref('items', sel.value, 'lessons', l.id));
          await F().deleteDoc(ref('items', sel.value)); x.render();
        }, 'alt'));
    }

    function editor(path, fields, data) {
      var boxes = fields.map(function (f) { var b = x.input(f[1]); b.value = data[f[0]] === undefined ? '' : data[f[0]]; return b; });
      var row = el('div', { className: 'row' }, ...boxes.map(function (b, k) { return field(fields[k][1], b); }),
        button('Save', async function () {
          var patch = {};
          fields.forEach(function (f, k) { patch[f[0]] = boxes[k].value.trim(); });
          if (!patch[fields[0][0]]) return alert('Khali nahi chhod sakte');
          if (patch.url !== undefined && !/^https:\/\//.test(patch.url)) return alert('Link https:// se shuru hona chahiye');
          await F().updateDoc(ref.apply(null, path), patch); alert('Saved');
        }),
        button('Delete', async function () { if (confirm('Delete karein?')) { await F().deleteDoc(ref.apply(null, path)); row.remove(); } }, 'alt'));
      return row;
    }

    function lessonCard(items) {
      var sel = pick('Batch chuno', items, function (i) { return i.title; }), box = el('div');
      sel.onchange = async function () {
        var ls = sel.value ? await x.list('items', sel.value, 'lessons') : [];
        box.replaceChildren(...ls.map(function (l) { return editor(['items', sel.value, 'lessons', l.id], [['title', 'Name'], ['url', 'Link'], ['subject', 'Subject'], ['chapter', 'Chapter']], l); }));
        if (sel.value && !ls.length) box.replaceChildren(x.p('Koi lecture nahi'));
      };
      return x.card(el('h3', { textContent: 'Lectures / PDF: edit, delete' }), sel, box);
    }

    function listCard(title, col, fields, rows) {
      return x.card(el('h3', { textContent: title }), ...(rows.length ? rows.map(function (r) { return editor([col, r.id], fields, r); }) : [x.p('Kuch nahi hai')]));
    }

    function studentsCard(items, orders, students, blocked) {
      var map = {};
      students.forEach(function (s) { map[s.id] = s; });
      orders.forEach(function (o) { if (!map[o.uid]) map[o.uid] = { id: o.uid, email: o.email }; });
      var all = Object.values(map), banned = {};
      blocked.forEach(function (b) { banned[b.id] = true; });
      var search = x.input('Email ya naam se dhoondo'), box = el('div');
      var order = function (s, item, extra) {
        return F().setDoc(ref('orders', s.id + '_' + item.id), Object.assign({ uid: s.id, email: s.email, itemId: item.id, title: item.title, price: item.price, utr: 'ADMIN', status: 'approved' }, extra));
      };
      function row(s) {
        var mine = orders.filter(function (o) { return o.uid === s.id && o.status === 'approved'; });
        var give = pick('Access dene ke liye batch', items, function (i) { return i.title + ' (₹' + i.price + ')'; });
        return el('details', { className: 'row' }, el('summary', { textContent: (s.name || s.email) + (banned[s.id] ? ' (blocked)' : '') + ' · ' + mine.length + ' course' }), x.p(s.email),
          s.phone ? x.p(['Mobile: ' + s.phone, 'Class: ' + s.cls, s.board, s.medium, s.city, s.state].filter(Boolean).join(', ')) : null,
          ...mine.map(function (o) {
            var same = items.filter(function (i) { return i.id !== o.itemId && i.price === o.price && !mine.some(function (m) { return m.itemId === i.id; }); });
            var to = pick(same.length ? 'Same price wale course me badlo' : 'Same price ka doosra course nahi', same, function (i) { return i.title; });
            return el('div', { className: 'sub' }, el('b', { textContent: o.title + ' · ₹' + o.price }), to,
              button('Course badlo', async function () {
                var item = items.find(function (i) { return i.id === to.value; });
                if (!item) return alert('Naya course chuno');
                if (!confirm(o.title + ' ki jagah ' + item.title + ' dein?')) return;
                await order(s, item, { price: o.price, utr: o.utr });
                await F().deleteDoc(ref('orders', o.id)); x.render();
              }),
              button('Access hatao', async function () { if (confirm(o.title + ' ka access hatayein?')) { await F().deleteDoc(ref('orders', o.id)); x.render(); } }, 'alt'));
          }),
          give,
          button('Free access do', async function () {
            var item = items.find(function (i) { return i.id === give.value; });
            if (!item) return alert('Batch chuno');
            if (mine.some(function (m) { return m.itemId === item.id; })) return alert('Ye course pehle se hai');
            await order(s, item); x.render();
          }),
          button(banned[s.id] ? 'Unblock' : 'Block (paid content band)', async function () {
            if (!confirm(s.email + (banned[s.id] ? ' ko unblock karein?' : ' ko block karein?'))) return;
            if (banned[s.id]) await F().deleteDoc(ref('blocked', s.id)); else await F().setDoc(ref('blocked', s.id), { at: Date.now() });
            x.render();
          }, 'alt'));
      }
      function draw() {
        var q = search.value.toLowerCase();
        var list = all.filter(function (s) { return ((s.name || '') + ' ' + (s.email || '') + ' ' + (s.phone || '')).toLowerCase().includes(q); }).slice(0, 30);
        box.replaceChildren(...(list.length ? list.map(row) : [x.p('Koi student nahi mila')]));
      }
      search.oninput = draw; draw();
      return x.card(el('h3', { textContent: 'Students (' + all.length + '): access, course badlo, block' }), search, box);
    }

    var oldAdmin = pages.admin;
    pages.admin = async function () {
      var out = await oldAdmin.call(pages);
      if (!x.isAdmin) return out;
      try {
        var r = await Promise.all(['items', 'orders', 'students', 'blocked', 'notices', 'questions'].map(function (c) { return x.list(c); }));
      } catch (e) {
        out.push(x.card(x.p('Naye admin tools ke liye Firebase me nayi rules publish karo (' + (e.code || e.message) + ')')));
        return out;
      }
      var items = r[0], orders = r[1];
      // purane do card ki jagah naya batch editor
      out = out.filter(function (n) { var h = n && n.querySelector && n.querySelector(':scope > h3'); return !(h && (h.textContent === 'Delete' || h.textContent === 'Batch MRP and dates')); });
      var approved = orders.filter(function (o) { return o.status === 'approved' && o.utr !== 'ADMIN'; });
      var stat = function (n, t) { return el('div', {}, el('b', { textContent: n }), el('span', { textContent: t })); };
      var stats = el('div', { className: 'stats' },
        stat('₹' + approved.reduce(function (a, o) { return a + (+o.price || 0); }, 0), 'Total sales'),
        stat(String(orders.filter(function (o) { return o.status === 'pending'; }).length), 'Pending payment'),
        stat(String(r[2].length), 'Students'), stat(String(items.length), 'Batches / notes'));
      var tools = [batchCard(items), lessonCard(items), studentsCard(items, orders, r[2], r[3]),
        listCard('Notices: edit, delete', 'notices', [['text', 'Notice']], r[4]),
        listCard('Test questions: edit, delete', 'questions', [['q', 'Question']], r[5])];
      tools.forEach(function (c) {
        c.classList.add('adm', 'shut');
        var h = c.querySelector(':scope > h3');
        h.tabIndex = 0;
        h.onclick = function () { c.classList.toggle('shut'); };
      });
      out.splice(1, 0, stats);
      return out.concat(tools);
    };
  };
})();
