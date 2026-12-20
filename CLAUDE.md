# JUST NOW website

Plain static site for Vercel. The website is `public/`; there is no build step and no Node.js in the project. Do not add a package.json, server code or build tooling unless the user asks.

- Header, footer and mobile action bar are repeated in all nine HTML files in `public/`. Keep them in sync.
- The CSP in `vercel.json` forbids inline scripts and `style=""` attributes. Put behaviour in `public/assets/site.js`.
- Forms open WhatsApp using the number in `public/assets/config.js`. Do not invent a phone number.
- Keep `client-files/` (logo, founder photos, menu document) and `originals/` out of `public/`.

# Image requests

Use the personal `/codex-imagegen` skill when asked to generate or edit images. Save full-size sources as new PNGs in `originals/`, then add WebP versions to `public/assets/` only when the user wants the image on the site. Only replace an existing file when asked. Keep the original logo and founder photographs intact.
