import { appendFile, mkdir } from 'node:fs/promises'
import nodemailer from 'nodemailer'
import { meals, topics } from './data.mjs'
import { validate } from './validate.js'
import { domain } from './pages.mjs'

export function reply(req, res, status, message) {
  const ok = status === 200
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': req.headers.accept?.includes('application/json')
      ? 'application/json'
      : 'text/html; charset=utf-8',
  })
  if (req.headers.accept?.includes('application/json')) res.end(JSON.stringify({ ok, message }))
  else
    res.end(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Just Now enquiry</title><link rel="stylesheet" href="/assets/site.css"><main class="wrap policy roomy"><h1>${ok ? 'Thank you' : 'Check your request'}</h1><p>${message}</p><a class="btn" href="/">Back to home</a></main></html>`,
    )
}

export function createMailer(env = process.env) {
  for (const key of ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'MAIL_TO'])
    if (!env[key]) throw Error('Set ' + key + ' for enquiry delivery.')
  const port = Number(env.SMTP_PORT || 465)
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 6000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    disableFileAccess: true,
    disableUrlAccess: true,
  })
}

export function createEnquiryHandler(env = process.env, mail) {
  const production = env.NODE_ENV === 'production'
  const local = !production && !mail && !env.SMTP_HOST
  const origin = env.SITE_ORIGIN || domain
  if (!local && !mail) mail = createMailer(env)
  const limits = new Map()

  return async function enquiry(req, res) {
    const respond = (code, message) => reply(req, res, code, message)
    const allowed = new Set([production ? origin : 'http://' + req.headers.host])
    // Allow Vercel preview and *.vercel.app hosts when SITE_ORIGIN is not explicitly pinned.
    if (env.VERCEL === '1' && !env.SITE_ORIGIN && req.headers.host) allowed.add('https://' + req.headers.host)
    if (
      req.headers['sec-fetch-site'] === 'cross-site' ||
      (req.headers.origin && !allowed.has(req.headers.origin))
    )
      return respond(403, 'Please use the enquiry form on our website.')
    if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded')
      return respond(415, 'Please use the enquiry form.')

    const now = Date.now()
    for (const [ip, entry] of limits) if (entry.end <= now) limits.delete(ip)
    const ip =
      (env.TRUST_PROXY === '1' || env.VERCEL === '1') && req.headers['x-forwarded-for']
        ? req.headers['x-forwarded-for'].split(',').at(-1).trim()
        : req.socket?.remoteAddress || 'unknown'
    const entry = limits.get(ip) || { end: now + 600000, count: 0 }
    limits.set(ip, entry)
    if (++entry.count > 12) return respond(429, 'Too many requests. Please try again in ten minutes.')

    let d
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      d = req.body
    } else {
      let body = typeof req.body === 'string' ? req.body : ''
      if (!body) {
        req.setEncoding('utf8')
        for await (const chunk of req) {
          body += chunk
          if (body.length > 12288) return respond(413, 'Please shorten your enquiry.')
        }
      }
      if (body.length > 12288) return respond(413, 'Please shorten your enquiry.')
      d = Object.fromEntries(new URLSearchParams(body))
    }

    const error = validate(d)
    if (error) return respond(422, error.message)
    const meal = meals.find((m) => m.id === d.meal)
    if (
      !Object.hasOwn(topics, d.topic) ||
      d.website ||
      (!meal && d.meal) ||
      (d.message === undefined && (d.topic !== 'trial' || !meal))
    )
      return respond(422, 'Please check your enquiry and meal selection.')

    const record = {
      date: new Date().toISOString(),
      topic: topics[d.topic],
      name: d.name.trim(),
      phone: d.phone.trim(),
      area: d.area?.trim() || '',
      meal: meal ? meal.name + ' Meal' : '',
      message: d.message?.trim() || '',
    }
    if (local) {
      await mkdir('.private', { mode: 0o700, recursive: true })
      await appendFile('.private/enquiries.jsonl', JSON.stringify(record) + '\n', { mode: 0o600 })
      return respond(
        200,
        'Preview only. Your enquiry was saved locally and has not been sent to the kitchen.',
      )
    }
    const sent = await mail.sendMail({
      from: env.MAIL_FROM,
      to: env.MAIL_TO,
      subject: 'JUST NOW – ' + record.topic,
      text: Object.entries(record)
        .map(([key, value]) => key + ' — ' + (value || 'Not supplied'))
        .join('\n'),
    })
    if (!sent.accepted?.length) throw Error('Unaccepted')
    respond(
      200,
      'Thank you. Your enquiry has been sent to the kitchen. Meal dates and availability still need confirmation.',
    )
  }
}
