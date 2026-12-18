import { describe, expect, it } from 'vitest'
import { openDatabase } from '../db'
import { AuditLog, REDACTED, redact } from './audit'

describe('redact', () => {
  it('hides values under secret-looking keys at any depth', () => {
    expect(
      redact({
        label: 'A',
        password: 'hunter2',
        nested: { accessToken: 'x', Cookie: 'c=1', otp: '123456' },
        list: [{ apiKey: 'k' }],
      }),
    ).toEqual({
      label: 'A',
      password: REDACTED,
      nested: { accessToken: REDACTED, Cookie: REDACTED, otp: REDACTED },
      list: [{ apiKey: REDACTED }],
    })
  })

  it('hides token-like strings and trims long text', () => {
    expect(redact('Bearer abcdefghijklmnopqrstuvwxyz0123456789ABCD')).toBe(REDACTED)
    expect(redact('sk-0123456789abcdef0123456789abcdef')).toBe(REDACTED)
    expect(redact('https://www.facebook.com/')).toBe('https://www.facebook.com/')
    const long = 'xin chào '.repeat(100)
    expect(String(redact(long))).toMatch(/…\(900\)$/)
  })

  it('caps arrays and depth', () => {
    expect((redact(Array.from({ length: 60 }, (_, i) => i)) as unknown[]).length).toBe(51)
    expect(redact({ a: { b: { c: { d: { e: { f: { g: 1 } } } } } } })).toEqual({
      a: { b: { c: { d: { e: { f: '[…]' } } } } },
    })
  })
})

describe('AuditLog', () => {
  it('records redacted entries and lists newest first', () => {
    const log = new AuditLog(openDatabase(':memory:'))
    log.record({ client: 'claude-code', tool: 'list_accounts', args: {}, result: 'ok' })
    log.record(
      { client: null, tool: 'create_account', args: { label: 'B', token: 'zzz' }, result: 'ok' },
      new Date('2026-12-18T10:00:00Z'),
    )
    const [latest, first] = log.list()
    expect(latest).toMatchObject({
      tool: 'create_account',
      client: null,
      at: '2026-12-18T10:00:00.000Z',
      result: 'ok',
    })
    expect(JSON.parse(latest!.args)).toEqual({ label: 'B', token: REDACTED })
    expect(first).toMatchObject({ tool: 'list_accounts', client: 'claude-code' })
  })

  it('has no way to change or delete entries', () => {
    const log = new AuditLog(openDatabase(':memory:'))
    const methods = Object.getOwnPropertyNames(AuditLog.prototype)
    expect(methods.sort()).toEqual(['constructor', 'list', 'record'])
    expect(log.list()).toEqual([])
  })
})
