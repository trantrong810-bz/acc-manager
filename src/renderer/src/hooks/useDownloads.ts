import { useEffect, useState } from 'react'
import type { DownloadEntry } from '../../../shared/types'

/**
 * Danh sách tải chung: nạp `listDownloads()` lúc đầu rồi cập nhật theo `onDownloads`;
 * hủy đăng ký khi unmount. Chưa nạp xong thì [].
 */
export function useDownloads(): DownloadEntry[] {
  const [list, setList] = useState<DownloadEntry[]>([])
  useEffect(() => {
    let cancelled = false
    let pushed = false
    const unsubscribe = window.api.onDownloads((next) => {
      pushed = true
      if (!cancelled) setList(next)
    })
    window.api.listDownloads().then(
      (next) => {
        // Không ghi đè danh sách mới hơn đã đến qua onDownloads.
        if (!cancelled && !pushed) setList(next)
      },
      () => undefined,
    )
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])
  return list
}
