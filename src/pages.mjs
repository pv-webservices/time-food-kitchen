import { meals, questions, comparison } from './data.mjs'
import {
  btn,
  eyebrow,
  icon,
  vegMark,
  header,
  footer,
  photo,
  cards,
  days,
  steps,
  story,
  form,
  trial,
  faq,
  pagehead,
} from './components.mjs'

export const domain = 'https://timefoodkitchen.in'
export function layout(path, title, desc, content, preload = '') {
  return `<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | JUST NOW</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#073c25">
<link rel="canonical" href="${domain + path}">
<meta property="og:title" content="${title} | JUST NOW">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${domain + path}">
<meta property="og:image" content="${domain}/assets/hero-wide-1536.webp">
<link rel="icon" href="/assets/icon.svg">
<link rel="preload" as="font" href="/assets/rozha-latin.woff2" type="font/woff2" crossorigin>
<link rel="preload" as="font" href="/assets/figtree-latin.woff2" type="font/woff2" crossorigin>
${preload}<link rel="stylesheet" href="/assets/site.css">
<script type="module" src="/assets/site.js"></script>
</head><body>${header(path)}<main id="main">${content}</main>${footer()}</body></html>`
}

const heroPreload = `<link rel="preload" as="image" href="/assets/hero-tall-640.webp" media="(max-width: 760px)">
<link rel="preload" as="image" imagesrcset="/assets/hero-wide-960.webp 960w, /assets/hero-wide-1536.webp 1536w" imagesizes="100vw" media="(min-width: 761px)">
`

const hero = `<section class="hero" aria-labelledby="hero-title">
 <picture class="hero-media">
  <source media="(max-width: 760px)" srcset="/assets/hero-tall-640.webp 640w, /assets/hero-tall-1024.webp 1024w" sizes="100vw" width="1024" height="1536">
  <img src="/assets/hero-wide-1536.webp" srcset="/assets/hero-wide-960.webp 960w, /assets/hero-wide-1536.webp 1536w" sizes="100vw" width="1536" height="1024" fetchpriority="high" alt="A brass thali of dal, vegetable sabzi, rice, raita and rotis beside an open steel tiffin on green linen">
 </picture>
 <div class="wrap hero-grid">
  <div class="hero-copy">
   <p class="pure">${vegMark}<span>100% Pure Vegetarian</span></p>
   <h1 id="hero-title">Home-cooked happiness, <em>every day.</em></h1>
   <p class="lead">Comforting homestyle Indian meals, prepared with an Executive Chef’s care and served through a convenient <span class="nb">six-day</span> meal plan.</p>
   <div class="buttons">${btn('/free-trial', 'Try 3 Days Free', 'gold')}${btn('/meal-plans', 'Explore Meal Plans', 'ghost')}</div>
   <ul class="hero-facts">
    <li><b>₹139</b><span>meals from</span></li>
    <li><b>4</b><span>vegetarian plates</span></li>
    <li><b>30 yrs</b><span>chef experience</span></li>
   </ul>
  </div>
  <a class="sticker" href="/free-trial"><b>3</b><span>Days free <br>trial</span><small>Any meal plan</small></a>
 </div>
</section>`

const tickerItems = [
  '100% Pure Veg',
  'Home-cooked',
  'Freshly prepared',
  'Fantasy',
  'Zorba',
  'Nawabi',
  'Bombay',
  '3-Day Free Trial',
  '6-Day Meal Plan',
]
const ticker = `<div class="ticker" aria-hidden="true"><div class="ticker-track">${[0, 1]
  .map(() => `<span>${tickerItems.map((t) => `<b>${t}</b><i>✦</i>`).join('')}</span>`)
  .join('')}</div></div>`

const menu = (level = 'h2', carousel = true) => `<section class="menu section" id="meals"><div class="wrap">
 <div class="section-head split-head" data-reveal><div>${eyebrow('Our meal plans')}<${level}>A plate for every <em>appetite.</em></${level}></div><p>From everyday dal-roti favourites to biryani and parathas, choose the plate that feels right. Every meal is 100% pure vegetarian.</p></div>
 ${cards({ carousel })}
</div></section>`

const why = `<section class="why section"><div class="wrap">
 <div class="section-head center" data-reveal>${eyebrow('Why Just Now')}<h2>Familiar food, made <em>with care.</em></h2></div>
 <div class="bento">
  <figure class="tile t-photo t-roti" data-reveal>${photo('roti-tawa', 'A cook lifting a freshly puffed roti from an iron tawa in a home kitchen', '(max-width: 760px) 92vw, 40vw')}<figcaption><b>Freshly prepared, home-cooked meals.</b><span>Soft rotis, slow-simmered dal and seasonal sabzi, the way home food should taste.</span></figcaption></figure>
  <div class="tile t-veg" data-reveal data-d=".06">${vegMark}<h3>100% pure vegetarian</h3><p>Every plate, every day. Vegetarian meals, always.</p></div>
  <a class="tile t-chef" href="/about-us" data-reveal data-d=".12"><span class="big">30</span><h3>Years as an Executive Chef</h3><p>Hospitality expertise behind every meal. <u>Meet the founder</u></p></a>
  <figure class="tile t-photo t-produce" data-reveal data-d=".08">${photo('fresh-produce', 'Fresh vegetables, lentils, rice, flour and spices laid out on a stone counter', '(max-width: 760px) 92vw, 34vw')}<figcaption><b>Everyday homestyle staples.</b><span>Dal, sabzi, rice, rotis and parathas.</span></figcaption></figure>
  <a class="tile t-price" href="/meal-plans" data-reveal data-d=".14">${icon.rupee}<h3>From ₹139 a meal</h3><p>Four plates priced ₹139 to ₹179. <u>Compare meals</u></p></a>
  <a class="tile t-trial" href="/free-trial" data-reveal data-d=".2"><span class="big">3</span><h3>Days free on any plan</h3><p>Taste before you commit. <u>Request your trial</u></p></a>
 </div>
</div></section>`

function six(full) {
  const h = full ? 'h1' : 'h2'
  return `<section class="six${full ? ' feature' : ''}"><div class="six-grid">
 <div class="six-img">${photo('serving', 'A ladle of steaming dal poured into a bowl beside freshly made rotis', '(max-width: 900px) 100vw, 50vw', full)}</div>
 <div class="six-copy" data-reveal>${eyebrow('The 6-day meal plan', true)}
  <${h}>Six days of <em>homestyle food.</em></${h}>
  <p>Choose your favourite vegetarian meal plan and bring the comfort of home-cooked food into your regular routine.</p>
  ${days}
  <div class="buttons">${btn('/contact-us?topic=six', 'Enquire About 6-Day Plans', 'gold')}${full ? '' : btn('/six-day-meal-plan', 'How it works', 'ghost')}</div>
 </div></div></section>`
}

const faqPreview = `<section class="faq-preview section"><div class="wrap split">
 <div class="section-head" data-reveal>${eyebrow('Good to know')}<h2>Questions, <em>answered.</em></h2><p>Everything about the free trial, prices and meal choices.</p>${btn('/faqs', 'All FAQs', 'outline')}</div>
 <div data-reveal data-d=".1">${faq(questions.slice(0, 5))}</div>
</div></section>`

const home = `${hero}${ticker}${menu()}${why}${six(false)}${steps()}${story()}${faqPreview}${trial()}`

const compareTable = `<section class="compare section"><div class="wrap">
 <div class="section-head split-head" data-reveal><div>${eyebrow('Side by side')}<h2>Compare every <em>plate.</em></h2></div><p>What each meal includes at a glance. Scroll sideways on smaller screens.</p></div>
 <div class="table-wrap" data-reveal tabindex="0" role="region" aria-label="Meal comparison table"><table>
  <thead><tr><th scope="col">Meal items</th>${meals.map((m) => `<th scope="col"><span>${m.name}</span><b>₹${m.price}</b></th>`).join('')}</tr></thead>
  <tbody>${comparison.map(([label, ...vals]) => `<tr><th scope="row">${label}</th>${vals.map((v) => `<td${v === '—' ? ' class="none"' : ''}>${v === '—' ? '<span aria-label="Not included">—</span>' : v}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">Free trial</th>${meals.map((m) => `<td><a href="/free-trial?meal=${m.id}" aria-label="Try free – ${m.name} Meal">Try free</a></td>`).join('')}</tr></tfoot>
 </table></div>
</div></section>`

const difference = `<section class="difference section"><div class="wrap split">
 <div class="section-head" data-reveal>${eyebrow('Choosing a plate')}<h2>What’s the <em>difference?</em></h2>${btn('/contact-us', 'Ask about a meal', 'outline')}</div>
 <div class="choices" data-reveal data-d=".1">
  <article><span>${icon.plate}</span><h3>Rotis or chapatis?</h3><p>Fantasy comes with three rotis. Zorba has four chapatis. Both include a vegetable dish, dal, steamed rice and soup, salad or dessert.</p></article>
  <article><span>${icon.flame}</span><h3>In the mood for parathas?</h3><p>Nawabi pairs two parathas with veg dum biryani, a vegetable dish and raita. Bombay serves them with dal, vegetables, steamed rice and fruit salad.</p></article>
 </div>
</div></section>`

const plans = `${pagehead({
  tag: '100% pure vegetarian',
  title: 'Our meal <em>plans.</em>',
  lead: 'Four homestyle plates, from ₹139 per meal. Start with a free three-day trial, then continue with the six-day plan.',
  img: 'thali',
  alt: 'A brass vegetarian thali with soft rotis, basmati rice, dal, vegetable sabzi and raita',
  actions: btn('/free-trial', 'Try 3 Days Free', 'gold') + btn('/six-day-meal-plan', 'The 6-Day Plan', 'ghost'),
})}<section class="menu section"><div class="wrap">${cards({ level: 2 })}</div></section>${compareTable}${difference}${trial()}`

const week = `${six(true)}<section class="pick section"><div class="wrap split">
 <div class="section-head" data-reveal>${eyebrow('Your six days')}<h2>Which plate <em>feels like home?</em></h2>
 <p>Pick a meal to ask about the six-day plan. Share your area and preferred dates so the kitchen can check the schedule with you.</p><a class="textlink" href="/meal-plans">See all meal inclusions ${icon.arrow}</a></div>
 <div class="rows" data-reveal data-d=".1">${meals.map((m) => `<a href="/contact-us?topic=six&amp;meal=${m.id}"><span class="row-img">${photo(m.id, '', '96px')}</span><span class="row-text"><strong>${m.name} Meal</strong><small>${m.tagline}</small></span><span class="row-price">₹${m.price}<small>per meal</small></span><span class="row-go">${icon.arrowUpRight}</span></a>`).join('')}</div></div></section>${steps()}${trial()}`

const values = `<section class="values section"><div class="wrap">
 <div class="section-head center" data-reveal>${eyebrow('Time Food Kitchen')}<h2>Home cooked <em>happiness.</em></h2><p>A ladle of dal over steamed rice. A warm roti folded around a spoonful of sabzi. These are the small pleasures behind Just Now, a brand of Time Food Kitchen.</p></div>
 <div class="value-grid">
  <figure class="tile t-photo" data-reveal>${photo('roti-tawa', 'A cook lifting a freshly puffed roti from an iron tawa in a home kitchen', '(max-width: 760px) 92vw, 30vw')}<figcaption><b>Made the home way.</b><span>Freshly prepared, home-cooked meals.</span></figcaption></figure>
  <div class="value-list" data-reveal data-d=".1">
   <article>${icon.leaf}<div><h3>100% pure vegetarian</h3><p>Vegetarian meals, always. Every plate on our menu is pure veg.</p></div></article>
   <article>${icon.chef}<div><h3>A chef’s standards</h3><p>Three decades of hospitality kitchens, now focused on everyday home food.</p></div></article>
   <article>${icon.calendar}<div><h3>Built for your routine</h3><p>Our four vegetarian meals bring familiar combinations to your table through a six-day plan.</p></div></article>
   ${btn('/meal-plans', 'Explore Meal Plans')}
  </div>
 </div>
</div></section>`
const about = `${story(true)}${values}${six(false)}${trial()}`

const free = `${trial(true)}<section class="faq-preview section"><div class="wrap split"><div class="section-head" data-reveal>${eyebrow('Before you start')}<h2>About the <em>trial.</em></h2><p>Quick answers before you request your three free days.</p><a class="textlink" href="/faqs">All FAQs ${icon.arrow}</a></div><div data-reveal data-d=".1">${faq(questions.slice(0, 3))}</div></div></section>${menu('h2', true)}`

const contactPage = `<section class="contact section feature"><div class="wrap contact-grid">
 <div class="contact-copy" data-reveal>${eyebrow('Contact Just Now')}<h1>Talk to <em>our kitchen.</em></h1>
  <p class="lead">Curious about a meal or the six-day schedule? Send your question to Time Food Kitchen. Include your area or PIN code if you’d like to check service where you live.</p>
  <ul class="contact-cards">
   <li><a href="/free-trial">${icon.plate}<span><b>Start a free trial</b><small>3 days on any meal plan</small></span>${icon.arrowUpRight}</a></li>
   <li><a href="/contact-us?topic=area">${icon.pin}<span><b>Check your area</b><small>Share your locality or PIN code</small></span>${icon.arrowUpRight}</a></li>
   <li><a href="/faqs">${icon.chat}<span><b>Read the FAQs</b><small>Prices, trial and meal choices</small></span>${icon.arrowUpRight}</a></li>
  </ul>
  <div class="contact-photo">${photo('serving', 'Fresh dal and rotis ready to serve', '(max-width: 760px) 92vw, 40vw', true)}</div>
 </div>
 <div class="contact-form" data-reveal data-d=".1">${form('contact')}</div>
</div></section>`

const faqs = `${pagehead({
  tag: 'FAQs',
  title: 'Questions <em>answered.</em>',
  lead: 'Everything about the three-day trial, prices, meal choices and checking service in your area.',
  img: 'tiffin-packed',
  alt: 'An open steel tiffin with dal, green bean sabzi, rice and soft chapatis on a sunny table',
  actions: btn('/contact-us', 'Contact the Kitchen', 'gold'),
})}<section class="faq-page section"><div class="wrap split">
 <div class="section-head sticky" data-reveal>${eyebrow('Still curious?')}<h2>Ask the <em>kitchen.</em></h2><p>Have a question about your area or a particular meal? We’re happy to help.</p>${btn('/contact-us', 'Send an enquiry', 'outline')}</div>
 <div data-reveal data-d=".1">${faq()}</div></div></section>`

const privacy = `<section class="policy section feature"><div class="wrap narrow">${eyebrow('Time Food Kitchen')}<h1>Privacy <em>policy.</em></h1>
 <p class="lead">This notice explains how Time Food Kitchen handles enquiries submitted through the Just Now website.</p>
 <h2>Details you share</h2><p>When you request a trial we ask for your name, mobile number, preferred meal and area or PIN code. The contact form collects your name, mobile number, enquiry topic and message, along with any meal or area you choose to share. Please leave out payment details and sensitive personal information.</p>
 <h2>How we use your details</h2><p>We use these details to answer your questions, check availability and discuss your trial or meal plan. Sending a request does not place an order or start a paid subscription.</p>
 <h2>Storage and service providers</h2><p>Our website processes your request on the server. Hosting and email providers may process it to deliver it to the kitchen. We use network information temporarily to limit repeated submissions. This website does not set advertising cookies or use third-party analytics.</p>
 <h2>Questions, corrections and removal</h2><p>To ask about information you’ve shared, request a correction or ask us to delete an enquiry, select “Privacy request” on our contact form. Include the mobile number used for the original enquiry so we can identify it.</p>
 ${btn('/contact-us?topic=privacy', 'Contact us about privacy')}</div></section>`

export const pages = {
  '/': [
    'Vegetarian Tiffin & Home-Cooked Meals',
    'Enjoy home-cooked vegetarian meals from Time Food Kitchen. Choose from four plans starting at ₹139 per meal and request a free three-day trial.',
    home,
    heroPreload,
  ],
  '/meal-plans': [
    'Vegetarian Meal Plans from ₹139',
    'Compare the Fantasy, Zorba, Nawabi and Bombay meals by price and portion. Choose a vegetarian tiffin for your three-day trial.',
    plans,
  ],
  '/six-day-meal-plan': [
    'Six-Day Vegetarian Meal Plan',
    'Choose a homestyle vegetarian plate for your six-day plan and enquire about service in your area.',
    week,
  ],
  '/about-us': [
    'Our Story & Founder',
    'Meet the Executive Chef behind JUST NOW, a vegetarian meal service from Time Food Kitchen built on 30 years of hospitality experience.',
    about,
  ],
  '/free-trial': [
    'Request a 3-Day Free Trial',
    'Request three days free on any JUST NOW meal plan. Tell us your preferred meal and area so we can discuss your trial.',
    free,
  ],
  '/contact-us': [
    'Contact Time Food Kitchen',
    'Ask about vegetarian meals, six-day plans, your area or a free trial. Send an enquiry to the JUST NOW kitchen.',
    contactPage,
  ],
  '/faqs': [
    'Meal Plan FAQs',
    'Find answers about pricing, meal choices, the three-day free trial and arranging a six-day meal plan.',
    faqs,
  ],
  '/privacy-policy': [
    'Privacy Policy',
    'Learn how Time Food Kitchen handles the information you provide on JUST NOW enquiry forms and how to contact us about your details.',
    privacy,
  ],
}
