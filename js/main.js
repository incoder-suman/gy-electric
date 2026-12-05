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
  function telHref(n) { return 'tel:+91' + String(n).replace(/\D/g, ''); }
  function waNumber() { return ((C.whatsapp && C.whatsapp.number) || '').replace(/\D/g, ''); }
  function waLink(text) {
    var n = waNumber();
    return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(text || (C.whatsapp && C.whatsapp.defaultMessage) || '') : '';
  }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Icons ---------- */
  function renderIcons() { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons(); }

  /* ---------- Config-driven content ---------- */
  function applyConfig() {
    var phones = C.phones || [];

    // WhatsApp buttons: shown only when an official number is configured
    var wa = waLink();
    $$('[data-whatsapp]').forEach(function (el) {
      if (!wa) { el.hidden = true; return; }
      var msg = el.getAttribute('data-whatsapp');
      el.href = waLink(msg || undefined);
      el.hidden = false;
    });
    $$('[data-whatsapp-fallback]').forEach(function (el) { el.hidden = !!wa; });
    if (!wa && window.console) console.info('[GY Electric] WhatsApp buttons hidden: set GY_CONFIG.whatsapp.number in js/config.js');

    // Full phone list (contact page)
    $$('[data-phone-list]').forEach(function (list) {
      list.innerHTML = phones.map(function (p, i) {
        return '<li><a href="' + telHref(p) + '" aria-label="Call ' + p + '"><span>' + p + ' ' +
          (i === 0 ? '<small>Primary</small>' : '') + '</span><i data-lucide="phone-call" aria-hidden="true"></i></a></li>';
      }).join('');
    });
    $$('[data-phone-primary]').forEach(function (el) {
      if (!phones[0]) return;
      el.href = telHref(phones[0]);
      var t = $('[data-phone-text]', el); if (t) t.textContent = phones[0];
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
    window.addEventListener('resize', function () { if (window.innerWidth > 1100 && root.classList.contains('menu-open')) setOpen(false); });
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
  function buildMessage(form) {
    var lines = ['*' + (form.getAttribute('data-form-name') || 'Website Enquiry') + '* — GY Electric website', ''];
    $$('input, select, textarea', form).forEach(function (el) {
      if (!el.name || el.type === 'hidden' || el.closest('.field--hp') || !el.value.trim()) return;
      var label = $('label[for="' + el.id + '"]', form);
      var name = label ? label.textContent.replace('*', '').trim() : el.name;
      lines.push(name + ': ' + el.value.trim());
    });
    return lines.join('\n');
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
    return '<span class="phone-inline">' + (C.phones || []).slice(0, 3).map(function (p) {
      return '<a href="' + telHref(p) + '">' + escapeHTML(p) + '</a>';
    }).join('') + '</span>';
  }
  function initForms() {
    $$('form[data-enquiry-form]').forEach(function (form) {
      var inputs = $$('input, select, textarea', form).filter(function (el) { return !el.closest('.field--hp'); });
      inputs.forEach(function (el) {
        el.addEventListener('blur', function () { if (el.value.trim() || el.closest('.field').classList.contains('is-invalid')) validateField(el); });
        el.addEventListener('input', function () { if (el.closest('.field').classList.contains('is-invalid')) validateField(el); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = inputs.map(validateField).every(Boolean);
        if (!ok) {
          var firstBad = $('.is-invalid input, .is-invalid select, .is-invalid textarea', form);
          if (firstBad) firstBad.focus();
          return;
        }
        var hp = $('.field--hp input', form);
        if (hp && hp.value) return; // bot

        var btn = $('[type="submit"]', form);
        var endpoint = C.forms && C.forms.endpoint;
        var message = buildMessage(form);

        if (endpoint) {
          btn.classList.add('is-loading'); btn.disabled = true;
          var fd = new FormData(form);
          fd.append('_subject', form.getAttribute('data-form-name') || 'Website Enquiry');
          fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
            .then(function (r) {
              if (!r.ok) throw new Error(r.status);
              form.reset();
              showStatus(form, 'success', 'Thank you — enquiry received', 'Our team will contact you shortly. For urgent requirements, call ' + phonesHTML());
            })
            .catch(function () {
              showStatus(form, 'error', 'Could not send your enquiry', 'Please try again, or call us directly: ' + phonesHTML());
            })
            .then(function () { btn.classList.remove('is-loading'); btn.disabled = false; });
          return;
        }

        var wa = waLink(message);
        if (wa) {
          window.open(wa, '_blank', 'noopener');
          showStatus(form, 'success', 'Almost done — send it on WhatsApp', 'Your enquiry details have been opened in WhatsApp. Press send to deliver them to our team. You can also call ' + phonesHTML());
          return;
        }

        // No backend configured: guide the visitor to call
        showStatus(form, 'info', 'Please call us to complete your enquiry', 'Our online enquiry service is being set up. Please call our team with your details on ' + phonesHTML());
      });
    });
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
  initMisc();
  initPreloader();
  // Icons inserted later (phone list etc.)
  renderIcons();
})();
