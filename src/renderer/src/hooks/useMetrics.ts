import { useEffect, useState } from 'react'
import type { MetricsSample } from '../../../shared/types'

/**
 * Lần đo RAM mới nhất: nạp `window.api.getMetrics()` lúc đầu, rồi cập nhật theo
 * `window.api.onMetrics`; hủy đăng ký khi unmount. Chưa có thì null.
 */
export function useMetrics(): MetricsSample | null {
  const [sample, setSample] = useState<MetricsSample | null>(null)

  useEffect(() => {
    let cancelled = false

    const unsubscribe = window.api.onMetrics((next) => {
      if (!cancelled) setSample(next)
    })

    void window.api
      .getMetrics()
      .then((next) => {
        // Không ghi đè lần đo mới hơn đã đến qua onMetrics.
        if (!cancelled) setSample((prev) => prev ?? next)
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return sample
}
