import { createRetainHandlerFromEnv, RetainConfigError } from '../server/retain/config.js'

/**
 * Vercel Function: POST /api/retain. The handler is built once per instance and reused across invocations.
 * A missing configuration answers 503 instead of crashing, and is logged with the variables it needs.
 */
let handler: ((request: Request) => Promise<Response>) | undefined

export async function POST(request: Request) {
  try {
    handler ??= createRetainHandlerFromEnv(process.env)
  } catch (error) {
    if (!(error instanceof RetainConfigError)) throw error

    console.error(`[retain] ${error.message}`)

    return Response.json({ ok: false, error: 'not_configured' }, { status: 503, headers: { 'cache-control': 'no-store' } })
  }

  return handler(request)
}
