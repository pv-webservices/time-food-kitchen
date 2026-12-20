// Inline SVG icon set. Stroke icons inherit currentColor so they follow the theme.
const svg = (body, size = 20, extra = '') =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${extra}>${body}</svg>`

export const icon = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  arrowUpRight: svg('<path d="M7 17 17 7M8 7h9v9"/>', 18),
  check: svg('<path d="m5 12.5 4.2 4.2L19 7"/>', 16, ' stroke-width="2.4"'),
  chevron: svg('<path d="m6 9 6 6 6-6"/>', 18, ' stroke-width="2"'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 18, ' stroke-width="2"'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 22, ' stroke-width="2"'),
  leaf: svg('<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19c3-4 6-7 10-10"/>', 22),
  plate: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>', 26),
  form: svg('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>', 26),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 26),
  chef: svg('<path d="M7 14.5V20h10v-5.5"/><path d="M7 14.5a4 4 0 0 1-1.3-7.8 4.5 4.5 0 0 1 8.6-1.9 4 4 0 0 1 4.4 6.2 3.6 3.6 0 0 1-1.7 3.5"/><path d="M7 17h10"/>', 26),
  flame: svg('<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.6 2.8-5.6 3.6-9.3 2.3 1.4 3.4 3.4 3.4 5.4 1-.8 1.6-2 1.7-3.2 2 1.6 4.3 4 4.3 7.1 0 3.6-2.5 6.2-6.5 6.2z"/>', 26),
  rupee: svg('<path d="M7 4.5h11M7 9h11M7 4.5h3.5a4.5 4.5 0 0 1 0 9H7l8.5 7"/>', 26),
  pin: svg('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 22),
  chat: svg('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>', 22),
  phone: svg('<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>', 20),
  mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/>', 20),
  // Filled brand glyph, drawn on a 24px grid and kept square so it never squeezes.
  whatsapp:
    '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.3-1.4A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.82.83-3.04-.2-.31a8.2 8.2 0 1 1 6.97 3.86zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.33.08-.16.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.41-.56-.42h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07c0 1.22.89 2.4 1.01 2.57.12.16 1.75 2.67 4.24 3.75 1.58.68 2.2.74 2.99.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.16-.48-.29z"/></svg>',
}

// The FSSAI-style vegetarian mark: a green dot inside a green square.
export const vegMark = '<span class="vegmark" aria-hidden="true"><i></i></span>'
