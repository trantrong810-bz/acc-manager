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
  }
  registerIpc(
    { handle: (ch: string, fn: Handler) => void handlers.set(ch, fn) } as never,
    repo,
    (url) => url === 'app://ok',
    tabs,
  )
  const call = (ch: string, url: string | undefined, ...args: unknown[]) =>
    handlers.get(ch)!({ senderFrame: url ? { url } : null }, ...args)
  return { handlers, repo, tabs, call }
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
