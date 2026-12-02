import { z } from 'zod'
import {
  createConsoleNotifier,
  createIpHasher,
  createMemoryStore,
  createResendNotifier,
  createSupabaseStore
} from './adapters.js'
import { createRetainHandler } from './handler.js'
import type { RetainNotifier, RetainStore } from './handler.js'

const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  RETAIN_NOTIFY_EMAIL: z.email(),
  RETAIN_FROM_EMAIL: z.string().min(3),
  IP_HASH_SALT: z.string().min(16)
})

type Env = Record<string, string | undefined>

/**
 * The Supabase client adds /rest/v1 itself, so the project URL must be the bare origin. Dashboards also show the
 * REST endpoint (https://<ref>.supabase.co/rest/v1/); a pasted path is dropped here instead of breaking requests.
 */
export const normalizeSupabaseUrl = (value: string, warn: (message: string) => void = console.warn) => {
  const url = new URL(value.trim())

  if (url.pathname !== '/' || url.search || url.hash) {
    warn(`[retain] SUPABASE_URL should be the project URL only; using ${url.origin} instead of ${url.href}`)
  }

  return url.origin
}

export class RetainConfigError extends Error {
  constructor(missing: string[]) {
    super(`Retain API is not configured. Missing or invalid: ${missing.join(', ')}`)
    this.name = 'RetainConfigError'
  }
}

/**
 * Builds the handler from environment variables. In production every variable is required. In development each
 * missing service falls back to an in-memory store or a console notifier, so the site runs right after cloning.
 */
export const createRetainHandlerFromEnv = (env: Env, { development = false } = {}) => {
  const result = envSchema.safeParse(env)

  if (result.success) {
    const config = result.data

    return createRetainHandler({
      store: createSupabaseStore(normalizeSupabaseUrl(config.SUPABASE_URL), config.SUPABASE_SERVICE_ROLE_KEY),
      notifier: createResendNotifier(config.RESEND_API_KEY, config.RETAIN_FROM_EMAIL, config.RETAIN_NOTIFY_EMAIL),
      hashIp: createIpHasher(config.IP_HASH_SALT)
    })
  }

  const missing = result.error.issues.map(issue => issue.path.join('.'))

  if (!development) throw new RetainConfigError(missing)

  const hasSupabase = Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY)
  const hasResend = Boolean(env.RESEND_API_KEY && env.RETAIN_NOTIFY_EMAIL && env.RETAIN_FROM_EMAIL)

  const store: RetainStore = hasSupabase
    ? createSupabaseStore(normalizeSupabaseUrl(env.SUPABASE_URL!), env.SUPABASE_SERVICE_ROLE_KEY!)
    : createMemoryStore()

  const notifier: RetainNotifier = hasResend
    ? createResendNotifier(env.RESEND_API_KEY!, env.RETAIN_FROM_EMAIL!, env.RETAIN_NOTIFY_EMAIL!)
    : createConsoleNotifier()

  console.warn(
    `[retain] development mode: ${hasSupabase ? 'Supabase' : 'in-memory store'}, ${hasResend ? 'Resend' : 'console notifier'}. Set the variables in .env.local to use the real services.`
  )

  return createRetainHandler({ store, notifier, hashIp: createIpHasher(env.IP_HASH_SALT || 'development-only-salt') })
}
