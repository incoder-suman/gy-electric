# GY Electric Co. — Corporate Website

Static corporate/B2B website (HTML5 + CSS3 + vanilla JS, GSAP + ScrollTrigger, Lucide icons).
No build step: upload the folder to any static host (cPanel, Netlify, Vercel, S3, etc.).

## Structure

```
index.html  about.html  infrastructure.html  business.html  products.html  dealers.html  contact.html  404.html
css/   style.css (design system + sections) · animations.css · responsive.css
js/    boot.js (head flags) · config.js (ALL contact settings) · components.js (header/footer)
       main.js (interactions, forms) · animations.js (GSAP)
       products-data.js (catalogue data) · products.js (catalogue search/filters/modal)
assets/images/  logo.png/.webp, logo-240.*, og-image.jpg, illustrations/*.svg
assets/icons/   favicons, app icons
assets/images/products/<category>/*.webp   one photo per catalogue product (326)
assets/Inner  page Catlouge 16-12-2026.pdf   the original catalogue (download links everywhere)
sitemap.xml  robots.txt  site.webmanifest
```

## Before launch — checklist

1. **Domain** — replace `https://www.your-domain.com` in all `.html` files, `sitemap.xml` and `robots.txt`.
2. **WhatsApp number (required for enquiry forms)** — see *WhatsApp setup* below.
3. **404 page** — most hosts serve `404.html` automatically (Netlify, GitHub Pages, Vercel). On Apache/cPanel
   add `ErrorDocument 404 /404.html` to `.htaccess`.
4. **Email** — add the official email to `email` in `js/config.js` to show the email card.
5. **Photographs** — replace the blueprint illustrations with real company photos where marked
   `<!-- REPLACE ... -->` (keep the same aspect ratio; export as WebP + JPG fallback).
6. **Editable content** — sections marked `<!-- EDITABLE ... -->` (Infrastructure, manufacturing,
   CY International details, timeline) are written in general terms. Add specifics (facility, equipment,
   certifications, capacities) only once verified.

## WhatsApp setup

All enquiry forms (Contact Us, Dealer / Distributor), the floating WhatsApp button and every
"WhatsApp" button use **one** number, set at the top of `js/config.js`:

```js
var WHATSAPP_NUMBER = 'REPLACE_WITH_OFFICIAL_WHATSAPP_NUMBER';
```

1. Get the company's **confirmed WhatsApp Business number** (do not assume it is one of the listed phone numbers).
2. Write it as country code + number, digits only — no `+`, spaces or dashes.
   For India: `91` followed by the 10-digit mobile, e.g. `'91XXXXXXXXXX'` (12 digits).
3. Save the file and upload it. Test: fill in the Contact form → WhatsApp opens with the enquiry pre-filled.

How it works (no backend, no database):
- The form validates required fields, the mobile number (Indian 10-digit, `+91`/`0` prefix allowed) and the
  email (only if entered), then builds the message, encodes it with `encodeURIComponent()` and opens
  `https://wa.me/<number>?text=<message>` in a new tab / the WhatsApp app.
- The visitor must press **Send** in WhatsApp — the site shows "Your enquiry is ready…" and never claims
  the enquiry was sent. If a pop-up blocker stops WhatsApp, an **Open WhatsApp** button is shown.
- While the placeholder is in place (or the number is malformed), forms show an error with the phone
  numbers and WhatsApp buttons show a notice — no invalid WhatsApp link is ever opened.
- Message templates and the "Source" line are in `js/main.js` (`TEMPLATES`) and `js/config.js` (`whatsapp.source`).

## Contact numbers (call + WhatsApp per number)

All company numbers live in `contacts` in `js/config.js`. They are used by the footer (every page),
the mobile menu, the Contact Us page and the Dealer / Distributor page:

```js
{ display: '97112-23311', phone: '919711223311', whatsappEnabled: false }
```

- `display` — how the number is printed. `phone` — `91` + 10-digit mobile, digits only.
- Every number is a `tel:+91XXXXXXXXXX` link, so tapping it opens the phone's dialler.
- Set `whatsappEnabled: true` **only** for numbers the company has verified as active on WhatsApp.
  A green WhatsApp button then appears next to that number, opening `https://wa.me/91XXXXXXXXXX`.
  If the primary (first) number is enabled, a WhatsApp button also appears beside the "Call" buttons
  on the Contact and Dealer pages.
- These per-number buttons are separate from `WHATSAPP_NUMBER`, which receives form enquiries.

## Editing notes

- Navigation and footer live in `js/components.js` — edit once, applies to all pages.
- Phone numbers come from `contacts` in `js/config.js` (header menu, footer, contact and dealer pages).
- Colours/fonts are CSS variables at the top of `css/style.css`.
- Animations respect `prefers-reduced-motion`; all content stays visible if JS/CDNs fail.
- The preloader shows once per browser session (homepage only).

## Product catalogue (products.html)

- Source: `assets/Inner  page Catlouge 16-12-2026.pdf`, product pages 3–22 → **20 categories, 326 products**.
  Each product photo was cropped individually from the PDF and saved as WebP in
  `assets/images/products/<category>/`.
- Data: `js/products-data.js` — `categories[]` and `products[]` (`id`, `name` as printed in the PDF,
  `category`, `image`, `w`/`h` intrinsic size, `cataloguePage`, optional `group` sub-heading).
  To add a product: put a WebP (about 600 px wide, white background) in the category folder and add one
  line to `products[]`; update that category's `count`. The page renders everything from this file.
- The PDF path is set once in `js/config.js` → `catalogue.pdf` (URL-encoded because the file name has
  two spaces). Links in static HTML use the same encoded path. The file is about 44 MB — a compressed
  web version would download much faster on mobile.
- Search matches product names; `?category=<id>` and `?q=<text>` deep-link into filtered views.
