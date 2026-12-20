import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { meals, topics } from './src/data.mjs'
import { pages } from './src/pages.mjs'
import { createEnquiryHandler, reply } from './src/enquiry.mjs'

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
const files = new Map(Object.keys(pages).map((path) => [path, (path.slice(1) || 'index') + '.html']))
for (const name of await readdir('dist/assets')) files.set('/assets/' + name, 'assets/' + name)
for (const name of ['sitemap.xml', 'robots.txt']) files.set('/' + name, name)

export function createSite(env = process.env, mail) {
  const production = env.NODE_ENV === 'production'
  const enquiry = createEnquiryHandler(env, mail)
  return createServer(async (req, res) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
    )
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    if (!production) res.setHeader('X-Robots-Tag', 'noindex')
    try {
      const path = req.url.split('?')[0]
      if (path === '/api/enquiry' && req.method === 'POST') return await enquiry(req, res)
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(405)
        return res.end()
      }
      if (path.endsWith('/') && files.has(path.slice(0, -1))) {
        res.writeHead(308, { Location: path.slice(0, -1) })
        return res.end()
      }
      const file = files.get(path) || '404.html'
      let data = await readFile('dist/' + file)
      if ((path === '/free-trial' || path === '/contact-us') && req.url.includes('?')) {
        const params = new URLSearchParams(req.url.slice(req.url.indexOf('?') + 1))
        const meal = meals.find((m) => m.id === params.get('meal'))
        const topic = params.get('topic')
        let html = data.toString()
        if (path === '/contact-us' && Object.hasOwn(topics, topic)) {
          html = html
            .replace('value="general" selected', 'value="general"')
            .replace('value="' + topic + '"', 'value="' + topic + '" selected')
        }
        if (meal) html = html.replace('value="' + meal.id + '"', 'value="' + meal.id + '" selected')
        data = Buffer.from(html)
      }
      res.writeHead(files.has(path) ? 200 : 404, {
        'Content-Type': mime[extname(file)],
        'Content-Length': data.length,
        'Cache-Control':
          file.startsWith('assets/') && !/\.(js|css)$/.test(file) ? 'public, max-age=86400' : 'no-cache',
      })
      res.end(data)
    } catch {
      console.error('Request failed at', new Date().toISOString())
      if (!res.headersSent)
        reply(req, res, 503, 'We couldn’t confirm your request. Please try again later.')
    }
  })
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 4321)
  const host = process.env.NODE_ENV === 'production' ? process.env.HOST || '127.0.0.1' : '127.0.0.1'
  createSite().listen(port, host, () => console.log(`JUST NOW running at http://${host}:${port}`))
}
