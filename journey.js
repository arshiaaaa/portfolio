/* Journey passport — builds a flippable passport from the .timeline list in #journey.
   Drag a page, scroll sideways, use ← → keys or the buttons. The list stays as the no-JS fallback. */
   (function () {
    'use strict';
    var section = document.getElementById('journey');
    var src = section && section.querySelector('.timeline');
    if (!src) return;
  
    var RAD = Math.PI / 180;
    function qs(s, r) { return (r || document).querySelector(s); }
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    function reduced() { return reduceMq.matches; }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  
    /* ── read the stops (list is newest first; a passport collects stamps oldest first) ── */
    var stops = [].slice.call(src.querySelectorAll('.tl-row')).reverse().map(function (r) {
      var co = qs('.tl-company', r), loc = qs('.tl-loc-tag', r);
      var company = (co.firstChild && co.firstChild.nodeType === 3 ? co.firstChild.textContent : co.textContent).trim();
      var place = loc ? loc.textContent.replace('📍', '').trim() : '';
      var remote = /remote/i.test(place);
      place = place.replace(/\(.*?\)/g, '').trim();
      var dates = qs('.tl-date-pill', r).textContent.trim();
      var parts = dates.split(/\s[–-]\s/);
      return {
        title: qs('.tl-title', r).textContent.trim(), company: company, place: place, remote: remote,
        dates: dates, start: (parts[0] || '').toUpperCase(), end: (parts[1] || '').toUpperCase(),
        present: /present/i.test(parts[1] || ''), desc: qs('.tl-desc', r).textContent.trim(),
        stamp: (r.getAttribute('data-stamp') || company).toUpperCase(),
        ink: r.getAttribute('data-ink') || '#c47daa', tint: r.getAttribute('data-tint') || '#f9c4e1'
      };
    });
    var N = stops.length;
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  
    /* ── DOM ── */
    var wrap = el('div', 'pp-wrap');
    var tools = el('div', 'pp-tools');
    var listBtn = el('button', 'pp-btn ghost', 'View as a list');
    listBtn.type = 'button'; listBtn.setAttribute('aria-pressed', 'false');
    tools.appendChild(listBtn);
  
    var pp = el('div', 'pp');
    pp.setAttribute('role', 'group');
    pp.setAttribute('aria-roledescription', 'passport');
    pp.setAttribute('aria-label', 'My career journey as a passport with ' + N + ' stops. Use the buttons or the left and right arrow keys to turn pages.');
    pp.innerHTML =
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="ppInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -.5" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></svg>' +
      '<div class="pp-stage"><div class="pp-book"><div class="pp-spread"></div></div></div>' +
      '<div class="pp-controls">' +
        '<button type="button" class="pp-btn" id="ppPrev">← Previous</button>' +
        '<span class="pp-status" id="ppStatus" role="status" aria-live="polite"></span>' +
        '<button type="button" class="pp-btn" id="ppNext">Open passport →</button>' +
        '<button type="button" class="pp-btn ghost" id="ppClose" hidden>Close passport</button>' +
      '</div>' +
      '<p class="pp-hint">Drag a page, scroll sideways, or use the ← → keys.</p>';
    wrap.appendChild(tools); wrap.appendChild(pp);
    src.parentNode.insertBefore(wrap, src);
    src.hidden = true;
  
    var book = qs('.pp-book', pp), spread = qs('.pp-spread', pp);
    var prevBtn = qs('#ppPrev', pp), nextBtn = qs('#ppNext', pp), closeBtn = qs('#ppClose', pp), status = qs('#ppStatus', pp);
  
    /* ── state ── */
    var ppv = 2, V = 0, v = 0;           // pages per view, views, current view (0 = closed)
    var pageEls = [], leaves = [], angles = [], coverEl = null;
    var flight = -1, busy = false, geoW = 0, lastW = 0, autoDone = false, userClosed = false;
  
    /* ── page content ── */
    function holderPage() {
      var first = stops[0] ? (stops[0].start.split(' ')[1] || '') : '';
      var f = function (l, b) { return '<div class="pp-field"><span>' + l + '</span><b>' + b + '</b></div>'; };
      return '<p class="pp-kick">Passport holder</p><div class="pp-mono" aria-hidden="true">AS</div>' +
        f('Surname', 'Sandhu') + f('Given name', 'Arshia') + f('Occupation', 'Product Designer &amp; Creative Technologist') +
        f('Based in', 'Ontario, Canada') + f('Stops so far', N) +
        '<div class="pp-mrz" aria-hidden="true">P&lt;CAN&lt;SANDHU&lt;&lt;ARSHIA&lt;&lt;&lt;&lt;&lt;&lt;<br>JOURNEY&lt;' + esc(first) + '&lt;PRESENT&lt;&lt;&lt;&lt;&lt;&lt;</div>';
    }
    function routePage() {
      var h = '<p class="pp-kick">Route</p><p style="font-size:14px;color:#4a4540;margin:0;line-height:1.5">Pick a stop to jump straight to it.</p><ol class="pp-route">';
      stops.forEach(function (s, i) {
        h += '<li style="--ink:' + esc(s.ink) + ';--tint:' + esc(s.tint) + '"><button type="button" class="pp-stop-btn" data-stop="' + i + '"><span class="pp-n">' + (i + 1) + '</span><span><b>' + esc(s.company) + '</b><small>' + esc(s.dates) + '</small></span></button></li>';
      });
      return h + '</ol>';
    }
    function arcText(s) {
      var loc = s.place.split(',').map(function (x) { return x.trim().toUpperCase(); }).join(' · ');
      var c = s.present ? ['PRESENT', ''] : [s.end, ''];
      return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" fill="none" stroke="currentColor">' +
        '<defs><path id="pa' + s.i + '" d="M 30 100 A 70 70 0 0 1 170 100"/><path id="pb' + s.i + '" d="M 16 100 A 84 84 0 0 0 184 100"/></defs>' +
        '<circle cx="100" cy="100" r="95" stroke-width="5"/><circle cx="100" cy="100" r="88" stroke-width="1.5"/><circle cx="100" cy="100" r="56" stroke-width="2"/>' +
        '<g fill="currentColor" stroke="none" font-family="Nunito,Inter,sans-serif" font-weight="900" text-anchor="middle">' +
        '<text font-size="' + (s.stamp.length > 9 ? 15 : 18) + '" letter-spacing="2.5"><textPath href="#pa' + s.i + '" startOffset="50%">' + esc(s.stamp) + '</textPath></text>' +
        '<text font-size="10.5" letter-spacing="1.6"><textPath href="#pb' + s.i + '" startOffset="50%">' + esc(loc) + '</textPath></text>' +
        '<text x="100" y="92" font-size="14" letter-spacing="1">' + esc(s.start) + '</text>' +
        '<text x="100" y="106" font-size="9" letter-spacing="2" font-weight="800">TO</text>' +
        '<text x="100" y="122" font-size="14" letter-spacing="1">' + esc(c[0]) + '</text>' +
        '<text x="100" y="68" font-size="9" letter-spacing="2" font-weight="800">★ ★ ★</text></g></svg>';
    }
    function stampPage(s, i) {
      var rot = [-9, 7, -6, 8, -7][i % 5];
      return '<p class="pp-kick">Visa · Stop ' + pad(i + 1) + '</p>' +
        '<div class="pp-stamp-wrap"><div class="pp-stamp" style="--rot:' + rot + 'deg">' + arcText(s) + '</div></div>' +
        '<div class="pp-tags" aria-hidden="true"><div class="pp-tag entry">Entry<b>' + esc(s.start) + '</b></div>' +
        '<div class="pp-tag exit">' + (s.present ? 'Status<b>Still here</b>' : 'Exit<b>' + esc(s.end) + '</b>') + '</div></div>';
    }
    function detailPage(s, i) {
      return '<div class="pp-band"></div><p class="pp-kick" style="margin-top:6px">Stop ' + (i + 1) + ' of ' + N + '</p>' +
        '<h3 class="pp-role">' + esc(s.title) + '</h3><p class="pp-co">' + esc(s.company) + '</p>' +
        '<div class="pp-meta"><span class="pp-chip">' + esc(s.dates) + '</span><span class="pp-chip plain">📍 ' + esc(s.place) + (s.remote ? ' · Remote' : '') + '</span></div>' +
        '<p class="pp-desc">' + esc(s.desc) + '</p>';
    }
  
    stops.forEach(function (s, i) { s.i = i; });
  
    function makePage(html, idx, side, cls, style) {
      var p = el('div', 'pp-page ' + side + (cls ? ' ' + cls : ''));
      if (style) p.setAttribute('style', style);
      var inner = el('div', 'pp-inner', html);
      p.appendChild(inner);
      p.appendChild(el('span', 'pp-num', String(idx + 1)));
      p.lastChild.setAttribute('aria-hidden', 'true');
      var sh = el('div', 'pp-shade'); sh.setAttribute('aria-hidden', 'true'); p.appendChild(sh);
      return p;
    }
    function makeBlank(side, text) {
      var p = el('div', 'pp-page ' + side);
      p.appendChild(el('div', 'pp-inner', text ? '<p class="pp-kick" style="margin:auto;text-align:center">' + text + '</p>' : ''));
      p.setAttribute('aria-hidden', 'true'); p.inert = true;
      var sh = el('div', 'pp-shade'); sh.setAttribute('aria-hidden', 'true'); p.appendChild(sh);
      return p;
    }
    function makeCover() {
      var c = el('div', 'pp-page cover');
      c.setAttribute('role', 'button'); c.setAttribute('tabindex', '0');
      c.setAttribute('aria-label', 'Open the passport');
      c.innerHTML = '<div class="pp-cover-in"><div class="pp-cover-top">Passport<small>Product design · Creative tech</small></div>' +
        '<svg viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3"><circle cx="60" cy="60" r="46"/><ellipse cx="60" cy="60" rx="20" ry="46"/><path d="M14 60h92M22 38h76M22 82h76"/><path d="M60 14v92" stroke-width="2"/></svg>' +
        '<div class="pp-cover-name">Arshia Sandhu<span class="pp-cover-hint">Click or tap to open</span></div></div>';
      var sh = el('div', 'pp-shade'); sh.setAttribute('aria-hidden', 'true'); c.appendChild(sh);
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(1); } });
      c.addEventListener('click', function () { turn(1); });
      return c;
    }
  
    /* ── views ── */
    function curPages() { return v === 0 ? [] : (ppv === 2 ? [2 * v - 2, 2 * v - 1] : [v - 1]); }
    function viewForStop(s) { return ppv === 2 ? s + 2 : 2 * s + 3; }
    function measure() { geoW = ppv === 2 ? spread.clientWidth / 2 : spread.clientWidth; }
  
    function applyOpen() {
      var a = angles[0] || 0, o = a / 180;
      book.style.setProperty('--open', o);
      book.style.transform = (ppv === 2 && a < 180) ? 'translateX(' + (-(geoW / 2) * (1 - o)) + 'px)' : '';
    }
    function applyLeaf(j) {
      var a = angles[j], leaf = leaves[j];
      leaf.style.transform = a === 0 ? '' : 'rotateY(' + (-a) + 'deg)';
      var s = Math.sin(a * RAD) * 0.6;
      var f = qs('.front .pp-shade', leaf), b = qs('.back .pp-shade', leaf);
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
        p.classList.toggle('is-current', cur);
        if (cur) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
      });
      coverEl.inert = v !== 0;
      if (v === 0) coverEl.removeAttribute('aria-hidden'); else coverEl.setAttribute('aria-hidden', 'true');
      var shown = cp.filter(function (p) { return p >= 2; }).map(function (p) { return Math.floor((p - 2) / 2); });
      if (v === 0) status.textContent = 'Passport closed';
      else if (!shown.length) status.textContent = 'Holder page and route';
      else status.textContent = 'Stop ' + (shown[0] + 1) + ' of ' + N + ': ' + stops[shown[0]].company;
      prevBtn.setAttribute('aria-disabled', v === 0 ? 'true' : 'false');
      nextBtn.setAttribute('aria-disabled', v >= V - 1 ? 'true' : 'false');
      nextBtn.textContent = v === 0 ? 'Open passport →' : 'Next →';
      closeBtn.hidden = v === 0;
    }
  
    function setAngle(j, a) { angles[j] = a; applyLeaf(j); }
    function animate(j, from, to, onDone, fast) {
      measure(); flight = j; busy = true;
      leaves[j].style.display = '';
      layout();
      var done = false;
      function finish() {
        if (done) return; done = true;
        angles[j] = to; flight = -1; busy = false;
        if (onDone) onDone();
        layout(); settle();
      }
      var dur = reduced() ? 0 : (fast ? 170 : 220 + 400 * Math.abs(to - from) / 180);
      if (!dur) { setAngle(j, to); finish(); return; }
      var t0 = performance.now();
      (function step(t) {
        var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        setAngle(j, from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step); else finish();
      })(t0);
    }
    function turn(dir) {
      if (busy) return;
      if (dir > 0 && v < V - 1) { var j = v; animate(j, angles[j], 180, function () { v++; }); }
      else if (dir < 0 && v > 0) { var k = v - 1; animate(k, angles[k], 0, function () { v--; }); }
    }
    function goTo(t) {
      if (busy || t === v || t < 0 || t > V - 1) return;
      var dir = t > v ? 1 : -1;
      while (Math.abs(t - v) > 2) { if (dir > 0) { angles[v] = 180; v++; } else { v--; angles[v] = 0; } }
      layout(); settle();
      (function step() {
        if (v === t) return;
        var j = dir > 0 ? v : v - 1;
        animate(j, angles[j], dir > 0 ? 180 : 0, function () { v += dir; setTimeout(step, 0); }, true);
      })();
    }
  
    /* ── build ── */
    function build(startView) {
      ppv = window.matchMedia('(max-width:820px)').matches ? 1 : 2;
      while (spread.firstChild) spread.removeChild(spread.firstChild);
      var contents = [{ h: holderPage() }, { h: routePage() }];
      stops.forEach(function (s, i) {
        var st = '--ink:' + s.ink + ';--tint:' + s.tint;
        contents.push({ h: stampPage(s, i), c: 'stamp', s: st });
        contents.push({ h: detailPage(s, i), c: 'detail', s: st });
      });
      pageEls = contents.map(function (c, i) { return makePage(c.h, i, ppv === 2 ? (i % 2 === 0 ? 'left' : 'right') : 'right', c.c, c.s); });
      pageEls.forEach(function (p) {
        [].forEach.call(p.querySelectorAll('.pp-stop-btn'), function (b) {
          b.addEventListener('click', function () { goTo(viewForStop(+b.getAttribute('data-stop'))); });
        });
      });
      coverEl = makeCover();
      var T = ppv === 2 ? Math.ceil(pageEls.length / 2) : pageEls.length;
      leaves = [];
      for (var j = 0; j <= T; j++) {
        var leaf = el('div', 'pp-leaf'), front, back;
        if (j === 0) { front = coverEl; back = ppv === 2 ? pageEls[0] : makeBlank('left', ''); }
        else if (ppv === 2) { front = pageEls[2 * j - 1] || makeBlank('right', 'The journey continues'); back = pageEls[2 * j] || makeBlank('left', ''); }
        else { front = pageEls[j - 1]; back = makeBlank('left', ''); }
        front.classList.add('front'); back.classList.add('back');
        leaf.appendChild(front); leaf.appendChild(back);
        spread.appendChild(leaf); leaves.push(leaf);
      }
      V = leaves.length;
      v = clamp(startView, 0, V - 1);
      angles = leaves.map(function (_, j) { return j < v ? 180 : 0; });
      flight = -1; busy = false;
      measure(); layout(); settle();
      lastW = spread.clientWidth;
    }
  
    /* ── controls ── */
    prevBtn.addEventListener('click', function () { turn(-1); });
    nextBtn.addEventListener('click', function () { turn(1); });
    closeBtn.addEventListener('click', function () { userClosed = true; goTo(0); });
    pp.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight') { turn(1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { turn(-1); e.preventDefault(); }
    });
  
    /* scroll sideways: one turn per gesture */
    var wheelArmed = true, wheelT;
    spread.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 6) return;
      e.preventDefault();
      clearTimeout(wheelT); wheelT = setTimeout(function () { wheelArmed = true; }, 150);
      if (!wheelArmed || busy || Math.abs(e.deltaX) < 14) return;
      wheelArmed = false;
      turn(e.deltaX > 0 ? 1 : -1);
    }, { passive: false });
  
    /* drag a page: the leaf follows your pointer */
    var drag = null, swallow = false;
    spread.addEventListener('pointerdown', function (e) {
      if (busy || (e.pointerType === 'mouse' && e.button !== 0) || (e.target.closest && e.target.closest('.pp-stop-btn'))) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, started: false, samples: [{ x: e.clientX, t: e.timeStamp }] };
    });
    spread.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.started) {
        if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        var dir = dx < 0 ? 1 : -1;
        if ((dir > 0 && v >= V - 1) || (dir < 0 && v <= 0)) { drag = null; return; }
        var r = spread.getBoundingClientRect(), spineX = ppv === 2 ? r.left + r.width / 2 : r.left;
        if (ppv === 2 && ((dir > 0 && drag.sx < spineX) || (dir < 0 && drag.sx > spineX))) { drag = null; return; }
        measure();
        drag.started = true; drag.dir = dir; drag.j = dir > 0 ? v : v - 1;
        try { spread.setPointerCapture(e.pointerId); } catch (err) {}
        spread.classList.add('dragging');
        flight = drag.j; busy = true; layout();
      }
      drag.samples.push({ x: e.clientX, t: e.timeStamp });
      if (drag.samples.length > 6) drag.samples.shift();
      var prog = clamp(Math.abs(e.clientX - drag.sx) / (geoW * 0.9), 0, 1);
      if ((drag.dir > 0 && e.clientX > drag.sx) || (drag.dir < 0 && e.clientX < drag.sx)) prog = 0;
      setAngle(drag.j, drag.dir > 0 ? 180 * prog : 180 - 180 * prog);
    });
    function endDrag(e, cancelled) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.started) return;
      spread.classList.remove('dragging');
      try { spread.releasePointerCapture(d.id); } catch (err) {}
      swallow = true; setTimeout(function () { swallow = false; }, 0);
      var now = e.timeStamp, vx = 0, s0 = null;
      for (var i = 0; i < d.samples.length; i++) { if (now - d.samples[i].t <= 120) { s0 = d.samples[i]; break; } }
      if (s0 && now > s0.t) vx = (e.clientX - s0.x) / (now - s0.t);
      var th = angles[d.j], complete;
      if (cancelled) complete = false;
      else if (d.dir > 0) complete = vx > 0.4 ? false : (vx < -0.4 ? th > 8 : th > 70);
      else complete = vx < -0.4 ? false : (vx > 0.4 ? th < 172 : th < 110);
      busy = false;
      animate(d.j, th, d.dir > 0 ? (complete ? 180 : 0) : (complete ? 0 : 180), complete ? function () { v += d.dir; } : null);
    }
    spread.addEventListener('pointerup', function (e) { endDrag(e, false); });
    spread.addEventListener('pointercancel', function (e) { endDrag(e, true); });
    spread.addEventListener('click', function (e) { if (swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  
    /* list / passport toggle */
    listBtn.addEventListener('click', function () {
      var toList = !pp.hidden;
      pp.hidden = toList; src.hidden = !toList;
      listBtn.textContent = toList ? 'Back to the passport' : 'View as a list';
      listBtn.setAttribute('aria-pressed', String(toList));
    });
  
    /* rebuild on a breakpoint or width change, keeping the same page */
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (busy || pp.hidden) return;
        if (Math.abs(spread.clientWidth - lastW) < 3) return;
        var cp = curPages(), p0 = cp.length ? cp[0] : -1;
        var nppv = window.matchMedia('(max-width:820px)').matches ? 1 : 2;
        build(p0 < 0 ? 0 : (nppv === 2 ? Math.floor(p0 / 2) + 1 : p0 + 1));
      }, 200);
    });
  
    build(0);
  
    /* open the passport on its own the first time it scrolls into view */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || autoDone) return;
          autoDone = true; io.disconnect();
          setTimeout(function () { if (!userClosed && v === 0 && !busy && !pp.hidden) turn(1); }, 900);
        });
      }, { threshold: 0.25 });
      io.observe(pp);
    }
  })();