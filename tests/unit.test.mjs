import assert from 'node:assert/strict'
import { test } from 'node:test'
import { enquiryText } from '../public/assets/enquiry.js'
import { quote } from '../public/assets/planner.js'
import { validate } from '../public/assets/validate.js'
import { waUrl } from '../public/assets/whatsapp.js'
import { audit } from '../scripts/audit.mjs'
import { faqsOf, tags, textOf } from '../scripts/html.mjs'

const REQUIRED = ['name', 'phone', 'message', 'consent']
const good = { name: 'Asha Rao', phone: '+91 98765 43210', message: 'Do you deliver to Powai?', consent: 'yes' }
const failing = (changes, required = REQUIRED) => validate({ ...good, ...changes }, required).map((e) => e.field)

test('accepts a complete enquiry', () => assert.deepEqual(failing({}), []))

test('phone needs 10 to 15 digits after removing spaces and punctuation', () => {
  for (const phone of ['9876543210', '+91-98765-43210', '(022) 2345 6789', '123456789012345'])
    assert.deepEqual(failing({ phone }), [], phone)
  for (const phone of ['', '987654321', '1234567890123456', '98765abc10', '++919876543210'])
    assert.deepEqual(failing({ phone }), ['phone'], phone)
})

test('reports every invalid field in form order', () =>
  assert.deepEqual(failing({ name: 'A', phone: '1', message: ' ', consent: undefined }), REQUIRED))

test('enforces lengths and rejects markup in names', () => {
  assert.deepEqual(failing({ name: 'x'.repeat(81) }), ['name'])
  assert.deepEqual(failing({ name: '<b>Asha</b>' }), ['name'])
  assert.deepEqual(failing({ message: 'x'.repeat(801) }), ['message'])
})

test('optional fields may be empty but are checked when filled', () => {
  assert.deepEqual(failing({ area: '', meal: '' }), [])
  assert.deepEqual(failing({ area: '012345' }), ['area'])
  assert.deepEqual(failing({ area: '400093' }), [])
  assert.deepEqual(failing({ area: '', meal: '' }, [...REQUIRED, 'area', 'meal']), ['meal', 'area'])
})

test('WhatsApp link uses digits only and survives special characters', () => {
  const text = 'A & B? #1 50% ₹139\nनमस्ते "quote" +91'
  const url = new URL(waUrl(text))
  assert.equal(url.origin + url.pathname, 'https://wa.me/917304749013')
  assert.equal(url.searchParams.get('text'), text)
})

test('enquiry message lists only the details that were given', () => {
  const text = enquiryText({ ...good, topic: 'area', meal: '', area: ' ' }, { topic: 'Delivery in my area', meal: 'Select' })
  const expected =
    'Hello Just Now! Enquiry: Delivery in my area\n\nName: Asha Rao\nPhone: +91 98765 43210\nMessage: Do you deliver to Powai?'
  assert.equal(text, expected)
  assert.match(enquiryText({ ...good, topic: 'trial' }, {}), /^Hello Just Now! I would like to request a 3-day trial\./)
})

test('plan prices match the figures on the site', () => {
  assert.deepEqual(quote({ price: 139, mealsPerDay: 1, days: 26, off: 10 }), {
    meals: 26, regular: 3614, total: 3253, saving: 361,
  })
  assert.equal(quote({ price: 179, mealsPerDay: 2, days: 78, off: 15 }).total, 23735)
})

test('HTML helpers read attributes, text and FAQs', () => {
  assert.equal(tags('<a href="/x?a=1&amp;b=2" data-wa>', 'a')[0].attrs.href, '/x?a=1&b=2')
  assert.equal(textOf('<b>One</b> &amp; <i>two</i>.'), 'One & two.')
  const page = '<main><details><summary><span>Q?</span></summary><div><p>A.</p></div></details></main>'
  assert.deepEqual(faqsOf(page), [{ question: 'Q?', answer: 'A.' }])
})

test('site audit has no problems', () => assert.deepEqual(audit().problems, []))
