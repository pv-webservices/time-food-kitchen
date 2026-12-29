/* WhatsApp message composer for the trial and contact forms. Nothing is sent or stored by the
   website: the visitor's details only go into the WhatsApp link that opens. */
import { enhanceSelect } from './select.js?v=02d36122'
import { validate } from './validate.js?v=5ca89b48'
import { waUrl } from './whatsapp.js?v=5ed5aded'

const SENT_NOTE = 'WhatsApp should now be open with your message. It is not sent until you press Send there.'
const BLOCKED_NOTE = 'WhatsApp did not open. Your details are still here. Use the link below or call the kitchen.'

/**
 * @param {Record<string, string>} values
 * @param {{ topic?: string, meal?: string }} labels text of the chosen options
 */
export function enquiryText(values, labels) {
  const intro =
    values.topic === 'trial'
      ? 'Hello Just Now! I would like to request a 3-day trial.'
      : 'Hello Just Now! Enquiry: ' + labels.topic
  const line = (label, value) => (value?.trim() ? [label + ': ' + value.trim()] : [])
  const details = [
    ...line('Name', values.name),
    ...line('Phone', values.phone),
    ...line('Meal', values.meal && labels.meal),
    ...line('Area / PIN', values.area),
    ...line('Message', values.message),
  ]
  return intro + '\n\n' + details.join('\n')
}

function openWhatsApp(url) {
  const tab = window.open(url, '_blank')
  if (tab) tab.opener = null
  return Boolean(tab)
}

function link(href, text) {
  return Object.assign(document.createElement('a'), { href, textContent: text, className: 'status-link' })
}

/** @param {HTMLFormElement} form */
export function initEnquiry(form) {
  const status = form.querySelector('[role=status]')
  const phoneLink = form.querySelector('a[href^="tel:"]').href
  const fields = [...form.elements].filter((el) => el.name && el.type !== 'hidden')
  const control = (field) => field.parentElement.querySelector('.select-btn') || field
  const labelOf = (field) => form.querySelector(`label[for="${field.id}"]`).dataset.name

  const params = new URLSearchParams(location.search)
  for (const name of ['topic', 'meal']) {
    const field = form.elements[name]
    const value = params.get(name)
    if (field?.options && [...field.options].some((o) => value && o.value === value)) field.value = value
  }
  form.querySelectorAll('select').forEach(enhanceSelect)

  function showError(field, message) {
    const id = field.id + '-error'
    const note = document.getElementById(id) || Object.assign(document.createElement('p'), { id, className: 'field-error' })
    note.textContent = message
    field.closest('.field').append(note)
    control(field).setAttribute('aria-invalid', 'true')
    control(field).setAttribute('aria-describedby', id)
  }
  function clearError(field) {
    document.getElementById(field.id + '-error')?.remove()
    control(field).removeAttribute('aria-invalid')
    control(field).removeAttribute('aria-describedby')
  }
  function setStatus(message, isError = false, links = []) {
    status.classList.toggle('error', isError)
    status.replaceChildren(message, ...links)
  }

  form.addEventListener('input', (event) => {
    if (event.target.name) clearError(event.target)
    setStatus('')
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    fields.forEach(clearError)
    const errors = validate(values, fields.filter((field) => field.required).map((field) => field.name))
    if (errors.length) {
      errors.forEach(({ field, message }) => showError(form.elements[field], message))
      setStatus('Please check: ' + errors.map(({ field }) => labelOf(form.elements[field])).join(', ') + '.', true)
      control(form.elements[errors[0].field]).focus()
      return
    }
    const chosen = (name) => form.elements[name]?.selectedOptions?.[0]?.textContent.trim()
    const url = waUrl(enquiryText(values, { topic: chosen('topic'), meal: chosen('meal') }))
    const opened = openWhatsApp(url)
    const again = Object.assign(link(url, opened ? 'Open WhatsApp again' : 'Open WhatsApp'), {
      target: '_blank',
      rel: 'noopener',
    })
    setStatus(opened ? SENT_NOTE : BLOCKED_NOTE, !opened, [again, link(phoneLink, 'Call the kitchen')])
    status.focus()
  })

  form.noValidate = true
  form.querySelector('.submit').disabled = false
}
