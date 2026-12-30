function embedUrl(u) {
  var y = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  if (y) return 'https://www.youtube.com/embed/' + y[1] + '?rel=0&playsinline=1';
  var d = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (d) return 'https://drive.google.com/file/d/' + d[1] + '/preview';
  return null;
}
document.addEventListener('click', function (e) {
  var a = e.target.closest('a.btn');
  var src = a && embedUrl(a.href);
  if (!src) return;
  e.preventDefault();
  if (a.nextSibling && a.nextSibling.tagName === 'IFRAME') { a.nextSibling.remove(); return; }
  var f = document.createElement('iframe');
  f.src = src;
  f.title = 'Lecture';
  f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.style.cssText = 'display:block;width:100%;border:0;border-radius:10px;margin-top:10px;';
  if (src.indexOf('youtube') > -1) f.style.aspectRatio = '16/9'; else f.style.height = '70vh';
  a.after(f);
});
