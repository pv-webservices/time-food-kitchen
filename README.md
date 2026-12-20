# JUST NOW · Time Food Kitchen

Eight page vegetarian tiffin website. Rozha One (display) and Figtree (body) are served locally; both have unambiguous lining numerals and the ₹ sign. HTML is generated at build time and delivered by a small Node server with an enquiry endpoint. No database, analytics or external image requests.

## Run locally

Use Node 24 and npm. From the project folder run `npm ci` then `npm run dev`. Visit http://127.0.0.1:4321. After source changes run `npm run build` and restart the server. Change PORT to use another port.

Without SMTP configuration, the preview runs on loopback, returns a noindex header and records form submissions in `.private/enquiries.jsonl` outside the served files. This is a plain text development file. Use test data only. The visitor sees a local preview message. No email is sent in this mode.

## Generate images in Claude Code

Open Claude Code in this folder and ask for an image, or invoke the project skill directly.

```text
/codex-imagegen Create a square editorial photo of a homestyle vegetarian thali in warm window light, without text. Save to originals/thali-alternative.png
```

The project skill at `.claude/skills/codex-imagegen/SKILL.md` runs the following helper. Node, the project dependencies including Sharp, and the Codex CLI signed in with ChatGPT are required. Check the login without generating anything using `node scripts/codex-imagegen.mjs --check`. If needed, use `codex login` and choose ChatGPT. Codex plan limits apply.

```sh
node scripts/codex-imagegen.mjs --out "originals/thali-alternative.png" --prompt "Square editorial photograph of a vegetarian thali in warm window light, without text."
```

Add `--size landscape|portrait|square` and `--tier default|premium` to apply the central settings in `image.config.mjs` (shared art direction, 1536×1024 / 1024×1536 / 1024×1024 sizes, medium or high quality and the "flare"/"sunburst" model names, each overridable through `IMAGE_MODEL_FLARE`, `IMAGE_MODEL_SUNBURST`, `IMAGE_QUALITY_DEFAULT` and `IMAGE_QUALITY_PREMIUM`). Generation only ever runs locally through this helper; the website has no image-generation endpoint and no OpenAI key is read, stored or sent to the browser.

The helper removes OpenAI and Codex API key variables from the child process, uses the built-in generator and saves the verified image from that specific Codex session. The original stays in the local Codex image directory. The helper prints the saved path, pixel dimensions, format and session ID. Allow several minutes. Wait for a running command before retrying.

Use a project-relative PNG, JPEG, WebP or AVIF destination. For edits, add one or more `--image "originals/thali.png"` arguments. Those reference images and the prompt are sent to Codex. Existing destinations are protected unless you pass `--replace`. Every source PNG listed in the `images` map in `src/components.mjs` is converted to two responsive WebP widths during `npm run build`. New filenames stay off the website until added to that map and a page template.

## Publishing

The included distribution needs Node. Serve it through the provided server to enable the clean routes, preselected meals, form handling and response headers. Keep the project folder outside the web root. Never publish the whole source folder as static files.

1. Set the variables in `.env.example` through the hosting control panel or an untracked `.env` file. Set NODE_ENV to production. Use an authenticated SMTP account and a verified sender and recipient. Use port 465 for implicit TLS or 587 for STARTTLS. Set SITE_ORIGIN to the exact HTTPS origin without a trailing slash. Update the canonical domain in src/pages.mjs and rebuild if it changes.
2. Run `npm ci`, `npm run build` and `npm start`. With a prebuilt dist folder, `npm ci --omit=dev` and `npm start` suffice. Production refuses to start without email settings. Point the HTTPS proxy to HOST and PORT. Only enable TRUST_PROXY behind a trusted proxy that sets the forwarding header. The built-in request limit is per server process.
3. Test both forms with permission, check the real destination inbox and verify the live domain, redirects, sitemap, robots and indexing settings. A successful SMTP response confirms acceptance by the mail server only. Production does not write a local backup of submissions.

## Client review before publishing

- Verify steamed rice and the 500 g veg dum biryani portion. The supplied Word document flags both as interpretations. The build uses the amounts and prices shown in the menu and reference.
- Supply the enquiry destination and any public contact details. The site currently uses the form and supplied domain. Delivery zones, response times, kitchen address, telephone, social links and email addresses were not supplied.
- WhatsApp, phone and email are ready but hidden until filled in: set `contact.whatsapp` (for example `919800000000`), `contact.phone` and `contact.email` in `src/data.mjs` and rebuild. A WhatsApp number adds the floating WhatsApp button on desktop, a WhatsApp button in the mobile quick-action bar and footer links.
- Approve trial terms, the privacy wording and the illustrative food depictions. The generated photos are illustrative. The founder pictures and logo come from the project. See IMAGE-SOURCES.md.
- No live publication, email delivery, production performance or search indexing has been verified.

## Source map

- `src/pages.mjs` contains the eight routes, page content, metadata and layout.
- `src/data.mjs` contains the four meals, contact topics and FAQ answers. Keep comparison text, prices in prose and menu data aligned when editing.
- `src/components.mjs` contains reusable HTML and the responsive image map; `src/icons.mjs` holds the inline SVG icons. `src/site.css` is the design system (tokens, type, buttons, cards, sections). `src/site.js` adds the right-side mobile drawer, compact header, mobile quick-action bar, meal carousel, scroll reveals and form handling. `src/select.js` turns each form `<select>` into a themed, keyboard-accessible dropdown while keeping the native field in sync.
- Motion is limited to transform and opacity, and everything stops under `prefers-reduced-motion`. The server's Content Security Policy forbids inline scripts and style attributes, so keep behaviour in the JS modules and reveal delays in `data-d` attributes.
- `src/validate.js` is shared between the server and browser. `server.mjs` serves only approved pages, files in dist/assets, sitemap and robots.
- `build.mjs` processes originals with Sharp and packages local font files and licences. The source documents under public are never copied to dist.

## QA

Run `npm run build` then `npm test` with Chrome installed. The test starts ephemeral loopback web and SMTP servers, using fictional input and no live recipients. It checks all eight routes at 320, 390, 540, 768, 900, 1024, 1280 and 1440 pixels, the right-side drawer after scrolling and the themed dropdown by mouse and keyboard. It tests image decoding, horizontal overflow, links, canonical tags, heading counts, keyboard navigation, FAQs, meal preselection, validation, network failure, form delivery to the local capture, sticky header, reduced motion and the experience counter. It also runs axe WCAG A/AA checks at 390 and 1440 pixels.

Screenshots and results are written under `output/playwright`. Automated scans cover a subset of accessibility criteria. Review with actual devices and assistive technology before final sign-off.

