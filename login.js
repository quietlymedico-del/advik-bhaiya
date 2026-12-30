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

    pages.me = async function () {
      if (x.user) { var out = await account.call(pages); out.splice(1, 0, motivation()); return out; }

      var email = el('input', { type: 'email', placeholder: 'Email', ariaLabel: 'Email', autocomplete: 'email', required: true });
      var pass = el('input', { type: 'password', placeholder: 'Password', ariaLabel: 'Password', autocomplete: 'current-password', required: true, minLength: 6 });
      var msg = el('p', { className: 'lg-msg', role: 'status' });
      var form, buttons = [];
      var button = function (text, cls, fn, type) {
        var b = el('button', { textContent: text, className: cls, type: type || 'button', onclick: fn });
        buttons.push(b); return b;
      };
      async function run(job) {
        msg.textContent = 'Ruko...';
        buttons.forEach(function (b) { b.disabled = true; });
        try { msg.textContent = (await job()) || ''; }
        catch (e) { msg.textContent = e.code === 'auth/popup-closed-by-user' ? '' : ERRORS[e.code] || 'Error: ' + (e.code || e.message); }
        buttons.forEach(function (b) { b.disabled = false; });
      }
      var eye = el('button', { type: 'button', className: 'lg-eye', textContent: 'Show', onclick: function () {
        var hide = pass.type === 'text'; pass.type = hide ? 'password' : 'text'; eye.textContent = hide ? 'Show' : 'Hide';
      } });

      form = el('form', { className: 'lg-form', onsubmit: function (e) {
        e.preventDefault();
        run(async function () { var m = email.value.trim();
          try { await x.A.signInWithEmailAndPassword(x.auth, m, pass.value); }
          catch (err) {
            if (err.code !== 'auth/invalid-credential' && err.code !== 'auth/user-not-found') throw err;
            try { await x.A.createUserWithEmailAndPassword(x.auth, m, pass.value); }
            catch (e2) { if (e2.code === 'auth/email-already-in-use') return 'Password galat hai. Google se bana account ho to Continue with Google dabao.'; throw e2; }
          }
        });
      } },
        button('Continue with Google', 'lg-google', function () { run(async function () { await x.A.signInWithPopup(x.auth, new x.A.GoogleAuthProvider()); }); }),
        el('div', { className: 'lg-or', textContent: 'ya email se' }),
        email, el('div', { className: 'lg-pass' }, pass, eye),
        button('Forgot password?', 'lg-link', function () {
          if (!email.value.trim() || !email.checkValidity()) { msg.textContent = 'Pehle apna email likho.'; email.focus(); return; }
          run(async function () { await x.A.sendPasswordResetEmail(x.auth, email.value.trim()); return 'Reset link email par bhej diya. Spam bhi check karo.'; });
        }),
        button('Continue', 'lg-main', null, 'submit'),
        el('p', { className: 'lg-note', textContent: 'Naye ho? Email aur naya password likhkar Continue dabao.' }),
        msg);

      return [el('div', { className: 'lg-top' }, el('img', { src: 'icon-192.png', alt: 'Advik Bhaiya logo' }), el('b', { textContent: 'Advik Bhaiya 2.0' })),
        el('div', { className: 'lg-head' }, el('h2', { textContent: 'Login ya register karo' }), el('p', { textContent: 'NEET ki taiyari ke lectures, notes aur tests' })),
        form, motivation(), themeCard()];
    };

    // Pehli baar aane wale student ki details
    pages.register = async function () {
      var uid = x.user.uid, snap = await x.F.getDoc(x.F.doc(x.db, 'users', uid)), v = snap.exists() ? snap.data() : {};
      var field = function (ph, type, val) { return el('input', { type: type, placeholder: ph, ariaLabel: ph, value: val || '', required: true }); };
      var pick = function (ph, list, val) {
        var s = el('select', { ariaLabel: ph, required: true }, el('option', { value: '', textContent: ph }), ...list.map(function (o) { return el('option', { value: o, textContent: o }); }));
        s.value = val || ''; return s;
      };
      var name = field('Poora naam', 'text', v.name || x.user.displayName), phone = field('10 digit mobile number', 'tel', v.phone);
      var cls = pick('Class chuno', ['11', '12', 'Dropper'], v.cls), medium = pick('Medium chuno', ['Hindi', 'English'], v.medium);
      var board = pick('Board chuno', ['CBSE', 'ICSE / ISC', 'UP Board', 'Bihar Board', 'MP Board', 'Rajasthan Board', 'Jharkhand Board', 'Maharashtra Board', 'West Bengal Board', 'NIOS', 'Other State Board'], v.board);
      var place = window.placeFields(v), msg = el('p', { className: 'lg-msg', role: 'status' });
      var go = el('button', { type: 'submit', className: 'lg-main', textContent: 'Register karo' });
      var form = el('form', { className: 'lg-form', onsubmit: async function (e) {
        e.preventDefault();
        var d = { name: name.value.trim(), phone: phone.value.replace(/\D/g, '').slice(-10), cls: cls.value, board: board.value, medium: medium.value, state: place.state.value, city: place.city.value.trim() };
        if (!d.name || !/^[6-9]\d{9}$/.test(d.phone) || !d.state || !d.city) { msg.textContent = 'Naam, sahi mobile number, state aur city bharo.'; return; }
        go.disabled = true; msg.textContent = 'Save ho raha hai...';
        try {
          await x.F.setDoc(x.F.doc(x.db, 'users', uid), d, { merge: true });
          await x.F.setDoc(x.F.doc(x.db, 'students', uid), Object.assign({ email: x.user.email, registered: true, at: Date.now() }, d), { merge: true });
          x.done();
        } catch (err) { msg.textContent = 'Save nahi hua: ' + (err.code || err.message); go.disabled = false; }
      } }, name, phone, cls, board, medium, place.state, place.city, go, msg,
        el('button', { type: 'button', className: 'lg-link', textContent: 'Galat email? Logout', onclick: function () { x.logout(); } }));
      return [el('div', { className: 'lg-brand' }, el('img', { src: 'icon-512.png', alt: 'Advik Bhaiya logo' }),
        el('h2', { textContent: 'Apni details bharo' }), el('p', { textContent: x.user.email })), form];
    };

    // Raat 12 baje ke baad app dobara khole to nayi motivation
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && (location.hash === '#me' || !x.user) && today() !== shown && !document.querySelector('.lg-form input:focus')) x.render();
    });
  };
})();
