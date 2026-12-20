import { meals, questions, topics, contact } from './data.mjs'
import { icon, vegMark } from './icons.mjs'

export { icon, vegMark }

// Responsive image sets built by build.mjs: [small, large] widths and the source aspect.
export const images = {
  thali: { w: [640, 1280], ratio: [1254, 1254] },
  serving: { w: [768, 1536], ratio: [1536, 1024] },
  'hero-wide': { w: [960, 1536], ratio: [1536, 1024] },
  'hero-tall': { w: [640, 1024], ratio: [1024, 1536] },
  'roti-tawa': { w: [480, 900], ratio: [1024, 1536] },
  'tiffin-packed': { w: [480, 960], ratio: [1254, 1254] },
  'fresh-produce': { w: [768, 1400], ratio: [1536, 1024] },
  ...Object.fromEntries(meals.map((m) => [m.id, { w: [400, 800], ratio: [1402, 1122] }])),
}

export function photo(id, alt, sizes, eager = false, cls = '') {
  const { w, ratio } = images[id]
  return `<img${cls ? ` class="${cls}"` : ''} src="/assets/${id}-${w[1]}.webp" srcset="/assets/${id}-${w[0]}.webp ${w[0]}w, /assets/${id}-${w[1]}.webp ${w[1]}w" sizes="${sizes}" width="${ratio[0]}" height="${ratio[1]}" alt="${alt}" ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>`
}

export const btn = (href, text, style = '', label = '') =>
  `<a href="${href}" class="btn ${style}"${label ? ` aria-label="${label}"` : ''}><span>${text}</span>${style.includes('plain') ? '' : icon.arrow}</a>`
export const eyebrow = (text, light = false) =>
  `<p class="eyebrow${light ? ' light' : ''}">${icon.leaf}<span>${text}</span></p>`
export const trialLink = (m) => '/free-trial?meal=' + m.id

export const logo = (eager = true) =>
  `<a class="brand" href="/" aria-label="JUST NOW home"><img width="2053" height="766" src="/assets/logo.webp" alt="JUST NOW – home cooked happiness" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></a>`

export const nav = [
  ['/', 'Home'],
  ['/meal-plans', 'Meal Plans'],
  ['/six-day-meal-plan', '6-Day Plan'],
  ['/about-us', 'Our Story'],
  ['/faqs', 'FAQs'],
  ['/contact-us', 'Contact'],
]

const waLink = (text = 'Hello Just Now, I would like to know more about your vegetarian meal plans.') =>
  `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`

export function header(path) {
  return `<a href="#main" class="skip">Skip to content</a>
<a href="/free-trial" class="topbar"><span class="topbar-in">${vegMark}<b>3-day free trial</b> on any meal plan<span class="dot" aria-hidden="true">·</span><u>Try Just Now</u></span></a>
<header class="site"><div class="wrap head">
 ${logo()}
 <button class="toggle" type="button" aria-expanded="false" aria-controls="navigation" aria-label="Open menu"><i></i><i></i><i></i></button>
 <nav id="navigation" aria-label="Main">
  <p class="drawer-label" aria-hidden="true">Menu</p>
  <ul>${nav.map(([url, name]) => `<li><a href="${url}"${path === url ? ' aria-current="page"' : ''}>${name}</a></li>`).join('')}</ul>
  <div class="drawer-foot">
   <a href="/free-trial" class="btn gold block"><span>Start 3-Day Free Trial</span>${icon.arrow}</a>
   <p>${vegMark} 100% pure vegetarian · from ₹139 a meal</p>
  </div>
 </nav>
 <a href="/free-trial" class="btn head-cta"><span><span class="xs-hide">Start </span>Free Trial</span>${icon.arrow}</a>
 <div class="scrim" hidden></div>
</div></header>`
}

export const footer = () => `<footer class="site-foot">
 <div class="wrap foot-cta">
  <div><p class="eyebrow light">${icon.leaf}<span>Ready when you are</span></p><p class="foot-title">Ready for home-cooked <em>happiness?</em></p></div>
  <div class="buttons">${btn('/free-trial', 'Try 3 Days Free', 'gold')}${btn('/meal-plans', 'Compare Meals', 'ghost')}</div>
 </div>
 <div class="wrap foot">
  <div class="foot-brand">${logo(false)}<p>Home cooked happiness. 100% pure vegetarian meals, prepared with an Executive Chef’s care.</p><p class="small">A brand of Time Food Kitchen.</p></div>
  <div><h2>Explore</h2><ul>${nav
    .slice(1)
    .map(([url, name]) => `<li><a href="${url}">${name}</a></li>`)
    .join('')}<li><a href="/free-trial">Free Trial</a></li></ul></div>
  <div><h2>Meal choices</h2><ul>${meals.map((m) => `<li><a href="${trialLink(m)}">${m.name} Meal <span>₹${m.price}</span></a></li>`).join('')}</ul></div>
  <div><h2>Get in touch</h2><ul>
   <li><a href="/contact-us">${icon.chat}Send an enquiry</a></li>
   <li><a href="/contact-us?topic=area">${icon.pin}Check service in your area</a></li>
   ${contact.whatsapp ? `<li><a href="${waLink()}" rel="noopener" target="_blank">${icon.whatsapp}WhatsApp us</a></li>` : ''}
   ${contact.phone ? `<li><a href="tel:+${contact.phone}">${icon.phone}+${contact.phone}</a></li>` : ''}
   ${contact.email ? `<li><a href="mailto:${contact.email}">${icon.mail}${contact.email}</a></li>` : ''}
  </ul></div>
 </div>
 <div class="wrap legal"><span>© ${new Date().getFullYear()} Just Now · Time Food Kitchen</span><span class="legal-links"><a href="/privacy-policy">Privacy policy</a><a href="/">timefoodkitchen.in</a></span></div>
</footer>
<div class="dock">
 <a href="/free-trial" class="btn gold"><span>Try 3 Days Free</span>${icon.arrow}</a>
 ${contact.whatsapp ? `<a class="wa" href="${waLink()}" rel="noopener" target="_blank" aria-label="Chat with Just Now on WhatsApp">${icon.whatsapp}</a>` : `<a class="wa alt" href="/contact-us" aria-label="Send an enquiry to the kitchen">${icon.chat}</a>`}
</div>
${contact.whatsapp ? `<a class="wa-float" href="${waLink()}" rel="noopener" target="_blank" aria-label="Chat with Just Now on WhatsApp">${icon.whatsapp}</a>` : ''}`

export function mealCard(m, i, { level = 3, eager = false } = {}) {
  return `<article class="meal" id="${m.id}" data-reveal data-d="${i * 0.08}">
 <div class="meal-img">${photo(m.id, m.alt, '(max-width: 760px) 84vw, (max-width: 1080px) 45vw, 24vw', eager)}
  <span class="price"><b>₹${m.price}</b><small>per meal</small></span></div>
 <div class="meal-body">
  <p class="meal-tag">${m.tagline}</p>
  <h${level}>${m.name} Meal</h${level}>
  <ul>${m.items.map((item) => `<li>${icon.check}<span>${item}</span></li>`).join('')}</ul>
  ${btn(trialLink(m), 'Try free for 3 days', 'outline block', 'Try free for 3 days – ' + m.name + ' Meal')}
 </div></article>`
}

export const cards = ({ carousel = false, level = 3, eager = false } = {}) => `<div class="cards${carousel ? ' carousel' : ''}"${carousel ? ' tabindex="0" aria-label="Meal plans, scroll sideways for more"' : ''}>${meals
  .map((m, i) => mealCard(m, i, { level, eager }))
  .join('')}</div>
${carousel ? `<div class="carousel-ui" aria-hidden="true"><button type="button" class="nav-btn prev" tabindex="-1">${icon.arrow}</button><span class="dots">${meals.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span><button type="button" class="nav-btn next" tabindex="-1">${icon.arrow}</button></div>` : ''}
<p class="cards-note"><small>Meal images are illustrative. Actual dishes may vary.</small><a href="/free-trial">Try any meal plan free for 3 days ${icon.arrow}</a></p>`

export const days = `<ol class="days" aria-label="Six days of meals">${[1, 2, 3, 4, 5, 6]
  .map((n) => `<li data-reveal data-d="${n * 0.06}"><small>Day</small><b>${n}</b></li>`)
  .join('')}</ol>`

export const steps = (heading = 'h2') => `<section class="steps section"><div class="wrap">
 <div class="section-head center" data-reveal>${eyebrow('Getting started')}<${heading}>Try it before you decide.</${heading}><p>Three simple steps from choosing your plate to a regular routine of homestyle food.</p></div>
 <ol class="step-list">${[
   [icon.plate, 'Choose a meal', 'Pick Fantasy, Zorba, Nawabi or Bombay from our four vegetarian plates.', '/meal-plans', 'See meal plans'],
   [icon.form, 'Request your trial', 'Share your name, number, meal and area to arrange three days free.', '/free-trial', 'Request trial'],
   [icon.calendar, 'Continue your plan', 'Enjoyed it? Enquire about the six-day meal plan for your routine.', '/six-day-meal-plan', 'About the 6-day plan'],
 ]
   .map(
     ([ic, title, text, link, cta], i) =>
       `<li data-reveal data-d="${i * 0.1}"><span class="step-icon">${ic}<b>${i + 1}</b></span><h3>${title}</h3><p>${text}</p><a class="textlink" href="${link}">${cta} ${icon.arrow}</a></li>`,
   )
   .join('')}</ol>
</div></section>`

export function story(full = false) {
  const h = full ? 'h1' : 'h2'
  return `<section class="story section${full ? ' feature' : ''}"><div class="wrap story-grid">
 <figure class="collage" data-reveal>
  <div class="arch"><img src="/assets/founder.webp" width="312" height="473" ${full ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="The founder of Just Now in chef’s whites behind a table of prepared dishes"></div>
  <div class="snap"><img src="/assets/kitchen.webp" width="406" height="269" loading="lazy" decoding="async" alt="The founder plating food in a professional kitchen"></div>
  <figcaption><b>Executive Chef</b> &amp; founder</figcaption>
 </figure>
 <div class="story-copy" data-reveal data-d=".1">${eyebrow('Our story')}<${h}>A chef’s experience. <em>A home’s warmth.</em></${h}>
  <p class="lead">With 30 years of experience as an Executive Chef in hospitality, our founder brings a lifetime of culinary expertise to Just Now.</p>
  <p>His ambition is simple: to serve pure vegetarian, home-cooked food that brings the familiar comfort of home to everyday life.</p>
  <div class="years"><span aria-hidden="true" class="count">30</span><div><strong><span class="sr">30 </span>Years of hospitality experience</strong><span>Executive Chef &amp; founder</span></div></div>
  ${full ? btn('/meal-plans', 'Explore Meal Plans') : btn('/about-us', 'Read Our Story', 'outline')}
 </div></div></section>`
}

function selectField(id, name, label, options, { required = false, optional = false } = {}) {
  return `<div class="field"><label for="${id}" id="${id}-label">${label}${optional ? ' <small>(optional)</small>' : ''}</label>
 <select id="${id}" name="${name}"${required ? ' required' : ''}>${options}</select></div>`
}

export function form(type = 'trial') {
  const trial = type === 'trial'
  const mealOptions = `<option value="">Select a meal plan</option>${meals.map((m) => `<option value="${m.id}">${m.name} Meal · ₹${m.price}</option>`).join('')}`
  return `<form class="enquiry" action="/api/enquiry" method="post" aria-labelledby="${type}-heading">
 <div class="form-head"><h2 id="${type}-heading">${trial ? 'Request your <span class="nb">3-day</span> free trial' : 'Send an enquiry'}</h2><p>${trial ? 'Takes under a minute. The kitchen will confirm dates and availability with you.' : 'Tell us what you’d like to know and the kitchen will get back to you.'}</p></div>
 <div class="fields">
 ${
   trial
     ? '<input type="hidden" name="topic" value="trial">'
     : `<div class="wide">${selectField(
         type + '-topic',
         'topic',
         'What can we help with?',
         Object.entries(topics)
           .map(([id, title]) => `<option value="${id}" ${id === 'general' ? 'selected' : ''}>${title}</option>`)
           .join(''),
       )}</div>`
 }
 <div class="field"><label for="${type}-name">Full name</label><input id="${type}-name" name="name" autocomplete="name" required minlength="2" maxlength="80" placeholder="Enter your name"></div>
 <div class="field"><label for="${type}-phone">Mobile number</label><input id="${type}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="+91 98XXX XXXXX"></div>
 ${selectField(type + '-meal', 'meal', 'Preferred meal', mealOptions, { required: trial, optional: !trial })}
 <div class="field"><label for="${type}-area">Area / PIN code${trial ? '' : ' <small>(optional)</small>'}</label><input id="${type}-area" name="area" ${trial ? 'required' : ''} maxlength="100" autocomplete="postal-code" placeholder="Locality or 6-digit PIN"></div>
 ${trial ? '' : `<div class="field wide"><label for="${type}-message">Message</label><textarea id="${type}-message" rows="4" maxlength="800" name="message" required placeholder="Tell us what you’d like to know"></textarea></div>`}
 <input type="text" hidden tabindex="-1" autocomplete="off" name="website" aria-label="Leave blank">
 </div>
 <button class="btn block submit" type="submit"><span>${trial ? 'Request My Free Trial' : 'Send Enquiry'}</span>${icon.arrow}</button>
 <p class="notice">${icon.check}<span>No payment needed. We use your details only to respond. <a href="/privacy-policy">Privacy policy</a></span></p>
 <p class="status" role="status" tabindex="-1"></p></form>`
}

export const trial = (full = false) => {
  const h = full ? 'h1' : 'h2'
  return `<section class="trial section${full ? ' feature' : ''}" id="trial"><div class="wrap trial-panel">
 <div class="trial-copy" data-reveal>${eyebrow('3-day free trial', true)}<${h}>Your next meal <em>is just now.</em></${h}>
  <p>Experience Just Now for yourself. Request a three-day free trial for any of our four vegetarian meals.</p>
  <ul class="ticks">${['3 days free on any meal plan', 'Choose Fantasy, Zorba, Nawabi or Bombay', 'No payment details needed to request'].map((t) => `<li>${icon.check}<span>${t}</span></li>`).join('')}</ul>
  <div class="trial-img">${photo('tiffin-packed', 'An open steel tiffin with dal, green bean sabzi, rice and soft chapatis on a sunny table', '(max-width: 760px) 90vw, 36vw', full)}</div>
  ${full ? '<p class="fine">Choose a meal and share your area so the kitchen can confirm availability and dates. <a href="/meal-plans">Compare meals</a></p>' : ''}
 </div>
 <div class="trial-form" data-reveal data-d=".12">${form()}</div>
</div></section>`
}

export const faq = (arr = questions) =>
  `<div class="faq-list">${arr.map(([q, a]) => `<details><summary><span>${q}</span><i aria-hidden="true">${icon.plus}</i></summary><div class="answer"><p>${a}</p></div></details>`).join('')}</div>`

export const pagehead = ({ tag, title, lead, img, alt, actions = '', small = '' }) => `<section class="pagehead"><div class="wrap pagehead-grid">
 <div class="pagehead-copy">${eyebrow(tag, true)}<h1>${title}</h1><p class="lead">${lead}</p>${actions ? `<div class="buttons">${actions}</div>` : ''}${small}</div>
 <div class="pagehead-img">${photo(img, alt, '(max-width: 760px) 92vw, 44vw', true)}</div>
</div></section>`
