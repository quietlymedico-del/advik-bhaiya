(function () {
  var css = document.createElement('style');
  css.textContent = '#gy .gy-voice .gy-face{position:relative;flex:none;display:block;width:104px;height:104px}'
    + '#gy .gy-voice .gy-face img{display:block;width:100%;height:100%;animation:none;transform:none}'
    + '#gy .gy-voice .gy-cover,#gy .gy-voice .gy-lip{display:none;position:absolute;border-radius:50%}'
    + '#gy .gy-voice .gy-cover{left:46.2%;top:53.3%;width:14.8%;height:9.2%;background:#fff}'
    + '#gy .gy-voice .gy-lip{left:48.2%;top:54.3%;width:10.8%;height:7%;overflow:hidden;background:#2a0a10;border:1px solid #111;box-sizing:border-box;transform-origin:50% 25%;animation:gylip .9s linear infinite}'
    + '#gy .gy-voice .gy-lip::after{content:"";position:absolute;left:15%;bottom:-15%;width:70%;height:55%;border-radius:50%;background:#ff7078}'
    + '#gy .gy-voice.talk .gy-cover,#gy .gy-voice.talk .gy-lip{display:block}'
    + '@keyframes gylip{0%,100%{transform:scaleY(.2)}12%{transform:scaleY(1)}25%{transform:scaleY(.35)}38%{transform:scaleY(.8)}50%{transform:scaleY(.15)}63%{transform:scaleY(1.1)}76%{transform:scaleY(.5)}88%{transform:scaleY(.9)}}';
  document.head.append(css);

  function setup() {
    var img = document.querySelector('#gy .gy-voice > img');
    if (!img) return;
    var wrap = document.createElement('span');
    wrap.className = 'gy-face';
    var cover = document.createElement('span'), lip = document.createElement('span');
    cover.className = 'gy-cover';
    lip.className = 'gy-lip';
    img.before(wrap);
    wrap.append(img, cover, lip);
  }

  new MutationObserver(function () { setTimeout(setup, 50); }).observe(document.body, { childList: true });
})();
