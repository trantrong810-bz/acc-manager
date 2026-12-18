import { describe, expect, it } from 'vitest'
import {
  ValidationError,
  validateAccountPatch,
  validateAccountTypePatch,
  validateHomeUrl,
  validateId,
  validateNewAccount,
  validateNewAccountType,
  validateNavUrl,
  validateQuery,
  validateRect,
  validateTestTabCount,
} from './validation'

describe('validateId', () => {
  it.each([1, 42])('accepts %s', (v) => expect(validateId(v)).toBe(v))
  it.each([0, -1, 1.5, '1', null, undefined, Number.NaN, 2 ** 60])('rejects %s', (v) =>
    expect(() => validateId(v)).toThrow(ValidationError),
  )
})

describe('validateHomeUrl', () => {
  it('normalizes https urls', () => {
    expect(validateHomeUrl(' https://www.facebook.com ')).toBe('https://www.facebook.com/')
  })
  it.each([
    'javascript:alert(1)',
    'file:///C:/Windows',
    'data:text/html,hi',
    'https://user:pass@example.com',
    'not a url',
    '',
    42,
  ])('rejects %s', (v) => expect(() => validateHomeUrl(v)).toThrow(ValidationError))
})

describe('validateNewAccountType', () => {
  it('trims and fills defaults', () => {
    expect(validateNewAccountType({ name: ' Facebook ', homeUrl: 'https://facebook.com' })).toEqual(
      { name: 'Facebook', homeUrl: 'https://facebook.com/', color: null },
    )
  })
  it('lowercases color', () => {
    expect(
      validateNewAccountType({ name: 'a', homeUrl: 'https://a.com', color: '#AABBCC' }).color,
    ).toBe('#aabbcc')
  })
  it.each([
    null,
    [],
    { name: '', homeUrl: 'https://a.com' },
    { name: 'x'.repeat(101), homeUrl: 'https://a.com' },
    { name: 'a', homeUrl: 'https://a.com', color: 'red' },
    { name: 'a', homeUrl: 'https://a.com', extra: 1 },
  ])('rejects %j', (v) => expect(() => validateNewAccountType(v)).toThrow(ValidationError))
})

describe('validateAccountTypePatch', () => {
  it('keeps only given fields', () => {
    expect(validateAccountTypePatch({ name: 'B' })).toEqual({ name: 'B' })
  })
  it('rejects unknown keys like id or deletedAt', () => {
    expect(() => validateAccountTypePatch({ deletedAt: null })).toThrow(ValidationError)
  })
})

describe('validateNewAccount', () => {
  it('turns blank username into null', () => {
    expect(validateNewAccount({ typeId: 1, label: 'Acc 1', username: '  ' })).toEqual({
      typeId: 1,
      label: 'Acc 1',
      username: null,
    })
  })
  it.each([
    { typeId: 0, label: 'a' },
    { typeId: 1, label: ' ' },
    { typeId: 1, label: 'a', username: 'x'.repeat(201) },
    { typeId: 1, label: 'a', uid: 'forged' },
  ])('rejects %j', (v) => expect(() => validateNewAccount(v)).toThrow(ValidationError))
})

describe('validateAccountPatch', () => {
  it('does not allow moving an account to another type or changing its uid', () => {
    expect(() => validateAccountPatch({ typeId: 2 })).toThrow(ValidationError)
    expect(() => validateAccountPatch({ uid: 'x' })).toThrow(ValidationError)
  })
})

describe('validateQuery', () => {
  it('trims and allows empty', () => expect(validateQuery('  ')).toBe(''))
  it('rejects long or non-string', () => {
    expect(() => validateQuery('x'.repeat(101))).toThrow(ValidationError)
    expect(() => validateQuery(1)).toThrow(ValidationError)
  })
})

describe('validateNavUrl', () => {
  it('adds https:// when the scheme is missing', () => {
    expect(validateNavUrl(' facebook.com ')).toBe('https://facebook.com/')
  })
  it('keeps http and https', () => {
    expect(validateNavUrl('http://muse.ai/x')).toBe('http://muse.ai/x')
  })
  it('rejects other schemes', () => {
    expect(() => validateNavUrl('javascript:alert(1)')).toThrow(/url/)
    expect(() => validateNavUrl('file:///C:/x')).toThrow(/url/)
    expect(() => validateNavUrl(1)).toThrow(/url/)
  })
})

describe('validateRect', () => {
  it('accepts null to hide', () => {
    expect(validateRect(null)).toBeNull()
  })
  it('rounds a valid rect', () => {
    expect(validateRect({ x: 260.4, y: 80, width: 800.6, height: 600 })).toEqual({
      x: 260,
      y: 80,
      width: 801,
      height: 600,
    })
  })
  it('rejects bad values and extra keys', () => {
    expect(() => validateRect({ x: -1, y: 0, width: 1, height: 1 })).toThrow(/rect/)
    expect(() => validateRect({ x: 0, y: 0, width: Infinity, height: 1 })).toThrow(/rect/)
    expect(() => validateRect({ x: 0, y: 0, width: 1, height: 1, z: 1 })).toThrow(/rect/)
    expect(() => validateRect('x')).toThrow(/rect/)
  })
})

describe('validateTestTabCount', () => {
  it('accepts integers from 1 to 60', () => {
    expect(validateTestTabCount(1)).toBe(1)
    expect(validateTestTabCount(60)).toBe(60)
  })
  it('rejects anything else', () => {
    for (const v of [0, 61, 2.5, '10', null, NaN])
      expect(() => validateTestTabCount(v)).toThrow(/count/)
  })
})
