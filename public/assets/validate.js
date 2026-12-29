const MAX = { name: 80, area: 100, message: 800 }
const hasLetter = /\p{L}/u
const unsafe = /[\r\n<>]/

const checks = {
  name(value) {
    if (value.length < 2 || value.length > MAX.name || !hasLetter.test(value) || unsafe.test(value))
      return 'Enter your full name, 2 to 80 characters.'
  },
  phone(value) {
    if (!/^\+?\d{10,15}$/.test(value.replace(/[\s().-]/g, '')))
      return 'Enter a phone number with 10 to 15 digits, with or without +91.'
  },
  area(value) {
    const isPlace = value.length >= 2 && value.length <= MAX.area && !unsafe.test(value) && hasLetter.test(value)
    if (!isPlace && !/^[1-9]\d{5}$/.test(value)) return 'Enter a locality or a 6-digit PIN code.'
  },
  message(value) {
    if (value.length < 2 || value.length > MAX.message) return 'Enter your enquiry in 2 to 800 characters.'
  },
}
const missing = {
  meal: 'Choose a meal.',
  topic: 'Choose what we can help with.',
  consent: 'Tick the box to continue.',
}

/**
 * Checks the form values, whether typed, autofilled or set by a script.
 * @param {Record<string, string>} values
 * @param {string[]} required names of the fields that cannot be empty
 * @returns {{ field: string, message: string }[]} one entry per invalid field, in form order
 */
export function validate(values, required) {
  const names = [...new Set([...required, ...Object.keys(values)])]
  const order = ['topic', 'name', 'phone', 'meal', 'area', 'message', 'consent']
  return names
    .sort((a, b) => order.indexOf(a) - order.indexOf(b))
    .flatMap((field) => {
      const value = String(values[field] ?? '').trim()
      if (!value && !required.includes(field)) return []
      const message = checks[field] ? checks[field](value) : value ? undefined : missing[field]
      return message ? [{ field, message }] : []
    })
}
