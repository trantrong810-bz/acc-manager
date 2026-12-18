import { useCallback, useEffect, useState } from 'react'
import type { Account, AccountType } from '../../../shared/types'

export interface AccountData {
  types: AccountType[]
  accounts: Account[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

interface Snapshot {
  types: AccountType[]
  accounts: Account[]
  error: string | null
}

async function fetchSnapshot(): Promise<Snapshot> {
  try {
    const [types, accounts] = await Promise.all([
      window.api.listAccountTypes(),
      window.api.listAccounts(),
    ])
    return { types, accounts, error: null }
  } catch (err) {
    return { types: [], accounts: [], error: err instanceof Error ? err.message : String(err) }
  }
}

export function useAccountData(): AccountData {
  const [types, setTypes] = useState<AccountType[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const apply = useCallback((snap: Snapshot): void => {
    if (snap.error === null) {
      setTypes(snap.types)
      setAccounts(snap.accounts)
    }
    setError(snap.error)
    setLoading(false)
  }, [])

  const reload = useCallback(async (): Promise<void> => {
    setLoading(true)
    apply(await fetchSnapshot())
  }, [apply])

  useEffect(() => {
    let cancelled = false
    const load = (): void => {
      void fetchSnapshot().then((snap) => {
        if (!cancelled) apply(snap)
      })
    }
    load()
    // Agent đổi dữ liệu qua MCP: tải lại để thanh bên khớp.
    const unsubscribe = window.api.onDataChanged(load)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [apply])

  return { types, accounts, loading, error, reload }
}
