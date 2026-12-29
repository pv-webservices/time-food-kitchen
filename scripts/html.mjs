// Small helpers for reading the hand-written HTML files. They cover the markup used in public/.
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }

export const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name) => ENTITIES[name])
export const encode = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const textOf = (html) =>
  decode(html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/ ([.,?!])/g, '$1')
    .trim()

/** Every start tag of the given name, with its attributes decoded. */
export function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}(?=[\\s/>])((?:[^>"']|"[^"]*"|'[^']*')*)>`, 'g'))].map((m) => ({
    index: m.index,
    attrs: Object.fromEntries(
      [...m[1].matchAll(/([\w:-]+)(?:\s*=\s*"([^"]*)")?/g)].map(([, key, value]) => [key, decode(value ?? '')]),
    ),
  }))
}

export const titleOf = (html) => textOf(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '')
export const metaOf = (html, key) =>
  tags(html, 'meta').find(({ attrs }) => attrs.name === key || attrs.property === key)?.attrs.content
export const mainOf = (html) => html.match(/<main[\s\S]*<\/main>/)?.[0] || ''

export const faqsOf = (html) =>
  [...mainOf(html).matchAll(/<details>[\s\S]*?<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(
    ([, question, answer]) => ({ question: textOf(question), answer: textOf(answer) }),
  )
