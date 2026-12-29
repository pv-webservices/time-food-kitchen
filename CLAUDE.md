# JUST NOW website

Plain static site on Vercel. The website is `public/`; there is no build step or server code. Node.js is used only for local checks (`scripts/`, `tests/`). Do not add a build step, framework or runtime dependency unless the user asks.

- Header, footer and mobile action bar are repeated in all nine HTML files in `public/`. Keep them in sync.
- After editing anything in `public/`, run `npm run sync`, `npm run audit` and `npm test`. Do not hand-edit the `seo:start`/`seo:end` block, `?v=` versions, `sitemap.xml` or `robots.txt`; sync writes them from `scripts/site.config.mjs`.
- The CSP in `vercel.json` forbids inline scripts and `style=""` attributes. Put behaviour in `public/assets/site.js` or a module it loads.
- Enquiries are WhatsApp and phone only, using the number in `public/assets/config.js`. Never add email. Do not invent a phone number.
- The main address is `https://www.timefoodkitchen.in`. Vercel redirects the bare domain; do not add that redirect to `vercel.json`.
- Keep `source-files/` (client logo, founder photos, tiffin boxes, menu document, generated originals) out of `public/`.

# Image requests

Use the personal `/codex-imagegen` skill when asked to generate or edit images. Save full-size sources as new PNGs in `source-files/generated/`, then add WebP versions to the matching folder in `public/assets/images/` only when the user wants the image on the site. Only replace an existing file when asked. Keep the original logo and founder photographs intact.
