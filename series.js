(function () {
  var css = document.createElement('style');
  css.textContent = '.ts{background:linear-gradient(150deg,#C2410C,#EA580C);color:#fff;border:1px solid #FFE3C2;border-radius:20px;padding:20px;margin-bottom:14px;box-shadow:0 10px 24px rgba(194,65,12,.25)}' +
    '.ts small{color:#FFE3C2;font-weight:800;letter-spacing:2px}.ts h3{font-size:20px;margin:10px 0 6px;color:#fff}.ts p{margin:0 0 14px;color:#EFD9CA;font-size:14px}' +
    '.ts div{display:flex;justify-content:space-between;align-items:center}.ts b{font-size:22px}' +
    '.ts a{background:linear-gradient(135deg,#FFF1E0,#FFE3C2 45%,#FF8A1F);color:#C2410C;border-radius:30px;padding:12px 26px;font-weight:800;text-decoration:none}';
  document.head.append(css);

  window.seriesView = function (x, body) {
    var el = x.el, box = el('div');
    body.append(box);
    (async function () {
      var series = (await x.list('items')).filter(function (i) { return i.type === 'test'; }), own = {};
      if (x.user && !x.isAdmin) (await x.mine('orders')).forEach(function (o) { if (o.status === 'approved') own[o.itemId] = true; });
      series.forEach(function (i) {
        var open = x.isAdmin || own[i.id] || !i.price;
        box.append(el('div', { className: 'ts' },
          el('small', { textContent: '★ PREMIUM TEST SERIES' }),
          el('h3', { textContent: i.title }),
          el('p', { textContent: i.desc || '' }),
          el('div', {}, el('b', { textContent: i.price ? '₹' + i.price : 'Free' }),
            el('a', { textContent: open ? 'Open' : 'Buy Now', href: '#item/' + i.id }))));
      });
      if (!series.length && x.isAdmin) box.append(el('button', { textContent: 'Add first test series (₹199)', onclick: async function () {
        this.disabled = true;
        await x.F.addDoc(x.F.collection(x.db, 'items'), { title: 'NEET Test Series', desc: 'Test papers for NEET preparation', price: 199, type: 'test' });
        location.reload();
      } }));
      else if (!series.length) box.append(el('p', { textContent: 'Test series coming soon' }));
      box.append(el('a', { className: 'btn', textContent: 'Free practice test', href: '#test' }));
    })().catch(function (e) { box.append(el('p', { textContent: 'Could not load: ' + (e.code || e.message) })); });
  };
})();

(function () {
  var css = document.createElement('style');
  css.textContent = '.tc{border:1px solid rgba(128,128,128,.3);border-radius:18px;padding:16px;margin-bottom:12px}.tc h3{margin:0 0 4px}.tc .meta{font-size:13px;opacity:.7;margin:0 0 8px}' +
    '.tclock{position:sticky;top:56px;z-index:4;background:#C2410C;color:#FFE3C2;border-radius:14px;padding:12px;text-align:center;font-weight:800;font-size:22px;margin-bottom:12px}' +
    '.opt{display:flex;gap:10px;align-items:center;border:1px solid rgba(128,128,128,.3);border-radius:12px;padding:12px;margin:8px 0}.opt input{width:auto;display:inline;margin:0}.opt.ok{border-color:#15803D;background:rgba(21,128,61,.12)}.opt.no{border-color:#B91C1C;background:rgba(185,28,28,.12)}' +
    '.tform textarea{min-height:160px}';
  document.head.append(css);

  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function parse(text) {
    return text.split('\n').filter(function (l) { return l.trim(); }).map(function (l, n) {
      var a = l.split('|').map(function (s) { return s.trim(); });
      var right = Number(a[a.length - 1]), options = a.slice(1, -1).filter(Boolean);
      if (!a[0] || options.length < 2 || !(Number.isInteger(right) && right >= 1 && right <= options.length)) throw new Error('Check question line ' + (n + 1));
      return { q: a[0], options: options, answer: right - 1 };
    });
  }

  window.testView = async function (x, id, title, list) {
    var el = x.el, root = el('div');
    var tests = list.filter(function (t) { return t.kind === 'test'; }), others = list.filter(function (t) { return t.kind !== 'test'; });
    function show() { root.replaceChildren.apply(root, arguments); window.scrollTo(0, 0); }
    function link(t, url) { return /^https:\/\//.test(url || '') ? el('a', { className: 'btn', textContent: t, href: url, target: '_blank', rel: 'noopener' }) : null; }
    function box() { return el('div', { className: 'tc' }, ...Array.from(arguments).filter(Boolean)); }

    function home() {
      var cards = tests.map(function (t) {
        var n = (t.questions || []).length;
        return box(el('h3', { textContent: t.title }), el('p', { className: 'meta', textContent: n + ' questions · ' + t.minutes + ' minutes' }),
          link('📄 Test PDF', t.url),
          n ? x.btn(store('test:' + id + ':' + t.id) ? 'Resume test' : 'Start test', function () { store('test:' + id + ':' + t.id) ? run(t) : rules(t); }) : null,
          x.isAdmin ? x.btn('Delete test', async function () {
            if (!confirm('Delete ' + t.title + '?')) return;
            await x.F.deleteDoc(x.F.doc(x.db, 'items', id, 'lessons', t.id)); x.render();
          }, 'alt') : null);
      });
      others.forEach(function (o) { cards.push(box(el('h3', { textContent: o.title }), link('Open', o.url))); });
      if (!cards.length) cards.push(box(el('p', { textContent: 'Tests coming soon' })));
      if (x.isAdmin) cards.push(form());
      show(el('h2', { textContent: title }), ...cards);
    }

    function form() {
      var name = x.input('Test name'), pdf = x.input('Test PDF link (https://...)', 'url');
      var time = el('select', { ariaLabel: 'Timer' }, ...[10, 15, 20, 30, 45, 60, 90, 120, 180, 200].map(function (m) { return el('option', { value: m, textContent: m + ' minutes' }); }));
      time.value = '60';
      var qs = el('textarea', { placeholder: 'One question per line:\nQuestion | option 1 | option 2 | option 3 | option 4 | correct number\n\nSI unit of force? | Joule | Newton | Watt | Pascal | 2' });
      var f = box(el('h3', { textContent: 'Add a test (admin)' }), name, el('p', { className: 'meta', textContent: 'Timer' }), time, pdf, qs,
        x.btn('Save test', async function () {
          var questions;
          try { questions = parse(qs.value); } catch (e) { return alert(e.message); }
          if (!name.value.trim() || (pdf.value && !/^https:\/\//.test(pdf.value)) || (!pdf.value && !questions.length)) return alert('Enter a test name and a PDF link or questions');
          await x.F.addDoc(x.F.collection(x.db, 'items', id, 'lessons'), { kind: 'test', title: name.value.trim(), url: pdf.value.trim(), minutes: Number(time.value), questions: questions, at: Date.now() });
          x.render();
        }));
      f.classList.add('tform');
      return f;
    }

    function rules(t) {
      var agree = el('input', { type: 'checkbox' });
      var lines = ['Total questions: ' + t.questions.length, 'Time: ' + t.minutes + ' minutes', 'Correct answer: +4, wrong answer: -1, skipped: 0',
        'The timer keeps running even if you close the app.', 'The test submits automatically when time is over.'];
      show(box(el('h3', { textContent: 'Test rules: ' + t.title }), el('ul', {}, ...lines.map(function (s) { return el('li', { textContent: s }); })),
        el('label', { className: 'opt' }, agree, 'I have read the rules'),
        x.btn('Begin test', function () {
          if (!agree.checked) return alert('Please accept the rules first');
          store('test:' + id + ':' + t.id, { end: Date.now() + t.minutes * 60000, ans: {} });
          run(t);
        }), x.btn('Back', home, 'alt')));
    }

    function run(t) {
      var key = 'test:' + id + ':' + t.id, s = store(key) || { end: Date.now() + t.minutes * 60000, ans: {} };
      var clock = el('div', { className: 'tclock' }), done = false, timer;
      function submit() {
        if (done) return;
        done = true; clearInterval(timer); store(key, null); result(t, s.ans);
      }
      function tick() {
        var left = Math.max(0, Math.ceil((s.end - Date.now()) / 1000));
        clock.textContent = '⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
        if (!left) submit();
        else if (timer && !clock.isConnected) clearInterval(timer);
      }
      var qs = t.questions.map(function (q, i) {
        return box(el('h3', { textContent: (i + 1) + '. ' + q.q }), ...q.options.map(function (o, k) {
          var r = el('input', { type: 'radio', name: 'q' + i, checked: s.ans[i] === k });
          r.onclick = function () {
            if (s.ans[i] === k) { delete s.ans[i]; r.checked = false; } else s.ans[i] = k;
            store(key, s);
          };
          return el('label', { className: 'opt' }, r, o);
        }));
      });
      show(clock, ...qs, x.btn('Submit test', function () { if (confirm('Submit the test?')) submit(); }));
      tick();
      if (!done) timer = setInterval(tick, 1000);
    }

    function result(t, ans) {
      var right = 0, wrong = 0;
      t.questions.forEach(function (q, i) { if (ans[i] === q.answer) right++; else if (ans[i] !== undefined) wrong++; });
      show(box(el('h3', { textContent: 'Score: ' + (right * 4 - wrong) + ' / ' + t.questions.length * 4 }),
          el('p', { textContent: 'Correct ' + right + ' · Wrong ' + wrong + ' · Skipped ' + (t.questions.length - right - wrong) }), x.btn('Back to tests', home)),
        ...t.questions.map(function (q, i) {
          return box(el('h3', { textContent: (i + 1) + '. ' + q.q }), ...q.options.map(function (o, k) {
            return el('div', { className: 'opt' + (k === q.answer ? ' ok' : ans[i] === k ? ' no' : ''), textContent: o });
          }));
        }));
    }

    home();
    return [root];
  };
})();
