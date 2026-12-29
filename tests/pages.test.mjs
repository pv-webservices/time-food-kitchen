import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { launch, PATHS } from './browser.mjs'

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')

let env
before(async () => (env = await launch()))
after(() => env.close())

/** Violations of WCAG 2.1 A and AA, one line each. */
async function axe(page) {
  await page.evaluate(AXE)
  return page.evaluate(async () => {
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
    const { violations } = await globalThis.axe.run(document, { runOnly: tags })
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  })
}

describe('every page', { concurrency: 4 }, () => {
  for (const path of PATHS) {
    const missing = path === '/no-such-page'
    test(`${path} loads without errors and has no accessibility violations`, async () => {
      for (const width of [375, 1280]) {
        const { page, context, problems, outbound, response } = await env.open(path, {
          viewport: { width, height: 900 },
          reducedMotion: 'reduce',
        })
        assert.equal(response.status(), missing ? 404 : 200)
        assert.deepEqual(await axe(page), [], `axe at ${width}px`)
        const broken = await page.evaluate(async () => {
          const shown = [...document.images].filter((image) => image.offsetWidth)
          for (const image of shown) image.loading = 'eager'
          const late = () => new Promise((done) => setTimeout(done, 10_000, 'late'))
          const states = shown.map((image) => Promise.race([image.decode().then(() => 'ok', () => 'broken'), late()]))
          return (await Promise.all(states)).flatMap((state, i) => (state === 'ok' ? [] : `${state}: ${shown[i].src}`))
        })
        assert.deepEqual(broken, [], 'broken images')
        assert.deepEqual(problems.filter((p) => !(missing && /404/.test(p))), [], 'browser errors')
        assert.deepEqual(outbound, [], 'the page must not call other hosts')
        await context.close()
      }
    })
  }

  test('open menu, chat card and form errors have no accessibility violations', async () => {
    const phone = { viewport: { width: 375, height: 800 }, reducedMotion: 'reduce' }
    const menu = await env.open('/', phone)
    await menu.page.click('.toggle')
    assert.deepEqual(await axe(menu.page), [])
    const chat = await env.open('/', { reducedMotion: 'reduce' })
    await chat.page.click('.wa-float')
    assert.deepEqual(await axe(chat.page), [])
    const form = await env.open('/trial', phone)
    await form.page.click('.submit:enabled')
    assert.equal(await form.page.locator('.field-error').count(), 5)
    assert.deepEqual(await axe(form.page), [])
    await Promise.all([menu, chat, form].map(({ context }) => context.close()))
  })
})
