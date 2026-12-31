/* =====================================================================
   GY ELECTRIC — MAIN INTERACTIONS
   Navigation, page transitions, preloader, WhatsApp wiring, enquiry
   forms, ecosystem diagram, counters, map loader and small UI helpers.
   Requires: js/config.js and js/components.js loaded before this file.
   ===================================================================== */
(function () {
  'use strict';

  var C = window.GY_CONFIG || {};
  var root = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  function store(method, key, val) {
    try { return method === 'get' ? sessionStorage.getItem(key) : method === 'set' ? sessionStorage.setItem(key, val) : sessionStorage.removeItem(key); }
    catch (e) { return null; }
  }
  /* Normalised contact numbers + renderer, provided by js/components.js */
  var CT = window.GY_CONTACTS || { list: [], html: function () { return ''; } };
  /* WhatsApp number from js/config.js (WHATSAPP_NUMBER). Valid only when it is
     digits in international format (country code + number, 11–15 digits).
     The placeholder or anything malformed counts as "not configured". */
  function waNumber() {
    var raw = String((C.whatsapp && C.whatsapp.number) || '').trim();
    var digits = raw.replace(/[\s-]/g, '').replace(/^\+/, '');
    return /^[1-9]\d{10,14}$/.test(digits) ? digits : '';
  }
  function waLink(text) {
    var n = waNumber();
    return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(text || (C.whatsapp && C.whatsapp.defaultMessage) || '') : '';
  }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Icons ---------- */
  function renderIcons() { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); }

  /* ---------- Config-driven content ---------- */
  function applyConfig() {
    // WhatsApp buttons (floating button, footer, contact card). Always visible;
    // without a configured number a click shows a notice instead of a broken link.
    var wa = waLink();
    $$('[data-whatsapp]').forEach(function (el) {
      var msg = el.getAttribute('data-whatsapp');
      el.hidden = false;
      if (wa) { el.href = waLink(msg || undefined); el.removeAttribute('aria-disabled'); }
      else { el.href = '#'; el.setAttribute('data-wa-missing', ''); }
    });
    $$('[data-whatsapp-fallback]').forEach(function (el) { el.hidden = !!wa; });
    if (!wa && window.console) console.info('[GY Electric] WhatsApp number not configured: set WHATSAPP_NUMBER in js/config.js');

    // Full phone list (contact page)
    $$('[data-phone-list]').forEach(function (list) {
      list.innerHTML = CT.list.map(function (c, i) {
        return '<li class="cnum">' + CT.html(c, { icon: 'phone-call', extra: i === 0 ? ' <small>Primary</small>' : '' }) + '</li>';
      }).join('');
    });
    // Primary call buttons (Contact hero, Dealer page) + WhatsApp button if that number is verified
    var primary = CT.list[0];
    $$('[data-phone-primary]').forEach(function (el) {
      if (!primary) return;
      el.href = primary.tel;
      el.setAttribute('aria-label', 'Call ' + primary.display);
      var t = $('[data-phone-text]', el); if (t) t.textContent = primary.display;
      if (primary.wa && !(el.nextElementSibling && el.nextElementSibling.hasAttribute('data-phone-wa'))) {
        el.insertAdjacentHTML('afterend', '<a class="btn btn--ghost btn--wa-direct" data-phone-wa href="' + primary.wa + '" target="_blank" rel="noopener" aria-label="WhatsApp ' + escapeHTML(primary.display) + '">' + CT.waSvg + '<span>WhatsApp</span></a>');
      }
    });

    // Optional email
    $$('[data-email]').forEach(function (el) {
      if (!C.email) { el.hidden = true; return; }
      var a = el.tagName === 'A' ? el : $('a', el);
      if (a) { a.href = 'mailto:' + C.email; a.textContent = C.email; }
      el.hidden = false;
    });

    // Google Maps link
    var q = C.address && C.address.mapQuery;
    if (q) $$('[data-map-link]').forEach(function (a) { a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); });
  }

  /* ---------- Header: scrolled state, hide on scroll down, progress ---------- */
  function initHeader() {
    var header = $('[data-header]');
    var bar = $('.scroll-progress span');
    if (!header) return;
    var lastY = window.scrollY, ticking = false;

    function update() {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 30);
      if (!root.classList.contains('menu-open')) {
        header.classList.toggle('is-hidden', y > 400 && y > lastY + 4);
        if (y < lastY - 4) header.classList.remove('is-hidden');
      }
      root.classList.toggle('header-hidden', header.classList.contains('is-hidden'));
      if (bar) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')';
      }
      lastY = y; ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    var toggle = $('[data-menu-toggle]');
    var menu = $('[data-mobile-nav]');
    if (!toggle || !menu) return;

    function setOpen(open) {
      root.classList.toggle('menu-open', open);
      body.classList.toggle('is-locked', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', String(!open));
      if (open) { var first = $('.mnav__link', menu); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350); }
    }
    toggle.addEventListener('click', function () { setOpen(!root.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { setOpen(false); toggle.focus(); }
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1240 && root.classList.contains('menu-open')) setOpen(false); });
  }

  /* ---------- Page transitions ---------- */
  function initTransitions() {
    var layer = $('[data-transition]');
    if (!layer) return;

    // Entering reveal
    if (root.classList.contains('is-entering')) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          root.classList.add('is-revealing-page');
          layer.classList.add('is-revealing');
          setTimeout(function () {
            root.classList.remove('is-entering', 'is-revealing-page');
            layer.classList.remove('is-revealing');
          }, 900);
        });
      });
    }

    if (reduceMotion) return;

    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download') || a.getAttribute('rel') === 'external') return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.protocol !== location.protocol || a.origin !== location.origin) return;
      if (!/\.html$|\/$/.test(a.pathname)) return;
      // Same page with hash → let the browser scroll
      if (a.pathname === location.pathname && a.hash) return;
      e.preventDefault();
      store('set', 'gy-transition', '1');
      layer.classList.add('is-leaving');
      setTimeout(function () { window.location.href = a.href; }, 620);
    });

    // Back/forward cache: clear leaving state
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { layer.classList.remove('is-leaving'); store('remove', 'gy-transition'); }
    });
  }

  /* ---------- Preloader → dispatch gy:ready when the page can animate in ---------- */
  function initPreloader() {
    var pre = $('.preloader');
    function ready() { window.__gyReady = true; window.dispatchEvent(new Event('gy:ready')); }

    if (!pre || !root.classList.contains('is-preloading')) {
      // Wait for entering transition if present
      setTimeout(ready, root.classList.contains('is-entering') ? 350 : 0);
      return;
    }
    var start = performance.now(), minTime = reduceMotion ? 0 : 1900, done = false;
    function finish() {
      if (done) return;
      done = true;
      var wait = Math.max(0, minTime - (performance.now() - start));
      setTimeout(function () {
        pre.classList.add('is-done');
        store('set', 'gy-visited', '1');
        setTimeout(ready, 250);
        setTimeout(function () { root.classList.remove('is-preloading'); pre.remove(); }, 950);
      }, wait);
    }
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    setTimeout(finish, 5000); // never hold visitors longer than 5s
  }

  /* ---------- Ecosystem interactive diagram ---------- */
  var ECO = {
    oem: { t: 'OEMs', d: 'Electric scooter manufacturers and assemblers who need dependable component supply. GY Electric supports OEM requirements with sourcing, importing and manufacturing-oriented capabilities focused on quality and consistent pricing.' },
    dealers: { t: 'Electric Scooter Dealers', d: 'Showrooms and service workshops that keep customers riding. Dealers rely on GY Electric for a wide range of spare parts suitable for Indian and Chinese electric scooters.' },
    distributors: { t: 'Distributors', d: 'The backbone of our "One District, One Distributor" model. Each district partner becomes the local supply point for dealers, mechanics and retailers in their territory.' },
    traders: { t: 'Spare Parts Traders', d: 'Wholesale and retail spare parts businesses that want a reliable source for EV two-wheeler parts at competitive prices — Best Spares @ Best Prices.' },
    aftersales: { t: 'After-Sales Market', d: 'As India\'s electric two-wheeler fleet grows, so does demand for replacement parts. GY Electric serves the after-sales market so scooters stay on the road longer.' }
  };
  function initEcosystem() {
    var wrap = $('[data-eco]');
    if (!wrap) return;
    var nodes = $$('[data-eco-node]', wrap);
    var flows = $$('[data-eco-flow]', wrap);
    var panel = $('[data-eco-body]');
    var title = $('[data-eco-title]'), text = $('[data-eco-text]'), idx = $('[data-eco-idx]');
    var keys = nodes.map(function (n) { return n.getAttribute('data-eco-node'); });
    var current = -1, timer = null, userTook = false;

    function show(i) {
      if (i === current) return;
      current = i;
      var key = keys[i], data = ECO[key];
      nodes.forEach(function (n, j) { n.classList.toggle('is-active', j === i); n.setAttribute('aria-pressed', String(j === i)); });
      flows.forEach(function (f) { f.classList.toggle('is-active', f.getAttribute('data-eco-flow') === key); });
      if (!panel || !data) return;
      panel.classList.add('is-swapping');
      setTimeout(function () {
        title.textContent = data.t; text.textContent = data.d; idx.textContent = '0' + (i + 1) + ' / 0' + keys.length;
        panel.classList.remove('is-swapping');
      }, reduceMotion ? 0 : 220);
    }
    nodes.forEach(function (n, i) {
      n.addEventListener('click', function () { userTook = true; stop(); show(i); });
      n.addEventListener('mouseenter', function () { userTook = true; stop(); show(i); });
      n.addEventListener('focus', function () { userTook = true; stop(); show(i); });
    });
    function play() { if (userTook || reduceMotion || timer) return; timer = setInterval(function () { show((current + 1) % keys.length); }, 4200); }
    function stop() { clearInterval(timer); timer = null; }
    show(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? play() : stop(); }, { threshold: .35 }).observe(wrap);
    }
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    function run(el) {
      var to = parseFloat(el.getAttribute('data-count'));
      var from = parseFloat(el.getAttribute('data-count-from') || '0');
      var dur = reduceMotion ? 0 : parseFloat(el.getAttribute('data-duration') || '1800');
      var t0 = performance.now();
      (function tick(now) {
        var p = dur ? Math.min((now - t0) / dur, 1) : 1;
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(from + (to - from) * eased);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if (!('IntersectionObserver' in window) || reduceMotion) return; // keep final values from HTML
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: .6 });
    els.forEach(function (el) { el.textContent = el.getAttribute('data-count-from') || '0'; io.observe(el); });
  }

  /* ---------- Feature spotlight (cursor-following glow) ---------- */
  function initSpotlight() {
    if (!window.matchMedia('(hover: hover)').matches) return;
    $$('[data-spotlight]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Sub-navigation active state (infrastructure page) ---------- */
  function initSubnav() {
    var links = $$('[data-subnav] a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) map[t.id] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          var a = map[en.target.id];
          if (a) { a.classList.add('is-active'); a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- Click-to-load Google Map ---------- */
  function initMap() {
    $$('[data-map-load]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = btn.closest('.map-embed');
        var q = (C.address && C.address.mapQuery) || '';
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed';
        iframe.title = 'GY Electric Co. location on Google Maps';
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';
        iframe.setAttribute('allowfullscreen', '');
        box.appendChild(iframe);
        var ph = $('.map-embed__placeholder', box); if (ph) ph.remove();
      });
    });
  }

  /* ---------- Enquiry forms ---------- */
  var RULES = {
    mobile: { re: /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/, msg: 'Enter a valid 10-digit Indian mobile number.' },
    email: { re: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, msg: 'Enter a valid email address.' }
  };
  function validateField(input) {
    var field = input.closest('.field');
    var val = input.value.trim();
    var err = '';
    if (input.required && !val) err = 'This field is required.';
    else if (val) {
      var rule = input.getAttribute('data-validate') || (input.type === 'email' ? 'email' : '');
      var compact = rule === 'mobile' ? val.replace(/[\s-]/g, '') : val;
      if (rule && RULES[rule] && !RULES[rule].re.test(compact)) err = RULES[rule].msg;
      else if (input.minLength > 0 && val.length < input.minLength) err = 'Please enter at least ' + input.minLength + ' characters.';
    }
    if (field) {
      field.classList.toggle('is-invalid', !!err);
      var box = $('.field__error', field);
      if (box) box.textContent = err;
    }
    input.setAttribute('aria-invalid', err ? 'true' : 'false');
    return !err;
  }
  /* WhatsApp message templates — field order and wording as agreed */
  var TEMPLATES = {
    contact: {
      title: 'New Website Enquiry – GY ELECTRIC CO.',
      fields: [['Name', 'name'], ['Mobile', 'mobile'], ['Email', 'email'], ['Company', 'company'], ['Subject', 'subject'], ['Message', 'message']]
    },
    dealer: {
      title: 'New Business Partnership Enquiry – GY ELECTRIC CO.',
      fields: [['Name', 'name'], ['Company', 'company'], ['Mobile', 'mobile'], ['Email', 'email'], ['City', 'city'], ['State', 'state'], ['Business Type', 'business_type'], ['Message', 'message']]
    }
  };
  function formatMobile(v) {
    var d = String(v).replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d.length === 10 ? '+91 ' + d.slice(0, 5) + ' ' + d.slice(5) : String(v).trim();
  }
  function buildMessage(form) {
    var t = TEMPLATES[form.getAttribute('data-form-type')] || TEMPLATES.contact;
    var lines = [t.title];
    t.fields.forEach(function (f) {
      var el = form.elements[f[1]];
      var v = el ? String(el.value).replace(/\s+$/g, '').replace(/^\s+/g, '') : '';
      if (f[1] === 'mobile' && v) v = formatMobile(v);
      lines.push(f[0] + ': ' + (v || 'Not provided'));
    });
    lines.push('Source: ' + ((C.whatsapp && C.whatsapp.source) || 'GY Electric Official Website'));
    return lines.join('\n\n');
  }
  function showStatus(form, type, title, html) {
    var box = $('[data-form-status]', form);
    if (!box) return;
    box.className = 'form-status form-status--' + type + ' is-visible';
    box.innerHTML = '<strong>' + title + '</strong><p>' + html + '</p>';
    box.setAttribute('tabindex', '-1');
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function phonesHTML() {
    return '<span class="phone-inline">' + CT.list.slice(0, 3).map(function (c) {
      return '<a href="' + c.tel + '">' + escapeHTML(c.display) + '</a>';
    }).join('') + '</span>';
  }
  var WA_ICON = '<svg class="wa-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C8.86 3 3.02 8.83 3.02 16c0 2.3.6 4.53 1.74 6.5L3 29l6.68-1.74A13 13 0 0 0 16.04 29C23.2 29 29 23.17 29 16S23.2 3 16.04 3Zm0 23.7c-2 0-3.94-.53-5.64-1.54l-.4-.24-3.96 1.03 1.06-3.86-.26-.4A10.66 10.66 0 0 1 5.36 16c0-5.9 4.8-10.7 10.68-10.7 5.9 0 10.66 4.8 10.66 10.7 0 5.9-4.78 10.7-10.66 10.7Zm5.86-8c-.32-.16-1.9-.94-2.2-1.04-.3-.12-.5-.16-.72.16-.2.32-.82 1.04-1 1.24-.2.22-.38.24-.7.08-.32-.16-1.36-.5-2.58-1.6-.96-.86-1.6-1.9-1.8-2.22-.18-.32-.02-.5.14-.66.14-.14.32-.38.48-.56.16-.2.22-.32.32-.54.1-.22.06-.4-.02-.56-.08-.16-.72-1.74-.98-2.38-.26-.62-.52-.54-.72-.54h-.6c-.22 0-.56.08-.86.4-.3.32-1.12 1.1-1.12 2.68 0 1.58 1.16 3.1 1.32 3.32.16.22 2.26 3.46 5.48 4.84.76.34 1.36.54 1.84.68.76.24 1.46.2 2 .12.62-.08 1.9-.78 2.16-1.52.28-.76.28-1.4.2-1.54-.08-.14-.3-.22-.62-.38Z"/></svg>';

  /* Enquiry forms → validated → formatted WhatsApp message (no backend).
     Opening WhatsApp is NOT a confirmed submission: the visitor must press
     Send in WhatsApp, so no success message is shown. */
  function initForms() {
    $$('form[data-enquiry-form]').forEach(function (form) {
      var inputs = $$('input, select, textarea', form).filter(function (el) { return !el.closest('.field--hp'); });
      inputs.forEach(function (el) {
        el.addEventListener('blur', function () { if (el.value.trim() || el.closest('.field').classList.contains('is-invalid')) validateField(el); });
        el.addEventListener('input', function () { if (el.closest('.field').classList.contains('is-invalid')) validateField(el); });
        el.addEventListener('change', function () { if (el.tagName === 'SELECT') validateField(el); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('[type="submit"]', form);
        if (btn.classList.contains('is-loading')) return;

        var results = inputs.map(validateField);
        var bad = results.filter(function (r) { return !r; }).length;
        if (bad) {
          var firstBad = $('.is-invalid input, .is-invalid select, .is-invalid textarea', form);
          showStatus(form, 'error', 'Please check the form',
            bad === 1 ? 'One field needs your attention — see the highlighted field.' : bad + ' fields need your attention — see the highlighted fields.');
          if (firstBad) firstBad.focus();
          return;
        }
        var hp = $('.field--hp input', form);
        if (hp && hp.value) return; // bot

        var url = waLink(buildMessage(form));
        if (!url) {
          showStatus(form, 'error', 'WhatsApp enquiry is not available yet',
            'Our official WhatsApp number is still being set up, so this enquiry cannot be sent right now. Please call our team on ' + phonesHTML());
          return;
        }

        // Processing state, then hand over to WhatsApp
        btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
        showStatus(form, 'info', 'Your enquiry is ready',
          'Your enquiry is ready. Please send the pre-filled WhatsApp message to complete your submission.' +
          '</p><p class="form-status__note">WhatsApp opens in a new tab or in the WhatsApp app. Your enquiry is only delivered after you press <b>Send</b> in WhatsApp.</p>' +
          '<p><a class="btn btn--whatsapp btn--sm" href="' + url + '" target="_blank" rel="noopener" data-wa-open>' + WA_ICON + '<span>Open WhatsApp</span></a>');
        var win = null;
        try { win = window.open(url, '_blank'); } catch (err) { win = null; }
        if (win) { try { win.opener = null; } catch (err) { /* cross-origin */ } }
        else {
          // Pop-up blocked: the "Open WhatsApp" button in the message is the way through
          var note = $('.form-status__note', form);
          if (note) note.innerHTML = 'Your browser blocked WhatsApp from opening automatically. Tap <b>Open WhatsApp</b> below, then press <b>Send</b> in WhatsApp.';
        }
        setTimeout(function () { btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy'); }, 1600);
      });
    });
  }

  /* WhatsApp buttons without a configured number → explain instead of opening an invalid link */
  function initWhatsAppNotice() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-wa-missing]');
      if (!a) return;
      e.preventDefault();
      toast('WhatsApp is not available yet', 'Our official WhatsApp number is being set up. Please call us on ' + phonesHTML());
    });
  }
  var toastTimer;
  function toast(title, html) {
    var t = $('[data-toast]');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast'; t.setAttribute('data-toast', ''); t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.innerHTML = '<button class="toast__close" type="button" aria-label="Close message">&times;</button><strong>' + title + '</strong><p>' + html + '</p>';
    $('.toast__close', t).addEventListener('click', function () { t.classList.remove('is-visible'); });
    requestAnimationFrame(function () { t.classList.add('is-visible'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-visible'); }, 7000);
  }

  /* Floating WhatsApp button: keep it clear of forms (small screens) and the footer "back to top" button */
  function initWaFloat() {
    var fl = $('.wa-float');
    if (!fl || !('IntersectionObserver' in window)) return;
    var forms = $$('form[data-enquiry-form]');
    var small = window.matchMedia('(max-width: 860px)');
    var formVisible = false;
    if (forms.length) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { x.target.__vis = x.isIntersecting; });
        formVisible = forms.some(function (f) { return f.__vis; });
        fl.classList.toggle('is-tucked', formVisible && small.matches);
      }, { threshold: 0.05 });
      forms.forEach(function (f) { io.observe(f); });
    }
    // Near the page end, lift the button just enough to clear the footer "back to top" button
    var top = $('.to-top'), fb = $('.footer-bottom'), near = false, tick = false;
    function lift() {
      tick = false;
      var need = 0;
      if (near && top) {
        var t = top.getBoundingClientRect();
        var cs = getComputedStyle(fl);
        var h = fl.offsetHeight, bottom = window.innerHeight - parseFloat(cs.bottom), right = window.innerWidth - parseFloat(cs.right);
        var overlapX = t.right > right - fl.offsetWidth - 8 && t.left < right + 8;
        if (overlapX && t.bottom > bottom - h - 12) need = Math.max(0, bottom - t.top + 12);
      }
      fl.style.setProperty('--wa-lift', need + 'px');
    }
    function queue() { if (!tick) { tick = true; requestAnimationFrame(lift); } }
    if (fb) {
      new IntersectionObserver(function (en) { near = en[0].isIntersecting; queue(); }, { rootMargin: '0px 0px 120px 0px' }).observe(fb);
      window.addEventListener('scroll', function () { if (near) queue(); }, { passive: true });
      window.addEventListener('resize', queue);
    }
  }

  /* ---------- Misc ---------- */
  function initMisc() {
    $$('[data-to-top]').forEach(function (b) {
      b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('[data-years-since]').forEach(function (el) {
      var y = new Date().getFullYear() - parseInt(el.getAttribute('data-years-since'), 10);
      el.textContent = y > 0 ? y + '+' : '1';
    });
  }

  /* ---------- Boot ---------- */
  applyConfig();
  renderIcons();
  initHeader();
  initMobileMenu();
  initTransitions();
  initEcosystem();
  initCounters();
  initSpotlight();
  initSubnav();
  initMap();
  initForms();
  initWhatsAppNotice();
  initWaFloat();
  initMisc();
  initPreloader();
  // Icons inserted later (phone list etc.)
  renderIcons();
})();
