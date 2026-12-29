// Writes the generated parts of the site into public/: SEO tags, structured data, page-specific
// WhatsApp links, versioned asset URLs and sitemap.xml. Safe to run as often as you like.
// `node scripts/sync.mjs --check` changes nothing and fails if a file is out of date.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { WHATSAPP_NUMBER } from '../public/assets/config.js'
import { encode, faqsOf, mainOf, metaOf, titleOf } from './html.mjs'
import { BUSINESS, OG_IMAGE, ORIGIN, PAGES } from './site.config.mjs'

const PUBLIC = 'public'
const LASTMOD_FILE = 'scripts/lastmod.json'
const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/
const VERSION = /\?v=[0-9a-f]{8}/g

const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 8)
const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
export const waUrl = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`

/* ── Structured data ── */
function businessSchema() {
  return {
    '@type': 'FoodEstablishment',
    '@id': `${ORIGIN}/#business`,
    name: BUSINESS.name,
    alternateName: BUSINESS.alternateName,
    description: BUSINESS.description,
    url: `${ORIGIN}/`,
    logo: `${ORIGIN}/icon-512x512.png`,
    image: ORIGIN + OG_IMAGE.path,
    telephone: BUSINESS.phones,
    priceRange: BUSINESS.priceRange,
    servesCuisine: ['Indian', 'Vegetarian'],
    hasMenu: `${ORIGIN}/meal-plans`,
    areaServed: { '@type': 'City', name: 'Mumbai' },
    address: { '@type': 'PostalAddress', ...BUSINESS.address },
    parentOrganization: { '@type': 'Organization', name: BUSINESS.parent },
  }
}

export function trail(page) {
  const chain = []
  for (let at = page; at?.crumb; at = PAGES.find((p) => p.path === at.parent)) chain.unshift(at)
  return [{ crumb: 'Home', path: '/' }, ...chain]
}

function schemaFor(page, html, title, description) {
  const url = ORIGIN + page.path
  const webPage = {
    '@type': page.schema,
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#business` },
  }
  if (page.schema === 'FAQPage')
    webPage.mainEntity = faqsOf(html).map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    }))
  const webSite = {
    '@type': 'WebSite',
    '@id': `${ORIGIN}/#website`,
    url: `${ORIGIN}/`,
    name: BUSINESS.name,
    alternateName: BUSINESS.parent,
    inLanguage: 'en-IN',
    publisher: { '@id': `${ORIGIN}/#business` },
  }
  const graph = [businessSchema(), webSite, webPage]
  if (page.crumb)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: trail(page).map(({ crumb, path }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb,
        item: ORIGIN + path,
      })),
    })
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

/* ── Head tags ── */
function seoBlock(page, html) {
  const title = titleOf(html)
  const description = metaOf(html, 'description')
  const meta = (key, name, content) => `<meta ${key}="${name}" content="${encode(String(content))}" />`
  const image = ORIGIN + OG_IMAGE.path
  const lines = [
    '<!-- seo:start · written by `npm run sync`, do not edit by hand -->',
    meta('name', 'robots', page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'),
  ]
  if (!page.noindex)
    lines.push(
      `<link rel="canonical" href="${ORIGIN + page.path}" />`,
      meta('property', 'og:site_name', BUSINESS.name),
      meta('property', 'og:locale', 'en_IN'),
      meta('property', 'og:type', 'website'),
      meta('property', 'og:title', title),
      meta('property', 'og:description', description),
      meta('property', 'og:url', ORIGIN + page.path),
      meta('property', 'og:image', image),
      meta('property', 'og:image:type', 'image/jpeg'),
      meta('property', 'og:image:width', OG_IMAGE.width),
      meta('property', 'og:image:height', OG_IMAGE.height),
      meta('property', 'og:image:alt', OG_IMAGE.alt),
      meta('name', 'twitter:card', 'summary_large_image'),
      meta('name', 'twitter:title', title),
      meta('name', 'twitter:description', description),
      meta('name', 'twitter:image', image),
      meta('name', 'twitter:image:alt', OG_IMAGE.alt),
    )
  lines.push(
    '<link rel="icon" href="/favicon.ico" sizes="48x48" />',
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any" />',
    '<link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96" />',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />',
    '<link rel="manifest" href="/site.webmanifest" />',
  )
  if (!page.noindex)
    lines.push(`<script type="application/ld+json">${schemaFor(page, html, title, description)}</script>`)
  lines.push('<!-- seo:end -->')
  return lines.join('\n    ')
}

/* ── WhatsApp links ── */
function linkWhatsApp(page, html) {
  const own = `href="${waUrl(page.whatsapp)}"`
  return html
    .replace(/https:\/\/wa\.me\/\d+/g, `https://wa.me/${WHATSAPP_NUMBER}`)
    .replace(/<a\b[^>]*\bdata-wa\b[^>]*>/g, (tag) => tag.replace(/href="[^"]*"/, own))
}

/* ── Versioned asset URLs, so browsers can keep files for a year ── */
function versioner() {
  const done = new Map()
  const inText = (text, base) =>
    text
      .replace(VERSION, '')
      .replace(/\/assets\/[\w./-]+\.(?:css|js|webp|avif|svg|png|woff2)/g, (ref) => `${ref}?v=${stamp(PUBLIC + ref).version}`)
      .replace(/'\.\/([\w-]+\.js)'/g, (_, name) => `'./${name}?v=${stamp(`${base}/${name}`).version}'`)

  function stamp(path) {
    if (done.has(path)) return done.get(path)
    if (!existsSync(path)) throw new Error(`Missing asset: ${path}`)
    const isText = /\.(css|js)$/.test(path)
    const text = isText ? inText(read(path), path.replace(/\/[^/]+$/, '')) : null
    const result = { text, version: hash(isText ? text : path.endsWith('.svg') ? read(path) : readFileSync(path)) }
    done.set(path, result)
    return result
  }
  return { inText, changedAssets: () => [...done].filter(([, r]) => r.text !== null).map(([p, r]) => [p, r.text]) }
}

/* ── Sitemap. A page's date only moves when its own title, description or content changes. ── */
function sitemap(contents, today) {
  const known = existsSync(LASTMOD_FILE) ? JSON.parse(read(LASTMOD_FILE)) : {}
  const dates = Object.fromEntries(
    PAGES.filter((page) => !page.noindex).map((page) => {
      const html = contents.get(page.file)
      const content = hash(titleOf(html) + metaOf(html, 'description') + mainOf(html).replace(VERSION, ''))
      const same = known[page.path]?.content === content
      return [page.path, { content, date: same ? known[page.path].date : today }]
    }),
  )
  const urls = Object.entries(dates).map(
    ([path, { date }]) => `  <url><loc>${ORIGIN + path}</loc><lastmod>${date}</lastmod></url>`,
  )
  return {
    dates: JSON.stringify(dates, null, 2) + '\n',
    xml: [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      '</urlset>',
      '',
    ].join('\n'),
  }
}

/** Everything the sync would write, as a map of file path to text. */
export function generate(today = new Date().toISOString().slice(0, 10)) {
  const versions = versioner()
  const contents = new Map(
    PAGES.map((page) => {
      const html = linkWhatsApp(page, read(`${PUBLIC}/${page.file}`))
      if (!SEO_BLOCK.test(html)) throw new Error(`${page.file} has no seo:start / seo:end markers`)
      return [page.file, versions.inText(html.replace(SEO_BLOCK, () => seoBlock(page, html)), '')]
    }),
  )
  const { xml, dates } = sitemap(contents, today)
  return new Map([
    ...[...contents].map(([file, html]) => [`${PUBLIC}/${file}`, html]),
    ...versions.changedAssets(),
    [`${PUBLIC}/sitemap.xml`, xml],
    [`${PUBLIC}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`],
    [LASTMOD_FILE, dates],
  ])
}

export const outOfDate = () =>
  [...generate()].filter(([path, text]) => !existsSync(path) || read(path) !== text).map(([path]) => path)

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const stale = outOfDate()
  if (process.argv.includes('--check')) {
    process.stdout.write(stale.length ? `Out of date, run npm run sync:\n  ${stale.join('\n  ')}\n` : 'Up to date.\n')
    process.exitCode = stale.length ? 1 : 0
  } else {
    const files = generate()
    for (const path of stale) writeFileSync(path, files.get(path))
    process.stdout.write(`Sync done, ${stale.length} file(s) updated.\n`)
  }
}
