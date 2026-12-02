import type { StoredRetainRequest } from './handler.js'

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const formatDate = (date: Date) =>
  date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York' })

/** The notification for a new retainer request, as plain text and as escaped HTML */
export const renderRetainEmail = (request: StoredRetainRequest) => {
  const company = request.company || 'Not given'
  const received = `${formatDate(request.receivedAt)} (New York)`
  const subject = `New retainer request: ${request.name}`

  const text = [
    'A new retainer request came in through the site.',
    '',
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    `Company: ${company}`,
    `Received: ${received}`,
    '',
    'The matter:',
    request.matter
  ].join('\n')

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#53616d;font-size:12px;letter-spacing:.12em;text-transform:uppercase">${label}</td><td style="padding:6px 0;color:#101820">${escapeHtml(value)}</td></tr>`

  const html = `<!doctype html>
<html>
  <body style="margin:0;background:#f2f0eb;font-family:Helvetica,Arial,sans-serif">
    <div style="max-width:560px;margin:0 auto;padding:40px 28px">
      <p style="margin:0 0 4px;color:#b99a62;font-size:12px;letter-spacing:.24em;text-transform:uppercase">Retainer request</p>
      <h1 style="margin:0 0 24px;color:#101820;font-size:26px">${escapeHtml(request.name)}</h1>
      <table style="border-collapse:collapse;font-size:15px">
        ${row('Email', request.email)}
        ${row('Company', company)}
        ${row('Received', received)}
      </table>
      <div style="margin-top:24px;padding:20px;background:#ffffff;border-left:2px solid #b99a62;color:#101820;font-size:15px;line-height:1.6;white-space:pre-wrap">${escapeHtml(request.matter)}</div>
    </div>
  </body>
</html>`

  return { subject, text, html }
}
