# JUST NOW · Time Food Kitchen

Eight-page vegetarian tiffin website. It is a plain static site: HTML, CSS, a little browser JavaScript, WebP images and two locally served fonts (Rozha One and Figtree). There is no build step, no Node.js, no server code and no database.

## Folder layout

- `public/` is the website. Everything in it is published.
  - `index.html`, `meal-plans.html`, `six-day-meal-plan.html`, `about-us.html`, `trial.html`, `contact-us.html`, `faqs.html`, `privacy-policy.html` and `404.html`.
  - `assets/site.css` is the design system: colours, type, buttons, cards and sections. `assets/brand.css` loads after it and holds the header, drawer, footer, mobile action bar, WhatsApp chat card, patterned backgrounds and the biryani, hygiene and delivery sections. `assets/plans.css` is loaded only by the home and meal plan pages and holds the bar under the hero, the 26-day calendar, the plan picker and the trial ticket.
  - `assets/icons.svg` is the icon set, used as `<use href="/assets/icons.svg#name">`.
  - `assets/site.js` runs the mobile drawer, sticky header, WhatsApp chat card, mobile action bar, meal carousel, scroll reveals, URL preselection (`?meal=` and `?topic=`) and the WhatsApp forms. `assets/planner.js` is the plan picker (meal, lunch or dinner, length, total, WhatsApp order link). `assets/select.js` is the themed dropdown and `assets/validate.js` checks form fields.
  - `assets/config.js` holds the WhatsApp number the forms use.
  - `robots.txt` and `sitemap.xml`.
- `vercel.json` tells Vercel to serve `public/` as-is with clean URLs and security headers.
- `client-files/` holds the client's supplied logo, founder photos, menu document and brief. Not published.
- `originals/` holds full-size source PNGs of the illustrative food images. Not published. See `IMAGE-SOURCES.md`.

## Phone numbers, WhatsApp and hours

The kitchen's number for calls and WhatsApp is +91 73047 49013. A second number, +91 78238 49013, is listed for calls only: top bar, mobile drawer, footer, and the home, About and Contact pages. Opening hours are 9 am to 6 pm, shown in the same places and in the FAQs.

The WhatsApp number is in two places:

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
- The plan section (`id="prices"`) is repeated in `index.html` and `meal-plans.html`: 26-day calendar, plan picker and trial ticket. The picker reads prices from the `data-price`, `data-meals`, `data-days` and `data-off` attributes on its radio buttons. Total = meal price × days × meals a day, less the discount, rounded to the nearest rupee: 1 week 6 days at 5% off, 26 days (1 month) at 10% off, 2 months 52 days at 10% off, 3 months 78 days at 15% off. When a price changes, also edit the starting figures written in the HTML, which show before the script runs.
- The three-day trial is 3 meals at regular price (₹417, ₹447, ₹507, ₹537). It is described only in the trial ticket inside the plan section, on its booking page `trial.html`, and in one FAQ. Do not add it to the header, hero or other sections.
- The Time Food Kitchen logo appears only in the "A brand by Time Food Kitchen" section of the About page. Do not place it beside the JUST NOW logo; the header, drawer and footer use the wording only.
- Meal prices include delivery and 5% GST. The site says so in the top bar, meal cards, plan section and FAQs.
- The veg dum biryani container for 2 has no price on the site yet. It appears on `index.html` and `meal-plans.html` (`id="biryani"`).
- The six-day plan has its own page and one mention on the home page. Do not repeat it elsewhere.
- Delivery is Monday to Saturday, all over Mumbai. The trial is paid, so do not describe it as free.
- The Content-Security-Policy in `vercel.json` blocks inline scripts and inline `style=""` attributes, and only allows files from this site. Put behaviour in `assets/site.js`. Reveal delays use `data-d` attributes.
- Images use two WebP widths with `srcset`. To add or replace one, export WebP files at the same names and sizes into `public/assets/`.

## Client review before publishing

- Confirm the 2-month discount. The site uses 10%, the same as 1 month, because no 2-month rate was supplied.
- Supply the real 26-day menu. The dishes on the calendar are examples and are labelled so.
- Confirm whether the kitchen is open on Sunday. The hours are shown without days; delivery is Monday to Saturday.
- Supply the price of the 2-person veg dum biryani container.
- Confirm the food-safety statements (WHO food-safety practices, masks and gloves, daily temperature checks, hand sanitising, sealed packing). They are published as the kitchen's own promises.
- Confirm the address wording: Near Paper Box, Mahakali Caves Road, Andheri East, Mumbai – 400093.
- Verify the steamed rice portion. The supplied Word document flags it as an interpretation of the handwritten menu.
- Do not state a weight for the veg dum biryani. The client asked for it to be removed; the separate container is described as serving 2.
- Confirm the founder's experience. The site says 30 years. The original brief in `client-files/` says 40.
- Approve trial terms, the privacy wording and the illustrative food photos. The generated photos are illustrative. The founder pictures and logo come from the client.
