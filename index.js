/* ═══════════════════════════════════════════════════════════
   ARSHIA SANDHU — 3D PARALLAX PORTFOLIO JS
   Modules: Cursor · Starfield · Parallax · Reveal · Tilt ·
            Chapter indicator · Mobile nav · Scroll progress
═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Helpers ──────────────────────────────────────────── */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp  = (a, b, t) => a + (b - a) * t;

  /* ══════════════════════════════════════════════════════
     1. CUSTOM CURSOR
  ══════════════════════════════════════════════════════ */
  const cursor      = qs('#cursor');
  const cursorTrail = qs('#cursorTrail');
  let mouseX = 0, mouseY = 0;
  let trailX = 0, trailY = 0;

  if (cursor && cursorTrail && window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });

    (function animTrail() {
      trailX = lerp(trailX, mouseX, 0.12);
      trailY = lerp(trailY, mouseY, 0.12);
      cursorTrail.style.left = trailX + 'px';
      cursorTrail.style.top  = trailY + 'px';
      requestAnimationFrame(animTrail);
    })();
  }

  /* ══════════════════════════════════════════════════════
     2. HERO STARFIELD CANVAS
  ══════════════════════════════════════════════════════ */
  function initStarfield(canvasId) {
    const canvas = qs('#' + canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, stars = [];
    let mx = 0, my = 0;

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Spawn stars
    const COUNT = canvasId === 'heroCanvas' ? 180 : 80;
    for (let i = 0; i < COUNT; i++) {
      stars.push({
        x: Math.random() * 2000 - 1000,
        y: Math.random() * 2000 - 1000,
        z: Math.random() * 1000,
        r: Math.random() * 1.4 + 0.3,
        speed: Math.random() * 0.4 + 0.1,
        opacity: Math.random() * 0.6 + 0.2,
      });
    }

    document.addEventListener('mousemove', e => {
      mx = (e.clientX / window.innerWidth  - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    let lmx = 0, lmy = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      lmx = lerp(lmx, mx, 0.04);
      lmy = lerp(lmy, my, 0.04);

      stars.forEach(s => {
        s.z -= s.speed;
        if (s.z <= 0) s.z = 1000;

        const k = 700 / s.z;
        const sx = s.x * k + W / 2 + lmx * 30 * (1000 / s.z);
        const sy = s.y * k + H / 2 + lmy * 20 * (1000 / s.z);
        const r  = s.r * k * 0.6;
        const op = clamp(s.opacity * (1 - s.z / 1000), 0, 1);

        if (sx < 0 || sx > W || sy < 0 || sy > H) return;

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.2, r), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(196,168,130,${op})`;
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }
    draw();
  }

  initStarfield('heroCanvas');
  initStarfield('contactCanvas');

  /* ══════════════════════════════════════════════════════
     3. PARALLAX BACKGROUNDS + HERO GLYPHS
  ══════════════════════════════════════════════════════ */
  const parallaxBgs = qsa('[data-pspeed]');
  const glyphs      = qsa('.hero-glyph[data-depth]');
  const heroCard    = qs('#heroCard');

  let scrollY = 0;

  function onScroll() {
    scrollY = window.scrollY;
    updateParallax();
    updateScrollProgress();
    updateChapterIndicator();
    checkReveals();
  }

  function updateParallax() {
    parallaxBgs.forEach(el => {
      const speed = parseFloat(el.dataset.pspeed) || 0.2;
      const rect  = el.closest('.scene').getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight * 1.5) return;
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });
  }

  // Mouse parallax for glyphs + hero card
  let pmx = 0, pmy = 0, lpmx = 0, lpmy = 0;
  document.addEventListener('mousemove', e => {
    pmx = (e.clientX / window.innerWidth  - 0.5);
    pmy = (e.clientY / window.innerHeight - 0.5);
  });

  (function animParallax() {
    lpmx = lerp(lpmx, pmx, 0.06);
    lpmy = lerp(lpmy, pmy, 0.06);

    glyphs.forEach(el => {
      const d = parseFloat(el.dataset.depth) || 0.3;
      el.style.transform = `translate(${lpmx * d * 60}px, ${lpmy * d * 40}px)`;
    });

    if (heroCard) {
      const baseTransform = `translateY(-50%)`;
      const rx = lpmy * -6;
      const ry = lpmx * 8;
      heroCard.style.transform = `${baseTransform} rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    }

    requestAnimationFrame(animParallax);
  })();

  /* ══════════════════════════════════════════════════════
     4. SCROLL PROGRESS BAR
  ══════════════════════════════════════════════════════ */
  const progressBar = qs('#scrollProgress');
  function updateScrollProgress() {
    if (!progressBar) return;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct   = total > 0 ? (scrollY / total) * 100 : 0;
    progressBar.style.width = pct + '%';
  }

  /* ══════════════════════════════════════════════════════
     5. CHAPTER INDICATOR
  ══════════════════════════════════════════════════════ */
  const chapterIndicator = qs('#chapterIndicator');
  const ciNum  = qs('.ci-num');
  const ciName = qs('.ci-name');
  const scenes = qsa('.scene[data-chapter]');

  function updateChapterIndicator() {
    if (!chapterIndicator) return;
    const midY = scrollY + window.innerHeight * 0.5;
    let active = null;

    scenes.forEach(scene => {
      const top    = scene.offsetTop;
      const bottom = top + scene.offsetHeight;
      if (midY >= top && midY < bottom) active = scene;
    });

    if (active) {
      const num  = active.dataset.chapter;
      const name = active.dataset.chapterName;
      if (num === '00') {
        chapterIndicator.classList.remove('visible');
      } else {
        chapterIndicator.classList.add('visible');
        if (ciNum)  ciNum.textContent  = num;
        if (ciName) ciName.textContent = name;
      }
    }
  }

  /* ══════════════════════════════════════════════════════
     6. SCROLL REVEAL
  ══════════════════════════════════════════════════════ */
  const revealEls = qsa('.reveal-up, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseInt(el.dataset.delay || 0, 10);
        setTimeout(() => el.classList.add('in'), delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  function checkReveals() { /* handled by IntersectionObserver */ }
  revealEls.forEach(el => revealObserver.observe(el));

  /* ══════════════════════════════════════════════════════
     7. 3D CARD TILT
  ══════════════════════════════════════════════════════ */
  qsa('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const rx   = ((e.clientY - cy) / (rect.height / 2)) * -7;
      const ry   = ((e.clientX - cx) / (rect.width  / 2)) *  7;
      card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ══════════════════════════════════════════════════════
     8. MOBILE NAV
  ══════════════════════════════════════════════════════ */
  const navBurger = qs('#navBurger');
  const navLinks  = qs('#navLinks');

  if (navBurger && navLinks) {
    navBurger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      const spans = navBurger.querySelectorAll('span');
      if (open) {
        spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
        spans[1].style.transform = 'translateY(-6.5px) rotate(-45deg)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.transform = '';
      }
    });

    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navBurger.querySelectorAll('span').forEach(s => s.style.transform = '');
      });
    });
  }

  /* ══════════════════════════════════════════════════════
     9. SMOOTH ANCHOR SCROLL
  ══════════════════════════════════════════════════════ */
  qsa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = qs(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 64;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ══════════════════════════════════════════════════════
     10. SCROLL EVENT
  ══════════════════════════════════════════════════════ */
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // init

})();