/* ═══ Mohamed Farid Portfolio — Gallery lightbox ═══
   Click any project gallery image to open it large.
   Close with the X, a tap outside the image, or Escape.
   Arrow keys, on-screen arrows and swipe move between images.
   Images are always shown whole, at their own aspect ratio. */

(function () {
  if (window.__pfLightbox) return;
  window.__pfLightbox = true;

  var GROUPS = '.gallery-section, .gallery-grid, .jg';
  var SKIP = 'nav, footer, .nav, .pf-lb';

  var css = document.createElement('style');
  css.textContent = [
    '.pf-lb{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;',
    'background:rgba(4,6,11,0.94);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);padding:2rem;}',
    '.pf-lb.pf-lb-open{display:flex;}',
    '.pf-lb-img{max-width:94vw;max-height:86vh;width:auto;height:auto;object-fit:contain;display:block;',
    'background:#0B0F18;border:1px solid rgba(232,237,245,0.14);box-shadow:0 24px 80px rgba(0,0,0,0.65);cursor:default;}',
    '.pf-lb-btn{position:absolute;display:flex;align-items:center;justify-content:center;cursor:pointer;',
    'border:1px solid rgba(232,237,245,0.22);background:rgba(13,17,23,0.86);color:#E8EDF5;border-radius:50%;',
    'font-family:"Space Mono",monospace;line-height:1;padding:0;transition:background .2s,border-color .2s;}',
    '.pf-lb-btn:hover{background:rgba(79,142,247,0.28);border-color:#4F8EF7;}',
    '.pf-lb-x{top:1.1rem;right:1.1rem;width:44px;height:44px;font-size:1.15rem;}',
    '.pf-lb-prev,.pf-lb-next{top:50%;transform:translateY(-50%);width:48px;height:48px;font-size:1.5rem;}',
    '.pf-lb-prev{left:1.1rem;}',
    '.pf-lb-next{right:1.1rem;}',
    '.pf-lb-count{position:absolute;bottom:1.1rem;left:50%;transform:translateX(-50%);',
    'font-family:"Space Mono",monospace;font-size:0.7rem;letter-spacing:0.16em;color:#6B7A96;}',
    '.pf-lb .pf-lb-img{cursor:default;}',
    '.gallery-section img,.gallery-grid img,.jg img{cursor:zoom-in;}',
    'main img,.project-body img,.hero-img{cursor:zoom-in;}',
    '@media(max-width:768px){',
    '.pf-lb{padding:0.6rem;}',
    '.pf-lb-img{max-width:96vw;max-height:78vh;}',
    '.pf-lb-x{top:0.6rem;right:0.6rem;width:40px;height:40px;}',
    '.pf-lb-prev,.pf-lb-next{width:40px;height:40px;font-size:1.25rem;}',
    '.pf-lb-prev{left:0.35rem;}',
    '.pf-lb-next{right:0.35rem;}',
    '.pf-lb-count{bottom:0.5rem;font-size:0.62rem;}}'
  ].join('');
  document.head.appendChild(css);

  var box = null, bigImg = null, counter = null, list = [], idx = 0, lastFocus = null;

  // A real content image: not in the nav or footer, not a logo or an icon,
  // and big enough on screen to be a photo or a render.
  function qualifies(im) {
    if (!im || im.tagName !== 'IMG') return false;
    if (!im.closest) return false;
    if (im.closest(SKIP)) return false;
    var cls = im.className || '';
    if (typeof cls === 'string' && /logo|icon|avatar/i.test(cls)) return false;
    var src = im.getAttribute('src') || '';
    if (src.indexOf('data:image/svg') === 0) return false;
    var w = im.getBoundingClientRect().width;
    var h = im.getBoundingClientRect().height;
    return w >= 100 && h >= 60;
  }

  function collect() {
    var nodes = document.querySelectorAll('img');
    var out = [], i;
    for (i = 0; i < nodes.length; i++) {
      if (!qualifies(nodes[i])) continue;
      if (out.indexOf(nodes[i]) === -1) out.push(nodes[i]);
    }
    return out;
  }

  function build() {
    box = document.createElement('div');
    box.className = 'pf-lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Image viewer');

    var x = document.createElement('button');
    x.className = 'pf-lb-btn pf-lb-x';
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.textContent = '\u2715';

    var prev = document.createElement('button');
    prev.className = 'pf-lb-btn pf-lb-prev';
    prev.type = 'button';
    prev.setAttribute('aria-label', 'Previous image');
    prev.textContent = '\u2039';

    var next = document.createElement('button');
    next.className = 'pf-lb-btn pf-lb-next';
    next.type = 'button';
    next.setAttribute('aria-label', 'Next image');
    next.textContent = '\u203A';

    bigImg = document.createElement('img');
    bigImg.className = 'pf-lb-img';
    bigImg.alt = '';

    counter = document.createElement('div');
    counter.className = 'pf-lb-count';

    box.appendChild(bigImg);
    box.appendChild(prev);
    box.appendChild(next);
    box.appendChild(x);
    box.appendChild(counter);
    document.body.appendChild(box);

    x.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    prev.addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
    next.addEventListener('click', function (e) { e.stopPropagation(); step(1); });
    bigImg.addEventListener('click', function (e) { e.stopPropagation(); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });

    var sx = 0, sy = 0, st = 0;
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      st = Date.now();
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) && (Date.now() - st) < 900) {
        step(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  function show() {
    var im = list[idx];
    if (!im) return;
    bigImg.src = im.currentSrc || im.src;
    bigImg.alt = im.alt || '';
    counter.textContent = (idx + 1) + ' / ' + list.length;
    var many = list.length > 1;
    box.querySelector('.pf-lb-prev').style.display = many ? 'flex' : 'none';
    box.querySelector('.pf-lb-next').style.display = many ? 'flex' : 'none';
    counter.style.display = many ? 'block' : 'none';
  }

  function step(d) {
    if (list.length < 2) return;
    idx = (idx + d + list.length) % list.length;
    show();
  }

  function open(im) {
    list = collect();
    idx = list.indexOf(im);
    if (idx < 0) { list = [im]; idx = 0; }
    if (!box) build();
    lastFocus = document.activeElement;
    show();
    box.classList.add('pf-lb-open');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    box.querySelector('.pf-lb-x').focus({ preventScroll: true });
  }

  function close() {
    if (!box) return;
    box.classList.remove('pf-lb-open');
    bigImg.removeAttribute('src');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (err) {}
    }
  }

  function isOpen() {
    return !!(box && box.classList.contains('pf-lb-open'));
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!qualifies(t)) return;
    e.preventDefault();
    open(t);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (isOpen()) {
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      return;
    }
    var a = document.activeElement;
    if (a && a.tagName === 'IMG' && qualifies(a) && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      open(a);
    }
  });

  function makeFocusable() {
    var nodes = collect(), i;
    for (i = 0; i < nodes.length; i++) {
      if (!nodes[i].hasAttribute('tabindex')) nodes[i].setAttribute('tabindex', '0');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', makeFocusable);
  } else {
    makeFocusable();
  }
})();
