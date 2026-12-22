import { validate } from './validate.js'
import { enhanceSelect } from './select.js'
import { WHATSAPP_NUMBER } from './config.js'

const whatsapp = String(WHATSAPP_NUMBER || '').replace(/\D/g, '')
const waUrl = (text) => 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(text)
function openWhatsApp(text) {
  // A real link click keeps the user gesture, so browsers open WhatsApp instead of blocking a popup.
  const link = Object.assign(document.createElement('a'), {
    href: waUrl(text),
    target: '_blank',
    rel: 'noopener',
  })
  document.body.append(link)
  link.click()
  link.remove()
}
// WhatsApp buttons stay hidden until a number is set in assets/config.js.
if (whatsapp) {
  const hello = 'Hello Just Now, I would like to know more about your vegetarian meal plans.'
  document.querySelectorAll('[data-wa]').forEach((el) => (el.hidden = false))
  document.querySelectorAll('[data-wa-link]').forEach((a) => (a.href = waUrl(hello)))
  document.querySelectorAll('[data-no-wa]').forEach((el) => (el.hidden = true))
}

const root = document.documentElement
root.classList.add('js')
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

/* ── Header & right-side drawer ── */
const header = document.querySelector('header.site')
const toggle = document.querySelector('.toggle')
const scrim = document.querySelector('.scrim')
const isOpen = () => toggle.getAttribute('aria-expanded') === 'true'
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  root.classList.toggle('menu-open', open)
}
toggle.addEventListener('click', () => setMenu(!isOpen()))
scrim.addEventListener('click', () => setMenu(false))
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen()) {
    setMenu(false)
    toggle.focus()
  }
})
document.querySelectorAll('#navigation a').forEach((a) => a.addEventListener('click', () => setMenu(false)))
document.addEventListener('focusin', (e) => {
  if (isOpen() && !e.target.closest('#navigation,.toggle')) setMenu(false)
})
matchMedia('(max-width:1080px)').addEventListener('change', () => setMenu(false))

/* ── Compact header and mobile dock on scroll ── */
const dock = document.querySelector('.dock')
const hero = document.querySelector('.hero, .pagehead, .feature')
let formVisible = false
function onScroll() {
  if (scrollY > 65) header.classList.add('compact')
  if (scrollY < 30) header.classList.remove('compact')
  if (dock) {
    const past = hero ? hero.getBoundingClientRect().bottom < 0 : scrollY > 500
    dock.classList.toggle('show', past && !formVisible)
  }
}
addEventListener('scroll', onScroll, { passive: true })
onScroll()
if (dock && 'IntersectionObserver' in window) {
  const watch = new IntersectionObserver((entries) => {
    formVisible = entries.some((e) => e.isIntersecting)
    onScroll()
  })
  document.querySelectorAll('form.enquiry, .site-foot .legal').forEach((el) => watch.observe(el))
}

const form = document.querySelector('form.enquiry')
if (form && location.search) {
  const params = new URLSearchParams(location.search)
  for (const name of ['topic', 'meal']) {
    const value = params.get(name)
    const field = value && form.elements[name]
    if (field && [...field.options].some((o) => o.value === value)) field.value = value
  }
}

/* ── Themed dropdowns ── */
document.querySelectorAll('form.enquiry select').forEach(enhanceSelect)

/* ── Enquiry form ── */
if (form) {
  form.noValidate = true
  const status = form.querySelector('[role=status]')
  form.addEventListener('input', (e) => {
    e.target.setCustomValidity?.('')
    e.target.removeAttribute('aria-invalid')
    status.textContent = ''
    status.classList.remove('error')
  })
  function invalid(field, message) {
    if (field.tagName === 'SELECT') {
      const trigger = field.parentElement.querySelector('.select-btn')
      trigger.setAttribute('aria-invalid', 'true')
      trigger.focus()
      status.classList.add('error')
      status.textContent = message
      return
    }
    field.setAttribute('aria-invalid', 'true')
    field.setCustomValidity(message)
    field.reportValidity()
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    const error = validate(values)
    if (error) return invalid(form.elements[error.field], error.message)
    const missing = [...form.elements].find((el) => el.willValidate && !el.checkValidity())
    if (missing)
      return invalid(
        missing,
        missing.tagName === 'SELECT' ? 'Please choose a meal plan.' : missing.validationMessage,
      )
    if (!whatsapp) {
      status.classList.add('error')
      status.textContent = 'WhatsApp enquiries are not set up yet. Please try again later.'
      return status.focus()
    }
    openWhatsApp(enquiryText(values))
    status.classList.remove('error')
    status.textContent = 'WhatsApp is opening with your request. Press Send in WhatsApp to reach the kitchen.'
    status.focus()
  })
  function enquiryText(values) {
    const label = (name) => form.elements[name]?.selectedOptions?.[0]?.textContent.trim()
    const intro =
      values.topic === 'trial'
        ? 'Hello Just Now! I would like to request a 3-day trial.'
        : 'Hello Just Now! Enquiry: ' + label('topic')
    const lines = [
      intro,
      '',
      'Name: ' + values.name.trim(),
      'Mobile: ' + values.phone.trim(),
      values.meal && 'Meal: ' + label('meal'),
      values.area?.trim() && 'Area / PIN: ' + values.area.trim(),
      values.message?.trim() && 'Message: ' + values.message.trim(),
    ]
    return lines
      .filter((line) => line !== undefined && line !== false && line !== '')
      .join('\n')
      .replace('\n', '\n\n')
  }
}

/* ── Meal carousel (mobile) ── */
document.querySelectorAll('.cards.carousel').forEach((track) => {
  const ui = track.nextElementSibling
  if (!ui?.classList.contains('carousel-ui')) return
  const dots = [...ui.querySelectorAll('.dots i')]
  const cards = [...track.children]
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft
  const current = () => Math.round(track.scrollLeft / step())
  const go = (i) =>
    track.scrollTo({
      left: Math.max(0, Math.min(cards.length - 1, i)) * step(),
      behavior: reduce.matches ? 'auto' : 'smooth',
    })
  ui.querySelector('.prev').addEventListener('click', () => go(current() - 1))
  ui.querySelector('.next').addEventListener('click', () => go(current() + 1))
  track.addEventListener(
    'scroll',
    () => {
      const i = current()
      dots.forEach((d, n) => d.classList.toggle('on', n === i))
    },
    { passive: true },
  )
})

/* ── Plan prices: meal picker (mobile) ── */
document.querySelectorAll('.rates-board').forEach((board) => {
  const buttons = [...board.querySelectorAll('.rates-pick button')]
  const contents = [...board.querySelectorAll('thead .holds')]
  const cells = board.querySelectorAll('td[data-meal]')
  const note = board.querySelector('.rates-holds')
  function show(index) {
    const { meal } = buttons[index].dataset
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
    cells.forEach((cell) => cell.classList.toggle('on', cell.dataset.meal === meal))
    note.textContent = contents[index].textContent
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => show(index)))
  show(0)
})

/* ── Reveals and counter ── */
const revealables = [...document.querySelectorAll('[data-reveal]')]
for (const el of revealables) if (el.dataset.d) el.style.transitionDelay = el.dataset.d + 's'
if (!reduce.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target
        observer.unobserve(el)
        if (el.matches('.count')) countUp(el)
        else {
          el.classList.remove('pending')
          // Drop the stagger once revealed so hover transitions respond instantly.
          setTimeout(() => (el.style.transitionDelay = ''), 1200)
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  )
  for (const el of revealables) {
    // Only hide what starts below the fold, so nothing visible ever flashes.
    if (el.getBoundingClientRect().top > innerHeight) {
      el.classList.add('pending')
      observer.observe(el)
    }
  }
  document.querySelectorAll('.count').forEach((el) => observer.observe(el))
}
function countUp(el) {
  const target = Number(el.textContent) || 30
  const start = performance.now()
  function tick(time) {
    const t = Math.min(1, Math.max(0, (time - start) / 1100))
    el.textContent = Math.round(target * (1 - (1 - t) ** 3))
    if (t < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
