(function () {
  var css = document.createElement('style');
  css.textContent = '#gy .bar .gy-send{flex:none;display:flex;align-items:center;justify-content:center;gap:6px;font-size:0;min-width:76px;height:46px;padding:0 10px}'
    + '#gy .bar .gy-send::before{content:"";width:30px;height:30px;border-radius:50%;background:url(ai-mascot.png) center/cover}'
    + '#gy .bar .gy-send.teacher::before{background-image:url(founder.jpg)}'
    + '#gy .bar .gy-send::after{content:"\\27A4";font-size:19px}'
    + '#gy .bar .gy-plus{flex:none;width:44px;height:44px;margin:0;padding:0;border-radius:50%;font-size:26px}'
    + '#gy .gy-tools:not(.gy-open) button{display:none}';
  document.head.append(css);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function aiTools(panel, body) {
    var tools = el('div', 'gy-tools');
    [['📷 Camera', 'image/*', true], ['🖼 Photo', 'image/*'], ['📄 File', '.pdf,.doc,.docx,.txt']].forEach(function (t) {
      var input = el('input'), b = el('button', '', t[0]);
      input.type = 'file'; input.accept = t[1]; input.hidden = true;
      if (t[2]) input.setAttribute('capture', 'environment');
      b.type = 'button';
      b.onclick = function () { input.click(); };
      input.onchange = function () {
        var f = input.files[0];
        input.value = '';
        if (!f) return;
        var mine = el('div', 'msg me', '📎 ' + f.name);
        if (f.type.indexOf('image/') === 0) {
          var img = el('img');
          img.src = URL.createObjectURL(f);
          img.style.cssText = 'display:block;max-width:100%;border-radius:12px;margin-top:6px';
          mine.append(img);
        }
        body.append(mine, el('div', 'msg', 'Gyanee AI abhi photo/file nahi padh sakta. Sawal type karo, ya Teacher tab se bhejo.'));
        body.scrollTop = body.scrollHeight;
        tools.classList.remove('gy-open');
      };
      tools.append(b, input);
    });
    panel.insertBefore(tools, body.nextSibling);
    return tools;
  }

  function setup() {
    var panel = document.getElementById('gy');
    if (!panel) return;
    var bar = panel.querySelector('.bar'), body = panel.querySelector('.body');
    if (!bar || !body || bar.querySelector('.gy-plus')) return;
    var send = bar.querySelector('button');
    var on = panel.querySelector('.gy-switch button.on');
    var teacher = !!on && on.textContent.indexOf('Teacher') > -1;
    send.classList.add('gy-send');
    if (teacher) send.classList.add('teacher');
    send.setAttribute('aria-label', 'Send');
    var tools = teacher ? panel.querySelector('.gy-tools') : aiTools(panel, body);
    var plus = el('button', 'gy-plus', '+');
    plus.type = 'button';
    plus.setAttribute('aria-label', 'Camera, photo ya file');
    plus.onclick = function () { if (tools) tools.classList.toggle('gy-open'); };
    bar.prepend(plus);
    if (tools) tools.addEventListener('change', function () { tools.classList.remove('gy-open'); });
  }

  new MutationObserver(setup).observe(document.body, { childList: true });
})();
