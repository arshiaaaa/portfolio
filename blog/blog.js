(function () {
  'use strict';
  var qs = function (s, c) { return (c || document).querySelector(s); };
  var qsa = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var RAD = Math.PI / 180;

  /* ── navbar (same behaviour as the home page) ── */
  var nav = qs('#nav'), burger = qs('#navBurger'), links = qs('#navLinks');
  function updateNav() { if (nav) nav.style.background = window.scrollY > 40 ? '#232323' : ''; }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();
  if (burger && links) {
    var setMenu = function (open) {
      links.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      var sp = burger.querySelectorAll('span');
      sp[0].style.transform = open ? 'translateY(6px) rotate(45deg)' : '';
      sp[1].style.transform = open ? 'translateY(-6px) rotate(-45deg)' : '';
    };
    burger.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
    qsa('a', links).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ── interactive widgets (nodes are moved, never cloned, so these survive pagination) ── */
  qsa('[data-tgl]').forEach(function (root) {
    var btns = qsa('button[data-show]', root);
    var panels = qsa('[data-panel]', root);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== b.getAttribute('data-show'); });
      });
    });
  });
  qsa('[data-disclose]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute('aria-controls'));
    var show = btn.getAttribute('data-show-text');
    var hide = btn.getAttribute('data-hide-text');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (target) target.hidden = open;
      if (show && hide) btn.textContent = open ? show : hide;
    });
  });
  qsa('[data-choice]').forEach(function (root) {
    var opts = qsa('.choice-opt', root);
    var fb = qs('.feedback', root);
    var after = qs('.after', root);
    opts.forEach(function (o) {
      o.addEventListener('click', function () {
        opts.forEach(function (x) { x.setAttribute('aria-pressed', x === o ? 'true' : 'false'); });
        if (fb) fb.textContent = o.getAttribute('data-feedback') || '';
        if (after) after.hidden = false;
      });
    });
  });
  qsa('[data-compare]').forEach(function (root) {
    var input = qs('input[type=range]', root.parentNode);
    var box = qs('.compare', root);
    var out = qs('.slider-out', root.parentNode);
    function set() {
      box.style.setProperty('--pos', input.value + '%');
      if (out) out.textContent = input.value + '% of the screen shows the Figma mock; the rest shows the coded version.';
    }
    input.addEventListener('input', set);
    set();
  });

  /* ── progress bar ── */
  var bar = qs('#progressBar');
  var paged = false;
  function setBar(f) { if (bar) bar.style.transform = 'scaleX(' + clamp(f, 0, 1) + ')'; }
  function scrollProgress() {
    if (paged) return;
    var t = document.documentElement.scrollHeight - window.innerHeight;
    setBar(t > 0 ? window.scrollY / t : 0);
  }
  window.addEventListener('scroll', scrollProgress, { passive: true });

  /* ═══════════════════════════ THE BOOK ═══════════════════════════ */
  var book = qs('.book');
  var article = qs('article.spread');
  if (!book || !article) return;

  var titleBlock = qs('.title-block', article);
  var blocks = qsa(':scope > *', article).filter(function (n) { return n !== titleBlock; });
  var modeBtn = qs('#modeToggle');

  var ctl = document.createElement('div');
  ctl.className = 'book-controls';
  ctl.innerHTML =
    '<button type="button" class="flip" id="prevPage" aria-disabled="true">← Previous</button>' +
    '<p class="page-status" id="pageStatus" role="status" aria-live="polite"></p>' +
    '<button type="button" class="flip" id="nextPage">Open book →</button>' +
    '<button type="button" class="mode-btn" id="closeBook" hidden>Close book</button>';
  book.parentNode.insertBefore(ctl, book.nextSibling);
  var prevBtn = qs('#prevPage'), nextBtn = qs('#nextPage'), status = qs('#pageStatus'), closeBtn = qs('#closeBook');

  var ppv = 2, T = 0, V = 0, realN = 0, v = 0;   // pages per view, page-leaves, views (cover + page leaves), real page count, current view (0 = closed)
  var pageEls = [], leaves = [], angles = [], castEl = null, coverEl = null, autoTimer = null;
  var flight = -1, busy = false, lastW = 0, lastH = 0;

  /* ── pagination (text is split into pages; blocks never straddle a page) ── */
  function isH(n) { return n.tagName === 'H2'; }
  function paginate(mi) {
    function fits() {
      var last = mi.lastElementChild;
      if (!last) return true;
      return last.getBoundingClientRect().bottom - mi.getBoundingClientRect().top <= mi.clientHeight - 2;
    }
    var out = [], page = [];
    function clearMi() { while (mi.firstChild) mi.removeChild(mi.firstChild); }
    function flush() { if (page.length) out.push(page); page = []; clearMi(); }
    function add(n) { mi.appendChild(n); page.push(n); }
    function popLast() { var n = page.pop(); mi.removeChild(n); return n; }
    function place(n) {
      add(n);
      if (fits()) return;
      popLast();
      var carry = null;
      if (page.length && isH(page[page.length - 1]) && !isH(n)) carry = popLast();
      flush();
      if (carry) add(carry);
      add(n);
    }
    var q = blocks.slice(), MIN = 14;
    while (q.length) {
      var n = q.shift();
      if (n.classList && n.classList.contains('plate')) { flush(); add(n); flush(); continue; }
      if (n.tagName !== 'P') { place(n); continue; }
      var el = n.cloneNode(true);
      add(el);
      if (fits()) continue;
      popLast();
      var words = n.textContent.trim().split(/\s+/), tot = words.length;
      var lo = 0, hi = tot - 1, best = 0;
      while (lo <= hi) {
        var mid = (lo + hi) >> 1, t = document.createElement('p');
        t.textContent = words.slice(0, mid).join(' ');
        add(t); var ok = fits(); popLast();
        if (ok) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
      }
      if (best > tot - MIN) best = tot - MIN;
      if (best >= MIN) {
        var a = document.createElement('p'); a.textContent = words.slice(0, best).join(' '); add(a);
        var b = document.createElement('p'); b.textContent = words.slice(best).join(' ');
        flush(); q.unshift(b);
        continue;
      }
      if (page.every(isH)) { add(n.cloneNode(true)); continue; }
      var carry = isH(page[page.length - 1]) ? popLast() : null;
      flush();
      if (carry) add(carry);
      q.unshift(n);
    }
    flush();
    return out;
  }

  function makePage(nodes, idx, side) {
    var p = document.createElement('div');
    p.className = 'page ' + side;
    p.setAttribute('role', 'group');
    p.setAttribute('aria-label', 'Page ' + (idx + 1) + ' of ' + realN);
    var inner = document.createElement('div');
    inner.className = 'page-inner';
    nodes.forEach(function (n) { inner.appendChild(n); });
    p.appendChild(inner);
    if (idx === 0) p.classList.add('title-page');
    else { var num = document.createElement('span'); num.className = 'page-num'; num.setAttribute('aria-hidden', 'true'); num.textContent = idx + 1; p.appendChild(num); }
    addShade(p);
    return p;
  }
  function makeBlank(side, text, extra) {
    var p = document.createElement('div');
    p.className = 'page blank ' + side + (extra ? ' ' + extra : '');
    p.setAttribute('aria-hidden', 'true');
    var inner = document.createElement('div');
    inner.className = 'page-inner';
    inner.textContent = text || '';
    p.appendChild(inner);
    addShade(p);
    return p;
  }
  function addShade(p) { var s = document.createElement('span'); s.className = 'shade'; s.setAttribute('aria-hidden', 'true'); p.appendChild(s); }

  /* ── the cover (looks like the book on the shelf) ── */
  function makeCover() {
    var c = document.createElement('div');
    c.className = 'page front cover-face';
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');
    var h1 = qs('h1', titleBlock), tag = qs('.chip', titleBlock);
    c.setAttribute('aria-label', 'Open the book: ' + (h1 ? h1.textContent : 'article'));
    function span(cls, txt) { var e = document.createElement('span'); e.className = cls; e.textContent = txt; return e; }
    c.appendChild(span('cover-tag', tag ? tag.textContent : ''));
    c.appendChild(span('cover-title', h1 ? h1.textContent : ''));
    var foot = document.createElement('span'); foot.className = 'cover-foot';
    foot.appendChild(span('cover-author', 'Arshia Sandhu'));
    foot.appendChild(span('cover-hint', 'Click or tap to open'));
    c.appendChild(foot);
    addShade(c);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(1); } });
    return c;
  }

  /* ── leaf state: leaf 0 is the cover; view v shows the back of leaf v-1 and the front of leaf v ── */
  function curPages() {
    if (v === 0) return [];
    return ppv === 2 ? [2 * v - 2, 2 * v - 1] : [v - 1];
  }
  var geo = { W: 0, spine: 0 };
  function measureGeo() {
    var w = article.clientWidth;
    geo.W = ppv === 2 ? w / 2 : w;
    geo.spine = ppv === 2 ? w / 2 : 0;
  }
  /* the closed book sits centred; the frame and spine fade in as the cover opens */
  function applyOpen() {
    var a = angles[0] || 0, o = a / 180;
    book.style.setProperty('--open', o);
    book.style.transform = (ppv === 2 && a < 180) ? 'translateX(' + (-(geo.W / 2) * (1 - o)) + 'px)' : '';
  }
  function applyLeaf(j) {
    var a = angles[j], leaf = leaves[j];
    leaf.style.transform = a === 0 ? '' : 'rotateY(' + (-a) + 'deg)';
    var s = Math.sin(a * RAD) * 0.7;
    var f = qs('.page.front .shade', leaf), b = qs('.page.back .shade', leaf);
    if (f) f.style.opacity = a < 90 ? s : 0;
    if (b) b.style.opacity = a >= 90 ? s : 0;
    if (j === 0) applyOpen();
  }
  function layout() {
    var back = ppv === 2 ? 2 : 1;
    leaves.forEach(function (leaf, j) {
      applyLeaf(j);
      leaf.style.zIndex = j === flight ? 1000 : (angles[j] >= 90 ? 10 + j : 10 + (V - j));
      leaf.style.display = (j === flight || (j >= v - back && j <= v + 1)) ? '' : 'none';
    });
    applyOpen();
  }
  function settle() {
    var cp = curPages();
    pageEls.forEach(function (p, i) {
      var cur = cp.indexOf(i) >= 0;
      p.inert = !cur;
      if (cur) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
    });
    coverEl.inert = v !== 0;
    if (v === 0) coverEl.removeAttribute('aria-hidden'); else coverEl.setAttribute('aria-hidden', 'true');
    if (v === 0) status.textContent = 'Book closed';
    else {
      var a = cp[0] + 1, b = Math.min(cp[cp.length - 1] + 1, realN);
      status.textContent = a === b ? 'Page ' + a + ' of ' + realN : 'Pages ' + a + '–' + b + ' of ' + realN;
    }
    prevBtn.setAttribute('aria-disabled', v === 0 ? 'true' : 'false');
    nextBtn.setAttribute('aria-disabled', v >= V - 1 ? 'true' : 'false');
    nextBtn.textContent = v === 0 ? 'Open book →' : 'Next →';
    closeBtn.hidden = v === 0;
    setBar(V > 1 ? v / (V - 1) : 0);
    markScroll();
  }
  function markScroll() {
    curPages().forEach(function (i) {
      var p = pageEls[i]; if (!p) return;
      var inner = qs('.page-inner', p);
      if (inner.scrollHeight > inner.clientHeight + 1) { inner.setAttribute('tabindex', '0'); inner.setAttribute('role', 'region'); inner.setAttribute('aria-label', 'Page content, scrollable'); }
      else { inner.removeAttribute('tabindex'); inner.removeAttribute('role'); inner.removeAttribute('aria-label'); }
    });
  }

  /* lighting while a leaf is in the air */
  function setAngle(j, a) {
    angles[j] = a;
    applyLeaf(j);
    var xe = geo.W * Math.cos(a * RAD);
    var s = Math.sin(a * RAD);
    var reach = 90, left, width, grad;
    if (a < 90) { left = geo.spine + xe; width = Math.min(reach, geo.W - xe); grad = 'linear-gradient(to right,rgba(0,0,0,.38),rgba(0,0,0,0))'; }
    else { width = Math.min(reach, geo.W + xe); left = geo.spine + xe - width; grad = 'linear-gradient(to left,rgba(0,0,0,.38),rgba(0,0,0,0))'; }
    castEl.style.left = left + 'px';
    castEl.style.width = Math.max(0, width) + 'px';
    castEl.style.background = grad;
    castEl.style.opacity = s * 0.9;
  }

  function animate(j, from, to, onDone, fast) {
    measureGeo();
    flight = j; busy = true;
    leaves[j].style.display = '';
    layout();
    var finished = false;
    function finish() {
      if (finished) return; finished = true;
      angles[j] = to; flight = -1; busy = false;
      castEl.style.opacity = 0;
      if (onDone) onDone();
      layout(); settle();
    }
    var dur = reduced() ? 0 : (fast ? 150 : 200 + 380 * Math.abs(to - from) / 180);
    if (!dur) { setAngle(j, to); finish(); return; }
    var t0 = performance.now();
    (function step(t) {
      var k = clamp((t - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - k, 3);
      setAngle(j, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else finish();
    })(t0);
  }

  function turn(dir) {
    if (busy || !paged) return;
    if (dir > 0 && v < V - 1) { var j = v; animate(j, angles[j], 180, function () { v++; }); }
    else if (dir < 0 && v > 0) { var k = v - 1; animate(k, angles[k], 0, function () { v--; }); }
  }

  /* close the book: riffle back to the cover */
  function closeBook() {
    if (!paged || busy || v === 0) return;
    if (v > 4) {
      for (var j = 4; j < v; j++) angles[j] = 0;
      v = 4; layout(); settle();
    }
    (function step() {
      if (v <= 0) return;
      var k = v - 1;
      animate(k, angles[k], 0, function () { v--; setTimeout(step, 0); }, true);
    })();
  }

  /* ── build / rebuild the paged book ── */
  function buildPaged(keepRatio, startClosed) {
    var ratio = keepRatio && V > 1 ? v / (V - 1) : 0;
    paged = true;
    document.body.classList.add('is-paged');
    document.body.classList.remove('is-plain');
    book.classList.remove('plain');
    book.classList.add('is-paged');
    article.classList.add('paged');
    ppv = window.matchMedia('(max-width:960px)').matches ? 1 : 2;
    while (article.firstChild) article.removeChild(article.firstChild);

    var measurer = document.createElement('div');
    measurer.className = 'page measure left';
    var mi = document.createElement('div');
    mi.className = 'page-inner';
    measurer.appendChild(mi);
    measurer.style.width = (article.clientWidth / ppv) + 'px';
    article.appendChild(measurer);
    var pages = [[titleBlock]].concat(paginate(mi));
    article.removeChild(measurer);

    realN = pages.length;
    pageEls = pages.map(function (nodes, i) { return makePage(nodes, i, i % 2 === 0 ? 'left' : 'right'); });
    T = ppv === 2 ? Math.ceil(realN / 2) : realN;
    coverEl = makeCover();

    leaves = [];
    for (var j = 0; j <= T; j++) {
      var leaf = document.createElement('div');
      leaf.className = 'leaf';
      var front, back;
      if (j === 0) { front = coverEl; back = ppv === 2 ? pageEls[0] : makeBlank('left', '', 'paperback'); }
      else if (ppv === 2) { front = pageEls[2 * j - 1] || makeBlank('right', 'The end'); back = pageEls[2 * j] || makeBlank('left', ''); }
      else { front = pageEls[j - 1]; back = makeBlank('left', '', 'paperback'); }
      front.classList.add('front'); back.classList.add('back');
      leaf.appendChild(front); leaf.appendChild(back);
      article.appendChild(leaf);
      leaves.push(leaf);
    }
    V = leaves.length;
    castEl = document.createElement('div');
    castEl.className = 'cast';
    castEl.setAttribute('aria-hidden', 'true');
    article.appendChild(castEl);

    v = keepRatio ? Math.round(ratio * (V - 1)) : (startClosed ? 0 : 1);
    angles = leaves.map(function (_, j) { return j < v ? 180 : 0; });
    flight = -1; busy = false;
    measureGeo();
    layout(); settle();

    ctl.hidden = false;
    if (modeBtn) { modeBtn.hidden = false; modeBtn.textContent = 'Read as one scrolling page'; }
    lastW = article.clientWidth; lastH = window.innerHeight;

    if (startClosed && !keepRatio) {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () { if (paged && v === 0 && !busy) turn(1); }, 2000);   // show the cover for 2 seconds, then open
    }
  }

  /* ── plain mode: no book at all, just a regular blog post ── */
  function buildPlain() {
    clearTimeout(autoTimer);
    paged = false;
    document.body.classList.remove('is-paged');
    document.body.classList.add('is-plain');
    article.classList.remove('paged');
    book.classList.remove('is-paged');
    book.classList.add('plain');
    book.style.transform = '';
    book.style.removeProperty('--open');
    while (article.firstChild) article.removeChild(article.firstChild);
    article.appendChild(titleBlock);
    blocks.forEach(function (n) { article.appendChild(n); });
    pageEls = []; leaves = []; V = 0;
    ctl.hidden = true;
    if (modeBtn) { modeBtn.hidden = false; modeBtn.textContent = 'Back to the book'; }
    scrollProgress();
  }

  function setMode(plain) {
    if (plain) buildPlain(); else buildPaged(false, false);
    try { localStorage.setItem('bookMode', plain ? 'scroll' : 'paged'); } catch (e) {}
    window.scrollTo(0, 0);
  }

  /* ── controls ── */
  prevBtn.addEventListener('click', function () { turn(-1); });
  nextBtn.addEventListener('click', function () { turn(1); });
  closeBtn.addEventListener('click', closeBook);
  if (modeBtn) modeBtn.addEventListener('click', function () { setMode(paged); });

  document.addEventListener('keydown', function (e) {
    if (!paged || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (e.key === 'ArrowRight') { turn(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { turn(-1); e.preventDefault(); }
  });

  /* ── drag a page like Apple Books: the leaf follows your pointer ── */
  var drag = null, swallowClick = false;
  function interactive(t) { return t.closest && t.closest('input,select,textarea'); }

  article.addEventListener('pointerdown', function (e) {
    if (!paged || busy || (e.pointerType === 'mouse' && e.button !== 0) || interactive(e.target)) return;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, started: false, target: e.target, samples: [{ x: e.clientX, t: e.timeStamp }] };
  });

  article.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.started) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      var r = article.getBoundingClientRect();
      var spineX = ppv === 2 ? r.left + r.width / 2 : r.left;
      var dir = dx < 0 ? 1 : -1;
      if (dir > 0 && v >= V - 1) { drag = null; return; }
      if (dir < 0 && v <= 0) { drag = null; return; }
      if (ppv === 2 && ((dir > 0 && drag.sx < spineX) || (dir < 0 && drag.sx > spineX))) { drag = null; return; }
      measureGeo();
      drag.started = true; drag.dir = dir; drag.j = dir > 0 ? v : v - 1;
      drag.linear = ppv === 1 || drag.j === 0;          // the cover re-centres the book as it moves, so it follows distance, not position
      drag.spineX = spineX;
      drag.edge0 = dir > 0 ? spineX + geo.W : spineX - geo.W;
      drag.d0 = drag.sx - drag.edge0;
      try { article.setPointerCapture(e.pointerId); } catch (err) {}
      article.classList.add('dragging');
      var sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges();
      flight = drag.j; busy = true;
      layout();
    }
    drag.samples.push({ x: e.clientX, t: e.timeStamp });
    if (drag.samples.length > 6) drag.samples.shift();
    var theta;
    if (!drag.linear) {
      var xe = e.clientX - drag.d0;
      theta = Math.acos(clamp((xe - drag.spineX) / geo.W, -1, 1)) / RAD;
    } else {
      var prog = drag.dir > 0 ? (drag.sx - e.clientX) / (geo.W * 0.85) : (e.clientX - drag.sx) / (geo.W * 0.85);
      prog = clamp(prog, 0, 1);
      theta = drag.dir > 0 ? 180 * prog : 180 - 180 * prog;
    }
    setAngle(drag.j, theta);
  });

  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (!d.started) {
      // a tap: anywhere on the cover opens it; the outer edge of a page turns it
      if (cancelled || (e.target.closest && e.target.closest('a,button,input,select,textarea,summary,label'))) return;
      if (Math.abs(e.clientX - d.sx) > 8 || Math.abs(e.clientY - d.sy) > 8) return;
      if (v === 0) { turn(1); return; }
      var sel = window.getSelection && window.getSelection();
      if (sel && String(sel).length) return;
      var r = article.getBoundingClientRect(), x = e.clientX - r.left, w = r.width;
      var zone = ppv === 2 ? w * 0.5 * 0.2 : w * 0.25;
      if (x > w - zone) turn(1); else if (x < zone) turn(-1);
      return;
    }
    article.classList.remove('dragging');
    try { article.releasePointerCapture(d.id); } catch (err) {}
    swallowClick = true; setTimeout(function () { swallowClick = false; }, 0);
    // flick speed over the last ~120ms up to the moment of release (a held pointer = no flick)
    var now = e.timeStamp, vx = 0, s0 = null;
    for (var i = 0; i < d.samples.length; i++) { if (now - d.samples[i].t <= 120) { s0 = d.samples[i]; break; } }
    if (s0 && now > s0.t) vx = (e.clientX - s0.x) / (now - s0.t);      // px per ms
    var theta = angles[d.j], thr = d.linear ? 70 : 90, complete;
    if (cancelled) complete = false;
    else if (d.dir > 0) complete = vx > 0.4 ? false : (vx < -0.4 ? theta > 8 : theta > thr);
    else complete = vx < -0.4 ? false : (vx > 0.4 ? theta < 172 : theta < 180 - thr);
    busy = false;
    var target = d.dir > 0 ? (complete ? 180 : 0) : (complete ? 0 : 180);
    animate(d.j, theta, target, complete ? function () { v += d.dir; } : null);
  }
  article.addEventListener('pointerup', function (e) { endDrag(e, false); });
  article.addEventListener('pointercancel', function (e) { endDrag(e, true); });
  article.addEventListener('click', function (e) { if (swallowClick) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* keep a revealed answer in view if its page has to scroll a little */
  ['click', 'change', 'input'].forEach(function (ev) {
    article.addEventListener(ev, function (e) {
      setTimeout(function () {
        if (!paged) return;
        markScroll();
        if (ev !== 'click') return;
        var inner = e.target.closest && e.target.closest('.page-inner');
        if (!inner || !inner.hasAttribute('tabindex')) return;
        var shown = qs('.after:not([hidden])', inner) || e.target.closest('button');
        if (shown && shown.scrollIntoView) shown.scrollIntoView({ block: 'nearest' });
      }, 40);
    });
  });

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (!paged || busy) return;
      var w = article.clientWidth;
      if (Math.abs(w - lastW) > 2 || Math.abs(window.innerHeight - lastH) > 80) buildPaged(true, false);
    }, 200);
  });

  var plainPref = false;
  try { plainPref = localStorage.getItem('bookMode') === 'scroll'; } catch (e) {}
  if (plainPref) buildPlain(); else buildPaged(false, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (paged && v === 0 && !busy) buildPaged(true, true); });
})();