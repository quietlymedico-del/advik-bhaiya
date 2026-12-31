const C = window.CONFIG;
const UPI_ID = 'gauravsingh.gkp@pingpay', PAYEE = 'GAURAV SINGH';
const app = document.getElementById('app');
let A, F, auth, db, user = null, isAdmin = false, ready = !!C.firebase.apiKey;

// helper: always use textContent so no HTML can be injected
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(Boolean)); return n;
}
const card = (...k) => el('div', { className: 'card' }, ...k);
const btn = (t, fn, cls = '') => el('button', { textContent: t, className: cls, onclick: () => Promise.resolve(fn()).catch(e => alert('Error: ' + (e.code || e.message))) });
const link = (t, url) => /^https:\/\//.test(url) ? el('a', { className: 'btn', textContent: t, href: url, target: '_blank', rel: 'noopener' }) : null;
const input = (ph, type = 'text') => el('input', { placeholder: ph, type, ariaLabel: ph });
const h2 = t => el('h2', { textContent: t });
const p = t => el('p', { textContent: t });
const wa = text => C.whatsapp ? link('Send on WhatsApp', 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text)) : null;

const list = async (...path) => (await F.getDocs(F.collection(db, ...path))).docs.map(d => ({ id: d.id, ...d.data() }));
const mine = async name => (await F.getDocs(F.query(F.collection(db, name), F.where('uid', '==', user.uid)))).docs.map(d => ({ id: d.id, ...d.data() }));

// student ki class: pehle profile, warna registration wali
const myClass = async () => {
  if (user) for (const col of ['users', 'students']) {
    try { const c = (await F.getDoc(F.doc(db, col, user.uid))).data()?.cls; if (c) return c; } catch (e) {}
  }
  return '';
};

const pages = {
  async home() {
    const cls = await myClass();
    if (window.homeView) return window.homeView(ready ? await list('notices') : [], ready ? await list('items') : [], C,
      { loggedIn: !!user, cls, free: user ? (await F.getDoc(F.doc(db, 'users', user.uid)).catch(() => null))?.data()?.freeBatches || [] : [], orders: user && !isAdmin ? await mine('orders') : [] });
    const out = [card(h2('Start your NEET preparation'), p('Video lectures, notes and tests'), el('a', { className: 'btn', textContent: 'View courses', href: '#courses' }))];
    if (ready) for (const n of await list('notices')) out.push(card(el('h3', { textContent: 'Notice' }), p(n.text)));
    out.push(card(el('h3', { textContent: 'Our Founder' }), p(C.founder || 'Details coming soon'), p(C.about)));
    out.push(card(el('a', { className: 'btn', textContent: 'Ask a doubt', href: '#doubt' })));
    return out;
  },
  courses: () => shop('course', 'Courses'),
  notes: () => shop('notes', 'Notes Store'),

  async item(id) {
    const snap = await F.getDoc(F.doc(db, 'items', id));
    if (!snap.exists()) return [p('Not found')];
    const it = snap.data();
    if (user && !isAdmin && !it.price && it.type === 'course') await F.setDoc(F.doc(db, 'users', user.uid), { freeBatches: F.arrayUnion(id) }, { merge: true }).catch(() => {});
    const out = [h2(it.title), card(p(it.desc || ''), el('b', { textContent: it.price ? '₹' + it.price : 'Free' }))];
    let order = null;
    if (user && !isAdmin) { const o = await F.getDoc(F.doc(db, 'orders', user.uid + '_' + id)); order = o.exists() ? o.data() : null; }
    if (isAdmin || !it.price || order?.status === 'approved') {
      if (it.type === 'test') return window.testView({ el, btn, input, F, db, isAdmin, render }, id, it.title, (await list('items', id, 'lessons')).sort((a, b) => a.at - b.at));
      const lessons = await list('items', id, 'lessons');
      if (!lessons.length) out.push(p('Content coming soon'));
      if (lessons.length) out.splice(0, out.length, window.classesView(id, lessons.sort((a, b) => a.at - b.at)));
    } else if (!user) {
      out.push(card(p('Please log in to buy'), el('a', { className: 'btn', textContent: 'Login', href: '#me' })));
    } else if (order) {
      out.push(card(p('Your payment is being verified. The content will unlock once approved.'), wa(`Payment: ${it.title}, UTR ${order.utr}, ${user.email}`)));
    } else if (!C.whatsapp) {
      out.push(card(p('Payments are currently closed. A contact number has not been added yet.')));
    } else {
      const utr = input('12-digit UTR number (after payment)', 'text');
      out.push(card(el('h3', { textContent: `Pay ₹${it.price}` }),
        el('img', { src: 'qr.png', alt: 'UPI QR, ' + PAYEE, style: 'width:100%;max-width:300px' }),
        p(`Money goes to ${PAYEE} (${UPI_ID})`),
        el('a', { className: 'btn', textContent: 'Pay with UPI app', href: `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE)}&am=${it.price}&cu=INR` }),
        utr,
        btn('I have paid', async () => {
          if (!/^\d{12}$/.test(utr.value.trim())) return alert('Enter the 12-digit UTR');
          await F.setDoc(F.doc(db, 'orders', user.uid + '_' + id), { uid: user.uid, email: user.email, itemId: id, title: it.title, price: it.price, utr: utr.value.trim(), status: 'pending' });
          render();
        })));
    }
    return out;
  },

  async test() {
    const qs = ready ? await list('questions') : [];
    const all = qs.length ? qs : [
      { q: 'Which is called the powerhouse of the cell?', options: ['Ribosome', 'Mitochondria', 'Golgi body'], answer: 1 },
      { q: 'What is the SI unit of force?', options: ['Newton', 'Joule', 'Watt'], answer: 0 },
      { q: 'What is the atomic number of carbon?', options: ['12', '8', '6'], answer: 2 }];
    let score = 0, done = 0;
    const total = el('b', { textContent: 'Correct +4, wrong -1' });
    return [h2('Practice Test'), ...all.map(q => {
      const bs = q.options.map((o, i) => el('button', { textContent: o, className: 'alt', style: 'display:block;width:100%', onclick: e => {
        bs.forEach(b => b.disabled = true); bs[q.answer].textContent += ' (correct)';
        if (i === q.answer) score += 4; else { score -= 1; e.target.textContent += ' (wrong)'; }
        total.textContent = `Score: ${score} (${++done}/${all.length})`;
      } }));
      return card(el('h3', { textContent: q.q }), ...bs);
    }), card(total)];
  },

  async doubt() {
    if (!user) return [card(p('Log in to ask a doubt'), el('a', { className: 'btn', textContent: 'Login', href: '#me' }))];
    const t = el('textarea', { placeholder: 'Write your doubt', ariaLabel: 'Doubt', rows: 4 });
    const old = await mine('doubts');
    return [h2('Doubt'), card(t, btn('Send', async () => {
      if (!t.value.trim()) return;
      await F.addDoc(F.collection(db, 'doubts'), { uid: user.uid, email: user.email, text: t.value.trim(), answer: '' }); render();
    })), ...old.map(d => card(el('h3', { textContent: d.text }), p(d.answer || 'Answer pending')))];
  },

  async me() {
    const theme = el('select', { ariaLabel: 'Theme' }, ...[['system', 'System default'], ['light', 'Light'], ['dark', 'Dark']].map(([value, textContent]) => el('option', { value, textContent })));
    theme.value = window.getTheme();
    theme.onchange = () => window.setTheme(theme.value);
    const themeCard = card(el('h3', { textContent: 'Theme' }), theme);
    if (user) {
      const orders = isAdmin ? [] : await mine('orders');
      return [h2('Account'), card(p((await F.getDoc(F.doc(db, 'users', user.uid))).data()?.name || user.displayName || user.email.split('@')[0]),
        isAdmin ? el('a', { className: 'btn', textContent: 'Admin panel', href: '#admin' }) : null,
        btn('Logout', () => A.signOut(auth), 'alt')),
        ...orders.map(o => card(el('h3', { textContent: o.title }), p(o.status === 'approved' ? 'Active' : 'Being verified'), el('a', { textContent: 'Open', href: '#item/' + o.itemId }))), themeCard];
    }
    const em = input('Email', 'email'), pw = input('Password (at least 6 characters)', 'password');
    return [h2('Login'), card(btn('Log in with Google', () => A.signInWithPopup(auth, new A.GoogleAuthProvider())), em, pw,
      btn('Log in', () => A.signInWithEmailAndPassword(auth, em.value, pw.value)),
      btn('Create account', () => A.createUserWithEmailAndPassword(auth, em.value, pw.value), 'alt'),
      btn('Forgot password', async () => { await A.sendPasswordResetEmail(auth, em.value); alert('Email sent'); }, 'alt')), themeCard];
  },

  async admin() {
    if (!isAdmin) return [p('Admin only')];
    const items = await list('items'), orders = await list('orders'), doubts = await list('doubts');
    const t = input('Name'), d = input('Details'), pr = input('Price (0 = free)', 'number');
    const type = el('select', { ariaLabel: 'Type' }, el('option', { value: 'course', textContent: 'Course' }), el('option', { value: 'notes', textContent: 'Notes' }), el('option', { value: 'test', textContent: 'Test Series' }));
    const sel = el('select', { ariaLabel: 'Course or notes' }, ...items.map(i => el('option', { value: i.id, textContent: i.title })));
    const lt = input('Lecture / PDF name'), lu = input('Link (https://...)', 'url');
    const dur = input('Duration (e.g. 1h 12m, optional)');
    const sub = input('Subject (empty = Resources)'), ch = input('Chapter or folder name'), kind = el('select', { ariaLabel: 'Content type' }, ...[['lecture', 'Lecture'], ['notes', 'Notes'], ['dpp', 'DPP'], ['material', 'Study Material'], ['book', 'Digital Book']].map(([value, textContent]) => el('option', { value, textContent })));
    sub.value = window.lastSub || ''; ch.value = window.lastCh || '';
    const q = input('Question'), o = [1, 2, 3, 4].map(n => input('Option ' + n)), ans = input('Correct option number (1-4)', 'number');
    const note = input('Write a notice');
    const add = async (col, data) => { await F.addDoc(F.collection(db, ...col), data); alert('Added'); render(); };
    return [h2('Admin panel'),
      card(el('h3', { textContent: 'Pending payments (verify in your bank before approving)' }),
        ...orders.filter(x => x.status === 'pending').map(x => el('div', {}, p(`${x.email}: ${x.title}, ₹${x.price}, UTR ${x.utr}`),
          btn('Approve', async () => { await F.updateDoc(F.doc(db, 'orders', x.id), { status: 'approved' }); render(); }),
          btn('Reject', async () => { await F.deleteDoc(F.doc(db, 'orders', x.id)); render(); }, 'alt')))),
      card(el('h3', { textContent: 'New course / notes' }), t, d, pr, type, btn('Add', () => {
        if (!t.value || pr.value === '' || +pr.value < 0) return alert('Enter a name and price');
        return add(['items'], { title: t.value, desc: d.value, price: +pr.value, type: type.value });
      })),
      card(el('h3', { textContent: 'Add video / PDF' }), sel, sub, ch, kind, lt, dur, lu, btn('Add', () => {
        if (!sel.value || !lt.value || !/^https:\/\//.test(lu.value)) return alert('Fill in all fields');
        return add(['items', sel.value, 'lessons'], { title: lt.value, url: lu.value, at: Date.now(), subject: (window.lastSub = sub.value.trim()), chapter: (window.lastCh = ch.value.trim()), kind: kind.value, duration: dur.value.trim() });
      })),
      card(el('h3', { textContent: 'Test question' }), q, ...o, ans, btn('Add', () => {
        const options = o.map(x => x.value).filter(Boolean), a = +ans.value - 1;
        if (!q.value || options.length < 2 || !(a >= 0 && a < options.length)) return alert('Fill this in correctly');
        return add(['questions'], { q: q.value, options, answer: a });
      })),
      card(el('h3', { textContent: 'Notice' }), note, btn('Send', () => note.value && add(['notices'], { text: note.value }))),
      card(el('h3', { textContent: 'Doubts' }), ...doubts.filter(x => !x.answer).map(x => {
        const r = input('Answer');
        return el('div', {}, p(x.email + ': ' + x.text), window.attachView(x), r, btn('Reply', async () => { await F.updateDoc(F.doc(db, 'doubts', x.id), { answer: r.value }); render(); }));
      })),
      card(el('h3', { textContent: 'Delete' }), ...items.map(i => el('div', {}, p(i.title), btn('Delete', async () => { if (confirm('Delete ' + i.title + '?')) { await F.deleteDoc(F.doc(db, 'items', i.id)); render(); } }, 'alt'))))];
  }
};

window.extendPages?.(pages, { el, card, p, h2, input, btn, C, list, mine, myClass, render, get user() { return user; }, get isAdmin() { return isAdmin; }, get db() { return db; }, get F() { return F; }, get A() { return A; }, get auth() { return auth; }, done() { registered = true; if (location.hash === '#home') render(); else location.hash = '#home'; }, logout: () => A.signOut(auth) });

async function shop(type, title) {
  if (!ready) return [h2(title), card(p('Setup pending'))];
  const items = (await list('items')).filter(i => i.type === type);
  return [h2(title), ...(items.length ? items.map(i => card(el('h3', { textContent: i.title }), p(i.price ? '₹' + i.price : 'Free'), el('a', { className: 'btn', textContent: 'View', href: '#item/' + i.id }))) : [p('Coming soon')])];
}

let turn = 0, authKnown = false, registered = false, opened = false;
async function render() {
  const mineTurn = ++turn;
  let [name, id] = location.hash.slice(1).split('/');
  if (name === 'admin') { location.href = './admin-v2/'; return; }
  if (!pages[name]) name = 'home';
  document.body.classList.toggle('locked', ready && (!user || !registered));
  if (ready && !authKnown) return app.replaceChildren(p('Loading...'));
  if (ready && !user) name = 'me';
  else if (ready && !registered) name = 'register';
  else if (name === 'register') name = 'home';
  // app khulte hi: jisne batch nahi khareeda wo seedha Batches page par
  if (ready && user && registered && !opened) {
    opened = true;
    if (name === 'home' && !isAdmin) {
      try {
        if (!(await mine('orders')).some(o => o.status === 'approved')) return location.replace('#courses');
      } catch (e) {}
      if (mineTurn !== turn) return;
    }
  }
  let out;
  if (!ready && ['item', 'doubt', 'me', 'admin'].includes(name)) out = [card(p('Setup pending: add Firebase details in config.js'))];
  else try { out = await pages[name](id); } catch (e) { out = [card(p('Could not load: ' + (e.code || e.message)))]; }
  if (mineTurn === turn) app.replaceChildren(...out.filter(Boolean));
}
addEventListener('hashchange', () => { scrollTo(0, 0); render(); });

if (ready) {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [core, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(base + 'firebase-' + n + '.js')));
  A = a; F = f;
  const fb = core.initializeApp(C.firebase); auth = A.getAuth(fb); db = F.getFirestore(fb);
  A.onAuthStateChanged(auth, async u => {
    if (!u) opened = false;
    user = u; isAdmin = false; authKnown = false; registered = false;
    if (u) try { isAdmin = (await F.getDoc(F.doc(db, 'admins', u.uid))).exists(); } catch (e) {}
    if (u) try { const s = await F.getDoc(F.doc(db, 'students', u.uid)); registered = isAdmin || !!s.data()?.registered; } catch (e) { registered = true; }
    if (u && registered) F.setDoc(F.doc(db, 'emails', u.email), { ok: true }).catch(() => {});
    authKnown = true;
    render();
  });
}
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
