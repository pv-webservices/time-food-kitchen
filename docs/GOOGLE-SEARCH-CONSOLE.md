# Google Search Console guide

For https://www.timefoodkitchen.in (the bare address `timefoodkitchen.in` redirects to it).

- **DNS provider:** Hostinger. The nameservers are `cosmos.dns-parking.com` and `nova.dns-parking.com`.
- **Hosting:** Vercel.
- **Sitemap:** `https://www.timefoodkitchen.in/sitemap.xml`

## 1. Before you start

Do this after the latest version is deployed. `npm run check:live` tests everything here except the last line.

- [ ] `http://` and the bare domain both lead to `https://www.timefoodkitchen.in/`
- [ ] `/robots.txt` opens and names the sitemap
- [ ] `/sitemap.xml` opens and lists 8 pages
- [ ] A made-up address such as `/no-such-page` shows the "Page not found" page with a real 404 status
- [ ] `/favicon.ico` and `/favicon-96x96.png` open
- [ ] On a phone, a WhatsApp button opens the chat with +91 73047 49013 and a phone number starts a call

Also confirm that the domain's owner email is verified in Hostinger. A suspended domain drops out of Google.

## 2. Add the site as a Domain property

A Domain property covers `www`, the bare domain, `http` and `https` together.

1. Open https://search.google.com/search-console and sign in with the Google account that should own the site.
2. Choose **Add property → Domain**, type `timefoodkitchen.in` (no `https://`, no `www`) and press **Continue**.
3. Copy the TXT value Google shows. It starts with `google-site-verification=`.
4. In a new tab open Hostinger hPanel → **Domains → timefoodkitchen.in → DNS / Nameservers → DNS records**.
5. Add a record: Type `TXT`, Name `@`, Value the text you copied, TTL left as it is. Save.
6. Leave the other records alone. In particular keep the existing `v=spf1 -all` TXT record, the `A` record and the `www` CNAME.
7. Return to Google and press **Verify**. If it fails, wait 15 to 60 minutes and try again. DNS can take up to a day.

Keep the TXT record for good. Removing it removes your access.

## 3. Submit the sitemap

1. In Search Console open **Sitemaps**.
2. Enter `https://www.timefoodkitchen.in/sitemap.xml` and press **Submit**.

If you open the sitemap in a browser you may see "This XML file does not appear to have any style information". That is normal.

If the status says **Couldn't fetch** or stays **Pending**:

- open the sitemap address in a private window and check that it loads
- use **URL inspection → Test live URL** on the sitemap address
- check `/robots.txt` still allows crawling
- wait a day or two, as new properties are often processed late, then submit it again

If it still cannot be fetched after a few days, treat it as a real problem and look into it.

## 4. Pages to index: 8

| Group | Pages |
| --- | --- |
| Main | `/` |
| Meals and plans | `/meal-plans`, `/six-day-meal-plan`, `/trial` |
| Business and help | `/about-us`, `/contact-us`, `/faqs` |
| Policy | `/privacy-policy` |

Request indexing by hand with **URL inspection → Request indexing**. Google limits how many you can do in a day.

- **Day 1:** `/`, `/meal-plans`, `/contact-us`
- **Day 2:** `/about-us`, `/faqs`, `/trial`
- **Day 3:** `/six-day-meal-plan`

Let the sitemap handle `/privacy-policy`. Requesting the same page again does not make it faster.

## 5. Do not submit

- **The 404 page.** It is marked `noindex` because it is only for wrong addresses.
- **`/free-trial`.** It redirects to `/trial`.
- **The bare domain, `http://` addresses, `/index.html` and addresses ending in `.html` or `/`.** They all redirect to the real page.
- **The `.vercel.app` address.** It shows the same pages, and their canonical tags point to the main domain.

"Page with redirect" and "Not found (404)" in the Pages report are expected for these.

## 6. First four weeks

**Week 1**
- Check the property is verified and the sitemap says **Success** with 8 pages found.
- Request indexing in the batches above.
- Create or claim the Google Business Profile for the kitchen, using the same name, address, phone and hours as the website.

**Week 2**
- Open **Indexing → Pages**. "Discovered" and "Crawled, currently not indexed" are common for a new site.
- Search Google for `site:timefoodkitchen.in`.
- Add the site to Bing Webmaster Tools (https://www.bing.com/webmasters). It can import it from Search Console.

**Week 3**
- Look at **Enhancements** for Breadcrumbs, and test a page at https://search.google.com/test/rich-results.
- Run https://pagespeed.web.dev on `/` and `/meal-plans`.

**Week 4**
- Open **Performance** and note which searches show the site.
- Check **Core Web Vitals**. It stays empty until enough people visit.
- Use URL inspection on any page still not indexed.

## 7. The icon in search results

Google picks up the site icon from the home page. It can take days or weeks to appear or change after Google crawls the site again. Requesting indexing for the home page does not guarantee or directly speed up the icon.
