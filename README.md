# JUST NOW · Time Food Kitchen

Vegetarian tiffin website: eight pages and a 404 page. It is a plain static site: HTML, CSS, a little browser JavaScript, WebP and AVIF images and two locally served fonts (Rozha One and Figtree). There is no build step, server code or database. Node.js is used only on your computer, for the checks below.

Live address: https://www.timefoodkitchen.in

## Folder layout

```
public/                  the website; everything in it is published
  *.html                 the eight pages and 404.html
  favicon.*, icon-*.png, apple-touch-icon.png, site.webmanifest, og-image.jpg
  robots.txt, sitemap.xml   written by `npm run sync`
  assets/
    *.css, *.js, icons.svg
    fonts/
    images/brand/          logos and the tiffin boxes
    images/food/           dishes, hero, bowls
    images/illustrations/  hygiene and delivery pictures
    images/people/         founder photos
    images/decor/          patterns, spice corners, chevron
source-files/            originals, never published
  client/                logo, founder photos, tiffin boxes, menu document, brief
  generated/             full-size PNGs of the illustrative food images
scripts/                 sync, audit, live check, preview server
tests/                   automated tests
docs/                    guides and the image inventory
vercel.json              output folder, clean URLs, redirects, headers, caching
```

- `assets/site.css` is the design system. `assets/brand.css` loads after it and holds the header, drawer, footer, mobile action bar, chat card, rotating bowls and the biryani, hygiene and delivery sections. `assets/plans.css` is loaded only by the home and meal plan pages.
- `assets/site.js` runs the drawer, sticky header, chat card, action bar, carousel and reveals. It loads `enquiry.js` (WhatsApp forms, with `select.js` and `validate.js`) and `planner.js` (plan picker) only where they are needed. `whatsapp.js` builds the chat links.

## Commands

Run `npm install` once. Tests use the Google Chrome already on the computer.

| Command | What it does |
| --- | --- |
| `npm run dev` | Preview with the same clean URLs, redirects and headers as Vercel |
| `npm run sync` | Rewrites the SEO block, structured data, WhatsApp page messages, file versions, sitemap and robots.txt |
| `npm run audit` | Checks titles, descriptions, canonicals, headings, links, images, structured data, sitemap, phone numbers and that no email is present |
| `npm test` | Unit, WhatsApp, layout and accessibility tests. WhatsApp and calls are mocked, so nothing is sent |
| `npm run check:live` | Read-only check of the deployed site |

**Before every commit: `npm run sync`, `npm run audit`, `npm test`.** Sync matters because CSS, JavaScript and images are cached for a year under a version number that it updates.

## Phone numbers, WhatsApp and hours

The kitchen's number for calls and WhatsApp is +91 73047 49013. A second number, +91 78238 49013, is listed for calls only: top bar, mobile drawer, footer, and the home, About and Contact pages. Opening hours are 9 am to 6 pm, shown in the same places and in the FAQs.

The website has no email. All enquiries go through WhatsApp or a phone call.

**To change the WhatsApp number**, edit it in three places, then run `npm run sync` and `npm run audit`:

1. `public/assets/config.js`: country code then number, digits only. Used by the forms, chat card and plan picker.
2. `phones` in `scripts/site.config.mjs`: used in the structured data.
3. The call and WhatsApp links in all nine HTML files: replace `917304749013` and `73047 49013`.

**To change the message a page's WhatsApp buttons start with**, edit `whatsapp` for that page in `scripts/site.config.mjs` and run `npm run sync`. It updates every link marked `data-wa`. Links for one meal or plan have their own message in the HTML.

The trial and contact forms open WhatsApp with the details written out, and the visitor presses Send there. The website stores nothing.

## Deploy on Vercel

1. Run the three commands above, commit, and push to `main`.
2. Check in Vercel → Deployments that a new Production deployment started. If not, check Settings → Git.
3. Vercel reads `vercel.json`: no install step, no build, output folder `public`. Leave the dashboard build settings empty. No environment variables are needed.
4. When it is live, run `npm run check:live`.

`www.timefoodkitchen.in` is the main address and the bare domain redirects to it. That redirect is set in Vercel → Settings → Domains. Do not add one to `vercel.json`, or the two will loop.

See [docs/DOMAIN-AND-HOSTING.md](docs/DOMAIN-AND-HOSTING.md) for keeping the site online and [docs/GOOGLE-SEARCH-CONSOLE.md](docs/GOOGLE-SEARCH-CONSOLE.md) for Google.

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
- Titles and descriptions are edited in each HTML file. Everything between `<!-- seo:start -->` and `<!-- seo:end -->` is written by `npm run sync`, so do not edit it by hand.
- Images come in several widths with `srcset`. To replace one, export the same names and sizes into its folder under `public/assets/images/`, then run `npm run sync`. Never put a camera original in `public/`.
- To add a page, copy an existing one, add it to `PAGES` in `scripts/site.config.mjs`, and run `npm run sync`.

## Client review before publishing

- Confirm the 2-month discount. The site uses 10%, the same as 1 month, because no 2-month rate was supplied.
- Supply the real 26-day menu. The dishes on the calendar are examples and are labelled so.
- Confirm whether the kitchen is open on Sunday. The hours are shown without days; delivery is Monday to Saturday.
- Supply the price of the 2-person veg dum biryani container.
- Confirm the food-safety statements (WHO food-safety practices, masks and gloves, daily temperature checks, hand sanitising, sealed packing). They are published as the kitchen's own promises.
- Confirm the address wording: Near Paper Box, Mahakali Caves Road, Andheri East, Mumbai – 400093.
- Verify the steamed rice portion. The supplied Word document flags it as an interpretation of the handwritten menu.
- Do not state a weight for the veg dum biryani. The client asked for it to be removed; the separate container is described as serving 2.
- Confirm the founder's experience. The site says 30 years. The original brief in `source-files/client/` says 40.
- Confirm the claims printed on the tiffin boxes now shown on the home page, such as "No Preservative".
- Approve trial terms, the privacy wording and the illustrative food photos. The generated photos are illustrative. The founder pictures and logo come from the client.
