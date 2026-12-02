import type { RetainFieldErrors, RetainResponse } from '@/shared/retain'

export const RETAIN_ENDPOINT = '/api/retain'

export type SubmitResult =
  | { status: 'success' }
  | { status: 'invalid'; fieldErrors: RetainFieldErrors }
  | { status: 'failed'; reason: 'rate_limited' | 'unavailable' | 'network' }

/** Sends a retainer request and turns every outcome, including a dropped connection, into a typed result */
export const submitRetainRequest = async (payload: Record<string, string>): Promise<SubmitResult> => {
  let response: Response

  try {
    response = await fetch(RETAIN_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000)
    })
  } catch {
    return { status: 'failed', reason: 'network' }
  }

  if (response.ok) return { status: 'success' }

  const body = (await response.json().catch(() => null)) as RetainResponse | null

  if (body && !body.ok && body.error === 'validation') return { status: 'invalid', fieldErrors: body.fieldErrors }
  if (response.status === 429) return { status: 'failed', reason: 'rate_limited' }

  return { status: 'failed', reason: 'unavailable' }
}
