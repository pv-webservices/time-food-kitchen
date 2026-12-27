/* Plan picker: meal × lunch/dinner/both × length. Prices, days and discounts live in the HTML
   data attributes, so a price change only needs editing there. */
const rupees = (value) => '₹' + value.toLocaleString('en-IN')

/**
 * Total for a plan, rounded to the nearest rupee, with the regular price and the saving.
 * @param {{ price: number, mealsPerDay: number, days: number, off: number }} plan
 * @returns {{ meals: number, regular: number, total: number, saving: number }}
 */
export function quote({ price, mealsPerDay, days, off }) {
  const meals = days * mealsPerDay
  const regular = price * meals
  const total = Math.round((regular * (100 - off)) / 100)
  return { meals, regular, total, saving: regular - total }
}

/**
 * @param {HTMLElement} planner
 * @param {(text: string) => string} waUrl builds a WhatsApp link for a message
 */
export function initPlanner(planner, waUrl) {
  const calendar = document.querySelector('.cal')
  const picked = (name) => planner.querySelector(`input[name="${name}"]:checked`)
  const out = (name) => planner.querySelector(`[data-out="${name}"]`)

  function readChoice(lengthInput) {
    const meal = picked('plan-meal')
    const time = picked('plan-time')
    return {
      meal: meal.dataset.name,
      time: time.dataset.name,
      length: lengthInput.dataset.name,
      price: Number(meal.dataset.price),
      mealsPerDay: Number(time.dataset.meals),
      days: Number(lengthInput.dataset.days),
      off: Number(lengthInput.dataset.off),
    }
  }

  function render() {
    planner.querySelectorAll('input[name="plan-length"]').forEach((input) => {
      input.closest('label').querySelector('.opt-price').textContent = rupees(quote(readChoice(input)).total)
    })
    const choice = readChoice(picked('plan-length'))
    const { meals, regular, total, saving } = quote(choice)
    const summary = `${choice.meal} · ${choice.time} · ${choice.length}`
    out('summary').textContent = `${summary} (${meals} meals)`
    out('regular').textContent = rupees(regular)
    out('total').textContent = rupees(total)
    out('saving').textContent = `You save ${rupees(saving)}`
    out('order').href = waUrl(
      `Hello Just Now! I would like to order this plan:\n\n${choice.meal} Meal\n${choice.time}\n` +
        `${choice.length} (${meals} meals)\nPrice on website: ${rupees(total)}, delivery and 5% GST included\n\n` +
        'Please confirm my start date.',
    )
    if (!calendar) return
    calendar.querySelectorAll('.cal-days li').forEach((day, index) => {
      day.classList.toggle('off', index >= choice.days)
    })
  }

  function chooseMeal(value) {
    const input = [...planner.querySelectorAll('input[name="plan-meal"]')].find((i) => i.value === value)
    if (!input) return false
    input.checked = true
    render()
    return true
  }

  planner.addEventListener('change', render)
  // Meal cards on the same page set the meal and jump here instead of loading another page.
  document.querySelectorAll('a[data-pick]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !chooseMeal(link.dataset.pick)) return
      event.preventDefault()
      planner.scrollIntoView({ block: 'start' })
      picked('plan-meal').focus({ preventScroll: true })
    })
  })
  if (!chooseMeal(new URLSearchParams(location.search).get('meal'))) render()
}
