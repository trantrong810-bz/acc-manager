import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApprovalQueue } from './approval'

describe('ApprovalQueue', () => {
  afterEach(() => vi.useRealTimers())

  it('returns allowed or denied from the user answer', async () => {
    const q = new ApprovalQueue((msg) => Promise.resolve(msg === 'yes'))
    expect(await q.request('yes')).toBe('allowed')
    expect(await q.request('no')).toBe('denied')
  })

  it('denies after the timeout and closes the dialog', async () => {
    vi.useFakeTimers()
    let aborted = false
    const q = new ApprovalQueue(
      (_m, signal) =>
        new Promise<boolean>((resolve) => {
          signal.addEventListener('abort', () => {
            aborted = true
            resolve(true) // hộp bị đóng; kết quả này không được tính
          })
        }),
      60_000,
    )
    const pending = q.request('xóa?')
    await vi.advanceTimersByTimeAsync(59_999)
    expect(aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(await pending).toBe('timeout')
    expect(aborted).toBe(true)
  })

  it('treats errors as denied', async () => {
    const q = new ApprovalQueue(() => Promise.reject(new Error('no window')))
    expect(await q.request('x')).toBe('denied')
  })

  it('asks one request at a time', async () => {
    const order: string[] = []
    const resolvers: ((v: boolean) => void)[] = []
    const q = new ApprovalQueue(
      (m) =>
        new Promise<boolean>((resolve) => {
          order.push(`ask ${m}`)
          resolvers.push(resolve)
        }),
    )
    const a = q.request('a')
    const b = q.request('b')
    await Promise.resolve()
    expect(order).toEqual(['ask a'])
    resolvers[0]!(true)
    expect(await a).toBe('allowed')
    await vi.waitFor(() => expect(order).toEqual(['ask a', 'ask b']))
    resolvers[1]!(false)
    expect(await b).toBe('denied')
  })
})
