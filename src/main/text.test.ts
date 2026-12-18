import { describe, expect, it } from 'vitest'
import { normalizeText } from './text'

describe('normalizeText', () => {
  it('lowercases and strips Vietnamese diacritics', () => {
    expect(normalizeText('Tài Khoản 1')).toBe('tai khoan 1')
  })

  it('strips diacritics from Dũng', () => {
    expect(normalizeText('Dũng')).toBe('dung')
  })

  it('maps Đ to d (does not decompose in NFD)', () => {
    expect(normalizeText('Điện')).toBe('dien')
  })

  it('lowercases plain ASCII', () => {
    expect(normalizeText('MUSE')).toBe('muse')
  })
})
