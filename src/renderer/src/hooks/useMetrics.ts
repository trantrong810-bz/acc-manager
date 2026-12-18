import type { MetricsSample } from '../../../shared/types'

/**
 * Lần đo RAM mới nhất: nạp `window.api.getMetrics()` lúc đầu, rồi cập nhật theo
 * `window.api.onMetrics`; hủy đăng ký khi unmount. Chưa có thì null.
 */
export function useMetrics(): MetricsSample | null {
  throw new Error('not implemented')
}
