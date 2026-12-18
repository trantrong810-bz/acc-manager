import { describe, expect, it, vi } from 'vitest'
import { IPC } from '../shared/ipc-contract'
import { registerIpc } from './ipc'

type Handler = (event: unknown, ...args: unknown[]) => unknown

function setup() {
  const handlers = new Map<string, Handler>()
  const repo = {
    listAccountTypes: vi.fn(() => []),
    createAccountType: vi.fn(),
    updateAccountType: vi.fn(),
    removeAccountType: vi.fn(),
    listAccounts: vi.fn(() => []),
    searchAccounts: vi.fn(() => []),
    createAccount: vi.fn(),
    updateAccount: vi.fn(),
    removeAccount: vi.fn(),
    setAccountTypeMcp: vi.fn(),
    setAccountMcp: vi.fn(),
  }
  const tabs = {
    snapshot: vi.fn(() => ({ tabs: [], activeId: null })),
    open: vi.fn(),
    close: vi.fn(),
    closeMany: vi.fn(),
    activate: vi.fn(),
    navigate: vi.fn(),
    goBack: vi.fn(),
    goForward: vi.fn(),
    reload: vi.fn(),
    setArea: vi.fn(),
    has: vi.fn((id: number) => id === 11),
  }
  const metrics = { latest: vi.fn(() => null), exportCsv: vi.fn(() => Promise.resolve('C:/x.csv')) }
  const mcp = {
    status: vi.fn(() => ({ enabled: false })),
    setEnabled: vi.fn(() => Promise.resolve({ enabled: true })),
    setPort: vi.fn(() => Promise.resolve({ port: 5000 })),
    regenerateToken: vi.fn(() => ({ token: 'new' })),
    audit: vi.fn(() => []),
  }
  const updates = {
    state: vi.fn(() => ({ status: 'idle' })),
    download: vi.fn(() => Promise.resolve()),
    install: vi.fn(),
    whatsNew: vi.fn(() => null),
    dismissWhatsNew: vi.fn(),
  }
  registerIpc(
    { handle: (ch: string, fn: Handler) => void handlers.set(ch, fn) } as never,
    repo,
    (url) => url === 'app://ok',
    tabs,
    metrics,
    mcp,
    updates,
  )
  const call = (ch: string, url: string | undefined, ...args: unknown[]) =>
    handlers.get(ch)!({ senderFrame: url ? { url } : null }, ...args)
  return { handlers, repo, tabs, metrics, mcp, updates, call }
}

describe('registerIpc', () => {
  it('registers every channel in the contract', () => {
    const { handlers } = setup()
    expect([...handlers.keys()].sort()).toEqual(Object.values(IPC).sort())
  })

  it('rejects calls from untrusted or missing senders', () => {
    const { call, repo } = setup()
    expect(() => call(IPC.accountTypesList, 'https://evil.example')).toThrow(/untrusted/)
    expect(() => call(IPC.accountTypesList, undefined)).toThrow(/untrusted/)
    expect(repo.listAccountTypes).not.toHaveBeenCalled()
  })

  it('validates input before reaching the repository', () => {
    const { call, repo } = setup()
    expect(() =>
      call(IPC.accountTypesCreate, 'app://ok', { name: 'x', homeUrl: 'javascript:1' }),
    ).toThrow(/homeUrl/)
    expect(() => call(IPC.accountsRemove, 'app://ok', '1')).toThrow(/id/)
    expect(repo.createAccountType).not.toHaveBeenCalled()
    expect(repo.removeAccount).not.toHaveBeenCalled()
  })

  it('passes cleaned input through', () => {
    const { call, repo } = setup()
    call(IPC.accountTypesCreate, 'app://ok', { name: ' FB ', homeUrl: 'https://facebook.com' })
    expect(repo.createAccountType).toHaveBeenCalledWith({
      name: 'FB',
      homeUrl: 'https://facebook.com/',
      color: null,
    })
  })
})

describe('tab channels', () => {
  it('validate ids, URLs and rects before reaching the tab manager', () => {
    const { call, tabs } = setup()
    expect(() => call(IPC.tabsOpen, 'app://ok', 'x')).toThrow(/id/)
    expect(() => call(IPC.tabsNavigate, 'app://ok', 1, 'javascript:alert(1)')).toThrow(/url/)
    expect(() => call(IPC.tabsSetArea, 'app://ok', { x: -5, y: 0, width: 1, height: 1 })).toThrow(
      /rect/,
    )
    expect(tabs.open).not.toHaveBeenCalled()
    expect(tabs.navigate).not.toHaveBeenCalled()
    call(IPC.tabsNavigate, 'app://ok', 1, 'muse.ai')
    expect(tabs.navigate).toHaveBeenCalledWith(1, 'https://muse.ai/')
    call(IPC.tabsSetArea, 'app://ok', null)
    expect(tabs.setArea).toHaveBeenCalledWith(null)
  })

  it('reject untrusted senders', () => {
    const { call, tabs } = setup()
    expect(() => call(IPC.tabsOpen, 'https://www.facebook.com/', 1)).toThrow(/untrusted/)
    expect(tabs.open).not.toHaveBeenCalled()
  })

  it('close open tabs when an account or a whole type is deleted', () => {
    const { call, repo, tabs } = setup()
    call(IPC.accountsRemove, 'app://ok', 7)
    expect(repo.removeAccount).toHaveBeenCalledWith(7)
    expect(tabs.close).toHaveBeenCalledWith(7)
    repo.listAccounts.mockReturnValueOnce([{ id: 3 }, { id: 4 }] as never)
    call(IPC.accountTypesRemove, 'app://ok', 2)
    expect(repo.listAccounts).toHaveBeenCalledWith(2)
    expect(tabs.closeMany).toHaveBeenCalledWith([3, 4])
  })
})

describe('metrics channels', () => {
  it('open test tabs for existing accounts not yet open, in sidebar order, up to n', () => {
    const { call, repo, tabs } = setup()
    repo.listAccountTypes.mockReturnValue([{ id: 2 }, { id: 1 }] as never)
    repo.listAccounts.mockReturnValue([
      { id: 10, typeId: 1 },
      { id: 11, typeId: 2 },
      { id: 12, typeId: 2 },
      { id: 13, typeId: 1 },
    ] as never)
    expect(call(IPC.tabsOpenTest, 'app://ok', 2)).toBe(2)
    expect(tabs.open.mock.calls.map((c): unknown => c[0])).toEqual([12, 10])
  })

  it('validate the test tab count', () => {
    const { call, tabs } = setup()
    expect(() => call(IPC.tabsOpenTest, 'app://ok', 61)).toThrow(/count/)
    expect(() => call(IPC.tabsOpenTest, 'app://ok', '5')).toThrow(/count/)
    expect(tabs.open).not.toHaveBeenCalled()
  })

  it('pass through latest sample and CSV export', async () => {
    const { call, metrics } = setup()
    expect(call(IPC.metricsLatest, 'app://ok')).toBeNull()
    expect(await call(IPC.metricsExportCsv, 'app://ok')).toBe('C:/x.csv')
    expect(metrics.exportCsv).toHaveBeenCalled()
  })
})

describe('MCP channels', () => {
  it('validate switches, port and audit limit before acting', () => {
    const { call, repo, mcp } = setup()
    call(IPC.accountTypesSetMcp, 'app://ok', 3, true)
    expect(repo.setAccountTypeMcp).toHaveBeenCalledWith(3, true)
    expect(() => call(IPC.accountsSetMcp, 'app://ok', 3, 'yes')).toThrow(/enabled/)
    expect(() => call(IPC.mcpSetEnabled, 'app://ok', 1)).toThrow(/enabled/)
    expect(() => call(IPC.mcpSetPort, 'app://ok', 80)).toThrow(/port/)
    expect(() => call(IPC.mcpSetPort, 'app://ok', 70000)).toThrow(/port/)
    expect(() => call(IPC.mcpAudit, 'app://ok', 0)).toThrow(/limit/)
    expect(mcp.setPort).not.toHaveBeenCalled()
    call(IPC.mcpAudit, 'app://ok')
    expect(mcp.audit).toHaveBeenCalledWith(200)
    call(IPC.mcpSetPort, 'app://ok', 47821)
    expect(mcp.setPort).toHaveBeenCalledWith(47821)
  })

  it('reject MCP settings calls from web pages', () => {
    const { call, mcp } = setup()
    expect(() => call(IPC.mcpStatus, 'https://evil.example')).toThrow(/untrusted/)
    expect(() => call(IPC.mcpRegenerateToken, 'https://evil.example')).toThrow(/untrusted/)
    expect(mcp.regenerateToken).not.toHaveBeenCalled()
  })
})

describe('update channels', () => {
  it('pass through for the app page and refuse other senders', async () => {
    const { call, updates } = setup()
    expect(await call(IPC.updatesState, 'app://ok')).toEqual({ status: 'idle' })
    await call(IPC.updatesDownload, 'app://ok')
    await call(IPC.updatesInstall, 'app://ok')
    await call(IPC.whatsNewGet, 'app://ok')
    await call(IPC.whatsNewDismiss, 'app://ok')
    expect(updates.download).toHaveBeenCalledOnce()
    expect(updates.install).toHaveBeenCalledOnce()
    expect(updates.dismissWhatsNew).toHaveBeenCalledOnce()
    expect(() => call(IPC.updatesInstall, 'https://evil.example')).toThrow(/untrusted/)
    expect(updates.install).toHaveBeenCalledOnce()
  })
})
