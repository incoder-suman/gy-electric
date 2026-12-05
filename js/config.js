/* =====================================================================
   GY ELECTRIC CO. — CENTRAL SITE CONFIGURATION
   ---------------------------------------------------------------------
   Edit ONLY this file to update business contact details site-wide.
   Every page reads these values (header, footer, contact page, forms,
   WhatsApp buttons and structured links).
   ===================================================================== */
window.GY_CONFIG = {
  company: {
    name: 'GY ELECTRIC CO.',
    motto: 'Best Spares @ Best Prices',
    established: 2022,
    sisterConcern: 'CY International Pvt. Ltd.'
  },

  /* -------------------------------------------------------------------
     WHATSAPP
     Set the company's OFFICIAL WhatsApp Business number here, in
     international format WITHOUT "+", spaces or dashes.
     Example: '919711223311'
     While this is empty, all WhatsApp buttons stay hidden and enquiry
     forms will not use WhatsApp.
     ------------------------------------------------------------------- */
  whatsapp: {
    number: '',
    defaultMessage: 'Hello GY Electric Co., I would like to make a business enquiry.'
  },

  /* -------------------------------------------------------------------
     ENQUIRY FORMS
     Optional: a form backend URL that accepts POST (FormData) and
     returns 2xx on success — e.g. Formspree, Web3Forms, Getform or your
     own PHP/serverless endpoint. When set, forms submit here.
     When empty, forms fall back to WhatsApp (if configured above),
     otherwise visitors are shown the phone numbers to call.
     ------------------------------------------------------------------- */
  forms: {
    endpoint: ''
  },

  /* Phone numbers in display order. The first one is the primary line. */
  phones: [
    '97112-23311',
    '99110-07750',
    '99710-07750',
    '99117-99800',
    '99115-51147',
    '99114-48860',
    '99103-85485'
  ],

  /* Leave empty until an official email address is confirmed. */
  email: '',

  address: {
    lines: ['Khasra-554/B, Near Shalimar Palace,', 'Burari, Delhi – 110084, India.'],
    mapQuery: 'Khasra 554/B, Near Shalimar Palace, Burari, Delhi 110084, India'
  }
};
