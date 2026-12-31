/* =====================================================================
   GY ELECTRIC — Reusable layout components
   Renders the header, mobile menu, footer, floating WhatsApp button,
   page-transition layer and scroll-progress bar on every page.
   Usage in HTML:  <div id="site-header"></div> ... <div id="site-footer"></div>
   Active link is taken from <body data-page="...">.
   ===================================================================== */
(function () {
  'use strict';

  var C = window.GY_CONFIG || {};
  /* Contact numbers from js/config.js → normalised once, shared with main.js.
     A number is only used if its international form is a valid Indian
     mobile (91 + 10 digits starting 6–9). WhatsApp links are created only
     for numbers explicitly marked whatsappEnabled: true. */
  var contacts = (C.contacts || (C.phones || []).map(function (p) { return { display: p }; })).map(function (c) {
    if (typeof c === 'string') c = { display: c };
    var d = String(c.phone || c.display || '').replace(/\D/g, '');
    if (d.length === 10) d = '91' + d;
    var ok = /^91[6-9]\d{9}$/.test(d);
    return ok ? { display: String(c.display || d), phone: d, tel: 'tel:+' + d, wa: c.whatsappEnabled === true ? 'https://wa.me/' + d : '' } : null;
  }).filter(Boolean);
  var page = document.body.getAttribute('data-page') || '';

  var NAV = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'about', label: 'About Us', href: 'about.html' },
    { id: 'infrastructure', label: 'Infrastructure', href: 'infrastructure.html' },
    { id: 'business', label: 'Our Business', href: 'business.html' },
    { id: 'products', label: 'Products Catalogue', href: 'products.html' },
    { id: 'dealers', label: 'Become a Distributor', href: 'dealers.html' },
    { id: 'contact', label: 'Contact Us', href: 'contact.html' }
  ];


  /* WhatsApp glyph (brand icon — not available in Lucide) */
  var waSvg = '<svg class="wa-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.04 3C8.86 3 3.02 8.83 3.02 16c0 2.3.6 4.53 1.74 6.5L3 29l6.68-1.74A13 13 0 0 0 16.04 29C23.2 29 29 23.17 29 16S23.2 3 16.04 3Zm0 23.7c-2 0-3.94-.53-5.64-1.54l-.4-.24-3.96 1.03 1.06-3.86-.26-.4A10.66 10.66 0 0 1 5.36 16c0-5.9 4.8-10.7 10.68-10.7 5.9 0 10.66 4.8 10.66 10.7 0 5.9-4.78 10.7-10.66 10.7Zm5.86-8c-.32-.16-1.9-.94-2.2-1.04-.3-.12-.5-.16-.72.16-.2.32-.82 1.04-1 1.24-.2.22-.38.24-.7.08-.32-.16-1.36-.5-2.58-1.6-.96-.86-1.6-1.9-1.8-2.22-.18-.32-.02-.5.14-.66.14-.14.32-.38.48-.56.16-.2.22-.32.32-.54.1-.22.06-.4-.02-.56-.08-.16-.72-1.74-.98-2.38-.26-.62-.52-.54-.72-.54h-.6c-.22 0-.56.08-.86.4-.3.32-1.12 1.1-1.12 2.68 0 1.58 1.16 3.1 1.32 3.32.16.22 2.26 3.46 5.48 4.84.76.34 1.36.54 1.84.68.76.24 1.46.2 2 .12.62-.08 1.9-.78 2.16-1.52.28-.76.28-1.4.2-1.54-.08-.14-.3-.22-.62-.38Z"/></svg>';

  function esc(t) { return String(t).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  /* One number = call link (phone icon + number) + WhatsApp icon button when verified. */
  function contactHTML(c, opts) {
    opts = opts || {};
    var n = esc(c.display);
    return '<a class="cnum__call" href="' + c.tel + '" aria-label="Call ' + n + '">' +
        '<i data-lucide="' + (opts.icon || 'phone') + '" aria-hidden="true"></i><span class="cnum__num">' + n + (opts.extra || '') + '</span></a>' +
      (c.wa ? '<a class="cnum__wa" href="' + c.wa + '" target="_blank" rel="noopener" aria-label="WhatsApp ' + n + '" title="WhatsApp ' + n + '">' + waSvg + '</a>' : '');
  }
  window.GY_CONTACTS = { list: contacts, html: contactHTML, waSvg: waSvg };

  /* Catalogue PDF — one original file, path from js/config.js */
  var CAT = C.catalogue || {};
  var pdf = CAT.pdf || 'assets/Inner%20%20page%20Catlouge%2016-12-2026.pdf';
  var pdfLabel = CAT.label || 'Download Full Catalogue';
  var pdfAttrs = ' href="' + pdf + '" download data-catalogue-link';

  var logo =
    '<picture>' +
      '<source srcset="assets/images/logo-240.webp" type="image/webp">' +
      '<img src="assets/images/logo-240.png" alt="GY Electric Co. logo" width="240" height="179" decoding="async">' +
    '</picture>';

  /* ---------- Header ---------- */
  var navLinks = NAV.map(function (l) {
    var active = l.id === page;
    return '<li><a class="nav__link' + (active ? ' is-active' : '') + '" href="' + l.href + '"' +
      (active ? ' aria-current="page"' : '') + '><span>' + l.label + '</span></a></li>';
  }).join('');

  var mobileLinks = NAV.map(function (l, i) {
    var active = l.id === page;
    return '<li><a class="mnav__link' + (active ? ' is-active' : '') + '" href="' + l.href + '"' +
      (active ? ' aria-current="page"' : '') + '><small>0' + (i + 1) + '</small><span>' + l.label + '</span></a></li>';
  }).join('');

  var header =
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<div class="scroll-progress" aria-hidden="true"><span></span></div>' +
    '<header class="site-header" data-header>' +
      '<nav class="nav container" aria-label="Primary">' +
        '<a class="nav__logo" href="index.html" aria-label="GY Electric Co. — Home">' + logo + '</a>' +
        '<ul class="nav__menu">' + navLinks + '</ul>' +
        '<div class="nav__actions">' +
          '<a class="nav__pdf"' + pdfAttrs + ' title="' + pdfLabel + ' (PDF)"><i data-lucide="file-down" aria-hidden="true"></i><span class="nav__pdf-text">Catalogue</span><span class="sr-only">' + pdfLabel + ' (PDF)</span></a>' +
          '<a class="btn btn--primary btn--sm nav__cta" href="contact.html#enquiry"><span>Business Enquiry</span><i data-lucide="arrow-up-right" aria-hidden="true"></i></a>' +
          '<button class="nav__toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav" data-menu-toggle>' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</nav>' +
    '</header>' +
    '<div class="mnav" id="mobile-nav" data-mobile-nav aria-hidden="true">' +
      '<div class="mnav__bg" aria-hidden="true"></div>' +
      '<div class="mnav__inner container">' +
        '<ul class="mnav__list">' + mobileLinks + '</ul>' +
        '<div class="mnav__foot">' +
          '<a class="btn btn--primary" href="contact.html#enquiry"><span>Business Enquiry</span><i data-lucide="arrow-right" aria-hidden="true"></i></a>' +
          '<a class="btn btn--light"' + pdfAttrs + '><span>' + pdfLabel + '</span><i data-lucide="download" aria-hidden="true"></i></a>' +
          (contacts[0] ? '<div class="cnum cnum--mnav">' + contactHTML(contacts[0]) + '</div>' : '') +
          '<p class="mnav__motto">' + (C.company ? C.company.motto : '') + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  /* ---------- Footer ---------- */
  var phoneItems = contacts.slice(0, 4).map(function (c) {
    return '<li class="cnum">' + contactHTML(c) + '</li>';
  }).join('');

  var addr = (C.address && C.address.lines) ? C.address.lines.join('<br>') : '';
  var year = new Date().getFullYear();

  var footer =
    '<footer class="site-footer">' +
      '<div class="site-footer__glow" aria-hidden="true"></div>' +
      '<div class="container">' +
        '<div class="footer-top">' +
          '<p class="footer-top__title">Best Spares <span class="text-red">@</span> Best Prices</p>' +
          '<a class="btn btn--primary" href="dealers.html"><span>Become a Distributor</span><i data-lucide="arrow-right" aria-hidden="true"></i></a>' +
        '</div>' +
        '<div class="footer-cat">' +
          '<span class="footer-cat__icon" aria-hidden="true"><i data-lucide="book-open" aria-hidden="true"></i></span>' +
          '<div class="footer-cat__text">' +
            '<h2 class="footer-cat__title">Explore Our Complete Range</h2>' +
            '<p>Download the GY Electric product catalogue.' + (CAT.meta ? ' <small>' + CAT.meta + '</small>' : '') + '</p>' +
          '</div>' +
          '<div class="footer-cat__actions">' +
            '<a class="btn btn--white btn--sm"' + pdfAttrs + '><span>Download PDF Catalogue</span><i data-lucide="download" aria-hidden="true"></i></a>' +
            '<a class="link-arrow" href="products.html">View all products <i data-lucide="arrow-right" aria-hidden="true"></i></a>' +
          '</div>' +
        '</div>' +
        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="footer-brand__logo" href="index.html" aria-label="GY Electric Co. — Home">' + logo + '</a>' +
            '<p>GY Electric Co. is an importer, manufacturer and trader of electric scooter spare parts, established in 2022 and serving the Indian electric two-wheeler market. A sister concern of CY International Pvt. Ltd.</p>' +
            '<a class="btn btn--whatsapp btn--sm" href="#" data-whatsapp target="_blank" rel="noopener">' + waSvg + '<span>WhatsApp Us</span></a>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h2 class="footer-col__title">Company</h2>' +
            '<ul>' +
              '<li><a href="index.html">Home</a></li>' +
              '<li><a href="about.html">About Us</a></li>' +
              '<li><a href="infrastructure.html">Infrastructure</a></li>' +
              '<li><a href="business.html">Our Business</a></li>' +
              '<li><a href="products.html">Products Catalogue</a></li>' +
              '<li><a' + pdfAttrs + '>' + pdfLabel + '</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h2 class="footer-col__title">Partner</h2>' +
            '<ul>' +
              '<li><a href="dealers.html">Become a Distributor</a></li>' +
              '<li><a href="dealers.html#partner-form">Dealer Enquiry</a></li>' +
              '<li><a href="contact.html#enquiry">Business Enquiry</a></li>' +
              '<li><a href="contact.html">Contact Us</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer-col footer-col--contact">' +
            '<h2 class="footer-col__title">Reach Us</h2>' +
            '<address><i data-lucide="map-pin" aria-hidden="true"></i><span>' + addr + '</span></address>' +
            '<ul class="footer-phones">' + phoneItems + '</ul>' +
            '<a class="footer-more" href="contact.html#call">All contact numbers <i data-lucide="arrow-right" aria-hidden="true"></i></a>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<p>&copy; ' + year + ' GY Electric Co. All rights reserved.</p>' +
          '<p>Importer · Manufacturer · Trader of Electric Scooter Spare Parts</p>' +
          '<div class="footer-bottom__end">' +
            '<p class="footer-credit">Designed &amp; Developed by <a href="https://webincoder.com/" target="_blank" rel="noopener noreferrer nofollow" aria-label="Webincoder (opens in a new tab)">Webincoder</a></p>' +
            '<button class="to-top" type="button" data-to-top aria-label="Back to top"><i data-lucide="arrow-up" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="footer-wordmark" aria-hidden="true">GY ELECTRIC</p>' +
    '</footer>' +
    '<a class="wa-float" href="#" data-whatsapp target="_blank" rel="noopener" aria-label="Chat with GY Electric on WhatsApp">' +
      waSvg + '<span class="wa-float__label" aria-hidden="true">Chat on WhatsApp</span>' +
    '</a>' +
    '<div class="page-transition" aria-hidden="true" data-transition>' +
      '<div class="page-transition__panel"></div>' +
      '<div class="page-transition__panel page-transition__panel--red"></div>' +
      '<img class="page-transition__logo" src="assets/images/logo-240.png" alt="" width="240" height="179">' +
    '</div>';

  var h = document.getElementById('site-header');
  var f = document.getElementById('site-footer');
  if (h) h.outerHTML = header;
  if (f) f.outerHTML = footer;
})();
