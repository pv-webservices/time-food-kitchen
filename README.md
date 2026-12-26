# JUST NOW · Time Food Kitchen

Eight-page vegetarian tiffin website. It is a plain static site: HTML, CSS, a little browser JavaScript, WebP images and two locally served fonts (Rozha One and Figtree). There is no build step, no Node.js, no server code and no database.

## Folder layout

- `public/` is the website. Everything in it is published.
  - `index.html`, `meal-plans.html`, `six-day-meal-plan.html`, `about-us.html`, `trial.html`, `contact-us.html`, `faqs.html`, `privacy-policy.html` and `404.html`.
  - `assets/site.css` is the design system: colours, type, buttons, cards and sections. `assets/brand.css` loads after it and holds the header, drawer, footer, mobile action bar, WhatsApp chat card, patterned backgrounds and the biryani, hygiene and delivery sections.
  - `assets/icons.svg` is the icon set, used as `<use href="/assets/icons.svg#name">`.
  - `assets/site.js` runs the mobile drawer, sticky header, WhatsApp chat card, mobile action bar, meal carousel, scroll reveals, URL preselection (`?meal=` and `?topic=`) and the WhatsApp forms. `assets/select.js` is the themed dropdown and `assets/validate.js` checks form fields.
  - `assets/config.js` holds the WhatsApp number the forms use.
  - `robots.txt` and `sitemap.xml`.
- `vercel.json` tells Vercel to serve `public/` as-is with clean URLs and security headers.
- `client-files/` holds the client's supplied logo, founder photos, menu document and brief. Not published.
- `originals/` holds full-size source PNGs of the illustrative food images. Not published. See `IMAGE-SOURCES.md`.

## Phone and WhatsApp number

The kitchen's number for calls and WhatsApp is +91 73047 49013. It is in two places:

- `public/assets/config.js` (country code, digits only) is used by the trial and contact forms. They open WhatsApp with the visitor's name, mobile, meal, area and message written out. The visitor presses Send in WhatsApp. Nothing is stored on the website.
- The call and WhatsApp links in every HTML file. To change the number, replace `917304749013` and `73047 49013` in all nine pages as well as in `config.js`.

## Deploy on Vercel

1. Push this folder to a Git repository and import it in Vercel, or run `vercel` in this folder.
2. Vercel reads `vercel.json`: framework "Other", no install step, output folder `public`. Leave the Build Command empty if the dashboard asks.
3. Add the domain `timefoodkitchen.in` under Project → Settings → Domains. Canonical tags and the sitemap already use `https://timefoodkitchen.in`.
4. After the first deploy, check `/meal-plans` (clean URL), `/missing` (custom 404 page) and both forms on a phone.

## Preview locally

Run the `static-preview` entry in `.claude/launch.json` (needs only Python) and open `http://localhost:4400`. It serves clean URLs like `/meal-plans` the way Vercel does. `vercel dev` also works. Opening `public/index.html` directly shows the page, but the menu links will not resolve.

## Editing content

- The header, footer and mobile action bar are repeated in every HTML file. Change all nine pages (`404.html` included) when editing them.
- Meal names, prices and items appear on several pages and in the FAQ answers. Keep them consistent: Fantasy ₹139, Zorba ₹149, Nawabi ₹169, Bombay ₹179.
- The plan price section (`id="prices"`) is repeated in `index.html` and `meal-plans.html`. Total = meal price × meals, less the discount, rounded to the nearest rupee: 3-day trial 3 meals at regular price, 1 week 6 meals at 5% off, 1 month 24 meals at 10% off, 3 months 72 meals at 15% off. Recalculate every cell, and the trial totals in the FAQs, if a meal price changes.
- Meal prices include delivery and 5% GST. The site says so in the top bar, meal cards, price table and FAQs.
- The veg dum biryani container for 2 has no price on the site yet. It appears on `index.html` and `meal-plans.html` (`id="biryani"`).
- The six-day plan has its own page and one mention on the home page. Do not repeat it elsewhere.
- Delivery is Monday to Saturday, all over Mumbai. The trial is paid, so do not describe it as free.
- The Content-Security-Policy in `vercel.json` blocks inline scripts and inline `style=""` attributes, and only allows files from this site. Put behaviour in `assets/site.js`. Reveal delays use `data-d` attributes.
- Images use two WebP widths with `srcset`. To add or replace one, export WebP files at the same names and sizes into `public/assets/`.

## Client review before publishing

- Supply the price of the 2-person veg dum biryani container.
- Confirm the food-safety statements (WHO food-safety practices, masks and gloves, daily temperature checks, hand sanitising, sealed packing). They are published as the kitchen's own promises.
- Confirm the address wording: Near Paper Box, Mahakali Caves Road, Andheri East, Mumbai – 400093.
- Verify steamed rice and the 500 g veg dum biryani portion. The supplied Word document flags both as interpretations of the handwritten menu.
- Confirm the founder's experience. The site says 30 years. The original brief in `client-files/` says 40.
- Approve trial terms, the privacy wording and the illustrative food photos. The generated photos are illustrative. The founder pictures and logo come from the client.
