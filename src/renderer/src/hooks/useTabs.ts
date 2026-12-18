import type { TabsSnapshot } from '../../../shared/types'

/**
 * Trạng thái tab từ main: nạp `window.api.listTabs()` lúc đầu, rồi cập nhật theo
 * `window.api.onTabsChanged`; hủy đăng ký khi unmount. Trước khi nạp xong: { tabs: [], activeId: null }.
 */
export function useTabs(): TabsSnapshot {
  throw new Error('not implemented')
}
