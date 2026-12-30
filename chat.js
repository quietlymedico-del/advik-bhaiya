(function () {
  var base = window.extendPages, subs = [];
  function stop() { subs.forEach(function (u) { u(); }); subs = []; }
  addEventListener('hashchange', stop);

  window.extendPages = function (pages, x) {
    if (base) base(pages, x);
    var el = x.el;
    var fail = function (e) { alert('Error: ' + (e.code || e.message)); };

    async function send(uid, from, text) {
      await x.F.addDoc(x.F.collection(x.db, 'chats', uid, 'messages'), { from: from, text: text, at: Date.now() });
      var head = { last: text.slice(0, 80), at: Date.now() };
      if (from === 'user') Object.assign(head, { adminUnread: true, email: x.user.email, name: x.user.displayName || x.user.email.split('@')[0] });
      else head.userUnread = true;
      await x.F.setDoc(x.F.doc(x.db, 'chats', uid), head, { merge: true });
    }

    function room(uid, me) {
      var log = el('div', { className: 'clog' }, x.p('Loading...'));
      var box = el('textarea', { placeholder: 'Message likho', rows: 2, maxLength: 500, ariaLabel: 'Message' });
      var go = x.btn('Send', async function () {
        var t = box.value.trim();
        if (!t) return;
        go.disabled = true;
        try { await send(uid, me, t); box.value = ''; } catch (e) { fail(e); }
        go.disabled = false;
      });
      var q = x.F.query(x.F.collection(x.db, 'chats', uid, 'messages'), x.F.orderBy('at'), x.F.limitToLast(100));
      subs.push(x.F.onSnapshot(q, function (snap) {
        var list = snap.docs.map(function (d) { return d.data(); });
        log.replaceChildren(...(list.length ? list.map(function (m) {
          return el('div', { className: 'msg' + (m.from === me ? ' mine' : '') }, el('span', { textContent: m.text }),
            el('small', { textContent: new Date(m.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) }));
        }) : [x.p('Abhi koi message nahi hai')]));
        log.scrollTop = log.scrollHeight;
        if (list.length && list[list.length - 1].from !== me) {
          var seen = me === 'admin' ? { adminUnread: false } : { userUnread: false };
          x.F.setDoc(x.F.doc(x.db, 'chats', uid), seen, { merge: true }).catch(function () {});
        }
      }, function (e) { log.replaceChildren(x.p('Could not load: ' + (e.code || e.message))); }));
      return x.card(log, box, go);
    }

    pages.chat = async function (id) {
      stop();
      if (!x.user) return [x.card(x.p('Live Support ke liye login karo'), el('a', { className: 'btn', textContent: 'Login', href: '#me' }))];
      if (x.isAdmin) {
        if (!id) { location.hash = '#admin'; return []; }
        var head = await x.F.getDoc(x.F.doc(x.db, 'chats', id)), c = head.exists() ? head.data() : {};
        return [x.h2(c.name || 'Chat'), x.p(c.email || ''), room(id, 'admin')];
      }
      return [x.h2('Live Support'), x.p('Sirf zaroori / serious baat ke liye. Jawab isi chat me aayega.'), room(x.user.uid, 'user')];
    };

    var oldAdmin = pages.admin;
    pages.admin = async function () {
      stop();
      var out = await oldAdmin.call(pages);
      if (!x.isAdmin) return out;
      var title = el('h3', { textContent: 'Live Chat with Students' }), box = el('div', {}, x.p('Loading...'));
      subs.push(x.F.onSnapshot(x.F.collection(x.db, 'chats'), function (snap) {
        var chats = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
          .filter(function (c) { return c.last; })
          .sort(function (a, b) { return (b.adminUnread ? 1 : 0) - (a.adminUnread ? 1 : 0) || b.at - a.at; });
        var n = chats.filter(function (c) { return c.adminUnread; }).length;
        title.textContent = 'Live Chat with Students' + (n ? ' (' + n + ' new)' : '');
        box.replaceChildren(...(chats.length ? chats.map(function (c) {
          return el('a', { className: 'noti' + (c.adminUnread ? ' new' : ''), href: '#chat/' + c.id },
            el('b', { textContent: c.name || c.email || 'Student' }), el('span', { textContent: c.last }));
        }) : [x.p('Koi message nahi')]));
      }, function (e) { box.replaceChildren(x.p('Could not load: ' + (e.code || e.message))); }));
      out.splice(1, 0, x.card(title, box));
      // premium look: har card ek section, heading dabane par khulta / band hota hai
      out.forEach(function (node, k) {
        if (!node || !node.classList || !node.classList.contains('card')) return;
        var h = node.querySelector(':scope > h3');
        if (!h) return;
        node.classList.add('adm');
        if (h !== title) node.classList.add('shut');
        h.tabIndex = 0;
        h.onclick = function () { node.classList.toggle('shut'); };
        h.onkeydown = function (e) { if (e.key === 'Enter') h.onclick(); };
      });
      if (out[0]) out[0] = el('div', { className: 'ahead' }, el('small', { textContent: 'ADVIK BHAIYA 2.0' }), el('b', { textContent: 'Admin Panel' }), el('span', { textContent: x.user.email }));
      return out;
    };

    window.saveContact = async function (text) {
      if (!x.user) { location.hash = '#me'; throw new Error('Pehle login karo'); }
      if (x.isAdmin) throw new Error('Admin account se message nahi bhej sakte');
      await send(x.user.uid, 'user', text);
      location.hash = '#chat';
    };
  };
})();

/* ADVIK-V2: student ke liye floating chat button */
(function () {
  var base = window.extendPages;
  window.extendPages = function (pages, x) {
    if (base) base(pages, x);
    var fab = x.el('a', { className: 'chatfab', href: '#chat', textContent: '💬 Live Support' });
    var uid = null, off = null;
    document.body.append(fab);
    function sync() {
      fab.hidden = x.isAdmin || /^#(chat|admin|item)/.test(location.hash);
      var now = x.user && !x.isAdmin ? x.user.uid : null;
      if (now === uid) return;
      if (off) off();
      off = null; uid = now; fab.classList.remove('new');
      if (now) off = x.F.onSnapshot(x.F.doc(x.db, 'chats', now), function (s) {
        fab.classList.toggle('new', !!(s.exists() && s.data().userUnread));
      }, function () {});
    }
    new MutationObserver(sync).observe(document.getElementById('app'), { childList: true });
    addEventListener('hashchange', sync);
    sync();
  };
})();
