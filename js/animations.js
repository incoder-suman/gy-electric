/* =====================================================================
   GY ELECTRIC — GSAP ANIMATIONS
   Entrance timelines, scroll reveals, parallax, SVG drawing, magnetic
   buttons. Falls back gracefully (content fully visible) when GSAP is
   unavailable or the visitor prefers reduced motion.

   Markup hooks:
     data-intro            hero/page-hero element animated on load
     data-split            heading split into words, revealed on scroll
     data-reveal[=up|left|right|scale|fade]
     data-stagger          direct children revealed in sequence
     data-parallax="0.15"  vertical parallax factor (desktop only)
     data-reveal-media     media frame wipe-in
     data-draw             SVG paths drawn on scroll
     data-magnetic         magnetic hover (fine pointers)
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;

  if (!gsap || !ST || reduce) { root.classList.add('no-anim'); return; }

  gsap.registerPlugin(ST);
  root.classList.add('anim-ready', 'gsap-ready');
  gsap.defaults({ ease: 'power3.out', duration: 1 });

  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };
  var mm = gsap.matchMedia();

  /* ---------- Split headings into words (keeps inner spans) ---------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!node.nodeValue.trim()) return;
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        var outer = document.createElement('span');
        outer.className = 'w';
        outer.style.display = 'inline-block';
        outer.style.overflow = 'hidden';
        outer.style.verticalAlign = 'top';
        outer.style.paddingBottom = '.06em';
        var inner = document.createElement('span');
        inner.className = 'wi';
        inner.style.display = 'inline-block';
        inner.textContent = part;
        outer.appendChild(inner);
        frag.appendChild(outer);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return $$('.wi', el);
  }

  /* ---------- Intro timelines (run after preloader / transition) ---------- */
  function heroIntro() {
    var hero = document.querySelector('.hero');
    var tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.3 } });

    if (hero) {
      tl.fromTo('.hero__title .line > span', { yPercent: 110 }, { yPercent: 0, stagger: .1 }, 0)
        .fromTo('.hero [data-intro="fade"]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: .1, duration: 1.1 }, .35)
        .fromTo('.hero__visual', { autoAlpha: 0, scale: .82, rotate: -25 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.8 }, .1)
        .fromTo('.hero__badge', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: .15 }, .9)
        .fromTo('.hero__slash', { scaleX: 0 }, { scaleX: 1, stagger: .12, duration: 1.6 }, .2)
        .fromTo('.hero__meta', { autoAlpha: 0 }, { autoAlpha: 1 }, 1);
      gsap.set('.hero__title, .hero__visual', { autoAlpha: 1 });
    }

    var ph = document.querySelector('.page-hero');
    if (ph) {
      tl.fromTo('.page-hero__title .line > span', { yPercent: 110 }, { yPercent: 0, stagger: .1 }, 0)
        .fromTo('.page-hero [data-intro="fade"]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: .08, duration: 1.1 }, .25)
        .fromTo('.page-hero__index', { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 1.6 }, .1);
      gsap.set('.page-hero__title', { autoAlpha: 1 });
    }
  }
  if (window.__gyReady) heroIntro();
  else window.addEventListener('gy:ready', heroIntro, { once: true });

  /* ---------- Split heading reveals ---------- */
  $$('[data-split]').forEach(function (el) {
    var words = splitWords(el);
    gsap.fromTo(words, { yPercent: 110 }, {
      yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .045,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
  });

  /* ---------- Generic reveals ---------- */
  var VARIANTS = {
    up: { y: 60 }, left: { x: -70 }, right: { x: 70 }, scale: { scale: .9 }, fade: {}
  };
  // Horizontal slide-ins become fade-ups on narrow screens (no sideways overflow on phones)
  var narrow = window.matchMedia('(max-width: 860px)').matches;
  $$('[data-reveal]').forEach(function (el) {
    var type = el.getAttribute('data-reveal');
    if (narrow && (type === 'left' || type === 'right')) type = 'up';
    var v = VARIANTS[type] || VARIANTS.up;
    var from = Object.assign({ autoAlpha: 0 }, v);
    gsap.from(el, Object.assign(from, {
      duration: 1.2, ease: 'expo.out', delay: parseFloat(el.getAttribute('data-delay') || 0), clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    }));
  });

  $$('[data-stagger]').forEach(function (group) {
    var kids = Array.prototype.slice.call(group.children);
    gsap.from(kids, {
      autoAlpha: 0, y: 50, duration: 1.1, ease: 'expo.out', stagger: .1, clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true }
    });
  });

  /* ---------- Media wipe ---------- */
  $$('[data-reveal-media]').forEach(function (el) {
    var img = el.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, .2);
  });

  /* ---------- SVG line drawing ---------- */
  $$('[data-draw]').forEach(function (svg) {
    var paths = $$('[data-draw-path]', svg);
    paths.forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 600;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.to(paths, {
      strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .12,
      scrollTrigger: { trigger: svg, start: 'top 80%', once: true },
      onComplete: function () { paths.forEach(function (p) { p.style.strokeDasharray = '4 6'; p.style.strokeDashoffset = '0'; p.classList.add('is-flowing'); }); }
    });
    var pts = $$('[data-draw-point]', svg);
    if (pts.length) gsap.from(pts, { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: .6, ease: 'back.out(3)', stagger: .06, scrollTrigger: { trigger: svg, start: 'top 80%', once: true }, delay: .6 });
  });

  /* ---------- Counters & stats band subtle rise ---------- */
  $$('.stat').forEach(function (s, i) {
    gsap.from(s, { autoAlpha: 0, y: 40, duration: 1, delay: i * .08, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: s, start: 'top 90%', once: true } });
  });

  /* ---------- Timeline progress ---------- */
  $$('.timeline').forEach(function (t) {
    var bar = t.querySelector('.timeline__progress');
    if (!bar) return;
    gsap.to(bar, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: t, start: 'top 70%', end: 'bottom 60%', scrub: .6 } });
  });

  /* ---------- District grid ---------- */
  $$('.district__visual').forEach(function (g) {
    gsap.from(g.children, {
      autoAlpha: 0, scale: .6, duration: .7, ease: 'back.out(2)',
      stagger: { each: .025, from: 'random' },
      scrollTrigger: { trigger: g, start: 'top 80%', once: true }
    });
  });

  /* ---------- Desktop-only: parallax, mouse tilt, magnetic ---------- */
  mm.add('(min-width: 861px) and (pointer: fine)', function () {
    $$('[data-parallax]').forEach(function (el) {
      var f = parseFloat(el.getAttribute('data-parallax')) || .15;
      gsap.fromTo(el, { yPercent: -f * 50 }, {
        yPercent: f * 50, ease: 'none',
        scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // Hero: scroll-away depth
    var hero = document.querySelector('.hero');
    if (hero) {
      gsap.to('.hero__content', { yPercent: 18, autoAlpha: .2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__word', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

      // Mouse-reactive hub motor
      var visual = hero.querySelector('.hero__visual-art');
      var glow = hero.querySelector('.hero__glow');
      if (visual) {
        var xTo = gsap.quickTo(visual, 'x', { duration: 1.2, ease: 'power3' });
        var yTo = gsap.quickTo(visual, 'y', { duration: 1.2, ease: 'power3' });
        var gx = glow ? gsap.quickTo(glow, 'x', { duration: 2, ease: 'power3' }) : null;
        var gy = glow ? gsap.quickTo(glow, 'y', { duration: 2, ease: 'power3' }) : null;
        hero.addEventListener('pointermove', function (e) {
          var nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
          xTo(nx * 30); yTo(ny * 30);
          if (gx) { gx(nx * -60); gy(ny * -60); }
        });
      }
    }

    // Magnetic buttons
    $$('[data-magnetic]').forEach(function (btn) {
      var bx = gsap.quickTo(btn, 'x', { duration: .6, ease: 'power3' });
      var by = gsap.quickTo(btn, 'y', { duration: .6, ease: 'power3' });
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        bx((e.clientX - r.left - r.width / 2) * .25);
        by((e.clientY - r.top - r.height / 2) * .35);
      });
      btn.addEventListener('pointerleave', function () { bx(0); by(0); });
    });
  });

  /* Refresh positions once fonts/images settle */
  window.addEventListener('load', function () { ST.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
