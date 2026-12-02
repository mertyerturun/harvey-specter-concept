import { z } from 'zod'

/**
 * The retainer request, validated with the same schema in the browser (instant feedback) and on the server
 * (the source of truth). Limits match the database constraints in supabase/migrations.
 */
export const RETAIN_LIMITS = {
  name: { min: 2, max: 120 },
  email: { max: 254 },
  company: { max: 120 },
  matter: { min: 20, max: 2000 }
} as const

export const retainRequestSchema = z.object({
  name: z
    .string({ error: 'Tell me who you are.' })
    .trim()
    .min(RETAIN_LIMITS.name.min, { error: 'Your full name, please.' })
    .max(RETAIN_LIMITS.name.max, { error: `Keep it under ${RETAIN_LIMITS.name.max} characters.` }),
  // Trimmed first, then checked: a pasted address often carries a stray space
  email: z
    .string({ error: 'A valid email, so I can reply.' })
    .trim()
    .max(RETAIN_LIMITS.email.max, { error: 'That email is too long.' })
    .pipe(z.email({ error: 'A valid email, so I can reply.' })),
  company: z
    .string()
    .trim()
    .max(RETAIN_LIMITS.company.max, { error: `Keep it under ${RETAIN_LIMITS.company.max} characters.` })
    .default(''),
  matter: z
    .string({ error: 'Tell me what is at stake.' })
    .trim()
    .min(RETAIN_LIMITS.matter.min, { error: `A few more details, at least ${RETAIN_LIMITS.matter.min} characters.` })
    .max(RETAIN_LIMITS.matter.max, { error: `Keep it under ${RETAIN_LIMITS.matter.max} characters.` })
})

export type RetainRequest = z.infer<typeof retainRequestSchema>

export type RetainField = keyof RetainRequest

export type RetainFieldErrors = Partial<Record<RetainField, string>>

/** The hidden field bots fill and people never see; a filled value marks the submission as spam. */
export const HONEYPOT_FIELD = 'website'

/** The API's JSON responses, shared so the client can rely on their shape */
export type RetainResponse =
  | { ok: true }
  | { ok: false; error: 'validation'; fieldErrors: RetainFieldErrors }
  | { ok: false; error: 'rate_limited' | 'bad_request' | 'unsupported_media_type' | 'payload_too_large' }
  | { ok: false; error: 'method_not_allowed' | 'not_configured' | 'server' }

/** The first message per field, in a shape a form can show directly */
export const toFieldErrors = (error: z.ZodError): RetainFieldErrors => {
  const { fieldErrors } = z.flattenError(error)
  const result: RetainFieldErrors = {}

  for (const [field, messages] of Object.entries(fieldErrors) as Array<[RetainField, string[] | undefined]>) {
    if (messages?.[0]) result[field] = messages[0]
  }

  return result
}
