import { createEnquiryHandler, reply } from '../src/enquiry.mjs'

let handler
export default async function enquiry(req, res) {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  )
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  if (req.method !== 'POST') {
    res.writeHead(405)
    return res.end()
  }

  try {
    handler ??= createEnquiryHandler(process.env)
    await handler(req, res)
  } catch (err) {
    console.error('Enquiry request failed at', new Date().toISOString(), err?.message || '')
    if (!res.headersSent)
      reply(req, res, 503, 'We couldn’t confirm your request. Please try again later.')
  }
}
