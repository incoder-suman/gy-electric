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
  var phones = C.phones || [];
  var page = document.body.getAttribute('data-page') || '';

  var NAV = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'about', label: 'About Us', href: 'about.html' },
    { id: 'infrastructure', label: 'Infrastructure', href: 'infrastructure.html' },
    { id: 'business', label: 'Our Business', href: 'business.html' },
    { id: 'dealers', label: 'Become a Distributor', href: 'dealers.html' },
    { id: 'contact', label: 'Contact Us', href: 'contact.html' }
  ];

  function tel(n) { return 'tel:+91' + String(n).replace(/\D/g, ''); }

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
          (phones[0] ? '<a class="mnav__phone" href="' + tel(phones[0]) + '"><i data-lucide="phone" aria-hidden="true"></i>' + phones[0] + '</a>' : '') +
          '<p class="mnav__motto">' + (C.company ? C.company.motto : '') + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  /* ---------- Footer ---------- */
  var phoneItems = phones.slice(0, 4).map(function (p) {
    return '<li><a href="' + tel(p) + '"><i data-lucide="phone" aria-hidden="true"></i>' + p + '</a></li>';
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
        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="footer-brand__logo" href="index.html" aria-label="GY Electric Co. — Home">' + logo + '</a>' +
            '<p>GY Electric Co. is an importer, manufacturer and trader of electric scooter spare parts, established in 2022 and serving the Indian electric two-wheeler market. A sister concern of CY International Pvt. Ltd.</p>' +
            '<a class="btn btn--whatsapp btn--sm" href="#" data-whatsapp target="_blank" rel="noopener" hidden><i data-lucide="message-circle" aria-hidden="true"></i><span>WhatsApp Us</span></a>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h2 class="footer-col__title">Company</h2>' +
            '<ul>' +
              '<li><a href="index.html">Home</a></li>' +
              '<li><a href="about.html">About Us</a></li>' +
              '<li><a href="infrastructure.html">Infrastructure</a></li>' +
              '<li><a href="business.html">Our Business</a></li>' +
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
          '<button class="to-top" type="button" data-to-top aria-label="Back to top"><i data-lucide="arrow-up" aria-hidden="true"></i></button>' +
        '</div>' +
      '</div>' +
      '<p class="footer-wordmark" aria-hidden="true">GY ELECTRIC</p>' +
    '</footer>' +
    '<a class="wa-float" href="#" data-whatsapp target="_blank" rel="noopener" aria-label="Chat with GY Electric on WhatsApp" hidden>' +
      '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C8.86 3 3.02 8.83 3.02 16c0 2.3.6 4.53 1.74 6.5L3 29l6.68-1.74A13 13 0 0 0 16.04 29C23.2 29 29 23.17 29 16S23.2 3 16.04 3Zm0 23.7c-2 0-3.94-.53-5.64-1.54l-.4-.24-3.96 1.03 1.06-3.86-.26-.4A10.66 10.66 0 0 1 5.36 16c0-5.9 4.8-10.7 10.68-10.7 5.9 0 10.66 4.8 10.66 10.7 0 5.9-4.78 10.7-10.66 10.7Zm5.86-8c-.32-.16-1.9-.94-2.2-1.04-.3-.12-.5-.16-.72.16-.2.32-.82 1.04-1 1.24-.2.22-.38.24-.7.08-.32-.16-1.36-.5-2.58-1.6-.96-.86-1.6-1.9-1.8-2.22-.18-.32-.02-.5.14-.66.14-.14.32-.38.48-.56.16-.2.22-.32.32-.54.1-.22.06-.4-.02-.56-.08-.16-.72-1.74-.98-2.38-.26-.62-.52-.54-.72-.54h-.6c-.22 0-.56.08-.86.4-.3.32-1.12 1.1-1.12 2.68 0 1.58 1.16 3.1 1.32 3.32.16.22 2.26 3.46 5.48 4.84.76.34 1.36.54 1.84.68.76.24 1.46.2 2 .12.62-.08 1.9-.78 2.16-1.52.28-.76.28-1.4.2-1.54-.08-.14-.3-.22-.62-.38Z"/></svg>' +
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
