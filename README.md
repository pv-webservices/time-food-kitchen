# JUST NOW · Time Food Kitchen

Eight-page vegetarian tiffin website. It is a plain static site: HTML, CSS, a little browser JavaScript, WebP images and two locally served fonts (Rozha One and Figtree). There is no build step, no Node.js, no server code and no database.

## Folder layout

- `public/` is the website. Everything in it is published.
  - `index.html`, `meal-plans.html`, `six-day-meal-plan.html`, `about-us.html`, `free-trial.html`, `contact-us.html`, `faqs.html`, `privacy-policy.html` and `404.html`.
  - `assets/site.css` is the design system: colours, type, buttons, cards and sections.
  - `assets/site.js` runs the mobile drawer, sticky header, mobile action bar, meal carousel, scroll reveals, URL preselection (`?meal=` and `?topic=`) and the WhatsApp forms. `assets/select.js` is the themed dropdown and `assets/validate.js` checks form fields.
  - `assets/config.js` holds the kitchen's WhatsApp number, the only setting the site needs.
  - `robots.txt` and `sitemap.xml`.
- `vercel.json` tells Vercel to serve `public/` as-is with clean URLs and security headers.
- `client-files/` holds the client's supplied logo, founder photos, menu document and brief. Not published.
- `originals/` holds full-size source PNGs of the illustrative food images. Not published. See `IMAGE-SOURCES.md`.

## Set the WhatsApp number

Open `public/assets/config.js` and set the number with country code, digits only:

```js
export const WHATSAPP_NUMBER = '919876543210'
```

Until it is set, WhatsApp buttons stay hidden and the forms tell visitors enquiries are not set up yet. Once set:

- The trial and contact forms open WhatsApp with the visitor's name, mobile, meal, area and message written out. The visitor presses Send in WhatsApp. Nothing is stored on the website.
- A WhatsApp button appears on desktop (bottom right), in the mobile action bar and in the footer.

## Deploy on Vercel

1. Push this folder to a Git repository and import it in Vercel, or run `vercel` in this folder.
2. Vercel reads `vercel.json`: framework "Other", no install step, output folder `public`. Leave the Build Command empty if the dashboard asks.
3. Add the domain `timefoodkitchen.in` under Project → Settings → Domains. Canonical tags and the sitemap already use `https://timefoodkitchen.in`.
4. After the first deploy, check `/meal-plans` (clean URL), `/missing` (custom 404 page) and both forms on a phone.

## Preview locally

Opening `public/index.html` directly in a browser works for viewing, but the menu links use clean URLs like `/meal-plans`, which only resolve on Vercel. For a faithful local preview run `vercel dev`, or any static server that maps `/page` to `page.html`.

## Editing content

- The header, footer and mobile action bar are repeated in every HTML file. Change all nine pages (`404.html` included) when editing them.
- Meal names, prices and items appear on several pages and in the FAQ answers. Keep them consistent: Fantasy ₹139, Zorba ₹149, Nawabi ₹169, Bombay ₹179.
- The Content-Security-Policy in `vercel.json` blocks inline scripts and inline `style=""` attributes, and only allows files from this site. Put behaviour in `assets/site.js`. Reveal delays use `data-d` attributes.
- Images use two WebP widths with `srcset`. To add or replace one, export WebP files at the same names and sizes into `public/assets/`.

## Client review before publishing

- Supply the kitchen's WhatsApp number (see above).
- Verify steamed rice and the 500 g veg dum biryani portion. The supplied Word document flags both as interpretations of the handwritten menu.
- Confirm the founder's experience. The site says 30 years. The original brief in `client-files/` says 40.
- Approve trial terms, the privacy wording and the illustrative food photos. The generated photos are illustrative. The founder pictures and logo come from the client.
