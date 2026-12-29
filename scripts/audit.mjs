// SEO and content audit of the published files. Run with `npm run audit`; it exits with an error
// if anything is wrong, so it can be used before every push.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { WHATSAPP_NUMBER } from '../public/assets/config.js'
import { faqsOf, mainOf, metaOf, tags, textOf, titleOf } from './html.mjs'
import { BUSINESS, OG_IMAGE, ORIGIN, PAGES } from './site.config.mjs'
import { outOfDate, trail } from './sync.mjs'

const PUBLIC = 'public'
const LIMITS = { title: 65, descriptionMin: 70, descriptionMax: 170, imageBytes: 250_000 }
const SITECRAF = 'https://sitecraf.com/'
const EMAIL = /mailto:|formsubmit|nodemailer|smtp|type="email"|[\w.+-]+@[\w-]+\.[a-z]{2,}/i

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name).replaceAll('\\', '/')],
  )
const link = (html, rel) => tags(html, 'link').filter(({ attrs }) => attrs.rel === rel).map(({ attrs }) => attrs)

function checkHead(page, html, fail) {
  const title = titleOf(html)
  const description = metaOf(html, 'description') || ''
  if (!title || title.length > LIMITS.title) fail(`title is ${title.length} characters`)
  if (description.length < LIMITS.descriptionMin && !page.noindex) fail(`description is ${description.length} characters`)
  if (description.length > LIMITS.descriptionMax) fail(`description is ${description.length} characters`)
  const robots = metaOf(html, 'robots') || ''
  const canonicals = link(html, 'canonical')
  if (page.noindex) {
    if (robots !== 'noindex, follow') fail(`robots is "${robots}"`)
    if (canonicals.length) fail('a noindex page has a canonical')
  } else {
    if (robots !== 'index, follow, max-image-preview:large') fail(`robots is "${robots}"`)
    if (canonicals.length !== 1 || canonicals[0].href !== ORIGIN + page.path) fail('canonical is not self-referencing')
    const wanted = { 'og:title': title, 'og:description': description, 'og:url': ORIGIN + page.path, 'og:type': 'website' }
    for (const [key, value] of Object.entries(wanted)) if (metaOf(html, key) !== value) fail(`${key} does not match`)
    for (const key of ['og:image', 'twitter:image'])
      if (metaOf(html, key) !== ORIGIN + OG_IMAGE.path) fail(`${key} is missing`)
    for (const key of ['twitter:card', 'twitter:title', 'twitter:description', 'og:image:alt', 'og:image:width'])
      if (!metaOf(html, key)) fail(`${key} is missing`)
  }
  if (link(html, 'icon').length < 3 || !link(html, 'apple-touch-icon').length || !link(html, 'manifest').length)
    fail('icon links are incomplete')
}

function checkSchema(page, html, fail) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  if (page.noindex) return blocks.length ? fail('a noindex page has structured data') : undefined
  if (blocks.length !== 1) return fail(`${blocks.length} structured data blocks`)
  const graph = JSON.parse(blocks[0][1])['@graph']
  const find = (type) => graph.find((node) => node['@type'] === type)
  const business = find('FoodEstablishment')
  if (!business?.address || !business.telephone || !business.logo || !business['@id']) fail('business data is incomplete')
  if (!find('WebSite')) fail('WebSite data is missing')
  if (!find(page.schema)) fail(`${page.schema} data is missing`)
  if (page.schema === 'FAQPage' && find('FAQPage').mainEntity.length !== faqsOf(html).length) fail('FAQ data does not match')
  if (!page.crumb) return
  const shown = html.match(/<nav class="[^"]*crumbs"[\s\S]*?<\/nav>/)?.[0] || ''
  const visible = [...shown.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => textOf(m[1]))
  const data = find('BreadcrumbList')?.itemListElement.map((item) => item.name) || []
  if (visible.join('>') !== data.join('>') || data.length !== trail(page).length) fail('breadcrumbs do not match their data')
}

function checkBody(html, fail) {
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]))
  if (levels.filter((level) => level === 1).length !== 1) fail('needs exactly one h1')
  levels.forEach((level, i) => i && level > levels[i - 1] + 1 && fail(`heading jumps from h${levels[i - 1]} to h${level}`))
  const main = mainOf(html)
  for (const { attrs } of tags(html, 'img')) {
    if (attrs.alt === undefined) fail(`${attrs.src} has no alt`)
    if (!attrs.width || !attrs.height) fail(`${attrs.src} has no width and height`)
  }
  const priority = tags(main, 'img').filter(({ attrs }) => attrs.fetchpriority === 'high')
  if (priority.length > 1 || priority.some(({ attrs }) => attrs.loading === 'lazy')) fail('main image priority is wrong')
  if (EMAIL.test(html)) fail('contains an email address or email form code')
  if (/\sstyle="/.test(html)) fail('has a style attribute, which the security policy blocks')
  if (!tags(html, 'a').some(({ attrs }) => attrs.href === SITECRAF)) fail('footer credit is missing')
}

function checkLinks(page, html, pages, fail) {
  const inbound = new Set()
  const ids = (text) => new Set([...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
  for (const { attrs } of tags(html, 'a')) {
    const { href = '' } = attrs
    if (attrs.target === '_blank' && !/noopener/.test(attrs.rel)) fail(`${href} opens a new tab without rel=noopener`)
    if (href.startsWith('tel:')) {
      if (!BUSINESS.phones.includes(href.slice(4))) fail(`unknown phone link ${href}`)
    } else if (href.startsWith('https://wa.me/')) {
      const url = new URL(href)
      if (url.pathname !== '/' + WHATSAPP_NUMBER || !url.searchParams.get('text')) fail(`bad WhatsApp link ${href}`)
    } else if (/^[/#]/.test(href)) {
      const url = new URL(href, ORIGIN + (page.path || '/404'))
      const target = href.startsWith('#') ? html : pages.get(url.pathname)
      if (!target) fail(`broken link ${href}`)
      else if (url.hash && !ids(target).has(url.hash.slice(1))) fail(`${href} points at a missing section`)
      if (url.pathname !== page.path) inbound.add(url.pathname)
    } else if (!href.startsWith('https://')) fail(`unexpected link "${href}"`)
  }
  return inbound
}

function checkFiles(texts, fail) {
  const all = texts.join('\n')
  for (const [ref] of all.matchAll(/\/assets\/[\w./-]+\.\w+/g)) if (!existsSync(PUBLIC + ref)) fail(`missing file ${ref}`)
  for (const file of walk(PUBLIC)) {
    const name = file.split('/').pop()
    if (!/^[a-z0-9.-]+$/.test(name)) fail(`${file} is not lowercase with hyphens`)
    if (/\.(webp|avif|png|jpe?g)$/.test(name) && statSync(file).size > LIMITS.imageBytes) fail(`${file} is too large`)
    if (/\/images\//.test(file) && !all.includes(name)) fail(`${file} is not used`)
  }
}

export function audit() {
  const problems = []
  const read = (file) => readFileSync(`${PUBLIC}/${file}`, 'utf8')
  const html = new Map(PAGES.map((page) => [page.file, read(page.file)]))
  const byPath = new Map(PAGES.filter((page) => page.path).map((page) => [page.path, html.get(page.file)]))
  const linked = new Set()
  const shared = new Map()

  for (const page of PAGES) {
    const text = html.get(page.file)
    const fail = (message) => problems.push(`${page.file}: ${message}`)
    checkHead(page, text, fail)
    checkSchema(page, text, fail)
    checkBody(text, fail)
    checkLinks(page, text, byPath, fail).forEach((path) => linked.add(path))
    // The header, footer and action bar are repeated by hand, so compare them across pages.
    const frame = text.slice(text.indexOf('<body>'), text.indexOf('<main')) + text.slice(text.indexOf('</main>'))
    const same = frame.replace(/ aria-current="page"/g, '').replace(/data-wa href="[^"]*"/g, 'data-wa').replace(/\s+/g, ' ')
    shared.set(same, [...(shared.get(same) || []), page.file])
  }
  const site = (message) => problems.push(`site: ${message}`)
  if (shared.size > 1) site(`header or footer differs: ${[...shared.values()].map((files) => files.join(', ')).join(' | ')}`)
  for (const get of [titleOf, (text) => metaOf(text, 'description')]) {
    const values = [...html.values()].map(get)
    if (new Set(values).size !== values.length) site('duplicate title or description')
  }
  const unlisted = readdirSync(PUBLIC).filter((file) => file.endsWith('.html') && !html.has(file))
  if (unlisted.length) site(`pages missing from scripts/site.config.mjs: ${unlisted.join(', ')}`)
  for (const page of PAGES.filter((p) => !p.noindex)) if (!linked.has(page.path)) site(`nothing links to ${page.path}`)

  const locs = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  const indexable = PAGES.filter((page) => !page.noindex).map((page) => ORIGIN + page.path)
  if (locs.join() !== indexable.join()) site('sitemap does not list exactly the indexable pages')
  const robots = read('robots.txt')
  if (/^Disallow:\s*\S/m.test(robots) || !robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) site('robots.txt is wrong')
  const code = walk(`${PUBLIC}/assets`).filter((file) => /\.(css|js)$/.test(file)).map((file) => readFileSync(file, 'utf8'))
  checkFiles([...html.values(), ...code], site)
  outOfDate().forEach((path) => site(`${path} is out of date, run npm run sync`))
  return { pages: PAGES.length, indexable: indexable.length, problems }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const { pages, indexable, problems } = audit()
  process.stdout.write(
    problems.length
      ? `Audit failed with ${problems.length} problem(s):\n  ${problems.join('\n  ')}\n`
      : `Audit passed: ${pages} pages, ${indexable} indexable, 0 problems.\n`,
  )
  process.exitCode = problems.length ? 1 : 0
}
