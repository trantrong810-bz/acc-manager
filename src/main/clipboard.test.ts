import { afterEach, describe, expect, it, vi } from 'vitest'
import { CLIPBOARD_CLEAR_MS, ClipboardGuard } from './clipboard'

function fakeClipboard() {
  let text = ''
  return {
    writeText: vi.fn((t: string) => {
      text = t
      return Promise.resolve()
    }),
    readText: vi.fn(() => Promise.resolve(text)),
    get text() {
      return text
    },
  }
}

describe('ClipboardGuard', () => {
  afterEach(() => vi.useRealTimers())

  it('clears the copied secret after 30 seconds', async () => {
    vi.useFakeTimers()
    const cb = fakeClipboard()
    const guard = new ClipboardGuard(cb)
    await guard.copy('p@ss')
    expect(cb.text).toBe('p@ss')
    await vi.advanceTimersByTimeAsync(CLIPBOARD_CLEAR_MS - 1)
    expect(cb.text).toBe('p@ss')
    await vi.advanceTimersByTimeAsync(1)
    expect(cb.text).toBe('')
  })

  it('leaves the clipboard alone if the user copied something else', async () => {
    vi.useFakeTimers()
    const cb = fakeClipboard()
    const guard = new ClipboardGuard(cb)
    await guard.copy('p@ss')
    await cb.writeText('văn bản khác')
    await vi.advanceTimersByTimeAsync(CLIPBOARD_CLEAR_MS)
    expect(cb.text).toBe('văn bản khác')
  })

  it('clears right away on demand (lock, quit)', async () => {
    const cb = fakeClipboard()
    const guard = new ClipboardGuard(cb)
    await guard.copy('123456')
    await guard.clearNow()
    expect(cb.text).toBe('')
    await guard.clearNow()
    expect(cb.writeText).toHaveBeenCalledTimes(2)
  })
})
