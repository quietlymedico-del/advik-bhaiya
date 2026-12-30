/* Premium login page + daily motivation */
(function () {
  // Nayi line jodni ho to is list me add karo
  var QUOTES = [
    'Aaj ka ek chapter, kal ki white coat.', 'Thoda padho, par roz padho.', 'NCERT ki har line ek mauka hai.',
    'Galti mock test me ho, exam me nahi.', 'Thakna theek hai, rukna nahi.', 'Kal se nahi, abhi se.',
    'Tumhara competition kal wale tum se hai.', 'Revision hi yaad ko pakka karta hai.', 'Mushkil topic pehle, darr baad me khatam.',
    'Ek doubt aaj clear, ek darr kam.', 'Mehnat shor nahi karti, result karta hai.', 'Neend poori lo, dimaag bhi padhta hai.',
    'Kam score ek signal hai, faisla nahi.', 'Phone door, sapna paas.', 'Diagram banao, Biology yaad rahegi.',
    'Formula ratto mat, samjho.', 'Har sawaal tumhe thoda aur tez banata hai.', 'Dheere chalo, par lagataar.',
    'Aaj ka target chhota rakho aur pura karo.', 'Jo kal mushkil tha, aaj practice hai.', 'Apne upar bharosa bhi syllabus me hai.',
    'Break lo, phir wapas aao.', 'Previous year questions tumhare dost hain.', 'Tulna kam, taiyari zyada.',
    'Ek ghanta poore dhyan se bahut hota hai.', 'Sapna bada hai to aadat pakki rakho.', 'Galtiyon ki copy banao, wahi asli notes hain.',
    'Shuru karna hi sabse bada step hai.', 'Aaj ki padhai aaj hi.', 'Tum yahan tak aaye ho, aage bhi jaoge.'];

  // [aasman upar, aasman neeche, pahaad, suraj]
  var SKIES = [['#0B1E4B', '#C2410C', '#08122E', '#F5C451'], ['#132F73', '#7FB2E5', '#0B1E4B', '#FFE29A'],
    ['#2B1B5A', '#D9668B', '#160F33', '#FFD1A1'], ['#062F35', '#3FA58B', '#041C20', '#F5E6A1'], ['#050B1F', '#24479B', '#02050F', '#E8EEFF']];

  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }

  function scene(n) {
    var c = SKIES[n % SKIES.length], sx = 70 + (n * 47) % 220;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect width="360" height="200" fill="url(#g)"/><circle cx="' + sx + '" cy="78" r="30" fill="' + c[3] + '"/>' +
      '<path d="M0 160L80 100L140 148L235 70L360 165V200H0Z" fill="' + c[2] + '" opacity=".75"/>' +
      '<path d="M0 185L110 138L200 182L290 135L360 170V200H0Z" fill="' + c[2] + '"/>' +
      '<path d="M235 70V48L255 55L235 62" stroke="#fff" stroke-width="2" fill="#F5C451"/></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  var ERRORS = {
    'auth/invalid-credential': 'Email ya password galat hai.', 'auth/wrong-password': 'Password galat hai.',
    'auth/user-not-found': 'Is email se account nahi mila. Naya account banao.', 'auth/invalid-email': 'Email sahi se likho.',
    'auth/email-already-in-use': 'Is email se account pehle se hai. Log in karo.', 'auth/weak-password': 'Password kam se kam 6 characters ka rakho.',
    'auth/too-many-requests': 'Bahut baar try hua. Thodi der baad koshish karo.', 'auth/network-request-failed': 'Internet check karo.',
    'auth/popup-blocked': 'Google window block ho gayi. Chrome me app kholkar try karo.'
  };

  var base = window.extendPages;
  window.extendPages = function (pages, x) {
    if (base) base(pages, x);
    var el = x.el, account = pages.me, shown = today();

    function motivation() {
      var n = today(); shown = n;
      var list = window.IDEALS || [], who = list.length ? list[n % list.length] : null;
      return el('figure', { className: 'lg-day' },
        who ? el('div', { className: 'lg-ideal' }, el('img', { src: who.src, alt: who.name }),
          el('div', {}, el('small', { textContent: 'Aaj ki prerna' }), el('strong', { textContent: who.name })))
          : el('img', { className: 'lg-scene', src: scene(n), alt: '' }),
        el('figcaption', {}, el('small', { textContent: 'Aaj ki motivation, ' + new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) }),
          el('b', { textContent: QUOTES[n % QUOTES.length] })));
    }

    function themeCard() {
      var s = el('select', { ariaLabel: 'Theme' }, ...[['system', 'System default'], ['light', 'Light'], ['dark', 'Dark']].map(function (o) { return el('option', { value: o[0], textContent: o[1] }); }));
      s.value = window.getTheme(); s.onchange = function () { window.setTheme(s.value); };
      return x.card(el('h3', { textContent: 'Theme' }), s);
    }

    function input(ph, type, val) { return el('input', { type: type, placeholder: ph, ariaLabel: ph, value: val || '', required: true }); }
    function pick(ph, list, val) {
      var s = el('select', { ariaLabel: ph, required: true }, el('option', { value: '', textContent: ph }), ...list.map(function (o) { return el('option', { value: o, textContent: o }); }));
      s.value = val || ''; return s;
    }
    function details(v) {
      var name = input('Poora naam', 'text', v.name), phone = input('10 digit mobile number', 'tel', v.phone);
      var cls = pick('Class chuno', ['6', '7', '8', '9', '10', '11', '12', 'Dropper'], v.cls), medium = pick('Medium chuno', ['Hindi', 'English'], v.medium);
      var board = pick('Board chuno', ['CBSE', 'ICSE / ISC', 'UP Board', 'Bihar Board', 'MP Board', 'Rajasthan Board', 'Jharkhand Board', 'Maharashtra Board', 'West Bengal Board', 'NIOS', 'Other State Board'], v.board);
      var place = window.placeFields(v);
      cls.options[cls.options.length - 1].textContent = 'NEET Dropper';
      cls.onchange = function () { var drop = cls.value === 'Dropper'; board.style.display = drop ? 'none' : ''; board.required = !drop; };
      cls.onchange();
      return { nodes: [name, phone, cls, board, medium, place.state, place.city], read: function () {
        var d = { name: name.value.trim(), phone: phone.value.replace(/\D/g, '').slice(-10), cls: cls.value, board: cls.value === 'Dropper' ? '' : board.value, medium: medium.value, state: place.state.value, city: place.city.value.trim() };
        return d.name && /^[6-9]\d{9}$/.test(d.phone) && d.state && d.city ? d : null;
      } };
    }
    async function save(d) {
      var uid = x.user.uid, mail = x.user.email;
      await x.F.setDoc(x.F.doc(x.db, 'users', uid), d, { merge: true });
      await x.F.setDoc(x.F.doc(x.db, 'students', uid), Object.assign({ email: mail, registered: true, at: Date.now() }, d), { merge: true });
      await x.F.setDoc(x.F.doc(x.db, 'emails', mail), { ok: true }).catch(function () {});
    }
    var BAD = 'Naam, sahi mobile number, class, state aur city bharo.';

    function authForm() {
      var form = el('form', { className: 'lg-form' }), msg = el('p', { className: 'lg-msg', role: 'status' }), mail = '';
      var email = input('Email', 'email'); email.autocomplete = 'email';
      async function run(job) {
        var bs = form.querySelectorAll('button');
        msg.textContent = 'Ruko...'; bs.forEach(function (b) { b.disabled = true; });
        try { msg.textContent = (await job()) || ''; }
        catch (e) { msg.textContent = e.code === 'auth/popup-closed-by-user' ? '' : ERRORS[e.code] || 'Error: ' + (e.code || e.message); }
        bs.forEach(function (b) { b.disabled = false; });
      }
      var main = function (text) { return el('button', { type: 'submit', className: 'lg-main', textContent: text }); };
      var link = function (text, fn) { return el('button', { type: 'button', className: 'lg-link', textContent: text, onclick: fn }); };
      function show(nodes, submit) {
        msg.textContent = '';
        form.replaceChildren(...nodes, msg);
        form.onsubmit = function (e) { e.preventDefault(); run(submit); };
      }
      function askEmail() {
        show([el('button', { type: 'button', className: 'lg-google', textContent: 'Continue with Google', onclick: function () { run(async function () { await x.A.signInWithPopup(x.auth, new x.A.GoogleAuthProvider()); }); } }),
          el('div', { className: 'lg-or', textContent: 'ya email se' }), email, main('Continue')], async function () {
          mail = email.value.trim().toLowerCase();
          var known = false;
          try { known = (await x.F.getDoc(x.F.doc(x.db, 'emails', mail))).exists(); } catch (e) {}
          if (known) askPassword(); else askDetails();
        });
      }
      function askPassword(note) {
        var pass = input('Password', 'password'); pass.autocomplete = 'current-password';
        show([el('p', { textContent: mail }), pass,
          link('Forgot password?', function () { run(async function () { await x.A.sendPasswordResetEmail(x.auth, mail); return 'Reset link email par bhej diya. Spam bhi check karo.'; }); }),
          main('Log in'), link('Email badlo', askEmail)],
          async function () { await x.A.signInWithEmailAndPassword(x.auth, mail, pass.value); });
        if (note) msg.textContent = note;
      }
      function askDetails() {
        var f = details({}), pass = input('Naya password banao (kam se kam 6)', 'password');
        pass.minLength = 6; pass.autocomplete = 'new-password';
        show([el('p', { textContent: 'Naya registration: ' + mail })].concat(f.nodes, [pass, main('Register karo'),
          link('Pehle se account hai? Password se login karo', function () { askPassword(); }), link('Email badlo', askEmail)]),
          async function () {
            var d = f.read();
            if (!d) return BAD;
            window.pendingReg = { email: mail, data: d };
            try { await x.A.createUserWithEmailAndPassword(x.auth, mail, pass.value); }
            catch (e) {
              window.pendingReg = null;
              if (e.code !== 'auth/email-already-in-use') throw e;
              askPassword('Ye email pehle se registered hai. Password daalo.');
              return msg.textContent;
            }
          });
      }
      askEmail();
      return form;
    }

    pages.me = async function () {
      if (x.user) { var out = await account.call(pages); out.splice(1, 0, motivation()); return out; }
      return [el('div', { className: 'lg-top' }, el('img', { src: 'icon-192.png', alt: 'Advik Bhaiya logo' }), el('b', { textContent: 'Advik Bhaiya 2.0' })),
        el('div', { className: 'lg-head' }, el('h2', { textContent: 'Login ya register karo' }), el('p', { textContent: 'NEET ki taiyari ke lectures, notes aur tests' })),
        authForm(), motivation(), themeCard()];
    };

    // Google se aaye naye student, ya save adhoora reh gaya ho
    pages.register = async function () {
      var p = window.pendingReg;
      if (p && p.email === x.user.email.toLowerCase()) {
        try { await save(p.data); window.pendingReg = null; x.done(); return [x.p('Ho raha hai...')]; } catch (e) {}
      }
      var snap = await x.F.getDoc(x.F.doc(x.db, 'users', x.user.uid)), v = p ? p.data : snap.exists() ? snap.data() : {};
      var f = details(Object.assign({ name: x.user.displayName }, v)), msg = el('p', { className: 'lg-msg', role: 'status' });
      var go = el('button', { type: 'submit', className: 'lg-main', textContent: 'Register karo' });
      var form = el('form', { className: 'lg-form', onsubmit: async function (e) {
        e.preventDefault();
        var d = f.read();
        if (!d) { msg.textContent = BAD; return; }
        go.disabled = true;
        try { await save(d); window.pendingReg = null; x.done(); }
        catch (err) { msg.textContent = 'Save nahi hua: ' + (err.code || err.message); go.disabled = false; }
      } }, ...f.nodes, go, msg, el('button', { type: 'button', className: 'lg-link', textContent: 'Logout', onclick: function () { x.logout(); } }));
      return [el('div', { className: 'lg-brand' }, el('img', { src: 'icon-512.png', alt: 'Advik Bhaiya logo' }),
        el('h2', { textContent: 'Apni details bharo' }), el('p', { textContent: x.user.email })), form];
    };

    // Raat 12 baje ke baad app dobara khole to nayi motivation
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && (location.hash === '#me' || !x.user) && today() !== shown && !document.querySelector('.lg-form input:focus')) x.render();
    });
  };
})();

/* ADVIK-EYE: email aur password par Show / Hide */
(function () {
  function add() {
    document.querySelectorAll('.lg-form input[type=password], .lg-form input[type=email], .lg-form input[data-eye]').forEach(function (i) {
      if (i.parentNode.classList.contains('lg-pass')) return;
      var isMail = i.type === 'email', box = document.createElement('div'), b = document.createElement('button');
      i.dataset.eye = '1';
      var hidden = function () { return isMail ? i.style.webkitTextSecurity === 'disc' : i.type === 'password'; };
      var label = function () { b.textContent = hidden() ? 'Show' : 'Hide'; };
      box.className = 'lg-pass'; b.type = 'button'; b.className = 'lg-eye'; label();
      b.onclick = function () {
        if (isMail) i.style.webkitTextSecurity = hidden() ? '' : 'disc';
        else i.type = hidden() ? 'text' : 'password';
        label();
      };
      i.replaceWith(box); box.append(i, b);
    });
  }
  new MutationObserver(add).observe(document.getElementById('app'), { childList: true, subtree: true });
  add();
})();
