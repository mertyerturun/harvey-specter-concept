import { describe, expect, it } from 'vitest'
import { retainRequestSchema, toFieldErrors } from './retain.js'

const valid = {
  name: 'Jessica Pearson',
  email: 'jessica@example.com',
  company: 'Pearson Hardman',
  matter: 'A hostile bid for one of our oldest clients landed this morning.'
}

describe('retainRequestSchema', () => {
  it('accepts a complete request', () => {
    expect(retainRequestSchema.safeParse(valid).success).toBe(true)
  })

  it('trims whitespace before validating', () => {
    const result = retainRequestSchema.parse({ ...valid, name: '  Jessica Pearson  ', email: ' jessica@example.com ' })

    expect(result.name).toBe('Jessica Pearson')
    expect(result.email).toBe('jessica@example.com')
  })

  it('treats the company as optional', () => {
    const { company: _company, ...withoutCompany } = valid

    expect(retainRequestSchema.parse(withoutCompany).company).toBe('')
  })

  it.each([
    ['name', { name: 'J' }],
    ['email', { email: 'not-an-email' }],
    ['matter', { matter: 'Too short.' }],
    ['matter', { matter: 'x'.repeat(2001) }],
    ['company', { company: 'x'.repeat(121) }]
  ])('rejects an invalid %s', (field, override) => {
    const result = retainRequestSchema.safeParse({ ...valid, ...override })

    expect(result.success).toBe(false)
    if (!result.success) expect(toFieldErrors(result.error)).toHaveProperty(field)
  })

  it('reports one message per field', () => {
    const result = retainRequestSchema.safeParse({})

    expect(result.success).toBe(false)
    if (!result.success) {
      const errors = toFieldErrors(result.error)

      expect(Object.keys(errors).sort()).toEqual(['email', 'matter', 'name'])
      expect(Object.values(errors).every(message => typeof message === 'string')).toBe(true)
    }
  })
})
