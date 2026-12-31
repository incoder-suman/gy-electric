/* =====================================================================
   GY ELECTRIC — Product catalogue (products.html)
   Renders every product from js/products-data.js once, then filters by
   toggling `hidden` only on cards whose visibility changes.
   Features: instant search · category filters · result count ·
   clear filters · no-results state · URL state (?category=&q=) ·
   lazy images with placeholders · details modal with prev/next.
   ===================================================================== */
(function () {
  'use strict';

  var DATA = window.GY_PRODUCTS;
  var wrap = document.querySelector('[data-catalog]');
  if (!wrap || !DATA) return;

  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var results = $('[data-cat-results]', wrap);
  var chipsBox = $('[data-cat-chips]', wrap);
  var input = $('[data-cat-search]', wrap);
  var clearSearchBtn = $('[data-cat-clear-search]', wrap);
  var resetBtn = $('[data-cat-reset]', wrap);
  var emptyBox = $('[data-cat-empty]', wrap);
  var countEl = $('[data-cat-count]', wrap);
  var TOTAL = DATA.products.length;
  var catById = {};
  DATA.categories.forEach(function (c, i) { c.index = i; catById[c.id] = c; });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* Page-level totals (hero) */
  document.querySelectorAll('[data-cat-total]').forEach(function (el) { el.textContent = TOTAL; });
  document.querySelectorAll('[data-cat-cats]').forEach(function (el) { el.textContent = DATA.categories.length; });

  /* ---------- Render chips ---------- */
  chipsBox.innerHTML =
    '<button class="cat-chip" type="button" data-cat="all" aria-pressed="true">All Products <small>' + TOTAL + '</small></button>' +
    DATA.categories.map(function (c) {
      return '<button class="cat-chip" type="button" data-cat="' + c.id + '" aria-pressed="false">' + esc(c.name) + ' <small>' + c.count + '</small></button>';
    }).join('');
  var chips = Array.prototype.slice.call(chipsBox.querySelectorAll('.cat-chip'));

  /* ---------- Render groups + cards ---------- */
  var html = DATA.categories.map(function (c) {
    var items = DATA.products.filter(function (p) { return p.category === c.id; });
    return '<section class="cat-group" data-group="' + c.id + '" aria-labelledby="g-' + c.id + '">' +
      '<header class="cat-group__head">' +
        '<span class="cat-group__idx">' + pad(c.index + 1) + '</span>' +
        '<h3 class="cat-group__title" id="g-' + c.id + '">' + esc(c.name) + '</h3>' +
        '<span class="cat-group__count" data-group-count>' + items.length + ' products</span>' +
      '</header>' +
      '<ul class="pgrid" role="list">' +
        items.map(function (p) {
          return '<li class="pcard" data-pid="' + p.id + '">' +
            '<button class="pcard__btn" type="button" aria-haspopup="dialog">' +
              '<span class="pcard__media"><img src="' + p.image + '" alt="' + esc(p.name) + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"></span>' +
              '<span class="pcard__body">' +
                '<span class="pcard__cat">' + esc(c.name) + '</span>' +
                '<span class="pcard__name">' + esc(p.name) + '</span>' +
                (p.group ? '<span class="pcard__group">' + esc(p.group) + '</span>' : '') +
                '<span class="pcard__meta"><span>Catalogue p. ' + p.cataloguePage + '</span><span class="pcard__more">Details</span></span>' +
              '</span>' +
            '</button>' +
          '</li>';
        }).join('') +
      '</ul>' +
    '</section>';
  }).join('');
  results.innerHTML = html;

  /* Index products → DOM, with search text */
  var byId = {};
  var entries = DATA.products.map(function (p) {
    var el = results.querySelector('[data-pid="' + p.id + '"]');
    // Search by product name (plus the catalogue sub-heading, e.g. "Lithium Battery Charger 6AMP")
    var hay = ' ' + norm(p.name + ' ' + (p.group || '')) + ' ';
    var e = { p: p, el: el, hay: hay, compact: hay.replace(/[\s.]+/g, ''), visible: true };
    byId[p.id] = e;
    return e;
  });
  var groups = Array.prototype.slice.call(results.querySelectorAll('[data-group]')).map(function (g) {
    return { el: g, id: g.getAttribute('data-group'), countEl: g.querySelector('[data-group-count]'), total: catById[g.getAttribute('data-group')].count, visible: true };
  });

  /* ---------- Image placeholders ---------- */
  function loaded(img) { var m = img.parentNode; if (m) m.classList.add('is-loaded'); }
  results.addEventListener('load', function (e) { if (e.target.tagName === 'IMG') loaded(e.target); }, true);
  results.addEventListener('error', function (e) {
    if (e.target.tagName === 'IMG') { var m = e.target.parentNode; m.classList.add('is-loaded', 'is-error'); }
  }, true);
  Array.prototype.forEach.call(results.querySelectorAll('img'), function (img) { if (img.complete && img.naturalWidth) loaded(img); });

  /* ---------- Filtering ---------- */
  var state = { q: '', cat: 'all' };

  /* Phrase match first ("6 amp", "123/p", "lock set" → LOCKSET via the
     space-less form). If no product contains the phrase, fall back to
     matching every word as a word prefix, in any order ("pad ola"). */
  function phraseMatch(e, q) {
    return e.hay.indexOf(' ' + q) !== -1 || (q.length > 2 && e.compact.indexOf(q.replace(/[\s.]+/g, '')) !== -1);
  }
  function wordsMatch(e, tokens) {
    for (var i = 0; i < tokens.length; i++) {
      if (e.hay.indexOf(' ' + tokens[i]) === -1) return false;
    }
    return true;
  }
  function searchSet(raw) {
    var q = norm(raw);
    if (!q) return null;
    var hit = {}, any = false;
    entries.forEach(function (e) { if (phraseMatch(e, q)) { hit[e.p.id] = true; any = true; } });
    if (any) return hit;
    var tokens = q.split(' ');
    entries.forEach(function (e) { if (wordsMatch(e, tokens)) hit[e.p.id] = true; });
    return hit;
  }

  function apply(opts) {
    opts = opts || {};
    var hits = searchSet(state.q);
    var shown = 0;
    var perGroup = {};
    entries.forEach(function (e) {
      var v = (state.cat === 'all' || e.p.category === state.cat) && (!hits || hits[e.p.id] === true);
      if (v !== e.visible) { e.el.hidden = !v; e.visible = v; }
      if (v) { shown++; perGroup[e.p.category] = (perGroup[e.p.category] || 0) + 1; }
    });
    groups.forEach(function (g) {
      var n = perGroup[g.id] || 0;
      var v = n > 0;
      if (v !== g.visible) { g.el.hidden = !v; g.visible = v; }
      if (v) g.countEl.textContent = (n === g.total ? n : n + ' of ' + g.total) + (g.total === 1 ? ' product' : ' products');
    });

    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === state.cat)); });
    var catName = state.cat !== 'all' ? catById[state.cat].name : '';
    countEl.innerHTML = 'Showing <b>' + shown + '</b> of ' + TOTAL + ' products' +
      (catName ? ' in ' + esc(catName) : '') + (state.q ? ' for “' + esc(state.q.trim()) + '”' : '');
    emptyBox.hidden = shown > 0;
    clearSearchBtn.hidden = !state.q;
    resetBtn.disabled = !state.q && state.cat === 'all';

    if (!opts.noUrl) syncUrl();
  }

  function syncUrl() {
    if (!window.history || !history.replaceState) return;
    var params = [];
    if (state.cat !== 'all') params.push('category=' + encodeURIComponent(state.cat));
    if (state.q.trim()) params.push('q=' + encodeURIComponent(state.q.trim()));
    var url = location.pathname + (params.length ? '?' + params.join('&') : '') + location.hash;
    try { history.replaceState(null, '', url); } catch (err) { /* file:// */ }
  }

  function scrollToResults() {
    var top = wrap.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top + 4) window.scrollTo({ top: top, behavior: 'auto' });
  }

  function setCat(id, scroll) {
    state.cat = catById[id] ? id : 'all';
    apply();
    if (scroll) scrollToResults();
    var active = chips.filter(function (c) { return c.getAttribute('data-cat') === state.cat; })[0];
    if (active && active.scrollIntoView) {
      var r = active.getBoundingClientRect(), b = chipsBox.getBoundingClientRect();
      if (r.left < b.left || r.right > b.right) chipsBox.scrollLeft += r.left - b.left - 24;
    }
  }

  function reset() {
    state.q = ''; state.cat = 'all'; input.value = '';
    apply(); scrollToResults();
  }

  chipsBox.addEventListener('click', function (e) {
    var chip = e.target.closest('.cat-chip');
    if (chip) setCat(chip.getAttribute('data-cat'), true);
  });
  var raf = 0;
  input.addEventListener('input', function () {
    state.q = input.value;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { apply(); });
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; state.q = ''; apply(); }
    if (e.key === 'Enter') { e.preventDefault(); input.blur(); scrollToResults(); }
  });
  clearSearchBtn.addEventListener('click', function () { input.value = ''; state.q = ''; apply(); input.focus(); });
  resetBtn.addEventListener('click', reset);
  $('[data-cat-reset-empty]', wrap).addEventListener('click', function () { reset(); input.focus({ preventScroll: true }); });

  /* Same-page category links (hero mosaic) — filter without reloading */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="products.html?category="]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var m = a.getAttribute('href').match(/category=([a-z0-9-]+)/);
    if (!m) return;
    e.preventDefault();
    e.stopPropagation();
    state.q = ''; input.value = '';
    setCat(m[1]);
    var top = wrap.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, true);

  /* Initial state from URL */
  (function () {
    var qs = location.search.replace(/^\?/, '').split('&');
    qs.forEach(function (kv) {
      var p = kv.split('=');
      var k = p[0], v = decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
      if (k === 'category' && catById[v]) state.cat = v;
      if (k === 'q') { state.q = v; input.value = v; }
    });
    apply({ noUrl: true });
  })();

  /* ---------- Details modal ---------- */
  var modal = document.querySelector('[data-pmodal]');
  if (!modal) return;
  var mImg = $('[data-pmodal-img]', modal);
  var current = null, opener = null;

  function fill(e) {
    current = e;
    var p = e.p, c = catById[p.category];
    mImg.src = p.image; mImg.alt = p.name; mImg.width = p.w; mImg.height = p.h;
    $('[data-pmodal-name]', modal).textContent = p.name;
    $('[data-pmodal-cat]', modal).textContent = c.name;
    $('[data-pmodal-cat2]', modal).textContent = c.name;
    $('[data-pmodal-page]', modal).textContent = 'Page ' + p.cataloguePage + ' of the product catalogue PDF';
    var gr = $('[data-pmodal-group-row]', modal);
    gr.hidden = !p.group;
    $('[data-pmodal-group]', modal).textContent = p.group || '';
  }
  function visibleList() { return entries.filter(function (e) { return e.visible; }); }
  function step(dir) {
    var list = visibleList();
    if (!list.length || !current) return;
    var i = list.indexOf(current);
    fill(list[(i + dir + list.length) % list.length]);
  }
  function open(e, btn) {
    fill(e); opener = btn;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    document.documentElement.classList.add('is-modal-open');
  }
  function close() {
    if (typeof modal.close === 'function' && modal.open) modal.close(); else modal.removeAttribute('open');
  }
  modal.addEventListener('close', function () {
    document.documentElement.classList.remove('is-modal-open');
    if (opener) opener.focus({ preventScroll: true });
  });
  results.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.pcard__btn');
    if (!btn) return;
    var e = byId[btn.parentNode.getAttribute('data-pid')];
    if (e) open(e, btn);
  });
  $('[data-pmodal-close]', modal).addEventListener('click', close);
  $('[data-pmodal-prev]', modal).addEventListener('click', function () { step(-1); });
  $('[data-pmodal-next]', modal).addEventListener('click', function () { step(1); });
  modal.addEventListener('click', function (ev) { if (ev.target === modal) close(); });
  modal.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowLeft') step(-1);
    if (ev.key === 'ArrowRight') step(1);
  });
})();
