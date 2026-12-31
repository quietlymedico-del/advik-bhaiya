/* Gyanee AI: Doubt page ke upar AI chat */
(function () {
  var URL = 'https://gyanee-ai.quietlymedico.workers.dev';
  var base = window.extendPages;
  window.extendPages = function (pages, x) {
    if (base) base(pages, x);
    var old = pages.doubt;
    pages.doubt = async function (id) {
      var out = await old.call(pages, id);
      if (!x.user) return out;
      var el = x.el;
      var q = el('textarea', { placeholder: 'Apna padhai ka sawaal likho', ariaLabel: 'AI se sawaal', rows: 3, maxLength: 1000 });
      var ans = el('p');
      ans.style.whiteSpace = 'pre-wrap';
      var send = el('button', { textContent: 'AI se pucho', onclick: async function () {
        var text = q.value.trim();
        if (!text) return;
        send.disabled = true;
        ans.textContent = 'Soch raha hoon...';
        try {
          var token = await x.user.getIdToken();
          var r = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
            body: JSON.stringify({ question: text })
          });
          var d = await r.json();
          ans.textContent = d.answer ? d.answer + '\n\nAaj ke bache sawaal: ' + d.left : d.error || 'Kuch gadbad hui';
        } catch (e) {
          ans.textContent = 'Net check karke dobara try karo';
        }
        send.disabled = false;
      } });
      var box = x.card(el('h3', { textContent: 'Gyanee AI' }), q, send, ans,
        el('small', { textContent: 'Ye AI hai, galat ho sakta hai. NCERT ya teacher se check karo.' }));
      out.splice(1, 0, box);
      return out;
    };
  };
})();
