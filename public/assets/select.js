// Themed, keyboard-accessible dropdown that mirrors a native <select>.
// The native element stays in the form (and in sync) so submission, server-side
// preselection and resets keep working without this script.
const chevron =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
const tick =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.2 4.2L19 7"/></svg>'

let uid = 0

/** @param {HTMLSelectElement} select */
export function enhanceSelect(select) {
  const id = select.id || 'sel-' + ++uid
  const labelId = id + '-label'
  const wrap = document.createElement('div')
  wrap.className = 'select'
  select.before(wrap)
  wrap.append(select)
  select.tabIndex = -1
  select.setAttribute('aria-hidden', 'true')

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'select-btn'
  button.setAttribute('role', 'combobox')
  if (select.required) button.setAttribute('aria-required', 'true')
  button.id = id + '-btn'
  button.setAttribute('aria-haspopup', 'listbox')
  button.setAttribute('aria-expanded', 'false')
  button.setAttribute('aria-labelledby', labelId + ' ' + button.id)
  button.innerHTML = '<span></span>' + chevron

  const list = document.createElement('ul')
  list.className = 'select-list'
  list.id = id + '-list'
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-labelledby', labelId)
  list.tabIndex = -1
  list.hidden = true
  button.setAttribute('aria-controls', list.id)

  const options = [...select.options].map((opt, i) => {
    const li = document.createElement('li')
    li.id = id + '-opt-' + i
    li.setAttribute('role', 'option')
    li.dataset.value = opt.value
    li.innerHTML = '<span></span>' + tick
    li.firstChild.textContent = opt.textContent
    if (!opt.value) li.classList.add('muted')
    list.append(li)
    return li
  })
  wrap.append(button, list)
  // Clicking the visible label opens the themed control instead of the hidden select.
  document.querySelector(`label[for="${select.id}"]`)?.addEventListener('click', (e) => {
    e.preventDefault()
    button.focus()
  })

  let active = select.selectedIndex
  function sync() {
    const opt = select.options[select.selectedIndex]
    button.firstChild.textContent = opt ? opt.textContent : ''
    button.classList.toggle('placeholder', !select.value)
    options.forEach((li, i) => li.setAttribute('aria-selected', String(i === select.selectedIndex)))
  }
  function highlight(i) {
    active = Math.max(0, Math.min(options.length - 1, i))
    options.forEach((li, n) => li.classList.toggle('active', n === active))
    list.setAttribute('aria-activedescendant', options[active].id)
    options[active].scrollIntoView({ block: 'nearest' })
  }
  function open() {
    if (!list.hidden) return
    const room = innerHeight - button.getBoundingClientRect().bottom
    wrap.classList.toggle('up', room < 260 && button.getBoundingClientRect().top > 320)
    list.hidden = false
    wrap.classList.add('open')
    button.setAttribute('aria-expanded', 'true')
    highlight(Math.max(0, select.selectedIndex))
    list.focus({ preventScroll: true })
  }
  function close(focus = true) {
    if (list.hidden) return
    list.hidden = true
    wrap.classList.remove('open')
    button.setAttribute('aria-expanded', 'false')
    if (focus) button.focus({ preventScroll: true })
  }
  function choose(i) {
    if (select.selectedIndex !== i) {
      select.selectedIndex = i
      select.dispatchEvent(new Event('input', { bubbles: true }))
      select.dispatchEvent(new Event('change', { bubbles: true }))
    }
    sync()
    close()
  }

  button.addEventListener('click', () => (list.hidden ? open() : close()))
  button.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      open()
    }
  })
  list.addEventListener('keydown', (e) => {
    const keys = {
      ArrowDown: () => highlight(active + 1),
      ArrowUp: () => highlight(active - 1),
      Home: () => highlight(0),
      End: () => highlight(options.length - 1),
      Enter: () => choose(active),
      ' ': () => choose(active),
      Escape: () => close(),
      Tab: () => close(false),
    }
    if (keys[e.key]) {
      if (e.key !== 'Tab') e.preventDefault()
      keys[e.key]()
      return
    }
    if (e.key.length === 1) {
      const letter = e.key.toLowerCase()
      const from = active + 1
      const match = [...options.slice(from), ...options.slice(0, from)].find((li) =>
        li.textContent.trim().toLowerCase().startsWith(letter),
      )
      if (match) highlight(options.indexOf(match))
    }
  })
  list.addEventListener('click', (e) => {
    const li = e.target.closest('[role=option]')
    if (li) choose(options.indexOf(li))
  })
  list.addEventListener('mousemove', (e) => {
    const li = e.target.closest('[role=option]')
    if (li && options.indexOf(li) !== active) highlight(options.indexOf(li))
  })
  document.addEventListener('pointerdown', (e) => {
    if (!wrap.contains(e.target)) close(false)
  })
  list.addEventListener('focusout', (e) => {
    if (!wrap.contains(e.relatedTarget)) close(false)
  })
  select.addEventListener('change', sync)
  sync()
}
