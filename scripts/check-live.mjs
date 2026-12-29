// Checks the deployed site: redirects, HTTPS, 404, headers, sitemap, icons and whether it runs the
// same files as this folder. Read only. Run with `npm run check:live`.
import { readFileSync } from 'node:fs'
import { ORIGIN, PAGES } from './site.config.mjs'

const host = new URL(ORIGIN).host
const otherHost = host.startsWith('www.') ? host.slice(4) : `www.${host}`
const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20_000) })
const local = (file) => readFileSync(`public/${file}`, 'utf8').replace(/\r\n/g, '\n')

const redirects = [
  [`http://${host}/`, `${ORIGIN}/`],
  [`https://${otherHost}/`, `${ORIGIN}/`],
  [`https://${otherHost}/meal-plans`, `${ORIGIN}/meal-plans`],
  [`${ORIGIN}/index.html`, `${ORIGIN}/`],
  [`${ORIGIN}/meal-plans/`, `${ORIGIN}/meal-plans`],
  [`${ORIGIN}/meal-plans.html`, `${ORIGIN}/meal-plans`],
  [`${ORIGIN}/free-trial`, `${ORIGIN}/trial`],
]
const files = ['robots.txt', 'sitemap.xml', 'favicon.ico', 'favicon.svg', 'favicon-48x48.png', 'favicon-96x96.png']
files.push('icon-192x192.png', 'icon-512x512.png', 'apple-touch-icon.png', 'site.webmanifest', 'og-image.jpg')

const checks = [
  ...redirects.map(([from, to]) => async () => {
    const res = await get(from)
    const at = new URL(res.headers.get('location') || '/none', from).href
    return [`${from} redirects to ${to}`, [301, 308].includes(res.status) && at === to, `${res.status} ${at}`]
  }),
  ...PAGES.filter((page) => page.path).map((page) => async () => {
    const res = await get(ORIGIN + page.path)
    const same = (await res.text()).replace(/\r\n/g, '\n') === local(page.file)
    return [`${page.path} is live and matches this folder`, res.status === 200 && same, `${res.status}, same content: ${same}`]
  }),
  ...files.map((file) => async () => {
    const res = await get(`${ORIGIN}/${file}`)
    return [`/${file} returns 200`, res.status === 200, String(res.status)]
  }),
  async () => {
    const res = await get(`${ORIGIN}/no-such-page`)
    const body = await res.text()
    return ['Missing page returns a real 404 with noindex', res.status === 404 && body.includes('noindex'), String(res.status)]
  },
  async () => {
    const { headers } = await get(`${ORIGIN}/`)
    const wanted = ['x-content-type-options', 'referrer-policy', 'x-frame-options', 'strict-transport-security']
    const missing = wanted.filter((name) => !headers.has(name))
    return ['Security headers are present', !missing.length, `missing: ${missing.join(', ')}`]
  },
  async () => {
    const [ref] = local('index.html').match(/\/assets\/site\.css\?v=\w+/)
    const cache = (await get(ORIGIN + ref)).headers.get('cache-control') || ''
    return ['Versioned assets are cached for a year', cache.includes('immutable'), cache]
  },
]

const results = await Promise.all(checks.map((check) => check().catch((error) => ['Request failed', false, error.message])))
for (const [name, ok, detail] of results) process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : ` (${detail})`}\n`)
const failed = results.filter(([, ok]) => !ok).length
process.stdout.write(`${results.length - failed} of ${results.length} live checks passed.\n`)
process.exitCode = failed ? 1 : 0
