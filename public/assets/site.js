import { waUrl } from './whatsapp.js?v=5ed5aded'

const root = document.documentElement
root.classList.add('js')
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

/* ── Header & right-side drawer ── */
const header = document.querySelector('header.site')
const toggle = document.querySelector('.toggle')
const scrim = document.querySelector('.scrim')
const drawerClose = document.querySelector('.drawer-close')
const isOpen = () => toggle.getAttribute('aria-expanded') === 'true'
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  root.classList.toggle('menu-open', open)
}
drawerClose.addEventListener('click', () => {
  setMenu(false)
  toggle.focus()
})
toggle.addEventListener('click', () => {
  setMenu(!isOpen())
  if (isOpen()) drawerClose.focus({ preventScroll: true })
})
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

/* ── WhatsApp chat card (desktop). Without JavaScript the button is a plain WhatsApp link. ── */
const waWidget = document.querySelector('.wa-widget')
const waPanel = waWidget.querySelector('.wa-panel')
const waButton = waWidget.querySelector('.wa-float')
waButton.setAttribute('role', 'button')
waButton.setAttribute('aria-controls', 'wa-panel')
function setChat(open, returnFocus = false) {
  waPanel.hidden = !open
  waWidget.classList.toggle('open', open)
  waButton.setAttribute('aria-expanded', String(open))
  if (returnFocus) waButton.focus()
}
setChat(false)
waButton.addEventListener('click', (event) => {
  event.preventDefault()
  setChat(waPanel.hidden)
})
waButton.addEventListener('keydown', (event) => {
  if (event.key !== ' ') return
  event.preventDefault()
  setChat(waPanel.hidden)
})
waPanel.querySelector('.wa-close').addEventListener('click', () => setChat(false, true))
waPanel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setChat(false)))
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !waPanel.hidden) setChat(false, true)
})
document.addEventListener('click', (event) => {
  if (!waPanel.hidden && !waWidget.contains(event.target)) setChat(false)
})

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
if (dock && 'IntersectionObserver' in window) {
  const watch = new IntersectionObserver((entries) => {
    formVisible = entries.some((e) => e.isIntersecting)
    onScroll()
  })
  // Observers report once as soon as the page is laid out, so this also sets the first state.
  document.querySelectorAll('form.enquiry, .site-foot .legal').forEach((el) => watch.observe(el))
} else onScroll()

/* ── Enquiry form. Its button stays disabled until this loads, so details never end up in the page
   address. The direct WhatsApp and call links beside it always work. ── */
const form = document.querySelector('form.enquiry')
if (form) import('./enquiry.js?v=a5547b07').then(({ initEnquiry }) => initEnquiry(form))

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

/* ── Plan picker ── */
const planner = document.querySelector('.planner')
if (planner) import('./planner.js?v=6b8c8dac').then(({ initPlanner }) => initPlanner(planner, waUrl))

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
  // Only hide what starts below the fold, so nothing visible ever flashes. An observer supplies the
  // positions after the first layout, where measuring here would force the browser to do one early.
  const sorter = new IntersectionObserver((entries) => {
    sorter.disconnect()
    for (const { target, boundingClientRect } of entries) {
      if (boundingClientRect.top <= innerHeight) continue
      target.classList.add('pending')
      observer.observe(target)
    }
  })
  revealables.forEach((el) => sorter.observe(el))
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
