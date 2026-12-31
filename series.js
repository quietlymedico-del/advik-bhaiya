(function () {
  var css = document.createElement('style');
  css.textContent = '.ts{background:linear-gradient(150deg,#0B1E4B,#1B3A8A);color:#fff;border:1px solid #F5C451;border-radius:20px;padding:20px;margin-bottom:14px;box-shadow:0 10px 24px rgba(11,30,75,.25)}' +
    '.ts small{color:#F5C451;font-weight:800;letter-spacing:2px}.ts h3{font-size:20px;margin:10px 0 6px;color:#fff}.ts p{margin:0 0 14px;color:#C9D3F0;font-size:14px}' +
    '.ts div{display:flex;justify-content:space-between;align-items:center}.ts b{font-size:22px}' +
    '.ts a{background:linear-gradient(135deg,#FFE29A,#F5C451 45%,#D9A441);color:#0B1E4B;border-radius:30px;padding:12px 26px;font-weight:800;text-decoration:none}';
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
