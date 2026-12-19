import { describe, expect, it, vi } from 'vitest'
import { createFreezer, setFrozen, type FreezeTarget } from './freeze'

function target(fail = false) {
  let attached = false
  const dbg = {
    isAttached: vi.fn(() => attached),
    attach: vi.fn(() => {
      attached = true
    }),
    detach: vi.fn(() => {
      attached = false
    }),
    sendCommand: vi.fn((method: string) =>
      fail && method === 'Page.setWebLifecycleState'
        ? Promise.reject(new Error('busy'))
        : Promise.resolve({}),
    ),
  }
  const wc = { debugger: dbg, isDestroyed: vi.fn(() => false), setAudioMuted: vi.fn() }
  return { wc: wc as unknown as FreezeTarget, dbg, raw: wc }
}

describe('setFrozen', () => {
  it('freezes through the page lifecycle and mutes, then thaws and detaches', async () => {
    const { wc, dbg, raw } = target()
    await setFrozen(wc, true)
    expect(dbg.attach).toHaveBeenCalledWith('1.3')
    expect(dbg.sendCommand).toHaveBeenCalledWith('HeapProfiler.collectGarbage')
    expect(dbg.sendCommand).toHaveBeenCalledWith('Page.setWebLifecycleState', { state: 'frozen' })
    expect(raw.setAudioMuted).toHaveBeenLastCalledWith(true)
    await setFrozen(wc, false)
    expect(dbg.sendCommand).toHaveBeenLastCalledWith('Page.setWebLifecycleState', {
      state: 'active',
    })
    expect(raw.setAudioMuted).toHaveBeenLastCalledWith(false)
    expect(dbg.detach).toHaveBeenCalled()
  })

  it('logs failures and unmutes when thawing fails', async () => {
    const { wc, raw } = target(true)
    const log = vi.fn()
    await setFrozen(wc, true, log)
    expect(log).toHaveBeenCalledWith('freeze failed', expect.any(Error))
    await setFrozen(wc, false, log)
    expect(raw.setAudioMuted).toHaveBeenLastCalledWith(false)
  })

  it('does nothing for a destroyed page', async () => {
    const { wc, dbg, raw } = target()
    raw.isDestroyed.mockReturnValue(true)
    await setFrozen(wc, true)
    expect(dbg.attach).not.toHaveBeenCalled()
  })
})

describe('createFreezer', () => {
  it('runs freeze and wake for one page in order', async () => {
    const { wc, dbg } = target()
    const order: string[] = []
    dbg.sendCommand.mockImplementation(async (method: string, params?: { state: string }) => {
      if (method === 'HeapProfiler.collectGarbage') await new Promise((r) => setTimeout(r, 20))
      if (params) order.push(params.state)
      return {}
    })
    const freeze = createFreezer()
    void freeze(wc, true)
    await freeze(wc, false)
    expect(order).toEqual(['frozen', 'active'])
  })
})
