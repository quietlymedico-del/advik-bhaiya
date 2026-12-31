const C = window.CONFIG;
const UPI_ID = 'gauravsingh.gkp@pingpay', PAYEE = 'GAURAV SINGH';
const app = document.getElementById('app');
let A, F, auth, db, user = null, isAdmin = false, ready = !!C.firebase.apiKey;

// chhota helper: text hamesha textContent se, taaki koi HTML inject na ho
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
const wa = text => C.whatsapp ? link('WhatsApp par bhejein', 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text)) : null;

const list = async (...path) => (await F.getDocs(F.collection(db, ...path))).docs.map(d => ({ id: d.id, ...d.data() }));
const mine = async name => (await F.getDocs(F.query(F.collection(db, name), F.where('uid', '==', user.uid)))).docs.map(d => ({ id: d.id, ...d.data() }));

const pages = {
  async home() {
    if (window.homeView) return window.homeView(ready ? await list('notices') : [], ready ? await list('items') : [], C);
    const out = [card(h2('NEET ki taiyari shuru karein'), p('Video lectures, notes aur tests'), el('a', { className: 'btn', textContent: 'Courses dekhein', href: '#courses' }))];
    if (ready) for (const n of await list('notices')) out.push(card(el('h3', { textContent: 'Notice' }), p(n.text)));
    out.push(card(el('h3', { textContent: 'Hamare Founder' }), p(C.founder || 'Jaankari jald'), p(C.about)));
    out.push(card(el('a', { className: 'btn', textContent: 'Doubt poochein', href: '#doubt' })));
    return out;
  },
  courses: () => shop('course', 'Courses'),
  notes: () => shop('notes', 'Notes Store'),

  async item(id) {
    const snap = await F.getDoc(F.doc(db, 'items', id));
    if (!snap.exists()) return [p('Nahi mila')];
    const it = snap.data();
    const out = [h2(it.title), card(p(it.desc || ''), el('b', { textContent: it.price ? '₹' + it.price : 'Free' }))];
    let order = null;
    if (user && !isAdmin) { const o = await F.getDoc(F.doc(db, 'orders', user.uid + '_' + id)); order = o.exists() ? o.data() : null; }
    if (isAdmin || !it.price || order?.status === 'approved') {
      const lessons = await list('items', id, 'lessons');
      if (!lessons.length) out.push(p('Content jald aayega'));
      for (const l of lessons.sort((a, b) => a.at - b.at)) out.push(card(el('h3', { textContent: l.title }), link('Kholein', l.url)));
    } else if (!user) {
      out.push(card(p('Khareedne ke liye pehle login karein'), el('a', { className: 'btn', textContent: 'Login', href: '#me' })));
    } else if (order) {
      out.push(card(p('Payment check ho raha hai. Approve hote hi content khulega.'), wa(`Payment: ${it.title}, UTR ${order.utr}, ${user.email}`)));
    } else if (!C.whatsapp) {
      out.push(card(p('Payment abhi band hai. Contact number jodna baaki hai.')));
    } else {
      const utr = input('Payment ke baad 12 digit UTR number', 'text');
      out.push(card(el('h3', { textContent: `₹${it.price} pay karein` }),
        el('img', { src: 'qr.png', alt: 'UPI QR, ' + PAYEE, style: 'width:100%;max-width:300px' }),
        p(`Paisa ${PAYEE} ko jayega (${UPI_ID})`),
        el('a', { className: 'btn', textContent: 'UPI app se pay', href: `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE)}&am=${it.price}&cu=INR` }),
        utr,
        btn('Payment bhej diya', async () => {
          if (!/^\d{12}$/.test(utr.value.trim())) return alert('12 digit UTR likhein');
          await F.setDoc(F.doc(db, 'orders', user.uid + '_' + id), { uid: user.uid, email: user.email, itemId: id, title: it.title, price: it.price, utr: utr.value.trim(), status: 'pending' });
          render();
        })));
    }
    return out;
  },

  async test() {
    const qs = ready ? await list('questions') : [];
    const all = qs.length ? qs : [
      { q: 'Cell ka powerhouse kise kehte hain?', options: ['Ribosome', 'Mitochondria', 'Golgi body'], answer: 1 },
      { q: 'Force ka SI unit kya hai?', options: ['Newton', 'Joule', 'Watt'], answer: 0 },
      { q: 'Carbon ka atomic number kya hai?', options: ['12', '8', '6'], answer: 2 }];
    let score = 0, done = 0;
    const total = el('b', { textContent: 'Sahi +4, galat -1' });
    return [h2('Practice Test'), ...all.map(q => {
      const bs = q.options.map((o, i) => el('button', { textContent: o, className: 'alt', style: 'display:block;width:100%', onclick: e => {
        bs.forEach(b => b.disabled = true); bs[q.answer].textContent += ' (sahi)';
        if (i === q.answer) score += 4; else { score -= 1; e.target.textContent += ' (galat)'; }
        total.textContent = `Score: ${score} (${++done}/${all.length})`;
      } }));
      return card(el('h3', { textContent: q.q }), ...bs);
    }), card(total)];
  },

  async doubt() {
    if (!user) return [card(p('Doubt poochne ke liye login karein'), el('a', { className: 'btn', textContent: 'Login', href: '#me' }))];
    const t = el('textarea', { placeholder: 'Apna doubt likhein', ariaLabel: 'Doubt', rows: 4 });
    const old = await mine('doubts');
    return [h2('Doubt'), card(t, btn('Bhejein', async () => {
      if (!t.value.trim()) return;
      await F.addDoc(F.collection(db, 'doubts'), { uid: user.uid, email: user.email, text: t.value.trim(), answer: '' }); render();
    })), ...old.map(d => card(el('h3', { textContent: d.text }), p(d.answer || 'Jawab baaki hai')))];
  },

  async me() {
    if (user) {
      const orders = isAdmin ? [] : await mine('orders');
      return [h2('Account'), card(p(user.email),
        isAdmin ? el('a', { className: 'btn', textContent: 'Admin panel', href: '#admin' }) : null,
        btn('Logout', () => A.signOut(auth), 'alt')),
        ...orders.map(o => card(el('h3', { textContent: o.title }), p(o.status === 'approved' ? 'Chalu hai' : 'Check ho raha hai'), el('a', { textContent: 'Kholein', href: '#item/' + o.itemId })))];
    }
    const em = input('Email', 'email'), pw = input('Password (kam se kam 6)', 'password');
    return [h2('Login'), card(btn('Google se login', () => A.signInWithPopup(auth, new A.GoogleAuthProvider())), em, pw,
      btn('Login', () => A.signInWithEmailAndPassword(auth, em.value, pw.value)),
      btn('Naya account', () => A.createUserWithEmailAndPassword(auth, em.value, pw.value), 'alt'),
      btn('Password bhool gaye', async () => { await A.sendPasswordResetEmail(auth, em.value); alert('Email bhej diya'); }, 'alt'))];
  },

  async admin() {
    if (!isAdmin) return [p('Sirf admin ke liye')];
    const items = await list('items'), orders = await list('orders'), doubts = await list('doubts');
    const t = input('Naam'), d = input('Details'), pr = input('Price (0 = free)', 'number');
    const type = el('select', { ariaLabel: 'Type' }, el('option', { value: 'course', textContent: 'Course' }), el('option', { value: 'notes', textContent: 'Notes' }));
    const sel = el('select', { ariaLabel: 'Course ya notes' }, ...items.map(i => el('option', { value: i.id, textContent: i.title })));
    const lt = input('Lecture / PDF ka naam'), lu = input('Link (https://...)', 'url');
    const q = input('Sawaal'), o = [1, 2, 3, 4].map(n => input('Option ' + n)), ans = input('Sahi option number (1-4)', 'number');
    const note = input('Notice likhein');
    const add = async (col, data) => { await F.addDoc(F.collection(db, ...col), data); alert('Jud gaya'); render(); };
    return [h2('Admin panel'),
      card(el('h3', { textContent: 'Pending payments (bank mein check karke approve karein)' }),
        ...orders.filter(x => x.status === 'pending').map(x => el('div', {}, p(`${x.email}: ${x.title}, ₹${x.price}, UTR ${x.utr}`),
          btn('Approve', async () => { await F.updateDoc(F.doc(db, 'orders', x.id), { status: 'approved' }); render(); }),
          btn('Reject', async () => { await F.deleteDoc(F.doc(db, 'orders', x.id)); render(); }, 'alt')))),
      card(el('h3', { textContent: 'Naya course / notes' }), t, d, pr, type, btn('Jodein', () => {
        if (!t.value || pr.value === '' || +pr.value < 0) return alert('Naam aur price bharein');
        return add(['items'], { title: t.value, desc: d.value, price: +pr.value, type: type.value });
      })),
      card(el('h3', { textContent: 'Video / PDF jodein' }), sel, lt, lu, btn('Jodein', () => {
        if (!sel.value || !lt.value || !/^https:\/\//.test(lu.value)) return alert('Sab bharein');
        return add(['items', sel.value, 'lessons'], { title: lt.value, url: lu.value, at: Date.now() });
      })),
      card(el('h3', { textContent: 'Test ka sawaal' }), q, ...o, ans, btn('Jodein', () => {
        const options = o.map(x => x.value).filter(Boolean), a = +ans.value - 1;
        if (!q.value || options.length < 2 || !(a >= 0 && a < options.length)) return alert('Sahi se bharein');
        return add(['questions'], { q: q.value, options, answer: a });
      })),
      card(el('h3', { textContent: 'Notice' }), note, btn('Bhejein', () => note.value && add(['notices'], { text: note.value }))),
      card(el('h3', { textContent: 'Doubts' }), ...doubts.filter(x => !x.answer).map(x => {
        const r = input('Jawab');
        return el('div', {}, p(x.email + ': ' + x.text), r, btn('Jawab dein', async () => { await F.updateDoc(F.doc(db, 'doubts', x.id), { answer: r.value }); render(); }));
      })),
      card(el('h3', { textContent: 'Delete' }), ...items.map(i => el('div', {}, p(i.title), btn('Hatayein', async () => { if (confirm(i.title + ' hatayein?')) { await F.deleteDoc(F.doc(db, 'items', i.id)); render(); } }, 'alt'))))];
  }
};

async function shop(type, title) {
  if (!ready) return [h2(title), card(p('Setup baaki hai'))];
  const items = (await list('items')).filter(i => i.type === type);
  return [h2(title), ...(items.length ? items.map(i => card(el('h3', { textContent: i.title }), p(i.price ? '₹' + i.price : 'Free'), el('a', { className: 'btn', textContent: 'Dekhein', href: '#item/' + i.id }))) : [p('Jald aa raha hai')])];
}

let turn = 0;
async function render() {
  const mineTurn = ++turn;
  let [name, id] = location.hash.slice(1).split('/');
  if (!pages[name]) name = 'home';
  let out;
  if (!ready && ['item', 'doubt', 'me', 'admin'].includes(name)) out = [card(p('Setup baaki hai: config.js mein Firebase details bharein'))];
  else try { out = await pages[name](id); } catch (e) { out = [card(p('Load nahi hua: ' + (e.code || e.message)))]; }
  if (mineTurn === turn) app.replaceChildren(...out.filter(Boolean));
}
addEventListener('hashchange', () => { scrollTo(0, 0); render(); });

if (ready) {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [core, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(base + 'firebase-' + n + '.js')));
  A = a; F = f;
  const fb = core.initializeApp(C.firebase); auth = A.getAuth(fb); db = F.getFirestore(fb);
  A.onAuthStateChanged(auth, async u => {
    user = u; isAdmin = false;
    if (u) try { isAdmin = (await F.getDoc(F.doc(db, 'admins', u.uid))).exists(); } catch (e) {}
    render();
  });
}
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
