import { describe, expect, it } from 'vitest'
import { openDatabase } from '../db'
import { AUDIT_RETENTION_DAYS, AuditLog, REDACTED, redact } from './audit'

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

  it('has no way to change or delete a chosen entry (only age-based pruning)', () => {
    const log = new AuditLog(openDatabase(':memory:'))
    const methods = Object.getOwnPropertyNames(AuditLog.prototype)
    expect(methods.sort()).toEqual(['constructor', 'list', 'prune', 'record'])
    expect(log.list()).toEqual([])
  })

  it('prunes entries older than 90 days', () => {
    const log = new AuditLog(openDatabase(':memory:'))
    const now = new Date('2026-12-19T00:00:00Z')
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000)
    log.record({ client: null, tool: 'old', args: {}, result: 'ok' }, daysAgo(91))
    log.record({ client: null, tool: 'edge', args: {}, result: 'ok' }, daysAgo(90))
    log.record({ client: null, tool: 'new', args: {}, result: 'ok' }, daysAgo(1))
    expect(AUDIT_RETENTION_DAYS).toBe(90)
    expect(log.prune(now)).toBe(1)
    expect(log.list().map((e) => e.tool)).toEqual(['new', 'edge'])
    expect(log.prune(now)).toBe(0)
  })
})
