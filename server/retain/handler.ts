import { HONEYPOT_FIELD, retainRequestSchema, toFieldErrors } from '../../src/shared/retain.js'
import type { RetainRequest, RetainResponse } from '../../src/shared/retain.js'

/** A request as stored: the validated fields plus what the server adds */
export interface StoredRetainRequest extends RetainRequest {
  ipHash: string
  userAgent: string | null
  receivedAt: Date
}

/** Where requests are kept; the rate limit reads from the same place, so it holds across serverless instances */
export interface RetainStore {
  countSince(ipHash: string, since: Date): Promise<number>
  save(request: StoredRetainRequest): Promise<void>
}

/** Who is told about a new request */
export interface RetainNotifier {
  notify(request: StoredRetainRequest): Promise<void>
}

export interface RetainHandlerDeps {
  store: RetainStore
  notifier: RetainNotifier
  hashIp: (ip: string) => Promise<string>
  now?: () => Date
  logger?: Pick<Console, 'error' | 'warn'>
  rateLimit?: { max: number; windowMs: number }
}

/** At most this many requests per visitor in the window */
export const DEFAULT_RATE_LIMIT = { max: 3, windowMs: 10 * 60 * 1000 }

/** A retainer request is a few kilobytes at most; anything larger is refused before parsing */
export const MAX_BODY_BYTES = 10 * 1024

const json = (status: number, body: RetainResponse, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }
  })

/** The visitor's address as the platform reports it; the first hop of x-forwarded-for is the client */
export const clientIp = (request: Request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'

/**
 * POST /api/retain. Framework-agnostic: it takes a standard Request and returns a Response, so the same code
 * runs as a Vercel Function, in the Vite dev server and in unit tests with in-memory dependencies.
 */
export const createRetainHandler = (deps: RetainHandlerDeps) => {
  const now = deps.now ?? (() => new Date())
  const logger = deps.logger ?? console
  const limit = deps.rateLimit ?? DEFAULT_RATE_LIMIT

  return async (request: Request): Promise<Response> => {
    if (request.method !== 'POST') {
      return json(405, { ok: false, error: 'method_not_allowed' }, { allow: 'POST' })
    }

    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return json(415, { ok: false, error: 'unsupported_media_type' })
    }

    const declared = Number(request.headers.get('content-length') ?? 0)

    if (declared > MAX_BODY_BYTES) return json(413, { ok: false, error: 'payload_too_large' })

    const raw = await request.text()

    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return json(413, { ok: false, error: 'payload_too_large' })
    }

    let body: unknown

    try {
      body = JSON.parse(raw)
    } catch {
      return json(400, { ok: false, error: 'bad_request' })
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return json(400, { ok: false, error: 'bad_request' })
    }

    // Bots fill every field; a filled honeypot gets the same answer as a real request, so they learn nothing
    const honeypot = (body as Record<string, unknown>)[HONEYPOT_FIELD]

    if (typeof honeypot === 'string' && honeypot.trim() !== '') return json(201, { ok: true })

    const parsed = retainRequestSchema.safeParse(body)

    if (!parsed.success) {
      return json(422, { ok: false, error: 'validation', fieldErrors: toFieldErrors(parsed.error) })
    }

    try {
      const receivedAt = now()
      const ipHash = await deps.hashIp(clientIp(request))
      const recent = await deps.store.countSince(ipHash, new Date(receivedAt.getTime() - limit.windowMs))

      if (recent >= limit.max) {
        return json(429, { ok: false, error: 'rate_limited' }, { 'retry-after': String(Math.ceil(limit.windowMs / 1000)) })
      }

      const stored: StoredRetainRequest = {
        ...parsed.data,
        ipHash,
        userAgent: request.headers.get('user-agent'),
        receivedAt
      }

      await deps.store.save(stored)

      // The request is safe once stored; a failed notification is logged, not shown to the visitor
      try {
        await deps.notifier.notify(stored)
      } catch (error) {
        logger.error('[retain] notification failed', error)
      }

      return json(201, { ok: true })
    } catch (error) {
      logger.error('[retain] request could not be stored', error)

      return json(500, { ok: false, error: 'server' })
    }
  }
}
