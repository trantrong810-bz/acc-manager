import { describe, expect, it } from 'vitest'
import { base32Decode, hotp, totp } from './totp'

describe('totp', () => {
  // RFC 6238 phụ lục B, SHA1, khóa "12345678901234567890" (8 chữ số).
  const key = Buffer.from('12345678901234567890')
  it.each([
    [59, '94287082'],
    [1111111109, '07081804'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
  ])('matches the RFC 6238 vector at %i s', (t, expected) => {
    expect(hotp(key, Math.floor(t / 30), 8)).toBe(expected)
  })

  it('decodes base32 and gives 6 digits with the seconds left', () => {
    expect(base32Decode('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ').toString()).toBe('12345678901234567890')
    const r = totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 59_000)
    expect(r).toEqual({ code: '287082', secondsLeft: 1 })
    expect(totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 60_000).secondsLeft).toBe(30)
  })
})
