import { useEffect, useState } from 'react'
import type { UpdateState } from '../../../shared/types'

/** Trạng thái cập nhật app: nạp lúc đầu rồi theo `window.api.onUpdateState`. */
export function useUpdateState(): UpdateState {
  const [state, setState] = useState<UpdateState>({ status: 'idle' })

  useEffect(() => {
    let cancelled = false
    let pushed = false
    const unsubscribe = window.api.onUpdateState((next) => {
      pushed = true
      if (!cancelled) setState(next)
    })
    void window.api
      .getUpdateState()
      .then((next) => {
        // Không ghi đè trạng thái mới hơn đã đến qua onUpdateState.
        if (!cancelled && !pushed) setState(next)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return state
}
