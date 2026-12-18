import { describe, expect, it } from 'vitest'
import {
  ValidationError,
  validateAccountPatch,
  validateAccountTypePatch,
  validateHomeUrl,
  validateId,
  validateNewAccount,
  validateNewAccountType,
  validateQuery,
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
