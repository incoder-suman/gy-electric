/* =====================================================================
   GY ELECTRIC CO. — CENTRAL SITE CONFIGURATION
   ---------------------------------------------------------------------
   Edit ONLY this file to update business contact details site-wide.
   Every page reads these values (header, footer, contact page, forms,
   WhatsApp buttons and structured links).
   ===================================================================== */

/* =====================================================================
   >>> OFFICIAL WHATSAPP NUMBER — REPLACE BEFORE LAUNCH <<<
   ---------------------------------------------------------------------
   Used by BOTH enquiry forms (Contact Us, Dealer / Distributor), the
   floating WhatsApp button and every "WhatsApp" button on the site.
   Format: country code + number, digits only — no "+", spaces or dashes.
     India example:  '91XXXXXXXXXX'  (91 followed by the 10-digit mobile)
   Only use the number the company has CONFIRMED as its WhatsApp Business
   number. While this placeholder is in place, WhatsApp buttons and forms
   show a clear "not available yet" message instead of opening WhatsApp.
   ===================================================================== */
var WHATSAPP_NUMBER = 'REPLACE_WITH_OFFICIAL_WHATSAPP_NUMBER';

window.GY_CONFIG = {
  company: {
    name: 'GY ELECTRIC CO.',
    motto: 'Best Spares @ Best Prices',
    established: 2022,
    sisterConcern: 'CY International Pvt. Ltd.'
  },

  /* WhatsApp — the number is set once in WHATSAPP_NUMBER above. */
  whatsapp: {
    number: WHATSAPP_NUMBER,
    /* Pre-filled text for the floating button and general WhatsApp buttons */
    defaultMessage: 'Hello GY Electric Co., I would like to make a general business enquiry.',
    /* Last line of every form enquiry message */
    source: 'GY Electric Official Website'
  },

  /* -------------------------------------------------------------------
     PRODUCT CATALOGUE PDF
     The single, original catalogue file used by every download button
     (header, footer, home page, products page). The file name contains
     two spaces after "Inner", so the path is URL-encoded here.
     ------------------------------------------------------------------- */
  catalogue: {
    pdf: 'assets/Inner%20%20page%20Catlouge%2016-12-2026.pdf',
    label: 'Download Full Catalogue',
    meta: 'PDF · 24 pages · approx. 44 MB'
  },

  /* -------------------------------------------------------------------
     COMPANY CONTACT NUMBERS — used everywhere a number is shown
     (footer, mobile menu, Contact Us page, Dealer / Distributor page).
       display          How the number is printed on the website.
       phone            International format, digits only: 91 + 10-digit
                        mobile. Used for the tel: call link and wa.me link.
       whatsappEnabled  true ONLY after the company has verified that this
                        exact number has an active WhatsApp account. When
                        true, a WhatsApp button is shown next to the number.
     The first number is the primary line.
     (Separate from WHATSAPP_NUMBER above, which receives form enquiries.)
     ------------------------------------------------------------------- */
  contacts: [
    { display: '97112-23311', phone: '919711223311', whatsappEnabled: false },
    { display: '99110-07750', phone: '919911007750', whatsappEnabled: false },
    { display: '99710-07750', phone: '919971007750', whatsappEnabled: false },
    { display: '99117-99800', phone: '919911799800', whatsappEnabled: false },
    { display: '99115-51147', phone: '919911551147', whatsappEnabled: false },
    { display: '99114-48860', phone: '919911448860', whatsappEnabled: false },
    { display: '99103-85485', phone: '919910385485', whatsappEnabled: false }
  ],

  /* Leave empty until an official email address is confirmed. */
  email: '',

  address: {
    lines: ['Khasra-554/B, Near Shalimar Palace,', 'Burari, Delhi – 110084, India.'],
    mapQuery: 'Khasra 554/B, Near Shalimar Palace, Burari, Delhi 110084, India'
  }
};
