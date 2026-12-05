# GY Electric Co. — Corporate Website

Static corporate/B2B website (HTML5 + CSS3 + vanilla JS, GSAP + ScrollTrigger, Lucide icons).
No build step: upload the folder to any static host (cPanel, Netlify, Vercel, S3, etc.).

## Structure

```
index.html  about.html  infrastructure.html  business.html  dealers.html  contact.html
css/   style.css (design system + sections) · animations.css · responsive.css
js/    boot.js (head flags) · config.js (ALL contact settings) · components.js (header/footer)
       main.js (interactions, forms) · animations.js (GSAP)
assets/images/  logo.png/.webp, logo-240.*, og-image.jpg, illustrations/*.svg
assets/icons/   favicons, app icons
sitemap.xml  robots.txt  site.webmanifest
```

## Before launch — checklist

1. **Domain** — replace `https://www.your-domain.com` in all `.html` files, `sitemap.xml` and `robots.txt`.
2. **WhatsApp** — set `whatsapp.number` in `js/config.js` (format `91XXXXXXXXXX`).
   While empty, all WhatsApp buttons stay hidden.
3. **Form delivery** — set `forms.endpoint` in `js/config.js` (Formspree, Web3Forms, Getform or a
   PHP endpoint). Without it, forms use WhatsApp (if configured) or ask visitors to call.
4. **Email** — add the official email to `email` in `js/config.js` to show the email card.
5. **Photographs** — replace the blueprint illustrations with real company photos where marked
   `<!-- REPLACE ... -->` (keep the same aspect ratio; export as WebP + JPG fallback).
6. **Editable content** — sections marked `<!-- EDITABLE ... -->` (Infrastructure, manufacturing,
   CY International details, timeline) are written in general terms. Add specifics (facility, equipment,
   certifications, capacities) only once verified.

## Editing notes

- Navigation and footer live in `js/components.js` — edit once, applies to all pages.
- Phone numbers come from `js/config.js` (header menu, footer, contact page list).
- Colours/fonts are CSS variables at the top of `css/style.css`.
- Animations respect `prefers-reduced-motion`; all content stays visible if JS/CDNs fail.
- The preloader shows once per browser session (homepage only).
