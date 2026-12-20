import { chromium } from 'playwright'
import { SMTPServer } from 'smtp-server'
import { createSite } from './server.mjs'
import { pages } from './src/pages.mjs'
import { meals } from './src/data.mjs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { strict as assert } from 'node:assert'
import nodemailer from 'nodemailer'
const out = 'output/playwright/'
await mkdir(out, { recursive: true })
const received = []
const smtp = new SMTPServer({
  disabledCommands: ['AUTH', 'STARTTLS'],
  onData(stream, session, cb) {
    let body = ''
    stream.on('data', (chunk) => (body += chunk))
    stream.on('end', () => {
      received.push(body)
      cb()
    })
  },
})
smtp.listen(0, '127.0.0.1')
await once(smtp.server, 'listening')
const mail = nodemailer.createTransport({
  host: '127.0.0.1',
  port: smtp.server.address().port,
  ignoreTLS: true,
})
const server = createSite(
  { MAIL_FROM: 'website@example.invalid', MAIL_TO: 'kitchen@example.invalid' },
  mail,
).listen(0, '127.0.0.1')
await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port
let browser
const errors = new Set(),
  links = new Set(),
  checks = []
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
try {
  browser = await chromium.launch({ channel: process.env.QA_BROWSER || 'chrome' })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.on('pageerror', (err) => errors.add(String(err)))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.add(res.status() + ' ' + res.url())
  })
  for (const width of [1440, 390, 320, 540, 768, 900, 1024, 1280]) {
    await page.setViewportSize({ width, height: width > 1000 ? 940 : 844 })
    for (const path of Object.keys(pages)) {
      const response = await page.goto(base + path)
      assert.equal(response.status(), 200)
      const info = await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager'
            return img.decode()
          }),
        )
        return {
          links: [...document.links].map((a) => a.pathname),
          overflow: document.documentElement.scrollWidth - innerWidth,
          h1: document.querySelectorAll('h1').length,
          canonical: document.querySelector('link[rel=canonical]').href,
          animations: document.getAnimations().length,
        }
      })
      info.links.forEach((url) => links.add(url))
      if (
        info.overflow ||
        info.h1 !== 1 ||
        info.animations ||
        info.canonical !== 'https://timefoodkitchen.in' + path
      )
        errors.add(JSON.stringify({ path, width, info }))
      if ([390, 1440].includes(width)) {
        const name = (path.slice(1) || 'home') + '-' + width
        await page.screenshot({ path: out + name + '.png', fullPage: true })
        await page.evaluate(await readFile(axePath, 'utf8'))
        const violations = await page.evaluate(async () =>
          (
            await axe.run(document, {
              runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            })
          ).violations.map((v) => [v.id, v.nodes.map((n) => n.target.join(' ')).slice(0, 4)]),
        )
        if (violations.length) errors.add(JSON.stringify({ name, violations }))
      }
      checks.push({ path, width, axe: [390, 1440].includes(width) })
    }
    console.log('Checked', width)
  }
  for (const link of links) assert(Object.hasOwn(pages, link), 'Broken link ' + link)
  for (const [path, status] of [
    ['/sitemap.xml', 200],
    ['/robots.txt', 200],
    ['/.private/enquiries.jsonl', 404],
    ['/public/website%20logo.png', 404],
    ['/missing', 404],
  ]) {
    assert.equal((await fetch(base + path)).status, status)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base)
  const toggle = page.locator('.toggle')
  await toggle.click()
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Home')
  await page.keyboard.press('Escape')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  // The drawer must open fully on the right even after scrolling down.
  await page.evaluate(() => scrollTo(0, 2400))
  await toggle.click()
  const drawer = await page.locator('#navigation').evaluate((n) => {
    const r = n.getBoundingClientRect()
    return { right: Math.round(r.right), top: r.top, bottom: Math.round(r.bottom), w: innerWidth, h: innerHeight }
  })
  assert.equal(drawer.right, drawer.w)
  assert.equal(drawer.top, 0)
  assert.equal(drawer.bottom, drawer.h)
  await page.locator('nav a[href="/faqs"]').click()
  await page.locator('summary').first().press('Enter')
  assert.equal(await page.locator('details[open]').count(), 1)
  for (const meal of meals) {
    await page.goto(base + '/meal-plans')
    await page.locator('#' + meal.id + ' .btn').click()
    await page.waitForURL(base + '/free-trial?meal=' + meal.id, { waitUntil: 'load' })
    assert.equal(await page.inputValue('[name=meal]'), meal.id)
  }
  // Themed dropdown mirrors the native select.
  await page.locator('.select-btn').click()
  await page.locator('[role=option]', { hasText: 'Nawabi' }).click()
  assert.equal(await page.inputValue('[name=meal]'), 'nawabi')
  await page.locator('.select-btn').press('ArrowDown')
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  assert.equal(await page.inputValue('[name=meal]'), 'bombay')
  await page.fill('[name=name]', 'Test Only')
  await page.fill('[name=phone]', '12345')
  await page.fill('[name=area]', 'Test Area')
  await page.locator('form button[type=submit]').click()
  assert.equal(await page.evaluate(() => document.activeElement.name), 'phone')
  await page.fill('[name=phone]', '+91 90000 00000')
  await page.locator('form button[type=submit]').click()
  await page.waitForFunction(() =>
    document.querySelector('[role=status]').textContent.includes('Thank you'),
  )
  assert.match(received[0], /Bombay Meal/)
  await page.goto(base + '/six-day-meal-plan')
  await page.locator('.rows a').first().click()
  await page.waitForURL(base + '/contact-us?topic=six&meal=fantasy', { waitUntil: 'load' })
  assert.equal(await page.inputValue('[name=topic]'), 'six')
  assert.equal(await page.inputValue('[name=meal]'), 'fantasy')
  await page.fill('[name=name]', 'Test Only')
  await page.fill('[name=phone]', '9000000000')
  await page.fill('[name=message]', 'Test schedule request')
  await page.locator('form button[type=submit]').click()
  await page.waitForFunction(() =>
    document.querySelector('[role=status]').textContent.includes('Thank you'),
  )
  assert.match(received[1], /Test schedule request/)
  await page.goto(base)
  await page.fill('[name=name]', 'QA Example')
  await page.fill('[name=phone]', '9000000000')
  await page.fill('[name=area]', 'Test area')
  await page.selectOption('[name=meal]', 'zorba')
  await page.route('**/api/enquiry', (r) => r.abort())
  await page.locator('form button[type=submit]').click()
  await page.waitForSelector('[role=status].error')
  assert.equal(await page.inputValue('[name=area]'), 'Test area')
  await page.unroute('**/api/enquiry')
  await page.locator('form button[type=submit]').click()
  await page.waitForFunction(() =>
    document.querySelector('[role=status]').textContent.includes('Thank you'),
  )
  assert.equal(received.length, 3)
  const valid = {
    name: 'Test Only',
    phone: '9000000000',
    area: 'Test Area',
    meal: 'fantasy',
    topic: 'trial',
  }
  for (const fields of [
    { name: ' ' },
    { phone: '1234' },
    { area: '123' },
    { meal: 'unknown' },
    { website: 'spam' },
  ]) {
    const resp = await fetch(base + '/api/enquiry', {
      method: 'POST',
      body: new URLSearchParams({ ...valid, ...fields }),
    })
    assert.equal(resp.status, 422)
  }
  assert.equal(received.length, 3)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.goto(base)
  for (const offset of [450, 1550, 2890, 1900, 0]) {
    await page.evaluate((y) => scrollTo(0, y), offset)
    await page.waitForTimeout(350)
    assert.equal(
      await page.locator('header').evaluate((h) => h.classList.contains('compact')),
      offset > 0,
    )
  }
  await page.locator('.years').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1100)
  assert.equal(await page.locator('.count').textContent(), '30')
  console.log(
    checks.length,
    'pages,',
    checks.filter((c) => c.axe).length,
    'axe scans,',
    received.length,
    'local mail captures',
    [...errors],
  )
  await writeFile(
    out + 'results.json',
    JSON.stringify(
      { checks, links: [...links], localMail: received.length, errors: [...errors] },
      null,
      2,
    ),
  )
  assert.equal(errors.size, 0)
} finally {
  await browser?.close()
  server.close()
  smtp.close()
}
