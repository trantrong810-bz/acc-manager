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
  registerIpc(
    { handle: (ch: string, fn: Handler) => void handlers.set(ch, fn) } as never,
    repo,
    (url) => url === 'app://ok',
  )
  const call = (ch: string, url: string | undefined, ...args: unknown[]) =>
    handlers.get(ch)!({ senderFrame: url ? { url } : null }, ...args)
  return { handlers, repo, call }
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
