(function () {
  var css = document.createElement('style');
  css.textContent = '#gy .gy-voice{display:flex;align-items:center;gap:10px;padding:4px 12px;font-size:13px}'
    + '#gy .gy-voice img{width:54px;height:54px;border-radius:50%}'
    + '#gy .gy-voice.talk img{animation:gytalk .45s infinite alternate}'
    + '@keyframes gytalk{to{transform:scale(1.14) rotate(4deg);box-shadow:0 0 0 7px rgba(155,16,224,.25)}}'
    + '#gy .bar .gy-mic{flex:none;width:44px;height:44px;margin:0;padding:0;border-radius:50%;font-size:20px}';
  document.head.append(css);

  var synth = window.speechSynthesis, on = true, last = '', face = null, current = null;

  function stop() {
    if (synth) synth.cancel();
    if (face) face.classList.remove('talk');
  }
  function say(text) {
    if (!synth) return;
    stop();
    var clean = text.replace(/https?:\/\/\S+/g, '').replace(/[*#_`\u2600-\u27BF]|[\uD800-\uDFFF]/g, '');
    var parts = clean.match(/[^।?!\n.]{1,160}([।?!\n.]+|\s|$)|\S{1,160}/g) || [];
    parts.forEach(function (t) {
      if (!t.trim()) return;
      var u = new SpeechSynthesisUtterance(t);
      u.lang = 'hi-IN';
      u.onstart = function () { face.classList.add('talk'); };
      u.onend = u.onerror = function () { if (!synth.pending && !synth.speaking) face.classList.remove('talk'); };
      synth.speak(u);
    });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#gy .body .msg')) stop();
  });

  function setup() {
    var panel = document.getElementById('gy');
    if (!panel) { stop(); return; }
    var tab = panel.querySelector('.gy-switch button.on');
    var bar = panel.querySelector('.bar'), body = panel.querySelector('.body');
    if (!bar || !body || panel.querySelector('.gy-voice')) return;
    stop();
    if (tab && tab.textContent.indexOf('Teacher') > -1) return;

    face = document.createElement('div');
    face.className = 'gy-voice';
    var img = document.createElement('img'), label = document.createElement('span');
    img.src = 'ai-mascot.png';
    img.alt = 'Gyanee mascot';
    function show() { label.textContent = on ? '🔊 Awaaz chalu (mascot dabao: band)' : '🔇 Awaaz band (mascot dabao: chalu)'; }
    show();
    face.onclick = function () {
      on = !on; show();
      if (on && last) say(last); else stop();
    };
    face.append(img, label);
    panel.insertBefore(face, body);

    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var waiting = Array.from(m.removedNodes).some(function (n) { return n.textContent === 'Soch raha hoon...'; });
        if (waiting && m.target.classList.contains('msg')) {
          last = m.target.textContent;
          if (on) say(last);
        }
      });
    }).observe(body, { childList: true, subtree: true });

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    var mic = document.createElement('button');
    mic.type = 'button'; mic.className = 'gy-mic'; mic.textContent = '🎤';
    mic.setAttribute('aria-label', 'Bolkar pucho');
    mic.onclick = function () {
      stop();
      var r = new SR();
      r.lang = 'hi-IN';
      r.onresult = function (e) {
        var box = bar.querySelector('textarea');
        box.value = e.results[0][0].transcript;
        bar.querySelector('.gy-send, button:last-of-type').click();
      };
      r.onerror = function (e) { if (e.error === 'not-allowed') alert('Mic ki permission do'); };
      r.onend = function () { mic.textContent = '🎤'; };
      mic.textContent = '🔴';
      r.start();
    };
    bar.insertBefore(mic, bar.querySelector('textarea').nextSibling);
  }

  new MutationObserver(function () { setTimeout(setup, 0); }).observe(document.body, { childList: true });
})();
