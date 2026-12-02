import { describe, expect, it, vi } from 'vitest'
import { normalizeSupabaseUrl } from './config.js'

describe('normalizeSupabaseUrl', () => {
  it('keeps a bare project URL as it is', () => {
    const warn = vi.fn()

    expect(normalizeSupabaseUrl('https://abcd1234.supabase.co', warn)).toBe('https://abcd1234.supabase.co')
    expect(normalizeSupabaseUrl('https://abcd1234.supabase.co/', warn)).toBe('https://abcd1234.supabase.co')
    expect(warn).not.toHaveBeenCalled()
  })

  it.each(['https://abcd1234.supabase.co/rest/v1/', 'https://abcd1234.supabase.co/rest/v1', ' https://abcd1234.supabase.co/x?y=1 '])(
    'drops the path from %s and warns',
    value => {
      const warn = vi.fn()

      expect(normalizeSupabaseUrl(value, warn)).toBe('https://abcd1234.supabase.co')
      expect(warn).toHaveBeenCalledOnce()
    }
  )
})
