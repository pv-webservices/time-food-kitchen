import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { launch, PATHS } from './browser.mjs'

const WIDTHS = [320, 375, 768, 1024, 1440]
const MIN_TAP = 24

let env
before(async () => (env = await launch()))
after(() => env.close())

describe('layout, keyboard and motion', { concurrency: 3 }, () => {
  for (const path of PATHS) {
    test(`${path} fits every width with usable WhatsApp buttons`, async () => {
      const { page, context } = await env.open(path, { reducedMotion: 'reduce' })
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 })
        const report = await page.evaluate((min) => {
          const box = (el) => el.getBoundingClientRect()
          const visible = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box(el).width > 0
          const chats = [...document.querySelectorAll('a[href*="wa.me"]')].filter(visible)
          const controls = [...document.querySelectorAll('a, button, input, summary')].filter(visible)
          const inline = (el) => getComputedStyle(el).display === 'inline'
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            chats: chats.length,
            small: controls
              .filter((el) => !inline(el) && !el.closest('label') && !el.matches('.skip') && box(el).height < min)
              .map((el) => el.outerHTML.slice(0, 90)),
          }
        }, MIN_TAP)
        assert.ok(report.overflow <= 0, `${width}px scrolls sideways by ${report.overflow}px`)
        assert.ok(report.chats > 0, `no visible WhatsApp button at ${width}px`)
        assert.deepEqual(report.small, [], `small tap targets at ${width}px`)
      }
      await context.close()
    })
  }

  test('keyboard: skip link comes first, focus is visible and the menu closes with Escape', async () => {
    const { page, context } = await env.open('/', { viewport: { width: 375, height: 800 }, reducedMotion: 'reduce' })
    const focused = () => page.evaluate(() => document.activeElement.className)
    await page.keyboard.press('Tab')
    assert.equal(await focused(), 'skip')
    await page.keyboard.press('Enter')
    assert.match(page.url(), /#main$/)
    await page.focus('.toggle')
    await page.keyboard.press('Enter')
    assert.equal(await focused(), 'drawer-close')
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
    assert.notEqual(outline, 'none')
    await page.keyboard.press('Escape')
    assert.match(await focused(), /toggle/)
    await context.close()
  })

  test('reduced motion turns off animation', async () => {
    const { page, context } = await env.open('/', { reducedMotion: 'reduce' })
    const running = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 50).length,
    )
    assert.equal(running, 0)
    assert.equal(await page.locator('[data-reveal].pending').count(), 0)
    await context.close()
  })
})
