import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { WHATSAPP_NUMBER } from '../public/assets/config.js'
import { BUSINESS, PAGES } from '../scripts/site.config.mjs'
import { launch, PATHS } from './browser.mjs'

let env
before(async () => (env = await launch()))
after(() => env.close())

/** Opens a page with window.open replaced, so WhatsApp is never contacted. */
async function openForm(path, { blocked = false } = {}) {
  const session = await env.open(path, { reducedMotion: 'reduce' })
  await session.page.evaluate((isBlocked) => {
    globalThis.opened = []
    window.open = (...args) => (globalThis.opened.push(args), isBlocked ? null : {})
  }, blocked)
  await session.page.waitForSelector('.submit:enabled')
  return session
}
const message = async (page) => {
  const opened = await page.evaluate(() => globalThis.opened)
  assert.equal(opened.length, 1)
  const url = new URL(opened[0][0])
  assert.equal(url.origin + url.pathname, `https://wa.me/${WHATSAPP_NUMBER}`)
  return url.searchParams.get('text')
}
async function fillTrial(page) {
  await page.fill('#trial-name', 'Asha Rao & family')
  await page.fill('#trial-phone', '+91 98765-43210')
  await page.click('#trial-meal-btn')
  await page.click('[role=option]:has-text("Zorba")')
  await page.fill('#trial-area', '400093')
  await page.check('#trial-consent')
}

describe('WhatsApp and phone', { concurrency: 4 }, () => {
  for (const path of PATHS)
    test(`${path} links go to the right numbers with a page-specific message`, async () => {
      const { page, context } = await env.open(path)
      const hrefs = await page.$$eval('a[href*="wa.me"], a[href^="tel:"]', (links) => links.map((a) => a.href))
      const calls = hrefs.filter((href) => href.startsWith('tel:'))
      const chats = hrefs.filter((href) => !href.startsWith('tel:')).map((href) => new URL(href))
      assert.ok(calls.length && calls.every((href) => BUSINESS.phones.includes(href.slice(4))))
      assert.ok(chats.length && chats.every((url) => url.pathname === '/' + WHATSAPP_NUMBER))
      assert.ok(chats.every((url) => url.searchParams.get('text').startsWith('Hello Just Now!')))
      const { whatsapp } = PAGES.find((p) => p.path === path) || PAGES.find((p) => p.noindex)
      const general = await page.$$eval('a[data-wa]', (links) => links.map((a) => a.href))
      assert.ok(general.length && general.every((href) => new URL(href).searchParams.get('text') === whatsapp))
      await context.close()
    })

  test('a WhatsApp button opens the chat in a new tab', async () => {
    const { page, context, outbound } = await env.open('/')
    await page.click('.head-wa')
    await context.waitForEvent('page', { timeout: 5000 }).catch(() => {})
    assert.equal(outbound.length, 1)
    assert.ok(outbound[0].startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=Hello`))
    await context.close()
  })

  test('trial form: errors are tied to fields, focus moves to the first one and values are kept', async () => {
    const { page, context } = await openForm('/trial')
    await page.fill('#trial-area', 'Andheri East')
    await page.fill('#trial-phone', '12345')
    await page.click('.submit')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'trial-name')
    assert.match(await page.textContent('.status'), /Full name, Mobile number, Preferred meal, Privacy policy/)
    for (const id of ['trial-name', 'trial-phone', 'trial-meal-btn', 'trial-consent']) {
      const field = page.locator('#' + id)
      assert.equal(await field.getAttribute('aria-invalid'), 'true', id)
      assert.ok(await page.textContent('#' + (await field.getAttribute('aria-describedby'))), id)
    }
    assert.equal(await page.locator('#trial-area').getAttribute('aria-invalid'), null)
    assert.equal(await page.inputValue('#trial-area'), 'Andheri East')
    assert.equal(await page.inputValue('#trial-phone'), '12345')
    assert.deepEqual(await page.evaluate(() => globalThis.opened), [])
    await page.fill('#trial-name', 'Asha')
    assert.equal(await page.locator('#trial-name').getAttribute('aria-invalid'), null)
    assert.equal(await page.locator('#trial-phone').getAttribute('aria-invalid'), 'true')
    await context.close()
  })

  test('trial form: a valid request opens WhatsApp with the message and claims nothing was sent', async () => {
    const { page, context } = await openForm('/trial')
    await fillTrial(page)
    await page.click('.submit')
    assert.equal(
      await message(page),
      'Hello Just Now! I would like to request a 3-day trial.\n\n' +
        'Name: Asha Rao & family\nPhone: +91 98765-43210\nMeal: Zorba Meal · ₹149\nArea / PIN: 400093',
    )
    assert.match(await page.textContent('.status'), /not sent until you press Send/)
    assert.equal(await page.inputValue('#trial-name'), 'Asha Rao & family')
    assert.ok(!page.url().includes('Asha'))
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0)
    await context.close()
  })

  test('when WhatsApp cannot open, the visitor keeps the details and gets a link and a phone number', async () => {
    const { page, context } = await openForm('/trial', { blocked: true })
    await fillTrial(page)
    await page.click('.submit')
    const status = page.locator('.status')
    assert.match(await status.textContent(), /did not open/)
    const [chat, call] = await status.locator('a').evaluateAll((links) => links.map((a) => a.href))
    assert.match(new URL(chat).searchParams.get('text'), /Name: Asha Rao & family/)
    assert.equal(call, 'tel:' + BUSINESS.phones[0])
    assert.equal(await page.inputValue('#trial-area'), '400093')
    await context.close()
  })

  test('contact form: checks values set by a script and preselects the topic from the link', async () => {
    const { page, context } = await openForm('/contact-us?topic=privacy')
    await page.evaluate(() => {
      document.querySelector('#contact-name').value = 'Ravi'
      document.querySelector('#contact-phone').value = '1234567890123456'
      document.querySelector('#contact-message').value = 'Please delete my details.'
      document.querySelector('#contact-consent').checked = true
    })
    await page.click('.submit')
    assert.equal(await page.locator('.field-error').count(), 1)
    assert.equal(await page.evaluate(() => document.activeElement.id), 'contact-phone')
    await page.fill('#contact-phone', '9876543210')
    await page.click('.submit')
    assert.match(await message(page), /^Hello Just Now! Enquiry: Privacy request\n\nName: Ravi/)
    await context.close()
  })

  test('without JavaScript the form cannot be submitted and direct links are offered', async () => {
    const { page, context } = await env.open('/contact-us', { javaScriptEnabled: false })
    assert.ok(await page.isDisabled('.submit'))
    assert.ok(await page.isVisible('noscript .status'))
    assert.ok(await page.isVisible('.direct a[href*="wa.me"]'))
    assert.ok(await page.isVisible('.direct a[href^="tel:"]'))
    await context.close()
  })

  test('plan picker writes the chosen plan into the WhatsApp link', async () => {
    const { page, context } = await env.open('/meal-plans?meal=bombay')
    await page.waitForFunction(() => document.querySelector('[data-out=summary]').textContent.includes('Bombay'))
    await page.check('input[value=both]', { force: true })
    await page.check('input[value=three]', { force: true })
    const text = new URL(await page.getAttribute('[data-out=order]', 'href')).searchParams.get('text')
    assert.match(text, /Bombay Meal\nLunch and dinner\n3 months \(156 meals\)\nPrice on website: ₹23,735/)
    await context.close()
  })
})
