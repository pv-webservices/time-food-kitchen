# Keeping the website online

Checked on 29 December 2026.

| Part | Where | State |
| --- | --- | --- |
| Domain | Hostinger, registered 29 December 2026 | Active, renews automatically, paid until 29 December 2027 |
| Owner email check | Hostinger | **Pending. Deadline 5 January 2027** |
| DNS | Hostinger | `@` A `216.198.79.1` and `www` CNAME to Vercel, both correct |
| Hosting | Vercel project `time-food-kitchen` | Live, HTTPS on |
| Main address | Vercel | `www.timefoodkitchen.in`; the bare domain redirects to it |

## 1. Verify the owner email before 5 January 2027

New domains must have the owner's email confirmed. If the deadline passes, the domain is suspended and the website and its address stop working, even though Vercel is fine.

1. Hostinger hPanel → **Domains → timefoodkitchen.in**. Look for the contact verification notice.
2. Check that the owner email shown there is an inbox you can open. Correct it if it belongs to somebody else.
3. Press **Resend** if needed, open the email (check spam) and click the link.
4. Reload the domain page and check that the notice has gone.

Do this for every new domain on the day it is bought.

## 2. Keep in Hostinger

- Auto-renewal on, with a working payment method.
- The nameservers as they are. Do not move the domain to Hostinger hosting or "parking".
- The `@` A record and the `www` CNAME. Deleting either breaks that address.

## 3. Keep in Vercel (Project → Settings)

- **Domains:** both `timefoodkitchen.in` and `www.timefoodkitchen.in` stay added. `www` is connected to Production and the bare domain redirects to it with a 308. Do not set both to redirect to each other.
- **Git:** connected to `pv-webservices/time-food-kitchen`, production branch `main`.
- **Plan:** Vercel's free Hobby plan is for personal, non-commercial use. A client's business website needs the Pro plan, otherwise Vercel can pause it.

To make the bare domain the main address instead, swap the two in Vercel, change `ORIGIN` in `scripts/site.config.mjs`, run `npm run sync` and deploy.

## 4. Check it

`npm run check:live` tests the redirects, HTTPS, the 404 page, icons and whether the live site matches this folder. A free uptime monitor on `https://www.timefoodkitchen.in/` will tell you if the site ever goes down.
