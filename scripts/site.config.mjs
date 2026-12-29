// Facts the scripts write into the pages. After changing anything here run `npm run sync`.

// The canonical address. Vercel redirects the other form (with or without www) to this one, so
// this must match the primary domain in Vercel → Project → Settings → Domains.
export const ORIGIN = 'https://www.timefoodkitchen.in'

export const BUSINESS = {
  name: 'JUST NOW',
  alternateName: 'Just Now by Time Food Kitchen',
  parent: 'Time Food Kitchen',
  description: '100% pure vegetarian home-cooked meals and tiffin plans, delivered all over Mumbai.',
  phones: ['+917304749013', '+917823849013'],
  priceRange: '₹139–₹179 per meal',
  address: {
    streetAddress: 'Near Paper Box, Mahakali Caves Road, Andheri East',
    addressLocality: 'Mumbai',
    addressRegion: 'Maharashtra',
    postalCode: '400093',
    addressCountry: 'IN',
  },
}

export const OG_IMAGE = {
  path: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'JUST NOW vegetarian meals: a brass thali with dal, sabzi, rice and rotis beside a steel tiffin',
}

// `whatsapp` is the message prefilled by the general WhatsApp links (marked data-wa) on that page.
// Titles and descriptions are not here: they are edited in each HTML file.
export const PAGES = [
  {
    file: 'index.html',
    path: '/',
    schema: 'WebPage',
    whatsapp: 'Hello Just Now! I would like to know more about your vegetarian meals.',
  },
  {
    file: 'meal-plans.html',
    path: '/meal-plans',
    crumb: 'Meal plans',
    schema: 'WebPage',
    whatsapp: 'Hello Just Now! I would like to enquire about your meal plans.',
  },
  {
    file: 'six-day-meal-plan.html',
    path: '/six-day-meal-plan',
    crumb: 'Six-day meal plan',
    parent: '/meal-plans',
    schema: 'WebPage',
    whatsapp: 'Hello Just Now! I would like to enquire about the six-day meal plan.',
  },
  {
    file: 'about-us.html',
    path: '/about-us',
    crumb: 'About us',
    schema: 'AboutPage',
    whatsapp: 'Hello Just Now! I read about your kitchen and would like to enquire about your meals.',
  },
  {
    file: 'trial.html',
    path: '/trial',
    crumb: '3-day trial',
    parent: '/meal-plans',
    schema: 'WebPage',
    whatsapp: 'Hello Just Now! I would like to enquire about the 3-day trial.',
  },
  {
    file: 'contact-us.html',
    path: '/contact-us',
    crumb: 'Contact us',
    schema: 'ContactPage',
    whatsapp: 'Hello Just Now! I have an enquiry for the kitchen.',
  },
  {
    file: 'faqs.html',
    path: '/faqs',
    crumb: 'FAQs',
    schema: 'FAQPage',
    whatsapp: 'Hello Just Now! I read your FAQs and have a question.',
  },
  {
    file: 'privacy-policy.html',
    path: '/privacy-policy',
    crumb: 'Privacy policy',
    schema: 'WebPage',
    whatsapp: 'Hello Just Now! I have a question about my details and your privacy policy.',
  },
  {
    file: '404.html',
    noindex: true,
    whatsapp: 'Hello Just Now! I could not find a page on your website. Can you help me?',
  },
]
