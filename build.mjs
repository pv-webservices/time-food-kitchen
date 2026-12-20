import { mkdir, writeFile, copyFile, stat, rm } from 'node:fs/promises'
import sharp from 'sharp'
import { meals } from './src/data.mjs'
import { pages, layout, domain } from './src/pages.mjs'
import { images } from './src/components.mjs'

const out = 'dist/assets'
await rm('dist', { recursive: true, force: true })
await mkdir(out, { recursive: true })
async function transform(file, name, width, quality = 85) {
  const dest = out + '/' + name + '.webp'
  const source = await stat(file)
  const current = await stat(dest).catch(() => null)
  if (current && current.mtimeMs > Math.max(source.mtimeMs, (await stat('build.mjs')).mtimeMs)) return
  await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(dest)
}
for (const [id, { w }] of Object.entries(images)) {
  for (const width of w) await transform('originals/' + id + '.png', id + '-' + width, width, 80)
}
await transform('public/website logo.png', 'logo', 560, 96)
await transform('public/Founder Image-1.png', 'founder', 420, 93)
await transform('public/Founder chef-2.png', 'kitchen', 520, 93)
for (const [pkg, file, name] of [
  ['@fontsource/rozha-one', 'rozha-one-latin-400-normal', 'rozha-latin'],
  ['@fontsource/rozha-one', 'rozha-one-latin-ext-400-normal', 'rozha-latin-ext'],
  ['@fontsource-variable/figtree', 'figtree-latin-wght-normal', 'figtree-latin'],
  ['@fontsource-variable/figtree', 'figtree-latin-ext-wght-normal', 'figtree-latin-ext'],
]) {
  const dir = 'node_modules/' + pkg
  await copyFile(`${dir}/files/${file}.woff2`, `${out}/${name}.woff2`)
  await copyFile(dir + '/LICENSE', out + '/' + name.split('-')[0] + '-license.txt')
}
for (const name of ['site.css', 'site.js', 'select.js', 'validate.js', 'icon.svg', 'chevron.svg'])
  await copyFile('src/' + name, out + '/' + name)
for (const [route, page] of Object.entries(pages)) {
  await writeFile('dist/' + (route.slice(1) || 'index') + '.html', layout(route, ...page))
}
await writeFile(
  'dist/404.html',
  layout(
    '/404',
    'Page not found',
    'This page could not be found.',
    '<section class="policy section feature"><div class="wrap narrow"><p class="eyebrow">404</p><h1>Page not <em>found.</em></h1><p class="lead">This page could not be found. Let’s get you back to the good food.</p><div class="buttons"><a class="btn" href="/"><span>Back to home</span></a><a class="btn outline" href="/meal-plans"><span>See meal plans</span></a></div></div></section>',
  ),
)
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages)
    .map((path) => '<url><loc>' + domain + path + '</loc></url>')
    .join('\n')}</urlset>`,
)
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + domain + '/sitemap.xml\n')
console.log('Built ' + Object.keys(pages).length + ' pages')
