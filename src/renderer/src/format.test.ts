import { describe, expect, it } from 'vitest'
import { formatMB, formatMemory } from './format'

describe('formatMB', () => {
  it('rounds KB to MB with thousands separators', () => {
    expect(formatMB(153_600)).toBe('150 MB')
    expect(formatMB(2_097_152, 'en')).toBe('2,048 MB')
    expect(formatMB(2_097_152, 'vi')).toBe('2.048 MB')
  })
})

describe('formatMemory', () => {
  it('uses MB below 1 GB and GB with one decimal above', () => {
    expect(formatMemory(850 * 1024)).toBe('850 MB')
    expect(formatMemory(1.4 * 1024 * 1024)).toBe('1,4 GB')
    expect(formatMemory(1.4 * 1024 * 1024, 'en')).toBe('1.4 GB')
  })
})
