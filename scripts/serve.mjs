// Local server that follows vercel.json the way Vercel does: clean URLs, redirects, headers and a
// real 404 status. Used by `npm run dev` and by the browser tests.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { brotliCompressSync, constants } from 'node:zlib'

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
}
const COMPRESS = new Set(['.html', '.css', '.js', '.svg', '.txt', '.xml', '.webmanifest'])

function headersFor(rules, url) {
  const matches = (rule) =>
    new RegExp('^' + rule.source + '$').test(url.pathname) &&
    (rule.has || []).every(({ key }) => url.searchParams.has(key)) &&
    !(rule.missing || []).some(({ key }) => url.searchParams.has(key))
  return Object.fromEntries(rules.filter(matches).flatMap((r) => r.headers.map((h) => [h.key, h.value])))
}

function redirectFor(config, url) {
  const rule = (config.redirects || []).find((r) => r.source === url.pathname && !r.has)
  if (rule) return rule.destination + url.search
  if (url.pathname !== '/' && url.pathname.endsWith('/')) return url.pathname.replace(/\/+$/, '') + url.search
  if (/\/index(\.html)?$/.test(url.pathname)) return url.pathname.replace(/index(\.html)?$/, '') + url.search
  if (url.pathname.endsWith('.html')) return url.pathname.slice(0, -5) + url.search
}

export async function startServer({ root = '.', port = 0 } = {}) {
  const config = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'))
  const base = resolve(root, config.outputDirectory)
  const cache = new Map()

  async function load(file) {
    if (!file.startsWith(base + sep)) return null
    const raw = await readFile(file).catch(() => null)
    if (!raw) return null
    const key = file + raw.length + raw.subarray(0, 64).toString('hex')
    const ext = extname(file)
    if (!COMPRESS.has(ext)) return { raw, ext }
    if (!cache.has(key) || !cache.get(key).raw.equals(raw))
      cache.set(key, { raw, ext, br: brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) })
    return cache.get(key)
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    const to = redirectFor(config, url)
    if (to) return res.writeHead(308, { Location: to }).end()
    const path = decodeURIComponent(url.pathname)
    const wanted = path === '/' ? 'index.html' : extname(path) ? path : path + '.html'
    let status = 200
    let file = await load(join(base, wanted))
    if (!file) {
      status = 404
      file = (await load(join(base, '404.html'))) || { raw: Buffer.from('Not found'), ext: '.txt' }
    }
    const br = file.br && /\bbr\b/.test(req.headers['accept-encoding'] || '')
    const headers = {
      'Content-Type': TYPES[file.ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      ...headersFor(config.headers || [], url),
      ...(br && { 'Content-Encoding': 'br' }),
    }
    res.writeHead(status, headers).end(req.method === 'HEAD' ? undefined : br ? file.br : file.raw)
  })
  await new Promise((done, fail) => server.once('error', fail).listen(port, '127.0.0.1', done))
  return { url: `http://localhost:${server.address().port}`, close: () => server.close() }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const { url } = await startServer({ root: process.argv[2] || '.', port: Number(process.argv[3]) || 4400 })
  process.stdout.write(`Serving at ${url}\n`)
}
