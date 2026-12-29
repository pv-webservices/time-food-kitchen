import { WHATSAPP_NUMBER } from './config.js?v=fefdcbb3'

/** A WhatsApp chat link with the message already written out. */
export const waUrl = (text) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text)
