import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { renderRetainEmail } from './email.js'
import type { RetainNotifier, RetainStore, StoredRetainRequest } from './handler.js'

const TABLE = 'retainer_requests'

/** Requests kept in the retainer_requests table, written with the service role (RLS denies everyone else) */
export const createSupabaseStore = (url: string, serviceRoleKey: string): RetainStore => {
  const client = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })

  return {
    async countSince(ipHash, since) {
      const { count, error, status } = await client
        .from(TABLE)
        .select('id', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', since.toISOString())

      if (error) throw new Error(`Supabase count failed (HTTP ${status}): ${error.message || error.code || 'no details'}`)

      // A HEAD request has no body to carry an error; a missing count means the query did not run, and the rate
      // limit must not silently read it as zero
      if (count === null) throw new Error('Supabase count failed: no count returned')

      return count
    },

    async save(request) {
      const { error, status } = await client.from(TABLE).insert({
        name: request.name,
        email: request.email,
        company: request.company || null,
        matter: request.matter,
        ip_hash: request.ipHash,
        user_agent: request.userAgent?.slice(0, 512) ?? null,
        created_at: request.receivedAt.toISOString()
      })

      if (error) throw new Error(`Supabase insert failed (HTTP ${status}): ${error.message || error.code || 'no details'}`)
    }
  }
}

/** A notification email through Resend; replying goes straight to the person who wrote in */
export const createResendNotifier = (apiKey: string, from: string, to: string): RetainNotifier => {
  const resend = new Resend(apiKey)

  return {
    async notify(request) {
      const { subject, text, html } = renderRetainEmail(request)
      const { error } = await resend.emails.send({ from, to, subject, text, html, replyTo: request.email })

      if (error) throw new Error(`Resend failed: ${error.message}`)
    }
  }
}

/** For local development without credentials: requests live in memory until the server restarts */
export const createMemoryStore = (): RetainStore & { requests: StoredRetainRequest[] } => {
  const requests: StoredRetainRequest[] = []

  return {
    requests,
    async countSince(ipHash, since) {
      return requests.filter(request => request.ipHash === ipHash && request.receivedAt >= since).length
    },
    async save(request) {
      requests.push(request)
    }
  }
}

/** For local development without credentials: the notification is printed instead of sent */
export const createConsoleNotifier = (): RetainNotifier => ({
  async notify(request) {
    const { subject, text } = renderRetainEmail(request)

    console.info(`\n[retain] ${subject}\n${text}\n`)
  }
})

/** A salted SHA-256 of the visitor's address: enough to rate-limit, without storing the address itself */
export const createIpHasher = (salt: string) => async (ip: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${ip}`))

  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}
