import { describe, expect, it } from 'vitest'
import { formatMB } from './format'

describe('formatMB', () => {
  it('rounds KB to MB with thousands separators', () => {
    expect(formatMB(153_600)).toBe('150 MB')
    expect(formatMB(2_097_152, 'en')).toBe('2,048 MB')
    expect(formatMB(2_097_152, 'vi')).toBe('2.048 MB')
  })
})
