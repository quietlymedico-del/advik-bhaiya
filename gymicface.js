(function () {
  if (!(window.SpeechRecognition || window.webkitSpeechRecognition) || !window.speechSynthesis) return;
  var css = document.createElement('style');
  css.textContent = '#gy .gy-voice:not(.gy-full){display:none}'
    + '#gy .bar .gy-mic{font-size:0;width:48px;height:48px;border:0;background:url(ai-mascot.png) center/cover no-repeat}';
  document.head.append(css);

  document.addEventListener('click', function (e) {
    var mic = e.target.closest && e.target.closest('#gy .gy-mic');
    var call = mic && document.querySelector('#gy .gy-callbtn');
    if (!call) return;
    e.stopPropagation();
    e.preventDefault();
    call.click();
  }, true);

  function setup() {
    var box = document.querySelector('#gy .gy-voice');
    if (!box || box.dataset.quiet) return;
    box.dataset.quiet = '1';
    function quiet() {
      if (!box.classList.contains('gy-full') && box.textContent.indexOf('Awaaz chalu (') > -1 && box.onclick) box.onclick();
    }
    quiet();
    new MutationObserver(quiet).observe(box, { attributes: true, attributeFilter: ['class'] });
  }

  new MutationObserver(function () { setTimeout(setup, 300); }).observe(document.body, { childList: true });
})();
