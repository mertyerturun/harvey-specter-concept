import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryStore } from './adapters.js'
import { renderRetainEmail } from './email.js'
import { createRetainHandler, MAX_BODY_BYTES } from './handler.js'
import type { RetainNotifier, StoredRetainRequest } from './handler.js'

const valid = {
  name: 'Louis Litt',
  email: 'louis@example.com',
  company: 'Litt Holdings',
  matter: 'I need the best closer in the city on a merger that cannot fail.'
}

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/retain', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  })

const setup = () => {
  const store = createMemoryStore()
  const notifier = { notify: vi.fn<RetainNotifier['notify']>().mockResolvedValue(undefined) }
  const logger = { error: vi.fn(), warn: vi.fn() }
  const handler = createRetainHandler({
    store,
    notifier,
    logger,
    hashIp: async ip => `hash:${ip}`,
    now: () => new Date('2026-12-02T12:00:00Z'),
    rateLimit: { max: 2, windowMs: 60_000 }
  })

  return { store, notifier, logger, handler }
}

describe('POST /api/retain', () => {
  let ctx: ReturnType<typeof setup>

  beforeEach(() => {
    ctx = setup()
  })

  it('stores a valid request, notifies and answers 201', async () => {
    const response = await ctx.handler(post(valid, { 'user-agent': 'vitest' }))

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ ok: true })
    expect(ctx.store.requests).toHaveLength(1)
    expect(ctx.store.requests[0]).toMatchObject({ ...valid, ipHash: 'hash:203.0.113.7', userAgent: 'vitest' })
    expect(ctx.notifier.notify).toHaveBeenCalledOnce()
  })

  it('never stores the raw IP address', async () => {
    await ctx.handler(post(valid))

    expect(JSON.stringify(ctx.store.requests)).not.toContain('"203.0.113.7"')
  })

  it('answers 422 with field errors for invalid input', async () => {
    const response = await ctx.handler(post({ ...valid, email: 'nope', matter: 'short' }))
    const body = (await response.json()) as { error: string; fieldErrors: Record<string, string> }

    expect(response.status).toBe(422)
    expect(body.error).toBe('validation')
    expect(Object.keys(body.fieldErrors).sort()).toEqual(['email', 'matter'])
    expect(ctx.store.requests).toHaveLength(0)
  })

  it('pretends to accept a filled honeypot without storing it', async () => {
    const response = await ctx.handler(post({ ...valid, website: 'https://spam.example' }))

    expect(response.status).toBe(201)
    expect(ctx.store.requests).toHaveLength(0)
    expect(ctx.notifier.notify).not.toHaveBeenCalled()
  })

  it('rate-limits a visitor after the allowed number of requests', async () => {
    await ctx.handler(post(valid))
    await ctx.handler(post(valid))
    const response = await ctx.handler(post(valid))

    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('60')
    expect(ctx.store.requests).toHaveLength(2)
  })

  it('counts the limit per visitor', async () => {
    await ctx.handler(post(valid))
    await ctx.handler(post(valid))
    const response = await ctx.handler(post(valid, { 'x-forwarded-for': '198.51.100.4' }))

    expect(response.status).toBe(201)
  })

  it('still answers 201 when only the notification fails', async () => {
    ctx.notifier.notify.mockRejectedValueOnce(new Error('mail down'))
    const response = await ctx.handler(post(valid))

    expect(response.status).toBe(201)
    expect(ctx.store.requests).toHaveLength(1)
    expect(ctx.logger.error).toHaveBeenCalledWith('[retain] notification failed', expect.any(Error))
  })

  it('answers 500 when the request cannot be stored', async () => {
    ctx.store.save = vi.fn().mockRejectedValue(new Error('db down'))
    const response = await ctx.handler(post(valid))

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ ok: false, error: 'server' })
    expect(ctx.notifier.notify).not.toHaveBeenCalled()
  })

  it.each([
    ['GET', 405],
    ['PUT', 405]
  ])('rejects %s with %i', async (method, status) => {
    const response = await ctx.handler(new Request('http://localhost/api/retain', { method }))

    expect(response.status).toBe(status)
    expect(response.headers.get('allow')).toBe('POST')
  })

  it('rejects a body that is not JSON with 415', async () => {
    const response = await ctx.handler(post('name=Louis', { 'content-type': 'application/x-www-form-urlencoded' }))

    expect(response.status).toBe(415)
  })

  it('rejects malformed JSON with 400', async () => {
    expect((await ctx.handler(post('{not json'))).status).toBe(400)
    expect((await ctx.handler(post('[1,2,3]'))).status).toBe(400)
  })

  it('rejects an oversized body with 413', async () => {
    const response = await ctx.handler(post({ ...valid, matter: 'x'.repeat(MAX_BODY_BYTES) }))

    expect(response.status).toBe(413)
  })
})

describe('renderRetainEmail', () => {
  const request: StoredRetainRequest = {
    ...valid,
    matter: '<script>alert("x")</script> & more',
    ipHash: 'hash',
    userAgent: null,
    receivedAt: new Date('2026-12-02T12:00:00Z')
  }

  it('escapes user input in the HTML version', () => {
    const { html } = renderRetainEmail(request)

    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; more')
  })

  it('includes every field in the plain-text version', () => {
    const { subject, text } = renderRetainEmail(request)

    expect(subject).toBe('New retainer request: Louis Litt')
    expect(text).toContain('louis@example.com')
    expect(text).toContain('Litt Holdings')
  })
})
