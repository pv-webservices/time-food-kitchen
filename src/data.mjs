export const meals = [
  {
    id: 'fantasy',
    tagline: 'The everyday classic',
    name: 'Fantasy',
    price: 139,
    alt: 'Rotis with mixed vegetables, dal, steamed rice and sliced salad',
    items: ['Soup / Salad / Dessert', '1 Vegetable Dish', '1 Dal', '3 Rotis', '1 Portion Steamed Rice'],
  },
  {
    id: 'zorba',
    tagline: 'Extra chapati comfort',
    name: 'Zorba',
    price: 149,
    alt: 'Chapatis, spinach and corn, dal, steamed rice and kheer',
    items: [
      'Soup / Salad / Dessert',
      '1 Vegetable Dish',
      '1 Dal',
      '4 Chapatis',
      '1 Portion Steamed Rice',
    ],
  },
  {
    id: 'nawabi',
    tagline: 'The biryani plate',
    name: 'Nawabi',
    price: 169,
    alt: 'Vegetable dum biryani with folded parathas, sabzi and raita',
    items: ['1 Vegetable Dish', '2 Parathas', 'Veg Dum Biryani (500 g)', '1 Raita'],
  },
  {
    id: 'bombay',
    tagline: 'Parathas &amp; fruit',
    name: 'Bombay',
    price: 179,
    alt: 'Layered parathas, dal, sabzi, steamed rice and fruit salad',
    items: ['1 Vegetable Dish', '2 Parathas', '1 Portion Steamed Rice', '1 Dal', '1 Fruit Salad'],
  },
]
// Public contact channels. Leave a value empty to hide it everywhere on the site.
// Add the kitchen's WhatsApp number in international format without + or spaces, e.g. '919800000000'.
export const contact = {
  whatsapp: '',
  phone: '',
  email: '',
}
// Side-by-side comparison from the client's meal plan document.
export const comparison = [
  ['Vegetable dish', '1', '1', '1', '1'],
  ['Dal', '1', '1', '—', '1'],
  ['Roti / Chapati', '3 rotis', '4 chapatis', '—', '—'],
  ['Paratha', '—', '—', '2', '2'],
  ['Steamed rice', '1 portion', '1 portion', '—', '1 portion'],
  ['Veg dum biryani', '—', '—', '500 g', '—'],
  ['Raita', '—', '—', '1', '—'],
  ['Soup / Salad / Dessert', 'Yes', 'Yes', '—', '—'],
  ['Fruit salad', '—', '—', '—', '1'],
]
export const topics = {
  trial: 'Three-day free trial',
  six: 'Six-day meal plan',
  area: 'Service in my area',
  general: 'General enquiry',
  privacy: 'Privacy request',
}
export const questions = [
  [
    'Which meals can I try for free?',
    'Choose any one of our four vegetarian meals for your three-day free trial. Pick Fantasy, Zorba, Nawabi or Bombay on the <a href="/free-trial">trial form</a>.',
  ],
  [
    'How do I arrange my trial?',
    'Send your name, mobile number, preferred meal and area or PIN code. The kitchen will need to confirm availability and dates with you before your first meal.',
  ],
  [
    'What happens after the three days?',
    'If you’d like to continue, <a href="/contact-us?topic=six">ask about a six-day plan</a>. Your trial request doesn’t sign you up for a paid plan.',
  ],
  [
    'Is every meal vegetarian?',
    'Yes. JUST NOW serves 100% pure vegetarian food. For questions about specific ingredients, please <a href="/contact-us">contact the kitchen</a> before choosing your meal.',
  ],
  [
    'How much does a meal cost?',
    'Fantasy is ₹139, Zorba ₹149, Nawabi ₹169 and Bombay ₹179 per meal. <a href="/meal-plans">Compare what’s included</a> in each one.',
  ],
  [
    'Which plan includes biryani?',
    'The Nawabi Meal pairs 500 g of veg dum biryani with two parathas, a vegetable dish and raita.',
  ],
  [
    'Which days does the six-day plan cover?',
    'Please <a href="/contact-us?topic=six">ask about your preferred dates</a> so the kitchen can confirm the schedule for your area.',
  ],
  [
    'Can I get meals in my area?',
    'Share your locality or PIN code in the <a href="/contact-us?topic=area">contact form</a> to check service and timings before making plans.',
  ],
]
