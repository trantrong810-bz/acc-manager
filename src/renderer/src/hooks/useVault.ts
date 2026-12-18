import { useEffect, useState } from 'react'
import type { VaultStatus } from '../../../shared/types'

/**
 * Trạng thái khóa app: nạp lúc đầu rồi theo `window.api.onVaultStatus`.
 * `null` khi chưa nạp xong (chưa hiện gì để không nháy màn khóa).
 */
export function useVault(): [VaultStatus | null, (status: VaultStatus) => void] {
  const [status, setStatus] = useState<VaultStatus | null>(null)

  useEffect(() => {
    let cancelled = false
    let pushed = false
    const unsubscribe = window.api.onVaultStatus((next) => {
      pushed = true
      if (!cancelled) setStatus(next)
    })
    void window.api
      .getVaultStatus()
      .then((next) => {
        if (!cancelled && !pushed) setStatus(next)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return [status, setStatus]
}
