import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AccApi } from '../../../shared/ipc-contract'
import type { Account, AccountType } from '../../../shared/types'
import { useAccountData } from './useAccountData'

function makeType(overrides: Partial<AccountType> = {}): AccountType {
  return {
    id: 1,
    name: 'Facebook',
    homeUrl: 'https://facebook.com',
    color: '#1877f2',
    sortOrder: 0,
    mcpEnabled: false,
    updatedAt: '2026-12-18T00:00:00.000Z',
    ...overrides,
  }
}

function makeAccount(overrides: Partial<Account> = {}): Account {
  return {
    id: 10,
    typeId: 1,
    uid: 'acc-10',
    label: 'acc1',
    username: 'user1',
    sortOrder: 0,
    mcpEnabled: false,
    updatedAt: '2026-12-18T00:00:00.000Z',
    ...overrides,
  }
}

describe('useAccountData', () => {
  beforeEach(() => {
    window.api = {
      listAccountTypes: vi.fn(),
      listAccounts: vi.fn(),
      searchAccounts: vi.fn(),
    } as unknown as AccApi
  })

  it('loads both lists on mount', async () => {
    const type = makeType()
    const account = makeAccount()
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([type])
    vi.mocked(window.api.listAccounts).mockResolvedValue([account])

    const { result } = renderHook(() => useAccountData())

    expect(result.current.loading).toBe(true)

    await waitFor(() => {
      expect(result.current.types).toEqual([type])
      expect(result.current.accounts).toEqual([account])
      expect(result.current.loading).toBe(false)
      expect(result.current.error).toBeNull()
    })
  })

  it('reload refetches and updates the data', async () => {
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([])
    vi.mocked(window.api.listAccounts).mockResolvedValue([])

    const { result } = renderHook(() => useAccountData())
    await waitFor(() => expect(result.current.loading).toBe(false))

    const newAccount = makeAccount({ id: 20, label: 'acc2' })
    vi.mocked(window.api.listAccounts).mockResolvedValue([newAccount])

    await act(async () => {
      await result.current.reload()
    })

    expect(result.current.accounts).toEqual([newAccount])
  })

  it('sets error when a call rejects', async () => {
    vi.mocked(window.api.listAccountTypes).mockRejectedValue(new Error('boom'))
    vi.mocked(window.api.listAccounts).mockResolvedValue([])

    const { result } = renderHook(() => useAccountData())

    await waitFor(() => {
      expect(result.current.error).toBe('boom')
      expect(result.current.loading).toBe(false)
    })
  })
})
