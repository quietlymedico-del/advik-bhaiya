(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var synth = window.speechSynthesis;
  if (!SR || !synth) return;
  var css = document.createElement('style');
  css.textContent = '#gy .gy-voice.gy-full{position:fixed;inset:0;z-index:30;flex-direction:column;justify-content:center;gap:28px;background:#1b0526;color:#fff;text-align:center;padding:24px}'
    + '#gy .gy-voice.gy-full .gy-face{width:260px;height:260px}'
    + '#gy .gy-voice.gy-full>span:not(.gy-face){display:none}'
    + '#gy .gy-voice .gy-state{display:none}#gy .gy-voice.gy-full>span.gy-state{display:block;font-size:18px}'
    + '#gy .gy-voice .gy-callbtn{margin:0 0 0 auto;padding:10px 14px;border-radius:24px}'
    + '#gy .gy-voice.gy-full .gy-callbtn{margin:0;background:#e11d48;color:#fff;border:0;font-size:17px}';
  document.head.append(css);

  function setup() {
    var panel = document.getElementById('gy');
    var box = panel && panel.querySelector('.gy-voice');
    if (!box || box.querySelector('.gy-callbtn')) return;
    var bar = panel.querySelector('.bar');
    var state = document.createElement('span'), btn = document.createElement('button');
    state.className = 'gy-state';
    btn.type = 'button';
    btn.className = 'gy-callbtn';
    btn.textContent = '📞 Baat karo';
    box.append(state, btn);
    var toggle = box.onclick, timer = null, rec = null, silent = 0;

    function end() {
      clearInterval(timer); timer = null;
      if (rec) rec.abort();
      rec = null;
      synth.cancel();
      box.classList.remove('gy-full', 'talk');
      box.onclick = toggle;
      btn.textContent = '📞 Baat karo';
    }
    function listen() {
      var send = bar.querySelector('.gy-send') || bar.querySelector('button:last-of-type');
      var r = rec = new SR();
      r.lang = 'hi-IN';
      state.textContent = '🎤 Sun raha hoon, bolo...';
      r.onresult = function (e) {
        silent = 0;
        bar.querySelector('textarea').value = e.results[0][0].transcript;
        send.click();
      };
      r.onerror = function (e) {
        if (e.error === 'not-allowed') { end(); alert('Mic ki permission do'); }
      };
      r.onend = function () { if (rec === r) { rec = null; silent++; } };
      r.start();
    }
    function tick() {
      if (!box.isConnected) return end();
      var send = bar.querySelector('.gy-send') || bar.querySelector('button:last-of-type');
      if (synth.speaking || synth.pending) { silent = 0; state.textContent = 'Bol raha hoon... (rokne ke liye mascot dabao)'; }
      else if (send.disabled) state.textContent = 'Soch raha hoon...';
      else if (!rec) {
        box.classList.remove('talk');
        if (silent < 3) listen();
        else state.textContent = 'Mascot dabao aur bolo';
      }
    }
    btn.onclick = function (e) {
      e.stopPropagation();
      if (timer) return end();
      if (box.textContent.indexOf('Awaaz band') > -1) toggle();
      synth.cancel();
      silent = 0;
      box.classList.add('gy-full');
      box.onclick = function () { silent = 0; synth.cancel(); };
      btn.textContent = '✕ Band karo';
      timer = setInterval(tick, 700);
    };
  }

  new MutationObserver(function () { setTimeout(setup, 100); }).observe(document.body, { childList: true });
})();
