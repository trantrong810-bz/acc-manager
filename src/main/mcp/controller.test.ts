import { createServer, type Server } from 'node:http'
import { describe, expect, it, vi } from 'vitest'
import { openDatabase } from '../db'
import { DEFAULT_MCP_PORT, McpController, Settings } from './controller'

const fakeServer = (): Server => createServer()

const BRIDGE = { command: 'C:\\A\\AccManager.exe', args: ['--mcp-stdio'] }

function setup(
  start = vi.fn<(port: number, getToken: () => string) => Promise<Server>>(() =>
    Promise.resolve(fakeServer()),
  ),
) {
  const settings = new Settings(openDatabase(':memory:'))
  return { settings, start, ctl: new McpController({ settings, start, bridge: BRIDGE }) }
}

describe('McpController', () => {
  it('is off by default with a stable random token', async () => {
    const { ctl, start } = setup()
    const s = await ctl.init()
    expect(s).toMatchObject({ enabled: false, running: false, port: DEFAULT_MCP_PORT, error: null })
    expect(s.url).toBe(`http://127.0.0.1:${DEFAULT_MCP_PORT}/mcp`)
    expect(s.token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(ctl.status().token).toBe(s.token)
    expect(s.bridge).toEqual(BRIDGE)
    expect(start).not.toHaveBeenCalled()
  })

  it('starts when enabled, remembers it, and stops when disabled', async () => {
    const { ctl, settings, start } = setup()
    expect((await ctl.setEnabled(true)).running).toBe(true)
    expect(start).toHaveBeenCalledWith(DEFAULT_MCP_PORT, expect.any(Function))
    const again = new McpController({ settings, start, bridge: BRIDGE })
    expect((await again.init()).running).toBe(true)
    expect((await ctl.setEnabled(false)).running).toBe(false)
  })

  it('restarts on a new port only while enabled', async () => {
    const { ctl, start } = setup()
    expect((await ctl.setPort(5000)).running).toBe(false)
    expect(start).not.toHaveBeenCalled()
    await ctl.setEnabled(true)
    await ctl.setPort(5001)
    expect(start).toHaveBeenLastCalledWith(5001, expect.any(Function))
  })

  it('makes the old token invalid right away when regenerated', async () => {
    const { ctl, start } = setup()
    await ctl.setEnabled(true)
    const getToken = start.mock.calls[0]![1]
    const old = getToken()
    const fresh = ctl.regenerateToken().token
    expect(fresh).not.toBe(old)
    expect(getToken()).toBe(fresh)
  })

  it('reports a busy port instead of throwing', async () => {
    const err = Object.assign(new Error('listen EADDRINUSE'), { code: 'EADDRINUSE' })
    const { ctl } = setup(vi.fn(() => Promise.reject(err)))
    const s = await ctl.setEnabled(true)
    expect(s).toMatchObject({
      enabled: true,
      running: false,
      error: `port ${DEFAULT_MCP_PORT} is in use`,
    })
  })
})
