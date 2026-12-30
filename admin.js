(function () {
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var COMPANY = 'Advik Bhaiya 2.2';
  var tab = 'Overview', find = '';
  var css = document.createElement('style');
  css.textContent = '.pro{font-family:Montserrat,system-ui,sans-serif}.phead{background:linear-gradient(135deg,#0B1E4B,#1B3A8A);color:#fff;border-radius:20px;padding:20px;border-bottom:4px solid #F5C451;margin-bottom:12px}.phead small{color:#F5C451;font-weight:800;letter-spacing:2px}.phead b{display:block;font-size:22px;margin-top:6px}' +
    '.tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 12px}.tabs button{flex:none;margin:0;border-radius:30px;background:#EEF0F6;color:#0B1E4B;padding:10px 16px;font-size:13px}.tabs button.on{background:#0B1E4B;color:#F5C451}' +
    '.stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.stats div{border:1px solid rgba(128,128,128,.25);border-radius:16px;padding:16px}.stats b{display:block;font-size:24px}.stats span{font-size:12px;opacity:.7}' +
    '.kv{font-size:13px;margin:4px 0;overflow-wrap:anywhere}.chk{display:inline-flex;gap:4px;align-items:center;margin:4px 8px 4px 0;font-size:13px}.chk input{display:inline;width:auto;margin:0}';
  document.head.append(css);

  function clean(s) { return String(s == null || s === '' ? '-' : s); }
  function day(ms) { return ms ? new Date(ms).toLocaleDateString('en-IN') : '-'; }
  function classLine(c) { return c.subject + ' · ' + c.teacher + ' · ' + c.days.map(function (d) { return DAYS[d]; }).join(', ') + ' · ' + c.from + ' to ' + c.to; }

  // weekly batch timetable -> entries for the home page schedule
  window.weekly = function (items) {
    var out = [];
    for (var n = 0; n < 7; n++) {
      var d = new Date(); d.setDate(d.getDate() + n);
      items.forEach(function (i) {
        (i.classes || []).forEach(function (c) {
          if (c.days.indexOf(d.getDay()) < 0) return;
          out.push({ text: d.getDate() + '-' + (d.getMonth() + 1) + '-' + d.getFullYear() + ' | ' + c.from + ' | ' + (c.subject + ' by ' + c.teacher + ' (' + i.title + ')').replace(/\|/g, '/') });
        });
      });
    }
    return out;
  };
  window.scheduleCards = function (x, it) {
    if (!it.classes || !it.classes.length) return [];
    return [x.el('div', { className: 'card' }, x.el('h3', { textContent: 'Teachers & class schedule' }),
      ...it.classes.map(function (c) { return x.el('p', { textContent: classLine(c) }); }))];
  };

  function image(src) {
    return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
  }
  function script(src) {
    return new Promise(function (res, rej) {
      if (window.jspdf) return res();
      var s = document.createElement('script'); s.src = src; s.onload = res;
      s.onerror = function () { rej(new Error('PDF library did not load')); };
      document.head.append(s);
    });
  }
  window.admissionPDF = async function (f, save) {
    await script('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    var c = document.createElement('canvas'); c.width = 1240; c.height = 1754;
    var g = c.getContext('2d');
    function text(t, x, y, size, color, weight, max) {
      g.font = (weight || 500) + ' ' + size + 'px Montserrat, system-ui, sans-serif'; g.fillStyle = color || '#14213D'; g.fillText(t, x, y, max || 1080);
    }
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1240, 1754);
    g.fillStyle = '#0B1E4B'; g.fillRect(0, 0, 1240, 250);
    g.fillStyle = '#F5C451'; g.fillRect(0, 250, 1240, 10);
    var logo = await image('icon-512.png'); if (logo) g.drawImage(logo, 70, 40, 170, 170);
    text(f.company || COMPANY, 280, 120, 58, '#fff', 800, 890);
    text('NEET Class 11 & 12', 280, 175, 30, '#F5C451', 600);
    text([f.address, f.phone].filter(Boolean).join('  |  '), 280, 215, 24, '#C9D3F0', 500, 890);
    text('ADMISSION FORM', 80, 350, 44, '#0B1E4B', 800);
    text('Form No: ' + f.number, 80, 405, 26, '#555'); text('Date: ' + day(f.date), 900, 405, 26, '#555');
    var y = 470;
    function head(t) { g.fillStyle = '#EEF0F6'; g.fillRect(80, y, 1080, 56); text(t, 100, y + 38, 26, '#0B1E4B', 800); y += 100; }
    function row(k, v) { text(k, 100, y, 27, '#666'); text(clean(v), 460, y, 29, '#14213D', 700, 690); g.fillStyle = '#ddd'; g.fillRect(100, y + 18, 1040, 1); y += 62; }
    head('STUDENT DETAILS'); row('Name', f.name); row('Mobile', f.mobile); row('Email / Login ID', f.email);
    y += 10; head('ENROLMENT DETAILS'); row('Batch', f.batch); row('Fee paid', 'Rs. ' + f.fee); row('Payment status', 'PAID'); row('UTR number', f.utr);
    if (f.schedule && f.schedule.length) {
      y += 10; head('CLASS SCHEDULE');
      f.schedule.slice(0, 6).forEach(function (s) { text(s, 100, y, 24, '#14213D', 500, 1040); y += 42; });
      if (f.schedule.length > 6) text('Full schedule is available in the app', 100, y, 22, '#666');
    }
    var sign = f.sign ? await image(f.sign) : null;
    if (sign) { var k = Math.min(300 / sign.width, 110 / sign.height); g.drawImage(sign, 1010 - sign.width * k / 2, 1590 - sign.height * k, sign.width * k, sign.height * k); }
    g.fillStyle = '#14213D'; g.fillRect(100, 1600, 300, 2); g.fillRect(860, 1600, 300, 2);
    text('Student signature', 130, 1640, 24, '#555'); text('Authorised signatory', 880, 1640, 24, '#555');
    g.fillStyle = '#0B1E4B'; g.fillRect(0, 1700, 1240, 54);
    text(f.company || COMPANY, 80, 1737, 24, '#fff', 700);
    var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    if (save !== false) pdf.save('Admission-' + f.number + '.pdf');
    return pdf;
  };

  window.accountView = async function (x) {
    var el = x.el, F = x.F, db = x.db, user = x.user, out = [];
    try {
      var snap = await F.getDoc(F.doc(db, 'students', user.uid)), s = snap.exists() ? snap.data() : {};
      var name = x.input('Full name'), mob = x.input('Mobile number (10 digits)', 'tel');
      name.value = s.name || user.displayName || ''; mob.value = s.mobile || '';
      out.push(el('div', { className: 'card pro' }, el('h3', { textContent: 'My profile' }), name, mob,
        el('p', { className: 'kv', textContent: 'Your name, mobile and email are saved for your admission record.' }),
        x.btn('Save profile', async function () {
          if (name.value.trim().length < 2 || !/^[6-9]\d{9}$/.test(mob.value.trim())) return alert('Enter your name and a valid 10-digit mobile number');
          await F.setDoc(F.doc(db, 'students', user.uid), { name: name.value.trim(), mobile: mob.value.trim(), email: user.email, at: s.at || Date.now() });
          alert('Saved');
        })));
      (await x.mine('forms')).forEach(function (f) {
        out.push(el('div', { className: 'card pro' }, el('h3', { textContent: 'Admission form: ' + f.batch }),
          x.btn('Download PDF', function () { return window.admissionPDF(f); })));
      });
    } catch (e) { out.push(el('div', { className: 'card', textContent: 'Profile is not available yet (' + (e.code || e.message) + ')' })); }
    return out;
  };

  window.adminView = async function (x) {
    var el = x.el, F = x.F, db = x.db;
    function card() { return el('div', { className: 'card pro' }, ...arguments); }
    function h(t) { return el('h3', { textContent: t }); }
    function kv(k, v) { return el('p', { className: 'kv' }, el('b', { textContent: k + ': ' }), clean(v)); }
    var missing = false;
    async function safe(n) { try { return await x.list(n); } catch (e) { missing = true; return []; } }
    var items = await x.list('items'), orders = await x.list('orders'), doubts = await x.list('doubts');
    var students = await safe('students'), forms = await safe('forms'), settings = await safe('settings');
    var cfg = settings.filter(function (s) { return s.id === 'admission'; })[0] || {};
    var byUid = {}; students.forEach(function (s) { byUid[s.id] = s; });
    var paid = orders.filter(function (o) { return o.status === 'approved'; });
    var pending = orders.filter(function (o) { return o.status !== 'approved'; });
    var courses = items.filter(function (i) { return i.type === 'course'; });

    async function makeForm(o) {
      var s = byUid[o.uid] || {}, it = items.filter(function (i) { return i.id === o.itemId; })[0] || {};
      var f = { uid: o.uid, number: 'AB' + new Date().getFullYear() + '-' + o.uid.slice(0, 5).toUpperCase() + '-' + o.itemId.slice(0, 4).toUpperCase(),
        name: s.name || '', mobile: s.mobile || '', email: o.email, batch: o.title, fee: o.price, utr: o.utr, date: o.approvedAt || Date.now(),
        schedule: (it.classes || []).map(classLine), sign: cfg.sign || '', company: cfg.company || COMPANY, address: cfg.address || '', phone: cfg.phone || '' };
      await F.setDoc(F.doc(db, 'forms', o.id), f);
      return f;
    }
    var body = el('div');
    var views = {
      Overview: function () {
        var stats = el('div', { className: 'stats' });
        [['Registered students', students.length], ['Paid enrolments', paid.length], ['Pending payments', pending.length], ['Fees collected', '₹' + paid.reduce(function (a, o) { return a + Number(o.price || 0); }, 0)]]
          .forEach(function (s) { stats.append(el('div', {}, el('b', { textContent: s[1] }), el('span', { textContent: s[0] }))); });
        return [stats, card(h('Students per batch'), ...items.map(function (i) { return kv(i.title, paid.filter(function (o) { return o.itemId === i.id; }).length + ' paid'); }))];
      },
      Payments: function () {
        return [card(h('Verify in your bank before approving')), ...pending.map(function (o) {
          var s = byUid[o.uid] || {};
          return card(h(o.title + ' · ₹' + o.price), kv('Name', s.name), kv('Mobile', s.mobile), kv('Email', o.email), kv('UTR', o.utr),
            x.btn('Approve', async function () {
              o.approvedAt = Date.now();
              await F.updateDoc(F.doc(db, 'orders', o.id), { status: 'approved', approvedAt: o.approvedAt });
              try { await makeForm(o); alert('Approved. Admission form created.'); } catch (e) { alert('Approved, but the form was not created. Publish the new Firestore rules.'); }
              x.render();
            }),
            x.btn('Reject', async function () { if (confirm('Reject this payment?')) { await F.deleteDoc(F.doc(db, 'orders', o.id)); x.render(); } }, 'alt'));
        })];
      },
      Students: function () {
        var people = {};
        students.forEach(function (s) { people[s.id] = { uid: s.id, name: s.name, mobile: s.mobile, email: s.email, at: s.at, orders: [] }; });
        orders.forEach(function (o) { (people[o.uid] = people[o.uid] || { uid: o.uid, email: o.email, orders: [] }).orders.push(o); });
        var all = Object.keys(people).map(function (k) { return people[k]; });
        var batch = el('select', { ariaLabel: 'Batch' }, el('option', { value: '', textContent: 'All students' }), ...items.map(function (i) { return el('option', { value: i.id, textContent: i.title }); }));
        var q = x.input('Search name, mobile or email'); q.value = find;
        var box = el('div'), shown = [];
        function draw() {
          find = q.value;
          var t = find.toLowerCase();
          shown = all.filter(function (p) {
            return (!batch.value || p.orders.some(function (o) { return o.itemId === batch.value && o.status === 'approved'; })) &&
              [p.name, p.mobile, p.email].join(' ').toLowerCase().indexOf(t) > -1;
          });
          box.replaceChildren(el('p', { textContent: shown.length + ' students' }), ...shown.map(function (p) {
            return card(h(p.name || p.email), kv('Mobile', p.mobile), kv('Email / Login ID', p.email), kv('User ID', p.uid), kv('Registered', day(p.at)),
              ...p.orders.map(function (o) {
                var f = forms.filter(function (f) { return f.id === o.id; })[0];
                return el('div', {}, kv('Batch access', o.title + ' · ₹' + o.price + ' · ' + (o.status === 'approved' ? 'PAID' : 'PENDING')),
                  o.status === 'approved' ? x.btn('Admission PDF', async function () { return window.admissionPDF(f || await makeForm(o)); }) : null,
                  o.status === 'approved' ? x.btn('Refresh form', async function () { await makeForm(o); alert('Form updated'); x.render(); }, 'alt') : null,
                  o.status === 'approved' ? x.btn('Remove access', async function () {
                    if (!confirm('Remove access to ' + o.title + '?')) return;
                    await F.deleteDoc(F.doc(db, 'orders', o.id)); if (f) await F.deleteDoc(F.doc(db, 'forms', o.id)); x.render();
                  }, 'alt') : null);
              }),
              x.btn('Send password reset email', async function () { await x.A.sendPasswordResetEmail(x.auth, p.email); alert('Reset email sent'); }, 'alt'));
          }));
        }
        batch.onchange = draw; q.oninput = draw; draw();
        return [card(batch, q, x.btn('Download list (Excel CSV)', function () {
          var rows = [['Name', 'Mobile', 'Email / Login ID', 'User ID', 'Paid batches']].concat(shown.map(function (p) {
            return [p.name, p.mobile, p.email, p.uid, p.orders.filter(function (o) { return o.status === 'approved'; }).map(function (o) { return o.title; }).join('; ')];
          }));
          var csv = rows.map(function (r) { return r.map(function (v) { v = String(v || ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
          var a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })), download: 'students.csv' }); a.click();
        })), box];
      },
      Batches: function () {
        var t = x.input('Batch / notes name'), d = x.input('Details'), pr = x.input('Price (0 = free)', 'number');
        var type = el('select', { ariaLabel: 'Type' }, el('option', { value: 'course', textContent: 'Batch (course)' }), el('option', { value: 'notes', textContent: 'Notes' }));
        var sel = el('select', { ariaLabel: 'Batch' }, ...courses.map(function (i) { return el('option', { value: i.id, textContent: i.title }); }));
        var teacher = x.input('Teacher name'), subject = x.input('Subject'), from = x.input('From', 'time'), to = x.input('To', 'time');
        var checks = DAYS.map(function (n, i) { var c = el('input', { type: 'checkbox', value: i }); return { box: c, label: el('label', { className: 'chk' }, c, n) }; });
        return [card(h('New batch / notes'), t, d, pr, type, x.btn('Add', async function () {
            if (!t.value.trim() || pr.value === '' || +pr.value < 0) return alert('Enter a name and price');
            await F.addDoc(F.collection(db, 'items'), { title: t.value.trim(), desc: d.value, price: +pr.value, type: type.value }); x.render();
          })),
          card(h('Add teacher & class timing'), sel, teacher, subject, el('div', {}, ...checks.map(function (c) { return c.label; })),
            el('p', { className: 'kv', textContent: 'Class starts at' }), from, el('p', { className: 'kv', textContent: 'Class ends at' }), to,
            x.btn('Add to schedule', async function () {
              var days = checks.filter(function (c) { return c.box.checked; }).map(function (c) { return +c.box.value; });
              if (!sel.value || !teacher.value.trim() || !subject.value.trim() || !days.length || !from.value || !to.value || to.value <= from.value) return alert('Fill in all fields. End time must be after start time.');
              var it = courses.filter(function (i) { return i.id === sel.value; })[0];
              await F.updateDoc(F.doc(db, 'items', it.id), { classes: (it.classes || []).concat({ teacher: teacher.value.trim(), subject: subject.value.trim(), days: days, from: from.value, to: to.value }) });
              x.render();
            })),
          ...items.map(function (i) {
            return card(h(i.title), kv('Price', i.price ? '₹' + i.price : 'Free'), kv('Paid students', paid.filter(function (o) { return o.itemId === i.id; }).length),
              ...(i.classes || []).map(function (c, n) {
                return el('div', {}, el('p', { className: 'kv', textContent: classLine(c) }), x.btn('Remove class', async function () {
                  await F.updateDoc(F.doc(db, 'items', i.id), { classes: i.classes.filter(function (_, k) { return k !== n; }) }); x.render();
                }, 'alt'));
              }),
              x.btn('Delete batch', async function () {
                if (paid.some(function (o) { return o.itemId === i.id; })) return alert('This batch has paid students. Remove their access first.');
                if (confirm('Delete ' + i.title + '?')) { await F.deleteDoc(F.doc(db, 'items', i.id)); x.render(); }
              }, 'alt'));
          })];
      },
      Content: function () {
        var sel = el('select', { ariaLabel: 'Batch or notes' }, ...items.map(function (i) { return el('option', { value: i.id, textContent: i.title }); }));
        var lt = x.input('Lecture / PDF name'), lu = x.input('Link (https://...)', 'url');
        var q = x.input('Question'), o = [1, 2, 3, 4].map(function (n) { return x.input('Option ' + n); }), ans = x.input('Correct option number (1-4)', 'number');
        var note = x.input('Write a notice');
        async function add(col, data) { await F.addDoc(F.collection(db, ...col), data); alert('Added'); x.render(); }
        return [card(h('Add video / PDF'), sel, lt, lu, x.btn('Add', function () {
            if (!sel.value || !lt.value || !/^https:\/\//.test(lu.value)) return alert('Fill in all fields');
            return add(['items', sel.value, 'lessons'], { title: lt.value, url: lu.value, at: Date.now() });
          })),
          card(h('Test question'), q, ...o, ans, x.btn('Add', function () {
            var options = o.map(function (i) { return i.value; }).filter(Boolean), a = +ans.value - 1;
            if (!q.value || options.length < 2 || !(a >= 0 && a < options.length)) return alert('Fill this in correctly');
            return add(['questions'], { q: q.value, options: options, answer: a });
          })),
          card(h('Notice'), note, x.btn('Send', function () { return note.value && add(['notices'], { text: note.value }); })),
          card(h('Doubts'), ...doubts.filter(function (d) { return !d.answer; }).map(function (d) {
            var r = x.input('Answer');
            return el('div', {}, el('p', { textContent: d.email + ': ' + d.text }), r, x.btn('Reply', async function () { await F.updateDoc(F.doc(db, 'doubts', d.id), { answer: r.value }); x.render(); }));
          }))];
      },
      Settings: function () {
        var company = x.input('Company name'), address = x.input('Address'), phone = x.input('Contact number');
        company.value = cfg.company || COMPANY; address.value = cfg.address || ''; phone.value = cfg.phone || '';
        var file = el('input', { type: 'file', accept: 'image/*', ariaLabel: 'Signature image' }), sign = cfg.sign || '';
        var view = el('img', { alt: 'Signature', src: sign, hidden: !sign, style: 'max-width:240px;background:#fff;padding:8px;border-radius:8px' });
        file.onchange = async function () {
          if (!file.files[0]) return;
          var url = URL.createObjectURL(file.files[0]), img = await image(url);
          if (!img) return alert('This image could not be read');
          var c = document.createElement('canvas'), k = Math.min(1, 500 / img.width, 250 / img.height);
          c.width = img.width * k; c.height = img.height * k;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          sign = c.toDataURL('image/png'); view.src = sign; view.hidden = false; URL.revokeObjectURL(url);
        };
        return [card(h('Admission form settings'), company, address, phone, el('p', { className: 'kv', textContent: 'Authorised signature (upload an image)' }), file, view,
          x.btn('Save settings', async function () {
            await F.setDoc(F.doc(db, 'settings', 'admission'), { company: company.value.trim() || COMPANY, address: address.value.trim(), phone: phone.value.trim(), sign: sign });
            alert('Saved'); x.render();
          }),
          x.btn('Preview sample form', function () {
            return window.admissionPDF({ number: 'SAMPLE', date: Date.now(), name: 'Sample Student', mobile: '9999999999', email: 'student@example.com', batch: 'Sample Batch', fee: 0, utr: '000000000000', sign: sign, company: company.value, address: address.value, phone: phone.value });
          }, 'alt'))];
      }
    };
    var tabs = el('div', { className: 'tabs' });
    function show(n) {
      tab = n;
      Array.from(tabs.children).forEach(function (b) { b.className = b.textContent === n ? 'on' : ''; });
      body.replaceChildren(...views[n]().filter(Boolean));
    }
    Object.keys(views).forEach(function (n) { tabs.append(el('button', { textContent: n, onclick: function () { show(n); } })); });
    show(tab);
    return [el('div', { className: 'phead pro' }, el('small', { textContent: 'ADMIN PANEL' }), el('b', { textContent: cfg.company || COMPANY })),
      missing ? el('div', { className: 'card', textContent: 'Publish the new Firestore rules in Firebase Console. Student details and forms will not work until then.' }) : null, tabs, body];
  };
})();
