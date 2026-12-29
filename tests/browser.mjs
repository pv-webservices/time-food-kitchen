// Shared set-up for the browser tests: the local server, the installed Chrome and every page path.
import { chromium } from 'playwright-core'
import { PAGES } from '../scripts/site.config.mjs'
import { startServer } from '../scripts/serve.mjs'

export const PATHS = [...PAGES.filter((page) => page.path).map((page) => page.path), '/no-such-page']

/** Starts the site and Chrome. Requests to other hosts are blocked, so no test can contact anyone. */
export async function launch() {
  const site = await startServer()
  const browser = await chromium.launch({ channel: 'chrome' })
  async function open(path, options = {}) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options })
    const problems = []
    const outbound = []
    await context.route(
      (url) => url.origin !== site.url,
      (route) => {
        outbound.push(route.request().url())
        return route.abort()
      },
    )
    const page = await context.newPage()
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
    page.on('response', (res) => res.status() >= 400 && problems.push(`${res.status()} ${res.url()}`))
    const response = await page.goto(site.url + path, { waitUntil: 'load' })
    return { page, context, problems, outbound, response }
  }
  return { site, open, close: () => browser.close().finally(site.close) }
}
